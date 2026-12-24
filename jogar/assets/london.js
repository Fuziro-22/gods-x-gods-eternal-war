/*
 * Gods X Gods: Eternal War — cenário London
 * Onde Asif e Dionísio lutaram contra Loki no manhwa: Londres com o chão
 * transformado em lava pela mentira do Loki, clima londrino nublado.
 * Estrutura igual aos outros cenários em código: LONDON_STAGE,
 * createLondonStage(THREE), id 'london', nome em inglês, música do Pedro
 * em loop só neste cenário (referenciada, trocar pelo arquivo dele).
 * Arena limpa no centro, sem pessoas, piso plano em y = 0.
 * Limite andável: x de -6,0 a +6,0 m; entradas em lados
 * separados (lutador 1 em x = -4,5, lutador 2 em x = +4,5).
 * Intro do cenário pulável sem pular a entrada dos lutadores
 * (cineShots/cineDuration, igual aos outros cenários).
 * Câmera 2.5D lateral; parallax em camadas (céu, marcos, prédios,
 * rua, névoa/chuva na frente).
 * Performance: tudo que é parado vira uma malha só por material em cada
 * camada (cerca de 31 draw calls), chuva/brasas/respingos em Points,
 * nenhuma luz extra e nenhum shader próprio.
 */
