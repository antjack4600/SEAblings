// src/app/contact/layout.tsx — thin metadata-only layout wrapper for the Contact route.
// It renders children unchanged: no shell, auth gate, or i18n logic of its own.
// The shared shell (AuthProvider + GlobalNav) comes from the root layout, so this
// route is public to everyone, signed in or not. Metadata/canonical/OG tags live here;
// localized copy and contact details are handled by contact/page.tsx.
import { SITE_NAME } from "@/lib/siteUrl";
import Footer from "@/components/Footer";

export const metadata = {
  title: `${SITE_NAME} — Contact Us`,
  description:
    "How to contact SEAblings Only — the community news feed of ASEAN: questions, suggestions and feedback to Anthony.",
  openGraph: {
    url: "/contact",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "SEAblings Only — Contact Us" }],
  },
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: LayoutProps<"/contact">) {
  // No layout chrome: the root layout already supplies nav/auth, so pass the page through.
  return children;
}
