"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const graphql_1 = require("graphql");
vitest_1.vi.mock("#core/database/Database", async () => {
    const { Sequelize } = await import("sequelize");
    return { sequelize: new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false }) };
});
const Database_1 = require("#core/database/Database");
const NotificationHistories_1 = require("#core/database/NotificationHistories");
const NotificationHistory_1 = require("#core/models/NotificationHistory");
const notifications_1 = require("#api/graphql/resolvers/notifications");
const schema_1 = require("#api/graphql/schema");
const resolvers_1 = require("#api/graphql/resolvers");
const Notifications_1 = require("#core/types/Notifications");
const context = {
    user: { userId: "player", username: "Player", avatar: null, role: "PLAYER", situationId: 0 },
};
const schema = (0, graphql_1.buildSchema)(schema_1.typeDefs);
for (const name of Object.keys(notifications_1.notificationResolvers.Query)) {
    schema.getQueryType().getFields()[name].resolve = resolvers_1.resolvers.Query[name];
}
for (const name of Object.keys(notifications_1.notificationResolvers.Mutation)) {
    schema.getMutationType().getFields()[name].resolve = resolvers_1.resolvers.Mutation[name];
}
(0, vitest_1.beforeAll)(async () => {
    await NotificationHistories_1.NotificationHistories.sync();
});
(0, vitest_1.beforeEach)(async () => {
    await NotificationHistories_1.NotificationHistories.destroy({ where: {} });
});
(0, vitest_1.afterEach)(() => vitest_1.vi.restoreAllMocks());
(0, vitest_1.afterAll)(async () => await Database_1.sequelize.close());
(0, vitest_1.describe)("Private notification GraphQL API", () => {
    (0, vitest_1.it)("rejects anonymous access to every query and mutation", async () => {
        const anonymous = { user: null };
        await (0, vitest_1.expect)(notifications_1.notificationResolvers.Query.myNotifications(null, {}, anonymous)).rejects.toThrow("Autenticação");
        await (0, vitest_1.expect)(notifications_1.notificationResolvers.Query.notificationUnreadCount(null, {}, anonymous)).rejects.toThrow("Autenticação");
        await (0, vitest_1.expect)(notifications_1.notificationResolvers.Mutation.markNotificationRead(null, { id: "1" }, anonymous)).rejects.toThrow("Autenticação");
        await (0, vitest_1.expect)(notifications_1.notificationResolvers.Mutation.markAllNotificationsRead(null, {}, anonymous)).rejects.toThrow("Autenticação");
    });
    (0, vitest_1.it)("exposes only the owner's paginated snapshots with ISO dates", async () => {
        await NotificationHistory_1.NotificationHistory.Record("player", "Minha notificação");
        await NotificationHistory_1.NotificationHistory.Record("another", "Segredo");
        const response = await (0, graphql_1.graphql)({
            schema,
            source: `{ myNotifications { entries { id body createdAt readAt } total unreadCount } notificationUnreadCount }`,
            contextValue: context,
        });
        (0, vitest_1.expect)(response.errors).toBeUndefined();
        (0, vitest_1.expect)(response.data).toMatchObject({
            myNotifications: {
                entries: [{ body: "Minha notificação", createdAt: vitest_1.expect.stringMatching(/Z$/), readAt: null }],
                total: 1,
                unreadCount: 1,
            },
            notificationUnreadCount: 1,
        });
    });
    (0, vitest_1.it)("does not mutate another player's notification and supports explicit read controls", async () => {
        await NotificationHistory_1.NotificationHistory.Record("another", "Segredo");
        await NotificationHistory_1.NotificationHistory.Record("player", "Minha");
        const other = await NotificationHistory_1.NotificationHistory.GetPage("another", 25, 0);
        await (0, vitest_1.expect)(notifications_1.notificationResolvers.Mutation.markNotificationRead(null, { id: String(other.entries[0].id) }, context))
            .resolves.toEqual({ success: false, unreadCount: 1 });
        const mine = await NotificationHistory_1.NotificationHistory.GetPage("player", 25, 0);
        const mark = await (0, graphql_1.graphql)({
            schema,
            source: `mutation($id: ID!) { markNotificationRead(id: $id) { success unreadCount } }`,
            variableValues: { id: String(mine.entries[0].id) },
            contextValue: context,
        });
        (0, vitest_1.expect)(mark.errors).toBeUndefined();
        (0, vitest_1.expect)(mark.data).toMatchObject({ markNotificationRead: { success: true, unreadCount: 0 } });
        await NotificationHistory_1.NotificationHistory.Record("player", "Mais uma");
        await (0, vitest_1.expect)(notifications_1.notificationResolvers.Mutation.markAllNotificationsRead(null, {}, context))
            .resolves.toEqual({ success: true, unreadCount: 0 });
        (0, vitest_1.expect)(await NotificationHistory_1.NotificationHistory.UnreadCount("another")).toBe(1);
    });
    (0, vitest_1.it)("accepts a NotificationType filter, including zero, and validates unknown types", async () => {
        await NotificationHistory_1.NotificationHistory.Record("player", "Trabalho", undefined, Notifications_1.NotificationType.Job);
        await NotificationHistory_1.NotificationHistory.Record("player", "Sem categoria");
        await NotificationHistory_1.NotificationHistory.Record("another", "Privada", undefined, Notifications_1.NotificationType.Job);
        const source = `query($type: Int) { myNotifications(type: $type) { entries { body type } total unreadCount } }`;
        for (const [type, body] of [[Notifications_1.NotificationType.Job, "Trabalho"], [Notifications_1.NotificationType.Other, "Sem categoria"]]) {
            const response = await (0, graphql_1.graphql)({ schema, source, variableValues: { type }, contextValue: context });
            (0, vitest_1.expect)(response.errors).toBeUndefined();
            (0, vitest_1.expect)(response.data).toMatchObject({
                myNotifications: { total: 1, unreadCount: 2, entries: [{ body, type }] },
            });
        }
        for (const type of [-1, 999, 1.5]) {
            await (0, vitest_1.expect)(notifications_1.notificationResolvers.Query.myNotifications(null, { type }, context)).rejects.toThrow("Tipo");
        }
        await (0, vitest_1.expect)(notifications_1.notificationResolvers.Query.myNotifications(null, { type: null }, context)).resolves.toMatchObject({ total: 2 });
    });
    (0, vitest_1.it)("validates pagination and identifiers instead of silently coercing input", async () => {
        for (const args of [{ limit: 0 }, { limit: 101 }, { offset: -1 }, { offset: 0.5 }]) {
            await (0, vitest_1.expect)(notifications_1.notificationResolvers.Query.myNotifications(null, args, context)).rejects.toThrow("Paginação");
        }
        for (const id of ["1.5", "-1", "abc", "0", "9007199254740992"]) {
            await (0, vitest_1.expect)(notifications_1.notificationResolvers.Mutation.markNotificationRead(null, { id }, context)).rejects.toThrow("Identificador");
        }
    });
});
//# sourceMappingURL=NotificationHistoryApi.test.js.map