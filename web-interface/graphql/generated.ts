/* eslint-disable */
// @ts-nocheck
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

export type ActiveInvestment = {
  __typename?: 'ActiveInvestment';
  accumulatedYield: Scalars['Float']['output'];
  defense: Scalars['Int']['output'];
  expiresAt: Scalars['String']['output'];
  hasHenchman: Scalars['Boolean']['output'];
  henchmanEndsAt?: Maybe<Scalars['String']['output']>;
  henchmanHospitalized: Scalars['Boolean']['output'];
  id: Scalars['Int']['output'];
  notifyYield: Scalars['Boolean']['output'];
};

export type AdminAuditEntry = {
  __typename?: 'AdminAuditEntry';
  actionId: Scalars['Int']['output'];
  adminAvatarUrl?: Maybe<Scalars['String']['output']>;
  adminBrowser?: Maybe<Scalars['String']['output']>;
  adminDeviceType?: Maybe<Scalars['String']['output']>;
  adminId: Scalars['ID']['output'];
  adminIpAddress?: Maybe<Scalars['String']['output']>;
  adminName: Scalars['String']['output'];
  adminOperatingSystem?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  newValue: Scalars['String']['output'];
  previousValue: Scalars['String']['output'];
  targetGangId?: Maybe<Scalars['ID']['output']>;
  targetGangName?: Maybe<Scalars['String']['output']>;
  targetSettingId?: Maybe<Scalars['Int']['output']>;
  targetUserAvatarUrl?: Maybe<Scalars['String']['output']>;
  targetUserId?: Maybe<Scalars['ID']['output']>;
  targetUserName?: Maybe<Scalars['String']['output']>;
};

export type AdminAuditLogPage = {
  __typename?: 'AdminAuditLogPage';
  entries: Array<AdminAuditEntry>;
  total: Scalars['Int']['output'];
};

export type AlmsStatus = {
  __typename?: 'AlmsStatus';
  canGive: Scalars['Boolean']['output'];
  value: Scalars['Float']['output'];
};

export type AuthUser = {
  __typename?: 'AuthUser';
  avatar?: Maybe<Scalars['String']['output']>;
  gangId?: Maybe<Scalars['Int']['output']>;
  role: Role;
  situationId: Scalars['Int']['output'];
  userId: Scalars['ID']['output'];
  username: Scalars['String']['output'];
};

export type BadgeCatalog = {
  __typename?: 'BadgeCatalog';
  deprecated: Array<BadgeCatalogEntry>;
  seasonal: Array<BadgeCatalogEntry>;
  special: Array<BadgeCatalogEntry>;
};

