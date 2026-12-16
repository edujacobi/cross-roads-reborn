"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Strings = exports.Gang = exports.GangImportFailureReason = exports.GangPermission = void 0;
const emotes_1 = require("#bot/utils/emotes");
const ui_1 = require("#bot/utils/ui");
const GangRepository_1 = require("#core/repositories/GangRepository");
const GangMemberRepository_1 = require("#core/repositories/GangMemberRepository");
const GangDepositCooldownRepository_1 = require("#core/repositories/GangDepositCooldownRepository");
const GangRoleRepository_1 = require("#core/repositories/GangRoleRepository");
const UserRepository_1 = require("#core/repositories/UserRepository");
const GangRecruitment_1 = require("#core/types/GangRecruitment");
const GangJoinRequestsRepository_1 = require("#core/repositories/GangJoinRequestsRepository");
const WebPush_1 = require("#core/models/WebPush");
const NotificationHistory_1 = require("#core/models/NotificationHistory");
const Chat_1 = require("#core/models/Chat");
const GangBases_1 = require("#core/types/GangBases");
const GangColors_1 = require("#core/types/GangColors");
const GangImportPools_1 = require("#core/types/GangImportPools");
const Ids_1 = require("#core/types/Ids");
const Items_1 = require("#core/types/Items");
const log_1 = require("#shared/log");
const date_fns_1 = require("date-fns");
const Language_1 = require("./Language");
const Notification_1 = require("./Notification");
const User_1 = require("./User");
const discord_js_1 = require("discord.js");
var GangPermission;
(function (GangPermission) {
    GangPermission[GangPermission["Invite"] = 0] = "Invite";
    GangPermission[GangPermission["Kick"] = 1] = "Kick";
    GangPermission[GangPermission["Promote"] = 2] = "Promote";
    GangPermission[GangPermission["EditGang"] = 3] = "EditGang";
    GangPermission[GangPermission["ImportShipments"] = 4] = "ImportShipments";
})(GangPermission || (exports.GangPermission = GangPermission = {}));
var GangImportFailureReason;
(function (GangImportFailureReason) {
    GangImportFailureReason[GangImportFailureReason["NoBase"] = 0] = "NoBase";
    GangImportFailureReason[GangImportFailureReason["ActiveImport"] = 1] = "ActiveImport";
    GangImportFailureReason[GangImportFailureReason["Cooldown"] = 2] = "Cooldown";
    GangImportFailureReason[GangImportFailureReason["CancelCooldown"] = 3] = "CancelCooldown";
    GangImportFailureReason[GangImportFailureReason["NotEnoughMoney"] = 4] = "NotEnoughMoney";
})(GangImportFailureReason || (exports.GangImportFailureReason = GangImportFailureReason = {}));
class Gang {
    static Notifier = null;
    Id = 0;
    Name = "";
    Acronym = "";
    Money = 0;
    BaseId = GangBases_1.GangBaseId.None;
    Color = GangColors_1.GangColorId.Grey;
    Image = null;
    Description = "";
    Experience = 0;
    Level = 1;
    LeaderId = "";
    RecruitmentType = GangRecruitment_1.GangRecruitmentType.Disabled;
    LastInvestmentRobbery = null;
    ImportArrivesAt = null;
    LastImportSuccess = null;
    LastImportCancelled = null;
    CreatedAt = new Date();
    UpdatedAt = new Date();
    Members = [];
    Roles = [];
    static IMPORT_COOLDOWN_HOURS = 24; // cooldown after success
    static IMPORT_CANCEL_COOLDOWN_HOURS = 6; // cooldown after cancellation
    static IMPORT_WAIT_HOURS = 24;
    static IMPORT_BASE_SUCCESS_CHANCE = 0.60; // 60% at level 1
    static BASE_COST = 1_000_000;
    static IMPORT_SUCCESS_DECREASE_PER_LEVEL = 0.03; // -3% per level
    static IMPORT_COST_BASE = 150_000;
    static IMPORT_COST_PER_LEVEL = 350_000;
    static IMPORT_CANCEL_REFUND_RATIO = 2 / 3;
    static IMPORT_MIN_REWARDS = 1;
    static IMPORT_MAX_REWARDS = 3;
    static CREATION_COST = 1_000_000;
    static JOIN_COST = 100_000;
    static TIME_BETWEEN_DEPOSITS = 12;
    static MAX_DEPOSIT_PER_DAY = 100_000;
    static LEADER_ROLE_NAMES = ["Leader", "Líder"];
    static MEMBER_ROLE_NAMES = ["Member", "Membro", "Miembro"];
    static RESERVED_ROLE_NAMES = [...Gang.LEADER_ROLE_NAMES, ...Gang.MEMBER_ROLE_NAMES];
    /**
     * Calculates the maximum number of members based on gang level and base ownership.
     * @returns The maximum number of members.
     */
    GetMaxMembers() {
        return 9 + this.Level + (this.BaseId === GangBases_1.GangBaseId.None ? 0 : 1);
    }
    static GetJoinCostForLevel(level) {
        return Gang.JOIN_COST * level;
    }
    GetJoinCost() {
        return Gang.GetJoinCostForLevel(this.Level);
    }
    /**
     * Checks if a user can be added to the gang.
     * @returns True if the gang has space for more members, false otherwise.
     */
    CanAddMember() {
        return this.Members.length < this.GetMaxMembers();
    }
    /**
     * Calculates the experience required for the next level.
     * @param level The current level.
     * @returns The experience required for the next level.
     */
    static GetXpForNextLevel(level) {
        if (level === 1) {
            return Math.floor(level * 1_000);
        }
        return Math.floor(level * 1_000 ** (1 + ((level - 1) / 10)));
    }
    /**
     * Adds experience to the gang and checks if it leveled up.
     * @param xp The amount of experience to add.
     * @returns True if the gang leveled up, false otherwise.
     */
    async AddExperience(xp) {
        this.Experience += xp;
        const xpNeeded = Gang.GetXpForNextLevel(this.Level);
        let leveledUp = false;
        log_1.Log.Success(`Gang ${this.Name} (Id: ${this.Id}) gained ${xp} experience.`);
        if (this.Experience >= xpNeeded && this.Level < 10) { // Max level 10
            this.Level += 1;
            this.Experience -= xpNeeded;
            leveledUp = true;
            log_1.Log.Success(`Gang ${this.Name} (Id ${this.Id}) leveled up to level ${this.Level}!`);
            const levelUpMessages = {
                [Language_1.Language.English]: `**${this.Name}** leveled up to level ${this.Level}!`,
                [Language_1.Language.Portuguese]: `**${this.Name}** subiu para o nível ${this.Level}!`,
                [Language_1.Language.Spanish]: `**${this.Name}** ¡ha subido al nivel ${this.Level}!`,
            };
            await this.ComunicateAllMembers(levelUpMessages);
        }
        await this.Update();
        return leveledUp;
    }
    /**
     * Creates a new gang.
     * @param user The user creating the gang.
     * @param name The name of the gang.
     * @param acronym The acronym of the gang.
     * @param description The description of the gang.
     * @param color The color of the gang.
     * @param image The image URL of the gang (optional).
     * @param recruitmentType The recruitment type for the gang.
     * @returns The result object with the created gang or a failure reason.
     */
    static async Create(user, name, acronym, description, color, image = null, recruitmentType = GangRecruitment_1.GangRecruitmentType.Disabled) {
        if (user.Money < Gang.CREATION_COST) {
            return { gang: null, reason: "notEnoughMoney" };
        }
        // Check if user is already in a gang
        const existingMembership = await GangMemberRepository_1.GangMemberRepository.FindByUserId(user.Id);
        if (existingMembership) {
            return { gang: null, reason: "alreadyInGang" };
        }
        // Check if gang with same name exists
        const existingGang = await GangRepository_1.GangRepository.FindByName(name);
        if (existingGang) {
            return { gang: null, reason: "gangExists" };
        }
        try {
            // Charge creation cost
            user.Money -= Gang.CREATION_COST;
            await user.Update({
                money: user.Money,
            });
            // Create gang
            const gang = await GangRepository_1.GangRepository.Create({
                name,
                acronym,
                description,
                color,
                image,
                level: 1,
                experience: 0,
                money: 0,
                leaderId: user.Id,
                recruitmentType,
            });
            const names = {
                leader: {
                    [Language_1.Language.English]: "Leader",
                    [Language_1.Language.Portuguese]: "Líder",
                    [Language_1.Language.Spanish]: "Líder",
                },
                member: {
                    [Language_1.Language.English]: "Member",
                    [Language_1.Language.Portuguese]: "Membro",
                    [Language_1.Language.Spanish]: "Miembro",
                },
            };
            // Create leader role
            const leaderRole = await GangRoleRepository_1.GangRoleRepository.Create({
                gangId: gang.id,
                name: names.leader[user.Language],
                canInvite: true,
                canKick: true,
                canPromote: true,
                canEditGang: true,
                canImportShipments: true,
            });
            // Create member role
            await GangRoleRepository_1.GangRoleRepository.Create({
                gangId: gang.id,
                name: names.member[user.Language],
                canInvite: false,
                canKick: false,
                canPromote: false,
                canEditGang: false,
                canImportShipments: false,
            });
            // Addleader as member
            await GangMemberRepository_1.GangMemberRepository.Create({
                gangId: gang.id,
                userId: user.Id,
                roleId: leaderRole.id,
                depositTime: (0, date_fns_1.addHours)(new Date(), Gang.TIME_BETWEEN_DEPOSITS * 2),
            });
            await GangJoinRequestsRepository_1.GangJoinRequestsRepository.CancelUserPendingRequests(user.Id);
            log_1.Log.Success(`User ${user.Nickname} (Id: ${user.Id}) created gang '${name}' (Id: ${gang.id}) for ${(0, ui_1.formatMoney)(Gang.CREATION_COST, Language_1.Language.English)}.`);
            const newGang = new Gang();
            newGang.Id = gang.id;
            newGang.Name = gang.name;
            newGang.Acronym = gang.acronym;
            newGang.Money = gang.money;
            newGang.BaseId = gang.baseId;
            newGang.Color = gang.color;
            newGang.Image = gang.image;
            newGang.Description = gang.description;
            newGang.Experience = gang.experience;
            newGang.Level = gang.level;
            newGang.LeaderId = gang.leaderId;
            newGang.RecruitmentType = recruitmentType;
            newGang.LastInvestmentRobbery = gang.lastInvestmentRobbery;
            newGang.CreatedAt = gang.createdAt;
            newGang.UpdatedAt = gang.updatedAt;
            return { gang: newGang, reason: null };
        }
        catch (err) {
            log_1.Log.Warning(`Failed to create gang '${name}' for user ${user.Nickname} (Id: ${user.Id}): ${err}`);
            return { gang: null, reason: null };
        }
    }
    /**
     * Gets a gang by its Id.
     * @param gangId The Id of the gang.
     * @returns The gang object, or null if not found.
     */
    static async GetById(gangId) {
        try {
            const gang = await GangRepository_1.GangRepository.FindById(gangId);
            if (!gang) {
                return null;
            }
            return Gang.GetInfo(gang);
        }
        catch (err) {
            log_1.Log.Warning(`Failed to get gang by Id ${gangId}: ${err}`);
            return null;
        }
    }
    /**
     * Gets basic gang info without loading members and roles.
     * Useful for performance when only basic data is needed.
     * @param gangId The gang Id.
     * @returns The gang object with basic info, or null if not found.
     */
    static async GetBasicById(gangId) {
        try {
            const gang = await GangRepository_1.GangRepository.FindById(gangId);
            if (!gang) {
                return null;
            }
            const result = new Gang();
            result.Id = gang.id;
            result.Name = gang.name;
            result.Acronym = gang.acronym.toUpperCase();
            result.Money = gang.money;
            result.BaseId = gang.baseId;
            result.Color = gang.color;
            result.Image = gang.image;
            result.Description = gang.description;
            result.Experience = gang.experience;
            result.Level = gang.level;
            result.LeaderId = gang.leaderId;
            result.RecruitmentType = gang.recruitmentType ?? GangRecruitment_1.GangRecruitmentType.Disabled;
            result.LastInvestmentRobbery = gang.lastInvestmentRobbery;
            result.ImportArrivesAt = gang.shipmentArrivesAt;
            result.LastImportSuccess = gang.lastShipmentSuccess;
            result.LastImportCancelled = gang.lastShipmentCancelled;
            result.CreatedAt = gang.createdAt;
            result.UpdatedAt = gang.updatedAt;
            return result;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to get basic gang by Id ${gangId}: ${err}`);
            return null;
        }
    }
    /**
     * Helper method to populate a Gang object from a Gangs database model.
     * Loads members and roles.
     * @param gang The Gangs database model.
     * @returns The populated Gang object.
     */
    static async GetInfo(gang) {
        const result = new Gang();
        result.Id = gang.id;
        result.Name = gang.name;
        result.Acronym = gang.acronym.toUpperCase();
        result.Money = gang.money;
        result.BaseId = gang.baseId;
        result.Color = gang.color;
        result.Image = gang.image;
        result.Description = gang.description;
        result.Experience = gang.experience;
        result.Level = gang.level;
        result.LeaderId = gang.leaderId;
        result.RecruitmentType = gang.recruitmentType ?? GangRecruitment_1.GangRecruitmentType.Disabled;
        result.LastInvestmentRobbery = gang.lastInvestmentRobbery;
        result.ImportArrivesAt = gang.shipmentArrivesAt;
        result.LastImportSuccess = gang.lastShipmentSuccess;
        result.LastImportCancelled = gang.lastShipmentCancelled;
        result.CreatedAt = gang.createdAt;
        result.UpdatedAt = gang.updatedAt;
        await Promise.all([
            result.LoadMembers(),
            result.LoadRoles(),
        ]);
        return result;
    }
    /**
     * Gets the gang a user belongs to.
     * @param userId The Id of the user.
     * @returns The gang object, or null if the user is not in a gang.
     */
    static async GetByUserId(userId) {
        try {
            const membership = await GangMemberRepository_1.GangMemberRepository.FindByUserId(userId);
            if (!membership) {
                return null;
            }
            return await Gang.GetById(membership.gangId);
        }
        catch (err) {
            log_1.Log.Warning(`Failed to get gang for user Id ${userId}: ${err}`);
            return null;
        }
    }
    /**
     * Checks if a gang with the given name exists.
     * @param name The name to check.
     * @returns True if a gang with the name exists, false otherwise.
     */
    static async CheckGangWithName(name) {
        try {
            const gang = await GangRepository_1.GangRepository.FindByName(name);
            return gang !== null;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to check gang by name '${name}': ${err}`);
            return false;
        }
    }
    /**
     * Checks if a gang with the given acronym exists.
     * @param acronym The acronym to check.
     * @returns True if a gang with the acronym exists, false otherwise.
     */
    static async CheckGangWithAcronym(acronym) {
        try {
            const gang = await GangRepository_1.GangRepository.FindByAcronym(acronym);
            return gang !== null;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to check gang by acronym '${acronym}': ${err}`);
            return false;
        }
    }
    /**
     * Finds a gang by its name or acronym.
     * @param name The name or acronym to search for.
     * @returns The gang object, or null if not found.
     */
    static async FindByName(name) {
        try {
            const gang = await GangRepository_1.GangRepository.FindByNameOrAcronym(name, name);
            if (!gang) {
                return null;
            }
            return Gang.GetInfo(gang);
        }
        catch (err) {
            log_1.Log.Warning(`Failed to find gang by name '${name}': ${err}`);
            return null;
        }
    }
    /**
     * Loads the members of the gang from the database.
     */
    async LoadMembers() {
        try {
            const members = await GangMemberRepository_1.GangMemberRepository.FindAllByGang(this.Id);
            this.Members = [];
            for (const member of members) {
                const user = await UserRepository_1.UserRepository.FindById(member.userId, ["id", "nickname"]);
                if (user) {
                    const role = await GangRoleRepository_1.GangRoleRepository.FindById(member.roleId);
                    let howManyPermissions = 0;
                    if (role?.canInvite)
                        howManyPermissions += 1;
                    if (role?.canKick)
                        howManyPermissions += 1;
                    if (role?.canPromote)
                        howManyPermissions += 1;
                    if (role?.canEditGang)
                        howManyPermissions += 1;
                    if (role?.canImportShipments)
                        howManyPermissions += 1;
                    this.Members.push({
                        UserId: user.id,
                        Nickname: user.nickname,
                        RoleId: member.roleId,
                        PermissionCount: howManyPermissions,
                        RoleName: role ? role.name : "???",
                        Deposit: {
                            Time: member.depositTime,
                            Amount: member.depositAmount,
                        },
                    });
                }
            }
            this.Members.sort((a, b) => {
                const aIsLeader = a.UserId === this.LeaderId;
                const bIsLeader = b.UserId === this.LeaderId;
                if (aIsLeader && !bIsLeader)
                    return -1;
                if (!aIsLeader && bIsLeader)
                    return 1;
                return b.PermissionCount - a.PermissionCount;
            });
        }
        catch (err) {
            log_1.Log.Warning(`Failed to load members for gang ${this.Name} (Id: ${this.Id}): ${err}`);
        }
    }
    /**
     * Loads the roles of the gang from the database.
     */
    async LoadRoles() {
        try {
            const roles = await GangRoleRepository_1.GangRoleRepository.FindAllByGangId(this.Id);
            this.Roles = [];
            for (const role of roles) {
                const permissions = [];
                if (role.canInvite)
                    permissions.push(GangPermission.Invite);
                if (role.canKick)
                    permissions.push(GangPermission.Kick);
                if (role.canPromote)
                    permissions.push(GangPermission.Promote);
                if (role.canEditGang)
                    permissions.push(GangPermission.EditGang);
                if (role.canImportShipments)
                    permissions.push(GangPermission.ImportShipments);
                this.Roles.push({
                    Id: role.id,
                    Name: role.name,
                    Permissions: permissions,
                });
            }
        }
        catch (err) {
            log_1.Log.Warning(`Failed to load roles for gang ${this.Name} (Id: ${this.Id}): ${err}`);
        }
    }
    /**
     * Checks if a user has permission to invite others to the gang.
     * @param inviterId The Id of the user attempting to invite.
     * @returns True if the user has permission, false otherwise.
     */
    CanInvite(inviterId) {
        // Check if inviter has permission
        const inviter = this.Members.find(m => m.UserId === inviterId);
        if (!inviter)
            return false;
        const inviterRole = this.Roles.find(r => r.Id === inviter.RoleId);
        if (!inviterRole) {
            return false;
        }
        return inviterRole.Permissions.includes(GangPermission.Invite);
    }
    async CanInviteUser(targetUser) {
        // Check if target is already in a gang
        const existingMembership = await GangMemberRepository_1.GangMemberRepository.FindByUserId(targetUser.Id);
        if (existingMembership) {
            return { canInvite: false, reason: "alreadyInGang" };
        }
        // Check if gang has space
        if (!this.CanAddMember()) {
            return { canInvite: false, reason: "gangFull" };
        }
        return { canInvite: true };
    }
    /**
     * Returns when the user may join a gang again after their last deposit.
     */
    async GetJoinCooldownEnd(userId) {
        const lastDepositAt = await GangDepositCooldownRepository_1.GangDepositCooldownRepository.FindLastDepositAt(userId);
        if (!lastDepositAt)
            return null;
        const cooldownEnd = (0, date_fns_1.addHours)(lastDepositAt, Gang.TIME_BETWEEN_DEPOSITS);
        return (0, date_fns_1.isFuture)(cooldownEnd) ? cooldownEnd : null;
    }
    /**
     * Accepts an invite to the gang.
     * @param user The user accepting the invite.
     * @returns True if the user successfully joined, false otherwise.
     */
    async AcceptInvite(user) {
        try {
            // Check if user is already in a gang
            const existingMembership = await GangMemberRepository_1.GangMemberRepository.FindByUserId(user.Id);
            if (existingMembership) {
                return false;
            }
            if (await this.GetJoinCooldownEnd(user.Id)) {
                return false;
            }
            // Check if gang has space
            if (!this.CanAddMember()) {
                return false;
            }
            // Find member role (lowest Id that is not leader)
            // Assuming "Membro" is the default role name for members
            const memberRole = this.Roles.find(r => Gang.MEMBER_ROLE_NAMES.includes(r.Name));
            if (!memberRole) {
                return false;
            }
            const joinCost = this.GetJoinCost();
            if (user.Money < joinCost) {
                return false;
            }
            const joinedAt = new Date();
            await GangDepositCooldownRepository_1.GangDepositCooldownRepository.RecordDeposit(user.Id, joinedAt);
            user.Money -= joinCost;
            this.Money += joinCost;
            await Promise.all([
                user.Update({
                    money: user.Money,
                }),
                this.Update(),
                GangMemberRepository_1.GangMemberRepository.Create({
                    gangId: this.Id,
                    userId: user.Id,
                    roleId: memberRole.Id,
                    depositTime: (0, date_fns_1.addHours)(joinedAt, Gang.TIME_BETWEEN_DEPOSITS * 2),
                }),
            ]);
            await this.LoadMembers();
            await GangJoinRequestsRepository_1.GangJoinRequestsRepository.CancelUserPendingRequests(user.Id);
            log_1.Log.Success(`User ${user.Nickname} (Id: ${user.Id}) joined gang ${this.Name} (Id: ${this.Id})`);
            return true;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to add user${user.Nickname} (Id: ${user.Id}) to gang ${this.Name} (Id: ${this.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Checks if a user has permission to kick others from the gang.
     * @param kickerId The Id of the user attempting to kick.
     * @returns True if the user has permission, false otherwise.
     */
    CanKick(kickerId) {
        // Check if kicker has permission
        const kicker = this.Members.find(m => m.UserId === kickerId);
        if (!kicker)
            return false;
        const kickerRole = this.Roles.find(r => r.Id === kicker.RoleId);
        if (!kickerRole) {
            return false;
        }
        return kickerRole.Permissions.includes(GangPermission.Kick);
    }
    /**
     * Kicks a member from the gang.
     * @param kicker The user performing the kick.
     * @param targetUser The user being kicked.
     * @returns True if the user was kicked successfully, false otherwise.
     */
    async KickMember(kicker, targetUser) {
        // Cannot kick self
        if (kicker.Id === targetUser.Id) {
            return false;
        }
        // Cannot kick leader
        if (targetUser.Id === this.LeaderId) {
            return false;
        }
        try {
            const deleted = await GangMemberRepository_1.GangMemberRepository.RemoveFromGang(targetUser.Id, this.Id);
            if (deleted) {
                const kickedMember = this.Members.find(m => m.UserId === targetUser.Id);
                this.Members = this.Members.filter(m => m.UserId !== targetUser.Id);
                log_1.Log.Success(`User ${targetUser.Nickname} (Id: ${targetUser.Id}) was kicked from gang ${this.Name} (Id: ${this.Id}) by ${kicker.Nickname} (Id: ${kicker.Id})`);
                await Promise.all([
                    this.ComunicateAllMembers({
                        [Language_1.Language.English]: `**${kicker.GetNameWithImage()}** kicked **${targetUser.GetNameWithImage()}** from the gang.`,
                        [Language_1.Language.Portuguese]: `**${kicker.GetNameWithImage()}** expulsou **${targetUser.GetNameWithImage()}** da gangue.`,
                        [Language_1.Language.Spanish]: `**${kicker.GetNameWithImage()}** expulsó a **${targetUser.GetNameWithImage()}** de la cuadrilla.`,
                    }),
                    this.ComunicateMember(kickedMember, {
                        [Language_1.Language.English]: `**${kicker.GetNameWithImage()}** kicked you from the gang.`,
                        [Language_1.Language.Portuguese]: `**${kicker.GetNameWithImage()}** expulsou você da gangue.`,
                        [Language_1.Language.Spanish]: `**${kicker.GetNameWithImage()}** te expulsó de la cuadrilla.`,
                    }[targetUser.Language]),
                    Notification_1.Notification.Dismiss(targetUser.Id, Notification_1.NotificationType.Gang),
                ]);
            }
            return !!deleted;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to kick user ${targetUser.Nickname} (Id: ${targetUser.Id}) from gang ${this.Name} (Id: ${this.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Changes the role of a gang member.
     * @param changerId The Id of the user performing the change.
     * @param targetUserId The Id of the user whose role is being changed.
     * @param newRoleId The Id of the new role.
     * @returns True if the role was changed successfully, false otherwise.
     */
    async ChangeRole(changerId, targetUserId, newRoleId) {
        const target = this.Members.some(m => m.UserId === targetUserId);
        if (!target || changerId === targetUserId || targetUserId === this.LeaderId) {
            return false;
        }
        // Check if changer has permission
        const changer = this.Members.find(m => m.UserId === changerId);
        if (!changer)
            return false;
        const changerRole = this.Roles.find(r => r.Id === changer.RoleId);
        if (!changerRole?.Permissions.includes(GangPermission.Promote)) {
            return false;
        }
        // Check if new role exists
        const newRole = this.Roles.find(r => r.Id === newRoleId);
        if (!newRole) {
            return false;
        }
        // Only leadership transfer can assign the leader's role.
        const leaderRoleId = this.Members.find(m => m.UserId === this.LeaderId)?.RoleId;
        if (newRoleId === leaderRoleId) {
            return false;
        }
        try {
            await GangMemberRepository_1.GangMemberRepository.UpdateRole(targetUserId, this.Id, newRoleId);
            await this.LoadMembers();
            log_1.Log.Success(`User ${targetUserId} had their role changed to ${newRole.Name} in gang ${this.Name} (Id: ${this.Id}) by ${changerId}`);
            return true;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to change role for user ${targetUserId} in gang ${this.Name} (Id: ${this.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Updates the gang's information in the database.
     * @returns True if the update was successful, false otherwise.
     */
    async Update() {
        try {
            await GangRepository_1.GangRepository.Update(this.Id, {
                name: this.Name,
                acronym: this.Acronym,
                money: this.Money,
                baseId: this.BaseId,
                color: this.Color,
                image: this.Image,
                description: this.Description,
                experience: this.Experience,
                level: this.Level,
                leaderId: this.LeaderId,
                lastInvestmentRobbery: this.LastInvestmentRobbery,
                recruitmentType: this.RecruitmentType,
                shipmentArrivesAt: this.ImportArrivesAt,
                lastShipmentSuccess: this.LastImportSuccess,
                lastShipmentCancelled: this.LastImportCancelled,
                updatedAt: new Date(),
            });
            return true;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to update gang ${this.Name} (Id: ${this.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Gets the cost for starting a import.
     * @returns The cost.
     */
    GetImportCost() {
        return Gang.IMPORT_COST_BASE + (Gang.IMPORT_COST_PER_LEVEL * this.Level);
    }
    /**
     * Gets the success chance for a import based on gang level.
     * @returns The success chance (0.0 - 1.0).
     */
    GetImportSuccessChance() {
        const chance = Gang.IMPORT_BASE_SUCCESS_CHANCE - (Gang.IMPORT_SUCCESS_DECREASE_PER_LEVEL * (this.Level - 1));
        return Math.max(0.20, chance); // Min 20%
    }
    /**
     * Checks if a import is currently active.
     * @returns True if active, false otherwise.
     */
    IsImportActive() {
        return this.ImportArrivesAt !== null;
    }
    /**
     * Checks if the gang can start a new import.
     * @returns An object with a boolean and an optional reason.
     */
    CanStartImport() {
        if (this.BaseId === GangBases_1.GangBaseId.None) {
            return { can: false, reason: GangImportFailureReason.NoBase };
        }
        if (this.IsImportActive()) {
            return { can: false, reason: GangImportFailureReason.ActiveImport };
        }
        const successEnd = this.LastImportSuccess && (0, date_fns_1.addHours)(this.LastImportSuccess, Gang.IMPORT_COOLDOWN_HOURS);
        const cancelEnd = this.LastImportCancelled && (0, date_fns_1.addHours)(this.LastImportCancelled, Gang.IMPORT_CANCEL_COOLDOWN_HOURS);
        if (successEnd && (0, date_fns_1.isFuture)(successEnd)) {
            return {
                can: false,
                reason: GangImportFailureReason.Cooldown,
                cooldownEndsAt: cancelEnd && cancelEnd > successEnd ? cancelEnd : successEnd,
            };
        }
        if (cancelEnd && (0, date_fns_1.isFuture)(cancelEnd)) {
            return { can: false, reason: GangImportFailureReason.CancelCooldown, cooldownEndsAt: cancelEnd };
        }
        const cost = this.GetImportCost();
        if (this.Money < cost) {
            return { can: false, reason: GangImportFailureReason.NotEnoughMoney };
        }
        return { can: true };
    }
    /**
     * Starts a new import.
     */
    async StartImport() {
        const cost = this.GetImportCost();
        this.Money -= cost;
        const waitHours = Gang.IMPORT_WAIT_HOURS;
        this.ImportArrivesAt = (0, date_fns_1.addHours)(new Date(), waitHours);
        await this.Update();
        log_1.Log.Success(`Gang ${this.Name} (Id: ${this.Id}) started an import. Arrives at: ${this.ImportArrivesAt}`);
        // Schedule resolution
        setTimeout(() => {
            this.ResolveImport().catch(err => log_1.Log.Error(`Failed to resolve import for gang ${this.Id}: ${err}`));
        }, waitHours * 3_600_000);
    }
    /**
     * Cancels the active import and refunds 2/3 of the cost.
     * @returns The amount refunded.
     */
    async CancelImport() {
        if (!this.IsImportActive())
            return 0;
        const cost = this.GetImportCost();
        const refund = Math.floor(cost * Gang.IMPORT_CANCEL_REFUND_RATIO);
        this.Money += refund;
        this.ImportArrivesAt = null;
        this.LastImportCancelled = new Date();
        await this.Update();
        log_1.Log.Info(`Gang ${this.Name} (Id: ${this.Id}) cancelled their shipment. Refunded: ${refund}`);
        return refund;
    }
    /**
     * Resolves the active import (success or failure).
     */
    async ResolveImport() {
        const latestGang = await Gang.GetById(this.Id);
        if (!latestGang?.ImportArrivesAt)
            return;
        Object.assign(this, latestGang);
        const successChance = this.GetImportSuccessChance();
        const success = Math.random() < successChance;
        const rewardTexts = [];
        let lastImportSuccessAt;
        // Notify all members
        const title = {
            [Language_1.Language.English]: "Gang import",
            [Language_1.Language.Portuguese]: "Importação da gangue",
            [Language_1.Language.Spanish]: "Importación de cuadrilla",
        };
        if (success) {
            const tier = GangImportPools_1.GangImportTiers.find(t => this.Level >= t.minLevel && this.Level <= t.maxLevel);
            if (tier) {
                const rewardsCount = Math.floor(Math.random() * (Gang.IMPORT_MAX_REWARDS - Gang.IMPORT_MIN_REWARDS + 1)) + Gang.IMPORT_MIN_REWARDS;
                const selectedRewards = [];
                const shuffledPool = [...tier.pool].sort(() => 0.5 - Math.random());
                const selectedPoolItems = shuffledPool.slice(0, rewardsCount);
                for (const reward of selectedPoolItems) {
                    const time = reward.time ?? Math.floor(Math.random() * (72 - 24 + 1)) + 24;
                    selectedRewards.push({ reward, time });
                    const item = Items_1.ItemList[reward.item];
                    rewardTexts.push(`${item.Description[Language_1.Language.English]} (${reward.quantity ? `x${reward.quantity}` : `${time}h`})`);
                }
                this.LastImportSuccess = new Date();
                lastImportSuccessAt = this.LastImportSuccess;
                for (const member of this.Members) {
                    const user = new User_1.User(member.UserId);
                    await user.GetInfo();
                    if (!user)
                        continue;
                    // Give items
                    for (const sr of selectedRewards) {
                        await user.GiveItem(Items_1.ItemList[sr.reward.item], sr.reward.quantity, sr.time ? sr.time / 24 : undefined);
                    }
                    // Give 1 day of best gun
                    let bestGunText = "";
                    if (user.BestGun) {
                        await user.GiveItem(Items_1.ItemList[user.BestGun.Id], undefined, 1);
                        const item = Items_1.ItemList[user.BestGun.Id];
                        const emote = item.Skin[user.BestGun.SelectedSkin]?.String || item.Skin[Ids_1.BundleId.Default].String;
                        const name = item.Description[user.Language];
                        bestGunText = `\n- ${emote} **${name}** (24h) [Bonus]`;
                    }
                    // Build personalized reward list
                    let itemsText = selectedRewards.map(sr => {
                        const item = Items_1.ItemList[sr.reward.item];
                        const userItem = user.Items.find(i => i.Id === item.Id);
                        const skinId = userItem?.SelectedSkin ?? Ids_1.BundleId.Default;
                        const emote = item.Skin[skinId]?.String || item.Skin[Ids_1.BundleId.Default].String;
                        const name = item.Description[user.Language];
                        const qty = sr.reward.quantity ? `x${sr.reward.quantity}` : `(${sr.time}h)`;
                        return `- ${emote} **${name}** ${qty}`;
                    }).join("\n");
                    if (bestGunText) {
                        itemsText += bestGunText;
                    }
                    const successMessage = {
                        [Language_1.Language.English]: `The gang import has arrived! You received:\n${itemsText}`,
                        [Language_1.Language.Portuguese]: `A importação da gangue chegou! Você recebeu:\n${itemsText}`,
                        [Language_1.Language.Spanish]: `¡La importación de la cuadrilla ha llegado! Has recibido:\n${itemsText}`,
                    };
                    await this.ComunicateMember(member, successMessage, undefined, title);
                }
                log_1.Log.Success(`Gang ${this.Name} (Id: ${this.Id}) import succeeded. Rewards: ${rewardTexts.join(", ")}`);
            }
        }
        else {
            const transport = {
                [GangBases_1.GangBaseId.None]: {
                    [Language_1.Language.English]: "shipment",
                    [Language_1.Language.Portuguese]: "carregamento",
                    [Language_1.Language.Spanish]: "cargamento",
                },
                [GangBases_1.GangBaseId.Airport]: {
                    [Language_1.Language.English]: "cargo airplane",
                    [Language_1.Language.Portuguese]: "avião de carga",
                    [Language_1.Language.Spanish]: "avión de carga",
                },
                [GangBases_1.GangBaseId.Bunker]: {
                    [Language_1.Language.English]: "convoy of trucks",
                    [Language_1.Language.Portuguese]: "comboio de caminhões",
                    [Language_1.Language.Spanish]: "convoy de camiones",
                },
                [GangBases_1.GangBaseId.BikeClub]: {
                    [Language_1.Language.English]: "group of bikers",
                    [Language_1.Language.Portuguese]: "grupo de motoqueiros",
                    [Language_1.Language.Spanish]: "grupo de motociclistas",
                },
            }[this.BaseId];
            const failureMessages = [
                {
                    [Language_1.Language.English]: `The ${transport[Language_1.Language.English]} was intercepted by the police! All items were lost.`,
                    [Language_1.Language.Portuguese]: `O ${transport[Language_1.Language.Portuguese]} foi interceptado pela polícia! Todos os itens foram perdidos.`,
                    [Language_1.Language.Spanish]: `¡El ${transport[Language_1.Language.Spanish]} fue interceptado por la policía! Todos los objetos se perdieron.`,
                },
                {
                    [Language_1.Language.English]: this.BaseId === GangBases_1.GangBaseId.Airport
                        ? `The ${transport[Language_1.Language.English]} was lost in a heavy storm!`
                        : `The ${transport[Language_1.Language.English]} was involved in a tragic road accident!`,
                    [Language_1.Language.Portuguese]: this.BaseId === GangBases_1.GangBaseId.Airport
                        ? `O ${transport[Language_1.Language.Portuguese]} se perdeu em uma forte tempestade!`
                        : `O ${transport[Language_1.Language.Portuguese]} se envolveu em um trágico acidente na estrada!`,
                    [Language_1.Language.Spanish]: this.BaseId === GangBases_1.GangBaseId.Airport
                        ? `¡El ${transport[Language_1.Language.Spanish]} se perdió en una fuerte tormenta!`
                        : `¡El ${transport[Language_1.Language.Spanish]} se vio involucrado en un trágico accidente de carretera!`,
                },
                {
                    [Language_1.Language.English]: `A rival gang hijacked the ${transport[Language_1.Language.English]}! We've lost everything.`,
                    [Language_1.Language.Portuguese]: `Uma gangue rival sequestrou o ${transport[Language_1.Language.Portuguese]}! Perdemos tudo.`,
                    [Language_1.Language.Spanish]: `¡Una cuadrilla rival secuestró el ${transport[Language_1.Language.Spanish]}! Lo hemos perdido todo.`,
                },
                {
                    [Language_1.Language.English]: `The ${transport[Language_1.Language.English]} was seized by customs due to suspicious paperwork.`,
                    [Language_1.Language.Portuguese]: `O ${transport[Language_1.Language.Portuguese]} foi apreendido pela alfândega devido a documentos suspeitos.`,
                    [Language_1.Language.Spanish]: `El ${transport[Language_1.Language.Spanish]} fue incautado por la aduana debido a trámites sospechosos.`,
                },
            ];
            const failureMessage = failureMessages[Math.floor(Math.random() * failureMessages.length)];
            for (const member of this.Members) {
                const user = new User_1.User(member.UserId);
                await user.GetInfo();
                if (!user)
                    continue;
                await this.ComunicateMember(member, failureMessage, undefined, title);
            }
            log_1.Log.Info(`Gang ${this.Name} (Id: ${this.Id}) import failed.`);
        }
        this.ImportArrivesAt = null;
        const updatedAt = new Date();
        this.UpdatedAt = updatedAt;
        await GangRepository_1.GangRepository.Update(this.Id, {
            shipmentArrivesAt: null,
            ...(lastImportSuccessAt ? { lastShipmentSuccess: lastImportSuccessAt } : {}),
            updatedAt,
        });
    }
    /**
     * Schedules all active shipments on bot startup.
     */
    static async ScheduleAllActiveShipments() {
        try {
            const gangs = await GangRepository_1.GangRepository.FindAllWithActiveImport();
            for (const g of gangs) {
                try {
                    const gang = await Gang.GetInfo(g);
                    if (!gang.ImportArrivesAt)
                        continue;
                    const now = new Date();
                    const waitMs = gang.ImportArrivesAt.getTime() - now.getTime();
                    if (waitMs <= 0) {
                        // Already arrived, process now sequentially
                        await gang.ResolveImport();
                    }
                    else {
                        // Schedule resolution
                        setTimeout(() => {
                            gang.ResolveImport().catch(err => log_1.logger.warn(`Failed to resolve scheduled import for gang ${gang.Id}: ${err}`));
                        }, waitMs);
                    }
                }
                catch (err) {
                    log_1.logger.error(`Error processing gang import for ID ${g.id}: ${err}`);
                }
            }
            log_1.logger.info(`Scheduled ${gangs.length} active gang imports.`);
        }
        catch (err) {
            log_1.logger.warn(`Failed to schedule active imports: ${err}`);
        }
    }
    async UpdateLastInvestmentRobbery() {
        this.LastInvestmentRobbery = new Date();
        return await this.Update();
    }
    /**
     * Checks if a user has permission to edit the gang.
     * @param editorId The Id of the user attempting to edit.
     * @returns True if the user has permission, false otherwise.
     */
    CanEdit(editorId) {
        const editor = this.Members.find(m => m.UserId === editorId);
        if (!editor)
            return false;
        const editorRole = this.Roles.find(r => r.Id === editor.RoleId);
        if (!editorRole)
            return false;
        return editorRole.Permissions.includes(GangPermission.EditGang);
    }
    async BuyBase(userId, baseId) {
        if (!this.CanEdit(userId))
            return "permission";
        if (!Number.isInteger(baseId) || baseId === GangBases_1.GangBaseId.None || !Object.hasOwn(GangBases_1.GangBases, baseId))
            return "invalidBase";
        return await GangRepository_1.GangRepository.BuyBase(this.Id, baseId, Gang.BASE_COST) ? "success" : "unavailable";
    }
    /**
     * Checks if a user has permission to start or cancel imports for the gang.
     * @param userId The Id of the user.
     * @returns True if the user is leader or has permission, false otherwise.
     */
    CanImportShipments(userId) {
        if (userId === this.LeaderId)
            return true;
        const member = this.Members.find(m => m.UserId === userId);
        if (!member)
            return false;
        const role = this.Roles.find(r => r.Id === member.RoleId);
        if (!role)
            return false;
        return role.Permissions.includes(GangPermission.ImportShipments);
    }
    /**
     * Edits the gang's details.
     * @param name New name (optional).
     * @param acronym New acronym (optional).
     * @param description New description (optional).
     * @param color New color (optional).
     * @param image New image URL (optional).
     * @param recruitmentType New recruitment type (optional).
     * @returns True if the edit was successful, false otherwise.
     */
    async Edit(name, acronym, description, color, image, recruitmentType = null) {
        if (name)
            this.Name = name;
        if (acronym)
            this.Acronym = acronym;
        if (description)
            this.Description = description;
        if (color != null)
            this.Color = color;
        if (image)
            this.Image = image;
        if (recruitmentType != null)
            this.RecruitmentType = recruitmentType;
        log_1.Log.Success(`Editing gang ${this.Id} with new values: ${name ? `[Name: ${this.Name}]` : ""} ${acronym ? `[Acronym: ${this.Acronym}]` : ""} ${description ? `[Description: ${this.Description}]` : ""} ${color ? `[Color: ${this.Color}]` : ""} ${image ? `[Image: ${this.Image}]` : ""} ${recruitmentType != null ? `[Recruitment type: ${this.RecruitmentType}]` : ""}`);
        return await this.Update();
    }
    /**
     * Creates a new role in the gang.
     * @param creatorId The Id of the user creating the role (must be leader).
     * @param name The name of the new role.
     * @param permissions The permissions assigned to the role.
     * @returns True if the role was created successfully, false otherwise.
     */
    async CreateRole(creatorId, name, permissions) {
        // Only leader can create roles
        if (creatorId !== this.LeaderId) {
            return false;
        }
        if (Gang.RESERVED_ROLE_NAMES.map(n => n.toLowerCase()).includes(name.toLowerCase())) {
            return false;
        }
        if (this.Roles.some(r => r.Name.toLowerCase() === name.toLowerCase())) {
            return false;
        }
        try {
            await GangRoleRepository_1.GangRoleRepository.Create({
                gangId: this.Id,
                name,
                canInvite: permissions.includes(GangPermission.Invite),
                canKick: permissions.includes(GangPermission.Kick),
                canPromote: permissions.includes(GangPermission.Promote),
                canEditGang: permissions.includes(GangPermission.EditGang),
                canImportShipments: permissions.includes(GangPermission.ImportShipments),
            });
            await this.LoadRoles();
            log_1.Log.Success(`Role ${name} created in gang ${this.Name} (Id: ${this.Id}) by ${creatorId}`);
            return true;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to create role ${name} for gang ${this.Name} (Id: ${this.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Edits an existing role in the gang.
     * @param editorId The Id of the user editing the role (must be leader).
     * @param roleId The Id of the role to edit.
     * @param permissions The new permissions for the role.
     * @param name The new name for the role.
     * @returns True if the role was edited successfully, false otherwise.
     */
    async EditRole(editorId, roleId, permissions, name) {
        // Only leader can edit roles
        if (editorId !== this.LeaderId) {
            return false;
        }
        if (name) {
            if (Gang.RESERVED_ROLE_NAMES.map(n => n.toLowerCase()).includes(name.toLowerCase())) {
                return false;
            }
            if (this.Roles.some(r => r.Name.toLowerCase() === name.toLowerCase() && r.Id !== roleId)) {
                return false;
            }
        }
        try {
            const role = await GangRoleRepository_1.GangRoleRepository.FindById(roleId);
            if (role?.gangId !== this.Id) {
                return false;
            }
            if (Gang.MEMBER_ROLE_NAMES.some(memberRoleName => memberRoleName.toLowerCase() === role.name.toLowerCase())) {
                return false;
            }
            if (this.Members.some(member => member.UserId === this.LeaderId && member.RoleId === roleId)) {
                return false;
            }
            await role.update({
                name: name || role.name,
                canInvite: permissions.includes(GangPermission.Invite),
                canKick: permissions.includes(GangPermission.Kick),
                canPromote: permissions.includes(GangPermission.Promote),
                canEditGang: permissions.includes(GangPermission.EditGang),
                canImportShipments: permissions.includes(GangPermission.ImportShipments),
            });
            await this.LoadRoles();
            log_1.Log.Success(`Role ${role.name} (Id: ${roleId}) in gang ${this.Name} (Id: ${this.Id}) was edited by ${editorId}`);
            return true;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to edit role ${name} for gang ${this.Name} (Id: ${this.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Deletes a role from the gang.
     * @param deleterId The Id of the user deleting the role (must be leader).
     * @param roleId The Id of the role to delete.
     * @returns True if the role was deleted successfully, false otherwise.
     */
    async DeleteRole(deleterId, roleId) {
        // Only leader can delete roles
        if (deleterId !== this.LeaderId) {
            return false;
        }
        const roleToDelete = this.Roles.find(r => r.Id === roleId);
        if (!roleToDelete) {
            return false; // Role doesn't exist
        }
        // Cannot delete the role the leader has
        const leaderMember = this.Members.find(m => m.UserId === this.LeaderId);
        if (leaderMember?.RoleId === roleId) {
            return false;
        }
        // Cannot delete default member role
        if (Gang.RESERVED_ROLE_NAMES.map(n => n.toLowerCase()).includes(roleToDelete.Name.toLowerCase())) {
            return false;
        }
        try {
            const defaultRole = this.Roles.find(r => Gang.MEMBER_ROLE_NAMES.includes(r.Name));
            if (!defaultRole) {
                // This should ideally not happen in a valid gang setup
                log_1.Log.Warning(`Could not find a default role for gang ${this.Name} (Id: ${this.Id}) during role deletion.`);
                return false;
            }
            // Reassign members with the deleted role to the default role
            await GangMemberRepository_1.GangMemberRepository.ReassignRole(this.Id, roleId, defaultRole.Id);
            // Delete the role
            await GangRoleRepository_1.GangRoleRepository.Destroy(roleId);
            // Reload roles and members to reflect changes
            await this.LoadRoles();
            await this.LoadMembers();
            log_1.Log.Success(`Role ${roleToDelete.Name} (Id: ${roleId}) from gang ${this.Name} (Id: ${this.Id}) was deleted by ${deleterId}.`);
            return true;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to delete role ${roleId} for gang ${this.Name} (Id: ${this.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Allows a user to leave the gang.
     * @param user The user leaving the gang.
     * @returns True if the user left successfully, false otherwise.
     */
    async LeaveGang(user) {
        // Leader cannot leave if there are other members
        if (user.Id === this.LeaderId && this.Members.length > 1) {
            return false;
        }
        // If leader is the only member, delete the gang
        if (user.Id === this.LeaderId && this.Members.length === 1) {
            return await this.DeleteGang(user.Id);
        }
        try {
            const deleted = await GangMemberRepository_1.GangMemberRepository.RemoveFromGang(user.Id, this.Id);
            if (deleted) {
                log_1.Log.Success(`User ${user.Nickname} (Id: ${user.Id}) left gang ${this.Name} (Id: ${this.Id})`);
                await Promise.all([
                    this.ComunicateAllMembers({
                        [Language_1.Language.English]: `**${user.GetNameWithImage()}** left the gang.`,
                        [Language_1.Language.Portuguese]: `**${user.GetNameWithImage()}** saiu da gangue.`,
                        [Language_1.Language.Spanish]: `**${user.GetNameWithImage()}** dejó la cuadrilla.`,
                    }),
                    Notification_1.Notification.Dismiss(user.Id, Notification_1.NotificationType.Gang),
                ]);
                return true;
            }
            log_1.Log.Warning(`User ${user.Nickname} (Id: ${user.Id}) tried to leave gang ${this.Name} (Id: ${this.Id}) but failed.`);
            return false;
        }
        catch (err) {
            log_1.Log.Warning(`Failed for user ${user.Nickname} (Id: ${user.Id}) to leave gang ${this.Name} (Id: ${this.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Deletes the gang.
     * @param userId The Id of the user deleting the gang (must be leader).
     * @returns True if the gang was deleted successfully, false otherwise.
     */
    async DeleteGang(userId) {
        if (userId !== this.LeaderId) {
            return false;
        }
        try {
            // Remove all members
            await GangMemberRepository_1.GangMemberRepository.RemoveAllByGangId(this.Id);
            // Remove all roles
            await GangRoleRepository_1.GangRoleRepository.DestroyAllByGangId(this.Id);
            // Remove gang
            await GangRepository_1.GangRepository.Destroy(this.Id);
            log_1.Log.Success(`Gang ${this.Name} (Id: ${this.Id}) was deleted by ${userId}.`);
            return true;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to delete gang ${this.Name} (Id: ${this.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Generates a visual experience bar for the gang.
     * @param emoteCount The number of emotes to use for the bar.
     * @param language The language for formatting.
     * @returns A string representing the experience bar.
     */
    GetExpBar(emoteCount, language) {
        const exp = Gang.GetXpForNextLevel(this.Level);
        const ratio = this.Experience / exp;
        let emptyBars = Math.round((1 - ratio) * (emoteCount));
        emptyBars = Math.max(0, Math.min(emptyBars, emoteCount));
        const color = {
            left: emotes_1.EmoteString.ExpBarLeftFull,
            center: emotes_1.EmoteString.ExpBarMidFull,
            right: emptyBars === 0 ? emotes_1.EmoteString.ExpBarRightFull : emotes_1.EmoteString.ExpBarRightEmpty,
        };
        if (ratio <= 0) {
            color.left = emotes_1.EmoteString.ExpBarLeftEmpty;
            color.center = emotes_1.EmoteString.ExpBarMidEmpty;
        }
        const bars = color.left + color.center.repeat(emoteCount - emptyBars) + emotes_1.EmoteString.ExpBarMidEmpty.repeat(emptyBars) + color.right;
        if (this.Level === 10) {
            return `${bars} MAX`;
        }
        return `${bars} ${(0, ui_1.formatMoney)(this.Experience, language, "")} / ${(0, ui_1.formatMoney)(exp, language, "")} (${Math.round(ratio * 100)}%)`;
    }
    /**
     * Checks if a user can send official communications.
     * @param senderId The Id of the user.
     * @returns True if the user can communicate, false otherwise.
     */
    CanCommunicate(senderId) {
        // Check if sender is leader or has permission
        if (senderId === this.LeaderId) {
            return true;
        }
        const member = this.Members.find(m => m.UserId === senderId);
        if (!member) {
            return false;
        }
        const role = this.Roles.find(r => r.Id === member.RoleId);
        if (!role) {
            return false;
        }
        return role.Permissions.includes(GangPermission.EditGang);
    }
    /**
     * Sends an official communication to all gang members.
     * @param sender The user sending the communication.
     * @param message The message content.
     * @returns A promise that resolves when the communication is sent.
     */
    async OfficialCommunication(sender, message) {
        const chatMessage = (typeof message === "string" ? message : message[sender.Language]).trim();
        if (!chatMessage || chatMessage.length > 4_000) {
            throw new RangeError("Official gang messages must contain between 1 and 4,000 characters.");
        }
        log_1.Log.Info(`Gang ${this.Name} (Id: ${this.Id}) official communication from ${sender.Nickname} (Id: ${sender.Id}): ${message}`);
        const result = await this.ComunicateAllMembers(message, sender, {
            [Language_1.Language.English]: "Official communication",
            [Language_1.Language.Portuguese]: "Comunicado oficial",
            [Language_1.Language.Spanish]: "Comunicado oficial",
        });
        await Chat_1.Chat.PostOfficialGangMessage(this.Id, sender.Id, chatMessage);
        return result;
    }
    /**
     * Sends a private message to a specific gang member.
     * @param member The target member.
     * @param message The message content (can be localized).
     * @param sender The user sending the message (optional).
     * @param specialMessage An special message/header (optional) (can be localized).
     * @returns A promise that resolves when the message is sent.
     */
    async ComunicateMember(member, message, sender, specialMessage) {
        if (Gang.Notifier) {
            return await Gang.Notifier(member.UserId, {
                name: this.Name,
                acronym: this.Acronym,
                colorId: this.Color,
            }, message, sender, specialMessage);
        }
    }
    /**
     * Sends a message to all gang members.
     * @param message The message content (can be localized).
     * @param sender The user sending the message (optional)
     * @param specialMessage An optional special message/header (can be localized).
     * @returns A promise that resolves when all messages are sent.
     */
    async ComunicateAllMembers(message, sender, specialMessage) {
        const promises = [];
        for (const member of this.Members) {
            promises.push(this.ComunicateMember(member, message, sender, specialMessage));
        }
        return await Promise.all(promises);
    }
    async NotifyMembersOfRecruitmentJoin(user) {
        const message = {
            [Language_1.Language.English]: `**${user.GetNameWithImage()}** joined the gang through recruitment.`,
            [Language_1.Language.Portuguese]: `**${user.GetNameWithImage()}** entrou para a gangue pelo recrutamento.`,
            [Language_1.Language.Spanish]: `**${user.GetNameWithImage()}** se unió a la cuadrilla mediante el reclutamiento.`,
        };
        const recipients = this.Members.filter(member => member.UserId !== user.Id);
        const deliveries = recipients.flatMap(member => [
            {
                member,
                channel: "Discord DM",
                promise: this.ComunicateMember(member, message),
            },
            {
                member,
                channel: "web push",
                promise: WebPush_1.WebPush.Send(member.UserId, message[Language_1.Language.Portuguese]),
            },
        ]);
        const results = await Promise.allSettled(deliveries.map(delivery => delivery.promise));
        results.forEach((result, index) => {
            if (result.status === "rejected") {
                log_1.logger.warn({
                    error: result.reason,
                    gangId: this.Id,
                    memberId: deliveries[index].member.UserId,
                    newMemberId: user.Id,
                    channel: deliveries[index].channel,
                }, "Failed to send gang recruitment join notification.");
            }
        });
    }
    /**
     * Gets the emote representing a member's permission level.
     * @param member The gang member.
     * @returns The emote string.
     */
    GetMemberEmote(member) {
        const isLeader = this.LeaderId == member.UserId;
        const role = this.Roles.find(r => r.Id === member.RoleId);
        let emote = emotes_1.EmoteString.NoPermission;
        if (role?.Permissions?.length === 1) {
            emote = emotes_1.EmoteString.OnePermission;
        }
        else if (role?.Permissions?.length === 2) {
            emote = emotes_1.EmoteString.TwoPermission;
        }
        else if (role?.Permissions?.length === 3) {
            emote = emotes_1.EmoteString.ThreePermission;
        }
        else if (role?.Permissions?.length === 4) {
            emote = emotes_1.EmoteString.FourPermission;
        }
        else if (role?.Permissions?.length === 5) {
            emote = emotes_1.EmoteString.FivePermission;
        }
        if (isLeader) {
            emote = emotes_1.EmoteString.AllPermission;
        }
        return emote;
    }
    /**
     * Checks if a user can deposit money into the gang.
     * @param user The user attempting to deposit.
     * @param amount The amount to deposit.
     * @returns An object containing whether the deposit is allowed and a reason text.
     */
    async CanDeposit(user, amount) {
        const s = exports.Strings[user.Language];
        let canDeposit = true;
        let text = "";
        const member = await GangMemberRepository_1.GangMemberRepository.FindByUserId(user.Id);
        if (member?.gangId !== this.Id) {
            canDeposit = false;
        }
        else if (member.depositTime > new Date()) {
            text = `${s.depositCooldown} ${(0, discord_js_1.time)(member.depositTime, discord_js_1.TimestampStyles.RelativeTime)}`;
            canDeposit = false;
        }
        const maxDeposit = Gang.MAX_DEPOSIT_PER_DAY * this.Level;
        if (amount > maxDeposit) {
            text = s.maxDepositReached((0, ui_1.formatMoney)(maxDeposit, user.Language));
            canDeposit = false;
        }
        if (user.Money < amount) {
            text = s.notEnoughMoneyDeposit((0, ui_1.formatMoney)(amount, user.Language));
            canDeposit = false;
        }
        else if (!user.IsIdling()) {
            text = s.mustBeIdling;
            canDeposit = false;
        }
        return { canDeposit, text };
    }
    /**
     * Deposits money into the gang.
     * @param user The user depositing money.
     * @param amount The amount to deposit.
     */
    async Deposit(user, amount) {
        const member = await GangMemberRepository_1.GangMemberRepository.FindByUserId(user.Id);
        if (member?.gangId === this.Id) {
            const depositedAt = new Date();
            await GangDepositCooldownRepository_1.GangDepositCooldownRepository.RecordDeposit(user.Id, depositedAt);
            user.Money -= amount;
            this.Money += amount;
            const nextDepositTime = (0, date_fns_1.addHours)(depositedAt, Gang.TIME_BETWEEN_DEPOSITS);
            const nextDepositAmount = member.depositAmount + amount;
            log_1.Log.Success(`User ${user.Nickname} (Id: ${user.Id}) deposited ${(0, ui_1.formatMoney)(amount, user.Language)} in gang ${this.Name} (Id: ${this.Id})`);
            const leaderMember = this.Members.find(m => m.UserId === this.LeaderId);
            const messageToLeader = {
                [Language_1.Language.English]: `**${user.GetNameWithImage()}** deposited ${(0, ui_1.formatMoney)(amount, Language_1.Language.English)}`,
                [Language_1.Language.Portuguese]: `**${user.GetNameWithImage()}** depositou ${(0, ui_1.formatMoney)(amount, Language_1.Language.Portuguese)}`,
                [Language_1.Language.Spanish]: `**${user.GetNameWithImage()}** depositó ${(0, ui_1.formatMoney)(amount, Language_1.Language.Spanish)}`,
            };
            await Promise.all([
                GangMemberRepository_1.GangMemberRepository.UpdateDeposit(user.Id, this.Id, nextDepositAmount, nextDepositTime),
                Notification_1.Notification.GangDepositAgain(user, nextDepositTime),
                user.Update({
                    money: user.Money,
                }),
                leaderMember && user.Id !== this.LeaderId ? this.ComunicateMember(leaderMember, messageToLeader) : null,
                this.AddExperience(Math.floor(amount * 0.001)),
            ]);
        }
        else {
            log_1.Log.Warning(`User ${user.Nickname} (Id: ${user.Id}) tried to deposit ${(0, ui_1.formatMoney)(amount, user.Language)} but an error occurred (not member)`);
        }
    }
    /**
     * Transfers leadership of the gang to another member.
     * @param currentUser The current leader.
     * @param targetUser The new leader.
     * @returns True if the transfer was successful, false otherwise.
     */
    async TransferLeadership(currentUser, targetUser) {
        if (currentUser.Id !== this.LeaderId) {
            return false; // Only current leader can transfer
        }
        if (currentUser.Id === targetUser.Id) {
            return false; // Cannot transfer to yourself
        }
        const newLeaderMember = this.Members.some(m => m.UserId === targetUser.Id);
        if (!newLeaderMember) {
            return false; // Target must be in the gang
        }
        try {
            const leaderRole = this.Roles.find(r => Gang.LEADER_ROLE_NAMES.includes(r.Name));
            const memberRole = this.Roles.find(r => Gang.MEMBER_ROLE_NAMES.includes(r.Name));
            if (!leaderRole || !memberRole) {
                return false;
            }
            // Change old leader to member
            const demotedCount = await GangMemberRepository_1.GangMemberRepository.UpdateRole(currentUser.Id, this.Id, memberRole.Id);
            if (demotedCount !== 1) {
                log_1.Log.Warning(`Failed to demote old leader ${currentUser.Id} in gang ${this.Name} (Id: ${this.Id}): no membership was updated`);
                return false;
            }
            // Change new leader to leader role
            const promotedCount = await GangMemberRepository_1.GangMemberRepository.UpdateRole(targetUser.Id, this.Id, leaderRole.Id);
            if (promotedCount !== 1) {
                log_1.Log.Warning(`Failed to promote new leader ${targetUser.Id} in gang ${this.Name} (Id: ${this.Id}): no membership was updated`);
                return false;
            }
            // Update Gang's leaderId
            this.LeaderId = targetUser.Id;
            await this.Update();
            await this.LoadMembers();
            const messageToMembers = {
                [Language_1.Language.English]: `**${currentUser.GetNameWithImage()}** transferred the leadership of the gang to **${targetUser.GetNameWithImage()}**.`,
                [Language_1.Language.Portuguese]: `**${currentUser.GetNameWithImage()}** transferiu a liderança da gangue para **${targetUser.GetNameWithImage()}**.`,
                [Language_1.Language.Spanish]: `**${currentUser.GetNameWithImage()}** transfirió el liderazgo de la cuadrilla a **${targetUser.GetNameWithImage()}**.`,
            };
            const promises = this.Members
                .filter(m => m.UserId !== currentUser.Id)
                .map(m => this.ComunicateMember(m, messageToMembers));
            await Promise.all(promises);
            log_1.Log.Success(`Leadership of gang ${this.Name} (Id: ${this.Id}) transferred from ${currentUser.Nickname} (Id: ${currentUser.Id}) to ${targetUser.Nickname} (Id: ${targetUser.Id})`);
            return true;
        }
        catch (err) {
            log_1.Log.Warning(`Failed to transfer leadership of gang ${this.Name} (Id: ${this.Id}) to ${targetUser.Nickname} (Id: ${targetUser.Id}): ${err}`);
            return false;
        }
    }
    /**
     * Allows a user to join an open recruitment gang directly.
     */
    async JoinOpenGang(user) {
        if (this.RecruitmentType !== GangRecruitment_1.GangRecruitmentType.Open) {
            return { success: false, reason: "notOpenRecruitment" };
        }
        const existingMembership = await GangMemberRepository_1.GangMemberRepository.FindByUserId(user.Id);
        if (existingMembership) {
            return { success: false, reason: "alreadyInGang" };
        }
        if (!this.CanAddMember()) {
            return { success: false, reason: "gangFull" };
        }
        if (user.Money < this.GetJoinCost()) {
            return { success: false, reason: "notEnoughMoney" };
        }
        if (await this.GetJoinCooldownEnd(user.Id)) {
            return { success: false, reason: "depositCooldown" };
        }
        const joined = await this.AcceptInvite(user);
        if (joined) {
            await this.NotifyMembersOfRecruitmentJoin(user);
            return { success: true };
        }
        return { success: false, reason: "failedToJoin" };
    }
    /**
     * Submits a join request to an approval-based recruitment gang.
     */
    async ApplyToGang(user, message) {
        if (this.RecruitmentType !== GangRecruitment_1.GangRecruitmentType.Approval) {
            return { success: false, reason: "notApprovalRecruitment" };
        }
        const existingMembership = await GangMemberRepository_1.GangMemberRepository.FindByUserId(user.Id);
        if (existingMembership) {
            return { success: false, reason: "alreadyInGang" };
        }
        if (!this.CanAddMember()) {
            return { success: false, reason: "gangFull" };
        }
        if (user.Money < this.GetJoinCost()) {
            return { success: false, reason: "notEnoughMoney" };
        }
        const activeRequest = await GangJoinRequestsRepository_1.GangJoinRequestsRepository.FindActiveByUser(user.Id);
        if (activeRequest) {
            return { success: false, reason: "alreadyHasPendingRequest" };
        }
        const request = await GangJoinRequestsRepository_1.GangJoinRequestsRepository.CreateRequest(this.Id, user.Id, message);
        if (!request) {
            return { success: false, reason: "alreadyHasPendingRequest" };
        }
        if (await GangMemberRepository_1.GangMemberRepository.FindByUserId(user.Id)) {
            await GangJoinRequestsRepository_1.GangJoinRequestsRepository.UpdateStatusIfCurrent(request.id, GangRecruitment_1.GangJoinRequestStatus.Pending, GangRecruitment_1.GangJoinRequestStatus.Cancelled);
            return { success: false, reason: "alreadyInGang" };
        }
        // Notify Leader and members with canInvite via WebPush
        const recruiterIds = new Set();
        recruiterIds.add(this.LeaderId);
        for (const member of this.Members) {
            const role = this.Roles.find(role => role.Id === member.RoleId);
            if (role?.Permissions.includes(GangPermission.Invite)) {
                recruiterIds.add(member.UserId);
            }
        }
        const pushBody = `${user.Nickname} solicitou entrar para a gangue ${this.Name}!`;
        for (const targetId of recruiterIds) {
            await NotificationHistory_1.NotificationHistory.Record(targetId, pushBody, `gang-join-request:${request.id}:submitted`, Notification_1.NotificationType.Gang);
            await WebPush_1.WebPush.Send(targetId, pushBody);
        }
        return { success: true };
    }
    /**
     * Resolves a pending join request (Accept or Reject).
     * Only the Leader or a member with Invite permission can resolve requests.
     */
    async ResolveJoinRequest(manager, requestId, accept) {
        const request = await GangJoinRequestsRepository_1.GangJoinRequestsRepository.FindById(requestId);
        if (request?.gangId !== this.Id || request.status !== GangRecruitment_1.GangJoinRequestStatus.Pending) {
            return { success: false, reason: "requestNotFound" };
        }
        const isLeader = this.LeaderId === manager.Id;
        const canInvite = this.CanInvite(manager.Id);
        if (!isLeader && !canInvite) {
            return { success: false, reason: "noPermission" };
        }
        if (!accept) {
            const rejected = await GangJoinRequestsRepository_1.GangJoinRequestsRepository.UpdateStatusIfCurrent(requestId, GangRecruitment_1.GangJoinRequestStatus.Pending, GangRecruitment_1.GangJoinRequestStatus.Rejected);
            if (!rejected)
                return { success: false, reason: "requestNotFound" };
            const body = `Sua solicitação para entrar na gangue ${this.Name} foi recusada.`;
            await NotificationHistory_1.NotificationHistory.Record(request.userId, body, `gang-join-request:${requestId}:rejected`, Notification_1.NotificationType.Gang);
            await WebPush_1.WebPush.Send(request.userId, body);
            return { success: true };
        }
        if (!this.CanAddMember()) {
            return { success: false, reason: "gangFull" };
        }
        const applicant = await new User_1.User(request.userId).GetSimpleInfo();
        if (!applicant) {
            return { success: false, reason: "userNotFound" };
        }
        const existingMembership = await GangMemberRepository_1.GangMemberRepository.FindByUserId(applicant.Id);
        if (existingMembership) {
            await GangJoinRequestsRepository_1.GangJoinRequestsRepository.UpdateStatusIfCurrent(requestId, GangRecruitment_1.GangJoinRequestStatus.Pending, GangRecruitment_1.GangJoinRequestStatus.Cancelled);
            return { success: false, reason: "alreadyInGang" };
        }
        if (applicant.Money < this.GetJoinCost()) {
            return { success: false, reason: "applicantNotEnoughMoney" };
        }
        if (await this.GetJoinCooldownEnd(applicant.Id)) {
            return { success: false, reason: "depositCooldown" };
        }
        const accepted = await GangJoinRequestsRepository_1.GangJoinRequestsRepository.UpdateStatusIfCurrent(requestId, GangRecruitment_1.GangJoinRequestStatus.Pending, GangRecruitment_1.GangJoinRequestStatus.Accepted);
        if (!accepted)
            return { success: false, reason: "requestNotFound" };
        const joined = await this.AcceptInvite(applicant);
        if (joined) {
            await this.NotifyMembersOfRecruitmentJoin(applicant);
            const body = `Sua solicitação para entrar na gangue ${this.Name} foi aceita!`;
            await NotificationHistory_1.NotificationHistory.Record(applicant.Id, body, `gang-join-request:${requestId}:accepted`, Notification_1.NotificationType.Gang);
            await WebPush_1.WebPush.Send(applicant.Id, body);
            return { success: true };
        }
        await GangJoinRequestsRepository_1.GangJoinRequestsRepository.UpdateStatusIfCurrent(requestId, GangRecruitment_1.GangJoinRequestStatus.Accepted, GangRecruitment_1.GangJoinRequestStatus.Pending);
        if (await this.GetJoinCooldownEnd(applicant.Id)) {
            return { success: false, reason: "depositCooldown" };
        }
        return { success: false, reason: "failedToJoin" };
    }
    /**
     * Cancels a user's pending join request.
     */
    static async CancelJoinRequest(userId, requestId) {
        if (requestId !== undefined) {
            const req = await GangJoinRequestsRepository_1.GangJoinRequestsRepository.FindById(requestId);
            if (req?.userId !== userId) {
                return { success: false, reason: "requestNotFound" };
            }
            if (req.status !== GangRecruitment_1.GangJoinRequestStatus.Pending) {
                return { success: false, reason: "notPending" };
            }
            const cancelled = await GangJoinRequestsRepository_1.GangJoinRequestsRepository.UpdateStatusIfCurrent(requestId, GangRecruitment_1.GangJoinRequestStatus.Pending, GangRecruitment_1.GangJoinRequestStatus.Cancelled);
            return { success: cancelled, reason: cancelled ? undefined : "notPending" };
        }
        const count = await GangJoinRequestsRepository_1.GangJoinRequestsRepository.CancelUserPendingRequests(userId);
        return { success: count > 0 };
    }
}
exports.Gang = Gang;
exports.Strings = {
    [Language_1.Language.English]: {
        acceptText: "Accept",
        declineText: "Decline",
        invitation: {
            description: (gangName, gangAcronym, joinCost) => `I'm inviting you to join the gang **${gangName}** (${gangAcronym})!\n-# Accepting this invite will cost you **${(0, ui_1.formatMoney)(joinCost, Language_1.Language.English)}**.`,
            footer: "You have 3 minutes to accept or decline the invitation.",
        },
        notEnoughMoney: {
            private: (gangName, gangAcronym, joinCost) => `You don't have enough money to accept the invitation of **${gangName}** (${gangAcronym}). You need **${(0, ui_1.formatMoney)(joinCost, Language_1.Language.English)}**.`,
            channel: (name) => `**${name}** tried to accept the invitation, but doesn't have enough money.`,
        },
        success: {
            private: (gangName, gangAcronym) => `You have successfully joined the gang **${gangName}** (${gangAcronym})!`,
            channel: (name) => `**${name}** has successfully joined the gang!`,
        },
        notSuccess: {
            private: (gangName, gangAcronym) => `Failed to accept the invitation of **${gangName}** (${gangAcronym}). Maybe you are already in a gang?`,
            channel: (name) => `**${name}** failed to accept the invitation.`,
        },
        joinCooldown: {
            private: () => "You can only join a gang 12 hours after your last deposit.",
            channel: (name) => `**${name}** cannot join a gang until 12 hours after their last deposit.`,
        },
        decline: {
            private: (gangName, gangAcronym) => `You declined the invitation of **${gangName}** (${gangAcronym})!`,
            channel: (name) => `**${name}** has declined the invitation!`,
        },
        timeout: {
            private: (gangName, gangAcronym) => `I've invited you to join the gang **${gangName}** (${gangAcronym}), but you didn't respond in time.`,
            channel: (name, gangName, gangAcronym) => `**${name}** did not respond to the invitation to join the gang **${gangName}** (${gangAcronym}).`,
        },
        depositCooldown: `You can deposit again`,
        notEnoughMoneyDeposit: (amount) => `You don't have **${amount}** to deposit`,
        maxDepositReached: (max) => `You can only deposit up to **${max}**`,
        mustBeIdling: `You must be ${emotes_1.EmoteString.Idle} Idling to deposit`,
    },
    [Language_1.Language.Portuguese]: {
        acceptText: "Aceitar",
        declineText: "Recusar",
        invitation: {
            description: (gangName, gangAcronym, joinCost) => `Estou convidando você para entrar na gangue **${gangName}** (${gangAcronym})!\n-# Aceitar este convite custará **${(0, ui_1.formatMoney)(joinCost, Language_1.Language.Portuguese)}**.`,
            footer: "Você tem 3 minutos para aceitar ou recusar o convite.",
        },
        notEnoughMoney: {
            private: (gangName, gangAcronym, joinCost) => `Você não tem dinheiro suficiente para aceitar o convite da gangue **${gangName}** (${gangAcronym}). Você precisa de **${(0, ui_1.formatMoney)(joinCost, Language_1.Language.Portuguese)}**.`,
            channel: (name) => `**${name}** tentou aceitar o convite, mas não tem dinheiro suficiente.`,
        },
        success: {
            private: (gangName, gangAcronym) => `Você entrou com sucesso na gangue **${gangName}** (${gangAcronym})!`,
            channel: (name) => `**${name}** entrou com sucesso na gangue!`,
        },
        notSuccess: {
            private: (gangName, gangAcronym) => `Falha ao aceitar o convite da gangue **${gangName}** (${gangAcronym}). Talvez você já esteja em uma gangue?`,
            channel: (name) => `**${name}** falhou ao aceitar o convite.`,
        },
        joinCooldown: {
            private: () => "Você só pode entrar em uma gangue 12 horas após seu último depósito.",
            channel: (name) => `**${name}** só poderá entrar em uma gangue 12 horas após seu último depósito.`,
        },
        decline: {
            private: (gangName, gangAcronym) => `Você recusou o convite da gangue **${gangName}** (${gangAcronym})!`,
            channel: (name) => `**${name}** recusou o convite!`,
        },
        timeout: {
            private: (gangName, gangAcronym) => `Eu te convidei para entrar na gangue **${gangName}** (${gangAcronym}), mas você não respondeu a tempo.`,
            channel: (name, gangName, gangAcronym) => `**${name}** não respondeu ao convite para entrar na gangue **${gangName}** (${gangAcronym}).`,
        },
        depositCooldown: `Você pode depositar novamente`,
        notEnoughMoneyDeposit: (amount) => `Você não tem **${amount}** para depositar`,
        maxDepositReached: (max) => `Você só pode depositar até **${max}**`,
        mustBeIdling: `Você precisa estar ${emotes_1.EmoteString.Idle} Vadiando para depositar`,
    },
    [Language_1.Language.Spanish]: {
        acceptText: "Aceptar",
        declineText: "Rechazar",
        invitation: {
            description: (gangName, gangAcronym, joinCost) => `Te estoy invitando a unirte a la cuadrilla **${gangName}** (${gangAcronym})!\n-# Aceptar esta invitación te costará **${(0, ui_1.formatMoney)(joinCost, Language_1.Language.Spanish)}**.`,
            footer: "Tienes 3 minutos para aceptar o rechazar la invitación.",
        },
        notEnoughMoney: {
            private: (gangName, gangAcronym, joinCost) => `No tienes suficiente dinero para aceptar la invitación de **${gangName}** (${gangAcronym}). Necesitas **${(0, ui_1.formatMoney)(joinCost, Language_1.Language.Spanish)}**.`,
            channel: (name) => `**${name}** intentó aceptar la invitación, pero no tiene suficiente dinero.`,
        },
        success: {
            private: (gangName, gangAcronym) => `¡Has aceptado con éxito unirte a la cuadrilla **${gangName}** (${gangAcronym})!`,
            channel: (name) => `**${name}** ha aceptado con éxito unirse a la cuadrilla!`,
        },
        notSuccess: {
            private: (gangName, gangAcronym) => `No se pudo aceptar la invitación de **${gangName}** (${gangAcronym}). ¿Quizás ya estás en una cuadrilla?`,
            channel: (name) => `**${name}** falló al aceptar la invitación.`,
        },
        joinCooldown: {
            private: () => "Solo puedes unirte a una cuadrilla 12 horas después de tu último depósito.",
            channel: (name) => `**${name}** solo podrá unirse a una cuadrilla 12 horas después de su último depósito.`,
        },
        decline: {
            private: (gangName, gangAcronym) => `¡Has rechazado la invitación de **${gangName}** (${gangAcronym})!`,
            channel: (name) => `**${name}** rechazó la invitación!`,
        },
        timeout: {
            private: (gangName, gangAcronym) => `Te invité a unirte a la cuadrilla **${gangName}** (${gangAcronym}), pero no respondiste a tiempo.`,
            channel: (name, gangName, gangAcronym) => `**${name}** no respondió a la invitación para unirse a la cuadrilla **${gangName}** (${gangAcronym}).`,
        },
        depositCooldown: `Puedes depositar de nuevo`,
        notEnoughMoneyDeposit: (amount) => `No tienes **${amount}** para depositar`,
        maxDepositReached: (max) => `Solo puedes depositar hasta **${max}**`,
        mustBeIdling: `Debes estar ${emotes_1.EmoteString.Idle} Vagando para depositar`,
    },
};
//# sourceMappingURL=Gang.js.map