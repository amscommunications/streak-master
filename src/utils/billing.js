// ─────────────────────────────────────────────
// Multi-Store In-App Purchases
//
// Store            │ Billing backend
// ─────────────────┼──────────────────────────────────────────
// Google Play      │ cordova-plugin-purchase (GOOGLE_PLAY)
// Samsung Galaxy   │ cordova-plugin-purchase (GOOGLE_PLAY) *
// Aptoide          │ cordova-plugin-purchase (GOOGLE_PLAY) *
// Amazon Appstore  │ cordova-plugin-purchase (AMAZON_APPSTORE)
// Huawei Gallery   │ HMS IAP (@hmscore/cordova-plugin-hms-iap)
//
// * Samsung IAP 6.0+ and Aptoide are compatible with Google Play Billing API.
//
// PRODUCT IDs — configure in EACH store's developer console:
//   "premium_lifetime" — One-time / Non-consumable — $4.99
//   "premium_monthly"  — Subscription              — $1.99/month (not on Amazon)
// ─────────────────────────────────────────────

import { STORE, usesPlayBilling, usesAmazonBilling, usesHuaweiBilling } from "./storeDetect.js";
import { setPremium } from "./storage.js";

export const PRODUCTS = {
  LIFETIME: "premium_lifetime",
  MONTHLY:  "premium_monthly",
};

// Amazon Appstore does not support subscriptions via cordova-plugin-purchase
export const monthlyAvailable = () => !usesAmazonBilling();

// ─── Google Play / Samsung Galaxy Store / Aptoide ────────────────────────────
// CONSOLE SETUP:
//   Google Play → play.google.com/console → Monetize → Products
//   Samsung     → seller.samsungapps.com  → App Info → In-App Purchase
//   Aptoide     → distribute.aptoide.com  → App page → In-App Billing
// ─────────────────────────────────────────────────────────────────────────────

async function initPlayBilling(onPurchaseSuccess) {
  if (!window.CdvPurchase) {
    console.log("[Billing] CdvPurchase not available — skipping (browser mode)");
    return;
  }

  const { store, ProductType, Platform } = window.CdvPurchase;

  store.register([
    { id: PRODUCTS.LIFETIME, type: ProductType.NON_CONSUMABLE,    platform: Platform.GOOGLE_PLAY },
    { id: PRODUCTS.MONTHLY,  type: ProductType.PAID_SUBSCRIPTION, platform: Platform.GOOGLE_PLAY },
  ]);

  store.when()
    .approved((t) => t.verify())
    .verified((r) => r.finish())
    .finished((t) => {
      if (t.products.some((p) => p.id === PRODUCTS.LIFETIME || p.id === PRODUCTS.MONTHLY)) {
        setPremium(true);
        onPurchaseSuccess?.();
      }
    })
    .expired((s) => {
      if (s.id === PRODUCTS.MONTHLY) setPremium(false);
    });

  await store.initialize([Platform.GOOGLE_PLAY]);
}

