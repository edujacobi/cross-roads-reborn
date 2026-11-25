import { DataTypes, type Sequelize } from "sequelize";
import { sequelize } from "#core/database/Database";
import { NotificationType } from "#core/types/Notifications";

export async function migrateNotificationHistoryTypes(database: Sequelize = sequelize): Promise<void> {
	const queryInterface = database.getQueryInterface();
	const columns = await queryInterface.describeTable("notification_histories");
	if (!("type" in columns)) {
		await queryInterface.addColumn("notification_histories", "type", {
			type: DataTypes.INTEGER,
			allowNull: false,
			defaultValue: NotificationType.Other,
		});
	}
}
