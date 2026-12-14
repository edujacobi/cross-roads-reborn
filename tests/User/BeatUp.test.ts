import { describe, it, expect, vi, beforeEach } from "vitest";
import { User } from "#core/models/User";
import { Language } from "#core/models/Language";
import { JobId } from "#core/types/Jobs";
import { ClassId } from "#core/types/Classes";
import { BeatUp } from "#core/models/BeatUp";
import { ScavengeId } from "#core/types/Scavenge";
import { ItemId } from "#core/types/Ids";
import { ItemList, type UserItem } from "#core/types/Items";
import { LocationId } from "#core/types/Locations";
import { Friendship } from "#core/models/Friendship";

// --- Global Mocks ---

vi.mock("#core/database/Users", () => ({
	Users: {
		update: vi.fn(),
		findOne: vi.fn(),
		findByPk: vi.fn(() => Promise.resolve({ class: ClassId.Entrepreneur, nickname: "OtherUser" })),
		findAll: vi.fn(() => Promise.resolve([])),
	},
}));

describe("BeatUp", () => {
	let user: User;
	let defender: User;

	beforeEach(() => {
		vi.clearAllMocks();
		vi.spyOn(Friendship, "CanDirectlyAttack").mockResolvedValue(null);
		user = new User("123", Language.English);
		user.Nickname = "TestUser";
		user.Class = ClassId.Entrepreneur;
		user.Money = 5_000;

		defender = new User("456", Language.English);
		defender.Nickname = "Defender";
		defender.Class = ClassId.Entrepreneur;
		defender.Money = 5_000;
	});

	describe("When testing if user can beat up", () => {
		beforeEach(async () => {
			user.Items = [ItemList[ItemId.Knife] as UserItem];
			defender.Items = [ItemList[ItemId.Knife] as UserItem];
			defender.Items[0].RemainingTime = new Date(Date.now() + 8 * 24 * 60 * 60 * 1000);
			vi.spyOn(defender, "GetAllItems").mockImplementation(async () => defender.Items);
		});

		it("Should fail if attacker is defender", async () => {
			const beatUp = new BeatUp(user, user);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("yourself");
		});

		it("waits for attribute refreshes before validating combat stats", async () => {
			let resolveAttackerRefresh!: () => void;
			const attackerRefresh = new Promise<void>(resolve => {
				resolveAttackerRefresh = resolve;
			});
			user.Attributes.Attack = 0;
			defender.Attributes.Attack = 10;

			const attackerAttributes = vi.spyOn(user, "GetAttributes").mockImplementation(async () => {
				await attackerRefresh;
				user.Attributes.Attack = 10;
				user.BestGun = ItemList[ItemId.Knife] as UserItem;
			});
			const defenderAttributes = vi.spyOn(defender, "GetAttributes").mockImplementation(async () => {
				defender.Attributes.Attack = 10;
				defender.BestGun = ItemList[ItemId.Knife] as UserItem;
			});

			const validation = new BeatUp(user, defender).CanBeatUser();
			expect(attackerAttributes).toHaveBeenCalledOnce();
			expect(defenderAttributes).not.toHaveBeenCalled();

			resolveAttackerRefresh();
			await expect(validation).resolves.toMatchObject({ canBeat: true });
			expect(defenderAttributes).toHaveBeenCalledOnce();
		});

		it("propagates attribute refresh failures", async () => {
			const error = new Error("attribute refresh failed");
			vi.spyOn(user, "GetAttributes").mockRejectedValue(error);

			await expect(new BeatUp(user, defender).CanBeatUser()).rejects.toBe(error);
		});

		it("Should fail if attacker and defender are in same gang", async () => {
			user.GangId = 1;
			defender.GangId = 1;
			const beatUp = new BeatUp(user, defender);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("gang");
		});

		it("blocks beat-ups when friendship mode protects both players", async () => {
			vi.mocked(Friendship.CanDirectlyAttack).mockResolvedValue("PEACEFUL");

			const result = await new BeatUp(user, defender).CanBeatUser();

			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("Peaceful");
		});

		it("Should fail if defender has no nickname", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Nickname = "";
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("nickname");
		});

		it("Should fail if defender has no class", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Class = ClassId.None;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("class");
		});

		it("Should fail if the last non-consumable item expired more than a week ago", async () => {
			defender.Items = [ItemList[ItemId.Grenade] as UserItem];
			vi.mocked(defender.GetAllItems).mockResolvedValue([
				{
					...ItemList[ItemId.Knife],
					RemainingTime: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
				} as UserItem,
				{
					...ItemList[ItemId.Grenade],
					RemainingTime: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
				} as UserItem,
			]);
			const beatUp = new BeatUp(user, defender);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("inactive");
		});

		it("Should fail if attacker without weapon", async () => {
			user.Items = [];
			await user.GetAttributes(true);
			const beatUp = new BeatUp(user, defender);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("weapon");
		});

		it("Should fail if defender too strong", async () => {
			user.Items = [ItemList[ItemId.Knife] as UserItem];
			defender.Items = [ItemList[ItemId.Bazooka] as UserItem];

			const beatUp = new BeatUp(user, defender);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("current weapons");
		});

		it("Should fail if attacker is scavenging", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Scavenge.IsScavengingId = ScavengeId.AlienShip;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("scavenging");
		});

		it("Should fail if defender is scavenging", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Scavenge.IsScavengingId = ScavengeId.AlienShip;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("scavenging");
		});

		it("Should fail if attacker is working", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Job.Id = JobId.Bodyguard;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("working");
		});

		it("Should fail if defender is working", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Job.Id = JobId.Bodyguard;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("working");
		});

		it("Should fail if attacker is in prison but defender is not", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Prison.Time = new Date(Date.now() + 3_600_000);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("prison");
		});

		it("Should fail if defender is in prison but attacker is not", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Prison.Time = new Date(Date.now() + 3_600_000);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("prison");
		});

		it("Should fail if attacker is wanted by the police", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Wanted.Time = new Date(Date.now() + 3_600_000);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("wanted");
		});

		it("Should fail if attacker is in hospital", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Hospital.Time = new Date(Date.now() + 3_600_000);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("hospital");
		});

		it("Should fail if defender is in hospital", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Hospital.Time = new Date(Date.now() + 3_600_000);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("hospital");
		});

		it("Should fail if attacker is in casino game", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Casino.IsInGame = true;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("casino");
		});

		it("Should fail if defender is in casino game", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Casino.IsInGame = true;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("casino");
		});

		it("Should fail if beat up is in cooldown", async () => {
			const beatUp = new BeatUp(user, defender);
			user.BeatUp.Time = new Date(Date.now() + 3_600_000);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("beat again");
		});

		it("Should fail if already beating", async () => {
			const beatUp = new BeatUp(user, defender);
			user.BeatUp.IsBeatingId = "123";
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("beating");
		});

		it("Should fail if already being beaten", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.BeatUp.IsBeingBeatUpById = "123";
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("beated");
		});

		it("Should fail if defender is in beating", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.BeatUp.IsBeatingId = "123";
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("beating");
		});

		it("Should fail if defender is being beaten", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.BeatUp.IsBeingBeatUpById = "123";
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("beated");
		});

		it("Should fail if already robbing", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Robbery.IsRobbingId = "123";
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("robbing");
		});

		it("Should fail if already being robbed", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Robbery.IsBeingRobbedById = "123";
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("robbed");
		});

		it("Should fail if defender is in robbing", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Robbery.IsRobbingId = "123";
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("robbing");
		});

		it("Should fail if defender is being robbed", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Robbery.IsBeingRobbedById = "123";
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("robbed");
		});

		it("Should fail if attacker is robbing location", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Robbery.IsRobbingLocationId = LocationId.ArmyDepot;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("robbing");
		});

		it("Should fail if defender is robbing location", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Robbery.IsRobbingLocationId = LocationId.ArmyDepot;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("robbing");
		});

		it("Should fail if attacker is escaping prison", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Escape.Time = new Date(Date.now() + 3_600_000);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("escape");
		});

		it("Should fail if defender is escaping prison", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Escape.Time = new Date(Date.now() + 3_600_000);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("escape");
		});

		it("Should fail if attacker is defending investment", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Robbery.InvestmentIsDefending = true;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("investment");
		});

		it("Should fail if attacker is participating in gang action", async () => {
			const beatUp = new BeatUp(user, defender);
			user.Robbery.ParticipatingInGangAction = true;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("gang action");
		});

		it("Should fail if defender is defending investment", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Robbery.InvestmentIsDefending = true;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("investment");
		});

		it("Should fail if defender is participating in gang action", async () => {
			const beatUp = new BeatUp(user, defender);
			defender.Robbery.ParticipatingInGangAction = true;
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(false);
			expect(result.message).toContain("gang action");
		});

		it("Should allow a target whose last item expired less than a week ago", async () => {
			defender.Items = [];
			vi.mocked(defender.GetAllItems).mockResolvedValue([
				{
					...ItemList[ItemId.Knife],
					RemainingTime: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
				} as UserItem,
				{
					...ItemList[ItemId.Pistol],
					RemainingTime: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
				} as UserItem,
			]);
			const beatUp = new BeatUp(user, defender);
			const result = await beatUp.CanBeatUser();
			expect(result.canBeat).toBe(true);
		});
	});
});
