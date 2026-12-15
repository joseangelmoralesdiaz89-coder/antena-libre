(function (AL) {
'use strict';
var LS = AL.LS, tr = AL.L;
var DB = { rows: [], idx: {}, enb: {}, sites: [], files: [], ready: false, meta: [] };
var RN = ['GSM', 'UMTS', 'LTE', 'NR'];
function kk(r, mcc, mnc, id) { return r + ':' + mcc + ':' + mnc + ':' + id; }
function build() {
  DB.idx = {}; DB.enb = {}; DB.sites = [];
  DB.rows.forEach(function (w) {
    DB.idx[kk(w.r, w.mcc, w.mnc, w.cell)] = w;
    if (w.r === 2) {
      var e = kk('E', w.mcc, w.mnc, Math.floor(w.cell / 256)), g = DB.enb[e] || (DB.enb[e] = { lat: 0, lon: 0, n: 0, range: 0 }), p = Math.max(1, w.n);
      g.lat += w.lat * p; g.lon += w.lon * p; g.n += p; g.range = Math.max(g.range, w.range);
    }
  });
  Object.keys(DB.enb).forEach(function (k) { var g = DB.enb[k]; g.lat /= g.n; g.lon /= g.n; });
  var sorted = DB.rows.slice().sort(function (a, b) { return b.n - a.n; });
  sorted.forEach(function (w) {
    var s = null, i;
    for (i = 0; i < DB.sites.length; i++) { if (AL.dist(DB.sites[i], w) < 250) { s = DB.sites[i]; break; } }
    if (!s) { s = { lat: w.lat, lon: w.lon, radios: {}, cells: 0, range: 0, w: 0, sla: 0, slo: 0, op: w.op }; DB.sites.push(s); }
    var p = Math.max(1, w.n); s.sla += w.lat * p; s.slo += w.lon * p; s.w += p; s.lat = s.sla / s.w; s.lon = s.slo / s.w;
    s.radios[RN[w.r]] = (s.radios[RN[w.r]] || 0) + 1; s.cells++; s.range = Math.max(s.range, w.range);
  });
  DB.ready = DB.rows.length > 0;
}
AL.towers = {
  load: function (files, done) {
    var left = files.length; if (!left) { done && done(); return; }
    files.forEach(function (f) {
      fetch('../app/' + f).then(function (r) { return r.json(); }).then(function (d) {
        d.t.forEach(function (x) { DB.rows.push({ r: x[0], area: x[1], cell: x[2], lat: x[3], lon: x[4], range: x[5], n: x[6], mcc: d.mcc, mnc: d.mnc, op: d.name }); });
        DB.meta.push({ name: d.name, n: d.t.length, src: d.src });
      }).catch(function () {}).then(function () { if (--left === 0) { build(); done && done(); } });
    });
  },
  ready: function () { return DB.ready; },
  meta: function () { return DB.meta; },
  count: function () { return DB.rows.length; },
  lookup: function (c) {
    if (!DB.ready || !c || c.mcc == null) return null;
    var r = { LTE: 2, NR: 3, WCDMA: 1, GSM: 0 }[c.type], id = c.type === 'LTE' ? c.ci : c.type === 'NR' ? c.nci : c.cid;
    if (r == null || id == null) return null;
    var mcc = parseInt(c.mcc, 10), mnc = parseInt(c.mnc, 10), w = DB.idx[kk(r, mcc, mnc, id)];
    if (w) return { lat: w.lat, lon: w.lon, range: w.range, src: 'db', how: 'cell', op: w.op };
    if (r === 2) { var g = DB.enb[kk('E', mcc, mnc, Math.floor(id / 256))]; if (g) return { lat: g.lat, lon: g.lon, range: g.range, src: 'db', how: 'enb', op: 'ETECSA' }; }
    return null;
  },
  nearest: function (loc, n, maxKm) {
    if (!DB.ready || !loc) return [];
    var out = [];
    DB.sites.forEach(function (s) { var d = AL.dist(loc, s); if (d <= maxKm * 1000) out.push({ lat: s.lat, lon: s.lon, dist: d, bearing: AL.bearing(loc, s), radios: Object.keys(s.radios), cells: s.cells, range: s.range, op: s.op }); });
    out.sort(function (a, b) { return a.dist - b.dist; });
    return out.slice(0, n);
  }
};
})(window.AL);
