"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Chat = void 0;
const log_1 = require("#shared/log");
const AdminAuditLog_1 = require("#core/models/AdminAuditLog");
const AdminAuditLog_2 = require("#core/types/AdminAuditLog");
const ChatRepository_1 = require("#core/repositories/ChatRepository");
const CLEANUP_INTERVAL_MS = 60 * 60_000;
function toModerationMessage(message) {
    if (!message)
        return null;
    return {
        id: message.id,
        scope: message.scope,
        conversationKey: message.conversationKey,
        senderId: message.senderId,
        gangId: message.gangId,
        content: message.content,
    };
}
class Chat {
    static subscribers = new Map();
    static cleanupTimer = null;
    static async Initialize() {
        await this.CleanupExpiredMessages();
        if (this.cleanupTimer)
            clearInterval(this.cleanupTimer);
        this.cleanupTimer = setInterval(() => {
            this.CleanupExpiredMessages().catch(error => {
                log_1.logger.error({ error }, "Failed to clean up expired chat messages.");
            });
        }, CLEANUP_INTERVAL_MS);
        this.cleanupTimer.unref();
    }
    static async CleanupExpiredMessages() {
        const cutoff = new Date(Date.now() - ChatRepository_1.CHAT_MESSAGE_RETENTION_MS);
        const expiredCount = await ChatRepository_1.ChatRepository.CleanupExpiredMessages(cutoff);
        if (!expiredCount)
            return;
        await Promise.all(Array.from(this.subscribers, async ([subscriptionId, subscriber]) => {
            try {
                subscriber.sendEvent({ type: "messages-expired", cutoff: cutoff.toISOString() });
            }
            catch (error) {
                log_1.logger.warn({ error, subscriptionId: String(subscriptionId) }, "Failed to deliver chat expiry updates.");
            }
        }));
    }
    static Subscribe(userId, sendEvent) {
        const subscriptionId = Symbol(userId);
        this.subscribers.set(subscriptionId, { userId, sendEvent });
        return () => this.subscribers.delete(subscriptionId);
    }
    static async GetMessages(userId, scope, targetId, beforeId, limit) {
        return await ChatRepository_1.ChatRepository.GetMessages(userId, scope, targetId, beforeId, limit);
    }
    static async GetPrivateChats(userId) {
        return await ChatRepository_1.ChatRepository.GetPrivateChats(userId);
    }
    static async GetUnreadCount(userId) {
        return await ChatRepository_1.ChatRepository.GetUnreadCount(userId);
    }
    static async SendMessage(userId, scope, targetId, content, promote) {
        const result = await ChatRepository_1.ChatRepository.SendMessage(userId, scope, targetId, content, promote);
        if (result.status === "SENT")
            await this.Publish(result.message);
        return result;
    }
    static async MarkRead(userId, scope, targetId) {
        return await ChatRepository_1.ChatRepository.MarkRead(userId, scope, targetId);
    }
    static async ReportMessage(userId, messageId, reason) {
        return await ChatRepository_1.ChatRepository.CreateReport(userId, messageId, reason);
    }
    static async GetReportPage(limit, offset, status) {
        return await ChatRepository_1.ChatRepository.GetReportPage(limit, offset, status);
    }
    static async ResolveReport(reportId, actorId, status) {
        return await ChatRepository_1.ChatRepository.ResolveReport(reportId, actorId, status);
    }
    static async GetMessageForReport(userId, messageId) {
        return toModerationMessage(await ChatRepository_1.ChatRepository.GetMessageForReport(userId, messageId));
    }
    static async GetMessageForAdmin(messageId) {
        return toModerationMessage(await ChatRepository_1.ChatRepository.GetMessageForAdmin(messageId));
    }
    static async GetGlobalMessageForAdmin(messageId) {
        return toModerationMessage(await ChatRepository_1.ChatRepository.GetGlobalMessageForAdmin(messageId));
    }
    static async GetReport(reportId) {
        return await ChatRepository_1.ChatRepository.GetReport(reportId);
    }
    static async DeleteMessage(messageId, actorId, audit) {
        const message = audit
            ? await AdminAuditLog_1.AdminAuditLog.RecordWithOperation({ userId: audit.adminId }, AdminAuditLog_2.AdminAuditActionId.ChatMessageDelete, { userId: audit.targetUserId }, { messageId, scope: audit.scope }, { deleted: true }, audit.requestInfo, transaction => ChatRepository_1.ChatRepository.DeleteMessage(messageId, actorId, transaction), deletedMessage => deletedMessage !== null)
            : await ChatRepository_1.ChatRepository.DeleteMessage(messageId, actorId);
        if (message) {
            await this.PublishDeleted(message);
        }
        return toModerationMessage(message);
    }
    static async PostOfficialGangMessage(gangId, senderId, content) {
        const message = await ChatRepository_1.ChatRepository.PostOfficialGangMessage(gangId, senderId, content);
        await this.Publish(message);
        return message;
    }
    static async Publish(message) {
        await Promise.all(Array.from(this.subscribers, async ([subscriptionId, subscriber]) => {
            try {
                if (!(await ChatRepository_1.ChatRepository.CanReceiveMessage(subscriber.userId, message)))
                    return;
                const visibility = await ChatRepository_1.ChatRepository.GetMessageVisibility(subscriber.userId, message);
                subscriber.sendEvent({ type: "message", message: { ...message, ...visibility } });
            }
            catch (error) {
                log_1.logger.warn({ error, subscriptionId: String(subscriptionId) }, "Failed to deliver a chat message to a subscriber.");
            }
        }));
    }
    static async PublishDeleted(message) {
        await Promise.all(Array.from(this.subscribers, async ([subscriptionId, subscriber]) => {
            try {
                if (!(await ChatRepository_1.ChatRepository.CanReceiveMessage(subscriber.userId, message)))
                    return;
                subscriber.sendEvent({
                    type: "message-deleted",
                    messageId: message.id,
                    conversationKey: message.conversationKey,
                });
            }
            catch (error) {
                log_1.logger.warn({ error, subscriptionId: String(subscriptionId) }, "Failed to deliver a chat deletion to a subscriber.");
            }
        }));
    }
}
exports.Chat = Chat;
//# sourceMappingURL=Chat.js.map