/*
 * Gods X Gods: Eternal War — cenário Night Lauren City (versão definitiva)
 *
 * Terraço de 26×26 m no topo de um prédio à noite, cidade neon em volta
 * e lua cheia. Escala em metros, luta no eixo X, câmera em +Z, piso y = 0.
 *
 * Como funciona:
 * - geometria estática mesclada por material (mesclador próprio, não
 *   depende de BufferGeometryUtils);
 * - ZERO luz pontual: a luz quente dos cordões, da porta e das vending
 *   machines é "assada" na cor dos vértices do piso e dos objetos;
 * - todos os letreiros da cidade num único atlas de textura;
 * - toda transparência usa renderOrder negativo e depthWrite desligado,
 *   desenhada antes dos efeitos dos golpes;
 * - nenhuma pessoa nem silhueta humana em lugar nenhum.
 *
 * Uso no jogo (igual ao anterior):
 *   var night = createNightLaurenCityStage(THREE);
 *   scene.add(night); night.visible = false;
 *   // ao confirmar: night.visible = true e aplicar
 *   // NIGHT_LAUREN_STAGE.background/fog/lights na cena;
 *   // por frame, se visível: night.userData.update(tSegundos).
 */
(function (global) {
  'use strict';

  // roda-gigante e torre iluminadas ao longe na cidade (false = desliga)
  var MARCOS = true;

  var NIGHT_LAUREN_STAGE = {
    id: 'night-lauren-city',
    name: 'Night Lauren City',
    music: 'assets/night-lauren-city-musica.mp3', // midnight_perimeter_siege (Pedro), loop só aqui
    groundY: 0,
    background: { top: '#030716', middle: '#0f1c4a', bottom: '#25336a' },
    fog: { color: 0x1f2d5a, near: 24, far: 180 },
    fogIntro: { near: 34, far: 290 },
    lights: {
      // luar azulado como principal, preenchimento frio e recorte
      // azul-lilás do neon (compensa a retirada das luzes pontuais)
      hemiSky: 0x869fdc, hemiGround: 0x20223c, hemiIntensity: 0.95,
      sunColor: 0xcddbff, sunIntensity: 1.9, sunPosition: [5, 8, 4],
      rimColor: 0x9a9dff, rimIntensity: 1.25
    },
    exposure: 1.05,
    cineDuration: 7.2,
    // casa da escada -> caixa d'água -> lua sobre a cidade -> luta
    // (caminho todo dentro do vão livre: x ±6, abaixo dos cordões)
    cineShots: [
      [[5.5, 3.4, 12.5], [-8.2, 3.1, -5.5]],
      [[-6, 3.0, 12], [8.2, 3.5, -5.5]],
      [[-2.4, 2.5, 9.8], [2.4, 4.7, -12]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  function createNightLaurenCityStage(THREE) {
    var root = new THREE.Group();
    root.name = 'Night Lauren City';
    root.userData.stage = NIGHT_LAUREN_STAGE;

    var ROOF_Z = 3.2; // terraço deslocado p/ o fundo compor a arena
    var PI = Math.PI, HP = Math.PI / 2;

    // ordem de desenho das transparências (sempre negativa)
    var RO = {
      sky: -10, star: -9, stratus: -8.8, haze: -8.5, moon: -8, cloud: -7,
      glow: -6, ao: -5.8, puddle: -5.5, card: -5, point: -4, dust: -3
    };

    // ---- geradores determinísticos ----
    var s = 7;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function mkRng(seed) {
      var st = seed;
      return function () { st = (st * 16807) % 2147483647; return st / 2147483647; };
    }
    var rd = mkRng(4242); // detalhes de geometria

    // ================= utilidades de textura =================
    function setSRGB(t) {
      if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    }
    function mkCanvas(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    }
    function texOf(c, linear) {
      var t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if (!linear) setSRGB(t);
      t.anisotropy = 8;
      return t;
    }
    function canvasTex(w, h, draw, linear) {
      var c = mkCanvas(w, h);
      draw(c.getContext('2d'), w, h);
      return texOf(c, linear);
    }
    function rgbOf(hex) {
      var n = parseInt(String(hex).replace('#', ''), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function hexNum(h) { return parseInt(h.replace('#', ''), 16); }
    function cl(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }
    function c01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function rgba(c, k, a) {
      k = k == null ? 1 : k;
      return 'rgba(' + cl(c[0] * k) + ',' + cl(c[1] * k) + ',' + cl(c[2] * k) + ',' + (a == null ? 1 : a) + ')';
    }
    // amostrador de ruído suave e periódico
    function noiseGrid(cx, cy, r) {
      var a = new Float32Array(cx * cy);
      for (var i = 0; i < a.length; i++) a[i] = r();
      return function (u, v) {
        var fx = u * cx, fy = v * cy, ix = Math.floor(fx), iy = Math.floor(fy);
        var tx = fx - ix, ty = fy - iy;
        tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
        ix = ((ix % cx) + cx) % cx; iy = ((iy % cy) + cy) % cy;
        var x1 = (ix + 1) % cx, y1 = (iy + 1) % cy;
        var p = a[iy * cx + ix], q = a[iy * cx + x1], e = a[y1 * cx + ix], f = a[y1 * cx + x1];
        var m = p + (q - p) * tx, n = e + (f - e) * tx;
        return m + (n - m) * ty;
      };
    }
    function smoothNoise(n, cells, r, lo, hi) {
      var f = noiseGrid(cells, cells, r), c = mkCanvas(n, n), x = c.getContext('2d');
      var id = x.createImageData(n, n), d = id.data;
      for (var py = 0; py < n; py++) for (var px = 0; px < n; px++) {
        var o = (py * n + px) * 4;
        d[o] = d[o + 1] = d[o + 2] = lo + f(px / n, py / n) * (hi - lo); d[o + 3] = 255;
      }
      x.putImageData(id, 0, 0);
      return c;
    }
    function grainCanvas(n, r) {
      var c = mkCanvas(n, n), x = c.getContext('2d'), id = x.createImageData(n, n), d = id.data;
      for (var i = 0; i < n * n; i++) {
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = r() * 255; d[i * 4 + 3] = 255;
      }
      x.putImageData(id, 0, 0);
      return c;
    }
    function layer(g, src, w, h, op, alpha) {
      g.save();
      g.globalCompositeOperation = op; g.globalAlpha = alpha;
      g.imageSmoothingEnabled = true;
      g.drawImage(src, 0, 0, w, h);
      g.restore();
    }
    function grain(g, w, h, r, alpha) {
      var p = g.createPattern(grainCanvas(128, r), 'repeat');
      g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = alpha;
      g.fillStyle = p; g.fillRect(0, 0, w, h); g.restore();
    }
    // desenha repetindo nas bordas (textura que fecha sem emenda)
    function wrap9(w, h, x, y, m, fn) {
      for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
        var X = x + dx * w, Y = y + dy * h;
        if (X > -m && X < w + m && Y > -m && Y < h + m) fn(X, Y);
      }
    }
    function softBlob(g, x, y, r, col, a) {
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba(col, 1, a));
      gr.addColorStop(0.6, rgba(col, 1, a * 0.6));
      gr.addColorStop(1, rgba(col, 1, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }

    // ================= luz assada nos vértices =================
    // [x, y, z, r, g, b, intensidade, alcance] em coordenadas do mundo
    var LAMPS = [
      [-9.2, 2.7, -2.7, 1, 0.6, 0.27, 2.5, 7],      // luminária da porta
      [-11.4, 3.2, -2.5, 1, 0.62, 0.32, 0.8, 3.2],  // janela acesa
      [-3, 1.4, -7.8, 0.12, 0.7, 1, 1.5, 4.6],      // vending ciano
      [-1.4, 1.4, -7.8, 1, 0.26, 0.52, 1.4, 4.6]    // vending rosa
    ];
    [[11.4, 11], [11.4, 7], [11.4, 3], [11.4, -1], [11.4, -5], [11.4, -9],
      [-11.4, 11], [-11.4, 7], [-11.4, 3], [-10.4, -3],
      [8, -11.4], [4, -11.4], [0, -11.4], [-4, -11.4]].forEach(function (p) {
      LAMPS.push([p[0], 4.4, p[1] + ROOF_Z, 1, 0.58, 0.24, 0.85, 7.6]);
    });
    var _bk = [1, 1, 1];
    function bakeAt(x, y, z, nx, ny, nz) {
      var r = 0, g = 0, b = 0;
      for (var i = 0; i < LAMPS.length; i++) {
        var L = LAMPS[i], dx = L[0] - x, dy = L[1] - y, dz = L[2] - z;
        var d2 = dx * dx + dy * dy + dz * dz, R2 = L[7] * L[7];
        if (d2 >= R2) continue;
        var nl = (nx * dx + ny * dy + nz * dz) / (Math.sqrt(d2) + 0.001) * 0.8 + 0.2;
        if (nl <= 0) continue;
        var f = 1 - d2 / R2, a = L[6] * f * f * nl;
        r += L[3] * a; g += L[4] * a; b += L[5] * a;
      }
      var ao = ny < 0.5 ? 0.7 + 0.3 * c01(y / 0.6) : 1; // pé dos objetos mais escuro
      _bk[0] = (1 + Math.min(2.1, r)) * ao;
      _bk[1] = (1 + Math.min(1.9, g)) * ao;
      _bk[2] = (1 + Math.min(1.9, b)) * ao;
    }

    // ================= materiais compartilhados =================
    // cor sólida = cor de vértice: todas as peças lisas saem num draw só
    var solidLam = new THREE.MeshLambertMaterial({ vertexColors: true });
    solidLam.userData.lit = true;
    var solidBas = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    var lamCache = {}, basCache = {}, shdCache = {}, texCache = {};
    function vc(mat, color) { return { __vc: mat, color: color }; }
    function lam(c) { return lamCache[c] || (lamCache[c] = vc(solidLam, c)); }
    function bas(c) { return basCache[c] || (basCache[c] = vc(solidBas, c)); }
    function shd(c) { // emissivo com sombreado falso pela normal
      if (!shdCache[c]) { shdCache[c] = vc(solidBas, c); shdCache[c].sh = true; }
      return shdCache[c];
    }
    function texLam(key, map, color, extra) {
      if (!texCache[key]) {
        var p = { map: map, vertexColors: true };
        if (extra) for (var e in extra) p[e] = extra[e];
        texCache[key] = new THREE.MeshLambertMaterial(p);
        texCache[key].userData.lit = true;
      }
      return vc(texCache[key], color);
    }
    var bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });
    function beaconM() {
      var m = new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 1 });
      m.userData.ro = RO.point;
      return m;
    }
    var beaconMat = beaconM(), cityBeaconA = beaconM(), cityBeaconB = beaconM();

    // ================= coletor de geometria =================
    var buckets = {};
    function collect(fn) {
      var sv = buckets, b = {};
      buckets = b; fn(); buckets = sv;
      return b;
    }
    var _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(),
        _v = new THREE.Vector3(), _sv = new THREE.Vector3(1, 1, 1), _vcCol = new THREE.Color();
    function push(geo, mat, x, y, z, rx, ry, rz) {
      _e.set(rx || 0, ry || 0, rz || 0);
      _q.setFromEuler(_e);
      _v.set(x, y, z);
      _m4.compose(_v, _q, _sv);
      geo.applyMatrix4(_m4);
      if (mat.__vc) {
        _vcCol.set(mat.color);
        var P = geo.attributes.position, N = geo.attributes.normal, n = P.count;
        var ca = new Float32Array(n * 3);
        var ter = mat.__vc.userData.lit && x > -15 && x < 15 && y > -0.6 && y < 9 && z > -11.5 && z < 18;
        for (var i = 0; i < n; i++) {
          var kr = 1, kg = 1, kb = 1;
          if (mat.sh) {
            kr = kg = kb = 0.58 + 0.42 * Math.max(0, N.getZ(i) * 0.8 + N.getY(i) * 0.35);
          } else if (ter) {
            bakeAt(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i));
            kr = _bk[0]; kg = _bk[1]; kb = _bk[2];
          }
          ca[i * 3] = _vcCol.r * kr; ca[i * 3 + 1] = _vcCol.g * kg; ca[i * 3 + 2] = _vcCol.b * kb;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(ca, 3));
        mat = mat.__vc;
      }
      var k = mat.uuid;
      if (!buckets[k]) buckets[k] = { mat: mat, geos: [] };
      buckets[k].geos.push(geo);
    }
    function matOf(c) { return typeof c === 'number' ? lam(c) : c; }
    function B(w, h, d, x, y, z, c, oz) {
      push(new THREE.BoxGeometry(w, h, d), matOf(c), x, y, z + (oz || 0));
    }
    function E(w, h, d, x, y, z, col, oz) {
      push(new THREE.BoxGeometry(w, h, d), bas(col), x, y, z + (oz || 0));
    }
    function C(r, h, x, y, z, c, rt, seg, oz) {
      push(new THREE.CylinderGeometry(rt == null ? r : rt, r, h, seg || 14), matOf(c), x, y, z + (oz || 0));
    }
    function CONE(r, h, x, y, z, c, seg, oz) {
      push(new THREE.ConeGeometry(r, h, seg || 16), matOf(c), x, y, z + (oz || 0));
    }
    function PL(w, h, x, y, z, mat, rx, ry, rz, oz) {
      push(new THREE.PlaneGeometry(w, h), mat, x, y, z + (oz || 0), rx, ry, rz);
    }
    function BR(w, h, d, x, y, z, c, rx, ry, rz, oz) {
      push(new THREE.BoxGeometry(w, h, d), matOf(c), x, y, z + (oz || 0), rx, ry, rz);
    }
    function CR(r, h, x, y, z, c, rx, ry, rz, seg, oz) {
      push(new THREE.CylinderGeometry(r, r, h, seg || 10), matOf(c), x, y, z + (oz || 0), rx, ry, rz);
    }
    // tubo entre dois pontos do mundo
    var _up = new THREE.Vector3(0, 1, 0), _dir = new THREE.Vector3(),
        _q2 = new THREE.Quaternion(), _m2 = new THREE.Matrix4();
    function SEG(a, b, r, c, n) {
      _dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      var L = _dir.length() || 0.001;
      _dir.divideScalar(L);
      _q2.setFromUnitVectors(_up, _dir);
      _m2.makeRotationFromQuaternion(_q2);
      var g = new THREE.CylinderGeometry(r, r, L, n || 5, 1, true);
      g.applyMatrix4(_m2);
      push(g, matOf(c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    }
    // caixa texturizada com UV em metros e subdivisão p/ a luz assada
    function BT(w, h, d, x, y, z, mat, oz, tile) {
      function sg(v) { return Math.max(1, Math.min(18, Math.ceil(v / 1.4))); }
      var g = new THREE.BoxGeometry(w, h, d, sg(w), sg(h), sg(d));
      var u = g.attributes.uv, n = g.attributes.normal, T = tile || 2;
      for (var i = 0; i < u.count; i++) {
        var ax = Math.abs(n.getX(i)) > 0.5, ay = Math.abs(n.getY(i)) > 0.5;
        u.setXY(i, u.getX(i) * (ax ? d : w) / T, u.getY(i) * (ay ? d : h) / T);
      }
      push(g, mat, x, y, z + (oz || 0));
    }
    function uvRect(g, u0, v0, u1, v1) {
      var u = g.attributes.uv;
      for (var i = 0; i < u.count; i++) u.setXY(i, u0 + u.getX(i) * (u1 - u0), v0 + u.getY(i) * (v1 - v0));
      return g;
    }
    function cellPlane(w, h, c, S) { // recorte [x,y,w,h] em pixels de um atlas S×S
      return uvRect(new THREE.PlaneGeometry(w, h),
        (c[0] + 1.5) / S, 1 - (c[1] + c[3] - 1.5) / S, (c[0] + c[2] - 1.5) / S, 1 - (c[1] + 1.5) / S);
    }
    function mergeGeos(geos, wantN) {
      var nv = 0, ni = 0, hasC = true;
      geos.forEach(function (g) {
        var n = g.attributes.position.count;
        nv += n; ni += g.index ? g.index.count : n;
        if (!g.attributes.color) hasC = false;
      });
      var P = new Float32Array(nv * 3), N = wantN ? new Float32Array(nv * 3) : null;
      var U = new Float32Array(nv * 2), K = hasC ? new Float32Array(nv * 3) : null;
      var I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), vo = 0, io = 0;
      geos.forEach(function (g) {
        var a = g.attributes, n = a.position.count, i;
        P.set(a.position.array, vo * 3);
        if (N) N.set(a.normal.array, vo * 3);
        U.set(a.uv.array, vo * 2);
        if (K) K.set(a.color.array, vo * 3);
        if (g.index) for (i = 0; i < g.index.count; i++) I[io++] = g.index.getX(i) + vo;
        else for (i = 0; i < n; i++) I[io++] = i + vo;
        vo += n;
      });
      var out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(P, 3));
      if (N) out.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      out.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      if (K) out.setAttribute('color', new THREE.BufferAttribute(K, 3));
      out.setIndex(new THREE.BufferAttribute(I, 1));
      return out;
    }
    function flushBuckets(bk, parent, ro) {
      Object.keys(bk).forEach(function (k) {
        var mat = bk[k].mat;
        var m = new THREE.Mesh(mergeGeos(bk[k].geos, !mat.isMeshBasicMaterial), mat);
        m.castShadow = false; m.receiveShadow = false;
        m.frustumCulled = false;
        m.renderOrder = ro != null ? ro : (mat.userData.ro || 0);
        parent.add(m);
      });
    }
    var wirePts = []; // rede elétrica da cidade num LineSegments só
    function wire(a, b) { wirePts.push(a[0], a[1], a[2], b[0], b[1], b[2]); }

    // ================= brilhos aditivos =================
    var dotT = canvasTex(64, 64, function (g, w, h) {
      var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.18, 'rgba(255,255,255,0.72)');
      gr.addColorStop(0.45, 'rgba(255,255,255,0.2)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    function mkGlow() {
      var m = new THREE.MeshBasicMaterial({
        map: dotT, vertexColors: true, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide
      });
      m.userData.ro = RO.glow;
      return m;
    }
    var glowMat = mkGlow(), flickGlow = mkGlow();
    function glowQuad(x, y, z, w, h, hex, k, ry, mat) {
      var g = new THREE.PlaneGeometry(w, h);
      g.setAttribute('color', new THREE.Float32BufferAttribute(colArr(hex, 4, k), 3));
      push(g, mat || glowMat, x, y, z, 0, ry, 0);
    }
    function glowPtsMat(size, op) {
      return new THREE.PointsMaterial({
        size: size, map: dotT, vertexColors: true, transparent: true, opacity: op,
        depthWrite: false, blending: THREE.AdditiveBlending, fog: false, sizeAttenuation: true
      });
    }
    function pointsOf(pos, col, mat, ro) {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      var p = new THREE.Points(g, mat);
      p.frustumCulled = false;
      p.renderOrder = ro == null ? RO.point : ro;
      root.add(p);
      return p;
    }
    function colArr(hex, n, k) {
      var c = new THREE.Color(hex), a = [];
      for (var i = 0; i < n; i++) a.push(c.r * k, c.g * k, c.b * k);
      return a;
    }
    // "cards" de luz no piso e na parede
    function cardMaterial(map) {
      var m = new THREE.MeshBasicMaterial({
        map: map, vertexColors: true, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, fog: false,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      });
      m.userData.ro = RO.card;
      return m;
    }
    var cardR = cardMaterial(canvasTex(128, 128, function (g, w, h) {
      var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,255,255,0.85)');
      gr.addColorStop(0.35, 'rgba(255,255,255,0.4)');
      gr.addColorStop(0.7, 'rgba(255,255,255,0.1)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }));
    var cardS = cardMaterial(canvasTex(64, 256, function (g, w, h) { // reflexo alongado
      g.save(); g.translate(w / 2, 0); g.scale(1, 8);
      var gr = g.createRadialGradient(0, 0, 0, 0, 0, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,0.75)');
      gr.addColorStop(0.5, 'rgba(255,255,255,0.22)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(-w / 2, 0, w, h); g.restore();
    }));
    function floorCard(w, d, x, z, hex, kind) {
      PL(w, d, x, 0.018, z, vc(kind === 's' ? cardS : cardR, hex), -HP, 0, 0, ROOF_Z);
    }
    function wallCard(w, h, x, y, z, hex) {
      PL(w, h, x, y, z, vc(cardR, hex), 0, 0, 0, ROOF_Z);
    }
    // sombra de contato: assenta cada objeto no piso (1 draw call)
    var aoMat = new THREE.MeshBasicMaterial({
      map: canvasTex(64, 64, function (g) {
        var id = g.createImageData(64, 64), d = id.data;
        function e(v) { var f = c01(Math.min(v, 1 - v) / 0.3); return f * f * (3 - 2 * f); }
        for (var y = 0; y < 64; y++) for (var x = 0; x < 64; x++) {
          var o = (y * 64 + x) * 4;
          d[o] = d[o + 1] = d[o + 2] = 255;
          d[o + 3] = 255 * e((x + 0.5) / 64) * e((y + 0.5) / 64);
        }
        g.putImageData(id, 0, 0);
      }),
      color: 0x02040c, transparent: true, opacity: 0.68, depthWrite: false, fog: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    });
    aoMat.userData.ro = RO.ao;
    function floorAO(w, d, x, z, m) {
      m = m == null ? 0.8 : m;
      PL(w + m, d + m, x, 0.011, z, aoMat, -HP, 0, 0, ROOF_Z);
    }

    // ================= céu =================
    var MOON_POS = new THREE.Vector3(64.8, 48, -285.6), MOON_R = 30;
    var MOON_AZ = Math.atan2(64.8, 285.6);
    var SKY_C = new THREE.Vector3(0, 10, -20);
    function sphereUV(dir, w, h) {
      var ph = Math.atan2(dir.z, -dir.x); if (ph < 0) ph += 2 * PI;
      return [ph / (2 * PI) * w, Math.acos(Math.max(-1, Math.min(1, dir.y))) / PI * h];
    }
    var skyT = canvasTex(1024, 512, function (g, w, h) {
      var r = mkRng(11), i;
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#010309'); gr.addColorStop(0.16, '#020718');
      gr.addColorStop(0.3, '#050e2e'); gr.addColorStop(0.4, '#0a1842');
      gr.addColorStop(0.47, '#122455'); gr.addColorStop(0.51, '#1d2f66');
      gr.addColorStop(0.58, '#142252'); gr.addColorStop(1, '#0c1534');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      // poluição luminosa no horizonte
      var hz = g.createLinearGradient(0, h * 0.35, 0, h * 0.53);
      hz.addColorStop(0, 'rgba(60,80,150,0)');
      hz.addColorStop(0.7, 'rgba(78,92,165,0.16)');
      hz.addColorStop(1, 'rgba(135,105,160,0.24)');
      g.fillStyle = hz; g.fillRect(0, h * 0.35, w, h * 0.21);
      var tints = [[255, 120, 190], [255, 180, 110], [90, 200, 255], [170, 120, 255]];
      for (i = 0; i < 26; i++) {
        var x = r() * w, rr = 40 + r() * 110, tn = tints[(r() * 4) | 0], ta = 0.03 + r() * 0.04;
        wrap9(w, h, x, h * 0.5, rr * 2.2, function (X, Y) {
          g.save(); g.translate(X, Y); g.scale(2.2, 0.5);
          softBlob(g, 0, 0, rr, tn, ta);
          g.restore();
        });
      }
      // via láctea apagada pela cidade
      for (i = 0; i < 70; i++) {
        var t = i / 70;
        softBlob(g, t * w, h * (0.08 + 0.2 * t + (r() - 0.5) * 0.05), 26 + r() * 50, [120, 140, 210], 0.022 + r() * 0.022);
      }
      // halo do luar pintado no céu
      var mu = sphereUV(MOON_POS.clone().sub(SKY_C).normalize(), w, h);
      var hg = g.createRadialGradient(mu[0], mu[1], 0, mu[0], mu[1], h * 0.28);
      hg.addColorStop(0, 'rgba(150,175,235,0.24)');
      hg.addColorStop(0.25, 'rgba(110,140,215,0.12)');
      hg.addColorStop(0.6, 'rgba(70,100,190,0.04)');
      hg.addColorStop(1, 'rgba(90,115,200,0)');
      g.fillStyle = hg; g.fillRect(0, 0, w, h);
      grain(g, w, h, r, 0.035); // tira o banding do degradê
    });
    var sky = new THREE.Mesh(new THREE.SphereGeometry(320, 36, 20),
      new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false }));
    sky.position.copy(SKY_C);
    sky.renderOrder = RO.sky;
    root.add(sky);

    // estrelas nítidas em qualquer resolução
    var starT = canvasTex(32, 32, function (g) {
      var gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.3, 'rgba(255,255,255,0.6)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    });
    function starField(n, seed, minB, maxB) {
      var r = mkRng(seed), pos = [], col = [], s0 = Math.sin(4 * PI / 180);
      var tint = [[1, 1, 1], [0.8, 0.88, 1], [1, 0.93, 0.8], [0.88, 0.92, 1]];
      for (var i = 0; i < n; i++) {
        var el = Math.asin(s0 + r() * (1 - s0)), az = r() * 2 * PI, R = 290;
        pos.push(Math.cos(el) * Math.sin(az) * R, Math.sin(el) * R + 1.5, -Math.cos(el) * Math.cos(az) * R);
        var fade = c01((el * 180 / PI - 4) / 16); // somem perto do horizonte
        var b = (minB + Math.pow(r(), 2.2) * (maxB - minB)) * (0.25 + 0.75 * fade), tc = tint[(r() * 4) | 0];
        col.push(tc[0] * b, tc[1] * b, tc[2] * b);
      }
      return { pos: pos, col: col };
    }
    function starMat(size) {
      return new THREE.PointsMaterial({
        size: size, sizeAttenuation: false, map: starT, vertexColors: true, transparent: true,
        depthWrite: false, fog: false, blending: THREE.AdditiveBlending
      });
    }
    var sfA = starField(1500, 12, 0.18, 0.85), sfB = starField(120, 13, 0.6, 1);
    pointsOf(sfA.pos, sfA.col, starMat(1.7), RO.star);
    var starsB = pointsOf(sfB.pos, sfB.col.slice(), starMat(3.4), RO.star);
    var starBaseB = sfB.col;

    // ---- lua cheia ----
    var moonT = canvasTex(1024, 512, function (g, w, h) {
      var r = mkRng(61);
      var cam = new THREE.Vector3(0, 1.5, 5).sub(MOON_POS).normalize();
      var fc = sphereUV(cam, w, h), cx = fc[0], lat0 = 90 - fc[1] / h * 180;
      g.fillStyle = '#e8e2cb'; g.fillRect(0, 0, w, h);
      layer(g, smoothNoise(128, 8, r, 200, 255), w, h, 'multiply', 0.55);
      layer(g, smoothNoise(256, 32, r, 220, 255), w, h, 'multiply', 0.5);
      function at(lon, lat) { // (longitude, latitude) relativas à face visível
        var la = lat0 + lat;
        return [cx + lon / 360 * w, h * (90 - la) / 180, Math.max(0.2, Math.cos(la * PI / 180))];
      }
      function blobLL(lon, lat, rad, col, a) {
        var p = at(lon, lat);
        g.save(); g.translate(p[0], p[1]); g.scale(1 / p[2], 1);
        softBlob(g, 0, 0, rad / 180 * h, col, a);
        g.restore();
      }
      // mares
      [[-20, 32, 17], [14, 26, 10], [27, 8, 12], [55, 16, 7], [47, -5, 9], [31, -15, 6],
        [-48, 10, 24], [-36, -6, 18], [-14, -21, 11], [-38, -25, 6], [2, 54, 7], [-26, 50, 6]].forEach(function (m) {
        for (var k = 0; k < 18; k++) {
          blobLL(m[0] + (r() - 0.5) * m[2] * 1.1, m[1] + (r() - 0.5) * m[2] * 0.9,
            m[2] * (0.28 + r() * 0.4), [94, 99, 115], 0.1 + r() * 0.08);
        }
      });
      // crateras: interior mais escuro, borda clara fina
      for (var i = 0; i < 135; i++) {
        var p = at((r() - 0.5) * 150, (r() - 0.5) * 140), ry = (0.35 + Math.pow(r(), 2.6) * 3.6) / 180 * h;
        g.save(); g.translate(p[0], p[1]); g.scale(1 / p[2], 1);
        softBlob(g, 0, 0, ry, [96, 94, 88], 0.13);
        g.strokeStyle = 'rgba(255,253,242,0.17)'; g.lineWidth = Math.max(0.8, ry * 0.18);
        g.beginPath(); g.arc(0, 0, ry * 0.92, 0, 7); g.stroke();
        g.restore();
      }
      // crateras com raios
      [[-10, -42, 1.7], [-21, 10, 1.4], [-38, 8, 1]].forEach(function (c) {
        var q = at(c[0], c[1]);
        g.save(); g.translate(q[0], q[1]); g.scale(1 / q[2], 1);
        g.strokeStyle = 'rgba(255,252,238,0.07)'; g.lineWidth = 1.6;
        for (var k = 0; k < 20; k++) {
          var an = r() * 2 * PI, L = (12 + r() * 28) / 180 * h;
          g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * L, Math.sin(an) * L); g.stroke();
        }
        softBlob(g, 0, 0, c[2] * 2.2 / 180 * h, [255, 253, 240], 0.55);
        g.restore();
      });
      for (var j = 0; j < 2600; j++) {
        g.fillStyle = r() < 0.5 ? 'rgba(255,255,245,0.09)' : 'rgba(90,88,84,0.08)';
        g.fillRect(r() * w, r() * h, 1 + (r() < 0.2 ? 1 : 0), 1);
      }
      // escurecimento de borda para a face que a câmera vê
      var id = g.getImageData(0, 0, w, h), D = id.data, cph = [], sph = [];
      for (var px = 0; px < w; px++) { var ph = (px + 0.5) / w * 2 * PI; cph.push(Math.cos(ph)); sph.push(Math.sin(ph)); }
      for (var py = 0; py < h; py++) {
        var th = (py + 0.5) / h * PI, sth = Math.sin(th), cth = Math.cos(th);
        for (var qx = 0; qx < w; qx++) {
          var mu = -cph[qx] * sth * cam.x + cth * cam.y + sph[qx] * sth * cam.z;
          var k2 = mu > 0 ? 0.58 + 0.42 * Math.sqrt(mu) : 0.58, o = (py * w + qx) * 4;
          D[o] *= k2 * 0.99; D[o + 1] *= k2; D[o + 2] *= Math.min(1.04, k2 * 1.03);
        }
      }
      g.putImageData(id, 0, 0);
    });
    var moon = new THREE.Mesh(new THREE.SphereGeometry(MOON_R, 48, 32),
      new THREE.MeshBasicMaterial({ map: moonT, fog: false }));
    moon.position.copy(MOON_POS);
    root.add(moon);
    var glowT = canvasTex(256, 256, function (g) {
      var gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, 'rgba(255,246,215,0.45)');
      gr.addColorStop(0.39, 'rgba(255,246,220,0.36)');
      gr.addColorStop(0.43, 'rgba(215,225,255,0.24)');
      gr.addColorStop(0.62, 'rgba(170,190,255,0.08)');
      gr.addColorStop(1, 'rgba(150,170,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    });
    var moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowT, blending: THREE.AdditiveBlending, fog: false, depthWrite: false, transparent: true
    }));
    moonGlow.scale.set(155, 155, 1);
    moonGlow.position.copy(MOON_POS).multiplyScalar(1.01);
    moonGlow.renderOrder = RO.moon;
    root.add(moonGlow);

    // ---- nuvens com volume: densidade fractal + luz vinda da lua ----
    var cloudT = canvasTex(512, 512, function (g) {
      var W = 320, H = 160;
      for (var k = 0; k < 2; k++) {
        var r = mkRng(81 + k * 6), den = new Float32Array(W * H), x, y, i;
        var o1 = noiseGrid(6, 3, r), o2 = noiseGrid(12, 6, r), o3 = noiseGrid(25, 13, r), o4 = noiseGrid(50, 26, r);
        for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
          var u = x / W, v = y / H, ex = (u - 0.5) / 0.49, ey = (v - 0.54) / 0.44;
          var e = 1 - ex * ex - ey * ey;
          if (e <= 0) continue;
          var f = o1(u, v) * 0.48 + o2(u, v) * 0.28 + o3(u, v) * 0.15 + o4(u, v) * 0.09;
          den[y * W + x] = c01((f * 1.3 + e * 0.5 - 0.72) * 2.3) * c01(e * 2.6);
        }
        var c = mkCanvas(W, H), cg = c.getContext('2d'), id = cg.createImageData(W, H), d = id.data;
        for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
          i = y * W + x;
          var a = den[i], up = y > 7 && x < W - 6 ? den[i - 7 * W + 5] : 0;
          var L = c01(0.34 + (a - up) * 1.5 + (1 - y / H) * 0.28 + (1 - a) * 0.2);
          d[i * 4] = 78 + 177 * L; d[i * 4 + 1] = 88 + 164 * L; d[i * 4 + 2] = 128 + 127 * L;
          d[i * 4 + 3] = 235 * a;
        }
        cg.putImageData(id, 0, 0);
        g.imageSmoothingEnabled = true;
        g.drawImage(c, 0, k * 256, 512, 256);
      }
    });
    function cloudMat(col, op) {
      return new THREE.MeshBasicMaterial({
        map: cloudT, transparent: true, opacity: op, depthWrite: false,
        fog: false, color: col, side: THREE.DoubleSide
      });
    }
    var cloudWarm = cloudMat(0xb9c5e6, 0.5);  // iluminadas pela lua
    var cloudCool = cloudMat(0x3a4a7a, 0.52); // meio-tom
    var cloudDark = cloudMat(0x141d3e, 0.76); // recortam as estrelas
    var cloudsA = new THREE.Group(), cloudsB = new THREE.Group();
    root.add(cloudsA); root.add(cloudsB);
    // a deriva é um vaivém muito lento de até CLOUD_AMP rad: nenhuma
    // nuvem escura chega a passar na frente da lua
    var CLOUD_AMP = 0.1;
    function cloud(az, dist, y, w, h, mat, half, flip, roll) {
      var x = Math.sin(az) * dist, z = -Math.cos(az) * dist, g = new THREE.PlaneGeometry(w, h);
      uvRect(g, flip ? 1 : 0, half ? 0 : 0.5, flip ? 0 : 1, half ? 0.5 : 1);
      push(g, mat, x, y, z, 0, Math.atan2(-x, -z), roll || 0);
    }
    function moonDelta(az) { return Math.atan2(Math.sin(az - MOON_AZ), Math.cos(az - MOON_AZ)); }
    (function () {
      var r = mkRng(82);
      function field(from) {
        for (var i = from; i < 24; i += 2) {
          var az = (i + r() * 0.8) / 24 * 2 * PI, dist = 195 + r() * 88, y = 58 + r() * 105;
          var w = 110 + r() * 85, h = w * (0.38 + r() * 0.1), dA = Math.abs(moonDelta(az));
          var m = r() < 0.55 ? cloudDark : cloudCool;
          if (dA < 0.22 + 0.36 * w / dist) { // vizinha da lua: sobe e fica iluminada
            y = Math.max(y, dist * 0.28 + h * 0.42);
            m = cloudWarm;
          } else if (dA < 0.95 && r() < 0.6) m = cloudWarm;
          cloud(az, dist, y, w, h, m, r() < 0.5, r() < 0.5, (r() - 0.5) * 0.2);
        }
      }
      flushBuckets(collect(function () {
        field(0);
        cloud(MOON_AZ - 0.36, 255, 38, 95, 34, cloudWarm, 0, 0, 0.05); // molduras da lua
        cloud(MOON_AZ + 0.37, 250, 56, 100, 38, cloudWarm, 1, 0, -0.04);
      }), cloudsA, RO.cloud);
      flushBuckets(collect(function () { field(1); }), cloudsB, RO.cloud - 0.2);
      // faixas baixas e escuras atrás do skyline
      flushBuckets(collect(function () {
        for (var j = 0; j < 9; j++) {
          var az = (j + r() * 0.7) / 9 * 2 * PI;
          if (Math.abs(moonDelta(az)) < 0.58) continue;
          cloud(az, 264 + r() * 18, 22 + r() * 14, 200 + r() * 80, 30 + r() * 12, cloudDark, j % 2, r() < 0.5, 0);
        }
      }), cloudsB, RO.stratus);
    })();

    // ================= skyline distante =================
    var pal = ['#ffb347', '#4fd0ff', '#ff6fb5', '#ffe27a', '#7affc8', '#b98cff'];
    function ring(rad, hh, col, wcol, rep, haze, seed, litP) {
      var r = mkRng(seed), um = Math.atan2(MOON_POS.x, MOON_POS.z) / (2 * PI); um -= Math.floor(um);
      var tcm = (um * rep) % 1, notch = 0.16 / (2 * PI) * rep;
      var capF = (1.5 + rad * Math.tan(3.0 * PI / 180) + 35) / hh; // nada sobe na frente da lua
      var base = rgbOf(col), fogc = [31, 45, 90];
      var t = canvasTex(2048, 256, function (g, w, h) {
        for (var x = 0; x < w;) {
          var bw = 16 + r() * 44;
          if (x + bw > w - 14) bw = w - x;
          bw = Math.round(bw);
          var f = 0.2 + Math.pow(r(), 1.5) * 0.6;
          if (r() < 0.08) f = 0.72 + r() * 0.24;
          var tc = (x + bw / 2) / w, dd = Math.abs(tc - tcm); dd = Math.min(dd, 1 - dd);
          var inN = dd < notch + bw / w;
          if (inN) f = Math.min(f, capF * 0.94);
          var bh = Math.round(h * f), y0 = h - bh, sh = 0.82 + r() * 0.34, mid = x + Math.round(bw / 2);
          g.fillStyle = rgba(base, sh); g.fillRect(x, y0, bw, bh);
          // coroamentos variados: recuo duplo, pirâmide, chanfro
          var ch = 0, ct = !inN && bh > 50 ? r() : 1;
          if (ct < 0.2) {
            var cw = Math.round(bw * (0.45 + r() * 0.3)), c1 = 6 + ((r() * 10) | 0);
            g.fillRect(mid - (cw >> 1), y0 - c1, cw, c1);
            g.fillRect(mid - (cw >> 2), y0 - c1 - 6, cw >> 1, 6);
            ch = c1 + 6;
          } else if (ct < 0.3) {
            ch = 10 + ((r() * 10) | 0);
            g.beginPath(); g.moveTo(x + 2, y0); g.lineTo(mid, y0 - ch); g.lineTo(x + bw - 2, y0); g.fill();
          } else if (ct < 0.38) {
            g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 - 9); g.lineTo(x + bw, y0); g.fill();
          }
          if (!inN && r() < 0.14) { // antena com luz vermelha
            var ah = 8 + ((r() * 16) | 0), atop = y0 - ch - ah;
            g.fillStyle = rgba(base, 0.8); g.fillRect(mid, atop, 1, ah + 2);
            g.fillStyle = '#ff4a4a'; g.fillRect(mid - 1, atop - 1, 3, 2);
          }
          // janelas alinhadas por andar e coluna
          var cols = Math.floor((bw - 4) / 6), rows = Math.floor((bh - 8) / 8);
          var ox = x + Math.round((bw - cols * 6) / 2) + 1;
          var pB = litP * (0.35 + r() * 1.3), dark = r() < 0.12, band = r() < 0.18;
          for (var j = 0; j < rows; j++) {
            var rowP = pB * (r() < 0.15 ? 0.2 : 1), rowC = wcol[(r() * wcol.length) | 0];
            if (band && r() < pB) { // andar corrido de escritório
              g.globalAlpha = 0.5 + r() * 0.3; g.fillStyle = rowC;
              g.fillRect(ox, y0 + 6 + j * 8, cols * 6 - 3, 3); g.globalAlpha = 1;
              continue;
            }
            for (var k = 0; k < cols; k++) {
              if (!dark && r() < rowP) {
                g.fillStyle = r() < 0.7 ? rowC : wcol[(r() * wcol.length) | 0];
                g.globalAlpha = 0.5 + r() * 0.45;
                g.fillRect(ox + k * 6, y0 + 6 + j * 8, 3, 4);
                g.globalAlpha = 1;
              } else if (r() < 0.25) {
                g.fillStyle = rgba(base, 1.35); g.fillRect(ox + k * 6, y0 + 6 + j * 8, 3, 4);
              }
            }
          }
          if (bh > 40 && r() < 0.13) { // neon de fachada
            var nc = pal[(r() * pal.length) | 0];
            g.save(); g.shadowColor = nc; g.shadowBlur = 6; g.fillStyle = nc;
            if (r() < 0.5) g.fillRect(x + 2 + ((r() * (bw - 6)) | 0), y0 + 8 + ((r() * bh * 0.3) | 0), 2, 14 + ((r() * 24) | 0));
            else g.fillRect(x + 3, y0 + 3, bw - 6, 2);
            g.restore();
          }
          x += bw + (r() < 0.35 || x + bw >= w ? 0 : 1 + ((r() * 4) | 0));
        }
        // névoa azul só sobre os prédios, mais densa embaixo
        g.globalCompositeOperation = 'source-atop';
        var hg = g.createLinearGradient(0, h, 0, 0);
        hg.addColorStop(0, rgba(fogc, 1, 0.94));
        hg.addColorStop(0.42, rgba(fogc, 1, haze * 0.7));
        hg.addColorStop(1, rgba(fogc, 1, haze * 0.3));
        g.fillStyle = hg; g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'source-over';
      });
      t.repeat.set(rep, 1);
      var m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, hh, 72, 1, true),
        new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, alphaTest: 0.5 }));
      m.position.y = -35 + hh / 2;
      root.add(m);
    }
    ring(250, 84, '#141d42', ['#ffc866', '#9fdcff', '#ff9ad0', '#ffe4a0'], 4, 0.62, 91, 0.22);
    ring(205, 74, '#18234d', ['#ffc866', '#9fdcff', '#ff9ad0'], 3, 0.42, 92, 0.34);
    ring(150, 56, '#1e2b5a', ['#ffc866', '#ffe4a0', '#7ad8ff', '#ff9ad0'], 2, 0.24, 93, 0.42);
    // cortinas de névoa entre os anéis
    var hazeT = canvasTex(8, 256, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(36,54,118,0)');
      gr.addColorStop(0.5, 'rgba(38,58,122,0.1)');
      gr.addColorStop(0.82, 'rgba(46,62,130,0.28)');
      gr.addColorStop(1, 'rgba(52,62,130,0.45)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    [[228, 80, 1], [178, 66, 0.7]].forEach(function (hz) {
      var hm = new THREE.Mesh(new THREE.CylinderGeometry(hz[0], hz[0], hz[1], 56, 1, true),
        new THREE.MeshBasicMaterial({
          map: hazeT, transparent: true, opacity: hz[2], side: THREE.BackSide, depthWrite: false, fog: false
        }));
      hm.position.y = -35 + hz[1] / 2;
      hm.renderOrder = RO.haze;
      root.add(hm);
    });
    // ruas iluminadas lá embaixo
    var groundT = canvasTex(1024, 1024, function (g, w, h) {
      var r = mkRng(41), R = 340, k = w / (2 * R);
      g.fillStyle = '#111a3c'; g.fillRect(0, 0, w, h);
      function P(v) { return (v + R) * k; }
      function road() { return 7.5 + (((r() * 45) | 0) - 22) * 15; }
      for (var q = -22; q <= 22; q++) {
        var c = 7.5 + q * 15;
        g.fillStyle = 'rgba(255,165,90,0.16)';
        g.fillRect(P(c - 3.2), 0, 6.4 * k, h); g.fillRect(0, P(c - 3.2), w, 6.4 * k);
        g.fillStyle = 'rgba(255,196,130,0.34)';
        g.fillRect(P(c - 1.1), 0, 2.2 * k, h); g.fillRect(0, P(c - 1.1), w, 2.2 * k);
      }
      for (var i = 0; i < 1700; i++) { // faróis e lanternas
        var st = road(), along = (r() - 0.5) * 2 * R;
        g.fillStyle = r() < 0.5 ? 'rgba(255,250,225,0.9)' : 'rgba(255,70,60,0.85)';
        if (r() < 0.5) g.fillRect(P(st) + (r() < 0.5 ? -1.5 : 0.5), P(along), 1.2, 1.6);
        else g.fillRect(P(along), P(st) + (r() < 0.5 ? -1.5 : 0.5), 1.6, 1.2);
      }
      var nt = [[255, 190, 130], [255, 120, 190], [90, 200, 255]];
      for (var j = 0; j < 110; j++) softBlob(g, P(road()), P(road()), 6 + r() * 7, nt[(r() * 3) | 0], 0.26);
      var fall = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      fall.addColorStop(0, 'rgba(17,26,60,0)'); fall.addColorStop(0.5, 'rgba(17,26,60,0)');
      fall.addColorStop(0.7, 'rgba(17,26,60,0.85)'); fall.addColorStop(1, 'rgba(17,26,60,1)');
      g.fillStyle = fall; g.fillRect(0, 0, w, h);
    });
    var cityGround = new THREE.Mesh(new THREE.CircleGeometry(340, 48), new THREE.MeshBasicMaterial({ map: groundT }));
    cityGround.rotation.x = -HP;
    cityGround.position.y = -35;
    root.add(cityGround);

    // ================= fachadas: 8 estilos + tinta por prédio =================
    var FAC = ['#2b3558', '#343f66', '#3c3a5c', '#2c4058', '#40384e', '#24345a', '#39405a', '#463c54'];
    var WCOL = [['#ffc866', 0.32], ['#ffd796', 0.18], ['#ffb35a', 0.1], ['#fff0d4', 0.12],
      ['#9fdcff', 0.13], ['#7aa2ff', 0.07], ['#ff9ad0', 0.08]];
    function pickW(r) {
      var x = r(), a = 0;
      for (var i = 0; i < WCOL.length; i++) { a += WCOL[i][1]; if (x < a) return WCOL[i][0]; }
      return WCOL[0][0];
    }
    function winRects(kind, x0, y0, cw) {
      switch (kind) {
        case 0: return [[x0 + 4, y0 + 24, cw - 8, 54]];
        case 1: return [[x0 + 14, y0 + 20, 36, 52]];
        case 2: return [[x0 + 9, y0 + 22, 18, 56], [x0 + 37, y0 + 22, 18, 56]];
        case 3: return [[x0 + 11, y0 + 18, cw - 22, 62]];
        case 4: return [[x0 + 16, y0 + 28, 32, 40]];
        case 5: return [[x0 + 2, y0 + 12, cw - 4, 72]];
        case 6: return [[x0 + 8, y0 + 18, 21, 26], [x0 + 35, y0 + 18, 21, 26], [x0 + 8, y0 + 52, 48, 24]];
        default: return [[x0 + 9, y0 + 30, 46, 38]];
      }
    }
    var WM = FAC.map(function (hex, kind) {
      var r = mkRng(100 + kind * 17), S = 512, cw = S / 8, fh = S / 5, wall = rgbOf(hex);
      var cm = mkCanvas(S, S), ce = mkCanvas(256, 256), a = cm.getContext('2d'), b = ce.getContext('2d');
      a.fillStyle = hex; a.fillRect(0, 0, S, S);
      layer(a, smoothNoise(128, 8, r, 145, 255), S, S, 'multiply', 0.38);
      if (kind === 2 || kind === 7) { // tijolo/pastilha discreta
        a.fillStyle = rgba(wall, 0.82, 0.35);
        for (var by = 0; by < S; by += 8) {
          a.fillRect(0, by, S, 1);
          for (var bx = (by / 8) % 2 ? 0 : 12; bx < S; bx += 24) a.fillRect(bx, by, 1, 8);
        }
      }
      for (var col = 0; col < 8; col++) { // escorridos de chuva
        var sx = col * cw + r() * cw, gr = a.createLinearGradient(0, 0, 0, S);
        gr.addColorStop(0, rgba(wall, 0.6, 0)); gr.addColorStop(0.5, rgba(wall, 0.6, 0.28)); gr.addColorStop(1, rgba(wall, 0.6, 0));
        a.fillStyle = gr; a.fillRect(sx, 0, 4 + r() * 10, S);
      }
      b.fillStyle = '#000'; b.fillRect(0, 0, 256, 256);
      b.setTransform(0.5, 0, 0, 0.5, 0, 0);
      for (var fl = 0; fl < 5; fl++) {
        var y0 = fl * fh, office = kind === 0 || kind === 5;
        var floorP = office ? 0.1 + r() * 0.6 : 0.26 + r() * 0.36, floorC = pickW(r);
        a.fillStyle = rgba(wall, 0.7); a.fillRect(0, y0 + fh - 7, S, 7); // laje
        a.fillStyle = rgba(wall, 1.25); a.fillRect(0, y0 + fh - 9, S, 2);
        for (var c = 0; c < 8; c++) {
          var x0 = c * cw;
          if (kind === 3) { a.fillStyle = rgba(wall, 1.28); a.fillRect(x0, y0, 5, fh - 9); }
          if (kind === 0) { a.fillStyle = rgba(wall, 0.82); a.fillRect(x0, y0 + 80, cw, fh - 89); }
          winRects(kind, x0, y0, cw).forEach(function (R) {
            var x = R[0], y = R[1], w = R[2], h = R[3], lit = r() < floorP;
            a.fillStyle = rgba(wall, 1.42); a.fillRect(x - 2, y - 2, w + 4, h + 4); // caixilho
            if (lit) {
              var cc = rgbOf(office && r() < 0.7 ? floorC : pickW(r)), dim = 0.5 + r() * 0.42;
              var lg = a.createLinearGradient(0, y, 0, y + h);
              lg.addColorStop(0, rgba(cc, 1)); lg.addColorStop(1, rgba(cc, 0.72));
              a.fillStyle = lg; a.fillRect(x, y, w, h);
              var eg = b.createLinearGradient(0, y, 0, y + h);
              eg.addColorStop(0, rgba(cc, dim)); eg.addColorStop(1, rgba(cc, dim * 0.66));
              b.fillStyle = eg; b.fillRect(x, y, w, h);
              var cu = r();
              if (cu < 0.3) { // cortina meio fechada
                var w2 = w * (0.25 + r() * 0.4), cxx = r() < 0.5 ? x : x + w - w2;
                a.fillStyle = rgba(cc, 0.55); a.fillRect(cxx, y, w2, h);
                b.fillStyle = rgba(cc, dim * 0.38); b.fillRect(cxx, y, w2, h);
              } else if (cu < 0.5) { // persiana
                a.fillStyle = rgba(cc, 0.6, 0.55); b.fillStyle = rgba(cc, dim * 0.48);
                for (var yy = y + 3; yy < y + h; yy += 5) { a.fillRect(x, yy, w, 2); b.fillRect(x, yy, w, 2); }
              } else if (cu < 0.6) { // luminária de teto
                b.fillStyle = 'rgba(255,248,230,0.8)'; b.fillRect(x + w * 0.35, y + 4, w * 0.3, 4);
              }
              if (office) { a.fillStyle = rgba(wall, 1.1); a.fillRect(x + w / 2 - 1, y, 2, h); }
            } else {
              var ug = a.createLinearGradient(x, y, x + w, y + h);
              ug.addColorStop(0, '#0e1532'); ug.addColorStop(0.55, kind === 5 ? '#263762' : '#1c2950'); ug.addColorStop(1, '#111939');
              a.fillStyle = ug; a.fillRect(x, y, w, h);
              a.fillStyle = 'rgba(160,185,255,0.08)';
              a.beginPath(); a.moveTo(x, y + h * 0.7); a.lineTo(x + w * 0.5, y); a.lineTo(x + w * 0.7, y); a.lineTo(x, y + h); a.fill();
            }
            if (kind !== 5) { a.fillStyle = rgba(wall, 1.55); a.fillRect(x - 3, y + h + 2, w + 6, 3); } // peitoril
          });
          if (kind === 1 && c % 2 === 0) { // grade de sacada
            a.fillStyle = rgba(wall, 1.7, 0.9);
            a.fillRect(x0 + 6, y0 + 78, cw - 12, 2); a.fillRect(x0 + 6, y0 + 91, cw - 12, 2);
            for (var gx = x0 + 8; gx < x0 + cw - 6; gx += 5) a.fillRect(gx, y0 + 78, 1, 14);
          }
          if (kind === 7) { // toldo e caixa de ar
            var tcol = r() < 0.5 ? [120, 70, 96] : [66, 98, 130];
            for (var tk = 0; tk < 6; tk++) { a.fillStyle = rgba(tcol, tk % 2 ? 1 : 1.35); a.fillRect(x0 + 6 + tk * 9, y0 + 16, 9, 12); }
            if (r() < 0.5) {
              a.fillStyle = rgba(wall, 1.8); a.fillRect(x0 + 34, y0 + 76, 22, 14);
              a.fillStyle = rgba(wall, 0.8); a.fillRect(x0 + 37, y0 + 79, 11, 8);
            }
          }
        }
      }
      return new THREE.MeshLambertMaterial({
        map: texOf(cm), emissive: 0xffffff, emissiveMap: texOf(ce), emissiveIntensity: 0.82, vertexColors: true
      });
    });
    var TINTS = [0xffffff, 0xd4daf6, 0xf4d6cc, 0xc8e2ea, 0xe8d2f0, 0xb4bede, 0xffe6cc];
    function bld(x, z, w, d, top, mi, oz) {
      var h = top + 35, T = 16, geo = new THREE.BoxGeometry(w, h, d), u = geo.attributes.uv;
      // deslocamento em colunas/andares inteiros: quebra a repetição
      var ou = ((rd() * 8) | 0) / 8, ov = ((rd() * 5) | 0) / 5;
      for (var f = 0; f < 6; f++) for (var v = 0; v < 4; v++) {
        var i = f * 4 + v;
        if (f === 2 || f === 3) u.setXY(i, 0.01, 0.01);
        else u.setXY(i, u.getX(i) * (f < 2 ? d : w) / T + ou, 1 - (1 - u.getY(i)) * h / T + ov);
      }
      push(geo, vc(WM[mi % WM.length], TINTS[(rd() * TINTS.length) | 0]), x, top - h / 2, z + (oz || 0));
    }

    // ================= letreiros: um atlas só =================
    var WORDS = ['\u30ab\u30d5\u30a7', '\u30db\u30c6\u30eb', '\u30e9\u30fc\u30e1\u30f3', '\u30d0\u30fc',
      '\u9152\u5834', '\u98df\u5802', '\u30ab\u30e9\u30aa\u30b1', '\u5bff\u53f8', '\u30b2\u30fc\u30e0',
      '\u85ac\u5c40', '\u5c45\u9152\u5c4b', '\u66f8\u5e97']; // カフェ ホテル ラーメン バー 酒場 食堂 カラオケ 寿司 ゲーム 薬局 居酒屋 書店
    var SGN = 20, VSN = 12;
    function sgCol(i) { return pal[(i + (i > 11 ? 2 : 0)) % 6]; }
    function vsCol(i) { return pal[(i + 2 + (i > 5 ? 1 : 0)) % 6]; }
    function sgCell(i) { var row = (i / 4) | 0; return [(i % 4) * 256, row < 3 ? row * 128 : 660 + (row - 3) * 128, 256, 128]; }
    function vsCell(i) { return [i * 85 + 2, 392, 80, 258]; }
    var signT = canvasTex(1024, 1024, function (g) {
      g.fillStyle = '#0c0818'; g.fillRect(0, 0, 1024, 1024);
      function cell(c, fn) {
        g.save(); g.beginPath(); g.rect(c[0], c[1], c[2], c[3]); g.clip(); g.translate(c[0], c[1]);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        fn(c[2], c[3]); g.restore();
      }
      for (var i = 0; i < SGN; i++) (function (i) {
        var c = sgCol(i), cc = rgbOf(c), tube = i % 3 !== 2, t = WORDS[(i * 5 + 3) % 12];
        cell(sgCell(i), function (w, h) {
          g.font = 'bold ' + Math.min(64, Math.floor(210 / t.length)) + 'px sans-serif';
          if (tube) {
            g.fillStyle = rgba(cc, 0.15); g.fillRect(8, 8, w - 16, h - 16);
            g.fillStyle = 'rgba(255,255,255,0.04)';
            for (var y = 14; y < h - 12; y += 9) g.fillRect(10, y, w - 20, 1); // chapa canelada
            g.shadowColor = c; g.shadowBlur = 14;
            g.strokeStyle = c; g.lineWidth = 5; g.strokeRect(11, 11, w - 22, h - 22);
            g.fillStyle = c; g.fillText(t, w / 2, h / 2 + 4); g.fillText(t, w / 2, h / 2 + 4);
            g.shadowBlur = 0;
            g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.5; g.strokeRect(11, 11, w - 22, h - 22);
            g.fillStyle = 'rgba(255,250,240,0.5)'; g.fillText(t, w / 2, h / 2 + 4);
          } else {
            var lg = g.createLinearGradient(0, 0, 0, h);
            lg.addColorStop(0, rgba(cc, 1.08)); lg.addColorStop(0.5, rgba(cc, 0.96)); lg.addColorStop(1, rgba(cc, 0.74));
            g.fillStyle = lg; g.fillRect(0, 0, w, h);
            g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 5; g.strokeRect(7, 7, w - 14, h - 14);
            g.fillStyle = '#1b1630'; g.fillText(t, w / 2, h / 2 + 4);
          }
        });
      })(i);
      for (var v = 0; v < VSN; v++) (function (v) {
        var c = vsCol(v), cc = rgbOf(c), tube = v % 2 === 0, t = WORDS[(v * 7 + 1) % 12];
        cell(vsCell(v), function (w, h) {
          g.font = 'bold 48px sans-serif';
          g.fillStyle = tube ? rgba(cc, 0.12) : rgba(cc, 0.92); g.fillRect(0, 0, w, h);
          g.shadowColor = c; g.shadowBlur = tube ? 10 : 0;
          g.strokeStyle = tube ? c : '#fff'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
          var step = Math.min(60, 226 / t.length);
          for (var k = 0; k < t.length; k++) { // escrita vertical
            g.save();
            g.translate(w / 2, h / 2 + (k - (t.length - 1) / 2) * step);
            if (t[k] === '\u30fc') g.rotate(HP); // traço longo fica em pé na vertical
            g.fillStyle = tube ? c : '#1b1630'; g.fillText(t[k], 0, 0);
            if (tube) { g.shadowBlur = 0; g.fillStyle = 'rgba(255,250,240,0.42)'; g.fillText(t[k], 0, 0); }
            g.restore();
          }
        });
      })(v);
    });
    var signMat = new THREE.MeshBasicMaterial({ map: signT, side: THREE.DoubleSide, color: 0xf2f2f2 });
    var flickMat = new THREE.MeshBasicMaterial({ map: signT, side: THREE.DoubleSide }); // o do mau contato
    function facadeToward(x, z, w, d) { // fachada voltada para o terraço
      if (Math.abs(x) > Math.abs(z)) {
        var sx = x > 0 ? 1 : -1;
        return { px: x - sx * (w / 2), pz: z, ry: sx > 0 ? -HP : HP, ax: 'z', half: d / 2 };
      }
      var sz = z > 0 ? 1 : -1;
      return { px: x, pz: z - sz * (d / 2), ry: sz > 0 ? PI : 0, ax: 'x', half: w / 2 };
    }

    // ================= caixa d'água =================
    var tankT = canvasTex(256, 128, function (g, w, h) {
      var r = mkRng(31);
      g.fillStyle = '#d9c3b0'; g.fillRect(0, 0, w, h);
      layer(g, smoothNoise(128, 8, r, 165, 255), w, h, 'multiply', 0.62);
      for (var i = 0; i < 46; i++) { // ferrugem escorrida
        var x = r() * w, L = 20 + r() * 90, gr = g.createLinearGradient(0, 0, 0, L);
        gr.addColorStop(0, 'rgba(110,60,30,0.38)'); gr.addColorStop(1, 'rgba(110,60,30,0)');
        g.fillStyle = gr; g.fillRect(x, 0, 1 + r() * 3, L);
      }
      g.fillStyle = 'rgba(60,40,30,0.42)';
      for (var j = 1; j < 4; j++) g.fillRect(0, j * h / 4, w, 2);
      for (var k = 0; k < 8; k++) g.fillRect(k * w / 8, 0, 1, h);
      g.fillStyle = 'rgba(40,28,22,0.6)'; // rebites
      for (var a = 0; a < 32; a++) for (var b = 1; b < 4; b++) g.fillRect(a * 8 + 3, b * h / 4 - 4, 2, 2);
      grain(g, w, h, r, 0.12);
    });
    var tankMat = texLam('tank', tankT, 0xa3877a);
    function tank(x, y, z, k, oz, full) {
      var legM = 0x2f3658;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) {
        C(0.1 * k, 2 * k, x + p[0] * k, y + k, z + p[1] * k, legM, 0.1 * k, 8, oz);
        if (full) {
          B(0.38 * k, 0.05, 0.38 * k, x + p[0] * k, y + 0.025, z + p[1] * k, 0x1c2034, oz);
          floorAO(0.4, 0.4, x + p[0] * k, z + p[1] * k, 0.5);
        }
      });
      if (full) { // travas em X
        var L = Math.hypot(2 * k, 1.6 * k), an = Math.atan2(1.6 * k, 2 * k), t = 0.06 * k;
        [-1, 1].forEach(function (sd) {
          BR(L, t, t, x, y + k, z + sd * k, legM, 0, 0, an, oz);
          BR(L, t, t, x, y + k, z + sd * k, legM, 0, 0, -an, oz);
          BR(t, t, L, x + sd * k, y + k, z, legM, an, 0, 0, oz);
          BR(t, t, L, x + sd * k, y + k, z, legM, -an, 0, 0, oz);
        });
      }
      C(1.62 * k, 0.12 * k, x, y + 2.06 * k, z, 0x3a3f58, 1.62 * k, full ? 28 : 12, oz);
      C(1.5 * k, 2.2 * k, x, y + 3.1 * k, z, tankMat, 1.5 * k, full ? 28 : 14, oz);
      (full ? [2.3, 2.7, 3.1, 3.5, 3.9] : [2.42, 3.78]).forEach(function (b) { // cintas
        C(1.53 * k, 0.06 * k, x, y + b * k, z, 0x4a3c34, 1.53 * k, full ? 28 : 12, oz);
      });
      CONE(1.7 * k, k, x, y + 4.7 * k, z, 0x413652, full ? 28 : 14, oz);
      if (full) {
        floorAO(2.6 * k, 2.6 * k, x, z, 1.6);
        C(0.2 * k, 0.14 * k, x, y + 5.14 * k, z, 0x2a2438, 0.12 * k, 10, oz); // respiro
        [2.7, 3.1, 3.5].forEach(function (b) { // fechos das cintas
          B(0.12, 0.13, 0.1, x - 0.35, y + b * k, z + 1.55 * k, 0x6a5a50, oz);
        });
        // escada de marinheiro
        var lx = x - 1.72 * k, lt = 4.25 * k;
        [-0.2, 0.2].forEach(function (o) { C(0.025, lt, lx, y + lt / 2, z + o, 0x9aa8cb, 0.025, 6, oz); });
        for (var ry2 = 0.3; ry2 < lt; ry2 += 0.32) B(0.03, 0.03, 0.4, lx, y + ry2, z, 0x9aa8cb, oz);
        [1.2, 3.3].forEach(function (hy) { B(0.24 * k, 0.04, 0.04, lx + 0.12 * k, y + hy * k, z, 0x9aa8cb, oz); });
        // descida com flanges e registro
        var px = x + 0.5 * k, pz = z + 0.75 * k;
        C(0.07, 2 * k, px, y + k, pz, 0x5f6b8c, 0.07, 10, oz);
        [0.12, 0.72, 1.7].forEach(function (fy) { C(0.11, 0.05, px, y + fy, pz, 0x46506e, 0.11, 10, oz); });
        CR(0.03, 0.14, px, y + 0.9, pz + 0.08, 0x46506e, HP, 0, 0, 6, oz);
        push(new THREE.TorusGeometry(0.14, 0.025, 6, 16), lam(0xb04040), px, y + 0.9, pz + 0.15 + (oz || 0));
        BR(0.26, 0.022, 0.022, px, y + 0.9, pz + 0.15, 0xb04040, 0, 0, 0.6, oz);
        BR(0.26, 0.022, 0.022, px, y + 0.9, pz + 0.15, 0xb04040, 0, 0, 0.6 + HP, oz);
      }
    }

    // ================= terraço: piso =================
    bld(0, 0, 26, 26, 0, 1, ROOF_Z); // prédio do terraço (topo y = 0)
    var concT = canvasTex(256, 256, function (g, w, h) {
      var r = mkRng(71);
      g.fillStyle = '#e2e5ec'; g.fillRect(0, 0, w, h);
      layer(g, smoothNoise(256, 5, r, 168, 255), w, h, 'multiply', 0.58);
      layer(g, smoothNoise(256, 20, r, 195, 255), w, h, 'multiply', 0.45);
      for (var i = 0; i < 30; i++) {
        var x = r() * w, L = 30 + r() * 150, gr = g.createLinearGradient(0, 0, 0, L);
        gr.addColorStop(0, 'rgba(40,46,64,0.24)'); gr.addColorStop(1, 'rgba(40,46,64,0)');
        g.fillStyle = gr; g.fillRect(x, 0, 1 + r() * 4, L);
      }
      for (var j = 0; j < 800; j++) {
        g.fillStyle = r() < 0.55 ? 'rgba(60,66,84,0.28)' : 'rgba(255,255,255,0.2)';
        g.fillRect(r() * w, r() * h, 1, 1);
      }
      g.strokeStyle = 'rgba(40,46,66,0.35)'; g.lineWidth = 0.9; // microtrincas
      for (var k = 0; k < 5; k++) {
        var tx = 20 + r() * 200, ty = 20 + r() * 160;
        g.beginPath(); g.moveTo(tx, ty);
        for (var q = 0; q < 6; q++) { tx += (r() - 0.5) * 16; ty += 4 + r() * 9; g.lineTo(tx, ty); }
        g.stroke();
      }
      g.fillStyle = 'rgba(50,56,78,0.42)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); // juntas de forma
      g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(0, 2, w, 1); g.fillRect(2, 0, 1, h);
      [[64, 64], [192, 64], [64, 192], [192, 192]].forEach(function (p) { softBlob(g, p[0], p[1], 4, [60, 66, 86], 0.55); });
      grain(g, w, h, r, 0.1);
    });
    function concrete(c) { return texLam('conc', concT, c); }

    // placas de 52 cm; ladrilho de 10,4 m sem emenda
    var tileT = canvasTex(1024, 1024, function (g, w, h) {
      var r = mkRng(21), N = 20, cs = w / N, base = [98, 103, 119];
      g.fillStyle = '#28324f'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
        var tone = 0.84 + r() * 0.28, hue = (r() - 0.5) * 9, x = i * cs, y = j * cs;
        var c = [base[0] * tone + hue, base[1] * tone, base[2] * tone - hue * 0.5];
        if (r() < 0.04) c = [c[0] * 0.84, c[1] * 0.9, c[2] * 0.97]; // placa trocada
        var pg = g.createLinearGradient(x, y, x + cs, y + cs); // leve degradê por placa
        pg.addColorStop(0, rgba(c, 1.05)); pg.addColorStop(1, rgba(c, 0.95));
        g.fillStyle = pg; g.fillRect(x + 1.6, y + 1.6, cs - 3.2, cs - 3.2);
        g.strokeStyle = 'rgba(20,26,46,0.17)'; g.lineWidth = 5; g.strokeRect(x + 4, y + 4, cs - 8, cs - 8);
        g.fillStyle = 'rgba(225,235,255,0.1)'; // chanfro claro
        g.fillRect(x + 1.6, y + 1.6, cs - 3.2, 1.3); g.fillRect(x + 1.6, y + 1.6, 1.3, cs - 3.2);
        g.fillStyle = 'rgba(0,0,10,0.24)'; // chanfro escuro
        g.fillRect(x + 1.6, y + cs - 2.9, cs - 3.2, 1.3); g.fillRect(x + cs - 2.9, y + 1.6, 1.3, cs - 3.2);
        if (r() < 0.07) { // canto lascado
          var cx = r() < 0.5 ? x + 1.6 : x + cs - 1.6, cy = r() < 0.5 ? y + 1.6 : y + cs - 1.6;
          var sx = cx < x + cs / 2 ? 1 : -1, sy = cy < y + cs / 2 ? 1 : -1, L = 4 + r() * 6;
          g.fillStyle = 'rgba(24,30,52,0.8)';
          g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + sx * L, cy); g.lineTo(cx, cy + sy * L); g.fill();
        }
      }
      layer(g, smoothNoise(256, 6, r, 135, 255), w, h, 'multiply', 0.42);
      layer(g, smoothNoise(256, 26, r, 178, 255), w, h, 'multiply', 0.26);
      grain(g, w, h, r, 0.14);
      for (var k = 0; k < 34; k++) { // manchas
        var mx = r() * w, my = r() * h, mr = 20 + r() * 80, dark = r() < 0.75;
        var col = dark ? [16, 20, 38] : [170, 185, 215], al = dark ? 0.1 + r() * 0.1 : 0.05, parts = [];
        for (var p = 0; p < 4; p++) parts.push([(r() - 0.5) * mr, (r() - 0.5) * mr, mr * (0.4 + r() * 0.5)]);
        wrap9(w, h, mx, my, mr * 1.6, function (X, Y) {
          parts.forEach(function (q) { softBlob(g, X + q[0], Y + q[1], q[2], col, al); });
        });
      }
      for (var sc = 0; sc < 60; sc++) { // riscos finos de uso
        var ax = r() * w, ay = r() * h, aa = r() * PI, al2 = 10 + r() * 34;
        g.strokeStyle = 'rgba(190,205,240,0.09)'; g.lineWidth = 0.8;
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + Math.cos(aa) * al2, ay + Math.sin(aa) * al2); g.stroke();
      }
      for (var t = 0; t < 16; t++) { // trincas
        var pts = [[r() * w, r() * h]], an = r() * 2 * PI;
        for (var s2 = 0; s2 < 7; s2++) {
          an += (r() - 0.5) * 1.1;
          var lp = pts[pts.length - 1], ln = 8 + r() * 18;
          pts.push([lp[0] + Math.cos(an) * ln, lp[1] + Math.sin(an) * ln]);
        }
        wrap9(w, h, pts[0][0], pts[0][1], 160, function (X, Y) {
          var dx = X - pts[0][0], dy = Y - pts[0][1];
          function path(o) {
            g.beginPath();
            pts.forEach(function (q, qi) { if (qi) g.lineTo(q[0] + dx + o, q[1] + dy + o); else g.moveTo(q[0] + dx + o, q[1] + dy + o); });
            g.stroke();
          }
          g.strokeStyle = 'rgba(200,215,245,0.13)'; g.lineWidth = 0.8; path(1);
          g.strokeStyle = 'rgba(14,18,34,0.55)'; g.lineWidth = 1.3; path(0);
        });
      }
      g.fillStyle = 'rgba(20,26,46,0.8)'; // rejunte contínuo
      for (var q2 = 0; q2 <= N; q2++) { g.fillRect(q2 * cs - 1.2, 0, 2.4, h); g.fillRect(0, q2 * cs - 1.2, w, 2.4); }
    });
    tileT.repeat.set(2.5, 2.5);
    var specT = canvasTex(256, 256, function (g, w, h) { // placas úmidas brilham mais
      var r = mkRng(22);
      g.fillStyle = '#4a4a4a'; g.fillRect(0, 0, w, h);
      layer(g, smoothNoise(256, 4, r, 40, 255), w, h, 'source-over', 0.6);
      for (var i = 0; i < 16; i++) {
        var rr = 12 + r() * 40;
        wrap9(w, h, r() * w, r() * h, rr, function (X, Y) { softBlob(g, X, Y, rr, [215, 215, 215], 0.45); });
      }
      g.fillStyle = 'rgba(0,0,0,0.75)'; // rejunte fosco
      for (var q = 0; q <= 20; q++) { g.fillRect(q * w / 20 - 0.5, 0, 1, h); g.fillRect(0, q * h / 20 - 0.5, w, 1); }
    }, true);
    specT.repeat.set(2.5, 2.5);
    (function () {
      var geo = new THREE.PlaneGeometry(26, 26, 52, 52), p = geo.attributes.position, ca = new Float32Array(p.count * 3);
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), ly = p.getY(i), z = -ly + ROOF_Z;
        bakeAt(x, 0, z, 0, 1, 0);
        // faixa de luar vindo da lua em direção à câmera
        var lat = (x - 0.227 * (6 - z)) / 3.4, mp = Math.exp(-lat * lat) * 0.32 * c01((9 - z) / 15);
        // sombra suave junto ao parapeito
        var e = c01((Math.min(13 - Math.abs(x), 13 - Math.abs(ly)) - 0.3) / 1.4), ao = 0.52 + 0.48 * e * (2 - e);
        ca[i * 3] = (_bk[0] + mp * 0.75) * ao;
        ca[i * 3 + 1] = (_bk[1] + mp * 0.9) * ao;
        ca[i * 3 + 2] = (_bk[2] + mp * 1.15) * ao;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(ca, 3));
      var floor = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({
        map: tileT, specularMap: specT, specular: 0x7482b4, shininess: 34, vertexColors: true
      }));
      floor.rotation.x = -HP;
      floor.position.set(0, 0.005, ROOF_Z);
      floor.receiveShadow = true; // recebe a sombra dos lutadores
      root.add(floor);
    })();

    // ================= parapeito e grade =================
    var railM = 0x9aa8c8;
    [[0, -13, 26.6, 0.6], [0, 13, 26.6, 0.6], [-13, 0, 0.6, 26], [13, 0, 0.6, 26]].forEach(function (p) {
      BT(p[2], 1.1, p[3], p[0], 0.55, p[1], concrete(0x7484ad), ROOF_Z, 2);
      BT(p[2] + 0.1, 0.1, p[3] + 0.1, p[0], 1.15, p[1], concrete(0x98a6ca), ROOF_Z, 2);  // capa
      BT(p[2] + 0.02, 0.12, p[3] + 0.02, p[0], 0.06, p[1], concrete(0x55638a), ROOF_Z, 2); // rodapé
    });
    for (var pi = -12; pi <= 12; pi += 2) {
      [[pi, -12.8], [pi, 12.8], [-12.8, pi], [12.8, pi]].forEach(function (p) {
        C(0.045, 1.08, p[0], 1.74, p[1], railM, 0.045, 8, ROOF_Z);
        B(0.18, 0.025, 0.18, p[0], 1.212, p[1], 0x6f7da3, ROOF_Z);
        C(0.062, 0.05, p[0], 2.22, p[1], 0x7f8db2, 0.062, 8, ROOF_Z); // luva do corrimão
      });
    }
    [1.45, 1.85].forEach(function (y) {
      [[0, -12.8, 25.6, 0.045], [0, 12.8, 25.6, 0.045], [-12.8, 0, 0.045, 25.6], [12.8, 0, 0.045, 25.6]]
        .forEach(function (p) { BT(p[2], 0.04, p[3], p[0], y, p[1], lam(0xaab8d8), ROOF_Z); });
    });
    [-12.8, 12.8].forEach(function (o) {
      CR(0.04, 25.7, 0, 2.28, o, 0xb4c1df, 0, 0, HP, 10, ROOF_Z);
      CR(0.04, 25.7, o, 2.28, 0, 0xb4c1df, HP, 0, 0, 10, ROOF_Z);
    });

    // ================= casa da escada =================
    var grilleT = canvasTex(128, 64, function (g, w, h) {
      g.fillStyle = '#1a2036'; g.fillRect(0, 0, w, h);
      for (var y = 3; y < h - 3; y += 4) {
        g.fillStyle = '#4a5578'; g.fillRect(3, y, w - 6, 2);
        g.fillStyle = '#0c1020'; g.fillRect(3, y + 2, w - 6, 1);
      }
      g.strokeStyle = '#6d7aa0'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
    });
    var fanT = canvasTex(128, 128, function (g, w, h) {
      g.fillStyle = '#0c1020'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#2f3958'; // pás
      for (var k = 0; k < 4; k++) {
        g.save(); g.translate(64, 64); g.rotate(k * HP + 0.4);
        g.beginPath(); g.ellipse(26, 0, 26, 11, 0.3, 0, 7); g.fill(); g.restore();
      }
      g.strokeStyle = '#6a769c'; g.lineWidth = 2;
      for (var rr = 12; rr < 64; rr += 9) { g.beginPath(); g.arc(64, 64, rr, 0, 7); g.stroke(); }
      g.beginPath(); g.moveTo(0, 64); g.lineTo(w, 64); g.moveTo(64, 0); g.lineTo(64, h); g.stroke();
      g.fillStyle = '#6a769c'; g.beginPath(); g.arc(64, 64, 9, 0, 7); g.fill();
    });
    var grilleMat = texLam('grille', grilleT, 0xffffff), fanMat = texLam('fan', fanT, 0xffffff);
    function acUnit(x, y0, z, oz) {
      [-0.75, 0.75].forEach(function (o) { B(0.12, 0.08, 1.14, x + o, y0 + 0.04, z, 0x1c2236, oz); });
      B(2, 1.1, 1.1, x, y0 + 0.63, z, 0x8a97b9, oz);
      B(2.06, 0.05, 1.16, x, y0 + 1.205, z, 0xa3afcd, oz);
      PL(1.74, 0.78, x, y0 + 0.64, z + 0.552, grilleMat, 0, 0, 0, oz);
      B(0.34, 0.1, 0.004, x + 0.66, y0 + 1.08, z + 0.552, 0xe6ebf5, oz);
      C(0.42, 0.04, x - 0.32, y0 + 1.25, z, fanMat, 0.42, 20, oz);
      C(0.44, 0.02, x - 0.32, y0 + 1.24, z, 0x5d6a8e, 0.44, 20, oz);
      CR(0.032, 0.5, x + 1.07, y0 + 0.34, z - 0.2, 0xc0844f, HP, 0, 0, 8, oz); // cobre
      CR(0.045, 0.5, x + 1.07, y0 + 0.5, z - 0.26, 0x232838, HP, 0, 0, 8, oz);
      if (y0 === 0) floorAO(2.05, 1.15, x, z);
    }
    (function () {
      BT(7, 5, 6, -9.2, 2.5, -9.5, concrete(0x7f8eb5), ROOF_Z, 2);
      BT(7.04, 0.3, 6.04, -9.2, 0.15, -9.5, concrete(0x56638b), ROOF_Z, 2);
      BT(7.4, 0.3, 6.4, -9.2, 5.1, -9.5, concrete(0x5e6c96), ROOF_Z, 2);
      B(7.5, 0.06, 6.5, -9.2, 4.93, -9.5, 0x3a4566, ROOF_Z); // pingadeira
      floorAO(7, 6, -9.2, -9.5, 1.6);
      // porta de aço com almofadas, veneziana, arranhões e chapa de chute
      var doorT = canvasTex(128, 256, function (g, w, h) {
        var r = mkRng(72);
        g.fillStyle = '#5a6c9c'; g.fillRect(0, 0, w, h);
        layer(g, smoothNoise(64, 6, r, 170, 255), w, h, 'multiply', 0.5);
        [[14, 18, 100, 84], [14, 118, 100, 56]].forEach(function (q) {
          g.fillStyle = 'rgba(10,16,36,0.4)'; g.fillRect(q[0], q[1], q[2], q[3]);
          g.fillStyle = 'rgba(200,215,255,0.22)'; g.fillRect(q[0], q[1] + q[3], q[2], 2); g.fillRect(q[0] + q[2], q[1], 2, q[3]);
          g.fillStyle = 'rgba(90,110,160,0.5)'; g.fillRect(q[0] + 4, q[1] + 4, q[2] - 8, q[3] - 8);
        });
        for (var y = 124; y < 170; y += 6) {
          g.fillStyle = 'rgba(8,12,28,0.65)'; g.fillRect(22, y, 84, 3);
          g.fillStyle = 'rgba(190,205,245,0.25)'; g.fillRect(22, y + 3, 84, 1);
        }
        g.fillStyle = '#8f9bbd'; g.fillRect(6, 214, 116, 34);
        for (var i = 0; i < 40; i++) {
          g.fillStyle = 'rgba(230,238,255,' + (0.08 + r() * 0.14) + ')';
          g.fillRect(6 + r() * 100, (r() < 0.5 ? 214 : 60) + r() * 32, 3 + r() * 14, 1);
        }
        for (var k = 0; k < 7; k++) softBlob(g, r() * w, h - r() * 14, 5 + r() * 9, [120, 72, 44], 0.35);
        g.fillStyle = 'rgba(20,26,46,0.8)';
        [[10, 218], [116, 218], [10, 242], [116, 242]].forEach(function (p) { g.fillRect(p[0], p[1], 3, 3); });
      });
      B(1.4, 2.4, 0.06, -9.2, 1.2, -6.47, 0x2c3858, ROOF_Z);
      PL(1.38, 2.36, -9.2, 1.2, -6.435, texLam('door', doorT, 0x9aa6cc), 0, 0, 0, ROOF_Z);
      [-1, 1].forEach(function (sd) { B(0.12, 2.56, 0.14, -9.2 + sd * 0.76, 1.28, -6.45, 0x5e6c96, ROOF_Z); });
      B(1.64, 0.14, 0.14, -9.2, 2.49, -6.45, 0x5e6c96, ROOF_Z);
      B(1.6, 0.05, 0.4, -9.2, 0.025, -6.3, 0x6e7a9a, ROOF_Z); // soleira
      [0.45, 1.2, 2.0].forEach(function (y) { C(0.03, 0.16, -9.86, y, -6.38, 0xb8c3de, 0.03, 8, ROOF_Z); }); // dobradiças
      CR(0.025, 0.16, -8.72, 1.05, -6.36, 0xc9d2e8, 0, 0, HP, 8, ROOF_Z);
      B(0.07, 0.2, 0.04, -8.66, 1.05, -6.41, 0xc9d2e8, ROOF_Z);
      // marquise com mãos-francesas + luminária quente
      BT(2.2, 0.1, 0.95, -9.2, 3.3, -6.03, concrete(0x7887b0), ROOF_Z, 2);
      [-1, 1].forEach(function (sd) {
        var bx = -9.2 + sd * 0.95;
        SEG([bx, 2.85, -6.48 + ROOF_Z], [bx, 3.25, -5.7 + ROOF_Z], 0.025, 0x3a4566, 6);
      });
      E(0.5, 0.22, 0.26, -9.2, 2.9, -6.36, 0xffd9a0, ROOF_Z);
      B(0.6, 0.06, 0.34, -9.2, 3.045, -6.34, 0x252c42, ROOF_Z);
      [-0.18, 0, 0.18].forEach(function (o) { B(0.02, 0.24, 0.02, -9.2 + o, 2.9, -6.22, 0x252c42, ROOF_Z); }); // gradinha
      glowQuad(-9.2, 2.85, -6.15 + ROOF_Z, 1.7, 1.2, 0xffb060, 0.42, 0);
      wallCard(3.4, 2.7, -9.2, 1.9, -6.36, 0x7a4e22);
      floorCard(4.2, 3.4, -9.2, -4.8, 0x6e451e);
      // janela acesa com cortina de pregas (ninguém dentro)
      var winT = canvasTex(128, 128, function (g, w, h) {
        var gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#ffdca2'); gr.addColorStop(1, '#dd9a55');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        [[0, 46], [88, 40]].forEach(function (q) {
          for (var x = 0; x < q[1]; x += 8) {
            var fg = g.createLinearGradient(q[0] + x, 0, q[0] + x + 8, 0);
            fg.addColorStop(0, '#a8602e'); fg.addColorStop(0.5, '#e0a060'); fg.addColorStop(1, '#98542a');
            g.fillStyle = fg; g.fillRect(q[0] + x, 6, 8, h - 6);
          }
        });
        g.fillStyle = '#4a3a30'; g.fillRect(0, 3, w, 4);
        g.fillStyle = '#3a3448'; g.fillRect(62, 0, 4, h); g.fillRect(0, 62, w, 4);
      });
      B(1.12, 0.92, 0.08, -11.4, 3.3, -6.47, 0x5e6c96, ROOF_Z);
      PL(1.0, 0.8, -11.4, 3.3, -6.425, new THREE.MeshBasicMaterial({ map: winT }), 0, 0, 0, ROOF_Z);
      B(1.2, 0.06, 0.18, -11.4, 2.84, -6.42, 0x98a6ca, ROOF_Z);
      wallCard(2.2, 1.8, -11.4, 3.1, -6.42, 0x4c3016);
      // veneziana, eletroduto, quadro elétrico e calha
      PL(0.9, 0.45, -7.35, 4.1, -6.49, grilleMat, 0, 0, 0, ROOF_Z);
      C(0.04, 4.9, -6.15, 2.45, -6.44, 0x4a5576, 0.04, 8, ROOF_Z);
      [0.6, 1.9, 3.2, 4.4].forEach(function (y) { B(0.14, 0.04, 0.08, -6.15, y, -6.46, 0x6e7a9a, ROOF_Z); });
      B(0.42, 0.56, 0.14, -6.5, 1.55, -6.42, 0x4a5576, ROOF_Z);
      B(0.36, 0.5, 0.02, -6.5, 1.55, -6.345, 0x5d6a8e, ROOF_Z);
      B(0.3, 0.08, 0.02, -6.5, 1.7, -6.33, 0xf0d050, ROOF_Z);
      SEG([-6.15, 3.6, -6.44 + ROOF_Z], [-8.1, 3.6, -6.44 + ROOF_Z], 0.025, 0x4a5576, 6);
      C(0.06, 4.85, -12.5, 2.45, -6.42, 0x65729a, 0.06, 10, ROOF_Z);
      // escada externa com focinho e corrimão
      var stepM = concrete(0x8494bb);
      for (var st = 0; st < 5; st++) {
        var sz = -5.2 - st * 1.1, sh = 0.5 * (st + 1);
        BT(1.6, sh, 1.1, -5.6, sh / 2, sz, stepM, ROOF_Z, 1.5);
        B(1.6, 0.035, 0.07, -5.6, sh - 0.0175, sz + 0.52, 0xb2bedc, ROOF_Z);
        C(0.025, 0.9, -4.86, sh + 0.45, sz, railM, 0.025, 6, ROOF_Z);
      }
      SEG([-4.86, 1.4, -5.05 + ROOF_Z], [-4.86, 3.42, -9.75 + ROOF_Z], 0.03, 0xb4c1df, 8);
      floorAO(1.6, 5.5, -5.6, -7.4);
      // teto: ar-condicionados, antena com farol e mastros dos cordões
      acUnit(-11, 5.25, -9.5, ROOF_Z); acUnit(-8.6, 5.25, -9.5, ROOF_Z);
      C(0.05, 2.85, -7.3, 6.675, -9.5, 0x9aa8c8, 0.05, 8, ROOF_Z);
      [[0.8, 7.0], [0.6, 7.35], [0.4, 7.7]].forEach(function (a) { B(a[0], 0.03, 0.03, -7.3, a[1], -9.5, 0x9aa8c8, ROOF_Z); });
      [[-7.9, -9], [-6.7, -9], [-7.3, -10.2]].forEach(function (a) { // estais
        SEG([-7.3, 6.9, -9.5 + ROOF_Z], [a[0], 5.25, a[1] + ROOF_Z], 0.01, 0x6f7da3, 4);
      });
      B(0.18, 0.06, 0.18, -7.3, 8.12, -9.5, 0x1c2034, ROOF_Z);
      push(new THREE.SphereGeometry(0.12, 12, 8), beaconMat, -7.3, 8.25, -9.5 + ROOF_Z);
      C(0.035, 0.45, -8.5, 5.47, -7, 0x20263c, 0.035, 6, ROOF_Z);
      C(0.035, 0.35, -5.6, 5.42, -11.5, 0x20263c, 0.035, 6, ROOF_Z);
    })();
    var stageBeaconGlow = pointsOf([-7.3, 8.25, -9.5 + ROOF_Z], colArr(0xff3030, 1, 1), glowPtsMat(3.2, 1));

    // ar-condicionados do fundo + tubulação no parapeito
    for (var ai = 0; ai < 4; ai++) acUnit(0.6 + ai * 2.55, 0, -12, ROOF_Z);
    CR(0.05, 10.4, 5.4, 0.95, -12.62, 0x65729a, 0, 0, HP, 8, ROOF_Z);
    for (var ab = 0; ab < 5; ab++) B(0.05, 0.16, 0.1, 0.8 + ab * 2.3, 0.95, -12.66, 0x3a4566, ROOF_Z);

    // ================= vending machines (vitrine com fundo de verdade) =================
    var glassMat = new THREE.MeshBasicMaterial({
      map: canvasTex(64, 64, function (g, w, h) {
        g.clearRect(0, 0, w, h);
        g.fillStyle = 'rgba(200,225,255,0.13)';
        g.beginPath(); g.moveTo(6, h); g.lineTo(34, 0); g.lineTo(46, 0); g.lineTo(18, h); g.fill();
        g.beginPath(); g.moveTo(26, h); g.lineTo(54, 0); g.lineTo(58, 0); g.lineTo(30, h); g.fill();
      }),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    });
    glassMat.userData.ro = RO.card;
    function vendTex(hue, label) {
      var c = rgbOf(hue);
      return canvasTex(256, 512, function (g, w, h) {
        g.fillStyle = '#151c33'; g.fillRect(0, 0, w, h);
        var hg = g.createLinearGradient(0, 8, 0, 60);
        hg.addColorStop(0, rgba(c, 1)); hg.addColorStop(1, rgba(c, 0.66));
        g.fillStyle = hg; g.fillRect(8, 8, w - 16, 52);
        g.fillStyle = 'rgba(255,255,255,0.95)'; g.font = 'bold 30px sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, w / 2, 35);
        // painel de luz do fundo da vitrine + segunda fileira em penumbra
        var pg = g.createLinearGradient(0, 68, 0, 332);
        pg.addColorStop(0, '#e6f1f8'); pg.addColorStop(1, rgba(c, 0.8));
        g.fillStyle = pg; g.fillRect(0, 68, w, 264);
        for (var row = 0; row < 3; row++) for (var k = 0; k < 7; k++) {
          g.fillStyle = 'rgba(40,56,96,0.28)'; g.fillRect(10 + k * 35, 106 + row * 85, 20, 40);
        }
        // botões, painel de moedas e boca de retirada
        for (var bb = 0; bb < 6; bb++) { g.fillStyle = rgba(c, 0.85); g.fillRect(24 + bb * 36, 346, 22, 12); }
        g.fillStyle = '#0d1224'; g.fillRect(12, 372, w - 24, 128);
        g.fillStyle = '#2a3352'; g.fillRect(170, 384, 66, 70);
        g.fillStyle = '#7ef0ff'; g.fillRect(178, 392, 50, 14);
        g.fillStyle = '#10333c'; g.font = 'bold 12px monospace'; g.fillText('120', 203, 400);
        g.fillStyle = '#0a0d18'; g.fillRect(184, 416, 8, 26); g.fillRect(206, 420, 20, 20);
        g.fillStyle = '#05070e'; g.fillRect(26, 432, 132, 52);
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(26, 432, 132, 3);
        g.strokeStyle = rgba(c, 0.6); g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8);
      });
    }
    [[-3, '#40e0ff', '\u3064\u3081\u305f\u301c\u3044', 0x1e8ea8, 0x2f7f96],            // つめた〜い
      [-1.4, '#ff6f9c', '\u3042\u3063\u305f\u304b\u301c\u3044', 0xa83a62, 0x96445a]]   // あったか〜い
      .forEach(function (p, i) {
        var x = p[0], r = mkRng(300 + i), Z = -12.2, body = 0x2f3c66;
        var vm = new THREE.MeshBasicMaterial({ map: vendTex(p[1], p[2]), color: 0xf0f0f0 });
        function face(w, h, y, z, py0, py1) {
          push(uvRect(new THREE.PlaneGeometry(w, h), 0, 1 - py1 / 512, 1, 1 - py0 / 512), vm, x, y, z + ROOF_Z);
        }
        // corpo oco: base, topo, laterais e fundo da vitrine
        B(1.3, 0.86, 1, x, 0.43, Z, body, ROOF_Z);
        B(1.3, 0.36, 1, x, 2.22, Z, body, ROOF_Z);
        [-1, 1].forEach(function (sd) {
          B(0.12, 1.18, 1, x + sd * 0.59, 1.45, Z, body, ROOF_Z);
          B(0.01, 2.2, 0.86, x + sd * 0.655, 1.25, Z, p[3], ROOF_Z);
          B(0.03, 1.2, 0.03, x + sd * 0.545, 1.45, -11.69, 0xb8c6e4, ROOF_Z);
        });
        B(1.06, 1.18, 0.62, x, 1.45, -12.39, body, ROOF_Z);
        B(1.34, 0.06, 1.04, x, 2.43, Z, 0x232c4a, ROOF_Z);
        [0.855, 2.045].forEach(function (y) { B(1.12, 0.03, 0.03, x, y, -11.69, 0xb8c6e4, ROOF_Z); });
        face(1.22, 0.305, 2.2, -11.694, 0, 68);
        face(1.06, 1.18, 1.45, -12.075, 68, 332);
        face(1.22, 0.809, 0.4545, -11.694, 332, 512);
        E(1.0, 0.03, 0.05, x, 2.015, -11.8, 0xeaf6ff, ROOF_Z); // tubo de luz interno
        // prateleiras com latas e garrafas modeladas
        var prods = [0xd8403a, 0x2a74cc, 0xe0b22e, 0x3aa662, 0xdc70a2, 0xe8ecf4, 0x8e5428, 0x2a3c80];
        [0.885, 1.27, 1.655].forEach(function (sy) {
          B(1.06, 0.025, 0.34, x, sy, -11.9, shd(0x9fb0cc), ROOF_Z);
          E(1.06, 0.05, 0.012, x, sy + 0.005, -11.728, 0x20283f, ROOF_Z);
          for (var k = 0; k < 6; k++) {
            var px = x - 0.43 + k * 0.172, pc = shd(prods[(r() * prods.length) | 0]), y0 = sy + 0.013;
            if (r() < 0.55) {
              C(0.05, 0.19, px, y0 + 0.095, -11.86, pc, 0.05, 10, ROOF_Z);
              C(0.05, 0.05, px, y0 + 0.215, -11.86, pc, 0.02, 10, ROOF_Z);
              C(0.024, 0.03, px, y0 + 0.255, -11.86, shd(0xf4f6fa), 0.024, 8, ROOF_Z);
              C(0.0515, 0.06, px, y0 + 0.1, -11.86, shd(0xeef2f8), 0.0515, 10, ROOF_Z);
            } else {
              C(0.055, 0.18, px, y0 + 0.09, -11.86, pc, 0.055, 10, ROOF_Z);
              C(0.048, 0.012, px, y0 + 0.186, -11.86, shd(0xc8ccd8), 0.048, 10, ROOF_Z);
              C(0.0565, 0.03, px, y0 + 0.12, -11.86, shd(0xeef2f8), 0.0565, 10, ROOF_Z);
            }
            E(0.05, 0.016, 0.006, px, sy + 0.005, -11.72, r() < 0.85 ? 0x4fe08a : 0xe85050, ROOF_Z);
          }
        });
        PL(1.06, 1.18, x, 1.45, -11.705, glassMat, 0, 0, 0, ROOF_Z);
        B(0.62, 0.24, 0.05, x - 0.12, 0.37, -11.69, 0x05070e, ROOF_Z); // aba da retirada
        B(0.62, 0.02, 0.07, x - 0.12, 0.495, -11.68, 0x8a97b9, ROOF_Z);
        floorAO(1.3, 1, x, Z, 0.5);
        floorCard(2.0, 1.7, x, -10.8, p[4]);
        floorCard(1.0, 3.0, x, -10.15, p[4], 's');
        glowQuad(x, 1.45, -11.5 + ROOF_Z, 2.7, 3.1, hexNum(p[1]), 0.13, 0);
      });
    // lixeira de reciclagem
    B(0.46, 0.86, 0.46, -4.1, 0.43, -12.4, 0x3a5a8a, ROOF_Z);
    B(0.48, 0.05, 0.48, -4.1, 0.885, -12.4, 0x253a5c, ROOF_Z);
    C(0.1, 0.012, -4.1, 0.912, -12.4, 0x05070e, 0.1, 12, ROOF_Z);
    B(0.36, 0.3, 0.01, -4.1, 0.5, -12.166, 0x4f74a8, ROOF_Z);
    floorAO(0.46, 0.46, -4.1, -12.4, 0.4);

    tank(9.2, 0, -8.6, 1.05, ROOF_Z, true);

