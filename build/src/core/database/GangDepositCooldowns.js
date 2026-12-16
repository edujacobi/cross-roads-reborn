"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GangDepositCooldowns = void 0;
const sequelize_1 = require("sequelize");
const Database_1 = require("./Database");
const Users_1 = require("./Users");
class GangDepositCooldowns extends sequelize_1.Model {
}
exports.GangDepositCooldowns = GangDepositCooldowns;
GangDepositCooldowns.init({
    userId: {
        type: new sequelize_1.DataTypes.STRING(18),
        primaryKey: true,
        allowNull: false,
        references: {
            model: Users_1.Users,
            key: "id",
        },
        onDelete: "CASCADE",
    },
    lastDepositAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
        defaultValue: sequelize_1.DataTypes.NOW,
    },
}, {
    sequelize: Database_1.sequelize,
    tableName: "gang_deposit_cooldowns",
    timestamps: false,
});
exports.default = GangDepositCooldowns;
//# sourceMappingURL=GangDepositCooldowns.js.map