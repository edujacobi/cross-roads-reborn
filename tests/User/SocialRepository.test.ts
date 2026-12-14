import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("#core/database/Database", () => ({
	sequelize: {
		transaction: vi.fn(async (_options: unknown, callback: (transaction: object) => Promise<unknown>) => callback({})),
	},
}));

vi.mock("#core/database/Users", () => ({
	Users: {
		findByPk: vi.fn(),
		findAll: vi.fn(),
	},
}));

vi.mock("#bot/client", () => ({
	getClient: () => ({
		users: {
			fetch: vi.fn(async (id: string) => ({ avatarURL: () => `https://cdn.example/${id}.png` })),
		},
	}),
}));

vi.mock("#core/database/Social", () => ({
	UserFriendships: {
		findByPk: vi.fn(),
		findOne: vi.fn(),
		count: vi.fn(),
		create: vi.fn(),
		findAll: vi.fn(),
		destroy: vi.fn(),
	},
	UserSocialSettings: {
		findByPk: vi.fn(),
		findAll: vi.fn(),
		findOrCreate: vi.fn(),
		update: vi.fn(),
	},
	UserFriendProtections: {
		findOne: vi.fn(),
		upsert: vi.fn(),
		destroy: vi.fn(),
	},
	UserIgnores: {
		findAll: vi.fn(),
		findOrCreate: vi.fn(),
		destroy: vi.fn(),
	},
}));

vi.mock("#core/database/UserBadges", () => ({
	UserBadges: {
		findAll: vi.fn(),
		findOne: vi.fn(),
	},
}));

import { UserFriendProtections, UserFriendships, UserIgnores, UserSocialSettings } from "#core/database/Social";
import { UserBadges } from "#core/database/UserBadges";
import { Users } from "#core/database/Users";
import { SocialRepository } from "#core/repositories/SocialRepository";

const request = {
	requesterId: "requester",
	recipientId: "recipient",
	status: "PENDING",
	update: vi.fn(),
	destroy: vi.fn(),
};

describe("SocialRepository", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(UserFriendships.findByPk).mockResolvedValue(request as never);
		vi.mocked(Users.findByPk).mockImplementation(async id => ({
			id: String(id),
			vipEternal: id === "requester",
			vipTime: null,
		}) as never);
		vi.mocked(UserFriendships.count).mockResolvedValue(0);
		vi.mocked(UserSocialSettings.findOrCreate).mockResolvedValue([{} as never, true]);
		vi.mocked(UserSocialSettings.findByPk).mockResolvedValue(null);
		vi.mocked(Users.findAll).mockResolvedValue([] as never);
		vi.mocked(UserSocialSettings.findAll).mockResolvedValue([] as never);
		vi.mocked(UserIgnores.findAll).mockResolvedValue([]);
		vi.mocked(UserBadges.findAll).mockResolvedValue([]);
		vi.mocked(UserBadges.findOne).mockResolvedValue(null);
	});

	it("returns avatar URLs and decorations for friendship summaries", async () => {
		vi.mocked(Users.findAll).mockResolvedValue([{
			id: "friend",
			nickname: "Friend",
			avatarDecoration: 0,
		}] as never);

		await expect(SocialRepository.GetUserSocialSummaries(["friend"])).resolves.toEqual([{
			userId: "friend",
			nickname: "Friend",
			avatarUrl: "https://cdn.example/friend.png",
			avatarDecoration: "default",
			friendshipMode: "PEACEFUL",
			lastWebSeenAt: null,
		}]);
	});

	it("allows an active VIP to accept at 50 friends but enforces the other player's cap", async () => {
		vi.mocked(UserFriendships.count)
			.mockResolvedValueOnce(49)
			.mockResolvedValueOnce(24);
		vi.mocked(request.update).mockResolvedValue(request as never);

		await expect(SocialRepository.ResolveFriendRequest("recipient", 1, "accept")).resolves.toBe("ACCEPTED");
		expect(request.update).toHaveBeenCalledWith(
			expect.objectContaining({ status: "ACCEPTED" }),
			expect.anything(),
		);
	});

	it("does not accept when either non-VIP player is already at 25 friends", async () => {
		vi.mocked(Users.findByPk).mockResolvedValue({
			id: "requester",
			vipEternal: false,
			vipTime: null,
		} as never);
		vi.mocked(UserFriendships.count)
			.mockResolvedValueOnce(25)
			.mockResolvedValueOnce(0);

		await expect(SocialRepository.ResolveFriendRequest("recipient", 1, "accept")).resolves.toBe("FRIEND_LIMIT");
		expect(request.update).not.toHaveBeenCalled();
	});

	it("blocks changing friendship mode until the seven-day lock expires", async () => {
		vi.mocked(UserSocialSettings.findOrCreate).mockResolvedValue([{
			friendshipMode: "PEACEFUL",
			friendshipModeChangedAt: new Date(Date.now() - 3 * 24 * 60 * 60_000),
			update: vi.fn(),
		} as never, false]);

		const result = await SocialRepository.SetFriendshipMode("requester", "AGGRESSIVE");

		expect(result.status).toBe("LOCKED");
	});

	it("protects a pair of friends when either has peaceful mode", async () => {
		vi.mocked(UserFriendships.findOne).mockResolvedValue({ status: "ACCEPTED" } as never);
		vi.mocked(UserSocialSettings.findByPk)
			.mockResolvedValueOnce({ friendshipMode: "AGGRESSIVE" } as never)
			.mockResolvedValueOnce({ friendshipMode: "PEACEFUL" } as never);

		await expect(SocialRepository.CanDirectlyAttack("a", "b")).resolves.toBe("PEACEFUL");
		expect(UserFriendProtections.findOne).not.toHaveBeenCalled();
	});

	it("keeps the post-unfriend protection until its expiry", async () => {
		vi.mocked(UserFriendships.findOne).mockResolvedValue(null);
		vi.mocked(UserFriendProtections.findOne).mockResolvedValue({ expiresAt: new Date(Date.now() + 1_000) } as never);

		await expect(SocialRepository.CanDirectlyAttack("a", "b")).resolves.toBe("COOLDOWN");
	});

	it("refuses to ignore developers and moderators", async () => {
		vi.mocked(UserBadges.findOne).mockResolvedValue({ id: 1 } as never);

		await expect(SocialRepository.SetIgnored("player", "moderator", true)).resolves.toBe("PROTECTED");
		expect(UserIgnores.findOrCreate).not.toHaveBeenCalled();
		expect(UserFriendships.findOne).not.toHaveBeenCalled();
	});

	it("stores ignore state without changing friendship", async () => {
		vi.mocked(UserIgnores.findOrCreate).mockResolvedValue([{} as never, true]);

		await expect(SocialRepository.SetIgnored("player", "friend", true)).resolves.toBe("IGNORED");
		expect(UserFriendships.create).not.toHaveBeenCalled();
		expect(UserFriendships.destroy).not.toHaveBeenCalled();
	});
});
