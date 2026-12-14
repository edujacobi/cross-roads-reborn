import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockSetVapidDetails, mockSendNotification, mockFindByUserId } = vi.hoisted(() => ({
	mockSetVapidDetails: vi.fn(),
	mockSendNotification: vi.fn(),
	mockFindByUserId: vi.fn(),
}));

vi.mock("web-push", () => ({
	default: {
		setVapidDetails: mockSetVapidDetails,
		sendNotification: mockSendNotification,
	},
}));

vi.mock("#core/repositories/PushSubscriptionRepository", () => ({
	PushSubscriptionRepository: { FindByUserId: mockFindByUserId },
}));

import { WebPush } from "#core/models/WebPush";

beforeEach(() => {
	vi.stubEnv("VAPID_PUBLIC_KEY", "public-key");
	vi.stubEnv("VAPID_PRIVATE_KEY", "private-key");
	mockSendNotification.mockReset().mockResolvedValue(undefined);
	mockFindByUserId.mockReset().mockResolvedValue([{
		endpoint: "https://push.example/subscription",
		p256dh: "p256dh",
		auth: "auth",
	}]);
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
});

describe("WebPush.ToPlainText", () => {
	it("strips Discord emotes and markdown", () => {
		expect(WebPush.ToPlainText("# Race results\n### The horse won\nYou finished your **Cook** job! <:jobs:123456>\n-# <a:hench:987> 		Fee __paid__ by cool_guy"))
			.toBe("Race results\nThe horse won\nYou finished your Cook job!\nFee paid by cool_guy");
	});

	it("formats Discord timestamps in each supported style", () => {
		const timestamp = Math.floor(Date.UTC(2026, 11, 13, 19, 30, 45) / 1_000);
		const expectedByStyle = {
			t: "16:30",
			T: "16:30:45",
			d: "13/12/2026",
			D: "13 de dezembro de 2026",
			f: "13 de dezembro de 2026 às 16:30",
			F: "domingo, 13 de dezembro de 2026 às 16:30",
		};

		for (const [style, expected] of Object.entries(expectedByStyle)) {
			expect(WebPush.ToPlainText(`Ele ficará preso até <t:${timestamp}:${style}>.`))
				.toBe(`Ele ficará preso até ${expected}.`);
		}

		expect(WebPush.ToPlainText(`Ele ficará preso até <t:${timestamp}:R>.`))
			.not.toContain("<t:");
		expect(WebPush.ToPlainText(`Ele ficará preso até <t:${timestamp}>.`))
			.toBe("Ele ficará preso até 13/12/2026, 16:30.");
	});
});

describe("WebPush.Send", () => {
	it("strips Markdown heading markers from the delivered body", async () => {
		await WebPush.Send("user-1", "# Result\n### The horse won");

		const payload = JSON.parse(mockSendNotification.mock.calls[0][1]);
		expect(payload.body).toBe("Result\nThe horse won");
	});

	it("passes notification actions and high urgency to the push service", async () => {
		await WebPush.Send("user-1", "Defenda seu investimento.", {
			actions: [{ action: "defend", title: "Defender investimento" }],
			data: { sessionId: "session-1" },
			requireInteraction: true,
			tag: "session-1",
			title: "Investimento sob ataque",
			ttlSeconds: 60,
			urgency: "high",
		});

		expect(mockSetVapidDetails).toHaveBeenCalled();
		expect(mockFindByUserId).toHaveBeenCalledWith("user-1");
		expect(mockSendNotification).toHaveBeenCalledWith(
			{
				endpoint: "https://push.example/subscription",
				keys: { p256dh: "p256dh", auth: "auth" },
			},
			JSON.stringify({
				title: "Investimento sob ataque",
				body: "Defenda seu investimento.",
				actions: [{ action: "defend", title: "Defender investimento" }],
				data: { sessionId: "session-1" },
				requireInteraction: true,
				tag: "session-1",
			}),
			{ urgency: "high", TTL: 60 },
		);
	});
});
