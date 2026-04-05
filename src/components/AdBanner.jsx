// AdBanner — tasteful bottom banner only. No interstitials, no pop-ups.
// Production: integrate @capacitor-community/admob
// Replace ad unit ID: ca-app-pub-XXXXXXXX/XXXXXXXX

export default function AdBanner({ isPremium, onUpgrade }) {
  if (isPremium) return null;

  return (
    <div className="ad-banner">
      <span className="ad-tag">Ad</span>
      <span className="ad-text">Build better habits every day.</span>
      <button className="ad-remove" onClick={onUpgrade}>
        Remove ✨
      </button>
    </div>
  );
}
