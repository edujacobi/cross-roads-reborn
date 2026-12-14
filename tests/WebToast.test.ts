import { describe, expect, it } from "vitest";
import { formatToastText } from "../web-interface/utils/formatToastText";

describe("formatToastText", () => {
	it("removes Discord custom emojis and formats timestamps", () => {
		const timestamp = Math.floor(Date.UTC(2026, 11, 13, 19, 30, 45) / 1_000);

		const formattedText = formatToastText(`Erro <:emoji:123456> em <t:${timestamp}:f> (<t:${timestamp}:t>, <t:${timestamp}:T>, <t:${timestamp}:d>, <t:${timestamp}:D>, <t:${timestamp}:F>, <t:${timestamp}:R>) <:t:10987654321>`);

		expect(formattedText).toContain("Erro em 13 de dezembro de 2026 às 16:30 (");
		expect(formattedText).toContain("16:30, 16:30:45, 13/12/2026, 13 de dezembro de 2026, domingo, 13 de dezembro de 2026 às 16:30, ");
		expect(formattedText).not.toMatch(/<(?::|t:)/);
	});
});
