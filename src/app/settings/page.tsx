// src/app/settings/page.tsx — Settings: dark mode, language, change password, delete account.
// Account controls are for signed-in members: the password/delete block is gated on useAuth().
// Password change reauthenticates with the current password. Deletion calls the server
// (verified token) to remove DB data, then deletes the Firebase auth user.
"use client";
import { useState } from "react";
import { deleteUser, EmailAuthProvider, reauthenticateWithCredential, signOut, updatePassword } from "firebase/auth";
import { getFirebaseAuth } from "@/firebase";
import { useMode } from "@/hooks/useMode";
import { t } from "@/i18n/t";
import { useLanguageStore } from "@/i18n/store";
import { useAuth } from "@/app/providers/AuthProvider";
import Footer from "@/components/Footer";

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-foreground";

export default function SettingsPage() {
  const { mode, toggleMode } = useMode();
  const { lang } = useLanguageStore();
  const { user } = useAuth();
  const m = t(lang);
  const [cur, setCur] = useState("");
  const [np, setNp] = useState("");
  const [nc, setNc] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [delMsg, setDelMsg] = useState("");
  const [delBusy, setDelBusy] = useState(false);

  async function changePassword() {
    // Reauthenticate with the current password before changing it.
    setPwMsg("");
    if (!cur) {
      setPwMsg(m.errorMsg);
      return;
    }
    if (np.length < 6) {
      setPwMsg(m.passwordTooShortMsg);
      return;
    }
    if (np !== nc) {
      setPwMsg(m.passConflictMsg);
      return;
    }
    setPwBusy(true);
    try {
      const auth = getFirebaseAuth();
      const current = auth.currentUser;
      if (!current || !current.email) throw new Error("no-user");
      const cred = EmailAuthProvider.credential(current.email, cur);
      await reauthenticateWithCredential(current, cred);
      await updatePassword(current, np);
      setPwMsg(m.passwordSavedMsg);
      setCur("");
      setNp("");
      setNc("");
    } catch {
      setPwMsg(m.errorMsg);
    } finally {
      setPwBusy(false);
    }
  }

  async function signOutAccount() {
    try {
      await signOut(getFirebaseAuth());
    } finally {
      window.location.replace("/");
    }
  }

  async function deleteAccount() {
    // Confirm, then delete server-side data (verified token), then delete the Firebase user.
    if (!window.confirm(m.deleteAccountConfirmMsg)) return;
    setDelBusy(true);
    setDelMsg("");
    try {
      const auth = getFirebaseAuth();
      const current = auth.currentUser;
      if (!current) throw new Error("no-user");
      const token = await current.getIdToken();
      const res = await fetch(`/api/accounts/${encodeURIComponent(current.uid)}`, {
        method: "DELETE",
        headers: { authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setDelMsg(m.errorMsg);
        setDelBusy(false);
        return;
      }
      await deleteUser(current);
      window.location.href = "/sign-in";
    } catch {
      setDelBusy(false);
      setDelMsg(m.errorMsg);
    }
  }

  return (
    <main className="min-h-full px-4 py-12">
      <div className="mx-auto max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/SEAb lings_Only_logo.svg" alt="" aria-hidden="true" width={32} height={32} className="w-8 h-8 object-cover rounded-md" />
            <h1 className="text-2xl font-bold text-foreground">{m.settingsTitle}</h1>
          </div>
        </div>
        <p className="text-sm text-foreground/60">{m.settingsDesc}</p>
        <p className="mt-6 text-sm leading-relaxed text-foreground/60">
          Choose your language with the top-right language button (or the switcher above); it applies across the site. Use the top-right color button to switch between dark and light appearance.
        </p>
        <div className="mt-6 flex items-center justify-between gap-3">
          <p className="text-sm text-foreground/70">
            {m.darkModeLabel}: <span className="text-foreground">{mode === "light" ? "Light" : "Dark"}</span>
          </p>
          <button
            type="button"
            onClick={toggleMode}
            className="rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/10"
          >
            {mode === "light" ? "Switch to dark" : "Switch to light"}
          </button>
        </div>
        {user && (
          <div className="space-y-4">
            <p className="mt-6 text-sm leading-relaxed text-foreground/60">
              Account and password — your password protects your account. Changing it is a good
              idea if you suspect anything unusual. You can delete your account at any time;
              deleting it removes your profile, comments and suggestions from SEAblings Only.
            </p>
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground/80">{m.changePasswordHeader}</p>
              <input
                type="password"
                placeholder={m.currentPasswordLabel}
                value={cur}
                onChange={(e) => setCur(e.target.value)}
                autoComplete="current-password"
                className={inputClass}
              />
              <input
                type="password"
                placeholder={m.newPasswordLabel}
                value={np}
                onChange={(e) => setNp(e.target.value)}
                autoComplete="new-password"
                className={inputClass}
              />
              <input
                type="password"
                placeholder={m.confirmNewPasswordLabel}
                value={nc}
                onChange={(e) => setNc(e.target.value)}
                autoComplete="new-password"
                className={inputClass}
              />
              <button
                type="button"
                disabled={pwBusy}
                onClick={changePassword}
                className="rounded-md bg-accent px-3 py-2 font-medium text-background hover:bg-accent/90 disabled:opacity-50"
              >
                {pwBusy ? "…" : m.changePasswordHeader}
              </button>
              {pwMsg && <p className="text-xs text-gold">{pwMsg}</p>}
            </div>
            <div className="space-y-2">
              <p className="mt-6 text-sm leading-relaxed text-foreground/60">
                Deleting your account cannot be undone. Once you confirm, your account and all of
                its community data are gone. You can always sign up again with the same email if
                you come back — but the profile and community history start from scratch.
              </p>
              <p className="text-sm font-medium text-foreground/80">{m.deleteAccountHeader}</p>
              <button
                type="button"
                disabled={delBusy}
                onClick={deleteAccount}
                className="w-full rounded-md border-2 border-gold/50 bg-transparent px-3 py-2 font-medium text-gold hover:bg-gold/10 disabled:opacity-50"
              >
                {m.deleteAccountHeader}
              </button>
              {delMsg && <p className="text-xs text-gold">{delMsg}</p>}
            </div>
            <div className="space-y-2">
              <a href="/api/account/export" onClick={async (e)=>{e.preventDefault(); try{const t=await (await import('@/firebase')).getFirebaseAuth().currentUser?.getIdToken(); if(!t) return; const r=await fetch('/api/account/export',{headers:{authorization:`Bearer ${t}`}}); const blob=await r.blob(); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='seablings-my-data.json'; a.click(); URL.revokeObjectURL(url);}catch{}}} className="block w-full rounded-md border border-border px-3 py-2 text-center font-medium text-foreground/80 hover:bg-card">Download my data</a>
              <button
                type="button"
                onClick={signOutAccount}
                className="w-full rounded-md border border-border px-3 py-2 font-medium text-foreground/80 hover:bg-card"
              >
                Sign out
              </button>
            </div>
          </div>
        )}
        <p className="mt-6 text-xs text-foreground/55">
          Edit your profile (country, language, bio) on the Profile page.
        </p>
        <Footer />
      </div>
    </main>
  );
}
