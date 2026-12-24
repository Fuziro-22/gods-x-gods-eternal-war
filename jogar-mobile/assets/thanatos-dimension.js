/*
 * Gods X Gods: Eternal War — cenário Thanatos' Isolated Dimension
 *
 * Versão 3 (definitiva): o mesmo mundo suspenso (céu esverdeado, torres
 * góticas brancas com fitas roxas, ilhas com cascatas de névoa, discos
 * rúnicos, fissuras violeta, chão branco rachado e o portal atrás do
 * portão), com composição, materiais e luz refeitos.
 *
 * Regras mantidas:
 * - corredor da luta (|x| < 5,4 e z > -4,6) limpo, piso plano em y = 0;
 * - nenhuma pessoa: as únicas figuras são as duas estátuas de pedra;
 * - escala em metros para lutadores de 1,80 m, tudo dentro de 400 m;
 * - música, nome, id e exportações iguais;
 * - toda transparência tem renderOrder negativo e depthWrite desligado:
 *   é desenhada antes dos efeitos dos lutadores.
 *
 * Uso no jogo (igual ao anterior):
 *   var dim = createThanatosDimensionStage(THREE);
 *   scene.add(dim); dim.visible = false;
 *   // ao confirmar: dim.visible = true e aplicar
 *   // THANATOS_DIMENSION_STAGE.background/fog/lights na cena;
 *   // por frame, se visível: dim.userData.update(tSegundos).
 */
