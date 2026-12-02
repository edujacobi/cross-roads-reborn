import { GangDepositCooldowns } from "#core/database/GangDepositCooldowns";

export class GangDepositCooldownRepository {
	static async FindLastDepositAt(userId: string): Promise<Date | null> {
		const cooldown = await GangDepositCooldowns.findByPk(userId, {
			attributes: ["lastDepositAt"],
		});
		return cooldown?.lastDepositAt ?? null;
	}

	static async RecordDeposit(userId: string, depositedAt: Date): Promise<void> {
		await GangDepositCooldowns.upsert({
			userId,
			lastDepositAt: depositedAt,
		});
	}
}
