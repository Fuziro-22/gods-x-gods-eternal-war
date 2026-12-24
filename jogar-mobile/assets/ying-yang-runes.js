/*
 * Gods X Gods: Eternal War — cenário Ying Yang Runes (versão 4)
 * Mesma estrutura/nomes: YING_YANG_RUNES_STAGE, createYingYangRunesStage,
 * yingYangRunesSkyTexture, id 'ying-yang-runes', música própria em loop.
 * Piso plano em y = 0; corredor |x| < 5,2 e z > -3,4 totalmente limpo.
 * Nenhuma pessoa no cenário.
 * Versão 4: composição refeita para a câmera lateral de luta.
 *  - círculo de runas se encaixa sozinho abaixo do HUD (lê a câmera do jogo);
 *  - templos, ilhas, estandartes e montanhas baixados para dentro do quadro;
 *  - lago visível ao fundo, com torii na água e picos saindo dela;
 *  - cerejeiras com galhos e cachos de flores de 5 pétalas (alphaTest, opacas);
 *  - piso em faixas de cor, ying-yang maior, frente escura e fundo com reflexo;
 *  - materiais sem luz ignoram o tone mapping: a cor não lava no celular.
 * Transparências: renderOrder negativo e depthWrite desligado (ver RO).
 * Desempenho: opacos mesclados com cor por vértice, dispersão instanciada,
 * ilhas móveis em 2 grupos, 1 luz pontual em vez de 3, piso sem bump.
 */
