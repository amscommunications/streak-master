import { useState } from "react";
import { X, TrendingUp } from "lucide-react";
import { dateKey } from "../utils/storage.js";

const MOODS = [
  { value: 5, emoji: "🤩", label: "Amazing" },
  { value: 4, emoji: "😊", label: "Good" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 2, emoji: "😔", label: "Low" },
  { value: 1, emoji: "😩", label: "Rough" },
];

const ENERGY = [
  { value: 3, emoji: "⚡", label: "High" },
  { value: 2, emoji: "🔋", label: "Normal" },
  { value: 1, emoji: "🪫", label: "Drained" },
];

const MOOD_KEY = "sm_moods";

export function saveMood(mood, energy, note = "") {
  const data = getMoods();
  data[dateKey()] = { mood, energy, note, ts: Date.now() };
  localStorage.setItem(MOOD_KEY, JSON.stringify(data));
}

export function getMoods() {
  try { return JSON.parse(localStorage.getItem(MOOD_KEY) || "{}"); }
  catch { return {}; }
}

export function getTodayMood() {
  return getMoods()[dateKey()] || null;
}

export default function MoodCheckIn({ onClose, onSave }) {
  const today = getTodayMood();
  const [mood, setMood] = useState(today?.mood || null);
  const [energy, setEnergy] = useState(today?.energy || null);
  const [note, setNote] = useState(today?.note || "");

  function handleSave() {
    if (!mood || !energy) return;
    saveMood(mood, energy, note.trim());
    onSave?.();
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="mood-header-icon">🌤️</div>
            <div>
              <h2>Daily Check-In</h2>
              <p style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                How are you feeling today?
              </p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="form-group">
          <label>Mood</label>
          <div className="mood-grid">
            {MOODS.map((m) => (
              <button
                key={m.value}
                className={`mood-btn ${mood === m.value ? "mood-btn--selected" : ""}`}
                onClick={() => setMood(m.value)}
              >
                <span className="mood-emoji">{m.emoji}</span>
                <span className="mood-label">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Energy Level</label>
          <div className="energy-row">
            {ENERGY.map((e) => (
              <button
                key={e.value}
                className={`energy-btn ${energy === e.value ? "energy-btn--selected" : ""}`}
                onClick={() => setEnergy(e.value)}
              >
                {e.emoji} {e.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Quick Note <span style={{ fontWeight: 400, textTransform: "none", color: "#94A3B8" }}>(optional)</span></label>
          <textarea
            className="note-textarea"
            placeholder="What's on your mind today?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={140}
            rows={2}
          />
        </div>

        <button
          className="btn-primary"
          onClick={handleSave}
          disabled={!mood || !energy}
        >
          Save Check-In
        </button>
      </div>
    </div>
  );
}
