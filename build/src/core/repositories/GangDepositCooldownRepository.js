"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GangDepositCooldownRepository = void 0;
const GangDepositCooldowns_1 = require("#core/database/GangDepositCooldowns");
class GangDepositCooldownRepository {
    static async FindLastDepositAt(userId) {
        const cooldown = await GangDepositCooldowns_1.GangDepositCooldowns.findByPk(userId, {
            attributes: ["lastDepositAt"],
        });
        return cooldown?.lastDepositAt ?? null;
    }
    static async RecordDeposit(userId, depositedAt) {
        await GangDepositCooldowns_1.GangDepositCooldowns.upsert({
            userId,
            lastDepositAt: depositedAt,
        });
    }
}
exports.GangDepositCooldownRepository = GangDepositCooldownRepository;
//# sourceMappingURL=GangDepositCooldownRepository.js.map