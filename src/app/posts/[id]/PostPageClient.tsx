"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Post } from "@/lib/types";

export default function PostPageClient() {
  const params = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    const id = params?.id;
    if (!id) return;
    fetch(`/api/posts/${id}`).then(async (r) => {
      const j = await r.json().catch(() => null);
      if (!r.ok) throw new Error(j?.error || "Not found");
      setPost(j as Post);
    }).catch((e) => setErr(e instanceof Error ? e.message : "Not found"));
  }, [params?.id]);

  return (
    <main className="min-h-full px-4 py-12">
      <div className="mx-auto max-w-2xl space-y-4">
        <a href="/feed" className="text-gold underline text-sm">Back to feed</a>
        {err && <p className="text-gold">{err}</p>}
        {!post && !err && <p className="text-foreground/65">Loading post…</p>}
        {post && (
          <>
            <p className="text-xs text-foreground/65">SEAblings post #{post.id}</p>
            <h1 className="text-2xl font-bold text-foreground">{post.title || "(untitled)"}</h1>
            {post.summary && <p className="text-foreground/80">{post.summary}</p>}
            {post.body && <p className="whitespace-pre-wrap text-foreground/75">{post.body}</p>}
            {post.media_url && <p className="text-sm text-gold break-all">Media: {post.media_url}</p>}
          </>
        )}
      </div>
    </main>
  );
}
