// src/app/verified/page.tsx — post-signup confirmation screen (public, no auth gate).
// Shown after the verification link emailed by sign-up/page.tsx is followed: it tells
// the user verification succeeded and links back to "/" to sign in (AuthForm on the
// landing page). It does not verify anything itself — Firebase handles that. Rendered
// inside the root layout shell; a local Footer is included (there is no verified layout).
"use client";
import Link from "next/link";
import Footer from "@/components/Footer";

export default function VerifiedPage() {
  return (
    <main className="min-h-full flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md text-center">
        <img src="/SEAb lings_Only_logo.svg" alt="" aria-hidden="true" width={84} height={84} className="mx-auto mb-4 w-[84px] h-[84px] object-cover rounded-xl" />
        <h1 className="text-2xl font-bold text-foreground mb-3">Success, You have been verified</h1>
        <p className="text-foreground/70 mb-6">Your email has been verified. You can now sign in to SEAblings Only.</p>
        {/* Landing page hosts AuthForm; signed-in users get the "Open Feed" shortcut there. */}
        <Link href="/" className="inline-block rounded-md bg-accent px-6 py-3 font-medium text-background hover:bg-accent/90">
          Go to SEAblings Only
        </Link>
        <div className="mt-8">
          <Footer />
        </div>
      </div>
    </main>
  );
}