(function (global) {
  'use strict';

  var LONDON_STAGE = {
    id: 'london',
    name: 'London',
    music: 'assets/london-musica.mp3', // música do Pedro, loop só aqui
    groundY: 0,
    walkLimit: { minX: -6.0, maxX: 6.0 },
    entrances: [{ x: -4.5, z: 0 }, { x: 4.5, z: 0 }],
    background: { top: '#3d4a5c', middle: '#6b7a8c', bottom: '#9aa5b1' },
    fog: { color: 0x8b98a8, near: 24, far: 150 },
    fogIntro: { near: 34, far: 220 },
    lights: {
      hemiSky: 0xb8c4d4, hemiGround: 0x3a332c, hemiIntensity: 0.72,
      sunColor: 0xd8dee8, sunIntensity: 1.15, sunPosition: [-8, 16, 10],
      rimColor: 0xff7a2a, rimIntensity: 0.55 // reflexo quente da lava
    },
    exposure: 1.0,
    cineDuration: 7.6,
    cineShots: [
      [[-8.5, 6.0, 17.5], [0, 4.2, -18]],
      [[8.0, 4.6, 15.0], [0, 3.0, -14]],
      [[-2.6, 2.4, 10.0], [0, 1.3, -3]],
      [[0, 1.45, 5.6], [0, 0.92, 0]]
    ]
  };

  // Ajuste fino no aparelho (1 = padrão).
  var AJUSTE = {
    lava: 1,        // brilho dos veios
    calor: 1,       // brilho/tremor de calor sobre a lava
    chuva: 1,       // opacidade da chuva
    nevoa: 1,       // opacidade da névoa baixa
    halos: 1,       // halo dos postes
    janelas: 1,     // luz das janelas
    ruaLargura: 2048 // reflexos da rua; use 1024 em celular bem fraco
  };

  // Ordem das transparências: negativa, antes dos efeitos dos lutadores.
  var RO = {
    sky: -50, cloud: -44, skyline: -42, river: -40, farGlow: -38,
    street: -34, lavaVein: -32, smoke: -30, mist: -27, rain: -20, lavaGlow: -18
  };

  function createLondonStage(THREE) {
    var root = new THREE.Group();
    root.name = 'London';
    root.userData.stage = LONDON_STAGE;

    var sd = 23;
    function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    function rr(a, b) { return a + (b - a) * rnd(); }
    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function rgba(rgb, a) { return 'rgba(' + rgb + ',' + a.toFixed(3) + ')'; }
    var PI = Math.PI, TAU = PI * 2;
    var textures = [];

    // ---------- texturas de canvas ----------
    function newCanvas(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    }
    // clamp: true = trava os dois eixos; 'y' = repete só na horizontal
    function texFrom(c, clamp) {
      var t = new THREE.CanvasTexture(c);
      t.wrapS = clamp === true ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
      t.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
      if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      textures.push(t);
      return t;
    }
    function canvasTex(w, h, draw, clamp) {
      var c = newCanvas(w, h);
      draw(c.getContext('2d'), w, h);
      return texFrom(c, clamp);
    }
    function puff(g, x, y, r, rgb, a) {
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, rgba(rgb, a));
      gr.addColorStop(0.55, rgba(rgb, a * 0.5));
      gr.addColorStop(1, rgba(rgb, 0));
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // puff que emenda nas laterais da textura
    function puffWrap(g, w, x, y, r, rgb, a) {
      for (var k = -1; k <= 1; k++) {
        var px = x + k * w;
        if (px + r > 0 && px - r < w) puff(g, px, y, r, rgb, a);
      }
    }

    var skyTex = canvasTex(256, 256, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, LONDON_STAGE.background.top);
      gr.addColorStop(0.55, LONDON_STAGE.background.middle);
      gr.addColorStop(1, LONDON_STAGE.background.bottom);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      // claridade fria atrás das nuvens, do lado do Big Ben
      puff(g, 92, 158, 92, '200,212,225', 0.34);
      // calor da lava manchando o horizonte
      var q = g.createLinearGradient(0, h * 0.6, 0, h * 0.8);
      q.addColorStop(0, 'rgba(206,122,80,0)');
      q.addColorStop(1, 'rgba(206,122,80,.2)');
      g.fillStyle = q; g.fillRect(0, h * 0.6, w, h * 0.4);
    }, true);

    var cloudTex = canvasTex(512, 256, function (g, w) {
      for (var i = 0; i < 32; i++) {
        var cx = rnd() * w, cy = rr(86, 172);
        for (var j = 0; j < 10; j++) {
          var lift = rr(-1, 1);
          var tone = lift < -0.2 ? '178,190,203' : lift < 0.4 ? '124,137,152' : '80,92,108';
          puffWrap(g, w, cx + rr(-60, 60), cy + lift * 26, rr(20, 46), tone, 0.3);
        }
      }
    }, 'y');

    var mistTex = canvasTex(256, 64, function (g, w) {
      for (var i = 0; i < 46; i++) {
        puffWrap(g, w, rnd() * w, rr(28, 36), rr(12, 26), '196,208,220', 0.2);
      }
    }, 'y');

    var softTex = canvasTex(64, 64, function (g) {
      puff(g, 32, 32, 31, '255,255,255', 0.9);
    }, true);

    // Perfil distante da cidade, já lavado pela neblina.
    var skylineTex = canvasTex(1024, 256, function (g, w, h) {
      var tones = ['#76859a', '#7f8d9f', '#8896a6'];
      var x = 0;
      while (x < w) {
        var bw = rr(16, 44), bh = rr(44, 104);
        g.fillStyle = tones[Math.floor(rnd() * 3)];
        g.fillRect(x, h - bh, bw + 1, bh);
        if (rnd() < 0.5) {
          g.beginPath(); g.moveTo(x, h - bh); g.lineTo(x + bw / 2, h - bh - rr(8, 22));
          g.lineTo(x + bw, h - bh); g.fill();
        }
        g.fillRect(x + bw * 0.7, h - bh - 14, 4, 16);
        for (var k = 0; k < 4; k++) if (rnd() < 0.4) {
          g.fillStyle = 'rgba(255,214,150,.5)';
          g.fillRect(x + rr(2, bw - 4), h - rr(24, bh - 6), 2, 4);
        }
        x += bw;
      }
      // cúpula ao longe
      g.fillStyle = '#74839a';
      g.fillRect(560, h - 112, 78, 112);
      g.fillRect(572, h - 142, 54, 32);
      g.beginPath(); g.arc(599, h - 142, 27, PI, TAU); g.fill();
      g.fillRect(595, h - 188, 8, 22); g.fillRect(598, h - 200, 2, 14);
      g.globalCompositeOperation = 'source-atop';
      var m = g.createLinearGradient(0, h - 120, 0, h);
      m.addColorStop(0, 'rgba(154,167,181,0)'); m.addColorStop(1, 'rgba(160,170,182,.85)');
      g.fillStyle = m; g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    }, true);

    // ---------- atlas de fachadas (8 células de 256x512) ----------
    // Uma textura de cor e uma de luz das janelas para todos os prédios.
    var facCanvas = newCanvas(1024, 1024), litCanvas = newCanvas(512, 512);
    var FACADES = [
      { brick: '#4d3b33', trim: '#988c79', floors: 3, cols: 3, lit: 0.45, shop: '#1f3a33', sign: 'TEA ROOM' },
      { brick: '#5d4535', trim: '#8a7e6c', floors: 3, cols: 3, lit: 0.3, shop: '#3f1e25', sign: 'BOOKS' },
      { brick: '#3e3b42', trim: '#8e8b86', floors: 3, cols: 3, lit: 0.5, shop: '#22304a', sign: 'TAILOR' },
      { brick: '#563930', trim: '#94886f', floors: 5, cols: 4, lit: 0.36, shop: '#26262c', sign: 'BAKERY' },
      { brick: '#47403c', trim: '#a0967f', floors: 5, cols: 4, lit: 0.48, shop: '#1f3a33', sign: 'CHEMIST' },
      { brick: '#654a3a', trim: '#867a68', floors: 6, cols: 4, lit: 0.28, shop: '#22304a', sign: 'ANTIQUES' },
      { brick: '#3a353c', trim: '#8a8680', floors: 5, cols: 4, lit: 0.42, shop: '#3f1e25', sign: 'FLORIST' }
    ];
    function paintWindow(g, e, x, y, w, h, o, lit) {
      g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(x - 4, y - 4, w + 12, h + 12);
      g.fillStyle = o.trim; g.fillRect(x - 4, y - 7, w + 8, h + 10);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 4, y - 1, w + 8, 2);
      g.fillStyle = o.trim; g.fillRect(x - 7, y + h + 3, w + 14, 5);
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 7, y + h + 8, w + 14, 3);
      var gl = g.createLinearGradient(x, y, x, y + h);
      gl.addColorStop(0, lit ? '#f0c47c' : '#506073');
      gl.addColorStop(1, lit ? '#b9702f' : '#1b222c');
      g.fillStyle = gl; g.fillRect(x, y, w, h);
      if (lit) {
        var el = e.createLinearGradient(x, y, x, y + h);
        el.addColorStop(0, '#c98f48'); el.addColorStop(1, '#7c4218');
        e.fillStyle = el; e.fillRect(x, y, w, h);
      }
      // cortinas
      var cw = w * rr(0.14, 0.34);
      g.fillStyle = lit ? 'rgba(122,48,28,.72)' : 'rgba(126,128,136,.3)';
      g.fillRect(x, y, cw, h); g.fillRect(x + w - cw, y, cw, h);
      if (lit) {
        e.fillStyle = 'rgba(40,12,6,.72)';
        e.fillRect(x, y, cw, h); e.fillRect(x + w - cw, y, cw, h);
      }
      // caixilho
      g.fillStyle = '#1a1c21';
      g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x, y + h * 0.48, w, 3);
      e.fillStyle = '#000';
      e.fillRect(x + w / 2 - 1.5, y, 3, h); e.fillRect(x, y + h * 0.48, w, 3);
    }
    function paintFacade(g, e, ox, oy, o) {
      var W = 256, H = 512, SHOP = 104, x, y;
      g.save(); g.translate(ox, oy); g.beginPath(); g.rect(0, 0, W, H); g.clip();
      e.save(); e.translate(ox, oy); e.beginPath(); e.rect(0, 0, W, H); e.clip();
      g.fillStyle = o.brick; g.fillRect(0, 0, W, H);
      for (y = 0; y < H - SHOP; y += 8) {
        g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, y, W, 1.5);
        for (x = (y / 8) % 2 ? -8 : 0; x < W; x += 16) {
          g.fillStyle = rnd() < 0.5 ? rgba('255,212,170', rnd() * 0.08) : rgba('0,0,0', rnd() * 0.22);
          g.fillRect(x, y + 1.5, 15, 6.5);
        }
      }
      // luz fria à esquerda, sombra arroxeada à direita
      var sh = g.createLinearGradient(0, 0, W, 0);
      sh.addColorStop(0, 'rgba(160,188,220,.16)');
      sh.addColorStop(0.45, 'rgba(60,50,70,0)');
      sh.addColorStop(1, 'rgba(24,14,30,.36)');
      g.fillStyle = sh; g.fillRect(0, 0, W, H);
      // fuligem escorrida
      for (var s = 0; s < 9; s++) {
        var fx = rnd() * W, fh = rr(60, 190);
        var fg = g.createLinearGradient(0, 0, 0, fh);
        fg.addColorStop(0, 'rgba(8,8,12,.26)'); fg.addColorStop(1, 'rgba(8,8,12,0)');
        g.fillStyle = fg; g.fillRect(fx, 0, rr(8, 26), fh);
      }
      g.fillStyle = o.trim; g.fillRect(0, 0, W, 9);
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 9, W, 4);
      // janelas
      var top = 28, fh2 = (H - SHOP - 12 - top) / o.floors, pitch = W / o.cols, ww = pitch * 0.46;
      for (var f = 0; f < o.floors; f++) {
        for (var c = 0; c < o.cols; c++) {
          paintWindow(g, e, c * pitch + (pitch - ww) / 2, top + f * fh2, ww, fh2 * 0.6, o, rnd() < o.lit);
        }
        if (f % 2 === 1) {
          g.fillStyle = o.trim; g.fillRect(0, top + f * fh2 - fh2 * 0.24, W, 3);
        }
      }
      // loja fechada no térreo
      var sy = H - SHOP;
      g.fillStyle = o.shop; g.fillRect(0, sy, W, SHOP);
      g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, sy, W, 3);
      g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, sy + 27, W, 5);
      g.fillStyle = '#bda36a';
      g.font = 'bold 18px Georgia, serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(o.sign, W / 2, sy + 15);
      [14, 150].forEach(function (px) {
        g.fillStyle = '#15171b'; g.fillRect(px - 3, sy + 35, 98, 58);
        g.fillStyle = '#434950'; g.fillRect(px, sy + 38, 92, 52);
        for (var l = 0; l < 10; l++) {
          g.fillStyle = 'rgba(0,0,0,.36)'; g.fillRect(px, sy + 38 + l * 5.2, 92, 1.8);
          g.fillStyle = 'rgba(210,225,240,.10)'; g.fillRect(px, sy + 40 + l * 5.2, 92, 1);
        }
      });
      g.fillStyle = '#121317'; g.fillRect(113, sy + 35, 30, 69);
      g.fillStyle = o.shop; g.fillRect(116, sy + 38, 24, 66);
      g.fillStyle = 'rgba(130,150,170,.35)'; g.fillRect(119, sy + 42, 18, 26);
      g.fillStyle = '#bda36a'; g.fillRect(134, sy + 74, 3, 3);
      g.restore(); e.restore();
    }
    // Pedra gótica do Parlamento e da torre.
    function paintGothic(g, e, ox, oy) {
      var W = 256, H = 512, i, r;
      g.save(); g.translate(ox, oy); g.beginPath(); g.rect(0, 0, W, H); g.clip();
      e.save(); e.translate(ox, oy);
      g.fillStyle = '#857659'; g.fillRect(0, 0, W, H);
      for (i = 0; i < 700; i++) {
        g.fillStyle = rgba(rnd() < 0.5 ? '255,236,200' : '20,16,20', rnd() * 0.1);
        g.fillRect(rnd() * W, rnd() * H, rr(5, 18), rr(3, 8));
      }
      function lancet(ctx, x, y, w, h) {
        ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + 8);
        ctx.quadraticCurveTo(x, y, x + w / 2, y - 5);
        ctx.quadraticCurveTo(x + w, y, x + w, y + 8);
        ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
      }
      for (r = 0; r < 7; r++) {
        var y = 20 + r * 72;
        g.fillStyle = 'rgba(28,20,24,.34)'; g.fillRect(0, y + 53, W, 5);
        g.fillStyle = 'rgba(232,214,176,.34)'; g.fillRect(0, y + 49, W, 4);
        for (i = 0; i < 8; i++) {
          var x = i * 32 + 9, on = rnd() < 0.34;
          g.fillStyle = 'rgba(28,20,24,.5)'; lancet(g, x - 2, y - 2, 18, 48);
          g.fillStyle = on ? '#d99a4e' : '#2b323d'; lancet(g, x, y, 14, 44);
          if (on) { e.fillStyle = '#a8692c'; lancet(e, x, y, 14, 44); }
          g.fillStyle = '#4a4034'; g.fillRect(x + 6, y - 4, 2, 48);
          e.fillStyle = '#000'; e.fillRect(x + 6, y - 4, 2, 48);
        }
      }
      for (i = 0; i <= 8; i++) {
        g.fillStyle = 'rgba(226,208,170,.36)'; g.fillRect(i * 32 - 4, 0, 4, H);
        g.fillStyle = 'rgba(28,20,26,.42)'; g.fillRect(i * 32, 0, 4, H);
      }
      g.restore(); e.restore();
    }
    (function () {
      var g = facCanvas.getContext('2d'), e = litCanvas.getContext('2d');
      e.fillStyle = '#000'; e.fillRect(0, 0, 512, 512);
      e.scale(0.5, 0.5);
      for (var i = 0; i < 7; i++) paintFacade(g, e, (i % 4) * 256, Math.floor(i / 4) * 512, FACADES[i]);
      paintGothic(g, e, 3 * 256, 512);
    })();
    var facadeTex = texFrom(facCanvas, true), facadeLitTex = texFrom(litCanvas, true);
    function cell(i) {
      var c = i % 4, r = Math.floor(i / 4), p = 0.002;
      return [c / 4 + p, 1 - (r + 1) / 2 + p, (c + 1) / 4 - p, 1 - r / 2 - p];
    }

    var clockTex = canvasTex(256, 256, function (g) {
      g.fillStyle = '#6a5a3c'; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = '#b8954e'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 244);
      g.fillStyle = '#b8954e';
      [[28, 28], [228, 28], [28, 228], [228, 228]].forEach(function (p) {
        g.beginPath(); g.arc(p[0], p[1], 11, 0, TAU); g.fill();
      });
      g.fillStyle = '#2a2622'; g.beginPath(); g.arc(128, 128, 116, 0, TAU); g.fill();
      var d = g.createRadialGradient(128, 128, 10, 128, 128, 108);
      d.addColorStop(0, '#efe2bd'); d.addColorStop(1, '#cdb988');
      g.fillStyle = d; g.beginPath(); g.arc(128, 128, 107, 0, TAU); g.fill();
      g.strokeStyle = '#26262c'; g.lineCap = 'butt';
      for (var i = 0; i < 60; i++) {
        var a = i / 60 * TAU, big = i % 5 === 0;
        g.lineWidth = big ? 9 : 2.5;
        g.beginPath();
        g.moveTo(128 + Math.cos(a) * (big ? 78 : 94), 128 + Math.sin(a) * (big ? 78 : 94));
        g.lineTo(128 + Math.cos(a) * 101, 128 + Math.sin(a) * 101); g.stroke();
      }
      g.lineCap = 'round';
      g.lineWidth = 13; g.beginPath(); g.moveTo(128, 128); g.lineTo(84, 102); g.stroke();
      g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(196, 88); g.stroke();
      g.fillStyle = '#26262c'; g.beginPath(); g.arc(128, 128, 10, 0, TAU); g.fill();
    }, true);

    var riverTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#25343f'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 520; i++) {
        g.fillStyle = rnd() < 0.55 ? rgba('150,172,190', rr(0.04, 0.2)) : rgba('8,14,20', rr(0.08, 0.3));
        g.fillRect(rr(-20, w), rnd() * h, rr(14, 56), rr(1, 3));
      }
    });

    // manchas leves para quebrar as superfícies lisas
    var grimeTex = canvasTex(128, 128, function (g, w, h) {
      g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 420; i++) {
        g.fillStyle = rgba('30,30,38', rnd() * 0.12);
        g.fillRect(rnd() * w, rnd() * h, rr(2, 14), rr(1, 6));
      }
    });

    var asphaltTex = canvasTex(512, 512, function (g, w, h) {
      g.fillStyle = '#34383e'; g.fillRect(0, 0, w, h);
      for (var i = 0; i < 5200; i++) {
        g.fillStyle = rnd() < 0.45 ? rgba('190,202,216', rnd() * 0.13) : rgba('4,6,10', rnd() * 0.26);
        var s = rr(1, 4.5); g.fillRect(rnd() * w, rnd() * h, s, s * 0.8);
      }
      g.strokeStyle = 'rgba(10,11,14,.5)'; g.lineWidth = 1.6;
      for (var c = 0; c < 6; c++) {
        var x = rr(80, 430), y = rr(80, 430);
        g.beginPath(); g.moveTo(x, y);
        for (var k = 0; k < 6; k++) { x += rr(-24, 24); y += rr(-20, 20); g.lineTo(x, y); }
        g.stroke();
      }
    });

    // Marcas gastas, poças e reflexos. Desenhado direto em metros:
    // x do mundo na horizontal e z do mundo na vertical.
    var decalTex = canvasTex(AJUSTE.ruaLargura, AJUSTE.ruaLargura / 2, function (g, w, h) {
      var i, s, gr;
      g.scale(w / 30, h / 13); g.translate(15, 8);
      // faixa central tracejada
      for (i = -14.4; i < 15; i += 3.2) {
        g.fillStyle = rgba('206,208,202', rr(0.32, 0.46)); g.fillRect(i, -1.56, 1.6, 0.12);
      }
      // linhas amarelas duplas junto ao meio-fio
      for (i = -15; i < 15; i += 0.5) {
        g.fillStyle = rgba('190,152,58', rr(0.28, 0.5));
        g.fillRect(i, -6.3, 0.5, 0.07); g.fillRect(i, -6.14, 0.5, 0.07);
        g.fillRect(i, 3.24, 0.5, 0.07); g.fillRect(i, 3.08, 0.5, 0.07);
      }
      // desgaste
      g.globalCompositeOperation = 'destination-out';
      for (i = 0; i < 1500; i++) {
        var band = [-1.5, -6.2, 3.2][i % 3];
        g.fillStyle = rgba('0,0,0', rr(0.3, 0.9));
        g.fillRect(rr(-15, 15), band + rr(-0.14, 0.14), rr(0.02, 0.16), rr(0.01, 0.05));
      }
      g.globalCompositeOperation = 'source-over';
      // remendos escuros molhados
      for (i = 0; i < 26; i++) {
        g.save(); g.translate(rr(-14, 14), rr(-6, 4)); g.scale(1, 0.42);
        puff(g, 0, 0, rr(0.8, 2.4), '8,11,16', 0.34); g.restore();
      }
      // tampa de bueiro
      g.save(); g.translate(3.3, -3.7);
      g.fillStyle = 'rgba(18,20,24,.8)'; g.beginPath(); g.arc(0, 0, 0.36, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(128,138,148,.4)'; g.lineWidth = 0.035;
      g.beginPath(); g.arc(0, 0, 0.31, 0, TAU); g.stroke();
      for (i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 0.1, -0.2); g.lineTo(i * 0.1, 0.2); g.stroke(); }
      g.restore();
      // poças: céu cinza dentro, lava nas mais próximas da borda
      [[-3.4, -4.3, 1.5, 0.42], [1.2, -5.1, 1.2, 0.3], [4.7, -2.6, 0.95, 0.34], [-5.2, -0.4, 0.8, 0.3],
        [0.4, 1.7, 1.35, 0.36], [-2.3, 2.6, 0.8, 0.22], [5.4, 1.5, 0.75, 0.3], [2.4, -0.3, 0.55, 0.16]
      ].forEach(function (p, n) {
        var a, k, q = n * 1.7;
        g.beginPath();
        for (i = 0; i <= 40; i++) {
          a = i / 40 * TAU;
          k = 1 + 0.13 * Math.sin(a * 3 + q) + 0.08 * Math.sin(a * 5 + q * 2);
          g.lineTo(p[0] + Math.cos(a) * p[2] * k, p[1] + Math.sin(a) * p[3] * k);
        }
        g.closePath();
        gr = g.createLinearGradient(0, p[1] - p[3], 0, p[1] + p[3]);
        gr.addColorStop(0, 'rgba(150,166,184,.6)'); gr.addColorStop(1, 'rgba(52,62,76,.66)');
        g.fillStyle = gr; g.fill();
        if (Math.abs(p[0]) > 4) {
          s = p[0] > 0 ? 1 : -1;
          gr = g.createLinearGradient(p[0] + s * p[2], 0, p[0] - s * p[2] * 0.6, 0);
          gr.addColorStop(0, 'rgba(255,122,44,.5)'); gr.addColorStop(1, 'rgba(255,122,44,0)');
          g.fillStyle = gr; g.fill();
        }
        g.strokeStyle = 'rgba(10,13,18,.5)'; g.lineWidth = 0.035; g.stroke();
      });
      // reflexo dos postes, quebrado pela água
      [-8.2, -4.1, 4.1, 8.2].forEach(function (x) {
        for (i = 0; i < 44; i++) {
          var k = i / 43, rw = rr(0.1, 0.3) * (1 + k * 0.7);
          g.fillStyle = rgba('255,196,122', 0.34 * (1 - k) * (1 - k) + 0.015);
          g.fillRect(x - rw / 2 + rr(-0.07, 0.07), -6.4 + k * 7, rw, rr(0.05, 0.13));
        }
      });
      // reflexo solto das janelas
      for (i = 0; i < 60; i++) {
        s = i % 2 ? 1 : -1;
        g.fillStyle = rgba('240,176,100', rr(0.04, 0.13));
        g.fillRect(s * rr(5, 14), rr(-6.3, -3), rr(0.1, 0.4), rr(0.04, 0.1));
      }
      // calor da lava refletido e asfalto queimado, fora do limite andável
      for (s = -1; s <= 1; s += 2) {
        gr = g.createLinearGradient(s * 7.2, 0, s * 4.4, 0);
        gr.addColorStop(0, 'rgba(255,104,36,.42)'); gr.addColorStop(1, 'rgba(255,104,36,0)');
        g.fillStyle = gr; g.fillRect(s > 0 ? 4.4 : -7.2, -8, 2.8, 13);
        gr = g.createLinearGradient(s * 7, 0, s * 6.15, 0);
        gr.addColorStop(0, 'rgba(12,7,7,.88)'); gr.addColorStop(1, 'rgba(12,7,7,0)');
        g.fillStyle = gr; g.fillRect(s > 0 ? 6.15 : -7, -8, 0.85, 13);
        for (i = 0; i < 22; i++) {
          var cx = s * 6.95, cz = rr(-6.3, 3.3);
          g.strokeStyle = rnd() < 0.5 ? 'rgba(255,134,44,.85)' : 'rgba(206,62,20,.8)';
          g.lineWidth = rr(0.015, 0.045);
          g.beginPath(); g.moveTo(cx, cz);
          for (var k2 = 0; k2 < 3; k2++) { cx -= s * rr(0.08, 0.24); cz += rr(-0.16, 0.16); g.lineTo(cx, cz); }
          g.stroke();
        }
      }
      gr = g.createLinearGradient(0, -6.5, 0, -4.4);
      gr.addColorStop(0, 'rgba(255,112,44,.17)'); gr.addColorStop(1, 'rgba(255,112,44,0)');
      g.fillStyle = gr; g.fillRect(-15, -6.5, 30, 2.1);
    }, true);

    // Lava: placas de crosta (Voronoi emendável) com veios entre elas.
    var crustCanvas = newCanvas(512, 512), veinCanvas = newCanvas(512, 512);
    (function () {
      var S = 512, N = 7, sx = [], sy = [], sh = [], i, j, x, y;
      for (i = 0; i < N * N; i++) { sx.push(rr(0.14, 0.86)); sy.push(rr(0.14, 0.86)); sh.push(rnd()); }
      var gc = crustCanvas.getContext('2d'), gv = veinCanvas.getContext('2d');
      var ic = gc.createImageData(S, S), iv = gv.createImageData(S, S), a = ic.data, b = iv.data, o = 0;
      for (y = 0; y < S; y++) for (x = 0; x < S; x++, o += 4) {
        var u = x / S * N + 0.17 * Math.sin(TAU * y / S * 3 + 1) + 0.06 * Math.sin(TAU * (y * 9 + x * 2) / S);
        var v = y / S * N + 0.17 * Math.sin(TAU * x / S * 3) + 0.06 * Math.sin(TAU * (x * 8 - y * 3) / S);
        var iu = Math.floor(u), jv = Math.floor(v), f1 = 9, f2 = 9, h1 = 0, h2 = 0;
        for (j = -1; j <= 1; j++) for (i = -1; i <= 1; i++) {
          var k = ((jv + j + N) % N) * N + ((iu + i + N) % N);
          var dx = iu + i + sx[k] - u, dy = jv + j + sy[k] - v, d = dx * dx + dy * dy;
          if (d < f1) { f2 = f1; h2 = h1; f1 = d; h1 = sh[k]; }
          else if (d < f2) { f2 = d; h2 = sh[k]; }
        }
        var e = Math.sqrt(f2) - Math.sqrt(f1), hot = (h1 + h2) * 0.5;
        var wd = 0.05 + 0.15 * hot;
        var heat = e < wd ? 1 - e / wd : 0;
        heat = heat * heat * (3 - 2 * heat) * (0.45 + 0.55 * hot);
        var near = clamp01(1 - e / (wd * 3));
        var base = 20 + 18 * h1 + rnd() * 11 + Math.min(e * 26, 9);
        a[o] = base * 1.1 + near * 44; a[o + 1] = base * 0.86 + near * 10; a[o + 2] = base * 0.86; a[o + 3] = 255;
        b[o] = 255 * Math.min(1, heat * 1.4 + near * near * 0.2);
        b[o + 1] = 178 * heat * heat + 18 * near * near;
        b[o + 2] = 42 * heat * heat * heat; b[o + 3] = 255;
      }
      gc.putImageData(ic, 0, 0); gv.putImageData(iv, 0, 0);
    })();
    var crustTex = texFrom(crustCanvas), veinTex = texFrom(veinCanvas);

    // calor subindo em línguas irregulares
    var hazeTex = canvasTex(128, 128, function (g, w, h) {
      for (var x = 0; x < w; x += 2) {
        var am = 0.5 + 0.25 * Math.sin(TAU * x / w * 3) + 0.25 * Math.sin(TAU * x / w * 5 + 2);
        var hg = 44 + 76 * am, gr = g.createLinearGradient(0, h, 0, h - hg);
        gr.addColorStop(0, 'rgba(255,255,255,.85)');
        gr.addColorStop(0.35, 'rgba(255,255,255,.34)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(x, h - hg, 2, hg);
      }
    }, 'y');
    var smokeTex = canvasTex(64, 256, function (g, w, h) {
      for (var i = 0; i < 28; i++) {
        var k = i / 27;
        puff(g, 32 + Math.sin(k * 8) * 6 * k, h - 10 - k * (h - 42), 5 + k * 18, '255,255,255', 0.4 * (1 - k));
      }
    }, true);
    var rainTex = canvasTex(64, 64, function (g) {
      var gr = g.createLinearGradient(0, 2, 0, 62);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.75, 'rgba(255,255,255,.8)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = gr; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(28, 2); g.lineTo(36, 62); g.stroke();
    }, true);
    var splashTex = canvasTex(32, 32, function (g) {
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(16, 23, 10, 3.4, 0, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.85)';
      [[9, 14], [16, 9], [23, 13]].forEach(function (p) {
        g.beginPath(); g.arc(p[0], p[1], 1.5, 0, TAU); g.fill();
      });
    }, true);

    // ---------- materiais compartilhados ----------
    var solidMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: grimeTex });
    var facadeMat = new THREE.MeshLambertMaterial({
      vertexColors: true, map: facadeTex,
      emissive: 0xffffff, emissiveMap: facadeLitTex, emissiveIntensity: 0.9 * AJUSTE.janelas
    });
    var litMat = new THREE.MeshBasicMaterial({ vertexColors: true });
    function additive(map, opacity) {
      return new THREE.MeshBasicMaterial({
        map: map, vertexColors: true, transparent: true, opacity: opacity,
        depthWrite: false, fog: false, blending: THREE.AdditiveBlending
      });
    }
    var farGlowMat = additive(softTex, 0.8 * AJUSTE.halos);
    var nearGlowMat = additive(softTex, 0.8 * AJUSTE.halos);

    // ---------- moldes de geometria (descartados no fim da montagem) ----------
    var T = {
      box: new THREE.BoxGeometry(1, 1, 1),
      plane: new THREE.PlaneGeometry(1, 1),
      cone4: new THREE.ConeGeometry(1, 1, 4),
      cyl: new THREE.CylinderGeometry(1, 1, 1, 8),
      wheel: new THREE.CylinderGeometry(1, 1, 1, 16),
      dome: new THREE.SphereGeometry(1, 10, 6),
      ring: new THREE.TorusGeometry(13.5, 0.17, 5, 56)
    };
    // telhado de duas águas, cumeeira no eixo x
    T.prism = (function () {
      var g = new THREE.BufferGeometry(), a = 0.447, b = 0.894;
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 1, 0, -0.5, 1, 0,
        0.5, 0, -0.5, -0.5, 0, -0.5, -0.5, 1, 0, 0.5, 1, 0,
        0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 1, 0,
        -0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 1, 0]), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([
        0, a, b, 0, a, b, 0, a, b, 0, a, b,
        0, a, -b, 0, a, -b, 0, a, -b, 0, a, -b,
        1, 0, 0, 1, 0, 0, 1, 0, 0,
        -1, 0, 0, -1, 0, 0, -1, 0, 0]), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([
        0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1]), 2));
      g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 11, 12, 13]);
      return g;
    })();

    // ---------- montagem em lote ----------
    // Junta as peças de mesmo material numa malha só e já pinta nos vértices
    // a oclusão do chão, a sombra colorida e o reflexo quente da lava.
    var _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(),
        _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(),
        _n = new THREE.Matrix3(), _c = new THREE.Color(), NONE = {};
    function Batch() {
      this.pos = []; this.nor = []; this.uv = []; this.col = []; this.idx = []; this.parent = null;
    }
    // opções: rx/ry/rz, uv, flat (cor pura), k (força), ao (altura da oclusão),
    // warm/warmH (reflexo da lava e até que altura)
    Batch.prototype.add = function (geo, color, sx, sy, sz, x, y, z, o) {
      o = o || NONE;
      _e.set(o.rx || 0, o.ry || 0, o.rz || 0);
      _m.compose(_p.set(x, y, z), _q.setFromEuler(_e), _s.set(sx, sy, sz));
      if (this.parent) _m.premultiply(this.parent);
      _n.getNormalMatrix(_m);
      _c.set(color);
      var P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv,
          I = geo.index, base = this.pos.length / 3, i;
      for (i = 0; i < P.count; i++) {
        _v.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(_m);
        this.pos.push(_v.x, _v.y, _v.z);
        var wy = _v.y;
        _v.set(N.getX(i), N.getY(i), N.getZ(i)).applyMatrix3(_n).normalize();
        this.nor.push(_v.x, _v.y, _v.z);
        var u = U.getX(i), v = U.getY(i);
        if (o.uv) { u = o.uv[0] + (o.uv[2] - o.uv[0]) * u; v = o.uv[1] + (o.uv[3] - o.uv[1]) * v; }
        this.uv.push(u, v);
        var r = _c.r, g = _c.g, b = _c.b;
        if (o.flat) {
          var k = o.k == null ? 1 : o.k;
          r *= k; g *= k; b *= k;
        } else {
          var sd2 = _v.x, sh = (sd2 > 0 ? 1 - sd2 * 0.2 : 1) * (0.62 + 0.38 * clamp01(wy / (o.ao || 3)));
          var w = (o.warm || 0) * (1 - clamp01(wy / (o.warmH || 4)));
          r = r * sh * (1 + sd2 * 0.05) + w * 0.34;
          g = g * sh + w * 0.11;
          b = b * sh * (1 - sd2 * 0.07) + w * 0.03;
        }
        this.col.push(r, g, b);
      }
      for (i = 0; i < I.count; i++) this.idx.push(base + I.getX(i));
    };
    Batch.prototype.at = function (x, y, z, ry) {
      _e.set(0, ry || 0, 0);
      this.parent = new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(_e), new THREE.Vector3(1, 1, 1));
      return this;
    };
    Batch.prototype.home = function () { this.parent = null; return this; };
    Batch.prototype.mesh = function (mat, parent, name, order) {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.nor), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.col), 3));
      g.setIndex(this.idx);
      var m = new THREE.Mesh(g, mat);
      m.name = name; m.matrixAutoUpdate = false;
      if (order) m.renderOrder = order;
      parent.add(m);
      return m;
    };
    function box(b, color, sx, sy, sz, x, y, z, o) { b.add(T.box, color, sx, sy, sz, x, y, z, o); }
    function glow(b, color, k, w, h, x, y, z, flatOnFloor) {
      b.add(T.plane, color, w, h, 1, x, y, z, { flat: true, k: k, rx: flatOnFloor ? -PI / 2 : 0 });
    }

    // Faixas em grade para o que se mexe por vértice (lava, calor, fumaça).
    function Grid() { this.pos = []; this.uv = []; this.idx = []; }
    Grid.prototype.strip = function (su, sv, fn) {
      var b = this.pos.length / 3, i, j;
      for (j = 0; j <= sv; j++) for (i = 0; i <= su; i++) {
        var p = fn(i / su, j / sv);
        this.pos.push(p[0], p[1], p[2]); this.uv.push(p[3], p[4]);
      }
      for (j = 0; j < sv; j++) for (i = 0; i < su; i++) {
        var a = b + j * (su + 1) + i, c = a + su + 1;
        this.idx.push(a, a + 1, c + 1, a, c + 1, c);
      }
    };
    Grid.prototype.geo = function (nx, ny, nz) {
      var n = this.pos.length / 3, nor = new Float32Array(n * 3), col = new Float32Array(n * 3), i;
      for (i = 0; i < n; i++) {
        nor[i * 3] = nx; nor[i * 3 + 1] = ny; nor[i * 3 + 2] = nz;
        col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 1;
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.setIndex(this.idx);
      return g;
    };

    // ---------- camadas de parallax ----------
    var layerSky = new THREE.Group(), layerFar = new THREE.Group(),
        layerMid = new THREE.Group(), layerNear = new THREE.Group(),
        layerFront = new THREE.Group();
    root.add(layerSky, layerFar, layerMid, layerNear, layerFront);

    // Planos largos que derivam e emendam sozinhos (nuvens e névoa).
    var drifts = [];
    function drift(parent, mat, w, h, tile, y, z, speed, order) {
      var g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
      for (var i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / tile);
      var m = new THREE.Mesh(g, mat);
      m.position.set(0, y, z); m.renderOrder = order;
      parent.add(m);
      drifts.push({ m: m, x: rnd() * tile, tile: tile, v: speed });
    }

    // ---------- céu nublado ----------
    var sky = new THREE.Mesh(new THREE.PlaneGeometry(340, 130),
      new THREE.MeshBasicMaterial({ map: skyTex, fog: false, depthWrite: false }));
    sky.position.set(0, 34, -95); sky.renderOrder = RO.sky;
    layerSky.add(sky);
    function cloudMat(color, opacity) {
      return new THREE.MeshBasicMaterial({
        map: cloudTex, transparent: true, opacity: opacity, color: color, depthWrite: false, fog: false
      });
    }
    drift(layerSky, cloudMat(0xc4ced8, 0.7), 480, 42, 160, 25, -88, 0.35, RO.cloud);
    drift(layerSky, cloudMat(0xd2dae2, 0.6), 420, 22, 104, 17, -80, 0.75, RO.cloud);
    drift(layerSky, cloudMat(0x98a4b2, 0.8), 420, 36, 128, 41, -72, 1.25, RO.cloud);

    var skyline = new THREE.Mesh(new THREE.PlaneGeometry(240, 30),
      new THREE.MeshBasicMaterial({ map: skylineTex, transparent: true, opacity: 0.92, depthWrite: false, fog: false }));
    skyline.position.set(0, 13.4, -64); skyline.renderOrder = RO.skyline;
    layerFar.add(skyline);

    // ---------- Tâmisa e ponte (fundo) ----------
    var far = new Batch(), farFac = new Batch(), farLit = new Batch(), farGlow = new Batch();
    var i, j, s, x, z;

    riverTex.repeat.set(9, 4);
    var river = new THREE.Mesh(new THREE.PlaneGeometry(220, 42),
      new THREE.MeshLambertMaterial({ map: riverTex }));
    river.rotation.x = -PI / 2; river.position.set(0, -0.55, -41.5);
    layerFar.add(river);

    var AO0 = { ao: 1.2 };
    box(far, 0x4d5b56, 120, 0.75, 5, 0, 1.78, -27, AO0);
    box(far, 0x6b7a73, 120, 0.16, 5.3, 0, 2.2, -27);
    box(far, 0x5d6b65, 120, 0.1, 0.14, 0, 2.74, -24.5);
    for (i = -29; i <= 29; i++) box(far, 0x55635d, 0.15, 0.5, 0.12, i * 2.05, 2.48, -24.5);
    for (i = -4; i <= 4; i++) {
      box(far, 0x6e695e, 1.5, 3.2, 5.4, i * 13, -0.1, -27, AO0);
      box(far, 0x807a6c, 1.8, 0.24, 5.7, i * 13, 1.36, -27);
      for (s = -1; s <= 1; s += 2) // arcos
        box(far, 0x46534e, 4.1, 0.3, 4.8, i * 13 + s * 2.67, 0.86, -27, { rz: s * 0.302, ao: 1.2 });
    }
    for (i = -5; i <= 5; i++) {
      x = i * 11;
      box(far, 0x2a3034, 0.13, 1.2, 0.13, x, 2.95, -24.6);
      box(farLit, 0xf2bf74, 0.34, 0.42, 0.34, x, 3.72, -24.6, { flat: true });
      glow(farGlow, 0xffb25e, 0.5, 2.8, 2.8, x, 3.72, -24.3);
      glow(farGlow, 0xff9c4a, 0.55, 0.9, 5.2, x, -0.48, -22.4, true); // reflexo na água
    }
    // luz da cidade tremendo no rio
    for (i = 0; i < 16; i++)
      glow(farGlow, i % 3 ? 0xe89a50 : 0x8fb0d4, rr(0.18, 0.34), rr(0.5, 1.2), rr(6, 12), rr(-46, 46), -0.47, rr(-39, -33), true);

    // ---------- Big Ben e Parlamento (fundo esquerdo) ----------
    var GOTH = cell(7);
    [far, farFac, farLit].forEach(function (b) { b.at(-26, 0, -44); });
    for (i = 0; i < 5; i++)
      farFac.add(T.box, i % 2 ? 0xf0ebe2 : 0xffffff, 6.8, 11, 7, -7.6 + i * 6.8, 5.5, 0, { uv: GOTH, ao: 9 });
    box(far, 0x9a8a6a, 34.4, 0.4, 7.4, 6, 11.1, 0);
    far.add(T.prism, 0x46505a, 34.2, 2.4, 6.8, 6, 11.3, 0);
    for (i = 0; i < 10; i++) {
      x = -10.7 + i * 3.71;
      box(far, 0x93835f, 0.75, 13, 0.75, x, 6.5, 3.5, { ao: 9 });
      far.add(T.cone4, 0x7a6b50, 0.62, 2.5, 0.62, x, 14.2, 3.5, { ry: PI / 4 });
    }
    box(far, 0x8a7a5c, 3.4, 4.4, 3.4, 16, 13.4, 0);
    far.add(T.cone4, 0x46505a, 2.5, 5.6, 2.5, 16, 18.4, 0, { ry: PI / 4 });
    // torre do relógio, mesma altura de sempre
    [far, farFac, farLit].forEach(function (b) { b.at(-21, 0, -41.8); });
    farFac.add(T.box, 0xffffff, 5.4, 11.6, 5.4, 0, 5.8, 0, { uv: GOTH, ao: 9 });
    farFac.add(T.box, 0xf6efe2, 5.4, 11.6, 5.4, 0, 17.4, 0, { uv: GOTH, ao: 9 });
    for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2) {
      box(far, 0x9c8c6a, 0.85, 30, 0.85, i * 2.62, 15, j * 2.62, { ao: 9 });
      far.add(T.cone4, 0x6e604a, 0.55, 2.4, 0.55, i * 2.75, 32.4, j * 2.75, { ry: PI / 4 });
    }
    box(far, 0xa89670, 6.3, 0.5, 6.3, 0, 23.2, 0);
    box(far, 0x8a7a5c, 5.9, 6.4, 5.9, 0, 26.6, 0);
    box(far, 0xa89670, 6.3, 0.4, 6.3, 0, 29.7, 0);
    box(far, 0x75664c, 6.2, 1.5, 6.2, 0, 30.65, 0);
    far.add(T.cone4, 0x3f4a56, 3.9, 3.6, 3.9, 0, 33.2, 0, { ry: PI / 4 });
    box(far, 0x8f7a48, 2.5, 0.25, 2.5, 0, 34.6, 0);
    box(farLit, 0xd9a659, 1.7, 1.0, 1.7, 0, 35.2, 0, { flat: true });
    far.add(T.cone4, 0x3f4a56, 1.9, 5.6, 1.9, 0, 38.6, 0, { ry: PI / 4 });
    [far, farFac, farLit].forEach(function (b) { b.home(); });
    var dial = new Batch().at(-21, 26.4, -41.8);
    dial.add(T.plane, 0xf0e6cc, 5, 5, 1, 0, 0, 2.99, { flat: true });
    dial.add(T.plane, 0xc4b896, 5, 5, 1, 2.99, 0, 0, { flat: true, ry: PI / 2 });
    dial.mesh(new THREE.MeshBasicMaterial({ map: clockTex, vertexColors: true }), layerFar, 'clock');
    glow(farGlow, 0xe0b070, 0.3, 11, 11, -21, 26.4, -38.4);

    // ---------- London Eye (fundo direito, gira devagar) ----------
    var EYE_X = 26, EYE_Z = -46;
    var eye = new THREE.Group(); eye.position.set(EYE_X, 15, EYE_Z); layerFar.add(eye);
    var eyeWheel = new THREE.Group(); eye.add(eyeWheel);
    var wheel = new Batch(), wheelLit = new Batch(), WAO = { ao: 0.001 };
    // a roda é montada no próprio centro: sem oclusão por altura
    wheel.at(0, 20, 0); wheelLit.at(0, 20, 0);
    wheel.add(T.ring, 0xc3ced8, 1, 1, 1, 0, 0, 0.55, WAO);
    wheel.add(T.ring, 0x9eabb8, 1, 1, 1, 0, 0, -0.55, WAO);
    for (i = 0; i < 10; i++) box(wheel, 0xa9b6c3, 0.14, 26.8, 0.14, 0, 0, 0, { rz: i * PI / 10, ao: 0.001 });
    for (i = 0; i < 28; i++) {
      var wa = i / 28 * TAU;
      box(wheel, 0xaab7c4, 0.14, 0.14, 1.1, Math.cos(wa) * 13.5, Math.sin(wa) * 13.5, 0, WAO);
      box(wheelLit, 0xa9c4e2, 0.26, 0.26, 0.26, Math.cos(wa) * 13.2, Math.sin(wa) * 13.2, 0.6, { flat: true });
    }
    wheel.add(T.wheel, 0xd0d8e0, 0.9, 2.6, 0.9, 0, 0, 0, { rx: PI / 2, ao: 0.001 });
    var wheelMesh = wheel.mesh(solidMat, eyeWheel, 'eye-wheel');
    var wheelLitMesh = wheelLit.mesh(litMat, eyeWheel, 'eye-lights');
    wheelMesh.geometry.translate(0, -20, 0); wheelLitMesh.geometry.translate(0, -20, 0);
    far.at(EYE_X, 0, EYE_Z);
    for (s = -1; s <= 1; s += 2) for (j = -1; j <= 1; j += 2)
      box(far, 0xb4c0cb, 0.6, 16.6, 0.6, s * 3.5, 7.5, j * 1.4, { rz: s * 0.4366, ao: 6 });
    box(far, 0x59626b, 17, 1.2, 5, 0, 0.4, 0);
    far.home();
    glow(farGlow, 0x7f9fc8, 0.14, 38, 38, EYE_X, 15, EYE_Z + 2);
    var CAPS = 20;
    var capsules = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7),
      new THREE.MeshLambertMaterial({ color: 0xcfdae5, emissive: 0x7ea2c6, emissiveIntensity: 0.4 }), CAPS);
    capsules.frustumCulled = false;
    eye.add(capsules);

    far.mesh(solidMat, layerFar, 'far');
    farFac.mesh(facadeMat, layerFar, 'far-stone');
    farLit.mesh(litMat, layerFar, 'far-lights');
    farGlow.mesh(farGlowMat, layerFar, 'far-glow', RO.farGlow);

    // ---------- prédios vitorianos (meio, atrás da arena) ----------
    // O centro fica aberto para o Tâmisa, com os prédios emoldurando a luta.
    var mid = new Batch(), midFac = new Batch(), chimneys = [];
    box(mid, 0x3a3d43, 120, 0.5, 30, 0, -0.31, -6); // chão de base
    function house(hx, hz, w, h, d, c, tint, roof, roofH, seed) {
      midFac.add(T.box, tint, w, h, d, hx, h / 2, hz, { uv: cell(c), ao: h * 0.6, warm: 0.3, warmH: 5 });
      box(mid, 0x7d7365, w + 0.3, 0.32, d + 0.3, hx, h + 0.1, hz);
      mid.add(T.prism, roof, w + 0.1, roofH, d + 0.2, hx, h + 0.26, hz);
      // mansarda
      box(mid, 0x5a5048, 1.1, 1.2, 1.4, hx, h + 0.75, hz + d * 0.3);
      mid.add(T.prism, roof, 1.4, 0.5, 1.6, hx, h + 1.35, hz + d * 0.3);
      box(mid, 0x39434f, 0.7, 0.75, 0.05, hx, h + 0.8, hz + d * 0.3 + 0.72);
      for (var q = -1; q <= 1; q += 2) {
        var cx = hx + q * w * 0.36, ch = roofH + 1.1;
        box(mid, 0x5e463a, 1, ch, 0.9, cx, h + ch / 2, hz - 0.3);
        box(mid, 0x7d7365, 1.16, 0.16, 1.06, cx, h + ch, hz - 0.3);
        for (var n = -1; n <= 1; n += 2)
          mid.add(T.cyl, 0x9c5d42, 0.14, 0.5, 0.14, cx + n * 0.25, h + ch + 0.32, hz - 0.3);
        if ((seed + (q > 0 ? 1 : 0)) % 3 === 0) chimneys.push([cx, h + ch + 0.55, hz - 0.3]);
      }
    }
    var TINTS = [0xffffff, 0xe2dad4, 0xd6dce4, 0xf2e2d6], ROOFS = [0x353b43, 0x3e373d, 0x30393d];
    for (i = 0; i < 11; i++) {
      if (i >= 4 && i <= 6) continue; // abertura para o rio
      house(-42 + i * 8.4 + rr(-0.2, 0.2), -17.5 - (i % 3) * 0.35, rr(8, 8.9), rr(12, 19), 6,
        3 + i % 4, TINTS[i % 4], ROOFS[i % 3], rr(2.2, 3.2), i);
    }
    // fileira mais perto, baixa, nas laterais
    [-15.5, -11.5, 11.5, 15.5].forEach(function (hx, n) {
      house(hx, -12.4 - (n % 2) * 0.12, 4, 7.5 + n % 2 * 1.6, 5, [0, 1, 2, 0][n], TINTS[(n + 1) % 4], ROOFS[n % 3], 1.6, n + 1);
    });
    // mureta do rio na abertura central
    box(mid, 0x7b776c, 26, 0.16, 0.42, 0, 1.0, -20.5);
    box(mid, 0x646056, 26, 0.24, 0.5, 0, 0.1, -20.5);
    for (i = -15; i <= 15; i++) box(mid, 0x716d62, i % 5 ? 0.2 : 0.55, 0.8, 0.3, i * 0.85, 0.55, -20.5);
    mid.mesh(solidMat, layerMid, 'mid');
    midFac.mesh(facadeMat, layerMid, 'facades');

    // fumacinha das chaminés
    var smokeGrid = new Grid(), smokeCount = Math.min(6, chimneys.length);
    for (i = 0; i < smokeCount; i++) (function (c) {
      smokeGrid.strip(1, 5, function (u, v) {
        return [c[0] + (u - 0.5) * 2.2, c[1] + v * 5, c[2] + 0.1, u, v];
      });
    })(chimneys[i]);
    var smokeGeo = smokeGrid.geo(0, 0, 1), smokePos = smokeGeo.attributes.position,
        smokeBase = new Float32Array(smokePos.array);
    var smoke = new THREE.Mesh(smokeGeo, new THREE.MeshBasicMaterial({
      map: smokeTex, color: 0x97a2ae, transparent: true, opacity: 0.5, depthWrite: false
    }));
    smoke.renderOrder = RO.smoke; smoke.frustumCulled = false; layerMid.add(smoke);

    // ---------- rua / arena andável limpa ----------
    asphaltTex.repeat.set(6, 2.6);
    var streetGeo = new THREE.PlaneGeometry(30, 13);
    var street = new THREE.Mesh(streetGeo,
      new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.5, metalness: 0.08 }));
    street.rotation.x = -PI / 2; street.position.set(0, 0, -1.5);
    street.receiveShadow = true;
    layerNear.add(street);
    var decal = new THREE.Mesh(streetGeo, new THREE.MeshLambertMaterial({
      map: decalTex, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    }));
    decal.rotation.x = -PI / 2; decal.position.set(0, 0.003, -1.5);
    decal.receiveShadow = true; decal.renderOrder = RO.street;
    layerNear.add(decal);

    var near = new Batch(), nearLit = new Batch(), nearGlow = new Batch();
    // calçadas com meio-fio e placas de pedra
    [[-7.6, 1], [4.6, -1]].forEach(function (w) {
      var zc = w[0], sg = w[1], o = { ao: 0.2, warm: 0.12, warmH: 0.6 };
      box(near, 0x34373c, 30, 0.2, 2.2, 0, 0.1, zc, { ao: 0.2 });
      // meio-fio 4 cm para fora da base: a face da frente nao pode ficar
      // no mesmo plano da calcada (z-fighting/glitch relatado por Pedro)
      box(near, 0x8c9094, 29.92, 0.23, 0.28, 0, 0.115, zc + sg * 1.0, { ao: 0.25 }); // 29,92: pontas tambem fora do plano das pontas da calcada
      var stones = [0x5c6168, 0x646a71, 0x565b63, 0x6a6e73];
      for (var c = 0; c < 30; c++) for (var r = 0; r < 2; r++)
        box(near, stones[Math.floor(rnd() * 4)], 0.96, 0.04, 0.88, -14.5 + c, 0.2,
          zc + sg * (r ? -0.62 : 0.32), o);
    });

    // grade baixa atrás da calçada, recortada contra o brilho da lava
    var RAIL = { ao: 0.6, warm: 0.16, warmH: 1.2 };
    box(near, 0x23272d, 19, 0.05, 0.05, 0, 1.02, -8.56, RAIL);
    box(near, 0x23272d, 19, 0.05, 0.05, 0, 0.42, -8.56, RAIL);
    for (i = 0; i <= 54; i++) {
      x = -9.45 + i * 0.35;
      var post = i % 9 === 0;
      box(near, 0x23272d, post ? 0.09 : 0.035, post ? 1.0 : 0.88, post ? 0.09 : 0.035, x, 0.7, -8.56, RAIL);
    }

    // ---------- lava da mentira do Loki nas bordas ----------
    var lavaGrid = new Grid(), LT = 4.6;
    function lavaStrip(w, d, cx, cz, su, sv) {
      lavaGrid.strip(su, sv, function (u, v) {
        var px = cx + (u - 0.5) * w, pz = cz - (v - 0.5) * d;
        return [px, 0.03, pz, px / LT, -pz / LT];
      });
    }
    lavaStrip(30, 3.4, 0, -9.6, 18, 2);       // fundo, atrás da calçada
    lavaStrip(7.5, 13, -10.6, -1.5, 5, 9);    // esquerda, fora do limite andável
    lavaStrip(7.5, 13, 10.6, -1.5, 5, 9);     // direita, fora do limite andável
    lavaStrip(30, 2.6, 0, 6.9, 12, 1);        // frente, abaixo da câmera
    var lavaGeo = lavaGrid.geo(0, 1, 0), lavaCol = lavaGeo.attributes.color, lavaP = lavaGeo.attributes.position;
    var lavaMat = new THREE.MeshLambertMaterial({
      map: crustTex, emissive: 0xffffff, emissiveMap: veinTex, emissiveIntensity: 0.7 * AJUSTE.lava
    });
    layerNear.add(new THREE.Mesh(lavaGeo, lavaMat));
    // segunda passada dos veios: cada trecho pulsa no próprio ritmo
    var veins = new THREE.Mesh(lavaGeo, additive(veinTex, 0.75 * AJUSTE.lava));
    veins.position.y = 0.004; veins.renderOrder = RO.lavaVein;
    layerNear.add(veins);

    // placas de asfalto e crosta quebradas, sempre depois de |x| = 6,6
    var ROCK = { ao: 0.3, warm: 0.4, warmH: 0.3 }, rocks = [0x2b2725, 0x35302e, 0x24211f];
    for (s = -1; s <= 1; s += 2) {
      for (i = 0; i < 18; i++)
        box(near, rocks[i % 3], rr(0.2, 0.5), rr(0.08, 0.2), rr(0.2, 0.5), s * rr(7.05, 7.45), 0.06,
          rr(-6.2, 3.2), { ry: rr(0, 3), rz: rr(-0.2, 0.2), ao: 0.3, warm: 0.4, warmH: 0.3 });
      for (i = 0; i < 9; i++)
        box(near, rocks[i % 3], rr(0.5, 1.2), rr(0.08, 0.24), rr(0.4, 0.9), s * rr(8.3, 13.4), 0.05,
          rr(-5.8, 3), { ry: rr(0, 3), rz: rr(-0.14, 0.14), ao: 0.3, warm: 0.4, warmH: 0.3 });
    }
    for (i = 0; i < 16; i++) box(near, rocks[i % 3], rr(0.4, 1.3), rr(0.1, 0.3), rr(0.3, 0.7), rr(-9, 9), 0.06, rr(-11, -9.1), ROCK);

    // calor tremendo sobre a lava, sempre atrás ou ao lado da luta
    var hazeGrid = new Grid(), hazeInfo = [];
    function hazeStrip(x0, x1, hz, h, segs, k) {
      hazeGrid.strip(segs, 1, function (u, v) {
        var px = x0 + (x1 - x0) * u;
        hazeInfo.push({ top: v, ph: px * 1.9 + hz, k: (u === 0 || u === 1) ? 0 : k });
        return [px, 0.04 + v * h, hz, px / 5, v];
      });
    }
    hazeStrip(-14.6, 14.6, -8.95, 2.7, 26, 0.5);
    hazeStrip(-14.2, -7.2, -5.8, 1.7, 7, 0.4);
    hazeStrip(7.2, 14.2, -5.8, 1.7, 7, 0.4);
    hazeStrip(-14.2, -7.3, -2.6, 1.2, 7, 0.3);
    hazeStrip(7.3, 14.2, -2.6, 1.2, 7, 0.3);
    var hazeGeo = hazeGrid.geo(0, 0, 1), hazePos = hazeGeo.attributes.position,
        hazeCol = hazeGeo.attributes.color, hazeBase = new Float32Array(hazePos.array);
    var haze = new THREE.Mesh(hazeGeo, additive(hazeTex, 0.8 * AJUSTE.calor));
    haze.renderOrder = RO.lavaGlow; haze.frustumCulled = false; layerNear.add(haze);

    // ---------- Points (brasas, chuva, respingos) ----------
    function makePoints(count, parent, order, params, colored) {
      var g = new THREE.BufferGeometry();
      var pa = new THREE.BufferAttribute(new Float32Array(count * 3), 3), ca = null;
      g.setAttribute('position', pa);
      if (colored) {
        ca = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
        g.setAttribute('color', ca); params.vertexColors = true;
      }
      params.transparent = true; params.depthWrite = false;
      var m = new THREE.Points(g, new THREE.PointsMaterial(params));
      m.renderOrder = order; m.frustumCulled = false;
      parent.add(m);
      return { pos: pa, col: ca };
    }
    var emberCount = 90, emberSeed = [];
    for (i = 0; i < emberCount; i++) {
      var back = i % 5 < 3;
      s = i % 2 ? 1 : -1;
      emberSeed.push({
        x: back ? rr(-14, 14) : s * rr(7.7, 13.6), z: back ? rr(-11, -8.8) : rr(-6, -1.2),
        a: rnd(), v: rr(0.12, 0.3), h: rr(1.8, 4.8), ph: rr(0, TAU)
      });
    }
    var embers = makePoints(emberCount, layerNear, RO.lavaGlow, {
      size: 0.11, map: softTex, fog: false, blending: THREE.AdditiveBlending
    }, true);

    // ---------- postes de luz londrinos ----------
    [-8.2, -4.1, 4.1, 8.2].forEach(function (px) {
      var pz = -6.9, iron = 0x252a31, o = { ao: 1.5, warm: 0.12, warmH: 1.6 };
      near.add(T.cyl, iron, 0.2, 0.3, 0.2, px, 0.37, pz, o);
      near.add(T.cyl, iron, 0.13, 0.5, 0.13, px, 0.75, pz, o);
      near.add(T.cyl, iron, 0.065, 3.3, 0.065, px, 2.6, pz, o);
      near.add(T.cyl, iron, 0.11, 0.1, 0.11, px, 1.55, pz, o);
      box(near, iron, 0.78, 0.05, 0.05, px, 3.85, pz);
      near.add(T.cyl, iron, 0.16, 0.08, 0.16, px, 4.27, pz);
      box(nearLit, 0xf6cb86, 0.3, 0.42, 0.3, px, 4.54, pz, { flat: true });
      for (var a = -1; a <= 1; a += 2) for (var b = -1; b <= 1; b += 2)
        box(near, iron, 0.045, 0.46, 0.045, px + a * 0.17, 4.54, pz + b * 0.17);
      near.add(T.cone4, iron, 0.34, 0.3, 0.34, px, 4.9, pz, { ry: PI / 4 });
      near.add(T.cyl, iron, 0.03, 0.18, 0.03, px, 5.1, pz);
      glow(nearGlow, 0xffb566, 0.42, 3.4, 3.4, px, 4.54, pz + 0.24);
      glow(nearGlow, 0xffc880, 0.5, 1.1, 1.1, px, 4.54, pz + 0.26);
      glow(nearGlow, 0xff9a4c, 0.2, 2.6, 0.9, px, 0.26, pz + 0.1, true);
    });

    // ---------- ônibus vermelho parado ao fundo, vazio ----------
    box(near, 0x3b3f45, 9.4, 0.24, 3, 13.8, 0.12, -8.7, { ao: 0.2, warm: 0.2, warmH: 0.5 });
    near.at(13.8, 0.24, -8.6, -0.06); nearLit.at(13.8, 0.24, -8.6, -0.06);
    var RED = 0xa81f20, GLASS = 0x222d38, BO = { ao: 1.6, warm: 0.16, warmH: 2 };
    box(near, 0x1c1e22, 7.4, 0.3, 2.36, 0, 0.42, 0, BO);
    box(near, RED, 7.6, 1.75, 2.5, 0, 1.36, 0, BO);
    box(near, 0xd8cfbe, 7.66, 0.24, 2.56, 0, 2.34, 0);
    box(near, RED, 7.6, 1.7, 2.5, 0, 3.3, 0);
    box(near, 0xb93432, 7.3, 0.16, 2.24, 0, 4.22, 0);
    for (i = 0; i < 6; i++) {
      x = -3.1 + i * 1.24;
      box(near, 0x5e1416, 1.1, 0.9, 0.04, x, 3.4, 1.26);
      box(near, GLASS, 0.98, 0.78, 0.06, x, 3.4, 1.27);
      box(near, 0x64788c, 0.98, 0.1, 0.07, x, 3.72, 1.275);
      box(nearLit, 0x7d6338, 0.86, 0.07, 0.07, x, 3.1, 1.275, { flat: true });
      box(near, 0x5e1416, 1.1, 0.84, 0.04, x, 1.72, 1.26);
      box(near, GLASS, 0.98, 0.72, 0.06, x, 1.72, 1.27);
      box(near, 0x64788c, 0.98, 0.09, 0.07, x, 2.0, 1.275);
    }
    for (s = -1; s <= 1; s += 2) { // frente (+x) e traseira (-x)
      box(near, GLASS, 0.06, 0.85, 2.0, s * 3.81, 3.4, 0);
      box(near, GLASS, 0.06, 0.85, 1.9, s * 3.81, 1.7, 0);
      box(near, 0x2a2d32, 0.1, 0.2, 2.4, s * 3.82, 0.62, 0);
      for (j = -1; j <= 1; j += 2)
        box(nearLit, s > 0 ? 0xd8c79a : 0xa3241a, 0.06, 0.18, 0.26, s * 3.83, 0.95, j * 0.95, { flat: true });
    }
    for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2) {
      box(near, 0x17181b, 1.4, 0.62, 0.06, i * 2.5, 0.75, j * 1.24);
      near.add(T.wheel, 0x1b1d21, 0.54, 0.34, 0.54, i * 2.5, 0.54, j * 1.16, { rx: PI / 2, ao: 0.8 });
      near.add(T.wheel, 0x8b9299, 0.24, 0.38, 0.24, i * 2.5, 0.54, j * 1.16, { rx: PI / 2, ao: 0.8 });
    }

    // ---------- cabine telefônica vermelha, vazia ----------
    near.at(-10.8, 0.22, -7.4, 0.12); nearLit.at(-10.8, 0.22, -7.4, 0.12);
    box(near, 0x2a2c30, 1.08, 0.12, 1.08, 0, 0.06, 0);
    box(near, RED, 0.98, 0.36, 0.98, 0, 0.3, 0, BO);
    box(nearLit, 0x7b6a45, 0.8, 1.9, 0.8, 0, 1.4, 0, { flat: true });
    for (i = -1; i <= 1; i += 2) for (j = -1; j <= 1; j += 2)
      box(near, RED, 0.14, 2.1, 0.14, i * 0.42, 1.4, j * 0.42, BO);
    for (i = 0; i < 6; i++) box(near, RED, 0.9, 0.05, 0.9, 0, 0.62 + i * 0.32, 0, BO);
    for (s = -1; s <= 1; s += 2) {
      box(near, RED, 0.04, 1.9, 0.86, s * 0.15, 1.4, 0, BO);
      box(near, RED, 0.86, 1.9, 0.04, 0, 1.4, s * 0.15, BO);
    }
    box(near, RED, 1.02, 0.34, 1.02, 0, 2.52, 0);
    box(nearLit, 0xd9cba4, 0.74, 0.15, 0.03, 0, 2.53, 0.52, { flat: true });
    box(nearLit, 0xb3a785, 0.03, 0.15, 0.74, 0.52, 2.53, 0, { flat: true });
    near.add(T.dome, 0x8f1c1d, 0.5, 0.18, 0.5, 0, 2.68, 0);
    near.home(); nearLit.home();

    near.mesh(solidMat, layerNear, 'near');
    nearLit.mesh(litMat, layerNear, 'near-lights');
    nearGlow.mesh(nearGlowMat, layerNear, 'near-glow', RO.lavaGlow);

    // ---------- chuva fina, respingos e névoa (frente) ----------
    var rainCount = 440, rainSeed = [];
    for (i = 0; i < rainCount; i++)
      rainSeed.push({ x: rr(-16, 16), y: rr(0, 13), z: rr(-13, 2.4), v: rr(8, 11.5) });
    var rain = makePoints(rainCount, layerFront, RO.rain, {
      color: 0xb9c8d8, size: 0.36, map: rainTex, opacity: 0.42 * AJUSTE.chuva
    });
    var splashCount = 46, splashSeed = [];
    for (i = 0; i < splashCount; i++) splashSeed.push({ x: rr(-13, 13), z: rr(-6.2, 3), a: rnd() });
    var splashes = makePoints(splashCount, layerFront, RO.rain, {
      color: 0x9fb2c6, size: 0.15, map: splashTex, opacity: 0.6 * AJUSTE.chuva,
      fog: false, blending: THREE.AdditiveBlending
    }, true);

    function mistMat(color, opacity) {
      return new THREE.MeshBasicMaterial({
        map: mistTex, transparent: true, opacity: opacity * AJUSTE.nevoa, color: color, depthWrite: false, fog: false
      });
    }
    drift(layerFront, mistMat(0xa9b6c4, 0.6), 180, 6, 40, 1.5, -22.5, 0.45, RO.mist);  // sobre o Tâmisa
    drift(layerFront, mistMat(0xa3afbc, 0.42), 120, 4.6, 30, 1.7, -14.2, 0.7, RO.mist); // entre os prédios
    drift(layerFront, mistMat(0xb09c90, 0.2), 80, 2, 19, 0.85, -7.6, 1.0, RO.mist);     // rente à calçada

    // moldes já copiados para as malhas finais
    Object.keys(T).forEach(function (k) { T[k].dispose(); });

    // ---------- animação ----------
    var lastT = 0;
    root.userData.update = function (t) {
      var dt = Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
      var n, k, a, o, q;

      // London Eye girando devagar, cápsulas sempre em pé
      var rot = t * 0.045;
      eyeWheel.rotation.z = rot;
      _q.set(0, 0, 0, 1); _s.set(0.95, 0.62, 0.62);
      for (n = 0; n < CAPS; n++) {
        a = n / CAPS * TAU + rot;
        _m.compose(_p.set(Math.cos(a) * 13.9, Math.sin(a) * 13.9, 0), _q, _s);
        capsules.setMatrixAt(n, _m);
      }
      capsules.instanceMatrix.needsUpdate = true;

      // nuvens e névoa derivando em ritmos diferentes
      for (n = 0; n < drifts.length; n++) {
        o = drifts[n];
        o.x = (o.x + dt * o.v) % o.tile;
        o.m.position.x = o.x - o.tile / 2;
      }
      riverTex.offset.x = (t * 0.006) % 1;
      farGlowMat.opacity = (0.76 + Math.sin(t * 1.3) * 0.05) * AJUSTE.halos;

      // fumaça ondulando
      var sa = smokePos.array;
      for (n = 0; n < sa.length; n += 3) {
        k = (n / 3 % 12) >> 1; // altura do vértice na coluna, de 0 a 5
        sa[n] = smokeBase[n] + k * 0.16 + Math.sin(t * 0.9 - k * 0.9 + smokeBase[n + 2] + n * 0.002) * 0.09 * k;
      }
      smokePos.needsUpdate = true;

      // lava pulsando por trechos
      lavaMat.emissiveIntensity = (0.66 + Math.sin(t * 1.3) * 0.07) * AJUSTE.lava;
      var lp = lavaP.array, lc = lavaCol.array;
      for (n = 0; n < lp.length; n += 3) {
        k = 0.42 + 0.26 * Math.sin(t * 1.7 + lp[n] * 0.7 + lp[n + 2] * 0.9) +
            0.16 * Math.sin(t * 3.7 - lp[n] * 1.3 + lp[n + 2] * 1.7);
        if (k < 0.05) k = 0.05;
        lc[n] = k; lc[n + 1] = k * 0.9; lc[n + 2] = k * 0.7;
      }
      lavaCol.needsUpdate = true;

      // calor tremendo
      var hp = hazePos.array, hc = hazeCol.array;
      for (n = 0; n < hazeInfo.length; n++) {
        o = hazeInfo[n]; q = n * 3;
        if (o.top) {
          hp[q] = hazeBase[q] + Math.sin(t * 2.6 + o.ph) * 0.15;
          hp[q + 1] = hazeBase[q + 1] + Math.sin(t * 3.4 + o.ph * 1.7) * 0.16;
        }
        k = o.k * (0.8 + 0.2 * Math.sin(t * 1.9 + o.ph * 0.6));
        hc[q] = k; hc[q + 1] = k * 0.36; hc[q + 2] = k * 0.1;
      }
      hazePos.needsUpdate = true; hazeCol.needsUpdate = true;

      // brasas subindo e apagando
      var ep = embers.pos.array, ec = embers.col.array;
      for (n = 0; n < emberCount; n++) {
        o = emberSeed[n]; q = n * 3;
        o.a += dt * o.v; if (o.a > 1) o.a -= 1;
        ep[q] = o.x + Math.sin(t * 1.6 + o.ph) * 0.32;
        ep[q + 1] = 0.05 + o.a * o.h;
        ep[q + 2] = o.z;
        k = Math.sin(o.a * PI) * (0.75 + 0.25 * Math.sin(t * 9 + o.ph));
        ec[q] = k; ec[q + 1] = k * (0.62 - o.a * 0.36); ec[q + 2] = k * 0.12;
      }
      embers.pos.needsUpdate = true; embers.col.needsUpdate = true;

      // chuva fina com leve vento
      var rp = rain.pos.array;
      for (n = 0; n < rainCount; n++) {
        o = rainSeed[n]; q = n * 3;
        o.y -= dt * o.v; o.x += dt * 1.1;
        if (o.y < 0) { o.y += 13; o.x = rr(-16, 16); }
        if (o.x > 17) o.x = -17;
        rp[q] = o.x; rp[q + 1] = o.y; rp[q + 2] = o.z;
      }
      rain.pos.needsUpdate = true;

      // respingos discretos no asfalto
      var pp = splashes.pos.array, pc = splashes.col.array;
      for (n = 0; n < splashCount; n++) {
        o = splashSeed[n]; q = n * 3;
        o.a += dt * 3;
        if (o.a > 1) { o.a = 0; o.x = rr(-13, 13); o.z = rr(-6.2, 3); }
        pp[q] = o.x; pp[q + 1] = 0.04 + 0.04 * o.a; pp[q + 2] = o.z;
        pc[q] = pc[q + 1] = pc[q + 2] = (1 - o.a) * 0.6;
      }
      splashes.pos.needsUpdate = true; splashes.col.needsUpdate = true;
    };
    root.userData.update(0); // primeiro quadro já montado

    root.userData.dispose = function () {
      root.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.isInstancedMesh && o.dispose) o.dispose();
        if (o.material) {
          (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.dispose(); });
        }
      });
      textures.forEach(function (tx) { tx.dispose(); });
      textures.length = 0;
      root.userData.update = function () {};
    };

    return root;
  }

  var api = { LONDON_STAGE: LONDON_STAGE, createLondonStage: createLondonStage };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.LONDON_STAGE = LONDON_STAGE;
  global.createLondonStage = createLondonStage;
})(typeof window !== 'undefined' ? window : globalThis);
