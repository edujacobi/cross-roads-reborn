import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("#core/database/Database", async () => {
	const { Sequelize } = await import("sequelize");
	return { sequelize: new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false }) };
});

import { sequelize } from "#core/database/Database";
import { NotificationHistories } from "#core/database/NotificationHistories";
import { Notifications } from "#core/database/Notifications";
import { GANG_INVITE_DURATION_MS, NotificationHistory } from "#core/models/NotificationHistory";
import { NotificationType } from "#core/models/Notification";
import { NotificationHistoryRepository } from "#core/repositories/NotificationHistoryRepository";
import { UserRepository } from "#core/repositories/UserRepository";
import { logger } from "#shared/log";

const now = new Date("2026-11-24T16:00:00.000Z");
const cutoff = new Date("2026-10-25T16:00:00.000Z");

beforeAll(async () => {
	await sequelize.sync();
}, 20_000);

beforeEach(async () => {
	vi.useFakeTimers({ toFake: ["Date"] });
	vi.setSystemTime(now);
	await NotificationHistories.destroy({ where: {} });
	await Notifications.destroy({ where: {} });
});

afterEach(() => {
	NotificationHistory.Stop();
	vi.useRealTimers();
	vi.restoreAllMocks();
});

afterAll(async () => {
	await sequelize.close();
});

