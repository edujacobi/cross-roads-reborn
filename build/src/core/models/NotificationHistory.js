"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationHistory = exports.GANG_INVITE_DURATION_MS = void 0;
const NotificationHistoryRepository_1 = require("#core/repositories/NotificationHistoryRepository");
const log_1 = require("#shared/log");
const WebPush_1 = require("./WebPush");
const Notifications_1 = require("#core/types/Notifications");
const retentionMs = 30 * 24 * 60 * 60_000;
exports.GANG_INVITE_DURATION_MS = 3 * 60_000;
let cleanupTimer;
function parseGangInvite(entry) {
    const match = /^gang-invite:(\d+):([^:]+):(\d+)$/.exec(entry.sourceEventKey ?? "");
    if (!match)
        return null;
    const gangId = Number(match[1]);
    if (!Number.isSafeInteger(gangId) || gangId < 1)
        return null;
    return { id: entry.id, gangId, inviterUserId: match[2], createdAt: entry.createdAt };
}
class NotificationHistory {
    static async Record(userId, portugueseBody, sourceEventKey, type = Notifications_1.NotificationType.Other) {
        try {
            const body = WebPush_1.WebPush.ToPlainText(portugueseBody);
            if (!userId || !body)
                throw new TypeError("Notification history requires a user and non-empty content.");
            if (!(0, Notifications_1.isNotificationType)(type))
                throw new TypeError("Invalid notification history type.");
            return await NotificationHistoryRepository_1.NotificationHistoryRepository.Create(userId, body, new Date(), sourceEventKey, type);
        }
        catch (error) {
            log_1.logger.error({ err: error, userId }, "Failed to save notification history; external delivery will still be attempted.");
            return false;
        }
    }
    static async GetPendingGangInvites(userId) {
        const since = new Date(Date.now() - exports.GANG_INVITE_DURATION_MS);
        const entries = await NotificationHistoryRepository_1.NotificationHistoryRepository.FindPendingGangInvites(userId, since);
        return entries.flatMap(entry => {
            const invite = parseGangInvite(entry);
            return invite ? [invite] : [];
        });
    }
    static async ResolveGangInvite(userId, idOrEventKey) {
        const since = new Date(Date.now() - exports.GANG_INVITE_DURATION_MS);
        const entry = await NotificationHistoryRepository_1.NotificationHistoryRepository.ResolveGangInvite(userId, idOrEventKey, since, new Date());
        return entry ? parseGangInvite(entry) : null;
    }
    static async GetPage(userId, limit, offset, type) {
        if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isSafeInteger(offset) || offset < 0) {
            throw new RangeError("Invalid notification history pagination.");
        }
        if (type !== undefined && !(0, Notifications_1.isNotificationType)(type))
            throw new TypeError("Invalid notification history type.");
        const since = new Date(Date.now() - retentionMs);
        const [page, unreadCount] = await Promise.all([
            NotificationHistoryRepository_1.NotificationHistoryRepository.FindPage(userId, since, limit, offset, type),
            NotificationHistoryRepository_1.NotificationHistoryRepository.CountUnread(userId, since),
        ]);
        return {
            entries: page.rows.map(entry => ({
                id: entry.id,
                body: entry.body,
                type: entry.type,
                createdAt: entry.createdAt,
                readAt: entry.readAt,
            })),
            total: page.count,
            unreadCount,
        };
    }
    static async UnreadCount(userId) {
        return await NotificationHistoryRepository_1.NotificationHistoryRepository.CountUnread(userId, new Date(Date.now() - retentionMs));
    }
    static async MarkRead(userId, id) {
        const now = new Date();
        return await NotificationHistoryRepository_1.NotificationHistoryRepository.MarkRead(userId, id, new Date(now.getTime() - retentionMs), now);
    }
    static async MarkAllRead(userId) {
        const now = new Date();
        await NotificationHistoryRepository_1.NotificationHistoryRepository.MarkAllRead(userId, new Date(now.getTime() - retentionMs), now);
    }
    static async Prune() {
        await NotificationHistoryRepository_1.NotificationHistoryRepository.DeleteExpired(new Date(Date.now() - retentionMs));
    }
    static async Initialize() {
        await NotificationHistory.Prune();
        if (cleanupTimer)
            return;
        cleanupTimer = setInterval(() => {
            void NotificationHistory.Prune().catch(error => {
                log_1.logger.error({ err: error }, "Failed to prune expired notification history.");
            });
        }, 60 * 60_000);
        cleanupTimer.unref();
    }
    static Stop() {
        clearInterval(cleanupTimer);
        cleanupTimer = undefined;
    }
}
exports.NotificationHistory = NotificationHistory;
//# sourceMappingURL=NotificationHistory.js.map