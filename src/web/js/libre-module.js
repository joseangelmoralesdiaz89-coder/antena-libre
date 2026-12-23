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
      return {
        id: row.id || row.cid || ("imp_" + idx),
        lat: Number(row.lat || row.latitude || 0),
        lon: Number(row.lon || row.lng || row.longitude || 0),
        mcc: row.mcc || "368",
        mnc: row.mnc || "01",
        band: row.band || row.tech || "LTE",
        province: row.province || row.provincia || "Cuba",
        label: row.name || row.site || row.tower || ("Torre " + (idx + 1))
      };
    }).filter(t => !Number.isNaN(t.lat) && !Number.isNaN(t.lon) && (t.lat !== 0 || t.lon !== 0));
  }

  function saveImportedTowers(towers) {
    const current = JSON.parse(localStorage.getItem("al_custom_towers") || "[]");
    const merged = current.concat(towers);
    localStorage.setItem("al_custom_towers", JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent("antena-towers-imported", { detail: { count: towers.length, total: merged.length } }));
    return merged.length;
  }

  function findTabBar() {
    const candidates = Array.from(document.querySelectorAll("nav, [role='tablist'], .tabs, .tab-bar, .bottom-nav, header"));
    for (const el of candidates) {
      const txt = (el.textContent || "");
      if (txt.includes("Señal") && txt.includes("Mapa") && txt.includes("Antenas")) return el;
    }
    const btns = Array.from(document.querySelectorAll("button, a"));
    const antenaBtn = btns.find(b => (b.textContent || "").trim() === "Antenas");
    return antenaBtn ? antenaBtn.parentElement : null;
  }

  function mount() {
    const oldPanel = document.getElementById("libre-module-panel");
    if (oldPanel) oldPanel.remove();

    const tabBar = findTabBar();
    const view = document.createElement("section");
    view.id = "libre-tab-etecsa";
    view.style.cssText = "display:none;margin:12px;padding:14px;border:1px solid #334155;border-radius:12px;background:#0f172a;color:#f8fafc;font-family:sans-serif;";
    view.innerHTML = `
      <h3 style="margin:0 0 10px;">ETECSA, Torres y Vigilante</h3>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">
        ${CODES.map(([n, c]) => `<button type="button" data-c="${c}" style="padding:8px 10px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;">${n} ${c}</button>`).join("")}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <button type="button" id="al-on">Aviso 4G ON</button>
        <button type="button" id="al-off">Aviso 4G OFF</button>
        <label style="padding:7px 10px;border-radius:8px;background:#2563eb;color:#fff;cursor:pointer;">
          Importar torres (JSON/CSV)
          <input id="al-import-file" type="file" accept=".json,.csv,application/json,text/csv" style="display:none;" />
        </label>
        <button type="button" id="al-wipe">Borrar historial</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <input id="al-exp-date" type="datetime-local" style="padding:6px;border-radius:6px;color:#0f172a;" />
        <button type="button" id="al-chk">Ver paquete</button>
      </div>
      <div id="al-msg" style="margin-top:10px;font-size:13px;color:#cbd5e1;"></div>
    `;
    document.body.appendChild(view);

    let tabBtn = document.getElementById("libre-tab-btn");
    if (!tabBtn && tabBar) {
      tabBtn = document.createElement("button");
      tabBtn.id = "libre-tab-btn";
      tabBtn.type = "button";
      tabBtn.textContent = "ETECSA";
      tabBtn.style.cssText = "background:transparent;color:inherit;border:0;padding:8px 10px;font-weight:600;cursor:pointer;";
      tabBar.appendChild(tabBtn);

      tabBar.addEventListener("click", (e) => {
        const clicked = e.target.closest("button,a");
        if (!clicked) return;
        if (clicked === tabBtn) {
          document.querySelectorAll("main, [data-view], .view, .tab-content, .page").forEach(el => {
            if (!el.contains(view) && el.id !== "libre-tab-etecsa") el.dataset.alPrevDisplay = el.style.display;
            if (!el.contains(view) && el.id !== "libre-tab-etecsa") el.style.display = "none";
          });
          view.style.display = "block";
        } else {
          view.style.display = "none";
          document.querySelectorAll("[data-al-prev-display]").forEach(el => {
            el.style.display = el.dataset.alPrevDisplay || "";
            delete el.dataset.alPrevDisplay;
          });
        }
      }, true);
    } else if (!tabBar) {
      view.style.display = "block";
    }

    view.querySelectorAll("[data-c]").forEach(b => b.onclick = () => dial(b.dataset.c));
    view.querySelector("#al-on").onclick = () => window.AntenaBridge && AntenaBridge.startSignalWatch && AntenaBridge.startSignalWatch();
    view.querySelector("#al-off").onclick = () => window.AntenaBridge && AntenaBridge.stopSignalWatch && AntenaBridge.stopSignalWatch();
    view.querySelector("#al-wipe").onclick = () => {
      localStorage.removeItem("al_signal_samples");
      localStorage.removeItem("al_user_tracks");
      view.querySelector("#al-msg").textContent = "Historial borrado. Torres intactas.";
    };
    view.querySelector("#al-chk").onclick = () => {
      const v = view.querySelector("#al-exp-date").value;
      if (!v) return;
      const h = Math.round((new Date(v) - Date.now()) / 36e5);
      view.querySelector("#al-msg").textContent = h <= 0 ? "Paquete vencido." : `Quedan ~${h} h.`;
    };
    view.querySelector("#al-import-file").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const raw = await file.text();
        let towers = [];
        if (file.name.toLowerCase().endsWith(".json")) {
          const parsed = JSON.parse(raw);
          towers = Array.isArray(parsed) ? parsed : (parsed.towers || parsed.data || []);
        } else {
          towers = parseCsvTowers(raw);
        }
        const total = saveImportedTowers(towers);
        view.querySelector("#al-msg").textContent = `Importadas ${towers.length} torres (total local: ${total}).`;
      } catch (err) {
        view.querySelector("#al-msg").textContent = "Error al importar: " + err.message;
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
