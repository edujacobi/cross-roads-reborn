import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("#core/repositories/SocialRepository", () => ({
	SocialRepository: {
		GetFriendships: vi.fn(),
		GetSettings: vi.fn(),
		GetCapacity: vi.fn(),
		GetUserSocialSummaries: vi.fn(),
		SendFriendRequest: vi.fn(),
		ResolveFriendRequest: vi.fn(),
		RemoveFriend: vi.fn(),
		SetFriendshipMode: vi.fn(),
		CanDirectlyAttack: vi.fn(),
		GetIgnoredUsers: vi.fn(),
	},
}));

import { Friendship } from "#core/models/Friendship";
import { SocialRepository } from "#core/repositories/SocialRepository";

describe("Friendship list GraphQL shape", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(SocialRepository.GetFriendships).mockImplementation(async (_userId, status) =>
			status === "PENDING"
				? [
					{
						id: 123,
						requesterId: "incoming-player",
						recipientId: "viewer",
						createdAt: new Date("2026-12-01T10:00:00.000Z"),
					},
					{
						id: 456,
						requesterId: "viewer",
						recipientId: "outgoing-player",
						createdAt: new Date("2026-12-02T10:00:00.000Z"),
					},
				] as never
				: [],
		);
		vi.mocked(SocialRepository.GetSettings).mockResolvedValue(null);
		vi.mocked(SocialRepository.GetCapacity).mockResolvedValue({ friendCount: 0, friendLimit: 25 });
		vi.mocked(SocialRepository.GetIgnoredUsers).mockResolvedValue([]);
		vi.mocked(SocialRepository.GetUserSocialSummaries).mockResolvedValue([
			{ userId: "incoming-player", nickname: "Incoming", friendshipMode: "PEACEFUL", lastWebSeenAt: null },
			{ userId: "outgoing-player", nickname: "Outgoing", friendshipMode: "PEACEFUL", lastWebSeenAt: null },
		] as never);
	});

	it("returns non-null requestId fields for incoming and outgoing GraphQL requests", async () => {
		const page = await Friendship.GetList("viewer");

		expect(page.incoming[0]).toMatchObject({
			requestId: 123,
			userId: "incoming-player",
			nickname: "Incoming",
		});
		expect(page.outgoing[0]).toMatchObject({
			requestId: 456,
			userId: "outgoing-player",
			nickname: "Outgoing",
		});
	});

	it("serializes last-seen timestamps returned as strings", async () => {
		const lastSeenAt = "2026-12-03T10:00:00.000Z";
		vi.mocked(SocialRepository.GetSettings).mockResolvedValue({ lastWebSeenAt: lastSeenAt } as never);
		vi.mocked(SocialRepository.GetFriendships).mockImplementation(async (_userId, status) =>
			status === "ACCEPTED"
				? [{ userAId: "viewer", userBId: "friend", acceptedAt: null }] as never
				: [],
		);
		vi.mocked(SocialRepository.GetUserSocialSummaries).mockResolvedValue([
			{ userId: "friend", lastWebSeenAt: lastSeenAt },
		] as never);

		const page = await Friendship.GetList("viewer");

		expect(page.lastWebSeenAt).toBe(lastSeenAt);
		expect(page.friends[0]?.lastWebSeenAt).toBe(lastSeenAt);
	});
});
