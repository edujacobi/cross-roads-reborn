import { NotificationHistories } from "#core/database/NotificationHistories";
import { Op, UniqueConstraintError } from "sequelize";
import { actionTransaction } from "./TimedActionRepository";
import { NotificationType } from "#core/types/Notifications";

export class NotificationHistoryRepository {
	static async Create(userId: string, body: string, createdAt: Date, sourceEventKey?: string, type: NotificationType = NotificationType.Other): Promise<boolean> {
		try {
			await NotificationHistories.create(
				{ userId, body, type, createdAt, sourceEventKey: sourceEventKey ?? null },
				{ transaction: actionTransaction.getStore() },
			);
			return true;
		}
		catch (error) {
			if (sourceEventKey && error instanceof UniqueConstraintError) return false;
			throw error;
		}
	}

	static async FindPendingGangInvites(userId: string, since: Date) {
		return await NotificationHistories.findAll({
			where: {
				userId,
				type: NotificationType.Gang,
				sourceEventKey: { [Op.like]: "gang-invite:%" },
				createdAt: { [Op.gt]: since },
			},
			order: [["createdAt", "ASC"], ["id", "ASC"]],
		});
	}

	static async ResolveGangInvite(
		userId: string,
		idOrEventKey: number | string,
		since: Date,
		resolvedAt: Date,
	) {
		if (typeof idOrEventKey === "string" && !idOrEventKey.startsWith("gang-invite:")) return null;
		const where = {
			userId,
			type: NotificationType.Gang,
			createdAt: { [Op.gt]: since },
			sourceEventKey: typeof idOrEventKey === "number" ? { [Op.like]: "gang-invite:%" } : idOrEventKey,
			...(typeof idOrEventKey === "number" ? { id: idOrEventKey } : {}),
		};
		const invite = await NotificationHistories.findOne({ where });
		if (!invite?.sourceEventKey) return null;

		const [updated] = await NotificationHistories.update(
			{
				sourceEventKey: invite.sourceEventKey.replace(/^gang-invite:/, "gang-invite-resolved:"),
				readAt: resolvedAt,
			},
			{ where: { ...where, id: invite.id, sourceEventKey: invite.sourceEventKey } },
		);
		return updated > 0 ? invite : null;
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
