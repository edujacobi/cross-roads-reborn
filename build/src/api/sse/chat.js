"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerChatRoute = registerChatRoute;
const Chat_1 = require("#core/models/Chat");
const log_1 = require("#shared/log");
const shared_1 = require("#api/sse/shared");
function registerChatRoute(app) {
    app.get("/sse/chat", handleChatStream);
}
async function handleChatStream(req, reply) {
    const user = await (0, shared_1.getSseUser)(req, reply);
    if (!user)
        return;
    if (!user.IsVip()) {
        await reply.status(403).send({ error: "Acesso restrito a membros VIP." });
        return;
    }
    const sendEvent = (0, shared_1.openSseResponse)(req, reply);
    const unsubscribe = Chat_1.Chat.Subscribe(user.Id, event => {
        if ((0, shared_1.isSseResponseOpen)(reply))
            sendEvent(event);
    });
    const heartbeat = setInterval(() => {
        if (!(0, shared_1.isSseResponseOpen)(reply))
            return;
        try {
            reply.raw.write(": keep-alive\n\n");
        }
        catch (error) {
            log_1.logger.warn({ error, userId: user.Id }, "Failed to keep chat SSE open.");
        }
    }, 15_000);
    heartbeat.unref();
    try {
        sendEvent({ type: "connected" });
        await new Promise(resolve => {
            reply.raw.once("close", resolve);
            reply.raw.once("error", resolve);
        });
    }
    catch (error) {
        log_1.logger.error({ error, userId: user.Id }, "Failed to stream chat updates.");
        if ((0, shared_1.isSseResponseOpen)(reply))
            sendEvent({ type: "closed" });
    }
    finally {
        clearInterval(heartbeat);
        unsubscribe();
        if ((0, shared_1.isSseResponseOpen)(reply))
            reply.raw.end();
    }
}
//# sourceMappingURL=chat.js.map