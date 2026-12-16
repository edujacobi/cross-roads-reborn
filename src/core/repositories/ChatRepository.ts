import { Op, Transaction, UniqueConstraintError, col, fn, literal } from "sequelize";
import { sequelize } from "#core/database/Database";
import { ChatMessages, ChatReadStates, ChatReports, GlobalChatPin, UserFriendships } from "#core/database/Social";
import type { ChatMessageScope, ChatReportStatus } from "#core/database/Social";
import GangMembers from "#core/database/GangMembers";
import { GangRoles } from "#core/database/GangRoles";
import { Users } from "#core/database/Users";
import { getClient } from "#bot/client";
import { Language } from "#core/models/Language";
import { AvatarDecorationList } from "#core/types/AvatarDecorations";
import { SocialRepository } from "#core/repositories/SocialRepository";

export const CHAT_MESSAGE_RETENTION_MS = 30 * 24 * 60 * 60_000;
const SEND_INTERVAL_MS = 2_000;
const MEGAPHONE_PRICE = 50;
const MEGAPHONE_DURATION_MS = 24 * 60 * 60_000;
const PRIVATE_CONVERSATION = "PRIVATE:";

export interface ChatMessageView {
	id: number;
	scope: ChatMessageScope;
	conversationKey: string;
	senderId: string;
	senderNickname: string | null;
	senderAvatarUrl: string | null;
	senderAvatarDecoration: string;
	recipientId: string | null;
	gangId: number | null;
	gangRole: string | null;
	content: string;
	isIgnored: boolean;
	canIgnore: boolean;
	isOfficial: boolean;
	promotedAt: string | null;
	createdAt: string;
}

export interface ChatPage {
	messages: ChatMessageView[];
	hasMore: boolean;
	activePin: { messageId: number; expiresAt: string } | null;
	canSend: boolean;
}

export interface PrivateChatView {
	userId: string;
	nickname: string | null;
	avatarUrl: string | null;
	avatarDecoration: string;
	lastMessage: ChatMessageView;
}

export interface ChatMessageAccess {
	scope: ChatMessageScope;
	conversationKey: string;
	senderId: string;
	recipientId: string | null;
	gangId: number | null;
	createdAt: Date | string;
}

export interface ChatReportReference {
	id: number;
	messageId: number;
	scope: ChatMessageScope;
}

export interface ChatReportPageView {
	entries: {
		id: number;
		messageId: number;
		scope: ChatMessageScope;
		senderId: string;
		gangId: number | null;
		reporterId: string;
		snapshotContent: string;
		reason: string;
		status: ChatReportStatus;
		createdAt: string;
		resolvedAt: string | null;
	}[];
	total: number;
}

export type ChatSendResult =
	| { status: "SENT"; message: ChatMessageView; balance: number | null }
	| { status: "INVALID_MESSAGE" | "NOT_AUTHORIZED" | "RATE_LIMITED" | "INSUFFICIENT_COINS" };

function sortedPair(firstId: string, secondId: string): [string, string] {
	return firstId < secondId ? [firstId, secondId] : [secondId, firstId];
}

function getConversationKey(userId: string, scope: ChatMessageScope, targetId?: string): string | null {
	if (scope === "GLOBAL") return "GLOBAL";
	if (!targetId) return null;
	if (scope === "GANG") {
		const gangId = Number(targetId);
		return Number.isSafeInteger(gangId) && gangId > 0 ? `GANG:${gangId}` : null;
	}
	if (targetId === userId) return null;
	const [firstId, secondId] = sortedPair(userId, targetId);
	return `${PRIVATE_CONVERSATION}${firstId}:${secondId}`;
}

async function getVisibleMessage(
	userId: string,
	messageId: number,
	transaction?: Transaction,
): Promise<ChatMessages | null> {
	const message = await ChatMessages.findByPk(messageId, { transaction });
	if (!message || !message.content || message.deletedAt || message.createdAt < new Date(Date.now() - CHAT_MESSAGE_RETENTION_MS)) {
		return null;
	}

	if (message.scope === "GANG") {
		if (message.gangId === null) return null;
		const membership = await GangMembers.findOne({
			where: { userId, gangId: message.gangId },
			transaction,
		});
		if (!membership || message.createdAt < membership.joinedAt) return null;
	}
	else if (message.scope === "PRIVATE" && !message.conversationKey.split(":").slice(1).includes(userId)) {
		return null;
	}
	return message;
}

