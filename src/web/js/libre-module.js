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

  function parseCsvTowers(text) {
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return [];
    const sep = lines[0].includes(";") ? ";" : ",";
    const headers = lines[0].split(sep).map(h => h.trim().toLowerCase());
    return lines.slice(1).map((line, idx) => {
      const cols = line.split(sep).map(c => c.trim().replace(/^"|"$/g, ""));
      const row = {};
      headers.forEach((h, i) => row[h] = cols[i] ?? "");
      const lat = Number(row.lat || row.latitude || row.y || 0);
      const lon = Number(row.lon || row.lng || row.longitude || row.x || 0);
      return {
        id: row.id || row.cid || row.cellid || ("imp_" + idx),
        lat,
        lon,
        mcc: row.mcc || "368",
        mnc: row.mnc || "01",
        band: row.band || row.tech || row.radio || "LTE",
        province: row.province || row.provincia || "Cuba",
        label: row.name || row.site || row.tower || ("Torre " + (idx + 1))
      };
    }).filter(t => !Number.isNaN(t.lat) && !Number.isNaN(t.lon) && (t.lat !== 0 || t.lon !== 0));
  }

  function saveTowersText(raw, msgEl) {
    const trimmed = (raw || "").trim();
    if (!trimmed) {
      if (msgEl) msgEl.textContent = "Archivo o texto vacío.";
      return;
    }
    let towers = [];
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      const parsed = JSON.parse(trimmed);
      towers = Array.isArray(parsed) ? parsed : (parsed.towers || parsed.data || []);
    } else {
      towers = parseCsvTowers(trimmed);
    }
    const current = JSON.parse(localStorage.getItem("al_custom_towers") || "[]");
    const merged = current.concat(towers);
    localStorage.setItem("al_custom_towers", JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent("antena-towers-imported", { detail: { count: towers.length, total: merged.length } }));
    if (msgEl) msgEl.textContent = `Importadas ${towers.length} torres (total local: ${merged.length}).`;
  }

  function mount() {
    ["libre-module-panel", "libre-tab-etecsa", "libre-tab-btn", "libre-fab-btn"].forEach(id => {
      const old = document.getElementById(id);
      if (old) old.remove();
    });

    const fab = document.createElement("button");
    fab.id = "libre-fab-btn";
    fab.type = "button";
    fab.textContent = "ETECSA";
    fab.style.cssText = "position:fixed;right:12px;bottom:76px;z-index:9998;padding:9px 14px;border-radius:999px;border:1px solid #38bdf8;background:#0f172a;color:#f8fafc;font:600 12px/1 sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.45);";
    document.body.appendChild(fab);

    const modal = document.createElement("div");
    modal.id = "libre-tab-etecsa";
    modal.style.cssText = "display:none;position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.82);padding:16px;overflow-y:auto;box-sizing:border-box;font-family:sans-serif;";
    modal.innerHTML = `
      <div style="max-width:460px;margin:24px auto;padding:16px;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f8fafc;box-sizing:border-box;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:17px;">ETECSA, Torres y Vigilante</h3>
          <button type="button" id="al-close" style="padding:6px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;">Cerrar</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
          ${CODES.map(([n, c]) => `<button type="button" data-c="${c}" style="padding:9px 8px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;font-size:13px;">${n} ${c}</button>`).join("")}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <button type="button" id="al-on" style="padding:8px 10px;border-radius:8px;border:1px solid #22c55e;background:#14532d;color:#fff;">Aviso 4G ON</button>
          <button type="button" id="al-off" style="padding:8px 10px;border-radius:8px;border:1px solid #ef4444;background:#7f1d1d;color:#fff;">Aviso 4G OFF</button>
          <button type="button" id="al-import-btn" style="padding:8px 10px;border-radius:8px;border:0;background:#2563eb;color:#fff;font-size:13px;">Importar torres (JSON/CSV)</button>
          <button type="button" id="al-paste-toggle" style="padding:8px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;font-size:13px;">Pegar CSV/JSON</button>
          <button type="button" id="al-wipe" style="padding:8px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;">Borrar historial</button>
        </div>
        <input id="al-import-file" type="file" accept="*/*" style="display:none;" />
        <div id="al-paste-box" style="display:none;margin-bottom:12px;">
          <textarea id="al-paste-text" rows="4" placeholder="Pega aquí el contenido de 368.csv o JSON..." style="width:100%;box-sizing:border-box;padding:8px;border-radius:8px;color:#0f172a;background:#fff;"></textarea>
          <button type="button" id="al-paste-run" style="margin-top:6px;padding:7px 12px;border-radius:8px;border:0;background:#16a34a;color:#fff;">Cargar pegado</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <input id="al-exp-date" type="datetime-local" style="padding:6px;border-radius:6px;color:#0f172a;background:#fff;" />
          <button type="button" id="al-chk" style="padding:8px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;">Ver paquete</button>
        </div>
        <div id="al-msg" style="margin-top:10px;font-size:13px;color:#cbd5e1;"></div>
      </div>
    `;
    document.body.appendChild(modal);

    const msgEl = modal.querySelector("#al-msg");
    const fileInput = modal.querySelector("#al-import-file");

    window.LibreNativeImport = (txt) => {
      try { saveTowersText(txt, msgEl); }
      catch (e) { msgEl.textContent = "Error al importar: " + e.message; }
    };
    window.LibreNativeImportError = (err) => {
      msgEl.textContent = "No se pudo leer el archivo: " + err;
    };

    fab.onclick = () => { modal.style.display = "block"; };
    modal.querySelector("#al-close").onclick = () => { modal.style.display = "none"; };
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.style.display = "none"; });

    modal.querySelectorAll("[data-c]").forEach(b => b.onclick = () => dial(b.dataset.c));
    modal.querySelector("#al-on").onclick = () => {
      if (window.AntenaBridge && AntenaBridge.startSignalWatch) AntenaBridge.startSignalWatch();
      msgEl.textContent = "Aviso 4G activado en segundo plano.";
    };
    modal.querySelector("#al-off").onclick = () => {
      if (window.AntenaBridge && AntenaBridge.stopSignalWatch) AntenaBridge.stopSignalWatch();
      msgEl.textContent = "Aviso 4G detenido.";
    };
    modal.querySelector("#al-wipe").onclick = () => {
      localStorage.removeItem("al_signal_samples");
      localStorage.removeItem("al_user_tracks");
      msgEl.textContent = "Historial borrado. Torres intactas.";
    };
    modal.querySelector("#al-chk").onclick = () => {
      const v = modal.querySelector("#al-exp-date").value;
      if (!v) { msgEl.textContent = "Elige fecha y hora."; return; }
      const h = Math.round((new Date(v) - Date.now()) / 36e5);
      msgEl.textContent = h <= 0 ? "Paquete vencido." : `Quedan ~${h} h.`;
    };

    modal.querySelector("#al-import-btn").onclick = () => {
      if (window.AntenaBridge && typeof AntenaBridge.pickTowersFile === "function") {
        AntenaBridge.pickTowersFile();
        return;
      }
      fileInput.value = "";
      fileInput.click();
    };
    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try { saveTowersText(await file.text(), msgEl); }
      catch (err) { msgEl.textContent = "Error al importar: " + err.message; }
    });

    const pasteBox = modal.querySelector("#al-paste-box");
    modal.querySelector("#al-paste-toggle").onclick = () => {
      pasteBox.style.display = pasteBox.style.display === "none" ? "block" : "none";
    };
    modal.querySelector("#al-paste-run").onclick = () => {
      try { saveTowersText(modal.querySelector("#al-paste-text").value, msgEl); }
      catch (err) { msgEl.textContent = "Error al cargar: " + err.message; }
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
