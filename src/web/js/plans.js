(function (AL) {
'use strict';
var tr = AL.L, esc = AL.esc;
var CU = '#c2703d', BL = '#111827', INK = '#111827', GR = '#9ca3af', GN = '#15803d', MET = 'url(#metal)';
function lam(f) { return 299792.458 / f; }
function fx(x, d) { var s = x.toFixed(d); return s.indexOf('.') >= 0 ? s.replace(/0+$/, '').replace(/\.$/, '') : s; }
function m1(x) { return x < 100 ? fx(x, 1) : String(Math.round(x)); }
function cm(x) { return fx(x / 10, 2); }
function both(x) { return cm(x) + ' cm (' + m1(x) + ' mm)'; }
function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 22) + '" fill="' + (o.c || INK) + '" text-anchor="' + (o.a || 'middle') + '" font-weight="' + (o.w || 400) + '"' + (o.r ? ' transform="rotate(' + o.r + ' ' + x + ' ' + y + ')"' : '') + '>' + s + '</text>'; }
function crod(x1, y1, x2, y2, w) {
  w = w || 8; var g = function (c, k) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + (w * k) + '" stroke-linecap="round"/>'; };
  return g('#9a4a22', 1) + g('#c8743f', 0.72) + g('#ecaf84', 0.3);
}
function ln(x1, y1, x2, y2, c, w, d) {
  if (c === CU && !d) return crod(x1, y1, x2, y2, w); return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '"' + (d ? ' stroke-dasharray="' + d + '"' : '') + ' stroke-linecap="round"/>'; }
