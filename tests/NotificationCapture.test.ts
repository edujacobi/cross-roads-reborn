import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { record, push, fetchUser, send } = vi.hoisted(() => ({
	record: vi.fn(),
	push: vi.fn(),
	fetchUser: vi.fn(),
	send: vi.fn(),
}));

vi.mock("#core/models/NotificationHistory", () => ({ NotificationHistory: { Record: record } }));
vi.mock("#core/models/WebPush", () => ({ WebPush: { Send: push } }));
vi.mock("#bot/client", () => ({ getClient: () => ({ users: { fetch: fetchUser } }) }));

import { sendComplexPrivateMessage, sendPrivateMessage } from "#bot/utils/discordInteractions";
import { NotificationType } from "#core/types/Notifications";
import { Lottery } from "#core/models/Lottery";
import { Casino } from "#core/models/Casino";
import { User } from "#core/models/User";
import { Language } from "#core/models/Language";
import { LotteryRepository } from "#core/repositories/LotteryRepository";
import { LotteryDraws } from "#core/database/LotteryDraws";
import { LotteryTickets } from "#core/database/LotteryTickets";

beforeEach(() => {
	vi.clearAllMocks();
	record.mockReset().mockResolvedValue(undefined);
	push.mockReset().mockResolvedValue(undefined);
	send.mockReset().mockResolvedValue({ id: "message" });
	fetchUser.mockReset().mockResolvedValue({ send });
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe("private notification capture", () => {
	it("waits for the Portuguese snapshot before starting either delivery, even if the DM is blocked", async () => {
		let finishRecord!: () => void;
		record.mockReturnValueOnce(new Promise<void>(resolve => {
			finishRecord = resolve;
		}));
		send.mockRejectedValueOnce(new Error("DM blocked"));

		const result = sendPrivateMessage("recipient", "English message", "Mensagem em português");
		expect(record).toHaveBeenCalledWith("recipient", "Mensagem em português", undefined, NotificationType.Other);
		expect(push).not.toHaveBeenCalled();
		expect(fetchUser).not.toHaveBeenCalled();
		finishRecord();
		await expect(result).resolves.toBeUndefined();
		expect(push).toHaveBeenCalledWith("recipient", "English message");
		expect(send).toHaveBeenCalledOnce();
	});

	it("records complex summaries once and preserves the message needed by collectors", async () => {
		const options = { content: "English invitation" };
		const message = await sendComplexPrivateMessage("recipient", options, "Convite em português");
		expect(record).toHaveBeenCalledExactlyOnceWith("recipient", "Convite em português", undefined, NotificationType.Other);
		expect(record.mock.invocationCallOrder[0]).toBeLessThan(fetchUser.mock.invocationCallOrder[0]);
		expect(send).toHaveBeenCalledWith(options);
		expect(message).toEqual({ id: "message" });
		expect(push).not.toHaveBeenCalled();
	});

	it.each([NotificationType.Gang, NotificationType.Robbery])("preserves category %s on complex notifications", async type => {
		const message = await sendComplexPrivateMessage("recipient", { content: "Message" }, "Mensagem", type);
		expect(record).toHaveBeenCalledExactlyOnceWith("recipient", "Mensagem", undefined, type);
		expect(message).toEqual({ id: "message" });
	});

	it("persists a source event key for actionable private invitations", async () => {
		const key = "gang-invite:2:inviter:12345";
		await sendComplexPrivateMessage("recipient", { content: "Invite" }, "Convite", NotificationType.Gang, key);
		expect(record).toHaveBeenCalledExactlyOnceWith("recipient", "Convite", key, NotificationType.Gang);
	});

	it("captures lottery win and loss results in Casino without changing settlement", async () => {
		const winner = new User("winner", Language.English);
		const loser = new User("loser", Language.English);
		winner.Nickname = "Winner";
		const draw = LotteryDraws.build({ id: 1, drawTime: new Date(), totalAmount: 10_000, isFinished: false });
		const tickets = [winner, loser].map((user, index) => LotteryTickets.build({
			id: index + 1, userId: user.Id, drawId: draw.id, amount: 5_000,
		}));
		vi.spyOn(Math, "random").mockReturnValue(0);
		vi.spyOn(User.prototype, "GetInfo").mockImplementation(async function(this: User) {
			return this.Id === winner.Id ? winner : loser;
		});
		vi.spyOn(LotteryRepository, "FindDrawById").mockResolvedValue(draw);
		vi.spyOn(LotteryRepository, "FindAllTicketsForDraw").mockResolvedValue(tickets);
		vi.spyOn(LotteryRepository, "UpdateDraw").mockResolvedValue([1]);
		vi.spyOn(LotteryRepository, "UpdateTicket").mockResolvedValue([1]);
		vi.spyOn(Lottery, "ScheduleNextDraw").mockResolvedValue(undefined);
		const payWinner = vi.spyOn(Casino, "FinishUserGameWithWin").mockResolvedValue(undefined);
		const settleLoser = vi.spyOn(Casino, "FinishUserGameWithLossNoSubtraction").mockResolvedValue(undefined);

		await Lottery.RunDraw(draw.id);

		expect(payWinner).toHaveBeenCalledExactlyOnceWith(winner, 10_000, 5_000);
		expect(settleLoser).toHaveBeenCalledExactlyOnceWith(loser, 5_000);
		expect(record).toHaveBeenCalledTimes(2);
		expect(record).toHaveBeenCalledWith(winner.Id, expect.stringContaining("Você ganhou"), undefined, NotificationType.Casino);
		expect(record).toHaveBeenCalledWith(loser.Id, expect.stringContaining("O sorteio acabou"), undefined, NotificationType.Casino);
	});

	it("does not capture an absent recipient", async () => {
		await expect(sendComplexPrivateMessage(undefined, "message", "mensagem")).resolves.toBeUndefined();
		expect(record).not.toHaveBeenCalled();
		expect(fetchUser).not.toHaveBeenCalled();
	});
});