(function (global) {
  'use strict';

  // Ajuste fino de brilho no aparelho (1 = padrão; use de 0.6 a 1.3).
  var AJUSTE = {
    portal: 1,    // anéis rúnicos e véu do portal
    runas: 1,     // runas e halo dos discos
    fissuras: 1,  // fissuras roxas e luz na pedra
    janelas: 1,   // brilho violeta das janelas
    bruma: 1      // bruma do horizonte e névoa baixa
  };

  var THANATOS_DIMENSION_STAGE = {
    id: 'thanatos-dimension',
    name: "Thanatos' Isolated Dimension",
    music: 'assets/thanatos-dimension-musica.mp3', // where_death_reigns (Pedro), loop só aqui
    groundY: 0,
    background: { top: '#03190f', middle: '#137a45', bottom: '#8fd4b8' },
    fog: { color: 0x8fd4b8, near: 22, far: 140 },
    fogIntro: { near: 30, far: 220 },
    lights: {
      hemiSky: 0xc4efdd, hemiGround: 0x46775f, hemiIntensity: 0.72,
      sunColor: 0xf1fff6, sunIntensity: 1.38, sunPosition: [4, 8, 5],
      rimColor: 0x2fd8c8, rimIntensity: 0.95
    },
    exposure: 0.9,
    cineDuration: 7.6,
    // Abre no portal dentro do portão, cruza pela frente mostrando
    // torres, discos e ilhas e pousa na câmera da luta. Toda a trajetória
    // fica em z > 5, onde não existe estrutura nenhuma.
    cineShots: [
      [[-5.6, 3.4, 16.5], [0, 13.5, -60]],
      [[6.6, 4.8, 13.5], [3, 5.6, -24]],
      [[-2.4, 2.5, 9], [0, 1.5, -5]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  function createThanatosDimensionStage(THREE) {
    var root = new THREE.Group();
    root.name = "Thanatos' Isolated Dimension";
    root.userData.stage = THANATOS_DIMENSION_STAGE;

    var REV = parseInt(THREE.REVISION, 10) || 0;
    var PI = Math.PI, TAU = PI * 2;

    // Ordem das transparências: tudo negativo, antes dos golpes.
    var ORD = {
      cloudFar: -32, cloudHigh: -31, cloudMid: -31, portal: -30, haze: -28, haze2: -26,
      ao: -20, medal: -19, fissGlow: -18, fiss: -17, mist: -14, fall: -12, ribbon: -11, halo: -9, points: -8
    };

    // Geradores determinísticos: um para o layout, outro para texturas.
    var s = 7;
    function rnd() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    function rr(a, b) { return a + (b - a) * rnd(); }
    var ts = 1999;
    function tr() { ts = (ts * 16807) % 2147483647; return (ts - 1) / 2147483646; }
    function tq(a, b) { return a + (b - a) * tr(); }

    function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function smooth(e0, e1, x) { var t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); }
    function hash2(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
    function hash3(x, y, z) {
      x = Math.round(x * 1000) / 1000; y = Math.round(y * 1000) / 1000; z = Math.round(z * 1000) / 1000;
      var h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return h - Math.floor(h);
    }
    function vnoise(x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      var a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    function fbm(x, y) { return vnoise(x, y) * 0.55 + vnoise(x * 2.1 + 5.2, y * 2.1 + 1.3) * 0.3 + vnoise(x * 4.3 + 9.1, y * 4.3 + 7.7) * 0.15; }

    // Altura do chão: plano na arena, ondulação suave só longe dela.
    function groundH(x, z) {
      var d = Math.sqrt(x * x + z * z);
      var k = Math.max(0, Math.min(1, (d - 9) / 17));
      k = k * k * (3 - 2 * k);
      // corredor da luta e entradas: sempre exatamente y = 0
      var dc = Math.max(Math.abs(x) - 7, -(z + 6.5));
      k *= dc <= 0 ? 0 : dc >= 10 ? 1 : dc / 10;
      return (Math.sin(x * 0.05) * Math.cos(z * 0.045) * 1.6 +
              Math.sin(x * 0.13 + z * 0.1) * 0.4) * k;
    }
    // Corredor da luta sempre livre (m = margem extra).
    function inCorridor(x, z, m) { m = m || 0; return Math.abs(x) < 5.4 + m && z > -4.6 - m; }
    function clearOfArena(x, z) { return !inCorridor(x, z, 0); }
    // Distância até a borda do corredor (positiva = fora dele).
    function corridorDist(x, z) { return Math.max(Math.abs(x) - 5.4, -4.6 - z); }
    // Zona do portão central (nada aleatório nasce dentro dela).
    function inGate(x, z) { return Math.abs(x) < 15 && z < -32 && z > -49; }
    // Cone livre entre a câmera da luta e o portal.
    function inSight(x, z, m) { return z < -8 && Math.abs(x) < (5.4 - z) * 0.25 + (m || 0); }
    function outOfSight(x, z, m) {
      var lim = (5.4 - z) * 0.255 + (m || 0);
      if (Math.abs(x) >= lim) return x;
      return (x < 0 ? -1 : 1) * (lim + rnd() * 6);
    }

    // ======================================================== texturas
    function canvasTex(w, h, draw, clamp) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      var t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
      if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
      t.anisotropy = 4;
      return t;
    }
    // desenha fn nas cópias deslocadas necessárias para a textura emendar
    function wrapAt(w, h, x0, y0, x1, y1, fn) {
      for (var a = -1; a <= 1; a++) {
        for (var b = -1; b <= 1; b++) {
          var dx = a * w, dy = b * h;
          if (x1 + dx < 0 || x0 + dx > w || y1 + dy < 0 || y0 + dy > h) continue;
          fn(dx, dy);
        }
      }
    }
    function blob(g, w, h, x, y, r, rgb, al) {
      wrapAt(w, h, x - r, y - r, x + r, y + r, function (dx, dy) {
        var gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        gr.addColorStop(0, 'rgba(' + rgb + ',' + al + ')');
        gr.addColorStop(1, 'rgba(' + rgb + ',0)');
        g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      });
    }
    function walk(x, y, ang, n, len, jit) {
      var p = [x, y];
      for (var i = 0; i < n; i++) {
        ang += (tr() - 0.5) * jit;
        x += Math.cos(ang) * len * tq(0.6, 1.3); y += Math.sin(ang) * len * tq(0.6, 1.3);
        p.push(x, y);
      }
      return p;
    }
    function strokeW(g, w, h, p, lw, style, ox, oy) {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, i;
      for (i = 0; i < p.length; i += 2) {
        x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]);
        y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]);
      }
      g.strokeStyle = style; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
      wrapAt(w, h, x0 - lw, y0 - lw, x1 + lw, y1 + lw, function (dx, dy) {
        g.beginPath(); g.moveTo(p[0] + dx + ox, p[1] + dy + oy);
        for (var j = 2; j < p.length; j += 2) g.lineTo(p[j] + dx + ox, p[j + 1] + dy + oy);
        g.stroke();
      });
    }
    // rachadura com borda clara (efeito de bisel)
    function crackW(g, w, h, p, lw, dark) {
      strokeW(g, w, h, p, lw * 0.7, 'rgba(255,255,255,.42)', 1.2, 1.2);
      strokeW(g, w, h, p, lw, dark, 0, 0);
    }
    // acabamento: relevo (luz de cima/esquerda) + grão, numa passada só
    function finish(g, w, h, amt, k) {
      var im = g.getImageData(0, 0, w, h), d = im.data, n = w * h;
      var L = new Float32Array(n), i, x, y;
      for (i = 0; i < n; i++) L[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.6 + d[i * 4 + 2] * 0.1;
      for (y = 0; y < h; y++) {
        var yu = ((y - 1 + h) % h) * w, yd = ((y + 1) % h) * w;
        for (x = 0; x < w; x++) {
          var e = (L[yd + (x + 1) % w] - L[yu + (x - 1 + w) % w]) * k + (tr() - 0.5) * amt;
          i = (y * w + x) * 4;
          d[i] += e; d[i + 1] += e; d[i + 2] += e;
        }
      }
      g.putImageData(im, 0, 0);
    }
    // ===== FIM DA PARTE 1 =====
    // ===== PARTE 2 =====
    // ---- alvenaria: blocos, juntas, manchas, escorridos, lascas ----
    var stoneTex = canvasTex(512, 512, function (g, w, h) {
      var i, r;
      g.fillStyle = '#e2eae4'; g.fillRect(0, 0, w, h);
      for (i = 0; i < 100; i++) {
        blob(g, w, h, tr() * w, tr() * h, tq(30, 110),
          tr() < 0.55 ? '132,160,147' : '248,252,249', tq(0.05, 0.13));
      }
      var rows = 8, rh = h / rows;
      for (r = 0; r < rows; r++) {
        var y0 = r * rh, x = tr() * w, end = x + w;
        while (x < end - 1) {
          var bw = Math.min(tq(80, 175), end - x);
          var tone = tr() < 0.5 ? 'rgba(104,136,123,' + tq(0, 0.13) + ')' : 'rgba(255,255,255,' + tq(0, 0.12) + ')';
          g.fillStyle = tone;
          g.fillRect(x % w, y0, bw, rh); g.fillRect(x % w - w, y0, bw, rh);
          var jx = x % w;
          g.fillStyle = 'rgba(42,64,56,.5)'; g.fillRect(jx, y0, 2.6, rh);
          g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(jx + 2.6, y0, 1.2, rh);
          if (tr() < 0.5) { // escorrido de sujeira descendo da junta
            var sx = (x + tq(6, bw - 14)) % w, sl = rh * tq(0.6, 1.9), sw = tq(5, 18);
            var gr = g.createLinearGradient(0, y0, 0, y0 + sl);
            gr.addColorStop(0, 'rgba(56,90,77,.2)'); gr.addColorStop(1, 'rgba(56,90,77,0)');
            g.fillStyle = gr; g.fillRect(sx, y0, sw, sl);
            if (y0 + sl > h) g.fillRect(sx, y0 - h, sw, sl);
          }
          if (tr() < 0.36) { // lasca no canto do bloco
            g.fillStyle = 'rgba(66,92,82,.34)';
            g.beginPath(); g.moveTo(jx + 2, y0 + 3); g.lineTo(jx + tq(8, 22), y0 + 3); g.lineTo(jx + 2, y0 + tq(8, 20)); g.fill();
          }
          x += bw;
        }
        // sombra suave embaixo da fiada: cada bloco ganha volume
        var sg = g.createLinearGradient(0, y0 + rh - 12, 0, y0 + rh);
        sg.addColorStop(0, 'rgba(60,88,76,0)'); sg.addColorStop(1, 'rgba(60,88,76,.2)');
        g.fillStyle = sg; g.fillRect(0, y0 + rh - 12, w, 12);
        g.fillStyle = 'rgba(42,64,56,.55)'; g.fillRect(0, y0, w, 2.8);
        g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, y0 + 2.8, w, 1.4);
      }
      for (i = 0; i < 26; i++) { // líquen pálido
        blob(g, w, h, tr() * w, tr() * h, tq(5, 16), tr() < 0.5 ? '150,190,170' : '236,246,232', tq(0.18, 0.34));
      }
      for (i = 0; i < 20; i++) {
        crackW(g, w, h, walk(tr() * w, tr() * h, tr() * TAU, 3 + (tr() * 5 | 0), tq(12, 30), 1.4), tq(0.8, 1.8), 'rgba(38,58,50,.55)');
      }
      finish(g, w, h, 12, 0.3);
    });

    // ---- rocha natural: estratos ondulados, fraturas, pintas ----
    var rockTex = canvasTex(512, 512, function (g, w, h) {
      var i;
      g.fillStyle = '#d9e3dd'; g.fillRect(0, 0, w, h);
      for (i = 0; i < 70; i++) {
        blob(g, w, h, tr() * w, tr() * h, tq(25, 120), tr() < 0.6 ? '114,145,132' : '250,253,251', tq(0.05, 0.14));
      }
      var y = 0;
      while (y < h) {
        var th = tq(4, 24), ph = tr() * TAU, k = 1 + (tr() * 3 | 0), amp = tq(3, 14);
        g.fillStyle = tr() < 0.55 ? 'rgba(86,116,104,' + tq(0.07, 0.2) + ')' : 'rgba(255,255,255,' + tq(0.07, 0.2) + ')';
        for (var x = 0; x < w; x += 4) {
          var yy = y + Math.sin(x / w * TAU * k + ph) * amp;
          g.fillRect(x, yy, 4, th);
          if (yy + th > h) g.fillRect(x, yy - h, 4, th);
          if (yy < 0) g.fillRect(x, yy + h, 4, th);
        }
        y += th + tq(2, 14);
      }
      for (i = 0; i < 26; i++) {
        crackW(g, w, h, walk(tr() * w, tr() * h, tq(0.6, 2.5), 3 + (tr() * 6 | 0), tq(14, 36), 1.1), tq(0.8, 2.2), 'rgba(34,54,46,.52)');
      }
      for (i = 0; i < 900; i++) {
        g.fillStyle = 'rgba(50,72,64,' + tq(0.1, 0.3) + ')';
        g.fillRect(tr() * w, tr() * h, tq(1, 2.5), tq(1, 2.5));
      }
      finish(g, w, h, 15, 0.42);
    });

    // ---- pátina verde-azulada dos telhados ----
    var roofTex = canvasTex(256, 256, function (g, w, h) {
      var i;
      g.fillStyle = '#2f8f86'; g.fillRect(0, 0, w, h);
      for (i = 0; i < 54; i++) blob(g, w, h, tr() * w, tr() * h, tq(14, 60), tr() < 0.5 ? '116,210,192' : '12,66,60', tq(0.12, 0.3));
      for (var y = 0; y < h; y += 16) {
        var off = (y / 16) % 2 ? 8 : 0;
        for (var x = off; x < w + off; x += 16) { // escamas de telha, tom por peça
          g.fillStyle = tr() < 0.5 ? 'rgba(8,46,42,' + tq(0, 0.2) + ')' : 'rgba(170,240,225,' + tq(0, 0.14) + ')';
          g.fillRect(x % w, y, 15, 16);
          g.fillStyle = 'rgba(8,46,42,.3)'; g.fillRect(x % w, y, 1.4, 16);
        }
        g.fillStyle = 'rgba(8,46,42,.42)'; g.fillRect(0, y, w, 2);
        g.fillStyle = 'rgba(170,240,225,.2)'; g.fillRect(0, y + 2, w, 1);
      }
      for (i = 0; i < 26; i++) {
        var sx = tr() * w, gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, 'rgba(160,240,222,0)'); gr.addColorStop(0.5, 'rgba(160,240,222,.18)'); gr.addColorStop(1, 'rgba(160,240,222,0)');
        g.fillStyle = gr; g.fillRect(sx, 0, tq(2, 7), h);
      }
      finish(g, w, h, 12, 0.3);
    });

    // ---- chão: placas irregulares de pedra branca, emendáveis ----
    function platesCanvas(S, N) {
      var c = document.createElement('canvas'); c.width = c.height = S;
      var g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data;
      var jx = [], jy = [], tn = [], i, x, y, a, b;
      for (i = 0; i < N * N; i++) { jx.push(tq(0.12, 0.88)); jy.push(tq(0.12, 0.88)); tn.push(tq(-1, 1)); }
      for (y = 0; y < S; y++) {
        var fy = y / S;
        for (x = 0; x < S; x++) {
          var fx = x / S;
          var u = fx * N + 0.26 * Math.sin(TAU * (fy * 2 + 0.2)) + 0.09 * Math.sin(TAU * (fy * 6 + fx * 3));
          var v = fy * N + 0.26 * Math.sin(TAU * (fx * 2 + 0.7)) + 0.09 * Math.sin(TAU * (fx * 7 - fy * 2));
          var xi = Math.floor(u), yi = Math.floor(v), f1 = 9, f2 = 9, id1 = 0;
          for (b = -1; b <= 1; b++) {
            for (a = -1; a <= 1; a++) {
              var cx = xi + a, cy = yi + b;
              var id = ((cy % N + N) % N) * N + ((cx % N + N) % N);
              var dx = cx + jx[id] - u, dy = cy + jy[id] - v, q = dx * dx + dy * dy;
              if (q < f1) { f2 = f1; f1 = q; id1 = id; } else if (q < f2) f2 = q;
            }
          }
          var edge = Math.sqrt(f2) - Math.sqrt(f1);
          var k = 0.5 + 0.5 * Math.sin(TAU * (fx * 2 + 0.2)) * Math.sin(TAU * (fy * 3 + 0.6));
          var cw = 0.008 + 0.045 * k; // junta ora larga, ora quase fechada
          var e = smooth(cw * 0.3, cw + 0.02, edge);
          var m = (1 + tn[id1] * 0.07) * (0.5 + 0.5 * e) * (0.93 + 0.07 * smooth(0, 0.3, edge));
          i = (y * S + x) * 4;
          d[i] = 217 * m; d[i + 1] = 227 * m; d[i + 2] = 221 * m; d[i + 3] = 255;
        }
      }
      g.putImageData(im, 0, 0);
      return c;
    }
    var groundTex = canvasTex(1024, 1024, function (g, w, h) {
      var i, j;
      g.imageSmoothingEnabled = true;
      g.drawImage(platesCanvas(384, 7), 0, 0, w, h);
      for (i = 0; i < 130; i++) {
        var c = tr();
        blob(g, w, h, tr() * w, tr() * h, tq(40, 200),
          c < 0.45 ? '120,147,134' : c < 0.85 ? '246,250,248' : '200,202,188', tq(0.05, 0.12));
      }
      for (i = 0; i < 16; i++) { // rachaduras principais com ramificações
        var p = walk(tr() * w, tr() * h, tr() * TAU, 9 + (tr() * 9 | 0), tq(26, 58), 0.9);
        var lw = tq(1.5, 3);
        crackW(g, w, h, p, lw, 'rgba(28,44,38,.6)');
        var nb = 2 + (tr() * 3 | 0);
        for (j = 0; j < nb; j++) {
          var k = 2 * (1 + (tr() * (p.length / 2 - 2) | 0));
          crackW(g, w, h, walk(p[k], p[k + 1], tr() * TAU, 3 + (tr() * 5 | 0), tq(14, 34), 1.2), lw * 0.55, 'rgba(32,48,42,.48)');
        }
      }
      for (i = 0; i < 90; i++) { // fios de rachadura
        strokeW(g, w, h, walk(tr() * w, tr() * h, tr() * TAU, 2 + (tr() * 4 | 0), tq(8, 22), 1.5), tq(0.6, 1.1), 'rgba(40,58,50,.32)', 0, 0);
      }
      for (i = 0; i < 700; i++) { // poros e pequenas cavidades
        var px = tr() * w, py = tr() * h, pr = tq(0.8, 2.6);
        g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(px + 0.8, py + 0.8, pr, 0, TAU); g.fill();
        g.fillStyle = 'rgba(40,58,50,' + tq(0.16, 0.34) + ')'; g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill();
      }
      finish(g, w, h, 9, 0.28);
    });
    // ===== FIM DA PARTE 2 =====
    // ===== PARTE 3 =====
    // ---- runas dos discos: só o traçado (usado no sulco e no brilho) ----
    function runeLines(g, w, col) {
      var c = w / 2, k = w / 512, i, a;
      g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round';
      function ring(r, lw) { g.lineWidth = lw * k; g.beginPath(); g.arc(c, c, r * k, 0, TAU); g.stroke(); }
      ring(242, 6); ring(224, 2.2); ring(168, 2.2); ring(150, 5); ring(100, 2.2); ring(64, 4.5); ring(26, 3);
      for (i = 0; i < 72; i++) {
        a = i * TAU / 72; var r0 = 228, r1 = i % 6 === 0 ? 240 : 234;
        g.lineWidth = (i % 6 === 0 ? 3 : 1.6) * k; g.beginPath();
        g.moveTo(c + Math.cos(a) * r0 * k, c + Math.sin(a) * r0 * k);
        g.lineTo(c + Math.cos(a) * r1 * k, c + Math.sin(a) * r1 * k); g.stroke();
      }
      g.font = 'bold ' + Math.round(36 * k) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var word = 'ΘΑΝΑΤΟΣ·', n = 24;
      for (i = 0; i < n; i++) {
        a = i * TAU / n - PI / 2;
        g.save(); g.translate(c + Math.cos(a) * 196 * k, c + Math.sin(a) * 196 * k); g.rotate(a + PI / 2);
        g.fillText(word.charAt(i % word.length), 0, 0); g.restore();
      }
      g.lineWidth = 2.6 * k; g.beginPath(); // heptagrama
      for (i = 0; i <= 7; i++) {
        a = i * 3 * TAU / 7 - PI / 2;
        var hx = c + Math.cos(a) * 150 * k, hy = c + Math.sin(a) * 150 * k;
        if (i) g.lineTo(hx, hy); else g.moveTo(hx, hy);
      }
      g.stroke();
      for (i = 0; i < 7; i++) {
        a = i * TAU / 7 - PI / 2;
        g.beginPath(); g.arc(c + Math.cos(a) * 150 * k, c + Math.sin(a) * 150 * k, 9 * k, 0, TAU); g.stroke();
      }
      for (i = 0; i < 14; i++) {
        a = i * TAU / 14; g.lineWidth = 2 * k; g.beginPath();
        g.moveTo(c + Math.cos(a) * 66 * k, c + Math.sin(a) * 66 * k);
        g.lineTo(c + Math.cos(a + 0.22) * 98 * k, c + Math.sin(a + 0.22) * 98 * k); g.stroke();
      }
      g.lineWidth = 3 * k; g.beginPath(); // olho central
      g.moveTo(c - 44 * k, c); g.quadraticCurveTo(c, c - 30 * k, c + 44 * k, c);
      g.quadraticCurveTo(c, c + 30 * k, c - 44 * k, c); g.stroke();
      g.beginPath(); g.arc(c, c, 9 * k, 0, TAU); g.fill();
    }
    // base: pedra antiga, manchada e trincada, com o desenho escavado
    var runeBase = canvasTex(512, 512, function (g, w, h) {
      var c = w / 2, i;
      var bg = g.createRadialGradient(c, c, 0, c, c, c);
      bg.addColorStop(0, '#a5b9af'); bg.addColorStop(0.7, '#869f94'); bg.addColorStop(1, '#5a7369');
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      for (i = 0; i < 46; i++) blob(g, w, h, tr() * w, tr() * h, tq(16, 70), tr() < 0.6 ? '44,76,67' : '226,238,231', tq(0.08, 0.22));
      g.strokeStyle = 'rgba(24,140,128,.16)'; g.lineWidth = 34; g.beginPath(); g.arc(c, c, 196, 0, TAU); g.stroke();
      for (i = 0; i < 9; i++) crackW(g, w, h, walk(tr() * w, tr() * h, tr() * TAU, 5 + (tr() * 6 | 0), tq(16, 38), 1), tq(1, 2.4), 'rgba(24,42,36,.6)');
      g.save(); g.translate(1.8, 1.8); runeLines(g, w, 'rgba(255,255,255,.38)'); g.restore();
      runeLines(g, w, '#0e403c');
      finish(g, w, h, 14, 0.25);
    }, true);
    // brilho: só no sulco e gasto em alguns trechos
    var runeGlow = canvasTex(512, 512, function (g, w, h) {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      g.shadowColor = 'rgba(60,230,210,.55)'; g.shadowBlur = 6;
      runeLines(g, w, '#4fe0cf');
      g.shadowBlur = 0; g.shadowColor = 'rgba(0,0,0,0)';
      for (var i = 0; i < 24; i++) blob(g, w, h, tr() * w, tr() * h, tq(20, 70), '0,0,0', tq(0.35, 0.75));
    }, true);

    // ---- anel do portal (fundo transparente, linhas claras) ----
    var portalTex = canvasTex(1024, 1024, function (g, w) {
      var c = w / 2, i, a;
      g.clearRect(0, 0, w, w);
      g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff';
      g.shadowColor = 'rgba(255,255,255,.75)'; g.shadowBlur = 10;
      function ring(r, lw) { g.lineWidth = lw; g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); }
      ring(496, 6); ring(482, 2.5); ring(410, 2.5); ring(396, 8);
      g.font = 'bold 58px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var word = 'ΘΑΝΑΤΟΣ ✦ ', n = 40;
      for (i = 0; i < n; i++) {
        a = i * TAU / n;
        g.save(); g.translate(c + Math.cos(a) * 446, c + Math.sin(a) * 446); g.rotate(a + PI / 2);
        g.fillText(word.charAt(i % word.length), 0, 0); g.restore();
      }
      for (i = 0; i < 120; i++) {
        a = i * TAU / 120; g.lineWidth = i % 10 === 0 ? 6 : 2.2; g.beginPath();
        var r1 = i % 10 === 0 ? 344 : 362;
        g.moveTo(c + Math.cos(a) * 374, c + Math.sin(a) * 374);
        g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.stroke();
      }
      g.lineWidth = 4; // arcos partidos por dentro
      for (i = 0; i < 12; i++) {
        a = i * TAU / 12 + 0.06;
        g.beginPath(); g.arc(c, c, 330, a, a + TAU / 12 - 0.12); g.stroke();
      }
    }, true);

    // ---- medalhão gravado no piso da arena (muito discreto) ----
    var medalTex = canvasTex(512, 512, function (g, w) {
      var c = w / 2, i, a;
      g.clearRect(0, 0, w, w);
      function ring(r, lw, al) {
        g.lineWidth = lw; g.strokeStyle = 'rgba(255,255,255,' + al * 0.9 + ')';
        g.beginPath(); g.arc(c + 1.2, c + 1.2, r, 0, TAU); g.stroke();
        g.strokeStyle = 'rgba(24,44,38,' + al + ')'; g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke();
      }
      ring(250, 3, 0.5); ring(240, 1.6, 0.4); ring(176, 1.6, 0.4); ring(166, 3, 0.45);
      g.strokeStyle = 'rgba(47,216,200,.35)'; g.lineWidth = 1.6; g.beginPath(); g.arc(c, c, 245, 0, TAU); g.stroke();
      g.font = 'bold 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var word = 'ΘΑΝΑΤΟΣ·', n = 32;
      for (i = 0; i < n; i++) {
        a = i * TAU / n;
        g.save(); g.translate(c + Math.cos(a) * 208, c + Math.sin(a) * 208); g.rotate(a + PI / 2);
        g.fillStyle = 'rgba(255,255,255,.26)'; g.fillText(word.charAt(i % word.length), 1.2, 1.2);
        g.fillStyle = 'rgba(24,44,38,.32)'; g.fillText(word.charAt(i % word.length), 0, 0);
        g.restore();
      }
    }, true);

    // ---- atlas de nuvens: 2 cúmulos sombreados + 2 véus estratos ----
    var cloudTex = canvasTex(512, 512, function (g) {
      var cell, i;
      g.clearRect(0, 0, 512, 512);
      for (cell = 0; cell < 4; cell++) {
        var ox = (cell % 2) * 256, oy = (cell >> 1) * 256;
        if (cell < 2) {
          for (i = 0; i < 42; i++) {
            var gx = ox + 128 + (tr() + tr() + tr() - 1.5) * 70, gy = oy + 152 - Math.abs(tr() + tr() - 1) * 74, r = tq(16, 44);
            var gr = g.createRadialGradient(gx, gy, 0, gx, gy, r);
            gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = gr; g.fillRect(gx - r, gy - r, r * 2, r * 2);
          }
          g.globalCompositeOperation = 'source-atop';
          var sh = g.createLinearGradient(0, oy + 70, 0, oy + 215);
          sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(120,172,150,.3)'); sh.addColorStop(1, 'rgba(76,128,106,.72)');
          g.fillStyle = sh; g.fillRect(ox, oy, 256, 256);
          g.globalCompositeOperation = 'source-over';
        } else {
          for (i = 0; i < 18; i++) {
            g.save(); g.translate(ox + 128 + (tr() - 0.5) * 90, oy + 128 + (tr() - 0.5) * 60); g.scale(3.4, 0.55);
            var r2 = tq(18, 30), g2 = g.createRadialGradient(0, 0, 0, 0, 0, r2);
            g2.addColorStop(0, 'rgba(255,255,255,.4)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = g2; g.fillRect(-r2, -r2, r2 * 2, r2 * 2); g.restore();
          }
        }
      }
    }, true);
    // ===== FIM DA PARTE 3 =====
// ===== PARTE 4 =====
    // ---- névoa: cascata (rola na vertical) e faixa baixa (horizontal) ----
    var mistFallTex = canvasTex(128, 256, function (g, w, h) {
      var i;
      g.clearRect(0, 0, w, h);
      for (i = 0; i < 70; i++) {
        var x = tq(10, w - 10), sw = tq(2, 13), y = tr() * h, l = tq(40, 170);
        var al = tq(0.15, 0.42);
        for (var c = 0; c < 2; c++) {
          var yy = y - c * h, gr = g.createLinearGradient(0, yy, 0, yy + l);
          gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + al + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr; g.fillRect(x, yy, sw, l);
        }
      }
      for (i = 0; i < 30; i++) blob(g, w, h, tq(20, w - 20), tr() * h, tq(10, 26), '255,255,255', tq(0.12, 0.3));
      g.globalCompositeOperation = 'destination-in';
      var e = g.createLinearGradient(0, 0, w, 0);
      e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.3, 'rgba(0,0,0,1)'); e.addColorStop(0.7, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = e; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    });
    var mistBandTex = canvasTex(256, 64, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      for (var i = 0; i < 46; i++) blob(g, w, h, tr() * w, tq(18, 46), tq(12, 30), '255,255,255', tq(0.2, 0.45));
      g.globalCompositeOperation = 'destination-in';
      var e = g.createLinearGradient(0, 0, 0, h);
      e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.5, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,.55)');
      g.fillStyle = e; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    });
    mistBandTex.wrapT = THREE.ClampToEdgeWrapping;

    var glowTex = canvasTex(128, 128, function (g) { // halo em anel (discos)
      var r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, 'rgba(255,255,255,.12)');
      r.addColorStop(0.64, 'rgba(255,255,255,.8)'); r.addColorStop(0.74, 'rgba(255,255,255,.25)');
      r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    }, true);
    var aoTex = canvasTex(128, 128, function (g) { // sombra de contato
      var r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    }, true);
    var fissTex = canvasTex(64, 128, function (g, w, h) { // núcleo claro, halo violeta
      g.clearRect(0, 0, w, h);
      var gr = g.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, 'rgba(52,22,120,0)'); gr.addColorStop(0.24, 'rgba(58,26,130,.5)');
      gr.addColorStop(0.38, 'rgba(110,64,245,.88)'); gr.addColorStop(0.47, 'rgba(178,146,255,1)');
      gr.addColorStop(0.5, 'rgba(238,230,255,1)'); gr.addColorStop(0.53, 'rgba(178,146,255,1)');
      gr.addColorStop(0.62, 'rgba(110,64,245,.88)'); gr.addColorStop(0.76, 'rgba(58,26,130,.5)');
      gr.addColorStop(1, 'rgba(52,22,120,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 14; i++) { g.fillStyle = 'rgba(20,0,60,' + tq(0.05, 0.2) + ')'; g.fillRect(0, tr() * h, w, tq(2, 8)); }
    });
    var fissGlowTex = canvasTex(64, 8, function (g, w, h) { // luz violeta na pedra
      g.clearRect(0, 0, w, h);
      var gr = g.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, 'rgba(134,96,255,0)'); gr.addColorStop(0.25, 'rgba(134,96,255,.1)');
      gr.addColorStop(0.5, 'rgba(134,96,255,.55)'); gr.addColorStop(0.75, 'rgba(134,96,255,.1)');
      gr.addColorStop(1, 'rgba(134,96,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    var ribbonTex = canvasTex(64, 256, function (g, w, h) { // seda roxa
      var gr = g.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, 'rgba(96,48,214,0)'); gr.addColorStop(0.1, 'rgba(104,56,226,.88)');
      gr.addColorStop(0.36, 'rgba(136,90,248,1)'); gr.addColorStop(0.52, 'rgba(186,154,255,1)');
      gr.addColorStop(0.68, 'rgba(128,82,244,1)'); gr.addColorStop(0.9, 'rgba(96,50,214,.88)');
      gr.addColorStop(1, 'rgba(96,48,214,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 26; i++) { g.fillStyle = 'rgba(' + (tr() < 0.55 ? '36,8,86' : '222,204,255') + ',' + tq(0.06, 0.2) + ')'; g.fillRect(0, tr() * h, w, tq(2, 12)); }
      g.fillStyle = 'rgba(230,215,255,.5)'; g.fillRect(w * 0.16, 0, 1.6, h); g.fillRect(w * 0.82, 0, 1.6, h);
    });
    // asfódelos e capim pálido (flor dos mortos na mitologia grega)
    function grassArt(g, mask) {
      var i, j, keep = ts;
      function F(c) { return mask ? '#ffffff' : c; }
      g.fillStyle = mask ? '#000000' : '#c9ddd2'; g.fillRect(0, 0, 512, 256);
      for (i = 0; i < 46; i++) { // capim
        var bx = 128 + (tr() - 0.5) * 120, bh = tq(90, 230), bend = (tr() - 0.5) * 90, bw = tq(3, 7);
        var c = tr(); g.fillStyle = F(c < 0.4 ? '#e6f1ea' : c < 0.75 ? '#cfe2d8' : '#afc9bc');
        g.beginPath(); g.moveTo(bx - bw, 256); g.quadraticCurveTo(bx + bend * 0.3, 256 - bh * 0.6, bx + bend, 256 - bh);
        g.quadraticCurveTo(bx + bend * 0.3 + bw * 0.4, 256 - bh * 0.6, bx + bw, 256); g.fill();
      }
      for (i = 0; i < 7; i++) { // asfódelos
        var fx = 384 + (tr() - 0.5) * 150, fh = tq(140, 235), fb = (tr() - 0.5) * 40;
        g.strokeStyle = F('#bcd3c7'); g.lineWidth = 3.2; g.beginPath(); g.moveTo(fx, 256); g.quadraticCurveTo(fx + fb * 0.2, 256 - fh * 0.5, fx + fb, 256 - fh); g.stroke();
        for (j = 0; j < 9; j++) {
          var t2 = 0.55 + j * 0.05, px = fx + fb * t2 * t2 + (tr() - 0.5) * 16, py = 256 - fh * t2 - tr() * 8, pr = tq(4, 7);
          g.fillStyle = F(j % 3 ? '#f6fbf8' : '#e9e0f6');
          for (var p = 0; p < 6; p++) { var a = p * TAU / 6 + tr(); g.beginPath(); g.ellipse(px + Math.cos(a) * pr * 0.7, py + Math.sin(a) * pr * 0.7, pr * 0.6, pr * 0.32, a, 0, TAU); g.fill(); }
          g.fillStyle = F('#8f78c8'); g.beginPath(); g.arc(px, py, 1.6, 0, TAU); g.fill();
        }
        for (j = 0; j < 4; j++) { // folhas
          g.fillStyle = F('#c4d9cd'); var lx = fx + (tr() - 0.5) * 20;
          g.beginPath(); g.moveTo(lx - 3, 256); g.quadraticCurveTo(lx + (tr() - 0.5) * 40, 256 - tq(40, 90), lx + (tr() - 0.5) * 60, 256 - tq(60, 110)); g.lineTo(lx + 3, 256); g.fill();
        }
      }
      if (!mask) ts = keep; // a máscara repete exatamente o mesmo desenho
    }
    var grassTex = canvasTex(512, 256, function (g) { grassArt(g, false); }, true);
    var grassMask = canvasTex(512, 256, function (g) { grassArt(g, true); }, true);
    // ===== FIM DA PARTE 4 =====
