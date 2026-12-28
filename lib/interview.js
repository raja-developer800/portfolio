// Interview times are always Indian Standard Time, wherever the visitor is.
const IST = 5.5 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;
export const TIMES = ["10:00", "11:30", "14:00", "16:00", "18:00"];
export const MINUTES = 45;

/** The date in India right now, as YYYY-MM-DD. */
export const todayInIndia = () => new Date(Date.now() + IST).toISOString().slice(0, 10);

/** The next working days after `today`. */
export function workingDays(today, count) {
  const days = [];
  for (let at = Date.parse(today) + DAY; days.length < count; at += DAY) {
    const date = new Date(at);
    if (date.getUTCDay() % 6 !== 0) days.push(date.toISOString().slice(0, 10));
  }
  return days;
}

export const formatDay = (day, options) =>
  new Date(day).toLocaleDateString("en-IN", { timeZone: "UTC", ...options });

const stamp = (at) => new Date(at).toISOString().replace(/[-:]|\.\d+/g, "");
const escape = (text) => text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** A calendar file that Google Calendar, Outlook and Apple Calendar can open. */
export function calendarFile({ day, time, title, description }) {
  const start = Date.parse(`${day}T${time}:00Z`) - IST;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Portfolio//Interview//EN",
    "BEGIN:VEVENT",
    `UID:${start}-${Math.random().toString(36).slice(2)}@portfolio`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(start + MINUTES * 60 * 1000)}`,
    `SUMMARY:${escape(title)}`,
    `DESCRIPTION:${escape(description)}`,
    "STATUS:TENTATIVE",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
