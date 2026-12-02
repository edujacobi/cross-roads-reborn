import { NotificationHistoryRepository } from "#core/repositories/NotificationHistoryRepository";
import type { NotificationHistoryPage } from "#core/types/NotificationHistory";
import { logger } from "#shared/log";
import { WebPush } from "./WebPush";
import { isNotificationType, NotificationType } from "#core/types/Notifications";

const retentionMs = 30 * 24 * 60 * 60_000;
export const GANG_INVITE_DURATION_MS = 3 * 60_000;
let cleanupTimer: ReturnType<typeof setInterval> | undefined;

export interface PendingGangInvite {
	id: number;
	gangId: number;
	inviterUserId: string;
	createdAt: Date;
}

function parseGangInvite(entry: { id: number; sourceEventKey: string | null; createdAt: Date }): PendingGangInvite | null {
	const match = /^gang-invite:(\d+):([^:]+):(\d+)$/.exec(entry.sourceEventKey ?? "");
	if (!match) return null;

	const gangId = Number(match[1]);
	if (!Number.isSafeInteger(gangId) || gangId < 1) return null;
	return { id: entry.id, gangId, inviterUserId: match[2], createdAt: entry.createdAt };
}

export class NotificationHistory {
	static async Record(userId: string, portugueseBody: string, sourceEventKey?: string, type: NotificationType = NotificationType.Other): Promise<boolean> {
		try {
			const body = WebPush.ToPlainText(portugueseBody);
			if (!userId || !body) throw new TypeError("Notification history requires a user and non-empty content.");
			if (!isNotificationType(type)) throw new TypeError("Invalid notification history type.");
			return await NotificationHistoryRepository.Create(userId, body, new Date(), sourceEventKey, type);
		}
		catch (error) {
			logger.error({ err: error, userId }, "Failed to save notification history; external delivery will still be attempted.");
			return false;
		}
	}

	static async GetPendingGangInvites(userId: string): Promise<PendingGangInvite[]> {
		const since = new Date(Date.now() - GANG_INVITE_DURATION_MS);
		const entries = await NotificationHistoryRepository.FindPendingGangInvites(userId, since);
		return entries.flatMap(entry => {
			const invite = parseGangInvite(entry);
			return invite ? [invite] : [];
		});
	}

	static async ResolveGangInvite(userId: string, idOrEventKey: number | string): Promise<PendingGangInvite | null> {
		const since = new Date(Date.now() - GANG_INVITE_DURATION_MS);
		const entry = await NotificationHistoryRepository.ResolveGangInvite(userId, idOrEventKey, since, new Date());
		return entry ? parseGangInvite(entry) : null;
	}

	static async GetPage(userId: string, limit: number, offset: number, type?: NotificationType): Promise<NotificationHistoryPage> {
		if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isSafeInteger(offset) || offset < 0) {
			throw new RangeError("Invalid notification history pagination.");
		}
		if (type !== undefined && !isNotificationType(type)) throw new TypeError("Invalid notification history type.");
		const since = new Date(Date.now() - retentionMs);
		const [page, unreadCount] = await Promise.all([
			NotificationHistoryRepository.FindPage(userId, since, limit, offset, type),
			NotificationHistoryRepository.CountUnread(userId, since),
		]);
		return {
			entries: page.rows.map(entry => ({
				id: entry.id,
				body: entry.body,
				type: entry.type,
				createdAt: entry.createdAt,
				readAt: entry.readAt,
			})),
			total: page.count,
			unreadCount,
		};
	}

	static async UnreadCount(userId: string): Promise<number> {
		return await NotificationHistoryRepository.CountUnread(userId, new Date(Date.now() - retentionMs));
	}

	static async MarkRead(userId: string, id: number): Promise<boolean> {
		const now = new Date();
		return await NotificationHistoryRepository.MarkRead(userId, id, new Date(now.getTime() - retentionMs), now);
	}

	static async MarkAllRead(userId: string): Promise<void> {
		const now = new Date();
		await NotificationHistoryRepository.MarkAllRead(userId, new Date(now.getTime() - retentionMs), now);
	}

	static async Prune(): Promise<void> {
		await NotificationHistoryRepository.DeleteExpired(new Date(Date.now() - retentionMs));
	}

	static async Initialize(): Promise<void> {
		await NotificationHistory.Prune();
		if (cleanupTimer) return;
		cleanupTimer = setInterval(() => {
			void NotificationHistory.Prune().catch(error => {
				logger.error({ err: error }, "Failed to prune expired notification history.");
			});
		}, 60 * 60_000);
		cleanupTimer.unref();
	}

	static Stop(): void {
		clearInterval(cleanupTimer);
		cleanupTimer = undefined;
	}
}
