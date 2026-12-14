import { buildSchema, graphql } from "graphql";
import { createSchema } from "graphql-yoga";
import { describe, expect, it, vi } from "vitest";
import { setClient } from "#bot/client";
import { typeDefs } from "#api/graphql/schema";
import { resolvers } from "#api/graphql/resolvers";
import { Gang } from "#core/models/Gang";
import { NotificationHistory } from "#core/models/NotificationHistory";
import { User } from "#core/models/User";
import { GangRepository } from "#core/repositories/GangRepository";
import { GangMemberRepository } from "#core/repositories/GangMemberRepository";
import { GangRoleRepository } from "#core/repositories/GangRoleRepository";
import { UserRepository } from "#core/repositories/UserRepository";
import { GangBaseId } from "#core/types/GangBases";
import { GangColorId } from "#core/types/GangColors";
import { GangRecruitmentType } from "#core/types/GangRecruitment";
import { getWeeklyTarget } from "#core/types/Heist";
import { MultiplayerSession } from "#core/models/MultiplayerSession";

describe("GraphQL schema", () => {
	it("exposes henchman hospitalization only to investment owners", () => {
		const investment = {
			id: 7,
			defense: 10,
			nextPaymentValue: "Cr$ 1.000",
			henchmanEndsAt: "2026-12-15T12:00:00.000Z",
			henchmanHospitalized: true,
		};
		const user = { id: "owner", investment };
		const resolveInvestment = resolvers.UserDetail.investment;

		expect(resolveInvestment(user, {}, {
			user: { userId: "owner", username: "Owner", avatar: null, role: "PLAYER", situationId: 0 },
		})).toEqual(investment);
		expect(resolveInvestment(user, {}, {
			user: { userId: "viewer", username: "Viewer", avatar: null, role: "PLAYER", situationId: 0 },
		})).toMatchObject({
			henchmanEndsAt: null,
			henchmanHospitalized: null,
		});
	});

	it("only exposes investment yield to the session target", () => {
		const resolveInvestmentYield = resolvers.MultiplayerSession.investmentYield;
		const session = { targetId: "defender", investmentYield: 25_000 };

		expect(MultiplayerSession.GetInvestmentYieldForViewer(session, "defender")).toBe(25_000);
		expect(MultiplayerSession.GetInvestmentYieldForViewer(session, "attacker")).toBeNull();
		expect(resolveInvestmentYield(session, {}, {
			user: { userId: "defender", username: "Defender", avatar: null, role: "PLAYER", situationId: 0 },
		})).toBe(25_000);
		expect(resolveInvestmentYield(session, {}, {
			user: { userId: "attacker", username: "Attacker", avatar: null, role: "PLAYER", situationId: 0 },
		})).toBeNull();
		expect(resolveInvestmentYield(session, {}, { user: null })).toBeNull();
	});

	it("routes gang recruitment queries to their authenticated resolvers", async () => {
		const schema = createSchema({ typeDefs, resolvers });

		for (const name of [
			"gangRecruitmentBoard",
			"myActiveGangJoinRequest",
			"myGangJoinRequestsHistory",
			"gangJoinRequests",
		]) {
			const resolve = schema.getQueryType()?.getFields()[name].resolve;
			expect(resolve).toBeDefined();
			await expect(resolve!(null, {}, { user: null }, undefined!))
				.rejects.toThrow("Autenticação necessária para realizar esta ação.");
		}
	});

	it("lists and resolves only authenticated users' gang invitations", async () => {
		const invite = {
			id: 14,
			gangId: 2,
			inviterUserId: "inviter",
			createdAt: new Date("2026-12-02T10:00:00.000Z"),
		};
		const player = { userId: "player", username: "Player", avatar: null, role: "PLAYER" as const, situationId: 0 };
		const gang = new Gang();
		gang.Id = 2;
		gang.Name = "Riverside";
		gang.Acronym = "RIV";
		const targetUser = new User("player");
		targetUser.Money = 100;
		const getPendingInvites = vi.spyOn(NotificationHistory, "GetPendingGangInvites").mockResolvedValue([invite]);
		const getBasicGang = vi.spyOn(Gang, "GetBasicById").mockResolvedValue(gang);
		const resolveInvite = vi.spyOn(NotificationHistory, "ResolveGangInvite").mockResolvedValue(invite);
		const getGang = vi.spyOn(Gang, "GetById").mockResolvedValue(gang);
		const getUser = vi.spyOn(User.prototype, "GetInfo").mockResolvedValue(targetUser);
		const canInvite = vi.spyOn(gang, "CanInvite").mockReturnValue(true);
		const joinCost = vi.spyOn(gang, "GetJoinCost").mockReturnValue(75);
		vi.spyOn(gang, "GetJoinCooldownEnd").mockResolvedValue(null);
		const acceptInvite = vi.spyOn(gang, "AcceptInvite").mockResolvedValue(true);

		try {
			await expect(resolvers.Query.myGangInvites(null, {}, { user: player })).resolves.toEqual([
				{
					notificationId: "14",
					gangId: "2",
					gangName: "Riverside",
					gangAcronym: "RIV",
					joinCost: 75,
				},
			]);
			expect(getPendingInvites).toHaveBeenCalledWith("player");
			expect(getBasicGang).toHaveBeenCalledWith(2);
			expect(joinCost).toHaveBeenCalled();
			await expect(resolvers.Query.myGangInvites(null, {}, { user: null }))
				.rejects.toThrow("Autenticação necessária");

			await expect(resolvers.Mutation.respondToGangInvite(
				null,
				{ notificationId: "14", accept: false },
				{ user: player },
			)).resolves.toMatchObject({ success: true });
			expect(resolveInvite).toHaveBeenCalledWith("player", 14);

			await expect(resolvers.Mutation.respondToGangInvite(
				null,
				{ notificationId: "14", accept: true },
				{ user: player },
			)).resolves.toMatchObject({ success: true, message: "Você entrou na gangue **Riverside**." });
			expect(getGang).toHaveBeenCalledWith(2);
			expect(getUser).toHaveBeenCalledOnce();
			expect(canInvite).toHaveBeenCalledWith("inviter");
			expect(acceptInvite).toHaveBeenCalledWith(targetUser);
		}
		finally {
			vi.restoreAllMocks();
		}
	});

	it("returns paginated, available gangs using the web board data contract", async () => {
		const gang = {
			id: 2,
			name: "Gang 2",
			acronym: "G2",
			description: "Description",
			level: 1,
			image: null,
			color: GangColorId.Blue,
			baseId: GangBaseId.Bunker,
			recruitmentType: GangRecruitmentType.Open,
			membersCount: 2,
		};
		const findGangs = vi.spyOn(GangRepository, "FindRecruitingGangs").mockResolvedValue({
			entries: [gang],
			total: 1,
		});

		try {
			const result = await resolvers.Query.gangRecruitmentBoard(
				null,
				{ limit: 1, offset: 0, sortBy: "membersCount", sortOrder: "DESC" },
				{ user: { userId: "player", username: "Player", avatar: null, role: "PLAYER", situationId: 0 } },
			);

			expect(result).toEqual({
				total: 1,
				entries: [
					expect.objectContaining({
						id: "2",
						color: "#448AFF",
						baseId: GangBaseId.Bunker,
						membersCount: 2,
						maxMembers: 11,
						recruitmentType: "OPEN",
					}),
				],
			});
			expect(findGangs).toHaveBeenCalledWith(undefined, undefined, "membersCount", "DESC", 1, 0);
		}
		finally {
			findGangs.mockRestore();
		}
	});

	it("only returns gang deposit details to members and developers", async () => {
		const depositTime = new Date("2026-10-30T12:00:00.000Z");
		const client = setClient();
		vi.spyOn(client.users, "fetch").mockResolvedValue({ avatarURL: () => null } as never);
		vi.spyOn(GangRepository, "FindById").mockResolvedValue({
			id: 1,
			name: "Gang",
			acronym: "GNG",
			description: "Description",
			money: 0,
			level: 1,
			experience: 0,
			color: GangColorId.Blue,
			baseId: GangBaseId.None,
			leaderId: "leader",
			recruitmentType: GangRecruitmentType.Disabled,
			image: null,
			shipmentArrivesAt: null,
			lastShipmentSuccess: null,
			lastShipmentCancelled: null,
			createdAt: new Date("2026-01-01T00:00:00.000Z"),
		} as never);
		vi.spyOn(GangMemberRepository, "FindAllByGang").mockResolvedValue([
			{ userId: "member", roleId: 1, depositAmount: 2_500, depositTime },
		] as never);
		vi.spyOn(GangRoleRepository, "FindAllByGangId").mockResolvedValue([
			{
				id: 1,
				name: "Member",
				canInvite: false,
				canKick: false,
				canPromote: false,
				canEditGang: false,
				canImportShipments: false,
			},
		] as never);
		vi.spyOn(UserRepository, "FindById").mockImplementation(async (id) => ({
			id,
			nickname: id,
			money: 1_000,
			avatarDecoration: 0,
			backgroundDecoration: 0,
		} as never));

		const getGang = (userId: string, role: "DEVELOPER" | "PLAYER") =>
			resolvers.Query.gang(null, { id: "1" }, {
				user: { userId, username: userId, avatar: null, role, situationId: 0 },
			});

		try {
			const outsider = await getGang("outsider", "PLAYER");
			const member = await getGang("member", "PLAYER");
			const developer = await getGang("developer", "DEVELOPER");

			expect(outsider.heistTarget).toBe(getWeeklyTarget().VaultType.toUpperCase());
			expect(outsider.members[0]).toMatchObject({
				depositAmount: 0,
				depositTime: null,
				lastDepositAt: null,
			});
			for (const result of [member, developer]) {
				expect(result.members[0]).toMatchObject({
					depositAmount: 2_500,
					depositTime: depositTime.toISOString(),
					lastDepositAt: new Date(depositTime.getTime() - Gang.TIME_BETWEEN_DEPOSITS * 3_600_000).toISOString(),
				});
			}
		}
		finally {
			vi.restoreAllMocks();
			client.destroy();
		}
	});

	it("accepts vault balances above the GraphQL Int limit", async () => {
		let received: { vault: string; amount: number } | undefined;
		const result = await graphql({
			schema: buildSchema(typeDefs),
			source: `mutation ($vault: VaultType!, $amount: Float!) {
				setVaultBalance(vault: $vault, amount: $amount) { success }
			}`,
			variableValues: { vault: "BANK", amount: 3_085_113_585 },
			rootValue: {
				setVaultBalance: (args: { vault: string; amount: number }) => {
					received = args;
					return { success: true };
				},
			},
		});

		expect(result.errors).toBeUndefined();
		expect(received).toEqual({ vault: "BANK", amount: 3_085_113_585 });
	});

	it("serializes all money fields above the GraphQL Int limit", async () => {
		const schema = buildSchema(typeDefs);
		const result = await graphql({
			schema,
			source: `{
				dashboardStats { bankVaultValue casinoVaultValue }
				user(id: "123") {
					money
					specialCoin
					activityStats {
						hospitalTreatmentSum
						prisonBriberySum
						robberySuccessRobbedSum
						robberyBeingRobbedSum
						casinoWinSum
						casinoLoseSum
						almsReceivedSum
						almsGivenSum
						jobReceivedSum
						investmentProfit
						shopSpentSum
					}
				}
			}`,
			rootValue: {
				dashboardStats: { bankVaultValue: 3_085_113_585, casinoVaultValue: 3_085_113_585 },
				user: {
					money: 3_085_113_585,
					specialCoin: 3_085_113_585,
					activityStats: {
						hospitalTreatmentSum: 3_085_113_585,
						prisonBriberySum: 3_085_113_585,
						robberySuccessRobbedSum: 3_085_113_585,
						robberyBeingRobbedSum: 3_085_113_585,
						casinoWinSum: 3_085_113_585,
						casinoLoseSum: 3_085_113_585,
						almsReceivedSum: 3_085_113_585,
						almsGivenSum: 3_085_113_585,
						jobReceivedSum: 3_085_113_585,
						investmentProfit: 3_085_113_585,
						shopSpentSum: 3_085_113_585,
					},
				},
			},
		});

		expect(result.errors).toBeUndefined();
		expect(result.data).toEqual({
			dashboardStats: { bankVaultValue: 3_085_113_585, casinoVaultValue: 3_085_113_585 },
			user: {
				money: 3_085_113_585,
				specialCoin: 3_085_113_585,
				activityStats: {
					hospitalTreatmentSum: 3_085_113_585,
					prisonBriberySum: 3_085_113_585,
					robberySuccessRobbedSum: 3_085_113_585,
					robberyBeingRobbedSum: 3_085_113_585,
					casinoWinSum: 3_085_113_585,
					casinoLoseSum: 3_085_113_585,
					almsReceivedSum: 3_085_113_585,
					almsGivenSum: 3_085_113_585,
					jobReceivedSum: 3_085_113_585,
					investmentProfit: 3_085_113_585,
					shopSpentSum: 3_085_113_585,
				},
			},
		});
	});

	it("accepts setMoney amounts above the GraphQL Int limit", async () => {
		let receivedAmount: number | undefined;
		const result = await graphql({
			schema: buildSchema(typeDefs),
			source: `mutation ($amount: Float!) {
				setMoney(userId: "123", amount: $amount, mode: SET) { success }
			}`,
			variableValues: { amount: 3_085_113_585 },
			rootValue: {
				setMoney: ({ amount }: { amount: number }) => {
					receivedAmount = amount;
					return { success: true };
				},
			},
		});

		expect(result.errors).toBeUndefined();
		expect(result.data).toEqual({ setMoney: { success: true } });
		expect(receivedAmount).toBe(3_085_113_585);
	});

	it("accepts special coin amounts above the GraphQL Int limit", async () => {
		let receivedAmount: number | undefined;
		const result = await graphql({
			schema: buildSchema(typeDefs),
			source: `mutation ($amount: Float!) {
				addSpecialCoins(userId: "123", amount: $amount) { success }
			}`,
			variableValues: { amount: 3_085_113_585 },
			rootValue: {
				addSpecialCoins: ({ amount }: { amount: number }) => {
					receivedAmount = amount;
					return { success: true };
				},
			},
		});

		expect(result.errors).toBeUndefined();
		expect(result.data).toEqual({ addSpecialCoins: { success: true } });
		expect(receivedAmount).toBe(3_085_113_585);
	});
});
