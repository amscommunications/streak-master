import { useState } from "react";
import { X, Crown, RotateCcw } from "lucide-react";
import { setPremium } from "../utils/storage.js";
import { purchaseProduct, restorePurchases, PRODUCTS } from "../utils/billing.js";

const FEATURES = [
  { icon: "🚫", text: "No ads — completely clean experience" },
  { icon: "🤖", text: "AI Coach — personalized weekly insights" },
  { icon: "😊", text: "Mood & energy daily check-in" },
  { icon: "📊", text: "90-day heatmap & full analytics" },
  { icon: "📈", text: "Habit Impact — see what moves your mood" },
  { icon: "🏆", text: "Legacy Mode — your all-time stats" },
  { icon: "🔄", text: "Flexible schedules — 3×/week, weekdays, custom" },
  { icon: "🛡️", text: "Streak Shields + Grace days" },
  { icon: "📝", text: "Notes on completions — journal your journey" },
  { icon: "📅", text: "Retroactive editing — log forgotten days" },
  { icon: "⚡", text: "Habit Autopilot detection (66-day badge)" },
  { icon: "⌚", text: "Smartwatch vibration alerts" },
  { icon: "🔔", text: "Custom reminder times per habit" },
  { icon: "📤", text: "Share progress card" },
  { icon: "💾", text: "Export data as CSV" },
];

export default function PremiumModal({ onClose, onUpgrade }) {
  const [selected, setSelected] = useState("lifetime");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleUpgrade() {
    setLoading(true);
    setError("");

    const productId = selected === "lifetime" ? PRODUCTS.LIFETIME : PRODUCTS.MONTHLY;
    const result = await purchaseProduct(productId);

    if (result.ok) {
      // Purchase flow handed off to Play Store — billing.js handles the rest
      setLoading(false);
    } else if (result.error === "Play Store not available in browser") {
      // Dev/browser fallback — unlock directly for testing
      setPremium(true);
      onUpgrade();
      onClose();
    } else {
      setError(result.error || "Purchase failed. Please try again.");
      setLoading(false);
    }
  }

  async function handleRestore() {
    setLoading(true);
    await restorePurchases(() => {
      onUpgrade();
      onClose();
    });
    setLoading(false);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--premium" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header" style={{ position: "sticky", top: 0, background: "var(--surface)", zIndex: 1, paddingBottom: 4 }}>
          <span />
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="premium-hero">
          <div className="crown-ring">
            <Crown size={32} color="#F59E0B" />
          </div>
          <h1>StreakMaster <span className="text-gold">Premium</span></h1>
          <p className="premium-tagline">One purchase. Everything unlocked. Forever.</p>
        </div>

        <ul className="premium-features">
          {FEATURES.map((f) => (
            <li key={f.text}>
              <span className="feature-icon">{f.icon}</span>
              <span>{f.text}</span>
            </li>
          ))}
        </ul>

        <div className="pricing-row">
          <button
            className={`price-card ${selected === "lifetime" ? "price-card--selected" : ""}`}
            onClick={() => setSelected("lifetime")}
          >
            <span className="price-badge">BEST VALUE</span>
            <strong className="price-amount">$4.99</strong>
            <span className="price-period">one-time</span>
            <span className="price-note">Pay once, yours forever</span>
          </button>
          <button
            className={`price-card ${selected === "monthly" ? "price-card--selected" : ""}`}
            onClick={() => setSelected("monthly")}
          >
            <strong className="price-amount">$1.99</strong>
            <span className="price-period">/ month</span>
            <span className="price-note">7-day free trial</span>
          </button>
        </div>

        {error && (
          <div className="billing-error">{error}</div>
        )}

        <button className="btn-gold" onClick={handleUpgrade} disabled={loading}>
          {loading ? "Processing..." : selected === "lifetime" ? "Get Premium — $4.99" : "Start 7-Day Free Trial"}
        </button>

        <button className="btn-restore" onClick={handleRestore} disabled={loading}>
          <RotateCcw size={13} />
          Restore previous purchase
        </button>

        <p className="premium-note">
          {selected === "lifetime"
            ? "One-time payment via Google Play. No subscriptions."
            : "Free for 7 days, then $1.99/month. Cancel anytime in Play Store."}
        </p>
      </div>
    </div>
  );
}
