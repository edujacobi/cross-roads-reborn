"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const date_fns_1 = require("date-fns");
const Database_1 = require("#core/database/Database");
const Users_1 = require("#core/database/Users");
const Language_1 = require("#core/models/Language");
const Notification_1 = require("#core/models/Notification");
const User_1 = require("#core/models/User");
const UserRepository_1 = require("#core/repositories/UserRepository");
vitest_1.vi.mock("#core/database/Database", async () => {
    const { Sequelize } = await import("sequelize");
    return { sequelize: new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false }) };
});
(0, vitest_1.describe)("vote rewards", () => {
    (0, vitest_1.beforeEach)(async () => {
        vitest_1.vi.restoreAllMocks();
        await Users_1.Users.sync({ force: true });
        const now = new Date();
        await Database_1.sequelize.getQueryInterface().bulkInsert(Users_1.Users.getTableName(), [
            { id: "voter", specialCoin: 100, createdAt: now, updatedAt: now },
        ]);
        vitest_1.vi.spyOn(Notification_1.Notification, "Vote").mockResolvedValue();
    });
    (0, vitest_1.afterAll)(async () => {
        await Database_1.sequelize.close();
    });
    (0, vitest_1.afterEach)(() => {
        vitest_1.vi.unstubAllEnvs();
        vitest_1.vi.unstubAllGlobals();
    });
    (0, vitest_1.it)("rewards the same vote only once during the 11-to-12-hour overlap", async () => {
        const votedAt = (0, date_fns_1.addHours)(new Date(), -11.5);
        const first = new User_1.User("voter", Language_1.Language.English);
        const stale = new User_1.User("voter", Language_1.Language.English);
        (0, vitest_1.expect)(await first.ClaimVoteReward(votedAt)).toBe(true);
        (0, vitest_1.expect)(first.CanClaimVote()).toBe(true);
        (0, vitest_1.expect)(await stale.ClaimVoteReward(votedAt)).toBe(false);
        (0, vitest_1.expect)(stale.Vote.LastClaim).toEqual(votedAt);
        const stored = await UserRepository_1.UserRepository.FindById("voter");
        (0, vitest_1.expect)(stored?.specialCoin).toBe(110);
        (0, vitest_1.expect)(stored?.voteCount).toBe(1);
        (0, vitest_1.expect)(Notification_1.Notification.Vote).toHaveBeenCalledTimes(1);
    });
    (0, vitest_1.it)("atomically awards concurrent claims and accepts a later vote", async () => {
        const oldVote = (0, date_fns_1.addHours)(new Date(), -11.5);
        const first = new User_1.User("voter", Language_1.Language.English);
        const second = new User_1.User("voter", Language_1.Language.English);
        const results = await Promise.all([first.ClaimVoteReward(oldVote), second.ClaimVoteReward(oldVote)]);
        (0, vitest_1.expect)(results.filter(Boolean)).toHaveLength(1);
        (0, vitest_1.expect)(await second.ClaimVoteReward(new Date())).toBe(true);
        const stored = await UserRepository_1.UserRepository.FindById("voter");
        (0, vitest_1.expect)(stored?.specialCoin).toBe(120);
        (0, vitest_1.expect)(stored?.voteCount).toBe(2);
        (0, vitest_1.expect)(Notification_1.Notification.Vote).toHaveBeenCalledTimes(2);
    });
    (0, vitest_1.it)("rejects older votes and new votes before the claim cooldown", async () => {
        const user = new User_1.User("voter", Language_1.Language.English);
        const votedAt = (0, date_fns_1.addHours)(new Date(), -1);
        (0, vitest_1.expect)(await user.ClaimVoteReward(votedAt)).toBe(true);
        (0, vitest_1.expect)(await user.ClaimVoteReward((0, date_fns_1.addHours)(votedAt, -1))).toBe(false);
        (0, vitest_1.expect)(await user.ClaimVoteReward(new Date())).toBe(false);
        (0, vitest_1.expect)((await UserRepository_1.UserRepository.FindById("voter"))?.specialCoin).toBe(110);
        (0, vitest_1.expect)(Notification_1.Notification.Vote).toHaveBeenCalledTimes(1);
    });
    (0, vitest_1.it)("does not report success when the database update fails", async () => {
        vitest_1.vi.spyOn(UserRepository_1.UserRepository, "ClaimVoteReward").mockRejectedValue(new Error("database failure"));
        const user = new User_1.User("voter", Language_1.Language.English);
        await (0, vitest_1.expect)(user.ClaimVoteReward(new Date())).rejects.toThrow("database failure");
        (0, vitest_1.expect)(user.SpecialCoin).toBe(0);
        (0, vitest_1.expect)(Notification_1.Notification.Vote).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("shows cooldown instead of success when the command sees the same vote twice", async () => {
        vitest_1.vi.stubEnv("TOPGG_TOKEN", "test-token");
        vitest_1.vi.stubEnv("CLIENT_ID", "123");
        const votedAt = (0, date_fns_1.addHours)(new Date(), -11.5);
        vitest_1.vi.stubGlobal("fetch", vitest_1.vi.fn(async (url) => url.includes("/votes/")
            ? new Response(JSON.stringify({ created_at: votedAt.toISOString() }), { status: 200 })
            : new Response(null, { status: 404 })));
        const interaction = {
            deferred: true,
            user: { id: "voter" },
            client: { user: { avatarURL: () => "https://example.com/avatar.png" } },
            editReply: vitest_1.vi.fn(),
        };
        const imported = await import("#bot/commands/utility/vote");
        const command = imported.default ?? imported;
        await command.execute(interaction, new User_1.User("voter", Language_1.Language.Portuguese), Language_1.Language.Portuguese);
        await command.execute(interaction, new User_1.User("voter", Language_1.Language.Portuguese), Language_1.Language.Portuguese);
        const recentUser = new User_1.User("voter", Language_1.Language.Portuguese);
        recentUser.Vote.LastClaim = new Date();
        await command.execute(interaction, recentUser, Language_1.Language.Portuguese);
        const firstReply = JSON.stringify(interaction.editReply.mock.calls[0][0]);
        const secondReply = JSON.stringify(interaction.editReply.mock.calls[1][0]);
        const thirdReply = JSON.stringify(interaction.editReply.mock.calls[2][0]);
        (0, vitest_1.expect)(firstReply).toContain("Obrigado pelo seu voto!");
        (0, vitest_1.expect)(secondReply).toContain("Você já recebeu sua recompensa de voto");
        (0, vitest_1.expect)(secondReply).not.toContain("Obrigado pelo seu voto!");
        (0, vitest_1.expect)(thirdReply).toContain("Você já recebeu sua recompensa de voto");
        (0, vitest_1.expect)(thirdReply).not.toContain("Obrigado pelo seu voto!");
        (0, vitest_1.expect)((await UserRepository_1.UserRepository.FindById("voter"))?.specialCoin).toBe(110);
    });
    vitest_1.it.each([new Date(NaN), (0, date_fns_1.addHours)(new Date(), 1), (0, date_fns_1.addHours)(new Date(), -13)])("rejects invalid, future, or expired votes", async (votedAt) => {
        const user = new User_1.User("voter", Language_1.Language.English);
        (0, vitest_1.expect)(await user.ClaimVoteReward(votedAt)).toBe(false);
        (0, vitest_1.expect)((await UserRepository_1.UserRepository.FindById("voter"))?.specialCoin).toBe(100);
        (0, vitest_1.expect)(Notification_1.Notification.Vote).not.toHaveBeenCalled();
    });
});
//# sourceMappingURL=Vote.test.js.map