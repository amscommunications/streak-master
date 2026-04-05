// ─────────────────────────────────────────────
// Store Detection — selected at BUILD TIME via VITE_STORE env var
//
// Build commands (see package.json):
//   npm run android:google   → Google Play Store
//   npm run android:amazon   → Amazon Appstore
//   npm run android:samsung  → Samsung Galaxy Store
//   npm run android:huawei   → Huawei AppGallery
//   npm run android:aptoide  → Aptoide
// ─────────────────────────────────────────────

export const STORE = import.meta.env.VITE_STORE ?? "google";

export const Stores = {
  GOOGLE:  "google",
  AMAZON:  "amazon",
  SAMSUNG: "samsung",
  HUAWEI:  "huawei",
  APTOIDE: "aptoide",
  FIRETV:  "firetv", // Fire TV + Fire Tablet — uses Amazon billing
};

export const isGoogle  = () => STORE === Stores.GOOGLE;
export const isAmazon  = () => STORE === Stores.AMAZON || STORE === Stores.FIRETV;
export const isSamsung = () => STORE === Stores.SAMSUNG;
export const isHuawei  = () => STORE === Stores.HUAWEI;
export const isAptoide = () => STORE === Stores.APTOIDE;
export const isFireTV  = () => STORE === Stores.FIRETV;

// Billing platform groupings
// Google Play Billing API works for: Google, Samsung (IAP 6.0+ compatible), Aptoide
export const usesPlayBilling   = () => isGoogle() || isSamsung() || isAptoide();
export const usesAmazonBilling = () => isAmazon(); // includes Fire TV
export const usesHuaweiBilling = () => isHuawei();

// AdMob works on all stores except HMS-only Huawei devices
// (Huawei devices with GMS still work fine with AdMob)
export const usesAdMob = () => !isHuawei();

// Store display names (for UI messaging like "Buy on Amazon")
export const STORE_NAMES = {
  google:  "Google Play",
  amazon:  "Amazon Appstore",
  samsung: "Samsung Galaxy Store",
  huawei:  "Huawei AppGallery",
  aptoide: "Aptoide",
  firetv:  "Amazon Fire TV",
};
export const storeName = () => STORE_NAMES[STORE] ?? "App Store";
