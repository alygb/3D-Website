/* Floor plans and payment calculator. The numbers are in plans.js and floors.js. */
(function () {
  'use strict';
  var P = window.PROJECT, TYPES = window.TYPES, PLANS = window.PLANS || {}, PAY = window.PAYMENT;
  var FLOORS = window.FLOORS.slice().sort(function (a, b) { return b.floor - a.floor; }), site = window.Site;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var ft = function (n) { var f = Math.floor(n), i = Math.round((n - f) * 12); return f + ' ft' + (i ? ' ' + i + ' in' : ''); };

  /* ---------- floor plans ---------- */
  var kinds = Object.keys(TYPES).filter(function (k) { return PLANS[k] && FLOORS.some(function (f) { return f.type === k; }); }), type = kinds[0];
  function furniture(r) {                                   // simple outlines, so the rooms are easy to read
    var x = r[1], y = r[2], w = r[3], h = r[4], b = function (X, Y, W, H, R) { return '<rect x="' + X + '" y="' + Y + '" width="' + W + '" height="' + H + '" rx="' + (R || .3) + '"/>'; };
    if (r[5] === 'bed') { var right = x > 20, X = right ? x + w - 7.6 : x + 1, Y = y + h - 7.2; return b(X, Y, 6.6, 6, .4) + b(right ? X + 4.9 : X + .3, Y + .5, 1.4, 2.2) + b(right ? X + 4.9 : X + .3, Y + 3.3, 1.4, 2.2); }
    if (r[5] === 'kitchen') return b(x + .8, y + h - 2.9, w - 1.6, 2.1) + (w > 13 ? b(x + w / 2 - 4, y + h * .10, 8, 2.6) : '');
    if (/^Living and/.test(r[0])) return b(x + 2, y + h - 4.4, 8, 2.8, .7) + b(x + 4, y + h - 7.4, 4, 2) + b(x + w - 8.5, y + 2, 6, 3.2, .4);
    if (/^(Living|Family)/.test(r[0])) return b(x + 3, y + h - 4.8, 10, 3, .7) + b(x + 5.5, y + h - 8, 5, 2);
    if (/^Dining/.test(r[0])) return b(x + w / 2 - 2, y + 2.2, 4, 6.4, .5);
    if (r[5] === 'wet') return b(x + w - 2.3, y + h - 3.1, 1.6, 2.3, .8) + b(x + .7, y + h - 2.1, 2, 1.4, .5);
    return '';
  }
  function art(type) {                                      // the drawing of one plan
    var p = PLANS[type], T = TYPES[type], W = p.width, H = p.depth, s = '', names = '', big = W * .0215;
    p.rooms.forEach(function (r, i) {
      s += '<g class="room k-' + r[5] + '" data-i="' + i + '"><rect class="fill" x="' + r[1] + '" y="' + r[2] + '" width="' + r[3] + '" height="' + r[4] + '"/><g class="furn">' + furniture(r) + '</g></g>';
    });
    var kind = function (x, y) { var q = p.rooms.filter(function (r) { return x > r[1] && x < r[1] + r[3] && y > r[2] && y < r[2] + r[4]; })[0]; return q ? q[5] : ''; };
    var walls = p.rooms.map(function (r) { return '<rect x="' + r[1] + '" y="' + r[2] + '" width="' + r[3] + '" height="' + r[4] + '"/>'; }).join('');
    s += '<g class="walls">' + walls + '</g><rect class="outer" x="0" y="0" width="' + W + '" height="' + H + '"/>';
    p.doors.forEach(function (d) {
      var h = d[2] === 'h', x2 = h ? d[0] + d[3] : d[0], y2 = h ? d[1] : d[1] + d[3], edge = h && d[1] === H;
      s += '<path class="gap' + (edge ? ' wide' : '') + '" d="M' + d[0] + ' ' + d[1] + 'L' + x2 + ' ' + y2 + '"/>';
      if (d[4] === 'open') return;
      var w = d[3], c = d[h ? 0 : 1] + w / 2, up = h ? kind(c, d[1] - .5) : kind(d[0] - .5, c), dn = h ? kind(c, d[1] + .5) : kind(d[0] + .5, c);
      var far = up === 'hall' && dn ? 1 : dn === 'hall' && up ? -1 : h ? (dn ? 1 : -1) : 1;      // doors open into the room, not the hall
      s += '<path class="door" d="M' + d[0] + ' ' + d[1] + (h ? 'v' : 'h') + far * w + 'A' + w + ' ' + w + ' 0 0 ' + ((far > 0) === h ? 0 : 1) + ' ' + x2 + ' ' + y2 + '"/>';
    });
    p.windows.forEach(function (w) { var e = w[2] === 'h' ? 'h' + w[3] : 'v' + w[3]; s += '<path class="win" d="M' + w[0] + ' ' + w[1] + e + '"/><path class="win in" d="M' + w[0] + ' ' + w[1] + e + '"/>'; });
    p.rooms.forEach(function (r, i) {
      var x = r[1] + r[3] / 2, y = r[2] + r[4] * (r[5] === 'bed' || /^Family/.test(r[0]) ? .3 : /^Dining/.test(r[0]) ? .62 : .5), fits = r[3] > r[0].length * big * .56 + 1 && r[4] > big * 3.4, wide = r[3] > r[0].length * big * .56 + 1;
      names += '<g class="lab"><text class="no' + (wide ? ' has' : '') + '" x="' + x + '" y="' + y + '">' + (i + 1) + '</text>' + (wide ? '<text class="nm" x="' + x + '" y="' + (fits ? y - big * .55 : y) + '" font-size="' + big + '">' + esc(r[0]) + '</text>' : '') +
        (fits ? '<text class="nm dim" x="' + x + '" y="' + (y + big * .75) + '" font-size="' + big * .84 + '">' + r[3] + ' x ' + r[4] + ' ft</text>' : '') + '</g>';
    });
    var m = W * .055;
    return '<svg viewBox="' + -m + ' ' + -m * .4 + ' ' + (W + m * 1.4) + ' ' + (H + m * 1.5) + '" role="img" aria-label="Floor plan of the ' + esc(T.name.toLowerCase()) + ' home, ' + W + ' by ' + H + ' feet" style="--u:' + W / 80 + '">' + s + names +
      '<g class="size" font-size="' + big + '"><path d="M0 ' + (H + m * .45) + 'H' + W + 'M' + -m * .45 + ' 0V' + H + '"/><text x="' + W / 2 + '" y="' + (H + m * .9) + '">' + ft(W) + '</text><text transform="translate(' + -m * .72 + ' ' + H / 2 + ') rotate(-90)">' + ft(H) + '</text></g></svg>';
  }
  function count(type) {
    var q = PLANS[type].rooms;
    return { beds: q.filter(function (r) { return r[5] === 'bed'; }).length, baths: q.filter(function (r) { return /bathroom/i.test(r[0]); }).length };
  }
  function plan() {
    var p = PLANS[type], T = TYPES[type], c = count(type);
    $('planArt').innerHTML = art(type);
    $('planRooms').innerHTML = p.rooms.map(function (r, i) { return '<li data-i="' + i + '"><i>' + (i + 1) + '</i><span>' + esc(r[0]) + '</span><b>' + r[3] + ' x ' + r[4] + ' ft</b></li>'; }).join('');
    var fs = FLOORS.filter(function (f) { return f.type === type; });
    $('planName').textContent = T.name; $('planFacts').textContent = num(T.size) + ' sq ft, ' + c.beds + ' bedrooms, ' + c.baths + ' bathrooms, floors ' + fs[fs.length - 1].floor + ' to ' + fs[0].floor;
    [].forEach.call($('planTabs').children, function (b) { b.setAttribute('aria-pressed', b.dataset.t === type); });
  }
  function light(i) { ['planArt', 'planRooms'].forEach(function (id) { $(id).querySelectorAll('[data-i]').forEach(function (e) { e.classList.toggle('hot', e.dataset.i === i); }); }); }
  if (kinds.length) {
    $('planTabs').innerHTML = kinds.map(function (k) { return '<button data-t="' + esc(k) + '">' + esc(TYPES[k].name) + '</button>'; }).join('');
    $('planTabs').onclick = function (e) { var b = e.target.closest('button'); if (b) { type = b.dataset.t; plan(); } };
    ['planArt', 'planRooms'].forEach(function (id) {
      $(id).addEventListener('pointerover', function (e) { var r = e.target.closest('[data-i]'); light(r ? r.dataset.i : ''); });
      $(id).addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') light(''); });
    });
    $('planFloors').onclick = function () { site.filter(type); };
    plan();
  } else $('plans').hidden = true;

  /* ---------- payment calculator ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var open = FLOORS.filter(function (f) { return f.available > 0 && f.price; }), every = PAY && PAY.every === 3 ? 3 : 1, now = new Date(), end = new Date(P.possession), last = null;
  var month = function (k) { var d = new Date(now.getFullYear(), now.getMonth() + k, 1); return MONTHS[d.getMonth()] + ' ' + d.getFullYear(); };
  var gap = (end.getFullYear() - now.getFullYear()) * 12 + end.getMonth() - now.getMonth();   // months from now to possession
  function split(no) {                                      // the payments for one floor, with the chosen terms
    var f = open.filter(function (q) { return q.floor === no; })[0], a = +$('pDown').value, b = +$('pHand').value;
    if (!f) return null;
    if (a + b > 100) b = 100 - a;
    var n = Math.max(0, Math.floor((gap - 1) / every)); if (!n) a = 100 - b;
    // whole rupees: the few left over by rounding go into the down payment, so the parts always add up
    var each = n ? Math.floor(f.price * (100 - a - b) / 100 / n) : 0, rest = Math.round(f.price * b / 100), mid = each * n, down = f.price - rest - mid;
    var word = every === 3 ? 'quarterly' : 'monthly';
    return { f: f, total: f.price, down: down, each: each, n: n, mid: mid, rest: rest, a: a, b: b, word: word,
      rows: [['a', 'Down payment', 'On booking', down], ['b', n + ' ' + word + ' instalments', n ? month(every) + ' to ' + month(every * n) : '', mid], ['c', 'At possession', P.possession, rest]].filter(function (r) { return r[3] > 0; }) };
  }
  function sum() {
    var q = last = split(+$('pFloor').value), f = q.f, a = q.a, b = q.b, n = q.n, each = q.each, down = q.down, mid = q.mid, rest = q.rest, word = q.word;
    var rs = function (v) { return P.currency + ' ' + num(v); };
    $('pDownV').textContent = a + '%'; $('pHandV').textContent = b + '%';
    $('pTotal').textContent = rs(f.price);
    $('pEach').textContent = n ? rs(each) : 'None'; $('pEachL').textContent = n ? 'Each ' + word + ' instalment' : 'Instalments';
    $('pBar').innerHTML = [[down, 'a'], [mid, 'b'], [rest, 'c']].map(function (x) { return '<i class="' + x[1] + '" style="width:' + x[0] / f.price * 100 + '%"></i>'; }).join('');
    $('pRows').innerHTML = q.rows.map(function (r) { return '<li><i class="' + r[0] + '"></i><span>' + r[1] + '<small>' + esc(r[2]) + '</small></span><b>' + rs(r[3]) + '</b></li>'; }).join('');
    [].forEach.call($('pEvery').children, function (q) { q.setAttribute('aria-pressed', +q.dataset.m === every); });
  }
  if (PAY && open.length && !isNaN(end)) {
    $('pFloor').innerHTML = open.map(function (f) { return '<option value="' + f.floor + '">Floor ' + f.floor + ', ' + esc(TYPES[f.type].name) + '</option>'; }).join('');
    $('pFloor').value = open[open.length - 1].floor;
    [['pDown', PAY.downMin, PAY.downMax, PAY.down], ['pHand', PAY.handoverMin, PAY.handoverMax, PAY.handover]].forEach(function (x) { var e = $(x[0]); e.min = x[1]; e.max = x[2]; e.step = 5; e.value = x[3]; e.oninput = sum; });
    $('pFloor').onchange = sum;
    $('pEvery').onclick = function (e) { var b = e.target.closest('button'); if (b) { every = +b.dataset.m; sum(); } };
    $('pAsk').onclick = function () {
      var q = last, t = 'Payment plan I am looking at: ' + P.currency + ' ' + num(q.down) + ' down' + (q.n ? ', ' + q.n + (every === 3 ? ' quarterly' : ' monthly') + ' instalments of ' + P.currency + ' ' + num(q.each) : '') + (q.rest ? ' and ' + P.currency + ' ' + num(q.rest) + ' at possession' : '') + '.';
      site.ask(q.f.floor, t);
    };
    sum();
  } else $('payment').hidden = true;

  // a floor chosen on the tower or in the list also sets the plan and the calculator
  document.addEventListener('floor', function (e) {
    var f = FLOORS.filter(function (q) { return q.floor === e.detail; })[0]; if (!f) return;
    if (PLANS[f.type] && f.type !== type) { type = f.type; plan(); }
    if (last && f.available && f.price) { $('pFloor').value = f.floor; sum(); }
  });
  window.Homes = {
    info: function (t) { if (!PLANS[t]) return null; var c = count(t); c.art = art(t);
      // rooms too small for their name on the drawing, which show a number instead
      c.key = PLANS[t].rooms.map(function (r, i) { return r[3] > r[0].length * PLANS[t].width * .0215 * .56 + 1 ? '' : (i + 1) + ' ' + r[0]; }).filter(Boolean); return c; },
    pay: function (no) { return last ? split(no) : null; },
    show: function (t) { if (PLANS[t]) { type = t; plan(); return true; } return false; } };
})();
