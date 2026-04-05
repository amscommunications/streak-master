import { useState } from "react";
import { X, Flame, TrendingUp, Calendar, BarChart2, History } from "lucide-react";
import { getStreak, getLongestStreak, getCompletionRate, getTotalCompletions, getHeatmapData, getBestDayOfWeek } from "../utils/streakUtils.js";
import RetroModal from "./RetroModal.jsx";

const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Heatmap({ data, color }) {
  // Group into rows of 7 (weeks)
  const weeks = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  return (
    <div className="heatmap">
      {weeks.map((week, wi) => (
        <div key={wi} className="heatmap-week">
          {week.map((d) => (
            <div
              key={d.date}
              className="heatmap-cell"
              style={{ background: d.completed ? color : "#E2E8F0" }}
              title={`${d.date}${d.note ? ` — "${d.note}"` : ""}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function StatsModal({ habit, isPremium, onClose, onUpdate }) {
  const [showRetro, setShowRetro] = useState(false);
  const streak = getStreak(habit, isPremium);
  const longest = getLongestStreak(habit);
  const rate30 = getCompletionRate(habit, 30);
  const total = getTotalCompletions(habit.id);
  const heatmap = getHeatmapData(habit.id, 91); // 13 weeks
  const bestDay = getBestDayOfWeek(habit.id);

  if (showRetro) {
    return <RetroModal habit={habit} onClose={() => { setShowRetro(false); onUpdate(); }} onUpdate={onUpdate} />;
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--stats" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 26 }}>{habit.icon}</span>
            <div>
              <h2>{habit.name}</h2>
              <span className="category-tag" style={{ background: `${habit.color}20`, color: habit.color }}>
                {habit.category}
              </span>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Key stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <Flame size={20} color={habit.color} />
            <span className="stat-value" style={{ color: habit.color }}>{streak}</span>
            <span className="stat-label">Current Streak</span>
          </div>
          <div className="stat-card">
            <TrendingUp size={20} color={habit.color} />
            <span className="stat-value" style={{ color: habit.color }}>{longest}</span>
            <span className="stat-label">Best Streak</span>
          </div>
          <div className="stat-card">
            <Calendar size={20} color={habit.color} />
            <span className="stat-value" style={{ color: habit.color }}>{rate30}%</span>
            <span className="stat-label">30-Day Rate</span>
          </div>
          <div className="stat-card">
            <BarChart2 size={20} color={habit.color} />
            <span className="stat-value" style={{ color: habit.color }}>{total}</span>
            <span className="stat-label">Total Done</span>
          </div>
        </div>

        {/* Completion rate bar */}
        <div>
          <div className="rate-bar-label">
            <span>Completion Rate (30 days)</span>
            <strong>{rate30}%</strong>
          </div>
          <div className="rate-bar">
            <div className="rate-bar__fill" style={{ width: `${rate30}%`, background: habit.color }} />
          </div>
          <p className="rate-message">
            {rate30 >= 80
              ? "🌟 Exceptional! You're crushing this habit."
              : rate30 >= 60
              ? "💪 Good work! Keep pushing."
              : rate30 >= 40
              ? "📈 You're making progress. Keep going!"
              : "🌱 Every day counts. You've got this!"}
          </p>
        </div>

        {/* Best day */}
        {bestDay !== null && (
          <div className="best-day">
            <span>Best day: </span>
            <strong style={{ color: habit.color }}>{DAYS_SHORT[bestDay]}</strong>
            <span className="best-day-hint">— your most consistent completion day</span>
          </div>
        )}

        {/* 90-day Heatmap */}
        {isPremium && (
          <div>
            <div className="section-label">Last 13 Weeks</div>
            <Heatmap data={heatmap} color={habit.color} />
          </div>
        )}

        {!isPremium && (
          <div className="premium-teaser">
            <span>🔒 Unlock heatmap, retroactive editing & grace days</span>
            <button
              className="teaser-upgrade"
              onClick={() => document.dispatchEvent(new Event("openPremium"))}
            >
              Upgrade →
            </button>
          </div>
        )}

        {/* Retroactive editing (premium) */}
        {isPremium && (
          <button className="btn-outline" onClick={() => setShowRetro(true)}>
            <History size={15} />
            Edit Past Days
          </button>
        )}
      </div>
    </div>
  );
}
