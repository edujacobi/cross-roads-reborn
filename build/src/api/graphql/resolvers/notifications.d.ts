import type { GraphQLContext } from "#api/types";
export declare const notificationResolvers: {
    Query: {
        myNotifications: (_: unknown, args: {
            limit?: number | null;
            offset?: number | null;
            type?: number | null;
        }, context: GraphQLContext) => Promise<{
            total: number;
            unreadCount: number;
            entries: {
                id: number;
                body: string;
                type: import("#core/types/Notifications").NotificationType;
                createdAt: string;
                readAt: string | null;
            }[];
        }>;
        notificationUnreadCount: (_: unknown, __: unknown, context: GraphQLContext) => Promise<number>;
    };
    Mutation: {
        markNotificationRead: (_: unknown, { id }: {
            id: string;
        }, context: GraphQLContext) => Promise<{
            success: boolean;
            unreadCount: number;
        }>;
        markAllNotificationsRead: (_: unknown, __: unknown, context: GraphQLContext) => Promise<{
            success: boolean;
            unreadCount: number;
        }>;
    };
};
