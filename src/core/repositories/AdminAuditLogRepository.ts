import { AdminAuditLogs } from "#core/database/AdminAuditLogs";
import { sequelize } from "#core/database/Database";
import type { AdminAuditActionId, AdminAuditSettingId } from "#core/types/AdminAuditLog";
import { Transaction } from "sequelize";

export class AdminAuditLogRepository {
	static async Create(values: AdminAuditLogCreateValues, transaction?: Transaction): Promise<void> {
		await AdminAuditLogs.create(values, { transaction });
	}

	static async RunWithRecord<T>(
		values: AdminAuditLogCreateValues,
		operation: (transaction: Transaction) => Promise<T>,
		shouldRecord: (result: T) => boolean,
	): Promise<T> {
		return await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async transaction => {
			const result = await operation(transaction);
			if (shouldRecord(result)) await this.Create(values, transaction);
			return result;
		});
	}

	static async FindPage(limit: number, offset: number, actionId?: AdminAuditActionId) {
		return await AdminAuditLogs.findAndCountAll({
			where: actionId === undefined ? undefined : { actionId },
			order: [["createdAt", "DESC"], ["id", "DESC"]],
			limit,
			offset,
		});
	}
}

export interface AdminAuditLogCreateValues {
		adminId: string;
		adminIpAddress: string | null;
		adminDeviceType: string | null;
		adminOperatingSystem: string | null;
		adminBrowser: string | null;
		actionId: AdminAuditActionId;
		targetUserId: string | null;
		targetSettingId: AdminAuditSettingId | null;
		targetGangId: number | null;
		previousValue: string;
		newValue: string;
		createdAt: Date;
}
