"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const vitest_1 = require("vitest");
const GangDepositCooldowns_1 = require("#core/database/migrations/GangDepositCooldowns");
(0, vitest_1.describe)("Gang deposit cooldown migration", () => {
    (0, vitest_1.it)("backfills current members and preserves newer cooldown records on rerun", async () => {
        const database = new sequelize_1.Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false });
        const joinedAt = new Date("2026-12-01T10:00:00.000Z");
        const depositedAt = new Date("2026-12-02T10:00:00.000Z");
        const nextDepositAt = new Date(depositedAt.getTime() + 12 * 60 * 60_000);
        try {
            await database.getQueryInterface().createTable("users", {
                id: { type: sequelize_1.DataTypes.STRING(18), primaryKey: true },
            });
            await database.getQueryInterface().createTable("gangmembers", {
                userId: { type: sequelize_1.DataTypes.STRING(18), primaryKey: true },
                joinedAt: { type: sequelize_1.DataTypes.DATE, allowNull: false },
                depositTime: { type: sequelize_1.DataTypes.DATE, allowNull: false },
                depositAmount: { type: sequelize_1.DataTypes.INTEGER, allowNull: false },
            });
            await database.query(`INSERT INTO "users" ("id") VALUES ('member-with-deposit'), ('new-member')`);
            await database.query(`INSERT INTO "gangmembers" ("userId", "joinedAt", "depositTime", "depositAmount")
				VALUES
					('member-with-deposit', :joinedAt, :nextDepositAt, 5000),
					('new-member', :joinedAt, :nextDepositAt, 0)`, { replacements: { joinedAt, nextDepositAt } });
            await (0, GangDepositCooldowns_1.migrateGangDepositCooldowns)(database);
            const rows = await database.query(`SELECT "userId", "lastDepositAt" FROM "gang_deposit_cooldowns" ORDER BY "userId"`, { type: sequelize_1.QueryTypes.SELECT });
            (0, vitest_1.expect)(rows.map(row => [row.userId, new Date(row.lastDepositAt).toISOString()])).toEqual([
                ["member-with-deposit", depositedAt.toISOString()],
                ["new-member", joinedAt.toISOString()],
            ]);
            const laterDeposit = new Date("2026-12-02T11:00:00.000Z");
            await database.query(`UPDATE "gang_deposit_cooldowns"
				SET "lastDepositAt" = :laterDeposit
				WHERE "userId" = 'member-with-deposit'`, { replacements: { laterDeposit } });
            await (0, GangDepositCooldowns_1.migrateGangDepositCooldowns)(database);
            const [member] = await database.query(`SELECT "lastDepositAt" FROM "gang_deposit_cooldowns"
				WHERE "userId" = 'member-with-deposit'`, { type: sequelize_1.QueryTypes.SELECT });
            (0, vitest_1.expect)(new Date(member.lastDepositAt).toISOString()).toBe(laterDeposit.toISOString());
        }
        finally {
            await database.close();
        }
    });
});
//# sourceMappingURL=GangDepositCooldownMigration.test.js.map