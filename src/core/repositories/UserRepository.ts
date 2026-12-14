import { sequelize } from "#core/database/Database";
import { GangHeists } from "#core/database/GangHeists";
import GangMembers from "#core/database/GangMembers";
import GangRoles from "#core/database/GangRoles";
import Gangs from "#core/database/Gangs";
import { HorseRaceBets } from "#core/database/HorseRaceBets";
import { LotteryTickets } from "#core/database/LotteryTickets";
import { Notifications } from "#core/database/Notifications";
import { NotificationHistories } from "#core/database/NotificationHistories";
import { RobHistories } from "#core/database/RobHistories";
import UserAvatarDecorations from "#core/database/UserAvatarDecorations";
import UserBackgroundDecorations from "#core/database/UserBackgroundDecorations";
import UserBadges from "#core/database/UserBadges";
import UserBundles from "#core/database/UserBundles";
import { UserInvestments } from "#core/database/UserInvestments";
import { UserItems } from "#core/database/UserItems";
import {
	ChatMessages,
	ChatReadStates,
	ChatReports,
	UserFriendProtections,
	UserFriendships,
	UserSocialSettings,
} from "#core/database/Social";
import { Users } from "#core/database/Users";
import { literal, Op, QueryTypes, type InferAttributes, type InferCreationAttributes, type Optional, type WhereOptions } from "sequelize";
import { addDays } from "date-fns";
import { type NullishPropertiesOf } from "sequelize/lib/utils";
import { actionTransaction } from "./TimedActionRepository";

import type { Language } from "#core/models/Language";
import { ClassId } from "#core/types/Classes";
import { AvatarDecorationId } from "#core/types/Ids";
import { ItemList, ItemType } from "#core/types/Items";

export type UserUpdateParam = Partial<InferAttributes<Users>>;
export type TopUserRankingField =
	| "money"
	| "casinoWinSum"
	| "shopSpentSum"
	| "robberySuccessRobbedSum"
	| "jobReceivedSum"
	| "drinkHappyHour"
	| "beatUpSuccessCount"
	| "scavengeFoundTotal"
	| "hospitalTreatmentSum"
	| "prisonBriberySum"
	| "escapeCount"
	| "investmentTotalProfit";
export type TopUserRankingCountField =
	| "casinoWinCount"
	| "shopSpentCount"
	| "robberySuccessCount"
	| "jobReceivedCount"
	| "drunkCount"
	| "beatUpBeatedUpCount"
	| "scavengeCount"
	| "hospitalTreatmentCount"
	| "prisonBriberyCount"
	| "prisonCount";

export class UserRepository {
	/**
	 * Finds a user by their primary key (ID).
	 * @param id The user's Discord ID.
	 * @param attributes Optional list of attributes to select.
	 */
	static async FindById(
		id: string,
		attributes?: (keyof Users)[],
	): Promise<Users | null> {
		return await Users.findByPk(id, { attributes, transaction: actionTransaction.getStore() });
	}

	/**
	 * Creates a new user record in the database.
	 * @param values Initial field values.
	 */
	static async Create(values: Optional<InferCreationAttributes<Users>, NullishPropertiesOf<InferCreationAttributes<Users>>>): Promise<Users> {
		return await Users.create(values);
	}

	/**
	 * Updates a user record matching the ID.
	 * @param id The user's Discord ID.
	 * @param values Updated field values.
	 */
	static async Update(
		id: string,
		values: UserUpdateParam,
	): Promise<[number]> {
		const result = await Users.update(values, {
			where: { id },
			transaction: actionTransaction.getStore(),
		});
		if (actionTransaction.getStore() && result[0] !== 1) throw new Error(`User ${id} was not updated.`);
		return result;
	}

	static IsResolvingAction() {
		return actionTransaction.getStore() !== undefined;
	}

