import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addHours } from "date-fns";
import { sequelize } from "#core/database/Database";
import { Users } from "#core/database/Users";
import { Language } from "#core/models/Language";
import { Notification } from "#core/models/Notification";
import { User } from "#core/models/User";
import { UserRepository } from "#core/repositories/UserRepository";

vi.mock("#core/database/Database", async () => {
	const { Sequelize } = await import("sequelize");
	return { sequelize: new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false }) };
});

describe("vote rewards", () => {
	beforeEach(async () => {
		vi.restoreAllMocks();
		await Users.sync({ force: true });
		const now = new Date();
		await sequelize.getQueryInterface().bulkInsert(Users.getTableName(), [
			{ id: "voter", specialCoin: 100, createdAt: now, updatedAt: now },
		]);
		vi.spyOn(Notification, "Vote").mockResolvedValue();
	});

	afterAll(async () => {
		await sequelize.close();
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
	});

	it("rewards the same vote only once during the 11-to-12-hour overlap", async () => {
		const votedAt = addHours(new Date(), -11.5);
		const first = new User("voter", Language.English);
		const stale = new User("voter", Language.English);

		expect(await first.ClaimVoteReward(votedAt)).toBe(true);
		expect(first.CanClaimVote()).toBe(true);
		expect(await stale.ClaimVoteReward(votedAt)).toBe(false);
		expect(stale.Vote.LastClaim).toEqual(votedAt);
		const stored = await UserRepository.FindById("voter");
		expect(stored?.specialCoin).toBe(110);
		expect(stored?.voteCount).toBe(1);
		expect(Notification.Vote).toHaveBeenCalledTimes(1);
	});

	it("atomically awards concurrent claims and accepts a later vote", async () => {
		const oldVote = addHours(new Date(), -11.5);
		const first = new User("voter", Language.English);
		const second = new User("voter", Language.English);

		const results = await Promise.all([first.ClaimVoteReward(oldVote), second.ClaimVoteReward(oldVote)]);
		expect(results.filter(Boolean)).toHaveLength(1);
		expect(await second.ClaimVoteReward(new Date())).toBe(true);
		const stored = await UserRepository.FindById("voter");
		expect(stored?.specialCoin).toBe(120);
		expect(stored?.voteCount).toBe(2);
		expect(Notification.Vote).toHaveBeenCalledTimes(2);
	});

	it("rejects older votes and new votes before the claim cooldown", async () => {
		const user = new User("voter", Language.English);
		const votedAt = addHours(new Date(), -1);
		expect(await user.ClaimVoteReward(votedAt)).toBe(true);
		expect(await user.ClaimVoteReward(addHours(votedAt, -1))).toBe(false);
		expect(await user.ClaimVoteReward(new Date())).toBe(false);
		expect((await UserRepository.FindById("voter"))?.specialCoin).toBe(110);
		expect(Notification.Vote).toHaveBeenCalledTimes(1);
	});

	it("does not report success when the database update fails", async () => {
		vi.spyOn(UserRepository, "ClaimVoteReward").mockRejectedValue(new Error("database failure"));
		const user = new User("voter", Language.English);
		await expect(user.ClaimVoteReward(new Date())).rejects.toThrow("database failure");
		expect(user.SpecialCoin).toBe(0);
		expect(Notification.Vote).not.toHaveBeenCalled();
	});

	it("shows cooldown instead of success when the command sees the same vote twice", async () => {
		vi.stubEnv("TOPGG_TOKEN", "test-token");
		vi.stubEnv("CLIENT_ID", "123");
		const votedAt = addHours(new Date(), -11.5);
		vi.stubGlobal("fetch", vi.fn(async (url: string) => url.includes("/votes/")
			? new Response(JSON.stringify({ created_at: votedAt.toISOString() }), { status: 200 })
			: new Response(null, { status: 404 })));
		const interaction = {
			deferred: true,
			user: { id: "voter" },
			client: { user: { avatarURL: () => "https://example.com/avatar.png" } },
			editReply: vi.fn(),
		};
		const imported = await import("#bot/commands/utility/vote") as unknown as {
			default?: { execute: (interaction: never, user: User, language: Language) => Promise<void> };
			execute?: (interaction: never, user: User, language: Language) => Promise<void>;
		};
		const command = imported.default ?? imported as Required<typeof imported>;
		await command.execute(interaction as never, new User("voter", Language.Portuguese), Language.Portuguese);
		await command.execute(interaction as never, new User("voter", Language.Portuguese), Language.Portuguese);
		const recentUser = new User("voter", Language.Portuguese);
		recentUser.Vote.LastClaim = new Date();
		await command.execute(interaction as never, recentUser, Language.Portuguese);

		const firstReply = JSON.stringify(interaction.editReply.mock.calls[0][0]);
		const secondReply = JSON.stringify(interaction.editReply.mock.calls[1][0]);
		const thirdReply = JSON.stringify(interaction.editReply.mock.calls[2][0]);
		expect(firstReply).toContain("Obrigado pelo seu voto!");
		expect(secondReply).toContain("Você já recebeu sua recompensa de voto");
		expect(secondReply).not.toContain("Obrigado pelo seu voto!");
		expect(thirdReply).toContain("Você já recebeu sua recompensa de voto");
		expect(thirdReply).not.toContain("Obrigado pelo seu voto!");
		expect((await UserRepository.FindById("voter"))?.specialCoin).toBe(110);
	});

	it.each([new Date(NaN), addHours(new Date(), 1), addHours(new Date(), -13)])(
		"rejects invalid, future, or expired votes",
		async votedAt => {
			const user = new User("voter", Language.English);
			expect(await user.ClaimVoteReward(votedAt)).toBe(false);
			expect((await UserRepository.FindById("voter"))?.specialCoin).toBe(100);
			expect(Notification.Vote).not.toHaveBeenCalled();
		},
	);
});
