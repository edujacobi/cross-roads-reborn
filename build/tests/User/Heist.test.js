"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const GangHeists_1 = require("#core/database/GangHeists");
const Gang_1 = require("#core/models/Gang");
const Heist_1 = require("#core/models/Heist");
const User_1 = require("#core/models/User");
const Vault_1 = require("#core/models/Vault");
const GangHeistRepository_1 = require("#core/repositories/GangHeistRepository");
const Classes_1 = require("#core/types/Classes");
(0, vitest_1.describe)("main heist rewards", () => {
    (0, vitest_1.afterEach)(() => vitest_1.vi.restoreAllMocks());
    (0, vitest_1.it)("applies each player's robbery modifier without changing the gang share", async () => {
        vitest_1.vi.spyOn(Math, "random").mockReturnValue(0);
        vitest_1.vi.spyOn(Vault_1.Vault, "GetBalances").mockResolvedValue({ bank: 100_000, casino: 100_000 });
        const deductBank = vitest_1.vi.spyOn(Vault_1.Vault, "DeductBankFunds").mockResolvedValue();
        const deductCasino = vitest_1.vi.spyOn(Vault_1.Vault, "DeductCasinoFunds").mockResolvedValue();
        vitest_1.vi.spyOn(GangHeistRepository_1.GangHeistRepository, "GetByGangId").mockResolvedValue(GangHeists_1.GangHeists.build({
            gangId: 1,
            mission1Completed: false,
            mission2Completed: false,
            mission3Completed: false,
            heistWins: 0,
            heistLosses: 0,
            totalStolen: 0,
        }));
        vitest_1.vi.spyOn(GangHeistRepository_1.GangHeistRepository, "Update").mockResolvedValue();
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        vitest_1.vi.spyOn(gang, "Update").mockResolvedValue(true);
        const players = [Classes_1.ClassId.Entrepreneur, Classes_1.ClassId.Thief, Classes_1.ClassId.Attorney].map(classId => {
            const player = new User_1.User(String(classId));
            player.Class = classId;
            player.Attributes.Attack = 50;
            vitest_1.vi.spyOn(player, "Update").mockResolvedValue(true);
            return player;
        });
        const result = await Heist_1.Heist.ResolveMainHeist(gang, players);
        (0, vitest_1.expect)(result).toMatchObject({ success: true, stolenAmount: 10_000, shareAmount: 2_500 });
        (0, vitest_1.expect)(players.map(player => player.Money)).toEqual([1_875, 2_875, 2_500]);
        (0, vitest_1.expect)(players.map(player => player.Robbery.SuccessCount)).toEqual([1, 1, 1]);
        (0, vitest_1.expect)(gang.Money).toBe(2_500);
        (0, vitest_1.expect)(deductBank.mock.calls.concat(deductCasino.mock.calls)).toEqual([[10_000]]);
    });
});
//# sourceMappingURL=Heist.test.js.map