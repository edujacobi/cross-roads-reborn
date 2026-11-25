import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { buildSchema, graphql } from "graphql";

vi.mock("#core/database/Database", async () => {
	const { Sequelize } = await import("sequelize");
	return { sequelize: new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false }) };
});

import { sequelize } from "#core/database/Database";
import { NotificationHistories } from "#core/database/NotificationHistories";
import { NotificationHistory } from "#core/models/NotificationHistory";
import { notificationResolvers } from "#api/graphql/resolvers/notifications";
import { typeDefs } from "#api/graphql/schema";
import { resolvers } from "#api/graphql/resolvers";
import type { GraphQLContext } from "#api/types";
import { NotificationType } from "#core/types/Notifications";

const context: GraphQLContext = {
	user: { userId: "player", username: "Player", avatar: null, role: "PLAYER", situationId: 0 },
};
const schema = buildSchema(typeDefs);
for (const name of Object.keys(notificationResolvers.Query)) {
	schema.getQueryType()!.getFields()[name].resolve = resolvers.Query[name];
}
for (const name of Object.keys(notificationResolvers.Mutation)) {
	schema.getMutationType()!.getFields()[name].resolve = resolvers.Mutation[name];
}

beforeAll(async () => {
	await NotificationHistories.sync();
});

beforeEach(async () => {
	await NotificationHistories.destroy({ where: {} });
});

afterEach(() => vi.restoreAllMocks());
afterAll(async () => await sequelize.close());

describe("Private notification GraphQL API", () => {
	it("rejects anonymous access to every query and mutation", async () => {
		const anonymous = { user: null };
		await expect(notificationResolvers.Query.myNotifications(null, {}, anonymous)).rejects.toThrow("Autenticação");
		await expect(notificationResolvers.Query.notificationUnreadCount(null, {}, anonymous)).rejects.toThrow("Autenticação");
		await expect(notificationResolvers.Mutation.markNotificationRead(null, { id: "1" }, anonymous)).rejects.toThrow("Autenticação");
		await expect(notificationResolvers.Mutation.markAllNotificationsRead(null, {}, anonymous)).rejects.toThrow("Autenticação");
	});

	it("exposes only the owner's paginated snapshots with ISO dates", async () => {
		await NotificationHistory.Record("player", "Minha notificação");
		await NotificationHistory.Record("another", "Segredo");
		const response = await graphql({
			schema,
			source: `{ myNotifications { entries { id body createdAt readAt } total unreadCount } notificationUnreadCount }`,
			contextValue: context,
		});
		expect(response.errors).toBeUndefined();
		expect(response.data).toMatchObject({
			myNotifications: {
				entries: [{ body: "Minha notificação", createdAt: expect.stringMatching(/Z$/), readAt: null }],
				total: 1,
				unreadCount: 1,
			},
			notificationUnreadCount: 1,
		});
	});

	it("does not mutate another player's notification and supports explicit read controls", async () => {
		await NotificationHistory.Record("another", "Segredo");
		await NotificationHistory.Record("player", "Minha");
		const other = await NotificationHistory.GetPage("another", 25, 0);
		await expect(notificationResolvers.Mutation.markNotificationRead(null, { id: String(other.entries[0].id) }, context))
			.resolves.toEqual({ success: false, unreadCount: 1 });
		const mine = await NotificationHistory.GetPage("player", 25, 0);
		const mark = await graphql({
			schema,
			source: `mutation($id: ID!) { markNotificationRead(id: $id) { success unreadCount } }`,
			variableValues: { id: String(mine.entries[0].id) },
			contextValue: context,
		});
		expect(mark.errors).toBeUndefined();
		expect(mark.data).toMatchObject({ markNotificationRead: { success: true, unreadCount: 0 } });
		await NotificationHistory.Record("player", "Mais uma");
		await expect(notificationResolvers.Mutation.markAllNotificationsRead(null, {}, context))
			.resolves.toEqual({ success: true, unreadCount: 0 });
		expect(await NotificationHistory.UnreadCount("another")).toBe(1);
	});

	it("accepts a NotificationType filter, including zero, and validates unknown types", async () => {
		await NotificationHistory.Record("player", "Trabalho", undefined, NotificationType.Job);
		await NotificationHistory.Record("player", "Sem categoria");
		await NotificationHistory.Record("another", "Privada", undefined, NotificationType.Job);
		const source = `query($type: Int) { myNotifications(type: $type) { entries { body type } total unreadCount } }`;
		for (const [type, body] of [[NotificationType.Job, "Trabalho"], [NotificationType.Other, "Sem categoria"]] as const) {
			const response = await graphql({ schema, source, variableValues: { type }, contextValue: context });
			expect(response.errors).toBeUndefined();
			expect(response.data).toMatchObject({
				myNotifications: { total: 1, unreadCount: 2, entries: [{ body, type }] },
			});
		}
		for (const type of [-1, 999, 1.5]) {
			await expect(notificationResolvers.Query.myNotifications(null, { type }, context)).rejects.toThrow("Tipo");
		}
		await expect(notificationResolvers.Query.myNotifications(null, { type: null }, context)).resolves.toMatchObject({ total: 2 });
	});

	it("validates pagination and identifiers instead of silently coercing input", async () => {
		for (const args of [{ limit: 0 }, { limit: 101 }, { offset: -1 }, { offset: 0.5 }]) {
			await expect(notificationResolvers.Query.myNotifications(null, args, context)).rejects.toThrow("Paginação");
		}
		for (const id of ["1.5", "-1", "abc", "0", "9007199254740992"]) {
			await expect(notificationResolvers.Mutation.markNotificationRead(null, { id }, context)).rejects.toThrow("Identificador");
		}
	});
});
