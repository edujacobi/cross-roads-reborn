import { DataTypes, QueryTypes, type Sequelize } from "sequelize";
import { sequelize } from "#core/database/Database";
import { Gang } from "#core/models/Gang";

type ExistingGangMember = {
	userId: string;
	joinedAt: Date | string;
	depositTime: Date | string;
	depositAmount: number;
};

function toDate(value: Date | string): Date {
	return value instanceof Date ? value : new Date(value);
}

export async function migrateGangDepositCooldowns(
	database: Sequelize = sequelize,
): Promise<void> {
	const queryInterface = database.getQueryInterface();
	const tables = await queryInterface.showAllTables();

	if (!tables.includes("gang_deposit_cooldowns")) {
		await queryInterface.createTable("gang_deposit_cooldowns", {
			userId: {
				type: new DataTypes.STRING(18),
				primaryKey: true,
				allowNull: false,
				references: { model: "users", key: "id" },
				onDelete: "CASCADE",
			},
			lastDepositAt: {
				type: DataTypes.DATE,
				allowNull: false,
				defaultValue: DataTypes.NOW,
			},
		});
	}

	const members = await database.query<ExistingGangMember>(
		`SELECT "userId", "joinedAt", "depositTime", "depositAmount"
		FROM "gangmembers"`,
		{ type: QueryTypes.SELECT },
	);

	await database.transaction(async transaction => {
		for (const member of members) {
			const lastDepositAt = member.depositAmount > 0
				? new Date(toDate(member.depositTime).getTime() - Gang.TIME_BETWEEN_DEPOSITS * 60 * 60_000)
				: toDate(member.joinedAt);
			await database.query(
				`INSERT OR IGNORE INTO "gang_deposit_cooldowns" ("userId", "lastDepositAt")
				VALUES (:userId, :lastDepositAt)`,
				{
					replacements: { userId: member.userId, lastDepositAt },
					transaction,
				},
			);
		}
	});
}
