// Streak Shields — earned through consistency, protect against 1 miss
// Earn 1 shield per 7-day streak. Max 3 shields banked.
// Shields auto-apply when a habit is missed.

const SHIELDS_KEY = "sm_shields";

export function getShields() {
  try { return JSON.parse(localStorage.getItem(SHIELDS_KEY) || "{}"); }
  catch { return {}; }
}

export function saveShields(data) {
  localStorage.setItem(SHIELDS_KEY, JSON.stringify(data));
}

export function getShieldCount(habitId) {
  return getShields()[habitId] || 0;
}

// Award a shield if a 7-day milestone is hit
export function checkAndAwardShield(habitId, streak) {
  if (streak > 0 && streak % 7 === 0) {
    const shields = getShields();
    const current = shields[habitId] || 0;
    if (current < 3) {
      shields[habitId] = current + 1;
      saveShields(shields);
      return true; // shield awarded
    }
  }
  return false;
}

// Use a shield for a missed day — returns true if shield was used
export function useShield(habitId) {
  const shields = getShields();
  const current = shields[habitId] || 0;
  if (current > 0) {
    shields[habitId] = current - 1;
    saveShields(shields);
    return true;
  }
  return false;
}
