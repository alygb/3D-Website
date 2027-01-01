/* 360 viewer. Plain WebGL, no library.
   Panorama(canvas).open(interior) resolves when the picture is on screen. */
window.Panorama = function (canvas) {
  'use strict';
  var gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  var D = Math.PI / 180, LIMIT = 30, MIN = 32, MAX = 94;   // degrees
  var yaw = 0, pitch = 0, fov = 82, wantFov = 82, vy = 0, vp = 0;
  var running = false, dirty = true, ready = false, last = 0, keys = {}, U = {}, onMove = null, current = null;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (gl) setup();

  function setup() {
    var vs = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
    var fs = 'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r,k;' +
      'void main(){vec3 d=normalize(vec3(v*k,1.));float c=cos(r.y),s=sin(r.y);' +
      'd=vec3(d.x,d.y*c+d.z*s,d.z*c-d.y*s);' +
      'float a=atan(d.x,d.z)+r.x;' +
      'gl_FragColor=texture2D(t,vec2(fract(a/6.28318530718+.5),.5-asin(clamp(d.y,-1.,1.))/3.14159265359));}';
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) {
      var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s);
    });
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    U.r = gl.getUniformLocation(pr, 'r'); U.k = gl.getUniformLocation(pr, 'k');
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
     [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
      .forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
  }

  // On a phone or tablet the browser may drop the picture while in the background
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ready = false; });
  canvas.addEventListener('webglcontextrestored', function () { setup(); var c = current; current = null; if (c) load(c); });

  function image(src) {
    return new Promise(function (ok, no) {
      var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error('missing ' + src)); }; i.src = src;
    });
  }
  // Double-clicked pages may not hand pictures to WebGL, so a text copy is used there
  function offline(it) {
    window.PANO_DATA = window.PANO_DATA || {};
    return new Promise(function (ok, no) {
      if (!it.offline) return no(new Error('no offline copy'));
      if (window.PANO_DATA[it.offline]) return ok();
      var s = document.createElement('script'); s.src = it.offline; s.onerror = no;
      s.onload = function () { window.PANO_DATA[it.offline] = window.PANO_LAST; ok(); };
      document.head.appendChild(s);
    }).then(function () { return image(window.PANO_DATA[it.offline]); });
  }
  function upload(img) {
    var max = gl.getParameter(gl.MAX_TEXTURE_SIZE), src = img;
    if (img.naturalWidth > max) {
      src = document.createElement('canvas'); src.width = max; src.height = max / 2;
      src.getContext('2d').drawImage(img, 0, 0, max, max / 2);
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
  }
  function load(it) {
    if (!gl) return Promise.reject(new Error('This browser cannot show the 360 view.'));
    if (current === it && ready) return Promise.resolve();
    var small = it.small && (Math.min(screen.width, screen.height) < 700 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192);
    var first = location.protocol === 'file:' && it.offline ? offline(it) : image(small ? it.small : it.src);
    return first.then(upload).catch(function (e) {
      if (location.protocol === 'file:' || !it.offline) throw e;
      return offline(it).then(upload);
    }).then(function () { current = it; ready = dirty = true; });
  }

  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
  }
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    size();
    var s = fov * .9;
    if (keys.ArrowLeft) vy = -s; if (keys.ArrowRight) vy = s;
    if (keys.ArrowUp) vp = s * .5; if (keys.ArrowDown) vp = -s * .5;
    if (!drag && (Math.abs(vy) > .02 || Math.abs(vp) > .02)) {
      yaw += vy * dt; pitch += vp * dt;
      var k = Math.exp(-dt * 3.6); vy *= k; vp *= k; dirty = true;
    }
    if (Math.abs(wantFov - fov) > .02) { fov += (wantFov - fov) * (1 - Math.exp(-dt * 10)); dirty = true; }
    if (pitch > LIMIT) { pitch = LIMIT; vp = 0; } if (pitch < -LIMIT) { pitch = -LIMIT; vp = 0; }
    if (!dirty || !ready) return;
    dirty = false;
    gl.viewport(0, 0, canvas.width, canvas.height);
    // fov is measured across the longer side, so phones are not zoomed in too far
    var a = canvas.width / canvas.height, t = Math.tan(fov * D / 2), kx = a > 1 ? t : t * a * 1.12, ky = a > 1 ? t / a : t * 1.12;
    gl.uniform2f(U.r, yaw * D, pitch * D); gl.uniform2f(U.k, kx, ky);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* pointer: one finger looks, two fingers zoom */
  var pts = {}, drag = false, lt = 0, pinch = 0;
  function n() { return Object.keys(pts).length; }
  function gap() { var a = Object.keys(pts).map(function (i) { return pts[i]; }); return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
  canvas.addEventListener('pointerdown', function (e) {
    try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    pts[e.pointerId] = { x: e.clientX, y: e.clientY }; drag = true; vy = vp = 0; lt = performance.now();
    if (n() === 2) pinch = gap() * wantFov;
  });
  canvas.addEventListener('pointermove', function (e) {
    var p = pts[e.pointerId]; if (!p) return;
    var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (n() === 2) { zoomTo(pinch / gap()); return; }
    var q = fov / Math.max(canvas.clientWidth, canvas.clientHeight), now = performance.now(), dt = Math.max(8, now - lt) / 1000; lt = now;
    yaw -= dx * q; pitch += dy * q;
    vy = vy * .6 - dx * q / dt * .4; vp = vp * .6 + dy * q / dt * .4;
    dirty = true; if (onMove) onMove();
  });
  function up(e) { delete pts[e.pointerId]; drag = n() > 0; if (performance.now() - lt > 90 || calm) vy = vp = 0; }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); zoomTo(wantFov * Math.exp(e.deltaY * .0011)); }, { passive: false });
  function zoomTo(f) { wantFov = Math.max(MIN, Math.min(MAX, f)); }

  return {
    load: load,
    start: function (at) {
      yaw = at || 0; pitch = -3; fov = wantFov = 82; vp = 0; vy = 0;
      if (!calm) { yaw -= 9; vy = 32; }                      // settles on the best view
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } dirty = true;
    },
    stop: function () { running = false; keys = {}; pts = {}; drag = false; },
    key: function (k, on) { if (/^Arrow/.test(k)) { keys[k] = on; if (on && onMove) onMove(); return true; } return false; },
    zoom: function (dir) { zoomTo(wantFov * (dir > 0 ? .8 : 1.25)); },
    state: function () { return { yaw: yaw, pitch: pitch, fov: fov, ready: ready }; },
    set onMove(f) { onMove = f; }
  };
};
