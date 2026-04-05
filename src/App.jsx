import { useState, useEffect, useCallback } from "react";
import { Plus, Crown, Bluetooth, Sparkles, SmilePlus, Share2, Award, TrendingUp } from "lucide-react";
import HabitCard from "./components/HabitCard.jsx";
import AddHabitModal from "./components/AddHabitModal.jsx";
import EditHabitModal from "./components/EditHabitModal.jsx";
import StatsModal from "./components/StatsModal.jsx";
import PremiumModal from "./components/PremiumModal.jsx";
import NoteModal from "./components/NoteModal.jsx";
import AdBanner from "./components/AdBanner.jsx";
import BluetoothModal from "./components/BluetoothModal.jsx";
import AICoachModal from "./components/AICoachModal.jsx";
import MoodCheckIn, { getTodayMood } from "./components/MoodCheckIn.jsx";
import ShareModal from "./components/ShareModal.jsx";
import LegacyModal from "./components/LegacyModal.jsx";
import ImpactModal from "./components/ImpactModal.jsx";
import { getHabits, saveHabits, isPremium, dateKey, getCompletions } from "./utils/storage.js";
import { createNotificationChannel, scheduleHabitReminder, cancelHabitReminder } from "./utils/notifications.js";
import { reconnect, getSavedDevice, isConnected, sendHabitAlert } from "./utils/bluetooth.js";
import { initAdMob, showBannerAd, hideBannerAd } from "./utils/admob.js";
import { initBilling } from "./utils/billing.js";
import { CATEGORIES } from "./data/habits.js";
import "./App.css";

function uid() { return Math.random().toString(36).slice(2, 9); }

