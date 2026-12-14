import { EmoteString } from "#bot/utils/emotes";
import { formatMoney } from "#bot/utils/ui";
import { GangRepository } from "#core/repositories/GangRepository";
import { GangMemberRepository } from "#core/repositories/GangMemberRepository";
import { GangDepositCooldownRepository } from "#core/repositories/GangDepositCooldownRepository";
import { GangRoleRepository } from "#core/repositories/GangRoleRepository";
import { UserRepository } from "#core/repositories/UserRepository";
import type { Gangs } from "#core/database/Gangs";
import { GangRecruitmentType, GangJoinRequestStatus } from "#core/types/GangRecruitment";
import { GangJoinRequestsRepository } from "#core/repositories/GangJoinRequestsRepository";
import { WebPush } from "#core/models/WebPush";
import { NotificationHistory } from "#core/models/NotificationHistory";
import { Chat } from "#core/models/Chat";
import { GangBaseId, GangBases } from "#core/types/GangBases";
import { GangColorId } from "#core/types/GangColors";
import { GangImportTiers, type ImportReward } from "#core/types/GangImportPools";
import { BundleId } from "#core/types/Ids";
import type { IDescription } from "#core/types/Interfaces";
import { ItemList } from "#core/types/Items";
import { Log, logger } from "#shared/log";
import { addHours, isFuture } from "date-fns";
import { Language, type Localization } from "./Language";
import { Notification, NotificationType } from "./Notification";
import { User } from "./User";
import { time, TimestampStyles } from "discord.js";

export type GangNotifier = (
	userId: string,
	gangInfo: { name: string; acronym: string; colorId: GangColorId },
	message: string | Record<Language, string>,
	sender?: User,
	specialMessage?: string | Record<Language, string>,
) => Promise<unknown>;

export enum GangPermission {
	Invite,
	Kick,
	Promote,
	EditGang,
	ImportShipments
}

export enum GangImportFailureReason {
	NoBase,
	ActiveImport,
	Cooldown,
	CancelCooldown,
	NotEnoughMoney
}

export interface GangCreateResult {
	gang: Gang | null;
	reason?: "notEnoughMoney" | "alreadyInGang" | "gangExists" | null;
}

export interface GangMember {
	UserId: string;
	Nickname: string;
	PermissionCount: number;
	RoleId: number;
	RoleName: string;
	Deposit: {
		Time: Date;
		Amount: number;
	};
}

export interface GangRole {
	Id: number;
	Name: string;
	Permissions: GangPermission[];
}

export class Gang {
	static Notifier: GangNotifier | null = null;

	Id = 0;
	Name = "";
	Acronym = "";
	Money = 0;
	BaseId = GangBaseId.None;
	Color = GangColorId.Grey;
	Image: string | null = null;
	Description = "";
	Experience = 0;
	Level = 1;
	LeaderId = "";
	RecruitmentType: GangRecruitmentType = GangRecruitmentType.Disabled;
	LastInvestmentRobbery: Date | null = null;
	ImportArrivesAt: Date | null = null;
	LastImportSuccess: Date | null = null;
	LastImportCancelled: Date | null = null;
	CreatedAt = new Date();
	UpdatedAt = new Date();
	Members: GangMember[] = [];
	Roles: GangRole[] = [];

	static readonly IMPORT_COOLDOWN_HOURS = 24; // cooldown after success
	static readonly IMPORT_CANCEL_COOLDOWN_HOURS = 6; // cooldown after cancellation
	static readonly IMPORT_WAIT_HOURS = 24;
	static readonly IMPORT_BASE_SUCCESS_CHANCE = 0.60; // 60% at level 1
	static readonly BASE_COST = 1_000_000;
	static readonly IMPORT_SUCCESS_DECREASE_PER_LEVEL = 0.03; // -3% per level
	static readonly IMPORT_COST_BASE = 150_000;
	static readonly IMPORT_COST_PER_LEVEL = 350_000;
	static readonly IMPORT_CANCEL_REFUND_RATIO = 2 / 3;
	static readonly IMPORT_MIN_REWARDS = 1;
	static readonly IMPORT_MAX_REWARDS = 3;

	static readonly CREATION_COST = 1_000_000;
	static readonly JOIN_COST = 100_000;
	static readonly TIME_BETWEEN_DEPOSITS = 12;
	static readonly MAX_DEPOSIT_PER_DAY = 100_000;

	static readonly LEADER_ROLE_NAMES = ["Leader", "Líder"];
	static readonly MEMBER_ROLE_NAMES = ["Member", "Membro", "Miembro"];
	static readonly RESERVED_ROLE_NAMES = [...Gang.LEADER_ROLE_NAMES, ...Gang.MEMBER_ROLE_NAMES];

	/**
	 * Calculates the maximum number of members based on gang level and base ownership.
	 * @returns The maximum number of members.
	 */
	GetMaxMembers(): number {
		return 9 + this.Level + (this.BaseId === GangBaseId.None ? 0 : 1);
	}

	static GetJoinCostForLevel(level: number): number {
		return Gang.JOIN_COST * level;
	}

	GetJoinCost(): number {
		return Gang.GetJoinCostForLevel(this.Level);
	}

	/**
	 * Checks if a user can be added to the gang.
	 * @returns True if the gang has space for more members, false otherwise.
	 */
	CanAddMember(): boolean {
		return this.Members.length < this.GetMaxMembers();
	}

