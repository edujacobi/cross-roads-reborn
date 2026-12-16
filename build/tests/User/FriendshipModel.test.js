"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
vitest_1.vi.mock("#core/repositories/SocialRepository", () => ({
    SocialRepository: {
        GetFriendships: vitest_1.vi.fn(),
        GetSettings: vitest_1.vi.fn(),
        GetCapacity: vitest_1.vi.fn(),
        GetUserSocialSummaries: vitest_1.vi.fn(),
        SendFriendRequest: vitest_1.vi.fn(),
        ResolveFriendRequest: vitest_1.vi.fn(),
        RemoveFriend: vitest_1.vi.fn(),
        SetFriendshipMode: vitest_1.vi.fn(),
        CanDirectlyAttack: vitest_1.vi.fn(),
        GetIgnoredUsers: vitest_1.vi.fn(),
    },
}));
const Friendship_1 = require("#core/models/Friendship");
const SocialRepository_1 = require("#core/repositories/SocialRepository");
(0, vitest_1.describe)("Friendship list GraphQL shape", () => {
    (0, vitest_1.beforeEach)(() => {
        vitest_1.vi.clearAllMocks();
        vitest_1.vi.mocked(SocialRepository_1.SocialRepository.GetFriendships).mockImplementation(async (_userId, status) => status === "PENDING"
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
            ]
            : []);
        vitest_1.vi.mocked(SocialRepository_1.SocialRepository.GetSettings).mockResolvedValue(null);
        vitest_1.vi.mocked(SocialRepository_1.SocialRepository.GetCapacity).mockResolvedValue({ friendCount: 0, friendLimit: 25 });
        vitest_1.vi.mocked(SocialRepository_1.SocialRepository.GetIgnoredUsers).mockResolvedValue([]);
        vitest_1.vi.mocked(SocialRepository_1.SocialRepository.GetUserSocialSummaries).mockResolvedValue([
            { userId: "incoming-player", nickname: "Incoming", friendshipMode: "PEACEFUL", lastWebSeenAt: null },
            { userId: "outgoing-player", nickname: "Outgoing", friendshipMode: "PEACEFUL", lastWebSeenAt: null },
        ]);
    });
    (0, vitest_1.it)("returns non-null requestId fields for incoming and outgoing GraphQL requests", async () => {
        const page = await Friendship_1.Friendship.GetList("viewer");
        (0, vitest_1.expect)(page.incoming[0]).toMatchObject({
            requestId: 123,
            userId: "incoming-player",
            nickname: "Incoming",
        });
        (0, vitest_1.expect)(page.outgoing[0]).toMatchObject({
            requestId: 456,
            userId: "outgoing-player",
            nickname: "Outgoing",
        });
    });
    (0, vitest_1.it)("serializes last-seen timestamps returned as strings", async () => {
        const lastSeenAt = "2026-12-03T10:00:00.000Z";
        vitest_1.vi.mocked(SocialRepository_1.SocialRepository.GetSettings).mockResolvedValue({ lastWebSeenAt: lastSeenAt });
        vitest_1.vi.mocked(SocialRepository_1.SocialRepository.GetFriendships).mockImplementation(async (_userId, status) => status === "ACCEPTED"
            ? [{ userAId: "viewer", userBId: "friend", acceptedAt: null }]
            : []);
        vitest_1.vi.mocked(SocialRepository_1.SocialRepository.GetUserSocialSummaries).mockResolvedValue([
            { userId: "friend", lastWebSeenAt: lastSeenAt },
        ]);
        const page = await Friendship_1.Friendship.GetList("viewer");
        (0, vitest_1.expect)(page.lastWebSeenAt).toBe(lastSeenAt);
        (0, vitest_1.expect)(page.friends[0]?.lastWebSeenAt).toBe(lastSeenAt);
    });
});
//# sourceMappingURL=FriendshipModel.test.js.map