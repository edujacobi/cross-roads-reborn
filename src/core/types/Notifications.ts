export enum NotificationType {
	Other = 0,
	Daily = 1,
	Job,
	Robbery,
	Free,
	Hospital,
	AlmsGive,
	AlmsReceive,
	Scavenge,
	BeatUp,
	Casino,
	Gang,
	InvestmentYield,
	InvestmentExpired,
	Vote,
}

export function isNotificationType(value: unknown): value is NotificationType {
	return typeof value === "number" && Number.isInteger(value) && NotificationType[value] !== undefined;
}
