import { Sequelize } from "sequelize";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Gang, GangPermission } from "#core/models/Gang";
import { GangBaseId } from "#core/types/GangBases";
import { sequelize } from "#core/database/Database";
import { gangResolvers } from "#api/graphql/resolvers/gangs";
import { SituationId } from "#core/types/Ids";
import { Gangs } from "#core/database/Gangs";
import { GangRepository } from "#core/repositories/GangRepository";
import { GangMemberRepository } from "#core/repositories/GangMemberRepository";
import { GangRoleRepository } from "#core/repositories/GangRoleRepository";
import { UserRepository } from "#core/repositories/UserRepository";
import { GangColorId } from "#core/types/GangColors";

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

	it("exposes the shipment cooldown only to users allowed to view shipment details", async () => {
		const lastShipmentCancelled = new Date();
		const gang = Gangs.build({
			id: 1, name: "Gang", acronym: "G", leaderId: "leader", baseId: GangBaseId.Airport,
			level: 1, money: 1_000_000, experience: 0, color: GangColorId.Grey,
			image: null, description: "", createdAt: new Date(), shipmentArrivesAt: null,
			lastShipmentSuccess: null, lastShipmentCancelled,
		});
		const spies = [
			vi.spyOn(GangRepository, "FindById").mockResolvedValue(gang),
			vi.spyOn(GangMemberRepository, "FindAllByGang").mockResolvedValue([]),
			vi.spyOn(GangRoleRepository, "FindAllByGangId").mockResolvedValue([]),
			vi.spyOn(UserRepository, "FindById").mockResolvedValue(null),
		];
		try {
			const context = (userId: string) => ({
				user: { userId, username: userId, avatar: null, role: "PLAYER" as const, situationId: SituationId.Idling },
			});
			const leader = await gangResolvers.Query.gang(null, { id: "1" }, context("leader"));
			const outsider = await gangResolvers.Query.gang(null, { id: "1" }, context("outsider"));

			expect(leader?.importCooldownEndsAt).toBe(new Date(lastShipmentCancelled.getTime() + 6 * 3_600_000).toISOString());
			expect(leader?.canStartImport).toBe(false);
			expect(outsider?.importCooldownEndsAt).toBeNull();
		}
		finally {
			spies.forEach(spy => spy.mockRestore());
		}
	});
});
