import { Transaction } from "sequelize";
import { ChatMessages } from "#core/database/Social";
import type { ChatMessageScope, ChatReportStatus } from "#core/database/Social";
export declare const CHAT_MESSAGE_RETENTION_MS: number;
export interface ChatMessageView {
    id: number;
    scope: ChatMessageScope;
    conversationKey: string;
    senderId: string;
    senderNickname: string | null;
    senderAvatarUrl: string | null;
    senderAvatarDecoration: string;
    recipientId: string | null;
    gangId: number | null;
    gangRole: string | null;
    content: string;
    isIgnored: boolean;
    canIgnore: boolean;
    isOfficial: boolean;
    promotedAt: string | null;
    createdAt: string;
}
export interface ChatPage {
    messages: ChatMessageView[];
    hasMore: boolean;
    activePin: {
        messageId: number;
        expiresAt: string;
    } | null;
    canSend: boolean;
}
export interface PrivateChatView {
    userId: string;
    nickname: string | null;
    avatarUrl: string | null;
    avatarDecoration: string;
    lastMessage: ChatMessageView;
}
export interface ChatMessageAccess {
    scope: ChatMessageScope;
    conversationKey: string;
    senderId: string;
    recipientId: string | null;
    gangId: number | null;
    createdAt: Date | string;
}
export interface ChatReportReference {
    id: number;
    messageId: number;
    scope: ChatMessageScope;
}
export interface ChatReportPageView {
    entries: {
        id: number;
        messageId: number;
        scope: ChatMessageScope;
        senderId: string;
        gangId: number | null;
        reporterId: string;
        snapshotContent: string;
        reason: string;
        status: ChatReportStatus;
        createdAt: string;
        resolvedAt: string | null;
    }[];
    total: number;
}
export type ChatSendResult = {
    status: "SENT";
    message: ChatMessageView;
    balance: number | null;
} | {
    status: "INVALID_MESSAGE" | "NOT_AUTHORIZED" | "RATE_LIMITED" | "INSUFFICIENT_COINS";
};
export interface ChatUnreadCounts {
    global: number;
    gang: number;
    private: number;
}
export declare class ChatRepository {
    static GetUnreadCount(userId: string): Promise<ChatUnreadCounts>;
    static GetMessages(userId: string, scope: ChatMessageScope, targetId?: string, beforeId?: number, limit?: number): Promise<ChatPage | null>;
    static GetPrivateChats(userId: string): Promise<PrivateChatView[]>;
    static SendMessage(userId: string, scope: ChatMessageScope, targetId: string | undefined, content: string, promote: boolean): Promise<ChatSendResult>;
    static PostOfficialGangMessage(gangId: number, senderId: string, content: string): Promise<ChatMessageView>;
    static MarkRead(userId: string, scope: ChatMessageScope, targetId?: string): Promise<boolean>;
    static GetActivePin(): Promise<{
        messageId: number;
        expiresAt: string;
    } | null>;
    static GetMessageForReport(userId: string, messageId: number): Promise<ChatMessages | null>;
    static GetMessageForAdmin(messageId: number): Promise<ChatMessages | null>;
    static GetGlobalMessageForAdmin(messageId: number): Promise<ChatMessages | null>;
    static GetReport(reportId: number): Promise<ChatReportReference | null>;
    static CreateReport(userId: string, messageId: number, reason: string): Promise<"CREATED" | "INVALID_REASON" | "NOT_FOUND" | "ALREADY_REPORTED">;
    static GetReportPage(limit?: number, offset?: number, status?: ChatReportStatus): Promise<ChatReportPageView>;
    static CanReceiveMessage(userId: string, message: ChatMessageAccess): Promise<boolean>;
    static GetMessageVisibility(userId: string, message: ChatMessageAccess): Promise<{
        isIgnored: boolean;
        canIgnore: boolean;
    }>;
    static ResolveReport(reportId: number, actorId: string, status: "RESOLVED" | "DISMISSED"): Promise<boolean>;
    static DeleteMessage(messageId: number, actorId: string, existingTransaction?: Transaction): Promise<ChatMessages | null>;
    static CleanupExpiredMessages(cutoff?: Date): Promise<number>;
}
