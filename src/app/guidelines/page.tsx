export const metadata = { title: "Community Guidelines" };
export default function GuidelinesPage() {
  return (
    <main className="min-h-full px-4 py-12">
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-3xl font-bold text-foreground">Community Guidelines</h1>
        <p className="text-foreground/75">SEAblings Only is a community news feed for ASEAN. Be respectful and lawful.</p>
        <ul className="list-disc pl-5 space-y-2 text-foreground/75">
          <li>No hate, harassment, threats, or doxxing.</li>
          <li>No misleading information or impersonation.</li>
          <li>No illegal content or spam.</li>
          <li>Respect copyright; share sources/links when possible.</li>
          <li>Use the Report button to flag harmful content. Admins may remove content or accounts.</li>
        </ul>
        <p className="text-foreground/75">You must be 13+ to use an account. See <a className="text-gold underline" href="/terms">Terms</a> and <a className="text-gold underline" href="/privacy-policy">Privacy Policy</a>.</p>
      </div>
    </main>
  );
}
