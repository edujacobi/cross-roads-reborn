import webPush from "web-push";
import { PushSubscriptionRepository } from "#core/repositories/PushSubscriptionRepository";
import { logger } from "#shared/log";
import { formatDiscordTimestamp } from "#shared/formatDiscordTimestamp";

let isConfigured = false;

// Env is loaded after module imports (process.loadEnvFile in index.ts), so VAPID is configured lazily.
function configureVapid() {
	const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
	if (!isConfigured && VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
		webPush.setVapidDetails(VAPID_SUBJECT ?? "mailto:contato@ejacobi.com.br", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
		isConfigured = true;
	}
	return isConfigured;
}

export interface WebPushSubscriptionInput {
	endpoint: string;
	keys: { p256dh: string; auth: string };
}

export interface WebPushAction {
	action: string;
	title: string;
}

export interface WebPushOptions {
	actions?: WebPushAction[];
	data?: { sessionId: string };
	requireInteraction?: boolean;
	tag?: string;
	title?: string;
	urgency?: "very-low" | "low" | "normal" | "high";
	ttlSeconds?: number;
}

export class WebPush {
	static get PublicKey() {
		return configureVapid() ? process.env.VAPID_PUBLIC_KEY! : "";
	}

	static IsValidSubscription(subscription: unknown): subscription is WebPushSubscriptionInput {
		const candidate = subscription as WebPushSubscriptionInput | null;
		return typeof candidate?.endpoint === "string"
			&& candidate.endpoint.startsWith("https://")
			&& candidate.endpoint.length <= 1_024
			&& typeof candidate.keys?.p256dh === "string"
			&& typeof candidate.keys?.auth === "string";
	}

	static async Subscribe(userId: string, subscription: WebPushSubscriptionInput) {
		await PushSubscriptionRepository.Upsert(subscription.endpoint, userId, subscription.keys.p256dh, subscription.keys.auth);
	}

	static async Unsubscribe(userId: string, endpoint: string) {
		await PushSubscriptionRepository.DeleteByEndpoint(endpoint, userId);
	}

	/** Discord markdown/emotes do not render in native notifications, so they are stripped. */
	static ToPlainText(discordText: string) {
		return discordText
			.replace(/<t:(\d+)(?::([tTdDfFR]))?>/g, (_match, timestamp: string, style?: string) => {
				const date = new Date(Number(timestamp) * 1_000);
				return Number.isNaN(date.getTime()) ? "" : formatDiscordTimestamp(date, style);
			})
			.replace(/<a?:\w+:\d+>/g, "")
			.replace(/^(?:-#|#{1,6})\s+/gm, "")
			.replace(/\*\*|__|~~|`/g, "")
			.split("\n")
			.map(line => line.replace(/[ \t]+/g, " ").trim())
			.join("\n")
			.trim();
	}

	static async Send(userId: string, body: string, options: WebPushOptions = {}) {
		if (!configureVapid()) return;

		const subscriptions = await PushSubscriptionRepository.FindByUserId(userId);
		const {
			urgency = "normal",
			ttlSeconds,
			title,
			...notificationOptions
		} = options;
		const payload = JSON.stringify({
			title: title ?? "Cross Roads",
			body: WebPush.ToPlainText(body),
			...notificationOptions,
		});

		await Promise.all(subscriptions.map(async subscription => {
			try {
				await webPush.sendNotification(
					{ endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
					payload,
					{
						urgency,
						...(ttlSeconds === undefined ? {} : { TTL: ttlSeconds }),
					},
				);
			}
			catch (error) {
				const statusCode = (error as { statusCode?: number }).statusCode;
				if (statusCode === 404 || statusCode === 410) {
					await PushSubscriptionRepository.DeleteByEndpoint(subscription.endpoint);
					return;
				}
				logger.warn(`Web push to user ${userId} failed: ${error}`);
			}
		}));
	}
}
