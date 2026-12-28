"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import MailToast from "./MailToast";

const MailContext = createContext(null);
export const useMail = () => useContext(MailContext);

const PROBLEMS = {
  invalid: "Please check the email address.",
  busy: "Too many messages. Wait a few minutes.",
  failed: "The mail server did not accept it.",
  setup: "Email is not set up on this site yet.",
  offline: "No connection to the server.",
};

/** Sends a message through /api/contact and shows its trip in the toast. */
export function MailProvider({ children }) {
  const [mail, setMail] = useState(null);
  const busy = useRef(false);

  const deliver = useCallback(async (id, message) => {
    if (busy.current) return false;
    busy.current = true;
    setMail({ id, message, status: "sending" });
    let problem = null;
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
      });
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({}));
        problem = PROBLEMS[error] ?? PROBLEMS.failed;
      }
    } catch {
      problem = PROBLEMS.offline;
    }
    busy.current = false;
    setMail({ id, message, status: problem ? "failed" : "sent", problem });
    return !problem;
  }, []);

  const value = useMemo(
    () => ({
      sending: mail?.status === "sending",
      send: (message) => deliver(Date.now(), message),
    }),
    [mail?.status, deliver],
  );
  const close = useCallback(() => setMail(null), []);

  return (
    <MailContext.Provider value={value}>
      {children}
      {mail && (
        <MailToast key={mail.id} mail={mail} onRetry={() => deliver(mail.id, mail.message)} onClose={close} />
      )}
    </MailContext.Provider>
  );
}
