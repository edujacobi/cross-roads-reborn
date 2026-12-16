"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const vitest_1 = require("vitest");
const Gang_1 = require("#core/models/Gang");
const GangBases_1 = require("#core/types/GangBases");
const Database_1 = require("#core/database/Database");
const gangs_1 = require("#api/graphql/resolvers/gangs");
const Ids_1 = require("#core/types/Ids");
const Gangs_1 = require("#core/database/Gangs");
const GangRepository_1 = require("#core/repositories/GangRepository");
const GangMemberRepository_1 = require("#core/repositories/GangMemberRepository");
const GangRoleRepository_1 = require("#core/repositories/GangRoleRepository");
const UserRepository_1 = require("#core/repositories/UserRepository");
const GangColors_1 = require("#core/types/GangColors");
vitest_1.vi.mock("#core/database/Database", () => ({
    sequelize: new sequelize_1.Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false }),
}));
(0, vitest_1.describe)("gang base purchase", () => {
    (0, vitest_1.beforeAll)(async () => {
        await Database_1.sequelize.query("CREATE TABLE \"gangs\" (\"id\" INTEGER PRIMARY KEY, \"baseId\" INTEGER NOT NULL, \"money\" INTEGER NOT NULL, \"updatedAt\" DATETIME)");
    });
    (0, vitest_1.afterAll)(async () => {
        await Database_1.sequelize.close();
    });
    (0, vitest_1.it)("requires the edit permission, validates the base and charges only once", async () => {
        await Database_1.sequelize.query("INSERT INTO \"gangs\" (\"id\", \"baseId\", \"money\") VALUES (1, 0, 2000000), (2, 0, 999999), (3, 0, 2000000)");
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.Members = [{ UserId: "editor", Nickname: "Editor", RoleId: 1, PermissionCount: 1, RoleName: "Editor", Deposit: { Time: new Date(), Amount: 0 } }];
        gang.Roles = [{ Id: 1, Name: "Editor", Permissions: [Gang_1.GangPermission.EditGang] }];
        await (0, vitest_1.expect)(gang.BuyBase("outsider", GangBases_1.GangBaseId.Airport)).resolves.toBe("permission");
        await (0, vitest_1.expect)(gang.BuyBase("editor", GangBases_1.GangBaseId.None)).resolves.toBe("invalidBase");
        await (0, vitest_1.expect)(gang.BuyBase("editor", 999)).resolves.toBe("invalidBase");
        await (0, vitest_1.expect)(gang.BuyBase("editor", GangBases_1.GangBaseId.Airport)).resolves.toBe("success");
        await (0, vitest_1.expect)(gang.BuyBase("editor", GangBases_1.GangBaseId.Bunker)).resolves.toBe("unavailable");
        gang.Id = 2;
        await (0, vitest_1.expect)(gang.BuyBase("editor", GangBases_1.GangBaseId.Bunker)).resolves.toBe("unavailable");
        gang.Id = 3;
        const concurrent = await Promise.all([
            gang.BuyBase("editor", GangBases_1.GangBaseId.Airport),
            gang.BuyBase("editor", GangBases_1.GangBaseId.Bunker),
        ]);
        (0, vitest_1.expect)(concurrent.sort()).toEqual(["success", "unavailable"]);
        const [rows] = await Database_1.sequelize.query("SELECT \"id\", \"baseId\", \"money\" FROM \"gangs\" ORDER BY \"id\"");
        (0, vitest_1.expect)(rows.slice(0, 2)).toEqual([
            { id: 1, baseId: GangBases_1.GangBaseId.Airport, money: 1_000_000 },
            { id: 2, baseId: GangBases_1.GangBaseId.None, money: 999_999 },
        ]);
        (0, vitest_1.expect)(rows[2]).toMatchObject({ id: 3, money: 1_000_000 });
    });
    (0, vitest_1.it)("enforces permission through the GraphQL mutation", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        const getGang = vitest_1.vi.spyOn(Gang_1.Gang, "GetById").mockResolvedValue(gang);
        try {
            const result = await gangs_1.gangResolvers.Mutation.buyGangBase(null, { gangId: "1", baseId: GangBases_1.GangBaseId.Airport }, {
                user: { userId: "outsider", username: "Outsider", avatar: null, role: "PLAYER", situationId: Ids_1.SituationId.Idling },
            });
            (0, vitest_1.expect)(result).toEqual({ success: false, message: "Você não tem permissão para editar esta gangue." });
        }
        finally {
            getGang.mockRestore();
        }
    });
    (0, vitest_1.it)("exposes the shipment cooldown only to users allowed to view shipment details", async () => {
        const lastShipmentCancelled = new Date();
        const gang = Gangs_1.Gangs.build({
            id: 1, name: "Gang", acronym: "G", leaderId: "leader", baseId: GangBases_1.GangBaseId.Airport,
            level: 1, money: 1_000_000, experience: 0, color: GangColors_1.GangColorId.Grey,
            image: null, description: "", createdAt: new Date(), shipmentArrivesAt: null,
            lastShipmentSuccess: null, lastShipmentCancelled,
        });
        const spies = [
            vitest_1.vi.spyOn(GangRepository_1.GangRepository, "FindById").mockResolvedValue(gang),
            vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindAllByGang").mockResolvedValue([]),
            vitest_1.vi.spyOn(GangRoleRepository_1.GangRoleRepository, "FindAllByGangId").mockResolvedValue([]),
            vitest_1.vi.spyOn(UserRepository_1.UserRepository, "FindById").mockResolvedValue(null),
        ];
        try {
            const context = (userId) => ({
                user: { userId, username: userId, avatar: null, role: "PLAYER", situationId: Ids_1.SituationId.Idling },
            });
            const leader = await gangs_1.gangResolvers.Query.gang(null, { id: "1" }, context("leader"));
            const outsider = await gangs_1.gangResolvers.Query.gang(null, { id: "1" }, context("outsider"));
            (0, vitest_1.expect)(leader?.importCooldownEndsAt).toBe(new Date(lastShipmentCancelled.getTime() + 6 * 3_600_000).toISOString());
            (0, vitest_1.expect)(leader?.canStartImport).toBe(false);
            (0, vitest_1.expect)(outsider?.importCooldownEndsAt).toBeNull();
        }
        finally {
            spies.forEach(spy => spy.mockRestore());
        }
    });
});
//# sourceMappingURL=GangBasePurchase.test.js.map