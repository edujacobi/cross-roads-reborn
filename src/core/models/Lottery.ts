import { User } from "./User";
import { EmoteString } from "#bot/utils/emotes";
import { formatMoney } from "#bot/utils/ui";
import { Language, type Localization } from "./Language";
import { CrColors } from "#bot/utils/colors";
import { sendPrivateMessage } from "#bot/utils/discordInteractions";
import { Casino } from "./Casino";
import { Log, logger } from "#shared/log";
import { getCasinoClassModifier } from "#core/types/Classes";
import { LotteryRepository } from "#core/repositories/LotteryRepository";
import { NotificationType } from "#core/types/Notifications";
import { getGameTime } from "#shared/gameTime";
import type { LotteryDraws } from "#core/database/LotteryDraws";
import type { LotteryTickets } from "#core/database/LotteryTickets";

export class Lottery {
	static IsMegaDraw(drawDate: Date): boolean {
		const gameDate = getGameTime(drawDate);
		return gameDate.add({ days: 1 }).month !== gameDate.month;
	}

	static GetTicketPrice(drawDate: Date): number {
		if (this.IsMegaDraw(drawDate)) return 1_000_000;
		return 5_000 * getGameTime(drawDate).dayOfWeek;
	}

	static GetNextDrawTime(date = new Date()): Date {
		const now = getGameTime(date);
		const getDrawTime = (day: typeof now) => {
			const drawTime = day.with(
				{ hour: 18, minute: 0, second: 0, millisecond: 0 },
				{ disambiguation: "compatible" },
			);
			return this.IsMegaDraw(new Date(drawTime.epochMilliseconds))
				? drawTime.with(
					{ hour: 23, minute: 59, second: 59, millisecond: 0 },
					{ disambiguation: "compatible" },
				)
				: drawTime;
		};

		let nextDrawTime = getDrawTime(now);
		if (now.epochMilliseconds >= nextDrawTime.epochMilliseconds) {
			nextDrawTime = getDrawTime(now.add({ days: 1 }));
		}

		return new Date(nextDrawTime.epochMilliseconds);
	}

	/** Returns what the user actually pays (VIPs get 25% off). */
	static GetTicketCost(drawDate: Date, isVip: boolean): number {
		const full = this.GetTicketPrice(drawDate);
		return isVip ? Math.floor(full * 0.75) : full;
	}

	static async GetNextDraw(): Promise<LotteryDraws | null> {
		return await LotteryRepository.FindNextDraw();
	}

	static async GetLastWinner(): Promise<{ draw: LotteryDraws; ticket: LotteryTickets | null; user: User | null } | null> {
		const draw = await LotteryRepository.FindLastWinnerDraw();
		if (!draw) return null;

		if (!draw.winningTicketId) return { draw, ticket: null, user: null };

		const ticket = await LotteryRepository.FindTicketById(draw.winningTicketId);
		if (!ticket) return { draw, ticket: null, user: null };

		const user = await new User(ticket.userId).GetSimpleInfo();
		return { draw, ticket, user };
	}

	static async HasUserBoughtTicket(userId: string, drawId: number): Promise<LotteryTickets | null> {
		return await LotteryRepository.FindTicket(userId, drawId);
	}

	static async BuyTicket(user: User): Promise<{ success: boolean; message: string; ticketId?: number; amount?: number }> {
		const draw = await this.GetNextDraw();
		const s = Strings[user.Language];

		if (!draw) return { success: false, message: s.noDraw };

		const fullPrice = this.GetTicketPrice(draw.drawTime);
		const ticketCost = this.GetTicketCost(draw.drawTime, user.IsVip());

		const { canPlay, message } = await Casino.CanUserPlayGame(user, ticketCost);
		if (!canPlay) return { success: false, message };

		if (await this.HasUserBoughtTicket(user.Id, draw.id)) {
			return { success: false, message: s.alreadyBought };
		}

		if (!await Casino.StartUserGame(user)) {
			await user.GetInfo();
			const currentStatus = await Casino.CanUserPlayGame(user, ticketCost);
			return { success: false, message: currentStatus.message || "Você já está jogando no cassino." };
		}

		try {
			const ticket: LotteryTickets = await LotteryRepository.CreateTicket({
				userId: user.Id,
				drawId: draw.id,
				amount: ticketCost,
			});

			await LotteryRepository.AddTicketToDraw(draw.id, fullPrice);

			user.Money -= ticketCost;
			await user.Update({ money: user.Money });

			return { success: true, message: s.buySuccess(formatMoney(ticketCost, user.Language)), ticketId: ticket.id, amount: ticketCost };
		}
		finally {
			user.Casino.IsInGame = false;
			await user.Update({ casinoIsInGame: false });
		}
	}

