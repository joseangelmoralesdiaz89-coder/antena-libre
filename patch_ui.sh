#!/usr/bin/env bash
set -e
cat <<'EOFJS' > src/web/js/libre-ui.js
window.LibreUI = {
  beepRsrp(rsrp) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const norm = Math.max(0, Math.min(1, (rsrp + 130) / 60));
      osc.frequency.value = 420 + norm * 680;
      gain.gain.value = 0.08;
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => { osc.stop(); ctx.close(); }, 90 + (1 - norm) * 180);
    } catch (_) {}
  },
  calcBackupHours(wh, wattsRouterModem, efficiency = 0.85) {
    if (!wattsRouterModem || wattsRouterModem <= 0) return 0;
    return Number(((wh * efficiency) / wattsRouterModem).toFixed(1));
  },
  exportTowersJson() {
    const custom = JSON.parse(localStorage.getItem("al_custom_towers") || "[]");
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), towers: custom }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "antena-libre-torres-aporte.json";
    a.click();
  },
  async importTowersFile(file) {
    const text = await file.text();
    const data = JSON.parse(text);
    const incoming = Array.isArray(data) ? data : (data.towers || []);
    const current = JSON.parse(localStorage.getItem("al_custom_towers") || "[]");
    const merged = [...current, ...incoming];
    localStorage.setItem("al_custom_towers", JSON.stringify(merged));
    return incoming.length;
  },
  setPin(pin) { localStorage.setItem("al_pin_hash", btoa(String(pin))); },
  verifyPin(pin) {
    const saved = localStorage.getItem("al_pin_hash");
    return !saved || saved === btoa(String(pin));
  },
  toggleWatch(enable) {
    if (window.AntenaBridge) {
      enable ? AntenaBridge.startSignalWatch() : AntenaBridge.stopSignalWatch();
    }
  }
};
EOFJS
echo "Creado libre-ui.js"
