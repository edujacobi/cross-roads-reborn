import { type CreationOptional, DataTypes, type ForeignKey, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { sequelize } from "./Database";
import { Users } from "./Users";

export class GangDepositCooldowns extends Model<
	InferAttributes<GangDepositCooldowns>,
	InferCreationAttributes<GangDepositCooldowns>
> {
	declare userId: ForeignKey<Users["id"]>;
	declare lastDepositAt: CreationOptional<Date>;
}

GangDepositCooldowns.init(
	{
		userId: {
			type: new DataTypes.STRING(18),
			primaryKey: true,
			allowNull: false,
			references: {
				model: Users,
				key: "id",
			},
			onDelete: "CASCADE",
		},
		lastDepositAt: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
	},
	{
		sequelize,
		tableName: "gang_deposit_cooldowns",
		timestamps: false,
	},
);

export default GangDepositCooldowns;
