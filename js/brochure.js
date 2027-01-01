/* A two-page A4 brochure for one floor. Everything in it comes from the data files. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, P = window.PROJECT, T = window.TOWER, TYPES = window.TYPES, IMG = window.IMAGES, H = window.Homes;
  var FLOORS = window.FLOORS.slice().sort(function (a, b) { return b.floor - a.floor; }), LOW = FLOORS[FLOORS.length - 1].floor;
  var bro = $('bro'), back = null, no = 0, title = document.title;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var rs = function (n) { return P.currency + ' ' + Math.round(n).toLocaleString('en-US'); }, num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var row = function (a, b) { return '<div><dt>' + esc(a) + '</dt><dd>' + esc(b) + '</dd></div>'; };

  function tower(n) {                                      // the building picture with this floor lit
    var i = n - LOW, r = T.rows[i], c = T.crown, W = T.imageWidth, h = T.imageHeight;
    var clip = r ? '<rect x="' + T.glassLeft + '" y="' + r[0] + '" width="' + (T.glassRight - T.glassLeft) + '" height="' + (r[1] - r[0]) + '"/>' : '<polygon points="' + c.shape.map(function (p) { return p.join(' '); }).join(',') + '"/>';
    return '<svg class="bTower" viewBox="1510 0 956 1449" preserveAspectRatio="xMidYMin slice" role="img" aria-label="The tower with floor ' + n + ' lit"><image href="' + esc(IMG.evening) + '" width="' + W + '" height="' + h + '"/>' +
      (IMG.lit ? '<clipPath id="bClip">' + clip + '</clipPath><image href="' + esc(IMG.lit) + '" width="' + W + '" height="' + h + '" clip-path="url(#bClip)"/>' : '') +
      (r ? '<path d="M' + (T.left - 90) + ' ' + (r[0] + r[1]) / 2 + 'H' + (T.left - 8) + '" stroke="#fdf6e0" stroke-width="5"/>' : '') + '</svg>';
  }
  function draw() {
    var f = FLOORS.filter(function (q) { return q.floor === no; })[0], t = TYPES[f.type], p = H.info(f.type), pay = H.pay(no);
    var today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    var A = window.AMENITIES || [], near = window.Around ? window.Around.slice(0, 6) : [];
    var one = '<article class="sheet"><header class="bTop"><div><p class="bName">' + esc(P.name) + '<span>' + esc(P.location) + '</span></p><h2>Floor ' + no + '</h2><p class="bType">' + esc(t.name) + '</p><dl>' +
      row('Size per home', num(t.size) + ' sq ft') + (p ? row('Rooms', p.beds + ' bedrooms, ' + p.baths + ' bathrooms') : '') + row('Homes on this floor', f.homes) + row('Available', f.available || 'Sold out') + row('Starting price', f.price ? rs(f.price) : 'On request') + row('Possession', P.possession) +
      '</dl></div>' + tower(no) + '</header>' + (p ? '<section class="bPlan"><h3>Floor plan</h3>' + p.art + (p.key.length ? '<p class="bKey">' + p.key.map(function (k) { return '<span>' + esc(k) + '</span>'; }).join('') + '</p>' : '') + '</section>' : '') + '</article>';
    var table = pay ? '<table><thead><tr><th>Payment</th><th>When</th><th>Amount</th></tr></thead><tbody>' + pay.rows.map(function (r) { return '<tr><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + rs(r[3]) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td colspan="2">Total</td><td>' + rs(pay.total) + '</td></tr></tfoot></table>' + (pay.n ? '<p class="bEach">Each ' + pay.word + ' instalment is <b>' + rs(pay.each) + '</b>.</p>' : '') :
      '<p>' + (f.available ? 'Please ask us for the payment plan of this floor.' : 'This floor is sold out. Please ask us about similar floors.') + '</p>';
    var two = '<article class="sheet"><div class="bBody"><section><h3>Payment plan</h3>' + table + '</section>' +
      (A.length ? '<section><h3>What comes with your home</h3><ul class="bAm">' + A.map(function (a) { return '<li><b>' + esc(a.name) + '</b>' + esc(a.text) + '</li>'; }).join('') + '</ul></section>' : '') +
      (near.length ? '<section><h3>Close by</h3><ul class="bNear">' + near.map(function (q) { return '<li><span>' + esc(q.p.name) + '</span><b>' + q.min + ' min</b></li>'; }).join('') + '</ul></section>' : '') +
      '<p class="bSmall">Made on ' + today + '. Prices and availability can change, so please confirm them with us. This brochure is not an offer or a contract. Taxes and fees are not included.' + (near.length ? ' Drive times are estimates in light traffic.' : '') + ' Pictures are artist\'s impressions.' + (P.permitNumber ? ' Permit number: ' + esc(P.permitNumber) + '.' : '') + '</p></div>' +
      '<footer class="bEnd"><div><b>' + esc(P.name) + '</b>' + esc(P.builder) + '</div><div><b>' + esc(P.phone) + '</b>WhatsApp and phone</div>' + (P.email ? '<div><b>' + esc(P.email) + '</b>Email</div>' : '') + '</footer></article>';
    $('bPages').innerHTML = one + two; $('bFloor').value = no;
  }
  function fit() { bro.style.setProperty('--z', Math.min(1, (document.documentElement.clientWidth - 24) / 794)); }
  function others(on) { [].forEach.call(document.body.children, function (e) { if (e !== bro && e.tagName !== 'SCRIPT') e.inert = on; }); }
  function open(n) {
    back = document.activeElement; no = n; draw(); fit(); bro.hidden = false; bro.scrollTop = 0; others(true);
    document.body.classList.add('locked', 'bro'); $('bPrint').focus();
  }
  function close() { bro.hidden = true; others(false); document.body.classList.remove('locked', 'bro'); if (back && back.focus) back.focus({ preventScroll: true }); }

  $('bFloor').innerHTML = FLOORS.map(function (f) { return '<option value="' + f.floor + '">Floor ' + f.floor + ', ' + esc(TYPES[f.type].name) + (f.available ? '' : ' (sold out)') + '</option>'; }).join('');
  $('bFloor').onchange = function () { no = +this.value; draw(); };
  $('bClose').onclick = close;
  $('bPrint').onclick = function () {
    // wait for the pictures, or they can be missing from the PDF
    var b = this, list = [IMG.evening, IMG.lit].filter(Boolean); b.disabled = true;
    Promise.all(list.map(function (s) { return new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = ok; i.src = s; }); })).then(function () { b.disabled = false; window.print(); });
  };
  // the title becomes the suggested name of the PDF
  addEventListener('beforeprint', function () { if (!bro.hidden) document.title = P.name + ' floor ' + no; });
  addEventListener('afterprint', function () { document.title = title; });
  addEventListener('resize', fit);
  bro.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  $('cPdf').onclick = function () { var n = window.Site.floor(); if (n != null) open(n); };
  if ($('pPdf')) $('pPdf').onclick = function () { open(+$('pFloor').value); };
})();
