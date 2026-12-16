import { type CreationOptional, type ForeignKey, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { Users } from "./Users";
export type FriendshipStatus = "PENDING" | "ACCEPTED";
export type FriendshipMode = "PEACEFUL" | "AGGRESSIVE";
export type ChatMessageScope = "GLOBAL" | "GANG" | "PRIVATE";
export type ChatReportStatus = "PENDING" | "RESOLVED" | "DISMISSED";
export declare class UserFriendships extends Model<InferAttributes<UserFriendships>, InferCreationAttributes<UserFriendships>> {
    id: CreationOptional<number>;
    userAId: ForeignKey<Users["id"]>;
    userBId: ForeignKey<Users["id"]>;
    requesterId: ForeignKey<Users["id"]>;
    recipientId: ForeignKey<Users["id"]>;
    status: FriendshipStatus;
    createdAt: CreationOptional<Date>;
    acceptedAt: Date | null;
}
export declare class UserSocialSettings extends Model<InferAttributes<UserSocialSettings>, InferCreationAttributes<UserSocialSettings>> {
    userId: ForeignKey<Users["id"]>;
    friendshipMode: FriendshipMode;
    friendshipModeChangedAt: Date | null;
    lastWebSeenAt: Date | null;
}
export declare class UserFriendProtections extends Model<InferAttributes<UserFriendProtections>, InferCreationAttributes<UserFriendProtections>> {
    userAId: ForeignKey<Users["id"]>;
    userBId: ForeignKey<Users["id"]>;
    expiresAt: Date;
}
export declare class UserIgnores extends Model<InferAttributes<UserIgnores>, InferCreationAttributes<UserIgnores>> {
    userId: ForeignKey<Users["id"]>;
    ignoredUserId: ForeignKey<Users["id"]>;
    createdAt: CreationOptional<Date>;
}
export declare class ChatMessages extends Model<InferAttributes<ChatMessages>, InferCreationAttributes<ChatMessages>> {
    id: CreationOptional<number>;
    scope: ChatMessageScope;
    conversationKey: string;
    senderId: string;
    recipientId: string | null;
    gangId: number | null;
    content: string | null;
    isOfficial: CreationOptional<boolean>;
    promotedAt: Date | null;
    createdAt: CreationOptional<Date>;
    deletedAt: Date | null;
    deletedById: string | null;
}
export declare class ChatReadStates extends Model<InferAttributes<ChatReadStates>, InferCreationAttributes<ChatReadStates>> {
    userId: ForeignKey<Users["id"]>;
    conversationKey: string;
    lastReadMessageId: number;
    updatedAt: CreationOptional<Date>;
}
export declare class ChatReports extends Model<InferAttributes<ChatReports>, InferCreationAttributes<ChatReports>> {
    id: CreationOptional<number>;
    messageId: number;
    snapshotScope: ChatMessageScope;
    snapshotSenderId: string;
    snapshotGangId: number | null;
    reporterId: string;
    snapshotContent: string;
    reason: string;
    status: ChatReportStatus;
    reviewedById: string | null;
    createdAt: CreationOptional<Date>;
    resolvedAt: Date | null;
}
export declare class GlobalChatPin extends Model<InferAttributes<GlobalChatPin>, InferCreationAttributes<GlobalChatPin>> {
    id: string;
    messageId: number;
    expiresAt: Date;
}
