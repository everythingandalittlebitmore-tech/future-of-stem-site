const isoDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;
const isoDateTimeWithOffsetPattern =
  /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?(Z|[+-]\d{2}:\d{2})$/;

function isRealDate(year: number, month: number, day: number) {
  const value = new Date(Date.UTC(year, month - 1, day));
  return value.getUTCFullYear() === year && value.getUTCMonth() === month - 1 && value.getUTCDate() === day;
}

function isValidOffset(offset: string) {
  if (offset === "Z") return true;

  const match = offset.match(/^([+-])(\d{2}):(\d{2})$/);
  if (!match) return false;

  const hour = Number(match[2]);
  const minute = Number(match[3]);
  if (minute > 59) return false;
  return hour < 14 || (hour === 14 && minute === 0);
}

function parseShortOffset(value: string) {
  const match = value.match(/^GMT([+-])(\d{1,2})(?::?(\d{2}))?$/);
  if (!match) return "-05:00";

  const [, sign, hour, minute = "00"] = match;
  return `${sign}${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
}

export function isIsoDateTimeWithOffset(value: string) {
  const match = value.match(isoDateTimeWithOffsetPattern);
  if (!match) return false;

  const [, year, month, day, , , , offset] = match;
  return isRealDate(Number(year), Number(month), Number(day)) && isValidOffset(offset);
}

export function isIsoDateOnly(value: string) {
  const match = value.match(isoDatePattern);
  if (!match) return false;

  const [, year, month, day] = match;
  return isRealDate(Number(year), Number(month), Number(day));
}

export function isIsoDateTimeRange(value: { startsAt: string; endsAt?: string }) {
  if (!isIsoDateTimeWithOffset(value.startsAt)) return false;
  if (!value.endsAt) return true;
  if (!isIsoDateTimeWithOffset(value.endsAt)) return false;

  return new Date(value.endsAt).getTime() >= new Date(value.startsAt).getTime();
}

export function localDateTimeWithZone(date: string, time: string, timeZone = "America/New_York") {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute));
  const offsetPart = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "shortOffset",
  })
    .formatToParts(utcGuess)
    .find((part) => part.type === "timeZoneName")?.value;

  return `${date}T${time}:00${parseShortOffset(offsetPart ?? "GMT-5")}`;
}

export function dateArrayFromLocalParts(date: string, time: string): [number, number, number, number, number] {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return [year, month, day, hour, minute];
}

export function dateArrayFromIsoLocal(value: string): [number, number, number, number, number] {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})T((?:[01]\d|2[0-3]):[0-5]\d)/);
  if (!match) {
    const fallback = new Date(value);
    return [
      fallback.getUTCFullYear(),
      fallback.getUTCMonth() + 1,
      fallback.getUTCDate(),
      fallback.getUTCHours(),
      fallback.getUTCMinutes(),
    ];
  }

  return dateArrayFromLocalParts(match[1], match[2]);
}
