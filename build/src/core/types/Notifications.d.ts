export declare enum NotificationType {
    Other = 0,
    Daily = 1,
    Job = 2,
    Robbery = 3,
    Free = 4,
    Hospital = 5,
    AlmsGive = 6,
    AlmsReceive = 7,
    Scavenge = 8,
    BeatUp = 9,
    Casino = 10,
    Gang = 11,
    InvestmentYield = 12,
    InvestmentExpired = 13,
    Vote = 14
}
export declare function isNotificationType(value: unknown): value is NotificationType;
