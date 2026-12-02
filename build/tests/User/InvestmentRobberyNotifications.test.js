"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const Gang_1 = require("#core/models/Gang");
const InvestmentRobbery_1 = require("#core/models/InvestmentRobbery");
const Language_1 = require("#core/models/Language");
const Notification_1 = require("#core/models/Notification");
const Prison_1 = require("#core/models/Prison");
const User_1 = require("#core/models/User");
const RobHistoryRepository_1 = require("#core/repositories/RobHistoryRepository");
const UserInvestmentRepository_1 = require("#core/repositories/UserInvestmentRepository");
const Investments_1 = require("#core/types/Investments");
(0, vitest_1.beforeEach)(() => {
    vitest_1.vi.spyOn(Notification_1.Notification, "Free").mockResolvedValue(undefined);
    vitest_1.vi.spyOn(Notification_1.Notification, "Hospital").mockResolvedValue(undefined);
    vitest_1.vi.spyOn(Prison_1.Prison, "Arrest").mockImplementation(async (user) => {
        user.Prison.Time = new Date(Date.now() + 60_000);
    });
    vitest_1.vi.spyOn(UserInvestmentRepository_1.UserInvestmentRepository, "DecrementYield").mockResolvedValue(undefined);
    vitest_1.vi.spyOn(UserInvestmentRepository_1.UserInvestmentRepository, "UpdateByUserId").mockResolvedValue(undefined);
    vitest_1.vi.spyOn(RobHistoryRepository_1.RobHistoryRepository, "CreateInvestmentHistory").mockResolvedValue(undefined);
});
(0, vitest_1.afterEach)(() => vitest_1.vi.restoreAllMocks());
function createRobbery(attack) {
    const gang = new Gang_1.Gang();
    gang.Name = "Gang";
    vitest_1.vi.spyOn(gang, "Update").mockResolvedValue(true);
    vitest_1.vi.spyOn(gang, "AddExperience").mockResolvedValue(false);
    const initializer = new User_1.User("leader", Language_1.Language.English);
    const target = new User_1.User("target", Language_1.Language.English);
    target.Nickname = "Target";
    vitest_1.vi.spyOn(target, "Update").mockResolvedValue(true);
    const participant = new User_1.User("participant", Language_1.Language.English);
    participant.Nickname = "Participant";
    participant.Attributes.Attack = attack;
    vitest_1.vi.spyOn(participant, "Update").mockResolvedValue(true);
    const investment = Object.values(Investments_1.InvestmentList)[0];
    const robbery = new InvestmentRobbery_1.InvestmentRobbery(gang, initializer, target);
    robbery.InvestmentBase = investment;
    robbery.InvestmentData = {
        userId: target.Id,
        investmentId: investment.Id,
        accumulatedYield: 1_000,
        henchmanEndsAt: null,
        henchmanHospitalized: false,
    };
    robbery.Participants.set(participant.Id, participant);
    return { robbery, participant, target };
}
(0, vitest_1.describe)("investment robbery notifications", () => {
    (0, vitest_1.it)("schedules prison release after a failed robbery", async () => {
        vitest_1.vi.spyOn(Math, "random").mockReturnValue(0.99);
        const { robbery, participant } = createRobbery(0);
        await robbery.CalculateAndApplyOutcome(false);
        (0, vitest_1.expect)(Notification_1.Notification.Free).toHaveBeenCalledWith(participant);
        (0, vitest_1.expect)(Notification_1.Notification.Hospital).not.toHaveBeenCalled();
    });
    (0, vitest_1.it)("schedules release and hospital notices when failed attackers are hospitalized", async () => {
        vitest_1.vi.spyOn(Math, "random").mockReturnValue(0.99);
        const { robbery, participant } = createRobbery(0);
        await robbery.CalculateAndApplyOutcome(true);
        (0, vitest_1.expect)(Notification_1.Notification.Free).toHaveBeenCalledWith(participant);
        (0, vitest_1.expect)(Notification_1.Notification.Hospital).toHaveBeenCalledWith(participant);
    });
    (0, vitest_1.it)("schedules a hospital notice for a defender injured by a successful robbery", async () => {
        vitest_1.vi.spyOn(Math, "random").mockReturnValue(0);
        const { robbery, target } = createRobbery(100);
        await robbery.CalculateAndApplyOutcome(true);
        (0, vitest_1.expect)(Notification_1.Notification.Hospital).toHaveBeenCalledWith(target);
        (0, vitest_1.expect)(Notification_1.Notification.Free).not.toHaveBeenCalled();
    });
});
//# sourceMappingURL=InvestmentRobberyNotifications.test.js.map