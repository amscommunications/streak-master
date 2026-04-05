# StreakMaster — Multi-Store Deployment Guide

All five stores are **free to publish on** (no $25 fee).
You can earn via AdMob ads + in-app purchases on every store.

---

## Quick Reference

| Store              | Account Cost | IAP Support | Ads       | APK/AAB  |
|--------------------|-------------|-------------|-----------|----------|
| Google Play        | $25 one-time | Full        | AdMob     | AAB      |
| Amazon Appstore    | **Free**     | Lifetime only | AdMob   | APK      |
| Samsung Galaxy     | **Free**     | Full        | AdMob     | APK/AAB  |
| Huawei AppGallery  | **Free**     | Full (HMS)  | Huawei Ads| APK      |
| Aptoide            | **Free**     | Full        | AdMob     | APK      |

---

## Build Commands

```bash
# Install dependencies once
npm install

# Build + open Android Studio for each store
npm run android:google   # Google Play
npm run android:amazon   # Amazon Appstore
npm run android:samsung  # Samsung Galaxy Store
npm run android:huawei   # Huawei AppGallery
npm run android:aptoide  # Aptoide

# Build web assets only (no Android Studio)
npm run build:google
npm run build:amazon
# etc.
```

In Android Studio, select the matching flavor before building:
- Build Variants panel → set Active Build Variant to `googleRelease`, `amazonRelease`, etc.

---

## 1. Amazon Appstore — Free

### Console Setup
1. Create account: **developer.amazon.com** (free)
2. Add New App → Android → upload APK
3. Go to **In-App Items** → Add New Item:
   - Title: `StreakMaster Premium`
   - Product ID: `premium_lifetime`
   - Type: **Entitlement** (= permanent, non-consumable)
   - Price: $4.99

> Note: Amazon does not support subscriptions via `cordova-plugin-purchase`.
> The billing code automatically hides the monthly option when `VITE_STORE=amazon`.

### Build Steps
```bash
npm run build:amazon
npx cap sync android
```
In Android Studio: Build → Generate Signed **APK** (Amazon requires APK, not AAB)
- Flavor: `amazon` → Build Type: `release`

### Testing IAP
- Install Amazon Appstore on your Android device
- Use Amazon's **App Tester** app for local IAP testing (no need to publish first)
- Download App Tester: amazon.com/gp/mas/dl/android

---

## 2. Samsung Galaxy Store — Free

### Console Setup
1. Create account: **seller.samsungapps.com** (free)
2. Add New Application → Android
3. Go to **In-App Purchase** tab:
   - Add Item: `premium_lifetime` — Type: One-time — Price: $4.99
   - Add Item: `premium_monthly` — Type: Subscription — Price: $1.99/month

Samsung IAP 6.0+ is **compatible with the Google Play Billing API**, so the same
`cordova-plugin-purchase` with `GOOGLE_PLAY` platform works on Samsung Galaxy Store.

### Build Steps
```bash
npm run build:samsung
npx cap sync android
```
In Android Studio: Build → Generate Signed APK or AAB
- Flavor: `samsung` → Build Type: `release`

Samsung accepts both APK and AAB.

### Testing IAP
- Samsung IAP sandbox: set `isSandbox: true` in Samsung Seller Portal
- Test on a real Samsung device with Samsung Galaxy Store installed

---

## 3. Huawei AppGallery — Free

Huawei has its own ecosystem (HMS = Huawei Mobile Services) instead of Google Play Services.
This requires a one-time native SDK setup.

### One-Time Native Setup

**Step 1 — Install HMS IAP plugin:**
```bash
npm install @hmscore/cordova-plugin-hms-iap
npx cap sync android
```

**Step 2 — Add HMS repository** to `android/build.gradle`:
```gradle
allprojects {
    repositories {
        google()
        mavenCentral()
        maven { url 'https://developer.huawei.com/repo/' }  // ADD THIS
    }
}
```

**Step 3 — HMS IAP dependency** is already in `android/app/build.gradle`
under `huaweiImplementation`. It only applies to the Huawei flavor build.

