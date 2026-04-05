import { X, CheckCircle2, Circle } from "lucide-react";
import { useState } from "react";
import { getLastNDays, toggleCompletion } from "../utils/storage.js";

export default function RetroModal({ habit, onClose, onUpdate }) {
  // Last 7 days, excluding today (retroactive = past days)
  const allDays = getLastNDays(habit.id, 8).slice(0, 7); // exclude today
  const [days, setDays] = useState(allDays);

  function handleToggle(dateStr) {
    // Parse as local date (new Date("YYYY-MM-DD") parses as UTC, causing wrong day in non-UTC zones)
    const [y, mo, d] = dateStr.split("-").map(Number);
    const date = new Date(y, mo - 1, d);
    toggleCompletion(habit.id, "", date);
    setDays(getLastNDays(habit.id, 8).slice(0, 7));
    onUpdate();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div>
            <h2>Edit Past Days</h2>
            <p style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>{habit.icon} {habit.name}</p>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <p className="modal-subtitle">Forgot to log? Mark days you actually completed.</p>

        <div className="retro-list">
          {days.map((d) => (
            <button
              key={d.date}
              className={`retro-row ${d.completed ? "retro-row--done" : ""}`}
              onClick={() => handleToggle(d.date)}
            >
              <div className="retro-date">
                <span className="retro-day">{d.day}</span>
                <span className="retro-num">{d.dayNum} {d.month}</span>
              </div>
              <div className="retro-status">
                {d.completed
                  ? <CheckCircle2 size={24} color={habit.color} />
                  : <Circle size={24} color="#CBD5E1" />
                }
              </div>
            </button>
          ))}
        </div>

        <button className="btn-primary" onClick={onClose}>Done</button>
      </div>
    </div>
  );
}
