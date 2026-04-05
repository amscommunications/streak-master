import { getCompletions, dateKey } from "./storage.js";

// Parse a "YYYY-MM-DD" string as a LOCAL date (avoids UTC midnight = wrong day in non-UTC zones)
function parseLocalDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function isExpectedOn(habit, date) {
  const dow = date.getDay();
  switch (habit.frequency) {
    case "daily": return true;
    case "weekdays": return dow >= 1 && dow <= 5;
    case "weekends": return dow === 0 || dow === 6;
    case "custom_days": return (habit.customDays || []).includes(dow);
    default: return true;
  }
}

function weeklyTarget(freq) {
  if (freq === "weekly_3") return 3;
  if (freq === "weekly_4") return 4;
  if (freq === "weekly_5") return 5;
  return null;
}

function weekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function completionsForHabitInWeek(habitId, weekMonday, completions) {
  let count = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekMonday);
    d.setDate(d.getDate() + i);
    if (completions[dateKey(d)]?.some((c) => c.habitId === habitId)) count++;
  }
  return count;
}

export function getStreak(habit, graceEnabled = false) {
  const completions = getCompletions();
  const target = weeklyTarget(habit.frequency);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (target) {
    let streak = 0;
    let weekOffset = 0;
    while (true) {
      const refDate = new Date(today);
      refDate.setDate(refDate.getDate() - weekOffset * 7);
      const monday = weekStart(refDate);
      const count = completionsForHabitInWeek(habit.id, monday, completions);
      const isCurrentWeek = weekOffset === 0;
      if (isCurrentWeek) {
        if (count > 0) { streak++; weekOffset++; continue; }
        else break;
      }
      if (count >= target) { streak++; weekOffset++; }
      else break;
    }
    return streak;
  }

  let streak = 0;
  let gracesUsed = 0;
  const maxGraces = graceEnabled ? 1 : 0;

  for (let i = 0; i < 730; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = dateKey(d);
    if (!isExpectedOn(habit, d)) continue;
    const done = completions[key]?.some((c) => c.habitId === habit.id);
    if (done) {
      streak++;
    } else if (gracesUsed < maxGraces && i > 0) {
      gracesUsed++;
    } else {
      break;
    }
  }
  return streak;
}

export function getLongestStreak(habit) {
  const completions = getCompletions();
  const target = weeklyTarget(habit.frequency);

  if (target) {
    // Weekly habits: longest run of consecutive weeks meeting the target
    const weekMap = new Map();
    for (const [dateStr, entries] of Object.entries(completions)) {
      if (entries.some((c) => c.habitId === habit.id)) {
        const monday = weekStart(parseLocalDate(dateStr));
        const key = dateKey(monday);
        if (!weekMap.has(key)) {
          weekMap.set(key, completionsForHabitInWeek(habit.id, monday, completions));
        }
      }
    }
    const sortedWeeks = [...weekMap.keys()].sort();
    let longest = 0, current = 0, prevKey = null;
    for (const mondayKey of sortedWeeks) {
      if (weekMap.get(mondayKey) >= target) {
        if (!prevKey) {
          current = 1;
        } else {
          const next = parseLocalDate(prevKey);
          next.setDate(next.getDate() + 7);
          current = dateKey(next) === mondayKey ? current + 1 : 1;
        }
        longest = Math.max(longest, current);
        prevKey = mondayKey;
      } else {
        prevKey = null;
        current = 0;
      }
    }
    return Math.max(longest, getStreak(habit));
  }

  // Daily-type: find longest consecutive run of expected+completed days
  const allDates = Object.keys(completions)
    .filter((key) => completions[key].some((c) => c.habitId === habit.id))
    .sort();

  let longest = 0, current = 0;
  let prevDate = null;

  for (const dateStr of allDates) {
    const d = parseLocalDate(dateStr); // Fix: was new Date(dateStr) — UTC bug
    if (!isExpectedOn(habit, d)) continue;

    if (!prevDate) {
      current = 1;
    } else {
      let nextExpected = new Date(prevDate);
      for (let i = 1; i <= 7; i++) {
        nextExpected = new Date(prevDate);
        nextExpected.setDate(prevDate.getDate() + i);
        if (isExpectedOn(habit, nextExpected)) break;
      }
      // Fix: was toISOString().split("T")[0] — UTC comparison bug
      current = dateKey(nextExpected) === dateStr ? current + 1 : 1;
    }
    longest = Math.max(longest, current);
    prevDate = d;
  }
  return Math.max(longest, getStreak(habit));
}

export function getCompletionRate(habit, days = 30) {
  const completions = getCompletions();
  let completed = 0, scheduled = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = weeklyTarget(habit.frequency);

  if (target) {
    for (let w = 0; w < Math.ceil(days / 7); w++) {
      const refDate = new Date(today);
      refDate.setDate(refDate.getDate() - w * 7);
      const monday = weekStart(refDate);
      scheduled++;
      if (completionsForHabitInWeek(habit.id, monday, completions) >= target) completed++;
    }
  } else {
    for (let i = 0; i < days; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      if (!isExpectedOn(habit, d)) continue;
      scheduled++;
      if (completions[dateKey(d)]?.some((c) => c.habitId === habit.id)) completed++;
    }
  }
  return scheduled === 0 ? 0 : Math.round((completed / scheduled) * 100);
}

export function getTotalCompletions(habitId) {
  const completions = getCompletions();
  return Object.values(completions).reduce(
    (sum, day) => sum + (day.some((c) => c.habitId === habitId) ? 1 : 0),
    0
  );
}

export function getHeatmapData(habitId, days = 90) {
  const completions = getCompletions();
  const result = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = dateKey(d);
    const entry = completions[key]?.find((c) => c.habitId === habitId) || null;
    result.push({ date: key, completed: !!entry, note: entry?.note || "" });
  }
  return result;
}

export function getBestDayOfWeek(habitId) {
  const completions = getCompletions();
  const dayCounts = [0, 0, 0, 0, 0, 0, 0];
  for (const [dateStr, entries] of Object.entries(completions)) {
    if (entries.some((c) => c.habitId === habitId)) {
      dayCounts[parseLocalDate(dateStr).getDay()]++; // Fix: was new Date(dateStr) — UTC bug
    }
  }
  const maxCount = Math.max(...dayCounts);
  if (maxCount === 0) return null;
  return dayCounts.indexOf(maxCount);
}
