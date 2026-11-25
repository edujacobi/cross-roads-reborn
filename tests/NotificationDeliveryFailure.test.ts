import { expect, it, vi } from "vitest";

const { create, push, send } = vi.hoisted(() => ({ create: vi.fn(), push: vi.fn(), send: vi.fn() }));
vi.mock("#core/repositories/NotificationHistoryRepository", () => ({
	NotificationHistoryRepository: { Create: create },
}));
vi.mock("#core/models/WebPush", () => ({
	WebPush: { Send: push, ToPlainText: (body: string) => body },
}));
vi.mock("#bot/client", () => ({
	getClient: () => ({ users: { fetch: async () => ({ send }) } }),
}));

import { sendPrivateMessage } from "#bot/utils/discordInteractions";
import { logger } from "#shared/log";

it("logs archive failures but still delivers the original notification", async () => {
	create.mockRejectedValueOnce(new Error("storage unavailable"));
	push.mockResolvedValueOnce(undefined);
	send.mockResolvedValueOnce(undefined);
	const log = vi.spyOn(logger, "error").mockImplementation(() => undefined);
	try {
		await sendPrivateMessage("recipient", "English", "Português");
		expect(log).toHaveBeenCalledOnce();
		expect(push).toHaveBeenCalledWith("recipient", "English");
		expect(send).toHaveBeenCalledOnce();
		expect(create.mock.invocationCallOrder[0]).toBeLessThan(push.mock.invocationCallOrder[0]);
	}
	finally {
		log.mockRestore();
	}
});
