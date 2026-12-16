import type { FriendshipMode } from "#core/database/Social";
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
export declare class Friendship {
    static SendRequest(requesterId: string, recipientId: string): Promise<"ALREADY_FRIENDS" | "ALREADY_PENDING" | "CREATED" | "INCOMING_REQUEST" | "SELF" | "USER_NOT_FOUND">;
    static ResolveRequest(userId: string, requestId: number, action: "accept" | "reject" | "cancel"): Promise<"ACCEPTED" | "FRIEND_LIMIT" | "NOT_FOUND" | "REMOVED">;
    static GetList(userId: string): Promise<FriendshipList>;
    static SetIgnored(userId: string, ignoredUserId: string, ignored: boolean): Promise<"ALREADY_UPDATED" | "IGNORED" | "PROTECTED" | "SELF" | "UNIGNORED" | "USER_NOT_FOUND">;
    static Remove(userId: string, otherUserId: string): Promise<"NOT_FRIENDS" | "REMOVED">;
    static SetMode(userId: string, mode: FriendshipMode): Promise<{
        status: "UPDATED";
        settings: import("#core/database/Social").UserSocialSettings;
    } | {
        status: "LOCKED";
        unlocksAt: Date;
    } | {
        status: "UNCHANGED";
    } | {
        status: "USER_NOT_FOUND";
    }>;
    static CanDirectlyAttack(attackerId: string, defenderId: string): Promise<"COOLDOWN" | "PEACEFUL" | null>;
}
