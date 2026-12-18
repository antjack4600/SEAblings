// src/components/AuthForm.tsx — Firebase email/password sign-in form with an
// optional `title`. State is entirely local (email, password, sign-in/reset
// messages, and two busy flags); labels/messages come from t(lang) via
// useLanguageStore, while auth uses the shared getFirebaseAuth() (explicit local
// persistence, so a session survives reloads/restarts). Sign-up is a plain
// link, not a router navigation. Email is trimmed/lowercased and regex-checked
// locally. Non-obvious: unverified users are let in with a reminder rather than
// signed out, and password reset is a separate button inside the same form.
"use client";
import { useState } from "react";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { getFirebaseAuth } from "@/firebase";
import { t } from "@/i18n/t";
import { useLanguageStore } from "@/i18n/store";

const inputClass =
  "w-full rounded-md border border-border bg-card px-3 py-2 text-foreground placeholder:text-foreground/55";
// Intentionally permissive: catches empty/malformed input before calling Firebase.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Narrow an unknown thrown value to Firebase's error-code string when present.
function firebaseErrorCode(err: unknown): string | undefined {
  if (typeof err !== "object" || err === null || !("code" in err)) return undefined;
  const code = (err as { code?: unknown }).code;
  return typeof code === "string" ? code : undefined;
}

export default function AuthForm({ title }: { title?: string }) {
  const { lang } = useLanguageStore();
  const m = t(lang);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [resetMsg, setResetMsg] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSignIn(e: React.FormEvent) {
    e.preventDefault();
    const emailNorm = email.trim().toLowerCase();
    if (!EMAIL_RE.test(emailNorm)) {
      setMsg(m.validEmailMsg);
      return;
    }
    setBusy(true);
    setMsg("");
    const auth = getFirebaseAuth();
    try {
      const cred = await signInWithEmailAndPassword(auth, emailNorm, password);
      // Let them in with a reminder; signing out here would strand the user.
      if (!cred.user.emailVerified) {
        setMsg("Signed in, but your email is not verified yet. Please check your inbox (and spam) for the verification link.");
        // Allow them in for now (don't sign out) — or sign out? Better to let them in but remind.
        setBusy(false);
        return;
      }
      setMsg(m.signedInMsg);
    } catch {
      setMsg(m.errorMsg);
    } finally {
      setBusy(false);
    }
  }



  async function onForgot(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    const emailNorm = email.trim().toLowerCase();
    if (!EMAIL_RE.test(emailNorm)) {
      setResetMsg(m.validEmailMsg);
      return;
    }
    setResetBusy(true);
    try {
      const auth = getFirebaseAuth();
      await sendPasswordResetEmail(auth, emailNorm);
      setResetMsg(m.resetSentMsg);
    } catch {
      setResetMsg(m.errorMsg);
    } finally {
      setResetBusy(false);
    }
  }

  // noValidate hands validation to the regex above; aria-live announces results.
  return (
    <form noValidate onSubmit={onSignIn} method="post" className="flex flex-col gap-3 w-full">
      {title ? <h2 className="text-lg font-semibold text-foreground">{title}</h2> : null}
      <label className="text-sm text-foreground/70">
        {m.email}
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
      </label>
      <label className="text-sm text-foreground/70">
        {m.password}
        <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
      </label>
      <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
        <button type="submit" disabled={busy} className="min-h-[44px] flex-1 rounded-md bg-accent px-3 py-2 font-medium text-background hover:bg-accent/90 disabled:opacity-50">
          {busy ? "…" : "Sign in"}
        </button>
        <a href="/sign-up" className="min-h-[44px] flex-1 rounded-md border border-accent px-3 py-2 font-medium text-accent hover:bg-accent/10 disabled:opacity-50 text-center flex items-center justify-center">
          Sign up
        </a>
      </div>
      <button type="button" onClick={onForgot} disabled={resetBusy} className="self-start text-xs text-gold underline hover:opacity-80 disabled:opacity-50">
        {m.forgotPasswordLabel}
      </button>
      <div aria-live="polite" aria-atomic="true">
        {msg && (
          <p role="alert" className="text-sm text-gold">
            {msg}
          </p>
        )}
        {resetMsg && (
          <p role="alert" className="text-sm text-gold">
            {resetMsg}
          </p>
        )}
      </div>
    </form>
  );
}
