"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Friendship = void 0;
const date_fns_1 = require("date-fns");
const SocialRepository_1 = require("#core/repositories/SocialRepository");
function serializeDate(date) {
    if (date == null)
        return null;
    return (date instanceof Date ? date : new Date(date)).toISOString();
}
class Friendship {
    static async SendRequest(requesterId, recipientId) {
        return await SocialRepository_1.SocialRepository.SendFriendRequest(requesterId, recipientId);
    }
    static async ResolveRequest(userId, requestId, action) {
        return await SocialRepository_1.SocialRepository.ResolveFriendRequest(userId, requestId, action);
    }
    static async GetList(userId) {
        const [accepted, pending, settings, capacity, ignored] = await Promise.all([
            SocialRepository_1.SocialRepository.GetFriendships(userId, "ACCEPTED"),
            SocialRepository_1.SocialRepository.GetFriendships(userId, "PENDING"),
            SocialRepository_1.SocialRepository.GetSettings(userId),
            SocialRepository_1.SocialRepository.GetCapacity(userId),
            SocialRepository_1.SocialRepository.GetIgnoredUsers(userId),
        ]);
        const userIds = [...new Set([
                ...accepted.map(friend => friend.userAId === userId ? friend.userBId : friend.userAId),
                ...pending.map(request => request.requesterId === userId ? request.recipientId : request.requesterId),
                ...ignored.map(ignore => ignore.ignoredUserId),
            ])];
        const summaries = new Map((await SocialRepository_1.SocialRepository.GetUserSocialSummaries(userIds)).map(user => [user.userId, user]));
        return {
            mode: settings?.friendshipMode ?? "PEACEFUL",
            modeUnlocksAt: settings?.friendshipModeChangedAt
                ? (0, date_fns_1.addDays)(settings.friendshipModeChangedAt, 7).toISOString()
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
    static async SetIgnored(userId, ignoredUserId, ignored) {
        return await SocialRepository_1.SocialRepository.SetIgnored(userId, ignoredUserId, ignored);
    }
    static async Remove(userId, otherUserId) {
        return await SocialRepository_1.SocialRepository.RemoveFriend(userId, otherUserId);
    }
    static async SetMode(userId, mode) {
        return await SocialRepository_1.SocialRepository.SetFriendshipMode(userId, mode);
    }
    static async CanDirectlyAttack(attackerId, defenderId) {
        return await SocialRepository_1.SocialRepository.CanDirectlyAttack(attackerId, defenderId);
    }
}
exports.Friendship = Friendship;
//# sourceMappingURL=Friendship.js.map