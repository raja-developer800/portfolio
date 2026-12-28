"use client";

import { useId, useState } from "react";
import { Send } from "lucide-react";
import { field, solid } from "@/components/hire/HireCard";
import { useMail } from "./MailProvider";

/**
 * An email address, an optional note and a send button. Enter in the address
 * sends it. `compose` turns the note into { subject, message }.
 */
export default function MailForm({ inputId, noteLabel, notePlaceholder, action, compose, className = "" }) {
  const id = useId();
  const { send, sending } = useMail();
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [trap, setTrap] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const sent = await send({ ...compose(note.trim()), email: email.trim(), website: trap });
    if (sent) setNote("");
  };

  return (
    <form onSubmit={submit} className={`text-left ${className}`}>
      <label htmlFor={`${id}-note`} className="text-sm font-semibold text-foreground">{noteLabel}</label>
      <textarea
        id={`${id}-note`}
        rows={3}
        maxLength={3000}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder={notePlaceholder}
        className={`${field} mt-2 resize-y py-3 leading-relaxed`}
      />
      <label htmlFor={inputId} className="mt-4 block text-sm font-semibold text-foreground">Your email</label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id={inputId}
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@company.com"
          className={`${field} min-h-12`}
        />
        <button type="submit" disabled={sending} className={`${solid} min-h-12 shrink-0`}>
          <Send size={16} aria-hidden="true" /> {sending ? "Sending…" : action}
        </button>
      </div>
      {/* People never see this field. Bots fill it in. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={trap}
        onChange={(event) => setTrap(event.target.value)}
        className="hidden"
      />
    </form>
  );
}
