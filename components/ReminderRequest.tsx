"use client";

import { useEffect, useState } from "react";

// Separate from analytics. No page, visitor, order, product, intake or session identifiers.
let current: { id: string; saved: Promise<boolean> } | undefined;
async function send(body: object) {
  try {
    const response = await fetch("/api/pros-reminder", {
      method: "POST", credentials: "omit", keepalive: true, referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json", "X-Reminder-Request": "1" },
      body: JSON.stringify(body),
    });
    return response.status === 204;
  } catch { return false; }
}

export function finishReminder(action: "closed" | "blocked") {
  const entry = current;
  if (!entry) return;
  if (action === "closed") current = undefined;
  void entry.saved.then(async (ok) => {
    if (ok && !await send({ id: entry.id, action })) await send({ id: entry.id, action });
  });
}

export function ReminderRequest({ unavailable = false, nextPath }: { unavailable?: boolean; nextPath?: string }) {
  const [address, setAddress] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (current) setSaved(true);
    if (!nextPath) return;
    const follow = (event: MouseEvent) => {
      if (!event.isTrusted || !(event.target instanceof Element) || window.location.pathname !== "/membership") return;
      const link = event.target.closest("a");
      if (link?.origin === window.location.origin && link.pathname === nextPath) finishReminder("closed");
    };
    document.addEventListener("click", follow, true);
    return () => document.removeEventListener("click", follow, true);
  }, [nextPath]);

  async function save() {
    if (busy) return;
    const email = address.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      setMessage("Enter a valid email address."); return;
    }
    setBusy(true);
    try {
      const id = crypto.randomUUID();
      const permission = unavailable ? "available-v1" : "unfinished-v1";
      const pending = send({ action: "request", id, email, permission });
      current = { id, saved: pending };
      if (!await pending) {
        if (current?.id === id) current = undefined;
        setMessage("Could not save this request. Please try again."); return;
      }
      setAddress(""); setSaved(true); setMessage("Reminder preference saved.");
    } catch { setMessage("Could not save this request."); }
    finally { setBusy(false); }
  }
  async function cancel() {
    if (busy || !current) return;
    setBusy(true);
    if (await send({ action: "withdrawn", id: current.id })) {
      current = undefined; setSaved(false); setMessage("Request canceled.");
    } else setMessage("Could not cancel. Please try again.");
    setBusy(false);
  }
  return <details data-clarity-mask="true" data-private="true" style={{ gridColumn: "1 / -1", width: "100%", maxWidth: 560, margin: "14px auto", padding: "12px 16px", background: "#f5f7f8", color: "#19354a", border: "1px solid #d8e0e4", borderRadius: 10, fontSize: 14, lineHeight: 1.5, textAlign: "left" }}>
    <summary style={{ cursor: "pointer", fontWeight: 600 }}>{saved ? "Your email reminder" : "Want an email reminder?"} <span style={{ fontWeight: 400 }}>(optional)</span></summary>
    <p style={{ margin: "8px 0", color: "#30495b", fontSize: 14 }}>{unavailable ? "Online payment is unavailable. I agree to receive an Avelion Wellness reminder when checkout is available." : "I agree to receive an Avelion Wellness reminder if I leave this inquiry unfinished."}</p>
    {!saved && <input type="text" inputMode="email" autoComplete="off" maxLength={254} placeholder="Email for this reminder" aria-label="Email for this reminder"
      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); void save(); } }}
      style={{ boxSizing: "border-box", background: "#fff", color: "#173449", border: "1px solid #8295a1", borderRadius: 6, width: "100%", fontSize: 16, padding: "10px 12px" }}
      value={address} disabled={busy} onChange={e => setAddress(e.target.value)} />}
    <button type="button" disabled={busy} style={{ cursor: "pointer", padding: "10px 14px", display: "block", background: "#17394c", color: "#fff", fontWeight: 600, borderRadius: 6, marginTop: 10, minHeight: 44 }}
      onClick={() => void (saved ? cancel() : save())}>{busy ? "Saving…" : saved ? "Cancel request" : "Request a reminder"}</button>
    {message && <p role="status" style={{ marginTop: 8, fontSize: 14 }}>{message}</p>}
  </details>;
}
