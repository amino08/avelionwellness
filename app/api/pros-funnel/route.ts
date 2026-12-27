import { getVercelOidcToken } from "@vercel/oidc";

const site = "joinavelion";
const endpoint = "https://marketing.aminoprosdigital.com/api/funnel/" + site;
const origins = new Set(["https://www.avelionwellness.com","https://avelionwellness.com","https://avelionwellness.vercel.app"]);
const stages = new Set(["cart","start","blocked","complete"]);
function reply(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "no-store", "X-Pros-Report": site } });
}

async function relay(body: { probe: true } | { stage: string; attempt: string }) {
  if (process.env.VERCEL_ENV !== "production") return reply(503);
  try {
    const token = await getVercelOidcToken({ audience: endpoint, signal: AbortSignal.timeout(3500) });
    const result = await fetch(endpoint, {
      method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(4800),
      headers: { "Content-Type": "application/json", "X-Pros-Request": "1", Authorization: "Bearer " + token },
      body: JSON.stringify(body),
    });
    return reply(result.status === 204 ? 204 : 502);
  } catch { return reply(503); }
}

// A signed connectivity check. It never records an attempt.
export async function GET() {
  return relay({ probe: true });
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || !origins.has(origin) || origin !== new URL(req.url).origin ||
      req.headers.get("sec-fetch-site") !== "same-origin") return reply(403);
  if (req.headers.get("dnt") === "1" || req.headers.get("sec-gpc") === "1") return reply(204);
  if (req.headers.get("content-type") !== "application/json" ||
      !/^[1-9][0-9]{0,2}$/.test(req.headers.get("content-length") ?? "") ||
      Number(req.headers.get("content-length")) > 128) return reply(400);
  try {
    const item = await req.json();
    if (!item || Object.keys(item).length !== 2 || typeof item.attempt !== "string" ||
        !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(item.attempt) ||
        !stages.has(item.stage)) return reply(400);
    return relay({ stage: item.stage, attempt: item.attempt });
  } catch { return reply(400); }
}
