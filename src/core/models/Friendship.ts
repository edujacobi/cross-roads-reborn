import { addDays } from "date-fns";
import type { FriendshipMode } from "#core/database/Social";
import { SocialRepository } from "#core/repositories/SocialRepository";

function serializeDate(date: Date | string | null | undefined): string | null {
	if (date == null) return null;
	return (date instanceof Date ? date : new Date(date)).toISOString();
}

export interface FriendshipList {
	mode: FriendshipMode;
	modeUnlocksAt: string | null;
	lastWebSeenAt: string | null;
	friendCount: number;
	friendLimit: number;
	friends: {
		userId: string;
		nickname: string | null;
		avatarUrl: string | null;
		avatarDecoration: string;
		friendshipMode: FriendshipMode;
		lastWebSeenAt: string | null;
		acceptedAt: string | null;
	}[];
	incoming: {
		requestId: number;
		userId: string;
		nickname: string | null;
		avatarUrl: string | null;
		avatarDecoration: string;
		createdAt: string;
	}[];
	outgoing: {
		requestId: number;
		userId: string;
		nickname: string | null;
		avatarUrl: string | null;
		avatarDecoration: string;
		createdAt: string;
	}[];
	ignoredUsers: {
		userId: string;
		nickname: string | null;
		avatarUrl: string | null;
		avatarDecoration: string;
		ignoredAt: string;
	}[];
}

export class Friendship {
	static async SendRequest(requesterId: string, recipientId: string) {
		return await SocialRepository.SendFriendRequest(requesterId, recipientId);
	}

	static async ResolveRequest(userId: string, requestId: number, action: "accept" | "reject" | "cancel") {
		return await SocialRepository.ResolveFriendRequest(userId, requestId, action);
	}

	static async GetList(userId: string): Promise<FriendshipList> {
		const [accepted, pending, settings, capacity, ignored] = await Promise.all([
			SocialRepository.GetFriendships(userId, "ACCEPTED"),
			SocialRepository.GetFriendships(userId, "PENDING"),
			SocialRepository.GetSettings(userId),
			SocialRepository.GetCapacity(userId),
			SocialRepository.GetIgnoredUsers(userId),
		]);
		const userIds = [...new Set([
			...accepted.map(friend => friend.userAId === userId ? friend.userBId : friend.userAId),
			...pending.map(request => request.requesterId === userId ? request.recipientId : request.requesterId),
			...ignored.map(ignore => ignore.ignoredUserId),
		])];
		const summaries = new Map((await SocialRepository.GetUserSocialSummaries(userIds)).map(user => [user.userId, user]));
		return {
			mode: settings?.friendshipMode ?? "PEACEFUL",
			modeUnlocksAt: settings?.friendshipModeChangedAt
				? addDays(settings.friendshipModeChangedAt, 7).toISOString()
				: null,
			lastWebSeenAt: serializeDate(settings?.lastWebSeenAt),
			...capacity,
			friends: accepted.map(friend => ({
				userId: friend.userAId === userId ? friend.userBId : friend.userAId,
				nickname: summaries.get(friend.userAId === userId ? friend.userBId : friend.userAId)?.nickname ?? null,
				avatarUrl: summaries.get(friend.userAId === userId ? friend.userBId : friend.userAId)?.avatarUrl ?? null,
				avatarDecoration: summaries.get(friend.userAId === userId ? friend.userBId : friend.userAId)?.avatarDecoration ?? "default",
				friendshipMode: summaries.get(friend.userAId === userId ? friend.userBId : friend.userAId)?.friendshipMode ?? "PEACEFUL",
				lastWebSeenAt: serializeDate(summaries.get(friend.userAId === userId ? friend.userBId : friend.userAId)?.lastWebSeenAt),
				acceptedAt: friend.acceptedAt?.toISOString() ?? null,
			})),
			incoming: pending.filter(request => request.recipientId === userId).map(request => ({
				requestId: request.id,
				userId: request.requesterId,
				nickname: summaries.get(request.requesterId)?.nickname ?? null,
				avatarUrl: summaries.get(request.requesterId)?.avatarUrl ?? null,
				avatarDecoration: summaries.get(request.requesterId)?.avatarDecoration ?? "default",
				createdAt: request.createdAt.toISOString(),
			})),
			outgoing: pending.filter(request => request.requesterId === userId).map(request => ({
				requestId: request.id,
				userId: request.recipientId,
				nickname: summaries.get(request.recipientId)?.nickname ?? null,
				avatarUrl: summaries.get(request.recipientId)?.avatarUrl ?? null,
				avatarDecoration: summaries.get(request.recipientId)?.avatarDecoration ?? "default",
				createdAt: request.createdAt.toISOString(),
			})),
			ignoredUsers: ignored.map(ignore => ({
				userId: ignore.ignoredUserId,
				nickname: summaries.get(ignore.ignoredUserId)?.nickname ?? null,
				avatarUrl: summaries.get(ignore.ignoredUserId)?.avatarUrl ?? null,
				avatarDecoration: summaries.get(ignore.ignoredUserId)?.avatarDecoration ?? "default",
				ignoredAt: ignore.createdAt.toISOString(),
			})),
		};
	}

	static async SetIgnored(userId: string, ignoredUserId: string, ignored: boolean) {
		return await SocialRepository.SetIgnored(userId, ignoredUserId, ignored);
	}

	static async Remove(userId: string, otherUserId: string) {
		return await SocialRepository.RemoveFriend(userId, otherUserId);
	}

	static async SetMode(userId: string, mode: FriendshipMode) {
		return await SocialRepository.SetFriendshipMode(userId, mode);
	}

	static async CanDirectlyAttack(attackerId: string, defenderId: string) {
		return await SocialRepository.CanDirectlyAttack(attackerId, defenderId);
	}
}
