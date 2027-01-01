/* The 3D tower, standing in photographs of Islamabad. Uses js/three-lite.js.
   js/scene-night.js holds the pictures. Sizes are metres. The view is always at night
   (uN = 1): the daylight parts of the shaders are kept but have no picture.
   The tower stands at 0,0 and the camera is kept level, like an architect's photo. */
window.Tower3D = function (o) {
  'use strict';
  var THREE = window.THREE, D = Math.PI / 180;
  THREE.ColorManagement.enabled = false;                    // the shaders below write screen colours directly

  var N = o.floors, FH = 3.6, BASE = 14, W = 56, DP = 30;   // floors, floor height, lobby height, width, depth
  var ROOF = BASE + N * FH, HI = ROOF + 38, LO = ROOF + 18; // the crown slopes from HI (west) down to LO (east)
  var phone = Math.min(screen.width, screen.height) < 700;
  var renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !o.force });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 4, 14000);

  var U = {
    uN: { value: o.night ? 1 : 0 }, uT: { value: 0 }, uSun: { value: new THREE.Vector3(.52, .66, .60).normalize() },
    tNight: { value: null }, tDay: { value: null }, tRooms: { value: null }, tFront: { value: null }, tCent: { value: null }, uCent: { value: new THREE.Vector4() }, eNight: { value: null }, eDay: { value: null },
    uNight: { value: new THREE.Vector4() }, uDay: { value: new THREE.Vector4() },   // where each photo sits on screen: x, y, width, height
    uView: { value: new THREE.Vector4() }, uGeo: { value: new THREE.Vector4() },    // width, height, pixel ratio, sideways shift; horizon, base, centre, pixels per metre
    uZoom: { value: 1 }, uEye: { value: 60 }, uDist: { value: 500 }, uAz: { value: 0 },
    uSel: { value: -1 }, uSelA: { value: 0 }, uPad: { value: 0 },
    uAv: { value: o.open }, uShow: { value: 0 }                                     // homes for sale on each floor (1 or 0), and how strongly that is shown
  };
  var seed = 7, show = 0;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  /* ---------- shared shader code ---------- */
  var f = function (n) { return n.toFixed(3); };
  var COMMON = 'precision highp float;uniform float uN,uT,uSel,uSelA,uZoom,uEye,uDist,uAz;uniform sampler2D tCent;uniform vec4 uCent;uniform vec4 uNight,uDay,uView,uGeo;uniform sampler2D tNight,tDay,tRooms,tFront,eNight,eDay;uniform vec3 uSun;varying vec3 vW,vNn,vL,vC;\n' +
    'float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}\n' +
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}\n' +
    'vec2 fold(vec2 p){p.x=1.-abs(1.-mod(p.x,2.));p.y=p.y>1.?2.-p.y:p.y;return vec2(p.x,1.-clamp(p.y,.002,.998));}\n' +
    // what the glass reflects: soft copies of the same photos
    'vec3 env(vec3 r){float a=atan(r.x,-r.z)+uAz,e=r.y/max(length(r.xz),.05);float up=clamp(vW.y/200.,0.,1.);' +
      'vec3 n=texture2D(eNight,fold(vec2(.5+a*.42,.70-e*.95-up*.42))).rgb;n=n*1.15+vec3(.012,.026,.052)*up;' +
      'vec3 d=texture2D(eDay,fold(vec2(.5+a*.36,.19-min(e,0.)*.9-max(e,0.)*.42))).rgb;' +
      'float es=e+up*.40-.02+(vn(vec2(a*9.,e*16.+up*7.))-.5)*.10;float cl=smoothstep(.42,.75,fbm(vec2(a*3.+vW.x*.012,es*7.)));' +
      'd=mix(mix(d,vec3(dot(d,vec3(.33))),.35)*1.45+vec3(.03,.05,.08),mix(mix(vec3(.86,.89,.90),vec3(.52,.67,.82),clamp(es*1.7,0.,1.)),vec3(.97),cl*.55),smoothstep(-.06,.24,es));' +
      'float s=max(dot(normalize(r),uSun),0.);d+=vec3(1.,.80,.52)*(pow(s,10.)*.22+pow(s,300.)*1.6);return mix(d,n,uN);}\n' +
    'vec3 fog(vec3 c){c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.86);c+=(h1(gl_FragCoord.xy+fract(uT)*7.)-.5)*.022;return mix(c,mix(vec3(.60,.68,.76),vec3(.03,.10,.27),uN),mix(.055,.085,uN));}\n' +
    // exact sun shadow of the tower: does the way to the sun pass through it?
    'float shade(vec3 p){vec3 a=(vec3(-29.,0.,-15.5)-p)/uSun,b=(vec3(29.,' + f((HI + LO) / 2) + ',15.5)-p)/uSun,n=min(a,b),x=max(a,b);' +
      'float i=max(max(n.x,n.y),n.z),e=min(min(x.x,x.y),x.z);return 1.-smoothstep(0.,6.,e-max(i,0.))*.62;}\n' +
    'vec3 lit(vec3 c,vec3 n,float s){float l=max(dot(n,uSun),0.)*s;float a=.5+.5*n.y;' +
      'return mix(c*(mix(vec3(.24,.27,.27),vec3(.42,.50,.62),a)*.92+vec3(1.18,.96,.70)*l),c*vec3(.10,.16,.34)*(.75+.6*a),uN);}\n';
  var VERT = 'varying vec3 vW,vNn,vL,vC;attribute vec3 tint;void main(){vec4 p=vec4(position,1.);vec3 n=normal;vL=position;vC=tint;\n' +
    '#ifdef USE_INSTANCING\n p=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\n' +
    'p=modelMatrix*p;vW=p.xyz;vNn=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*p;}';
  function mat(body, extra) {
    return new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: VERT, fragmentShader: COMMON + body }, extra));
  }
  function tint(g, r, gg, b) {                              // one flat colour for a whole shape
    var n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; a[i * 3 + 2] = b; }
    g.setAttribute('tint', new THREE.BufferAttribute(a, 3)); return g;
  }
  function add(g, m, x, y, z) { var q = new THREE.Mesh(g, m); q.position.set(x || 0, y || 0, z || 0); q.frustumCulled = false; scene.add(q); return q; }
  // list of {x,y,z,sx,sy,sz,r,c}: many copies of one shape in a single draw
  var dummy = new THREE.Object3D();
  function many(g, m, list) {
    var q = new THREE.InstancedMesh(g, m, list.length), c = new Float32Array(list.length * 3);
    list.forEach(function (e, i) {
      dummy.position.set(e.x, e.y, e.z); dummy.scale.set(e.sx, e.sy, e.sz); dummy.rotation.set(0, e.r || 0, 0); dummy.updateMatrix();
      q.setMatrixAt(i, dummy.matrix); c.set(e.c, i * 3);
    });
    g.setAttribute('tint', new THREE.InstancedBufferAttribute(c, 3)); q.frustumCulled = false; scene.add(q); return q;
  }

  /* ---------- the photographs ---------- */
  var SCREEN = 'varying vec3 vW,vNn,vL,vC;void main(){vW=vNn=vL=vC=vec3(0.);gl_Position=vec4(position.xy,0.,1.);}';
  var PHOTO = 'vec2 at(){vec2 p=vec2(gl_FragCoord.x,uView.y*uView.z-gl_FragCoord.y)/uView.z;return vec2(uGeo.z,uGeo.y)+(p-vec2(uGeo.z,uGeo.y))/uZoom;}\n' +
    // turning: far things slide sideways, the ground at the foot of the tower stays put
    'float slideN(float y){return uView.w*(1.-smoothstep(.70,.945,y));}\n' +
    'float slideD(float y){float h=uGeo.x;return uView.w*1.25*clamp((uGeo.y-y)/max(uGeo.y-h,1.),-.6,1.);}\n' +
    'vec3 nightAt(vec2 p){float v=(p.y-uNight.y)/uNight.w;vec2 q=vec2((p.x-slideN(v)-uNight.x)/uNight.z,v);vec3 c=texture2D(tNight,fold(q)).rgb;c=mix(c,vec3(.04,.15,.12),smoothstep(1.,1.10,v));' +
      'float b=smoothstep(.62,.95,max(c.r,c.g));c*=1.+b*.22*sin(uT*(1.2+2.*h1(floor(q*420.)))+40.*h1(floor(q*420.)+3.));return c;}\n' +
    'vec3 dayAt(vec2 p){vec2 q=vec2((p.x-slideD(p.y)-uDay.x)/uDay.z,(p.y-uDay.y)/uDay.w);vec3 c=texture2D(tDay,fold(q)).rgb;' +
      'vec2 z=(vec2(p.x-slideD(p.y),p.y)-uCent.xy)/uCent.zw;z.y-=.125*(z.x-.448);float blue=smoothstep(.03,.09,c.b-c.r);' +
      // sampled outside any branch, and faded at the rim, so no outline shows around the cut-out
      'vec2 rim=smoothstep(vec2(0.),vec2(.012),z)*smoothstep(vec2(0.),vec2(.012),1.-z);vec4 m=texture2D(tCent,vec2(z.x,1.-z.y));m.a*=rim.x*rim.y;' +
      'float sh=exp(-pow(length((z-vec2(.47,.86))/vec2(.50,.16)),4.));c*=1.-.35*sh;c=mix(c,m.rgb,m.a);float raw=dot(c,vec3(.3,.59,.11));' +
      // natural daylight: take the teal and blue cast out, keep the greens calm
      'float te=max(min(c.g,c.b)-c.r,0.);c.b-=te*.62;c.r+=te*.42;c.g-=te*.10;float lm=dot(c,vec3(.3,.59,.11));c=mix(vec3(lm),c,.92);' +
      'c=pow(max(c,0.),vec3(.70))*vec3(1.10,1.07,1.00);float hz=smoothstep(.40,.17,q.y);c=mix(c,vec3(.80,.83,.83),hz*.20);' +
      'float t=(p.y-uDay.y)/uView.y;vec2 k=vec2((p.x-uView.w*.6)*.0032+uT*.0035,(p.y-uDay.y)*.0105);float cl=smoothstep(.44,.80,fbm(k+3.));' +
      'vec3 e0=vec3(.86,.90,.92);' +
      'vec3 sk=mix(e0,vec3(.47,.67,.88),smoothstep(-.06,.16,-t));sk=mix(sk,vec3(.93,.94,.95),cl*.62*smoothstep(-.02,.08,-t));' +
      'float isky=smoothstep(.27,.36,raw)*blue*(1.-smoothstep(.044,.056,q.y));return mix(c,sk,max(isky,1.-smoothstep(.0,.012,q.y)));}\n' +
    'vec3 ground(vec2 p){float e=max((p.y-uGeo.x)/uGeo.w,.5);float z=uDist*uEye/e;return vec3((p.x-uGeo.z)/uGeo.w*z/uDist,0.,uDist-z);}\n';
  function screenMat(body, extra) { var m = mat(PHOTO + body, Object.assign({ depthTest: false, depthWrite: false }, extra)); m.vertexShader = SCREEN; return m; }
  var quad = function () { return new THREE.PlaneGeometry(2, 2); };
  var back = add(quad(), screenMat(
    'void main(){vec2 p=at();vec3 g=ground(p);float ca=cos(uAz),sa=sin(uAz);vec3 w=vec3(g.x*ca+g.z*sa,0.,-g.x*sa+g.z*ca);vec3 c=vec3(0.);' +
    'if(uN<1.){vec3 d=dayAt(p);if(p.y>uGeo.x+4.){float s=mix(1.,smoothstep(.38,1.,shade(w)),exp(-max(length(w.xz)-30.,0.)/95.));d*=mix(vec3(.45,.52,.62),vec3(1.),s);' +
      'float o=length(max(abs(w.xz)-vec2(28.,15.),0.));d*=1.-.55*exp(-o/9.);}c=d;}' +
    'if(uN>0.){vec3 n=nightAt(p);if(p.y>uGeo.x+4.){float o=length(max(abs(w.xz)-vec2(28.,15.),0.));n+=(n+.05)*vec3(1.,.70,.32)*exp(-o/26.)*.8;}c=mix(c,n,smoothstep(0.,1.,uN));}' +
    'float w4=4.*uN*(1.-uN);c+=w4*vec3(.20,.07,-.02)*exp(-abs(p.y-uGeo.x)/uView.y*4.);' +
    'gl_FragColor=vec4(c,1.);}')); back.renderOrder = -10;
  // trees and rooftops that stand in front of the entrance
  var fore = add(quad(), screenMat(
    'void main(){vec2 p=at();vec4 c=vec4(0.);float an=0.,ad=0.;vec3 n=vec3(0.),d=vec3(0.);' +
    'vec2 q=(p-uNight.xy)/uNight.zw*vec2(2576.,1449.);vec2 f=(q-vec2(1700.,1290.))/vec2(580.,159.);' +
    'if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.){vec4 t=texture2D(tFront,vec2(f.x,1.-f.y));an=t.a;n=t.rgb;}' +
    'float u=uGeo.w;if(p.y>uGeo.y-16.*u&&p.y<uGeo.y+40.*u){d=dayAt(p);float l=dot(d,vec3(.3,.6,.1));float x=p.x/u;' +
      'float hgt=2.5+8.*fbm(vec2(x*.10,2.))*vn(vec2(x*.23,7.))+3.*vn(vec2(x*.9,1.));float yy=(uGeo.y-p.y)/u;' +
      'ad=smoothstep(hgt+.6,hgt-.6,yy)*smoothstep(.62,.40,l);ad=max(ad,smoothstep(1.5,-2.,yy));d*=.92;}' +
    'float a=mix(ad,an,uN);gl_FragColor=vec4(mix(d*ad,n*an,uN)/max(a,.001),a);}', { transparent: true })); fore.renderOrder = 9;

  /* ---------- plain solid things ---------- */
  var solid = mat('void main(){vec3 n=normalize(vNn),v=normalize(vW-cameraPosition);float px=max(fwidth(vW.y),.001);' +
    'float t=abs(n.z)>.5?vW.x:vW.z;float jy=abs(mod(vW.y-14.,7.2)-3.6);float jn=(1.-smoothstep(.05,.05+px,3.6-jy))*clamp(.14/px,0.,1.);' +
    'float gr=(vn(vec2(t*.55,vW.y*.045))-.5)*.12+(h1(vec2(floor(t/2.),floor((vW.y-14.)/7.2)))-.5)*.05;' +
    'vec3 k=vC*(1.+gr)*(1.-jn*.35);vec3 c=lit(k,n,1.);vec3 r=reflect(v,n);float fr=.10+.5*pow(1.-max(dot(-v,n),0.),4.);c=mix(c,env(r)*mix(vC*1.1,vec3(1.),.4),fr*step(.6,vC.r));' +
    'float up=.25+exp(-vW.y/30.)*.95+smoothstep(' + f(ROOF - 4) + ',' + f(ROOF + 30) + ',vW.y)*.30;' +
    'c+=uN*vC*vec3(1.,.74,.40)*up;' +
    'c+=vC*vec3(1.,.8,.4)*uSelA*exp(-abs(vW.y-(' + f(BASE) + '+(uSel+.5)*' + f(FH) + '))/2.6)*.8;' +
    'gl_FragColor=vec4(fog(c),1.);}', { side: THREE.DoubleSide });

  /* ---------- the tower ---------- */
  var CH = [.78, .70, .58], BR = [.21, .20, .21];
  // Glass with real rooms behind it: the room is worked out from the direction you look in
  var glass = mat(
    'uniform float uAv[' + N + '],uShow;void main(){vec3 n=normalize(vNn),v=normalize(vW-cameraPosition);vec3 t=abs(n.z)>.5?vec3(sign(n.z),0.,0.):vec3(0.,0.,-sign(n.x));' +
    'float u=dot(vW,t)+140.,y=(vW.y-' + f(BASE) + ')/' + f(FH) + ',fl=floor(y),fy=fract(y),px=max(fwidth(u),.0001),py=max(fwidth(vW.y),.0001);' +
    'vec2 pn=vec2(floor(u/1.5557),fl);vec3 wob=vec3(h1(pn+1.)-.5,h1(pn+5.)-.5,h1(pn+11.)-.5);vec3 gn=normalize(n+wob*vec3(.034,.046,.034)+t*(fract(u/1.5557)-.5)*.012);' +
    'float RW=4.667,rm=floor(u/RW);vec3 b=vec3(RW,' + f(FH) + ',6.5),p=vec3(mod(u,RW),fy*' + f(FH) + ',0.);' +
    'vec3 d=vec3(dot(v,t),v.y,-dot(v,n));d+=vec3(1e-4)*(step(0.,d)*2.-1.);vec3 k=(step(0.,d)*b-p)/d;float m=min(k.x,min(k.y,k.z));vec3 q=p+d*m;' +
    'float face=abs(n.z)>.5?sign(n.z):3.*sign(n.x);float id=h1(vec2(rm+face*31.,fl*1.7+3.)),grp=h1(vec2(floor(rm/2.)+face*17.,fl+50.));' +
    'vec3 wall=mix(vec3(.62,.47,.32),vec3(.80,.70,.56),h1(vec2(rm,fl+9.)));vec3 c;' +
    'if(m==k.z){c=wall;vec2 a=abs(q.xy-vec2(RW*.5,1.9))-vec2(.9,.5);if(max(a.x,a.y)<0.)c=mix(vec3(.16,.2,.3),vec3(.75,.35,.15),id);if(q.y<.9&&id>.4)c*=.45;}' +
    'else if(m==k.y)c=d.y>0.?vec3(1.,.93,.8):vec3(.34,.2,.12);else c=wall*.86;' +
    'float li=.62+.7*exp(-length(q-vec3(RW*.5,3.4,3.))*.42);' +
    'float on=step(.72,grp)*step(.30,id)+step(.90,id);on=min(on,1.);float kel=h1(vec2(rm+face*7.,fl+81.)),bri=.38+1.05*pow(h1(vec2(rm+face*3.,fl+91.)),1.6);float sheer=step(.58,h1(pn+41.));float sel=uSelA*(1.-step(.5,abs(fl-uSel)));' +
    'float night=on*mix(1.,.16,uSelA*(1.-sel));night=max(night,sel);' +
    // far away: photographed rooms. Close up: rooms with depth
    'float fw=clamp((fy-.30)/.68,.02,.98);float U0=abs(n.z)>.5?(dot(vW,t)+28.)/56.:(dot(vW,t)+15.)/56.+.2;' +
    'vec3 ph=texture2D(tRooms,vec2(clamp(U0,0.,1.),(fl+fw)*44./2048.)).rgb;' +
    'vec3 deep=(c*.8+.16)*li*vec3(1.30,.98,.52)*1.5;vec3 room=mix(deep,ph*1.12,.55*smoothstep(.035,.09,px));vec3 lamp=mix(vec3(1.,.70,.38),vec3(1.,.90,.76),kel*kel);room=mix(room*lamp*1.18,lamp*(.42+.34*fy),sheer*.62);room*=mix(bri,1.,sel);' +
    'vec3 dim=c*vec3(.13,.15,.18)*(1.-.62*uN)*(.55+.6*h1(vec2(rm,fl+70.)));' +
    'float blind=step(.80,h1(vec2(floor(u/1.5557)*3.,fl+21.)))*step(h1(vec2(rm,fl+33.)),fy);dim=mix(dim,vec3(.34,.33,.31)*(1.-.88*uN),blind*.55);' +
    'vec3 inn=mix(dim,room,night*max(uN,sel*.95));inn+=sel*(vec3(.13,.05,0.)+(1.-uN)*vec3(.22,.13,.02));' +
    // reflection of the sky and the city
    'vec3 r=reflect(v,gn);vec3 rf=env(r);float nd=max(dot(-v,n),0.);' +
    'float fr=mix(.62,.50,uN)+.38*pow(1.-nd,3.);fr*=(1.-sel*.80)*(1.-uN*on*.65)*(.86+.28*h1(pn+17.));' +
    'vec3 o=inn*(1.-fr)+rf*fr*mix(vec3(.78,.88,.96),vec3(.72,.82,1.),uN);' +
    'float ao=smoothstep(.0,.14,1.-fy);o*=mix(.62,1.,ao);float bay=abs(n.z)>.5?step(abs(abs(vW.x)-19.6),4.9):step(abs(vW.z),5.1);o*=1.-bay*.50*smoothstep(.25,.95,fy)*(1.-.75*max(on*uN,sel));' +
    // frames between the panes
    'float a=abs(mod(u,1.5557)-.7778);float mu=(1.-smoothstep(.055,.055+px,.7778-a))*clamp(.11/px,0.,1.);' +
    'float sp=1.-smoothstep(1.06,1.06+py,fy*' + f(FH) + ');' +
    'vec3 fc=lit(vec3(.17,.17,.19),n,1.)*.9+rf*.10+sel*vec3(.30,.18,.05);o=mix(o,fc,max(mu*.85,sp*.93));' +
    // available floors green and bright, sold floors dark red. The chosen floor keeps its gold light
    'float av=uAv[int(clamp(fl,0.,' + f(N - 1) + '))];vec3 tag=mix(vec3(.46,.13,.09),vec3(.13,.80,.50),av)*(.82+.18*h1(pn+3.));' +
    'o=mix(o,tag+o*.18,uShow*(1.-sel)*.86*(1.-.72*max(sp,mu*.5)));' +
    'gl_FragColor=vec4(fog(o),1.);}');
  add(tint(new THREE.BoxGeometry(W, N * FH, DP), 0, 0, 0), glass, 0, BASE + N * FH / 2, 0);

  var box = function () { return new THREE.BoxGeometry(1, 1, 1); }, parts = [];
  function part(x, y, z, sx, sy, sz, c) { parts.push({ x: x, y: y, z: z, sx: sx, sy: sy, sz: sz, c: c }); }
  for (var i = 0; i <= N; i++) part(0, BASE + i * FH, 0, W + 1.1, .42, DP + 1.1, BR);
  [-14, 0, 14].forEach(function (x) { [-1, 1].forEach(function (s) { part(x, BASE + N * FH / 2, s * (DP / 2 + .3), .55, N * FH, .9, BR); }); });
  [-1, 1].forEach(function (s) { part(s * (W / 2 + .3), BASE + N * FH / 2, 0, .9, N * FH, .55, BR); });
  // lobby: columns, canopy and steps
  part(0, BASE - .6, 0, W + 1.4, 1.6, DP + 1.4, CH);
  for (i = -2; i <= 2; i++) [-1, 1].forEach(function (s) { part(i * 10, BASE / 2, s * (DP / 2 - 1), 1.3, BASE, 1.3, CH); });
  part(0, 6.2, DP / 2 + 5, 22, .5, 11, CH); part(-9.5, 3, DP / 2 + 9.5, .5, 6, .5, CH); part(9.5, 3, DP / 2 + 9.5, .5, 6, .5, CH);
  part(0, .3, 0, W + 8, .6, DP + 12, [.72, .68, .61]);
  // crown: roof beams following the slope, and the plant room behind the glass
  for (i = 0; i <= 7; i++) { var bx = -24.5 + i * 7, by = HI + (LO - HI) * (bx + 29.5) / 59 - 1.6; part(bx, by, 0, .8, 1.1, DP - 4, CH); part(bx, (by + ROOF) / 2, -DP / 2 + 1.6, .45, by - ROOF, .45, CH); }
  part(4, ROOF + 4, 0, 34, 8, 16, [.36, .36, .4]);
  // balconies: they give the front its depth and its shadows
  var rails = [];
  for (i = 0; i < N; i++) {
    var y0 = BASE + i * FH, warm = function () { var w = rnd(); return w > .66 ? [1.5, 1.08, .62] : w > .35 ? [.78, .66, .52] : [.50, .47, .45]; };
    [-1, 1].forEach(function (s) {
      [-19.6, 19.6].forEach(function (x) {
        part(x, y0 + .02, s * (DP / 2 + 1.25), 9.7, .30, 2.5, warm()); part(x, y0 + 1.22, s * (DP / 2 + 2.44), 9.7, .09, .10, [.62, .60, .58]);
        rails.push({ x: x, y: y0 + .70, z: s * (DP / 2 + 2.44), sx: 9.7, sy: 1.0, sz: .04, c: [0, 0, 0] });
        part(x + 4.85 * (x < 0 ? 1 : -1), y0 + 1.8, s * (DP / 2 + 1.0), .16, FH, 2.0, [.30, .29, .29]);
      });
      part(s * (W / 2 + 1.15), y0 + .02, 0, 2.3, .30, 10.2, warm()); part(s * (W / 2 + 2.26), y0 + 1.22, 0, .10, .09, 10.2, [.62, .60, .58]);
      rails.push({ x: s * (W / 2 + 2.26), y: y0 + .70, z: 0, sx: .04, sy: 1.0, sz: 10.2, c: [0, 0, 0] });
    });
  }
  many(box(), solid, parts);
  many(box(), mat('void main(){vec3 n=normalize(vNn),v=normalize(vW-cameraPosition);vec3 r=env(reflect(v,n));float f=.20+.6*pow(1.-max(abs(dot(v,n)),0.),3.);' +
    'gl_FragColor=vec4(fog(r*1.15+vec3(.02,.025,.03)),f);}', { transparent: true, depthWrite: false }), rails).renderOrder = 3;
  // The champagne frame that wraps the front and the back, with the sloped top
  var sh = new THREE.Shape(); [[-29.5, 0], [-25.5, 0], [-25.5, HI - 4.6], [25.5, LO - 2.6], [25.5, 0], [29.5, 0], [29.5, LO], [-29.5, HI]]
    .forEach(function (p, i) { sh[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
  [DP / 2 - 3.2, -DP / 2 - 1].forEach(function (z) { add(tint(new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: false }), CH[0], CH[1], CH[2]), solid, 0, 0, z); });
  // slim roof edges joining the two frames
  [[-29.1, HI], [29.1, LO]].forEach(function (e) { add(tint(new THREE.BoxGeometry(.8, 2, DP), CH[0], CH[1], CH[2]), solid, e[0], e[1] - 1.4, 0); });

  // lobby glass
  add(tint(new THREE.BoxGeometry(W - 7, BASE, DP - 5), 0, 0, 0), mat(
    'void main(){vec3 n=normalize(vNn),v=normalize(vW-cameraPosition);float u=abs(n.z)>.5?vW.x:vW.z;float px=max(fwidth(u),.001);' +
    'float a=abs(mod(u,3.)-1.5);float mu=1.-smoothstep(.07,.07+px,1.5-a);mu=max(mu,1.-smoothstep(.1,.1+px,abs(vW.y-6.2)));' +
    'float g=.66+.40*vn(vec2(u*.35,vW.y*.12))+.2*exp(-abs(vW.y-12.)*.5);vec3 in1=vec3(1.,.80,.47)*g;' +
    'vec3 r=reflect(v,n);vec3 day=mix(vec3(.66,.55,.40)*g,env(r),.34+.5*pow(1.-max(dot(-v,n),0.),4.));' +
    'vec3 c=mix(day,in1,uN);c=mix(c,vec3(.24,.2,.16),mu*.8);gl_FragColor=vec4(fog(c),1.);}'), 0, BASE / 2, 0);
  // crown glass: see-through, lit from inside at night
  var cg = new THREE.Shape(); [[-26, 0], [26, 0], [26, LO - ROOF - 2], [-26, HI - ROOF - 4]].forEach(function (p, i) { cg[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
  var crownMat = mat('void main(){vec3 n=normalize(vNn),v=normalize(vW-cameraPosition);if(dot(n,v)>0.)n=-n;vec3 r=reflect(v,n);float px=max(fwidth(vW.x+vW.z),.001);' +
    'float a=abs(mod(vW.x+vW.z,4.)-2.);float mu=1.-smoothstep(.1,.1+px,2.-a);float h=(vW.y-' + f(ROOF) + ')/34.;' +
    'float fr=.26+.6*pow(1.-max(dot(-v,n),0.),3.);vec3 c=env(r);vec3 w=vec3(1.,.72,.36)*(1.-h*.75);' +
    'c=mix(c,w,uN*.72);gl_FragColor=vec4(mix(c,vec3(.55,.48,.38)*mix(1.,.55,uN),mu*.7),max(mix(fr,.40-h*.22,uN),mu*.7));}',
    { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  [DP / 2 - .8, -DP / 2 + .8].forEach(function (z) { add(tint(new THREE.ShapeGeometry(cg), 0, 0, 0), crownMat, 0, ROOF, z).renderOrder = 4; });
  [[-28.6, HI], [28.6, LO]].forEach(function (e) { var g = new THREE.PlaneGeometry(DP - 6, e[1] - ROOF - 2); g.rotateY(Math.PI / 2); add(tint(g, 0, 0, 0), crownMat, e[0], (e[1] + ROOF) / 2 - 1, 0).renderOrder = 4; });

  // warm light strips on the inside edges of the frame, as in the night picture
  var led = mat('void main(){float h=clamp(vW.y/' + f(HI) + ',0.,1.);vec3 c=mix(lit(vec3(.62,.56,.46),normalize(vNn),1.),vec3(1.,.80,.50)*(.80-.12*uSelA)*(.82+.18*sin(vW.y*.33)),uN);gl_FragColor=vec4(c,1.);}');
  var halo = mat('void main(){float d=abs(vL.x);float a=exp(-d*.75)*uN*(.20-.07*uSelA);a*=smoothstep(0.,10.,vW.y);gl_FragColor=vec4(vec3(1.,.66,.26)*a,1.);}',
    { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  function strip(x0, y0, x1, y1, z) {
    var l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2, m = add(tint(new THREE.BoxGeometry(.2, l, .2), 0, 0, 0), led, (x0 + x1) / 2, (y0 + y1) / 2, z);
    m.rotation.z = a; var g = add(tint(new THREE.PlaneGeometry(9, l), 0, 0, 0), halo, (x0 + x1) / 2, (y0 + y1) / 2, z + Math.sign(z) * .5); g.rotation.z = a; g.renderOrder = 5;
  }
  [DP / 2 + 1.1, -DP / 2 - 1.1].forEach(function (z) {
    strip(-25.4, 4, -25.4, HI - 5, z); strip(25.4, 4, 25.4, LO - 3, z); strip(-25.4, HI - 5, 25.4, LO - 3, z);
  });

  // soft glow around the chosen floor
  var gc = document.createElement('canvas'); gc.width = gc.height = 128; var g2 = gc.getContext('2d'), gr = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,200,95,1)'); gr.addColorStop(.35, 'rgba(255,180,70,.38)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 128, 128);
  var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), blending: THREE.AdditiveBlending, depthTest: false, transparent: true, opacity: 0 }));
  glow.scale.set(112, 26, 1); glow.renderOrder = 8; scene.add(glow);

  /* ---------- camera ---------- */
  var HOME = -.40, MAXAZ = .78, az = HOME, vaz = 0, wantAz = null, touched = false;
  var fit = { w: 1, h: 1, cx: .5, top: 70, bottom: 1 }, fly = 0, flyTo = 0, flyN = 0, sel = -1, night = o.night ? 1 : 0;
  var last = 0, running = false, dirty = true, dead = false, clock = 0, idle = 0;
  var ease = function (t) { return t * t * (3 - 2 * t); }, TAN = Math.tan(15 * D), cen = new THREE.Vector3(), tmp = new THREE.Vector3();
  function floorY(i) { return BASE + (i + .58) * FH; }
  function place() {
    var k = ease(fly), n = ease(U.uN.value), ppm = (fit.bottom - fit.top) / HI, dist = fit.h / (2 * TAN * ppm);
    // where the horizon of each photo falls, and so how high the camera is
    var hN = fit.ny + fit.ns * 1012, hD = fit.dy + fit.dh * .19, hz = hD + (hN - hD) * n, eye = (fit.bottom - hz) / ppm;
    var A = az, cx = fit.cx * fit.w, by = fit.bottom, d = dist, e = eye;
    if (k > 0) {
      A = az + (0 - az) * k; e = eye + (floorY(flyN) - eye) * k; d = Math.exp(Math.log(dist) + (Math.log(DP / 2 + 13) - Math.log(dist)) * k);
      cx += (fit.w / 2 - cx) * k; hz += (fit.h / 2 - hz) * k;
    }
    cam.position.set(Math.sin(A) * d, e, Math.cos(A) * d); cen.set(0, e, 0); cam.lookAt(cen);
    cam.aspect = fit.w / fit.h; cam.setViewOffset(fit.w, fit.h, fit.w / 2 - cx, fit.h / 2 - hz, fit.w, fit.h); cam.updateMatrixWorld();
    U.uEye.value = eye; U.uDist.value = dist; U.uAz.value = A; U.uZoom.value = 1 + k * 1.6;
    U.uView.value.set(fit.w, fit.h, ratio, az * fit.w * .045);
    U.uGeo.value.set(hD + (hN - hD) * n, by, fit.cx * fit.w, ppm);
    U.uNight.value.set(fit.nx, fit.ny + (hD - hN) * (1 - n), 2576 * fit.ns, 1449 * fit.ns);
    U.uDay.value.set(fit.dx, fit.dy + (hN - hD) * n, fit.dw, fit.dh);
    // the Centaurus, set further back in the same day photo: smaller and closer to the horizon by the same amount
    var cs = .2, cw = .6192 * fit.dw * cs; U.uCent.value.set(fit.nx + 1277 * fit.ns - .448 * cw, U.uGeo.value.x + cs * .2623 * fit.dh, cw, .4154 * fit.dh * cs);
    fore.visible = k < .02;
  }
  function screen2(x, y, z) { tmp.set(x, y, z).project(cam); return { x: (tmp.x + 1) / 2 * fit.w, y: (1 - tmp.y) / 2 * fit.h }; }
  function edge(y) {                                        // leftmost corner of the tower at one height
    var b = null; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (c) { var p = screen2(c[0] * 29.5, y, c[1] * 16); if (!b || p.x < b.x) b = p; }); return b;
  }
  var ray = new THREE.Raycaster(), bb = new THREE.Box3(new THREE.Vector3(-29.5, 0, -16), new THREE.Vector3(29.5, HI, 16)), v2 = new THREE.Vector2();
  function pick(x, y) {                                     // floor under a point of the hero, or null
    v2.set(x / fit.w * 2 - 1, 1 - y / fit.h * 2); ray.setFromCamera(v2, cam);
    var p = ray.ray.intersectBox(bb, tmp); if (!p || p.y < BASE - 3) return null;
    return Math.max(0, Math.min(N - 1, Math.floor((p.y - BASE) / FH)));
  }

  /* ---------- frames ---------- */
  var ratio = Math.min(window.devicePixelRatio || 1, phone ? 1.75 : 2), fc = 0, ft = 0, moved = true;
  function resize() { renderer.setPixelRatio(ratio); renderer.setSize(fit.w, fit.h, false); dirty = true; }
  function near(a, b, dt, s) { return Math.abs(b - a) < .002 ? b : a + (b - a) * (1 - Math.exp(-dt * s)); }
  function draw() { place(); renderer.render(scene, cam); if (o.onFrame && moved) o.onFrame(); moved = false; dirty = false; }
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    var raw = now - last, dt = Math.min(.05, raw / 1000); last = now;
    if (!o.calm) { clock += dt; U.uT.value = clock; }
    var n0 = U.uN.value;
    if (n0 !== night) { var st = dt / 1.7; U.uN.value = o.calm ? night : night > n0 ? Math.min(night, n0 + st) : Math.max(night, n0 - st); dirty = true; }
    var a0 = U.uSelA.value, want = sel >= 0 ? 1 : 0;
    if (a0 !== want) { U.uSelA.value = o.calm ? want : near(a0, want, dt, sel >= 0 ? 14 : 5); dirty = true; }
    var s0 = U.uShow.value; if (s0 !== show) { U.uShow.value = o.calm ? show : near(s0, show, dt, 6); dirty = true; }
    glow.material.opacity = U.uSelA.value * (.2 + .32 * U.uN.value) * (1 - fly);
    if (fly !== flyTo) { fly = o.calm ? flyTo : flyTo > fly ? Math.min(1, fly + dt / .95) : Math.max(0, fly - dt / 1); dirty = moved = true; }
    if (!drag && !fly) {
      if (wantAz != null) { az = o.calm ? wantAz : near(az, wantAz, dt, 5); if (az === wantAz) wantAz = null; dirty = moved = true; }
      else if (Math.abs(vaz) > .004) { az += vaz * dt; vaz *= Math.exp(-dt * 3.2); dirty = moved = true; }
      else if (!touched && !o.calm && sel < 0) { idle += dt; az = HOME + Math.sin(idle * .16) * .16; moved = true; }
    }
    if (az > MAXAZ || az < -MAXAZ) { az = Math.max(-MAXAZ, Math.min(MAXAZ, az)); vaz = 0; }
    if (o.calm && !dirty) return;
    draw();
    // slow devices: draw fewer pixels first, then hand back to the photo
    if (document.hidden || o.force) return;
    if (++fc > 15) ft += raw;
    if (fc === 60) {
      var avg = ft / 45; fc = ft = 0;
      if (avg > 27 && ratio > .8) { ratio = Math.max(.75, ratio * .75); resize(); }
      else if (avg > 75) { api.stop(); dead = true; o.onFail(); }
    }
  }

  /* ---------- loading the pictures ---------- */
  function picture(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error('picture')); }; i.src = src; }); }
  function texture(i, mip) {
    var max = Math.min(renderer.capabilities.maxTextureSize, phone ? 2048 : 4096), s = Math.min(1, max / Math.max(i.width, i.height)), c = i;
    if (s < 1) { c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); }
    var t = new THREE.Texture(c); t.generateMipmaps = !!mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; if (mip) t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  function photo(name, tex, soft, file) {
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = file; s.onload = ok; s.onerror = no; document.head.appendChild(s); })
      .then(function () { return picture(window.SCENE[name]); }).then(function (i) {
        U[tex].value = texture(i); var c = document.createElement('canvas'); c.width = 160; c.height = Math.round(160 * i.height / i.width);
        var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); U[soft].value = texture(c);
      });
  }

  /* ---------- turning the tower ---------- */
  var drag = null;
  var api = {
    layout: function (l) { fit = l; resize(); moved = true; place(); },
    ready: function () {
      return photo('night', 'tNight', 'eNight', 'js/scene-night.js').then(function () {
        return Promise.all([picture(window.SCENE.rooms).then(function (i) { U.tRooms.value = texture(i, true); }), picture(window.SCENE.front).then(function (i) { U.tFront.value = texture(i); })]);
      }).then(function () { window.SCENE = null; place(); return renderer.compileAsync(scene, cam); }).then(function () { draw(); }); },
    run: function () { if (dead || running) return; running = true; last = performance.now(); fc = ft = 0; requestAnimationFrame(frame); },
    stop: function () { running = false; },
    select: function (i) { if (i == null) sel = -1; else { sel = i; U.uSel.value = i; glow.position.set(0, floorY(i), 0); } dirty = true; },
    pick: pick, edge: function (i) { return edge(floorY(i)); }, left: function () { return Math.min(edge(0).x, edge(HI).x); },
    dragStart: function (x, y) { drag = { x: x, y: y, t: performance.now(), far: 0 }; vaz = 0; wantAz = null; },
    dragMove: function (x, y) {
      if (!drag) return false;
      var dx = x - drag.x, dy = y - drag.y, now = performance.now(), dt = Math.max(8, now - drag.t) / 1000;
      if (drag.far < 7) { drag.far = Math.max(drag.far, Math.hypot(dx, dy)); if (drag.far < 7) return false; drag.x = x; drag.y = y; return true; }
      touched = true; var q = -dx * 2.4 / Math.max(700, fit.w); az += q; vaz = vaz * .6 + q / dt * .4;
      drag.x = x; drag.y = y; drag.t = now; dirty = moved = true; return true;
    },
    dragEnd: function () { var d = drag; drag = null; if (d && performance.now() - d.t > 90 || o.calm) vaz = 0; return !!d && d.far >= 7; },
    turn: function (d) { touched = true; vaz = 0; wantAz = Math.max(-MAXAZ, Math.min(MAXAZ, (wantAz == null ? az : wantAz) + d * .5)); },
    fly: function (i) { flyN = i; touched = true; vaz = 0; wantAz = null; flyTo = 1; },
    unfly: function () { flyTo = 0; },
    avail: function (on) { show = on ? 1 : 0; dirty = true; },
    night: function (on) { night = on ? 1 : 0; dirty = true; },
    info: function () { return { az: az, fly: fly, night: U.uN.value, sel: sel, ratio: ratio, running: running, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }
  };
  o.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (!dead) { dead = true; running = false; o.onFail(); } });
  return api;
};