async function toMessageViews(messages: ChatMessages[], viewerId?: string): Promise<ChatMessageView[]> {
	if (!messages.length) return [];
	const senderIds = [...new Set(messages.map(message => message.senderId))];
	const gangIds = [...new Set(messages.flatMap(message => message.gangId === null ? [] : [message.gangId]))];
	const [users, members, roles, ignoredUserIds, ignoreableUserIds] = await Promise.all([
		Users.findAll({
			attributes: ["id", "nickname", "avatarDecoration"],
			where: { id: { [Op.in]: senderIds } },
		}),
		gangIds.length
			? GangMembers.findAll({
				attributes: ["userId", "gangId", "roleId"],
				where: { userId: { [Op.in]: senderIds }, gangId: { [Op.in]: gangIds } },
			})
			: [],
		gangIds.length
			? GangRoles.findAll({ attributes: ["id", "gangId", "name"], where: { gangId: { [Op.in]: gangIds } } })
			: [],
		viewerId ? SocialRepository.GetIgnoredUserIds(viewerId) : [],
		viewerId
			? SocialRepository.GetIgnoreableUserIds(viewerId, senderIds)
			: [],
	]);
	const avatarUrls = await Promise.all(users.map(async user => {
		const discordUser = await getClient().users.fetch(user.id).catch(() => null);
		return [user.id, discordUser?.avatarURL() ?? null] as const;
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
			? AvatarDecorationList[sender.avatarDecoration]?.Description[Language.English] ?? "Default"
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

export interface ChatUnreadCounts {
	global: number;
	gang: number;
	private: number;
}

export class ChatRepository {
	static async GetUnreadCount(userId: string): Promise<ChatUnreadCounts> {
		const ignoredUserIds = await SocialRepository.GetIgnoredUserIds(userId);
		const senderCondition = ignoredUserIds.length
			? { [Op.and]: [{ [Op.ne]: userId }, { [Op.notIn]: ignoredUserIds }] }
			: { [Op.ne]: userId };
		const readStates = await ChatReadStates.findAll({
			attributes: ["conversationKey", "lastReadMessageId"],
			where: { userId },
		});
		const readStateByKey = new Map(readStates.map(state => [state.conversationKey, state.lastReadMessageId]));
		const retentionDate = new Date(Date.now() - CHAT_MESSAGE_RETENTION_MS);
		const globalUnread = await ChatMessages.count({
			where: {
				scope: "GLOBAL",
				senderId: senderCondition,
				conversationKey: "GLOBAL",
				id: { [Op.gt]: readStateByKey.get("GLOBAL") ?? 0 },
				content: { [Op.ne]: null },
				createdAt: { [Op.gte]: retentionDate },
			},
		});

		const membership = await GangMembers.findOne({ where: { userId } });
		const gangUnread = membership
			? await ChatMessages.count({
				where: {
					scope: "GANG",
					senderId: senderCondition,
					gangId: membership.gangId,
					conversationKey: `GANG:${membership.gangId}`,
					id: { [Op.gt]: readStateByKey.get(`GANG:${membership.gangId}`) ?? 0 },
					content: { [Op.ne]: null },
					createdAt: { [Op.gte]: membership.joinedAt },
				},
			})
			: 0;

		const privateConversations = await ChatMessages.findAll({
			attributes: ["conversationKey"],
			where: {
				scope: "PRIVATE",
				recipientId: userId,
				...(ignoredUserIds.length ? { senderId: { [Op.notIn]: ignoredUserIds } } : {}),
				content: { [Op.ne]: null },
				createdAt: { [Op.gte]: retentionDate },
			},
			group: ["conversationKey"],
		});
		const privateUnread = privateConversations.length
			? await ChatMessages.count({
				where: {
					scope: "PRIVATE",
					recipientId: userId,
					...(ignoredUserIds.length ? { senderId: { [Op.notIn]: ignoredUserIds } } : {}),
					content: { [Op.ne]: null },
					createdAt: { [Op.gte]: retentionDate },
					[Op.or]: privateConversations.map(({ conversationKey }) => ({
						conversationKey,
						id: { [Op.gt]: readStateByKey.get(conversationKey) ?? 0 },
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

	static async GetMessages(
		userId: string,
		scope: ChatMessageScope,
		targetId?: string,
		beforeId?: number,
		limit = 50,
	): Promise<ChatPage | null> {
		const conversationKey = getConversationKey(userId, scope, targetId);
		if (!conversationKey) return null;

		let membership: GangMembers | null = null;
		let canSend = true;
		if (scope === "GANG") {
			membership = await GangMembers.findOne({
				where: { userId, gangId: Number(targetId) },
			});
			if (!membership) return null;
		}
		else if (scope === "PRIVATE" && targetId) {
			const [userAId, userBId] = sortedPair(userId, targetId);
			const [isFriend, hasHistory, hasIgnore] = await Promise.all([
				UserFriendships.findOne({
					where: { userAId, userBId, status: "ACCEPTED" },
				}),
				ChatMessages.count({ where: { conversationKey } }),
				SocialRepository.HasIgnoreBetween(userId, targetId),
			]);
			if (!isFriend && !hasHistory) return null;
			canSend = Boolean(isFriend) && !hasIgnore;
		}

		const boundedLimit = Math.max(1, Math.min(limit, 100));
		const oldestVisibleAt = membership && membership.joinedAt > new Date(Date.now() - CHAT_MESSAGE_RETENTION_MS)
			? membership.joinedAt
			: new Date(Date.now() - CHAT_MESSAGE_RETENTION_MS);
		const ignoredUserIds = scope === "PRIVATE"
			? await SocialRepository.GetIgnoredUserIds(userId)
			: [];
		const messages = await ChatMessages.findAll({
			where: {
				conversationKey,
				content: { [Op.ne]: null },
				deletedAt: null,
				createdAt: { [Op.gte]: oldestVisibleAt },
				...(scope === "PRIVATE" && ignoredUserIds.length ? { senderId: { [Op.notIn]: ignoredUserIds } } : {}),
				...(beforeId ? { id: { [Op.lt]: beforeId } } : {}),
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

	static async GetPrivateChats(userId: string): Promise<PrivateChatView[]> {
		const ignoredUserIds = new Set(await SocialRepository.GetIgnoredUserIds(userId));
		const retentionDate = new Date(Date.now() - CHAT_MESSAGE_RETENTION_MS);
		const latestMessageIds = (await ChatMessages.findAll({
			attributes: [[fn("MAX", col("id")), "id"]],
			where: {
				scope: "PRIVATE",
				[Op.or]: [{ senderId: userId }, { recipientId: userId }],
				content: { [Op.ne]: null },
				deletedAt: null,
				createdAt: { [Op.gte]: retentionDate },
			},
			group: ["conversationKey"],
		})).map(message => message.id);
		if (!latestMessageIds.length) return [];

		const messages = await ChatMessages.findAll({
			where: { id: { [Op.in]: latestMessageIds } },
			order: [["createdAt", "DESC"], ["id", "DESC"]],
		});
		const participantRefs = messages.map(message => {
			const participantId = message.senderId === userId ? message.recipientId : message.senderId;
			if (!participantId) throw new Error(`Private chat message ${message.id} is missing its recipient.`);
			return { messageId: message.id, userId: participantId };
		}).filter(participant => !ignoredUserIds.has(participant.userId));
		const visibleMessageIds = new Set(participantRefs.map(participant => participant.messageId));
		const visibleMessages = messages.filter(message => visibleMessageIds.has(message.id));
		const [messageViews, participantProfiles] = await Promise.all([
			toMessageViews(visibleMessages, userId),
			Users.findAll({
				attributes: ["id", "nickname", "avatarDecoration"],
				where: {
					id: { [Op.in]: participantRefs.map(participant => participant.userId) },
				},
			}),
		]);
		const avatarUrls = await Promise.all(participantProfiles.map(async participant => {
			const discordUser = await getClient().users.fetch(participant.id).catch(() => null);
			return [participant.id, discordUser?.avatarURL() ?? null] as const;
		}));
		const participantsById = new Map(participantProfiles.map(participant => [participant.id, participant]));
		const avatarUrlById = new Map(avatarUrls);
		const messageViewById = new Map(messageViews.map(message => [message.id, message]));
		const participantIdByMessageId = new Map(
			participantRefs.map(({ messageId, userId }) => [messageId, userId]),
		);

		return visibleMessages.map(message => {
			const participantId = participantIdByMessageId.get(message.id);
			if (!participantId) throw new Error(`Private chat message ${message.id} is missing its recipient.`);
			const participant = participantsById.get(participantId);
			const lastMessage = messageViewById.get(message.id);
			if (!lastMessage) throw new Error(`Private chat message ${message.id} could not be loaded.`);
			return {
				userId: participantId,
				nickname: participant?.nickname ?? null,
				avatarUrl: avatarUrlById.get(participantId) ?? null,
				avatarDecoration: participant
					? (AvatarDecorationList[participant.avatarDecoration]?.Description[Language.English] ?? "Default")
						.toLowerCase().replaceAll(" ", "_")
					: "default",
				lastMessage,
			};
		});
	}

	static async SendMessage(
		userId: string,
		scope: ChatMessageScope,
		targetId: string | undefined,
		content: string,
		promote: boolean,
	): Promise<ChatSendResult> {
		const cleanContent = content.trim();
		if (!cleanContent || cleanContent.length > 280 || (promote && scope !== "GLOBAL")) {
			return { status: "INVALID_MESSAGE" };
		}
		const conversationKey = getConversationKey(userId, scope, targetId);
		if (!conversationKey) return { status: "NOT_AUTHORIZED" };

		type TransactionResult =
			| Exclude<ChatSendResult, { status: "SENT" }>
			| { status: "SENT"; message: ChatMessages; balance: number | null };
		const result: TransactionResult = await sequelize.transaction<TransactionResult>(
			{ type: Transaction.TYPES.IMMEDIATE },
			async (transaction): Promise<TransactionResult> => {
				const now = new Date();
				if (scope === "GANG") {
					const membership = await GangMembers.findOne({
						where: { userId, gangId: Number(targetId) },
						transaction,
					});
					if (!membership) return { status: "NOT_AUTHORIZED" };
				}
				else if (scope === "PRIVATE" && targetId) {
					const [userAId, userBId] = sortedPair(userId, targetId);
					const [friendship, recipient, hasIgnore] = await Promise.all([
						UserFriendships.findOne({
							where: { userAId, userBId, status: "ACCEPTED" },
							transaction,
						}),
						Users.findByPk(targetId, { attributes: ["id"], transaction }),
						SocialRepository.HasIgnoreBetween(userId, targetId),
					]);
					if (!friendship || !recipient || hasIgnore) return { status: "NOT_AUTHORIZED" };
				}

				const recentMessage = await ChatMessages.findOne({
					where: {
						senderId: userId,
						isOfficial: false,
						createdAt: { [Op.gt]: new Date(now.getTime() - SEND_INTERVAL_MS) },
					},
					order: [["id", "DESC"]],
					transaction,
				});
				if (recentMessage) return { status: "RATE_LIMITED" };

				if (promote) {
					const [charged] = await Users.update(
						{ specialCoin: literal(`specialCoin - ${MEGAPHONE_PRICE}`) },
						{ where: { id: userId, specialCoin: { [Op.gte]: MEGAPHONE_PRICE } }, transaction },
					);
					if (!charged) return { status: "INSUFFICIENT_COINS" };
				}

				const message = await ChatMessages.create({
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
					await GlobalChatPin.upsert({
						id: "GLOBAL",
						messageId: message.id,
						expiresAt: new Date(now.getTime() + MEGAPHONE_DURATION_MS),
					}, { transaction });
				}

				const user = promote
					? await Users.findByPk(userId, { attributes: ["specialCoin"], transaction })
					: null;
				return {
					status: "SENT",
					message,
					balance: user?.specialCoin ?? null,
				};
			});
		if (result.status !== "SENT") return result;
		return { ...result, message: (await toMessageViews([result.message], userId))[0] };
	}

	static async PostOfficialGangMessage(gangId: number, senderId: string, content: string): Promise<ChatMessageView> {
		const cleanContent = content.trim();
		if (!cleanContent || cleanContent.length > 4_000) {
			throw new RangeError("Official gang messages must contain between 1 and 4,000 characters.");
		}
		const conversationKey = `GANG:${gangId}`;
		const message = await ChatMessages.create({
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

	static async MarkRead(userId: string, scope: ChatMessageScope, targetId?: string): Promise<boolean> {
		const conversationKey = getConversationKey(userId, scope, targetId);
		if (!conversationKey) return false;
		const page = await this.GetMessages(userId, scope, targetId, undefined, 1);
		const lastMessageId = page?.messages.at(-1)?.id;
		if (!lastMessageId) return true;

		await ChatReadStates.upsert({
			userId,
			conversationKey,
			lastReadMessageId: lastMessageId,
			updatedAt: new Date(),
		});
		return true;
	}

	static async GetActivePin(): Promise<{ messageId: number; expiresAt: string } | null> {
		const pin = await GlobalChatPin.findByPk("GLOBAL");
		if (!pin) return null;
		if (pin.expiresAt <= new Date()) {
			await pin.destroy();
			return null;
		}
		return { messageId: pin.messageId, expiresAt: pin.expiresAt.toISOString() };
	}

	static async GetMessageForReport(userId: string, messageId: number): Promise<ChatMessages | null> {
		return await getVisibleMessage(userId, messageId);
	}

	static async GetMessageForAdmin(messageId: number): Promise<ChatMessages | null> {
		return await ChatMessages.findByPk(messageId);
	}

	static async GetGlobalMessageForAdmin(messageId: number): Promise<ChatMessages | null> {
		return await ChatMessages.findOne({ where: { id: messageId, scope: "GLOBAL" } });
	}

	static async GetReport(reportId: number): Promise<ChatReportReference | null> {
		const report = await ChatReports.findByPk(reportId, { attributes: ["id", "messageId", "snapshotScope"] });
		return report ? { id: report.id, messageId: report.messageId, scope: report.snapshotScope } : null;
	}

	static async CreateReport(
		userId: string,
		messageId: number,
		reason: string,
	): Promise<"CREATED" | "INVALID_REASON" | "NOT_FOUND" | "ALREADY_REPORTED"> {
		const cleanReason = reason.trim();
		if (!cleanReason || cleanReason.length > 1_000) return "INVALID_REASON";
		const message = await getVisibleMessage(userId, messageId);
		if (!message?.content) return "NOT_FOUND";
		try {
			await ChatReports.create({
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
			if (error instanceof UniqueConstraintError) return "ALREADY_REPORTED";
			throw error;
		}
	}

	static async GetReportPage(limit = 25, offset = 0, status?: ChatReportStatus): Promise<ChatReportPageView> {
		const page = await ChatReports.findAndCountAll({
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

	static async CanReceiveMessage(userId: string, message: ChatMessageAccess): Promise<boolean> {
		if (message.scope === "GLOBAL") return true;
		if (message.scope === "PRIVATE") {
			if (!message.conversationKey.split(":").slice(1).includes(userId)) return false;
			return !await SocialRepository.GetIgnoredUserIds(userId).then(ids => ids.includes(message.senderId));
		}
		if (message.gangId === null) return false;
		const membership = await GangMembers.findOne({
			where: { userId, gangId: message.gangId },
		});
		return Boolean(membership && new Date(message.createdAt) >= membership.joinedAt);
	}

	static async GetMessageVisibility(userId: string, message: ChatMessageAccess): Promise<{
		isIgnored: boolean;
		canIgnore: boolean;
	}> {
		const [ignoredUserIds, canIgnore] = await Promise.all([
			SocialRepository.GetIgnoredUserIds(userId),
			SocialRepository.CanIgnoreUser(userId, message.senderId),
		]);
		return { isIgnored: ignoredUserIds.includes(message.senderId), canIgnore };
	}

	static async ResolveReport(reportId: number, actorId: string, status: "RESOLVED" | "DISMISSED"): Promise<boolean> {
		const [updated] = await ChatReports.update({
			status,
			reviewedById: actorId,
			resolvedAt: new Date(),
		}, { where: { id: reportId, status: "PENDING" } });
		return updated === 1;
	}

	static async DeleteMessage(
		messageId: number,
		actorId: string,
		existingTransaction?: Transaction,
	): Promise<ChatMessages | null> {
		const deleteInTransaction = async (transaction: Transaction) => {
			const message = await ChatMessages.findByPk(messageId, { transaction });
			if (!message || !message.content) return null;
			await message.update({ content: null, deletedAt: new Date(), deletedById: actorId }, { transaction });
			const pin = await GlobalChatPin.findByPk("GLOBAL", { transaction });
			if (pin?.messageId === messageId) await pin.destroy({ transaction });
			return message;
		};
		return existingTransaction
			? await deleteInTransaction(existingTransaction)
			: await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, deleteInTransaction);
	}

	static async CleanupExpiredMessages(cutoff = new Date(Date.now() - CHAT_MESSAGE_RETENTION_MS)): Promise<number> {
		const [updated] = await ChatMessages.update({ content: null }, {
			where: {
				createdAt: { [Op.lt]: cutoff },
				content: { [Op.ne]: null },
			},
		});
		await GlobalChatPin.destroy({ where: { expiresAt: { [Op.lte]: new Date() } } });
		return updated;
	}
}
