"use client";
import { useEffect, useState } from "react";

type Consent = { necessary: true; media: boolean; decided: boolean };
const KEY = "sea_blings_consent";

function readConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Consent>;
    if (typeof v.decided === "boolean") return { necessary: true, media: !!v.media, decided: v.decided };
  } catch {}
  return null;
}

export function getMediaConsent(): boolean {
  return readConsent()?.media === true;
}

export default function ConsentBanner() {
  const [consent, setConsent] = useState<Consent | null>({ necessary: true, media: false, decided: true });
  const [customize, setCustomize] = useState(false);
  const [media, setMedia] = useState(false);

  useEffect(() => {
    const c = readConsent();
    setConsent(c);
    setMedia(c?.media ?? false);
  }, []);

  function save(next: Consent) {
    localStorage.setItem(KEY, JSON.stringify(next));
    setConsent(next);
    window.dispatchEvent(new Event("sea-consent-change"));
  }

  if (consent?.decided) return null;

  return (
    <div role="dialog" aria-label="Cookie and media preferences" className="fixed inset-x-0 bottom-0 z-[2000] border-t border-border bg-card/95 backdrop-blur p-4 text-sm text-foreground shadow-lg">
      <div className="mx-auto max-w-3xl space-y-3">
        <p className="font-medium">Cookies & media</p>
        <p className="text-foreground/70">
          We use essential storage for sign-in (Firebase). We do not run advertising or analytics pixels. Embedded videos (YouTube/Vimeo) are third-party media and may set cookies — they load only if you allow them. See our <a className="text-gold underline" href="/privacy-policy">Privacy Policy</a>.
        </p>
        {customize && (
          <label className="flex items-center gap-2 text-foreground/80">
            <input type="checkbox" checked={media} onChange={(e) => setMedia(e.target.checked)} />
            Allow third-party video embeds (YouTube/Vimeo)
          </label>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-md bg-accent px-3 py-2 font-medium text-background" onClick={() => save({ necessary: true, media: true, decided: true })}>Accept</button>
          <button type="button" className="rounded-md border border-border px-3 py-2 font-medium" onClick={() => save({ necessary: true, media: false, decided: true })}>Reject non-essential</button>
          <button type="button" className="rounded-md border border-border px-3 py-2 font-medium" onClick={() => { if (customize) save({ necessary: true, media, decided: true }); else setCustomize(true); }}>{customize ? "Save choices" : "Customize"}</button>
        </div>
      </div>
    </div>
  );
}
