// src/app/sign-in/page.tsx — legacy redirect stub, not a real sign-in screen.
// Renders nothing; on mount it sends the browser to "/" (window.location.replace),
// where page.tsx shows AuthForm. Kept so old links/bookmarks to /sign-in still work.
// Public to everyone — no auth gate, no feed access, no i18n UI on this route.
// Metadata for this URL is defined in sign-in/layout.tsx.
"use client";
import { useEffect } from "react";

export default function SignInPage() {
  useEffect(() => {
    // replace() (not assign) keeps /sign-in out of history, so Back never lands here.
    window.location.replace("/");
  }, []);
  return null;
}
