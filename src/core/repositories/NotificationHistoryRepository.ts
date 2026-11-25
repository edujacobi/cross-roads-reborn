import { NotificationHistories } from "#core/database/NotificationHistories";
import { Op, UniqueConstraintError } from "sequelize";
import { actionTransaction } from "./TimedActionRepository";
import { NotificationType } from "#core/types/Notifications";

export class NotificationHistoryRepository {
	static async Create(userId: string, body: string, createdAt: Date, sourceEventKey?: string, type: NotificationType = NotificationType.Other): Promise<void> {
		try {
			await NotificationHistories.create(
				{ userId, body, type, createdAt, sourceEventKey: sourceEventKey ?? null },
				{ transaction: actionTransaction.getStore() },
			);
		}
		catch (error) {
			if (!(sourceEventKey && error instanceof UniqueConstraintError)) throw error;
		}
	}

	static async FindPage(userId: string, since: Date, limit: number, offset: number, type?: NotificationType) {
		return await NotificationHistories.findAndCountAll({
			where: { userId, createdAt: { [Op.gte]: since }, ...(type !== undefined ? { type } : {}) },
			order: [["createdAt", "DESC"], ["id", "DESC"]],
			limit,
			offset,
		});
	}

	static async CountUnread(userId: string, since: Date): Promise<number> {
		return await NotificationHistories.count({
			where: { userId, createdAt: { [Op.gte]: since }, readAt: null },
		});
	}

	static async MarkRead(userId: string, id: number, since: Date, readAt: Date): Promise<boolean> {
		const where = { id, userId, createdAt: { [Op.gte]: since } };
		const [changed] = await NotificationHistories.update(
			{ readAt },
			{ where: { ...where, readAt: null } },
		);
		return changed > 0 || await NotificationHistories.count({ where }) > 0;
	}

	static async MarkAllRead(userId: string, since: Date, readAt: Date): Promise<void> {
		const lastId = await NotificationHistories.max<number | null, NotificationHistories>("id", {
			where: { userId, createdAt: { [Op.gte]: since } },
		});
		if (!lastId) return;
		await NotificationHistories.update(
			{ readAt },
			{
				where: {
					userId,
					id: { [Op.lte]: lastId },
					createdAt: { [Op.gte]: since, [Op.lte]: readAt },
					readAt: null,
				},
			},
		);
	}

	static async DeleteExpired(before: Date): Promise<void> {
		await NotificationHistories.destroy({ where: { createdAt: { [Op.lt]: before } } });
	}
}
