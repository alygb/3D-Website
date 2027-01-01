/* Amenities and location map. The words and positions are in area.js. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, M = window.MAP, PLOT = window.PLOT, P = window.PROJECT;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };

  /* ---------- amenities ---------- */
  var A = window.AMENITIES || [], LV = window.LEVELS || {}, keys = Object.keys(LV).filter(function (k) { return A.some(function (a) { return a.level === k; }); });
  if (keys.length) {
    var rows = ''; for (var i = 0; i < 45; i++) rows += '<path d="M66 ' + (77 + i * 6.6).toFixed(1) + 'H134"/>';
    var trees = [18, 34, 160, 178, 194].map(function (x, i) { var r = 8 + i % 3 * 2; return '<path d="M' + x + ' 398v-12"/><circle cx="' + x + '" cy="' + (384 - r) + '" r="' + r + '"/>'; }).join('');
    $('amArt').innerHTML = '<svg viewBox="0 0 212 478" role="img" aria-label="Drawing of the tower showing where each amenity is">' +
      '<g class="lv" data-l="crown"><path class="a" d="M62 20L138 44V74H62Z"/><path class="l" d="M81 26V74M100 32V74M119 38V74"/></g>' +
      '<g class="lv" data-l="homes"><rect class="a" x="62" y="74" width="76" height="300"/><g class="l fine">' + rows + '</g></g>' +
      '<g class="lv" data-l="lobby"><rect class="a" x="62" y="374" width="76" height="24"/><path class="l" d="M77 374V398M92 374V398M108 374V398M123 374V398"/></g>' +
      '<g class="lv" data-l="garden"><g class="a tree">' + trees + '</g></g>' +
      '<path class="earth" d="M0 398H212"/>' +
      '<g class="lv" data-l="basement"><rect class="a" x="40" y="400" width="120" height="66"/><path class="l" d="M40 422H160M40 444H160"/></g></svg>';
    $('amList').innerHTML = keys.map(function (k) {
      return '<div class="am" data-l="' + esc(k) + '" tabindex="0"><h3>' + esc(LV[k]) + '</h3><dl>' + A.filter(function (a) { return a.level === k; }).map(function (a) { return '<div><dt>' + esc(a.name) + '</dt><dd>' + esc(a.text) + '</dd></div>'; }).join('') + '</dl></div>';
    }).join('');
    var level = function (k) { $('amenities').querySelectorAll('[data-l]').forEach(function (e) { e.classList.toggle('hot', e.dataset.l === k); }); };
    ['pointerover', 'focusin', 'click'].forEach(function (t) { $('amenities').addEventListener(t, function (e) { var q = e.target.closest('[data-l]'); if (q) level(q.dataset.l); }); });
    level(keys[0]);
  } else $('amenities').hidden = true;

  /* ---------- location ---------- */
  if (!M || !PLOT || !window.PLACES) { $('location').hidden = true; return; }
  var V = M.view, X = function (p) { return (p.lon - V.west) / (V.east - V.west) * V.w; }, Y = function (p) { return (V.north - p.lat) / (V.north - V.south) * V.h; };
  var LIST = window.PLACES.map(function (p) {
    var k = Math.PI / 180, km = 111.2 * Math.hypot(p.lat - PLOT.lat, (p.lon - PLOT.lon) * Math.cos(PLOT.lat * k)) * 1.35;   // roads are about a third longer than a straight line
    return { p: p, km: km, min: p.minutes || Math.max(3, Math.round(2 + Math.min(km, 8) / 28 * 60 + Math.max(0, km - 8) / 55 * 60)), on: p.lon > V.west && p.lon < V.east && p.lat > V.south && p.lat < V.north };
  }).sort(function (a, b) { return a.min - b.min || a.km - b.km; });
  window.Around = LIST;                                     // used by the brochure
  var groups = LIST.map(function (q) { return q.p.group; }).filter(function (g, i, a) { return a.indexOf(g) === i; }).sort(), group = '';
  var px = X(PLOT), py = Y(PLOT), hx = function (lat, lon) { return X({ lon: lon }) .toFixed(0) + ' ' + Y({ lat: lat }).toFixed(0); };
  var hills = 'M-20 -20L' + ['33.7120 72.988', '33.7170 72.998', '33.7215 73.010', '33.7280 73.022', '33.7335 73.032', '33.7350 73.045', '33.7378 73.054', '33.7420 73.066', '33.7455 73.075', '33.7510 73.086', '33.7580 73.098'].map(function (s) { var a = s.split(' '); return hx(+a[0], +a[1]); }).join('L') + 'L' + hx(33.76, 73.098) + 'V-20Z';
  $('mapArt').innerHTML = '<svg viewBox="0 0 ' + V.w + ' ' + V.h + '" role="img" aria-label="Map of Islamabad with ' + esc(P.name) + ' and places nearby">' +
    '<path class="hills" d="' + hills + '"/><path class="lake" d="' + M.water + '"/>' +
    '<g class="roads"><path class="r3" d="' + M.roads.secondary + '"/><path class="r2" d="' + M.roads.primary + '"/><path class="r1c" d="' + M.roads.trunk + '"/><path class="r1" d="' + M.roads.trunk + '"/></g>' +
    '<g class="rn">' + M.labels.map(function (l) { return '<text transform="translate(' + l.x + ' ' + l.y + ') rotate(' + l.a + ')" y="-7">' + esc(l.t) + '</text>'; }).join('') + '</g>' +
    '<text class="area" x="250" y="95">Margalla Hills</text><text class="area w" x="988" y="' + Y({ lat: 33.7005 }) + '">Rawal Lake</text>' +
    '<path class="way" id="mapWay"/>' +
    LIST.map(function (q, i) {
      if (!q.on) return ''; var s = q.p.side || 'r', g = matchMedia('(max-width:640px)').matches ? 1.75 : 1, dx = (s === 'r' ? 19 : s === 'l' ? -19 : 0) * g, dy = (s === 't' ? -24 : s === 'b' ? 30 : 0) * g;
      return '<g class="pin" data-i="' + i + '" transform="translate(' + X(q.p).toFixed(1) + ' ' + Y(q.p).toFixed(1) + ')"><circle r="13"/><text class="n">' + (i + 1) + '</text><text class="t" x="' + dx + '" y="' + dy + '" text-anchor="' + (s === 'r' ? 'start' : s === 'l' ? 'end' : 'middle') + '">' + esc(q.p.name) + '</text></g>';
    }).join('') +
    '<g class="home" transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"><circle class="halo" r="30"/><path d="M-11 -34L11 -28V10H-11Z"/><path class="w" d="M-6 -22H6M-6 -15H6M-6 -8H6M-6 -1H6"/><text x="-36" y="-13">' + esc(P.name) + '</text></g></svg>' +
    '<p class="credit">Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a></p>';
  $('mapAddr').textContent = PLOT.address;
  if (PLOT.exact) { $('mapGo').href = 'https://www.google.com/maps?q=' + PLOT.lat + ',' + PLOT.lon; $('mapGo').hidden = false; $('mapNote').textContent = 'Drive times are estimates in light traffic.'; }
  $('mapTabs').innerHTML = [''].concat(groups).map(function (g) { return '<button data-g="' + esc(g) + '">' + (g ? esc(g) : 'All') + '</button>'; }).join('');
  $('mapList').innerHTML = LIST.map(function (q, i) { return '<li><button data-i="' + i + '"><i>' + (i + 1) + '</i><span>' + esc(q.p.name) + '<small>' + (q.km < 10 ? q.km.toFixed(1) : Math.round(q.km)) + ' km' + (q.on ? '' : ', outside this map') + '</small></span><b>' + q.min + ' min</b></button></li>'; }).join('');
  function pick(i) {
    $('location').querySelectorAll('[data-i]').forEach(function (e) { e.classList.toggle('hot', e.dataset.i === String(i)); });
    var q = LIST[i], w = $('mapWay'); if (!q || !q.on) { w.setAttribute('d', ''); return; }
    var x = X(q.p), y = Y(q.p), mx = (x + px) / 2 - (y - py) * .14, my = (y + py) / 2 + (x - px) * .14; w.setAttribute('d', 'M' + px + ' ' + py + 'Q' + mx + ' ' + my + ' ' + x + ' ' + y);
    var pin = $('mapArt').querySelector('.pin[data-i="' + i + '"]'); if (pin !== pin.parentNode.lastChild.previousSibling) pin.parentNode.insertBefore(pin, pin.parentNode.lastChild);
  }
  function show() {
    [].forEach.call($('mapTabs').children, function (b) { b.setAttribute('aria-pressed', b.dataset.g === group); });
    $('location').querySelectorAll('[data-i]').forEach(function (e) { var off = group && LIST[e.dataset.i].p.group !== group; if (e.tagName === 'BUTTON') e.parentNode.hidden = !!off; else e.classList.toggle('off', !!off); });
    pick(-1);
  }
  $('mapTabs').onclick = function (e) { var b = e.target.closest('button'); if (b) { group = b.dataset.g; show(); } };
  ['pointerover', 'focusin', 'click'].forEach(function (t) { ['mapList', 'mapArt'].forEach(function (id) { $(id).addEventListener(t, function (e) { var q = e.target.closest('[data-i]'); if (q) pick(+q.dataset.i); }); }); });
  show();
})();