export type BadgeCatalogEntry = {
  __typename?: 'BadgeCatalogEntry';
  description: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type BarStatus = {
  __typename?: 'BarStatus';
  canDrink: Scalars['Boolean']['output'];
  drunkCount: Scalars['Int']['output'];
  happyHour: Scalars['Boolean']['output'];
  happyHourRecord: Scalars['Int']['output'];
  normalRecord: Scalars['Int']['output'];
  sessionDrinkCount: Scalars['Int']['output'];
};

export type CasinoPlayResult = {
  __typename?: 'CasinoPlayResult';
  amount?: Maybe<Scalars['Float']['output']>;
  message: Scalars['String']['output'];
  money: Scalars['Float']['output'];
  prize?: Maybe<Scalars['Float']['output']>;
  resultSide?: Maybe<Scalars['String']['output']>;
  selectedSide?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
  won?: Maybe<Scalars['Boolean']['output']>;
};

export type CasinoStatus = {
  __typename?: 'CasinoStatus';
  money: Scalars['Float']['output'];
};

export type ChatMessage = {
  __typename?: 'ChatMessage';
  canIgnore: Scalars['Boolean']['output'];
  content: Scalars['String']['output'];
  createdAt: Scalars['String']['output'];
  gangId?: Maybe<Scalars['ID']['output']>;
  gangRole?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isIgnored: Scalars['Boolean']['output'];
  isOfficial: Scalars['Boolean']['output'];
  promotedAt?: Maybe<Scalars['String']['output']>;
  recipientId?: Maybe<Scalars['ID']['output']>;
  scope: ChatScope;
  senderAvatarDecoration: Scalars['String']['output'];
  senderAvatarUrl?: Maybe<Scalars['String']['output']>;
  senderId: Scalars['ID']['output'];
  senderNickname?: Maybe<Scalars['String']['output']>;
};

export type ChatMessagesPage = {
  __typename?: 'ChatMessagesPage';
  activePin?: Maybe<GlobalChatPin>;
  canSend: Scalars['Boolean']['output'];
  hasMore: Scalars['Boolean']['output'];
  messages: Array<ChatMessage>;
};

export type ChatReport = {
  __typename?: 'ChatReport';
  createdAt: Scalars['String']['output'];
  gangId?: Maybe<Scalars['ID']['output']>;
  id: Scalars['ID']['output'];
  messageId: Scalars['ID']['output'];
  reason: Scalars['String']['output'];
  reporterId: Scalars['ID']['output'];
  resolvedAt?: Maybe<Scalars['String']['output']>;
  scope: ChatScope;
  senderId: Scalars['ID']['output'];
  snapshotContent: Scalars['String']['output'];
  status: ChatReportStatus;
};

export type ChatReportPage = {
  __typename?: 'ChatReportPage';
  entries: Array<ChatReport>;
  total: Scalars['Int']['output'];
};

export enum ChatReportStatus {
  Dismissed = 'DISMISSED',
  Pending = 'PENDING',
  Resolved = 'RESOLVED'
}

export enum ChatScope {
  Gang = 'GANG',
  Global = 'GLOBAL',
  Private = 'PRIVATE'
}

export type ChatSendResult = {
  __typename?: 'ChatSendResult';
  chatMessage?: Maybe<ChatMessage>;
  message: Scalars['String']['output'];
  specialCoinBalance?: Maybe<Scalars['Float']['output']>;
  success: Scalars['Boolean']['output'];
};

export type ChatUnreadCounts = {
  __typename?: 'ChatUnreadCounts';
  gang: Scalars['Int']['output'];
  global: Scalars['Int']['output'];
  private: Scalars['Int']['output'];
};

export type ClassCount = {
  __typename?: 'ClassCount';
  classId: Scalars['Int']['output'];
  count: Scalars['Int']['output'];
};

export type CurrentSeasonInfo = {
  __typename?: 'CurrentSeasonInfo';
  season: Scalars['Int']['output'];
  startDate: Scalars['String']['output'];
};

export type DashboardItemPopularity = {
  __typename?: 'DashboardItemPopularity';
  itemId: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  userCount: Scalars['Int']['output'];
};

export type DashboardSnapshot = {
  __typename?: 'DashboardSnapshot';
  activeUsers?: Maybe<Scalars['Int']['output']>;
  allUsers?: Maybe<Scalars['Int']['output']>;
  beatUpCount: Scalars['Int']['output'];
  casinoCount: Scalars['Int']['output'];
  classCounts?: Maybe<Array<ClassCount>>;
  date: Scalars['String']['output'];
  englishCount: Scalars['Int']['output'];
  hospitalCount: Scalars['Int']['output'];
  id?: Maybe<Scalars['ID']['output']>;
  idleCount: Scalars['Int']['output'];
  jobCount: Scalars['Int']['output'];
  portugueseCount: Scalars['Int']['output'];
  prisonCount: Scalars['Int']['output'];
  robberyCount: Scalars['Int']['output'];
  scavengeCount: Scalars['Int']['output'];
  spanishCount: Scalars['Int']['output'];
  totalGangs: Scalars['Int']['output'];
  totalPlayers: Scalars['Int']['output'];
};

export type DashboardStats = {
  __typename?: 'DashboardStats';
  activeUsers: Scalars['Int']['output'];
  allUsers: Scalars['Int']['output'];
  bankVaultValue: Scalars['Float']['output'];
  beatUpCount: Scalars['Int']['output'];
  casinoCount: Scalars['Int']['output'];
  casinoVaultValue: Scalars['Float']['output'];
  classCounts: Array<ClassCount>;
  date: Scalars['String']['output'];
  englishCount: Scalars['Int']['output'];
  hospitalCount: Scalars['Int']['output'];
  idleCount: Scalars['Int']['output'];
  jobCount: Scalars['Int']['output'];
  portugueseCount: Scalars['Int']['output'];
  prisonCount: Scalars['Int']['output'];
  robberyCount: Scalars['Int']['output'];
  scavengeCount: Scalars['Int']['output'];
  spanishCount: Scalars['Int']['output'];
  totalGangs: Scalars['Int']['output'];
  totalPlayers: Scalars['Int']['output'];
};

export type DeadUser = {
  __typename?: 'DeadUser';
  avatarDecoration?: Maybe<Scalars['String']['output']>;
  avatarUrl?: Maybe<Scalars['String']['output']>;
  class: Scalars['Int']['output'];
  deadUntil: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  nickname: Scalars['String']['output'];
};

export type DrinkAtBarResult = {
  __typename?: 'DrinkAtBarResult';
  beverage?: Maybe<Scalars['String']['output']>;
  drinkCount: Scalars['Int']['output'];
  drunkCount: Scalars['Int']['output'];
  happyHour: Scalars['Boolean']['output'];
  happyHourRecord: Scalars['Int']['output'];
  hospitalTime?: Maybe<Scalars['String']['output']>;
  hospitalized: Scalars['Boolean']['output'];
  message: Scalars['String']['output'];
  normalRecord: Scalars['Int']['output'];
  sensation?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type Event = {
  __typename?: 'Event';
  id: Scalars['Int']['output'];
  isActive: Scalars['Boolean']['output'];
  periodEnd: Scalars['String']['output'];
  periodStart: Scalars['String']['output'];
  type: Scalars['Int']['output'];
  value: Scalars['Float']['output'];
};

export type EventMutationResult = {
  __typename?: 'EventMutationResult';
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
};

export type FriendProfile = {
  __typename?: 'FriendProfile';
  acceptedAt?: Maybe<Scalars['String']['output']>;
  avatarDecoration: Scalars['String']['output'];
  avatarUrl?: Maybe<Scalars['String']['output']>;
  friendshipMode: FriendshipMode;
  lastWebSeenAt?: Maybe<Scalars['String']['output']>;
  nickname?: Maybe<Scalars['String']['output']>;
  userId: Scalars['ID']['output'];
};

export type FriendRequest = {
  __typename?: 'FriendRequest';
  avatarDecoration: Scalars['String']['output'];
  avatarUrl?: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['String']['output'];
  nickname?: Maybe<Scalars['String']['output']>;
  requestId: Scalars['ID']['output'];
  userId: Scalars['ID']['output'];
};

export enum FriendRequestAction {
  Accept = 'ACCEPT',
  Cancel = 'CANCEL',
  Reject = 'REJECT'
}

export enum FriendshipMode {
  Aggressive = 'AGGRESSIVE',
  Peaceful = 'PEACEFUL'
}

export type FriendshipsPage = {
  __typename?: 'FriendshipsPage';
  friendCount: Scalars['Int']['output'];
  friendLimit: Scalars['Int']['output'];
  friends: Array<FriendProfile>;
  ignoredUsers: Array<IgnoredUser>;
  incoming: Array<FriendRequest>;
  lastWebSeenAt?: Maybe<Scalars['String']['output']>;
  mode: FriendshipMode;
  modeUnlocksAt?: Maybe<Scalars['String']['output']>;
  outgoing: Array<FriendRequest>;
};

export type GangBaseInfo = {
  __typename?: 'GangBaseInfo';
  id: Scalars['Int']['output'];
  modifierAttack?: Maybe<Scalars['Float']['output']>;
  modifierDefense?: Maybe<Scalars['Float']['output']>;
  modifierPrisonEscape?: Maybe<Scalars['Float']['output']>;
  name: Scalars['String']['output'];
};

export type GangBaseOption = {
  __typename?: 'GangBaseOption';
  description: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  modifierAttack?: Maybe<Scalars['Float']['output']>;
  modifierDefense?: Maybe<Scalars['Float']['output']>;
  modifierPrisonEscape?: Maybe<Scalars['Float']['output']>;
  name: Scalars['String']['output'];
};

export type GangDetail = {
  __typename?: 'GangDetail';
  acronym: Scalars['String']['output'];
  availableBases: Array<GangBaseOption>;
  base?: Maybe<GangBaseInfo>;
  baseCost: Scalars['Float']['output'];
  canBuyBase: Scalars['Boolean']['output'];
  canImport: Scalars['Boolean']['output'];
  canStartImport?: Maybe<Scalars['Boolean']['output']>;
  canViewShipmentInfo: Scalars['Boolean']['output'];
  color: Scalars['String']['output'];
  createdAt: Scalars['String']['output'];
  description: Scalars['String']['output'];
  experience: Scalars['Int']['output'];
  heistTarget: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  imageUrl?: Maybe<Scalars['String']['output']>;
  importCooldownEndsAt?: Maybe<Scalars['String']['output']>;
  importCost?: Maybe<Scalars['Float']['output']>;
  importSuccessChance?: Maybe<Scalars['Float']['output']>;
  leaderAvatarUrl?: Maybe<Scalars['String']['output']>;
  leaderId: Scalars['ID']['output'];
  leaderNickname?: Maybe<Scalars['String']['output']>;
  level: Scalars['Int']['output'];
  maxDepositAmount: Scalars['Float']['output'];
  members: Array<GangMemberInfo>;
  money: Scalars['Float']['output'];
  name: Scalars['String']['output'];
  recruitmentType: GangRecruitmentType;
  roles: Array<GangRoleInfo>;
  shipmentArrivesAt?: Maybe<Scalars['String']['output']>;
  shipmentStartedAt?: Maybe<Scalars['String']['output']>;
  xpForNextLevel: Scalars['Int']['output'];
};

export type GangInfo = {
  __typename?: 'GangInfo';
  color: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  imageUrl?: Maybe<Scalars['String']['output']>;
  level: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  role: Scalars['String']['output'];
};

export type GangInvite = {
  __typename?: 'GangInvite';
  gangAcronym: Scalars['String']['output'];
  gangId: Scalars['ID']['output'];
  gangName: Scalars['String']['output'];
  joinCost: Scalars['Float']['output'];
  notificationId: Scalars['ID']['output'];
};

export type GangJoinRequest = {
  __typename?: 'GangJoinRequest';
  createdAt: Scalars['String']['output'];
  gangAcronym: Scalars['String']['output'];
  gangColor?: Maybe<Scalars['String']['output']>;
  gangId: Scalars['ID']['output'];
  gangImage?: Maybe<Scalars['String']['output']>;
  gangName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  message?: Maybe<Scalars['String']['output']>;
  status: GangJoinRequestStatus;
  userAvatarDecoration?: Maybe<Scalars['String']['output']>;
  userAvatarUrl?: Maybe<Scalars['String']['output']>;
  userId: Scalars['ID']['output'];
  userName: Scalars['String']['output'];
};

export enum GangJoinRequestStatus {
  Accepted = 'ACCEPTED',
  Cancelled = 'CANCELLED',
  Pending = 'PENDING',
  Rejected = 'REJECTED'
}

export type GangMemberInfo = {
  __typename?: 'GangMemberInfo';
  avatarDecoration?: Maybe<Scalars['String']['output']>;
  avatarUrl?: Maybe<Scalars['String']['output']>;
  backgroundDecoration?: Maybe<Scalars['String']['output']>;
  depositAmount: Scalars['Float']['output'];
  depositTime?: Maybe<Scalars['String']['output']>;
  lastDepositAt?: Maybe<Scalars['String']['output']>;
  nickname: Scalars['String']['output'];
  permissionCount: Scalars['Int']['output'];
  roleId: Scalars['Int']['output'];
  roleName: Scalars['String']['output'];
  userId: Scalars['ID']['output'];
};

export type GangMutationResult = {
  __typename?: 'GangMutationResult';
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
};

export type GangRankingEntry = {
  __typename?: 'GangRankingEntry';
  acronym: Scalars['String']['output'];
  color: Scalars['String']['output'];
  experience: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  imageUrl?: Maybe<Scalars['String']['output']>;
  level: Scalars['Int']['output'];
  memberRole?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
};

export type GangRankingResult = {
  __typename?: 'GangRankingResult';
  currentUserGangColor?: Maybe<Scalars['String']['output']>;
  currentUserGangId?: Maybe<Scalars['ID']['output']>;
  currentUserGangName?: Maybe<Scalars['String']['output']>;
  entries: Array<GangRankingEntry>;
  total: Scalars['Int']['output'];
};

export type GangRecruitmentBoardEntry = {
  __typename?: 'GangRecruitmentBoardEntry';
  acronym: Scalars['String']['output'];
  baseId: Scalars['Int']['output'];
  baseName?: Maybe<Scalars['String']['output']>;
  color: Scalars['String']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  image?: Maybe<Scalars['String']['output']>;
  joinCost: Scalars['Float']['output'];
  level: Scalars['Int']['output'];
  maxMembers: Scalars['Int']['output'];
  membersCount: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  recruitmentType: GangRecruitmentType;
};

export type GangRecruitmentBoardPage = {
  __typename?: 'GangRecruitmentBoardPage';
  entries: Array<GangRecruitmentBoardEntry>;
  total: Scalars['Int']['output'];
};

export enum GangRecruitmentType {
  Approval = 'APPROVAL',
  Disabled = 'DISABLED',
  Open = 'OPEN'
}

export type GangRoleInfo = {
  __typename?: 'GangRoleInfo';
  canEditGang: Scalars['Boolean']['output'];
  canImport: Scalars['Boolean']['output'];
  canInvite: Scalars['Boolean']['output'];
  canKick: Scalars['Boolean']['output'];
  canPromote: Scalars['Boolean']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type GlobalChatPin = {
  __typename?: 'GlobalChatPin';
  expiresAt: Scalars['String']['output'];
  messageId: Scalars['ID']['output'];
};

export type HorseRaceBetResult = {
  __typename?: 'HorseRaceBetResult';
  amount?: Maybe<Scalars['Float']['output']>;
  horseId?: Maybe<Scalars['Int']['output']>;
  horseName?: Maybe<Scalars['String']['output']>;
  message: Scalars['String']['output'];
  money: Scalars['Float']['output'];
  multiplier?: Maybe<Scalars['Float']['output']>;
  raceTime?: Maybe<Scalars['String']['output']>;
  success: Scalars['Boolean']['output'];
};

export type HorseRaceHorse = {
  __typename?: 'HorseRaceHorse';
  description: Scalars['String']['output'];
  emote: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  multiplier: Scalars['Float']['output'];
  name: Scalars['String']['output'];
};

export type HorseRaceStatus = {
  __typename?: 'HorseRaceStatus';
  betAmount?: Maybe<Scalars['Float']['output']>;
  betHorseId?: Maybe<Scalars['Int']['output']>;
  hasBet: Scalars['Boolean']['output'];
  horses: Array<HorseRaceHorse>;
  isBettingOpen: Scalars['Boolean']['output'];
  maxBet: Scalars['Float']['output'];
  money: Scalars['Float']['output'];
  raceId?: Maybe<Scalars['Int']['output']>;
  raceTime?: Maybe<Scalars['String']['output']>;
  totalBets: Scalars['Int']['output'];
};

export type HospitalResult = {
  __typename?: 'HospitalResult';
  message: Scalars['String']['output'];
  money: Scalars['Float']['output'];
  privatePrice?: Maybe<Scalars['Float']['output']>;
  success: Scalars['Boolean']['output'];
};

export type HospitalizedUser = {
  __typename?: 'HospitalizedUser';
  avatarDecoration?: Maybe<Scalars['String']['output']>;
  avatarUrl?: Maybe<Scalars['String']['output']>;
  class: Scalars['Int']['output'];
  hospitalCount: Scalars['Int']['output'];
  hospitalTime: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  nickname: Scalars['String']['output'];
};

export type HospitalizedUserPage = {
  __typename?: 'HospitalizedUserPage';
  entries: Array<HospitalizedUser>;
  total: Scalars['Int']['output'];
};

export type IgnoredUser = {
  __typename?: 'IgnoredUser';
  avatarDecoration: Scalars['String']['output'];
  avatarUrl?: Maybe<Scalars['String']['output']>;
  ignoredAt: Scalars['String']['output'];
  nickname?: Maybe<Scalars['String']['output']>;
  userId: Scalars['ID']['output'];
};

export type InvestmentInfo = {
  __typename?: 'InvestmentInfo';
  defense?: Maybe<Scalars['Int']['output']>;
  expiresAt: Scalars['String']['output'];
  henchmanEndsAt?: Maybe<Scalars['String']['output']>;
  henchmanHospitalized?: Maybe<Scalars['Boolean']['output']>;
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  nextPaymentValue?: Maybe<Scalars['String']['output']>;
};

export type InvestmentOption = {
  __typename?: 'InvestmentOption';
  defense: Scalars['Int']['output'];
  description: Scalars['String']['output'];
  henchmanFee: Scalars['Int']['output'];
  hourlyYield: Scalars['Float']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  price: Scalars['Float']['output'];
};

export type ItemDetails = {
  __typename?: 'ItemDetails';
  attack: Scalars['Int']['output'];
  blackMarket: Scalars['Boolean']['output'];
  defaultImagePath: Scalars['String']['output'];
  defense: Scalars['Int']['output'];
  extra?: Maybe<Scalars['String']['output']>;
  id: Scalars['Int']['output'];
  moneyAttack: Scalars['Float']['output'];
  moneyDefense: Scalars['Float']['output'];
  moreAttack: Scalars['Int']['output'];
  moreDefense: Scalars['Int']['output'];
  moreMoneyATK: Scalars['Float']['output'];
  moreMoneyDEF: Scalars['Float']['output'];
  name: Scalars['String']['output'];
  nameEn: Scalars['String']['output'];
  nameEs: Scalars['String']['output'];
  namePt: Scalars['String']['output'];
  price: Scalars['Float']['output'];
  shop: Scalars['Boolean']['output'];
  skins: Array<ItemSkin>;
  special: ItemSpecial;
  type: Scalars['Int']['output'];
  typeName: Scalars['String']['output'];
  userCount: Scalars['Int']['output'];
};

export type ItemSkin = {
  __typename?: 'ItemSkin';
  bundleId: Scalars['Int']['output'];
  bundleName: Scalars['String']['output'];
  emoteId: Scalars['String']['output'];
  emoteString: Scalars['String']['output'];
  imagePath: Scalars['String']['output'];
};

export type ItemSpecial = {
  __typename?: 'ItemSpecial';
  day: Scalars['Boolean']['output'];
  night: Scalars['Boolean']['output'];
};

export type JobInfo = {
  __typename?: 'JobInfo';
  duration: Scalars['Float']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  needItems: Array<JobNeedItem>;
  salary: Scalars['Float']['output'];
  special: Scalars['Boolean']['output'];
};

export type JobMutationResult = {
  __typename?: 'JobMutationResult';
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
  user?: Maybe<UserDetail>;
};

export type JobNeedItem = {
  __typename?: 'JobNeedItem';
  defaultImagePath: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type LotteryPurchaseResult = {
  __typename?: 'LotteryPurchaseResult';
  message: Scalars['String']['output'];
  money: Scalars['Float']['output'];
  success: Scalars['Boolean']['output'];
  ticketId?: Maybe<Scalars['Int']['output']>;
};

export type LotteryStatus = {
  __typename?: 'LotteryStatus';
  drawId?: Maybe<Scalars['Int']['output']>;
  drawTime?: Maybe<Scalars['String']['output']>;
  hasActiveDraw: Scalars['Boolean']['output'];
  hasTicket: Scalars['Boolean']['output'];
  isMegaDraw: Scalars['Boolean']['output'];
  money: Scalars['Float']['output'];
  previousPrize?: Maybe<Scalars['Float']['output']>;
  previousWinnerName?: Maybe<Scalars['String']['output']>;
  prizePool: Scalars['Float']['output'];
  ticketCost?: Maybe<Scalars['Float']['output']>;
  ticketId?: Maybe<Scalars['Int']['output']>;
  ticketPrice?: Maybe<Scalars['Float']['output']>;
  totalTickets: Scalars['Int']['output'];
};

export type MultiplayerActionResult = {
  __typename?: 'MultiplayerActionResult';
  message: Scalars['String']['output'];
  session?: Maybe<MultiplayerSession>;
  success: Scalars['Boolean']['output'];
};

export type MultiplayerDuelDetails = {
  __typename?: 'MultiplayerDuelDetails';
  hospitalMinutes: Scalars['Float']['output'];
  hospitalMinutesDelta: Scalars['Float']['output'];
  prisonMinutesDelta: Scalars['Float']['output'];
  usedGrenade: Scalars['Boolean']['output'];
  weaponImageUrl?: Maybe<Scalars['String']['output']>;
  weaponName: Scalars['String']['output'];
};

export type MultiplayerSession = {
  __typename?: 'MultiplayerSession';
  aliveUserIds: Array<Scalars['ID']['output']>;
  allowedResponses: Array<Scalars['String']['output']>;
  bet?: Maybe<Scalars['Float']['output']>;
  duelDetails?: Maybe<MultiplayerDuelDetails>;
  events: Array<MultiplayerSessionEvent>;
  expiresAt?: Maybe<Scalars['String']['output']>;
  gangId?: Maybe<Scalars['Int']['output']>;
  gangName?: Maybe<Scalars['String']['output']>;
  hasHenchman: Scalars['Boolean']['output'];
  id: Scalars['ID']['output'];
  investmentImageUrl?: Maybe<Scalars['String']['output']>;
  investmentName?: Maybe<Scalars['String']['output']>;
  investmentYield?: Maybe<Scalars['Float']['output']>;
  kind: Scalars['String']['output'];
  maxParticipants: Scalars['Int']['output'];
  missionId?: Maybe<Scalars['Int']['output']>;
  ownerId: Scalars['ID']['output'];
  participants: Array<MultiplayerSessionPlayer>;
  phase: Scalars['String']['output'];
  response?: Maybe<Scalars['String']['output']>;
  result?: Maybe<Scalars['String']['output']>;
  targetId?: Maybe<Scalars['ID']['output']>;
  targetNickname?: Maybe<Scalars['String']['output']>;
};

export type MultiplayerSessionEvent = {
  __typename?: 'MultiplayerSessionEvent';
  outcome?: Maybe<Scalars['String']['output']>;
  type: Scalars['String']['output'];
  userId?: Maybe<Scalars['ID']['output']>;
};

export type MultiplayerSessionPlayer = {
  __typename?: 'MultiplayerSessionPlayer';
  attack: Scalars['Float']['output'];
  classId: Scalars['Int']['output'];
  nickname: Scalars['String']['output'];
  userId: Scalars['ID']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  abandonInvestment: MutationResult;
  abortMultiplayerSession: MultiplayerActionResult;
  addBadge: MutationResult;
  addSpecialCoins: MutationResult;
  applyToGang: GangMutationResult;
  attemptPrisonEscape: PrisonEscapeStartResult;
  buyGangBase: GangMutationResult;
  buyInvestment: MutationResult;
  buyItem: ShopBuyResult;
  buyLotteryTicket: LotteryPurchaseResult;
  buySpecialShopItem: MutationResult;
  buySpecialShopVip: MutationResult;
  cancelGangImport: GangMutationResult;
  cancelGangJoinRequest: GangMutationResult;
  cancelJob: JobMutationResult;
  changeOwnClass: MutationResult;
  changeOwnNickname: MutationResult;
  claimDailyReward: MutationResult;
  communicateGang: GangMutationResult;
  createEvent: EventMutationResult;
  createGang: GangMutationResult;
  createGangRole: GangMutationResult;
  cureUser: MutationResult;
  deleteChatMessage: MutationResult;
  deleteEvent: EventMutationResult;
  deleteUser: MutationResult;
  depositGang: GangMutationResult;
  drinkAtBar: DrinkAtBarResult;
  endSeason: SeasonMutationResult;
  freeUser: MutationResult;
  giftVip: MutationResult;
  giveAlms: MutationResult;
  hireInvestmentHenchman: MutationResult;
  inviteGangMember: GangMutationResult;
  joinMultiplayerSession: MultiplayerActionResult;
  joinOpenGang: GangMutationResult;
  kickGangMember: GangMutationResult;
  killUser: MutationResult;
  leaveGang: GangMutationResult;
  leaveMultiplayerSession: MultiplayerActionResult;
  markAllNotificationsRead: NotificationReadResult;
  markChatRead: MutationResult;
  markNotificationRead: NotificationReadResult;
  payBribePrison: PrisonBribeResult;
  payPrivateHospital: HospitalResult;
  placeHorseRaceBet: HorseRaceBetResult;
  playCoinFlip: CasinoPlayResult;
  removeAction: MutationResult;
  removeBadge: MutationResult;
  removeFriendship: MutationResult;
  reportChatMessage: MutationResult;
  resetCooldown: MutationResult;
  resolveChatReport: MutationResult;
  resolveFriendRequest: MutationResult;
  resolveGangJoinRequest: GangMutationResult;
  respondMultiplayerSession: MultiplayerActionResult;
  respondToGangInvite: GangMutationResult;
  sendChatMessage: ChatSendResult;
  sendFriendRequest: MutationResult;
  setClass: MutationResult;
  setFriendshipMode: MutationResult;
  setGangMoney: GangMutationResult;
  setItem: MutationResult;
  setMainHeistAllowed: SeasonMutationResult;
  setMoney: MutationResult;
  setNickname: MutationResult;
  setOwnAutomaticGrenade: MutationResult;
  setOwnBundleSkin: MutationResult;
  setOwnDecoration: MutationResult;
  setOwnItemSkin: MutationResult;
  setUserIgnored: MutationResult;
  setVaultBalance: SeasonMutationResult;
  setVip: MutationResult;
  startBeatUp: MultiplayerActionResult;
  startGangHeist: MultiplayerActionResult;
  startGangImport: GangMutationResult;
  startInvestmentRobbery: MultiplayerActionResult;
  startJob: JobMutationResult;
  startRobLocation: RobLocationStartResult;
  startRussianRoulette: MultiplayerActionResult;
  startScavenge: ScavengeStartResult;
  startUserRobbery: MultiplayerActionResult;
  swapUsers: MutationResult;
  toggleInvestmentYieldNotifications: MutationResult;
  transferGang: GangMutationResult;
  updateEvent: EventMutationResult;
  updateGang: GangMutationResult;
  updateGangMemberRole: GangMutationResult;
  updateGangRole: GangMutationResult;
};


export type MutationAbortMultiplayerSessionArgs = {
  sessionId: Scalars['ID']['input'];
};


export type MutationAddBadgeArgs = {
  badgeId: Scalars['Int']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationAddSpecialCoinsArgs = {
  amount: Scalars['Float']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationApplyToGangArgs = {
  gangId: Scalars['ID']['input'];
  message?: InputMaybe<Scalars['String']['input']>;
};


export type MutationBuyGangBaseArgs = {
  baseId: Scalars['Int']['input'];
  gangId: Scalars['ID']['input'];
};


export type MutationBuyInvestmentArgs = {
  investmentId: Scalars['Int']['input'];
};


export type MutationBuyItemArgs = {
  itemId: Scalars['Int']['input'];
  units?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationBuySpecialShopItemArgs = {
  itemId: Scalars['Int']['input'];
  type: SpecialShopItemType;
};


export type MutationBuySpecialShopVipArgs = {
  days: Scalars['Int']['input'];
};


export type MutationCancelGangImportArgs = {
  gangId: Scalars['ID']['input'];
};


export type MutationCancelGangJoinRequestArgs = {
  requestId?: InputMaybe<Scalars['ID']['input']>;
};


export type MutationChangeOwnClassArgs = {
  classId: Scalars['Int']['input'];
  initialOnly?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationChangeOwnNicknameArgs = {
  initialOnly?: InputMaybe<Scalars['Boolean']['input']>;
  nickname: Scalars['String']['input'];
};


export type MutationCommunicateGangArgs = {
  gangId: Scalars['ID']['input'];
  message: Scalars['String']['input'];
};


export type MutationCreateEventArgs = {
  periodEnd: Scalars['String']['input'];
  periodStart: Scalars['String']['input'];
  type: Scalars['Int']['input'];
  value: Scalars['Float']['input'];
};


export type MutationCreateGangArgs = {
  acronym: Scalars['String']['input'];
  color: Scalars['String']['input'];
  description: Scalars['String']['input'];
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  recruitmentType: GangRecruitmentType;
};


export type MutationCreateGangRoleArgs = {
  canEditGang: Scalars['Boolean']['input'];
  canImport: Scalars['Boolean']['input'];
  canInvite: Scalars['Boolean']['input'];
  canKick: Scalars['Boolean']['input'];
  canPromote: Scalars['Boolean']['input'];
  gangId: Scalars['ID']['input'];
  name: Scalars['String']['input'];
};


export type MutationCureUserArgs = {
  userId: Scalars['ID']['input'];
};


export type MutationDeleteChatMessageArgs = {
  messageId: Scalars['ID']['input'];
  reportId?: InputMaybe<Scalars['ID']['input']>;
  scope: ChatScope;
};


export type MutationDeleteEventArgs = {
  id: Scalars['Int']['input'];
};


export type MutationDeleteUserArgs = {
  userId: Scalars['ID']['input'];
};


export type MutationDepositGangArgs = {
  amount: Scalars['Float']['input'];
  gangId: Scalars['ID']['input'];
};


export type MutationEndSeasonArgs = {
  isPreSeason: Scalars['Boolean']['input'];
};


export type MutationFreeUserArgs = {
  userId: Scalars['ID']['input'];
};


export type MutationGiftVipArgs = {
  days: Scalars['Int']['input'];
  receiverId: Scalars['ID']['input'];
};


export type MutationGiveAlmsArgs = {
  receiverId: Scalars['ID']['input'];
};


export type MutationInviteGangMemberArgs = {
  gangId: Scalars['ID']['input'];
  targetUserId: Scalars['ID']['input'];
};


export type MutationJoinMultiplayerSessionArgs = {
  sessionId: Scalars['ID']['input'];
};


export type MutationJoinOpenGangArgs = {
  gangId: Scalars['ID']['input'];
};


export type MutationKickGangMemberArgs = {
  gangId: Scalars['ID']['input'];
  targetUserId: Scalars['ID']['input'];
};


export type MutationKillUserArgs = {
  days: Scalars['Int']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationLeaveGangArgs = {
  gangId: Scalars['ID']['input'];
};


export type MutationLeaveMultiplayerSessionArgs = {
  sessionId: Scalars['ID']['input'];
};


export type MutationMarkChatReadArgs = {
  scope: ChatScope;
  targetId?: InputMaybe<Scalars['ID']['input']>;
};


export type MutationMarkNotificationReadArgs = {
  id: Scalars['ID']['input'];
};


export type MutationPlaceHorseRaceBetArgs = {
  amount: Scalars['Int']['input'];
  horseId: Scalars['Int']['input'];
  raceId: Scalars['Int']['input'];
};


export type MutationPlayCoinFlipArgs = {
  amount: Scalars['Float']['input'];
  side: Scalars['String']['input'];
};


export type MutationRemoveActionArgs = {
  action: Scalars['String']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationRemoveBadgeArgs = {
  badgeId: Scalars['Int']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationRemoveFriendshipArgs = {
  userId: Scalars['ID']['input'];
};


export type MutationReportChatMessageArgs = {
  messageId: Scalars['ID']['input'];
  reason: Scalars['String']['input'];
};


export type MutationResetCooldownArgs = {
  cooldown: Scalars['String']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationResolveChatReportArgs = {
  reportId: Scalars['ID']['input'];
  status: ChatReportStatus;
};


export type MutationResolveFriendRequestArgs = {
  action: FriendRequestAction;
  requestId: Scalars['ID']['input'];
};


export type MutationResolveGangJoinRequestArgs = {
  accept: Scalars['Boolean']['input'];
  gangId: Scalars['ID']['input'];
  requestId: Scalars['ID']['input'];
};


export type MutationRespondMultiplayerSessionArgs = {
  response: Scalars['String']['input'];
  sessionId: Scalars['ID']['input'];
};


export type MutationRespondToGangInviteArgs = {
  accept: Scalars['Boolean']['input'];
  notificationId: Scalars['ID']['input'];
};


export type MutationSendChatMessageArgs = {
  content: Scalars['String']['input'];
  megaphone?: InputMaybe<Scalars['Boolean']['input']>;
  scope: ChatScope;
  targetId?: InputMaybe<Scalars['ID']['input']>;
};


export type MutationSendFriendRequestArgs = {
  userId: Scalars['ID']['input'];
};


export type MutationSetClassArgs = {
  classId: Scalars['Int']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationSetFriendshipModeArgs = {
  mode: FriendshipMode;
};


export type MutationSetGangMoneyArgs = {
  amount: Scalars['Float']['input'];
  gangId: Scalars['ID']['input'];
  mode: SetMoneyMode;
};


export type MutationSetItemArgs = {
  hoursOrQuantity: Scalars['Float']['input'];
  itemId: Scalars['Int']['input'];
  mode: SetMoneyMode;
  userId: Scalars['ID']['input'];
};


export type MutationSetMainHeistAllowedArgs = {
  allowed: Scalars['Boolean']['input'];
};


export type MutationSetMoneyArgs = {
  amount: Scalars['Float']['input'];
  mode: SetMoneyMode;
  userId: Scalars['ID']['input'];
};


export type MutationSetNicknameArgs = {
  nickname: Scalars['String']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationSetOwnAutomaticGrenadeArgs = {
  enabled: Scalars['Boolean']['input'];
};


export type MutationSetOwnBundleSkinArgs = {
  bundleId: Scalars['Int']['input'];
};


export type MutationSetOwnDecorationArgs = {
  decorationId: Scalars['Int']['input'];
  type: UserDecorationType;
};


export type MutationSetOwnItemSkinArgs = {
  bundleId: Scalars['Int']['input'];
  itemId: Scalars['Int']['input'];
};


export type MutationSetUserIgnoredArgs = {
  ignored: Scalars['Boolean']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationSetVaultBalanceArgs = {
  amount: Scalars['Float']['input'];
  vault: VaultType;
};


export type MutationSetVipArgs = {
  days: Scalars['Int']['input'];
  eternal: Scalars['Boolean']['input'];
  userId: Scalars['ID']['input'];
};


export type MutationStartBeatUpArgs = {
  targetUserId: Scalars['ID']['input'];
  useGrenade?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationStartGangHeistArgs = {
  missionId: Scalars['Int']['input'];
};


export type MutationStartGangImportArgs = {
  gangId: Scalars['ID']['input'];
};


export type MutationStartInvestmentRobberyArgs = {
  targetUserId: Scalars['ID']['input'];
};


export type MutationStartJobArgs = {
  jobId: Scalars['Int']['input'];
};


export type MutationStartRobLocationArgs = {
  locationId: Scalars['Int']['input'];
};


export type MutationStartRussianRouletteArgs = {
  bet: Scalars['Float']['input'];
};


export type MutationStartScavengeArgs = {
  placeId: Scalars['Int']['input'];
};


export type MutationStartUserRobberyArgs = {
  targetUserId: Scalars['ID']['input'];
  useGrenade?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationSwapUsersArgs = {
  firstUserId: Scalars['ID']['input'];
  secondUserId: Scalars['ID']['input'];
};


export type MutationTransferGangArgs = {
  gangId: Scalars['ID']['input'];
  targetUserId: Scalars['ID']['input'];
};


export type MutationUpdateEventArgs = {
  id: Scalars['Int']['input'];
  periodEnd?: InputMaybe<Scalars['String']['input']>;
  periodStart?: InputMaybe<Scalars['String']['input']>;
  value?: InputMaybe<Scalars['Float']['input']>;
};


export type MutationUpdateGangArgs = {
  acronym?: InputMaybe<Scalars['String']['input']>;
  color?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  recruitmentType?: InputMaybe<GangRecruitmentType>;
};


export type MutationUpdateGangMemberRoleArgs = {
  gangId: Scalars['ID']['input'];
  roleId: Scalars['Int']['input'];
  targetUserId: Scalars['ID']['input'];
};


export type MutationUpdateGangRoleArgs = {
  canEditGang: Scalars['Boolean']['input'];
  canImport: Scalars['Boolean']['input'];
  canInvite: Scalars['Boolean']['input'];
  canKick: Scalars['Boolean']['input'];
  canPromote: Scalars['Boolean']['input'];
  gangId: Scalars['ID']['input'];
  name: Scalars['String']['input'];
  roleId: Scalars['Int']['input'];
};

export type MutationResult = {
  __typename?: 'MutationResult';
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
  user?: Maybe<UserDetail>;
};

export type MyDecorations = {
  __typename?: 'MyDecorations';
  avatarDecorations: Array<UserDecorationOption>;
  backgroundDecorations: Array<UserDecorationOption>;
};

export type MyInvestmentPage = {
  __typename?: 'MyInvestmentPage';
  investment?: Maybe<ActiveInvestment>;
  investments: Array<InvestmentOption>;
  isIdling: Scalars['Boolean']['output'];
  money: Scalars['Float']['output'];
  nextPaymentAt: Scalars['String']['output'];
};

export type MyPrisonStatus = {
  __typename?: 'MyPrisonStatus';
  escapeHasTried: Scalars['Boolean']['output'];
  escapeTime?: Maybe<Scalars['String']['output']>;
  isInPrison: Scalars['Boolean']['output'];
  prisonHasPaidBribe: Scalars['Boolean']['output'];
  prisonTime?: Maybe<Scalars['String']['output']>;
};

export type NotificationHistoryEntry = {
  __typename?: 'NotificationHistoryEntry';
  body: Scalars['String']['output'];
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  readAt?: Maybe<Scalars['String']['output']>;
  type: Scalars['Int']['output'];
};

export type NotificationHistoryPage = {
  __typename?: 'NotificationHistoryPage';
  entries: Array<NotificationHistoryEntry>;
  total: Scalars['Int']['output'];
  unreadCount: Scalars['Int']['output'];
};

export type NotificationReadResult = {
  __typename?: 'NotificationReadResult';
  success: Scalars['Boolean']['output'];
  unreadCount: Scalars['Int']['output'];
};

export type PrisonBribeResult = {
  __typename?: 'PrisonBribeResult';
  bribeAccepted?: Maybe<Scalars['Boolean']['output']>;
  bribeCost?: Maybe<Scalars['Float']['output']>;
  message: Scalars['String']['output'];
  money: Scalars['Float']['output'];
  success: Scalars['Boolean']['output'];
};

export type PrisonEscapeStartResult = {
  __typename?: 'PrisonEscapeStartResult';
  duration: Scalars['Int']['output'];
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
};

export type PrisonerUser = {
  __typename?: 'PrisonerUser';
  avatarDecoration?: Maybe<Scalars['String']['output']>;
  avatarUrl?: Maybe<Scalars['String']['output']>;
  class: Scalars['Int']['output'];
  escapeCount: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  nickname: Scalars['String']['output'];
  prisonTime: Scalars['String']['output'];
  robberyFailureCount: Scalars['Int']['output'];
};

export type PrisonerUserPage = {
  __typename?: 'PrisonerUserPage';
  entries: Array<PrisonerUser>;
  total: Scalars['Int']['output'];
};

export type PrivateChat = {
  __typename?: 'PrivateChat';
  avatarDecoration: Scalars['String']['output'];
  avatarUrl?: Maybe<Scalars['String']['output']>;
  lastMessage: ChatMessage;
  nickname?: Maybe<Scalars['String']['output']>;
  userId: Scalars['ID']['output'];
};

export type Query = {
  __typename?: 'Query';
  activeEvents: Array<Event>;
  adminAuditLogs: AdminAuditLogPage;
  almsStatus: AlmsStatus;
  badgeCatalog: BadgeCatalog;
  barStatus: BarStatus;
  blackMarketOpen: Scalars['Boolean']['output'];
  bribeCost?: Maybe<Scalars['Float']['output']>;
  chatMessages?: Maybe<ChatMessagesPage>;
  chatReports: ChatReportPage;
  chatUnreadCount: ChatUnreadCounts;
  currentSeasonInfo: CurrentSeasonInfo;
  dashboardHistory: Array<DashboardSnapshot>;
  dashboardItemPopularity: Array<DashboardItemPopularity>;
  dashboardStats: DashboardStats;
  deadUsers: Array<DeadUser>;
  events: Array<Event>;
  gang?: Maybe<GangDetail>;
  gangJoinRequests: Array<GangJoinRequest>;
  gangRecruitmentBoard: GangRecruitmentBoardPage;
  hospitalizedUsers: HospitalizedUserPage;
  item?: Maybe<ItemDetails>;
  items: Array<ItemDetails>;
  jobs: Array<JobInfo>;
  me?: Maybe<AuthUser>;
  multiplayerSession?: Maybe<MultiplayerSession>;
  multiplayerSessions: Array<MultiplayerSession>;
  myActiveGangJoinRequest?: Maybe<GangJoinRequest>;
  myCasinoStatus: CasinoStatus;
  myDecorations: MyDecorations;
  myFriendships: FriendshipsPage;
  myGangInvites: Array<GangInvite>;
  myGangJoinRequestsHistory: Array<GangJoinRequest>;
  myHorseRaceStatus: HorseRaceStatus;
  myInvestmentPage: MyInvestmentPage;
  myLotteryStatus: LotteryStatus;
  myNotifications: NotificationHistoryPage;
  myPrisonStatus: MyPrisonStatus;
  myPrivateChats: Array<PrivateChat>;
  myScavengeStatus: ScavengeStatus;
  mySkinBundles: Array<UserSkinBundle>;
  notificationUnreadCount: Scalars['Int']['output'];
  prisoners: PrisonerUserPage;
  privateHospitalCost?: Maybe<Scalars['Float']['output']>;
  robLocations: Array<RobLocation>;
  scavengeLocations: Array<ScavengeLocation>;
  seasonEndPreview: SeasonEndPreview;
  seasonInfo: SeasonInfo;
  specialShop: SpecialShopCatalog;
  topGangs: GangRankingResult;
  topUsers: UserRankingResult;
  user?: Maybe<UserDetail>;
  userHistory: UserHistoryResult;
  users: UserSearchResult;
};


export type QueryAdminAuditLogsArgs = {
  actionId?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryAlmsStatusArgs = {
  receiverId: Scalars['ID']['input'];
};


export type QueryChatMessagesArgs = {
  beforeId?: InputMaybe<Scalars['ID']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  scope: ChatScope;
  targetId?: InputMaybe<Scalars['ID']['input']>;
};


export type QueryChatReportsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  status?: InputMaybe<ChatReportStatus>;
};


export type QueryGangArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGangJoinRequestsArgs = {
  gangId: Scalars['ID']['input'];
};


export type QueryGangRecruitmentBoardArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<GangRecruitmentType>;
};


export type QueryHospitalizedUsersArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};


export type QueryItemArgs = {
  id: Scalars['Int']['input'];
};


export type QueryMultiplayerSessionArgs = {
  id: Scalars['ID']['input'];
};


export type QueryMyGangJoinRequestsHistoryArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryMyNotificationsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  type?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryPrisonersArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
};


export type QueryTopGangsArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryTopUsersArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  ranking: UserRanking;
};


export type QueryUserArgs = {
  id: Scalars['ID']['input'];
};


export type QueryUserHistoryArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  userId: Scalars['ID']['input'];
};


export type QueryUsersArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
  offset?: InputMaybe<Scalars['Int']['input']>;
  search?: InputMaybe<Scalars['String']['input']>;
  sortBy?: InputMaybe<Scalars['String']['input']>;
  sortOrder?: InputMaybe<Scalars['String']['input']>;
  vipOnly?: InputMaybe<Scalars['Boolean']['input']>;
};

export type RobLocation = {
  __typename?: 'RobLocation';
  description: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  needAttack: Scalars['Int']['output'];
  rewardMax: Scalars['Float']['output'];
  rewardMin: Scalars['Float']['output'];
  successChance: Scalars['Float']['output'];
};

export type RobLocationStartResult = {
  __typename?: 'RobLocationStartResult';
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
};

export enum Role {
  Developer = 'DEVELOPER',
  Helper = 'HELPER',
  Moderator = 'MODERATOR',
  Player = 'PLAYER'
}

export type ScavengeLocation = {
  __typename?: 'ScavengeLocation';
  emoteString: Scalars['String']['output'];
  hospitalChance: Scalars['Float']['output'];
  hospitalText: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  needAttack: Scalars['Int']['output'];
  prisonChance: Scalars['Float']['output'];
  prisonText: Scalars['String']['output'];
  rewardItems: Array<ScavengeRewardItem>;
  rewardMoneyMax: Scalars['Float']['output'];
  rewardMoneyMin: Scalars['Float']['output'];
  subtitle: Scalars['String']['output'];
  successChance: Scalars['Float']['output'];
};

export type ScavengeRewardItem = {
  __typename?: 'ScavengeRewardItem';
  defaultImagePath: Scalars['String']['output'];
  durationMax: Scalars['Float']['output'];
  durationMin: Scalars['Float']['output'];
  itemId: Scalars['Int']['output'];
  itemType: ScavengeRewardItemType;
  name: Scalars['String']['output'];
};

export enum ScavengeRewardItemType {
  Consumable = 'Consumable',
  Duration = 'Duration'
}

export type ScavengeStartResult = {
  __typename?: 'ScavengeStartResult';
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
};

export type ScavengeStatus = {
  __typename?: 'ScavengeStatus';
  isScavenging: Scalars['Boolean']['output'];
  scavengeTime?: Maybe<Scalars['String']['output']>;
  scavengingId?: Maybe<Scalars['Int']['output']>;
};

export type SeasonEndPreview = {
  __typename?: 'SeasonEndPreview';
  stats: SeasonWipeStats;
  topBeater: Array<SeasonRankingUser>;
  topBriber: Array<SeasonRankingUser>;
  topDrunk: Array<SeasonRankingUser>;
  topEscaper: Array<SeasonRankingUser>;
  topGambler: Array<SeasonRankingUser>;
  topGang: Array<SeasonRankingGang>;
  topHospital: Array<SeasonRankingUser>;
  topInvestor: Array<SeasonRankingUser>;
  topMoney: Array<SeasonRankingUser>;
  topScavenger: Array<SeasonRankingUser>;
  topSpender: Array<SeasonRankingUser>;
  topThiefProfit: Array<SeasonRankingUser>;
  topThiefQuantity: Array<SeasonRankingUser>;
  topWorker: Array<SeasonRankingUser>;
};

export type SeasonInfo = {
  __typename?: 'SeasonInfo';
  daysRemaining: Scalars['Int']['output'];
  endDate: Scalars['String']['output'];
  mainHeistAllowed: Scalars['Boolean']['output'];
  number: Scalars['Int']['output'];
  startDate: Scalars['String']['output'];
};

export type SeasonMutationResult = {
  __typename?: 'SeasonMutationResult';
  message: Scalars['String']['output'];
  success: Scalars['Boolean']['output'];
};

export type SeasonRankingGang = {
  __typename?: 'SeasonRankingGang';
  id: Scalars['Int']['output'];
  level: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type SeasonRankingUser = {
  __typename?: 'SeasonRankingUser';
  class: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  nickname: Scalars['String']['output'];
  value: Scalars['Float']['output'];
};

export type SeasonWipeStats = {
  __typename?: 'SeasonWipeStats';
  activeGangs: Scalars['Int']['output'];
  activeUsers: Scalars['Int']['output'];
  gangHeists: Scalars['Int']['output'];
  gangMembers: Scalars['Int']['output'];
  gangRoles: Scalars['Int']['output'];
  horseRaceBets: Scalars['Int']['output'];
  investments: Scalars['Int']['output'];
  items: Scalars['Int']['output'];
  lotteryTickets: Scalars['Int']['output'];
  notifications: Scalars['Int']['output'];
  robberies: Scalars['Int']['output'];
};

export enum SetMoneyMode {
  Add = 'ADD',
  Set = 'SET'
}

export type ShopBuyResult = {
  __typename?: 'ShopBuyResult';
  message: Scalars['String']['output'];
  money: Scalars['Float']['output'];
  success: Scalars['Boolean']['output'];
};

export type SpecialShopAvatarDecoration = {
  __typename?: 'SpecialShopAvatarDecoration';
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  owned: Scalars['Boolean']['output'];
  price: Scalars['Float']['output'];
};

export type SpecialShopBackgroundDecoration = {
  __typename?: 'SpecialShopBackgroundDecoration';
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  owned: Scalars['Boolean']['output'];
  price: Scalars['Float']['output'];
};

export type SpecialShopCatalog = {
  __typename?: 'SpecialShopCatalog';
  avatarDecorations: Array<SpecialShopAvatarDecoration>;
  backgroundDecorations: Array<SpecialShopBackgroundDecoration>;
  skinBundles: Array<SpecialShopSkinBundle>;
  vipMinimumDays: Scalars['Int']['output'];
  vipPricePerDay: Scalars['Float']['output'];
};

export enum SpecialShopItemType {
  AvatarDecoration = 'AVATAR_DECORATION',
  BackgroundDecoration = 'BACKGROUND_DECORATION',
  SkinBundle = 'SKIN_BUNDLE'
}

export type SpecialShopSkin = {
  __typename?: 'SpecialShopSkin';
  imagePath: Scalars['String']['output'];
  itemId: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type SpecialShopSkinBundle = {
  __typename?: 'SpecialShopSkinBundle';
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  owned: Scalars['Boolean']['output'];
  price: Scalars['Float']['output'];
  skins: Array<SpecialShopSkin>;
};

export type UserActivityStats = {
  __typename?: 'UserActivityStats';
  almsGivenCount: Scalars['Int']['output'];
  almsGivenSum: Scalars['Float']['output'];
  almsReceivedCount: Scalars['Int']['output'];
  almsReceivedSum: Scalars['Float']['output'];
  beatUpBeatedUpCount: Scalars['Int']['output'];
  beatUpFailureCount: Scalars['Int']['output'];
  beatUpSuccessCount: Scalars['Int']['output'];
  casinoLoseCount: Scalars['Int']['output'];
  casinoLoseSum: Scalars['Float']['output'];
  casinoWinCount: Scalars['Int']['output'];
  casinoWinSum: Scalars['Float']['output'];
  dailyCurrentStreak: Scalars['Int']['output'];
  dailyMaxStreak: Scalars['Int']['output'];
  escapeCount: Scalars['Int']['output'];
  hospitalCount: Scalars['Int']['output'];
  hospitalTreatmentCount: Scalars['Int']['output'];
  hospitalTreatmentSum: Scalars['Float']['output'];
  investmentProfit: Scalars['Float']['output'];
  jobReceivedCount: Scalars['Int']['output'];
  jobReceivedSum: Scalars['Float']['output'];
  prisonBriberyCount: Scalars['Int']['output'];
  prisonBriberySum: Scalars['Float']['output'];
  prisonCount: Scalars['Int']['output'];
  robberyBeingRobbedCount: Scalars['Int']['output'];
  robberyBeingRobbedSum: Scalars['Float']['output'];
  robberyFailureCount: Scalars['Int']['output'];
  robberySuccessCount: Scalars['Int']['output'];
  robberySuccessRobbedSum: Scalars['Float']['output'];
  scavengeFailures: Scalars['Int']['output'];
  scavengeFoundCount: Scalars['Int']['output'];
  scavengeHospitalizations: Scalars['Int']['output'];
  scavengePrisonizations: Scalars['Int']['output'];
  shopSpentCount: Scalars['Int']['output'];
  shopSpentSum: Scalars['Float']['output'];
};

export type UserBadgeInfo = {
  __typename?: 'UserBadgeInfo';
  description: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export type UserDecorationOption = {
  __typename?: 'UserDecorationOption';
  className: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

export enum UserDecorationType {
  Avatar = 'AVATAR',
  Background = 'BACKGROUND'
}

export type UserDetail = {
  __typename?: 'UserDetail';
  activityStats: UserActivityStats;
  activityTargetNickname?: Maybe<Scalars['String']['output']>;
  attack: Scalars['Float']['output'];
  automaticGrenade?: Maybe<Scalars['Boolean']['output']>;
  avatarDecoration: Scalars['String']['output'];
  avatarUrl?: Maybe<Scalars['String']['output']>;
  backgroundDecoration: Scalars['String']['output'];
  badges: Array<UserBadgeInfo>;
  beatUpTime?: Maybe<Scalars['String']['output']>;
  beatenByUserId?: Maybe<Scalars['ID']['output']>;
  beaterUserId?: Maybe<Scalars['ID']['output']>;
  class: Scalars['Int']['output'];
  classChangeCost: Scalars['Float']['output'];
  className: Scalars['String']['output'];
  createdAt: Scalars['String']['output'];
  currentJobId?: Maybe<Scalars['Int']['output']>;
  dailyNextAvailableAt?: Maybe<Scalars['String']['output']>;
  deadUntil?: Maybe<Scalars['String']['output']>;
  defense: Scalars['Float']['output'];
  escapeHasTried: Scalars['Boolean']['output'];
  friendshipMode: FriendshipMode;
  gang?: Maybe<GangInfo>;
  hospitalTime?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  investment?: Maybe<InvestmentInfo>;
  isBeating: Scalars['Boolean']['output'];
  isBeingBeated: Scalars['Boolean']['output'];
  isBeingRobbed: Scalars['Boolean']['output'];
  isDead: Scalars['Boolean']['output'];
  isDefendingInvestment: Scalars['Boolean']['output'];
  isInCasino: Scalars['Boolean']['output'];
  isInGangAction: Scalars['Boolean']['output'];
  isInHospital: Scalars['Boolean']['output'];
  isInPrison: Scalars['Boolean']['output'];
  isRobbing: Scalars['Boolean']['output'];
  isScavenging: Scalars['Boolean']['output'];
  isVip: Scalars['Boolean']['output'];
  isWanted: Scalars['Boolean']['output'];
  isWorking: Scalars['Boolean']['output'];
  items: Array<UserItemInfo>;
  jobEndsIn?: Maybe<Scalars['String']['output']>;
  language: Scalars['String']['output'];
  money: Scalars['Float']['output'];
  nickname: Scalars['String']['output'];
  nicknameChangeCost: Scalars['Float']['output'];
  online: Scalars['Boolean']['output'];
  prisonHasPaidBribe: Scalars['Boolean']['output'];
  prisonTime?: Maybe<Scalars['String']['output']>;
  robbedByUserId?: Maybe<Scalars['ID']['output']>;
  robberUserId?: Maybe<Scalars['ID']['output']>;
  robberyLocationId?: Maybe<Scalars['Int']['output']>;
  robberyLocationName?: Maybe<Scalars['String']['output']>;
  scavengeTime?: Maybe<Scalars['String']['output']>;
  scavengingId?: Maybe<Scalars['Int']['output']>;
  situationId: Scalars['Int']['output'];
  specialCoin?: Maybe<Scalars['Float']['output']>;
  updatedAt: Scalars['String']['output'];
  vipEternal: Scalars['Boolean']['output'];
  vipTime?: Maybe<Scalars['String']['output']>;
  voteCount: Scalars['Int']['output'];
  wantedTime?: Maybe<Scalars['String']['output']>;
};

export type UserHistoryEntry = {
  __typename?: 'UserHistoryEntry';
  attacker?: Maybe<UserHistoryParticipant>;
  attackerId: Scalars['ID']['output'];
  createdAt: Scalars['String']['output'];
  defender?: Maybe<UserHistoryParticipant>;
  defenderId?: Maybe<Scalars['ID']['output']>;
  id: Scalars['ID']['output'];
  locationId?: Maybe<Scalars['Int']['output']>;
  locationName?: Maybe<Scalars['String']['output']>;
  money: Scalars['Float']['output'];
  success: Scalars['Boolean']['output'];
  type: Scalars['Int']['output'];
};

export type UserHistoryParticipant = {
  __typename?: 'UserHistoryParticipant';
  avatarUrl?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  nickname: Scalars['String']['output'];
};

export type UserHistoryResult = {
  __typename?: 'UserHistoryResult';
  entries: Array<UserHistoryEntry>;
  total: Scalars['Int']['output'];
};

export type UserItemInfo = {
  __typename?: 'UserItemInfo';
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  quantity: Scalars['Int']['output'];
  remainingTime?: Maybe<Scalars['String']['output']>;
  skin: Scalars['Int']['output'];
  type: Scalars['Int']['output'];
};

export enum UserRanking {
  Beaters = 'BEATERS',
  Bribers = 'BRIBERS',
  Drunkers = 'DRUNKERS',
  Escapers = 'ESCAPERS',
  Gamblers = 'GAMBLERS',
  Hospital = 'HOSPITAL',
  Investors = 'INVESTORS',
  Money = 'MONEY',
  Scavengers = 'SCAVENGERS',
  Spenders = 'SPENDERS',
  Thieves = 'THIEVES',
  Workers = 'WORKERS'
}

export type UserRankingEntry = {
  __typename?: 'UserRankingEntry';
  avatarDecoration: Scalars['String']['output'];
  avatarUrl?: Maybe<Scalars['String']['output']>;
  backgroundDecoration: Scalars['String']['output'];
  count?: Maybe<Scalars['Float']['output']>;
  gangAcronym?: Maybe<Scalars['String']['output']>;
  gangColor?: Maybe<Scalars['String']['output']>;
  gangName?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  nickname: Scalars['String']['output'];
  value: Scalars['Float']['output'];
};

export type UserRankingResult = {
  __typename?: 'UserRankingResult';
  entries: Array<UserRankingEntry>;
  total: Scalars['Int']['output'];
};

export type UserSearchResult = {
  __typename?: 'UserSearchResult';
  total: Scalars['Int']['output'];
  users: Array<UserSummary>;
};

export type UserSkinBundle = {
  __typename?: 'UserSkinBundle';
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  skins: Array<SpecialShopSkin>;
};

export type UserSummary = {
  __typename?: 'UserSummary';
  avatarDecoration: Scalars['String']['output'];
  avatarUrl?: Maybe<Scalars['String']['output']>;
  backgroundDecoration: Scalars['String']['output'];
  class: Scalars['Int']['output'];
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  isDeveloper: Scalars['Boolean']['output'];
  isHelper: Scalars['Boolean']['output'];
  isModerator: Scalars['Boolean']['output'];
  isVip: Scalars['Boolean']['output'];
  nickname: Scalars['String']['output'];
  situationId: Scalars['Int']['output'];
  updatedAt: Scalars['String']['output'];
  vipEternal: Scalars['Boolean']['output'];
  vipTime?: Maybe<Scalars['String']['output']>;
};

export enum VaultType {
  Bank = 'BANK',
  Casino = 'CASINO'
}

export type ChatReportStatus =
  | 'DISMISSED'
  | 'PENDING'
  | 'RESOLVED';

export type ChatScope =
  | 'GANG'
  | 'GLOBAL'
  | 'PRIVATE';

export type FriendRequestAction =
  | 'ACCEPT'
  | 'CANCEL'
  | 'REJECT';

export type FriendshipMode =
  | 'AGGRESSIVE'
  | 'PEACEFUL';

export type GangJoinRequestStatus =
  | 'ACCEPTED'
  | 'CANCELLED'
  | 'PENDING'
  | 'REJECTED';

export type GangRecruitmentType =
  | 'APPROVAL'
  | 'DISABLED'
  | 'OPEN';

export type ScavengeRewardItemType =
  | 'Consumable'
  | 'Duration';

export type SetMoneyMode =
  | 'ADD'
  | 'SET';

export type SpecialShopItemType =
  | 'AVATAR_DECORATION'
  | 'BACKGROUND_DECORATION'
  | 'SKIN_BUNDLE';

export type UserDecorationType =
  | 'AVATAR'
  | 'BACKGROUND';

export type UserRanking =
  | 'BEATERS'
  | 'BRIBERS'
  | 'DRUNKERS'
  | 'ESCAPERS'
  | 'GAMBLERS'
  | 'HOSPITAL'
  | 'INVESTORS'
  | 'MONEY'
  | 'SCAVENGERS'
  | 'SPENDERS'
  | 'THIEVES'
  | 'WORKERS';

export type VaultType =
  | 'BANK'
  | 'CASINO';

export type GetDashboardStatsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetDashboardStatsQuery = { dashboardStats: { date: string, activeUsers: number, totalPlayers: number, allUsers: number, bankVaultValue: number, casinoVaultValue: number, totalGangs: number, prisonCount: number, hospitalCount: number, jobCount: number, scavengeCount: number, casinoCount: number, robberyCount: number, beatUpCount: number, idleCount: number, englishCount: number, portugueseCount: number, spanishCount: number, classCounts: Array<{ classId: number, count: number }> } };

export type GetDashboardHistoryQueryVariables = Exact<{ [key: string]: never; }>;


export type GetDashboardHistoryQuery = { dashboardHistory: Array<{ id: string | null, date: string, activeUsers: number | null, totalPlayers: number, allUsers: number | null, totalGangs: number, prisonCount: number, hospitalCount: number, jobCount: number, scavengeCount: number, casinoCount: number, robberyCount: number, beatUpCount: number, idleCount: number, englishCount: number, portugueseCount: number, spanishCount: number, classCounts: Array<{ classId: number, count: number }> | null }> };

export type GetDashboardItemPopularityQueryVariables = Exact<{ [key: string]: never; }>;


export type GetDashboardItemPopularityQuery = { dashboardItemPopularity: Array<{ itemId: number, name: string, userCount: number }> };

export type GetEventsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetEventsQuery = { events: Array<{ id: number, type: number, value: number, periodStart: string, periodEnd: string, isActive: boolean }> };

export type GetMePageQueryVariables = Exact<{
  id: string | number;
}>;


export type GetMePageQuery = { user: { nickname: string, friendshipMode: FriendshipMode, money: number, situationId: number, isInHospital: boolean, hospitalTime: string | null, isInPrison: boolean, prisonTime: string | null, isWorking: boolean, currentJobId: number | null, jobEndsIn: string | null, isScavenging: boolean, scavengingId: number | null, isWanted: boolean, wantedTime: string | null, isRobbing: boolean, isBeingRobbed: boolean, robberUserId: string | null, robbedByUserId: string | null, robberyLocationId: number | null, robberyLocationName: string | null, isBeating: boolean, isBeingBeated: boolean, beaterUserId: string | null, beatenByUserId: string | null, activityTargetNickname: string | null, isInCasino: boolean, isDefendingInvestment: boolean, isInGangAction: boolean, isDead: boolean, deadUntil: string | null, badges: Array<{ id: number }> } | null, currentSeasonInfo: { startDate: string, season: number }, activeEvents: Array<{ id: number, type: number, value: number, periodStart: string, periodEnd: string, isActive: boolean }> };

export type GetBarStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type GetBarStatusQuery = { barStatus: { happyHour: boolean, canDrink: boolean, sessionDrinkCount: number, normalRecord: number, happyHourRecord: number, drunkCount: number } };

export type DrinkAtBarMutationVariables = Exact<{ [key: string]: never; }>;


export type DrinkAtBarMutation = { drinkAtBar: { success: boolean, message: string, beverage: string | null, sensation: string | null, drinkCount: number, happyHour: boolean, hospitalized: boolean, hospitalTime: string | null, normalRecord: number, happyHourRecord: number, drunkCount: number } };

export type GetBadgeCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type GetBadgeCatalogQuery = { badgeCatalog: { special: Array<{ id: number, name: string, description: string }>, seasonal: Array<{ id: number, name: string, description: string }>, deprecated: Array<{ id: number, name: string, description: string }> } };

export type GetAdminAuditLogsQueryVariables = Exact<{
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  actionId?: number | null | undefined;
}>;


export type GetAdminAuditLogsQuery = { adminAuditLogs: { total: number, entries: Array<{ id: string, adminId: string, adminName: string, adminAvatarUrl: string | null, adminIpAddress: string | null, adminDeviceType: string | null, adminOperatingSystem: string | null, adminBrowser: string | null, actionId: number, targetUserId: string | null, targetUserName: string | null, targetUserAvatarUrl: string | null, targetSettingId: number | null, targetGangId: string | null, targetGangName: string | null, previousValue: string, newValue: string, createdAt: string }> } };

export type GetSeasonInfoQueryVariables = Exact<{ [key: string]: never; }>;


export type GetSeasonInfoQuery = { seasonInfo: { number: number, startDate: string, endDate: string, daysRemaining: number, mainHeistAllowed: boolean } };

export type GetSeasonEndPreviewQueryVariables = Exact<{ [key: string]: never; }>;


export type GetSeasonEndPreviewQuery = { seasonEndPreview: { topMoney: Array<{ id: string, nickname: string, class: number, value: number }>, topGambler: Array<{ id: string, nickname: string, class: number, value: number }>, topSpender: Array<{ id: string, nickname: string, class: number, value: number }>, topThiefProfit: Array<{ id: string, nickname: string, class: number, value: number }>, topThiefQuantity: Array<{ id: string, nickname: string, class: number, value: number }>, topWorker: Array<{ id: string, nickname: string, class: number, value: number }>, topBeater: Array<{ id: string, nickname: string, class: number, value: number }>, topScavenger: Array<{ id: string, nickname: string, class: number, value: number }>, topHospital: Array<{ id: string, nickname: string, class: number, value: number }>, topBriber: Array<{ id: string, nickname: string, class: number, value: number }>, topEscaper: Array<{ id: string, nickname: string, class: number, value: number }>, topDrunk: Array<{ id: string, nickname: string, class: number, value: number }>, topInvestor: Array<{ id: string, nickname: string, class: number, value: number }>, topGang: Array<{ id: number, name: string, level: number }>, stats: { activeUsers: number, activeGangs: number, gangMembers: number, gangRoles: number, gangHeists: number, items: number, robberies: number, notifications: number, lotteryTickets: number, investments: number, horseRaceBets: number } } };

export type SetMainHeistAllowedMutationVariables = Exact<{
  allowed: boolean;
}>;


export type SetMainHeistAllowedMutation = { setMainHeistAllowed: { success: boolean, message: string } };

export type EndSeasonMutationVariables = Exact<{
  isPreSeason: boolean;
}>;


export type EndSeasonMutation = { endSeason: { success: boolean, message: string } };

export type CreateEventMutationVariables = Exact<{
  type: number;
  value: number;
  periodStart: string;
  periodEnd: string;
}>;


export type CreateEventMutation = { createEvent: { success: boolean, message: string } };

export type UpdateEventMutationVariables = Exact<{
  id: number;
  value?: number | null | undefined;
  periodStart?: string | null | undefined;
  periodEnd?: string | null | undefined;
}>;


export type UpdateEventMutation = { updateEvent: { success: boolean, message: string } };

export type DeleteEventMutationVariables = Exact<{
  id: number;
}>;


export type DeleteEventMutation = { deleteEvent: { success: boolean, message: string } };

export type SearchUsersQueryVariables = Exact<{
  search?: string | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  vipOnly?: boolean | null | undefined;
  sortBy?: string | null | undefined;
  sortOrder?: string | null | undefined;
}>;


export type SearchUsersQuery = { users: { total: number, users: Array<{ id: string, nickname: string, avatarUrl: string | null, avatarDecoration: string, backgroundDecoration: string, class: number, isVip: boolean, vipEternal: boolean, vipTime: string | null, situationId: number, isDeveloper: boolean, isModerator: boolean, isHelper: boolean, createdAt: string, updatedAt: string }> } };

export type GetTopUsersQueryVariables = Exact<{
  ranking: UserRanking;
  limit: number;
  offset: number;
}>;


export type GetTopUsersQuery = { topUsers: { total: number, entries: Array<{ id: string, nickname: string, avatarUrl: string | null, avatarDecoration: string, backgroundDecoration: string, gangName: string | null, gangAcronym: string | null, gangColor: string | null, value: number, count: number | null }> } };

export type GetTopGangsQueryVariables = Exact<{
  limit: number;
  offset: number;
}>;


export type GetTopGangsQuery = { topGangs: { total: number, currentUserGangId: string | null, currentUserGangName: string | null, currentUserGangColor: string | null, entries: Array<{ id: string, name: string, acronym: string, imageUrl: string | null, level: number, experience: number, memberRole: string | null, color: string }> } };

export type GetOnboardingPlayerQueryVariables = Exact<{
  id: string | number;
}>;


export type GetOnboardingPlayerQuery = { user: { nickname: string, class: number } | null };

export type GetUserProfileQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserProfileQuery = { user: { id: string, nickname: string, friendshipMode: FriendshipMode, online: boolean, money: number, avatarUrl: string | null, avatarDecoration: string, backgroundDecoration: string, specialCoin: number | null, isVip: boolean, vipEternal: boolean, vipTime: string | null, class: number, className: string, attack: number, defense: number, situationId: number, isInHospital: boolean, hospitalTime: string | null, isInPrison: boolean, prisonTime: string | null, isWorking: boolean, currentJobId: number | null, jobEndsIn: string | null, isScavenging: boolean, scavengingId: number | null, scavengeTime: string | null, isWanted: boolean, wantedTime: string | null, isRobbing: boolean, isBeingRobbed: boolean, robberUserId: string | null, robbedByUserId: string | null, robberyLocationId: number | null, robberyLocationName: string | null, isBeating: boolean, isBeingBeated: boolean, beatUpTime: string | null, beaterUserId: string | null, beatenByUserId: string | null, activityTargetNickname: string | null, isInCasino: boolean, isDefendingInvestment: boolean, isInGangAction: boolean, isDead: boolean, deadUntil: string | null, badges: Array<{ id: number, name: string, description: string }> } | null };

export type GetMyFriendshipsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyFriendshipsQuery = { myFriendships: { mode: FriendshipMode, modeUnlocksAt: string | null, lastWebSeenAt: string | null, friendCount: number, friendLimit: number, friends: Array<{ userId: string, nickname: string | null, avatarUrl: string | null, avatarDecoration: string, friendshipMode: FriendshipMode, lastWebSeenAt: string | null, acceptedAt: string | null }>, incoming: Array<{ requestId: string, userId: string, nickname: string | null, avatarUrl: string | null, avatarDecoration: string, createdAt: string }>, outgoing: Array<{ requestId: string, userId: string, nickname: string | null, avatarUrl: string | null, avatarDecoration: string, createdAt: string }>, ignoredUsers: Array<{ userId: string, nickname: string | null, avatarUrl: string | null, avatarDecoration: string, ignoredAt: string }> } };

export type SetUserIgnoredMutationVariables = Exact<{
  userId: string | number;
  ignored: boolean;
}>;


export type SetUserIgnoredMutation = { setUserIgnored: { success: boolean, message: string } };

export type SendFriendRequestMutationVariables = Exact<{
  userId: string | number;
}>;


export type SendFriendRequestMutation = { sendFriendRequest: { success: boolean, message: string } };

export type ResolveFriendRequestMutationVariables = Exact<{
  requestId: string | number;
  action: FriendRequestAction;
}>;


export type ResolveFriendRequestMutation = { resolveFriendRequest: { success: boolean, message: string } };

export type RemoveFriendshipMutationVariables = Exact<{
  userId: string | number;
}>;


export type RemoveFriendshipMutation = { removeFriendship: { success: boolean, message: string } };

export type SetFriendshipModeMutationVariables = Exact<{
  mode: FriendshipMode;
}>;


export type SetFriendshipModeMutation = { setFriendshipMode: { success: boolean, message: string } };

export type GetSpecialShopQueryVariables = Exact<{ [key: string]: never; }>;


export type GetSpecialShopQuery = { specialShop: { vipPricePerDay: number, vipMinimumDays: number, skinBundles: Array<{ id: number, name: string, price: number, owned: boolean, skins: Array<{ itemId: number, name: string, imagePath: string }> }>, avatarDecorations: Array<{ id: number, name: string, price: number, owned: boolean }>, backgroundDecorations: Array<{ id: number, name: string, price: number, owned: boolean }> } };

export type GetMyDecorationsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyDecorationsQuery = { myDecorations: { avatarDecorations: Array<{ id: number, name: string, className: string }>, backgroundDecorations: Array<{ id: number, name: string, className: string }> } };

export type GetMySkinBundlesQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMySkinBundlesQuery = { mySkinBundles: Array<{ id: number, name: string, skins: Array<{ itemId: number, name: string, imagePath: string }> }> };

export type GetMySkinBundleIdsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMySkinBundleIdsQuery = { mySkinBundles: Array<{ id: number }> };

export type BuySpecialShopVipMutationVariables = Exact<{
  days: number;
}>;


export type BuySpecialShopVipMutation = { buySpecialShopVip: { success: boolean, message: string } };

export type BuySpecialShopItemMutationVariables = Exact<{
  type: SpecialShopItemType;
  itemId: number;
}>;


export type BuySpecialShopItemMutation = { buySpecialShopItem: { success: boolean, message: string } };

export type SetOwnDecorationMutationVariables = Exact<{
  type: UserDecorationType;
  decorationId: number;
}>;


export type SetOwnDecorationMutation = { setOwnDecoration: { success: boolean, message: string } };

export type SetOwnBundleSkinMutationVariables = Exact<{
  bundleId: number;
}>;


export type SetOwnBundleSkinMutation = { setOwnBundleSkin: { success: boolean, message: string } };

export type SetOwnItemSkinMutationVariables = Exact<{
  itemId: number;
  bundleId: number;
}>;


export type SetOwnItemSkinMutation = { setOwnItemSkin: { success: boolean, message: string } };

export type GetAlmsStatusQueryVariables = Exact<{
  receiverId: string | number;
}>;


export type GetAlmsStatusQuery = { almsStatus: { canGive: boolean, value: number } };

export type GetUserInventoryQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserInventoryQuery = { user: { items: Array<{ id: number, name: string, type: number, quantity: number, skin: number, remainingTime: string | null }> } | null };

export type GetUserInvestmentQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserInvestmentQuery = { user: { investment: { id: number, name: string, expiresAt: string, defense: number | null, nextPaymentValue: string | null, henchmanEndsAt: string | null, henchmanHospitalized: boolean | null } | null } | null };

export type GetUserGangQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserGangQuery = { user: { gang: { id: number, name: string, imageUrl: string | null, color: string, level: number, role: string } | null } | null };

export type GetGangDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type GetGangDetailQuery = { gang: { id: number, name: string, acronym: string, description: string, money: number, maxDepositAmount: number, level: number, experience: number, xpForNextLevel: number, color: string, imageUrl: string | null, baseCost: number, canBuyBase: boolean, shipmentStartedAt: string | null, shipmentArrivesAt: string | null, importCost: number | null, importSuccessChance: number | null, importCooldownEndsAt: string | null, canImport: boolean, canStartImport: boolean | null, canViewShipmentInfo: boolean, heistTarget: string, recruitmentType: GangRecruitmentType, leaderId: string, leaderNickname: string | null, leaderAvatarUrl: string | null, createdAt: string, availableBases: Array<{ id: number, name: string, description: string, modifierDefense: number | null, modifierAttack: number | null, modifierPrisonEscape: number | null }>, base: { id: number, name: string, modifierDefense: number | null, modifierAttack: number | null, modifierPrisonEscape: number | null } | null, members: Array<{ userId: string, nickname: string, avatarUrl: string | null, avatarDecoration: string | null, backgroundDecoration: string | null, roleId: number, roleName: string, permissionCount: number, depositAmount: number, depositTime: string | null, lastDepositAt: string | null }>, roles: Array<{ id: number, name: string, canInvite: boolean, canKick: boolean, canPromote: boolean, canEditGang: boolean, canImport: boolean }> } | null };

export type BuyGangBaseMutationVariables = Exact<{
  gangId: string | number;
  baseId: number;
}>;


export type BuyGangBaseMutation = { buyGangBase: { success: boolean, message: string } };

export type StartGangImportMutationVariables = Exact<{
  gangId: string | number;
}>;


export type StartGangImportMutation = { startGangImport: { success: boolean, message: string } };

export type CancelGangImportMutationVariables = Exact<{
  gangId: string | number;
}>;


export type CancelGangImportMutation = { cancelGangImport: { success: boolean, message: string } };

export type SetGangMoneyMutationVariables = Exact<{
  gangId: string | number;
  amount: number;
  mode: SetMoneyMode;
}>;


export type SetGangMoneyMutation = { setGangMoney: { success: boolean, message: string } };

export type CreateGangRoleMutationVariables = Exact<{
  gangId: string | number;
  name: string;
  canInvite: boolean;
  canKick: boolean;
  canPromote: boolean;
  canEditGang: boolean;
  canImport: boolean;
}>;


export type CreateGangRoleMutation = { createGangRole: { success: boolean, message: string } };

export type UpdateGangRoleMutationVariables = Exact<{
  gangId: string | number;
  roleId: number;
  name: string;
  canInvite: boolean;
  canKick: boolean;
  canPromote: boolean;
  canEditGang: boolean;
  canImport: boolean;
}>;


export type UpdateGangRoleMutation = { updateGangRole: { success: boolean, message: string } };

export type UpdateGangMemberRoleMutationVariables = Exact<{
  gangId: string | number;
  targetUserId: string | number;
  roleId: number;
}>;


export type UpdateGangMemberRoleMutation = { updateGangMemberRole: { success: boolean, message: string } };

export type KickGangMemberMutationVariables = Exact<{
  gangId: string | number;
  targetUserId: string | number;
}>;


export type KickGangMemberMutation = { kickGangMember: { success: boolean, message: string } };

export type CommunicateGangMutationVariables = Exact<{
  gangId: string | number;
  message: string;
}>;


export type CommunicateGangMutation = { communicateGang: { success: boolean, message: string } };

export type DepositGangMutationVariables = Exact<{
  gangId: string | number;
  amount: number;
}>;


export type DepositGangMutation = { depositGang: { success: boolean, message: string } };

export type LeaveGangMutationVariables = Exact<{
  gangId: string | number;
}>;


export type LeaveGangMutation = { leaveGang: { success: boolean, message: string } };

export type TransferGangMutationVariables = Exact<{
  gangId: string | number;
  targetUserId: string | number;
}>;


export type TransferGangMutation = { transferGang: { success: boolean, message: string } };

export type InviteGangMemberMutationVariables = Exact<{
  gangId: string | number;
  targetUserId: string | number;
}>;


export type InviteGangMemberMutation = { inviteGangMember: { success: boolean, message: string } };

export type GetUserActivityStatsQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserActivityStatsQuery = { user: { activityStats: { dailyMaxStreak: number, dailyCurrentStreak: number, hospitalCount: number, hospitalTreatmentCount: number, hospitalTreatmentSum: number, prisonCount: number, escapeCount: number, prisonBriberySum: number, prisonBriberyCount: number, robberySuccessCount: number, robberyFailureCount: number, robberySuccessRobbedSum: number, robberyBeingRobbedCount: number, robberyBeingRobbedSum: number, beatUpSuccessCount: number, beatUpFailureCount: number, beatUpBeatedUpCount: number, casinoWinCount: number, casinoLoseCount: number, casinoWinSum: number, casinoLoseSum: number, almsReceivedSum: number, almsReceivedCount: number, almsGivenSum: number, almsGivenCount: number, scavengeFoundCount: number, scavengeFailures: number, scavengeHospitalizations: number, scavengePrisonizations: number, jobReceivedSum: number, jobReceivedCount: number, investmentProfit: number, shopSpentSum: number, shopSpentCount: number } } | null };

export type GetUserStatusQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserStatusQuery = { user: { isInHospital: boolean, hospitalTime: string | null, isInPrison: boolean, prisonTime: string | null, isWorking: boolean, currentJobId: number | null, jobEndsIn: string | null, isScavenging: boolean, scavengingId: number | null, isWanted: boolean, wantedTime: string | null, isRobbing: boolean, isBeingRobbed: boolean, robberUserId: string | null, robbedByUserId: string | null, robberyLocationId: number | null, robberyLocationName: string | null, isBeating: boolean, isBeingBeated: boolean, beaterUserId: string | null, beatenByUserId: string | null, activityTargetNickname: string | null, isInCasino: boolean, isDefendingInvestment: boolean, isInGangAction: boolean, isDead: boolean, deadUntil: string | null } | null };

export type GetUserMetadataQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserMetadataQuery = { user: { language: string, voteCount: number, createdAt: string, updatedAt: string } | null };

export type GetUserSelfActionsQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserSelfActionsQuery = { user: { automaticGrenade: boolean | null, dailyNextAvailableAt: string | null, nicknameChangeCost: number, classChangeCost: number, class: number, items: Array<{ id: number, quantity: number }> } | null };

export type GetUserAdminActionsQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserAdminActionsQuery = { user: { isInHospital: boolean, isInPrison: boolean, badges: Array<{ id: number, name: string }> } | null };

export type GetUserHistoryQueryVariables = Exact<{
  userId: string | number;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type GetUserHistoryQuery = { userHistory: { total: number, entries: Array<{ id: string, attackerId: string, defenderId: string | null, locationId: number | null, locationName: string | null, type: number, success: boolean, money: number, createdAt: string, attacker: { id: string, nickname: string, avatarUrl: string | null } | null, defender: { id: string, nickname: string, avatarUrl: string | null } | null }> } };

export type SetVaultBalanceMutationVariables = Exact<{
  vault: VaultType;
  amount: number;
}>;


export type SetVaultBalanceMutation = { setVaultBalance: { success: boolean, message: string } };

export type SetMoneyMutationVariables = Exact<{
  userId: string | number;
  amount: number;
  mode: SetMoneyMode;
}>;


export type SetMoneyMutation = { setMoney: { success: boolean, message: string, user: { id: string, money: number } | null } };

export type CureUserMutationVariables = Exact<{
  userId: string | number;
}>;


export type CureUserMutation = { cureUser: { success: boolean, message: string, user: { id: string, isInHospital: boolean, hospitalTime: string | null } | null } };

export type FreeUserMutationVariables = Exact<{
  userId: string | number;
}>;


export type FreeUserMutation = { freeUser: { success: boolean, message: string, user: { id: string, isInPrison: boolean, prisonTime: string | null } | null } };

export type ResetCooldownMutationVariables = Exact<{
  userId: string | number;
  cooldown: string;
}>;


export type ResetCooldownMutation = { resetCooldown: { success: boolean, message: string } };

export type RemoveActionMutationVariables = Exact<{
  userId: string | number;
  action: string;
}>;


export type RemoveActionMutation = { removeAction: { success: boolean, message: string } };

export type SetItemMutationVariables = Exact<{
  userId: string | number;
  itemId: number;
  mode: SetMoneyMode;
  hoursOrQuantity: number;
}>;


export type SetItemMutation = { setItem: { success: boolean, message: string } };

export type AddSpecialCoinsMutationVariables = Exact<{
  userId: string | number;
  amount: number;
}>;


export type AddSpecialCoinsMutation = { addSpecialCoins: { success: boolean, message: string } };

export type SetClassMutationVariables = Exact<{
  userId: string | number;
  classId: number;
}>;


export type SetClassMutation = { setClass: { success: boolean, message: string } };

export type SetNicknameMutationVariables = Exact<{
  userId: string | number;
  nickname: string;
}>;


export type SetNicknameMutation = { setNickname: { success: boolean, message: string } };

export type ClaimDailyRewardMutationVariables = Exact<{ [key: string]: never; }>;


export type ClaimDailyRewardMutation = { claimDailyReward: { success: boolean, message: string } };

export type ChangeOwnNicknameMutationVariables = Exact<{
  nickname: string;
  initialOnly?: boolean | null | undefined;
}>;


export type ChangeOwnNicknameMutation = { changeOwnNickname: { success: boolean, message: string } };

export type ChangeOwnClassMutationVariables = Exact<{
  classId: number;
  initialOnly?: boolean | null | undefined;
}>;


export type ChangeOwnClassMutation = { changeOwnClass: { success: boolean, message: string } };

export type SetOwnAutomaticGrenadeMutationVariables = Exact<{
  enabled: boolean;
}>;


export type SetOwnAutomaticGrenadeMutation = { setOwnAutomaticGrenade: { success: boolean, message: string } };

export type GiveAlmsMutationVariables = Exact<{
  receiverId: string | number;
}>;


export type GiveAlmsMutation = { giveAlms: { success: boolean, message: string } };

export type GiftVipMutationVariables = Exact<{
  receiverId: string | number;
  days: number;
}>;


export type GiftVipMutation = { giftVip: { success: boolean, message: string } };

export type GetVipGiftOptionsQueryVariables = Exact<{
  giverId: string | number;
  receiverId: string | number;
}>;


export type GetVipGiftOptionsQuery = { giver: { id: string, specialCoin: number | null } | null, receiver: { id: string, vipEternal: boolean } | null, specialShop: { vipPricePerDay: number, vipMinimumDays: number } };

export type SetVipMutationVariables = Exact<{
  userId: string | number;
  days: number;
  eternal: boolean;
}>;


export type SetVipMutation = { setVip: { success: boolean, message: string } };

export type KillUserMutationVariables = Exact<{
  userId: string | number;
  days: number;
}>;


export type KillUserMutation = { killUser: { success: boolean, message: string } };

export type AddBadgeMutationVariables = Exact<{
  userId: string | number;
  badgeId: number;
}>;


export type AddBadgeMutation = { addBadge: { success: boolean, message: string } };

export type RemoveBadgeMutationVariables = Exact<{
  userId: string | number;
  badgeId: number;
}>;


export type RemoveBadgeMutation = { removeBadge: { success: boolean, message: string } };

export type SwapUsersMutationVariables = Exact<{
  firstUserId: string | number;
  secondUserId: string | number;
}>;


export type SwapUsersMutation = { swapUsers: { success: boolean, message: string } };

export type DeleteUserMutationVariables = Exact<{
  userId: string | number;
}>;


export type DeleteUserMutation = { deleteUser: { success: boolean, message: string } };

export type GetItemsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetItemsQuery = { items: Array<{ id: number, type: number, typeName: string, name: string, namePt: string, nameEn: string, nameEs: string, price: number, shop: boolean, blackMarket: boolean, attack: number, defense: number, moneyAttack: number, moneyDefense: number, moreAttack: number, moreDefense: number, moreMoneyATK: number, moreMoneyDEF: number, extra: string | null, userCount: number, defaultImagePath: string, special: { day: boolean, night: boolean }, skins: Array<{ bundleId: number, bundleName: string, emoteId: string, emoteString: string, imagePath: string }> }> };

export type GetItemQueryVariables = Exact<{
  id: number;
}>;


export type GetItemQuery = { item: { id: number, type: number, typeName: string, name: string, price: number, shop: boolean, blackMarket: boolean, attack: number, defense: number, moneyAttack: number, moneyDefense: number, moreAttack: number, moreDefense: number, moreMoneyATK: number, moreMoneyDEF: number, extra: string | null, userCount: number, defaultImagePath: string, special: { day: boolean, night: boolean }, skins: Array<{ bundleId: number, bundleName: string, imagePath: string }> } | null };

export type GetBlackMarketOpenQueryVariables = Exact<{ [key: string]: never; }>;


export type GetBlackMarketOpenQuery = { blackMarketOpen: boolean };

export type BuyItemMutationVariables = Exact<{
  itemId: number;
  units: number;
}>;


export type BuyItemMutation = { buyItem: { success: boolean, message: string, money: number } };

export type GetJobsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetJobsQuery = { jobs: Array<{ id: number, name: string, duration: number, salary: number, special: boolean, needItems: Array<{ id: number, name: string, defaultImagePath: string }> }> };

export type GetUserJobStatusQueryVariables = Exact<{
  id: string | number;
}>;


export type GetUserJobStatusQuery = { user: { isWorking: boolean, currentJobId: number | null, jobEndsIn: string | null, isScavenging: boolean, isInPrison: boolean, isInHospital: boolean, isInCasino: boolean, isRobbing: boolean, isBeingRobbed: boolean, isBeating: boolean, isBeingBeated: boolean, isDefendingInvestment: boolean, isInGangAction: boolean, isDead: boolean, escapeHasTried: boolean, prisonHasPaidBribe: boolean, items: Array<{ id: number }> } | null };

export type StartJobMutationVariables = Exact<{
  jobId: number;
}>;


export type StartJobMutation = { startJob: { success: boolean, message: string, user: { id: string, isWorking: boolean, jobEndsIn: string | null, money: number } | null } };

export type CancelJobMutationVariables = Exact<{ [key: string]: never; }>;


export type CancelJobMutation = { cancelJob: { success: boolean, message: string, user: { id: string, isWorking: boolean, jobEndsIn: string | null, money: number } | null } };

export type GetHospitalizedUsersQueryVariables = Exact<{
  search?: string | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  sortBy?: string | null | undefined;
  sortOrder?: string | null | undefined;
}>;


export type GetHospitalizedUsersQuery = { hospitalizedUsers: { total: number, entries: Array<{ id: string, nickname: string, avatarUrl: string | null, avatarDecoration: string | null, class: number, hospitalTime: string, hospitalCount: number }> } };

export type GetDeadUsersQueryVariables = Exact<{ [key: string]: never; }>;


export type GetDeadUsersQuery = { deadUsers: Array<{ id: string, nickname: string, avatarUrl: string | null, avatarDecoration: string | null, class: number, deadUntil: string }> };

export type GetPrisonersQueryVariables = Exact<{
  search?: string | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  sortBy?: string | null | undefined;
  sortOrder?: string | null | undefined;
}>;


export type GetPrisonersQuery = { prisoners: { total: number, entries: Array<{ id: string, nickname: string, avatarUrl: string | null, avatarDecoration: string | null, class: number, prisonTime: string, robberyFailureCount: number, escapeCount: number }> } };

export type PayPrivateHospitalMutationVariables = Exact<{ [key: string]: never; }>;


export type PayPrivateHospitalMutation = { payPrivateHospital: { success: boolean, message: string, money: number, privatePrice: number | null } };

export type AttemptPrisonEscapeMutationVariables = Exact<{ [key: string]: never; }>;


export type AttemptPrisonEscapeMutation = { attemptPrisonEscape: { success: boolean, message: string, duration: number } };

export type PayBribePrisonMutationVariables = Exact<{ [key: string]: never; }>;


export type PayBribePrisonMutation = { payBribePrison: { success: boolean, message: string, money: number, bribeAccepted: boolean | null, bribeCost: number | null } };

export type GetBribeCostQueryVariables = Exact<{ [key: string]: never; }>;


export type GetBribeCostQuery = { bribeCost: number | null };

export type GetPrivateHospitalCostQueryVariables = Exact<{ [key: string]: never; }>;


export type GetPrivateHospitalCostQuery = { privateHospitalCost: number | null };

export type GetMyPrisonStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyPrisonStatusQuery = { myPrisonStatus: { isInPrison: boolean, prisonTime: string | null, escapeHasTried: boolean, escapeTime: string | null, prisonHasPaidBribe: boolean } };

export type CreateGangMutationVariables = Exact<{
  name: string;
  acronym: string;
  description: string;
  color: string;
  imageUrl?: string | null | undefined;
  recruitmentType: GangRecruitmentType;
}>;


export type CreateGangMutation = { createGang: { success: boolean, message: string } };

export type UpdateGangMutationVariables = Exact<{
  id: string | number;
  name?: string | null | undefined;
  acronym?: string | null | undefined;
  description?: string | null | undefined;
  color?: string | null | undefined;
  imageUrl?: string | null | undefined;
  recruitmentType?: GangRecruitmentType | null | undefined;
}>;


export type UpdateGangMutation = { updateGang: { success: boolean, message: string } };

export type GetScavengeLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetScavengeLocationsQuery = { scavengeLocations: Array<{ id: number, name: string, subtitle: string, emoteString: string, needAttack: number, successChance: number, prisonChance: number, hospitalChance: number, rewardMoneyMin: number, rewardMoneyMax: number, prisonText: string, hospitalText: string, rewardItems: Array<{ itemId: number, name: string, itemType: ScavengeRewardItemType, durationMin: number, durationMax: number, defaultImagePath: string }> }> };

export type GetMyScavengeStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyScavengeStatusQuery = { myScavengeStatus: { isScavenging: boolean, scavengingId: number | null, scavengeTime: string | null } };

export type GetRobLocationsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetRobLocationsQuery = { robLocations: Array<{ id: number, name: string, description: string, needAttack: number, successChance: number, rewardMin: number, rewardMax: number }> };

export type StartScavengeMutationVariables = Exact<{
  placeId: number;
}>;


export type StartScavengeMutation = { startScavenge: { success: boolean, message: string } };

export type StartRobLocationMutationVariables = Exact<{
  locationId: number;
}>;


export type StartRobLocationMutation = { startRobLocation: { success: boolean, message: string } };

export type GetMyLotteryStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyLotteryStatusQuery = { myLotteryStatus: { hasActiveDraw: boolean, drawId: number | null, drawTime: string | null, ticketPrice: number | null, ticketCost: number | null, isMegaDraw: boolean, totalTickets: number, prizePool: number, hasTicket: boolean, ticketId: number | null, previousWinnerName: string | null, previousPrize: number | null, money: number } };

export type BuyLotteryTicketMutationVariables = Exact<{ [key: string]: never; }>;


export type BuyLotteryTicketMutation = { buyLotteryTicket: { success: boolean, message: string, money: number, ticketId: number | null } };

export type GetMyHorseRaceStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyHorseRaceStatusQuery = { myHorseRaceStatus: { raceId: number | null, raceTime: string | null, isBettingOpen: boolean, totalBets: number, hasBet: boolean, betHorseId: number | null, betAmount: number | null, maxBet: number, money: number, horses: Array<{ id: number, name: string, description: string, emote: string, multiplier: number }> } };

export type PlaceHorseRaceBetMutationVariables = Exact<{
  raceId: number;
  horseId: number;
  amount: number;
}>;


export type PlaceHorseRaceBetMutation = { placeHorseRaceBet: { success: boolean, message: string, money: number, horseId: number | null, horseName: string | null, multiplier: number | null, amount: number | null, raceTime: string | null } };

export type PlayCoinFlipMutationVariables = Exact<{
  side: string;
  amount: number;
}>;


export type PlayCoinFlipMutation = { playCoinFlip: { success: boolean, message: string, money: number, won: boolean | null, resultSide: string | null, selectedSide: string | null, amount: number | null, prize: number | null } };

export type GetMyCasinoStatusQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyCasinoStatusQuery = { myCasinoStatus: { money: number } };

export type GetMultiplayerSessionsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMultiplayerSessionsQuery = { multiplayerSessions: Array<{ id: string, kind: string, phase: string, ownerId: string, targetId: string | null, targetNickname: string | null, gangId: number | null, gangName: string | null, investmentName: string | null, investmentImageUrl: string | null, investmentYield: number | null, hasHenchman: boolean, maxParticipants: number, bet: number | null, missionId: number | null, expiresAt: string | null, response: string | null, allowedResponses: Array<string>, aliveUserIds: Array<string>, result: string | null, duelDetails: { weaponName: string, weaponImageUrl: string | null, usedGrenade: boolean, hospitalMinutes: number, hospitalMinutesDelta: number, prisonMinutesDelta: number } | null, participants: Array<{ userId: string, nickname: string, attack: number, classId: number }>, events: Array<{ type: string, userId: string | null, outcome: string | null }> }> };

export type GetMultiplayerSessionQueryVariables = Exact<{
  id: string | number;
}>;


export type GetMultiplayerSessionQuery = { multiplayerSession: { id: string, kind: string, phase: string, ownerId: string, targetId: string | null, targetNickname: string | null, gangId: number | null, gangName: string | null, investmentName: string | null, investmentImageUrl: string | null, investmentYield: number | null, hasHenchman: boolean, maxParticipants: number, bet: number | null, missionId: number | null, expiresAt: string | null, response: string | null, allowedResponses: Array<string>, aliveUserIds: Array<string>, result: string | null, duelDetails: { weaponName: string, weaponImageUrl: string | null, usedGrenade: boolean, hospitalMinutes: number, hospitalMinutesDelta: number, prisonMinutesDelta: number } | null, participants: Array<{ userId: string, nickname: string, attack: number, classId: number }>, events: Array<{ type: string, userId: string | null, outcome: string | null }> } | null };

export type GetDefenderActionProfilesQueryVariables = Exact<{
  attackerId: string | number;
  defenderId: string | number;
}>;


export type GetDefenderActionProfilesQuery = { attacker: { id: string, avatarUrl: string | null, avatarDecoration: string } | null, defender: { id: string, money: number } | null };

export type StartBeatUpMutationVariables = Exact<{
  targetUserId: string | number;
  useGrenade?: boolean | null | undefined;
}>;


export type StartBeatUpMutation = { startBeatUp: { success: boolean, message: string, session: { id: string, kind: string, phase: string, ownerId: string, targetId: string | null, targetNickname: string | null, expiresAt: string | null, participants: Array<{ userId: string, nickname: string, attack: number, classId: number }> } | null } };

export type StartUserRobberyMutationVariables = Exact<{
  targetUserId: string | number;
  useGrenade?: boolean | null | undefined;
}>;


export type StartUserRobberyMutation = { startUserRobbery: { success: boolean, message: string, session: { id: string, kind: string, phase: string, ownerId: string, targetId: string | null, targetNickname: string | null, expiresAt: string | null, participants: Array<{ userId: string, nickname: string, attack: number, classId: number }> } | null } };

export type StartRussianRouletteMutationVariables = Exact<{
  bet: number;
}>;


export type StartRussianRouletteMutation = { startRussianRoulette: { success: boolean, message: string, session: { id: string, kind: string, phase: string, ownerId: string, maxParticipants: number, bet: number | null, expiresAt: string | null, participants: Array<{ userId: string, nickname: string, attack: number, classId: number }> } | null } };

export type StartInvestmentRobberyMutationVariables = Exact<{
  targetUserId: string | number;
}>;


export type StartInvestmentRobberyMutation = { startInvestmentRobbery: { success: boolean, message: string, session: { id: string, kind: string, phase: string, ownerId: string, targetId: string | null, targetNickname: string | null, gangId: number | null, gangName: string | null, maxParticipants: number, expiresAt: string | null, participants: Array<{ userId: string, nickname: string, attack: number, classId: number }> } | null } };

export type StartGangHeistMutationVariables = Exact<{
  missionId: number;
}>;


export type StartGangHeistMutation = { startGangHeist: { success: boolean, message: string, session: { id: string, kind: string, phase: string, ownerId: string, gangId: number | null, gangName: string | null, maxParticipants: number, missionId: number | null, expiresAt: string | null, participants: Array<{ userId: string, nickname: string, attack: number, classId: number }> } | null } };

export type BuyGangHeistGetawayCarsMutationVariables = Exact<{ [key: string]: never; }>;


export type BuyGangHeistGetawayCarsMutation = { startGangHeist: { success: boolean, message: string } };

export type JoinMultiplayerSessionMutationVariables = Exact<{
  sessionId: string | number;
}>;


export type JoinMultiplayerSessionMutation = { joinMultiplayerSession: { success: boolean, message: string, session: { id: string, kind: string, phase: string, aliveUserIds: Array<string>, expiresAt: string | null, participants: Array<{ userId: string, nickname: string }>, events: Array<{ type: string, userId: string | null, outcome: string | null }> } | null } };

export type LeaveMultiplayerSessionMutationVariables = Exact<{
  sessionId: string | number;
}>;


export type LeaveMultiplayerSessionMutation = { leaveMultiplayerSession: { success: boolean, message: string, session: { id: string, kind: string, phase: string, aliveUserIds: Array<string>, expiresAt: string | null, participants: Array<{ userId: string, nickname: string }>, events: Array<{ type: string, userId: string | null, outcome: string | null }> } | null } };

export type RespondMultiplayerSessionMutationVariables = Exact<{
  sessionId: string | number;
  response: string;
}>;


export type RespondMultiplayerSessionMutation = { respondMultiplayerSession: { success: boolean, message: string, session: { id: string, kind: string, phase: string, response: string | null, result: string | null } | null } };

export type AbortMultiplayerSessionMutationVariables = Exact<{
  sessionId: string | number;
}>;


export type AbortMultiplayerSessionMutation = { abortMultiplayerSession: { success: boolean, message: string, session: { id: string, phase: string, result: string | null } | null } };

export type GetMyInvestmentPageQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyInvestmentPageQuery = { myInvestmentPage: { money: number, isIdling: boolean, nextPaymentAt: string, investments: Array<{ id: number, name: string, description: string, price: number, hourlyYield: number, defense: number, henchmanFee: number }>, investment: { id: number, accumulatedYield: number, expiresAt: string, defense: number, henchmanEndsAt: string | null, henchmanHospitalized: boolean, hasHenchman: boolean, notifyYield: boolean } | null } };

export type BuyInvestmentMutationVariables = Exact<{
  investmentId: number;
}>;


export type BuyInvestmentMutation = { buyInvestment: { success: boolean, message: string } };

export type AbandonInvestmentMutationVariables = Exact<{ [key: string]: never; }>;


export type AbandonInvestmentMutation = { abandonInvestment: { success: boolean, message: string } };

export type HireInvestmentHenchmanMutationVariables = Exact<{ [key: string]: never; }>;


export type HireInvestmentHenchmanMutation = { hireInvestmentHenchman: { success: boolean, message: string } };

export type ToggleInvestmentYieldNotificationsMutationVariables = Exact<{ [key: string]: never; }>;


export type ToggleInvestmentYieldNotificationsMutation = { toggleInvestmentYieldNotifications: { success: boolean, message: string } };

export type GangRecruitmentBoardQueryVariables = Exact<{
  search?: string | null | undefined;
  type?: GangRecruitmentType | null | undefined;
  sortBy?: string | null | undefined;
  sortOrder?: string | null | undefined;
  limit?: number | null | undefined;
  offset?: number | null | undefined;
}>;


export type GangRecruitmentBoardQuery = { gangRecruitmentBoard: { total: number, entries: Array<{ id: string, name: string, acronym: string, description: string, level: number, joinCost: number, image: string | null, color: string, baseName: string | null, baseId: number, membersCount: number, maxMembers: number, recruitmentType: GangRecruitmentType }> } };

export type MyActiveGangJoinRequestQueryVariables = Exact<{ [key: string]: never; }>;


export type MyActiveGangJoinRequestQuery = { myActiveGangJoinRequest: { id: string, gangId: string, gangName: string, gangAcronym: string, userId: string, userName: string, message: string | null, status: GangJoinRequestStatus, createdAt: string } | null };

export type MyGangJoinRequestsHistoryQueryVariables = Exact<{
  limit?: number | null | undefined;
}>;


export type MyGangJoinRequestsHistoryQuery = { myGangJoinRequestsHistory: Array<{ id: string, gangId: string, gangName: string, gangAcronym: string, gangImage: string | null, gangColor: string | null, userId: string, userName: string, message: string | null, status: GangJoinRequestStatus, createdAt: string }> };

export type GangJoinRequestsQueryVariables = Exact<{
  gangId: string | number;
}>;


export type GangJoinRequestsQuery = { gangJoinRequests: Array<{ id: string, gangId: string, gangName: string, gangAcronym: string, userId: string, userName: string, userAvatarUrl: string | null, userAvatarDecoration: string | null, message: string | null, status: GangJoinRequestStatus, createdAt: string }> };

export type JoinOpenGangMutationVariables = Exact<{
  gangId: string | number;
}>;


export type JoinOpenGangMutation = { joinOpenGang: { success: boolean, message: string } };

export type ApplyToGangMutationVariables = Exact<{
  gangId: string | number;
  message?: string | null | undefined;
}>;


export type ApplyToGangMutation = { applyToGang: { success: boolean, message: string } };

export type CancelGangJoinRequestMutationVariables = Exact<{
  requestId?: string | number | null | undefined;
}>;


export type CancelGangJoinRequestMutation = { cancelGangJoinRequest: { success: boolean, message: string } };

export type ResolveGangJoinRequestMutationVariables = Exact<{
  gangId: string | number;
  requestId: string | number;
  accept: boolean;
}>;


export type ResolveGangJoinRequestMutation = { resolveGangJoinRequest: { success: boolean, message: string } };

export type MyGangInvitesQueryVariables = Exact<{ [key: string]: never; }>;


export type MyGangInvitesQuery = { myGangInvites: Array<{ notificationId: string, gangId: string, gangName: string, gangAcronym: string, joinCost: number }> };

export type RespondToGangInviteMutationVariables = Exact<{
  notificationId: string | number;
  accept: boolean;
}>;


export type RespondToGangInviteMutation = { respondToGangInvite: { success: boolean, message: string } };

export type GetNotificationUnreadCountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetNotificationUnreadCountQuery = { notificationUnreadCount: number };

export type GetMyNotificationsQueryVariables = Exact<{
  limit: number;
  offset: number;
  type?: number | null | undefined;
}>;


export type GetMyNotificationsQuery = { myNotifications: { total: number, unreadCount: number, entries: Array<{ id: string, body: string, type: number, createdAt: string, readAt: string | null }> } };

export type MarkNotificationReadMutationVariables = Exact<{
  id: string | number;
}>;


export type MarkNotificationReadMutation = { markNotificationRead: { success: boolean, unreadCount: number } };

export type MarkAllNotificationsReadMutationVariables = Exact<{ [key: string]: never; }>;


export type MarkAllNotificationsReadMutation = { markAllNotificationsRead: { success: boolean, unreadCount: number } };

export type GetChatMessagesQueryVariables = Exact<{
  scope: ChatScope;
  targetId?: string | number | null | undefined;
  beforeId?: string | number | null | undefined;
  limit?: number | null | undefined;
}>;


export type GetChatMessagesQuery = { chatMessages: { hasMore: boolean, canSend: boolean, messages: Array<{ id: string, scope: ChatScope, senderId: string, senderNickname: string | null, senderAvatarUrl: string | null, senderAvatarDecoration: string, recipientId: string | null, gangId: string | null, gangRole: string | null, content: string, isIgnored: boolean, canIgnore: boolean, isOfficial: boolean, promotedAt: string | null, createdAt: string }>, activePin: { messageId: string, expiresAt: string } | null } | null };

export type GetMyPrivateChatsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetMyPrivateChatsQuery = { myPrivateChats: Array<{ userId: string, nickname: string | null, avatarUrl: string | null, avatarDecoration: string, lastMessage: { id: string, senderId: string, content: string, createdAt: string } }> };

export type GetChatUnreadCountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetChatUnreadCountQuery = { chatUnreadCount: { global: number, gang: number, private: number } };

export type SendChatMessageMutationVariables = Exact<{
  scope: ChatScope;
  targetId?: string | number | null | undefined;
  content: string;
  megaphone?: boolean | null | undefined;
}>;


export type SendChatMessageMutation = { sendChatMessage: { success: boolean, message: string, specialCoinBalance: number | null, chatMessage: { id: string, scope: ChatScope, senderId: string, senderNickname: string | null, senderAvatarUrl: string | null, senderAvatarDecoration: string, recipientId: string | null, gangId: string | null, gangRole: string | null, content: string, isIgnored: boolean, canIgnore: boolean, isOfficial: boolean, promotedAt: string | null, createdAt: string } | null } };

export type MarkChatReadMutationVariables = Exact<{
  scope: ChatScope;
  targetId?: string | number | null | undefined;
}>;


export type MarkChatReadMutation = { markChatRead: { success: boolean, message: string } };

export type ReportChatMessageMutationVariables = Exact<{
  messageId: string | number;
  reason: string;
}>;


export type ReportChatMessageMutation = { reportChatMessage: { success: boolean, message: string } };

export type GetChatReportsQueryVariables = Exact<{
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  status?: ChatReportStatus | null | undefined;
}>;


export type GetChatReportsQuery = { chatReports: { total: number, entries: Array<{ id: string, messageId: string, scope: ChatScope, senderId: string, gangId: string | null, reporterId: string, snapshotContent: string, reason: string, status: ChatReportStatus, createdAt: string, resolvedAt: string | null }> } };

export type ResolveChatReportMutationVariables = Exact<{
  reportId: string | number;
  status: ChatReportStatus;
}>;


export type ResolveChatReportMutation = { resolveChatReport: { success: boolean, message: string } };

export type DeleteChatMessageMutationVariables = Exact<{
  messageId: string | number;
  scope: ChatScope;
  reportId?: string | number | null | undefined;
}>;


export type DeleteChatMessageMutation = { deleteChatMessage: { success: boolean, message: string } };


export const GetDashboardStatsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetDashboardStats"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dashboardStats"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"activeUsers"}},{"kind":"Field","name":{"kind":"Name","value":"totalPlayers"}},{"kind":"Field","name":{"kind":"Name","value":"allUsers"}},{"kind":"Field","name":{"kind":"Name","value":"classCounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"classId"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}},{"kind":"Field","name":{"kind":"Name","value":"bankVaultValue"}},{"kind":"Field","name":{"kind":"Name","value":"casinoVaultValue"}},{"kind":"Field","name":{"kind":"Name","value":"totalGangs"}},{"kind":"Field","name":{"kind":"Name","value":"prisonCount"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalCount"}},{"kind":"Field","name":{"kind":"Name","value":"jobCount"}},{"kind":"Field","name":{"kind":"Name","value":"scavengeCount"}},{"kind":"Field","name":{"kind":"Name","value":"casinoCount"}},{"kind":"Field","name":{"kind":"Name","value":"robberyCount"}},{"kind":"Field","name":{"kind":"Name","value":"beatUpCount"}},{"kind":"Field","name":{"kind":"Name","value":"idleCount"}},{"kind":"Field","name":{"kind":"Name","value":"englishCount"}},{"kind":"Field","name":{"kind":"Name","value":"portugueseCount"}},{"kind":"Field","name":{"kind":"Name","value":"spanishCount"}}]}}]}}]} as unknown as DocumentNode<GetDashboardStatsQuery, GetDashboardStatsQueryVariables>;
export const GetDashboardHistoryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetDashboardHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dashboardHistory"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"date"}},{"kind":"Field","name":{"kind":"Name","value":"activeUsers"}},{"kind":"Field","name":{"kind":"Name","value":"totalPlayers"}},{"kind":"Field","name":{"kind":"Name","value":"allUsers"}},{"kind":"Field","name":{"kind":"Name","value":"classCounts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"classId"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}},{"kind":"Field","name":{"kind":"Name","value":"totalGangs"}},{"kind":"Field","name":{"kind":"Name","value":"prisonCount"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalCount"}},{"kind":"Field","name":{"kind":"Name","value":"jobCount"}},{"kind":"Field","name":{"kind":"Name","value":"scavengeCount"}},{"kind":"Field","name":{"kind":"Name","value":"casinoCount"}},{"kind":"Field","name":{"kind":"Name","value":"robberyCount"}},{"kind":"Field","name":{"kind":"Name","value":"beatUpCount"}},{"kind":"Field","name":{"kind":"Name","value":"idleCount"}},{"kind":"Field","name":{"kind":"Name","value":"englishCount"}},{"kind":"Field","name":{"kind":"Name","value":"portugueseCount"}},{"kind":"Field","name":{"kind":"Name","value":"spanishCount"}}]}}]}}]} as unknown as DocumentNode<GetDashboardHistoryQuery, GetDashboardHistoryQueryVariables>;
export const GetDashboardItemPopularityDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetDashboardItemPopularity"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dashboardItemPopularity"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"itemId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"userCount"}}]}}]}}]} as unknown as DocumentNode<GetDashboardItemPopularityQuery, GetDashboardItemPopularityQueryVariables>;
export const GetEventsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetEvents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"events"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"periodStart"}},{"kind":"Field","name":{"kind":"Name","value":"periodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}}]}}]}}]} as unknown as DocumentNode<GetEventsQuery, GetEventsQueryVariables>;
export const GetMePageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMePage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"friendshipMode"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"situationId"}},{"kind":"Field","name":{"kind":"Name","value":"isInHospital"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalTime"}},{"kind":"Field","name":{"kind":"Name","value":"isInPrison"}},{"kind":"Field","name":{"kind":"Name","value":"prisonTime"}},{"kind":"Field","name":{"kind":"Name","value":"isWorking"}},{"kind":"Field","name":{"kind":"Name","value":"currentJobId"}},{"kind":"Field","name":{"kind":"Name","value":"jobEndsIn"}},{"kind":"Field","name":{"kind":"Name","value":"isScavenging"}},{"kind":"Field","name":{"kind":"Name","value":"scavengingId"}},{"kind":"Field","name":{"kind":"Name","value":"isWanted"}},{"kind":"Field","name":{"kind":"Name","value":"wantedTime"}},{"kind":"Field","name":{"kind":"Name","value":"isRobbing"}},{"kind":"Field","name":{"kind":"Name","value":"isBeingRobbed"}},{"kind":"Field","name":{"kind":"Name","value":"robberUserId"}},{"kind":"Field","name":{"kind":"Name","value":"robbedByUserId"}},{"kind":"Field","name":{"kind":"Name","value":"robberyLocationId"}},{"kind":"Field","name":{"kind":"Name","value":"robberyLocationName"}},{"kind":"Field","name":{"kind":"Name","value":"isBeating"}},{"kind":"Field","name":{"kind":"Name","value":"isBeingBeated"}},{"kind":"Field","name":{"kind":"Name","value":"beaterUserId"}},{"kind":"Field","name":{"kind":"Name","value":"beatenByUserId"}},{"kind":"Field","name":{"kind":"Name","value":"activityTargetNickname"}},{"kind":"Field","name":{"kind":"Name","value":"isInCasino"}},{"kind":"Field","name":{"kind":"Name","value":"isDefendingInvestment"}},{"kind":"Field","name":{"kind":"Name","value":"isInGangAction"}},{"kind":"Field","name":{"kind":"Name","value":"isDead"}},{"kind":"Field","name":{"kind":"Name","value":"deadUntil"}},{"kind":"Field","name":{"kind":"Name","value":"badges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"currentSeasonInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"season"}}]}},{"kind":"Field","name":{"kind":"Name","value":"activeEvents"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"periodStart"}},{"kind":"Field","name":{"kind":"Name","value":"periodEnd"}},{"kind":"Field","name":{"kind":"Name","value":"isActive"}}]}}]}}]} as unknown as DocumentNode<GetMePageQuery, GetMePageQueryVariables>;
export const GetBarStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetBarStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"barStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"happyHour"}},{"kind":"Field","name":{"kind":"Name","value":"canDrink"}},{"kind":"Field","name":{"kind":"Name","value":"sessionDrinkCount"}},{"kind":"Field","name":{"kind":"Name","value":"normalRecord"}},{"kind":"Field","name":{"kind":"Name","value":"happyHourRecord"}},{"kind":"Field","name":{"kind":"Name","value":"drunkCount"}}]}}]}}]} as unknown as DocumentNode<GetBarStatusQuery, GetBarStatusQueryVariables>;
export const DrinkAtBarDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DrinkAtBar"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"drinkAtBar"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"beverage"}},{"kind":"Field","name":{"kind":"Name","value":"sensation"}},{"kind":"Field","name":{"kind":"Name","value":"drinkCount"}},{"kind":"Field","name":{"kind":"Name","value":"happyHour"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalized"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalTime"}},{"kind":"Field","name":{"kind":"Name","value":"normalRecord"}},{"kind":"Field","name":{"kind":"Name","value":"happyHourRecord"}},{"kind":"Field","name":{"kind":"Name","value":"drunkCount"}}]}}]}}]} as unknown as DocumentNode<DrinkAtBarMutation, DrinkAtBarMutationVariables>;
export const GetBadgeCatalogDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetBadgeCatalog"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"badgeCatalog"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"special"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}},{"kind":"Field","name":{"kind":"Name","value":"seasonal"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}},{"kind":"Field","name":{"kind":"Name","value":"deprecated"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}}]}}]}}]} as unknown as DocumentNode<GetBadgeCatalogQuery, GetBadgeCatalogQueryVariables>;
export const GetAdminAuditLogsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAdminAuditLogs"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"actionId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"adminAuditLogs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"actionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"actionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"adminId"}},{"kind":"Field","name":{"kind":"Name","value":"adminName"}},{"kind":"Field","name":{"kind":"Name","value":"adminAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"adminIpAddress"}},{"kind":"Field","name":{"kind":"Name","value":"adminDeviceType"}},{"kind":"Field","name":{"kind":"Name","value":"adminOperatingSystem"}},{"kind":"Field","name":{"kind":"Name","value":"adminBrowser"}},{"kind":"Field","name":{"kind":"Name","value":"actionId"}},{"kind":"Field","name":{"kind":"Name","value":"targetUserId"}},{"kind":"Field","name":{"kind":"Name","value":"targetUserName"}},{"kind":"Field","name":{"kind":"Name","value":"targetUserAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"targetSettingId"}},{"kind":"Field","name":{"kind":"Name","value":"targetGangId"}},{"kind":"Field","name":{"kind":"Name","value":"targetGangName"}},{"kind":"Field","name":{"kind":"Name","value":"previousValue"}},{"kind":"Field","name":{"kind":"Name","value":"newValue"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<GetAdminAuditLogsQuery, GetAdminAuditLogsQueryVariables>;
export const GetSeasonInfoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetSeasonInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"seasonInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"number"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}},{"kind":"Field","name":{"kind":"Name","value":"daysRemaining"}},{"kind":"Field","name":{"kind":"Name","value":"mainHeistAllowed"}}]}}]}}]} as unknown as DocumentNode<GetSeasonInfoQuery, GetSeasonInfoQueryVariables>;
export const GetSeasonEndPreviewDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetSeasonEndPreview"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"seasonEndPreview"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"topMoney"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topGambler"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topSpender"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topThiefProfit"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topThiefQuantity"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topWorker"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topBeater"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topScavenger"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topHospital"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topBriber"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topEscaper"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topDrunk"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topInvestor"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}},{"kind":"Field","name":{"kind":"Name","value":"topGang"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"level"}}]}},{"kind":"Field","name":{"kind":"Name","value":"stats"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activeUsers"}},{"kind":"Field","name":{"kind":"Name","value":"activeGangs"}},{"kind":"Field","name":{"kind":"Name","value":"gangMembers"}},{"kind":"Field","name":{"kind":"Name","value":"gangRoles"}},{"kind":"Field","name":{"kind":"Name","value":"gangHeists"}},{"kind":"Field","name":{"kind":"Name","value":"items"}},{"kind":"Field","name":{"kind":"Name","value":"robberies"}},{"kind":"Field","name":{"kind":"Name","value":"notifications"}},{"kind":"Field","name":{"kind":"Name","value":"lotteryTickets"}},{"kind":"Field","name":{"kind":"Name","value":"investments"}},{"kind":"Field","name":{"kind":"Name","value":"horseRaceBets"}}]}}]}}]}}]} as unknown as DocumentNode<GetSeasonEndPreviewQuery, GetSeasonEndPreviewQueryVariables>;
export const SetMainHeistAllowedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetMainHeistAllowed"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"allowed"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setMainHeistAllowed"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"allowed"},"value":{"kind":"Variable","name":{"kind":"Name","value":"allowed"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetMainHeistAllowedMutation, SetMainHeistAllowedMutationVariables>;
export const EndSeasonDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"EndSeason"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"isPreSeason"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"endSeason"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"isPreSeason"},"value":{"kind":"Variable","name":{"kind":"Name","value":"isPreSeason"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<EndSeasonMutation, EndSeasonMutationVariables>;
export const CreateEventDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateEvent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"type"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"value"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"periodStart"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"periodEnd"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createEvent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"type"},"value":{"kind":"Variable","name":{"kind":"Name","value":"type"}}},{"kind":"Argument","name":{"kind":"Name","value":"value"},"value":{"kind":"Variable","name":{"kind":"Name","value":"value"}}},{"kind":"Argument","name":{"kind":"Name","value":"periodStart"},"value":{"kind":"Variable","name":{"kind":"Name","value":"periodStart"}}},{"kind":"Argument","name":{"kind":"Name","value":"periodEnd"},"value":{"kind":"Variable","name":{"kind":"Name","value":"periodEnd"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<CreateEventMutation, CreateEventMutationVariables>;
export const UpdateEventDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateEvent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"value"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"periodStart"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"periodEnd"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateEvent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"value"},"value":{"kind":"Variable","name":{"kind":"Name","value":"value"}}},{"kind":"Argument","name":{"kind":"Name","value":"periodStart"},"value":{"kind":"Variable","name":{"kind":"Name","value":"periodStart"}}},{"kind":"Argument","name":{"kind":"Name","value":"periodEnd"},"value":{"kind":"Variable","name":{"kind":"Name","value":"periodEnd"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<UpdateEventMutation, UpdateEventMutationVariables>;
export const DeleteEventDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteEvent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteEvent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<DeleteEventMutation, DeleteEventMutationVariables>;
export const SearchUsersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"SearchUsers"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"search"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"vipOnly"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortOrder"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"search"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"vipOnly"},"value":{"kind":"Variable","name":{"kind":"Name","value":"vipOnly"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortOrder"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortOrder"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"users"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"backgroundDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"isVip"}},{"kind":"Field","name":{"kind":"Name","value":"vipEternal"}},{"kind":"Field","name":{"kind":"Name","value":"vipTime"}},{"kind":"Field","name":{"kind":"Name","value":"situationId"}},{"kind":"Field","name":{"kind":"Name","value":"isDeveloper"}},{"kind":"Field","name":{"kind":"Name","value":"isModerator"}},{"kind":"Field","name":{"kind":"Name","value":"isHelper"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]}}]}}]} as unknown as DocumentNode<SearchUsersQuery, SearchUsersQueryVariables>;
export const GetTopUsersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetTopUsers"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"ranking"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserRanking"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"topUsers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"ranking"},"value":{"kind":"Variable","name":{"kind":"Name","value":"ranking"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"backgroundDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"gangName"}},{"kind":"Field","name":{"kind":"Name","value":"gangAcronym"}},{"kind":"Field","name":{"kind":"Name","value":"gangColor"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]}}]} as unknown as DocumentNode<GetTopUsersQuery, GetTopUsersQueryVariables>;
export const GetTopGangsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetTopGangs"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"topGangs"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"currentUserGangId"}},{"kind":"Field","name":{"kind":"Name","value":"currentUserGangName"}},{"kind":"Field","name":{"kind":"Name","value":"currentUserGangColor"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"acronym"}},{"kind":"Field","name":{"kind":"Name","value":"imageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"experience"}},{"kind":"Field","name":{"kind":"Name","value":"memberRole"}},{"kind":"Field","name":{"kind":"Name","value":"color"}}]}}]}}]}}]} as unknown as DocumentNode<GetTopGangsQuery, GetTopGangsQueryVariables>;
export const GetOnboardingPlayerDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetOnboardingPlayer"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"class"}}]}}]}}]} as unknown as DocumentNode<GetOnboardingPlayerQuery, GetOnboardingPlayerQueryVariables>;
export const GetUserProfileDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserProfile"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"friendshipMode"}},{"kind":"Field","name":{"kind":"Name","value":"online"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"backgroundDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"specialCoin"}},{"kind":"Field","name":{"kind":"Name","value":"isVip"}},{"kind":"Field","name":{"kind":"Name","value":"vipEternal"}},{"kind":"Field","name":{"kind":"Name","value":"vipTime"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"className"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"defense"}},{"kind":"Field","name":{"kind":"Name","value":"situationId"}},{"kind":"Field","name":{"kind":"Name","value":"isInHospital"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalTime"}},{"kind":"Field","name":{"kind":"Name","value":"isInPrison"}},{"kind":"Field","name":{"kind":"Name","value":"prisonTime"}},{"kind":"Field","name":{"kind":"Name","value":"isWorking"}},{"kind":"Field","name":{"kind":"Name","value":"currentJobId"}},{"kind":"Field","name":{"kind":"Name","value":"jobEndsIn"}},{"kind":"Field","name":{"kind":"Name","value":"isScavenging"}},{"kind":"Field","name":{"kind":"Name","value":"scavengingId"}},{"kind":"Field","name":{"kind":"Name","value":"scavengeTime"}},{"kind":"Field","name":{"kind":"Name","value":"isWanted"}},{"kind":"Field","name":{"kind":"Name","value":"wantedTime"}},{"kind":"Field","name":{"kind":"Name","value":"isRobbing"}},{"kind":"Field","name":{"kind":"Name","value":"isBeingRobbed"}},{"kind":"Field","name":{"kind":"Name","value":"robberUserId"}},{"kind":"Field","name":{"kind":"Name","value":"robbedByUserId"}},{"kind":"Field","name":{"kind":"Name","value":"robberyLocationId"}},{"kind":"Field","name":{"kind":"Name","value":"robberyLocationName"}},{"kind":"Field","name":{"kind":"Name","value":"isBeating"}},{"kind":"Field","name":{"kind":"Name","value":"isBeingBeated"}},{"kind":"Field","name":{"kind":"Name","value":"beatUpTime"}},{"kind":"Field","name":{"kind":"Name","value":"beaterUserId"}},{"kind":"Field","name":{"kind":"Name","value":"beatenByUserId"}},{"kind":"Field","name":{"kind":"Name","value":"activityTargetNickname"}},{"kind":"Field","name":{"kind":"Name","value":"isInCasino"}},{"kind":"Field","name":{"kind":"Name","value":"isDefendingInvestment"}},{"kind":"Field","name":{"kind":"Name","value":"isInGangAction"}},{"kind":"Field","name":{"kind":"Name","value":"isDead"}},{"kind":"Field","name":{"kind":"Name","value":"deadUntil"}},{"kind":"Field","name":{"kind":"Name","value":"badges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}}]}}]}}]} as unknown as DocumentNode<GetUserProfileQuery, GetUserProfileQueryVariables>;
export const GetMyFriendshipsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyFriendships"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myFriendships"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"modeUnlocksAt"}},{"kind":"Field","name":{"kind":"Name","value":"lastWebSeenAt"}},{"kind":"Field","name":{"kind":"Name","value":"friendCount"}},{"kind":"Field","name":{"kind":"Name","value":"friendLimit"}},{"kind":"Field","name":{"kind":"Name","value":"friends"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"friendshipMode"}},{"kind":"Field","name":{"kind":"Name","value":"lastWebSeenAt"}},{"kind":"Field","name":{"kind":"Name","value":"acceptedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"incoming"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"requestId"}},{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"outgoing"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"requestId"}},{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"ignoredUsers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"ignoredAt"}}]}}]}}]}}]} as unknown as DocumentNode<GetMyFriendshipsQuery, GetMyFriendshipsQueryVariables>;
export const SetUserIgnoredDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetUserIgnored"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"ignored"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setUserIgnored"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"ignored"},"value":{"kind":"Variable","name":{"kind":"Name","value":"ignored"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetUserIgnoredMutation, SetUserIgnoredMutationVariables>;
export const SendFriendRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SendFriendRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendFriendRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SendFriendRequestMutation, SendFriendRequestMutationVariables>;
export const ResolveFriendRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ResolveFriendRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"action"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"FriendRequestAction"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"resolveFriendRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"requestId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}}},{"kind":"Argument","name":{"kind":"Name","value":"action"},"value":{"kind":"Variable","name":{"kind":"Name","value":"action"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ResolveFriendRequestMutation, ResolveFriendRequestMutationVariables>;
export const RemoveFriendshipDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveFriendship"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeFriendship"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<RemoveFriendshipMutation, RemoveFriendshipMutationVariables>;
export const SetFriendshipModeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetFriendshipMode"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"mode"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"FriendshipMode"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setFriendshipMode"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"mode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"mode"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetFriendshipModeMutation, SetFriendshipModeMutationVariables>;
export const GetSpecialShopDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetSpecialShop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"specialShop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"vipPricePerDay"}},{"kind":"Field","name":{"kind":"Name","value":"vipMinimumDays"}},{"kind":"Field","name":{"kind":"Name","value":"skinBundles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"price"}},{"kind":"Field","name":{"kind":"Name","value":"owned"}},{"kind":"Field","name":{"kind":"Name","value":"skins"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"itemId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"imagePath"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecorations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"price"}},{"kind":"Field","name":{"kind":"Name","value":"owned"}}]}},{"kind":"Field","name":{"kind":"Name","value":"backgroundDecorations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"price"}},{"kind":"Field","name":{"kind":"Name","value":"owned"}}]}}]}}]}}]} as unknown as DocumentNode<GetSpecialShopQuery, GetSpecialShopQueryVariables>;
export const GetMyDecorationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyDecorations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myDecorations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"avatarDecorations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"className"}}]}},{"kind":"Field","name":{"kind":"Name","value":"backgroundDecorations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"className"}}]}}]}}]}}]} as unknown as DocumentNode<GetMyDecorationsQuery, GetMyDecorationsQueryVariables>;
export const GetMySkinBundlesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMySkinBundles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mySkinBundles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"skins"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"itemId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"imagePath"}}]}}]}}]}}]} as unknown as DocumentNode<GetMySkinBundlesQuery, GetMySkinBundlesQueryVariables>;
export const GetMySkinBundleIdsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMySkinBundleIds"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"mySkinBundles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<GetMySkinBundleIdsQuery, GetMySkinBundleIdsQueryVariables>;
export const BuySpecialShopVipDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"BuySpecialShopVip"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"days"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"buySpecialShopVip"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"days"},"value":{"kind":"Variable","name":{"kind":"Name","value":"days"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<BuySpecialShopVipMutation, BuySpecialShopVipMutationVariables>;
export const BuySpecialShopItemDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"BuySpecialShopItem"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"type"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SpecialShopItemType"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"buySpecialShopItem"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"type"},"value":{"kind":"Variable","name":{"kind":"Name","value":"type"}}},{"kind":"Argument","name":{"kind":"Name","value":"itemId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<BuySpecialShopItemMutation, BuySpecialShopItemMutationVariables>;
export const SetOwnDecorationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetOwnDecoration"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"type"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserDecorationType"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"decorationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setOwnDecoration"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"type"},"value":{"kind":"Variable","name":{"kind":"Name","value":"type"}}},{"kind":"Argument","name":{"kind":"Name","value":"decorationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"decorationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetOwnDecorationMutation, SetOwnDecorationMutationVariables>;
export const SetOwnBundleSkinDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetOwnBundleSkin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"bundleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setOwnBundleSkin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"bundleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"bundleId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetOwnBundleSkinMutation, SetOwnBundleSkinMutationVariables>;
export const SetOwnItemSkinDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetOwnItemSkin"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"bundleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setOwnItemSkin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"itemId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemId"}}},{"kind":"Argument","name":{"kind":"Name","value":"bundleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"bundleId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetOwnItemSkinMutation, SetOwnItemSkinMutationVariables>;
export const GetAlmsStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetAlmsStatus"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"receiverId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"almsStatus"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"receiverId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"receiverId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"canGive"}},{"kind":"Field","name":{"kind":"Name","value":"value"}}]}}]}}]} as unknown as DocumentNode<GetAlmsStatusQuery, GetAlmsStatusQueryVariables>;
export const GetUserInventoryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserInventory"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"quantity"}},{"kind":"Field","name":{"kind":"Name","value":"skin"}},{"kind":"Field","name":{"kind":"Name","value":"remainingTime"}}]}}]}}]}}]} as unknown as DocumentNode<GetUserInventoryQuery, GetUserInventoryQueryVariables>;
export const GetUserInvestmentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserInvestment"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"investment"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"defense"}},{"kind":"Field","name":{"kind":"Name","value":"nextPaymentValue"}},{"kind":"Field","name":{"kind":"Name","value":"henchmanEndsAt"}},{"kind":"Field","name":{"kind":"Name","value":"henchmanHospitalized"}}]}}]}}]}}]} as unknown as DocumentNode<GetUserInvestmentQuery, GetUserInvestmentQueryVariables>;
export const GetUserGangDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserGang"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gang"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"imageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"role"}}]}}]}}]}}]} as unknown as DocumentNode<GetUserGangQuery, GetUserGangQueryVariables>;
export const GetGangDetailDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetGangDetail"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gang"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"acronym"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"maxDepositAmount"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"experience"}},{"kind":"Field","name":{"kind":"Name","value":"xpForNextLevel"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"imageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"baseCost"}},{"kind":"Field","name":{"kind":"Name","value":"canBuyBase"}},{"kind":"Field","name":{"kind":"Name","value":"availableBases"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"modifierDefense"}},{"kind":"Field","name":{"kind":"Name","value":"modifierAttack"}},{"kind":"Field","name":{"kind":"Name","value":"modifierPrisonEscape"}}]}},{"kind":"Field","name":{"kind":"Name","value":"shipmentStartedAt"}},{"kind":"Field","name":{"kind":"Name","value":"shipmentArrivesAt"}},{"kind":"Field","name":{"kind":"Name","value":"importCost"}},{"kind":"Field","name":{"kind":"Name","value":"importSuccessChance"}},{"kind":"Field","name":{"kind":"Name","value":"importCooldownEndsAt"}},{"kind":"Field","name":{"kind":"Name","value":"canImport"}},{"kind":"Field","name":{"kind":"Name","value":"canStartImport"}},{"kind":"Field","name":{"kind":"Name","value":"canViewShipmentInfo"}},{"kind":"Field","name":{"kind":"Name","value":"heistTarget"}},{"kind":"Field","name":{"kind":"Name","value":"base"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"modifierDefense"}},{"kind":"Field","name":{"kind":"Name","value":"modifierAttack"}},{"kind":"Field","name":{"kind":"Name","value":"modifierPrisonEscape"}}]}},{"kind":"Field","name":{"kind":"Name","value":"recruitmentType"}},{"kind":"Field","name":{"kind":"Name","value":"leaderId"}},{"kind":"Field","name":{"kind":"Name","value":"leaderNickname"}},{"kind":"Field","name":{"kind":"Name","value":"leaderAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"members"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"backgroundDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"roleId"}},{"kind":"Field","name":{"kind":"Name","value":"roleName"}},{"kind":"Field","name":{"kind":"Name","value":"permissionCount"}},{"kind":"Field","name":{"kind":"Name","value":"depositAmount"}},{"kind":"Field","name":{"kind":"Name","value":"depositTime"}},{"kind":"Field","name":{"kind":"Name","value":"lastDepositAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"roles"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"canInvite"}},{"kind":"Field","name":{"kind":"Name","value":"canKick"}},{"kind":"Field","name":{"kind":"Name","value":"canPromote"}},{"kind":"Field","name":{"kind":"Name","value":"canEditGang"}},{"kind":"Field","name":{"kind":"Name","value":"canImport"}}]}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<GetGangDetailQuery, GetGangDetailQueryVariables>;
export const BuyGangBaseDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"BuyGangBase"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"baseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"buyGangBase"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"baseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"baseId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<BuyGangBaseMutation, BuyGangBaseMutationVariables>;
export const StartGangImportDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartGangImport"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startGangImport"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<StartGangImportMutation, StartGangImportMutationVariables>;
export const CancelGangImportDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CancelGangImport"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cancelGangImport"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<CancelGangImportMutation, CancelGangImportMutationVariables>;
export const SetGangMoneyDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetGangMoney"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"amount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"mode"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SetMoneyMode"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setGangMoney"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"amount"},"value":{"kind":"Variable","name":{"kind":"Name","value":"amount"}}},{"kind":"Argument","name":{"kind":"Name","value":"mode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"mode"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetGangMoneyMutation, SetGangMoneyMutationVariables>;
export const CreateGangRoleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateGangRole"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canInvite"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canKick"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canPromote"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canEditGang"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canImport"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createGangRole"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}},{"kind":"Argument","name":{"kind":"Name","value":"canInvite"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canInvite"}}},{"kind":"Argument","name":{"kind":"Name","value":"canKick"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canKick"}}},{"kind":"Argument","name":{"kind":"Name","value":"canPromote"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canPromote"}}},{"kind":"Argument","name":{"kind":"Name","value":"canEditGang"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canEditGang"}}},{"kind":"Argument","name":{"kind":"Name","value":"canImport"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canImport"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<CreateGangRoleMutation, CreateGangRoleMutationVariables>;
export const UpdateGangRoleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateGangRole"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"roleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canInvite"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canKick"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canPromote"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canEditGang"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"canImport"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateGangRole"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"roleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"roleId"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}},{"kind":"Argument","name":{"kind":"Name","value":"canInvite"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canInvite"}}},{"kind":"Argument","name":{"kind":"Name","value":"canKick"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canKick"}}},{"kind":"Argument","name":{"kind":"Name","value":"canPromote"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canPromote"}}},{"kind":"Argument","name":{"kind":"Name","value":"canEditGang"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canEditGang"}}},{"kind":"Argument","name":{"kind":"Name","value":"canImport"},"value":{"kind":"Variable","name":{"kind":"Name","value":"canImport"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<UpdateGangRoleMutation, UpdateGangRoleMutationVariables>;
export const UpdateGangMemberRoleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateGangMemberRole"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"roleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateGangMemberRole"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"targetUserId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}}},{"kind":"Argument","name":{"kind":"Name","value":"roleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"roleId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<UpdateGangMemberRoleMutation, UpdateGangMemberRoleMutationVariables>;
export const KickGangMemberDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"KickGangMember"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"kickGangMember"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"targetUserId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<KickGangMemberMutation, KickGangMemberMutationVariables>;
export const CommunicateGangDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CommunicateGang"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"message"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"communicateGang"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"message"},"value":{"kind":"Variable","name":{"kind":"Name","value":"message"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<CommunicateGangMutation, CommunicateGangMutationVariables>;
export const DepositGangDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DepositGang"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"amount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"depositGang"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"amount"},"value":{"kind":"Variable","name":{"kind":"Name","value":"amount"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<DepositGangMutation, DepositGangMutationVariables>;
export const LeaveGangDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"LeaveGang"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"leaveGang"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<LeaveGangMutation, LeaveGangMutationVariables>;
export const TransferGangDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"TransferGang"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"transferGang"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"targetUserId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<TransferGangMutation, TransferGangMutationVariables>;
export const InviteGangMemberDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"InviteGangMember"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"inviteGangMember"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"targetUserId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<InviteGangMemberMutation, InviteGangMemberMutationVariables>;
export const GetUserActivityStatsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserActivityStats"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"activityStats"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dailyMaxStreak"}},{"kind":"Field","name":{"kind":"Name","value":"dailyCurrentStreak"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalCount"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalTreatmentCount"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalTreatmentSum"}},{"kind":"Field","name":{"kind":"Name","value":"prisonCount"}},{"kind":"Field","name":{"kind":"Name","value":"escapeCount"}},{"kind":"Field","name":{"kind":"Name","value":"prisonBriberySum"}},{"kind":"Field","name":{"kind":"Name","value":"prisonBriberyCount"}},{"kind":"Field","name":{"kind":"Name","value":"robberySuccessCount"}},{"kind":"Field","name":{"kind":"Name","value":"robberyFailureCount"}},{"kind":"Field","name":{"kind":"Name","value":"robberySuccessRobbedSum"}},{"kind":"Field","name":{"kind":"Name","value":"robberyBeingRobbedCount"}},{"kind":"Field","name":{"kind":"Name","value":"robberyBeingRobbedSum"}},{"kind":"Field","name":{"kind":"Name","value":"beatUpSuccessCount"}},{"kind":"Field","name":{"kind":"Name","value":"beatUpFailureCount"}},{"kind":"Field","name":{"kind":"Name","value":"beatUpBeatedUpCount"}},{"kind":"Field","name":{"kind":"Name","value":"casinoWinCount"}},{"kind":"Field","name":{"kind":"Name","value":"casinoLoseCount"}},{"kind":"Field","name":{"kind":"Name","value":"casinoWinSum"}},{"kind":"Field","name":{"kind":"Name","value":"casinoLoseSum"}},{"kind":"Field","name":{"kind":"Name","value":"almsReceivedSum"}},{"kind":"Field","name":{"kind":"Name","value":"almsReceivedCount"}},{"kind":"Field","name":{"kind":"Name","value":"almsGivenSum"}},{"kind":"Field","name":{"kind":"Name","value":"almsGivenCount"}},{"kind":"Field","name":{"kind":"Name","value":"scavengeFoundCount"}},{"kind":"Field","name":{"kind":"Name","value":"scavengeFailures"}},{"kind":"Field","name":{"kind":"Name","value":"scavengeHospitalizations"}},{"kind":"Field","name":{"kind":"Name","value":"scavengePrisonizations"}},{"kind":"Field","name":{"kind":"Name","value":"jobReceivedSum"}},{"kind":"Field","name":{"kind":"Name","value":"jobReceivedCount"}},{"kind":"Field","name":{"kind":"Name","value":"investmentProfit"}},{"kind":"Field","name":{"kind":"Name","value":"shopSpentSum"}},{"kind":"Field","name":{"kind":"Name","value":"shopSpentCount"}}]}}]}}]}}]} as unknown as DocumentNode<GetUserActivityStatsQuery, GetUserActivityStatsQueryVariables>;
export const GetUserStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserStatus"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isInHospital"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalTime"}},{"kind":"Field","name":{"kind":"Name","value":"isInPrison"}},{"kind":"Field","name":{"kind":"Name","value":"prisonTime"}},{"kind":"Field","name":{"kind":"Name","value":"isWorking"}},{"kind":"Field","name":{"kind":"Name","value":"currentJobId"}},{"kind":"Field","name":{"kind":"Name","value":"jobEndsIn"}},{"kind":"Field","name":{"kind":"Name","value":"isScavenging"}},{"kind":"Field","name":{"kind":"Name","value":"scavengingId"}},{"kind":"Field","name":{"kind":"Name","value":"isWanted"}},{"kind":"Field","name":{"kind":"Name","value":"wantedTime"}},{"kind":"Field","name":{"kind":"Name","value":"isRobbing"}},{"kind":"Field","name":{"kind":"Name","value":"isBeingRobbed"}},{"kind":"Field","name":{"kind":"Name","value":"robberUserId"}},{"kind":"Field","name":{"kind":"Name","value":"robbedByUserId"}},{"kind":"Field","name":{"kind":"Name","value":"robberyLocationId"}},{"kind":"Field","name":{"kind":"Name","value":"robberyLocationName"}},{"kind":"Field","name":{"kind":"Name","value":"isBeating"}},{"kind":"Field","name":{"kind":"Name","value":"isBeingBeated"}},{"kind":"Field","name":{"kind":"Name","value":"beaterUserId"}},{"kind":"Field","name":{"kind":"Name","value":"beatenByUserId"}},{"kind":"Field","name":{"kind":"Name","value":"activityTargetNickname"}},{"kind":"Field","name":{"kind":"Name","value":"isInCasino"}},{"kind":"Field","name":{"kind":"Name","value":"isDefendingInvestment"}},{"kind":"Field","name":{"kind":"Name","value":"isInGangAction"}},{"kind":"Field","name":{"kind":"Name","value":"isDead"}},{"kind":"Field","name":{"kind":"Name","value":"deadUntil"}}]}}]}}]} as unknown as DocumentNode<GetUserStatusQuery, GetUserStatusQueryVariables>;
export const GetUserMetadataDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserMetadata"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"language"}},{"kind":"Field","name":{"kind":"Name","value":"voteCount"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]}}]} as unknown as DocumentNode<GetUserMetadataQuery, GetUserMetadataQueryVariables>;
export const GetUserSelfActionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserSelfActions"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"quantity"}}]}},{"kind":"Field","name":{"kind":"Name","value":"automaticGrenade"}},{"kind":"Field","name":{"kind":"Name","value":"dailyNextAvailableAt"}},{"kind":"Field","name":{"kind":"Name","value":"nicknameChangeCost"}},{"kind":"Field","name":{"kind":"Name","value":"classChangeCost"}},{"kind":"Field","name":{"kind":"Name","value":"class"}}]}}]}}]} as unknown as DocumentNode<GetUserSelfActionsQuery, GetUserSelfActionsQueryVariables>;
export const GetUserAdminActionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserAdminActions"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isInHospital"}},{"kind":"Field","name":{"kind":"Name","value":"isInPrison"}},{"kind":"Field","name":{"kind":"Name","value":"badges"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}}]}}]}}]}}]} as unknown as DocumentNode<GetUserAdminActionsQuery, GetUserAdminActionsQueryVariables>;
export const GetUserHistoryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserHistory"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userHistory"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"attackerId"}},{"kind":"Field","name":{"kind":"Name","value":"defenderId"}},{"kind":"Field","name":{"kind":"Name","value":"attacker"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}},{"kind":"Field","name":{"kind":"Name","value":"defender"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}}]}},{"kind":"Field","name":{"kind":"Name","value":"locationId"}},{"kind":"Field","name":{"kind":"Name","value":"locationName"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]}}]} as unknown as DocumentNode<GetUserHistoryQuery, GetUserHistoryQueryVariables>;
export const SetVaultBalanceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetVaultBalance"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"vault"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"VaultType"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"amount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setVaultBalance"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"vault"},"value":{"kind":"Variable","name":{"kind":"Name","value":"vault"}}},{"kind":"Argument","name":{"kind":"Name","value":"amount"},"value":{"kind":"Variable","name":{"kind":"Name","value":"amount"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetVaultBalanceMutation, SetVaultBalanceMutationVariables>;
export const SetMoneyDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetMoney"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"amount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"mode"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SetMoneyMode"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setMoney"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"amount"},"value":{"kind":"Variable","name":{"kind":"Name","value":"amount"}}},{"kind":"Argument","name":{"kind":"Name","value":"mode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"mode"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"money"}}]}}]}}]}}]} as unknown as DocumentNode<SetMoneyMutation, SetMoneyMutationVariables>;
export const CureUserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CureUser"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cureUser"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isInHospital"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalTime"}}]}}]}}]}}]} as unknown as DocumentNode<CureUserMutation, CureUserMutationVariables>;
export const FreeUserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"FreeUser"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"freeUser"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isInPrison"}},{"kind":"Field","name":{"kind":"Name","value":"prisonTime"}}]}}]}}]}}]} as unknown as DocumentNode<FreeUserMutation, FreeUserMutationVariables>;
export const ResetCooldownDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ResetCooldown"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"cooldown"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"resetCooldown"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"cooldown"},"value":{"kind":"Variable","name":{"kind":"Name","value":"cooldown"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ResetCooldownMutation, ResetCooldownMutationVariables>;
export const RemoveActionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveAction"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"action"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeAction"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"action"},"value":{"kind":"Variable","name":{"kind":"Name","value":"action"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<RemoveActionMutation, RemoveActionMutationVariables>;
export const SetItemDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetItem"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"mode"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SetMoneyMode"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hoursOrQuantity"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setItem"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"itemId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemId"}}},{"kind":"Argument","name":{"kind":"Name","value":"mode"},"value":{"kind":"Variable","name":{"kind":"Name","value":"mode"}}},{"kind":"Argument","name":{"kind":"Name","value":"hoursOrQuantity"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hoursOrQuantity"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetItemMutation, SetItemMutationVariables>;
export const AddSpecialCoinsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AddSpecialCoins"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"amount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addSpecialCoins"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"amount"},"value":{"kind":"Variable","name":{"kind":"Name","value":"amount"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<AddSpecialCoinsMutation, AddSpecialCoinsMutationVariables>;
export const SetClassDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetClass"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"classId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setClass"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"classId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"classId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetClassMutation, SetClassMutationVariables>;
export const SetNicknameDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetNickname"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"nickname"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setNickname"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"nickname"},"value":{"kind":"Variable","name":{"kind":"Name","value":"nickname"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetNicknameMutation, SetNicknameMutationVariables>;
export const ClaimDailyRewardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ClaimDailyReward"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"claimDailyReward"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ClaimDailyRewardMutation, ClaimDailyRewardMutationVariables>;
export const ChangeOwnNicknameDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ChangeOwnNickname"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"nickname"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"initialOnly"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"changeOwnNickname"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"nickname"},"value":{"kind":"Variable","name":{"kind":"Name","value":"nickname"}}},{"kind":"Argument","name":{"kind":"Name","value":"initialOnly"},"value":{"kind":"Variable","name":{"kind":"Name","value":"initialOnly"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ChangeOwnNicknameMutation, ChangeOwnNicknameMutationVariables>;
export const ChangeOwnClassDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ChangeOwnClass"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"classId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"initialOnly"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"changeOwnClass"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"classId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"classId"}}},{"kind":"Argument","name":{"kind":"Name","value":"initialOnly"},"value":{"kind":"Variable","name":{"kind":"Name","value":"initialOnly"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ChangeOwnClassMutation, ChangeOwnClassMutationVariables>;
export const SetOwnAutomaticGrenadeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetOwnAutomaticGrenade"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"enabled"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setOwnAutomaticGrenade"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"enabled"},"value":{"kind":"Variable","name":{"kind":"Name","value":"enabled"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetOwnAutomaticGrenadeMutation, SetOwnAutomaticGrenadeMutationVariables>;
export const GiveAlmsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"GiveAlms"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"receiverId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"giveAlms"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"receiverId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"receiverId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<GiveAlmsMutation, GiveAlmsMutationVariables>;
export const GiftVipDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"GiftVip"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"receiverId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"days"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"giftVip"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"receiverId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"receiverId"}}},{"kind":"Argument","name":{"kind":"Name","value":"days"},"value":{"kind":"Variable","name":{"kind":"Name","value":"days"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<GiftVipMutation, GiftVipMutationVariables>;
export const GetVipGiftOptionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetVipGiftOptions"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"giverId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"receiverId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","alias":{"kind":"Name","value":"giver"},"name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"giverId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"specialCoin"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"receiver"},"name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"receiverId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"vipEternal"}}]}},{"kind":"Field","name":{"kind":"Name","value":"specialShop"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"vipPricePerDay"}},{"kind":"Field","name":{"kind":"Name","value":"vipMinimumDays"}}]}}]}}]} as unknown as DocumentNode<GetVipGiftOptionsQuery, GetVipGiftOptionsQueryVariables>;
export const SetVipDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SetVip"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"days"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"eternal"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"setVip"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"days"},"value":{"kind":"Variable","name":{"kind":"Name","value":"days"}}},{"kind":"Argument","name":{"kind":"Name","value":"eternal"},"value":{"kind":"Variable","name":{"kind":"Name","value":"eternal"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SetVipMutation, SetVipMutationVariables>;
export const KillUserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"KillUser"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"days"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"killUser"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"days"},"value":{"kind":"Variable","name":{"kind":"Name","value":"days"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<KillUserMutation, KillUserMutationVariables>;
export const AddBadgeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AddBadge"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"badgeId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addBadge"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"badgeId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"badgeId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<AddBadgeMutation, AddBadgeMutationVariables>;
export const RemoveBadgeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RemoveBadge"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"badgeId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"removeBadge"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}},{"kind":"Argument","name":{"kind":"Name","value":"badgeId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"badgeId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<RemoveBadgeMutation, RemoveBadgeMutationVariables>;
export const SwapUsersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SwapUsers"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"firstUserId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"secondUserId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"swapUsers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"firstUserId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"firstUserId"}}},{"kind":"Argument","name":{"kind":"Name","value":"secondUserId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"secondUserId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<SwapUsersMutation, SwapUsersMutationVariables>;
export const DeleteUserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteUser"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"userId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteUser"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"userId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"userId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<DeleteUserMutation, DeleteUserMutationVariables>;
export const GetItemsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetItems"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"typeName"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"namePt"}},{"kind":"Field","name":{"kind":"Name","value":"nameEn"}},{"kind":"Field","name":{"kind":"Name","value":"nameEs"}},{"kind":"Field","name":{"kind":"Name","value":"price"}},{"kind":"Field","name":{"kind":"Name","value":"shop"}},{"kind":"Field","name":{"kind":"Name","value":"blackMarket"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"defense"}},{"kind":"Field","name":{"kind":"Name","value":"moneyAttack"}},{"kind":"Field","name":{"kind":"Name","value":"moneyDefense"}},{"kind":"Field","name":{"kind":"Name","value":"moreAttack"}},{"kind":"Field","name":{"kind":"Name","value":"moreDefense"}},{"kind":"Field","name":{"kind":"Name","value":"moreMoneyATK"}},{"kind":"Field","name":{"kind":"Name","value":"moreMoneyDEF"}},{"kind":"Field","name":{"kind":"Name","value":"extra"}},{"kind":"Field","name":{"kind":"Name","value":"special"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"day"}},{"kind":"Field","name":{"kind":"Name","value":"night"}}]}},{"kind":"Field","name":{"kind":"Name","value":"skins"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bundleId"}},{"kind":"Field","name":{"kind":"Name","value":"bundleName"}},{"kind":"Field","name":{"kind":"Name","value":"emoteId"}},{"kind":"Field","name":{"kind":"Name","value":"emoteString"}},{"kind":"Field","name":{"kind":"Name","value":"imagePath"}}]}},{"kind":"Field","name":{"kind":"Name","value":"userCount"}},{"kind":"Field","name":{"kind":"Name","value":"defaultImagePath"}}]}}]}}]} as unknown as DocumentNode<GetItemsQuery, GetItemsQueryVariables>;
export const GetItemDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetItem"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"item"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"typeName"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"price"}},{"kind":"Field","name":{"kind":"Name","value":"shop"}},{"kind":"Field","name":{"kind":"Name","value":"blackMarket"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"defense"}},{"kind":"Field","name":{"kind":"Name","value":"moneyAttack"}},{"kind":"Field","name":{"kind":"Name","value":"moneyDefense"}},{"kind":"Field","name":{"kind":"Name","value":"moreAttack"}},{"kind":"Field","name":{"kind":"Name","value":"moreDefense"}},{"kind":"Field","name":{"kind":"Name","value":"moreMoneyATK"}},{"kind":"Field","name":{"kind":"Name","value":"moreMoneyDEF"}},{"kind":"Field","name":{"kind":"Name","value":"extra"}},{"kind":"Field","name":{"kind":"Name","value":"special"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"day"}},{"kind":"Field","name":{"kind":"Name","value":"night"}}]}},{"kind":"Field","name":{"kind":"Name","value":"skins"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bundleId"}},{"kind":"Field","name":{"kind":"Name","value":"bundleName"}},{"kind":"Field","name":{"kind":"Name","value":"imagePath"}}]}},{"kind":"Field","name":{"kind":"Name","value":"userCount"}},{"kind":"Field","name":{"kind":"Name","value":"defaultImagePath"}}]}}]}}]} as unknown as DocumentNode<GetItemQuery, GetItemQueryVariables>;
export const GetBlackMarketOpenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetBlackMarketOpen"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"blackMarketOpen"}}]}}]} as unknown as DocumentNode<GetBlackMarketOpenQuery, GetBlackMarketOpenQueryVariables>;
export const BuyItemDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"BuyItem"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"itemId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"units"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"buyItem"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"itemId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"itemId"}}},{"kind":"Argument","name":{"kind":"Name","value":"units"},"value":{"kind":"Variable","name":{"kind":"Name","value":"units"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"money"}}]}}]}}]} as unknown as DocumentNode<BuyItemMutation, BuyItemMutationVariables>;
export const GetJobsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetJobs"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"jobs"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"duration"}},{"kind":"Field","name":{"kind":"Name","value":"salary"}},{"kind":"Field","name":{"kind":"Name","value":"special"}},{"kind":"Field","name":{"kind":"Name","value":"needItems"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"defaultImagePath"}}]}}]}}]}}]} as unknown as DocumentNode<GetJobsQuery, GetJobsQueryVariables>;
export const GetUserJobStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetUserJobStatus"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isWorking"}},{"kind":"Field","name":{"kind":"Name","value":"currentJobId"}},{"kind":"Field","name":{"kind":"Name","value":"jobEndsIn"}},{"kind":"Field","name":{"kind":"Name","value":"isScavenging"}},{"kind":"Field","name":{"kind":"Name","value":"isInPrison"}},{"kind":"Field","name":{"kind":"Name","value":"isInHospital"}},{"kind":"Field","name":{"kind":"Name","value":"isInCasino"}},{"kind":"Field","name":{"kind":"Name","value":"isRobbing"}},{"kind":"Field","name":{"kind":"Name","value":"isBeingRobbed"}},{"kind":"Field","name":{"kind":"Name","value":"isBeating"}},{"kind":"Field","name":{"kind":"Name","value":"isBeingBeated"}},{"kind":"Field","name":{"kind":"Name","value":"isDefendingInvestment"}},{"kind":"Field","name":{"kind":"Name","value":"isInGangAction"}},{"kind":"Field","name":{"kind":"Name","value":"isDead"}},{"kind":"Field","name":{"kind":"Name","value":"escapeHasTried"}},{"kind":"Field","name":{"kind":"Name","value":"prisonHasPaidBribe"}},{"kind":"Field","name":{"kind":"Name","value":"items"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<GetUserJobStatusQuery, GetUserJobStatusQueryVariables>;
export const StartJobDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartJob"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"jobId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startJob"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"jobId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"jobId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isWorking"}},{"kind":"Field","name":{"kind":"Name","value":"jobEndsIn"}},{"kind":"Field","name":{"kind":"Name","value":"money"}}]}}]}}]}}]} as unknown as DocumentNode<StartJobMutation, StartJobMutationVariables>;
export const CancelJobDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CancelJob"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cancelJob"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"isWorking"}},{"kind":"Field","name":{"kind":"Name","value":"jobEndsIn"}},{"kind":"Field","name":{"kind":"Name","value":"money"}}]}}]}}]}}]} as unknown as DocumentNode<CancelJobMutation, CancelJobMutationVariables>;
export const GetHospitalizedUsersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetHospitalizedUsers"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"search"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortOrder"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hospitalizedUsers"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"search"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortOrder"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortOrder"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalTime"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalCount"}}]}}]}}]}}]} as unknown as DocumentNode<GetHospitalizedUsersQuery, GetHospitalizedUsersQueryVariables>;
export const GetDeadUsersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetDeadUsers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deadUsers"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"deadUntil"}}]}}]}}]} as unknown as DocumentNode<GetDeadUsersQuery, GetDeadUsersQueryVariables>;
export const GetPrisonersDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetPrisoners"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"search"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortOrder"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"prisoners"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"search"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortOrder"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortOrder"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"class"}},{"kind":"Field","name":{"kind":"Name","value":"prisonTime"}},{"kind":"Field","name":{"kind":"Name","value":"robberyFailureCount"}},{"kind":"Field","name":{"kind":"Name","value":"escapeCount"}}]}}]}}]}}]} as unknown as DocumentNode<GetPrisonersQuery, GetPrisonersQueryVariables>;
export const PayPrivateHospitalDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PayPrivateHospital"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"payPrivateHospital"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"privatePrice"}}]}}]}}]} as unknown as DocumentNode<PayPrivateHospitalMutation, PayPrivateHospitalMutationVariables>;
export const AttemptPrisonEscapeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AttemptPrisonEscape"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"attemptPrisonEscape"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"duration"}}]}}]}}]} as unknown as DocumentNode<AttemptPrisonEscapeMutation, AttemptPrisonEscapeMutationVariables>;
export const PayBribePrisonDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PayBribePrison"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"payBribePrison"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"bribeAccepted"}},{"kind":"Field","name":{"kind":"Name","value":"bribeCost"}}]}}]}}]} as unknown as DocumentNode<PayBribePrisonMutation, PayBribePrisonMutationVariables>;
export const GetBribeCostDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetBribeCost"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bribeCost"}}]}}]} as unknown as DocumentNode<GetBribeCostQuery, GetBribeCostQueryVariables>;
export const GetPrivateHospitalCostDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetPrivateHospitalCost"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"privateHospitalCost"}}]}}]} as unknown as DocumentNode<GetPrivateHospitalCostQuery, GetPrivateHospitalCostQueryVariables>;
export const GetMyPrisonStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyPrisonStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myPrisonStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isInPrison"}},{"kind":"Field","name":{"kind":"Name","value":"prisonTime"}},{"kind":"Field","name":{"kind":"Name","value":"escapeHasTried"}},{"kind":"Field","name":{"kind":"Name","value":"escapeTime"}},{"kind":"Field","name":{"kind":"Name","value":"prisonHasPaidBribe"}}]}}]}}]} as unknown as DocumentNode<GetMyPrisonStatusQuery, GetMyPrisonStatusQueryVariables>;
export const CreateGangDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateGang"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"acronym"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"description"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"color"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"imageUrl"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"recruitmentType"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"GangRecruitmentType"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createGang"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}},{"kind":"Argument","name":{"kind":"Name","value":"acronym"},"value":{"kind":"Variable","name":{"kind":"Name","value":"acronym"}}},{"kind":"Argument","name":{"kind":"Name","value":"description"},"value":{"kind":"Variable","name":{"kind":"Name","value":"description"}}},{"kind":"Argument","name":{"kind":"Name","value":"color"},"value":{"kind":"Variable","name":{"kind":"Name","value":"color"}}},{"kind":"Argument","name":{"kind":"Name","value":"imageUrl"},"value":{"kind":"Variable","name":{"kind":"Name","value":"imageUrl"}}},{"kind":"Argument","name":{"kind":"Name","value":"recruitmentType"},"value":{"kind":"Variable","name":{"kind":"Name","value":"recruitmentType"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<CreateGangMutation, CreateGangMutationVariables>;
export const UpdateGangDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UpdateGang"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"name"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"acronym"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"description"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"color"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"imageUrl"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"recruitmentType"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"GangRecruitmentType"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateGang"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"name"},"value":{"kind":"Variable","name":{"kind":"Name","value":"name"}}},{"kind":"Argument","name":{"kind":"Name","value":"acronym"},"value":{"kind":"Variable","name":{"kind":"Name","value":"acronym"}}},{"kind":"Argument","name":{"kind":"Name","value":"description"},"value":{"kind":"Variable","name":{"kind":"Name","value":"description"}}},{"kind":"Argument","name":{"kind":"Name","value":"color"},"value":{"kind":"Variable","name":{"kind":"Name","value":"color"}}},{"kind":"Argument","name":{"kind":"Name","value":"imageUrl"},"value":{"kind":"Variable","name":{"kind":"Name","value":"imageUrl"}}},{"kind":"Argument","name":{"kind":"Name","value":"recruitmentType"},"value":{"kind":"Variable","name":{"kind":"Name","value":"recruitmentType"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<UpdateGangMutation, UpdateGangMutationVariables>;
export const GetScavengeLocationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetScavengeLocations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"scavengeLocations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"subtitle"}},{"kind":"Field","name":{"kind":"Name","value":"emoteString"}},{"kind":"Field","name":{"kind":"Name","value":"needAttack"}},{"kind":"Field","name":{"kind":"Name","value":"successChance"}},{"kind":"Field","name":{"kind":"Name","value":"prisonChance"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalChance"}},{"kind":"Field","name":{"kind":"Name","value":"rewardMoneyMin"}},{"kind":"Field","name":{"kind":"Name","value":"rewardMoneyMax"}},{"kind":"Field","name":{"kind":"Name","value":"rewardItems"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"itemId"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"itemType"}},{"kind":"Field","name":{"kind":"Name","value":"durationMin"}},{"kind":"Field","name":{"kind":"Name","value":"durationMax"}},{"kind":"Field","name":{"kind":"Name","value":"defaultImagePath"}}]}},{"kind":"Field","name":{"kind":"Name","value":"prisonText"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalText"}}]}}]}}]} as unknown as DocumentNode<GetScavengeLocationsQuery, GetScavengeLocationsQueryVariables>;
export const GetMyScavengeStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyScavengeStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myScavengeStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"isScavenging"}},{"kind":"Field","name":{"kind":"Name","value":"scavengingId"}},{"kind":"Field","name":{"kind":"Name","value":"scavengeTime"}}]}}]}}]} as unknown as DocumentNode<GetMyScavengeStatusQuery, GetMyScavengeStatusQueryVariables>;
export const GetRobLocationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetRobLocations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"robLocations"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"needAttack"}},{"kind":"Field","name":{"kind":"Name","value":"successChance"}},{"kind":"Field","name":{"kind":"Name","value":"rewardMin"}},{"kind":"Field","name":{"kind":"Name","value":"rewardMax"}}]}}]}}]} as unknown as DocumentNode<GetRobLocationsQuery, GetRobLocationsQueryVariables>;
export const StartScavengeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartScavenge"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"placeId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startScavenge"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"placeId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"placeId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<StartScavengeMutation, StartScavengeMutationVariables>;
export const StartRobLocationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartRobLocation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"locationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startRobLocation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"locationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"locationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<StartRobLocationMutation, StartRobLocationMutationVariables>;
export const GetMyLotteryStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyLotteryStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myLotteryStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hasActiveDraw"}},{"kind":"Field","name":{"kind":"Name","value":"drawId"}},{"kind":"Field","name":{"kind":"Name","value":"drawTime"}},{"kind":"Field","name":{"kind":"Name","value":"ticketPrice"}},{"kind":"Field","name":{"kind":"Name","value":"ticketCost"}},{"kind":"Field","name":{"kind":"Name","value":"isMegaDraw"}},{"kind":"Field","name":{"kind":"Name","value":"totalTickets"}},{"kind":"Field","name":{"kind":"Name","value":"prizePool"}},{"kind":"Field","name":{"kind":"Name","value":"hasTicket"}},{"kind":"Field","name":{"kind":"Name","value":"ticketId"}},{"kind":"Field","name":{"kind":"Name","value":"previousWinnerName"}},{"kind":"Field","name":{"kind":"Name","value":"previousPrize"}},{"kind":"Field","name":{"kind":"Name","value":"money"}}]}}]}}]} as unknown as DocumentNode<GetMyLotteryStatusQuery, GetMyLotteryStatusQueryVariables>;
export const BuyLotteryTicketDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"BuyLotteryTicket"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"buyLotteryTicket"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"ticketId"}}]}}]}}]} as unknown as DocumentNode<BuyLotteryTicketMutation, BuyLotteryTicketMutationVariables>;
export const GetMyHorseRaceStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyHorseRaceStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myHorseRaceStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"raceId"}},{"kind":"Field","name":{"kind":"Name","value":"raceTime"}},{"kind":"Field","name":{"kind":"Name","value":"isBettingOpen"}},{"kind":"Field","name":{"kind":"Name","value":"totalBets"}},{"kind":"Field","name":{"kind":"Name","value":"hasBet"}},{"kind":"Field","name":{"kind":"Name","value":"betHorseId"}},{"kind":"Field","name":{"kind":"Name","value":"betAmount"}},{"kind":"Field","name":{"kind":"Name","value":"maxBet"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"horses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"emote"}},{"kind":"Field","name":{"kind":"Name","value":"multiplier"}}]}}]}}]}}]} as unknown as DocumentNode<GetMyHorseRaceStatusQuery, GetMyHorseRaceStatusQueryVariables>;
export const PlaceHorseRaceBetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PlaceHorseRaceBet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"raceId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"horseId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"amount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"placeHorseRaceBet"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"raceId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"raceId"}}},{"kind":"Argument","name":{"kind":"Name","value":"horseId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"horseId"}}},{"kind":"Argument","name":{"kind":"Name","value":"amount"},"value":{"kind":"Variable","name":{"kind":"Name","value":"amount"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"horseId"}},{"kind":"Field","name":{"kind":"Name","value":"horseName"}},{"kind":"Field","name":{"kind":"Name","value":"multiplier"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"raceTime"}}]}}]}}]} as unknown as DocumentNode<PlaceHorseRaceBetMutation, PlaceHorseRaceBetMutationVariables>;
export const PlayCoinFlipDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PlayCoinFlip"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"side"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"amount"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"playCoinFlip"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"side"},"value":{"kind":"Variable","name":{"kind":"Name","value":"side"}}},{"kind":"Argument","name":{"kind":"Name","value":"amount"},"value":{"kind":"Variable","name":{"kind":"Name","value":"amount"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"won"}},{"kind":"Field","name":{"kind":"Name","value":"resultSide"}},{"kind":"Field","name":{"kind":"Name","value":"selectedSide"}},{"kind":"Field","name":{"kind":"Name","value":"amount"}},{"kind":"Field","name":{"kind":"Name","value":"prize"}}]}}]}}]} as unknown as DocumentNode<PlayCoinFlipMutation, PlayCoinFlipMutationVariables>;
export const GetMyCasinoStatusDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyCasinoStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myCasinoStatus"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"money"}}]}}]}}]} as unknown as DocumentNode<GetMyCasinoStatusQuery, GetMyCasinoStatusQueryVariables>;
export const GetMultiplayerSessionsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMultiplayerSessions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"multiplayerSessions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"duelDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"weaponName"}},{"kind":"Field","name":{"kind":"Name","value":"weaponImageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"usedGrenade"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalMinutesDelta"}},{"kind":"Field","name":{"kind":"Name","value":"prisonMinutesDelta"}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"ownerId"}},{"kind":"Field","name":{"kind":"Name","value":"targetId"}},{"kind":"Field","name":{"kind":"Name","value":"targetNickname"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangName"}},{"kind":"Field","name":{"kind":"Name","value":"investmentName"}},{"kind":"Field","name":{"kind":"Name","value":"investmentImageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"investmentYield"}},{"kind":"Field","name":{"kind":"Name","value":"hasHenchman"}},{"kind":"Field","name":{"kind":"Name","value":"participants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"classId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"maxParticipants"}},{"kind":"Field","name":{"kind":"Name","value":"bet"}},{"kind":"Field","name":{"kind":"Name","value":"missionId"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"response"}},{"kind":"Field","name":{"kind":"Name","value":"allowedResponses"}},{"kind":"Field","name":{"kind":"Name","value":"events"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"outcome"}}]}},{"kind":"Field","name":{"kind":"Name","value":"aliveUserIds"}},{"kind":"Field","name":{"kind":"Name","value":"result"}}]}}]}}]} as unknown as DocumentNode<GetMultiplayerSessionsQuery, GetMultiplayerSessionsQueryVariables>;
export const GetMultiplayerSessionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMultiplayerSession"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"multiplayerSession"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"duelDetails"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"weaponName"}},{"kind":"Field","name":{"kind":"Name","value":"weaponImageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"usedGrenade"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalMinutes"}},{"kind":"Field","name":{"kind":"Name","value":"hospitalMinutesDelta"}},{"kind":"Field","name":{"kind":"Name","value":"prisonMinutesDelta"}}]}},{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"ownerId"}},{"kind":"Field","name":{"kind":"Name","value":"targetId"}},{"kind":"Field","name":{"kind":"Name","value":"targetNickname"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangName"}},{"kind":"Field","name":{"kind":"Name","value":"investmentName"}},{"kind":"Field","name":{"kind":"Name","value":"investmentImageUrl"}},{"kind":"Field","name":{"kind":"Name","value":"investmentYield"}},{"kind":"Field","name":{"kind":"Name","value":"hasHenchman"}},{"kind":"Field","name":{"kind":"Name","value":"participants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"classId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"maxParticipants"}},{"kind":"Field","name":{"kind":"Name","value":"bet"}},{"kind":"Field","name":{"kind":"Name","value":"missionId"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"response"}},{"kind":"Field","name":{"kind":"Name","value":"allowedResponses"}},{"kind":"Field","name":{"kind":"Name","value":"events"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"outcome"}}]}},{"kind":"Field","name":{"kind":"Name","value":"aliveUserIds"}},{"kind":"Field","name":{"kind":"Name","value":"result"}}]}}]}}]} as unknown as DocumentNode<GetMultiplayerSessionQuery, GetMultiplayerSessionQueryVariables>;
export const GetDefenderActionProfilesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetDefenderActionProfiles"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"attackerId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"defenderId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","alias":{"kind":"Name","value":"attacker"},"name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"attackerId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}}]}},{"kind":"Field","alias":{"kind":"Name","value":"defender"},"name":{"kind":"Name","value":"user"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"defenderId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"money"}}]}}]}}]} as unknown as DocumentNode<GetDefenderActionProfilesQuery, GetDefenderActionProfilesQueryVariables>;
export const StartBeatUpDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartBeatUp"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"useGrenade"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startBeatUp"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"targetUserId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}}},{"kind":"Argument","name":{"kind":"Name","value":"useGrenade"},"value":{"kind":"Variable","name":{"kind":"Name","value":"useGrenade"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"ownerId"}},{"kind":"Field","name":{"kind":"Name","value":"targetId"}},{"kind":"Field","name":{"kind":"Name","value":"targetNickname"}},{"kind":"Field","name":{"kind":"Name","value":"participants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"classId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}}]}}]}}]} as unknown as DocumentNode<StartBeatUpMutation, StartBeatUpMutationVariables>;
export const StartUserRobberyDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartUserRobbery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"useGrenade"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startUserRobbery"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"targetUserId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}}},{"kind":"Argument","name":{"kind":"Name","value":"useGrenade"},"value":{"kind":"Variable","name":{"kind":"Name","value":"useGrenade"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"ownerId"}},{"kind":"Field","name":{"kind":"Name","value":"targetId"}},{"kind":"Field","name":{"kind":"Name","value":"targetNickname"}},{"kind":"Field","name":{"kind":"Name","value":"participants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"classId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}}]}}]}}]} as unknown as DocumentNode<StartUserRobberyMutation, StartUserRobberyMutationVariables>;
export const StartRussianRouletteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartRussianRoulette"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"bet"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startRussianRoulette"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"bet"},"value":{"kind":"Variable","name":{"kind":"Name","value":"bet"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"ownerId"}},{"kind":"Field","name":{"kind":"Name","value":"participants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"classId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"maxParticipants"}},{"kind":"Field","name":{"kind":"Name","value":"bet"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}}]}}]}}]} as unknown as DocumentNode<StartRussianRouletteMutation, StartRussianRouletteMutationVariables>;
export const StartInvestmentRobberyDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartInvestmentRobbery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startInvestmentRobbery"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"targetUserId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetUserId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"ownerId"}},{"kind":"Field","name":{"kind":"Name","value":"targetId"}},{"kind":"Field","name":{"kind":"Name","value":"targetNickname"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangName"}},{"kind":"Field","name":{"kind":"Name","value":"participants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"classId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"maxParticipants"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}}]}}]}}]} as unknown as DocumentNode<StartInvestmentRobberyMutation, StartInvestmentRobberyMutationVariables>;
export const StartGangHeistDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"StartGangHeist"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"missionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startGangHeist"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"missionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"missionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"ownerId"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangName"}},{"kind":"Field","name":{"kind":"Name","value":"participants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"attack"}},{"kind":"Field","name":{"kind":"Name","value":"classId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"maxParticipants"}},{"kind":"Field","name":{"kind":"Name","value":"missionId"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}}]}}]}}]} as unknown as DocumentNode<StartGangHeistMutation, StartGangHeistMutationVariables>;
export const BuyGangHeistGetawayCarsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"BuyGangHeistGetawayCars"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"startGangHeist"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"missionId"},"value":{"kind":"IntValue","value":"2"}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<BuyGangHeistGetawayCarsMutation, BuyGangHeistGetawayCarsMutationVariables>;
export const JoinMultiplayerSessionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"JoinMultiplayerSession"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sessionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"joinMultiplayerSession"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"sessionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sessionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"participants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}}]}},{"kind":"Field","name":{"kind":"Name","value":"events"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"outcome"}}]}},{"kind":"Field","name":{"kind":"Name","value":"aliveUserIds"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}}]}}]}}]} as unknown as DocumentNode<JoinMultiplayerSessionMutation, JoinMultiplayerSessionMutationVariables>;
export const LeaveMultiplayerSessionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"LeaveMultiplayerSession"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sessionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"leaveMultiplayerSession"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"sessionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sessionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"participants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}}]}},{"kind":"Field","name":{"kind":"Name","value":"events"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"outcome"}}]}},{"kind":"Field","name":{"kind":"Name","value":"aliveUserIds"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}}]}}]}}]} as unknown as DocumentNode<LeaveMultiplayerSessionMutation, LeaveMultiplayerSessionMutationVariables>;
export const RespondMultiplayerSessionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RespondMultiplayerSession"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sessionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"response"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"respondMultiplayerSession"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"sessionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sessionId"}}},{"kind":"Argument","name":{"kind":"Name","value":"response"},"value":{"kind":"Variable","name":{"kind":"Name","value":"response"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"kind"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"response"}},{"kind":"Field","name":{"kind":"Name","value":"result"}}]}}]}}]}}]} as unknown as DocumentNode<RespondMultiplayerSessionMutation, RespondMultiplayerSessionMutationVariables>;
export const AbortMultiplayerSessionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AbortMultiplayerSession"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sessionId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"abortMultiplayerSession"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"sessionId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sessionId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"session"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"phase"}},{"kind":"Field","name":{"kind":"Name","value":"result"}}]}}]}}]}}]} as unknown as DocumentNode<AbortMultiplayerSessionMutation, AbortMultiplayerSessionMutationVariables>;
export const GetMyInvestmentPageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyInvestmentPage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myInvestmentPage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"money"}},{"kind":"Field","name":{"kind":"Name","value":"isIdling"}},{"kind":"Field","name":{"kind":"Name","value":"nextPaymentAt"}},{"kind":"Field","name":{"kind":"Name","value":"investments"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"price"}},{"kind":"Field","name":{"kind":"Name","value":"hourlyYield"}},{"kind":"Field","name":{"kind":"Name","value":"defense"}},{"kind":"Field","name":{"kind":"Name","value":"henchmanFee"}}]}},{"kind":"Field","name":{"kind":"Name","value":"investment"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"accumulatedYield"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"defense"}},{"kind":"Field","name":{"kind":"Name","value":"henchmanEndsAt"}},{"kind":"Field","name":{"kind":"Name","value":"henchmanHospitalized"}},{"kind":"Field","name":{"kind":"Name","value":"hasHenchman"}},{"kind":"Field","name":{"kind":"Name","value":"notifyYield"}}]}}]}}]}}]} as unknown as DocumentNode<GetMyInvestmentPageQuery, GetMyInvestmentPageQueryVariables>;
export const BuyInvestmentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"BuyInvestment"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"investmentId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"buyInvestment"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"investmentId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"investmentId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<BuyInvestmentMutation, BuyInvestmentMutationVariables>;
export const AbandonInvestmentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AbandonInvestment"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"abandonInvestment"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<AbandonInvestmentMutation, AbandonInvestmentMutationVariables>;
export const HireInvestmentHenchmanDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"HireInvestmentHenchman"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"hireInvestmentHenchman"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<HireInvestmentHenchmanMutation, HireInvestmentHenchmanMutationVariables>;
export const ToggleInvestmentYieldNotificationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ToggleInvestmentYieldNotifications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"toggleInvestmentYieldNotifications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ToggleInvestmentYieldNotificationsMutation, ToggleInvestmentYieldNotificationsMutationVariables>;
export const GangRecruitmentBoardDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GangRecruitmentBoard"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"search"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"type"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"GangRecruitmentType"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"sortOrder"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gangRecruitmentBoard"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"search"},"value":{"kind":"Variable","name":{"kind":"Name","value":"search"}}},{"kind":"Argument","name":{"kind":"Name","value":"type"},"value":{"kind":"Variable","name":{"kind":"Name","value":"type"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortBy"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortBy"}}},{"kind":"Argument","name":{"kind":"Name","value":"sortOrder"},"value":{"kind":"Variable","name":{"kind":"Name","value":"sortOrder"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"acronym"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"level"}},{"kind":"Field","name":{"kind":"Name","value":"joinCost"}},{"kind":"Field","name":{"kind":"Name","value":"image"}},{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"baseName"}},{"kind":"Field","name":{"kind":"Name","value":"baseId"}},{"kind":"Field","name":{"kind":"Name","value":"membersCount"}},{"kind":"Field","name":{"kind":"Name","value":"maxMembers"}},{"kind":"Field","name":{"kind":"Name","value":"recruitmentType"}}]}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<GangRecruitmentBoardQuery, GangRecruitmentBoardQueryVariables>;
export const MyActiveGangJoinRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyActiveGangJoinRequest"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myActiveGangJoinRequest"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangName"}},{"kind":"Field","name":{"kind":"Name","value":"gangAcronym"}},{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"userName"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<MyActiveGangJoinRequestQuery, MyActiveGangJoinRequestQueryVariables>;
export const MyGangJoinRequestsHistoryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyGangJoinRequestsHistory"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myGangJoinRequestsHistory"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangName"}},{"kind":"Field","name":{"kind":"Name","value":"gangAcronym"}},{"kind":"Field","name":{"kind":"Name","value":"gangImage"}},{"kind":"Field","name":{"kind":"Name","value":"gangColor"}},{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"userName"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<MyGangJoinRequestsHistoryQuery, MyGangJoinRequestsHistoryQueryVariables>;
export const GangJoinRequestsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GangJoinRequests"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"gangJoinRequests"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangName"}},{"kind":"Field","name":{"kind":"Name","value":"gangAcronym"}},{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"userName"}},{"kind":"Field","name":{"kind":"Name","value":"userAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"userAvatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<GangJoinRequestsQuery, GangJoinRequestsQueryVariables>;
export const JoinOpenGangDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"JoinOpenGang"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"joinOpenGang"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<JoinOpenGangMutation, JoinOpenGangMutationVariables>;
export const ApplyToGangDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ApplyToGang"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"message"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applyToGang"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"message"},"value":{"kind":"Variable","name":{"kind":"Name","value":"message"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ApplyToGangMutation, ApplyToGangMutationVariables>;
export const CancelGangJoinRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CancelGangJoinRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cancelGangJoinRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"requestId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<CancelGangJoinRequestMutation, CancelGangJoinRequestMutationVariables>;
export const ResolveGangJoinRequestDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ResolveGangJoinRequest"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accept"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"resolveGangJoinRequest"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"gangId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"gangId"}}},{"kind":"Argument","name":{"kind":"Name","value":"requestId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"requestId"}}},{"kind":"Argument","name":{"kind":"Name","value":"accept"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accept"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ResolveGangJoinRequestMutation, ResolveGangJoinRequestMutationVariables>;
export const MyGangInvitesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"MyGangInvites"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myGangInvites"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"notificationId"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangName"}},{"kind":"Field","name":{"kind":"Name","value":"gangAcronym"}},{"kind":"Field","name":{"kind":"Name","value":"joinCost"}}]}}]}}]} as unknown as DocumentNode<MyGangInvitesQuery, MyGangInvitesQueryVariables>;
export const RespondToGangInviteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"RespondToGangInvite"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"notificationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accept"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"respondToGangInvite"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"notificationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"notificationId"}}},{"kind":"Argument","name":{"kind":"Name","value":"accept"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accept"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<RespondToGangInviteMutation, RespondToGangInviteMutationVariables>;
export const GetNotificationUnreadCountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetNotificationUnreadCount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"notificationUnreadCount"}}]}}]} as unknown as DocumentNode<GetNotificationUnreadCountQuery, GetNotificationUnreadCountQueryVariables>;
export const GetMyNotificationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyNotifications"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"type"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myNotifications"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"type"},"value":{"kind":"Variable","name":{"kind":"Name","value":"type"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"body"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"readAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"unreadCount"}}]}}]}}]} as unknown as DocumentNode<GetMyNotificationsQuery, GetMyNotificationsQueryVariables>;
export const MarkNotificationReadDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"MarkNotificationRead"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"markNotificationRead"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"unreadCount"}}]}}]}}]} as unknown as DocumentNode<MarkNotificationReadMutation, MarkNotificationReadMutationVariables>;
export const MarkAllNotificationsReadDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"MarkAllNotificationsRead"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"markAllNotificationsRead"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"unreadCount"}}]}}]}}]} as unknown as DocumentNode<MarkAllNotificationsReadMutation, MarkAllNotificationsReadMutationVariables>;
export const GetChatMessagesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetChatMessages"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"scope"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChatScope"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"beforeId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"chatMessages"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"scope"},"value":{"kind":"Variable","name":{"kind":"Name","value":"scope"}}},{"kind":"Argument","name":{"kind":"Name","value":"targetId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetId"}}},{"kind":"Argument","name":{"kind":"Name","value":"beforeId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"beforeId"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"messages"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"scope"}},{"kind":"Field","name":{"kind":"Name","value":"senderId"}},{"kind":"Field","name":{"kind":"Name","value":"senderNickname"}},{"kind":"Field","name":{"kind":"Name","value":"senderAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"senderAvatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"recipientId"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangRole"}},{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"isIgnored"}},{"kind":"Field","name":{"kind":"Name","value":"canIgnore"}},{"kind":"Field","name":{"kind":"Name","value":"isOfficial"}},{"kind":"Field","name":{"kind":"Name","value":"promotedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"hasMore"}},{"kind":"Field","name":{"kind":"Name","value":"activePin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"messageId"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"canSend"}}]}}]}}]} as unknown as DocumentNode<GetChatMessagesQuery, GetChatMessagesQueryVariables>;
export const GetMyPrivateChatsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetMyPrivateChats"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"myPrivateChats"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userId"}},{"kind":"Field","name":{"kind":"Name","value":"nickname"}},{"kind":"Field","name":{"kind":"Name","value":"avatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"avatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"lastMessage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"senderId"}},{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]}}]} as unknown as DocumentNode<GetMyPrivateChatsQuery, GetMyPrivateChatsQueryVariables>;
export const GetChatUnreadCountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetChatUnreadCount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"chatUnreadCount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"global"}},{"kind":"Field","name":{"kind":"Name","value":"gang"}},{"kind":"Field","name":{"kind":"Name","value":"private"}}]}}]}}]} as unknown as DocumentNode<GetChatUnreadCountQuery, GetChatUnreadCountQueryVariables>;
export const SendChatMessageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SendChatMessage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"scope"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChatScope"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"content"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"megaphone"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Boolean"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendChatMessage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"scope"},"value":{"kind":"Variable","name":{"kind":"Name","value":"scope"}}},{"kind":"Argument","name":{"kind":"Name","value":"targetId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetId"}}},{"kind":"Argument","name":{"kind":"Name","value":"content"},"value":{"kind":"Variable","name":{"kind":"Name","value":"content"}}},{"kind":"Argument","name":{"kind":"Name","value":"megaphone"},"value":{"kind":"Variable","name":{"kind":"Name","value":"megaphone"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"specialCoinBalance"}},{"kind":"Field","name":{"kind":"Name","value":"chatMessage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"scope"}},{"kind":"Field","name":{"kind":"Name","value":"senderId"}},{"kind":"Field","name":{"kind":"Name","value":"senderNickname"}},{"kind":"Field","name":{"kind":"Name","value":"senderAvatarUrl"}},{"kind":"Field","name":{"kind":"Name","value":"senderAvatarDecoration"}},{"kind":"Field","name":{"kind":"Name","value":"recipientId"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"gangRole"}},{"kind":"Field","name":{"kind":"Name","value":"content"}},{"kind":"Field","name":{"kind":"Name","value":"isIgnored"}},{"kind":"Field","name":{"kind":"Name","value":"canIgnore"}},{"kind":"Field","name":{"kind":"Name","value":"isOfficial"}},{"kind":"Field","name":{"kind":"Name","value":"promotedAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]}}]} as unknown as DocumentNode<SendChatMessageMutation, SendChatMessageMutationVariables>;
export const MarkChatReadDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"MarkChatRead"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"scope"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChatScope"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"targetId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"markChatRead"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"scope"},"value":{"kind":"Variable","name":{"kind":"Name","value":"scope"}}},{"kind":"Argument","name":{"kind":"Name","value":"targetId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"targetId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<MarkChatReadMutation, MarkChatReadMutationVariables>;
export const ReportChatMessageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ReportChatMessage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"messageId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"reason"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"reportChatMessage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"messageId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"messageId"}}},{"kind":"Argument","name":{"kind":"Name","value":"reason"},"value":{"kind":"Variable","name":{"kind":"Name","value":"reason"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ReportChatMessageMutation, ReportChatMessageMutationVariables>;
export const GetChatReportsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"GetChatReports"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"status"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ChatReportStatus"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"chatReports"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"status"},"value":{"kind":"Variable","name":{"kind":"Name","value":"status"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"entries"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"messageId"}},{"kind":"Field","name":{"kind":"Name","value":"scope"}},{"kind":"Field","name":{"kind":"Name","value":"senderId"}},{"kind":"Field","name":{"kind":"Name","value":"gangId"}},{"kind":"Field","name":{"kind":"Name","value":"reporterId"}},{"kind":"Field","name":{"kind":"Name","value":"snapshotContent"}},{"kind":"Field","name":{"kind":"Name","value":"reason"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"resolvedAt"}}]}},{"kind":"Field","name":{"kind":"Name","value":"total"}}]}}]}}]} as unknown as DocumentNode<GetChatReportsQuery, GetChatReportsQueryVariables>;
export const ResolveChatReportDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ResolveChatReport"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"reportId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"status"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChatReportStatus"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"resolveChatReport"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"reportId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"reportId"}}},{"kind":"Argument","name":{"kind":"Name","value":"status"},"value":{"kind":"Variable","name":{"kind":"Name","value":"status"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<ResolveChatReportMutation, ResolveChatReportMutationVariables>;
export const DeleteChatMessageDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"DeleteChatMessage"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"messageId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"scope"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChatScope"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"reportId"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteChatMessage"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"messageId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"messageId"}}},{"kind":"Argument","name":{"kind":"Name","value":"scope"},"value":{"kind":"Variable","name":{"kind":"Name","value":"scope"}}},{"kind":"Argument","name":{"kind":"Name","value":"reportId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"reportId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"success"}},{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]} as unknown as DocumentNode<DeleteChatMessageMutation, DeleteChatMessageMutationVariables>;