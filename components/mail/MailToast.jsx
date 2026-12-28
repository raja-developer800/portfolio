"use client";

import { useEffect, useMemo } from "react";
import { X } from "lucide-react";
import { CONTACT } from "@/data/portfolio";
import { outline, solid } from "@/components/hire/HireCard";
import { useScene } from "@/components/three/useScene";

const CLOSE_AFTER = 11000;
const loadScene = () => import("./mailScene");

export default function MailToast({ mail, onRetry, onClose }) {
  const { status, problem, message } = mail;
  const state = useMemo(() => ({ status }), [status]);
  const hostRef = useScene(loadScene, state);

  // Long enough for the train to leave and the text to be read.
  useEffect(() => {
    if (status !== "sent") return;
    const timer = setTimeout(onClose, CLOSE_AFTER);
    return () => clearTimeout(timer);
  }, [status, onClose]);

  const title = { sending: "Sending your message", sent: "Message sent", failed: "Message not sent" }[status];
  const text = {
    sending: "The signal turns green as soon as the mail server accepts it.",
    sent: `It is in my inbox. I will reply to ${message.email}.`,
    failed: problem,
  }[status];
  const mailto = `mailto:${CONTACT.email}?subject=${encodeURIComponent(message.subject)}&body=${encodeURIComponent(message.message)}`;

  return (
    <aside
      aria-label="Message status"
      className="mail-toast fixed inset-x-3 bottom-3 z-[60] overflow-hidden rounded-3xl border border-border bg-card shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[25rem]"
    >
      <div ref={hostRef} aria-hidden="true" className="scene h-36 bg-accent/60 sm:h-40" />
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-foreground"
      >
        <X size={18} aria-hidden="true" />
      </button>
      <div className="p-5">
        <div role="status">
          <p className="text-lg font-semibold text-foreground">{title}</p>
          <p className="mt-1 text-sm leading-relaxed break-words text-muted-foreground">{text}</p>
        </div>
        {status === "failed" && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={onRetry} className={solid}>Try again</button>
            <a href={mailto} className={outline}>Use my email app</a>
          </div>
        )}
      </div>
    </aside>
  );
}
