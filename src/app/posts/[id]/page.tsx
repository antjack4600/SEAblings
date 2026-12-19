import { Suspense } from "react";
import PostPageClient from "./PostPageClient";

export default function PostPage() {
  return (
    <Suspense fallback={<main className="min-h-full px-4 py-12"><div className="mx-auto max-w-2xl"><p className="text-foreground/65">Loading post…</p></div></main>}>
      <PostPageClient />
    </Suspense>
  );
}