	/**
	 * Calculates the experience required for the next level.
	 * @param level The current level.
	 * @returns The experience required for the next level.
	 */
	static GetXpForNextLevel(level: number): number {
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
	async AddExperience(xp: number): Promise<boolean> {
		this.Experience += xp;

		const xpNeeded = Gang.GetXpForNextLevel(this.Level);
		let leveledUp = false;

		Log.Success(`Gang ${this.Name} (Id: ${this.Id}) gained ${xp} experience.`);

		if (this.Experience >= xpNeeded && this.Level < 10) { // Max level 10
			this.Level += 1;
			this.Experience -= xpNeeded;
			leveledUp = true;
			Log.Success(`Gang ${this.Name} (Id ${this.Id}) leveled up to level ${this.Level}!`);

			const levelUpMessages = {
				[Language.English]: `**${this.Name}** leveled up to level ${this.Level}!`,
				[Language.Portuguese]: `**${this.Name}** subiu para o nível ${this.Level}!`,
				[Language.Spanish]: `**${this.Name}** ¡ha subido al nivel ${this.Level}!`,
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
	static async Create(
		user: User,
		name: string,
		acronym: string,
		description: string,
		color: GangColorId,
		image: string | null = null,
		recruitmentType: GangRecruitmentType = GangRecruitmentType.Disabled,
	): Promise<GangCreateResult> {
		if (user.Money < Gang.CREATION_COST) {
			return { gang: null, reason: "notEnoughMoney" };
		}

		// Check if user is already in a gang
		const existingMembership = await GangMemberRepository.FindByUserId(user.Id);

		if (existingMembership) {
			return { gang: null, reason: "alreadyInGang" };
		}

		// Check if gang with same name exists
		const existingGang = await GangRepository.FindByName(name);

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
			const gang = await GangRepository.Create({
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
					[Language.English]: "Leader",
					[Language.Portuguese]: "Líder",
					[Language.Spanish]: "Líder",
				},
				member: {
					[Language.English]: "Member",
					[Language.Portuguese]: "Membro",
					[Language.Spanish]: "Miembro",
				},
			};

			// Create leader role
			const leaderRole = await GangRoleRepository.Create({
				gangId: gang.id,
				name: names.leader[user.Language],
				canInvite: true,
				canKick: true,
				canPromote: true,
				canEditGang: true,
				canImportShipments: true,
			});

			// Create member role
			await GangRoleRepository.Create({
				gangId: gang.id,
				name: names.member[user.Language],
				canInvite: false,
				canKick: false,
				canPromote: false,
				canEditGang: false,
				canImportShipments: false,
			});

			// Addleader as member
			await GangMemberRepository.Create({
				gangId: gang.id,
				userId: user.Id,
				roleId: leaderRole.id,
				depositTime: addHours(new Date(), Gang.TIME_BETWEEN_DEPOSITS * 2),
			});
			await GangJoinRequestsRepository.CancelUserPendingRequests(user.Id);

			Log.Success(`User ${user.Nickname} (Id: ${user.Id}) created gang '${name}' (Id: ${gang.id}) for ${formatMoney(Gang.CREATION_COST, Language.English)}.`);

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
			Log.Warning(`Failed to create gang '${name}' for user ${user.Nickname} (Id: ${user.Id}): ${err}`);
			return { gang: null, reason: null };
		}
	}

	/**
	 * Gets a gang by its Id.
	 * @param gangId The Id of the gang.
	 * @returns The gang object, or null if not found.
	 */
	static async GetById(gangId: number): Promise<Gang | null> {
		try {
			const gang = await GangRepository.FindById(gangId);

			if (!gang) {
				return null;
			}

			return Gang.GetInfo(gang);
		}
		catch (err) {
			Log.Warning(`Failed to get gang by Id ${gangId}: ${err}`);
			return null;
		}
	}

	/**
	 * Gets basic gang info without loading members and roles.
	 * Useful for performance when only basic data is needed.
	 * @param gangId The gang Id.
	 * @returns The gang object with basic info, or null if not found.
	 */
	static async GetBasicById(gangId: number): Promise<Gang | null> {
		try {
			const gang = await GangRepository.FindById(gangId);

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
			result.RecruitmentType = gang.recruitmentType ?? GangRecruitmentType.Disabled;
			result.LastInvestmentRobbery = gang.lastInvestmentRobbery;
			result.ImportArrivesAt = gang.shipmentArrivesAt;
			result.LastImportSuccess = gang.lastShipmentSuccess;
			result.LastImportCancelled = gang.lastShipmentCancelled;
			result.CreatedAt = gang.createdAt;
			result.UpdatedAt = gang.updatedAt;

			return result;
		}
		catch (err) {
			Log.Warning(`Failed to get basic gang by Id ${gangId}: ${err}`);
			return null;
		}
	}

	/**
	 * Helper method to populate a Gang object from a Gangs database model.
	 * Loads members and roles.
	 * @param gang The Gangs database model.
	 * @returns The populated Gang object.
	 */
	static async GetInfo(gang: Gangs) {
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
		result.RecruitmentType = gang.recruitmentType ?? GangRecruitmentType.Disabled;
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
	static async GetByUserId(userId: string): Promise<Gang | null> {
		try {
			const membership = await GangMemberRepository.FindByUserId(userId);

			if (!membership) {
				return null;
			}

			return await Gang.GetById(membership.gangId);
		}
		catch (err) {
			Log.Warning(`Failed to get gang for user Id ${userId}: ${err}`);
			return null;
		}
	}

	/**
	 * Checks if a gang with the given name exists.
	 * @param name The name to check.
	 * @returns True if a gang with the name exists, false otherwise.
	 */
	static async CheckGangWithName(name: string): Promise<boolean> {
		try {
			const gang = await GangRepository.FindByName(name);

			return gang !== null;
		}
		catch (err) {
			Log.Warning(`Failed to check gang by name '${name}': ${err}`);
			return false;
		}
	}

	/**
	 * Checks if a gang with the given acronym exists.
	 * @param acronym The acronym to check.
	 * @returns True if a gang with the acronym exists, false otherwise.
	 */
	static async CheckGangWithAcronym(acronym: string): Promise<boolean> {
		try {
			const gang = await GangRepository.FindByAcronym(acronym);

			return gang !== null;
		}
		catch (err) {
			Log.Warning(`Failed to check gang by acronym '${acronym}': ${err}`);
			return false;
		}
	}

	/**
	 * Finds a gang by its name or acronym.
	 * @param name The name or acronym to search for.
	 * @returns The gang object, or null if not found.
	 */
	static async FindByName(name: string): Promise<Gang | null> {
		try {
			const gang = await GangRepository.FindByNameOrAcronym(name, name);

			if (!gang) {
				return null;
			}

			return Gang.GetInfo(gang);
		}
		catch (err) {
			Log.Warning(`Failed to find gang by name '${name}': ${err}`);
			return null;
		}
	}

	/**
	 * Loads the members of the gang from the database.
	 */
	async LoadMembers() {
		try {
			const members = await GangMemberRepository.FindAllByGang(this.Id);

			this.Members = [];

			for (const member of members) {
				const user = await UserRepository.FindById(member.userId, ["id", "nickname"]);

				if (user) {
					const role = await GangRoleRepository.FindById(member.roleId);
					let howManyPermissions = 0;
					if (role?.canInvite) howManyPermissions += 1;
					if (role?.canKick) howManyPermissions += 1;
					if (role?.canPromote) howManyPermissions += 1;
					if (role?.canEditGang) howManyPermissions += 1;
					if (role?.canImportShipments) howManyPermissions += 1;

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

				if (aIsLeader && !bIsLeader) return -1;
				if (!aIsLeader && bIsLeader) return 1;

				return b.PermissionCount - a.PermissionCount;
			});
		}
		catch (err) {
			Log.Warning(`Failed to load members for gang ${this.Name} (Id: ${this.Id}): ${err}`);
		}
	}

	/**
	 * Loads the roles of the gang from the database.
	 */
	async LoadRoles() {
		try {
			const roles = await GangRoleRepository.FindAllByGangId(this.Id);

			this.Roles = [];

			for (const role of roles) {
				const permissions: GangPermission[] = [];

				if (role.canInvite) permissions.push(GangPermission.Invite);
				if (role.canKick) permissions.push(GangPermission.Kick);
				if (role.canPromote) permissions.push(GangPermission.Promote);
				if (role.canEditGang) permissions.push(GangPermission.EditGang);
				if (role.canImportShipments) permissions.push(GangPermission.ImportShipments);

				this.Roles.push({
					Id: role.id,
					Name: role.name,
					Permissions: permissions,
				});
			}
		}
		catch (err) {
			Log.Warning(`Failed to load roles for gang ${this.Name} (Id: ${this.Id}): ${err}`);
		}
	}

	/**
	 * Checks if a user has permission to invite others to the gang.
	 * @param inviterId The Id of the user attempting to invite.
	 * @returns True if the user has permission, false otherwise.
	 */
	CanInvite(inviterId: string) {
		// Check if inviter has permission
		const inviter = this.Members.find(m => m.UserId === inviterId);
		if (!inviter) return false;

		const inviterRole = this.Roles.find(r => r.Id === inviter.RoleId);
		if (!inviterRole) {
			return false;
		}

		return inviterRole.Permissions.includes(GangPermission.Invite);
	}

	async CanInviteUser(targetUser: User): Promise<{ canInvite: boolean; reason?: string }> {
		// Check if target is already in a gang
		const existingMembership = await GangMemberRepository.FindByUserId(targetUser.Id);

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
	async GetJoinCooldownEnd(userId: string): Promise<Date | null> {
		const lastDepositAt = await GangDepositCooldownRepository.FindLastDepositAt(userId);
		if (!lastDepositAt) return null;

		const cooldownEnd = addHours(lastDepositAt, Gang.TIME_BETWEEN_DEPOSITS);
		return isFuture(cooldownEnd) ? cooldownEnd : null;
	}

	/**
	 * Accepts an invite to the gang.
	 * @param user The user accepting the invite.
	 * @returns True if the user successfully joined, false otherwise.
	 */
	async AcceptInvite(user: User): Promise<boolean> {
		try {

			// Check if user is already in a gang
			const existingMembership = await GangMemberRepository.FindByUserId(user.Id);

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
			await GangDepositCooldownRepository.RecordDeposit(user.Id, joinedAt);

			user.Money -= joinCost;
			this.Money += joinCost;

			await Promise.all([
				user.Update({
					money: user.Money,
				}),
				this.Update(),
				GangMemberRepository.Create({
					gangId: this.Id,
					userId: user.Id,
					roleId: memberRole.Id,
					depositTime: addHours(joinedAt, Gang.TIME_BETWEEN_DEPOSITS * 2),
				}),
			]);

			await this.LoadMembers();
			await GangJoinRequestsRepository.CancelUserPendingRequests(user.Id);

			Log.Success(`User ${user.Nickname} (Id: ${user.Id}) joined gang ${this.Name} (Id: ${this.Id})`);
			return true;
		}
		catch (err) {
			Log.Warning(`Failed to add user${user.Nickname} (Id: ${user.Id}) to gang ${this.Name} (Id: ${this.Id}): ${err}`);
			return false;
		}
	}

	/**
	 * Checks if a user has permission to kick others from the gang.
	 * @param kickerId The Id of the user attempting to kick.
	 * @returns True if the user has permission, false otherwise.
	 */
	CanKick(kickerId: string): boolean {
		// Check if kicker has permission
		const kicker = this.Members.find(m => m.UserId === kickerId);
		if (!kicker) return false;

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
	async KickMember(kicker: User, targetUser: User): Promise<boolean> {
		// Cannot kick self
		if (kicker.Id === targetUser.Id) {
			return false;
		}

		// Cannot kick leader
		if (targetUser.Id === this.LeaderId) {
			return false;
		}

		try {
			const deleted = await GangMemberRepository.RemoveFromGang(targetUser.Id, this.Id);

			if (deleted) {
				const kickedMember = this.Members.find(m => m.UserId === targetUser.Id);
				this.Members = this.Members.filter(m => m.UserId !== targetUser.Id);

				Log.Success(`User ${targetUser.Nickname} (Id: ${targetUser.Id}) was kicked from gang ${this.Name} (Id: ${this.Id}) by ${kicker.Nickname} (Id: ${kicker.Id})`);

				await Promise.all([
					this.ComunicateAllMembers({
						[Language.English]: `**${kicker.GetNameWithImage()}** kicked **${targetUser.GetNameWithImage()}** from the gang.`,
						[Language.Portuguese]: `**${kicker.GetNameWithImage()}** expulsou **${targetUser.GetNameWithImage()}** da gangue.`,
						[Language.Spanish]: `**${kicker.GetNameWithImage()}** expulsó a **${targetUser.GetNameWithImage()}** de la cuadrilla.`,
					}),
					this.ComunicateMember(kickedMember!, {
						[Language.English]: `**${kicker.GetNameWithImage()}** kicked you from the gang.`,
						[Language.Portuguese]: `**${kicker.GetNameWithImage()}** expulsou você da gangue.`,
						[Language.Spanish]: `**${kicker.GetNameWithImage()}** te expulsó de la cuadrilla.`,
					}[targetUser.Language]),
					Notification.Dismiss(targetUser.Id, NotificationType.Gang),
				]);
			}

			return !!deleted;

		}
		catch (err) {
			Log.Warning(`Failed to kick user ${targetUser.Nickname} (Id: ${targetUser.Id}) from gang ${this.Name} (Id: ${this.Id}): ${err}`);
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
	async ChangeRole(changerId: string, targetUserId: string, newRoleId: number): Promise<boolean> {
		const target = this.Members.some(m => m.UserId === targetUserId);
		if (!target || changerId === targetUserId || targetUserId === this.LeaderId) {
			return false;
		}

		// Check if changer has permission
		const changer = this.Members.find(m => m.UserId === changerId);
		if (!changer) return false;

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
			await GangMemberRepository.UpdateRole(targetUserId, this.Id, newRoleId);

			await this.LoadMembers();

			Log.Success(`User ${targetUserId} had their role changed to ${newRole.Name} in gang ${this.Name} (Id: ${this.Id}) by ${changerId}`);
			return true;
		}
		catch (err) {
			Log.Warning(`Failed to change role for user ${targetUserId} in gang ${this.Name} (Id: ${this.Id}): ${err}`);
			return false;
		}
	}

	/**
	 * Updates the gang's information in the database.
	 * @returns True if the update was successful, false otherwise.
	 */
	async Update(): Promise<boolean> {
		try {
			await GangRepository.Update(this.Id, {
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
			Log.Warning(`Failed to update gang ${this.Name} (Id: ${this.Id}): ${err}`);
			return false;
		}
	}

	/**
	 * Gets the cost for starting a import.
	 * @returns The cost.
	 */
	GetImportCost(): number {
		return Gang.IMPORT_COST_BASE + (Gang.IMPORT_COST_PER_LEVEL * this.Level);
	}

	/**
	 * Gets the success chance for a import based on gang level.
	 * @returns The success chance (0.0 - 1.0).
	 */
	GetImportSuccessChance(): number {
		const chance = Gang.IMPORT_BASE_SUCCESS_CHANCE - (Gang.IMPORT_SUCCESS_DECREASE_PER_LEVEL * (this.Level - 1));
		return Math.max(0.20, chance); // Min 20%
	}

	/**
	 * Checks if a import is currently active.
	 * @returns True if active, false otherwise.
	 */
	IsImportActive(): boolean {
		return this.ImportArrivesAt !== null;
	}

	/**
	 * Checks if the gang can start a new import.
	 * @returns An object with a boolean and an optional reason.
	 */
	CanStartImport(): { can: boolean; reason?: GangImportFailureReason; cooldownEndsAt?: Date } {
		if (this.BaseId === GangBaseId.None) {
			return { can: false, reason: GangImportFailureReason.NoBase };
		}

		if (this.IsImportActive()) {
			return { can: false, reason: GangImportFailureReason.ActiveImport };
		}

		const successEnd = this.LastImportSuccess && addHours(this.LastImportSuccess, Gang.IMPORT_COOLDOWN_HOURS);
		const cancelEnd = this.LastImportCancelled && addHours(this.LastImportCancelled, Gang.IMPORT_CANCEL_COOLDOWN_HOURS);
		if (successEnd && isFuture(successEnd)) {
			return {
				can: false,
				reason: GangImportFailureReason.Cooldown,
				cooldownEndsAt: cancelEnd && cancelEnd > successEnd ? cancelEnd : successEnd,
			};
		}
		if (cancelEnd && isFuture(cancelEnd)) {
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
		this.ImportArrivesAt = addHours(new Date(), waitHours);
		await this.Update();

		Log.Success(`Gang ${this.Name} (Id: ${this.Id}) started an import. Arrives at: ${this.ImportArrivesAt}`);

		// Schedule resolution
		setTimeout(() => {
			this.ResolveImport().catch(err => Log.Error(`Failed to resolve import for gang ${this.Id}: ${err}`));
		}, waitHours * 3_600_000);
	}

	/**
	 * Cancels the active import and refunds 2/3 of the cost.
	 * @returns The amount refunded.
	 */
	async CancelImport(): Promise<number> {
		if (!this.IsImportActive()) return 0;

		const cost = this.GetImportCost();
		const refund = Math.floor(cost * Gang.IMPORT_CANCEL_REFUND_RATIO);

		this.Money += refund;
		this.ImportArrivesAt = null;
		this.LastImportCancelled = new Date();

		await this.Update();

		Log.Info(`Gang ${this.Name} (Id: ${this.Id}) cancelled their shipment. Refunded: ${refund}`);

		return refund;
	}

	/**
	 * Resolves the active import (success or failure).
	 */
	async ResolveImport() {
		const latestGang = await Gang.GetById(this.Id);
		if (!latestGang?.ImportArrivesAt) return;

		Object.assign(this, latestGang);

		const successChance = this.GetImportSuccessChance();
		const success = Math.random() < successChance;

		const rewardTexts: string[] = [];
		let lastImportSuccessAt: Date | undefined;

		// Notify all members
		const title = {
			[Language.English]: "Gang import",
			[Language.Portuguese]: "Importação da gangue",
			[Language.Spanish]: "Importación de cuadrilla",
		};

		if (success) {
			const tier = GangImportTiers.find(t => this.Level >= t.minLevel && this.Level <= t.maxLevel);
			if (tier) {
				const rewardsCount = Math.floor(Math.random() * (Gang.IMPORT_MAX_REWARDS - Gang.IMPORT_MIN_REWARDS + 1)) + Gang.IMPORT_MIN_REWARDS;
				const selectedRewards: { reward: ImportReward; time: number }[] = [];

				const shuffledPool = [...tier.pool].sort(() => 0.5 - Math.random());
				const selectedPoolItems = shuffledPool.slice(0, rewardsCount);

				for (const reward of selectedPoolItems) {
					const time = reward.time ?? Math.floor(Math.random() * (72 - 24 + 1)) + 24;
					selectedRewards.push({ reward, time });

					const item = ItemList[reward.item];
					rewardTexts.push(`${item.Description[Language.English]} (${reward.quantity ? `x${reward.quantity}` : `${time}h`})`);
				}

				this.LastImportSuccess = new Date();
				lastImportSuccessAt = this.LastImportSuccess;

				for (const member of this.Members) {
					const user = new User(member.UserId);
					await user.GetInfo();
					if (!user) continue;

					// Give items
					for (const sr of selectedRewards) {
						await user.GiveItem(ItemList[sr.reward.item], sr.reward.quantity, sr.time ? sr.time / 24 : undefined);
					}

					// Give 1 day of best gun
					let bestGunText = "";
					if (user.BestGun) {
						await user.GiveItem(ItemList[user.BestGun.Id], undefined, 1);
						const item = ItemList[user.BestGun.Id];
						const emote = item.Skin[user.BestGun.SelectedSkin]?.String || item.Skin[BundleId.Default].String;
						const name = item.Description[user.Language];
						bestGunText = `\n- ${emote} **${name}** (24h) [Bonus]`;
					}

					// Build personalized reward list
					let itemsText = selectedRewards.map(sr => {
						const item = ItemList[sr.reward.item];
						const userItem = user.Items.find(i => i.Id === item.Id);
						const skinId = userItem?.SelectedSkin ?? BundleId.Default;
						const emote = item.Skin[skinId]?.String || item.Skin[BundleId.Default].String;
						const name = item.Description[user.Language];
						const qty = sr.reward.quantity ? `x${sr.reward.quantity}` : `(${sr.time}h)`;
						return `- ${emote} **${name}** ${qty}`;
					}).join("\n");

					if (bestGunText) {
						itemsText += bestGunText;
					}

					const successMessage = {
						[Language.English]: `The gang import has arrived! You received:\n${itemsText}`,
						[Language.Portuguese]: `A importação da gangue chegou! Você recebeu:\n${itemsText}`,
						[Language.Spanish]: `¡La importación de la cuadrilla ha llegado! Has recibido:\n${itemsText}`,
					};

					await this.ComunicateMember(member, successMessage, undefined, title);
				}

				Log.Success(`Gang ${this.Name} (Id: ${this.Id}) import succeeded. Rewards: ${rewardTexts.join(", ")}`);
			}
		}
		else {
			const transport = {
				[GangBaseId.None]: {
					[Language.English]: "shipment",
					[Language.Portuguese]: "carregamento",
					[Language.Spanish]: "cargamento",
				},
				[GangBaseId.Airport]: {
					[Language.English]: "cargo airplane",
					[Language.Portuguese]: "avião de carga",
					[Language.Spanish]: "avión de carga",
				},
				[GangBaseId.Bunker]: {
					[Language.English]: "convoy of trucks",
					[Language.Portuguese]: "comboio de caminhões",
					[Language.Spanish]: "convoy de camiones",
				},
				[GangBaseId.BikeClub]: {
					[Language.English]: "group of bikers",
					[Language.Portuguese]: "grupo de motoqueiros",
					[Language.Spanish]: "grupo de motociclistas",
				},
			}[this.BaseId as GangBaseId];

			const failureMessages = [
				{
					[Language.English]: `The ${transport[Language.English]} was intercepted by the police! All items were lost.`,
					[Language.Portuguese]: `O ${transport[Language.Portuguese]} foi interceptado pela polícia! Todos os itens foram perdidos.`,
					[Language.Spanish]: `¡El ${transport[Language.Spanish]} fue interceptado por la policía! Todos los objetos se perdieron.`,
				},
				{
					[Language.English]: this.BaseId === GangBaseId.Airport
						? `The ${transport[Language.English]} was lost in a heavy storm!`
						: `The ${transport[Language.English]} was involved in a tragic road accident!`,
					[Language.Portuguese]: this.BaseId === GangBaseId.Airport
						? `O ${transport[Language.Portuguese]} se perdeu em uma forte tempestade!`
						: `O ${transport[Language.Portuguese]} se envolveu em um trágico acidente na estrada!`,
					[Language.Spanish]: this.BaseId === GangBaseId.Airport
						? `¡El ${transport[Language.Spanish]} se perdió en una fuerte tormenta!`
						: `¡El ${transport[Language.Spanish]} se vio involucrado en un trágico accidente de carretera!`,
				},
				{
					[Language.English]: `A rival gang hijacked the ${transport[Language.English]}! We've lost everything.`,
					[Language.Portuguese]: `Uma gangue rival sequestrou o ${transport[Language.Portuguese]}! Perdemos tudo.`,
					[Language.Spanish]: `¡Una cuadrilla rival secuestró el ${transport[Language.Spanish]}! Lo hemos perdido todo.`,
				},
				{
					[Language.English]: `The ${transport[Language.English]} was seized by customs due to suspicious paperwork.`,
					[Language.Portuguese]: `O ${transport[Language.Portuguese]} foi apreendido pela alfândega devido a documentos suspeitos.`,
					[Language.Spanish]: `El ${transport[Language.Spanish]} fue incautado por la aduana debido a trámites sospechosos.`,
				},
			];

			const failureMessage = failureMessages[Math.floor(Math.random() * failureMessages.length)];

			for (const member of this.Members) {
				const user = new User(member.UserId);
				await user.GetInfo();
				if (!user) continue;

				await this.ComunicateMember(member, failureMessage, undefined, title);
			}

			Log.Info(`Gang ${this.Name} (Id: ${this.Id}) import failed.`);
		}

		this.ImportArrivesAt = null;
		const updatedAt = new Date();
		this.UpdatedAt = updatedAt;
		await GangRepository.Update(this.Id, {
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
			const gangs = await GangRepository.FindAllWithActiveImport();

			for (const g of gangs) {
				try {
					const gang = await Gang.GetInfo(g);
					if (!gang.ImportArrivesAt) continue;

					const now = new Date();
					const waitMs = gang.ImportArrivesAt.getTime() - now.getTime();

					if (waitMs <= 0) {
						// Already arrived, process now sequentially
						await gang.ResolveImport();
					}
					else {
						// Schedule resolution
						setTimeout(() => {
							gang.ResolveImport().catch(err => logger.warn(`Failed to resolve scheduled import for gang ${gang.Id}: ${err}`));
						}, waitMs);
					}
				}
				catch (err) {
					logger.error(`Error processing gang import for ID ${g.id}: ${err}`);
				}
			}

			logger.info(`Scheduled ${gangs.length} active gang imports.`);
		}
		catch (err) {
			logger.warn(`Failed to schedule active imports: ${err}`);
		}
	}

	async UpdateLastInvestmentRobbery(): Promise<boolean> {
		this.LastInvestmentRobbery = new Date();
		return await this.Update();
	}

	/**
	 * Checks if a user has permission to edit the gang.
	 * @param editorId The Id of the user attempting to edit.
	 * @returns True if the user has permission, false otherwise.
	 */
	CanEdit(editorId: string): boolean {
		const editor = this.Members.find(m => m.UserId === editorId);
		if (!editor) return false;

		const editorRole = this.Roles.find(r => r.Id === editor.RoleId);
		if (!editorRole) return false;

		return editorRole.Permissions.includes(GangPermission.EditGang);
	}

	async BuyBase(userId: string, baseId: number): Promise<"success" | "permission" | "invalidBase" | "unavailable"> {
		if (!this.CanEdit(userId)) return "permission";
		if (!Number.isInteger(baseId) || baseId === GangBaseId.None || !Object.hasOwn(GangBases, baseId)) return "invalidBase";
		return await GangRepository.BuyBase(this.Id, baseId, Gang.BASE_COST) ? "success" : "unavailable";
	}

	/**
	 * Checks if a user has permission to start or cancel imports for the gang.
	 * @param userId The Id of the user.
	 * @returns True if the user is leader or has permission, false otherwise.
	 */
	CanImportShipments(userId: string): boolean {
		if (userId === this.LeaderId) return true;

		const member = this.Members.find(m => m.UserId === userId);
		if (!member) return false;

		const role = this.Roles.find(r => r.Id === member.RoleId);
		if (!role) return false;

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
	async Edit(
		name: string | null,
		acronym: string | null,
		description: string | null,
		color: GangColorId | null,
		image: string | null,
		recruitmentType: GangRecruitmentType | null = null,
	): Promise<boolean> {

		if (name) this.Name = name;
		if (acronym) this.Acronym = acronym;
		if (description) this.Description = description;
		if (color != null) this.Color = color;
		if (image) this.Image = image;
		if (recruitmentType != null) this.RecruitmentType = recruitmentType;

		Log.Success(`Editing gang ${this.Id} with new values: ${name ? `[Name: ${this.Name}]` : ""} ${acronym ? `[Acronym: ${this.Acronym}]` : ""} ${description ? `[Description: ${this.Description}]` : ""} ${color ? `[Color: ${this.Color}]` : ""} ${image ? `[Image: ${this.Image}]` : ""} ${recruitmentType != null ? `[Recruitment type: ${this.RecruitmentType}]` : ""}`);

		return await this.Update();
	}

	/**
	 * Creates a new role in the gang.
	 * @param creatorId The Id of the user creating the role (must be leader).
	 * @param name The name of the new role.
	 * @param permissions The permissions assigned to the role.
	 * @returns True if the role was created successfully, false otherwise.
	 */
	async CreateRole(creatorId: string, name: string, permissions: GangPermission[]): Promise<boolean> {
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
			await GangRoleRepository.Create({
				gangId: this.Id,
				name,
				canInvite: permissions.includes(GangPermission.Invite),
				canKick: permissions.includes(GangPermission.Kick),
				canPromote: permissions.includes(GangPermission.Promote),
				canEditGang: permissions.includes(GangPermission.EditGang),
				canImportShipments: permissions.includes(GangPermission.ImportShipments),
			});

			await this.LoadRoles();

			Log.Success(`Role ${name} created in gang ${this.Name} (Id: ${this.Id}) by ${creatorId}`);
			return true;
		}
		catch (err) {
			Log.Warning(`Failed to create role ${name} for gang ${this.Name} (Id: ${this.Id}): ${err}`);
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
	async EditRole(editorId: string, roleId: number, permissions: GangPermission[], name: string | null): Promise<boolean> {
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
			const role = await GangRoleRepository.FindById(roleId);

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

			Log.Success(`Role ${role.name} (Id: ${roleId}) in gang ${this.Name} (Id: ${this.Id}) was edited by ${editorId}`);
			return true;
		}
		catch (err) {
			Log.Warning(`Failed to edit role ${name} for gang ${this.Name} (Id: ${this.Id}): ${err}`);
			return false;
		}
	}

	/**
	 * Deletes a role from the gang.
	 * @param deleterId The Id of the user deleting the role (must be leader).
	 * @param roleId The Id of the role to delete.
	 * @returns True if the role was deleted successfully, false otherwise.
	 */
	async DeleteRole(deleterId: string, roleId: number): Promise<boolean> {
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
				Log.Warning(`Could not find a default role for gang ${this.Name} (Id: ${this.Id}) during role deletion.`);
				return false;
			}

			// Reassign members with the deleted role to the default role
			await GangMemberRepository.ReassignRole(this.Id, roleId, defaultRole.Id);

			// Delete the role
			await GangRoleRepository.Destroy(roleId);

			// Reload roles and members to reflect changes
			await this.LoadRoles();
			await this.LoadMembers();

			Log.Success(`Role ${roleToDelete.Name} (Id: ${roleId}) from gang ${this.Name} (Id: ${this.Id}) was deleted by ${deleterId}.`);

			return true;
		}
		catch (err) {
			Log.Warning(`Failed to delete role ${roleId} for gang ${this.Name} (Id: ${this.Id}): ${err}`);
			return false;
		}
	}

	/**
	 * Allows a user to leave the gang.
	 * @param user The user leaving the gang.
	 * @returns True if the user left successfully, false otherwise.
	 */
	async LeaveGang(user: User): Promise<boolean> {
		// Leader cannot leave if there are other members
		if (user.Id === this.LeaderId && this.Members.length > 1) {
			return false;
		}

		// If leader is the only member, delete the gang
		if (user.Id === this.LeaderId && this.Members.length === 1) {
			return await this.DeleteGang(user.Id);
		}

		try {
			const deleted = await GangMemberRepository.RemoveFromGang(user.Id, this.Id);

			if (deleted) {
				Log.Success(`User ${user.Nickname} (Id: ${user.Id}) left gang ${this.Name} (Id: ${this.Id})`);

				await Promise.all([
					this.ComunicateAllMembers({
						[Language.English]: `**${user.GetNameWithImage()}** left the gang.`,
						[Language.Portuguese]: `**${user.GetNameWithImage()}** saiu da gangue.`,
						[Language.Spanish]: `**${user.GetNameWithImage()}** dejó la cuadrilla.`,
					}),
					Notification.Dismiss(user.Id, NotificationType.Gang),
				]);

				return true;
			}

			Log.Warning(`User ${user.Nickname} (Id: ${user.Id}) tried to leave gang ${this.Name} (Id: ${this.Id}) but failed.`);
			return false;
		}
		catch (err) {
			Log.Warning(`Failed for user ${user.Nickname} (Id: ${user.Id}) to leave gang ${this.Name} (Id: ${this.Id}): ${err}`);
			return false;
		}
	}

	/**
	 * Deletes the gang.
	 * @param userId The Id of the user deleting the gang (must be leader).
	 * @returns True if the gang was deleted successfully, false otherwise.
	 */
	async DeleteGang(userId: string): Promise<boolean> {
		if (userId !== this.LeaderId) {
			return false;
		}

		try {
			// Remove all members
			await GangMemberRepository.RemoveAllByGangId(this.Id);

			// Remove all roles
			await GangRoleRepository.DestroyAllByGangId(this.Id);

			// Remove gang
			await GangRepository.Destroy(this.Id);

			Log.Success(`Gang ${this.Name} (Id: ${this.Id}) was deleted by ${userId}.`);
			return true;
		}
		catch (err) {
			Log.Warning(`Failed to delete gang ${this.Name} (Id: ${this.Id}): ${err}`);
			return false;
		}
	}

	/**
	 * Generates a visual experience bar for the gang.
	 * @param emoteCount The number of emotes to use for the bar.
	 * @param language The language for formatting.
	 * @returns A string representing the experience bar.
	 */
	GetExpBar(emoteCount: number, language: Language) {
		const exp = Gang.GetXpForNextLevel(this.Level);
		const ratio = this.Experience / exp;

		let emptyBars = Math.round((1 - ratio) * (emoteCount));
		emptyBars = Math.max(0, Math.min(emptyBars, emoteCount));

		const color = {
			left: EmoteString.ExpBarLeftFull,
			center: EmoteString.ExpBarMidFull,
			right: emptyBars === 0 ? EmoteString.ExpBarRightFull : EmoteString.ExpBarRightEmpty,
		};

		if (ratio <= 0) {
			color.left = EmoteString.ExpBarLeftEmpty;
			color.center = EmoteString.ExpBarMidEmpty;
		}

		const bars = color.left + color.center.repeat(emoteCount - emptyBars) + EmoteString.ExpBarMidEmpty.repeat(emptyBars) + color.right;

		if (this.Level === 10) {
			return `${bars} MAX`;
		}

		return `${bars} ${formatMoney(this.Experience, language, "")} / ${formatMoney(exp, language, "")} (${Math.round(ratio * 100)}%)`;
	}

	/**
	 * Checks if a user can send official communications.
	 * @param senderId The Id of the user.
	 * @returns True if the user can communicate, false otherwise.
	 */
	CanCommunicate(senderId: string): boolean {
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
	async OfficialCommunication(sender: User, message: IDescription | string) {
		const chatMessage = (typeof message === "string" ? message : message[sender.Language]).trim();
		if (!chatMessage || chatMessage.length > 4_000) {
			throw new RangeError("Official gang messages must contain between 1 and 4,000 characters.");
		}

		Log.Info(`Gang ${this.Name} (Id: ${this.Id}) official communication from ${sender.Nickname} (Id: ${sender.Id}): ${message}`);

		const result = await this.ComunicateAllMembers(message, sender, {
			[Language.English]: "Official communication",
			[Language.Portuguese]: "Comunicado oficial",
			[Language.Spanish]: "Comunicado oficial",
		});
		await Chat.PostOfficialGangMessage(this.Id, sender.Id, chatMessage);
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
	async ComunicateMember(member: GangMember, message: IDescription | string, sender?: User, specialMessage?: IDescription | string) {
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
	async ComunicateAllMembers(message: IDescription | string, sender?: User, specialMessage?: IDescription | string) {
		const promises: Promise<unknown>[] = [];

		for (const member of this.Members) {
			promises.push(this.ComunicateMember(member, message, sender, specialMessage));
		}

		return await Promise.all(promises);
	}

	async NotifyMembersOfRecruitmentJoin(user: User): Promise<void> {
		const message = {
			[Language.English]: `**${user.GetNameWithImage()}** joined the gang through recruitment.`,
			[Language.Portuguese]: `**${user.GetNameWithImage()}** entrou para a gangue pelo recrutamento.`,
			[Language.Spanish]: `**${user.GetNameWithImage()}** se unió a la cuadrilla mediante el reclutamiento.`,
		} satisfies Record<Language, string>;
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
				promise: WebPush.Send(member.UserId, message[Language.Portuguese]),
			},
		]);
		const results = await Promise.allSettled(
			deliveries.map(delivery => delivery.promise),
		);

		results.forEach((result, index) => {
			if (result.status === "rejected") {
				logger.warn({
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
	GetMemberEmote(member: GangMember): string {
		const isLeader = this.LeaderId == member.UserId;
		const role = this.Roles.find(r => r.Id === member.RoleId);
		let emote = EmoteString.NoPermission;

		if (role?.Permissions?.length === 1) {
			emote = EmoteString.OnePermission;
		}
		else if (role?.Permissions?.length === 2) {
			emote = EmoteString.TwoPermission;
		}
		else if (role?.Permissions?.length === 3) {
			emote = EmoteString.ThreePermission;
		}
		else if (role?.Permissions?.length === 4) {
			emote = EmoteString.FourPermission;
		}
		else if (role?.Permissions?.length === 5) {
			emote = EmoteString.FivePermission;
		}
		if (isLeader) {
			emote = EmoteString.AllPermission;
		}
		return emote;
	}

	/**
	 * Checks if a user can deposit money into the gang.
	 * @param user The user attempting to deposit.
	 * @param amount The amount to deposit.
	 * @returns An object containing whether the deposit is allowed and a reason text.
	 */
	async CanDeposit(user: User, amount: number) {
		const s = Strings[user.Language];
		let canDeposit = true;
		let text = "";

		const member = await GangMemberRepository.FindByUserId(user.Id);

		if (member?.gangId !== this.Id) {
			canDeposit = false;
		}
		else if (member.depositTime > new Date()) {
			text = `${s.depositCooldown} ${time(member.depositTime, TimestampStyles.RelativeTime)}`;
			canDeposit = false;
		}

		const maxDeposit = Gang.MAX_DEPOSIT_PER_DAY * this.Level;

		if (amount > maxDeposit) {
			text = s.maxDepositReached(formatMoney(maxDeposit, user.Language));
			canDeposit = false;
		}

		if (user.Money < amount) {
			text = s.notEnoughMoneyDeposit(formatMoney(amount, user.Language));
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
	async Deposit(user: User, amount: number) {
		const member = await GangMemberRepository.FindByUserId(user.Id);

		if (member?.gangId === this.Id) {
			const depositedAt = new Date();
			await GangDepositCooldownRepository.RecordDeposit(user.Id, depositedAt);

			user.Money -= amount;
			this.Money += amount;
			const nextDepositTime = addHours(depositedAt, Gang.TIME_BETWEEN_DEPOSITS);
			const nextDepositAmount = member.depositAmount + amount;

			Log.Success(`User ${user.Nickname} (Id: ${user.Id}) deposited ${formatMoney(amount, user.Language)} in gang ${this.Name} (Id: ${this.Id})`);

			const leaderMember = this.Members.find(m => m.UserId === this.LeaderId);

			const messageToLeader = {
				[Language.English]: `**${user.GetNameWithImage()}** deposited ${formatMoney(amount, Language.English)}`,
				[Language.Portuguese]: `**${user.GetNameWithImage()}** depositou ${formatMoney(amount, Language.Portuguese)}`,
				[Language.Spanish]: `**${user.GetNameWithImage()}** depositó ${formatMoney(amount, Language.Spanish)}`,
			};

			await Promise.all([
				GangMemberRepository.UpdateDeposit(user.Id, this.Id, nextDepositAmount, nextDepositTime),
				Notification.GangDepositAgain(user, nextDepositTime),
				user.Update({
					money: user.Money,
				}),
				leaderMember && user.Id !== this.LeaderId ? this.ComunicateMember(leaderMember, messageToLeader) : null,
				this.AddExperience(Math.floor(amount * 0.001)),
			]);
		}
		else {
			Log.Warning(`User ${user.Nickname} (Id: ${user.Id}) tried to deposit ${formatMoney(amount, user.Language)} but an error occurred (not member)`);
		}
	}

	/**
	 * Transfers leadership of the gang to another member.
	 * @param currentUser The current leader.
	 * @param targetUser The new leader.
	 * @returns True if the transfer was successful, false otherwise.
	 */
	async TransferLeadership(currentUser: User, targetUser: User): Promise<boolean> {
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
			const demotedCount = await GangMemberRepository.UpdateRole(currentUser.Id, this.Id, memberRole.Id);
			if (demotedCount !== 1) {
				Log.Warning(`Failed to demote old leader ${currentUser.Id} in gang ${this.Name} (Id: ${this.Id}): no membership was updated`);
				return false;
			}

			// Change new leader to leader role
			const promotedCount = await GangMemberRepository.UpdateRole(targetUser.Id, this.Id, leaderRole.Id);
			if (promotedCount !== 1) {
				Log.Warning(`Failed to promote new leader ${targetUser.Id} in gang ${this.Name} (Id: ${this.Id}): no membership was updated`);
				return false;
			}

			// Update Gang's leaderId
			this.LeaderId = targetUser.Id;
			await this.Update();

			await this.LoadMembers();

			const messageToMembers = {
				[Language.English]: `**${currentUser.GetNameWithImage()}** transferred the leadership of the gang to **${targetUser.GetNameWithImage()}**.`,
				[Language.Portuguese]: `**${currentUser.GetNameWithImage()}** transferiu a liderança da gangue para **${targetUser.GetNameWithImage()}**.`,
				[Language.Spanish]: `**${currentUser.GetNameWithImage()}** transfirió el liderazgo de la cuadrilla a **${targetUser.GetNameWithImage()}**.`,
			};

			const promises = this.Members
				.filter(m => m.UserId !== currentUser.Id)
				.map(m => this.ComunicateMember(m, messageToMembers));

			await Promise.all(promises);

			Log.Success(`Leadership of gang ${this.Name} (Id: ${this.Id}) transferred from ${currentUser.Nickname} (Id: ${currentUser.Id}) to ${targetUser.Nickname} (Id: ${targetUser.Id})`);

			return true;
		}
		catch (err) {
			Log.Warning(`Failed to transfer leadership of gang ${this.Name} (Id: ${this.Id}) to ${targetUser.Nickname} (Id: ${targetUser.Id}): ${err}`);
			return false;
		}
	}

	/**
	 * Allows a user to join an open recruitment gang directly.
	 */
	async JoinOpenGang(user: User): Promise<{ success: boolean; reason?: string }> {
		if (this.RecruitmentType !== GangRecruitmentType.Open) {
			return { success: false, reason: "notOpenRecruitment" };
		}
		const existingMembership = await GangMemberRepository.FindByUserId(user.Id);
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
	async ApplyToGang(user: User, message?: string): Promise<{ success: boolean; reason?: string }> {
		if (this.RecruitmentType !== GangRecruitmentType.Approval) {
			return { success: false, reason: "notApprovalRecruitment" };
		}
		const existingMembership = await GangMemberRepository.FindByUserId(user.Id);
		if (existingMembership) {
			return { success: false, reason: "alreadyInGang" };
		}
		if (!this.CanAddMember()) {
			return { success: false, reason: "gangFull" };
		}
		if (user.Money < this.GetJoinCost()) {
			return { success: false, reason: "notEnoughMoney" };
		}
		const activeRequest = await GangJoinRequestsRepository.FindActiveByUser(user.Id);
		if (activeRequest) {
			return { success: false, reason: "alreadyHasPendingRequest" };
		}

		const request = await GangJoinRequestsRepository.CreateRequest(this.Id, user.Id, message);
		if (!request) {
			return { success: false, reason: "alreadyHasPendingRequest" };
		}
		if (await GangMemberRepository.FindByUserId(user.Id)) {
			await GangJoinRequestsRepository.UpdateStatusIfCurrent(
				request.id,
				GangJoinRequestStatus.Pending,
				GangJoinRequestStatus.Cancelled,
			);
			return { success: false, reason: "alreadyInGang" };
		}

		// Notify Leader and members with canInvite via WebPush
		const recruiterIds = new Set<string>();
		recruiterIds.add(this.LeaderId);
		for (const member of this.Members) {
			const role = this.Roles.find(role => role.Id === member.RoleId);
			if (role?.Permissions.includes(GangPermission.Invite)) {
				recruiterIds.add(member.UserId);
			}
		}

		const pushBody = `${user.Nickname} solicitou entrar para a gangue ${this.Name}!`;
		for (const targetId of recruiterIds) {
			await NotificationHistory.Record(targetId, pushBody, `gang-join-request:${request.id}:submitted`, NotificationType.Gang);
			await WebPush.Send(targetId, pushBody);
		}

		return { success: true };
	}

	/**
	 * Resolves a pending join request (Accept or Reject).
	 * Only the Leader or a member with Invite permission can resolve requests.
	 */
	async ResolveJoinRequest(manager: User, requestId: number, accept: boolean): Promise<{
		success: boolean;
		reason?: string
	}> {
		const request = await GangJoinRequestsRepository.FindById(requestId);
		if (request?.gangId !== this.Id || request.status !== GangJoinRequestStatus.Pending) {
			return { success: false, reason: "requestNotFound" };
		}

		const isLeader = this.LeaderId === manager.Id;
		const canInvite = this.CanInvite(manager.Id);
		if (!isLeader && !canInvite) {
			return { success: false, reason: "noPermission" };
		}

		if (!accept) {
			const rejected = await GangJoinRequestsRepository.UpdateStatusIfCurrent(
				requestId,
				GangJoinRequestStatus.Pending,
				GangJoinRequestStatus.Rejected,
			);
			if (!rejected) return { success: false, reason: "requestNotFound" };
			const body = `Sua solicitação para entrar na gangue ${this.Name} foi recusada.`;
			await NotificationHistory.Record(request.userId, body, `gang-join-request:${requestId}:rejected`, NotificationType.Gang);
			await WebPush.Send(request.userId, body);
			return { success: true };
		}

		if (!this.CanAddMember()) {
			return { success: false, reason: "gangFull" };
		}

		const applicant = await new User(request.userId).GetSimpleInfo();
		if (!applicant) {
			return { success: false, reason: "userNotFound" };
		}

		const existingMembership = await GangMemberRepository.FindByUserId(applicant.Id);
		if (existingMembership) {
			await GangJoinRequestsRepository.UpdateStatusIfCurrent(
				requestId,
				GangJoinRequestStatus.Pending,
				GangJoinRequestStatus.Cancelled,
			);
			return { success: false, reason: "alreadyInGang" };
		}

		if (applicant.Money < this.GetJoinCost()) {
			return { success: false, reason: "applicantNotEnoughMoney" };
		}
		if (await this.GetJoinCooldownEnd(applicant.Id)) {
			return { success: false, reason: "depositCooldown" };
		}

		const accepted = await GangJoinRequestsRepository.UpdateStatusIfCurrent(
			requestId,
			GangJoinRequestStatus.Pending,
			GangJoinRequestStatus.Accepted,
		);
		if (!accepted) return { success: false, reason: "requestNotFound" };

		const joined = await this.AcceptInvite(applicant);
		if (joined) {
			await this.NotifyMembersOfRecruitmentJoin(applicant);
			const body = `Sua solicitação para entrar na gangue ${this.Name} foi aceita!`;
			await NotificationHistory.Record(applicant.Id, body, `gang-join-request:${requestId}:accepted`, NotificationType.Gang);
			await WebPush.Send(applicant.Id, body);
			return { success: true };
		}

		await GangJoinRequestsRepository.UpdateStatusIfCurrent(
			requestId,
			GangJoinRequestStatus.Accepted,
			GangJoinRequestStatus.Pending,
		);
		if (await this.GetJoinCooldownEnd(applicant.Id)) {
			return { success: false, reason: "depositCooldown" };
		}
		return { success: false, reason: "failedToJoin" };
	}

	/**
	 * Cancels a user's pending join request.
	 */
	static async CancelJoinRequest(userId: string, requestId?: number): Promise<{ success: boolean; reason?: string }> {
		if (requestId !== undefined) {
			const req = await GangJoinRequestsRepository.FindById(requestId);
			if (req?.userId !== userId) {
				return { success: false, reason: "requestNotFound" };
			}
			if (req.status !== GangJoinRequestStatus.Pending) {
				return { success: false, reason: "notPending" };
			}
			const cancelled = await GangJoinRequestsRepository.UpdateStatusIfCurrent(
				requestId,
				GangJoinRequestStatus.Pending,
				GangJoinRequestStatus.Cancelled,
			);
			return { success: cancelled, reason: cancelled ? undefined : "notPending" };
		}
		const count = await GangJoinRequestsRepository.CancelUserPendingRequests(userId);
		return { success: count > 0 };
	}
}

export const Strings = {
	[Language.English]: {
		acceptText: "Accept",
		declineText: "Decline",
		invitation: {
			description: (gangName: string, gangAcronym: string, joinCost: number) => `I'm inviting you to join the gang **${gangName}** (${gangAcronym})!\n-# Accepting this invite will cost you **${formatMoney(joinCost, Language.English)}**.`,
			footer: "You have 3 minutes to accept or decline the invitation.",
		},
		notEnoughMoney: {
			private: (gangName: string, gangAcronym: string, joinCost: number) => `You don't have enough money to accept the invitation of **${gangName}** (${gangAcronym}). You need **${formatMoney(joinCost, Language.English)}**.`,
			channel: (name: string) => `**${name}** tried to accept the invitation, but doesn't have enough money.`,
		},
		success: {
			private: (gangName: string, gangAcronym: string) => `You have successfully joined the gang **${gangName}** (${gangAcronym})!`,
			channel: (name: string) => `**${name}** has successfully joined the gang!`,
		},
		notSuccess: {
			private: (gangName: string, gangAcronym: string) => `Failed to accept the invitation of **${gangName}** (${gangAcronym}). Maybe you are already in a gang?`,
			channel: (name: string) => `**${name}** failed to accept the invitation.`,
		},
		joinCooldown: {
			private: () => "You can only join a gang 12 hours after your last deposit.",
			channel: (name: string) => `**${name}** cannot join a gang until 12 hours after their last deposit.`,
		},
		decline: {
			private: (gangName: string, gangAcronym: string) => `You declined the invitation of **${gangName}** (${gangAcronym})!`,
			channel: (name: string) => `**${name}** has declined the invitation!`,
		},
		timeout: {
			private: (gangName: string, gangAcronym: string) => `I've invited you to join the gang **${gangName}** (${gangAcronym}), but you didn't respond in time.`,
			channel: (name: string, gangName: string, gangAcronym: string) => `**${name}** did not respond to the invitation to join the gang **${gangName}** (${gangAcronym}).`,
		},
		depositCooldown: `You can deposit again`,
		notEnoughMoneyDeposit: (amount: string) => `You don't have **${amount}** to deposit`,
		maxDepositReached: (max: string) => `You can only deposit up to **${max}**`,
		mustBeIdling: `You must be ${EmoteString.Idle} Idling to deposit`,
	},
	[Language.Portuguese]: {
		acceptText: "Aceitar",
		declineText: "Recusar",
		invitation: {
			description: (gangName: string, gangAcronym: string, joinCost: number) => `Estou convidando você para entrar na gangue **${gangName}** (${gangAcronym})!\n-# Aceitar este convite custará **${formatMoney(joinCost, Language.Portuguese)}**.`,
			footer: "Você tem 3 minutos para aceitar ou recusar o convite.",
		},
		notEnoughMoney: {
			private: (gangName: string, gangAcronym: string, joinCost: number) => `Você não tem dinheiro suficiente para aceitar o convite da gangue **${gangName}** (${gangAcronym}). Você precisa de **${formatMoney(joinCost, Language.Portuguese)}**.`,
			channel: (name: string) => `**${name}** tentou aceitar o convite, mas não tem dinheiro suficiente.`,
		},
		success: {
			private: (gangName: string, gangAcronym: string) => `Você entrou com sucesso na gangue **${gangName}** (${gangAcronym})!`,
			channel: (name: string) => `**${name}** entrou com sucesso na gangue!`,
		},
		notSuccess: {
			private: (gangName: string, gangAcronym: string) => `Falha ao aceitar o convite da gangue **${gangName}** (${gangAcronym}). Talvez você já esteja em uma gangue?`,
			channel: (name: string) => `**${name}** falhou ao aceitar o convite.`,
		},
		joinCooldown: {
			private: () => "Você só pode entrar em uma gangue 12 horas após seu último depósito.",
			channel: (name: string) => `**${name}** só poderá entrar em uma gangue 12 horas após seu último depósito.`,
		},
		decline: {
			private: (gangName: string, gangAcronym: string) => `Você recusou o convite da gangue **${gangName}** (${gangAcronym})!`,
			channel: (name: string) => `**${name}** recusou o convite!`,
		},
		timeout: {
			private: (gangName: string, gangAcronym: string) => `Eu te convidei para entrar na gangue **${gangName}** (${gangAcronym}), mas você não respondeu a tempo.`,
			channel: (name: string, gangName: string, gangAcronym: string) => `**${name}** não respondeu ao convite para entrar na gangue **${gangName}** (${gangAcronym}).`,
		},
		depositCooldown: `Você pode depositar novamente`,
		notEnoughMoneyDeposit: (amount: string) => `Você não tem **${amount}** para depositar`,
		maxDepositReached: (max: string) => `Você só pode depositar até **${max}**`,
		mustBeIdling: `Você precisa estar ${EmoteString.Idle} Vadiando para depositar`,
	},
	[Language.Spanish]: {
		acceptText: "Aceptar",
		declineText: "Rechazar",
		invitation: {
			description: (gangName: string, gangAcronym: string, joinCost: number) => `Te estoy invitando a unirte a la cuadrilla **${gangName}** (${gangAcronym})!\n-# Aceptar esta invitación te costará **${formatMoney(joinCost, Language.Spanish)}**.`,
			footer: "Tienes 3 minutos para aceptar o rechazar la invitación.",
		},
		notEnoughMoney: {
			private: (gangName: string, gangAcronym: string, joinCost: number) => `No tienes suficiente dinero para aceptar la invitación de **${gangName}** (${gangAcronym}). Necesitas **${formatMoney(joinCost, Language.Spanish)}**.`,
			channel: (name: string) => `**${name}** intentó aceptar la invitación, pero no tiene suficiente dinero.`,
		},
		success: {
			private: (gangName: string, gangAcronym: string) => `¡Has aceptado con éxito unirte a la cuadrilla **${gangName}** (${gangAcronym})!`,
			channel: (name: string) => `**${name}** ha aceptado con éxito unirse a la cuadrilla!`,
		},
		notSuccess: {
			private: (gangName: string, gangAcronym: string) => `No se pudo aceptar la invitación de **${gangName}** (${gangAcronym}). ¿Quizás ya estás en una cuadrilla?`,
			channel: (name: string) => `**${name}** falló al aceptar la invitación.`,
		},
		joinCooldown: {
			private: () => "Solo puedes unirte a una cuadrilla 12 horas después de tu último depósito.",
			channel: (name: string) => `**${name}** solo podrá unirse a una cuadrilla 12 horas después de su último depósito.`,
		},
		decline: {
			private: (gangName: string, gangAcronym: string) => `¡Has rechazado la invitación de **${gangName}** (${gangAcronym})!`,
			channel: (name: string) => `**${name}** rechazó la invitación!`,
		},
		timeout: {
			private: (gangName: string, gangAcronym: string) => `Te invité a unirte a la cuadrilla **${gangName}** (${gangAcronym}), pero no respondiste a tiempo.`,
			channel: (name: string, gangName: string, gangAcronym: string) => `**${name}** no respondió a la invitación para unirse a la cuadrilla **${gangName}** (${gangAcronym}).`,
		},
		depositCooldown: `Puedes depositar de nuevo`,
		notEnoughMoneyDeposit: (amount: string) => `No tienes **${amount}** para depositar`,
		maxDepositReached: (max: string) => `Solo puedes depositar hasta **${max}**`,
		mustBeIdling: `Debes estar ${EmoteString.Idle} Vagando para depositar`,
	},
} as const satisfies Localization;