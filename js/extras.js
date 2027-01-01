/* Home finder, gallery, saved floors, questions and quick contact.
   Everything shown here is worked out from the data files. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, P = window.PROJECT, TYPES = window.TYPES, S = window.Site, H = window.Homes;
  var FLOORS = window.FLOORS.slice().sort(function (a, b) { return b.floor - a.floor; }), TOP = FLOORS[0].floor;
  var byNo = {}; FLOORS.forEach(function (f) { byNo[f.floor] = f; });
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); }, tel = String(P.whatsapp).replace(/\D/g, ''), wa = 'https://wa.me/' + tel;
  var photo = function (f) { var p = TYPES[f.type].photo; return p ? '<img src="' + esc(p) + '" alt="" loading="lazy">' : ''; };

  /* ---------- saved floors: kept in this browser only ---------- */
  var KEY = 'hunza-saved', MAX = 4, saved = [];
  try { saved = (JSON.parse(localStorage.getItem(KEY)) || []).filter(function (n) { return byNo[n]; }).slice(0, MAX); } catch (e) {}
  var has = function (n) { return saved.indexOf(+n) >= 0; };
  function paint() {
    $('savedN').textContent = saved.length; $('savedBtn').classList.toggle('any', saved.length > 0);
    document.querySelectorAll('[data-save]').forEach(function (b) {
      var n = +b.dataset.save, on = has(n); b.setAttribute('aria-pressed', on);
      if (b.classList.contains('sv')) { b.setAttribute('aria-label', 'Save floor ' + n); b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h10v14l-5-4-5 4z"/></svg>'; }
      else b.textContent = on ? 'Saved' : 'Save floor';
    });
  }
  function toggle(n) {
    n = +n; if (!byNo[n]) return;
    if (has(n)) saved = saved.filter(function (q) { return q !== n; });
    else if (saved.length >= MAX) { compare('You can compare ' + MAX + ' floors at a time. Remove one to add floor ' + n + '.'); return; }
    else saved.push(n);
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    paint(); if ($('cmp').open) compare();
  }
  function compare(note) {
    var fs = saved.map(function (n) { return byNo[n]; }), box = $('cmpBody');
    if (!fs.length) box.innerHTML = '<p class="none">Nothing saved yet. Use the bookmark on any floor, and compare up to ' + MAX + ' of them here.</p><button class="btn" data-go="floors">Browse every floor</button>';
    else {
      var line = function (name, get) { return '<tr><th scope="row">' + name + '</th>' + fs.map(function (f) { return '<td>' + esc(get(f)) + '</td>'; }).join('') + '</tr>'; };
      var pay = function (f) { var p = f.available && H.pay(f.floor); return p && p.n ? P.currency + ' ' + num(p.each) : 'Ask us'; };
      box.innerHTML = (note ? '<p class="note2" role="alert">' + esc(note) + '</p>' : '') + '<div class="cmpScroll"><table><thead><tr><td></td>' + fs.map(function (f) {
        return '<th scope="col">' + photo(f) + '<b>Floor ' + f.floor + '</b><button class="textBtn" data-drop="' + f.floor + '">Remove</button></th>'; }).join('') + '</tr></thead><tbody>' +
        line('Home', function (f) { return TYPES[f.type].name; }) + line('Size', function (f) { return num(TYPES[f.type].size) + ' sq ft'; }) +
        line('Rooms', function (f) { var i = H.info(f.type); return i ? i.beds + ' bed, ' + i.baths + ' bath' : '-'; }) +
        line('Starting price', function (f) { return S.price(f.price); }) + line('Per sq ft', function (f) { return f.price ? P.currency + ' ' + num(f.price / TYPES[f.type].size) : '-'; }) +
        line('Instalment', pay) + line('Homes left', function (f) { return f.available ? f.available + ' of ' + f.homes : 'Sold out'; }) +
        '</tbody></table></div><div class="cmpActs"><a class="btn" target="_blank" rel="noopener" href="' + wa + '?text=' + encodeURIComponent('Hello, I am comparing these floors at ' + P.name + ': ' +
          fs.map(function (f) { return 'floor ' + f.floor + ' (' + TYPES[f.type].name.toLowerCase() + ')'; }).join(', ') + '. Please send me the current availability and prices.') + '">Ask about these on WhatsApp</a><p>Instalments use the terms set in the payment planner.</p></div>';
    }
    if (!$('cmp').open) $('cmp').showModal();
  }
  $('savedBtn').onclick = function () { compare(); };
  $('cmpX').onclick = function () { $('cmp').close(); };
  $('cmpBody').onclick = function (e) {
    var d = e.target.closest('[data-drop]'), g = e.target.closest('[data-go]');
    if (d) toggle(d.dataset.drop); if (g) { $('cmp').close(); $(g.dataset.go).scrollIntoView(); }
  };
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-save]'); if (b && b.dataset.save) toggle(b.dataset.save); });
  document.addEventListener('floor', function (e) { $('cSave').dataset.save = e.detail; paint(); });
  document.addEventListener('drawn', paint);

  /* ---------- home finder ---------- */
  var open = FLOORS.filter(function (f) { return f.available && f.price; }), want = { type: '', high: '' };
  if (open.length) {
    var prices = open.map(function (f) { return f.price; }), lo = Math.min.apply(0, prices), hi = Math.max.apply(0, prices), step = 5e6, q = $('qBudget');
    q.min = Math.ceil(lo / step) * step; q.max = Math.ceil(hi / step) * step; q.step = step; q.value = Math.min(q.max, 75e6);
    $('qType').innerHTML = '<button data-t="">Any</button>' + Object.keys(TYPES).map(function (k) { return '<button data-t="' + esc(k) + '">' + esc(TYPES[k].name) + '</button>'; }).join('');
    var third = function (n) { return n <= TOP / 3 ? 'low' : n <= TOP * 2 / 3 ? 'mid' : 'top'; };
    var find = function () {
      var max = +q.value, fs = open.filter(function (f) { return f.price <= max && (!want.type || f.type === want.type) && (!want.high || third(f.floor) === want.high); });
      $('qBudgetV').textContent = S.price(max); q.setAttribute('aria-valuetext', S.price(max));
      [].forEach.call($('qType').children, function (b) { b.setAttribute('aria-pressed', b.dataset.t === want.type); });
      [].forEach.call($('qHigh').children, function (b) { b.setAttribute('aria-pressed', b.dataset.h === want.high); });
      $('qCount').textContent = fs.length ? fs.length + (fs.length === 1 ? ' floor fits' : ' floors fit') + (fs.length > 3 ? '. The three highest:' : ':') : '';
      $('qList').innerHTML = fs.slice(0, 3).map(function (f) {
        var p = H.pay(f.floor);
        return '<li>' + photo(f) + '<div><h3>Floor ' + f.floor + '</h3><p>' + esc(TYPES[f.type].name) + ', ' + num(TYPES[f.type].size) + ' sq ft</p><p class="pr">' + esc(S.price(f.price)) + '</p>' +
          (p && p.n ? '<p>' + P.currency + ' ' + num(p.each) + ' ' + (p.word === 'monthly' ? 'a month' : 'a quarter') + ' after the down payment</p>' : '') + '</div><div class="do"><button class="btn" data-see="' + f.floor + '">See on the tower</button><button class="textBtn" data-save="' + f.floor + '"></button></div></li>';
      }).join('') || '<li class="none">No open floor matches. Raise the budget, or choose "Any" for the home or the height.</li>';
      paint();
    };
    q.oninput = find;
    $('qType').onclick = function (e) { var b = e.target.closest('button'); if (b) { want.type = b.dataset.t; find(); } };
    $('qHigh').onclick = function (e) { var b = e.target.closest('button'); if (b) { want.high = b.dataset.h; find(); } };
    $('qList').onclick = function (e) { var b = e.target.closest('[data-see]'); if (b) S.see(+b.dataset.see); };
    ['pDown', 'pHand'].forEach(function (id) { $(id).addEventListener('change', find); }); $('pEvery').addEventListener('click', find);
    find();
  } else $('finder').hidden = true;

  /* ---------- gallery ---------- */
  var R = window.IMAGES.rooms || [], at = 0;
  if (R.length) {
    $('mosaic').innerHTML = R.map(function (r, i) { return '<button data-i="' + i + '"><img src="' + esc(r.src) + '" alt="' + esc(r.text) + '" loading="lazy"><span>' + esc(r.text) + '</span></button>'; }).join('');
    var big = function (i) { at = (i + R.length) % R.length; $('zImg').src = R[at].src; $('zImg').alt = R[at].text; $('zCap').textContent = R[at].text + ', ' + (at + 1) + ' of ' + R.length; };
    $('mosaic').onclick = function (e) { var b = e.target.closest('button'); if (b) { big(+b.dataset.i); $('zoomBox').showModal(); } };
    $('zPrev').onclick = function () { big(at - 1); }; $('zNext').onclick = function () { big(at + 1); }; $('zX').onclick = function () { $('zoomBox').close(); };
    $('zoomBox').onkeydown = function (e) { if (e.key === 'ArrowLeft') big(at - 1); if (e.key === 'ArrowRight') big(at + 1); };
  } else $('interiors').hidden = true;
  $('gTour').onclick = function () { S.tour(S.floor() || (open[0] || FLOORS[0]).floor); };
  ['cmp', 'zoomBox'].forEach(function (id) { $(id).addEventListener('click', function (e) { if (e.target === this) this.close(); }); });

  /* ---------- questions: the answers follow the data files ---------- */
  var Y = window.PAYMENT, V = window.VISIT, DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], left = FLOORS.filter(function (f) { return f.available; }).length;
  var qa = [
    ['When can I move in?', 'Possession is planned for ' + P.possession + '. Ask for the date, and what happens if it moves, to be written into your agreement.'],
    Y && ['How do the payments work?', 'The usual plan is ' + Y.down + '% when you book, ' + Y.handover + '% at possession and the rest in instalments between the two. You can change the split in the <a href="#payment">payment planner</a> and send it to us.'],
    ['Which homes are still available?', left + ' of ' + FLOORS.length + ' floors have homes available. The <a href="#floors">floor list</a> shows how many are left on each, and we confirm it again before you book.'],
    ['Are taxes and fees included in the price?', 'No. Government taxes, registration and transfer fees are separate. Ask us for a written list for the home you choose.'],
    V && ['Can I visit before I decide?', 'Yes. Visits run every day' + (V.closed.length ? ' except ' + V.closed.map(function (d) { return DAY[d]; }).join(' and ') : '') + ', from ' + V.times[0] + ' to ' + V.times[V.times.length - 1] + '. <a href="#visit">Choose a time</a> and bring up to ' + (V.maxPeople - 1) + ' people with you.'],
    ['I live abroad. Can I still look around?', 'Yes. Open the 360 tour of the apartment, save the floors you like, and message us on <a href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a> with your questions.']
  ].filter(Boolean);
  $('faqList').innerHTML = qa.map(function (x, i) { return '<details' + (i ? '' : ' open') + '><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>'; }).join('');

  /* ---------- quick contact, and the menu follows the page ---------- */
  $('qCall').href = 'tel:+' + tel; $('qWa').href = wa + '?text=' + encodeURIComponent('Hello, I would like to know more about ' + P.name + ', ' + P.location + '.');
  if (window.IntersectionObserver) {
    var links = {}; document.querySelectorAll('#menu a').forEach(function (a) { links[a.hash.slice(1)] = a; });
    var eye = new IntersectionObserver(function (es) { es.forEach(function (e) { var a = links[e.target.id]; if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }, { rootMargin: '-45% 0px -54%' });
    Object.keys(links).forEach(function (id) { if ($(id)) eye.observe($(id)); });
  }

  /* ---------- the figures beside the first photo ---------- */
  var sizes = Object.keys(TYPES).map(function (k) { return TYPES[k].size; });
  $('aboutFacts').innerHTML = [[num(Math.min.apply(0, sizes)) + ' to ' + num(Math.max.apply(0, sizes)) + ' sq ft', 'size of each home'],
    [FLOORS.reduce(function (n, f) { return n + f.homes; }, 0) + ' homes', 'on ' + FLOORS.length + ' floors'],
    [Math.min.apply(0, FLOORS.map(function (f) { return f.homes; })) + ' to ' + Math.max.apply(0, FLOORS.map(function (f) { return f.homes; })), 'homes on each floor']]
    .map(function (r) { return '<div><dt>' + r[1] + '</dt><dd>' + r[0] + '</dd></div>'; }).join('');
  paint();
})();