// ===== PARTE 5 =====
    // ======================================================== materiais
    var MATS = {
      stone: new THREE.MeshStandardMaterial({ map: stoneTex, vertexColors: true, flatShading: true, roughness: 0.9, metalness: 0 }),
      rock: new THREE.MeshStandardMaterial({ map: rockTex, vertexColors: true, flatShading: true, roughness: 1, metalness: 0 }),
      roof: new THREE.MeshStandardMaterial({ map: roofTex, vertexColors: true, flatShading: true, roughness: 0.6, metalness: 0.18 }),
      window: new THREE.MeshBasicMaterial({ vertexColors: true }),
      grass: new THREE.MeshStandardMaterial({ map: grassTex, alphaMap: grassMask, vertexColors: true, alphaTest: 0.5, roughness: 1 }),
      ao: new THREE.MeshBasicMaterial({
        map: aoTex, color: 0x0c2219, transparent: true, opacity: 0.46, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      }),
      // blocos do portal: longe demais para a névoa da cena, então já
      // vêm com a bruma embutida na cor
      portal: new THREE.MeshStandardMaterial({
        map: stoneTex, vertexColors: true, flatShading: true, roughness: 1, fog: false,
        color: 0x8db5a4, emissive: 0x2a6b57, emissiveIntensity: 0.5
      }),
      // silhuetas distantes, também com a bruma embutida
      far: new THREE.MeshStandardMaterial({
        vertexColors: true, flatShading: true, roughness: 1, fog: false,
        color: 0x7fb09c, emissive: 0x3c7f69, emissiveIntensity: 0.6
      })
    };
    MATS.stone.userData.boxUV = 0.32;
    MATS.rock.userData.boxUV = 0.2;
    MATS.roof.userData.boxUV = 0.45;
    MATS.portal.userData.boxUV = 0.14;
    var rubbleMat = new THREE.MeshStandardMaterial({ map: rockTex, color: 0xe1e9e4, flatShading: true, roughness: 1 });

    // ============================================ mescla de geometria
    // Bucket: junta peças (geometria-modelo + matriz + tom) por material
    // e vira um mesh só por material ao fechar. O tom pode ter 5 valores
    // [r, g, b, sombraBase, sombraTopo]: oclusão vertical por peça.
    var _c = new THREE.Color();
    function tintOf(t) {
      if (t == null) return [1, 1, 1];
      if (typeof t === 'number') { _c.setHex(t); return [_c.r, _c.g, _c.b]; }
      return t;
    }
    function shadeV(t, bottom, top) { t = tintOf(t); return [t[0], t[1], t[2], bottom, top]; }
    var IDENT = new THREE.Matrix4();
    function Bucket() { this.parts = {}; }
    Bucket.prototype.put = function (key, geo, m, tint) {
      (this.parts[key] = this.parts[key] || []).push({ geo: geo, m: m || IDENT, c: tintOf(tint) });
      return this;
    };
    Bucket.prototype.absorb = function (other, matrix) {
      for (var key in other.parts) {
        var list = (this.parts[key] = this.parts[key] || []);
        for (var i = 0; i < other.parts[key].length; i++) {
          var p = other.parts[key][i];
          list.push({ geo: p.geo, m: new THREE.Matrix4().multiplyMatrices(matrix, p.m), c: p.c });
        }
      }
      return this;
    };
    // junta tudo num material só (peças distantes = 1 draw call)
    Bucket.prototype.collapse = function (key, tints) {
      var all = [];
      for (var k in this.parts) {
        var t = tints && tints[k];
        for (var i = 0; i < this.parts[k].length; i++) {
          var p = this.parts[k][i], c = p.c;
          if (t) { c = c.slice(); c[0] *= t[0]; c[1] *= t[1]; c[2] *= t[2]; }
          all.push({ geo: p.geo, m: p.m, c: c });
        }
      }
      this.parts = {}; this.parts[key] = all;
      return this;
    };
    // Mescla direto em arrays tipados (sem clonar/alocar por peça).
    var _nm = new THREE.Matrix3();
    Bucket.prototype.flush = function (parent, shadeFn) {
      var made = [];
      for (var key in this.parts) {
        var mat = MATS[key], proj = mat.userData.boxUV || 0, parts = this.parts[key];
        var total = 0, totalIdx = 0, pi, pt, g;
        for (pi = 0; pi < parts.length; pi++) {
          g = parts[pi].geo;
          var nv = g.attributes.position.count, ni = g.index ? g.index.count : nv;
          total += proj ? ni : nv; totalIdx += ni;
        }
        var P = new Float32Array(total * 3), N = new Float32Array(total * 3), U = new Float32Array(total * 2),
            C = new Float32Array(total * 3), I = total > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
        var w = 0, wi = 0;
        for (pi = 0; pi < parts.length; pi++) {
          pt = parts[pi]; g = pt.geo;
          var pos = g.attributes.position.array, nor = g.attributes.normal ? g.attributes.normal.array : null,
              uva = g.attributes.uv ? g.attributes.uv.array : null, idx = g.index ? g.index.array : null;
          var me = pt.m.elements; _nm.getNormalMatrix(pt.m); var ne = _nm.elements;
          var cnt = proj ? (idx ? idx.length : pos.length / 3) : pos.length / 3, w0 = w, k;
          var ou = rnd() * 7, ov = rnd() * 7, vk = 0.95 + rnd() * 0.08;
          var hasV = pt.c.length > 3, yMin = 0, yInv = 1;
          if (hasV) {
            if (!g.boundingBox) g.computeBoundingBox();
            yMin = g.boundingBox.min.y;
            yInv = 1 / Math.max(1e-6, g.boundingBox.max.y - yMin);
          }
          for (k = 0; k < cnt; k++, w++) {
            var src = proj && idx ? idx[k] : k, s3 = src * 3, w3 = w * 3;
            var x0 = pos[s3], y0 = pos[s3 + 1], z0 = pos[s3 + 2];
            var x = me[0] * x0 + me[4] * y0 + me[8] * z0 + me[12],
                y = me[1] * x0 + me[5] * y0 + me[9] * z0 + me[13],
                z = me[2] * x0 + me[6] * y0 + me[10] * z0 + me[14];
            P[w3] = x; P[w3 + 1] = y; P[w3 + 2] = z;
            if (nor) {
              var a0 = nor[s3], b0 = nor[s3 + 1], c0 = nor[s3 + 2];
              var nx = ne[0] * a0 + ne[3] * b0 + ne[6] * c0, ny = ne[1] * a0 + ne[4] * b0 + ne[7] * c0, nz = ne[2] * a0 + ne[5] * b0 + ne[8] * c0;
              var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
              N[w3] = nx / nl; N[w3 + 1] = ny / nl; N[w3 + 2] = nz / nl;
            } else { N[w3 + 1] = 1; }
            if (!proj && uva) { U[w * 2] = uva[src * 2]; U[w * 2 + 1] = uva[src * 2 + 1]; }
            var sh = shadeFn ? shadeFn(x, y, z) * vk : vk;
            if (hasV) sh *= pt.c[3] + (pt.c[4] - pt.c[3]) * clamp01((y0 - yMin) * yInv);
            C[w3] = pt.c[0] * sh; C[w3 + 1] = pt.c[1] * sh; C[w3 + 2] = pt.c[2] * sh;
          }
          if (proj) {
            // UV projetada em caixa pela normal da face: densidade de
            // textura igual em todas as peças, sem esticar
            for (k = w0; k + 2 < w; k += 3) {
              var i0 = k * 3, i1 = i0 + 3, i2 = i0 + 6;
              var e1x = P[i1] - P[i0], e1y = P[i1 + 1] - P[i0 + 1], e1z = P[i1 + 2] - P[i0 + 2];
              var e2x = P[i2] - P[i0], e2y = P[i2 + 1] - P[i0 + 1], e2z = P[i2 + 2] - P[i0 + 2];
              var fx = Math.abs(e1y * e2z - e1z * e2y), fy = Math.abs(e1z * e2x - e1x * e2z), fz = Math.abs(e1x * e2y - e1y * e2x);
              var ax = fx >= fy && fx >= fz ? 0 : fy >= fz ? 1 : 2;
              for (var t = 0; t < 3; t++) {
                var q3 = (k + t) * 3, q2 = (k + t) * 2;
                if (ax === 0) { U[q2] = P[q3 + 2] * proj + ou; U[q2 + 1] = P[q3 + 1] * proj + ov; }
                else if (ax === 1) { U[q2] = P[q3] * proj + ou; U[q2 + 1] = P[q3 + 2] * proj + ov; }
                else { U[q2] = P[q3] * proj + ou; U[q2 + 1] = P[q3 + 1] * proj + ov; }
              }
              I[wi++] = k; I[wi++] = k + 1; I[wi++] = k + 2;
            }
          } else if (idx) {
            for (k = 0; k < idx.length; k++) I[wi++] = idx[k] + w0;
          } else {
            for (k = w0; k < w; k++) I[wi++] = k;
          }
        }
        var out = new THREE.BufferGeometry();
        out.setAttribute('position', new THREE.BufferAttribute(P, 3));
        out.setAttribute('normal', new THREE.BufferAttribute(N, 3));
        out.setAttribute('uv', new THREE.BufferAttribute(U, 2));
        out.setAttribute('color', new THREE.BufferAttribute(C, 3));
        out.setIndex(new THREE.BufferAttribute(I.subarray(0, wi), 1));
        out.computeBoundingSphere();
        var mesh = new THREE.Mesh(out, mat);
        mesh.matrixAutoUpdate = false; mesh.updateMatrix();
        if (mat.transparent) mesh.renderOrder = ORD.ao;
        parent.add(mesh);
        made.push(mesh);
      }
      this.parts = {};
      return made;
    };
    // ===== FIM DA PARTE 5 =====
// ===== PARTE 6 =====
    // Geometria "crua" para efeitos (posição, uv, cor RGBA com alfa).
    function Raw() { this.p = []; this.u = []; this.c = []; this.i = []; }
    Raw.prototype.v = function (x, y, z, u, v, r, g, b, a) {
      this.p.push(x, y, z); this.u.push(u, v); this.c.push(r, g, b, a);
      return this.p.length / 3 - 1;
    };
    Raw.prototype.quad = function (a, b, c, d) { this.i.push(a, b, c, a, c, d); };
    Raw.prototype.geo = function () {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 4));
      g.setIndex(this.i);
      return g;
    };

    var _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
    function M(x, y, z, rx, ry, rz, sx, sy, sz) {
      if (sx == null) sx = 1; if (sy == null) sy = sx; if (sz == null) sz = sx;
      _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e);
      _p.set(x || 0, y || 0, z || 0); _s.set(sx, sy, sz);
      return new THREE.Matrix4().compose(_p, _q, _s);
    }

    // deforma vértices pelo hash da posição (vértices coincidentes
    // andam juntos: a peça continua fechada, sem rasgos)
    function deform(geo, fn) {
      var p = geo.attributes.position, v = new THREE.Vector3();
      geo.computeBoundingBox();
      var bb = geo.boundingBox;
      for (var i = 0; i < p.count; i++) {
        v.set(p.getX(i), p.getY(i), p.getZ(i));
        var h1 = hash3(v.x, v.y, v.z), h2 = hash3(v.z + 3.1, v.x - 1.7, v.y + 5.3), h3 = hash3(v.y - 2.9, v.z + 7.1, v.x + 0.3);
        fn(v, (v.y - bb.min.y) / Math.max(1e-6, bb.max.y - bb.min.y), h1 - 0.5, h2 - 0.5, h3 - 0.5);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      return geo;
    }
    // caneluras (coluna) ou pregas (manto): alterna o raio por segmento
    function fluted(geo, half, amt) {
      var p = geo.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), z = p.getZ(i);
        var k = Math.cos(Math.atan2(z, x) * half) < 0 ? 1 - amt : 1;
        p.setXYZ(i, x * k, p.getY(i), z * k);
      }
      geo.computeVertexNormals();
      return geo;
    }

    // ---- geometrias-modelo reaproveitadas ----
    var G = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(1, 1, 1, 12, 1),
      cylLo: new THREE.CylinderGeometry(1, 1, 1, 7, 1),
      flute: fluted(new THREE.CylinderGeometry(0.93, 1, 1, 20, 1), 10, 0.1),
      robe: fluted(new THREE.CylinderGeometry(0.42, 1, 1, 16, 3), 8, 0.17),
      pyr: new THREE.ConeGeometry(1, 1, 4, 1),
      cone6: new THREE.ConeGeometry(1, 1, 6, 1),
      dodeca: new THREE.DodecahedronGeometry(1, 0),
      ico: new THREE.IcosahedronGeometry(1, 0),
      rock: deform(new THREE.IcosahedronGeometry(1, 0), function (v, f, a, b, c) { v.x *= 1 + a * 0.4; v.y *= 1 + b * 0.3; v.z *= 1 + c * 0.4; }),
      flat: new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2)
    };
    var cylCache = {};
    function cyl4(rt, rb, h) {
      var k = rt.toFixed(2) + '_' + rb.toFixed(2) + '_' + h.toFixed(2);
      return cylCache[k] || (cylCache[k] = new THREE.CylinderGeometry(rt, rb, h, 4, 1));
    }
    // tufos: dois cards cruzados, normais para cima (luz uniforme)
    function tuftGeo(u0) {
      var pos = [], uv = [], nor = [], idx = [];
      for (var k = 0; k < 2; k++) {
        var a = k * PI / 2, cx = Math.cos(a) * 0.5, cz = Math.sin(a) * 0.5, b = pos.length / 3;
        pos.push(-cx, 0, -cz, cx, 0, cz, cx, 1, cz, -cx, 1, -cz);
        uv.push(u0, 0, u0 + 0.5, 0, u0 + 0.5, 1, u0, 1);
        nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2); // dois lados
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      return g;
    }
    G.tuftGrass = tuftGeo(0); G.tuftFlower = tuftGeo(0.5);

    // janela ogival: vidro (brilho violeta interno), moldura, mainel
    function lancet(wd, ht, y0) {
      var sh = new THREE.Shape(), hw = wd / 2, sp = y0 + ht - wd * 0.9;
      sh.moveTo(-hw, y0); sh.lineTo(hw, y0); sh.lineTo(hw, sp);
      sh.quadraticCurveTo(hw, sp + wd * 0.62, 0, y0 + ht);
      sh.quadraticCurveTo(-hw, sp + wd * 0.62, -hw, sp); sh.lineTo(-hw, y0);
      return sh;
    }
    var frameShape = lancet(1.5, 3.05, 0);
    frameShape.holes.push(lancet(1.02, 2.62, 0.2));
    G.winFrame = new THREE.ExtrudeGeometry(frameShape, { depth: 0.24, bevelEnabled: false, curveSegments: 3 });
    G.winGlass = new THREE.ShapeGeometry(lancet(1.04, 2.64, 0.19), 4);
    function windowUnit(col, glow) {
      var b = new Bucket();
      b.put('window', G.winGlass, M(0, 0, 0.05), shadeV(col, glow, 0.5)); // luz vem de baixo, de dentro
      b.put('stone', G.winFrame, M(0, 0, 0), [0.98, 1, 0.99]);
      b.put('stone', G.box, M(0, 1.15, 0.12, 0, 0, 0, 0.09, 1.9, 0.1), [0.92, 0.95, 0.94]);
      b.put('stone', G.box, M(0, 1.55, 0.12, 0, 0, 0, 1.0, 0.08, 0.1), [0.92, 0.95, 0.94]);
      b.put('stone', G.box, M(0, -0.06, 0.22, 0, 0, 0, 1.7, 0.16, 0.36), [0.86, 0.9, 0.88]);
      return b;
    }
    var WIN_DIM = windowUnit(0x241a38, 1.2), WIN_LIT = windowUnit(0x6248c4, 1.45), WIN_TEAL = windowUnit(0x1d6b66, 1.25);
    function pickWin() { var r = rnd(); return r < 0.32 ? WIN_LIT : r < 0.38 ? WIN_TEAL : WIN_DIM; }

    var STONE_LT = [1, 1.01, 1], STONE_MD = [0.9, 0.93, 0.91], STONE_DK = [0.78, 0.83, 0.8];

    // rocha pendurada em degraus de estrato (base arrancada)
    function underRock(r, h, seg) {
      var NR = 8, g = new THREE.ConeGeometry(r, h, seg || 10, NR);
      var tipX = rr(-0.2, 0.2) * r, tipZ = rr(-0.2, 0.2) * r;
      return deform(g, function (v, f, a, b, c) {
        var depth = 1 - f; // fração invertida: 1 na boca larga, 0 na ponta
        var rad = Math.sqrt(v.x * v.x + v.z * v.z);
        var ledge = Math.round(f * NR) % 2 ? 0.14 : -0.06;
        var k = 1 + a * 0.42 * (0.4 + f) + ledge;
        if (f < 0.98) { v.x *= k; v.z *= k; }
        v.y += c * h * 0.05 * f;
        v.x += tipX * f * f + b * 0.1 * rad * depth;
        v.z += tipZ * f * f;
      });
    }
    function spireGeo(r, h) {
      var g = new THREE.ConeGeometry(r, h, 5 + (rnd() * 3 | 0), 5);
      var bend = rr(-0.12, 0.12) * h;
      return deform(g, function (v, f, a, b, c) {
        if (f < 0.97) { v.x += a * 0.42 * r * (1 - f * 0.5); v.z += b * 0.42 * r * (1 - f * 0.5); }
        v.x += bend * f * f;
        v.y += c * 0.06 * h * (f < 0.97 ? 1 : 0);
      });
    }
    // ===== FIM DA PARTE 6 =====
