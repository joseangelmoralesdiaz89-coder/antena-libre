#!/usr/bin/env bash
set -e
mkdir -p src/web/js

cat <<'EOFJS' > src/web/js/libre-module.js
(function () {
  const CODES = [
    ["Saldo", "*222#"],
    ["Datos", "*222*328#"],
    ["Bonos USD", "*222*266#"],
    ["Voz", "*222*869#"],
    ["SMS", "*222*767#"],
    ["Recarga", "*222*732#"],
    ["Planes", "*133#"],
    ["Adelanta", "*234#"]
  ];

  function dial(code) {
    if (window.AntenaBridge && typeof AntenaBridge.dialUssd === "function") {
      AntenaBridge.dialUssd(code);
      return;
    }
    window.location.href = "tel:" + encodeURIComponent(code);
  }

  function renderModule() {
    if (document.getElementById("libre-module-panel")) return;
    const panel = document.createElement("section");
    panel.id = "libre-module-panel";
    panel.style.cssText = "margin:16px;padding:14px;border:1px solid #334155;border-radius:12px;background:#0f172a;color:#e2e8f0;font-family:sans-serif;";

    const ussdButtons = CODES.map(([label, code]) =>
      `<button type="button" data-ussd="${code}" style="padding:8px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;cursor:pointer;">${label} (${code})</button>`
    ).join("");

    panel.innerHTML = `
      <h3 style="margin:0 0 8px;">ETECSA USSD, Vigilante y Apagón</h3>
      <div id="libre-ussd-grid" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">${ussdButtons}</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;">
        <button type="button" id="libre-watch-on">Activar aviso 4G</button>
        <button type="button" id="libre-watch-off">Detener aviso</button>
        <button type="button" id="libre-export-towers">Exportar torres JSON</button>
        <button type="button" id="libre-wipe-hist">Borrar historial (conserva torres)</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <input id="libre-pkg-date" type="datetime-local" style="padding:6px;border-radius:6px;color:#0f172a;" />
        <button type="button" id="libre-pkg-check">Revisar paquete</button>
        <span id="libre-pkg-status" style="font-size:13px;"></span>
      </div>
      <div id="libre-best-hours" style="margin-top:10px;font-size:13px;color:#94a3b8;"></div>
    `;

    document.body.appendChild(panel);

    panel.querySelectorAll("[data-ussd]").forEach((btn) => {
      btn.addEventListener("click", () => dial(btn.getAttribute("data-ussd")));
    });

    panel.querySelector("#libre-watch-on").addEventListener("click", () => {
      if (window.AntenaBridge && AntenaBridge.startSignalWatch) AntenaBridge.startSignalWatch();
    });
    panel.querySelector("#libre-watch-off").addEventListener("click", () => {
      if (window.AntenaBridge && AntenaBridge.stopSignalWatch) AntenaBridge.stopSignalWatch();
    });
    panel.querySelector("#libre-export-towers").addEventListener("click", () => {
      if (window.LibreUI && LibreUI.exportTowersJson) LibreUI.exportTowersJson();
    });
    panel.querySelector("#libre-wipe-hist").addEventListener("click", () => {
      if (window.LibreExtras && LibreExtras.wipeHistoryOnly) LibreExtras.wipeHistoryOnly();
      panel.querySelector("#libre-pkg-status").textContent = "Historial borrado; torres intactas.";
    });
    panel.querySelector("#libre-pkg-check").addEventListener("click", () => {
      const val = panel.querySelector("#libre-pkg-date").value;
      const out = panel.querySelector("#libre-pkg-status");
      if (!val) { out.textContent = "Elige fecha de vencimiento."; return; }
      const remH = Math.round((new Date(val).getTime() - Date.now()) / 36e5);
      out.textContent = remH <= 0 ? "Paquete vencido." : `Quedan ~${remH} h.`;
    });

    const samples = JSON.parse(localStorage.getItem("al_signal_samples") || "[]");
    if (window.LibreExtras && LibreExtras.bestHours && samples.length) {
      const top = LibreExtras.bestHours(samples)
        .filter((x) => x.avgRsrp !== null)
        .sort((a, b) => b.avgRsrp - a.avgRsrp)
        .slice(0, 3)
        .map((x) => `${x.hora}:00 (${x.avgRsrp} dBm)`)
        .join(", ");
      panel.querySelector("#libre-best-hours").textContent = top ? `Mejores horas: ${top}` : "";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderModule);
  } else {
    renderModule();
  }
})();
EOFJS

python3 - <<'PY'
from pathlib import Path
idx = Path("src/web/index.html")
tag = '<script src="js/libre-module.js"></script>'
if idx.exists():
    html = idx.read_text(encoding="utf-8")
    if tag not in html and "</body>" in html:
        html = html.replace("</body>", f"  {tag}\n</body>")
        idx.write_text(html, encoding="utf-8")
PY
echo "Módulo visible instalado."
