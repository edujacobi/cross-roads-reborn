"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.typeDefs = void 0;
exports.typeDefs = `
    enum Role {
        DEVELOPER
        MODERATOR
        HELPER
        PLAYER
    }

    enum FriendshipMode {
        PEACEFUL
        AGGRESSIVE
    }

    enum FriendRequestAction {
        ACCEPT
        REJECT
        CANCEL
    }

    enum ChatScope {
        GLOBAL
        GANG
        PRIVATE
    }

    enum ChatReportStatus {
        PENDING
        RESOLVED
        DISMISSED
    }

    enum SetMoneyMode {
        ADD
        SET
    }

    enum UserRanking {
        MONEY
        GAMBLERS
        SPENDERS
        THIEVES
        WORKERS
        DRUNKERS
        BEATERS
        SCAVENGERS
        HOSPITAL
        BRIBERS
        ESCAPERS
        INVESTORS
    }

    type AuthUser {
        userId: ID!
        username: String!
        avatar: String
        role: Role!
        situationId: Int!
        gangId: Int
    }

    type ClassCount {
        classId: Int!
        count: Int!
    }

    type DashboardStats {
        date: String!
        activeUsers: Int!
        totalPlayers: Int!
        allUsers: Int!
        classCounts: [ClassCount!]!
        bankVaultValue: Float!
        casinoVaultValue: Float!
        totalGangs: Int!
        prisonCount: Int!
        hospitalCount: Int!
        jobCount: Int!
        scavengeCount: Int!
        casinoCount: Int!
        robberyCount: Int!
        beatUpCount: Int!
        idleCount: Int!
        englishCount: Int!
        portugueseCount: Int!
        spanishCount: Int!
    }

    type DashboardSnapshot {
        id: ID
        date: String!
        activeUsers: Int
        totalPlayers: Int!
        allUsers: Int
        classCounts: [ClassCount!]
        totalGangs: Int!
        prisonCount: Int!
        hospitalCount: Int!
        jobCount: Int!
        scavengeCount: Int!
        casinoCount: Int!
        robberyCount: Int!
        beatUpCount: Int!
        idleCount: Int!
        englishCount: Int!
        portugueseCount: Int!
        spanishCount: Int!
    }

    type DashboardItemPopularity {
        itemId: Int!
        name: String!
        userCount: Int!
    }

    type UserSummary {
        id: ID!
        nickname: String!
        avatarUrl: String
        avatarDecoration: String!
        backgroundDecoration: String!
        class: Int!
        isVip: Boolean!
        vipEternal: Boolean!
        vipTime: String
        situationId: Int!
        isDeveloper: Boolean!
        isModerator: Boolean!
        isHelper: Boolean!
        createdAt: String!
        updatedAt: String!
    }

    type UserSearchResult {
        users: [UserSummary!]!
        total: Int!
    }

    type UserRankingEntry {
        id: ID!
        nickname: String!
        avatarUrl: String
        avatarDecoration: String!
        backgroundDecoration: String!
        gangName: String
        gangAcronym: String
        gangColor: String
        value: Float!
        count: Float
    }

    type UserRankingResult {
        entries: [UserRankingEntry!]!
        total: Int!
    }

    type GangRankingEntry {
        id: ID!
        name: String!
        acronym: String!
        imageUrl: String
        level: Int!
        experience: Int!
        memberRole: String
        color: String!
    }

    type GangRankingResult {
        entries: [GangRankingEntry!]!
        total: Int!
        currentUserGangId: ID
        currentUserGangName: String
        currentUserGangColor: String
    }

    type UserItemInfo {
        id: Int!
        name: String!
        type: Int!
        quantity: Int!
        skin: Int!
        remainingTime: String
    }

    type UserBadgeInfo {
        id: Int!
        name: String!
        description: String!
    }

    type BadgeCatalogEntry {
        id: Int!
        name: String!
        description: String!
    }

    type BadgeCatalog {
        special: [BadgeCatalogEntry!]!
        seasonal: [BadgeCatalogEntry!]!
        deprecated: [BadgeCatalogEntry!]!
    }

    type CurrentSeasonInfo {
        startDate: String!
        season: Int!
    }

    type BarStatus {
        happyHour: Boolean!
        canDrink: Boolean!
        sessionDrinkCount: Int!
        normalRecord: Int!
        happyHourRecord: Int!
        drunkCount: Int!
    }

    type DrinkAtBarResult {
        success: Boolean!
        message: String!
        beverage: String
        sensation: String
        drinkCount: Int!
        happyHour: Boolean!
        hospitalized: Boolean!
        hospitalTime: String
        normalRecord: Int!
        happyHourRecord: Int!
        drunkCount: Int!
    }

    type UserActivityStats {
        dailyMaxStreak: Int!
        dailyCurrentStreak: Int!
        hospitalCount: Int!
        hospitalTreatmentCount: Int!
        hospitalTreatmentSum: Float!
        prisonCount: Int!
        escapeCount: Int!
        prisonBriberySum: Float!
        prisonBriberyCount: Int!
        robberySuccessCount: Int!
        robberyFailureCount: Int!
        robberySuccessRobbedSum: Float!
        robberyBeingRobbedCount: Int!
        robberyBeingRobbedSum: Float!
        beatUpSuccessCount: Int!
        beatUpFailureCount: Int!
        beatUpBeatedUpCount: Int!
        casinoWinCount: Int!
        casinoLoseCount: Int!
        casinoWinSum: Float!
        casinoLoseSum: Float!
        almsReceivedSum: Float!
        almsReceivedCount: Int!
        almsGivenSum: Float!
        almsGivenCount: Int!
        scavengeFoundCount: Int!
        scavengeFailures: Int!
        scavengeHospitalizations: Int!
        scavengePrisonizations: Int!
        jobReceivedSum: Float!
        jobReceivedCount: Int!
        investmentProfit: Float!
        shopSpentSum: Float!
        shopSpentCount: Int!
    }

    type InvestmentInfo {
        id: Int!
        name: String!
        defense: Int
        expiresAt: String!
        nextPaymentValue: String
        henchmanEndsAt: String
        henchmanHospitalized: Boolean
    }

    type InvestmentOption {
        id: Int!
        name: String!
        description: String!
        price: Float!
        hourlyYield: Float!
        defense: Int!
        henchmanFee: Int!
    }

    type ActiveInvestment {
        id: Int!
        accumulatedYield: Float!
        expiresAt: String!
        defense: Int!
        henchmanEndsAt: String
        henchmanHospitalized: Boolean!
        hasHenchman: Boolean!
        notifyYield: Boolean!
    }

    type MyInvestmentPage {
        money: Float!
        isIdling: Boolean!
        nextPaymentAt: String!
        investments: [InvestmentOption!]!
        investment: ActiveInvestment
    }

    type GangInfo {
        id: Int!
        name: String!
        imageUrl: String
        role: String!
        level: Int!
        color: String!
    }

    type GangMemberInfo {
        userId: ID!
        nickname: String!
        avatarUrl: String
        avatarDecoration: String
        backgroundDecoration: String
        roleId: Int!
        roleName: String!
        permissionCount: Int!
        depositAmount: Float!
        depositTime: String
        lastDepositAt: String
    }

    type GangRoleInfo {
        id: Int!
        name: String!
        canInvite: Boolean!
        canKick: Boolean!
        canPromote: Boolean!
        canEditGang: Boolean!
        canImport: Boolean!
    }

    type GangBaseInfo {
        id: Int!
        name: String!
        modifierDefense: Float
        modifierAttack: Float
        modifierPrisonEscape: Float
    }
    type GangBaseOption {
        id: Int!
        name: String!
        description: String!
        modifierDefense: Float
        modifierAttack: Float
        modifierPrisonEscape: Float
    }
    enum GangRecruitmentType {
        DISABLED
        APPROVAL
        OPEN
    }

    enum GangJoinRequestStatus {
        PENDING
        ACCEPTED
        REJECTED
        CANCELLED
    }

    type GangRecruitmentBoardEntry {
        id: ID!
        name: String!
        acronym: String!
        description: String!
        level: Int!
        joinCost: Float!
        image: String
        color: String!
        baseName: String
        baseId: Int!
        membersCount: Int!
        maxMembers: Int!
        recruitmentType: GangRecruitmentType!
    }

    type GangRecruitmentBoardPage {
        entries: [GangRecruitmentBoardEntry!]!
        total: Int!
    }

    type GangJoinRequest {
        id: ID!
        gangId: ID!
        gangName: String!
        gangAcronym: String!
        gangImage: String
        gangColor: String
        userId: ID!
        userName: String!
        userAvatarUrl: String
        userAvatarDecoration: String
        message: String
        status: GangJoinRequestStatus!
        createdAt: String!
    }

    type GangDetail {
        id: Int!
        name: String!
        acronym: String!
        description: String!
        money: Float!
        maxDepositAmount: Float!
        level: Int!
        experience: Int!
        xpForNextLevel: Int!
        color: String!
        imageUrl: String
        base: GangBaseInfo
        baseCost: Float!
        availableBases: [GangBaseOption!]!
        canBuyBase: Boolean!
        shipmentStartedAt: String
        shipmentArrivesAt: String
        importCost: Float
        importSuccessChance: Float
        importCooldownEndsAt: String
        canImport: Boolean!
        canStartImport: Boolean
        canViewShipmentInfo: Boolean!
        heistTarget: String!
        recruitmentType: GangRecruitmentType!
        leaderId: ID!
        leaderNickname: String
        leaderAvatarUrl: String
        members: [GangMemberInfo!]!
        roles: [GangRoleInfo!]!
        createdAt: String!
    }

    type UserDetail {
        id: ID!
        nickname: String!
        friendshipMode: FriendshipMode!
        online: Boolean!
        avatarUrl: String
        avatarDecoration: String!
        backgroundDecoration: String!
        money: Float!
        specialCoin: Float
        automaticGrenade: Boolean
        dailyNextAvailableAt: String
        nicknameChangeCost: Float!
        classChangeCost: Float!
        gang: GangInfo
        class: Int!
        className: String!
        attack: Float!
        defense: Float!
        isVip: Boolean!
        vipEternal: Boolean!
        vipTime: String
        language: String!
        isInHospital: Boolean!
        hospitalTime: String
        isInPrison: Boolean!
        prisonTime: String
        escapeHasTried: Boolean!
        prisonHasPaidBribe: Boolean!
        isWorking: Boolean!
        currentJobId: Int
        jobEndsIn: String
        isScavenging: Boolean!
        scavengingId: Int
        scavengeTime: String
        robberUserId: ID
        robbedByUserId: ID
        robberyLocationId: Int
        robberyLocationName: String
        beaterUserId: ID
        beatenByUserId: ID
        activityTargetNickname: String
        isWanted: Boolean!
        wantedTime: String
        isRobbing: Boolean!
        isBeingRobbed: Boolean!
        isBeating: Boolean!
        isBeingBeated: Boolean!
        beatUpTime: String
        isInCasino: Boolean!
        isDefendingInvestment: Boolean!
        isInGangAction: Boolean!
        isDead: Boolean!
        deadUntil: String
        investment: InvestmentInfo,
        situationId: Int!,
        items: [UserItemInfo!]!
        voteCount: Int!
        activityStats: UserActivityStats!
        badges: [UserBadgeInfo!]!
        createdAt: String!
        updatedAt: String!
    }

    type UserHistoryParticipant {
        id: ID!
        nickname: String!
        avatarUrl: String
    }

    type UserHistoryEntry {
        id: ID!
        attackerId: ID!
        defenderId: ID
        attacker: UserHistoryParticipant
        defender: UserHistoryParticipant
        locationId: Int
        locationName: String
        type: Int!
        success: Boolean!
        money: Float!
        createdAt: String!
    }

    type UserHistoryResult {
        entries: [UserHistoryEntry!]!
        total: Int!
    }

    type Event {
        id: Int!
        type: Int!
        value: Float!
        periodStart: String!
        periodEnd: String!
        isActive: Boolean!
    }

    type EventMutationResult {
        success: Boolean!
        message: String!
    }

    type SeasonInfo {
        number: Int!
        startDate: String!
        endDate: String!
        daysRemaining: Int!
        mainHeistAllowed: Boolean!
    }

    type SeasonMutationResult {
        success: Boolean!
        message: String!
    }

    type SeasonRankingUser {
        id: ID!
        nickname: String!
        class: Int!
        value: Float!
    }

    type SeasonRankingGang {
        id: Int!
        name: String!
        level: Int!
    }

    type SeasonWipeStats {
        activeUsers: Int!
        activeGangs: Int!
        gangMembers: Int!
        gangRoles: Int!
        gangHeists: Int!
        items: Int!
        robberies: Int!
        notifications: Int!
        lotteryTickets: Int!
        investments: Int!
        horseRaceBets: Int!
    }

    type SeasonEndPreview {
        topMoney: [SeasonRankingUser!]!
        topGambler: [SeasonRankingUser!]!
        topSpender: [SeasonRankingUser!]!
        topThiefProfit: [SeasonRankingUser!]!
        topThiefQuantity: [SeasonRankingUser!]!
        topWorker: [SeasonRankingUser!]!
        topBeater: [SeasonRankingUser!]!
        topScavenger: [SeasonRankingUser!]!
        topHospital: [SeasonRankingUser!]!
        topBriber: [SeasonRankingUser!]!
        topEscaper: [SeasonRankingUser!]!
        topDrunk: [SeasonRankingUser!]!
        topInvestor: [SeasonRankingUser!]!
        topGang: [SeasonRankingGang!]!
        stats: SeasonWipeStats!
    }

    type MutationResult {
        success: Boolean!
        message: String!
        user: UserDetail
    }

    type AdminAuditEntry {
        id: ID!
        adminId: ID!
        adminName: String!
        adminAvatarUrl: String
        adminIpAddress: String
        adminDeviceType: String
        adminOperatingSystem: String
        adminBrowser: String
        actionId: Int!
        targetUserId: ID
        targetUserName: String
        targetUserAvatarUrl: String
        targetSettingId: Int
        targetGangId: ID
        targetGangName: String
        previousValue: String!
        newValue: String!
        createdAt: String!
    }

    type AdminAuditLogPage {
        entries: [AdminAuditEntry!]!
        total: Int!
    }

    type ItemSkin {
        bundleId: Int!
        bundleName: String!
        emoteId: String!
        emoteString: String!
        imagePath: String!
    }

    type ItemSpecial {
        day: Boolean!
        night: Boolean!
    }

    type ItemDetails {
        id: Int!
        type: Int!
        typeName: String!
        name: String!
        namePt: String!
        nameEn: String!
        nameEs: String!
        price: Float!
        shop: Boolean!
        blackMarket: Boolean!
        attack: Int!
        defense: Int!
        moneyAttack: Float!
        moneyDefense: Float!
        moreAttack: Int!
        moreDefense: Int!
        moreMoneyATK: Float!
        moreMoneyDEF: Float!
        extra: String
        special: ItemSpecial!
        skins: [ItemSkin!]!
        userCount: Int!
        defaultImagePath: String!
    }

    type JobNeedItem {
        id: Int!
        name: String!
        defaultImagePath: String!
    }

    type JobInfo {
        id: Int!
        name: String!
        duration: Float!
        salary: Float!
        special: Boolean!
        needItems: [JobNeedItem!]!
    }

    type JobMutationResult {
        success: Boolean!
        message: String!
        user: UserDetail
    }

    type HospitalizedUser {
        id: ID!
        nickname: String!
        avatarUrl: String
        avatarDecoration: String
        class: Int!
        hospitalTime: String!
        hospitalCount: Int!
    }

    type DeadUser {
        id: ID!
        nickname: String!
        avatarUrl: String
        avatarDecoration: String
        class: Int!
        deadUntil: String!
    }

    type PrisonerUser {
        id: ID!
        nickname: String!
        avatarUrl: String
        avatarDecoration: String
        class: Int!
        prisonTime: String!
        robberyFailureCount: Int!
        escapeCount: Int!
    }

    type HospitalizedUserPage {
        entries: [HospitalizedUser!]!
        total: Int!
    }

    type PrisonerUserPage {
        entries: [PrisonerUser!]!
        total: Int!
    }

    type HospitalResult {
        success: Boolean!
        message: String!
        money: Float!
        privatePrice: Float
    }

    type PrisonEscapeStartResult {
        success: Boolean!
        message: String!
        duration: Int!
    }

    enum ScavengeRewardItemType {
        Consumable
        Duration
    }

    type ScavengeRewardItem {
        itemId: Int!
        name: String!
        itemType: ScavengeRewardItemType!
        durationMin: Float!
        durationMax: Float!
        defaultImagePath: String!
    }

    type ScavengeLocation {
        id: Int!
        name: String!
        subtitle: String!
        emoteString: String!
        needAttack: Int!
        successChance: Float!
        prisonChance: Float!
        hospitalChance: Float!
        rewardMoneyMin: Float!
        rewardMoneyMax: Float!
        rewardItems: [ScavengeRewardItem!]!
        prisonText: String!
        hospitalText: String!
    }

    type RobLocation {
        id: Int!
        name: String!
        description: String!
        needAttack: Int!
        successChance: Float!
        rewardMin: Float!
        rewardMax: Float!
    }

    type ScavengeStatus {
        isScavenging: Boolean!
        scavengingId: Int
        scavengeTime: String
    }

    type LotteryStatus {
        hasActiveDraw: Boolean!
        drawId: Int
        drawTime: String
        ticketPrice: Float
        ticketCost: Float
        isMegaDraw: Boolean!
        totalTickets: Int!
        prizePool: Float!
        hasTicket: Boolean!
        ticketId: Int
        previousWinnerName: String
        previousPrize: Float
        money: Float!
    }

    type CasinoStatus {
        money: Float!
    }

    type HorseRaceHorse {
        id: Int!
        name: String!
        description: String!
        emote: String!
        multiplier: Float!
    }

    type HorseRaceStatus {
        raceId: Int
        raceTime: String
        isBettingOpen: Boolean!
        totalBets: Int!
        hasBet: Boolean!
        betHorseId: Int
        betAmount: Float
        maxBet: Float!
        money: Float!
        horses: [HorseRaceHorse!]!
    }

    type CasinoPlayResult {
        success: Boolean!
        message: String!
        money: Float!
        won: Boolean
        resultSide: String
        selectedSide: String
        amount: Float
        prize: Float
    }

    type LotteryPurchaseResult {
        success: Boolean!
        message: String!
        money: Float!
        ticketId: Int
    }

    type HorseRaceBetResult {
        success: Boolean!
        message: String!
        money: Float!
        horseId: Int
        horseName: String
        multiplier: Float
        amount: Float
        raceTime: String
    }

    type ScavengeStartResult {
        success: Boolean!
        message: String!
    }

    type RobLocationStartResult {
        success: Boolean!
        message: String!
    }

    type PrisonBribeResult {
        success: Boolean!
        message: String!
        money: Float!
        bribeAccepted: Boolean
        bribeCost: Float
    }

    type GangMutationResult {
        success: Boolean!
        message: String!
    }

    type GangInvite {
        notificationId: ID!
        gangId: ID!
        gangName: String!
        gangAcronym: String!
        joinCost: Float!
    }

    type MultiplayerSessionPlayer {
        userId: ID!
        nickname: String!
        attack: Float!
        classId: Int!
    }

    type MultiplayerSessionEvent {
        type: String!
        userId: ID
        outcome: String
    }

    type MultiplayerDuelDetails {
        weaponName: String!
        weaponImageUrl: String
        usedGrenade: Boolean!
        hospitalMinutes: Float!
        hospitalMinutesDelta: Float!
        prisonMinutesDelta: Float!
    }

    type MultiplayerSession {
        duelDetails: MultiplayerDuelDetails
        id: ID!
        kind: String!
        phase: String!
        ownerId: ID!
        targetId: ID
        targetNickname: String
        gangId: Int
        gangName: String
        investmentName: String
        investmentImageUrl: String
        investmentYield: Float
        hasHenchman: Boolean!
        participants: [MultiplayerSessionPlayer!]!
        maxParticipants: Int!
        bet: Float
        missionId: Int
        expiresAt: String
        response: String
        allowedResponses: [String!]!
        events: [MultiplayerSessionEvent!]!
        aliveUserIds: [ID!]!
        result: String
    }

    type MultiplayerActionResult {
        success: Boolean!
        message: String!
        session: MultiplayerSession
    }

    type MyPrisonStatus {
        isInPrison: Boolean!
        prisonTime: String
        escapeHasTried: Boolean!
        escapeTime: String
        prisonHasPaidBribe: Boolean!
    }

    type NotificationHistoryEntry {
        id: ID!
        body: String!
        type: Int!
        createdAt: String!
        readAt: String
    }

    type NotificationHistoryPage {
        entries: [NotificationHistoryEntry!]!
        total: Int!
        unreadCount: Int!
    }

    type NotificationReadResult {
        success: Boolean!
        unreadCount: Int!
    }

    type FriendProfile {
        userId: ID!
        nickname: String
        avatarUrl: String
        avatarDecoration: String!
        friendshipMode: FriendshipMode!
        lastWebSeenAt: String
        acceptedAt: String
    }

    type FriendRequest {
        requestId: ID!
        userId: ID!
        nickname: String
        avatarUrl: String
        avatarDecoration: String!
        createdAt: String!
    }

    type IgnoredUser {
        userId: ID!
        nickname: String
        avatarUrl: String
        avatarDecoration: String!
        ignoredAt: String!
    }

    type FriendshipsPage {
        mode: FriendshipMode!
        modeUnlocksAt: String
        lastWebSeenAt: String
        friendCount: Int!
        friendLimit: Int!
        friends: [FriendProfile!]!
        incoming: [FriendRequest!]!
        outgoing: [FriendRequest!]!
        ignoredUsers: [IgnoredUser!]!
    }

    type ChatMessage {
        id: ID!
        scope: ChatScope!
        senderId: ID!
        senderNickname: String
        senderAvatarUrl: String
        senderAvatarDecoration: String!
        recipientId: ID
        gangId: ID
        gangRole: String
        content: String!
        isIgnored: Boolean!
        canIgnore: Boolean!
        isOfficial: Boolean!
        promotedAt: String
        createdAt: String!
    }

    type GlobalChatPin {
        messageId: ID!
        expiresAt: String!
    }

    type ChatMessagesPage {
        messages: [ChatMessage!]!
        hasMore: Boolean!
        activePin: GlobalChatPin
        canSend: Boolean!
    }

    type PrivateChat {
        userId: ID!
        nickname: String
        avatarUrl: String
        avatarDecoration: String!
        lastMessage: ChatMessage!
    }

    type ChatSendResult {
        success: Boolean!
        message: String!
        chatMessage: ChatMessage
        specialCoinBalance: Float
    }

    type ChatReport {
        id: ID!
        messageId: ID!
        scope: ChatScope!
        senderId: ID!
        gangId: ID
        reporterId: ID!
        snapshotContent: String!
        reason: String!
        status: ChatReportStatus!
        createdAt: String!
        resolvedAt: String
    }

    type ChatReportPage {
        entries: [ChatReport!]!
        total: Int!
    }

    type ChatUnreadCounts {
        global: Int!
        gang: Int!
        private: Int!
    }

    type Query {
        myFriendships: FriendshipsPage!
        chatMessages(scope: ChatScope!, targetId: ID, beforeId: ID, limit: Int): ChatMessagesPage
        myPrivateChats: [PrivateChat!]!
        chatUnreadCount: ChatUnreadCounts!
        chatReports(limit: Int, offset: Int, status: ChatReportStatus): ChatReportPage!
        myNotifications(limit: Int = 25, offset: Int = 0, type: Int): NotificationHistoryPage!
        notificationUnreadCount: Int!
        myGangInvites: [GangInvite!]!
        me: AuthUser
        badgeCatalog: BadgeCatalog!
        currentSeasonInfo: CurrentSeasonInfo!
        barStatus: BarStatus!
        adminAuditLogs(limit: Int, offset: Int, actionId: Int): AdminAuditLogPage!
        dashboardStats: DashboardStats!
        dashboardHistory: [DashboardSnapshot!]!
        dashboardItemPopularity: [DashboardItemPopularity!]!
        events: [Event!]!
        activeEvents: [Event!]!
        seasonInfo: SeasonInfo!
        seasonEndPreview: SeasonEndPreview!
        users(search: String, limit: Int, offset: Int, vipOnly: Boolean, sortBy: String, sortOrder: String): UserSearchResult!
        topUsers(ranking: UserRanking!, limit: Int, offset: Int): UserRankingResult!
        topGangs(limit: Int, offset: Int): GangRankingResult!
        gang(id: ID!): GangDetail
        gangRecruitmentBoard(search: String, type: GangRecruitmentType, sortBy: String, sortOrder: String, limit: Int, offset: Int): GangRecruitmentBoardPage!
        myActiveGangJoinRequest: GangJoinRequest
        myGangJoinRequestsHistory(limit: Int): [GangJoinRequest!]!
        gangJoinRequests(gangId: ID!): [GangJoinRequest!]!
        user(id: ID!): UserDetail
        userHistory(userId: ID!, limit: Int, offset: Int): UserHistoryResult!
        items: [ItemDetails!]!
        item(id: Int!): ItemDetails
        blackMarketOpen: Boolean!
        jobs: [JobInfo!]!
        hospitalizedUsers(search: String, limit: Int, offset: Int, sortBy: String, sortOrder: String): HospitalizedUserPage!
        deadUsers: [DeadUser!]!
        prisoners(search: String, limit: Int, offset: Int, sortBy: String, sortOrder: String): PrisonerUserPage!
        bribeCost: Float
        privateHospitalCost: Float
        myPrisonStatus: MyPrisonStatus!
        scavengeLocations: [ScavengeLocation!]!
        robLocations: [RobLocation!]!
        myScavengeStatus: ScavengeStatus!
        myLotteryStatus: LotteryStatus!
        myHorseRaceStatus: HorseRaceStatus!
        myCasinoStatus: CasinoStatus!
        myInvestmentPage: MyInvestmentPage!
        specialShop: SpecialShopCatalog!
        myDecorations: MyDecorations!
        mySkinBundles: [UserSkinBundle!]!
        almsStatus(receiverId: ID!): AlmsStatus!
        multiplayerSessions: [MultiplayerSession!]!
        multiplayerSession(id: ID!): MultiplayerSession
    }

    type ShopBuyResult {
        success: Boolean!
        message: String!
        money: Float!
    }

    enum SpecialShopItemType {
        SKIN_BUNDLE
        AVATAR_DECORATION
        BACKGROUND_DECORATION
    }

    enum UserDecorationType {
        AVATAR
        BACKGROUND
    }

    type UserDecorationOption {
        id: Int!
        name: String!
        className: String!
    }

    type MyDecorations {
        avatarDecorations: [UserDecorationOption!]!
        backgroundDecorations: [UserDecorationOption!]!
    }

    type UserSkinBundle {
        id: Int!
        name: String!
        skins: [SpecialShopSkin!]!
    }

    type SpecialShopSkin {
        itemId: Int!
        name: String!
        imagePath: String!
    }

    type SpecialShopSkinBundle {
        id: Int!
        name: String!
        price: Float!
        skins: [SpecialShopSkin!]!
        owned: Boolean!
    }

    type SpecialShopAvatarDecoration {
        id: Int!
        name: String!
        price: Float!
        owned: Boolean!
    }

    type SpecialShopBackgroundDecoration {
        id: Int!
        name: String!
        price: Float!
        owned: Boolean!
    }

    type SpecialShopCatalog {
        vipPricePerDay: Float!
        vipMinimumDays: Int!
        skinBundles: [SpecialShopSkinBundle!]!
        avatarDecorations: [SpecialShopAvatarDecoration!]!
        backgroundDecorations: [SpecialShopBackgroundDecoration!]!
    }

    type AlmsStatus {
        canGive: Boolean!
        value: Float!
    }

    enum VaultType {
        BANK
        CASINO
    }

    type Mutation {
        setUserIgnored(userId: ID!, ignored: Boolean!): MutationResult!
        sendChatMessage(scope: ChatScope!, targetId: ID, content: String!, megaphone: Boolean): ChatSendResult!
        markChatRead(scope: ChatScope!, targetId: ID): MutationResult!
        reportChatMessage(messageId: ID!, reason: String!): MutationResult!
        resolveChatReport(reportId: ID!, status: ChatReportStatus!): MutationResult!
        deleteChatMessage(messageId: ID!, scope: ChatScope!, reportId: ID): MutationResult!
        sendFriendRequest(userId: ID!): MutationResult!
        resolveFriendRequest(requestId: ID!, action: FriendRequestAction!): MutationResult!
        removeFriendship(userId: ID!): MutationResult!
        setFriendshipMode(mode: FriendshipMode!): MutationResult!
        markNotificationRead(id: ID!): NotificationReadResult!
        markAllNotificationsRead: NotificationReadResult!
        setVaultBalance(vault: VaultType!, amount: Float!): SeasonMutationResult!
        setMoney(userId: ID!, amount: Float!, mode: SetMoneyMode!): MutationResult!
        cureUser(userId: ID!): MutationResult!
        freeUser(userId: ID!): MutationResult!
        resetCooldown(userId: ID!, cooldown: String!): MutationResult!
        removeAction(userId: ID!, action: String!): MutationResult!
        setItem(userId: ID!, itemId: Int!, mode: SetMoneyMode!, hoursOrQuantity: Float!): MutationResult!
        addSpecialCoins(userId: ID!, amount: Float!): MutationResult!
        setClass(userId: ID!, classId: Int!): MutationResult!
        setNickname(userId: ID!, nickname: String!): MutationResult!
        claimDailyReward: MutationResult!
        changeOwnNickname(nickname: String!, initialOnly: Boolean): MutationResult!
        changeOwnClass(classId: Int!, initialOnly: Boolean): MutationResult!
        setOwnAutomaticGrenade(enabled: Boolean!): MutationResult!
        giveAlms(receiverId: ID!): MutationResult!
        giftVip(receiverId: ID!, days: Int!): MutationResult!
        setVip(userId: ID!, days: Int!, eternal: Boolean!): MutationResult!
        killUser(userId: ID!, days: Int!): MutationResult!
        addBadge(userId: ID!, badgeId: Int!): MutationResult!
        removeBadge(userId: ID!, badgeId: Int!): MutationResult!
        swapUsers(firstUserId: ID!, secondUserId: ID!): MutationResult!
        deleteUser(userId: ID!): MutationResult!
        createEvent(type: Int!, value: Float!, periodStart: String!, periodEnd: String!): EventMutationResult!
        updateEvent(id: Int!, value: Float, periodStart: String, periodEnd: String): EventMutationResult!
        deleteEvent(id: Int!): EventMutationResult!
        setMainHeistAllowed(allowed: Boolean!): SeasonMutationResult!
        endSeason(isPreSeason: Boolean!): SeasonMutationResult!
        buyItem(itemId: Int!, units: Int): ShopBuyResult!
        buySpecialShopVip(days: Int!): MutationResult!
        buySpecialShopItem(type: SpecialShopItemType!, itemId: Int!): MutationResult!
        setOwnDecoration(type: UserDecorationType!, decorationId: Int!): MutationResult!
        setOwnBundleSkin(bundleId: Int!): MutationResult!
        setOwnItemSkin(itemId: Int!, bundleId: Int!): MutationResult!
        startJob(jobId: Int!): JobMutationResult!
        cancelJob: JobMutationResult!
        drinkAtBar: DrinkAtBarResult!
        payPrivateHospital: HospitalResult!
        attemptPrisonEscape: PrisonEscapeStartResult!
        payBribePrison: PrisonBribeResult!
        startScavenge(placeId: Int!): ScavengeStartResult!
        startRobLocation(locationId: Int!): RobLocationStartResult!
        startBeatUp(targetUserId: ID!, useGrenade: Boolean): MultiplayerActionResult!
        startUserRobbery(targetUserId: ID!, useGrenade: Boolean): MultiplayerActionResult!
        startRussianRoulette(bet: Float!): MultiplayerActionResult!
        startInvestmentRobbery(targetUserId: ID!): MultiplayerActionResult!
        startGangHeist(missionId: Int!): MultiplayerActionResult!
        joinMultiplayerSession(sessionId: ID!): MultiplayerActionResult!
        leaveMultiplayerSession(sessionId: ID!): MultiplayerActionResult!
        respondMultiplayerSession(sessionId: ID!, response: String!): MultiplayerActionResult!
        abortMultiplayerSession(sessionId: ID!): MultiplayerActionResult!
        playCoinFlip(side: String!, amount: Float!): CasinoPlayResult!
        buyInvestment(investmentId: Int!): MutationResult!
        abandonInvestment: MutationResult!
        hireInvestmentHenchman: MutationResult!
        toggleInvestmentYieldNotifications: MutationResult!
        buyLotteryTicket: LotteryPurchaseResult!
        placeHorseRaceBet(raceId: Int!, horseId: Int!, amount: Int!): HorseRaceBetResult!
        createGang(name: String!, acronym: String!, description: String!, color: String!, imageUrl: String, recruitmentType: GangRecruitmentType!): GangMutationResult!
        updateGang(id: ID!, name: String, acronym: String, description: String, color: String, imageUrl: String, recruitmentType: GangRecruitmentType): GangMutationResult!
        buyGangBase(gangId: ID!, baseId: Int!): GangMutationResult!
        startGangImport(gangId: ID!): GangMutationResult!
        cancelGangImport(gangId: ID!): GangMutationResult!
        setGangMoney(gangId: ID!, amount: Float!, mode: SetMoneyMode!): GangMutationResult!
        createGangRole(gangId: ID!, name: String!, canInvite: Boolean!, canKick: Boolean!, canPromote: Boolean!, canEditGang: Boolean!, canImport: Boolean!): GangMutationResult!
        updateGangRole(gangId: ID!, roleId: Int!, name: String!, canInvite: Boolean!, canKick: Boolean!, canPromote: Boolean!, canEditGang: Boolean!, canImport: Boolean!): GangMutationResult!
        updateGangMemberRole(gangId: ID!, targetUserId: ID!, roleId: Int!): GangMutationResult!
        kickGangMember(gangId: ID!, targetUserId: ID!): GangMutationResult!
        communicateGang(gangId: ID!, message: String!): GangMutationResult!
        depositGang(gangId: ID!, amount: Float!): GangMutationResult!
        leaveGang(gangId: ID!): GangMutationResult!
        transferGang(gangId: ID!, targetUserId: ID!): GangMutationResult!
        inviteGangMember(gangId: ID!, targetUserId: ID!): GangMutationResult!
        respondToGangInvite(notificationId: ID!, accept: Boolean!): GangMutationResult!
        joinOpenGang(gangId: ID!): GangMutationResult!
        applyToGang(gangId: ID!, message: String): GangMutationResult!
        cancelGangJoinRequest(requestId: ID): GangMutationResult!
        resolveGangJoinRequest(gangId: ID!, requestId: ID!, accept: Boolean!): GangMutationResult!
    }
`;
//# sourceMappingURL=schema.js.map