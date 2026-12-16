"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
vitest_1.vi.mock("#core/database/Database", async () => {
    const { Sequelize } = await import("sequelize");
    return { sequelize: new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false }) };
});
const Database_1 = require("#core/database/Database");
const NotificationHistories_1 = require("#core/database/NotificationHistories");
const Notifications_1 = require("#core/database/Notifications");
const NotificationHistory_1 = require("#core/models/NotificationHistory");
const Notification_1 = require("#core/models/Notification");
const NotificationHistoryRepository_1 = require("#core/repositories/NotificationHistoryRepository");
const UserRepository_1 = require("#core/repositories/UserRepository");
const log_1 = require("#shared/log");
const now = new Date("2026-11-24T16:00:00.000Z");
const cutoff = new Date("2026-10-25T16:00:00.000Z");
(0, vitest_1.beforeAll)(async () => {
    await Database_1.sequelize.sync();
}, 20_000);
(0, vitest_1.beforeEach)(async () => {
    vitest_1.vi.useFakeTimers({ toFake: ["Date"] });
    vitest_1.vi.setSystemTime(now);
    await NotificationHistories_1.NotificationHistories.destroy({ where: {} });
    await Notifications_1.Notifications.destroy({ where: {} });
});
(0, vitest_1.afterEach)(() => {
    NotificationHistory_1.NotificationHistory.Stop();
    vitest_1.vi.useRealTimers();
    vitest_1.vi.restoreAllMocks();
});
(0, vitest_1.afterAll)(async () => {
    await Database_1.sequelize.close();
});
(0, vitest_1.describe)("Notification history persistence", () => {
    (0, vitest_1.it)("keeps one Portuguese text snapshot per source event, independently of timers", async () => {
        await NotificationHistory_1.NotificationHistory.Record("player", "# Resultados da corrida\n### O cavalo venceu\n**Você recebeu dinheiro!** <:coin:1234>", "reward:1");
        await NotificationHistory_1.NotificationHistory.Record("player", "Não deve substituir a mensagem original.", "reward:1");
        await NotificationHistory_1.NotificationHistory.Record("another", "Outra notificação.", "reward:1");
        const page = await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0);
        (0, vitest_1.expect)(page).toMatchObject({
            total: 1,
            unreadCount: 1,
            entries: [{ body: "Resultados da corrida\nO cavalo venceu\nVocê recebeu dinheiro!", createdAt: now, readAt: null }],
        });
        (0, vitest_1.expect)(await Notifications_1.Notifications.count()).toBe(0);
    });
    (0, vitest_1.it)("keeps gang invites pending until an owner resolves them, regardless of read status", async () => {
        await NotificationHistory_1.NotificationHistory.Record("player", "Convite", "gang-invite:2:inviter:12345", Notification_1.NotificationType.Gang);
        await NotificationHistory_1.NotificationHistory.Record("another", "Convite privado", "gang-invite:3:inviter:12346", Notification_1.NotificationType.Gang);
        const invite = (await NotificationHistory_1.NotificationHistory.GetPendingGangInvites("player"))[0];
        (0, vitest_1.expect)(invite).toMatchObject({ gangId: 2, inviterUserId: "inviter" });
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.MarkRead("player", invite.id)).toBe(true);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.GetPendingGangInvites("player")).toHaveLength(1);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.ResolveGangInvite("another", invite.id)).toBeNull();
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.ResolveGangInvite("player", invite.id)).toMatchObject({
            id: invite.id,
            gangId: 2,
            inviterUserId: "inviter",
        });
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.ResolveGangInvite("player", invite.id)).toBeNull();
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.GetPendingGangInvites("player")).toHaveLength(0);
    });
    (0, vitest_1.it)("does not return or resolve expired gang invites", async () => {
        await NotificationHistory_1.NotificationHistory.Record("player", "Convite", "gang-invite:2:inviter:12345", Notification_1.NotificationType.Gang);
        const invite = (await NotificationHistory_1.NotificationHistory.GetPendingGangInvites("player"))[0];
        vitest_1.vi.setSystemTime(now.getTime() + NotificationHistory_1.GANG_INVITE_DURATION_MS);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.GetPendingGangInvites("player")).toHaveLength(0);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.ResolveGangInvite("player", invite.id)).toBeNull();
    });
    (0, vitest_1.it)("paginates deterministically and scopes idempotent read updates to the owner", async () => {
        await NotificationHistory_1.NotificationHistory.Record("player", "Primeira");
        await NotificationHistory_1.NotificationHistory.Record("player", "Segunda");
        await NotificationHistory_1.NotificationHistory.Record("another", "Privada");
        const firstPage = await NotificationHistory_1.NotificationHistory.GetPage("player", 1, 0);
        const secondPage = await NotificationHistory_1.NotificationHistory.GetPage("player", 1, 1);
        (0, vitest_1.expect)(firstPage.entries[0].body).toBe("Segunda");
        (0, vitest_1.expect)(secondPage.entries[0].body).toBe("Primeira");
        (0, vitest_1.expect)(firstPage.total).toBe(2);
        const id = firstPage.entries[0].id;
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.MarkRead("another", id)).toBe(false);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.MarkRead("player", id)).toBe(true);
        vitest_1.vi.setSystemTime(now.getTime() + 1_000);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.MarkRead("player", id)).toBe(true);
        (0, vitest_1.expect)((await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0)).entries[0].readAt).toEqual(now);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.UnreadCount("player")).toBe(1);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.UnreadCount("another")).toBe(1);
    });
    (0, vitest_1.it)("filters before pagination without exposing other owners or changing global unread controls", async () => {
        await NotificationHistory_1.NotificationHistory.Record("player", "Diária 1", undefined, Notification_1.NotificationType.Daily);
        await NotificationHistory_1.NotificationHistory.Record("player", "Trabalho", undefined, Notification_1.NotificationType.Job);
        await NotificationHistory_1.NotificationHistory.Record("player", "Diária 2", undefined, Notification_1.NotificationType.Daily);
        await NotificationHistory_1.NotificationHistory.Record("player", "Sem categoria");
        await NotificationHistory_1.NotificationHistory.Record("another", "Diária privada", undefined, Notification_1.NotificationType.Daily);
        await NotificationHistories_1.NotificationHistories.create({
            userId: "player", body: "Diária expirada", type: Notification_1.NotificationType.Daily,
            createdAt: new Date(cutoff.getTime() - 1), sourceEventKey: null,
        });
        const page = await NotificationHistory_1.NotificationHistory.GetPage("player", 1, 1, Notification_1.NotificationType.Daily);
        (0, vitest_1.expect)(page).toMatchObject({
            total: 2, unreadCount: 4, entries: [{ body: "Diária 1", type: Notification_1.NotificationType.Daily }],
        });
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0, Notification_1.NotificationType.Other)).toMatchObject({
            total: 1, entries: [{ body: "Sem categoria", type: Notification_1.NotificationType.Other }],
        });
        (0, vitest_1.expect)((await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0, Notification_1.NotificationType.Hospital)).total).toBe(0);
        await NotificationHistory_1.NotificationHistory.MarkAllRead("player");
        (0, vitest_1.expect)((await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0, Notification_1.NotificationType.Daily)).unreadCount).toBe(0);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.UnreadCount("another")).toBe(1);
    });
    vitest_1.it.each([
        [3, Notification_1.NotificationType.Robbery],
        [9, Notification_1.NotificationType.BeatUp],
        [10, Notification_1.NotificationType.Casino],
        [11, Notification_1.NotificationType.Gang],
    ])("reads legacy category %s through its renamed filter without reclassifying Other", async (storedType, type) => {
        await NotificationHistories_1.NotificationHistories.create({
            userId: "player", body: "Histórico existente", type: storedType, createdAt: now,
        });
        await NotificationHistory_1.NotificationHistory.Record("player", "Corrida de cavalos sem categoria");
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0, type)).toMatchObject({
            total: 1, entries: [{ body: "Histórico existente", type }],
        });
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0, Notification_1.NotificationType.Other)).toMatchObject({
            total: 1, entries: [{ body: "Corrida de cavalos sem categoria", type: Notification_1.NotificationType.Other }],
        });
    });
    (0, vitest_1.it)("excludes expired entries before cleanup and never prunes pending timers", async () => {
        const expired = await NotificationHistories_1.NotificationHistories.create({
            userId: "player", body: "Expirada", createdAt: new Date(cutoff.getTime() - 1), sourceEventKey: null,
        });
        await NotificationHistories_1.NotificationHistories.create({
            userId: "player", body: "No limite", createdAt: cutoff, sourceEventKey: null,
        });
        const timer = await Notifications_1.Notifications.create({
            userId: "player", type: Notification_1.NotificationType.Daily, date: new Date(now.getTime() + 86_400_000),
        });
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0)).toMatchObject({ total: 1, unreadCount: 1 });
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.MarkRead("player", expired.id)).toBe(false);
        await NotificationHistory_1.NotificationHistory.Initialize();
        await NotificationHistory_1.NotificationHistory.Initialize();
        (0, vitest_1.expect)(await NotificationHistories_1.NotificationHistories.count()).toBe(1);
        (0, vitest_1.expect)(await Notifications_1.Notifications.findByPk(timer.id)).not.toBeNull();
    });
    (0, vitest_1.it)("marks only the owner's eligible existing entries, leaving new arrivals unread", async () => {
        await NotificationHistory_1.NotificationHistory.Record("player", "Existente");
        await NotificationHistory_1.NotificationHistory.Record("another", "Outra pessoa");
        await NotificationHistory_1.NotificationHistory.MarkAllRead("player");
        await NotificationHistory_1.NotificationHistory.Record("player", "Nova");
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.UnreadCount("player")).toBe(1);
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.UnreadCount("another")).toBe(1);
        const existingMax = NotificationHistories_1.NotificationHistories.max.bind(NotificationHistories_1.NotificationHistories);
        vitest_1.vi.spyOn(NotificationHistories_1.NotificationHistories, "max").mockImplementationOnce(async (...args) => {
            const maximum = await existingMax(...args);
            await NotificationHistory_1.NotificationHistory.Record("player", "Durante a operação");
            return maximum;
        });
        await NotificationHistory_1.NotificationHistory.MarkAllRead("player");
        const page = await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0);
        (0, vitest_1.expect)(page.unreadCount).toBe(1);
        (0, vitest_1.expect)(page.entries[0]).toMatchObject({ body: "Durante a operação", readAt: null });
    });
    (0, vitest_1.it)("logs a storage failure without rejecting notification delivery callers", async () => {
        const error = new Error("Database unavailable");
        vitest_1.vi.spyOn(NotificationHistoryRepository_1.NotificationHistoryRepository, "Create").mockRejectedValueOnce(error);
        const log = vitest_1.vi.spyOn(log_1.logger, "error").mockImplementation(() => undefined);
        await (0, vitest_1.expect)(NotificationHistory_1.NotificationHistory.Record("player", "Mensagem")).resolves.toBe(false);
        (0, vitest_1.expect)(log).toHaveBeenCalledWith(vitest_1.expect.objectContaining({ err: error, userId: "player" }), vitest_1.expect.stringContaining("external delivery will still be attempted"));
    });
    (0, vitest_1.it)("keeps history with swapped accounts and removes it when its owner is deleted", async () => {
        await Database_1.sequelize.query(`INSERT INTO "users" ("id", "nickname", "createdAt", "updatedAt")
			VALUES ('first', 'Primeiro', :now, :now), ('second', 'Segundo', :now, :now)`, { replacements: { now: now.toISOString() } });
        await NotificationHistory_1.NotificationHistory.Record("first", "Da primeira conta", "shared-key");
        await NotificationHistory_1.NotificationHistory.Record("second", "Da segunda conta", "shared-key");
        await UserRepository_1.UserRepository.SwapUsers("first", "second", "temporary");
        (0, vitest_1.expect)((await NotificationHistory_1.NotificationHistory.GetPage("first", 25, 0)).entries[0].body).toBe("Da segunda conta");
        (0, vitest_1.expect)((await NotificationHistory_1.NotificationHistory.GetPage("second", 25, 0)).entries[0].body).toBe("Da primeira conta");
        (0, vitest_1.expect)(await UserRepository_1.UserRepository.DeleteUser("second")).toBe(true);
        (0, vitest_1.expect)((await NotificationHistory_1.NotificationHistory.GetPage("second", 25, 0)).total).toBe(0);
        (0, vitest_1.expect)((await NotificationHistory_1.NotificationHistory.GetPage("first", 25, 0)).total).toBe(1);
    });
    vitest_1.it.each([[0, 0], [101, 0], [25, -1], [1.5, 0], [25, 0.5]])("rejects unbounded pagination (%s, %s)", async (limit, offset) => {
        await (0, vitest_1.expect)(NotificationHistory_1.NotificationHistory.GetPage("player", limit, offset)).rejects.toThrow(RangeError);
    });
});
//# sourceMappingURL=NotificationHistory.test.js.map