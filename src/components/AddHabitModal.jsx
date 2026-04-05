import { useState } from "react";
import { X, ChevronRight } from "lucide-react";
import { HABIT_TEMPLATES, CATEGORIES, COLORS, ICONS, FREQUENCY_OPTIONS, WEEKDAYS } from "../data/habits.js";
import NotificationSettings from "./NotificationSettings.jsx";

const DEFAULT_HABIT = {
  name: "",
  icon: "⭐",
  color: COLORS[6],
  category: "health",
  frequency: "daily",
  customDays: [1, 2, 3, 4, 5],
  reminderEnabled: false,
  reminderTime: "08:00",
};

export default function AddHabitModal({ onClose, onAdd, isPremium }) {
  const [step, setStep] = useState("template"); // "template" | "form"
  const [form, setForm] = useState(DEFAULT_HABIT);

  function set(key, val) { setForm((f) => ({ ...f, [key]: val })); }

  function handleAddFromTemplate(t) {
    onAdd({ ...DEFAULT_HABIT, ...t });
    onClose();
  }

  function handleSubmit() {
    if (!form.name.trim()) return;
    onAdd({ ...form, name: form.name.trim() });
    onClose();
  }

  const showFrequency = isPremium; // Flexible frequency is a premium feature

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {step === "form" && (
              <button className="icon-btn" onClick={() => setStep("template")}>
                <ChevronRight size={20} style={{ transform: "rotate(180deg)" }} />
              </button>
            )}
            <h2>{step === "template" ? "Add a Habit" : "Customize"}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {step === "template" && (
          <>
            <p className="modal-subtitle">Choose a common habit or create your own</p>
            <div className="template-grid">
              {HABIT_TEMPLATES.map((t) => (
                <button
                  key={t.name}
                  className="template-item"
                  onClick={() => handleAddFromTemplate(t)}
                  style={{ "--accent": t.color }}
                >
                  <span className="template-icon">{t.icon}</span>
                  <span className="template-name">{t.name}</span>
                </button>
              ))}
            </div>
            <button
              className="btn-outline"
              onClick={() => setStep("form")}
            >
              + Create Custom Habit
            </button>
          </>
        )}

        {step === "form" && (
          <div className="custom-form">
            {/* Name */}
            <div className="form-group">
              <label>Habit Name <span className="required">*</span></label>
              <input
                type="text"
                placeholder="e.g. Walk 10,000 steps"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                maxLength={50}
                autoFocus
              />
              <span className="char-count">{form.name.length}/50</span>
            </div>

            {/* Icon */}
            <div className="form-group">
              <label>Icon</label>
              <div className="icon-grid">
                {ICONS.map((ic) => (
                  <button
                    key={ic}
                    className={`icon-option ${form.icon === ic ? "icon-option--selected" : ""}`}
                    onClick={() => set("icon", ic)}
                    style={form.icon === ic ? { borderColor: form.color, background: `${form.color}18` } : {}}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div className="form-group">
              <label>Color</label>
              <div className="color-grid">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    className={`color-swatch ${form.color === c ? "color-swatch--selected" : ""}`}
                    style={{ background: c }}
                    onClick={() => set("color", c)}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>

            {/* Category */}
            <div className="form-group">
              <label>Category</label>
              <div className="category-chips">
                {CATEGORIES.filter((c) => c.id !== "all").map((cat) => (
                  <button
                    key={cat.id}
                    className={`chip ${form.category === cat.id ? "chip--selected" : ""}`}
                    onClick={() => set("category", cat.id)}
                    style={form.category === cat.id ? { background: form.color, color: "#fff", borderColor: form.color } : {}}
                  >
                    {cat.icon} {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Frequency (Premium) */}
            <div className="form-group">
              <label>
                Frequency
                {!showFrequency && <span className="premium-tag">✨ Premium</span>}
              </label>
              {showFrequency ? (
                <>
                  <div className="freq-chips">
                    {FREQUENCY_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        className={`chip ${form.frequency === f.id ? "chip--selected" : ""}`}
                        onClick={() => set("frequency", f.id)}
                        style={form.frequency === f.id ? { background: form.color, color: "#fff", borderColor: form.color } : {}}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  {form.frequency === "custom_days" && (
                    <div className="day-picker">
                      {WEEKDAYS.map((day, idx) => (
                        <button
                          key={day}
                          className={`day-btn ${form.customDays.includes(idx) ? "day-btn--selected" : ""}`}
                          onClick={() => {
                            const days = form.customDays.includes(idx)
                              ? form.customDays.filter((d) => d !== idx)
                              : [...form.customDays, idx];
                            set("customDays", days);
                          }}
                          style={form.customDays.includes(idx) ? { background: form.color, color: "#fff", borderColor: form.color } : {}}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="freq-locked">
                  <span>Daily (default)</span>
                  <span className="freq-locked-hint">Upgrade to set custom schedules</span>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="form-group">
              <label>Reminder</label>
              <NotificationSettings
                habit={form}
                onChange={(notifData) => setForm((f) => ({ ...f, ...notifData }))}
              />
            </div>

            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={!form.name.trim()}
            >
              Add Habit
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
