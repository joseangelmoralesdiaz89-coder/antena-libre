(function () {
  const CODES = [
    ["Saldo", "*222#"], ["Datos", "*222*328#"], ["Bonos USD", "*222*266#"], ["Voz", "*222*869#"],
    ["SMS", "*222*767#"], ["Recarga", "*222*732#"], ["Planes", "*133#"], ["Adelanta", "*234#"]
  ];
  const KEYS = ["al_custom_towers", "custom_towers", "antena_libre_custom_towers"];

  function dial(code) {
    if (window.AntenaBridge && typeof AntenaBridge.dialUssd === "function") { AntenaBridge.dialUssd(code); return; }
    window.location.href = "tel:" + encodeURIComponent(code);
  }

  function parseCsvTowers(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return [];
    const sep = lines[0].includes(";") ? ";" : (lines[0].includes("\t") ? "\t" : ",");
    const headers = lines[0].split(sep).map(h => h.trim().toLowerCase().replace(/^"|"$/g, ""));
    return lines.slice(1).map((line, idx) => {
      const cols = line.split(sep).map(c => c.trim().replace(/^"|"$/g, ""));
      const r = {};
      headers.forEach((h, i) => { r[h] = cols[i] ?? ""; });
      const lat = Number(r.lat || r.latitude || r.y || 0);
      const lon = Number(r.lon || r.lng || r.longitude || r.x || 0);
      return {
        id: r.id || r.cid || r.cell || r.cellid || ("cu368_" + idx),
        lat, lon,
        mcc: r.mcc || "368", mnc: r.mnc || "01",
        band: r.band || r.radio || r.tech || r.net || "LTE",
        lac: r.lac || r.area || r.tac || "",
        cid: r.cid || r.cell || r.cellid || "",
        label: r.name || r.site || r.tower || ("ETECSA " + (idx + 1))
      };
    }).filter(t => Number.isFinite(t.lat) && Number.isFinite(t.lon) && (t.lat !== 0 || t.lon !== 0));
  }

  function getTotal() {
    try { return JSON.parse(localStorage.getItem("al_custom_towers") || "[]").length; }
    catch (_) { return 0; }
  }

  function saveTowers(raw, msgEl, titleEl) {
    const txt = (raw || "").trim();
    if (!txt) { msgEl.textContent = "Sin datos. Usa Importar pegado con 368.csv."; return; }
    let towers = [];
    if (txt.startsWith("{") || txt.startsWith("[")) {
      const p = JSON.parse(txt);
      towers = Array.isArray(p) ? p : (p.towers || p.data || p.features || []);
    } else {
      towers = parseCsvTowers(txt);
    }
    if (!towers.length) { msgEl.textContent = "No se detectaron filas con lat/lon válidas."; return; }
    const prev = JSON.parse(localStorage.getItem("al_custom_towers") || "[]");
    const merged = prev.concat(towers);
    KEYS.forEach(k => localStorage.setItem(k, JSON.stringify(merged)));
    window.__LIBRE_IMPORTED_TOWERS__ = merged;
    window.dispatchEvent(new CustomEvent("antena-towers-imported", { detail: { count: towers.length, total: merged.length, towers: merged } }));
    if (titleEl) titleEl.textContent = "ETECSA & Torres (" + merged.length + ")";
    msgEl.textContent = "OK: +" + towers.length + " torres (total: " + merged.length + ").";
  }

  function mount() {
    ["libre-module-panel", "libre-tab-etecsa", "libre-tab-btn", "libre-fab-btn"].forEach(id => { const el = document.getElementById(id); if (el) el.remove(); });
    const fab = document.createElement("button");
    fab.id = "libre-fab-btn"; fab.type = "button"; fab.textContent = "ETECSA";
    fab.style.cssText = "position:fixed;right:12px;bottom:76px;z-index:9998;padding:9px 14px;border-radius:999px;border:1px solid #38bdf8;background:#0f172a;color:#f8fafc;font:600 12px/1 sans-serif;";
    document.body.appendChild(fab);

    const modal = document.createElement("div");
    modal.id = "libre-tab-etecsa";
    modal.style.cssText = "display:none;position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.85);padding:16px;overflow-y:auto;box-sizing:border-box;font-family:sans-serif;";
    const curTotal = getTotal();
    modal.innerHTML = `<div style="max-width:460px;margin:20px auto;padding:16px;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f8fafc;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h3 id="al-title" style="margin:0;font-size:16px;">ETECSA & Torres (${curTotal})</h3>
        <button type="button" id="al-close" style="padding:6px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;">Cerrar</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;">
        ${CODES.map(([n,c]) => `<button type="button" data-c="${c}" style="padding:8px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;font-size:12px;">${n} ${c}</button>`).join("")}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
        <button type="button" id="al-on" style="padding:7px 10px;border-radius:8px;background:#14532d;color:#fff;border:0;">4G ON</button>
        <button type="button" id="al-off" style="padding:7px 10px;border-radius:8px;background:#7f1d1d;color:#fff;border:0;">4G OFF</button>
        <button type="button" id="al-wipe" style="padding:7px 10px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;">Borrar historial</button>
      </div>
      <textarea id="al-paste-text" rows="4" placeholder="Pega aquí 368.csv o JSON..." style="width:100%;box-sizing:border-box;padding:8px;border-radius:8px;color:#0f172a;background:#fff;margin-bottom:6px;"></textarea>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <button type="button" id="al-import-file-btn" style="padding:8px 12px;border-radius:8px;background:#0284c7;color:#fff;border:0;">Importar</button>
        <button type="button" id="al-paste-run" style="padding:8px 12px;border-radius:8px;background:#2563eb;color:#fff;border:0;">Importar pegado</button>
        <button type="button" id="al-clear-towers" style="padding:8px 10px;border-radius:8px;background:#334155;color:#fff;border:0;">Limpiar torres</button>
      </div>
      <input id="al-file-input" type="file" accept="*/*" style="position:fixed;left:-9999px;opacity:0;" />
      <input id="al-exp-date" type="datetime-local" style="padding:6px;border-radius:6px;color:#0f172a;background:#fff;" />
      <button type="button" id="al-chk" style="padding:7px 10px;border-radius:8px;background:#1e293b;color:#fff;border:1px solid #475569;">Ver paquete</button>
      <div id="al-msg" style="margin-top:8px;font-size:13px;color:#cbd5e1;">Si Importar no abre archivos en este WebView, pega 368.csv y toca Importar pegado.</div>
    </div>`;
    document.body.appendChild(modal);

    const msgEl = modal.querySelector("#al-msg");
    const titleEl = modal.querySelector("#al-title");
    const fileInput = modal.querySelector("#al-file-input");

    fab.onclick = () => { modal.style.display = "block"; };
    modal.querySelector("#al-close").onclick = () => { modal.style.display = "none"; };
    modal.querySelectorAll("[data-c]").forEach(b => b.onclick = () => dial(b.dataset.c));
    modal.querySelector("#al-on").onclick = () => { if (window.AntenaBridge && AntenaBridge.startSignalWatch) AntenaBridge.startSignalWatch(); msgEl.textContent = "Aviso 4G ON."; };
    modal.querySelector("#al-off").onclick = () => { if (window.AntenaBridge && AntenaBridge.stopSignalWatch) AntenaBridge.stopSignalWatch(); msgEl.textContent = "Aviso 4G OFF."; };
    modal.querySelector("#al-wipe").onclick = () => { localStorage.removeItem("al_signal_samples"); localStorage.removeItem("al_user_tracks"); msgEl.textContent = "Historial borrado."; };
    modal.querySelector("#al-clear-towers").onclick = () => { KEYS.forEach(k => localStorage.removeItem(k)); window.__LIBRE_IMPORTED_TOWERS__ = []; titleEl.textContent = "ETECSA & Torres (0)"; msgEl.textContent = "Torres importadas limpiadas."; };

    modal.querySelector("#al-import-file-btn").onclick = () => {
      try { fileInput.value = ""; fileInput.click(); }
      catch (_) {}
      setTimeout(() => {
        if (!fileInput.files || !fileInput.files.length) {
          msgEl.textContent = "Este WebView no abrió el selector; usa Importar pegado.";
        }
      }, 600);
    };
    fileInput.addEventListener("change", () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try { saveTowers(String(reader.result || ""), msgEl, titleEl); }
        catch (e) { msgEl.textContent = "Error: " + e.message; }
      };
      reader.readAsText(f);
    });

    modal.querySelector("#al-paste-run").onclick = () => {
      try { saveTowers(modal.querySelector("#al-paste-text").value, msgEl, titleEl); }
      catch (e) { msgEl.textContent = "Error: " + e.message; }
    };
    modal.querySelector("#al-chk").onclick = () => {
      const v = modal.querySelector("#al-exp-date").value;
      if (!v) { msgEl.textContent = "Elige fecha."; return; }
      const h = Math.round((new Date(v) - Date.now()) / 36e5);
      msgEl.textContent = h <= 0 ? "Vencido." : "Quedan ~" + h + " h.";
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