(function (global) {
  'use strict';

  var YING_YANG_RUNES_STAGE = {
    id: 'ying-yang-runes',
    name: 'Ying Yang Runes',
    music: 'assets/ying-yang-runes-musica.mp3', // beneath_the_vermillion_banner (Pedro), loop só aqui
    groundY: 0,
    background: { top: '#0f3f9c', middle: '#2f86de', bottom: '#8cc6ec' },
    fog: { color: 0x79addb, near: 46, far: 270 },
    fogIntro: { near: 55, far: 340 },
    lights: {
      hemiSky: 0x9cc8ff, hemiGround: 0x3a4636, hemiIntensity: 0.62,
      sunColor: 0xffe2b0, sunIntensity: 2.2, sunPosition: [12, 13, 8],
      rimColor: 0x5cbcff, rimIntensity: 0.85
    },
    exposure: 0.95,
    cineDuration: 7.6,
    cineShots: [
      [[-8.2, 5.0, 16.5], [0.8, 3.0, -17]],
      [[7.6, 4.0, 14.0], [-0.4, 2.6, -15]],
      [[-2.4, 2.4, 9.5], [0, 1.25, -3]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  // Ordem das transparências: tudo negativo, antes dos efeitos dos lutadores.
  var RO = {
    water: -40, glint: -39, cirrus: -38, cloudFar: -37, cloudNear: -36,
    ringGlow: -34, ringHalo: -33, swirl: -32, ringParticles: -31,
    waterfall: -28, mist: -27, mistLayer: -26, floorGlow: -25, shadow: -24,
    motes: -22, petals: -21, petalsFront: -20
  };

  function createYingYangRunesStage(THREE) {
    var root = new THREE.Group();
    root.name = 'Ying Yang Runes';
    root.userData.stage = YING_YANG_RUNES_STAGE;

    var sd = 11;
    function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    function rr(a, b) { return a + (b - a) * rnd(); }
    function hs(x, z) { var s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
    var PI = Math.PI, TAU = PI * 2;
    function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
    function smooth(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }

    var WATER_Y = -7.25, RING_Z = -46;
    // leitura da câmera do jogo (preenchida pelo piso ao ser desenhado)
    var view = { ok: false, x: 0, y: 1.45, z: 5.4, top: 0.235 };

    // ---------- runas: alfabeto fixo (legível e igual em mapa/emissivo) ----------
    var RUNES = [
      [[[0,-1],[0,1]],[[0,.25],[.6,.75]],[[0,-.2],[.6,.3]]], [[[-.45,-1],[-.45,1],[.45,.45],[.45,-1]]],
      [[[0,-1],[0,1]],[[0,.5],[.5,0],[0,-.5]]], [[[0,-1],[0,1]],[[0,1],[.6,.45]],[[0,.4],[.6,-.15]]],
      [[[0,-1],[0,1],[.5,.5],[0,0],[.5,-1]]], [[[.45,1],[-.35,0],[.45,-1]]],
      [[[-.6,1],[.6,-1]],[[.6,1],[-.6,-1]]], [[[0,-1],[0,1],[.5,.5],[0,0]]],
      [[[-.5,1],[-.5,-1]],[[.5,1],[.5,-1]],[[-.5,.3],[.5,-.3]]], [[[0,-1],[0,1]],[[-.45,.45],[.45,-.2]]],
      [[[0,-1],[0,1]],[[-.3,1],[.3,1]],[[-.3,-1],[.3,-1]]], [[[0,1],[-.5,.45],[0,-.1]],[[.05,.15],[.55,-.4],[.05,-1]]],
      [[[0,-1],[0,1]],[[0,1],[.45,.6]],[[0,-1],[-.45,-.6]]], [[[-.4,1],[-.4,-1]],[[-.4,1],[.15,.55],[.5,.9]],[[-.4,-1],[.15,-.55],[.5,-.9]]],
      [[[0,-1],[0,1]],[[0,.2],[-.6,1]],[[0,.2],[.6,1]]], [[[.45,1],[-.4,.3],[.4,-.3],[-.45,-1]]],
      [[[0,-1],[0,1]],[[-.55,.4],[0,1],[.55,.4]]], [[[-.35,-1],[-.35,1],[.4,.5],[-.35,0],[.4,-.5],[-.35,-1]]],
      [[[-.5,-1],[-.5,1],[0,.35],[.5,1],[.5,-1]]], [[[-.5,-1],[-.5,1],[.5,.1]],[[.5,-1],[.5,1],[-.5,.1]]],
      [[[0,-1],[0,1],[.55,.45]]], [[[0,1],[.5,0],[0,-1],[-.5,0],[0,1]]],
      [[[-.5,1],[-.5,-1],[.5,1],[.5,-1],[-.5,1]]], [[[-.55,-1],[.45,.2],[0,.85],[-.45,.2],[.55,-1]]]
    ];
    function drawGlyph(g, x, y, s, k) {
      var r = RUNES[((k % RUNES.length) + RUNES.length) % RUNES.length], i, j, p;
      g.beginPath();
      for (i = 0; i < r.length; i++) for (j = 0; j < r[i].length; j++) {
        p = r[i][j];
        if (j) g.lineTo(x + p[0] * s * 0.8, y - p[1] * s); else g.moveTo(x + p[0] * s * 0.8, y - p[1] * s);
      }
      g.stroke();
    }

    // ---------- texturas ----------
    function canvasTex(w, h, draw, o) {
      o = o || {};
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      var t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
      if (!o.linear) {
        if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
        else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
      }
      t.anisotropy = o.aniso || 4;
      return t;
    }
    function radial(stops) {
      return canvasTex(64, 64, function (g) {
        var gr = g.createRadialGradient(32, 32, 0, 32, 32, 31);
        stops.forEach(function (s) { gr.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')'); });
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      }, { clamp: true });
    }
    var dotTex = radial([[0, 1], [1, 0]]);
    var softTex = radial([[0, 1], [0.5, 0.55], [1, 0]]);
    // pétala solta com a ponta recortada
    var petalTex = canvasTex(64, 64, function (g) {
      g.translate(32, 34); g.rotate(0.6);
      var gr = g.createLinearGradient(0, 24, 0, -24);
      gr.addColorStop(0, '#e0628f'); gr.addColorStop(0.45, '#f9a3c4'); gr.addColorStop(1, '#ffdfea');
      g.fillStyle = gr; g.beginPath();
      g.moveTo(0, 24);
      g.bezierCurveTo(-20, 10, -19, -16, -6, -23);
      g.lineTo(0, -15); g.lineTo(6, -23);
      g.bezierCurveTo(19, -16, 20, 10, 0, 24);
      g.closePath(); g.fill();
    }, { clamp: true });
    // cacho de flores de cerejeira: flores de 5 pétalas, silhueta irregular
    var blossomTex = canvasTex(256, 256, function (g) {
      var i, k, a, d, x, y, s, tone, T = [['#c9507f', '#e37aa2'], ['#ea7ea8', '#f7a9c6'], ['#f59fc0', '#ffc9dc'], ['#fbbdd3', '#ffe6ef']];
      g.fillStyle = 'rgba(240,140,180,0.012)'; g.fillRect(0, 0, 256, 256);
      for (i = 0; i < 74; i++) {
        a = i * 2.39996; d = Math.sqrt((74 - i) / 74) * 100 * rr(0.82, 1.06);
        x = 128 + Math.cos(a) * d; y = 128 + Math.sin(a) * d * 0.94;
        s = rr(13, 20); tone = T[clamp(Math.floor(i / 74 * 3.2 + rr(0, 1)), 0, 3)];
        g.save(); g.translate(x, y); g.rotate(rr(0, TAU)); g.scale(1, rr(0.72, 1));
        for (k = 0; k < 5; k++) {
          g.save(); g.rotate(k / 5 * TAU);
          g.fillStyle = tone[0]; g.beginPath(); g.ellipse(0, -s * 0.56, s * 0.4, s * 0.52, 0, 0, TAU); g.fill();
          g.fillStyle = tone[1]; g.beginPath(); g.ellipse(0, -s * 0.66, s * 0.29, s * 0.36, 0, 0, TAU); g.fill();
          g.restore();
        }
        g.fillStyle = '#b8325f'; g.beginPath(); g.arc(0, 0, s * 0.2, 0, TAU); g.fill();
        g.fillStyle = '#ffd97a'; g.beginPath(); g.arc(0, 0, s * 0.1, 0, TAU); g.fill();
        g.restore();
      }
    }, { clamp: true });
    // brilho do círculo com raios bem suaves
    var rayTex = canvasTex(256, 256, function (g) {
      var gr = g.createRadialGradient(128, 128, 0, 128, 128, 126), i, a, w;
      gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(0.45, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      gr = g.createRadialGradient(128, 128, 40, 128, 128, 126);
      gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      for (i = 0; i < 24; i++) {
        a = i / 24 * TAU + rr(-0.05, 0.05); w = rr(0.025, 0.07);
        g.beginPath(); g.moveTo(128, 128);
        g.lineTo(128 + Math.cos(a - w) * 126, 128 + Math.sin(a - w) * 126);
        g.lineTo(128 + Math.cos(a + w) * 126, 128 + Math.sin(a + w) * 126);
        g.closePath(); g.fill();
      }
    }, { clamp: true });
    // telha: uma nervura por repetição, com linha de sobreposição
    var roofTex = canvasTex(64, 64, function (g) {
      var gr = g.createLinearGradient(0, 0, 64, 0);
      gr.addColorStop(0, '#0d2560'); gr.addColorStop(0.2, '#1f4fb0'); gr.addColorStop(0.44, '#4f8ee6');
      gr.addColorStop(0.62, '#2a60c4'); gr.addColorStop(1, '#0d2560');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      g.fillStyle = 'rgba(5,12,40,.65)'; g.fillRect(0, 55, 64, 9);
      g.fillStyle = 'rgba(165,205,255,.38)'; g.fillRect(10, 49, 44, 5);
    }, { aniso: 8 });
    // cachoeira: bordas azuis, núcleo claro e fios
    var waterfallTex = canvasTex(128, 256, function (g) {
      var i, gr;
      g.fillStyle = 'rgba(70,150,208,0.72)'; g.fillRect(0, 0, 128, 256);
      gr = g.createLinearGradient(0, 0, 128, 0);
      gr.addColorStop(0.18, 'rgba(190,228,248,0)'); gr.addColorStop(0.5, 'rgba(205,236,251,.75)'); gr.addColorStop(0.82, 'rgba(190,228,248,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
      for (i = 0; i < 26; i++) { g.fillStyle = 'rgba(28,96,160,' + rr(0.16, 0.38).toFixed(2) + ')'; g.fillRect(rr(0, 128), 0, rr(2, 6), 256); }
      for (i = 0; i < 56; i++) {
        gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, 'rgba(255,255,255,.06)');
        gr.addColorStop(rr(0.3, 0.7), 'rgba(246,252,255,' + rr(0.35, 0.9).toFixed(2) + ')');
        gr.addColorStop(1, 'rgba(255,255,255,.06)');
        g.fillStyle = gr; g.fillRect(rr(10, 116), 0, rr(1, 4), 256);
      }
      gr = g.createLinearGradient(0, 0, 128, 0);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.13, 'rgba(0,0,0,0)');
      gr.addColorStop(0.87, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
      g.globalCompositeOperation = 'source-over';
    });
    waterfallTex.repeat.set(1, 2);
    var waterTex = canvasTex(256, 256, function (g) {
      var i;
      g.fillStyle = '#8cc2de'; g.fillRect(0, 0, 256, 256);
      for (i = 0; i < 150; i++) { g.fillStyle = 'rgba(12,70,124,' + rr(0.12, 0.34).toFixed(2) + ')'; g.fillRect(rr(0, 256), rr(0, 256), rr(16, 60), rr(1, 4)); }
      for (i = 0; i < 90; i++) { g.fillStyle = 'rgba(235,248,255,' + rr(0.25, 0.65).toFixed(2) + ')'; g.fillRect(rr(0, 256), rr(0, 256), rr(5, 26), rr(1, 2)); }
    });
    waterTex.repeat.set(9, 5);
    var glintTex = canvasTex(128, 128, function (g) {
      g.fillStyle = '#000000'; g.fillRect(0, 0, 128, 128);
      for (var i = 0; i < 46; i++) { g.fillStyle = 'rgba(255,232,180,' + rr(0.3, 1).toFixed(2) + ')'; g.fillRect(rr(0, 118), rr(0, 125), rr(3, 12), 2); }
    });
    glintTex.repeat.set(8, 4);
    // nuvens altas, finas e esticadas
    var cirrusTex = canvasTex(256, 128, function (g) {
      for (var i = 0; i < 46; i++) {
        var x = rr(62, 194), y = rr(34, 94), rx = rr(22, 58), gr;
        g.save(); g.translate(x, y); g.rotate(rr(-0.16, 0.04)); g.scale(1, rr(0.05, 0.14));
        gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
        gr.addColorStop(0, 'rgba(255,255,255,' + rr(0.14, 0.4).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill();
        g.restore();
      }
    }, { clamp: true });
    // atlas 2x2 de cúmulos: luz quente vindo da direita, corpo azulado, base escura
    var cloudAtlas = canvasTex(512, 512, function (g) {
      var c, i, x, r, e, gr, puffs;
      for (c = 0; c < 4; c++) {
        g.save(); g.translate((c % 2) * 256, Math.floor(c / 2) * 256);
        g.beginPath(); g.rect(0, 0, 256, 256); g.clip();
        puffs = [];
        for (i = 0; i < 26 + c * 3; i++) {
          x = rr(54, 202); e = Math.sin((x - 28) / 200 * PI); r = rr(17, 38) * (0.55 + e * 0.6);
          puffs.push([x, 172 - e * rr(16, 84) + rr(-6, 6), r]);
        }
        puffs.sort(function (a, b) { return a[1] - b[1]; });
        puffs.forEach(function (q) {
          gr = g.createRadialGradient(q[0] + q[2] * 0.36, q[1] - q[2] * 0.44, q[2] * 0.06, q[0], q[1], q[2]);
          gr.addColorStop(0, 'rgba(255,250,238,1)'); gr.addColorStop(0.34, 'rgba(246,244,244,1)');
          gr.addColorStop(0.64, 'rgba(196,214,238,0.97)'); gr.addColorStop(0.87, 'rgba(142,176,220,0.72)'); gr.addColorStop(1, 'rgba(142,176,220,0)');
          g.fillStyle = gr; g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fill();
        });
        g.globalCompositeOperation = 'destination-in';
        gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.7, 'rgba(0,0,0,1)'); gr.addColorStop(0.86, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
        g.globalCompositeOperation = 'source-atop';
        gr = g.createLinearGradient(0, 80, 0, 215);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(130,166,216,0.34)'); gr.addColorStop(1, 'rgba(76,116,180,0.86)');
        g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
        g.restore();
      }
    }, { clamp: true });

    // Piso da arena: quatro faixas de pedra com cor própria, juntas chanfradas,
    // fissuras, musgo na borda, anel de runas, trigramas e ying-yang gravados.
    // Topo do desenho = fundo da arena (z negativo); base = lado da câmera.
    var SLAB_R = [214, 312, 372, 452, 512], SLAB_N = [16, 20, 32, 30], YY_R = 196, CRACKS = [];
    var BAND = [[132, 122, 102], [78, 94, 114], [38, 48, 72], [108, 110, 98]];
    (function () {
      for (var i = 0; i < 16; i++) {
        var a = rr(0, TAU), d = rr(225, 480), pts = [];
        for (var j = 0; j < 6; j++) { pts.push([512 + Math.cos(a) * d, 512 + Math.sin(a) * d]); a += rr(-0.035, 0.035); d += rr(-9, 9) + 6; }
        CRACKS.push(pts);
      }
    })();
    function arenaLines(g) {
      var c = 512, i, j, a, s, sp;
      for (i = 0; i < 4; i++) { g.beginPath(); g.arc(c, c, SLAB_R[i], 0, TAU); g.stroke(); }
      for (j = 0; j < 4; j++) for (i = 0; i < SLAB_N[j]; i++) {
        a = i / SLAB_N[j] * TAU + (j === 0 ? PI / 16 : j * 0.37);
        sp = j === 2 ? [[372, 381], [443, 452]] : [[SLAB_R[j], SLAB_R[j + 1] - (j === 3 ? 6 : 0)]];
        for (s = 0; s < sp.length; s++) {
          g.beginPath();
          g.moveTo(c + Math.cos(a) * sp[s][0], c + Math.sin(a) * sp[s][0]);
          g.lineTo(c + Math.cos(a) * sp[s][1], c + Math.sin(a) * sp[s][1]);
          g.stroke();
        }
      }
      g.lineWidth = Math.max(1, g.lineWidth * 0.42);
      CRACKS.forEach(function (pts) {
        g.beginPath();
        pts.forEach(function (p, n) { if (n) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
        g.stroke();
      });
    }
    function yyPath(g, cx, cy, R) {
      g.beginPath();
      g.arc(cx, cy, R, PI / 2, PI * 1.5, false);
      g.arc(cx, cy - R / 2, R / 2, PI * 1.5, PI / 2, false);
      g.arc(cx, cy + R / 2, R / 2, PI * 1.5, PI / 2, true);
      g.closePath();
    }
    var arenaTex = canvasTex(1536, 1536, function (g) {
      var c = 512, i, j, a, d, v, w, bx, by, br, gr, B;
      function rgb(k, dv, dw) { return 'rgb(' + Math.round(B[0] * k + dv + dw) + ',' + Math.round(B[1] * k + dv) + ',' + Math.round(B[2] * k + dv - dw) + ')'; }
      g.scale(1.5, 1.5);
      g.fillStyle = '#4c524e'; g.fillRect(0, 0, 1024, 1024);
      for (j = 0; j < 4; j++) for (i = 0; i < SLAB_N[j]; i++) {
        var o = j === 0 ? PI / 16 : j * 0.37, a0 = i / SLAB_N[j] * TAU + o, a1 = (i + 1) / SLAB_N[j] * TAU + o;
        B = BAND[j]; v = rr(-13, 13) * (j === 2 ? 0.5 : 1); w = rr(-5, 7);
        gr = g.createRadialGradient(c, c, SLAB_R[j], c, c, SLAB_R[j + 1]);
        gr.addColorStop(0, rgb(0.86, v, w)); gr.addColorStop(0.35, rgb(1.08, v, w)); gr.addColorStop(1, rgb(0.82, v, w));
        g.fillStyle = gr;
        g.beginPath(); g.arc(c, c, SLAB_R[j + 1], a0, a1); g.arc(c, c, SLAB_R[j], a1, a0, true); g.closePath(); g.fill();
      }
      for (i = 0; i < 3000; i++) { g.fillStyle = rnd() < 0.55 ? 'rgba(14,20,30,.13)' : 'rgba(236,230,208,.085)'; g.fillRect(rr(0, 1024), rr(0, 1024), rr(1, 4), rr(1, 3)); }
      for (i = 0; i < 70; i++) {
        bx = rr(0, 1024); by = rr(0, 1024); br = rr(18, 64);
        gr = g.createRadialGradient(bx, by, 0, bx, by, br);
        gr.addColorStop(0, rnd() < 0.65 ? 'rgba(24,30,38,.24)' : 'rgba(226,208,168,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(bx - br, by - br, br * 2, br * 2);
      }
      for (i = 0; i < 34; i++) {   // riscos finos de batalhas antigas
        bx = rr(180, 844); by = rr(180, 844); a = rr(0, TAU); br = rr(14, 52);
        g.strokeStyle = 'rgba(20,26,34,' + rr(0.14, 0.34).toFixed(2) + ')'; g.lineWidth = rr(1, 2);
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * br, by + Math.sin(a) * br); g.stroke();
      }
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.save(); g.translate(1.8, 2.4); g.strokeStyle = 'rgba(232,224,198,.34)'; g.lineWidth = 2.4; arenaLines(g); g.restore();
      g.strokeStyle = 'rgba(12,18,28,.86)'; g.lineWidth = 5; arenaLines(g);
      var greens = ['#4f8f34', '#3b7a30', '#64a83e', '#2f6829'];
      for (i = 0; i < 900; i++) {   // musgo na borda externa e em algumas juntas
        a = rr(0, TAU);
        d = i < 700 ? 512 - Math.pow(rnd(), 1.9) * 46 : 452 + rr(-4, 4);
        g.fillStyle = greens[i % 4]; g.globalAlpha = rr(0.3, 0.85);
        g.beginPath(); g.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, i < 700 ? rr(3, 11) : rr(2, 5), 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
      function gold(fn, wid) {   // entalhe: sombra, ouro e filete de luz
        g.save(); g.translate(1.8, 2.6); g.strokeStyle = 'rgba(10,8,8,.72)'; g.lineWidth = wid + 3.5; fn(); g.restore();
        g.strokeStyle = '#d99a22'; g.lineWidth = wid; fn();
        g.save(); g.translate(-0.7, -0.9); g.strokeStyle = 'rgba(255,224,128,.85)'; g.lineWidth = Math.max(1, wid * 0.36); fn(); g.restore();
      }
      gold(function () { [381, 443].forEach(function (r) { g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); }); }, 5);
      gold(function () { g.beginPath(); g.arc(c, c, 497, 0, TAU); g.stroke(); }, 6);
      gold(function () {
        for (var n = 0; n < 32; n++) {
          var an = n / 32 * TAU;
          g.save(); g.translate(c + Math.cos(an) * 412, c + Math.sin(an) * 412); g.rotate(an + PI / 2);
          drawGlyph(g, 0, 0, 18, n); g.restore();
        }
      }, 5);
      var BAGUA = [7, 3, 5, 1, 0, 4, 2, 6];
      gold(function () {
        for (var n = 0; n < 8; n++) {
          var an = n / 8 * TAU - PI / 2;
          g.save(); g.translate(c + Math.cos(an) * 264, c + Math.sin(an) * 264); g.rotate(an + PI / 2);
          for (var l = 0; l < 3; l++) {
            var yy = (l - 1) * 21; g.beginPath();
            if ((BAGUA[n] >> l) & 1) { g.moveTo(-38, yy); g.lineTo(38, yy); }
            else { g.moveTo(-38, yy); g.lineTo(-10, yy); g.moveTo(10, yy); g.lineTo(38, yy); }
            g.stroke();
          }
          g.restore();
        }
      }, 10);
      // ying-yang central nítido
      g.fillStyle = '#0f1622'; g.beginPath(); g.arc(c, c, 213, 0, TAU); g.fill();
      gr = g.createRadialGradient(c + 60, c - 40, 20, c, c, YY_R);
      gr.addColorStop(0, '#dcdcd4'); gr.addColorStop(1, '#b4b8b6');
      g.fillStyle = gr; g.beginPath(); g.arc(c, c, YY_R, 0, TAU); g.fill();
      g.save(); yyPath(g, c, c, YY_R); g.clip();
      gr = g.createRadialGradient(c - 60, c + 40, 20, c, c, YY_R);
      gr.addColorStop(0, '#232d3e'); gr.addColorStop(1, '#0d131e');
      g.fillStyle = gr; g.fillRect(c - 200, c - 200, 400, 400);
      g.restore();
      g.fillStyle = '#d6d8d2'; g.beginPath(); g.arc(c, c - YY_R / 2, 27, 0, TAU); g.fill();
      g.fillStyle = '#121925'; g.beginPath(); g.arc(c, c + YY_R / 2, 27, 0, TAU); g.fill();
      for (i = 0; i < 380; i++) {   // desgaste leve por cima do símbolo
        a = rr(0, TAU); d = Math.sqrt(rnd()) * 192;
        g.fillStyle = rnd() < 0.5 ? 'rgba(126,134,140,.16)' : 'rgba(30,36,46,.13)';
        g.fillRect(c + Math.cos(a) * d, c + Math.sin(a) * d, rr(1, 6), rr(1, 3));
      }
      gold(function () { g.beginPath(); g.arc(c, c, YY_R + 1, 0, TAU); g.stroke(); }, 7);
      gold(function () { g.beginPath(); g.arc(c, c - YY_R / 2, YY_R / 2, PI * 1.5, PI / 2, false); g.arc(c, c + YY_R / 2, YY_R / 2, PI * 1.5, PI / 2, true); g.stroke(); }, 3.4);
      gold(function () { g.beginPath(); g.arc(c, c - YY_R / 2, 28, 0, TAU); g.stroke(); g.beginPath(); g.arc(c, c + YY_R / 2, 28, 0, TAU); g.stroke(); }, 2.6);
      g.strokeStyle = 'rgba(40,130,220,.55)'; g.lineWidth = 9; g.beginPath(); g.arc(c, c, 208, 0, TAU); g.stroke();
      g.strokeStyle = '#7fd0ff'; g.lineWidth = 2.6; g.beginPath(); g.arc(c, c, 208, 0, TAU); g.stroke();
      // reflexo do céu, das cachoeiras e do círculo na metade do fundo
      g.globalCompositeOperation = 'screen';
      gr = g.createLinearGradient(0, 0, 0, 470);
      gr.addColorStop(0, 'rgba(64,140,220,.42)'); gr.addColorStop(0.5, 'rgba(50,116,190,.17)'); gr.addColorStop(1, 'rgba(40,100,170,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 1024, 470);
      [[-255, 40], [-205, 22], [235, 40], [290, 22]].forEach(function (q) {
        gr = g.createLinearGradient(c + q[0] - q[1], 0, c + q[0] + q[1], 0);
        gr.addColorStop(0, 'rgba(150,210,245,0)'); gr.addColorStop(0.5, 'rgba(150,210,245,.2)'); gr.addColorStop(1, 'rgba(150,210,245,0)');
        g.fillStyle = gr; g.fillRect(c + q[0] - q[1], 40, q[1] * 2, 330);
      });
      gr = g.createRadialGradient(c, 90, 0, c, 90, 190);
      gr.addColorStop(0, 'rgba(240,180,80,.24)'); gr.addColorStop(1, 'rgba(240,180,80,0)');
      g.fillStyle = gr; g.fillRect(c - 190, 0, 380, 290);
      g.globalCompositeOperation = 'source-over';
      // frente escurecida: o piso deixa de dominar a parte baixa da tela
      gr = g.createLinearGradient(0, 560, 0, 1000);
      gr.addColorStop(0, 'rgba(8,14,28,0)'); gr.addColorStop(1, 'rgba(8,14,28,.55)');
      g.fillStyle = gr; g.fillRect(0, 560, 1024, 464);
      gr = g.createRadialGradient(c, c, 400, c, c, 512);
      gr.addColorStop(0, 'rgba(8,14,24,0)'); gr.addColorStop(1, 'rgba(8,14,24,.3)');
      g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
    }, { aniso: 8, clamp: true });
    // estandarte vermelhão (beneath the vermillion banner)
    var bannerTex = canvasTex(160, 480, function (g, w, h) {
      var i, gr = g.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, '#8c100c'); gr.addColorStop(0.28, '#d92a1b'); gr.addColorStop(0.5, '#b81c12');
      gr.addColorStop(0.74, '#e23322'); gr.addColorStop(1, '#8c100c');
      g.fillStyle = gr; g.fillRect(0, 0, w, h - 36);
      g.fillStyle = '#e0a82e';
      for (i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 20, h - 37); g.lineTo(i * 20 + 20, h - 37); g.lineTo(i * 20 + 10, h - 5); g.closePath(); g.fill(); }
      g.strokeStyle = '#f0bd44'; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 54);
      g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 72);
      g.fillStyle = '#e8e6dc'; g.beginPath(); g.arc(80, 82, 42, 0, TAU); g.fill();
      g.save(); yyPath(g, 80, 82, 42); g.clip(); g.fillStyle = '#10151f'; g.fillRect(36, 38, 88, 88); g.restore();
      g.fillStyle = '#e8e6dc'; g.beginPath(); g.arc(80, 61, 6.5, 0, TAU); g.fill();
      g.fillStyle = '#10151f'; g.beginPath(); g.arc(80, 103, 6.5, 0, TAU); g.fill();
      g.strokeStyle = '#f0bd44'; g.lineWidth = 6; g.beginPath(); g.arc(80, 82, 45, 0, TAU); g.stroke();
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (i = 0; i < 3; i++) {
        g.strokeStyle = 'rgba(60,4,2,.8)'; g.lineWidth = 15; drawGlyph(g, 82, 185 + i * 92, 33, i * 5 + 2);
        g.strokeStyle = '#ffcf57'; g.lineWidth = 9; drawGlyph(g, 80, 182 + i * 92, 33, i * 5 + 2);
      }
    }, { clamp: true });
    function runeCanvasTex(w, h, n, fg, bg, start, carved) {
      return canvasTex(w, h, function (g) {
        var i, rows = n / 2, r, q;
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        if (carved) {
          for (i = 0; i < 320; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(20,26,34,.18)' : 'rgba(236,230,214,.1)'; g.fillRect(rr(0, w), rr(0, h), rr(1, 5), rr(1, 5)); }
          for (i = 0; i < 40; i++) { g.fillStyle = 'rgba(66,124,46,.5)'; g.beginPath(); g.arc(rr(0, w), h - Math.pow(rnd(), 2) * 50, rr(2, 7), 0, TAU); g.fill(); }
          g.strokeStyle = 'rgba(24,32,42,.7)'; g.lineWidth = 4; g.strokeRect(7, 7, w - 14, h - 14);
        }
        g.strokeStyle = fg; g.lineWidth = w / 20; g.lineCap = 'round'; g.lineJoin = 'round';
        for (r = 0; r < rows; r++) for (q = 0; q < 2; q++) drawGlyph(g, w * (0.3 + q * 0.4), h * (0.12 + r * 0.8 / rows), w * 0.09, start + r * 2 + q);
      });
    }

    // ---------- materiais ----------
    function std(c, o) {
      var opts = { color: c, roughness: 0.9, metalness: 0, flatShading: true };
      if (o) for (var k in o) opts[k] = o[k];
      return new THREE.MeshStandardMaterial(opts);
    }
    // sem luz e sem tone mapping: a cor sai igual em qualquer exposição do jogo
    function basic(c, o) {
      var opts = { color: c, toneMapped: false };
      if (o) for (var k in o) opts[k] = o[k];
      return new THREE.MeshBasicMaterial(opts);
    }
    var MATS = {
      stone: std(0x8b8a80), dark: std(0x2a1a14), wood: std(0x7a4626), col: std(0xb5301c), bark: std(0x5a3626),
      blue: std(0xffffff, { map: roofTex, roughness: 0.55, vertexColors: true }),
      gold: std(0xe0a52e, { metalness: 0.15, roughness: 0.42, emissive: 0x5c3a08 }),
      grass: std(0x4c9a2f), grass2: std(0x7cbc3e), soil: std(0x5c3f2a), moss: std(0x3f8a2c),
      rock: std(0x8a6f58), rockDark: std(0x584c4c),
      blade: std(0xaebccb), paper: std(0xe6dfca),
      pink: std(0xd9628f), pinkDeep: std(0xb64677), leaf: std(0x1c5c35), leaf2: std(0x2f8442),
      mtn: std(0x2f7a3c), ridge: std(0x2f7488), haze: std(0x4d86c6), bush: std(0x3d8a34), tuft: std(0x62ae38),
      red: std(0xd02c1c), rope: std(0xb08a50), vine: std(0x347a28),
      glow: basic(0xffc45c), win: basic(0xffa038), crystal: basic(0x4cbcf8), stem: basic(0x3c8a34),
      flowerPink: basic(0xf77fae), flowerGold: basic(0xf6c63c), flowerViolet: basic(0x9a78ee),
      blossom: basic(0xffffff, { map: blossomTex, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide }),
      stele: std(0xffffff, {
        map: runeCanvasTex(128, 256, 10, '#22384e', '#7d8088', 3, true),
        emissive: 0xffffff,
        emissiveMap: runeCanvasTex(128, 256, 10, '#46b4f8', '#000000', 3, false),
        emissiveIntensity: 0.85
      }),
      waterfall: basic(0xffffff, { map: waterfallTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.92 }),
      mist: basic(0xcfe6f6, { map: dotTex, transparent: true, depthWrite: false, opacity: 0.42 }),
      shadow: basic(0x0c1420, { map: softTex, transparent: true, depthWrite: false, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      goldSky: std(0xe2a834, { metalness: 0.15, roughness: 0.4, emissive: 0x6a430c, fog: false }),
      ringStone: std(0x2c3a56, { roughness: 0.78, fog: false }),
      crystalSky: basic(0x4cbcf8, { fog: false })
    };
    var stoneMat = MATS.stele.clone();   // pedras de runa instanciadas
    var BAKED_LIT = std(0xffffff, { vertexColors: true });
    var BAKED_UNLIT = basic(0xffffff, { vertexColors: true, side: THREE.DoubleSide });
    var GROUP_ORDER = { shadow: RO.shadow, waterfall: RO.waterfall, mist: RO.mist };
    var TINTED = { blue: 1, blossom: 1 };   // têm mapa e também cor por vértice
    // material com mapa, transparente, sem névoa ou dourado fica sozinho;
    // todo o resto vai para um único material com cor por vértice
    function groupOf(key) {
      var m = MATS[key];
      if (m.map || m.transparent || m.fog === false || key === 'gold') return key;
      return m.isMeshBasicMaterial ? '_unlit' : '_lit';
    }
    function groupMat(k) { return k === '_lit' ? BAKED_LIT : (k === '_unlit' ? BAKED_UNLIT : MATS[k]); }
    function isTinted(k) { return k.charAt(0) === '_' || !!TINTED[k]; }
    // sombreamento por vértice: [base, topo, variação por peça, camadas da rocha, luz direcional]
    var SHADE = {
      rock: [0.44, 1.2, 0.18, 0.2], rockDark: [0.42, 1.1, 0.22, 0.18], soil: [0.6, 1.08, 0.12, 0.08],
      stone: [0.76, 1.1, 0.14, 0], dark: [0.75, 1.08, 0.08, 0], wood: [0.7, 1.12, 0.22, 0], col: [0.68, 1.16, 0.08, 0],
      bark: [0.7, 1.1, 0.2, 0], grass: [0.62, 1.08, 0.14, 0], grass2: [0.9, 1.08, 0.28, 0],
      moss: [0.6, 1.14, 0.3, 0], vine: [0.6, 1.14, 0.3, 0],
      pink: [0.6, 1.1, 0.14, 0], pinkDeep: [0.6, 1.1, 0.14, 0], leaf: [0.46, 1.3, 0.2, 0], leaf2: [0.46, 1.26, 0.2, 0],
      mtn: [0.6, 1.3, 0.26, 0.1, 0.3], ridge: [0.92, 1.12, 0.16, 0.07, 0.24], haze: [1.16, 1.0, 0.12, 0.04, 0.2],
      bush: [0.5, 1.2, 0.2, 0], tuft: [0.5, 1.26, 0.2, 0], red: [0.72, 1.14, 0.04, 0], rope: [0.8, 1.08, 0.1, 0],
      blade: [0.8, 1.1, 0.06, 0], paper: [0.9, 1.04, 0.03, 0], blue: [0.66, 1.18, 0.1, 0, 0.16],
      blossom: [0.76, 1.04, 0.22, 0, 0.26],
      win: [0.8, 1.06, 0.2, 0], glow: [0.86, 1.02, 0.04, 0], crystal: [0.55, 1.08, 0.2, 0]
    }, SHADE_DEF = [0.95, 1.03, 0.06, 0];

    // ---------- geometrias feitas à mão ----------
    // tri() corrige sozinho a orientação da face pela direção informada
    function Soup() { this.p = []; this.u = []; }
    Soup.prototype.tri = function (a, b, c, d, ua, ub, uc) {
      var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], q;
      ua = ua || [0, 0]; ub = ub || [0, 0]; uc = uc || [0, 0];
      if ((uy * vz - uz * vy) * d[0] + (uz * vx - ux * vz) * d[1] + (ux * vy - uy * vx) * d[2] < 0) {
        q = b; b = c; c = q; q = ub; ub = uc; uc = q;
      }
      this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      this.u.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
    };
    Soup.prototype.quad = function (a, b, c, e, d, ua, ub, uc, ue) {
      this.tri(a, b, c, d, ua, ub, uc); this.tri(a, c, e, d, ua, uc, ue);
    };
    Soup.prototype.geo = function () {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
      g.computeVertexNormals();
      return g;
    };
    // telhado curvo unitário: meia-largura 1, altura 1, cantos erguidos
    function rot4(side, x, y, z) {
      return side === 0 ? [x, y, z] : (side === 1 ? [z, y, -x] : (side === 2 ? [-x, y, -z] : [-z, y, x]));
    }
    function roofPt(side, s, t) {
      var r = 1 - t * 0.95;
      return rot4(side, s * r, Math.pow(t, 1.55) + 0.26 * Math.pow(Math.abs(s), 3) * (1 - t) * (1 - t), r);
    }
    var ROOF_ROWS = [0, 0.16, 0.36, 0.6, 0.82, 1];
    var ROOF = (function () {
      var S = new Soup(), sd4, i, j, n = 6;
      for (sd4 = 0; sd4 < 4; sd4++) for (i = 0; i < n; i++) for (j = 0; j < ROOF_ROWS.length - 1; j++) {
        var s0 = -1 + 2 * i / n, s1 = -1 + 2 * (i + 1) / n, t0 = ROOF_ROWS[j], t1 = ROOF_ROWS[j + 1];
        var r0 = 1 - t0 * 0.95, r1 = 1 - t1 * 0.95;
        S.quad(roofPt(sd4, s0, t0), roofPt(sd4, s1, t0), roofPt(sd4, s1, t1), roofPt(sd4, s0, t1), rot4(sd4, 0, 1, 1),
          [s0 * r0 * 7, t0 * 5], [s1 * r0 * 7, t0 * 5], [s1 * r1 * 7, t1 * 5], [s0 * r1 * 7, t1 * 5]);
      }
      return S.geo();
    })();
    var EAVE = (function () {   // friso dourado do beiral + cumeeiras dos quatro cantos
      var S = new Soup(), sd4, i, j, n = 6;
      function off(p, k, dy) { return [p[0] * k, p[1] + dy, p[2] * k]; }
      for (sd4 = 0; sd4 < 4; sd4++) {
        for (i = 0; i < n; i++) {
          var a = roofPt(sd4, -1 + 2 * i / n, 0), b = roofPt(sd4, -1 + 2 * (i + 1) / n, 0);
          S.quad(off(a, 1, -0.09), off(b, 1, -0.09), off(b, 1.02, 0.05), off(a, 1.02, 0.05), rot4(sd4, 0, 0, 1));
          S.quad(off(a, 1.02, 0.05), off(b, 1.02, 0.05), off(b, 0.955, 0.085), off(a, 0.955, 0.085), [0, 1, 0]);
        }
        var c0 = roofPt(sd4, 1, 0), l = Math.sqrt(c0[0] * c0[0] + c0[2] * c0[2]), lx = -c0[2] / l, lz = c0[0] / l;
        for (j = 0; j < ROOF_ROWS.length - 1; j++) {
          var p = roofPt(sd4, 1, ROOF_ROWS[j]), q = roofPt(sd4, 1, ROOF_ROWS[j + 1]);
          [1, -1].forEach(function (m) {
            var ox = lx * 0.05 * m, oz = lz * 0.05 * m;
            S.quad([p[0] + ox, p[1] - 0.02, p[2] + oz], [q[0] + ox, q[1] - 0.02, q[2] + oz],
              [q[0], q[1] + 0.1, q[2]], [p[0], p[1] + 0.1, p[2]], [lx * m, 0.6, lz * m]);
          });
        }
      }
      return S.geo();
    })();
    var SOFFIT = (function () {   // forro por baixo do beiral
      var S = new Soup(), sd4, i, n = 6;
      for (sd4 = 0; sd4 < 4; sd4++) for (i = 0; i < n; i++) {
        var a = roofPt(sd4, -1 + 2 * i / n, 0), b = roofPt(sd4, -1 + 2 * (i + 1) / n, 0);
        a[1] -= 0.06; b[1] -= 0.06;
        S.tri(a, b, [0, -0.03, 0], [0, -1, 0]);
      }
      return S.geo();
    })();
    // florzinha de 5 pétalas em taça, inclinada para a câmera
    var FLOWER = (function () {
      var S = new Soup(), k, a, c, s;
      for (k = 0; k < 5; k++) {
        a = k / 5 * TAU; c = Math.cos(a); s = Math.sin(a);
        var L = [c * 0.15 - s * 0.085, 0.05, s * 0.15 + c * 0.085], R = [c * 0.15 + s * 0.085, 0.05, s * 0.15 - c * 0.085], T = [c * 0.24, 0.09, s * 0.24];
        S.tri([0, 0, 0], L, T, [0, 1, 0]); S.tri([0, 0, 0], T, R, [0, 1, 0]);
      }
      var g = S.geo(); g.rotateX(0.95);
      return g;
    })();
    // rocha suspensa esculpida: largura máxima no topo, sulcos e degraus até a ponta
    function crag(r, h, seg, rows, sv) {
      var g = new THREE.ConeGeometry(r, h, seg, rows, true), p, i;
      g.rotateX(PI);
      p = g.attributes.position;
      for (i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = clamp((h / 2 - y) / h, 0, 1);
        var a = Math.atan2(z, x), k = smooth(0, 0.16, t), cur = r * (1 - t);
        var rug = 1 + k * (0.13 * Math.sin(a * 3 + sv) + 0.09 * Math.sin(a * 5 - sv * 1.7 + t * 4) +
          0.06 * Math.sin(a * 9 + sv * 2.3 + t * 11) + 0.09 * Math.sin(t * 17 + sv));
        var f = cur > 1e-4 ? r * Math.pow(1 - t, 0.72) * rug / cur : 0;
        p.setXYZ(i, x * f, y + k * (1 - t) * 0.05 * h * Math.sin(a * 4 + sv * 3), z * f);
      }
      g.computeVertexNormals();
      return g;
    }
    // montanha com cristas
    function peak(r, h, seg, rows, amp, sv) {
      var g = new THREE.ConeGeometry(r, h, seg, rows), p = g.attributes.position, i;
      for (i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (y + h / 2) / h, a = Math.atan2(z, x);
        var f = 1 + amp * (0.6 * Math.sin(a * 4 + sv) + 0.4 * Math.sin(a * 7 - sv + t * 6)) * (1 - t * 0.4);
        p.setXYZ(i, x * f, y + (t > 0.02 && t < 0.98 ? amp * h * 0.12 * Math.sin(a * 3 + sv * 2 + t * 5) : 0), z * f);
      }
      g.computeVertexNormals();
      return g;
    }
    // massa irregular, sem esfera perfeita
    function puff(detail, amp, sv) {
      var g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, i;
      for (i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        var f = 1 + amp * (Math.sin(x * 4.1 + sv) * Math.cos(z * 3.7 - sv) + 0.6 * Math.sin(y * 5.3 + x * 2.2 + sv * 2));
        p.setXYZ(i, x * f, y * f, z * f);
      }
      g.computeVertexNormals();
      return g;
    }
    // andar de pinheiro: saia em pontas, com galhos caídos
    function pineTier(r, h) {
      var seg = 10, g = new THREE.ConeGeometry(r, h, seg), p = g.attributes.position, i;
      for (i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        if (y > 0 || Math.hypot(x, z) < r * 0.5) continue;
        var odd = Math.abs(Math.round(Math.atan2(x, z) / (TAU / seg))) % 2;
        if (odd) p.setXYZ(i, x * 0.68, y + h * 0.16, z * 0.68); else p.setXYZ(i, x * 1.06, y - h * 0.05, z * 1.06);
      }
      g.computeVertexNormals();
      return g;
    }

    // ---------- geometrias compartilhadas ----------
    function coneGeo(r, h, s) { return new THREE.ConeGeometry(r, h, s); }
    var BOX = new THREE.BoxGeometry(1, 1, 1), CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8),
      CYL5 = new THREE.CylinderGeometry(1, 1, 1, 5), ICO1 = new THREE.IcosahedronGeometry(1, 1),
      ICO0 = new THREE.IcosahedronGeometry(1, 0), SPH = new THREE.SphereGeometry(1, 8, 6),
      OCTA = new THREE.OctahedronGeometry(1), PLANE = new THREE.PlaneGeometry(1, 1),
      FLAT = new THREE.PlaneGeometry(1, 1), CONE5 = coneGeo(1, 1, 5), CONE6 = coneGeo(1, 1, 6),
      DOWN5 = coneGeo(1, 1, 5), PUFF_A = puff(1, 0.13, 0.7), PUFF_B = puff(1, 0.15, 2.9),
      TRUNK = new THREE.CylinderGeometry(0.14, 0.3, 2, 7, 3), BRANCH = new THREE.CylinderGeometry(0.035, 0.1, 1, 5),
      ROPE_ARC = new THREE.TorusGeometry(1.08, 0.075, 5, 14, PI),
      STELE_GEO = new THREE.BoxGeometry(0.62, 2.1, 0.45);
    FLAT.rotateX(-PI / 2); DOWN5.rotateX(PI); ROPE_ARC.rotateZ(PI); BRANCH.translate(0, 0.5, 0);
    (function () {   // tronco levemente torcido, com raiz mais larga
      var p = TRUNK.attributes.position, i, y;
      for (i = 0; i < p.count; i++) { y = p.getY(i); p.setX(i, p.getX(i) + Math.sin((y + 1) * 1.9) * 0.1); }
      TRUNK.computeVertexNormals();
    })();

    var _v = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
    function mat4(x, y, z, rx, ry, rz, sx, sy, sz) {
      if (sx == null) sx = 1;
      if (sy == null) sy = sx;
      if (sz == null) sz = sx;
      _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0));
      return new THREE.Matrix4().compose(_v.set(x || 0, y || 0, z || 0), _q, _s.set(sx, sy, sz));
    }
    function placer(bucket, M) {
      return function (key, geo, x, y, z, rx, ry, rz, sx, sy, sz) {
        bucket.putM(key, geo, M.clone().multiply(mat4(x, y, z, rx, ry, rz, sx, sy, sz)));
      };
    }
    // keys: sombreia cada peça pela tabela SHADE (com luz quente/fria e musgo na rocha);
    // flat: cor lisa por peça
    function mergeList(geos, keys, flat) {
      var pos = [], nor = [], uv = [], col = [], idx = [], off = 0, MO = MATS.moss.color;
      geos.forEach(function (g, n) {
        var pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, i, x, y, z, nx, ny, nz, f, w, k, rel, ms, cr, cg, cb;
        var key = keys ? keys[n] : null, c = keys ? MATS[key].color : (flat ? flat[n] : null), sh = keys ? (SHADE[key] || SHADE_DEF) : null;
        var lo = Infinity, hi = -Infinity, seed = 0.5, dir = 0, mossy = key === 'rock' || key === 'rockDark';
        if (sh) {
          dir = sh[4] != null ? sh[4] : (MATS[key].isMeshBasicMaterial ? 0 : 0.2);
          for (i = 0; i < pa.count; i++) { y = pa.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; }
          seed = hs(Math.round(pa.getX(0) * 50) / 50 + lo * 0.37, Math.round(pa.getZ(0) * 50) / 50);
        }
        for (i = 0; i < pa.count; i++) {
          x = pa.getX(i); y = pa.getY(i); z = pa.getZ(i);
          pos.push(x, y, z);
          nx = na ? na.getX(i) : 0; ny = na ? na.getY(i) : 1; nz = na ? na.getZ(i) : 0;
          nor.push(nx, ny, nz);
          if (ua) uv.push(ua.getX(i), ua.getY(i)); else uv.push(0, 0);
          if (sh) {
            rel = hi - lo > 1e-4 ? (y - lo) / (hi - lo) : 1;
            k = nx * 0.62 + ny * 0.67 + nz * 0.41;
            f = (sh[0] + (sh[1] - sh[0]) * rel) * (1 + k * dir) * (1 + (seed - 0.5) * sh[2]);
            if (sh[3]) f *= 1 + sh[3] * Math.sin(y * 2.6 + Math.sin(x * 0.9 + z * 1.1) * 1.4);
            w = (seed - 0.5) * sh[2] * 0.7 + k * dir * 0.35;
            cr = c.r; cg = c.g; cb = c.b;
            if (mossy) {
              ms = smooth(0.7, 1, rel + 0.14 * Math.sin(x * 2.1 + z * 2.7)) * 0.6;
              cr += (MO.r - cr) * ms; cg += (MO.g - cg) * ms; cb += (MO.b - cb) * ms;
            }
            col.push(cr * f * (1 + w), cg * f, cb * f * (1 - w));
          } else if (c) col.push(c.r, c.g, c.b);
        }
        if (g.index) { for (i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off); }
        else { for (i = 0; i < pa.count; i++) idx.push(i + off); }
        off += pa.count;
        g.dispose();
      });
      var out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      if (keys || flat) out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      out.setIndex(idx);
      return out;
    }

    // ---------- mescla de geometria estática por material ----------
    function Bucket() { this.parts = {}; }
    Bucket.prototype.putM = function (key, geo, m) {
      var g = geo.clone(); g.applyMatrix4(m);
      (this.parts[key] = this.parts[key] || []).push(g);
    };
    Bucket.prototype.put = function (key, geo, x, y, z, rx, ry, rz, sx, sy, sz) {
      this.putM(key, geo, mat4(x, y, z, rx, ry, rz, sx, sy, sz));
    };
    Bucket.prototype.moveInto = function (target, x, y, z) {
      for (var key in this.parts) {
        var dst = target.parts[key] = target.parts[key] || [];
        this.parts[key].forEach(function (g) { g.translate(x, y, z); dst.push(g); });
      }
      this.parts = {};
    };
    Bucket.prototype.flush = function (parent) {
      var groups = {}, key, k, self = this;
      for (key in this.parts) { k = groupOf(key); (groups[k] = groups[k] || []).push(key); }
      Object.keys(groups).forEach(function (gk) {
        var geos = [], keys = [];
        groups[gk].forEach(function (k2) {
          self.parts[k2].forEach(function (g) { geos.push(g); keys.push(k2); });
        });
        var mesh = new THREE.Mesh(mergeList(geos, isTinted(gk) ? keys : null), groupMat(gk));
        mesh.renderOrder = GROUP_ORDER[gk] || 0;
        mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = false;
        parent.add(mesh);
      });
      this.parts = {};
    };
    function jitter(geo, amount) {
      var p = geo.attributes.position, i, x, y, z;
      for (i = 0; i < p.count; i++) {
        x = p.getX(i); y = p.getY(i); z = p.getZ(i);
        p.setXYZ(i, x + (hs(y, z) - 0.5) * amount, y + (hs(x * 1.7 + y, z * 1.3 - y) - 0.5) * amount * 0.5, z + (hs(x, y) - 0.5) * amount);
      }
      geo.computeVertexNormals();
      return geo;
    }

    // ---------- dispersão: peças pré-mescladas ----------
    function compact(parts) {
      var b = new Bucket(), out = [];
      parts.forEach(function (p) { b.put(p[1], p[0], p[2], p[3], p[4], 0, 0, 0, p[5] || 1, p[6] || 1, p[7] || 1); });
      for (var key in b.parts) out.push([mergeList(b.parts[key]), key]);
      return out;
    }
    function flowerParts(key, centre) {   // raminho com três flores abertas
      var dot = new THREE.OctahedronGeometry(0.055), stem = coneGeo(0.03, 0.36, 3);
      return [[FLOWER, key, 0, 0.38, 0], [FLOWER, key, 0.25, 0.26, 0.1, 0.8, 0.8, 0.8], [FLOWER, key, -0.22, 0.22, 0.14, 0.72, 0.72, 0.72],
        [dot, centre, 0, 0.4, 0.04], [dot, centre, 0.25, 0.275, 0.13], [dot, centre, -0.22, 0.235, 0.17],
        [stem, 'stem', 0, 0.18, -0.02], [stem, 'stem', 0.2, 0.12, 0.06, 1, 0.7, 1], [stem, 'stem', -0.18, 0.1, 0.1, 1, 0.6, 1]];
    }
    var lanternRoof = coneGeo(1.35, 1, 4); lanternRoof.rotateY(PI / 4);
    var SCATTER = {
      pine: [[new THREE.CylinderGeometry(0.22, 0.42, 2.6, 6), 'wood', 0, 1.2, 0], [pineTier(2.5, 2.7), 'leaf', 0, 3.0, 0],
        [pineTier(2.1, 2.6), 'leaf2', 0, 4.4, 0], [pineTier(1.65, 2.5), 'leaf', 0, 5.9, 0], [pineTier(1.2, 2.3), 'leaf2', 0, 7.3, 0], [pineTier(0.7, 2.0), 'leaf', 0, 8.6, 0]],
      bush: [[PUFF_A, 'bush', 0, 0.4, 0, 1, 0.7, 1], [PUFF_B, 'bush', 0.7, 0.25, 0.25, 0.6, 0.45, 0.6]],
      flowerPink: flowerParts('flowerPink', 'flowerGold'),
      flowerGold: flowerParts('flowerGold', 'win'),
      flowerViolet: flowerParts('flowerViolet', 'flowerGold'),
      tuft: [[coneGeo(0.12, 1.4, 3), 'tuft', 0, 0.7, 0], [coneGeo(0.11, 1.0, 3), 'tuft', 0.24, 0.5, 0.12],
        [coneGeo(0.11, 1.12, 3), 'tuft', -0.22, 0.56, 0.06], [coneGeo(0.1, 0.8, 3), 'tuft', 0.06, 0.4, 0.26]],
      boulder: [[puff(1, 0.12, 5.1), 'rock', 0, 0.3, 0, 1, 0.7, 1]],
      lantern: [[new THREE.CylinderGeometry(0.9, 1, 0.8, 6), 'stone', 0, 0.4, 0], [new THREE.CylinderGeometry(0.35, 0.42, 2.4, 6), 'stone', 0, 2, 0],
        [new THREE.CylinderGeometry(0.95, 0.6, 0.35, 6), 'stone', 0, 3.05, 0], [new THREE.BoxGeometry(1.15, 1.05, 1.15), 'glow', 0, 3.72, 0],
        [new THREE.BoxGeometry(0.2, 1.05, 1.3), 'stone', 0, 3.72, 0], [new THREE.BoxGeometry(1.3, 1.05, 0.2), 'stone', 0, 3.72, 0],
        [lanternRoof, 'stone', 0, 4.72, 0], [new THREE.SphereGeometry(0.26, 6, 5), 'stone', 0, 5.32, 0]],
      sword: [[new THREE.BoxGeometry(0.5, 7, 0.1), 'blade', 0, 3.5, 0], [new THREE.BoxGeometry(0.14, 6.4, 0.16), 'dark', 0, 3.8, 0],
        [new THREE.BoxGeometry(2, 0.28, 0.35), 'gold', 0, 7.1, 0], [new THREE.BoxGeometry(0.62, 0.5, 0.4), 'gold', 0, 7.1, 0],
        [new THREE.CylinderGeometry(0.14, 0.14, 1.4, 6), 'dark', 0, 8, 0], [new THREE.SphereGeometry(0.28, 6, 5), 'gold', 0, 8.8, 0]]
    };
    var VARY = { pine: 0.4, bush: 0.36, tuft: 0.32, boulder: 0.24, flowerPink: 0.16, flowerGold: 0.14, flowerViolet: 0.16, lantern: 0.1, sword: 0.06 };
    var SC = {}, sk;
    for (sk in SCATTER) { SCATTER[sk] = compact(SCATTER[sk]); SC[sk] = []; }
    var _D = new THREE.Object3D(), _C = new THREE.Color(), instMats = {};
    function instMat(k) { return instMats[k] || (instMats[k] = groupMat(k).clone()); }
    function instanced(parent, type, list) {
      if (!list.length) return;
      var groups = {}, amt = VARY[type] || 0, face = /^flower/.test(type) ? 0.14 : 1;   // flores olham para a câmera
      SCATTER[type].forEach(function (p) { var k = groupOf(p[1]); (groups[k] = groups[k] || []).push(p); });
      Object.keys(groups).forEach(function (k) {
        var baked = k.charAt(0) === '_';
        var geo = mergeList(groups[k].map(function (p) { return p[0].clone(); }), baked ? groups[k].map(function (p) { return p[1]; }) : null);
        var im = new THREE.InstancedMesh(geo, instMat(k), list.length);
        list.forEach(function (q, i) {
          _D.position.set(q[0], q[1], q[2]); _D.scale.setScalar(q[3]);
          _D.rotation.set(q[4] || 0, (q[5] || 0) * face, q[6] || 0); _D.updateMatrix();
          im.setMatrixAt(i, _D.matrix);
          if (baked && im.setColorAt) {
            var v = 1 + (hs(q[0], q[2]) - 0.5) * amt, h = (hs(q[2], q[0] + 3.1) - 0.5) * amt * 0.8;
            im.setColorAt(i, _C.setRGB(v * (1 + h), v, v * (1 - h)));
          }
        });
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
        im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
        parent.add(im);
      });
    }
    function putScatter(bucket, type, list) {
      list.forEach(function (q) {
        var D = mat4(q[0], q[1], q[2], q[4], q[5], q[6], q[3]);
        SCATTER[type].forEach(function (p) { bucket.putM(p[1], p[0], D); });
      });
    }

    // ---------- peças em metros ----------
    function pagoda(bucket, x, y, z, s, tiers, ry) {
      var P = placer(bucket, mat4(x, y, z, 0, ry || 0, 0, s)), i, k;
      P('rockDark', BOX, 0, -0.6, 0, 0, 0, 0, 6.6, 1.3, 5.6);        // fundação
      P('stone', BOX, 0, 0.25, 0, 0, 0, 0, 6.4, 0.5, 5.4);
      P('stone', BOX, 0, 0.46, 0, 0, 0, 0, 6.56, 0.1, 5.56);
      P('stone', BOX, 0, -0.3, 3.05, 0, 0, 0, 2.1, 0.7, 1.3);
      for (i = 0; i < 4; i++) P('stone', BOX, 0, 0.07 + i * 0.13, 3.35 - i * 0.34, 0, 0, 0, 2, 0.14, 0.42);
      [-1, 1].forEach(function (aa) { P('stone', BOX, aa * 1.12, 0.22, 3.05, 0.36, 0, 0, 0.2, 0.3, 1.2); });
      for (i = -4; i <= 4; i++) {                                       // balaustrada
        k = i * 0.775;
        P('col', CYL5, k, 0.75, -2.6, 0, 0, 0, 0.06, 0.5, 0.06);
        if (Math.abs(k) > 1.1) P('col', CYL5, k, 0.75, 2.6, 0, 0, 0, 0.06, 0.5, 0.06);
        if (Math.abs(i) < 4) { P('col', CYL5, -3.1, 0.75, i * 0.74, 0, 0, 0, 0.06, 0.5, 0.06); P('col', CYL5, 3.1, 0.75, i * 0.74, 0, 0, 0, 0.06, 0.5, 0.06); }
      }
      P('col', BOX, 0, 1.0, -2.6, 0, 0, 0, 6.26, 0.07, 0.07);
      P('col', BOX, -3.1, 1.0, 0, 0, 0, 0, 0.07, 0.07, 5.26);
      P('col', BOX, 3.1, 1.0, 0, 0, 0, 0, 0.07, 0.07, 5.26);
      P('col', BOX, -2.1, 1.0, 2.6, 0, 0, 0, 2.06, 0.07, 0.07);
      P('col', BOX, 2.1, 1.0, 2.6, 0, 0, 0, 2.06, 0.07, 0.07);
      for (i = 0; i < tiers; i++) {
        var w = 4.3 - i * 1.05, d = 3.5 - i * 0.8, yb = 0.5 + i * 2.55;
        P('wood', BOX, 0, yb + 0.1, 0, 0, 0, 0, w + 0.35, 0.2, d + 0.35);
        if (i) P('wood', BOX, 0, yb - 0.52, 0, 0, 0, 0, w + 0.2, 1.05, d + 0.2);
        [-1, 0, 1].forEach(function (aa) {
          [-1, 1].forEach(function (bb) {
            P('col', CYL8, aa * w / 2, yb + 0.95, bb * d / 2, 0, 0, 0, 0.14, 1.55, 0.14);
            P('wood', BOX, aa * w / 2, yb + 1.46, bb * (d / 2 + 0.16), 0, 0, 0, 0.16, 0.14, 0.62);   // mísulas
          });
        });
        [-1, 1].forEach(function (aa) {
          P('col', CYL8, aa * w / 2, yb + 0.95, 0, 0, 0, 0, 0.14, 1.55, 0.14);
          P('dark', BOX, aa * (w / 2 - 0.07), yb + 0.85, 0, 0, 0, 0, 0.12, 1.35, d);
          P('win', BOX, aa * (w / 2 + 0.005), yb + 0.82, 0, 0, 0, 0, 0.05, 0.9, d * 0.6);
          P('dark', BOX, aa * (w / 2 + 0.03), yb + 0.82, 0, 0, 0, 0, 0.05, 0.05, d * 0.6);
          P('dark', BOX, aa * (w / 2 + 0.03), yb + 0.82, d * 0.15, 0, 0, 0, 0.05, 0.9, 0.05);
          P('dark', BOX, aa * (w / 2 + 0.03), yb + 0.82, -d * 0.15, 0, 0, 0, 0.05, 0.9, 0.05);
          P('wood', BOX, 0, yb + 0.42, aa * (d / 2 + 0.14), 0, 0, 0, w + 0.35, 0.14, 0.08);
          P('wood', BOX, aa * (w / 2 + 0.14), yb + 0.42, 0, 0, 0, 0, 0.08, 0.14, d + 0.35);
          P('dark', BOX, aa * w * 0.31, yb + 0.85, d / 2 - 0.1, 0, 0, 0, w * 0.3, 1.35, 0.12);
          P('win', BOX, aa * w * 0.31, yb + 0.88, d / 2 - 0.02, 0, 0, 0, w * 0.22, 0.7, 0.05);
          P('dark', BOX, aa * w * 0.31, yb + 0.88, d / 2 + 0.01, 0, 0, 0, 0.04, 0.7, 0.04);
          P('dark', BOX, aa * w * 0.31, yb + 0.88, d / 2 + 0.01, 0, 0, 0, w * 0.22, 0.04, 0.04);
        });
        P('dark', BOX, 0, yb + 0.85, -d / 2 + 0.1, 0, 0, 0, w, 1.35, 0.12);
        P('dark', BOX, 0, yb + 1.38, d / 2 - 0.1, 0, 0, 0, w * 0.4, 0.3, 0.12);
        P('win', BOX, 0, yb + 0.68, d / 2 - 0.14, 0, 0, 0, w * 0.36, 1.05, 0.05);   // porta acesa
        P('gold', BOX, 0, yb + 1.22, d / 2 - 0.02, 0, 0, 0, w * 0.4, 0.08, 0.06);
        var hw = (w + 2.3) / 2, hd = (d + 2.3) / 2, ey = yb + 1.525;                 // telhado curvo
        P('blue', ROOF, 0, ey, 0, 0, 0, 0, hw, 1.4, hd);
        P('gold', EAVE, 0, ey, 0, 0, 0, 0, hw, 1.4, hd);
        P('dark', SOFFIT, 0, ey, 0, 0, 0, 0, hw, 1.4, hd);
        [-1, 1].forEach(function (aa) {
          [-1, 1].forEach(function (bb) {
            P('gold', CONE5, aa * hw * 0.985, ey + 0.58, bb * hd * 0.985, bb * 0.6, 0, -aa * 0.6, 0.12, 0.66, 0.12);
            P('dark', CYL5, aa * hw * 0.9, ey - 0.02, bb * hd * 0.9, 0, 0, 0, 0.018, 0.4, 0.018);
            P('glow', SPH, aa * hw * 0.9, ey - 0.32, bb * hd * 0.9, 0, 0, 0, 0.16, 0.2, 0.16);
          });
        });
      }
      var top = 0.5 + (tiers - 1) * 2.55 + 2.9;
      P('gold', CONE6, 0, top + 0.5, 0, 0, 0, 0, 0.14, 1.05, 0.14);
      P('gold', SPH, 0, top + 0.05, 0, 0, 0, 0, 0.25);
      P('gold', CYL8, 0, top + 0.36, 0, 0, 0, 0, 0.2, 0.05, 0.2);
      P('gold', CYL8, 0, top + 0.56, 0, 0, 0, 0, 0.16, 0.05, 0.16);
    }
    // cerejeira: tronco, galhos à mostra, miolo escuro e cachos de flores por fora
    function cherry(bucket, x, y, z, s, ry) {
      var P = placer(bucket, mat4(x, y, z, 0, ry || 0, 0, s));
      P('bark', TRUNK, 0, 1, 0);
      [[0, 1.3, 0, 0.1, 0.95, 1.4], [-0.02, 1.45, 0, -0.15, -0.95, 1.4], [-0.03, 1.6, 0, 0.85, 0.15, 1.1],
        [-0.04, 1.65, 0, -0.85, -0.15, 1.0], [-0.05, 1.8, 0, 0.1, 0.2, 1.3], [-0.05, 1.75, 0, 0.25, -0.4, 1.3]].forEach(function (q) {
        P('bark', BRANCH, q[0], q[1], q[2], q[3], 0, q[4], 1, q[5], 1);
      });
      [[0, 2.75, 0, 0.95], [-1.2, 2.32, 0.2, 0.74], [1.2, 2.42, -0.1, 0.8], [0.15, 3.32, 0.05, 0.68], [-0.55, 2.85, -0.5, 0.62],
        [0.55, 2.6, 0.68, 0.6], [-0.5, 2.55, 0.7, 0.55], [-0.8, 3.05, 0.15, 0.52], [0.85, 3.02, 0.15, 0.52]].forEach(function (q, n) {
        var r = q[3], cards = r > 0.7 ? 9 : 6, j;
        P(n % 2 ? 'pink' : 'pinkDeep', n % 2 ? PUFF_A : PUFF_B, q[0], q[1], q[2], 0, q[0] * 2 + n, 0, r * 0.8, r * 0.6, r * 0.8);
        for (j = 0; j < cards; j++) {
          var dy = 0.95 - 1.5 * (j + 0.5) / cards, rad = Math.sqrt(1 - dy * dy), a = j * 2.4 + n * 1.3;
          var dx = Math.cos(a) * rad, dz = Math.sin(a) * rad, size = r * rr(1.15, 1.5);
          P('blossom', PLANE, q[0] + dx * r * 0.78, q[1] + dy * r * 0.62, q[2] + dz * r * 0.78,
            Math.atan2(-dy, dz), Math.asin(clamp(dx, -1, 1)), rr(0, TAU), size, size, 1);
        }
      });
    }
    function stele(bucket, x, y, z, s, ry) {
      var P = placer(bucket, mat4(x, y, z, 0, ry || 0, 0, s));
      P('stone', BOX, 0, 0.08, 0, 0, 0, 0, 1.12, 0.16, 0.94);
      P('stone', BOX, 0, 0.18, 0, 0, 0, 0, 0.92, 0.14, 0.74);
      P('stele', STELE_GEO, 0, 1.29, 0);
      P('stone', BOX, 0, 2.42, 0, 0, 0, 0, 0.84, 0.16, 0.66);
      P('blue', ROOF, 0, 2.49, 0, 0, 0, 0, 0.52, 0.32, 0.42);
      P('gold', EAVE, 0, 2.49, 0, 0, 0, 0, 0.52, 0.32, 0.42);
      P('gold', SPH, 0, 2.86, 0, 0, 0, 0, 0.07);
    }
    function torii(bucket, x, y, z, s, ry) {
      var P = placer(bucket, mat4(x, y, z, 0, ry || 0, 0, s));
      [-1.15, 1.15].forEach(function (a) {
        P('red', CYL8, a, 1.6, 0, 0, 0, a > 0 ? 0.03 : -0.03, 0.2, 3.2, 0.2);
        P('stone', CYL8, a, 0.12, 0, 0, 0, 0, 0.32, 0.24, 0.32);
        P('dark', CYL8, a, 0.36, 0, 0, 0, 0, 0.23, 0.28, 0.23);
      });
      P('red', BOX, 0, 3.05, 0, 0, 0, 0, 3.5, 0.3, 0.36);
      P('red', BOX, 0, 2.55, 0, 0, 0, 0, 2.9, 0.2, 0.26);
      P('dark', BOX, 0, 3.28, 0, 0, 0, 0, 3.6, 0.16, 0.44);
      P('dark', BOX, -2.0, 3.34, 0, 0, 0, -0.22, 0.5, 0.16, 0.44);
      P('dark', BOX, 2.0, 3.34, 0, 0, 0, 0.22, 0.5, 0.16, 0.44);
      P('gold', BOX, 0, 3.21, 0.19, 0, 0, 0, 3.5, 0.05, 0.04);
      P('dark', BOX, 0, 2.8, 0, 0, 0, 0, 0.5, 0.42, 0.12);
      P('gold', BOX, 0, 2.8, 0.035, 0, 0, 0, 0.36, 0.28, 0.08);
      P('rope', ROPE_ARC, 0, 2.42, 0.17, 0, 0, 0, 0.94, 0.34, 1);      // corda sagrada
      [[-0.55, 2.0], [0, 1.94], [0.55, 2.0]].forEach(function (q) {    // tiras de papel dobrado, sem inscrição
        P('paper', BOX, q[0] - 0.035, q[1], 0.17, 0, 0, 0, 0.1, 0.17, 0.02);
        P('paper', BOX, q[0] + 0.035, q[1] - 0.15, 0.175, 0, 0, 0, 0.1, 0.17, 0.02);
      });
    }
    function blob(bucket, x, y, z, sx, sz, ry) { bucket.put('shadow', FLAT, x, y, z, 0, ry || 0, 0, sx, 1, sz); }
    // lâmina de água que corre pela borda, dobra e cai (y = 0 no topo)
    function fallGeo(w, h) {
      var g = new THREE.PlaneGeometry(1, 1, 1, 4), p = g.attributes.position, u = g.attributes.uv, i, row;
      var ys = [0, -0.05, -0.32, -h * 0.5, -h], zs = [-0.5, -0.1, 0.05, 0.1, 0.16], ws = [0.86, 0.94, 1, 1.05, 1.18];
      for (i = 0; i < p.count; i++) {
        row = Math.floor(i / 2);
        p.setXYZ(i, (i % 2 ? 0.5 : -0.5) * w * ws[row], ys[row], zs[row]);
        u.setXY(i, i % 2, 1 + ys[row] / h);
      }
      g.computeVertexNormals();
      return g;
    }
    function waterfall(bucket, x, y, z, w, h, ry) {
      bucket.put('waterfall', fallGeo(w, h), x, y + h / 2, z, 0, ry, 0);
      bucket.put('mist', PLANE, x, y - h / 2 + w * 0.35, z + 0.3, 0, 0, 0, w * 2.8, w * 1.5, 1);
    }
    var rootBucket = new Bucket(), animated = [], bobbing = [], banners = [];
    var bannerMat = new THREE.MeshStandardMaterial({ map: bannerTex, side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.85, emissive: 0x2c0604 });
    var floorGlow;

    // ---------- plataforma da arena (ilha flutuante) ----------
    (function buildArena() {
      var b = rootBucket, i, k, a, x, z, y, len, rad, cs, H = 5.8;
      function surfR(yy) { return Math.max(0.2, 7.1 * Math.pow(Math.max(0, 1 - (-0.35 - yy) / H), 0.72)); }
      b.put('rock', crag(7.1, H, 34, 9, 1.3), 0, -0.35 - H / 2, 0);
      [[2.6, 1.4, 3.1, 4.2], [-2.8, -1.6, 3.4, 4.8], [0.4, -3.0, 2.6, 3.6]].forEach(function (q, n) {
        b.put('rockDark', crag(q[2], q[3], 14, 6, 2.1 + n * 1.7), q[0], -0.9 - q[3] / 2, q[1]);
      });
      b.put('rockDark', jitter(new THREE.CylinderGeometry(6.3, 5.7, 0.42, 26), 0.3), 0, -1.7, 0);
      b.put('soil', jitter(new THREE.CylinderGeometry(7.12, 6.6, 0.55, 30), 0.14), 0, -0.82, 0);
      b.put('stone', new THREE.CylinderGeometry(7.25, 7.05, 0.55, 48), 0, -0.29, 0);
      for (i = 0; i < 48; i++) {   // cornija esculpida sob a borda
        a = i / 48 * TAU;
        b.put('stone', BOX, Math.cos(a) * 7.08, -0.68, Math.sin(a) * 7.08, 0, -a, 0, 0.3, 0.2, 0.42);
      }
      b.put('gold', new THREE.TorusGeometry(7.22, 0.07, 8, 72), 0, -0.04, 0, PI / 2);
      b.put('gold', new THREE.TorusGeometry(7.07, 0.045, 6, 72), 0, -0.56, 0, PI / 2);
      b.put('crystal', new THREE.TorusGeometry(7.31, 0.028, 5, 72), 0, -0.02, 0, PI / 2);   // contorno azul da borda
      for (i = 0; i < 20; i++) {   // pontas presas à superfície da rocha
        a = i / 20 * TAU + rr(-0.1, 0.1); len = rr(1.0, 2.2); y = -rr(1.4, 3.9); rad = surfR(y) * 0.86;
        b.put('rockDark', DOWN5, Math.cos(a) * rad, y - len / 2 + 0.2, Math.sin(a) * rad, 0, rr(0, 3), 0, rr(0.28, 0.55), len, rr(0.28, 0.55));
      }
      for (i = 0; i < 28; i++) {   // cipós pendurados da borda
        a = rr(0, TAU); len = rr(0.8, 2.6);
        b.put('vine', CYL5, Math.cos(a) * 7.14, -0.55 - len / 2, Math.sin(a) * 7.14, 0, 0, 0, 0.03, len, 0.03);
        b.put('leaf2', ICO0, Math.cos(a) * 7.16, -0.45 - len, Math.sin(a) * 7.16, 0, a, 0, 0.13);
        b.put('leaf2', ICO0, Math.cos(a) * 7.2, -0.5 - len * 0.55, Math.sin(a) * 7.2, 0, a, 0, 0.09);
      }
      for (i = 0; i < 36; i++) {   // musgo caindo
        a = rr(0, TAU); len = rr(0.35, 0.9);
        b.put('moss', DOWN5, Math.cos(a) * 7.02, -0.72 - len / 2, Math.sin(a) * 7.02, 0, rr(0, 3), 0, rr(0.25, 0.45), len, rr(0.25, 0.45));
      }
      for (i = 0; i < 8; i++) {    // aglomerados de cristal na rocha
        a = i / 8 * TAU + rr(-0.3, 0.3); y = -rr(1.8, 4.2); rad = surfR(y);
        for (k = 0; k < 4; k++) {
          cs = rr(0.13, 0.36);
          b.put('crystal', OCTA, Math.cos(a) * rad + rr(-0.28, 0.28), y + rr(-0.28, 0.28), Math.sin(a) * rad + rr(-0.28, 0.28), rr(-0.5, 0.5), rr(0, 3), rr(-0.5, 0.5), cs, cs * 2.1, cs);
        }
      }
      blob(b, 0, WATER_Y + 0.08, 0, 17, 17);   // sombra da plataforma na água

      var floor = new THREE.Mesh(new THREE.CircleGeometry(7.2, 64),
        new THREE.MeshStandardMaterial({ map: arenaTex, roughness: 0.74, metalness: 0.02 }));
      floor.rotation.x = -PI / 2; floor.position.y = 0.005;
      floor.receiveShadow = true; floor.frustumCulled = false;
      // só lê a câmera: usado para enquadrar o círculo de runas e dar parallax,
      // inclusive quando a intro é pulada
      floor.onBeforeRender = function (renderer, scene, camera) {
        if (!camera || !camera.isPerspectiveCamera) return;
        var e = camera.matrixWorld.elements, h = 0.8 / camera.projectionMatrix.elements[5];   // 0.8 = logo abaixo do HUD
        var fy = -e[9] + e[5] * h, fz = -e[10] + e[6] * h;
        view.x = e[12]; view.y = e[13]; view.z = e[14];
        if (fz < -0.2) { view.top = fy / -fz; view.ok = true; }
      };
      root.add(floor);
      floorGlow = new THREE.Mesh(new THREE.RingGeometry(2.86, 3.0, 64, 1),
        basic(0x38a4ff, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
      floorGlow.rotation.x = -PI / 2; floorGlow.position.y = 0.011;
      floorGlow.frustumCulled = false; floorGlow.renderOrder = RO.floorGlow;
      root.add(floorGlow);

      // terraços atrás da plataforma, nos dois lados do quadro (abaixo do piso)
      [-1, 1].forEach(function (sg) {
        var cx = sg * 7.8, cz = -6.8, ty = -0.42, j, aa, ll, rd;
        b.put('grass', jitter(new THREE.CylinderGeometry(3.1, 3.0, 0.5, 22), 0.06), cx, ty - 0.25, cz);
        b.put('soil', jitter(new THREE.CylinderGeometry(3.04, 2.75, 0.4, 18), 0.12), cx, ty - 0.68, cz);
        b.put('rock', crag(2.8, 4.4, 18, 7, 3.3 + sg), cx, ty - 3.0, cz);
        b.put('stone', new THREE.TorusGeometry(3.06, 0.05, 6, 40), cx, ty + 0.005, cz, PI / 2);
        for (j = 0; j < 16; j++) {
          aa = rr(0, TAU);
          if (j < 6) { ll = rr(0.9, 1.9); rd = rr(1.2, 2.0); b.put('rockDark', DOWN5, cx + Math.cos(aa) * rd, ty - 1.9 - ll / 2, cz + Math.sin(aa) * rd, 0, rr(0, 3), 0, rr(0.22, 0.4), ll, rr(0.22, 0.4)); }
          else { ll = rr(0.3, 0.7); b.put('moss', DOWN5, cx + Math.cos(aa) * 2.95, ty - 0.5 - ll / 2, cz + Math.sin(aa) * 2.95, 0, rr(0, 3), 0, rr(0.2, 0.35), ll, rr(0.2, 0.35)); }
        }
        torii(b, sg * 8.6, ty, -8.2, 1.1, -sg * 0.3);
        stele(b, sg * 6.7, ty, -6.2, 0.85, -sg * 0.35);
        cherry(b, sg * 9.5, ty, -5.7, 1.1, sg > 0 ? PI : 0);
        SC.lantern.push([sg * 7.6, ty, -5.35, 0.34, 0, rr(0, 6), 0]);
        blob(b, sg * 9.5, ty + 0.02, -5.7, 3.0, 2.7);
        blob(b, sg * 6.7, ty + 0.02, -6.2, 1.3, 1.1);
        blob(b, sg * 8.6, ty + 0.02, -8.2, 3.3, 1.2, -sg * 0.3);
        blob(b, sg * 7.6, ty + 0.02, -5.35, 1.1, 1.1);
        var spots = [[sg * 9.5, -5.7], [sg * 6.7, -6.2], [sg * 9.81, -7.82], [sg * 7.39, -8.58], [sg * 7.6, -5.35]];
        for (j = 0; j < 30; j++) {
          aa = rr(0, TAU); rd = rr(0.4, 2.8);
          var tx = cx + Math.cos(aa) * rd, tz = cz + Math.sin(aa) * rd;
          if (spots.some(function (p) { return Math.hypot(tx - p[0], tz - p[1]) < 0.6; })) continue;
          if (Math.hypot(tx, tz) < 7.4) continue;
          SC.tuft.push([tx, ty, tz, rr(0.28, 0.52), 0, rr(0, 6), 0]);
          if (j % 2) SC.flowerPink.push([tx + 0.15, ty, tz + 0.1, rr(0.8, 1.2), 0, rr(0, 6), 0]);
          else if (j % 3 === 0) SC.flowerGold.push([tx - 0.15, ty, tz + 0.1, rr(0.7, 1.0), 0, rr(0, 6), 0]);
        }
      });

      // estandartes vermelhões no fundo da arena (z < -3,4), emoldurando o círculo
      [-1, 1].forEach(function (sg) {
        var px = sg * 2.9, pz = -6.15;
        b.put('stone', BOX, px, 0.1, pz, 0, 0, 0, 0.6, 0.2, 0.6);
        b.put('stone', BOX, px, 0.27, pz, 0, 0, 0, 0.42, 0.16, 0.42);
        b.put('dark', CYL8, px, 2.05, pz, 0, 0, 0, 0.06, 3.8, 0.06);
        b.put('gold', CYL8, px, 0.5, pz, 0, 0, 0, 0.085, 0.1, 0.085);
        b.put('dark', BOX, px - sg * 0.5, 3.62, pz, 0, 0, 0, 1.06, 0.07, 0.07);
        b.put('gold', SPH, px, 3.99, pz, 0, 0, 0, 0.1);
        b.put('gold', CONE6, px, 4.2, pz, 0, 0, 0, 0.065, 0.32, 0.065);
        b.put('gold', SPH, px - sg * 1.04, 3.62, pz, 0, 0, 0, 0.06);
        blob(b, px, 0.012, pz, 1.2, 1.2);
        var fg = new THREE.PlaneGeometry(0.9, 2.7, 2, 9);
        fg.translate(-sg * 0.45, -1.35, 0);
        var flag = new THREE.Mesh(fg, bannerMat);
        flag.position.set(px - sg * 0.08, 3.58, pz);
        flag.frustumCulled = false;
        flag.userData.phase = rr(0, 6);
        root.add(flag); banners.push(flag); animated.push(flag);
      });

      // postes baixos com corda sagrada no arco do fundo (vazados: não tampam o lago)
      var posts = [];
      for (i = 0; i < 8; i++) {
        a = (-42 + i * 12) * PI / 180; x = Math.sin(a) * 6.92; z = -Math.cos(a) * 6.92;
        b.put('col', CYL8, x, 0.3, z, 0, 0, 0, 0.06, 0.6, 0.06);
        b.put('gold', SPH, x, 0.64, z, 0, 0, 0, 0.085);
        posts.push(new THREE.Vector3(x, 0.52, z));
      }
      for (i = 0; i < 7; i++) {
        var mid = posts[i].clone().lerp(posts[i + 1], 0.5); mid.y = 0.24;
        b.put('rope', new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(posts[i], mid, posts[i + 1]), 8, 0.024, 4), 0, 0, 0);
      }

      // lanternas, espadas, tufos e flores só na borda/fundo
      [[-6.8, -0.6], [6.8, -0.6], [-5.83, -3.5], [5.83, -3.5]].forEach(function (p) {
        SC.lantern.push([p[0], 0, p[1], 0.38, 0, rr(0, 6), 0]);
        blob(b, p[0], 0.012, p[1], 1.3, 1.3);
      });
      [[-6.5, -2.0, 0.34], [6.5, -2.0, 0.34], [-5.13, -4.46, 0.4], [5.13, -4.46, 0.4]].forEach(function (p) {
        SC.sword.push([p[0], -0.15, p[1], p[2], rr(-0.14, 0.14), rr(0, 6), rr(-0.14, 0.14)]);
        blob(b, p[0], 0.012, p[1], 0.8, 0.8);
      });
      var avoid = [[6.8, -0.6], [-6.8, -0.6], [5.83, -3.5], [-5.83, -3.5], [6.5, -2], [-6.5, -2], [5.13, -4.46], [-5.13, -4.46], [2.9, -6.15], [-2.9, -6.15]];
      for (i = 0; i < 190; i++) {
        a = rr(0, TAU);
        var dd = rr(5.6, 6.98);
        x = Math.cos(a) * dd; z = Math.sin(a) * dd;
        if (Math.abs(x) < 6.0 && z > -4.3) continue;   // corredor da luta com folga
        if (avoid.some(function (p) { return Math.hypot(x - p[0], z - p[1]) < 0.55; })) continue;
        SC.tuft.push([x, 0, z, rr(0.18, 0.36), 0, rr(0, 6), 0]);
        if (i % 2 === 0) SC.flowerPink.push([x + rr(-0.12, 0.12), 0, z + rr(-0.12, 0.12), rr(0.65, 1.0), 0, rr(0, 6), 0]);
        else if (i % 5 === 0) SC.flowerViolet.push([x, 0, z + 0.1, rr(0.6, 0.9), 0, rr(0, 6), 0]);
        if (i % 9 === 0) SC.boulder.push([x, 0, z, rr(0.16, 0.3), rr(0, 3), rr(0, 3), 0]);
      }
      // primeiro plano baixo nas pontas: dá parallax e fica fora da área andável
      [[-6.55, 1.5, 0.26], [6.6, 1.4, 0.26], [-6.45, 2.35, 0.2], [6.45, 2.3, 0.2]].forEach(function (p) {
        SC.bush.push([p[0], 0, p[1], p[2], 0, rr(0, 6), 0]);
        SC.flowerPink.push([p[0] + 0.05, 0.02, p[1] + 0.32, 0.8, 0, 0, 0]);
      });
      // cachoeiras laterais que caem no lago
      [-1, 1].forEach(function (sg) {
        waterfall(b, sg * 7.45, -3.62, -1.0, 1.15, 7.3, sg * (PI / 2 - 0.5));
      });
    })();

    // ---------- lago, vale e montanhas ----------
    function terrainH(x, z) {
      var d = Math.hypot(x * 0.9, (z + 52) * 0.5), m = smooth(18, 70, d);
      return -8.4 + m * m * 15 + (Math.sin(x * 0.055) * Math.cos(z * 0.05) * 1.3 + Math.sin(x * 0.13 + z * 0.09) * 0.5) * (0.35 + m) +
        Math.max(0, -z - 52) * 0.09 * smooth(26, 60, Math.abs(x)) - 5 * smooth(-36, -8, z);
    }
    var glintMat;
    (function buildValley() {
      var geo = new THREE.PlaneGeometry(190, 132, 64, 40);
      geo.rotateX(-PI / 2);
      var p = geo.attributes.position, col = new Float32Array(p.count * 3);
      var c = new THREE.Color(), ca = new THREE.Color(0x23702c), cb = new THREE.Color(0x5fae3a),
        cr = new THREE.Color(0x75705f), cs = new THREE.Color(0xb09a62), cd = new THREE.Color(0x1a5230);
      var i, x, z, y, h, r, base;
      for (i = 0; i < p.count; i++) {
        x = p.getX(i); z = p.getZ(i) - 56; y = terrainH(x, z);
        p.setY(i, y); p.setZ(i, z);
        c.copy(ca).lerp(cb, smooth(-6, 9, y) * 0.8 + hs(x, z) * 0.25);
        c.lerp(cd, smooth(0.25, 0.9, Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.13)) * 0.6);   // manchas de floresta
        c.lerp(cr, smooth(6, 17, y + hs(z, x) * 5));
        if (y < -6.7) c.lerp(cs, 0.72);                                                        // margem de areia
        col.set([c.r, c.g, c.b], i * 3);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.computeVertexNormals();
      var terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
      terrain.frustumCulled = false;
      root.add(terrain);
      var water = new THREE.Mesh(new THREE.PlaneGeometry(190, 132), basic(0x3f9ed6, { map: waterTex, transparent: true, depthWrite: false, opacity: 0.92 }));
      water.rotation.x = -PI / 2; water.position.set(0, WATER_Y, -56); water.frustumCulled = false; water.renderOrder = RO.water;
      root.add(water);
      glintMat = basic(0xffffff, { map: glintTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4, fog: false });
      var glint = new THREE.Mesh(new THREE.PlaneGeometry(96, 58), glintMat);
      glint.rotation.x = -PI / 2; glint.position.set(0, WATER_Y + 0.05, -90); glint.frustumCulled = false; glint.renderOrder = RO.glint;
      root.add(glint);
      var b = rootBucket;
      for (i = 0; i < 16; i++) {   // cordilheira distante, azul (perspectiva aérea)
        x = -170 + i * 22.6 + rr(-6, 6); z = rr(-134, -124); h = rr(24, 38); r = rr(18, 27);
        b.put('haze', peak(r, h, 11, 4, 0.18, rr(0, 6)), x, h / 2 - 12, z, 0, rr(0, 3), 0);
      }
      for (i = 0; i < 14; i++) {   // serra intermediária azul-petróleo, mais baixa atrás do círculo
        x = -118 + i * 18.2 + rr(-5, 5); z = rr(-116, -106); h = rr(17, 27) * (Math.abs(x) < 24 ? 0.72 : 1); r = rr(12, 19);
        b.put('ridge', peak(r, h, 11, 4, 0.2, rr(0, 6)), x, h / 2 - 10, z, 0, rr(0, 3), 0);
      }
      for (i = 0; i < 26; i++) {   // picos verdes saindo do lago; centro aberto para a água aparecer
        x = -84 + i * (168 / 25) + rr(-3, 3); z = rr(-92, -64);
        if (Math.abs(x) < 30) continue;
        h = rr(17, 29); r = rr(8, 15); base = terrainH(x, z) - 2.5;
        var fallHere = i % 3 === 1 && Math.abs(x) < 66;
        b.put(i % 3 === 0 ? 'rock' : (i % 3 === 1 ? 'mtn' : 'leaf2'), peak(r, h, 12, 5, fallHere ? 0.05 : 0.2, rr(0, 6)), x, base + h / 2, z, 0, fallHere ? 0 : rr(0, 3), 0);
        if (fallHere) {   // cachoeira acompanhando a encosta
          var f1 = rr(0.45, 0.62), f0 = 0.12, fm = (f0 + f1) / 2, L = (f1 - f0) * Math.sqrt(h * h + r * r), ww = rr(1.8, 2.8);
          b.put('waterfall', PLANE, x, base + fm * h, z + r * (1 - fm) * 1.06 + 0.7, -Math.atan2(r, h), 0, 0, ww, L, 1);
          b.put('mist', PLANE, x, base + f0 * h + 1.6, z + r * 1.0 + 1.4, 0, 0, 0, ww * 2.6, ww * 1.3, 1);
        }
      }
      [[-46, -52, 17], [47, -53, 18], [-60, -60, 21], [61, -62, 22]].forEach(function (q) {
        b.put('mtn', peak(q[2] * 0.66, q[2], 12, 5, 0.18, q[2]), q[0], terrainH(q[0], q[1]) + q[2] / 2 - 2, q[1], 0, rr(0, 3), 0);
      });
      function shore(px, pz) { return Math.max(terrainH(px, pz), WATER_Y - 0.1); }
      [[-42, -64, 1.5, 2], [43, -66, 1.5, 3], [-22, -86, 1.6, 2], [23, -90, 1.7, 3]].forEach(function (q) {
        pagoda(b, q[0], shore(q[0], q[1]) + 0.7, q[1], q[2], q[3], rr(-0.4, 0.4));
      });
      torii(b, -15, WATER_Y - 0.2, -74, 2.5, 0.18);   // torii dentro do lago, visíveis na luta
      torii(b, 15.5, WATER_Y - 0.2, -76, 2.5, -0.18);
      torii(b, -31, shore(-31, -58), -58, 1.5, 0.3);
      torii(b, 32, shore(32, -59), -59, 1.5, -0.3);
      function scatter(n, list, s0, s1, yOff, tilt) {
        var tries = 0, added = 0, sx, sz, sy;
        while (added < n && tries++ < n * 30) {
          sx = rr(-78, 78); sz = rr(-104, -34); sy = terrainH(sx, sz);
          if (sy < -6.9) continue;
          list.push([sx, sy + yOff, sz, rr(s0, s1), tilt ? rr(-tilt, tilt) : 0, rr(0, 6.28), tilt ? rr(-tilt, tilt) : 0]);
          added++;
        }
      }
      var flowers = [];
      scatter(190, SC.pine, 0.5, 1.0, -0.15);
      scatter(110, SC.bush, 0.8, 1.8, 0);
      scatter(60, flowers, 1.2, 2.0, 0.05);
      scatter(90, SC.tuft, 0.8, 1.4, 0);
      scatter(60, SC.boulder, 0.7, 2.0, -0.1);
      scatter(16, SC.lantern, 0.6, 0.9, 0);
      scatter(18, SC.sword, 0.5, 0.95, -0.2, 0.3);
      flowers.forEach(function (q, n) { SC[['flowerPink', 'flowerGold', 'flowerViolet'][n % 3]].push(q); });
    })();

    // ---------- ilhas flutuantes com pagodes ----------
    var ISLANDS = [], bobBuckets = [new Bucket(), new Bucket()];
    function island(x, y, z, r, opts) {   // opts.bob: 1 ou 2 = grupo flutuante
      opts = opts || {};
      ISLANDS.push([x, y, z, r]);
      var bob = opts.bob || 0, b = new Bucket(), i, a, d, len, cs;
      var ps = opts.pagoda || 0, pry = opts.ry || 0, occ = [];
      function under(dd) { return r * 1.6 * (1 - Math.pow(dd, 1.39)); }   // altura da rocha no raio dd
      b.put('rock', crag(r, r * 1.6, 22, 7, rr(0, 6)), 0, -r * 0.8 - 0.35, 0);
      a = rr(0, TAU);
      b.put('rockDark', crag(r * 0.5, r * 1.15, 12, 5, rr(0, 6)), Math.cos(a) * r * 0.38, -0.8 - r * 0.575, Math.sin(a) * r * 0.38);
      a += rr(1.8, 2.6);
      b.put('rockDark', crag(r * 0.36, r * 0.9, 10, 5, rr(0, 6)), Math.cos(a) * r * 0.5, -0.8 - r * 0.45, Math.sin(a) * r * 0.5);
      b.put('soil', jitter(new THREE.CylinderGeometry(r * 0.99, r * 0.9, 0.45, 20), r * 0.035), 0, -0.78, 0);
      b.put('grass', jitter(new THREE.CylinderGeometry(r * 0.97, r * 0.99, 0.6, 22), r * 0.03), 0, -0.3, 0);
      b.put('stone', new THREE.TorusGeometry(r * 0.97, 0.06, 6, 40), 0, -0.02, 0, PI / 2);
      for (i = 0; i < Math.ceil(r * 1.2); i++) {
        a = rr(0, TAU); d = rr(0.2, 0.8) * r;
        var ms = rr(0.5, 1.3);
        b.put('grass2', ICO1, Math.cos(a) * d, -0.02, Math.sin(a) * d, 0, rr(0, 3), 0, ms, 0.1, ms * rr(0.7, 1.2));
      }
      for (i = 0; i < Math.ceil(r * 1.1); i++) {
        a = rr(0, TAU); d = rr(0.35, 0.8); len = rr(1, r * 0.55);
        b.put('rockDark', DOWN5, Math.cos(a) * r * d, -0.2 - under(d) - len / 2 + 0.3, Math.sin(a) * r * d, 0, rr(0, 3), 0, rr(0.18, 0.45), len, rr(0.18, 0.45));
      }
      for (i = 0; i < Math.ceil(r * 1.8); i++) {
        a = rr(0, TAU); len = rr(1, r * 0.6);
        b.put('vine', CYL5, Math.cos(a) * r, -0.25 - len / 2, Math.sin(a) * r, 0, 0, 0, 0.035, len, 0.035);
        b.put('leaf2', ICO0, Math.cos(a) * r, -0.25 - len, Math.sin(a) * r, 0, a, 0, 0.13);
      }
      for (i = 0; i < Math.ceil(r * 2.4); i++) {
        a = rr(0, TAU); len = rr(0.3, 0.9);
        b.put('moss', DOWN5, Math.cos(a) * r * 0.95, -0.5 - len / 2, Math.sin(a) * r * 0.95, 0, rr(0, 3), 0, rr(0.22, 0.45), len, rr(0.22, 0.45));
      }
      for (i = 0; i < 5; i++) {
        a = rr(0.3, PI - 0.3); d = rr(0.45, 0.85); cs = rr(0.16, 0.34);
        b.put('crystal', OCTA, Math.cos(a) * r * d, -0.35 - under(d), Math.sin(a) * r * d, 0, rr(0, 3), rr(-0.4, 0.4), cs, cs * 2, cs);
      }
      function inPagoda(px, pz, m) {
        if (!ps) return false;
        var c = Math.cos(pry), s = Math.sin(pry), lx = px * c - pz * s, lz = px * s + pz * c;
        return Math.abs(lx) < 3.4 * ps + (m || 0) && Math.abs(lz) < 3.7 * ps + (m || 0);
      }
      function free(px, pz, m) {
        if (inPagoda(px, pz, m)) return false;
        for (var o = 0; o < occ.length; o++) if (Math.hypot(px - occ[o][0], pz - occ[o][1]) < occ[o][2] + m) return false;
        return true;
      }
      if (ps) {
        b.put('stone', new THREE.CylinderGeometry(r * 0.56, r * 0.58, 0.22, 18), 0, 0.08, 0);
        blob(b, 0, 0.015, 0, 8.2 * ps, 7.2 * ps, pry);
        pagoda(b, 0, 0.16, 0, ps, opts.tiers || 2, pry);
        for (d = 3.95 * ps + 0.25; d < 0.88 * r; d += 0.72) {   // lajes da escada até a borda
          var gx = Math.sin(pry) * d, gz = Math.cos(pry) * d;
          b.put('stone', CYL8, gx + rr(-0.08, 0.08), 0.02, gz, 0, rr(0, 3), 0, 0.42, 0.06, 0.32);
          occ.push([gx, gz, 0.42]);
        }
      }
      if (opts.cherry) {   // cerejeira ao lado do pagode, sem atravessar o telhado
        var cs2 = rr(0.85, 1.1), cx2, cz2;
        if (ps) {
          var lx = (opts.cherry < 0 ? -1 : 1) * 0.86 * r, lz = rr(0, 0.18) * r;
          cs2 = Math.max(0.55, Math.min(cs2, (0.88 * r - 3.35 * ps) / 1.15));
          cx2 = lx * Math.cos(pry) + lz * Math.sin(pry); cz2 = -lx * Math.sin(pry) + lz * Math.cos(pry);
        } else { a = rr(0, TAU); cx2 = Math.cos(a) * r * 0.3; cz2 = Math.sin(a) * r * 0.3; cs2 *= 0.85; }
        cherry(b, cx2, 0, cz2, cs2, rr(0, TAU));
        blob(b, cx2, 0.015, cz2, 2.8 * cs2, 2.6 * cs2);
        occ.push([cx2, cz2, 1.4 * cs2]);
      }
      if (r > 3.8) {
        [[0.72, 0.35, 0.7], [0.62, -0.7, -0.35]].forEach(function (sp) {
          for (var tt = 0; tt < 16; tt++) {
            var sx = rr(-0.65, 0.65) * r, sz = rr(sp[1], sp[2]) * r;
            if (Math.hypot(sx, sz) > 0.86 * r || !free(sx, sz, 0.6)) continue;
            stele(b, sx, 0, sz, sp[0], rr(-0.5, 0.5));
            blob(b, sx, 0.015, sz, 1.2 * sp[0], 1.1 * sp[0]);
            occ.push([sx, sz, 0.6]);
            break;
          }
        });
      }
      function local(n, s0, s1, yOff, m) {
        var list = [], tries = 0, aa, dd, px, pz;
        while (list.length < n && tries++ < n * 30) {
          aa = rr(0, TAU); dd = rr(0.16, 0.92) * r; px = Math.cos(aa) * dd; pz = Math.sin(aa) * dd;
          if (!free(px, pz, m)) continue;
          list.push([px, yOff, pz, rr(s0, s1), 0, rr(0, 6.28), 0]);
        }
        return list;
      }
      function scat(type, list) {
        if (!list.length) return;
        if (bob) putScatter(b, type, list);
        else list.forEach(function (q) { SC[type].push([q[0] + x, q[1] + y, q[2] + z, q[3], q[4], q[5], q[6]]); });
      }
      var pines = local(Math.round(r * 0.95), 0.32, 0.56, -0.1, 0.6);
      pines.forEach(function (q) { occ.push([q[0], q[2], 1.7 * q[3]]); });
      scat('pine', pines);
      var lan = local(bob ? 1 : 3, 0.34, 0.46, 0, 0.5);
      lan.forEach(function (q) { occ.push([q[0], q[2], 0.5]); });
      scat('lantern', lan);
      scat('bush', local(Math.round(r * 1.5), 0.35, 0.7, 0, 0.45));
      scat('flowerPink', local(Math.round(r * (bob ? 0.8 : 2)), 0.9, 1.4, 0.03, 0));
      scat('tuft', local(Math.round(r * (bob ? 1.5 : 3.6)), 0.32, 0.65, 0, 0));
      scat('boulder', local(Math.round(r * 0.55), 0.25, 0.6, 0, 0.3));
      if (!bob) {
        var swordList = local(Math.round(r * 0.4), 0.24, 0.42, -0.12, 0.4);
        swordList.forEach(function (q) { q[4] = rr(-0.28, 0.28); q[6] = rr(-0.28, 0.28); });
        scat('sword', swordList);
      }
      (opts.waterfalls || []).forEach(function (ang) {   // lado da frente, visível; ilhas fixas caem no lago
        var wh = bob ? r * 1.7 + 4 : y - WATER_Y + 0.1;
        waterfall(b, Math.cos(ang) * (r + 0.06), -wh / 2 + 0.1, Math.sin(ang) * (r + 0.06), r * 0.3, wh, PI / 2 - ang);
      });
      if (!bob && r > 4) blob(b, 0, WATER_Y - y + 0.08, 0, r * 2.4, r * 2.4);
      b.moveInto(bob ? bobBuckets[bob - 1] : rootBucket, x, y, z);
    }
    // Alturas pensadas para a câmera de luta: templo central à frente do círculo,
    // templos laterais nos terços da tela, ilhas pequenas altas entre eles.
    island(-9.8, 0.9, -19, 4.4, { pagoda: 0.78, tiers: 2, ry: 0.32, cherry: 1, waterfalls: [2.3, 0.95] });
    island(9.9, 0.7, -18.5, 4.6, { pagoda: 0.8, tiers: 2, ry: -0.3, cherry: -1, waterfalls: [2.2, 0.85] });
    island(0, 0.2, -26, 4.1, { pagoda: 0.56, tiers: 3, ry: 0.0, cherry: 1, waterfalls: [2.35, 0.8] });
    island(-20, 6.6, -30, 2.5, { pagoda: 0.5, tiers: 1, ry: 0.6, bob: 1, waterfalls: [1.5] });
    island(20.5, 7.2, -32, 2.7, { pagoda: 0.5, tiers: 2, ry: -0.5, bob: 2, waterfalls: [1.6] });
    island(-10.8, 8.6, -41, 1.9, { cherry: 1, bob: 2, waterfalls: [1.3] });
    island(10.4, 9.3, -42, 2.1, { cherry: 1, bob: 1, waterfalls: [1.8] });
    island(-26, 1.2, -36, 3.3, { pagoda: 0.66, tiers: 2, ry: 0.4, waterfalls: [1.4] });
    island(27, 1.8, -38, 3.6, { pagoda: 0.7, tiers: 2, ry: -0.45, cherry: -1, waterfalls: [1.7] });
    bobBuckets.forEach(function (bk, n) {
      var g = new THREE.Group();
      root.add(g); bk.flush(g);
      g.userData.baseY = 0; g.userData.phase = n * 2.3;
      bobbing.push(g); animated.push(g);
    });

    // pontes de corda: tábuas, corrimão, cordas de sustentação (balançam) e postes (fixos)
    var bridgeBucket = new Bucket(), bridgeGroup = new THREE.Group();
    function bridge(a, b2, sag) {
      var p0 = new THREE.Vector3(a.x, a.y, a.z), p1 = new THREE.Vector3(b2.x, b2.y, b2.z);
      var n = Math.floor(p0.distanceTo(p1) / 0.4), dir = p1.clone().sub(p0).normalize();
      var side = new THREE.Vector3(dir.z, 0, -dir.x).normalize(), ry = Math.atan2(dir.x, dir.z);
      var rails = [[], [], [], []], i, t, pos, up = new THREE.Vector3(0, 0.66, 0), low = new THREE.Vector3(0, -0.06, 0);
      for (i = 0; i <= n; i++) {
        t = i / n;
        pos = p0.clone().lerp(p1, t); pos.y -= Math.sin(t * PI) * sag;
        bridgeBucket.put('wood', BOX, pos.x, pos.y, pos.z, rr(-0.04, 0.04), ry + rr(-0.06, 0.06), 0, rr(1.12, 1.28), 0.1, 0.3);
        rails[0].push(pos.clone().addScaledVector(side, 0.6).add(up));
        rails[1].push(pos.clone().addScaledVector(side, -0.6).add(up));
        rails[2].push(pos.clone().addScaledVector(side, 0.52).add(low));
        rails[3].push(pos.clone().addScaledVector(side, -0.52).add(low));
        if (i % 2 === 0) [0.6, -0.6].forEach(function (off) {
          var pp = pos.clone().addScaledVector(side, off);
          bridgeBucket.put('rope', CYL5, pp.x, pp.y + 0.33, pp.z, 0, 0, 0, 0.026, 0.66, 0.026);
        });
      }
      rails.forEach(function (pts, k) {
        bridgeBucket.put('rope', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, k < 2 ? 0.048 : 0.034, k < 2 ? 5 : 4), 0, 0, 0);
      });
      [p0, p1].forEach(function (pe) {
        [0.66, -0.66].forEach(function (off) {
          var pp = pe.clone().addScaledVector(side, off);
          rootBucket.put('col', CYL8, pp.x, pp.y + 0.25, pp.z, 0, 0, 0, 0.1, 1.25, 0.1);
          rootBucket.put('rope', CYL8, pp.x, pp.y + 0.62, pp.z, 0, 0, 0, 0.13, 0.17, 0.13);
          rootBucket.put('gold', SPH, pp.x, pp.y + 0.94, pp.z, 0, 0, 0, 0.12);
        });
      });
    }
    bridge({ x: -6.6, y: 1.05, z: -21.3 }, { x: -3.05, y: 0.35, z: -23.8 }, 0.45);
    bridge({ x: 6.6, y: 0.85, z: -21.0 }, { x: 3.05, y: 0.35, z: -23.8 }, 0.45);
    root.add(bridgeGroup); bridgeBucket.flush(bridgeGroup); animated.push(bridgeGroup);
    // ---------- círculo gigante de runas ying-yang ----------
    function ringTexture(r0, n, start, blue) {
      var MAIN = blue ? '#58c4ff' : '#ffc43c', DEEP = blue ? 'rgba(30,140,255,.8)' : 'rgba(255,150,10,.8)';
      return canvasTex(768, 768, function (g) {
        var R0 = r0 * 512, R1 = 512, i, a, mid = (R0 + R1) / 2, s = (R1 - R0) * 0.29, gr;
        g.scale(0.75, 0.75);
        g.fillStyle = '#10182c'; g.fillRect(0, 0, 1024, 1024);
        g.translate(512, 512);
        gr = g.createRadialGradient(0, 0, R0, 0, 0, R1);   // chanfro: bordas escuras, meio mais claro
        gr.addColorStop(0, '#0a1020'); gr.addColorStop(0.2, '#182440'); gr.addColorStop(0.5, '#22325a');
        gr.addColorStop(0.8, '#182440'); gr.addColorStop(1, '#0a1020');
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R1, 0, TAU); g.arc(0, 0, R0 - 4, 0, TAU, true); g.fill();
        for (i = 0; i < 700; i++) {
          a = rr(0, TAU); var d = rr(R0, R1);
          g.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.12)';
          g.fillRect(Math.cos(a) * d, Math.sin(a) * d, rr(2, 6), rr(2, 6));
        }
        g.lineWidth = 3;                                   // juntas entre os blocos do anel
        for (i = 0; i < n; i++) {
          a = (i + 0.5) / n * TAU - PI / 2;
          g.strokeStyle = 'rgba(0,0,0,.6)';
          g.beginPath(); g.moveTo(Math.cos(a) * (R0 + 16), Math.sin(a) * (R0 + 16)); g.lineTo(Math.cos(a) * (R1 - 16), Math.sin(a) * (R1 - 16)); g.stroke();
        }
        g.strokeStyle = '#f0b43a';
        [[R1 - 8, 9, 1], [R0 + 8, 9, 1]].forEach(function (q) {
          g.lineWidth = q[1]; g.globalAlpha = q[2]; g.beginPath(); g.arc(0, 0, q[0], 0, TAU); g.stroke();
        });
        g.globalAlpha = 1; g.lineCap = 'round'; g.lineJoin = 'round';
        for (i = 0; i < n; i++) {
          g.save(); g.rotate(i / n * TAU);
          g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 14; drawGlyph(g, 2, -mid + 2, s, start + i);
          g.shadowColor = DEEP; g.shadowBlur = 10;
          g.strokeStyle = MAIN; g.lineWidth = 9; drawGlyph(g, 0, -mid, s, start + i);
          g.shadowBlur = 0; g.restore();
        }
      }, { clamp: true, aniso: 4 });
    }
    function yingYangTexture() {
      return canvasTex(768, 768, function (g) {
        var i, a, d;
        g.scale(0.75, 0.75);
        g.translate(512, 512); g.lineCap = 'round'; g.lineJoin = 'round';
        function runesRing(col, glow) {
          g.strokeStyle = col; g.shadowColor = glow; g.shadowBlur = 8; g.lineWidth = 9;
          for (var i2 = 0; i2 < 20; i2++) { g.save(); g.rotate(i2 / 20 * TAU); drawGlyph(g, 0, -416, 32, i2 * 5 + 3); g.restore(); }
          g.lineWidth = 5;
          [464, 368].forEach(function (r) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); });
          g.shadowBlur = 0;
        }
        var lg = g.createRadialGradient(120, -160, 40, 0, 0, 520);
        lg.addColorStop(0, '#e6e4d8'); lg.addColorStop(1, '#b4bac0');
        g.fillStyle = lg; g.beginPath(); g.arc(0, 0, 500, 0, TAU); g.fill();
        for (i = 0; i < 500; i++) {   // veios discretos da pedra clara
          a = rr(0, TAU); d = Math.sqrt(rnd()) * 490;
          g.fillStyle = i % 2 ? 'rgba(96,110,126,.14)' : 'rgba(255,255,255,.12)';
          g.fillRect(Math.cos(a) * d, Math.sin(a) * d, rr(3, 14), rr(1, 3));
        }
        runesRing('#b87a10', 'rgba(230,160,40,.5)');                // runas douradas no lado claro
        g.save(); yyPath(g, 0, 0, 500); g.clip();
        var dg = g.createRadialGradient(-120, 160, 40, 0, 0, 520);
        dg.addColorStop(0, '#1b2740'); dg.addColorStop(1, '#090e1a');
        g.fillStyle = dg; g.fillRect(-512, -512, 1024, 1024);
        runesRing('#4cbcff', 'rgba(40,140,255,.8)');                // runas azuis no lado escuro
        g.restore();
        g.fillStyle = '#dcdcd2'; g.beginPath(); g.arc(0, -250, 72, 0, TAU); g.fill();
        g.fillStyle = '#10172a'; g.beginPath(); g.arc(0, 250, 72, 0, TAU); g.fill();
        g.lineWidth = 9; g.strokeStyle = '#e0a42c'; g.beginPath(); g.arc(0, -250, 75, 0, TAU); g.stroke();
        g.strokeStyle = '#4cbcff'; g.beginPath(); g.arc(0, 250, 75, 0, TAU); g.stroke();
        function seam() { g.beginPath(); g.arc(0, -250, 250, PI * 1.5, PI / 2, false); g.arc(0, 250, 250, PI * 1.5, PI / 2, true); g.stroke(); }
        g.strokeStyle = 'rgba(20,12,4,.6)'; g.lineWidth = 17; seam();
        g.strokeStyle = '#e0a42c'; g.lineWidth = 11; seam();
        g.strokeStyle = '#ffdc84'; g.lineWidth = 3; seam();
        g.strokeStyle = '#e0a42c'; g.lineWidth = 18; g.beginPath(); g.arc(0, 0, 500, 0, TAU); g.stroke();
      }, { clamp: true, aniso: 4 });
    }
    var ringGroup = new THREE.Group();
    ringGroup.position.set(0, 5.8, RING_Z);
    ringGroup.scale.setScalar(0.69);
    ringGroup.rotation.x = 0.03;
    root.add(ringGroup); animated.push(ringGroup);
    function ringLayer(ro, ri, depth, tex) {
      var layer = new THREE.Group(), shape = new THREE.Shape(), hole = new THREE.Path(), bev = 0.14;
      shape.absarc(0, 0, ro, 0, TAU, false);
      hole.absarc(0, 0, ri, 0, TAU, true);
      shape.holes.push(hole);
      var geo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: bev, bevelSize: 0.1, bevelSegments: 1, curveSegments: 56 });
      geo.translate(0, 0, -depth / 2);
      var body = new THREE.Mesh(geo, MATS.ringStone);
      body.frustumCulled = false; layer.add(body);
      // coroa opaca: mesma arte, sem gastar mistura de transparência no celular
      var face = new THREE.Mesh(new THREE.RingGeometry(ri, ro, 80, 1), basic(0xffffff, { map: tex, fog: false }));
      face.position.z = depth / 2 + bev + 0.03; face.frustumCulled = false; layer.add(face);
      ringGroup.add(layer); animated.push(layer);
      return layer;
    }
    var ringA = ringLayer(11, 8.9, 1, ringTexture(0.809, 28, 0, false));
    var ringB = ringLayer(8.5, 6.5, 0.9, ringTexture(0.765, 22, 11, true));
    var yingYangDisc = new THREE.Group();
    var discBody = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 0.75, 56).rotateX(PI / 2), MATS.ringStone);
    discBody.frustumCulled = false; yingYangDisc.add(discBody);
    var discFace = new THREE.Mesh(new THREE.CircleGeometry(5.88, 64), basic(0xffffff, { map: yingYangTexture(), fog: false }));
    discFace.position.z = 0.4; discFace.frustumCulled = false; yingYangDisc.add(discFace);
    ringGroup.add(yingYangDisc); animated.push(yingYangDisc);
    var ringBucket = new Bucket();   // aros, nós, contas, cristais e braçadeiras: 3 draw calls
    [[11.12, 0.17, 0], [11.12, 0.08, 0.62], [8.75, 0.16, 0], [6.25, 0.16, 0], [5.95, 0.1, 0.4]].forEach(function (q) {
      ringBucket.put('goldSky', new THREE.TorusGeometry(q[0], q[1], 6, 80), 0, 0, q[2]);
    });
    for (var ni = 0; ni < 8; ni++) {
      var na = ni * PI / 4, ncx = Math.cos(na), nsx = Math.sin(na);
      ringBucket.put('goldSky', SPH, ncx * 11.12, nsx * 11.12, 0, 0, 0, 0, ni % 2 ? 0.3 : 0.46);
      if (ni % 2 === 0) {
        ringBucket.put('goldSky', CONE6, ncx * 11.85, nsx * 11.85, 0, 0, 0, na - PI / 2, 0.28, 1.0, 0.28);   // pontas nobres
        ringBucket.put('goldSky', new THREE.TorusGeometry(0.46, 0.09, 6, 16), ncx * 11.12, nsx * 11.12, 0.3);
        ringBucket.put('crystalSky', OCTA, ncx * 11.12, nsx * 11.12, 0.5, 0, 0, na, 0.26, 0.26, 0.18);
        ringBucket.put('goldSky', SPH, ncx * 8.75, nsx * 8.75, 0, 0, 0, 0, 0.5);
        ringBucket.put('crystalSky', OCTA, ncx * 8.75, nsx * 8.75, 0.5, 0, 0, na, 0.24, 0.24, 0.16);
        ringBucket.put('ringStone', BOX, ncx * 7.5, nsx * 7.5, 0, 0, 0, na, 2.75, 0.34, 1.5);
        ringBucket.put('goldSky', BOX, ncx * 7.5, nsx * 7.5, 0.76, 0, 0, na, 2.4, 0.1, 0.05);
        ringBucket.put('goldSky', BOX, ncx * 6.3, nsx * 6.3, 0, 0, 0, na, 0.12, 0.42, 1.56);
      }
    }
    ringBucket.flush(ringGroup);
    var ringGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: rayTex, color: 0x3f9cff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    ringGlow.material.toneMapped = false;
    ringGlow.scale.set(42, 42, 1); ringGlow.position.z = -1.2; ringGlow.renderOrder = RO.ringGlow;
    ringGroup.add(ringGlow);
    var ringHalo = new THREE.Mesh(new THREE.CircleGeometry(11, 56), basic(0x3f9cff, { transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    ringHalo.position.z = -0.45; ringHalo.frustumCulled = false; ringHalo.renderOrder = RO.ringHalo;
    ringGroup.add(ringHalo);
    var swirl = (function () {   // duas espirais (fio + halo) em um único draw call
      var geos = [], cols = [];
      [[0x4cb4ff, 0], [0xffbe3c, PI]].forEach(function (k) {
        var pts = [], i, t, a;
        for (i = 0; i <= 80; i++) {
          t = i / 80; a = t * PI * 3 + k[1];
          pts.push(new THREE.Vector3(Math.cos(a) * (12.7 - t * 1.5), Math.sin(a) * (12.7 - t * 1.5), Math.sin(t * 9 + k[1]) * 1.5));
        }
        var curve = new THREE.CatmullRomCurve3(pts);
        [[0.08, 0.6], [0.24, 0.16]].forEach(function (w) {
          geos.push(new THREE.TubeGeometry(curve, 110, w[0], 5));
          cols.push(new THREE.Color(k[0]).multiplyScalar(w[1]));
        });
      });
      var m = new THREE.Mesh(mergeList(geos, null, cols), basic(0xffffff, { vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      m.frustumCulled = false; m.renderOrder = RO.swirl;
      return m;
    })();
    ringGroup.add(swirl); animated.push(swirl);

    // única luz própria do cenário: o círculo recortando templos e ilhas em azul
    var ringLight = new THREE.PointLight(0x7cc4ff, 46, 52, 1.8);
    ringLight.position.set(0, 7.5, -34); root.add(ringLight);

    // ---------- pedras de runa flutuantes (1 draw call) ----------
    var STONES = [], tries = 0;
    while (STONES.length < 22 && tries++ < 800) {
      var sx = rr(-27, 27), sy = rr(1.8, 11), sz = rr(-44, -13);
      if (Math.abs(sx) / (5.4 - sz) < 0.2) continue;   // deixa o círculo e o templo central livres
      if (ISLANDS.some(function (q) { return Math.hypot(sx - q[0], sz - q[2]) < q[3] + 1.6 && sy > q[1] - q[3] * 1.7 - 1.2 && sy < q[1] + 8; })) continue;
      STONES.push({ x: sx, y: sy, z: sz, rx: rr(-0.4, 0.4), ry: rr(0, 6), rz: rr(-0.4, 0.4), s: rr(0.8, 1.9), ph: rr(0, 6) });
    }
    var stoneGeo = new THREE.BoxGeometry(0.42, 0.66, 0.18);
    (function () {   // monólito afilado no topo
      var p = stoneGeo.attributes.position, i;
      for (i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * 0.76, p.getY(i) + (p.getX(i) > 0 ? 0.05 : -0.04), p.getZ(i) * 0.8);
      stoneGeo.computeVertexNormals();
    })();
    var runeStones = new THREE.InstancedMesh(stoneGeo, stoneMat, STONES.length);
    runeStones.frustumCulled = false;
    root.add(runeStones);

    // ---------- nuvens em camadas e névoa (quads mesclados) ----------
    function quadLayer(list, mat, atlas, order) {
      list.sort(function (a, b) { return a[2] - b[2]; });
      var pos = [], uv = [], col = [], idx = [], i = 0;
      list.forEach(function (q) {
        var w = q[3] / 2, h = q[4] / 2, u0 = 0, v0 = 0, us = 1, vs = 1;
        if (atlas) { u0 = (q[5] % 2) * 0.5; v0 = 0.5 - Math.floor(q[5] / 2) * 0.5; us = vs = 0.5; }
        var uA = q[6] ? u0 + us : u0, uB = q[6] ? u0 : u0 + us;
        pos.push(q[0] - w, q[1] - h, q[2], q[0] + w, q[1] - h, q[2], q[0] + w, q[1] + h, q[2], q[0] - w, q[1] + h, q[2]);
        uv.push(uA, v0, uB, v0, uB, v0 + vs, uA, v0 + vs);
        for (var j = 0; j < 4; j++) col.push(q[7][0], q[7][1], q[7][2]);
        idx.push(i, i + 1, i + 2, i, i + 2, i + 3); i += 4;
      });
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      geo.setIndex(idx);
      var m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false; m.renderOrder = order;
      return m;
    }
    function cloudMat(op, map, fog) { return basic(0xffffff, { map: map, transparent: true, depthWrite: false, vertexColors: true, fog: fog, opacity: op }); }
    var cloudGroup = new THREE.Group();
    root.add(cloudGroup); animated.push(cloudGroup);
    var cirrus = [], far = [], near = [], mist = [], ci, cw;
    for (ci = 0; ci < 7; ci++) { cw = rr(80, 130); cirrus.push([-132 + ci * 44 + rr(-10, 10), rr(26, 48), rr(-152, -146), cw, cw * 0.32, 0, false, [0.86, 0.93, 1]]); }
    for (ci = 0; ci < 13; ci++) { cw = rr(46, 76); far.push([-150 + ci * 25 + rr(-8, 8), rr(5, 17), rr(-150, -140), cw, cw * 0.55, Math.floor(rr(0, 4)), false, [0.72, 0.84, 0.98]]); }
    for (ci = 0; ci < 12; ci++) { cw = rr(20, 38); near.push([-92 + ci * 16.7 + rr(-6, 6), rr(10, 25), rr(-120, -98), cw, cw * 0.62, Math.floor(rr(0, 4)), false, ci % 2 ? [1, 0.97, 0.92] : [0.86, 0.93, 1]]); }
    for (ci = 0; ci < 8; ci++) { cw = rr(15, 24); near.push([(ci % 2 ? 1 : -1) * rr(20, 60), rr(-6.6, -4.4), rr(-62, -42), cw, cw * 0.42, Math.floor(rr(0, 4)), false, [0.84, 0.92, 1]]); }
    for (ci = 0; ci < 9; ci++) { cw = rr(12, 22); mist.push([rr(-34, 34), rr(-6.8, -3.6), rr(-46, -20), cw, cw * 0.26, 0, false, [0.7, 0.86, 1]]); }
    cloudGroup.add(quadLayer(cirrus, cloudMat(0.5, cirrusTex, false), false, RO.cirrus));
    cloudGroup.add(quadLayer(far, cloudMat(0.8, cloudAtlas, false), true, RO.cloudFar));
    cloudGroup.add(quadLayer(near, cloudMat(0.94, cloudAtlas, false), true, RO.cloudNear));
    var mistLayer = quadLayer(mist, cloudMat(0.18, dotTex, true), false, RO.mistLayer);
    root.add(mistLayer); animated.push(mistLayer);

    // ---------- bando de garças ao longe (1 draw call) ----------
    var CRANES = [], craneMesh = (function () {
      var pos = [], k;
      for (k = -4; k <= 4; k++) {
        var bx = -Math.abs(k) * 2.0 + rr(-0.3, 0.3), by = -Math.abs(k) * 0.3 + rr(-0.25, 0.25), bz = k * 2.3;
        CRANES.push({ y: by, ph: rr(0, 1.2) - Math.abs(k) * 0.4 });
        pos.push(bx + 0.85, by + 0.06, bz, bx - 0.55, by, bz - 0.08, bx - 0.55, by, bz + 0.08,
          bx + 0.85, by + 0.06, bz, bx - 0.5, by + 0.08, bz, bx - 0.5, by - 0.08, bz,
          bx + 0.24, by, bz, bx - 0.22, by, bz, bx - 0.14, by, bz + 1.3,
          bx + 0.24, by, bz, bx - 0.22, by, bz, bx - 0.14, by, bz - 1.3);
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      var m = new THREE.Mesh(geo, basic(0xeef2f4, { side: THREE.DoubleSide, fog: false }));
      m.position.set(-70, 11.5, -60); m.rotation.y = -0.45; m.frustumCulled = false;
      return m;
    })();
    root.add(craneMesh); animated.push(craneMesh);

    // ---------- partículas (pontinhos, pétalas, anel) ----------
    function makePoints(n, fill, size, additive, map, opacity, order) {
      var geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), i, q;
      for (i = 0; i < n; i++) { q = fill(i); pos.set(q.slice(0, 3), i * 3); col.set(q.slice(3), i * 3); }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      var mat = new THREE.PointsMaterial({
        size: size, map: map, transparent: true, depthWrite: false, vertexColors: true, opacity: opacity,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false
      });
      mat.toneMapped = false;
      var pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false; pts.renderOrder = order;
      return pts;
    }
    var motes = makePoints(110, function (i) {
      var a = rr(0, TAU), d = rr(8, 46);
      return [Math.cos(a) * d, rr(-2, 12), -Math.abs(Math.sin(a)) * d - 8].concat(i % 2 ? [0.3, 0.66, 1] : [1, 0.72, 0.22]);
    }, 0.24, true, dotTex, 0.8, RO.motes);
    root.add(motes); animated.push(motes);
    var ringParticles = makePoints(110, function (i) {
      var a = rr(0, TAU), d = rr(6, 13.5);
      return [Math.cos(a) * d, Math.sin(a) * d, rr(0.8, 2.4)].concat(i % 2 ? [0.3, 0.66, 1] : [1, 0.72, 0.22]);
    }, 0.34, true, dotTex, 0.85, RO.ringParticles);
    ringGroup.add(ringParticles); animated.push(ringParticles);
    var petals = makePoints(190, function () {   // atrás dos lutadores
      var v = rr(0.84, 1);
      return [rr(-20, 20), rr(-3, 10), rr(-26, -4.4), v, v * rr(0.88, 1), v];
    }, 0.22, false, petalTex, 0.96, RO.petals);
    var petalsFront = makePoints(24, function () {   // à frente: poucas e pequenas
      var v = rr(0.88, 1);
      return [rr(-7, 7), rr(-0.5, 4), rr(0.9, 2.5), v, v * rr(0.9, 1), v];
    }, 0.075, false, petalTex, 0.92, RO.petalsFront);
    root.add(petals); root.add(petalsFront); animated.push(petals, petalsFront);
    function fallPetals(points, dt, t, top, bottom, speed) {
      var attr = points.geometry.attributes.position, p = attr.array, i;
      for (i = 0; i < p.length; i += 3) {
        p[i + 1] -= dt * speed * (0.6 + (i % 7) * 0.07);
        p[i] += Math.sin(t + i) * dt * 0.5;
        if (p[i + 1] < bottom) p[i + 1] = top;
      }
      attr.needsUpdate = true;
    }

    rootBucket.flush(root);
    for (sk in SC) instanced(root, sk, SC[sk]);

    // performance: congela a matriz de tudo que nunca se move
    var animatedSet = new Set(animated);
    root.traverse(function (o) {
      if (animatedSet.has(o)) return;
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    });

    var lastT = 0, framed = false, parX = 0;
    root.userData.update = function (t) {
      var dt = lastT ? Math.min(0.05, Math.max(0.001, t - lastT)) : 0.033, i, pulse = Math.sin(t * 1.5);
      lastT = t;
      // enquadra o círculo: topo logo abaixo do HUD, qualquer que seja a câmera
      if (view.ok) {
        var yTop = view.y + (view.z - RING_Z) * view.top;
        var sc = clamp((yTop + 2.2) / 23, 0.56, 0.86), cy = clamp(yTop - 11.5 * sc, 2.5, 10);
        var k = framed ? 1 - Math.exp(-dt * 2.5) : 1;
        framed = true;
        parX += (view.x - parX) * (k === 1 ? 1 : 1 - Math.exp(-dt * 12));
        ringGroup.scale.setScalar(ringGroup.scale.x + (sc - ringGroup.scale.x) * k);
        ringGroup.position.y += (cy - ringGroup.position.y) * k;
        ringGroup.position.x = parX * 0.5;
      }
      ringA.rotation.z += dt * 0.05;
      ringB.rotation.z -= dt * 0.12;
      yingYangDisc.rotation.z += dt * 0.03;
      swirl.rotation.z += dt * 0.2;
      swirl.material.opacity = 0.9 + pulse * 0.1;
      ringParticles.rotation.z -= dt * 0.08;
      ringGlow.material.opacity = 0.3 + pulse * 0.05;
      ringGlow.material.rotation = t * 0.02;
      ringHalo.material.opacity = 0.14 + pulse * 0.03;
      ringLight.intensity = 46 + pulse * 5;
      floorGlow.material.opacity = 0.34 + pulse * 0.12;
      MATS.stele.emissiveIntensity = stoneMat.emissiveIntensity = 0.85 + Math.sin(t * 1.1) * 0.12;
      // offset crescente = desenho desce na tela
      waterfallTex.offset.y = (waterfallTex.offset.y + dt * 0.7) % 1;
      waterTex.offset.x = (waterTex.offset.x + dt * 0.012) % 1;
      waterTex.offset.y = (waterTex.offset.y + dt * 0.005) % 1;
      glintTex.offset.x = (glintTex.offset.x + 1 - dt * 0.02) % 1;
      glintTex.offset.y = (glintTex.offset.y + dt * 0.016) % 1;
      glintMat.opacity = 0.38 + Math.sin(t * 2.3) * 0.12;
      // camadas distantes acompanham parte da câmera: parecem mais longe
      cloudGroup.position.x = Math.sin(t * 0.045) * 1.6 + parX * 0.6;
      mistLayer.position.x = Math.sin(t * 0.08) * 2.4;
      motes.rotation.y = Math.sin(t * 0.05) * 0.12;
      bridgeGroup.position.x = Math.sin(t * 0.9) * 0.035;
      bridgeGroup.position.y = Math.sin(t * 1.3) * 0.03;
      bobbing.forEach(function (g) { g.position.y = g.userData.baseY + Math.sin(t * 0.55 + g.userData.phase) * 0.22; });
      banners.forEach(function (f) {   // tecido ondulando, preso no topo
        var p = f.geometry.attributes.position, j, y, ph = f.userData.phase;
        for (j = 0; j < p.count; j++) {
          y = p.getY(j);
          p.setZ(j, Math.sin(t * 2.1 + ph + y * 1.9 + p.getX(j) * 1.4) * 0.1 * (-y / 2.7));
        }
        p.needsUpdate = true;
        f.rotation.x = Math.sin(t * 1.3 + ph) * 0.04;
        f.rotation.y = Math.sin(t * 0.7 + ph) * 0.05;
      });
      craneMesh.position.x = -75 + (t * 1.7) % 150;
      craneMesh.position.y = 11.5 + Math.sin(t * 0.3) * 0.8;
      var cp = craneMesh.geometry.attributes.position;
      for (i = 0; i < CRANES.length; i++) {
        var tip = CRANES[i].y + Math.sin(t * 3.4 + CRANES[i].ph) * 0.55 + 0.12;
        cp.setY(i * 12 + 8, tip); cp.setY(i * 12 + 11, tip);
      }
      cp.needsUpdate = true;
      for (i = 0; i < STONES.length; i++) {
        var st = STONES[i];
        _D.position.set(st.x, st.y + Math.sin(t * 0.7 + st.ph) * 0.4, st.z);
        _D.rotation.set(st.rx, st.ry + t * 0.2, st.rz);
        _D.scale.setScalar(st.s); _D.updateMatrix();
        runeStones.setMatrixAt(i, _D.matrix);
      }
      runeStones.instanceMatrix.needsUpdate = true;
      fallPetals(petals, dt, t, 10, -4, 1);
      fallPetals(petalsFront, dt, t, 4, -0.5, 0.6);
    };

    return root;
  }

  function yingYangRunesSkyTexture(THREE) {
    // horizonte da câmera de luta fica perto de 38% da altura da tela
    var c = document.createElement('canvas');
    c.width = 128; c.height = 512;
    var g = c.getContext('2d'), bg = YING_YANG_RUNES_STAGE.background;
    var gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#0a2f80');
    gr.addColorStop(0.1, bg.top);
    gr.addColorStop(0.24, bg.middle);
    gr.addColorStop(0.35, '#5fb0ee');
    gr.addColorStop(0.43, bg.bottom);
    gr.addColorStop(0.54, '#6fafe0');
    gr.addColorStop(0.75, '#3f86c4');
    gr.addColorStop(1, '#245c96');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 512);
    // calor discreto do sol à direita, sem estourar
    gr = g.createRadialGradient(122, 200, 0, 122, 200, 110);
    gr.addColorStop(0, 'rgba(255,214,150,.42)');
    gr.addColorStop(0.5, 'rgba(255,206,150,.14)');
    gr.addColorStop(1, 'rgba(255,200,150,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 512);
    var t = new THREE.CanvasTexture(c);
    if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  global.YING_YANG_RUNES_STAGE = YING_YANG_RUNES_STAGE;
  global.createYingYangRunesStage = createYingYangRunesStage;
  global.yingYangRunesSkyTexture = yingYangRunesSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      YING_YANG_RUNES_STAGE: YING_YANG_RUNES_STAGE,
      createYingYangRunesStage: createYingYangRunesStage,
      yingYangRunesSkyTexture: yingYangRunesSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
