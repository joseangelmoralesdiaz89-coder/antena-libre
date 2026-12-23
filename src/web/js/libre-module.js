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

  function render() {
    if (document.getElementById("libre-module-panel")) return;
    const panel = document.createElement("section");
    panel.id = "libre-module-panel";
    panel.style.cssText = "margin:14px;padding:12px;border:1px solid #475569;border-radius:10px;background:#0f172a;color:#f8fafc;font-family:sans-serif;";
    panel.innerHTML =
      "<h3 style='margin:0 0 8px;'>ETECSA y Vigilante</h3>" +
      "<div id='libre-ussd' style='display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;'>" +
      CODES.map(([n, c]) => `<button data-c="${c}" style="padding:7px 9px;">${n} ${c}</button>`).join("") +
      "</div>" +
      "<div style='display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;'>" +
      "<button id='al-on'>Aviso 4G ON</button>" +
      "<button id='al-off'>Aviso 4G OFF</button>" +
      "<button id='al-exp'>Exportar torres</button>" +
      "<button id='al-wipe'>Borrar historial</button>" +
      "</div>" +
      "<input id='al-exp-date' type='datetime-local' style='color:#000;' /> " +
      "<button id='al-chk'>Ver paquete</button>" +
      "<div id='al-msg' style='margin-top:8px;font-size:13px;color:#cbd5e1;'></div>";
    document.body.appendChild(panel);

    panel.querySelectorAll("[data-c]").forEach(b => b.onclick = () => dial(b.dataset.c));
    panel.querySelector("#al-on").onclick = () => window.AntenaBridge && AntenaBridge.startSignalWatch && AntenaBridge.startSignalWatch();
    panel.querySelector("#al-off").onclick = () => window.AntenaBridge && AntenaBridge.stopSignalWatch && AntenaBridge.stopSignalWatch();
    panel.querySelector("#al-exp").onclick = () => {
      const data = localStorage.getItem("al_custom_towers") || "[]";
      const blob = new Blob([data], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "torres-aporte.json";
      a.click();
    };
    panel.querySelector("#al-wipe").onclick = () => {
      localStorage.removeItem("al_signal_samples");
      localStorage.removeItem("al_user_tracks");
      panel.querySelector("#al-msg").textContent = "Historial borrado. Torres intactas.";
    };
    panel.querySelector("#al-chk").onclick = () => {
      const v = panel.querySelector("#al-exp-date").value;
      if (!v) return;
      const h = Math.round((new Date(v) - Date.now()) / 36e5);
      panel.querySelector("#al-msg").textContent = h <= 0 ? "Paquete vencido." : `Quedan ~${h} h.`;
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
