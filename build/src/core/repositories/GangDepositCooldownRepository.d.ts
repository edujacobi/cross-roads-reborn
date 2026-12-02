export declare class GangDepositCooldownRepository {
    static FindLastDepositAt(userId: string): Promise<Date | null>;
    static RecordDeposit(userId: string, depositedAt: Date): Promise<void>;
}
