import { useState } from "react";
import { X } from "lucide-react";
import { CATEGORIES, COLORS, ICONS, FREQUENCY_OPTIONS, WEEKDAYS } from "../data/habits.js";
import NotificationSettings from "./NotificationSettings.jsx";

export default function EditHabitModal({ habit, isPremium, onClose, onSave }) {
  const [form, setForm] = useState({ ...habit });

  function set(key, val) { setForm((f) => ({ ...f, [key]: val })); }

  function handleSave() {
    if (!form.name.trim()) return;
    onSave({ ...form, name: form.name.trim() });
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Edit Habit</h2>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="custom-form">
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              maxLength={50}
              autoFocus
            />
          </div>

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

          <div className="form-group">
            <label>Color</label>
            <div className="color-grid">
              {COLORS.map((c) => (
                <button
                  key={c}
                  className={`color-swatch ${form.color === c ? "color-swatch--selected" : ""}`}
                  style={{ background: c }}
                  onClick={() => set("color", c)}
                />
              ))}
            </div>
          </div>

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

          {isPremium && (
            <div className="form-group">
              <label>Frequency</label>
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
                      className={`day-btn ${(form.customDays || []).includes(idx) ? "day-btn--selected" : ""}`}
                      onClick={() => {
                        const days = (form.customDays || []).includes(idx)
                          ? (form.customDays || []).filter((d) => d !== idx)
                          : [...(form.customDays || []), idx];
                        set("customDays", days);
                      }}
                      style={(form.customDays || []).includes(idx) ? { background: form.color, color: "#fff", borderColor: form.color } : {}}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="form-group">
            <label>Reminder</label>
            <NotificationSettings
              habit={form}
              onChange={(notifData) => setForm((f) => ({ ...f, ...notifData }))}
            />
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn-outline" onClick={onClose} style={{ flex: 1 }}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={!form.name.trim()} style={{ flex: 2 }}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
