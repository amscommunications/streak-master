import { X, TrendingUp, Lightbulb } from "lucide-react";
import { getHabits, getCompletions, dateKey } from "../utils/storage.js";
import { getMoods } from "./MoodCheckIn.jsx";

// Compute correlation between habit completion and mood score for last 30 days
function computeImpact(habits) {
  const completions = getCompletions();
  const moods = getMoods();
  const results = [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const habit of habits) {
    let moodWithHabit = [];
    let moodWithout = [];

    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = dateKey(d);
      const moodEntry = moods[key];
      if (!moodEntry) continue;

      const done = completions[key]?.some((c) => c.habitId === habit.id);
      if (done) moodWithHabit.push(moodEntry.mood);
      else moodWithout.push(moodEntry.mood);
    }

    if (moodWithHabit.length < 2 || moodWithout.length < 2) continue;

    const avgWith = moodWithHabit.reduce((a, b) => a + b, 0) / moodWithHabit.length;
    const avgWithout = moodWithout.reduce((a, b) => a + b, 0) / moodWithout.length;
    const diff = avgWith - avgWithout;

    results.push({
      habit,
      avgWith: avgWith.toFixed(1),
      avgWithout: avgWithout.toFixed(1),
      diff: diff.toFixed(1),
      impact: diff >= 0.5 ? "positive" : diff <= -0.3 ? "negative" : "neutral",
      sampleSize: moodWithHabit.length + moodWithout.length,
    });
  }

  return results.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));
}

const MOOD_LABELS = { 5: "Amazing", 4: "Good", 3: "Okay", 2: "Low", 1: "Rough" };

export default function ImpactModal({ onClose }) {
  const habits = getHabits();
  const impacts = computeImpact(habits);
  const moods = getMoods();
  const hasMoodData = Object.keys(moods).length >= 5;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--impact" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="impact-icon-wrap"><TrendingUp size={18} color="#10B981" /></div>
            <div>
              <h2>Habit Impact</h2>
              <p style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                How your habits affect your mood
              </p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {!hasMoodData ? (
          <div className="impact-empty">
            <Lightbulb size={32} color="#CBD5E1" />
            <h3>Not enough data yet</h3>
            <p>
              Do daily mood check-ins for at least 5 days to see how your habits
              correlate with how you feel. This is where the magic happens.
            </p>
          </div>
        ) : impacts.length === 0 ? (
          <div className="impact-empty">
            <p>Keep doing mood check-ins alongside your habits — your impact scores will appear here soon.</p>
          </div>
        ) : (
          <>
            <p className="modal-subtitle">
              Based on your last 30 days of mood check-ins and habit completions.
            </p>
            <div className="impact-list">
              {impacts.map(({ habit, avgWith, avgWithout, diff, impact, sampleSize }) => (
                <div key={habit.id} className={`impact-row impact-row--${impact}`} style={{ "--accent": habit.color }}>
                  <div className="impact-row__header">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 18 }}>{habit.icon}</span>
                      <span className="impact-habit-name">{habit.name}</span>
                    </div>
                    <span className={`impact-badge impact-badge--${impact}`}>
                      {impact === "positive" ? `+${diff} mood` : impact === "negative" ? `${diff} mood` : "Neutral"}
                    </span>
                  </div>

                  <div className="impact-bars">
                    <div className="impact-bar-row">
                      <span className="impact-bar-label">Days you did it</span>
                      <div className="impact-bar-track">
                        <div
                          className="impact-bar-fill impact-bar-fill--with"
                          style={{ width: `${(parseFloat(avgWith) / 5) * 100}%` }}
                        />
                      </div>
                      <span className="impact-bar-val">{avgWith}/5</span>
                    </div>
                    <div className="impact-bar-row">
                      <span className="impact-bar-label">Days you skipped</span>
                      <div className="impact-bar-track">
                        <div
                          className="impact-bar-fill impact-bar-fill--without"
                          style={{ width: `${(parseFloat(avgWithout) / 5) * 100}%` }}
                        />
                      </div>
                      <span className="impact-bar-val">{avgWithout}/5</span>
                    </div>
                  </div>

                  <p className="impact-insight">
                    {impact === "positive"
                      ? `📈 On days you do this habit, your mood is ${diff} points higher on average.`
                      : impact === "negative"
                      ? `⚠️ Interesting — review whether this habit's timing or intensity needs adjusting.`
                      : `📊 This habit has minimal measured effect on your mood — it may benefit other areas.`}
                  </p>
                  <p className="impact-sample">Based on {sampleSize} data points</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