function rc(x, y, w, h, f, s, r) { var fl = (f === '#e5e7eb' || f === '#d1d5db' || f === '#f3f4f6') ? MET : (f || 'none'); return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fl + '" stroke="' + (fl === MET ? '#6b7280' : (s || INK)) + '" stroke-width="2"' + (r ? ' rx="' + r + '"' : '') + '/>'; }
function dh(x1, x2, y, label, o) { return ln(x1, y - 9, x1, y + 9, BL, 1.5) + ln(x2, y - 9, x2, y + 9, BL, 1.5) + '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + BL + '" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t((x1 + x2) / 2, y - 12, label, { s: (o && o.s) || 21, c: BL, w: 500 }); }
function dv(x, y1, y2, label, o) { return ln(x - 9, y1, x + 9, y1, BL, 1.5) + ln(x - 9, y2, x + 9, y2, BL, 1.5) + '<line x1="' + x + '" y1="' + y1 + '" x2="' + x + '" y2="' + y2 + '" stroke="' + BL + '" stroke-width="2" marker-start="url(#ar)" marker-end="url(#ar)"/>' + t(x - 12, (y1 + y2) / 2, label, { s: (o && o.s) || 21, c: BL, w: 600, r: -90 }); }
function para(x, y, w, text, o) {
  o = o || {}; var s = o.s || 21, n = Math.max(10, Math.floor(w / (s * 0.5))), words = String(text).split(' '), lines = [], cur = '';
  words.forEach(function (wd) { if ((cur + ' ' + wd).trim().length > n) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); });
  if (cur) lines.push(cur);
  return lines.map(function (l, i) { return t(x, y + i * (s + 6), l, { s: s, a: 'start', c: o.c, w: o.w }); }).join('') + '|' + lines.length * (s + 6);
}
function P(x, y, w, text, o) { var r = para(x, y, w, text, o).split('|'); return { svg: r[0], h: parseFloat(r[1]) }; }
function sec(y, txt) { return t(432, y, txt, { s: 25, w: 700 }); }
function wire(d, w) { w = w || 8; var g = function (c, k) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w * k) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }; return g('#9a4a22', 1) + g('#c8743f', 0.72) + g('#ecaf84', 0.3); }
function defs() { return '<defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5f7"/><stop offset=".35" stop-color="#c9cdd3"/><stop offset=".6" stop-color="#eceef1"/><stop offset="1" stop-color="#aab0b8"/></linearGradient><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + BL + '"/></marker></defs>'; }
function titleOf(id, f) {
  var N = { dipolo: ['DIPOLO DE MEDIA ONDA', 'HALF-WAVE DIPOLE'], gp: ['MONOPOLO GROUND PLANE', 'GROUND-PLANE MONOPOLE'], yagi3: ['YAGI DE 3 ELEMENTOS', '3-ELEMENT YAGI'], yagi5: ['YAGI DE 5 ELEMENTOS', '5-ELEMENT YAGI'], corner: ['REFLECTOR DE ESQUINA 90°', '90° CORNER REFLECTOR'], cantenna: ['CANTENNA (GUÍA DE ONDA)', 'CANTENNA (WAVEGUIDE)'], dish: ['PARABÓLICA DE REJILLA', 'GRID PARABOLIC DISH'], biquad: ['BIQUAD (DOBLE ROMBO)', 'BIQUAD (DOUBLE DIAMOND)'] }[id];
  return [tr(N[0], N[1]), tr('GUÍA DE CONSTRUCCIÓN Y MEDIDAS EXACTAS · ' + fx(f, 1) + ' MHz', 'BUILD GUIDE AND EXACT DIMENSIONS · ' + fx(f, 1) + ' MHz')];
}
function icons(x, y) {
  var o = '';
  o += '<circle cx="' + (x + 30) + '" cy="' + (y + 28) + '" r="26" fill="#d1d5db" stroke="#6b7280" stroke-width="2"/><circle cx="' + (x + 30) + '" cy="' + (y + 28) + '" r="9" fill="#f6f5ef" stroke="#6b7280" stroke-width="2"/>';
  o += '<path d="M ' + (x + 80) + ' ' + (y + 8) + ' L ' + (x + 118) + ' ' + (y + 46) + ' M ' + (x + 118) + ' ' + (y + 8) + ' L ' + (x + 80) + ' ' + (y + 46) + '" stroke="#6b7280" stroke-width="6" stroke-linecap="round"/><path d="M ' + (x + 100) + ' ' + (y + 27) + ' L ' + (x + 128) + ' ' + (y + 55) + ' M ' + (x + 100) + ' ' + (y + 27) + ' L ' + (x + 72) + ' ' + (y + 55) + '" stroke="#2563eb" stroke-width="9" stroke-linecap="round"/>';
  o += '<rect x="' + (x + 150) + '" y="' + (y + 22) + '" width="92" height="20" rx="9" fill="#374151"/><path d="M ' + (x + 150) + ' ' + (y + 32) + ' L ' + (x + 118 + 18) + ' ' + (y + 32) + '" stroke="#9ca3af" stroke-width="5" stroke-linecap="round"/>';
  return o;
}
function ruler(x, y, w) {
  var o = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="44" rx="3" fill="#f2c94c" stroke="#a98400" stroke-width="2"/>', i;
  for (i = 0; i * 6 < w - 12; i++) { var big = i % 10 === 0, mid = i % 5 === 0; o += '<line x1="' + (x + 8 + i * 6) + '" y1="' + y + '" x2="' + (x + 8 + i * 6) + '" y2="' + (y + (big ? 24 : mid ? 18 : 11)) + '" stroke="#5b4a00" stroke-width="1.4"/>'; if (big && i > 0) o += t(x + 8 + i * 6, y + 38, String(i / 10), { s: 15, c: '#5b4a00' }); }
  return o;
}
function footer(y, conn, orient, extra) {
  y += 30;
  var out = t(432, y, tr('CONEXIÓN, HERRAMIENTAS Y ORIENTACIÓN', 'CONNECTION, TOOLS AND ORIENTATION'), { s: 27, w: 800 }), yy = y + 42;
  var a = P(40, yy + 22, 400, conn, { s: 20 }), b = P(40, yy + 22 + a.h + 44, 400, orient, { s: 20 });
  out += t(40, yy, tr('CONEXIÓN:', 'CONNECTION:'), { s: 21, w: 800, a: 'start' }) + a.svg + t(40, yy + 22 + a.h + 22, tr('ORIENTACIÓN:', 'ORIENTATION:'), { s: 21, w: 800, a: 'start' }) + b.svg;
  var c = P(450, yy + 22, 380, extra || '', { s: 19 });
  out += t(450, yy, tr('HERRAMIENTAS:', 'TOOLS:'), { s: 21, w: 800, a: 'start' }) + c.svg;
  var ry = yy + 22 + c.h + 14; out += ruler(450, ry, 380) + icons(560, ry + 56);
  var hL = yy + 22 + a.h + 44 + b.h, hR = ry + 56 + 66;
  return { svg: out, h: Math.max(hL, hR) + 30 };
}
function frame(id, f, body, H) {
  var ti = titleOf(id, f);
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 864 ' + H + '" width="864" height="' + H + '" font-family="Arial,Helvetica,sans-serif" class="plan">' + defs() + '<rect width="864" height="' + H + '" fill="#f6f5ef"/><rect x="14" y="14" width="836" height="' + (H - 28) + '" fill="none" stroke="#9ca3af" stroke-width="3" rx="4"/>' +
    t(432, 62, ti[0], { s: 36, w: 800 }) + t(432, 104, ti[1], { s: 24, w: 700, c: '#374151' }) + body + '</svg>';
}
function tools() { return tr('Regla/cinta (mm), calibre, lápiz fino, sierra o alicate de corte, lima, soldador y estaño, cinta autofundente.', 'Ruler/tape (mm), caliper, fine pencil, saw or cutters, file, soldering iron and solder, self-fusing tape.'); }
function std(l) { var s = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8], v = 0.01 * l, b = s[0]; s.forEach(function (x) { if (Math.abs(x - v) < Math.abs(b - v)) b = x; }); return b; }
function choke(x, y, f) { return '<circle cx="' + x + '" cy="' + y + '" r="34" fill="none" stroke="#374151" stroke-width="6"/><circle cx="' + x + '" cy="' + y + '" r="24" fill="none" stroke="#374151" stroke-width="6"/>' + t(x + 56, y - 6, tr('choke: 3–4 vueltas', 'choke: 3–4 turns'), { a: 'start', s: 20 }) + t(x + 56, y + 20, 'Ø ≈ ' + both(lam(f) / 3), { a: 'start', s: 20, c: BL, w: 600 }); }

