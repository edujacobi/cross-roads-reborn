"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatRepository = exports.CHAT_MESSAGE_RETENTION_MS = void 0;
const sequelize_1 = require("sequelize");
const Database_1 = require("#core/database/Database");
const Social_1 = require("#core/database/Social");
const GangMembers_1 = __importDefault(require("#core/database/GangMembers"));
const GangRoles_1 = require("#core/database/GangRoles");
const Users_1 = require("#core/database/Users");
const client_1 = require("#bot/client");
const Language_1 = require("#core/models/Language");
const AvatarDecorations_1 = require("#core/types/AvatarDecorations");
const SocialRepository_1 = require("#core/repositories/SocialRepository");
exports.CHAT_MESSAGE_RETENTION_MS = 30 * 24 * 60 * 60_000;
const SEND_INTERVAL_MS = 2_000;
const MEGAPHONE_PRICE = 50;
const MEGAPHONE_DURATION_MS = 24 * 60 * 60_000;
const PRIVATE_CONVERSATION = "PRIVATE:";
function sortedPair(firstId, secondId) {
    return firstId < secondId ? [firstId, secondId] : [secondId, firstId];
}
function getConversationKey(userId, scope, targetId) {
    if (scope === "GLOBAL")
        return "GLOBAL";
    if (!targetId)
        return null;
    if (scope === "GANG") {
        const gangId = Number(targetId);
        return Number.isSafeInteger(gangId) && gangId > 0 ? `GANG:${gangId}` : null;
    }
    if (targetId === userId)
        return null;
    const [firstId, secondId] = sortedPair(userId, targetId);
    return `${PRIVATE_CONVERSATION}${firstId}:${secondId}`;
}
async function getVisibleMessage(userId, messageId, transaction) {
    const message = await Social_1.ChatMessages.findByPk(messageId, { transaction });
    if (!message || !message.content || message.deletedAt || message.createdAt < new Date(Date.now() - exports.CHAT_MESSAGE_RETENTION_MS)) {
        return null;
    }
    if (message.scope === "GANG") {
        if (message.gangId === null)
            return null;
        const membership = await GangMembers_1.default.findOne({
            where: { userId, gangId: message.gangId },
            transaction,
        });
        if (!membership || message.createdAt < membership.joinedAt)
            return null;
    }
    else if (message.scope === "PRIVATE" && !message.conversationKey.split(":").slice(1).includes(userId)) {
        return null;
    }
    return message;
}
async function toMessageViews(messages, viewerId) {
    if (!messages.length)
        return [];
    const senderIds = [...new Set(messages.map(message => message.senderId))];
    const gangIds = [...new Set(messages.flatMap(message => message.gangId === null ? [] : [message.gangId]))];
    const [users, members, roles, ignoredUserIds, ignoreableUserIds] = await Promise.all([
        Users_1.Users.findAll({
            attributes: ["id", "nickname", "avatarDecoration"],
            where: { id: { [sequelize_1.Op.in]: senderIds } },
        }),
        gangIds.length
            ? GangMembers_1.default.findAll({
                attributes: ["userId", "gangId", "roleId"],
                where: { userId: { [sequelize_1.Op.in]: senderIds }, gangId: { [sequelize_1.Op.in]: gangIds } },
            })
            : [],
        gangIds.length
            ? GangRoles_1.GangRoles.findAll({ attributes: ["id", "gangId", "name"], where: { gangId: { [sequelize_1.Op.in]: gangIds } } })
            : [],
        viewerId ? SocialRepository_1.SocialRepository.GetIgnoredUserIds(viewerId) : [],
        viewerId
            ? SocialRepository_1.SocialRepository.GetIgnoreableUserIds(viewerId, senderIds)
            : [],
    ]);
    const avatarUrls = await Promise.all(users.map(async (user) => {
        const discordUser = await (0, client_1.getClient)().users.fetch(user.id).catch(() => null);
        return [user.id, discordUser?.avatarURL() ?? null];
    }));
    const usersById = new Map(users.map(user => [user.id, user]));
    const avatarUrlById = new Map(avatarUrls);
    const roleIdByMember = new Map(members.map(member => [`${member.gangId}:${member.userId}`, member.roleId]));
    const roleNameById = new Map(roles.map(role => [`${role.gangId}:${role.id}`, role.name]));
    const ignoredIds = new Set(ignoredUserIds);
    const canIgnoreIds = new Set(ignoreableUserIds);
    return messages.map(message => {
        const sender = usersById.get(message.senderId);
        const decoration = sender
            ? AvatarDecorations_1.AvatarDecorationList[sender.avatarDecoration]?.Description[Language_1.Language.English] ?? "Default"
            : "Default";
        return {
            id: message.id,
            scope: message.scope,
            conversationKey: message.conversationKey,
            senderId: message.senderId,
            senderNickname: sender?.nickname ?? null,
            senderAvatarUrl: avatarUrlById.get(message.senderId) ?? null,
            senderAvatarDecoration: decoration.toLowerCase().replaceAll(" ", "_"),
            recipientId: message.recipientId,
            gangId: message.gangId,
            gangRole: message.gangId === null
                ? null
                : roleNameById.get(`${message.gangId}:${roleIdByMember.get(`${message.gangId}:${message.senderId}`)}`) ?? null,
            content: message.content ?? "",
            isIgnored: ignoredIds.has(message.senderId),
            canIgnore: canIgnoreIds.has(message.senderId),
            isOfficial: message.isOfficial,
            promotedAt: message.promotedAt?.toISOString() ?? null,
            createdAt: message.createdAt.toISOString(),
        };
    });
}
class ChatRepository {
    static async GetUnreadCount(userId) {
        const ignoredUserIds = await SocialRepository_1.SocialRepository.GetIgnoredUserIds(userId);
        const senderCondition = ignoredUserIds.length
            ? { [sequelize_1.Op.and]: [{ [sequelize_1.Op.ne]: userId }, { [sequelize_1.Op.notIn]: ignoredUserIds }] }
            : { [sequelize_1.Op.ne]: userId };
        const readStates = await Social_1.ChatReadStates.findAll({
            attributes: ["conversationKey", "lastReadMessageId"],
            where: { userId },
        });
        const readStateByKey = new Map(readStates.map(state => [state.conversationKey, state.lastReadMessageId]));
        const retentionDate = new Date(Date.now() - exports.CHAT_MESSAGE_RETENTION_MS);
        const globalUnread = await Social_1.ChatMessages.count({
            where: {
                scope: "GLOBAL",
                senderId: senderCondition,
                conversationKey: "GLOBAL",
                id: { [sequelize_1.Op.gt]: readStateByKey.get("GLOBAL") ?? 0 },
                content: { [sequelize_1.Op.ne]: null },
                createdAt: { [sequelize_1.Op.gte]: retentionDate },
            },
        });
        const membership = await GangMembers_1.default.findOne({ where: { userId } });
        const gangUnread = membership
            ? await Social_1.ChatMessages.count({
                where: {
                    scope: "GANG",
                    senderId: senderCondition,
                    gangId: membership.gangId,
                    conversationKey: `GANG:${membership.gangId}`,
                    id: { [sequelize_1.Op.gt]: readStateByKey.get(`GANG:${membership.gangId}`) ?? 0 },
                    content: { [sequelize_1.Op.ne]: null },
                    createdAt: { [sequelize_1.Op.gte]: membership.joinedAt },
                },
            })
            : 0;
        const privateConversations = await Social_1.ChatMessages.findAll({
            attributes: ["conversationKey"],
            where: {
                scope: "PRIVATE",
                recipientId: userId,
                ...(ignoredUserIds.length ? { senderId: { [sequelize_1.Op.notIn]: ignoredUserIds } } : {}),
                content: { [sequelize_1.Op.ne]: null },
                createdAt: { [sequelize_1.Op.gte]: retentionDate },
            },
            group: ["conversationKey"],
        });
        const privateUnread = privateConversations.length
            ? await Social_1.ChatMessages.count({
                where: {
                    scope: "PRIVATE",
                    recipientId: userId,
                    ...(ignoredUserIds.length ? { senderId: { [sequelize_1.Op.notIn]: ignoredUserIds } } : {}),
                    content: { [sequelize_1.Op.ne]: null },
                    createdAt: { [sequelize_1.Op.gte]: retentionDate },
                    [sequelize_1.Op.or]: privateConversations.map(({ conversationKey }) => ({
                        conversationKey,
                        id: { [sequelize_1.Op.gt]: readStateByKey.get(conversationKey) ?? 0 },
                    })),
                },
            })
            : 0;
        return {
            global: globalUnread,
            gang: gangUnread,
            private: privateUnread,
        };
    }
    static async GetMessages(userId, scope, targetId, beforeId, limit = 50) {
        const conversationKey = getConversationKey(userId, scope, targetId);
        if (!conversationKey)
            return null;
        let membership = null;
        let canSend = true;
        if (scope === "GANG") {
            membership = await GangMembers_1.default.findOne({
                where: { userId, gangId: Number(targetId) },
            });
            if (!membership)
                return null;
        }
        else if (scope === "PRIVATE" && targetId) {
            const [userAId, userBId] = sortedPair(userId, targetId);
            const [isFriend, hasHistory, hasIgnore] = await Promise.all([
                Social_1.UserFriendships.findOne({
                    where: { userAId, userBId, status: "ACCEPTED" },
                }),
                Social_1.ChatMessages.count({ where: { conversationKey } }),
                SocialRepository_1.SocialRepository.HasIgnoreBetween(userId, targetId),
            ]);
            if (!isFriend && !hasHistory)
                return null;
            canSend = Boolean(isFriend) && !hasIgnore;
        }
        const boundedLimit = Math.max(1, Math.min(limit, 100));
        const oldestVisibleAt = membership && membership.joinedAt > new Date(Date.now() - exports.CHAT_MESSAGE_RETENTION_MS)
            ? membership.joinedAt
            : new Date(Date.now() - exports.CHAT_MESSAGE_RETENTION_MS);
        const ignoredUserIds = scope === "PRIVATE"
            ? await SocialRepository_1.SocialRepository.GetIgnoredUserIds(userId)
            : [];
        const messages = await Social_1.ChatMessages.findAll({
            where: {
                conversationKey,
                content: { [sequelize_1.Op.ne]: null },
                deletedAt: null,
                createdAt: { [sequelize_1.Op.gte]: oldestVisibleAt },
                ...(scope === "PRIVATE" && ignoredUserIds.length ? { senderId: { [sequelize_1.Op.notIn]: ignoredUserIds } } : {}),
                ...(beforeId ? { id: { [sequelize_1.Op.lt]: beforeId } } : {}),
            },
            order: [["id", "DESC"]],
            limit: boundedLimit + 1,
        });
        const hasMore = messages.length > boundedLimit;
        const currentMessages = (hasMore ? messages.slice(0, boundedLimit) : messages).reverse();
        const activePin = scope === "GLOBAL" ? await this.GetActivePin() : null;
        return {
            messages: await toMessageViews(currentMessages, userId),
            hasMore,
            activePin,
            canSend,
        };
    }
    static async GetPrivateChats(userId) {
        const ignoredUserIds = new Set(await SocialRepository_1.SocialRepository.GetIgnoredUserIds(userId));
        const retentionDate = new Date(Date.now() - exports.CHAT_MESSAGE_RETENTION_MS);
        const latestMessageIds = (await Social_1.ChatMessages.findAll({
            attributes: [[(0, sequelize_1.fn)("MAX", (0, sequelize_1.col)("id")), "id"]],
            where: {
                scope: "PRIVATE",
                [sequelize_1.Op.or]: [{ senderId: userId }, { recipientId: userId }],
                content: { [sequelize_1.Op.ne]: null },
                deletedAt: null,
                createdAt: { [sequelize_1.Op.gte]: retentionDate },
            },
            group: ["conversationKey"],
        })).map(message => message.id);
        if (!latestMessageIds.length)
            return [];
        const messages = await Social_1.ChatMessages.findAll({
            where: { id: { [sequelize_1.Op.in]: latestMessageIds } },
            order: [["createdAt", "DESC"], ["id", "DESC"]],
        });
        const participantRefs = messages.map(message => {
            const participantId = message.senderId === userId ? message.recipientId : message.senderId;
            if (!participantId)
                throw new Error(`Private chat message ${message.id} is missing its recipient.`);
            return { messageId: message.id, userId: participantId };
        }).filter(participant => !ignoredUserIds.has(participant.userId));
        const visibleMessageIds = new Set(participantRefs.map(participant => participant.messageId));
        const visibleMessages = messages.filter(message => visibleMessageIds.has(message.id));
        const [messageViews, participantProfiles] = await Promise.all([
            toMessageViews(visibleMessages, userId),
            Users_1.Users.findAll({
                attributes: ["id", "nickname", "avatarDecoration"],
                where: {
                    id: { [sequelize_1.Op.in]: participantRefs.map(participant => participant.userId) },
                },
            }),
        ]);
        const avatarUrls = await Promise.all(participantProfiles.map(async (participant) => {
            const discordUser = await (0, client_1.getClient)().users.fetch(participant.id).catch(() => null);
            return [participant.id, discordUser?.avatarURL() ?? null];
        }));
        const participantsById = new Map(participantProfiles.map(participant => [participant.id, participant]));
        const avatarUrlById = new Map(avatarUrls);
        const messageViewById = new Map(messageViews.map(message => [message.id, message]));
        const participantIdByMessageId = new Map(participantRefs.map(({ messageId, userId }) => [messageId, userId]));
        return visibleMessages.map(message => {
            const participantId = participantIdByMessageId.get(message.id);
            if (!participantId)
                throw new Error(`Private chat message ${message.id} is missing its recipient.`);
            const participant = participantsById.get(participantId);
            const lastMessage = messageViewById.get(message.id);
            if (!lastMessage)
                throw new Error(`Private chat message ${message.id} could not be loaded.`);
            return {
                userId: participantId,
                nickname: participant?.nickname ?? null,
                avatarUrl: avatarUrlById.get(participantId) ?? null,
                avatarDecoration: participant
                    ? (AvatarDecorations_1.AvatarDecorationList[participant.avatarDecoration]?.Description[Language_1.Language.English] ?? "Default")
                        .toLowerCase().replaceAll(" ", "_")
                    : "default",
                lastMessage,
            };
        });
    }
    static async SendMessage(userId, scope, targetId, content, promote) {
        const cleanContent = content.trim();
        if (!cleanContent || cleanContent.length > 280 || (promote && scope !== "GLOBAL")) {
            return { status: "INVALID_MESSAGE" };
        }
        const conversationKey = getConversationKey(userId, scope, targetId);
        if (!conversationKey)
            return { status: "NOT_AUTHORIZED" };
        const result = await Database_1.sequelize.transaction({ type: sequelize_1.Transaction.TYPES.IMMEDIATE }, async (transaction) => {
            const now = new Date();
            if (scope === "GANG") {
                const membership = await GangMembers_1.default.findOne({
                    where: { userId, gangId: Number(targetId) },
                    transaction,
                });
                if (!membership)
                    return { status: "NOT_AUTHORIZED" };
            }
            else if (scope === "PRIVATE" && targetId) {
                const [userAId, userBId] = sortedPair(userId, targetId);
                const [friendship, recipient, hasIgnore] = await Promise.all([
                    Social_1.UserFriendships.findOne({
                        where: { userAId, userBId, status: "ACCEPTED" },
                        transaction,
                    }),
                    Users_1.Users.findByPk(targetId, { attributes: ["id"], transaction }),
                    SocialRepository_1.SocialRepository.HasIgnoreBetween(userId, targetId),
                ]);
                if (!friendship || !recipient || hasIgnore)
                    return { status: "NOT_AUTHORIZED" };
            }
            const recentMessage = await Social_1.ChatMessages.findOne({
                where: {
                    senderId: userId,
                    isOfficial: false,
                    createdAt: { [sequelize_1.Op.gt]: new Date(now.getTime() - SEND_INTERVAL_MS) },
                },
                order: [["id", "DESC"]],
                transaction,
            });
            if (recentMessage)
                return { status: "RATE_LIMITED" };
            if (promote) {
                const [charged] = await Users_1.Users.update({ specialCoin: (0, sequelize_1.literal)(`specialCoin - ${MEGAPHONE_PRICE}`) }, { where: { id: userId, specialCoin: { [sequelize_1.Op.gte]: MEGAPHONE_PRICE } }, transaction });
                if (!charged)
                    return { status: "INSUFFICIENT_COINS" };
            }
            const message = await Social_1.ChatMessages.create({
                scope,
                conversationKey,
                senderId: userId,
                recipientId: scope === "PRIVATE" ? targetId ?? null : null,
                gangId: scope === "GANG" ? Number(targetId) : null,
                content: cleanContent,
                isOfficial: false,
                promotedAt: promote ? now : null,
                deletedAt: null,
                deletedById: null,
            }, { transaction });
            if (promote) {
                await Social_1.GlobalChatPin.upsert({
                    id: "GLOBAL",
                    messageId: message.id,
                    expiresAt: new Date(now.getTime() + MEGAPHONE_DURATION_MS),
                }, { transaction });
            }
            const user = promote
                ? await Users_1.Users.findByPk(userId, { attributes: ["specialCoin"], transaction })
                : null;
            return {
                status: "SENT",
                message,
                balance: user?.specialCoin ?? null,
            };
        });
        if (result.status !== "SENT")
            return result;
        return { ...result, message: (await toMessageViews([result.message], userId))[0] };
    }
    static async PostOfficialGangMessage(gangId, senderId, content) {
        const cleanContent = content.trim();
        if (!cleanContent || cleanContent.length > 4_000) {
            throw new RangeError("Official gang messages must contain between 1 and 4,000 characters.");
        }
        const conversationKey = `GANG:${gangId}`;
        const message = await Social_1.ChatMessages.create({
            scope: "GANG",
            conversationKey,
            senderId,
            recipientId: null,
            gangId,
            content: cleanContent,
            isOfficial: true,
            promotedAt: null,
            deletedAt: null,
            deletedById: null,
        });
        return (await toMessageViews([message]))[0];
    }
    static async MarkRead(userId, scope, targetId) {
        const conversationKey = getConversationKey(userId, scope, targetId);
        if (!conversationKey)
            return false;
        const page = await this.GetMessages(userId, scope, targetId, undefined, 1);
        const lastMessageId = page?.messages.at(-1)?.id;
        if (!lastMessageId)
            return true;
        await Social_1.ChatReadStates.upsert({
            userId,
            conversationKey,
            lastReadMessageId: lastMessageId,
            updatedAt: new Date(),
        });
        return true;
    }
    static async GetActivePin() {
        const pin = await Social_1.GlobalChatPin.findByPk("GLOBAL");
        if (!pin)
            return null;
        if (pin.expiresAt <= new Date()) {
            await pin.destroy();
            return null;
        }
        return { messageId: pin.messageId, expiresAt: pin.expiresAt.toISOString() };
    }
    static async GetMessageForReport(userId, messageId) {
        return await getVisibleMessage(userId, messageId);
    }
    static async GetMessageForAdmin(messageId) {
        return await Social_1.ChatMessages.findByPk(messageId);
    }
    static async GetGlobalMessageForAdmin(messageId) {
        return await Social_1.ChatMessages.findOne({ where: { id: messageId, scope: "GLOBAL" } });
    }
    static async GetReport(reportId) {
        const report = await Social_1.ChatReports.findByPk(reportId, { attributes: ["id", "messageId", "snapshotScope"] });
        return report ? { id: report.id, messageId: report.messageId, scope: report.snapshotScope } : null;
    }
    static async CreateReport(userId, messageId, reason) {
        const cleanReason = reason.trim();
        if (!cleanReason || cleanReason.length > 1_000)
            return "INVALID_REASON";
        const message = await getVisibleMessage(userId, messageId);
        if (!message?.content)
            return "NOT_FOUND";
        try {
            await Social_1.ChatReports.create({
                messageId,
                snapshotScope: message.scope,
                snapshotSenderId: message.senderId,
                snapshotGangId: message.gangId,
                reporterId: userId,
                snapshotContent: message.content,
                reason: cleanReason,
                status: "PENDING",
                reviewedById: null,
                resolvedAt: null,
            });
            return "CREATED";
        }
        catch (error) {
            if (error instanceof sequelize_1.UniqueConstraintError)
                return "ALREADY_REPORTED";
            throw error;
        }
    }
    static async GetReportPage(limit = 25, offset = 0, status) {
        const page = await Social_1.ChatReports.findAndCountAll({
            where: status ? { status } : undefined,
            order: [["createdAt", "DESC"], ["id", "DESC"]],
            limit: Math.max(1, Math.min(limit, 100)),
            offset: Math.max(0, offset),
        });
        return {
            entries: page.rows.map(report => ({
                id: report.id,
                messageId: report.messageId,
                scope: report.snapshotScope,
                senderId: report.snapshotSenderId,
                gangId: report.snapshotGangId,
                reporterId: report.reporterId,
                snapshotContent: report.snapshotContent,
                reason: report.reason,
                status: report.status,
                createdAt: report.createdAt.toISOString(),
                resolvedAt: report.resolvedAt?.toISOString() ?? null,
            })),
            total: page.count,
        };
    }
    static async CanReceiveMessage(userId, message) {
        if (message.scope === "GLOBAL")
            return true;
        if (message.scope === "PRIVATE") {
            if (!message.conversationKey.split(":").slice(1).includes(userId))
                return false;
            return !await SocialRepository_1.SocialRepository.GetIgnoredUserIds(userId).then(ids => ids.includes(message.senderId));
        }
        if (message.gangId === null)
            return false;
        const membership = await GangMembers_1.default.findOne({
            where: { userId, gangId: message.gangId },
        });
        return Boolean(membership && new Date(message.createdAt) >= membership.joinedAt);
    }
    static async GetMessageVisibility(userId, message) {
        const [ignoredUserIds, canIgnore] = await Promise.all([
            SocialRepository_1.SocialRepository.GetIgnoredUserIds(userId),
            SocialRepository_1.SocialRepository.CanIgnoreUser(userId, message.senderId),
        ]);
        return { isIgnored: ignoredUserIds.includes(message.senderId), canIgnore };
    }
    static async ResolveReport(reportId, actorId, status) {
        const [updated] = await Social_1.ChatReports.update({
            status,
            reviewedById: actorId,
            resolvedAt: new Date(),
        }, { where: { id: reportId, status: "PENDING" } });
        return updated === 1;
    }
    static async DeleteMessage(messageId, actorId, existingTransaction) {
        const deleteInTransaction = async (transaction) => {
            const message = await Social_1.ChatMessages.findByPk(messageId, { transaction });
            if (!message || !message.content)
                return null;
            await message.update({ content: null, deletedAt: new Date(), deletedById: actorId }, { transaction });
            const pin = await Social_1.GlobalChatPin.findByPk("GLOBAL", { transaction });
            if (pin?.messageId === messageId)
                await pin.destroy({ transaction });
            return message;
        };
        return existingTransaction
            ? await deleteInTransaction(existingTransaction)
            : await Database_1.sequelize.transaction({ type: sequelize_1.Transaction.TYPES.IMMEDIATE }, deleteInTransaction);
    }
    static async CleanupExpiredMessages(cutoff = new Date(Date.now() - exports.CHAT_MESSAGE_RETENTION_MS)) {
        const [updated] = await Social_1.ChatMessages.update({ content: null }, {
            where: {
                createdAt: { [sequelize_1.Op.lt]: cutoff },
                content: { [sequelize_1.Op.ne]: null },
            },
        });
        await Social_1.GlobalChatPin.destroy({ where: { expiresAt: { [sequelize_1.Op.lte]: new Date() } } });
        return updated;
    }
}
exports.ChatRepository = ChatRepository;
//# sourceMappingURL=ChatRepository.js.map