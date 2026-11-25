import { GraphQLError } from "graphql";
import { AdminAuditLog } from "#core/models/AdminAuditLog";
import { AdminAuditActionId, AdminAuditSettingId } from "#core/types/AdminAuditLog";
import { Vault } from "#core/models/Vault";
import { User } from "#core/models/User";
import { UserRepository } from "#core/repositories/UserRepository";
import { UserItemRepository } from "#core/repositories/UserItemRepository";
import { Language } from "#core/models/Language";
import { ItemList, ItemType } from "#core/types/Items";
import { BundleId } from "#core/types/Ids";
import { ClassList } from "#core/types/Classes";
import { BadgeList } from "#core/types/Badges";
import { UserBadge } from "#core/models/UserBadge";
import { addHours } from "date-fns";
import { randomBytes } from "node:crypto";
import { logger } from "#shared/log";
import type { GraphQLContext } from "#api/types";
import { formatDate, formatMoney } from "#bot/utils/ui";
import { CrColors } from "#bot/utils/colors";
import { sendPrivateMessage } from "#bot/utils/discordInteractions";
import { GangRepository } from "#core/repositories/GangRepository";
import type { ResolverFn } from "./helpers";
import {
	assertAuthenticated,
	assertCanWrite,
	assertDeveloper,
	getActionValue,
	getCooldownValue,
	getCurrentDiscordProfile,
	mapUserDetail,
	recordAdminAction,
} from "./helpers";

const AdminNotificationStrings = {
	[Language.English]: {
		specialCoinsReceived: (amount: string) => `You received ${amount} Special Coins!`,
		specialCoinsRemoved: (amount: string) => `Your balance was reduced by ${amount} Special Coins.`,
		badgeReceived: (badge: string) => `You received the **${badge}** badge!`,
	},
	[Language.Portuguese]: {
		specialCoinsReceived: (amount: string) => `Você recebeu ${amount} Moedas Especiais!`,
		specialCoinsRemoved: (amount: string) => `Seu saldo foi reduzido em ${amount} Moedas Especiais.`,
		badgeReceived: (badge: string) => `Você recebeu a insígnia **${badge}**!`,
	},
	[Language.Spanish]: {
		specialCoinsReceived: (amount: string) => `¡Has recibido ${amount} Monedas Especiales!`,
		specialCoinsRemoved: (amount: string) => `Tu saldo se redujo en ${amount} Monedas Especiales.`,
		badgeReceived: (badge: string) => `¡Has recibido la insignia **${badge}**!`,
	},
} as const;

