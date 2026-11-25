import { afterEach, describe, expect, it, vi } from "vitest";
import { Notification, NotificationType } from "#core/models/Notification";
import { NotificationRepository } from "#core/repositories/NotificationRepository";
import { Language } from "#core/models/Language";
import { User } from "#core/models/User";
import { JobId } from "#core/types/Jobs";

const { record, push, send } = vi.hoisted(() => ({ record: vi.fn(), push: vi.fn(), send: vi.fn() }));
vi.mock("#core/models/NotificationHistory", () => ({ NotificationHistory: { Record: record } }));
vi.mock("#core/models/WebPush", () => ({ WebPush: { Send: push } }));
vi.mock("#bot/client", () => ({ getClient: () => ({ users: { fetch: async () => ({ send }) } }) }));

afterEach(() => {
	vi.restoreAllMocks();
	vi.clearAllMocks();
});

describe("timed notification capture", () => {
	it("captures a due job in Portuguese after completing it once, then deletes the timer", async () => {
		record.mockResolvedValue(undefined);
		push.mockResolvedValue(undefined);
		send.mockResolvedValue(undefined);
		const user = new User("worker", Language.English);
		user.Job.Id = JobId.UberDriver;
		user.Money = 500;
		vi.spyOn(User.prototype, "GetInfo").mockResolvedValue(user);
		const endJob = vi.spyOn(user, "EndJob").mockResolvedValue(undefined);
		const timer = Object.assign(new Notification(), { Id: 41, UserId: user.Id, Type: NotificationType.Job });
		vi.spyOn(Notification, "GetNextNotifications").mockResolvedValueOnce([timer]).mockResolvedValue([]);
		vi.spyOn(NotificationRepository, "MarkAsNotified").mockResolvedValue([1]);
		const remove = vi.spyOn(NotificationRepository, "DeleteById").mockResolvedValue(1);

		await Notification.SendTimedNotification();
		await Notification.SendTimedNotification();

		expect(endJob).toHaveBeenCalledOnce();
		expect(record).toHaveBeenCalledExactlyOnceWith("worker", expect.stringContaining("Motorista de Uber"), undefined, NotificationType.Job);
		expect(endJob.mock.invocationCallOrder[0]).toBeLessThan(record.mock.invocationCallOrder[0]);
		expect(remove).toHaveBeenCalledExactlyOnceWith(41);
	});

	it("does not capture an inapplicable job or gang timer", async () => {
		const user = new User("worker", Language.English);
		vi.spyOn(User.prototype, "GetInfo").mockResolvedValue(user);
		vi.spyOn(Notification, "GetNextNotifications").mockResolvedValue([
			Object.assign(new Notification(), { Id: 42, UserId: user.Id, Type: NotificationType.Job }),
			Object.assign(new Notification(), { Id: 43, UserId: user.Id, Type: NotificationType.Gang }),
		]);
		vi.spyOn(NotificationRepository, "MarkAsNotified").mockResolvedValue([2]);
		const remove = vi.spyOn(NotificationRepository, "DeleteById").mockResolvedValue(1);

		await Notification.SendTimedNotification();

		expect(record).not.toHaveBeenCalled();
		expect(remove).toHaveBeenCalledTimes(2);
	});

	it.each([
		["InvestmentYield", NotificationType.InvestmentYield],
		["InvestmentExpired", NotificationType.InvestmentExpired],
	] as const)("preserves the type of an immediate %s notification", async (method, type) => {
		record.mockResolvedValue(undefined);
		push.mockResolvedValue(undefined);
		send.mockResolvedValue(undefined);
		const user = new User("investor", Language.English);
		await Notification[method](user, "House", "Casa", 100);
		expect(record).toHaveBeenCalledExactlyOnceWith("investor", expect.stringContaining("Casa"), undefined, type);
	});

	it.each([
		[3, NotificationType.Robbery],
		[9, NotificationType.BeatUp],
		[10, NotificationType.Casino],
		[11, NotificationType.Gang],
	])("delivers legacy timer type %s under its broader category and removes the timer", async (storedType, type) => {
		const user = new User("player", Language.English);
		user.GangId = 1;
		vi.spyOn(User.prototype, "GetInfo").mockResolvedValue(user);
		const timer = Object.assign(new Notification(), { Id: 41, UserId: user.Id, Type: storedType });
		vi.spyOn(Notification, "GetNextNotifications").mockResolvedValue([timer]);
		vi.spyOn(NotificationRepository, "MarkAsNotified").mockResolvedValue([1]);
		const remove = vi.spyOn(NotificationRepository, "DeleteById").mockResolvedValue(1);

		await Notification.SendTimedNotification();

		expect(record).toHaveBeenCalledExactlyOnceWith(user.Id, expect.any(String), undefined, type);
		expect(remove).toHaveBeenCalledExactlyOnceWith(timer.Id);
	});
});
