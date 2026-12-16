import { logger } from "#shared/log";
import { AdminAuditLog } from "#core/models/AdminAuditLog";
import { AdminAuditActionId, type AdminAuditRequestInfo } from "#core/types/AdminAuditLog";
import {
	CHAT_MESSAGE_RETENTION_MS,
	ChatRepository,
	type ChatMessageAccess,
	type ChatMessageView,
	type ChatReportPageView,
	type ChatReportReference,
	type ChatSendResult,
	type ChatUnreadCounts,
	type PrivateChatView,
} from "#core/repositories/ChatRepository";
import type { ChatMessageScope, ChatMessages } from "#core/database/Social";

const CLEANUP_INTERVAL_MS = 60 * 60_000;

type Subscriber = {
	userId: string;
	sendEvent: (event: object) => void;
};

export interface ChatModerationMessage {
	id: number;
	scope: ChatMessageScope;
	conversationKey: string;
	senderId: string;
	gangId: number | null;
	content: string | null;
}

export interface ChatDeletionAudit {
	adminId: string;
	targetUserId: string;
	requestInfo: AdminAuditRequestInfo;
	scope: ChatMessageScope;
}

function toModerationMessage(message: ChatMessages | null): ChatModerationMessage | null {
	if (!message) return null;
	return {
		id: message.id,
		scope: message.scope,
		conversationKey: message.conversationKey,
		senderId: message.senderId,
		gangId: message.gangId,
		content: message.content,
	};
}

export class Chat {
	private static subscribers = new Map<symbol, Subscriber>();
	private static cleanupTimer: ReturnType<typeof setInterval> | null = null;

	static async Initialize(): Promise<void> {
		await this.CleanupExpiredMessages();
		if (this.cleanupTimer) clearInterval(this.cleanupTimer);
		this.cleanupTimer = setInterval(() => {
			this.CleanupExpiredMessages().catch(error => {
				logger.error({ error }, "Failed to clean up expired chat messages.");
			});
		}, CLEANUP_INTERVAL_MS);
		this.cleanupTimer.unref();
	}

	private static async CleanupExpiredMessages(): Promise<void> {
		const cutoff = new Date(Date.now() - CHAT_MESSAGE_RETENTION_MS);
		const expiredCount = await ChatRepository.CleanupExpiredMessages(cutoff);
		if (!expiredCount) return;
		await Promise.all(Array.from(this.subscribers, async ([subscriptionId, subscriber]) => {
			try {
				subscriber.sendEvent({ type: "messages-expired", cutoff: cutoff.toISOString() });
			}
			catch (error) {
				logger.warn({ error, subscriptionId: String(subscriptionId) }, "Failed to deliver chat expiry updates.");
			}
		}));
	}

	static Subscribe(userId: string, sendEvent: (event: object) => void): () => void {
		const subscriptionId = Symbol(userId);
		this.subscribers.set(subscriptionId, { userId, sendEvent });
		return () => this.subscribers.delete(subscriptionId);
	}

	static async GetMessages(
		userId: string,
		scope: ChatMessageScope,
		targetId?: string,
		beforeId?: number,
		limit?: number,
	) {
		return await ChatRepository.GetMessages(userId, scope, targetId, beforeId, limit);
	}

	static async GetPrivateChats(userId: string): Promise<PrivateChatView[]> {
		return await ChatRepository.GetPrivateChats(userId);
	}

	static async GetUnreadCount(userId: string): Promise<ChatUnreadCounts> {
		return await ChatRepository.GetUnreadCount(userId);
	}

	static async SendMessage(
		userId: string,
		scope: ChatMessageScope,
		targetId: string | undefined,
		content: string,
		promote: boolean,
	): Promise<ChatSendResult> {
		const result = await ChatRepository.SendMessage(userId, scope, targetId, content, promote);
		if (result.status === "SENT") await this.Publish(result.message);
		return result;
	}

	static async MarkRead(userId: string, scope: ChatMessageScope, targetId?: string): Promise<boolean> {
		return await ChatRepository.MarkRead(userId, scope, targetId);
	}

	static async ReportMessage(userId: string, messageId: number, reason: string) {
		return await ChatRepository.CreateReport(userId, messageId, reason);
	}

	static async GetReportPage(
		limit?: number,
		offset?: number,
		status?: "PENDING" | "RESOLVED" | "DISMISSED",
	): Promise<ChatReportPageView> {
		return await ChatRepository.GetReportPage(limit, offset, status);
	}

	static async ResolveReport(reportId: number, actorId: string, status: "RESOLVED" | "DISMISSED") {
		return await ChatRepository.ResolveReport(reportId, actorId, status);
	}

	static async GetMessageForReport(userId: string, messageId: number): Promise<ChatModerationMessage | null> {
		return toModerationMessage(await ChatRepository.GetMessageForReport(userId, messageId));
	}

	static async GetMessageForAdmin(messageId: number): Promise<ChatModerationMessage | null> {
		return toModerationMessage(await ChatRepository.GetMessageForAdmin(messageId));
	}

	static async GetGlobalMessageForAdmin(messageId: number): Promise<ChatModerationMessage | null> {
		return toModerationMessage(await ChatRepository.GetGlobalMessageForAdmin(messageId));
	}

	static async GetReport(reportId: number): Promise<ChatReportReference | null> {
		return await ChatRepository.GetReport(reportId);
	}

	static async DeleteMessage(
		messageId: number,
		actorId: string,
		audit?: ChatDeletionAudit,
	): Promise<ChatModerationMessage | null> {
		const message = audit
			? await AdminAuditLog.RecordWithOperation(
				{ userId: audit.adminId },
				AdminAuditActionId.ChatMessageDelete,
				{ userId: audit.targetUserId },
				{ messageId, scope: audit.scope },
				{ deleted: true },
				audit.requestInfo,
				transaction => ChatRepository.DeleteMessage(messageId, actorId, transaction),
				deletedMessage => deletedMessage !== null,
			)
			: await ChatRepository.DeleteMessage(messageId, actorId);
		if (message) {
			await this.PublishDeleted(message);
		}
		return toModerationMessage(message);
	}

	static async PostOfficialGangMessage(gangId: number, senderId: string, content: string): Promise<ChatMessageView> {
		const message = await ChatRepository.PostOfficialGangMessage(gangId, senderId, content);
		await this.Publish(message);
		return message;
	}

	private static async Publish(message: ChatMessageView): Promise<void> {
		await Promise.all(Array.from(this.subscribers, async ([subscriptionId, subscriber]) => {
			try {
				if (!(await ChatRepository.CanReceiveMessage(subscriber.userId, message))) return;
				const visibility = await ChatRepository.GetMessageVisibility(subscriber.userId, message);
				subscriber.sendEvent({ type: "message", message: { ...message, ...visibility } });
			}
			catch (error) {
				logger.warn({ error, subscriptionId: String(subscriptionId) }, "Failed to deliver a chat message to a subscriber.");
			}
		}));
	}

	private static async PublishDeleted(message: ChatMessageAccess & Pick<ChatMessages, "id">): Promise<void> {
		await Promise.all(Array.from(this.subscribers, async ([subscriptionId, subscriber]) => {
			try {
				if (!(await ChatRepository.CanReceiveMessage(subscriber.userId, message))) return;
				subscriber.sendEvent({
					type: "message-deleted",
					messageId: message.id,
					conversationKey: message.conversationKey,
				});
			}
			catch (error) {
				logger.warn({ error, subscriptionId: String(subscriptionId) }, "Failed to deliver a chat deletion to a subscriber.");
			}
		}));
	}
}
