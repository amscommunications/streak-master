import { useState, useEffect } from "react";
import { X, Bluetooth, BluetoothOff, Zap, Battery, RefreshCw, Unlink } from "lucide-react";
import { initBluetooth, scanAndPair, reconnect, disconnect, getSavedDevice, clearSavedDevice, getBattery, isConnected, sendHabitAlert } from "../utils/bluetooth.js";

export default function BluetoothModal({ onClose }) {
  const [status, setStatus] = useState("idle"); // idle | scanning | connected | error
  const [device, setDevice] = useState(getSavedDevice);
  const [battery, setBattery] = useState(null);
  const [error, setError] = useState("");
  const [testSent, setTestSent] = useState(false);

  useEffect(() => {
    if (device && isConnected()) {
      setStatus("connected");
      getBattery().then((b) => { if (b !== null) setBattery(b); });
    }
  }, []);

  async function handlePair() {
    setStatus("scanning");
    setError("");

    const init = await initBluetooth();
    if (!init.ok) {
      setError(init.error || "Bluetooth unavailable. Make sure Bluetooth is on.");
      setStatus("error");
      return;
    }

    const result = await scanAndPair((deviceId) => {
      setStatus("idle");
      setDevice(getSavedDevice());
    });

    if (result.ok) {
      setDevice(result.device);
      setBattery(result.device.battery);
      setStatus("connected");
    } else {
      setError(result.error === "Cancelled" ? "" : (result.error || "Connection failed"));
      setStatus("idle");
    }
  }

  async function handleReconnect() {
    setStatus("scanning");
    const result = await reconnect();
    if (result.ok) {
      setStatus("connected");
      const b = await getBattery();
      if (b !== null) setBattery(b);
    } else {
      setError("Could not reconnect. Make sure your watch is nearby.");
      setStatus("error");
    }
  }

  async function handleDisconnect() {
    await disconnect();
    clearSavedDevice();
    setDevice(null);
    setBattery(null);
    setStatus("idle");
  }

  async function handleTestVibrate() {
    const result = await sendHabitAlert(2); // HIGH alert
    if (result.ok) {
      setTestSent(true);
      setTimeout(() => setTestSent(false), 2000);
    } else {
      setError("Vibration test failed. Your device may not support this.");
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="bt-icon-wrap">
              <Bluetooth size={18} color="#3B82F6" />
            </div>
            <div>
              <h2>Watch / Fitness Band</h2>
              <p style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                Get vibration alerts when you complete habits
              </p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Connected device */}
        {device ? (
          <div className="bt-device-card">
            <div className="bt-device-info">
              <div className="bt-device-dot" style={{ background: isConnected() ? "#10B981" : "#94A3B8" }} />
              <div>
                <p className="bt-device-name">{device.name}</p>
                <p className="bt-device-status">
                  {isConnected() ? "Connected" : "Not connected — "}
                  {!isConnected() && (
                    <button className="link-btn" onClick={handleReconnect}>reconnect</button>
                  )}
                </p>
              </div>
            </div>
            {battery !== null && (
              <div className="bt-battery">
                <Battery size={14} color={battery < 20 ? "#EF4444" : "#10B981"} />
                <span style={{ color: battery < 20 ? "#EF4444" : "#64748B" }}>{battery}%</span>
              </div>
            )}
          </div>
        ) : (
          <div className="bt-empty">
            <BluetoothOff size={32} color="#CBD5E1" />
            <p>No device paired yet</p>
            <span>Pair your smartwatch or fitness band to get vibration alerts when you complete a habit.</span>
          </div>
        )}

        {error && (
          <div className="bt-error">
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* How it works */}
        <div className="bt-how">
          <p className="bt-how-title">How it works</p>
          <div className="bt-step"><span>1</span><p>Pair your BLE watch or fitness band</p></div>
          <div className="bt-step"><span>2</span><p>Complete a habit in the app</p></div>
          <div className="bt-step"><span>3</span><p>Your watch vibrates as confirmation ✅</p></div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {!device ? (
            <button className="btn-primary" onClick={handlePair} disabled={status === "scanning"}>
              <Bluetooth size={16} />
              {status === "scanning" ? "Scanning..." : "Pair a Device"}
            </button>
          ) : (
            <>
              {isConnected() && (
                <button className="btn-outline" onClick={handleTestVibrate}>
                  <Zap size={15} />
                  {testSent ? "Vibration sent! ✅" : "Test Vibration"}
                </button>
              )}
              {!isConnected() && (
                <button className="btn-primary" onClick={handleReconnect} disabled={status === "scanning"}>
                  <RefreshCw size={15} />
                  {status === "scanning" ? "Connecting..." : "Reconnect"}
                </button>
              )}
              <button className="btn-outline btn-outline--danger" onClick={handleDisconnect}>
                <Unlink size={15} />
                Unpair Device
              </button>
            </>
          )}
        </div>

        <p className="bt-compat">
          Compatible with most BLE fitness bands and smartwatches (Mi Band, Galaxy Watch, Garmin, Amazfit, etc.)
        </p>
      </div>
    </div>
  );
}
