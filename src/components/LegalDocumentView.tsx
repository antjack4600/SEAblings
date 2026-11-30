// src/components/LegalDocumentView.tsx — shared renderer for authored legal documents.
// Props: `doc` (a LegalDocument from the i18n legal catalog) supplies the title,
// intro, ordered sections and an optional disclaimer. No state and no fetching:
// both the Terms and Privacy pages pass in their already-localized document.
// Non-obvious: the disclaimer is an optional <aside> tagged data-legal-disclaimer
// so it can be styled/tested separately, and the shared Footer is rendered inside
// the width cap so every one of the 17 languages gets an identical page layout.
import type { LegalDocument } from "@/i18n/legal";
import Footer from "@/components/Footer";

export default function LegalDocumentView({ doc }: { doc: LegalDocument }) {
  return (
    <main className="min-h-full px-4 py-12">
      <div className="mx-auto max-w-2xl space-y-5">
        <h1 className="text-3xl font-bold text-foreground">{doc.title}</h1>
        <p className="text-sm leading-relaxed text-foreground/70">{doc.intro}</p>
        {/* Sections arrive pre-ordered and pre-localized in the catalog; render as authored. */}
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-bold text-foreground/80">{section.heading}</h2>
            <p className="mt-1 text-sm leading-relaxed text-foreground/70">{section.body}</p>
          </section>
        ))}
        {/* Privacy documents omit this; only Terms carry the ASEAN-flags disclaimer. */}
        {doc.disclaimer && (
          <aside
            data-legal-disclaimer
            className="rounded-lg border border-gold/30 bg-gold/5 p-4 text-sm leading-relaxed text-foreground/70"
          >
            {doc.disclaimer}
          </aside>
        )}
        <Footer />
      </div>
    </main>
  );
}
