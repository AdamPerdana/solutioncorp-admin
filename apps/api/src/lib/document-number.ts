export function formatDocumentNumber(prefix: string, at: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);

  const get = (type: string) => parts.find((p) => p.type === type)?.value;

  const date = `${get("year")}${get("month")}${get("day")}`;
  const time = `${get("hour")}${get("minute")}${get("second")}`;

  return `${prefix}/${date}/${time}`;
}
