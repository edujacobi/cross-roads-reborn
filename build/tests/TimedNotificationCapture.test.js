"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const Notification_1 = require("#core/models/Notification");
const NotificationRepository_1 = require("#core/repositories/NotificationRepository");
const Language_1 = require("#core/models/Language");
const User_1 = require("#core/models/User");
const Jobs_1 = require("#core/types/Jobs");
const { record, push, send } = vitest_1.vi.hoisted(() => ({ record: vitest_1.vi.fn(), push: vitest_1.vi.fn(), send: vitest_1.vi.fn() }));
vitest_1.vi.mock("#core/models/NotificationHistory", () => ({ NotificationHistory: { Record: record } }));
vitest_1.vi.mock("#core/models/WebPush", () => ({ WebPush: { Send: push } }));
vitest_1.vi.mock("#bot/client", () => ({ getClient: () => ({ users: { fetch: async () => ({ send }) } }) }));
(0, vitest_1.afterEach)(() => {
    vitest_1.vi.restoreAllMocks();
    vitest_1.vi.clearAllMocks();
});
(0, vitest_1.describe)("timed notification capture", () => {
    (0, vitest_1.it)("captures a due job in Portuguese after completing it once, then deletes the timer", async () => {
        record.mockResolvedValue(undefined);
        push.mockResolvedValue(undefined);
        send.mockResolvedValue(undefined);
        const user = new User_1.User("worker", Language_1.Language.English);
        user.Job.Id = Jobs_1.JobId.UberDriver;
        user.Money = 500;
        vitest_1.vi.spyOn(User_1.User.prototype, "GetInfo").mockResolvedValue(user);
        const endJob = vitest_1.vi.spyOn(user, "EndJob").mockResolvedValue(undefined);
        const timer = Object.assign(new Notification_1.Notification(), { Id: 41, UserId: user.Id, Type: Notification_1.NotificationType.Job });
        vitest_1.vi.spyOn(Notification_1.Notification, "GetNextNotifications").mockResolvedValueOnce([timer]).mockResolvedValue([]);
        vitest_1.vi.spyOn(NotificationRepository_1.NotificationRepository, "MarkAsNotified").mockResolvedValue([1]);
        const remove = vitest_1.vi.spyOn(NotificationRepository_1.NotificationRepository, "DeleteById").mockResolvedValue(1);
        await Notification_1.Notification.SendTimedNotification();
        await Notification_1.Notification.SendTimedNotification();
        (0, vitest_1.expect)(endJob).toHaveBeenCalledOnce();
        (0, vitest_1.expect)(record).toHaveBeenCalledExactlyOnceWith("worker", vitest_1.expect.stringContaining("Motorista de Uber"), undefined, Notification_1.NotificationType.Job);
        (0, vitest_1.expect)(endJob.mock.invocationCallOrder[0]).toBeLessThan(record.mock.invocationCallOrder[0]);
        (0, vitest_1.expect)(remove).toHaveBeenCalledExactlyOnceWith(41);
    });
    (0, vitest_1.it)("does not capture an inapplicable job or gang timer", async () => {
        const user = new User_1.User("worker", Language_1.Language.English);
        vitest_1.vi.spyOn(User_1.User.prototype, "GetInfo").mockResolvedValue(user);
        vitest_1.vi.spyOn(Notification_1.Notification, "GetNextNotifications").mockResolvedValue([
            Object.assign(new Notification_1.Notification(), { Id: 42, UserId: user.Id, Type: Notification_1.NotificationType.Job }),
            Object.assign(new Notification_1.Notification(), { Id: 43, UserId: user.Id, Type: Notification_1.NotificationType.Gang }),
        ]);
        vitest_1.vi.spyOn(NotificationRepository_1.NotificationRepository, "MarkAsNotified").mockResolvedValue([2]);
        const remove = vitest_1.vi.spyOn(NotificationRepository_1.NotificationRepository, "DeleteById").mockResolvedValue(1);
        await Notification_1.Notification.SendTimedNotification();
        (0, vitest_1.expect)(record).not.toHaveBeenCalled();
        (0, vitest_1.expect)(remove).toHaveBeenCalledTimes(2);
    });
    vitest_1.it.each([
        ["InvestmentYield", Notification_1.NotificationType.InvestmentYield],
        ["InvestmentExpired", Notification_1.NotificationType.InvestmentExpired],
    ])("preserves the type of an immediate %s notification", async (method, type) => {
        record.mockResolvedValue(undefined);
        push.mockResolvedValue(undefined);
        send.mockResolvedValue(undefined);
        const user = new User_1.User("investor", Language_1.Language.English);
        await Notification_1.Notification[method](user, "House", "Casa", 100);
        (0, vitest_1.expect)(record).toHaveBeenCalledExactlyOnceWith("investor", vitest_1.expect.stringContaining("Casa"), undefined, type);
    });
    vitest_1.it.each([
        [3, Notification_1.NotificationType.Robbery],
        [9, Notification_1.NotificationType.BeatUp],
        [10, Notification_1.NotificationType.Casino],
        [11, Notification_1.NotificationType.Gang],
    ])("delivers legacy timer type %s under its broader category and removes the timer", async (storedType, type) => {
        const user = new User_1.User("player", Language_1.Language.English);
        user.GangId = 1;
        vitest_1.vi.spyOn(User_1.User.prototype, "GetInfo").mockResolvedValue(user);
        const timer = Object.assign(new Notification_1.Notification(), { Id: 41, UserId: user.Id, Type: storedType });
        vitest_1.vi.spyOn(Notification_1.Notification, "GetNextNotifications").mockResolvedValue([timer]);
        vitest_1.vi.spyOn(NotificationRepository_1.NotificationRepository, "MarkAsNotified").mockResolvedValue([1]);
        const remove = vitest_1.vi.spyOn(NotificationRepository_1.NotificationRepository, "DeleteById").mockResolvedValue(1);
        await Notification_1.Notification.SendTimedNotification();
        (0, vitest_1.expect)(record).toHaveBeenCalledExactlyOnceWith(user.Id, vitest_1.expect.any(String), undefined, type);
        (0, vitest_1.expect)(remove).toHaveBeenCalledExactlyOnceWith(timer.Id);
    });
});
//# sourceMappingURL=TimedNotificationCapture.test.js.map