import { beforeEach, describe, expect, it, vi } from "vitest";
import { Op } from "sequelize";

vi.mock("#core/database/Database", () => ({
	sequelize: {
		transaction: vi.fn(async (_options: unknown, callback: (transaction: object) => Promise<unknown>) => callback({})),
	},
}));

vi.mock("#core/database/Social", () => ({
	ChatMessages: {
		findByPk: vi.fn(),
		findOne: vi.fn(),
		findAll: vi.fn(),
		count: vi.fn(),
		create: vi.fn(),
		update: vi.fn(),
	},
	ChatReadStates: {
		findAll: vi.fn(),
		upsert: vi.fn(),
	},
	ChatReports: {
		create: vi.fn(),
		findByPk: vi.fn(),
		findAndCountAll: vi.fn(),
		update: vi.fn(),
	},
	GlobalChatPin: {
		upsert: vi.fn(),
		findByPk: vi.fn(),
		destroy: vi.fn(),
	},
	UserFriendships: {
		findOne: vi.fn(),
	},
	UserIgnores: {
		findAll: vi.fn(),
		destroy: vi.fn(),
	},
}));

vi.mock("#core/database/UserBadges", () => ({
	UserBadges: {
		findAll: vi.fn(),
		findOne: vi.fn(),
	},
}));

vi.mock("#core/database/GangMembers", () => ({
	default: {
		findOne: vi.fn(),
		findAll: vi.fn(),
	},
}));

vi.mock("#core/database/GangRoles", () => ({
	GangRoles: {
		findOne: vi.fn(),
		findAll: vi.fn(),
	},
}));

vi.mock("#core/database/Users", () => ({
	Users: {
		findByPk: vi.fn(),
		update: vi.fn(),
		findAll: vi.fn(),
	},
}));

vi.mock("#bot/client", () => ({
	getClient: () => ({
		users: {
			fetch: vi.fn(async (userId: string) => ({
				avatarURL: () => `https://cdn.example/${userId}.png`,
			})),
		},
	}),
}));

import {
	ChatMessages,
	ChatReadStates,
	ChatReports,
	GlobalChatPin,
	UserFriendships,
	UserIgnores,
} from "#core/database/Social";
import { UserBadges } from "#core/database/UserBadges";
import GangMembers from "#core/database/GangMembers";
import { GangRoles } from "#core/database/GangRoles";
import { Users } from "#core/database/Users";
import { ChatRepository } from "#core/repositories/ChatRepository";

