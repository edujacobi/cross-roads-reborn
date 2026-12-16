"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendshipResolvers = void 0;
const Friendship_1 = require("#core/models/Friendship");
const helpers_1 = require("./helpers");
exports.friendshipResolvers = {
    Query: {
        myFriendships: async (_, __, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            return await Friendship_1.Friendship.GetList(userId);
        },
    },
    Mutation: {
        setUserIgnored: async (_, args, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            const result = await Friendship_1.Friendship.SetIgnored(userId, args.userId, args.ignored);
            const messages = {
                IGNORED: "Jogador ignorado. A amizade não foi alterada.",
                UNIGNORED: "Jogador deixou de ser ignorado.",
                SELF: "Você não pode ignorar a si mesmo.",
                USER_NOT_FOUND: "Jogador não encontrado.",
                PROTECTED: "Desenvolvedores e moderadores não podem ser ignorados.",
                ALREADY_UPDATED: args.ignored ? "Este jogador já está ignorado." : "Este jogador não está ignorado.",
            };
            return {
                success: result === "IGNORED" || result === "UNIGNORED",
                message: messages[result],
            };
        },
        sendFriendRequest: async (_, args, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            const result = await Friendship_1.Friendship.SendRequest(userId, args.userId);
            const messages = {
                CREATED: "Solicitação de amizade enviada.",
                SELF: "Você não pode enviar uma solicitação para si mesmo.",
                USER_NOT_FOUND: "Jogador não encontrado.",
                ALREADY_FRIENDS: "Vocês já são amigos.",
                ALREADY_PENDING: "Sua solicitação já está pendente.",
                INCOMING_REQUEST: "Este jogador já enviou uma solicitação para você. Aceite-a na lista de amizades.",
            };
            return { success: result === "CREATED", message: messages[result] };
        },
        resolveFriendRequest: async (_, args, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            const requestId = Number(args.requestId);
            if (!Number.isSafeInteger(requestId) || requestId <= 0) {
                return { success: false, message: "Solicitação inválida." };
            }
            const action = args.action.toLowerCase();
            const result = await Friendship_1.Friendship.ResolveRequest(userId, requestId, action);
            const messages = {
                ACCEPTED: "Amizade aceita.",
                REMOVED: action === "cancel" ? "Solicitação cancelada." : "Solicitação recusada.",
                NOT_FOUND: "Solicitação não encontrada ou não pertence a você.",
                FRIEND_LIMIT: "Você ou este jogador atingiu o limite atual de amizades.",
            };
            return { success: result === "ACCEPTED" || result === "REMOVED", message: messages[result] };
        },
        removeFriendship: async (_, args, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            const result = await Friendship_1.Friendship.Remove(userId, args.userId);
            return result === "REMOVED"
                ? { success: true, message: "Amizade desfeita." }
                : { success: false, message: "Amizade não encontrada." };
        },
        setFriendshipMode: async (_, args, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            const result = await Friendship_1.Friendship.SetMode(userId, args.mode);
            if (result.status === "LOCKED") {
                const date = result.unlocksAt.toLocaleString("pt-BR", { timeZone: "UTC" });
                return { success: false, message: `Você poderá alterar o modo de amizade após ${date} (UTC).` };
            }
            if (result.status === "USER_NOT_FOUND")
                return { success: false, message: "Jogador não encontrado." };
            return {
                success: true,
                message: result.status === "UNCHANGED" ? "Este modo já está selecionado." : "Modo de amizade atualizado.",
            };
        },
    },
};
//# sourceMappingURL=friendships.js.map