"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
vitest_1.vi.mock("#core/database/Database", () => ({
    sequelize: {
        transaction: vitest_1.vi.fn(async (_options, callback) => callback({})),
    },
}));
vitest_1.vi.mock("#core/database/Users", () => ({
    Users: {
        findByPk: vitest_1.vi.fn(),
        findAll: vitest_1.vi.fn(),
    },
}));
vitest_1.vi.mock("#bot/client", () => ({
    getClient: () => ({
        users: {
            fetch: vitest_1.vi.fn(async (id) => ({ avatarURL: () => `https://cdn.example/${id}.png` })),
        },
    }),
}));
vitest_1.vi.mock("#core/database/Social", () => ({
    UserFriendships: {
        findByPk: vitest_1.vi.fn(),
        findOne: vitest_1.vi.fn(),
        count: vitest_1.vi.fn(),
        create: vitest_1.vi.fn(),
        findAll: vitest_1.vi.fn(),
        destroy: vitest_1.vi.fn(),
    },
    UserSocialSettings: {
        findByPk: vitest_1.vi.fn(),
        findAll: vitest_1.vi.fn(),
        findOrCreate: vitest_1.vi.fn(),
        update: vitest_1.vi.fn(),
    },
    UserFriendProtections: {
        findOne: vitest_1.vi.fn(),
        upsert: vitest_1.vi.fn(),
        destroy: vitest_1.vi.fn(),
    },
    UserIgnores: {
        findAll: vitest_1.vi.fn(),
        findOrCreate: vitest_1.vi.fn(),
        destroy: vitest_1.vi.fn(),
    },
}));
vitest_1.vi.mock("#core/database/UserBadges", () => ({
    UserBadges: {
        findAll: vitest_1.vi.fn(),
        findOne: vitest_1.vi.fn(),
    },
}));
const Social_1 = require("#core/database/Social");
const UserBadges_1 = require("#core/database/UserBadges");
const Users_1 = require("#core/database/Users");
const SocialRepository_1 = require("#core/repositories/SocialRepository");
const request = {
    requesterId: "requester",
    recipientId: "recipient",
    status: "PENDING",
    update: vitest_1.vi.fn(),
    destroy: vitest_1.vi.fn(),
};
(0, vitest_1.describe)("SocialRepository", () => {
    (0, vitest_1.beforeEach)(() => {
        vitest_1.vi.clearAllMocks();
        vitest_1.vi.mocked(Social_1.UserFriendships.findByPk).mockResolvedValue(request);
        vitest_1.vi.mocked(Users_1.Users.findByPk).mockImplementation(async (id) => ({
            id: String(id),
            vipEternal: id === "requester",
            vipTime: null,
        }));
        vitest_1.vi.mocked(Social_1.UserFriendships.count).mockResolvedValue(0);
        vitest_1.vi.mocked(Social_1.UserSocialSettings.findOrCreate).mockResolvedValue([{}, true]);
        vitest_1.vi.mocked(Social_1.UserSocialSettings.findByPk).mockResolvedValue(null);
        vitest_1.vi.mocked(Users_1.Users.findAll).mockResolvedValue([]);
        vitest_1.vi.mocked(Social_1.UserSocialSettings.findAll).mockResolvedValue([]);
        vitest_1.vi.mocked(Social_1.UserIgnores.findAll).mockResolvedValue([]);
        vitest_1.vi.mocked(UserBadges_1.UserBadges.findAll).mockResolvedValue([]);
        vitest_1.vi.mocked(UserBadges_1.UserBadges.findOne).mockResolvedValue(null);
    });
    (0, vitest_1.it)("returns avatar URLs and decorations for friendship summaries", async () => {
        vitest_1.vi.mocked(Users_1.Users.findAll).mockResolvedValue([{
                id: "friend",
                nickname: "Friend",
                avatarDecoration: 0,
            }]);
        await (0, vitest_1.expect)(SocialRepository_1.SocialRepository.GetUserSocialSummaries(["friend"])).resolves.toEqual([{
                userId: "friend",
                nickname: "Friend",
                avatarUrl: "https://cdn.example/friend.png",
                avatarDecoration: "default",
                friendshipMode: "PEACEFUL",
                lastWebSeenAt: null,
            }]);
    });
    (0, vitest_1.it)("allows an active VIP to accept at 50 friends but enforces the other player's cap", async () => {
        vitest_1.vi.mocked(Social_1.UserFriendships.count)
            .mockResolvedValueOnce(49)
            .mockResolvedValueOnce(24);
        vitest_1.vi.mocked(request.update).mockResolvedValue(request);
        await (0, vitest_1.expect)(SocialRepository_1.SocialRepository.ResolveFriendRequest("recipient", 1, "accept")).resolves.toBe("ACCEPTED");
        (0, vitest_1.expect)(request.update).toHaveBeenCalledWith(vitest_1.expect.objectContaining({ status: "ACCEPTED" }), vitest_1.expect.anything());
    });
    (0, vitest_1.it)("does not accept when either non-VIP player is already at 25 friends", async () => {
        vitest_1.vi.mocked(Users_1.Users.findByPk).mockResolvedValue({
            id: "requester",
            vipEternal: false,
            vipTime: null,
        });
        vitest_1.vi.mocked(Social_1.UserFriendships.count)
            .mockResolvedValueOnce(25)
            .mockResolvedValueOnce(0);
        await (0, vitest_1.expect)(SocialRepository_1.SocialRepository.ResolveFriendRequest("recipient", 1, "accept")).resolves.toBe("FRIEND_LIMIT");
        (0, vitest_1.expect)(request.update).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("blocks changing friendship mode until the seven-day lock expires", async () => {
        vitest_1.vi.mocked(Social_1.UserSocialSettings.findOrCreate).mockResolvedValue([{
                friendshipMode: "PEACEFUL",
                friendshipModeChangedAt: new Date(Date.now() - 3 * 24 * 60 * 60_000),
                update: vitest_1.vi.fn(),
            }, false]);
        const result = await SocialRepository_1.SocialRepository.SetFriendshipMode("requester", "AGGRESSIVE");
        (0, vitest_1.expect)(result.status).toBe("LOCKED");
    });
    (0, vitest_1.it)("protects a pair of friends when either has peaceful mode", async () => {
        vitest_1.vi.mocked(Social_1.UserFriendships.findOne).mockResolvedValue({ status: "ACCEPTED" });
        vitest_1.vi.mocked(Social_1.UserSocialSettings.findByPk)
            .mockResolvedValueOnce({ friendshipMode: "AGGRESSIVE" })
            .mockResolvedValueOnce({ friendshipMode: "PEACEFUL" });
        await (0, vitest_1.expect)(SocialRepository_1.SocialRepository.CanDirectlyAttack("a", "b")).resolves.toBe("PEACEFUL");
        (0, vitest_1.expect)(Social_1.UserFriendProtections.findOne).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("keeps the post-unfriend protection until its expiry", async () => {
        vitest_1.vi.mocked(Social_1.UserFriendships.findOne).mockResolvedValue(null);
        vitest_1.vi.mocked(Social_1.UserFriendProtections.findOne).mockResolvedValue({ expiresAt: new Date(Date.now() + 1_000) });
        await (0, vitest_1.expect)(SocialRepository_1.SocialRepository.CanDirectlyAttack("a", "b")).resolves.toBe("COOLDOWN");
    });
    (0, vitest_1.it)("refuses to ignore developers and moderators", async () => {
        vitest_1.vi.mocked(UserBadges_1.UserBadges.findOne).mockResolvedValue({ id: 1 });
        await (0, vitest_1.expect)(SocialRepository_1.SocialRepository.SetIgnored("player", "moderator", true)).resolves.toBe("PROTECTED");
        (0, vitest_1.expect)(Social_1.UserIgnores.findOrCreate).not.toHaveBeenCalled();
        (0, vitest_1.expect)(Social_1.UserFriendships.findOne).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("stores ignore state without changing friendship", async () => {
        vitest_1.vi.mocked(Social_1.UserIgnores.findOrCreate).mockResolvedValue([{}, true]);
        await (0, vitest_1.expect)(SocialRepository_1.SocialRepository.SetIgnored("player", "friend", true)).resolves.toBe("IGNORED");
        (0, vitest_1.expect)(Social_1.UserFriendships.create).not.toHaveBeenCalled();
        (0, vitest_1.expect)(Social_1.UserFriendships.destroy).not.toHaveBeenCalled();
    });
});
//# sourceMappingURL=SocialRepository.test.js.map