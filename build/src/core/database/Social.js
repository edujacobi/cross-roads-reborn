"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalChatPin = exports.ChatReports = exports.ChatReadStates = exports.ChatMessages = exports.UserIgnores = exports.UserFriendProtections = exports.UserSocialSettings = exports.UserFriendships = void 0;
const sequelize_1 = require("sequelize");
const Database_1 = require("./Database");
const Users_1 = require("./Users");
class UserFriendships extends sequelize_1.Model {
}
exports.UserFriendships = UserFriendships;
UserFriendships.init({
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    userAId: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: false,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    userBId: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: false,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    requesterId: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: false,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    recipientId: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: false,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    status: {
        type: sequelize_1.DataTypes.STRING(16),
        allowNull: false,
        defaultValue: "PENDING",
    },
    createdAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
        defaultValue: sequelize_1.DataTypes.NOW,
    },
    acceptedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
}, {
    sequelize: Database_1.sequelize,
    tableName: "user_friendships",
    timestamps: false,
    indexes: [
        { unique: true, fields: ["userAId", "userBId"] },
        { fields: ["requesterId", "status"] },
        { fields: ["recipientId", "status"] },
        { fields: ["userAId", "status"] },
        { fields: ["userBId", "status"] },
    ],
});
class UserSocialSettings extends sequelize_1.Model {
}
exports.UserSocialSettings = UserSocialSettings;
UserSocialSettings.init({
    userId: {
        type: sequelize_1.DataTypes.STRING(18),
        primaryKey: true,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    friendshipMode: {
        type: sequelize_1.DataTypes.STRING(16),
        allowNull: false,
        defaultValue: "PEACEFUL",
    },
    friendshipModeChangedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
    lastWebSeenAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
}, {
    sequelize: Database_1.sequelize,
    tableName: "user_social_settings",
    timestamps: false,
});
class UserFriendProtections extends sequelize_1.Model {
}
exports.UserFriendProtections = UserFriendProtections;
UserFriendProtections.init({
    userAId: {
        type: sequelize_1.DataTypes.STRING(18),
        primaryKey: true,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    userBId: {
        type: sequelize_1.DataTypes.STRING(18),
        primaryKey: true,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    expiresAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
    },
}, {
    sequelize: Database_1.sequelize,
    tableName: "user_friend_protections",
    timestamps: false,
    indexes: [{ fields: ["expiresAt"] }],
});
class UserIgnores extends sequelize_1.Model {
}
exports.UserIgnores = UserIgnores;
UserIgnores.init({
    userId: {
        type: sequelize_1.DataTypes.STRING(18),
        primaryKey: true,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    ignoredUserId: {
        type: sequelize_1.DataTypes.STRING(18),
        primaryKey: true,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    createdAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
        defaultValue: sequelize_1.DataTypes.NOW,
    },
}, {
    sequelize: Database_1.sequelize,
    tableName: "user_ignores",
    timestamps: false,
    indexes: [{ fields: ["ignoredUserId"] }],
});
class ChatMessages extends sequelize_1.Model {
}
exports.ChatMessages = ChatMessages;
ChatMessages.init({
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    scope: {
        type: sequelize_1.DataTypes.STRING(16),
        allowNull: false,
    },
    conversationKey: {
        type: sequelize_1.DataTypes.STRING(64),
        allowNull: false,
    },
    senderId: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: false,
    },
    recipientId: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: true,
    },
    gangId: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
    },
    content: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    isOfficial: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    promotedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
    createdAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
        defaultValue: sequelize_1.DataTypes.NOW,
    },
    deletedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
    deletedById: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: true,
    },
}, {
    sequelize: Database_1.sequelize,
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
});
class ChatReadStates extends sequelize_1.Model {
}
exports.ChatReadStates = ChatReadStates;
ChatReadStates.init({
    userId: {
        type: sequelize_1.DataTypes.STRING(18),
        primaryKey: true,
        references: { model: Users_1.Users, key: "id" },
        onDelete: "CASCADE",
    },
    conversationKey: {
        type: sequelize_1.DataTypes.STRING(64),
        primaryKey: true,
    },
    lastReadMessageId: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    updatedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
        defaultValue: sequelize_1.DataTypes.NOW,
    },
}, {
    sequelize: Database_1.sequelize,
    tableName: "chat_read_states",
    timestamps: false,
    indexes: [{ fields: ["conversationKey", "lastReadMessageId"] }],
});
class ChatReports extends sequelize_1.Model {
}
exports.ChatReports = ChatReports;
ChatReports.init({
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    messageId: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    snapshotScope: {
        type: sequelize_1.DataTypes.STRING(16),
        allowNull: false,
    },
    snapshotSenderId: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: false,
    },
    snapshotGangId: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
    },
    reporterId: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: false,
    },
    snapshotContent: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    reason: {
        type: sequelize_1.DataTypes.STRING(1_000),
        allowNull: false,
    },
    status: {
        type: sequelize_1.DataTypes.STRING(16),
        allowNull: false,
        defaultValue: "PENDING",
    },
    reviewedById: {
        type: sequelize_1.DataTypes.STRING(18),
        allowNull: true,
    },
    createdAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
        defaultValue: sequelize_1.DataTypes.NOW,
    },
    resolvedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
}, {
    sequelize: Database_1.sequelize,
    tableName: "chat_reports",
    timestamps: false,
    indexes: [
        { fields: ["status", "id"] },
        { fields: ["messageId"] },
        { unique: true, fields: ["messageId", "reporterId"] },
    ],
});
class GlobalChatPin extends sequelize_1.Model {
}
exports.GlobalChatPin = GlobalChatPin;
GlobalChatPin.init({
    id: {
        type: sequelize_1.DataTypes.STRING(16),
        primaryKey: true,
    },
    messageId: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    expiresAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
    },
}, {
    sequelize: Database_1.sequelize,
    tableName: "global_chat_pin",
    timestamps: false,
});
//# sourceMappingURL=Social.js.map