// ===== PARTE 7 =====
    // ============================================= flutuantes e fitas
    var floaters = [];
    function addFloater(obj, x, y, z, sc, tiltZ) {
      obj.position.set(x, y, z);
      obj.scale.setScalar(sc);
      obj.rotation.z = tiltZ || 0;
      obj.rotation.y = rr(-0.5, 0.5);
      root.add(obj);
      floaters.push({
        o: obj, y0: y, ph: rnd() * 6, sp: rr(0.25, 0.5),
        amp: rr(0.35, 0.7) * Math.min(sc, 1.2), ry: obj.rotation.y, rz: obj.rotation.z,
        yaw: rr(0.05, 0.12)
      });
      return obj;
    }

    // Fitas roxas chatas e longas; balanço feito no vertex shader.
    var ribbonTime = { value: 0 };
    var ribbonMat = new THREE.MeshBasicMaterial({
      map: ribbonTex, vertexColors: true, transparent: true, opacity: 0.86,
      side: THREE.DoubleSide, depthWrite: false
    });
    ribbonMat.onBeforeCompile = function (sh) {
      sh.uniforms.uRibT = ribbonTime;
      sh.vertexShader = 'attribute float aSway;\nattribute float aPh;\nuniform float uRibT;\n' +
        sh.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n' +
          'transformed.x += (sin(uRibT * 0.85 + aPh - aSway * 3.6) * 1.35 + sin(uRibT * 1.7 + aPh * 2.3 - aSway * 9.0) * 0.28) * aSway;\n' +
          'transformed.z += cos(uRibT * 0.63 + aPh * 1.7 - aSway * 2.8) * aSway * 0.95;\n' +
          'transformed.y += sin(uRibT * 0.7 + aPh - aSway * 5.0) * aSway * 0.3;');
    };
    function ribbonMesh(list) {
      var raw = new Raw(), sway = [], phs = [], N = 22;
      list.forEach(function (rb) {
        var ph = rnd() * 6, side = rnd() * PI, w = rb.w || rr(0.5, 0.85), tw = rr(-0.13, 0.13);
        var base = raw.p.length / 3;
        for (var i = 0; i <= N; i++) {
          var f = i / N;
          var x = rb.x + Math.sin(f * 4.2 + ph) * 1.2 * f, z = rb.z + Math.cos(f * 3.3 + ph) * 1.0 * f, y = rb.y - f * rb.len;
          var a = side + tw * i, sx = Math.cos(a) * w * 0.5 * (1 - f * 0.4), sz = Math.sin(a) * w * 0.5 * (1 - f * 0.4);
          var al = smooth(0, 0.05, f) * (1 - smooth(0.6, 1, f));
          var lt = 0.78 + 0.22 * Math.cos(a * 2 + 0.6); // cetim: clareia conforme vira
          raw.v(x - sx, y, z - sz, 0, f * rb.len / 5, lt, lt, 1, al);
          raw.v(x + sx, y, z + sz, 1, f * rb.len / 5, lt, lt, 1, al);
          sway.push(f, f); phs.push(ph, ph);
          if (i) raw.quad(base + (i - 1) * 2, base + (i - 1) * 2 + 1, base + i * 2 + 1, base + i * 2);
        }
      });
      var g = raw.geo();
      g.setAttribute('aSway', new THREE.Float32BufferAttribute(sway, 1));
      g.setAttribute('aPh', new THREE.Float32BufferAttribute(phs, 1));
      var m = new THREE.Mesh(g, ribbonMat);
      m.frustumCulled = false;
      m.renderOrder = ORD.ribbon;
      return m;
    }

    // ================================================== peças de ruína
    function columnBucket(h, r, broken) {
      var b = new Bucket(), t = [rr(0.9, 1), rr(0.93, 1), rr(0.9, 1)];
      b.put('stone', G.box, M(0, r * 0.3, 0, 0, 0, 0, r * 2.8, r * 0.6, r * 2.8), STONE_DK);
      b.put('stone', G.cyl, M(0, r * 0.75, 0, 0, 0, 0, r * 1.18, r * 0.3, r * 1.18), STONE_MD);
      b.put('stone', G.cyl, M(0, r * 1.0, 0, 0, 0, 0, r * 1.06, r * 0.2, r * 1.06), STONE_LT);
      b.put('stone', G.flute, M(0, h / 2 + r * 0.4, 0, 0, 0, 0, r * 0.94, h - r * 0.4, r * 0.94), shadeV(t, 0.86, broken ? 1 : 0.88));
      if (broken) {
        var top = deform(new THREE.CylinderGeometry(r * 0.87, r * 0.87, r * 1.6, 12, 2), function (v, f, a) {
          if (f > 0.5) v.y += a * r * 1.6;
        });
        b.put('stone', top, M(0, h + r * 0.4, 0), t);
      } else {
        b.put('stone', G.cyl, M(0, h + r * 0.5, 0, 0, 0, 0, r * 1.02, r * 0.22, r * 1.02), STONE_DK);
        b.put('stone', G.cyl, M(0, h + r * 0.7, 0, 0, 0, 0, r * 1.22, r * 0.24, r * 1.22), STONE_MD);
        b.put('stone', G.box, M(0, h + r * 0.98, 0, 0, 0, 0, r * 2.6, r * 0.36, r * 2.6), STONE_LT);
      }
      return b;
    }
    // arco ogival com aduelas
    function archBucket(span, hSpring, thick, collapse) {
      var b = new Bucket(), R = span, n = 7, i, side;
      b.absorb(columnBucket(hSpring, thick * 0.55, false), M(-span / 2, 0, 0));
      b.absorb(columnBucket(hSpring, thick * 0.55, false), M(span / 2, 0, 0));
      var y0 = hSpring + thick * 1.1;
      for (side = -1; side <= 1; side += 2) {
        var cx = -side * span / 2; // centro do arco no apoio oposto
        var a0 = side < 0 ? PI : 0, a1 = side < 0 ? PI - PI / 3 : PI / 3;
        for (i = 0; i < n; i++) {
          if (collapse && side > 0 && i >= n - collapse) continue;
          var am = a0 + (a1 - a0) * (i + 0.5) / n;
          var px = cx + Math.cos(am) * R, py = y0 + Math.sin(am) * R;
          var len = R * Math.abs(a1 - a0) / n * 1.02;
          b.put('stone', G.box, M(px, py, 0, 0, 0, am + PI / 2, len, thick, thick * 1.1), i % 2 ? STONE_LT : STONE_MD);
        }
      }
      if (!collapse) b.put('stone', G.box, M(0, y0 + R * 0.866 + 0.1, 0, 0, 0, 0, thick * 0.8, thick * 1.3, thick * 1.3), STONE_LT);
      return b;
    }

    // torre gótica: andares com contrafortes em dois estágios, mísulas,
    // cornijas, janelas ogivais, telhados de pátina e agulha com cogulhos
    function towerBucket(floors, hang, lod) {
      var b = new Bucket(), y = 0, h = 5.5, fl, w, sd, k;
      var roofT = [rr(0.86, 1), rr(0.9, 1.05), rr(0.9, 1.05)];
      for (fl = 0; fl < floors; fl++) {
        w = 8 - fl * 1.1;
        var tone = rr(0.92, 1.0);
        b.put('stone', G.box, M(0, y + h / 2, 0, 0, 0, 0, w, h, w), [tone, tone * 1.01, tone, 0.96, 0.76]);
        b.put('stone', G.box, M(0, y + 0.35, 0, 0, 0, 0, w + 0.5, 0.7, w + 0.5), STONE_DK);
        b.put('stone', G.box, M(0, y + h - 0.25, 0, 0, 0, 0, w + 0.8, 0.5, w + 0.8), STONE_MD);
        b.put('stone', G.box, M(0, y + h - 0.62, 0, 0, 0, 0, w + 0.35, 0.25, w + 0.35), STONE_DK);
        for (var c = 0; c < 4 && !lod; c++) {
          var sx = c & 1 ? 1 : -1, sz = c & 2 ? 1 : -1, cx = sx * w / 2, cz = sz * w / 2;
          b.put('stone', G.box, M(cx + sx * 0.12, y + h * 0.31, cz + sz * 0.12, 0, 0, 0, 1.2, h * 0.62, 1.2), shadeV(STONE_MD, 0.88, 1));
          b.put('stone', G.pyr, M(cx + sx * 0.12, y + h * 0.62 + 0.24, cz + sz * 0.12, 0, PI / 4, 0, 0.84, 0.5, 0.84), STONE_LT);
          b.put('stone', G.box, M(cx, y + h / 2, cz, 0, 0, 0, 0.86, h + 0.1, 0.86), shadeV(STONE_LT, 0.95, 0.82));
          b.put('stone', G.pyr, M(cx, y + h + 0.85, cz, 0, PI / 4, 0, 0.42, 1.7, 0.42), STONE_LT);
        }
        var nw = w > 6.5 ? 2 : 1, ws = Math.min(1, w / 7) * 0.95, nd = w > 6 ? 6 : 4;
        for (sd = 0; sd < 4 && !lod; sd++) {
          var ang = sd * PI / 2, sn = Math.sin(ang), cs = Math.cos(ang), o;
          if (sd === 2) continue; // a face de trás nunca aparece para a câmera
          for (k = 0; k < nw; k++) {
            o = nw === 2 ? (k ? 1 : -1) * w * 0.21 : 0;
            b.absorb(pickWin(), M(sn * w / 2 + cs * o, y + 1.05, cs * w / 2 - sn * o, 0, ang, 0, ws));
          }
          for (k = 0; k < nd; k++) { // mísulas sob a cornija
            o = (k - (nd - 1) / 2) * (w * 0.76 / (nd - 1));
            b.put('stone', G.box, M(sn * (w / 2 + 0.16) + cs * o, y + h - 0.92, cs * (w / 2 + 0.16) - sn * o, 0, ang, 0, 0.32, 0.38, 0.36), STONE_MD);
          }
        }
        y += h;
        var rb = (w + 3.4) * 0.72;
        b.put('roof', cyl4(w * 0.62, rb, 1.9), M(0, y + 0.95, 0, 0, PI / 4, 0), shadeV(roofT, 1.05, 0.8));
        b.put('roof', cyl4(rb * 1.02, rb * 1.02, 0.24), M(0, y + 0.02, 0, 0, PI / 4, 0), [roofT[0] * 0.66, roofT[1] * 0.72, roofT[2] * 0.72]);
        for (k = 0; k < 4 && !lod; k++) { // remates nos cantos do beiral
          var ea = k * PI / 2 + PI / 4;
          b.put('roof', G.pyr, M(Math.cos(ea) * rb * 0.96, y + 0.62, Math.sin(ea) * rb * 0.96, 0, PI / 4, 0, 0.2, 1.2, 0.2), roofT);
        }
        // musgo pálido pendurado na beira do telhado
        for (var mo = 0; mo < 3 && !lod; mo++) {
          var ma = rnd() * TAU, md = rb * 0.68;
          b.put('grass', G.tuftGrass, M(Math.cos(ma) * md, y - 0.05, Math.sin(ma) * md, PI, rnd() * 6, 0, rr(1, 1.6), rr(1.4, 2.8), rr(1, 1.6)), [0.92, 0.98, 0.95]);
        }
        y += 1.3;
      }
      if (rnd() < 0.4) { // topo quebrado
        b.put('stone', deform(new THREE.CylinderGeometry(1.1, 1.8, 3.2, 4, 2), function (v, f, a, bb) {
          if (f > 0.4) { v.y += a * 1.6; v.x += bb * 0.4; }
        }), M(0, y + 1.6, 0, 0, PI / 4, rr(-0.15, 0.15)), STONE_LT);
        b.put('stone', G.box, M(rr(-1.2, 1.2), y + 0.75, 1.3, 0.5, rnd() * 3, 0.3, 1.1, 0.8, 0.9), STONE_MD);
      } else {
        b.put('stone', G.pyr, M(0, y + 3, 0, 0, PI / 4, 0, 1.8, 6, 1.8), STONE_LT);
        b.put('roof', cyl4(1.3, 1.3, 0.35), M(0, y + 0.2, 0, 0, PI / 4, 0), roofT);
        for (var pn = 0; pn < 4; pn++) {
          var pa2 = pn * PI / 2 + PI / 4, cp = Math.cos(pa2), sp = Math.sin(pa2);
          b.put('stone', G.pyr, M(cp * 1.55, y + 1.1, sp * 1.55, 0, PI / 4, 0, 0.3, 2.2, 0.3), STONE_MD);
          for (k = 1; k < 5 && !lod; k++) { // cogulhos subindo pelas quinas
            var cf = k * 0.18, cr = 1.8 * (1 - cf);
            b.put('stone', G.pyr, M(cp * cr, y + 6 * cf + 0.12, sp * cr, 0, PI / 4, 0, 0.17, 0.5, 0.17), STONE_MD);
          }
        }
        b.put('stone', G.cylLo, M(0, y + 6.6, 0, 0, 0, 0, 0.07, 1.4, 0.07), STONE_LT);
        b.put('roof', G.ico, M(0, y + 7.35, 0, 0, 0, 0, 0.22), roofT);
      }
      if (hang) {
        var j;
        b.put('rock', underRock(5.9, 9, 11), M(0, -4.4, 0, PI, rnd() * 6, 0), [0.97, 1, 0.98, 1, 0.62]);
        for (j = 0; j < (lod ? 0 : 7); j++) { // rochas agarradas no rodapé
          var ra0 = rnd() * TAU, rk = rr(0.7, 1.5);
          b.put('rock', G.rock, M(Math.cos(ra0) * 4.8, rr(-0.8, -0.1), Math.sin(ra0) * 4.8, rnd() * 3, rnd() * 3, 0, rk, rk * 0.8, rk), STONE_MD);
        }
        for (j = 0; j < (lod ? 3 : 8); j++) {
          var l = rr(4, 9), ra = rnd() * TAU, rd = rr(0.8, 3.8);
          b.put('rock', spireGeo(rr(0.6, 1.4), l), M(Math.cos(ra) * rd, -l / 2 - rr(0.5, 2), Math.sin(ra) * rd, PI, 0, 0), [0.88, 0.92, 0.9, 1, 0.66]);
        }
        for (j = 0; j < (lod ? 0 : 3); j++) { // vigas de pedra atravessadas na torre
          b.put('stone', G.box, M(rr(-2, 2), rr(2, 10), rr(-1.5, 1.5), rr(-0.3, 0.3), rnd() * 6, rr(-0.4, 0.4), rr(8, 10.5), 0.7, 0.9), STONE_MD);
        }
      }
      return b;
    }
    // ===== FIM DA PARTE 7 =====
