// src/app/settings/layout.tsx — thin metadata-only layout wrapper for the Settings route.
// It renders children unchanged: no shell, auth gate, or i18n logic of its own.
// The shared shell (AuthProvider + GlobalNav) comes from the root layout. Public at the
// layout level; the page gates account actions on auth and localizes copy via the i18n store.
import { SITE_NAME } from "@/lib/siteUrl";

export const metadata = {
  title: `${SITE_NAME} — Settings: Display, Password, Account`,
  description: "Settings for SEAblings Only — choose your language and dark mode, and manage your password and account on the community news feed of ASEAN.",
  openGraph: {
    url: "/settings",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SEAblings Only — Settings" }],
  },
  alternates: { canonical: "/settings" },
};

export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  // No layout chrome: the root layout already supplies nav/auth, so pass the page through.
  return children;
}
