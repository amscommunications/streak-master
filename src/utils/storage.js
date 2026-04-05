// Storage keys
const K = {
  HABITS: "sm_habits",
  COMPLETIONS: "sm_completions", // { "2025-01-15": [{ habitId, note, ts }] }
  PREMIUM: "sm_premium",
  SETTINGS: "sm_settings",
};

// ---------- Habits ----------
export function getHabits() {
  try { return JSON.parse(localStorage.getItem(K.HABITS) || "[]"); }
  catch { return []; }
}
export function saveHabits(h) { localStorage.setItem(K.HABITS, JSON.stringify(h)); }

// ---------- Completions ----------
export function getCompletions() {
  try { return JSON.parse(localStorage.getItem(K.COMPLETIONS) || "{}"); }
  catch { return {}; }
}
export function saveCompletions(c) { localStorage.setItem(K.COMPLETIONS, JSON.stringify(c)); }

export function dateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Returns the completion entry for a habit on a given date, or null
export function getCompletion(habitId, date = new Date()) {
  const key = dateKey(date);
  const completions = getCompletions();
  return completions[key]?.find((c) => c.habitId === habitId) || null;
}

export function isCompletedOn(habitId, date = new Date()) {
  return !!getCompletion(habitId, date);
}

export function isCompletedToday(habitId) {
  return isCompletedOn(habitId, new Date());
}

// Toggle completion, returns { completed: bool, entry: object|null }
export function toggleCompletion(habitId, note = "", date = new Date()) {
  const completions = getCompletions();
  const key = dateKey(date);
  if (!completions[key]) completions[key] = [];

  const idx = completions[key].findIndex((c) => c.habitId === habitId);
  let completed;
  if (idx === -1) {
    const entry = { habitId, note, ts: Date.now() };
    completions[key].push(entry);
    completed = true;
  } else {
    completions[key].splice(idx, 1);
    completed = false;
  }
  saveCompletions(completions);
  return completed;
}

// Update note for an existing completion
export function updateNote(habitId, note, date = new Date()) {
  const completions = getCompletions();
  const key = dateKey(date);
  const entry = completions[key]?.find((c) => c.habitId === habitId);
  if (entry) { entry.note = note; saveCompletions(completions); }
}

// Get last N days data for a habit
export function getLastNDays(habitId, n = 7) {
  const completions = getCompletions();
  const result = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = dateKey(d);
    const entry = completions[key]?.find((c) => c.habitId === habitId) || null;
    result.push({
      date: key,
      day: d.toLocaleDateString("en", { weekday: "short" }),
      dayNum: d.getDate(),
      month: d.toLocaleDateString("en", { month: "short" }),
      completed: !!entry,
      note: entry?.note || "",
    });
  }
  return result;
}

// ---------- Premium ----------
export function isPremium() { return localStorage.getItem(K.PREMIUM) === "true"; }
export function setPremium(v) { localStorage.setItem(K.PREMIUM, String(v)); }

// ---------- Settings ----------
export function getSettings() {
  try { return JSON.parse(localStorage.getItem(K.SETTINGS) || "{}"); }
  catch { return {}; }
}
export function saveSettings(s) { localStorage.setItem(K.SETTINGS, JSON.stringify(s)); }
