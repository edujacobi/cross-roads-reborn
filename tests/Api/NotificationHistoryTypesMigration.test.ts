import { DataTypes, QueryTypes, Sequelize } from "sequelize";
import { expect, it } from "vitest";
import { migrateNotificationHistoryTypes } from "#core/database/migrations/NotificationHistoryTypes";
import { NotificationType } from "#core/types/Notifications";

it("adds types without losing legacy history and remains compatible with old writers and repeat runs", async () => {
	const database = new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false });
	const createdAt = "2026-11-24T16:00:00.000Z";
	try {
		await database.getQueryInterface().createTable("notification_histories", {
			id: { type: DataTypes.INTEGER, primaryKey: true },
			userId: { type: DataTypes.STRING(18), allowNull: false },
			body: { type: DataTypes.TEXT, allowNull: false },
			sourceEventKey: { type: DataTypes.STRING, allowNull: true },
			createdAt: { type: DataTypes.DATE, allowNull: false },
			readAt: { type: DataTypes.DATE, allowNull: true },
		});
		await database.query(
			`INSERT INTO notification_histories (id, userId, body, sourceEventKey, createdAt, readAt)
			VALUES (1, 'owner', 'Legacy body', 'event:1', :createdAt, :createdAt)`,
			{ replacements: { createdAt } },
		);
		await migrateNotificationHistoryTypes(database);
		const [legacy] = await database.query<{ type: number }>("SELECT type FROM notification_histories WHERE id = 1", {
			type: QueryTypes.SELECT,
		});
		expect(legacy?.type).toBe(NotificationType.Other);
		await database.query(
			`INSERT INTO notification_histories (id, userId, body, createdAt)
			VALUES (2, 'owner', 'Old writer', :createdAt)`,
			{ replacements: { createdAt } },
		);
		await database.query("UPDATE notification_histories SET type = :type WHERE id = 1", {
			replacements: { type: NotificationType.Daily },
		});
		await migrateNotificationHistoryTypes(database);
		const rows = await database.query<{ id: number; body: string; type: number; readAt: string | null; sourceEventKey: string | null }>(
			"SELECT id, body, type, readAt, sourceEventKey FROM notification_histories ORDER BY id",
			{ type: QueryTypes.SELECT },
		);
		expect(rows).toEqual([
			{ id: 1, body: "Legacy body", type: NotificationType.Daily, readAt: createdAt, sourceEventKey: "event:1" },
			{ id: 2, body: "Old writer", type: NotificationType.Other, readAt: null, sourceEventKey: null },
		]);
	}
	finally {
		await database.close();
	}
});
