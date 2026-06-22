import type { Verdict, VerdictLabel } from "./types";
import { OPENROUTER_API_KEY, OPENROUTER_MODEL, hasOpenRouter } from "./config";

export interface AnalyzeInput {
  text: string; place: string; neighborhood: string; zip: string;
}

const DEBUNK = ["contaminated","unsafe","poison","fentanyl","shooting","kidnap","abduct","lead in","toxic","explosion"];
const HEDGE  = ["ice","checkpoint","curfew","raid","gang","coyote","stranger","lockdown"];
const CONTEXT_W = ["closed","closing","shut down","canceled","cancelled","ending","removed"];
const CONFIRM = ["free","open","available","giveaway","clinic","assistance","deadline","handing out"];

function score(text: string, words: string[]) {
  const t = text.toLowerCase();
  return words.reduce((acc, w) => acc + (t.includes(w) ? 1 : 0), 0);
}

function mockVerdict(input: AnalyzeInput): Verdict {
  const t = input.text.toLowerCase();
  const debunk = score(t, DEBUNK), hedge = score(t, HEDGE);
  const ctx = score(t, CONTEXT_W), confirm = score(t, CONFIRM);
  let label: VerdictLabel = "Unverified", confidence = 42;
  if (debunk >= 1 && debunk >= hedge)        { label = "False";      confidence = 88; }
  else if (hedge >= 1 && hedge > confirm)    { label = "Unverified"; confidence = 40; }
  else if (ctx >= 1)                         { label = "Misleading"; confidence = 71; }
  else if (confirm >= 1)                     { label = "Verified";   confidence = 90; }

  const where = `${input.neighborhood}, ${input.place}`.replace(/, $/, "");
  const summaries: Record<VerdictLabel, string> = {
    False:      `No credible source supports this. Official channels for ${where} show no evidence of it.`,
    Misleading: `There is a kernel of truth here, but it is missing key context. Check the official notice before acting.`,
    Unverified: `Signal could not confirm this. No official source for ${where} has reported it. Avoid resharing as fact.`,
    Verified:   `This checks out. Official sources for ${where} confirm it. You can rely on this.`,
  };
  const actions: Record<VerdictLabel, string> = {
    False:      "You can safely disregard this. No action needed — share the correction if others mention it.",
    Misleading: "Read the official notice before acting or passing this along — the full context changes things.",
    Unverified: "Hold off on sharing this until it's confirmed. Check back here or visit the official source directly.",
    Verified:   "This is confirmed. You can act on it and share it with confidence.",
  };
  const reasoning: Record<VerdictLabel, Verdict["reasoning"]> = {
    False:      [{ title: "Checked official channels", detail: `No government or school communication for ${where} reports this.` }, { title: "Looked for verified news", detail: "No credible outlet has covered an event matching this claim." }],
    Misleading: [{ title: "Found a related real event", detail: "Something real is happening, but the claim overstates it." }, { title: "Compared to the official notice", detail: `The official update for ${where} adds context the rumor leaves out.` }],
    Unverified: [{ title: "Searched for official confirmation", detail: `No agency or verified source for ${where} confirms or denies this.` }, { title: "Declined to guess", detail: "With no credible evidence either way, Signal leaves this Unverified." }],
    Verified:   [{ title: "Confirmed on an official source", detail: `An official source for ${where} lists this directly.` }, { title: "Cross-checked a second source", detail: "A second credible source matches the same details." }],
  };
  const sources: Record<VerdictLabel, Verdict["sources"]> = {
    False:      [{ title: "Official safety advisory (no matching incident)", publisher: "City/County Agency", url: "https://example.gov/alerts", credibility: "high", stance: "refutes" }],
    Misleading: [{ title: "Official notice with full context", publisher: "Local Agency", url: "https://example.gov/notices", credibility: "high", stance: "context" }],
    Unverified: [{ title: "Public alerts feed (nothing relevant found)", publisher: "City Emergency Management", url: "https://example.gov/alerts", credibility: "high", stance: "context" }],
    Verified:   [{ title: "Official program / event listing", publisher: "Local Agency", url: "https://example.gov/services", credibility: "high", stance: "supports" }],
  };
  return { label, confidence, summary: summaries[label], action: actions[label], reasoning: reasoning[label], sources: sources[label], analyzedAt: new Date().toISOString(), model: "demo-mock", demo: true };
}

function extractJSON(text: string): any {
  const c = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const s = c.indexOf("{"); if (s === -1) return null;
  let d = 0, inStr = false, esc = false;
  for (let i = s; i < c.length; i++) {
    const ch = c[i];
    if (esc) { esc = false; continue; } if (ch === "\\") { esc = true; continue; }
    if (ch === '"') inStr = !inStr; if (inStr) continue;
    if (ch === "{") d++; else if (ch === "}" && --d === 0) { try { return JSON.parse(c.slice(s, i + 1)); } catch { return null; } }
  }
  return null;
}

async function liveVerdict(input: AnalyzeInput): Promise<Verdict> {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OPENROUTER_MODEL, temperature: 0.1, max_tokens: 1200,
      messages: [
        { role: "system", content: `You are Signal, a hyperlocal fact-checker. Return ONLY strict JSON: {"verdict":"Verified"|"Misleading"|"Unverified"|"False","confidence":0-100,"summary":"1-3 sentences","action_message":"1-2 sentences","reasoning_steps":[{"title":"...","detail":"..."}],"sources":[{"title":"...","url":"...","publisher":"...","credibility":"high"|"medium"|"low","stance":"supports"|"refutes"|"context"}]}` },
        { role: "user", content: `Claim: "${input.text}"\nLocation: ${input.neighborhood}, ${input.place} (${input.zip}). Today: ${new Date().toUTCString()}. Return strict JSON.` },
      ],
    }),
  });
  if (!res.ok) throw new Error(`${res.status}`);
  const data = await res.json();
  const raw = extractJSON(data?.choices?.[0]?.message?.content ?? "");
  if (!raw) throw new Error("no json");
  const labels = ["Verified","Misleading","Unverified","False"];
  return {
    label: labels.includes(raw.verdict) ? raw.verdict : "Unverified",
    confidence: Math.min(100, Math.max(0, Math.round(Number(raw.confidence) || 50))),
    summary: String(raw.summary ?? "").trim() || "No clear summary.",
    action: String(raw.action_message ?? "").trim(),
    reasoning: Array.isArray(raw.reasoning_steps) ? raw.reasoning_steps.map((r: any) => ({ title: String(r.title ?? ""), detail: String(r.detail ?? "") })) : [],
    sources: Array.isArray(raw.sources) ? raw.sources.filter((s: any) => s?.url).map((s: any) => ({ title: String(s.title ?? "Source"), url: String(s.url), publisher: String(s.publisher ?? ""), credibility: ["high","medium","low"].includes(s.credibility) ? s.credibility : "medium", stance: ["supports","refutes","context"].includes(s.stance) ? s.stance : "context" })) : [],
    analyzedAt: new Date().toISOString(), model: data?.model ?? OPENROUTER_MODEL, demo: false,
  };
}

export async function analyzeClaim(input: AnalyzeInput): Promise<Verdict> {
  if (!hasOpenRouter) { await new Promise(r => setTimeout(r, 1500)); return mockVerdict(input); }
  try { return await liveVerdict(input); } catch { return mockVerdict(input); }
}