function getTodayLabel() {
  return new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

export default function App() {
  const [habits, setHabits] = useState(getHabits);
  const [premium, setPremiumState] = useState(isPremium);
  const [activeCategory, setActiveCategory] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editHabit, setEditHabit] = useState(null);
  const [statsHabit, setStatsHabit] = useState(null);
  const [noteHabit, setNoteHabit] = useState(null);
  const [showPremium, setShowPremium] = useState(false);
  const [showBluetooth, setShowBluetooth] = useState(false);
  const [showCoach, setShowCoach] = useState(false);
  const [showMood, setShowMood] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showLegacy, setShowLegacy] = useState(false);
  const [showImpact, setShowImpact] = useState(false);
  const [shieldToast, setShieldToast] = useState(null); // habit that earned a shield
  const [btConnected, setBtConnected] = useState(false);
  const [moodDone, setMoodDone] = useState(() => !!getTodayMood());
  const [completedToday, setCompletedToday] = useState(0);
  const [tick, setTick] = useState(0);

  // On mount: init notifications + attempt BT reconnect
  useEffect(() => {
    createNotificationChannel();
    if (getSavedDevice()) {
      reconnect(() => setBtConnected(false)).then((r) => setBtConnected(r.ok));
    }
    // Init AdMob + show banner if free user
    initAdMob().then(() => {
      if (!isPremium()) showBannerAd();
    });
    // Init Play Billing
    initBilling(() => {
      setPremiumState(true);
      hideBannerAd();
    });
  }, []);

  // Listen for "openPremium" events from child components / ad banner
  useEffect(() => {
    const h = () => setShowPremium(true);
    document.addEventListener("openPremium", h);
    return () => document.removeEventListener("openPremium", h);
  }, []);

  const refreshCompletedCount = useCallback(() => {
    const today = dateKey();
    const completions = getCompletions();
    const todayDone = completions[today] || [];
    const count = habits.filter((h) => todayDone.some((c) => c.habitId === h.id)).length;
    setCompletedToday(count);
  }, [habits]);

  useEffect(() => { refreshCompletedCount(); }, [refreshCompletedCount, tick]);

  function handleUpdate() { setTick((t) => t + 1); }

  async function handleAddHabit(data) {
    const habit = {
      id: uid(),
      frequency: "daily",
      category: "health",
      customDays: [],
      reminderEnabled: false,
      reminderTime: "08:00",
      ...data,
      createdAt: Date.now(),
    };
    const updated = [...habits, habit];
    setHabits(updated);
    saveHabits(updated);
    if (habit.reminderEnabled) await scheduleHabitReminder(habit);
  }

  async function handleEditSave(updated) {
    const list = habits.map((h) => (h.id === updated.id ? updated : h));
    setHabits(list);
    saveHabits(list);
    if (updated.reminderEnabled) {
      await scheduleHabitReminder(updated);
    } else {
      await cancelHabitReminder(updated.id);
    }
    handleUpdate();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this habit? All progress will be lost.")) return;
    const list = habits.filter((h) => h.id !== id);
    setHabits(list);
    saveHabits(list);
    await cancelHabitReminder(id);
  }

  function handlePremiumUpgrade() {
    setPremiumState(true);
    hideBannerAd();
    handleUpdate();
  }

  async function handleHabitCompleted() {
    handleUpdate();
    if (isConnected()) await sendHabitAlert();
  }

  // Guard premium-only features
  function openPremiumFeature(fn) {
    if (!premium) { setShowPremium(true); return; }
    fn();
  }

  const visibleHabits = activeCategory === "all"
    ? habits
    : habits.filter((h) => h.category === activeCategory);

  const progress = habits.length > 0 ? (completedToday / habits.length) * 100 : 0;
  const allDoneToday = habits.length > 0 && completedToday === habits.length;

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="app-header">
        <div className="header-row">
          <div>
            <h1 className="app-title">StreakMaster</h1>
            <p className="app-date">{getTodayLabel()}</p>
          </div>
          <div className="header-actions">
            <button
              className={`btn-icon-header ${btConnected ? "btn-icon-header--active" : ""}`}
              onClick={() => setShowBluetooth(true)}
              title={btConnected ? "Watch connected" : "Connect watch"}
            >
              <Bluetooth size={16} />
              {btConnected && <span className="bt-dot" />}
            </button>
            <button
              className={`btn-crown ${premium ? "btn-crown--active" : ""}`}
              onClick={() => !premium && setShowPremium(true)}
            >
              <Crown size={16} />
              <span>{premium ? "Premium" : "Upgrade"}</span>
            </button>
          </div>
        </div>

        {habits.length > 0 && (
          <div className="progress-wrap">
            <div className="progress-meta">
              <span>
                {allDoneToday
                  ? "🎉 All habits done today!"
                  : `${completedToday} of ${habits.length} done`}
              </span>
              <span className="progress-pct">{Math.round(progress)}%</span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${allDoneToday ? "progress-fill--complete" : ""}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {/* ── Quick action toolbar (premium features) ── */}
      {habits.length > 0 && (
        <div className="quick-bar">
          <button
            className={`quick-btn ${moodDone ? "quick-btn--done" : ""}`}
            onClick={() => openPremiumFeature(() => setShowMood(true))}
          >
            <SmilePlus size={15} />
            <span>{moodDone ? "Mood ✓" : "Mood"}</span>
            {!premium && <span className="quick-lock">✨</span>}
          </button>
          <button
            className="quick-btn"
            onClick={() => openPremiumFeature(() => setShowCoach(true))}
          >
            <Sparkles size={15} />
            <span>AI Coach</span>
            {!premium && <span className="quick-lock">✨</span>}
          </button>
          <button
            className="quick-btn"
            onClick={() => openPremiumFeature(() => setShowImpact(true))}
          >
            <TrendingUp size={15} />
            <span>Impact</span>
            {!premium && <span className="quick-lock">✨</span>}
          </button>
          <button
            className="quick-btn"
            onClick={() => openPremiumFeature(() => setShowLegacy(true))}
          >
            <Award size={15} />
            <span>Legacy</span>
            {!premium && <span className="quick-lock">✨</span>}
          </button>
          <button
            className="quick-btn"
            onClick={() => openPremiumFeature(() => setShowShare(true))}
          >
            <Share2 size={15} />
            <span>Share</span>
            {!premium && <span className="quick-lock">✨</span>}
          </button>
        </div>
      )}

      {/* ── Category filter tabs ── */}
      {habits.length > 0 && (
        <div className="category-tabs">
          {CATEGORIES.map((cat) => {
            const count = cat.id === "all"
              ? habits.length
              : habits.filter((h) => h.category === cat.id).length;
            if (count === 0 && cat.id !== "all") return null;
            return (
              <button
                key={cat.id}
                className={`cat-tab ${activeCategory === cat.id ? "cat-tab--active" : ""}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.icon} {cat.label}
                {count > 0 && <span className="cat-count">{count}</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* ── Habits list ── */}
      <main className="app-main">
        {habits.length === 0 ? (
          <div className="empty-state">
            <div className="empty-emoji">🏆</div>
            <h2>Start your first habit</h2>
            <p>Small daily actions lead to big life changes. Add your first habit below.</p>
            <button className="btn-primary btn-lg" onClick={() => setShowAdd(true)}>
              <Plus size={18} />
              Add Habit
            </button>
          </div>
        ) : visibleHabits.length === 0 ? (
          <div className="empty-state empty-state--sm">
            <p>No habits in this category yet.</p>
            <button className="btn-outline" onClick={() => setShowAdd(true)}>+ Add one</button>
          </div>
        ) : (
          <div className="habits-list">
            {visibleHabits.map((habit) => (
              <HabitCard
                key={`${habit.id}-${tick}`}
                habit={habit}
                isPremium={premium}
                onUpdate={handleHabitCompleted}
                onDelete={handleDelete}
                onViewStats={(h) => setStatsHabit(h)}
                onEdit={(h) => setEditHabit(h)}
                onNote={(h) => setNoteHabit(h)}
                onShieldEarned={(h) => {
                  setShieldToast(h);
                  setTimeout(() => setShieldToast(null), 3000);
                }}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── FAB ── */}
      {habits.length > 0 && (
        <button className="fab" onClick={() => setShowAdd(true)} aria-label="Add habit">
          <Plus size={26} strokeWidth={2.5} />
        </button>
      )}

      {/* ── Ad banner (free users) ── */}
      <AdBanner isPremium={premium} onUpgrade={() => setShowPremium(true)} />

      {/* ── Modals ── */}
      {showAdd && (
        <AddHabitModal
          onClose={() => setShowAdd(false)}
          onAdd={handleAddHabit}
          isPremium={premium}
        />
      )}
      {editHabit && (
        <EditHabitModal
          habit={editHabit}
          isPremium={premium}
          onClose={() => setEditHabit(null)}
          onSave={handleEditSave}
        />
      )}
      {statsHabit && (
        <StatsModal
          habit={statsHabit}
          isPremium={premium}
          onClose={() => setStatsHabit(null)}
          onUpdate={handleUpdate}
        />
      )}
      {noteHabit && (
        <NoteModal
          habit={noteHabit}
          onClose={() => { setNoteHabit(null); handleUpdate(); }}
        />
      )}
      {showPremium && (
        <PremiumModal
          onClose={() => setShowPremium(false)}
          onUpgrade={handlePremiumUpgrade}
        />
      )}
      {showBluetooth && (
        <BluetoothModal
          onClose={() => {
            setShowBluetooth(false);
            setBtConnected(isConnected());
          }}
        />
      )}
      {showCoach && (
        <AICoachModal onClose={() => setShowCoach(false)} />
      )}
      {showMood && (
        <MoodCheckIn
          onClose={() => setShowMood(false)}
          onSave={() => setMoodDone(true)}
        />
      )}
      {showShare && (
        <ShareModal onClose={() => setShowShare(false)} />
      )}
      {showLegacy && (
        <LegacyModal onClose={() => setShowLegacy(false)} />
      )}
      {showImpact && (
        <ImpactModal onClose={() => setShowImpact(false)} />
      )}

      {/* Shield earned toast */}
      {shieldToast && (
        <div className="shield-toast">
          🛡️ Shield earned! <strong>{shieldToast.icon} {shieldToast.name}</strong> — one miss protected.
        </div>
      )}
    </div>
  );
}