// ===== PARTE 8 =====
    function towerShade(x, y) { return 0.84 + 0.16 * smooth(-9, 9, y); }
    var LOD_TINT = { roof: [0.1, 0.4, 0.36], rock: [0.94, 0.98, 0.96] };
    // alt = altura da base até o chão na escala da própria torre (as
    // fitas nunca atravessam o piso)
    function towerGroup(floors, hang, lod, alt) {
      var g = new THREE.Group(), b = towerBucket(floors, hang, lod);
      if (lod) b.collapse('stone', LOD_TINT);
      b.flush(g, towerShade);
      if (hang) {
        var list = [];
        for (var j = 0; j < 5; j++) { // fitas presas nos cantos dos andares
          var fl = rnd() * floors | 0, w = 8 - fl * 1.1, ca = (rnd() * 4 | 0) * PI / 2 + PI / 4, y0 = fl * 6.8 + 5.4;
          list.push({ x: Math.cos(ca) * w * 0.74, y: y0, z: Math.sin(ca) * w * 0.74, len: Math.min(rr(16, 30), (y0 + alt) * 0.88) });
        }
        list.push({ x: rr(-2, 2), y: -3, z: rr(-2, 2), len: Math.max(3, Math.min(rr(14, 24), (alt - 3) * 0.88)) });
        g.add(ribbonMesh(list));
      }
      return g;
    }

    // ilha flutuante com base esculpida em estratos
    function islandGroup(r, alt) {
      var g = new THREE.Group(), b = new Bucket(), j;
      b.put('rock', deform(new THREE.CylinderGeometry(r, r * 0.88, 1.6, 14, 2), function (v, f, a, bb) {
        var rad = Math.sqrt(v.x * v.x + v.z * v.z);
        if (rad > 0.1) { v.x *= 1 + a * 0.14; v.z *= 1 + a * 0.14; }
        if (f > 0.9 && rad > r * 0.7) v.y += bb * 0.25;
      }), M(0, 0, 0), [0.97, 1, 0.98, 0.8, 1]);
      b.put('rock', underRock(r * 0.92, r * 1.7, 12), M(0, -0.8 - r * 0.85, 0, PI, rnd() * 6, 0), [0.95, 0.99, 0.97, 0.94, 0.58]);
      var ns = 4 + (rnd() * 4 | 0);
      for (j = 0; j < ns; j++) {
        var sa = rnd() * TAU, sdd = r * rr(0.25, 0.65), sl = r * rr(0.5, 1.1);
        b.put('rock', spireGeo(r * rr(0.1, 0.2), sl), M(Math.cos(sa) * sdd, -0.8 - sl / 2 - r * rr(0.1, 0.4), Math.sin(sa) * sdd, PI, 0, 0), [0.84, 0.88, 0.86, 1, 0.66]);
      }
      var nb = 4 + (rnd() * 4 | 0);
      for (j = 0; j < nb; j++) {
        var ba = rnd() * TAU, bs = rr(0.35, 0.8);
        b.put('rock', G.rock, M(Math.cos(ba) * r * 0.84, 0.6 + bs * 0.4, Math.sin(ba) * r * 0.84, rnd() * 3, rnd() * 3, 0, bs, bs * rr(0.6, 1), bs), [0.94, 0.98, 0.95]);
      }
      var n = 2 + (rnd() * 4 | 0);
      for (j = 0; j < n; j++) {
        var aa = rnd() * TAU, dd = rnd() * r * 0.6;
        var ox = Math.cos(aa) * dd, oz = Math.sin(aa) * dd;
        if (rnd() < 0.4 && r > 4.5) b.absorb(towerBucket(2, false, true).collapse('stone', LOD_TINT), M(ox, 0.8, oz, 0, rnd() * 6, 0, 0.38));
        else b.absorb(columnBucket(rr(1.6, 4.6), 0.42, rnd() < 0.5), M(ox, 0.75, oz, 0, rnd() * 6, 0));
      }
      var nt = 5 + (rnd() * 6 | 0);
      for (j = 0; j < nt; j++) {
        var ta = rnd() * TAU, td = Math.sqrt(rnd()) * r * 0.8, tk = rr(0.7, 1.3);
        b.put('grass', rnd() < 0.5 ? G.tuftFlower : G.tuftGrass, M(Math.cos(ta) * td, 0.78, Math.sin(ta) * td, 0, rnd() * 6, 0, tk), [rr(0.9, 1), 1, rr(0.92, 1)]);
      }
      for (j = 0; j < 4; j++) { // raízes/musgo pendurados da borda
        var ha = rnd() * TAU;
        b.put('grass', G.tuftGrass, M(Math.cos(ha) * r * 0.9, -0.6, Math.sin(ha) * r * 0.9, PI, rnd() * 6, 0, rr(1.2, 2), rr(1.6, 3), rr(1.2, 2)), [0.9, 0.97, 0.94]);
      }
      b.flush(g, towerShade);
      if (r > 3.4) g.add(ribbonMesh([{ x: r * 0.5, y: -0.6, z: r * 0.6, len: Math.min(rr(10, 16), alt * 0.85) }]));
      return g;
    }

    // cascata de névoa caindo da borda da ilha, virada para a arena
    var mistFallMat = new THREE.MeshBasicMaterial({
      map: mistFallTex, vertexColors: true, transparent: true, depthWrite: false,
      side: THREE.DoubleSide, color: 0xe4fbf1, opacity: 0.58
    });
    mistFallTex.repeat.set(1, 1.6);
    function addCascade(island, r, worldY) {
      var sc = island.scale.x;
      var toArena = Math.atan2(-island.position.x, -island.position.z + 6);
      var raw = new Raw(), L = Math.min(34, (worldY - 0.5) / sc * 0.9);
      for (var k = 0; k < 2; k++) {
        var al = toArena - island.rotation.y + (k ? rr(0.5, 0.9) : 0);
        var rx = Math.sin(al), rz = Math.cos(al), tx = Math.cos(al), tz = -Math.sin(al);
        var w0 = r * (k ? 0.35 : 0.55), base = raw.p.length / 3, NS = 10;
        for (var i = 0; i <= NS; i++) {
          var f = i / NS, out = r * 0.95 + r * (0.12 * f + 0.3 * f * f);
          var cx = rx * out, cz = rz * out, y = 0.7 - f * L, w = w0 * (1 + f * 1.6);
          var a = smooth(0, 0.08, f) * (1 - smooth(0.45, 1, f)) * (k ? 0.7 : 1);
          raw.v(cx - tx * w, y, cz - tz * w, 0, f * L / 9, 1, 1, 1, a);
          raw.v(cx + tx * w, y, cz + tz * w, 1, f * L / 9, 1, 1, 1, a);
          if (i) raw.quad(base + (i - 1) * 2, base + (i - 1) * 2 + 1, base + i * 2 + 1, base + i * 2);
        }
      }
      var m = new THREE.Mesh(raw.geo(), mistFallMat);
      m.frustumCulled = false;
      m.renderOrder = ORD.fall;
      island.add(m);
    }

    // ========================================================== céu
    var NOISE_GLSL = [
      'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
      'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
      ' return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}'
    ].join('\n');
    var sunDir = new THREE.Vector3(0, 25.5, -142).normalize();
    var skyU = { uTime: { value: 0 }, uSun: { value: sunDir } };
    var sky = new THREE.Mesh(
      new THREE.SphereGeometry(170, 48, 24),
      new THREE.ShaderMaterial({
        uniforms: skyU, side: THREE.BackSide, fog: false, depthWrite: false,
        vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: [
          'uniform vec3 uSun; uniform float uTime; varying vec3 vP;',
          NOISE_GLSL,
          'void main(){',
          ' vec3 d=normalize(vP); float h=d.y;',
          ' vec3 hor=vec3(.561,.831,.722), low=vec3(.33,.72,.56), mid=vec3(.07,.43,.25), top=vec3(.011,.098,.059);',
          ' vec3 col=mix(hor,low,smoothstep(0.,.1,h));',
          ' col=mix(col,mid,smoothstep(.06,.38,h));',
          ' col=mix(col,top,smoothstep(.32,.94,h));',
          ' col=mix(col,hor*.93,1.-smoothstep(-.25,0.,h));',
          ' vec2 q=d.xz/(max(h,-.2)+.38);',
          ' float n=vn(q*1.5+vec2(uTime*.004,0.))*.65+vn(q*3.6-vec2(0.,uTime*.006))*.35;',
          ' float band=smoothstep(.08,.4,h)*(1.-smoothstep(.75,1.,h));',
          // mármore escuro: dá volume ao verde, sem ficar chapado
          ' col*=1.-.24*smoothstep(.42,.8,1.-n)*band;',
          // aurora em cortinas: borda de baixo marcada, some para cima
          ' float az=d.x/(abs(d.z)+.4);',
          ' float y1=h-(.19+.05*sin(az*2.3+uTime*.021)+.1*n);',
          ' float y2=h-(.35+.06*sin(az*1.7-uTime*.017+2.)+.09*n);',
          ' float s1=.45+.55*vn(vec2(az*22.+uTime*.05,h*1.5));',
          ' float s2=.45+.55*vn(vec2(az*17.-uTime*.04,h*1.5+7.));',
          ' float c1=smoothstep(0.,.05,y1)*exp(-max(y1,0.)*9.);',
          ' float c2=smoothstep(0.,.05,y2)*exp(-max(y2,0.)*7.);',
          ' col+=vec3(.05,.34,.31)*c1*s1*.36+vec3(.3,.16,.52)*c2*s2*.36;',
          // sol pálido, halo contido e raios largos quase imperceptíveis
          ' float s=max(dot(d,uSun),0.);',
          ' vec3 sr=normalize(cross(vec3(0.,1.,0.),uSun)); vec3 su=cross(uSun,sr);',
          ' float an=atan(dot(d,su),dot(d,sr));',
          ' float ray=.5+.5*sin(an*7.+uTime*.05)*sin(an*12.-uTime*.04);',
          ' col+=vec3(.5,.82,.7)*pow(s,7.)*.12+vec3(.6,.92,.82)*pow(s,26.)*ray*.12;',
          ' col+=vec3(.85,1.,.94)*pow(s,70.)*.2+vec3(.95,1.,.97)*pow(s,700.)*.36;',
          ' col=mix(col,vec3(.95,1.,.97),smoothstep(.99963,.99976,s));',
          ' vec2 sg=q*24.; float sh=h21(floor(sg));',
          ' float st=step(.986,sh)*(1.-smoothstep(.08,.32,length(fract(sg)-.5)))*smoothstep(.34,.72,h);',
          ' col+=vec3(.7,1.,.9)*st*(.32+.22*sin(uTime*1.7+sh*40.));',
          ' col+=(h21(gl_FragCoord.xy)-.5)/255.;',
          ' gl_FragColor=vec4(col,1.);',
          '}'
        ].join('\n')
      }));
    sky.renderOrder = -40;
    sky.frustumCulled = false;
    root.add(sky);
    // ===== FIM DA PARTE 8 =====
