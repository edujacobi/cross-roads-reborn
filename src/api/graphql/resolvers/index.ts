import { dashboardResolvers } from "./dashboard";
import { userResolvers } from "./users";
import { gangResolvers } from "./gangs";
import { seasonResolvers } from "./season";
import { eventResolvers } from "./events";
import { adminResolvers } from "./admin";
import { meResolvers } from "./me";
import { notificationResolvers } from "./notifications";
import { friendshipResolvers } from "./friendships";
import { chatResolvers } from "./chat";
import type { ResolverFn } from "./helpers";

export const resolvers: {
	Query: Record<string, ResolverFn>;
	Mutation: Record<string, ResolverFn>;
	UserDetail: Record<string, ResolverFn>;
	MultiplayerSession: Record<string, ResolverFn>;
} = {
	UserDetail: userResolvers.UserDetail,
	MultiplayerSession: meResolvers.MultiplayerSession,
	Query: {
		...chatResolvers.Query,
		...friendshipResolvers.Query,
		...notificationResolvers.Query,
		...meResolvers.Query,
		...userResolvers.Query,
		...gangResolvers.Query,
		...dashboardResolvers.Query,
		...seasonResolvers.Query,
		...eventResolvers.Query,
		...adminResolvers.Query,
	},
	Mutation: {
		...chatResolvers.Mutation,
		...friendshipResolvers.Mutation,
		...notificationResolvers.Mutation,
		...meResolvers.Mutation,
		...seasonResolvers.Mutation,
		...eventResolvers.Mutation,
		...adminResolvers.Mutation,
		...gangResolvers.Mutation,
	},
};