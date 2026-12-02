import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Gang } from "#core/models/Gang";
import { InvestmentRobbery } from "#core/models/InvestmentRobbery";
import { Language } from "#core/models/Language";
import { Notification } from "#core/models/Notification";
import { Prison } from "#core/models/Prison";
import { User } from "#core/models/User";
import type { UserInvestments } from "#core/database/UserInvestments";
import { RobHistoryRepository } from "#core/repositories/RobHistoryRepository";
import { UserInvestmentRepository } from "#core/repositories/UserInvestmentRepository";
import { InvestmentList } from "#core/types/Investments";

beforeEach(() => {
	vi.spyOn(Notification, "Free").mockResolvedValue(undefined);
	vi.spyOn(Notification, "Hospital").mockResolvedValue(undefined);
	vi.spyOn(Prison, "Arrest").mockImplementation(async user => {
		user.Prison.Time = new Date(Date.now() + 60_000);
	});
	vi.spyOn(UserInvestmentRepository, "DecrementYield").mockResolvedValue(undefined);
	vi.spyOn(UserInvestmentRepository, "UpdateByUserId").mockResolvedValue(undefined);
	vi.spyOn(RobHistoryRepository, "CreateInvestmentHistory").mockResolvedValue(undefined);
});

afterEach(() => vi.restoreAllMocks());

function createRobbery(attack: number) {
	const gang = new Gang();
	gang.Name = "Gang";
	vi.spyOn(gang, "Update").mockResolvedValue(true);
	vi.spyOn(gang, "AddExperience").mockResolvedValue(false);

	const initializer = new User("leader", Language.English);
	const target = new User("target", Language.English);
	target.Nickname = "Target";
	vi.spyOn(target, "Update").mockResolvedValue(true);

	const participant = new User("participant", Language.English);
	participant.Nickname = "Participant";
	participant.Attributes.Attack = attack;
	vi.spyOn(participant, "Update").mockResolvedValue(true);

	const investment = Object.values(InvestmentList)[0];
	const robbery = new InvestmentRobbery(gang, initializer, target);
	robbery.InvestmentBase = investment;
	robbery.InvestmentData = {
		userId: target.Id,
		investmentId: investment.Id,
		accumulatedYield: 1_000,
		henchmanEndsAt: null,
		henchmanHospitalized: false,
	} as UserInvestments;
	robbery.Participants.set(participant.Id, participant);

	return { robbery, participant, target };
}

describe("investment robbery notifications", () => {
	it("schedules prison release after a failed robbery", async () => {
		vi.spyOn(Math, "random").mockReturnValue(0.99);
		const { robbery, participant } = createRobbery(0);

		await robbery.CalculateAndApplyOutcome(false);

		expect(Notification.Free).toHaveBeenCalledWith(participant);
		expect(Notification.Hospital).not.toHaveBeenCalled();
	});

	it("schedules release and hospital notices when failed attackers are hospitalized", async () => {
		vi.spyOn(Math, "random").mockReturnValue(0.99);
		const { robbery, participant } = createRobbery(0);

		await robbery.CalculateAndApplyOutcome(true);

		expect(Notification.Free).toHaveBeenCalledWith(participant);
		expect(Notification.Hospital).toHaveBeenCalledWith(participant);
	});

	it("schedules a hospital notice for a defender injured by a successful robbery", async () => {
		vi.spyOn(Math, "random").mockReturnValue(0);
		const { robbery, target } = createRobbery(100);

		await robbery.CalculateAndApplyOutcome(true);

		expect(Notification.Hospital).toHaveBeenCalledWith(target);
		expect(Notification.Free).not.toHaveBeenCalled();
	});
});
