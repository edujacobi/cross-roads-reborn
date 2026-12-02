import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Heist } from "#core/models/Heist";
import { User } from "#core/models/User";
import { MultiplayerSession } from "#core/models/MultiplayerSession";
import { InvestmentRobberyReason } from "#core/models/InvestmentRobbery";
import { GangHeists } from "#core/database/GangHeists";
import { GangHeistRepository } from "#core/repositories/GangHeistRepository";
import { ItemList } from "#core/types/Items";
import { HeistMissionId } from "#core/types/Heist";
import { BundleId, GangBaseId, ItemId } from "#core/types/Ids";
import { globalStrings, Language } from "#core/models/Language";
import { NotificationType } from "#core/types/Notifications";

const {
	mockRandomInt,
	mockGetGangById,
	mockCanBeatUser,
	mockBeatUpLock,
	mockBeatUpResolve,
	mockBeatUpRelease,
	mockCanRob,
	mockRobberyLock,
	mockRobberyResolve,
	mockRobberyRelease,
	mockCasinoCanPlay,
	mockCasinoStart,
	mockWebPushSend,
	mockRecord,
	mockRepository,
	mockGetGangByUserId,
	mockInvestmentValidation,
	mockInvestmentOutcome,
} = vi.hoisted(() => ({
	mockRandomInt: vi.fn(),
	mockGetGangById: vi.fn(),
	mockGetGangByUserId: vi.fn(),
	mockInvestmentValidation: vi.fn(),
	mockInvestmentOutcome: vi.fn(),
	mockCanBeatUser: vi.fn(),
	mockBeatUpLock: vi.fn(),
	mockBeatUpResolve: vi.fn(),
	mockBeatUpRelease: vi.fn(),
	mockCanRob: vi.fn(),
	mockRobberyLock: vi.fn(),
	mockRobberyResolve: vi.fn(),
	mockRobberyRelease: vi.fn(),
	mockCasinoCanPlay: vi.fn(),
	mockCasinoStart: vi.fn(),
	mockWebPushSend: vi.fn(),
	mockRecord: vi.fn(),
	mockRepository: {
		Create: vi.fn(),
		Update: vi.fn(),
		Finish: vi.fn(),
		FindActive: vi.fn(),
		PruneFinished: vi.fn(),
		ReleaseLocks: vi.fn(),
	},
}));

vi.mock("node:crypto", async importOriginal => {
	const actual = await importOriginal<typeof import("node:crypto")>();
	return { ...actual, randomInt: mockRandomInt };
});

vi.mock("#core/models/BeatUp", async importOriginal => ({
	...await importOriginal<typeof import("#core/models/BeatUp")>(),
	BeatUp: class {
		CanBeatUser() {
			return mockCanBeatUser();
		}
		LockStates(useGrenade: boolean) {
			return mockBeatUpLock(useGrenade);
		}
		Resolve(response: string) {
			return mockBeatUpResolve(response);
		}
		ReleaseLocks() {
			return mockBeatUpRelease();
		}
	},
}));

vi.mock("#core/models/strategies/robbery/UserRobberyStrategy", async importOriginal => ({
	...await importOriginal<typeof import("#core/models/strategies/robbery/UserRobberyStrategy")>(),
	UserRobberyStrategy: class {
		CanRob() {
			return mockCanRob();
		}
		LockStates(useGrenade: boolean) {
			return mockRobberyLock(useGrenade);
		}
		Resolve(response: string) {
			return mockRobberyResolve(response);
		}
		ReleaseLocks() {
			return mockRobberyRelease();
		}
	},
}));

vi.mock("#core/models/Casino", () => ({
	Casino: {
		CanUserPlayGame: mockCasinoCanPlay,
		StartUserGame: mockCasinoStart,
		FinishUserGameWithWin: vi.fn(),
		FinishUserGameWithLoss: vi.fn(),
	},
}));

vi.mock("#core/models/Gang", () => ({
	Gang: { GetById: mockGetGangById, GetByUserId: mockGetGangByUserId },
}));

vi.mock("#core/models/InvestmentRobbery", async importOriginal => {
	const actual = await importOriginal<typeof import("#core/models/InvestmentRobbery")>();
	return {
		...actual,
		InvestmentRobbery: class {
			constructor(_gang: unknown, _leader: User, public Target: User) {}
			Participants = new Map();
			InvestmentBase = { Name: { 0: "Bar", 1: "Bar", 2: "Bar" }, ImageUrl: "" };
			InvestmentData = { accumulatedYield: 1_000 };
			Validate = () => mockInvestmentValidation();
			ValidateJoin = () => ({ success: true });
			ApplyAttackerState = vi.fn(async (participant: User) => {
				this.Participants.set(participant.Id, participant);
			});
			RemoveParticipant = vi.fn(async (participant: User) => {
				this.Participants.delete(participant.Id);
				participant.Robbery.IsRobbingId = null;
				participant.Robbery.ParticipatingInGangAction = false;
				await participant.Update({ robbingUserId: null, robberyParticipatingInGangAction: false });
			});
			ApplyDefenderState = vi.fn(actual.InvestmentRobbery.prototype.ApplyDefenderState);
			ClearTargetState = vi.fn(actual.InvestmentRobbery.prototype.ClearTargetState);
			ClearAttackerStates = vi.fn(async () => {
				await this.ClearTargetState();
			});
			Abort = vi.fn(async () => {
				await this.ClearAttackerStates();
			});
			CalculateAndApplyOutcome = mockInvestmentOutcome;
		},
	};
});

