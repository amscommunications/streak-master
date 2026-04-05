import { useRef } from "react";
import { X, Share2 } from "lucide-react";
import { getHabits, getCompletions, dateKey } from "../utils/storage.js";
import { getStreak, getCompletionRate } from "../utils/streakUtils.js";

function getTodayDoneCount(habits) {
  const today = dateKey();
  const completions = getCompletions();
  const done = completions[today] || [];
  return habits.filter((h) => done.some((c) => c.habitId === h.id)).length;
}

export default function ShareModal({ onClose }) {
  const cardRef = useRef(null);
  const habits = getHabits();
  const doneCount = getTodayDoneCount(habits);
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const topHabits = habits
    .map((h) => ({ ...h, streak: getStreak(h), rate: getCompletionRate(h, 30) }))
    .sort((a, b) => b.streak - a.streak)
    .slice(0, 4);

  async function handleShare() {
    const text = `🔥 Day ${doneCount}/${habits.length} habits done on ${today}!\n\nMy top streaks:\n${topHabits.map((h) => `${h.icon} ${h.name} — ${h.streak} day streak`).join("\n")}\n\nBuilding habits with StreakMaster 📱`;

    if (navigator.share) {
      await navigator.share({ title: "My StreakMaster Progress", text });
    } else {
      await navigator.clipboard.writeText(text);
      alert("Progress copied to clipboard!");
    }
  }

  const progress = habits.length > 0 ? Math.round((doneCount / habits.length) * 100) : 0;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Share Progress</h2>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Shareable card preview */}
        <div className="share-card" ref={cardRef}>
          <div className="share-card__header">
            <span className="share-app-name">StreakMaster</span>
            <span className="share-date">{today}</span>
          </div>

          <div className="share-progress-ring">
            <svg viewBox="0 0 80 80" width="80" height="80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="#E2E8F0" strokeWidth="8" />
              <circle
                cx="40" cy="40" r="34" fill="none"
                stroke="#6366F1" strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 40 40)"
              />
            </svg>
            <div className="share-ring-label">
              <strong>{progress}%</strong>
              <span>{doneCount}/{habits.length}</span>
            </div>
          </div>

          <p className="share-done-text">
            {doneCount === habits.length && habits.length > 0
              ? "🎉 All habits crushed!"
              : `${doneCount} of ${habits.length} done today`}
          </p>

          {topHabits.length > 0 && (
            <div className="share-streaks">
              {topHabits.map((h) => (
                <div key={h.id} className="share-streak-row">
                  <span>{h.icon} {h.name}</span>
                  <span style={{ color: h.color, fontWeight: 700 }}>🔥 {h.streak}</span>
                </div>
              ))}
            </div>
          )}

          <p className="share-watermark">Built with StreakMaster</p>
        </div>

        <button className="btn-primary" onClick={handleShare}>
          <Share2 size={16} />
          Share My Progress
        </button>
      </div>
    </div>
  );
}