// ================= lateral esquerda e frente direita =================
    var crateT = canvasTex(256, 256, function (g, w, h) {
      var r = mkRng(32);
      for (var p = 0; p < 4; p++) {
        g.fillStyle = rgba([184, 149, 106], 0.82 + r() * 0.28); g.fillRect(0, p * 64, w, 64);
        for (var k = 0; k < 12; k++) { // veios
          g.strokeStyle = 'rgba(90,60,30,0.18)'; g.lineWidth = 1;
          var yy = p * 64 + 6 + r() * 52;
          g.beginPath(); g.moveTo(0, yy);
          for (var x = 0; x <= w; x += 32) g.lineTo(x, yy + (r() - 0.5) * 4);
          g.stroke();
        }
        if (r() < 0.7) softBlob(g, 40 + r() * 170, p * 64 + 32, 5 + r() * 4, [80, 48, 22], 0.6); // nó
        g.fillStyle = 'rgba(40,24,10,0.7)'; g.fillRect(0, p * 64, w, 2.5);
      }
      g.fillStyle = 'rgba(104,70,38,0.9)'; // moldura e travessa
      g.fillRect(0, 0, w, 24); g.fillRect(0, h - 24, w, 24); g.fillRect(0, 0, 24, h); g.fillRect(w - 24, 0, 24, h);
      g.save(); g.translate(w / 2, h / 2); g.rotate(-PI / 4); g.fillRect(-150, -12, 300, 24); g.restore();
      g.strokeStyle = 'rgba(30,18,8,0.6)'; g.lineWidth = 2;
      g.strokeRect(24, 24, w - 48, h - 48); g.strokeRect(1, 1, w - 2, h - 2);
      g.fillStyle = '#2a2a2a';
      [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12], [12, h / 2], [w - 12, h / 2]].forEach(function (n) {
        g.fillRect(n[0] - 2, n[1] - 2, 4, 4);
      });
      layer(g, smoothNoise(128, 6, r, 165, 255), w, h, 'multiply', 0.42);
    });
    [[1.4, 1.2, 1.4, -11.2, 0.6, -4.5, 0xffffff, 0], [1.2, 1, 1.2, -11.1, 1.7, -4.5, 0xe8dccb, 0.14],
      [1.3, 1, 1.3, -11.3, 0.5, -2.6, 0xd2c2ae, -0.08]].forEach(function (c) {
      BR(c[0], c[1], c[2], c[3], c[4], c[5], texLam('crate', crateT, c[6]), 0, c[7], 0, ROOF_Z);
      if (c[4] < 1) floorAO(c[0], c[2], c[3], c[5]);
    });
    var barrelT = canvasTex(256, 128, function (g, w, h) {
      var r = mkRng(33);
      g.fillStyle = '#4b77a4'; g.fillRect(0, 0, w, h);
      layer(g, smoothNoise(128, 8, r, 165, 255), w, h, 'multiply', 0.48);
      [h / 3, 2 * h / 3].forEach(function (y) {
        g.fillStyle = 'rgba(15,25,45,0.55)'; g.fillRect(0, y - 3, w, 4);
        g.fillStyle = 'rgba(200,220,255,0.3)'; g.fillRect(0, y + 1, w, 2);
      });
      g.fillStyle = 'rgba(20,30,50,0.6)'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5);
      for (var i = 0; i < 70; i++) {
        g.fillStyle = 'rgba(220,230,255,' + (0.1 + r() * 0.15) + ')';
        g.fillRect(r() * w, r() * h, 2 + r() * 10, 1);
      }
      for (var j = 0; j < 12; j++) softBlob(g, r() * w, h - r() * 20, 6 + r() * 12, [120, 70, 40], 0.32);
      g.fillStyle = 'rgba(240,240,235,0.8)'; g.fillRect(40, 54, 50, 26);
      g.fillStyle = 'rgba(30,30,40,0.6)'; g.fillRect(46, 60, 38, 3); g.fillRect(46, 67, 30, 3);
    });
    [[-11.4, 0xffffff], [-10.45, 0xd8c8b8], [-9.5, 0xc4dcd4]].forEach(function (q, i) {
      var bx = q[0], g = new THREE.CylinderGeometry(0.5, 0.5, 1.1, 20);
      push(g, texLam('barrel', barrelT, q[1]), bx, 0.55, -0.8 + ROOF_Z, 0, i * 1.9, 0); // cada um virado p/ um lado
      C(0.47, 0.02, bx, 1.105, -0.8, 0x3a4f70, 0.47, 18, ROOF_Z);
      [1.1, 0.74, 0.37].forEach(function (y) {
        push(new THREE.TorusGeometry(y > 1 ? 0.48 : 0.505, 0.022, 6, 22), lam(0x35506f), bx, y, -0.8 + ROOF_Z, HP, 0, 0);
      });
      C(0.05, 0.03, bx + 0.22, 1.12, -0.92, 0x23324c, 0.05, 8, ROOF_Z);
      floorAO(0.9, 0.9, bx, -0.8, 0.6);
    });
    // rolo de corda com voltas
    [[0.45, 0.07], [0.43, 0.2], [0.4, 0.32]].forEach(function (q, i) {
      push(new THREE.TorusGeometry(q[0], 0.07, 8, 22), lam(i % 2 ? 0xa88a4e : 0xb89a5a), -9.7, q[1], -2.4 + ROOF_Z, HP, 0, i * 0.3);
    });
    SEG([-9.3, 0.04, -2.3 + ROOF_Z], [-8.8, 0.04, -2.7 + ROOF_Z], 0.035, 0xb89a5a, 6);
    floorAO(0.9, 0.9, -9.7, -2.4, 0.5);
    // lona amarrada sobre palete
    var tarpT = canvasTex(256, 128, function (g, w, h) {
      var r = mkRng(34);
      g.fillStyle = '#3468ad'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.05)'; // trama
      for (var y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
      for (var i = 0; i < 26; i++) {
        g.save(); g.translate(r() * w, h / 2); g.rotate((r() - 0.5) * 0.9);
        g.fillStyle = 'rgba(10,25,60,0.28)'; g.fillRect(-2, -h, 3, h * 2);
        g.fillStyle = 'rgba(170,200,255,0.18)'; g.fillRect(2, -h, 2, h * 2);
        g.restore();
      }
      g.fillStyle = '#c9d2e0';
      for (var k = 10; k < w; k += 40) { g.fillRect(k, 4, 5, 5); g.fillRect(k, h - 9, 5, 5); }
    });
    var woodC = texLam('crate', crateT, 0xc8b49a);
    B(3, 0.14, 2, 8.5, 0.07, 6, woodC, ROOF_Z);
    (function () { // volume irregular por baixo da lona
      var g = new THREE.BoxGeometry(2.9, 0.46, 1.9, 14, 3, 10), p = g.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        if (y > 0) p.setY(i, y - 0.09 * (0.5 + 0.5 * Math.sin(x * 3.1 + 1) * Math.cos(z * 3.7)));
        else { p.setX(i, x * (1 + 0.012 * Math.sin(z * 11))); p.setZ(i, z * (1 + 0.016 * Math.sin(x * 9))); }
      }
      g.computeVertexNormals();
      push(g, texLam('tarp', tarpT, 0xffffff), 8.5, 0.37, 6 + ROOF_Z);
    })();
    [-0.9, 0.9].forEach(function (o) { B(0.05, 0.48, 1.95, 8.5 + o, 0.37, 6, 0xb89a5a, ROOF_Z); });
    B(2.95, 0.48, 0.05, 8.5, 0.37, 6, 0xb89a5a, ROOF_Z);
    floorAO(3, 2, 8.5, 6);
    [0, 0.25].forEach(function (pb) { // paletes
      [-0.8, 0, 0.8].forEach(function (o) { BT(0.16, 0.17, 1.4, 5.5 + o, pb + 0.085, 10.2, woodC, ROOF_Z, 1); });
      for (var k = 0; k < 6; k++) BT(2, 0.045, 0.18, 5.5, pb + 0.2, 9.59 + k * 0.244, woodC, ROOF_Z, 1);
    });
    floorAO(2, 1.4, 5.5, 10.2);

    // ================= varal com roupas ao vento =================
    var clothT = canvasTex(640, 128, function (g, w, h) {
      var cw = w / 5, cols = ['#e8eefc', '#9fc8ff', '#ffb3c8', '#fff0b0', '#cfe8d8'], x, f;
      function P(x0, pts) {
        g.beginPath();
        pts.forEach(function (p, i) { if (i) g.lineTo(x0 + p[0], p[1]); else g.moveTo(x0 + p[0], p[1]); });
        g.closePath(); g.fill();
      }
      function shade(x0) { // dobras só sobre o tecido
        g.save(); g.globalCompositeOperation = 'source-atop';
        for (var k = 0; k < 5; k++) {
          var gx = x0 + 8 + k * 23, gr = g.createLinearGradient(gx, 0, gx + 20, 0);
          gr.addColorStop(0, 'rgba(0,0,20,0)'); gr.addColorStop(0.5, 'rgba(0,0,30,0.17)'); gr.addColorStop(1, 'rgba(0,0,20,0)');
          g.fillStyle = gr; g.fillRect(gx, 0, 20, h);
        }
        g.restore();
      }
      g.clearRect(0, 0, w, h);
      x = 0; g.fillStyle = cols[0]; // camiseta
      P(x, [[38, 4], [90, 4], [124, 28], [110, 46], [98, 36], [98, 124], [30, 124], [30, 36], [18, 46], [4, 28]]);
      g.fillStyle = '#5a7ad0'; g.fillRect(x + 30, 60, 68, 10);
      g.fillStyle = '#b8c2dc'; g.beginPath(); g.arc(x + 64, 4, 14, 0, PI); g.fill(); shade(x);
      x = cw; g.fillStyle = cols[1]; g.fillRect(x + 10, 2, cw - 20, 114); // toalha com franja
      g.fillStyle = '#ffffff'; g.fillRect(x + 10, 20, cw - 20, 6); g.fillRect(x + 10, 92, cw - 20, 6);
      g.fillStyle = cols[1]; for (f = x + 12; f < x + cw - 12; f += 5) g.fillRect(f, 116, 3, 10);
      shade(x);
      x = 2 * cw; g.fillStyle = cols[2]; // calça de pijama
      P(x, [[22, 2], [106, 2], [112, 124], [72, 124], [64, 40], [56, 124], [16, 124]]);
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x + 22, 2, 84, 8); shade(x);
      x = 3 * cw; g.fillStyle = cols[3]; // vestido de bolinhas
      P(x, [[46, 2], [82, 2], [88, 30], [120, 124], [8, 124], [40, 30]]);
      g.fillStyle = '#f2a640';
      for (f = 0; f < 26; f++) { g.beginPath(); g.arc(x + 34 + (f * 37) % 60, 34 + (f * 23) % 86, 3, 0, 7); g.fill(); }
      shade(x);
      x = 4 * cw; g.fillStyle = cols[4]; g.fillRect(x + 8, 2, cw - 16, 120); // toalhinha
      g.strokeStyle = '#8fbfa8'; g.lineWidth = 5; g.strokeRect(x + 16, 12, cw - 32, 100); shade(x);
    });
    var CLx = 10.5, CLz0 = -9.5, CLz1 = -0.8;
    function lineY(zz) { var t = (zz - CLz0) / (CLz1 - CLz0); return 3.12 - 0.64 * t * (1 - t); }
    [CLz0, CLz1].forEach(function (zz) {
      C(0.05, 3.2, CLx, 1.6, zz, railM, 0.05, 8, ROOF_Z);
      BT(0.34, 0.18, 0.34, CLx, 0.09, zz, concrete(0x6a78a0), ROOF_Z, 1);
      B(0.04, 0.04, 0.34, CLx, 3.14, zz, railM, ROOF_Z);
      floorAO(0.34, 0.34, CLx, zz, 0.4);
    });
    for (var ls = 0; ls < 12; ls++) {
      var za = CLz0 + (CLz1 - CLz0) * ls / 12, zb = CLz0 + (CLz1 - CLz0) * (ls + 1) / 12;
      SEG([CLx, lineY(za), za + ROOF_Z], [CLx, lineY(zb), zb + ROOF_Z], 0.012, 0xcfd8f0, 5);
    }
    var clothGeos = [], clothFall = [], clothPh = [];
    [[0.8, 0.86], [0.7, 1.1], [0.62, 1.0], [0.72, 1.05], [0.6, 0.62]].forEach(function (gd, ci) {
      var gz = -8.7 + ci * 1.6, gtop = lineY(gz) - 0.01, ph = 1 + ci * 1.7;
      var g = uvRect(new THREE.PlaneGeometry(gd[0], gd[1], 6, 6), ci / 5 + 0.002, 0, (ci + 1) / 5 - 0.002, 1);
      g.rotateY(HP);
      g.translate(CLx, gtop - gd[1] / 2, gz + ROOF_Z);
      var p = g.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var fall = (gtop - p.getY(i)) / gd[1];
        p.setX(i, p.getX(i) + 0.035 * fall * Math.sin(p.getZ(i) * 15 + ph)); // pregas do caimento
        clothFall.push(fall); clothPh.push(ph);
      }
      g.computeVertexNormals();
      clothGeos.push(g);
      [-1, 1].forEach(function (sd) { B(0.03, 0.08, 0.03, CLx, gtop, gz + sd * gd[0] * 0.3, 0xd8b98a, ROOF_Z); });
    });
    var cloth = new THREE.Mesh(mergeGeos(clothGeos, true),
      new THREE.MeshLambertMaterial({ map: clothT, side: THREE.DoubleSide, alphaTest: 0.5 }));
    cloth.frustumCulled = false;
    root.add(cloth);
    var clothAttr = cloth.geometry.attributes.position, clothBase = clothAttr.array.slice();

    // ================= jardineiras =================
    var leafT = canvasTex(128, 128, function (g, w, h) {
      var r = mkRng(35);
      g.fillStyle = '#7c8c7c'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 460; i++) {
        var l = r();
        g.fillStyle = l < 0.45 ? 'rgba(16,34,26,0.6)' : l < 0.82 ? 'rgba(150,200,170,0.45)' : 'rgba(230,255,235,0.35)';
        g.save(); g.translate(r() * w, r() * h); g.rotate(r() * PI);
        g.beginPath(); g.ellipse(0, 0, 5, 2.2, 0, 0, 7); g.fill(); g.restore();
      }
    });
    leafT.repeat.set(3, 2);
    var tuftT = canvasTex(64, 64, function (g, w, h) { // tufo de folhas recortado
      g.clearRect(0, 0, w, h);
      for (var k = 0; k < 7; k++) {
        var a = -HP + (k - 3) * 0.55, L = 28 - Math.abs(k - 3) * 2.5;
        g.save(); g.translate(32, 42); g.rotate(a);
        g.fillStyle = k % 2 ? '#c4dcc8' : '#93b09c';
        g.beginPath(); g.ellipse(L / 2, 0, L / 2, 4.6, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(40,70,54,0.7)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(L - 2, 0); g.stroke();
        g.restore();
      }
    });
    var bushCol = [0x3f746f, 0x54998c, 0x639765], flowerCol = [0xff8fb8, 0xfff2c8, 0xffd04a];
    var tuftX = { alphaTest: 0.5, side: THREE.DoubleSide };
    var _zAx = new THREE.Vector3(0, 0, 1);
    function outCard(w, x, y, z, dx, dy, dz, mat) { // folha virada p/ fora, com normal suave
      var g = new THREE.PlaneGeometry(w, w), n = g.attributes.normal;
      g.rotateZ(rd() * 6.28);
      _dir.set(dx, dy, dz).normalize();
      _q2.setFromUnitVectors(_zAx, _dir);
      _m2.makeRotationFromQuaternion(_q2);
      g.applyMatrix4(_m2);
      for (var i = 0; i < n.count; i++) n.setXYZ(i, _dir.x, _dir.y, _dir.z);
      push(g, mat, x, y, z);
    }
    function bush(x, y, z, rad, col, tufts) {
      var g = new THREE.SphereGeometry(rad, 12, 9), p = g.attributes.position, sd = rd() * 10;
      for (var i = 0; i < p.count; i++) {
        var X = p.getX(i), Y = p.getY(i), Z = p.getZ(i);
        var dd = 1 + 0.14 * Math.sin(X * 7 + sd) * Math.sin(Y * 6 + sd * 1.3) * Math.sin(Z * 8 + sd * 0.7)
          + 0.07 * Math.sin(X * 17 + Y * 13 + Z * 11 + sd);
        p.setXYZ(i, X * dd, Y * dd * 0.84, Z * dd);
      }
      g.computeVertexNormals();
      push(g, texLam('bush', leafT, col), x, y, z + ROOF_Z);
      for (var k = 0; k < tufts; k++) {
        var a = rd() * 6.283, e = -0.15 + rd() * 1.5, ce = Math.cos(e), dx = Math.cos(a) * ce, dy = Math.sin(e), dz = Math.sin(a) * ce;
        outCard(0.3 + rd() * 0.16, x + dx * rad * 0.98, y + dy * rad * 0.84, z + dz * rad * 0.98 + ROOF_Z,
          dx + (rd() - 0.5) * 0.8, dy + 0.3, dz + (rd() - 0.5) * 0.8, texLam('tuft', tuftT, bushCol[(rd() * 3) | 0], tuftX));
      }
    }
    [[12, -4, 1, 5], [12, 3.5, 1, 5], [12, 9, 1, 3], [-3, 11.8, 4, 1], [3.5, 11.8, 4, 1], [-9, 12, 3.5, 1]].forEach(function (p) {
      var rim = 0x98a6ca, X = p[0], Z = p[1], w = p[2], d = p[3];
      BT(w, 0.7, d, X, 0.35, Z, concrete(0x7f91ba), ROOF_Z, 1.2);
      [-1, 1].forEach(function (sd) {
        B(w + 0.06, 0.06, 0.1, X, 0.73, Z + sd * (d / 2 - 0.02), rim, ROOF_Z);
        B(0.1, 0.06, d - 0.08, X + sd * (w / 2 - 0.02), 0.73, Z, rim, ROOF_Z);
      });
      B(w - 0.2, 0.06, d - 0.2, X, 0.7, Z, 0x2a2322, ROOF_Z);
      floorAO(w, d, X, Z, 0.7);
      var n = Math.max(w, d) | 0, ax = w > d, gap = (Math.max(w, d) - 1) / Math.max(1, n - 1);
      for (var i = 0; i < n; i++) {
        var o = (i - (n - 1) / 2) * gap, bx = X + (ax ? o : 0), bz = Z + (ax ? 0 : o), br = 0.44 + rd() * 0.16;
        bush(bx, 1.02, bz, br, bushCol[(rd() * 2) | 0], 16);
        if (i < n - 1) bush(bx + (ax ? gap / 2 : 0.05), 0.9, bz + (ax ? 0.05 : gap / 2), br * 0.62, bushCol[2], 7);
        if (rd() < 0.5) {
          var fc = lam(flowerCol[(rd() * 3) | 0]);
          for (var fl = 0; fl < 5; fl++) { // flores sobre a copa
            var fa = rd() * 2 * PI, fe = 0.6 + rd() * 0.8, cf = Math.cos(fe);
            var fx = bx + Math.cos(fa) * cf * br, fy = 1.02 + Math.sin(fe) * br * 0.88, fz = bz + Math.sin(fa) * cf * br + ROOF_Z;
            var fg = new THREE.SphereGeometry(0.06, 7, 4);
            fg.scale(1, 0.55, 1);
            push(fg, fc, fx, fy, fz);
            push(new THREE.SphereGeometry(0.022, 5, 3), lam(0xffe9a0), fx, fy + 0.03, fz);
          }
        }
      }
    });

    // ================= postes e cordões (só no perímetro) =================
    var bulbPos = [], bulbCol = [], bulbPh = [], headPos = [];
    [[-11.5, 11.5], [11.5, 11.5], [11.5, -11.5], [-11.5, 0]].forEach(function (p) {
      C(0.08, 5.5, p[0], 2.75, p[1], 0x2a3150, 0.07, 10, ROOF_Z);
      C(0.13, 0.5, p[0], 0.25, p[1], 0x1c2238, 0.1, 10, ROOF_Z);
      B(0.34, 0.06, 0.34, p[0], 0.03, p[1], 0x161a2a, ROOF_Z);
      C(0.11, 0.12, p[0], 5.45, p[1], 0x161a2a, 0.11, 10, ROOF_Z);
      push(new THREE.SphereGeometry(0.2, 14, 10), bulbMat, p[0], 5.62, p[1] + ROOF_Z);
      CONE(0.3, 0.18, p[0], 5.88, p[1], 0x161a2a, 14, ROOF_Z);
      floorAO(0.34, 0.34, p[0], p[1], 0.5);
      headPos.push(p[0], 5.62, p[1] + ROOF_Z);
    });
    function stringLights(a, b) {
      var prev = null;
      for (var i = 0; i <= 16; i++) {
        var t = i / 16, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t + ROOF_Z;
        var y = a[1] + (b[1] - a[1]) * t - 1.5 * t * (1 - t);
        if (prev) SEG(prev, [x, y, z], 0.012, 0x141a30, 4);
        prev = [x, y, z];
        if (i > 0 && i < 16) {
          push(new THREE.SphereGeometry(0.075, 8, 6), bulbMat, x, y - 0.12, z);
          C(0.03, 0.07, x, y - 0.035, z, 0x161a2a, 0.03, 6);
          var bc = new THREE.Color(rd() < 0.85 ? 0xffc46e : 0xffe2a8);
          bulbPos.push(x, y - 0.12, z); bulbCol.push(bc.r, bc.g, bc.b); bulbPh.push(rd() * 6.283);
        }
      }
    }
    stringLights([11.5, 5.5, 11.5], [11.5, 5.5, -11.5]);
    stringLights([-11.5, 5.5, 11.5], [-11.5, 5.5, 0]);
    stringLights([11.5, 5.5, -11.5], [-5.6, 5.55, -11.5]); // presa no mastro da casa
    stringLights([-11.5, 5.5, 0], [-8.5, 5.65, -7]);       // presa no mastro da casa
    var bulbGlow = pointsOf(bulbPos, bulbCol.slice(), glowPtsMat(1.4, 0.66));
    pointsOf(headPos, colArr(0xffcf86, 4, 1), glowPtsMat(3.2, 0.58));

    // ================= ralos, poças e folhas nas bordas =================
    var drainMat = texLam('drain', canvasTex(64, 32, function (g, w, h) {
      g.fillStyle = '#4a5678'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#05080f'; for (var x = 5; x < w - 4; x += 6) g.fillRect(x, 5, 3, h - 10);
    }), 0xffffff);
    [[-7.6, -4.4], [4, -10.7], [11, 0.2], [-11, 5]].forEach(function (p) { // rentes ao piso
      PL(1.2, 0.6, p[0], 0.014, p[1], drainMat, -HP, 0, 0, ROOF_Z);
    });
    var puddleMat = new THREE.MeshPhongMaterial({
      map: canvasTex(128, 128, function (g, w, h) {
        var r = mkRng(36);
        g.clearRect(0, 0, w, h);
        for (var i = 0; i < 10; i++) softBlob(g, 40 + r() * 48, 40 + r() * 48, 18 + r() * 24, [255, 255, 255], 0.75);
      }),
      color: 0x1c2a54, specular: 0xaab8e8, shininess: 90, transparent: true, opacity: 0.82,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    });
    puddleMat.userData.ro = RO.puddle;
    [[-2.4, -10, 3, 1.5, [[-0.7, 0x2a7488], [0.8, 0x883e54]]], [5.2, -9.8, 2.2, 1.2, [[-0.4, 0x6a4a20], [0.5, 0x6a4a20]]],
      [10.4, 1.6, 1.5, 1.1, [[0.1, 0x74501f]]], [-9, 7.6, 1.8, 1.2, [[-0.3, 0x6a4a20]]]].forEach(function (p) {
      PL(p[2], p[3], p[0], 0.012, p[1], puddleMat, -HP, 0, (rd() - 0.5) * 0.5, ROOF_Z);
      p[4].forEach(function (q) { floorCard(0.42, p[3] * 0.8, p[0] + q[0], p[1] + 0.05, q[1], 's'); }); // luz refletida
    });
    var leafAt = canvasTex(128, 32, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      ['#8a6a3a', '#a8723a', '#6b5a3a', '#9a8a4a'].forEach(function (c, i) {
        g.save(); g.translate(i * 32 + 16, 16); g.rotate(0.6);
        g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 13, 6, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(40,25,10,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.stroke();
        g.restore();
      });
    });
    for (var li = 0; li < 70; li++) {
      var lx = (rd() - 0.5) * 24, lz = (rd() - 0.5) * 24, lq = (rd() * 4) | 0, lsz = 0.2 + rd() * 0.1;
      if (Math.abs(lx) < 7.8 && lz > -7.5 && lz < 6.5) continue; // fora da arena
      push(uvRect(new THREE.PlaneGeometry(lsz, lsz), lq / 4, 0, (lq + 1) / 4, 1),
        texLam('fallen', leafAt, 0xffffff, { alphaTest: 0.5, side: THREE.DoubleSide }), lx, 0.026, lz + ROOF_Z, -HP, 0, rd() * 6);
    }

    // ================= marcos da cidade =================
    var twPos = [], twCol = [], twPh = [];
    function twinkle(x, y, z, hex, k) {
      var c = new THREE.Color(hex);
      twPos.push(x, y, z); twCol.push(c.r * k, c.g * k, c.b * k); twPh.push(rd() * 6.283);
    }
    var beaconPtsA = [], beaconPtsB = [];
    var WH = { x: 55, y: 15.5, z: -105.5, R: 13 }, WAZ = Math.atan2(WH.x, -WH.z);
    var TW = { x: -52, z: -128 }, TAZ = Math.atan2(TW.x, -TW.z);
    var spinG = null, wheelPts = null, wheelAng = [];
    if (MARCOS) {
      (function () { // roda-gigante no topo de um prédio, cabines fechadas e vazias
        var ry = Math.atan2(-WH.x, -WH.z), cr = Math.cos(ry), sr = Math.sin(ry), R = WH.R;
        function wl(x, y, z) { return [WH.x + x * cr + z * sr, y, WH.z - x * sr + z * cr]; }
        bld(WH.x, WH.z, 18, 14, 0, 5);
        B(18, 0.5, 14, WH.x, 0.2, WH.z, 0x2b3557);
        [-1, 1].forEach(function (sz) {
          [-1, 1].forEach(function (sx) { SEG(wl(0, WH.y, sz * 1.5), wl(sx * 5.5, 0, sz * 2.4), 0.3, bas(0x7f95d8), 6); });
        });
        SEG(wl(0, WH.y, -1.9), wl(0, WH.y, 1.9), 0.55, bas(0xa8b8ee), 8);
        var wheelG = new THREE.Group();
        wheelG.position.set(WH.x, WH.y, WH.z);
        wheelG.rotation.y = ry;
        root.add(wheelG);
        spinG = new THREE.Group();
        wheelG.add(spinG);
        flushBuckets(collect(function () {
          var gc = [0xe06a9a, 0x5ab4dc, 0xe0b45a, 0x8a78dc];
          [-0.9, 0.9].forEach(function (z) {
            push(new THREE.TorusGeometry(R, 0.17, 5, 60), bas(0x8fa4ea), 0, 0, z);
            push(new THREE.TorusGeometry(R * 0.6, 0.09, 4, 40), bas(0x7086cc), 0, 0, z);
          });
          for (var j = 0; j < 14; j++) {
            var a = j / 14 * 2 * PI, x = Math.cos(a) * R, y = Math.sin(a) * R;
            [-0.9, 0.9].forEach(function (z) { SEG([0, 0, z], [x, y, z], 0.07, bas(0x7086cc), 4); });
            SEG([x, y, -0.9], [x, y, 0.9], 0.1, bas(0x8fa4ea), 4);
            push(new THREE.SphereGeometry(0.95, 10, 8), shd(gc[j % 4]), x, y, 0);
          }
        }), spinG);
        var pos = [], j, k;
        for (j = 0; j < 14; j++) for (k = 2; k < 8; k++) {
          var a = j / 14 * 2 * PI;
          pos.push(Math.cos(a) * R * k / 8, Math.sin(a) * R * k / 8, 1.1); wheelAng.push(a + k * 0.35);
        }
        for (j = 0; j < 56; j++) {
          var b = j / 56 * 2 * PI;
          pos.push(Math.cos(b) * R, Math.sin(b) * R, 1.15); wheelAng.push(b);
        }
        wheelPts = pointsOf(pos, colArr(0xffffff, wheelAng.length, 0.5), glowPtsMat(1.7, 0.75));
        spinG.add(wheelPts);
      })();
      (function () { // torre treliçada iluminada
        function hw(y) { return 0.35 + 2.7 * Math.pow(Math.max(0, 1 - (y - 3) / 33.6), 1.4); }
        var cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        for (var i = 0; i < 8; i++) {
          var y0 = 3 + i * 4.2, y1 = y0 + 4.2, a = hw(y0), b = hw(y1), c = bas(i % 2 ? 0xeef0ff : 0xff7a50);
          for (var q = 0; q < 4; q++) {
            var p = cs[q], n = cs[(q + 1) % 4];
            var A = [TW.x + p[0] * a, y0, TW.z + p[1] * a], Bp = [TW.x + p[0] * b, y1, TW.z + p[1] * b];
            var An = [TW.x + n[0] * a, y0, TW.z + n[1] * a], Bn = [TW.x + n[0] * b, y1, TW.z + n[1] * b];
            SEG(A, Bp, 0.17, c, 4); SEG(A, An, 0.1, c, 4);
            SEG(A, Bn, 0.07, c, 4); SEG(An, Bp, 0.07, c, 4);
            if (p[1] > 0) twinkle(A[0], y0, A[2] + 0.2, 0xffb070, 0.6);
          }
        }
        E(4, 1, 4, TW.x, 20, TW.z, 0xffdca8); B(4.5, 0.3, 4.5, TW.x, 20.7, TW.z, 0x39466e); B(4.5, 0.3, 4.5, TW.x, 19.3, TW.z, 0x39466e);
        C(0.14, 10, TW.x, 41.4, TW.z, bas(0xeef0ff), 0.08, 5);
        glowQuad(TW.x, 20, TW.z + 2.6, 15, 9, 0xffa860, 0.22, Math.atan2(-TW.x, -TW.z));
        push(new THREE.BoxGeometry(0.4, 0.4, 0.4), cityBeaconA, TW.x, 46.5, TW.z);
        beaconPtsA.push(TW.x, 46.5, TW.z);
      })();
    }

    // ================= cidade ao redor =================
    s = 1483516895; // mesma distribuição de quarteirões do arquivo anterior
    (function () {
      var poles = [], flickUsed = false;
      var cityRoof = lam(0x222a47), cityRim = lam(0x343f68), cityHut = lam(0x2b3557);
      for (var gx = -11; gx <= 11; gx++) for (var gz = -11; gz <= 11; gz++) {
        var x = gx * 15 + (rnd() - 0.5) * 3, z = gz * 15 + (rnd() - 0.5) * 3, dist = Math.hypot(x, z);
        if (Math.abs(x) < 22 && Math.abs(z) < 22) continue; // o prédio do terraço
        if (z > 26 || dist > 175) continue;
        var w = 9 + rnd() * 4.5, d = 9 + rnd() * 4.5;
        w = Math.max(10, Math.round(w / 2) * 2); d = Math.max(10, Math.round(d / 2) * 2); // colunas inteiras de janela
        var top = dist < 70 ? -2 - rnd() * 10 : -5 + rnd() * 13 + dist * 0.03 * rnd();
        var sky2 = dist > 85 && rnd() < 0.09;
        if (sky2) top = 20 + rnd() * 36;
        var az = Math.atan2(x, -z), front = z < -20;
        // corredor da lua: prédio, letreiro e antena nunca entram no disco
        var moonWay = front && Math.abs(az - MOON_AZ) < 0.12 + 8 / dist;
        if (moonWay) { top = Math.min(top, 1 + dist * 0.045); sky2 = false; }
        if (MARCOS && front && Math.abs(az - WAZ) < 0.16 && dist < 136) { top = Math.min(top, -3); sky2 = false; }
        if (MARCOS && front && Math.abs(az - TAZ) < 0.07 && dist < 150) { top = Math.min(top, 5); sky2 = false; }
        var mi = (rnd() * 5) | 0;
        if (rd() < 0.42) mi = 5 + ((rd() * 3) | 0);
        bld(x, z, w, d, top, mi);
        var rt = top; // topo real, com recuo nos arranha-céus
        if (sky2 && rd() < 0.65) { rt = top + 5; bld(x, z, w - 4, d - 4, rt, mi); }
        var gk = Math.max(0.3, Math.min(1, 1.15 - dist / 190));
        var n = 1 + ((rnd() * 3) | 0), i;
        if (dist < 130) for (i = 0; i < n; i++) {
          B(1 + rnd() * 2.5, 0.8 + rnd() * 1.4, 1 + rnd() * 2.5,
            x + (rnd() - 0.5) * (w - 3), top + 0.4, z + (rnd() - 0.5) * (d - 3), 0x39466e);
        }
        if (dist < 130 && rnd() < 0.25) {
          var tx = x + (rnd() - 0.5) * (w - 4), tz = z + (rnd() - 0.5) * (d - 4);
          if (!moonWay) tank(tx, top, tz, 0.7);
        }
        if ((rnd() < 0.15 || sky2) && !moonWay) {
          C(0.05, 7, x, rt + 3.5, z, 0x1c2340, 0.05, 6);
          var bA = rd() < 0.5;
          push(new THREE.BoxGeometry(0.3, 0.3, 0.3), bA ? cityBeaconA : cityBeaconB, x, rt + 7, z);
          (bA ? beaconPtsA : beaconPtsB).push(x, rt + 7, z);
        }
        if (dist > 42 && dist < 170 && rnd() < 0.45) { // letreiro de telhado
          var sw = 4 + rnd() * 3, sgi = (rnd() * SGN) | 0, sry = Math.atan2(-x, -z);
          if (!moonWay && !sky2) {
            var fx = Math.sin(sry), fz = Math.cos(sry), sy = top + 3.6;
            var fk = !flickUsed && z < -55 && az > -0.4 && az < 0.05; // um só, visível na luta
            if (fk) flickUsed = true;
            push(cellPlane(sw, sw / 2, sgCell(sgi), 1024), fk ? flickMat : signMat, x, sy, z, 0, sry, 0);
            BR(sw + 0.2, sw / 2 + 0.2, 0.22, x - fx * 0.13, sy, z - fz * 0.13, 0x161b2e, 0, sry, 0);
            BR(sw, 0.12, 0.14, x - fx * 0.13, sy - sw / 4 - 0.16, z - fz * 0.13, 0x20283f, 0, sry, 0);
            var legH = 3.6 - sw / 4;
            [-0.32, 0, 0.32].forEach(function (o) {
              C(0.06, legH, x + fz * sw * o - fx * 0.15, top + legH / 2, z - fx * sw * o - fz * 0.15, 0x20283f, 0.06, 5);
            });
            glowQuad(x + fx * 0.25, sy, z + fz * 0.25, sw * 2.1, sw * 1.3, hexNum(sgCol(sgi)), 0.38 * gk, sry, fk ? flickGlow : null);
          }
        }
        if (dist > 28 && dist < 150 && rnd() < 0.4) { // faixa neon tingindo a fachada
          var ax2 = Math.abs(x) > Math.abs(z), sc = hexNum(pal[(rnd() * 6) | 0]), stH = 4 + rnd() * 4;
          var stX = ax2 ? x - Math.sign(x) * (w / 2 + 0.06) : x + (rnd() - 0.5) * 3;
          var stY = top - 2 - rnd() * 3;
          var stZ = ax2 ? z + (rnd() - 0.5) * 3 : z - Math.sign(z) * (d / 2 + 0.06);
          var nx = ax2 ? -Math.sign(x) : 0, nz = ax2 ? 0 : -Math.sign(z), nry = Math.atan2(nx, nz);
          PL(0.32, stH, stX - nz * 0.24, stY, stZ + nx * 0.24, bas(sc), 0, nry, 0);
          PL(0.14, stH * 0.8, stX + nz * 0.26, stY, stZ - nx * 0.26, bas(sc), 0, nry, 0);
          glowQuad(stX + nx * 0.3, stY, stZ + nz * 0.3, 3.4, stH * 1.4, sc, 0.38 * gk, nry);
        }
        if (dist < 90 && rnd() < 0.22 && !moonWay) { // poste de rede
          C(0.18, 6, x + w / 2 - 1, top + 3, z, 0x151a30, 0.14, 8);
          B(2.2, 0.16, 0.16, x + w / 2 - 1, top + 5.6, z, 0x151a30);
          B(1.4, 0.12, 0.12, x + w / 2 - 1, top + 4.9, z, 0x151a30);
          poles.push([x + w / 2 - 1, top + 5.6, z]);
        }

        // ---- acabamento dos telhados e fachadas ----
        if (dist < 125 && top < 30) { // laje e mureta
          B(w, 0.06, d, x, top + 0.03, z, cityRoof);
          [-1, 1].forEach(function (sd) {
            B(w, 0.5, 0.25, x, top + 0.25, z + sd * (d / 2 - 0.125), cityRim);
            B(0.25, 0.5, d - 0.5, x + sd * (w / 2 - 0.125), top + 0.25, z, cityRim);
          });
        }
        if (dist < 110 && rd() < 0.26) { // casinha de escada com lâmpada
          var hx = x + (rd() - 0.5) * (w - 4.5), hz = z + (rd() - 0.5) * (d - 4.5);
          B(2.2, 2.3, 2.4, hx, top + 1.15, hz, cityHut);
          B(2.4, 0.12, 2.6, hx, top + 2.36, hz, cityRim);
          E(0.28, 0.16, 0.08, hx, top + 1.95, hz + 1.22, 0xffcf8a);
          glowQuad(hx, top + 1.8, hz + 1.35, 2.2, 1.8, 0xffa850, 0.3 * gk, 0);
        }
        var fcd = facadeToward(x, z, w, d), fnx = Math.sin(fcd.ry), fnz = Math.cos(fcd.ry);
        if (dist > 30 && dist < 140 && top > -24 && rd() < 0.34) { // placa vertical
          var vk = (rd() * VSN) | 0, off = (rd() - 0.5) * 2 * Math.max(0, fcd.half - 1.2), vy = top - 3 - rd() * 4;
          var vx = fcd.px + fnx * 0.2 + (fcd.ax === 'x' ? off : 0), vz = fcd.pz + fnz * 0.2 + (fcd.ax === 'z' ? off : 0);
          push(cellPlane(1.3, 4.2, vsCell(vk), 1024), signMat, vx, vy, vz, 0, fcd.ry, 0);
          BR(1.4, 4.3, 0.16, vx - fnx * 0.09, vy, vz - fnz * 0.09, 0x161b2e, 0, fcd.ry, 0);
          glowQuad(vx + fnx * 0.3, vy, vz + fnz * 0.3, 3.4, 6.2, hexNum(vsCol(vk)), 0.36 * gk, fcd.ry);
        }
        if (dist > 35 && dist < 160 && rd() < 0.13) { // linha neon no topo
          var lc = hexNum(pal[(rd() * pal.length) | 0]), len = fcd.half * 2;
          if (fcd.ax === 'x') E(len, 0.14, 0.1, x, top - 0.35, fcd.pz + fnz * 0.05, lc);
          else E(0.1, 0.14, len, fcd.px + fnx * 0.05, top - 0.35, z, lc);
          glowQuad(fcd.px + fnx * 0.3, top - 0.35, fcd.pz + fnz * 0.3, len * 1.1, 1.8, lc, 0.28 * gk, fcd.ry);
        }
        if (sky2 && rd() < 0.7) { // coroa iluminada
          var crc = rd() < 0.5 ? 0xa8d4f0 : 0xf0cfa0;
          E(w + 0.12, 0.35, d + 0.12, x, top - 1.6, z, crc);
          glowQuad(fcd.px + fnx * 0.4, top - 1.6, fcd.pz + fnz * 0.4, w * 1.4, 4, crc, 0.2 * gk, fcd.ry);
        }
        if (front && dist > 60 && dist < 168 && rd() < 0.5) { // luzes que tremulam ao longe
          var to = (rd() - 0.5) * 2 * (fcd.half - 0.8);
          twinkle(fcd.px + fnx * 0.4 + (fcd.ax === 'x' ? to : 0), top - 1 - rd() * 9,
            fcd.pz + fnz * 0.4 + (fcd.ax === 'z' ? to : 0), hexNum(pickW(rd)), 0.6 * gk);
        }
      }
      for (var wi = 1; wi < poles.length; wi++) { // fios, sem riscar a lua
        var pa = poles[wi - 1], pb = poles[wi], mx = (pa[0] + pb[0]) / 2, mz = (pa[2] + pb[2]) / 2;
        if (mz < -25 && Math.abs(Math.atan2(mx, -mz) - MOON_AZ) < 0.26) continue;
        if (Math.hypot(pa[0] - pb[0], pa[2] - pb[2]) < 45) {
          var mid = [mx, (pa[1] + pb[1]) / 2 - 1.5, mz];
          wire(pa, mid); wire(mid, pb);
        }
      }
    })();
    var beaconGlowA = pointsOf(beaconPtsA, colArr(0xff3030, beaconPtsA.length / 3, 0.9), glowPtsMat(4.2, 1));
    var beaconGlowB = pointsOf(beaconPtsB, colArr(0xff3030, beaconPtsB.length / 3, 0.9), glowPtsMat(4.2, 1));
    var twPts = pointsOf(twPos, twCol.slice(), glowPtsMat(2, 0.8));

    // ================= folhas e poeira (atrás dos lutadores) =================
    var leafPtT = canvasTex(32, 32, function (g) {
      g.clearRect(0, 0, 32, 32);
      g.save(); g.translate(16, 16); g.rotate(0.7);
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 13, 6, 0, 0, 7); g.fill(); g.restore();
    });
    var LV = [], lvPos = [], lvCol = [], lvTone = [0x8a6a3a, 0xa8723a, 0x6b5a3a, 0x9a8a4a];
    for (var lv = 0; lv < 34; lv++) {
      var kind = lv < 24 ? 0 : (lv < 29 ? 1 : 2);
      LV.push({
        k: kind, x0: rd() * 16.5, v: 0.25 + rd() * 0.6, z0: -11.1 + rd() * 3.2,
        hop: 0.08 + rd() * 0.45, f: 1.5 + rd() * 2.5, ph: rd() * 6.283,
        cx: kind === 1 ? 10.9 : -8.4, cz: kind === 1 ? -3.6 : -3.4, r: 0.25 + rd() * 0.35, w: 0.6 + rd() * 0.8
      });
      lvPos.push(0, 0, 0);
      var lc2 = new THREE.Color(lvTone[(rd() * 4) | 0]);
      lvCol.push(lc2.r, lc2.g, lc2.b);
    }
    var leavesPts = pointsOf(lvPos, lvCol, new THREE.PointsMaterial({
      size: 0.36, map: leafPtT, vertexColors: true, alphaTest: 0.5, sizeAttenuation: true
    }), RO.point);
    var DU = [], duPos = [];
    for (var du = 0; du < 60; du++) {
      DU.push({ x0: rd() * 20, v: 0.05 + rd() * 0.18, y0: 0.4 + rd() * 3.8, z0: -12.2 + rd() * 4.2, ph: rd() * 6.283 });
      duPos.push(0, 0, 0);
    }
    var dustPts = pointsOf(duPos, colArr(0xffe2b8, 60, 0.5), glowPtsMat(0.12, 0.75), RO.dust);
    function modp(a, m) { return ((a % m) + m) % m; }

    // ================= fecha a cena =================
    flushBuckets(buckets, root);
    if (wirePts.length) {
      var wgeo = new THREE.BufferGeometry();
      wgeo.setAttribute('position', new THREE.Float32BufferAttribute(wirePts, 3));
      var wires = new THREE.LineSegments(wgeo, new THREE.LineBasicMaterial({ color: 0x0b1020 }));
      wires.frustumCulled = false;
      root.add(wires);
    }
    // cenário estático: matrizes congeladas, menos o que se move
    root.traverse(function (o) {
      if (o === cloudsA || o === cloudsB || o === moonGlow || o === spinG) return;
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    });

    // ================= animação =================
    var bulbBase = new THREE.Color(0xffe9a8), wcA = new THREE.Color(0x4fd0ff), wcB = new THREE.Color(0xff6fb5);
    var lvAttr = leavesPts.geometry.attributes.position, duAttr = dustPts.geometry.attributes.position;
    var bgAttr = bulbGlow.geometry.attributes.color, stAttr = starsB.geometry.attributes.color;
    var twAttr = twPts.geometry.attributes.color, whAttr = wheelPts ? wheelPts.geometry.attributes.color : null;
    root.userData.update = function (t) {
      var i, k;
      cloudsA.rotation.y = CLOUD_AMP * Math.sin(t * 0.02);
      cloudsB.rotation.y = CLOUD_AMP * 0.7 * Math.sin(t * 0.014);
      // cordões: pulso geral + variação por lâmpada
      var pulse = 0.93 + 0.07 * Math.sin(t * 2.1), ba = bgAttr.array;
      bulbMat.color.copy(bulbBase).multiplyScalar(pulse);
      for (i = 0; i < bulbPh.length; i++) {
        k = pulse * (0.88 + 0.12 * Math.sin(t * 2.7 + bulbPh[i]));
        ba[i * 3] = bulbCol[i * 3] * k; ba[i * 3 + 1] = bulbCol[i * 3 + 1] * k; ba[i * 3 + 2] = bulbCol[i * 3 + 2] * k;
      }
      bgAttr.needsUpdate = true;
      // faróis vermelhos
      var bk = Math.pow(0.5 + 0.5 * Math.sin(t * 2.6), 3);
      beaconMat.opacity = 0.25 + 0.75 * bk;
      stageBeaconGlow.material.opacity = bk;
      var pA = Math.pow(0.5 + 0.5 * Math.sin(t * 1.9 + 1.3), 4), pB = Math.pow(0.5 + 0.5 * Math.sin(t * 1.9 + 4.4), 4);
      cityBeaconA.opacity = 0.2 + 0.8 * pA; cityBeaconB.opacity = 0.2 + 0.8 * pB;
      beaconGlowA.material.opacity = pA; beaconGlowB.material.opacity = pB;
      var gs = 155 * (1 + 0.015 * Math.sin(t * 0.7));
      moonGlow.scale.set(gs, gs, 1);
      // letreiro com mau contato
      var fl = Math.sin(t * 0.37) > 0.86 && Math.sin(t * 23) + Math.sin(t * 9.1) > 0.4 ? 0.28 : 0.95;
      flickMat.color.setScalar(fl); flickGlow.color.setScalar(fl);
      // estrelas e luzes distantes
      var sa = stAttr.array;
      for (i = 0; i < sa.length; i += 3) {
        k = 0.72 + 0.28 * Math.sin(t * (1.3 + (i % 7) * 0.31) + i);
        sa[i] = starBaseB[i] * k; sa[i + 1] = starBaseB[i + 1] * k; sa[i + 2] = starBaseB[i + 2] * k;
      }
      stAttr.needsUpdate = true;
      var ta = twAttr.array;
      for (i = 0; i < twPh.length; i++) {
        k = 0.7 + 0.3 * Math.sin(t * (0.9 + (i % 5) * 0.37) + twPh[i]);
        ta[i * 3] = twCol[i * 3] * k; ta[i * 3 + 1] = twCol[i * 3 + 1] * k; ta[i * 3 + 2] = twCol[i * 3 + 2] * k;
      }
      twAttr.needsUpdate = true;
      // roda-gigante: giro lento e onda ciano/rosa
      if (spinG) {
        spinG.rotation.z = t * 0.035;
        var wa = whAttr.array;
        for (i = 0; i < wheelAng.length; i++) {
          var m = 0.5 + 0.5 * Math.sin(wheelAng[i] * 2 - t * 0.7);
          wa[i * 3] = (wcA.r + (wcB.r - wcA.r) * m) * 0.6;
          wa[i * 3 + 1] = (wcA.g + (wcB.g - wcA.g) * m) * 0.6;
          wa[i * 3 + 2] = (wcA.b + (wcB.b - wcA.b) * m) * 0.6;
        }
        whAttr.needsUpdate = true;
      }
      // roupas: presas em cima, soltas embaixo
      var ca = clothAttr.array, gst = 0.6 + 0.4 * Math.sin(t * 0.31);
      for (i = 0; i < clothFall.length; i++) {
        var f = clothFall[i], ph = clothPh[i], bz = clothBase[i * 3 + 2];
        ca[i * 3] = clothBase[i * 3] + f * gst * (0.085 * Math.sin(t * 1.15 + ph) + 0.035 * Math.sin(t * 2.4 + ph * 1.7 + bz * 3));
        ca[i * 3 + 2] = bz + f * gst * 0.02 * Math.sin(t * 0.9 + ph * 2);
      }
      clothAttr.needsUpdate = true;
      // folhas: faixa do fundo + redemoinhos nas laterais
      var lp = lvAttr.array;
      for (i = 0; i < LV.length; i++) {
        var L = LV[i], gust = Math.pow(0.5 + 0.5 * Math.sin(t * 0.35 + L.ph), 3);
        if (L.k === 0) {
          lp[i * 3] = -4.5 + modp(L.x0 + L.v * t, 16.5);
          lp[i * 3 + 1] = 0.04 + L.hop * gust * Math.abs(Math.sin(t * L.f + L.ph));
          lp[i * 3 + 2] = L.z0 + 0.25 * Math.sin(t * 0.6 + L.ph) + ROOF_Z;
        } else {
          var an = t * L.w + L.ph;
          lp[i * 3] = L.cx + L.r * Math.cos(an);
          lp[i * 3 + 1] = 0.05 + 0.35 * gust * (0.5 + 0.5 * Math.sin(t * 1.3 + L.ph));
          lp[i * 3 + 2] = L.cz + L.r * Math.sin(an) + ROOF_Z;
        }
      }
      lvAttr.needsUpdate = true;
      var dp = duAttr.array;
      for (i = 0; i < DU.length; i++) {
        var D = DU[i];
        dp[i * 3] = -10 + modp(D.x0 + D.v * t, 20);
        dp[i * 3 + 1] = D.y0 + 0.3 * Math.sin(t * 0.4 + D.ph);
        dp[i * 3 + 2] = D.z0 + 0.2 * Math.sin(t * 0.3 + D.ph * 2) + ROOF_Z;
      }
      duAttr.needsUpdate = true;
    };
    root.userData.update(0);

    return root;
  }

  function nightLaurenSkyTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = 2; c.height = 256;
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, NIGHT_LAUREN_STAGE.background.top);
    gr.addColorStop(0.6, NIGHT_LAUREN_STAGE.background.middle);
    gr.addColorStop(1, NIGHT_LAUREN_STAGE.background.bottom);
    g.fillStyle = gr;
    g.fillRect(0, 0, 2, 256);
    var t = new THREE.CanvasTexture(c);
    if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  global.NIGHT_LAUREN_STAGE = NIGHT_LAUREN_STAGE;
  global.createNightLaurenCityStage = createNightLaurenCityStage;
  global.nightLaurenSkyTexture = nightLaurenSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      NIGHT_LAUREN_STAGE: NIGHT_LAUREN_STAGE,
      createNightLaurenCityStage: createNightLaurenCityStage,
      nightLaurenSkyTexture: nightLaurenSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);