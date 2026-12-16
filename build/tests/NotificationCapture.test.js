"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const { record, push, fetchUser, send } = vitest_1.vi.hoisted(() => ({
    record: vitest_1.vi.fn(),
    push: vitest_1.vi.fn(),
    fetchUser: vitest_1.vi.fn(),
    send: vitest_1.vi.fn(),
}));
vitest_1.vi.mock("#core/models/NotificationHistory", () => ({ NotificationHistory: { Record: record } }));
vitest_1.vi.mock("#core/models/WebPush", () => ({ WebPush: { Send: push } }));
vitest_1.vi.mock("#bot/client", () => ({ getClient: () => ({ users: { fetch: fetchUser } }) }));
const discordInteractions_1 = require("#bot/utils/discordInteractions");
const Notifications_1 = require("#core/types/Notifications");
const Lottery_1 = require("#core/models/Lottery");
const Casino_1 = require("#core/models/Casino");
const User_1 = require("#core/models/User");
const Language_1 = require("#core/models/Language");
const LotteryRepository_1 = require("#core/repositories/LotteryRepository");
const LotteryDraws_1 = require("#core/database/LotteryDraws");
const LotteryTickets_1 = require("#core/database/LotteryTickets");
(0, vitest_1.beforeEach)(() => {
    vitest_1.vi.clearAllMocks();
    record.mockReset().mockResolvedValue(undefined);
    push.mockReset().mockResolvedValue(undefined);
    send.mockReset().mockResolvedValue({ id: "message" });
    fetchUser.mockReset().mockResolvedValue({ send });
});
(0, vitest_1.afterEach)(() => {
    vitest_1.vi.restoreAllMocks();
});
(0, vitest_1.describe)("private notification capture", () => {
    (0, vitest_1.it)("waits for the Portuguese snapshot before starting either delivery, even if the DM is blocked", async () => {
        let finishRecord;
        record.mockReturnValueOnce(new Promise(resolve => {
            finishRecord = resolve;
        }));
        send.mockRejectedValueOnce(new Error("DM blocked"));
        const result = (0, discordInteractions_1.sendPrivateMessage)("recipient", "English message", "Mensagem em português");
        (0, vitest_1.expect)(record).toHaveBeenCalledWith("recipient", "Mensagem em português", undefined, Notifications_1.NotificationType.Other);
        (0, vitest_1.expect)(push).not.toHaveBeenCalled();
        (0, vitest_1.expect)(fetchUser).not.toHaveBeenCalled();
        finishRecord();
        await (0, vitest_1.expect)(result).resolves.toBeUndefined();
        (0, vitest_1.expect)(push).toHaveBeenCalledWith("recipient", "English message");
        (0, vitest_1.expect)(send).toHaveBeenCalledOnce();
    });
    (0, vitest_1.it)("records complex summaries once and preserves the message needed by collectors", async () => {
        const options = { content: "English invitation" };
        const message = await (0, discordInteractions_1.sendComplexPrivateMessage)("recipient", options, "Convite em português");
        (0, vitest_1.expect)(record).toHaveBeenCalledExactlyOnceWith("recipient", "Convite em português", undefined, Notifications_1.NotificationType.Other);
        (0, vitest_1.expect)(record.mock.invocationCallOrder[0]).toBeLessThan(fetchUser.mock.invocationCallOrder[0]);
        (0, vitest_1.expect)(send).toHaveBeenCalledWith(options);
        (0, vitest_1.expect)(message).toEqual({ id: "message" });
        (0, vitest_1.expect)(push).not.toHaveBeenCalled();
    });
    vitest_1.it.each([Notifications_1.NotificationType.Gang, Notifications_1.NotificationType.Robbery])("preserves category %s on complex notifications", async (type) => {
        const message = await (0, discordInteractions_1.sendComplexPrivateMessage)("recipient", { content: "Message" }, "Mensagem", type);
        (0, vitest_1.expect)(record).toHaveBeenCalledExactlyOnceWith("recipient", "Mensagem", undefined, type);
        (0, vitest_1.expect)(message).toEqual({ id: "message" });
    });
    (0, vitest_1.it)("persists a source event key for actionable private invitations", async () => {
        const key = "gang-invite:2:inviter:12345";
        await (0, discordInteractions_1.sendComplexPrivateMessage)("recipient", { content: "Invite" }, "Convite", Notifications_1.NotificationType.Gang, key);
        (0, vitest_1.expect)(record).toHaveBeenCalledExactlyOnceWith("recipient", "Convite", key, Notifications_1.NotificationType.Gang);
    });
    (0, vitest_1.it)("captures lottery win and loss results in Casino without changing settlement", async () => {
        const winner = new User_1.User("winner", Language_1.Language.English);
        const loser = new User_1.User("loser", Language_1.Language.English);
        winner.Nickname = "Winner";
        const draw = LotteryDraws_1.LotteryDraws.build({ id: 1, drawTime: new Date(), totalAmount: 10_000, isFinished: false });
        const tickets = [winner, loser].map((user, index) => LotteryTickets_1.LotteryTickets.build({
            id: index + 1, userId: user.Id, drawId: draw.id, amount: 5_000,
        }));
        vitest_1.vi.spyOn(Math, "random").mockReturnValue(0);
        vitest_1.vi.spyOn(User_1.User.prototype, "GetInfo").mockImplementation(async function () {
            return this.Id === winner.Id ? winner : loser;
        });
        vitest_1.vi.spyOn(LotteryRepository_1.LotteryRepository, "FindDrawById").mockResolvedValue(draw);
        vitest_1.vi.spyOn(LotteryRepository_1.LotteryRepository, "FindAllTicketsForDraw").mockResolvedValue(tickets);
        vitest_1.vi.spyOn(LotteryRepository_1.LotteryRepository, "UpdateDraw").mockResolvedValue([1]);
        vitest_1.vi.spyOn(LotteryRepository_1.LotteryRepository, "UpdateTicket").mockResolvedValue([1]);
        vitest_1.vi.spyOn(Lottery_1.Lottery, "ScheduleNextDraw").mockResolvedValue(undefined);
        const payWinner = vitest_1.vi.spyOn(Casino_1.Casino, "FinishUserGameWithWin").mockResolvedValue(undefined);
        const settleLoser = vitest_1.vi.spyOn(Casino_1.Casino, "FinishUserGameWithLossNoSubtraction").mockResolvedValue(undefined);
        await Lottery_1.Lottery.RunDraw(draw.id);
        (0, vitest_1.expect)(payWinner).toHaveBeenCalledExactlyOnceWith(winner, 10_000, 5_000);
        (0, vitest_1.expect)(settleLoser).toHaveBeenCalledExactlyOnceWith(loser, 5_000);
        (0, vitest_1.expect)(record).toHaveBeenCalledTimes(2);
        (0, vitest_1.expect)(record).toHaveBeenCalledWith(winner.Id, vitest_1.expect.stringContaining("Você ganhou"), undefined, Notifications_1.NotificationType.Casino);
        (0, vitest_1.expect)(record).toHaveBeenCalledWith(loser.Id, vitest_1.expect.stringContaining("O sorteio acabou"), undefined, Notifications_1.NotificationType.Casino);
    });
    (0, vitest_1.it)("does not capture an absent recipient", async () => {
        await (0, vitest_1.expect)((0, discordInteractions_1.sendComplexPrivateMessage)(undefined, "message", "mensagem")).resolves.toBeUndefined();
        (0, vitest_1.expect)(record).not.toHaveBeenCalled();
        (0, vitest_1.expect)(fetchUser).not.toHaveBeenCalled();
    });
});
//# sourceMappingURL=NotificationCapture.test.js.map