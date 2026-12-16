import { NotificationHistories } from "#core/database/NotificationHistories";
import { NotificationType } from "#core/types/Notifications";
export declare class NotificationHistoryRepository {
    static Create(userId: string, body: string, createdAt: Date, sourceEventKey?: string, type?: NotificationType): Promise<boolean>;
    static FindPendingGangInvites(userId: string, since: Date): Promise<NotificationHistories[]>;
    static ResolveGangInvite(userId: string, idOrEventKey: number | string, since: Date, resolvedAt: Date): Promise<NotificationHistories | null>;
    static FindPage(userId: string, since: Date, limit: number, offset: number, type?: NotificationType): Promise<{
        rows: NotificationHistories[];
        count: number;
    }>;
    static CountUnread(userId: string, since: Date): Promise<number>;
    static MarkRead(userId: string, id: number, since: Date, readAt: Date): Promise<boolean>;
    static MarkAllRead(userId: string, since: Date, readAt: Date): Promise<void>;
    static DeleteExpired(before: Date): Promise<void>;
}