	static async ClaimVoteReward(id: string, votedAt: Date, eligibleBefore: Date): Promise<boolean> {
		const [affected] = await Users.update(
			{
				lastVoteClaim: votedAt,
				voteCount: literal("voteCount + 1"),
				specialCoin: literal("specialCoin + 10"),
			},
			{
				where: {
					id,
					[Op.or]: [
						{ lastVoteClaim: null },
						{ lastVoteClaim: { [Op.lt]: votedAt, [Op.lte]: eligibleBefore } },
					],
				},
			},
		);
		return affected === 1;
	}

	static async GiftVipForDays(giverId: string, receiverId: string, days: number, price: number): Promise<boolean> {
		return await sequelize.transaction(async (transaction) => {
			const receiver = await Users.findByPk(receiverId, { transaction });
			if (!receiver || receiver.vipEternal) {
				return false;
			}

			const [charged] = await Users.update(
				{ specialCoin: literal(`specialCoin - ${price}`) },
				{ where: { id: giverId, specialCoin: { [Op.gte]: price } }, transaction },
			);
			if (!charged) {
				return false;
			}

			const now = new Date();
			await receiver.update({
				vipTime: addDays(receiver.vipTime && receiver.vipTime > now ? receiver.vipTime : now, days),
				avatarDecoration: receiver.avatarDecoration === AvatarDecorationId.Default
					? AvatarDecorationId.VIP
					: receiver.avatarDecoration,
			}, { transaction });
			return true;
		});
	}

	/**
	 * Atomically clear scavengingId only if it's not already null.
	 * Returns true if this call was the one that cleared it (first caller).
	 * Returns false if scavengingId was already null (another caller already ended it).
	 */
	static async ClearScavengingId(id: string): Promise<boolean> {
		const [affected] = await Users.update(
			{ scavengingId: null },
			{
				where: {
					id,
					scavengingId: { [Op.ne]: null },
				},
			},
		);
		return affected > 0;
	}

	static async TryStartCasinoGame(id: string): Promise<boolean> {
		const [affected] = await Users.update(
			{ casinoIsInGame: true },
			{
				where: { id, casinoIsInGame: false },
			},
		);
		return affected > 0;
	}

	static async TryStartEscape(id: string, escapeTime: Date): Promise<boolean> {
		const [affected] = await Users.update(
			{ escapeHasTried: true, escapeTime },
			{
				where: {
					id,
					escapeHasTried: false,
					prisonTime: { [Op.gt]: new Date() },
				},
			},
		);
		return affected > 0;
	}

	static async FindOverdueEscapes(): Promise<Pick<Users, "id">[]> {
		return await Users.findAll({
			attributes: ["id"],
			where: {
				escapeHasTried: true,
				escapeTime: { [Op.gt]: new Date(0), [Op.lte]: new Date() },
			},
		});
	}

	static async TryEndEscape(
		id: string,
		escapeTime: Date,
		prisonTime: Date,
		values: Pick<UserUpdateParam, "escapeTime" | "escapeCount" | "prisonTime" | "wantedTime">,
	): Promise<boolean> {
		const [affected] = await Users.update(values, {
			where: { id, escapeHasTried: true, escapeTime, prisonTime },
		});
		return affected > 0;
	}

