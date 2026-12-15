import { GraphQLError } from "graphql";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("#core/models/Chat", () => ({
	Chat: {
		GetReportPage: vi.fn(),
		GetReport: vi.fn(),
		GetMessageForAdmin: vi.fn(),
		GetGlobalMessageForAdmin: vi.fn(),
		DeleteMessage: vi.fn(),
	},
}));

import type { GraphQLContext } from "#api/types";
import { Chat } from "#core/models/Chat";
import { User } from "#core/models/User";
import { chatResolvers } from "#api/graphql/resolvers/chat";

function createContext(role: "DEVELOPER" | "MODERATOR" | "HELPER" | "PLAYER"): GraphQLContext {
	return {
		user: {
			userId: "moderator",
			username: "Moderator",
			avatar: null,
			role,
			situationId: 0,
		},
		auditRequestInfo: { ipAddress: null, userAgent: null },
	};
}

describe("Chat GraphQL authorization", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("allows helpers to review reports but not delete messages", async () => {
		vi.mocked(Chat.GetReportPage).mockResolvedValue({ entries: [], total: 0 });
		const helperContext = createContext("HELPER");

		await expect(chatResolvers.Query.chatReports({}, {}, helperContext)).resolves.toEqual({ entries: [], total: 0 });
		await expect(chatResolvers.Mutation.deleteChatMessage(
			{},
			{ messageId: "1", scope: "GLOBAL" },
			helperContext,
		)).rejects.toMatchObject({ extensions: { code: "FORBIDDEN" } });
	});

	it("blocks non-VIP members from chat queries", async () => {
		vi.spyOn(User.prototype, "GetSimpleInfo").mockImplementation(async function(this: User) {
			this.VipTime = null;
			this.VipEternal = false;
			return this;
		});

		await expect(chatResolvers.Query.chatMessages(
			{},
			{ scope: "GLOBAL" },
			createContext("PLAYER"),
		)).rejects.toMatchObject({ extensions: { code: "FORBIDDEN" } });
	});

	it("does not inspect or delete an unreported private message", async () => {
		vi.mocked(Chat.GetReport).mockResolvedValue(null);

		await expect(chatResolvers.Mutation.deleteChatMessage(
			{},
			{ messageId: "17", scope: "PRIVATE" },
			createContext("MODERATOR"),
		)).rejects.toBeInstanceOf(GraphQLError);
		expect(Chat.GetMessageForAdmin).not.toHaveBeenCalled();
	});

	it("allows a moderator to delete a reported private message without exposing its contents in the audit input", async () => {
		vi.mocked(Chat.GetReport).mockResolvedValue({ id: 4, messageId: 17, scope: "PRIVATE" });
		vi.mocked(Chat.GetMessageForAdmin).mockResolvedValue({
			id: 17,
			scope: "PRIVATE",
			conversationKey: "PRIVATE:alice:bob",
			senderId: "alice",
			gangId: null,
			content: "private content",
		});
		vi.mocked(Chat.DeleteMessage).mockResolvedValue({
			id: 17,
			scope: "PRIVATE",
			conversationKey: "PRIVATE:alice:bob",
			senderId: "alice",
			gangId: null,
			content: null,
		});

		await expect(chatResolvers.Mutation.deleteChatMessage(
			{},
			{ messageId: "17", reportId: "4", scope: "PRIVATE" },
			createContext("MODERATOR"),
		)).resolves.toMatchObject({ success: true });
		expect(Chat.DeleteMessage).toHaveBeenCalledWith(
			17,
			"moderator",
			expect.objectContaining({ targetUserId: "alice", scope: "PRIVATE" }),
		);
	});
});
