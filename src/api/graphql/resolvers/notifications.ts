import { GraphQLError } from "graphql";
import { NotificationHistory } from "#core/models/NotificationHistory";
import type { GraphQLContext } from "#api/types";
import { assertAuthenticated } from "./helpers";
import { isNotificationType } from "#core/types/Notifications";

export const notificationResolvers = {
	Query: {
		myNotifications: async (_: unknown, args: { limit?: number | null; offset?: number | null; type?: number | null }, context: GraphQLContext) => {
			const { userId } = assertAuthenticated(context);
			const limit = args.limit ?? 25;
			const offset = args.offset ?? 0;
			if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isSafeInteger(offset) || offset < 0) {
				throw new GraphQLError("Paginação de notificações inválida.", { extensions: { code: "BAD_USER_INPUT" } });
			}
			const type = args.type ?? undefined;
			if (type !== undefined && !isNotificationType(type)) {
				throw new GraphQLError("Tipo de notificação inválido.", { extensions: { code: "BAD_USER_INPUT" } });
			}
			const page = await NotificationHistory.GetPage(userId, limit, offset, type);
			return {
				...page,
				entries: page.entries.map(entry => ({
					...entry,
					createdAt: entry.createdAt.toISOString(),
					readAt: entry.readAt?.toISOString() ?? null,
				})),
			};
		},
		notificationUnreadCount: async (_: unknown, __: unknown, context: GraphQLContext) => {
			const { userId } = assertAuthenticated(context);
			return await NotificationHistory.UnreadCount(userId);
		},
	},
	Mutation: {
		markNotificationRead: async (_: unknown, { id }: { id: string }, context: GraphQLContext) => {
			const { userId } = assertAuthenticated(context);
			if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
				throw new GraphQLError("Identificador de notificação inválido.", { extensions: { code: "BAD_USER_INPUT" } });
			}
			const success = await NotificationHistory.MarkRead(userId, Number(id));
			return { success, unreadCount: await NotificationHistory.UnreadCount(userId) };
		},
		markAllNotificationsRead: async (_: unknown, __: unknown, context: GraphQLContext) => {
			const { userId } = assertAuthenticated(context);
			await NotificationHistory.MarkAllRead(userId);
			return { success: true, unreadCount: await NotificationHistory.UnreadCount(userId) };
		},
	},
};
