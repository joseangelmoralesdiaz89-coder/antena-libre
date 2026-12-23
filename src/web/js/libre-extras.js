window.LibreExtras = {
  USSD: {
    saldo: "*222#",
    datos: "*222*328#",
    bonosUsd: "*222*266#",
    voz: "*222*869#",
    sms: "*222*767#",
    recarga: "*222*732#",
    planes: "*133#",
    adelanta: "*234#"
  },
  dialUssd(code) {
    if (window.AntenaBridge && AntenaBridge.dialUssd) return AntenaBridge.dialUssd(code);
    window.location.href = "tel:" + encodeURIComponent(code);
  },
  bestHours(samples) {
    const grid = Array.from({ length: 24 }, (_, h) => ({ h, sum: 0, n: 0 }));
    for (const s of (samples || [])) {
      const h = new Date(s.ts).getHours();
      if (typeof s.rsrp === "number") { grid[h].sum += s.rsrp; grid[h].n++; }
    }
    return grid.map(g => ({ hora: g.h, avgRsrp: g.n ? Math.round(g.sum / g.n) : null, muestras: g.n }));
  },
  planStatus(pkg) {
    if (!pkg || !pkg.expiresAt) return null;
    const remH = (new Date(pkg.expiresAt).getTime() - Date.now()) / 36e5;
    return { horasRestantes: Math.round(remH), alerta: remH > 0 && remH <= 24, vencido: remH <= 0 };
  },
  wipeHistoryOnly() {
    localStorage.removeItem("al_signal_samples");
    localStorage.removeItem("al_user_tracks");
    // Se conserva towers-cu.json / al_custom_towers para no perder la base de torres
  }
};
