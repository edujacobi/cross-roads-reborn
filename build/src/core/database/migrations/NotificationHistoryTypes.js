"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.migrateNotificationHistoryTypes = migrateNotificationHistoryTypes;
const sequelize_1 = require("sequelize");
const Database_1 = require("#core/database/Database");
const Notifications_1 = require("#core/types/Notifications");
async function migrateNotificationHistoryTypes(database = Database_1.sequelize) {
    const queryInterface = database.getQueryInterface();
    const columns = await queryInterface.describeTable("notification_histories");
    if (!("type" in columns)) {
        await queryInterface.addColumn("notification_histories", "type", {
            type: sequelize_1.DataTypes.INTEGER,
            allowNull: false,
            defaultValue: Notifications_1.NotificationType.Other,
        });
    }
}
//# sourceMappingURL=NotificationHistoryTypes.js.map