export const adminResolvers: {
	Query: Record<string, ResolverFn>;
	Mutation: Record<string, ResolverFn>;
} = {
	Query: {
		adminAuditLogs: async (
			_: unknown,
			args: { limit?: number; offset?: number; actionId?: number | null },
			context: GraphQLContext,
		) => {
			const user = assertAuthenticated(context);
			if (user.role !== "DEVELOPER" && user.role !== "MODERATOR") {
				throw new GraphQLError("Forbidden: Audit log access required.", {
					extensions: { code: "FORBIDDEN" },
				});
			}
			const limit = Math.min(Math.max(Math.trunc(args.limit ?? 25), 1), 100);
			const offset = Math.max(Math.trunc(args.offset ?? 0), 0);
			const page = await AdminAuditLog.GetPage(limit, offset, args.actionId ?? undefined);
			const adminIds = [...new Set(page.entries.map(entry => entry.adminId))];
			const targetUserIds = [...new Set(page.entries.flatMap(entry => entry.targetUserId ? [entry.targetUserId] : []))];
			const targetGangIds = [...new Set(page.entries.flatMap(entry => entry.targetGangId !== null ? [entry.targetGangId] : []))];
			const discordUserIds = [...new Set([...adminIds, ...targetUserIds])];
			const gameUsers = await Promise.all(targetUserIds.map(async userId => [
				userId,
				await UserRepository.FindById(userId, ["id", "nickname"]),
			] as const));
			const gameUserById = new Map(gameUsers);
			const gangs = await Promise.all(targetGangIds.map(async gangId => [
				gangId,
				await GangRepository.FindById(gangId, ["id", "name"]),
			] as const));
			const gangById = new Map(gangs);
			const discordProfiles = await Promise.all(
				discordUserIds.map(async userId => [userId, await getCurrentDiscordProfile(userId)] as const),
			);
			const discordProfileById = new Map(discordProfiles);
			return {
				...page,
				entries: page.entries.map(entry => ({
					...entry,
					adminIpAddress: user.role === "DEVELOPER" ? entry.adminIpAddress : null,
					adminDeviceType: user.role === "DEVELOPER" ? entry.adminDeviceType : null,
					adminOperatingSystem: user.role === "DEVELOPER" ? entry.adminOperatingSystem : null,
					adminBrowser: user.role === "DEVELOPER" ? entry.adminBrowser : null,
					adminName: discordProfileById.get(entry.adminId)?.name ?? entry.adminId,
					adminAvatarUrl: discordProfileById.get(entry.adminId)?.avatarUrl ?? null,
					targetUserName: entry.targetUserId
						? gameUserById.get(entry.targetUserId)?.nickname ?? discordProfileById.get(entry.targetUserId)?.name ?? entry.targetUserId
						: null,
					targetUserAvatarUrl: entry.targetUserId
						? discordProfileById.get(entry.targetUserId)?.avatarUrl ?? null
						: null,
					targetGangName: entry.targetGangId === null ? null : gangById.get(entry.targetGangId)?.name ?? null,
					createdAt: entry.createdAt.toISOString(),
				})),
			};
		},
	},

	Mutation: {
		setVaultBalance: async (
			_: unknown,
			args: { vault: "BANK" | "CASINO"; amount: number },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			if (!Number.isSafeInteger(args.amount) || args.amount < 0) {
				return { success: false, message: "Informe um saldo inteiro igual ou maior que zero." };
			}

			const vault = args.vault === "BANK" ? "bank" : "casino";
			const previousValue = await Vault.SetBalance(vault, args.amount);
			await recordAdminAction(
				admin,
				AdminAuditActionId.SetVaultBalance,
				{ settingId: vault === "bank" ? AdminAuditSettingId.BankVault : AdminAuditSettingId.CasinoVault },
				previousValue,
				args.amount,
			);
			return { success: true, message: "Saldo do cofre atualizado." };
		},

		setMoney: async (
			_: unknown,
			args: { userId: string; amount: number; mode: "ADD" | "SET" },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			if (!Number.isSafeInteger(args.amount)) {
				return {
					success: false,
					message: "O valor do dinheiro deve ser um número inteiro válido.",
					user: null,
				};
			}

			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}

			const money = args.mode === "ADD" ? target.Money + args.amount : args.amount;
			if (!Number.isSafeInteger(money)) {
				return {
					success: false,
					message: "O dinheiro atualizado deve ser um número inteiro válido.",
					user: null,
				};
			}

			const previousMoney = target.Money;
			target.Money = money;
			await target.Update({ money });
			await target.GetInfo();
			await recordAdminAction(admin, AdminAuditActionId.SetMoney, { userId: target.Id }, previousMoney, target.Money);

			return {
				success: true,
				message: `Dinheiro atualizado para ${formatMoney(target.Money, Language.Portuguese)} de ${target.Nickname}.`,
				user: mapUserDetail(target),
			};
		},

		cureUser: async (_: unknown, args: { userId: string }, context: GraphQLContext) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}

			const previousValue = target.Hospital.Time;
			await target.Cure(admin.userId);
			await target.GetInfo();
			await recordAdminAction(admin, AdminAuditActionId.CureUser, { userId: target.Id }, previousValue, target.Hospital.Time);

			return {
				success: true,
				message: `Usuário ${target.Nickname} foi curado do hospital.`,
				user: mapUserDetail(target),
			};
		},

		freeUser: async (_: unknown, args: { userId: string }, context: GraphQLContext) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}

			const previousValue = {
				prisonTime: target.Prison.Time,
				hasPaidBribe: target.Prison.HasPaidBribe,
				hasTriedEscape: target.Escape.HasTried,
			};
			await target.Free(admin.userId);
			await target.GetInfo();
			await recordAdminAction(
				admin,
				AdminAuditActionId.FreeUser,
				{ userId: target.Id },
				previousValue,
				{
					prisonTime: target.Prison.Time,
					hasPaidBribe: target.Prison.HasPaidBribe,
					hasTriedEscape: target.Escape.HasTried,
				},
			);

			return {
				success: true,
				message: `Usuário ${target.Nickname} foi libertado da prisão.`,
				user: mapUserDetail(target),
			};
		},

		resetCooldown: async (
			_: unknown,
			args: { userId: string; cooldown: string },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}

			const previousValue = getCooldownValue(target, args.cooldown);
			await target.ResetCooldown(args.cooldown, admin.userId);
			await target.GetInfo();
			await recordAdminAction(
				admin,
				AdminAuditActionId.ResetCooldown,
				{ userId: target.Id },
				{ cooldown: args.cooldown, value: previousValue },
				{ cooldown: args.cooldown, value: getCooldownValue(target, args.cooldown) },
			);

			return {
				success: true,
				message: `Cooldown ${args.cooldown} resetado para ${target.Nickname}.`,
				user: mapUserDetail(target),
			};
		},

		removeAction: async (
			_: unknown,
			args: { userId: string; action: string },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}

			const previousValue = getActionValue(target, args.action);
			await target.RemoveAction(args.action, admin.userId);
			await target.GetInfo();
			await recordAdminAction(
				admin,
				AdminAuditActionId.RemoveAction,
				{ userId: target.Id },
				{ action: args.action, value: previousValue },
				{ action: args.action, value: getActionValue(target, args.action) },
			);

			return {
				success: true,
				message: `Ação ${args.action} removida para ${target.Nickname}.`,
				user: mapUserDetail(target),
			};
		},

		setItem: async (
			_: unknown,
			args: { userId: string; itemId: number; mode: "ADD" | "SET"; hoursOrQuantity: number },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			const itemData = ItemList[args.itemId];
			if (!itemData) {
				return { success: false, message: `Item com Id ${args.itemId} não encontrado.`, user: null };
			}
			if (itemData.Type === ItemType.Consumable && (!Number.isInteger(args.hoursOrQuantity) || args.hoursOrQuantity < 0)) {
				return {
					success: false,
					message: "A quantidade do consumível deve ser um número inteiro não negativo.",
					user: null,
				};
			}
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}

			const existingItem = await UserItemRepository.FindByUserAndItem(args.userId, args.itemId);
			const previousValue = existingItem
				? { quantity: existingItem.quantity, remainingTime: existingItem.remainingTime }
				: null;
			const now = new Date();

			if (itemData.Type !== ItemType.Consumable) {
				const newExpiry = addHours(now, args.hoursOrQuantity);
				if (args.mode === "SET") {
					if (existingItem) {
						await UserItemRepository.UpdateDurationOrQuantity(args.userId, args.itemId, { remainingTime: newExpiry });
					}
					else {
						await UserItemRepository.Create({
							userId: args.userId,
							itemId: args.itemId,
							remainingTime: newExpiry,
							skin: BundleId.Default,
						});
					}
				}
				else {
					const baseDate = existingItem && existingItem.remainingTime > now ? existingItem.remainingTime : now;
					const extendedExpiry = addHours(baseDate, args.hoursOrQuantity);
					if (existingItem) {
						await UserItemRepository.UpdateDurationOrQuantity(args.userId, args.itemId, { remainingTime: extendedExpiry });
					}
					else {
						await UserItemRepository.Create({
							userId: args.userId,
							itemId: args.itemId,
							remainingTime: extendedExpiry,
							skin: BundleId.Default,
						});
					}
				}
			}
			else if (args.mode === "SET") {
				if (existingItem) {
					await UserItemRepository.UpdateDurationOrQuantity(args.userId, args.itemId, { quantity: args.hoursOrQuantity });
				}
				else {
					await UserItemRepository.Create({
						userId: args.userId,
						itemId: args.itemId,
						quantity: args.hoursOrQuantity,
						skin: BundleId.Default,
					});
				}
			}
			else {
				const newQuantity = (existingItem?.quantity || 0) + args.hoursOrQuantity;
				if (existingItem) {
					await UserItemRepository.UpdateDurationOrQuantity(args.userId, args.itemId, { quantity: newQuantity });
				}
				else {
					await UserItemRepository.Create({
						userId: args.userId,
						itemId: args.itemId,
						quantity: newQuantity,
						skin: BundleId.Default,
					});
				}
			}

			await target.GetInfo();
			const updatedItem = target.Items.find(item => item.Id === args.itemId);
			await recordAdminAction(
				admin,
				AdminAuditActionId.SetItem,
				{ userId: target.Id },
				previousValue,
				updatedItem ? { quantity: updatedItem.Quantity, remainingTime: updatedItem.RemainingTime } : null,
			);
			return {
				success: true,
				message: `Item ${itemData.Description[Language.Portuguese]} atualizado para ${target.Nickname}.`,
				user: mapUserDetail(target),
			};
		},

		addSpecialCoins: async (
			_: unknown,
			args: { userId: string; amount: number },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			if (!Number.isSafeInteger(args.amount)) {
				return {
					success: false,
					message: "O valor de moedas especiais deve ser um número inteiro válido.",
					user: null,
				};
			}

			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}

			if (!Number.isSafeInteger(target.SpecialCoin + args.amount)) {
				return {
					success: false,
					message: "As moedas especiais atualizadas devem ser um número inteiro válido.",
					user: null,
				};
			}

			const previousValue = target.SpecialCoin;
			await target.AddSpecialCoin(args.amount);
			await target.GetInfo();
			await recordAdminAction(admin, AdminAuditActionId.AddSpecialCoins, { userId: target.Id }, previousValue, target.SpecialCoin);
			if (args.amount !== 0) {
				const s = AdminNotificationStrings[target.Language];
				const formattedAmount = formatMoney(Math.abs(args.amount), target.Language, "");
				await sendPrivateMessage(
					target.Id,
					args.amount > 0 ? s.specialCoinsReceived(formattedAmount) : s.specialCoinsRemoved(formattedAmount),
					args.amount > 0
						? AdminNotificationStrings[Language.Portuguese].specialCoinsReceived(formatMoney(Math.abs(args.amount), Language.Portuguese, ""))
						: AdminNotificationStrings[Language.Portuguese].specialCoinsRemoved(formatMoney(Math.abs(args.amount), Language.Portuguese, "")),
					CrColors.SpecialShop,
				);
			}
			return {
				success: true,
				message: `Adicionado ${args.amount} Moedas Especiais a ${target.Nickname}.`,
				user: mapUserDetail(target),
			};
		},

		setClass: async (
			_: unknown,
			args: { userId: string; classId: number },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}
			const previousValue = target.Class;
			await target.SetClass(args.classId);
			await target.GetInfo();
			await recordAdminAction(admin, AdminAuditActionId.SetClass, { userId: target.Id }, previousValue, target.Class);
			const className = ClassList[args.classId]?.Name[Language.Portuguese] || "Desconhecido";
			return {
				success: true,
				message: `Classe atualizada para ${className} de ${target.Nickname}.`,
				user: mapUserDetail(target),
			};
		},

		setNickname: async (
			_: unknown,
			args: { userId: string; nickname: string },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}
			const previousValue = target.Nickname;
			await target.SetNickname(args.nickname);
			await target.GetInfo();
			await recordAdminAction(admin, AdminAuditActionId.SetNickname, { userId: target.Id }, previousValue, target.Nickname);
			return {
				success: true,
				message: `Apelido alterado para ${target.Nickname}.`,
				user: mapUserDetail(target),
			};
		},

		setVip: async (
			_: unknown,
			args: { userId: string; days: number; eternal: boolean },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}
			const wasEternalVip = target.VipEternal;
			const previousValue = { eternal: target.VipEternal, expiresAt: target.VipTime };
			await target.SetEternalVip(args.eternal);
			if (!args.eternal) {
				await target.AddVip(args.days, !wasEternalVip);
			}
			await target.GetInfo();
			await recordAdminAction(
				admin,
				AdminAuditActionId.SetVip,
				{ userId: target.Id },
				previousValue,
				{ eternal: target.VipEternal, expiresAt: target.VipTime },
			);
			return {
				success: true,
				message: args.eternal
					? `${target.Nickname} foi definido como VIP eterno.`
					: `Adicionado ${args.days} dias de VIP a ${target.Nickname}.`,
				user: mapUserDetail(target),
			};
		},

		killUser: async (
			_: unknown,
			args: { userId: string; days: number },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}
			const previousValue = target.DeadUntil;
			const deadUntil = await target.Kill(args.days);
			await target.GetInfo();
			await recordAdminAction(admin, AdminAuditActionId.KillUser, { userId: target.Id }, previousValue, deadUntil);
			return {
				success: true,
				message: `${target.Nickname} foi morto por ${args.days} dias (Morto até ${formatDate(deadUntil, Language.Portuguese)}).`,
				user: mapUserDetail(target),
			};
		},

		addBadge: async (
			_: unknown,
			args: { userId: string; badgeId: number },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}
			const previousValue = (await UserBadge.GetList(args.userId)).some(badge => badge.BadgeId === args.badgeId);
			const success = await UserBadge.Create(args.userId, args.badgeId);
			await target.GetInfo();
			if (success) {
				await recordAdminAction(admin, AdminAuditActionId.AddBadge, { userId: target.Id }, previousValue, true);
				const badgeName = BadgeList[args.badgeId]?.Name[target.Language] ?? String(args.badgeId);
				await sendPrivateMessage(
					target.Id,
					AdminNotificationStrings[target.Language].badgeReceived(badgeName),
					AdminNotificationStrings[Language.Portuguese].badgeReceived(BadgeList[args.badgeId]?.Name[Language.Portuguese] ?? String(args.badgeId)),
					CrColors.Default,
				);
			}
			return {
				success,
				message: success ? `Badge ${args.badgeId} adicionado a ${target.Nickname}.` : `Falha ao adicionar badge (ou já existe).`,
				user: mapUserDetail(target),
			};
		},

		removeBadge: async (
			_: unknown,
			args: { userId: string; badgeId: number },
			context: GraphQLContext,
		) => {
			const admin = assertCanWrite(context);
			const target = new User(args.userId);
			const found = await target.GetInfo();
			if (!found) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}
			const previousValue = (await UserBadge.GetList(args.userId)).some(badge => badge.BadgeId === args.badgeId);
			const success = await UserBadge.Delete(args.userId, args.badgeId);
			await target.GetInfo();
			if (success) {
				await recordAdminAction(admin, AdminAuditActionId.RemoveBadge, { userId: target.Id }, previousValue, false);
			}
			return {
				success,
				message: success ? `Badge ${args.badgeId} removido de ${target.Nickname}.` : `Falha ao remover badge (não encontrado).`,
				user: mapUserDetail(target),
			};
		},

		swapUsers: async (
			_: unknown,
			args: { firstUserId: string; secondUserId: string },
			context: GraphQLContext,
		) => {
			const admin = assertDeveloper(context);
			if (args.firstUserId === args.secondUserId) {
				return { success: false, message: "Escolha dois usuários diferentes.", user: null };
			}

			const [firstUser, secondUser] = await Promise.all([
				UserRepository.FindById(args.firstUserId, ["id", "nickname"]),
				UserRepository.FindById(args.secondUserId, ["id", "nickname"]),
			]);
			if (!firstUser || !secondUser) {
				return { success: false, message: "Um ou ambos os usuários não foram encontrados.", user: null };
			}

			const previousValue = {
				firstUser: { id: firstUser.id, nickname: firstUser.nickname },
				secondUser: { id: secondUser.id, nickname: secondUser.nickname },
			};
			const temporaryId = `TEMP_${randomBytes(6).toString("hex")}`;
			const updatedTables = await UserRepository.SwapUsers(args.firstUserId, args.secondUserId, temporaryId);
			await recordAdminAction(
				admin,
				AdminAuditActionId.SwapUsers,
				{ userId: firstUser.id },
				previousValue,
				{
					firstUserId: args.secondUserId,
					secondUserId: args.firstUserId,
					updatedTableCount: updatedTables.length,
				},
			);
			logger.info(
				`Developer ${admin.username} (${admin.userId}) swapped users ${firstUser.nickname} (${args.firstUserId}) and ${secondUser.nickname} (${args.secondUserId}).`,
			);

			return {
				success: true,
				message: `Todos os dados da conta entre ${firstUser.nickname} e ${secondUser.nickname} foram trocados. ${updatedTables.length} referências de tabela atualizadas.`,
				user: null,
			};
		},

		deleteUser: async (
			_: unknown,
			args: { userId: string },
			context: GraphQLContext,
		) => {
			const admin = assertDeveloper(context);
			const target = await UserRepository.FindById(args.userId, ["id", "nickname"]);
			const deleted = await UserRepository.DeleteUser(args.userId);
			if (!deleted) {
				return { success: false, message: "Usuário não encontrado.", user: null };
			}

			await recordAdminAction(
				admin,
				AdminAuditActionId.DeleteUser,
				{ userId: args.userId },
				target ? { id: target.id, nickname: target.nickname } : args.userId,
				null,
			);
			logger.warn(`Developer ${admin.username} (${admin.userId}) deleted user ${args.userId} and all related data.`);
			return {
				success: true,
				message: "Usuário e todos os dados relacionados foram excluídos.",
				user: null,
			};
		},
	},
};