import { formatDiscordTimestamp } from "../../src/shared/formatDiscordTimestamp.js";
export function formatToastText(text) {
    return text
        .replace(/<t:(\d+)(?::([tTdDfFR]))?>/g, (_match, timestamp, style) => {
        const date = new Date(Number(timestamp) * 1_000);
        if (Number.isNaN(date.getTime()))
            return "";
        return formatDiscordTimestamp(date, style);
    })
        .replace(/<a?:[\w~]+:\d+>/g, "")
        .replace(/\*\*|__|~~|`/g, "")
        .replace(/[ \t]+([,.;!?])/g, "$1")
        .replace(/[ \t]{2,}/g, " ")
        .replace(/ *\n */g, "\n")
        .trim();
}
//# sourceMappingURL=formatToastText.js.map