	/**
	 * Deletes a user and all data that references their ID in one transaction.
	 */
	static async DeleteUser(id: string): Promise<boolean> {
		return await sequelize.transaction(async (transaction) => {
			const user = await Users.findByPk(id, { attributes: ["id"], transaction });
			if (!user) {
				return false;
			}

			const gangIds = (await Gangs.findAll({
				attributes: ["id"],
				where: { leaderId: id },
				transaction,
			})).map(gang => gang.id);

			await GangMembers.destroy({
				where: gangIds.length
					? { [Op.or]: [{ userId: id }, { gangId: { [Op.in]: gangIds } }] }
					: { userId: id },
				transaction,
			});
			if (gangIds.length) {
				await GangHeists.destroy({ where: { gangId: { [Op.in]: gangIds } }, transaction });
				await GangRoles.destroy({ where: { gangId: { [Op.in]: gangIds } }, transaction });
				await Gangs.destroy({ where: { id: { [Op.in]: gangIds } }, transaction });
			}

			await UserItems.destroy({ where: { userId: id }, transaction });
			await UserBadges.destroy({ where: { userId: id }, transaction });
			await UserInvestments.destroy({ where: { userId: id }, transaction });
			await UserBundles.destroy({ where: { userId: id }, transaction });
			await UserAvatarDecorations.destroy({ where: { userId: id }, transaction });
			await UserBackgroundDecorations.destroy({ where: { userId: id }, transaction });
			await Notifications.destroy({ where: { userId: id }, transaction });
			await NotificationHistories.destroy({ where: { userId: id }, transaction });
			await HorseRaceBets.destroy({ where: { userId: id }, transaction });
			await LotteryTickets.destroy({ where: { userId: id }, transaction });
			await RobHistories.destroy({
				where: { [Op.or]: [{ attackerId: id }, { defenderId: id }] },
				transaction,
			});

			await Users.update(
				{
					robbingUserId: null,
					beingRobbedByUserId: null,
					beatingUserId: null,
					beingBeatUpByUserId: null,
				},
				{
					where: {
						[Op.or]: [
							{ robbingUserId: id },
							{ beingRobbedByUserId: id },
							{ beatingUserId: id },
							{ beingBeatUpByUserId: id },
						],
					},
					transaction,
				},
			);

			return (await Users.destroy({ where: { id }, transaction })) > 0;
		});
	}

	/**
	 * Searches for a user by nickname (case-insensitive/like match) or exact ID.
	 * @param nameOrId The nickname search query or Discord ID.
	 */
	static async SearchByNameOrId(nameOrId: string): Promise<Users | null> {
		return await Users.findOne({
			where: {
				[Op.or]: {
					nickname: {
						[Op.like]: nameOrId,
					},
					id: nameOrId,
				},
			},
		});
	}

	/**
	 * Increments the user's money and total investment profit columns.
	 * @param id The user's Discord ID.
	 * @param amount The profit/money amount to increment.
	 */
	static async IncrementMoneyAndProfit(id: string, amount: number): Promise<void> {
		await Users.increment(
			{ money: amount, investmentTotalProfit: amount },
			{ where: { id } },
		);
	}

	/**
	 * Finds all users who are currently hospitalized.
	 */
	static async FindAllHospitalized(): Promise<Users[]> {
		return await Users.findAll({
			attributes: ["nickname", "class", "hospitalTime", "hospitalCount"],
			order: [["hospitalTime", "DESC"]],
			where: { hospitalTime: { [Op.gt]: new Date() } },
		});
	}

	/**
	 * Finds hospitalized users with pagination, search, and sorting.
	 */
	static async FindHospitalized(options: {
		search?: string;
		limit?: number;
		offset?: number;
		sortBy?: string;
		sortOrder?: string;
	}): Promise<{
		users: Users[];
		total: number
	}> {
		const limit = Math.min(options.limit || 20, 100);
		const offset = options.offset || 0;
		const conditions: WhereOptions<Users>[] = [{ hospitalTime: { [Op.gt]: new Date() } }];
		if (options.search) {
			conditions.push({
				[Op.or]: [
					{ id: { [Op.like]: `%${options.search}%` } },
					{ nickname: { [Op.like]: `%${options.search}%` } },
				],
			});
		}

		const allowedSortFields = ["nickname", "id", "hospitalTime", "hospitalCount"] as const;
		const sortByField = allowedSortFields.includes((options.sortBy ?? "") as typeof allowedSortFields[number])
			? (options.sortBy as typeof allowedSortFields[number])
			: "hospitalTime";
		const sortOrder = (options.sortOrder === "ASC" || options.sortOrder === "DESC") ? options.sortOrder : "DESC";

		const { rows, count } = await Users.findAndCountAll({
			attributes: ["id", "nickname", "avatarDecoration", "class", "hospitalTime", "hospitalCount"],
			where: { [Op.and]: conditions },
			limit,
			offset,
			order: [[sortByField, sortOrder as "ASC" | "DESC"]],
		});

		return { users: rows, total: count };
	}