describe("ChatRepository", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(Users.findAll).mockResolvedValue([]);
		vi.mocked(GangMembers.findAll).mockResolvedValue([]);
		vi.mocked(GangRoles.findAll).mockResolvedValue([]);
		vi.mocked(UserIgnores.findAll).mockResolvedValue([]);
		vi.mocked(UserBadges.findAll).mockResolvedValue([]);
		vi.mocked(UserBadges.findOne).mockResolvedValue(null);
	});

	it("allows only current members to receive gang messages from their membership period", async () => {
		const joinedAt = new Date("2026-01-02T00:00:00.000Z");
		vi.mocked(GangMembers.findOne).mockResolvedValue({ joinedAt } as never);

		await expect(ChatRepository.CanReceiveMessage("member", {
			scope: "GANG",
			conversationKey: "GANG:3",
			senderId: "sender",
			recipientId: null,
			gangId: 3,
			createdAt: new Date("2026-01-02T00:00:00.000Z"),
		})).resolves.toBe(true);
		await expect(ChatRepository.CanReceiveMessage("member", {
			scope: "GANG",
			conversationKey: "GANG:3",
			senderId: "sender",
			recipientId: null,
			gangId: 3,
			createdAt: new Date("2026-01-01T23:59:59.999Z"),
		})).resolves.toBe(false);
	});

	it("streams private messages only to their two participants", async () => {
		const message = {
			scope: "PRIVATE" as const,
			conversationKey: "PRIVATE:alice:bob",
			senderId: "bob",
			recipientId: "alice",
			gangId: null,
			createdAt: new Date(),
		};

		await expect(ChatRepository.CanReceiveMessage("alice", message)).resolves.toBe(true);
		await expect(ChatRepository.CanReceiveMessage("mallory", message)).resolves.toBe(false);
	});

	it("does not reveal a private conversation without friendship or prior history", async () => {
		vi.mocked(UserFriendships.findOne).mockResolvedValue(null);
		vi.mocked(ChatMessages.count).mockResolvedValue(0);

		await expect(ChatRepository.GetMessages("mallory", "PRIVATE", "alice")).resolves.toBeNull();
		expect(ChatMessages.findAll).not.toHaveBeenCalled();
	});

	it("marks messages from ignored users so the client can reveal them", async () => {
		const now = new Date();
		vi.mocked(UserIgnores.findAll).mockResolvedValue([{ ignoredUserId: "alice" }] as never);
		vi.mocked(ChatMessages.findAll).mockResolvedValue([{
			id: 1,
			scope: "GLOBAL",
			conversationKey: "GLOBAL",
			senderId: "alice",
			recipientId: null,
			gangId: null,
			content: "hidden",
			isOfficial: false,
			promotedAt: null,
			createdAt: now,
		}] as never);
		vi.mocked(Users.findAll).mockResolvedValue([
			{ id: "alice", nickname: "Alice", avatarDecoration: 0 },
		] as never);

		const page = await ChatRepository.GetMessages("bob", "GLOBAL");

		expect(page?.messages[0]).toMatchObject({ content: "hidden", isIgnored: true, canIgnore: true });
	});

	it("prevents private messages when either participant ignored the other", async () => {
		vi.mocked(UserFriendships.findOne).mockResolvedValue({ status: "ACCEPTED" } as never);
		vi.mocked(Users.findByPk).mockResolvedValue({ id: "bob" } as never);
		vi.mocked(UserIgnores.findAll).mockImplementation(async options => {
			const where = options?.where as { userId?: string } | undefined;
			return where?.userId === "bob" ? [{ ignoredUserId: "alice" }] as never : [];
		});

		await expect(ChatRepository.SendMessage("alice", "PRIVATE", "bob", "secret", false))
			.resolves.toEqual({ status: "NOT_AUTHORIZED" });
		expect(ChatMessages.create).not.toHaveBeenCalled();
	});

	it("lists private chats newest first with the other participant's profile", async () => {
		const now = Date.now();
		const messages = [
			{
				id: 12,
				scope: "PRIVATE",
				conversationKey: "PRIVATE:friend-a:me",
				senderId: "me",
				recipientId: "friend-a",
				gangId: null,
				content: "Latest from me",
				isOfficial: false,
				promotedAt: null,
				createdAt: new Date(now - 1_000),
			},
			{
				id: 7,
				scope: "PRIVATE",
				conversationKey: "PRIVATE:friend-b:me",
				senderId: "friend-b",
				recipientId: "me",
				gangId: null,
				content: "Earlier from a friend",
				isOfficial: false,
				promotedAt: null,
				createdAt: new Date(now - 60_000),
			},
		];
		vi.mocked(ChatMessages.findAll)
			.mockResolvedValueOnce([{ id: 12 }, { id: 7 }] as never)
			.mockResolvedValueOnce(messages as never);
		vi.mocked(Users.findAll)
			.mockResolvedValueOnce([
				{ id: "me", nickname: "Me", avatarDecoration: 1 },
				{ id: "friend-b", nickname: "Friend B", avatarDecoration: 1 },
			] as never)
			.mockResolvedValueOnce([
				{ id: "friend-a", nickname: "Friend A", avatarDecoration: 1 },
				{ id: "friend-b", nickname: "Friend B", avatarDecoration: 1 },
			] as never);

		const result = await ChatRepository.GetPrivateChats("me");

		expect(result.map(chat => chat.userId)).toEqual(["friend-a", "friend-b"]);
		expect(result).toMatchObject([
			{ nickname: "Friend A", lastMessage: { content: "Latest from me" } },
			{ nickname: "Friend B", lastMessage: { content: "Earlier from a friend" } },
		]);
		expect(ChatMessages.findAll).toHaveBeenNthCalledWith(
			1,
			expect.objectContaining({
				group: ["conversationKey"],
				where: expect.objectContaining({
					scope: "PRIVATE",
					[Op.or]: [{ senderId: "me" }, { recipientId: "me" }],
					content: { [Op.ne]: null },
					deletedAt: null,
				}),
			}),
		);
		expect(ChatMessages.findAll).toHaveBeenLastCalledWith({
			where: { id: { [Op.in]: [12, 7] } },
			order: [["createdAt", "DESC"], ["id", "DESC"]],
		});
	});

	it("stores an immutable report snapshot with the required reason", async () => {
		vi.mocked(ChatMessages.findByPk).mockResolvedValue({
			id: 5,
			scope: "PRIVATE",
			conversationKey: "PRIVATE:alice:bob",
			senderId: "alice",
			gangId: null,
			content: "private message",
			deletedAt: null,
			createdAt: new Date(),
		} as never);
		vi.mocked(ChatReports.create).mockResolvedValue({} as never);

		await expect(ChatRepository.CreateReport("bob", 5, "  Abuso  ")).resolves.toBe("CREATED");
		expect(ChatReports.create).toHaveBeenCalledWith(
			expect.objectContaining({
				messageId: 5,
				snapshotScope: "PRIVATE",
				snapshotSenderId: "alice",
				snapshotContent: "private message",
				reason: "Abuso",
				status: "PENDING",
			}),
		);
	});

	it("aggregates unread messages across global, current-gang, and private conversations", async () => {
		vi.mocked(ChatReadStates.findAll).mockResolvedValue([
			{ conversationKey: "GLOBAL", lastReadMessageId: 10 },
			{ conversationKey: "GANG:3", lastReadMessageId: 12 },
		] as never);
		vi.mocked(ChatMessages.count)
			.mockResolvedValueOnce(2)
			.mockResolvedValueOnce(1)
			.mockResolvedValueOnce(3);
		vi.mocked(GangMembers.findOne).mockResolvedValue({
			gangId: 3,
			joinedAt: new Date("2026-01-01T00:00:00.000Z"),
		} as never);
		vi.mocked(ChatMessages.findAll).mockResolvedValue([
			{ conversationKey: "PRIVATE:alice:bob" },
		] as never);

		await expect(ChatRepository.GetUnreadCount("bob")).resolves.toBe(6);
		expect(ChatMessages.count).toHaveBeenCalledTimes(3);
	});

	it("charges a global Megaphone and replaces the 24-hour pin in the same transaction", async () => {
		const now = new Date();
		const message = {
			id: 27,
			scope: "GLOBAL",
			conversationKey: "GLOBAL",
			senderId: "alice",
			recipientId: null,
			gangId: null,
			content: "Notice",
			isOfficial: false,
			promotedAt: now,
			createdAt: now,
		};
		vi.mocked(ChatMessages.findOne).mockResolvedValue(null);
		vi.mocked(Users.update).mockResolvedValue([1] as never);
		vi.mocked(ChatMessages.create).mockResolvedValue(message as never);
		vi.mocked(Users.findByPk).mockResolvedValue({ specialCoin: 50, nickname: "Alice" } as never);
		vi.mocked(Users.findAll).mockResolvedValue([
			{ id: "alice", nickname: "Alice", avatarDecoration: 1 },
		] as never);

		const result = await ChatRepository.SendMessage("alice", "GLOBAL", undefined, "Notice", true);

		expect(result).toMatchObject({
			status: "SENT",
			message: {
				senderAvatarUrl: "https://cdn.example/alice.png",
				senderAvatarDecoration: "vip",
			},
		});
		expect(Users.update).toHaveBeenCalledWith(
			expect.objectContaining({ specialCoin: expect.anything() }),
			expect.objectContaining({ where: expect.objectContaining({ id: "alice" }) }),
		);
		expect(GlobalChatPin.upsert).toHaveBeenCalledWith(
			expect.objectContaining({
				id: "GLOBAL",
				messageId: 27,
				expiresAt: expect.any(Date),
			}),
			expect.anything(),
		);
		const pin = vi.mocked(GlobalChatPin.upsert).mock.calls[0][0];
		expect(pin.expiresAt.getTime() - now.getTime()).toBeCloseTo(24 * 60 * 60_000, -2);
	});

	it("does not charge a Megaphone when the sender is rate limited", async () => {
		vi.mocked(ChatMessages.findOne).mockResolvedValue({ id: 8 } as never);

		await expect(ChatRepository.SendMessage("alice", "GLOBAL", undefined, "Notice", true))
			.resolves.toMatchObject({ status: "RATE_LIMITED" });
		expect(Users.update).not.toHaveBeenCalled();
		expect(ChatMessages.create).not.toHaveBeenCalled();
	});

	it("purges expired message content without deleting moderation snapshots", async () => {
		vi.mocked(ChatMessages.update).mockResolvedValue([4] as never);
		vi.mocked(GlobalChatPin.destroy).mockResolvedValue(1 as never);

		await expect(ChatRepository.CleanupExpiredMessages()).resolves.toBe(4);
		expect(ChatMessages.update).toHaveBeenCalledWith(
			{ content: null },
			expect.objectContaining({ where: expect.any(Object) }),
		);
		expect(ChatReports.update).not.toHaveBeenCalled();
	});
});
