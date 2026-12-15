import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { Chat } from "#core/models/Chat";
import { logger } from "#shared/log";
import { getSseUser, isSseResponseOpen, openSseResponse } from "#api/sse/shared";

export function registerChatRoute(app: FastifyInstance): void {
	app.get("/sse/chat", handleChatStream);
}

async function handleChatStream(req: FastifyRequest, reply: FastifyReply): Promise<void> {
	const user = await getSseUser(req, reply);
	if (!user) return;
	if (!user.IsVip()) {
		await reply.status(403).send({ error: "Acesso restrito a membros VIP." });
		return;
	}

	const sendEvent = openSseResponse(req, reply);
	const unsubscribe = Chat.Subscribe(user.Id, event => {
		if (isSseResponseOpen(reply)) sendEvent(event);
	});
	const heartbeat = setInterval(() => {
		if (!isSseResponseOpen(reply)) return;
		try {
			reply.raw.write(": keep-alive\n\n");
		}
		catch (error) {
			logger.warn({ error, userId: user.Id }, "Failed to keep chat SSE open.");
		}
	}, 15_000);
	heartbeat.unref();

	try {
		sendEvent({ type: "connected" });
		await new Promise<void>(resolve => {
			reply.raw.once("close", resolve);
			reply.raw.once("error", resolve);
		});
	}
	catch (error) {
		logger.error({ error, userId: user.Id }, "Failed to stream chat updates.");
		if (isSseResponseOpen(reply)) sendEvent({ type: "closed" });
	}
	finally {
		clearInterval(heartbeat);
		unsubscribe();
		if (isSseResponseOpen(reply)) reply.raw.end();
	}
}
