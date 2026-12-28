import { PROJECTS } from "@/data/portfolio";

export const dynamic = "force-dynamic";

const KEEP_MS = 60_000;
let latest = null;

async function check({ id, link }, retry = true) {
  const open = () => fetch(link, { cache: "no-store", signal: AbortSignal.timeout(12_000) });
  try {
    // The first visit opens the connection. The second one is timed.
    await (await open()).body?.cancel();
    const started = performance.now();
    const response = await open();
    const ms = Math.round(performance.now() - started);
    await response.body?.cancel();
    return { id, ok: response.ok, status: response.status, ms };
  } catch {
    // One lost connection does not mean the site is down.
    if (retry) return check({ id, link }, false);
    return { id, ok: false, status: null, ms: null };
  }
}

/** Opens every live project from the server. Only links from the data file are used. */
export async function GET() {
  // Many visitors in one minute share one check.
  if (!latest || Date.now() - latest.at > KEEP_MS) {
    const sites = Promise.all(PROJECTS.filter((project) => project.link).map(check));
    latest = { at: Date.now(), sites };
  }
  const { at } = latest;
  const sites = await latest.sites;
  // A failure is not kept, so the next visitor gets a fresh check.
  if (sites.some((site) => !site.ok) && latest?.at === at) latest = null;
  return Response.json({ at, sites });
}
