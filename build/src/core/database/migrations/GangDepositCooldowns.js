"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.migrateGangDepositCooldowns = migrateGangDepositCooldowns;
const sequelize_1 = require("sequelize");
const Database_1 = require("#core/database/Database");
const Gang_1 = require("#core/models/Gang");
function toDate(value) {
    return value instanceof Date ? value : new Date(value);
}
async function migrateGangDepositCooldowns(database = Database_1.sequelize) {
    const queryInterface = database.getQueryInterface();
    const tables = await queryInterface.showAllTables();
    if (!tables.includes("gang_deposit_cooldowns")) {
        await queryInterface.createTable("gang_deposit_cooldowns", {
            userId: {
                type: new sequelize_1.DataTypes.STRING(18),
                primaryKey: true,
                allowNull: false,
                references: { model: "users", key: "id" },
                onDelete: "CASCADE",
            },
            lastDepositAt: {
                type: sequelize_1.DataTypes.DATE,
                allowNull: false,
                defaultValue: sequelize_1.DataTypes.NOW,
            },
        });
    }
    const members = await database.query(`SELECT "userId", "joinedAt", "depositTime", "depositAmount"
		FROM "gangmembers"`, { type: sequelize_1.QueryTypes.SELECT });
    await database.transaction(async (transaction) => {
        for (const member of members) {
            const lastDepositAt = member.depositAmount > 0
                ? new Date(toDate(member.depositTime).getTime() - Gang_1.Gang.TIME_BETWEEN_DEPOSITS * 60 * 60_000)
                : toDate(member.joinedAt);
            await database.query(`INSERT OR IGNORE INTO "gang_deposit_cooldowns" ("userId", "lastDepositAt")
				VALUES (:userId, :lastDepositAt)`, {
                replacements: { userId: member.userId, lastDepositAt },
                transaction,
            });
        }
    });
}
//# sourceMappingURL=GangDepositCooldowns.js.map