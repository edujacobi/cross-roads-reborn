"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const formatToastText_1 = require("../web-interface/utils/formatToastText");
(0, vitest_1.describe)("formatToastText", () => {
    (0, vitest_1.it)("removes Discord custom emojis and formats timestamps", () => {
        const timestamp = Math.floor(Date.UTC(2026, 11, 13, 19, 30, 45) / 1_000);
        const formattedText = (0, formatToastText_1.formatToastText)(`Erro <:emoji:123456> em <t:${timestamp}:f> (<t:${timestamp}:t>, <t:${timestamp}:T>, <t:${timestamp}:d>, <t:${timestamp}:D>, <t:${timestamp}:F>, <t:${timestamp}:R>) <:t:10987654321>`);
        (0, vitest_1.expect)(formattedText).toContain("Erro em 13 de dezembro de 2026 às 16:30 (");
        (0, vitest_1.expect)(formattedText).toContain("16:30, 16:30:45, 13/12/2026, 13 de dezembro de 2026, domingo, 13 de dezembro de 2026 às 16:30, ");
        (0, vitest_1.expect)(formattedText).not.toMatch(/<(?::|t:)/);
    });
});
//# sourceMappingURL=WebToast.test.js.map