	/**
	 * Finds all users who are currently in prison.
	 */
	static async FindAllPrisoners(): Promise<Users[]> {
		return await Users.findAll({
			attributes: ["nickname", "class", "prisonTime", "robberyFailureCount", "escapeCount"],
			order: [["prisonTime", "DESC"]],
			where: { prisonTime: { [Op.gt]: new Date() } },
		});
	}

	/**
	 * Finds prisoners with pagination, search, and sorting.
	 */
	static async FindPrisoners(options: {
		search?: string;
		limit?: number;
		offset?: number;
		sortBy?: string;
		sortOrder?: string;
	}): Promise<{
		users: Users[];
		total: number
	}> {
		const limit = Math.min(options.limit || 20, 100);
		const offset = options.offset || 0;
		const conditions: WhereOptions<Users>[] = [{ prisonTime: { [Op.gt]: new Date() } }];
		if (options.search) {
			conditions.push({
				[Op.or]: [
					{ id: { [Op.like]: `%${options.search}%` } },
					{ nickname: { [Op.like]: `%${options.search}%` } },
				],
			});
		}

		const allowedSortFields = ["nickname", "id", "prisonTime", "robberyFailureCount", "escapeCount"] as const;
		const sortByField = allowedSortFields.includes((options.sortBy ?? "") as typeof allowedSortFields[number])
			? (options.sortBy as typeof allowedSortFields[number])
			: "prisonTime";
		const sortOrder = (options.sortOrder === "ASC" || options.sortOrder === "DESC") ? options.sortOrder : "DESC";

		const { rows, count } = await Users.findAndCountAll({
			attributes: ["id", "nickname", "avatarDecoration", "class", "prisonTime", "robberyFailureCount", "escapeCount"],
			where: { [Op.and]: conditions },
			limit,
			offset,
			order: [[sortByField, sortOrder as "ASC" | "DESC"]],
		});

		return { users: rows, total: count };
	}

	/**
	 * Finds all users who are currently dead.
	 */
	static async FindAllDead(): Promise<Users[]> {
		return await Users.findAll({
			attributes: ["id", "nickname", "avatarDecoration", "class", "deadUntil"],
			order: [["deadUntil", "DESC"]],
			where: { deadUntil: { [Op.gt]: new Date() } },
		});
	}

	/**
	 * Finds all VIP users with pagination.
	 */
	static async FindAllVips(limit: number, offset: number): Promise<Users[]> {
		return await Users.findAll({
			where: {
				[Op.or]: {
					vipTime: { [Op.gt]: new Date() },
					vipEternal: { [Op.not]: false },
				},
			},
			limit,
			offset,
			order: [["vipTime", "DESC"]],
		});
	}

	/**
	 * Counts all VIP users.
	 */
	static async CountVips(): Promise<number> {
		return await Users.count({
			where: {
				[Op.or]: {
					vipTime: { [Op.gt]: new Date() },
					vipEternal: { [Op.not]: false },
				},
			},
		});
	}

	/**
	 * Finds top users for a specific column.
	 */
	static async FindTopUsers(topType: TopUserRankingField, limit: number, offset: number): Promise<Users[]> {
		const eligibleUserIds = await this.FindUsersWithRecentNonConsumableItems();
		return await Users.findAll({
			limit,
			offset,
			order: [[topType, "DESC"]],
			where: {
				id: { [Op.in]: eligibleUserIds },
				class: { [Op.not]: ClassId.None },
				[topType]: { [Op.gt]: 0 },
			},
		});
	}

