import { Sequelize } from "sequelize";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Gang, GangPermission } from "#core/models/Gang";
import { GangBaseId } from "#core/types/GangBases";
import { sequelize } from "#core/database/Database";
import { gangResolvers } from "#api/graphql/resolvers/gangs";
import { SituationId } from "#core/types/Ids";

vi.mock("#core/database/Database", () => ({
	sequelize: new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false }),
}));

describe("gang base purchase", () => {
	beforeAll(async () => {
		await sequelize.query("CREATE TABLE \"gangs\" (\"id\" INTEGER PRIMARY KEY, \"baseId\" INTEGER NOT NULL, \"money\" INTEGER NOT NULL, \"updatedAt\" DATETIME)");
	});

	afterAll(async () => {
		await sequelize.close();
	});

	it("requires the edit permission, validates the base and charges only once", async () => {
		await sequelize.query("INSERT INTO \"gangs\" (\"id\", \"baseId\", \"money\") VALUES (1, 0, 2000000), (2, 0, 999999), (3, 0, 2000000)");
		const gang = new Gang();
		gang.Id = 1;
		gang.Members = [{ UserId: "editor", Nickname: "Editor", RoleId: 1, PermissionCount: 1, RoleName: "Editor", Deposit: { Time: new Date(), Amount: 0 } }];
		gang.Roles = [{ Id: 1, Name: "Editor", Permissions: [GangPermission.EditGang] }];

		await expect(gang.BuyBase("outsider", GangBaseId.Airport)).resolves.toBe("permission");
		await expect(gang.BuyBase("editor", GangBaseId.None)).resolves.toBe("invalidBase");
		await expect(gang.BuyBase("editor", 999)).resolves.toBe("invalidBase");
		await expect(gang.BuyBase("editor", GangBaseId.Airport)).resolves.toBe("success");
		await expect(gang.BuyBase("editor", GangBaseId.Bunker)).resolves.toBe("unavailable");
		gang.Id = 2;
		await expect(gang.BuyBase("editor", GangBaseId.Bunker)).resolves.toBe("unavailable");
		gang.Id = 3;
		const concurrent = await Promise.all([
			gang.BuyBase("editor", GangBaseId.Airport),
			gang.BuyBase("editor", GangBaseId.Bunker),
		]);
		expect(concurrent.sort()).toEqual(["success", "unavailable"]);

		const [rows] = await sequelize.query("SELECT \"id\", \"baseId\", \"money\" FROM \"gangs\" ORDER BY \"id\"");
		expect(rows.slice(0, 2)).toEqual([
			{ id: 1, baseId: GangBaseId.Airport, money: 1_000_000 },
			{ id: 2, baseId: GangBaseId.None, money: 999_999 },
		]);
		expect(rows[2]).toMatchObject({ id: 3, money: 1_000_000 });
	});

	it("enforces permission through the GraphQL mutation", async () => {
		const gang = new Gang();
		gang.Id = 1;
		const getGang = vi.spyOn(Gang, "GetById").mockResolvedValue(gang);
		try {
			const result = await gangResolvers.Mutation.buyGangBase(null, { gangId: "1", baseId: GangBaseId.Airport }, {
				user: { userId: "outsider", username: "Outsider", avatar: null, role: "PLAYER", situationId: SituationId.Idling },
			});
			expect(result).toEqual({ success: false, message: "Você não tem permissão para editar esta gangue." });
		}
		finally {
			getGang.mockRestore();
		}
	});
});
