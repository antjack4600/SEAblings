// src/components/AppStoreBadges.tsx — two static download badges (App Store and
// Google Play) in a small flex row. No props, no state, no auth/feed/i18n wiring;
// both images are local /public assets with explicit intrinsic sizes. The badges
// are the only labels, so each alt names its store. h-9 with w-auto preserves the
// 4:1 badge aspect ratio and fixes row height to avoid layout shift on load.
export default function AppStoreBadges() {
  // Alt text is the only label for each store badge.
  return (
    <div className="flex items-center gap-4">
      <img src="/badge_app_store.png" alt="App Store" width={144} height={36} className="h-9 w-auto" />
      <img src="/badge_google_play.png" alt="Google Play" width={144} height={36} className="h-9 w-auto" />
    </div>
  );
}
