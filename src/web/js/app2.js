(function (AL) {
'use strict';
var A = AL.A, $ = AL.$, $$ = AL.$$, tr = AL.L, T = AL.T, LS = AL.LS, esc = AL.esc, S = AL.S, D = AL.D;
var AS = { f: null, sel: null, cable: 3, len: 5, env: 'rural', hm: 6, D: 0.9 };
var BANDS = [[780, '700 MHz (B28)'], [881.5, '850 MHz (B5)'], [942.5, '900 MHz (B8)'], [1842.5, '1800 MHz (B3)'], [2140, '2100 MHz (B1)'], [2655, '2600 MHz (B7)'], [3500, '3500 MHz (n78)'], [2437, 'Wi‑Fi 2.4 GHz'], [5800, 'Wi‑Fi 5.8 GHz']];
function freqNow() { return AS.f || (S.freq && S.freq.f) || 1842.5; }
function tbl(head, rows) {
  return '<div class="tw2"><table><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
}
function opt(v, label, cur) { return '<option value="' + v + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + label + '</option>'; }

// ================= ANTENAS =================
AL.views.ant = {
  render: function () {
    if (AS.sel === '__tab' && AL.tablita) { $('#v-antenas').innerHTML = AL.tablita.html(); AL.tablita.mount(); return; }
    var h = AS.sel ? detail() : list(); $('#v-antenas').innerHTML = h;
    if (AL.taller) AL.taller.mount(AS.sel);
  },
  live: function () {}
};
function freqSelect() {
  var f = freqNow(), o = '', cur = S.freq && S.freq.f;
  if (cur) o += opt(cur, tr('Mi banda actual: ', 'My current band: ') + S.freq.label + ' · ' + cur + ' MHz', f);
  BANDS.forEach(function (b) { o += opt(b[0], b[1], f); });
  return '<div class="row"><select data-ch="freq">' + o + '</select><input data-ch="custom" type="number" inputmode="decimal" placeholder="MHz" style="width:90px"></div><div class="muted small">λ = ' + (299792.458 / f).toFixed(1) + ' mm · ' + f + ' MHz</div>';
}
function planCard(id, f) {
  return '<h3>' + tr('Plano de construcción (con cotas)', 'Construction plan (dimensioned)') + '</h3><div class="card plancard"><div class="plansvg" id="plan-box">' + AL.plans.sheet(id, f, { D: AS.D, Dmm: AS.canD }) + '</div><div class="btns" style="margin-top:8px"><button data-act="planZoom">' + tr('Ampliar / reducir', 'Zoom in / out') + '</button><button data-act="planSave">' + tr('Guardar plano (PNG)', 'Save plan (PNG)') + '</button></div><p class="muted small">' + tr('Todo en mm y cm, calculado para ' + f + ' MHz. El PNG se guarda en Descargas para imprimirlo.', 'All in mm and cm, computed for ' + f + ' MHz. The PNG is saved to Downloads for printing.') + '</p></div>';
}
function tabCard() {
  return '<div class="card ac tbc" data-act="tablita"><div class="ah"><b>' + tr('Alineación en tablita y presupuesto de enlace', 'Board alignment and link budget') + '</b><span class="gn">' + tr('Sin conector', 'No connector') + '</span></div><div class="muted small">' + tr('Simulador de giro y posición, balance antena + cable + acople, plano con cotas e historial de puntos óptimos.', 'Rotation and position simulator, antenna + cable + coupling budget, dimensioned plan and best-point history.') + '</div></div>';
}
function list() {
  var f = freqNow(), rec = AL.taller ? AL.taller.reco() : null, h = (AL.taller ? AL.taller.recoHtml() : '') + tabCard() + '<h2 class="first">' + tr('Taller de antenas', 'Antenna workshop') + '</h2><p class="muted small">' + tr('Todas las medidas se calculan para la frecuencia elegida. Las Yagi vienen de una simulación electromagnética propia (método de momentos); el resto, de fórmulas estándar. Valores teóricos: en la práctica cuenta 1–2 dB menos.', 'All dimensions are computed for the chosen frequency. The Yagis come from my own electromagnetic simulation (method of moments); the rest from standard formulas. Theoretical values: in practice expect 1–2 dB less.') + '</p>' + freqSelect();
  AL.ANT.forEach(function (a) {
    var b = a.build(f, { D: AS.D, Dmm: AS.canD });
    h += '<div class="card ac" data-act="ant" data-id="' + a.id + '"><div class="ah"><b>' + (rec && rec.id === a.id ? '⭐ ' : '') + T(a.n) + '</b><span class="gn">' + b.g.toFixed(1) + ' dBi</span></div><div class="muted small">' + T(a.use) + '</div><div class="muted small">' + (b.dir ? tr('Direccional · ', 'Directional · ') : tr('Omnidireccional · ', 'Omnidirectional · ')) + b.bw + '</div></div>';
  });
  h += '<p class="muted small">' + tr('Seguridad: no subas a techos con cables eléctricos cerca, usa arnés y pon la antena a tierra si el mástil es metálico (rayos).', 'Safety: stay away from power lines on roofs, use a harness and ground the mast if metal (lightning).') + '</p>';
  return h;
}
function detail() {
  var a = AL.ANT.filter(function (x) { return x.id === AS.sel; })[0], f = freqNow(), b = a.build(f, { D: AS.D, Dmm: AS.canD }), h = '';
  h += '<button data-act="antBack">← ' + tr('Volver', 'Back') + '</button><h2 class="first">' + T(a.n) + '</h2>' + freqSelect();
  if (a.id === 'dish') h += '<div class="row"><span class="muted small">D:</span><select data-ch="dish">' + [0.6, 0.9, 1.2, 1.5].map(function (d) { return opt(d, d + ' m', AS.D); }).join('') + '</select></div>';
  if (a.id === 'cantenna') h += '<div class="row"><span class="muted small">' + tr('Mi bote mide (Ø interior, mm):', 'My can measures (inner Ø, mm):') + '</span><input data-ch="canD" type="number" inputmode="decimal" value="' + (AS.canD || '') + '" placeholder="' + Math.round(0.7 * 299792.458 / f) + '" style="width:90px"></div>';
  h += planCard(a.id, f) + AL.taller.metaHtml(a.id, f);
  h += '<h3>' + tr('Rendimiento', 'Performance') + '</h3><div class="card rows"><div><span>' + tr('Ganancia', 'Gain') + '</span><b>' + b.g.toFixed(1) + ' dBi</b></div><div><span>' + tr('Haz', 'Beam') + '</span><b>' + b.bw + '</b></div></div>';
  h += '<h3>' + tr('Medidas exactas', 'Exact dimensions') + '</h3>' + tbl(b.head, b.rows);
  h += '<div class="card rows">' + b.facts.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') + '</div>';
  h += AL.taller.shopHtml(a.id, f, { D: AS.D, Dmm: AS.canD });
  h += '<h3>' + tr('Materiales', 'Materials') + '</h3><div class="card"><ul>' + b.mats.map(function (m) { return '<li><b>' + m[0] + ':</b> ' + m[1] + '</li>'; }).join('') + '</ul></div>';
  h += AL.taller.buildHtml(a.id, f, { D: AS.D, Dmm: AS.canD }) + '<p class="muted small">' + b.note + '</p>';
  // cable
  var c = AL.CABLES[AS.cable], loss = AL.cableLoss(c, f, AS.len) + 2 * AL.CONN_LOSS, net = b.g - loss;
  h += '<h3>' + tr('Cable: tipo y longitud', 'Cable: type and length') + '</h3><div class="row"><select data-ch="cable">' + AL.CABLES.map(function (x, i) { return opt(i, x.id + ' (' + x.z + ' Ω)', AS.cable); }).join('') + '</select><input data-ch="len" type="number" inputmode="decimal" value="' + AS.len + '" style="width:80px"> m</div>';
  h += tbl([tr('Cable', 'Cable'), 'dB/m', tr('3 dB a', '3 dB at'), 'Ø', 'VF'], AL.CABLES.map(function (x) { var pm = AL.cableLoss(x, f, 1); return [x.id, pm.toFixed(2), (3 / pm).toFixed(1) + ' m', x.od + ' mm', x.vf]; }));
  h += '<div class="card rows"><div><span>' + tr('Pérdida del cable + 2 conectores', 'Cable + 2 connectors loss') + '</span><b>' + loss.toFixed(1) + ' dB</b></div><div><span>' + tr('Ganancia neta (antena − pérdida)', 'Net gain (antenna − loss)') + '</span><b style="color:' + (net < 3 ? '#ef4444' : '#22c55e') + '">' + net.toFixed(1) + ' dB</b></div></div>';
  h += '<p>' + tr('<b>Por qué el cable no puede ser más largo:</b> a ' + f + ' MHz cada metro de ' + c.id + ' se come ' + AL.cableLoss(c, f, 1).toFixed(2) + ' dB, y cada 3 dB es la mitad de la potencia. Con ' + AS.len + ' m pierdes ' + loss.toFixed(1) + ' dB' + (loss >= b.g ? ': ¡más de lo que gana la antena!' : '.') + ' La pérdida crece con la frecuencia y la longitud; por eso la antena va lo más cerca posible del módem o se usa cable más grueso (LMR-400/600). ' + c.note[0], '<b>Why the cable can’t be longer:</b> at ' + f + ' MHz every meter of ' + c.id + ' eats ' + AL.cableLoss(c, f, 1).toFixed(2) + ' dB, and every 3 dB halves the power. With ' + AS.len + ' m you lose ' + loss.toFixed(1) + ' dB' + (loss >= b.g ? ': more than the antenna gains!' : '.') + ' Loss grows with frequency and length, so put the antenna as close to the modem as possible or use thicker cable (LMR-400/600). ' + c.note[1]) + '</p>';
  // alcance
  var base = AL.rangeFor(-110, f, AS.env, 30, 1.5, 0, 0), withA = AL.rangeFor(-110, f, AS.env, 30, AS.hm, net, 0), r100 = AL.rangeFor(-100, f, AS.env, 30, AS.hm, net, 0), r120 = AL.rangeFor(-120, f, AS.env, 30, AS.hm, net, 0);
  h += '<h3>' + tr('¿Hasta dónde llega y qué señal capta?', 'How far does it reach and what signal does it get?') + '</h3><div class="row"><select data-ch="env">' + opt('rural', tr('Rural / abierto', 'Rural / open'), AS.env) + opt('suburban', tr('Suburbano', 'Suburban'), AS.env) + opt('urban', tr('Urbano', 'Urban'), AS.env) + '</select><span class="muted small">' + tr('altura antena', 'antenna height') + '</span><input data-ch="hm" type="number" value="' + AS.hm + '" style="width:64px"> m</div>';
  h += '<div class="card rows"><div><span>' + tr('Móvil solo, RSRP -110 dBm hasta', 'Phone alone, RSRP -110 dBm up to') + '</span><b>' + base.toFixed(1) + ' km</b></div><div><span>' + tr('Con esta antena, -100 dBm (buena) hasta', 'With this antenna, -100 dBm (good) up to') + '</span><b>' + r100.toFixed(1) + ' km</b></div><div><span>' + tr('Con esta antena, -110 dBm (usable) hasta', 'With this antenna, -110 dBm (usable) up to') + '</span><b>' + withA.toFixed(1) + ' km</b></div><div><span>' + tr('Con esta antena, -120 dBm (límite) hasta', 'With this antenna, -120 dBm (limit) up to') + '</span><b>' + r120.toFixed(1) + ' km</b></div></div>';
  var rs = S.sig ? (S.sig.rsrp != null ? S.sig.rsrp : S.sig.dbm) : null;
  if (rs != null) h += '<p>' + tr('<b>Tu caso:</b> hoy tienes ' + rs + ' dBm. Con esta antena y este cable ganarías ≈ ' + net.toFixed(1) + ' dB → ≈ <b>' + Math.round(rs + net) + ' dBm</b>.', '<b>Your case:</b> today you have ' + rs + ' dBm. With this antenna and cable you would gain ≈ ' + net.toFixed(1) + ' dB → ≈ <b>' + Math.round(rs + net) + ' dBm</b>.') + '</p>';
  h += '<p class="muted small">' + tr('Estimación con el modelo Okumura‑Hata/COST‑231, torre de 30 m y potencia típica de macrocelda. Árboles, edificios y la carga de la celda cambian el resultado: úsalo como guía, no como garantía.', 'Estimate using the Okumura‑Hata/COST‑231 model, a 30 m tower and typical macro-cell power. Trees, buildings and cell load change the result: use it as a guide, not a guarantee.') + '</p>';
  h += '<p class="muted small">' + tr('Módems 4G con 2 conectores (MIMO): usa 2 antenas separadas ≥ 1 λ (o cruzadas a 90°) con cables de igual longitud.', '4G modems with 2 connectors (MIMO): use 2 antennas ≥ 1 λ apart (or cross-polarised) with cables of equal length.') + '</p>';
  return h;
}
function antChange(k, v) {
  if (k === 'freq') AS.f = parseFloat(v);
  else if (k === 'custom') { var n = parseFloat(v); if (n >= 300 && n <= 7000) AS.f = n; else return; }
  else if (k === 'dish') AS.D = parseFloat(v);
  else if (k === 'canD') { var cd = parseFloat(v); AS.canD = cd > 0 ? cd : null; }
  else if (k === 'cable') AS.cable = parseInt(v, 10);
  else if (k === 'len') { var l = parseFloat(v); if (!(l >= 0 && l <= 200)) return; AS.len = l; }
  else if (k === 'env') AS.env = v;
  else if (k === 'hm') { var m = parseFloat(v); if (!(m >= 1 && m <= 100)) return; AS.hm = m; }
  AL.views.ant.render();
}

// ================= MÁS =================
var MORE = 'menu', sp = null;
AL.views.more = { render: function () { $('#v-mas').innerHTML = moreHtml(); if (MORE === 'wifi') wifiLoad(); } };
function moreHtml() {
  if (MORE === 'menu') return '<h2 class="first">' + tr('Más herramientas', 'More tools') + '</h2><div class="menu">' +
    [['speed', '⚡', tr('Prueba de velocidad', 'Speed test')], ['wifi', '📶', tr('Analizador Wi‑Fi', 'Wi‑Fi analyzer')], ['gloss', '📖', tr('Glosario técnico', 'Technical glossary')], ['tablita', '📐', tr('Alineación en tablita (sin conector)', 'Board alignment (no connector)')], ['settings', '⚙️', tr('Ajustes', 'Settings')], ['about', 'ℹ️', tr('Acerca de y privacidad', 'About and privacy')]]
      .map(function (m) { return '<button data-act="more" data-k="' + m[0] + '"><span>' + m[1] + '</span>' + m[2] + '</button>'; }).join('') + '</div>';
  var back = '<button data-act="more" data-k="menu">← ' + tr('Volver', 'Back') + '</button>';
  if (MORE === 'gloss') return back + '<h2 class="first">' + tr('Glosario técnico', 'Technical glossary') + '</h2>' + AL.GLOSS.map(function (g) { return '<details><summary>' + g[0] + '</summary><p>' + T([g[1], g[2]]) + '</p></details>'; }).join('') +
    '<h2>' + tr('Colores de calidad', 'Quality colors') + '</h2><div class="legend">' + AL.Q.slice().reverse().map(function (x) { return '<span><i style="background:' + x.c + '"></i>' + T(x.n) + '</span>'; }).join('') + '</div><p class="muted small">' + tr('Calidad = el peor entre RSRP y SINR.', 'Quality = the worse of RSRP and SINR.') + '</p>';
  if (MORE === 'speed') return back + '<h2 class="first">' + tr('Prueba de velocidad', 'Speed test') + '</h2><div class="card rows"><div><span>Ping</span><b id="sp-ping">--</b></div><div><span>Jitter</span><b id="sp-jit">--</b></div><div><span>' + tr('Descarga', 'Download') + '</span><b id="sp-down">--</b></div><div><span>' + tr('Subida', 'Upload') + '</span><b id="sp-up">--</b></div></div><button class="primary" data-act="speed" id="spBtn">' + tr('Iniciar prueba', 'Start test') + '</button><div id="sp-msg" class="muted small"></div><p class="muted small">' + tr('Usa servidores de Cloudflare y consume ≈ 25 MB. Si están bloqueados en tu país, la prueba fallará.', 'Uses Cloudflare servers and ≈ 25 MB. If they are blocked in your country, the test will fail.') + '</p><h3>' + tr('Historial', 'History') + '</h3>' + speedHist();
  if (MORE === 'wifi') return back + '<h2 class="first">Wi‑Fi</h2><div id="wifiBox" class="muted">…</div><button data-act="wifiscan">' + tr('Escanear de nuevo', 'Scan again') + '</button>';
  if (MORE === 'settings') return back + '<h2 class="first">' + tr('Ajustes', 'Settings') + '</h2><div class="card"><label class="muted small">' + tr('Idioma', 'Language') + '</label><select data-ch="lang">' + opt('auto', 'Auto', AL.pref) + opt('es', 'Español', AL.pref) + opt('en', 'English', AL.pref) + '</select></div>' +
    '<div class="card"><label class="muted small">' + tr('Clave OpenCelliD (gratis) para ubicar torres', 'OpenCelliD key (free) to locate towers') + '</label><input id="ocid" type="text" value="' + esc(LS.get('al_ocid', '')) + '" placeholder="pk.xxxxxxxx"><button data-act="saveKey" class="primary">' + tr('Guardar clave', 'Save key') + '</button><p class="muted small">' + tr('Regístrate en <a href="https://opencellid.org/">opencellid.org</a>, entra en tu perfil y copia el “API access token”. Solo se envía el identificador de celda a opencellid.org.', 'Sign up at <a href="https://opencellid.org/">opencellid.org</a>, open your profile and copy the “API access token”. Only the cell identifier is sent to opencellid.org.') + '</p></div>' +
    '<label class="chk"><input type="checkbox" id="awake" ' + (LS.get('al_awake', false) ? 'checked' : '') + '> ' + tr('Mantener pantalla encendida (monitoreo continuo)', 'Keep screen on (continuous monitoring)') + '</label><p class="muted small">' + tr('El registro de caídas y puntos funciona mientras la app esté abierta.', 'Outage and point logging works while the app is open.') + '</p>';
  if (MORE === 'about') return back + '<h2 class="first">Antena Libre v' + AL.CFG.version + '</h2><p>' + tr('App gratuita y sin anuncios para medir, entender y mejorar tu señal móvil en cualquier país.', 'Free, ad-free app to measure, understand and improve your mobile signal in any country.') + '</p>' +
    '<div class="card rows"><div><span>' + tr('Versión instalada', 'Installed version') + '</span><b>' + (A && A.getVersionName ? A.getVersionName() + ' (' + A.getVersionCode() + ')' : AL.CFG.version) + '</b></div><div><span>' + tr('Base de torres incluida', 'Bundled tower database') + '</span><b>' + (AL.towers.meta().map(function (m) { return esc(m.name) + ' · ' + m.n; }).join(', ') || '—') + '</b></div></div><button data-act="chkUpd" class="primary">' + tr('Buscar actualización', 'Check for updates') + '</button><div id="updMsg" class="muted small" style="margin:6px 0"></div><h3>' + tr('Privacidad', 'Privacy') + '</h3><p class="muted">' + tr('Tus mediciones, caídas y ubicaciones se guardan solo en tu teléfono. La app no tiene cuentas ni servidores propios. Se conecta a internet únicamente para: teselas de mapa (OpenStreetMap, OpenTopoMap, Esri), la consulta opcional de torres a OpenCelliD (solo el identificador de celda y tu clave) y la prueba de velocidad (Cloudflare). Puedes borrar todo en Mapa → Borrar historial.', 'Your measurements, outages and locations stay on your phone. The app has no accounts or servers of its own. It goes online only for: map tiles (OpenStreetMap, OpenTopoMap, Esri), the optional tower lookup at OpenCelliD (cell identifier and your key only) and the speed test (Cloudflare). You can erase everything in Map → Clear history.') + '</p>' +
    '<h3>' + tr('Límites', 'Limits') + '</h3><p class="muted">' + tr('Las distancias a torres y alcances son estimaciones. Las medidas de antenas son teóricas (simulación y fórmulas estándar); verifica con tu RSRP. Construir y montar antenas es bajo tu responsabilidad.', 'Tower distances and ranges are estimates. Antenna dimensions are theoretical (simulation and standard formulas); verify with your RSRP. Building and mounting antennas is your responsibility.') + '</p>' +
    '<h3>' + tr('Créditos', 'Credits') + '</h3><p class="muted small">© OpenStreetMap contributors · OpenTopoMap · Esri · Leaflet · OpenCelliD (CC BY-SA 4.0): base de torres de ETECSA incluida · Cloudflare</p>';
  return '';
}
function chkUpd() {
  var m = $('#updMsg'); if (!m) return; m.textContent = '…';
  var cur = A && A.getVersionCode ? A.getVersionCode() : null, url = 'https://github.com/' + AL.CFG.repo + '/releases/latest/download/AntenaLibre.apk';
  fetch('https://api.github.com/repos/' + AL.CFG.repo + '/releases/latest').then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (j) {
    var mm = /vc=(\d+)/.exec(j.body || ''), latest = mm ? parseInt(mm[1], 10) : null;
    if (latest != null && cur != null && latest <= cur) m.innerHTML = tr('Ya tienes la última versión (' + cur + ').', 'You already have the latest version (' + cur + ').');
    else m.innerHTML = tr('Hay una versión nueva' + (latest ? ' (' + latest + ')' : '') + ': <a href="' + url + '">descargar e instalar</a>. Se instala encima y conserva tus datos.', 'A new version is available' + (latest ? ' (' + latest + ')' : '') + ': <a href="' + url + '">download and install</a>. It installs over the current one and keeps your data.');
  }).catch(function () { m.innerHTML = tr('No se pudo consultar. Descarga manual: <a href="' + url + '">AntenaLibre.apk</a>', 'Could not check. Manual download: <a href="' + url + '">AntenaLibre.apk</a>'); });
}
function speedHist() {
  var h = LS.get('al_speed', []);
  return h.length ? h.slice(0, 8).map(function (x) { return '<div class="ol"><b>' + AL.fmtDate(x.t) + '</b> · ↓ ' + x.down.toFixed(1) + ' · ↑ ' + (x.up == null ? '--' : x.up.toFixed(1)) + ' Mbps · ' + x.ping.toFixed(0) + ' ms<br><span class="muted">' + esc(x.net || '') + (x.rsrp != null ? ' · ' + x.rsrp + ' dBm' : '') + '</span></div>'; }).join('') : '<p class="muted small">' + tr('Sin pruebas todavía.', 'No tests yet.') + '</p>';
}
async function speedRun() {
  var btn = $('#spBtn'), msg = $('#sp-msg'); btn.disabled = true; msg.textContent = tr('Midiendo ping…', 'Measuring ping…');
  var R = { t: Date.now(), net: S.sig ? S.sig.net : '', rsrp: S.sig ? (S.sig.rsrp != null ? S.sig.rsrp : S.sig.dbm) : null, up: null };
  try {
    var pg = [], i;
    for (i = 0; i < 6; i++) { var t0 = performance.now(); await fetch('https://speed.cloudflare.com/__down?bytes=0&r=' + Math.random(), { cache: 'no-store' }); pg.push(performance.now() - t0); }
    pg.shift(); var avg = pg.reduce(function (a, b) { return a + b; }, 0) / pg.length, jit = 0; for (i = 1; i < pg.length; i++) jit += Math.abs(pg[i] - pg[i - 1]); jit /= (pg.length - 1);
    R.ping = avg; $('#sp-ping').textContent = avg.toFixed(0) + ' ms'; $('#sp-jit').textContent = jit.toFixed(0) + ' ms';
    msg.textContent = tr('Midiendo descarga…', 'Measuring download…');
    var ctl = new AbortController(), t1 = performance.now(), bytes = 0, rd = (await fetch('https://speed.cloudflare.com/__down?bytes=25000000&r=' + Math.random(), { cache: 'no-store', signal: ctl.signal })).body.getReader();
    try { for (;;) { var r = await rd.read(); if (r.done) break; bytes += r.value.length; var dt = (performance.now() - t1) / 1000; $('#sp-down').textContent = (bytes * 8 / dt / 1e6).toFixed(1) + ' Mbps'; if (dt > 8) { ctl.abort(); break; } } } catch (e) {}
    R.down = bytes * 8 / ((performance.now() - t1) / 1000) / 1e6; $('#sp-down').textContent = R.down.toFixed(1) + ' Mbps';
    msg.textContent = tr('Midiendo subida…', 'Measuring upload…');
    try { var t2 = performance.now(); await fetch('https://speed.cloudflare.com/__up', { method: 'POST', body: new Uint8Array(2500000), cache: 'no-store' }); R.up = 2500000 * 8 / ((performance.now() - t2) / 1000) / 1e6; $('#sp-up').textContent = R.up.toFixed(1) + ' Mbps'; } catch (e) { $('#sp-up').textContent = '--'; }
    var h = LS.get('al_speed', []); h.unshift(R); h.length = Math.min(h.length, 30); LS.set('al_speed', h);
    msg.textContent = tr('Listo.', 'Done.');
  } catch (e) { msg.textContent = tr('No se pudo conectar con el servidor de pruebas (¿sin internet o bloqueado?).', 'Could not reach the test server (offline or blocked?).'); }
  btn.disabled = false;
}
function wifiLoad() {
  var box = $('#wifiBox'); if (!box) return;
  if (!A) { box.textContent = tr('Solo disponible en la app', 'Only available in the app'); return; }
  var w; try { w = JSON.parse(A.getWifi()); } catch (e) { w = null; }
  if (!w) { box.textContent = '—'; return; }
  var h = '<div class="card rows"><div><span>Wi‑Fi</span><b>' + (w.enabled ? tr('Activado', 'On') : tr('Apagado', 'Off')) + '</b></div>';
  if (w.ssid) h += '<div><span>' + tr('Conectado a', 'Connected to') + '</span><b>' + esc(w.ssid) + '</b></div><div><span>' + tr('Señal / canal / velocidad', 'Signal / channel / speed') + '</span><b>' + w.rssi + ' dBm · ' + AL.wifiChannel(w.freq) + ' · ' + w.speed + ' Mbps</b></div>';
  h += '</div>';
  var sc = (w.scan || []).slice().sort(function (a, b) { return b.rssi - a.rssi; });
  if (!sc.length) h += '<p class="muted small">' + tr('Sin redes visibles (necesita permiso y ubicación activada).', 'No networks visible (needs permission and location turned on).') + '</p>';
  else {
    h += sc.slice(0, 25).map(function (n) { var q = n.rssi >= -55 ? 4 : n.rssi >= -67 ? 3 : n.rssi >= -75 ? 2 : n.rssi >= -85 ? 1 : 0; return '<div class="ol"><b>' + esc(n.ssid || tr('(oculta)', '(hidden)')) + '</b> <span style="color:' + AL.Q[q + 1].c + '">' + n.rssi + ' dBm</span><br><span class="muted">' + (n.freq < 3000 ? '2.4 GHz' : '5 GHz') + ' · ' + tr('canal ', 'channel ') + AL.wifiChannel(n.freq) + '</span></div>'; }).join('');
    var best = null, bs = 1e99;
    [1, 6, 11].forEach(function (c) { var s = 0; sc.forEach(function (n) { var ch = AL.wifiChannel(n.freq); if (n.freq < 3000 && Math.abs(ch - c) <= 2) s += Math.pow(10, n.rssi / 10) * 1e9; }); if (s < bs) { bs = s; best = c; } });
    h += '<p>' + tr('Canal recomendado en 2.4 GHz: <b>' + best + '</b> (el menos congestionado).', 'Recommended 2.4 GHz channel: <b>' + best + '</b> (least congested).') + '</p>';
  }
  box.innerHTML = h;
}

// ================= EVENTOS =================
var ACT = {
  tab: function (e) { AL.showTab(e.dataset.tab); },
  info: function (e) { AL.openSheet(e.dataset.m); },
  closeSheet: function () { AL.closeSheet(); },
  set: function (e) { if (A) A.openSettings(e.dataset.k); else AL.toast(tr('Solo disponible en la app', 'Only available in the app')); },
  perms: function () { if (A) A.requestPerms(); },
  dialer: function () { if (A) A.openDialer('*#*#4636#*#*'); },
  center: function () { AL.views.map.center(); }, fit: function () { AL.views.map.fit(); },
  lookup: function () { AL.lookupNow(); }, estimate: function () { AL.estimateNow(); }, aim: function () { AL.comp.aim(); },
  offline: function () { S.offline = !S.offline; $('#lmap').classList.toggle('hidden', S.offline); $('#offcv').classList.toggle('hidden', !S.offline); AL.views.map.update(true); if (!S.offline) setTimeout(function () { AL.views.map.show(); }, 50); },
  xp: function () { AL.exp.p(); }, xc: function () { AL.exp.c(); }, xj: function () { AL.exp.j(); }, xs: function () { AL.exp.s(); },
  clear: function (e) { AL.clearHistory(e); },
  tset: function () { AL.comp.set(); }, tnow: function () { AL.comp.now(); }, tbest: function () { AL.comp.best(); }, tclr: function () { AL.comp.clr(); },
  ant: function (e) { AS.sel = e.dataset.id; AL.views.ant.render(); $('main').scrollTop = 0; },
  planZoom: function () { var b = $('#plan-box'); if (b) b.classList.toggle('zoom'); },
  planSave: function () {
    var sv = $('#plan-box svg'); if (!sv) return;
    AL.plans.png(sv.outerHTML, 'plano-' + AS.sel + '-' + Math.round(freqNow()) + 'MHz.png', function (r) { AL.toast(r.indexOf('ERR') === 0 ? r : tr('Plano guardado en ', 'Plan saved in ') + r); });
  },
  aimTower: function (e) { var x = (S.near || [])[parseInt(e.dataset.i, 10)]; if (!x) return; LS.set('al_mtow', { lat: x.lat, lon: x.lon }); AL.core.recompute(); AL.comp.aim(); },
  clearTower: function () { LS.del('al_mtow'); AL.core.recompute(); AL.toast(tr('Torre elegida quitada', 'Picked tower cleared')); },
  chkUpd: function () { chkUpd(); },
  antBack: function () { AS.sel = null; AL.views.ant.render(); },
  tablita: function () { AS.sel = '__tab'; AL.views.ant.render(); $('main').scrollTop = 0; },
  more: function (e) { if (e.dataset.k === 'tablita') { AS.sel = '__tab'; AL.showTab('antenas'); return; } MORE = e.dataset.k; AL.views.more.render(); $('main').scrollTop = 0; },
  speed: function () { speedRun(); },
  wifiscan: function () { if (A) { A.startWifiScan(); AL.toast(tr('Escaneando…', 'Scanning…')); setTimeout(wifiLoad, 3500); } },
  saveKey: function () { LS.set('al_ocid', $('#ocid').value.trim()); AL.toast(tr('Clave guardada', 'Key saved')); }
};
function bindAll() {
  document.addEventListener('click', function (ev) {
    var e = ev.target.closest('[data-act]'); if (!e) return;
    var f = ACT[e.dataset.act]; if (f) f(e);
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.id === 'mapLayer') AL.views.map.setLayer(t.value);
    else if (t.id === 'mapFilter') { S.mapFilter = t.value; S.heatN = -1; AL.views.map.update(true); }
    else if (t.name === 'north') S.useTrue = t.value === 'true' && t.checked;
    else if (t.id === 'awake') { if (A) A.keepScreenOn(t.checked); LS.set('al_awake', t.checked); }
    else if (t.dataset.ch === 'lang') { AL.pref = t.value; LS.set('al_lang', t.value); AL.applyLang(); buildAll(); AL.showTab(S.tab); }
    else if (t.dataset.ch) antChange(t.dataset.ch, t.value);
  });
  document.addEventListener('pointerdown', function (ev) {
    if (ev.target.closest('button')) return;
    var el = ev.target.closest('[data-m]'); if (el) AL.core.startHold(el, ev);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { document.addEventListener(n, function () { AL.core.cancelHold(); }, true); });
  document.addEventListener('pointermove', function (ev) { var p = AL.sx(); if (Math.abs(ev.clientX - p.x) > 14 || Math.abs(ev.clientY - p.y) > 14) AL.core.cancelHold(); });
  document.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  $('#sheet').addEventListener('click', function (ev) { if (ev.target.id === 'sheet') AL.closeSheet(); });
}
function buildAll() {
  AL.views.senal.build(); AL.views.map.build(); AL.views.comp.build();
  $$('nav button').forEach(function (b) { var k = b.dataset.tab; b.textContent = { senal: tr('Señal', 'Signal'), mapa: tr('Mapa', 'Map'), brujula: tr('Brújula', 'Compass'), antenas: tr('Antenas', 'Antennas'), mas: tr('Más', 'More') }[k]; });
}
function boot() {
  AL.core.closeStale(); bindAll(); buildAll();
  if (A && LS.get('al_awake', false)) A.keepScreenOn(true);
  AL.core.tick(); setInterval(AL.core.tick, AL.CFG.pollMs); setInterval(AL.views.comp.tick, 120);
}
fetch('../app/config.json').then(function (r) { return r.json(); }).then(function (c) {
  for (var k in c) { if (k === 'thresholds') { for (var t in c.thresholds) AL.CFG.thresholds[t] = c.thresholds[t]; } else AL.CFG[k] = c[k]; }
}).catch(function () {}).then(function () { AL.towers.load(AL.CFG.towerFiles || [], boot); });
})(window.AL);

