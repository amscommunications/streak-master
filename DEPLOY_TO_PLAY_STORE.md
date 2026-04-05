# Deploy StreakMaster to Google Play Store
## Complete Step-by-Step Guide

---

## PHASE 1 — Install Required Tools

### 1.1 Install Android Studio
- Download: https://developer.android.com/studio
- During install, make sure to check:
  - ✅ Android SDK
  - ✅ Android SDK Platform
  - ✅ Android Virtual Device (emulator)

### 1.2 Install JDK 17
- Download: https://adoptium.net (Temurin 17 LTS)
- After install, verify: `java -version` → should show 17.x

### 1.3 Set environment variables (Windows)
Add to System Environment Variables:
```
ANDROID_HOME = C:\Users\<YourName>\AppData\Local\Android\Sdk
JAVA_HOME    = C:\Program Files\Eclipse Adoptium\jdk-17...
```
Add to PATH:
```
%ANDROID_HOME%\tools
%ANDROID_HOME%\platform-tools
```

---

## PHASE 2 — Build the App

### 2.1 Build the web app
```bash
cd streak-master
npm run build
```

### 2.2 Sync to Android
```bash
npx cap sync android
```

### 2.3 Open in Android Studio
```bash
npx cap open android
```
This opens the `android/` folder in Android Studio.

---

## PHASE 3 — Create App Icon & Assets

### 3.1 App Icon
- Create a 1024×1024 PNG icon (your logo)
- In Android Studio: right-click `app/res` → New → Image Asset
- Set Foreground Layer to your icon
- This generates all required sizes automatically

### 3.2 Play Store Assets (prepare separately)
| Asset | Size | Required |
|---|---|---|
| App icon | 512×512 PNG | ✅ |
| Feature graphic | 1024×500 PNG | ✅ |
| Phone screenshots | Min 2, max 8 | ✅ |
| Short description | Max 80 chars | ✅ |
| Full description | Max 4000 chars | ✅ |

---

## PHASE 4 — Setup AdMob (Ads)

### 4.1 Create AdMob Account
1. Go to: https://admob.google.com
2. Sign in with your Google account
3. Click **Add App** → Android → Enter "StreakMaster"
4. Copy your **App ID**: `ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX`

### 4.2 Create Ad Units
In AdMob → StreakMaster → Add Ad Unit:
- **Banner Ad** → Name: "Bottom Banner" → Copy Ad Unit ID
- Save both IDs

### 4.3 Add App ID to AndroidManifest.xml
File: `android/app/src/main/AndroidManifest.xml`
Add inside `<application>` tag:
```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"/>
```

### 4.4 Update your Ad Unit IDs in code
File: `src/utils/admob.js`
Replace the TEST IDs with your real IDs:
```js
const AD_UNITS = {
  BANNER: "ca-app-pub-XXXXXXXX/XXXXXXXX",  // ← your real banner ID
};
```

### 4.5 Wire AdMob into App.jsx
```js
// Add to App.jsx imports
import { initAdMob, showBannerAd, hideBannerAd } from "./utils/admob.js";

// In useEffect on mount:
useEffect(() => {
  initAdMob();
  if (!isPremium()) showBannerAd();
}, []);

// When user upgrades to premium:
function handlePremiumUpgrade() {
  hideBannerAd();
  setPremiumState(true);
}
```

---

## PHASE 5 — Setup Google Play Billing (In-App Purchases)

### 5.1 Create Google Play Console Account
- Go to: https://play.google.com/console
- One-time fee: **$25 USD**
- Fill in developer profile

### 5.2 Create Your App
1. Play Console → **Create app**
2. App name: "StreakMaster - Habit Tracker"
3. Default language: English
4. App type: App
5. Free or paid: Free (monetization via IAP)

### 5.3 Upload your first APK/AAB (needed before creating products)
You must upload at least to **Internal Testing** before products can be tested.
(Do Phase 6 first, then come back here)

### 5.4 Create In-App Products
Play Console → Your App → **Monetize** → **Products** → **In-app products**

**Product 1 — Lifetime:**
| Field | Value |
|---|---|
| Product ID | `premium_lifetime` |
| Name | StreakMaster Premium (Lifetime) |
| Description | Unlock all premium features forever |
| Price | $4.99 |
| Type | One-time (Managed product) |
| Status | Active |

**Product 2 — Monthly Subscription:**
Play Console → **Monetize** → **Subscriptions**
| Field | Value |
|---|---|
| Product ID | `premium_monthly` |
| Name | StreakMaster Premium |
| Description | Full access, billed monthly |
| Base plan price | $1.99/month |
| Free trial | 7 days |
| Status | Active |

---

## PHASE 6 — Build Signed APK/AAB

