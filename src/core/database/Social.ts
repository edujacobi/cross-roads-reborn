import { type CreationOptional, DataTypes, type ForeignKey, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { sequelize } from "./Database";
import { Users } from "./Users";

export type FriendshipStatus = "PENDING" | "ACCEPTED";
export type FriendshipMode = "PEACEFUL" | "AGGRESSIVE";
export type ChatMessageScope = "GLOBAL" | "GANG" | "PRIVATE";
export type ChatReportStatus = "PENDING" | "RESOLVED" | "DISMISSED";

export class UserFriendships extends Model<
	InferAttributes<UserFriendships>,
	InferCreationAttributes<UserFriendships>
> {
	declare id: CreationOptional<number>;
	declare userAId: ForeignKey<Users["id"]>;
	declare userBId: ForeignKey<Users["id"]>;
	declare requesterId: ForeignKey<Users["id"]>;
	declare recipientId: ForeignKey<Users["id"]>;
	declare status: FriendshipStatus;
	declare createdAt: CreationOptional<Date>;
	declare acceptedAt: Date | null;
}

UserFriendships.init(
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true,
		},
		userAId: {
			type: DataTypes.STRING(18),
			allowNull: false,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		userBId: {
			type: DataTypes.STRING(18),
			allowNull: false,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		requesterId: {
			type: DataTypes.STRING(18),
			allowNull: false,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		recipientId: {
			type: DataTypes.STRING(18),
			allowNull: false,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		status: {
			type: DataTypes.STRING(16),
			allowNull: false,
			defaultValue: "PENDING",
		},
		createdAt: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
		acceptedAt: {
			type: DataTypes.DATE,
			allowNull: true,
		},
	},
	{
		sequelize,
		tableName: "user_friendships",
		timestamps: false,
		indexes: [
			{ unique: true, fields: ["userAId", "userBId"] },
			{ fields: ["requesterId", "status"] },
			{ fields: ["recipientId", "status"] },
			{ fields: ["userAId", "status"] },
			{ fields: ["userBId", "status"] },
		],
	},
);

export class UserSocialSettings extends Model<
	InferAttributes<UserSocialSettings>,
	InferCreationAttributes<UserSocialSettings>
> {
	declare userId: ForeignKey<Users["id"]>;
	declare friendshipMode: FriendshipMode;
	declare friendshipModeChangedAt: Date | null;
	declare lastWebSeenAt: Date | null;
}

UserSocialSettings.init(
	{
		userId: {
			type: DataTypes.STRING(18),
			primaryKey: true,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		friendshipMode: {
			type: DataTypes.STRING(16),
			allowNull: false,
			defaultValue: "PEACEFUL",
		},
		friendshipModeChangedAt: {
			type: DataTypes.DATE,
			allowNull: true,
		},
		lastWebSeenAt: {
			type: DataTypes.DATE,
			allowNull: true,
		},
	},
	{
		sequelize,
		tableName: "user_social_settings",
		timestamps: false,
	},
);

export class UserFriendProtections extends Model<
	InferAttributes<UserFriendProtections>,
	InferCreationAttributes<UserFriendProtections>
> {
	declare userAId: ForeignKey<Users["id"]>;
	declare userBId: ForeignKey<Users["id"]>;
	declare expiresAt: Date;
}

UserFriendProtections.init(
	{
		userAId: {
			type: DataTypes.STRING(18),
			primaryKey: true,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		userBId: {
			type: DataTypes.STRING(18),
			primaryKey: true,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		expiresAt: {
			type: DataTypes.DATE,
			allowNull: false,
		},
	},
	{
		sequelize,
		tableName: "user_friend_protections",
		timestamps: false,
		indexes: [{ fields: ["expiresAt"] }],
	},
);

export class UserIgnores extends Model<
	InferAttributes<UserIgnores>,
	InferCreationAttributes<UserIgnores>
> {
	declare userId: ForeignKey<Users["id"]>;
	declare ignoredUserId: ForeignKey<Users["id"]>;
	declare createdAt: CreationOptional<Date>;
}

UserIgnores.init(
	{
		userId: {
			type: DataTypes.STRING(18),
			primaryKey: true,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		ignoredUserId: {
			type: DataTypes.STRING(18),
			primaryKey: true,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		createdAt: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
	},
	{
		sequelize,
		tableName: "user_ignores",
		timestamps: false,
		indexes: [{ fields: ["ignoredUserId"] }],
	},
);

export class ChatMessages extends Model<
	InferAttributes<ChatMessages>,
	InferCreationAttributes<ChatMessages>
> {
	declare id: CreationOptional<number>;
	declare scope: ChatMessageScope;
	declare conversationKey: string;
	declare senderId: string;
	declare recipientId: string | null;
	declare gangId: number | null;
	declare content: string | null;
	declare isOfficial: CreationOptional<boolean>;
	declare promotedAt: Date | null;
	declare createdAt: CreationOptional<Date>;
	declare deletedAt: Date | null;
	declare deletedById: string | null;
}

ChatMessages.init(
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true,
		},
		scope: {
			type: DataTypes.STRING(16),
			allowNull: false,
		},
		conversationKey: {
			type: DataTypes.STRING(64),
			allowNull: false,
		},
		senderId: {
			type: DataTypes.STRING(18),
			allowNull: false,
		},
		recipientId: {
			type: DataTypes.STRING(18),
			allowNull: true,
		},
		gangId: {
			type: DataTypes.INTEGER,
			allowNull: true,
		},
		content: {
			type: DataTypes.TEXT,
			allowNull: true,
		},
		isOfficial: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: false,
		},
		promotedAt: {
			type: DataTypes.DATE,
			allowNull: true,
		},
		createdAt: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
		deletedAt: {
			type: DataTypes.DATE,
			allowNull: true,
		},
		deletedById: {
			type: DataTypes.STRING(18),
			allowNull: true,
		},
	},
	{
		sequelize,
		tableName: "chat_messages",
		timestamps: false,
		indexes: [
			{ fields: ["conversationKey", "id"] },
			{ fields: ["senderId", "id"] },
			{ fields: ["senderId", "createdAt"] },
			{ fields: ["recipientId", "createdAt"] },
			{ fields: ["gangId", "createdAt"] },
			{ fields: ["createdAt"] },
		],
	},
);

export class ChatReadStates extends Model<
	InferAttributes<ChatReadStates>,
	InferCreationAttributes<ChatReadStates>
> {
	declare userId: ForeignKey<Users["id"]>;
	declare conversationKey: string;
	declare lastReadMessageId: number;
	declare updatedAt: CreationOptional<Date>;
}

ChatReadStates.init(
	{
		userId: {
			type: DataTypes.STRING(18),
			primaryKey: true,
			references: { model: Users, key: "id" },
			onDelete: "CASCADE",
		},
		conversationKey: {
			type: DataTypes.STRING(64),
			primaryKey: true,
		},
		lastReadMessageId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			defaultValue: 0,
		},
		updatedAt: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
	},
	{
		sequelize,
		tableName: "chat_read_states",
		timestamps: false,
		indexes: [{ fields: ["conversationKey", "lastReadMessageId"] }],
	},
);

export class ChatReports extends Model<
	InferAttributes<ChatReports>,
	InferCreationAttributes<ChatReports>
> {
	declare id: CreationOptional<number>;
	declare messageId: number;
	declare snapshotScope: ChatMessageScope;
	declare snapshotSenderId: string;
	declare snapshotGangId: number | null;
	declare reporterId: string;
	declare snapshotContent: string;
	declare reason: string;
	declare status: ChatReportStatus;
	declare reviewedById: string | null;
	declare createdAt: CreationOptional<Date>;
	declare resolvedAt: Date | null;
}

ChatReports.init(
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true,
		},
		messageId: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		snapshotScope: {
			type: DataTypes.STRING(16),
			allowNull: false,
		},
		snapshotSenderId: {
			type: DataTypes.STRING(18),
			allowNull: false,
		},
		snapshotGangId: {
			type: DataTypes.INTEGER,
			allowNull: true,
		},
		reporterId: {
			type: DataTypes.STRING(18),
			allowNull: false,
		},
		snapshotContent: {
			type: DataTypes.TEXT,
			allowNull: false,
		},
		reason: {
			type: DataTypes.STRING(1_000),
			allowNull: false,
		},
		status: {
			type: DataTypes.STRING(16),
			allowNull: false,
			defaultValue: "PENDING",
		},
		reviewedById: {
			type: DataTypes.STRING(18),
			allowNull: true,
		},
		createdAt: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
		resolvedAt: {
			type: DataTypes.DATE,
			allowNull: true,
		},
	},
	{
		sequelize,
		tableName: "chat_reports",
		timestamps: false,
		indexes: [
			{ fields: ["status", "id"] },
			{ fields: ["messageId"] },
			{ unique: true, fields: ["messageId", "reporterId"] },
		],
	},
);

export class GlobalChatPin extends Model<
	InferAttributes<GlobalChatPin>,
	InferCreationAttributes<GlobalChatPin>
> {
	declare id: string;
	declare messageId: number;
	declare expiresAt: Date;
}

GlobalChatPin.init(
	{
		id: {
			type: DataTypes.STRING(16),
			primaryKey: true,
		},
		messageId: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		expiresAt: {
			type: DataTypes.DATE,
			allowNull: false,
		},
	},
	{
		sequelize,
		tableName: "global_chat_pin",
		timestamps: false,
	},
);
