// src/app/terms/layout.tsx — thin metadata-only layout wrapper for the Terms of Use route.
// It renders children unchanged: no shell, auth gate, or i18n logic of its own.
// The shared shell (AuthProvider + GlobalNav) comes from the root layout, so the terms
// are public to everyone, signed in or not. Metadata/canonical/OG tags live here; the
// localized legal document is rendered by terms/page.tsx.
import { SITE_NAME } from "@/lib/siteUrl";

export const metadata = {
  title: `${SITE_NAME} — Terms of Use`,
  description:
    "Terms of use for SEAblings Only, including a disclaimer about ASEAN country names and flags.",
  openGraph: {
    url: "/terms",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SEAblings Only — Terms of Use" }],
  },
  alternates: { canonical: "/terms" },
};

export default function TermsLayout({ children }: LayoutProps<"/terms">) {
  // No layout chrome: the root layout already supplies nav/auth, so pass the page through.
  return children;
}
