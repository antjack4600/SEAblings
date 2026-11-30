// src/app/privacy-policy/layout.tsx — thin metadata-only layout wrapper for the privacy policy.
// It renders children unchanged: no shell, auth gate, or i18n logic of its own.
// The shared shell (AuthProvider + GlobalNav) comes from the root layout, so the policy
// is public to everyone, signed in or not. Metadata here uses absolute SITE_URL values;
// the localized document itself is rendered by privacy-policy/page.tsx.
import { SITE_NAME, SITE_URL } from "@/lib/siteUrl";

export const metadata = {
  title: `${SITE_NAME} — Privacy policy`,
  description: "What SEAblings Only collects and how it protects you.",
  openGraph: {
    url: `${SITE_URL}/privacy-policy`,
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: "SEAblings Only — Privacy policy" }],
  },
  alternates: { canonical: `${SITE_URL}/privacy-policy` },
};

export default function PrivacyPolicyLayout({ children }: LayoutProps<"/privacy-policy">) {
  // No layout chrome: the root layout already supplies nav/auth, so pass the page through.
  return children;
}