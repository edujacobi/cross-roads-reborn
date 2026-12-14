import { format, formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { GAME_TIME_ZONE } from "./gameTimeZone";

export function formatDiscordTimestamp(date: Date, style?: string) {
	if (style === "R") {
		return formatDistanceToNow(date, { addSuffix: true, locale: ptBR });
	}

	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: GAME_TIME_ZONE,
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		second: "numeric",
		hourCycle: "h23",
	}).formatToParts(date);
	const part = (type: string) => Number(parts.find(value => value.type === type)?.value);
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

	return format(localDate, formatString, { locale: ptBR });
}
