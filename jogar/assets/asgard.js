/*
 * Gods X Gods: Eternal War — cenário Asgard (versão definitiva)
 *
 * Mesma praça celestial de sempre (círculos de runas, colunatas,
 * braseiros azuis, valquírias, castelo, árvore dourada, galáxias
 * e aurora), refeita por inteiro:
 * - mundo em escala 0,55 e recuado em z, com o primeiro círculo
 *   de runas centrado na arena (chão plano, corredor livre);
 * - pedra, telha, madeira, ouro, vitrais e runas em canvas;
 * - geometria mesclada por material + InstancedMesh, três luzes
 *   pontuais e animação quase toda na GPU;
 * - transparências sempre com renderOrder negativo, para nunca
 *   lavar os efeitos dos golpes.
 *
 * Uso no jogo (igual ao anterior):
 *   var ag = createAsgardStage(THREE);
 *   scene.add(ag); ag.visible = false;
 *   // por frame, se visível: ag.userData.update(tSegundos).
 */
(function (global) {
  'use strict';

  var ASGARD_STAGE = {
    id: 'asgard',
    name: 'Asgard',
    music: 'assets/asgard-musica.mp3', // oaths_in_iron (Pedro), loop só aqui
    groundY: 0,
    background: { top: '#070b26', middle: '#262a66', bottom: '#6a4a92' },
    fog: { color: 0x2e2f68, near: 26, far: 175 },
    fogIntro: { near: 40, far: 300 },
    lights: {
      hemiSky: 0x93a8ff, hemiGround: 0x4a3c58, hemiIntensity: 1.02,
      sunColor: 0xbcc8ff, sunIntensity: 1.6, sunPosition: [-12, 18, 10],
      rimColor: 0xffcf72, rimIntensity: 0.85
    },
    exposure: 1.1,
    cineDuration: 7.6,
    // Abre na árvore dourada sobre o castelo, cruza a praça diante
    // das colunatas, desce pelo eixo do portão e pousa na arena.
    cineShots: [
      [[-9, 6.5, 16], [6, 10, -30]],
      [[8.5, 4.6, 12.5], [-1, 5, -24]],
      [[-3.2, 2.4, 9], [0, 1.6, -9]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  function createAsgardStage(THREE) {
    var T = THREE, PI = Math.PI, TAU = PI * 2;
    var root = new T.Group();
    root.name = 'Asgard';
    root.userData.stage = ASGARD_STAGE;
    var W = new T.Group();
    W.scale.setScalar(0.55);
    W.position.z = -4.4;
    root.add(W);
    var SK = new T.Group(); // céu em escala própria, dentro do far
    SK.scale.setScalar(0.4);
    W.add(SK);

    var UT = { value: 0 }; // tempo compartilhado por todos os shaders
    var nav = typeof navigator !== 'undefined' ? navigator : {};
    var win = typeof window !== 'undefined' ? window : {};
    var lite = !!(nav.deviceMemory && nav.deviceMemory < 4);
    var PR = Math.min(win.devicePixelRatio || 1, 2);

    /* ---------- utilidades ---------- */
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function rr(a, b) { return a + rnd() * (b - a); }
    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function ss(a, b, x) { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }
    function V(x, y, z) { return new T.Vector3(x, y, z); }
    function mixC(a, b, k) { return new T.Color(a).lerp(new T.Color(b), clamp(k)); }

    var NT = new Float32Array(4096), ni;
    for (ni = 0; ni < 4096; ni++) NT[ni] = rnd();
    function hN(a, b, c) { return NT[(a * 73 + b * 1031 + c * 2749) & 4095]; }
    function n3(x, y, z) {
      var a = Math.floor(x), b = Math.floor(y), c = Math.floor(z);
      x -= a; y -= b; z -= c;
      x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z);
      var p = hN(a, b, c), q = hN(a, b + 1, c), r = hN(a, b, c + 1), s = hN(a, b + 1, c + 1);
      p += (hN(a + 1, b, c) - p) * x;
      q += (hN(a + 1, b + 1, c) - q) * x;
      r += (hN(a + 1, b, c + 1) - r) * x;
      s += (hN(a + 1, b + 1, c + 1) - s) * x;
      p += (q - p) * y; r += (s - r) * y;
      return p + (r - p) * z;
    }
    function fbm(x, y, z) {
      return (n3(x, y, z) * 0.5 + n3(x * 2.03 + 5, y * 2.03, z * 2.03) * 0.25 +
        n3(x * 4.1, y * 4.1 + 9, z * 4.1) * 0.125) / 0.875;
    }

    function cv(w, h, f, o) {
      o = o || {};
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      f(c.getContext('2d'), w, h, c);
      var t = new T.CanvasTexture(c);
      t.anisotropy = o.an || 4;
      if (o.rep) t.wrapS = t.wrapT = T.RepeatWrapping;
      if (!o.raw) {
        if ('colorSpace' in t && T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
        else if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
      }
      return t;
    }
    // Halo barato: reduz o próprio canvas e soma de volta ampliado.
    function bloomCanvas(g, c, w, h, k, alpha) {
      var s = document.createElement('canvas');
      s.width = Math.max(4, Math.round(w / k));
      s.height = Math.max(4, Math.round(h / k));
      s.getContext('2d').drawImage(c, 0, 0, s.width, s.height);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = alpha;
      g.drawImage(s, 0, 0, w, h);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }

    /* ---------- lotes de geometria mesclada ---------- */
    var D = new T.Object3D();
    D.rotation.order = 'YXZ';
    var UP = V(0, 1, 0), va = V(0, 0, 0), vn = V(0, 0, 0), vb = V(0, 0, 0),
      nm = new T.Matrix3(), cc = new T.Color();
    var UBOX = new T.BoxGeometry(1, 1, 1), UPLANE = new T.PlaneGeometry(1, 1);
    function X(x, y, z, rx, ry, rz, sx, sy, sz) {
      D.position.set(x, y, z);
      D.rotation.set(rx || 0, ry || 0, rz || 0);
      D.scale.set(sx || 1, sy || sx || 1, sz || sx || 1);
      D.updateMatrix();
      return D.matrix;
    }
    function flat(g) {
      if (g.index) g = g.toNonIndexed();
      g.computeVertexNormals();
      return g;
    }
    function Batch(tile, ao) {
      this.P = []; this.N = []; this.U = []; this.C = []; this.I = [];
      this.tile = tile || 5;
      this.ao = ao || 0; // altura do escurecimento junto ao chão
    }
    Batch.prototype = {
      vert: function (x, y, z, nx, ny, nz, u, v, c) {
        var k = this.ao ? 0.58 + 0.42 * ss(0, this.ao, y) : 1;
        this.P.push(x, y, z);
        this.N.push(nx, ny, nz);
        this.U.push(u, v);
        this.C.push(c.r * k, c.g * k, c.b * k);
      },
      put: function (geo, m, col, o) {
        o = o || {};
        var gp = geo.attributes.position, gn = geo.attributes.normal,
          gu = geo.attributes.uv, ix = geo.index, base = this.P.length / 3,
          us = o.us || 1, vs = o.vs || 1, tl = o.tile, i, ax, ay, az, u, v;
        nm.getNormalMatrix(m);
        cc.set(col);
        for (i = 0; i < gp.count; i++) {
          va.fromBufferAttribute(gp, i).applyMatrix4(m);
          vn.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize();
          if (tl) {
            ax = Math.abs(vn.x); ay = Math.abs(vn.y); az = Math.abs(vn.z);
            if (ay > ax && ay > az) { u = va.x; v = va.z; }
            else if (ax > az) { u = va.z; v = va.y; }
            else { u = va.x; v = va.y; }
            u /= tl; v /= tl;
          } else {
            u = gu.getX(i) * us; v = gu.getY(i) * vs;
          }
          this.vert(va.x, va.y, va.z, vn.x, vn.y, vn.z, u, v, cc);
        }
        if (ix) for (i = 0; i < ix.count; i++) this.I.push(base + ix.getX(i));
        else for (i = 0; i < gp.count; i++) this.I.push(base + i);
        return this;
      },
      box: function (w, h, d, col, x, y, z, rx, ry, rz) {
        return this.put(UBOX, X(x, y, z, rx, ry, rz, w, h, d), col, { tile: this.tile });
      },
      cyl: function (a, b, h, s, col, x, y, z, rx, ry, rz) {
        return this.put(new T.CylinderGeometry(a, b, h, s), X(x, y, z, rx, ry, rz), col, {
          us: Math.max(1, Math.round(TAU * Math.max(a, b) / this.tile)), vs: h / this.tile
        });
      },
      tor: function (R, r, col, x, y, z, rx, seg, arc) {
        return this.put(new T.TorusGeometry(R, r, 6, seg || 20, arc || TAU), X(x, y, z, rx), col);
      },
      ball: function (r, col, x, y, z, sx, sy, sz) {
        return this.put(new T.SphereGeometry(r, 10, 7), X(x, y, z, 0, 0, 0, sx, sy, sz), col);
      },
      lathe: function (pts, seg, col, x, y, z, s) {
        var g = new T.LatheGeometry(pts.map(function (p) {
          return new T.Vector2(p[0], p[1]);
        }), seg);
        return this.put(g, X(x, y, z, 0, 0, 0, s || 1), col, { us: 3, vs: 2 });
      },
      // Tronco de cone entre dois pontos (ra no início, rb no fim).
      limb: function (ax, ay, az, bx, by, bz, ra, rb, seg, col) {
        vb.set(bx - ax, by - ay, bz - az);
        var L = vb.length();
        vb.normalize();
        D.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
        D.quaternion.setFromUnitVectors(UP, vb);
        D.scale.set(1, 1, 1);
        D.updateMatrix();
        return this.put(new T.CylinderGeometry(rb, ra, L, seg), D.matrix, col, { us: 1, vs: L / this.tile });
      },
      // Polígono em leque, sentido anti-horário visto de frente.
      face: function (p, uv, col) {
        var a = p[0], b = p[1], c = p[2], base = this.P.length / 3, i;
        va.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        vb.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
        va.cross(vb).normalize();
        cc.set(col);
        for (i = 0; i < p.length; i++) {
          this.vert(p[i][0], p[i][1], p[i][2], va.x, va.y, va.z, uv[i][0], uv[i][1], cc);
        }
        for (i = 1; i < p.length - 1; i++) this.I.push(base, base + i, base + i + 1);
        return this;
      },
      geo: function () {
        var g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(this.U, 2));
        g.setAttribute('color', new T.Float32BufferAttribute(this.C, 3));
        g.setIndex(this.I);
        g.computeBoundingSphere();
        return g;
      }
    };
    function mesh(b, mat, cast, recv, ro) {
      var m = new T.Mesh(b.geo ? b.geo() : b, mat);
      m.castShadow = !!cast;
      m.receiveShadow = !!recv;
      if (ro) m.renderOrder = ro;
      W.add(m);
      return m;
    }
    // Instâncias: [x, y, z, rotY, sx, sy, sz, cor]
    function inst(geo, mat, L, cast, recv) {
      if (!L.length) return null;
      var im = new T.InstancedMesh(geo.geo ? geo.geo() : geo, mat, L.length);
      L.forEach(function (a, i) {
        var s = a[4] || 1;
        im.setMatrixAt(i, X(a[0], a[1], a[2], 0, a[3] || 0, 0, s, a[5] || s, a[6] || s));
        if (a[7] != null && im.setColorAt) im.setColorAt(i, cc.set(a[7]));
      });
      im.castShadow = !!cast;
      im.receiveShadow = !!recv;
      im.frustumCulled = false;
      W.add(im);
      return im;
    }

    /* ---------- runas nórdicas (traços em caixa 0..1) ---------- */
    var RUNES = [
      [.25, 0, .25, 1, .25, .35, .8, .05, .25, .65, .8, .35],
      [.2, 0, .2, 1, .2, 0, .8, .4, .8, .4, .8, 1],
      [.3, 0, .3, 1, .3, .25, .75, .5, .75, .5, .3, .75],
      [.3, 0, .3, 1, .3, 0, .8, .3, .3, .35, .8, .65],
      [.25, 0, .25, 1, .25, 0, .75, .25, .75, .25, .25, .5, .25, .5, .8, 1],
      [.72, .12, .3, .5, .3, .5, .72, .88],
      [.15, 0, .85, 1, .85, 0, .15, 1],
      [.3, 0, .3, 1, .3, 0, .75, .25, .75, .25, .3, .5],
      [.2, 0, .2, 1, .8, 0, .8, 1, .2, .35, .8, .65],
      [.5, 0, .5, 1, .22, .36, .78, .64],
      [.5, .1, .2, .4, .2, .4, .5, .65, .5, .35, .8, .6, .8, .6, .5, .9],
      [.5, 0, .5, 1, .5, 0, .8, .25, .5, 1, .2, .75],
      [.5, 0, .5, 1, .5, .42, .15, 0, .5, .42, .85, 0],
      [.5, 0, .5, 1, .5, 0, .15, .3, .5, 0, .85, .3],
      [.25, 0, .25, 1, .25, 0, .7, .25, .7, .25, .25, .5, .25, .5, .7, .75, .7, .75, .25, 1],
      [.15, 0, .15, 1, .85, 0, .85, 1, .15, 0, .5, .3, .5, .3, .85, 0],
      [.15, 0, .15, 1, .85, 0, .85, 1, .15, 0, .85, .45, .85, 0, .15, .45],
      [.35, 0, .35, 1, .35, 0, .75, .3],
      [.5, .15, .85, .5, .85, .5, .5, .85, .5, .85, .15, .5, .15, .5, .5, .15],
      [.15, 0, .15, 1, .85, 0, .85, 1, .15, 0, .85, 1, .85, 0, .15, 1]
    ];
    function rune(g, k, x, y, h, rot) {
      var r = RUNES[k % RUNES.length], i, w = h * 0.62;
      g.save();
      g.translate(x, y);
      g.rotate(rot || 0);
      g.beginPath();
      for (i = 0; i < r.length; i += 4) {
        g.moveTo((r[i] - .5) * w, (r[i + 1] - .5) * h);
        g.lineTo((r[i + 2] - .5) * w, (r[i + 3] - .5) * h);
      }
      g.stroke();
      g.restore();
    }

    /* ---------- texturas ---------- */
    function gray(l, b) {
      l = clamp(l);
      return 'rgb(' + Math.round(255 * l) + ',' + Math.round(249 * l) + ',' +
        Math.round((b || 236) * l) + ')';
    }
    function speck(g, x, y, w, h, n, s) {
      for (var i = 0; i < n; i++) {
        g.fillStyle = rnd() < 0.55 ? 'rgba(40,30,50,' + rr(.04, .16) + ')' : 'rgba(255,250,235,' + rr(.05, .2) + ')';
        g.fillRect(x + rnd() * w, y + rnd() * h, rr(1, s), rr(1, s));
      }
    }
    function crack(g, x, y, len, w) {
      var a = rnd() * TAU, i;
      g.strokeStyle = 'rgba(45,34,48,.42)';
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      for (i = 0; i < 6; i++) {
        a += rr(-.7, .7);
        x += Math.cos(a) * len / 6; y += Math.sin(a) * len / 6;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    function slab(g, x, y, w, h, l, gap, bev) {
      x += gap; y += gap; w -= gap * 2; h -= gap * 2;
      g.fillStyle = gray(l, rr(222, 246));
      g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(255,255,248,.26)';
      g.fillRect(x, y, w, bev); g.fillRect(x, y, bev, h);
      g.fillStyle = 'rgba(38,26,52,.3)';
      g.fillRect(x, y + h - bev, w, bev); g.fillRect(x + w - bev, y, bev, h);
    }
    var blockT = cv(512, 512, function (g) {
      g.fillStyle = '#76706e';
      g.fillRect(0, 0, 512, 512);
      for (var r = 0; r < 8; r++) {
        var e = [], k, l, w;
        for (k = 0; k < 4; k++) e.push((r % 2) * 64 + k * 128 + rr(-20, 20));
        e.push(e[0] + 512);
        for (k = 0; k < 4; k++) {
          l = rr(.7, .92); w = e[k + 1] - e[k];
          slab(g, e[k], r * 64, w, 64, l, 1.6, 3);
          slab(g, e[k] - 512, r * 64, w, 64, l, 1.6, 3);
        }
      }
      speck(g, 0, 0, 512, 512, 2600, 3);
      for (var i = 0; i < 9; i++) crack(g, rr(40, 470), rr(40, 470), rr(30, 80), 1.2);
    }, { rep: 1 });
    var plainT = cv(256, 256, function (g) {
      g.fillStyle = gray(.86);
      g.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 60; i++) {
        g.fillStyle = i % 2 ? 'rgba(90,74,96,.06)' : 'rgba(255,252,240,.09)';
        g.beginPath(); g.arc(rr(30, 226), rr(30, 226), rr(10, 30), 0, 7); g.fill();
      }
      speck(g, 0, 0, 256, 256, 1500, 2.6);
      for (i = 0; i < 6; i++) crack(g, rr(40, 216), rr(40, 216), rr(24, 60), 1);
    }, { rep: 1 });
    var paveT = cv(1024, 1024, function (g) {
      var c = 1024 / 5, i, j, k, x, y;
      g.fillStyle = '#5d5862';
      g.fillRect(0, 0, 1024, 1024);
      for (i = 0; i < 5; i++) {
        for (j = 0; j < 5; j++) {
          x = i * c; y = j * c; k = rnd();
          if (k < .24) {
            slab(g, x, y, c * .5, c, rr(.62, .84), 2, 4);
            slab(g, x + c * .5, y, c * .5, c, rr(.62, .84), 2, 4);
          } else if (k < .46) {
            slab(g, x, y, c, c * .42, rr(.62, .84), 2, 4);
            slab(g, x, y + c * .42, c, c * .58, rr(.62, .84), 2, 4);
          } else slab(g, x, y, c, c, rr(.64, .86), 2, 4);
          if (rnd() < .35) crack(g, x + rr(40, 160), y + rr(40, 160), rr(50, 110), 1.8);
        }
      }
      speck(g, 0, 0, 1024, 1024, 7000, 3.4);
    }, { rep: 1, an: 8 });
    var roofT = cv(256, 256, function (g) {
      g.fillStyle = '#3c3c48';
      g.fillRect(0, 0, 256, 256);
      for (var r = 0; r <= 8; r++) {
        for (var k = -1; k < 9; k++) {
          var x = k * 32 + (r % 2) * 16, y = r * 32, l = .62 + .34 * hN(((k % 8) + 8) % 8, r % 8, 3);
          var gr = g.createLinearGradient(0, y - 8, 0, y + 32);
          gr.addColorStop(0, gray(l * .55, 255));
          gr.addColorStop(1, gray(l, 255));
          g.fillStyle = gr;
          g.beginPath();
          g.moveTo(x + 1, y - 10); g.lineTo(x + 1, y + 14);
          g.arc(x + 16, y + 14, 15, PI, 0, true);
          g.lineTo(x + 31, y - 10);
          g.closePath(); g.fill();
          g.strokeStyle = 'rgba(18,18,36,.55)';
          g.lineWidth = 1.6; g.stroke();
        }
      }
    }, { rep: 1 });
    var woodT = cv(256, 256, function (g) {
      for (var p = 0; p < 4; p++) {
        g.fillStyle = gray(rr(.66, .9), 220);
        g.fillRect(p * 64, 0, 64, 256);
        for (var i = 0; i < 26; i++) {
          var x = p * 64 + rr(4, 60);
          g.strokeStyle = 'rgba(40,20,10,' + rr(.08, .3) + ')';
          g.lineWidth = rr(.6, 1.8);
          g.beginPath(); g.moveTo(x, 0);
          g.bezierCurveTo(x + rr(-5, 5), 90, x + rr(-5, 5), 170, x, 256);
          g.stroke();
        }
        g.fillStyle = 'rgba(16,8,4,.7)';
        g.fillRect(p * 64, 0, 2.4, 256);
      }
    }, { rep: 1 });
    var goldT = cv(256, 256, function (g) {
      var r = g.createRadialGradient(92, 78, 4, 118, 116, 150);
      r.addColorStop(0, '#fff0b4'); r.addColorStop(.18, '#f3c75c');
      r.addColorStop(.45, '#c78c28'); r.addColorStop(.72, '#7a4a12');
      r.addColorStop(1, '#3a2110');
      g.fillStyle = r; g.fillRect(0, 0, 256, 256);
      r = g.createLinearGradient(0, 128, 0, 196);
      r.addColorStop(0, 'rgba(50,26,8,0)'); r.addColorStop(.4, 'rgba(50,26,8,.5)');
      r.addColorStop(1, 'rgba(255,176,72,.32)');
      g.fillStyle = r; g.fillRect(0, 128, 256, 128);
      g.strokeStyle = 'rgba(134,160,255,.42)'; g.lineWidth = 12;
      g.beginPath(); g.arc(128, 128, 116, -1.5, .5); g.stroke();
    });
    var leafT = cv(256, 256, function (g) {
      for (var i = 0; i < 330; i++) {
        var a = rnd() * TAU, d = Math.pow(rnd(), .62) * 108, s = rr(6, 13);
        g.save();
        g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d * .82);
        g.rotate(rnd() * TAU);
        g.fillStyle = 'hsl(' + rr(36, 48) + ',' + rr(70, 92) + '%,' + rr(40, 78) + '%)';
        g.beginPath();
        g.moveTo(-s, 0);
        g.quadraticCurveTo(0, -s * .62, s, 0);
        g.quadraticCurveTo(0, s * .62, -s, 0);
        g.fill();
        g.restore();
      }
    });
    var winT = cv(64, 128, function (g) {
      function arch(m) {
        g.beginPath();
        g.moveTo(m, 128 - m); g.lineTo(m, 32);
        g.arc(32, 32, 32 - m, PI, 0);
        g.lineTo(64 - m, 128 - m); g.closePath();
      }
      arch(0); g.fillStyle = '#9c8a68'; g.fill();
      arch(4); g.fillStyle = '#4a3420'; g.fill();
      var r = g.createRadialGradient(32, 74, 4, 32, 66, 66);
      r.addColorStop(0, '#ffeeb4'); r.addColorStop(.45, '#f5b04a'); r.addColorStop(1, '#a4581c');
      arch(8); g.fillStyle = r; g.fill();
      g.strokeStyle = '#4a3018'; g.lineWidth = 3;
      g.beginPath();
      g.moveTo(32, 6); g.lineTo(32, 122);
      [36, 64, 92].forEach(function (y) { g.moveTo(8, y); g.lineTo(56, y); });
      g.stroke();
    });
    var runeT = cv(64, 1024, function (g, w, h, c) {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round';
      for (var i = 0; i < 14; i++) rune(g, i * 7 + 3, 32, 37 + i * 73, 48, 0);
      bloomCanvas(g, c, w, h, 8, .55);
    }, { raw: 1 });
    var noiseT = cv(128, 128, function (g) {
      var im = g.createImageData(128, 128), x, y, o, p, v, s;
      function tn(u, w, per, k) {
        var a = Math.floor(u * per), b = Math.floor(w * per), fx = u * per - a, fy = w * per - b;
        fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
        var a1 = (a + 1) % per, b1 = (b + 1) % per,
          m = hN(a, b, k), n = hN(a, b1, k);
        m += (hN(a1, b, k) - m) * fx; n += (hN(a1, b1, k) - n) * fx;
        return m + (n - m) * fy;
      }
      for (y = 0; y < 128; y++) {
        for (x = 0; x < 128; x++) {
          v = 0; s = .5;
          for (o = 0, p = 4; o < 4; o++, p *= 2) { v += tn(x / 128, y / 128, p, o + 11) * s; s *= .5; }
          p = (y * 128 + x) * 4;
          im.data[p] = im.data[p + 1] = im.data[p + 2] = v / .9375 * 255;
          im.data[p + 3] = 255;
        }
      }
      g.putImageData(im, 0, 0);
    }, { raw: 1, rep: 1 });

    /* ---------- materiais compartilhados ---------- */
    var blockM = new T.MeshStandardMaterial({
        map: blockT, vertexColors: true, roughness: .86, emissive: 0x241a14
      }),
      stoneM = new T.MeshStandardMaterial({ map: plainT, vertexColors: true, roughness: .8 }),
      roofM = new T.MeshStandardMaterial({
        map: roofT, vertexColors: true, roughness: .42, metalness: .15,
        emissive: 0x070c22, side: T.DoubleSide
      }),
      woodM = new T.MeshLambertMaterial({ map: woodT, vertexColors: true }),
      goldM = new T.MeshMatcapMaterial({ matcap: goldT, vertexColors: true }),
      litM = new T.MeshBasicMaterial({ vertexColors: true }),
      leafM = new T.MeshBasicMaterial({
        map: leafT, vertexColors: true, alphaTest: .45, side: T.DoubleSide, fog: false
      }),
      winM = new T.MeshBasicMaterial({ map: winT, alphaTest: .5 }),
      landM = new T.MeshLambertMaterial({ vertexColors: true });
    var S1 = 0xe4dbc6, S2 = 0xb8afa4, S3 = 0x8c8590, LAPIS = 0x40529a,
      G1 = 0xffffff, G2 = 0xcdbda6, BLUE = 0x3f68c8, BLUE2 = 0x2f4ea2,
      WOOD = 0x8a5c38, WOOD2 = 0x5e3d26, LIT = 0xffc964;

    var cs = new Batch(6, 5), rf = new Batch(4), gd = new Batch(4),
      ns = new Batch(5, 2.5), wd = new Batch(3, 1.5), lit = new Batch(4),
      rn = new Batch(4), Wn = [];

    /* ---------- halos (um único draw, sem estourar) ---------- */
    var GL = { P: [], Q: [], C: [], K: [], I: [] };
    function glow(x, y, z, size, hex, k, phase, amp, spd, bob) {
      var b = GL.P.length / 3, i, q = [-1, -1, 1, -1, 1, 1, -1, 1];
      for (i = 0; i < 4; i++) {
        GL.P.push(x, y, z);
        GL.Q.push(q[i * 2] * size, q[i * 2 + 1] * size);
        GL.C.push((hex >> 16 & 255) / 255 * k, (hex >> 8 & 255) / 255 * k, (hex & 255) / 255 * k);
        GL.K.push(phase || 0, amp || 0, spd || 1, bob || 0);
      }
      GL.I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }

    /* ================= CÉU ================= */
    var TREE = V(58, 0, -170);
    var nebT = cv(512, 256, function (g, w, h) {
      var im = g.createImageData(w, h), d = im.data, x, y, p, th, ph, st,
        dx, dy, dz, wp, a1, a2, v1, v2, s, bd, du;
      for (y = 0; y < h; y++) {
        th = y / h * PI * .56; dy = Math.cos(th); st = Math.sin(th);
        for (x = 0; x < w; x++) {
          ph = x / w * TAU;
          dx = -Math.cos(ph) * st; dz = Math.sin(ph) * st;
          wp = fbm(dx * 2 + 7, dy * 2 + 7, dz * 2 + 7) * 1.7;
          a1 = fbm(dx * 3 + wp + 20, dy * 3 + 20, dz * 3 + wp + 20);
          a2 = fbm(dx * 2.3 - wp + 40, dy * 2.3 + 31, dz * 2.3 + 40);
          s = dx * .481 - dy * .64 - dz * .598;
          bd = Math.exp(-s * s * 10);
          du = bd > .12 ? ss(.48, .66, fbm(dx * 6 + 60, dy * 6 + 50, dz * 6 + 50)) : 0;
          v1 = ss(.45, .72, a1); v2 = ss(.47, .73, a2);
          du = 1 - .6 * bd * du;
          p = (y * w + x) * 4;
          d[p] = 255 * clamp((.3 * v1 + .02 * v2 + .4 * v1 * v2 + bd * .3 * (.3 + a1)) * du);
          d[p + 1] = 255 * clamp((.11 * v1 + .25 * v2 + .06 * v1 * v2 + bd * .24 * (.3 + a1)) * du);
          d[p + 2] = 255 * clamp((.48 * v1 + .36 * v2 + .2 * v1 * v2 + bd * .42 * (.3 + a1)) * du);
          d[p + 3] = 255;
        }
      }
      g.putImageData(im, 0, 0);
    }, { raw: 1, rep: 1 });
    (function () {
      var sky = new T.Mesh(
        new T.SphereGeometry(1500, 32, 18, 0, TAU, 0, PI * .56),
        new T.ShaderMaterial({
          side: T.BackSide, depthWrite: false, fog: false,
          uniforms: {
            t: UT, neb: { value: nebT },
            td: { value: V(TREE.x, 105, TREE.z).normalize() }
          },
          vertexShader: 'varying vec3 p;varying vec2 u;void main(){p=normalize(position);u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: [
            'varying vec3 p;varying vec2 u;uniform float t;uniform sampler2D neb;uniform vec3 td;',
            'void main(){vec3 d=normalize(p);float y=d.y;',
            'vec3 c=mix(vec3(.46,.3,.66),vec3(.25,.19,.56),smoothstep(0.,.16,y));',
            'c=mix(c,vec3(.08,.11,.38),smoothstep(.12,.42,y));',
            'c=mix(c,vec3(.018,.028,.14),smoothstep(.35,.95,y));',
            'vec3 n=texture2D(neb,u+vec2(t*.0005,0.)).rgb;',
            'c+=n*(.88+.12*sin(t*.23+u.x*19.))*smoothstep(-.02,.2,y);',
            'c+=vec3(.52,.32,.09)*pow(max(dot(d,td),0.),16.)*.42;',
            'c=mix(vec3(.2,.19,.42),c,smoothstep(-.08,.05,y));',
            'c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/200.;',
            'gl_FragColor=vec4(min(c,vec3(.86)),1.);}'
          ].join('\n')
        })
      );
      sky.renderOrder = -100;
      SK.add(sky);
    })();
    // Estrelas: tamanhos, cores, cintilação e brilhos em cruz.
    (function () {
      var P = [], S = [], C = [], i, v, k, N = V(.481, -.64, -.598),
        cols = [[.8, .87, 1], [1, .95, .85], [.66, .78, 1], [1, .84, .7], [.86, .76, 1]];
      for (i = 0; i < 2200; i++) {
        v = V(rr(-1, 1), rr(.02, 1), rr(-1, 1)).normalize();
        if (i % 3 === 0) {
          v.addScaledVector(N, -v.dot(N) * .82).normalize();
          if (v.y < .03) v.y = -v.y + .03;
        }
        if (i < 16) v.set(rr(-.9, .9), rr(.24, .85), rr(-1, -.3)).normalize();
        v.multiplyScalar(1400);
        P.push(v.x, v.y, v.z);
        k = i < 16 ? rr(24, 44) : i < 110 ? rr(3.6, 6) : rr(1.3, 2.9);
        S.push(k, rnd() * TAU, rr(.5, 2.4));
        k = cols[i % 5];
        v.x = i < 110 ? 1 : rr(.35, .95);
        C.push(k[0] * v.x, k[1] * v.x, k[2] * v.x);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('aS', new T.Float32BufferAttribute(S, 3));
      g.setAttribute('aCol', new T.Float32BufferAttribute(C, 3));
      var m = new T.Points(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { t: UT, pr: { value: PR } },
        vertexShader: [
          'attribute vec3 aS;attribute vec3 aCol;uniform float t,pr;varying vec3 c;varying float big;',
          'void main(){big=step(12.,aS.x);float tw=.72+.28*sin(t*aS.z+aS.y);',
          'c=aCol*tw*smoothstep(20.,260.,position.y);gl_PointSize=aS.x*pr;',
          'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
        ].join('\n'),
        fragmentShader: [
          'varying vec3 c;varying float big;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q);',
          'float a=max(0.,1.-d*4.);a*=a;',
          'float f=exp(-abs(q.x)*46.)*max(0.,1.-abs(q.y)*2.)+exp(-abs(q.y)*46.)*max(0.,1.-abs(q.x)*2.);',
          'float b=exp(-d*190.)+f*f*.42+a*.09;gl_FragColor=vec4(c*min(mix(a,b,big),1.),1.);}'
        ].join('\n')
      }));
      m.renderOrder = -90;
      SK.add(m);
    })();
    // Galáxias espirais.
    var gals = [];
    (function () {
      var gt = cv(256, 256, function (g) {
        var i, tt, a, r, x, y;
        g.translate(128, 128);
        function blob(bx, by, br, col) {
          var q = g.createRadialGradient(bx, by, 0, bx, by, br);
          q.addColorStop(0, col + ')'); q.addColorStop(1, col.replace(/,[^,]*$/, ',0') + ')');
          g.fillStyle = q; g.fillRect(bx - br, by - br, br * 2, br * 2);
        }
        for (i = 0; i < 230; i++) {
          tt = rnd(); a = i % 2 * PI + tt * 6.6 + rr(-.16, .16); r = 10 + tt * 98;
          blob(Math.cos(a) * r, Math.sin(a) * r, rr(8, 17), 'rgba(96,110,255,' + (.13 * (1.1 - tt)).toFixed(3));
        }
        for (i = 0; i < 3600; i++) {
          tt = Math.pow(rnd(), .7); a = i % 2 * PI + tt * 6.6 + (rnd() + rnd() - 1) * .6;
          r = 6 + tt * 108; x = Math.cos(a) * r; y = Math.sin(a) * r;
          g.fillStyle = i % 17 === 0 ? 'rgba(255,130,200,.6)' :
            'hsla(' + (212 + tt * 52) + ',85%,' + (88 - tt * 22) + '%,' + (.62 - tt * .5) + ')';
          g.fillRect(x, y, i % 11 ? 1.2 : 2, i % 11 ? 1.2 : 2);
        }
        blob(0, 0, 46, 'rgba(255,190,220,.42');
        blob(0, 0, 20, 'rgba(255,240,205,.9');
      });
      [[-.62, .44, -.66, 330, .52, .5], [.02, .66, -.75, 250, .7, 2.2], [.4, .5, -.77, 160, .4, 1],
       [-.93, .3, -.26, 210, .45, .2], [.86, .46, -.4, 230, .6, -.5]].forEach(function (a) {
        var v = V(a[0], a[1], a[2]).normalize().multiplyScalar(1230);
        var s = new T.Sprite(new T.SpriteMaterial({
          map: gt, transparent: true, opacity: .85, rotation: a[5],
          blending: T.AdditiveBlending, depthWrite: false, fog: false
        }));
        s.position.copy(v);
        s.scale.set(a[3], a[3] * a[4], 1);
        s.renderOrder = -88;
        SK.add(s);
        gals.push(s);
      });
    })();
    // Aurora: três cortinas numa só malha, ondulando na GPU.
    (function () {
      var P = [], Uv = [], A = [], I = [], N = 60;
      [[-1.3, .35, 540, 350, 350], [-.25, 1.25, 370, 520, 320], [-.85, .75, 690, 640, 300]].forEach(function (r, id) {
        var b = P.length / 3, i, k, a, x, z, y;
        for (i = 0; i < N; i++) {
          k = i / (N - 1); a = r[0] + (r[1] - r[0]) * k;
          var R = 1240 + 70 * Math.sin(k * 9 + id * 2);
          x = Math.sin(a) * R; z = -Math.cos(a) * R;
          y = r[2] + (r[3] - r[2]) * k + 46 * Math.sin(k * 10 + id);
          P.push(x, y, z, x * .97, y + r[4] * (.75 + .25 * Math.sin(i * .6 + id)), z * .97);
          Uv.push(k, 0, k, 1);
          A.push(id, id);
          if (i < N - 1) { a = b + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        }
      });
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(Uv, 2));
      g.setAttribute('aI', new T.Float32BufferAttribute(A, 1));
      g.setIndex(I);
      var m = new T.Mesh(g, new T.ShaderMaterial({
        transparent: true, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false,
        uniforms: { t: UT },
        vertexShader: [
          'attribute float aI;uniform float t;varying vec2 u;varying float id;',
          'void main(){u=uv;id=aI;vec3 p=position;p.y+=42.*sin(uv.x*8.+t*.22+aI*2.);',
          'p.x+=34.*sin(uv.x*13.-t*.17+aI);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}'
        ].join('\n'),
        fragmentShader: [
          'varying vec2 u;varying float id;uniform float t;void main(){',
          'float r=.5+.5*sin(u.x*88.+sin(u.x*21.+t*.34+id)*3.2);float r2=.5+.5*sin(u.x*203.-t*.5+id*3.);',
          'float h=clamp(1.-u.y,0.,1.);float a=smoothstep(0.,.1,u.y)*pow(h,1.6)*(.34+.44*r+.22*r2);',
          'a*=smoothstep(0.,.14,u.x)*(1.-smoothstep(.86,1.,u.x));',
          'float k=.5+.5*sin(u.x*5.+t*.12+id*1.7);',
          'vec3 c=mix(mix(vec3(.08,.78,.8),vec3(.12,.6,1.),k),vec3(.24,.34,1.),smoothstep(0.,.4,u.y));',
          'c=mix(c,mix(vec3(.6,.22,1.),vec3(.85,.28,.8),k),smoothstep(.25,.9,u.y));',
          'gl_FragColor=vec4(c*a*.56,1.);}'
        ].join('\n')
      }));
      m.frustumCulled = false;
      m.renderOrder = -86;
      SK.add(m);
    })();

    /* ================= TERRENO E MONTANHAS ================= */
    function fh(x, z) {
      var d = Math.hypot(Math.max(Math.abs(x) - 72, 0), Math.max(z - 82, -95 - z, 0));
      var t = Math.min(d / 60, 1);
      return t * t * (22 + 14 * Math.sin(x * 0.03 + 1) * Math.cos(z * 0.04) +
        8 * Math.sin(x * 0.11) * Math.sin(z * 0.09)) - 0.15;
    }
    (function () {
      var g = new T.PlaneGeometry(680, 680, 60, 60), p, c = [], i, x, z, h, n, k;
      g.rotateX(-PI / 2);
      p = g.attributes.position;
      for (i = 0; i < p.count; i++) {
        x = p.getX(i); z = p.getZ(i); h = fh(x, z);
        p.setY(i, h);
        n = fbm(x * .05 + 50, 3, z * .05 + 50);
        k = mixC(0x2c6048, 0x4a8058, n * 1.4 - .2);
        k.lerp(mixC(0x586a92, 0xc4d0f0, ss(28, 42, h)), ss(17, 32, h + n * 9));
        c.push(k.r, k.g, k.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.computeVertexNormals();
      mesh(g, landM, 0, 0);
    })();
    // Três cordilheiras com cristas próprias, neve e névoa pintada.
    (function () {
      var P = [], C = [], lx = -.5, ly = .62, lz = .6;
      [[272, 78, 46, 0x2c4a72, .3], [362, 124, 60, 0x3c5288, .46], [466, 172, 70, 0x4c5a9c, .6]].forEach(function (L, li) {
        var N = 190, R = 5, G = [], i, j, a, cx, cz, h, amp, fr, o, n, row, k, r;
        for (i = 0; i <= N; i++) {
          a = (i % N) / N * TAU; cx = Math.cos(a); cz = Math.sin(a);
          h = 0; amp = 1; fr = 3 + li;
          for (o = 0; o < 4; o++) {
            n = 1 - Math.abs(n3(cx * fr + 20, li * 7.3 + o, cz * fr + 20) * 2 - 1);
            h += n * n * amp; amp *= .5; fr *= 2.1;
          }
          h = .18 + .95 * Math.pow(h / 1.875, 1.35);
          row = [];
          for (j = 0; j <= R; j++) {
            k = j / R;
            n = n3(cx * 26 + j * 3, li * 5 + 2, cz * 26 + 9) - .5;
            r = L[0] + L[2] * (k + n * .3 * (1 - k));
            row.push([cx * r, 8 + L[1] * h * Math.pow(k, 1.2) * (1 + n * .6 * (1 - k)), cz * r]);
          }
          G.push(row);
        }
        function tri(p, q, s) {
          va.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
          vb.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]);
          va.cross(vb).normalize();
          var mx = (p[0] + q[0] + s[0]) / 3, my = (p[1] + q[1] + s[1]) / 3, mz = (p[2] + q[2] + s[2]) / 3;
          if (va.x * mx + va.z * mz > 0) va.multiplyScalar(-1);
          var lam = Math.max(0, va.x * lx + va.y * ly + va.z * lz), f = my / L[1],
            sn = ss(.36, .5, f + (hN(Math.round(mx), Math.round(my), li) - .5) * .16),
            c = mixC(L[3], 0xe2eaff, sn * .92), i2;
          c.multiplyScalar(.36 + .84 * lam);
          c.lerp(new T.Color(0x393a7c), clamp(L[4] * .72 + (1 - f * 1.5) * .42));
          P.push(p[0], p[1], p[2], q[0], q[1], q[2], s[0], s[1], s[2]);
          for (i2 = 0; i2 < 3; i2++) C.push(c.r, c.g, c.b);
        }
        for (i = 0; i < N; i++) {
          for (j = 0; j < R; j++) {
            tri(G[i][j], G[i + 1][j], G[i + 1][j + 1]);
            tri(G[i][j], G[i + 1][j + 1], G[i][j + 1]);
          }
        }
      });
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
      mesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }), 0, 0);
    })();
    // Pinheiros (duas silhuetas) e pedras rúnicas azuis nas colinas.
    (function () {
      function pine(tiers, wide, tint) {
        var b = new Batch(4, 9), k, f, g, p, i;
        b.cyl(.28, .5, 3, 6, 0x4a3426, 0, 1, 0);
        for (k = 0; k < tiers; k++) {
          f = k / tiers;
          g = new T.ConeGeometry(wide * (1 - f * .74), 11 / tiers * 1.75, 10, 1, true);
          p = g.attributes.position;
          for (i = 0; i < p.count; i++) {
            if (p.getY(i) < 0 && i % 2) {
              p.setX(i, p.getX(i) * .72); p.setZ(i, p.getZ(i) * .72); p.setY(i, p.getY(i) + .5);
            }
          }
          g.computeVertexNormals();
          b.put(g, X(0, 2.6 + f * 10.4, 0, 0, k * .7), mixC(tint, 0x5f9aa0, f * .55));
        }
        return b;
      }
      var A = [[], []], i, x, z, s;
      for (i = 0; i < 230; i++) {
        x = rr(-230, 230); z = rr(-250, 60);
        if (Math.abs(x) < 76 && z > -99) continue;
        if (Math.hypot(x - TREE.x, z - TREE.z) < 34) continue;
        s = rr(.6, 1.25);
        A[i % 2].push([x, fh(x, z) - .4, z, rnd() * 6, s, s * rr(.85, 1.25), s, i % 3 ? 0xffffff : 0xc6d6e6]);
      }
      inst(pine(5, 3.3, 0x1f5648), landM, A[0]);
      inst(pine(6, 2.4, 0x1c4a4c), landM, A[1]);
      for (i = 0; i < 26; i++) {
        s = i % 2 ? 1 : -1;
        x = s * rr(76, 150); z = rr(-140, 30);
        var y = fh(x, z), h = rr(3, 5);
        ns.box(1.9, h, .8, S3, x, y + h / 2 - .4, z, 0, 0, rr(-.08, .08));
        rn.put(UPLANE, X(x, y + h / 2 - .3, z + .45, 0, 0, 0, .5, h * .8, 1), 0x58b4ff);
        glow(x, y + h * .5, z + .6, 2.6, 0x3a90ff, .3, i, .4, 1.1);
      }
    })();

    /* ================= ÁRVORE DOURADA ================= */
    (function () {
      var b = new Batch(), lv = new Batch(), LF = [];
      function tcol(n, y, k) {
        var l = Math.max(0, -n.x * .45 + n.y * .5 + n.z * .74);
        var c = mixC(0x4e2a08, 0xeab04a, .12 + .8 * l + k * 1.6);
        return c.lerp(new T.Color(0x3f3a7a), .5 * (1 - ss(26, 82, y)));
      }
      function tube(pts, r0, r1, seg, ridge, pw) {
        var n = pts.length, base = b.P.length / 3, tg = V(0, 0, 0), n1 = V(0, 0, 0), n2 = V(0, 0, 0),
          nn = V(0, 0, 0), i, j, a, k, r;
        for (i = 0; i < n; i++) {
          tg.copy(pts[Math.min(i + 1, n - 1)]).sub(pts[Math.max(i - 1, 0)]).normalize();
          n1.set(0, 0, 1).cross(tg).normalize();
          n2.copy(tg).cross(n1).normalize();
          r = r0 + (r1 - r0) * Math.pow(i / (n - 1), pw || .8);
          for (j = 0; j <= seg; j++) {
            a = j / seg * TAU;
            k = ridge ? ridge * (Math.cos(a * 7 + i * .42) + .5 * Math.cos(a * 3 - i * .3)) : 0;
            nn.copy(n1).multiplyScalar(Math.cos(a)).addScaledVector(n2, Math.sin(a));
            r *= 1;
            b.vert(pts[i].x + nn.x * r * (1 + k), pts[i].y + nn.y * r * (1 + k),
              pts[i].z + nn.z * r * (1 + k), nn.x, nn.y, nn.z, 0, 0, tcol(nn, pts[i].y, k));
          }
        }
        for (i = 0; i < n - 1; i++) {
          for (j = 0; j < seg; j++) {
            a = base + i * (seg + 1) + j; k = a + seg + 1;
            b.I.push(a, a + 1, k, a + 1, k + 1, k);
          }
        }
      }
      function leaf(p, s, n) {
        for (var i = 0; i < n; i++) {
          LF.push([p.x + rr(-1, 1) * s * .6, p.y + rr(-.6, .5) * s * .6, p.z + rr(-.6, .8) * s * .5, s * rr(.75, 1.25)]);
        }
      }
      function twig(p, d, len, r, dep) {
        var pts = [p.clone()], q = p.clone(), v = d.clone(), i, n = dep + 3, c, kids;
        for (i = 1; i < n; i++) {
          v.add(V(rr(-.24, .24), rr(-.2, .16) - .05 * (2 - dep), rr(-.2, .2))).normalize();
          q = q.clone().addScaledVector(v, len / (n - 1));
          pts.push(q);
        }
        tube(pts, r, r * .4, dep + 3, 0);
        if (!dep) { leaf(q, 17, 2); return; }
        if (dep === 1) leaf(q, 19, 2);
        kids = dep === 2 ? 3 : 2;
        for (i = 0; i < kids; i++) {
          c = v.clone().add(V(rr(-1, 1), rr(-.45, .65), rr(-.6, .7))).normalize();
          twig(pts[Math.max(1, n - 1 - i)], c, len * rr(.6, .8), r * .55, dep - 1);
        }
      }
      var gy = fh(TREE.x, TREE.z), tr = [], i, k, a;
      for (i = 0; i <= 12; i++) {
        k = i / 12;
        tr.push(V(TREE.x + 4 * Math.sin(k * 3.4) - 2, gy - 5 + k * (69 - gy), TREE.z + 2 * Math.sin(k * 5)));
      }
      tube(tr, 18, 8.4, 28, .075, .42);
      for (i = 0; i < 9; i++) {
        a = i / 9 * TAU + .2;
        tube([V(TREE.x + Math.cos(a) * 7, gy + 13, TREE.z + Math.sin(a) * 7),
          V(TREE.x + Math.cos(a) * 15, gy + 4.5, TREE.z + Math.sin(a) * 15),
          V(TREE.x + Math.cos(a + .2) * 25, gy + 1, TREE.z + Math.sin(a + .2) * 25),
          V(TREE.x + Math.cos(a + .35) * 35, gy - 5, TREE.z + Math.sin(a + .35) * 35)], 4.6, 1, 7, 0);
      }
      var top = tr[12];
      [[-160, 92, 14], [-118, 130, -20], [-66, 158, 12], [-14, 178, -12], [40, 170, 14],
       [88, 140, -14], [120, 98, 10], [-126, 60, 34], [90, 58, 30]].forEach(function (e, bi) {
        var cu = new T.CatmullRomCurve3([
          V(top.x, top.y - 5 + rr(-4, 3), top.z),
          V(top.x + e[0] * .2, top.y + 11 + (e[1] - 62) * .2, top.z + e[2] * .3),
          V(top.x + e[0] * .6 + rr(-6, 6), top.y + 17 + (e[1] - 62) * .68, top.z + e[2] * .7),
          V(top.x + e[0], e[1], top.z + e[2])]);
        var p = cu.getPoints(15), j, t, o;
        tube(p, 5.8, 1, 10, .06, .7);
        leaf(p[15], 21, 3);
        for (j = 0; j < 5; j++) {
          t = 6 + j * 2;
          o = p[t].clone().sub(p[t - 1]).normalize();
          o.add(V(rr(-.7, .7), j % 2 ? rr(.4, 1) : rr(-.55, .15), rr(-.5, .6))).normalize();
          twig(p[t], o, rr(24, 36), 1.9 - j * .18, 2);
        }
        glow(p[11].x, p[11].y, p[11].z + 6, 44, 0xffb040, .1, bi, .25, .5);
      });
      LF.forEach(function (f, n) {
        var hi = ss(50, 165, f[1]), c = mixC(0xa8641a, 0xffd878, hi * .55 + rnd() * .42);
        lv.put(UPLANE, X(f[0], f[1], f[2], rr(-.25, .25), rr(-.45, .45), rnd() * TAU, f[3], f[3] * .86, 1), c);
        if (n % 5 === 0) {
          glow(f[0], f[1] - rr(0, 8), f[2] + 5, rr(1.4, 2.8), 0xffdc86, .85, rnd() * TAU, .85, rr(.6, 2));
        }
        // fios de luz pendentes nas copas baixas
        if (f[1] < 92 && n % 7 === 0) {
          for (var q = 1; q < 6; q++) {
            glow(f[0], f[1] - q * 3.4, f[2] + 3, 1.7 - q * .18, 0xffc85a, .7, n + q * .7, .6, 1.3);
          }
        }
      });
      mesh(b, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), 0, 0);
      mesh(lv, leafM, 0, 0);
    })();

    /* ================= BIFRÖST (da cidade às montanhas) ================= */
    (function () {
      var P = [], Uv = [], I = [], N = 40, i, k, x, y, z;
      for (i = 0; i <= N; i++) {
        k = i / N;
        x = -44 - 196 * k; z = -72 - 235 * k;
        y = 6 + 44 * k + 78 * Math.sin(k * PI);
        P.push(x - 5.4, y, z + 4.5, x + 5.4, y, z - 4.5);
        Uv.push(k, 0, k, 1);
        if (i < N) { x = i * 2; I.push(x, x + 1, x + 2, x + 1, x + 3, x + 2); }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(Uv, 2));
      g.setIndex(I);
      mesh(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
        uniforms: { t: UT },
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: [
          'varying vec2 u;uniform float t;void main(){',
          'vec3 c=.5+.5*cos(6.283*(u.y*.8+vec3(0.,.33,.67)));',
          'float e=smoothstep(0.,.12,u.y)*(1.-smoothstep(.88,1.,u.y));',
          'float s=.72+.28*sin(u.x*70.-t*1.6);',
          'gl_FragColor=vec4(c*e*s*.36*(1.-u.x*.55),1.);}'
        ].join('\n')
      }), 0, 0, -84);
    })();

    /* ================= PRAÇA ================= */
    var AR = 13.4; // raio do desenho do círculo
    function circleLines(g, m) {
      var i, a, b, k;
      g.lineCap = 'round';
      [[12, .2], [11.3, .09], [9.5, .09], [9, .17], [6, .15], [5.6, .07], [3, .15], [2.72, .06]].forEach(function (r) {
        g.lineWidth = r[1] * m;
        g.beginPath(); g.arc(0, 0, r[0], 0, TAU); g.stroke();
      });
      g.lineWidth = .075 * m;
      g.beginPath();
      for (i = 0; i < 8; i++) {
        a = i * PI / 4;
        g.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
        g.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
      }
      for (i = 0; i < 16; i++) {
        a = i * PI / 8; b = a + PI / 8; k = i % 2;
        g.moveTo(Math.cos(a) * (k ? 3.3 : 5.4), Math.sin(a) * (k ? 3.3 : 5.4));
        g.lineTo(Math.cos(b) * (k ? 5.4 : 3.3), Math.sin(b) * (k ? 5.4 : 3.3));
      }
      g.stroke();
      g.lineWidth = .1 * m;
      [[10.4, 48, 1.12], [7.5, 32, 1.45]].forEach(function (q, qi) {
        for (i = 0; i < q[1]; i++) {
          a = (i + .5) / q[1] * TAU;
          rune(g, i * 7 + qi * 5, Math.cos(a) * q[0], Math.sin(a) * q[0], q[2], a + PI / 2);
        }
      });
      // três triângulos entrelaçados no medalhão central
      g.lineWidth = .11 * m;
      g.lineJoin = 'round';
      for (i = 0; i < 3; i++) {
        a = i * TAU / 3 - PI / 2;
        g.beginPath();
        for (k = 0; k < 3; k++) {
          b = k * TAU / 3 - PI / 2;
          g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * .62 + Math.cos(b) * 1.5, Math.sin(a) * .62 + Math.sin(b) * 1.5);
        }
        g.closePath(); g.stroke();
      }
    }
    var arenaT = cv(lite ? 1024 : 2048, lite ? 1024 : 2048, function (g, w) {
      var k = w / (AR * 2), i, r, a;
      g.setTransform(k, 0, 0, k, w / 2, w / 2);
      g.fillStyle = '#4f4a56';
      g.fillRect(-AR, -AR, AR * 2, AR * 2);
      [[0, 2.72, 1], [3, 4.25, 13], [4.25, 5.6, 19], [6, 7.45, 24], [7.45, 9, 32],
       [9.5, 11.3, 40, 1], [12, 13.5, 52]].forEach(function (b, bi) {
        for (i = 0; i < b[2]; i++) {
          var a0 = i / b[2] * TAU + bi * .13, a1 = a0 + TAU / b[2],
            gp = b[2] > 1 ? .03 / b[1] : 0, l = rr(.64, .84);
          g.beginPath();
          g.arc(0, 0, b[1] - .03, a0 + gp, a1 - gp);
          if (b[0]) g.arc(0, 0, b[0] + .03, a1 - gp, a0 + gp, true);
          g.closePath();
          g.fillStyle = b[3] ? 'hsl(' + rr(224, 234) + ',' + rr(38, 50) + '%,' + rr(25, 34) + '%)' : gray(l, rr(222, 246));
          g.fill();
          g.strokeStyle = 'rgba(255,255,245,.17)';
          g.lineWidth = .03; g.stroke();
        }
      });
      for (i = 0; i < 9000; i++) {
        a = rnd() * TAU; r = Math.sqrt(rnd()) * AR;
        g.fillStyle = i % 2 ? 'rgba(36,26,48,' + rr(.05, .2) + ')' : 'rgba(255,250,232,' + rr(.04, .18) + ')';
        g.fillRect(Math.cos(a) * r, Math.sin(a) * r, rr(.02, .07), rr(.02, .07));
      }
      for (i = 0; i < 24; i++) {
        a = rnd() * TAU; r = rr(3.4, 12.8);
        crack(g, Math.cos(a) * r, Math.sin(a) * r, rr(.7, 1.6), .025);
      }
      g.strokeStyle = 'rgba(34,20,14,.72)'; circleLines(g, 2.1);
      g.strokeStyle = '#c08a2c'; circleLines(g, 1.1);
      g.strokeStyle = '#f2cc6c'; circleLines(g, .42);
    }, { an: 8 });
    var arenaMask = cv(1024, 1024, function (g, w, h, c) {
      var k = w / (AR * 2);
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      g.setTransform(k, 0, 0, k, w / 2, w / 2);
      g.strokeStyle = '#c8c8c8';
      circleLines(g, .9);
      bloomCanvas(g, c, w, h, 9, .8);
    }, { raw: 1, an: 8 });

    (function () {
      var fl = new Batch(), ds = new Batch(), i, n, x, z,
        disc = new T.CircleGeometry(AR, 72);
      fl.put(new T.PlaneGeometry(70, 95, 28, 38), X(0, .008, 22.5, -PI / 2), S1, { us: 5.6, vs: 7.6 });
      for (i = 0; i < fl.P.length; i += 3) {
        x = fl.P[i]; z = fl.P[i + 2];
        n = .72 + .5 * fbm(x * .11 + 30, 8, z * .11 + 30);
        fl.C[i] *= n; fl.C[i + 1] *= n * .99; fl.C[i + 2] *= n * 1.03;
      }
      mesh(fl, new T.MeshStandardMaterial({ map: paveT, vertexColors: true, roughness: .74 }), 0, 1);
      // arena, segundo círculo e dois medalhões laterais
      [[0, 8, 1], [0, 44, 1.42], [-14.5, -15, .27], [14.5, -15, .27]].forEach(function (d) {
        ds.put(disc, X(d[0], .02, d[1], -PI / 2, 0, 0, d[2]), S1);
      });
      mesh(ds, new T.MeshStandardMaterial({
        map: arenaT, vertexColors: true, roughness: .62,
        polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
      }), 0, 1);
      // brilho vivo das runas: pulso + onda que nasce no centro
      var gm = mesh(ds, new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
        uniforms: { t: UT, map: { value: arenaMask } },
        vertexShader: 'varying vec2 u;varying float d;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
        fragmentShader: [
          'varying vec2 u;varying float d;uniform float t;uniform sampler2D map;void main(){',
          'float m=texture2D(map,u).r;float r=length(u-.5)*26.8;',
          'float w=r-mod(t*1.7,24.);float p=.52+.13*sin(t*1.15-r*.8)+.36*exp(-w*w*.5);',
          'gl_FragColor=vec4(vec3(1.,.68,.22)*m*p*.78*(1.-smoothstep(28.,130.,d)),1.);}'
        ].join('\n')
      }), 0, 0, -60);
      gm.position.y = .012;

      // reflexo do céu, poças laterais e poças de luz do portão/braseiros
      var rp = new T.PlaneGeometry(70, 95);
      rp.rotateX(-PI / 2);
      rp.translate(0, 0, 22.5);
      var rm = mesh(rp, new T.ShaderMaterial({
        transparent: true, depthWrite: false, premultipliedAlpha: true,
        polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
        uniforms: { t: UT, nz: { value: noiseT } },
        vertexShader: 'varying vec3 p,w;void main(){p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
        fragmentShader: [
          'varying vec3 p,w;uniform float t;uniform sampler2D nz;void main(){',
          'vec3 e=cameraPosition-w;float ds=length(e);vec3 v=e/ds;',
          'float f=pow(1.-clamp(v.y,0.,1.),3.);',
          'float n=texture2D(nz,p.xz*.021).r;float n2=texture2D(nz,p.xz*.13+.3).r;',
          'float pd=smoothstep(10.,14.5,abs(p.x))*smoothstep(.55,.6,n);',
          'vec3 r=vec3(-v.x,v.y,-v.z);',
          'vec3 s=mix(vec3(.44,.3,.72),vec3(.1,.16,.5),smoothstep(0.,.5,r.y));',
          's+=vec3(0.,.15,.19)*(.5+.5*sin(r.x*9.+t*.3+n2*4.));',
          'float k=(-25.-w.z)/min(r.z,-.05);float hx=w.x+r.x*k;float hy=r.y*k;',
          'vec3 g=vec3(1.,.64,.25)*exp(-hx*hx*.011)*(1.-smoothstep(5.,15.,hy));',
          'vec3 c=(s*(.1+.16*n2)+g*.2*n2)*f;',
          'c=mix(c,(s*.75+g*.6)*(.22+.6*f),pd);',
          'vec2 q=p.xz-vec2(0.,-21.);c+=vec3(1.,.58,.2)*exp(-dot(q,q)*.02)*.2*(.7+.5*n2);',
          'float dz=mod(p.z+24.,8.)-4.;float dx=abs(p.x)-20.4;',
          'c+=vec3(.08,.36,1.)*exp(-(dx*dx+dz*dz)*.17)*.32*(.88+.12*sin(t*6.+floor((p.z+24.)/8.)*2.3));',
          'float fd=1.-smoothstep(30.,140.,ds);',
          'gl_FragColor=vec4(c*fd,pd*.58*fd);}'
        ].join('\n')
      }), 0, 0, -58);
      rm.position.y = .052;

      // faixas de lápis-lazúli com runas, filetes de ouro e meio-fio
      [-1, 1].forEach(function (s) {
        ns.box(1.6, .04, 94, LAPIS, s * 18.4, .02, 22.5);
        [17.5, 19.3].forEach(function (q) { gd.box(.12, .045, 94, G1, s * q, .0225, 22.5); });
        gd.box(.12, .045, 15, G1, s * 3, .0225, -13.4);
        gd.box(.12, .045, 94, G2, s * 34, .0225, 22.5);
        ns.box(.7, .5, 95, S2, s * 35.2, -.08, 22.5);
        for (i = 0; i < 6; i++) {
          rn.put(UPLANE, X(s * 18.4, .07, -17 + i * 15, -PI / 2, 0, 0, .95, 14, 1), 0xffc45a);
        }
      });
      ns.box(140, .1, 70, S3, 0, -.06, -60);
    })();

    /* ================= CASTELO ================= */
    var PROF = [[1, 0], [.56, .36], [0, 1]];
    // Telhado de duas águas côncavas, frontão e filetes.
    function gable(bS, bR, bG, w, h, d, x, y, z, cS, cR, ov, vr) {
      var hw = w / 2, zf = z + d / 2 + ov, zb = z - d / 2 - ov, i, a, b, v0 = 0, v1, u1 = (zf - zb) / 4;
      for (i = 0; i < 2; i++) {
        a = PROF[i]; b = PROF[i + 1];
        v1 = v0 + Math.hypot((a[0] - b[0]) * hw, (a[1] - b[1]) * h) / 4;
        var ax = a[0] * hw, ay = y + a[1] * h, bx = b[0] * hw, by = y + b[1] * h,
          uv = [[0, v0], [u1, v0], [u1, v1], [0, v1]];
        bR.face([[x + ax, ay, zf], [x + ax, ay, zb], [x + bx, by, zb], [x + bx, by, zf]], uv, cR);
        bR.face([[x - ax, ay, zb], [x - ax, ay, zf], [x - bx, by, zf], [x - bx, by, zb]], uv, cR);
        if (vr) {
          bG.limb(x + ax, ay, zf, x + bx, by, zf, vr, vr, 5, G1);
          bG.limb(x - ax, ay, zf, x - bx, by, zf, vr, vr, 5, G1);
        }
        v0 = v1;
      }
      if (vr) bG.limb(x, y + h, zf, x, y + h, zb, vr * .8, vr * .8, 5, G2);
      var pts = [[0, 0], [1, 0], [.56, .36], [0, 1], [-.56, .36], [-1, 0]];
      bS.face(pts.map(function (p) { return [x + p[0] * hw, y + p[1] * h, z + d / 2]; }),
        pts.map(function (p) { return [p[0] * hw / 6, p[1] * h / 6]; }), cS);
    }
    function dragon(b, x, y, z, s) {
      b.limb(x, y - .3 * s, z - .7 * s, x, y + 1.1 * s, z + .7 * s, .34 * s, .26 * s, 6, G1);
      b.limb(x, y + 1.1 * s, z + .7 * s, x, y + 2.1 * s, z + s, .26 * s, .22 * s, 6, G1);
      b.limb(x, y + 2.1 * s, z + .85 * s, x, y + 2.15 * s, z + 2.1 * s, .3 * s, .07 * s, 6, G1);
      b.limb(x, y + 2.2 * s, z + s, x, y + 3 * s, z + .4 * s, .14 * s, .01, 5, G1);
    }
    var WCOL = [0xffffff, 0xffe6bc, 0xe2c096, 0xffffff, 0xb0967a];
    function pane(x, y, z, ry, w, h) {
      Wn.push([x, y, z, ry, w, h, 1, WCOL[Math.floor(rnd() * 5)]]);
    }
    function tower(x, z, r, h, rh, back) {
      var i, a, q, y;
      cs.cyl(r * 1.14, r * 1.32, 1.7, 14, S2, x, .85, z);
      cs.cyl(r, r * 1.1, h, 14, S1, x, h / 2, z);
      cs.cyl(r * 1.12, r * 1.12, .4, 14, S2, x, h * .46, z);
      cs.cyl(r * 1.3, r * 1.02, 1.1, 14, S2, x, h + .2, z);
      cs.cyl(r * 1.3, r * 1.3, 1.4, 14, S1, x, h + 1.4, z);
      gd.cyl(r * 1.35, r * 1.35, .22, 14, G1, x, h + 2.1, z);
      rf.lathe([[r * 1.1, .05], [r * 1.58, 0], [r * 1.16, rh * .17], [r * .72, rh * .45],
        [r * .33, rh * .77], [.1, rh]], 14, BLUE, x, h + 2.2, z);
      y = h + 2.2 + rh;
      gd.cyl(r * .37, r * .42, .25, 10, G1, x, h + 2.2 + rh * .74, z);
      gd.ball(.34, G1, x, y + .1, z);
      gd.limb(x, y, z, x, y + 2.6, z, .13, .02, 5, G1);
      gd.tor(.42, .06, G1, x, y + 1.2, z, 0, 12);
      if (back) return;
      for (i = -3; i <= 3; i++) {
        a = i * .44; q = r * 1.2;
        cs.box(.42, .8, .5, S2, x + Math.sin(a) * q, h - .4, z + Math.cos(a) * q, 0, a);
      }
      [[-.72, .34], [.72, .34], [0, .62], [-.72, .8], [.72, .8]].forEach(function (p) {
        y = h * p[1]; q = r * (1.1 - .1 * p[1]) + .08;
        pane(x + Math.sin(p[0]) * q, y, z + Math.cos(p[0]) * q, p[0], .95, 2.1);
        cs.box(1.3, .2, .4, S2, x + Math.sin(p[0]) * q, y - 1.15, z + Math.cos(p[0]) * q, 0, p[0]);
      });
      // seteiras no colarinho
      [-.5, 0, .5].forEach(function (p) {
        q = r * 1.3 + .01;
        cs.box(.16, .8, .06, 0x2a2430, x + Math.sin(p) * q, h + 1.4, z + Math.cos(p) * q, 0, p);
      });
    }
    function spire(x, y, z, h, r, blue) {
      gd.put(flat(new T.CylinderGeometry(r * .72, r, h * .34, 8)), X(x, y + h * .17, z), G1);
      gd.cyl(r * .98, r * .7, h * .02 + .3, 10, G1, x, y + h * .345, z);
      (blue ? rf : gd).put(flat(new T.CylinderGeometry(r * .36, r * .6, h * .32, 8)),
        X(x, y + h * .5, z), blue ? BLUE : G2, { us: 3, vs: h * .08 });
      gd.cyl(r * .56, r * .4, h * .015 + .25, 10, G1, x, y + h * .665, z);
      gd.tor(r * .62, r * .05, G1, x, y + h * .7, z, PI / 2, 18);
      gd.put(flat(new T.CylinderGeometry(.04, r * .3, h * .34, 8)), X(x, y + h * .83, z), G1);
      gd.ball(r * .16, G1, x, y + h * .9, z);
      lit.ball(.22 + r * .05, LIT, x, y + h + .1, z);
      glow(x, y + h + .1, z, 1.6 + r * .7, 0xffd27a, .75, x, .3, 1.4);
    }
    (function () {
      var x, i, a;
      // corpo central em três níveis, como uma catedral de telhados
      cs.box(25.6, 2.2, 17.6, S2, 0, 1.1, -38);
      cs.box(24, 22, 16, S1, 0, 11, -38);
      cs.box(24.7, .5, 16.7, S2, 0, 14.6, -38);
      cs.box(25.2, 1, 17.2, S2, 0, 21.7, -38);
      gd.box(25.5, .26, 17.5, G1, 0, 22.3, -38);
      [-12, -8, -4, 4, 8, 12].forEach(function (p) {
        cs.box(1, 21, .9, S2, p, 10.5, -29.8);
        gd.box(1.2, .4, 1.1, G1, p, 20.8, -29.8);
      });
      [-10, -6, -2, 2, 6, 10].forEach(function (p) {
        pane(p, 17.8, -29.94, 0, 1.6, 4);
        cs.box(2, .26, .5, S2, p, 15.6, -29.8);
        if (Math.abs(p) > 8) { pane(p, 6, -29.94, 0, 1.5, 3.4); pane(p, 11.2, -29.94, 0, 1.5, 3.4); }
      });
      gable(cs, rf, gd, 28, 12, 16, 0, 22.4, -38, S1, BLUE, 1.4, .26);
      dragon(gd, 0, 34.4, -28.6, 1.1);
      gd.tor(2.4, .26, G1, 0, 26.4, -29.9, 0, 28);
      lit.put(new T.CircleGeometry(2.2, 24), X(0, 26.4, -29.96), 0xeaa040);
      for (i = 0; i < 8; i++) {
        a = i * PI / 4;
        gd.limb(0, 26.4, -29.88, Math.cos(a) * 2.3, 26.4 + Math.sin(a) * 2.3, -29.88, .1, .07, 4, G1);
      }
      glow(0, 26.4, -29.4, 4.6, 0xffac48, .3, 0, .2, .8);
      cs.box(13, 16, 11, S1, 0, 33, -41);
      cs.box(13.8, .8, 11.8, S2, 0, 40.8, -41);
      [-4, 0, 4].forEach(function (p) { pane(p, 37.6, -35.44, 0, 1.6, 4); });
      gable(cs, rf, gd, 15.6, 9.5, 11, 0, 41.2, -41, S1, BLUE, 1.2, .24);
      dragon(gd, 0, 50.7, -34.4, .9);
      spire(0, 44, -42, 48, 4, 1);
      [[-10, 36], [10, 36], [-6.4, 44], [6.4, 44]].forEach(function (p, k) {
        spire(p[0], 22, k < 2 ? -33.4 : -45, p[1] - (k < 2 ? 8 : 0), 1.9, k > 1);
      });
      [[-13, -30, 3.4, 26, 9], [13, -30, 3.4, 26, 9], [-22, -32, 3, 20, 8], [22, -32, 3, 20, 8],
       [-8, -48, 3, 34, 10], [8, -48, 3, 34, 10], [-30, -36, 3.2, 16, 7], [30, -36, 3.2, 16, 7],
       [-18, -46, 2.6, 24, 8], [18, -46, 2.6, 24, 8], [-40, -34, 3, 12, 6], [40, -34, 3, 12, 6],
       [-64, -25, 3.5, 14, 6], [64, -25, 3.5, 14, 6], [-11, -24, 3, 20, 8], [11, -24, 3, 20, 8]
      ].forEach(function (t) { tower(t[0], t[1], t[2], t[3], t[4]); });
      [[-7.5, 76], [7.5, 76], [-70, 76], [70, 76]].forEach(function (t) { tower(t[0], t[1], 3, 16, 7, 1); });
      // alas laterais
      [-26, 26].forEach(function (p) {
        cs.box(14, 12, 10, S1, p, 6, -40);
        cs.box(14.6, .5, 10.6, S2, p, 11.9, -40);
        gable(cs, rf, gd, 15.6, 7, 10, p, 12.1, -40, S1, BLUE2, .9, .18);
        dragon(gd, p, 19.1, -34.2, .7);
        [-4.4, -1.5, 1.5, 4.4].forEach(function (o) { pane(p + o, 9.6, -34.94, 0, 1.2, 2.6); });
      });
      // muralha
      cs.box(130, 9, 3, S1, 0, 4.5, -25);
      cs.box(130, .5, 3.5, S2, 0, 8.6, -25);
      cs.box(130, 1.2, 3.7, S2, 0, .6, -25);
      for (x = -64; x <= 64; x += 2.2) {
        if (Math.abs(x) > 9) {
          cs.box(1.15, 1.3, 1.1, S1, x, 9.5, -23.9);
          cs.box(1.35, .22, 1.3, S2, x, 10.2, -23.9);
        }
      }
      for (x = 17; x <= 61; x += 5.5) {
        [-x, x].forEach(function (p) {
          cs.box(1, 7.6, .8, S2, p, 3.8, -23.3);
          cs.box(.22, 1.6, .1, 0x2a2430, p + 2.7, 5.4, -23.48);
        });
      }
      cs.box(140, 9, 3, S2, 0, 4.5, 76);
      for (x = -68; x <= 68; x += 4.4) cs.box(2, 1.2, 1.4, S1, x, 9.6, 76);
      // casa do portão
      cs.box(17, 1.4, 8, S2, 0, .7, -25);
      cs.box(16, 13, 7, S1, 0, 6.5, -25);
      cs.box(16.7, .7, 7.7, S2, 0, 12.8, -25);
      gd.box(17, .24, 8, G1, 0, 13.25, -25);
      gable(cs, rf, gd, 18, 8, 7, 0, 13.4, -25, S1, BLUE, .9, .24);
      dragon(gd, 0, 21.4, -20.4, 1);
      gd.tor(1.6, .18, G1, 0, 16.2, -21.42, 0, 24);
      gd.tor(1.05, .09, G1, 0, 16.2, -21.42, 0, 20);
      for (i = 0; i < 3; i++) {
        a = i * TAU / 3 + PI / 2;
        gd.limb(Math.cos(a) * 1.5, 16.2 + Math.sin(a) * 1.5, -21.4,
          Math.cos(a + 2.1) * 1.5, 16.2 + Math.sin(a + 2.1) * 1.5, -21.4, .09, .09, 5, G1);
      }
      for (i = 0; i < 13; i++) {
        a = (i + .5) / 13 * PI;
        cs.box(1.08, 1.05, .9, i % 2 ? S1 : S2, Math.cos(a) * 4.3, 5.8 + Math.sin(a) * 4.3, -21.2, 0, 0, a - PI / 2);
      }
      [-1, 1].forEach(function (s) {
        cs.box(1.05, 5.8, .9, S2, s * 4.3, 2.9, -21.2);
        gd.limb(s * 5.4, 0, -20.9, s * 5.4, 6.2, -20.9, .34, .28, 10, G1);
        gd.cyl(.55, .34, .5, 10, G1, s * 5.4, 6.4, -20.9);
        gd.cyl(.5, .6, .5, 10, G2, s * 5.4, .25, -20.9);
        gd.ball(.4, G1, s * 5.4, 7, -20.9);
        gd.box(.3, 5.8, .3, G1, s * 3.65, 2.9, -20.95);
      });
      gd.tor(3.65, .2, G1, 0, 5.8, -20.95, 0, 28, PI);
      gd.put(flat(new T.OctahedronGeometry(.8)), X(0, 10.3, -20.75, 0, 0, 0, 1, 1.3, .5), G1);
      var door = mesh(new T.PlaneGeometry(7, 9.3), new T.MeshBasicMaterial({
        alphaTest: .5,
        map: cv(512, 680, function (g) {
          var j, k, r;
          g.beginPath();
          g.moveTo(0, 680); g.lineTo(0, 256);
          g.arc(256, 256, 256, PI, 0);
          g.lineTo(512, 680); g.closePath();
          g.fillStyle = '#182656'; g.fill(); g.clip();
          r = g.createRadialGradient(256, 470, 20, 256, 420, 400);
          r.addColorStop(0, '#f7bd66'); r.addColorStop(.32, '#b9702c');
          r.addColorStop(.66, '#40396a'); r.addColorStop(1, '#16234f');
          g.fillStyle = r; g.fillRect(0, 0, 512, 680);
          [['#2c1a0c', 13, 3], ['#c08a30', 9, 0], ['#f4d27c', 2.6, -2]].forEach(function (p) {
            g.strokeStyle = p[0]; g.lineWidth = p[1];
            g.beginPath();
            for (j = -680; j < 720; j += 68) {
              g.moveTo(j + p[2], 0); g.lineTo(j + 680 + p[2], 680);
              g.moveTo(j + 680 + p[2], 0); g.lineTo(j + p[2], 680);
            }
            g.stroke();
          });
          for (j = 0; j < 9; j++) {
            for (k = 0; k < 11; k++) {
              g.fillStyle = '#ffe29a';
              g.beginPath(); g.arc(j * 68 - 8 + (k % 2) * 34, k * 68, 5, 0, 7); g.fill();
            }
          }
          g.fillStyle = '#7a4f18'; g.fillRect(247, 0, 18, 680);
          g.fillStyle = '#e6b850'; g.fillRect(250, 0, 5, 680);
          g.fillStyle = '#1c2c66';
          g.beginPath(); g.arc(256, 320, 84, 0, 7); g.fill();
          g.strokeStyle = '#e8bb52'; g.lineWidth = 11; g.stroke();
          g.lineWidth = 4;
          g.beginPath(); g.arc(256, 320, 52, 0, 7); g.stroke();
          for (j = 0; j < 12; j++) {
            r = j / 12 * TAU;
            rune(g, j * 3 + 1, 256 + Math.cos(r) * 67, 320 + Math.sin(r) * 67, 22, r + PI / 2);
          }
          r = g.createRadialGradient(256, 320, 2, 256, 320, 44);
          r.addColorStop(0, '#fff0c0'); r.addColorStop(.5, '#f0b448'); r.addColorStop(1, '#8a5418');
          g.fillStyle = r;
          g.beginPath(); g.arc(256, 320, 40, 0, 7); g.fill();
        })
      }), 0, 0);
      door.position.set(0, 4.65, -21.42);
      glow(0, 4, -20.4, 8, 0xffa040, .3, 0, .14, 1.1);
    })();

    /* ================= COLUNATAS ================= */
    var zs = [], zi, bn = new Batch(), FL = [];
    for (zi = 0; zi < 12; zi++) zs.push(-20 + zi * 8);
    (function () {
      var a = new Batch(5, 3), g = new Batch(), n = 24, sh, p, i, k, L = [];
      a.box(2.5, .45, 2.5, S2, 0, .22, 0);
      a.cyl(1.14, 1.22, .36, 18, S1, 0, .62, 0);
      a.cyl(.98, 1.1, .26, 18, S2, 0, .92, 0);
      sh = new T.CylinderGeometry(.8, .94, 8.8, n, 3, true);
      p = sh.attributes.position;
      for (i = 0; i < p.count; i++) {
        if (i % (n + 1) % 2) { p.setX(i, p.getX(i) * .9); p.setZ(i, p.getZ(i) * .9); }
      }
      sh.computeVertexNormals();
      a.put(sh, X(0, 5.45, 0), S1, { us: 2, vs: 2 });
      a.cyl(1.2, .82, .75, 18, S1, 0, 10.2, 0);
      a.box(2.3, .35, 2.3, S2, 0, 10.74, 0);
      a.box(2.55, .5, 2.55, S1, 0, 11.14, 0);
      g.tor(.97, .1, G1, 0, 1.12, 0, PI / 2, 20);
      g.tor(.84, .09, G1, 0, 9.82, 0, PI / 2, 20);
      g.tor(.84, .05, G1, 0, 9.55, 0, PI / 2, 20);
      g.box(2.36, .08, 2.36, G1, 0, 10.93, 0);
      for (i = 0; i < 4; i++) {
        k = i * PI / 2 + PI / 4;
        g.tor(.26, .09, G1, Math.cos(k) * 1.34, 10.4, Math.sin(k) * 1.34, 0, 12);
        g.ball(.13, G1, Math.cos(k) * 1.34, 10.4, Math.sin(k) * 1.34);
      }
      [-32, -22, 22, 32].forEach(function (x) {
        var s = x > 0 ? -1 : 1;
        zs.forEach(function (z) {
          L.push([x, 0, z]);
          ns.box(.12, 7.5, .84, S3, x + s * .9, 5.4, z);
          rn.put(UPLANE, X(x + s * .98, 5.4, z, 0, s * PI / 2, 0, .5, 7.3, 1), 0xffc050);
        });
        // entablamento com cornija, filetes e dentículos
        ns.box(1.9, 2, 93, S1, x, 12.35, 24);
        ns.box(2.35, .3, 93.4, S2, x, 13.3, 24);
        gd.box(2.02, .14, 93.1, G1, x, 11.62, 24);
        gd.box(2.02, .1, 93.1, G1, x, 12.86, 24);
        if (Math.abs(x) === 22) {
          for (i = 0; i < 60; i++) ns.box(.3, .3, .5, S2, x + s * 1.05, 13.02, -21.6 + i * 1.12);
        }
      });
      inst(a, stoneM, L, 1, 1);
      inst(g, goldM, L);
      [-27, 27].forEach(function (x) {
        for (i = -20; i <= 70; i += 4) wd.box(11, .6, .7, WOOD2, x, 13.7, i);
        [-3, 0, 3].forEach(function (o) { wd.box(.5, .4, 92, WOOD, x + o, 13.9, 24); });
        wd.box(13.4, .4, 93, WOOD, x, 14.25, 24);
        ns.box(14, .5, 94, S2, x, 14.7, 24);
        gd.box(14.3, .18, 94.3, G1, x, 15.02, 24);
        zs.forEach(function (z) {
          var e = x > 0 ? x - 6.6 : x + 6.6;
          gd.cyl(.12, .42, .7, 6, G1, e, 15.4, z);
          gd.ball(.26, G1, e, 15.9, z);
        });
      });
    })();
    // Braseiros
    (function () {
      var a = new Batch(5, 1.6), g = new Batch(), i, k, L = [];
      a.box(1.5, .3, 1.5, S2, 0, .15, 0);
      a.cyl(.44, .62, 1.05, 10, S1, 0, .8, 0);
      a.box(1.05, .22, 1.05, S2, 0, 1.4, 0);
      g.lathe([[.22, 1.5], [.42, 1.56], [.82, 1.78], [1.02, 2.1], [1.1, 2.16], [.95, 2.16], [.6, 1.9], [0, 1.84]], 16, G1, 0, 0, 0);
      g.tor(1.03, .06, G1, 0, 2.02, 0, PI / 2, 18);
      g.tor(.5, .06, G1, 0, 1.22, 0, PI / 2, 14);
      for (i = 0; i < 4; i++) {
        k = i * PI / 2 + PI / 4;
        g.limb(Math.cos(k) * .5, 1.5, Math.sin(k) * .5, Math.cos(k) * 1.12, 1.95, Math.sin(k) * 1.12, .09, .06, 5, G1);
        g.limb(Math.cos(k) * 1.12, 1.95, Math.sin(k) * 1.12, Math.cos(k) * 1.2, 2.55, Math.sin(k) * 1.2, .07, .01, 5, G1);
      }
      zs.forEach(function (z) { L.push([-20.4, 0, z], [20.4, 0, z]); });
      L.push([-7, 0, -18, 0, 1.6], [7, 0, -18, 0, 1.6]);
      inst(a, stoneM, L, 1, 1);
      inst(g, goldM, L);
      L.forEach(function (p, n) {
        var s = p[4] || 1;
        FL.push([p[0], 1.9 * s, p[2], s, n * 1.37]);
        glow(p[0], 2.9 * s, p[2], 3 * s, 0x2f86ff, .42, n * 2.1, .25, 6 + n % 3);
      });
    })();
    // Valquírias, mesas, barris, escudos, estandartes e lanternas
    (function () {
      var a = new Batch(4, 1.5), g = new Batch(), L = [], rb, p, i, k, f;
      a.box(2.7, .35, 2.7, S2, 0, .17, 0);
      a.box(2.2, 1.05, 2.2, S1, 0, .85, 0);
      a.box(2.5, .26, 2.5, S2, 0, 1.48, 0);
      g.box(2.28, .1, 2.28, G1, 0, 1.28, 0);
      g.box(2.28, .08, 2.28, G1, 0, .45, 0);
      rb = new T.LatheGeometry([[.98, 0], [.88, .5], [.68, 1.4], [.5, 2.1], [.43, 2.45], [.57, 2.95], [.56, 3.22], [.2, 3.5]]
        .map(function (q) { return new T.Vector2(q[0], q[1]); }), 27);
      p = rb.attributes.position;
      for (i = 0; i < p.count; i++) {
        f = 1 + .1 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 9) * clamp(1 - p.getY(i) / 2.4);
        p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f);
      }
      rb.computeVertexNormals();
      a.put(rb, X(0, 1.6, 0, 0, 0, 0, 1, 1, .84), S1, { us: 2, vs: 2 });
      a.limb(0, 5, 0, 0, 5.45, .02, .17, .15, 8, S1);
      a.ball(.33, S1, 0, 5.62, .04, .92, 1.12, 1);
      a.limb(0, 5.7, -.16, 0, 4.5, -.36, .28, .1, 7, S2);
      a.limb(.52, 4.78, 0, .98, 4.2, .22, .17, .14, 7, S1);
      a.limb(.98, 4.2, .22, 1.08, 4.8, .52, .14, .1, 7, S1);
      a.limb(-.52, 4.78, 0, -.9, 4.1, .24, .17, .14, 7, S1);
      a.limb(-.9, 4.1, .24, -.72, 3.75, .62, .14, .1, 7, S1);
      g.ball(.5, G1, 0, 4.6, .03, 1.12, .82, .84);
      g.ball(.24, G1, .56, 4.84, 0);
      g.ball(.24, G1, -.56, 4.84, 0);
      g.tor(.44, .07, G1, 0, 4.06, 0, PI / 2, 16);
      g.put(new T.SphereGeometry(.38, 12, 6, 0, TAU, 0, PI * .5), X(0, 5.66, .02), G1);
      g.box(.07, .36, .07, G1, 0, 5.6, .39);
      g.limb(1.08, 1.62, .52, 1.08, 7.5, .52, .055, .05, 6, G2);
      g.put(flat(new T.ConeGeometry(.2, .95, 4)), X(1.08, 7.95, .52, 0, 0, 0, 1, 1, .5), G1);
      g.tor(.11, .04, G1, 1.08, 7.42, .52, PI / 2, 10);
      g.cyl(.95, .95, .1, 22, G2, -.74, 3.35, .78, PI / 2);
      g.tor(.95, .075, G1, -.74, 3.35, .82, 0, 24);
      g.tor(.55, .04, G1, -.74, 3.35, .85, 0, 18);
      g.ball(.22, G1, -.74, 3.35, .86);
      var FT = new T.SphereGeometry(1, 6, 4);
      [-1, 1].forEach(function (s) {
        g.limb(s * .3, 5.82, 0, s * .62, 6, 0, .13, .1, 6, G1);
        g.limb(s * .62, 6, 0, s * .74, 6.55, .06, .1, .01, 6, G1);
        for (k = 0; k < 13; k++) {
          var out = k < 8, j = out ? k : k - 8, an = .16 + j * (out ? .2 : .29), ln = out ? 3.1 - j * .25 : 1.6 - j * .12;
          g.put(FT, X(s * (.26 + Math.sin(an) * ln * .5), 4.55 + Math.cos(an) * ln * .5, out ? -.46 : -.38,
            0, s * .22, -s * an, .2, ln * .54, .05), k % 2 ? G1 : G2);
        }
      });
      function shield(x, y, z, ry) {
        var c = Math.cos(ry), sn = Math.sin(ry);
        gd.put(new T.CylinderGeometry(.9, .9, .12, 20), X(x, y, z, PI / 2 - .16, ry), G2);
        gd.put(new T.TorusGeometry(.9, .08, 6, 22), X(x + sn * .06, y, z + c * .06, -.16, ry), G1);
        gd.ball(.24, G1, x + sn * .12, y, z + c * .12);
      }
      [-1, 1].forEach(function (s) {
        zs.slice(0, 11).forEach(function (z0, n) {
          var z = z0 + 4, x = s * 27, q, bx, bz;
          if (n % 2 === 0) {
            // mesa de banquete com cavaletes, bancos e taças
            wd.box(6, .22, 1.8, WOOD, x, 1.3, z);
            wd.box(5, .16, .2, WOOD2, x, .55, z);
            [-2.3, 2.3].forEach(function (o) {
              wd.box(.24, 1.7, .2, WOOD2, x + o, .62, z, .55);
              wd.box(.24, 1.7, .2, WOOD2, x + o, .62, z, -.55);
            });
            [-1.8, 1.8].forEach(function (o) {
              wd.box(5, .16, .7, WOOD, x, .7, z + o);
              wd.box(.2, .66, .6, WOOD2, x - 2, .33, z + o);
              wd.box(.2, .66, .6, WOOD2, x + 2, .33, z + o);
            });
            for (q = -2; q <= 2; q++) {
              gd.cyl(.16, .07, .34, 8, G1, x + q * 1.1, 1.58, z + (q % 2 ? .5 : -.45));
              if (q % 2) gd.cyl(.34, .24, .07, 12, G2, x + q * 1.1 + .5, 1.45, z);
            }
          } else {
            L.push([s * 28, 0, z, -s * 1.12]);
            for (q = 0; q < 3; q++) {
              bx = x - s * 2.6 + rr(-.6, .6); bz = z + (q - 1) * 1.45;
              wd.lathe([[.42, 0], [.56, .35], [.6, .62], [.56, .9], [.42, 1.24], [.36, 1.24], [.36, 1.16], [0, 1.16]], 12, WOOD, bx, 0, bz);
              gd.tor(.585, .04, G2, bx, .36, bz, PI / 2, 14);
              gd.tor(.585, .04, G2, bx, .88, bz, PI / 2, 14);
            }
            [-3.1, 3.1].forEach(function (o) {
              wd.box(.12, 1.9, .12, WOOD2, x - s * 2.7, .9, z + o - .3, .12);
              wd.box(.12, 1.9, .12, WOOD2, x - s * 2.7, .9, z + o + .3, -.12);
              shield(x - s * 2.95, 1.2, z + o, -s * PI / 2);
            });
          }
          // estandarte preso sob o entablamento
          gd.limb(s * 21.6, 11.28, z - 1.8, s * 21.6, 11.28, z + 1.8, .09, .09, 6, G1);
          gd.ball(.2, G1, s * 21.6, 11.28, z - 1.85);
          gd.ball(.2, G1, s * 21.6, 11.28, z + 1.85);
          bn.put(new T.PlaneGeometry(3, 6.4, 5, 10), X(s * 21.6, 8.06, z, 0, -s * PI / 2), 0xffffff);
          // lanterna suspensa no teto
          gd.limb(x, 13.4, z, x, 11.3, z, .04, .04, 4, G2);
          gd.cyl(.1, .5, .4, 6, G1, x, 11.2, z);
          gd.cyl(.42, .2, .24, 6, G1, x, 10.18, z);
          lit.cyl(.32, .3, .7, 8, LIT, x, 10.65, z);
          for (q = 0; q < 6; q++) {
            bx = q * PI / 3;
            gd.limb(x + Math.cos(bx) * .4, 10.25, z + Math.sin(bx) * .4, x + Math.cos(bx) * .44, 11.05, z + Math.sin(bx) * .44, .035, .035, 4, G1);
          }
          glow(x, 10.6, z, 2.3, 0xffb450, .42, n + s, .15, 2.2);
        });
      });
      L.push([-10.6, 0, -17.6, .2, 1.5], [10.6, 0, -17.6, -.2, 1.5]);
      inst(a, stoneM, L, 1, 1);
      inst(g, goldM, L, 1);
      // estandartes na muralha
      [-20, -34, 20, 34].forEach(function (x) {
        gd.limb(x - 1.7, 8.1, -23.1, x + 1.7, 8.1, -23.1, .09, .09, 6, G1);
        bn.put(new T.PlaneGeometry(2.8, 5.8, 5, 10), X(x, 5.2, -23), 0xffffff);
      });
      var bt = cv(256, 512, function (c) {
        var r = c.createLinearGradient(0, 0, 256, 512), y, q;
        c.beginPath();
        c.moveTo(0, 0); c.lineTo(256, 0); c.lineTo(256, 500); c.lineTo(128, 436); c.lineTo(0, 500);
        c.closePath();
        r.addColorStop(0, '#2c55b4'); r.addColorStop(.5, '#1d3f94'); r.addColorStop(1, '#142a68');
        c.fillStyle = r; c.fill(); c.clip();
        for (y = 0; y < 512; y += 3) {
          c.fillStyle = 'rgba(' + (y % 2 ? '255,255,255' : '0,0,20') + ',.045)';
          c.fillRect(0, y, 256, 1.4);
        }
        function border(m, w, col) {
          c.strokeStyle = col; c.lineWidth = w;
          c.beginPath();
          c.moveTo(m, m); c.lineTo(256 - m, m); c.lineTo(256 - m, 494 - m * 1.5);
          c.lineTo(128, 434 - m); c.lineTo(m, 494 - m * 1.5); c.closePath(); c.stroke();
        }
        border(9, 14, '#a87422'); border(9, 7, '#f0c860'); border(25, 3, '#d8a640');
        c.strokeStyle = '#eec25a'; c.lineCap = 'round';
        c.lineWidth = 7; c.beginPath(); c.arc(128, 196, 78, 0, 7); c.stroke();
        c.lineWidth = 3; c.beginPath(); c.arc(128, 196, 66, 0, 7); c.stroke();
        // árvore do mundo estilizada
        c.lineWidth = 9; c.beginPath(); c.moveTo(128, 244); c.lineTo(128, 180); c.stroke();
        c.lineWidth = 5;
        for (q = 0; q < 3; q++) {
          [-1, 1].forEach(function (s) {
            c.beginPath(); c.moveTo(128, 206 - q * 16);
            c.quadraticCurveTo(128 + s * (46 - q * 10), 200 - q * 18, 128 + s * (48 - q * 13), 172 - q * 17);
            c.stroke();
            c.beginPath(); c.moveTo(128, 240);
            c.quadraticCurveTo(128 + s * 16, 246, 128 + s * (18 + q * 12), 252 - q * 5);
            c.stroke();
          });
        }
        c.lineWidth = 5;
        [0, 1, 2].forEach(function (n) { rune(c, n * 6 + 12, 84 + n * 44, 332, 46, 0); });
        c.lineWidth = 4;
        c.beginPath();
        for (q = 0; q < 6; q++) {
          c.moveTo(46 + q * 28, 74); c.lineTo(60 + q * 28, 88); c.lineTo(74 + q * 28, 74); c.lineTo(60 + q * 28, 60); c.closePath();
        }
        c.stroke();
      });
      var bm = new T.MeshLambertMaterial({
        map: bt, vertexColors: true, side: T.DoubleSide, alphaTest: .5, emissive: 0x0a1026
      });
      bm.onBeforeCompile = function (sh) {
        sh.uniforms.uT = UT;
        sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', [
          '#include <begin_vertex>',
          'float bw=1.-uv.y;float bp=uT*1.5+bw*5.2+position.z*.7+position.x*.3;',
          'transformed+=normal*(sin(bp)*.2+sin(uT*2.6+uv.x*5.+position.z)*.08)*bw;',
          'vColor.rgb*=.92+.2*cos(bp+uv.x*2.)*bw;'
        ].join('\n'));
      };
      mesh(bn, bm, 0, 0);
    })();
    // Chamas azuis em camadas
    (function () {
      var P = [], Q = [], K = [], I = [];
      FL.forEach(function (f) {
        var b = P.length / 3, i, q = [-1, 0, 1, 0, 1, 1, -1, 1];
        for (i = 0; i < 4; i++) {
          P.push(f[0], f[1], f[2]);
          Q.push(q[i * 2], q[i * 2 + 1]);
          K.push(f[3], f[4]);
        }
        I.push(b, b + 1, b + 2, b, b + 2, b + 3);
      });
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('aQ', new T.Float32BufferAttribute(Q, 2));
      g.setAttribute('aK', new T.Float32BufferAttribute(K, 2));
      g.setIndex(I);
      mesh(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        uniforms: { t: UT },
        vertexShader: [
          'attribute vec2 aQ,aK;varying vec2 q;varying float s;void main(){q=aQ;s=aK.y;',
          'vec4 m=modelViewMatrix*vec4(position,1.);float k=length(modelMatrix[0].xyz)*aK.x;',
          'm.xy+=vec2(aQ.x*1.15,aQ.y*3.1)*k;gl_Position=projectionMatrix*m;}'
        ].join('\n'),
        fragmentShader: [
          'varying vec2 q;varying float s;uniform float t;',
          'float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}',
          'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
          'return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
          'void main(){float y=clamp(q.y,0.,1.);float T=mod(t,200.);',
          'float a=n(vec2(q.x*1.6+s*7.,y*2.6-T*2.3+s*3.));float b=n(vec2(q.x*4.-s,y*6.-T*4.1));',
          'float x=q.x+((a-.5)*1.05+(b-.5)*.35)*y;',
          'float w=.62*(1.-pow(y,1.35))*(.45+.55*smoothstep(0.,.2,y))+(b-.5)*.22*y;',
          'float d=abs(x)/max(w,.015);',
          'float o=1.-smoothstep(.3,1.,d);float m=1.-smoothstep(.1,.72,d);',
          'float c=(1.-smoothstep(0.,.5,d))*(1.-smoothstep(.12,.55,y));',
          'vec3 k=vec3(.03,.16,.72)*o+vec3(.07,.4,.72)*m*(1.-y*.7)+vec3(.55,.5,.3)*c;',
          'gl_FragColor=vec4(k*(1.-smoothstep(.8,1.,y))*smoothstep(0.,.05,y),1.);}'
        ].join('\n')
      }), 0, 0, -40).frustumCulled = false;
    })();

    /* ================= ORBES, OBELISCOS E LUMINÁRIAS ================= */
    var orbs = [], rings = [];
    (function () {
      var ob = new Batch(4, 1.5), og = new Batch(), L = [];
      [[-13, -2], [13, -2]].forEach(function (p, i) {
        var x = p[0], z = p[1], k, a;
        ns.cyl(2.7, 3, .35, 24, S2, x, .17, z);
        ns.cyl(2.1, 2.3, .3, 24, S1, x, .5, z);
        gd.tor(2.7, .08, G1, x, .36, z, PI / 2, 32);
        ns.cyl(.55, .9, 1.3, 12, S1, x, 1.3, z);
        gd.lathe([[.5, 0], [.62, .1], [1, .36], [1.15, .62], [1.02, .62], [.5, .32], [0, .28]], 18, G1, x, 1.9, z);
        for (k = 0; k < 4; k++) {
          a = k * PI / 2 + PI / 4;
          gd.limb(x + Math.cos(a) * 1.05, 2.4, z + Math.sin(a) * 1.05, x + Math.cos(a) * 1.3, 3.1, z + Math.sin(a) * 1.3, .1, .01, 5, G1);
        }
        var o = new T.Mesh(new T.SphereGeometry(.8, 20, 14), new T.MeshBasicMaterial({ color: 0xffc862 }));
        o.position.set(x, 4.4, z);
        W.add(o);
        orbs.push(o);
        glow(x, 4.4, z, 3.6, 0xffb648, .55, i, .3, 1.6, .4);
        glow(x - .2, 4.6, z + .5, .75, 0xfff0c4, .5, i, .2, 1.6, .4);
        [1.55, 2.15].forEach(function (r, n) {
          var b = new Batch(), q;
          b.tor(r, .065, G1, 0, 0, 0, 0, 44);
          for (q = 0; q < 8; q++) {
            a = q * PI / 4;
            b.put(flat(new T.OctahedronGeometry(n ? .16 : .12)), X(Math.cos(a) * r, Math.sin(a) * r, 0), G1);
          }
          var m = mesh(b, goldM, 0, 0);
          m.position.set(x, 4.4, z);
          rings.push(m);
        });
      });
      ob.box(2, .35, 2, S2, 0, .17, 0);
      ob.box(1.6, .35, 1.6, S1, 0, .5, 0);
      ob.put(flat(new T.CylinderGeometry(.56, .86, 5.4, 4)), X(0, 3.37, 0, 0, PI / 4), S1, { us: 2, vs: 2 });
      og.box(1.66, .08, 1.66, G1, 0, .7, 0);
      og.put(flat(new T.CylinderGeometry(.62, .62, .16, 4)), X(0, 6.1, 0, 0, PI / 4), G1);
      og.put(flat(new T.ConeGeometry(.56, 1, 4)), X(0, 6.68, 0, 0, PI / 4), G1);
      // todos a mais de 5 m do eixo da luta
      [-1, 1].forEach(function (s) {
        [[14.6, 3.6], [14.6, 12.4], [10.6, -2.4], [10.6, 18.4], [17, 34], [17, 54]].forEach(function (p) {
          var x = s * p[0], z = p[1] - (p[0] < 11 && p[1] < 0 ? 4 : 0);
          L.push([x, 0, z]);
          rn.put(UPLANE, X(x, 3.4, z + .53, -.04, 0, 0, .44, 4.7, 1), 0xffc050);
          rn.put(UPLANE, X(x - s * .53, 3.4, z, -.04, -s * PI / 2, 0, .44, 4.7, 1), 0xffc050);
          glow(x, 6.9, z, 1.1, 0xffd070, .5, p[1], .4, 1.5);
        });
      });
      inst(ob, stoneM, L, 1, 1);
      inst(og, goldM, L);
      [-1, 1].forEach(function (s) {
        for (var z = -20; z <= 60; z += 8) {
          var x = s * 40;
          ns.cyl(.42, .56, .9, 8, S2, x, .25, z);
          gd.limb(x, .6, z, x, 4.2, z, .13, .09, 7, 0x9c8c7a);
          gd.tor(.18, .05, G1, x, 2.4, z, PI / 2, 10);
          gd.cyl(.36, .12, .3, 8, G1, x, 4.3, z);
          lit.ball(.42, LIT, x, 4.78, z);
          gd.cyl(.05, .34, .3, 8, G1, x, 5.24, z);
          glow(x, 4.8, z, 2.2, 0xffb852, .45, z, .12, 1.9);
        }
      });
    })();

    /* ================= CIDADE E JARDINS ================= */
    (function () {
      var hs = new Batch(6, 3), hr = new Batch(4), hg = new Batch(), H = [], i, s, x, z;
      hs.box(5.5, 5.4, 5.5, S1, 0, 1.5, 0);
      hs.box(5.9, .9, 5.9, S2, 0, .2, 0);
      hs.box(5.8, .28, 5.8, 0x7a5a42, 0, 4.1, 0);
      [-2.7, 2.7].forEach(function (p) { hs.box(.34, 4.2, .34, 0x7a5a42, p, 2.1, 2.7); });
      hs.box(1.2, 2.3, .16, 0x5c3f2c, 0, 1.2, 2.78);
      hs.box(1.6, .24, .4, S2, 0, 2.45, 2.82);
      hs.box(.9, 3, .9, S2, 1.7, 6.2, -1.2);
      hs.box(1.15, .26, 1.15, S3, 1.7, 7.7, -1.2);
      gable(hs, hr, hg, 6.9, 3.9, 5.5, 0, 4.2, 0, S1, BLUE, .5, .1);
      hg.limb(-.5, 7.9, 3.25, .5, 8.9, 3.25, .08, .02, 4, G1);
      hg.limb(.5, 7.9, 3.25, -.5, 8.9, 3.25, .08, .02, 4, G1);
      var TI = [0xffffff, 0xe8dcd0, 0xd4dcf0, 0xf4e8d4];
      function house(hx, y, hz, ry, k) {
        var c = Math.cos(ry), n = Math.sin(ry);
        H.push([hx, y, hz, ry, k, k, k, TI[H.length % 4]]);
        [[-1.7, 2.5, 2.8, 0, .95, 1.5], [1.7, 2.5, 2.8, 0, .95, 1.5], [0, 5.5, 2.8, 0, .9, 1.4],
         [2.8, 2.5, -.4, PI / 2, .95, 1.5], [-2.8, 2.5, -.4, -PI / 2, .95, 1.5]].forEach(function (w) {
          if (rnd() < .16) return;
          pane(hx + (w[0] * c + w[2] * n) * k, y + w[1] * k, hz + (-w[0] * n + w[2] * c) * k, ry + w[3], w[4] * k, w[5] * k);
        });
      }
      [-1, 1].forEach(function (d) {
        [47, 56, 65].forEach(function (ax) {
          for (z = -17; z < 48; z += 9) {
            house(d * (ax + rr(-1, 1)), 0, z + rr(-1, 1), rnd() < .5 ? 0 : -d * PI / 2, rr(.82, 1.14));
          }
        });
        // bairros subindo as colinas
        for (i = 0; i < 15; i++) {
          x = d * rr(78, 128); z = rr(-118, 6);
          house(x, fh(x, z) + .1, z, -d * rr(0, .8), rr(.9, 1.4));
        }
      });
      for (x = -54; x <= 54; x += 18) house(x, 0, -82, 0, 1.7);
      inst(hs, blockM, H);
      inst(hr, roofM, H);
      inst(hg, goldM, H);

      var tk = new Batch(3), lf = new Batch(), A = [], a, r, y;
      tk.limb(0, -.3, 0, .15, 2.6, 0, .42, .26, 7, 0xb08048);
      tk.limb(.15, 2.5, 0, -1.2, 4.4, .3, .22, .08, 5, 0xb08048);
      tk.limb(.15, 2.5, 0, 1.3, 4.6, -.2, .22, .08, 5, 0xb08048);
      tk.limb(.15, 2.5, 0, .1, 5.4, .1, .22, .06, 5, 0xb08048);
      for (i = 0; i < 20; i++) {
        a = i * 2.4; r = 2 * Math.sqrt((i % 10 + .5) / 10); y = 5 + 1.7 * Math.sin(i * 1.7) * (1 - r * .22);
        lf.put(UPLANE, X(Math.cos(a) * r, y, Math.sin(a) * r * .8, 0, rr(-.8, .8), rnd() * TAU, 2.7, 2.4, 1),
          mixC(0x9a5c18, 0xffd270, (y - 3.2) / 3.6));
      }
      [-1, 1].forEach(function (d) {
        for (z = -16; z <= 48; z += 8) A.push([d * (37 + rr(-.5, .5)), 0, z, rnd() * .6, rr(.78, 1)]);
        for (x = 46; x <= 66; x += 10) for (z = -36; z > -70; z -= 11) A.push([d * (x + rr(-2, 2)), 0, z, rnd(), rr(1, 1.5)]);
        for (s = 0; s < 9; s++) {
          x = d * rr(76, 120); z = rr(-100, 10);
          A.push([x, fh(x, z), z, rnd(), rr(1, 1.7)]);
        }
      });
      inst(tk, woodM, A);
      inst(lf, leafM, A);
      A.forEach(function (p, n) {
        if (n % 2) glow(p[0], 5 * p[4] + p[1], p[2] + 1, 2.8, 0xffb23c, .2, n, .4, .9);
      });
    })();

    /* ---------- fecha os lotes estáticos ---------- */
    mesh(cs, blockM, 0, 0);
    mesh(rf, roofM, 0, 0);
    mesh(gd, goldM, 0, 0);
    mesh(ns, stoneM, 0, 1);
    mesh(wd, woodM, 1, 1);
    mesh(lit, litM, 0, 0);
    inst(UPLANE, winM, Wn);
    mesh(rn, new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { t: UT, map: { value: runeT } },
      vertexShader: [
        'attribute vec3 color;varying vec2 u;varying vec3 c;varying float ph,d;',
        'void main(){u=uv;c=color;ph=position.z*.45+position.x*.2;vec4 m=modelViewMatrix*vec4(position,1.);',
        'd=-m.z;gl_Position=projectionMatrix*m;}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 u;varying vec3 c;varying float ph,d;uniform float t;uniform sampler2D map;',
        'void main(){float m=texture2D(map,u).r;float p=.7+.3*sin(t*1.25+ph+u.y*5.);',
        'gl_FragColor=vec4(c*m*p*.88*(1.-smoothstep(40.,150.,d)),1.);}'
      ].join('\n')
    }), 0, 0, -54);
    (function () {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(GL.P, 3));
      g.setAttribute('aQ', new T.Float32BufferAttribute(GL.Q, 2));
      g.setAttribute('aCol', new T.Float32BufferAttribute(GL.C, 3));
      g.setAttribute('aK', new T.Float32BufferAttribute(GL.K, 4));
      g.setIndex(GL.I);
      mesh(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { t: UT },
        vertexShader: [
          'attribute vec2 aQ;attribute vec3 aCol;attribute vec4 aK;uniform float t;varying vec2 q;varying vec3 c;',
          'void main(){vec3 p=position;p.y+=aK.w*sin(t+aK.x);vec4 m=modelViewMatrix*vec4(p,1.);',
          'float s=length(modelMatrix[0].xyz);m.xy+=aQ*s;m.z+=s*.6;q=sign(aQ);',
          'c=aCol*(1.-aK.y*(.5+.5*sin(t*aK.z+aK.x)));gl_Position=projectionMatrix*m;}'
        ].join('\n'),
        fragmentShader: [
          'varying vec2 q;varying vec3 c;void main(){float a=max(0.,1.-dot(q,q));a*=a;',
          'gl_FragColor=vec4(c*(a*.55+pow(a,5.)*.5),1.);}'
        ].join('\n')
      }), 0, 0, -50).frustumCulled = false;
    })();

    /* ================= PARTÍCULAS E FOLHAS DOURADAS ================= */
    (function () {
      var P = [], K = [], n = lite ? 240 : 380, i, x, z, lf;
      for (i = 0; i < n; i++) {
        x = rr(-34, 34); z = rr(-24, 40);
        // nada passa na frente dos lutadores
        if (z > 5 && Math.abs(x) < 10) z = rr(-24, 3);
        lf = i % 6 === 0;
        P.push(x, rnd() * 22, z);
        K.push(lf ? -rr(.5, .9) : rr(.4, 1), rnd() * TAU, lf ? rr(.26, .4) : rr(.12, .3));
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('aK', new T.Float32BufferAttribute(K, 3));
      var m = new T.Points(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { t: UT, h: { value: (win.innerHeight || 720) * PR } },
        vertexShader: [
          'attribute vec3 aK;uniform float t,h;varying float a;varying float lf;void main(){vec3 p=position;',
          'p.y=mod(p.y+t*aK.x,22.);lf=step(aK.x,0.);',
          'p.x+=sin(t*.42+aK.y)*(.7+lf*1.2);p.z+=cos(t*.33+aK.y*2.)*.6;',
          'a=smoothstep(0.,2.,p.y)*(1.-smoothstep(16.,22.,p.y))*(.6+.4*sin(t*1.8+aK.y*3.));',
          'vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(aK.z*h*.62/max(-m.z,.5),1.,40.);',
          'gl_Position=projectionMatrix*m;}'
        ].join('\n'),
        fragmentShader: [
          'varying float a;varying float lf;void main(){vec2 q=gl_PointCoord*2.-1.;',
          'vec2 r=vec2(q.x*.8+q.y*.6,(q.y*.8-q.x*.6)*(1.+lf*1.3));',
          'float k=max(0.,1.-dot(r,r));gl_FragColor=vec4(mix(vec3(1.,.76,.36),vec3(1.,.62,.18),lf)*k*k*a*.8,1.);}'
        ].join('\n')
      }));
      m.frustumCulled = false;
      m.renderOrder = -30;
      W.add(m);
    })();

    /* ================= LUZES PONTUAIS (máximo de três) ================= */
    var L3 = [];
    [[-19, 4, 2, 0x4aa8ff, 30, 30], [19, 4, 2, 0x4aa8ff, 30, 30], [0, 7, -16, 0xffb050, 38, 36]].forEach(function (p) {
      var l = new T.PointLight(p[3], p[4], p[5], 1.8);
      l.position.set(p[0], p[1], p[2]);
      W.add(l);
      L3.push([l, p[4]]);
    });

    // Tudo que é estático não recalcula matriz por frame.
    W.traverse(function (o) {
      if (o.isMesh && rings.indexOf(o) < 0 && orbs.indexOf(o) < 0) {
        o.updateMatrix();
        o.matrixAutoUpdate = false;
      }
    });

    /* ================= ANIMAÇÃO ================= */
    root.userData.update = function (t) {
      var i, r;
      UT.value = t;
      for (i = 0; i < orbs.length; i++) {
        orbs[i].position.y = 4.4 + .4 * Math.sin(t + i);
        orbs[i].scale.setScalar(1 + .035 * Math.sin(t * 1.6 + i));
      }
      for (i = 0; i < rings.length; i++) {
        r = rings[i];
        r.position.y = orbs[i >> 1].position.y;
        r.rotation.x = 1.1 + t * (.42 + i % 2 * .3) * (i % 2 ? -1 : 1);
        r.rotation.y = t * .36 + i;
      }
      for (i = 0; i < gals.length; i++) {
        gals[i].material.opacity = .8 + .14 * Math.sin(t * .35 + i * 1.9);
      }
      for (i = 0; i < 2; i++) {
        L3[i][0].intensity = L3[i][1] * (.94 + .06 * Math.sin(t * 7.3 + i * 2) + .04 * Math.sin(t * 13.1 + i));
      }
    };
    root.userData.update(0);

    return root;
  }

  function asgardSkyTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = 2; c.height = 256;
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, ASGARD_STAGE.background.top);
    gr.addColorStop(0.36, ASGARD_STAGE.background.middle);
    gr.addColorStop(0.52, ASGARD_STAGE.background.bottom);
    gr.addColorStop(0.7, '#43397a');
    gr.addColorStop(1, '#2e2f68');
    g.fillStyle = gr;
    g.fillRect(0, 0, 2, 256);
    var t = new THREE.CanvasTexture(c);
    if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  global.ASGARD_STAGE = ASGARD_STAGE;
  global.createAsgardStage = createAsgardStage;
  global.asgardSkyTexture = asgardSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      ASGARD_STAGE: ASGARD_STAGE,
      createAsgardStage: createAsgardStage,
      asgardSkyTexture: asgardSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);