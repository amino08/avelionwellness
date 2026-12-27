import { getVercelOidcToken } from "@vercel/oidc";

const business = "joinavelion";
const endpoint = "https://marketing.aminoprosdigital.com/api/reminders/" + business;
const origins = new Set(["https://www.avelionwellness.com","https://avelionwellness.com","https://avelionwellness.vercel.app"]);
const budget = new Map<string, { count: number; until: number }>();

function limited(req: Request) {
  const now = Date.now();
  const source = (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim().slice(0, 64);
  const item = budget.get(source);
  if (item && item.until > now) return ++item.count > 10;
  if (budget.size > 2000) {
    for (const [key, value] of budget) if (value.until < now) budget.delete(key);
    if (budget.size > 2000) return true;
  }
  budget.set(source, { count: 1, until: now + 60000 });
  return false;
}

function reply(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "no-store", "X-Pros-Reminder": business } });
}
async function relay(payload: object) {
  if (process.env.VERCEL_ENV !== "production") return reply(503);
  try {
    const token = await getVercelOidcToken({ audience: endpoint, signal: AbortSignal.timeout(3500) });
    const response = await fetch(endpoint, {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5200),
      headers: { "Content-Type": "application/json", "X-Pros-Request": "1", Authorization: "Bearer " + token },
      body: JSON.stringify(payload),
    });
    return reply(response.status === 204 ? 204 : response.status === 400 ? 400 : 502);
  } catch { return reply(503); }
}
export async function GET() { return relay({ probe: true }); }

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || !origins.has(origin) || origin !== new URL(req.url).origin ||
    req.headers.get("sec-fetch-site") !== "same-origin" || req.headers.get("x-reminder-request") !== "1") return reply(403);
  const length = Number(req.headers.get("content-length"));
  if (req.headers.get("content-type") !== "application/json" || !(length > 0 && length <= 540)) return reply(400);
  try {
    const d = await req.json();
    if (!d || typeof d.id !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(d.id)) return reply(400);
    if (d.action === "request") {
      if (Object.keys(d).length !== 4 || typeof d.email !== "string" || d.email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !["unfinished-v1","available-v1"].includes(d.permission)) return reply(400);
      if (limited(req)) return reply(429);
      return relay({ id: d.id, action: d.action, email: d.email, permission: d.permission });
    }
    if (Object.keys(d).length !== 2 || !["closed", "blocked", "withdrawn"].includes(d.action)) return reply(400);
    return relay({ id: d.id, action: d.action });
  } catch { return reply(400); }
}
