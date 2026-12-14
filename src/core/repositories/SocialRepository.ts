import { Op, Transaction } from "sequelize";
import { sequelize } from "#core/database/Database";
import { UserFriendProtections, UserFriendships, UserIgnores, UserSocialSettings } from "#core/database/Social";
import { Users } from "#core/database/Users";
import { UserBadges } from "#core/database/UserBadges";
import type { FriendshipMode } from "#core/database/Social";
import { getClient } from "#bot/client";
import { Language } from "#core/models/Language";
import { AvatarDecorationList } from "#core/types/AvatarDecorations";
import { BadgeId } from "#core/types/Ids";

const activityWriteAt = new Map<string, number>();

function getPair(userId: string, otherUserId: string): [string, string] {
	return userId < otherUserId ? [userId, otherUserId] : [otherUserId, userId];
}

export class SocialRepository {
	static async GetIgnoredUserIds(userId: string): Promise<string[]> {
		const ignores = await UserIgnores.findAll({
			attributes: ["ignoredUserId"],
			where: { userId },
		});
		const ignoredUserIds = ignores.map(ignore => ignore.ignoredUserId);
		if (!ignoredUserIds.length) return [];

		const protectedBadges = await UserBadges.findAll({
			attributes: ["userId"],
			where: {
				userId: { [Op.in]: ignoredUserIds },
				badgeId: { [Op.in]: [BadgeId.Developer, BadgeId.Moderator] },
			},
		});
		const protectedUserIds = new Set(protectedBadges.map(badge => badge.userId));
		if (protectedUserIds.size) {
			await UserIgnores.destroy({
				where: { userId, ignoredUserId: { [Op.in]: [...protectedUserIds] } },
			});
		}
		return ignoredUserIds.filter(ignoredUserId => !protectedUserIds.has(ignoredUserId));
	}

	static async GetIgnoredUsers(userId: string): Promise<UserIgnores[]> {
		const ignoredUserIds = await this.GetIgnoredUserIds(userId);
		if (!ignoredUserIds.length) return [];
		return await UserIgnores.findAll({
			where: { userId, ignoredUserId: { [Op.in]: ignoredUserIds } },
			order: [["createdAt", "DESC"]],
		});
	}

	static async SetIgnored(
		userId: string,
		ignoredUserId: string,
		ignored: boolean,
	): Promise<"IGNORED" | "UNIGNORED" | "SELF" | "USER_NOT_FOUND" | "PROTECTED" | "ALREADY_UPDATED"> {
		if (userId === ignoredUserId) return "SELF";
		if (!ignored) {
			const removed = await UserIgnores.destroy({ where: { userId, ignoredUserId } });
			return removed ? "UNIGNORED" : "ALREADY_UPDATED";
		}

		const [target, protectedBadge] = await Promise.all([
			Users.findByPk(ignoredUserId, { attributes: ["id"] }),
			UserBadges.findOne({
				attributes: ["id"],
				where: {
					userId: ignoredUserId,
					badgeId: { [Op.in]: [BadgeId.Developer, BadgeId.Moderator] },
				},
			}),
		]);
		if (!target) return "USER_NOT_FOUND";
		if (protectedBadge) return "PROTECTED";

		const [, created] = await UserIgnores.findOrCreate({
			where: { userId, ignoredUserId },
			defaults: { userId, ignoredUserId, createdAt: new Date() },
		});
		return created ? "IGNORED" : "ALREADY_UPDATED";
	}

	static async HasIgnoreBetween(userId: string, otherUserId: string): Promise<boolean> {
		const [ignoredByUser, ignoredByOther] = await Promise.all([
			this.GetIgnoredUserIds(userId),
			this.GetIgnoredUserIds(otherUserId),
		]);
		return ignoredByUser.includes(otherUserId) || ignoredByOther.includes(userId);
	}

	static async CanIgnoreUser(userId: string, ignoredUserId: string): Promise<boolean> {
		if (userId === ignoredUserId) return false;
		return !await UserBadges.findOne({
			attributes: ["id"],
			where: {
				userId: ignoredUserId,
				badgeId: { [Op.in]: [BadgeId.Developer, BadgeId.Moderator] },
			},
		});
	}

	static async GetIgnoreableUserIds(userId: string, userIds: string[]): Promise<string[]> {
		const candidateIds = [...new Set(userIds)].filter(candidateId => candidateId !== userId);
		if (!candidateIds.length) return [];
		const protectedBadges = await UserBadges.findAll({
			attributes: ["userId"],
			where: {
				userId: { [Op.in]: candidateIds },
				badgeId: { [Op.in]: [BadgeId.Developer, BadgeId.Moderator] },
			},
		});
		const protectedUserIds = new Set(protectedBadges.map(badge => badge.userId));
		return candidateIds.filter(candidateId => !protectedUserIds.has(candidateId));
	}

