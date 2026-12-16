"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Strings = exports.MultiplayerSession = void 0;
const node_crypto_1 = require("node:crypto");
const node_events_1 = require("node:events");
const promises_1 = require("node:timers/promises");
const addHours_1 = require("date-fns/addHours");
const addMilliseconds_1 = require("date-fns/addMilliseconds");
const formatDistanceToNow_1 = require("date-fns/formatDistanceToNow");
const AvailabilityMessages_1 = require("#core/models/AvailabilityMessages");
const BeatUp_1 = require("#core/models/BeatUp");
const Casino_1 = require("#core/models/Casino");
const Classes_1 = require("#core/types/Classes");
const Gang_1 = require("#core/models/Gang");
const Heist_1 = require("#core/models/Heist");
const InvestmentRobbery_1 = require("#core/models/InvestmentRobbery");
const Heist_2 = require("#core/types/Heist");
const UserRobberyStrategy_1 = require("#core/models/strategies/robbery/UserRobberyStrategy");
const WebPush_1 = require("#core/models/WebPush");
const NotificationHistory_1 = require("#core/models/NotificationHistory");
const Notifications_1 = require("#core/types/Notifications");
const ui_1 = require("#bot/utils/ui");
const Language_1 = require("#core/models/Language");
const log_1 = require("#shared/log");
const MultiplayerSessionRepository_1 = require("#core/repositories/MultiplayerSessionRepository");
const investmentRobberyStartMessages = {
    [InvestmentRobbery_1.InvestmentRobberyReason.NoPermission]: "Você não tem permissão para iniciar um roubo.",
    [InvestmentRobbery_1.InvestmentRobberyReason.CantRobYourself]: "Você não pode roubar seu próprio investimento.",
    [InvestmentRobbery_1.InvestmentRobberyReason.LeaderNotIdling]: "Você precisa estar vadiando para iniciar um roubo.",
    [InvestmentRobbery_1.InvestmentRobberyReason.TargetSameGang]: "O alvo está na sua gangue.",
    [InvestmentRobbery_1.InvestmentRobberyReason.WithoutItem]: "Você não pode roubar sem uma arma.",
    [InvestmentRobbery_1.InvestmentRobberyReason.TargetWithoutNick]: "O alvo não tem um nickname.",
    [InvestmentRobbery_1.InvestmentRobberyReason.TargetWithoutClass]: "O alvo não tem uma classe.",
    [InvestmentRobbery_1.InvestmentRobberyReason.TargetAlreadyUnderAttack]: "O alvo já está sendo atacado.",
    [InvestmentRobbery_1.InvestmentRobberyReason.TargetNoInvestment]: "O alvo não tem um investimento.",
    [InvestmentRobbery_1.InvestmentRobberyReason.TargetNoYield]: "O investimento do alvo não tem lucros.",
    [InvestmentRobbery_1.InvestmentRobberyReason.LeaderIsWanted]: "Você está sendo procurado pela polícia e não pode iniciar um roubo.",
};
const heistStartMessages = {
    onlyLeader: "Somente o Líder pode orquestrar um golpe.",
    noBase: "Sua gangue não pode realizar um golpe sem uma base.",
    scheduleBlock: "Você só pode realizar o golpe principal na segunda, quarta ou sexta-feira.",
    missionCompleted: "Sua gangue já concluiu esta missão.",
    noMoney: "Sua gangue não tem dinheiro suficiente em caixa.",
    missionCooldown: time => `Sua gangue deve esperar ${time} para tentar esta missão novamente.`,
    heistCooldown: time => `Sua gangue deve esperar ${time} para tentar o golpe novamente.`,
};
function getInvestmentRobberyStartMessage(reason, fallback) {
    return reason === undefined
        ? fallback
        : investmentRobberyStartMessages[reason] ?? fallback;
}
function getHeistStartMessage(reason, time, fallback) {
    const messages = heistStartMessages;
    switch (reason) {
        case "onlyLeader":
            return messages.onlyLeader;
        case "noBase":
            return messages.noBase;
        case "scheduleBlock":
            return messages.scheduleBlock;
        case "missionCompleted":
            return messages.missionCompleted;
        case "noMoney":
            return messages.noMoney;
        case "dead":
            return "Você está morto e não pode iniciar o golpe.";
        case "scavenging":
            return "Você está coletando itens e não pode iniciar o golpe.";
        case "working":
            return "Você está trabalhando e não pode iniciar o golpe.";
        case "prison":
            return "Você está preso e não pode iniciar o golpe.";
        case "wanted":
            return "Você está sendo procurado e não pode iniciar o golpe.";
        case "hospital":
            return "Você está hospitalizado e não pode iniciar o golpe.";
        case "escaping":
            return "Você está fugindo e não pode iniciar o golpe.";
        case "casino":
            return "Você está jogando no cassino e não pode iniciar o golpe.";
        case "defendingInvestment":
            return "Você está defendendo um investimento e não pode iniciar o golpe.";
        case "gangAction":
            return "Você está participando de outra ação de gangue e não pode iniciar o golpe.";
        case "beating":
        case "beingBeatUp":
        case "robbing":
        case "beingRobbed":
        case "robbingLocation":
            return "Você está ocupado em outra ação e não pode iniciar o golpe.";
        case "missionCooldown":
        case "heistCooldown": {
            if (!time || !Number.isFinite(time.getTime()))
                return fallback;
            const relativeTime = (0, formatDistanceToNow_1.formatDistanceToNow)(time, { locale: (0, Language_1.getLocaleFromLanguage)(Language_1.Language.Portuguese) });
            return reason === "missionCooldown"
                ? messages.missionCooldown(relativeTime)
                : messages.heistCooldown(relativeTime);
        }
        default:
            return fallback;
    }
}
class MultiplayerSession {
    static sessions = new Map();
    static updates = new node_events_1.EventEmitter().setMaxListeners(0);
    static reservations = new Set();
    static async Initialize() {
        let cleanupFailure;
        for (const record of await MultiplayerSessionRepository_1.MultiplayerSessionRepository.FindActive()) {
            try {
                await MultiplayerSessionRepository_1.MultiplayerSessionRepository.ReleaseLocks(record);
                await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(record.id, "aborted", { reason: "process-restart" });
            }
            catch (error) {
                cleanupFailure ??= error;
                log_1.logger.error(`Failed to clean up multiplayer session ${record.id} after restart: ${error}`);
            }
        }
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.PruneFinished(new Date(Date.now() - 7 * 24 * 60 * 60_000));
        if (cleanupFailure)
            throw new Error("Some multiplayer session locks could not be cleaned up.", { cause: cleanupFailure });
    }
    static async Stop() {
        let cleanupFailure;
        for (const session of this.sessions.values()) {
            if (session.phase === "completed" || session.phase === "aborted")
                continue;
            while (session.task && (session.phase === "starting" || session.phase === "resolving" || session.phase === "settling")) {
                const task = session.task;
                try {
                    await task;
                }
                catch (error) {
                    cleanupFailure ??= error;
                    log_1.logger.error(`Failed while resolving multiplayer session ${session.id} during shutdown: ${error}`);
                }
                if (session.task === task)
                    break;
            }
            if (session.phase === "completed" || session.phase === "aborted")
                continue;
            try {
                await this.AbortRuntime(session, "process-shutdown");
            }
            catch (error) {
                cleanupFailure ??= error;
                log_1.logger.error(`Failed to abort multiplayer session ${session.id} during shutdown: ${error}`);
            }
        }
        this.sessions.clear();
        this.reservations.clear();
        if (cleanupFailure)
            throw new Error("Some multiplayer sessions could not be stopped cleanly.", { cause: cleanupFailure });
    }
    static GetVisibleSessions(userId, gangId) {
        return Array.from(this.sessions.values())
            .filter(session => this.IsVisibleTo(session, userId, gangId))
            .map(session => this.ToView(session));
    }
    static GetInvestmentYieldForViewer(session, userId) {
        return userId !== null && session.targetId === userId ? session.investmentYield : null;
    }
    static GetVisibleSession(sessionId, userId, gangId) {
        const session = this.sessions.get(sessionId);
        return session && this.IsVisibleTo(session, userId, gangId) ? this.ToView(session) : null;
    }
    static WaitForCompletion(sessionId) {
        const current = this.sessions.get(sessionId);
        if (!current)
            return Promise.reject(new Error(`Multiplayer session ${sessionId} was not found.`));
        if (current.phase === "completed" || current.phase === "aborted") {
            return Promise.resolve(this.ToView(current));
        }
        return new Promise(resolve => {
            const handler = (session) => {
                if (session.id !== sessionId || (session.phase !== "completed" && session.phase !== "aborted"))
                    return;
                this.updates.off("change", handler);
                resolve(this.ToView(session));
            };
            this.updates.on("change", handler);
        });
    }
    static DecodeResult(serialized) {
        return JSON.parse(serialized, (key, value) => typeof value === "string" && key.endsWith("Time") ? new Date(value) : value);
    }
    static Subscribe(userId, gangId, listener, onHidden, visibleSessionIds = new Set()) {
        const handler = (session, removed = false) => {
            if (!removed && this.IsVisibleTo(session, userId, gangId)) {
                visibleSessionIds.add(session.id);
                listener(this.ToView(session));
            }
            else if (visibleSessionIds.delete(session.id)) {
                onHidden?.(session.id);
            }
        };
        this.updates.on("change", handler);
        this.updates.on("removed", handler);
        return () => {
            this.updates.off("change", handler);
            this.updates.off("removed", handler);
        };
    }
    static SubscribeAll(listener) {
        const handler = (session) => listener(this.ToView(session));
        this.updates.on("change", handler);
        return () => this.updates.off("change", handler);
    }
    static LanguageFor(user, source) {
        return source === "web" ? Language_1.Language.Portuguese : user.Language;
    }
    static TryReserve(keys) {
        const uniqueKeys = Array.from(new Set(keys));
        if (uniqueKeys.some(key => this.reservations.has(key)))
            return false;
        for (const key of uniqueKeys)
            this.reservations.add(key);
        return true;
    }
    static TrackTask(session, task) {
        const trackedTask = task.then(() => {
            if (session.task === trackedTask)
                session.task = null;
        }, error => {
            if (session.task === trackedTask)
                session.task = null;
            throw error;
        });
        session.task = trackedTask;
        return trackedTask;
    }
    static ReleaseReservation(keys) {
        for (const key of new Set(keys))
            this.reservations.delete(key);
    }
    static HasActiveGangSession(gangId) {
        return Array.from(this.sessions.values()).some(session => (session.kind === "investmentRobbery" || session.kind === "gangHeist") &&
            session.gangId === gangId &&
            session.phase !== "completed" &&
            session.phase !== "aborted");
    }
    static HasActiveRussianRouletteSession(userId) {
        return Array.from(this.sessions.values()).some(session => session.kind === "russianRoulette" &&
            session.phase !== "completed" &&
            session.phase !== "aborted" &&
            (session.owner.Id === userId || session.participants.has(userId)));
    }
    static HasActiveIncomingSession(userId) {
        return Array.from(this.sessions.values()).some(session => session.target?.Id === userId &&
            session.phase !== "completed" &&
            session.phase !== "aborted");
    }
    static async StartBeatUp(attacker, defender, useGrenade, source = "web") {
        const model = new BeatUp_1.BeatUp(attacker, defender);
        return this.StartDuel("beatUp", attacker, defender, source, model, 45_000, async () => {
            const validation = await model.CanBeatUser();
            return validation.canBeat ? null : validation.message;
        }, async (base) => {
            const initData = await model.LockStates(useGrenade || attacker.AutomaticGrenade);
            const allowedResponses = ["fight", ...(!initData.cannotRun ? ["run"] : []), "nothing"];
            return { ...base, kind: "beatUp", model, initData, allowedResponses };
        });
    }
    static async StartUserRobbery(attacker, defender, useGrenade, source = "web") {
        const model = new UserRobberyStrategy_1.UserRobberyStrategy(attacker, defender);
        return this.StartDuel("userRobbery", attacker, defender, source, model, 60_000, async () => {
            const validation = await model.CanRob();
            return validation.canRob ? null : validation.message;
        }, async (base) => {
            const initData = await model.LockStates(useGrenade || attacker.AutomaticGrenade);
            const allowedResponses = [
                ...(!initData.cannotReact ? ["react"] : []),
                ...(!initData.cannotCallPolice ? ["police"] : []),
                "nothing",
            ];
            return { ...base, kind: "userRobbery", model, initData, allowedResponses };
        });
    }
    static async StartDuel(kind, attacker, defender, source, model, timeoutMs, validate, lockStates) {
        const s = exports.Strings[this.LanguageFor(attacker, source)];
        const reservation = [`user:${attacker.Id}`, `user:${defender.Id}`];
        if (!this.TryReserve(reservation))
            return { success: false, message: s.playersBusy };
        try {
            const validationMessage = await validate();
            if (validationMessage !== null)
                return { success: false, message: validationMessage };
            if (this.HasActiveIncomingSession(defender.Id))
                return { success: false, message: s.playersBusy };
            const base = this.CreateRuntimeBase((0, node_crypto_1.randomUUID)(), kind, attacker, defender, 2, source);
            await this.CreateRecord(base);
            try {
                const session = await lockStates(base);
                await this.Activate(session, "awaitingDefender", timeoutMs, () => this.ResolveDuel(session));
                return { success: true, session: this.ToView(session), initData: session.initData };
            }
            catch (error) {
                try {
                    await model.ReleaseLocks();
                    await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(base.id, "aborted", { reason: "start-failed" });
                }
                catch (cleanupError) {
                    throw new AggregateError([error, cleanupError], `Failed to clean up ${kind} session ${base.id}.`);
                }
                throw error;
            }
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async StartRussianRoulette(host, bet, source = "web") {
        const s = exports.Strings[this.LanguageFor(host, source)];
        if (!Number.isSafeInteger(bet) || bet < 5_000) {
            return { success: false, message: s.invalidBet };
        }
        const reservation = [`user:${host.Id}`];
        if (!this.TryReserve(reservation))
            return { success: false, message: s.playersBusy };
        try {
            if (this.HasActiveRussianRouletteSession(host.Id)) {
                return { success: false, message: s.alreadyInRoulette };
            }
            const eligibility = await Casino_1.Casino.CanUserPlayGame(host, bet, this.LanguageFor(host, source));
            if (!eligibility.canPlay)
                return { success: false, message: eligibility.message };
            const id = (0, node_crypto_1.randomUUID)();
            const base = this.CreateRuntimeBase(id, "russianRoulette", host, null, 5, source);
            const session = { ...base, kind: "russianRoulette", target: null, bet };
            await this.CreateRecord(session);
            try {
                await this.Activate(session, "lobby", 60_000, () => this.AbortRuntime(session, "lobby-timeout"));
            }
            catch (error) {
                await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(id, "aborted", { reason: "start-failed" });
                throw error;
            }
            return { success: true, session: this.ToView(session) };
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async JoinRussianRoulette(sessionId, participant, language = Language_1.Language.Portuguese) {
        const s = exports.Strings[language];
        const reservation = [`user:${participant.Id}`, `session:${sessionId}`];
        if (!this.TryReserve(reservation))
            return { success: false, message: s.roomBusy };
        try {
            const session = this.sessions.get(sessionId);
            if (session?.kind !== "russianRoulette" || session.phase !== "lobby") {
                return { success: false, message: s.roomUnavailable };
            }
            if (session.participants.has(participant.Id)) {
                return { success: false, message: s.alreadyInRoom };
            }
            if (this.HasActiveRussianRouletteSession(participant.Id)) {
                return { success: false, message: s.alreadyInRoulette };
            }
            if (session.participants.size >= session.maxParticipants) {
                return { success: false, message: s.roomFull };
            }
            const eligibility = await Casino_1.Casino.CanUserPlayGame(participant, session.bet, language);
            if (!eligibility.canPlay)
                return { success: false, message: eligibility.message };
            if (session.phase !== "lobby" || session.participants.has(participant.Id) || session.participants.size >= session.maxParticipants) {
                return { success: false, message: s.roomUnavailable };
            }
            session.participants.set(participant.Id, participant);
            await this.RenewLobby(session);
            const currentSession = this.sessions.get(sessionId);
            if (currentSession?.phase !== "lobby") {
                return { success: false, message: s.roomUnavailable };
            }
            if (session.participants.size === session.maxParticipants) {
                await this.TrackTask(session, this.StartRussianRouletteGame(session));
                const startedSession = this.sessions.get(sessionId);
                if (!startedSession || startedSession.phase === "aborted" || startedSession.phase === "aborting") {
                    return { success: false, message: s.roomStartFailed };
                }
            }
            return { success: true, message: s.joined, session: this.ToView(session) };
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async StartInvestmentRobbery(initializer, target, source = "web") {
        const language = this.LanguageFor(initializer, source);
        const s = exports.Strings[language];
        const getTargetBusyMessage = async () => {
            const availability = target.CheckAvailability();
            if (availability.available)
                return undefined;
            return (0, AvailabilityMessages_1.getAvailabilityConflictMessage)(availability, language, {
                type: "defender",
                name: target.GetNameWithImage(),
            });
        };
        const gang = await Gang_1.Gang.GetByUserId(initializer.Id);
        if (!gang)
            return { success: false, message: s.notInGang };
        const reservation = [`user:${initializer.Id}`, `user:${target.Id}`, `gang:${gang.Id}`];
        if (!this.TryReserve(reservation)) {
            return { success: false, message: s.gangBusy };
        }
        try {
            if (this.HasActiveIncomingSession(target.Id)) {
                return {
                    success: false,
                    message: (await getTargetBusyMessage()) ?? s.cannotStartInvestmentRobbery,
                };
            }
            if (this.HasActiveGangSession(gang.Id)) {
                return { success: false, message: s.gangActionActive };
            }
            const cooldownEndsAt = gang.LastInvestmentRobbery && (0, addHours_1.addHours)(gang.LastInvestmentRobbery, 6);
            if (cooldownEndsAt && Date.now() < cooldownEndsAt.getTime()) {
                const remaining = (0, formatDistanceToNow_1.formatDistanceToNow)(cooldownEndsAt, { locale: (0, Language_1.getLocaleFromLanguage)(language) });
                return { success: false, message: s.gangCooldown(remaining), cooldownEndsAt };
            }
            const model = new InvestmentRobbery_1.InvestmentRobbery(gang, initializer, target);
            const validation = await model.Validate();
            if (!validation.success) {
                const busyMessage = validation.reason === InvestmentRobbery_1.InvestmentRobberyReason.TargetAlreadyUnderAttack
                    ? await getTargetBusyMessage()
                    : undefined;
                return {
                    success: false,
                    message: busyMessage ?? (source === "web"
                        ? getInvestmentRobberyStartMessage(validation.reason, s.cannotStartInvestmentRobbery)
                        : s.cannotStartInvestmentRobbery),
                };
            }
            model.Participants.set(initializer.Id, initializer);
            const id = (0, node_crypto_1.randomUUID)();
            const base = this.CreateRuntimeBase(id, "investmentRobbery", initializer, target, gang.GetMaxMembers(), source);
            base.gang = gang;
            base.gangId = gang.Id;
            base.gangName = gang.Name;
            base.investmentName = model.InvestmentBase.Name[initializer.Language];
            base.investmentImageUrl = model.InvestmentBase.ImageUrl;
            base.investmentYield = model.InvestmentData.accumulatedYield;
            base.hasHenchman = !!(model.InvestmentData.henchmanEndsAt && !model.InvestmentData.henchmanHospitalized && new Date(model.InvestmentData.henchmanEndsAt) > new Date());
            base.participants = model.Participants;
            const session = {
                ...base,
                kind: "investmentRobbery",
                target,
                gang,
                model,
                defenderJoined: false,
                responseTask: null,
            };
            await this.CreateRecord(session);
            try {
                await model.ApplyDefenderState();
                session.lockedUserIds.add(target.Id);
                await model.ApplyAttackerState(initializer);
                session.lockedUserIds.add(initializer.Id);
                session.allowedResponses = ["defend"];
                await this.Activate(session, "lobby", 60_000, () => this.BeginInvestmentDefense(session));
                return { success: true, session: this.ToView(session) };
            }
            catch (error) {
                await model.Abort();
                await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(id, "aborted", { reason: "start-failed" });
                throw error;
            }
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async StartGangHeist(leader, missionId, source = "web") {
        const s = exports.Strings[this.LanguageFor(leader, source)];
        if (missionId === Heist_2.HeistMissionId.GetawayCars) {
            return { success: false, message: s.getawayCarsHaveNoLobby };
        }
        if (!await leader.GetInfo())
            return { success: false, message: s.playerNotFound };
        const gang = await leader.GetGang();
        if (!gang)
            return { success: false, message: s.notInGang };
        const reservation = [`user:${leader.Id}`, `gang:${gang.Id}`];
        if (!this.TryReserve(reservation)) {
            return { success: false, message: s.gangBusy };
        }
        try {
            if (this.HasActiveGangSession(gang.Id)) {
                return { success: false, message: s.gangActionActive };
            }
            const validation = await Heist_1.Heist.ValidateStart(leader, gang, missionId);
            if (!validation.success) {
                return {
                    success: false,
                    message: source === "web"
                        ? getHeistStartMessage(validation.reason, validation.time, s.cannotStartHeist)
                        : s.cannotStartHeist,
                };
            }
            const id = (0, node_crypto_1.randomUUID)();
            const base = this.CreateRuntimeBase(id, "gangHeist", leader, null, gang.GetMaxMembers(), source);
            base.gang = gang;
            base.gangId = gang.Id;
            base.gangName = gang.Name;
            base.missionId = missionId;
            const session = { ...base, kind: "gangHeist", target: null, gang, missionId };
            await this.CreateRecord(session);
            try {
                await Heist_1.Heist.LockStates([leader]);
                session.lockedUserIds.add(leader.Id);
                const lobbyTimeout = missionId === Heist_2.HeistMissionId.MainHeist ? 90_000 : 60_000;
                await this.Activate(session, "lobby", lobbyTimeout, () => this.BeginGangHeistResolution(session));
                return { success: true, session: this.ToView(session) };
            }
            catch (error) {
                await Heist_1.Heist.ReleaseLocks([leader]);
                await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(id, "aborted", { reason: "start-failed" });
                throw error;
            }
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async BuyGangHeistGetawayCars(leader, language = Language_1.Language.Portuguese, source = "web") {
        const s = exports.Strings[language];
        if (!await leader.GetInfo())
            return { success: false, message: s.playerNotFound };
        const gang = await leader.GetGang();
        if (!gang)
            return { success: false, message: s.notInGang };
        const reservation = [`user:${leader.Id}`, `gang:${gang.Id}`];
        if (!this.TryReserve(reservation))
            return { success: false, message: s.gangBusy };
        try {
            if (this.HasActiveGangSession(gang.Id)) {
                return { success: false, message: s.gangActionActive };
            }
            const validation = await Heist_1.Heist.ValidateStart(leader, gang, Heist_2.HeistMissionId.GetawayCars);
            if (!validation.success) {
                return {
                    success: false,
                    message: source === "web"
                        ? getHeistStartMessage(validation.reason, validation.time, s.cannotBuyGetawayCars)
                        : s.cannotBuyGetawayCars,
                };
            }
            if (!await Heist_1.Heist.ResolveMission2(gang)) {
                return { success: false, message: s.gangWithoutMoney };
            }
            return { success: true, message: s.getawayCarsBought };
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async Join(sessionId, participant, language = Language_1.Language.Portuguese) {
        const s = exports.Strings[language];
        const session = this.sessions.get(sessionId);
        if (!session)
            return { success: false, message: s.roomUnavailable };
        if (session.kind === "russianRoulette")
            return this.JoinRussianRoulette(sessionId, participant, language);
        if (session.kind === "investmentRobbery")
            return this.JoinInvestmentRobbery(session, participant, s);
        if (session.kind === "gangHeist")
            return this.JoinGangHeist(session, participant, s);
        return { success: false, message: s.noLobbyToJoin };
    }
    static async Abort(sessionId, actorId, language = Language_1.Language.Portuguese) {
        const s = exports.Strings[language];
        const reservation = [`session:${sessionId}`];
        if (!this.TryReserve(reservation))
            return { success: false, message: s.roomUpdating };
        try {
            const session = this.sessions.get(sessionId);
            if (!session ||
                (session.kind !== "investmentRobbery" && session.kind !== "gangHeist" && session.kind !== "russianRoulette")) {
                return { success: false, message: s.cannotAbort };
            }
            if (session.owner.Id !== actorId)
                return { success: false, message: s.onlyOwnerCanAbort };
            if (session.phase !== "lobby")
                return { success: false, message: s.alreadyRunning };
            await this.AbortRuntime(session, "leader-aborted");
            return { success: true, message: s.roomAborted };
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async Leave(sessionId, participantId, language = Language_1.Language.Portuguese) {
        const s = exports.Strings[language];
        const reservation = [`user:${participantId}`, `session:${sessionId}`];
        if (!this.TryReserve(reservation))
            return { success: false, message: s.roomUpdating };
        try {
            const session = this.sessions.get(sessionId);
            if (!session ||
                (session.kind !== "russianRoulette" && session.kind !== "investmentRobbery" && session.kind !== "gangHeist") ||
                session.phase !== "lobby" ||
                session.owner.Id === participantId) {
                return { success: false, message: s.cannotLeave };
            }
            const participant = session.participants.get(participantId);
            if (!participant)
                return { success: false, message: s.cannotLeave };
            session.participants.delete(participantId);
            try {
                if (session.kind === "investmentRobbery") {
                    await session.model.RemoveParticipant(participant);
                }
                else if (session.kind === "gangHeist") {
                    await Heist_1.Heist.ReleaseLocks([participant]);
                }
                await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, {
                    participantIds: Array.from(session.participants.keys()),
                });
            }
            catch (error) {
                session.participants.set(participantId, participant);
                if (session.kind === "investmentRobbery") {
                    session.model.Participants.set(participantId, participant);
                }
                try {
                    await this.AbortRuntime(session, "participant-leave-failed");
                }
                catch (cleanupError) {
                    throw new AggregateError([error, cleanupError], `Failed to clean up multiplayer session ${session.id} after a participant could not leave.`);
                }
                throw error;
            }
            session.lockedUserIds.delete(participantId);
            this.Publish(session);
            return { success: true, message: s.leftRoom };
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async JoinInvestmentRobbery(session, participant, s) {
        const reservation = [`user:${participant.Id}`, `session:${session.id}`];
        if (!this.TryReserve(reservation))
            return { success: false, message: s.roomBusy };
        try {
            if (session.phase !== "lobby")
                return { success: false, message: s.joinClosed };
            if (session.participants.has(participant.Id))
                return { success: false, message: s.alreadyInRoom };
            if (session.participants.size >= session.maxParticipants)
                return { success: false, message: s.roomFull };
            const validation = session.model.ValidateJoin(participant);
            if (!validation.success)
                return { success: false, message: s.cannotJoinRobbery };
            if (session.phase !== "lobby" || session.participants.has(participant.Id) || session.participants.size >= session.maxParticipants) {
                return { success: false, message: s.joinClosed };
            }
            try {
                await session.model.ApplyAttackerState(participant);
                session.lockedUserIds.add(participant.Id);
                await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, {
                    participantIds: Array.from(session.participants.keys()),
                });
                this.Publish(session);
                return { success: true, message: s.joined, session: this.ToView(session) };
            }
            catch (error) {
                await this.AbortRuntime(session, "participant-join-failed");
                throw error;
            }
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async JoinGangHeist(session, participant, s) {
        const reservation = [`user:${participant.Id}`, `session:${session.id}`];
        if (!this.TryReserve(reservation))
            return { success: false, message: s.roomBusy };
        try {
            if (session.phase !== "lobby")
                return { success: false, message: s.joinClosed };
            if (session.participants.has(participant.Id))
                return { success: false, message: s.alreadyInRoom };
            if (session.participants.size >= session.maxParticipants)
                return { success: false, message: s.roomFull };
            const validation = await Heist_1.Heist.ValidateJoin(participant, session.gang);
            if (!validation.success)
                return { success: false, message: s.cannotJoinHeist };
            if (session.phase !== "lobby" || session.participants.has(participant.Id) || session.participants.size >= session.maxParticipants) {
                return { success: false, message: s.joinClosed };
            }
            session.participants.set(participant.Id, participant);
            try {
                await Heist_1.Heist.LockStates([participant]);
                session.lockedUserIds.add(participant.Id);
                await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, {
                    participantIds: Array.from(session.participants.keys()),
                });
                this.Publish(session);
                return { success: true, message: s.joined, session: this.ToView(session) };
            }
            catch (error) {
                await this.AbortRuntime(session, "participant-join-failed");
                throw error;
            }
        }
        finally {
            this.ReleaseReservation(reservation);
        }
    }
    static async Respond(sessionId, userId, response, language = Language_1.Language.Portuguese) {
        const s = exports.Strings[language];
        const session = this.sessions.get(sessionId);
        if (!session)
            return { success: false, message: s.actionUnavailable };
        if (session.target?.Id !== userId)
            return { success: false, message: s.cannotRespond };
        if (session.phase !== "awaitingDefender" || session.response !== null) {
            return { success: false, message: s.alreadyResponded };
        }
        if (session.kind === "investmentRobbery") {
            if (response !== "defend")
                return { success: false, message: s.invalidResponse };
            session.response = response;
            const defense = this.DefendInvestment(session, s, language);
            session.responseTask = defense.then(() => undefined, () => undefined);
            return defense;
        }
        if (!session.allowedResponses.includes(response))
            return { success: false, message: s.invalidResponse };
        session.response = response;
        this.Publish(session);
        return { success: true, message: s.responseRecorded };
    }
    static async NotifyDefender(session) {
        const target = session.target;
        if (!target)
            return;
        const strings = PushStrings[target.Language];
        const portuguese = PushStrings[Language_1.Language.Portuguese];
        let title;
        let body;
        let portugueseBody;
        switch (session.kind) {
            case "beatUp":
                title = strings.beatUpTitle;
                body = strings.beatUp(session.owner.Nickname);
                portugueseBody = `${portuguese.beatUpTitle}\n${portuguese.beatUp(session.owner.Nickname)}`;
                break;
            case "userRobbery":
                title = strings.userRobberyTitle;
                body = strings.userRobbery(session.owner.Nickname);
                portugueseBody = `${portuguese.userRobberyTitle}\n${portuguese.userRobbery(session.owner.Nickname)}`;
                break;
            case "investmentRobbery":
                title = strings.investmentRobberyTitle;
                body = strings.investmentRobbery(session.gangName ?? "", session.model.InvestmentBase?.Name[target.Language] ?? session.investmentName ?? "");
                portugueseBody = `${portuguese.investmentRobberyTitle}\n${portuguese.investmentRobbery(session.gangName ?? "", session.model.InvestmentBase?.Name[Language_1.Language.Portuguese] ?? session.investmentName ?? "")}`;
                break;
            default:
                return;
        }
        await NotificationHistory_1.NotificationHistory.Record(target.Id, portugueseBody, `multiplayer:${session.id}:${session.kind}:defender`, session.kind === "beatUp" ? Notifications_1.NotificationType.BeatUp : Notifications_1.NotificationType.Robbery);
        const expiresAt = session.expiresAt?.getTime();
        const ttlSeconds = expiresAt
            ? Math.max(1, Math.ceil((expiresAt - Date.now()) / 1_000))
            : 60;
        void WebPush_1.WebPush.Send(target.Id, body, {
            actions: session.allowedResponses.map(response => ({
                action: response,
                title: strings.responses[response] ?? response,
            })),
            data: { sessionId: session.id },
            requireInteraction: true,
            tag: session.id,
            title,
            ttlSeconds,
            urgency: "high",
        }).catch(error => {
            log_1.logger.warn(`Failed to send ${session.kind} push notification to user ${target.Id}: ${error}`);
        });
    }
    static async DefendInvestment(session, s, language) {
        try {
            if (!await session.target.GetInfo()) {
                session.response = null;
                return { success: false, message: s.mustBeIdleToDefend };
            }
            const availability = session.target.CheckAvailability(["defendingInvestment", "dead", "wanted", "escaping"]);
            if (!availability.available) {
                session.response = null;
                const message = await (0, AvailabilityMessages_1.getAvailabilityConflictMessage)(availability, language, { type: "attacker" });
                return { success: false, message: message ?? s.mustBeIdleToDefend };
            }
        }
        catch (error) {
            session.response = null;
            throw error;
        }
        if (session.phase !== "awaitingDefender") {
            return { success: false, message: s.alreadyResponded };
        }
        session.defenderJoined = true;
        this.Publish(session);
        return { success: true, message: s.defending };
    }
    static CreateRuntimeBase(id, kind, owner, target, maxParticipants, source = "web") {
        return {
            id,
            kind,
            source,
            owner,
            target,
            gang: null,
            participants: new Map([[owner.Id, owner]]),
            phase: "preparing",
            maxParticipants,
            expiresAt: null,
            timer: null,
            task: null,
            response: null,
            allowedResponses: [],
            result: null,
            events: [],
            aliveUserIds: [],
            lockedUserIds: new Set(),
            bet: null,
            missionId: null,
            gangId: null,
            gangName: null,
            investmentName: null,
            investmentImageUrl: null,
            investmentYield: null,
            hasHenchman: false,
        };
    }
    static async CreateRecord(session) {
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Create({
            id: session.id,
            kind: session.kind,
            ownerId: session.owner.Id,
            targetId: session.target?.Id ?? null,
            gangId: session.gangId,
            participantIds: Array.from(session.participants.keys()),
            phase: session.phase,
        });
    }
    static async Activate(session, phase, timeoutMs, onTimeout) {
        session.phase = phase;
        session.expiresAt = new Date(Date.now() + timeoutMs);
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, {
            phase,
            expiresAt: session.expiresAt,
            participantIds: Array.from(session.participants.keys()),
        });
        if (session.phase !== phase)
            return;
        this.sessions.set(session.id, session);
        session.timer = setTimeout(async () => {
            session.timer = null;
            await this.TrackTask(session, onTimeout().catch(async (error) => {
                log_1.logger.error(`Failed to resolve multiplayer session ${session.id}: ${error}`);
                try {
                    await this.AbortRuntime(session, "resolution-failed");
                }
                catch (cleanupError) {
                    log_1.logger.error(`Failed to clean up multiplayer session ${session.id}: ${cleanupError}`);
                }
            }));
        }, timeoutMs);
        session.timer.unref();
        if (phase === "awaitingDefender") {
            await this.NotifyDefender(session);
        }
        this.Publish(session);
    }
    static async RenewLobby(session) {
        if (session.timer)
            clearTimeout(session.timer);
        session.timer = null;
        await this.Activate(session, "lobby", 60_000, () => this.AbortRuntime(session, "lobby-timeout"));
    }
    static async StartRussianRouletteGame(session) {
        if (session.phase !== "lobby" || session.participants.size !== session.maxParticipants)
            return;
        if (session.timer)
            clearTimeout(session.timer);
        session.timer = null;
        session.phase = "starting";
        session.expiresAt = null;
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, { phase: session.phase, expiresAt: null });
        if (session.phase !== "starting")
            return;
        const players = Array.from(session.participants.values());
        for (const player of players) {
            if (!await player.GetInfo()) {
                await this.AbortRuntime(session, "participant-unavailable");
                return;
            }
            if (session.phase !== "starting")
                return;
            const eligibility = await Casino_1.Casino.CanUserPlayGame(player, session.bet);
            if (!eligibility.canPlay) {
                await this.AbortRuntime(session, "participant-unavailable");
                return;
            }
            if (session.phase !== "starting")
                return;
        }
        for (const player of players) {
            const started = await Casino_1.Casino.StartUserGame(player);
            if (!started) {
                await this.AbortRuntime(session, "participant-already-in-game");
                return;
            }
            if (session.phase !== "starting") {
                player.Casino.IsInGame = false;
                await player.Update({ casinoIsInGame: false });
                return;
            }
            session.lockedUserIds.add(player.Id);
        }
        if (session.phase !== "starting")
            return;
        for (let index = players.length - 1; index > 0; index--) {
            const randomIndex = (0, node_crypto_1.randomInt)(index + 1);
            [players[index], players[randomIndex]] = [players[randomIndex], players[index]];
        }
        session.aliveUserIds = players.map(player => player.Id);
        session.phase = "running";
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, { phase: session.phase });
        if (session.phase !== "running")
            return;
        this.Publish(session);
        void this.TrackTask(session, this.RunRussianRoulette(session, players).catch(async (error) => {
            log_1.logger.error(`Failed to resolve Russian Roulette session ${session.id}: ${error}`);
            try {
                await this.AbortRuntime(session, "resolution-failed");
            }
            catch (cleanupError) {
                log_1.logger.error(`Failed to clean up Russian Roulette session ${session.id}: ${cleanupError}`);
            }
        })).catch(error => {
            log_1.logger.error(`Failed to track Russian Roulette session ${session.id}: ${error}`);
        });
    }
    static async RunRussianRoulette(session, players) {
        await (0, promises_1.setTimeout)(5_000);
        if (session.phase !== "running")
            return;
        session.events.push({ type: "started", userId: players[0].Id, outcome: null });
        this.Publish(session);
        const losers = [];
        let winner = null;
        while (winner === null) {
            for (const player of players) {
                if (!session.aliveUserIds.includes(player.Id))
                    continue;
                if (session.aliveUserIds.length === 1) {
                    winner = player;
                    break;
                }
                const hit = (0, node_crypto_1.randomInt)(5) === 0;
                if (hit) {
                    player.Hospital.Time = (0, addMilliseconds_1.addMilliseconds)(new Date(), (0, node_crypto_1.randomInt)(5_400_000, 7_200_000));
                    player.Hospital.Count += 1;
                    losers.push(player);
                    session.aliveUserIds = session.aliveUserIds.filter(id => id !== player.Id);
                }
                session.events.push({
                    type: "turn",
                    userId: player.Id,
                    outcome: hit ? "eliminated" : "survived",
                });
                this.Publish(session);
                await (0, promises_1.setTimeout)(3_000);
                if (session.phase !== "running")
                    return;
            }
        }
        if (session.phase !== "running")
            return;
        session.phase = "settling";
        session.expiresAt = null;
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, { phase: session.phase, expiresAt: null });
        this.Publish(session);
        const basePrize = (session.bet * session.maxParticipants) /
            (Classes_1.ClassList[Classes_1.ClassId.Attorney].Modifier?.Casino?.Positive || 1);
        const prize = winner.Class === Classes_1.ClassId.Thief
            ? basePrize * (Classes_1.ClassList[Classes_1.ClassId.Thief].Modifier?.Casino?.Negative || 1)
            : winner.Class === Classes_1.ClassId.Attorney
                ? session.bet * session.maxParticipants
                : basePrize;
        const prizeToWinner = Math.floor(prize - session.bet);
        try {
            await Promise.all([
                ...losers.map(async (loser) => {
                    await Casino_1.Casino.FinishUserGameWithLoss(loser, session.bet);
                    session.lockedUserIds.delete(loser.Id);
                }),
                (async () => {
                    await Casino_1.Casino.FinishUserGameWithWin(winner, prizeToWinner, session.bet);
                    session.lockedUserIds.delete(winner.Id);
                })(),
            ]);
            await this.ReleaseRuntimeLocks(session);
            session.result = {
                winnerId: winner.Id,
                prize,
                prizeToWinner,
                loserIds: losers.map(loser => loser.Id),
            };
            session.events.push({ type: "finished", userId: winner.Id, outcome: "winner" });
            session.phase = "completed";
            await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(session.id, "completed", session.result);
        }
        finally {
            session.expiresAt = null;
            this.Publish(session);
            this.RemoveAfterDelay(session.id);
        }
    }
    static async BeginInvestmentDefense(session) {
        if (session.phase !== "lobby")
            return;
        await this.Activate(session, "awaitingDefender", 60_000, () => this.ResolveInvestmentRobbery(session));
    }
    static async ResolveInvestmentRobbery(session) {
        await session.responseTask;
        if (session.phase !== "awaitingDefender")
            return;
        session.phase = "resolving";
        session.expiresAt = null;
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, { phase: session.phase, expiresAt: null });
        this.Publish(session);
        let result;
        try {
            result = await session.model.CalculateAndApplyOutcome(session.defenderJoined);
            await session.gang.UpdateLastInvestmentRobbery();
        }
        finally {
            await session.model.ClearAttackerStates();
            session.lockedUserIds.clear();
        }
        session.result = result;
        session.phase = "completed";
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(session.id, "completed", session.result);
        const strings = PushStrings[session.target.Language];
        this.SendResultPush(session, strings.investmentResult(result.win, (0, ui_1.formatMoney)(result.robbedAmount, session.target.Language), (0, ui_1.formatMoney)(result.remainingYield, session.target.Language)), strings.investmentResultTitle);
        try {
            this.Publish(session);
            this.RemoveAfterDelay(session.id);
        }
        finally {
            session.expiresAt = null;
        }
    }
    static async BeginGangHeistResolution(session) {
        if (session.phase !== "lobby")
            return;
        const delay = session.missionId === Heist_2.HeistMissionId.MainHeist ? 45_000 : 30_000;
        await this.Activate(session, "resolving", delay, () => this.ResolveGangHeist(session));
    }
    static async ResolveGangHeist(session) {
        session.expiresAt = null;
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, { expiresAt: null });
        this.Publish(session);
        const players = Array.from(session.participants.values());
        try {
            for (const player of players) {
                if (!await player.GetInfo())
                    throw new Error(`Heist participant ${player.Id} was not found.`);
            }
            if (session.missionId === Heist_2.HeistMissionId.Blueprint) {
                session.result = await Heist_1.Heist.ResolveMission1(session.gang, players);
            }
            else if (session.missionId === Heist_2.HeistMissionId.HackCameras) {
                session.result = await Heist_1.Heist.ResolveMission3(session.gang, players);
            }
            else {
                session.result = await Heist_1.Heist.ResolveMainHeist(session.gang, players);
            }
        }
        finally {
            await Heist_1.Heist.ReleaseLocks(players);
            session.lockedUserIds.clear();
        }
        session.phase = "completed";
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(session.id, "completed", session.result);
        this.Publish(session);
        this.RemoveAfterDelay(session.id);
    }
    static async ResolveDuel(session) {
        session.phase = "resolving";
        session.expiresAt = null;
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Update(session.id, { phase: session.phase, expiresAt: null });
        this.Publish(session);
        const response = session.response ?? "nothing";
        let portugueseBody;
        let pushBody;
        let pushTitle;
        const pushStrings = PushStrings[session.target.Language];
        try {
            if (session.kind === "beatUp") {
                const outcome = await session.model.Resolve(response);
                session.result = outcome;
                pushTitle = BeatUp_1.Strings[session.target.Language].finishedBeatUpDefender;
                pushBody = pushStrings.beatUpResult(session.owner.Nickname, outcome.success);
                const strings = BeatUp_1.Strings[Language_1.Language.Portuguese];
                const description = outcome.success
                    ? strings.wereBeated(session.owner.GetNameWithImage(), outcome.defenderHospitalTime)
                    : strings.youBeated(session.owner.GetNameWithImage(), outcome.attackerHospitalTime);
                portugueseBody = `${strings.finishedBeatUpDefender}\n${description}`;
            }
            else {
                const outcome = await session.model.Resolve(response);
                session.result = outcome;
                pushTitle = UserRobberyStrategy_1.Strings[session.target.Language].finishedRobberyDefender;
                pushBody = pushStrings.userRobberyResult(session.owner.Nickname, outcome.success, (0, ui_1.formatMoney)(outcome.moneyRobbed, session.target.Language), outcome.willBeBeatenUp);
                const strings = UserRobberyStrategy_1.Strings[Language_1.Language.Portuguese];
                const description = outcome.success
                    ? `${strings.wereRobbed((0, ui_1.formatMoney)(outcome.moneyRobbed, Language_1.Language.Portuguese), session.owner.GetNameWithImage())}${outcome.willBeBeatenUp ? `\n${strings.beatedUp(outcome.defenderHospitalTime)}` : ""}`
                    : `${session.owner.GetNameWithImage()} ${strings.robFailed}\n${strings.prisonUntil(outcome.attackerPrisonTime)}`;
                portugueseBody = `${strings.finishedRobberyDefender}\n${description}`;
            }
        }
        finally {
            await session.model.ReleaseLocks();
            session.timer = null;
        }
        session.phase = "completed";
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(session.id, "completed", session.result);
        await NotificationHistory_1.NotificationHistory.Record(session.target.Id, `${portugueseBody}\n${(0, ui_1.formatMoney)(session.target.Money, Language_1.Language.Portuguese)}`, `multiplayer:${session.id}:${session.kind}:defender:result`, session.kind === "beatUp" ? Notifications_1.NotificationType.BeatUp : Notifications_1.NotificationType.Robbery);
        this.SendResultPush(session, pushBody, pushTitle);
        this.Publish(session);
        this.RemoveAfterDelay(session.id);
    }
    static SendResultPush(session, body, title) {
        void WebPush_1.WebPush.Send(session.target.Id, body, { tag: session.id, title }).catch(error => {
            log_1.logger.warn(`Failed to send ${session.kind} result push notification to user ${session.target.Id}: ${error}`);
        });
    }
    static async AbortRuntime(session, reason) {
        if (session.timer)
            clearTimeout(session.timer);
        session.timer = null;
        session.phase = "aborting";
        session.expiresAt = null;
        session.result = { reason };
        this.Publish(session);
        try {
            await this.ReleaseRuntimeLocks(session);
        }
        catch (error) {
            log_1.logger.error(`Failed to release locks for multiplayer session ${session.id}: ${error}`);
            throw error;
        }
        await MultiplayerSessionRepository_1.MultiplayerSessionRepository.Finish(session.id, "aborted", session.result);
        session.phase = "aborted";
        this.Publish(session);
        this.RemoveAfterDelay(session.id);
    }
    static async ReleaseRuntimeLocks(session) {
        if (session.kind === "beatUp" || session.kind === "userRobbery") {
            await session.model.ReleaseLocks();
            session.lockedUserIds.clear();
            return;
        }
        if (session.kind === "investmentRobbery") {
            await session.model.Abort();
            session.lockedUserIds.clear();
            return;
        }
        if (session.kind === "gangHeist") {
            await Heist_1.Heist.ReleaseLocks(Array.from(session.participants.values()));
            session.lockedUserIds.clear();
            return;
        }
        for (const userId of session.lockedUserIds) {
            const user = session.participants.get(userId);
            if (!user)
                continue;
            user.Casino.IsInGame = false;
            await user.Update({ casinoIsInGame: false });
        }
        session.lockedUserIds.clear();
    }
    static IsVisibleTo(session, userId, gangId) {
        if (session.owner.Id === userId || session.participants.has(userId))
            return true;
        if (session.target?.Id === userId &&
            (session.kind !== "investmentRobbery" || session.phase !== "lobby")) {
            return true;
        }
        if (session.kind === "russianRoulette")
            return true;
        return session.gangId !== null && session.gangId === gangId && session.phase === "lobby";
    }
    static ToView(session) {
        const isDuel = session.kind === "beatUp" || session.kind === "userRobbery";
        const weapon = session.owner.BestGun;
        const weaponSkin = weapon?.Skin[weapon.SelectedSkin];
        return {
            id: session.id,
            kind: session.kind,
            source: session.source,
            phase: session.phase,
            ownerId: session.owner.Id,
            targetId: session.target?.Id ?? null,
            targetNickname: session.target?.Nickname ?? null,
            gangId: session.gangId,
            gangName: session.gangName,
            investmentName: session.investmentName,
            investmentImageUrl: session.investmentImageUrl,
            investmentYield: session.investmentYield,
            hasHenchman: session.hasHenchman,
            participants: Array.from(session.participants.values()).map(user => ({
                userId: user.Id,
                nickname: user.Nickname || user.Id,
                attack: user.Attributes.Attack,
                classId: user.Class,
            })),
            maxParticipants: session.maxParticipants,
            bet: session.bet,
            missionId: session.missionId,
            expiresAt: session.expiresAt?.toISOString() ?? null,
            response: session.response,
            allowedResponses: [...session.allowedResponses],
            events: [...session.events],
            aliveUserIds: [...session.aliveUserIds],
            result: session.result === null ? null : JSON.stringify(session.result),
            duelDetails: isDuel ? {
                weaponName: weapon?.Description[Language_1.Language.Portuguese] ?? session.initData.usedGunName,
                weaponEmoji: session.initData.usedGunSkin,
                weaponImageUrl: weaponSkin ? `https://cdn.discordapp.com/emojis/${weaponSkin.Id}.png` : null,
                usedGrenade: session.initData.usedGrenade,
                hospitalMinutes: session.kind === "beatUp"
                    ? session.initData.timeInHospitalBase
                    : session.initData.defenderTimeInHospital,
                hospitalMinutesDelta: session.kind === "beatUp" ? session.initData.timeInHospitalAditional : 0,
                prisonMinutesDelta: session.kind === "userRobbery" ? session.initData.attackerAditionalTimeCallPolice : 0,
            } : null,
        };
    }
    static Publish(session) {
        try {
            this.updates.emit("change", session);
        }
        catch (error) {
            log_1.logger.error(`Failed to publish multiplayer session ${session.id}: ${error}`);
        }
    }
    static RemoveAfterDelay(sessionId) {
        const timer = setTimeout(() => {
            const session = this.sessions.get(sessionId);
            if (!session)
                return;
            this.sessions.delete(sessionId);
            try {
                this.updates.emit("removed", session, true);
            }
            catch (error) {
                log_1.logger.error(`Failed to publish multiplayer session removal ${session.id}: ${error}`);
            }
        }, 10 * 60_000);
        timer.unref();
    }
}
exports.MultiplayerSession = MultiplayerSession;
exports.Strings = {
    [Language_1.Language.English]: {
        playersBusy: "One of the players is already starting another action.",
        invalidBet: "The bet must be a whole amount of at least Cr$ 5,000.",
        alreadyInRoulette: "You are already in a Russian Roulette room.",
        roomBusy: "This room is receiving another entry. Try again.",
        roomUnavailable: "This room is no longer available.",
        alreadyInRoom: "You are already in this room.",
        roomFull: "This room is full.",
        roomStartFailed: "This room could not be started.",
        joined: "You joined the room.",
        leftRoom: "You left the room.",
        cannotLeave: "You cannot leave this room.",
        notInGang: "You are not in a gang.",
        gangBusy: "A player or the gang is already starting another action.",
        gangActionActive: "Your gang already has a group action in progress.",
        gangCooldown: (time) => `Your gang can rob again in ${time}.`,
        cannotStartInvestmentRobbery: "The investment robbery could not be started.",
        getawayCarsHaveNoLobby: "Buying the getaway cars does not open a room.",
        cannotStartHeist: "You cannot start the heist right now.",
        cannotBuyGetawayCars: "You cannot buy the getaway cars right now.",
        gangWithoutMoney: "The gang does not have enough money.",
        getawayCarsBought: "Getaway cars bought.",
        noLobbyToJoin: "This action has no room to join.",
        roomUpdating: "The room is being updated. Try again.",
        cannotAbort: "This room can no longer be cancelled.",
        onlyOwnerCanAbort: "Only the creator can cancel the room.",
        alreadyRunning: "The room is already in progress.",
        roomAborted: "The room was cancelled.",
        joinClosed: "The joining period has ended.",
        cannotJoinRobbery: "You cannot join this robbery.",
        cannotJoinHeist: "You cannot join this heist.",
        actionUnavailable: "This action is no longer available.",
        cannotRespond: "You cannot respond to this action.",
        alreadyResponded: "This action was already answered or finished.",
        invalidResponse: "Invalid response.",
        mustBeIdleToDefend: "You must be idle to defend the investment.",
        defending: "You are defending your investment.",
        responseRecorded: "Response recorded.",
        actionInterrupted: "The action was interrupted.",
        playerNotFound: "Player not found.",
    },
    [Language_1.Language.Portuguese]: {
        playersBusy: "Um dos jogadores já está iniciando outra ação.",
        invalidBet: "A aposta deve ser um valor inteiro de pelo menos Cr$ 5.000.",
        alreadyInRoulette: "Você já está em uma sala de Roleta Russa.",
        roomBusy: "Esta sala está recebendo outra entrada. Tente novamente.",
        roomUnavailable: "Esta sala não está mais disponível.",
        alreadyInRoom: "Você já está nesta sala.",
        roomFull: "Esta sala está cheia.",
        roomStartFailed: "Não foi possível iniciar esta sala.",
        joined: "Você entrou na sala.",
        leftRoom: "Você saiu da sala.",
        cannotLeave: "Você não pode sair desta sala.",
        notInGang: "Você não está em uma gangue.",
        gangBusy: "Um dos jogadores ou a gangue já está iniciando outra ação.",
        gangActionActive: "Sua gangue já tem uma ação de grupo em andamento.",
        gangCooldown: (time) => `Sua gangue poderá roubar novamente em ${time}.`,
        cannotStartInvestmentRobbery: "Não foi possível iniciar o roubo do investimento.",
        getawayCarsHaveNoLobby: "A compra dos carros de fuga não abre uma sala.",
        cannotStartHeist: "Você não pode iniciar o golpe no momento.",
        cannotBuyGetawayCars: "Você não pode comprar os carros de fuga no momento.",
        gangWithoutMoney: "A gangue não tem dinheiro suficiente.",
        getawayCarsBought: "Carros de fuga comprados.",
        noLobbyToJoin: "Esta ação não tem uma sala para entrar.",
        roomUpdating: "A sala está sendo atualizada. Tente novamente.",
        cannotAbort: "Esta sala não pode mais ser cancelada.",
        onlyOwnerCanAbort: "Somente quem iniciou pode cancelar a sala.",
        alreadyRunning: "A sala já está em andamento.",
        roomAborted: "A sala foi cancelada.",
        joinClosed: "O período de entrada terminou.",
        cannotJoinRobbery: "Você não pode participar deste roubo.",
        cannotJoinHeist: "Você não pode participar deste golpe.",
        actionUnavailable: "Esta ação não está mais disponível.",
        cannotRespond: "Você não pode responder a esta ação.",
        alreadyResponded: "Esta ação já foi respondida ou finalizada.",
        invalidResponse: "Resposta inválida.",
        mustBeIdleToDefend: "Você precisa estar vadiando para defender o investimento.",
        defending: "Você está defendendo seu investimento.",
        responseRecorded: "Resposta registrada.",
        actionInterrupted: "A ação foi interrompida.",
        playerNotFound: "Jogador não encontrado.",
    },
    [Language_1.Language.Spanish]: {
        playersBusy: "Uno de los jugadores ya está iniciando otra acción.",
        invalidBet: "La apuesta debe ser un valor entero de al menos Cr$ 5.000.",
        alreadyInRoulette: "Ya estás en una sala de Ruleta Rusa.",
        roomBusy: "Esta sala está recibiendo otra entrada. Inténtalo de nuevo.",
        roomUnavailable: "Esta sala ya no está disponible.",
        alreadyInRoom: "Ya estás en esta sala.",
        roomFull: "Esta sala está llena.",
        roomStartFailed: "No fue posible iniciar esta sala.",
        joined: "Entraste en la sala.",
        leftRoom: "Saliste de la sala.",
        cannotLeave: "No puedes salir de esta sala.",
        notInGang: "No estás en una pandilla.",
        gangBusy: "Un jugador o la pandilla ya está iniciando otra acción.",
        gangActionActive: "Tu pandilla ya tiene una acción de grupo en curso.",
        gangCooldown: (time) => `Tu pandilla podrá robar de nuevo en ${time}.`,
        cannotStartInvestmentRobbery: "No fue posible iniciar el robo de la inversión.",
        getawayCarsHaveNoLobby: "La compra de los autos de escape no abre una sala.",
        cannotStartHeist: "No puedes iniciar el golpe en este momento.",
        cannotBuyGetawayCars: "No puedes comprar los autos de escape en este momento.",
        gangWithoutMoney: "La pandilla no tiene suficiente dinero.",
        getawayCarsBought: "Autos de escape comprados.",
        noLobbyToJoin: "Esta acción no tiene una sala para entrar.",
        roomUpdating: "La sala se está actualizando. Inténtalo de nuevo.",
        cannotAbort: "Esta sala ya no se puede cancelar.",
        onlyOwnerCanAbort: "Solo quien la creó puede cancelar la sala.",
        alreadyRunning: "La sala ya está en curso.",
        roomAborted: "La sala fue cancelada.",
        joinClosed: "El período de entrada terminó.",
        cannotJoinRobbery: "No puedes participar en este robo.",
        cannotJoinHeist: "No puedes participar en este golpe.",
        actionUnavailable: "Esta acción ya no está disponible.",
        cannotRespond: "No puedes responder a esta acción.",
        alreadyResponded: "Esta acción ya fue respondida o finalizada.",
        invalidResponse: "Respuesta inválida.",
        mustBeIdleToDefend: "Debes estar vagueando para defender la inversión.",
        defending: "Estás defendiendo tu inversión.",
        responseRecorded: "Respuesta registrada.",
        actionInterrupted: "La acción fue interrumpida.",
        playerNotFound: "Jugador no encontrado.",
    },
};
const PushStrings = {
    [Language_1.Language.English]: {
        beatUpTitle: "You are being beaten up",
        userRobberyTitle: "You are being robbed",
        investmentRobberyTitle: "Your investment is under attack",
        investmentResultTitle: "Investment robbery finished",
        beatUp: attacker => `${attacker} is trying to beat you up. Choose your response.`,
        userRobbery: attacker => `${attacker} is trying to rob you. Choose your response.`,
        investmentRobbery: (gang, investment) => `${gang} is attacking your ${investment} investment. Defend it now.`,
        beatUpResult: (attacker, success) => success ? `${attacker} beat you up. You are hospitalized.` : `You beat up ${attacker}. They are hospitalized.`,
        userRobberyResult: (attacker, success, amount, hospitalized) => success ? `${attacker} robbed you of ${amount}.${hospitalized ? " You are hospitalized." : ""}` : `${attacker} tried to rob you, but was caught by the police.`,
        investmentResult: (success, amount, remaining) => success ? `Your investment was robbed of ${amount}. Remaining yield: ${remaining}.` : "The gang was caught; your investment was defended.",
        responses: {
            fight: "Fight",
            run: "Run",
            nothing: "Do nothing",
            react: "React",
            police: "Call police",
            defend: "Defend investment",
        },
    },
    [Language_1.Language.Portuguese]: {
        beatUpTitle: "Você está sendo espancado",
        userRobberyTitle: "Você está sendo roubado",
        investmentRobberyTitle: "Seu investimento está sob ataque",
        investmentResultTitle: "Roubo de investimento finalizado",
        beatUp: attacker => `${attacker} está tentando espancar você. Escolha sua reação.`,
        userRobbery: attacker => `${attacker} está tentando roubar você. Escolha sua reação.`,
        investmentRobbery: (gang, investment) => `A gangue ${gang} está atacando seu investimento ${investment}. Defenda-o agora.`,
        beatUpResult: (attacker, success) => success ? `${attacker} espancou você. Você está hospitalizado.` : `Você espancou ${attacker}. Ele está hospitalizado.`,
        userRobberyResult: (attacker, success, amount, hospitalized) => success ? `${attacker} roubou ${amount} de você.${hospitalized ? " Você está hospitalizado." : ""}` : `${attacker} tentou roubar você, mas foi capturado pela polícia.`,
        investmentResult: (success, amount, remaining) => success ? `Seu investimento foi roubado em ${amount}. Rendimento restante: ${remaining}.` : "A gangue foi capturada; seu investimento foi defendido.",
        responses: {
            fight: "Lutar",
            run: "Correr",
            nothing: "Não fazer nada",
            react: "Reagir",
            police: "Chamar a polícia",
            defend: "Defender investimento",
        },
    },
    [Language_1.Language.Spanish]: {
        beatUpTitle: "Te están golpeando",
        userRobberyTitle: "Te están robando",
        investmentRobberyTitle: "Atacan tu inversión",
        investmentResultTitle: "Robo de inversión finalizado",
        beatUp: attacker => `${attacker} está intentando golpearte. Elige cómo responder.`,
        userRobbery: attacker => `${attacker} está intentando robarte. Elige cómo responder.`,
        investmentRobbery: (gang, investment) => `${gang} está atacando tu inversión ${investment}. Defiéndela ahora.`,
        beatUpResult: (attacker, success) => success ? `${attacker} te golpeó. Estás hospitalizado.` : `Golpeaste a ${attacker}. Está hospitalizado.`,
        userRobberyResult: (attacker, success, amount, hospitalized) => success ? `${attacker} te robó ${amount}.${hospitalized ? " Estás hospitalizado." : ""}` : `${attacker} intentó robarte, pero la policía lo atrapó.`,
        investmentResult: (success, amount, remaining) => success ? `Robaron ${amount} de tu inversión. Rendimiento restante: ${remaining}.` : "La cuadrilla fue atrapada; defendiste tu inversión.",
        responses: {
            fight: "Luchar",
            run: "Correr",
            nothing: "No hacer nada",
            react: "Reaccionar",
            police: "Llamar a la policía",
            defend: "Defender inversión",
        },
    },
};
//# sourceMappingURL=MultiplayerSession.js.map