	/**
	 * Counts top users for a specific column.
	 */
	static async CountTopUsers(topType: TopUserRankingField): Promise<number> {
		const eligibleUserIds = await this.FindUsersWithRecentNonConsumableItems();
		return await Users.count({
			where: {
				id: { [Op.in]: eligibleUserIds },
				class: { [Op.not]: ClassId.None },
				[topType]: { [Op.gt]: 0 },
			},
		});
	}

	static async FindUsersWithRecentNonConsumableItems(): Promise<string[]> {
		const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
		const consumableIds = Object.values(ItemList)
			.filter(item => item.Type === ItemType.Consumable)
			.map(item => item.Id);
		const items = await UserItems.findAll({
			attributes: ["userId"],
			where: {
				itemId: { [Op.notIn]: consumableIds },
				remainingTime: { [Op.gte]: cutoff },
			},
			group: ["userId"],
		});
		return items.map(item => item.userId);
	}

	static async CountUsersWithRecentNonConsumableItems(): Promise<number> {
		return (await this.FindUsersWithRecentNonConsumableItems()).length;
	}

	/**
	 * Counts active players (with a class chosen).
	 */
	static async CountActivePlayers(): Promise<number> {
		return await Users.count({
			where: { class: { [Op.not]: ClassId.None } },
		});
	}

	/**
	 * Counts all registered users.
	 */
	static async CountAllUsers(): Promise<number> {
		return await Users.count();
	}

	/**
	 * Counts prisoners.
	 */
	static async CountPrisoners(date: Date): Promise<number> {
		return await Users.count({
			where: { prisonTime: { [Op.gt]: date } },
		});
	}

	/**
	 * Counts hospitalized users.
	 */
	static async CountHospitalized(date: Date): Promise<number> {
		return await Users.count({
			where: { hospitalTime: { [Op.gt]: date } },
		});
	}

	/**
	 * Counts working users.
	 */
	static async CountWorking(date: Date): Promise<number> {
		return await Users.count({
			where: {
				jobTime: { [Op.gt]: date },
				jobId: { [Op.ne]: null },
			},
		});
	}

	/**
	 * Counts scavenging users.
	 */
	static async CountScavenging(date: Date): Promise<number> {
		return await Users.count({
			where: {
				scavengeTime: { [Op.gt]: date },
				scavengingId: { [Op.ne]: null },
			},
		});
	}

	/**
	 * Counts users currently in a casino game.
	 */
	static async CountInCasinoGame(): Promise<number> {
		return await Users.count({
			where: { casinoIsInGame: true },
		});
	}

	/**
	 * Counts users currently in a robbery.
	 */
	static async CountInRobbery(): Promise<number> {
		return await Users.count({
			where: {
				[Op.or]: [
					{ robbingUserId: { [Op.ne]: null } },
					{ robbingLocationId: { [Op.ne]: null } },
				],
			},
		});
	}

	/**
	 * Counts users in a beatup.
	 */
	static async CountInBeatUp(): Promise<number> {
		return await Users.count({
			where: { beatingUserId: { [Op.ne]: null } },
		});
	}

	/**
	 * Counts all users by language.
	 */
	static async CountPlayersByLanguage(language: Language): Promise<number> {
		return await Users.count({
			where: { language },
		});
	}

	/**
	 * Counts users grouped by class.
	 */
	static async CountGroupedByClass() {
		return await Users.count({
			attributes: ["class"],
			group: ["class"],
			where: {
				class: {
					[Op.not]: ClassId.None,
				},
			},
		}) as unknown as { class: number; count: number }[];
	}

