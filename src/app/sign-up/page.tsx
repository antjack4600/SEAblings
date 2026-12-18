// src/app/sign-up/page.tsx — account creation for new members (public, no auth gate).
// Creates a Firebase account, sends a verification email, writes an initial profile via
// /api/profile, then signs the user out so they must verify before signing in at "/".
// Country/language choices seed the preferences the feed later uses; unlike most routes,
// the form strings here are English-only (no i18n store).
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
} from "firebase/auth";
import { getFirebaseAuth } from "@/firebase";
import { LANGUAGES } from "@/i18n/config";
import Footer from "@/components/Footer";
import ShaderBackground from "@/components/ShaderBackground";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9]{3,20}$/;

const COUNTRY_OPTIONS = [
  { code: "indonesia", label: "Indonesia 🇮🇩" },
  { code: "malaysia", label: "Malaysia 🇲🇾" },
  { code: "singapore", label: "Singapore 🇸🇬" },
  { code: "thailand", label: "Thailand 🇹🇭" },
  { code: "vietnam", label: "Vietnam 🇻🇳" },
  { code: "myanmar", label: "Myanmar 🇲🇲" },
  { code: "cambodia", label: "Cambodia 🇰🇭" },
  { code: "laos", label: "Laos 🇱🇦" },
  { code: "brunei", label: "Brunei 🇧🇳" },
  { code: "philippines", label: "Philippines 🇵🇭" },
  { code: "east_timor", label: "Timor-Leste 🇹🇱" },
];

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [country, setCountry] = useState("");
  const [language, setLanguage] = useState("en");
  const [ageOk, setAgeOk] = useState(false);
  const [termsOk, setTermsOk] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const emailNorm = email.trim().toLowerCase();
    if (!EMAIL_RE.test(emailNorm)) {
      setMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setMsg("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setMsg("Passwords do not match.");
      return;
    }
    if (!USERNAME_RE.test(username)) {
      setMsg("Username must be 3-20 characters, letters and numbers only.");
      return;
    }
    if (!country) {
      setMsg("Please select your country.");
      return;
    }
    if (!ageOk) {
      setMsg("You must be at least 13 years old to create an account.");
      return;
    }
    if (!termsOk) {
      setMsg("You must agree to the Terms of Use and Privacy Policy.");
      return;
    }
    setBusy(true);
    try {
      // Check username availability
      const existsRes = await fetch(`/api/profile/exists?username=${encodeURIComponent(username)}`);
      const existsData = await existsRes.json().catch(() => ({}));
      if (existsData?.exists) {
        setMsg("That username is already taken. Please choose another.");
        setBusy(false);
        return;
      }
      const auth = getFirebaseAuth();
      // Firebase owns the credential; the verification email is sent immediately after.
      const cred = await createUserWithEmailAndPassword(auth, emailNorm, password);
      try {
        await sendEmailVerification(cred.user);
      } catch (e) {
        // Still allow account; user can request resend later, but warn them.
        console.error("sendEmailVerification failed", e);
      }
      // Create profile (authenticated as the newly created user)
      const token = await cred.user.getIdToken();
      await fetch("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify({
          username: username.trim(),
          country,
          language,
        }),
      }).catch(() => {});
      // Force a fresh sign-in so the verification link is followed before using the feed.
      await signOut(auth);
      setMsg("Account created! Check your email (and spam) for a verification link, then sign in.");
    } catch (err: unknown) {
      const code = typeof err === "object" && err && "code" in err ? String((err as { code: string }).code) : "";
      if (code === "auth/email-already-in-use") {
        setMsg("This email is already in use. Try signing in instead.");
      } else if (code === "auth/weak-password") {
        setMsg("Password is too weak (at least 6 characters).");
      } else {
        setMsg("Something went wrong. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <ShaderBackground />
      <main className="relative z-10 min-h-full flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-4">
            <img src="/SEAb lings_Only_logo.svg" alt="" aria-hidden="true" width={84} height={84} className="logo-float mx-auto w-[84px] h-[84px] object-cover rounded-xl" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2 text-center">Create your account</h1>
          <p className="text-sm text-foreground/60 mb-6 text-center">Choose a username, set your country and language, then verify your email.</p>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-3">
          <label className="text-sm text-foreground/70">
            Email
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-md border border-border bg-card px-3 py-2 text-foreground mt-1" autoComplete="email" />
          </label>
          <label className="text-sm text-foreground/70">
            Password (min 6 characters)
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-md border border-border bg-card px-3 py-2 text-foreground mt-1" autoComplete="new-password" />
          </label>
          <label className="text-sm text-foreground/70">
            Confirm password
            <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full rounded-md border border-border bg-card px-3 py-2 text-foreground mt-1" autoComplete="new-password" />
          </label>
          <label className="text-sm text-foreground/70">
            Username (letters and numbers only, 3–20 chars)
            <input type="text" required value={username} onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))} className="w-full rounded-md border border-border bg-card px-3 py-2 text-foreground mt-1" autoComplete="username" />
          </label>
          <label className="text-sm text-foreground/70">
            Country
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-md border border-border bg-card px-3 py-2 text-foreground mt-1">
              <option value="">Select country…</option>
              {COUNTRY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="text-sm text-foreground/70">
            Preferred language
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full rounded-md border border-border bg-card px-3 py-2 text-foreground mt-1">
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
          </label>
          <label className="flex items-start gap-2 text-sm text-foreground/70">
            <input type="checkbox" checked={ageOk} onChange={(e) => setAgeOk(e.target.checked)} className="mt-1" required />
            <span>I am at least 13 years old.</span>
          </label>
          <label className="flex items-start gap-2 text-sm text-foreground/70">
            <input type="checkbox" checked={termsOk} onChange={(e) => setTermsOk(e.target.checked)} className="mt-1" required />
            <span>I agree to the <a href="/terms" className="text-gold underline">Terms of Use</a> and <a href="/privacy-policy" className="text-gold underline">Privacy Policy</a>.</span>
          </label>
          <button type="submit" disabled={busy} className="min-h-[44px] rounded-md bg-accent px-3 py-2 font-medium text-background hover:bg-accent/90 disabled:opacity-50">
            {busy ? "Creating…" : "Create account"}
          </button>
          {msg && <p className="text-sm text-gold" role="alert">{msg}</p>}
          <p className="text-sm text-foreground/60">
            Already have an account?{" "}
            <a href="/sign-in" className="text-gold underline hover:opacity-80">Sign in</a>
          </p>
        </form>
          <Footer />
        </div>
      </main>
    </>
  );
}
