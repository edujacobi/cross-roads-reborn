"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminAuditLogRepository = void 0;
const AdminAuditLogs_1 = require("#core/database/AdminAuditLogs");
const Database_1 = require("#core/database/Database");
const sequelize_1 = require("sequelize");
class AdminAuditLogRepository {
    static async Create(values, transaction) {
        await AdminAuditLogs_1.AdminAuditLogs.create(values, { transaction });
    }
    static async RunWithRecord(values, operation, shouldRecord) {
        return await Database_1.sequelize.transaction({ type: sequelize_1.Transaction.TYPES.IMMEDIATE }, async (transaction) => {
            const result = await operation(transaction);
            if (shouldRecord(result))
                await this.Create(values, transaction);
            return result;
        });
    }
    static async FindPage(limit, offset, actionId) {
        return await AdminAuditLogs_1.AdminAuditLogs.findAndCountAll({
            where: actionId === undefined ? undefined : { actionId },
            order: [["createdAt", "DESC"], ["id", "DESC"]],
            limit,
            offset,
        });
    }
}
exports.AdminAuditLogRepository = AdminAuditLogRepository;
//# sourceMappingURL=AdminAuditLogRepository.js.map