// ─────────────────────────────────────────────
// Google AdMob Integration
// Plugin: @capacitor-community/admob
//
// SETUP:
// 1. Go to admob.google.com → Create App → Android
// 2. Get your App ID (ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX)
// 3. Add to android/app/src/main/AndroidManifest.xml:
//    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID"
//               android:value="ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"/>
// 4. Replace TEST IDs below with your real ad unit IDs before releasing
// ─────────────────────────────────────────────

// Use TEST IDs during development — replace before publishing
const AD_UNITS = {
  // Test IDs (safe to use during development)
  BANNER:        "ca-app-pub-3940256099942544/6300978111",
  INTERSTITIAL:  "ca-app-pub-3940256099942544/1033173712",
  REWARDED:      "ca-app-pub-3940256099942544/5224354917",

  // TODO: Replace with your real IDs from AdMob console before publishing
  // BANNER:       "ca-app-pub-XXXXXXXX/XXXXXXXX",
  // INTERSTITIAL: "ca-app-pub-XXXXXXXX/XXXXXXXX",
  // REWARDED:     "ca-app-pub-XXXXXXXX/XXXXXXXX",
};

let AdMob = null;
let bannerShowing = false;

async function getPlugin() {
  if (AdMob) return AdMob;
  try {
    const mod = await import("@capacitor-community/admob");
    AdMob = mod.AdMob;
  } catch {
    AdMob = null;
  }
  return AdMob;
}

export async function initAdMob() {
  const plugin = await getPlugin();
  if (!plugin) return;
  try {
    await plugin.initialize({
      requestTrackingAuthorization: false,
      testingDevices: [],
      initializeForTesting: false,
    });
  } catch (e) {
    console.warn("[AdMob] init failed:", e.message);
  }
}

// Show bottom banner ad (for free users only)
export async function showBannerAd() {
  const plugin = await getPlugin();
  if (!plugin || bannerShowing) return;
  try {
    await plugin.showBanner({
      adId: AD_UNITS.BANNER,
      adSize: "BANNER",
      position: "BOTTOM_CENTER",
      margin: 0,
      isTesting: false,
    });
    bannerShowing = true;
  } catch (e) {
    console.warn("[AdMob] banner failed:", e.message);
  }
}

// Remove banner (called when user upgrades to premium)
export async function hideBannerAd() {
  const plugin = await getPlugin();
  if (!plugin || !bannerShowing) return;
  try {
    await plugin.removeBanner();
    bannerShowing = false;
  } catch {}
}