// ===== PARTE 9 =====
    // ---- nuvens: 3 camadas mescladas (cards virados para o centro) ----
    // gap = abertura em volta do portal, para não tampar o ponto focal
    var HAZE = tintOf(0x8fd4b8).slice();
    function cloudLayer(count, dMin, dMax, yMin, yMax, sMin, sMax, alpha, cumulusP, mint, order, gap) {
      var cards = [], i;
      for (i = 0; i < count; i++) {
        var a = rnd() * TAU, d = rr(dMin, dMax), off = a - PI * 1.5;
        if (gap && Math.abs(off) < gap) a = PI * 1.5 + (off < 0 ? -1 : 1) * (gap + rnd() * 0.35);
        cards.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, d: d, y: rr(yMin, yMax), k: rr(sMin, sMax), cell: rnd() < cumulusP ? (rnd() * 2 | 0) : 2 + (rnd() * 2 | 0), al: alpha * rr(0.65, 1), flip: rnd() < 0.5 });
      }
      cards.sort(function (A, B) { return B.d - A.d; });
      var raw = new Raw();
      cards.forEach(function (c) {
        var nx = -c.x / c.d, nz = -c.z / c.d, rx = -nz, rz = nx;
        var hw = c.k * (c.cell < 2 ? 0.8 : 1.3), hh = c.k * (c.cell < 2 ? 0.42 : 0.22);
        var u0 = (c.cell % 2) * 0.5, v0 = 0.5 - (c.cell >> 1) * 0.5, u1 = u0 + 0.5, v1 = v0 + 0.5;
        if (c.flip) { var t = u0; u0 = u1; u1 = t; }
        var m = mint * (1 - smooth(4, 26, c.y) * 0.6);
        var br = [1 - (1 - HAZE[0]) * m, 1 - (1 - HAZE[1]) * m, 1 - (1 - HAZE[2]) * m];
        var lo = [br[0] * 0.72, br[1] * 0.86, br[2] * 0.8];
        var b = raw.p.length / 3;
        raw.v(c.x - rx * hw, c.y - hh, c.z - rz * hw, u0, v0, lo[0], lo[1], lo[2], c.al);
        raw.v(c.x + rx * hw, c.y - hh, c.z + rz * hw, u1, v0, lo[0], lo[1], lo[2], c.al);
        raw.v(c.x + rx * hw, c.y + hh, c.z + rz * hw, u1, v1, br[0], br[1], br[2], c.al);
        raw.v(c.x - rx * hw, c.y + hh, c.z - rz * hw, u0, v1, br[0], br[1], br[2], c.al);
        raw.quad(b, b + 1, b + 2, b + 3);
      });
      var mesh = new THREE.Mesh(raw.geo(), new THREE.MeshBasicMaterial({
        map: cloudTex, vertexColors: true, transparent: true, depthWrite: false,
        fog: false, toneMapped: false, side: THREE.DoubleSide
      }));
      mesh.renderOrder = order; mesh.frustumCulled = false;
      root.add(mesh);
      return mesh;
    }
    var cloudFar = cloudLayer(32, 138, 150, 6, 32, 32, 60, 0.55, 0.45, 0.9, ORD.cloudFar, 0.3);
    var cloudMid = cloudLayer(28, 78, 112, 18, 54, 22, 42, 0.72, 0.75, 0.55, ORD.cloudMid, 0.62);
    var cloudHigh = cloudLayer(16, 60, 100, 34, 60, 28, 52, 0.24, 0.1, 0.35, ORD.cloudHigh, 0);

    // ---- anéis de bruma no horizonte (separam torres, ilhas e portal) ----
    function hazeRing(R, y0, y1, a0, order) {
      var raw = new Raw(), seg = 64;
      for (var i = 0; i <= seg; i++) {
        var a = i / seg * TAU, x = Math.cos(a) * R, z = Math.sin(a) * R;
        raw.v(x, y0, z, 0, 0, HAZE[0], HAZE[1], HAZE[2], Math.min(1, a0 * AJUSTE.bruma));
        raw.v(x, y1, z, 0, 1, HAZE[0], HAZE[1], HAZE[2], 0);
        if (i) raw.quad((i - 1) * 2, i * 2, i * 2 + 1, (i - 1) * 2 + 1);
      }
      var m = new THREE.Mesh(raw.geo(), new THREE.MeshBasicMaterial({
        vertexColors: true, transparent: true, depthWrite: false, fog: false,
        toneMapped: false, side: THREE.DoubleSide
      }));
      m.renderOrder = order; m.frustumCulled = false;
      root.add(m);
    }
    hazeRing(124, -4, 27, 0.9, ORD.haze);
    hazeRing(74, -2, 13, 0.34, ORD.haze2);

    // ---- portal de Thanatos: anéis rúnicos em volta do sol ----
    // posicionado na linha exata câmera da luta -> sol
    var fightCam = new THREE.Vector3(0, 1.45, 5.4);
    var portal = new THREE.Group();
    portal.position.copy(sunDir).multiplyScalar(170).sub(fightCam).multiplyScalar(0.8).add(fightCam);
    portal.lookAt(fightCam);
    root.add(portal);
    var portalMat = new THREE.MeshBasicMaterial({
      map: portalTex, color: 0x8ef2e0, transparent: true, opacity: 0.44,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false
    });
    var portalOuter = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), portalMat);
    var portalInner = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), portalMat);
    portalOuter.renderOrder = portalInner.renderOrder = ORD.portal;
    portal.add(portalOuter); portal.add(portalInner);

    // véu em espiral por dentro do anel interno, bem contido
    var veilU = { uTime: { value: 0 }, uK: { value: AJUSTE.portal } };
    var veil = new THREE.Mesh(new THREE.PlaneGeometry(33, 33), new THREE.ShaderMaterial({
      uniforms: veilU, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vQ;void main(){vQ=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: [
        'uniform float uTime; uniform float uK; varying vec2 vQ;',
        NOISE_GLSL,
        'void main(){',
        ' float r=length(vQ); if(r>1.) discard;',
        ' float tw=atan(vQ.y,vQ.x)+(1.-r)*3.2-uTime*.05;',
        ' vec2 q=vec2(cos(tw),sin(tw))*(1.6+r*2.);',
        ' float n=vn(q*1.6+r*3.)*.6+vn(q*3.7-uTime*.05)*.4;',
        ' float arms=.5+.5*sin(tw*5.+n*4.);',
        ' float edge=(1.-smoothstep(.84,1.,r))*smoothstep(.12,.55,r);',
        ' vec3 c=mix(vec3(.08,.5,.44),vec3(.34,.2,.62),smoothstep(.35,.75,n))*arms*n*edge*.36;',
        ' c+=vec3(.5,.76,.67)*exp(-r*r*42.)*.22;',
        ' gl_FragColor=vec4(c*uK,1.);',
        '}'
      ].join('\n')
    }));
    veil.position.z = -0.4;
    veil.renderOrder = ORD.portal;
    portal.add(veil);

    // anel de cantaria quebrado + cinturão de pedras menores
    var portalStones = new THREE.Group(), portalBelt = new THREE.Group(), i;
    portal.add(portalStones); portal.add(portalBelt);
    var pb = new Bucket(), NB = 44;
    for (i = 0; i < NB; i++) {
      if (rnd() < 0.27) continue; // trechos que faltam no anel
      var pa = i / NB * TAU, pr = 32.4 + rr(-0.35, 0.35), pth = rr(2.1, 3.1);
      pb.put('portal', G.box, M(Math.cos(pa) * pr, Math.sin(pa) * pr, rr(-0.8, 0.8), rr(-0.1, 0.1), rr(-0.1, 0.1), pa + PI / 2 + rr(-0.05, 0.05),
        TAU * 32.4 / NB * rr(0.72, 0.92), pth, rr(2, 3)), i % 2 ? STONE_LT : STONE_MD);
      if (rnd() < 0.4) { // lasca que se soltou do bloco
        var pk = rr(0.4, 0.9);
        pb.put('portal', G.rock, M(Math.cos(pa + 0.05) * (pr + 2.6), Math.sin(pa + 0.05) * (pr + 2.6), rr(-1, 1), rnd() * 3, rnd() * 3, 0, pk), STONE_LT);
      }
    }
    pb.flush(portalStones);
    for (i = 0; i < 46; i++) {
      var ba2 = i / 46 * TAU + rr(-0.05, 0.05), br2 = rr(17.7, 19), bk = rr(0.24, 0.72);
      pb.put('portal', G.rock, M(Math.cos(ba2) * br2, Math.sin(ba2) * br2, rr(-0.8, 0.8), rnd() * 3, rnd() * 3, 0, bk, bk * rr(0.6, 1), bk), STONE_LT);
    }
    pb.flush(portalBelt);

    // ========================================================== chão
    var gg = new THREE.PlaneGeometry(230, 230, 64, 64);
    gg.rotateX(-PI / 2);
    var gp = gg.attributes.position, gCol = [], gMix = [], gClean = [];
    for (i = 0; i < gp.count; i++) {
      var gx = gp.getX(i), gz = gp.getZ(i), gd = Math.sqrt(gx * gx + gz * gz);
      gp.setY(i, groundH(gx, gz));
      var nz1 = fbm(gx * 0.045 + 3.1, gz * 0.045 + 8.7), nz2 = fbm(gx * 0.11 - 2.3, gz * 0.11 + 1.9);
      var tone = 0.83 + (nz1 - 0.5) * 0.22 + (nz2 - 0.5) * 0.08;
      var arena = smooth(14, 6, gd);
      tone = tone * (1 - arena) + 0.88 * arena;
      tone *= 1 - 0.1 * smooth(30, 90, gd);
      gCol.push(tone * 0.965, tone, tone * 0.98);
      gMix.push(Math.max(smooth(0.42, 0.62, fbm(gx * 0.03 + 11.3, gz * 0.03 - 4.4)), arena * 0.85));
      gClean.push(arena * 0.42);
    }
    gg.setAttribute('color', new THREE.Float32BufferAttribute(gCol, 3));
    gg.setAttribute('aMix', new THREE.Float32BufferAttribute(gMix, 1));
    gg.setAttribute('aClean', new THREE.Float32BufferAttribute(gClean, 1));
    gg.computeVertexNormals();
    groundTex.repeat.set(34, 34);
    var groundMat = new THREE.MeshStandardMaterial({ map: groundTex, vertexColors: true, roughness: 0.94, metalness: 0 });
    if (REV >= 150) {
      // anti-repetição: duas escalas/rotações misturadas por ruído e uma
      // terceira leitura bem ampla que só varia o tom
      groundMat.onBeforeCompile = function (sh) {
        sh.vertexShader = 'attribute float aMix;\nattribute float aClean;\nvarying float vGMix;\nvarying float vGClean;\nvarying vec2 vGUv;\n' +
          sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvGMix = aMix;\nvGClean = aClean;\nvGUv = uv * 34.0;');
        sh.fragmentShader = 'varying float vGMix;\nvarying float vGClean;\nvarying vec2 vGUv;\n' +
          sh.fragmentShader.replace('#include <map_fragment>',
            'vec4 gTA = texture2D(map, vGUv);\n' +
            'vec4 gTB = texture2D(map, mat2(0.8, -0.6, 0.6, 0.8) * vGUv * 0.41 + vec2(0.31, 0.17));\n' +
            'float gTM = texture2D(map, mat2(0.6, 0.8, -0.8, 0.6) * vGUv * 0.083 + vec2(0.57, 0.23)).g;\n' +
            'vec4 gT = mix(gTA, gTB, vGMix);\n' +
            'gT.rgb *= mix(0.86, 1.08, gTM);\n' +
            'gT.rgb = mix(gT.rgb, vec3(0.68, 0.75, 0.71), vGClean);\n' +
            'diffuseColor *= gT;');
      };
    }
    var ground = new THREE.Mesh(gg, groundMat);
    ground.receiveShadow = true;
    ground.matrixAutoUpdate = false; ground.updateMatrix();
    root.add(ground);

    // medalhão gravado no piso da arena (sem brilho, só relevo discreto)
    var medal = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({
      map: medalTex, transparent: true, opacity: 0.42, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
    }));
    medal.rotation.x = -PI / 2; medal.position.y = 0.004;
    medal.matrixAutoUpdate = false; medal.updateMatrix();
    medal.renderOrder = ORD.medal;
    root.add(medal);
    // ===== FIM DA PARTE 9 =====
// ===== PARTE 10 =====
    var statik = new Bucket(); // tudo que não flutua, mesclado
    var tuftSpots = [], a, d;
    function aoBlob(x, z, r, k) {
      statik.put('ao', G.flat, M(x, groundH(x, z) + 0.03, z, 0, k ? 0 : rnd() * 6, 0, r * 2, 1, r * 2 * (k || 1)));
    }

    // ---------- picos de rocha branca ----------
    function spire(x, z, h, r) {
      statik.put('rock', spireGeo(r, h), M(x, groundH(x, z) + h / 2 - 0.6, z, rr(-0.1, 0.1), rnd() * 6, rr(-0.1, 0.1)), [rr(0.92, 1), 1, rr(0.95, 1), 0.86, 1.04]);
      if (h > 3 && rnd() < 0.7) { // espigões menores encostados
        var sa = rnd() * TAU, sh2 = h * rr(0.3, 0.55), ox = Math.cos(sa) * r * 0.9, oz = Math.sin(sa) * r * 0.9;
        statik.put('rock', spireGeo(r * 0.45, sh2), M(x + ox, groundH(x + ox, z + oz) + sh2 / 2 - 0.3, z + oz, Math.sin(sa) * 0.25, 0, -Math.cos(sa) * 0.25), [0.95, 0.99, 0.97]);
      }
      aoBlob(x, z, r * 1.9);
      tuftSpots.push([x, z, r * 1.4]);
    }
    for (i = 0; i < 18; i++) { // anel próximo: fundo e laterais
      a = PI * rr(0.02, 0.98); d = rr(20, 42);
      var sx = Math.cos(a) * d, sz = -Math.sin(a) * d - 2;
      if (!clearOfArena(sx, sz) || inGate(sx, sz)) continue;
      var sh = rr(3.5, 8.5);
      if (inSight(sx, sz, 1.5)) sh = Math.min(sh, (5.4 - sz) * 0.065);
      spire(sx, sz, sh, sh * rr(0.22, 0.4));
    }
    for (i = 0; i < 44; i++) { // horizonte distante em volta
      a = rnd() * TAU; d = rr(38, 104);
      var fx = Math.cos(a) * d, fz = Math.sin(a) * d - 8;
      if (inGate(fx, fz)) continue;
      var fh = rr(9, 32);
      if (inSight(fx, fz, 6)) fh = Math.min(fh, (5.4 - fz) * 0.055); // portal sempre livre
      spire(fx, fz, fh, fh * rr(0.2, 0.36));
    }
    for (i = 0; i < 18; i++) { // picos baixos nas bordas
      a = PI * rr(0.02, 0.98); d = rr(12, 26);
      var bx = Math.cos(a) * d, bz = -Math.sin(a) * d - 1.5;
      if (inCorridor(bx, bz, 1.5) || inGate(bx, bz)) continue;
      var bh = inSight(bx, bz, 0) ? rr(0.7, 1.4) : rr(0.9, 2.8);
      spire(bx, bz, bh, bh * rr(0.3, 0.5));
    }

    // ---------- ruínas: colunas, arcos, lajes, torres no chão ----------
    for (i = 0; i < 40; i++) {
      a = PI * rr(0.02, 0.98); d = rr(14, 55);
      var ux = Math.cos(a) * d, uz = -Math.sin(a) * d - 2;
      if (!clearOfArena(ux, uz) || inGate(ux, uz)) { rnd(); rnd(); continue; }
      var t = rnd(), piece, foot = 1.2, low = inSight(ux, uz, 1.5);
      if (low) t = t < 0.4 ? 0.2 : 0.7; // na frente do portal: só ruína baixa
      if (t < 0.45) { piece = columnBucket(low ? rr(0.6, 1.5) : rr(1.4, 5), rr(0.34, 0.6), low || rnd() < 0.55); foot = 1.4; }
      else if (t < 0.68) { piece = archBucket(rr(3, 4), rr(2.6, 4), 0.55, rnd() < 0.4 ? 2 + (rnd() * 2 | 0) : 0); foot = 3; }
      else if (t < 0.86) {
        piece = new Bucket();
        piece.put('stone', G.box, M(0, 0.3, 0, 0, 0, rr(-0.14, 0.14), rr(2.2, 5), rr(0.6, 0.95), rr(1.6, 3.4)), STONE_MD);
        piece.put('stone', G.box, M(rr(-0.8, 0.8), 0.2, rr(-1.6, -1), rr(-0.2, 0.2), rnd() * 3, 0, rr(1, 1.8), 0.6, rr(0.8, 1.4)), STONE_DK);
        if (rnd() < 0.7) piece.put('stone', G.flute, M(rr(-1, 1), 0.42, rr(1.7, 2.4), PI / 2, 0, rnd() * 3, 0.45, rr(1.4, 2.6), 0.45), STONE_LT);
        foot = 2.4;
      } else { piece = towerBucket(2, false); foot = 3.4; }
      var sc2 = t >= 0.86 ? rr(0.3, 0.55) : low ? rr(0.8, 1.05) : rr(0.9, 1.5);
      statik.absorb(piece, M(ux, groundH(ux, uz) - (t >= 0.86 ? 0.4 : 0.06), uz,
        t < 0.45 ? rr(-0.06, 0.06) : 0, rnd() * 6, 0, sc2));
      aoBlob(ux, uz, foot * sc2);
      tuftSpots.push([ux, uz, foot * sc2 * 0.9]);
    }

    // ---------- portão de Thanatos (enquadra o portal) ----------
    (function gate() {
      var gz = -40, gy = groundH(0, gz), b = new Bucket(), j, k, zc = 0.5;
      // plataforma em degraus, enterrada para acompanhar o terreno
      b.put('stone', G.box, M(0, -0.35, 0, 0, 0, 0, 25, 1.7, 9), STONE_DK);
      b.put('stone', G.box, M(0, 0.5, 0.3, 0, 0, 0, 21, 1, 7.2), STONE_MD);
      b.put('stone', G.box, M(0, 1, zc, 0, 0, 0, 17.5, 1, 5.4), STONE_LT);
      var span = 12, hs = 6.6, yb = 1.5, y0 = yb + hs + 0.4;
      for (j = -1; j <= 1; j += 2) {
        var px = j * span / 2;
        b.put('stone', G.box, M(px, yb + hs / 2, zc, 0, 0, 0, 2.1, hs, 2.1), shadeV(STONE_LT, 0.84, 1));
        for (k = 0; k < 4; k++) { // colunetas nos cantos do pilar
          b.put('stone', G.cylLo, M(px + (k & 1 ? 1.05 : -1.05), yb + hs / 2, zc + (k & 2 ? 1.05 : -1.05), 0, 0, 0, 0.27, hs, 0.27), STONE_MD);
        }
        b.put('stone', G.box, M(px, yb + 0.35, zc, 0, 0, 0, 3, 0.7, 3), STONE_DK);
        b.put('stone', G.box, M(px, yb + 0.85, zc, 0, 0, 0, 2.75, 0.3, 2.75), STONE_MD);
        b.put('stone', G.box, M(px, yb + hs - 0.12, zc, 0, 0, 0, 2.6, 0.26, 2.6), STONE_DK);
        b.put('stone', G.box, M(px, yb + hs + 0.2, zc, 0, 0, 0, 3, 0.42, 3), STONE_LT);
        // contrafortes em dois degraus, com pináculos
        b.put('stone', G.box, M(px + j * 1.6, yb + hs * 0.42, zc, 0, 0, 0, 1.2, hs * 0.84, 1.7), shadeV(STONE_MD, 0.86, 1));
        b.put('stone', G.pyr, M(px + j * 1.6, yb + hs * 0.84 + 1.8, zc, 0, PI / 4, 0, 0.72, 3.6, 0.72), STONE_LT);
        b.put('stone', G.box, M(px + j * 2.5, yb + hs * 0.26, zc, 0, 0, 0, 1, hs * 0.52, 1.4), shadeV(STONE_DK, 0.88, 1.05));
        b.put('stone', G.pyr, M(px + j * 2.5, yb + hs * 0.52 + 1.1, zc, 0, PI / 4, 0, 0.58, 2.2, 0.58), STONE_MD);
        // torreão sobre o pilar, por fora do arco
        b.put('stone', G.box, M(px + j * 0.75, y0 + 1.7, zc, 0, 0, 0, 1.25, 3.4, 1.4), STONE_MD);
        b.put('stone', G.box, M(px + j * 0.75, y0 + 3.5, zc, 0, 0, 0, 1.6, 0.3, 1.75), STONE_DK);
        b.put('stone', G.pyr, M(px + j * 0.75, y0 + 3.6 + (j > 0 ? 1.3 : 2.4), zc, 0, PI / 4, j > 0 ? 0.08 : 0, 0.85, j > 0 ? 2.6 : 4.8, 0.85), STONE_LT);
        b.absorb(WIN_LIT, M(px, yb + 2.1, zc + 1.06, 0, 0, 0, 0.72));
        // muros laterais em ruína, atrás das estátuas
        for (k = 0; k < 2; k++) {
          var wh = 5.4 - k * 2.1 + rr(-0.3, 0.3), wx = j * (9.5 + k * 2);
          b.put('stone', G.box, M(wx, 0.3 + wh / 2, -1.6, 0, 0, 0, 2.05, wh, 1.1), shadeV(k ? STONE_MD : STONE_LT, 0.82, 1));
          b.put('stone', G.box, M(wx - j * 0.45, 0.3 + wh + 0.3, -1.6, 0, 0, rr(-0.05, 0.05), 0.9, 0.7, 1), STONE_MD);
        }
        b.absorb(WIN_DIM, M(j * 9.5, 1.5, -1.05, 0, 0, 0, 0.95));
      }
      // arco ogival em duas ordens; o lado direito desabou perto do topo
      function order(r, thick, dep, n, miss, crockets) {
        var ang = Math.acos(span / 2 / r);
        for (var side = -1; side <= 1; side += 2) {
          var cx = -side * span / 2;
          for (var i = 0; i < n; i++) {
            if (side > 0 && i >= n - miss) continue;
            var f = (i + 0.5) / n * ang, am = side < 0 ? PI - f : f;
            var loose = side > 0 && i >= n - miss - 2 ? rr(-0.05, 0.05) : 0;
            b.put('stone', G.box, M(cx + Math.cos(am) * r, y0 + Math.sin(am) * r, zc, 0, loose, am + PI / 2 + loose,
              r * ang / n * 1.03, thick, dep), i % 2 ? STONE_LT : STONE_MD);
            if (crockets && i % 2) {
              var cr = r + thick / 2 + 0.3;
              b.put('stone', G.pyr, M(cx + Math.cos(am) * cr, y0 + Math.sin(am) * cr, zc, 0, 0, am - PI / 2, 0.26, 0.9, 0.26), STONE_MD);
            }
          }
        }
      }
      order(span, 1.3, 2, 13, 3, true);
      order(span - 1, 0.55, 1.3, 11, 3, false);
      for (j = 0; j < 3; j++) { // aduelas caídas nos degraus
        b.put('stone', G.box, M(rr(1, 4.4), yb + 0.5, rr(1.4, 2.5), rr(-0.25, 0.25), rnd() * 3, rr(-0.3, 0.3), 1, 1.15, 1.7), STONE_MD);
      }
      for (j = 0; j < 3; j++) { // e no chão em frente
        b.put('stone', G.box, M(rr(-3, 6.5), 0.3, rr(5.6, 7.4), rr(-0.2, 0.2), rnd() * 3, rr(-0.25, 0.25), 1.1, 1.1, 1.6), STONE_MD);
      }
      for (j = 0; j < 6; j++) { // musgo pendurado do arco
        var ha = PI - (j + 1) / 7 * PI / 3.2;
        b.put('grass', G.tuftGrass, M(span / 2 + Math.cos(ha) * (span - 1.2), y0 + Math.sin(ha) * (span - 1.2), zc, PI, rnd() * 6, 0, rr(1, 1.5), rr(1.6, 2.8), rr(1, 1.5)), [0.92, 0.98, 0.95]);
      }
      // estátuas aladas encapuzadas (pedra imóvel, tocha invertida)
      for (j = -1; j <= 1; j += 2) {
        var st = new Bucket();
        st.put('stone', G.box, M(0, 0.25, 0, 0, 0, 0, 2.4, 0.5, 2.4), STONE_DK);
        st.put('stone', G.box, M(0, 0.95, 0, 0, 0, 0, 2, 1.7, 2), shadeV(STONE_MD, 0.85, 1));
        st.put('stone', G.box, M(0, 1.95, 0, 0, 0, 0, 2.35, 0.3, 2.35), STONE_LT);
        st.put('stone', G.robe, M(0, 3.9, 0, 0, 0, 0, 1.06, 3.7, 0.9), shadeV(STONE_LT, 0.84, 1));
        st.put('stone', G.cyl, M(0, 5.5, 0, 0, 0, 0, 0.64, 0.55, 0.46), STONE_LT);
        st.put('stone', G.cone6, M(0, 6.2, -0.06, -0.14, 0, 0, 0.52, 1.3, 0.54), STONE_LT);
        st.put('stone', G.ico, M(0, 6.02, 0.24, 0, 0, 0, 0.26, 0.34, 0.2), [0.1, 0.14, 0.13]); // capuz vazio
        for (var wg = -1; wg <= 1; wg += 2) {
          for (k = 0; k < 6; k++) { // asas em penas longas, abertas em leque
            var th = 0.16 + k * 0.3, fl = 4.3 - k * 0.38;
            st.put('stone', G.pyr, M(wg * 0.32 + wg * Math.sin(th) * fl / 2, 5.1 + Math.cos(th) * fl / 2, -0.42 - k * 0.05,
              0, 0, -wg * th, 0.36, fl, 0.12), k % 2 ? STONE_MD : STONE_LT);
          }
          st.put('stone', G.box, M(wg * 0.46, 4.75, 0.36, -0.75, 0, wg * 0.16, 0.3, 1.25, 0.34), STONE_MD); // mangas
        }
        st.put('stone', G.cylLo, M(0.3 * j, 3.3, 0.86, 0.1, 0, 0, 0.09, 2.3, 0.09), STONE_MD);
        st.put('window', G.ico, M(0.3 * j, 2.3, 0.94, 0, 0, 0, 0.2), 0x6a50c8);
        b.absorb(st, M(j * 10.2, 0.3, 2.3, 0, -j * 0.22, 0, 1.12));
      }
      statik.absorb(b, M(0, gy, gz));
      aoBlob(0, gz + 0.5, 14.5, 0.5);
      tuftSpots.push([-9, gz + 5.5, 2.2], [9, gz + 5.5, 2.2], [-13, gz + 1, 2], [13, gz + 1, 2], [-4, gz + 6, 2], [5, gz + 6.4, 2]);
    })();
    // ===== FIM DA PARTE 10 =====
