"use client";

import { useState, useSyncExternalStore } from "react";
import { CalendarPlus, Users } from "lucide-react";
import { CONTACT } from "@/data/portfolio";
import { MINUTES, TIMES, calendarFile, formatDay, todayInIndia, workingDays } from "@/lib/interview";
import ChoiceButton from "@/components/ChoiceButton";
import MailForm from "@/components/mail/MailForm";
import HireCard, { field, outline } from "./HireCard";

const FORMATS = ["Video call", "Phone call", "At your office"];
const never = () => () => {};

export default function InterviewCard({ match, className }) {
  // The page is built ahead of time, so the dates are filled in by the browser.
  const today = useSyncExternalStore(never, todayInIndia, () => null);
  const days = today ? workingDays(today, 8) : [];
  const [chosenDay, setDay] = useState(null);
  const [time, setTime] = useState(TIMES[1]);
  const [format, setFormat] = useState(FORMATS[0]);
  const [company, setCompany] = useState("");

  const day = days.includes(chosenDay) ? chosenDay : days[0];
  const when = day
    ? `${formatDay(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, ${time} IST`
    : "";
  const team = company.trim();
  const tools = match.found.map((tool) => tool.name).join(", ");
  const compose = (note) => ({
    subject: `Interview invitation${team ? ` from ${team}` : ""}: ${when}`,
    message: [
      `Hi ${CONTACT.name},`,
      `${team ? `We at ${team}` : "We"} would like to interview you.`,
      `When: ${when} (${MINUTES} minutes)\nHow: ${format}`,
      tools && `Tools from our job post that you have used: ${tools}`,
      note,
      "Please confirm, or suggest another time.",
    ]
      .filter(Boolean)
      .join("\n\n"),
  });

  const saveEvent = () => {
    const file = calendarFile({
      day,
      time,
      title: `Interview with ${CONTACT.name} (to be confirmed)`,
      description: `${format}\n${CONTACT.email}`,
    });
    const url = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "interview.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <HireCard
      icon={Users}
      title="Invite me to an interview"
      text="I am ready to meet your team. Pick a time, add your email, and the invitation comes straight to my inbox."
      className={className}
    >
      <fieldset className="mt-5 min-w-0">
        <legend className="text-sm font-semibold text-foreground">Day</legend>
        <div className="mt-2 grid min-h-32 grid-cols-4 content-start gap-2">
          {days.map((item) => (
            <ChoiceButton key={item} selected={item === day} onClick={() => setDay(item)} className="rounded-2xl! px-1! py-2">
              <span className="block text-xs font-normal">{formatDay(item, { weekday: "short" })}</span>
              {formatDay(item, { day: "numeric", month: "short" })}
            </ChoiceButton>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5 min-w-0">
        <legend className="text-sm font-semibold text-foreground">Time in India (IST)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TIMES.map((item) => (
            <ChoiceButton key={item} selected={item === time} onClick={() => setTime(item)}>
              {item}
            </ChoiceButton>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5 min-w-0">
        <legend className="text-sm font-semibold text-foreground">How we meet</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {FORMATS.map((item) => (
            <ChoiceButton key={item} selected={item === format} onClick={() => setFormat(item)}>
              {item}
            </ChoiceButton>
          ))}
        </div>
      </fieldset>
      <label htmlFor="company" className="mt-5 text-sm font-semibold text-foreground">
        Company (optional)
      </label>
      <input
        id="company"
        value={company}
        onChange={(event) => setCompany(event.target.value)}
        autoComplete="organization"
        className={`${field} mt-2 min-h-11`}
      />
      <div className="mt-auto pt-6">
        <p aria-live="polite" className="min-h-6 text-base font-semibold text-foreground">{when}</p>
        <MailForm
          inputId="interview-email"
          noteLabel="Role or note (optional)"
          notePlaceholder="The role, the round or a meeting link"
          action="Send invitation"
          compose={compose}
          className="mt-4"
        />
        <button type="button" onClick={saveEvent} disabled={!day} className={`${outline} mt-3`}>
          <CalendarPlus size={16} aria-hidden="true" /> Add to my calendar
        </button>
      </div>
    </HireCard>
  );
}
