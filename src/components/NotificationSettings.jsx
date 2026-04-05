import { useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { requestNotificationPermission } from "../utils/notifications.js";

export default function NotificationSettings({ habit, onChange }) {
  const [enabled, setEnabled] = useState(habit.reminderEnabled || false);
  const [time, setTime] = useState(habit.reminderTime || "08:00");
  const [permDenied, setPermDenied] = useState(false);

  function handleToggle() {
    const next = !enabled;
    setEnabled(next);
    setPermDenied(false);
    onChange({ reminderEnabled: next, reminderTime: time });

    // Request permission in background when turning on (doesn't block the toggle)
    if (next) {
      requestNotificationPermission().then((granted) => {
        if (!granted) setPermDenied(true);
      });
    }
  }

  function handleTimeChange(e) {
    setTime(e.target.value);
    if (enabled) onChange({ reminderEnabled: true, reminderTime: e.target.value });
  }

  return (
    <div className="notif-settings">
      <div className="notif-row">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {enabled ? <Bell size={16} color="#6366F1" /> : <BellOff size={16} color="#94A3B8" />}
          <span className="notif-label">Daily Reminder</span>
        </div>
        <button
          className={`toggle ${enabled ? "toggle--on" : ""}`}
          onClick={handleToggle}
          aria-label="Toggle reminder"
        />
      </div>

      {enabled && (
        <div className="notif-time-row">
          <span>Remind me at</span>
          <input
            type="time"
            className="time-input"
            value={time}
            onChange={handleTimeChange}
          />
        </div>
      )}

      {permDenied && (
        <p className="notif-denied">
          ⚠️ Notification permission denied. Enable it in your phone settings.
        </p>
      )}
    </div>
  );
}