	static async RunDraw(drawId: number) {
		const draw = await LotteryRepository.FindDrawById(drawId);
		if (!draw || draw.isFinished) return;

		const allTickets = await LotteryRepository.FindAllTicketsForDraw(draw.id);

		if (allTickets.length === 0) {
			Log.Info(`Lottery draw ${drawId} had no tickets. Skipping draw.`);
			draw.isFinished = true;
			await LotteryRepository.UpdateDraw(draw.id, { isFinished: true });
			await this.ScheduleNextDraw();
			return;
		}

		const winningIndex = Math.floor(Math.random() * allTickets.length);
		const winningTicket = allTickets[winningIndex];

		draw.winningTicketId = winningTicket.id;
		draw.isFinished = true;
		await LotteryRepository.UpdateDraw(draw.id, {
			winningTicketId: draw.winningTicketId,
			isFinished: true,
		});

		const winnerUser = await new User(winningTicket.userId).GetInfo();
		const basePrize = draw.totalAmount;
		let finalPrize = basePrize;

		if (winnerUser) {
			const modifier = getCasinoClassModifier(winnerUser.Class);
			finalPrize = Math.floor(basePrize * modifier);

			winningTicket.hasWon = true;
			winningTicket.winnings = finalPrize;
			await LotteryRepository.UpdateTicket(winningTicket.id, {
				hasWon: true,
				winnings: finalPrize,
			});

			await Casino.FinishUserGameWithWin(winnerUser, finalPrize, winningTicket.amount);

			const s = Strings[winnerUser.Language];
			await sendPrivateMessage(
				winnerUser.Id,
				s.youWon(formatMoney(finalPrize, winnerUser.Language)),
				Strings[Language.Portuguese].youWon(formatMoney(finalPrize, Language.Portuguese)),
				CrColors.Casino,
				"",
				NotificationType.Casino,
			);
		}
		else {
			winningTicket.hasWon = true;
			winningTicket.winnings = basePrize;
			await LotteryRepository.UpdateTicket(winningTicket.id, {
				hasWon: true,
				winnings: basePrize,
			});
		}

		for (const ticket of allTickets) {
			if (ticket.id === winningTicket.id) continue;

			ticket.hasWon = false;
			await LotteryRepository.UpdateTicket(ticket.id, { hasWon: false });

			const loserUser = await new User(ticket.userId).GetInfo();
			if (loserUser) {
				await Casino.FinishUserGameWithLossNoSubtraction(loserUser, ticket.amount);

				const s = Strings[loserUser.Language];
				await sendPrivateMessage(
					loserUser.Id,
					s.youLost(winnerUser?.GetNameWithImage() || "Unknown", formatMoney(finalPrize, loserUser.Language)),
					Strings[Language.Portuguese].youLost(winnerUser?.GetNameWithImage() || "Desconhecido", formatMoney(finalPrize, Language.Portuguese)),
					CrColors.Casino,
					"",
					NotificationType.Casino,
				);
			}
		}

		Log.Success(`Lottery draw ${drawId} finished. ${winnerUser?.Nickname || "Unknown"} won ${formatMoney(finalPrize, Language.English)}.`);

		await this.ScheduleNextDraw();
	}

	static async ScheduleNextDraw() {
		const nextDrawTime = this.GetNextDrawTime();

		const existing = await LotteryRepository.FindDrawByTime(nextDrawTime);

		if (!existing) {
			await LotteryRepository.CreateDraw({
				drawTime: nextDrawTime,
			});
			Log.Info(`Next lottery draw scheduled for ${nextDrawTime}.`);
		}
	}

	static async CheckPendingDraws() {
		try {
			const now = new Date();
			const pendingDraws = await LotteryRepository.FindPendingDraws(now);

			for (const draw of pendingDraws) {
				await Lottery.RunDraw(draw.id);
			}
		}
		catch (error) {
			Log.Error(`Failed to check pending lottery draws: ${error}`);
		}
	}

	static async Initialize() {
		await Lottery.CheckPendingDraws();

		const nextDraw = await Lottery.GetNextDraw();
		if (!nextDraw) {
			await Lottery.ScheduleNextDraw();
		}

		setInterval(Lottery.CheckPendingDraws, 60 * 1_000);
		logger.info("Lottery system initialized.");
	}
}

const Strings = {
	[Language.English]: {
		alreadyBought: "You already bought a ticket for the next draw.",
		noDraw: "No draw is currently active.",
		buySuccess: (price: string) => `You bought a ticket for ${price}! Good luck!`,
		youWon: (prize: string) => `${EmoteString.Ticket} **Winning Ticket!**\nCongratulations! You won the lottery draw and received **${prize}**!`,
		youLost: (winnerName: string, prize: string) => `${EmoteString.Ticket} **Winning Ticket!**\nThe lottery draw is over. The winner was **${winnerName}**, winning **${prize}**! Better luck next time.`
	},
	[Language.Portuguese]: {
		alreadyBought: "Você já comprou um bilhete para o próximo sorteio.",
		noDraw: "Não há sorteio ativo no momento.",
		buySuccess: (price: string) => `Você comprou um bilhete por ${price}! Boa sorte!`,
		youWon: (prize: string) => `${EmoteString.Ticket} **Bilhete Premiado!**\nParabéns! Você ganhou o sorteio e recebeu **${prize}**!`,
		youLost: (winnerName: string, prize: string) => `${EmoteString.Ticket} **Bilhete Premiado!**\nO sorteio acabou. O vencedor foi **${winnerName}**, ganhando **${prize}**! Mais sorte na próxima vez.`
	},
	[Language.Spanish]: {
		alreadyBought: "Ya has comprado un billete para el próximo sorteio.",
		noDraw: "No hay sorteo activo en este momento.",
		buySuccess: (price: string) => `¡Has comprado un billete por ${price}! ¡Buena suerte!`,
		youWon: (prize: string) => `${EmoteString.Ticket} **Billete Premiado!**\n¡Felicidades! ¡Has ganado el sorteo y recibido **${prize}**!`,
		youLost: (winnerName: string, prize: string) => `${EmoteString.Ticket} **Billete Premiado!**\nEl sorteo ha terminado. El ganador fue **${winnerName}**, ganando **${prize}**! Mejor suerte la próxima vez.`
	},
} as const satisfies Localization;
