import { AdminAuditLogs } from "#core/database/AdminAuditLogs";
import type { AdminAuditActionId, AdminAuditSettingId } from "#core/types/AdminAuditLog";
import { Transaction } from "sequelize";
export declare class AdminAuditLogRepository {
    static Create(values: AdminAuditLogCreateValues, transaction?: Transaction): Promise<void>;
    static RunWithRecord<T>(values: AdminAuditLogCreateValues, operation: (transaction: Transaction) => Promise<T>, shouldRecord: (result: T) => boolean): Promise<T>;
    static FindPage(limit: number, offset: number, actionId?: AdminAuditActionId): Promise<{
        rows: AdminAuditLogs[];
        count: number;
    }>;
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
