// src/components/OfflineNotice.tsx — honest offline state hint for web and desktop.
// The local server + SQLite keep reading, posting and voting working without a
// connection; Firebase's persisted session keeps an existing sign-in alive.
// A first sign-in and YouTube/Vimeo playback still need the internet. This
// component only watches online/offline events and never touches auth or data.
"use client";

import { useEffect, useState } from "react";

export default function OfflineNotice() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <div
      role="status"
      className="w-full px-4 py-2 text-center text-xs"
      style={{ background: "rgba(242,184,75,0.16)", color: "var(--gold-bright)", borderBottom: "1px solid var(--gold-dim)" }}
    >
      Offline — reading, posting and voting still work. First-time sign-in and online videos need a connection.
    </div>
  );
}
