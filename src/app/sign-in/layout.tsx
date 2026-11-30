// src/app/sign-in/layout.tsx — thin metadata-only layout wrapper for the legacy /sign-in route.
// It renders children unchanged: no shell, auth gate, or i18n logic of its own.
// The shared shell (AuthProvider + GlobalNav) comes from the root layout. The route is
// public and only exists to redirect old links to "/" via sign-in/page.tsx; metadata
// such as title/canonical/OG is the only real work this layout performs.
import { SITE_NAME } from "@/lib/siteUrl";

export const metadata = {
  title: `${SITE_NAME} — Sign in or Create Account`,
  description: "Join the community news feed of ASEAN. Sign in or create an account — free, email-only, with a click-to-verify link to confirm your account.",
  openGraph: {
    url: "/sign-in",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SEAblings Only — Sign in" }],
  },
  alternates: { canonical: "/sign-in" },
};

export default function SignInLayout({ children }: LayoutProps<"/sign-in">) {
  // No layout chrome: the root layout already supplies nav/auth, so pass the page through.
  return children;
}
