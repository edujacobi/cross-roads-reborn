import { type CreationOptional, DataTypes, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { sequelize } from "./Database";
import { createIdAttribute } from "./ModelAttributes";
import { NotificationType } from "#core/types/Notifications";

export class NotificationHistories extends Model<
	InferAttributes<NotificationHistories>,
	InferCreationAttributes<NotificationHistories>
> {
	declare id: CreationOptional<number>;
	declare userId: string;
	declare body: string;
	declare type: CreationOptional<NotificationType>;
	declare sourceEventKey: string | null;
	declare createdAt: Date;
	declare readAt: CreationOptional<Date | null>;
}

NotificationHistories.init(
	{
		...createIdAttribute(),
		userId: { type: DataTypes.STRING(18), allowNull: false },
		body: { type: DataTypes.TEXT, allowNull: false },
		type: { type: DataTypes.INTEGER, allowNull: false, defaultValue: NotificationType.Other },
		sourceEventKey: { type: DataTypes.STRING, allowNull: true },
		createdAt: { type: DataTypes.DATE, allowNull: false },
		readAt: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
	},
	{
		sequelize,
		tableName: "notification_histories",
		timestamps: false,
		indexes: [
			{ fields: ["userId", "createdAt", "id"] },
			{ fields: ["userId", "readAt", "createdAt"] },
			{ fields: ["createdAt"] },
			{ unique: true, fields: ["userId", "sourceEventKey"] },
		],
	},
);
