import { type AdminAuditRequestInfo } from "#core/types/AdminAuditLog";
import { type ChatMessageView, type ChatReportPageView, type ChatReportReference, type ChatSendResult, type ChatUnreadCounts, type PrivateChatView } from "#core/repositories/ChatRepository";
import type { ChatMessageScope } from "#core/database/Social";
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
export declare class Chat {
    private static subscribers;
    private static cleanupTimer;
    static Initialize(): Promise<void>;
    private static CleanupExpiredMessages;
    static Subscribe(userId: string, sendEvent: (event: object) => void): () => void;
    static GetMessages(userId: string, scope: ChatMessageScope, targetId?: string, beforeId?: number, limit?: number): Promise<import("#core/repositories/ChatRepository").ChatPage | null>;
    static GetPrivateChats(userId: string): Promise<PrivateChatView[]>;
    static GetUnreadCount(userId: string): Promise<ChatUnreadCounts>;
    static SendMessage(userId: string, scope: ChatMessageScope, targetId: string | undefined, content: string, promote: boolean): Promise<ChatSendResult>;
    static MarkRead(userId: string, scope: ChatMessageScope, targetId?: string): Promise<boolean>;
    static ReportMessage(userId: string, messageId: number, reason: string): Promise<"ALREADY_REPORTED" | "CREATED" | "INVALID_REASON" | "NOT_FOUND">;
    static GetReportPage(limit?: number, offset?: number, status?: "PENDING" | "RESOLVED" | "DISMISSED"): Promise<ChatReportPageView>;
    static ResolveReport(reportId: number, actorId: string, status: "RESOLVED" | "DISMISSED"): Promise<boolean>;
    static GetMessageForReport(userId: string, messageId: number): Promise<ChatModerationMessage | null>;
    static GetMessageForAdmin(messageId: number): Promise<ChatModerationMessage | null>;
    static GetGlobalMessageForAdmin(messageId: number): Promise<ChatModerationMessage | null>;
    static GetReport(reportId: number): Promise<ChatReportReference | null>;
    static DeleteMessage(messageId: number, actorId: string, audit?: ChatDeletionAudit): Promise<ChatModerationMessage | null>;
    static PostOfficialGangMessage(gangId: number, senderId: string, content: string): Promise<ChatMessageView>;
    private static Publish;
    private static PublishDeleted;
}
