"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationResolvers = void 0;
const graphql_1 = require("graphql");
const NotificationHistory_1 = require("#core/models/NotificationHistory");
const helpers_1 = require("./helpers");
const Notifications_1 = require("#core/types/Notifications");
exports.notificationResolvers = {
    Query: {
        myNotifications: async (_, args, context) => {
            const { userId } = (0, helpers_1.assertAuthenticated)(context);
            const limit = args.limit ?? 25;
            const offset = args.offset ?? 0;
            if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isSafeInteger(offset) || offset < 0) {
                throw new graphql_1.GraphQLError("Paginação de notificações inválida.", { extensions: { code: "BAD_USER_INPUT" } });
            }
            const type = args.type ?? undefined;
            if (type !== undefined && !(0, Notifications_1.isNotificationType)(type)) {
                throw new graphql_1.GraphQLError("Tipo de notificação inválido.", { extensions: { code: "BAD_USER_INPUT" } });
            }
            const page = await NotificationHistory_1.NotificationHistory.GetPage(userId, limit, offset, type);
            return {
                ...page,
                entries: page.entries.map(entry => ({
                    ...entry,
                    createdAt: entry.createdAt.toISOString(),
                    readAt: entry.readAt?.toISOString() ?? null,
                })),
            };
        },
        notificationUnreadCount: async (_, __, context) => {
            const { userId } = (0, helpers_1.assertAuthenticated)(context);
            return await NotificationHistory_1.NotificationHistory.UnreadCount(userId);
        },
    },
    Mutation: {
        markNotificationRead: async (_, { id }, context) => {
            const { userId } = (0, helpers_1.assertAuthenticated)(context);
            if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
                throw new graphql_1.GraphQLError("Identificador de notificação inválido.", { extensions: { code: "BAD_USER_INPUT" } });
            }
            const success = await NotificationHistory_1.NotificationHistory.MarkRead(userId, Number(id));
            return { success, unreadCount: await NotificationHistory_1.NotificationHistory.UnreadCount(userId) };
        },
        markAllNotificationsRead: async (_, __, context) => {
            const { userId } = (0, helpers_1.assertAuthenticated)(context);
            await NotificationHistory_1.NotificationHistory.MarkAllRead(userId);
            return { success: true, unreadCount: await NotificationHistory_1.NotificationHistory.UnreadCount(userId) };
        },
    },
};
//# sourceMappingURL=notifications.js.map