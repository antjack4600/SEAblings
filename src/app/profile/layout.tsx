// src/app/profile/layout.tsx — thin metadata-only layout wrapper for the Profile route.
// It renders children unchanged: no shell, auth gate, or i18n logic of its own.
// The shared shell (AuthProvider + GlobalNav) comes from the root layout; the page
// itself gates editing behind Firebase auth. Public to everyone at the layout level,
// with localized copy and /api/profile wiring handled by profile/page.tsx.
import { SITE_NAME } from "@/lib/siteUrl";

export const metadata = {
  title: `${SITE_NAME} — Your Public Details`,
  description: "Edit your details on SEAblings Only — username, name, country, language, bio and other settings. Set it up once, it follows you across the site.",
  openGraph: {
    url: "/profile",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SEAblings Only — Your Details" }],
  },
  alternates: { canonical: "/profile" },
};

export default function ProfileLayout({ children }: LayoutProps<"/profile">) {
  // No layout chrome: the root layout already supplies nav/auth, so pass the page through.
  return children;
}
