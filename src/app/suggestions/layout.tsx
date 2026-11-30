// src/app/suggestions/layout.tsx — thin metadata-only layout wrapper for the Suggestions route.
// It renders children unchanged: no shell, auth gate, or i18n logic of its own.
// The shared shell (AuthProvider + GlobalNav) comes from the root layout, so suggestions
// are open to everyone, signed in or not. Metadata/canonical/OG tags live here; the form
// and its i18n switcher are handled by suggestions/page.tsx.
import { SITE_NAME } from "@/lib/siteUrl";

export const metadata = {
  title: `${SITE_NAME} — Submit Suggestions`,
  description: "Suggest a topic, video, or event for SEAblings Only — Anthony reviews every suggestion, and will come back to you when he has an answer.",
  openGraph: {
    url: "/suggestions",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SEAblings Only — Suggestions" }],
  },
  alternates: { canonical: "/suggestions" },
};

export default function SuggestionsLayout({ children }: LayoutProps<"/suggestions">) {
  // No layout chrome: the root layout already supplies nav/auth, so pass the page through.
  return children;
}
