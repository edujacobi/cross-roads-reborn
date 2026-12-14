import { beforeEach, describe, expect, it, vi } from "vitest";
import { Collection } from "discord.js";
import { signAuthToken } from "#api/auth/jwt";
import { createApiServer } from "#api/server";
import { setClient } from "#bot/client";

vi.mock("#core/repositories/SocialRepository", () => ({
	SocialRepository: {
		RecordWebActivity: vi.fn().mockResolvedValue(undefined),
	},
}));

import { SocialRepository } from "#core/repositories/SocialRepository";

describe("API server proxy handling", () => {
	it("uses the forwarded client IP when the request comes from a loopback proxy", async () => {
		const app = await createApiServer();
		app.get("/test-client-ip", request => ({ ip: request.ip }));

		try {
			const response = await app.inject({
				method: "GET",
				url: "/test-client-ip",
				headers: { "x-forwarded-for": "203.0.113.10" },
			});

			expect(response.json()).toEqual({ ip: "203.0.113.10" });
		}
		finally {
			await app.close();
		}
	});
});

describe("Discord OAuth redirects", () => {
	it("redirects OAuth denials to the frontend home page with an error", async () => {
		const previousFrontendUrl = process.env.FRONTEND_URL;
		process.env.FRONTEND_URL = "https://frontend.example";

		try {
			const app = await createApiServer();
			try {
				const response = await app.inject({
					method: "GET",
					url: "/auth/discord/callback?error=access_denied",
				});

				expect(response.statusCode).toBe(302);
				expect(response.headers.location).toBe("https://frontend.example/?error=access_denied");
			}
			finally {
				await app.close();
			}
		}
		finally {
			if (previousFrontendUrl === undefined) {
				delete process.env.FRONTEND_URL;
			}
			else {
				process.env.FRONTEND_URL = previousFrontendUrl;
			}
		}
	});
});

describe("SSE status routes", () => {
	it("requires bearer authentication", async () => {
		const app = await createApiServer();

		try {
			for (const url of ["/sse/escape-status", "/sse/scavenge-status"]) {
				const response = await app.inject({ method: "GET", url });

				expect(response.statusCode).toBe(401);
				expect(response.json()).toEqual({ error: "Missing or invalid authorization header." });
			}
		}
		finally {
			await app.close();
		}
	});
});

describe("Web presence heartbeat", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("records activity for the authenticated user", async () => {
		const client = setClient();
		client.userLastCommand = new Collection();
		const app = await createApiServer();

		try {
			const token = signAuthToken({
				userId: "123456",
				username: "Player",
				avatar: null,
				role: "PLAYER",
				situationId: 0,
			});
			const response = await app.inject({
				method: "POST",
				url: "/presence/heartbeat",
				headers: { authorization: `Bearer ${token}` },
			});

			expect(response.statusCode).toBe(204);
			expect(client.userLastCommand.get("123456")).toBeTypeOf("number");
			expect(SocialRepository.RecordWebActivity).toHaveBeenCalledWith("123456");
		}
		finally {
			await app.close();
			client.destroy();
		}
	});

	it("rejects requests without a valid token and does not record activity", async () => {
		const client = setClient();
		client.userLastCommand = new Collection();
		const app = await createApiServer();

		try {
			for (const authorization of [undefined, "Bearer invalid.token"]) {
				const response = await app.inject({
					method: "POST",
					url: "/presence/heartbeat",
					headers: authorization ? { authorization } : {},
				});

				expect(response.statusCode).toBe(401);
			}

			expect(client.userLastCommand.size).toBe(0);
		}
		finally {
			await app.close();
			client.destroy();
		}
	});
});
