import type { NotificationType } from "./Notifications";
export interface NotificationHistoryEntry {
    id: number;
    body: string;
    type: NotificationType;
    createdAt: Date;
    readAt: Date | null;
}
export interface NotificationHistoryPage {
    entries: NotificationHistoryEntry[];
    total: number;
    unreadCount: number;
}
