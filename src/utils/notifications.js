// Notification utility using @capacitor/local-notifications
// Falls back gracefully in browser (dev mode)

let LocalNotifications = null;

async function getPlugin() {
  if (LocalNotifications) return LocalNotifications;
  try {
    const mod = await import("@capacitor/local-notifications");
    LocalNotifications = mod.LocalNotifications;
  } catch {
    LocalNotifications = null;
  }
  return LocalNotifications;
}

export async function requestNotificationPermission() {
  const plugin = await getPlugin();
  if (!plugin) return true; // browser mode: allow toggle, scheduling silently skipped
  try {
    const { display } = await plugin.requestPermissions();
    return display === "granted";
  } catch {
    return false;
  }
}

export async function checkNotificationPermission() {
  const plugin = await getPlugin();
  if (!plugin) return false;
  try {
    const { display } = await plugin.checkPermissions();
    return display === "granted";
  } catch {
    return false;
  }
}

// Schedule a daily reminder for a habit
// habitId is used as the notification ID base (multiplied to avoid collisions)
export async function scheduleHabitReminder(habit) {
  const plugin = await getPlugin();
  if (!plugin) {
    console.log("[Notifications] Not available in browser — would schedule:", habit.name, habit.reminderTime);
    return;
  }
  if (!habit.reminderEnabled || !habit.reminderTime) return;

  const [hour, minute] = habit.reminderTime.split(":").map(Number);
  const numericId = habitIdToNumber(habit.id);

  // Cancel existing first
  await cancelHabitReminder(habit.id);

  await plugin.schedule({
    notifications: [{
      id: numericId,
      title: `Time for: ${habit.icon} ${habit.name}`,
      body: "Tap to log your habit and keep your streak alive! 🔥",
      schedule: {
        on: { hour, minute },
        allowWhileIdle: true,
        repeats: true,
      },
      channelId: "habit-reminders",
      extra: { habitId: habit.id },
      smallIcon: "ic_stat_streak",
    }],
  });
}

export async function cancelHabitReminder(habitId) {
  const plugin = await getPlugin();
  if (!plugin) return;
  try {
    await plugin.cancel({ notifications: [{ id: habitIdToNumber(habitId) }] });
  } catch {
    // ignore if not scheduled
  }
}

export async function cancelAllReminders() {
  const plugin = await getPlugin();
  if (!plugin) return;
  try {
    await plugin.cancelAll();
  } catch {}
}

// Reschedule all habits (call on app startup or after batch edit)
export async function rescheduleAll(habits) {
  const plugin = await getPlugin();
  if (!plugin) return;
  await cancelAllReminders();
  for (const h of habits) {
    if (h.reminderEnabled && h.reminderTime) {
      await scheduleHabitReminder(h);
    }
  }
}

// Create notification channel (Android 8+)
export async function createNotificationChannel() {
  const plugin = await getPlugin();
  if (!plugin) return;
  try {
    await plugin.createChannel({
      id: "habit-reminders",
      name: "Habit Reminders",
      description: "Daily reminders for your habits",
      importance: 4, // HIGH
      vibration: true,
      sound: "default",
    });
  } catch {}
}

// Convert string habitId to a stable number (for notification ID)
function habitIdToNumber(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 2147483647;
}
