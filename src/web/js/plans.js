const ANTENA_PLANS = {
  calcMedidas(freqMhz = 1800) {
    const f = Number(freqMhz) > 100 ? Number(freqMhz) : 1800;
    const lambdaMm = 300000 / f;
    const halfMm = +(lambdaMm * 0.475).toFixed(1);
    const qtrMm = +(lambdaMm * 0.24).toFixed(1);
    const loopSideMm = +(lambdaMm * 0.25).toFixed(1);
    return { f, lambdaMm: +lambdaMm.toFixed(1), halfMm, qtrMm, loopSideMm };
  },
  pasosGenerales(m) {
    return [
      `1. Corta el elemento radiante a ${m.halfMm} mm (${(m.halfMm/10).toFixed(2)} cm) o ajusta según la fórmula a ${m.f} MHz.`,
      `2. Marca con lápiz fino y punzón antes de cortar o taladrar; evita rebabas y bordes filosos.`,
      `3. Suelda el vivo del coaxial (50 ohms) a un lado del alimentador y la malla al otro sin cortocircuito.`,
      `4. Forma un choke de 3-4 vueltas (~50 mm) con el cable coaxial y sella intemperie con cinta autofundente.`,
      `5. Orienta mirando el RSRP en tiempo real y gira en pasos de 5° hacia la torre.`
    ];
  }
};
ANTENA_PLANS.renderSheet = function(antenaId, freqMhz = 1800) {
  const m = this.calcMedidas(freqMhz);
  const title = (antenaId || "ANTENA 4G LTE").toUpperCase();
  const stepsHtml = this.pasosGenerales(m).map(s => `<li>${s}</li>`).join("");
  return `<div class="al-sheet" style="background:#fff;color:#111;padding:14px;border-radius:10px;border:1px solid #cbd5e1">
    <h3 style="margin:0 0 4px;text-align:center;font-size:16px">${title} (${m.f} MHz)</h3>
    <p style="margin:0 0 10px;text-align:center;font-size:12px;color:#334155">Media onda: ${m.halfMm} mm (${(m.halfMm/10).toFixed(2)} cm) · Cuarto onda: ${m.qtrMm} mm</p>
    <svg viewBox="0 0 360 120" width="100%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px">
      <line x1="30" y1="45" x2="172" y2="45" stroke="#c2410c" stroke-width="5"/>
      <line x1="188" y1="45" x2="330" y2="45" stroke="#c2410c" stroke-width="5"/>
      <line x1="176" y1="45" x2="176" y2="95" stroke="#0f172a" stroke-width="2.5"/>
      <line x1="184" y1="45" x2="184" y2="95" stroke="#475569" stroke-width="2.4" stroke-dasharray="4 2"/>
      <text x="180" y="24" text-anchor="middle" font-size="11" fill="#0f172a">Gap 4-8 mm · Coaxial 50 Ω</text>
      <text x="180" y="110" text-anchor="middle" font-size="11" fill="#334155">Vivo (centro) y malla separados</text>
    </svg>
    <ol style="margin:10px 0 0;padding-left:18px;font-size:13px;line-height:1.45">${stepsHtml}</ol>
  </div>`;
};


;(function(){
  const fallbackHtml = '<div class="card" style="padding:12px"><h3>Plano técnico de respaldo (Antena Libre)</h3><p>Frecuencia: 1800 MHz · Impedancia: 50 Ω · Gap: 4-8 mm · Vivo (centro) y malla separados.</p><svg viewBox="0 0 360 130" width="100%"><line x1="30" y1="55" x2="172" y2="55" stroke="#c2410c" stroke-width="5"/><line x1="188" y1="55" x2="330" y2="55" stroke="#c2410c" stroke-width="5"/><line x1="176" y1="55" x2="176" y2="105" stroke="#0f172a" stroke-width="2.5"/><line x1="184" y1="55" x2="184" y2="105" stroke="#475569" stroke-width="2.4" stroke-dasharray="4 2"/><text x="180" y="30" text-anchor="middle" font-size="11" fill="#0f172a">Gap 4-8 mm · Coaxial 50 Ω</text></svg></div>';
  function ensurePlansRendered(){
    const targets = document.querySelectorAll('#tallerBody, #planBox, [data-tab="antenas"], #antenasView, .antenas-panel');
    targets.forEach(el => {
      if (!el) return;
      const clean = (el.innerHTML || '').replace(/<!--.*?-->/gs, '').trim();
      if (!clean || clean.length < 15) {
        el.innerHTML = fallbackHtml;
      }
    });
  }
  window.addEventListener('DOMContentLoaded', () => setTimeout(ensurePlansRendered, 250));
  window.addEventListener('click', () => setTimeout(ensurePlansRendered, 200));
  setInterval(ensurePlansRendered, 1500);
})();
