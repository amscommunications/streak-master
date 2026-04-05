import { useState, useEffect } from "react";
import { X, Sparkles, RefreshCw } from "lucide-react";
import { getHabits } from "../utils/storage.js";
import { getStreak, getCompletionRate, getLongestStreak } from "../utils/streakUtils.js";
import { getMoods } from "./MoodCheckIn.jsx";

// Generates a personalized AI coaching report based on real habit data
// In production: replace generateInsights() with a real AI API call (Claude/GPT)
function generateInsights(habits, moods) {
  if (habits.length === 0) {
    return {
      headline: "Let's get started! 🚀",
      summary: "Add your first habit to unlock personalized AI coaching.",
      tips: [],
      focus: null,
      warning: null,
    };
  }

  const habitData = habits.map((h) => ({
    ...h,
    streak: getStreak(h),
    rate: getCompletionRate(h, 30),
    longest: getLongestStreak(h),
  }));

  const sorted = [...habitData].sort((a, b) => b.rate - a.rate);
  const best = sorted[0];
  const weakest = sorted[sorted.length - 1];
  const avgRate = Math.round(habitData.reduce((s, h) => s + h.rate, 0) / habitData.length);

  // Mood analysis
  const moodValues = Object.values(moods).map((m) => m.mood);
  const avgMood = moodValues.length
    ? Math.round(moodValues.slice(-7).reduce((s, v) => s + v, 0) / Math.min(moodValues.length, 7))
    : null;

  // At-risk habits (rate < 40%)
  const atRisk = habitData.filter((h) => h.rate < 40 && h.streak === 0);

  // Overloaded detection (too many habits, low avg rate)
  const overloaded = habits.length > 8 && avgRate < 50;

  let headline, summary, tips = [], focus = null, warning = null;

  if (avgRate >= 80) {
    headline = "You're on fire! 🔥";
    summary = `Incredible discipline — ${avgRate}% average completion over 30 days. You're in the top tier of StreakMaster users.`;
  } else if (avgRate >= 60) {
    headline = "Solid progress! 💪";
    summary = `${avgRate}% average over 30 days. You're building real momentum. A few tweaks could push you into elite territory.`;
  } else if (avgRate >= 40) {
    headline = "You've got potential 📈";
    summary = `${avgRate}% average this month. The foundation is there — let's optimize it.`;
  } else {
    headline = "Time for a reset 🌱";
    summary = "Your completion rate suggests you may have taken on too much. Fewer, better habits beat many ignored ones.";
  }

  // Personalized tips
  if (best && best.rate > 70) {
    tips.push(`🏆 ${best.icon} "${best.name}" is your strongest habit at ${best.rate}% — use this energy to anchor weaker ones nearby in your routine.`);
  }

  if (weakest && weakest.rate < 50) {
    tips.push(`🎯 "${weakest.name}" needs attention (${weakest.rate}%). Try pairing it right after a habit you already nail consistently.`);
    focus = weakest;
  }

  if (atRisk.length > 0) {
    warning = `⚠️ ${atRisk.length} habit${atRisk.length > 1 ? "s are" : " is"} at risk of being abandoned. Tap any habit to view its stats and edit the reminder time.`;
  }

  if (overloaded) {
    tips.push("📉 You're tracking 8+ habits with sub-50% completion. Research shows 3-5 focused habits outperform 10+ scattered ones. Consider archiving a few.");
  }

  if (avgMood !== null && avgMood <= 2) {
    tips.push("💙 Your recent mood check-ins show you've been struggling. It's okay to reduce intensity temporarily — maintaining even 1 habit during hard times protects the long-term streak.");
  }

  const activeStreaks = habitData.filter((h) => h.streak >= 7);
  if (activeStreaks.length > 0) {
    tips.push(`🔥 You have ${activeStreaks.length} habit${activeStreaks.length > 1 ? "s" : ""} on a 7+ day streak. Don't break the chain!`);
  }

  if (tips.length === 0) {
    tips.push("💡 Set a specific time for each habit in your schedule — implementation intentions increase success rates by up to 91%.");
  }

  return { headline, summary, tips, focus, warning };
}

export default function AICoachModal({ onClose }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    // Simulate brief analysis time (replace with real API call in production)
    setTimeout(() => {
      const habits = getHabits();
      const moods = getMoods();
      setInsights(generateInsights(habits, moods));
      setLoading(false);
    }, 800);
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--coach" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="coach-icon-wrap">
              <Sparkles size={18} color="#8B5CF6" />
            </div>
            <div>
              <h2>AI Coach</h2>
              <p style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>Your personalized weekly insights</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {loading ? (
          <div className="coach-loading">
            <div className="coach-spinner" />
            <p>Analysing your habits...</p>
          </div>
        ) : insights ? (
          <>
            {/* Headline card */}
            <div className="coach-headline">
              <h3>{insights.headline}</h3>
              <p>{insights.summary}</p>
            </div>

            {/* Warning */}
            {insights.warning && (
              <div className="coach-warning">
                <p>{insights.warning}</p>
              </div>
            )}

            {/* Focus habit */}
            {insights.focus && (
              <div className="coach-focus" style={{ "--accent": insights.focus.color }}>
                <p className="coach-focus-label">This Week's Focus</p>
                <p className="coach-focus-habit">
                  {insights.focus.icon} {insights.focus.name}
                </p>
                <p className="coach-focus-sub">30-day rate: {insights.focus.rate}% — let's push this above 60%</p>
              </div>
            )}

            {/* Tips */}
            {insights.tips.length > 0 && (
              <div className="coach-tips">
                <p className="coach-tips-title">Personalized Tips</p>
                {insights.tips.map((tip, i) => (
                  <div key={i} className="coach-tip">{tip}</div>
                ))}
              </div>
            )}

            <button className="btn-outline" onClick={load}>
              <RefreshCw size={14} />
              Refresh Analysis
            </button>
          </>
        ) : null}

        <p className="coach-note">
          ✨ AI analysis based on your real habit data. In a future update, this will be powered by a live AI coach.
        </p>
      </div>
    </div>
  );
}
