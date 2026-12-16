"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_1 = require("graphql");
const vitest_1 = require("vitest");
vitest_1.vi.mock("#core/models/Chat", () => ({
    Chat: {
        GetReportPage: vitest_1.vi.fn(),
        GetReport: vitest_1.vi.fn(),
        GetMessageForAdmin: vitest_1.vi.fn(),
        GetGlobalMessageForAdmin: vitest_1.vi.fn(),
        DeleteMessage: vitest_1.vi.fn(),
    },
}));
const Chat_1 = require("#core/models/Chat");
const User_1 = require("#core/models/User");
const chat_1 = require("#api/graphql/resolvers/chat");
function createContext(role) {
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
(0, vitest_1.describe)("Chat GraphQL authorization", () => {
    (0, vitest_1.beforeEach)(() => {
        vitest_1.vi.clearAllMocks();
    });
    (0, vitest_1.it)("allows helpers to review reports but not delete messages", async () => {
        vitest_1.vi.mocked(Chat_1.Chat.GetReportPage).mockResolvedValue({ entries: [], total: 0 });
        const helperContext = createContext("HELPER");
        await (0, vitest_1.expect)(chat_1.chatResolvers.Query.chatReports({}, {}, helperContext)).resolves.toEqual({ entries: [], total: 0 });
        await (0, vitest_1.expect)(chat_1.chatResolvers.Mutation.deleteChatMessage({}, { messageId: "1", scope: "GLOBAL" }, helperContext)).rejects.toMatchObject({ extensions: { code: "FORBIDDEN" } });
    });
    (0, vitest_1.it)("blocks non-VIP members from chat queries", async () => {
        vitest_1.vi.spyOn(User_1.User.prototype, "GetSimpleInfo").mockImplementation(async function () {
            this.VipTime = null;
            this.VipEternal = false;
            return this;
        });
        await (0, vitest_1.expect)(chat_1.chatResolvers.Query.chatMessages({}, { scope: "GLOBAL" }, createContext("PLAYER"))).rejects.toMatchObject({ extensions: { code: "FORBIDDEN" } });
    });
    (0, vitest_1.it)("does not inspect or delete an unreported private message", async () => {
        vitest_1.vi.mocked(Chat_1.Chat.GetReport).mockResolvedValue(null);
        await (0, vitest_1.expect)(chat_1.chatResolvers.Mutation.deleteChatMessage({}, { messageId: "17", scope: "PRIVATE" }, createContext("MODERATOR"))).rejects.toBeInstanceOf(graphql_1.GraphQLError);
        (0, vitest_1.expect)(Chat_1.Chat.GetMessageForAdmin).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("allows a moderator to delete a reported private message without exposing its contents in the audit input", async () => {
        vitest_1.vi.mocked(Chat_1.Chat.GetReport).mockResolvedValue({ id: 4, messageId: 17, scope: "PRIVATE" });
        vitest_1.vi.mocked(Chat_1.Chat.GetMessageForAdmin).mockResolvedValue({
            id: 17,
            scope: "PRIVATE",
            conversationKey: "PRIVATE:alice:bob",
            senderId: "alice",
            gangId: null,
            content: "private content",
        });
        vitest_1.vi.mocked(Chat_1.Chat.DeleteMessage).mockResolvedValue({
            id: 17,
            scope: "PRIVATE",
            conversationKey: "PRIVATE:alice:bob",
            senderId: "alice",
            gangId: null,
            content: null,
        });
        await (0, vitest_1.expect)(chat_1.chatResolvers.Mutation.deleteChatMessage({}, { messageId: "17", reportId: "4", scope: "PRIVATE" }, createContext("MODERATOR"))).resolves.toMatchObject({ success: true });
        (0, vitest_1.expect)(Chat_1.Chat.DeleteMessage).toHaveBeenCalledWith(17, "moderator", vitest_1.expect.objectContaining({ targetUserId: "alice", scope: "PRIVATE" }));
    });
});
//# sourceMappingURL=ChatResolvers.test.js.map