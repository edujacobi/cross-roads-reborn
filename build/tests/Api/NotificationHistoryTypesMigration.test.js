"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const vitest_1 = require("vitest");
const NotificationHistoryTypes_1 = require("#core/database/migrations/NotificationHistoryTypes");
const Notifications_1 = require("#core/types/Notifications");
(0, vitest_1.it)("adds types without losing legacy history and remains compatible with old writers and repeat runs", async () => {
    const database = new sequelize_1.Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false });
    const createdAt = "2026-11-24T16:00:00.000Z";
    try {
        await database.getQueryInterface().createTable("notification_histories", {
            id: { type: sequelize_1.DataTypes.INTEGER, primaryKey: true },
            userId: { type: sequelize_1.DataTypes.STRING(18), allowNull: false },
            body: { type: sequelize_1.DataTypes.TEXT, allowNull: false },
            sourceEventKey: { type: sequelize_1.DataTypes.STRING, allowNull: true },
            createdAt: { type: sequelize_1.DataTypes.DATE, allowNull: false },
            readAt: { type: sequelize_1.DataTypes.DATE, allowNull: true },
        });
        await database.query(`INSERT INTO notification_histories (id, userId, body, sourceEventKey, createdAt, readAt)
			VALUES (1, 'owner', 'Legacy body', 'event:1', :createdAt, :createdAt)`, { replacements: { createdAt } });
        await (0, NotificationHistoryTypes_1.migrateNotificationHistoryTypes)(database);
        const [legacy] = await database.query("SELECT type FROM notification_histories WHERE id = 1", {
            type: sequelize_1.QueryTypes.SELECT,
        });
        (0, vitest_1.expect)(legacy?.type).toBe(Notifications_1.NotificationType.Other);
        await database.query(`INSERT INTO notification_histories (id, userId, body, createdAt)
			VALUES (2, 'owner', 'Old writer', :createdAt)`, { replacements: { createdAt } });
        await database.query("UPDATE notification_histories SET type = :type WHERE id = 1", {
            replacements: { type: Notifications_1.NotificationType.Daily },
        });
        await (0, NotificationHistoryTypes_1.migrateNotificationHistoryTypes)(database);
        const rows = await database.query("SELECT id, body, type, readAt, sourceEventKey FROM notification_histories ORDER BY id", { type: sequelize_1.QueryTypes.SELECT });
        (0, vitest_1.expect)(rows).toEqual([
            { id: 1, body: "Legacy body", type: Notifications_1.NotificationType.Daily, readAt: createdAt, sourceEventKey: "event:1" },
            { id: 2, body: "Old writer", type: Notifications_1.NotificationType.Other, readAt: null, sourceEventKey: null },
        ]);
    }
    finally {
        await database.close();
    }
});
//# sourceMappingURL=NotificationHistoryTypesMigration.test.js.map