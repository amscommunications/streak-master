import { useState, useCallback } from "react";
import { Flame, BarChart2, Trash2, CheckCircle2, Circle, Edit3, MessageSquare, Zap } from "lucide-react";
import { toggleCompletion, isCompletedToday, getLastNDays } from "../utils/storage.js";
import { getStreak, getLongestStreak } from "../utils/streakUtils.js";
import { getShieldCount, checkAndAwardShield } from "../utils/shields.js";

export default function HabitCard({ habit, isPremium, onUpdate, onDelete, onViewStats, onEdit, onNote, onShieldEarned }) {
  const [completed, setCompleted] = useState(() => isCompletedToday(habit.id));
  const streak = getStreak(habit, isPremium);
  const shields = isPremium ? getShieldCount(habit.id) : 0;
  const isAutopilot = getLongestStreak(habit) >= 66;
  const last7 = getLastNDays(habit.id, 7);
  const todayEntry = last7[last7.length - 1];

  const handleToggle = useCallback(() => {
    const now = toggleCompletion(habit.id);
    setCompleted(now);

    if (now && isPremium) {
      const newStreak = getStreak(habit, true);
      const awarded = checkAndAwardShield(habit.id, newStreak);
      if (awarded && onShieldEarned) onShieldEarned(habit);
      onNote(habit);
    }
    onUpdate();
  }, [habit, isPremium, onUpdate, onNote, onShieldEarned]);

  return (
    <div
      className={`habit-card ${completed ? "habit-card--done" : ""} ${isAutopilot ? "habit-card--autopilot" : ""}`}
      style={{ "--accent": habit.color }}
    >
      <button
        className={`habit-check ${completed ? "habit-check--done" : ""}`}
        onClick={handleToggle}
        aria-label={completed ? "Mark incomplete" : "Mark complete"}
      >
        {completed
          ? <CheckCircle2 size={30} color={habit.color} strokeWidth={2.5} />
          : <Circle size={30} color="#CBD5E1" strokeWidth={2} />
        }
      </button>

      <div className="habit-body">
        <div className="habit-top-row">
          <span className="habit-icon">{habit.icon}</span>
          <span className="habit-name">{habit.name}</span>
          {isAutopilot && (
            <span className="autopilot-chip" title="Autopilot! 66+ day best streak">
              <Zap size={10} />
            </span>
          )}
          {streak > 0 && (
            <div className="streak-badge" style={{ color: habit.color, background: `${habit.color}18` }}>
              <Flame size={12} />
              <span>{streak}</span>
            </div>
          )}
        </div>

        <div className="habit-mini-week">
          {last7.map((d) => (
            <div key={d.date} className="mini-day" title={d.day}>
              <div
                className={`mini-dot ${d.completed ? "mini-dot--done" : ""}`}
                style={d.completed ? { background: habit.color } : {}}
              />
            </div>
          ))}
          {shields > 0 && (
            <div className="shields-row" title={`${shields} streak shield${shields > 1 ? "s" : ""}`}>
              {Array.from({ length: shields }).map((_, i) => (
                <span key={`shield-${i}`} className="shield-dot">🛡️</span>
              ))}
            </div>
          )}
        </div>

        {completed && todayEntry?.note && (
          <p className="habit-note-preview">"{todayEntry.note}"</p>
        )}
      </div>

      <div className="habit-actions">
        {isPremium && (
          <button className="icon-btn" onClick={() => onNote(habit)} title="Add note">
            <MessageSquare size={15} color={todayEntry?.note ? habit.color : "#94A3B8"} />
          </button>
        )}
        <button className="icon-btn" onClick={() => onViewStats(habit)} title="Statistics">
          <BarChart2 size={15} />
        </button>
        <button className="icon-btn" onClick={() => onEdit(habit)} title="Edit">
          <Edit3 size={15} />
        </button>
        <button className="icon-btn icon-btn--danger" onClick={() => onDelete(habit.id)} title="Delete">
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