describe("Notification history persistence", () => {
	it("keeps one Portuguese text snapshot per source event, independently of timers", async () => {
		await NotificationHistory.Record("player", "# Resultados da corrida\n### O cavalo venceu\n**Você recebeu dinheiro!** <:coin:1234>", "reward:1");
		await NotificationHistory.Record("player", "Não deve substituir a mensagem original.", "reward:1");
		await NotificationHistory.Record("another", "Outra notificação.", "reward:1");
		const page = await NotificationHistory.GetPage("player", 25, 0);
		expect(page).toMatchObject({
			total: 1,
			unreadCount: 1,
			entries: [{ body: "Resultados da corrida\nO cavalo venceu\nVocê recebeu dinheiro!", createdAt: now, readAt: null }],
		});
		expect(await Notifications.count()).toBe(0);
	});

	it("keeps gang invites pending until an owner resolves them, regardless of read status", async () => {
		await NotificationHistory.Record("player", "Convite", "gang-invite:2:inviter:12345", NotificationType.Gang);
		await NotificationHistory.Record("another", "Convite privado", "gang-invite:3:inviter:12346", NotificationType.Gang);
		const invite = (await NotificationHistory.GetPendingGangInvites("player"))[0];

		expect(invite).toMatchObject({ gangId: 2, inviterUserId: "inviter" });
		expect(await NotificationHistory.MarkRead("player", invite.id)).toBe(true);
		expect(await NotificationHistory.GetPendingGangInvites("player")).toHaveLength(1);
		expect(await NotificationHistory.ResolveGangInvite("another", invite.id)).toBeNull();
		expect(await NotificationHistory.ResolveGangInvite("player", invite.id)).toMatchObject({
			id: invite.id,
			gangId: 2,
			inviterUserId: "inviter",
		});
		expect(await NotificationHistory.ResolveGangInvite("player", invite.id)).toBeNull();
		expect(await NotificationHistory.GetPendingGangInvites("player")).toHaveLength(0);
	});

	it("does not return or resolve expired gang invites", async () => {
		await NotificationHistory.Record("player", "Convite", "gang-invite:2:inviter:12345", NotificationType.Gang);
		const invite = (await NotificationHistory.GetPendingGangInvites("player"))[0];

		vi.setSystemTime(now.getTime() + GANG_INVITE_DURATION_MS);
		expect(await NotificationHistory.GetPendingGangInvites("player")).toHaveLength(0);
		expect(await NotificationHistory.ResolveGangInvite("player", invite.id)).toBeNull();
	});

	it("paginates deterministically and scopes idempotent read updates to the owner", async () => {
		await NotificationHistory.Record("player", "Primeira");
		await NotificationHistory.Record("player", "Segunda");
		await NotificationHistory.Record("another", "Privada");
		const firstPage = await NotificationHistory.GetPage("player", 1, 0);
		const secondPage = await NotificationHistory.GetPage("player", 1, 1);
		expect(firstPage.entries[0].body).toBe("Segunda");
		expect(secondPage.entries[0].body).toBe("Primeira");
		expect(firstPage.total).toBe(2);
		const id = firstPage.entries[0].id;
		expect(await NotificationHistory.MarkRead("another", id)).toBe(false);
		expect(await NotificationHistory.MarkRead("player", id)).toBe(true);
		vi.setSystemTime(now.getTime() + 1_000);
		expect(await NotificationHistory.MarkRead("player", id)).toBe(true);
		expect((await NotificationHistory.GetPage("player", 25, 0)).entries[0].readAt).toEqual(now);
		expect(await NotificationHistory.UnreadCount("player")).toBe(1);
		expect(await NotificationHistory.UnreadCount("another")).toBe(1);
	});

	it("filters before pagination without exposing other owners or changing global unread controls", async () => {
		await NotificationHistory.Record("player", "Diária 1", undefined, NotificationType.Daily);
		await NotificationHistory.Record("player", "Trabalho", undefined, NotificationType.Job);
		await NotificationHistory.Record("player", "Diária 2", undefined, NotificationType.Daily);
		await NotificationHistory.Record("player", "Sem categoria");
		await NotificationHistory.Record("another", "Diária privada", undefined, NotificationType.Daily);
		await NotificationHistories.create({
			userId: "player", body: "Diária expirada", type: NotificationType.Daily,
			createdAt: new Date(cutoff.getTime() - 1), sourceEventKey: null,
		});

		const page = await NotificationHistory.GetPage("player", 1, 1, NotificationType.Daily);
		expect(page).toMatchObject({
			total: 2, unreadCount: 4, entries: [{ body: "Diária 1", type: NotificationType.Daily }],
		});
		expect(await NotificationHistory.GetPage("player", 25, 0, NotificationType.Other)).toMatchObject({
			total: 1, entries: [{ body: "Sem categoria", type: NotificationType.Other }],
		});
		expect((await NotificationHistory.GetPage("player", 25, 0, NotificationType.Hospital)).total).toBe(0);
		await NotificationHistory.MarkAllRead("player");
		expect((await NotificationHistory.GetPage("player", 25, 0, NotificationType.Daily)).unreadCount).toBe(0);
		expect(await NotificationHistory.UnreadCount("another")).toBe(1);
	});

	it.each([
		[3, NotificationType.Robbery],
		[9, NotificationType.BeatUp],
		[10, NotificationType.Casino],
		[11, NotificationType.Gang],
	])("reads legacy category %s through its renamed filter without reclassifying Other", async (storedType, type) => {
		await NotificationHistories.create({
			userId: "player", body: "Histórico existente", type: storedType, createdAt: now,
		});
		await NotificationHistory.Record("player", "Corrida de cavalos sem categoria");
		expect(await NotificationHistory.GetPage("player", 25, 0, type)).toMatchObject({
			total: 1, entries: [{ body: "Histórico existente", type }],
		});
		expect(await NotificationHistory.GetPage("player", 25, 0, NotificationType.Other)).toMatchObject({
			total: 1, entries: [{ body: "Corrida de cavalos sem categoria", type: NotificationType.Other }],
		});
	});

	it("excludes expired entries before cleanup and never prunes pending timers", async () => {
		const expired = await NotificationHistories.create({
			userId: "player", body: "Expirada", createdAt: new Date(cutoff.getTime() - 1), sourceEventKey: null,
		});
		await NotificationHistories.create({
			userId: "player", body: "No limite", createdAt: cutoff, sourceEventKey: null,
		});
		const timer = await Notifications.create({
			userId: "player", type: NotificationType.Daily, date: new Date(now.getTime() + 86_400_000),
		});
		expect(await NotificationHistory.GetPage("player", 25, 0)).toMatchObject({ total: 1, unreadCount: 1 });
		expect(await NotificationHistory.MarkRead("player", expired.id)).toBe(false);
		await NotificationHistory.Initialize();
		await NotificationHistory.Initialize();
		expect(await NotificationHistories.count()).toBe(1);
		expect(await Notifications.findByPk(timer.id)).not.toBeNull();
	});

	it("marks only the owner's eligible existing entries, leaving new arrivals unread", async () => {
		await NotificationHistory.Record("player", "Existente");
		await NotificationHistory.Record("another", "Outra pessoa");
		await NotificationHistory.MarkAllRead("player");
		await NotificationHistory.Record("player", "Nova");
		expect(await NotificationHistory.UnreadCount("player")).toBe(1);
		expect(await NotificationHistory.UnreadCount("another")).toBe(1);

		const existingMax = NotificationHistories.max.bind(NotificationHistories);
		vi.spyOn(NotificationHistories, "max").mockImplementationOnce(async (...args) => {
			const maximum = await existingMax(...args);
			await NotificationHistory.Record("player", "Durante a operação");
			return maximum;
		});
		await NotificationHistory.MarkAllRead("player");
		const page = await NotificationHistory.GetPage("player", 25, 0);
		expect(page.unreadCount).toBe(1);
		expect(page.entries[0]).toMatchObject({ body: "Durante a operação", readAt: null });
	});

	it("logs a storage failure without rejecting notification delivery callers", async () => {
		const error = new Error("Database unavailable");
		vi.spyOn(NotificationHistoryRepository, "Create").mockRejectedValueOnce(error);
		const log = vi.spyOn(logger, "error").mockImplementation(() => undefined);
		await expect(NotificationHistory.Record("player", "Mensagem")).resolves.toBe(false);
		expect(log).toHaveBeenCalledWith(
			expect.objectContaining({ err: error, userId: "player" }),
			expect.stringContaining("external delivery will still be attempted"),
		);
	});

	it("keeps history with swapped accounts and removes it when its owner is deleted", async () => {
		await sequelize.query(
			`INSERT INTO "users" ("id", "nickname", "createdAt", "updatedAt")
			VALUES ('first', 'Primeiro', :now, :now), ('second', 'Segundo', :now, :now)`,
			{ replacements: { now: now.toISOString() } },
		);
		await NotificationHistory.Record("first", "Da primeira conta", "shared-key");
		await NotificationHistory.Record("second", "Da segunda conta", "shared-key");
		await UserRepository.SwapUsers("first", "second", "temporary");
		expect((await NotificationHistory.GetPage("first", 25, 0)).entries[0].body).toBe("Da segunda conta");
		expect((await NotificationHistory.GetPage("second", 25, 0)).entries[0].body).toBe("Da primeira conta");
		expect(await UserRepository.DeleteUser("second")).toBe(true);
		expect((await NotificationHistory.GetPage("second", 25, 0)).total).toBe(0);
		expect((await NotificationHistory.GetPage("first", 25, 0)).total).toBe(1);
	});

	it.each([[0, 0], [101, 0], [25, -1], [1.5, 0], [25, 0.5]])(
		"rejects unbounded pagination (%s, %s)",
		async (limit, offset) => {
			await expect(NotificationHistory.GetPage("player", limit, offset)).rejects.toThrow(RangeError);
		},
	);
});
