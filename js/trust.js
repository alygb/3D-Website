/* Approvals, progress, past projects and the visit form. The facts are in company.js. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, P = window.PROJECT;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };

  /* ---------- approvals ---------- */
  var ap = (window.APPROVALS || []).filter(function (a) { return a.number; });
  $('apList').innerHTML = ap.map(function (a) {
    var more = [a.by, a.date].filter(Boolean).map(esc).join(', ');
    return '<li><span>' + esc(a.name) + (more ? '<small>' + more + '</small>' : '') + '</span><b>' + esc(a.number) + '</b>' + (a.file ? '<a href="' + esc(a.file) + '" target="_blank" rel="noopener">See the document</a>' : '') + '</li>';
  }).join('');
  $('apBox').hidden = !ap.length;

  /* ---------- progress ---------- */
  var G = window.PROGRESS || { stages: [], photos: [] }, known = G.stages.some(function (s) { return s.status; }), word = { done: 'Finished', now: 'In progress' };
  $('prList').innerHTML = G.stages.concat([{ name: 'Possession', status: 'plan', date: P.possession }]).map(function (s) {
    return '<li class="' + (s.status || 'none') + '"><b>' + esc(s.name) + '</b><span>' + (s.status === 'plan' ? 'Planned for ' + esc(s.date) : s.status ? word[s.status] + (s.date ? ', ' + esc(s.date) : '') : 'Not started') + '</span></li>';
  }).join('');
  $('prDate').textContent = G.updated ? 'Last updated ' + G.updated + '.' : ''; $('prBox').hidden = !known;
  var pics = (G.photos || []).map(function (p) { return '<figure><img src="' + esc(p.src) + '" alt="' + esc(p.text || 'Construction photo') + '" loading="lazy"><figcaption>' + esc(p.text || '') + '</figcaption></figure>'; }).join('');
  $('prPics').innerHTML = pics; $('prPics').hidden = !pics;

  /* ---------- past projects ---------- */
  var old = window.PAST || [];
  $('paList').innerHTML = old.map(function (p) {
    return '<figure>' + (p.photo ? '<img src="' + esc(p.photo) + '" alt="' + esc(p.name) + '" loading="lazy">' : '') + '<figcaption><b>' + esc(p.name) + '</b>' + esc([p.place, p.year].filter(Boolean).join(', ')) + '</figcaption></figure>';
  }).join('');
  $('paBox').hidden = !old.length;

  /* ---------- site visit ---------- */
  var V = window.VISIT; if (!V) { $('visit').hidden = true; $('goVisit').hidden = true; return; }
  var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var now = new Date(), days = [], date = '', time = '';
  for (var i = 1; i <= V.daysAhead; i++) { var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); if (V.closed.indexOf(d.getDay()) < 0) days.push(d); }
  var full = function (d) { return DAY[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); };
  $('vPlace').textContent = V.place;
  $('vDays').innerHTML = days.map(function (d) { return '<label><input type="radio" name="vDay" value="' + full(d) + '"><span><small>' + DAY[d.getDay()].slice(0, 3) + '</small><b>' + d.getDate() + '</b><small>' + MON[d.getMonth()].slice(0, 3) + '</small></span></label>'; }).join('');
  [].forEach.call($('vDays').querySelectorAll('input'), function (e) { e.setAttribute('aria-label', e.value); });
  $('vTimes').innerHTML = V.times.map(function (t) { return '<label><input type="radio" name="vTime" value="' + esc(t) + '"><span>' + esc(t) + '</span></label>'; }).join('');
  for (var n = 1, o = ''; n <= V.maxPeople; n++) o += '<option value="' + n + '">' + n + (n === 1 ? ' person' : ' people') + '</option>';
  $('vPeople').innerHTML = o; $('vPeople').value = 2 <= V.maxPeople ? 2 : 1;
  $('vFloor').innerHTML = $('eFloor').innerHTML;
  function write() {
    var who = $('vName').value.trim(), f = $('vFloor').value, n = +$('vPeople').value;
    var t = 'Hello, ' + (who ? 'my name is ' + who + '. ' : '') + 'I would like to visit ' + P.name + ' on ' + (date || '(choose a day)') + ' at ' + (time || '(choose a time)') + ', with ' + n + (n === 1 ? ' person' : ' people') + ' in total.' +
      (f ? ' I am interested in floor ' + f + '.' : '') + ' Please confirm if this time is free.';
    $('vText').textContent = t; $('vSend').href = 'https://wa.me/' + String(P.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(t);
    if (date && time) $('vErr').textContent = '';
  }
  $('vForm').addEventListener('input', function (e) { if (e.target.name === 'vDay') date = e.target.value; if (e.target.name === 'vTime') time = e.target.value; write(); });
  $('vForm').addEventListener('submit', function (e) { e.preventDefault(); });
  $('vSend').addEventListener('click', function (e) {
    if (date && time) return; e.preventDefault();
    $('vErr').textContent = !date && !time ? 'Choose a day and a time first.' : !date ? 'Choose a day first.' : 'Choose a time first.';
    $(!date ? 'vDays' : 'vTimes').querySelector('input').focus();
  });
  document.addEventListener('floor', function (e) { $('vFloor').value = e.detail; write(); });
  write();
})();
