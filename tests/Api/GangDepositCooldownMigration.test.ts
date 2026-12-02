import { DataTypes, QueryTypes, Sequelize } from "sequelize";
import { describe, expect, it } from "vitest";
import { migrateGangDepositCooldowns } from "#core/database/migrations/GangDepositCooldowns";

describe("Gang deposit cooldown migration", () => {
	it("backfills current members and preserves newer cooldown records on rerun", async () => {
		const database = new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false });
		const joinedAt = new Date("2026-12-01T10:00:00.000Z");
		const depositedAt = new Date("2026-12-02T10:00:00.000Z");
		const nextDepositAt = new Date(depositedAt.getTime() + 12 * 60 * 60_000);

		try {
			await database.getQueryInterface().createTable("users", {
				id: { type: DataTypes.STRING(18), primaryKey: true },
			});
			await database.getQueryInterface().createTable("gangmembers", {
				userId: { type: DataTypes.STRING(18), primaryKey: true },
				joinedAt: { type: DataTypes.DATE, allowNull: false },
				depositTime: { type: DataTypes.DATE, allowNull: false },
				depositAmount: { type: DataTypes.INTEGER, allowNull: false },
			});
			await database.query(
				`INSERT INTO "users" ("id") VALUES ('member-with-deposit'), ('new-member')`,
			);
			await database.query(
				`INSERT INTO "gangmembers" ("userId", "joinedAt", "depositTime", "depositAmount")
				VALUES
					('member-with-deposit', :joinedAt, :nextDepositAt, 5000),
					('new-member', :joinedAt, :nextDepositAt, 0)`,
				{ replacements: { joinedAt, nextDepositAt } },
			);

			await migrateGangDepositCooldowns(database);

			const rows = await database.query<{ userId: string; lastDepositAt: string }>(
				`SELECT "userId", "lastDepositAt" FROM "gang_deposit_cooldowns" ORDER BY "userId"`,
				{ type: QueryTypes.SELECT },
			);
			expect(rows.map(row => [row.userId, new Date(row.lastDepositAt).toISOString()])).toEqual([
				["member-with-deposit", depositedAt.toISOString()],
				["new-member", joinedAt.toISOString()],
			]);

			const laterDeposit = new Date("2026-12-02T11:00:00.000Z");
			await database.query(
				`UPDATE "gang_deposit_cooldowns"
				SET "lastDepositAt" = :laterDeposit
				WHERE "userId" = 'member-with-deposit'`,
				{ replacements: { laterDeposit } },
			);
			await migrateGangDepositCooldowns(database);

			const [member] = await database.query<{ lastDepositAt: string }>(
				`SELECT "lastDepositAt" FROM "gang_deposit_cooldowns"
				WHERE "userId" = 'member-with-deposit'`,
				{ type: QueryTypes.SELECT },
			);
			expect(new Date(member.lastDepositAt).toISOString()).toBe(laterDeposit.toISOString());
		}
		finally {
			await database.close();
		}
	});
});
