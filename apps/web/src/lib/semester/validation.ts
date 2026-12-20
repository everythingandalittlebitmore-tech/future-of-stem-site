export function timeToMinutes(value: string) {
  const match = value.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!match) return undefined;

  return Number(match[1]) * 60 + Number(match[2]);
}

export function isStartBeforeEnd(startTime: string, endTime: string) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  return start !== undefined && end !== undefined && start < end;
}
