/*
 * Gods X Gods: Eternal War — cenário Harum District
 *
 * Geometria inspirada no HTML enviado por Pedro
 * (Distrito_Harum___Capital_Macaco__3D__4_21t9.html) e adaptada
 * à câmera lateral 2.5D do jogo. Versão de alto acabamento:
 *
 * - CÉU/FUNDO: degradê com brilho quente no horizonte, cirros,
 *   três cadeias de montanhas em camadas, nuvens volumosas,
 *   círculos de runas desenhados, templo dourado e ilhas com
 *   rocha facetada e cachoeiras que dobram na borda;
 * - MEIO: escadaria maciça com parapeito, guardiões macacos de
 *   pedra, portão vermelho triplo, cidade e pagodes com telhado
 *   curvo de pontas erguidas;
 * - LATERAIS: casas com fundação, pilares, vigas, janelas
 *   treliçadas, placas, toldos, lanternas em suportes, bonsais,
 *   braseiros, lanternas de pedra, jarros e caixotes;
 * - PISO: paralelepípedos com relevo, rugosidade e reflexo do
 *   céu; faixas embaralhadas para não repetir o desenho; poças,
 *   folhas e um selo antigo gravado, rente ao chão, na arena.
 *
 * Regras de jogo preservadas:
 * - chão plano em y = 0;
 * - corredor |x| <= 3,4 e z >= -3,4 LIMPO: props só em
 *   |x| >= 5 e cordões de lanternas bem acima da rua;
 * - escala em metros para lutadores de 1,80 m;
 * - só as ilhas flutuam: todo o resto tem apoio.
 *
 * Performance: cores sólidas viram cor de vértice, então quase
 * tudo cabe em poucos materiais mesclados; placas, janelas e
 * portas dividem um atlas; nuvens, folhas, capim e poças são
 * InstancedMesh; só três luzes pontuais, como antes.
 *
 * Transparências do cenário usam renderOrder NEGATIVO: são
 * desenhadas antes dos efeitos dos lutadores e nunca os lavam.
 *
 * Música própria: strike_of_the_jade_blade enviada por Pedro
 * (assets/harum-district-musica.mp3), em loop só neste cenário.
 *
 * Uso no jogo:
 *   var hd = createHarumDistrictStage(THREE);
 *   scene.add(hd); hd.visible = false;
 *   // ao confirmar: hd.visible = true e aplicar
 *   // HARUM_DISTRICT_STAGE.background/fog/lights na cena;
 *   // por frame, se visível: hd.userData.update(tSegundos).
 */
