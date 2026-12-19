// src/app/layout.tsx — SEAblings Only root layout (metadata base for the site).
// Renders the shared HTML shell for every route: AuthProvider (Firebase auth state),
// GlobalNav, and the global stylesheet. All routes are public here; per-page auth gates
// (notably /feed) live in the page components, not in this layout. Sets site-wide
// metadata (canonical/OG/Twitter via metadataBase) and the mobile-keyboard viewport rule.
import type { Metadata, Viewport } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/siteUrl";
import "./globals.css";
import { AuthProvider } from "@/app/providers/AuthProvider";
import GlobalNav from "@/components/GlobalNav";
import OfflineNotice from "@/components/OfflineNotice";
import LanguageColorButtons from "@/components/LanguageColorButtons";
import ConsentBanner from "@/components/ConsentBanner";

// Note: Google Fonts (next/font/google) is unreachable in this environment —
// replaced the Geist fonts with system fonts (v1). Re-add with next/font/local later.
const DESCRIPTION =
  "A community news feed of ASEAN — news from your country and the region in 17 languages, free to join. Politics and social issues from around the region.";

// SITE_URL is set at build time: :3100 for the prod build, :3101 for dev.
// Child layouts use relative paths, which Next resolves against metadataBase.
export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  title: "SEAblings Only — ASEAN News Feed",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: DESCRIPTION,
    url: "/",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SEAblings Only — ASEAN News Feed",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
};

// Let the virtual keyboard resize the layout viewport so short-screen sign-in
// controls are not covered on Android/Chrome (iOS is handled in page.tsx).
export const viewport: Viewport = {
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // children is the active route's segment (page plus any nested layout), wrapped in the auth shell.
  return (
    <html lang="en" className="h-full antialiased dark" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[3000] focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-background">Skip to content</a>
          <OfflineNotice />
          <GlobalNav />
          <LanguageColorButtons />
          <div id="main-content" className="flex-1 flex flex-col min-h-0">{children}</div>
          <ConsentBanner />
        </AuthProvider>
      </body>
    </html>
  );
}
