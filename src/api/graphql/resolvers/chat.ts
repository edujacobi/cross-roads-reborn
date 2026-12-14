import { GraphQLError } from "graphql";
import { Chat } from "#core/models/Chat";
import { assertAdmin, assertAuthenticated, assertCanWrite } from "./helpers";
import type { ResolverFn } from "./helpers";
import type { ChatMessageScope, ChatReportStatus } from "#core/database/Social";

function parseId(value: string): number | null {
	const id = Number(value);
	return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export const chatResolvers: {
	Query: Record<string, ResolverFn>;
	Mutation: Record<string, ResolverFn>;
} = {
	Query: {
		chatMessages: async (
			_: unknown,
			args: { scope: ChatMessageScope; targetId?: string; beforeId?: string; limit?: number },
			context,
		) => {
			const { userId } = assertAuthenticated(context);
			const beforeId = args.beforeId === undefined ? undefined : parseId(args.beforeId);
			if (args.beforeId !== undefined && beforeId === null) return null;
			return await Chat.GetMessages(userId, args.scope, args.targetId, beforeId ?? undefined, args.limit);
		},
		myPrivateChats: async (_: unknown, __: unknown, context) => {
			const { userId } = assertAuthenticated(context);
			return await Chat.GetPrivateChats(userId);
		},
		chatUnreadCount: async (_: unknown, __: unknown, context) => {
			const { userId } = assertAuthenticated(context);
			return await Chat.GetUnreadCount(userId);
		},
		chatReports: async (
			_: unknown,
			args: { limit?: number; offset?: number; status?: ChatReportStatus },
			context,
		) => {
			assertAdmin(context);
			return await Chat.GetReportPage(args.limit, args.offset, args.status);
		},
	},
	Mutation: {
		sendChatMessage: async (
			_: unknown,
			args: { scope: ChatMessageScope; targetId?: string; content: string; megaphone?: boolean },
			context,
		) => {
			const { userId } = assertAuthenticated(context);
			const result = await Chat.SendMessage(userId, args.scope, args.targetId, args.content, args.megaphone ?? false);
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
		markChatRead: async (
			_: unknown,
			args: { scope: ChatMessageScope; targetId?: string },
			context,
		) => {
			const { userId } = assertAuthenticated(context);
			const success = await Chat.MarkRead(userId, args.scope, args.targetId);
			return {
				success,
				message: success ? "Chat marcado como lido." : "Chat não encontrado ou sem acesso.",
			};
		},
		reportChatMessage: async (_: unknown, args: { messageId: string; reason: string }, context) => {
			const { userId } = assertAuthenticated(context);
			const messageId = parseId(args.messageId);
			if (messageId === null) return { success: false, message: "Mensagem inválida." };
			const result = await Chat.ReportMessage(userId, messageId, args.reason);
			const messages = {
				CREATED: "Denúncia enviada à moderação.",
				INVALID_REASON: "Informe o motivo da denúncia (máximo de 1.000 caracteres).",
				NOT_FOUND: "Mensagem não encontrada ou indisponível.",
				ALREADY_REPORTED: "Você já denunciou esta mensagem.",
			} as const;
			return { success: result === "CREATED", message: messages[result] };
		},
		resolveChatReport: async (
			_: unknown,
			args: { reportId: string; status: "PENDING" | "RESOLVED" | "DISMISSED" },
			context,
		) => {
			const moderator = assertCanWrite(context);
			const reportId = parseId(args.reportId);
			if (reportId === null || args.status === "PENDING") {
				return { success: false, message: "Ação de moderação inválida." };
			}
			const success = await Chat.ResolveReport(reportId, moderator.userId, args.status);
			return {
				success,
				message: success ? "Denúncia atualizada." : "Denúncia não encontrada ou já analisada.",
			};
		},
		deleteChatMessage: async (
			_: unknown,
			args: { messageId: string; scope: ChatMessageScope; reportId?: string },
			context,
		) => {
			const moderator = assertCanWrite(context);
			const messageId = parseId(args.messageId);
			if (messageId === null) return { success: false, message: "Mensagem inválida." };

			let message;
			if (args.scope === "GLOBAL") {
				message = await Chat.GetGlobalMessageForAdmin(messageId);
			}
			else {
				const reportId = args.reportId ? parseId(args.reportId) : null;
				const report = reportId ? await Chat.GetReport(reportId) : null;
				if (!report || report.messageId !== messageId || report.scope !== args.scope) {
					throw new GraphQLError("Mensagens privadas e de gangue só podem ser removidas por uma denúncia.", {
						extensions: { code: "FORBIDDEN" },
					});
				}
				message = await Chat.GetMessageForAdmin(messageId);
			}
			if (!message?.content || message.scope !== args.scope) {
				return { success: false, message: "Mensagem não encontrada ou já removida." };
			}

			const deletedMessage = await Chat.DeleteMessage(messageId, moderator.userId, {
				adminId: moderator.userId,
				targetUserId: message.senderId,
				requestInfo: moderator.auditRequestInfo,
				scope: message.scope,
			});
			if (!deletedMessage) return { success: false, message: "Mensagem não encontrada ou já removida." };
			return { success: true, message: "Mensagem removida e ação registrada na auditoria." };
		},
	},
};
