// Bluetooth LE utility for smartwatch/fitness band integration
// Uses @capacitor-community/bluetooth-le
// Works with any BLE device supporting standard GATT profiles

const BT_KEY = "sm_bt_device";

// Standard GATT UUIDs
const GATT = {
  IMMEDIATE_ALERT_SERVICE: "00001802-0000-1000-8000-00805f9b34fb",
  ALERT_LEVEL_CHAR:        "00002a06-0000-1000-8000-00805f9b34fb",
  BATTERY_SERVICE:         "0000180f-0000-1000-8000-00805f9b34fb",
  BATTERY_LEVEL_CHAR:      "00002a19-0000-1000-8000-00805f9b34fb",
  DEVICE_INFO_SERVICE:     "0000180a-0000-1000-8000-00805f9b34fb",
  DEVICE_NAME_CHAR:        "00002a00-0000-1000-8000-00805f9b34fb",
};

const ALERT = { NONE: 0, MILD: 1, HIGH: 2 };

let BleClient = null;
let _connected = false;

async function getPlugin() {
  if (BleClient) return BleClient;
  try {
    const mod = await import("@capacitor-community/bluetooth-le");
    BleClient = mod.BleClient;
  } catch {
    BleClient = null;
  }
  return BleClient;
}

export function getSavedDevice() {
  try { return JSON.parse(localStorage.getItem(BT_KEY)); }
  catch { return null; }
}

export function saveDevice(device) {
  localStorage.setItem(BT_KEY, JSON.stringify(device));
}

export function clearSavedDevice() {
  localStorage.removeItem(BT_KEY);
  _connected = false;
}

export function isConnected() { return _connected; }

// Initialize BLE stack
export async function initBluetooth() {
  const ble = await getPlugin();
  if (!ble) return { ok: false, error: "Bluetooth not available in browser" };
  try {
    await ble.initialize({ androidNeverForLocation: true });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

// Scan and let user pick a device via OS dialog
export async function scanAndPair(onDisconnect) {
  const ble = await getPlugin();
  if (!ble) return { ok: false, error: "Bluetooth not available" };

  try {
    const device = await ble.requestDevice({
      optionalServices: [
        GATT.IMMEDIATE_ALERT_SERVICE,
        GATT.BATTERY_SERVICE,
        GATT.DEVICE_INFO_SERVICE,
      ],
    });

    await ble.connect(device.deviceId, (id) => {
      _connected = false;
      if (onDisconnect) onDisconnect(id);
    });

    _connected = true;

    // Try to read battery level
    let battery = null;
    try {
      const data = await ble.read(device.deviceId, GATT.BATTERY_SERVICE, GATT.BATTERY_LEVEL_CHAR);
      battery = data.getUint8(0);
    } catch {}

    const saved = { deviceId: device.deviceId, name: device.name || "Unknown Device", battery };
    saveDevice(saved);
    return { ok: true, device: saved };

  } catch (e) {
    if (e.message?.includes("cancelled") || e.message?.includes("cancel")) {
      return { ok: false, error: "Cancelled" };
    }
    return { ok: false, error: e.message || "Failed to connect" };
  }
}

// Reconnect to saved device
export async function reconnect(onDisconnect) {
  const ble = await getPlugin();
  const saved = getSavedDevice();
  if (!ble || !saved) return { ok: false };

  try {
    await ble.connect(saved.deviceId, (id) => {
      _connected = false;
      if (onDisconnect) onDisconnect(id);
    });
    _connected = true;
    return { ok: true };
  } catch {
    _connected = false;
    return { ok: false };
  }
}

// Disconnect
export async function disconnect() {
  const ble = await getPlugin();
  const saved = getSavedDevice();
  if (!ble || !saved) return;
  try { await ble.disconnect(saved.deviceId); } catch {}
  _connected = false;
}

// Vibrate/alert the watch — called when habit is completed
export async function sendHabitAlert(level = ALERT.MILD) {
  const ble = await getPlugin();
  const saved = getSavedDevice();
  if (!ble || !saved || !_connected) return { ok: false };

  try {
    const data = new DataView(new ArrayBuffer(1));
    data.setUint8(0, level);
    await ble.write(saved.deviceId, GATT.IMMEDIATE_ALERT_SERVICE, GATT.ALERT_LEVEL_CHAR, data);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

// Read battery level
export async function getBattery() {
  const ble = await getPlugin();
  const saved = getSavedDevice();
  if (!ble || !saved || !_connected) return null;
  try {
    const data = await ble.read(saved.deviceId, GATT.BATTERY_SERVICE, GATT.BATTERY_LEVEL_CHAR);
    return data.getUint8(0);
  } catch {
    return null;
  }
}
