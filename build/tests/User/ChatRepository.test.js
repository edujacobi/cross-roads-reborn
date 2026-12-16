"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const sequelize_1 = require("sequelize");
vitest_1.vi.mock("#core/database/Database", () => ({
    sequelize: {
        transaction: vitest_1.vi.fn(async (_options, callback) => callback({})),
    },
}));
vitest_1.vi.mock("#core/database/Social", () => ({
    ChatMessages: {
        findByPk: vitest_1.vi.fn(),
        findOne: vitest_1.vi.fn(),
        findAll: vitest_1.vi.fn(),
        count: vitest_1.vi.fn(),
        create: vitest_1.vi.fn(),
        update: vitest_1.vi.fn(),
    },
    ChatReadStates: {
        findAll: vitest_1.vi.fn(),
        upsert: vitest_1.vi.fn(),
    },
    ChatReports: {
        create: vitest_1.vi.fn(),
        findByPk: vitest_1.vi.fn(),
        findAndCountAll: vitest_1.vi.fn(),
        update: vitest_1.vi.fn(),
    },
    GlobalChatPin: {
        upsert: vitest_1.vi.fn(),
        findByPk: vitest_1.vi.fn(),
        destroy: vitest_1.vi.fn(),
    },
    UserFriendships: {
        findOne: vitest_1.vi.fn(),
    },
    UserIgnores: {
        findAll: vitest_1.vi.fn(),
        destroy: vitest_1.vi.fn(),
    },
}));
vitest_1.vi.mock("#core/database/UserBadges", () => ({
    UserBadges: {
        findAll: vitest_1.vi.fn(),
        findOne: vitest_1.vi.fn(),
    },
}));
vitest_1.vi.mock("#core/database/GangMembers", () => ({
    default: {
        findOne: vitest_1.vi.fn(),
        findAll: vitest_1.vi.fn(),
    },
}));
vitest_1.vi.mock("#core/database/GangRoles", () => ({
    GangRoles: {
        findOne: vitest_1.vi.fn(),
        findAll: vitest_1.vi.fn(),
    },
}));
vitest_1.vi.mock("#core/database/Users", () => ({
    Users: {
        findByPk: vitest_1.vi.fn(),
        update: vitest_1.vi.fn(),
        findAll: vitest_1.vi.fn(),
    },
}));
vitest_1.vi.mock("#bot/client", () => ({
    getClient: () => ({
        users: {
            fetch: vitest_1.vi.fn(async (userId) => ({
                avatarURL: () => `https://cdn.example/${userId}.png`,
            })),
        },
    }),
}));
const Social_1 = require("#core/database/Social");
const UserBadges_1 = require("#core/database/UserBadges");
const GangMembers_1 = __importDefault(require("#core/database/GangMembers"));
const GangRoles_1 = require("#core/database/GangRoles");
const Users_1 = require("#core/database/Users");
const ChatRepository_1 = require("#core/repositories/ChatRepository");
(0, vitest_1.describe)("ChatRepository", () => {
    (0, vitest_1.beforeEach)(() => {
        vitest_1.vi.clearAllMocks();
        vitest_1.vi.mocked(Users_1.Users.findAll).mockResolvedValue([]);
        vitest_1.vi.mocked(GangMembers_1.default.findAll).mockResolvedValue([]);
        vitest_1.vi.mocked(GangRoles_1.GangRoles.findAll).mockResolvedValue([]);
        vitest_1.vi.mocked(Social_1.UserIgnores.findAll).mockResolvedValue([]);
        vitest_1.vi.mocked(UserBadges_1.UserBadges.findAll).mockResolvedValue([]);
        vitest_1.vi.mocked(UserBadges_1.UserBadges.findOne).mockResolvedValue(null);
    });
    (0, vitest_1.it)("allows only current members to receive gang messages from their membership period", async () => {
        const joinedAt = new Date("2026-01-02T00:00:00.000Z");
        vitest_1.vi.mocked(GangMembers_1.default.findOne).mockResolvedValue({ joinedAt });
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.CanReceiveMessage("member", {
            scope: "GANG",
            conversationKey: "GANG:3",
            senderId: "sender",
            recipientId: null,
            gangId: 3,
            createdAt: new Date("2026-01-02T00:00:00.000Z"),
        })).resolves.toBe(true);
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.CanReceiveMessage("member", {
            scope: "GANG",
            conversationKey: "GANG:3",
            senderId: "sender",
            recipientId: null,
            gangId: 3,
            createdAt: new Date("2026-01-01T23:59:59.999Z"),
        })).resolves.toBe(false);
    });
    (0, vitest_1.it)("streams private messages only to their two participants", async () => {
        const message = {
            scope: "PRIVATE",
            conversationKey: "PRIVATE:alice:bob",
            senderId: "bob",
            recipientId: "alice",
            gangId: null,
            createdAt: new Date(),
        };
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.CanReceiveMessage("alice", message)).resolves.toBe(true);
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.CanReceiveMessage("mallory", message)).resolves.toBe(false);
    });
    (0, vitest_1.it)("does not reveal a private conversation without friendship or prior history", async () => {
        vitest_1.vi.mocked(Social_1.UserFriendships.findOne).mockResolvedValue(null);
        vitest_1.vi.mocked(Social_1.ChatMessages.count).mockResolvedValue(0);
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.GetMessages("mallory", "PRIVATE", "alice")).resolves.toBeNull();
        (0, vitest_1.expect)(Social_1.ChatMessages.findAll).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("marks messages from ignored users so the client can reveal them", async () => {
        const now = new Date();
        vitest_1.vi.mocked(Social_1.UserIgnores.findAll).mockResolvedValue([{ ignoredUserId: "alice" }]);
        vitest_1.vi.mocked(Social_1.ChatMessages.findAll).mockResolvedValue([{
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
            }]);
        vitest_1.vi.mocked(Users_1.Users.findAll).mockResolvedValue([
            { id: "alice", nickname: "Alice", avatarDecoration: 0 },
        ]);
        const page = await ChatRepository_1.ChatRepository.GetMessages("bob", "GLOBAL");
        (0, vitest_1.expect)(page?.messages[0]).toMatchObject({ content: "hidden", isIgnored: true, canIgnore: true });
    });
    (0, vitest_1.it)("prevents private messages when either participant ignored the other", async () => {
        vitest_1.vi.mocked(Social_1.UserFriendships.findOne).mockResolvedValue({ status: "ACCEPTED" });
        vitest_1.vi.mocked(Users_1.Users.findByPk).mockResolvedValue({ id: "bob" });
        vitest_1.vi.mocked(Social_1.UserIgnores.findAll).mockImplementation(async (options) => {
            const where = options?.where;
            return where?.userId === "bob" ? [{ ignoredUserId: "alice" }] : [];
        });
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.SendMessage("alice", "PRIVATE", "bob", "secret", false))
            .resolves.toEqual({ status: "NOT_AUTHORIZED" });
        (0, vitest_1.expect)(Social_1.ChatMessages.create).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("lists private chats newest first with the other participant's profile", async () => {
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
        vitest_1.vi.mocked(Social_1.ChatMessages.findAll)
            .mockResolvedValueOnce([{ id: 12 }, { id: 7 }])
            .mockResolvedValueOnce(messages);
        vitest_1.vi.mocked(Users_1.Users.findAll)
            .mockResolvedValueOnce([
            { id: "me", nickname: "Me", avatarDecoration: 1 },
            { id: "friend-b", nickname: "Friend B", avatarDecoration: 1 },
        ])
            .mockResolvedValueOnce([
            { id: "friend-a", nickname: "Friend A", avatarDecoration: 1 },
            { id: "friend-b", nickname: "Friend B", avatarDecoration: 1 },
        ]);
        const result = await ChatRepository_1.ChatRepository.GetPrivateChats("me");
        (0, vitest_1.expect)(result.map(chat => chat.userId)).toEqual(["friend-a", "friend-b"]);
        (0, vitest_1.expect)(result).toMatchObject([
            { nickname: "Friend A", lastMessage: { content: "Latest from me" } },
            { nickname: "Friend B", lastMessage: { content: "Earlier from a friend" } },
        ]);
        (0, vitest_1.expect)(Social_1.ChatMessages.findAll).toHaveBeenNthCalledWith(1, vitest_1.expect.objectContaining({
            group: ["conversationKey"],
            where: vitest_1.expect.objectContaining({
                scope: "PRIVATE",
                [sequelize_1.Op.or]: [{ senderId: "me" }, { recipientId: "me" }],
                content: { [sequelize_1.Op.ne]: null },
                deletedAt: null,
            }),
        }));
        (0, vitest_1.expect)(Social_1.ChatMessages.findAll).toHaveBeenLastCalledWith({
            where: { id: { [sequelize_1.Op.in]: [12, 7] } },
            order: [["createdAt", "DESC"], ["id", "DESC"]],
        });
    });
    (0, vitest_1.it)("stores an immutable report snapshot with the required reason", async () => {
        vitest_1.vi.mocked(Social_1.ChatMessages.findByPk).mockResolvedValue({
            id: 5,
            scope: "PRIVATE",
            conversationKey: "PRIVATE:alice:bob",
            senderId: "alice",
            gangId: null,
            content: "private message",
            deletedAt: null,
            createdAt: new Date(),
        });
        vitest_1.vi.mocked(Social_1.ChatReports.create).mockResolvedValue({});
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.CreateReport("bob", 5, "  Abuso  ")).resolves.toBe("CREATED");
        (0, vitest_1.expect)(Social_1.ChatReports.create).toHaveBeenCalledWith(vitest_1.expect.objectContaining({
            messageId: 5,
            snapshotScope: "PRIVATE",
            snapshotSenderId: "alice",
            snapshotContent: "private message",
            reason: "Abuso",
            status: "PENDING",
        }));
    });
    (0, vitest_1.it)("aggregates unread messages across global, current-gang, and private conversations", async () => {
        vitest_1.vi.mocked(Social_1.ChatReadStates.findAll).mockResolvedValue([
            { conversationKey: "GLOBAL", lastReadMessageId: 10 },
            { conversationKey: "GANG:3", lastReadMessageId: 12 },
        ]);
        vitest_1.vi.mocked(Social_1.ChatMessages.count)
            .mockResolvedValueOnce(2)
            .mockResolvedValueOnce(1)
            .mockResolvedValueOnce(3);
        vitest_1.vi.mocked(GangMembers_1.default.findOne).mockResolvedValue({
            gangId: 3,
            joinedAt: new Date("2026-01-01T00:00:00.000Z"),
        });
        vitest_1.vi.mocked(Social_1.ChatMessages.findAll).mockResolvedValue([
            { conversationKey: "PRIVATE:alice:bob" },
        ]);
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.GetUnreadCount("bob")).resolves.toBe(6);
        (0, vitest_1.expect)(Social_1.ChatMessages.count).toHaveBeenCalledTimes(3);
    });
    (0, vitest_1.it)("charges a global Megaphone and replaces the 24-hour pin in the same transaction", async () => {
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
        vitest_1.vi.mocked(Social_1.ChatMessages.findOne).mockResolvedValue(null);
        vitest_1.vi.mocked(Users_1.Users.update).mockResolvedValue([1]);
        vitest_1.vi.mocked(Social_1.ChatMessages.create).mockResolvedValue(message);
        vitest_1.vi.mocked(Users_1.Users.findByPk).mockResolvedValue({ specialCoin: 50, nickname: "Alice" });
        vitest_1.vi.mocked(Users_1.Users.findAll).mockResolvedValue([
            { id: "alice", nickname: "Alice", avatarDecoration: 1 },
        ]);
        const result = await ChatRepository_1.ChatRepository.SendMessage("alice", "GLOBAL", undefined, "Notice", true);
        (0, vitest_1.expect)(result).toMatchObject({
            status: "SENT",
            message: {
                senderAvatarUrl: "https://cdn.example/alice.png",
                senderAvatarDecoration: "vip",
            },
        });
        (0, vitest_1.expect)(Users_1.Users.update).toHaveBeenCalledWith(vitest_1.expect.objectContaining({ specialCoin: vitest_1.expect.anything() }), vitest_1.expect.objectContaining({ where: vitest_1.expect.objectContaining({ id: "alice" }) }));
        (0, vitest_1.expect)(Social_1.GlobalChatPin.upsert).toHaveBeenCalledWith(vitest_1.expect.objectContaining({
            id: "GLOBAL",
            messageId: 27,
            expiresAt: vitest_1.expect.any(Date),
        }), vitest_1.expect.anything());
        const pin = vitest_1.vi.mocked(Social_1.GlobalChatPin.upsert).mock.calls[0][0];
        (0, vitest_1.expect)(pin.expiresAt.getTime() - now.getTime()).toBeCloseTo(24 * 60 * 60_000, -2);
    });
    (0, vitest_1.it)("does not charge a Megaphone when the sender is rate limited", async () => {
        vitest_1.vi.mocked(Social_1.ChatMessages.findOne).mockResolvedValue({ id: 8 });
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.SendMessage("alice", "GLOBAL", undefined, "Notice", true))
            .resolves.toMatchObject({ status: "RATE_LIMITED" });
        (0, vitest_1.expect)(Users_1.Users.update).not.toHaveBeenCalled();
        (0, vitest_1.expect)(Social_1.ChatMessages.create).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("purges expired message content without deleting moderation snapshots", async () => {
        vitest_1.vi.mocked(Social_1.ChatMessages.update).mockResolvedValue([4]);
        vitest_1.vi.mocked(Social_1.GlobalChatPin.destroy).mockResolvedValue(1);
        await (0, vitest_1.expect)(ChatRepository_1.ChatRepository.CleanupExpiredMessages()).resolves.toBe(4);
        (0, vitest_1.expect)(Social_1.ChatMessages.update).toHaveBeenCalledWith({ content: null }, vitest_1.expect.objectContaining({ where: vitest_1.expect.any(Object) }));
        (0, vitest_1.expect)(Social_1.ChatReports.update).not.toHaveBeenCalled();
    });
});
//# sourceMappingURL=ChatRepository.test.js.map