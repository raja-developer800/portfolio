"use client";

import { useMemo, useState } from "react";
import {
  Bot,
  CalendarCheck,
  Check,
  Copy,
  Globe,
  LayoutDashboard,
  Send,
  ShoppingBag,
  Smartphone,
} from "lucide-react";
import { CONTACT, NEEDS } from "@/data/portfolio";
import MailForm from "@/components/mail/MailForm";
import { useScene } from "./useScene";

const loadScene = () => import("./contactScene");
const ICONS = {
  website: Globe,
  shop: ShoppingBag,
  booking: CalendarCheck,
  dashboard: LayoutDashboard,
  app: Smartphone,
  ai: Bot,
};

const joinWords = (words) =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

export default function ContactHub() {
  const [picked, setPicked] = useState([]);
  const [copied, setCopied] = useState(false);
  const state = useMemo(() => ({ picked }), [picked]);
  const hostRef = useScene(loadScene, state);

  const chosen = NEEDS.filter((need) => picked.includes(need.id));
  const opening = chosen.length
    ? `Hi ${CONTACT.name}, I need ${joinWords(chosen.map((need) => need.phrase))}.`
    : `Hi ${CONTACT.name}, I have an idea.`;
  const subject = chosen.length
    ? `Project: ${chosen.map((need) => need.name).join(", ")}`
    : "Project idea";
  const compose = (note) => ({ subject, message: note ? `${opening}\n\n${note}` : opening });

  const toggle = (id) =>
    setPicked((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is on the page and can be selected.
    }
  };

  return (
    <div>
      <div
        ref={hostRef}
        role="group"
        aria-label="Choose what your project needs"
        className="scene mx-auto h-[31rem] max-w-6xl sm:h-[27rem]"
      >
        {NEEDS.map((need) => {
          const Icon = ICONS[need.id];
          const on = picked.includes(need.id);
          return (
            <button
              key={need.id}
              type="button"
              data-node={need.id}
              data-on={on}
              aria-pressed={on}
              onClick={() => toggle(need.id)}
              className="node"
            >
              <Icon size={19} aria-hidden="true" />
              <span className="node-label">{need.name}</span>
            </button>
          );
        })}
        <div
          data-hub
          className="absolute top-1/2 left-1/2 z-[20000] flex size-44 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-border bg-card px-4 text-center sm:size-56"
        >
          <p className="text-sm text-muted-foreground">Your project</p>
          <p className="mt-1 flex min-h-10 items-center text-base leading-tight font-semibold text-foreground sm:text-lg" aria-live="polite">
            {chosen.length === 0 && "Pick what it needs"}
            {chosen.length > 0 && chosen.length < 3 && chosen.map((need) => need.name).join(" + ")}
            {chosen.length > 2 && `${chosen.length} parts, one product`}
          </p>
          <a
            href="#contact-email"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById("contact-email").focus();
            }}
            className="pill mt-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Email me <Send size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-xl px-6 pb-12">
        <p className="min-h-12 text-base leading-relaxed text-foreground">“{opening}”</p>
        <MailForm
          inputId="contact-email"
          noteLabel="More about it (optional)"
          notePlaceholder="Who will use it, and when you need it"
          action="Send"
          compose={compose}
          className="mt-3 mb-3"
        />
        <button
          type="button"
          onClick={copy}
          className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card/70 px-4 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <span className="select-text">{CONTACT.email}</span>
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
}