	static async GetCapacity(userId: string): Promise<{ friendCount: number; friendLimit: number }> {
		const [user, friendCount] = await Promise.all([
			Users.findByPk(userId, { attributes: ["id", "vipTime", "vipEternal"] }),
			UserFriendships.count({
				where: {
					status: "ACCEPTED",
					[Op.or]: [{ userAId: userId }, { userBId: userId }],
				},
			}),
		]);
		if (!user) return { friendCount, friendLimit: 25 };
		const isVip = user.vipEternal || Boolean(user.vipTime && user.vipTime > new Date());
		return { friendCount, friendLimit: isVip ? 50 : 25 };
	}

	static async GetUserSocialSummaries(userIds: string[]): Promise<
		{
			userId: string;
			nickname: string | null;
			avatarUrl: string | null;
			avatarDecoration: string;
			friendshipMode: FriendshipMode;
			lastWebSeenAt: Date | null;
		}[]
	> {
		if (!userIds.length) return [];
		const [users, settings] = await Promise.all([
			Users.findAll({ attributes: ["id", "nickname", "avatarDecoration"], where: { id: { [Op.in]: userIds } } }),
			UserSocialSettings.findAll({ where: { userId: { [Op.in]: userIds } } }),
		]);
		const avatarUrls = await Promise.all(users.map(async user => {
			const discordUser = await getClient().users.fetch(user.id).catch(() => null);
			return [user.id, discordUser?.avatarURL() ?? null] as const;
		}));
		const settingsById = new Map(settings.map(setting => [setting.userId, setting]));
		const avatarUrlsById = new Map(avatarUrls);
		return users.map(user => {
			const social = settingsById.get(user.id);
			return {
				userId: user.id,
				nickname: user.nickname,
				avatarUrl: avatarUrlsById.get(user.id) ?? null,
				avatarDecoration: (
					AvatarDecorationList[user.avatarDecoration]?.Description[Language.English] ?? "Default"
				).toLowerCase().replaceAll(" ", "_"),
				friendshipMode: social?.friendshipMode ?? "PEACEFUL",
				lastWebSeenAt: social?.lastWebSeenAt ?? null,
			};
		});
	}

