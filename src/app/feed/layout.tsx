// src/app/feed/layout.tsx — thin metadata-only layout wrapper for the Community Feed route.
// It renders children unchanged: no shell, auth gate, or i18n logic of its own.
// The shared shell (AuthProvider + GlobalNav) comes from the root layout; the actual
// sign-in gate, language handling and post loading all live in feed/page.tsx.
// Public to everyone at the layout level — the page decides who sees the feed UI.
import { SITE_NAME } from "@/lib/siteUrl";

export const metadata = {
  title: `${SITE_NAME} — Community Feed`,
  description: "The community news feed of ASEAN — read stories from Indonesia, Malaysia, Thailand, Vietnam, Myanmar, Laos, Cambodia and the Philippines. Free to join.",
  openGraph: {
    url: "/feed",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SEAblings Only — Community Feed" }],
  },
  alternates: { canonical: "/feed" },
};

export default function FeedLayout({ children }: LayoutProps<"/feed">) {
  // No layout chrome: the root layout already supplies nav/auth, so pass the page through.
  return children;
}
