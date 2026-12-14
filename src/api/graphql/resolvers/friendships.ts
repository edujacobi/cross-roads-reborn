import { Friendship } from "#core/models/Friendship";
import { assertAuthenticated } from "./helpers";
import type { ResolverFn } from "./helpers";

export const friendshipResolvers: {
	Query: Record<string, ResolverFn>;
	Mutation: Record<string, ResolverFn>;
} = {
	Query: {
		myFriendships: async (_: unknown, __: unknown, context) => {
			const { userId } = assertAuthenticated(context);
			return await Friendship.GetList(userId);
		},
	},
	Mutation: {
		setUserIgnored: async (_: unknown, args: { userId: string; ignored: boolean }, context) => {
			const { userId } = assertAuthenticated(context);
			const result = await Friendship.SetIgnored(userId, args.userId, args.ignored);
			const messages = {
				IGNORED: "Jogador ignorado. A amizade não foi alterada.",
				UNIGNORED: "Jogador deixou de ser ignorado.",
				SELF: "Você não pode ignorar a si mesmo.",
				USER_NOT_FOUND: "Jogador não encontrado.",
				PROTECTED: "Desenvolvedores e moderadores não podem ser ignorados.",
				ALREADY_UPDATED: args.ignored ? "Este jogador já está ignorado." : "Este jogador não está ignorado.",
			} as const;
			return {
				success: result === "IGNORED" || result === "UNIGNORED",
				message: messages[result],
			};
		},
		sendFriendRequest: async (_: unknown, args: { userId: string }, context) => {
			const { userId } = assertAuthenticated(context);
			const result = await Friendship.SendRequest(userId, args.userId);
			const messages = {
				CREATED: "Solicitação de amizade enviada.",
				SELF: "Você não pode enviar uma solicitação para si mesmo.",
				USER_NOT_FOUND: "Jogador não encontrado.",
				ALREADY_FRIENDS: "Vocês já são amigos.",
				ALREADY_PENDING: "Sua solicitação já está pendente.",
				INCOMING_REQUEST: "Este jogador já enviou uma solicitação para você. Aceite-a na lista de amizades.",
			} as const;
			return { success: result === "CREATED", message: messages[result] };
		},
		resolveFriendRequest: async (
			_: unknown,
			args: { requestId: string; action: "ACCEPT" | "REJECT" | "CANCEL" },
			context,
		) => {
			const { userId } = assertAuthenticated(context);
			const requestId = Number(args.requestId);
			if (!Number.isSafeInteger(requestId) || requestId <= 0) {
				return { success: false, message: "Solicitação inválida." };
			}
			const action = args.action.toLowerCase() as "accept" | "reject" | "cancel";
			const result = await Friendship.ResolveRequest(userId, requestId, action);
			const messages = {
				ACCEPTED: "Amizade aceita.",
				REMOVED: action === "cancel" ? "Solicitação cancelada." : "Solicitação recusada.",
				NOT_FOUND: "Solicitação não encontrada ou não pertence a você.",
				FRIEND_LIMIT: "Você ou este jogador atingiu o limite atual de amizades.",
			} as const;
			return { success: result === "ACCEPTED" || result === "REMOVED", message: messages[result] };
		},
		removeFriendship: async (_: unknown, args: { userId: string }, context) => {
			const { userId } = assertAuthenticated(context);
			const result = await Friendship.Remove(userId, args.userId);
			return result === "REMOVED"
				? { success: true, message: "Amizade desfeita." }
				: { success: false, message: "Amizade não encontrada." };
		},
		setFriendshipMode: async (_: unknown, args: { mode: "PEACEFUL" | "AGGRESSIVE" }, context) => {
			const { userId } = assertAuthenticated(context);
			const result = await Friendship.SetMode(userId, args.mode);
			if (result.status === "LOCKED") {
				const date = result.unlocksAt.toLocaleString("pt-BR", { timeZone: "UTC" });
				return { success: false, message: `Você poderá alterar o modo de amizade após ${date} (UTC).` };
			}
			if (result.status === "USER_NOT_FOUND") return { success: false, message: "Jogador não encontrado." };
			return {
				success: true,
				message: result.status === "UNCHANGED" ? "Este modo já está selecionado." : "Modo de amizade atualizado.",
			};
		},
	},
};
