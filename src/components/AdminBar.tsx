// src/components/AdminBar.tsx — admin-only panel for granting creator role,
// deleting an account, and erasing a comment by ID. No props; local state holds
// the two target IDs, the last result message, and a shared busy flag. Signed-in
// user data comes from useAuth (uid/email are sent as caller identity on each
// request), but the server re-authorizes every action. The panel is hidden when
// there is no user, and destructive deletion requires a confirm() dialog.
"use client";
import { useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";

export default function AdminBar() {
  const { user } = useAuth();
  const [targetUid, setTargetUid] = useState("");
  const [commentId, setCommentId] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Client-side gate only — every endpoint re-checks the caller's admin role.
  if (!user) return null;

  const grantCreator = async () => {
    if (!targetUid.trim()) return;
    setBusy(true);
    setMsg(null);
    try {
      const { authHeaders } = await import("@/lib/clientAuth");
      const headers = await authHeaders({ "content-type": "application/json" });
      const res = await fetch("/api/roles", {
        method: "POST",
        headers,
        body: JSON.stringify({ targetUid: targetUid.trim(), role: "creator" }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j?.error || "Failed");
      setMsg("Creator role granted.");
      setTargetUid("");
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    if (!targetUid.trim()) return;
    // Deletion also removes the user's data, so require explicit confirmation.
    if (!confirm(`Delete account ${targetUid.trim()} and their data? This cannot be undone.`)) return;
    setBusy(true);
    setMsg(null);
    try {
      const { authHeaders } = await import("@/lib/clientAuth");
      const headers = await authHeaders();
      const res = await fetch(`/api/accounts/${encodeURIComponent(targetUid.trim())}`, { method: "DELETE", headers });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j?.error || "Failed");
      setMsg("Account deleted.");
      setTargetUid("");
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const eraseComment = async () => {
    const id = Number(commentId);
    if (!Number.isFinite(id)) return;
    setBusy(true);
    setMsg(null);
    try {
      const { authHeaders } = await import("@/lib/clientAuth");
      const headers = await authHeaders();
      const res = await fetch(`/api/comments/${id}`, { method: "DELETE", headers });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j?.error || "Failed");
      setMsg("Comment erased.");
      setCommentId("");
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  // The result message uses role="status" so it is announced politely.
  return (
    <section className="feed-card" style={{ padding: "1.5rem", border: "1px solid var(--gold-dim)" }} aria-label="Admin controls">
      <h3 style={{ marginTop: 0, marginBottom: "0.75rem", fontFamily: "var(--font-latin-heading), sans-serif", color: "var(--gold-bright)" }}>Admin controls</h3>
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>Target user UID (for grant/delete)</span>
          <input value={targetUid} onChange={(e) => setTargetUid(e.target.value)} className="px-3 py-2 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "var(--ink)", border: "1px solid var(--line)" }} placeholder="Firebase UID" />
        </label>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button type="button" disabled={busy} onClick={grantCreator} className="rounded-full px-4 py-2 text-sm font-medium disabled:opacity-60" style={{ background: "rgba(212,175,55,0.15)", color: "var(--gold-bright)", border: "1px solid var(--gold-dim)" }}>
            Grant creator
          </button>
          <button type="button" disabled={busy} onClick={deleteAccount} className="rounded-full px-4 py-2 text-sm font-medium disabled:opacity-60" style={{ background: "rgba(200,80,80,0.15)", color: "#ffb0b0", border: "1px solid rgba(200,80,80,0.4)" }}>
            Delete account
          </button>
        </div>
        <label style={{ display: "grid", gap: "0.25rem" }}>
          <span style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>Erase comment by ID</span>
          <input value={commentId} onChange={(e) => setCommentId(e.target.value)} className="px-3 py-2 rounded" style={{ background: "rgba(255,255,255,0.06)", color: "var(--ink)", border: "1px solid var(--line)" }} placeholder="Comment ID" />
        </label>
        <button type="button" disabled={busy} onClick={eraseComment} className="rounded-full px-4 py-2 text-sm font-medium w-fit disabled:opacity-60" style={{ background: "rgba(200,80,80,0.15)", color: "#ffb0b0", border: "1px solid rgba(200,80,80,0.4)" }}>
          Erase comment
        </button>
        {msg && <p className="text-sm text-gold" role="status">{msg}</p>}
      </div>
    </section>
  );
}
