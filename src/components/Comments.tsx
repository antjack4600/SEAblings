// src/components/Comments.tsx — comment list and add-comment form for one post
// (`postId`). Local state caches comments, draft text, and a status message; the
// `user` from useAuth gates the form, and prompts are localized via useLanguageStore
// + t(lang). GET /api/comments reloads whenever postId changes; POST goes to the
// same endpoint. Non-obvious: a failed load is swallowed (empty list), and a
// successful POST is applied optimistically by prepending the returned comment.
"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { t } from "@/i18n/t";
import { useLanguageStore } from "@/i18n/store";
import type { Comment } from "@/lib/types";

export default function Comments({ postId }: { postId: number }) {
  const { user } = useAuth();
  const { lang } = useLanguageStore();
  const m = t(lang);
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");

  // Reload the thread when postId changes (e.g. the carousel advances).
  useEffect(() => {
    fetch(`/api/comments?postId=${postId}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) setComments(d);
      })
      // Network failure is non-fatal: the thread simply stays empty.
      .catch(() => {});
  }, [postId]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setMsg(m.signInToComment);
      return;
    }
    try {
      const { authHeaders } = await import("@/lib/clientAuth");
      const headers = await authHeaders({ "content-type": "application/json" });
      const res = await fetch("/api/comments", {
        method: "POST",
        headers,
        body: JSON.stringify({ postId, body: text }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setText("");
        // Optimistic prepend avoids a second round-trip after a successful POST.
        setComments((c) => [data, ...c]);
        setMsg("");
      } else {
        setMsg(data?.error ?? "Failed to comment.");
      }
    } catch {
      setMsg("Failed to comment.");
    }
  }

  // Anonymous visitors see a localized sign-in prompt instead of the form.
  return (
    <div className="mt-3 space-y-2">
      {comments.length > 0 && (
        <ul className="space-y-1">
          {comments.map((c) => (
            <li key={c.id} className="text-sm text-foreground/70">
              {c.body}
            </li>
          ))}
        </ul>
      )}
      {user ? (
        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Comment…"
            className="flex-1 rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-foreground/55"
          />
          <button
            type="submit"
            className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-background hover:bg-accent/90"
          >
            Add
          </button>
        </form>
      ) : (
        <div className="text-xs text-foreground/65">{m.signInToComment}</div>
      )}
      {msg && <p className="text-xs text-gold">{msg}</p>}
    </div>
  );
}
