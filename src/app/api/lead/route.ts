import { areas, engagements, leadSummary, timelines, type Lead } from "@/data/lead";

// Receives the "Work with me" form and forwards it to LEAD_WEBHOOK_URL
// (Formspree, Zapier, Make, a Slack incoming webhook, a Google Apps Script...).
// Without that variable set, it answers 503 and the form falls back to
// opening the visitor's email app with everything filled in.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const pick = <T extends readonly string[]>(v: unknown, list: T) =>
  typeof v === "string" && (list as readonly string[]).includes(v) ? v : "";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  // Honeypot: real visitors never fill this in.
  if (str(body.website, 200)) return Response.json({ ok: true });

  const lead: Lead = {
    name: str(body.name, 120),
    email: str(body.email, 200),
    company: str(body.company, 160),
    engagement: pick(body.engagement, engagements) || engagements[0],
    areas: Array.isArray(body.areas) ? body.areas.filter((a) => pick(a, areas)).slice(0, areas.length) : [],
    timeline: pick(body.timeline, timelines),
    message: str(body.message, 4000),
  };

  if (!lead.name || !EMAIL.test(lead.email) || lead.message.length < 10) {
    return Response.json({ ok: false, error: "Please add your name, a valid email and a short note." }, { status: 422 });
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (!hook) return Response.json({ ok: false, fallback: true }, { status: 503 });

  const text = `New enquiry from the portfolio\n${leadSummary(lead)}`;
  try {
    const res = await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...lead, areas: lead.areas.join(", "), text, source: "portfolio", submittedAt: new Date().toISOString() }),
    });
    if (!res.ok) return Response.json({ ok: false, fallback: true }, { status: 502 });
  } catch {
    return Response.json({ ok: false, fallback: true }, { status: 502 });
  }

  return Response.json({ ok: true });
}
