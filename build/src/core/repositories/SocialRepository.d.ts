import { UserFriendships, UserIgnores, UserSocialSettings } from "#core/database/Social";
import type { FriendshipMode } from "#core/database/Social";
export declare class SocialRepository {
    static GetIgnoredUserIds(userId: string): Promise<string[]>;
    static GetIgnoredUsers(userId: string): Promise<UserIgnores[]>;
    static SetIgnored(userId: string, ignoredUserId: string, ignored: boolean): Promise<"IGNORED" | "UNIGNORED" | "SELF" | "USER_NOT_FOUND" | "PROTECTED" | "ALREADY_UPDATED">;
    static HasIgnoreBetween(userId: string, otherUserId: string): Promise<boolean>;
    static CanIgnoreUser(userId: string, ignoredUserId: string): Promise<boolean>;
    static GetIgnoreableUserIds(userId: string, userIds: string[]): Promise<string[]>;
    static GetCapacity(userId: string): Promise<{
        friendCount: number;
        friendLimit: number;
    }>;
    static GetUserSocialSummaries(userIds: string[]): Promise<{
        userId: string;
        nickname: string | null;
        avatarUrl: string | null;
        avatarDecoration: string;
        friendshipMode: FriendshipMode;
        lastWebSeenAt: Date | null;
    }[]>;
    static SendFriendRequest(requesterId: string, recipientId: string): Promise<"CREATED" | "SELF" | "USER_NOT_FOUND" | "ALREADY_FRIENDS" | "ALREADY_PENDING" | "INCOMING_REQUEST">;
    static ResolveFriendRequest(userId: string, requestId: number, action: "accept" | "reject" | "cancel"): Promise<"ACCEPTED" | "REMOVED" | "NOT_FOUND" | "FRIEND_LIMIT">;
    static GetFriendships(userId: string, status: "PENDING" | "ACCEPTED"): Promise<UserFriendships[]>;
    static RemoveFriend(userId: string, otherUserId: string): Promise<"REMOVED" | "NOT_FRIENDS">;
    static GetSettings(userId: string): Promise<UserSocialSettings | null>;
    static SetFriendshipMode(userId: string, mode: FriendshipMode): Promise<{
        status: "UPDATED";
        settings: UserSocialSettings;
    } | {
        status: "LOCKED";
        unlocksAt: Date;
    } | {
        status: "UNCHANGED";
    } | {
        status: "USER_NOT_FOUND";
    }>;
    static CanDirectlyAttack(attackerId: string, defenderId: string): Promise<"PEACEFUL" | "COOLDOWN" | null>;
    static RecordWebActivity(userId: string): Promise<void>;
}