// ===== PARTE 11 =====
    // ---------- árvores mortas, pálidas como osso ----------
    function deadTree(x, z, h) {
      var b = new Bucket(), tilt = rr(-0.12, 0.12);
      b.put('rock', G.cone6, M(0, h / 2, 0, 0, 0, tilt, h * 0.055, h, h * 0.055), [1, 1.02, 1]);
      var nb = 5 + (rnd() * 3 | 0);
      for (var j = 0; j < nb; j++) {
        var by = h * rr(0.35, 0.8), ba = rnd() * TAU, bl = h * rr(0.25, 0.45), up = rr(0.5, 1.1);
        var dx = Math.cos(ba) * Math.sin(up), dz = Math.sin(ba) * Math.sin(up), dy = Math.cos(up);
        var ax = -tilt * (by - h / 2); // acompanha a inclinação do tronco
        var bm = new THREE.Matrix4().compose(
          new THREE.Vector3(ax + dx * bl / 2, by + dy * bl / 2, dz * bl / 2),
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz)),
          new THREE.Vector3(h * 0.022, bl, h * 0.022));
        b.put('rock', G.cone6, bm, [0.98, 1, 0.99]);
        var tw = bl * 0.5, td = new THREE.Vector3(dx * 0.5 - dz * 0.4, 0.8, dz * 0.5 + dx * 0.4).normalize();
        var tm = new THREE.Matrix4().compose( // graveto nasce no meio do galho
          new THREE.Vector3(ax + dx * bl * 0.55 + td.x * tw / 2, by + dy * bl * 0.55 + td.y * tw / 2, dz * bl * 0.55 + td.z * tw / 2),
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), td),
          new THREE.Vector3(h * 0.012, tw, h * 0.012));
        b.put('rock', G.cone6, tm, [0.98, 1, 0.99]);
      }
      statik.absorb(b, M(x, groundH(x, z) - 0.2, z, 0, rnd() * 6, 0));
      aoBlob(x, z, h * 0.22);
      tuftSpots.push([x, z, h * 0.2]);
    }
    var treeSpots = [[-11.5, -9], [12.5, -11], [-17, -19], [19, -6.5], [-24, -30], [26, -24], [-9.5, -17.5], [10.5, -21]];
    treeSpots.forEach(function (p) { deadTree(p[0] + rr(-1, 1), p[1] + rr(-1, 1), rr(3.6, 6.4)); });

    // ---------- asfódelos e capim pálido ----------
    function tuft(x, z, k) {
      if (inCorridor(x, z, 1.1)) return;
      statik.put('grass', rnd() < 0.4 ? G.tuftFlower : G.tuftGrass,
        M(x, groundH(x, z) - 0.02, z, 0, rnd() * 6, 0, k * rr(0.8, 1.2), k * rr(0.7, 1.3), k * rr(0.8, 1.2)),
        [rr(0.88, 1), 1, rr(0.9, 1)]);
    }
    tuftSpots.forEach(function (p) {
      var n = 2 + (rnd() * 4 | 0);
      for (var j = 0; j < n; j++) {
        var ta = rnd() * TAU, td = p[2] * rr(0.8, 1.6);
        tuft(p[0] + Math.cos(ta) * td, p[1] + Math.sin(ta) * td, rr(0.55, 1.1));
      }
    });
    for (i = 0; i < 120; i++) { // faixa atrás da arena e laterais
      var gx2 = rr(-34, 34), gz2 = rr(-38, -5.8);
      if (inGate(gx2, gz2)) continue;
      tuft(gx2, gz2, rr(0.45, 0.95));
    }

    // ---------- fissuras roxas no chão + luz delas na pedra ----------
    var fissRaw = new Raw(), glowRaw = new Raw(), fissFl = [], emberSpots = [];
    function fissure(x, z, ang, n, seg, width, depth) {
      var pts = [[x, z]], j;
      for (j = 0; j < n; j++) {
        ang += rr(-0.55, 0.55);
        x += Math.cos(ang) * seg * rr(0.7, 1.3); z += Math.sin(ang) * seg * rr(0.7, 1.3);
        if (inCorridor(x, z, 0.6)) break;
        pts.push([x, z]);
      }
      if (pts.length < 2) return;
      var base = fissRaw.p.length / 3, vv = 0, ph0 = rnd() * 6;
      for (j = 0; j < pts.length; j++) {
        var p0 = pts[Math.max(0, j - 1)], p1 = pts[Math.min(pts.length - 1, j + 1)];
        var dx = p1[0] - p0[0], dz = p1[1] - p0[1], dl = Math.sqrt(dx * dx + dz * dz) || 1;
        var nx = -dz / dl, nz = dx / dl, f = j / (pts.length - 1);
        var px = pts[j][0], pz = pts[j][1];
        var w = width * (0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(PI * Math.min(1, f * 0.95 + 0.05))), 0.6)) * rr(0.8, 1.15);
        // a luz na pedra nunca entra no corredor da luta
        var gw = Math.max(w, Math.min(w * 4.5, corridorDist(px, pz)));
        var ga = smooth(0, 0.18, f) * (1 - smooth(0.8, 1, f));
        if (j) vv += Math.sqrt(Math.pow(px - pts[j - 1][0], 2) + Math.pow(pz - pts[j - 1][1], 2)) / 3;
        fissRaw.v(px - nx * w, groundH(px - nx * w, pz - nz * w) + 0.035, pz - nz * w, 0, vv, 1, 1, 1, 1);
        fissRaw.v(px + nx * w, groundH(px + nx * w, pz + nz * w) + 0.035, pz + nz * w, 1, vv, 1, 1, 1, 1);
        glowRaw.v(px - nx * gw, groundH(px - nx * gw, pz - nz * gw) + 0.03, pz - nz * gw, 0, vv, 1, 1, 1, ga);
        glowRaw.v(px + nx * gw, groundH(px + nx * gw, pz + nz * gw) + 0.03, pz + nz * gw, 1, vv, 1, 1, 1, ga);
        fissFl.push(vv * 3 + ph0, vv * 3 + ph0);
        if (j) {
          fissRaw.quad(base + (j - 1) * 2, base + (j - 1) * 2 + 1, base + j * 2 + 1, base + j * 2);
          glowRaw.quad(base + (j - 1) * 2, base + (j - 1) * 2 + 1, base + j * 2 + 1, base + j * 2);
        }
        if (rnd() < 0.3) emberSpots.push([px, pz]);
      }
      if (depth < 2) {
        var nbr = rnd() < 0.7 ? 1 + (rnd() * 2 | 0) : 0;
        for (j = 0; j < nbr; j++) {
          var bp = pts[1 + (rnd() * (pts.length - 1) | 0)] || pts[pts.length - 1];
          fissure(bp[0], bp[1], ang + rr(-1.4, 1.4), 3 + (rnd() * 4 | 0), seg * 0.7, width * 0.6, depth + 1);
        }
      }
    }
    // veias que emolduram a arena por trás e pelos lados
    [[-9.6, -7.4, -0.1, 0.3], [9.2, -6.9, PI + 0.12, 0.3], [-2.6, -8.4, -1.9, 0.26],
     [3.5, -7.6, -1.1, 0.26], [-6.9, -3.4, PI * 0.95, 0.24], [7, -2.8, 0.1, 0.24]].forEach(function (f) {
      fissure(f[0], f[1], f[2], 9, 1.05, f[3], 1);
    });
    for (i = 0; i < 24; i++) {
      a = rnd() * TAU; d = rr(9, 62);
      var fx2 = Math.cos(a) * d, fz2 = Math.sin(a) * d - 3, tries = 0;
      while ((inCorridor(fx2, fz2, 0.8) || fz2 > 6) && tries++ < 8) { a = PI * rr(0.02, 0.98); fx2 = Math.cos(a) * d; fz2 = -Math.sin(a) * d - 5; }
      if (inCorridor(fx2, fz2, 0.8)) continue;
      fissure(fx2, fz2, rnd() * TAU, 6 + (rnd() * 8 | 0), rr(0.8, 1.6), rr(0.22, 0.42), 0);
    }
    // pulso que corre devagar ao longo da rachadura
    var fissTime = { value: 0 };
    function pulse(sh) {
      sh.uniforms.uFisT = fissTime;
      sh.vertexShader = 'attribute float aFl;\nvarying float vFl;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl = aFl;');
      sh.fragmentShader = 'uniform float uFisT;\nvarying float vFl;\n' +
        sh.fragmentShader.replace('#include <color_fragment>',
          '#include <color_fragment>\ndiffuseColor.a *= 0.82 + 0.18 * sin(vFl * 0.55 - uFisT * 1.2);');
    }
    function fissMeshOf(raw, tex, op, order, off) {
      var g = raw.geo();
      g.setAttribute('aFl', new THREE.Float32BufferAttribute(fissFl, 1));
      var mat = new THREE.MeshBasicMaterial({
        map: tex, vertexColors: true, transparent: true, depthWrite: false, opacity: op, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off
      });
      mat.onBeforeCompile = pulse;
      var m = new THREE.Mesh(g, mat);
      m.matrixAutoUpdate = false; m.updateMatrix();
      m.renderOrder = order;
      root.add(m);
      return mat;
    }
    var fissGlowMat = fissMeshOf(glowRaw, fissGlowTex, 0.7, ORD.fissGlow, -3);
    var fissMat = fissMeshOf(fissRaw, fissTex, 1, ORD.fiss, -4);

    // ---------- silhuetas distantes na bruma (1 draw call) ----------
    var far = new Bucket();
    for (i = 0; i < 16; i++) {
      a = PI * rr(-0.1, 1.1); d = rr(126, 148);
      var hz = -Math.sin(a) * d, hx = Math.cos(a) * d, hy = rr(6, 28);
      if (hz < 0) hx = outOfSight(hx, hz, 14);
      if (rnd() < 0.55) {
        far.absorb(towerBucket(3 + (rnd() * 2 | 0), true, true), M(hx, hy + 6, hz, 0, rnd() * 6, rr(-0.25, 0.25), rr(1, 1.6)));
      } else {
        var ir = rr(6, 14);
        far.put('rock', underRock(ir, ir * 1.8, 9), M(hx, hy - ir * 0.9, hz, PI, rnd() * 6, rr(-0.2, 0.2)), [0.9, 0.94, 0.92, 1, 0.7]);
        far.put('rock', G.cylLo, M(hx, hy, hz, 0, rnd() * 6, 0, ir, 1.6, ir), STONE_LT);
      }
    }
    far.collapse('far', { roof: [0.5, 0.8, 0.75] });
    far.flush(root);

    statik.flush(root, function (x, y, z) {
      var gy = y - groundH(x, z);
      return 0.66 + 0.34 * smooth(-0.3, 3, gy);
    });

    // ---------- entulho (instanciado, fora do corredor e das entradas) ----------
    var NRUB = 400;
    var rubble = new THREE.InstancedMesh(G.rock, rubbleMat, NRUB);
    var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
        e = new THREE.Euler(), v = new THREE.Vector3(), sv = new THREE.Vector3(), col3 = new THREE.Color();
    for (i = 0; i < NRUB; i++) {
      var rx2, rz2, guard = 0;
      do {
        a = rnd() * TAU; d = Math.sqrt(rnd()) * 74;
        rx2 = Math.cos(a) * d; rz2 = Math.sin(a) * d - 4;
      } while ((inCorridor(rx2, rz2, 1.4) || inGate(rx2, rz2)) && guard++ < 20);
      if (inCorridor(rx2, rz2, 1.4)) rz2 = -12 - rnd() * 18;
      var kk = rr(0.08, 0.5) * (d > 30 ? 2.2 : 1);
      e.set(rnd() * 3, rnd() * 3, rnd() * 3); q.setFromEuler(e);
      v.set(rx2, groundH(rx2, rz2) + kk * 0.2, rz2);
      sv.set(kk, kk * rr(0.4, 1), kk * rr(0.7, 1.3));
      m4.compose(v, q, sv);
      rubble.setMatrixAt(i, m4);
      var rt = rr(0.8, 1);
      rubble.setColorAt(i, col3.setRGB(rt, rt * 1.02, rt));
    }
    rubble.frustumCulled = false;
    rubble.matrixAutoUpdate = false; rubble.updateMatrix();
    root.add(rubble);

    // ---------- névoa baixa só no fundo e laterais ----------
    (function lowMist() {
      var raw = new Raw(), cards = [], j;
      for (j = 0; j < 24; j++) {
        var ma = PI * rr(0.14, 0.86), md = rr(18, 62);
        cards.push({ x: Math.cos(ma) * md, z: -Math.sin(ma) * md - 4, d: md });
      }
      cards.sort(function (A, B) { return B.d - A.d; });
      cards.forEach(function (c) {
        var dl = Math.sqrt(c.x * c.x + (c.z - 5) * (c.z - 5));
        var nx = -c.x / dl, nz = -(c.z - 5) / dl, rx = -nz, rz = nx;
        var hw = rr(7, 14), hh = rr(1.1, 2.2), y = groundH(c.x, c.z) - 0.2;
        var al = Math.min(1, rr(0.26, 0.5) * smooth(15, 26, c.d) * AJUSTE.bruma);
        var u0 = rnd() * 4, u1 = u0 + hw / 9, b = raw.p.length / 3;
        raw.v(c.x - rx * hw, y, c.z - rz * hw, u0, 0, 1, 1, 1, 0);
        raw.v(c.x, y, c.z, (u0 + u1) / 2, 0, 1, 1, 1, al);
        raw.v(c.x + rx * hw, y, c.z + rz * hw, u1, 0, 1, 1, 1, 0);
        raw.v(c.x - rx * hw, y + hh * 2, c.z - rz * hw, u0, 1, 1, 1, 1, 0);
        raw.v(c.x, y + hh * 2, c.z, (u0 + u1) / 2, 1, 1, 1, 1, al);
        raw.v(c.x + rx * hw, y + hh * 2, c.z + rz * hw, u1, 1, 1, 1, 1, 0);
        raw.quad(b, b + 1, b + 4, b + 3); // some nas pontas: sem corte reto
        raw.quad(b + 1, b + 2, b + 5, b + 4);
      });
      var m = new THREE.Mesh(raw.geo(), new THREE.MeshBasicMaterial({
        map: mistBandTex, vertexColors: true, transparent: true, depthWrite: false,
        color: 0xd2f3e6, side: THREE.DoubleSide
      }));
      m.renderOrder = ORD.mist; m.frustumCulled = false;
      root.add(m);
    })();
    // ===== FIM DA PARTE 11 =====