vi.mock("#core/repositories/MultiplayerSessionRepository", () => ({
	MultiplayerSessionRepository: mockRepository,
}));

vi.mock("#core/models/WebPush", () => ({
	WebPush: { Send: mockWebPushSend },
}));

vi.mock("#core/models/NotificationHistory", () => ({
	NotificationHistory: { Record: mockRecord },
}));

function makeUser(id: string): User {
	const user = new User(id);
	user.Nickname = `Player ${id}`;
	user.Money = 50_000;
	vi.spyOn(user, "GetInfo").mockResolvedValue(user);
	vi.spyOn(user, "Update").mockResolvedValue(true);
	return user;
}

function makeHeistState() {
	return GangHeists.build({
		gangId: 1,
		mission1Completed: false,
		mission2Completed: false,
		mission3Completed: false,
		heistWins: 0,
		heistLosses: 0,
		totalStolen: 0,
	});
}

describe("Multiplayer sessions", () => {
	beforeEach(async () => {
		vi.useFakeTimers();
		vi.clearAllMocks();
		mockGetGangById.mockReset().mockResolvedValue(null);
		mockGetGangByUserId.mockReset().mockResolvedValue(null);
		mockInvestmentValidation.mockReset().mockResolvedValue({ success: true });
		mockRepository.FindActive.mockResolvedValue([]);
		mockRepository.Create.mockResolvedValue(undefined);
		mockRepository.Update.mockResolvedValue(undefined);
		mockRepository.Finish.mockResolvedValue(undefined);
		mockRepository.PruneFinished.mockResolvedValue(undefined);
		mockRepository.ReleaseLocks.mockResolvedValue(undefined);
		mockCanBeatUser.mockResolvedValue({ canBeat: true, message: "" });
		mockBeatUpLock.mockResolvedValue({
			cannotRun: false,
			usedGunSkin: "",
			usedGunName: "Pistol",
			usedGrenade: false,
			timeInHospitalBase: 45,
			timeInHospitalAditional: 5,
		});
		mockBeatUpResolve.mockResolvedValue({ success: true, defenderHospitalTime: new Date() });
		mockBeatUpRelease.mockResolvedValue(undefined);
		mockCanRob.mockResolvedValue({ canRob: true, message: "" });
		mockRobberyLock.mockResolvedValue({
			cannotReact: false,
			cannotCallPolice: false,
			usedGunSkin: "",
			usedGunName: "Pistol",
			usedGrenade: false,
			attackerTimeInPrison: 10,
			attackerAditionalTimeCallPolice: 5,
			defenderTimeInHospital: 25,
		});
		mockRobberyResolve.mockResolvedValue({ success: true, moneyRobbed: 1_000 });
		mockRobberyRelease.mockResolvedValue(undefined);
		mockCasinoCanPlay.mockResolvedValue({ canPlay: true, message: "" });
		mockCasinoStart.mockResolvedValue(true);
		mockWebPushSend.mockReset().mockResolvedValue(undefined);
		mockRecord.mockReset().mockResolvedValue(undefined);
		await MultiplayerSession.Stop();
	});

	afterEach(async () => {
		await MultiplayerSession.Stop();
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	it.each(["beatUp", "userRobbery"] as const)("includes weapon and response consequences in %s queries and updates", async kind => {
		const attacker = makeUser("attacker");
		const defender = makeUser("defender");
		attacker.BestGun = {
			...ItemList[ItemId.Pistol],
			SelectedSkin: BundleId.Default,
			RemainingTime: new Date(),
			Quantity: 1,
		};
		const listener = vi.fn();
		const unsubscribe = MultiplayerSession.Subscribe(defender.Id, null, listener);
		const started = kind === "beatUp"
			? await MultiplayerSession.StartBeatUp(attacker, defender, false)
			: await MultiplayerSession.StartUserRobbery(attacker, defender, false);
		expect(started.success).toBe(true);
		if (!started.success) return;
		const expected = {
			weaponName: ItemList[ItemId.Pistol].Description[Language.Portuguese],
			weaponEmoji: "",
			weaponImageUrl: `https://cdn.discordapp.com/emojis/${ItemList[ItemId.Pistol].Skin[BundleId.Default].Id}.png`,
			usedGrenade: false,
			hospitalMinutes: kind === "beatUp" ? 45 : 25,
			hospitalMinutesDelta: kind === "beatUp" ? 5 : 0,
			prisonMinutesDelta: kind === "userRobbery" ? 5 : 0,
		};
		expect(started.session.duelDetails).toEqual(expected);
		expect(MultiplayerSession.GetVisibleSession(started.session.id, defender.Id, null)?.duelDetails).toEqual(expected);
		expect(listener).toHaveBeenCalledWith(expect.objectContaining({ duelDetails: expected }));
		unsubscribe();
	});

	it.each(["beatUp", "userRobbery"] as const)("sends an urgent, actionable push for %s", async kind => {
		const attacker = makeUser("attacker");
		const defender = makeUser("defender");
		defender.Language = Language.Portuguese;
		const started = kind === "beatUp"
			? await MultiplayerSession.StartBeatUp(attacker, defender, false)
			: await MultiplayerSession.StartUserRobbery(attacker, defender, false);

		expect(started.success).toBe(true);
		if (!started.success) return;

		const isBeatUp = kind === "beatUp";
		expect(mockWebPushSend).toHaveBeenCalledWith(
			defender.Id,
			expect.stringContaining(`Player ${attacker.Id} está tentando`),
			expect.objectContaining({
				actions: isBeatUp
					? [
						{ action: "fight", title: "Lutar" },
						{ action: "run", title: "Correr" },
						{ action: "nothing", title: "Não fazer nada" },
					]
					: [
						{ action: "react", title: "Reagir" },
						{ action: "police", title: "Chamar a polícia" },
						{ action: "nothing", title: "Não fazer nada" },
					],
				data: { sessionId: started.session.id },
				requireInteraction: true,
				tag: started.session.id,
				title: isBeatUp ? "Você está sendo espancado" : "Você está sendo roubado",
				ttlSeconds: isBeatUp ? 45 : 60,
				urgency: "high",
			}),
		);
		expect(mockRecord).toHaveBeenCalledExactlyOnceWith(
			defender.Id,
			expect.stringContaining(`Player ${attacker.Id} está tentando`),
			`multiplayer:${started.session.id}:${kind}:defender`,
			isBeatUp ? NotificationType.BeatUp : NotificationType.Robbery,
		);
		expect(mockRecord.mock.invocationCallOrder[0]).toBeLessThan(mockWebPushSend.mock.invocationCallOrder[0]);
	});

	it("keeps a duel active when push delivery fails", async () => {
		mockWebPushSend.mockRejectedValueOnce(new Error("push service unavailable"));

		const started = await MultiplayerSession.StartBeatUp(makeUser("attacker"), makeUser("defender"), false);
		await Promise.resolve();

		expect(started.success).toBe(true);
	});

	it("captures the defender event before publishing it to Discord subscribers", async () => {
		let finishRecord!: () => void;
		mockRecord.mockReturnValueOnce(new Promise<void>(resolve => {
			finishRecord = resolve;
		}));
		const listener = vi.fn();
		const unsubscribe = MultiplayerSession.SubscribeAll(listener);
		const defender = makeUser("defender");
		defender.Language = Language.English;
		const started = MultiplayerSession.StartBeatUp(makeUser("attacker"), defender, false);
		await vi.waitFor(() => expect(mockRecord).toHaveBeenCalledOnce());
		expect(mockRecord).toHaveBeenCalledWith(defender.Id, expect.stringContaining("está tentando espancar você"), expect.any(String), NotificationType.BeatUp);
		expect(listener).not.toHaveBeenCalled();
		expect(mockWebPushSend).not.toHaveBeenCalled();
		finishRecord();
		expect((await started).success).toBe(true);
		expect(listener).toHaveBeenCalledOnce();
		expect(mockWebPushSend).toHaveBeenCalledOnce();
		unsubscribe();
	});

	it.each([
		["beatUp", true, "Você foi espancado", "Player attacker beat you up. You are hospitalized."],
		["beatUp", false, "Ele ficará hospitalizado", "You beat up Player attacker. They are hospitalized."],
		["userRobbery", true, "Você foi roubado", "Player attacker robbed you of Cr$ 1,000. You are hospitalized."],
		["userRobbery", false, "a polícia o capturou", "Player attacker tried to rob you, but was caught by the police."],
	] as const)("archives and pushes a %s result (success=%s) before publishing completion", async (kind, success, text, pushText) => {
		const attacker = makeUser("attacker");
		const defender = makeUser("defender");
		defender.Language = Language.English;
		mockBeatUpResolve.mockResolvedValue({
			success, defenderHospitalTime: new Date(), attackerHospitalTime: new Date(),
		});
		mockRobberyResolve.mockResolvedValue({
			success, moneyRobbed: 1_000, attackerPrisonTime: new Date(),
			willBeBeatenUp: true, defenderHospitalTime: new Date(),
		});
		const started = kind === "beatUp"
			? await MultiplayerSession.StartBeatUp(attacker, defender, false, success ? "discord" : "web")
			: await MultiplayerSession.StartUserRobbery(attacker, defender, false, success ? "discord" : "web");
		expect(started.success).toBe(true);
		if (!started.success) return;
		const completed = vi.fn();
		const unsubscribe = MultiplayerSession.SubscribeAll(view => {
			if (view.phase === "completed") completed();
		});
		await MultiplayerSession.Respond(started.session.id, defender.Id, "nothing");
		await vi.advanceTimersByTimeAsync(60_000);
		expect(mockRecord).toHaveBeenCalledTimes(2);
		expect(mockRecord).toHaveBeenLastCalledWith(
			defender.Id, expect.stringContaining(text),
			`multiplayer:${started.session.id}:${kind}:defender:result`,
			kind === "beatUp" ? NotificationType.BeatUp : NotificationType.Robbery,
		);
		expect(mockRepository.Finish.mock.invocationCallOrder[0]).toBeLessThan(mockRecord.mock.invocationCallOrder[1]);
		expect(mockRecord.mock.invocationCallOrder[1]).toBeLessThan(completed.mock.invocationCallOrder[0]);
		expect(mockWebPushSend).toHaveBeenCalledTimes(2);
		expect(mockWebPushSend).toHaveBeenLastCalledWith(defender.Id, pushText, {
			tag: started.session.id,
			title: kind === "beatUp" ? "Beating finished" : "Robbery finished",
		});
		expect(mockBeatUpRelease.mock.calls.length + mockRobberyRelease.mock.calls.length).toBe(1);
		unsubscribe();
	});

	it("completes a duel even when its result push fails", async () => {
		const defender = makeUser("defender");
		const started = await MultiplayerSession.StartBeatUp(makeUser("attacker"), defender, false);
		expect(started.success).toBe(true);
		if (!started.success) return;
		mockWebPushSend.mockRejectedValueOnce(new Error("push service unavailable"));
		const completed = MultiplayerSession.WaitForCompletion(started.session.id);

		await vi.advanceTimersByTimeAsync(45_000);

		expect((await completed).phase).toBe("completed");
		expect(mockWebPushSend).toHaveBeenCalledTimes(2);
	});

	it("pushes a Spanish robbery result without hospitalization when the defender was not beaten", async () => {
		const defender = makeUser("defender");
		defender.Language = Language.Spanish;
		mockRobberyResolve.mockResolvedValue({ success: true, moneyRobbed: 1_000, willBeBeatenUp: false });
		const started = await MultiplayerSession.StartUserRobbery(makeUser("attacker"), defender, false);
		expect(started.success).toBe(true);
		if (!started.success) return;

		await vi.advanceTimersByTimeAsync(60_000);

		expect(mockWebPushSend).toHaveBeenLastCalledWith(defender.Id, "Player attacker te robó Cr$ 1,000.", {
			tag: started.session.id,
			title: "Robo finalizado",
		});
	});

	it("includes grenade use in defender-visible duel details", async () => {
		mockBeatUpLock.mockResolvedValueOnce({
			cannotRun: false,
			usedGunSkin: "",
			usedGunName: "Pistol",
			usedGrenade: true,
			timeInHospitalBase: 45,
			timeInHospitalAditional: 5,
		});

		const started = await MultiplayerSession.StartBeatUp(makeUser("attacker"), makeUser("defender"), true);

		expect(started.success).toBe(true);
		if (!started.success) return;
		expect(started.session.duelDetails?.usedGrenade).toBe(true);
	});

	it("accepts only one defender response from the target and resolves it once", async () => {
		const attacker = makeUser("attacker");
		const defender = makeUser("defender");
		const otherPlayer = makeUser("other");
		const removed = vi.fn();
		const unsubscribe = MultiplayerSession.Subscribe(defender.Id, null, vi.fn(), removed);
		const started = await MultiplayerSession.StartBeatUp(attacker, defender, false);

		expect(started.success).toBe(true);
		if (!started.success) return;

		expect((await MultiplayerSession.Respond(started.session.id, otherPlayer.Id, "fight")).success).toBe(false);
		expect((await MultiplayerSession.Respond(started.session.id, defender.Id, "fight")).success).toBe(true);
		expect((await MultiplayerSession.Respond(started.session.id, defender.Id, "run")).success).toBe(false);

		const completedPromise = MultiplayerSession.WaitForCompletion(started.session.id);
		await vi.advanceTimersByTimeAsync(45_000);
		const completed = await completedPromise;

		expect(completed.phase).toBe("completed");
		expect(mockBeatUpResolve).toHaveBeenCalledTimes(1);
		expect(mockBeatUpResolve).toHaveBeenCalledWith("fight");
		expect(mockBeatUpRelease).toHaveBeenCalledTimes(1);
		expect(mockRepository.Finish).toHaveBeenCalledWith(started.session.id, "completed", expect.any(Object));

		await vi.advanceTimersByTimeAsync(10 * 60_000);
		expect(removed).toHaveBeenCalledWith(started.session.id);
		unsubscribe();
	});

	it("defaults a missing user-robbery response to do nothing", async () => {
		const attacker = makeUser("attacker");
		const defender = makeUser("defender");
		const started = await MultiplayerSession.StartUserRobbery(attacker, defender, false);

		expect(started.success).toBe(true);
		if (!started.success) return;

		const completedPromise = MultiplayerSession.WaitForCompletion(started.session.id);
		await vi.advanceTimersByTimeAsync(60_000);
		const completed = await completedPromise;

		expect(completed.phase).toBe("completed");
		expect(mockRobberyResolve).toHaveBeenCalledTimes(1);
		expect(mockRobberyResolve).toHaveBeenCalledWith("nothing");
		expect(mockRobberyRelease).toHaveBeenCalledTimes(1);
	});

	it("starts roulette only at five players and rejects joins after the room closes", async () => {
		mockRandomInt.mockReturnValue(0);
		const host = makeUser("host");
		const started = await MultiplayerSession.StartRussianRoulette(host, 5_000);
		expect(started.success).toBe(true);
		if (!started.success) return;
		expect((await MultiplayerSession.StartRussianRoulette(host, 5_000)).success).toBe(false);

		const otherRoom = await MultiplayerSession.StartRussianRoulette(makeUser("other-host"), 5_000);
		expect(otherRoom.success).toBe(true);
		if (!otherRoom.success) return;

		let lastSessionId = started.session.id;
		for (const id of ["two", "three", "four", "five"]) {
			const participant = makeUser(id);
			const joined = await MultiplayerSession.JoinRussianRoulette(lastSessionId, participant);
			expect(joined.success).toBe(true);
			lastSessionId = joined.session?.id ?? lastSessionId;
			if (id === "two") {
				expect((await MultiplayerSession.JoinRussianRoulette(otherRoom.session.id, participant)).success).toBe(false);
			}
		}

		const running = MultiplayerSession.GetVisibleSession(started.session.id, host.Id, null);
		expect(running?.phase).toBe("running");
		expect(running?.participants).toHaveLength(5);
		expect((await MultiplayerSession.JoinRussianRoulette(started.session.id, makeUser("six"))).success).toBe(false);
		expect(mockRandomInt.mock.calls.slice(0, 4)).toEqual([[5], [4], [3], [2]]);
	});

	it("allows only the creator to abort a Russian Roulette lobby", async () => {
		const host = makeUser("host");
		const started = await MultiplayerSession.StartRussianRoulette(host, 5_000);
		expect(started.success).toBe(true);
		if (!started.success) return;

		expect((await MultiplayerSession.Abort(started.session.id, "other")).success).toBe(false);
		expect(await MultiplayerSession.Abort(started.session.id, host.Id)).toMatchObject({ success: true });
		expect(MultiplayerSession.GetVisibleSession(started.session.id, host.Id, null)?.phase).toBe("aborted");
		expect(mockRepository.Finish).toHaveBeenCalledWith(started.session.id, "aborted", { reason: "leader-aborted" });
	});

	it("allows roulette participants to leave the lobby but not its creator", async () => {
		const host = makeUser("host");
		const started = await MultiplayerSession.StartRussianRoulette(host, 5_000);
		expect(started.success).toBe(true);
		if (!started.success) return;

		const participant = makeUser("participant");
		expect((await MultiplayerSession.Join(started.session.id, participant)).success).toBe(true);
		expect((await MultiplayerSession.Leave(started.session.id, host.Id)).success).toBe(false);
		expect(await MultiplayerSession.Leave(started.session.id, participant.Id)).toMatchObject({ success: true });

		expect(MultiplayerSession.GetVisibleSession(started.session.id, host.Id, null)?.participants.map(player => player.userId))
			.toEqual([host.Id]);
		expect(mockRepository.Update).toHaveBeenLastCalledWith(started.session.id, { participantIds: [host.Id] });
	});

	it("releases a gang heist participant's lock when they leave the lobby", async () => {
		const leader = makeUser("leader");
		const participant = makeUser("participant");
		leader.GangId = participant.GangId = 1;
		const gang = {
			Id: 1,
			LeaderId: leader.Id,
			BaseId: GangBaseId.Airport,
			Money: 0,
			Name: "Gang",
			GetMaxMembers: () => 5,
		};
		mockGetGangById.mockResolvedValue(gang);
		vi.spyOn(Heist, "ValidateStart").mockResolvedValue({ success: true });
		vi.spyOn(Heist, "ValidateJoin").mockReturnValue({ success: true });

		const started = await MultiplayerSession.StartGangHeist(leader, HeistMissionId.Blueprint);
		expect(started.success).toBe(true);
		if (!started.success) return;
		expect((await MultiplayerSession.Join(started.session.id, participant)).success).toBe(true);
		expect(participant.Robbery.ParticipatingInGangAction).toBe(true);

		expect(await MultiplayerSession.Leave(started.session.id, participant.Id)).toMatchObject({ success: true });

		expect(participant.Robbery.ParticipatingInGangAction).toBe(false);
		expect(MultiplayerSession.GetVisibleSession(started.session.id, leader.Id, gang.Id)?.participants.map(player => player.userId))
			.toEqual([leader.Id]);
		expect(mockRepository.Update).toHaveBeenLastCalledWith(started.session.id, { participantIds: [leader.Id] });
	});

	it("clears an investment robbery participant's locks when they leave the lobby", async () => {
		const leader = makeUser("leader");
		const defender = makeUser("defender");
		const participant = makeUser("participant");
		const gang = {
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
		};
		mockGetGangByUserId.mockResolvedValue(gang);

		const started = await MultiplayerSession.StartInvestmentRobbery(leader, defender);
		expect(started.success).toBe(true);
		if (!started.success) return;
		expect((await MultiplayerSession.Join(started.session.id, participant)).success).toBe(true);

		expect(await MultiplayerSession.Leave(started.session.id, participant.Id)).toMatchObject({ success: true });

		expect(participant.Robbery.IsRobbingId).toBeNull();
		expect(participant.Robbery.ParticipatingInGangAction).toBe(false);
		expect(participant.Update).toHaveBeenCalledWith({ robbingUserId: null, robberyParticipatingInGangAction: false });
		expect(MultiplayerSession.GetVisibleSession(started.session.id, leader.Id, gang.Id)?.participants.map(player => player.userId))
			.toEqual([leader.Id]);
	});

	it("sends an urgent defend action when an investment robbery reaches the defense phase", async () => {
		const leader = makeUser("leader");
		const defender = makeUser("defender");
		defender.Language = Language.Portuguese;
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
		});

		const started = await MultiplayerSession.StartInvestmentRobbery(leader, defender);

		expect(started.success).toBe(true);
		if (!started.success) return;
		expect(mockWebPushSend).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(60_000);

		expect(mockWebPushSend).toHaveBeenCalledWith(
			defender.Id,
			expect.stringContaining("A gangue Gang está atacando seu investimento Bar."),
			expect.objectContaining({
				actions: [{ action: "defend", title: "Defender investimento" }],
				data: { sessionId: started.session.id },
				requireInteraction: true,
				tag: started.session.id,
				title: "Seu investimento está sob ataque",
				ttlSeconds: 60,
				urgency: "high",
			}),
		);
		expect(mockRecord).toHaveBeenCalledExactlyOnceWith(
			defender.Id, expect.stringContaining("A gangue Gang está atacando seu investimento Bar."),
			`multiplayer:${started.session.id}:investmentRobbery:defender`, NotificationType.Robbery,
		);
	});

	it.each([
		[true, "Seu investimento foi roubado em Cr$ 1.000. Rendimento restante: Cr$ 2.000."],
		[false, "A gangue foi capturada; seu investimento foi defendido."],
	] as const)("pushes the investment robbery result (success=%s)", async (win, body) => {
		const defender = makeUser("defender");
		defender.Language = Language.Portuguese;
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
			UpdateLastInvestmentRobbery: vi.fn(),
		});
		mockInvestmentOutcome.mockResolvedValue({ win, robbedAmount: 1_000, remainingYield: 2_000 });
		const started = await MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender);
		expect(started.success).toBe(true);
		if (!started.success) return;

		await vi.advanceTimersByTimeAsync(120_000);

		expect(mockWebPushSend).toHaveBeenCalledTimes(2);
		expect(mockWebPushSend).toHaveBeenLastCalledWith(defender.Id, body, {
			tag: started.session.id,
			title: "Roubo de investimento finalizado",
		});
	});

	it("releases participant reservations when beat-up validation fails", async () => {
		mockCanBeatUser.mockRejectedValueOnce(new Error("attribute refresh failed"));

		await expect(MultiplayerSession.StartBeatUp(makeUser("attacker"), makeUser("defender"), false))
			.rejects.toThrow("attribute refresh failed");
		expect(mockRepository.Create).not.toHaveBeenCalled();

		expect((await MultiplayerSession.StartBeatUp(makeUser("attacker"), makeUser("defender"), false)).success).toBe(true);
	});

	it("uses Portuguese eligibility messages for web roulette rooms", async () => {
		const host = makeUser("host");
		host.Language = Language.English;
		const message = "Você está trabalhando e não pode apostar.";
		mockCasinoCanPlay.mockResolvedValueOnce({ canPlay: false, message });

		const result = await MultiplayerSession.StartRussianRoulette(host, 5_000, "web");

		expect(mockCasinoCanPlay).toHaveBeenCalledWith(host, 5_000, Language.Portuguese);
		expect(result).toEqual({ success: false, message });
	});

	it("returns the Portuguese eligibility message when joining a web roulette room", async () => {
		const started = await MultiplayerSession.StartRussianRoulette(makeUser("host"), 5_000);
		expect(started.success).toBe(true);
		if (!started.success) return;

		const participant = makeUser("participant");
		participant.Language = Language.English;
		const message = "Você está trabalhando e não pode apostar.";
		mockCasinoCanPlay.mockResolvedValueOnce({ canPlay: false, message });

		const result = await MultiplayerSession.Join(started.session.id, participant);

		expect(mockCasinoCanPlay).toHaveBeenCalledWith(participant, 5_000, Language.Portuguese);
		expect(result).toMatchObject({ success: false, message });
	});

	it("waits for an in-flight investment defense before resolving on timeout", async () => {
		const leader = makeUser("leader");
		const defender = makeUser("defender");
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
			UpdateLastInvestmentRobbery: vi.fn(),
		});
		mockInvestmentOutcome.mockResolvedValue({ win: false });
		const started = await MultiplayerSession.StartInvestmentRobbery(leader, defender);
		expect(started.success).toBe(true);
		if (!started.success) return;
		expect(defender.IsDefendingInvestment()).toBe(true);
		expect(defender.IsIdling()).toBe(false);
		await vi.advanceTimersByTimeAsync(60_000);

		let finishDefenderLoad!: () => void;
		vi.mocked(defender.GetInfo).mockReturnValueOnce(new Promise(resolve => {
			finishDefenderLoad = () => resolve(defender);
		}));
		const response = MultiplayerSession.Respond(started.session.id, defender.Id, "defend");
		const completedPromise = MultiplayerSession.WaitForCompletion(started.session.id);
		await vi.advanceTimersByTimeAsync(60_000);
		expect(mockInvestmentOutcome).not.toHaveBeenCalled();

		finishDefenderLoad();
		expect((await response).success).toBe(true);
		expect((await completedPromise).phase).toBe("completed");
		expect(mockInvestmentOutcome).toHaveBeenCalledWith(true);
		expect(defender.IsDefendingInvestment()).toBe(false);
	});

	it("locks investment targets during the lobby and rejects overlapping incoming actions", async () => {
		const defender = makeUser("defender");
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
			UpdateLastInvestmentRobbery: vi.fn(),
		});
		mockInvestmentOutcome.mockResolvedValue({ win: false });
		const started = await MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender);
		expect(started.success).toBe(true);
		if (!started.success) return;
		expect(started.session.phase).toBe("lobby");
		expect(defender.Update).toHaveBeenCalledWith({ robberyInvestmentDefending: true });
		expect(defender.CheckAvailability()).toEqual({ available: false, reason: "defendingInvestment" });

		mockGetGangByUserId.mockResolvedValue({
			Id: 2,
			Name: "Other gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
		});
		const staleDefender = makeUser(defender.Id);
		expect(await MultiplayerSession.StartInvestmentRobbery(makeUser("other-leader"), defender)).toEqual({
			success: false,
			message: globalStrings[Language.Portuguese].defenderIsDefendingInvestment(defender.GetNameWithImage()),
		});
		expect((await MultiplayerSession.StartBeatUp(makeUser("attacker"), staleDefender, false)).success).toBe(false);
		expect((await MultiplayerSession.StartUserRobbery(makeUser("robber"), staleDefender, false)).success).toBe(false);

		const completed = MultiplayerSession.WaitForCompletion(started.session.id);
		await vi.advanceTimersByTimeAsync(120_000);
		expect((await completed).phase).toBe("completed");
		expect(mockInvestmentOutcome).toHaveBeenCalledWith(false);
		expect(defender.IsDefendingInvestment()).toBe(false);
	});

	it("reports the target's current action when investment validation rejects them", async () => {
		const target = makeUser("target");
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
		});
		mockInvestmentValidation.mockResolvedValue({
			success: false,
			reason: InvestmentRobberyReason.TargetAlreadyUnderAttack,
		});
		vi.spyOn(target, "CheckAvailability").mockReturnValue({ available: false, reason: "defendingInvestment" });

		expect(await MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), target)).toEqual({
			success: false,
			message: globalStrings[Language.Portuguese].defenderIsDefendingInvestment(target.GetNameWithImage()),
		});
	});

	it("reports why an investment defender cannot respond while busy", async () => {
		const defender = makeUser("defender");
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
			UpdateLastInvestmentRobbery: vi.fn(),
		});
		mockInvestmentOutcome.mockResolvedValue({ win: false });
		const started = await MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender);
		expect(started.success).toBe(true);
		if (!started.success) return;
		await vi.advanceTimersByTimeAsync(60_000);

		vi.spyOn(defender, "CheckAvailability").mockReturnValue({ available: false, reason: "gangAction" });

		expect(await MultiplayerSession.Respond(started.session.id, defender.Id, "defend")).toEqual({
			success: false,
			message: globalStrings[Language.Portuguese].attackerIsParticipatingInGangAction,
		});
	});

	it("reports the existing action and target when a player already has an incoming session", async () => {
		const existingAttacker = makeUser("existing-attacker");
		const defender = makeUser("defender");
		const busyMessage = `**${defender.GetNameWithImage()}** ${globalStrings[Language.Portuguese].defenderIsBeingBeatedById(existingAttacker.GetNameWithImage())}`;

		expect((await MultiplayerSession.StartBeatUp(existingAttacker, defender, false)).success).toBe(true);
		mockCanBeatUser.mockResolvedValue({ canBeat: false, message: busyMessage });

		const result = await MultiplayerSession.StartBeatUp(makeUser("next-attacker"), defender, false);

		expect(result).toEqual({ success: false, message: busyMessage });
	});

	it("rejects an investment attack while another incoming action is active", async () => {
		const defender = makeUser("defender");
		await MultiplayerSession.StartBeatUp(makeUser("attacker"), defender, false);
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
		});
		expect((await MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender)).success).toBe(false);
		expect(defender.IsDefendingInvestment()).toBe(false);
	});

	it.each([
		["discord", Language.English, "Your gang can rob again in about 3 hours."],
		["discord", Language.Portuguese, "Sua gangue poderá roubar novamente em cerca de 3 horas."],
		["discord", Language.Spanish, "Tu pandilla podrá robar de nuevo en alrededor de 3 horas."],
		["web", Language.English, "Sua gangue poderá roubar novamente em cerca de 3 horas."],
	] as const)("reports the investment robbery cooldown for %s in language %s", async (source, language, message) => {
		const leader = makeUser("leader");
		leader.Language = language;
		const cooldownEndsAt = new Date(Date.now() + 3 * 60 * 60 * 1_000);
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: new Date(Date.now() - 3 * 60 * 60 * 1_000),
			GetMaxMembers: () => 5,
		});

		expect(await MultiplayerSession.StartInvestmentRobbery(leader, makeUser("target"), source)).toEqual({
			success: false, message, cooldownEndsAt,
		});
		expect(mockInvestmentValidation).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(3 * 60 * 60 * 1_000);
		expect((await MultiplayerSession.StartInvestmentRobbery(leader, makeUser("target"), source)).success).toBe(true);
	});

	it.each([
		[InvestmentRobberyReason.LeaderNotIdling, "Você precisa estar vadiando para iniciar um roubo."],
		[InvestmentRobberyReason.TargetSameGang, "O alvo está na sua gangue."],
	])("returns a specific investment robbery validation message", async (reason, message) => {
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
		});
		mockInvestmentValidation.mockResolvedValue({ success: false, reason });

		const result = await MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), makeUser("target"));

		expect(result).toEqual({ success: false, message });
	});

	it("returns the specific gang heist validation message", async () => {
		const leader = makeUser("leader");
		leader.GangId = 1;
		mockGetGangById.mockResolvedValue({ Id: 1, Name: "Gang" });
		vi.spyOn(Heist, "ValidateStart").mockResolvedValue({ success: false, reason: "noBase" });

		const result = await MultiplayerSession.StartGangHeist(leader, HeistMissionId.Blueprint);

		expect(result).toEqual({
			success: false,
			message: "Sua gangue não pode realizar um golpe sem uma base.",
		});
	});

	it.each([
		["prison", "Você está preso e não pode iniciar o golpe."],
		["wanted", "Você está sendo procurado e não pode iniciar o golpe."],
		["working", "Você está trabalhando e não pode iniciar o golpe."],
	] as const)("rejects a leader who is %s for heists and getaway cars", async (status, message) => {
		const leader = makeUser("leader");
		leader.GangId = 1;
		if (status === "prison") leader.Prison.Time = new Date(Date.now() + 60_000);
		if (status === "wanted") leader.Wanted.Time = new Date(Date.now() + 60_000);
		if (status === "working") vi.spyOn(leader, "IsWorking").mockReturnValue(true);
		mockGetGangById.mockResolvedValue({
			Id: 1,
			LeaderId: leader.Id,
			BaseId: GangBaseId.Airport,
			Money: 0,
			Name: "Gang",
			GetMaxMembers: () => 5,
		});
		vi.spyOn(GangHeistRepository, "GetByGangId").mockResolvedValue(makeHeistState());

		expect(await MultiplayerSession.StartGangHeist(leader, HeistMissionId.Blueprint)).toEqual({ success: false, message });
		expect(await MultiplayerSession.BuyGangHeistGetawayCars(leader)).toEqual({ success: false, message });
		expect(mockRepository.Create).not.toHaveBeenCalled();
		expect(leader.Update).not.toHaveBeenCalled();
	});

	it("allows an available leader to start an eligible heist", async () => {
		const leader = makeUser("leader");
		leader.GangId = 1;
		mockGetGangById.mockResolvedValue({
			Id: 1,
			LeaderId: leader.Id,
			BaseId: GangBaseId.Airport,
			Name: "Gang",
			GetMaxMembers: () => 5,
		});
		vi.spyOn(GangHeistRepository, "GetByGangId").mockResolvedValue(makeHeistState());

		expect((await MultiplayerSession.StartGangHeist(leader, HeistMissionId.Blueprint)).success).toBe(true);
	});

	it("refreshes the leader before validating heists and getaway cars", async () => {
		const leader = makeUser("leader");
		leader.GangId = 1;
		vi.mocked(leader.GetInfo).mockImplementation(async () => {
			leader.Wanted.Time = new Date(Date.now() + 60_000);
			return leader;
		});
		mockGetGangById.mockResolvedValue({
			Id: 1,
			LeaderId: leader.Id,
			BaseId: GangBaseId.Airport,
			Name: "Gang",
			GetMaxMembers: () => 5,
		});

		const failure = { success: false, message: "Você está sendo procurado e não pode iniciar o golpe." };
		expect(await MultiplayerSession.StartGangHeist(leader, HeistMissionId.Blueprint)).toEqual(failure);
		leader.Wanted.Time = new Date(0);
		expect(await MultiplayerSession.BuyGangHeistGetawayCars(leader)).toEqual(failure);
		expect(leader.GetInfo).toHaveBeenCalledTimes(2);
	});

	it("rejects heist starts when the leader cannot be refreshed", async () => {
		const leader = makeUser("leader");
		vi.mocked(leader.GetInfo).mockResolvedValue(null);

		const failure = { success: false, message: "Jogador não encontrado." };
		expect(await MultiplayerSession.StartGangHeist(leader, HeistMissionId.Blueprint)).toEqual(failure);
		expect(await MultiplayerSession.BuyGangHeistGetawayCars(leader)).toEqual(failure);
		expect(mockRepository.Create).not.toHaveBeenCalled();
	});

	it("returns gang heist cooldown details when buying getaway cars", async () => {
		const leader = makeUser("leader");
		leader.GangId = 1;
		mockGetGangById.mockResolvedValue({ Id: 1, Name: "Gang" });
		vi.spyOn(Heist, "ValidateStart").mockResolvedValue({
			success: false,
			reason: "missionCooldown",
			time: new Date(Date.now() + 60_000),
		});

		const result = await MultiplayerSession.BuyGangHeistGetawayCars(leader);

		expect(result.success).toBe(false);
		expect(result.message).toContain("Sua gangue deve esperar ");
		expect(result.message).toContain("para tentar esta missão novamente.");
	});

	it("clears the defender lock when investment attack startup fails or the session stops", async () => {
		const defender = makeUser("defender");
		mockGetGangByUserId.mockResolvedValue({
			Id: 1,
			Name: "Gang",
			LastInvestmentRobbery: null,
			GetMaxMembers: () => 5,
		});
		const failure = new Error("Failed to persist defender lock");
		vi.mocked(defender.Update).mockRejectedValueOnce(failure);
		await expect(MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender)).rejects.toThrow(failure);
		expect(defender.IsDefendingInvestment()).toBe(false);
		expect(mockRepository.Finish).toHaveBeenCalledWith(expect.any(String), "aborted", { reason: "start-failed" });

		expect((await MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender)).success).toBe(true);
		expect(defender.IsDefendingInvestment()).toBe(true);
		await MultiplayerSession.Stop();
		expect(defender.IsDefendingInvestment()).toBe(false);
	});

	it("aborts persisted sessions and clears their locks during startup", async () => {
		const record = {
			id: "stale-session",
			kind: "beatUp",
			ownerId: "attacker",
			targetId: "defender",
			gangId: null,
			participantIds: ["attacker"],
			phase: "awaitingDefender",
			status: "active",
			expiresAt: new Date(),
			result: null,
			createdAt: new Date(),
		};
		mockRepository.FindActive.mockResolvedValue([record]);

		await MultiplayerSession.Initialize();

		expect(mockRepository.ReleaseLocks).toHaveBeenCalledWith(record);
		expect(mockRepository.Finish).toHaveBeenCalledWith("stale-session", "aborted", { reason: "process-restart" });
		expect(mockRepository.PruneFinished).toHaveBeenCalledWith(expect.any(Date));
	});
});