	static async SendFriendRequest(requesterId: string, recipientId: string): Promise<
		"CREATED" | "SELF" | "USER_NOT_FOUND" | "ALREADY_FRIENDS" | "ALREADY_PENDING" | "INCOMING_REQUEST"
	> {
		if (requesterId === recipientId) return "SELF";

		return await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
			const [requester, recipient] = await Promise.all([
				Users.findByPk(requesterId, { attributes: ["id"], transaction }),
				Users.findByPk(recipientId, { attributes: ["id"], transaction }),
			]);
			if (!requester || !recipient) return "USER_NOT_FOUND";

			const [userAId, userBId] = getPair(requesterId, recipientId);
			const existing = await UserFriendships.findOne({
				where: { userAId, userBId },
				transaction,
			});
			if (existing?.status === "ACCEPTED") return "ALREADY_FRIENDS";
			if (existing) {
				return existing.requesterId === requesterId ? "ALREADY_PENDING" : "INCOMING_REQUEST";
			}

			await UserFriendships.create({
				userAId,
				userBId,
				requesterId,
				recipientId,
				status: "PENDING",
				acceptedAt: null,
			}, { transaction });
			return "CREATED";
		});
	}

	static async ResolveFriendRequest(
		userId: string,
		requestId: number,
		action: "accept" | "reject" | "cancel",
	): Promise<"ACCEPTED" | "REMOVED" | "NOT_FOUND" | "FRIEND_LIMIT"> {
		return await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
			const request = await UserFriendships.findByPk(requestId, { transaction });
			const expectedOwner = action === "cancel" ? request?.requesterId : request?.recipientId;
			if (!request || request.status !== "PENDING" || expectedOwner !== userId) return "NOT_FOUND";
			if (action !== "accept") {
				await request.destroy({ transaction });
				return "REMOVED";
			}

			const [requester, recipient] = await Promise.all([
				Users.findByPk(request.requesterId, { attributes: ["id", "vipTime", "vipEternal"], transaction }),
				Users.findByPk(request.recipientId, { attributes: ["id", "vipTime", "vipEternal"], transaction }),
			]);
			if (!requester || !recipient) return "NOT_FOUND";

			const [requesterCount, recipientCount] = await Promise.all([
				UserFriendships.count({
					where: { status: "ACCEPTED", [Op.or]: [{ userAId: requester.id }, { userBId: requester.id }] },
					transaction,
				}),
				UserFriendships.count({
					where: { status: "ACCEPTED", [Op.or]: [{ userAId: recipient.id }, { userBId: recipient.id }] },
					transaction,
				}),
			]);
			const friendLimit = (user: Users) => user.vipEternal || (user.vipTime && user.vipTime > new Date()) ? 50 : 25;
			if (requesterCount >= friendLimit(requester) || recipientCount >= friendLimit(recipient)) return "FRIEND_LIMIT";

			await request.update({ status: "ACCEPTED", acceptedAt: new Date() }, { transaction });
			await UserFriendProtections.destroy({ where: { userAId: request.userAId, userBId: request.userBId }, transaction });
			await UserSocialSettings.findOrCreate({
				where: { userId: requester.id },
				defaults: { userId: requester.id, friendshipMode: "PEACEFUL", friendshipModeChangedAt: null, lastWebSeenAt: null },
				transaction,
			});
			await UserSocialSettings.findOrCreate({
				where: { userId: recipient.id },
				defaults: { userId: recipient.id, friendshipMode: "PEACEFUL", friendshipModeChangedAt: null, lastWebSeenAt: null },
				transaction,
			});
			return "ACCEPTED";
		});
	}

	static async GetFriendships(userId: string, status: "PENDING" | "ACCEPTED"): Promise<UserFriendships[]> {
		return await UserFriendships.findAll({
			where: status === "ACCEPTED"
				? { status, [Op.or]: [{ userAId: userId }, { userBId: userId }] }
				: { status, [Op.or]: [{ requesterId: userId }, { recipientId: userId }] },
			order: [["createdAt", "DESC"]],
		});
	}

	static async RemoveFriend(userId: string, otherUserId: string): Promise<"REMOVED" | "NOT_FRIENDS"> {
		return await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
			const [userAId, userBId] = getPair(userId, otherUserId);
			const friendship = await UserFriendships.findOne({
				where: { userAId, userBId, status: "ACCEPTED" },
				transaction,
			});
			if (!friendship) return "NOT_FRIENDS";

			const [firstSettings, secondSettings] = await Promise.all([
				UserSocialSettings.findByPk(userAId, { transaction }),
				UserSocialSettings.findByPk(userBId, { transaction }),
			]);
			if ((firstSettings?.friendshipMode ?? "PEACEFUL") === "PEACEFUL" ||
				(secondSettings?.friendshipMode ?? "PEACEFUL") === "PEACEFUL") {
				await UserFriendProtections.upsert({ userAId, userBId, expiresAt: new Date(Date.now() + 12 * 60 * 60_000) }, { transaction });
			}
			await friendship.destroy({ transaction });
			return "REMOVED";
		});
	}

	static async GetSettings(userId: string): Promise<UserSocialSettings | null> {
		const user = await Users.findByPk(userId, { attributes: ["id"] });
		if (!user) return null;
		const [settings] = await UserSocialSettings.findOrCreate({
			where: { userId },
			defaults: { userId, friendshipMode: "PEACEFUL", friendshipModeChangedAt: null, lastWebSeenAt: null },
		});
		return settings;
	}

	static async SetFriendshipMode(userId: string, mode: FriendshipMode): Promise<
		{ status: "UPDATED"; settings: UserSocialSettings } |
		{ status: "LOCKED"; unlocksAt: Date } |
		{ status: "UNCHANGED" } |
		{ status: "USER_NOT_FOUND" }
	> {
		return await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
			if (!(await Users.findByPk(userId, { attributes: ["id"], transaction }))) return { status: "USER_NOT_FOUND" };
			const [settings] = await UserSocialSettings.findOrCreate({
				where: { userId },
				defaults: { userId, friendshipMode: "PEACEFUL", friendshipModeChangedAt: null, lastWebSeenAt: null },
				transaction,
			});
			if (settings.friendshipMode === mode) return { status: "UNCHANGED" };

			if (settings.friendshipModeChangedAt) {
				const unlocksAt = new Date(settings.friendshipModeChangedAt.getTime() + 7 * 24 * 60 * 60_000);
				if (unlocksAt > new Date()) return { status: "LOCKED", unlocksAt };
			}

			await settings.update({ friendshipMode: mode, friendshipModeChangedAt: new Date() }, { transaction });
			return { status: "UPDATED", settings };
		});
	}

	static async CanDirectlyAttack(attackerId: string, defenderId: string): Promise<"PEACEFUL" | "COOLDOWN" | null> {
		const [userAId, userBId] = getPair(attackerId, defenderId);
		const friendship = await UserFriendships.findOne({ where: { userAId, userBId, status: "ACCEPTED" } });
		if (friendship) {
			const [firstSettings, secondSettings] = await Promise.all([
				UserSocialSettings.findByPk(userAId),
				UserSocialSettings.findByPk(userBId),
			]);
			if (firstSettings?.friendshipMode !== "AGGRESSIVE" || secondSettings?.friendshipMode !== "AGGRESSIVE") {
				return "PEACEFUL";
			}
			return null;
		}

		const protection = await UserFriendProtections.findOne({ where: { userAId, userBId } });
		if (!protection) return null;
		if (protection.expiresAt > new Date()) return "COOLDOWN";
		await protection.destroy();
		return null;
	}

	static async RecordWebActivity(userId: string): Promise<void> {
		const now = Date.now();
		if (now - (activityWriteAt.get(userId) ?? 0) < 60_000) return;
		if (!(await Users.findByPk(userId, { attributes: ["id"] }))) return;

		await UserSocialSettings.findOrCreate({
			where: { userId },
			defaults: {
				userId,
				friendshipMode: "PEACEFUL",
				friendshipModeChangedAt: null,
				lastWebSeenAt: new Date(now),
			},
		});
		await UserSocialSettings.update({ lastWebSeenAt: new Date(now) }, { where: { userId } });
		activityWriteAt.set(userId, now);
	}
}
