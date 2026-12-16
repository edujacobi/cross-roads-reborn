"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const Heist_1 = require("#core/models/Heist");
const User_1 = require("#core/models/User");
const MultiplayerSession_1 = require("#core/models/MultiplayerSession");
const InvestmentRobbery_1 = require("#core/models/InvestmentRobbery");
const GangHeists_1 = require("#core/database/GangHeists");
const GangHeistRepository_1 = require("#core/repositories/GangHeistRepository");
const Items_1 = require("#core/types/Items");
const Heist_2 = require("#core/types/Heist");
const Ids_1 = require("#core/types/Ids");
const Language_1 = require("#core/models/Language");
const Notifications_1 = require("#core/types/Notifications");
const { mockRandomInt, mockGetGangById, mockCanBeatUser, mockBeatUpLock, mockBeatUpResolve, mockBeatUpRelease, mockCanRob, mockRobberyLock, mockRobberyResolve, mockRobberyRelease, mockCasinoCanPlay, mockCasinoStart, mockWebPushSend, mockRecord, mockRepository, mockGetGangByUserId, mockInvestmentValidation, mockInvestmentOutcome, } = vitest_1.vi.hoisted(() => ({
    mockRandomInt: vitest_1.vi.fn(),
    mockGetGangById: vitest_1.vi.fn(),
    mockGetGangByUserId: vitest_1.vi.fn(),
    mockInvestmentValidation: vitest_1.vi.fn(),
    mockInvestmentOutcome: vitest_1.vi.fn(),
    mockCanBeatUser: vitest_1.vi.fn(),
    mockBeatUpLock: vitest_1.vi.fn(),
    mockBeatUpResolve: vitest_1.vi.fn(),
    mockBeatUpRelease: vitest_1.vi.fn(),
    mockCanRob: vitest_1.vi.fn(),
    mockRobberyLock: vitest_1.vi.fn(),
    mockRobberyResolve: vitest_1.vi.fn(),
    mockRobberyRelease: vitest_1.vi.fn(),
    mockCasinoCanPlay: vitest_1.vi.fn(),
    mockCasinoStart: vitest_1.vi.fn(),
    mockWebPushSend: vitest_1.vi.fn(),
    mockRecord: vitest_1.vi.fn(),
    mockRepository: {
        Create: vitest_1.vi.fn(),
        Update: vitest_1.vi.fn(),
        Finish: vitest_1.vi.fn(),
        FindActive: vitest_1.vi.fn(),
        PruneFinished: vitest_1.vi.fn(),
        ReleaseLocks: vitest_1.vi.fn(),
    },
}));
vitest_1.vi.mock("node:crypto", async (importOriginal) => {
    const actual = await importOriginal();
    return { ...actual, randomInt: mockRandomInt };
});
vitest_1.vi.mock("#core/models/BeatUp", async (importOriginal) => ({
    ...await importOriginal(),
    BeatUp: class {
        CanBeatUser() {
            return mockCanBeatUser();
        }
        LockStates(useGrenade) {
            return mockBeatUpLock(useGrenade);
        }
        Resolve(response) {
            return mockBeatUpResolve(response);
        }
        ReleaseLocks() {
            return mockBeatUpRelease();
        }
    },
}));
vitest_1.vi.mock("#core/models/strategies/robbery/UserRobberyStrategy", async (importOriginal) => ({
    ...await importOriginal(),
    UserRobberyStrategy: class {
        CanRob() {
            return mockCanRob();
        }
        LockStates(useGrenade) {
            return mockRobberyLock(useGrenade);
        }
        Resolve(response) {
            return mockRobberyResolve(response);
        }
        ReleaseLocks() {
            return mockRobberyRelease();
        }
    },
}));
vitest_1.vi.mock("#core/models/Casino", () => ({
    Casino: {
        CanUserPlayGame: mockCasinoCanPlay,
        StartUserGame: mockCasinoStart,
        FinishUserGameWithWin: vitest_1.vi.fn(),
        FinishUserGameWithLoss: vitest_1.vi.fn(),
    },
}));
vitest_1.vi.mock("#core/models/Gang", () => ({
    Gang: { GetById: mockGetGangById, GetByUserId: mockGetGangByUserId },
}));
vitest_1.vi.mock("#core/models/InvestmentRobbery", async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        InvestmentRobbery: class {
            Target;
            constructor(_gang, _leader, Target) {
                this.Target = Target;
            }
            Participants = new Map();
            InvestmentBase = { Name: { 0: "Bar", 1: "Bar", 2: "Bar" }, ImageUrl: "" };
            InvestmentData = { accumulatedYield: 1_000 };
            Validate = () => mockInvestmentValidation();
            ValidateJoin = () => ({ success: true });
            ApplyAttackerState = vitest_1.vi.fn(async (participant) => {
                this.Participants.set(participant.Id, participant);
            });
            RemoveParticipant = vitest_1.vi.fn(async (participant) => {
                this.Participants.delete(participant.Id);
                participant.Robbery.IsRobbingId = null;
                participant.Robbery.ParticipatingInGangAction = false;
                await participant.Update({ robbingUserId: null, robberyParticipatingInGangAction: false });
            });
            ApplyDefenderState = vitest_1.vi.fn(actual.InvestmentRobbery.prototype.ApplyDefenderState);
            ClearTargetState = vitest_1.vi.fn(actual.InvestmentRobbery.prototype.ClearTargetState);
            ClearAttackerStates = vitest_1.vi.fn(async () => {
                await this.ClearTargetState();
            });
            Abort = vitest_1.vi.fn(async () => {
                await this.ClearAttackerStates();
            });
            CalculateAndApplyOutcome = mockInvestmentOutcome;
        },
    };
});
vitest_1.vi.mock("#core/repositories/MultiplayerSessionRepository", () => ({
    MultiplayerSessionRepository: mockRepository,
}));
vitest_1.vi.mock("#core/models/WebPush", () => ({
    WebPush: { Send: mockWebPushSend },
}));
vitest_1.vi.mock("#core/models/NotificationHistory", () => ({
    NotificationHistory: { Record: mockRecord },
}));
function makeUser(id) {
    const user = new User_1.User(id);
    user.Nickname = `Player ${id}`;
    user.Money = 50_000;
    vitest_1.vi.spyOn(user, "GetInfo").mockResolvedValue(user);
    vitest_1.vi.spyOn(user, "Update").mockResolvedValue(true);
    return user;
}
function makeHeistState() {
    return GangHeists_1.GangHeists.build({
        gangId: 1,
        mission1Completed: false,
        mission2Completed: false,
        mission3Completed: false,
        heistWins: 0,
        heistLosses: 0,
        totalStolen: 0,
    });
}
(0, vitest_1.describe)("Multiplayer sessions", () => {
    (0, vitest_1.beforeEach)(async () => {
        vitest_1.vi.useFakeTimers();
        vitest_1.vi.clearAllMocks();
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
        await MultiplayerSession_1.MultiplayerSession.Stop();
    });
    (0, vitest_1.afterEach)(async () => {
        await MultiplayerSession_1.MultiplayerSession.Stop();
        vitest_1.vi.restoreAllMocks();
        vitest_1.vi.useRealTimers();
    });
    vitest_1.it.each(["beatUp", "userRobbery"])("includes weapon and response consequences in %s queries and updates", async (kind) => {
        const attacker = makeUser("attacker");
        const defender = makeUser("defender");
        attacker.BestGun = {
            ...Items_1.ItemList[Ids_1.ItemId.Pistol],
            SelectedSkin: Ids_1.BundleId.Default,
            RemainingTime: new Date(),
            Quantity: 1,
        };
        const listener = vitest_1.vi.fn();
        const unsubscribe = MultiplayerSession_1.MultiplayerSession.Subscribe(defender.Id, null, listener);
        const started = kind === "beatUp"
            ? await MultiplayerSession_1.MultiplayerSession.StartBeatUp(attacker, defender, false)
            : await MultiplayerSession_1.MultiplayerSession.StartUserRobbery(attacker, defender, false);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        const expected = {
            weaponName: Items_1.ItemList[Ids_1.ItemId.Pistol].Description[Language_1.Language.Portuguese],
            weaponEmoji: "",
            weaponImageUrl: `https://cdn.discordapp.com/emojis/${Items_1.ItemList[Ids_1.ItemId.Pistol].Skin[Ids_1.BundleId.Default].Id}.png`,
            usedGrenade: false,
            hospitalMinutes: kind === "beatUp" ? 45 : 25,
            hospitalMinutesDelta: kind === "beatUp" ? 5 : 0,
            prisonMinutesDelta: kind === "userRobbery" ? 5 : 0,
        };
        (0, vitest_1.expect)(started.session.duelDetails).toEqual(expected);
        (0, vitest_1.expect)(MultiplayerSession_1.MultiplayerSession.GetVisibleSession(started.session.id, defender.Id, null)?.duelDetails).toEqual(expected);
        (0, vitest_1.expect)(listener).toHaveBeenCalledWith(vitest_1.expect.objectContaining({ duelDetails: expected }));
        unsubscribe();
    });
    vitest_1.it.each(["beatUp", "userRobbery"])("sends an urgent, actionable push for %s", async (kind) => {
        const attacker = makeUser("attacker");
        const defender = makeUser("defender");
        defender.Language = Language_1.Language.Portuguese;
        const started = kind === "beatUp"
            ? await MultiplayerSession_1.MultiplayerSession.StartBeatUp(attacker, defender, false)
            : await MultiplayerSession_1.MultiplayerSession.StartUserRobbery(attacker, defender, false);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        const isBeatUp = kind === "beatUp";
        (0, vitest_1.expect)(mockWebPushSend).toHaveBeenCalledWith(defender.Id, vitest_1.expect.stringContaining(`Player ${attacker.Id} está tentando`), vitest_1.expect.objectContaining({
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
        }));
        (0, vitest_1.expect)(mockRecord).toHaveBeenCalledExactlyOnceWith(defender.Id, vitest_1.expect.stringContaining(`Player ${attacker.Id} está tentando`), `multiplayer:${started.session.id}:${kind}:defender`, isBeatUp ? Notifications_1.NotificationType.BeatUp : Notifications_1.NotificationType.Robbery);
        (0, vitest_1.expect)(mockRecord.mock.invocationCallOrder[0]).toBeLessThan(mockWebPushSend.mock.invocationCallOrder[0]);
    });
    (0, vitest_1.it)("keeps a duel active when push delivery fails", async () => {
        mockWebPushSend.mockRejectedValueOnce(new Error("push service unavailable"));
        const started = await MultiplayerSession_1.MultiplayerSession.StartBeatUp(makeUser("attacker"), makeUser("defender"), false);
        await Promise.resolve();
        (0, vitest_1.expect)(started.success).toBe(true);
    });
    (0, vitest_1.it)("captures the defender event before publishing it to Discord subscribers", async () => {
        let finishRecord;
        mockRecord.mockReturnValueOnce(new Promise(resolve => {
            finishRecord = resolve;
        }));
        const listener = vitest_1.vi.fn();
        const unsubscribe = MultiplayerSession_1.MultiplayerSession.SubscribeAll(listener);
        const defender = makeUser("defender");
        defender.Language = Language_1.Language.English;
        const started = MultiplayerSession_1.MultiplayerSession.StartBeatUp(makeUser("attacker"), defender, false);
        await vitest_1.vi.waitFor(() => (0, vitest_1.expect)(mockRecord).toHaveBeenCalledOnce());
        (0, vitest_1.expect)(mockRecord).toHaveBeenCalledWith(defender.Id, vitest_1.expect.stringContaining("está tentando espancar você"), vitest_1.expect.any(String), Notifications_1.NotificationType.BeatUp);
        (0, vitest_1.expect)(listener).not.toHaveBeenCalled();
        (0, vitest_1.expect)(mockWebPushSend).not.toHaveBeenCalled();
        finishRecord();
        (0, vitest_1.expect)((await started).success).toBe(true);
        (0, vitest_1.expect)(listener).toHaveBeenCalledOnce();
        (0, vitest_1.expect)(mockWebPushSend).toHaveBeenCalledOnce();
        unsubscribe();
    });
    vitest_1.it.each([
        ["beatUp", true, "Você foi espancado", "Player attacker beat you up. You are hospitalized."],
        ["beatUp", false, "Ele ficará hospitalizado", "You beat up Player attacker. They are hospitalized."],
        ["userRobbery", true, "Você foi roubado", "Player attacker robbed you of Cr$ 1,000. You are hospitalized."],
        ["userRobbery", false, "a polícia o capturou", "Player attacker tried to rob you, but was caught by the police."],
    ])("archives and pushes a %s result (success=%s) before publishing completion", async (kind, success, text, pushText) => {
        const attacker = makeUser("attacker");
        const defender = makeUser("defender");
        defender.Language = Language_1.Language.English;
        mockBeatUpResolve.mockResolvedValue({
            success, defenderHospitalTime: new Date(), attackerHospitalTime: new Date(),
        });
        mockRobberyResolve.mockResolvedValue({
            success, moneyRobbed: 1_000, attackerPrisonTime: new Date(),
            willBeBeatenUp: true, defenderHospitalTime: new Date(),
        });
        const started = kind === "beatUp"
            ? await MultiplayerSession_1.MultiplayerSession.StartBeatUp(attacker, defender, false, success ? "discord" : "web")
            : await MultiplayerSession_1.MultiplayerSession.StartUserRobbery(attacker, defender, false, success ? "discord" : "web");
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        const completed = vitest_1.vi.fn();
        const unsubscribe = MultiplayerSession_1.MultiplayerSession.SubscribeAll(view => {
            if (view.phase === "completed")
                completed();
        });
        await MultiplayerSession_1.MultiplayerSession.Respond(started.session.id, defender.Id, "nothing");
        await vitest_1.vi.advanceTimersByTimeAsync(60_000);
        (0, vitest_1.expect)(mockRecord).toHaveBeenCalledTimes(2);
        (0, vitest_1.expect)(mockRecord).toHaveBeenLastCalledWith(defender.Id, vitest_1.expect.stringContaining(text), `multiplayer:${started.session.id}:${kind}:defender:result`, kind === "beatUp" ? Notifications_1.NotificationType.BeatUp : Notifications_1.NotificationType.Robbery);
        (0, vitest_1.expect)(mockRepository.Finish.mock.invocationCallOrder[0]).toBeLessThan(mockRecord.mock.invocationCallOrder[1]);
        (0, vitest_1.expect)(mockRecord.mock.invocationCallOrder[1]).toBeLessThan(completed.mock.invocationCallOrder[0]);
        (0, vitest_1.expect)(mockWebPushSend).toHaveBeenCalledTimes(2);
        (0, vitest_1.expect)(mockWebPushSend).toHaveBeenLastCalledWith(defender.Id, pushText, {
            tag: started.session.id,
            title: kind === "beatUp" ? "Beating finished" : "Robbery finished",
        });
        (0, vitest_1.expect)(mockBeatUpRelease.mock.calls.length + mockRobberyRelease.mock.calls.length).toBe(1);
        unsubscribe();
    });
    (0, vitest_1.it)("completes a duel even when its result push fails", async () => {
        const defender = makeUser("defender");
        const started = await MultiplayerSession_1.MultiplayerSession.StartBeatUp(makeUser("attacker"), defender, false);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        mockWebPushSend.mockRejectedValueOnce(new Error("push service unavailable"));
        const completed = MultiplayerSession_1.MultiplayerSession.WaitForCompletion(started.session.id);
        await vitest_1.vi.advanceTimersByTimeAsync(45_000);
        (0, vitest_1.expect)((await completed).phase).toBe("completed");
        (0, vitest_1.expect)(mockWebPushSend).toHaveBeenCalledTimes(2);
    });
    (0, vitest_1.it)("pushes a Spanish robbery result without hospitalization when the defender was not beaten", async () => {
        const defender = makeUser("defender");
        defender.Language = Language_1.Language.Spanish;
        mockRobberyResolve.mockResolvedValue({ success: true, moneyRobbed: 1_000, willBeBeatenUp: false });
        const started = await MultiplayerSession_1.MultiplayerSession.StartUserRobbery(makeUser("attacker"), defender, false);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        await vitest_1.vi.advanceTimersByTimeAsync(60_000);
        (0, vitest_1.expect)(mockWebPushSend).toHaveBeenLastCalledWith(defender.Id, "Player attacker te robó Cr$ 1,000.", {
            tag: started.session.id,
            title: "Robo finalizado",
        });
    });
    (0, vitest_1.it)("includes grenade use in defender-visible duel details", async () => {
        mockBeatUpLock.mockResolvedValueOnce({
            cannotRun: false,
            usedGunSkin: "",
            usedGunName: "Pistol",
            usedGrenade: true,
            timeInHospitalBase: 45,
            timeInHospitalAditional: 5,
        });
        const started = await MultiplayerSession_1.MultiplayerSession.StartBeatUp(makeUser("attacker"), makeUser("defender"), true);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        (0, vitest_1.expect)(started.session.duelDetails?.usedGrenade).toBe(true);
    });
    (0, vitest_1.it)("accepts only one defender response from the target and resolves it once", async () => {
        const attacker = makeUser("attacker");
        const defender = makeUser("defender");
        const otherPlayer = makeUser("other");
        const removed = vitest_1.vi.fn();
        const unsubscribe = MultiplayerSession_1.MultiplayerSession.Subscribe(defender.Id, null, vitest_1.vi.fn(), removed);
        const started = await MultiplayerSession_1.MultiplayerSession.StartBeatUp(attacker, defender, false);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.Respond(started.session.id, otherPlayer.Id, "fight")).success).toBe(false);
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.Respond(started.session.id, defender.Id, "fight")).success).toBe(true);
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.Respond(started.session.id, defender.Id, "run")).success).toBe(false);
        const completedPromise = MultiplayerSession_1.MultiplayerSession.WaitForCompletion(started.session.id);
        await vitest_1.vi.advanceTimersByTimeAsync(45_000);
        const completed = await completedPromise;
        (0, vitest_1.expect)(completed.phase).toBe("completed");
        (0, vitest_1.expect)(mockBeatUpResolve).toHaveBeenCalledTimes(1);
        (0, vitest_1.expect)(mockBeatUpResolve).toHaveBeenCalledWith("fight");
        (0, vitest_1.expect)(mockBeatUpRelease).toHaveBeenCalledTimes(1);
        (0, vitest_1.expect)(mockRepository.Finish).toHaveBeenCalledWith(started.session.id, "completed", vitest_1.expect.any(Object));
        await vitest_1.vi.advanceTimersByTimeAsync(10 * 60_000);
        (0, vitest_1.expect)(removed).toHaveBeenCalledWith(started.session.id);
        unsubscribe();
    });
    (0, vitest_1.it)("defaults a missing user-robbery response to do nothing", async () => {
        const attacker = makeUser("attacker");
        const defender = makeUser("defender");
        const started = await MultiplayerSession_1.MultiplayerSession.StartUserRobbery(attacker, defender, false);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        const completedPromise = MultiplayerSession_1.MultiplayerSession.WaitForCompletion(started.session.id);
        await vitest_1.vi.advanceTimersByTimeAsync(60_000);
        const completed = await completedPromise;
        (0, vitest_1.expect)(completed.phase).toBe("completed");
        (0, vitest_1.expect)(mockRobberyResolve).toHaveBeenCalledTimes(1);
        (0, vitest_1.expect)(mockRobberyResolve).toHaveBeenCalledWith("nothing");
        (0, vitest_1.expect)(mockRobberyRelease).toHaveBeenCalledTimes(1);
    });
    (0, vitest_1.it)("starts roulette only at five players and rejects joins after the room closes", async () => {
        mockRandomInt.mockReturnValue(0);
        const host = makeUser("host");
        const started = await MultiplayerSession_1.MultiplayerSession.StartRussianRoulette(host, 5_000);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.StartRussianRoulette(host, 5_000)).success).toBe(false);
        const otherRoom = await MultiplayerSession_1.MultiplayerSession.StartRussianRoulette(makeUser("other-host"), 5_000);
        (0, vitest_1.expect)(otherRoom.success).toBe(true);
        if (!otherRoom.success)
            return;
        let lastSessionId = started.session.id;
        for (const id of ["two", "three", "four", "five"]) {
            const participant = makeUser(id);
            const joined = await MultiplayerSession_1.MultiplayerSession.JoinRussianRoulette(lastSessionId, participant);
            (0, vitest_1.expect)(joined.success).toBe(true);
            lastSessionId = joined.session?.id ?? lastSessionId;
            if (id === "two") {
                (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.JoinRussianRoulette(otherRoom.session.id, participant)).success).toBe(false);
            }
        }
        const running = MultiplayerSession_1.MultiplayerSession.GetVisibleSession(started.session.id, host.Id, null);
        (0, vitest_1.expect)(running?.phase).toBe("running");
        (0, vitest_1.expect)(running?.participants).toHaveLength(5);
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.JoinRussianRoulette(started.session.id, makeUser("six"))).success).toBe(false);
        (0, vitest_1.expect)(mockRandomInt.mock.calls.slice(0, 4)).toEqual([[5], [4], [3], [2]]);
    });
    (0, vitest_1.it)("allows only the creator to abort a Russian Roulette lobby", async () => {
        const host = makeUser("host");
        const started = await MultiplayerSession_1.MultiplayerSession.StartRussianRoulette(host, 5_000);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.Abort(started.session.id, "other")).success).toBe(false);
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.Abort(started.session.id, host.Id)).toMatchObject({ success: true });
        (0, vitest_1.expect)(MultiplayerSession_1.MultiplayerSession.GetVisibleSession(started.session.id, host.Id, null)?.phase).toBe("aborted");
        (0, vitest_1.expect)(mockRepository.Finish).toHaveBeenCalledWith(started.session.id, "aborted", { reason: "leader-aborted" });
    });
    (0, vitest_1.it)("allows roulette participants to leave the lobby but not its creator", async () => {
        const host = makeUser("host");
        const started = await MultiplayerSession_1.MultiplayerSession.StartRussianRoulette(host, 5_000);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        const participant = makeUser("participant");
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.Join(started.session.id, participant)).success).toBe(true);
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.Leave(started.session.id, host.Id)).success).toBe(false);
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.Leave(started.session.id, participant.Id)).toMatchObject({ success: true });
        (0, vitest_1.expect)(MultiplayerSession_1.MultiplayerSession.GetVisibleSession(started.session.id, host.Id, null)?.participants.map(player => player.userId))
            .toEqual([host.Id]);
        (0, vitest_1.expect)(mockRepository.Update).toHaveBeenLastCalledWith(started.session.id, { participantIds: [host.Id] });
    });
    (0, vitest_1.it)("releases a gang heist participant's lock when they leave the lobby", async () => {
        const leader = makeUser("leader");
        const participant = makeUser("participant");
        leader.GangId = participant.GangId = 1;
        const gang = {
            Id: 1,
            LeaderId: leader.Id,
            BaseId: Ids_1.GangBaseId.Airport,
            Money: 0,
            Name: "Gang",
            GetMaxMembers: () => 5,
        };
        mockGetGangById.mockResolvedValue(gang);
        vitest_1.vi.spyOn(Heist_1.Heist, "ValidateStart").mockResolvedValue({ success: true });
        vitest_1.vi.spyOn(Heist_1.Heist, "ValidateJoin").mockReturnValue({ success: true });
        const started = await MultiplayerSession_1.MultiplayerSession.StartGangHeist(leader, Heist_2.HeistMissionId.Blueprint);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.Join(started.session.id, participant)).success).toBe(true);
        (0, vitest_1.expect)(participant.Robbery.ParticipatingInGangAction).toBe(true);
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.Leave(started.session.id, participant.Id)).toMatchObject({ success: true });
        (0, vitest_1.expect)(participant.Robbery.ParticipatingInGangAction).toBe(false);
        (0, vitest_1.expect)(MultiplayerSession_1.MultiplayerSession.GetVisibleSession(started.session.id, leader.Id, gang.Id)?.participants.map(player => player.userId))
            .toEqual([leader.Id]);
        (0, vitest_1.expect)(mockRepository.Update).toHaveBeenLastCalledWith(started.session.id, { participantIds: [leader.Id] });
    });
    (0, vitest_1.it)("clears an investment robbery participant's locks when they leave the lobby", async () => {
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
        const started = await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(leader, defender);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.Join(started.session.id, participant)).success).toBe(true);
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.Leave(started.session.id, participant.Id)).toMatchObject({ success: true });
        (0, vitest_1.expect)(participant.Robbery.IsRobbingId).toBeNull();
        (0, vitest_1.expect)(participant.Robbery.ParticipatingInGangAction).toBe(false);
        (0, vitest_1.expect)(participant.Update).toHaveBeenCalledWith({ robbingUserId: null, robberyParticipatingInGangAction: false });
        (0, vitest_1.expect)(MultiplayerSession_1.MultiplayerSession.GetVisibleSession(started.session.id, leader.Id, gang.Id)?.participants.map(player => player.userId))
            .toEqual([leader.Id]);
    });
    (0, vitest_1.it)("sends an urgent defend action when an investment robbery reaches the defense phase", async () => {
        const leader = makeUser("leader");
        const defender = makeUser("defender");
        defender.Language = Language_1.Language.Portuguese;
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
        });
        const started = await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(leader, defender);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        (0, vitest_1.expect)(mockWebPushSend).not.toHaveBeenCalled();
        await vitest_1.vi.advanceTimersByTimeAsync(60_000);
        (0, vitest_1.expect)(mockWebPushSend).toHaveBeenCalledWith(defender.Id, vitest_1.expect.stringContaining("A gangue Gang está atacando seu investimento Bar."), vitest_1.expect.objectContaining({
            actions: [{ action: "defend", title: "Defender investimento" }],
            data: { sessionId: started.session.id },
            requireInteraction: true,
            tag: started.session.id,
            title: "Seu investimento está sob ataque",
            ttlSeconds: 60,
            urgency: "high",
        }));
        (0, vitest_1.expect)(mockRecord).toHaveBeenCalledExactlyOnceWith(defender.Id, vitest_1.expect.stringContaining("A gangue Gang está atacando seu investimento Bar."), `multiplayer:${started.session.id}:investmentRobbery:defender`, Notifications_1.NotificationType.Robbery);
    });
    vitest_1.it.each([
        [true, "Seu investimento foi roubado em Cr$ 1.000. Rendimento restante: Cr$ 2.000."],
        [false, "A gangue foi capturada; seu investimento foi defendido."],
    ])("pushes the investment robbery result (success=%s)", async (win, body) => {
        const defender = makeUser("defender");
        defender.Language = Language_1.Language.Portuguese;
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
            UpdateLastInvestmentRobbery: vitest_1.vi.fn(),
        });
        mockInvestmentOutcome.mockResolvedValue({ win, robbedAmount: 1_000, remainingYield: 2_000 });
        const started = await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        await vitest_1.vi.advanceTimersByTimeAsync(120_000);
        (0, vitest_1.expect)(mockWebPushSend).toHaveBeenCalledTimes(2);
        (0, vitest_1.expect)(mockWebPushSend).toHaveBeenLastCalledWith(defender.Id, body, {
            tag: started.session.id,
            title: "Roubo de investimento finalizado",
        });
    });
    (0, vitest_1.it)("releases participant reservations when beat-up validation fails", async () => {
        mockCanBeatUser.mockRejectedValueOnce(new Error("attribute refresh failed"));
        await (0, vitest_1.expect)(MultiplayerSession_1.MultiplayerSession.StartBeatUp(makeUser("attacker"), makeUser("defender"), false))
            .rejects.toThrow("attribute refresh failed");
        (0, vitest_1.expect)(mockRepository.Create).not.toHaveBeenCalled();
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.StartBeatUp(makeUser("attacker"), makeUser("defender"), false)).success).toBe(true);
    });
    (0, vitest_1.it)("uses Portuguese eligibility messages for web roulette rooms", async () => {
        const host = makeUser("host");
        host.Language = Language_1.Language.English;
        const message = "Você está trabalhando e não pode apostar.";
        mockCasinoCanPlay.mockResolvedValueOnce({ canPlay: false, message });
        const result = await MultiplayerSession_1.MultiplayerSession.StartRussianRoulette(host, 5_000, "web");
        (0, vitest_1.expect)(mockCasinoCanPlay).toHaveBeenCalledWith(host, 5_000, Language_1.Language.Portuguese);
        (0, vitest_1.expect)(result).toEqual({ success: false, message });
    });
    (0, vitest_1.it)("returns the Portuguese eligibility message when joining a web roulette room", async () => {
        const started = await MultiplayerSession_1.MultiplayerSession.StartRussianRoulette(makeUser("host"), 5_000);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        const participant = makeUser("participant");
        participant.Language = Language_1.Language.English;
        const message = "Você está trabalhando e não pode apostar.";
        mockCasinoCanPlay.mockResolvedValueOnce({ canPlay: false, message });
        const result = await MultiplayerSession_1.MultiplayerSession.Join(started.session.id, participant);
        (0, vitest_1.expect)(mockCasinoCanPlay).toHaveBeenCalledWith(participant, 5_000, Language_1.Language.Portuguese);
        (0, vitest_1.expect)(result).toMatchObject({ success: false, message });
    });
    (0, vitest_1.it)("waits for an in-flight investment defense before resolving on timeout", async () => {
        const leader = makeUser("leader");
        const defender = makeUser("defender");
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
            UpdateLastInvestmentRobbery: vitest_1.vi.fn(),
        });
        mockInvestmentOutcome.mockResolvedValue({ win: false });
        const started = await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(leader, defender);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        (0, vitest_1.expect)(defender.IsDefendingInvestment()).toBe(true);
        (0, vitest_1.expect)(defender.IsIdling()).toBe(false);
        await vitest_1.vi.advanceTimersByTimeAsync(60_000);
        let finishDefenderLoad;
        vitest_1.vi.mocked(defender.GetInfo).mockReturnValueOnce(new Promise(resolve => {
            finishDefenderLoad = () => resolve(defender);
        }));
        const response = MultiplayerSession_1.MultiplayerSession.Respond(started.session.id, defender.Id, "defend");
        const completedPromise = MultiplayerSession_1.MultiplayerSession.WaitForCompletion(started.session.id);
        await vitest_1.vi.advanceTimersByTimeAsync(60_000);
        (0, vitest_1.expect)(mockInvestmentOutcome).not.toHaveBeenCalled();
        finishDefenderLoad();
        (0, vitest_1.expect)((await response).success).toBe(true);
        (0, vitest_1.expect)((await completedPromise).phase).toBe("completed");
        (0, vitest_1.expect)(mockInvestmentOutcome).toHaveBeenCalledWith(true);
        (0, vitest_1.expect)(defender.IsDefendingInvestment()).toBe(false);
    });
    (0, vitest_1.it)("locks investment targets during the lobby and rejects overlapping incoming actions", async () => {
        const defender = makeUser("defender");
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
            UpdateLastInvestmentRobbery: vitest_1.vi.fn(),
        });
        mockInvestmentOutcome.mockResolvedValue({ win: false });
        const started = await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        (0, vitest_1.expect)(started.session.phase).toBe("lobby");
        (0, vitest_1.expect)(defender.Update).toHaveBeenCalledWith({ robberyInvestmentDefending: true });
        (0, vitest_1.expect)(defender.CheckAvailability()).toEqual({ available: false, reason: "defendingInvestment" });
        mockGetGangByUserId.mockResolvedValue({
            Id: 2,
            Name: "Other gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
        });
        const staleDefender = makeUser(defender.Id);
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(makeUser("other-leader"), defender)).toEqual({
            success: false,
            message: Language_1.globalStrings[Language_1.Language.Portuguese].defenderIsDefendingInvestment(defender.GetNameWithImage()),
        });
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.StartBeatUp(makeUser("attacker"), staleDefender, false)).success).toBe(false);
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.StartUserRobbery(makeUser("robber"), staleDefender, false)).success).toBe(false);
        const completed = MultiplayerSession_1.MultiplayerSession.WaitForCompletion(started.session.id);
        await vitest_1.vi.advanceTimersByTimeAsync(120_000);
        (0, vitest_1.expect)((await completed).phase).toBe("completed");
        (0, vitest_1.expect)(mockInvestmentOutcome).toHaveBeenCalledWith(false);
        (0, vitest_1.expect)(defender.IsDefendingInvestment()).toBe(false);
    });
    (0, vitest_1.it)("reports the target's current action when investment validation rejects them", async () => {
        const target = makeUser("target");
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
        });
        mockInvestmentValidation.mockResolvedValue({
            success: false,
            reason: InvestmentRobbery_1.InvestmentRobberyReason.TargetAlreadyUnderAttack,
        });
        vitest_1.vi.spyOn(target, "CheckAvailability").mockReturnValue({ available: false, reason: "defendingInvestment" });
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), target)).toEqual({
            success: false,
            message: Language_1.globalStrings[Language_1.Language.Portuguese].defenderIsDefendingInvestment(target.GetNameWithImage()),
        });
    });
    (0, vitest_1.it)("reports why an investment defender cannot respond while busy", async () => {
        const defender = makeUser("defender");
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
            UpdateLastInvestmentRobbery: vitest_1.vi.fn(),
        });
        mockInvestmentOutcome.mockResolvedValue({ win: false });
        const started = await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender);
        (0, vitest_1.expect)(started.success).toBe(true);
        if (!started.success)
            return;
        await vitest_1.vi.advanceTimersByTimeAsync(60_000);
        vitest_1.vi.spyOn(defender, "CheckAvailability").mockReturnValue({ available: false, reason: "gangAction" });
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.Respond(started.session.id, defender.Id, "defend")).toEqual({
            success: false,
            message: Language_1.globalStrings[Language_1.Language.Portuguese].attackerIsParticipatingInGangAction,
        });
    });
    (0, vitest_1.it)("reports the existing action and target when a player already has an incoming session", async () => {
        const existingAttacker = makeUser("existing-attacker");
        const defender = makeUser("defender");
        const busyMessage = `**${defender.GetNameWithImage()}** ${Language_1.globalStrings[Language_1.Language.Portuguese].defenderIsBeingBeatedById(existingAttacker.GetNameWithImage())}`;
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.StartBeatUp(existingAttacker, defender, false)).success).toBe(true);
        mockCanBeatUser.mockResolvedValue({ canBeat: false, message: busyMessage });
        const result = await MultiplayerSession_1.MultiplayerSession.StartBeatUp(makeUser("next-attacker"), defender, false);
        (0, vitest_1.expect)(result).toEqual({ success: false, message: busyMessage });
    });
    (0, vitest_1.it)("rejects an investment attack while another incoming action is active", async () => {
        const defender = makeUser("defender");
        await MultiplayerSession_1.MultiplayerSession.StartBeatUp(makeUser("attacker"), defender, false);
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
        });
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender)).success).toBe(false);
        (0, vitest_1.expect)(defender.IsDefendingInvestment()).toBe(false);
    });
    vitest_1.it.each([
        ["discord", Language_1.Language.English, "Your gang can rob again in about 3 hours."],
        ["discord", Language_1.Language.Portuguese, "Sua gangue poderá roubar novamente em cerca de 3 horas."],
        ["discord", Language_1.Language.Spanish, "Tu pandilla podrá robar de nuevo en alrededor de 3 horas."],
        ["web", Language_1.Language.English, "Sua gangue poderá roubar novamente em cerca de 3 horas."],
    ])("reports the investment robbery cooldown for %s in language %s", async (source, language, message) => {
        const leader = makeUser("leader");
        leader.Language = language;
        const cooldownEndsAt = new Date(Date.now() + 3 * 60 * 60 * 1_000);
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: new Date(Date.now() - 3 * 60 * 60 * 1_000),
            GetMaxMembers: () => 5,
        });
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(leader, makeUser("target"), source)).toEqual({
            success: false, message, cooldownEndsAt,
        });
        (0, vitest_1.expect)(mockInvestmentValidation).not.toHaveBeenCalled();
        await vitest_1.vi.advanceTimersByTimeAsync(3 * 60 * 60 * 1_000);
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(leader, makeUser("target"), source)).success).toBe(true);
    });
    vitest_1.it.each([
        [InvestmentRobbery_1.InvestmentRobberyReason.LeaderNotIdling, "Você precisa estar vadiando para iniciar um roubo."],
        [InvestmentRobbery_1.InvestmentRobberyReason.TargetSameGang, "O alvo está na sua gangue."],
    ])("returns a specific investment robbery validation message", async (reason, message) => {
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
        });
        mockInvestmentValidation.mockResolvedValue({ success: false, reason });
        const result = await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), makeUser("target"));
        (0, vitest_1.expect)(result).toEqual({ success: false, message });
    });
    (0, vitest_1.it)("returns the specific gang heist validation message", async () => {
        const leader = makeUser("leader");
        leader.GangId = 1;
        mockGetGangById.mockResolvedValue({ Id: 1, Name: "Gang" });
        vitest_1.vi.spyOn(Heist_1.Heist, "ValidateStart").mockResolvedValue({ success: false, reason: "noBase" });
        const result = await MultiplayerSession_1.MultiplayerSession.StartGangHeist(leader, Heist_2.HeistMissionId.Blueprint);
        (0, vitest_1.expect)(result).toEqual({
            success: false,
            message: "Sua gangue não pode realizar um golpe sem uma base.",
        });
    });
    vitest_1.it.each([
        ["prison", "Você está preso e não pode iniciar o golpe."],
        ["wanted", "Você está sendo procurado e não pode iniciar o golpe."],
        ["working", "Você está trabalhando e não pode iniciar o golpe."],
    ])("rejects a leader who is %s for heists and getaway cars", async (status, message) => {
        const leader = makeUser("leader");
        leader.GangId = 1;
        if (status === "prison")
            leader.Prison.Time = new Date(Date.now() + 60_000);
        if (status === "wanted")
            leader.Wanted.Time = new Date(Date.now() + 60_000);
        if (status === "working")
            vitest_1.vi.spyOn(leader, "IsWorking").mockReturnValue(true);
        mockGetGangById.mockResolvedValue({
            Id: 1,
            LeaderId: leader.Id,
            BaseId: Ids_1.GangBaseId.Airport,
            Money: 0,
            Name: "Gang",
            GetMaxMembers: () => 5,
        });
        vitest_1.vi.spyOn(GangHeistRepository_1.GangHeistRepository, "GetByGangId").mockResolvedValue(makeHeistState());
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.StartGangHeist(leader, Heist_2.HeistMissionId.Blueprint)).toEqual({ success: false, message });
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.BuyGangHeistGetawayCars(leader)).toEqual({ success: false, message });
        (0, vitest_1.expect)(mockRepository.Create).not.toHaveBeenCalled();
        (0, vitest_1.expect)(leader.Update).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("allows an available leader to start an eligible heist", async () => {
        const leader = makeUser("leader");
        leader.GangId = 1;
        mockGetGangById.mockResolvedValue({
            Id: 1,
            LeaderId: leader.Id,
            BaseId: Ids_1.GangBaseId.Airport,
            Name: "Gang",
            GetMaxMembers: () => 5,
        });
        vitest_1.vi.spyOn(GangHeistRepository_1.GangHeistRepository, "GetByGangId").mockResolvedValue(makeHeistState());
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.StartGangHeist(leader, Heist_2.HeistMissionId.Blueprint)).success).toBe(true);
    });
    (0, vitest_1.it)("refreshes the leader before validating heists and getaway cars", async () => {
        const leader = makeUser("leader");
        leader.GangId = 1;
        vitest_1.vi.mocked(leader.GetInfo).mockImplementation(async () => {
            leader.Wanted.Time = new Date(Date.now() + 60_000);
            return leader;
        });
        mockGetGangById.mockResolvedValue({
            Id: 1,
            LeaderId: leader.Id,
            BaseId: Ids_1.GangBaseId.Airport,
            Name: "Gang",
            GetMaxMembers: () => 5,
        });
        const failure = { success: false, message: "Você está sendo procurado e não pode iniciar o golpe." };
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.StartGangHeist(leader, Heist_2.HeistMissionId.Blueprint)).toEqual(failure);
        leader.Wanted.Time = new Date(0);
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.BuyGangHeistGetawayCars(leader)).toEqual(failure);
        (0, vitest_1.expect)(leader.GetInfo).toHaveBeenCalledTimes(2);
    });
    (0, vitest_1.it)("rejects heist starts when the leader cannot be refreshed", async () => {
        const leader = makeUser("leader");
        vitest_1.vi.mocked(leader.GetInfo).mockResolvedValue(null);
        const failure = { success: false, message: "Jogador não encontrado." };
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.StartGangHeist(leader, Heist_2.HeistMissionId.Blueprint)).toEqual(failure);
        (0, vitest_1.expect)(await MultiplayerSession_1.MultiplayerSession.BuyGangHeistGetawayCars(leader)).toEqual(failure);
        (0, vitest_1.expect)(mockRepository.Create).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("returns gang heist cooldown details when buying getaway cars", async () => {
        const leader = makeUser("leader");
        leader.GangId = 1;
        mockGetGangById.mockResolvedValue({ Id: 1, Name: "Gang" });
        vitest_1.vi.spyOn(Heist_1.Heist, "ValidateStart").mockResolvedValue({
            success: false,
            reason: "missionCooldown",
            time: new Date(Date.now() + 60_000),
        });
        const result = await MultiplayerSession_1.MultiplayerSession.BuyGangHeistGetawayCars(leader);
        (0, vitest_1.expect)(result.success).toBe(false);
        (0, vitest_1.expect)(result.message).toContain("Sua gangue deve esperar ");
        (0, vitest_1.expect)(result.message).toContain("para tentar esta missão novamente.");
    });
    (0, vitest_1.it)("clears the defender lock when investment attack startup fails or the session stops", async () => {
        const defender = makeUser("defender");
        mockGetGangByUserId.mockResolvedValue({
            Id: 1,
            Name: "Gang",
            LastInvestmentRobbery: null,
            GetMaxMembers: () => 5,
        });
        const failure = new Error("Failed to persist defender lock");
        vitest_1.vi.mocked(defender.Update).mockRejectedValueOnce(failure);
        await (0, vitest_1.expect)(MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender)).rejects.toThrow(failure);
        (0, vitest_1.expect)(defender.IsDefendingInvestment()).toBe(false);
        (0, vitest_1.expect)(mockRepository.Finish).toHaveBeenCalledWith(vitest_1.expect.any(String), "aborted", { reason: "start-failed" });
        (0, vitest_1.expect)((await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(makeUser("leader"), defender)).success).toBe(true);
        (0, vitest_1.expect)(defender.IsDefendingInvestment()).toBe(true);
        await MultiplayerSession_1.MultiplayerSession.Stop();
        (0, vitest_1.expect)(defender.IsDefendingInvestment()).toBe(false);
    });
    (0, vitest_1.it)("aborts persisted sessions and clears their locks during startup", async () => {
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
        await MultiplayerSession_1.MultiplayerSession.Initialize();
        (0, vitest_1.expect)(mockRepository.ReleaseLocks).toHaveBeenCalledWith(record);
        (0, vitest_1.expect)(mockRepository.Finish).toHaveBeenCalledWith("stale-session", "aborted", { reason: "process-restart" });
        (0, vitest_1.expect)(mockRepository.PruneFinished).toHaveBeenCalledWith(vitest_1.expect.any(Date));
    });
});
//# sourceMappingURL=MultiplayerSession.test.js.map