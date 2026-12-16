"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatDiscordTimestamp = formatDiscordTimestamp;
const date_fns_1 = require("date-fns");
const locale_1 = require("date-fns/locale");
const gameTimeZone_1 = require("./gameTimeZone");
function formatDiscordTimestamp(date, style) {
    if (style === "R") {
        return (0, date_fns_1.formatDistanceToNow)(date, { addSuffix: true, locale: locale_1.ptBR });
    }
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: gameTimeZone_1.GAME_TIME_ZONE,
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hourCycle: "h23",
    }).formatToParts(date);
    const part = (type) => Number(parts.find(value => value.type === type)?.value);
    const localDate = new Date(0);
    localDate.setFullYear(part("year"), part("month") - 1, part("day"));
    localDate.setHours(part("hour"), part("minute"), part("second"), date.getMilliseconds());
    const formatString = {
        t: "HH:mm",
        T: "HH:mm:ss",
        d: "dd/MM/yyyy",
        D: "d 'de' MMMM 'de' yyyy",
        f: "d 'de' MMMM 'de' yyyy 'às' HH:mm",
        F: "EEEE, d 'de' MMMM 'de' yyyy 'às' HH:mm",
    }[style ?? ""] ?? "dd/MM/yyyy, HH:mm";
    return (0, date_fns_1.format)(localDate, formatString, { locale: locale_1.ptBR });
}
//# sourceMappingURL=formatDiscordTimestamp.js.map