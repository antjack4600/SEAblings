// src/components/LikeButton.tsx — client "Like" control backed by /api/friends.
// Props: optional `targetUid`; when omitted the button renders but stays inert.
// State: `isLiked` (current relationship), `busy` (in-flight click guard), and
// `targetUid` (falls back to "" so a missing prop disables both fetch and click).
// Non-obvious: GET reports `isFriend` for the initial label while POST returns
// `isMutual` after the toggle, so the server — not local optimism — owns the state.
"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";

const inputClass =
  "rounded-md border border-border bg-card/75 px-3 py-1.5 text-sm text-gold hover:bg-card/80 disabled:opacity-50";

export default function LikeButton({ targetUid: targetUidProp }: { targetUid?: string }) {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [busy, setBusy] = useState(false);
  // An empty target disables both the initial GET and the click (no self-like).
  const targetUid = targetUidProp || "";

  useEffect(() => {
    // Check initial like status
    if (targetUid && user?.uid) {
      import("@/lib/clientAuth").then(async ({ authHeaders }) => {
        const headers = await authHeaders();
        fetch(`/api/friends?uid1=${encodeURIComponent(user.uid)}&uid2=${encodeURIComponent(targetUid)}`, { headers })
          .then((r) => r.json())
          .then((d) => setIsLiked(!!d.isFriend))
          .catch(() => setIsLiked(false));
      }).catch(() => setIsLiked(false));
    }
  }, [targetUid, user?.uid]);

  async function handleLike() {
    if (!user?.uid || !targetUid || busy) return;
    setBusy(true);
    try {
      const { authHeaders } = await import("@/lib/clientAuth");
      const headers = await authHeaders({ "content-type": "application/json" });
      const res = await fetch("/api/friends", {
        method: "POST",
        headers,
        body: JSON.stringify({ likedUid: targetUid }),
      });
      const d = await res.json();
      // The POST is a toggle; use the resulting state from the server.
      if (res.ok) setIsLiked(!!d.isMutual || !!d.ok);
    } catch {
      // ignored
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      disabled={busy}
      className={inputClass}
      onClick={handleLike}
    >
      {busy ? "…" : isLiked ? "Liked" : "Like"}
    </button>
  );
}