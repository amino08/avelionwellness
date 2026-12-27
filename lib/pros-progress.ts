"use client";

// One in-memory ID per attempt. Never attach a visitor ID, address, URL, product or field value.
type Step = "cart" | "start" | "blocked" | "complete";
let attempt = "";
const seen = new Set<Step>();
export function resetProgress() {
  attempt = "";
  seen.clear();
}

export function reportProgress(stage: Step) {
  try {
    if (typeof window === "undefined" || seen.has(stage) ||
      navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return;
    if (!attempt) attempt = crypto.randomUUID();
    seen.add(stage);
    const id = attempt;
    void fetch("/api/pros-funnel", {
      method: "POST", credentials: "omit", keepalive: true, referrerPolicy: "origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage, attempt: id }),
    }).then(response => { if (!response.ok && attempt === id) seen.delete(stage); })
      .catch(() => { if (attempt === id) seen.delete(stage); });
    if (stage === "complete") resetProgress();
  } catch { /* Reporting must never change submission or cart behavior. */ }
}
