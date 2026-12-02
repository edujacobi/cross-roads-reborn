import { type CreationOptional, type InferAttributes, type InferCreationAttributes, Model } from "sequelize";
import { NotificationType } from "#core/types/Notifications";
export declare class NotificationHistories extends Model<InferAttributes<NotificationHistories>, InferCreationAttributes<NotificationHistories>> {
    id: CreationOptional<number>;
    userId: string;
    body: string;
    type: CreationOptional<NotificationType>;
    sourceEventKey: string | null;
    createdAt: Date;
    readAt: CreationOptional<Date | null>;
}
