"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialRepository = void 0;
const sequelize_1 = require("sequelize");
const Database_1 = require("#core/database/Database");
const Social_1 = require("#core/database/Social");
const Users_1 = require("#core/database/Users");
const UserBadges_1 = require("#core/database/UserBadges");
const client_1 = require("#bot/client");
const Language_1 = require("#core/models/Language");
const AvatarDecorations_1 = require("#core/types/AvatarDecorations");
const Ids_1 = require("#core/types/Ids");
const activityWriteAt = new Map();
function getPair(userId, otherUserId) {
    return userId < otherUserId ? [userId, otherUserId] : [otherUserId, userId];
}
class SocialRepository {
    static async GetIgnoredUserIds(userId) {
        const ignores = await Social_1.UserIgnores.findAll({
            attributes: ["ignoredUserId"],
            where: { userId },
        });
        const ignoredUserIds = ignores.map(ignore => ignore.ignoredUserId);
        if (!ignoredUserIds.length)
            return [];
        const protectedBadges = await UserBadges_1.UserBadges.findAll({
            attributes: ["userId"],
            where: {
                userId: { [sequelize_1.Op.in]: ignoredUserIds },
                badgeId: { [sequelize_1.Op.in]: [Ids_1.BadgeId.Developer, Ids_1.BadgeId.Moderator] },
            },
        });
        const protectedUserIds = new Set(protectedBadges.map(badge => badge.userId));
        if (protectedUserIds.size) {
            await Social_1.UserIgnores.destroy({
                where: { userId, ignoredUserId: { [sequelize_1.Op.in]: [...protectedUserIds] } },
            });
        }
        return ignoredUserIds.filter(ignoredUserId => !protectedUserIds.has(ignoredUserId));
    }
    static async GetIgnoredUsers(userId) {
        const ignoredUserIds = await this.GetIgnoredUserIds(userId);
        if (!ignoredUserIds.length)
            return [];
        return await Social_1.UserIgnores.findAll({
            where: { userId, ignoredUserId: { [sequelize_1.Op.in]: ignoredUserIds } },
            order: [["createdAt", "DESC"]],
        });
    }
    static async SetIgnored(userId, ignoredUserId, ignored) {
        if (userId === ignoredUserId)
            return "SELF";
        if (!ignored) {
            const removed = await Social_1.UserIgnores.destroy({ where: { userId, ignoredUserId } });
            return removed ? "UNIGNORED" : "ALREADY_UPDATED";
        }
        const [target, protectedBadge] = await Promise.all([
            Users_1.Users.findByPk(ignoredUserId, { attributes: ["id"] }),
            UserBadges_1.UserBadges.findOne({
                attributes: ["id"],
                where: {
                    userId: ignoredUserId,
                    badgeId: { [sequelize_1.Op.in]: [Ids_1.BadgeId.Developer, Ids_1.BadgeId.Moderator] },
                },
            }),
        ]);
        if (!target)
            return "USER_NOT_FOUND";
        if (protectedBadge)
            return "PROTECTED";
        const [, created] = await Social_1.UserIgnores.findOrCreate({
            where: { userId, ignoredUserId },
            defaults: { userId, ignoredUserId, createdAt: new Date() },
        });
        return created ? "IGNORED" : "ALREADY_UPDATED";
    }
    static async HasIgnoreBetween(userId, otherUserId) {
        const [ignoredByUser, ignoredByOther] = await Promise.all([
            this.GetIgnoredUserIds(userId),
            this.GetIgnoredUserIds(otherUserId),
        ]);
        return ignoredByUser.includes(otherUserId) || ignoredByOther.includes(userId);
    }
    static async CanIgnoreUser(userId, ignoredUserId) {
        if (userId === ignoredUserId)
            return false;
        return !await UserBadges_1.UserBadges.findOne({
            attributes: ["id"],
            where: {
                userId: ignoredUserId,
                badgeId: { [sequelize_1.Op.in]: [Ids_1.BadgeId.Developer, Ids_1.BadgeId.Moderator] },
            },
        });
    }
    static async GetIgnoreableUserIds(userId, userIds) {
        const candidateIds = [...new Set(userIds)].filter(candidateId => candidateId !== userId);
        if (!candidateIds.length)
            return [];
        const protectedBadges = await UserBadges_1.UserBadges.findAll({
            attributes: ["userId"],
            where: {
                userId: { [sequelize_1.Op.in]: candidateIds },
                badgeId: { [sequelize_1.Op.in]: [Ids_1.BadgeId.Developer, Ids_1.BadgeId.Moderator] },
            },
        });
        const protectedUserIds = new Set(protectedBadges.map(badge => badge.userId));
        return candidateIds.filter(candidateId => !protectedUserIds.has(candidateId));
    }
    static async GetCapacity(userId) {
        const [user, friendCount] = await Promise.all([
            Users_1.Users.findByPk(userId, { attributes: ["id", "vipTime", "vipEternal"] }),
            Social_1.UserFriendships.count({
                where: {
                    status: "ACCEPTED",
                    [sequelize_1.Op.or]: [{ userAId: userId }, { userBId: userId }],
                },
            }),
        ]);
        if (!user)
            return { friendCount, friendLimit: 25 };
        const isVip = user.vipEternal || Boolean(user.vipTime && user.vipTime > new Date());
        return { friendCount, friendLimit: isVip ? 50 : 25 };
    }
    static async GetUserSocialSummaries(userIds) {
        if (!userIds.length)
            return [];
        const [users, settings] = await Promise.all([
            Users_1.Users.findAll({ attributes: ["id", "nickname", "avatarDecoration"], where: { id: { [sequelize_1.Op.in]: userIds } } }),
            Social_1.UserSocialSettings.findAll({ where: { userId: { [sequelize_1.Op.in]: userIds } } }),
        ]);
        const avatarUrls = await Promise.all(users.map(async (user) => {
            const discordUser = await (0, client_1.getClient)().users.fetch(user.id).catch(() => null);
            return [user.id, discordUser?.avatarURL() ?? null];
        }));
        const settingsById = new Map(settings.map(setting => [setting.userId, setting]));
        const avatarUrlsById = new Map(avatarUrls);
        return users.map(user => {
            const social = settingsById.get(user.id);
            return {
                userId: user.id,
                nickname: user.nickname,
                avatarUrl: avatarUrlsById.get(user.id) ?? null,
                avatarDecoration: (AvatarDecorations_1.AvatarDecorationList[user.avatarDecoration]?.Description[Language_1.Language.English] ?? "Default").toLowerCase().replaceAll(" ", "_"),
                friendshipMode: social?.friendshipMode ?? "PEACEFUL",
                lastWebSeenAt: social?.lastWebSeenAt ?? null,
            };
        });
    }
    static async SendFriendRequest(requesterId, recipientId) {
        if (requesterId === recipientId)
            return "SELF";
        return await Database_1.sequelize.transaction({ type: sequelize_1.Transaction.TYPES.IMMEDIATE }, async (transaction) => {
            const [requester, recipient] = await Promise.all([
                Users_1.Users.findByPk(requesterId, { attributes: ["id"], transaction }),
                Users_1.Users.findByPk(recipientId, { attributes: ["id"], transaction }),
            ]);
            if (!requester || !recipient)
                return "USER_NOT_FOUND";
            const [userAId, userBId] = getPair(requesterId, recipientId);
            const existing = await Social_1.UserFriendships.findOne({
                where: { userAId, userBId },
                transaction,
            });
            if (existing?.status === "ACCEPTED")
                return "ALREADY_FRIENDS";
            if (existing) {
                return existing.requesterId === requesterId ? "ALREADY_PENDING" : "INCOMING_REQUEST";
            }
            await Social_1.UserFriendships.create({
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
    static async ResolveFriendRequest(userId, requestId, action) {
        return await Database_1.sequelize.transaction({ type: sequelize_1.Transaction.TYPES.IMMEDIATE }, async (transaction) => {
            const request = await Social_1.UserFriendships.findByPk(requestId, { transaction });
            const expectedOwner = action === "cancel" ? request?.requesterId : request?.recipientId;
            if (!request || request.status !== "PENDING" || expectedOwner !== userId)
                return "NOT_FOUND";
            if (action !== "accept") {
                await request.destroy({ transaction });
                return "REMOVED";
            }
            const [requester, recipient] = await Promise.all([
                Users_1.Users.findByPk(request.requesterId, { attributes: ["id", "vipTime", "vipEternal"], transaction }),
                Users_1.Users.findByPk(request.recipientId, { attributes: ["id", "vipTime", "vipEternal"], transaction }),
            ]);
            if (!requester || !recipient)
                return "NOT_FOUND";
            const [requesterCount, recipientCount] = await Promise.all([
                Social_1.UserFriendships.count({
                    where: { status: "ACCEPTED", [sequelize_1.Op.or]: [{ userAId: requester.id }, { userBId: requester.id }] },
                    transaction,
                }),
                Social_1.UserFriendships.count({
                    where: { status: "ACCEPTED", [sequelize_1.Op.or]: [{ userAId: recipient.id }, { userBId: recipient.id }] },
                    transaction,
                }),
            ]);
            const friendLimit = (user) => user.vipEternal || (user.vipTime && user.vipTime > new Date()) ? 50 : 25;
            if (requesterCount >= friendLimit(requester) || recipientCount >= friendLimit(recipient))
                return "FRIEND_LIMIT";
            await request.update({ status: "ACCEPTED", acceptedAt: new Date() }, { transaction });
            await Social_1.UserFriendProtections.destroy({ where: { userAId: request.userAId, userBId: request.userBId }, transaction });
            await Social_1.UserSocialSettings.findOrCreate({
                where: { userId: requester.id },
                defaults: { userId: requester.id, friendshipMode: "PEACEFUL", friendshipModeChangedAt: null, lastWebSeenAt: null },
                transaction,
            });
            await Social_1.UserSocialSettings.findOrCreate({
                where: { userId: recipient.id },
                defaults: { userId: recipient.id, friendshipMode: "PEACEFUL", friendshipModeChangedAt: null, lastWebSeenAt: null },
                transaction,
            });
            return "ACCEPTED";
        });
    }
    static async GetFriendships(userId, status) {
        return await Social_1.UserFriendships.findAll({
            where: status === "ACCEPTED"
                ? { status, [sequelize_1.Op.or]: [{ userAId: userId }, { userBId: userId }] }
                : { status, [sequelize_1.Op.or]: [{ requesterId: userId }, { recipientId: userId }] },
            order: [["createdAt", "DESC"]],
        });
    }
    static async RemoveFriend(userId, otherUserId) {
        return await Database_1.sequelize.transaction({ type: sequelize_1.Transaction.TYPES.IMMEDIATE }, async (transaction) => {
            const [userAId, userBId] = getPair(userId, otherUserId);
            const friendship = await Social_1.UserFriendships.findOne({
                where: { userAId, userBId, status: "ACCEPTED" },
                transaction,
            });
            if (!friendship)
                return "NOT_FRIENDS";
            const [firstSettings, secondSettings] = await Promise.all([
                Social_1.UserSocialSettings.findByPk(userAId, { transaction }),
                Social_1.UserSocialSettings.findByPk(userBId, { transaction }),
            ]);
            if ((firstSettings?.friendshipMode ?? "PEACEFUL") === "PEACEFUL" ||
                (secondSettings?.friendshipMode ?? "PEACEFUL") === "PEACEFUL") {
                await Social_1.UserFriendProtections.upsert({ userAId, userBId, expiresAt: new Date(Date.now() + 12 * 60 * 60_000) }, { transaction });
            }
            await friendship.destroy({ transaction });
            return "REMOVED";
        });
    }
    static async GetSettings(userId) {
        const user = await Users_1.Users.findByPk(userId, { attributes: ["id"] });
        if (!user)
            return null;
        const [settings] = await Social_1.UserSocialSettings.findOrCreate({
            where: { userId },
            defaults: { userId, friendshipMode: "PEACEFUL", friendshipModeChangedAt: null, lastWebSeenAt: null },
        });
        return settings;
    }
    static async SetFriendshipMode(userId, mode) {
        return await Database_1.sequelize.transaction({ type: sequelize_1.Transaction.TYPES.IMMEDIATE }, async (transaction) => {
            if (!(await Users_1.Users.findByPk(userId, { attributes: ["id"], transaction })))
                return { status: "USER_NOT_FOUND" };
            const [settings] = await Social_1.UserSocialSettings.findOrCreate({
                where: { userId },
                defaults: { userId, friendshipMode: "PEACEFUL", friendshipModeChangedAt: null, lastWebSeenAt: null },
                transaction,
            });
            if (settings.friendshipMode === mode)
                return { status: "UNCHANGED" };
            if (settings.friendshipModeChangedAt) {
                const unlocksAt = new Date(settings.friendshipModeChangedAt.getTime() + 7 * 24 * 60 * 60_000);
                if (unlocksAt > new Date())
                    return { status: "LOCKED", unlocksAt };
            }
            await settings.update({ friendshipMode: mode, friendshipModeChangedAt: new Date() }, { transaction });
            return { status: "UPDATED", settings };
        });
    }
    static async CanDirectlyAttack(attackerId, defenderId) {
        const [userAId, userBId] = getPair(attackerId, defenderId);
        const friendship = await Social_1.UserFriendships.findOne({ where: { userAId, userBId, status: "ACCEPTED" } });
        if (friendship) {
            const [firstSettings, secondSettings] = await Promise.all([
                Social_1.UserSocialSettings.findByPk(userAId),
                Social_1.UserSocialSettings.findByPk(userBId),
            ]);
            if (firstSettings?.friendshipMode !== "AGGRESSIVE" || secondSettings?.friendshipMode !== "AGGRESSIVE") {
                return "PEACEFUL";
            }
            return null;
        }
        const protection = await Social_1.UserFriendProtections.findOne({ where: { userAId, userBId } });
        if (!protection)
            return null;
        if (protection.expiresAt > new Date())
            return "COOLDOWN";
        await protection.destroy();
        return null;
    }
    static async RecordWebActivity(userId) {
        const now = Date.now();
        if (now - (activityWriteAt.get(userId) ?? 0) < 60_000)
            return;
        if (!(await Users_1.Users.findByPk(userId, { attributes: ["id"] })))
            return;
        await Social_1.UserSocialSettings.findOrCreate({
            where: { userId },
            defaults: {
                userId,
                friendshipMode: "PEACEFUL",
                friendshipModeChangedAt: null,
                lastWebSeenAt: new Date(now),
            },
        });
        await Social_1.UserSocialSettings.update({ lastWebSeenAt: new Date(now) }, { where: { userId } });
        activityWriteAt.set(userId, now);
    }
}
exports.SocialRepository = SocialRepository;
//# sourceMappingURL=SocialRepository.js.map