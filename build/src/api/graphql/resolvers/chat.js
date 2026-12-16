"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatResolvers = void 0;
const graphql_1 = require("graphql");
const Chat_1 = require("#core/models/Chat");
const helpers_1 = require("./helpers");
function parseId(value) {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}
exports.chatResolvers = {
    Query: {
        chatMessages: async (_, args, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            const beforeId = args.beforeId === undefined ? undefined : parseId(args.beforeId);
            if (args.beforeId !== undefined && beforeId === null)
                return null;
            return await Chat_1.Chat.GetMessages(userId, args.scope, args.targetId, beforeId ?? undefined, args.limit);
        },
        myPrivateChats: async (_, __, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            return await Chat_1.Chat.GetPrivateChats(userId);
        },
        chatUnreadCount: async (_, __, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            return await Chat_1.Chat.GetUnreadCount(userId);
        },
        chatReports: async (_, args, context) => {
            (0, helpers_1.assertAdmin)(context);
            return await Chat_1.Chat.GetReportPage(args.limit, args.offset, args.status);
        },
    },
    Mutation: {
        sendChatMessage: async (_, args, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            const result = await Chat_1.Chat.SendMessage(userId, args.scope, args.targetId, args.content, args.megaphone ?? false);
            switch (result.status) {
                case "SENT":
                    return {
                        success: true,
                        message: "Mensagem enviada.",
                        chatMessage: result.message,
                        specialCoinBalance: result.balance,
                    };
                case "INVALID_MESSAGE":
                    return { success: false, message: "A mensagem deve ter entre 1 e 1.000 caracteres; Megafone só funciona no chat global." };
                case "NOT_AUTHORIZED":
                    return { success: false, message: "Não foi possível enviar esta mensagem no momento." };
                case "RATE_LIMITED":
                    return { success: false, message: "Aguarde 2 segundos antes de enviar outra mensagem." };
                case "INSUFFICIENT_COINS":
                    return { success: false, message: "Você precisa de 50 moedas especiais para usar o Megafone." };
            }
        },
        markChatRead: async (_, args, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            const success = await Chat_1.Chat.MarkRead(userId, args.scope, args.targetId);
            return {
                success,
                message: success ? "Chat marcado como lido." : "Chat não encontrado ou sem acesso.",
            };
        },
        reportChatMessage: async (_, args, context) => {
            const { userId } = await (0, helpers_1.assertVip)(context);
            const messageId = parseId(args.messageId);
            if (messageId === null)
                return { success: false, message: "Mensagem inválida." };
            const result = await Chat_1.Chat.ReportMessage(userId, messageId, args.reason);
            const messages = {
                CREATED: "Denúncia enviada à moderação.",
                INVALID_REASON: "Informe o motivo da denúncia (máximo de 1.000 caracteres).",
                NOT_FOUND: "Mensagem não encontrada ou indisponível.",
                ALREADY_REPORTED: "Você já denunciou esta mensagem.",
            };
            return { success: result === "CREATED", message: messages[result] };
        },
        resolveChatReport: async (_, args, context) => {
            const moderator = (0, helpers_1.assertCanWrite)(context);
            const reportId = parseId(args.reportId);
            if (reportId === null || args.status === "PENDING") {
                return { success: false, message: "Ação de moderação inválida." };
            }
            const success = await Chat_1.Chat.ResolveReport(reportId, moderator.userId, args.status);
            return {
                success,
                message: success ? "Denúncia atualizada." : "Denúncia não encontrada ou já analisada.",
            };
        },
        deleteChatMessage: async (_, args, context) => {
            const moderator = (0, helpers_1.assertCanWrite)(context);
            const messageId = parseId(args.messageId);
            if (messageId === null)
                return { success: false, message: "Mensagem inválida." };
            let message;
            if (args.scope === "GLOBAL") {
                message = await Chat_1.Chat.GetGlobalMessageForAdmin(messageId);
            }
            else {
                const reportId = args.reportId ? parseId(args.reportId) : null;
                const report = reportId ? await Chat_1.Chat.GetReport(reportId) : null;
                if (!report || report.messageId !== messageId || report.scope !== args.scope) {
                    throw new graphql_1.GraphQLError("Mensagens privadas e de gangue só podem ser removidas por uma denúncia.", {
                        extensions: { code: "FORBIDDEN" },
                    });
                }
                message = await Chat_1.Chat.GetMessageForAdmin(messageId);
            }
            if (!message?.content || message.scope !== args.scope) {
                return { success: false, message: "Mensagem não encontrada ou já removida." };
            }
            const deletedMessage = await Chat_1.Chat.DeleteMessage(messageId, moderator.userId, {
                adminId: moderator.userId,
                targetUserId: message.senderId,
                requestInfo: moderator.auditRequestInfo,
                scope: message.scope,
            });
            if (!deletedMessage)
                return { success: false, message: "Mensagem não encontrada ou já removida." };
            return { success: true, message: "Mensagem removida e ação registrada na auditoria." };
        },
    },
};
//# sourceMappingURL=chat.js.map