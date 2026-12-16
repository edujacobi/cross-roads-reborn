"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationHistories = void 0;
const sequelize_1 = require("sequelize");
const Database_1 = require("./Database");
const ModelAttributes_1 = require("./ModelAttributes");
const Notifications_1 = require("#core/types/Notifications");
class NotificationHistories extends sequelize_1.Model {
}
exports.NotificationHistories = NotificationHistories;
NotificationHistories.init({
    ...(0, ModelAttributes_1.createIdAttribute)(),
    userId: { type: sequelize_1.DataTypes.STRING(18), allowNull: false },
    body: { type: sequelize_1.DataTypes.TEXT, allowNull: false },
    type: { type: sequelize_1.DataTypes.INTEGER, allowNull: false, defaultValue: Notifications_1.NotificationType.Other },
    sourceEventKey: { type: sequelize_1.DataTypes.STRING, allowNull: true },
    createdAt: { type: sequelize_1.DataTypes.DATE, allowNull: false },
    readAt: { type: sequelize_1.DataTypes.DATE, allowNull: true, defaultValue: null },
}, {
    sequelize: Database_1.sequelize,
    tableName: "notification_histories",
    timestamps: false,
    indexes: [
        { fields: ["userId", "createdAt", "id"] },
        { fields: ["userId", "readAt", "createdAt"] },
        { fields: ["createdAt"] },
        { unique: true, fields: ["userId", "sourceEventKey"] },
    ],
});
//# sourceMappingURL=NotificationHistories.js.map