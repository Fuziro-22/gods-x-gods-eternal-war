// ============================================================
// DESTROYED NEW YORK — cenario procedural do Eternal War
// Versao definitiva (22/12/2026), sobre o cenario original
// adaptado do HTML jogavel enviado por Pedro
// (Nova_York_destru_da__arena_1_6mef.html). E o cenario da
// luta Calypsus vs Fujin em Nova York (caps. 21-23).
//
// Identidade mantida: predios destruidos pegando fogo,
// tornados, raios, nuvens escuras, carros destruidos,
// escombros e o chao rachado. SEM pessoas. SEM arena/ringue.
//
// Medidas: tudo aqui ja esta em METROS (o arquivo antigo usava
// um grupo em escala 0.22). A folga antiga de raio 19 vale
// 4,18 m; agora nenhum prop entra em z > -4,4 com |x| < 17 m,
// e a frente fica livre ate z = 20 m.
//
// Performance: cenografia fundida por material, pedras
// instanciadas e fogo, fumaca, brilhos e raios em lotes de um
// draw call cada. Nenhuma luz extra: o clarao do fogo e
// assado nas cores dos vertices. Transparencias sempre com
// renderOrder negativo, antes dos efeitos dos lutadores.
// ============================================================
(function (global) {
  'use strict';

  var DESTROYED_NEW_YORK_STAGE = {
    id: 'destroyed-new-york',
    name: 'Destroyed New York',
    music: 'assets/destroyed-new-york-musica.mp3', // trilha de Pedro (18/12/2026), loop so neste cenario
    groundY: 0,
    background: { top: '#06061a', middle: '#2a2142', bottom: '#a8522f' },
    fog: { color: 0x241f38, near: 14, far: 95 },
    fogIntro: { near: 22, far: 170 },
    lights: {
      hemiSky: 0x8a84c4, hemiGround: 0x3e2618, hemiIntensity: 1.05,
      sunColor: 0x9aaaff, sunIntensity: 1.35, sunPosition: [-9, 16, 7],
      rimColor: 0xff8444, rimIntensity: 0.95
    },
    exposure: 1.1,
    cineDuration: 7.6,
    // comeca alto, vendo a avenida em chamas e o tornado, desce
    // cruzando os predios dos dois lados e pousa no chao rachado.
    // Toda a frente (z ate 20) e livre: nada e atravessado.
    cineShots: [
      [[-4.6, 5.2, 12.5], [2.2, 5.6, -20]],
      [[4.4, 3.4, 10.5], [-1.4, 2.7, -12]],
      [[-2.2, 2.0, 8.2], [0, 1.25, -3]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  function createDestroyedNewYorkStage(T) {
    var PI = Math.PI, TAU = Math.PI * 2;
    var sd = 21023; // caps. 21-23
    function R() { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }
    function rr(a, b) { return a + (b - a) * R(); }
    function pick(a) { return a[Math.floor(R() * a.length)]; }
    function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
    function mix(a, b, k) { return a + (b - a) * k; }

    var root = new T.Group();
    root.userData.stage = DESTROYED_NEW_YORK_STAGE;

    // ordem de desenho das transparencias (sempre negativa)
    var ORD = {
      sky: -100, cloudA: -92, cloudB: -90, overlay: -80, cracks: -78,
      shadow: -76, pool: -74, tornado: -60, bolt: -52, glow: -48,
      smoke: -40, fire: -30, ember: -20
    };

    // ============================================================
    // CANVAS E TEXTURAS
    // ============================================================
    function cv(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    }
    function toTex(c, repeat) {
      var t = new T.CanvasTexture(c);
      if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
      if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 4;
      return t;
    }
    // carimbo radial macio reaproveitado em todas as pinturas
    var stamps = {};
    function stamp(rgb, hard) {
      var key = rgb + '|' + hard;
      if (stamps[key]) return stamps[key];
      var c = cv(64, 64), g = c.getContext('2d');
      var q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      q.addColorStop(0, 'rgba(' + rgb + ',1)');
      if (hard > 0) q.addColorStop(hard, 'rgba(' + rgb + ',.92)');
      q.addColorStop(hard + (1 - hard) * 0.5, 'rgba(' + rgb + ',.34)');
      q.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = q; g.fillRect(0, 0, 64, 64);
      stamps[key] = c;
      return c;
    }
    function puff(g, rgb, x, y, rx, ry, a, hard) {
      g.globalAlpha = a;
      g.drawImage(stamp(rgb, hard || 0), x - rx, y - ry, rx * 2, ry * 2);
      g.globalAlpha = 1;
    }
    // carimbo que emenda nas bordas (textura sem costura)
    function puffWrap(g, w, h, wrapY, rgb, x, y, rx, ry, a, hard) {
      for (var i = -1; i <= 1; i++) {
        for (var j = wrapY ? -1 : 0; j <= (wrapY ? 1 : 0); j++) {
          var px = x + i * w, py = y + j * h;
          if (px + rx > 0 && px - rx < w && py + ry > 0 && py - ry < h) {
            puff(g, rgb, px, py, rx, ry, a, hard);
          }
        }
      }
    }

    var glowTex = toTex(stamp('255,255,255', 0));
    var shadowTex = toTex(stamp('0,0,0', 0.5));

    // ---------- textura neutra de concreto/metal (tinta por vertice) ----------
    var grungeTex = (function () {
      var c = cv(256, 256), g = c.getContext('2d'), i;
      g.fillStyle = '#cbc7cb'; g.fillRect(0, 0, 256, 256);
      for (i = 0; i < 34; i++) {
        puffWrap(g, 256, 256, true, pick(['70,64,72', '96,84,80', '240,236,240']),
          rr(0, 256), rr(0, 256), rr(16, 52), rr(16, 52), rr(0.08, 0.24));
      }
      for (i = 0; i < 2600; i++) {
        var v = Math.floor(rr(90, 250));
        g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.34)';
        g.fillRect(rr(0, 256), rr(0, 256), rr(1, 3), rr(1, 3));
      }
      for (i = 0; i < 26; i++) {
        g.fillStyle = 'rgba(40,34,40,' + rr(0.05, 0.16).toFixed(3) + ')';
        g.fillRect(rr(0, 254), rr(0, 180), rr(1, 4), rr(30, 90));
      }
      g.strokeStyle = 'rgba(24,20,26,.5)';
      for (i = 0; i < 9; i++) {
        var x = rr(20, 236), y = rr(20, 236);
        g.lineWidth = rr(0.6, 1.5); g.beginPath(); g.moveTo(x, y);
        for (var k = 0; k < 6; k++) { x += rr(-16, 16); y += rr(-16, 16); g.lineTo(x, y); }
        g.stroke();
      }
      return toTex(c, true);
    })();

    // ---------- atlas de fachada: 16 modulos 4x4 + mapa de fogo ----------
    var facadeMaps = (function () {
      var C = cv(1024, 1024), g = C.getContext('2d');
      var E = cv(512, 512), e = E.getContext('2d');
      e.fillStyle = '#000'; e.fillRect(0, 0, 512, 512);
      e.scale(0.5, 0.5);
      var power = [1, 0.86, 0.72, 0.44, 0.34, 0.25];

      function burn(ctx, cx, by, p, sc) {
        puff(ctx, '176,48,10', cx, by, 96 * sc, 128 * sc, 0.9 * p);
        puff(ctx, '236,98,22', cx + rr(-14, 14), by + 4, 66 * sc, 84 * sc, 0.88 * p);
        if (p > 0.6) puff(ctx, '255,176,78', cx + rr(-18, 18), by + 8, 34 * sc, 42 * sc, 0.62 * p);
      }
      function both(fn) { fn(g, false); fn(e, true); }

      for (var i = 0; i < 16; i++) {
        var ox = (i % 4) * 256, oy = Math.floor(i / 4) * 256, k;
        both(function (c) {
          c.save(); c.translate(ox, oy);
          c.beginPath(); c.rect(0, 0, 256, 256); c.clip();
        });
        // parede: grao, fiadas e sujeira escorrida
        g.fillStyle = '#8a868c'; g.fillRect(0, 0, 256, 256);
        for (k = 0; k < 420; k++) {
          var v = Math.floor(rr(80, 175));
          g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 4) + ',.3)';
          g.fillRect(rr(0, 256), rr(0, 256), rr(1, 5), rr(1, 4));
        }
        g.fillStyle = 'rgba(28,24,32,.2)';
        for (k = 0; k < 16; k++) {
          g.fillRect(0, k * 16, 256, 1.5);
          for (var b = 0; b < 8; b++) g.fillRect(b * 32 + (k % 2 ? 16 : 0), k * 16, 1.5, 16);
        }
        for (k = 0; k < 9; k++) {
          g.fillStyle = 'rgba(18,14,22,' + rr(0.05, 0.15).toFixed(3) + ')';
          g.fillRect(rr(0, 250), rr(0, 90), rr(3, 13), rr(80, 200));
        }

        if (i < 12) {
          // janela com moldura de pedra
          var wx = 54, wy = 52, ww = 148, wh = 150;
          g.fillStyle = '#a39da2'; g.fillRect(wx - 11, wy - 13, ww + 22, wh + 26);
          g.fillStyle = 'rgba(20,16,24,.45)'; g.fillRect(wx - 11, wy + wh + 9, ww + 22, 5);
          both(function (c, em) {
            c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
            c.fillStyle = em ? '#000' : '#0b0a12'; c.fillRect(wx, wy, ww, wh);
            if (i < 6) burn(c, 128, wy + wh - 4, power[i], 1);
            // vigas caidas la dentro
            c.strokeStyle = em ? '#000' : '#08070c'; c.lineWidth = 7;
            c.beginPath();
            c.moveTo(wx + (i * 37) % 90, wy); c.lineTo(wx + 40 + (i * 53) % 100, wy + wh);
            c.stroke();
            // caixilho (alguns arrancados)
            c.fillStyle = em ? '#000' : '#1c1a22';
            if (i % 5 !== 3) c.fillRect(wx, wy + wh * 0.48, ww, 8);
            if (i % 4 !== 2) c.fillRect(wx + ww / 2 - 3, wy + (i % 3 === 0 ? 0 : wh * 0.48), 6, wh);
            c.fillRect(wx, wy, 6, wh); c.fillRect(wx + ww - 6, wy, 6, wh);
            c.restore();
          });
          // cacos de vidro presos na moldura
          if (i > 2 && i < 10) {
            for (k = 0; k < 6; k++) {
              var gx = pick([wx + 6, wx + ww - 6]), dir = gx < 128 ? 1 : -1, gy = rr(wy + 8, wy + wh - 24);
              g.fillStyle = 'rgba(120,130,164,' + rr(0.16, 0.38).toFixed(2) + ')';
              g.beginPath(); g.moveTo(gx, gy);
              g.lineTo(gx + dir * rr(14, 48), gy + rr(4, 22)); g.lineTo(gx, gy + rr(20, 44));
              g.closePath(); g.fill();
            }
          }
          // janelas tapadas por entulho e tabuas queimadas
          if (i >= 10) {
            for (k = 0; k < 5; k++) {
              g.save(); g.translate(128, wy + 16 + k * 29); g.rotate(rr(-0.14, 0.14));
              g.fillStyle = pick(['#43342a', '#372b25', '#4d3b2d']);
              g.fillRect(-84, -10, 168, rr(15, 22));
              g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-84, 6, 168, 3);
              g.restore();
            }
          }
          // fuligem subindo da janela e escorrido embaixo
          var soot = i < 6 ? 1 : i < 10 ? 0.65 : 0.35;
          for (k = 0; k < 13; k++) {
            puff(g, '9,7,11', 128 + rr(-66, 66), wy - rr(-10, 54), rr(20, 48), rr(26, 56), rr(0.16, 0.42) * soot);
          }
          for (k = 0; k < 7; k++) {
            g.fillStyle = 'rgba(10,8,12,' + (rr(0.12, 0.34) * soot).toFixed(3) + ')';
            g.fillRect(rr(wx, wx + ww), wy + wh + 14, rr(2, 7), rr(14, 40));
          }
        } else if (i < 14) {
          // terreo: loja arrombada, porta de ferro retorcida
          both(function (c, em) {
            c.save(); c.beginPath(); c.rect(16, 64, 224, 192); c.clip();
            c.fillStyle = em ? '#000' : '#09080f'; c.fillRect(16, 64, 224, 192);
            if (i === 12) burn(c, 92, 250, 0.72, 1.15);
            c.fillStyle = em ? '#000' : '#24212a';
            c.fillRect(122, 64, 10, 192); c.fillRect(16, 64, 224, 10);
            c.restore();
          });
          for (k = 0; k < 8; k++) {
            g.fillStyle = k % 2 ? '#3a363e' : '#2b282f';
            g.save(); g.translate(188, 78 + k * 10); g.rotate(rr(-0.05, 0.05));
            g.fillRect(-52, -5, 104, 9); g.restore();
          }
          g.fillStyle = '#6d686f'; g.fillRect(0, 44, 256, 15);
          for (k = 0; k < 11; k++) puff(g, '9,7,11', rr(20, 236), rr(16, 70), rr(24, 56), rr(18, 40), rr(0.2, 0.42));
        } else if (i === 14) {
          // parede cega lascada
          for (k = 0; k < 6; k++) {
            var sx = rr(40, 216), sy = rr(40, 216);
            g.fillStyle = pick(['#6b5148', '#5c4740', '#625c62']);
            g.beginPath();
            for (var q = 0; q < 8; q++) {
              var qa = q / 8 * TAU, qr = rr(14, 38);
              g.lineTo(sx + Math.cos(qa) * qr, sy + Math.sin(qa) * qr);
            }
            g.closePath(); g.fill();
          }
          for (k = 0; k < 7; k++) puff(g, '9,7,11', rr(0, 256), rr(0, 256), rr(30, 70), rr(30, 80), rr(0.1, 0.3));
        } else {
          // rombo de impacto com tijolo exposto e vergalhao
          var ring = [];
          for (k = 0; k < 13; k++) ring.push([k / 13 * TAU, rr(62, 100)]);
          var hole = function (c, s, fill) {
            c.fillStyle = fill; c.beginPath();
            ring.forEach(function (p) { c.lineTo(128 + Math.cos(p[0]) * p[1] * s, 130 + Math.sin(p[0]) * p[1] * s); });
            c.closePath();
          };
          hole(g, 1.17, '#6a4a3e'); g.fill();
          both(function (c, em) {
            c.save(); hole(c, 1, em ? '#000' : '#08070d'); c.fill(); c.clip();
            burn(c, 128, 224, 0.5, 1);
            c.restore();
          });
          g.strokeStyle = '#3a261c'; g.lineWidth = 3;
          for (k = 0; k < 7; k++) {
            var rx0 = 60 + k * 22;
            g.beginPath(); g.moveTo(rx0, 48); g.quadraticCurveTo(rx0 + rr(-10, 10), 76, rx0 + rr(-18, 18), rr(84, 116)); g.stroke();
          }
        }
        // trincas da parede
        g.strokeStyle = 'rgba(14,11,17,.7)';
        for (k = 0; k < 3; k++) {
          var tx = rr(0, 256), ty = pick([rr(0, 40), rr(212, 256)]);
          g.lineWidth = rr(1, 2.4); g.beginPath(); g.moveTo(tx, ty);
          for (var s2 = 0; s2 < 6; s2++) { tx += rr(-20, 20); ty += rr(-14, 14); g.lineTo(tx, ty); }
          g.stroke();
        }
        g.restore(); e.restore();
      }
      return { color: toTex(C), glow: toTex(E) };
    })();

    // ---------- fachada distante (silhuetas) ----------
    var farTex = (function () {
      var c = cv(256, 256), g = c.getContext('2d');
      g.fillStyle = '#1b1729'; g.fillRect(0, 0, 256, 256);
      for (var y = 0; y < 16; y++) for (var x = 0; x < 16; x++) {
        var q = R();
        g.fillStyle = q < 0.055 ? '#d87630' : q < 0.12 ? '#7c3d22' : q < 0.5 ? '#120f1c' : '#211c33';
        g.fillRect(x * 16 + 4, y * 16 + 3, 8, 10);
      }
      for (var i = 0; i < 16; i++) puffWrap(g, 256, 256, true, '10,8,16', rr(0, 256), rr(0, 256), rr(18, 52), rr(24, 64), rr(0.3, 0.7));
      return toTex(c, true);
    })();

    // ---------- chama desenhada: 8 quadros em ciclo ----------
    var flameTex = (function () {
      var c = cv(512, 512), g = c.getContext('2d');
      var BX = [-27, -13, 1, 15, 28], HH = [104, 162, 212, 146, 96], RW = [14, 18, 21, 17, 13];
      var LAY = [['150,30,6', 0.42, 1], ['232,84,14', 0.5, 0.8], ['255,158,46', 0.52, 0.55], ['255,214,120', 0.42, 0.3]];
      for (var f = 0; f < 8; f++) {
        var ox = (f % 4) * 128, oy = f < 4 ? 0 : 256, ph = f / 8 * TAU;
        g.save(); g.beginPath(); g.rect(ox, oy, 128, 256); g.clip();
        LAY.forEach(function (L) {
          for (var i = 0; i < 5; i++) {
            var H = HH[i] * (0.86 + 0.14 * Math.sin(ph + i * 1.7));
            for (var k = 0; k <= 22; k++) {
              var t = k / 22;
              var r = RW[i] * Math.sqrt(L[2]) * Math.pow(1 - t, 0.72) * (1 + 0.22 * Math.sin(t * 9 - ph + i)) + 1;
              var x = ox + 64 + BX[i] * (1 - t * 0.35) + Math.sin(t * 5.2 - ph + i * 2.1) * (2 + 14 * t);
              x = clamp(x, ox + r + 2, ox + 126 - r);
              puff(g, L[0], x, oy + 246 - RW[i] - t * H * L[2], r, r * 1.35, L[1] * (1 - t * 0.45), 0.3);
            }
          }
        });
        // linguas soltas subindo
        for (var s = 0; s < 4; s++) {
          var u = (f / 8 + s / 4) % 1;
          puff(g, '240,104,24', ox + 64 + Math.sin(s * 2.4 + u * 4) * 26, oy + 96 - u * 76, 5 * (1 - u) + 1, 11 * (1 - u) + 1, 0.7 * (1 - u), 0.3);
        }
        g.restore();
      }
      return toTex(c);
    })();

    // ---------- fumaca com volume: 4 tufos diferentes ----------
    var smokeTex = (function () {
      var c = cv(256, 256), g = c.getContext('2d');
      for (var n = 0; n < 4; n++) {
        var ox = (n % 2) * 128 + 64, oy = Math.floor(n / 2) * 128 + 64, i, a, d;
        for (i = 0; i < 24; i++) {
          a = rr(0, TAU); d = Math.sqrt(R()) * 34;
          puff(g, '176,172,182', ox + Math.cos(a) * d, oy + Math.sin(a) * d, rr(12, 26), rr(12, 26), 0.36);
        }
        for (i = 0; i < 12; i++) {
          a = rr(0, TAU); d = Math.sqrt(R()) * 30;
          puff(g, '92,88,102', ox + 7 + Math.cos(a) * d, oy + 9 + Math.sin(a) * d, rr(8, 18), rr(8, 18), 0.3);
        }
        for (i = 0; i < 12; i++) {
          a = rr(0, TAU); d = Math.sqrt(R()) * 28;
          puff(g, '250,246,250', ox - 7 + Math.cos(a) * d, oy - 9 + Math.sin(a) * d, rr(6, 15), rr(6, 15), 0.26);
        }
      }
      return toTex(c);
    })();

    // ============================================================
    // CEU: cupula pintada + duas camadas de nuvem
    // ============================================================
    var SKW = 1024, SKH = 512;
    // mais resolucao perto do horizonte, que e o que a luta ve
    function skyY(el) { return SKH * (1 - Math.pow((el + 3) / 93, 0.6)); }
    function cloudBank(g, x, y, w, h, tone, warm, a) {
      var i, px, py, r;
      for (i = 0; i < 20; i++) {
        px = x + (R() + R() - 1) * w; py = y + rr(-0.5, 0.5) * h; r = h * rr(0.34, 0.82);
        puffWrap(g, SKW, SKH, false, tone, px, py, r * 1.5, r, 0.42 * a, 0.12);
      }
      for (i = 0; i < 9; i++) { // barriga acesa pelo incendio
        px = x + (R() + R() - 1) * w * 0.85; r = h * rr(0.18, 0.4);
        puffWrap(g, SKW, SKH, false, '160,72,46', px, y + h * rr(0.24, 0.55), r * 2, r * 0.7, 0.24 * warm * a);
      }
      for (i = 0; i < 10; i++) { // topo frio
        px = x + (R() + R() - 1) * w * 0.8; r = h * rr(0.16, 0.38);
        puffWrap(g, SKW, SKH, false, '100,92,154', px, y - h * rr(0.12, 0.5), r * 1.6, r * 0.8, 0.17 * a);
      }
    }
    function dome(radius, canvas, order, see) {
      var seg = 44, rows = 16, p = [], u = [], ix = [];
      for (var j = 0; j <= rows; j++) {
        var q = j / rows, el = (-3 + 93 * Math.pow(q, 1 / 0.6)) * PI / 180;
        for (var i = 0; i <= seg; i++) {
          var a = i / seg * TAU;
          p.push(Math.cos(a) * Math.cos(el) * radius, Math.sin(el) * radius, Math.sin(a) * Math.cos(el) * radius);
          u.push(i / seg, q);
          if (i < seg && j < rows) {
            var n = j * (seg + 1) + i;
            ix.push(n, n + 1, n + seg + 2, n, n + seg + 2, n + seg + 1);
          }
        }
      }
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      geo.setIndex(ix);
      var t = toTex(canvas); t.wrapS = T.RepeatWrapping;
      var m = new T.Mesh(geo, new T.MeshBasicMaterial({
        map: t, fog: false, side: T.DoubleSide, depthWrite: false, transparent: !!see
      }));
      m.renderOrder = order;
      m.frustumCulled = false;
      root.add(m);
      return m;
    }

    var skyC = cv(SKW, SKH);
    (function (g) {
      var l = g.createLinearGradient(0, 0, 0, SKH);
      [[90, '#06061a'], [50, '#0d0c29'], [28, '#1d183a'], [16, '#362546'], [8.5, '#613343'],
       [3.5, '#964a32'], [0.5, '#b2572c'], [-3, '#3a2230']].forEach(function (s) {
        l.addColorStop(clamp(skyY(s[0]) / SKH, 0, 1), s[1]);
      });
      g.fillStyle = l; g.fillRect(0, 0, SKW, SKH);
      var i;
      for (i = 0; i < 30; i++) { // focos de incendio no horizonte
        puffWrap(g, SKW, SKH, false, pick(['206,98,38', '190,74,34', '216,118,52']),
          rr(0, SKW), skyY(rr(0, 4)), rr(40, 130), rr(14, 36), rr(0.14, 0.32));
      }
      for (i = 0; i < 48; i++) {
        var el = 6 + Math.pow(R(), 1.3) * 66;
        cloudBank(g, rr(0, SKW), skyY(el), rr(60, 150), rr(20, 46) * (el < 14 ? 0.55 : 1),
          pick(['20,17,38', '28,23,50', '37,29,58', '45,33,60']), clamp(1.5 - el / 26, 0.1, 1.2), 0.8);
      }
    })(skyC.getContext('2d'));
    dome(90, skyC, ORD.sky, false);

    function cloudCanvas(n, lo, hi, tones, warm) {
      var c = cv(SKW, SKH), g = c.getContext('2d');
      for (var i = 0; i < n; i++) {
        var el = rr(lo, hi);
        cloudBank(g, rr(0, SKW), skyY(el), rr(60, 160), rr(26, 58), pick(tones), warm * clamp(1.4 - el / 34, 0.1, 1), 1);
      }
      return c;
    }
    var cloudA = dome(87, cloudCanvas(30, 15, 74, ['24,20,44', '33,27,56', '43,34,66'], 1), ORD.cloudA, true);
    var cloudB = dome(83, cloudCanvas(17, 21, 80, ['14,12,29', '20,17,38', '29,24,50'], 0.8), ORD.cloudB, true);

    // ============================================================
    // CONSTRUTOR DE GEOMETRIA FUNDIDA
    // ============================================================
    function Builder() { return { p: [], n: [], u: [], c: [], i: [] }; }
    var solidB = Builder(), solidF = Builder(); // fundo / atras da camera
    var facB = Builder(), facF = Builder();
    var farB = Builder();

    var o3 = new T.Object3D(), v3 = new T.Vector3();
    var M = new T.Matrix4(), PM = new T.Matrix4();
    function place(x, y, z, rx, ry, rz) {
      o3.position.set(x, y, z); o3.rotation.set(rx || 0, ry || 0, rz || 0);
      o3.scale.set(1, 1, 1); o3.updateMatrix();
      M.multiplyMatrices(PM, o3.matrix);
    }
    function setParent(x, y, z, rx, ry, rz) { PM.identity(); place(x, y, z, rx, ry, rz); PM.copy(M); }
    function noParent() { PM.identity(); }
    function tp(x, y, z) { v3.set(x, y, z).applyMatrix4(M); return [v3.x, v3.y, v3.z]; }
    function pp(x, y, z) { v3.set(x, y, z).applyMatrix4(PM); return [v3.x, v3.y, v3.z]; }
    function col(hex, k) {
      var c = new T.Color(hex); k = k === undefined ? 1 : k;
      return [c.r * k, c.g * k, c.b * k];
    }
    function mul(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
    function len3(a, b) {
      var x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2];
      return Math.sqrt(x * x + y * y + z * z);
    }
    function quad(B, a, b, c, d, uv, ca, cb, cc, cd, k) {
      var s = B.p.length / 3;
      var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      var wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
      var nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= l; ny /= l; nz /= l;
      B.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
      for (var i = 0; i < 4; i++) B.n.push(nx, ny, nz);
      if (!uv) {
        k = k || 0.35;
        var ou = R(), ov = R(), du = len3(a, b) * k, dv = len3(a, d) * k;
        uv = [ou, ov, ou + du, ov, ou + du, ov + dv, ou, ov + dv];
      }
      for (i = 0; i < 8; i++) B.u.push(uv[i]);
      cb = cb || ca; cc = cc || ca; cd = cd || ca;
      B.c.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2], cd[0], cd[1], cd[2]);
      B.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
    }
    var BOXF = [[5, 1, 3, 7], [0, 4, 6, 2], [6, 7, 3, 2], [0, 1, 5, 4], [4, 5, 7, 6], [1, 0, 2, 3]];
    // caixa com cantos irregulares: concreto quebrado, nao cubo perfeito
    function box(B, x, y, z, sx, sy, sz, rx, ry, rz, c, jit, k) {
      place(x, y, z, rx, ry, rz);
      jit = jit || 0;
      var pt = [], lo = mul(c, 0.72), i;
      for (i = 0; i < 8; i++) {
        pt.push(tp(
          (i & 1 ? 0.5 : -0.5) * sx * (1 + jit * rr(-1, 1)),
          (i & 2 ? 0.5 : -0.5) * sy * (1 + jit * rr(-1, 1)),
          (i & 4 ? 0.5 : -0.5) * sz * (1 + jit * rr(-1, 1))));
      }
      for (i = 0; i < 6; i++) {
        var f = BOXF[i];
        quad(B, pt[f[0]], pt[f[1]], pt[f[2]], pt[f[3]], null,
          f[0] & 2 ? c : lo, f[1] & 2 ? c : lo, f[2] & 2 ? c : lo, f[3] & 2 ? c : lo, k);
      }
    }
    function cyl(B, x, y, z, r0, r1, h, seg, rx, ry, rz, c, caps) {
      place(x, y, z, rx, ry, rz);
      var bt = [], up = [], lo = mul(c, 0.75), i;
      for (i = 0; i <= seg; i++) {
        var a = i / seg * TAU;
        bt.push(tp(Math.cos(a) * r0, -h / 2, Math.sin(a) * r0));
        up.push(tp(Math.cos(a) * r1, h / 2, Math.sin(a) * r1));
      }
      var c0 = tp(0, -h / 2, 0), c1 = tp(0, h / 2, 0);
      for (i = 0; i < seg; i++) {
        quad(B, bt[i + 1], bt[i], up[i], up[i + 1], null, lo, lo, c, c);
        if (caps) {
          quad(B, c1, up[i + 1], up[i], up[i], null, c);
          quad(B, c0, bt[i], bt[i + 1], bt[i + 1], null, lo);
        }
      }
    }
    function loft(B, rings, colorOf) {
      place(0, 0, 0, 0, 0, 0);
      var w = rings.map(function (r) { return r.map(function (p) { return tp(p[0], p[1], p[2]); }); });
      for (var i = 0; i < w.length - 1; i++) for (var j = 0; j < w[i].length - 1; j++) {
        quad(B, w[i][j], w[i + 1][j], w[i + 1][j + 1], w[i][j + 1], null, colorOf(i, j));
      }
      return w;
    }

    // ---------- registros usados no fim (luz assada, sombras, fogo) ----------
    var fires = [], smokes = [], halos = [], lamps = [], shadows = [], pools = [];
    function fireAt(x, y, z, s, smoke) {
      if (fires.length >= 130) return;
      var dist = Math.sqrt(x * x + (y - 1.5) * (y - 1.5) + (z - 7) * (z - 7));
      var att = 1 - 0.7 * clamp((dist - 14) / 81, 0, 1);
      fires.push({ x: x, y: y, z: z, s: s, p: rr(0, 6), v: rr(10, 14), m: R() < 0.5 ? -1 : 1, a: 0.86 * att });
      lamps.push([x, y + s * 0.4, z, 2.1 + s * 1.8]);
      if (s > 1.2 && halos.length < 42) halos.push({ x: x, y: y + s * 0.55, z: z + 0.12, s: s * 1.7, p: rr(0, 6), a: 0.17 * att });
      if (smoke) smokes.push({ x: x, y: y + s * 0.8, z: z, s: 0.5 + s * 0.4, p: R(), k: 0 });
    }

    var CONC = [0x7b7680, 0x67636d, 0x867d79, 0x5a5762], RUST = [0x6e4026, 0x55301e, 0x7c4b2c];
    function conc(k) { return col(pick(CONC), k === undefined ? rr(0.7, 1.05) : k); }
    function rust() { return col(pick(RUST), rr(0.65, 1.05)); }

    // corredor da luta, entradas e frente da camera sempre livres
    function free(x, z, r) {
      return Math.abs(x) > 17 + r ? true : (z < -4.4 - r || z > 20 + r);
    }

    // ============================================================
    // PREDIOS DESTRUIDOS
    // ============================================================
    var FH = 3.1; // pe-direito real para lutador de 1,80 m
    var TINT = [0x9a9096, 0x94705f, 0x968d7b, 0x77748a, 0x83645a];
    var near = [];

    function rebars(B, x, y, z, n, dir, spread) {
      for (var i = 0; i < n; i++) {
        var l = rr(0.5, 1.4);
        box(B, x + dir * l * 0.45, y + rr(-0.08, 0.12), z + rr(-0.5, 0.5) * spread,
          l, 0.045, 0.045, 0, rr(-0.35, 0.35), rr(-0.6, 0.45), rust(), 0);
      }
    }

    function building(x, z, w, d, nf, ruin, lod, ry, lean, ti, sides) {
      var ahead = z > 8, SB = ahead ? solidF : solidB, FB = ahead ? facF : facB;
      var tint = col(TINT[ti % TINT.length], rr(0.82, 1.05));
      var stone = mul(tint, 1.15);
      var nc = Math.max(2, Math.round(w / 2.3)), nd = Math.max(2, Math.round(d / 2.3));
      var ax = pick([-1, 1]) * rr(0.6, 1), az = rr(-0.4, 0.5), n1 = rr(0, 6);
      function cut(xn, zn) { // altura do predio (em andares) neste ponto da ruina
        var f = clamp(0.5 + ax * xn + az * zn, 0, 1);
        return Math.max(0.6, nf * (1 - ruin * f) + ruin * (0.9 * Math.sin(xn * 9 + n1) + 0.6 * Math.sin(zn * 11 + n1)));
      }
      setParent(x, -Math.abs(lean) * w * 0.45, z, 0, ry, lean);

      var low = nf, i, f, c;
      for (i = 0; i <= 6; i++) {
        low = Math.min(low, cut(i / 6 - 0.5, 0.5), cut(i / 6 - 0.5, -0.5), cut(0.5, i / 6 - 0.5), cut(-0.5, i / 6 - 0.5));
      }
      var mc = Math.floor(low);

      // miolo escuro: ninguem ve atraves dos andares inteiros
      if (mc > 0) box(SB, 0, mc * FH / 2, 0, w * 0.74, mc * FH - 0.1, d * 0.74, 0, 0, 0, [0.03, 0.022, 0.026], 0);

      // fachadas moduladas, cada janela com seu estado
      var faces = [[-w / 2, d / 2, 1, 0, nc, w / nc, 1]];
      if (sides.indexOf('r') >= 0) faces.push([w / 2, d / 2, 0, -1, nd, d / nd, 0]);
      if (sides.indexOf('l') >= 0) faces.push([-w / 2, -d / 2, 0, 1, nd, d / nd, 0]);
      faces.forEach(function (F) {
        for (c = 0; c < F[4]; c++) {
          var x0 = F[0] + F[2] * c * F[5], z0 = F[1] + F[3] * c * F[5];
          var x1 = x0 + F[2] * F[5], z1 = z0 + F[3] * F[5];
          var mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
          var top = cut(mx / w, mz / d);
          var hot = 0.13 + 0.2 * (0.5 + 0.5 * Math.sin(c * 2.3 + n1 * 3));
          for (f = 0; f < Math.ceil(top); f++) {
            if (f > 0 && f + 0.45 > top + rr(-0.3, 0.3)) continue;
            if (f > 0 && lod < 2 && R() < 0.05) continue; // painel arrancado
            var q = R(), tile;
            if (f === 0) tile = q < 0.3 ? 12 : q < 0.78 ? 13 : 14;
            else if (q < hot) tile = Math.floor(R() * 3);
            else if (q < hot + 0.17) tile = 3 + Math.floor(R() * 3);
            else if (q < 0.8) tile = 6 + Math.floor(R() * 4);
            else if (q < 0.9) tile = 10 + Math.floor(R() * 2);
            else tile = q < 0.95 ? 14 : 15;
            var edge = f + 1 > top, tl = edge ? rr(0.35, 1) : 1, tr = edge ? rr(0.35, 1) : 1;
            var u0 = (tile % 4) / 4 + 0.004, u1 = u0 + 0.242;
            var v0 = 1 - (Math.floor(tile / 4) + 1) / 4 + 0.004, vh = 0.242;
            if (R() < 0.5) { var sw = u0; u0 = u1; u1 = sw; }
            var y0 = f * FH, sh = rr(0.82, 1.06) * (f === 0 ? 0.8 : 1);
            var ct = mul(tint, sh), cb = mul(tint, sh * 0.82);
            quad(FB, pp(x0, y0, z0), pp(x1, y0, z1), pp(x1, y0 + FH * tr, z1), pp(x0, y0 + FH * tl, z0),
              [u0, v0, u1, v0, u1, v0 + vh * tr, u0, v0 + vh * tl], cb, cb, ct, ct);
            // peitoril com espessura
            if (lod < 2 && f > 0 && tile < 12 && F[6]) {
              box(SB, mx, y0 + 0.56, mz + 0.1, F[5] * 0.7, 0.11, 0.26, 0, 0, rr(-0.03, 0.03), stone, 0.03);
            }
            // chama saindo da janela
            if (lod < 2 && f > 0 && tile < 3 && R() < (lod === 0 ? 0.5 : 0.3)) {
              var fp = pp(mx - F[3] * 0.16, y0 + 0.72, mz + F[2] * 0.16);
              fireAt(fp[0], fp[1], fp[2], lod === 0 ? rr(1.25, 1.85) : rr(1.6, 2.5), R() < 0.25);
            }
          }
        }
      });

      // lajes: nos andares inteiros viram friso; na ruina, saem quebradas
      for (f = 1; f <= nf; f++) {
        if (lod === 2 && f % 2 && f > mc) continue;
        if (f <= mc) {
          box(SB, 0, f * FH, 0, w + 0.2, 0.26, d + 0.2, 0, 0, 0, stone, 0.004);
          continue;
        }
        var a0 = 9, a1 = -9;
        for (c = 0; c < nc; c++) {
          var xn = (c + 0.5) / nc - 0.5;
          if (cut(xn, 0.4) >= f - 0.15) { a0 = Math.min(a0, xn - 0.5 / nc); a1 = Math.max(a1, xn + 0.5 / nc); }
        }
        if (a1 < a0) break;
        var sw2 = (a1 - a0) * w, over = rr(0.2, 0.9), dr = ax > 0 ? 1 : -1;
        var cxs = (a0 + a1) / 2 * w + dr * over / 2;
        box(SB, cxs, f * FH, rr(-0.04, 0.04) * d, sw2 + over, 0.26, d * rr(0.7, 0.96),
          rr(-0.03, 0.03), 0, -dr * rr(0, 0.07), stone, 0.05);
        if (lod < 2) rebars(SB, cxs + dr * (sw2 + over) / 2, f * FH, 0, lod === 0 ? 6 : 3, dr, d * 0.7);
      }

      // pilares da fachada e colunas nuas no topo da ruina
      if (lod < 2) {
        for (c = 0; c <= nc; c++) {
          var pn = c / nc - 0.5, ph = cut(pn, 0.5) * FH * rr(0.92, 1.02);
          box(SB, pn * w, ph / 2, d / 2 + 0.07, 0.34, ph, 0.3, 0, 0, 0, stone, 0.02);
        }
        for (i = 0; i < 3; i++) {
          var kx = rr(-0.38, 0.38), kz = rr(-0.35, 0.3), kh = (cut(kx, kz) - mc) * FH + rr(0.2, 0.9);
          if (kh > 0.4) {
            box(SB, kx * w, mc * FH + kh / 2, kz * d, 0.4, kh, 0.4, rr(-0.05, 0.05), 0, rr(-0.05, 0.05), stone, 0.05);
            for (var rb = 0; rb < 3; rb++) {
              box(SB, kx * w + rr(-0.13, 0.13), mc * FH + kh + 0.3, kz * d + rr(-0.13, 0.13), 0.04, rr(0.6, 1), 0.04, rr(-0.3, 0.3), 0, rr(-0.3, 0.3), rust(), 0);
            }
          }
        }
        // lajes penduradas na fachada
        for (i = 0; i < (lod === 0 ? 3 : 2); i++) {
          var hf = 1 + Math.floor(R() * Math.max(1, nf - 1)), hx = rr(-0.32, 0.32);
          if (cut(hx, 0.5) < hf) continue;
          var hw = w * rr(0.2, 0.36), ha = rr(0.5, 1.05), hl = rr(1, 1.7);
          box(SB, hx * w, hf * FH - Math.sin(ha) * hl / 2, d / 2 + 0.1 + Math.cos(ha) * hl / 2, hw, 0.22, hl, ha, 0, rr(-0.12, 0.12), conc(), 0.09);
          for (var hr = 0; hr < 4; hr++) {
            box(SB, hx * w + rr(-0.45, 0.45) * hw, hf * FH - Math.sin(ha) * hl - 0.2, d / 2 + 0.12 + Math.cos(ha) * hl, 0.04, rr(0.4, 0.8), 0.04, rr(-0.4, 0.4), 0, rr(-0.3, 0.3), rust(), 0);
          }
        }
      }
      // entulho apoiado no ultimo andar inteiro
      for (i = 0; i < (lod === 2 ? 3 : 7); i++) {
        var es = rr(0.8, 2.4), eh = rr(0.35, 1.1);
        box(SB, rr(-0.4, 0.4) * w, mc * FH + eh * 0.42, rr(-0.4, 0.4) * d, es, eh, es * rr(0.6, 1), rr(-0.22, 0.22), rr(0, 3), rr(-0.22, 0.22), conc(), 0.2);
      }
      // incendio no topo
      if (lod < 2) {
        for (i = 0; i < (lod === 0 ? 2 : 1); i++) {
          var tf = pp(rr(-0.34, 0.34) * w, mc * FH + 0.15, rr(-0.05, 0.36) * d);
          fireAt(tf[0], tf[1], tf[2], rr(2, 3), true);
        }
      } else if (!ahead && R() < 0.75) {
        var tg = pp(0, mc * FH + 0.2, d * 0.3);
        fireAt(tg[0], tg[1], tg[2], rr(3, 4.4), true);
      }
      noParent();
      shadows.push([x, z, w * 1.55, d * 1.6, ry, 0.85]);
      var info = { x: x, z: z, w: w, d: d, ry: ry, lean: lean, mc: mc };
      if (!ahead && lod < 2 && Math.abs(ry) < 0.5) near.push(info);
      return info;
    }

    // caixa d'agua de telhado, assinatura de Nova York
    function waterTank(B, x, y, z, s, tilt) {
      setParent(x, y, z, 0, rr(0, 1.5), tilt);
      var wood = col(0x5b4334, 0.85), st = col(0x2f2d36);
      for (var i = 0; i < 4; i++) {
        box(B, (i & 1 ? 0.62 : -0.62) * s, 0.75 * s, (i & 2 ? 0.62 : -0.62) * s, 0.11 * s, 1.5 * s, 0.11 * s, 0, 0, 0, st, 0);
      }
      box(B, 0, 1.5 * s, 0, 1.7 * s, 0.1 * s, 1.7 * s, 0, 0, 0, st, 0);
      cyl(B, 0, 2.45 * s, 0, 0.92 * s, 0.86 * s, 1.8 * s, 12, 0, 0, 0, wood, false);
      cyl(B, 0, 2.05 * s, 0, 0.94 * s, 0.94 * s, 0.07 * s, 12, 0, 0, 0, st, false);
      cyl(B, 0, 2.85 * s, 0, 0.91 * s, 0.91 * s, 0.07 * s, 12, 0, 0, 0, st, false);
      cyl(B, 0, 3.68 * s, 0, 1.02 * s, 0.04 * s, 0.66 * s, 12, 0, 0, 0, mul(wood, 0.7), false);
      noParent();
    }

    // escada de incendio de ferro na fachada
    function fireEscape(b, xn) {
      setParent(b.x, 0, b.z, 0, b.ry, b.lean);
      var iron = col(0x3a2a26), top = Math.min(b.mc, 4), zf = b.d / 2;
      for (var f = 1; f <= top; f++) {
        var y = f * FH + 0.18, x = xn * b.w, bent = f === top ? 0.13 : 0, i;
        box(solidB, x, y, zf + 0.62, 2.5, 0.06, 0.95, bent, 0, bent * 0.7, iron, 0);
        box(solidB, x, y + 0.95, zf + 1.06, 2.5, 0.05, 0.05, 0, 0, bent * 0.7, iron, 0);
        box(solidB, x, y + 0.5, zf + 1.06, 2.5, 0.035, 0.035, 0, 0, bent * 0.7, iron, 0);
        for (i = 0; i < 6; i++) box(solidB, x - 1.22 + i * 0.488, y + 0.48, zf + 1.06, 0.035, 0.95, 0.035, 0, 0, 0, iron, 0);
        if (f > 1) {
          var dir = f % 2 ? 1 : -1;
          box(solidB, x, y - FH / 2, zf + 0.5, 3.55, 0.07, 0.42, 0, 0, dir * 1.05, iron, 0);
          box(solidB, x, y - FH / 2 + 0.62, zf + 0.73, 3.55, 0.04, 0.04, 0, 0, dir * 1.05, iron, 0);
        }
      }
      noParent();
    }

    // ---------- carros destruidos (tamanho real: 4,5 m) ----------
    function car(x, z, ry, o) {
      var B = z > 8 ? solidF : solidB, cr = o.crush || 0.045;
      if (o.flip) setParent(x, 1.36, z, PI, ry, 0.03);
      else setParent(x, 0, z, 0, ry, o.tilt || 0);
      var body = col(o.c), sootC = mul(body, 0.35), glass = [0.018, 0.02, 0.032], blk = [0.014, 0.013, 0.017];
      function j(a) { return rr(-a, a); }
      var ST = [[-2.25, 0.42, 0.8, 0.8], [-2.08, 0.3, 0.95, 0.89], [-1.3, 0.26, 0.98, 0.91], [0, 0.25, 0.93, 0.92],
                [1.0, 0.26, 0.92, 0.91], [1.85, 0.3, 0.8, 0.88], [2.24, 0.4, 0.66, 0.78]];
      var rings = ST.map(function (s) {
        var ym = (s[1] + s[2]) * 0.55;
        return [[-0.95, s[1]], [-1, ym], [-0.9, s[2]], [0.9, s[2]], [1, ym], [0.95, s[1]]].map(function (q) {
          return [s[0] + j(cr), q[1] + j(cr * 0.8), q[0] * s[3] + j(cr)];
        });
      });
      var w = loft(B, rings, function (i, k) {
        var q = R();
        if (k === 2) return q < 0.4 ? sootC : mul(body, rr(0.6, 0.95));
        return k === 0 || k === 4 ? mul(body, 0.42) : q < 0.22 ? rust() : mul(body, rr(0.55, 0.9));
      });
      [w[0], w[6]].forEach(function (e) {
        quad(B, e[0], e[1], e[4], e[5], null, blk);
        quad(B, e[1], e[2], e[3], e[4], null, mul(body, 0.6));
      });
      // cabine: vidro escuro, teto amassado e colunas
      var rf = 1.44 - (o.roof || 0), CB = [[-1.78, 0.95, 0.8, 0.78], [-1.12, rf - 0.03, 0.84, 0.66], [0.3, rf, 0.84, 0.67], [1.06, 0.92, 0.8, 0.78]];
      loft(B, CB.map(function (s) {
        return [[-s[2], 0.88], [-s[3], s[1]], [s[3], s[1]], [s[2], 0.88]].map(function (q) {
          return [s[0] + j(cr * 0.7), q[1] + j(cr * 0.7), q[0] + j(cr * 0.5)];
        });
      }), function (i, k) { return k === 1 && i === 1 ? (R() < 0.5 ? sootC : mul(body, 0.75)) : glass; });
      [-1, 1].forEach(function (s) {
        [-1.12, -0.4, 0.32].forEach(function (px) {
          box(B, px, 0.88 + (rf - 0.88) / 2, s * 0.765, 0.085, rf - 0.86, 0.05, -s * 0.28, 0, 0, mul(body, 0.5), 0.05);
        });
        box(B, 2.2, 0.58, s * 0.56, 0.1, 0.14, 0.3, 0, 0, 0, [0.07, 0.07, 0.085], 0.1); // farol estourado
        box(B, -2.22, 0.68, s * 0.6, 0.08, 0.13, 0.26, 0, 0, 0, [0.1, 0.012, 0.012], 0.1);
      });
      box(B, 2.32, 0.42, 0, 0.14, 0.17, 1.6, 0, rr(-0.12, 0.12), rr(-0.1, 0.1), col(0x3a3840), 0.06);
      box(B, -2.32, 0.44, 0.08, 0.13, 0.16, 1.6, rr(-0.08, 0.08), rr(-0.08, 0.08), 0, col(0x34323a), 0.06);
      if (o.hood) box(B, 1.28, 1.2, 0, 1.05, 0.05, 1.5, 0, 0, 0.75, mul(body, 0.55), 0.06);
      if (o.taxi) box(B, -0.35, rf + 0.08, 0, 0.26, 0.15, 0.62, 0, 0.1, 0.08, col(0x8c8272, 0.7), 0.08);
      // caixas de roda, pneus e aros
      [-1.38, 1.4].forEach(function (ax2, k) {
        cyl(B, ax2, 0.36, 0, 0.4, 0.4, 1.86, 12, PI / 2, 0, 0, blk, true);
        [-1, 1].forEach(function (s) {
          if (o.lost && k === 1 && s === 1) return; // roda arrancada
          cyl(B, ax2, 0.33, s * 0.86, 0.33, 0.33, 0.23, 12, PI / 2, 0, 0, [0.02, 0.019, 0.022], true);
          cyl(B, ax2, 0.33, s * 0.88, 0.19, 0.19, 0.24, 8, PI / 2, 0, 0, col(0x5a4a42, 0.8), true);
        });
      });
      noParent();
      shadows.push([x, z, 5.5, 2.9, ry, 0.9]);
      if (o.burn) {
        var fx = Math.cos(ry), fz = -Math.sin(ry);
        fireAt(x + fx * 1.3, 0.72, z + fz * 1.3, 1.5, true);
        fireAt(x - fx * 0.4, 0.95, z - fz * 0.4, 1.25, false);
        pools.push([x, z, 7, 5, ry, 0.34]);
      }
    }

    // ---------- escombros ----------
    function slab(B, x, z, s) {
      var a = s * rr(0.8, 1.3), b = s * rr(0.6, 1), th = rr(0.18, 0.32);
      var rx = rr(-0.34, 0.34), rz = rr(-0.34, 0.34), yw = rr(0, 3);
      // a borda baixa encosta (e afunda um pouco) no chao
      var y = (Math.abs(Math.sin(rx)) * b + Math.abs(Math.sin(rz)) * a) * 0.42 + th * 0.35;
      box(B, x, y, z, a, th, b, rx, yw, rz, conc(), 0.13);
      if (R() < 0.45) {
        setParent(x, y, z, rx, yw, rz);
        rebars(B, a / 2, 0, 0, 3, 1, b * 0.8);
        noParent();
      }
      shadows.push([x, z, a * 1.7, b * 1.9, 0, 0.62]);
    }
    function beam(B, x, z, l, ry, rz) {
      setParent(x, Math.sin(Math.abs(rz)) * l / 2 + 0.16, z, 0, ry, rz);
      var c = rust();
      box(B, 0, 0.15, 0, l, 0.045, 0.28, 0, 0, 0, c, 0.01);
      box(B, 0, 0, 0, l, 0.28, 0.045, 0, 0, 0, mul(c, 0.75), 0.01);
      box(B, 0, -0.15, 0, l, 0.045, 0.28, 0, 0, 0, c, 0.01);
      noParent();
      shadows.push([x, z, l * 1.1, 0.9, ry, 0.5]);
    }

    // ---------- postes tortos ----------
    function lampPost(x, z, rx, rz, dir) {
      var c = col(0x3a3a46), h = rr(6, 7);
      setParent(x, 0, z, rx, 0, rz);
      cyl(solidB, 0, 0.32, 0, 0.21, 0.15, 0.64, 8, 0, 0, 0, c, true);
      cyl(solidB, 0, h / 2, 0, 0.1, 0.065, h, 7, 0, 0, 0, c, true);
      var dp = rr(-0.75, 0.15); // braco quebrado
      box(solidB, dir * Math.cos(dp) * 0.8, h - 0.08 + Math.sin(dp) * 0.8, 0, 1.65, 0.07, 0.07, 0, 0, dir * dp, c, 0);
      box(solidB, dir * Math.cos(dp) * 1.75, h - 0.12 + Math.sin(dp) * 1.75, 0, 0.62, 0.12, 0.26, 0, 0, dir * dp, mul(c, 0.7), 0.06);
      noParent();
      shadows.push([x, z, 1.2, 1.2, 0, 0.7]);
    }
    function trafficPost(x, z, rx, rz, dir) {
      var c = col(0x35343d);
      setParent(x, 0, z, rx, 0, rz);
      cyl(solidB, 0, 2.6, 0, 0.12, 0.085, 5.2, 8, 0, 0, 0, c, true);
      box(solidB, dir * 1.45, 4.72, 0, 3, 0.09, 0.09, 0, 0, -dir * 0.13, c, 0);
      [1.5, 2.75].forEach(function (d, i) {
        var y = 4.2 - d * 0.1;
        box(solidB, dir * d, y, 0.02, 0.36, 0.98, 0.3, 0, i ? 0.5 : 0.1, dir * (i ? 0.3 : 0.05), col(0x4b412a, 0.6), 0.03);
        [[0.3, 0.09, 0.008, 0.006], [0, 0.07, 0.045, 0.006], [-0.3, 0.008, 0.045, 0.02]].forEach(function (L) {
          cyl(solidB, dir * d, y + L[0], 0.19, 0.11, 0.11, 0.05, 8, PI / 2, 0, 0, [L[1], L[2], L[3]], true);
        });
      });
      noParent();
      shadows.push([x, z, 1.3, 1.3, 0, 0.7]);
    }
    function hydrant(x, z) {
      var c = col(0x6b2a20, 0.8);
      setParent(x, 0.14, z, 0, 0.4, rr(-0.12, 0.12));
      cyl(solidB, 0, 0.3, 0, 0.14, 0.12, 0.6, 8, 0, 0, 0, c, true);
      cyl(solidB, 0, 0.67, 0, 0.15, 0.05, 0.15, 8, 0, 0, 0, c, true);
      cyl(solidB, 0, 0.42, 0, 0.065, 0.065, 0.44, 7, PI / 2, 0, 0, mul(c, 0.8), true);
      noParent();
    }

    // ============================================================
    // MONTAGEM DA CIDADE
    // ============================================================
    // carros primeiro: garantem seu fogo dentro do limite
    car(-7.3, -5.85, 0.11, { c: 0x6a4028, crush: 0.06, hood: true, lost: true }); // o carro da referencia, fora do corredor
    car(8.7, -5.8, PI - 0.1, { c: 0x3c3d49, crush: 0.07, burn: true, roof: 0.14 });
    car(14.9, -5.75, 0.07, { c: 0x8a6c2c, crush: 0.05, taxi: true });
    car(-14.8, -5.8, 0.1, { c: 0x4d3b3a, crush: 0.06, flip: true });
    car(3.3, -12.2, 1.05, { c: 0x876a2e, crush: 0.06, taxi: true, hood: true });
    car(-3.9, -16.5, 1.95, { c: 0x675f49, crush: 0.07, burn: true });
    car(4.6, -23, 1.4, { c: 0x3c3d49, crush: 0.07 });
    car(-5.2, -29, 1.2, { c: 0x6a4028, crush: 0.08, burn: true });
    car(20.8, -1.2, 1.25, { c: 0x675f49, crush: 0.08, roof: 0.2 });
    car(-21.2, 0.8, 1.8, { c: 0x3c3d49, crush: 0.07, burn: true });
    car(26, 3.4, 0.5, { c: 0x4d3b3a, crush: 0.06, burn: true });
    car(-27, -3.6, 0.2, { c: 0x8a6c2c, crush: 0.07, taxi: true });
    car(9.5, 23.2, 0.4, { c: 0x4d3b3a, crush: 0.07 });
    car(-11, 23.6, 2.7, { c: 0x6a4028, crush: 0.07, burn: true });

    // focos no chao: brasa, fogo e clarao no asfalto
    [[-11.6, -6.3, 1.25], [12, -6.7, 1.1], [-18.6, -6.2, 1.35], [18.2, -6.4, 1.3], [-6.2, -10.8, 1.2],
     [6.2, -15.6, 1.4], [-2.2, -24, 1.5], [7.2, -27.5, 1.7], [23.6, -2.2, 1.4], [-24, -5, 1.4]].forEach(function (f, i) {
      fireAt(f[0], 0.02, f[1], f[2], i % 2 === 0);
      fireAt(f[0] + 0.45, 0.02, f[1] - 0.2, f[2] * 0.66, false);
      pools.push([f[0], f[1], f[2] * 4.6, f[2] * 3.4, 0, 0.4]);
      for (var k = 0; k < 4; k++) {
        box(solidB, f[0] + rr(-0.6, 0.6), 0.09, f[1] + rr(-0.4, 0.4), rr(0.4, 1.2), 0.15, 0.17, 0, rr(0, 3), rr(-0.1, 0.1), [0.03, 0.02, 0.018], 0.15);
      }
    });

    // [x, frente z, largura, prof., andares, ruina, lod, inclinacao, tom]
    var info = [
      [-11, -8.4, 9, 9, 6, 0.36, 0, 0.018, 1], [11.2, -8.6, 9.2, 9, 3, 0.72, 0, -0.014, 0],
      [-21, -8.4, 9, 9, 2, 0.75, 0, 0, 2], [21.3, -8.5, 9.4, 9.4, 7, 0.4, 0, -0.026, 4],
      [-31, -8.6, 9.4, 9, 5, 0.3, 1, 0.01, 3], [31.5, -8.5, 9, 9, 4, 0.5, 1, 0, 2],
      [-12, -20.5, 9, 8, 4, 0.6, 1, 0.026, 2], [12.8, -20.8, 9.5, 8.4, 8, 0.32, 1, -0.034, 1],
      [-22.6, -20.4, 9.5, 8.4, 9, 0.35, 1, -0.012, 3], [23.6, -20.6, 9, 8, 5, 0.52, 1, 0.02, 0],
      [-33.6, -20.5, 10, 8.4, 7, 0.3, 2, 0, 1], [34.6, -20.5, 10, 8.4, 6, 0.42, 2, 0, 3],
      [-14.8, -32.5, 9.5, 8, 8, 0.42, 1, 0.038, 0], [15.6, -32.6, 9, 8, 5, 0.6, 1, -0.02, 4],
      [-26, -32.4, 10, 8, 6, 0.5, 2, 0.02, 1], [27, -32.6, 10, 8, 10, 0.3, 2, -0.02, 2],
      [-38, -32.5, 10.5, 8, 9, 0.35, 2, 0, 3], [39, -32.5, 10.5, 8, 7, 0.4, 2, 0.02, 0],
      [-19, -44, 9.5, 8, 5, 0.55, 2, -0.03, 3], [19.6, -44.2, 9.5, 8, 9, 0.38, 2, 0.03, 1],
      [-31.5, -44, 10, 8, 11, 0.35, 2, 0.01, 0], [32.5, -44, 10, 8, 6, 0.5, 2, 0, 4]
    ].map(function (b) {
      return building(b[0], b[1] - b[3] / 2, b[2], b[3], b[4], b[5], b[6], rr(-0.035, 0.035), b[7], b[8], b[0] < 0 ? 'r' : 'l');
    });
    // laterais da rua e o lado de tras da camera (so para camera virada)
    building(-43, 0, 12, 9, 7, 0.4, 2, PI / 2, 0.01, 1, 'rl');
    building(43, 0, 12, 9, 6, 0.45, 2, -PI / 2, 0, 3, 'rl');
    building(-28, 13.5, 10, 9, 5, 0.5, 2, PI / 2, 0, 2, 'rl');
    building(28, 13.5, 10, 9, 6, 0.45, 2, -PI / 2, 0, 0, 'rl');
    [[-27, 31, 6], [-14, 32, 4], [0, 35, 7], [14, 32, 5], [27, 31, 8]].forEach(function (b, i) {
      building(b[0], b[1], 10, 9, b[2], 0.45, 2, PI, rr(-0.02, 0.02), i, 'rl');
    });

    fireEscape(info[0], 0.12);
    fireEscape(info[3], -0.2);
    fireEscape(info[8], 0.1);
    [[4, 0.2, 1], [7, -0.22, 1.05], [8, 0.24, 1.1], [15, -0.2, 1.2], [16, 0.1, 1.2]].forEach(function (k) {
      var b = info[k[0]];
      waterTank(solidB, b.x + k[1] * b.w, b.mc * FH + 0.12, b.z - 0.6, k[2], rr(-0.13, 0.13));
    });

    // calcada quebrada na frente dos predios
    [-1, 1].forEach(function (s) {
      for (var i = 0; i < 9; i++) {
        box(solidB, s * (7.7 + i * 3), 0.06, -7.52, 2.93, 0.2, 1.75, rr(-0.03, 0.03), rr(-0.02, 0.02), rr(-0.035, 0.035), conc(rr(0.6, 0.8)), 0.02);
      }
      for (i = 0; i < 8; i++) {
        box(solidB, s * (6.4 + i * 0.5), 0.05, -10.5 - i * 4.4, 1.7, 0.2, 4.2, rr(-0.02, 0.02), rr(-0.05, 0.05), rr(-0.04, 0.04), conc(rr(0.55, 0.75)), 0.03);
      }
    });

    lampPost(-5.9, -7.1, -0.12, 0.17, 1);
    trafficPost(6.2, -7.2, -0.09, -0.08, -1);
    lampPost(16.8, -7, -0.2, -0.24, -1);
    lampPost(-17.2, -7.1, -0.16, 0.3, 1);
    lampPost(-7, -19.4, -0.1, -0.22, 1);
    lampPost(7.6, -19.2, 0.12, 0.26, -1);
    lampPost(-8.4, -31, 0.08, 0.3, 1);
    lampPost(9, -31.4, -0.1, -0.16, -1);
    lampPost(26.4, -7, -0.2, 0.2, -1);
    lampPost(-26.6, -7, -0.1, -0.28, 1);
    hydrant(10.2, -7.1);
    hydrant(-9.4, -7);

    // posicao de escombro, sempre fora do corredor
    function spot(r) {
      for (var n = 0; n < 14; n++) {
        var q = R(), x, z;
        if (q < 0.52) {
          var b = pick(near);
          x = b.x + rr(-0.5, 0.5) * (b.w + 2.4); z = b.z + b.d / 2 + rr(-0.2, 1.9);
        } else if (q < 0.7) {
          x = rr(-24, 24); z = rr(-7.2, -4.6);
          if (Math.abs(x) < 4.6 && R() < 0.65) continue;
        } else if (q < 0.86) {
          x = pick([-1, 1]) * rr(17.4, 36); z = rr(-7, 15);
        } else if (q < 0.95) {
          z = rr(-42, -9); x = pick([-1, 1]) * rr(1.5, 7 + Math.abs(z) * 0.1);
        } else { x = rr(-24, 24); z = rr(21, 26); }
        if (free(x, z, r)) return [x, z];
      }
      return [pick([-1, 1]) * rr(7, 20), -5.2 - r];
    }
    var i, sp;
    for (i = 0; i < 62; i++) {
      var ss = rr(0.7, 2);
      sp = spot(ss * 0.9);
      slab(sp[1] > 8 ? solidF : solidB, sp[0], sp[1], ss);
    }
    [[-9.6, -7.6, 4.2, 0.25, 0.32], [12.6, -7.8, 4.8, -0.2, -0.36], [6.8, -9.4, 3.6, 0.9, 0.24], [-6.6, -13, 4, 1.2, -0.3],
     [-19.8, -7.4, 4.4, 0.1, 0.4], [18.8, -7.7, 4, 0.3, 0.28], [24.5, -5.6, 3.8, -0.3, -0.22], [-24.6, -7, 4.4, 0.2, -0.3],
     [5.4, -18.6, 4.2, 0.5, 0.2], [-7.2, -22.6, 4.6, -0.7, 0.28], [22.6, 5.5, 4.4, 1.2, 0.2], [-23.4, 6, 4.2, 1.6, -0.24]
    ].forEach(function (b) { beam(solidB, b[0], b[1], b[2], b[3], b[4]); });
    // montes de entulho na base dos predios da frente
    near.forEach(function (b) {
      for (var k = 0; k < 9; k++) {
        var s = rr(0.6, 1.7), h = s * rr(0.4, 0.8);
        var x = b.x + rr(-0.52, 0.52) * b.w, z = b.z + b.d / 2 + rr(0.1, 1);
        if (free(x, z, s)) box(solidB, x, h * 0.36, z, s, h, s * rr(0.6, 1), rr(-0.3, 0.3), rr(0, 3), rr(-0.3, 0.3), conc(), 0.24);
      }
    });

    // ============================================================
    // HORIZONTE EM CAMADAS (a nevoa roxa apaga cada anel)
    // ============================================================
    function skylineBlock(x, z, w, h, tone) {
      var c = [tone, tone * 0.95, tone], yaw = rr(0, 3), y = h, n = 1 + Math.floor(R() * 3);
      box(farB, x, h / 2, z, w, h, w * rr(0.7, 1), 0, yaw, rr(-0.03, 0.03), c, 0.03, 1 / 26);
      for (var i = 0; i < n; i++) { // coroa quebrada
        var pw = w * rr(0.25, 0.6), ph = rr(1.5, 6);
        box(farB, x + rr(-0.22, 0.22) * w, y + ph * 0.4, z, pw, ph, pw, rr(-0.06, 0.06), yaw, rr(-0.12, 0.12), c, 0.2, 1 / 26);
      }
      if (R() < 0.24) waterTank(farB, x + rr(-0.2, 0.2) * w, h - 0.1, z, 1.1, rr(-0.15, 0.15));
      else if (R() < 0.25) box(farB, x, h + 3, z, 0.22, rr(6, 9), 0.22, 0, 0, rr(-0.25, 0.25), c, 0);
    }
    [[30, 57, 8, 18, 0.7], [34, 68, 13, 27, 1], [38, 79, 17, 36, 1.35]].forEach(function (g) {
      for (var i = 0; i < g[0]; i++) {
        var a = (i + rr(-0.36, 0.36)) / g[0] * TAU;
        var x = Math.cos(a) * g[1], z = Math.sin(a) * g[1], h = rr(g[2], g[3]);
        if (z < 0 && Math.abs(x) < g[1] * 0.2) h *= 0.42; // boca da avenida mostra o ceu
        skylineBlock(x, z, rr(4, 8.5), h, g[4] * rr(0.8, 1.15));
      }
    });
    // torre escalonada partida, silhueta que ancora o fundo
    function steppedTower(x, z, k, lean) {
      var y = 0;
      setParent(x, 0, z, 0, 0.35, lean);
      [[9, 17], [6.6, 11], [4.4, 8], [2.6, 4.6]].forEach(function (s, i) {
        var h = s[1] * k;
        box(farB, i === 3 ? 0.6 : 0, y + h / 2, 0, s[0] * k, h, s[0] * k, 0, 0, i === 3 ? -0.16 : 0, [1.1, 1.05, 1.15], i === 3 ? 0.14 : 0.01, 1 / 26);
        y += h * 0.97;
      });
      box(farB, 1.8 * k, y + 2 * k, 0, 0.35 * k, 6 * k, 0.35 * k, 0, 0, -0.42, [1, 0.95, 1.05], 0, 1 / 26);
      noParent();
    }
    steppedTower(-17, -72, 0.96, 0.02);
    steppedTower(27, -75, 0.82, -0.045);

    // ---------- luz do fogo assada nos vertices ----------
    function warmth(x, y, z) {
      var s = 0;
      for (var i = 0; i < lamps.length; i++) {
        var L = lamps[i], dx = x - L[0], dz = z - L[2], r2 = L[3] * L[3];
        var d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        var dy = y - L[1]; d2 += dy * dy;
        if (d2 < r2) { var q = 1 - d2 / r2; s += q * q; }
      }
      return Math.min(s, 1.5);
    }
    function finish(B, mat, warm) {
      if (warm) {
        for (var i = 0; i < B.p.length; i += 3) {
          var k = warmth(B.p[i], B.p[i + 1], B.p[i + 2]);
          if (k > 0) { B.c[i] *= 1 + k * 2; B.c[i + 1] *= 1 + k * 0.85; B.c[i + 2] *= 1 + k * 0.18; }
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(B.n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(B.u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(B.c, 3));
      g.setIndex(B.i);
      var m = new T.Mesh(g, mat);
      m.matrixAutoUpdate = false;
      root.add(m);
      return m;
    }
    var solidMat = new T.MeshLambertMaterial({ map: grungeTex, vertexColors: true, side: T.DoubleSide });
    var facadeMat = new T.MeshLambertMaterial({
      map: facadeMaps.color, emissiveMap: facadeMaps.glow, emissive: 0xffffff,
      emissiveIntensity: 0.8, vertexColors: true, side: T.DoubleSide
    });
    finish(solidB, solidMat, true);
    finish(solidF, solidMat, false);
    finish(facB, facadeMat, true);
    finish(facF, facadeMat, false);
    finish(farB, new T.MeshBasicMaterial({ map: farTex, vertexColors: true, side: T.DoubleSide }), false);

    // ---------- pedras: 3 formas instanciadas ----------
    var rockMat = new T.MeshLambertMaterial({ map: grungeTex });
    [1.3, 4.7, 8.9].forEach(function (seed, gi) {
      var g = new T.DodecahedronGeometry(1, 0), a = g.attributes.position, k;
      for (k = 0; k < a.count; k++) {
        var x = a.getX(k), y = a.getY(k), z = a.getZ(k);
        var q = 0.84 + 0.3 * Math.sin(x * 3.1 + seed) * Math.cos(y * 4.3 + seed * 1.7) + 0.13 * Math.sin(z * 6 + seed);
        a.setXYZ(k, x * q * (gi === 1 ? 1.35 : 1.05), y * q * 0.78, z * q);
      }
      g.computeVertexNormals();
      var N = 180, m = new T.InstancedMesh(g, rockMat, N), tint = new T.Color();
      for (k = 0; k < N; k++) {
        var s = k % 3 === 0 ? rr(0.22, 0.6) : rr(0.05, 0.2), p = spot(s * 1.6);
        o3.position.set(p[0], s * 0.38, p[1]);
        o3.rotation.set(rr(0, 3), rr(0, 3), rr(0, 3));
        o3.scale.set(s * rr(0.8, 1.4), s * rr(0.7, 1), s * rr(0.8, 1.4));
        o3.updateMatrix();
        m.setMatrixAt(k, o3.matrix);
        var c = R() < 0.16 ? col(0x6b4638, rr(0.7, 1)) : conc(), wk = warmth(p[0], s, p[1]);
        tint.setRGB(c[0] * (1 + wk * 2), c[1] * (1 + wk * 0.85), c[2] * (1 + wk * 0.18));
        m.setColorAt(k, tint);
        if (s > 0.36) shadows.push([p[0], p[1], s * 3.4, s * 3, 0, 0.55]);
      }
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.frustumCulled = false;
      root.add(m);
    });

    // ============================================================
    // CHAO RACHADO
    // ============================================================
    var groundTex = (function () {
      var c = cv(512, 512), g = c.getContext('2d'), i;
      g.fillStyle = '#3d3c45'; g.fillRect(0, 0, 512, 512);
      for (i = 0; i < 40; i++) {
        puffWrap(g, 512, 512, true, pick(['48,47,55', '70,68,78', '54,51,58']), rr(0, 512), rr(0, 512), rr(40, 110), rr(40, 110), rr(0.12, 0.3));
      }
      for (i = 0; i < 9000; i++) { // brita miuda: sem marca grande que denuncie repeticao
        var v = Math.floor(rr(34, 100));
        g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 8) + ',' + rr(0.3, 0.75).toFixed(2) + ')';
        var s = rr(0.8, 2.6);
        g.fillRect(rr(0, 510), rr(0, 510), s, s * rr(0.7, 1.2));
      }
      var t = toTex(c, true);
      t.repeat.set(57, 57);
      return t;
    })();
    var ground = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshLambertMaterial({ map: groundTex }));
    ground.rotation.x = -PI / 2;
    ground.receiveShadow = true;
    root.add(ground);

    // pintura unica por cima: manchas, faixas gastas, fuligem e cinza
    // cobre x -24..24 e z -17..7, sem se repetir
    var overlayTex = (function () {
      var W = 2048, H = 1024, K = W / 48, c = cv(W, H), g = c.getContext('2d'), i, k;
      function X(x) { return (x + 24) * K; }
      function Y(z) { return (z + 17) * K; }
      for (i = 0; i < 70; i++) {
        puff(g, R() < 0.62 ? '16,14,20' : '112,105,118', rr(0, W), rr(0, H), rr(50, 210), rr(36, 130), rr(0.06, 0.2));
      }
      for (i = 0; i < 9; i++) { // remendos de asfalto
        g.save(); g.translate(rr(100, W - 100), rr(140, H - 80)); g.rotate(rr(-0.08, 0.08));
        var pw = rr(70, 200), ph = rr(46, 110);
        g.fillStyle = 'rgba(18,17,23,.26)'; g.fillRect(-pw / 2, -ph / 2, pw, ph);
        g.strokeStyle = 'rgba(10,9,13,.45)'; g.lineWidth = 2.5; g.strokeRect(-pw / 2, -ph / 2, pw, ph);
        g.restore();
      }
      // sinalizacao gasta (faixas, sem nenhuma palavra)
      var mk = cv(W, H), m = mk.getContext('2d');
      m.fillStyle = 'rgba(170,128,48,.36)';
      m.fillRect(0, Y(-1.95), W, 0.11 * K); m.fillRect(0, Y(-1.68), W, 0.11 * K);
      m.fillStyle = 'rgba(176,172,182,.3)';
      for (i = 0; i < 12; i++) m.fillRect(X(-5.2 + i * 0.9), Y(-6.6), 0.46 * K, 2.05 * K);
      for (i = 0; i < 12; i++) m.fillRect(X(-24 + i * 4.1), Y(2.55), 1.9 * K, 0.11 * K);
      m.globalCompositeOperation = 'destination-out';
      for (i = 0; i < 2600; i++) { m.fillStyle = 'rgba(0,0,0,' + rr(0.4, 1).toFixed(2) + ')'; m.fillRect(rr(0, W), rr(0, H), rr(2, 13), rr(2, 9)); }
      for (i = 0; i < 110; i++) puff(m, '0,0,0', rr(0, W), rr(0, H), rr(20, 90), rr(14, 50), rr(0.4, 0.95));
      g.drawImage(mk, 0, 0);
      // marcas de freada
      g.strokeStyle = 'rgba(10,9,13,.24)'; g.lineWidth = 0.17 * K;
      [[-15, -3.2, -6, 0.6, 3, -0.4], [16, 1.8, 9, -2.8, 1, -3.4]].forEach(function (s) {
        for (k = 0; k < 2; k++) {
          g.beginPath(); g.moveTo(X(s[0]), Y(s[1] + k * 1.4));
          g.quadraticCurveTo(X(s[2]), Y(s[3] + k * 1.4), X(s[4]), Y(s[5] + k * 1.5)); g.stroke();
        }
      });
      // queimados: leves no corredor, fortes no entorno
      [[-10, 1.6, 1.5, 0.26], [6.4, 2.6, 1.3, 0.22], [1.8, -3.4, 1.4, 0.24], [-4.6, -4.2, 1.7, 0.34], [-7.3, -5.8, 3, 0.55],
       [8.7, -5.8, 3.2, 0.62], [-11.6, -6.3, 2, 0.6], [12, -6.7, 2, 0.6], [14.9, -5.8, 2.7, 0.45], [-14.8, -5.8, 2.8, 0.5],
       [-6.2, -10.8, 2.1, 0.6], [6.2, -15.6, 2.2, 0.6], [3.3, -12.2, 2.6, 0.45], [18.2, -6.4, 2.2, 0.6], [-18.6, -6.2, 2.2, 0.6]
      ].forEach(function (b) {
        puff(g, '8,6,9', X(b[0]), Y(b[1]), b[2] * K, b[2] * K * 0.72, b[3], 0.15);
        for (k = 0; k < 15; k++) {
          var a = rr(0, TAU), d = b[2] * K * rr(0.4, 0.95);
          puff(g, '8,6,9', X(b[0]) + Math.cos(a) * d, Y(b[1]) + Math.sin(a) * d * 0.72, rr(8, 34), rr(6, 22), b[3] * rr(0.3, 0.75));
        }
      });
      // cinza e poeira acumuladas fora do corredor
      for (i = 0; i < 95; i++) puff(g, pick(['118,108,114', '96,88,98', '132,116,110']), rr(0, W), Y(-4.5 - Math.pow(R(), 0.8) * 9), rr(24, 100), rr(8, 32), rr(0.08, 0.24));
      for (i = 0; i < 1900; i++) {
        var pz = R() < 0.85 ? -4.3 - Math.pow(R(), 1.4) * 10 : rr(-4, 6.5), v = Math.floor(rr(24, 128)), q = pz < -4.3 ? rr(1.5, 5) : rr(1, 2);
        g.fillStyle = 'rgba(' + v + ',' + Math.floor(v * 0.95) + ',' + v + ',.55)';
        g.fillRect(rr(0, W), Y(pz), q, q * 0.8);
      }
      // trincas finas em teia
      for (i = 0; i < 64; i++) {
        var x = rr(0, W), y = rr(0, H), a = rr(0, TAU);
        g.strokeStyle = 'rgba(9,8,12,' + rr(0.3, 0.62).toFixed(2) + ')'; g.lineWidth = rr(0.8, 1.9);
        g.beginPath(); g.moveTo(x, y);
        for (k = 0; k < 13; k++) { a += rr(-0.75, 0.75); x += Math.cos(a) * 14; y += Math.sin(a) * 11; g.lineTo(x, y); }
        g.stroke();
      }
      // bordas somem no asfalto base
      g.globalCompositeOperation = 'destination-out';
      [[0, 0, 170, 0], [W, 0, W - 170, 0], [0, 0, 0, 130], [0, H, 0, H - 100]].forEach(function (e) {
        var l = g.createLinearGradient(e[0], e[1], e[2], e[3]);
        l.addColorStop(0, 'rgba(0,0,0,1)'); l.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = l; g.fillRect(0, 0, W, H);
      });
      return toTex(c);
    })();
    var overlay = new T.Mesh(new T.PlaneGeometry(48, 24), new T.MeshLambertMaterial({
      map: overlayTex, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    }));
    overlay.rotation.x = -PI / 2;
    overlay.position.set(0, 0.005, -5);
    overlay.receiveShadow = true;
    overlay.renderOrder = ORD.overlay;
    root.add(overlay);

    // rachaduras em geometria: nitidas em qualquer zoom, rentes ao chao
    (function () {
      var list = [], p = [], c = [], ix = [];
      function crack(x, z, a, len, w, dep) {
        var n = Math.ceil(len / 0.32), pts = [];
        for (var i = 0; i <= n; i++) {
          pts.push([x, z, w * (1 - i / n * 0.93) * rr(0.55, 1.3), a]);
          a += rr(-0.6, 0.6);
          x += Math.cos(a) * 0.32; z += Math.sin(a) * 0.32;
          if (dep < 2 && i > 1 && R() < 0.17) crack(x, z, a + pick([-1, 1]) * rr(0.6, 1.2), len * rr(0.25, 0.5), w * 0.62, dep + 1);
        }
        list.push(pts);
      }
      var i;
      for (i = 0; i < 12; i++) crack(rr(-13, 13), rr(-3.6, 4), rr(0, TAU), rr(2.4, 5), rr(0.018, 0.034), 0);
      for (i = 0; i < 30; i++) crack(rr(-21, 21), rr(-15, -4.4), rr(0, TAU), rr(2.5, 6), rr(0.035, 0.085), 0);
      function strips(rgb, ox, oz, extra) {
        list.forEach(function (pts) {
          var s = p.length / 3;
          pts.forEach(function (q, k) {
            var h = q[2] + extra, nx = -Math.sin(q[3]) * h, nz = Math.cos(q[3]) * h;
            p.push(q[0] + nx + ox, 0.009, q[1] + nz + oz, q[0] - nx + ox, 0.009, q[1] - nz + oz);
            c.push(rgb[0], rgb[1], rgb[2], rgb[0], rgb[1], rgb[2]);
            if (k) { var b = s + (k - 1) * 2; ix.push(b, b + 1, b + 3, b, b + 3, b + 2); }
          });
        });
      }
      strips(col(0x5c5866), 0.008, 0.014, 0.008); // labio iluminado
      strips(col(0x08070b), 0, 0, 0);             // fenda
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.setIndex(ix);
      var m = new T.Mesh(g, new T.MeshBasicMaterial({
        vertexColors: true, side: T.DoubleSide, transparent: true, opacity: 0.86, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      }));
      m.renderOrder = ORD.cracks;
      root.add(m);
    })();

    // sombras de contato e poças de clarao, cada grupo em 1 draw call
    function decals(list, map, rgb, y, order, additive) {
      var p = [], u = [], c = [], ix = [];
      list.forEach(function (d, n) {
        var cs = Math.cos(d[4]), sn = Math.sin(d[4]);
        [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(function (q) {
          var a = q[0] * d[2] / 2, b = q[1] * d[3] / 2;
          p.push(d[0] + a * cs + b * sn, y, d[1] - a * sn + b * cs);
          u.push((q[0] + 1) / 2, (1 - q[1]) / 2);
          c.push(rgb[0], rgb[1], rgb[2], d[5]);
        });
        ix.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3);
      });
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
      g.setIndex(ix);
      var m = new T.Mesh(g, new T.MeshBasicMaterial({
        map: map, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: !additive,
        blending: additive ? T.AdditiveBlending : T.NormalBlending,
        polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
      }));
      m.renderOrder = order;
      root.add(m);
      return m;
    }
    decals(shadows, shadowTex, [0, 0, 0], 0.012, ORD.shadow, false);
    var poolMesh = decals(pools, glowTex, [0.78, 0.25, 0.05], 0.015, ORD.pool, true);

    // ============================================================
    // LOTES DE EFEITO (um draw call cada, sem shader proprio)
    // ============================================================
    var camR = { x: 1, z: 0 }; // direita da camera, lida no render anterior
    function Batch(n, map, additive, order, fog) {
      var cs = additive ? 3 : 4;
      var P = new Float32Array(n * 12), U = new Float32Array(n * 8), K = new Float32Array(n * 4 * cs), ix = [];
      for (var i = 0; i < n; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
      var g = new T.BufferGeometry();
      var ap = new T.BufferAttribute(P, 3), au = new T.BufferAttribute(U, 2), ac = new T.BufferAttribute(K, cs);
      [ap, au, ac].forEach(function (a) { if (a.setUsage) a.setUsage(T.DynamicDrawUsage); });
      g.setAttribute('position', ap); g.setAttribute('uv', au); g.setAttribute('color', ac);
      g.setIndex(ix);
      var m = new T.Mesh(g, new T.MeshBasicMaterial({
        map: map, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: !!fog,
        blending: additive ? T.AdditiveBlending : T.NormalBlending
      }));
      m.frustumCulled = false;
      m.renderOrder = order;
      root.add(m);
      return {
        mesh: m,
        // centro, meio-vetor direita, meio-vetor cima
        put: function (i, x, y, z, ax, ay, az, bx, by, bz) {
          var o = i * 12;
          P[o] = x - ax - bx; P[o + 1] = y - ay - by; P[o + 2] = z - az - bz;
          P[o + 3] = x + ax - bx; P[o + 4] = y + ay - by; P[o + 5] = z + az - bz;
          P[o + 6] = x + ax + bx; P[o + 7] = y + ay + by; P[o + 8] = z + az + bz;
          P[o + 9] = x - ax + bx; P[o + 10] = y - ay + by; P[o + 11] = z - az + bz;
        },
        cell: function (i, u0, v0, u1, v1) {
          var o = i * 8;
          U[o] = u0; U[o + 1] = v0; U[o + 2] = u1; U[o + 3] = v0;
          U[o + 4] = u1; U[o + 5] = v1; U[o + 6] = u0; U[o + 7] = v1;
        },
        tint: function (i, r, g2, b, a) {
          for (var k = 0; k < 4; k++) {
            var o = (i * 4 + k) * cs;
            K[o] = r; K[o + 1] = g2; K[o + 2] = b;
            if (cs === 4) K[o + 3] = a;
          }
        },
        flush: function (uvToo) { ap.needsUpdate = true; ac.needsUpdate = true; if (uvToo) au.needsUpdate = true; }
      };
    }

    // ---------- tornados ----------
    var tornadoCanvas = (function () {
      var c = cv(256, 256), g = c.getContext('2d'), i, k;
      g.fillStyle = 'rgba(120,114,134,.5)'; g.fillRect(0, 0, 256, 256);
      for (i = 0; i < 64; i++) { // veios em espiral, sem costura
        var x = rr(0, 256), y = rr(0, 256), tone = pick(['56,52,70', '84,78,100', '206,196,210', '164,154,174']);
        var al = rr(0.1, 0.3), th = rr(3, 9), n = Math.floor(rr(10, 26));
        for (k = 0; k < n; k++) {
          var e = Math.sin((k + 0.5) / n * PI);
          puffWrap(g, 256, 256, true, tone, ((x + k * 8) % 256), (((y - k * 2.6) % 256) + 256) % 256, 12, th * e + 1, al * e);
        }
      }
      return c;
    })();
    var torTexA = toTex(tornadoCanvas, true), torTexB = toTex(tornadoCanvas, true);
    var torOut = new T.MeshBasicMaterial({ map: torTexA, vertexColors: true, transparent: true, depthWrite: false, opacity: 0.72 });
    var torIn = new T.MeshBasicMaterial({ map: torTexB, vertexColors: true, transparent: true, depthWrite: false, opacity: 0.95 });
    var debrisMat = new T.PointsMaterial({ color: 0x5c5060, size: 0.34, transparent: true, depthWrite: false });
    var tornadoes = [];
    function tornado(x, z, Q, H) {
      var rows = 20, seg = 18, p = [], u = [], c = [], ix = [], ph = rr(0, TAU), i, j;
      function rad(f) { return Q * (0.09 + 0.91 * Math.pow(f, 1.75) + 0.05 * Math.exp(-f * 16)); }
      function bx(f) { return Math.sin(f * 3.4 + ph) * Q * 0.36 * Math.sqrt(f); }
      function bz(f) { return Math.cos(f * 2.7 + ph) * Q * 0.3 * Math.sqrt(f); }
      for (j = 0; j <= rows; j++) {
        var f = j / rows, k = Math.min(f / 0.32, 1), q = clamp((f - 0.32) / 0.68, 0, 1);
        var al = Math.min(1, 0.3 + f * 9) * (1 - Math.pow(f, 5));
        for (i = 0; i <= seg; i++) {
          var a = i / seg * TAU;
          p.push(bx(f) + Math.cos(a) * rad(f), f * H, bz(f) + Math.sin(a) * rad(f));
          u.push(i / seg * 2, f * 2.2 + i / seg);
          c.push(mix(mix(0.7, 0.4, k), 0.2, q), mix(mix(0.38, 0.33, k), 0.18, q), mix(mix(0.27, 0.5, k), 0.34, q), al);
          if (i < seg && j < rows) {
            var n = j * (seg + 1) + i;
            ix.push(n, n + seg + 1, n + seg + 2, n, n + seg + 2, n + 1);
          }
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 4));
      g.setIndex(ix);
      var grp = new T.Group();
      var core = new T.Mesh(g, torIn), skin = new T.Mesh(g, torOut);
      core.scale.set(0.74, 1, 0.74);
      core.renderOrder = ORD.tornado; skin.renderOrder = ORD.tornado + 1;
      grp.add(core); grp.add(skin);
      var d = [];
      for (i = 0; i < 110; i++) {
        var df = Math.pow(R(), 1.8), da = rr(0, TAU), dr = rad(df) * rr(1.05, 1.5) + (1 - df) * rr(0, Q * 0.28);
        d.push(bx(df) * 0.5 + Math.cos(da) * dr, df * H * 0.8 + 0.3, bz(df) * 0.5 + Math.sin(da) * dr);
      }
      var dg = new T.BufferGeometry();
      dg.setAttribute('position', new T.Float32BufferAttribute(d, 3));
      var pt = new T.Points(dg, debrisMat);
      pt.renderOrder = ORD.tornado + 2;
      grp.add(pt);
      grp.position.set(x, 0, z);
      root.add(grp);
      tornadoes.push({ g: grp, pt: pt, x: x, z: z, Q: Q, p: ph });
    }
    tornado(6.5, -62, 8.6, 34);
    tornado(-31, -55, 7.4, 31);
    tornado(35, -51, 7, 30);
    tornado(-52, 20, 7.8, 31);
    tornado(46, 40, 8, 31);

    // ---------- fumaca (longe primeiro, para compor certo) ----------
    smokes.push({ x: 2.6, y: 0.05, z: -9.8, s: 0.5, p: 0.2, k: 1 });  // vapor dos bueiros
    smokes.push({ x: -4.9, y: 0.05, z: -20, s: 0.65, p: 0.6, k: 1 });
    [[-24, -66, 3.2], [15, -70, 3.6], [42, -60, 3.2], [-46, -52, 3]].forEach(function (s) { // colunas da cidade distante
      smokes.push({ x: s[0], y: 8, z: s[1], s: s[2], p: R(), k: 2 });
    });
    smokes.sort(function (a, b) { return a.z - b.z; });
    var PUFFS = 4, DUST = 4;
    var smokeB = Batch(tornadoes.length * DUST + smokes.length * PUFFS, smokeTex, false, ORD.smoke, true);
    for (i = 0; i < tornadoes.length * DUST + smokes.length * PUFFS; i++) {
      var su = (i % 2) * 0.5, sv = (Math.floor(i / 2) % 2) * 0.5;
      smokeB.cell(i, su + 0.004, sv + 0.004, su + 0.496, sv + 0.496);
    }
    smokeB.flush(true);
    smokeB.mesh.onBeforeRender = function (r, s, cam) {
      var e = cam.matrixWorld.elements, l = Math.sqrt(e[0] * e[0] + e[2] * e[2]) || 1;
      camR.x = e[0] / l; camR.z = e[2] / l;
    };

    // ---------- fogo ----------
    var fireB = Batch(fires.length, flameTex, true, ORD.fire, false);

    // ---------- brilhos: halo do fogo, incendio no horizonte, clarao de raio ----------
    var blazes = [];
    for (i = 0; i < 16; i++) {
      var ba = PI + (i + rr(0.1, 0.9)) / 16 * PI, br = pick([60, 71]);
      blazes.push({ x: Math.cos(ba) * br, y: rr(1.5, 4), z: Math.sin(ba) * br, w: rr(7, 13), h: rr(4, 7), p: rr(0, 6), a: rr(0.16, 0.28) });
    }
    var NB = 3;
    var glowB = Batch(halos.length + blazes.length + NB * 2, glowTex, true, ORD.glow, false);
    for (i = 0; i < halos.length + blazes.length + NB * 2; i++) glowB.cell(i, 0, 0, 1, 1);
    glowB.flush(true);

    // ---------- relampagos em fita com ramificacao ----------
    var BQ = 96, bolts = [];
    var boltB = Batch(NB * BQ, glowTex, true, ORD.bolt, false);
    for (i = 0; i < NB * BQ; i++) boltB.cell(i, 0, 0.5, 1, 0.5);
    boltB.flush(true);
    for (i = 0; i < NB; i++) bolts.push({ i: i, t: 1.2 + i * 2.6, age: -1, q: 0, br: [], x: 0, y: 0, z: 0 });

    function ribbon(o, x, y, z, X, Y, Z, w) {
      if (o.q + 2 > BQ) return;
      var dx = X - x, dy = Y - y, dz = Z - z, s = dx * camR.x + dz * camR.z;
      var l = Math.sqrt(s * s + dy * dy) || 1, px = dy / l, py = -s / l;
      [[w * 0.42, 0.95], [w * 1.7, 0.16]].forEach(function (k) {
        boltB.put(o.i * BQ + o.q, (x + X) / 2, (y + Y) / 2, (z + Z) / 2,
          camR.x * px * k[0], py * k[0], camR.z * px * k[0], dx * 0.53, dy * 0.53, dz * 0.53);
        o.br[o.q++] = k[1];
      });
    }
    function walk(o, x, y, z, n, dx, dy, w, dep) {
      for (var i = 0; i < n && y > 0; i++) {
        var X = x + dx + rr(-1.5, 1.5), Y = Math.max(0, y - dy * rr(0.7, 1.3)), Z = z + rr(-0.5, 0.5);
        ribbon(o, x, y, z, X, Y, Z, w * (1 - 0.55 * i / n));
        x = X; y = Y; z = Z;
        if (dep < 2 && R() < 0.24) walk(o, x, y, z, 3 + Math.floor(R() * 4), pick([-1, 1]) * rr(0.8, 2), dy * 0.65, w * 0.5, dep + 1);
      }
    }
    function zap(o) {
      for (var i = 0; i < BQ; i++) { boltB.put(o.i * BQ + i, 0, -50, 0, 0, 0, 0, 0, 0, 0); o.br[i] = 0; }
      o.q = 0; o.age = 0;
      o.x = pick([-1, 1]) * rr(7, 46); o.z = rr(-79, -46); o.y = rr(32, 40);
      walk(o, o.x, o.y, o.z, 17, rr(-0.5, 0.5), o.y / 14, 0.55, 0);
    }

    // ---------- brasas subindo ----------
    var EMBERS = 240, emberPos = new Float32Array(EMBERS * 3);
    for (i = 0; i < EMBERS; i++) {
      emberPos[i * 3] = rr(-21, 21);
      emberPos[i * 3 + 1] = rr(0, 11);
      emberPos[i * 3 + 2] = rr(-26, 1.6);
    }
    var emberGeo = new T.BufferGeometry();
    emberGeo.setAttribute('position', new T.BufferAttribute(emberPos, 3));
    var embers = new T.Points(emberGeo, new T.PointsMaterial({
      map: glowTex, color: 0xff8a36, size: 0.12, transparent: true, opacity: 0.85,
      blending: T.AdditiveBlending, depthWrite: false, fog: false
    }));
    embers.frustumCulled = false;
    embers.renderOrder = ORD.ember;
    root.add(embers);

    // ============================================================
    // ANIMACAO (~30 Hz pelo loop do jogo)
    // ============================================================
    var lastT = 0;
    root.userData.update = function (t) {
      var dt = Math.min(Math.max(t - lastT, 0), 0.1), i, k, n;
      lastT = t;

      cloudA.rotation.y += dt * 0.004;
      cloudB.rotation.y += dt * 0.0085;

      // fogo desenhado: quadros em ciclo, altura e inclinacao vivas
      for (i = 0; i < fires.length; i++) {
        var f = fires[i];
        var hh = f.s * 0.85 * (0.92 + 0.1 * Math.sin(t * 9 + f.p) + 0.05 * Math.sin(t * 21 + f.p * 3));
        var hw = f.s * 0.5 * (1 + 0.06 * Math.sin(t * 6 + f.p)) * f.m;
        var ln = f.s * (0.05 + 0.08 * Math.sin(t * 1.7 + f.p));
        fireB.put(i, f.x + ln, f.y + hh * 0.93, f.z, camR.x * hw, 0, camR.z * hw, ln, hh, 0);
        var fr = Math.floor(t * f.v + f.p * 3) & 7, u = (fr & 3) / 4, v = fr < 4 ? 0.5 : 0;
        fireB.cell(i, u + 0.004, v + 0.004, u + 0.246, v + 0.496);
        var lu = f.a * (0.88 + 0.12 * Math.sin(t * 13 + f.p * 2));
        fireB.tint(i, lu, lu * 0.93, lu * 0.84);
      }
      fireB.flush(true);
      facadeMat.emissiveIntensity = 0.8 + 0.07 * Math.sin(t * 6.7) + 0.05 * Math.sin(t * 15.3);
      poolMesh.material.opacity = 0.84 + 0.1 * Math.sin(t * 8.1) + 0.06 * Math.sin(t * 19);

      // tornados e a poeira da base
      torTexA.offset.x = -(t * 0.42) % 1; torTexA.offset.y = -(t * 0.1) % 1;
      torTexB.offset.x = -(t * 0.27) % 1; torTexB.offset.y = -(t * 0.06) % 1;
      n = 0;
      for (i = 0; i < tornadoes.length; i++) {
        var o = tornadoes[i];
        o.g.position.x = o.x + Math.sin(t * 0.2 + o.p) * 1.2;
        o.g.rotation.y = -t * 0.22;
        o.g.rotation.z = Math.sin(t * 0.31 + o.p) * 0.025;
        o.pt.rotation.y = -t * 1.35;
        for (k = 0; k < DUST; k++, n++) {
          var da = -t * 0.9 + k * TAU / DUST + o.p, ds = o.Q * (0.42 + 0.06 * Math.sin(t * 1.3 + k * 2));
          smokeB.put(n, o.g.position.x + Math.cos(da) * o.Q * 0.36, ds * 0.62, o.z + Math.sin(da) * o.Q * 0.36,
            camR.x * ds * 1.35, 0, camR.z * ds * 1.35, 0, ds * 0.8, 0);
          smokeB.tint(n, 0.36, 0.25, 0.27, 0.42);
        }
      }

      // fumaca: nasce quente, cresce, esfria e se espalha com o vento
      for (i = 0; i < smokes.length; i++) {
        var s = smokes[i];
        for (k = 0; k < PUFFS; k++, n++) {
          var a = (t * (s.k === 2 ? 0.035 : 0.085) + s.p + k / PUFFS) % 1;
          var sz = s.s * (0.55 + a * 2.7), q = Math.min(1, a * 3.2);
          var rot = s.p * 6 + k * 1.9 + a * (k % 2 ? 1.1 : -1.1), cs = Math.cos(rot) * sz, sn = Math.sin(rot) * sz;
          smokeB.put(n, s.x + a * a * s.s * 3.4 + Math.sin(a * 5 + s.p * 9) * s.s * 0.25, s.y + a * s.s * 6.4, s.z,
            camR.x * cs, sn, camR.z * cs, -camR.x * sn, cs, -camR.z * sn);
          var al = Math.min(1, a * 6) * Math.pow(1 - a, 1.25);
          if (s.k === 1) smokeB.tint(n, 0.42, 0.39, 0.5, al * 0.2);
          else smokeB.tint(n, mix(0.46, 0.13, q), mix(0.23, 0.11, q), mix(0.15, 0.16, q), al * 0.6);
        }
      }
      smokeB.flush(false);

      // halos e horizonte em chamas
      n = 0;
      for (i = 0; i < halos.length; i++, n++) {
        var h = halos[i], hl = h.a * (0.86 + 0.14 * Math.sin(t * 7 + h.p));
        glowB.put(n, h.x, h.y, h.z, camR.x * h.s, 0, camR.z * h.s, 0, h.s, 0);
        glowB.tint(n, hl, hl * 0.36, hl * 0.09);
      }
      for (i = 0; i < blazes.length; i++, n++) {
        var b = blazes[i], bl = b.a * (0.84 + 0.16 * Math.sin(t * 1.6 + b.p));
        glowB.put(n, b.x, b.y, b.z, camR.x * b.w, 0, camR.z * b.w, 0, b.h, 0);
        glowB.tint(n, bl, bl * 0.34, bl * 0.12);
      }

      // relampagos: clarao so na nuvem de onde o raio saiu
      var live = false;
      for (i = 0; i < NB; i++) {
        var z = bolts[i], I = 0;
        if (z.age < 0) {
          z.t -= dt;
          if (z.t <= 0) zap(z);
        } else {
          z.age += dt;
          if (z.age > 0.5) { z.age = -1; z.t = rr(3.2, 9); }
        }
        if (z.age >= 0) {
          live = true;
          I = Math.exp(-z.age * 5) * (0.72 + 0.28 * Math.sin(z.age * 60 + 1.5));
          for (k = 0; k < BQ; k++) {
            var w = I * (z.br[k] || 0);
            boltB.tint(i * BQ + k, w * 0.66, w * 0.78, w);
          }
        }
        glowB.put(n, z.x, z.y + 1, z.z - 1, camR.x * 17, 0, camR.z * 17, 0, 7.5, 0);
        glowB.tint(n++, I * 0.17, I * 0.2, I * 0.34);
        glowB.put(n, z.x + 4, z.y - 1.5, z.z - 1, camR.x * 7, 0, camR.z * 7, 0, 4, 0);
        glowB.tint(n++, I * 0.2, I * 0.24, I * 0.38);
      }
      boltB.mesh.visible = live;
      if (live) boltB.flush(false);
      glowB.flush(false);

      // brasas
      for (i = 0; i < EMBERS; i++) {
        var e = i * 3;
        emberPos[e] += (Math.sin(t * 1.2 + i) * 0.4 + 0.22) * dt;
        emberPos[e + 1] += dt * (0.55 + (i % 5) * 0.22);
        if (emberPos[e + 1] > 11) { emberPos[e + 1] = 0; emberPos[e] = rr(-21, 21); }
      }
      emberGeo.attributes.position.needsUpdate = true;
    };
    root.userData.update(0); // ja nasce montado no primeiro quadro

    return root;
  }

  function destroyedNewYorkSkyTexture(T) {
    var cv = document.createElement('canvas');
    cv.width = 16; cv.height = 512;
    var ctx = cv.getContext('2d');
    var gr = ctx.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, DESTROYED_NEW_YORK_STAGE.background.top);
    gr.addColorStop(0.55, DESTROYED_NEW_YORK_STAGE.background.middle);
    gr.addColorStop(0.82, '#613343');
    gr.addColorStop(1, DESTROYED_NEW_YORK_STAGE.background.bottom);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 16, 512);
    var tex = new T.CanvasTexture(cv);
    if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  global.DESTROYED_NEW_YORK_STAGE = DESTROYED_NEW_YORK_STAGE;
  global.createDestroyedNewYorkStage = createDestroyedNewYorkStage;
  global.destroyedNewYorkSkyTexture = destroyedNewYorkSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      DESTROYED_NEW_YORK_STAGE: DESTROYED_NEW_YORK_STAGE,
      createDestroyedNewYorkStage: createDestroyedNewYorkStage,
      destroyedNewYorkSkyTexture: destroyedNewYorkSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);