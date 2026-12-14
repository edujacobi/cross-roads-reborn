import { afterEach, describe, expect, it, vi } from "vitest";
import { GangHeists } from "#core/database/GangHeists";
import { Gang } from "#core/models/Gang";
import { Heist } from "#core/models/Heist";
import { User } from "#core/models/User";
import { Vault } from "#core/models/Vault";
import { GangHeistRepository } from "#core/repositories/GangHeistRepository";
import { ClassId } from "#core/types/Classes";

describe("main heist rewards", () => {
	afterEach(() => vi.restoreAllMocks());

	it("applies each player's robbery modifier without changing the gang share", async () => {
		vi.spyOn(Math, "random").mockReturnValue(0);
		vi.spyOn(Vault, "GetBalances").mockResolvedValue({ bank: 100_000, casino: 100_000 });
		const deductBank = vi.spyOn(Vault, "DeductBankFunds").mockResolvedValue();
		const deductCasino = vi.spyOn(Vault, "DeductCasinoFunds").mockResolvedValue();
		vi.spyOn(GangHeistRepository, "GetByGangId").mockResolvedValue(GangHeists.build({
			gangId: 1,
			mission1Completed: false,
			mission2Completed: false,
			mission3Completed: false,
			heistWins: 0,
			heistLosses: 0,
			totalStolen: 0,
		}));
		vi.spyOn(GangHeistRepository, "Update").mockResolvedValue();

		const gang = new Gang();
		gang.Id = 1;
		vi.spyOn(gang, "Update").mockResolvedValue(true);
		const players = [ClassId.Entrepreneur, ClassId.Thief, ClassId.Attorney].map(classId => {
			const player = new User(String(classId));
			player.Class = classId;
			player.Attributes.Attack = 50;
			vi.spyOn(player, "Update").mockResolvedValue(true);
			return player;
		});

		const result = await Heist.ResolveMainHeist(gang, players);

		expect(result).toMatchObject({ success: true, stolenAmount: 10_000, shareAmount: 2_500 });
		expect(players.map(player => player.Money)).toEqual([1_875, 2_875, 2_500]);
		expect(players.map(player => player.Robbery.SuccessCount)).toEqual([1, 1, 1]);
		expect(gang.Money).toBe(2_500);
		expect(deductBank.mock.calls.concat(deductCasino.mock.calls)).toEqual([[10_000]]);
	});
});