// ===== PARTE 12 =====
    // ---------- torres principais flutuantes ----------
    function addTower(x, y, z, sc, tilt, floors, lod) {
      addFloater(towerGroup(floors || 4, true, lod, y / sc), x, y, z, sc, tilt);
    }
    addTower(-13, 5.3, -22, 0.42, 0.1);
    addTower(13, 5.7, -22.5, 0.42, -0.09);
    addTower(-22, 7.5, -7, 0.46, 0.42);
    addTower(22, 8, -8, 0.46, -0.45);
    addTower(-19, 11, -52, 0.7, 0.06);
    addTower(17, 9.5, -35, 0.5, 0.16);
    addTower(-18, 8, -13, 0.46, -0.18);
    addTower(18.5, 8.5, -14, 0.46, 0.18);
    for (i = 0; i < 5; i++) {
      a = PI * rr(0.08, 0.92); d = rr(65, 105);
      var tz = -Math.sin(a) * d - 14, tsc = rr(0.7, 1.1), txx = outOfSight(Math.cos(a) * d, tz, 7);
      addTower(txx, rr(14, 34), tz, tsc, rr(-0.3, 0.3), 3 + (rnd() * 2 | 0), true);
    }
    // ---------- ilhas flutuantes com cascatas de névoa ----------
    for (i = 0; i < 10; i++) {
      a = PI * rr(0.02, 0.98); d = rr(26, 82);
      var ir2 = rr(2.2, 6), isc = rr(0.9, 1.4), izz = -Math.sin(a) * d - 4;
      var ixx = outOfSight(Math.cos(a) * d, izz, ir2 * isc * 1.3);
      if (Math.abs(ixx) < 16) ixx = (ixx < 0 ? -1 : 1) * rr(16, 21);
      var iy = Math.max(rr(7, 28), (1.9 * ir2 + 0.8) * isc + 2.5); // a base nunca encosta no chão
      var isl = addFloater(islandGroup(ir2, iy / isc), ixx, iy, izz, isc, rr(-0.14, 0.14));
      if (ir2 > 3 && i % 3 !== 2) addCascade(isl, ir2, iy);
    }
    for (i = 0; i < 9; i++) { // ilhotas menores
      a = PI * rr(0.05, 0.95); d = rr(20, 70);
      var rg = new THREE.Group(), rbk = new Bucket(), rs = rr(1, 2.4), rzz = -Math.sin(a) * d - 6;
      rbk.put('rock', G.cylLo, M(0, 0, 0, 0, 0, 0, rs, 0.8, rs), STONE_LT);
      rbk.put('rock', underRock(rs * 0.97, rs * 2, 8), M(0, -0.4 - rs, 0, PI, 0, 0), [0.9, 0.94, 0.92, 1, 0.62]);
      for (var rj = 0; rj < 3; rj++) {
        var rja = rnd() * TAU, rjk = rs * rr(0.16, 0.32);
        rbk.put('rock', G.rock, M(Math.cos(rja) * rs * 0.6, 0.4 + rjk * 0.4, Math.sin(rja) * rs * 0.6, rnd() * 3, rnd() * 3, 0, rjk), STONE_MD);
      }
      rbk.flush(rg, towerShade);
      addFloater(rg, outOfSight(Math.cos(a) * d, rzz, rs + 2), Math.max(rr(5, 22), rs * 2.3 + 2), rzz, 1, rr(-0.25, 0.25));
    }

    // ---------- discos rúnicos (instanciados) ----------
    var NDISC = 16;
    var discSideMat = new THREE.MeshStandardMaterial({ map: rockTex, color: 0x8fa79c, flatShading: true, roughness: 0.95 });
    var runeMat = new THREE.MeshStandardMaterial({
      map: runeBase, emissive: 0x3fe8d6, emissiveMap: runeGlow,
      emissiveIntensity: 0.8, roughness: 0.9, metalness: 0
    });
    var discRimMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xcddad3, flatShading: true, roughness: 0.9 });
    var haloMat = new THREE.MeshBasicMaterial({
      map: glowTex, color: 0x2cc9b8, transparent: true, opacity: 0.22, fog: false,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    var discGeo = deform(new THREE.CylinderGeometry(1, 1, 0.22, 36, 1), function (v, f, a) { // borda lascada
      if (v.x * v.x + v.z * v.z > 0.5) { v.x *= 1 + a * 0.05; v.z *= 1 + a * 0.05; }
    });
    var discRimGeo = new THREE.TorusGeometry(1.1, 0.1, 5, 30); discRimGeo.rotateX(PI / 2);
    deform(discRimGeo, function (v, f, a, b, c) { v.x += a * 0.05; v.y += b * 0.05; v.z += c * 0.05; });
    var haloGeo = new THREE.PlaneGeometry(3.6, 3.6); haloGeo.rotateX(-PI / 2);
    var discMesh = new THREE.InstancedMesh(discGeo, [discSideMat, runeMat, runeMat], NDISC);
    var discRim = new THREE.InstancedMesh(discRimGeo, discRimMat, NDISC);
    var discHalo = new THREE.InstancedMesh(haloGeo, haloMat, NDISC);
    var discs = [], camAim = new THREE.Vector3(0, 1.5, 6), Y = new THREE.Vector3(0, 1, 0);
    for (i = 0; i < NDISC; i++) {
      var dr = rr(0.6, 1.5);
      a = PI * rr(0.04, 0.96); d = rr(14, 52);
      var dzz = -Math.sin(a) * d - 3, dxx = outOfSight(Math.cos(a) * d, dzz, 2.5);
      if (Math.abs(dxx) < 8.5) dxx = (dxx < 0 ? -1 : 1) * rr(8.5, 11);
      var dp = new THREE.Vector3(dxx, rr(4, 15), dzz);
      var aim = camAim.clone().sub(dp).normalize().add(new THREE.Vector3(rr(-0.35, 0.35), rr(-0.25, 0.25), rr(-0.35, 0.35))).normalize();
      discs.push({
        p: dp, y0: dp.y, k: dr, ph: rnd() * 6,
        spin: (rnd() < 0.5 ? -1 : 1) * rr(0.08, 0.22),
        q: new THREE.Quaternion().setFromUnitVectors(Y, aim)
      });
    }
    discHalo.renderOrder = ORD.halo;
    root.add(discMesh); root.add(discRim); root.add(discHalo);
    var qs = new THREE.Quaternion();
    function updateDiscs(t) {
      for (var j = 0; j < NDISC; j++) {
        var D = discs[j];
        qs.setFromAxisAngle(Y, t * D.spin + D.ph);
        q.copy(D.q).multiply(qs);
        v.copy(D.p); v.y = D.y0 + Math.sin(t * 0.45 + D.ph) * 0.35;
        sv.set(D.k, D.k, D.k);
        m4.compose(v, q, sv);
        discMesh.setMatrixAt(j, m4); discRim.setMatrixAt(j, m4); discHalo.setMatrixAt(j, m4);
      }
      discMesh.instanceMatrix.needsUpdate = discRim.instanceMatrix.needsUpdate = discHalo.instanceMatrix.needsUpdate = true;
    }
    updateDiscs(0);
    discMesh.frustumCulled = discRim.frustumCulled = discHalo.frustumCulled = false;
    // ===== FIM DA PARTE 12 =====
// ===== PARTE 13 =====
    // ---------- almas-luz, poeira e faíscas (um único Points, na GPU) ----------
    var ptsU = { uTime: { value: 0 }, uScale: { value: 1 } };
    var pPos = [], pSeed = [], pCol = [];
    function pt(x, y, z, ph, sp, wander, size, r, g, b, mode) {
      pPos.push(x, y, z); pSeed.push(ph, sp, wander, size); pCol.push(r, g, b, mode);
    }
    for (i = 0; i < 110; i++) { // almas vagando ao longe (algumas sobem)
      a = PI * rr(0.03, 0.97); d = rr(22, 110);
      var lav = rnd() < 0.3;
      pt(Math.cos(a) * d, rr(3, 34), -Math.sin(a) * d - 6, rnd() * 50, rr(0.15, 0.4), rr(1.5, 5), rr(0.5, 1.5),
        lav ? 0.62 : 0.5, lav ? 0.5 : 0.95, lav ? 1 : 0.85, rnd() < 0.5 ? 1 : 0);
    }
    for (i = 0; i < 10; i++) { // almas grandes e lentas
      a = PI * rr(0.15, 0.85); d = rr(40, 95);
      pt(Math.cos(a) * d, rr(10, 30), -Math.sin(a) * d - 10, rnd() * 50, rr(0.06, 0.12), rr(4, 9), rr(2, 3.2), 0.55, 1, 0.9, 1);
    }
    for (i = 0; i < 210; i++) { // poeira fina no ar, só atrás dos lutadores
      pt(rr(-24, 24), rr(0.3, 7), rr(-6.8, -28), rnd() * 50, rr(0.08, 0.22), rr(0.4, 1.2), rr(0.04, 0.09), 0.8, 1, 0.92, 0);
    }
    for (i = 0; i < emberSpots.length && i < 110; i++) { // faíscas violeta das fissuras
      var es = emberSpots[i];
      if (es[1] > -5.8) continue; // partículas só atrás da linha da luta
      pt(es[0] + rr(-0.3, 0.3), groundH(es[0], es[1]) + 0.1, es[1] + rr(-0.3, 0.2), rnd() * 50, rr(0.4, 0.9), rr(0.1, 0.3), rr(0.05, 0.11), 0.7, 0.48, 1, 2);
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
    pGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(pSeed, 4));
    pGeo.setAttribute('aCol', new THREE.Float32BufferAttribute(pCol, 4));
    var points = new THREE.Points(pGeo, new THREE.ShaderMaterial({
      uniforms: ptsU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: [
        'uniform float uTime; uniform float uScale;',
        'attribute vec4 aSeed; attribute vec4 aCol;',
        'varying vec3 vCol; varying float vA; varying float vK;',
        'void main(){',
        ' vec3 p = position; float t = uTime * aSeed.y + aSeed.x;',
        ' p.x += sin(t) * aSeed.z; p.z += cos(t * 0.73) * aSeed.z * 0.6; p.y += sin(t * 1.31) * aSeed.z * 0.35;',
        ' float a = 1.0; vK = 0.0;',
        ' if (aCol.a > 0.5) {',
        '  float big = aCol.a > 1.5 ? 0.0 : 1.0; vK = big;',
        '  float r = fract(uTime * aSeed.y * mix(0.12, 0.018, big) + aSeed.x * 0.1591);',
        '  p.y += r * mix(2.6, 18.0, big); a = sin(r * 3.14159);',
        ' }',
        ' a *= 0.7 + 0.3 * sin(uTime * 2.1 + aSeed.x * 5.7);',
        ' vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        ' float dist = max(-mv.z, 0.5);',
        ' a *= 1.0 - 0.6 * smoothstep(45.0, 140.0, dist);',
        ' vA = a; vCol = aCol.rgb;',
        ' gl_PointSize = clamp(aSeed.w * 620.0 * uScale / dist, 1.0, 56.0 * uScale);',
        ' gl_Position = projectionMatrix * mv;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec3 vCol; varying float vA; varying float vK;',
        'void main(){',
        ' vec2 c = gl_PointCoord - 0.5;',
        // almas que sobem deixam um rastro curto de luz para baixo
        ' if (vK > 0.5) {',
        '  float ty = c.y + 0.12;',
        '  c.x *= 1.6 + 2.0 * max(ty, 0.0);',
        '  c.y = ty > 0.0 ? ty * 0.75 : ty * 1.7;',
        ' }',
        ' float d = dot(c, c) * 4.0;',
        ' float a = (exp(-d * 4.0) * 0.8 + exp(-d * 18.0) * 0.6) * (1.0 - d);',
        ' if (a <= 0.0) discard;',
        ' gl_FragColor = vec4(vCol * a * vA * 0.8, 1.0);',
        '}'
      ].join('\n')
    }));
    points.frustumCulled = false;
    points.renderOrder = ORD.points;
    points.onBeforeRender = function (renderer) {
      var hgt = renderer && renderer.domElement ? renderer.domElement.height : 720;
      ptsU.uScale.value = Math.max(0.5, hgt / 720);
    };
    root.add(points);

    // luzes roxas das torres principais
    var pl1 = new THREE.PointLight(0xa58bff, 30, 34, 1.8);
    pl1.position.set(-9, 4, -12);
    root.add(pl1);
    var pl2 = new THREE.PointLight(0xa58bff, 30, 34, 1.8);
    pl2.position.set(9, 4, -12);
    root.add(pl2);

    // ======================================================= animação
    root.userData.update = function (t) {
      var j, f;
      for (j = 0; j < floaters.length; j++) {
        f = floaters[j];
        f.o.position.y = f.y0 + Math.sin(t * f.sp + f.ph) * f.amp;
        f.o.rotation.y = f.ry + Math.sin(t * f.yaw + f.ph) * 0.18;
        f.o.rotation.z = f.rz + Math.sin(t * f.sp * 0.7 + f.ph * 1.3) * 0.018;
      }
      updateDiscs(t);
      runeMat.emissiveIntensity = (0.78 + 0.12 * Math.sin(t * 1.1)) * AJUSTE.runas;
      haloMat.opacity = (0.19 + 0.05 * Math.sin(t * 1.1 + 0.6)) * AJUSTE.runas;
      MATS.window.color.setScalar((0.94 + 0.12 * Math.sin(t * 0.8)) * AJUSTE.janelas);
      ribbonTime.value = t;
      ribbonMat.opacity = 0.84 + 0.05 * Math.sin(t * 0.9);
      fissTime.value = t;
      fissMat.opacity = Math.min(1, (0.92 + 0.08 * Math.sin(t * 1.3)) * AJUSTE.fissuras);
      fissGlowMat.opacity = Math.min(1, (0.66 + 0.12 * Math.sin(t * 1.3)) * AJUSTE.fissuras);
      skyU.uTime.value = t;
      veilU.uTime.value = t;
      ptsU.uTime.value = t;
      // vaivém muito longo: parece giro contínuo e nunca cobre o portal
      cloudFar.rotation.y = 0.1 * Math.sin(t * 0.012);
      cloudMid.rotation.y = 0.22 * Math.sin(t * 0.012);
      cloudHigh.rotation.y = -t * 0.0028;
      mistFallTex.offset.y = (t * 0.09) % 1;
      mistBandTex.offset.x = (t * 0.012) % 1;
      portalOuter.rotation.z = t * 0.012;
      portalInner.rotation.z = -t * 0.02;
      portalStones.rotation.z = t * 0.006;
      portalBelt.rotation.z = -t * 0.011;
      portalMat.opacity = (0.43 + 0.05 * Math.sin(t * 0.5)) * AJUSTE.portal;
    };
    root.userData.update(0);

    return root;
  }

  function thanatosDimensionSkyTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = 2; c.height = 256;
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, THANATOS_DIMENSION_STAGE.background.top);
    gr.addColorStop(0.6, THANATOS_DIMENSION_STAGE.background.middle);
    gr.addColorStop(1, THANATOS_DIMENSION_STAGE.background.bottom);
    g.fillStyle = gr;
    g.fillRect(0, 0, 2, 256);
    var t = new THREE.CanvasTexture(c);
    if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  global.THANATOS_DIMENSION_STAGE = THANATOS_DIMENSION_STAGE;
  global.createThanatosDimensionStage = createThanatosDimensionStage;
  global.thanatosDimensionSkyTexture = thanatosDimensionSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      THANATOS_DIMENSION_STAGE: THANATOS_DIMENSION_STAGE,
      createThanatosDimensionStage: createThanatosDimensionStage,
      thanatosDimensionSkyTexture: thanatosDimensionSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
// ===== FIM DO ARQUIVO =====
