import { type CreationOptional, type ForeignKey, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { Users } from "./Users";
export declare class GangDepositCooldowns extends Model<InferAttributes<GangDepositCooldowns>, InferCreationAttributes<GangDepositCooldowns>> {
    userId: ForeignKey<Users["id"]>;
    lastDepositAt: CreationOptional<Date>;
}
export default GangDepositCooldowns;