**Step 4 — Download config file:**
- AppGallery Connect → My Projects → [Your Project] → Project Settings
- Download `agconnect-services.json`
- Place it in `android/app/agconnect-services.json`

**Step 5 — Apply HMS plugin** in `android/app/build.gradle` (add after the try/catch block):
```gradle
if (getGradle().getStartParameter().getTaskRequests().toString().contains("Huawei")) {
    apply plugin: 'com.huawei.agconnect'
}
```

And in `android/build.gradle` → `buildscript.dependencies`:
```gradle
classpath 'com.huawei.agconnect:agcp:1.9.1.301'
```

### Console Setup
1. Create account: **developer.huawei.com** (free)
2. AppGallery Connect → My Apps → New App → Android
3. Go to **Operate** → **Products** → Add Products:
   - Product ID: `premium_lifetime` — Type: Non-consumable — Price: $4.99
   - Product ID: `premium_monthly` — Type: Subscription — Price: $1.99/month

### Build Steps
```bash
npm run build:huawei
npx cap sync android
```
In Android Studio: Build → Generate Signed APK
- Flavor: `huawei` → Build Type: `release`

Huawei AppGallery requires APK (not AAB).

### AdMob on Huawei
On HMS-only devices (no Google), AdMob will not load.
To monetize Huawei users with ads, register at:
**ads.huawei.com** → Create App → Get Ad Unit ID
Then replace `showBannerAd()` in `admob.js` with Huawei Ads SDK calls
for the Huawei flavor (or serve no ads and rely on IAP revenue only).

---

## 4. Aptoide — Free

Aptoide is a large alternative Android marketplace (~300M users).
It uses the same Google Play Billing API, so no code changes needed.

### Console Setup
1. Create account: **distribute.aptoide.com** (free)
2. Upload App → Android APK
3. In-App Billing is inherited from the APK — same product IDs work

### Build Steps
```bash
npm run build:aptoide
npx cap sync android
```
In Android Studio: Build → Generate Signed APK
- Flavor: `aptoide` → Build Type: `release`

### IAP on Aptoide
Aptoide uses their own billing server but accepts the Google Play Billing API format.
The `cordova-plugin-purchase` `GOOGLE_PLAY` platform works with Aptoide.

---

## Signing (All Stores)

Each store needs a signed APK/AAB. **Use the same keystore for all stores.**

```bash
# Generate keystore (one-time only — KEEP THIS FILE SAFE)
keytool -genkeypair -v \
  -keystore streakmaster-release.jks \
  -keyalg RSA -keysize 2048 \
  -validity 10000 \
  -alias streakmaster
```

In Android Studio: Build → Generate Signed Bundle/APK → Use existing keystore

Store the keystore and passwords somewhere safe — you can never change it after publishing.

---

## AdMob Setup (Google, Amazon, Samsung, Aptoide)

The same AdMob account and ad unit IDs work on all non-Huawei stores.

1. Go to **admob.google.com** → Add App → Android
2. Get your **App ID**: `ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX`
3. Add to `android/app/src/main/AndroidManifest.xml` (uncomment the existing placeholder):
   ```xml
   <meta-data
       android:name="com.google.android.gms.ads.APPLICATION_ID"
       android:value="ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"/>
   ```
4. Get your **Banner Ad Unit ID** and replace the test ID in `src/utils/admob.js`:
   ```js
   BANNER: "ca-app-pub-XXXXXXXX/XXXXXXXX",
   ```

---

## Revenue Expectations

| Store          | Downloads potential | AdMob RPM | IAP conversion |
|----------------|--------------------|-----------| ---------------|
| Amazon         | Medium             | $1–3      | 1–3%           |
| Samsung Galaxy | High (200M devices)| $1–4      | 1–3%           |
| Huawei         | High (Asia/Europe) | HMS Ads   | 1–2%           |
| Aptoide        | Medium             | $0.5–2    | 0.5–1%         |

Combined, these 4 free stores can match or exceed Google Play reach in many regions.