	/**
	 * Swaps two users across all database tables using a transaction.
	 */
	static async SwapUsers(oldId: string, newId: string, tempId: string): Promise<string[]> {
		const transaction = await sequelize.transaction();
		try {
			await sequelize.query("PRAGMA defer_foreign_keys = ON", { transaction });

			const updates = [
				{ tableName: Users.tableName, column: "id" },
				{ tableName: Users.tableName, column: "robbingUserId" },
				{ tableName: Users.tableName, column: "beingRobbedByUserId" },
				{ tableName: Users.tableName, column: "beatingUserId" },
				{ tableName: Users.tableName, column: "beingBeatUpByUserId" },
				{ tableName: UserItems.tableName, column: "userId" },
				{ tableName: UserBadges.tableName, column: "userId" },
				{ tableName: UserInvestments.tableName, column: "userId" },
				{ tableName: UserBundles.tableName, column: "userId" },
				{ tableName: UserAvatarDecorations.tableName, column: "userId" },
				{ tableName: UserBackgroundDecorations.tableName, column: "userId" },
				{ tableName: Notifications.tableName, column: "userId" },
				{ tableName: NotificationHistories.tableName, column: "userId" },
				{ tableName: GangMembers.tableName, column: "userId" },
				{ tableName: Gangs.tableName, column: "leaderId" },
				{ tableName: HorseRaceBets.tableName, column: "userId" },
				{ tableName: LotteryTickets.tableName, column: "userId" },
				{ tableName: RobHistories.tableName, column: "attackerId" },
				{ tableName: RobHistories.tableName, column: "defenderId" },
				{ tableName: UserFriendships.tableName, column: "userAId" },
				{ tableName: UserFriendships.tableName, column: "userBId" },
				{ tableName: UserFriendships.tableName, column: "requesterId" },
				{ tableName: UserFriendships.tableName, column: "recipientId" },
				{ tableName: UserSocialSettings.tableName, column: "userId" },
				{ tableName: UserFriendProtections.tableName, column: "userAId" },
				{ tableName: UserFriendProtections.tableName, column: "userBId" },
				{ tableName: ChatMessages.tableName, column: "senderId" },
				{ tableName: ChatMessages.tableName, column: "recipientId" },
				{ tableName: ChatMessages.tableName, column: "deletedById" },
				{ tableName: ChatReadStates.tableName, column: "userId" },
				{ tableName: ChatReports.tableName, column: "reporterId" },
				{ tableName: ChatReports.tableName, column: "reviewedById" },
				{ tableName: ChatReports.tableName, column: "snapshotSenderId" },
			];

			const details: string[] = [];

			for (const { tableName, column } of updates) {
				await sequelize.query(
					`UPDATE ${tableName}
                     SET ${column} = :tempId
                     WHERE ${column} = :oldId`,
					{ replacements: { oldId, tempId }, type: QueryTypes.UPDATE, transaction },
				);

				await sequelize.query(
					`UPDATE ${tableName}
                     SET ${column} = :oldId
                     WHERE ${column} = :newId`,
					{ replacements: { oldId, newId }, type: QueryTypes.UPDATE, transaction },
				);

				await sequelize.query(
					`UPDATE ${tableName}
                     SET ${column} = :newId
                     WHERE ${column} = :tempId`,
					{ replacements: { newId, tempId }, type: QueryTypes.UPDATE, transaction },
				);

				details.push(`- **${tableName}**: Swapped ${column}`);
			}

			await sequelize.query(
				`UPDATE "${UserFriendships.tableName}"
				SET "userAId" = "userBId", "userBId" = "userAId"
				WHERE "userAId" > "userBId"`,
				{ transaction },
			);
			await sequelize.query(
				`UPDATE "${UserFriendProtections.tableName}"
				SET "userAId" = "userBId", "userBId" = "userAId"
				WHERE "userAId" > "userBId"`,
				{ transaction },
			);

			const [messageKeys, readStateKeys] = await Promise.all([
				ChatMessages.findAll({
					attributes: ["conversationKey"],
					where: { conversationKey: { [Op.like]: "PRIVATE:%" } },
					transaction,
				}),
				ChatReadStates.findAll({
					attributes: ["conversationKey"],
					where: { conversationKey: { [Op.like]: "PRIVATE:%" } },
					transaction,
				}),
			]);
			const affectedKeys = new Set([...messageKeys, ...readStateKeys].map(row => row.conversationKey));
			const keyChanges: { oldKey: string; temporaryKey: string; newKey: string }[] = [];
			for (const [index, oldKey] of affectedKeys.entries()) {
				const ids = oldKey.slice("PRIVATE:".length).split(":");
				if (ids.length !== 2) continue;
				const swapId = (id: string) => id === oldId ? newId : id === newId ? oldId : id;
				const swappedIds = ids.map(swapId).sort();
				const newKey = `PRIVATE:${swappedIds[0]}:${swappedIds[1]}`;
				if (newKey !== oldKey) {
					keyChanges.push({ oldKey, temporaryKey: `PRIVATE:SWAP${index}`, newKey });
				}
			}
			for (const keyChange of keyChanges) {
				await Promise.all([
					ChatMessages.update(
						{ conversationKey: keyChange.temporaryKey },
						{ where: { conversationKey: keyChange.oldKey }, transaction },
					),
					ChatReadStates.update(
						{ conversationKey: keyChange.temporaryKey },
						{ where: { conversationKey: keyChange.oldKey }, transaction },
					),
				]);
			}
			for (const keyChange of keyChanges) {
				await Promise.all([
					ChatMessages.update(
						{ conversationKey: keyChange.newKey },
						{ where: { conversationKey: keyChange.temporaryKey }, transaction },
					),
					ChatReadStates.update(
						{ conversationKey: keyChange.newKey },
						{ where: { conversationKey: keyChange.temporaryKey }, transaction },
					),
				]);
			}

			await transaction.commit();
			return details;
		}
		catch (error) {
			await transaction.rollback();
			throw error;
		}
	}

