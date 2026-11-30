// src/app/about/layout.tsx — thin metadata-only layout wrapper for the About route.
// It renders children unchanged: no shell, auth gate, or i18n logic of its own.
// The shared shell (AuthProvider + GlobalNav) comes from the root layout, so this
// route is public to everyone, signed in or not. Metadata/canonical/OG tags live here;
// localized copy and any auth/feed wiring are handled by about/page.tsx.
import { SITE_NAME } from "@/lib/siteUrl";
import Footer from "@/components/Footer";

export const metadata = {
  title: `${SITE_NAME} — About the Community News Feed`,
  description:
    "About SEAblings Only — the community news feed of ASEAN: read the stories of your country and the region, in 17 languages, free to join and read.",
  openGraph: {
    url: "/about",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SEAblings Only — About the Community News Feed" }],
  },
  alternates: { canonical: "/about" },
};

export default function AboutLayout({ children }: LayoutProps<"/about">) {
  // No layout chrome: the root layout already supplies nav/auth, so pass the page through.
  return children;
}
