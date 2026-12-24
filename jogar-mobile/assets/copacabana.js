// ============================================================
// COPACABANA — cenario procedural do Eternal War
// Orla carioca em dia claro: calcadao ondulado de pedra
// portuguesa, praia montada e VAZIA (sem nenhuma pessoa), mar
// turquesa, morros do Rio, quiosques, rua e predios com lojas.
//
// Tudo e construido direto em METROS no espaco da arena:
//   X = ao longo da orla | -Z = praia, mar e morros (fundo)
//   +Z = rua, predios e lojas (atras da camera, vistos na intro)
//   calcadao  z -2.89..2.89 (y = 0)   rua    z 2.97..7.55
//   areia     z -2.95..-19.6          mar    z < -19.6
//   calcada   z  7.63..10.2           predios z > 10.1
// Corredor da luta livre: nenhum prop com |x| < 5 no calcadao.
//
// Geometria estatica fundida por material (fusao propria, nao
// depende de BufferGeometryUtils). Vento das folhas, panos e
// bandeiras roda no vertex shader. Transparencias do cenario
// usam renderOrder negativo, antes dos efeitos dos golpes.
// ============================================================
(function (global) {
  'use strict';

  var COPACABANA_STAGE = {
    id: 'copacabana',
    name: 'Copacabana',
    music: 'assets/copacabana-musica.mp3',
    groundY: 0,
    background: { top: '#3f84d4', middle: '#a9d2ee', bottom: '#d8eaf4' },
    fog: { color: 0xd5e8f3, near: 42, far: 260 },
    fogIntro: { near: 55, far: 330 },
    lights: {
      hemiSky: 0xd6e9ff, hemiGround: 0xd9c9a0, hemiIntensity: 0.92,
      sunColor: 0xfff0d2, sunIntensity: 1.8, sunPosition: [-14, 20, 10],
      rimColor: 0x9fd4ff, rimIntensity: 0.55
    },
    exposure: 1.02,
    cineDuration: 7.6,
    // sobre a areia olhando os predios > calcadao de lado, com
    // quiosques e praia > mar e morros > arena
    cineShots: [
      [[-1.5, 4.6, -11], [4, 7.0, 10.4]],
      [[-2.4, 3.3, -1.0], [15, 2.4, -3.2]],
      [[-1.2, 2.5, 6.2], [0.6, 2.4, -14]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  function createCopacabanaStage(T) {
    // ---------- utilidades ----------
    var sd = 11;
    function rn(a, b) { sd = (sd * 16807) % 2147483647; return a + (sd / 2147483647) * (b - a); }
    function pick(a) { return a[Math.floor(rn(0, a.length - 0.001))]; }
    function lim(v, a, b) { return v < a ? a : (v > b ? b : v); }
    function suave(a, b, v) { var t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
    function hash(i, j) { var s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }
    function ruido(x, y) {
      var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j;
      f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
      var a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
      return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g;
    }
    function fbm(x, y) {
      return ruido(x, y) * 0.55 + ruido(x * 2.1 + 7, y * 2.1) * 0.3 + ruido(x * 4.3, y * 4.3 + 3) * 0.15;
    }

    var root = new T.Group();
    root.userData.stage = COPACABANA_STAGE;
    var uTempo = { value: 0 };
    var PI = Math.PI;
    var NIVEL = -0.23; // nivel medio do mar

    var corCache = {};
    function cor(c) {
      if (c && c.isColor) return c;
      return corCache[c] || (corCache[c] = new T.Color(c));
    }
    function mescla(a, b, k) { return cor(a).clone().lerp(cor(b), k); }
    function tom(c, v) { return cor(c).clone().multiplyScalar(1 + rn(-v, v)); }
    var BRANCO = cor('#ffffff');

    // ---------- fabrica de texturas ----------
    function CT(w, h, f, borda) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      f(c.getContext('2d'), w, h);
      var t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = borda ? T.ClampToEdgeWrapping : T.RepeatWrapping;
      t.anisotropy = 4;
      if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
      return t;
    }
    // repete o desenho nas bordas para o ladrilho emendar certo
    function volta(w, h, px, py, r, fn) {
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) {
        var X = px + a * w, Y = py + b * h;
        if (X > -r && X < w + r && Y > -r && Y < h + r) fn(X, Y);
      }
    }
    // pedra portuguesa: malha irregular periodica com junta e tom
    function pedras(x, w, n, junta, forca) {
      var s = w / n, J = [], i, j;
      for (i = 0; i < n * n; i++) J.push([rn(-0.24, 0.24), rn(-0.24, 0.24)]);
      function P(a, b) {
        var q = J[(b % n) * n + (a % n)];
        return [(a + q[0]) * s, (b + q[1]) * s];
      }
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
        var v = rn(-1, 1);
        if (Math.abs(v) < 0.35) continue;
        var a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        x.fillStyle = v > 0 ? 'rgba(255,250,235,' + (v * forca).toFixed(3) + ')'
          : 'rgba(40,34,26,' + (-v * forca).toFixed(3) + ')';
        x.beginPath();
        x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(c[0], c[1]); x.lineTo(d[0], d[1]);
        x.fill();
      }
      x.strokeStyle = junta; x.lineWidth = 1.15;
      x.beginPath();
      for (j = 0; j <= n; j++) for (i = 0; i <= n; i++) {
        var p = P(i, j);
        if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]);
      }
      for (i = 0; i <= n; i++) for (j = 0; j <= n; j++) {
        var q2 = P(i, j);
        if (j) x.lineTo(q2[0], q2[1]); else x.moveTo(q2[0], q2[1]);
      }
      x.stroke();
    }

    // ---------- texturas ----------
    var tCeu = CT(1024, 512, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#2f73c8'); g.addColorStop(0.2, '#4389d8');
      g.addColorStop(0.34, '#6eaee6'); g.addColorStop(0.43, '#a3d0ee');
      g.addColorStop(0.485, '#cfe6f4'); g.addColorStop(0.505, '#d8eaf4');
      g.addColorStop(1, '#d5e8f3');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      // claridade em volta do sol
      x.save();
      x.translate(101, 116); x.scale(1.5, 1);
      var s = x.createRadialGradient(0, 0, 4, 0, 0, 105);
      s.addColorStop(0, 'rgba(255,246,218,.6)');
      s.addColorStop(0.35, 'rgba(255,248,228,.2)');
      s.addColorStop(1, 'rgba(255,250,240,0)');
      x.fillStyle = s; x.fillRect(-120, -120, 240, 240);
      x.restore();
      // cirros finos pintados na abobada
      for (var i = 0; i < 46; i++) {
        var cx = rn(0, w), cy = rn(95, 205), l = rn(50, 150), gi = rn(-0.12, 0.05);
        var al = rn(0.025, 0.075);
        volta(w, h * 4, cx, cy, l, function (X, Y) {
          x.save(); x.translate(X, Y); x.rotate(gi); x.scale(l, rn(2, 6));
          var r = x.createRadialGradient(0, 0, 0, 0, 0, 1);
          r.addColorStop(0, 'rgba(255,255,255,' + (al * 2).toFixed(3) + ')');
          r.addColorStop(1, 'rgba(255,255,255,0)');
          x.fillStyle = r; x.fillRect(-1, -1, 2, 2);
          x.restore();
        });
      }
    });

    var tSol = CT(128, 128, function (x) {
      var g = x.createRadialGradient(64, 64, 2, 64, 64, 63);
      g.addColorStop(0, 'rgba(255,252,238,1)');
      g.addColorStop(0.17, 'rgba(255,249,226,.96)');
      g.addColorStop(0.23, 'rgba(255,245,214,.38)');
      g.addColorStop(0.5, 'rgba(255,244,214,.12)');
      g.addColorStop(1, 'rgba(255,244,214,0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    }, true);

    // 4 nuvens diferentes, com volume e base sombreada
    var tNuvens = CT(1024, 512, function (x) {
      for (var k = 0; k < 4; k++) {
        var ox = (k % 2) * 512, oy = Math.floor(k / 2) * 256;
        x.save();
        x.beginPath(); x.rect(ox + 2, oy + 2, 508, 252); x.clip();
        var larg = [205, 165, 215, 130][k], alt = [1, 1.25, 0.6, 0.95][k];
        for (var i = 0; i < 62; i++) {
          var d = rn(-1, 1), f = 1 - Math.pow(Math.abs(d), 1.5);
          var r = 12 + rn(0.45, 1) * 52 * f * alt;
          var px = ox + 256 + d * larg + rn(-10, 10);
          var py = oy + 196 - r * 0.75 - rn(0, 1) * 62 * f * alt;
          var g = x.createRadialGradient(px - r * 0.2, py - r * 0.25, r * 0.08, px, py, r);
          g.addColorStop(0, 'rgba(255,255,255,.95)');
          g.addColorStop(0.55, 'rgba(250,252,255,.7)');
          g.addColorStop(1, 'rgba(240,246,253,0)');
          x.fillStyle = g;
          x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
        }
        x.globalCompositeOperation = 'source-atop';
        var s = x.createLinearGradient(0, oy + 70, 0, oy + 205);
        s.addColorStop(0, 'rgba(150,178,210,0)');
        s.addColorStop(0.55, 'rgba(158,184,212,.22)');
        s.addColorStop(1, 'rgba(136,164,198,.62)');
        x.fillStyle = s; x.fillRect(ox, oy, 512, 256);
        for (var m = 0; m < 14; m++) {
          var qx = ox + 256 + rn(-0.7, 0.7) * larg, qy = oy + rn(80, 140), qr = rn(14, 34);
          var b = x.createRadialGradient(qx, qy, 1, qx, qy, qr);
          b.addColorStop(0, 'rgba(255,255,255,.55)'); b.addColorStop(1, 'rgba(255,255,255,0)');
          x.fillStyle = b; x.beginPath(); x.arc(qx, qy, qr, 0, 7); x.fill();
        }
        x.restore();
      }
    }, true);

    // calcadao: 7.2 m (3 ondas) x 5.78 m (largura toda, 5 faixas)
    var tOnda = CT(1024, 1024, function (x, w, h) {
      x.fillStyle = '#e2dccd'; x.fillRect(0, 0, w, h);
      var P = h / 5, A = 60, i;
      x.fillStyle = '#303137';
      for (var j = -1; j <= 5; j++) {
        x.beginPath();
        for (i = 0; i <= w; i += 8) {
          var y = j * P + P * 0.25 + A * Math.sin(i / w * PI * 6);
          if (i) x.lineTo(i, y); else x.moveTo(i, y);
        }
        for (i = w; i >= 0; i -= 8) {
          x.lineTo(i, j * P + P * 0.75 + A * Math.sin(i / w * PI * 6 + 0.55));
        }
        x.fill();
      }
      pedras(x, w, 112, 'rgba(118,110,96,.46)', 0.17);
      for (i = 0; i < 26; i++) {
        var r = rn(40, 130), esc = rn(0, 1) > 0.45, al = rn(0.03, 0.075).toFixed(3);
        volta(w, h, rn(0, w), rn(0, h), r, function (X, Y) {
          var g = x.createRadialGradient(X, Y, 2, X, Y, r);
          var c = esc ? '60,48,34' : '255,248,228';
          g.addColorStop(0, 'rgba(' + c + ',' + al + ')'); g.addColorStop(1, 'rgba(' + c + ',0)');
          x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2);
        });
      }
    });
    tOnda.anisotropy = 8;

    var tCalcada = CT(512, 512, function (x, w, h) {
      x.fillStyle = '#cdc6b7'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#6d6a68';
      for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) {
        var cx = 128 + a * 256, cy = 128 + b * 256;
        x.beginPath(); x.moveTo(cx, cy - 44); x.lineTo(cx + 44, cy); x.lineTo(cx, cy + 44); x.lineTo(cx - 44, cy); x.fill();
      }
      pedras(x, w, 46, 'rgba(98,90,78,.5)', 0.16);
    });

    var tAsfalto = CT(1024, 512, function (x, w, h) {
      var i;
      x.fillStyle = '#74757a'; x.fillRect(0, 0, w, h);
      for (i = 0; i < 5200; i++) {
        x.fillStyle = rn(0, 1) > 0.5 ? 'rgba(255,255,255,.075)' : 'rgba(0,0,0,.1)';
        x.fillRect(rn(0, w), rn(0, h), rn(1, 3), rn(1, 3));
      }
      // trilhas de pneu e remendos
      [130, 215, 312, 395].forEach(function (y) {
        var g = x.createLinearGradient(0, y - 26, 0, y + 26);
        g.addColorStop(0, 'rgba(30,30,34,0)'); g.addColorStop(0.5, 'rgba(30,30,34,.17)'); g.addColorStop(1, 'rgba(30,30,34,0)');
        x.fillStyle = g; x.fillRect(0, y - 26, w, 52);
      });
      x.fillStyle = 'rgba(48,48,54,.3)';
      x.fillRect(610, 300, 150, 74); x.fillRect(210, 90, 92, 58);
      x.strokeStyle = 'rgba(34,34,38,.55)'; x.lineWidth = 1.6;
      for (i = 0; i < 9; i++) {
        var a = rn(80, w - 200), b = rn(50, h - 50);
        x.beginPath(); x.moveTo(a, b);
        for (var k = 0; k < 7; k++) { a += rn(8, 24); b += rn(-13, 13); x.lineTo(a, b); }
        x.stroke();
      }
      x.fillStyle = '#e4e3dc';
      x.fillRect(0, 24, w, 11); x.fillRect(0, h - 35, w, 11); x.fillRect(70, h / 2 - 7, 440, 13);
      // desgaste da pintura
      for (i = 0; i < 520; i++) {
        x.fillStyle = 'rgba(112,113,118,.6)';
        x.fillRect(rn(0, w), pick([24, h - 35, h / 2 - 7]) + rn(0, 11), rn(1, 7), rn(1, 3));
      }
    });
    tAsfalto.anisotropy = 8;

    var tAreia = CT(512, 512, function (x, w, h) {
      var i, j;
      x.fillStyle = '#ead8ac'; x.fillRect(0, 0, w, h);
      for (j = 0; j < 22; j++) {
        x.strokeStyle = j % 2 ? 'rgba(255,248,222,.2)' : 'rgba(178,146,92,.14)';
        x.lineWidth = rn(4, 9);
        var fa = rn(0, 6), am = rn(4, 10), cy = Math.floor(rn(1, 3.99));
        x.beginPath();
        for (i = 0; i <= w; i += 8) {
          var y = j * (h / 22) + 11 + am * Math.sin(i / w * PI * 2 * cy + fa);
          if (i) x.lineTo(i, y); else x.moveTo(i, y);
        }
        x.stroke();
      }
      for (i = 0; i < 7000; i++) {
        x.fillStyle = pick(['rgba(255,252,236,.4)', 'rgba(170,136,82,.3)', 'rgba(206,178,122,.4)', 'rgba(120,96,62,.2)']);
        x.fillRect(rn(0, w), rn(0, h), rn(1, 2.2), rn(1, 2.2));
      }
    });

    var tAgua = CT(512, 512, function (x, w, h) {
      x.fillStyle = '#dbe9ea'; x.fillRect(0, 0, w, h);
      x.lineCap = 'round';
      for (var i = 0; i < 620; i++) {
        var l = rn(14, 62), c = rn(-6, 6), claro = rn(0, 1) > 0.45;
        x.strokeStyle = claro ? 'rgba(255,255,255,' + rn(0.2, 0.55).toFixed(2) + ')'
          : 'rgba(34,120,150,' + rn(0.1, 0.24).toFixed(2) + ')';
        x.lineWidth = rn(1.2, 4);
        volta(w, h, rn(0, w), rn(0, h), 70, function (X, Y) {
          x.beginPath(); x.moveTo(X - l / 2, Y); x.quadraticCurveTo(X, Y + c, X + l / 2, Y); x.stroke();
        });
      }
    });
    tAgua.anisotropy = 8;

    // espuma: topo = lado do mar, base = lado da areia
    var tEspuma = CT(1024, 256, function (x, w) {
      function borda(i, f) {
        var a = i / w * PI * 2;
        return 194 + 14 * Math.sin(a * 2 + f) + 8 * Math.sin(a * 5 + 1 + f) + 5 * Math.sin(a * 11 + 2);
      }
      var i, g = x.createLinearGradient(0, 0, 0, 215);
      g.addColorStop(0, 'rgba(214,242,240,0)');
      g.addColorStop(0.45, 'rgba(218,243,241,.22)');
      g.addColorStop(1, 'rgba(240,250,249,.7)');
      x.fillStyle = g;
      x.beginPath(); x.moveTo(0, 0);
      for (i = 0; i <= w; i += 6) x.lineTo(i, borda(i, 0));
      x.lineTo(w, 0); x.fill();
      x.globalCompositeOperation = 'destination-out';
      for (i = 0; i < 330; i++) {
        var r = rn(3, 17);
        x.fillStyle = 'rgba(0,0,0,' + rn(0.35, 0.85).toFixed(2) + ')';
        volta(w, 9999, rn(0, w), rn(30, 184), r, function (X, Y) {
          x.beginPath(); x.ellipse(X, Y, r, r * 0.6, 0, 0, 7); x.fill();
        });
      }
      x.globalCompositeOperation = 'source-over';
      [[0, 0, 9, 0.92], [-24, 0.5, 5, 0.5], [-58, 1.4, 4, 0.34], [-98, 2.6, 3, 0.22]].forEach(function (q) {
        x.strokeStyle = 'rgba(250,254,253,' + q[3] + ')'; x.lineWidth = q[2];
        x.beginPath();
        for (i = 0; i <= w; i += 6) {
          var y = borda(i, q[1]) + q[0];
          if (i) x.lineTo(i, y); else x.moveTo(i, y);
        }
        x.stroke();
      });
      for (i = 0; i < 240; i++) {
        var px = rn(4, w - 4);
        x.fillStyle = 'rgba(252,255,254,' + rn(0.4, 0.9).toFixed(2) + ')';
        x.beginPath(); x.arc(px, borda(px, 0) + rn(-22, 5), rn(1, 3.6), 0, 7); x.fill();
      }
    });
    tEspuma.wrapT = T.ClampToEdgeWrapping;

    var tEspelho = CT(4, 64, function (x) {
      var g = x.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.6, 'rgba(255,255,255,.28)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 4, 64);
    });
    tEspelho.wrapT = T.ClampToEdgeWrapping;

    // esquerda: mancha macia | direita: copa de palmeira
    var tMancha = CT(256, 128, function (x) {
      var g = x.createRadialGradient(64, 64, 2, 64, 64, 61);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.45, 'rgba(255,255,255,.62)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      x.save(); x.translate(192, 64);
      for (var i = 0; i < 12; i++) {
        x.save(); x.rotate(i * PI / 6 + rn(-0.12, 0.12));
        for (var k = 3; k > 0; k--) {
          x.fillStyle = 'rgba(255,255,255,.26)';
          x.beginPath(); x.ellipse(28, 0, 25 + k * 1.6, 2.4 + k * 1.9, 0, 0, 7); x.fill();
        }
        x.restore();
      }
      x.restore();
    }, true);

    var tPegada = CT(128, 128, function (x) {
      for (var i = 0; i < 4; i++) {
        var px = 16 + i * 32, py = i % 2 ? 54 : 76;
        x.fillStyle = 'rgba(255,255,255,.75)';
        x.beginPath(); x.ellipse(px + 3, py, 7, 4.4, 0, 0, 7); x.fill();
        x.beginPath(); x.ellipse(px - 7, py, 4.6, 3.6, 0, 0, 7); x.fill();
      }
    }, true);

    var tMato = CT(256, 256, function (x, w, h) {
      x.fillStyle = '#c3cab8'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 1100; i++) {
        var r = rn(2, 8);
        x.fillStyle = pick(['rgba(255,255,238,.3)', 'rgba(70,86,60,.24)', 'rgba(232,240,206,.3)', 'rgba(46,62,46,.2)']);
        volta(w, h, rn(0, w), rn(0, h), r, function (X, Y) {
          x.beginPath(); x.ellipse(X, Y, r, r * 0.7, 0, 0, 7); x.fill();
        });
      }
    });

    var tFolha = CT(256, 128, function (x, w, h) {
      x.fillStyle = 'rgba(78,132,60,.03)'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 40; i++) {
        var t = i / 39, x0 = 6 + t * 216, l = 60 * Math.pow(Math.sin(PI * (0.14 + 0.78 * t)), 0.7);
        [-1, 1].forEach(function (s) {
          x.fillStyle = pick(['#6aa850', '#4f8c40', '#83bb5e', '#5b9a48']);
          x.beginPath();
          x.moveTo(x0 - 2.6, 64); x.lineTo(x0 + 3, 64);
          x.lineTo(x0 + 27 + rn(-3, 3), 64 + s * l);
          x.fill();
        });
      }
      x.strokeStyle = '#b9c27a'; x.lineWidth = 4.5;
      x.beginPath(); x.moveTo(0, 64); x.lineTo(246, 64); x.stroke();
    }, true);

    var tReboco = CT(256, 256, function (x, w, h) {
      var i;
      x.fillStyle = '#f0ede5'; x.fillRect(0, 0, w, h);
      for (i = 0; i < 2600; i++) {
        x.fillStyle = rn(0, 1) > 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(112,98,80,.08)';
        x.fillRect(rn(0, w), rn(0, h), rn(1, 3), rn(1, 3));
      }
      for (i = 0; i < 16; i++) {
        var a = rn(0, w - 8);
        x.fillStyle = 'rgba(104,92,76,' + rn(0.02, 0.055).toFixed(3) + ')';
        x.fillRect(a, 0, rn(3, 9), h);
      }
      x.fillStyle = 'rgba(98,86,70,.17)';
      for (i = 0; i < 4; i++) x.fillRect(0, i * 64, w, 1.6);
      x.fillRect(0, 0, 1.6, h); x.fillRect(128, 0, 1.6, h);
    });

    var tGrade = CT(64, 64, function (x, w, h) {
      x.fillStyle = '#222328';
      x.fillRect(0, 2, w, 5); x.fillRect(0, h - 8, w, 5);
      for (var i = 0; i < 4; i++) x.fillRect(i * 16 + 6, 2, 3.6, h - 4);
    });
    tGrade.wrapT = T.ClampToEdgeWrapping;
    var tRede = CT(32, 32, function (x) {
      x.strokeStyle = 'rgba(250,250,246,.95)'; x.lineWidth = 3;
      x.strokeRect(0, 0, 32, 32);
    });

    // atlas 4x4: janelas (0-7), vitrines (8-11), porta de aco (12),
    // porta de vidro (13), grelha de ar (14), porta de madeira (15)
    var tVidros = CT(1024, 1024, function (x) {
      function cel(k, f) {
        x.save(); x.translate((k % 4) * 256, Math.floor(k / 4) * 256);
        x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); f(); x.restore();
      }
      function reflexo(a, b, w, h, f) {
        x.fillStyle = 'rgba(255,255,255,' + f + ')';
        x.beginPath(); x.moveTo(a + w * 0.12, b + h); x.lineTo(a + w * 0.5, b); x.lineTo(a + w * 0.72, b); x.lineTo(a + w * 0.34, b + h); x.fill();
        x.beginPath(); x.moveTo(a + w * 0.44, b + h); x.lineTo(a + w * 0.82, b); x.lineTo(a + w * 0.88, b); x.lineTo(a + w * 0.5, b + h); x.fill();
      }
      for (var k = 0; k < 8; k++) (function (n) {
        cel(n, function () {
          x.fillStyle = '#efece4'; x.fillRect(0, 0, 256, 256);
          x.fillStyle = '#b9b3a6'; x.fillRect(10, 10, 236, 236);
          var g = x.createLinearGradient(0, 14, 0, 242), v = n % 4;
          g.addColorStop(0, ['#a9d3ee', '#8fc2e4', '#bcdcf0', '#7fb2d8'][v]);
          g.addColorStop(0.5, ['#6ba5d0', '#5b95c4', '#7db0d6', '#4f88b6'][v]);
          g.addColorStop(1, ['#41749e', '#3b6a94', '#4d80a8', '#325e86'][v]);
          x.fillStyle = g; x.fillRect(14, 14, 228, 228);
          if (n === 1 || n === 4 || n === 6) {
            x.fillStyle = 'rgba(246,238,220,.72)';
            x.beginPath(); x.moveTo(14, 14); x.lineTo(96, 14); x.quadraticCurveTo(80, 130, 46, 242); x.lineTo(14, 242); x.fill();
            x.beginPath(); x.moveTo(242, 14); x.lineTo(160, 14); x.quadraticCurveTo(176, 130, 210, 242); x.lineTo(242, 242); x.fill();
          }
          if (n === 2 || n === 7) {
            var ate = n === 2 ? 118 : 190;
            for (var i = 14; i < ate; i += 9) {
              x.fillStyle = '#e6e1d4'; x.fillRect(14, i, 228, 6.5);
              x.fillStyle = 'rgba(70,66,58,.4)'; x.fillRect(14, i + 6.5, 228, 2.5);
            }
          }
          reflexo(14, 14, 228, 228, n % 2 ? 0.17 : 0.25);
          x.fillStyle = 'rgba(24,40,58,.32)'; x.fillRect(14, 14, 228, 9); x.fillRect(14, 14, 7, 228);
          x.fillStyle = '#f4f1e9';
          x.fillRect(122, 12, 11, 232);
          if (n % 3 !== 2) x.fillRect(12, 84, 232, 9);
          if (n === 3 || n === 5) { x.fillRect(66, 92, 7, 152); x.fillRect(184, 92, 7, 152); }
        });
      })(k);
      for (var s = 0; s < 4; s++) (function (n) {
        cel(8 + n, function () {
          var i, j;
          x.fillStyle = '#3a3630'; x.fillRect(0, 0, 256, 256);
          var g = x.createLinearGradient(0, 10, 0, 246);
          g.addColorStop(0, '#6d5943'); g.addColorStop(0.35, '#d9bd8c'); g.addColorStop(1, '#8f7252');
          x.fillStyle = g; x.fillRect(10, 10, 236, 236);
          for (j = 0; j < 3; j++) {
            var y = 96 + j * 64;
            x.fillStyle = '#5c452f'; x.fillRect(16, y, 224, 7);
            for (i = 0; i < 11; i++) {
              var a = 24 + i * 20 + rn(-2, 2);
              if (n === 0) {
                x.fillStyle = pick(['#eef4f2', '#7cc4a0', '#e07a6a', '#86b4da', '#f0d27a']);
                var ha = rn(18, 38); x.fillRect(a, y - ha, 13, ha);
              } else if (n === 1) {
                x.fillStyle = pick(['#c98a45', '#b8742f', '#dba65c', '#a7622a']);
                x.beginPath(); x.ellipse(a + 6, y - 9, 11, 9, 0, 0, 7); x.fill();
              } else if (n === 2) {
                x.fillStyle = pick(['#e2632f', '#f0b428', '#6aa53c', '#c93d3d', '#f3d84e']);
                x.beginPath(); x.arc(a + 6, y - 9, 9, 0, 7); x.fill();
                x.beginPath(); x.arc(a + 14, y - 21, 7, 0, 7); x.fill();
              } else {
                x.fillStyle = pick(['#3f8fc4', '#e8584a', '#f2c65a', '#f4f0e6', '#54a884']);
                x.beginPath(); x.ellipse(a + 6, y - 24, 6, 24, 0, 0, 7); x.fill();
              }
            }
          }
          reflexo(10, 10, 236, 236, 0.15);
          x.fillStyle = 'rgba(20,16,12,.4)'; x.fillRect(10, 10, 236, 24);
        });
      })(s);
      cel(12, function () {
        x.fillStyle = '#a3a9ab'; x.fillRect(0, 0, 256, 256);
        for (var i = 0; i < 256; i += 12) {
          var g = x.createLinearGradient(0, i, 0, i + 12);
          g.addColorStop(0, '#c6cbcc'); g.addColorStop(0.65, '#9aa1a3'); g.addColorStop(1, '#666d70');
          x.fillStyle = g; x.fillRect(0, i, 256, 12);
        }
        for (i = 0; i < 24; i++) { x.fillStyle = 'rgba(94,72,50,.12)'; x.fillRect(rn(0, 240), rn(120, 200), rn(3, 10), rn(20, 56)); }
        x.fillStyle = '#4c5254'; x.fillRect(110, 226, 36, 10); x.fillRect(0, 0, 7, 256); x.fillRect(249, 0, 7, 256);
      });
      cel(13, function () {
        x.fillStyle = '#d8d4c9'; x.fillRect(0, 0, 256, 256);
        var g = x.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, '#6f9fc0'); g.addColorStop(1, '#2f536e');
        x.fillStyle = g; x.fillRect(16, 16, 106, 226); x.fillRect(134, 16, 106, 226);
        reflexo(16, 16, 224, 226, 0.18);
        x.fillStyle = '#c9a552'; x.fillRect(108, 112, 8, 42); x.fillRect(140, 112, 8, 42);
      });
      cel(14, function () {
        x.fillStyle = '#e4e6e3'; x.fillRect(0, 0, 256, 256);
        x.fillStyle = '#9ea4a4';
        for (var i = 26; i < 232; i += 17) x.fillRect(20, i, 150, 8);
        x.fillStyle = '#c2c7c5'; x.fillRect(188, 26, 48, 200);
      });
      cel(15, function () {
        x.fillStyle = '#6e4a2c'; x.fillRect(0, 0, 256, 256);
        for (var i = 0; i < 60; i++) { x.fillStyle = 'rgba(40,22,10,.13)'; x.fillRect(rn(0, 256), 0, rn(1, 4), 256); }
        x.strokeStyle = '#4a2f1a'; x.lineWidth = 8;
        x.strokeRect(26, 24, 88, 92); x.strokeRect(142, 24, 88, 92); x.strokeRect(26, 138, 88, 96); x.strokeRect(142, 138, 88, 96);
        x.fillStyle = '#d0a94e'; x.beginPath(); x.arc(128, 128, 9, 0, 7); x.fill();
      });
    }, true);
    tVidros.anisotropy = 8;
    function uvCel(k) {
      var c = k % 4, r = Math.floor(k / 4), e = 0.003;
      return [c / 4 + e, 1 - (r + 1) / 4 + e, (c + 1) / 4 - e, 1 - r / 4 - e];
    }

    var shops = [['LANCHES', '#fff0c0', '#b3361e'], ['BANCA DE JORNAL', '#e8f3e0', '#2d6a3a'],
      ['MERCEARIA', '#f5e9c8', '#8a3a2a'], ['SORVETERIA', '#ffe3ee', '#c0356a'],
      ['BAR DO ZÉ', '#2c3e50', '#ffd36a'], ['PÃO & CAFÉ', '#8a5a34', '#fff2d8'],
      ['FARMÁCIA', '#f4f7f4', '#1c8a4a'], ['HOTEL ATLÂNTICO', '#f1ebe0', '#1f3d66'],
      ['RESTAURANTE', '#1f2f3a', '#f0e6d0'], ['LOJA DE SURF', '#cfe9f5', '#0e5a85'],
      ['KIOSQUE COPACABANA', '#f3f7fa', '#2a5c8a'], ['CAFÉ', '#fbefe0', '#6b3d1f']];

    // atlas: 12 letreiros, 2 placas de rua, proibido estacionar,
    // bandeira do Brasil e pano vermelho
    var tPlacas = CT(1024, 1024, function (x) {
      function letreiro(px, py, w, h, t, bg, fg) {
        x.save(); x.translate(px, py);
        x.fillStyle = bg; x.fillRect(0, 0, w, h);
        var g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.14)');
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.strokeStyle = fg; x.lineWidth = 4; x.strokeRect(7, 7, w - 14, h - 14);
        x.lineWidth = 1.5; x.strokeRect(13, 13, w - 26, h - 26);
        var s = h * 0.56;
        x.font = 'bold ' + s + 'px Arial';
        while (x.measureText(t).width > w - 56 && s > 8) { s -= 2; x.font = 'bold ' + s + 'px Arial'; }
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillStyle = 'rgba(0,0,0,.24)'; x.fillText(t, w / 2 + 2, h / 2 + 5);
        x.fillStyle = fg; x.fillText(t, w / 2, h / 2 + 2);
        x.restore();
      }
      shops.forEach(function (s, i) { letreiro((i % 2) * 512, Math.floor(i / 2) * 96, 512, 96, s[0], s[1], s[2]); });
      letreiro(0, 576, 512, 128, 'RUA BARATA RIBEIRO', '#1d3f9a', '#ffffff');
      letreiro(512, 576, 512, 128, 'RUA COPACABANA · 22040-001', '#1d3f9a', '#ffffff');
      // proibido estacionar
      x.save(); x.translate(128, 832);
      x.fillStyle = '#f2f2ee'; x.beginPath(); x.arc(0, 0, 122, 0, 7); x.fill();
      x.fillStyle = '#1f4fa8'; x.beginPath(); x.arc(0, 0, 112, 0, 7); x.fill();
      x.strokeStyle = '#cf2f2b'; x.lineWidth = 25;
      x.beginPath(); x.arc(0, 0, 99, 0, 7); x.stroke();
      x.beginPath(); x.moveTo(-68, -68); x.lineTo(68, 68); x.stroke();
      x.restore();
      // bandeira
      x.save(); x.translate(260, 708);
      x.fillStyle = '#1b9348'; x.fillRect(0, 0, 320, 224);
      x.fillStyle = '#f5d02c';
      x.beginPath(); x.moveTo(160, 20); x.lineTo(296, 112); x.lineTo(160, 204); x.lineTo(24, 112); x.fill();
      x.fillStyle = '#1f3c94'; x.beginPath(); x.arc(160, 112, 53, 0, 7); x.fill();
      x.save(); x.beginPath(); x.arc(160, 112, 53, 0, 7); x.clip();
      x.strokeStyle = '#f4f6f4'; x.lineWidth = 9; x.beginPath(); x.arc(134, 214, 110, 0, 7); x.stroke();
      x.fillStyle = '#ffffff';
      for (var i = 0; i < 15; i++) { x.beginPath(); x.arc(160 + rn(-38, 38), 128 + rn(-4, 28), rn(1, 2.3), 0, 7); x.fill(); }
      x.restore(); x.restore();
      x.fillStyle = '#d2342d'; x.fillRect(600, 708, 96, 96);
    }, true);
    tPlacas.anisotropy = 8;
    function uvPx(a, b, w, h) { return [a / 1024, 1 - (b + h) / 1024, (a + w) / 1024, 1 - b / 1024]; }
    var UV_BANDEIRA = uvPx(262, 710, 316, 220), UV_VERMELHO = uvPx(610, 718, 70, 70);

    var tEstrela = CT(32, 32, function (x) {
      var g = x.createRadialGradient(16, 16, 0, 16, 16, 15);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,250,.6)'); g.addColorStop(1, 'rgba(255,255,250,0)');
      x.fillStyle = g; x.fillRect(0, 0, 32, 32);
      x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(1, 15, 30, 2); x.fillRect(15, 7, 2, 18);
    }, true);

    // ---------- materiais compartilhados ----------
    function vento(m, ft, fe) {
      var par = { value: new T.Vector2(ft, fe) };
      m.onBeforeCompile = function (s) {
        s.uniforms.uTempo = uTempo;
        s.uniforms.uVento = par;
        s.vertexShader = 'attribute float aBal;\nuniform float uTempo;\nuniform vec2 uVento;\n' +
          s.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n' +
            'float fv = uTempo * uVento.x + (position.x + position.z * 0.6) * uVento.y + position.y * 0.8;\n' +
            'transformed += vec3(sin(fv) * 0.5, sin(fv * 0.7 + 1.3) * 0.28, cos(fv * 0.9) * 0.9) * aBal;\n');
      };
      return m;
    }
    function lamb(o) { return new T.MeshLambertMaterial(Object.assign({ vertexColors: true }, o || {})); }
    function basi(o) { return new T.MeshBasicMaterial(o); }
    function decal(o) {
      return basi(Object.assign({
        transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      }, o));
    }
    var mCor = lamb();
    var mBrilho = new T.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x4a5660 });
    var mPano = vento(lamb({ side: T.DoubleSide }), 1.7, 0.9);
    var mFolha = vento(lamb({ map: tFolha, alphaTest: 0.38, side: T.DoubleSide }), 1.25, 0.55);
    var mBandeira = vento(lamb({ map: tPlacas, side: T.DoubleSide }), 3.6, 4.2);
    var mMato = lamb({ map: tMato });
    var mReboco = lamb({ map: tReboco, emissive: 0x1a1814 });
    var mVidro = lamb({ map: tVidros, emissive: 0x14181c });
    var mPlaca = lamb({ map: tPlacas, alphaTest: 0.5, emissive: 0x181818 });
    var mGrade = lamb({ map: tGrade, transparent: true, depthWrite: false, side: T.DoubleSide });
    var mRede = lamb({ map: tRede, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.8 });
    var mLuz = basi({ vertexColors: true });

    // ---------- lotes: fusao de geometria por material ----------
    var lotes = [];
    function Lote(mat, ordem, bal, avulso) {
      var l = { mat: mat, ordem: ordem || 0, bal: !!bal, p: [], n: [], u: [], c: [], b: [], i: [] };
      if (!avulso) lotes.push(l);
      return l;
    }
    function geometria(l) {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(l.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(l.n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(l.u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(l.c, 3));
      if (l.bal) g.setAttribute('aBal', new T.Float32BufferAttribute(l.b, 1));
      g.setIndex(l.i);
      return g;
    }
    function fixa(o) { o.updateMatrix(); o.matrixAutoUpdate = false; root.add(o); return o; }

    var L = {
      fundo: Lote(mCor), morro: Lote(mMato),
      orla: Lote(mCor), praia: Lote(mCor), rua: Lote(mCor), pred: Lote(mCor),
      brPraia: Lote(mBrilho), carros: Lote(mBrilho),
      panoPraia: Lote(mPano, 0, true), panoPred: Lote(mPano, 0, true),
      folhaPraia: Lote(mFolha, 0, true), folhaRua: Lote(mFolha, 0, true),
      bandPraia: Lote(mBandeira, 0, true), bandPred: Lote(mBandeira, 0, true),
      moita: Lote(mMato), matoPred: Lote(mMato),
      reboco: Lote(mReboco), vidro: Lote(mVidro), placa: Lote(mPlaca),
      grade: Lote(mGrade, -3), rede: Lote(mRede, -3), luz: Lote(mLuz),
      sombra: Lote(decal({ map: tMancha, color: 0x1c1a24, opacity: 0.42 }), -7),
      pegada: Lote(decal({ map: tPegada, color: 0x8a6d3e, opacity: 0.36 }), -7),
      risco: Lote(decal({ map: tMancha, color: 0xeef8f8, opacity: 0.5 }), -6)
    };

    var PAI = new T.Matrix4();
    var EU = new T.Euler(), QT = new T.Quaternion(), V = new T.Vector3(), NV = new T.Vector3();
    var DV = new T.Vector3(), UP = new T.Vector3(0, 1, 0), TC = new T.Color();
    function grupo(x, y, z, ry, s, fn, rx, rz) {
      var antes = PAI;
      var m = new T.Matrix4().compose(new T.Vector3(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(s, s, s));
      PAI = antes.clone().multiply(m);
      fn();
      PAI = antes;
    }
    function vert(l, x, y, z, nx, ny, nz, u, v, c, b) {
      var e = PAI.elements;
      l.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
      var a = e[0] * nx + e[4] * ny + e[8] * nz, d = e[1] * nx + e[5] * ny + e[9] * nz, f = e[2] * nx + e[6] * ny + e[10] * nz;
      var m = Math.sqrt(a * a + d * d + f * f) || 1;
      l.n.push(a / m, d / m, f / m);
      l.u.push(u, v);
      l.c.push(c.r, c.g, c.b);
      if (l.bal) l.b.push(b || 0);
      return l.p.length / 3 - 1;
    }
    // coloca uma geometria-molde; escurece de leve a base (AO falso)
    function poeQ(l, g, x, y, z, sx, sy, sz, c, q, b) {
      var P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      var fn = typeof c === 'function', cc = fn ? null : cor(c), base = l.p.length / 3, k;
      for (k = 0; k < P.count; k++) {
        var px = P.getX(k), py = P.getY(k), pz = P.getZ(k);
        V.set(px * sx, py * sy, pz * sz).applyQuaternion(q);
        NV.set(N.getX(k) / sx, N.getY(k) / sy, N.getZ(k) / sz).normalize().applyQuaternion(q);
        TC.copy(fn ? c(px, py, pz) : cc).multiplyScalar(0.84 + 0.16 * lim(py + 0.5, 0, 1));
        vert(l, V.x + x, V.y + y, V.z + z, NV.x, NV.y, NV.z, U ? U.getX(k) : 0, U ? U.getY(k) : 0, TC, b);
      }
      if (g.index) for (k = 0; k < g.index.count; k++) l.i.push(base + g.index.getX(k));
      else for (k = 0; k < P.count; k++) l.i.push(base + k);
    }
    function poe(l, g, x, y, z, sx, sy, sz, c, rx, ry, rz, b) {
      EU.set(rx || 0, ry || 0, rz || 0);
      QT.setFromEuler(EU);
      poeQ(l, g, x, y, z, sx, sy, sz, c, QT, b);
    }
    var G = {
      cx: new T.BoxGeometry(1, 1, 1),
      cil: new T.CylinderGeometry(0.5, 0.5, 1, 12),
      cil6: new T.CylinderGeometry(0.5, 0.5, 1, 6),
      oito: new T.CylinderGeometry(0.5, 0.5, 1, 8),
      afina: new T.CylinderGeometry(0.3, 0.5, 1, 8),
      esf: new T.SphereGeometry(0.5, 12, 8),
      esfB: new T.SphereGeometry(0.5, 7, 5),
      oct: new T.OctahedronGeometry(0.5, 0),
      toro: new T.TorusGeometry(0.5, 0.032, 5, 20),
      boia: new T.TorusGeometry(0.5, 0.13, 6, 16),
      moita: new T.SphereGeometry(0.5, 10, 7)
    };
    (function () {
      var P = G.moita.attributes.position;
      for (var i = 0; i < P.count; i++) {
        var x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        var k = 0.78 + 0.46 * ruido(x * 7 + 20, (y + z) * 7 + 40);
        P.setXYZ(i, x * k, y * k, z * k);
      }
      G.moita.computeVertexNormals();
    })();
    function caixa(l, x, y, z, w, h, d, c, rx, ry, rz) { poe(l, G.cx, x, y, z, w, h, d, c, rx, ry, rz); }
    function tubo(l, a, b, r, c, g) {
      DV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      var m = DV.length();
      QT.setFromUnitVectors(UP, DV.multiplyScalar(1 / m));
      poeQ(l, g || G.cil6, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r * 2, m, r * 2, c, QT);
    }
    var UV0 = [0, 0, 1, 1];
    function quad(l, a, b, c, d, uv, co, bl) {
      var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
      var nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, k = cor(co);
      uv = uv || UV0;
      var i = vert(l, a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1], k, bl);
      vert(l, b[0], b[1], b[2], nx, ny, nz, uv[2], uv[1], k, bl);
      vert(l, c[0], c[1], c[2], nx, ny, nz, uv[2], uv[3], k, bl);
      vert(l, d[0], d[1], d[2], nx, ny, nz, uv[0], uv[3], k, bl);
      l.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    // painel vertical virado para +z local
    function painel(l, x, y, z, w, h, uv, co) {
      quad(l, [x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], uv, co || BRANCO);
    }
    // bloco com UV em metros (frente, lados e topo)
    function bloco(l, x0, x1, y0, y1, z0, z1, e, c) {
      quad(l, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0 / e, y0 / e, x1 / e, y1 / e], c);
      quad(l, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [z0 / e, y0 / e, z1 / e, y1 / e], c);
      quad(l, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [z0 / e, y0 / e, z1 / e, y1 / e], c);
      quad(l, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [x0 / e, z0 / e, x1 / e, z1 / e], c);
    }
    // pano com segmentos, solto na ponta
    function pano(l, x, y, z, w, h, uv, n, forca) {
      var base = l.p.length / 3, i;
      for (i = 0; i <= n; i++) {
        var t = i / n, u = uv[0] + (uv[2] - uv[0]) * t;
        vert(l, x + w * t, y - h / 2, z, 0, 0, 1, u, uv[1], BRANCO, t * forca);
        vert(l, x + w * t, y + h / 2, z, 0, 0, 1, u, uv[3], BRANCO, t * forca);
      }
      for (i = 0; i < n; i++) {
        var a = base + i * 2;
        l.i.push(a, a + 2, a + 3, a, a + 3, a + 1);
      }
    }
    // cobertura em gomos (guarda-sol e telhado de quiosque)
    function gomos(l, x, y, z, R, h, n, cs, babado, curva, bal) {
      for (var k = 0; k < n; k++) {
        var c = cor(cs[k % cs.length]), base = l.p.length / 3, r, s;
        for (r = 0; r <= 5; r++) {
          var t = Math.min(1, r / 4), aba = r === 5;
          for (s = 0; s < 3; s++) {
            var a = (k + s / 2) * PI * 2 / n, m = s === 1;
            var rr = R * Math.max(t, 0.015) * (m ? 0.985 : 1) * (aba ? 1.012 : 1);
            var yy = y + h * (1 - Math.pow(t, curva)) - (m ? 0.035 * t * R : 0) - (aba ? babado * (m ? 1.3 : 0.85) : 0);
            var inc = aba ? 6 : h * curva * Math.pow(Math.max(t, 0.05), curva - 1) / R;
            TC.copy(c).multiplyScalar(aba ? 0.88 : 1 - 0.1 * t + (m ? 0.03 : 0));
            vert(l, x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr, Math.cos(a) * inc, 1, Math.sin(a) * inc, 0, 0, TC,
              aba ? bal : bal * 0.25 * t * t * t);
          }
        }
        for (r = 0; r < 5; r++) for (s = 0; s < 2; s++) {
          var A = base + r * 3 + s;
          l.i.push(A, A + 1, A + 4, A, A + 4, A + 3);
        }
      }
    }

    // ---------- relevo ----------
    function rampa(z) { return -0.045 * Math.max(0, -14.5 - z); }
    function areiaY(x, z) {
      var m = suave(-2.95, -5, z) * (1 - suave(-12.5, -16, z));
      return -0.02 + m * (fbm(x * 0.22, z * 0.3) - 0.5) * 0.12 + rampa(z);
    }
    function chao(x, z) {
      if (z < -2.95) return areiaY(x, z);
      if (z > 2.97 && z < 7.55) return -0.12;
      return 0;
    }
    function decalque(l, x, z, w, d, rot, u0, u1) {
      var base = l.p.length / 3, c = Math.cos(rot || 0), s = Math.sin(rot || 0), i, j;
      for (j = 0; j < 3; j++) for (i = 0; i < 3; i++) {
        var a = (i / 2 - 0.5) * w, b = (0.5 - j / 2) * d;
        var X = x + a * c + b * s, Z = z - a * s + b * c;
        vert(l, X, chao(X, Z) + 0.018, Z, 0, 1, 0, u0 + (u1 - u0) * i / 2, j / 2, BRANCO);
      }
      for (j = 0; j < 2; j++) for (i = 0; i < 2; i++) {
        var q = base + j * 3 + i;
        l.i.push(q, q + 1, q + 4, q, q + 4, q + 3);
      }
    }
    function sombra(x, z, w, d, rot) { decalque(L.sombra, x, z, w, d, rot, 0, 0.5); }

    // malha em faixas ao longo da orla (zs decrescente)
    function malha(mat, x0, x1, nx, zs, fy, fuv, fc, fdz) {
      var p = [], n = [], u = [], c = [], id = [], r, k, e = 0.25;
      for (r = 0; r < zs.length; r++) for (k = 0; k <= nx; k++) {
        var x = x0 + (x1 - x0) * k / nx, z = zs[r], y = fy(x, z);
        var dx = (fy(x + e, z) - fy(x - e, z)) / (2 * e), dz = (fy(x, z + e) - fy(x, z - e)) / (2 * e);
        if (Math.abs(dz) > 0.5) dz = 0;
        var m = Math.sqrt(dx * dx + dz * dz + 1), q = fuv(x, z), co = fc ? fc(x, z) : BRANCO;
        p.push(x, y, z + (fdz ? fdz(x) : 0)); n.push(-dx / m, 1 / m, -dz / m);
        u.push(q[0], q[1]); c.push(co.r, co.g, co.b);
      }
      for (r = 0; r < zs.length - 1; r++) for (k = 0; k < nx; k++) {
        var a = r * (nx + 1) + k, d = a + nx + 1;
        id.push(a, a + 1, d + 1, a, d + 1, d);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.setIndex(id);
      return new T.Mesh(g, mat);
    }
    function faixas(a, b, n) { var r = []; for (var i = 0; i <= n; i++) r.push(a + (b - a) * i / n); return r; }
    function plano(y) { return function () { return y; }; }

    // ============================================================
    // CEU
    // ============================================================
    var ceu = new T.Mesh(new T.SphereGeometry(180, 32, 20),
      basi({ map: tCeu, side: T.BackSide, fog: false, depthWrite: false }));
    ceu.renderOrder = -10;
    fixa(ceu);
    var sol = new T.Sprite(new T.SpriteMaterial({ map: tSol, transparent: true, opacity: 0.92, fog: false, depthWrite: false }));
    sol.position.set(-89, 127, 64);
    sol.scale.set(38, 38, 1);
    sol.renderOrder = -9.5;
    fixa(sol);

    var mNuvem = basi({ map: tNuvens, vertexColors: true, transparent: true, opacity: 0.94, fog: false, depthWrite: false });
    function camadaNuvens(n, R, y0, y1, w0, w1, tinta, ordem) {
      var l = Lote(mNuvem, 0, false, true);
      for (var i = 0; i < n; i++) {
        var a = (i + rn(-0.32, 0.32)) / n * PI * 2, w = rn(w0, w1), h = w * 0.5 * rn(0.78, 1.05), y = rn(y0, y1);
        var k = i % 4, u = (k % 2) / 2, v = 1 - (Math.floor(k / 2) + 1) / 2;
        var uv = rn(0, 1) > 0.5 ? [u + 0.004, v + 0.004, u + 0.496, v + 0.496] : [u + 0.496, v + 0.004, u + 0.004, v + 0.496];
        var cx = Math.sin(a) * R, cz = -Math.cos(a) * R, rx = Math.cos(a) * w / 2, rz = Math.sin(a) * w / 2;
        quad(l, [cx - rx, y - h / 2, cz - rz], [cx + rx, y - h / 2, cz + rz],
          [cx + rx, y + h / 2, cz + rz], [cx - rx, y + h / 2, cz - rz], uv, tom(tinta, 0.02));
      }
      var m = new T.Mesh(geometria(l), mNuvem);
      m.renderOrder = ordem;
      m.frustumCulled = false;
      root.add(m);
      return m;
    }
    var nuvemLonge = camadaNuvens(15, 174, 20, 44, 30, 58, '#e6eff7', -9);
    var nuvemPerto = camadaNuvens(10, 164, 56, 104, 62, 104, '#fbfcfd', -8.5);

    // ============================================================
    // MORROS E CIDADE DISTANTE
    // ============================================================
    function raioMorro(H, th) {
      return 1 + 0.17 * Math.sin(2 * th + H.s) + 0.1 * Math.sin(3 * th + H.s * 1.7) + 0.055 * Math.sin(5 * th + H.s * 2.3);
    }
    function alturaMorro(H, x, z) {
      var dx = (x - H.x) / H.rx, dz = (z - H.z) / H.rz;
      var q = Math.sqrt(dx * dx + dz * dz) / raioMorro(H, Math.atan2(dz, dx));
      if (q >= 1) return -1.2;
      var b = Math.pow(1 - Math.pow(q, H.a), H.b);
      return H.h * b * (0.8 + 0.4 * fbm(x * H.f + H.s, z * H.f)) - 1.2;
    }
    function morro(H) {
      var l = L.morro, NR = H.nr || 16, NS = H.ns || 44, base = l.p.length / 3, i, j, e = 0.5;
      for (i = 0; i <= NR; i++) for (j = 0; j <= NS; j++) {
        var q = i / NR, th = -PI / 2 + j / NS * PI * 2, R = raioMorro(H, th);
        var x = H.x + Math.cos(th) * H.rx * R * q, z = H.z + Math.sin(th) * H.rz * R * q;
        var y = alturaMorro(H, x, z);
        var gx = (alturaMorro(H, x + e, z) - alturaMorro(H, x - e, z)) / (2 * e);
        var gz = (alturaMorro(H, x, z + e) - alturaMorro(H, x, z - e)) / (2 * e);
        var inc = Math.sqrt(gx * gx + gz * gz), n1 = fbm(x * 0.16 + 9, z * 0.16 + y * 0.1), n2 = ruido(x * 0.6, y * 0.6 + z * 0.4);
        var c = mescla('#2f6e35', '#7fae55', lim(n1 * 1.25 - 0.12, 0, 1));
        var pedra = suave(H.ped, H.ped + 0.9, inc + n2 * 0.5) * 0.9;
        pedra = Math.max(pedra, suave(H.topo, H.topo + 0.16, (y + 1.2) / H.h + (n2 - 0.5) * 0.22) * 0.85);
        c.lerp(mescla('#7d7367', '#b3a694', n2), pedra);
        if (H.praia) c.lerp(cor('#dccb9f'), 1 - suave(0.2, 1.1, y));
        c.lerp(cor('#8db6d2'), H.az);
        vert(l, x, y, z, -gx, 1, -gz, x * 0.07, (z + y * 1.4) * 0.07, c);
      }
      for (i = 0; i < NR; i++) for (j = 0; j < NS; j++) {
        var A = base + i * (NS + 1) + j, B = A + NS + 1;
        l.i.push(A, A + 1, B + 1, A, B + 1, B);
      }
      return H;
    }
    // cordilheira azulada
    morro({ x: -62, z: -148, rx: 46, rz: 17, h: 21, a: 1.5, b: 1.2, f: 0.09, s: 1.3, ped: 9, topo: 2, az: 0.5, nr: 10, ns: 36 });
    morro({ x: -4, z: -156, rx: 56, rz: 14, h: 11, a: 1.6, b: 1.1, f: 0.1, s: 4.1, ped: 9, topo: 2, az: 0.58, nr: 9, ns: 36 });
    morro({ x: 50, z: -150, rx: 48, rz: 17, h: 26, a: 1.35, b: 1.3, f: 0.08, s: 2.2, ped: 9, topo: 2, az: 0.5, nr: 10, ns: 36 });
    morro({ x: 104, z: -122, rx: 42, rz: 20, h: 33, a: 1.4, b: 1.25, f: 0.08, s: 5.4, ped: 3, topo: 0.9, az: 0.4, nr: 10, ns: 36 });
    morro({ x: -112, z: -112, rx: 40, rz: 22, h: 28, a: 1.4, b: 1.2, f: 0.08, s: 0.6, ped: 3, topo: 0.9, az: 0.4, nr: 10, ns: 36 });
    // pao de acucar, morro vizinho e ponta baixa
    morro({ x: -46, z: -120, rx: 13.5, rz: 12, h: 35, a: 3.1, b: 0.85, f: 0.07, s: 3.0, ped: 1.5, topo: 1.3, az: 0.2, nr: 22, ns: 48 });
    morro({ x: -25, z: -121, rx: 17, rz: 12, h: 15.5, a: 2.2, b: 1.0, f: 0.1, s: 1.9, ped: 1.9, topo: 1.2, az: 0.22 });
    morro({ x: -71, z: -114, rx: 18, rz: 12, h: 11, a: 1.9, b: 1.0, f: 0.12, s: 5.0, ped: 2, topo: 1.2, az: 0.2 });
    // dois picos a direita
    morro({ x: 34, z: -128, rx: 15, rz: 12, h: 27, a: 1.9, b: 1.15, f: 0.08, s: 2.7, ped: 1.9, topo: 0.74, az: 0.26, nr: 18 });
    // morro com as casinhas
    var mCasas = morro({ x: 62, z: -94, rx: 34, rz: 21, h: 35, a: 1.55, b: 1.15, f: 0.08, s: 0.9, ped: 2.6, topo: 0.72, az: 0.08, nr: 22, ns: 56 });
    // morros que fecham as duas pontas da praia
    morro({ x: -113, z: -28, rx: 42, rz: 38, h: 39, a: 1.7, b: 1.1, f: 0.07, s: 2.4, ped: 1.8, topo: 0.76, az: 0.05, nr: 20, ns: 52 });
    morro({ x: 115, z: -24, rx: 42, rz: 38, h: 35, a: 1.6, b: 1.15, f: 0.07, s: 4.6, ped: 1.8, topo: 0.76, az: 0.05, nr: 20, ns: 52 });
    // terra plana da cidade distante
    var orlaD = morro({ x: 56, z: -76, rx: 41, rz: 8, h: 2.7, a: 6, b: 0.5, f: 0.1, s: 1.1, ped: 9, topo: 9, az: 0.06, praia: true, nr: 10 });
    var orlaE = morro({ x: -66, z: -100, rx: 31, rz: 7, h: 2.6, a: 6, b: 0.5, f: 0.1, s: 3.3, ped: 9, topo: 9, az: 0.14, praia: true, nr: 10 });

    (function () {
      var i, cs = ['#e8d9c0', '#d79a78', '#e9e4da', '#a9c4d2', '#c9d3a2', '#e2b85e', '#c9705a', '#8fb6a4', '#efe0b8'];
      for (i = 0; i < 175; i++) {
        var th = rn(0.12, 0.88) * PI, q = Math.sqrt(rn(0.1, 0.82)), R = raioMorro(mCasas, th);
        var x = mCasas.x + Math.cos(th) * mCasas.rx * R * q, z = mCasas.z + Math.sin(th) * mCasas.rz * R * q;
        var y = alturaMorro(mCasas, x, z);
        if (y < 1 || y > 21) continue;
        var w = rn(1.3, 2.7), h = rn(1.4, 3.1), d = rn(1.5, 2.5), c = tom(pick(cs), 0.08);
        caixa(L.fundo, x, y + h * 0.36, z, w, h, d, c, 0, rn(-0.25, 0.25));
        caixa(L.fundo, x, y + h * 0.88, z, w * 1.08, 0.12, d * 1.08, mescla(c, '#8a7a6c', 0.5));
        painel(L.fundo, x - w * 0.2, y + h * 0.5, z + d / 2 + 0.22, w * 0.2, h * 0.24, null, '#4d5f6c');
        if (w > 1.9) painel(L.fundo, x + w * 0.2, y + h * 0.5, z + d / 2 + 0.22, w * 0.2, h * 0.24, null, '#4d5f6c');
      }
      function cidade(H, n, hz) {
        for (i = 0; i < n; i++) {
          var x = H.x + H.rx * rn(-0.8, 0.8), z = H.z + H.rz * rn(-0.55, 0.3), y = alturaMorro(H, x, z);
          if (y < 0.4) continue;
          var w = rn(2.2, 4.4), h = rn(3.5, 12), d = rn(2.4, 3.6);
          var c = mescla(pick(['#f0e8dc', '#f2dfae', '#ecebe6', '#dde3e8', '#ead3c6']), '#a9c9de', hz);
          caixa(L.fundo, x, y + h / 2 - 0.4, z, w, h, d, c);
          caixa(L.fundo, x + w * 0.15, y + h - 0.1, z, w * 0.4, 0.9, d * 0.5, mescla(c, '#9aa4ac', 0.3));
          for (var f = 1.1; f < h - 1; f += 1.45) {
            painel(L.fundo, x, y + f, z + d / 2 + 0.05, w * 0.82, 0.55, null, mescla('#6f93ae', c, 0.25));
          }
        }
      }
      cidade(orlaD, 38, 0.18);
      cidade(orlaE, 24, 0.34);
    })();

    // ============================================================
    // CHAO: calcadao, rua, calcada, meio-fio e areia
    // ============================================================
    function varia(f, forca) {
      return function (x, z) { var k = 1 - forca * fbm(x * f + 31, z * f * 1.6 + 5); return new T.Color(k, k, k * 0.992); };
    }
    var pisoVar = varia(0.17, 0.17);
    var piso = malha(new T.MeshPhongMaterial({ map: tOnda, vertexColors: true, shininess: 24, specular: 0x24231f }),
      -120, 120, 160, faixas(2.89, -2.89, 8), plano(0),
      function (x, z) { return [x / 7.2, (2.89 - z) / 5.78]; },
      function (x, z) { return pisoVar(x, z).multiplyScalar(1 - 0.12 * suave(2.2, 2.89, Math.abs(z))); });
    piso.receiveShadow = true; fixa(piso);
    var rua = malha(lamb({ map: tAsfalto }), -120, 120, 70, faixas(7.55, 2.97, 4), plano(-0.12),
      function (x, z) { return [x / 9.2, (7.55 - z) / 4.58]; }, varia(0.13, 0.22));
    rua.receiveShadow = true; fixa(rua);
    var calcada = malha(lamb({ map: tCalcada }), -120, 120, 70, faixas(10.6, 7.63, 3), plano(0),
      function (x, z) { return [x / 3, (10.6 - z) / 3]; }, varia(0.2, 0.24));
    calcada.receiveShadow = true; fixa(calcada);

    (function () {
      function meioFio(z, y, h, d, c) {
        for (var x = -42; x < 42; x += 1.4) {
          caixa(L.orla, x + 0.7, y - h / 2, z, 1.385, h, d, tom(c, 0.07));
        }
        caixa(L.orla, -81, y - h / 2, z, 78, h, d, c);
        caixa(L.orla, 81, y - h / 2, z, 78, h, d, c);
      }
      meioFio(2.95, 0.004, 0.16, 0.13, '#bdb8ac');
      meioFio(7.59, 0.012, 0.17, 0.14, '#bdb8ac');
      meioFio(-2.97, 0.055, 0.24, 0.17, '#cbc4b4');
      // bueiros
      [-15, 9.5, 21, -30, 38].forEach(function (x) {
        poe(L.orla, G.cil, x, -0.117, 5.0, 0.66, 0.02, 0.66, '#3a3b40');
        poe(L.orla, G.cil, x, -0.113, 5.0, 0.5, 0.02, 0.5, '#4b4c52');
        caixa(L.orla, x, -0.108, 5.0, 0.42, 0.015, 0.04, '#2c2d31');
        caixa(L.orla, x, -0.108, 5.0, 0.04, 0.015, 0.42, '#2c2d31');
      });
    })();

    var areia = malha(lamb({ map: tAreia }), -120, 120, 100, faixas(-2.95, -27, 27), areiaY,
      function (x, z) { return [x / 4.3, z / 4.3]; },
      function (x, z) {
        var n = fbm(x * 0.12 + 3, z * 0.2), m = suave(-16.1 + (fbm(x * 0.2, 8) - 0.5) * 2.4, -18.7, z);
        var k = 0.9 + 0.17 * n;
        return new T.Color(k, k * 0.992, k * 0.97).lerp(new T.Color(0.52, 0.5, 0.52), m * 0.85);
      });
    areia.receiveShadow = true; fixa(areia);
    var espelho = malha(decal({ map: tEspelho, color: 0xbfe0f2, opacity: 0.42 }), -120, 120, 40, faixas(-16.6, -20.4, 4),
      function (x, z) { return rampa(z) - 0.006; }, function (x, z) { return [x, (-16.6 - z) / 3.8]; });
    espelho.renderOrder = -6;
    fixa(espelho);

    // ============================================================
    // MAR, ESPUMA E BRILHO
    // ============================================================
    var NXM = 44, zsM = [], passo = 0.85, zz = -18.2;
    while (zz > -235) { zsM.push(zz); if (zz < -42) passo *= 1.28; zz -= passo; }
    zsM.push(-236);
    var mar = malha(new T.MeshPhongMaterial({ map: tAgua, vertexColors: true, shininess: 70, specular: 0x3a6478 }),
      -180, 180, NXM, zsM, plano(NIVEL),
      function (x, z) { return [x / 8.5, z / 8.5]; },
      function (x, z) {
        var v = (fbm(x * 0.05, z * 0.09) - 0.5) * 0.24;
        var c = mescla('#8fe6d6', '#35c6c8', suave(-19.5, -28, z));
        c.lerp(cor('#169cbc'), suave(-28, -54, z + v * 50));
        c.lerp(cor('#1c70ac'), suave(-54, -125, z + v * 70));
        return c.multiplyScalar(1 + v);
      });
    mar.frustumCulled = false;
    fixa(mar);
    var marP = mar.geometry.attributes.position, marN = mar.geometry.attributes.normal;
    if (T.DynamicDrawUsage && marP.setUsage) { marP.setUsage(T.DynamicDrawUsage); marN.setUsage(T.DynamicDrawUsage); }

    function curva(x, k) { return Math.sin(x * 0.06 + k * 2.1) * 1.3 + Math.sin(x * 0.17 + k) * 0.35; }
    var curvas = [], cristas = [], ck, cc2;
    for (ck = 0; ck < 3; ck++) {
      curvas.push([]);
      for (cc2 = 0; cc2 <= NXM; cc2++) curvas[ck].push(curva(-180 + 360 * cc2 / NXM, ck));
      (function (k) {
        var m = malha(decal({ map: tEspuma, color: 0xeef6f6, opacity: 0.8 }), -120, 120, 70, [0.85, 0.4, 0, -0.5, -1.4],
          function (x, z) { return Math.exp(-z * z / 1.2); },
          function (x, z) { return [x / [15, 19, 12.5][k] + k * 0.37, (0.85 - z) / 2.25]; }, null,
          function (x) { return curva(x, k); });
        m.renderOrder = -5;
        m.frustumCulled = false;
        root.add(m);
        cristas.push({ m: m, z: 0, h: 0 });
      })(ck);
    }
    function faixaEspuma(rep, des, op) {
      var m = malha(decal({ map: tEspuma, color: 0xf0f7f6, opacity: op }), -120, 120, 60, faixas(-17.9, -24, 8),
        function (x, z) { return Math.max(rampa(z) - 0.02, NIVEL) + 0.05; },
        function (x, z) { return [x / rep + des, (-17.9 - z) / 6.1]; });
      m.renderOrder = -5;
      m.frustumCulled = false;
      root.add(m);
      return m;
    }
    var espuma1 = faixaEspuma(13, 0, 0.92), espuma2 = faixaEspuma(17.3, 0.41, 0.6);

    (function () {
      for (var i = 0; i < 46; i++) {
        var x = rn(-85, 85), z = rn(-100, -34), w = rn(3, 11), d = rn(0.25, 0.6), y = NIVEL + 0.17;
        quad(L.risco, [x - w / 2, y, z + d], [x + w / 2, y, z + d], [x + w / 2, y, z - d], [x - w / 2, y, z - d], [0, 0, 0.5, 1], BRANCO);
      }
    })();

    var brilho = (function () {
      var n = 170, p = [], f = [];
      for (var i = 0; i < n; i++) {
        var z = -25 - 95 * Math.pow(rn(0, 1), 1.4);
        p.push(rn(-1, 1) * (26 - z * 0.62), NIVEL + 0.2, z);
        f.push(rn(0, 6.28));
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('aFase', new T.Float32BufferAttribute(f, 1));
      var m = new T.PointsMaterial({ map: tEstrela, color: 0xfffaea, size: 0.85, sizeAttenuation: true, transparent: true, opacity: 0.72, depthWrite: false });
      m.onBeforeCompile = function (s) {
        s.uniforms.uTempo = uTempo;
        s.vertexShader = 'attribute float aFase;\nuniform float uTempo;\n' + s.vertexShader.replace('gl_PointSize = size;',
          'gl_PointSize = size * pow(max(0.0, sin(uTempo * (1.4 + fract(aFase) * 1.3) + aFase * 5.0)), 5.0);');
      };
      var o = new T.Points(g, m);
      o.renderOrder = -4;
      o.frustumCulled = false;
      return fixa(o);
    })();

    // barquinhos: uma geometria, varias instancias
    var barcos = (function () {
      var l = Lote(mPano, 0, true, true), i;
      function est(t) {
        return {
          x: -2.2 + 4.6 * t, w: 0.74 * Math.pow(Math.max(0, Math.sin(PI * (0.28 + 0.72 * t))), 0.8),
          k: -0.4 + 0.34 * t * t * t, y: 0.42 + 0.2 * t * t
        };
      }
      for (i = 0; i < 7; i++) {
        var a = est(i / 7), b = est((i + 1) / 7), ma = a.k + (a.y - a.k) * 0.5, mb = b.k + (b.y - b.k) * 0.5;
        [1, -1].forEach(function (s) {
          quad(l, [a.x, a.k, 0], [b.x, b.k, 0], [b.x, mb, s * b.w * 0.82], [a.x, ma, s * a.w * 0.82], null, '#2f6d9c');
          quad(l, [a.x, ma, s * a.w * 0.82], [b.x, mb, s * b.w * 0.82], [b.x, b.y, s * b.w], [a.x, a.y, s * a.w], null, '#f1f1ea');
        });
        quad(l, [a.x, a.y - 0.05, a.w], [b.x, b.y - 0.05, b.w], [b.x, b.y - 0.05, -b.w], [a.x, a.y - 0.05, -a.w], null, '#c79f68');
      }
      var p = est(0);
      quad(l, [p.x, p.k, 0], [p.x, p.y, p.w], [p.x, p.y, -p.w], [p.x, p.k, 0], null, '#e6e4da');
      caixa(l, -0.7, 0.62, 0, 1.2, 0.36, 0.7, '#f4f2ea');
      tubo(l, [0, 0.3, 0], [0, 5.8, 0], 0.045, '#d6d2c6');
      tubo(l, [0, 0.95, 0], [-2.1, 1.0, 0.2], 0.035, '#d6d2c6');
      quad(l, [-0.08, 1.05, 0], [-2.05, 1.08, 0.22], [-1.3, 3.2, 0.42], [-0.08, 3.2, 0], null, '#fbfaf4');
      quad(l, [-0.08, 3.2, 0], [-1.3, 3.2, 0.42], [-0.05, 5.6, 0], [-0.05, 5.6, 0], null, '#f1f0e8');
      quad(l, [0.2, 0.9, 0.1], [2.2, 0.72, 0], [1.08, 2.8, 0.28], [0.14, 2.8, 0.08], null, '#f6f3e8');
      quad(l, [0.14, 2.8, 0.08], [1.08, 2.8, 0.28], [0.06, 4.9, 0], [0.06, 4.9, 0], null, '#ece9dc');
      var dados = [[-30, -62, 1.15, 0.2], [9, -84, 1.25, 2.9], [24, -56, 1, 0.35], [-9, -104, 1.35, 0.1], [-52, -82, 1.1, 2.8], [44, -66, 0.95, 3.0]];
      var im = new T.InstancedMesh(geometria(l), mPano, dados.length);
      im.frustumCulled = false;
      fixa(im);
      return { m: im, d: dados };
    })();

    // ============================================================
    // PALMEIRAS E ARBUSTOS
    // ============================================================
    function folha(l, x, y, z, az, el, comp, larg, queda, c) {
      var n = 6, dx = Math.cos(az), dz = Math.sin(az), sx = -dz, sz = dx, base = l.p.length / 3, st = comp / n, i;
      for (i = 0; i <= n; i++) {
        var t = i / n, w = larg * (0.4 + 0.6 * Math.sin(PI * Math.min(1, t * 0.85 + 0.12))), b = t * t * 0.15;
        var nx = -dx * Math.sin(el), ny = Math.max(0.25, Math.cos(el)), nz = -dz * Math.sin(el);
        vert(l, x + sx * w, y - w * 0.42, z + sz * w, nx + sx * 0.5, ny, nz + sz * 0.5, t, 1, c, b);
        vert(l, x, y, z, nx, ny, nz, t, 0.5, c, b);
        vert(l, x - sx * w, y - w * 0.42, z - sz * w, nx - sx * 0.5, ny, nz - sz * 0.5, t, 0, c, b);
        x += dx * Math.cos(el) * st; y += Math.sin(el) * st; z += dz * Math.cos(el) * st;
        el -= queda / n;
      }
      for (i = 0; i < n; i++) {
        var q = base + i * 3, L0 = q, C0 = q + 1, R0 = q + 2, L1 = q + 3, C1 = q + 4, R1 = q + 5;
        l.i.push(C0, L0, L1, C0, L1, C1, C0, C1, R1, C0, R1, R0);
      }
    }
    function palmeira(lf, lc, x, z, h, dx, dz) {
      var y0 = chao(x, z) - 0.05, base = lc.p.length / 3, NK = 16, NS = 7, k, j;
      for (k = 0; k <= NK; k++) {
        var t = k / NK, r = (0.19 - 0.085 * t) * (k % 2 ? 1.1 : 0.93) + 0.11 * Math.pow(1 - t, 9);
        var c = mescla(k % 2 ? '#a58762' : '#7b6247', '#8f8a6a', t * 0.35);
        for (j = 0; j <= NS; j++) {
          var a = j / NS * PI * 2;
          vert(lc, x + dx * t * t + Math.cos(a) * r, y0 + h * t, z + dz * t * t + Math.sin(a) * r,
            Math.cos(a), 0.12, Math.sin(a), 0, 0, c);
        }
      }
      for (k = 0; k < NK; k++) for (j = 0; j < NS; j++) {
        var A = base + k * (NS + 1) + j, D = A + NS + 1;
        lc.i.push(A, D, D + 1, A, D + 1, A + 1);
      }
      var tx = x + dx, ty = y0 + h, tz = z + dz, i, g0 = rn(0, 6);
      for (i = 0; i < 14; i++) {
        var alto = i % 3, el = [0.95, 0.5, 0.08][alto] + rn(-0.12, 0.12);
        var cf = i === 13 ? cor('#c7a562') : mescla('#dfeccb', '#a9cf92', rn(0, 1));
        folha(lf, tx, ty, tz, g0 + i * 2.4, el, rn(2.0, 2.65) * (i === 13 ? 0.8 : 1), 0.44, rn(1.5, 2.0) + (i === 13 ? 0.7 : 0), cf);
      }
      for (i = 0; i < 5; i++) {
        var ac = g0 + i * 1.3;
        poe(lc, G.esfB, tx + Math.cos(ac) * 0.2, ty - 0.17 - (i % 2) * 0.12, tz + Math.sin(ac) * 0.2, 0.24, 0.29, 0.24,
          i % 3 ? '#7d9a3e' : '#8a6238');
      }
      // sombra coerente com o sol
      sombra(x, z, 0.95, 0.8);
      sombra(x + dx * 0.4 + h * 0.35, z - h * 0.25, h * 0.88, 0.42, 0.62);
      decalque(L.sombra, tx + h * 0.7, tz - h * 0.5, 4.6, 4.2, 0.3, 0.5, 1);
    }
    [7.9, 14.8, 21.5, 29, 37, 46, 56].forEach(function (x, i) {
      palmeira(L.folhaPraia, L.praia, x + rn(-0.4, 0.4), -3.75 - rn(0, 0.5), rn(5.4, 7), rn(0.1, 0.9), rn(-0.9, -0.2));
      palmeira(L.folhaPraia, L.praia, -x - 0.6 + rn(-0.4, 0.4), -3.75 - rn(0, 0.5), rn(5.4, 7.1), rn(-0.9, -0.1), rn(-0.9, -0.2));
      if (i < 6) {
        palmeira(L.folhaRua, L.rua, x + 0.6, 8.25, rn(5.6, 7.2), rn(-0.3, 0.6), rn(-0.4, -0.1));
        palmeira(L.folhaRua, L.rua, -x - 0.2, 8.25, rn(5.6, 7.2), rn(-0.6, 0.3), rn(-0.4, -0.1));
      }
    });
    [[-19.5, -8.2, 5.2], [18.5, -11.6, 4.7], [33, -8, 5.4], [-38, -10.5, 5], [-11.4, -14.2, 4.4], [26.5, -14, 4.6]].forEach(function (p) {
      palmeira(L.folhaPraia, L.praia, p[0], p[1], p[2], rn(-1, 1), rn(-0.5, 0.5));
    });

    function arbusto(x, z, s) {
      var y = chao(x, z), i;
      sombra(x + 0.2, z - 0.12, 2.3 * s, 1.5 * s);
      for (i = 0; i < 5; i++) {
        var k = rn(0.65, 1.05) * s;
        poe(L.moita, G.moita, x + (i - 2) * 0.33 * s + rn(-0.08, 0.08), y + k * 0.3, z + rn(-0.2, 0.2) * s,
          k, k * 0.86, k * 0.95, tom(pick(['#5fa04a', '#4a8d42', '#79b257']), 0.08), 0, rn(0, 6));
      }
      for (i = 0; i < 10; i++) {
        var a = rn(0, 6.28), r = rn(0.1, 0.78) * s;
        poe(L.orla, G.oct, x + Math.cos(a) * r, y + rn(0.42, 0.72) * s, z + Math.sin(a) * r * 0.45 + 0.14, 0.12, 0.09, 0.12,
          pick(['#d94a8a', '#e8683c', '#c43d9a', '#f4d24e', '#f6f0f2']), rn(0, 3), rn(0, 3));
      }
    }
    for (var ab = 6.3; ab < 60; ab += 4.35) {
      arbusto(ab + rn(-0.3, 0.3), -3.42, rn(0.8, 1.1));
      arbusto(-ab - rn(-0.3, 0.3), -3.42, rn(0.8, 1.1));
    }

    // ============================================================
    // MOBILIARIO DA ORLA
    // ============================================================
    function poste(x, z) {
      var c = '#1f4a39', c2 = '#2c614c';
      sombra(x + 0.15, z - 0.1, 0.9, 0.75);
      sombra(x + 1.5, z - 1.08, 3.7, 0.16, 0.62);
      poe(L.orla, G.oito, x, 0.09, z, 0.46, 0.18, 0.46, c);
      poe(L.orla, G.afina, x, 0.42, z, 0.36, 0.5, 0.36, c2);
      poe(L.orla, G.oito, x, 0.7, z, 0.26, 0.07, 0.26, c);
      poe(L.orla, G.afina, x, 2.3, z, 0.17, 3.2, 0.17, c2);
      poe(L.orla, G.oito, x, 2.2, z, 0.17, 0.06, 0.17, c);
      poe(L.orla, G.oito, x, 3.9, z, 0.2, 0.07, 0.2, c);
      poe(L.orla, G.afina, x, 4.03, z, 0.34, 0.22, 0.34, c, PI);
      poe(L.luz, G.esf, x, 4.32, z, 0.44, 0.46, 0.44, '#ffe9b9');
      poe(L.orla, G.afina, x, 4.57, z, 0.36, 0.1, 0.36, c);
      poe(L.orla, G.esfB, x, 4.66, z, 0.09, 0.13, 0.09, c2);
    }
    [5.7, 17.4, 29, 41, 53].forEach(function (x) { poste(x, -2.62); poste(-x, -2.62); });
    [11.4, 23, 35, 47].forEach(function (x) { poste(x, 7.95); poste(-x, 7.95); });

    function banco(x, z, ry) {
      sombra(x + 0.15, z - 0.12, 2.2, 0.95, ry);
      grupo(x, 0, z, ry, 1, function () {
        var i;
        [-0.72, 0.72].forEach(function (s) {
          caixa(L.orla, s, 0.21, 0, 0.07, 0.42, 0.42, '#2a3b34');
          caixa(L.orla, s, 0.62, -0.25, 0.06, 0.5, 0.06, '#2a3b34', -0.2);
        });
        for (i = 0; i < 4; i++) caixa(L.orla, 0, 0.445, 0.19 - i * 0.125, 1.75, 0.045, 0.1, tom('#9a7046', 0.1));
        for (i = 0; i < 3; i++) caixa(L.orla, 0, 0.6 + i * 0.13, -0.245 - i * 0.026, 1.75, 0.1, 0.035, tom('#9a7046', 0.1), -0.2);
      });
    }
    [[7.3, 0], [21, 0], [33, 0], [-9.6, 0], [-21.5, 0], [-34, 0]].forEach(function (b) { banco(b[0], -2.3, PI + rn(-0.04, 0.04)); });

    function lixeira(x, z) {
      sombra(x + 0.12, z - 0.08, 0.85, 0.75);
      poe(L.orla, G.cil, x, 0.42, z, 0.46, 0.74, 0.46, '#2b62b2');
      poe(L.orla, G.cil, x, 0.12, z, 0.49, 0.06, 0.49, '#1f4a8c');
      poe(L.orla, G.cil, x, 0.8, z, 0.5, 0.06, 0.5, '#1f4a8c');
      poe(L.orla, G.esf, x, 0.84, z, 0.46, 0.24, 0.46, '#3a74c6');
      caixa(L.orla, x, 0.9, z + 0.19, 0.24, 0.07, 0.08, '#142c50');
    }
    [[6.35, -2.5], [19.3, -2.5], [-6.5, -2.5], [-18.6, -2.5], [31.4, -2.5], [-32, -2.5], [6.6, 7.95], [-9.6, 7.95], [20, 7.95], [-21, 7.95]]
      .forEach(function (p) { lixeira(p[0], p[1]); });

    function bicicleta(l, x, y, z, ry, incl) {
      grupo(x, y, z, ry, 1, function () {
        var v = '#c0342a', p = '#25262b', cz = '#b9bec2', i;
        [-0.52, 0.52].forEach(function (o) {
          poe(l, G.toro, o, 0.335, 0, 0.64, 0.64, 0.9, p);
          poe(l, G.toro, o, 0.335, 0, 0.58, 0.58, 0.5, cz);
          for (i = 0; i < 4; i++) {
            var a = i * PI / 4, c = Math.cos(a) * 0.29, s = Math.sin(a) * 0.29;
            tubo(l, [o - c, 0.335 - s, 0], [o + c, 0.335 + s, 0], 0.004, cz);
          }
          poe(l, G.cil6, o, 0.335, 0, 0.06, 0.1, 0.06, cz, PI / 2);
        });
        tubo(l, [-0.05, 0.31, 0], [-0.2, 0.78, 0], 0.018, v);
        tubo(l, [-0.05, 0.31, 0], [0.38, 0.72, 0], 0.02, v);
        tubo(l, [-0.18, 0.72, 0], [0.37, 0.78, 0], 0.018, v);
        tubo(l, [-0.05, 0.31, 0], [-0.52, 0.335, 0], 0.013, v);
        tubo(l, [-0.18, 0.72, 0], [-0.52, 0.335, 0], 0.012, v);
        tubo(l, [0.36, 0.9, 0], [0.52, 0.335, 0], 0.016, v);
        tubo(l, [0.35, 0.93, -0.27], [0.35, 0.93, 0.27], 0.014, p);
        caixa(l, 0.32, 0.93, 0.25, 0.1, 0.03, 0.05, p);
        caixa(l, 0.32, 0.93, -0.25, 0.1, 0.03, 0.05, p);
        caixa(l, -0.22, 0.82, 0, 0.26, 0.055, 0.13, p);
        poe(l, G.cil, -0.05, 0.31, 0.04, 0.17, 0.02, 0.17, cz, PI / 2);
        tubo(l, [-0.05, 0.31, 0.07], [0.05, 0.18, 0.07], 0.01, cz);
        caixa(l, 0.06, 0.17, 0.12, 0.09, 0.025, 0.1, p);
      }, incl || 0);
    }
    function bicicletario(x, z) {
      sombra(x + 0.1, z - 0.1, 2.3, 1.7);
      for (var i = 0; i < 3; i++) {
        var a = x + (i - 1) * 0.62;
        tubo(L.orla, [a, 0, z - 0.3], [a, 0.62, z - 0.3], 0.022, '#a4abae');
        tubo(L.orla, [a, 0, z + 0.3], [a, 0.62, z + 0.3], 0.022, '#a4abae');
        tubo(L.orla, [a, 0.62, z - 0.31], [a, 0.62, z + 0.31], 0.022, '#a4abae');
      }
      bicicleta(L.orla, x - 0.5, 0, z, PI / 2 + 0.05, 0.05);
      bicicleta(L.orla, x + 0.74, 0, z, -PI / 2 + 0.06, -0.05);
    }
    [[-7.9, -2.05], [15.6, -2.05], [13.2, 8.6], [-12.9, 8.6], [27, 8.6]].forEach(function (p) { bicicletario(p[0], p[1]); });

    function quiosque(x, z, c1, c2) {
      sombra(x + 0.7, z - 0.4, 4.6, 3.6);
      grupo(x, 0, z, PI / 8, 1, function () {
        var i, a, l = L.orla;
        poe(l, G.oito, 0, 0.04, 0, 2.75, 0.08, 2.75, '#b7ae9e');
        poe(l, G.oito, 0, 0.55, 0, 2.2, 0.94, 2.2, '#efe5d2');
        poe(l, G.oito, 0, 0.2, 0, 2.26, 0.2, 2.26, c1);
        poe(l, G.oito, 0, 0.86, 0, 2.25, 0.07, 2.25, c1);
        poe(l, G.oito, 0, 1.06, 0, 2.62, 0.075, 2.62, '#a87c4e');
        poe(l, G.oito, 0, 1.01, 0, 2.5, 0.05, 2.5, '#6e4c2e');
        // miolo: prateleiras e geladeira
        poe(l, G.oito, 0, 1.75, 0, 0.95, 1.4, 0.95, '#5c6f74');
        [1.45, 1.85].forEach(function (y) {
          poe(l, G.oito, 0, y, 0, 1.22, 0.04, 1.22, '#8c6440');
          for (var b = 0; b < 14; b++) {
            var g = b / 14 * PI * 2;
            poe(l, G.cil6, Math.cos(g) * 0.52, y + 0.13, Math.sin(g) * 0.52, 0.075, 0.22, 0.075,
              pick(['#4f9a56', '#e0a23a', '#cf4d3e', '#e9efe9', '#5aa2c8']));
          }
        });
        for (i = 0; i < 8; i++) {
          a = i / 8 * PI * 2;
          tubo(l, [Math.cos(a) * 1.06, 1.05, Math.sin(a) * 1.06], [Math.cos(a) * 1.06, 2.42, Math.sin(a) * 1.06], 0.045, '#8a6440');
        }
        poe(l, G.oito, 0, 2.4, 0, 2.3, 0.1, 2.3, '#7b573a');
        // cocos verdes no balcao
        for (i = 0; i < 4; i++) {
          a = 1.0 + i * 0.27;
          poe(l, G.esfB, Math.cos(a) * 1.18, 1.2, Math.sin(a) * 1.18, 0.21, 0.23, 0.21, '#6d9c3c');
          tubo(l, [Math.cos(a) * 1.18, 1.28, Math.sin(a) * 1.18], [Math.cos(a) * 1.22, 1.42, Math.sin(a) * 1.18], 0.007, '#f0efe8');
        }
        caixa(l, Math.cos(2.5) * 1.12, 1.22, Math.sin(2.5) * 1.12, 0.26, 0.24, 0.2, '#d8dee0');
        gomos(L.panoPraia, 0, 2.42, 0, 1.95, 0.95, 16, [c1, mescla(c1, '#ffffff', 0.16)], 0.16, 0.9, 0.012);
        gomos(L.panoPraia, 0, 3.16, 0, 0.62, 0.5, 8, [c2, mescla(c2, '#000000', 0.1)], 0.06, 0.95, 0);
        poe(l, G.esfB, 0, 3.7, 0, 0.14, 0.18, 0.14, '#f1ead8');
        // banquetas
        for (i = 0; i < 4; i++) {
          a = 0.6 + i * 0.6;
          var bx = Math.cos(a) * 1.62, bz = Math.sin(a) * 1.62;
          if (Math.sin(a + PI / 8) * 1.62 > 1.05) continue;
          poe(l, G.cil, bx, 0.7, bz, 0.32, 0.05, 0.32, c2);
          tubo(l, [bx, 0.08, bz], [bx, 0.7, bz], 0.025, '#8f9698');
          poe(l, G.cil, bx, 0.1, bz, 0.3, 0.03, 0.3, '#8f9698');
        }
      });
    }
    function mesinha(x, z, c) {
      sombra(x, z, 1.5, 1.2);
      sombra(x + 1.4, z - 0.95, 2.1, 1.7);
      poe(L.orla, G.cil, x, 0.72, z, 0.82, 0.04, 0.82, '#f0eee6');
      tubo(L.orla, [x, 0, z], [x, 2.3, z], 0.024, '#e4e2da');
      poe(L.orla, G.cil, x, 0.03, z, 0.46, 0.06, 0.46, '#a3a39c');
      gomos(L.panoPraia, x, 2.02, z, 1.12, 0.4, 8, [c, '#f4f0e6'], 0.12, 1.5, 0.03);
      for (var i = 0; i < 3; i++) {
        var a = 2.4 + i * 2.1, bx = x + Math.cos(a) * 0.66, bz = z + Math.sin(a) * 0.5;
        caixa(L.orla, bx, 0.43, bz, 0.36, 0.045, 0.36, c, 0, -a);
        [-1, 1].forEach(function (s) {
          tubo(L.orla, [bx + s * 0.13, 0, bz + 0.13], [bx + s * 0.13, 0.42, bz + 0.13], 0.014, '#d9d7cf');
          tubo(L.orla, [bx + s * 0.13, 0, bz - 0.13], [bx + s * 0.13, 0.42, bz - 0.13], 0.014, '#d9d7cf');
        });
        caixa(L.orla, bx + Math.cos(a) * 0.17, 0.66, bz + Math.sin(a) * 0.17, 0.04, 0.42, 0.36, c, 0, -a);
      }
    }
    [[12.2, '#e0a640', '#c9503f'], [-13.6, '#3f9dc0', '#e8c25a'], [25, '#d1584a', '#f0e2c0'],
      [-27, '#62a548', '#e8c25a'], [38, '#3f9dc0', '#d1584a'], [-41, '#e0a640', '#3f7fb0']].forEach(function (q) {
      quiosque(q[0], -1.92, q[1], q[2]);
      var s = q[0] > 0 ? 1 : -1;
      mesinha(q[0] - s * 2.75, -1.95, pick(['#e0524a', '#efbd4c', '#3b88cc']));
      mesinha(q[0] + s * 2.55, -1.95, pick(['#e0524a', '#efbd4c', '#3b88cc']));
    });

    // ============================================================
    // PRAIA (montada e vazia)
    // ============================================================
    var tw = ['#e2483f', '#f0bd45', '#2f82d0', '#46a467', '#d763b2', '#f28b3c'];
    var ocup = [[8.6, -9.2, 2.8], [-30, -9.6, 2.8], [44, -9.6, 2.8], [18.5, -11.6, 1.2], [-19.5, -8.2, 1.2], [33, -8, 1.2],
      [-38, -10.5, 1.2], [-11.4, -14.2, 1.2], [26.5, -14, 1.2], [-13, -10.6, 4.6], [27, -10.4, 4.6],
      [9.6, -5.4, 1.6], [-10.4, -5.2, 1.6], [-23, -5.4, 1.6]];
    function livre(x, z, r) {
      if (Math.abs(x) < 3.8 && z > -13) return false;
      return ocup.every(function (o) {
        var a = o[0] - x, b = o[1] - z;
        return a * a + b * b > (o[2] + r) * (o[2] + r);
      });
    }
    function cadeira(x, z, ry, c) {
      grupo(x, chao(x, z), z, ry, 1, function () {
        var l = L.panoPraia, m = '#d4d8d8', i;
        for (i = 0; i < 4; i++) {
          var a = -0.26 + i * 0.13, k = i % 2 ? '#f5f1e6' : c;
          quad(l, [a, 0.24, 0.26], [a + 0.13, 0.24, 0.26], [a + 0.13, 0.2, -0.2], [a, 0.2, -0.2], null, k);
          quad(l, [a, 0.2, -0.2], [a + 0.13, 0.2, -0.2], [a + 0.13, 0.76, -0.5], [a, 0.76, -0.5], null, k);
        }
        [-0.28, 0.28].forEach(function (s) {
          tubo(L.praia, [s, 0.0, 0.24], [s, 0.42, -0.34], 0.013, m);
          tubo(L.praia, [s, 0.0, -0.4], [s, 0.42, 0.2], 0.013, m);
          tubo(L.praia, [s, 0.18, -0.2], [s, 0.78, -0.51], 0.013, m);
          caixa(L.praia, s, 0.43, -0.06, 0.05, 0.025, 0.44, '#efece2');
        });
      });
    }
    function toalha(x, z, ry, c) {
      var o = pick(['#f6f1e4', '#f4d46a', '#ffffff']), modo = Math.floor(rn(0, 2.99));
      grupo(x, chao(x, z) + 0.035, z, ry, 1, function () {
        for (var i = 0; i < 7; i++) {
          var a = -0.85 + i * 1.7 / 7, b = a + 1.7 / 7;
          var k = modo === 0 ? (i % 2 ? o : c) : (modo === 1 ? (i === 0 || i === 6 || i === 3 ? o : c) : mescla(c, o, i / 6));
          quad(L.praia, [a, 0, 0.42], [b, 0, 0.42], [b, 0, -0.42], [a, 0, -0.42], null, k);
        }
      });
    }
    function guardaSol(x, z) {
      var c = pick(tw), c2 = rn(0, 1) > 0.35 ? '#f6f1e6' : pick(tw), g = rn(-0.09, 0.09), g2 = rn(-0.09, 0.09), y = chao(x, z);
      sombra(x, z, 0.7, 0.6);
      sombra(x + 1.45, z - 1.02, 2.9, 2.4);
      grupo(x, y, z, rn(0, 6), 1, function () {
        tubo(L.praia, [0, -0.1, 0], [0, 2.32, 0], 0.022, '#ece9e0');
        poe(L.praia, G.esfB, 0, 0.0, 0, 0.5, 0.16, 0.5, '#dcc592');
        gomos(L.panoPraia, 0, 1.92, 0, 1.24, 0.46, 8, [c, c2], 0.15, 1.6, 0.035);
        poe(L.praia, G.esfB, 0, 2.42, 0, 0.07, 0.1, 0.07, c);
      }, g, g2);
      var a = rn(-0.4, 0.4);
      toalha(x + 1.35, z + 0.35, a, pick(tw));
      cadeira(x - 0.75, z + 0.4, PI + rn(-0.5, 0.5), pick(tw));
      if (rn(0, 1) > 0.4) {
        // caixa termica
        var kx = x + 0.45, kz = z - 0.6, ky = chao(kx, kz), kc = pick(['#d9463e', '#2f78c0', '#3f9a62']);
        sombra(kx + 0.08, kz - 0.06, 0.8, 0.6);
        caixa(L.praia, kx, ky + 0.16, kz, 0.46, 0.32, 0.3, kc, 0, a);
        caixa(L.praia, kx, ky + 0.35, kz, 0.49, 0.07, 0.33, '#f3f2ec', 0, a);
        tubo(L.praia, [kx - 0.2, ky + 0.42, kz], [kx + 0.2, ky + 0.42, kz], 0.014, '#d9dad6');
      } else {
        // bolsa de praia
        var bx = x + 0.5, bz = z - 0.5, by = chao(bx, bz), bc = pick(tw);
        sombra(bx + 0.06, bz - 0.05, 0.65, 0.45);
        caixa(L.praia, bx, by + 0.15, bz, 0.42, 0.3, 0.18, bc, 0, a);
        caixa(L.praia, bx, by + 0.17, bz, 0.43, 0.07, 0.19, '#f3ead2', 0, a);
        poe(L.praia, G.toro, bx, by + 0.31, bz, 0.24, 0.28, 0.4, '#8a6a42', 0, a);
      }
    }
    (function () {
      var n = 0, tent = 0;
      while (n < 34 && tent < 700) {
        tent++;
        var x = rn(-50, 50), z = rn(-15.6, -5.6);
        if (!livre(x, z, 1.55)) continue;
        ocup.push([x, z, 1.35]);
        guardaSol(x, z);
        n++;
      }
    })();

    function redeVolei(x, z, ry) {
      grupo(x, chao(x, z), z, ry, 1, function () {
        [-3.2, 3.2].forEach(function (s) {
          tubo(L.praia, [s, -0.1, 0], [s, 2.5, 0], 0.045, '#e6c76a', G.oito);
          tubo(L.praia, [s, 2.35, 0], [s + (s > 0 ? 1.1 : -1.1), 0, 0], 0.009, '#e9e6da');
          poe(L.praia, G.esfB, s, 2.53, 0, 0.12, 0.1, 0.12, '#cf4d3e');
        });
        painel(L.rede, 0, 1.92, 0, 6.3, 0.9, [0, 0, 63, 9]);
        caixa(L.praia, 0, 2.39, 0, 6.34, 0.07, 0.02, '#f4f2ea');
        caixa(L.praia, 0, 1.46, 0, 6.34, 0.045, 0.02, '#f4f2ea');
        [[0, 3.0, 5.8, 0.05], [0, -3.0, 5.8, 0.05]].forEach(function (f) {
          quad(L.praia, [-2.9, 0.045, f[1] + 0.03], [2.9, 0.045, f[1] + 0.03], [2.9, 0.045, f[1] - 0.03], [-2.9, 0.045, f[1] - 0.03], null, '#3a78bd');
        });
        [-2.9, 2.9].forEach(function (s) {
          quad(L.praia, [s - 0.03, 0.045, 3], [s + 0.03, 0.045, 3], [s + 0.03, 0.045, -3], [s - 0.03, 0.045, -3], null, '#3a78bd');
        });
        poe(L.praia, G.esf, 1.3, 0.13, 1.5, 0.22, 0.22, 0.22, function (a, b) {
          return cor(b > 0.12 ? '#f2cf4a' : (b < -0.12 ? '#3a78bd' : '#f6f4ea'));
        });
      });
    }
    redeVolei(-13, -10.6, 0.22);
    redeVolei(27, -10.4, -0.18);

    function prancha(x, z, ry, incl) {
      var a = cor(pick(tw)), b = cor(pick(['#f6f2e6', '#fdf9ee', '#ffe9a8'])), c = cor(pick(tw)), modo = Math.floor(rn(0, 2.99));
      sombra(x, z, 0.75, 0.45);
      sombra(x + 0.65, z - 0.46, 1.7, 0.4, 0.62);
      grupo(x, chao(x, z), z, ry, 1, function () {
        poe(L.brPraia, G.esf, 0, 0.88, 0, 0.54, 2.12, 0.075, function (px, py) {
          if (modo === 0) return Math.abs(px) < 0.07 ? a : (py > 0.27 ? c : b);
          if (modo === 1) return Math.abs(py) < 0.1 ? a : (Math.abs(py) < 0.2 ? c : b);
          return px + py * 0.35 > 0.08 ? a : b;
        });
        caixa(L.brPraia, 0, 0.42, -0.08, 0.02, 0.2, 0.13, '#2c2d33', 0.3);
      }, incl, rn(-0.07, 0.07));
    }
    [[9.0, -5.2], [9.7, -5.4], [10.4, -5.2], [-9.8, -5.0], [-10.6, -5.3], [-22.6, -5.3], [-23.4, -5.5], [31, -5.6], [36, -13.6], [-34, -13.4], [-6.6, -15.2], [15.4, -15.4]]
      .forEach(function (p) { prancha(p[0], p[1], rn(-0.5, 0.5), rn(-0.14, -0.05)); });

    function torre(x, z, ry) {
      sombra(x + 0.6, z - 0.45, 4.4, 3.8);
      sombra(x + 2.4, z - 1.7, 3.2, 2.8);
      grupo(x, chao(x, z), z, ry, 1, function () {
        var l = L.praia, m = '#94703f', m2 = '#b98f58', i;
        [-1, 1].forEach(function (a) {
          [-1, 1].forEach(function (b) { tubo(l, [a * 1.12, -0.1, b * 1.12], [a * 0.98, 1.72, b * 0.98], 0.075, m); });
          tubo(l, [a * 1.1, 0.25, -1.08], [a * 1.0, 1.55, 1.0], 0.035, m);
          tubo(l, [a * 1.1, 0.25, 1.08], [a * 1.0, 1.55, -1.0], 0.035, m);
        });
        for (i = 0; i < 9; i++) caixa(l, 0, 1.76, -1.16 + i * 0.29, 2.6, 0.08, 0.27, tom(m2, 0.09));
        // cabine de tabuas
        for (i = 0; i < 7; i++) {
          var y = 1.92 + i * 0.24, cT = i % 2 ? '#ead8ae' : '#e0cb9c';
          caixa(l, 0, y, -1.0, 1.9, 0.225, 0.07, tom(cT, 0.04));
          caixa(l, -0.92, y, -0.35, 0.07, 0.225, 1.3, tom(cT, 0.04));
          caixa(l, 0.92, y, -0.35, 0.07, 0.225, 1.3, tom(cT, 0.04));
          if (i < 3 || i > 5) {
            caixa(l, 0.38, y, 0.28, 1.12, 0.225, 0.07, tom(cT, 0.04));
          }
        }
        caixa(l, 0.38, 2.94, 0.25, 1.1, 0.72, 0.02, '#3d6684');
        caixa(l, 0.38, 2.94, 0.3, 0.05, 0.72, 0.04, '#f0e7cd');
        caixa(l, -0.56, 2.6, 0.2, 0.72, 1.5, 0.03, '#4a3a28');
        // telhado de duas aguas
        [-1, 1].forEach(function (s) {
          for (i = 0; i < 4; i++) caixa(l, s * (0.17 + i * 0.33), 3.98 - i * 0.135, -0.32, 0.37, 0.06, 2.1, tom('#a2583a', 0.08), 0, 0, -s * 0.39);
        });
        caixa(l, 0, 4.06, -0.32, 0.14, 0.07, 2.14, '#7d4029');
        painel(l, 0, 3.66, 0.3, 1.1, 0.4, null, '#d8c290');
        // guarda-corpo e escada
        [[-1.24, 1.24, -0.42, 1.24], [0.42, 1.24, 1.24, 1.24], [1.24, 1.24, 1.24, -1.16], [-1.24, 1.24, -1.24, -1.16]].forEach(function (r) {
          tubo(l, [r[0], 2.6, r[1]], [r[2], 2.6, r[3]], 0.035, m2);
          tubo(l, [r[0], 2.2, r[1]], [r[2], 2.2, r[3]], 0.024, m2);
          tubo(l, [r[0], 1.76, r[1]], [r[0], 2.62, r[1]], 0.035, m);
          tubo(l, [r[2], 1.76, r[3]], [r[2], 2.62, r[3]], 0.035, m);
        });
        [-0.4, 0.4].forEach(function (s) { tubo(l, [s, 0, 2.25], [s, 1.78, 1.26], 0.045, m); });
        for (i = 1; i < 7; i++) caixa(l, 0, i * 0.26, 2.25 - i * 0.145, 0.82, 0.05, 0.17, tom(m2, 0.08));
        poe(l, G.boia, 1.27, 2.42, 0.2, 0.52, 0.52, 0.6, function (a, b) {
          return cor(Math.abs(a) < 0.17 || Math.abs(b) < 0.17 ? '#f6f3ea' : '#e2552f');
        }, 0, PI / 2);
        tubo(l, [0.9, 3.4, -1.05], [0.9, 5.5, -1.05], 0.025, '#e7e4da');
        pano(L.bandPraia, 0.92, 5.2, -1.05, 0.82, 0.5, UV_VERMELHO, 6, 0.17);
      });
    }
    torre(8.6, -9.2, -0.25);
    torre(-30, -9.6, 0.3);
    torre(44, -9.6, -0.3);

    // trilhas de pegadas longe da arena
    [[-6, -7.4, 0.25, 5], [5.5, -12.8, 0.5, 5], [-24, -13.5, 0.1, 5], [16, -7, -0.3, 4], [-4.5, -14.6, -0.2, 6], [34, -11.4, 0.4, 4]].forEach(function (p) {
      for (var i = 0; i < p[3]; i++) {
        var a = p[2] + Math.sin(i * 0.8) * 0.15;
        decalque(L.pegada, p[0] + Math.cos(p[2]) * i * 1.75, p[1] - Math.sin(p[2]) * i * 1.75, 1.8, 1.3, a, 0, 1);
      }
    });

    // ============================================================
    // RUA: carros estacionados e placas
    // ============================================================
    function perfil(pts, prof, bis) {
      var s = new T.Shape();
      pts.forEach(function (p, i) { if (i) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); });
      s.lineTo(pts[0][0], pts[0][1]);
      var g = new T.ExtrudeGeometry(s, { depth: prof, steps: 1, curveSegments: 2, bevelEnabled: true, bevelThickness: bis, bevelSize: bis, bevelSegments: 2 });
      g.translate(0, 0, -prof / 2);
      return g;
    }
    var gCorpo = perfil([[-1.86, 0.34], [1.86, 0.34], [1.9, 0.58], [1.72, 0.74], [1.0, 0.85], [-1.25, 0.87], [-1.8, 0.82], [-1.9, 0.6]], 1.44, 0.08);
    var gVidro = perfil([[-1.38, 0.9], [0.98, 0.9], [0.32, 1.36], [-1.02, 1.36]], 1.3, 0.04);
    var gTeto = perfil([[-1.0, 1.37], [0.3, 1.37], [0.16, 1.43], [-0.86, 1.43]], 1.28, 0.05);
    function carro(x, z, ry, c) {
      sombra(x, z, 5.1, 2.7, ry);
      grupo(x, -0.12, z, ry, 1, function () {
        var l = L.carros, esc = mescla(c, '#000000', 0.25), cv = [cor('#24394c'), cor('#8fb9d6')];
        poe(l, gCorpo, 0, 0, 0, 1, 1, 1, c);
        poe(l, gVidro, 0, 0, 0, 1, 1, 1, function (px, py) { return cv[0].clone().lerp(cv[1], lim((py - 0.9) * 1.5 + px * 0.1, 0, 0.75)); });
        poe(l, gTeto, 0, 0, 0, 1, 1, 1, c);
        [-1, 1].forEach(function (s) {
          tubo(l, [1.02, 0.9, s * 0.69], [0.33, 1.4, s * 0.67], 0.03, c);
          tubo(l, [-0.3, 0.9, s * 0.7], [-0.32, 1.4, s * 0.68], 0.032, c);
          tubo(l, [-1.42, 0.9, s * 0.69], [-1.02, 1.4, s * 0.67], 0.045, c);
          caixa(l, 0.35, 0.6, s * 0.805, 0.012, 0.44, 0.012, esc);
          caixa(l, -0.72, 0.6, s * 0.805, 0.012, 0.44, 0.012, esc);
          caixa(l, 0.05, 0.75, s * 0.815, 0.16, 0.03, 0.03, '#cfd3d4');
          caixa(l, 0, 0.36, s * 0.79, 2.0, 0.09, 0.05, '#2b2c30');
          caixa(l, 0.78, 0.98, s * 0.84, 0.1, 0.12, 0.17, c);
          poe(l, G.esfB, 1.9, 0.63, s * 0.55, 0.16, 0.17, 0.34, '#f4f4e6');
          caixa(l, -1.955, 0.68, s * 0.6, 0.05, 0.17, 0.26, '#b9201d');
          caixa(l, -1.96, 0.57, s * 0.6, 0.045, 0.05, 0.26, '#f0a23a');
          [-1.2, 1.2].forEach(function (r) {
            poe(l, G.cil, r, 0.36, s * 0.79, 0.74, 0.07, 0.74, '#17181b', PI / 2);
            poe(l, G.cil, r, 0.31, s * 0.75, 0.62, 0.2, 0.62, '#26272b', PI / 2);
            poe(l, G.cil, r, 0.31, s * 0.81, 0.38, 0.1, 0.38, '#b9bfc3', PI / 2);
            poe(l, G.cil6, r, 0.31, s * 0.83, 0.13, 0.08, 0.13, '#6e7478', PI / 2);
            for (var k = 0; k < 5; k++) {
              var a = k * PI * 0.4;
              caixa(l, r + Math.cos(a) * 0.115, 0.31 + Math.sin(a) * 0.115, s * 0.862, 0.035, 0.035, 0.01, '#34373b');
            }
          });
        });
        caixa(l, 1.95, 0.42, 0, 0.09, 0.15, 1.42, '#2f3035');
        caixa(l, -1.95, 0.42, 0, 0.09, 0.15, 1.42, '#2f3035');
        caixa(l, 1.97, 0.6, 0, 0.03, 0.1, 0.66, '#1d1e22');
        caixa(l, 2.0, 0.43, 0, 0.02, 0.1, 0.34, '#d9dcdc');
        caixa(l, -2.0, 0.43, 0, 0.02, 0.1, 0.34, '#d9dcdc');
      });
    }
    ['#c0392b', '#2f5fa5', '#eeeeea', '#2d2d33', '#e0b43a', '#3f8a5a'].forEach(function (c, i, cs) {
      var x = 11.2 + i * 5.7;
      carro(x + rn(-0.3, 0.3), 6.55, i % 3 === 2 ? PI : 0, c);
      carro(-x - 0.8 + rn(-0.3, 0.3), 6.55, i % 4 === 1 ? 0 : PI, cs[(i + 2) % 6]);
    });

    (function () {
      sombra(5.4, 7.9, 0.6, 0.5);
      grupo(5.4, 0, 7.92, PI, 1, function () {
        tubo(L.rua, [0, 0, 0], [0, 3.3, 0], 0.035, '#8f959a', G.oito);
        poe(L.rua, G.oito, 0, 0.04, 0, 0.24, 0.08, 0.24, '#6e7478');
        poe(L.rua, G.esfB, 0, 3.33, 0, 0.1, 0.1, 0.1, '#6e7478');
        [[3.02, 0], [2.6, 512]].forEach(function (p) {
          caixa(L.rua, 0, p[0], 0.045, 1.5, 0.375, 0.025, '#e8eaea');
          painel(L.placa, 0, p[0], 0.062, 1.46, 0.345, uvPx(p[1], 576, 512, 128));
          painel(L.placa, 0, p[0], 0.064, 0.001, 0.001, uvPx(p[1], 576, 512, 128));
        });
      });
      sombra(-5.5, 7.9, 0.6, 0.5);
      grupo(-5.5, 0, 7.92, PI, 1, function () {
        tubo(L.rua, [0, 0, 0], [0, 2.7, 0], 0.032, '#8f959a', G.oito);
        poe(L.rua, G.oito, 0, 0.04, 0, 0.22, 0.08, 0.22, '#6e7478');
        poe(L.rua, G.cil, 0, 2.4, 0.035, 0.62, 0.02, 0.62, '#a9aeb1', PI / 2);
        painel(L.placa, 0, 2.4, 0.052, 0.66, 0.66, uvPx(0, 704, 256, 256));
      });
    })();

    // ============================================================
    // PREDIOS E LOJAS (atras da camera, vistos na intro)
    // ============================================================
    var pal = ['#f0dfc6', '#f3dc9f', '#e9e6dc', '#cfdde6', '#ecc8b4', '#f5efdd', '#d3e2cd', '#f0d2cc'];
    var awn = [['#2f7d57', '#f4f1e6'], ['#c5453f', '#f4f1e6'], ['#e6cf9c', '#fbf6e8'], ['#2f5fa5', '#f4f1e6']];

    function toldo(w, ca, cb) {
      var l = L.panoPred, n = Math.max(6, Math.round(w / 0.42)), i, k;
      var pf = [[0.06, 3.02], [0.5, 2.93], [0.95, 2.74], [1.32, 2.48]];
      for (i = 0; i < n; i++) {
        var a = -w / 2 + w * i / n, b = -w / 2 + w * (i + 1) / n, m = (a + b) / 2, c = cor(i % 2 ? cb : ca);
        for (k = 0; k < 3; k++) {
          quad(l, [a, pf[k + 1][1], pf[k + 1][0]], [b, pf[k + 1][1], pf[k + 1][0]], [b, pf[k][1], pf[k][0]], [a, pf[k][1], pf[k][0]], null, c, 0);
        }
        var c2 = mescla(c, '#5a4a3a', 0.1);
        quad(l, [a, 2.27, 1.335], [m, 2.21, 1.34], [m, 2.48, 1.32], [a, 2.48, 1.32], null, c2, 0.012);
        quad(l, [m, 2.21, 1.34], [b, 2.27, 1.335], [b, 2.48, 1.32], [m, 2.48, 1.32], null, c2, 0.012);
      }
      [-1, 1].forEach(function (s) { tubo(L.pred, [s * w * 0.47, 2.45, 0.05], [s * w * 0.47, 2.5, 1.28], 0.018, '#dedbd2'); });
      tubo(L.pred, [-w / 2, 2.485, 1.3], [w / 2, 2.485, 1.3], 0.018, '#dedbd2');
    }
    function moldura(x, y, w, h, c) {
      caixa(L.pred, x, y + h / 2 + 0.04, 0.07, w + 0.16, 0.09, 0.13, c);
      caixa(L.pred, x, y - h / 2 - 0.04, 0.09, w + 0.16, 0.09, 0.18, c);
      caixa(L.pred, x - w / 2 - 0.04, y, 0.07, 0.09, h, 0.13, c);
      caixa(L.pred, x + w / 2 + 0.04, y, 0.07, 0.09, h, 0.13, c);
    }
    function vaso(x, y, z, s) {
      poe(L.pred, G.afina, x, y + 0.17 * s, z, 0.36 * s, 0.34 * s, 0.36 * s, '#b0623c', PI);
      for (var i = 0; i < 3; i++) {
        poe(L.matoPred, G.moita, x + rn(-0.12, 0.12) * s, y + rn(0.45, 0.72) * s, z + rn(-0.1, 0.1) * s,
          0.55 * s, 0.6 * s, 0.55 * s, tom('#62a04c', 0.12), 0, rn(0, 6));
      }
    }
    function varanda(x, y, perto, claro, bandeira) {
      var g = '#24252a', k;
      caixa(L.pred, x, y + 0.06, 0.52, 2.15, 0.14, 1.04, claro);
      caixa(L.pred, x, y - 0.03, 0.5, 2.0, 0.05, 0.94, mescla(claro, '#7a7064', 0.35));
      painel(L.grade, x, y + 0.6, 1.0, 2.06, 0.94, [0, 0, 4.1, 1]);
      [-1, 1].forEach(function (s) {
        quad(L.grade, [x + s * 1.03, y + 0.13, 0.04], [x + s * 1.03, y + 0.13, 1.0], [x + s * 1.03, y + 1.07, 1.0], [x + s * 1.03, y + 1.07, 0.04], [0, 0, 1.9, 1], BRANCO);
        caixa(L.pred, x + s * 1.03, y + 1.09, 0.52, 0.045, 0.045, 0.98, g);
      });
      caixa(L.pred, x, y + 1.09, 1.0, 2.1, 0.05, 0.055, g);
      if (bandeira) {
        // bandeira estendida no gradil, solta embaixo
        pano(L.bandPred, x - 0.62, y + 0.62, 1.07, 1.24, 0.86, UV_BANDEIRA, 7, 0.07);
      } else if (perto && rn(0, 1) > 0.42) {
        caixa(L.pred, x, y + 0.95, 1.1, 1.5, 0.17, 0.17, '#9a5a3a');
        for (k = 0; k < 4; k++) {
          var a = x - 0.56 + k * 0.37;
          poe(L.matoPred, G.oct, a, y + 1.09, 1.1, 0.38, 0.26, 0.28, tom('#64a44e', 0.12), rn(0, 2), rn(0, 2));
          poe(L.pred, G.oct, a + 0.08, y + 1.2, 1.15, 0.15, 0.12, 0.15, pick(['#d94a8a', '#e8683c', '#c43d9a', '#f3cf4b']), rn(0, 2));
        }
      }
      if (perto && rn(0, 1) > 0.62) vaso(x + 0.75, y + 0.13, 0.4, 0.8);
    }

    function predio(k, xc, w, nf, col, loja) {
      var T0 = 4, A = 3, H = T0 + nf * A + 0.35, perto = Math.abs(xc) < 38;
      var claro = mescla(col, '#ffffff', 0.45), esc = mescla(col, '#7d7264', 0.3);
      grupo(xc, 0, 10.16 + (k % 3) * 0.13, PI, 1, function () {
        var i, f, c, cols = Math.max(3, Math.round(w / 2.75)), bandOk = [2, 5, 6, 8].indexOf(k) >= 0, l = L.pred;
        bloco(L.reboco, -w / 2, w / 2, 0, H, -9, 0, 4, cor(col));
        [-1, 1].forEach(function (s) { caixa(l, s * (w / 2 - 0.17), (T0 + H) / 2, 0.05, 0.32, H - T0, 0.14, claro); });
        for (f = 0; f <= nf; f++) caixa(l, 0, T0 + f * A - 0.02, 0.05, w - 0.02, 0.15, 0.17, f % 2 ? claro : mescla(claro, esc, 0.25));
        caixa(l, 0, H - 0.02, 0.12, w, 0.24, 0.42, claro);
        caixa(l, 0, H - 0.2, 0.06, w - 0.1, 0.14, 0.24, esc);
        for (f = 0; f < nf; f++) for (c = 0; c < cols; c++) {
          var x = -w / 2 + (c + 0.5) * w / cols, y = T0 + f * A, uv = uvCel(Math.floor(rn(0, 7.99))), tj = tom('#f4f6f8', 0.06);
          if ((c + k) % 2 === 0) {
            painel(L.vidro, x, y + 1.32, 0.025, 1.75, 2.35, uv, tj);
            varanda(x, y, perto, claro, bandOk && f === 1 + (k % 2) && c === (k % 2 === 0 ? 0 : 1));
          } else {
            painel(L.vidro, x, y + 1.6, 0.025, 1.5, 1.55, uv, tj);
            caixa(l, x, y + 0.79, 0.1, 1.72, 0.08, 0.24, claro);
            caixa(l, x, y + 2.42, 0.07, 1.68, 0.1, 0.15, claro);
            if (perto && rn(0, 1) > 0.6) {
              caixa(l, x + 0.25, y + 0.47, 0.2, 0.72, 0.44, 0.4, '#e2e4e0');
              painel(L.vidro, x + 0.25, y + 0.47, 0.405, 0.68, 0.4, uvCel(14));
              tubo(l, [x - 0.05, y + 0.25, 0.32], [x - 0.05, y + 0.0, 0.1], 0.012, '#c8c8c0');
            }
          }
        }
        // ---- loja no terreo ----
        var vw = w * 0.31, mc = mescla(loja[2], '#ffffff', 0.06), ac = awn[k % 4];
        caixa(l, 0, 0.22, 0.04, w, 0.44, 0.14, '#8e8779');
        caixa(l, 0, 3.52, 0.03, w - 0.05, 0.98, 0.1, mescla(col, loja[1], 0.4));
        painel(L.vidro, -w * 0.29, 1.62, 0.05, vw, 2.2, uvCel(8 + k % 4));
        moldura(-w * 0.29, 1.62, vw, 2.2, mc);
        painel(L.vidro, 0, 1.35, 0.13, 1.5, 2.6, uvCel(k === 4 || k === 8 ? 15 : 13));
        moldura(0, 1.35, 1.5, 2.6, mc);
        caixa(l, 0, 0.05, 0.3, 1.9, 0.1, 0.5, '#a59e90');
        painel(L.vidro, w * 0.29, 1.62, 0.05, vw, 2.2, k % 2 ? uvCel(12) : uvCel(8 + (k + 1) % 4));
        moldura(w * 0.29, 1.62, vw, 2.2, mc);
        toldo(w * 0.86, ac[0], ac[1]);
        var sw = Math.min(4.7, w * 0.5), sh = sw * 96 / 512;
        caixa(l, 0, 3.53, 0.13, sw + 0.14, sh + 0.13, 0.13, mescla(loja[2], '#1a1a1a', 0.25));
        painel(L.placa, 0, 3.53, 0.205, sw, sh, uvPx((k % 2) * 512, Math.floor(k / 2) * 96, 512, 96));
        [-1, 1].forEach(function (s) {
          tubo(l, [s * sw * 0.36, 4.12, 0.1], [s * sw * 0.36, 4.12, 0.5], 0.014, '#33343a');
          poe(l, G.afina, s * sw * 0.36, 4.06, 0.52, 0.2, 0.13, 0.2, '#33343a');
          vaso(s * (w * 0.5 - 0.45), 0, 0.45, 1);
        });
        if (k === 6) {
          // cruz verde da farmacia, dos dois lados do suporte
          var cx = -w / 2 + 0.6;
          tubo(l, [cx, 3.55, 0.05], [cx, 3.55, 0.6], 0.025, '#d8dcd8');
          caixa(l, cx, 3.55, 0.98, 0.1, 0.98, 0.34, '#f4f7f4');
          caixa(l, cx, 3.55, 0.98, 0.1, 0.34, 0.98, '#f4f7f4');
          caixa(L.luz, cx, 3.55, 0.98, 0.15, 0.86, 0.23, '#22b565');
          caixa(L.luz, cx, 3.55, 0.98, 0.15, 0.23, 0.86, '#22b565');
          caixa(l, w * 0.4, 3.53, 0.13, 0.62, 0.22, 0.09, '#1c9a52');
          caixa(l, w * 0.4, 3.53, 0.13, 0.22, 0.62, 0.09, '#1c9a52');
        }
        // ---- telhado ----
        caixa(l, 0, H + 0.38, -0.1, w - 0.1, 0.62, 0.16, claro);
        caixa(l, 0, H + 0.72, -0.1, w, 0.08, 0.26, mescla(claro, esc, 0.4));
        bloco(L.reboco, -w * 0.32, w * 0.24, H, H + 2.7, -7.5, -2.6, 4, mescla(col, '#ffffff', 0.2));
        caixa(l, -w * 0.04, H + 2.76, -5, w * 0.6, 0.14, 5.2, esc);
        painel(L.vidro, -w * 0.18, H + 1.35, -2.57, 1.5, 1.5, uvCel(k % 8));
        painel(L.vidro, w * 0.1, H + 1.15, -2.57, 1.1, 2.1, uvCel(15));
        for (i = 0; i < 2; i++) {
          var qx = w * (i ? 0.36 : -0.4), qz = -1.9 - i * 1.4;
          caixa(l, qx, H + 0.3, qz, 1.4, 0.6, 1.4, '#99917f');
          poe(l, G.cil, qx, H + 1.25, qz, 1.36, 1.3, 1.36, '#3f77ad');
          poe(l, G.cil, qx, H + 1.0, qz, 1.4, 0.06, 1.4, '#32628f');
          poe(l, G.cil, qx, H + 1.55, qz, 1.4, 0.06, 1.4, '#32628f');
          poe(l, G.afina, qx, H + 2.02, qz, 1.42, 0.26, 1.42, '#4f8ac0');
        }
        for (i = 0; i < 6; i++) {
          var px = -w * 0.3 + i * w * 0.11, ps = rn(0.75, 1.15);
          poe(L.matoPred, G.moita, px, H + 0.8, -0.55, ps, ps, ps * 0.8, tom('#5c9c48', 0.12), 0, rn(0, 6));
        }
        caixa(l, -w * 0.02, H + 0.25, -0.6, w * 0.68, 0.5, 0.6, '#a2684a');
        var ax = rn(-w * 0.2, w * 0.15);
        tubo(l, [ax, H + 2.8, -5], [ax, H + 5.6, -5], 0.03, '#4b4d52');
        for (i = 0; i < 4; i++) tubo(l, [ax - 0.62 + i * 0.1, H + 4.3 + i * 0.34, -5], [ax + 0.62 - i * 0.1, H + 4.3 + i * 0.34, -5], 0.014, '#4b4d52');
        poe(l, G.esf, w * 0.18, H + 3.25, -3.4, 0.85, 0.85, 0.2, '#d8dada', -0.5);
        tubo(l, [w * 0.18, H + 2.8, -3.6], [w * 0.18, H + 3.2, -3.5], 0.03, '#7b7f82');
      });
      sombra(xc, 9.95, w * 1.1, 1.5);
    }
    (function () {
      var x = -66, andares = [5, 6, 5, 7, 6, 5, 6, 8, 6, 5, 7, 5];
      for (var k = 0; k < 12; k++) {
        var w = 11 + (k % 2 ? 0.8 : -0.8);
        predio(k, x + w / 2, w - 0.04, andares[k], pal[(k * 3 + 1) % pal.length], shops[k]);
        x += w;
      }
    })();

    // ============================================================
    // GAIVOTAS bem distantes, uma unica malha
    // ============================================================
    var gaiv = (function () {
      var n = 7, p = new Float32Array(n * 18), id = [], d = [], i;
      for (i = 0; i < n; i++) {
        var b = i * 6;
        id.push(b + 2, b + 3, b + 1, b + 1, b + 3, b, b + 2, b + 4, b + 3, b + 4, b + 5, b + 3);
        d.push({ x: rn(-34, 34), z: rn(-88, -52), r: rn(7, 17), y: rn(9, 18), v: rn(0.1, 0.17) * (i % 2 ? 1 : -1), f: rn(0, 6), s: rn(0.75, 1.05) });
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(p, 3));
      g.setIndex(id);
      var m = new T.Mesh(g, basi({ color: 0xe6ecf0, side: T.DoubleSide }));
      m.frustumCulled = false;
      fixa(m);
      return { a: g.attributes.position, d: d };
    })();
    // asa: ponta E, meio E, bico, cauda, meio D, ponta D [frente, lado, bater]
    var ASA = [[-0.18, -0.95, 1], [0.1, -0.45, 0.35], [0.26, 0, 0], [-0.24, 0, 0], [0.1, 0.45, 0.35], [-0.18, 0.95, 1]];

    // ---------- fecha os lotes ----------
    lotes.forEach(function (l) {
      if (!l.i.length) return;
      var m = new T.Mesh(geometria(l), l.mat);
      m.renderOrder = l.ordem;
      fixa(m);
      l.p = l.n = l.u = l.c = l.b = l.i = null;
    });
    root.updateMatrix();

    // ============================================================
    // ANIMACAO
    // ============================================================
    var quadro = 0, MB = new T.Matrix4(), PB = new T.Vector3(), QB = new T.Quaternion(), EB = new T.Euler(), SB = new T.Vector3();

    function animaMar(t) {
      var P = marP.array, N = marN.array, i = 0, r, c, k;
      for (r = 0; r < zsM.length; r++) {
        var z = zsM[r];
        var A = 0.03 + 0.11 * suave(-21, -38, z) * (1 - 0.6 * suave(-60, -140, z));
        var m1 = 0.6 * (1 - suave(-42, -66, z)), perto = z > -46;
        for (c = 0; c <= NXM; c++, i += 3) {
          var x = P[i], f1 = z * 0.8 + x * 0.045 - t * 1.25, f2 = x * 0.12 + z * 0.15 - t * 0.8;
          var c1 = Math.cos(f1), c2 = Math.cos(f2);
          var y = A * (m1 * Math.sin(f1) + Math.sin(f2));
          var dz = A * (m1 * 0.8 * c1 + 0.15 * c2), dx = A * (m1 * 0.045 * c1 + 0.12 * c2);
          if (perto) for (k = 0; k < 3; k++) {
            var d = z - cristas[k].z - curvas[k][c];
            if (d > -3 && d < 3) {
              var b = cristas[k].h * Math.exp(-d * d / 1.2);
              y += b; dz -= d / 0.6 * b;
            }
          }
          P[i + 1] = NIVEL + y;
          var nx = -dx * 2.2, nz = -dz * 1.6, m = Math.sqrt(nx * nx + nz * nz + 1);
          N[i] = nx / m; N[i + 1] = 1 / m; N[i + 2] = nz / m;
        }
      }
      marP.needsUpdate = true;
      marN.needsUpdate = true;
    }

    root.userData.update = function (t) {
      var i, k;
      t = t || 0;
      uTempo.value = t % 3600;

      // cristas de onda caminhando para a areia
      for (k = 0; k < 3; k++) {
        var o = cristas[k], p = (t * 0.042 + k / 3) % 1, s = Math.sin(PI * p);
        o.z = -40 + p * 19;
        o.h = 0.32 * s;
        o.m.position.set(0, NIVEL + 0.08, o.z);
        o.m.scale.y = Math.max(0.01, o.h);
        o.m.material.opacity = 0.82 * Math.pow(s, 0.8) * suave(0.05, 0.4, p);
      }
      if (quadro++ % 2 === 0) animaMar(t);
      tAgua.offset.set((t * 0.006) % 1, (t * 0.018) % 1);

      // espuma avancando e recuando na beira
      var e1 = Math.sin(t * 0.55) * 0.85, e2 = Math.sin(t * 0.41 + 2) * 0.7 - 0.8;
      espuma1.position.set(0, e1 * 0.045, e1);
      espuma2.position.set(0, e2 * 0.045, e2);
      espuma1.material.opacity = 0.84 + 0.08 * Math.cos(t * 0.55);

      nuvemLonge.rotation.y = -t * 0.0011;
      nuvemPerto.rotation.y = -t * 0.0021;

      // barquinhos
      for (i = 0; i < barcos.d.length; i++) {
        var b = barcos.d[i];
        PB.set(b[0] + Math.sin(t * 0.035 + i * 1.7) * 3.2, NIVEL + 0.12 + Math.sin(t * 0.9 + i * 2.1) * 0.09, b[1]);
        EB.set(Math.sin(t * 0.8 + i) * 0.05, b[3] + Math.sin(t * 0.12 + i) * 0.06, Math.sin(t * 0.65 + i * 1.4) * 0.035);
        QB.setFromEuler(EB);
        SB.set(b[2], b[2], b[2]);
        barcos.m.setMatrixAt(i, MB.compose(PB, QB, SB));
      }
      barcos.m.instanceMatrix.needsUpdate = true;

      // gaivotas
      for (i = 0; i < gaiv.d.length; i++) {
        var g = gaiv.d[i], a = g.f + t * g.v, sg = g.v > 0 ? 1 : -1;
        var fx = -Math.sin(a) * sg, fz = Math.cos(a) * sg;
        var cx = g.x + Math.cos(a) * g.r, cz = g.z + Math.sin(a) * g.r, cy = g.y + Math.sin(t * 0.3 + g.f) * 0.8;
        var bat = Math.sin(t * 5 + g.f * 3) * 0.3 * (0.35 + 0.65 * suave(-0.2, 0.5, Math.sin(t * 0.4 + g.f)));
        for (k = 0; k < 6; k++) {
          var q = ASA[k];
          gaiv.a.setXYZ(i * 6 + k, cx + (fx * q[0] - fz * q[1]) * g.s, cy + (q[2] * bat + Math.abs(q[1]) * 0.12) * g.s, cz + (fz * q[0] + fx * q[1]) * g.s);
        }
      }
      gaiv.a.needsUpdate = true;
    };
    root.userData.update(0);

    return root;
  }

  function copacabanaSkyTexture(T) {
    var cv = document.createElement('canvas');
    cv.width = 16; cv.height = 256;
    var ctx = cv.getContext('2d');
    var gr = ctx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, COPACABANA_STAGE.background.top);
    gr.addColorStop(0.55, COPACABANA_STAGE.background.middle);
    gr.addColorStop(1, COPACABANA_STAGE.background.bottom);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 16, 256);
    var tex = new T.CanvasTexture(cv);
    if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  global.COPACABANA_STAGE = COPACABANA_STAGE;
  global.createCopacabanaStage = createCopacabanaStage;
  global.copacabanaSkyTexture = copacabanaSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      COPACABANA_STAGE: COPACABANA_STAGE,
      createCopacabanaStage: createCopacabanaStage,
      copacabanaSkyTexture: copacabanaSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);