# StreakMaster — Monetization Guide

## Revenue Streams

### 1. Google AdMob (Free Users)
- Plugin: `@capacitor-community/admob`
- Banner ad at bottom (tasteful, non-intrusive)
- **DO NOT** use interstitials/rewarded ads — users hate them
- Expected: $1–5 RPM (per 1,000 impressions)

### 2. Premium ($4.99 one-time OR $1.99/month)
- Plugin: `@capacitor-community/in-app-purchases-2`
- One-time price is the TOP request from users — prioritize it
- Monthly option for users who prefer subscriptions

### What premium unlocks
| Feature | Why users pay for it |
|---------|---------------------|
| No ads | Top reason to upgrade |
| 90-day heatmap | Power users love data |
| Flexible schedules | "3x per week" is #2 most wanted feature |
| Grace days | Reduces streak anxiety |
| Retroactive editing | "I forgot to log" — very common |
| Notes on completions | Journal-style tracking |
| CSV export | Data ownership |

## Free Tier Strategy
- **Unlimited habits** (do NOT cap at 3-7 — users leave immediately)
- Full daily tracking, current streak, last 7 days
- Only analytics/quality-of-life features behind paywall
- Optimal paywall trigger: after 14+ days of use

## Play Store Setup
1. Create Google Play Console account ($25 one-time fee)
2. Set up in-app products:
   - `premium_lifetime` — $4.99 (managed product)
   - `premium_monthly` — $1.99/month (subscription)
3. Link AdMob account for ads

## Commands
```bash
# Dev server
npm run dev

# Build + sync to Android + open Android Studio
npm run android

# Just build
npm run build

# Sync web to Android without opening Android Studio
npx cap sync android
```

## Publishing Checklist
- [ ] Replace AdMob unit IDs in AdBanner.jsx
- [ ] Integrate @capacitor-community/in-app-purchases-2 for real billing
- [ ] Generate signed APK/AAB in Android Studio
- [ ] Create Play Store listing with screenshots
- [ ] Set up privacy policy URL
- [ ] Add app icon (512×512 PNG)
- [ ] Add feature graphic (1024×500 PNG)