(function (global) {
  'use strict';

  var HARUM_DISTRICT_STAGE = {
    id: 'harum-district',
    name: 'Harum District',
    music: 'assets/harum-district-musica.mp3', // strike_of_the_jade_blade (Pedro), loop só aqui
    groundY: 0,
    background: { top: '#4468b4', middle: '#93abdd', bottom: '#ffd79a' },
    fog: { color: 0xaebbd9, near: 25, far: 165 },
    fogIntro: { near: 36, far: 260 },
    lights: {
      hemiSky: 0xc3cffa, hemiGround: 0x5f4a38, hemiIntensity: 0.95,
      sunColor: 0xffd9a0, sunIntensity: 1.95, sunPosition: [10, 16, 9],
      rimColor: 0x7fd6ff, rimIntensity: 0.75
    },
    exposure: 1.05,
    cineDuration: 7.6,
    // Intro própria: passeio apresentando a rua de
    // paralelepípedos, as casas e placas dos dois lados, os
    // cordões de lanternas ying-yang, o portão vermelho ao
    // fundo e as ilhas com pagodes/círculos de runas no céu,
    // descendo até pousar na arena, sem cruzar estrutura.
    cineShots: [
      [[-6.8, 5.2, 15.5], [0, 3.2, -14]],
      [[6.8, 4.2, 13.5], [0, 2.6, -12]],
      [[-2.2, 2.3, 9.5], [0, 1.2, -3]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  function markSRGB(THREE, t) {
    if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function createHarumDistrictStage(THREE) {
    var root = new THREE.Group();
    root.name = 'Harum District';
    root.userData.stage = HARUM_DISTRICT_STAGE;

    // Mesmo gerador determinístico do HTML original (seed 7).
    var sd = 7;
    function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    function rr(a, b) { return a + (b - a) * rnd(); }
    function hs(x, z) {
      var s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
      return s - Math.floor(s);
    }
    function smooth(a, b, x) {
      var t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    }
    // ruído de valor suave, para variação ampla sem repetição
    function vn(x, z) {
      var xi = Math.floor(x), zi = Math.floor(z);
      var fx = x - xi, fz = z - zi;
      fx = fx * fx * (3 - 2 * fx);
      fz = fz * fz * (3 - 2 * fz);
      var a = hs(xi, zi), b2 = hs(xi + 1, zi);
      var c = hs(xi, zi + 1), d = hs(xi + 1, zi + 1);
      return (a + (b2 - a) * fx) * (1 - fz) + (c + (d - c) * fx) * fz;
    }
    var PI = Math.PI;

    // ---------- texturas ----------
    function makeCanvas(w, h, draw) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      return c;
    }
    function texFrom(canvas, isData) {
      var t = new THREE.CanvasTexture(canvas);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      if (!isData) markSRGB(THREE, t);
      t.anisotropy = 4;
      return t;
    }
    function canvasTex(w, h, draw, isData) {
      return texFrom(makeCanvas(w, h, draw), isData);
    }
    function yyDraw(g, cx, cy, r, bg, fg) {
      function a(x, y, rad, col) {
        g.fillStyle = col;
        g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
      }
      a(cx, cy, r, bg);
      g.fillStyle = fg;
      g.beginPath(); g.arc(cx, cy, r, -PI / 2, PI / 2); g.fill();
      a(cx, cy - r / 2, r / 2, fg);
      a(cx, cy + r / 2, r / 2, bg);
      a(cx, cy - r / 2, r / 8, bg);
      a(cx, cy + r / 2, r / 8, fg);
    }
    function rrect(g, x, y, w, h, r) {
      r = Math.max(0, Math.min(r, w / 2, h / 2));
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    }
    function radial(g, x, y, r, inner, outer) {
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, inner);
      gr.addColorStop(1, outer);
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // manchas que emendam nas quatro bordas
    function wrapBlotches(g, S, n, rgb, alpha, r0, r1) {
      for (var i = 0; i < n; i++) {
        var x = rnd() * S, y = rnd() * S, r = rr(r0, r1), a = alpha * rr(0.4, 1);
        for (var ox = -1; ox <= 1; ox++) {
          for (var oy = -1; oy <= 1; oy++) {
            var px = x + ox * S, py = y + oy * S;
            if (px + r < 0 || px - r > S || py + r < 0 || py - r > S) continue;
            radial(g, px, py, r, 'rgba(' + rgb + ',' + a.toFixed(3) + ')', 'rgba(' + rgb + ',0)');
          }
        }
      }
    }
    // Mapa de normais a partir de um canvas de altura.
    function normalTexFrom(canvas, strength) {
      try {
        var S = canvas.width;
        var src = canvas.getContext('2d').getImageData(0, 0, S, S).data;
        return canvasTex(S, S, function (g) {
          var img = g.createImageData(S, S), out = img.data;
          var x, y, o, dx, dy, l;
          function H(px, py) {
            return src[(((py + S) % S) * S + ((px + S) % S)) * 4] / 255;
          }
          for (y = 0; y < S; y++) {
            for (x = 0; x < S; x++) {
              dx = (H(x - 1, y) - H(x + 1, y)) * strength;
              dy = (H(x, y + 1) - H(x, y - 1)) * strength;
              l = Math.sqrt(dx * dx + dy * dy + 1);
              o = (y * S + x) * 4;
              out[o] = (dx / l * 0.5 + 0.5) * 255;
              out[o + 1] = (dy / l * 0.5 + 0.5) * 255;
              out[o + 2] = (1 / l * 0.5 + 0.5) * 255;
              out[o + 3] = 255;
            }
          }
          g.putImageData(img, 0, 0);
        }, true);
      } catch (e) {
        return null; // sem leitura de pixels: segue sem relevo
      }
    }

    // --- paralelepípedos: um só layout para cor, relevo e brilho ---
    var STONE_ROWS = 16;
    var stones = [];
    (function layoutStones() {
      for (var r = 0; r < STONE_ROWS; r++) {
        var n = 11 + ((rnd() * 3) | 0), ws = [], sum = 0, c, x;
        for (c = 0; c < n; c++) { ws.push(rr(0.75, 1.3)); sum += ws[c]; }
        x = rnd();
        for (c = 0; c < n; c++) {
          stones.push({ x: x % 1, w: ws[c] / sum, r: r, v: rnd(), h: rnd(), k: rnd() });
          x += ws[c] / sum;
        }
      }
    })();
    function eachStone(S, gap, fn) {
      var rh = S / STONE_ROWS;
      stones.forEach(function (s) {
        var px = s.x * S, pw = s.w * S;
        fn(s, px + gap, s.r * rh + gap, pw - gap * 2, rh - gap * 2);
        if (px + pw > S) fn(s, px - S + gap, s.r * rh + gap, pw - gap * 2, rh - gap * 2);
      });
    }
    var cobbleTex = canvasTex(1024, 1024, function (g, S) {
      var i;
      g.fillStyle = '#1b1e28'; g.fillRect(0, 0, S, S);
      for (i = 0; i < 700; i++) { // musgo e terra nas juntas
        g.fillStyle = rnd() < 0.5 ? 'rgba(62,78,46,.55)' : 'rgba(70,58,46,.5)';
        g.fillRect(rnd() * S, ((rnd() * STONE_ROWS) | 0) * S / STONE_ROWS - 3, rr(3, 16), 6);
      }
      eachStone(S, 3.4, function (s, x, y, w, h) {
        var v = 72 + s.v * 36, c, j, gr;
        if (s.h < 0.13) c = [v + 9, v + 2, v - 5];
        else if (s.h > 0.86) c = [v - 12, v - 6, v + 8];
        else c = [v, v + 4, v + 16];
        function col(d) {
          return 'rgb(' + ((c[0] + d) | 0) + ',' + ((c[1] + d) | 0) + ',' + ((c[2] + d) | 0) + ')';
        }
        gr = g.createLinearGradient(0, y, 0, y + h);
        gr.addColorStop(0, col(12));
        gr.addColorStop(0.25, col(2));
        gr.addColorStop(1, col(-13));
        g.fillStyle = gr;
        rrect(g, x, y, w, h, 9); g.fill();
        g.save(); g.clip();
        // centro polido pelo uso
        radial(g, x + w * (0.35 + s.k * 0.3), y + h * 0.45, w * 0.55,
          'rgba(214,220,238,.10)', 'rgba(214,220,238,0)');
        for (j = 0; j < 16; j++) { // grãos e lascas
          g.fillStyle = hs(s.k * 91, j) < 0.5 ? 'rgba(0,0,0,.13)' : 'rgba(225,230,245,.09)';
          g.fillRect(x + hs(s.k * 17, j + 3) * w, y + hs(s.v * 31, j + 7) * h,
            1 + hs(j, s.h) * 3, 1 + hs(j, s.k) * 2);
        }
        if (s.k > 0.8) { // trincas de desgaste
          g.strokeStyle = 'rgba(12,14,20,.6)';
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(x + w * s.v, y);
          g.lineTo(x + w * (s.v * 0.7 + 0.12), y + h * 0.4);
          g.lineTo(x + w * (s.v * 0.8 + 0.18), y + h * 0.65);
          g.lineTo(x + w * (s.v * 0.6 + 0.2), y + h);
          g.stroke();
        }
        g.restore();
      });
    });
    var cobbleNormal = normalTexFrom(makeCanvas(512, 512, function (g, S) {
      g.fillStyle = 'rgb(30,30,30)'; g.fillRect(0, 0, S, S);
      eachStone(S, 1.6, function (s, x, y, w, h) {
        var i, l;
        for (i = 0; i < 5; i++) {
          l = (88 + i * 30 * (0.75 + s.v * 0.25)) | 0;
          g.fillStyle = 'rgb(' + l + ',' + l + ',' + l + ')';
          rrect(g, x + i * 1.3, y + i * 1.3, w - i * 2.6, h - i * 2.6, 5);
          g.fill();
        }
        for (i = 0; i < 9; i++) {
          g.fillStyle = 'rgba(0,0,0,.12)';
          g.fillRect(x + 4 + hs(s.k * 13, i) * (w - 9), y + 4 + hs(s.v * 19, i) * (h - 9), 2, 2);
        }
      });
    }), 1.9);
    var cobbleRough = canvasTex(512, 512, function (g, S) {
      g.fillStyle = 'rgb(232,232,232)'; g.fillRect(0, 0, S, S);
      eachStone(S, 1.6, function (s, x, y, w, h) {
        var l = (s.h < 0.22 ? 98 + s.k * 24 : 126 + s.k * 66) | 0;
        g.fillStyle = 'rgb(' + l + ',' + l + ',' + l + ')';
        rrect(g, x, y, w, h, 5); g.fill();
      });
    }, true);

    // --- detalhes neutros, tingidos por cor de vértice ---
    var grungeTex = canvasTex(256, 256, function (g, S) {
      g.fillStyle = 'rgb(222,222,224)'; g.fillRect(0, 0, S, S);
      wrapBlotches(g, S, 26, '90,88,98', 0.26, 18, 58);
      wrapBlotches(g, S, 16, '255,252,244', 0.32, 14, 44);
      for (var i = 0; i < 900; i++) {
        g.fillStyle = rnd() < 0.5 ? 'rgba(50,50,60,.13)' : 'rgba(255,255,255,.16)';
        g.fillRect(rnd() * S, rnd() * S, rr(1, 3), rr(1, 3));
      }
    });
    var woodTex = canvasTex(256, 256, function (g, S) {
      for (var p = 0; p < 8; p++) {
        var v = rr(168, 216) | 0, x = p * 32, i;
        g.fillStyle = 'rgb(' + v + ',' + (v - 4) + ',' + (v - 9) + ')';
        g.fillRect(x, 0, 32, S);
        for (i = 0; i < 9; i++) { // veios contínuos na vertical
          g.fillStyle = rnd() < 0.65 ? 'rgba(48,30,18,.17)' : 'rgba(255,240,215,.15)';
          g.fillRect(x + rr(2, 29), 0, rr(0.6, 2.2), S);
        }
        if (rnd() < 0.6) {
          radial(g, x + 16, rr(40, 210), rr(4, 8), 'rgba(40,24,14,.5)', 'rgba(40,24,14,0)');
        }
        g.fillStyle = 'rgba(18,10,6,.72)'; g.fillRect(x, 0, 2, S);
        g.fillStyle = 'rgba(255,240,215,.2)'; g.fillRect(x + 2, 0, 1, S);
      }
    });
    var roofTex = canvasTex(256, 256, function (g) {
      var cw = 32, rh = 32, c, r, v, x, y, gr;
      for (r = 0; r < 8; r++) {
        for (c = 0; c < 8; c++) {
          x = c * cw; y = r * rh; v = rr(172, 232) | 0;
          gr = g.createLinearGradient(x, 0, x + cw, 0);
          gr.addColorStop(0, 'rgb(70,74,84)');
          gr.addColorStop(0.32, 'rgb(' + v + ',' + v + ',' + v + ')');
          gr.addColorStop(0.55, 'rgb(' + (v - 24) + ',' + (v - 22) + ',' + (v - 16) + ')');
          gr.addColorStop(1, 'rgb(58,62,72)');
          g.fillStyle = gr; g.fillRect(x, y, cw, rh);
          g.fillStyle = 'rgba(10,12,20,.55)'; g.fillRect(x, y + rh - 4, cw, 4);
          g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 6, y + rh - 7, cw - 14, 2);
        }
      }
    });
    var yyStoneTex = canvasTex(256, 256, function (g, S) {
      g.fillStyle = '#5d6478'; g.fillRect(0, 0, S, S);
      yyDraw(g, S / 2, S / 2, 94, '#c4ccda', '#1c2236');
      g.strokeStyle = 'rgba(20,24,36,.7)'; g.lineWidth = 5;
      g.beginPath(); g.arc(S / 2, S / 2, 106, 0, 7); g.stroke();
      wrapBlotches(g, S, 22, '30,32,42', 0.3, 12, 46);
      for (var i = 0; i < 380; i++) {
        g.fillStyle = rnd() < 0.5 ? 'rgba(20,22,30,.22)' : 'rgba(230,235,245,.13)';
        g.fillRect(rnd() * S, rnd() * S, rr(1, 4), rr(1, 3));
      }
    });
    var yyGoldTex = canvasTex(128, 128, function (g) {
      g.fillStyle = '#c99c46'; g.fillRect(0, 0, 128, 128);
      yyDraw(g, 64, 64, 56, '#f6dfa4', '#1c2236');
    });
    // papel de lanterna: símbolo na frente (u=.25) e atrás (u=.75)
    var yyLanternTex = canvasTex(512, 256, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h), i;
      gr.addColorStop(0, '#a85f22');
      gr.addColorStop(0.3, '#eeb258');
      gr.addColorStop(0.55, '#ffd68c');
      gr.addColorStop(0.8, '#e9a64c');
      gr.addColorStop(1, '#96501c');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      yyDraw(g, w * 0.25, h / 2, 54, '#ffeec4', '#2a2a3a');
      yyDraw(g, w * 0.75, h / 2, 54, '#ffeec4', '#2a2a3a');
      g.fillStyle = 'rgba(96,48,14,.28)';
      for (i = 1; i < 11; i++) g.fillRect(0, i * h / 11, w, 2);
    });
    var dotTex = canvasTex(64, 64, function (g) {
      var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.4, 'rgba(255,255,255,.38)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    });
    var cloudTex = canvasTex(256, 128, function (g) {
      var i, r, x, y;
      for (i = 0; i < 34; i++) {
        r = rr(16, 40);
        x = 128 + (rnd() + rnd() - 1) * (118 - r);
        y = Math.min(122 - r, Math.max(r + 4, rr(48, 88)));
        radial(g, x, y, r, 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)');
      }
      for (i = 0; i < 12; i++) { // base das nuvens mais sombreada
        r = rr(14, 26);
        radial(g, rr(70, 186), 122 - r, r, 'rgba(176,186,214,.22)', 'rgba(176,186,214,0)');
      }
    });
    var cirrusTex = canvasTex(512, 256, function (g, w, h) {
      for (var i = 0; i < 70; i++) {
        var x = rnd() * w, y = rr(46, 210), rx = rr(40, 130), ry = rr(3, 11);
        var a = 0.3 * Math.sin((y / h) * PI);
        for (var o = -1; o <= 1; o++) {
          g.save();
          g.translate(x + o * w, y);
          g.rotate(-0.07);
          g.scale(rx, ry);
          var gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
          gr.addColorStop(0, 'rgba(255,246,228,' + a.toFixed(3) + ')');
          gr.addColorStop(1, 'rgba(255,246,228,0)');
          g.fillStyle = gr;
          g.fillRect(-1, -1, 2, 2);
          g.restore();
        }
      }
    });
    var waterfallTex = canvasTex(64, 256, function (g, w, h) {
      var i, x, y, l, o, gr;
      g.fillStyle = 'rgba(196,224,246,.34)'; g.fillRect(0, 0, w, h);
      for (i = 0; i < 90; i++) {
        x = rnd() * w; y = rnd() * h; l = rr(40, 130);
        for (o = -1; o <= 0; o++) {
          gr = g.createLinearGradient(0, y + o * h, 0, y + o * h + l);
          gr.addColorStop(0, 'rgba(255,255,255,0)');
          gr.addColorStop(0.5, 'rgba(255,255,255,' + rr(0.3, 0.75).toFixed(2) + ')');
          gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr;
          g.fillRect(x, y + o * h, rr(1, 3.4), l);
        }
      }
    });
    waterfallTex.repeat.set(1, 3);
    var leafTex = canvasTex(64, 64, function (g) {
      g.clearRect(0, 0, 64, 64);
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(32, 3);
      g.bezierCurveTo(58, 18, 54, 46, 32, 61);
      g.bezierCurveTo(10, 46, 6, 18, 32, 3);
      g.fill();
      g.strokeStyle = 'rgba(90,60,40,.55)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(32, 8); g.lineTo(32, 60); g.stroke();
    });
    var puddleTex = canvasTex(128, 128, function (g) {
      g.clearRect(0, 0, 128, 128);
      for (var i = 0; i < 11; i++) {
        var a = i / 11 * PI * 2, d = rr(8, 26), r = rr(20, 32);
        radial(g, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r,
          'rgba(255,255,255,.85)', 'rgba(255,255,255,0)');
      }
    });

    // --- trigramas usados no selo da arena e nas runas do céu ---
    function trigrams(g, cx, cy, r, len, th, color) {
      for (var i = 0; i < 8; i++) {
        g.save();
        g.translate(cx, cy);
        g.rotate(i / 8 * PI * 2);
        g.fillStyle = color;
        for (var l = 0; l < 3; l++) {
          var y = -r + l * th * 1.9;
          if ((i >> l) & 1) {
            g.fillRect(-len / 2, y, len, th);
          } else {
            g.fillRect(-len / 2, y, len * 0.42, th);
            g.fillRect(len * 0.08, y, len * 0.42, th);
          }
        }
        g.restore();
      }
    }
    function circleLine(g, cx, cy, r, w, color) {
      g.strokeStyle = color; g.lineWidth = w;
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
    }
    var sealTex = canvasTex(512, 512, function (g, S) {
      var c = S / 2, i;
      g.clearRect(0, 0, S, S);
      circleLine(g, c, c, 246, 9, 'rgba(14,16,24,.8)');
      circleLine(g, c, c, 238, 3, 'rgba(196,158,84,.75)');
      circleLine(g, c, c, 172, 6, 'rgba(14,16,24,.75)');
      circleLine(g, c, c, 166, 2, 'rgba(196,158,84,.6)');
      trigrams(g, c, c, 222, 66, 8, 'rgba(18,20,28,.78)');
      circleLine(g, c, c, 78, 5, 'rgba(14,16,24,.7)');
      g.globalAlpha = 0.42;
      yyDraw(g, c, c, 72, '#8b93a6', '#171b28');
      g.globalAlpha = 1;
      // desgaste: apaga pedaços da gravura
      g.globalCompositeOperation = 'destination-out';
      for (i = 0; i < 150; i++) {
        radial(g, rnd() * S, rnd() * S, rr(5, 26), 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)');
      }
      g.globalCompositeOperation = 'source-over';
    });
    var runeOuterTex = canvasTex(512, 512, function (g, S) {
      var c = S / 2, i, a, glyphs = '陰陽魯納天地雷風水火山澤'.split('');
      g.clearRect(0, 0, S, S);
      circleLine(g, c, c, 246, 7, 'rgba(255,255,255,.95)');
      circleLine(g, c, c, 232, 2, 'rgba(255,255,255,.7)');
      circleLine(g, c, c, 178, 5, 'rgba(255,255,255,.9)');
      g.fillStyle = '#ffffff';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = 'bold 38px serif';
      for (i = 0; i < 12; i++) {
        a = i / 12 * PI * 2;
        g.save();
        g.translate(c, c); g.rotate(a);
        g.fillText(glyphs[i], 0, -205);
        g.restore();
      }
      for (i = 0; i < 72; i++) {
        a = i / 72 * PI * 2;
        g.save();
        g.translate(c, c); g.rotate(a);
        g.fillRect(-1, -243, 2, i % 6 ? 7 : 14);
        g.restore();
      }
    });
    var runeInnerTex = canvasTex(256, 256, function (g, S) {
      var c = S / 2, i, k, a;
      g.clearRect(0, 0, S, S);
      circleLine(g, c, c, 122, 4, 'rgba(255,255,255,.95)');
      trigrams(g, c, c, 110, 36, 5, 'rgba(255,255,255,.95)');
      circleLine(g, c, c, 78, 3, 'rgba(255,255,255,.85)');
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.5;
      for (k = 0; k < 2; k++) {
        g.beginPath();
        for (i = 0; i <= 4; i++) {
          a = i / 4 * PI * 2 + k * PI / 4;
          if (i) g.lineTo(c + Math.cos(a) * 76, c + Math.sin(a) * 76);
          else g.moveTo(c + Math.cos(a) * 76, c + Math.sin(a) * 76);
        }
        g.stroke();
      }
      circleLine(g, c, c, 32, 3, 'rgba(255,255,255,.9)');
    });

    // --- atlas único: placas, janelas, porta e célula branca ---
    var ATLAS = 1024;
    var CELLS = { white: [700, 500, 32, 32], door: [432, 484, 160, 240] };
    var SIGN_TEXT = ['市場街·香爐·護符·卷軸', '鍛造坊·箭器工坊', '藥鋪·茶坊',
      '猿王酒樓', '符紙·丹藥', '武館·兵器'];
    var BLADE_TEXT = ['猿王茶館', '靈符丹藥', '神兵閣', '酒樓客棧'];
    var ci0;
    for (ci0 = 0; ci0 < 6; ci0++) {
      CELLS['sign' + ci0] = [(ci0 % 2) * 512, ((ci0 / 2) | 0) * 100, 508, 96];
    }
    for (ci0 = 0; ci0 < 4; ci0++) {
      CELLS['blade' + ci0] = [8 + ci0 * 104, 308, 96, 320];
      CELLS['win' + ci0] = [432 + ci0 * 136, 308, 128, 160];
    }
    var atlasTex = canvasTex(ATLAS, ATLAS, function (g) {
      g.fillStyle = '#20160f'; g.fillRect(0, 0, ATLAS, ATLAS);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      function board(c, vertical, text) {
        var x = c[0], y = c[1], w = c[2], h = c[3], i;
        var gr = g.createLinearGradient(x, y, x, y + h);
        gr.addColorStop(0, '#452e1d'); gr.addColorStop(1, '#2b1b11');
        g.fillStyle = gr; g.fillRect(x, y, w, h);
        for (i = 0; i < 16; i++) {
          g.fillStyle = 'rgba(0,0,0,.16)';
          if (vertical) g.fillRect(x + rnd() * w, y, 1.5, h);
          else g.fillRect(x, y + rnd() * h, w, 1.5);
        }
        g.strokeStyle = '#b98f42'; g.lineWidth = 5;
        g.strokeRect(x + 7, y + 7, w - 14, h - 14);
        g.fillStyle = '#ecc977';
        if (vertical) {
          var ch = text.split(''), st = (h - 44) / ch.length;
          g.font = 'bold ' + Math.min(52, st * 0.8) + 'px serif';
          ch.forEach(function (k, n) { g.fillText(k, x + w / 2, y + 22 + st * (n + 0.5)); });
        } else {
          g.font = 'bold 40px serif';
          g.fillText(text, x + w / 2, y + h / 2 + 3);
        }
      }
      SIGN_TEXT.forEach(function (t, i) { board(CELLS['sign' + i], false, t); });
      BLADE_TEXT.forEach(function (t, i) { board(CELLS['blade' + i], true, t); });
      for (var i = 0; i < 4; i++) {
        var c = CELLS['win' + i], x = c[0], y = c[1], w = c[2], h = c[3], k, gr;
        g.save();
        g.beginPath(); g.rect(x, y, w, h); g.clip();
        if (i < 3) {
          gr = g.createRadialGradient(x + w / 2, y + h * 0.58, 6, x + w / 2, y + h * 0.55, h * 0.72);
          gr.addColorStop(0, i === 2 ? '#e7ae5c' : '#ffd486');
          gr.addColorStop(0.55, i === 2 ? '#b5722f' : '#e39c45');
          gr.addColorStop(1, '#6e3b18');
        } else {
          gr = g.createLinearGradient(x, y, x, y + h);
          gr.addColorStop(0, '#46587a'); gr.addColorStop(1, '#1f2838');
        }
        g.fillStyle = gr; g.fillRect(x, y, w, h);
        if (i === 1) { // silhueta de um macaco tomando chá
          g.fillStyle = 'rgba(62,30,14,.62)';
          g.beginPath(); g.arc(x + 52, y + 78, 17, 0, 7); g.fill();
          g.beginPath(); g.arc(x + 34, y + 76, 7, 0, 7); g.fill();
          g.beginPath(); g.arc(x + 70, y + 76, 7, 0, 7); g.fill();
          g.beginPath(); g.ellipse(x + 52, y + 130, 28, 38, 0, 0, 7); g.fill();
          g.fillRect(x + 72, y + 108, 26, 7);
          g.fillRect(x + 94, y + 98, 12, 14);
        }
        g.fillStyle = '#2c1b10';
        for (k = 1; k < 4; k++) g.fillRect(x + k * w / 4 - 2, y, 4, h);
        for (k = 1; k < 5; k++) g.fillRect(x, y + k * h / 5 - 2, w, 4);
        if (i === 2) {
          g.strokeStyle = '#2c1b10'; g.lineWidth = 6;
          g.beginPath(); g.arc(x + w / 2, y + h / 2, 42, 0, 7); g.stroke();
        }
        g.strokeStyle = '#3b2517'; g.lineWidth = 12;
        g.strokeRect(x + 4, y + 4, w - 8, h - 8);
        g.restore();
      }
      (function door(c) {
        var x = c[0], y = c[1], w = c[2], h = c[3], s, k, l;
        g.fillStyle = '#24160d'; g.fillRect(x, y, w, h);
        for (s = 0; s < 2; s++) {
          var dx = x + 8 + s * (w / 2 - 4);
          g.fillStyle = '#54301e'; g.fillRect(dx, y + 8, w / 2 - 12, h - 12);
          g.fillStyle = '#c07c34'; g.fillRect(dx + 8, y + 20, w / 2 - 28, h * 0.42);
          g.fillStyle = '#2c1b10';
          for (k = 1; k < 4; k++) g.fillRect(dx + 8 + k * (w / 2 - 28) / 4 - 1.5, y + 20, 3, h * 0.42);
          for (l = 1; l < 5; l++) g.fillRect(dx + 8, y + 20 + l * h * 0.42 / 5 - 1.5, w / 2 - 28, 3);
          g.fillStyle = '#3f2416'; g.fillRect(dx + 8, y + h * 0.58, w / 2 - 28, h * 0.32);
        }
        g.fillStyle = '#d2a34c';
        g.beginPath(); g.arc(x + w / 2 - 9, y + h * 0.54, 5, 0, 7); g.fill();
        g.beginPath(); g.arc(x + w / 2 + 9, y + h * 0.54, 5, 0, 7); g.fill();
      })(CELLS.door);
      g.fillStyle = '#ffffff';
      g.fillRect(CELLS.white[0], CELLS.white[1], 32, 32);
    });
    function cellUV(geo, name) {
      var c = CELLS[name], uv = geo.attributes.uv, i;
      for (i = 0; i < uv.count; i++) {
        uv.setXY(i,
          (c[0] + 2 + uv.getX(i) * (c[2] - 4)) / ATLAS,
          1 - (c[1] + c[3] - 2 - uv.getY(i) * (c[3] - 4)) / ATLAS);
      }
      return geo;
    }

    function bannerTex(main, sub1, sub2) {
      return canvasTex(256, 640, function (g, w, h) {
        var gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#22356c'); gr.addColorStop(1, '#141e42');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 90; i++) { // trama do tecido
          g.fillStyle = 'rgba(255,255,255,.025)';
          g.fillRect(0, rnd() * h, w, 1);
        }
        g.strokeStyle = '#c39c4c'; g.lineWidth = 7;
        g.strokeRect(11, 9, w - 22, h - 70);
        g.lineWidth = 2; g.strokeRect(21, 19, w - 42, h - 90);
        yyDraw(g, w / 2, 62, 32, '#f6e3b4', '#222222');
        g.fillStyle = '#efd28a';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        var ch = main.split('');
        var st = (h - 252) / ch.length;
        g.font = 'bold ' + Math.min(st * 0.82, w * 0.46) + 'px serif';
        ch.forEach(function (c, n) { g.fillText(c, w / 2, 108 + st * n + st / 2); });
        if (sub1) {
          g.font = 'bold 24px sans-serif';
          g.fillText(sub1, w / 2, h - 122);
          g.fillText(sub2, w / 2, h - 94);
        }
        // barra em V
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = '#000';
        g.beginPath();
        g.moveTo(0, h); g.lineTo(w / 2, h - 50); g.lineTo(w, h);
        g.closePath(); g.fill();
        g.globalCompositeOperation = 'source-over';
      });
    }

    // Reflexo do ambiente: céu, horizonte quente e luzes da rua.
    var envTex = canvasTex(256, 128, function (g) {
      var gr = g.createLinearGradient(0, 0, 0, 128), i;
      gr.addColorStop(0, '#36589e');
      gr.addColorStop(0.4, '#839cd0');
      gr.addColorStop(0.5, '#e6b87c');
      gr.addColorStop(0.54, '#544c58');
      gr.addColorStop(1, '#191b25');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
      for (i = 0; i < 16; i++) {
        radial(g, rr(8, 248), rr(40, 60), rr(2, 5), 'rgba(255,206,134,1)', 'rgba(255,206,134,0)');
      }
    });
    envTex.mapping = THREE.EquirectangularReflectionMapping;

    // ---------- materiais compartilhados ----------
    function std(o) {
      var opts = { color: 0xffffff, roughness: 0.88, metalness: 0, vertexColors: true };
      for (var k in o) opts[k] = o[k];
      return new THREE.MeshStandardMaterial(opts);
    }
    var MATS = {
      solid: std({ map: grungeTex }),
      wood: std({ map: woodTex, roughness: 0.82 }),
      roof: std({ map: roofTex, roughness: 0.55, envMap: envTex, envMapIntensity: 0.4 }),
      gold: std({ metalness: 0.75, roughness: 0.36, envMap: envTex, envMapIntensity: 0.95 }),
      planter: std({ map: yyStoneTex }),
      far: new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }),
      atlas: new THREE.MeshBasicMaterial({ map: atlasTex, vertexColors: true }),
      lantern: new THREE.MeshBasicMaterial({ map: yyLanternTex, vertexColors: true }),
      yy: new THREE.MeshBasicMaterial({ map: yyGoldTex, vertexColors: true }),
      ridge: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }),
      halo: new THREE.MeshBasicMaterial({
        map: dotTex, vertexColors: true, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, fog: false
      }),
      flame: new THREE.MeshBasicMaterial({
        vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false,
        blending: THREE.AdditiveBlending, fog: false
      }),
      fall: new THREE.MeshBasicMaterial({
        map: waterfallTex, vertexColors: true, transparent: true,
        depthWrite: false, side: THREE.DoubleSide, opacity: 0.78
      }),
      mist: new THREE.MeshBasicMaterial({
        map: cloudTex, vertexColors: true, transparent: true,
        depthWrite: false, opacity: 0.55
      })
    };
    // negativos: sempre antes dos efeitos dos lutadores
    var ORDER = { fall: -16, mist: -15, halo: -6, flame: -5 };

    // Paleta: m = material, c = cor, s = [base, topo] do degradê
    // de oclusão, own = material mantido também nos grupos distantes.
    var PAL = {
      stone: { m: 'solid', c: 0x8a92a6, s: [0.7, 1] },
      stoneLt: { m: 'solid', c: 0xa4abbb },
      stoneDk: { m: 'solid', c: 0x5c6374, s: [0.7, 1] },
      statue: { m: 'solid', c: 0x8d97a6, s: [0.72, 1.06] },
      rock: { m: 'solid', c: 0x747789, s: [0.45, 1.08] },
      grass: { m: 'solid', c: 0x557f3e, s: [0.7, 1.05] },
      red: { m: 'solid', c: 0xb5392e, s: [0.75, 1.03] },
      cloth: { m: 'solid', c: 0x34568f },
      leaf: { m: 'solid', c: 0x427f45, s: [0.45, 1.15] },
      leaf2: { m: 'solid', c: 0x67984a, s: [0.5, 1.15] },
      orange: { m: 'solid', c: 0xd96f2b, s: [0.5, 1.12] },
      trunk: { m: 'solid', c: 0x5f402c, s: [0.7, 1] },
      dark: { m: 'solid', c: 0x35271d },
      jar: { m: 'solid', c: 0x82503a, s: [0.6, 1.1] },
      wallA: { m: 'wood', c: 0x8d6241, s: [0.55, 1.03] },
      wallB: { m: 'wood', c: 0xa0744c, s: [0.55, 1.03] },
      wallR: { m: 'wood', c: 0x97503a, s: [0.6, 1.03] },
      plaster: { m: 'solid', c: 0xb9a688, s: [0.62, 1] },
      post: { m: 'wood', c: 0x68452d, s: [0.62, 1] },
      crate: { m: 'wood', c: 0x9b754c, s: [0.6, 1] },
      soffit: { m: 'solid', c: 0x3d2a1f },
      roof: { m: 'roof', c: 0x416aad, s: [0.74, 1.08] },
      hip: { m: 'solid', c: 0x2a4470 },
      goldRoof: { m: 'gold', c: 0xdcaa48, s: [0.7, 1.08] },
      gold: { m: 'gold', c: 0xd9b255 },
      planter: { m: 'planter', c: 0xffffff, s: [0.68, 1], own: true },
      atlas: { m: 'atlas', c: 0xffffff, own: true },
      winFar: { m: 'atlas', c: 0xd8c8b4, own: true },
      glow: { m: 'atlas', c: 0xffcf7e, own: true, cell: 'white' },
      lantern: { m: 'lantern', c: 0xffffff, own: true },
      yy: { m: 'yy', c: 0xffffff, own: true },
      ridge1: { m: 'ridge', c: 0xa6b3da, s: [1.12, 0.94], own: true },
      ridge2: { m: 'ridge', c: 0x8b9ac8, s: [1.2, 0.92], own: true },
      ridge3: { m: 'ridge', c: 0x6d7eb0, s: [1.32, 0.9], own: true },
      haloWarm: { m: 'halo', c: 0x7a4a1c, own: true },
      haloBlue: { m: 'halo', c: 0x1f5e96, own: true },
      poolWarm: { m: 'halo', c: 0x4a2e14, own: true },
      poolBlue: { m: 'halo', c: 0x173f66, own: true },
      flameOut: { m: 'flame', c: 0x2f86e8, s: [1.2, 0.4], own: true },
      flameIn: { m: 'flame', c: 0x9fdcff, s: [1, 0.6], own: true },
      fall: { m: 'fall', c: 0xe6f3ff, own: true },
      mist: { m: 'mist', c: 0xf0f5ff, own: true }
    };
    for (var pk in PAL) PAL[pk].col = new THREE.Color(PAL[pk].c);

    // ---------- mescla de geometria estática por material ----------
    // single = true: tudo que não for "own" vira um só material
    // Lambert, ideal para ilhas e construções distantes.
    var tv = new THREE.Vector3(), tn = new THREE.Vector3();
    function Bucket(single) { this.parts = {}; this.single = !!single; }
    Bucket.prototype.add = function (key, geo, m) {
      var P = PAL[key];
      var mk = this.single && !P.own ? 'far' : P.m;
      var o = this.parts[mk] || (this.parts[mk] = { pos: [], nor: [], uv: [], col: [], idx: [], n: 0 });
      var pa = geo.attributes.position, na = geo.attributes.normal, ua = geo.attributes.uv;
      var nm = new THREE.Matrix3().getNormalMatrix(m);
      var e = m.elements;
      var seed = hs(e[12] * 3.1 + e[13] * 1.3, e[14] * 2.7 + e[0]);
      var tone = P.own ? 1 : 0.93 + seed * 0.14;
      var project = geo.type === 'BoxGeometry' && (mk === 'wood' || mk === 'solid');
      var us = mk === 'wood' ? 1 / 2.4 : 1 / 2.6;
      var start = o.pos.length, lo = Infinity, hi = -Infinity, i, ax, ay, az, u, v;
      for (i = 0; i < pa.count; i++) {
        tv.set(pa.getX(i), pa.getY(i), pa.getZ(i)).applyMatrix4(m);
        tn.set(na.getX(i), na.getY(i), na.getZ(i)).applyMatrix3(nm).normalize();
        o.pos.push(tv.x, tv.y, tv.z);
        o.nor.push(tn.x, tn.y, tn.z);
        if (tv.y < lo) lo = tv.y;
        if (tv.y > hi) hi = tv.y;
        if (P.cell) {
          u = (CELLS[P.cell][0] + 16) / ATLAS;
          v = 1 - (CELLS[P.cell][1] + 16) / ATLAS;
        } else if (project) {
          ax = Math.abs(tn.x); ay = Math.abs(tn.y); az = Math.abs(tn.z);
          if (ax >= ay && ax >= az) { u = tv.z; v = tv.y; }
          else if (az >= ay) { u = tv.x; v = tv.y; }
          else { u = tv.x; v = tv.z; }
          u = u * us + seed * 5.3;
          v = v * us + seed * 2.9;
        } else {
          u = ua ? ua.getX(i) : 0;
          v = ua ? ua.getY(i) : 0;
        }
        o.uv.push(u, v);
      }
      for (i = 0; i < pa.count; i++) {
        var k = tone;
        if (P.s) {
          var f = hi - lo > 1e-5 ? (o.pos[start + i * 3 + 1] - lo) / (hi - lo) : 1;
          k *= P.s[0] + (P.s[1] - P.s[0]) * f;
        }
        o.col.push(P.col.r * k, P.col.g * k, P.col.b * k);
      }
      if (geo.index) {
        for (i = 0; i < geo.index.count; i++) o.idx.push(geo.index.getX(i) + o.n);
      } else {
        for (i = 0; i < pa.count; i++) o.idx.push(i + o.n);
      }
      o.n += pa.count;
    };
    Bucket.prototype.put = function (key, geo, x, y, z, rx, ry, rz, sx, sy, sz) {
      this.add(key, geo, new THREE.Matrix4().compose(
        new THREE.Vector3(x || 0, y || 0, z || 0),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)),
        new THREE.Vector3(
          sx == null ? 1 : sx,
          sy == null ? (sx == null ? 1 : sx) : sy,
          sz == null ? (sx == null ? 1 : sx) : sz)
      ));
    };
    Bucket.prototype.flush = function (parent) {
      for (var mk in this.parts) {
        var o = this.parts[mk];
        var out = new THREE.BufferGeometry();
        out.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3));
        out.setAttribute('normal', new THREE.Float32BufferAttribute(o.nor, 3));
        out.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2));
        out.setAttribute('color', new THREE.Float32BufferAttribute(o.col, 3));
        out.setIndex(o.idx);
        var mesh = new THREE.Mesh(out, MATS[mk]);
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.frustumCulled = false;
        mesh.renderOrder = ORDER[mk] || 0;
        parent.add(mesh);
      }
      this.parts = {};
    };
    // Reaproveita as geometrias de um grupo-modelo.
    function shareMeshes(tpl, parent) {
      tpl.children.forEach(function (m) {
        var n = new THREE.Mesh(m.geometry, m.material);
        n.renderOrder = m.renderOrder;
        n.frustumCulled = false;
        parent.add(n);
      });
    }

    // ---------- peças básicas ----------
    function gridGeo(nu, nv, fn) {
      var pos = [], uv = [], idx = [], i, j, p, a;
      for (j = 0; j <= nv; j++) {
        for (i = 0; i <= nu; i++) {
          p = fn(i / nu, j / nv);
          pos.push(p[0], p[1], p[2]);
          uv.push(p[3] || 0, p[4] || 0);
        }
      }
      for (j = 0; j < nv; j++) {
        for (i = 0; i < nu; i++) {
          a = j * (nu + 1) + i;
          idx.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1);
        }
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }
    function jitter(geo, amount) {
      var p = geo.attributes.position, i, x, y, z;
      for (i = 0; i < p.count; i++) {
        x = p.getX(i); y = p.getY(i); z = p.getZ(i);
        p.setXYZ(i,
          x + (hs(y, z) - 0.5) * amount,
          y + (hs(x * 1.7 + y, z * 1.3 - y) - 0.5) * amount * 0.5,
          z + (hs(x, y) - 0.5) * amount);
      }
      geo.computeVertexNormals();
      return geo;
    }
    var UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
    var UNIT_BALL = new THREE.SphereGeometry(1, 10, 7);
    var LUMP = jitter(new THREE.SphereGeometry(1, 10, 7), 0.24);
    var QUAD = new THREE.PlaneGeometry(1, 1);
    var LANTERN_GEO = new THREE.SphereGeometry(1, 12, 9);
    var UP = new THREE.Vector3(0, 1, 0);

    function box(bk, key, w, h, d, x, y, z, rx, ry, rz) {
      bk.put(key, UNIT_BOX, x, y, z, rx, ry, rz, w, h, d);
    }
    function ball(bk, key, r, x, y, z, sy, sz) {
      bk.put(key, UNIT_BALL, x, y, z, 0, 0, 0, r, r * (sy || 1), r * (sz || 1));
    }
    function cyl(bk, key, rt, rb, h, seg, x, y, z) {
      bk.put(key, new THREE.CylinderGeometry(rt, rb, h, seg), x, y, z);
    }
    function beam(bk, key, ax, ay, az, bx, by, bz, th) {
      var a = new THREE.Vector3(ax, ay, az), d = new THREE.Vector3(bx, by, bz).sub(a);
      var len = d.length();
      var q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
      bk.add(key, UNIT_BOX, new THREE.Matrix4().compose(
        a.addScaledVector(d, 0.5), q, new THREE.Vector3(th, len, th)));
    }
    function quad(bk, key, cell, w, h, x, y, z, ry) {
      bk.put(key, cellUV(new THREE.PlaneGeometry(w, h), cell), x, y, z, 0, ry || 0, 0);
    }
    function halo(bk, key, x, y, z, s) {
      bk.put(key, QUAD, x, y, z, 0, 0, 0, s, s, 1);
    }
    function pool(bk, key, x, z, sx, sz) {
      bk.put(key, QUAD, x, 0.022, z, -PI / 2, 0, 0, sx, sz, 1);
    }
    function lantern(bk, x, y, z, r) {
      bk.put('lantern', LANTERN_GEO, x, y, z, 0, 0, 0, r, r * 1.15, r);
      cyl(bk, 'dark', r * 0.42, r * 0.5, r * 0.24, 8, x, y + r * 1.12, z);
      cyl(bk, 'dark', r * 0.5, r * 0.4, r * 0.22, 8, x, y - r * 1.12, z);
      box(bk, 'red', r * 0.16, r * 1.15, r * 0.16, x, y - r * 1.75, z);
      halo(bk, 'haloWarm', x, y, z, r * 5.4);
    }

    // Telhado oriental: água côncava, pontas erguidas, beiral
    // dourado e forro por baixo. ex/ez = meia largura no beiral.
    function roof(bk, x, y, z, ex, ez, h, o) {
      o = o || {};
      var key = o.key || 'roof', nu = o.nu || 4, nv = o.nv || 2;
      var up = o.up == null ? h * 0.3 : o.up;
      var th = o.th || Math.max(0.07, h * 0.07);
      var tx = Math.max(ex - ez, 0) * 0.92 + ex * 0.05;
      var tz = Math.max(ez - ex, 0) * 0.92 + ez * 0.05;
      function P(side, s, t) {
        var c = Math.pow(Math.abs(s), 3.2) * (1 - t) * (1 - t);
        var k = 1 + 0.05 * c;
        var hx = (ex + (tx - ex) * t) * k, hz = (ez + (tz - ez) * t) * k;
        var yy = h * (0.42 * t + 0.58 * t * t) + up * c;
        if (side === 0) return [s * hx, yy, hz];
        if (side === 1) return [hx, yy, -s * hz];
        if (side === 2) return [-s * hx, yy, -hz];
        return [-hx, yy, s * hz];
      }
      [0, 1, 2, 3].forEach(function (side) {
        var run = side % 2 ? ex : ez;
        var slope = Math.sqrt(run * run + h * h);
        bk.put(key, gridGeo(nu, nv, function (u, v) {
          var p = P(side, u * 2 - 1, v);
          return [p[0], p[1], p[2], (side % 2 ? p[2] : p[0]) / 2.4, v * slope / 2.1];
        }), x, y, z);
        bk.put(o.trim || 'gold', gridGeo(nu, 1, function (u, v) {
          var p = P(side, u * 2 - 1, 0);
          return [p[0], p[1] - (1 - v) * th, p[2], u, v];
        }), x, y, z);
        bk.put('soffit', gridGeo(nu, 1, function (u, v) {
          var p = P(side, u * 2 - 1, 0);
          return v < 0.5 ? [p[0] * 0.5, -th, p[2] * 0.5, u, v] : [p[0], p[1] - th, p[2], u, v];
        }), x, y, z);
        if (o.rich) {
          var pts = [], i, p;
          for (i = 0; i <= 4; i++) {
            p = P(side, 1, i / 4);
            pts.push(new THREE.Vector3(p[0], p[1] + 0.04, p[2]));
          }
          bk.put('hip', new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(pts), 5, 0.085, 4), x, y, z);
          p = P(side, 1, 0);
          ball(bk, 'gold', 0.11, x + p[0], y + p[1] + 0.07, z + p[2]);
        }
      });
      if (o.rich) {
        var alongX = tx > tz;
        box(bk, 'hip', alongX ? tx * 2 + 0.2 : 0.24, 0.24, alongX ? 0.24 : tz * 2 + 0.2,
          x, y + h + 0.06, z);
        [-1, 1].forEach(function (q) {
          var ox = alongX ? q * tx : 0, oz = alongX ? 0 : q * tz;
          ball(bk, 'gold', 0.17, x + ox, y + h + 0.26, z + oz, 1.25);
        });
      }
    }

    var animated = [];
    var bobbing = [];
    var rootBucket = new Bucket();
    var farBucket = new Bucket(true);
    var b = rootBucket;

    // ---------- rua de paralelepípedos ----------
    // Cada faixa de 1,6 m (4 fiadas) sorteia outra parte da
    // textura; a emenda cai na junta, então nada se repete.
    function groundTint(x, z) {
      var n = vn(x * 0.55 + 40, z * 0.55 + 70) * 0.6 + vn(x * 1.7 + 9, z * 1.7 + 31) * 0.4;
      var k = 0.82 + n * 0.34;
      k *= 1 - 0.42 * smooth(4.6, 6.5, Math.abs(x)); // sombra das casas
      k *= 1 - 0.34 * smooth(5, 13, z);              // vinheta da frente
      k *= 1 - 0.14 * smooth(-6, -22, z);
      return [k * 1.03, k, k * 0.98];
    }
    (function street() {
      var STRIPS = 30, BAND = 1.6, NX = 22, NZ = 2, W = 13, TILE = 6.4, Z0 = 15;
      var pos = [], nor = [], uv = [], col = [], idx = [], n = 0, last = -1;
      for (var k = 0; k < STRIPS; k++) {
        var band = (rnd() * 4) | 0, du = rnd(), i, j, a, c, x, z;
        if (band === last) band = (band + 1) % 4;
        last = band;
        for (j = 0; j <= NZ; j++) {
          for (i = 0; i <= NX; i++) {
            x = -W / 2 + W * i / NX;
            z = Z0 - k * BAND - BAND * j / NZ;
            pos.push(x, 0, z);
            nor.push(0, 1, 0);
            uv.push((x + W / 2) / TILE + du, (band + j / NZ) * 0.25);
            c = groundTint(x, z);
            col.push(c[0], c[1], c[2]);
          }
        }
        for (j = 0; j < NZ; j++) {
          for (i = 0; i < NX; i++) {
            a = n + j * (NX + 1) + i;
            idx.push(a, a + 1, a + NX + 2, a, a + NX + 2, a + NX + 1);
          }
        }
        n += (NX + 1) * (NZ + 1);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      var opts = {
        map: cobbleTex, roughnessMap: cobbleRough, roughness: 1,
        envMap: envTex, envMapIntensity: 0.5
      };
      if (cobbleNormal) opts.normalMap = cobbleNormal;
      var mat = std(opts);
      if (cobbleNormal) mat.normalScale.set(0.85, 0.85);
      var mesh = new THREE.Mesh(g, mat);
      mesh.receiveShadow = true; // sombra suave dos lutadores
      mesh.frustumCulled = false;
      root.add(mesh);
    })();
    var baseGround = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      new THREE.MeshLambertMaterial({ color: 0x343a4c }));
    baseGround.rotation.x = -PI / 2;
    baseGround.position.set(0, -0.12, -55);
    baseGround.frustumCulled = false;
    root.add(baseGround);

    // selo antigo gravado na arena: rente ao chão, recebe sombra
    (function arenaSeal() {
      var seal = new THREE.Mesh(
        new THREE.CircleGeometry(2.9, 48),
        new THREE.MeshStandardMaterial({
          map: sealTex, transparent: true, opacity: 0.5, roughness: 0.6,
          depthWrite: false, polygonOffset: true,
          polygonOffsetFactor: -2, polygonOffsetUnits: -2
        }));
      seal.rotation.x = -PI / 2;
      seal.position.set(0, 0.004, 0);
      seal.receiveShadow = true;
      seal.renderOrder = -10;
      seal.frustumCulled = false;
      root.add(seal);
    })();
    // medalhões ying-yang de pedra no meio da rua, ao fundo
    [[-9, 1.6], [-18, 2.2]].forEach(function (q) {
      b.put('planter', new THREE.CircleGeometry(q[1], 32), 0, 0.014, q[0], -PI / 2, 0, 0);
      b.put('gold', new THREE.RingGeometry(q[1], q[1] + 0.09, 40), 0, 0.016, q[0], -PI / 2, 0, 0);
    });
    // lajes baixas junto das fachadas
    [-1, 1].forEach(function (side) {
      for (var i = 0; i < 22; i++) {
        box(b, i % 3 ? 'stone' : 'stoneDk', 0.5, 0.36, 1.45,
          side * 6.2, -0.12, 4.4 - i * 1.5);
      }
    });

    // poças irregulares que refletem o céu (fora do corredor)
    (function puddles() {
      var spots = [
        [-4.7, -2.6, 1.7], [4.9, -4.9, 2.1], [-4.5, -8.2, 2.3], [4.6, -10.4, 1.8],
        [-1.6, -12.8, 2.5], [2.4, -15.2, 2.2], [-4.8, -16.8, 2.2], [4.7, -20.2, 2.4],
        [-2.2, -21.6, 2.4], [5.1, 1.7, 1.5], [-5.2, 2.8, 1.4]
      ];
      var im = new THREE.InstancedMesh(QUAD, new THREE.MeshStandardMaterial({
        map: puddleTex, color: 0x2a3446, transparent: true, opacity: 0.85,
        roughness: 0.07, metalness: 0.15, envMap: envTex, envMapIntensity: 1,
        depthWrite: false, polygonOffset: true,
        polygonOffsetFactor: -3, polygonOffsetUnits: -3
      }), spots.length);
      var D = new THREE.Object3D();
      spots.forEach(function (s, i) {
        D.position.set(s[0], 0.012, s[1]);
        D.rotation.set(-PI / 2, 0, rr(-0.4, 0.4));
        D.scale.set(s[2], s[2] * 0.62, 1);
        D.updateMatrix();
        im.setMatrixAt(i, D.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
      im.frustumCulled = false;
      im.renderOrder = -9;
      root.add(im);
    })();

    // folhas caídas (instanciadas, só laterais/fundo)
    (function leaves() {
      var N = 260;
      var im = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(0.15, 0.2),
        new THREE.MeshLambertMaterial({ map: leafTex, alphaTest: 0.5, side: THREE.DoubleSide }), N);
      var D = new THREE.Object3D();
      var col = new THREE.Color();
      for (var i = 0; i < N; i++) {
        var side = rnd() < 0.5 ? -1 : 1;
        var lx = side * (6.2 - 2.4 * rnd() * rnd());
        var lz = rr(4, -23);
        if (rnd() < 0.3) { lx = rr(-5.5, 5.5); lz = rr(-23, -8); }
        D.position.set(lx, Math.abs(lx) > 5.9 ? 0.085 : 0.028, lz);
        D.rotation.set(-PI / 2 + rr(-0.12, 0.12), rr(-0.12, 0.12), rr(0, 6.28));
        D.scale.setScalar(rr(0.7, 1.35));
        D.updateMatrix();
        im.setMatrixAt(i, D.matrix);
        im.setColorAt(i, col.setHSL(rr(0.02, 0.11), 0.75, rr(0.32, 0.5)));
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.frustumCulled = false;
      root.add(im);
    })();

    // capim nas frestas, ao pé das fachadas
    (function tufts() {
      var pos = [], nor = [], idx = [], i, a;
      for (i = 0; i < 5; i++) {
        a = i / 5 * PI * 2;
        var cx = Math.cos(a), sx = Math.sin(a);
        pos.push(-sx * 0.12, 0, cx * 0.12, sx * 0.12, 0, -cx * 0.12, cx * 0.55, 1, sx * 0.55);
        nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
        idx.push(i * 3, i * 3 + 1, i * 3 + 2);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setIndex(idx);
      var N = 150;
      var im = new THREE.InstancedMesh(
        g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), N);
      var D = new THREE.Object3D(), col = new THREE.Color();
      for (i = 0; i < N; i++) {
        var s = rr(0.09, 0.24);
        D.position.set((i % 2 ? 1 : -1) * rr(5.86, 6.02), 0, rr(4.6, -23));
        D.rotation.set(0, rr(0, 6), 0);
        D.scale.set(s, s * rr(0.8, 1.4), s);
        D.updateMatrix();
        im.setMatrixAt(i, D.matrix);
        im.setColorAt(i, col.setHSL(rr(0.2, 0.3), 0.42, rr(0.2, 0.34)));
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.frustumCulled = false;
      root.add(im);
    })();

    // ---------- casas de madeira dos dois lados ----------
    var FX = 6.4; // fachada voltada pra rua
    var banners = [];
    var bannerSpots = [];
    function house(side, z, n) {
      var w = rr(5.5, 6), depth = rr(4.3, 5.1), h = rr(4.95, 5.6);
      var cx = side * (FX + depth / 2);
      var face = -side * PI / 2;
      var wall = rnd() < 0.5 ? 'wallA' : 'wallB';
      // X(out): distância que a peça avança da fachada para a rua
      function X(out) { return side * (FX - out); }
      function winCell() { return rnd() < 0.74 ? 'win' + ((rnd() * 3) | 0) : 'win3'; }

      // térreo
      box(b, 'stoneDk', depth + 0.3, 0.66, w + 0.12, cx, 0.01, z);
      box(b, wall, depth, h, w, cx, h / 2, z);
      [-w / 2 + 0.12, -0.98, 0.98, w / 2 - 0.12].forEach(function (off) {
        box(b, 'post', 0.22, h, 0.22, X(0.02), h / 2, z + off);
      });
      box(b, 'post', 0.16, 0.18, w, X(0.07), 2.68, z);
      box(b, 'red', 0.18, 0.24, w, X(0.07), h - 0.32, z);
      box(b, 'gold', 0.05, 0.06, w * 0.98, X(0.18), h - 0.32, z);
      [-0.4, -0.2, 0, 0.2, 0.4].forEach(function (f) { // mísulas do beiral
        box(b, 'red', 0.55, 0.16, 0.16, X(0.26), h - 0.13, z + f * w);
      });
      [-1, 1].forEach(function (q) {
        var wz = z + q * 1.83;
        quad(b, 'atlas', winCell(), 1.25, 1.45, X(0.03), 1.62, wz, face);
        box(b, 'post', 0.16, 0.1, 1.45, X(0.07), 0.85, wz);
        box(b, 'post', 0.12, 0.1, 1.45, X(0.05), 2.4, wz);
      });
      // porta, degrau, toldo com mão-francesa
      quad(b, 'atlas', 'door', 1.7, 2.2, X(0.03), 1.45, z, face);
      box(b, 'stoneLt', 0.5, 0.42, 1.9, X(0.36), -0.03, z);
      box(b, 'cloth', 0.98, 0.06, 2.1, X(0.45), 2.76, z, 0, 0, side * 0.3);
      box(b, 'cloth', 0.04, 0.2, 2.1, X(0.9), 2.54, z);
      [-0.96, 0.96].forEach(function (q) {
        beam(b, 'post', X(0), 2.15, z + q, X(0.8), 2.62, z + q, 0.07);
      });
      pool(b, 'poolWarm', X(1.05), z, 2.2, 2.8);
      // placa da loja
      box(b, 'dark', 0.09, 0.64, 3, X(0.17), 3.55, z);
      quad(b, 'atlas', 'sign' + ((rnd() * 6) | 0), 2.9, 0.54, X(0.225), 3.55, z, face);

      roof(b, cx, h - 0.03, z, depth / 2 + 0.72, w / 2 + 0.2, 1.1,
        { nu: 8, nv: 4, up: 0.36, rich: true });

      // andar de cima, recuado
      var uo = -depth * 0.06, uh = h * 0.52, uw = w * 0.88;
      box(b, rnd() < 0.5 ? 'plaster' : wall, depth * 0.88, uh, uw, cx, h + uh / 2, z);
      [-0.49, -0.17, 0.17, 0.49].forEach(function (f) {
        box(b, 'post', 0.18, uh, 0.18, X(uo + 0.02), h + uh / 2, z + f * uw);
      });
      [-0.33, 0, 0.33].forEach(function (f) {
        quad(b, 'atlas', winCell(), 1.12, 1.25, X(uo + 0.03), h * 1.28, z + f * uw, face);
        box(b, 'post', 0.14, 0.08, 1.3, X(uo + 0.06), h * 1.28 - 0.67, z + f * uw);
      });
      box(b, 'red', 0.16, 0.2, uw, X(uo + 0.06), h * 1.47, z);
      roof(b, cx, h * 1.5, z, depth * 0.44 + 0.72, uw / 2 + 0.4, 1.75,
        { nu: 8, nv: 5, up: 0.5, rich: true });
      if (n === 0) { // lateral visível na intro
        quad(b, 'atlas', 'win0', 1.4, 1.6, cx, 1.75, z + w / 2 + 0.03, 0);
        quad(b, 'atlas', 'win2', 1.3, 1.4, cx, h * 1.28, z + uw / 2 + 0.03, 0);
      }

      // lanterna grande num suporte de madeira
      if (n !== 4) {
        var lz = z + 2.38;
        beam(b, 'post', X(-0.05), 3.98, lz, X(0.6), 3.98, lz, 0.08);
        beam(b, 'post', X(0), 3.6, lz, X(0.32), 3.95, lz, 0.06);
        beam(b, 'dark', X(0.5), 3.96, lz, X(0.5), 3.55, lz, 0.03);
        lantern(b, X(0.5), 3.28, lz, 0.28);
        pool(b, 'poolWarm', X(0.95), lz, 2, 2);
      }
      // placa vertical, virada pra câmera
      if (n > 0 && n < 4) {
        var bz = z + 1.3;
        box(b, 'post', 1.05, 0.07, 0.07, X(0.48), 4.42, bz);
        box(b, 'dark', 0.52, 1.42, 0.08, X(0.6), 3.69, bz);
        quad(b, 'atlas', 'blade' + ((n + (side > 0 ? 2 : 0)) % 4), 0.46, 1.36,
          X(0.6), 3.69, bz + 0.045, 0);
      }
      // haste do banner
      if (n > 0) {
        var nz = n === 4 ? z + 2.3 : z - 2.3;
        box(b, 'post', 1.3, 0.08, 0.08, X(0.57), 4.42, nz);
        ball(b, 'gold', 0.08, X(1.24), 4.42, nz);
        bannerSpots.push([X(0.62), 4.4, nz, 1, n + (side > 0 ? 1 : 0)]);
      }
    }
    [1.5, -5, -11.5, -18, -24.5].forEach(function (z, n) {
      [-1, 1].forEach(function (side) { house(side, z + rr(-0.15, 0.15), n); });
    });
    // muros com telhadinho fechando os vãos entre as casas
    [-1.75, -8.25, -14.75, -21.25].forEach(function (z) {
      [-1, 1].forEach(function (side) {
        box(b, 'plaster', 0.3, 2.9, 1.9, side * 7, 1.3, z);
        box(b, 'hip', 0.62, 0.14, 1.9, side * 7, 2.8, z);
        box(b, 'hip', 0.26, 0.16, 1.9, side * 7, 2.94, z);
      });
    });

    // ---------- pagodes atrás das casas e cidade no horizonte ----------
    function tower(bk, x, y, z, tiers, w, o) {
      o = o || {};
      var cy = y, cw = w, top = y, i;
      for (i = 0; i < tiers; i++) {
        var th = cw * 0.42, rh = cw * 0.2, fz = z + cw / 2;
        box(bk, o.gold || i % 2 === 0 ? 'wallR' : 'wallB', cw, th, cw, x, cy + th / 2, z);
        [-1, 1].forEach(function (q) {
          box(bk, 'post', cw * 0.07, th, cw * 0.07, x + q * cw * 0.47, cy + th / 2, fz - cw * 0.02);
          quad(bk, 'winFar', 'win' + ((hs(x + i, z + q) * 3) | 0), cw * 0.2, th * 0.5,
            x + q * cw * 0.27, cy + th * 0.55, fz + 0.03, 0);
        });
        if (o.gold && i === 0) {
          bk.put('yy', new THREE.CircleGeometry(cw * 0.15, 28), x, cy + th * 0.56, fz + 0.05);
        } else {
          quad(bk, 'winFar', 'win0', cw * 0.2, th * 0.5, x, cy + th * 0.55, fz + 0.03, 0);
        }
        roof(bk, x, cy + th, z, cw * 0.7, cw * 0.7, rh,
          { key: o.gold ? 'goldRoof' : 'roof', up: rh * 0.55 });
        top = cy + th + rh;
        cy += th + rh * 0.25; // andar nasce dentro do telhado
        cw *= 0.8;
      }
      cyl(bk, 'gold', w * 0.008, w * 0.014, w * 0.32, 6, x, top + w * 0.1, z);
      ball(bk, 'gold', w * 0.04, x, top + w * 0.03, z);
      ball(bk, 'gold', w * 0.024, x, top + w * 0.13, z);
      return top;
    }
    [-1, 1].forEach(function (side) {
      tower(b, side * 15.2, -0.2, -4, 4, 6.5);
      tower(b, side * 16, -0.2, -14, 5, 7.5);
      tower(b, side * 15, -0.2, -24, 4, 6);
      tower(b, side * 22.5, -0.2, -9, 5, 9);
      tower(b, side * 23, -0.2, -21, 4, 8);
      tower(farBucket, side * 20, -0.2, -33, 5, 9.5);
      tower(farBucket, side * 33, -1, -18, 5, 12);
      tower(farBucket, side * 33, -1, -38, 6, 13);
      tower(farBucket, side * 46, -2, -30, 6, 15);
      tower(farBucket, side * 46, -2, -58, 6, 16);
      tower(farBucket, side * 15, -0.2, -46, 5, 9);
    });
    tower(farBucket, -26, -1, -62, 6, 14);
    tower(farBucket, 27, -1, -66, 6, 15);
    // casario baixo preenchendo a cidade
    (function town() {
      for (var i = 0; i < 40; i++) {
        var side = i % 2 ? 1 : -1;
        var x = side * rr(11, 52), z = rr(-34, -84);
        var w = rr(4.5, 8), d = rr(4.5, 7), h = rr(3, 6);
        box(farBucket, i % 3 ? 'wallA' : 'plaster', w, h + 0.4, d, x, h / 2 - 0.2, z);
        quad(farBucket, 'winFar', 'win' + (i % 4), 1.2, 1.4, x - w * 0.22, h * 0.55, z + d / 2 + 0.04, 0);
        quad(farBucket, 'winFar', 'win' + ((i + 1) % 4), 1.2, 1.4, x + w * 0.22, h * 0.55, z + d / 2 + 0.04, 0);
        roof(farBucket, x, h, z, w * 0.62, d * 0.64, rr(1.3, 2.1), { nu: 4, nv: 2, up: 0.5 });
      }
    })();

    // ---------- montanhas em camadas ----------
    function ridge(key, z, base, amp, freq, seed) {
      b.put(key, gridGeo(72, 1, function (u, v) {
        var x = (u - 0.5) * 360;
        var y = base + amp * (vn(x * freq + seed, seed) * 0.7 +
          vn(x * freq * 3.1 + seed, seed + 5) * 0.3);
        y *= 0.72 + 0.28 * smooth(6, 60, Math.abs(x)); // vale atrás do templo
        return [x, v < 0.5 ? -4 : y, 0, u, v];
      }), 0, 0, z);
    }
    ridge('ridge1', -128, 13, 24, 0.035, 11);
    ridge('ridge2', -119, 8, 20, 0.045, 37);
    ridge('ridge3', -110, 4, 15, 0.06, 71);

    // ---------- props laterais (|x| >= 5) ----------
    var flames = [];
    var flameTpl = new THREE.Group();
    (function buildFlame() {
      var fb = new Bucket(true);
      var pts = [[0.02, 0], [0.16, 0.08], [0.2, 0.22], [0.13, 0.44], [0.05, 0.62], [0.002, 0.8]]
        .map(function (p) { return new THREE.Vector2(p[0], p[1]); });
      var lathe = new THREE.LatheGeometry(pts, 8);
      fb.put('flameOut', lathe, 0, 0, 0);
      fb.put('flameOut', lathe, 0.11, 0, 0.03, 0, 0, -0.16, 0.55, 0.62, 0.55);
      fb.put('flameOut', lathe, -0.11, 0, -0.02, 0, 0, 0.16, 0.5, 0.55, 0.5);
      fb.put('flameIn', lathe, 0, 0.02, 0, 0, 0, 0, 0.5, 0.58, 0.5);
      fb.flush(flameTpl);
    })();
    function bonsai(x, z, orange) {
      box(b, 'planter', 1.1, 0.5, 1.1, x, 0.25, z);
      box(b, 'stoneLt', 1.2, 0.09, 1.2, x, 0.52, z);
      b.put('grass', LUMP, x, 0.55, z, 0, 0, 0, 0.48, 0.12, 0.48);
      beam(b, 'trunk', x, 0.52, z, x + 0.2, 0.98, z + 0.04, 0.17);
      beam(b, 'trunk', x + 0.2, 0.94, z + 0.04, x - 0.06, 1.42, z, 0.13);
      beam(b, 'trunk', x - 0.06, 1.38, z, x + 0.08, 1.86, z + 0.04, 0.09);
      beam(b, 'trunk', x + 0.16, 1.02, z + 0.04, x + 0.46, 1.3, z - 0.1, 0.07);
      beam(b, 'trunk', x - 0.02, 1.32, z, x - 0.42, 1.5, z + 0.14, 0.07);
      [[0.5, 1.38, -0.12, 0.36], [0.24, 1.5, 0.22, 0.28], [-0.46, 1.58, 0.16, 0.38],
        [-0.2, 1.72, -0.2, 0.3], [0.1, 1.98, 0.04, 0.4], [0.32, 1.8, -0.06, 0.26]]
        .forEach(function (q, i) {
          b.put(orange ? 'orange' : (i % 2 ? 'leaf2' : 'leaf'), LUMP,
            x + q[0], q[1], z + q[2], 0, i * 1.1, 0, q[3], q[3] * 0.56, q[3]);
        });
    }
    function brazier(x, z) {
      cyl(b, 'stoneDk', 0.3, 0.38, 0.16, 10, x, 0.08, z);
      cyl(b, 'planter', 0.44, 0.24, 0.46, 12, x, 0.36, z);
      cyl(b, 'gold', 0.47, 0.47, 0.06, 14, x, 0.6, z);
      cyl(b, 'dark', 0.38, 0.38, 0.05, 10, x, 0.62, z);
      [[0.14, 0.08], [-0.13, 0.1], [0.02, -0.15]].forEach(function (q) {
        b.put('dark', LUMP, x + q[0], 0.65, z + q[1], 0, 0, 0, 0.11);
      });
      halo(b, 'haloBlue', x, 0.95, z - 0.05, 2);
      pool(b, 'poolBlue', x, z, 2.7, 2.7);
      var flame = new THREE.Group();
      shareMeshes(flameTpl, flame);
      flame.position.set(x, 0.64, z);
      flame.userData.phase = rr(0, 6);
      root.add(flame);
      flames.push(flame);
      animated.push(flame);
    }
    function pillar(x, z) { // lanterna de pedra
      box(b, 'stoneDk', 0.56, 0.2, 0.56, x, 0.1, z);
      cyl(b, 'stone', 0.13, 0.17, 0.95, 8, x, 0.65, z);
      box(b, 'stone', 0.5, 0.12, 0.5, x, 1.17, z);
      box(b, 'glow', 0.27, 0.32, 0.27, x, 1.38, z);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) {
        box(b, 'stoneDk', 0.07, 0.34, 0.07, x + q[0] * 0.16, 1.39, z + q[1] * 0.16);
      });
      roof(b, x, 1.56, z, 0.4, 0.4, 0.3, { key: 'stone', trim: 'stoneDk', th: 0.05, up: 0.09 });
      ball(b, 'gold', 0.07, x, 1.9, z);
      halo(b, 'haloWarm', x, 1.4, z, 1.2);
    }
    function crates(x, z, side) {
      box(b, 'crate', 0.62, 0.56, 0.62, x, 0.28, z, 0, 0.12, 0);
      box(b, 'crate', 0.46, 0.4, 0.46, x + side * 0.04, 0.76, z - 0.03, 0, -0.25, 0);
      jar(x - side * 0.1, z + 0.62, 0.24);
      jar(x + side * 0.26, z + 0.72, 0.17);
    }
    function jar(x, z, r) {
      ball(b, 'jar', r, x, r * 1.02, z, 1.1);
      cyl(b, 'jar', r * 0.52, r * 0.6, r * 0.4, 9, x, r * 2.15, z);
      cyl(b, 'cloth', r * 0.58, r * 0.62, r * 0.16, 9, x, r * 2.4, z);
    }
    bonsai(-5.6, -1.9, true);
    brazier(5.6, -1.7);
    [-5, -11.5, -18].forEach(function (c, i) {
      var side = i % 2 ? -1 : 1;
      bonsai(side * 5.6, c + 1.9, i === 1);
      brazier(-side * 5.55, c - 1.5);
      crates(-side * 5.85, c + 1.75, -side);
      brazier(side * 5.55, c - 1.5);
    });
    [-8.25, -14.75, -21.25].forEach(function (z) {
      pillar(-6, z);
      pillar(6, z);
    });
    // frente: só jarros baixos encostados na fachada
    [-1, 1].forEach(function (side) {
      jar(side * 5.98, 3.1, 0.25);
      jar(side * 6.02, 3.62, 0.18);
    });

    // ---------- cordões de lanternas ying-yang sobre a rua ----------
    var lanternStrings = [];
    var ROPE = 6.74;
    function ropeSag(x) { return -0.55 * (1 - Math.pow(x / ROPE, 2)); }
    var stringTpl = new THREE.Group();
    (function buildString() {
      var sb = new Bucket(true), pts = [], i, x, y;
      for (i = 0; i <= 14; i++) {
        x = -ROPE + i * (ROPE * 2 / 14);
        pts.push(new THREE.Vector3(x, ropeSag(x), 0));
      }
      sb.put('dark', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.024, 4), 0, 0, 0);
      for (i = 0; i < 8; i++) {
        x = -5.5 + i * 1.571;
        y = ropeSag(x);
        beam(sb, 'dark', x, y, 0, x, y - 0.18, 0, 0.03);
        lantern(sb, x, y - 0.54, 0, 0.33);
      }
      sb.flush(stringTpl);
    })();
    [-4.2, -10, -13.4, -17.2, -22.9].forEach(function (z, si) {
      var grp = new THREE.Group();
      grp.position.set(0, 6.75 - si * 0.08, z);
      shareMeshes(stringTpl, grp);
      grp.userData.phase = si * 1.3;
      root.add(grp);
      lanternStrings.push(grp);
      animated.push(grp);
      if (si > 0) { // reflexo quente no calçamento, só ao fundo
        for (var i = 0; i < 5; i++) pool(b, 'poolWarm', -4.4 + i * 2.2, z + 0.6, 1.1, 3.2);
      }
    });

    // ---------- escadaria, guardiões e portão vermelho ----------
    function guardian(x, z, side) { // macaco de pedra sentado
      box(b, 'planter', 1.15, 0.72, 1.15, x, 0.36, z);
      box(b, 'stoneLt', 1.27, 0.12, 1.27, x, 0.76, z);
      ball(b, 'statue', 0.4, x, 1.22, z - 0.05, 1.15, 0.9);
      ball(b, 'statue', 0.29, x, 1.86, z + 0.03, 1.02, 0.95);
      ball(b, 'statue', 0.17, x, 1.77, z + 0.24, 0.8, 0.9);
      box(b, 'statue', 0.4, 0.07, 0.12, x, 1.95, z + 0.24);
      [-1, 1].forEach(function (q) {
        ball(b, 'statue', 0.1, x + q * 0.29, 1.88, z);
        ball(b, 'statue', 0.2, x + q * 0.27, 0.99, z + 0.28, 0.9, 1.25);
        beam(b, 'statue', x + q * 0.34, 1.52, z, x + q * 0.4, 1.08, z + 0.32, 0.17);
      });
      cyl(b, 'gold', 0.26, 0.28, 0.07, 12, x, 2.05, z + 0.02);
      beam(b, 'gold', x + side * 0.46, 0.8, z + 0.34, x + side * 0.46, 2.55, z + 0.3, 0.07);
    }
    (function gate() {
      var i, z;
      for (i = 0; i < 9; i++) { // degraus maciços, apoiados no chão
        z = -24.5 - i * 0.95;
        box(b, 'stone', 9, (i + 1) * 0.34, 0.95, 0, (i + 1) * 0.17, z);
        box(b, 'stoneLt', 9, 0.07, 0.12, 0, (i + 1) * 0.34 - 0.025, z + 0.435);
        [-1, 1].forEach(function (side) {
          var ph = (i + 1) * 0.34 + 0.48;
          box(b, 'stoneDk', 0.46, ph, 0.95, side * 4.73, ph / 2, z);
          box(b, 'stoneLt', 0.56, 0.08, 0.95, side * 4.73, ph + 0.03, z);
        });
      }
      box(b, 'stone', 15.4, 3.7, 7.5, 0, 1.55, -36.3);
      box(b, 'stoneLt', 15.5, 0.08, 0.14, 0, 3.375, -32.53);
      [-1, 1].forEach(function (side) {
        guardian(side * 4.78, -23.3, side);
        // guarda-corpo da plataforma
        [5.2, 6.3, 7.4].forEach(function (x) {
          box(b, 'red', 0.16, 0.95, 0.16, side * x, 3.87, -32.85);
          ball(b, 'gold', 0.11, side * x, 4.4, -32.85);
        });
        box(b, 'red', 2.3, 0.1, 0.1, side * 6.3, 4.22, -32.85);
        box(b, 'red', 2.3, 0.08, 0.08, side * 6.3, 3.82, -32.85);
        // pilares principais e externos
        cyl(b, 'red', 0.42, 0.48, 6.5, 14, side * 3.6, 6.6, -35.5);
        cyl(b, 'stone', 0.66, 0.78, 0.55, 12, side * 3.6, 3.65, -35.5);
        cyl(b, 'gold', 0.5, 0.5, 0.14, 14, side * 3.6, 4.05, -35.5);
        cyl(b, 'gold', 0.46, 0.46, 0.14, 14, side * 3.6, 7.75, -35.5);
        cyl(b, 'red', 0.3, 0.34, 4.4, 12, side * 6.3, 5.55, -35.5);
        cyl(b, 'stone', 0.48, 0.58, 0.45, 10, side * 6.3, 3.6, -35.5);
        box(b, 'red', 3.6, 0.42, 0.5, side * 5.05, 7.3, -35.5);
        box(b, 'gold', 3.5, 0.07, 0.06, side * 5.05, 7.3, -35.23);
        roof(b, side * 5.2, 7.66, -35.5, 1.95, 1.45, 1.1,
          { nu: 6, nv: 3, up: 0.4, rich: true });
        beam(b, 'dark', side * 4.95, 7.12, -35.4, side * 4.95, 6.65, -35.4, 0.04);
        lantern(b, side * 4.95, 6.22, -35.4, 0.4);
        // lanternas de pedra na plataforma
        cyl(b, 'stone', 0.24, 0.34, 1.4, 8, side * 6.4, 4.1, -33.9);
        box(b, 'stone', 0.8, 0.12, 0.8, side * 6.4, 4.84, -33.9);
        box(b, 'glow', 0.5, 0.5, 0.5, side * 6.4, 5.14, -33.9);
        roof(b, side * 6.4, 5.38, -33.9, 0.62, 0.62, 0.45,
          { key: 'stone', trim: 'stoneDk', up: 0.14 });
        halo(b, 'haloWarm', side * 6.4, 5.15, -33.85, 2.2);
        bannerSpots.push([side * 2.2, 7.92, -35.1, 0.95, side > 0 ? 1 : 0]);
      });
      box(b, 'red', 9.4, 0.65, 0.8, 0, 9.55, -35.5);
      box(b, 'red', 8.4, 0.5, 0.65, 0, 8.15, -35.5);
      box(b, 'gold', 9.2, 0.08, 0.06, 0, 9.36, -35.08);
      box(b, 'gold', 8.2, 0.07, 0.06, 0, 8.33, -35.16);
      box(b, 'red', 0.5, 1.1, 0.45, 0, 8.85, -35.5);
      [-2.4, -1.6, 1.6, 2.4].forEach(function (x) {
        box(b, 'red', 0.22, 0.9, 0.3, x, 8.82, -35.5);
      });
      for (i = -4; i <= 4; i++) {
        box(b, 'gold', 0.26, 0.24, 0.9, i * 1.08, 9.78, -35.5);
      }
      roof(b, 0, 9.88, -35.5, 5.5, 2.1, 1.95,
        { nu: 12, nv: 5, up: 0.85, rich: true });
      // símbolo ying-yang com aro dourado
      b.put('yy', new THREE.CircleGeometry(1.02, 36), 0, 8.85, -35.0);
      b.put('gold', new THREE.TorusGeometry(1.04, 0.075, 6, 36), 0, 8.85, -35.0);
    })();

    // ---------- banners de tecido ----------
    var bannerMats = [
      new THREE.MeshBasicMaterial({
        map: bannerTex('魯納陰陽'), side: THREE.DoubleSide, vertexColors: true, alphaTest: 0.5
      }),
      new THREE.MeshBasicMaterial({
        map: bannerTex('哈林都猿王首都', 'HARUM', 'CAPITAL'),
        side: THREE.DoubleSide, vertexColors: true, alphaTest: 0.5
      })
    ];
    var bannerGeo = (function () {
      function fold(u, v) { return Math.sin(u * PI * 3 + (1 - v) * 2.2) * (1 - v); }
      var g = gridGeo(8, 10, function (u, v) { // origem na haste
        return [(u - 0.5) * 1.02, -(1 - v) * 2.9, fold(u, v) * 0.055, u, v];
      });
      var uv = g.attributes.uv, col = [], i, k;
      for (i = 0; i < uv.count; i++) {
        k = 0.88 + fold(uv.getX(i), uv.getY(i)) * 0.14;
        col.push(k, k, k);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return g;
    })();
    bannerSpots.forEach(function (s) {
      var ban = new THREE.Mesh(bannerGeo, bannerMats[s[4] % 2]);
      ban.position.set(s[0], s[1], s[2]);
      ban.scale.setScalar(s[3]);
      ban.frustumCulled = false;
      ban.userData.phase = rr(0, 6);
      root.add(ban);
      banners.push(ban);
      animated.push(ban);
    });

    // ---------- ilhas flutuantes com pagodes e cachoeiras ----------
    function rockCone(r, h, seg, rows, amount) {
      var g = new THREE.ConeGeometry(r, h, seg, rows);
      g.rotateX(PI);
      jitter(g, amount);
      var f = g.toNonIndexed(); // facetas de rocha
      f.computeVertexNormals();
      return f;
    }
    function island(x, y, z, s, temple) {
      var grp = new THREE.Group();
      grp.position.set(x, y, z);
      var ib = new Bucket(true);
      ib.put('rock', rockCone(s, s * 1.15, 11, 4, s * 0.2), 0, -s * 0.55, 0);
      [[-0.42, 0.12, 0.42], [0.4, 0.2, 0.38], [0.08, -0.35, 0.46]].forEach(function (q) {
        ib.put('rock', rockCone(s * q[2], s * 0.85, 7, 2, s * 0.1), q[0] * s, -s * 0.44, q[1] * s);
      });
      ib.put('grass', new THREE.CylinderGeometry(s, s * 1.03, s * 0.1, 14), 0, s * 0.05, 0);
      if (temple) {
        var ring = new THREE.TorusGeometry(s * 1.01, 0.09, 6, 48);
        ring.rotateX(PI / 2);
        ib.put('gold', ring, 0, s * 0.07, 0);
        box(ib, 'stone', s * 1.15, s * 0.12, s * 0.75, 0, s * 0.13, s * 0.18);
        tower(ib, 0, s * 0.18, -s * 0.1, 5, s * 0.5, { gold: true });
        [[-0.6, 0.02], [0.6, 0.02], [-0.42, -0.52], [0.42, -0.52]].forEach(function (q) {
          tower(ib, q[0] * s, s * 0.09, q[1] * s, 3, s * 0.2);
        });
        [-0.36, 0.36].forEach(function (q) {
          cyl(ib, 'gold', s * 0.014, s * 0.02, s * 0.14, 8, q * s, s * 0.25, s * 0.5);
          ball(ib, 'glow', s * 0.026, q * s, s * 0.34, s * 0.5);
        });
      } else {
        var n = 1 + ((rnd() * 2) | 0), i, dir = rnd() < 0.5 ? -1 : 1;
        for (i = 0; i < n; i++) {
          tower(ib, dir * (i ? -0.42 : 0.2) * s, s * 0.09, rr(-0.28, 0.05) * s,
            (i ? 2 : 3) + ((rnd() * 1.6) | 0), s * (i ? 0.28 : rr(0.36, 0.42)));
        }
      }
      for (var ti = 0; ti < 9; ti++) { // arvoredo na borda
        var a = ti / 9 * PI * 2 + rr(-0.2, 0.2), d = s * rr(0.72, 0.84);
        var tx = Math.cos(a) * d, tz = Math.sin(a) * d, tr = s * rr(0.075, 0.12);
        cyl(ib, 'trunk', tr * 0.16, tr * 0.24, tr * 1.6, 5, tx, s * 0.1 + tr * 0.6, tz);
        ib.put(rnd() < 0.62 ? 'leaf' : 'orange', LUMP,
          tx, s * 0.1 + tr * 1.6, tz, 0, a, 0, tr, tr * 0.8, tr);
      }
      // cachoeiras que correm no topo e dobram na borda
      [-0.55, 0.08, 0.6].forEach(function (off) {
        var z0 = Math.sqrt(0.94 - off * off) * s, w = s * 0.14;
        ib.put('fall', gridGeo(2, 7, function (u, v) {
          var t = 1 - v, px = off * s + (u - 0.5) * w * (1 + t * 0.35), f;
          if (t < 0.15) return [px, s * 0.112, z0 - s * 0.12 + t / 0.15 * s * 0.17, u, v];
          f = (t - 0.15) / 0.85;
          return [px, s * 0.112 - s * 1.12 * f, z0 + s * 0.05 + s * 0.05 * Math.sqrt(f), u, v];
        }), 0, 0, 0);
        ib.put('mist', QUAD, off * s, -s * 0.98, z0 + s * 0.14, 0, 0, 0, s * 0.62, s * 0.36, 1);
      });
      ib.flush(grp);
      grp.userData.baseY = y;
      grp.userData.phase = rr(0, 6);
      root.add(grp);
      bobbing.push(grp);
      animated.push(grp);
      return grp;
    }
    island(0, 13.5, -58, 10, true); // templo dourado ao fundo
    island(-16, 10.5, -42, 6);
    island(16, 10, -44, 6.5);
    island(-26, 17, -56, 8);
    island(26, 16, -54, 8);
    island(-10, 21, -74, 7);
    island(12, 23, -78, 8);
    island(0, 29, -94, 10);
    island(-9.4, 11.2, -32, 3.2);
    island(10.4, 12.2, -34, 3.5);
    island(-34, 11, -72, 9);
    island(35, 12, -74, 9);

    // ---------- círculos de runas girando no céu ----------
    var runeRings = [];
    function runeMat(tex, opacity) {
      return new THREE.MeshBasicMaterial({
        map: tex, color: 0x74daff, transparent: true, opacity: opacity,
        depthWrite: false, side: THREE.DoubleSide, fog: false
      });
    }
    var runeOuterMat = runeMat(runeOuterTex, 0.85);
    var runeInnerMat = runeMat(runeInnerTex, 0.8);
    var runeGlowMat = new THREE.SpriteMaterial({
      map: dotTex, color: 0x5fb4ee, transparent: true, opacity: 0.26,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    function runeRing(x, y, z, r, dir) {
      var outer = new THREE.Group();
      outer.position.set(x, y, z);
      outer.rotation.x = -0.85;
      var glow = new THREE.Sprite(runeGlowMat);
      glow.scale.set(r * 3, r * 3, 1);
      glow.position.z = -0.6;
      glow.renderOrder = -13;
      outer.add(glow);
      [[runeOuterMat, 2.05, dir], [runeInnerMat, 1.3, -dir * 1.6]].forEach(function (q, i) {
        var spin = new THREE.Mesh(QUAD, q[0]);
        spin.scale.set(r * q[1], r * q[1], 1);
        spin.position.z = i * 0.12;
        spin.renderOrder = -12;
        spin.frustumCulled = false;
        spin.userData.dir = q[2];
        outer.add(spin);
        runeRings.push(spin);
        animated.push(spin);
      });
      root.add(outer);
    }
    runeRing(-18, 21, -64, 7.5, 1);
    runeRing(18, 20, -62, 7, -1);
    runeRing(0, 30, -88, 9, 1);

    // ---------- céu: cirros, brilho do sol, nuvens e névoa ----------
    var cirrus = new THREE.Mesh(
      new THREE.PlaneGeometry(330, 74),
      new THREE.MeshBasicMaterial({
        map: cirrusTex, transparent: true, opacity: 0.7, depthWrite: false, fog: false
      }));
    cirrus.position.set(0, 47, -132);
    cirrus.renderOrder = -30;
    cirrus.frustumCulled = false;
    root.add(cirrus);

    var sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: dotTex, color: 0xffcf86, transparent: true, opacity: 0.44,
      depthWrite: false, fog: false
    }));
    sunGlow.position.set(0, 17, -102);
    sunGlow.scale.set(74, 40, 1);
    sunGlow.renderOrder = -28;
    root.add(sunGlow);

    var cloudGroup = new THREE.Group();
    root.add(cloudGroup);
    animated.push(cloudGroup);
    var cloudLayers = [];
    function cloudLayer(n, xr, yr, zr, sr, ratio, tints, opacity, order) {
      var list = [], i;
      for (i = 0; i < n; i++) {
        list.push([rr(-xr, xr), rr(yr[0], yr[1]), rr(zr[0], zr[1]), rr(sr[0], sr[1])]);
      }
      list.sort(function (p, q) { return p[2] - q[2]; }); // do fundo para a frente
      var im = new THREE.InstancedMesh(QUAD, new THREE.MeshBasicMaterial({
        map: cloudTex, transparent: true, opacity: opacity,
        depthWrite: false, side: THREE.DoubleSide, fog: false
      }), n);
      var D = new THREE.Object3D(), col = new THREE.Color();
      list.forEach(function (c, k) {
        D.position.set(c[0], c[1], c[2]);
        D.scale.set(c[3] * (rnd() < 0.5 ? -1 : 1), c[3] * ratio, 1);
        D.updateMatrix();
        im.setMatrixAt(k, D.matrix);
        im.setColorAt(k, col.set(tints[(rnd() * tints.length) | 0]));
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.frustumCulled = false;
      im.renderOrder = order;
      cloudGroup.add(im);
      cloudLayers.push(im);
      animated.push(im);
    }
    cloudLayer(26, 95, [7, 40], [-108, -82], [24, 46], 0.42,
      [0xffdcaa, 0xe9ddde, 0xc9d3ee], 0.62, -26);
    cloudLayer(20, 62, [6, 30], [-80, -48], [15, 30], 0.42,
      [0xf0f1f8, 0xffe2b8, 0xc6d1ee], 0.48, -22);
    cloudLayer(9, 26, [1.2, 4.6], [-52, -34], [13, 22], 0.36,
      [0xf0dcbc, 0xd3dbee], 0.26, -18);

    // ---------- vaga-lumes ----------
    var FF_N = 220;
    var ffBase = new Float32Array(FF_N * 3);
    var ffPos = new Float32Array(FF_N * 3);
    var fi;
    for (fi = 0; fi < FF_N; fi++) {
      var fx2, fz2;
      if (rnd() < 0.55) { // laterais da rua
        fx2 = (rnd() < 0.5 ? -1 : 1) * rr(4.1, 6.1);
        fz2 = rr(2, -23);
      } else { // fundo da rua, atrás do corredor
        fx2 = rr(-6, 6);
        fz2 = rr(-23, -7);
      }
      ffBase[fi * 3] = fx2;
      ffBase[fi * 3 + 1] = rr(0.5, 4.6);
      ffBase[fi * 3 + 2] = fz2;
    }
    ffPos.set(ffBase);
    var ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    var fireflies = new THREE.Points(ffGeo, new THREE.PointsMaterial({
      color: 0xffd877, size: 0.13, map: dotTex, transparent: true,
      opacity: 0.85, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false
    }));
    fireflies.frustumCulled = false;
    fireflies.renderOrder = -4;
    root.add(fireflies);
    animated.push(fireflies);

    // luzes próprias do cenário (lanternas e círculos)
    var warmL = new THREE.PointLight(0xffb060, 15, 24, 1.8);
    warmL.position.set(-5, 4.2, -6);
    root.add(warmL);
    var warmR = new THREE.PointLight(0xffb060, 15, 24, 1.8);
    warmR.position.set(5, 4.2, -13);
    root.add(warmR);
    var ringLight = new THREE.PointLight(0x9fd0ff, 38, 60, 1.8);
    ringLight.position.set(0, 18, -46);
    root.add(ringLight);

    rootBucket.flush(root);
    farBucket.flush(root);

    // performance: congela a matriz de tudo que nunca se move;
    // animados (ilhas, círculos, lanternas, banners, chamas,
    // nuvens, vaga-lumes) seguem livres, como nos outros.
    var animatedSet = new Set(animated);
    root.traverse(function (o) {
      if (animatedSet.has(o)) return;
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    });

    var lastT = 0;
    root.userData.update = function (t) {
      var dt = lastT ? Math.min(0.05, Math.max(0.001, t - lastT)) : 0.033;
      lastT = t;
      bobbing.forEach(function (g) {
        g.position.y = g.userData.baseY + Math.sin(t * 0.5 + g.userData.phase) * 0.28;
      });
      runeRings.forEach(function (spin) {
        spin.rotation.z += dt * 0.12 * spin.userData.dir;
      });
      runeOuterMat.opacity = 0.8 + Math.sin(t * 1.1) * 0.08;
      waterfallTex.offset.y = (t * 0.85) % 1; // água descendo
      lanternStrings.forEach(function (grp) {
        grp.rotation.x = Math.sin(t * 0.9 + grp.userData.phase) * 0.045;
      });
      banners.forEach(function (ban) {
        var p = ban.userData.phase;
        ban.rotation.y = Math.sin(t * 1.1 + p) * 0.13;
        ban.rotation.x = Math.sin(t * 0.8 + p * 1.7) * 0.035;
      });
      flames.forEach(function (flame) {
        var p = flame.userData.phase;
        var k = 1 + Math.sin(t * 9 + p) * 0.16 + Math.sin(t * 23 + p * 2) * 0.08;
        flame.scale.set(1 + Math.sin(t * 13 + p) * 0.06, k, 1);
        flame.rotation.z = Math.sin(t * 5 + p) * 0.05;
      });
      MATS.flame.opacity = 0.76 + Math.sin(t * 7) * 0.08;
      cloudGroup.position.x = Math.sin(t * 0.04) * 1.6;
      cloudLayers.forEach(function (layer, n) { // paralaxe entre camadas
        layer.position.x = Math.sin(t * 0.03 + n * 1.9) * (1.2 + n * 0.9);
      });
      cirrusTex.offset.x = (t * 0.0012) % 1;
      sunGlow.material.opacity = 0.42 + Math.sin(t * 0.8) * 0.04;
      var arr = ffGeo.attributes.position.array;
      var i;
      for (i = 0; i < FF_N; i++) {
        arr[i * 3] = ffBase[i * 3] + Math.cos(t * 0.7 + i) * 0.35;
        arr[i * 3 + 1] = ffBase[i * 3 + 1] + Math.sin(t * 0.9 + i * 1.7) * 0.3;
        arr[i * 3 + 2] = ffBase[i * 3 + 2] + Math.sin(t * 0.5 + i * 0.6) * 0.3;
      }
      ffGeo.attributes.position.needsUpdate = true;
    };

    return root;
  }

  function harumDistrictSkyTexture(THREE) {
    var W = 256, H = 512;
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, HARUM_DISTRICT_STAGE.background.top);
    gr.addColorStop(0.36, HARUM_DISTRICT_STAGE.background.middle);
    gr.addColorStop(0.46, '#d9c3bd');
    gr.addColorStop(0.53, HARUM_DISTRICT_STAGE.background.bottom);
    gr.addColorStop(0.7, '#b9b2cc');
    gr.addColorStop(1, '#7f88ae');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    // brilho quente no centro do horizonte
    g.save();
    g.translate(W / 2, H * 0.5);
    g.scale(1, 0.75);
    var glow = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.48);
    glow.addColorStop(0, 'rgba(255,206,132,.42)');
    glow.addColorStop(1, 'rgba(255,206,132,0)');
    g.fillStyle = glow;
    g.fillRect(-W / 2, -W / 2, W, W);
    g.restore();
    // ruído mínimo contra faixas no degradê
    try {
      var img = g.getImageData(0, 0, W, H), d = img.data, i, n;
      for (i = 0; i < d.length; i += 4) {
        n = (Math.random() - 0.5) * 3;
        d[i] += n; d[i + 1] += n; d[i + 2] += n;
      }
      g.putImageData(img, 0, 0);
    } catch (e) { /* sem leitura de pixels: degradê puro */ }
    return markSRGB(THREE, new THREE.CanvasTexture(c));
  }

  global.HARUM_DISTRICT_STAGE = HARUM_DISTRICT_STAGE;
  global.createHarumDistrictStage = createHarumDistrictStage;
  global.harumDistrictSkyTexture = harumDistrictSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      HARUM_DISTRICT_STAGE: HARUM_DISTRICT_STAGE,
      createHarumDistrictStage: createHarumDistrictStage,
      harumDistrictSkyTexture: harumDistrictSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);