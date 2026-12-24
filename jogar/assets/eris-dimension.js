// ============================================================
// ERIS' ISOLATED DIMENSION — cenario procedural do Eternal War
// Versao definitiva: caverna dourada invertida, deserto de areia
// dourada, espiras de pedra com veios de ouro, ilhas flutuantes,
// teto de lajes com estalactites, ceu roxo trincado e poeira.
//
// - Mundo interno em escala 0.18 (1 unidade = 0,18 m).
// - Chao da luta plano em y = 0; corredor |x| <= 4,5 m livre.
// - Toda a pedra e mesclada em poucas malhas com UV por face;
//   as ilhas ficam em 5 grupos que balancam separados.
// - Arena, aneis, veios e ondulacoes sao desenhados no shader da
//   areia: nada sobressai do chao.
// - Transparencias do cenario usam renderOrder negativo.
// ============================================================
(function (global) {
  'use strict';

  var ERIS_DIMENSION_STAGE = {
    id: 'eris-dimension',
    name: "Eris' Isolated Dimension",
    music: 'assets/eris-dimension-musica.mp3',
    groundY: 0,
    background: { top: '#1d0c36', middle: '#5b317d', bottom: '#d9a24a' },
    fog: { color: 0x8f6b42, near: 34, far: 210 },
    fogIntro: { near: 38, far: 270 },
    lights: {
      hemiSky: 0xae90ff, hemiGround: 0xd39c48, hemiIntensity: 0.92,
      sunColor: 0xffd07a, sunIntensity: 1.45, sunPosition: [-14, 20, 12],
      rimColor: 0x9a60ff, rimIntensity: 0.95
    },
    exposure: 1.06,
    cineDuration: 7.6,
    cineShots: [
      [[-7.5, 3.4, 14.5], [1.5, 8.2, -30]],
      [[7.5, 4.4, 12], [-3.5, 5.0, -16]],
      [[-3.2, 2.3, 9], [0, 1.5, -7]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  function createErisDimensionStage(T) {
    // ---------- utilidades ----------
    var seed = 11;
    function R() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function rr(a, b) { return a + R() * (b - a); }
    var TAU = Math.PI * 2;
    function cl(x, a, b) { return x < a ? a : (x > b ? b : x); }
    function sm(a, b, x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
    function hash(x, y, z) {
      var s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
      return s - Math.floor(s) - 0.5;
    }
    function C(hex) { var c = new T.Color(hex); return [c.r, c.g, c.b]; }
    function mixC(a, b, t) {
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    function mulC(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
    function norm(v) {
      var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    }
    function cross(a, b) {
      return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    }
    function rep(p, n) { var o = []; for (var i = 0; i < n; i++) o.push(p); return o; }

    var root = new T.Group();
    root.userData.stage = ERIS_DIMENSION_STAGE;
    var W = new T.Group();
    W.scale.setScalar(0.18);
    root.add(W);

    // ---------- paleta ----------
    var P = {
      dark: C(0x5e4226), brown: C(0x94693a), ochre: C(0xc89a4c), gold: C(0xe6bd68),
      violet: C(0x5b3a5c), sand: C(0xe0b05a), sandHi: C(0xf0ca7c),
      glowLo: C(0xb06f14), glowHi: C(0xffcf5e),
      cryVLo: C(0x4a2288), cryVHi: C(0xb488f5),
      cryGLo: C(0x8f5a10), cryGHi: C(0xffd98a)
    };

    // ---------- uniforms compartilhados ----------
    var uT = { value: 0 };
    var uGl = { value: 0.4 };

    // ============================================================
    // TEXTURAS (geradas em codigo, todas repetem sem emenda)
    // ============================================================
    function makeNoise(size, base, oct) {
      var out = new Float32Array(size * size), amp = 1, per = base;
      for (var o = 0; o < oct; o++) {
        var g = new Float32Array(per * per), i, x, y;
        for (i = 0; i < g.length; i++) g[i] = R();
        for (y = 0; y < size; y++) {
          var fy = y / size * per, y0 = fy | 0, ty = fy - y0, y1 = (y0 + 1) % per;
          ty = ty * ty * (3 - 2 * ty);
          for (x = 0; x < size; x++) {
            var fx = x / size * per, x0 = fx | 0, tx = fx - x0, x1 = (x0 + 1) % per;
            tx = tx * tx * (3 - 2 * tx);
            var a = g[y0 * per + x0], b = g[y0 * per + x1];
            var c = g[y1 * per + x0], d = g[y1 * per + x1];
            var top = a + (b - a) * tx, bot = c + (d - c) * tx;
            out[y * size + x] += amp * (top + (bot - top) * ty);
          }
        }
        amp *= 0.5; per *= 2;
      }
      var mn = Infinity, mx = -Infinity, k;
      for (k = 0; k < out.length; k++) { if (out[k] < mn) mn = out[k]; if (out[k] > mx) mx = out[k]; }
      for (k = 0; k < out.length; k++) out[k] = (out[k] - mn) / (mx - mn);
      return out;
    }
    function dataTex(size, fn, srgb) {
      var d = new Uint8Array(size * size * 4), px = [0, 0, 0];
      for (var y = 0; y < size; y++) {
        for (var x = 0; x < size; x++) {
          var i = y * size + x;
          fn(i, x, y, px);
          d[i * 4] = cl(px[0], 0, 1) * 255;
          d[i * 4 + 1] = cl(px[1], 0, 1) * 255;
          d[i * 4 + 2] = cl(px[2], 0, 1) * 255;
          d[i * 4 + 3] = 255;
        }
      }
      var t = new T.DataTexture(d, size, size, T.RGBAFormat);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.magFilter = T.LinearFilter;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      if (srgb) {
        if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
        else if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      }
      t.needsUpdate = true;
      return t;
    }

    var nA = makeNoise(256, 4, 5), nB = makeNoise(256, 5, 5), nC = makeNoise(256, 8, 4);
    var noiseTex = dataTex(256, function (i, x, y, o) { o[0] = nA[i]; o[1] = nB[i]; o[2] = nC[i]; }, false);

    // pedra: relevo embutido, fissuras e estratos
    var rockTex = dataTex(256, function (i, x, y, o) {
      var off = ((y + 255) & 255) * 256 + ((x + 1) & 255);
      var v = 0.74 + 0.26 * nA[i] + (nA[off] - nA[i]) * 2.4 + (nC[off] - nC[i]) * 0.9;
      v *= 1 - 0.45 * sm(0.93, 1, 1 - Math.abs(nB[i] * 2 - 1));
      v *= 1 + 0.07 * Math.sin(y / 256 * TAU * 6 + nC[i] * 6);
      v = cl(v, 0.25, 1);
      o[0] = v; o[1] = v * 0.98; o[2] = v * (0.9 + 0.08 * nC[i]);
    }, true);

    // veios de ouro: contornos finos de ruido, so em algumas regioes
    var vein = (function () {
      var a = makeNoise(512, 4, 5), m = makeNoise(512, 3, 3), v = new Float32Array(a.length);
      for (var i = 0; i < a.length; i++) {
        var v1 = sm(0.945, 1, 1 - Math.abs(a[i] * 2 - 1)) * sm(0.42, 0.66, m[i]);
        var v2 = sm(0.965, 1, 1 - Math.abs(a[i] * 2 - 0.74)) * sm(0.5, 0.74, 1 - m[i]) * 0.6;
        v[i] = Math.max(v1, v2);
      }
      return v;
    })();
    var veinTex = dataTex(512, function (i, x, y, o) { o[0] = o[1] = o[2] = vein[i]; }, false);
    var rockGlowTex = dataTex(512, function (i, x, y, o) {
      var v = vein[i];
      o[0] = 0.18 + 0.78 * v; o[1] = 0.12 + 0.56 * v; o[2] = 0.055 + 0.17 * v;
    }, true);

    // ============================================================
    // MATERIAIS
    // ============================================================
    var rockMat = new T.MeshStandardMaterial({
      map: rockTex, emissiveMap: rockGlowTex, emissive: 0xffffff, emissiveIntensity: 0.85,
      vertexColors: true, roughness: 0.88, metalness: 0.06
    });
    var fragMat = rockMat.clone();

    // ouro e cristais: a cor do vertice tambem alimenta o brilho
    var glowMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.22 });
    glowMat.onBeforeCompile = function (s) {
      s.uniforms.uGl = uGl;
      s.uniforms.uGT = uT;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uGl;\nuniform float uGT;')
        .replace('#include <emissivemap_fragment>', [
          '#include <emissivemap_fragment>',
          'totalEmissiveRadiance += vColor.rgb*uGl*(.84+.16*sin(uGT*1.2+vColor.g*9.));'
        ].join('\n'));
    };
    glowMat.customProgramCacheKey = function () { return 'eris-glow-v2'; };

    // ============================================================
    // CONSTRUTOR DE MALHAS MESCLADAS
    // ============================================================
    var SUN = norm([-14, 20, 12]);
    function Builder(variation, bake) {
      this.p = []; this.n = []; this.u = []; this.c = [];
      this.fv = variation == null ? 0.2 : variation;
      this.bake = !!bake;
      this.us = 0.04; this.uo = 0; this.vo = 0;
    }
    function tri(b, A, B, D, ca, cb, cd) {
      var ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
      var vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      var l = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (l < 1e-6) return;
      nx /= l; ny /= l; nz /= l;
      var ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      var i0 = 0, i1 = 1;
      if (ay >= ax && ay >= az) { i0 = 0; i1 = 2; }
      else if (ax >= az) { i0 = 2; i1 = 1; }
      var k = 1 + (R() - 0.5) * b.fv;
      if (b.bake) k *= 0.78 + 0.34 * (nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);
      b.p.push(A[0], A[1], A[2], B[0], B[1], B[2], D[0], D[1], D[2]);
      b.n.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
      b.u.push(A[i0] * b.us + b.uo, A[i1] * b.us + b.vo,
        B[i0] * b.us + b.uo, B[i1] * b.us + b.vo,
        D[i0] * b.us + b.uo, D[i1] * b.us + b.vo);
      b.c.push(ca[0] * k, ca[1] * k, ca[2] * k, cb[0] * k, cb[1] * k, cb[2] * k,
        cd[0] * k, cd[1] * k, cd[2] * k);
    }
    // liga aneis de pontos (de baixo para cima = faces para fora)
    function loft(b, rings, cols, us) {
      b.us = us; b.uo = R(); b.vo = R();
      for (var k = 0; k < rings.length - 1; k++) {
        var A = rings[k], B = rings[k + 1], ca = cols[k], cb = cols[k + 1], n = A.length;
        for (var j = 0; j < n; j++) {
          var j1 = (j + 1) % n;
          tri(b, A[j], B[j], A[j1], ca, cb, ca);
          tri(b, A[j1], B[j], B[j1], ca, cb, cb);
        }
      }
    }
    function buildGeo(b) {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
      return g;
    }
    function addMesh(b, mat, parent) {
      if (!b.p.length) return null;
      var m = new T.Mesh(buildGeo(b), mat);
      parent.add(m);
      return m;
    }

    // tubo ao longo de um caminho (arcos e cristais)
    function tube(b, pts, rads, ref, sides, jitA, cols, us) {
      var rings = [], sd = R() * 50, n = pts.length;
      for (var i = 0; i < n; i++) {
        var a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)];
        var t = norm([c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
        var d = ref[0] * t[0] + ref[1] * t[1] + ref[2] * t[2];
        var u = norm([ref[0] - d * t[0], ref[1] - d * t[1], ref[2] - d * t[2]]);
        var v = cross(u, t), ring = [];
        for (var j = 0; j < sides; j++) {
          var an = j / sides * TAU, q = rads[i] * (1 + jitA * hash(j, i + sd, sd));
          var cu = Math.cos(an) * q, cv = Math.sin(an) * q;
          ring.push([pts[i][0] + u[0] * cu + v[0] * cv,
            pts[i][1] + u[1] * cu + v[1] * cv,
            pts[i][2] + u[2] * cu + v[2] * cv]);
        }
        rings.push(ring);
      }
      loft(b, rings, cols, us);
    }

    // pedra solta (icosaedro deformado)
    var ICO_V = (function () {
      var t = 1.618034, k = 1 / 1.902113;
      return [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t],
        [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
      ].map(function (v) { return [v[0] * k, v[1] * k, v[2] * k]; });
    })();
    var ICO_F = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2,
      10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11,
      6, 2, 10, 8, 6, 7, 9, 8, 1];
    function stone(b, x, y, z, s, sy, col) {
      var a = rr(0, TAU), ca = Math.cos(a), sa = Math.sin(a), sd = R() * 70, el = rr(0.7, 1.25);
      var v = [], cs = [];
      for (var i = 0; i < 12; i++) {
        var q = s * (1 + 0.55 * hash(i, sd, 1));
        var px = ICO_V[i][0] * q * el, py = ICO_V[i][1] * q * sy, pz = ICO_V[i][2] * q;
        v.push([x + px * ca - pz * sa, y + py, z + px * sa + pz * ca]);
        cs.push(mulC(col, ICO_V[i][1] < 0 ? 0.62 : 1));
      }
      b.us = 1 / 14; b.uo = R(); b.vo = R();
      for (var f = 0; f < ICO_F.length; f += 3) {
        var p = ICO_F[f], q1 = ICO_F[f + 1], r1 = ICO_F[f + 2];
        tri(b, v[p], v[q1], v[r1], cs[p], cs[q1], cs[r1]);
      }
    }
    // pepita octaedrica
    function gem(b, x, y, z, s, lo, hi) {
      var a = rr(0, TAU), ring = [];
      for (var j = 0; j < 4; j++) {
        var q = s * rr(0.75, 1.1);
        ring.push([x + Math.cos(a + j * TAU / 4) * q, y + s * rr(-0.1, 0.15), z + Math.sin(a + j * TAU / 4) * q]);
      }
      loft(b, [rep([x, y - s, z], 4), ring, rep([x, y + s * rr(0.9, 1.4), z], 4)], [lo, mixC(lo, hi, 0.6), hi], 0.05);
    }
    // touceira de cristais
    function crystals(b, x, y, z, s, violet) {
      var lo = violet ? P.cryVLo : P.cryGLo, hi = violet ? P.cryVHi : P.cryGHi;
      var n = 3 + (R() * 3 | 0), a0 = rr(0, TAU);
      for (var i = 0; i < n; i++) {
        var a = a0 + i / n * TAU + rr(-0.4, 0.4), tl = i ? rr(0.25, 0.65) : rr(0, 0.15);
        var d = norm([Math.cos(a) * tl, 1, Math.sin(a) * tl]);
        var h = s * (i ? rr(0.45, 0.85) : rr(1, 1.35)), r = h * rr(0.1, 0.15);
        var bx = x + Math.cos(a) * s * 0.14, bz = z + Math.sin(a) * s * 0.14, by = y - s * 0.12;
        var pt = function (f) { return [bx + d[0] * h * f, by + d[1] * h * f, bz + d[2] * h * f]; };
        tube(b, [pt(0), pt(0.74), pt(1)], [r * 0.85, r, 0], [1, 0.05, 0.1], 6, 0.12,
          [lo, mixC(lo, hi, 0.55), hi], 0.05);
      }
    }

    // espira / estalactite: cada uma e unica
    function spire(b, gl, x, y, z, h, r, o) {
      o = o || {};
      var sides = o.sides || 7, rows = o.rows || 5, dir = o.down ? -1 : 1;
      var la = rr(0, TAU), ln = (o.lean == null ? 0.16 : o.lean) * h * R();
      var lx = Math.cos(la) * ln, lz = Math.sin(la) * ln;
      var sd = R() * 90, ph = rr(0, TAU), wf = rr(8, 15), tw = rr(-0.5, 0.5), ell = rr(0.78, 1.1);
      var fEnd = o.broken ? rr(0.58, 0.8) : 1;
      var lum = rr(0.84, 1.12), vio = R() < 0.22 ? 0.42 : rr(0, 0.15);
      var us = o.us || 1 / 24;
      function rad(f) {
        f = Math.min(1, f);
        return r * (Math.pow(1 - f, 0.82) * (1 + 0.15 * Math.sin(f * wf + ph)) + 0.32 * Math.pow(1 - f, 7));
      }
      function ringAt(f, k, scale, rough) {
        var rd = rad(f) * scale, ring = [];
        for (var j = 0; j < sides; j++) {
          var a = j / sides * TAU + tw * f;
          var q = rd * (1 + rough * hash(j, k + sd, sd));
          var yy = rough && k > 0 && f < 0.999 ? hash(k + sd, j, 3) * h / rows * 0.35 : 0;
          ring.push([x + lx * f * f + Math.cos(a) * q, y + dir * h * f + yy, z + lz * f * f + Math.sin(a) * q * ell]);
        }
        return ring;
      }
      var rings = [], cols = [];
      for (var k = 0; k <= rows; k++) {
        var f = k / rows * fEnd;
        rings.push(ringAt(f, k, 1, 0.34));
        var st = 0.5 + 0.5 * Math.sin(f * wf * 1.7 + sd);
        var c = mixC(P.dark, P.ochre, cl(0.18 + f * 0.55 + st * 0.38, 0, 1));
        c = mixC(c, P.gold, sm(0.7, 1, f) * 0.5);
        c = mixC(c, P.violet, vio * (1 - f * 0.5));
        if (!o.down && !o.noSand) c = mixC(c, P.sand, (1 - sm(0, 0.16, f)) * 0.55);
        cols.push(mulC(c, lum * (0.58 + 0.42 * sm(0, 0.22, f))));
      }
      if (o.broken) {
        rings.push(rep([x + lx * fEnd * fEnd, y + dir * h * (fEnd - 0.03), z + lz * fEnd * fEnd], sides));
        cols.push(mulC(P.gold, lum));
      }
      if (o.down) { rings.reverse(); cols.reverse(); }
      loft(b, rings, cols, us);
      if (o.tip && !o.broken && gl) {
        var tr = [ringAt(0.84, 0, 1.28, 0),
          rep([x + lx * 1.04, y + dir * h * 1.02, z + lz * 1.04], sides)];
        var tc = [P.glowLo, P.glowHi];
        if (o.down) { tr.reverse(); tc.reverse(); }
        loft(gl, tr, tc, 0.05);
      }
    }

    // ============================================================
    // CEU
    // ============================================================
    var sky = new T.Mesh(new T.SphereGeometry(900, 32, 20), new T.ShaderMaterial({
      side: T.BackSide, fog: false, depthWrite: false,
      uniforms: { t: uT, nz: { value: noiseTex } },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: [
        'varying vec3 d;uniform float t;uniform sampler2D nz;',
        'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
        'void main(){',
        'vec3 v=normalize(d);float y=v.y;',
        // degrade: roxo profundo > violeta > rosa queimado > ouro
        'vec3 c=mix(vec3(.33,.15,.50),vec3(.085,.03,.18),smoothstep(.22,.85,y));',
        'c=mix(c,vec3(.62,.35,.45),1.-smoothstep(.07,.30,y));',
        'c=mix(c,vec3(.88,.62,.31),1.-smoothstep(-.03,.15,y));',
        // nuvens de ouro com volume
        'vec2 uv=v.xz/(abs(y)+.32);',
        'vec2 w=texture2D(nz,uv*.07+vec2(t*.0011,t*.0004)).rg-.5;',
        'vec2 q=uv*.13+w*.2+vec2(t*.0016,0.);',
        'float a=texture2D(nz,q).r;',
        'float b=texture2D(nz,q*2.7+vec2(.37-t*.002,.11)).g;',
        'float l=texture2D(nz,q+vec2(-.022,.018)).r;',
        'float dn=a*.7+b*.3;',
        'float m=smoothstep(.47,.76,dn);',
        'float vol=clamp(.48+(a-l)*2.6+(b-.5)*.35,0.,1.);',
        'vec3 cc=mix(vec3(.43,.21,.36),vec3(.98,.73,.33),vol);',
        'float hi=smoothstep(-.02,.12,y);',
        'c=mix(c,cc,m*.78*hi);',
        'c+=vec3(.30,.18,.05)*m*(1.-m)*hi*.8;',
        // estrelas nos vaos
        'vec2 sp=v.xz/(abs(y)+1.)*78.;vec2 si=floor(sp);float sh=h(si);',
        'vec2 of=vec2(h(si+3.1),h(si+7.7))*.5+.25;',
        'float sd=length(fract(sp)-of);',
        'float st=step(.93,sh)*(1.-smoothstep(.02,.11,sd));',
        'st*=.55+.45*sin(t*(.7+sh*1.6)+sh*400.);',
        'c+=vec3(1.,.82,.5)*st*(1.-m)*smoothstep(.1,.3,y)*.8;',
        'gl_FragColor=vec4(min(c,vec3(.97,.88,.72)),1.);}'
      ].join('\n')
    }));
    sky.renderOrder = -10;
    W.add(sky);

    // ---------- trincas da dimensao ----------
    (function () {
      var pos = [], att = [], idx = [], RAD = 800;
      function sph(a, e) {
        return [Math.cos(a) * Math.cos(e) * RAD, Math.sin(e) * RAD, Math.sin(a) * Math.cos(e) * RAD];
      }
      function crack(a, e, dir, len, wid, dep, ph) {
        var pts = [], i;
        for (i = 0; i < len; i++) {
          pts.push(sph(a, e));
          var an = dir + rr(-0.85, 0.85), st = rr(0.016, 0.05) * (dep ? 0.65 : 1);
          a += Math.cos(an) * st / Math.max(0.3, Math.cos(e));
          e = cl(e + Math.sin(an) * st, 0.1, 1.35);
          if (dep < 2 && i > 0 && i < len - 1 && R() < 0.42) {
            crack(a, e, an + (R() < 0.5 ? -1 : 1) * rr(0.6, 1.25),
              Math.max(3, (len * rr(0.4, 0.65)) | 0), wid * 0.52, dep + 1, ph);
          }
        }
        var n = pts.length, base = pos.length / 3;
        for (i = 0; i < n; i++) {
          var A = pts[Math.max(0, i - 1)], B = pts[Math.min(n - 1, i + 1)], p = pts[i];
          var s = norm(cross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], p));
          var f = i / (n - 1);
          var w = wid * (dep ? Math.pow(1 - f, 0.7) : Math.pow(Math.sin(Math.PI * cl(f, 0.02, 0.99)), 0.6)) * rr(0.7, 1.2);
          pos.push(p[0] + s[0] * w, p[1] + s[1] * w, p[2] + s[2] * w,
            p[0] - s[0] * w, p[1] - s[1] * w, p[2] - s[2] * w);
          var str = dep === 0 ? 1 : (dep === 1 ? 0.85 : 0.65);
          att.push(1, ph + f * 3, str, -1, ph + f * 3, str);
          if (i < n - 1) {
            var q = base + i * 2;
            idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
          }
        }
      }
      var k;
      for (k = 0; k < 6; k++) { // as que a camera da luta enxerga
        crack(-Math.PI / 2 + (k - 2.5) * 0.3 + rr(-0.08, 0.08), rr(0.2, 0.46),
          rr(-0.5, 0.9) + (R() < 0.5 ? Math.PI : 0), 10, 13, 0, k * 1.7);
      }
      for (k = 0; k < 9; k++) crack(rr(0, TAU), rr(0.4, 1.15), rr(0, TAU), 9, 14, 0, k * 2.3);
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('k', new T.Float32BufferAttribute(att, 3));
      g.setIndex(idx);
      var m = new T.Mesh(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, fog: false, side: T.DoubleSide,
        uniforms: { t: uT },
        vertexShader: 'attribute vec3 k;varying vec3 v;void main(){v=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: [
          'varying vec3 v;uniform float t;',
          'void main(){float a=abs(v.x);',
          'float p=.84+.16*sin(t*.7+v.y);',
          'float core=1.-smoothstep(.09,.17,a);',
          'float rim=(1.-smoothstep(.17,.32,a))*(1.-core)*.5;',
          'float halo=pow(max(0.,1.-a),2.2)*.32*p;',
          'float al=max(core*.94*p,rim+halo*(1.-rim));',
          'vec3 c=mix(vec3(1.,.70,.27),vec3(.24,.09,.27),clamp(rim*1.5,0.,1.));',
          'c=mix(c,vec3(1.,.89,.62),core);',
          'gl_FragColor=vec4(c,al*v.z);}'
        ].join('\n')
      }));
      m.renderOrder = -9;
      m.frustumCulled = false;
      W.add(m);
    })();

    // ============================================================
    // DESERTO
    // ============================================================
    function dune(x, z) {
      var w = Math.sin(x * 0.013 + z * 0.007) * 1.4;
      var a = 1 - Math.abs(Math.sin(x * 0.017 + z * 0.031 + w));
      var b = 1 - Math.abs(Math.sin(-x * 0.024 + z * 0.052 + w * 0.7 + 1.3));
      return Math.sin(x * 0.028) * Math.cos(z * 0.035) * 3.6 + a * a * 6.5 + b * b * 2.4 - 3.2 +
        Math.sin(x * 0.09 + z * 0.07) * 0.6;
    }
    function ghRaw(x, z) {
      var f = sm(30, 74, Math.sqrt(x * x + z * z));
      if (z > 0) { // frente sempre baixa: nada sobe na camera
        var s = sm(0, 25, z);
        f *= 1 - s + s * sm(60, 110, Math.abs(x));
      }
      return dune(x, z) * f;
    }
    var RN = 60, RS = 120, RMAX = 560;
    var gridH = new Float32Array((RN + 1) * RS);
    function ringR(i) { var q = i / RN; return RMAX * q * q; }
    // altura exata da malha, para tudo assentar na areia
    function groundY(x, z) {
      var r = Math.sqrt(x * x + z * z);
      var i = Math.min(RN - 1, Math.floor(RN * Math.sqrt(Math.min(r, RMAX) / RMAX)));
      var r0 = ringR(i), r1 = ringR(i + 1), t = cl((r - r0) / (r1 - r0), 0, 1);
      var a = Math.atan2(z, x) / TAU; if (a < 0) a += 1;
      var fj = a * RS, j = Math.floor(fj) % RS, u = fj - Math.floor(fj), j1 = (j + 1) % RS;
      var h0 = gridH[i * RS + j] * (1 - u) + gridH[i * RS + j1] * u;
      var h1 = gridH[(i + 1) * RS + j] * (1 - u) + gridH[(i + 1) * RS + j1] * u;
      return h0 + (h1 - h0) * t;
    }

    // livre = fora do corredor da luta/entradas e da frente da camera
    function clear(x, z, r) {
      var ax = Math.abs(x) - r;
      if (z + r > -40 && ax < 29) return false;
      if (z + r > 6 && ax < 88) return false;
      return true;
    }

    var sandMat = new T.MeshStandardMaterial({
      vertexColors: true, roughness: 0.96, metalness: 0, emissive: 0x2a1a07
    });
    sandMat.onBeforeCompile = function (s) {
      s.uniforms.uSN = { value: noiseTex };
      s.uniforms.uSV = { value: veinTex };
      s.uniforms.uST = uT;
      s.uniforms.uAC = { value: new T.Color(0xdeb05c) };
      s.uniforms.uGC = { value: new T.Color(0xffc24e) };
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSW=position;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', [
          '#include <common>',
          'varying vec3 vSW;uniform sampler2D uSN;uniform sampler2D uSV;',
          'uniform float uST;uniform vec3 uAC;uniform vec3 uGC;',
          'float sHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'
        ].join('\n'))
        .replace('#include <color_fragment>', [
          '#include <color_fragment>',
          'vec2 sP=vSW.xz;float sR=length(sP);',
          'vec3 sn1=texture2D(uSN,sP*.0061).rgb;',
          'vec3 sn2=texture2D(uSN,sP*.043+sn1.rg*.2).rgb;',
          'vec3 sn3=texture2D(uSN,sP*.31).rgb;',
          'float sAr=1.-smoothstep(28.,32.,sR+(sn2.r-.5)*5.);',
          // ondulacoes do vento, somem antes de virar serrilhado
          'float sPh=dot(sP,vec2(.62,3.1))+sn1.g*26.+sn2.g*5.;',
          'float sRp=1.-smoothstep(.7,2.2,fwidth(sPh));',
          'float sAmt=sRp*mix(smoothstep(.22,.68,sn1.b),.10,sAr);',
          'vec3 sC=diffuseColor.rgb;',
          'sC*=mix(vec3(.80,.74,.80),vec3(1.10,1.06,.98),sn1.r);',
          'sC*=(.9+.2*sn2.b)*(.93+.14*sn3.r);',
          'sC*=1.+.13*sin(sPh)*sAmt;',
          // arena: areia clara e compactada
          'sC=mix(sC,uAC*(.88+.16*sn2.r)*(.94+.11*sn3.g),sAr);',
          'float sEd=1.-smoothstep(.0,1.6,abs(sR+(sn2.r-.5)*5.-31.));',
          'sC*=1.-.16*sEd;',
          // aneis gravados
          'float sAA=fwidth(sR)+.02;float sTh=1./(1.+sAA*1.1);',
          'float d1=abs(sR-24.);float d2=abs(sR-18.5);',
          'float sG=max(1.-smoothstep(.36,.36+sAA,d1),(1.-smoothstep(.18,.18+sAA,d2))*.85)*sTh;',
          'float sGr=max(1.-smoothstep(.70,.70+sAA*1.5,d1),1.-smoothstep(.42,.42+sAA*1.5,d2));',
          'float sAn=atan(sP.y,sP.x);',
          'float sTk=abs(fract(sAn*48./6.2831853)-.5)*6.2831853*sR/48.;',
          'sTk=(1.-smoothstep(.09,.09+sAA,sTk))*smoothstep(20.0,20.3,sR)*(1.-smoothstep(22.2,22.5,sR))*sTh;',
          'sC*=1.-.42*sGr*(1.-sG);',
          'sC*=1.-.30*sTk;',
          'sC=mix(sC,vec3(.50,.27,.05),sG);',
          // veios: densos ao redor da arena, nunca dentro dela
          'float sVe=texture2D(uSV,sP*.021+sn1.rg*.15).r;',
          'float sVm=max(smoothstep(.5,.74,sn1.b),(1.-smoothstep(42.,80.,sR))*.85);',
          'sVe*=sVm*smoothstep(31.,38.,sR);',
          'sC=mix(sC,vec3(.62,.34,.06),sVe*.75);',
          'diffuseColor.rgb=sC;'
        ].join('\n'))
        .replace('#include <normal_fragment_maps>', [
          '#include <normal_fragment_maps>',
          'vec2 sGd=vec2(.196,.981)*cos(sPh)*.34*sAmt;',
          'sGd+=(sn3.rg-.5)*.20*(1.-smoothstep(8.,30.,length(vViewPosition)));',
          'normal=normalize(normal-(viewMatrix*vec4(sGd.x,0.,sGd.y,0.)).xyz);'
        ].join('\n'))
        .replace('#include <emissivemap_fragment>', [
          '#include <emissivemap_fragment>',
          'totalEmissiveRadiance+=uGC*sG*.46*(.8+.2*sin(sAn*3.-uST*.55));',
          'totalEmissiveRadiance+=uGC*sTk*.07;',
          'totalEmissiveRadiance+=uGC*sVe*(.42+.14*sin(uST*.8+sn2.r*14.));',
          // graos de ouro cintilando
          'vec2 sGc=sP*4.5;float sH=sHash(floor(sGc));',
          'float sGn=step(.972,sH)*(1.-smoothstep(.08,.34,length(fract(sGc)-.5)));',
          'sGn*=pow(.5+.5*sin(uST*1.3+sH*913.+vViewPosition.x*2.5),10.);',
          'sGn*=(1.-smoothstep(6.,20.,length(vViewPosition)))*mix(1.,.3,sAr);',
          'totalEmissiveRadiance+=uGC*sGn*.7;'
        ].join('\n'));
    };
    sandMat.customProgramCacheKey = function () { return 'eris-sand-v2'; };

    (function () {
      var pos = [], col = [], idx = [], i, j;
      var lo = C(0xb27c3a), hi = C(0xe8bc64), sh = C(0x8a5a5e);
      for (i = 0; i <= RN; i++) {
        for (j = 0; j < RS; j++) {
          var r = ringR(i), a = j / RS * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r;
          var y = ghRaw(x, z);
          gridH[i * RS + j] = y;
          pos.push(x, y, z);
          var c = mixC(lo, hi, sm(-4, 6, y));
          c = mixC(c, sh, 0.3 * (1 - sm(-5, 0, y)));
          c = mulC(c, 1 + hash(i, j, 1) * 0.08);
          col.push(c[0], c[1], c[2]);
          if (i < RN) {
            var j1 = (j + 1) % RS, p = i * RS + j, q = i * RS + j1, u = (i + 1) * RS + j, v = (i + 1) * RS + j1;
            idx.push(u, p, v, v, p, q);
          }
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      W.add(new T.Mesh(g, sandMat));
    })();

    // ---------- sombras de contato (alongadas para longe do sol) ----------
    var sh = { p: [], k: [], i: [] };
    function blob(x, z, r, st) {
      st *= 1 - sm(130, 270, Math.sqrt(x * x + z * z));
      if (st < 0.03) return;
      var N = 12, K = [0, 0.34, 0.67, 1], base = sh.p.length / 3;
      for (var k = 0; k < 4; k++) {
        for (var j = 0; j < N; j++) {
          var a = j / N * TAU, ca = Math.cos(a), sa = Math.sin(a);
          var d = r * (1.35 + 1.5 * Math.max(0, ca * 0.76 - sa * 0.65)) * K[k];
          var px = x + ca * d, pz = z + sa * d;
          sh.p.push(px, groundY(px, pz) + 0.3, pz);
          sh.k.push(K[k], st);
          if (k < 3) {
            var j1 = (j + 1) % N, p = base + k * N + j, q = base + k * N + j1, u = p + N, v = q + N;
            sh.i.push(u, p, v, v, p, q);
          }
        }
      }
    }

    // ============================================================
    // ESPIRAS, ARCOS E ENTULHO DO DESERTO
    // ============================================================
    var sRock = new Builder(0.22), sGlow = new Builder(0.3);

    function groundSpire(x, z, h, r, o) {
      if (Math.abs(x) < 48 && z > -170 && h > 13) { r *= 13 / h; h = 13; } // vista central aberta
      if (!clear(x, z, r * 1.7)) return false;
      spire(sRock, sGlow, x, groundY(x, z) - 1.2 - r * 0.12, z, h, r, o);
      blob(x, z, r * 1.25, 0.6);
      return true;
    }
    function cluster(cx, cz, cs) {
      var n = 3 + (R() * 4 | 0), h0 = rr(24, 36) * cs, r0 = h0 * rr(0.14, 0.19);
      var near = Math.sqrt(cx * cx + cz * cz) < 175;
      for (var k = 0; k < n; k++) {
        var a = rr(0, TAU), d = k ? r0 * rr(1.1, 2.9) : 0;
        var x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
        var h = k ? h0 * rr(0.2, 0.62) : h0, r = k ? h * rr(0.14, 0.2) : r0;
        var ok = groundSpire(x, z, h, r, {
          sides: k ? 7 : 9, rows: k ? 5 : 8, broken: R() < 0.24, tip: R() < 0.3, us: near ? 1 / 24 : 1 / 44
        });
        if (ok && near && R() < 0.38) {
          var ca = rr(0, TAU), qx = x + Math.cos(ca) * r * 1.35, qz = z + Math.sin(ca) * r * 1.35;
          var cs2 = cl(r * 0.9, 1.5, 5);
          if (clear(qx, qz, cs2)) crystals(sGlow, qx, groundY(qx, qz), qz, cs2, R() < 0.6);
        }
      }
      for (var q = 0; q < 4; q++) {
        var a2 = rr(0, TAU), d2 = r0 * rr(1.5, 3.6), s2 = rr(0.6, 2.4);
        var ex = cx + Math.cos(a2) * d2, ez = cz + Math.sin(a2) * d2;
        if (clear(ex, ez, s2)) {
          stone(sRock, ex, groundY(ex, ez) + s2 * 0.15, ez, s2, rr(0.5, 0.85), mixC(P.dark, P.ochre, R()));
          blob(ex, ez, s2, 0.4);
        }
      }
    }
    // mais densidade onde a camera olha (z negativo)
    function scatter(minR, maxR) {
      var a = R() < 0.82 ? rr(Math.PI * 0.98, TAU * 1.01) : rr(0, Math.PI);
      var d = minR + (maxR - minR) * Math.pow(R(), 0.8);
      return [Math.cos(a) * d, Math.sin(a) * d];
    }

    // molduras principais
    cluster(-66, -60, 1.45);
    cluster(72, -66, 1.6);
    cluster(-122, -118, 1.9);
    cluster(130, -148, 2.1);
    cluster(-64, -205, 2.1);
    cluster(58, -225, 2.3);
    var i, p2;
    for (i = 0; i < 28; i++) {
      p2 = scatter(85, 330);
      cluster(p2[0], p2[1], Math.sqrt(p2[0] * p2[0] + p2[1] * p2[1]) > 170 ? rr(1.3, 2.7) : rr(0.8, 1.5));
    }
    // espiras baixas nas laterais da arena
    for (i = 0; i < 26; i++) {
      var hs = rr(3, 9);
      groundSpire((i % 2 ? 1 : -1) * rr(34, 76), rr(-40, 1), hs, hs * rr(0.16, 0.24),
        { sides: 7, rows: 4, broken: R() < 0.3, tip: R() < 0.35, us: 1 / 16 });
    }
    for (i = 0; i < 80; i++) {
      p2 = scatter(50, 300);
      var hq = rr(4, 13);
      groundSpire(p2[0], p2[1], hq, hq * rr(0.14, 0.22), { sides: 6, rows: 4, broken: R() < 0.3 });
    }
    // cristais isolados emoldurando os lados
    [[-37, -22, 3.4, 1], [41, -29, 4, 0], [-52, -8, 3, 0], [56, -12, 3.6, 1], [-35, -48, 4.4, 1], [38, -53, 4.2, 0]]
      .forEach(function (c) {
        if (!clear(c[0], c[1], c[2])) return;
        crystals(sGlow, c[0], groundY(c[0], c[1]), c[1], c[2], !!c[3]);
        blob(c[0], c[1], c[2] * 0.5, 0.45);
      });

    // arcos de pedra quebrados
    function arch(x, z, rad, hgt, rot, th) {
      var e = [Math.cos(rot), 0, Math.sin(rot)], ref = [-e[2], 0, e[0]];
      function arm(t0, t1) {
        var n = 9, pts = [], rads = [], cols = [];
        var fx = x + e[0] * Math.cos(t0) * rad, fz = z + e[2] * Math.cos(t0) * rad;
        var by = groundY(fx, fz) - 3;
        for (var k = 0; k <= n; k++) {
          var t = t0 + (t1 - t0) * k / n;
          pts.push([x + e[0] * Math.cos(t) * rad, by + Math.sin(t) * hgt, z + e[2] * Math.cos(t) * rad]);
          rads.push(th * (1.45 - 0.7 * Math.sin(t)) * (1 + 0.24 * hash(k, rad, t0)));
          cols.push(mixC(mixC(P.sand, P.dark, sm(0, 0.12, k / n)), P.ochre, sm(0.15, 1, k / n)));
        }
        var L = pts[n], M = pts[n - 1];
        pts.push([L[0] + (L[0] - M[0]) * 0.12, L[1] + (L[1] - M[1]) * 0.12, L[2] + (L[2] - M[2]) * 0.12]);
        rads.push(0);
        cols.push(P.gold);
        tube(sRock, pts, rads, ref, 8, 0.4, cols, 1 / 30);
        blob(fx, fz, th * 1.7, 0.55);
      }
      arm(0, rr(1.65, 1.95));
      arm(Math.PI, Math.PI - rr(0.6, 0.85));
      for (var q = 0; q < 6; q++) { // pedacos caidos sob o vao
        var u = rr(-0.75, 0.1) * rad, s = rr(1.4, 4);
        var qx = x + e[0] * u + rr(-6, 6), qz = z + e[2] * u + rr(-6, 6);
        if (clear(qx, qz, s)) {
          stone(sRock, qx, groundY(qx, qz) + s * 0.2, qz, s, rr(0.6, 0.9), mixC(P.brown, P.ochre, R()));
          blob(qx, qz, s, 0.45);
        }
      }
    }
    arch(-138, -178, 36, 56, 0.35, 6);
    arch(152, -212, 42, 66, -0.4, 7);
    arch(4, -290, 48, 58, 0.12, 7.5);

    // pedras e pepitas
    for (i = 0; i < 150; i++) { // borda da arena
      p2 = scatter(31, 64);
      var se = rr(0.25, 1.05);
      if (!clear(p2[0], p2[1], se)) continue;
      if (R() < 0.62) stone(sRock, p2[0], groundY(p2[0], p2[1]) + se * 0.12, p2[1], se, rr(0.5, 0.85), mixC(P.dark, P.ochre, R()));
      else gem(sGlow, p2[0], groundY(p2[0], p2[1]) + se * 0.25, p2[1], se * 0.55, P.glowLo, P.glowHi);
    }
    for (i = 0; i < 260; i++) {
      p2 = scatter(60, 320);
      var sr = rr(0.5, 2.6);
      if (clear(p2[0], p2[1], sr)) {
        stone(sRock, p2[0], groundY(p2[0], p2[1]) + sr * 0.15, p2[1], sr, rr(0.45, 0.85), mixC(P.dark, P.ochre, R()));
      }
    }
    for (i = 0; i < 190; i++) {
      p2 = scatter(50, 240);
      var sg = rr(0.25, 0.8);
      if (clear(p2[0], p2[1], sg)) gem(sGlow, p2[0], groundY(p2[0], p2[1]) + sg * 0.4, p2[1], sg, P.glowLo, P.glowHi);
    }

    // malha unica das sombras de contato
    (function () {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(sh.p, 3));
      g.setAttribute('k', new T.Float32BufferAttribute(sh.k, 2));
      g.setIndex(sh.i);
      var m = new T.Mesh(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, fog: false, side: T.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        vertexShader: 'attribute vec2 k;varying vec2 v;void main(){v=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec2 v;void main(){float a=1.-v.x;gl_FragColor=vec4(.17,.07,.13,a*a*(3.-2.*a)*v.y);}'
      }));
      m.renderOrder = -8;
      W.add(m);
    })();

    // ============================================================
    // ILHAS FLUTUANTES
    // ============================================================
    var layers = [];
    for (i = 0; i < 5; i++) {
      var lg = new T.Group();
      W.add(lg);
      layers.push({
        g: lg, rock: new Builder(0.22), glow: new Builder(0.3),
        ph: i * 1.9, sp: 0.26 + i * 0.045, amp: 0.9 + (i % 3) * 0.35
      });
    }
    var still = { rock: sRock, glow: sGlow }; // teto e ilhas distantes

    // [fracao do raio, altura em espessuras]: quilha > borda > topo
    var PROF = [[0, -2.3], [0.2, -1.85], [0.46, -1.2], [0.74, -0.62], [0.95, -0.12],
      [1, 0.2], [0.93, 0.46], [0.6, 0.56], [0, 0.62]];
    function underY(d) {
      for (var k = 0; k < 4; k++) {
        if (d <= PROF[k + 1][0]) {
          var t = (d - PROF[k][0]) / (PROF[k + 1][0] - PROF[k][0]);
          return PROF[k][1] + (PROF[k + 1][1] - PROF[k][1]) * t;
        }
      }
      return -0.12;
    }
    function island(L, x, y, z, rad, th, o) {
      var S = o.seg || 14, ez = rr(0.62, 0.88), rot = rr(0, TAU), sd = R() * 80;
      var p1 = rr(0, TAU), p3 = rr(0, TAU), kx = rr(-0.16, 0.16) * rad, kz = rr(-0.12, 0.12) * rad;
      var us = o.us || 1 / 28;
      function outl(a) { return 1 + 0.16 * Math.sin(2 * a + p1) + 0.1 * Math.sin(3 * a + p3); }
      var deep = mixC(P.dark, P.violet, 0.55);
      var pal = [deep, mixC(deep, P.dark, 0.5), P.dark, P.brown, mixC(P.brown, P.ochre, 0.7),
        mixC(P.ochre, P.sand, 0.4), P.sand, P.sandHi, P.sandHi];
      var rings = [], cols = [], k, j;
      for (k = 0; k < PROF.length; k++) {
        var ring = [], f = PROF[k][0], dp = cl(-PROF[k][1] / 2.3, 0, 1);
        for (j = 0; j < S; j++) {
          var a = j / S * TAU;
          var q = rad * f * outl(a) * (1 + 0.26 * hash(j, sd, 5) + (k < 6 ? 0.2 * hash(j, k + sd, 9) : 0));
          var yy = f === 0 ? 0 : (k < 6 ? hash(k, j + sd, 2) * th * 0.34 : hash(k, j + sd, 4) * th * 0.1);
          ring.push([x + kx * dp + Math.cos(a + rot) * q, y + th * PROF[k][1] + yy,
            z + kz * dp + Math.sin(a + rot) * q * ez]);
        }
        rings.push(ring);
        cols.push(pal[k]);
      }
      loft(L.rock, rings, cols, us);

      // estalactites embaixo
      var n = Math.round(cl(rad * 0.42, 5, 17) * (o.dens || 1));
      for (k = 0; k < n; k++) {
        var a2 = rr(0, TAU), d = Math.sqrt(R()) * 0.8, q2 = d * rad * outl(a2) * 0.92;
        var dd = cl(-underY(d) / 2.3, 0, 1);
        var h = th * o.spk * rr(0.45, 1.7) * (1.25 - d * 0.7);
        spire(L.rock, L.glow, x + kx * dd + Math.cos(a2 + rot) * q2, y + th * (underY(d) + 0.28),
          z + kz * dd + Math.sin(a2 + rot) * q2 * ez, h, h * rr(0.13, 0.2),
          { down: true, sides: o.far ? 5 : 6, rows: o.far ? 3 : 4, lean: 0.07, tip: R() < 0.45, us: us });
      }
      // vida em cima
      function top(fr) {
        var a3 = rr(0, TAU), q3 = Math.sqrt(R()) * fr * rad * outl(a3) * 0.85;
        return [x + Math.cos(a3 + rot) * q3, y + th * 0.46, z + Math.sin(a3 + rot) * q3 * ez];
      }
      var t;
      for (k = 0; k < (o.far ? 2 : 4); k++) {
        t = top(0.75);
        var h2 = th * rr(0.6, 1.9) * Math.min(1.4, o.spk);
        spire(L.rock, L.glow, t[0], t[1], t[2], h2, h2 * rr(0.17, 0.26),
          { sides: 6, rows: 4, broken: R() < 0.3, tip: R() < 0.25, us: us });
      }
      if (o.far) return;
      for (k = 0; k < 5; k++) {
        t = top(0.85);
        var s = th * rr(0.1, 0.32);
        stone(L.rock, t[0], t[1] + s * 0.4, t[2], s, rr(0.55, 0.9), mixC(P.dark, P.ochre, R()));
      }
      for (k = 0; k < 2; k++) {
        t = top(0.8);
        crystals(L.glow, t[0], t[1], t[2], th * rr(0.5, 0.95), k === 0);
      }
      // cristal pendurado sob a borda
      var ae = rr(0, TAU), re = rad * 0.72 * outl(ae);
      gem(L.glow, x + Math.cos(ae + rot) * re, y - th * 0.85, z + Math.sin(ae + rot) * re * ez,
        th * 0.24, P.cryVLo, P.cryVHi);
    }

    // ilhas principais (as que recebem fragmentos em orbita)
    var heroes = [
      { x: -80, y: 46, z: -68, r: 27, th: 5.4, l: 0 },
      { x: 94, y: 58, z: -100, r: 33, th: 6.4, l: 1 },
      { x: -8, y: 35, z: -146, r: 29, th: 5.2, l: 2 },
      { x: 132, y: 36, z: -18, r: 29, th: 5, l: 3 }
    ];
    var placed = [];
    heroes.forEach(function (h) {
      island(layers[h.l], h.x, h.y, h.z, h.r, h.th, { spk: 1.35, seg: 18 });
      placed.push([h.x, h.y, h.z, h.r]);
    });
    for (i = 0; i < 26; i++) {
      p2 = scatter(120, 330);
      var fd = Math.sqrt(p2[0] * p2[0] + p2[1] * p2[1]);
      var fr = rr(10, 27) * (fd > 210 ? 1.45 : 1), fy = rr(42, 92);
      if (p2[1] + fr > 0 && Math.abs(p2[0]) - fr < 100) continue; // nao tampa a camera
      var hit = false;
      for (var q = 0; q < placed.length; q++) {
        var o2 = placed[q], ddx = o2[0] - p2[0], ddz = o2[2] - p2[1];
        if (Math.sqrt(ddx * ddx + ddz * ddz) < (o2[3] + fr) * 0.95 && Math.abs(o2[1] - fy) < 26) { hit = true; break; }
      }
      if (hit) continue;
      placed.push([p2[0], fy, p2[1], fr]);
      island(layers[i % 5], p2[0], fy, p2[1], fr, fr * rr(0.17, 0.24), { spk: rr(0.9, 1.4), seg: 13, dens: 0.8 });
    }

    // teto do mundo invertido: alto, sempre atras ou ao lado da arena
    [[-165, 130, -238, 60], [8, 144, -305, 68], [182, 126, -252, 62], [-98, 160, -158, 46],
      [112, 162, -170, 50], [-262, 140, -96, 56], [266, 138, -86, 54], [-200, 168, 95, 56], [210, 168, 100, 56]
    ].forEach(function (c) {
      island(still, c[0], c[1], c[2], c[3], rr(9.5, 12.5), { spk: 2.3, seg: 18, far: true, dens: 1.15, us: 1 / 48 });
    });
    // ilhas distantes na neblina
    for (i = 0; i < 13; i++) {
      var da = i < 9 ? Math.PI + (i + 0.5) / 9 * Math.PI + rr(-0.1, 0.1) : rr(0.2, Math.PI - 0.2);
      var dr = rr(335, 392), dz = rr(20, 42);
      island(still, Math.cos(da) * dr, rr(66, 128), Math.sin(da) * dr, dz, dz * rr(0.16, 0.22),
        { spk: 1.6, seg: 11, far: true, dens: 0.6, us: 1 / 60 });
    }

    addMesh(sRock, rockMat, W);
    addMesh(sGlow, glowMat, W);
    layers.forEach(function (L) {
      addMesh(L.rock, rockMat, L.g);
      addMesh(L.glow, glowMat, L.g);
    });

    // ---------- fragmentos em orbita ----------
    var frags = [], FR = 44, fragMesh;
    (function () {
      var b = new Builder(0.25);
      stone(b, 0, 0, 0, 1, 0.85, P.ochre);
      fragMesh = new T.InstancedMesh(buildGeo(b), fragMat, FR);
      fragMesh.frustumCulled = false;
      for (var k = 0; k < FR; k++) {
        var h = heroes[k % heroes.length];
        frags.push({
          h: h, r: h.r * rr(1.12, 1.45), a: rr(0, TAU), v: rr(0.018, 0.045) * (k % 8 < 4 ? 1 : -1),
          y: rr(-1.5, 1.1) * h.th, s: rr(0.35, 1.5), sx: rr(0.7, 1.3), sy: rr(0.6, 1.4),
          w: rr(0.08, 0.3), p: rr(0, TAU)
        });
      }
      W.add(fragMesh);
    })();

    // ============================================================
    // CORDILHEIRA EM CAMADAS
    // ============================================================
    (function () {
      function pn(u, n, s) {
        var x = u * n, k = Math.floor(x), f = x - k;
        f = f * f * (3 - 2 * f);
        var a = hash(k % n, s, 3) + 0.5, b = hash((k + 1) % n, s, 3) + 0.5;
        return a + (b - a) * f;
      }
      var b = new Builder(0.12, true), N = 150;
      var haze = [C(0xb98a58), C(0xc49867), C(0xcda577)];
      var body = [C(0x4c3040), C(0x6d4a55), C(0x8d6a68)];
      [[430, 62], [488, 104], [545, 158]].forEach(function (L, l) {
        var top = [], m1 = [], m2 = [], bot = [];
        for (var j = 0; j < N; j++) {
          var u = j / N, a = u * TAU;
          var n1 = pn(u, 9 + l * 2, l + 1), n2 = pn(u, 25 + l * 6, l + 11), n3 = pn(u, 61, l + 21);
          var h = 0.2 + 0.5 * n1 * n1 + 0.42 * (1 - Math.abs(2 * n2 - 1)) * (0.4 + n1 * 0.6) + 0.12 * n3;
          if (pn(u, 7 + l, l + 31) > 0.62) h = Math.min(h, 0.5 + 0.05 * n3); // mesetas
          if (hash(j, l, 8) > 0.42) h *= 1.28;                               // agulhas
          h *= L[1];
          var put = function (arr, r, y, jt) {
            r += hash(j, y + l, 6) * jt;
            var aj = a + hash(j, r, 7) * 0.012;
            arr.push([Math.cos(aj) * r, y, Math.sin(aj) * r]);
          };
          put(top, L[0], h, 5);
          put(m1, L[0] - 6, h * (0.68 + 0.14 * hash(j, l, 2)), 9);
          put(m2, L[0] - 16, h * (0.34 + 0.14 * hash(j, l, 4)), 11);
          put(bot, L[0] - 30, -10, 4);
        }
        loft(b, [top, m1, m2, bot], [body[l], mixC(body[l], haze[l], 0.22),
          mixC(body[l], haze[l], 0.6), haze[l]], 0.01);
      });
      addMesh(b, new T.MeshBasicMaterial({ vertexColors: true }), W);
    })();

    // ---------- faixas de neblina dourada entre as camadas ----------
    (function () {
      var pos = [], uv = [], idx = [], N = 48;
      [[398, 44, 0.5], [466, 70, 0.55]].forEach(function (L) {
        var base = pos.length / 3;
        for (var j = 0; j <= N; j++) {
          var a = j / N * TAU, c = Math.cos(a) * L[0], s = Math.sin(a) * L[0];
          pos.push(c, -8, s, c, L[1], s);
          uv.push(j / N, 0, L[2], j / N, 1, L[2]);
          if (j < N) { var q = base + j * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
        }
      });
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('k', new T.Float32BufferAttribute(uv, 3));
      g.setIndex(idx);
      var m = new T.Mesh(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, fog: false, side: T.DoubleSide,
        uniforms: { t: uT, nz: { value: noiseTex } },
        vertexShader: 'attribute vec3 k;varying vec3 v;void main(){v=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: [
          'varying vec3 v;uniform float t;uniform sampler2D nz;',
          'void main(){float n=texture2D(nz,vec2(v.x*6.+t*.002,v.y*.22+v.z)).r;',
          'float a=pow(1.-v.y,1.8)*v.z*(.55+.6*n);',
          'gl_FragColor=vec4(.83,.60,.36,a);}'
        ].join('\n')
      }));
      m.renderOrder = -7;
      m.frustumCulled = false;
      W.add(m);
    })();

    // ---------- luz dourada vazando entre as lajes ----------
    (function () {
      var pos = [], k = [], idx = [];
      [[-78, -262, 12, 40, 14], [98, -278, 13, 44, -18], [-215, -196, 12, 38, 20],
        [222, -200, 12, 38, -22], [34, -222, 7, 26, -8]].forEach(function (s, n) {
        var b = pos.length / 3;
        pos.push(s[0] - s[2], 142, s[1], s[0] + s[2], 142, s[1],
          s[0] + s[4] - s[3], -2, s[1] + 8, s[0] + s[4] + s[3], -2, s[1] + 8);
        k.push(0, 1, n, 1, 1, n, 0, 0, n, 1, 0, n);
        idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      });
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('k', new T.Float32BufferAttribute(k, 3));
      g.setIndex(idx);
      var m = new T.Mesh(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, fog: false, side: T.DoubleSide,
        blending: T.AdditiveBlending,
        uniforms: { t: uT, nz: { value: noiseTex } },
        vertexShader: 'attribute vec3 k;varying vec3 v;void main(){v=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: [
          'varying vec3 v;uniform float t;uniform sampler2D nz;',
          'void main(){float s=sin(clamp(v.x,0.,1.)*3.14159);',
          'float n=texture2D(nz,vec2(v.x*.55+v.z*.21,v.y*.05-t*.003)).r;',
          'float a=s*s*smoothstep(0.,.28,v.y)*(1.-smoothstep(.86,1.,v.y));',
          'a*=(.45+.75*n)*(.88+.12*sin(t*.4+v.z*2.));',
          'gl_FragColor=vec4(1.,.74,.36,a*.17);}'
        ].join('\n')
      }));
      m.renderOrder = -6;
      W.add(m);
    })();

    // ---------- areia soprada rente ao chao, so nos lados e no fundo ----------
    (function () {
      var pos = [], idx = [], i0 = Math.floor(RN * Math.sqrt(34 / RMAX)), i1 = Math.ceil(RN * Math.sqrt(150 / RMAX));
      for (var a = i0; a <= i1; a++) {
        for (var j = 0; j < RS; j++) {
          var r = ringR(a), an = j / RS * TAU, z = Math.sin(an) * r;
          pos.push(Math.cos(an) * r, gridH[a * RS + j] + 0.7, z);
          if (a < i1 && z < 14) {
            var j1 = (j + 1) % RS, p = (a - i0) * RS + j, q = (a - i0) * RS + j1;
            idx.push(p + RS, p, q + RS, q + RS, p, q);
          }
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      var m = new T.Mesh(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, fog: false,
        uniforms: { t: uT, nz: { value: noiseTex } },
        vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: [
          'varying vec3 w;uniform float t;uniform sampler2D nz;',
          'void main(){float r=length(w.xz);',
          'float m=max(smoothstep(30.,46.,abs(w.x)),1.-smoothstep(-64.,-46.,w.z));',
          'm*=smoothstep(35.,46.,r)*(1.-smoothstep(95.,145.,r))*(1.-smoothstep(-4.,10.,w.z));',
          'float g=texture2D(nz,w.xz*.006+vec2(-t*.012,0.)).g;',
          'float s=texture2D(nz,vec2(w.x*.011-t*.05,w.z*.10+g*.35)).r;',
          'gl_FragColor=vec4(.94,.74,.42,m*smoothstep(.55,.92,s)*smoothstep(.3,.7,g)*.34);}'
        ].join('\n')
      }));
      m.renderOrder = -5;
      W.add(m);
    })();

    // ---------- poeira dourada (animada na GPU) ----------
    (function () {
      var N = 700, pos = [], sd = [];
      for (var k = 0; k < N; k++) {
        pos.push(rr(-230, 230), rr(0, 130), rr(-270, 60));
        sd.push(R(), R(), R());
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('sd', new T.Float32BufferAttribute(sd, 3));
      var uPx = { value: 400 }, size = new T.Vector2();
      var m = new T.Points(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending,
        uniforms: { t: uT, px: uPx },
        vertexShader: [
          'attribute vec3 sd;uniform float t;uniform float px;varying float al;',
          'void main(){vec3 p=position;',
          'p.y=mod(p.y+t*(.9+sd.x*1.3),130.);',
          'p.x+=sin(t*.25+sd.y*40.)*3.;p.z+=cos(t*.2+sd.z*40.)*3.;',
          'vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;',
          'float ds=max(.1,-mv.z);',
          'gl_PointSize=clamp((.035+sd.z*.05)*projectionMatrix[1][1]*px/ds,1.5,14.);',
          'al=smoothstep(1.5,5.,ds)*(1.-smoothstep(40.,70.,ds));',
          'al*=.55+.45*sin(t*(.6+sd.x)+sd.y*60.);',
          'al*=smoothstep(0.,6.,p.y)*(1.-smoothstep(112.,130.,p.y));',
          // mais discreta na faixa da luta
          'al*=mix(.3,1.,max(smoothstep(26.,36.,abs(p.x)),1.-smoothstep(-40.,-20.,p.z)));}'
        ].join('\n'),
        fragmentShader: [
          'varying float al;void main(){float d=length(gl_PointCoord-.5)*2.;',
          'float a=max(0.,1.-d);gl_FragColor=vec4(1.,.80,.42,a*a*al*.75);}'
        ].join('\n')
      }));
      m.renderOrder = -4;
      m.frustumCulled = false;
      m.onBeforeRender = function (renderer) {
        renderer.getDrawingBufferSize(size);
        uPx.value = size.y * 0.5;
      };
      W.add(m);
    })();

    // ---------- luzes pontuais: ouro no fundo, violeta na lateral ----------
    [[0xffc55a, 0, 30, -46, 36, 46], [0x9a6bff, -72, 38, -58, 30, 52]].forEach(function (p) {
      var l = new T.PointLight(p[0], p[4], p[5], 1.8);
      l.position.set(p[1], p[2], p[3]);
      W.add(l);
    });

    // ============================================================
    // ANIMACAO
    // ============================================================
    var mM = new T.Matrix4(), mQ = new T.Quaternion(), mE = new T.Euler();
    var mP = new T.Vector3(), mS = new T.Vector3();
    root.userData.update = function (t) {
      var k;
      uT.value = t;
      uGl.value = 0.4 + 0.05 * Math.sin(t * 0.7);
      rockMat.emissiveIntensity = fragMat.emissiveIntensity = 0.85 + 0.1 * Math.sin(t * 0.55);
      for (k = 0; k < layers.length; k++) {
        layers[k].g.position.y = layers[k].amp * Math.sin(t * layers[k].sp + layers[k].ph);
      }
      for (k = 0; k < FR; k++) {
        var f = frags[k], a = f.a + t * f.v;
        mP.set(f.h.x + Math.cos(a) * f.r,
          f.h.y + f.y + layers[f.h.l].g.position.y + Math.sin(t * 0.3 + f.p) * 0.8,
          f.h.z + Math.sin(a) * f.r * 0.82);
        mE.set(t * f.w + f.p, t * f.w * 0.7, f.p);
        mQ.setFromEuler(mE);
        mS.set(f.s * f.sx, f.s * f.sy, f.s);
        mM.compose(mP, mQ, mS);
        fragMesh.setMatrixAt(k, mM);
      }
      fragMesh.instanceMatrix.needsUpdate = true;
    };
    root.userData.update(0);

    return root;
  }

  function erisDimensionSkyTexture(T) {
    var cv = document.createElement('canvas');
    cv.width = 16; cv.height = 256;
    var ctx = cv.getContext('2d');
    var gr = ctx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, ERIS_DIMENSION_STAGE.background.top);
    gr.addColorStop(0.55, ERIS_DIMENSION_STAGE.background.middle);
    gr.addColorStop(1, ERIS_DIMENSION_STAGE.background.bottom);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 16, 256);
    var tex = new T.CanvasTexture(cv);
    if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  global.ERIS_DIMENSION_STAGE = ERIS_DIMENSION_STAGE;
  global.createErisDimensionStage = createErisDimensionStage;
  global.erisDimensionSkyTexture = erisDimensionSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      ERIS_DIMENSION_STAGE: ERIS_DIMENSION_STAGE,
      createErisDimensionStage: createErisDimensionStage,
      erisDimensionSkyTexture: erisDimensionSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);