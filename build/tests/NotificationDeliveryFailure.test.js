"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const { create, push, send } = vitest_1.vi.hoisted(() => ({ create: vitest_1.vi.fn(), push: vitest_1.vi.fn(), send: vitest_1.vi.fn() }));
vitest_1.vi.mock("#core/repositories/NotificationHistoryRepository", () => ({
    NotificationHistoryRepository: { Create: create },
}));
vitest_1.vi.mock("#core/models/WebPush", () => ({
    WebPush: { Send: push, ToPlainText: (body) => body },
}));
vitest_1.vi.mock("#bot/client", () => ({
    getClient: () => ({ users: { fetch: async () => ({ send }) } }),
}));
const discordInteractions_1 = require("#bot/utils/discordInteractions");
const log_1 = require("#shared/log");
(0, vitest_1.it)("logs archive failures but still delivers the original notification", async () => {
    create.mockRejectedValueOnce(new Error("storage unavailable"));
    push.mockResolvedValueOnce(undefined);
    send.mockResolvedValueOnce(undefined);
    const log = vitest_1.vi.spyOn(log_1.logger, "error").mockImplementation(() => undefined);
    try {
        await (0, discordInteractions_1.sendPrivateMessage)("recipient", "English", "Português");
        (0, vitest_1.expect)(log).toHaveBeenCalledOnce();
        (0, vitest_1.expect)(push).toHaveBeenCalledWith("recipient", "English");
        (0, vitest_1.expect)(send).toHaveBeenCalledOnce();
        (0, vitest_1.expect)(create.mock.invocationCallOrder[0]).toBeLessThan(push.mock.invocationCallOrder[0]);
    }
    finally {
        log.mockRestore();
    }
});
//# sourceMappingURL=NotificationDeliveryFailure.test.js.map