;(function(AL){
  if (!AL) return;
  AL.plans = AL.plans || {};
  function mmN(x){ return x < 100 ? x.toFixed(1) : String(Math.round(x)); }
  function cmN(x){ return (x / 10).toFixed(2).replace(/\.?0+$/, ''); }
  function fmtBoth(x){ return cmN(x) + ' cm (' + mmN(x) + ' mm)'; }

  var NAMES = {
    yagi3: 'YAGI DE 3 ELEMENTOS',
    yagi5: 'YAGI DE 5 ELEMENTOS',
    biquad: 'BIQUAD / DOBLE ROMBO',
    dipolo: 'DIPOLO DE MEDIA ONDA',
    gp: 'MONOPOLO GROUND PLANE',
    corner: 'REFLECTOR DE ESQUINA 90°',
    cantenna: 'CANTENNA (GUÍA CILÍNDRICA)',
    dish: 'PARABÓLICA DE REJILLA'
  };

  AL.plans.sheet = function(id, freq, opts){
    var key = id || 'yagi3';
    var f = Number(freq) || 1842.5;
    var o = opts || {};
    var l = 299792.458 / f;
    var title = NAMES[key] || key.toUpperCase();
    var chokeD = l / 3;
    var gap = 0.02 * l;

    var topLine = '';
    var mainSvg = '';
    var midSvg = '';
    var connSvg = '';
    var mountSvg = '';
    var footerNotes = '';

    if (key === 'yagi3' || key === 'yagi5') {
      var Y = (AL.YAGIS && AL.YAGIS[key]) || (key === 'yagi5'
        ? { L: [0.50, 0.458, 0.435, 0.425, 0.415], X: [0, 0.18, 0.34, 0.56, 0.82] }
        : { L: [0.495, 0.458, 0.432], X: [0, 0.20, 0.45] });
      var boom = Y.X[Y.X.length - 1] * l;
      var boomTot = boom + 40;
      var s1 = Y.X.length > 1 ? (Y.X[1] - Y.X[0]) * l : 0.2 * l;
      var s2 = Y.X.length > 2 ? (Y.X[Y.X.length - 1] - Y.X[1]) * l : 0.25 * l;
      var dLen = Y.L[1] * l;
      var arm = (dLen - gap) / 2;
      var rod = Math.max(1.5, Math.min(6, +(0.01 * l).toFixed(1)));
      topLine = 'Largo total del travesaño (boom): ' + fmtBoth(boom) + ' · Total con sobra: ' + mmN(boomTot) + ' mm | Varilla Ø ~' + rod + ' mm';

      var elsSvg = '';
      var drillPts = '';
      Y.L.forEach(function(L_, idx){
        var ex = 140 + (Y.X[idx] / (Y.X[Y.X.length - 1] || 1)) * 420;
        var elLen = L_ * l;
        var halfH = Math.max(24, Math.min(56, (elLen / l) * 95));
        var nm = idx === 0 ? 'R' : (idx === 1 ? 'D' : 'd' + (idx - 1));
        var col = idx === 0 ? '#c2410c' : (idx === 1 ? '#15803d' : '#1d4ed8');
        var lbl = idx === 0 ? (nm + ': ' + mmN(elLen) + ' mm') : (idx === 1 ? (nm + ': ' + mmN(elLen) + ' mm') : (nm + ': ' + mmN(elLen) + ' mm'));
        var subLbl = idx === 0 ? cmN(elLen) + ' cm' : (idx === 1 ? 'activo en el centro' : cmN(elLen) + ' cm');
        elsSvg += '<line x1="' + ex.toFixed(1) + '" y1="' + (95 - halfH).toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + (95 + halfH).toFixed(1) + '" stroke="' + col + '" stroke-width="6" stroke-linecap="round"/>';
        elsSvg += '<text x="' + ex.toFixed(1) + '" y="' + (95 - halfH - 18).toFixed(1) + '" font-size="13" font-weight="700" fill="#111" text-anchor="middle">' + lbl + '</text>';
        elsSvg += '<text x="' + ex.toFixed(1) + '" y="' + (95 - halfH - 4).toFixed(1) + '" font-size="11.5" fill="#334155" text-anchor="middle">' + subLbl + '</text>';

        var dp = Math.round(Y.X[idx] * l + 20);
        drillPts += '<circle cx="' + ex.toFixed(1) + '" cy="58" r="4" fill="#111"/>';
        drillPts += '<text x="' + ex.toFixed(1) + '" y="22" font-size="12" font-weight="700" fill="#111" text-anchor="middle">' + dp + ' mm</text>';
        drillPts += '<text x="' + ex.toFixed(1) + '" y="36" font-size="11" fill="#334155" text-anchor="middle">' + nm + ' · Ø ' + rod + ' mm</text>';
      });

      mainSvg = '<rect x="115" y="91" width="470" height="8" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>' +
        elsSvg +
        '<line x1="140" y1="162" x2="350" y2="162" stroke="#111" stroke-width="1.2"/>' +
        '<text x="245" y="177" font-size="12" font-weight="700" fill="#111" text-anchor="middle">' + fmtBoth(s1) + '</text>' +
        '<line x1="350" y1="162" x2="560" y2="162" stroke="#111" stroke-width="1.2"/>' +
        '<text x="455" y="177" font-size="12" font-weight="700" fill="#111" text-anchor="middle">' + fmtBoth(s2) + '</text>' +
        '<text x="350" y="198" font-size="12.5" font-weight="700" fill="#111" text-anchor="middle">R = Reflector | D = Activo | d1.. = Directores</text>';

      midSvg = '<rect x="95" y="53" width="510" height="10" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>' +
        drillPts +
        '<text x="350" y="84" font-size="12" fill="#334155" text-anchor="middle">Medidas desde el extremo del reflector (incluyen 20 mm de sobra) · broca Ø ' + rod + ' mm</text>';

      connSvg = '<line x1="110" y1="45" x2="326" y2="45" stroke="#c2410c" stroke-width="6" stroke-linecap="round"/>' +
        '<line x1="354" y1="45" x2="570" y2="45" stroke="#c2410c" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="326" cy="45" r="5" fill="#15803d"/><circle cx="354" cy="45" r="5" fill="#1d4ed8"/>' +
        '<text x="218" y="26" font-size="12.5" font-weight="700" fill="#111" text-anchor="middle">' + fmtBoth(arm) + '</text>' +
        '<text x="340" y="22" font-size="11.5" font-weight="700" fill="#111" text-anchor="middle">sep ' + mmN(gap) + ' mm</text>' +
        '<text x="462" y="26" font-size="12.5" font-weight="700" fill="#111" text-anchor="middle">' + fmtBoth(arm) + '</text>' +
        '<text x="255" y="72" font-size="12" fill="#111" text-anchor="end">Suelda vivo (centro) aquí</text>' +
        '<text x="425" y="72" font-size="12" fill="#111" text-anchor="start">Suelda malla aquí</text>' +
        '<ellipse cx="430" cy="96" rx="34" ry="12" fill="none" stroke="#1e293b" stroke-width="3.5"/>' +
        '<path d="M326 45 L326 84 L396 96 M354 45 L354 84 L396 96 M464 96 L540 102" fill="none" stroke="#334155" stroke-width="2.5"/>' +
        '<text x="472" y="88" font-size="11.5" font-weight="700" fill="#111">Choke de RF: 3–4 vueltas (Ø ≈ ' + fmtBoth(chokeD) + ')</text>';

      mountSvg = '<rect x="130" y="54" width="440" height="10" rx="2" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>' +
        '<line x1="210" y1="22" x2="210" y2="92" stroke="#c2410c" stroke-width="5"/>' +
        '<line x1="340" y1="22" x2="340" y2="92" stroke="#15803d" stroke-width="5"/>' +
        '<line x1="470" y1="22" x2="470" y2="92" stroke="#1d4ed8" stroke-width="5"/>' +
        '<rect x="331" y="50" width="18" height="18" fill="none" stroke="#f59e0b" stroke-width="2"/>' +
        '<text x="235" y="16" font-size="11.5" font-weight="700" fill="#111">Travesaño aislante o aluminio</text>' +
        '<text x="358" y="38" font-size="11.5" font-weight="700" fill="#111">Soportes no metálicos</text>' +
        '<text x="488" y="82" font-size="11.5" font-weight="700" fill="#111">Cable coaxial 50 ohms (RG58 / SMA)</text>';

      footerNotes = '<b>CONEXIÓN:</b> Malla del coaxial a un brazo del activo, vivo al otro. Los elementos pasivos no se conectan eléctricamente al cable.<br>' +
        '<b>ORIENTACIÓN:</b> Reflector (R) queda ATRÁS y directores hacia la torre. Apuntar con brújula al RSRP de la torre más cercana.';
    } else if (key === 'biquad') {
      var sd = 0.249 * l, wt = Math.round(8 * sd + 8), sp = 0.126 * l, W = 1.41 * l, Hh = 1.14 * l;
      topLine = 'Elemento radiante: alambre de cobre Ø ~2 mm · Largo total ~' + fmtBoth(wt);
      mainSvg = '<polygon points="220,95 310,35 340,95 310,155" fill="none" stroke="#c2410c" stroke-width="6"/>' +
        '<polygon points="340,95 370,35 460,95 370,155" fill="none" stroke="#c2410c" stroke-width="6"/>' +
        '<text x="340" y="22" font-size="13" font-weight="700" fill="#111" text-anchor="middle">Lado rombo: ' + fmtBoth(sd) + ' · Centro: sep 2 mm</text>' +
        '<text x="340" y="182" font-size="12.5" font-weight="700" fill="#111" text-anchor="middle">Ancho total ~' + fmtBoth(2 * sd * Math.SQRT2) + ' · Alto ~' + fmtBoth(sd * Math.SQRT2) + '</text>';
      midSvg = '<rect x="175" y="12" width="130" height="72" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>' +
        '<circle cx="240" cy="48" r="5" fill="#fff" stroke="#111" stroke-width="1.5"/>' +
        '<text x="320" y="34" font-size="12" font-weight="700" fill="#111">Placa: ' + mmN(W) + ' × ' + mmN(Hh) + ' mm</text>' +
        '<text x="320" y="54" font-size="11.5" fill="#334155">Agujero central Ø 5–6 mm (coaxial)</text>';
      connSvg = '<line x1="250" y1="48" x2="334" y2="48" stroke="#c2410c" stroke-width="5"/>' +
        '<line x1="346" y1="48" x2="430" y2="48" stroke="#c2410c" stroke-width="5"/>' +
        '<text x="340" y="24" font-size="12" font-weight="700" fill="#111" text-anchor="middle">Vivo / Malla · Sep 2 mm</text>' +
        '<ellipse cx="420" cy="86" rx="30" ry="10" fill="none" stroke="#1e293b" stroke-width="3"/>' +
        '<text x="458" y="88" font-size="11.5" font-weight="700" fill="#111">Choke: Ø ≈ ' + fmtBoth(chokeD) + '</text>';
      mountSvg = '<line x1="210" y1="20" x2="210" y2="95" stroke="#64748b" stroke-width="6"/>' +
        '<line x1="360" y1="35" x2="360" y2="85" stroke="#f59e0b" stroke-width="3"/>' +
        '<line x1="360" y1="55" x2="440" y2="55" stroke="#c2410c" stroke-width="5"/>' +
        '<text x="380" y="28" font-size="12" font-weight="700" fill="#111">Separación reflector: ' + fmtBoth(sp) + '</text>';
      footerNotes = '<b>CONEXIÓN:</b> Vivo a un lado del centro y malla al otro, sin tocarse.<br>' +
        '<b>ORIENTACIÓN:</b> Cara abierta del rombo apuntando hacia la torre.';
    } else {
      var half = 0.47 * l, armD = (half - gap) / 2, qtr = 0.235 * l;
      topLine = 'Longitud de onda λ = ' + fmtBoth(l) + ' | Media onda λ/2 ≈ ' + fmtBoth(half) + ' | Cuarto onda λ/4 ≈ ' + fmtBoth(qtr);
      mainSvg = '<line x1="150" y1="92" x2="326" y2="92" stroke="#15803d" stroke-width="6" stroke-linecap="round"/>' +
        '<line x1="354" y1="92" x2="530" y2="92" stroke="#15803d" stroke-width="6" stroke-linecap="round"/>' +
        '<text x="238" y="68" font-size="13" font-weight="700" fill="#111" text-anchor="middle">Brazo: ' + fmtBoth(armD) + '</text>' +
        '<text x="442" y="68" font-size="13" font-weight="700" fill="#111" text-anchor="middle">Brazo: ' + fmtBoth(armD) + '</text>' +
        '<text x="340" y="122" font-size="12" font-weight="700" fill="#111" text-anchor="middle">Gap: ' + mmN(gap) + ' mm · Total: ' + fmtBoth(half) + '</text>';
      midSvg = '<text x="340" y="34" font-size="12.5" font-weight="700" fill="#111" text-anchor="middle">Cortar +10 mm de sobra y limar a medida exacta</text>' +
        '<text x="340" y="56" font-size="12" fill="#334155" text-anchor="middle">Soportes no metálicos · Sellar uniones con cinta autofundente</text>';
      connSvg = '<ellipse cx="340" cy="68" rx="36" ry="12" fill="none" stroke="#1e293b" stroke-width="3.5"/>' +
        '<text x="340" y="32" font-size="12.5" font-weight="700" fill="#111" text-anchor="middle">Choke de RF: 3–4 vueltas (Ø ≈ ' + fmtBoth(chokeD) + ')</text>';
      mountSvg = '<line x1="340" y1="22" x2="340" y2="92" stroke="#64748b" stroke-width="5"/>' +
        '<text x="340" y="84" font-size="12" font-weight="700" fill="#111" text-anchor="middle">Montar en mástil aislado · Coaxial 50 Ω</text>';
      footerNotes = '<b>CONEXIÓN:</b> Vivo al centro del elemento activo, malla al lado opuesto.<br>' +
        '<b>ORIENTACIÓN:</b> Girar en pasos de 5° observando RSRP y SINR.';
    }

    return '<div style="background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font-family:Arial,Helvetica,sans-serif;">' +
      '<svg viewBox="0 0 680 960" width="100%" style="display:block;background:#ffffff;border:1px solid #e2e8f0;border-radius:6px;">' +
        '<rect x="0" y="0" width="680" height="960" fill="#ffffff"/>' +
        '<text x="340" y="34" font-size="18" font-weight="800" fill="#0f172a" text-anchor="middle">ANTENA LIBRE - GUÍA DE CONSTRUCCIÓN Y MEDIDAS EXACTAS</text>' +
        '<text x="340" y="58" font-size="16" font-weight="800" fill="#0f172a" text-anchor="middle">' + title + ' (' + f + ' MHz)</text>' +
        '<text x="340" y="80" font-size="12" fill="#334155" text-anchor="middle">' + topLine + '</text>' +
        '<line x1="24" y1="92" x2="656" y2="92" stroke="#cbd5e1" stroke-width="1"/>' +
        '<text x="340" y="114" font-size="13.5" font-weight="800" fill="#0f172a" text-anchor="middle">ELEMENTOS Y COTAS DE FABRICACIÓN</text>' +
        '<g transform="translate(0,122)">' + mainSvg + '</g>' +
        '<line x1="24" y1="335" x2="656" y2="335" stroke="#e2e8f0" stroke-width="1"/>' +
        '<text x="340" y="357" font-size="13.5" font-weight="800" fill="#0f172a" text-anchor="middle">PLANTILLA / RECUENTO DE MEDIDAS</text>' +
        '<g transform="translate(0,365)">' + midSvg + '</g>' +
        '<line x1="24" y1="470" x2="656" y2="470" stroke="#e2e8f0" stroke-width="1"/>' +
        '<text x="340" y="492" font-size="13.5" font-weight="800" fill="#0f172a" text-anchor="middle">ELEMENTO ACTIVO - DETALLE DE CONEXIÓN Y CHOKE</text>' +
        '<g transform="translate(0,500)">' + connSvg + '</g>' +
        '<line x1="24" y1="635" x2="656" y2="635" stroke="#e2e8f0" stroke-width="1"/>' +
        '<text x="340" y="657" font-size="13.5" font-weight="800" fill="#0f172a" text-anchor="middle">MONTAJE Y SOPORTES</text>' +
        '<g transform="translate(0,665)">' + mountSvg + '</g>' +
        '<rect x="20" y="785" width="640" height="155" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>' +
        '<text x="36" y="810" font-size="12.5" font-weight="800" fill="#0f172a">CONEXIÓN, HERRAMIENTAS Y ORIENTACIÓN</text>' +
        '<text x="36" y="832" font-size="11.5" fill="#1e293b">• Coaxial 50 Ω (RG58 / SMA): vivo a un lado y malla al otro, sin cortocircuito.</text>' +
        '<text x="36" y="852" font-size="11.5" fill="#1e293b">• Choke de RF: 3–4 vueltas junto al punto de alimentación; sellar con cinta autofundente.</text>' +
        '<text x="36" y="872" font-size="11.5" fill="#1e293b">• Herramientas: regla/cinta (mm), calibre, lápiz fino, sierra/alicate, lima, soldador y estaño.</text>' +
        '<text x="36" y="892" font-size="11.5" fill="#1e293b">• Orientación: apuntar hacia la torre y ajustar en pasos de 5° mirando RSRP y SINR.</text>' +
        '<text x="36" y="920" font-size="11" fill="#475569">Frecuencia activa: ' + f + ' MHz · λ = ' + mmN(l) + ' mm</text>' +
      '</svg>' +
      '<div class="muted small" style="margin-top:6px;">' + footerNotes + '</div>' +
    '</div>';
  };

  if (typeof AL.plans.png !== 'function') {
    AL.plans.png = function(_, __, cb){ if (cb) cb('ERR: no disponible'); };
  }
})(window.AL);

