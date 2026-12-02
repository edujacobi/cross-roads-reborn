"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.meResolvers = void 0;
const graphql_1 = require("graphql");
const node_crypto_1 = require("node:crypto");
const Season_1 = require("#core/models/Season");
const User_1 = require("#core/models/User");
const UserAvatarDecoration_1 = require("#core/models/UserAvatarDecoration");
const UserBackgroundDecoration_1 = require("#core/models/UserBackgroundDecoration");
const UserBundle_1 = require("#core/models/UserBundle");
const UserRepository_1 = require("#core/repositories/UserRepository");
const Language_1 = require("#core/models/Language");
const Badges_1 = require("#core/types/Badges");
const Items_1 = require("#core/types/Items");
const Ids_1 = require("#core/types/Ids");
const AvatarDecorations_1 = require("#core/types/AvatarDecorations");
const BackgroundDecorations_1 = require("#core/types/BackgroundDecorations");
const Skins_1 = require("#core/types/Skins");
const Jobs_1 = require("#core/types/Jobs");
const Scavenge_1 = require("#core/types/Scavenge");
const Scavenge_2 = require("#core/models/Scavenge");
const Classes_1 = require("#core/types/Classes");
const Event_1 = require("#core/models/Event");
const Shop_1 = require("#core/models/Shop");
const UserItemRepository_1 = require("#core/repositories/UserItemRepository");
const officialServer_1 = require("#bot/utils/officialServer");
const helpers_1 = require("./helpers");
const ui_1 = require("#bot/utils/ui");
const Prison_1 = require("#core/models/Prison");
const Hospital_1 = require("#core/models/Hospital");
const Casino_1 = require("#core/models/Casino");
const Lottery_1 = require("#core/models/Lottery");
const HorseRacing_1 = require("#core/models/HorseRacing");
const Horses_1 = require("#core/types/Horses");
const Alms_1 = require("#core/models/Alms");
const Investment_1 = require("#core/models/Investment");
const Investments_1 = require("#core/types/Investments");
const Locations_1 = require("#core/types/Locations");
const LocationRobberyStrategy_1 = require("#core/models/strategies/robbery/LocationRobberyStrategy");
const MultiplayerSession_1 = require("#core/models/MultiplayerSession");
const Heist_1 = require("#core/types/Heist");
const itemTypeNames = {
    [Items_1.ItemType.Weapon]: "Arma",
    [Items_1.ItemType.Wearable]: "Vestível",
    [Items_1.ItemType.Accessory]: "Acessório",
    [Items_1.ItemType.Consumable]: "Consumível",
    [Items_1.ItemType.BeatUp]: "Espancamento",
};
// ponytail: in-memory like the Discord collector; persist sessions if the API becomes multi-process.
const barSessions = new Map();
const barSessionIdleTime = 60_000;
function getBarSession(userId, happyHour) {
    const now = Date.now();
    for (const [sessionUserId, session] of barSessions) {
        if (now - session.lastActivityAt >= barSessionIdleTime) {
            barSessions.delete(sessionUserId);
        }
    }
    let session = barSessions.get(userId);
    if (session?.happyHour !== happyHour) {
        session = { count: 0, happyHour, lastActivityAt: now };
        barSessions.set(userId, session);
    }
    session.lastActivityAt = now;
    return session;
}
async function mapItemDetails(item) {
    const userCount = await UserItemRepository_1.UserItemRepository.CountUsersWithItem(item.Id);
    const skins = Object.entries(item.Skin).map(([bundleIdStr, skin]) => {
        const bId = Number(bundleIdStr);
        const bundle = Skins_1.BundleList[bId];
        const bundleName = bundle?.Description[Language_1.Language.Portuguese] ?? "Desconhecido";
        let filename = `${item.Id}_${Ids_1.ItemId[item.Id]}.png`;
        if (bId !== Ids_1.BundleId.Default) {
            filename = `${item.Id}_${Ids_1.ItemId[item.Id]}_${Ids_1.BundleId[bId]}.png`;
        }
        return {
            bundleId: bId,
            bundleName,
            emoteId: skin.Id,
            emoteString: skin.String,
            imagePath: `/images/items/${filename}`,
        };
    });
    return {
        id: item.Id,
        type: item.Type,
        typeName: itemTypeNames[item.Type] ?? "Outro",
        name: item.Description[Language_1.Language.Portuguese],
        namePt: item.Description[Language_1.Language.Portuguese],
        nameEn: item.Description[Language_1.Language.English],
        nameEs: item.Description[Language_1.Language.Spanish],
        price: item.Price,
        shop: item.Shop,
        blackMarket: item.BlackMarket,
        attack: item.Attack,
        defense: item.Defense,
        moneyAttack: item.MoneyAttack,
        moneyDefense: item.MoneyDefense,
        moreAttack: item.MoreAttack,
        moreDefense: item.MoreDefense,
        moreMoneyATK: item.MoreMoneyATK,
        moreMoneyDEF: item.MoreMoneyDEF,
        extra: item.Extra ? item.Extra[Language_1.Language.Portuguese] : undefined,
        special: {
            day: item.Special.Day,
            night: item.Special.Night,
        },
        skins,
        userCount,
        defaultImagePath: `/images/items/${item.Id}_${Ids_1.ItemId[item.Id]}.png`,
    };
}
exports.meResolvers = {
    MultiplayerSession: {
        investmentYield: (session, _args, context) => {
            if (typeof session !== "object" ||
                session === null ||
                !("targetId" in session) ||
                !("investmentYield" in session)) {
                return null;
            }
            const { targetId, investmentYield } = session;
            if ((typeof targetId !== "string" && targetId !== null) || typeof investmentYield !== "number")
                return null;
            return MultiplayerSession_1.MultiplayerSession.GetInvestmentYieldForViewer({ targetId, investmentYield }, context.user?.userId ?? null);
        },
    },
    Query: {
        me: (_, __, context) => {
            return context.user;
        },
        multiplayerSessions: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo())
                return [];
            return MultiplayerSession_1.MultiplayerSession.GetVisibleSessions(player.Id, player.GangId);
        },
        multiplayerSession: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo())
                return null;
            return MultiplayerSession_1.MultiplayerSession.GetVisibleSession(args.id, player.Id, player.GangId);
        },
        badgeCatalog: (_, __, context) => {
            (0, helpers_1.assertAuthenticated)(context);
            const groups = (0, Badges_1.getCommandBadgeGroups)();
            const mapBadges = (badges) => badges.map(({ Id, Name, Description }) => ({
                id: Id,
                name: Name[Language_1.Language.Portuguese],
                description: Description[Language_1.Language.Portuguese],
            }));
            return {
                special: mapBadges(groups.special),
                seasonal: mapBadges(groups.seasonal),
                deprecated: mapBadges(groups.deprecated),
            };
        },
        currentSeasonInfo: async (_, __, context) => {
            (0, helpers_1.assertAuthenticated)(context);
            const season = await Season_1.Season.GetCurrent();
            return {
                startDate: season.StartDate.toISOString(),
                season: season.Number,
            };
        },
        barStatus: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            if (!await player.GetInfo()) {
                throw new graphql_1.GraphQLError("Jogador não encontrado.", {
                    extensions: { code: "NOT_FOUND" },
                });
            }
            const happyHour = User_1.User.IsHappyHour();
            const session = getBarSession(authUser.userId, happyHour);
            return {
                happyHour,
                canDrink: player.CanDrinkAtBar(),
                sessionDrinkCount: session.count,
                normalRecord: player.Drink.Normal,
                happyHourRecord: player.Drink.HappyHour,
                drunkCount: player.Drink.DrunkCount,
            };
        },
        blackMarketOpen: () => (0, helpers_1.isBlackMarketOpen)(),
        specialShop: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                throw new graphql_1.GraphQLError("Jogador não encontrado.");
            }
            const [userBundles, userAvatarDecorations, userBackgroundDecorations] = await Promise.all([
                UserBundle_1.UserBundle.GetList(player.Id, Language_1.Language.Portuguese),
                UserAvatarDecoration_1.UserAvatarDecoration.GetList(player, Language_1.Language.Portuguese),
                UserBackgroundDecoration_1.UserBackgroundDecoration.GetList(player, Language_1.Language.Portuguese),
            ]);
            const ownedBundleIds = new Set(userBundles.map(bundle => bundle.BundleId));
            const ownedAvatarDecorationIds = new Set(userAvatarDecorations.map(decoration => decoration.AvatarDecorationId));
            const ownedBackgroundDecorationIds = new Set(userBackgroundDecorations.map(decoration => decoration.BackgroundDecorationId));
            return {
                vipPricePerDay: User_1.User.VIP_PRICE_PER_DAY,
                vipMinimumDays: User_1.User.VIP_MIN_DAYS,
                skinBundles: (0, Skins_1.getSkinBundleList)()
                    .filter(bundle => bundle.Shop)
                    .map(bundle => ({
                    id: bundle.Id,
                    name: bundle.Description[Language_1.Language.Portuguese],
                    price: bundle.Price,
                    owned: ownedBundleIds.has(bundle.Id),
                    skins: bundle.Items.map(itemId => ({
                        itemId,
                        name: Items_1.ItemList[itemId].Description[Language_1.Language.Portuguese],
                        imagePath: `/images/items/${itemId}_${Ids_1.ItemId[itemId]}_${Ids_1.BundleId[bundle.Id]}.png`,
                    })),
                })),
                avatarDecorations: (0, AvatarDecorations_1.getAvatarDecorationList)()
                    .filter(decoration => decoration.Shop)
                    .sort((a, b) => a.Price - b.Price)
                    .map(decoration => ({
                    id: decoration.Id,
                    name: decoration.Description[Language_1.Language.Portuguese],
                    price: decoration.Price,
                    owned: ownedAvatarDecorationIds.has(decoration.Id),
                })),
                backgroundDecorations: (0, BackgroundDecorations_1.getBackgroundDecorationList)()
                    .filter(decoration => decoration.Shop)
                    .sort((a, b) => a.Price - b.Price)
                    .map(decoration => ({
                    id: decoration.Id,
                    name: decoration.Description[Language_1.Language.Portuguese],
                    price: decoration.Price,
                    owned: ownedBackgroundDecorationIds.has(decoration.Id),
                })),
            };
        },
        myDecorations: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                throw new graphql_1.GraphQLError("Jogador não encontrado.");
            }
            const [avatarDecorations, backgroundDecorations] = await Promise.all([
                UserAvatarDecoration_1.UserAvatarDecoration.GetList(player, Language_1.Language.Portuguese),
                UserBackgroundDecoration_1.UserBackgroundDecoration.GetList(player, Language_1.Language.Portuguese),
            ]);
            return {
                avatarDecorations: avatarDecorations.map(({ AvatarDecorationId: id }) => {
                    const decoration = AvatarDecorations_1.AvatarDecorationList[id];
                    return {
                        id,
                        name: decoration.Description[Language_1.Language.Portuguese],
                        className: decoration.Description[Language_1.Language.English].toLowerCase().replaceAll(" ", "_"),
                    };
                }),
                backgroundDecorations: backgroundDecorations.map(({ BackgroundDecorationId: id }) => {
                    const decoration = BackgroundDecorations_1.BackgroundDecorationList[id];
                    return {
                        id,
                        name: decoration.Description[Language_1.Language.Portuguese],
                        className: decoration.Description[Language_1.Language.English].toLowerCase().replaceAll(" ", "_"),
                    };
                }),
            };
        },
        mySkinBundles: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const bundles = await UserBundle_1.UserBundle.GetList(authUser.userId, Language_1.Language.Portuguese);
            return bundles.map(({ BundleId: id, Description: name }) => ({
                id,
                name,
                skins: Skins_1.BundleList[id].Items.map(itemId => {
                    const item = Items_1.ItemList[itemId];
                    const filename = id === Ids_1.BundleId.Default
                        ? `${item.Id}_${Ids_1.ItemId[item.Id]}.png`
                        : `${item.Id}_${Ids_1.ItemId[item.Id]}_${Ids_1.BundleId[id]}.png`;
                    return {
                        itemId: item.Id,
                        name: item.Description[Language_1.Language.Portuguese],
                        imagePath: `/images/items/${filename}`,
                    };
                }),
            }));
        },
        bribeCost: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return 0;
            }
            const prison = new Prison_1.Prison(player);
            return prison.CalculateBribeValue();
        },
        privateHospitalCost: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return 0;
            }
            const hospital = new Hospital_1.Hospital(player);
            return hospital.PrivatePrice;
        },
        almsStatus: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const giver = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            const receiver = new User_1.User(args.receiverId);
            const [giverFound, receiverFound] = await Promise.all([
                giver.GetInfo(),
                receiver.GetInfo(),
            ]);
            if (!giverFound || !receiverFound) {
                return { canGive: false, value: 0 };
            }
            const alms = new Alms_1.Alms(giver, receiver);
            return { canGive: alms.CanGiveAlms().canGive, value: alms.Value };
        },
        myPrisonStatus: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return {
                    isInPrison: false,
                    prisonTime: null,
                    escapeHasTried: false,
                    escapeTime: null,
                    prisonHasPaidBribe: false,
                };
            }
            const isInPrison = player.IsInPrison();
            return {
                isInPrison,
                prisonTime: isInPrison ? player.Prison.Time.toISOString() : null,
                escapeHasTried: player.Escape.HasTried,
                escapeTime: player.Escape.Time ? player.Escape.Time.toISOString() : null,
                prisonHasPaidBribe: player.Prison.HasPaidBribe,
            };
        },
        jobs: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            await player.GetInfo();
            const eventActiveValue = await Event_1.Event.GetActiveFromType(Event_1.EventType.JOB_TIME_MULTIPLIER);
            const userClassModifier = (0, Classes_1.getJobClassModifier)(player.Class);
            const sortedJobs = [...(0, Jobs_1.getJobList)()].sort((a, b) => Number(a.Special) - Number(b.Special));
            return sortedJobs.map((job) => {
                const needItems = (job.NeedItem || []).map((itemId) => {
                    const itemDef = Items_1.ItemList[itemId];
                    const defaultFilename = `${itemId}_${Ids_1.ItemId[itemId]}.png`;
                    return {
                        id: itemId,
                        name: itemDef?.Description?.[Language_1.Language.Portuguese] || itemDef?.Description?.[Language_1.Language.English] || `Item #${itemId}`,
                        defaultImagePath: `/images/items/${defaultFilename}`,
                    };
                });
                return {
                    id: job.Id,
                    name: job.Description[Language_1.Language.Portuguese],
                    duration: job.Duration * eventActiveValue,
                    salary: Math.round(job.Salary * userClassModifier),
                    special: job.Special,
                    needItems,
                };
            });
        },
        scavengeLocations: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            await player.GetInfo();
            const userClassDurationModifier = (0, Classes_1.getScavengeDurationClassModifier)(player.Class);
            return Object.values(Scavenge_1.ScavengeList).map((place) => {
                const rewardItems = place.Reward.Items.map((item) => {
                    const itemDef = Items_1.ItemList[item.Id];
                    const defaultFilename = `${item.Id}_${Ids_1.ItemId[item.Id]}.png`;
                    const isConsumable = itemDef?.Type === Items_1.ItemType.Consumable;
                    const durationMin = isConsumable
                        ? item.Duration.Min + 1
                        : item.Duration.Min * userClassDurationModifier;
                    const durationMax = isConsumable
                        ? item.Duration.Max + 1
                        : item.Duration.Max * userClassDurationModifier;
                    return {
                        itemId: item.Id,
                        name: itemDef?.Description?.[Language_1.Language.Portuguese] || itemDef?.Description?.[Language_1.Language.English] || `Item #${item.Id}`,
                        itemType: isConsumable ? "Consumable" : "Duration",
                        durationMin,
                        durationMax,
                        defaultImagePath: `/images/items/${defaultFilename}`,
                    };
                });
                return {
                    id: place.Id,
                    name: place.Description[Language_1.Language.Portuguese],
                    subtitle: place.Subtitle[Language_1.Language.Portuguese],
                    emoteString: place.Emote.String,
                    needAttack: place.NeedAttack,
                    successChance: place.SuccessChance,
                    prisonChance: place.Prison.Chance,
                    hospitalChance: place.Hospital.Chance,
                    rewardMoneyMin: Math.floor(place.Reward.Money.Min * userClassDurationModifier),
                    rewardMoneyMax: Math.floor(place.Reward.Money.Max * userClassDurationModifier),
                    rewardItems,
                    prisonText: place.Prison.Text[Language_1.Language.Portuguese],
                    hospitalText: place.Hospital.Text[Language_1.Language.Portuguese],
                };
            });
        },
        robLocations: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                throw new Error("Jogador não encontrado.");
            }
            const classModifier = (0, Classes_1.getRobberyClassModifier)(player.Class);
            return Object.values(Locations_1.LocationList).map(location => ({
                id: location.Id,
                name: location.Name[Language_1.Language.Portuguese],
                description: location.Description[Language_1.Language.Portuguese],
                needAttack: location.NeedAttack,
                successChance: location.SuccessChance,
                rewardMin: Math.floor(location.Reward.Min * classModifier),
                rewardMax: Math.floor(location.Reward.Max * classModifier),
            }));
        },
        myScavengeStatus: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return {
                    isScavenging: false,
                    scavengingId: null,
                    scavengeTime: null,
                };
            }
            const isScavenging = player.IsScavenging();
            return {
                isScavenging,
                scavengingId: isScavenging ? player.Scavenge.IsScavengingId : null,
                scavengeTime: player.Scavenge.Time > new Date() ? player.Scavenge.Time.toISOString() : null,
            };
        },
        myLotteryStatus: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                throw new Error("Jogador não encontrado.");
            }
            const draw = await Lottery_1.Lottery.GetNextDraw();
            const lastWinner = await Lottery_1.Lottery.GetLastWinner();
            const ticket = draw ? await Lottery_1.Lottery.HasUserBoughtTicket(player.Id, draw.id) : null;
            return {
                hasActiveDraw: !!draw,
                drawId: draw?.id ?? null,
                drawTime: draw?.drawTime.toISOString() ?? null,
                ticketPrice: draw ? Lottery_1.Lottery.GetTicketPrice(draw.drawTime) : null,
                ticketCost: draw ? Lottery_1.Lottery.GetTicketCost(draw.drawTime, player.IsVip()) : null,
                isMegaDraw: draw ? Lottery_1.Lottery.IsMegaDraw(draw.drawTime) : false,
                totalTickets: draw?.totalTickets ?? 0,
                prizePool: draw?.totalAmount ?? 0,
                hasTicket: !!ticket,
                ticketId: ticket?.id ?? null,
                previousWinnerName: lastWinner?.user?.Nickname ?? null,
                previousPrize: lastWinner?.ticket?.winnings ?? null,
                money: player.Money,
            };
        },
        myHorseRaceStatus: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                throw new Error("Jogador não encontrado.");
            }
            const racing = new HorseRacing_1.HorseRacing(player);
            let raceInfo = await racing.GetRaceInfo();
            if (!raceInfo) {
                await HorseRacing_1.HorseRacing.ScheduleNextRace();
                raceInfo = await racing.GetRaceInfo();
            }
            return {
                raceId: raceInfo?.race.id ?? null,
                raceTime: raceInfo?.race.raceTime.toISOString() ?? null,
                isBettingOpen: raceInfo?.isBettingOpen ?? false,
                totalBets: raceInfo?.race.totalBets ?? 0,
                hasBet: !!raceInfo?.userBet,
                betHorseId: raceInfo?.userBet?.horseNumber ?? null,
                betAmount: raceInfo?.userBet?.amount ?? null,
                maxBet: racing.CalculateMaxBet(),
                money: player.Money,
                horses: Horses_1.HorseList.map(horse => ({
                    id: horse.Id,
                    name: horse.Name[Language_1.Language.Portuguese],
                    description: horse.Description[Language_1.Language.Portuguese],
                    emote: horse.Emote,
                    multiplier: horse.Multiplier,
                })),
            };
        },
        myCasinoStatus: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                throw new Error("Jogador não encontrado.");
            }
            return { money: player.Money };
        },
        myInvestmentPage: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            if (!await player.GetInfo()) {
                throw new Error("Jogador não encontrado.");
            }
            const yieldModifier = (0, Classes_1.getInvestmentYieldClassModifier)(player.Class);
            const hasHenchman = Investment_1.Investment.HasContractHenchman(player);
            const hasActiveHenchman = Investment_1.Investment.HasActiveHenchman(player);
            return {
                money: player.Money,
                isIdling: player.IsIdling(),
                nextPaymentAt: Investment_1.Investment.GetNextPaymentTime().toISOString(),
                investments: Object.values(Investments_1.InvestmentList)
                    .sort((a, b) => a.Price - b.Price)
                    .map(investment => ({
                    id: investment.Id,
                    name: investment.Name[Language_1.Language.Portuguese],
                    description: investment.Description[Language_1.Language.Portuguese],
                    price: investment.Price,
                    hourlyYield: Math.round(investment.HourlyYield * yieldModifier),
                    defense: investment.BaseDefense,
                    henchmanFee: investment.HenchmanFee,
                })),
                investment: player.Investment.Id == null
                    ? null
                    : {
                        id: player.Investment.Id,
                        accumulatedYield: player.Investment.AccumulatedYield,
                        expiresAt: player.Investment.ExpiresAt.toISOString(),
                        defense: Investments_1.InvestmentList[player.Investment.Id].BaseDefense + (hasActiveHenchman ? 10 : 0),
                        henchmanEndsAt: player.Investment.HenchmanEndsAt?.toISOString() ?? null,
                        henchmanHospitalized: player.Investment.HenchmanHospitalized,
                        hasHenchman,
                        notifyYield: player.Investment.NotifyYield,
                    },
            };
        },
        item: async (_, args, context) => {
            (0, helpers_1.assertAuthenticated)(context);
            const item = Items_1.ItemList[args.id];
            return item ? await mapItemDetails(item) : null;
        },
        items: async (_, __, context) => {
            (0, helpers_1.assertAuthenticated)(context);
            return await Promise.all(Object.values(Items_1.ItemList).map(mapItemDetails));
        },
    },
    Mutation: {
        buyInvestment: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            const investment = Investments_1.InvestmentList[args.investmentId];
            if (!investment) {
                return { success: false, message: "Investimento não encontrado.", user: null };
            }
            if (!player.IsIdling()) {
                return {
                    success: false,
                    message: "Você precisa estar vadiando para comprar um investimento.",
                    user: null,
                };
            }
            const result = await Investment_1.Investment.Buy(player, args.investmentId);
            if (!result.success) {
                const messages = {
                    insufficient_funds: "Você não tem dinheiro suficiente.",
                    already_has_investment: "Você já possui um investimento. Abandone-o antes de comprar um novo.",
                    no_investment: "Você não possui um investimento.",
                    already_has_henchman: "Você já possui um contrato de capanga ativo.",
                    unknown: "Erro ao comprar investimento.",
                };
                return { success: false, message: messages[result.reason ?? "unknown"], user: null };
            }
            return {
                success: true,
                message: `Você comprou ${investment.Name[Language_1.Language.Portuguese]} com sucesso.`,
                user: null,
            };
        },
        abandonInvestment: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (player.Investment.Id == null) {
                return { success: false, message: "Você não possui um investimento.", user: null };
            }
            if (!player.IsIdling()) {
                return {
                    success: false,
                    message: "Você precisa estar vadiando para abandonar seu investimento.",
                    user: null,
                };
            }
            const result = await Investment_1.Investment.Abandon(player);
            return {
                success: result.success,
                message: result.success
                    ? "Você abandonou seu investimento."
                    : "Você não possui um investimento.",
                user: null,
            };
        },
        hireInvestmentHenchman: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            const result = await Investment_1.Investment.HireHenchman(player);
            const messages = {
                insufficient_funds: "Você não tem dinheiro suficiente.",
                already_has_investment: "Você já possui um investimento.",
                no_investment: "Você não possui um investimento.",
                already_has_henchman: "Você já possui um contrato de capanga ativo.",
                unknown: "Erro ao contratar o capanga.",
            };
            return {
                success: result.success,
                message: result.success ? "Capanga contratado por 12 horas." : messages[result.reason ?? "unknown"],
                user: null,
            };
        },
        toggleInvestmentYieldNotifications: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (player.Investment.Id == null) {
                return { success: false, message: "Você não possui um investimento.", user: null };
            }
            const enabled = await Investment_1.Investment.ToggleNotifyYield(player);
            return {
                success: true,
                message: enabled ? "Notificações de lucro ativadas." : "Notificações de lucro desativadas.",
                user: null,
            };
        },
        giftVip: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            if (!Number.isSafeInteger(args.days) || args.days < User_1.User.VIP_MIN_DAYS) {
                return {
                    success: false,
                    message: `Presenteie pelo menos ${User_1.User.VIP_MIN_DAYS} dias inteiros de VIP.`,
                    user: null,
                };
            }
            const price = args.days * User_1.User.VIP_PRICE_PER_DAY;
            if (!Number.isSafeInteger(price)) {
                return { success: false, message: "Quantidade de dias inválida.", user: null };
            }
            if (args.receiverId === authUser.userId) {
                return { success: false, message: "Use a loja especial para comprar seu próprio VIP.", user: null };
            }
            const giver = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            const receiver = new User_1.User(args.receiverId);
            const [giverFound, receiverFound] = await Promise.all([giver.GetInfo(), receiver.GetInfo()]);
            if (!giverFound || !receiverFound) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (receiver.VipEternal) {
                return { success: false, message: "Este jogador já possui VIP Eterno.", user: null };
            }
            if (giver.SpecialCoin < price) {
                return { success: false, message: "Saldo insuficiente de Moedas Especiais.", user: null };
            }
            if (!await giver.GiftVipForDays(receiver, args.days)) {
                return {
                    success: false,
                    message: "Não foi possível presentear VIP. Atualize o saldo e tente novamente.",
                    user: null,
                };
            }
            return {
                success: true,
                message: `Você presenteou ${receiver.Nickname} com ${args.days} dias de VIP!`,
                user: null,
            };
        },
        giveAlms: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const giver = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            const receiver = new User_1.User(args.receiverId);
            const [giverFound, receiverFound] = await Promise.all([
                giver.GetInfo(),
                receiver.GetInfo(),
            ]);
            if (!giverFound || !receiverFound) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            const alms = new Alms_1.Alms(giver, receiver);
            const { canGive, message } = alms.CanGiveAlms();
            if (!canGive) {
                return { success: false, message, user: null };
            }
            await alms.GiveAlms();
            return {
                success: true,
                message: `Você doou ${(0, ui_1.formatMoney)(alms.Value, Language_1.Language.Portuguese)} para ${receiver.Nickname}.`,
                user: null,
            };
        },
        claimDailyReward: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (!player.CanReceiveDaily()) {
                return { success: false, message: "Você já resgatou sua recompensa diária.", user: null };
            }
            const { money } = await player.ReceiveDaily({
                isBooster: (0, officialServer_1.isUserBoosterInOfficialServerByUserId)(authUser.userId),
            });
            return {
                success: true,
                message: `Você recebeu Cr$ ${money.toLocaleString("pt-BR")} na recompensa diária. Sequência atual: ${player.Daily.CurrentStreak}.`,
                user: null,
            };
        },
        changeOwnNickname: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            if (args.nickname.length < 3 || args.nickname.length > 18 || !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(args.nickname)) {
                return {
                    success: false,
                    message: "O apelido deve ter de 3 a 18 letras e pode conter espaços simples.",
                    user: null,
                };
            }
            const player = new User_1.User(authUser.userId);
            let found = await player.GetInfo();
            if (!found) {
                if (!args.initialOnly) {
                    return { success: false, message: "Jogador não encontrado.", user: null };
                }
                await player.Create();
                found = await player.GetInfo();
                if (!found) {
                    return { success: false, message: "Não foi possível criar o jogador.", user: null };
                }
            }
            if (args.initialOnly && player.Nickname) {
                return { success: false, message: "Você já definiu seu apelido. Atualize seus dados.", user: null };
            }
            if (args.nickname === player.Nickname) {
                return { success: false, message: "Esse já é o seu apelido.", user: null };
            }
            const nickExists = await UserRepository_1.UserRepository.SearchByNameOrId(args.nickname);
            if (nickExists) {
                return { success: false, message: "Esse apelido já está em uso.", user: null };
            }
            const cost = player.GetNicknameChangeCost();
            if (player.Money < cost) {
                return {
                    success: false,
                    message: `Saldo insuficiente. A alteração custa Cr$ ${cost.toLocaleString("pt-BR")}.`,
                    user: null,
                };
            }
            await player.SetNickname(args.nickname, cost || undefined);
            return {
                success: true,
                message: `Seu apelido foi alterado para ${args.nickname}.`,
                user: null,
            };
        },
        changeOwnClass: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const availableClasses = [Classes_1.ClassId.Attorney, Classes_1.ClassId.Entrepreneur, Classes_1.ClassId.Hobo, Classes_1.ClassId.Thief];
            if (!availableClasses.includes(args.classId)) {
                return { success: false, message: "Classe inválida.", user: null };
            }
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (args.initialOnly && player.Class !== Classes_1.ClassId.None) {
                return { success: false, message: "Você já escolheu sua classe. Atualize seus dados.", user: null };
            }
            if (player.Class === args.classId) {
                return { success: false, message: "Você já possui essa classe.", user: null };
            }
            const cost = await player.GetClassChangeCost();
            if (player.Money < cost) {
                return {
                    success: false,
                    message: `Saldo insuficiente. A alteração custa Cr$ ${cost.toLocaleString("pt-BR")}.`,
                    user: null,
                };
            }
            await player.SetClass(args.classId, cost || undefined);
            return {
                success: true,
                message: `Sua classe foi alterada para ${Classes_1.ClassList[args.classId].Name[Language_1.Language.Portuguese]}.`,
                user: null,
            };
        },
        setOwnAutomaticGrenade: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            await player.SetAutomaticGrenade(args.enabled);
            return {
                success: true,
                message: `Uso automático de granadas ${args.enabled ? "ativado" : "desativado"}.`,
                user: null,
            };
        },
        buyItem: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return { success: false, message: "Jogador não encontrado.", money: 0 };
            }
            const item = Items_1.ItemList[args.itemId];
            if (!item) {
                return { success: false, message: "Item não encontrado.", money: player.Money };
            }
            if (!item.Shop && !item.BlackMarket) {
                return { success: false, message: "Este item não está à venda.", money: player.Money };
            }
            if (item.BlackMarket && !(0, helpers_1.isBlackMarketOpen)()) {
                return { success: false, message: "O Mercado Negro está fechado.", money: player.Money };
            }
            const units = Math.max(1, Math.min(20, args.units ?? 1));
            const shop = new Shop_1.Shop(player);
            let purchasedUnits = 0;
            let firstErrorMessage = "";
            for (let i = 0; i < units; i++) {
                const { canBuy, message } = await shop.CanUserBuyItem(item);
                if (!canBuy) {
                    if (!firstErrorMessage) {
                        firstErrorMessage = message;
                    }
                    break;
                }
                await player.BuyItem(item);
                purchasedUnits++;
            }
            if (purchasedUnits === 0) {
                return { success: false, message: firstErrorMessage, money: player.Money };
            }
            const successMessage = purchasedUnits === units
                ? `Você comprou ${purchasedUnits} unidade(s) de ${item.Description[Language_1.Language.Portuguese]}.`
                : `Compra parcial: ${purchasedUnits}/${units} unidade(s) de ${item.Description[Language_1.Language.Portuguese]}. ${firstErrorMessage}`;
            return {
                success: purchasedUnits > 0,
                message: successMessage,
                money: player.Money,
            };
        },
        buySpecialShopVip: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (!Number.isSafeInteger(args.days) || args.days < User_1.User.VIP_MIN_DAYS) {
                return {
                    success: false,
                    message: `O VIP deve ser comprado por pelo menos ${User_1.User.VIP_MIN_DAYS} dias.`,
                    user: null,
                };
            }
            const price = args.days * User_1.User.VIP_PRICE_PER_DAY;
            if (!Number.isSafeInteger(price)) {
                return { success: false, message: "Quantidade de dias inválida.", user: null };
            }
            if (player.SpecialCoin < price) {
                return { success: false, message: "Saldo insuficiente de Moedas Especiais.", user: null };
            }
            if (!await player.BuyVipForDays(args.days)) {
                return { success: false, message: "Não foi possível concluir a compra de VIP.", user: null };
            }
            return {
                success: true,
                message: `Você comprou ${args.days} dias de VIP!`,
                user: null,
            };
        },
        buySpecialShopItem: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            let price;
            let ownsItem;
            let purchase;
            let itemName;
            if (args.type === "SKIN_BUNDLE") {
                const bundle = Skins_1.BundleList[args.itemId];
                if (!bundle?.Shop) {
                    return { success: false, message: "Pacote de skins não encontrado.", user: null };
                }
                price = bundle.Price;
                itemName = bundle.Description[Language_1.Language.Portuguese];
                ownsItem = () => UserBundle_1.UserBundle.HasBundle(player.Id, bundle.Id);
                purchase = () => player.BuySkinBundle(bundle.Id);
            }
            else if (args.type === "AVATAR_DECORATION") {
                const decoration = (0, AvatarDecorations_1.getAvatarDecorationList)().find(item => item.Id === args.itemId);
                if (!decoration?.Shop) {
                    return { success: false, message: "Decoração de avatar não encontrada.", user: null };
                }
                price = decoration.Price;
                itemName = decoration.Description[Language_1.Language.Portuguese];
                ownsItem = () => UserAvatarDecoration_1.UserAvatarDecoration.HasAvatarDecoration(player.Id, decoration.Id);
                purchase = () => player.BuyAvatarDecoration(decoration.Id);
            }
            else if (args.type === "BACKGROUND_DECORATION") {
                const decoration = (0, BackgroundDecorations_1.getBackgroundDecorationList)().find(item => item.Id === args.itemId);
                if (!decoration?.Shop) {
                    return { success: false, message: "Decoração de fundo não encontrada.", user: null };
                }
                price = decoration.Price;
                itemName = decoration.Description[Language_1.Language.Portuguese];
                ownsItem = () => UserBackgroundDecoration_1.UserBackgroundDecoration.HasBackgroundDecoration(player.Id, decoration.Id);
                purchase = () => player.BuyBackgroundDecoration(decoration.Id);
            }
            else {
                return { success: false, message: "Item especial inválido.", user: null };
            }
            if (await ownsItem()) {
                return { success: false, message: "Você já possui este item.", user: null };
            }
            if (player.SpecialCoin < price) {
                return { success: false, message: "Saldo insuficiente de Moedas Especiais.", user: null };
            }
            if (!await purchase()) {
                return { success: false, message: `Não foi possível comprar ${itemName}.`, user: null };
            }
            return {
                success: true,
                message: `Você comprou ${itemName}!`,
                user: null,
            };
        },
        setOwnDecoration: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (!Number.isSafeInteger(args.decorationId)) {
                return { success: false, message: "Decoração inválida.", user: null };
            }
            if (args.type === "AVATAR") {
                const decoration = (0, AvatarDecorations_1.getAvatarDecorationList)().find(item => item.Id === args.decorationId);
                const ownedDecorations = await UserAvatarDecoration_1.UserAvatarDecoration.GetList(player);
                if (!decoration || !ownedDecorations.some(item => item.AvatarDecorationId === args.decorationId)) {
                    return { success: false, message: "Você não possui esta decoração de avatar.", user: null };
                }
                if (!await player.SetAvatarDecoration(decoration)) {
                    return { success: false, message: "Não foi possível atualizar a decoração de avatar.", user: null };
                }
                return { success: true, message: "Decoração de avatar atualizada.", user: null };
            }
            const decoration = (0, BackgroundDecorations_1.getBackgroundDecorationList)().find(item => item.Id === args.decorationId);
            const ownedDecorations = await UserBackgroundDecoration_1.UserBackgroundDecoration.GetList(player);
            if (!decoration || !ownedDecorations.some(item => item.BackgroundDecorationId === args.decorationId)) {
                return { success: false, message: "Você não possui esta decoração de fundo.", user: null };
            }
            if (!await player.SetBackgroundDecoration(decoration)) {
                return { success: false, message: "Não foi possível atualizar a decoração de fundo.", user: null };
            }
            return { success: true, message: "Decoração de fundo atualizada.", user: null };
        },
        setOwnBundleSkin: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (!Number.isSafeInteger(args.bundleId)) {
                return { success: false, message: "Pacote de skins inválido.", user: null };
            }
            const bundle = Skins_1.BundleList[args.bundleId];
            if (!bundle) {
                return { success: false, message: "Pacote de skins não encontrado.", user: null };
            }
            const ownedBundles = await UserBundle_1.UserBundle.GetList(player.Id);
            if (!ownedBundles.some(ownedBundle => ownedBundle.BundleId === bundle.Id)) {
                return { success: false, message: "Você não possui este pacote de skins.", user: null };
            }
            await player.SetBundleSkin(bundle);
            return { success: true, message: "Pacote de skins aplicado a todos os itens.", user: null };
        },
        setOwnItemSkin: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (!Number.isSafeInteger(args.itemId) || !Number.isSafeInteger(args.bundleId)) {
                return { success: false, message: "Item ou skin inválidos.", user: null };
            }
            const item = Items_1.ItemList[args.itemId];
            const bundle = Skins_1.BundleList[args.bundleId];
            if (!item || !bundle || !item.Skin[bundle.Id]) {
                return { success: false, message: "Esta skin não está disponível para este item.", user: null };
            }
            const [userItem, ownedBundles] = await Promise.all([
                UserItemRepository_1.UserItemRepository.FindByUserAndItem(player.Id, item.Id),
                UserBundle_1.UserBundle.GetList(player.Id),
            ]);
            if (!userItem) {
                return { success: false, message: "Você não possui este item.", user: null };
            }
            if (!ownedBundles.some(ownedBundle => ownedBundle.BundleId === bundle.Id)) {
                return { success: false, message: "Você não possui esta skin.", user: null };
            }
            await player.SetItemSkin(item, bundle);
            return { success: true, message: "Skin ativada para este item.", user: null };
        },
        startJob: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            const job = Jobs_1.JobList[args.jobId];
            if (!job) {
                return { success: false, message: "Trabalho não encontrado.", user: null };
            }
            if (job.Special && !(0, helpers_1.isBlackMarketOpen)()) {
                return { success: false, message: "O Mercado Negro está fechado.", user: null };
            }
            if (player.Job.EndsIn > new Date() && player.Job.Id !== null) {
                return { success: false, message: "Você já está trabalhando.", user: null };
            }
            if (player.Scavenge.Time > new Date() && player.Scavenge.IsScavengingId !== null) {
                return { success: false, message: "Você já está farejando.", user: null };
            }
            if (player.Prison.Time > new Date()) {
                return { success: false, message: "Você está na prisão.", user: null };
            }
            if (player.Hospital.Time > new Date()) {
                return { success: false, message: "Você está no hospital.", user: null };
            }
            if (player.Casino.IsInGame) {
                return { success: false, message: "Você está no cassino.", user: null };
            }
            if (player.BeatUp.IsBeatingId !== null) {
                return { success: false, message: "Você está agredindo alguém.", user: null };
            }
            if (player.Robbery.IsRobbingId !== null || player.Robbery.IsRobbingLocationId !== null) {
                return { success: false, message: "Você está roubando.", user: null };
            }
            if (player.Robbery.IsBeingRobbedById !== null) {
                return { success: false, message: "Você está sendo roubado.", user: null };
            }
            if (player.IsDefendingInvestment()) {
                return { success: false, message: "Você está defendendo seu investimento.", user: null };
            }
            if (player.IsParticipatingInGangAction()) {
                return { success: false, message: "Você está em uma ação de gangue.", user: null };
            }
            if (job.NeedItem) {
                const missingItems = job.NeedItem.filter((neededId) => !player.Items.some((userItem) => userItem.Id === neededId));
                if (missingItems.length > 0) {
                    const missingNames = missingItems.map((id) => {
                        const itemDef = Items_1.ItemList[id];
                        return itemDef?.Description?.[Language_1.Language.Portuguese] || itemDef?.Description?.[Language_1.Language.English] || `Item #${id}`;
                    });
                    return { success: false, message: `Itens necessários: ${missingNames.join(", ")}.`, user: null };
                }
            }
            await player.StartJob(args.jobId);
            const userDetail = await (0, helpers_1.mapUserDetail)(player);
            return {
                success: true,
                message: `Você começou o trabalho: ${job.Description[Language_1.Language.Portuguese]}.`,
                user: userDetail,
            };
        },
        cancelJob: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return { success: false, message: "Jogador não encontrado.", user: null };
            }
            if (player.Job.Id === null) {
                return { success: false, message: "Você não está trabalhando.", user: null };
            }
            await player.CancelJob();
            const userDetail = await (0, helpers_1.mapUserDetail)(player);
            return {
                success: true,
                message: "Trabalho cancelado.",
                user: userDetail,
            };
        },
        drinkAtBar: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId, Language_1.Language.Portuguese);
            if (!await player.GetInfo()) {
                return {
                    success: false,
                    message: "Jogador não encontrado.",
                    beverage: null,
                    sensation: null,
                    drinkCount: 0,
                    happyHour: User_1.User.IsHappyHour(),
                    hospitalized: false,
                    hospitalTime: null,
                    normalRecord: 0,
                    happyHourRecord: 0,
                    drunkCount: 0,
                };
            }
            const happyHour = User_1.User.IsHappyHour();
            const session = getBarSession(authUser.userId, happyHour);
            const drinkCount = session.count + 1;
            session.count = drinkCount;
            const result = await player.DrinkAtBar(drinkCount, happyHour);
            if (!result.success && session.count === drinkCount) {
                session.count -= 1;
            }
            return {
                ...result,
                hospitalTime: result.hospitalTime?.toISOString() ?? null,
            };
        },
        payPrivateHospital: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return { success: false, message: "Jogador não encontrado.", money: 0, privatePrice: null };
            }
            const hospital = new Hospital_1.Hospital(player);
            const { canPay, reason } = await hospital.CanPayPrivate();
            if (!canPay) {
                let message = "";
                if (reason === Hospital_1.HospitalFailureReason.UserFree) {
                    message = "Você não está hospitalizado!";
                }
                else if (reason === Hospital_1.HospitalFailureReason.NextInLine) {
                    message = "Você é o próximo da fila, aguarde sua vez.";
                }
                else if (reason === Hospital_1.HospitalFailureReason.WithoutMoney) {
                    message = `Você não tem dinheiro suficiente! Precisa de ${(0, ui_1.formatMoney)(hospital.PrivatePrice, Language_1.Language.Portuguese)}.`;
                }
                return { success: false, message, money: player.Money, privatePrice: hospital.PrivatePrice };
            }
            await hospital.PayPrivate();
            return {
                success: true,
                message: "Você pagou pelo tratamento particular e foi curado!",
                money: player.Money,
                privatePrice: hospital.PrivatePrice,
            };
        },
        attemptPrisonEscape: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return { success: false, message: "Jogador não encontrado.", duration: 0 };
            }
            const prison = new Prison_1.Prison(player);
            const { canEscape } = await prison.CanEscape();
            if (!canEscape) {
                return {
                    success: false,
                    message: "Você não pode tentar fugir no momento.",
                    duration: 0,
                };
            }
            await prison.CalculateEscapeChance();
            if (!await prison.StartEscape()) {
                return {
                    success: false,
                    message: "Você não pode tentar fugir no momento.",
                    duration: 0,
                };
            }
            return {
                success: true,
                message: "Tentando fugir...",
                duration: prison.Escape.DefaultDuration,
            };
        },
        payBribePrison: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return {
                    success: false,
                    message: "Jogador não encontrado.",
                    money: 0,
                    bribeAccepted: false,
                    bribeCost: 0,
                };
            }
            const prison = new Prison_1.Prison(player);
            const { canBribe } = await prison.CanBribe();
            if (!canBribe) {
                const bribeCost = prison.CalculateBribeValue();
                return {
                    success: false,
                    message: "Você não pode subornar no momento.",
                    money: player.Money,
                    bribeAccepted: false,
                    bribeCost,
                };
            }
            const bribeValue = prison.CalculateBribeValue();
            if (player.Money < bribeValue) {
                return {
                    success: false,
                    message: `Você não tem dinheiro suficiente. Precisa de ${(0, ui_1.formatMoney)(bribeValue, Language_1.Language.Portuguese)}.`,
                    money: player.Money,
                    bribeAccepted: false,
                    bribeCost: bribeValue,
                };
            }
            const bribeAccepted = await prison.PayBribery(bribeValue);
            if (bribeAccepted) {
                return {
                    success: true,
                    message: "Suborno aceito! Você foi liberado.",
                    money: player.Money,
                    bribeAccepted: true,
                    bribeCost: bribeValue,
                };
            }
            return {
                success: false,
                message: "Suborno recusado! Os guardas ficaram com o dinheiro.",
                money: player.Money,
                bribeAccepted: false,
                bribeCost: bribeValue,
            };
        },
        startScavenge: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            const found = await player.GetInfo();
            if (!found) {
                return { success: false, message: "Jogador não encontrado." };
            }
            const place = Scavenge_1.ScavengeList[args.placeId];
            if (!place) {
                return { success: false, message: "Local não encontrado." };
            }
            if (player.Attributes.Attack < place.NeedAttack) {
                return { success: false, message: `Ataque insuficiente. Você precisa de ${place.NeedAttack} de ATK.` };
            }
            const scavenge = new Scavenge_2.Scavenge(player, args.placeId);
            const { canScavenge, reason } = await scavenge.CanScavenge();
            if (!canScavenge) {
                let message = "";
                switch (reason) {
                    case Scavenge_1.ScavengeFailureReason.UserScavengeTime:
                        message = "Você já vasculhou recentemente. Aguarde 1 hora.";
                        break;
                    case Scavenge_1.ScavengeFailureReason.UserScavenging:
                        message = "Você já está vasculhando.";
                        break;
                    case Scavenge_1.ScavengeFailureReason.UserWorking:
                        message = "Você está trabalhando.";
                        break;
                    case Scavenge_1.ScavengeFailureReason.UserPrison:
                        message = "Você está na prisão.";
                        break;
                    case Scavenge_1.ScavengeFailureReason.UserHospital:
                        message = "Você está no hospital.";
                        break;
                    case Scavenge_1.ScavengeFailureReason.UserCasino:
                        message = "Você está no cassino.";
                        break;
                    default:
                        message = "Você não pode vasculhar no momento.";
                        break;
                }
                return { success: false, message };
            }
            await scavenge.StartScavenge();
            return {
                success: true,
                message: "Vasculhando...",
            };
        },
        startRobLocation: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado." };
            }
            const location = Locations_1.LocationList[args.locationId];
            if (!Number.isInteger(args.locationId) || !location) {
                return { success: false, message: "Local não encontrado." };
            }
            const robbery = new LocationRobberyStrategy_1.LocationRobberyStrategy(player, location.Id);
            const { canRob } = await robbery.CanRob();
            if (!canRob) {
                return {
                    success: false,
                    message: player.Attributes.Attack < location.NeedAttack
                        ? `Ataque insuficiente. Você precisa de ${location.NeedAttack} ATK.`
                        : "Você não pode roubar este local no momento.",
                };
            }
            await robbery.LockStates();
            return { success: true, message: "Roubo em andamento..." };
        },
        startBeatUp: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const attacker = new User_1.User(authUser.userId);
            const defender = new User_1.User(args.targetUserId);
            if (!await attacker.GetInfo() || !await defender.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", session: null };
            }
            const result = await MultiplayerSession_1.MultiplayerSession.StartBeatUp(attacker, defender, args.useGrenade ?? false);
            return {
                success: result.success,
                message: result.success ? "Espancamento iniciado." : "Você não pode iniciar este espancamento.",
                session: result.success ? result.session : null,
            };
        },
        startUserRobbery: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const attacker = new User_1.User(authUser.userId);
            const defender = new User_1.User(args.targetUserId);
            if (!await attacker.GetInfo() || !await defender.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", session: null };
            }
            const result = await MultiplayerSession_1.MultiplayerSession.StartUserRobbery(attacker, defender, args.useGrenade ?? false);
            return {
                success: result.success,
                message: result.success ? "Roubo iniciado." : "Você não pode iniciar este roubo.",
                session: result.success ? result.session : null,
            };
        },
        startRussianRoulette: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const host = new User_1.User(authUser.userId);
            if (!await host.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", session: null };
            }
            const result = await MultiplayerSession_1.MultiplayerSession.StartRussianRoulette(host, args.bet);
            return {
                success: result.success,
                message: result.success ? "Sala criada." : result.message,
                session: result.success ? result.session : null,
            };
        },
        startInvestmentRobbery: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const initializer = new User_1.User(authUser.userId);
            const target = new User_1.User(args.targetUserId);
            if (!await initializer.GetInfo() || !await target.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", session: null };
            }
            const result = await MultiplayerSession_1.MultiplayerSession.StartInvestmentRobbery(initializer, target);
            return {
                success: result.success,
                message: result.success ? "Sala de roubo criada." : result.message,
                session: result.success ? result.session : null,
            };
        },
        startGangHeist: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const leader = new User_1.User(authUser.userId);
            if (!await leader.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", session: null };
            }
            if (!Object.values(Heist_1.HeistMissionId).includes(args.missionId)) {
                return { success: false, message: "Missão inválida.", session: null };
            }
            const missionId = args.missionId;
            if (missionId === Heist_1.HeistMissionId.GetawayCars) {
                const purchased = await MultiplayerSession_1.MultiplayerSession.BuyGangHeistGetawayCars(leader);
                return {
                    success: purchased.success,
                    message: purchased.message,
                    session: null,
                };
            }
            const result = await MultiplayerSession_1.MultiplayerSession.StartGangHeist(leader, missionId);
            return {
                success: result.success,
                message: result.success ? "Sala do golpe criada." : result.message,
                session: result.success ? result.session : null,
            };
        },
        joinMultiplayerSession: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const participant = new User_1.User(authUser.userId);
            if (!await participant.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", session: null };
            }
            const result = await MultiplayerSession_1.MultiplayerSession.Join(args.sessionId, participant);
            return {
                success: result.success,
                message: result.message,
                session: result.session ?? null,
            };
        },
        leaveMultiplayerSession: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            return {
                ...await MultiplayerSession_1.MultiplayerSession.Leave(args.sessionId, authUser.userId),
                session: MultiplayerSession_1.MultiplayerSession.GetVisibleSession(args.sessionId, authUser.userId, context.user?.gangId ?? null),
            };
        },
        respondMultiplayerSession: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            return {
                ...await MultiplayerSession_1.MultiplayerSession.Respond(args.sessionId, authUser.userId, args.response),
                session: MultiplayerSession_1.MultiplayerSession.GetVisibleSession(args.sessionId, authUser.userId, context.user?.gangId ?? null),
            };
        },
        abortMultiplayerSession: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            return {
                ...await MultiplayerSession_1.MultiplayerSession.Abort(args.sessionId, authUser.userId),
                session: MultiplayerSession_1.MultiplayerSession.GetVisibleSession(args.sessionId, authUser.userId, context.user?.gangId ?? null),
            };
        },
        playCoinFlip: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", money: 0 };
            }
            if (!["HEADS", "TAILS"].includes(args.side) || !Number.isFinite(args.amount) || args.amount < 500) {
                return { success: false, message: "Escolha um lado e aposte pelo menos Cr$ 500.", money: player.Money };
            }
            const { canPlay, message } = await Casino_1.Casino.CanUserPlayGame(player, args.amount);
            if (!canPlay) {
                return { success: false, message, money: player.Money };
            }
            if (!await Casino_1.Casino.StartUserGame(player)) {
                return { success: false, message: "Você já está jogando no cassino.", money: player.Money };
            }
            try {
                const resultSide = (0, node_crypto_1.randomInt)(2) === 0 ? "HEADS" : "TAILS";
                const won = resultSide === args.side;
                const prize = won ? Math.round(args.amount * 0.5 * (0, Classes_1.getCasinoClassModifier)(player.Class)) : 0;
                if (won) {
                    await Casino_1.Casino.FinishUserGameWithWin(player, prize, args.amount);
                }
                else {
                    await Casino_1.Casino.FinishUserGameWithLoss(player, args.amount);
                }
                return {
                    success: true,
                    message: won ? `Você ganhou ${(0, ui_1.formatMoney)(prize + args.amount, Language_1.Language.Portuguese)}!` : "A moeda caiu do outro lado. Você perdeu a aposta.",
                    money: player.Money,
                    won,
                    resultSide,
                    selectedSide: args.side,
                    amount: args.amount,
                    prize,
                };
            }
            finally {
                player.Casino.IsInGame = false;
                await player.Update({ casinoIsInGame: false });
            }
        },
        buyLotteryTicket: async (_, __, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", money: 0, ticketId: null };
            }
            const result = await Lottery_1.Lottery.BuyTicket(player);
            return {
                success: result.success,
                message: result.message,
                money: player.Money,
                ticketId: result.ticketId ?? null,
            };
        },
        placeHorseRaceBet: async (_, args, context) => {
            const authUser = (0, helpers_1.assertAuthenticated)(context);
            const player = new User_1.User(authUser.userId);
            if (!await player.GetInfo()) {
                return { success: false, message: "Jogador não encontrado.", money: 0 };
            }
            const result = await new HorseRacing_1.HorseRacing(player).PlaceBet(args.raceId, args.horseId, args.amount);
            if (!result.Success) {
                const message = result.Reason === HorseRacing_1.BetFailureReason.BetTooLow
                    ? `A aposta mínima é ${(0, ui_1.formatMoney)(HorseRacing_1.HorseRacing.MIN_BET, Language_1.Language.Portuguese)}.`
                    : result.Reason === HorseRacing_1.BetFailureReason.BetTooHigh
                        ? `A aposta máxima é ${(0, ui_1.formatMoney)(new HorseRacing_1.HorseRacing(player).CalculateMaxBet(), Language_1.Language.Portuguese)}.`
                        : result.Message || "Não foi possível registrar a aposta.";
                return { success: false, message, money: player.Money };
            }
            return {
                success: true,
                message: `Aposta registrada em ${result.Horse.Name[Language_1.Language.Portuguese]}.`,
                money: player.Money,
                horseId: result.Horse.Id,
                horseName: result.Horse.Name[Language_1.Language.Portuguese],
                multiplier: result.Horse.Multiplier,
                amount: result.Amount,
                raceTime: result.RaceTime.toISOString(),
            };
        },
    },
};
//# sourceMappingURL=me.js.map