	/**
	 * Finds all active users (who have chosen a class and are not dead/banned).
	 */
	static async FindAllActive(attributes?: (keyof Users)[]): Promise<Users[]> {
		return await Users.findAll({
			where: {
				class: {
					[Op.not]: ClassId.None,
				},
				[Op.or]: [
					{ deadUntil: null },
					{ deadUntil: { [Op.lte]: new Date() } },
				],
			},
			attributes,
		});
	}

	/**
	 * Searches and paginates users for admin panel.
	 */
	static async SearchUsers(options: {
		search?: string;
		limit?: number;
		offset?: number;
		vipOnly?: boolean;
		sortBy?: string;
		sortOrder?: string;
	}): Promise<{
		users: Users[];
		total: number
	}> {
		const limit = Math.min(options.limit || 20, 100);
		const offset = options.offset || 0;
		const conditions: WhereOptions<Users>[] = [];
		if (options.search) {
			conditions.push({
				[Op.or]: [
					{ id: { [Op.like]: `%${options.search}%` } },
					{ nickname: { [Op.like]: `%${options.search}%` } },
				],
			});
		}
		if (options.vipOnly) {
			conditions.push({
				[Op.or]: {
					vipTime: { [Op.gt]: new Date() },
					vipEternal: { [Op.not]: false },
				},
			});
		}

		const allowedSortFields = ["nickname", "id", "createdAt", "updatedAt", "class", "situationId"] as const;
		const sortByField = allowedSortFields.includes((options.sortBy ?? "") as typeof allowedSortFields[number])
			? (options.sortBy as typeof allowedSortFields[number])
			: "updatedAt";
		const sortOrder = (options.sortOrder === "ASC" || options.sortOrder === "DESC") ? options.sortOrder : "DESC";

		const { rows, count } = await Users.findAndCountAll({
			where: conditions.length ? { [Op.and]: conditions } : {},
			limit,
			offset,
			order: [[sortByField, sortOrder as "ASC" | "DESC"]],
		});

		return { users: rows, total: count };
	}
}
