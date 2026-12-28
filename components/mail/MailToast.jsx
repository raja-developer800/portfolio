"use client";

import { useEffect, useMemo } from "react";
import { Check, Mail, X } from "lucide-react";
import { solid } from "@/components/hire/HireCard";
import { useScene } from "@/components/three/useScene";

const CLOSE_AFTER = 8000;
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

  const title = { sending: "Sending your message", sent: "Message sent", failed: "Not sent" }[status];
  const text = {
    sending: "Waiting for the green signal.",
    sent: `I will reply to ${message.email}.`,
    failed: problem,
  }[status];

  return (
    <aside
      aria-label="Message status"
      className="mail-toast fixed inset-x-3 bottom-3 z-[60] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[27rem]"
    >
      <div ref={hostRef} aria-hidden="true" className="scene h-[4.75rem]">
        <span data-node="inbox" className="node group">
          <Mail className="group-data-[on=true]:hidden" />
          <Check className="hidden group-data-[on=true]:block" />
        </span>
      </div>
      <div className="flex items-center gap-2 border-t border-border py-2 pr-2 pl-4">
        <div role="status" className="mr-auto min-w-0">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-sm leading-snug break-words text-muted-foreground">{text}</p>
        </div>
        {status === "failed" && (
          <button type="button" onClick={onRetry} className={`${solid} shrink-0 px-4!`}>Try again</button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