;(function(AL){
  if (!AL) return;
  AL.plans = AL.plans || {};
  function mmN(x){ return x < 100 ? x.toFixed(1) : String(Math.round(x)); }
  function cmN(x){ return (x / 10).toFixed(2).replace(/\.?0+$/, ''); }
  function fmtB(x){ return cmN(x) + ' cm (' + mmN(x) + ' mm)'; }

  AL.plans.sheet = function(id, freq){
    var key = id || 'yagi3';
    var f = Number(freq) || 1842.5;
    var l = 299792.458 / f;
    var gap = 0.02 * l;
    var chokeD = l / 3;
    var body = '';

    if (key === 'yagi3' || key === 'yagi5') {
      var Y = (AL.YAGIS && AL.YAGIS[key]) || (key === 'yagi5'
        ? { L: [0.50, 0.458, 0.435, 0.425, 0.415], X: [0, 0.18, 0.34, 0.56, 0.82] }
        : { L: [0.495, 0.458, 0.432], X: [0, 0.20, 0.45] });
      var boom = Y.X[Y.X.length - 1] * l;
      var arm = (Y.L[1] * l - gap) / 2;
      body = '<div style="font-weight:700;margin-bottom:4px;">' + key.toUpperCase() + ' · ' + f + ' MHz</div>' +
        '<div class="small">Boom: ' + fmtB(boom) + ' · Activo: ' + fmtB(Y.L[1] * l) + ' (brazos ' + fmtB(arm) + ', gap ' + mmN(gap) + ' mm)</div>' +
        '<div class="small">Choke: 3–4 vueltas Ø ≈ ' + fmtB(chokeD) + '</div>';
    } else if (key === 'biquad') {
      var sd = 0.249 * l, sp = 0.126 * l, W = 1.41 * l, Hh = 1.14 * l;
      body = '<div style="font-weight:700;margin-bottom:4px;">BIQUAD · ' + f + ' MHz</div>' +
        '<div class="small">Lado rombo: ' + fmtB(sd) + ' · Separación reflector: ' + fmtB(sp) + '</div>' +
        '<div class="small">Reflector: ' + mmN(W) + ' × ' + mmN(Hh) + ' mm · Choke Ø ≈ ' + fmtB(chokeD) + '</div>';
    } else {
      var half = 0.47 * l, armS = (half - gap) / 2, qtr = 0.235 * l;
      body = '<div style="font-weight:700;margin-bottom:4px;">' + key.toUpperCase() + ' · ' + f + ' MHz</div>' +
        '<div class="small">λ/2 ≈ ' + fmtB(half) + ' (brazo ' + fmtB(armS) + ') · λ/4 ≈ ' + fmtB(qtr) + '</div>' +
        '<div class="small">Gap: ' + mmN(gap) + ' mm · Choke Ø ≈ ' + fmtB(chokeD) + '</div>';
    }

    return '<div style="background:#0b1220;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:10px;">' + body + '</div>';
  };

  if (typeof AL.plans.png !== 'function') {
    AL.plans.png = function(_, __, cb){ if (cb) cb('ERR: no disponible'); };
  }
})(window.AL);