async function purchasePlayProduct(productId) {
  if (!window.CdvPurchase) return { ok: false, error: "Billing not available in browser" };
  const { store, Platform } = window.CdvPurchase;
  const offer = store.get(productId, Platform.GOOGLE_PLAY)?.getOffer();
  if (!offer) return { ok: false, error: "Product not found — publish to internal testing track first" };
  try {
    await offer.order();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

// ─── Amazon Appstore ──────────────────────────────────────────────────────────
// Subscriptions NOT supported via CdvPurchase on Amazon — lifetime only.
//
// CONSOLE SETUP (developer.amazon.com):
//   My Apps → [Your App] → In-App Items → Add New
//   Title: "StreakMaster Premium"   Product ID: "premium_lifetime"
//   Type: Entitlement (non-consumable)   Price: $4.99
// ─────────────────────────────────────────────────────────────────────────────

async function initAmazonBilling(onPurchaseSuccess) {
  if (!window.CdvPurchase) {
    console.log("[Billing] CdvPurchase not available — skipping (browser mode)");
    return;
  }

  const { store, ProductType, Platform } = window.CdvPurchase;

  store.register([
    { id: PRODUCTS.LIFETIME, type: ProductType.NON_CONSUMABLE, platform: Platform.AMAZON_APPSTORE },
  ]);

  store.when()
    .approved((t) => t.verify())
    .verified((r) => r.finish())
    .finished((t) => {
      if (t.products.some((p) => p.id === PRODUCTS.LIFETIME)) {
        setPremium(true);
        onPurchaseSuccess?.();
      }
    });

  await store.initialize([Platform.AMAZON_APPSTORE]);
}

async function purchaseAmazonProduct(productId) {
  if (!window.CdvPurchase) return { ok: false, error: "Billing not available in browser" };
  if (productId === PRODUCTS.MONTHLY) {
    return { ok: false, error: "Monthly subscription not available on Amazon — please choose Lifetime." };
  }
  const { store, Platform } = window.CdvPurchase;
  const offer = store.get(PRODUCTS.LIFETIME, Platform.AMAZON_APPSTORE)?.getOffer();
  if (!offer) return { ok: false, error: "Product not found in Amazon Appstore" };
  try {
    await offer.order();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

// ─── Huawei AppGallery (HMS IAP) ──────────────────────────────────────────────
// Requires HMS Core. JS bridge exposed as window.HMSInAppPurchases by
// @hmscore/cordova-plugin-hms-iap Cordova plugin.
//
// ONE-TIME NATIVE SETUP:
//   1. npm install @hmscore/cordova-plugin-hms-iap
//   2. npx cap sync android
//   3. android/build.gradle → allprojects.repositories:
//        maven { url 'https://developer.huawei.com/repo/' }
//   4. android/app/build.gradle → dependencies:
//        huaweiImplementation 'com.huawei.hms:iap:6.10.0.300'
//   5. Download agconnect-services.json from AppGallery Connect
//      and place it in android/app/
//
// CONSOLE SETUP (appgallery.huawei.com → AppGallery Connect):
//   My Apps → [Your App] → Operate → Products
//   Product ID: "premium_lifetime"  Type: Non-consumable  Price: $4.99
//   Product ID: "premium_monthly"   Type: Subscription    Price: $1.99/month
// ─────────────────────────────────────────────────────────────────────────────

async function initHuaweiBilling(onPurchaseSuccess) {
  const hms = window.HMSInAppPurchases;
  if (!hms) {
    console.log("[Billing] HMS IAP not available — install @hmscore/cordova-plugin-hms-iap");
    return;
  }

  try {
    const envReady = await hms.isEnvReady();
    if (envReady?.returnCode !== 0) {
      console.warn("[Billing] HMS environment not ready — device may not have HMS Core");
      return;
    }

    hms.onEvent("ON_IAP_PURCHASES_UPDATED", (result) => {
      if (result?.returnCode === 0 && result?.inAppPurchaseData) {
        try {
          const data = JSON.parse(result.inAppPurchaseData);
          if (data.productId === PRODUCTS.LIFETIME || data.productId === PRODUCTS.MONTHLY) {
            setPremium(true);
            onPurchaseSuccess?.();
          }
        } catch {}
      }
    });

    console.log("[Billing] HMS IAP initialized");
  } catch (e) {
    console.warn("[Billing] HMS IAP init failed:", e.message);
  }
}

async function purchaseHuaweiProduct(productId) {
  const hms = window.HMSInAppPurchases;
  if (!hms) return { ok: false, error: "HMS IAP not available — device may not have HMS Core" };

  try {
    // priceType: 0 = non-consumable, 2 = subscription
    const priceType = productId === PRODUCTS.MONTHLY ? 2 : 0;
    const result = await hms.createPurchaseIntent({
      priceType,
      productId,
      developerPayload: "streakmaster_premium",
    });
    if (result?.returnCode === 0) {
      setPremium(true);
      return { ok: true };
    }
    return { ok: false, error: `HMS IAP error code: ${result?.returnCode}` };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

// ─── Public API — store-agnostic ─────────────────────────────────────────────

export async function initBilling(onPurchaseSuccess) {
  console.log(`[Billing] Initializing for store: ${STORE}`);
  if (usesAmazonBilling()) return initAmazonBilling(onPurchaseSuccess);
  if (usesHuaweiBilling()) return initHuaweiBilling(onPurchaseSuccess);
  return initPlayBilling(onPurchaseSuccess); // google, samsung, aptoide
}

export async function purchaseProduct(productId) {
  if (usesAmazonBilling()) return purchaseAmazonProduct(productId);
  if (usesHuaweiBilling()) return purchaseHuaweiProduct(productId);
  return purchasePlayProduct(productId);
}

// Restore previous purchases (required by all store policies)
export async function restorePurchases(onRestored) {
  if (usesHuaweiBilling()) {
    const hms = window.HMSInAppPurchases;
    if (!hms) return;
    try {
      const owned = await hms.obtainOwnedPurchases({ priceType: 0 }); // non-consumables
      const subs  = await hms.obtainOwnedPurchases({ priceType: 2 }); // subscriptions
      const hasAny = (r) => r?.returnCode === 0 && r?.inAppPurchaseDataList?.length > 0;
      if (hasAny(owned) || hasAny(subs)) {
        setPremium(true);
        onRestored?.();
      }
    } catch {}
    return;
  }

  if (!window.CdvPurchase) return;
  await window.CdvPurchase.store.restorePurchases();
  onRestored?.();
}
