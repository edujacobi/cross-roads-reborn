"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const Gang_1 = require("#core/models/Gang");
const GangMemberRepository_1 = require("#core/repositories/GangMemberRepository");
const GangRoleRepository_1 = require("#core/repositories/GangRoleRepository");
const GangDepositCooldownRepository_1 = require("#core/repositories/GangDepositCooldownRepository");
const GangJoinRequestsRepository_1 = require("#core/repositories/GangJoinRequestsRepository");
const GangRepository_1 = require("#core/repositories/GangRepository");
const GangJoinRequests_1 = require("#core/database/GangJoinRequests");
const User_1 = require("#core/models/User");
const Notification_1 = require("#core/models/Notification");
const WebPush_1 = require("#core/models/WebPush");
const NotificationHistory_1 = require("#core/models/NotificationHistory");
const Language_1 = require("#core/models/Language");
const Notifications_1 = require("#core/types/Notifications");
const GangBases_1 = require("#core/types/GangBases");
const GangRecruitment_1 = require("#core/types/GangRecruitment");
// Mock the database models used by Gang
vitest_1.vi.mock("#core/database/GangMembers", () => ({
    GangMembers: {
        findAll: vitest_1.vi.fn(() => Promise.resolve([
            { userId: "user_leader", roleId: 1, depositTime: new Date(), depositAmount: 100 },
            { userId: "user_high_permission", roleId: 2, depositTime: new Date(), depositAmount: 200 },
            { userId: "user_mid_permission", roleId: 3, depositTime: new Date(), depositAmount: 300 },
        ])),
        create: vitest_1.vi.fn((values) => Promise.resolve(values)),
    },
}));
vitest_1.vi.mock("#core/database/Users", () => ({
    Users: {
        findByPk: vitest_1.vi.fn((id) => {
            if (id === "user_leader") {
                return Promise.resolve({ id: "user_leader", nickname: "LeaderUser" });
            }
            if (id === "user_high_permission") {
                return Promise.resolve({ id: "user_high_permission", nickname: "HighPermUser" });
            }
            if (id === "user_mid_permission") {
                return Promise.resolve({ id: "user_mid_permission", nickname: "MidPermUser" });
            }
            return Promise.resolve(null);
        }),
    },
}));
vitest_1.vi.mock("#core/database/GangRoles", () => ({
    GangRoles: {
        findByPk: vitest_1.vi.fn((roleId) => {
            if (roleId === 1) {
                // Leader with 0 permissions (for test purposes to verify Leader is still first)
                return Promise.resolve({
                    id: 1,
                    name: "Leader",
                    canInvite: false,
                    canKick: false,
                    canPromote: false,
                    canEditGang: false,
                });
            }
            if (roleId === 2) {
                // Member with 4 permissions
                return Promise.resolve({
                    id: 2,
                    name: "Co-Leader",
                    canInvite: true,
                    canKick: true,
                    canPromote: true,
                    canEditGang: true,
                });
            }
            if (roleId === 3) {
                // Member with 2 permissions
                return Promise.resolve({
                    id: 3,
                    name: "Officer",
                    canInvite: true,
                    canKick: true,
                    canPromote: false,
                    canEditGang: false,
                });
            }
            return Promise.resolve(null);
        }),
    },
}));
vitest_1.vi.mock("#core/database/Gangs", () => ({
    Gangs: {},
}));
(0, vitest_1.describe)("Gang Model - Member Sorting", () => {
    (0, vitest_1.it)("should sort the Leader first, then others by permission count descending", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.LeaderId = "user_leader";
        await gang.LoadMembers();
        (0, vitest_1.expect)(gang.Members.length).toBe(3);
        // The leader should be first, even though they have 0 permissions compared to others
        (0, vitest_1.expect)(gang.Members[0].UserId).toBe("user_leader");
        (0, vitest_1.expect)(gang.Members[0].PermissionCount).toBe(0);
        // The second should be HighPermUser (4 permissions)
        (0, vitest_1.expect)(gang.Members[1].UserId).toBe("user_high_permission");
        (0, vitest_1.expect)(gang.Members[1].PermissionCount).toBe(4);
        // The third should be MidPermUser (2 permissions)
        (0, vitest_1.expect)(gang.Members[2].UserId).toBe("user_mid_permission");
        (0, vitest_1.expect)(gang.Members[2].PermissionCount).toBe(2);
    });
});
(0, vitest_1.describe)("Gang Model - Joining", () => {
    (0, vitest_1.it)("rejects an application when another pending request wins the database race", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.LeaderId = "leader";
        gang.RecruitmentType = GangRecruitment_1.GangRecruitmentType.Approval;
        const applicant = new User_1.User("applicant");
        applicant.Money = gang.GetJoinCost();
        vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "FindActiveByUser").mockResolvedValue(null);
        vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "CreateRequest").mockResolvedValue(null);
        const send = vitest_1.vi.spyOn(WebPush_1.WebPush, "Send").mockResolvedValue();
        try {
            await (0, vitest_1.expect)(gang.ApplyToGang(applicant)).resolves.toEqual({
                success: false,
                reason: "alreadyHasPendingRequest",
            });
            (0, vitest_1.expect)(send).not.toHaveBeenCalled();
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("rejects an application when the applicant cannot afford the join cost", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.Level = 2;
        gang.RecruitmentType = GangRecruitment_1.GangRecruitmentType.Approval;
        const applicant = new User_1.User("applicant");
        applicant.Money = gang.GetJoinCost() - 1;
        vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        const createRequest = vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "CreateRequest");
        try {
            await (0, vitest_1.expect)(gang.ApplyToGang(applicant)).resolves.toEqual({ success: false, reason: "notEnoughMoney" });
            (0, vitest_1.expect)(createRequest).not.toHaveBeenCalled();
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("does not resolve a request another action already changed", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.LeaderId = "leader";
        const request = GangJoinRequests_1.GangJoinRequests.build({
            id: 1,
            gangId: gang.Id,
            userId: "applicant",
            status: GangRecruitment_1.GangJoinRequestStatus.Pending,
        });
        vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "FindById").mockResolvedValue(request);
        const updateStatus = vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "UpdateStatusIfCurrent").mockResolvedValue(false);
        const send = vitest_1.vi.spyOn(WebPush_1.WebPush, "Send").mockResolvedValue();
        try {
            await (0, vitest_1.expect)(gang.ResolveJoinRequest(new User_1.User("leader"), 1, false)).resolves.toEqual({
                success: false,
                reason: "requestNotFound",
            });
            (0, vitest_1.expect)(updateStatus).toHaveBeenCalledWith(1, GangRecruitment_1.GangJoinRequestStatus.Pending, GangRecruitment_1.GangJoinRequestStatus.Rejected);
            (0, vitest_1.expect)(send).not.toHaveBeenCalled();
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("does not treat request ID zero as a request to cancel every pending request", async () => {
        const findRequest = vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "FindById").mockResolvedValue(null);
        const cancelAll = vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "CancelUserPendingRequests").mockResolvedValue(0);
        try {
            await (0, vitest_1.expect)(Gang_1.Gang.CancelJoinRequest("applicant", 0)).resolves.toEqual({
                success: false,
                reason: "requestNotFound",
            });
            (0, vitest_1.expect)(findRequest).toHaveBeenCalledWith(0);
            (0, vitest_1.expect)(cancelAll).not.toHaveBeenCalled();
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("notifies the leader and members with invite permission about an application", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.Name = "Gang";
        gang.LeaderId = "leader";
        gang.RecruitmentType = GangRecruitment_1.GangRecruitmentType.Approval;
        gang.Roles = [
            { Id: 1, Name: "Recruiter", Permissions: [Gang_1.GangPermission.Invite] },
            { Id: 2, Name: "Member", Permissions: [] },
        ];
        gang.Members = [
            { UserId: "leader", RoleId: 1 },
            { UserId: "recruiter", RoleId: 1 },
            { UserId: "member", RoleId: 2 },
            { UserId: "unknown-role", RoleId: 3 },
        ].map(member => ({
            ...member,
            Nickname: member.UserId,
            PermissionCount: 0,
            RoleName: "",
            Deposit: { Time: new Date(), Amount: 0 },
        }));
        const applicant = new User_1.User("applicant");
        applicant.Nickname = "Applicant";
        applicant.Money = gang.GetJoinCost();
        vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "FindActiveByUser").mockResolvedValue(null);
        vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "CreateRequest").mockResolvedValue(GangJoinRequests_1.GangJoinRequests.build({ id: 12, gangId: 1, userId: applicant.Id, status: GangRecruitment_1.GangJoinRequestStatus.Pending }));
        const record = vitest_1.vi.spyOn(NotificationHistory_1.NotificationHistory, "Record").mockResolvedValue(true);
        const send = vitest_1.vi.spyOn(WebPush_1.WebPush, "Send").mockResolvedValue();
        try {
            await (0, vitest_1.expect)(gang.ApplyToGang(applicant)).resolves.toEqual({ success: true });
            (0, vitest_1.expect)(send).toHaveBeenCalledTimes(2);
            (0, vitest_1.expect)(send).toHaveBeenCalledWith("leader", vitest_1.expect.any(String));
            (0, vitest_1.expect)(send).toHaveBeenCalledWith("recruiter", vitest_1.expect.any(String));
            (0, vitest_1.expect)(record).toHaveBeenCalledTimes(2);
            (0, vitest_1.expect)(record).toHaveBeenCalledWith("leader", "Applicant solicitou entrar para a gangue Gang!", "gang-join-request:12:submitted", Notifications_1.NotificationType.Gang);
            (0, vitest_1.expect)(record.mock.invocationCallOrder[0]).toBeLessThan(send.mock.invocationCallOrder[0]);
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("charges the base join cost multiplied by gang level", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.Level = 4;
        gang.Roles = [{ Id: 2, Name: "Member", Permissions: [] }];
        const user = new User_1.User("new-member");
        user.Money = Gang_1.Gang.JOIN_COST * gang.Level;
        const findMembership = vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        const updateGang = vitest_1.vi.spyOn(gang, "Update").mockResolvedValue(true);
        const updateUser = vitest_1.vi.spyOn(user, "Update").mockResolvedValue(true);
        const loadMembers = vitest_1.vi.spyOn(gang, "LoadMembers").mockResolvedValue();
        const cancelRequests = vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "CancelUserPendingRequests").mockResolvedValue(0);
        const lastDeposit = vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "FindLastDepositAt").mockResolvedValue(null);
        const recordDeposit = vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "RecordDeposit").mockResolvedValue();
        try {
            await (0, vitest_1.expect)(gang.AcceptInvite(user)).resolves.toBe(true);
            (0, vitest_1.expect)(user.Money).toBe(0);
            (0, vitest_1.expect)(gang.Money).toBe(Gang_1.Gang.JOIN_COST * gang.Level);
            (0, vitest_1.expect)(updateUser).toHaveBeenCalledExactlyOnceWith({ money: 0 });
            (0, vitest_1.expect)(updateGang).toHaveBeenCalledExactlyOnceWith();
            (0, vitest_1.expect)(cancelRequests).toHaveBeenCalledExactlyOnceWith(user.Id);
            (0, vitest_1.expect)(lastDeposit).toHaveBeenCalledExactlyOnceWith(user.Id);
            (0, vitest_1.expect)(recordDeposit).toHaveBeenCalledExactlyOnceWith(user.Id, vitest_1.expect.any(Date));
        }
        finally {
            findMembership.mockRestore();
            updateGang.mockRestore();
            updateUser.mockRestore();
            loadMembers.mockRestore();
            cancelRequests.mockRestore();
            lastDeposit.mockRestore();
            recordDeposit.mockRestore();
        }
    });
    (0, vitest_1.it)("rejects joining any gang within 12 hours of a deposit", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.Roles = [{ Id: 2, Name: "Member", Permissions: [] }];
        const user = new User_1.User("recent-depositor");
        user.Money = Gang_1.Gang.JOIN_COST;
        const lastDepositAt = new Date(Date.now() - 11 * 60 * 60_000);
        const findMembership = vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        const findLastDeposit = vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "FindLastDepositAt").mockResolvedValue(lastDepositAt);
        const recordDeposit = vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "RecordDeposit");
        try {
            await (0, vitest_1.expect)(gang.AcceptInvite(user)).resolves.toBe(false);
            (0, vitest_1.expect)(user.Money).toBe(Gang_1.Gang.JOIN_COST);
            (0, vitest_1.expect)(findLastDeposit).toHaveBeenCalledWith(user.Id);
            (0, vitest_1.expect)(recordDeposit).not.toHaveBeenCalled();
        }
        finally {
            findMembership.mockRestore();
            findLastDeposit.mockRestore();
            recordDeposit.mockRestore();
        }
    });
    (0, vitest_1.it)("allows joining once the 12-hour deposit cooldown has elapsed", async () => {
        const gang = new Gang_1.Gang();
        const lastDepositAt = new Date(Date.now() - 13 * 60 * 60_000);
        vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "FindLastDepositAt").mockResolvedValue(lastDepositAt);
        try {
            await (0, vitest_1.expect)(gang.GetJoinCooldownEnd("user")).resolves.toBeNull();
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("does not charge a join if its cooldown timestamp cannot be saved", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.Roles = [{ Id: 2, Name: "Member", Permissions: [] }];
        const user = new User_1.User("new-member");
        user.Money = Gang_1.Gang.JOIN_COST;
        vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "FindLastDepositAt").mockResolvedValue(null);
        vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "RecordDeposit").mockRejectedValue(new Error("storage unavailable"));
        const createMember = vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "Create");
        const updateGang = vitest_1.vi.spyOn(gang, "Update");
        const updateUser = vitest_1.vi.spyOn(user, "Update");
        try {
            await (0, vitest_1.expect)(gang.AcceptInvite(user)).resolves.toBe(false);
            (0, vitest_1.expect)(user.Money).toBe(Gang_1.Gang.JOIN_COST);
            (0, vitest_1.expect)(gang.Money).toBe(0);
            (0, vitest_1.expect)(createMember).not.toHaveBeenCalled();
            (0, vitest_1.expect)(updateGang).not.toHaveBeenCalled();
            (0, vitest_1.expect)(updateUser).not.toHaveBeenCalled();
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("reports the deposit cooldown when joining through open recruitment", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.RecruitmentType = GangRecruitment_1.GangRecruitmentType.Open;
        const user = new User_1.User("recent-depositor");
        user.Money = Gang_1.Gang.JOIN_COST;
        vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "FindLastDepositAt").mockResolvedValue(new Date(Date.now() - 11 * 60 * 60_000));
        const acceptInvite = vitest_1.vi.spyOn(gang, "AcceptInvite");
        try {
            await (0, vitest_1.expect)(gang.JoinOpenGang(user)).resolves.toEqual({
                success: false,
                reason: "depositCooldown",
            });
            (0, vitest_1.expect)(acceptInvite).not.toHaveBeenCalled();
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("notifies existing members after a user joins through open recruitment", async () => {
        const gang = new Gang_1.Gang();
        gang.RecruitmentType = GangRecruitment_1.GangRecruitmentType.Open;
        const user = new User_1.User("new-member");
        user.Money = Gang_1.Gang.JOIN_COST;
        vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "FindLastDepositAt").mockResolvedValue(null);
        vitest_1.vi.spyOn(gang, "AcceptInvite").mockResolvedValue(true);
        const notifyMembers = vitest_1.vi.spyOn(gang, "NotifyMembersOfRecruitmentJoin").mockResolvedValue();
        try {
            await (0, vitest_1.expect)(gang.JoinOpenGang(user)).resolves.toEqual({ success: true });
            (0, vitest_1.expect)(notifyMembers).toHaveBeenCalledExactlyOnceWith(user);
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("notifies existing members after an approved request joins", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.LeaderId = "leader";
        const applicant = new User_1.User("applicant");
        applicant.Money = Gang_1.Gang.JOIN_COST;
        const request = GangJoinRequests_1.GangJoinRequests.build({
            id: 13,
            gangId: gang.Id,
            userId: applicant.Id,
            status: GangRecruitment_1.GangJoinRequestStatus.Pending,
        });
        vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "FindById").mockResolvedValue(request);
        vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        vitest_1.vi.spyOn(User_1.User.prototype, "GetSimpleInfo").mockResolvedValue(applicant);
        vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "FindLastDepositAt").mockResolvedValue(null);
        vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "UpdateStatusIfCurrent").mockResolvedValue(true);
        vitest_1.vi.spyOn(gang, "AcceptInvite").mockResolvedValue(true);
        const notifyMembers = vitest_1.vi.spyOn(gang, "NotifyMembersOfRecruitmentJoin").mockResolvedValue();
        vitest_1.vi.spyOn(NotificationHistory_1.NotificationHistory, "Record").mockResolvedValue(true);
        vitest_1.vi.spyOn(WebPush_1.WebPush, "Send").mockResolvedValue();
        try {
            await (0, vitest_1.expect)(gang.ResolveJoinRequest(new User_1.User("leader"), request.id, true)).resolves.toEqual({
                success: true,
            });
            (0, vitest_1.expect)(notifyMembers).toHaveBeenCalledExactlyOnceWith(applicant);
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("sends a recruitment join message localized to each existing member", async () => {
        const gang = new Gang_1.Gang();
        const user = new User_1.User("new-member");
        const existingMember = {
            UserId: "existing-member",
            Nickname: "Existing",
            PermissionCount: 0,
            RoleId: 1,
            RoleName: "Member",
            Deposit: { Time: new Date(), Amount: 0 },
        };
        const joiningMember = { ...existingMember, UserId: user.Id };
        gang.Members = [existingMember, joiningMember];
        const communicateMember = vitest_1.vi.spyOn(gang, "ComunicateMember").mockResolvedValue(undefined);
        const sendPush = vitest_1.vi.spyOn(WebPush_1.WebPush, "Send").mockResolvedValue();
        const formattedName = user.GetNameWithImage();
        try {
            await gang.NotifyMembersOfRecruitmentJoin(user);
            (0, vitest_1.expect)(communicateMember).toHaveBeenCalledExactlyOnceWith(existingMember, {
                [Language_1.Language.English]: `**${formattedName}** joined the gang through recruitment.`,
                [Language_1.Language.Portuguese]: `**${formattedName}** entrou para a gangue pelo recrutamento.`,
                [Language_1.Language.Spanish]: `**${formattedName}** se unió a la cuadrilla mediante el reclutamiento.`,
            });
            (0, vitest_1.expect)(sendPush).toHaveBeenCalledExactlyOnceWith(existingMember.UserId, `**${formattedName}** entrou para a gangue pelo recrutamento.`);
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("keeps an approval request pending when the applicant deposited recently", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.LeaderId = "leader";
        const applicant = new User_1.User("applicant");
        applicant.Money = Gang_1.Gang.JOIN_COST;
        const request = GangJoinRequests_1.GangJoinRequests.build({
            id: 12,
            gangId: gang.Id,
            userId: applicant.Id,
            status: GangRecruitment_1.GangJoinRequestStatus.Pending,
        });
        vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "FindById").mockResolvedValue(request);
        vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue(null);
        vitest_1.vi.spyOn(User_1.User.prototype, "GetSimpleInfo").mockResolvedValue(applicant);
        vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "FindLastDepositAt").mockResolvedValue(new Date(Date.now() - 11 * 60 * 60_000));
        const updateRequest = vitest_1.vi.spyOn(GangJoinRequestsRepository_1.GangJoinRequestsRepository, "UpdateStatusIfCurrent");
        try {
            await (0, vitest_1.expect)(gang.ResolveJoinRequest(new User_1.User("leader"), 12, true)).resolves.toEqual({
                success: false,
                reason: "depositCooldown",
            });
            (0, vitest_1.expect)(updateRequest).not.toHaveBeenCalled();
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("updates the global deposit timestamp when a member deposits", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        const user = new User_1.User("member");
        user.Money = 10_000;
        vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "FindByUserId").mockResolvedValue({
            gangId: gang.Id,
            depositAmount: 0,
        });
        const updateDeposit = vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "UpdateDeposit").mockResolvedValue();
        const recordDeposit = vitest_1.vi.spyOn(GangDepositCooldownRepository_1.GangDepositCooldownRepository, "RecordDeposit").mockResolvedValue();
        vitest_1.vi.spyOn(Notification_1.Notification, "GangDepositAgain").mockResolvedValue();
        vitest_1.vi.spyOn(user, "Update").mockResolvedValue(true);
        vitest_1.vi.spyOn(gang, "AddExperience").mockResolvedValue(true);
        try {
            await gang.Deposit(user, 1_000);
            (0, vitest_1.expect)(recordDeposit).toHaveBeenCalledExactlyOnceWith(user.Id, vitest_1.expect.any(Date));
            (0, vitest_1.expect)(updateDeposit).toHaveBeenCalledExactlyOnceWith(user.Id, gang.Id, 1_000, vitest_1.expect.any(Date));
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
});
(0, vitest_1.describe)("Gang Model - Member Capacity", () => {
    (0, vitest_1.it)("adds a member slot for gangs with a base", () => {
        const gang = new Gang_1.Gang();
        gang.Level = 10;
        (0, vitest_1.expect)(gang.GetMaxMembers()).toBe(19);
        gang.BaseId = GangBases_1.GangBaseId.Airport;
        (0, vitest_1.expect)(gang.GetMaxMembers()).toBe(20);
    });
});
(0, vitest_1.describe)("Gang Model - Recruitment Settings", () => {
    (0, vitest_1.it)("persists the recruitment type when editing a gang", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.RecruitmentType = GangRecruitment_1.GangRecruitmentType.Disabled;
        const updateGang = vitest_1.vi.spyOn(GangRepository_1.GangRepository, "Update").mockResolvedValue([1]);
        try {
            await (0, vitest_1.expect)(gang.Edit(null, null, null, null, null, GangRecruitment_1.GangRecruitmentType.Open)).resolves.toBe(true);
            (0, vitest_1.expect)(gang.RecruitmentType).toBe(GangRecruitment_1.GangRecruitmentType.Open);
            (0, vitest_1.expect)(updateGang).toHaveBeenCalledWith(gang.Id, vitest_1.expect.objectContaining({ recruitmentType: GangRecruitment_1.GangRecruitmentType.Open }));
        }
        finally {
            updateGang.mockRestore();
        }
    });
});
(0, vitest_1.describe)("Gang Model - Leadership Transfer", () => {
    const createGang = () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.LeaderId = "old-leader";
        gang.Roles = [
            { Id: 1, Name: "Leader", Permissions: [] },
            { Id: 2, Name: "Member", Permissions: [] },
        ];
        gang.Members = ["old-leader", "new-leader"].map((UserId, index) => ({
            UserId,
            Nickname: UserId,
            PermissionCount: index === 0 ? 5 : 0,
            RoleId: index === 0 ? 1 : 2,
            RoleName: index === 0 ? "Leader" : "Member",
            Deposit: { Time: new Date(), Amount: 0 },
        }));
        return gang;
    };
    (0, vitest_1.it)("assigns the default Member role to the old leader before promoting the target", async () => {
        const gang = createGang();
        const updateRole = vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "UpdateRole")
            .mockResolvedValueOnce(1)
            .mockResolvedValueOnce(1);
        vitest_1.vi.spyOn(gang, "Update").mockResolvedValue(true);
        vitest_1.vi.spyOn(gang, "LoadMembers").mockResolvedValue();
        vitest_1.vi.spyOn(gang, "ComunicateMember").mockResolvedValue(undefined);
        try {
            const result = await gang.TransferLeadership(new User_1.User("old-leader"), new User_1.User("new-leader"));
            (0, vitest_1.expect)(result).toBe(true);
            (0, vitest_1.expect)(updateRole).toHaveBeenNthCalledWith(1, "old-leader", 1, 2);
            (0, vitest_1.expect)(updateRole).toHaveBeenNthCalledWith(2, "new-leader", 1, 1);
            (0, vitest_1.expect)(gang.LeaderId).toBe("new-leader");
        }
        finally {
            vitest_1.vi.restoreAllMocks();
        }
    });
    (0, vitest_1.it)("does not promote the target when the old leader's membership was not updated", async () => {
        const gang = createGang();
        const updateRole = vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "UpdateRole")
            .mockResolvedValueOnce(0);
        try {
            const result = await gang.TransferLeadership(new User_1.User("old-leader"), new User_1.User("new-leader"));
            (0, vitest_1.expect)(result).toBe(false);
            (0, vitest_1.expect)(gang.LeaderId).toBe("old-leader");
            (0, vitest_1.expect)(updateRole).toHaveBeenCalledExactlyOnceWith("old-leader", 1, 2);
        }
        finally {
            updateRole.mockRestore();
        }
    });
});
(0, vitest_1.describe)("Gang Model - Role Changes", () => {
    const createGang = () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.LeaderId = "leader";
        gang.Roles = [
            { Id: 1, Name: "Leader", Permissions: [] },
            { Id: 2, Name: "Promoter", Permissions: [Gang_1.GangPermission.Promote] },
            { Id: 3, Name: "Member", Permissions: [] },
        ];
        gang.Members = [
            {
                UserId: "leader", Nickname: "Leader", PermissionCount: 0, RoleId: 1, RoleName: "Leader",
                Deposit: { Time: new Date(), Amount: 0 },
            },
            {
                UserId: "promoter", Nickname: "Promoter", PermissionCount: 1, RoleId: 2, RoleName: "Promoter",
                Deposit: { Time: new Date(), Amount: 0 },
            },
            {
                UserId: "target", Nickname: "Target", PermissionCount: 0, RoleId: 3, RoleName: "Member",
                Deposit: { Time: new Date(), Amount: 0 },
            },
        ];
        return gang;
    };
    (0, vitest_1.it)("does not allow a promoter to change their own role", async () => {
        const gang = createGang();
        const updateRole = vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "UpdateRole");
        try {
            await (0, vitest_1.expect)(gang.ChangeRole("promoter", "promoter", 3)).resolves.toBe(false);
            (0, vitest_1.expect)(updateRole).not.toHaveBeenCalled();
        }
        finally {
            updateRole.mockRestore();
        }
    });
    (0, vitest_1.it)("does not allow a promoter to assign the leader role", async () => {
        const gang = createGang();
        const updateRole = vitest_1.vi.spyOn(GangMemberRepository_1.GangMemberRepository, "UpdateRole");
        try {
            await (0, vitest_1.expect)(gang.ChangeRole("promoter", "target", 1)).resolves.toBe(false);
            (0, vitest_1.expect)(updateRole).not.toHaveBeenCalled();
        }
        finally {
            updateRole.mockRestore();
        }
    });
    (0, vitest_1.it)("does not allow editing the default member role", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.LeaderId = "leader";
        const updateRole = vitest_1.vi.fn();
        const findRole = vitest_1.vi.spyOn(GangRoleRepository_1.GangRoleRepository, "FindById").mockResolvedValue({
            id: 3,
            gangId: 1,
            name: "Membro",
            update: updateRole,
        });
        try {
            await (0, vitest_1.expect)(gang.EditRole("leader", 3, [], "Membro")).resolves.toBe(false);
            (0, vitest_1.expect)(updateRole).not.toHaveBeenCalled();
        }
        finally {
            findRole.mockRestore();
        }
    });
});
(0, vitest_1.describe)("Gang Model - Import Cooldown", () => {
    (0, vitest_1.it)("reports the remaining success and cancellation cooldowns and allows imports after expiry", () => {
        const gang = new Gang_1.Gang();
        gang.BaseId = GangBases_1.GangBaseId.Airport;
        gang.Money = gang.GetImportCost();
        const now = Date.now();
        gang.LastImportSuccess = new Date(now - 23 * 3_600_000);
        (0, vitest_1.expect)(gang.CanStartImport()).toEqual({
            can: false,
            reason: Gang_1.GangImportFailureReason.Cooldown,
            cooldownEndsAt: new Date(now + 3_600_000),
        });
        gang.LastImportCancelled = new Date(now - 3 * 3_600_000);
        (0, vitest_1.expect)(gang.CanStartImport().cooldownEndsAt).toEqual(new Date(now + 3 * 3_600_000));
        gang.LastImportSuccess = new Date(now - 25 * 3_600_000);
        (0, vitest_1.expect)(gang.CanStartImport()).toEqual({
            can: false,
            reason: Gang_1.GangImportFailureReason.CancelCooldown,
            cooldownEndsAt: new Date(now + 3 * 3_600_000),
        });
        gang.LastImportCancelled = new Date(now - 7 * 3_600_000);
        (0, vitest_1.expect)(gang.CanStartImport()).toEqual({ can: true });
    });
});
(0, vitest_1.describe)("Gang Model - Import Resolution", () => {
    (0, vitest_1.it)("reloads current gang data and only persists import state", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.ImportArrivesAt = new Date();
        gang.Money = 100;
        gang.Experience = 10;
        gang.Level = 1;
        const latestGang = new Gang_1.Gang();
        latestGang.Id = gang.Id;
        latestGang.ImportArrivesAt = new Date();
        latestGang.Money = 900;
        latestGang.Experience = 400;
        latestGang.Level = 10;
        const getById = vitest_1.vi.spyOn(Gang_1.Gang, "GetById").mockResolvedValue(latestGang);
        const updateGang = vitest_1.vi.spyOn(GangRepository_1.GangRepository, "Update").mockResolvedValue([1]);
        const random = vitest_1.vi.spyOn(Math, "random").mockReturnValue(0.5);
        try {
            await gang.ResolveImport();
            (0, vitest_1.expect)(getById).toHaveBeenCalledExactlyOnceWith(gang.Id);
            (0, vitest_1.expect)(gang.Money).toBe(latestGang.Money);
            (0, vitest_1.expect)(gang.Experience).toBe(latestGang.Experience);
            (0, vitest_1.expect)(gang.Level).toBe(latestGang.Level);
            (0, vitest_1.expect)(gang.LastImportSuccess).toBeNull();
            (0, vitest_1.expect)(updateGang).toHaveBeenCalledExactlyOnceWith(gang.Id, {
                shipmentArrivesAt: null,
                updatedAt: vitest_1.expect.any(Date),
            });
        }
        finally {
            getById.mockRestore();
            updateGang.mockRestore();
            random.mockRestore();
        }
    });
    (0, vitest_1.it)("persists the success timestamp without writing stale gang data", async () => {
        const gang = new Gang_1.Gang();
        gang.Id = 1;
        gang.ImportArrivesAt = new Date();
        const latestGang = new Gang_1.Gang();
        latestGang.Id = gang.Id;
        latestGang.ImportArrivesAt = new Date();
        const getById = vitest_1.vi.spyOn(Gang_1.Gang, "GetById").mockResolvedValue(latestGang);
        const updateGang = vitest_1.vi.spyOn(GangRepository_1.GangRepository, "Update").mockResolvedValue([1]);
        const random = vitest_1.vi.spyOn(Math, "random").mockReturnValue(0);
        try {
            await gang.ResolveImport();
            (0, vitest_1.expect)(gang.LastImportSuccess).toBeInstanceOf(Date);
            (0, vitest_1.expect)(updateGang).toHaveBeenCalledExactlyOnceWith(gang.Id, {
                shipmentArrivesAt: null,
                lastShipmentSuccess: gang.LastImportSuccess,
                updatedAt: vitest_1.expect.any(Date),
            });
        }
        finally {
            getById.mockRestore();
            updateGang.mockRestore();
            random.mockRestore();
        }
    });
});
//# sourceMappingURL=Gang.test.js.map