### 6.1 Generate a Keystore (ONE TIME — store it safely!)
In Android Studio: **Build → Generate Signed Bundle/APK**
1. Choose: **Android App Bundle** (.aab) ← required for Play Store
2. Click **Create new...** keystore
3. Fill in:
   - Key store path: `C:\keys\streakmaster.jks`
   - Password: (strong password — SAVE THIS, never lose it)
   - Key alias: `streakmaster`
   - Validity: 25 years
   - Name, Organization, etc.
4. Click OK → Next → **Release** → Finish

⚠️ **CRITICAL: Back up your keystore file (.jks) and password somewhere safe.**
If you lose it, you can NEVER update your app on Play Store.

### 6.2 Your .aab file location
After build completes:
```
android/app/release/app-release.aab
```

---

## PHASE 7 — Upload to Play Store

### 7.1 Internal Testing (first upload)
1. Play Console → Testing → **Internal Testing** → Create new release
2. Upload your `app-release.aab`
3. Add testers (your own Gmail)
4. Save and **review** → **Start rollout to Internal Testing**

### 7.2 Test in-app purchases
- Add yourself as a tester in: Monetize → Testers
- Install via the internal testing link on your phone
- Test the purchase flow (test purchases won't charge real money)

### 7.3 Production Release
When ready:
1. Play Console → **Production** → Create new release
2. Upload the same .aab
3. Fill in:
   - Release notes
   - Content rating questionnaire
   - Target audience
   - Privacy policy URL (required — create one at app-privacy-policy-generator.firebaseapp.com)
4. Submit for review

**Google review time:** 2–7 business days for first submission.

---

## PHASE 8 — App Store Listing

### 8.1 Required fields
Play Console → **Store Presence** → **Main Store Listing**:

**Short description (80 chars):**
```
Build powerful daily habits. Track streaks. Reach your goals.
```

**Full description (4000 chars max):**
```
StreakMaster is the most powerful habit tracker built for real life.

✅ Track unlimited daily habits
🔥 Build streaks and never break the chain
📊 Beautiful statistics and 90-day heatmap
🤖 AI Coach that analyses your patterns
😊 Daily mood & energy check-in
📈 Habit Impact Analysis — see what actually moves your mood
⌚ Bluetooth watch vibration alerts
🔔 Custom daily reminders per habit
🛡️ Streak Shields — protect your streak from one missed day
📅 Retroactive editing — log days you forgot
🏆 Legacy Mode — see your all-time totals

PREMIUM — $4.99 one-time or $1.99/month:
• No ads
• AI Coach insights
• 90-day heatmap
• Flexible schedules (3x per week, weekdays, custom)
• Grace days + Streak Shields
• Notes on completions
• Habit Impact Analysis
• Legacy all-time stats
• Smartwatch vibration
• CSV data export
```

### 8.2 Category
- Primary: Health & Fitness
- Tags: Productivity, Lifestyle

### 8.3 Content Rating
- Complete the questionnaire
- StreakMaster should rate: **Everyone**

---

## PHASE 9 — Privacy Policy (REQUIRED)

Google requires a privacy policy for apps.

### 9.1 Quick option (free)
Go to: https://app-privacy-policy-generator.firebaseapp.com
Fill in:
- App name: StreakMaster
- Developer: Your name
- Contact email: your email
- Data collected: Usage data (habit completions), No personal data sold

Host it on GitHub Pages (free):
1. GitHub → New repo → `streakmaster-privacy`
2. Add `index.html` with the generated policy
3. Settings → Pages → Deploy from main
4. URL: `https://yourusername.github.io/streakmaster-privacy`

---

## REVENUE EXPECTATIONS

| Metric | Estimate |
|---|---|
| Downloads needed for $100/month | ~500-1000 active users |
| AdMob RPM (Revenue per 1000 impressions) | $1–5 |
| Premium conversion rate | 2–5% of active users |
| With 5,000 monthly users | $50–300/month ads + $50–200/month premium |
| With 50,000 monthly users | $500–3000/month ads + $500–2000/month premium |

**Revenue accelerators:**
- ASO (App Store Optimization) — use keywords in title/description
- Answer every review (Google boosts apps with active developers)
- Update app monthly (signals active development)
- TikTok/Instagram short demos (habit tracking is very viral content)

---

## QUICK CHECKLIST

Before submitting to Play Store:
- [ ] Replace AdMob TEST IDs with real IDs in `src/utils/admob.js`
- [ ] Add AdMob App ID to `AndroidManifest.xml`
- [ ] Create in-app products in Play Console (IDs must match `billing.js`)
- [ ] Generate and safely back up keystore (.jks file)
- [ ] Build signed .aab in Release mode
- [ ] Upload to Internal Testing first — test purchases
- [ ] Add privacy policy URL
- [ ] Fill in Play Store listing (icon, screenshots, descriptions)
- [ ] Complete content rating questionnaire
- [ ] Submit for review

---

## COMMANDS REFERENCE

```bash
# Build web app
npm run build

# Sync to Android + open Android Studio
npm run android

# Just sync (no Android Studio)
npx cap sync android

# Check Capacitor plugins
npx cap doctor
```
