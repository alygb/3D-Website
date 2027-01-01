/* Page logic. Nothing here needs editing for a new project: use floors.js. */
(function () {
  'use strict';
  var P = window.PROJECT, IMG = window.IMAGES, T = window.TOWER, TYPES = window.TYPES;
  var FLOORS = window.FLOORS.slice().sort(function (a, b) { return b.floor - a.floor; });
  var byNo = {}; FLOORS.forEach(function (f) { byNo[f.floor] = f; });
  var TOP = FLOORS[0].floor, LOW = FLOORS[FLOORS.length - 1].floor, ROWS = T.rows.length;
  var $ = function (id) { return document.getElementById(id); };
  var hero = $('tower'), stage = $('stage'), hit = $('hit'), card = $('card'), inside = $('inside');
  var sel = null, box = { s: 1, x: 0, y: 0, H: 0 }, tall = false, leaveTimer = 0, entering = false;
  var t3 = null;                                           // the 3D tower, once it is running
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- text helpers ---------- */
  var num = function (n) { return n.toLocaleString('en-US'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function price(n) {
    if (!n) return 'On request';
    var v = n >= 1e7 ? [n / 1e7, 'crore'] : [n / 1e5, 'lakh'];
    return P.currency + ' ' + v[0].toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ' + v[1];
  }
  var homes = function (f) { return f.available ? f.available + ' of ' + f.homes : 'Sold out'; };
  function facts(f) {
    return [['Total floor size', num(f.floorSize) + ' sq ft'], ['Size per home', num(TYPES[f.type].size) + ' sq ft'],
      ['Homes available', homes(f)], ['Starting price', price(f.price)]]
      .map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
  }

  /* ---------- fill the page ---------- */
  document.querySelectorAll('[data-p]').forEach(function (e) { e.textContent = P[e.dataset.p]; });
  document.title = P.name + ', ' + P.location;
  $('permit').textContent = P.permitNumber; $('permitLine').hidden = !P.permitNumber; $('year').textContent = new Date().getFullYear();
  var touch = matchMedia('(hover: none)').matches;
  function tagline() {
    $('tagline').textContent = (touch ? 'Tap' : 'Point at') + ' a floor to light it.' + (t3 ? ' Drag to turn the tower.' : '');
  }
  tagline();
  $('imgEvening').src = IMG.evening;
  $('resLead').textContent = 'Built by ' + P.builder + '. Possession is planned for ' + P.possession + '.';
  var wa = 'https://wa.me/' + String(P.whatsapp).replace(/\D/g, '');
  $('contact').innerHTML = '<div><dt>WhatsApp and phone</dt><dd><a href="tel:+' + String(P.whatsapp).replace(/\D/g, '') + '">' + esc(P.phone) + '</a></dd></div>' +
    (P.email ? '<div><dt>Email</dt><dd><a href="mailto:' + esc(P.email) + '">' + esc(P.email) + '</a></dd></div>' : '') +
    '<div><dt>Location</dt><dd>' + esc(P.location) + '</dd></div><div><dt>Possession</dt><dd>' + esc(P.possession) + '</dd></div>';

  $('fTalk').innerHTML = '<a class="tel" href="tel:+' + String(P.whatsapp).replace(/\D/g, '') + '">' + esc(P.phone) + '</a><a href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a>' +
    (P.email ? '<a href="mailto:' + esc(P.email) + '">' + esc(P.email) + '</a>' : '') + '<p>' + esc(P.location) + '</p>';

  /* ---------- where a floor sits in the picture ---------- */
  var rect = function (n) {
    var i = n - LOW;
    return i < ROWS ? { top: T.rows[i][0], bottom: T.rows[i][1], crown: false } : { top: T.crown.top, bottom: T.crown.bottom, crown: true };
  };
  var mid = function (n) { var r = rect(n); return (r.top + r.bottom) / 2; };
  function floorAt(y) {                                    // y in picture pixels
    if (y < T.crown.bottom && LOW + ROWS <= TOP) return sel > LOW + ROWS - 1 ? sel : LOW + ROWS;
    var best = null, d = 1e9;
    T.rows.forEach(function (r, i) { var q = Math.abs((r[0] + r[1]) / 2 - y); if (q < d) { d = q; best = i; } });
    return d < 26 ? LOW + best : null;
  }

  /* ---------- picture layers ---------- */
  stage.style.width = T.imageWidth + 'px'; stage.style.height = T.imageHeight + 'px';
  function crop(el, src, x, y, w, h) {
    el.style.cssText += ';left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;background:url("' + src + '") -' + x + 'px -' + y + 'px/' + T.imageWidth + 'px ' + T.imageHeight + 'px';
  }
  function poly(x, y) { return 'polygon(' + T.crown.shape.map(function (p) { return (p[0] - x) + 'px ' + (p[1] - y) + 'px'; }).join() + ')'; }
  if (IMG.off) {
    // Dim only the homes: the lobby keeps the lights it has in the evening picture
    var foot = T.rows[0][1] + 1;
    crop($('offLayer'), IMG.off, T.left, T.crown.top, T.right - T.left, foot - T.crown.top);
    var sh = T.crown.shape;
    $('offLayer').style.clipPath = 'polygon(0 0,' + (sh[1][0] - T.left) + 'px ' + (sh[1][1] - T.crown.top) + 'px,100% ' + (T.crown.bottom - T.crown.top) + 'px,100% 100%,0 100%)';
  }
  var strips = {};
  function strip(n) {
    var r = rect(n), k = r.crown ? 'crown' : n;
    if (strips[k]) return strips[k];
    var d = document.createElement('div'), x = r.crown ? T.left : T.glassLeft, w = (r.crown ? T.right : T.glassRight) - x;
    d.className = 'strip' + (r.crown ? ' crown' : '');
    d.style.cssText = 'left:' + x + 'px;top:' + r.top + 'px;width:' + w + 'px;height:' + (r.bottom - r.top) + 'px';
    d.innerHTML = '<i class="glow"></i><i class="edge"></i><i class="lit"></i>';
    var lit = d.lastChild;
    if (IMG.lit) {
      lit.style.background = 'url("' + IMG.lit + '") -' + x + 'px -' + r.top + 'px/' + T.imageWidth + 'px ' + T.imageHeight + 'px';
      if (r.crown) lit.style.clipPath = poly(x, r.top);
    } else lit.style.background = 'linear-gradient(#ffe9ae,#ffc95a)';   // no lit picture: warm glow in code
    $('strips').appendChild(d); strips[k] = d; return d;
  }
  FLOORS.forEach(function (f) { strip(f.floor); });

  /* ---------- which floors are still for sale ---------- */
  var avail = false, left0 = FLOORS.filter(function (f) { return f.available > 0; }).length, many = function (n) { return n + (n === 1 ? ' floor' : ' floors'); };
  $('legend').innerHTML = '<span><i></i>' + many(left0) + ' with homes available</span>' + (left0 < FLOORS.length ? '<span class="so"><i></i>' + many(FLOORS.length - left0) + ' sold out</span>' : '');
  function band(n) {                                       // floors that share the crown of the picture get a band each
    var r = rect(n), top = r.top, h = r.bottom - r.top;
    if (r.crown) { var k = TOP - LOW - ROWS + 1, from = T.crown.top + 115; h = (T.crown.bottom - from) / k; top = from + (TOP - n) * h; h -= 4; }
    return { top: top, h: h, mid: top + h / 2 };
  }
  $('avail').innerHTML = FLOORS.map(function (f) {
    var q = band(f.floor), x = T.glassLeft, w = T.glassRight - x, top = q.top, h = q.h;
    return '<i class="' + (f.available ? '' : 'so') + '" style="left:' + x + 'px;top:' + top + 'px;width:' + w + 'px;height:' + h + 'px"></i>';
  }).join('');
  function setAvail(on) {
    avail = on; hero.classList.toggle('avOn', on); $('legend').hidden = !on; $('tagline').hidden = on;
    $('avBtn').textContent = on ? 'Hide available floors' : 'Show available floors'; if (t3) t3.avail(on);
  }
  $('avBtn').onclick = function () { setAvail(!avail); };

  /* ---------- fit the tower to the screen ---------- */
  function layout() {
    var W = hero.clientWidth, V = window.innerHeight, s, x, y, D = 0, H = V, cx = (T.left + T.right) / 2, W0 = T.imageWidth, H0 = T.imageHeight;
    tall = W / V < 1; hero.classList.toggle('tall', tall);
    hero.style.height = ''; D = tall ? 0 : $('dock').offsetHeight;
    if (t3) { layout3(W, V, D); return; }
    if (tall) {
      // Upright screens: whole tower on top, and a clear area below it for the card
      var hid = card.hidden; card.hidden = false; if (sel == null) $('cFacts').innerHTML = facts(FLOORS[0]);
      var need = card.offsetHeight + 20; card.hidden = hid;
      H = Math.max(V, need + 390); hero.style.height = H + 'px';
      s = Math.min((H - need - 70) / (T.rows[0][1] + 40 - T.top), W * .84 / (T.right - T.left));
      s = Math.max(s, W / W0);
      y = 66 - T.top * s; x = W / 2 - cx * s;
    } else {
      V -= D; s = Math.max(W / W0, V / H0);
      var foot = T.rows[0][1] + 12;
      H = Math.max(V, Math.ceil((foot - T.top) * s + 14)); // very wide windows: keep every floor in the picture
      y = 72 - T.top * s;
      if (y + foot * s > H) y = H - foot * s;
      y = Math.max(y, H - H0 * s);
      hero.style.height = H + D + 'px';
      x = Math.min(0, Math.max(W - W0 * s, W * .75 - cx * s));
    }
    x = Math.min(0, Math.max(W - W0 * s, x));
    box = { s: s, x: x, y: y, H: H, W: W };
    stage.classList.toggle('top-fade', y > 0);
    stage.style.transition = ''; stage.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
    var pad = tall ? 18 : 0;
    hit.style.left = x + T.left * s - pad + 'px'; hit.style.width = (T.right - T.left) * s + pad * 2 + 'px';
    hit.style.top = y + T.top * s + 'px'; hit.style.height = (T.rows[0][1] + 6 - T.top) * s + 'px';
    place();
  }
  // Places the tower and the photograph (ns, nx, ny). dw, dh, dx, dy only set where the horizon is.
  function fit3(W, H, need) {
    var cx = tall ? .5 : .735, top = tall ? 84 : Math.min(84, H * .14), ns = W * 1.06 / T.imageWidth;
    var bottom = tall ? H - need - 24 : H - need - (T.imageHeight - T.base) * ns + 4;
    if (tall) ns = Math.max(ns, (bottom - top) / (T.base - T.top));
    var dw = tall ? Math.max(W * 2.1, H * .95) : W * 1.1, dh = dw * 1.25, dy = tall ? top - 24 : H * .10;
    return { w: W, h: H, cx: cx, top: top, bottom: bottom, ns: ns, nx: cx * W - 1988 * ns, ny: bottom - T.base * ns,
      dw: dw, dh: dh, dy: dy, dx: tall ? cx * W - dw * .74 : (W - dw) / 2 };
  }
  function layout3(W, V, D) {
    var H = V, need = D;
    if (tall) {
      var hid = card.hidden; card.hidden = false; if (sel == null) $('cFacts').innerHTML = facts(FLOORS[0]);
      need = card.offsetHeight + 20; card.hidden = hid;
      H = Math.max(V, need + 390); hero.style.height = H + 'px';
    }
    box = { s: 1, x: 0, y: 0, H: H, W: W };
    hit.style.cssText = 'left:0;top:0;width:100%;height:100%';
    t3.layout(fit3(W, H, need));
    place();
  }
  // the scale beside the tower: one mark for each floor, level with the floor itself
  $('rail').innerHTML = FLOORS.map(function (f) { return '<i class="' + (f.available ? '' : 'so') + '" data-n="' + f.floor + '" data-t="' + (f.floor % 5 ? '' : f.floor) + '"></i>'; }).join('');
  function place() {
    if (!tall) [].forEach.call($('rail').children, function (e) { var n = +e.dataset.n; e.style.top = (t3 ? t3.edge(n - LOW).y : box.y + band(n).mid * box.s) + 'px'; });
  }
  $('rail').addEventListener('pointerover', function (e) { var n = e.target.dataset.n; if (n && !entering) { select(+n); clearTimeout(leaveTimer); leaveTimer = 0; } });
  $('rail').addEventListener('pointerleave', function () { clearTimeout(leaveTimer); leaveTimer = setTimeout(forget, 1400); });
  $('rail').addEventListener('click', function () { if (sel != null) enter(); });
  // what the bar at the bottom says until a floor is chosen
  (function () {
    var low = Math.min.apply(0, FLOORS.filter(function (f) { return f.available && f.price; }).map(function (f) { return f.price; }));
    $('dock').innerHTML = [[many(FLOORS.length), 'of homes in ' + esc(P.location)], [left0, 'floors with homes available'], [isFinite(low) ? price(low) : 'On request', 'starting price'], [P.possession, 'planned possession']]
      .map(function (r) { return '<div><b>' + esc(r[0]) + '</b><span>' + r[1] + '</span></div>'; }).join('');
  })();

  /* ---------- choose a floor ---------- */
  function forget() { leaveTimer = 0; if (inside.hidden && !entering) select(null); }   // the pointer has left the tower
  function mark() { [].forEach.call($('rail').children, function (e) { e.classList.toggle('on', +e.dataset.n === sel); }); }
  function select(n, from) {
    clearTimeout(leaveTimer); leaveTimer = 0;
    if (n === sel) return;
    if (sel != null) { strip(sel).classList.remove('on'); }
    sel = n; if (t3) t3.select(n == null ? null : n - LOW); hero.classList.toggle('picking', n != null); card.hidden = n == null;
    document.querySelectorAll('.f.sel').forEach(function (e) { e.classList.remove('sel'); });
    if (n == null) { mark(); hit.setAttribute('aria-valuetext', 'No floor chosen'); return; }
    var f = byNo[n]; strip(n).classList.add('on');
    $('cFloor').textContent = 'Floor ' + n; $('cType').textContent = TYPES[f.type].name; $('cFacts').innerHTML = facts(f);
    $('cUp').disabled = n >= TOP; $('cDown').disabled = n <= LOW;
    hit.setAttribute('aria-valuenow', n); hit.setAttribute('aria-valuetext', 'Floor ' + n + ', ' + TYPES[f.type].name + ', ' + homes(f));
    var li = document.querySelector('.f[data-n="' + n + '"]'); if (li) li.classList.add('sel');
    payNote = ''; if (from !== 'form') { $('eFloor').value = n; writeMessage(); }
    mark(); document.dispatchEvent(new CustomEvent('floor', { detail: n }));
  }
  hit.setAttribute('aria-valuemin', LOW); hit.setAttribute('aria-valuemax', TOP);
  hit.setAttribute('aria-valuenow', LOW); hit.setAttribute('aria-valuetext', 'No floor chosen');
  var pic = function (e) { return (e.clientY - hero.getBoundingClientRect().top - box.y) / box.s; };
  var kind = 'mouse';
  // With the 3D tower: drag turns it, pointing or tapping chooses a floor
  var down = false, dragged = false;
  function under(e) {
    if (!t3) return floorAt(pic(e));
    var r = hero.getBoundingClientRect(), i = t3.pick(e.clientX - r.left, e.clientY - r.top); return i == null ? null : LOW + i;
  }
  function letGo() { if (down) { down = false; dragged = !!t3 && t3.dragEnd(); hero.classList.remove('turning'); } }
  hit.addEventListener('pointerdown', function (e) {
    kind = e.pointerType; dragged = false;
    if (t3 && e.isPrimary && e.button === 0 && !entering) { down = true; t3.dragStart(e.clientX, e.clientY); }
  });
  hit.addEventListener('pointerup', letGo); hit.addEventListener('pointercancel', letGo);
  hit.addEventListener('pointermove', function (e) {
    if (!t3 || entering) return;
    if (down) {
      if (e.isPrimary && t3.dragMove(e.clientX, e.clientY) && !hero.classList.contains('turning')) {
        hero.classList.add('turning'); try { hit.setPointerCapture(e.pointerId); } catch (x) {}
      }
      return;
    }
    if (e.pointerType !== 'mouse') return;
    var n = under(e); hit.style.cursor = n == null ? '' : 'pointer';
    if (n != null) { clearTimeout(leaveTimer); leaveTimer = 0; select(n); }
    else if (sel != null && !leaveTimer) leaveTimer = setTimeout(forget, 1400);
  });
  hit.addEventListener('pointermove', function (e) { if (t3 || e.pointerType !== 'mouse' || entering) return; var n = floorAt(pic(e)); if (n != null) select(n); });
  hit.addEventListener('pointerenter', function () { clearTimeout(leaveTimer); leaveTimer = 0; });
  hit.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { clearTimeout(leaveTimer); leaveTimer = setTimeout(forget, 1400); } });
  card.addEventListener('pointerenter', function () { clearTimeout(leaveTimer); leaveTimer = 0; });
  card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { clearTimeout(leaveTimer); leaveTimer = setTimeout(forget, 1400); } });
  hit.addEventListener('click', function (e) {
    if (dragged) { dragged = false; return; }
    var y = pic(e), n = under(e); if (n == null) return;
    if (kind === 'mouse') { select(n); enter(); return; }
    // Touch: the first tap lights the floor, a second tap on it goes inside.
    // Rows are thin on a phone, so a tap within a finger's width counts as the same floor.
    if (n === sel || sel != null && (t3 ? Math.abs(t3.edge(sel - LOW).y - t3.edge(n - LOW).y) : Math.abs(mid(sel) - y) * box.s) < 16) enter(); else select(n);
  });
  hit.addEventListener('keydown', function (e) {
    var k = e.key, n = sel;
    if (k === 'ArrowUp' || k === 'ArrowRight') n = Math.min(TOP, (sel == null ? LOW - 1 : sel) + 1);
    else if (k === 'ArrowDown' || k === 'ArrowLeft') n = Math.max(LOW, (sel == null ? TOP + 1 : sel) - 1);
    else if (k === 'Home') n = LOW; else if (k === 'End') n = TOP;
    else if ((k === 'Enter' || k === ' ') && sel != null) { e.preventDefault(); enter(); return; }
    else if (k === 'Escape') { select(null); return; } else return;
    e.preventDefault(); select(n);
  });
  var step = function (d) { return function () { var n = sel + d; if (byNo[n]) { select(n); if (!inside.hidden) panel(); } }; };
  $('cUp').onclick = $('iUp').onclick = step(1); $('cDown').onclick = $('iDown').onclick = step(-1);
  $('cardClose').onclick = function () { select(null); };
  $('cLook').onclick = function () { enter(); };

  /* ---------- inside view ---------- */
  var pano = null;
  function panel() {
    var f = byNo[sel];
    $('iFloor').textContent = 'Floor ' + sel; $('iType').textContent = TYPES[f.type].name; $('iFacts').innerHTML = facts(f);
    $('iUp').disabled = sel >= TOP; $('iDown').disabled = sel <= LOW;
    $('iNote').textContent = 'Real 360 photos that show a style of room, not the finished home.';
    walk(room || TYPES[f.type].interior);
  }
  var room = '', ROOMS = Object.keys(window.INTERIORS);
  $('roomsNav').innerHTML = ROOMS.map(function (k) { return '<button data-r="' + esc(k) + '">' + esc(window.INTERIORS[k].name || k) + '</button>'; }).join('');
  $('roomsNav').hidden = ROOMS.length < 2;
  $('roomsNav').onclick = function (e) { var b = e.target.closest('button'); if (b) walk(b.dataset.r); };
  function walk(k) {
    room = k; [].forEach.call($('roomsNav').children, function (b) { b.setAttribute('aria-pressed', b.dataset.r === k); });
    show(window.INTERIORS[k]);
  }
  var shown = null;
  function show(it) {
    if (shown === it) return Promise.resolve();
    var l = $('load'); l.textContent = 'Opening the ' + (it.name || 'apartment').toLowerCase(); l.classList.remove('off');
    return pano.load(it).then(function () { if (window.INTERIORS[room] !== it) return show(window.INTERIORS[room]); shown = it; pano.start(it.startAt); l.classList.add('off'); })
      .catch(function (e) { l.textContent = /cannot/.test(e.message) ? e.message : 'The 360 picture could not be loaded. Check its path in floors.js.'; });
  }
  function enter() {
    if (entering || sel == null) return;
    entering = true; clearTimeout(leaveTimer);
    pano = pano || window.Panorama($('pano'));
    pano.onMove = function () { $('hint').classList.add('off'); };
    // zoom into the chosen floor
    var z = box.s * 9, px = (T.left + T.right) / 2, py = mid(sel);
    if (t3) t3.fly(sel - LOW);
    if (!calm) {
      if (!t3) stage.style.transition = 'transform 1.15s cubic-bezier(.6,0,.3,1)';
      if (!t3) stage.style.transform = 'translate(' + (box.W / 2 - px * z) + 'px,' + (window.innerHeight / 2 + Math.max(0, -hero.getBoundingClientRect().top) - py * z) + 'px) scale(' + z + ')';
      hero.classList.add('flying');
      card.style.visibility = 'hidden'; $('intro').style.visibility = 'hidden';
    }
    pano.load(window.INTERIORS[TYPES[byNo[sel].type].interior]).catch(function () {});
    setTimeout(function () {
      shown = null; room = ''; inside.hidden = false; $('hint').classList.remove('off'); document.body.classList.add('locked');
      panel(); requestAnimationFrame(function () { requestAnimationFrame(function () { inside.classList.add('show'); }); });
      $('pano').focus({ preventScroll: true }); entering = false;
      setTimeout(function () { if (!inside.hidden) run3(); }, 700);
      setTimeout(function () { $('hint').classList.add('off'); }, 5000);
    }, calm ? 0 : 800);
  }
  function leave() {
    inside.classList.remove('show'); document.body.classList.remove('locked');
    card.style.visibility = $('intro').style.visibility = ''; hero.classList.remove('flying');
    if (t3) { t3.fly(sel - LOW); t3.unfly(); t3.run(); }
    else stage.style.transition = calm ? '' : 'transform .9s cubic-bezier(.3,0,.2,1)';
    if (!t3) stage.style.transform = 'translate(' + box.x + 'px,' + box.y + 'px) scale(' + box.s + ')';
    setTimeout(function () { inside.hidden = true; pano.stop(); }, calm ? 0 : 560);
    hit.focus({ preventScroll: true });
  }
  $('back').onclick = leave;
  $('zIn').onclick = function () { pano.zoom(1); }; $('zOut').onclick = function () { pano.zoom(-1); };
  $('iAsk').onclick = function () { leave(); $('enquire').scrollIntoView(); };
  document.addEventListener('keydown', function (e) {
    if (inside.hidden) return;
    if (e.key === 'Escape') leave();
    else if (e.key === '+' || e.key === '=') pano.zoom(1); else if (e.key === '-') pano.zoom(-1);
    else if (pano.key(e.key, true)) e.preventDefault();
    else if (e.key === 'Tab') {                            // keep focus inside the dialog
      var q = [].slice.call(inside.querySelectorAll('canvas,button:not(:disabled)')), a = q[0], b = q[q.length - 1];
      if (e.shiftKey && document.activeElement === a) { b.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === b) { a.focus(); e.preventDefault(); }
    }
  });
  document.addEventListener('keyup', function (e) { if (pano) pano.key(e.key, false); });
  window.addEventListener('blur', function () { if (pano) ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(function (k) { pano.key(k, false); }); });

  /* ---------- 3D tower ---------- */
  var seen = true;
  function run3() { if (t3) { if (seen && (inside.hidden || !inside.classList.contains('show'))) t3.run(); else t3.stop(); } }
  function photo() {                                       // go back to the building picture
    t3 = null; hero.classList.remove('try3d', 'on3d', 'turning'); $('ctrl').hidden = true; hit.style.cssText = ''; tagline(); layout();
  }
  function start3() {
    var v = window.VIEW3D || {}, force = /[?&]3d\b/.test(location.search), net = navigator.connection || {};
    if (!v.on || !force && (net.saveData || navigator.deviceMemory && navigator.deviceMemory <= 2)) return;
    hero.classList.add('try3d');
    var script = function (src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
    var tower;
    script('js/three-lite.js').then(function () { return script('js/tower3d.js'); }).then(function () {
      tower = window.Tower3D({ canvas: $('view3d'), floors: TOP - LOW + 1, open: FLOORS.slice().reverse().map(function (f) { return f.available > 0 ? 1 : 0; }), night: true, calm: calm, force: force, onFail: photo });
      tower.layout(fit3(hero.clientWidth, hero.clientHeight, 300));
      return tower.ready();
    }).then(function () {
      t3 = tower; window.tower3d = tower; if (sel != null) t3.select(sel - LOW); t3.avail(avail);
      $('ctrl').hidden = false; tagline(); layout(); hero.classList.add('on3d'); run3();
      if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; run3(); }).observe(hero);
    }).catch(function (e) { if (window.console) console.warn('3D tower not available, showing the picture instead.', e); photo(); });
  }
  $('tL').onclick = function () { t3.turn(1); }; $('tR').onclick = function () { t3.turn(-1); };

  /* ---------- apartment types ---------- */
  var used = Object.keys(TYPES).filter(function (k) { return FLOORS.some(function (f) { return f.type === k; }); });
  $('types').innerHTML = used.map(function (k) {
    var fs = FLOORS.filter(function (f) { return f.type === k; }), lo = Math.min.apply(0, fs.map(function (f) { return f.price; }));
    return '<button class="t" data-t="' + esc(k) + '">' + (TYPES[k].photo ? '<img src="' + esc(TYPES[k].photo) + '" alt="" loading="lazy">' : '') + '<b>' + esc(TYPES[k].name) + '</b><span>from ' + esc(price(lo)) + '</span><span>' + num(TYPES[k].size) + ' sq ft</span><span>Floors ' +
      fs[fs.length - 1].floor + ' to ' + fs[0].floor + '</span></button>';
  }).join('');
  $('types').addEventListener('click', function (e) { var b = e.target.closest('.t'); if (!b) return; if (window.Homes && window.Homes.show(b.dataset.t)) $('plans').scrollIntoView(); else window.Site.filter(b.dataset.t); });

  /* ---------- list of floors ---------- */
  var filter = '';
  $('fType').innerHTML = [''].concat(used).map(function (k) { return '<button data-t="' + esc(k) + '">' + (k ? esc(TYPES[k].name) : 'All') + '</button>'; }).join('');
  $('fType').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { filter = b.dataset.t; draw(); } });
  $('fAvail').addEventListener('change', draw);
  function draw() {
    var only = $('fAvail').checked, fs = FLOORS.filter(function (f) { return (!filter || f.type === filter) && (!only || f.available > 0); });
    [].forEach.call($('fType').children, function (b) { b.setAttribute('aria-pressed', b.dataset.t === filter); });
    $('fCount').textContent = fs.length + (fs.length === 1 ? ' floor' : ' floors') + ', prices in ' + P.currency;
    $('list').innerHTML = fs.map(function (f) {
      return '<li><button class="f' + (f.available ? '' : ' sold') + (f.floor === sel ? ' sel' : '') + '" data-n="' + f.floor + '" aria-label="Floor ' + f.floor + ', ' + esc(TYPES[f.type].name) + ', ' + homes(f) + '"><b>' + f.floor + '</b><span>' +
        esc(TYPES[f.type].name) + '<small>' + num(TYPES[f.type].size) + ' sq ft</small></span><span>' + esc(price(f.price).replace(P.currency + ' ', '')) + '<small>' + (f.available ? f.available + ' available' : 'Sold out') + '</small></span></button>' + (f.available ? '<button class="sv" data-save="' + f.floor + '"></button>' : '') + '</li>';
    }).join('') || '<li class="empty">No floors match. Clear "Available only" or choose another type.</li>';
    $('list').classList.add('short'); $('more').hidden = fs.length <= 18; document.dispatchEvent(new Event('drawn'));
  }
  $('more').onclick = function () { $('list').classList.remove('short'); this.hidden = true; };
  $('list').addEventListener('click', function (e) {
    var b = e.target.closest('.f'); if (!b) return;
    select(+b.dataset.n); window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  });

  /* ---------- used by js/homes.js ---------- */
  var payNote = '';
  window.Site = {
    floor: function () { return sel; }, price: price,
    tour: function (n) { scrollTo({ top: 0, behavior: 'auto' }); select(n); enter(); },
    see: function (n) { select(n); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); },
    filter: function (t) { filter = t; draw(); $('floors').scrollIntoView(); },
    ask: function (n, note) { select(n); $('eFloor').value = n; payNote = note; writeMessage(); $('enquire').scrollIntoView(); }
  };

  /* ---------- enquiry ---------- */
  $('eFloor').innerHTML = '<option value="">Any floor</option>' + FLOORS.map(function (f) { return '<option value="' + f.floor + '">Floor ' + f.floor + ', ' + esc(TYPES[f.type].name) + '</option>'; }).join('');
  function writeMessage() {
    var f = byNo[$('eFloor').value], who = $('eName').value.trim();
    $('eMsg').value = 'Hello, ' + (who ? 'my name is ' + who + '. ' : '') + 'I am interested in ' +
      (f ? 'floor ' + f.floor + ' (' + TYPES[f.type].name.toLowerCase() + ', ' + num(TYPES[f.type].size) + ' sq ft)' : 'a home') +
      ' at ' + P.name + ', ' + P.location + '. Please send me the current availability and price.' + (payNote ? '\n\n' + payNote : '');
    link();
  }
  function link() { $('eSend').href = wa + '?text=' + encodeURIComponent($('eMsg').value); }
  $('eFloor').onchange = function () { select(this.value ? +this.value : null, 'form'); writeMessage(); };
  $('eName').oninput = writeMessage; $('eMsg').oninput = link;
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('eCopy').onclick = function () {
    var b = this, m = $('eMsg'), done = function (t) { b.textContent = t; setTimeout(function () { b.textContent = 'Copy message'; }, 1800); };
    var old = function () { m.select(); try { done(document.execCommand('copy') ? 'Copied' : 'Press Ctrl+C to copy'); } catch (x) { done('Press Ctrl+C to copy'); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m.value).then(function () { done('Copied'); }, old); else old();
  };

  /* ---------- header ---------- */
  var top = $('top');
  function solid() { var on = scrollY > box.H - 90; top.classList.toggle('solid', on); document.body.classList.toggle('past', on); }
  addEventListener('scroll', solid, { passive: true });
  $('burger').onclick = function () { var o = top.classList.toggle('open'); this.setAttribute('aria-expanded', o); };
  $('menu').addEventListener('click', function () { top.classList.remove('open'); $('burger').setAttribute('aria-expanded', false); });

  draw(); writeMessage(); layout(); solid(); start3();
  var lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', function () {
    // phones change the height a little when the address bar hides: ignore that
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 130 && touch) return;
    lastW = innerWidth; lastH = innerHeight; if (inside.hidden) layout(); else setTimeout(layout, 0);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  // bring the 360 picture into the cache once the page has settled
  addEventListener('load', function () { setTimeout(function () {
    if (location.protocol !== 'file:') { var k = Object.keys(window.INTERIORS)[0], it = window.INTERIORS[k]; new Image().src = Math.min(screen.width, screen.height) < 700 && it.small || it.src; }
  }, 1500); });
})();