var B = {};
// ---------------- BIQUAD ----------------
B.biquad = function (f) {
  var l = lam(f), s = 0.249 * l, D = s * Math.SQRT2, gap = 2, wireT = Math.round(8 * s + 8), rod = std(l), y = 150, out = '';
  var sp = 0.126 * l, W = 1.41 * l, Hh = 1.14 * l, disc = 1.2 * l, hole = 5.5;
  out += sec(y + 20, tr('ELEMENTO RADIANTE (ALAMBRE DE COBRE)', 'RADIATING ELEMENT (COPPER WIRE)'));
  out += dh(60, 804, y + 80, tr('Largo total del alambre: ' + both(wireT) + ' (Ø ≈ ' + rod + ' mm, cobre sólido)', 'Total wire length: ' + both(wireT) + ' (Ø ≈ ' + rod + ' mm, solid copper)'), { s: 21 });
  out += ln(60, y + 108, 804, y + 108, CU, 9);
  var k = 600 / (2 * D), d2 = D * k, cx = 432, topY = y + 205, cy = topY + d2 / 2;
  out += dh(cx - d2, cx + d2, y + 178, tr('Ancho total ', 'Total width ') + both(2 * D));
  var L0 = cx - d2 / 2, R0 = cx + d2 / 2;
  out += wire('M ' + (cx - 1) + ' ' + cy + ' L ' + L0 + ' ' + (cy - d2 / 2) + ' L ' + (cx - d2) + ' ' + cy + ' L ' + L0 + ' ' + (cy + d2 / 2) + ' L ' + (cx - 1) + ' ' + cy) + wire('M ' + (cx + 1) + ' ' + cy + ' L ' + R0 + ' ' + (cy - d2 / 2) + ' L ' + (cx + d2) + ' ' + cy + ' L ' + R0 + ' ' + (cy + d2 / 2) + ' L ' + (cx + 1) + ' ' + cy);
  out += ln(cx - 8, cy + 6, cx - 8, cy + 70, '#111', 5) + ln(cx + 8, cy + 6, cx + 8, cy + 70, '#111', 5) + rc(cx - 14, cy + 70, 28, 70, '#1f2937', '#111', 5);
  out += t(cx - 40, cy + 100, tr('vivo (centro)', 'center conductor'), { a: 'end', s: 19 }) + t(cx + 40, cy + 100, tr('malla', 'shield'), { a: 'start', s: 19 }) + t(cx, cy + 165, tr('Suelda el vivo a un lado del centro y la malla al otro', 'Solder the center conductor to one side and the shield to the other'), { s: 19 });
  out += t(cx, cy + 196, tr('Separación en el centro: ' + gap + ' mm (¡no deben tocarse!)', 'Center gap: ' + gap + ' mm (they must not touch!)'), { s: 20, c: '#b91c1c', w: 700 });
  out += t(cx - d2 * 0.75 - 10, cy - d2 * 0.25 - 8, tr('Lado ', 'Side ') + cm(s) + ' cm', { s: 20, c: BL, w: 700, r: -45 }) + t(cx - d2 * 0.75 + 12, cy - d2 * 0.25 + 14, '(' + m1(s) + ' mm)', { s: 18, c: BL, r: -45 });
  out += dv(60, cy - d2 / 2, cy + d2 / 2, both(D)) + t(cx + d2 - 6, cy - d2 / 2 - 6, tr('8 esquinas de 90°', '8 corners of 90°'), { s: 18, c: '#6b7280', a: 'end' });
  y = cy + 270;
  out += sec(y, tr('REFLECTOR (PLACA O DISCO TRASERO)', 'REFLECTOR (BACK PLATE OR DISC)'));
  var k2 = 300 / W, ry = y + 40;
  out += rc(60, ry, W * k2, Hh * k2, '#e5e7eb', INK, 6) + dh(60, 60 + W * k2, ry + Hh * k2 + 50, both(W)) + dv(40, ry, ry + Hh * k2, both(Hh)) + t(60 + W * k2 / 2, ry + Hh * k2 / 2, 'A', { s: 36, w: 800, c: '#6b7280' });
  var dk = 250 / disc, dcx = 600, dcy = ry + disc * dk / 2 + 10;
  out += '<circle cx="' + dcx + '" cy="' + dcy + '" r="' + (disc * dk / 2) + '" fill="#e5e7eb" stroke="' + INK + '" stroke-width="2"/><circle cx="' + dcx + '" cy="' + dcy + '" r="9" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' + dh(dcx - disc * dk / 2, dcx + disc * dk / 2, dcy + disc * dk / 2 + 40, 'Ø ' + both(disc)) + t(dcx + disc * dk / 2 + 8, dcy - 14, 'B', { s: 36, w: 800, c: '#6b7280', a: 'start' });
  out += t(dcx, dcy - disc * dk / 2 - 14, tr('Agujero central Ø ' + hole + ' mm', 'Center hole Ø ' + hole + ' mm'), { s: 19 });
  y = Math.max(ry + Hh * k2 + 100, dcy + disc * dk / 2 + 80);
  out += sec(y, tr('SEPARACIÓN Y SOPORTES (VISTA LATERAL / CORTE)', 'SPACING AND STANDOFFS (SIDE VIEW / CUT)'));
  var sy = y + 60, sx = 400, kk = 6;
  out += rc(sx, sy, 16, 280, '#d1d5db', INK, 2) + rc(sx + 16, sy + 50, sp * kk, 16, '#e5e7eb', INK, 2) + rc(sx + 16, sy + 214, sp * kk, 16, '#e5e7eb', INK, 2);
  out += wire('M ' + (sx + 16 + sp * kk) + ' ' + (sy + 20) + ' L ' + (sx + 16 + sp * kk) + ' ' + (sy + 135) + ' L ' + (sx + 16 + sp * kk) + ' ' + (sy + 260), 10);
  out += '<path d="M ' + (sx - 70) + ' ' + (sy + 140) + ' L ' + (sx + 16 + sp * kk) + ' ' + (sy + 140) + '" stroke="#111" stroke-width="7"/>' + rc(sx - 100, sy + 128, 30, 24, '#d4a017', INK, 3);
  out += dh(sx + 16, sx + 16 + sp * kk, sy - 12, both(sp)) + t(sx + 16 + sp * kk + 40, sy + 60, tr('Soportes NO metálicos', 'NON-metal standoffs'), { a: 'start', s: 20 }) + t(sx + 16 + sp * kk + 40, sy + 84, tr('(plástico, madera seca, goma)', '(plastic, dry wood, rubber)'), { a: 'start', s: 18, c: '#6b7280' }) + t(sx - 110, sy + 185, tr('Coaxial 50 Ω (SMA / RG58)', '50 Ω coax (SMA / RG58)'), { a: 'start', s: 20 }) + t(sx - 110, sy + 112, tr('Agujero Ø ' + hole + ' mm', 'Hole Ø ' + hole + ' mm'), { a: 'start', s: 19, c: BL, w: 700 });
  y = sy + 330;
  var fo = footer(y, tr('Alambre central del cable al lado derecho del centro y malla al izquierdo (o al revés): lo importante es que NO se toquen. Sella con cinta autofundente.', 'Cable center wire to the right side of the center and shield to the left (or vice versa): what matters is that they do NOT touch. Seal with self-fusing tape.'), tr('Apunta de frente hacia la torre más cercana (usa Mapa → Apuntar a la torre). Polarización: prueba con el rombo vertical y horizontal y quédate con el mejor RSRP.', 'Aim straight at the nearest tower (use Map → Aim at tower). Polarization: try the diamonds vertical and horizontal and keep the best RSRP.'), tools());
  return { body: out + fo.svg, H: fo.h };
};
// ---------------- DIPOLO ----------------
B.dipolo = function (f) {
  var l = lam(f), tot = 0.47 * l, gap = 0.02 * l, arm = (tot - gap) / 2, k = 740 / tot, y = 150, out = '', cx = 432, rod = std(l);
  out += sec(y + 20, tr('ELEMENTO RADIANTE (2 BRAZOS IGUALES)', 'RADIATING ELEMENT (2 EQUAL ARMS)'));
  out += ln(cx - gap * k / 2, y + 150, cx - gap * k / 2 - arm * k, y + 150, CU, 14) + ln(cx + gap * k / 2, y + 150, cx + gap * k / 2 + arm * k, y + 150, CU, 14);
  out += dh(cx - gap * k / 2 - arm * k, cx - gap * k / 2, y + 100, both(arm)) + dh(cx + gap * k / 2, cx + gap * k / 2 + arm * k, y + 100, both(arm)) + dh(cx - gap * k / 2 - arm * k, cx + gap * k / 2 + arm * k, y + 210, tr('Largo total ', 'Total length ') + both(tot));
  out += t(cx, y + 250, tr('Separación central: ' + both(gap) + ' · Varilla Ø ' + rod + ' mm', 'Center gap: ' + both(gap) + ' · Rod Ø ' + rod + ' mm'), { s: 21, c: '#b91c1c', w: 700 });
  y += 320; out += sec(y, tr('SOPORTE Y ALIMENTACIÓN (VISTA FRONTAL)', 'SUPPORT AND FEED (FRONT VIEW)'));
  out += rc(160, y + 40, 544, 24, '#e5e7eb', INK, 4) + ln(220, y + 52, 420, y + 52, CU, 12) + ln(444, y + 52, 644, y + 52, CU, 12) + ln(432, y + 52, 432, y + 200, '#111', 8) + choke(432, y + 250, f);
  out += t(432, y + 30, tr('Listón / PVC (aislante)', 'Batten / PVC (insulator)'), { s: 19 }) + t(140, y + 56, tr('bridas', 'ties'), { s: 18, a: 'end' }) + ln(150, y + 52, 190, y + 52, '#374151', 5);
  y += 340;
  var fo = footer(y, tr('Malla del coaxial a un brazo y vivo al otro. Haz el choke junto al punto de alimentación y sella las soldaduras.', 'Coax shield to one arm and center conductor to the other. Make the choke next to the feed point and seal the joints.'), tr('Móntalo VERTICAL (polarización vertical), alto y con vista libre. Es omnidireccional en horizontal: no necesita apuntarse.', 'Mount it VERTICAL (vertical polarization), high and with a clear view. It is omnidirectional horizontally: no aiming needed.'), tools());
  return { body: out + fo.svg, H: fo.h };
};
// ---------------- GROUND PLANE ----------------
B.gp = function (f) {
  var l = lam(f), rad = 0.235 * l, ra = 0.25 * l, y = 150, out = '', k = 300 / rad, cx = 330, base = y + 60 + rad * k, rod = std(l);
  out += sec(y + 20, tr('RADIADOR Y RADIALES', 'RADIATOR AND RADIALS'));
  out += ln(cx, y + 60, cx, base, CU, 12) + dv(cx + 50, y + 60, base, both(rad) + ' (1×)');
  var dx = ra * k * Math.cos(Math.PI / 4), dy = ra * k * Math.sin(Math.PI / 4);
  out += ln(cx, base, cx - dx, base + dy, CU, 9) + ln(cx, base, cx + dx, base + dy, CU, 9) + ln(cx, base, cx - dx * 0.55, base + dy * 0.55, CU, 8) + ln(cx, base, cx + dx * 0.55, base + dy * 0.55, CU, 8);
  out += '<circle cx="' + cx + '" cy="' + base + '" r="9" fill="#d4a017" stroke="' + INK + '" stroke-width="2"/>' + t(cx - dx - 8, base + dy + 34, tr('Radial: ' + both(ra) + ' (4×)', 'Radial: ' + both(ra) + ' (4×)'), { s: 21, c: BL, w: 700, a: 'start' }) + t(cx + 64, base + 40, '45°', { s: 22, c: '#b91c1c', w: 700 });
  out += t(432, base + dy + 62, tr('Radiales 45° hacia abajo (= 135° respecto al radiador)', 'Radials 45° downward (= 135° from the radiator)'), { s: 19, c: '#6b7280' });
  y = base + dy + 130; out += sec(y, tr('CONECTOR DE PANEL (VISTA SUPERIOR)', 'PANEL CONNECTOR (TOP VIEW)'));
  out += rc(332, y + 40, 200, 200, '#e5e7eb', INK, 8) + '<circle cx="432" cy="' + (y + 140) + '" r="30" fill="#d4a017" stroke="' + INK + '" stroke-width="2"/><circle cx="432" cy="' + (y + 140) + '" r="9" fill="#111"/>' + [[352, y + 60], [512, y + 60], [352, y + 220], [512, y + 220]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="#fff" stroke="' + INK + '" stroke-width="2"/>'; }).join('') + t(432, y + 270, tr('4 agujeros = 4 radiales (uno por agujero) · pin central = radiador', '4 holes = 4 radials (one per hole) · center pin = radiator'), { s: 19 });
  y += 330; var fo = footer(y, tr('Suelda el radiador al pin central (Ø varilla ' + rod + ' mm) y cada radial a un agujero de la brida. El coaxial va al conector por detrás.', 'Solder the radiator to the center pin (rod Ø ' + rod + ' mm) and each radial to a flange hole. The coax connects at the back of the connector.'), tr('Vertical, lo más alto posible y lejos de metales (≥ ' + both(l) + '). Omnidireccional: sin apuntar.', 'Vertical, as high as possible and away from metal (≥ ' + both(l) + '). Omnidirectional: no aiming.'), tools());
  return { body: out + fo.svg, H: fo.h };
};
// ---------------- YAGI ----------------
B.yagi = function (id, f) {
  var Y = AL.YAGIS[id], l = lam(f), boom = Y.X[Y.X.length - 1] * l, rod = std(l), gap = 0.02 * l, y = 150, out = '', k = 700 / boom, mx = Math.max.apply(null, Y.L) * l, sy = 170 / mx, x0 = 80, mid = y + 140;
  out += sec(y + 20, tr('ELEMENTOS Y POSICIONES (VISTA LATERAL)', 'ELEMENTS AND POSITIONS (SIDE VIEW)'));
  out += ln(x0 - 20, mid, x0 + boom * k + 30, mid, '#6b7280', 12);
  Y.L.forEach(function (L_, i) {
    var x = x0 + Y.X[i] * l * k, len = L_ * l, nm = i === 0 ? 'R' : i === 1 ? 'D' : 'd' + (i - 1), col = i === 0 ? '#ea580c' : i === 1 ? GN : '#2563eb';
    out += crod(x, mid - len * sy / 2, x, mid + len * sy / 2, 10) + t(x, mid + 135, nm, { s: 26, w: 800, c: col }) + t(x, mid + 160, m1(len), { s: 19 });
    if (i > 0) out += dh(x0 + Y.X[i - 1] * l * k, x, mid + 205, m1((Y.X[i] - Y.X[i - 1]) * l));
  });
  out += dh(x0, x0 + boom * k, mid + 250, tr('Posición del último elemento: ', 'Last element position: ') + both(boom)) + t(432, mid + 285, tr('Todas las cotas en mm · R = reflector · D = activo · d = directores', 'All dimensions in mm · R = reflector · D = driven · d = directors'), { s: 18, c: '#6b7280' });
  y = mid + 330; out += sec(y, tr('PLANTILLA DE TALADRO DEL TRAVESAÑO', 'BOOM DRILLING TEMPLATE'));
  var bk = 740 / (boom + 40), by = y + 70;
  out += rc(60, by, (boom + 40) * bk, 34, '#fde68a', INK, 3);
  Y.X.forEach(function (x, i) { var px = 60 + (x * l + 20) * bk; out += '<circle cx="' + px + '" cy="' + (by + 17) + '" r="6" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' + t(px, by + 70, m1(x * l + 20), { s: 18 }) + t(px, by - 14, i === 0 ? 'R' : i === 1 ? 'D' : 'd' + (i - 1), { s: 19, w: 700 }); });
  out += t(432, by + 112, tr('Medidas desde el extremo del reflector (incluyen 20 mm de sobra) · broca Ø ' + (rod + 0.5) + ' mm', 'Distances from the reflector end (include 20 mm spare) · drill bit Ø ' + (rod + 0.5) + ' mm'), { s: 19 });
  y = by + 170; out += sec(y, tr('ELEMENTO ACTIVO (DETALLE)', 'DRIVEN ELEMENT (DETAIL)'));
  var drv = Y.L[1] * l, ar = (drv - gap) / 2, kk = 620 / drv, cx = 432;
  out += ln(cx - gap * kk / 2, y + 90, cx - gap * kk / 2 - ar * kk, y + 90, CU, 12) + ln(cx + gap * kk / 2, y + 90, cx + gap * kk / 2 + ar * kk, y + 90, CU, 12) + dh(cx - gap * kk / 2 - ar * kk, cx - gap * kk / 2, y + 50, both(ar)) + dh(cx + gap * kk / 2, cx + gap * kk / 2 + ar * kk, y + 50, both(ar)) + t(cx, y + 135, tr('separación ' + both(gap), 'gap ' + both(gap)), { s: 20, c: '#b91c1c', w: 700 }) + ln(cx, y + 96, cx, y + 190, '#111', 7) + choke(cx + 10, y + 235, f);
  y += 300; var fo = footer(y, tr('Malla del coaxial a un brazo del activo y vivo al otro. Los elementos pasivos (R y d) NO se conectan: van fijos al travesaño aislante.', 'Coax shield to one arm of the driven element and center conductor to the other. Passive elements (R and d) are NOT connected: they are fixed to the insulating boom.'), tr('El reflector (R) queda ATRÁS y los directores (d) hacia la torre. Apunta con la Brújula y afina de 5° en 5° mirando el RSRP. Ganancia simulada ≈ ' + Y.g + ' dBi.', 'The reflector (R) goes at the BACK and directors (d) face the tower. Aim with the Compass and fine-tune in 5° steps watching RSRP. Simulated gain ≈ ' + Y.g + ' dBi.'), tools());
  return { body: out + fo.svg, H: fo.h };
};
B.yagi3 = function (f) { return B.yagi('yagi3', f); }; B.yagi5 = function (f) { return B.yagi('yagi5', f); };
// ---------------- CORNER ----------------
B.corner = function (f) {
  var l = lam(f), dip = 0.47 * l, gap = 0.02 * l, S = 0.5 * l, H = Math.max(0.65 * l, 1.2 * dip), W = l, y = 150, out = '', k = 330 / Math.max(W, H);
  out += sec(y + 20, tr('PLACA REFLECTORA (×2 IGUALES)', 'REFLECTOR PLATE (×2 IDENTICAL)'));
  out += rc(160, y + 60, W * k, H * k, '#e5e7eb', INK, 4) + dh(160, 160 + W * k, y + 60 + H * k + 50, both(W)) + dv(130, y + 60, y + 60 + H * k, both(H)) + t(160 + W * k / 2, y + 60 + H * k / 2, tr('chapa o malla', 'sheet or mesh'), { s: 22, c: '#6b7280' }) + t(160 + W * k + 30, y + 60 + H * k / 2, tr('huecos ≤ ' + both(0.1 * l), 'gaps ≤ ' + both(0.1 * l)), { s: 19, a: 'start', c: '#b91c1c' });
  y += 60 + H * k + 120; out += sec(y, tr('VISTA SUPERIOR (ÁNGULO 90°)', 'TOP VIEW (90° ANGLE)'));
  var kp = 240 / W, a = W * kp, d45 = a * Math.SQRT1_2, vx = 130, vy = y + 50 + d45;
  out += ln(vx, vy, vx + d45, vy - d45, '#6b7280', 12) + ln(vx, vy, vx + d45, vy + d45, '#6b7280', 12);
  var dxp = vx + S * kp * 1.0;
  out += '<circle cx="' + dxp + '" cy="' + vy + '" r="10" fill="' + GN + '"/>' + dh(vx, dxp, vy + 30, 'S = ' + both(S)) + t(vx + 52, vy - 6, '90°', { s: 24, c: '#b91c1c', w: 800 }) + t(dxp + 18, vy - 20, tr('dipolo vertical', 'vertical dipole'), { s: 20, a: 'start', c: GN, w: 700 }) + t(vx + d45 + 40, vy + 8, '→ ' + tr('hacia la torre', 'toward the tower'), { s: 21, a: 'start' });
  y = vy + d45 + 70; out += sec(y, tr('DIPOLO ACTIVO (VERTICAL)', 'DRIVEN DIPOLE (VERTICAL)'));
  var ar = (dip - gap) / 2, kd = 190 / dip, cx = 300, top = y + 50, g = gap * kd;
  out += ln(cx, top, cx, top + ar * kd, CU, 12) + ln(cx, top + ar * kd + Math.max(g, 8), cx, top + 2 * ar * kd + Math.max(g, 8), CU, 12) + dv(cx + 50, top, top + 2 * ar * kd + Math.max(g, 8), tr('total ', 'total ') + both(dip)) + t(cx + 110, top + ar * kd - 20, tr('cada brazo: ' + both(ar), 'each arm: ' + both(ar)), { s: 19, a: 'start', c: '#b45309', w: 700 }) + t(cx + 110, top + ar * kd + 8, tr('separación ' + both(gap), 'gap ' + both(gap)), { s: 19, c: '#b91c1c', w: 700, a: 'start' }) + t(cx + 110, top + ar * kd + 34, tr('altura al centro: ' + both(H / 2), 'center height: ' + both(H / 2)), { s: 19, a: 'start' });
  y = top + 2 * ar * kd + 90; var fo = footer(y, tr('Dipolo VERTICAL a ' + both(S) + ' del vértice, centrado a ' + both(H / 2) + ' de altura. Coaxial por detrás con choke; malla a un brazo y vivo al otro.', 'VERTICAL dipole ' + both(S) + ' from the vertex, centered at ' + both(H / 2) + ' height. Coax out the back with a choke; shield to one arm and center to the other.'), tr('La abertura del ángulo mira a la torre. Ganancia típica ≈ 10 dBi (no simulada).', 'The angle opening faces the tower. Typical gain ≈ 10 dBi (not simulated).'), tools());
  return { body: out + fo.svg, H: fo.h };
};
// ---------------- CANTENNA ----------------
B.cantenna = function (f, o) {
  var l = lam(f), D = (o && o.Dmm && o.Dmm > 0.586 * l && o.Dmm < 0.766 * l) ? o.Dmm : 0.70 * l, lc = 1.706 * D, lg = l / Math.sqrt(1 - (l / lc) * (l / lc)), Lc = 0.75 * lg, Pp = lg / 4, pr = l / 4, y = 150, out = '', k = Math.min(620 / Lc, 220 / D), x0 = 130, ty = y + 100;
  out += sec(y + 20, tr('CORTE LATERAL DEL TUBO', 'TUBE SIDE CUT'));
  out += rc(x0, ty, Lc * k, D * k, '#e0f2fe', INK, 4) + ln(x0 + Pp * k, ty + D * k, x0 + Pp * k, ty + D * k - pr * k, CU, 7) + '<circle cx="' + (x0 + Pp * k) + '" cy="' + (ty + D * k + 12) + '" r="10" fill="#d4a017" stroke="' + INK + '" stroke-width="2"/>';
  out += dh(x0, x0 + Lc * k, ty - 30, 'L = ' + both(Lc)) + dh(x0, x0 + Pp * k, ty + D * k + 60, 'P = ' + both(Pp)) + dv(x0 - 36, ty, ty + D * k, 'D = ' + both(D)) + t(x0 + Pp * k + 20, ty + D * k - pr * k / 2, tr('sonda ' + both(pr), 'probe ' + both(pr)), { s: 20, a: 'start', c: '#b45309', w: 700 }) + t(x0 + Lc * k + 20, ty + D * k / 2, '→ ' + tr('torre', 'tower'), { s: 22, a: 'start' }) + t(x0 + 6, ty + D * k / 2, tr('fondo cerrado', 'closed back'), { s: 18, a: 'start', c: '#6b7280' });
  y = ty + D * k + 140; out += sec(y, tr('VISTA TRASERA / CONECTOR', 'REAR VIEW / CONNECTOR'));
  var rr = Math.min(130, D * k / 2 + 20);
  out += '<circle cx="432" cy="' + (y + 60 + rr) + '" r="' + rr + '" fill="#e5e7eb" stroke="' + INK + '" stroke-width="3"/><circle cx="432" cy="' + (y + 60 + rr) + '" r="18" fill="#d4a017" stroke="' + INK + '" stroke-width="2"/>' + t(432, y + 60 + 2 * rr + 34, tr('Conector: N panel Ø ≈ 16 mm · SMA Ø ≈ 6.5 mm', 'Connector: N panel Ø ≈ 16 mm · SMA Ø ≈ 6.5 mm'), { s: 19 }) + t(432, y + 60 + 2 * rr + 64, tr('Tapa de fondo Ø ' + both(D + 10) + ', sin huecos', 'Back cap Ø ' + both(D + 10) + ', no gaps'), { s: 20, c: BL, w: 700 });
  y += 60 + 2 * rr + 130; var fo = footer(y, tr('El pin central del conector lleva la sonda (' + both(pr) + ' libres, perpendicular al eje). La carcasa del conector toca el tubo (masa).', 'The connector center pin carries the probe (' + both(pr) + ' free, perpendicular to the axis). The connector body touches the tube (ground).'), tr('Apunta la boca del tubo a la torre. La polarización sigue la sonda: gira el tubo para igualarla. Rango válido de D: ' + both(0.586 * l) + ' – ' + both(0.766 * l) + '.', 'Aim the tube mouth at the tower. Polarization follows the probe: rotate the tube to match. Valid D range: ' + both(0.586 * l) + ' – ' + both(0.766 * l) + '.'), tools());
  return { body: out + fo.svg, H: fo.h };
};
// ---------------- DISH ----------------
B.dish = function (f, o) {
  var l = lam(f), Dd = (o && o.D) || 0.9, fl = 0.4 * Dd, c = Dd * Dd / (16 * fl), y = 150, out = '', k = 560 / Dd, cx = 432, rimY = y + 70 + (fl - c) * k, vtx = rimY + c * k, pts = [], i;
  out += sec(y + 20, tr('PERFIL DEL PLATO (COSTILLA)', 'DISH PROFILE (RIB)'));
  for (i = -20; i <= 20; i++) { var xx = i / 20 * Dd / 2, yy = xx * xx / (4 * fl); pts.push((cx + xx * k).toFixed(1) + ',' + (vtx - yy * k).toFixed(1)); }
  out += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#2563eb" stroke-width="8"/><circle cx="' + cx + '" cy="' + (vtx - fl * k) + '" r="9" fill="#ea580c"/>' + ln(cx, vtx - fl * k, cx, vtx, '#6b7280', 2, '6 6') + ln(cx - Dd * k / 2 - 10, rimY, cx + Dd * k / 2 + 10, rimY, '#9ca3af', 1.5, '8 6');
  out += dh(cx - Dd * k / 2, cx + Dd * k / 2, vtx + 56, 'D = ' + m1(Dd * 1000) + ' mm') + dv(cx + 70, vtx - fl * k, vtx, 'f = ' + m1(fl * 1000) + ' mm') + dv(cx - 120, rimY, vtx, 'c = ' + m1(c * 1000) + ' mm') + t(cx + 22, vtx - fl * k - 14, tr('foco (alimentador)', 'focus (feed)'), { a: 'start', s: 20, c: '#ea580c', w: 700 });
  y = vtx + 120; out += sec(y, tr('PLANTILLA DE LA COSTILLA (x, y) en mm', 'RIB TEMPLATE (x, y) in mm'));
  var rows = [0, 0.125, 0.25, 0.375, 0.5].map(function (u) { var x = u * Dd, yy = x * x / (4 * fl); return [m1(x * 1000), m1(yy * 1000)]; });
  out += rc(90, y + 30, 684, 100, '#f3f4f6', INK, 4);
  rows.forEach(function (r, j) { var px = 150 + j * 140; out += t(px, y + 70, 'x ' + r[0], { s: 22, w: 700 }) + t(px, y + 105, 'y ' + r[1], { s: 22, c: BL, w: 700 }); });
  var pn = P(60, y + 168, 744, tr('x = distancia desde el centro del plato hacia el borde; y = altura del punto sobre el vértice (el centro, que es el punto más bajo). Haz 2 costillas iguales.', 'x = distance from the dish center toward the rim; y = height of the point above the vertex (the center, the lowest point). Make 2 identical ribs.'), { s: 19, c: '#6b7280' });
  out += pn.svg; y += 168 + pn.h + 50; out += sec(y, tr('ALIMENTADOR (DIPOLO + DISCO)', 'FEED (DIPOLE + DISC)'));
  var dip = 0.47 * l, ar = (dip - 0.02 * l) / 2, disc = 0.6 * l, sp = 0.25 * l, kk = 3.4, dx0 = 300, dy0 = y + 70, dcy = dy0 + disc * kk / 2;
  out += rc(dx0, dy0, 10, disc * kk, '#e5e7eb', INK, 2) + ln(dx0 + 10 + sp * kk, dcy - ar * kk - 3, dx0 + 10 + sp * kk, dcy - 3, CU, 9) + ln(dx0 + 10 + sp * kk, dcy + 3, dx0 + 10 + sp * kk, dcy + ar * kk + 3, CU, 9) + dh(dx0 + 10, dx0 + 10 + sp * kk, dy0 - 18, both(sp)) + dv(dx0 - 40, dy0, dy0 + disc * kk, 'Ø ' + both(disc)) + t(dx0 + 40 + sp * kk, dcy - 20, tr('dipolo: brazos', 'dipole: arms'), { a: 'start', s: 20, c: '#b45309', w: 700 }) + t(dx0 + 40 + sp * kk, dcy + 6, both(ar), { a: 'start', s: 20, c: '#b45309', w: 700 }) + t(dx0 - 20, dy0 + disc * kk + 36, tr('disco reflector (atrás)', 'reflector disc (behind)'), { a: 'start', s: 19 });
  y = dy0 + disc * kk + 100; var gdb = fx(10 * Math.log10(0.5 * Math.pow(Math.PI * Dd / (l / 1000), 2)), 1);
  var fo = footer(y, tr('Coloca el alimentador en el foco (' + m1(fl * 1000) + ' mm del centro) con el disco detrás del dipolo, mirando al centro del plato. Coaxial por un tubo NO metálico.', 'Place the feed at the focus (' + m1(fl * 1000) + ' mm from the center) with the disc behind the dipole, facing the dish center. Coax through a NON-metal tube.'), tr('Haz muy estrecho: apunta con la Brújula y afina de 2° en 2°. Ganancia ≈ ' + gdb + ' dBi (eficiencia 50 %). Rejilla con huecos ≤ ' + both(0.1 * l) + '.', 'Very narrow beam: aim with the Compass and fine-tune in 2° steps. Gain ≈ ' + gdb + ' dBi (50 % efficiency). Grid gaps ≤ ' + both(0.1 * l) + '.'), tools());
  return { body: out + fo.svg, H: fo.h };
};

AL.plans = {
  sheet: function (id, f, o) { var r = (B[id] || B.dipolo)(f, o); return frame(id, f, r.body, Math.ceil(r.H)); },
  png: function (svg, name, done) {
    var A = window.Android || window.AntenaBridge;
    try {
      var img = new Image(), url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), m = /viewBox="0 0 864 (\d+)"/.exec(svg), H = m ? parseInt(m[1], 10) : 1152;
      img.onload = function () {
        var cv = document.createElement('canvas'); cv.width = 1728; cv.height = H * 2; var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
        var b64 = cv.toDataURL('image/png').split(',')[1];
        if (A && A.saveFileB64) done(A.saveFileB64(name, 'image/png', b64)); else done('ERR: ' + tr('solo en la app', 'app only'));
      };
      img.onerror = function () { done('ERR: render'); }; img.src = url;
    } catch (e) { done('ERR: ' + e.message); }
  }
};

