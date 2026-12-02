"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationHistoryRepository = void 0;
const NotificationHistories_1 = require("#core/database/NotificationHistories");
const sequelize_1 = require("sequelize");
const TimedActionRepository_1 = require("./TimedActionRepository");
const Notifications_1 = require("#core/types/Notifications");
class NotificationHistoryRepository {
    static async Create(userId, body, createdAt, sourceEventKey, type = Notifications_1.NotificationType.Other) {
        try {
            await NotificationHistories_1.NotificationHistories.create({ userId, body, type, createdAt, sourceEventKey: sourceEventKey ?? null }, { transaction: TimedActionRepository_1.actionTransaction.getStore() });
            return true;
        }
        catch (error) {
            if (sourceEventKey && error instanceof sequelize_1.UniqueConstraintError)
                return false;
            throw error;
        }
    }
    static async FindPendingGangInvites(userId, since) {
        return await NotificationHistories_1.NotificationHistories.findAll({
            where: {
                userId,
                type: Notifications_1.NotificationType.Gang,
                sourceEventKey: { [sequelize_1.Op.like]: "gang-invite:%" },
                createdAt: { [sequelize_1.Op.gt]: since },
            },
            order: [["createdAt", "ASC"], ["id", "ASC"]],
        });
    }
    static async ResolveGangInvite(userId, idOrEventKey, since, resolvedAt) {
        if (typeof idOrEventKey === "string" && !idOrEventKey.startsWith("gang-invite:"))
            return null;
        const where = {
            userId,
            type: Notifications_1.NotificationType.Gang,
            createdAt: { [sequelize_1.Op.gt]: since },
            sourceEventKey: typeof idOrEventKey === "number" ? { [sequelize_1.Op.like]: "gang-invite:%" } : idOrEventKey,
            ...(typeof idOrEventKey === "number" ? { id: idOrEventKey } : {}),
        };
        const invite = await NotificationHistories_1.NotificationHistories.findOne({ where });
        if (!invite?.sourceEventKey)
            return null;
        const [updated] = await NotificationHistories_1.NotificationHistories.update({
            sourceEventKey: invite.sourceEventKey.replace(/^gang-invite:/, "gang-invite-resolved:"),
            readAt: resolvedAt,
        }, { where: { ...where, id: invite.id, sourceEventKey: invite.sourceEventKey } });
        return updated > 0 ? invite : null;
    }
    static async FindPage(userId, since, limit, offset, type) {
        return await NotificationHistories_1.NotificationHistories.findAndCountAll({
            where: { userId, createdAt: { [sequelize_1.Op.gte]: since }, ...(type !== undefined ? { type } : {}) },
            order: [["createdAt", "DESC"], ["id", "DESC"]],
            limit,
            offset,
        });
    }
    static async CountUnread(userId, since) {
        return await NotificationHistories_1.NotificationHistories.count({
            where: { userId, createdAt: { [sequelize_1.Op.gte]: since }, readAt: null },
        });
    }
    static async MarkRead(userId, id, since, readAt) {
        const where = { id, userId, createdAt: { [sequelize_1.Op.gte]: since } };
        const [changed] = await NotificationHistories_1.NotificationHistories.update({ readAt }, { where: { ...where, readAt: null } });
        return changed > 0 || await NotificationHistories_1.NotificationHistories.count({ where }) > 0;
    }
    static async MarkAllRead(userId, since, readAt) {
        const lastId = await NotificationHistories_1.NotificationHistories.max("id", {
            where: { userId, createdAt: { [sequelize_1.Op.gte]: since } },
        });
        if (!lastId)
            return;
        await NotificationHistories_1.NotificationHistories.update({ readAt }, {
            where: {
                userId,
                id: { [sequelize_1.Op.lte]: lastId },
                createdAt: { [sequelize_1.Op.gte]: since, [sequelize_1.Op.lte]: readAt },
                readAt: null,
            },
        });
    }
    static async DeleteExpired(before) {
        await NotificationHistories_1.NotificationHistories.destroy({ where: { createdAt: { [sequelize_1.Op.lt]: before } } });
    }
}
exports.NotificationHistoryRepository = NotificationHistoryRepository;
//# sourceMappingURL=NotificationHistoryRepository.js.map