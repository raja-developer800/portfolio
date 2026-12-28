import nodemailer from "nodemailer";
import { CONTACT } from "@/data/portfolio";

export const runtime = "nodejs";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_VISITOR = 5;
const visits = new Map();

const fail = (error, status) => Response.json({ error }, { status });
const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

function tooMany(visitor) {
  const now = Date.now();
  for (const [key, times] of visits) {
    if (now - times.at(-1) > WINDOW_MS) visits.delete(key);
  }
  const recent = (visits.get(visitor) ?? []).filter((at) => now - at < WINDOW_MS);
  if (recent.length >= MAX_PER_VISITOR) return true;
  visits.set(visitor, [...recent, now]);
  return false;
}

/** Gmail by default. SMTP_HOST switches to another mail server. */
function mailServer(user, pass) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 465;
  return nodemailer.createTransport({
    ...(host ? { host, port, secure: port === 465 } : { service: "gmail" }),
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const email = text(body?.email, 200);
  const subject = text(body?.subject, 200).replace(/\s+/g, " ");
  const message = text(body?.message, 5000);
  // The hidden field is only filled in by bots. They are told that all is well.
  if (body?.website) return Response.json({ ok: true });
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email) || !subject || !message) {
    return fail("invalid", 400);
  }

  const user = process.env.MAIL_USER;
  // Google shows app passwords in groups of four. The spaces are not part of it.
  const pass = process.env.MAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!user || !pass) {
    console.error("Contact mail: set MAIL_USER and MAIL_APP_PASSWORD in .env.local, then restart.");
    return fail("setup", 503);
  }
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooMany(visitor)) return fail("busy", 429);

  try {
    await mailServer(user, pass).sendMail({
      from: { name: `${CONTACT.name} portfolio`, address: user },
      to: process.env.MAIL_TO || CONTACT.email,
      replyTo: email,
      subject,
      text: `${message}\n\n--\nFrom: ${email}\nSent from the portfolio website. Reply to this email to answer.`,
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Contact mail failed:", error.code, error.message);
    return fail("failed", 502);
  }
}
