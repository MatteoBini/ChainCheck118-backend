// Fuso di riferimento per i confini di giornata (es. "checklist di oggi").
// Indipendente dal TZ del processo: il container gira in UTC.
export const APP_TIME_ZONE = "Europe/Rome";

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

function wallClock(instant: Date, timeZone: string) {
  const parts: Record<string, number> = {};
  for (const part of formatterFor(timeZone).formatToParts(instant)) {
    if (part.type !== "literal") parts[part.type] = Number(part.value);
  }
  return parts as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

// Scarto (ms) tra l'ora locale nel fuso e UTC in un dato istante (+1h / +2h per Roma).
function offsetMs(instant: Date, timeZone: string): number {
  const p = wallClock(instant, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

// Istante della mezzanotte locale (nel fuso indicato) del giorno a cui appartiene `now`.
export function startOfDayInZone(now: Date = new Date(), timeZone: string = APP_TIME_ZONE): Date {
  const { year, month, day } = wallClock(now, timeZone);
  const midnightAsUtc = Date.UTC(year, month - 1, day);
  // Due passaggi: l'offset va letto all'istante risultante, non a `now`
  // (rilevante nei giorni di cambio ora legale).
  let result = midnightAsUtc - offsetMs(new Date(midnightAsUtc), timeZone);
  result = midnightAsUtc - offsetMs(new Date(result), timeZone);
  return new Date(result);
}
