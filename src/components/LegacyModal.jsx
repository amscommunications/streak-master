import { X, Award, TrendingUp, Calendar, Zap, Star } from "lucide-react";
import { getHabits, getCompletions } from "../utils/storage.js";
import { getStreak, getLongestStreak, getTotalCompletions } from "../utils/streakUtils.js";

function getDaysTracked() {
  const completions = getCompletions();
  return Object.keys(completions).length;
}

function getFirstEntryDate() {
  const completions = getCompletions();
  const dates = Object.keys(completions).sort();
  if (!dates.length) return null;
  return new Date(dates[0]).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function getTotalAllTime() {
  const completions = getCompletions();
  return Object.values(completions).reduce((sum, day) => sum + day.length, 0);
}

function getMilestoneLabel(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function getAutopilotsCount(habits) {
  return habits.filter((h) => getLongestStreak(h) >= 66).length;
}

function getBestAllTimeStreak(habits) {
  return Math.max(0, ...habits.map((h) => getLongestStreak(h)));
}

export default function LegacyModal({ onClose }) {
  const habits = getHabits();
  const daysTracked = getDaysTracked();
  const totalCompletions = getTotalAllTime();
  const firstDate = getFirstEntryDate();
  const autopilots = getAutopilotsCount(habits);
  const bestStreak = getBestAllTimeStreak(habits);

  const legacyHabits = habits.map((h) => ({
    ...h,
    total: getTotalCompletions(h.id),
    longest: getLongestStreak(h),
    autopilot: getLongestStreak(h) >= 66,
  })).sort((a, b) => b.total - a.total);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--legacy" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="legacy-icon-wrap"><Award size={18} color="#F59E0B" /></div>
            <div>
              <h2>Your Legacy</h2>
              <p style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                {firstDate ? `Tracking since ${firstDate}` : "Your long-game progress"}
              </p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Big numbers */}
        <div className="legacy-big-stats">
          <div className="legacy-stat">
            <span className="legacy-stat-num">{getMilestoneLabel(totalCompletions)}</span>
            <span className="legacy-stat-label">Total Completions</span>
          </div>
          <div className="legacy-stat">
            <span className="legacy-stat-num">{daysTracked}</span>
            <span className="legacy-stat-label">Days Tracked</span>
          </div>
          <div className="legacy-stat">
            <span className="legacy-stat-num">{bestStreak}</span>
            <span className="legacy-stat-label">Best Ever Streak</span>
          </div>
          <div className="legacy-stat">
            <span className="legacy-stat-num">{autopilots}</span>
            <span className="legacy-stat-label">Habits on Autopilot</span>
          </div>
        </div>

        {/* Autopilot badge */}
        {autopilots > 0 && (
          <div className="autopilot-banner">
            <Zap size={16} color="#F59E0B" />
            <span>
              <strong>{autopilots} habit{autopilots > 1 ? "s" : ""}</strong> have become truly automatic (66+ days).
              These are now part of your identity. 🎯
            </span>
          </div>
        )}

        {/* Per-habit legacy */}
        <div>
          <p className="section-label" style={{ marginBottom: 10 }}>Habit History</p>
          <div className="legacy-list">
            {legacyHabits.map((h) => (
              <div key={h.id} className="legacy-row" style={{ "--accent": h.color }}>
                <div className="legacy-row__left">
                  <span className="legacy-habit-icon">{h.icon}</span>
                  <div>
                    <p className="legacy-habit-name">{h.name}</p>
                    <p className="legacy-habit-sub">
                      Best streak: <strong>{h.longest}</strong> days
                    </p>
                  </div>
                </div>
                <div className="legacy-row__right">
                  {h.autopilot && (
                    <span className="autopilot-tag">Autopilot ⚡</span>
                  )}
                  <span className="legacy-total" style={{ color: h.color }}>
                    {getMilestoneLabel(h.total)}×
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {totalCompletions === 0 && (
          <div className="legacy-empty">
            <Star size={32} color="#CBD5E1" />
            <p>Start completing habits to build your legacy!</p>
          </div>
        )}

        <p className="legacy-note">
          "{totalCompletions} actions taken toward the person you're becoming."
        </p>
      </div>
    </div>
  );
}
