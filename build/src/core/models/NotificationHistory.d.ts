import type { NotificationHistoryPage } from "#core/types/NotificationHistory";
import { NotificationType } from "#core/types/Notifications";
export declare const GANG_INVITE_DURATION_MS: number;
export interface PendingGangInvite {
    id: number;
    gangId: number;
    inviterUserId: string;
    createdAt: Date;
}
export declare class NotificationHistory {
    static Record(userId: string, portugueseBody: string, sourceEventKey?: string, type?: NotificationType): Promise<boolean>;
    static GetPendingGangInvites(userId: string): Promise<PendingGangInvite[]>;
    static ResolveGangInvite(userId: string, idOrEventKey: number | string): Promise<PendingGangInvite | null>;
    static GetPage(userId: string, limit: number, offset: number, type?: NotificationType): Promise<NotificationHistoryPage>;
    static UnreadCount(userId: string): Promise<number>;
    static MarkRead(userId: string, id: number): Promise<boolean>;
    static MarkAllRead(userId: string): Promise<void>;
    static Prune(): Promise<void>;
    static Initialize(): Promise<void>;
    static Stop(): void;
}