// ---------- planos ilustrados incluidos en la app ----------
var IMGP = { yagi5: 'yagi5', dish: 'parabola', biquad: 'biquad', cantenna: 'cantenna', corner: 'corner', gp: 'gp' };
var IMGB = { yagi5: [700, 900, 1800, 2100], dish: [700, 1800], biquad: [700, 1800], cantenna: [700], corner: [700, 1800], gp: [700, 1800] };
var RANGES = [[700, 690, 820], [900, 850, 1000], [1800, 1700, 1900], [2100, 2050, 2200]];
AL.plans.img = function (id, f) {
  var bands = IMGB[id]; if (!bands) return null;
  for (var i = 0; i < RANGES.length; i++) {
    var r = RANGES[i];
    if (f >= r[1] && f <= r[2] && bands.indexOf(r[0]) >= 0) return { src: 'img/planos/' + IMGP[id] + '-' + r[0] + '.jpg', band: r[0] };
  }
  return null;
};
AL.plans.note = function (id, band) {
  var n = {
    yagi5: tr('Medidas validadas con una simulación electromagnética: ganancia ≈ 10.4 dBi y relación adelante/atrás ≈ 30 dB. Si el SWR sale mayor de 2:1, recorta el elemento activo ≈ 3 % (≈ 2 mm a 1800 MHz).', 'Dimensions validated with an electromagnetic simulation: gain ≈ 10.4 dBi and front-to-back ≈ 30 dB. If SWR is above 2:1, trim the driven element ≈ 3 % (≈ 2 mm at 1800 MHz).'),
    biquad: tr('Nota de revisión: en el dibujo, las cotas de ancho y alto de los rombos no coinciden con el lado. Guíate por el lado (λ/4) y las esquinas de 90°: el ancho total real es 2.83 × el lado y el alto 1.41 × el lado.', 'Review note: in the drawing, the width and height dimensions of the diamonds do not match the side length. Follow the side (λ/4) and the 90° corners: the real overall width is 2.83 × the side and the height 1.41 × the side.'),
    cantenna: tr('Revisado con las fórmulas de guía de onda: diámetro dentro del rango válido y sonda a λg/4 del fondo.', 'Checked with waveguide formulas: diameter inside the valid range and probe at λg/4 from the back.')
  }[id];
  return (n ? n + ' ' : '') + tr('Plano para ' + band + ' MHz; tolerancia ±1 mm. Afina siempre mirando el RSRP.', 'Plan for ' + band + ' MHz; tolerance ±1 mm. Always fine-tune watching RSRP.');
};
AL.plans.saveImg = function (src, name, done) {
  var A = window.Android || window.AntenaBridge;
  fetch(src).then(function (r) { return r.blob(); }).then(function (b) {
    var fr = new FileReader();
    fr.onload = function () { var b64 = String(fr.result).split(',')[1]; done(A && A.saveFileB64 ? A.saveFileB64(name, 'image/jpeg', b64) : 'ERR: ' + tr('solo en la app', 'app only')); };
    fr.readAsDataURL(b);
  }).catch(function (e) { done('ERR: ' + e.message); });
};
})(window.AL);
