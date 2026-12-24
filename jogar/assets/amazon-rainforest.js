// ============================================================
// AMAZON RAINFOREST — cenario procedural do Eternal War
// Versao definitiva. Aldeia de palha sobre palafitas em frente
// a clareira da luta, arvores gigantes com sapopemas e cipos,
// totens e monolitos com simbolo de raio, rio a direita do fundo.
//
// Organizacao:
//  - mundo W em escala 0.55, recuado (z -5.45), como sempre foi
//    (x' = 0.55x, z' = 0.55z - 5.45)
//  - geometria estatica gravada direto em "baldes", um por
//    material: nao depende de BufferGeometryUtils
//  - vegetacao inteira num atlas unico (um material)
//  - floresta, palmeiras, samambaias e bananeiras instanciadas
//  - vento por vertice (leve) em folhas, cipos e tecidos
//  - transparencias com renderOrder negativo, antes dos golpes
//  - nenhuma pessoa, nenhuma luz pontual, nenhum arquivo externo
// ============================================================
(function (global) {
  'use strict';

  var AMAZON_RAINFOREST_STAGE = {
    id: 'amazon-rainforest',
    name: 'Amazon Rainforest',
    music: 'assets/amazon-rainforest-musica.mp3',
    groundY: 0,
    background: { top: '#c9e3b2', middle: '#a9c79a', bottom: '#6b8c5c' },
    fog: { color: 0x93b48f, near: 15, far: 88 },
    fogIntro: { near: 22, far: 120 },
    lights: {
      hemiSky: 0xdcefc8, hemiGround: 0x3f5228, hemiIntensity: 1.15,
      sunColor: 0xffe4a4, sunIntensity: 2.0, sunPosition: [9, 16, 3],
      rimColor: 0xa8d88a, rimIntensity: 0.55
    },
    exposure: 1.1,
    cineDuration: 7.6,
    // floresta -> rio -> aldeia -> clareira. Todas as posicoes
    // ficam na frente da arena: a camera nao cruza estrutura.
    cineShots: [
      [[-10.5, 7.2, 11], [2, 3.4, -14]],
      [[7.2, 3.6, 5.8], [9.4, 1.2, -12]],
      [[-2.6, 2.0, 7.6], [0, 1.9, -6]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  function createAmazonRainforestStage(T) {
    // ---------- utilidades ----------
    var TAU = Math.PI * 2, NO = {};
    var sd = 11;
    function R() { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }
    function rr(a, b) { return a + (b - a) * R(); }
    function pick(a) { return a[(R() * a.length) | 0]; }
    function V(x, y, z) { return new T.Vector3(x, y, z); }
    function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function smooth(a, b, v) {
      var t = clamp((v - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    }
    function C(h) { return new T.Color(h); }
    function jit(h, d) {
      var c = C(h), f = 1 + rr(-d, d);
      c.r *= f * rr(0.97, 1.03); c.g *= f; c.b *= f * rr(0.94, 1.06);
      return c;
    }
    function mixc(a, b, t) { return C(a).lerp(C(b), t); }
    function angDist(a, b) {
      var d = Math.abs((a - b) % TAU);
      return d > Math.PI ? TAU - d : d;
    }

    var root = new T.Group();
    root.userData.stage = AMAZON_RAINFOREST_STAGE;
    var W = new T.Group();
    W.scale.setScalar(0.55);
    W.position.set(0, -0.02, -5.45);
    root.add(W);

    // ---------- ruido periodico (texturas e relevo) ----------
    var PN = new Float32Array(4096);
    for (var pi = 0; pi < 4096; pi++) PN[pi] = R();
    function n2(x, y, px, py) {
      var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
      fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px;
      var y0 = ((yi % py) + py) % py, y1 = (y0 + 1) % py;
      var a = PN[y0 * 64 + x0], b = PN[y0 * 64 + x1];
      var c = PN[y1 * 64 + x0], d = PN[y1 * 64 + x1];
      return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
    }
    function fbm(u, v, fu, fv, oct) {
      var s = 0, a = 0.5, t = 0;
      for (; oct > 0; oct--) {
        s += a * n2(u * fu, v * fv, fu, fv);
        t += a; a *= 0.5;
        fu = Math.min(64, fu * 2); fv = Math.min(64, fv * 2);
      }
      return s / t;
    }
    function ns(x, z) { return n2(x, z, 64, 64); }

    // ---------- canvas e texturas ----------
    function cnv(w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    }
    function pix(w, h, fn) {
      var c = cnv(w, h), x = c.getContext('2d');
      var im = x.createImageData(w, h), d = im.data, o = [0, 0, 0, 255], k = 0;
      for (var j = 0; j < h; j++) {
        for (var i = 0; i < w; i++) {
          o[3] = 255;
          fn(i / w, j / h, o);
          d[k++] = o[0]; d[k++] = o[1]; d[k++] = o[2]; d[k++] = o[3];
        }
      }
      x.putImageData(im, 0, 0);
      return c;
    }
    function finishTex(t, wrap, linear) {
      if (!linear && T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
      if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 4;
      t.needsUpdate = true;
      return t;
    }
    function tex(c, wrap, linear) { return finishTex(new T.CanvasTexture(c), wrap, linear); }
    // textura com recorte: preenche o RGB dos pixels vazios com
    // uma cor de sangria, evitando contorno preto nas folhas
    function cutTex(c, r, g, b) {
      var w = c.width, h = c.height, t;
      try {
        var s = c.getContext('2d').getImageData(0, 0, w, h).data;
        var d = new Uint8Array(w * h * 4);
        for (var y = 0; y < h; y++) {
          for (var x = 0; x < w; x++) {
            var i = (y * w + x) * 4, o = ((h - 1 - y) * w + x) * 4, a = s[i + 3];
            d[o] = a < 8 ? r : s[i];
            d[o + 1] = a < 8 ? g : s[i + 1];
            d[o + 2] = a < 8 ? b : s[i + 2];
            d[o + 3] = a;
          }
        }
        t = new T.DataTexture(d, w, h, T.RGBAFormat);
        t.magFilter = T.LinearFilter;
        t.minFilter = T.LinearMipmapLinearFilter;
        t.generateMipmaps = true;
      } catch (e) {
        t = new T.CanvasTexture(c);
      }
      return finishTex(t, false, false);
    }
    function grey(o, l, r, g, b) { o[0] = l * r; o[1] = l * g; o[2] = l * b; }

    var barkTex = tex(pix(256, 256, function (u, v, o) {
      var wv = fbm(u, v, 4, 4, 2) * 0.12;
      var g = fbm(u + wv, v, 14, 3, 3);
      var f = Math.pow(Math.abs(g * 2 - 1), 0.55);
      var l = 118 + 118 * f + 26 * (fbm(u, v, 32, 32, 1) - 0.5);
      var m = smooth(0.55, 0.75, fbm(u, v, 3, 3, 3));
      grey(o, l, 1 - 0.08 * m, 0.98 + 0.03 * m, 0.92 - 0.1 * m);
    }), true);

    function woodPix(along, across, o) {
      var g = fbm(along, across, 2, 16, 3);
      var l = 172 + 62 * (g - 0.35) + 15 * Math.sin(TAU * (across * 7 + g * 1.6));
      if (fbm(along, across, 3, 40, 2) < 0.3) l *= 0.74;
      grey(o, l, 1, 0.96, 0.9);
    }
    var woodTex = tex(pix(256, 256, function (u, v, o) { woodPix(u, v, o); }), true);

    var weaveTex = tex(pix(256, 256, function (u, v, o) {
      var cu = u * 16, cv = v * 16, h = (Math.floor(cu) + Math.floor(cv)) % 2;
      var ac = h ? cv % 1 : cu % 1, al = h ? cu % 1 : cv % 1;
      var s = Math.pow(Math.sin(Math.PI * ac), 0.6) * (0.62 + 0.38 * Math.sin(Math.PI * al));
      var l = 88 + 140 * s + 40 * (fbm(u, v, h ? 6 : 48, h ? 48 : 6, 1) - 0.5);
      l *= 0.86 + 0.28 * fbm(u, v, 4, 4, 2);
      grey(o, l, 1, 0.94, 0.8);
    }), true);

    // palha: fios desenhados, base desfiada em transparencia
    var strawTex = (function () {
      var c = cnv(512, 512), x = c.getContext('2d'), i, k;
      x.fillStyle = 'rgb(172,150,104)'; x.fillRect(0, 0, 512, 400);
      for (i = 0; i < 1500; i++) {
        var q = i / 1500, px = rr(0, 512), py = rr(-60, 420), len = rr(80, 190);
        var ey = Math.min(506, py + len), l = rr(0.55, 0.8) + q * 0.28, sl = rr(-12, 12);
        x.strokeStyle = 'rgb(' + ((250 * l) | 0) + ',' + ((226 * l) | 0) + ',' + ((166 * l) | 0) + ')';
        x.lineWidth = rr(1.4, 4);
        for (k = -1; k <= 1; k++) {
          if (px + k * 512 < -20 || px + k * 512 > 532) continue;
          x.beginPath(); x.moveTo(px + k * 512, py); x.lineTo(px + k * 512 + sl, ey); x.stroke();
        }
      }
      var t = cutTex(c, 176, 152, 104);
      t.wrapS = T.RepeatWrapping;
      return t;
    })();

    // atlas madeira/pedra: [madeira+raio][madeira][pedra+raio][pedra]
    var glyphTex = (function () {
      var c = cnv(1024, 512), x = c.getContext('2d'), i;
      x.drawImage(pix(256, 256, function (u, v, o) { woodPix(v, u, o); }), 0, 0, 512, 512);
      x.drawImage(pix(256, 256, function (u, v, o) {
        var g = fbm(u, v, 5, 5, 4), l = 150 + 95 * g;
        if (Math.abs(fbm(u, v, 4, 4, 3) - 0.5) < 0.012) l *= 0.68;
        var m = smooth(0.52, 0.8, fbm(u, v, 3, 3, 3) * 0.65 + v * 0.42);
        grey(o, l, 1 - 0.28 * m, 1, 0.94 - 0.4 * m);
      }), 512, 0, 512, 512);
      var P = [[78, 28], [40, 128], [68, 128], [50, 226], [96, 104], [66, 104]];
      function bolt(ox, dx, dy) {
        x.beginPath();
        P.forEach(function (p, n) {
          var X0 = ox + p[0] * 2 - 8 + dx, Y0 = p[1] * 1.72 + 38 + dy;
          if (n) x.lineTo(X0, Y0); else x.moveTo(X0, Y0);
        });
        x.closePath();
      }
      [0, 512].forEach(function (ox) {
        x.lineJoin = 'round';
        // moldura entalhada
        x.strokeStyle = 'rgba(35,26,14,.6)'; x.lineWidth = 9; x.strokeRect(ox + 20, 20, 216, 472);
        x.strokeStyle = 'rgba(255,250,215,.4)'; x.lineWidth = 3; x.strokeRect(ox + 26, 26, 204, 460);
        x.fillStyle = 'rgba(35,26,14,.5)';
        for (i = 0; i < 6; i++) {
          x.beginPath(); x.moveTo(ox + 34 + i * 32, 34); x.lineTo(ox + 62 + i * 32, 34);
          x.lineTo(ox + 48 + i * 32, 56); x.fill();
          x.beginPath(); x.moveTo(ox + 34 + i * 32, 478); x.lineTo(ox + 62 + i * 32, 478);
          x.lineTo(ox + 48 + i * 32, 456); x.fill();
        }
        // raio: sombra do entalhe, preenchimento, fio de luz
        x.strokeStyle = 'rgba(28,20,10,.8)'; x.lineWidth = 22; bolt(ox, 2, 3); x.stroke();
        x.fillStyle = 'rgba(70,54,26,.7)'; bolt(ox, 0, 0); x.fill();
        x.strokeStyle = '#f0e6b4'; x.lineWidth = 11; bolt(ox, 0, 0); x.stroke();
        x.strokeStyle = 'rgba(255,255,240,.7)'; x.lineWidth = 3; bolt(ox, -2, -2); x.stroke();
      });
      return tex(c, false);
    })();

    // ---------- atlas da vegetacao (tons claros neutros; a cor
    // vem do vertice) ----------
    function cell(x, y, w, h) {
      return [(x + 4) / 1024, 1 - (y + h - 4) / 1024, (x + w - 4) / 1024, 1 - (y + 4) / 1024];
    }
    var cLEAF = cell(0, 0, 512, 512), cSOLID = cell(512, 0, 512, 512);
    var cFROND = cell(0, 512, 256, 512), cBANANA = cell(256, 512, 256, 512);
    var cPAD = cell(512, 512, 256, 256), cFLOWER = cell(768, 512, 256, 256);
    var cSTEM = cell(512, 768, 256, 256), cREED = cell(768, 768, 256, 256);
    var vegTex = (function () {
      var c = cnv(1024, 1024), x = c.getContext('2d'), i, a, q, t;
      function tone(l) {
        l = clamp(l, 0, 1);
        return 'rgb(' + ((l * 238) | 0) + ',' + ((l * 252) | 0) + ',' + ((l * 206) | 0) + ')';
      }
      function leaf(px, py, len, w, ang, l) {
        x.save(); x.translate(px, py); x.rotate(ang);
        x.fillStyle = tone(l);
        x.beginPath(); x.moveTo(0, 0);
        x.quadraticCurveTo(len * 0.42, -w, len, 0);
        x.quadraticCurveTo(len * 0.42, w, 0, 0); x.fill();
        x.fillStyle = 'rgba(20,40,10,.16)';
        x.beginPath(); x.moveTo(0, 0);
        x.quadraticCurveTo(len * 0.42, w, len, 0); x.closePath(); x.fill();
        x.strokeStyle = tone(l * 1.22); x.lineWidth = Math.max(1, w * 0.1);
        x.beginPath(); x.moveTo(0, 0); x.lineTo(len * 0.9, 0); x.stroke();
        x.restore();
      }
      // ramo de folhas
      for (i = 0; i < 150; i++) {
        q = i / 150; a = rr(0, TAU);
        var rad = (1 - q * 0.75) * 178 * Math.sqrt(R());
        leaf(256 + Math.cos(a) * rad, 256 + Math.sin(a) * rad, rr(40, 66), rr(13, 20),
          a + rr(-0.8, 0.8), 0.46 + 0.48 * q + rr(-0.06, 0.06));
      }
      // folhagem fechada
      x.save(); x.beginPath(); x.rect(512, 0, 512, 512); x.clip();
      x.fillStyle = tone(0.42); x.fillRect(512, 0, 512, 512);
      for (i = 0; i < 520; i++) {
        leaf(rr(500, 1024), rr(-10, 512), rr(30, 54), rr(10, 17), rr(0, TAU),
          0.44 + 0.46 * i / 520 + rr(-0.07, 0.07));
      }
      x.restore();
      // fronde (samambaia e palmeira)
      for (i = 0; i < 30; i++) {
        t = i / 29;
        var fy = 1000 - t * 455, fl = 112 * Math.pow(Math.sin(Math.PI * (0.16 + 0.8 * t)), 0.8);
        leaf(128, fy, fl, 9, -0.6, 0.62 + 0.26 * t + rr(-0.05, 0.05));
        leaf(128, fy, fl, 9, Math.PI + 0.6, 0.56 + 0.26 * t + rr(-0.05, 0.05));
      }
      x.strokeStyle = tone(0.8); x.lineWidth = 6;
      x.beginPath(); x.moveTo(128, 1019); x.lineTo(128, 530); x.stroke();
      // folha de bananeira
      x.fillStyle = tone(0.78);
      x.beginPath(); x.moveTo(384, 1018);
      x.bezierCurveTo(250, 930, 270, 610, 384, 520);
      x.bezierCurveTo(498, 610, 518, 930, 384, 1018); x.fill();
      x.save(); x.globalCompositeOperation = 'source-atop';
      for (i = 0; i < 40; i++) {
        var by = 1010 - i * 12.5;
        x.strokeStyle = i % 2 ? 'rgba(30,60,15,.22)' : 'rgba(255,255,220,.25)';
        x.lineWidth = 3;
        x.beginPath(); x.moveTo(268, by - 46); x.lineTo(384, by); x.lineTo(500, by - 46); x.stroke();
      }
      x.fillStyle = 'rgba(20,45,10,.14)'; x.fillRect(384, 512, 128, 512);
      x.restore();
      x.save(); x.beginPath(); x.rect(260, 516, 248, 504); x.clip();
      x.globalCompositeOperation = 'destination-out';
      for (i = 0; i < 9; i++) {
        var ty = rr(610, 950), sg = i % 2 ? 1 : -1, dep = rr(30, 66);
        x.beginPath(); x.moveTo(384 + sg * 122, ty - 50); x.lineTo(384 + sg * (122 - dep), ty - 10);
        x.lineTo(384 + sg * 122, ty - 32); x.fill();
      }
      x.restore();
      x.strokeStyle = tone(1); x.lineWidth = 7;
      x.beginPath(); x.moveTo(384, 1018); x.lineTo(384, 530); x.stroke();
      // vitoria-regia
      x.fillStyle = tone(0.74);
      x.beginPath(); x.moveTo(640, 640); x.arc(640, 640, 120, 0.12, TAU - 0.12); x.closePath(); x.fill();
      for (i = 1; i < 24; i++) {
        a = i / 24 * TAU;
        x.strokeStyle = 'rgba(255,255,210,.5)'; x.lineWidth = 2.6;
        x.beginPath(); x.moveTo(640, 640);
        x.lineTo(640 + Math.cos(a) * 114, 640 + Math.sin(a) * 114); x.stroke();
      }
      x.strokeStyle = 'rgba(30,60,20,.25)'; x.lineWidth = 2;
      for (i = 1; i < 5; i++) { x.beginPath(); x.arc(640, 640, i * 25, 0.15, TAU - 0.15); x.stroke(); }
      x.strokeStyle = tone(0.96); x.lineWidth = 6;
      x.beginPath(); x.arc(640, 640, 116, 0.13, TAU - 0.13); x.stroke();
      // flor
      for (i = 0; i < 12; i++) {
        a = i / 6 * TAU + (i > 5 ? 0.52 : 0);
        x.save(); x.translate(896, 640); x.rotate(a);
        var pl = i > 5 ? 82 : 114;
        x.fillStyle = i > 5 ? '#ffffff' : '#dcdcdc';
        x.beginPath(); x.moveTo(0, 0);
        x.quadraticCurveTo(pl * 0.6, -42, pl, 0); x.quadraticCurveTo(pl * 0.6, 42, 0, 0); x.fill();
        x.strokeStyle = 'rgba(120,90,90,.35)'; x.lineWidth = 2;
        x.beginPath(); x.moveTo(8, 0); x.lineTo(pl * 0.8, 0); x.stroke();
        x.restore();
      }
      x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(896, 640, 17, 0, 7); x.fill();
      // caule/casca
      x.save(); x.beginPath(); x.rect(512, 768, 256, 256); x.clip();
      x.fillStyle = 'rgb(182,178,160)'; x.fillRect(512, 768, 256, 256);
      for (i = 0; i < 220; i++) {
        var gl = rr(110, 240) | 0;
        x.fillStyle = 'rgba(' + gl + ',' + gl + ',' + ((gl * 0.88) | 0) + ',.5)';
        x.fillRect(rr(508, 768), rr(740, 1024), rr(2, 7), rr(20, 120));
      }
      x.restore();
      // juncos
      for (i = 0; i < 20; i++) {
        var rx = 896 + rr(-62, 62), hx = clamp(rx + rr(-52, 52), 782, 1010), hy = rr(784, 890);
        x.strokeStyle = tone(rr(0.55, 0.95)); x.lineWidth = rr(4, 8);
        x.beginPath(); x.moveTo(rx, 1019); x.quadraticCurveTo(rx, (hy + 1019) / 2, hx, hy); x.stroke();
        if (i % 5 === 0) { x.fillStyle = 'rgb(150,116,70)'; x.fillRect(hx - 5, hy - 4, 10, 40); }
      }
      return cutTex(c, 150, 162, 120);
    })();

    // chao da floresta: neutro; a cor macro vem dos vertices
    var groundTex = (function () {
      var c = pix(512, 512, function (u, v, o) {
        var l = 128 + 92 * fbm(u, v, 6, 6, 5) + rr(-12, 12);
        var m = fbm(u, v, 4, 4, 3);
        grey(o, l, 0.9 + 0.2 * m, 1, 0.76 + 0.1 * m);
      });
      var x = c.getContext('2d');
      for (var i = 0; i < 760; i++) {
        var px = rr(0, 512), py = rr(0, 512), a = rr(0, TAU), s = rr(3, 9);
        x.fillStyle = pick(['rgba(214,196,130,.4)', 'rgba(90,82,50,.4)', 'rgba(170,140,86,.42)',
          'rgba(196,222,140,.35)', 'rgba(70,86,44,.4)']);
        for (var ox = -512; ox <= 512; ox += 512) {
          for (var oy = -512; oy <= 512; oy += 512) {
            if (px + ox < -10 || px + ox > 522 || py + oy < -10 || py + oy > 522) continue;
            x.save(); x.translate(px + ox, py + oy); x.rotate(a);
            x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * 0.6, s, 0);
            x.quadraticCurveTo(0, s * 0.6, -s, 0); x.fill();
            x.restore();
          }
        }
      }
      return tex(c, true);
    })();

    // ---------- materiais compartilhados ----------
    // "gain" compensa o escurecimento medio da textura
    function LM(map, gain, o) {
      var m = new T.MeshLambertMaterial(Object.assign({ vertexColors: true }, o || {}));
      if (map) m.map = map;
      m.color.setScalar(gain);
      return m;
    }
    var windT = { value: 0 };
    function wind(m, speed, fy) {
      var f = { value: new T.Vector2(speed, fy) };
      m.onBeforeCompile = function (s) {
        s.uniforms.uWT = windT;
        s.uniforms.uWF = f;
        s.vertexShader = s.vertexShader
          .replace('#include <common>',
            '#include <common>\nattribute float aSway;\nuniform float uWT;\nuniform vec2 uWF;')
          .replace('#include <begin_vertex>', [
            '#include <begin_vertex>',
            'float wPh = position.x*0.31 + position.z*0.23 + position.y*uWF.y;',
            '#ifdef USE_INSTANCING',
            'wPh += instanceMatrix[3][0]*0.7 + instanceMatrix[3][2]*0.5;',
            '#endif',
            'transformed.x += aSway*(sin(uWT*uWF.x + wPh) + 0.4*sin(uWT*uWF.x*2.3 + wPh*1.7));',
            'transformed.z += aSway*0.6*cos(uWT*uWF.x*0.8 + wPh);'
          ].join('\n'));
      };
      return m;
    }
    var MT = {
      bark: LM(barkTex, 1.7),
      wood: LM(woodTex, 1.65, { side: T.DoubleSide }),
      weave: LM(weaveTex, 1.8),
      straw: LM(strawTex, 1.5, { side: T.DoubleSide, alphaTest: 0.4 }),
      glyph: LM(glyphTex, 1.5),
      veg: wind(LM(vegTex, 1.8, { side: T.DoubleSide, alphaTest: 0.36 }), 1.0, 0.05),
      cloth: wind(LM(null, 1, { side: T.DoubleSide }), 2.2, 0.9)
    };

    // ---------- gravador de geometria por material ----------
    var B = {};
    function bk(n) { return B[n] || (B[n] = { p: [], n: [], u: [], c: [], s: [], i: [], k: 0 }); }
    function emit(b, p, n, u, v, c, f, s) {
      b.p.push(p.x, p.y, p.z);
      b.n.push(n.x, n.y, n.z);
      b.u.push(u, v);
      b.c.push(c.r * f, c.g * f, c.b * f);
      b.s.push(s);
      return b.k++;
    }
    function grid(b, base, rows, cols) {
      for (var i = 0; i < rows - 1; i++) {
        for (var j = 0; j < cols - 1; j++) {
          var a = base + i * cols + j, d = a + cols;
          b.i.push(a, a + 1, d, a + 1, d + 1, d);
        }
      }
    }
    function geoOf(name) {
      var b = B[name], g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
      g.setAttribute('aSway', new T.Float32BufferAttribute(b.s, 1));
      g.setIndex(b.i);
      g.computeBoundingSphere();
      delete B[name];
      return g;
    }
    // escurecimento de contato perto do chao
    function ao(y) { return y > 1.5 ? 1 : (y < 0 ? 0.6 : 0.6 + 0.4 * y / 1.5); }

    var vA = V(0, 0, 0), nA = V(0, 0, 0), tA = V(0, 0, 0), nB = V(0, 0, 0), bB = V(0, 0, 0), dA = V(0, 0, 0);
    var t1 = V(0, 0, 0), t2 = V(0, 0, 0), rA = V(0, 0, 0), uA = V(0, 0, 0);
    var NM = new T.Matrix3(), TC = new T.Color();

    function X(x, y, z, rx, ry, rz, sx, sy, sz, par) {
      var m = new T.Matrix4().compose(V(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)),
        V(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz));
      if (par) m.premultiply(par);
      return m;
    }
    function at3(G, x, y, z) { return V(x, y, z).applyMatrix4(G); }

    function put(name, geo, m, c, o) {
      o = o || NO;
      var b = bk(name), P = geo.attributes.position, N = geo.attributes.normal;
      var U = geo.attributes.uv, I = geo.index, base = b.k, q = o.cell, i, u, v, f;
      NM.getNormalMatrix(m);
      for (i = 0; i < P.count; i++) {
        vA.fromBufferAttribute(P, i).applyMatrix4(m);
        nA.fromBufferAttribute(N, i).applyMatrix3(NM).normalize();
        u = U.getX(i); v = U.getY(i);
        if (q) {
          u = lerp(q[0], q[2], clamp(u, 0, 1)); v = lerp(q[1], q[3], clamp(v, 0, 1));
        } else {
          u = u * (o.us || 1) + (o.uo || 0); v = v * (o.vs || 1);
        }
        f = o.lit ? 1 : ao(vA.y - (o.gy || 0));
        if (o.top) f *= lerp(o.top, 1.1, clamp(nA.y * 0.5 + 0.5, 0, 1));
        emit(b, vA, nA, u, v, c, f, o.sw || 0);
      }
      if (I) for (i = 0; i < I.count; i++) b.i.push(base + I.getX(i));
      else for (i = 0; i < P.count; i++) b.i.push(base + i);
    }

    // tubo ao longo de pontos; "lump" deforma o raio por angulo
    function tube(name, pts, rad, sides, c, o) {
      o = o || NO;
      var b = bk(name), n = pts.length, base = b.k, len = 0, q = o.cell, i, j;
      tA.subVectors(pts[1], pts[0]).normalize();
      if (Math.abs(tA.y) > 0.9) nB.set(1, 0, 0); else nB.set(0, 1, 0);
      for (i = 0; i < n; i++) {
        tA.subVectors(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)]).normalize();
        nB.addScaledVector(tA, -nB.dot(tA)).normalize();
        bB.crossVectors(tA, nB);
        if (i) len += pts[i].distanceTo(pts[i - 1]);
        var r = typeof rad === 'number' ? rad : rad[i];
        var sw = typeof o.sw === 'function' ? o.sw(i / (n - 1)) : (o.sw || 0);
        for (j = 0; j <= sides; j++) {
          var a = j / sides * TAU, ca = Math.cos(a), sa = Math.sin(a), l = 1, dl = 0;
          if (o.lump) {
            l = o.lump(a, i);
            dl = (o.lump(a + 0.08, i) - o.lump(a - 0.08, i)) / (0.16 * l);
          }
          dA.copy(nB).multiplyScalar(ca).addScaledVector(bB, sa);
          vA.copy(pts[i]).addScaledVector(dA, r * l);
          nA.copy(dA).addScaledVector(nB, sa * dl).addScaledVector(bB, -ca * dl).normalize();
          var u, v;
          if (q) {
            u = lerp(q[0], q[2], j / sides); v = i % 2 ? q[3] : q[1];
          } else {
            u = j / sides * (o.us || 1); v = len * (o.vs || 0.25);
            if (o.gr) { var h = u; u = v; v = h; }
          }
          emit(b, vA, nA, u, v, typeof c === 'function' ? c(i, a) : c,
            o.lit ? 1 : ao(vA.y - (o.gy || 0)), sw);
        }
      }
      grid(b, base, n, sides + 1);
      if (o.cap) {
        [0, n - 1].forEach(function (e) {
          var s = e ? 1 : -1;
          nA.subVectors(pts[e ? n - 1 : 1], pts[e ? n - 2 : 0]).normalize().multiplyScalar(s);
          var c0 = emit(b, pts[e], nA, 0.5, 0.5, o.cap, 1, 0), k0 = b.k;
          for (var jj = 0; jj <= sides; jj++) {
            var w = (base + e * (sides + 1) + jj) * 3;
            vA.set(b.p[w], b.p[w + 1], b.p[w + 2]);
            emit(b, vA, nA, 0.5 + 0.4 * Math.cos(jj / sides * TAU), 0.5 + 0.4 * Math.sin(jj / sides * TAU), o.cap, 0.8, 0);
          }
          for (jj = 0; jj < sides; jj++) {
            if (s > 0) b.i.push(c0, k0 + jj, k0 + jj + 1);
            else b.i.push(c0, k0 + jj + 1, k0 + jj);
          }
        });
      }
    }

    // solido de revolucao; perfil [raio, y] de baixo pra cima
    function lathe(name, G, prof, sides, c, o) {
      o = o || NO;
      var b = bk(name), n = prof.length, base = b.k, q = o.cell, i, j;
      for (i = 0; i < n; i++) {
        var p0 = prof[Math.max(i - 1, 0)], p1 = prof[Math.min(i + 1, n - 1)];
        var nr = p1[1] - p0[1], ny = p0[0] - p1[0], nl = Math.hypot(nr, ny) || 1;
        for (j = 0; j <= sides; j++) {
          var a = j / sides * TAU, r = prof[i][0] * (o.jit ? o.jit(a, i) : 1);
          vA.set(Math.sin(a) * r, prof[i][1], Math.cos(a) * r).applyMatrix4(G);
          nA.set(Math.sin(a) * nr / nl, ny / nl, Math.cos(a) * nr / nl).transformDirection(G);
          var u = j / sides, v = i / (n - 1);
          if (q) { u = lerp(q[0], q[2], u); v = lerp(q[1], q[3], v); }
          else { u = u * (o.us || 1) + (o.uo || 0); v *= (o.vs || 1); }
          emit(b, vA, nA, u, v, typeof c === 'function' ? c(i, a) : c,
            o.lit ? 1 : ao(vA.y - (o.gy || 0)), o.sw || 0);
        }
      }
      grid(b, base, n, sides + 1);
    }
    function ringPts(G, r, y, n) {
      var a = [];
      for (var i = 0; i <= n; i++) a.push(at3(G, Math.sin(i / n * TAU) * r, y, Math.cos(i / n * TAU) * r));
      return a;
    }

    // cartao (quad) com normal de sombreamento opcional
    function card(name, x, y, z, nx, ny, nz, w, h, roll, q, c, sw, sn) {
      var b = bk(name), base = b.k;
      nA.set(nx, ny, nz).normalize();
      t1.set(nA.z, 0, -nA.x);
      if (t1.lengthSq() < 1e-4) t1.set(1, 0, 0);
      t1.normalize();
      t2.crossVectors(nA, t1);
      var cr = Math.cos(roll), sr = Math.sin(roll);
      rA.copy(t1).multiplyScalar(cr).addScaledVector(t2, sr);
      uA.copy(t1).multiplyScalar(-sr).addScaledVector(t2, cr);
      if (sn) nA.set(sn[0], sn[1], sn[2]).normalize();
      for (var i = 0; i < 4; i++) {
        var sx = (i === 1 || i === 2) ? 1 : -1, sy = i > 1 ? 1 : -1;
        vA.set(x, y, z).addScaledVector(rA, sx * w / 2).addScaledVector(uA, sy * h / 2);
        emit(b, vA, nA, sx > 0 ? q[2] : q[0], sy > 0 ? q[3] : q[1], c, 1, sw || 0);
      }
      b.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }

    // folha longa curvada, com vinco central
    function frond(name, G, len, wid, rise, droop, q, c, sw, seg) {
      var b = bk(name), base = b.k, i, j;
      for (i = 0; i <= seg; i++) {
        var t = i / seg;
        var z = len * t * (1 - 0.22 * droop * t), y = len * (rise * t - droop * t * t);
        var sl = rise - 2 * droop * t;
        for (j = 0; j < 3; j++) {
          var s = 1 - j;
          vA.set(s * wid / 2, y + Math.abs(s) * wid * 0.14, z).applyMatrix4(G);
          nA.set(-s * 0.28, 1, -sl * 0.8).normalize().transformDirection(G);
          emit(b, vA, nA, lerp(q[0], q[2], j / 2), lerp(q[1], q[3], t), c, 0.62 + 0.46 * t, sw * t * t);
        }
      }
      grid(b, base, seg + 1, 3);
    }

    // fita/estandarte com barrado
    function ribbon(x, y, z, w, h, ry, c, c2, am) {
      var b = bk('cloth'), base = b.k, n = 6, cs = Math.cos(ry), sn = Math.sin(ry);
      for (var i = 0; i <= n; i++) {
        var t = i / n, bow = Math.sin(t * 2.6) * h * 0.06, ww = w * (1 - 0.18 * Math.sin(t * Math.PI));
        for (var j = 0; j < 2; j++) {
          var s = j ? -0.5 : 0.5;
          vA.set(x + cs * s * ww + sn * bow, y - h * t, z - sn * s * ww + cs * bow);
          nA.set(sn, 0.25, cs).normalize();
          emit(b, vA, nA, j, t, (c2 && (i === 4 || i === 5)) ? c2 : c, 1 - 0.22 * t, am * t * t);
        }
      }
      grid(b, base, n + 1, 2);
    }

    var BX = new T.BoxGeometry(1, 1, 1);
    // tres bolhas irregulares: nenhuma copa ou pedra e esfera pura
    var BL = [0, 1, 2].map(function (k) {
      var g = new T.SphereGeometry(1, 8, 6), p = g.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        var f = 0.8 + 0.42 * ns(x * 1.6 + 7 + k * 9, z * 1.6 + y * 1.3 + 11 + k * 5);
        p.setXYZ(i, x * f, y * f, z * f);
      }
      return g;
    });
    // bloco com o raio na frente e atras, liso nas laterais
    function glyphBox(stone) {
      var g = new T.BoxGeometry(1, 1, 1, stone ? 4 : 1, stone ? 9 : 1, stone ? 3 : 1);
      var p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, i;
      for (i = 0; i < p.count; i++) {
        var col = (stone ? 0.5 : 0) + (Math.abs(n.getZ(i)) > 0.5 ? 0 : 0.25);
        u.setXY(i, col + 0.004 + u.getX(i) * 0.242, 0.006 + u.getY(i) * 0.988);
      }
      if (stone) {
        for (i = 0; i < p.count; i++) {
          var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
          var tp = clamp((y - 0.28) / 0.22, 0, 1);
          var k = (1.06 - 0.16 * (y + 0.5)) * (1 - 0.4 * tp * tp);
          var e = (ns(x * 4 + z * 3 + 20, y * 7 + 20) - 0.5) * 0.09;
          p.setXYZ(i, x * k + e, y - Math.abs(x) * tp * 0.12, z * k + e);
        }
        g.computeVertexNormals();
      }
      return g;
    }
    var GW = glyphBox(false), GS = glyphBox(true);
    var cSTONE = [0.755, 0.01, 0.995, 0.99];

    // ---------- rio, relevo e areas ocupadas ----------
    var rp = new T.CatmullRomCurve3([
      [92, 6], [62, 2], [40, -1.5], [26, -5], [18.5, -13], [17, -23],
      [21, -35], [31, -48], [47, -62], [70, -80]
    ].map(function (p) { return V(p[0], 0, p[1]); })).getPoints(60);
    var WY = -0.36;
    function rHalf(i) { return 6.6 + Math.sin(i * 0.31) * 0.7; }
    function riverD(x, z) {
      var m = 1e9;
      for (var i = 0; i < rp.length; i++) {
        var d = Math.hypot(x - rp[i].x, z - rp[i].z) - rHalf(i);
        if (d < m) m = d;
      }
      return m;
    }
    function riverAt(i, off) {
      var a = rp[Math.max(0, i - 1)], b = rp[Math.min(rp.length - 1, i + 1)];
      var dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz);
      return V(rp[i].x - dz / l * off, 0, rp[i].z + dx / l * off);
    }
    // plano em y=0 na arena e na aldeia; ondula so longe
    function groundH(x, z) {
      var d = riverD(x, z);
      var h = -1.3 * smooth(1.6, -3, d);
      var far = clamp(Math.max(0, Math.abs(x) - 18) / 16 + Math.max(0, -z - 17) / 16, 0, 1);
      if (far > 0) h += far * 1.7 * ns(x * 0.11 + 30, z * 0.11 + 30) * smooth(1, 8, d);
      return h;
    }

    var huts = [ // x, z, escala, principal
      [0, -2.6, 1.7, 1], [-6.4, 0.2, 1.1, 0], [-11.6, 2.2, 1, 0], [5.9, 0.2, 1, 0],
      [-6.6, -5.6, 0.9, 0], [4.2, -9.6, 0.9, 0], [-12, -3.6, 0.9, 0], [8.6, -6.2, 0.8, 0]
    ];
    huts.forEach(function (h) { h.ry = Math.atan2(-h[0], 14 - h[1]) * 0.6; h.gaps = []; });

    var OBST = [[0, 4, 2.6]]; // caminho da cabana principal ate a clareira
    function inArena(x, z) { return Math.abs(x) < 12.7 && z > 5.2; }
    function free(x, z, m) {
      if (inArena(x, z) || riverD(x, z) < 0.5 + m * 0.5) return false;
      for (var i = 0; i < OBST.length; i++) {
        if (Math.hypot(x - OBST[i][0], z - OBST[i][1]) < OBST[i][2] + m) return false;
      }
      return true;
    }

    // sombras de contato alongadas no sentido oposto ao sol
    function shade(x, z, len, wid) {
      if (riverD(x, z) < 1.2) return;
      card('shadow', x - len * 0.16, groundH(x, z) + 0.05, z - len * 0.055, 0, 1, 0,
        len, wid, -0.325, [0, 0, 1, 1], TC.setScalar(1), 0);
    }

    // ---------- terreno ----------
    (function ground() {
      var n = 100, b = bk('ground'), i, j;
      function wp(u) { return 130 * (0.3 * u + 0.7 * u * u * u); }
      var gA = C(0x557a39), gB = C(0x3b5f2e), so = C(0x7b6541), mud = C(0x6b5a3b), c = new T.Color();
      for (i = 0; i <= n; i++) {
        for (j = 0; j <= n; j++) {
          var x = wp(j / n * 2 - 1), z = wp(1 - i / n * 2) - 2;
          vA.set(x, groundH(x, z), z); nA.set(0, 1, 0);
          c.copy(gB).lerp(gA, smooth(0.25, 0.75, ns(x * 0.17 + 9, z * 0.17 + 5)));
          c.lerp(so, 0.75 * smooth(0.55, 0.85, ns(x * 0.23 + 40, z * 0.23 + 17)));
          // terra pisada em volta das cabanas
          var v = smooth(17, 8, Math.hypot(x * 0.95, z + 1));
          c.lerp(so, 0.62 * v * (0.6 + 0.4 * ns(x * 0.6 + 3, z * 0.6 + 3)));
          c.lerp(mud, 0.9 * smooth(2.6, 0.2, riverD(x, z)));
          emit(b, vA, nA, x / 8.5, z / 8.5, c, 0.88 + 0.26 * ns(x * 0.5, z * 0.5), 0);
        }
      }
      grid(b, 0, n + 1, n + 1);
      var g = geoOf('ground');
      g.computeVertexNormals();
      var m = new T.Mesh(g, LM(groundTex, 1.55));
      m.receiveShadow = true;
      W.add(m);
    })();

    // ---------- construcao: cordas, cabanas e passarelas ----------
    function rope(a, b, sag, r, c) {
      var p = [];
      for (var i = 0; i <= 5; i++) {
        var t = i / 5, q = a.clone().lerp(b, t);
        q.y -= sag * 4 * t * (1 - t);
        p.push(q);
      }
      tube('wood', p, r || 0.035, 4, c || jit(0xb8965a, 0.1), { gr: 1, vs: 2 });
    }

    function walk(x1, z1, x2, z2) {
      var dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
      var G = X(x1, 0, z1, 0, Math.atan2(dx, dz), 0);
      var n = Math.max(1, Math.round(L / 1.5)), st = L / n, d, i;
      for (d = 0.17; d < L; d += 0.35) {
        put('wood', BX, X(rr(-0.04, 0.04), 1.14 + rr(-0.015, 0.015), d, rr(-0.02, 0.02), rr(-0.03, 0.03), 0,
          1.4 + rr(-0.06, 0.1), 0.09, 0.31, G), jit(0x9a7646, 0.2), { uo: R() });
      }
      [-1, 1].forEach(function (s) {
        put('wood', BX, X(s * 0.5, 1.01, L / 2, 0, 0, 0, 0.13, 0.17, L, G), jit(0x5f4528, 0.1), { vs: 0.3 });
        for (i = 0; i <= n; i++) {
          var p = at3(G, s * 0.72, 0, i * st), q = at3(G, s * 0.72 + rr(-0.03, 0.03), 2.12, i * st);
          p.y = groundH(p.x, p.z) - 0.25;
          tube('wood', [p, q], [0.105, 0.075], 6, jit(0x7a5a36, 0.14), { gr: 1 });
          if (i < n) {
            tube('wood', [at3(G, s * 0.72, 2.04, i * st), at3(G, s * 0.72, 2.04 + rr(-0.03, 0.03), (i + 1) * st)],
              0.05, 5, jit(0x86653c, 0.12), { gr: 1 });
            rope(at3(G, s * 0.72, 1.72, i * st), at3(G, s * 0.72, 1.72, (i + 1) * st), 0.15);
          }
        }
      });
      for (d = 0.5; d < L; d += 1) {
        var m = at3(G, 0, 0, d);
        OBST.push([m.x, m.z, 1]);
        shade(m.x, m.z, 2.1, 2.1);
      }
    }

    function hut(h) {
      var hx = h[0], hz = h[1], s = h[2], big = h[3], fy = 1.2, R0 = 2.1 * s;
      var G = X(hx, 0, hz, 0, h.ry, 0), i, a, z;
      OBST.push([hx, hz, R0 + 0.3]);
      var stp = at3(G, 0, 0, R0 + 0.8);
      OBST.push([stp.x, stp.z, 1.1]);
      shade(hx, hz, R0 * 3.3, R0 * 2.8);

      // plataforma de tabuas cortadas em circulo
      for (z = -R0 + 0.18; z < R0; z += 0.36) {
        var hl = Math.sqrt(Math.max(0.05, R0 * R0 - z * z));
        put('wood', BX, X(rr(-0.04, 0.04), fy - 0.06 + rr(-0.012, 0.012), z, 0, rr(-0.01, 0.01), 0,
          2 * hl, 0.11, 0.335, G), jit(0x9a7645, 0.18), { us: hl / 1.6, uo: R() });
      }
      [-0.9, 0.9].forEach(function (sx) {
        put('wood', BX, X(sx * s, fy - 0.22, 0, 0, 0, 0, 0.17, 0.2, R0 * 1.75, G), jit(0x5a4126, 0.1));
      });
      tube('wood', ringPts(G, R0 * 0.985, fy - 0.12, 24), 0.085, 5, jit(0x6b4d2c, 0.1), { gr: 1 });

      // palafitas com contraventamento
      var np = big ? 11 : 8, pr = 1.86 * s, foot = [], head = [];
      for (i = 0; i < np; i++) {
        a = (i + 0.5) / np * TAU;
        foot.push(at3(G, Math.sin(a) * pr * 1.05, -0.2, Math.cos(a) * pr * 1.05));
        head.push(at3(G, Math.sin(a) * pr, fy - 0.1, Math.cos(a) * pr));
        tube('wood', [foot[i], foot[i].clone().lerp(head[i], 0.5), head[i]],
          [0.175, 0.14, 0.13], 7, jit(0x70522f, 0.18), { gr: 1 });
      }
      for (i = 0; i < np; i += 2) {
        var i2 = (i + 1) % np;
        tube('wood', [foot[i].clone().lerp(head[i], 0.28), foot[i2].clone().lerp(head[i2], 0.85)],
          0.05, 5, jit(0x5f4528, 0.1), { gr: 1 });
      }

      // parede trancada, aneis e ripas
      var wc = jit(0xa98350, 0.08), wd = C(0x7b5c35);
      lathe('weave', G, [[1.6 * s, fy], [1.63 * s, fy + 0.6 * s], [1.61 * s, fy + 1.15 * s], [1.56 * s, fy + 1.9 * s]],
        28, function (n) { return n === 0 || n === 3 ? wd : wc; }, { us: Math.round(5 * s), vs: 0.95 });
      [0.05, 0.58, 1.12, 1.66].forEach(function (y) {
        tube('wood', ringPts(G, 1.635 * s, fy + y * s, 22), 0.05 * s, 5, jit(0x6f5030, 0.12), { gr: 1 });
      });
      for (i = 0; i < 12; i++) {
        a = i / 12 * TAU;
        if (angDist(a, 0) < 0.45) continue;
        tube('wood', [at3(G, Math.sin(a) * 1.65 * s, fy, Math.cos(a) * 1.65 * s),
          at3(G, Math.sin(a) * 1.6 * s, fy + 1.85 * s, Math.cos(a) * 1.6 * s)],
          0.045 * s, 5, jit(0x7d5d37, 0.15), { gr: 1 });
      }

      // telhado: camadas de palha sobrepostas com barra desfiada
      var nt = big ? 8 : 6, y0 = fy + 1.62 * s, yh = 2.95 * s, ph = rr(0, 6);
      function rho(t) { return 2.62 * s * Math.pow(1 - t, 0.94); }
      for (i = 0; i < nt; i++) {
        var ta = i / nt, tb = (i + 1) / nt;
        var rb = rho(ta) + 0.17 * s, yb = y0 + yh * ta - 0.2 * s;
        var rt = Math.max(0.05, rho(tb) + 0.02 * s), yt = y0 + yh * tb + 0.03 * s;
        var c0 = jit(i % 2 ? 0xc6a35c : 0xd3b26a, 0.09), cT = c0.clone().multiplyScalar(0.62);
        (function (c0, cT, k) {
          lathe('straw', G, [[rb, yb], [(rb + rt) / 2 + 0.05 * s, (yb + yt) / 2], [rt, yt]], big ? 34 : 26,
            function (n) { return n === 2 ? cT : c0; },
            { us: Math.max(2, Math.round(rb * 1.5)), uo: R(), lit: 1,
              jit: function (an, n) { return n === 2 ? 1 : 1 + 0.022 * Math.sin(an * 5 + ph + k) + 0.014 * Math.sin(an * 11 + k * 2); } });
        })(c0, cT, i);
      }
      for (i = 0; i < 10; i++) { // caibros sob o beiral
        a = (i + 0.5) / 10 * TAU;
        tube('wood', [at3(G, Math.sin(a) * 1.45 * s, fy + 2.35 * s, Math.cos(a) * 1.45 * s),
          at3(G, Math.sin(a) * 2.6 * s, y0 - 0.06 * s, Math.cos(a) * 2.6 * s)],
          0.045 * s, 5, jit(0x5f4528, 0.1), { gr: 1 });
      }
      // ponta com amarracao e detalhe vermelho
      var ap = y0 + yh;
      tube('wood', [at3(G, 0, ap - 0.4 * s, 0), at3(G, 0, ap + 0.85 * s, 0)], [0.09 * s, 0.035 * s], 6, jit(0x7a5a36, 0.1), { gr: 1 });
      lathe('straw', G, [[0.3 * s, ap - 0.32 * s], [0.12 * s, ap], [0.17 * s, ap + 0.22 * s]], 12, jit(0xb8924e, 0.05), { us: 2, lit: 1 });
      tube('wood', ringPts(G, 0.14 * s, ap + 0.02 * s, 10), 0.035 * s, 4, C(0xc23a2a), { gr: 1 });
      var tp = at3(G, 0.03, ap + 0.8 * s, 0);
      ribbon(tp.x + 0.14 * s, tp.y, tp.z, 0.26 * s, 0.6 * s, h.ry, C(0xcf3b2b), null, 0.09);

      // porta escura recuada entre batentes
      put('wood', BX, X(0, fy + 0.68 * s, 1.55 * s, 0, 0, 0, 0.86 * s, 1.36 * s, 0.14, G), C(0x120b06), { lit: 1 });
      [-1, 1].forEach(function (k) {
        put('wood', BX, X(k * 0.49 * s, fy + 0.7 * s, 1.66 * s, 0, 0, 0, 0.13 * s, 1.42 * s, 0.36 * s, G), jit(0x7c5a33, 0.1));
        // estandartes laterais com barrado
        var bp = at3(G, k * 0.95 * s, fy + 1.62 * s, 1.72 * s);
        tube('wood', [at3(G, k * 0.72 * s, fy + 1.64 * s, 1.7 * s), at3(G, k * 1.18 * s, fy + 1.64 * s, 1.6 * s)],
          0.035 * s, 5, jit(0x6b4d2c, 0.1), { gr: 1 });
        ribbon(bp.x, bp.y, bp.z, 0.36 * s, 1.15 * s, h.ry + k * 0.2, C(k > 0 ? 0x2f86c4 : 0xd9432f), C(0xf0d9a0), 0.07);
      });
      put('wood', BX, X(0, fy + 1.43 * s, 1.67 * s, 0, 0, 0, 1.2 * s, 0.14 * s, 0.4 * s, G), jit(0x86623a, 0.1));
      put('wood', BX, X(0, fy + 0.03, 1.76 * s, 0, 0, 0, 0.95 * s, 0.07, 0.3 * s, G), jit(0x6b4d2c, 0.1));
      if (big) put('glyph', GW, X(0, fy + 1.95 * s, 1.78 * s, -0.12, 0, 0, 0.42 * s, 0.72 * s, 0.09, G), C(0xb08a55), { lit: 1 });

      // escadinha apoiada no chao
      [-1, 1].forEach(function (k) {
        tube('wood', [at3(G, k * 0.62, fy - 0.08, R0 - 0.05), at3(G, k * 0.62, -0.08, R0 + 1.25)], 0.075, 6, jit(0x5f4528, 0.1), { gr: 1 });
      });
      for (i = 0; i < 4; i++) {
        put('wood', BX, X(0, fy - 0.24 - i * 0.25, R0 + 0.2 + i * 0.27, 0, rr(-0.03, 0.03), 0, 1.38, 0.08, 0.29, G),
          jit(0x99744a, 0.15), { uo: R() });
      }

      // guarda-corpo, aberto na escada e nas passarelas
      var m = big ? 18 : 12, prev = null, first = null, fa = [];
      function open(an) {
        if (angDist(an, 0) < 0.72 / R0 + 0.14) return true;
        return h.gaps.some(function (g) { return angDist(an, g) < 0.72 / R0 + 0.14; });
      }
      for (i = 0; i < m; i++) fa.push((i + 0.5) / m * TAU);
      for (i = 0; i <= m; i++) {
        a = fa[i % m];
        if (open(a)) { prev = null; continue; }
        var q0 = at3(G, Math.sin(a) * R0 * 0.93, fy - 0.05, Math.cos(a) * R0 * 0.93);
        var q1 = q0.clone(); q1.y = fy + 0.85;
        if (i < m) tube('wood', [q0, q1], [0.06, 0.05], 5, jit(0x7a5a36, 0.15), { gr: 1 });
        if (prev !== null && !open((prev.a + a + (a < prev.a ? TAU : 0)) / 2)) {
          var ra = prev.q.clone(), rb2 = q1.clone();
          ra.y = rb2.y = fy + 0.8; rope(ra, rb2, 0.09, 0.04, jit(0x86653c, 0.1));
          ra = ra.clone(); rb2 = rb2.clone();
          ra.y = rb2.y = fy + 0.45; rope(ra, rb2, 0.1, 0.03);
        }
        prev = { a: a, q: q1 };
      }
    }

    var links = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 7], [4, 6], [7, 5]];
    var paths = links.map(function (l) {
      var a = huts[l[0]], b = huts[l[1]], g = Math.atan2(b[0] - a[0], b[1] - a[1]);
      a.gaps.push(g - a.ry); b.gaps.push(g + Math.PI - b.ry);
      var ra = 2.1 * a[2] - 0.08, rb = 2.1 * b[2] - 0.08;
      return [a[0] + Math.sin(g) * ra, a[1] + Math.cos(g) * ra, b[0] - Math.sin(g) * rb, b[1] - Math.cos(g) * rb];
    });
    (function pier() { // trapiche da cabana do rio
      var h = huts[7], g = Math.atan2(14.8 - h[0], -9.8 - h[1]);
      h.gaps.push(g - h.ry);
      paths.push([h[0] + Math.sin(g) * 1.6, h[1] + Math.cos(g) * 1.6, 14.8, -9.8]);
    })();
    huts.forEach(hut);
    paths.forEach(function (p) { walk(p[0], p[1], p[2], p[3]); });

    // ---------- totens, monolitos, pedras e potes ----------
    var RIB = [0xdc4534, 0x2f8fd0, 0xf0bd3c, 0x3fa05a];
    function rock(x, y, z, sx, sy, sz, c, mossy) {
      put('glyph', pick(BL), X(x, y, z, rr(-0.2, 0.2), rr(0, 6), rr(-0.2, 0.2), sx, sy, sz), c,
        { cell: cSTONE, top: 0.55, lit: 1 });
      if (mossy) {
        put('veg', pick(BL), X(x + sx * 0.1, y + sy * 0.42, z, 0, rr(0, 6), 0, sx * 0.72, sy * 0.62, sz * 0.72),
          jit(0x5f8a34, 0.14), { cell: cSOLID, top: 0.5, lit: 1 });
      }
    }
    function totem(x, z, h, ry) {
      var G = X(x, 0, z, 0, ry, 0), i;
      OBST.push([x, z, 0.6]);
      shade(x, z, 2.6, 1.4);
      put('wood', BX, X(0, 0.14, 0, 0, 0, 0, 0.92, 0.36, 0.92, G), jit(0x5f4528, 0.08));
      put('glyph', GW, X(0, h / 2 + 0.2, 0, 0, 0, 0, 0.58, h, 0.58, G), jit(0xa47c4a, 0.08));
      [0.42, h - 0.02].forEach(function (y) {
        put('wood', BX, X(0, y, 0, 0, 0, 0, 0.7, 0.13, 0.7, G), jit(0x7b5a34, 0.08));
      });
      for (i = 0; i < 3; i++) {
        tube('wood', ringPts(G, 0.42, h - 0.25 - i * 0.11, 10), 0.055, 5, jit(0xc2a064, 0.08), { gr: 1, vs: 2 });
      }
      lathe('straw', G, [[0.62, h + 0.02], [0.4, h + 0.36], [0.14, h + 0.6]], 12, jit(0xbf9a54, 0.06), { us: 3, lit: 1 });
      lathe('wood', G, [[0.3, h + 0.3], [0.17, h + 0.72], [0.02, h + 1.12]], 8, jit(0x6f4f2c, 0.08), { lit: 1 });
      for (i = 0; i < 4; i++) {
        var a = 0.5 + i * 0.36 - (i > 1 ? 1.95 : 0);
        var p = at3(G, Math.sin(a) * 0.47, h - 0.5, Math.cos(a) * 0.47);
        ribbon(p.x, p.y, p.z, 0.12, rr(0.8, 1.35), ry + a, C(RIB[i]), null, 0.11);
      }
    }
    function mono(x, z, k, ry) {
      var G = X(x, 0, z, 0, ry, 0), i;
      OBST.push([x, z, 1.1 * k]);
      shade(x, z, 4.4 * k, 2.6 * k);
      put('glyph', GS, X(0, 1.78 * k, 0, 0, 0, rr(-0.025, 0.025), 1.65 * k, 3.85 * k, 0.95 * k, G), jit(0xa0a68e, 0.05));
      for (i = 0; i < 7; i++) { // musgo grudado
        var my = i < 4 ? rr(0.05, 0.9) : rr(1.4, 3.5), sd2 = pick([-1, 1]);
        put('veg', pick(BL), X(sd2 * rr(0.45, 0.74) * k, my * k, 0.42 * k, 0, 0, rr(0, 3), rr(0.16, 0.34) * k, rr(0.14, 0.3) * k, 0.11 * k, G),
          jit(0x5d8a32, 0.15), { cell: cSOLID, top: 0.55, lit: 1 });
      }
      put('veg', pick(BL), X(rr(-0.15, 0.15) * k, 3.58 * k, 0, 0, 0, 0, 0.5 * k, 0.17 * k, 0.32 * k, G), jit(0x6a9638, 0.1), { cell: cSOLID, top: 0.6, lit: 1 });
      for (i = 0; i < 5; i++) {
        var a = i / 5 * TAU + 0.4, p = at3(G, Math.sin(a) * 0.95 * k, 0.05, Math.cos(a) * 0.62 * k);
        rock(p.x, p.y, p.z, rr(0.18, 0.36) * k, rr(0.14, 0.24) * k, rr(0.18, 0.32) * k, jit(0x8f957e, 0.1), i % 2);
      }
      // corda amarrada com fitas
      var y = 3.02 * k, w = 0.72 * k, d = 0.44 * k;
      [[-w, -d, w, -d], [w, -d, w, d], [w, d, -w, d], [-w, d, -w, -d]].forEach(function (e) {
        for (var t = 0; t < 2; t++) {
          rope(at3(G, e[0], y - t * 0.1 * k, e[1]), at3(G, e[2], y - t * 0.1 * k, e[3]), 0.03 * k, 0.045 * k, jit(0xc2a064, 0.08));
        }
      });
      for (i = 0; i < 3; i++) {
        var f = at3(G, (0.42 + i * 0.13) * k, y, d + 0.05 * k);
        ribbon(f.x, f.y, f.z, 0.13 * k, rr(0.9, 1.5) * k, ry, C(RIB[i]), null, 0.09 * k);
      }
    }
    [[-2.2, 3.3, 3, 0.1], [2.2, 3.3, 3, -0.1], [-8.8, 4.8, 2.6, 0.3], [9, 4.6, 2.4, -0.3], [-14.6, 6.6, 3.1, 0.4],
     [15, 6.2, 3.2, -0.4], [-9.4, -8.6, 2.7, 0.2], [1, -10.6, 2.8, 0], [10.8, 0.2, 2.5, -0.2]
    ].forEach(function (t) { totem(t[0], t[1], t[2], t[3]); });
    [[-3.9, 4.3, 0.45, 0.2], [4, 4.3, 0.5, -0.2], [-3.4, -8.2, 0.55, 0], [-10, -11.4, 0.5, 0.3],
     [11.8, -2.6, 0.5, -0.3], [-15.4, 4.4, 0.5, 0.4], [0.4, -7.8, 0.4, 0.1], [13, 3.2, 0.45, -0.2]
    ].forEach(function (m) { mono(m[0], m[1], m[2], m[3]); });
    // os dois grandes emolduram a arena (|x| > 5.7 m)
    mono(11.8, 8.8, 1.5, -0.32);
    mono(-12.2, 8.8, 1.4, 0.34);

    // potes de barro junto das palafitas
    [[-3.3, 2.1, 0.42], [-2.8, 2.55, 0.3], [3.5, 2.3, 0.38], [7.9, 2.1, 0.34], [-9.2, 2.9, 0.36]].forEach(function (p) {
      var G = X(p[0], 0, p[1], 0, 0, 0, p[2], p[2], p[2]);
      lathe('glyph', G, [[0.5, 0], [0.95, 0.55], [0.98, 0.95], [0.55, 1.45], [0.62, 1.68], [0.4, 1.6]], 12, jit(0xb0683c, 0.1), { cell: cSTONE });
      shade(p[0], p[1], p[2] * 3.6, p[2] * 2.6);
    });

    // ---------- vegetacao ----------
    var GREENS = [0x4f8f35, 0x3c7d33, 0x629d3c, 0x2f6f3c, 0x76a845, 0x3f8a52];
    function cluster(name, x, y, z, r, c, n, sw) {
      put(name, pick(BL), X(x, y, z, 0, rr(0, 6), 0, r * 0.84, r * 0.6, r * 0.84), c,
        { cell: cSOLID, top: 0.4, lit: 1, sw: sw * 0.6 });
      for (var i = 0; i < n; i++) {
        var a = (i + R()) / n * TAU * 2, e = rr(-0.35, 0.98), h = Math.sqrt(1 - e * e);
        var dx = Math.cos(a) * h, dz = Math.sin(a) * h, s = r * rr(1.05, 1.5);
        TC.copy(c).multiplyScalar(lerp(0.6, 1.2, (e + 0.35) / 1.33) * rr(0.9, 1.1));
        card(name, x + dx * r * 0.78, y + e * r * 0.58, z + dz * r * 0.78,
          dx + rr(-0.4, 0.4), e + 0.25 + rr(-0.3, 0.3), dz + rr(-0.4, 0.4), s, s, rr(0, 6), cLEAF, TC, sw,
          [dx, e * 0.8 + 0.4, dz]);
      }
    }
    function bloom(name, x, y, z, s, c, sw) {
      for (var i = 0; i < 3; i++) {
        var a = i / 3 * TAU + 0.3;
        card(name, x, y, z, Math.cos(a) * 0.5, 0.75, Math.sin(a) * 0.5, s, s, a, cFLOWER, c, sw || 0, [0, 1, 0.3]);
      }
    }
    function vine(x, y, z, len, r) {
      if (inArena(x, z)) return;
      huts.forEach(function (h) { // nunca atravessa telhado
        if (Math.hypot(x - h[0], z - h[1]) < 3.6 * h[2]) len = Math.min(len, y - 11);
      });
      if (len < 2) return;
      var p = [], n = 7, dx = rr(-0.9, 0.9), dz = rr(-0.9, 0.9), ph = rr(0, 6), i;
      for (i = 0; i <= n; i++) {
        var t = i / n;
        p.push(V(x + dx * t * t + Math.sin(t * 5 + ph) * 0.16, y - len * t, z + dz * t * t + Math.cos(t * 4 + ph) * 0.16));
      }
      tube('veg', p, r, 4, jit(pick([0x5f7a36, 0x6f6238, 0x4b7232]), 0.12), { cell: cSTEM, lit: 1, sw: function (t) { return 0.34 * t * t; } });
      for (i = 1; i <= n; i++) {
        if (R() < 0.3) continue;
        var s = rr(0.7, 1.3);
        card('veg', p[i].x, p[i].y, p[i].z, rr(-1, 1), 0.3, rr(0.2, 1), s, s, rr(0, 6), cLEAF, jit(pick(GREENS), 0.12), 0.34 * i * i / (n * n));
      }
    }
    function liana(a, b, sag) { // cipo em arco entre duas arvores
      var p = [], n = 14, i;
      for (i = 0; i <= n; i++) {
        var t = i / n, q = a.clone().lerp(b, t);
        q.y -= sag * 4 * t * (1 - t) + Math.sin(t * 9) * 0.25;
        p.push(q);
      }
      tube('veg', p, 0.13, 5, jit(0x6a6038, 0.08), { cell: cSTEM, lit: 1, sw: function (t) { return 0.3 * t * (1 - t) * 4; } });
      for (i = 1; i < n; i++) {
        var s = rr(0.9, 1.7);
        card('veg', p[i].x, p[i].y - 0.3, p[i].z, rr(-0.5, 0.5), 0.3, 1, s, s, rr(0, 6), cLEAF, jit(pick(GREENS), 0.12), 0.2);
      }
    }

    // raiz tabular (sapopema): lamina que desce do tronco ao chao
    function buttress(x, z, a, r0, L0, h, th, c, cm) {
      var b = bk('bark'), base = b.k, n = 8, bend = rr(-0.4, 0.4);
      var ox = [-1.5, -0.5, 0, 0.5, 1.5], oy = [0, 0.55, 1, 0.55, 0], nx = [-1, -1, 0, 1, 1], ny = [0.35, 0.15, 1, 0.15, 0.35];
      for (var i = 0; i <= n; i++) {
        var t = i / n, an = a + bend * t * t, d = r0 + L0 * t;
        var px = x + Math.cos(an) * d, pz = z + Math.sin(an) * d, gy = groundH(px, pz);
        var hh = h * Math.pow(1 - t, 1.9) + 0.35 * th, w = th * (1 - 0.62 * t);
        for (var j = 0; j < 5; j++) {
          vA.set(px - Math.sin(an) * ox[j] * w, gy + (oy[j] ? oy[j] * hh : -0.2), pz + Math.cos(an) * ox[j] * w);
          nA.set(-Math.sin(an) * nx[j], ny[j], Math.cos(an) * nx[j]).normalize();
          emit(b, vA, nA, j * 0.35, d * 0.22, j === 2 && i > 2 ? cm : c, ao(vA.y - gy) * (j === 2 ? 1.1 : 0.95), 0);
        }
      }
      grid(b, base, n + 1, 5);
    }

    function giant(x, z, k, det) {
      var gy = groundH(x, z), H = 24 * k, r = 1.12 * k, ph = rr(0, 6), i, j, a;
      var lx = rr(-1, 1) * k, lz = rr(-0.6, 0.6) * k;
      var ts = [0, 0.02, 0.05, 0.09, 0.14, 0.22, 0.34, 0.5, 0.7, 1];
      function at(t) { return V(x + lx * Math.sin(t * 2.4), gy - 0.4 + H * t, z + lz * Math.sin(t * 3)); }
      var bc = jit(0x8f866a, 0.08), bl = mixc(0xa9a283, 0x8f866a, R()), bm = C(0x64753a);
      OBST.push([x, z, 1.9 * k]);
      shade(x, z, 8.5 * k, 7 * k);
      tube('bark', ts.map(at), ts.map(function (t) { return r * (1 - 0.45 * t); }), det ? 22 : 13, function (n, an) {
        var q = ns(an * 2 + x + 90, ts[n] * 22 + 40);
        TC.copy(bc).lerp(bl, smooth(0.45, 0.8, q));
        return TC.lerp(bm, 0.75 * clamp(1.1 - ts[n] * 7, 0, 1) * smooth(0.35, 0.7, 1 - q));
      }, {
        us: 4, vs: 0.5 / (2.4 * k), gy: gy,
        lump: function (an, n) {
          var f = Math.pow(clamp(1 - ts[n] * H / (5.2 * k), 0, 1), 2.2);
          return 1 + f * (0.5 + 0.3 * Math.sin(an * 5 + ph)) + 0.05 * Math.sin(an * 3 + ph * 2 + n) + 0.035 * Math.sin(an * 8 + n * 0.7);
        }
      });
      var nb = det ? 8 : 6;
      for (i = 0; i < nb; i++) {
        buttress(x, z, i / nb * TAU + rr(-0.22, 0.22), r * 0.75, rr(2, 3.1) * k, rr(2.6, 4.6) * k, 0.26 * k, bc, mixc(0x8f866a, 0x6d8a3c, rr(0.4, 0.9)));
      }
      // galhos, copas em camadas e cipos
      var br = det ? 6 : 4;
      for (i = 0; i < br; i++) {
        a = i / br * TAU + rr(-0.4, 0.4);
        var p0 = at(0.46 + 0.46 * i / br), Lb = rr(4.6, 6.8) * k, up = rr(2, 4) * k;
        var p3 = V(p0.x + Math.cos(a) * Lb, p0.y + up, p0.z + Math.sin(a) * Lb);
        var p1 = p0.clone().lerp(p3, 0.35), p2 = p0.clone().lerp(p3, 0.7);
        p1.y -= 0.3 * k; p2.y += 0.25 * k; p2.x += rr(-0.5, 0.5) * k;
        tube('bark', [p0, p1, p2, p3], [0.44 * k, 0.33 * k, 0.24 * k, 0.12 * k], 7, bc, { lit: 1, us: 2, vs: 0.2 });
        for (j = 0; j < 3; j++) {
          cluster('veg', p3.x + rr(-2.3, 2.3) * k, p3.y + rr(-0.4, 1.8) * k, p3.z + rr(-2.3, 2.3) * k,
            rr(2.5, 3.9) * k, jit(pick(GREENS), 0.12), det ? 10 : 7, 0.1);
        }
        for (j = 0; j < (det ? 4 : 2); j++) {
          var vp = p0.clone().lerp(p3, rr(0.35, 1));
          vine(vp.x + rr(-0.6, 0.6), vp.y, vp.z + rr(-0.6, 0.6), vp.y * rr(0.42, 0.88), rr(0.05, 0.1));
        }
      }
      var top = at(1);
      for (j = 0; j < 5; j++) {
        cluster('veg', top.x + rr(-3, 3) * k, top.y + rr(-1, 2) * k, top.z + rr(-3, 3) * k, rr(3, 4.4) * k, jit(pick(GREENS), 0.12), 8, 0.1);
      }
      if (!det) return;
      // orquideas, bromelias e musgo no tronco voltado pra arena
      for (i = 0; i < 15; i++) {
        a = Math.PI / 2 + rr(-1.5, 1.5);
        var y = rr(3.2, 17) * k * 0.8, q = at(y / H), rd = r * (1 - 0.45 * y / H) * 1.03;
        var cx = Math.cos(a), sz = Math.sin(a), ex = q.x + cx * rd, ez = q.z + sz * rd;
        put('veg', pick(BL), X(ex, q.y - 0.2, ez, 0, -a + Math.PI / 2, 0, rr(0.3, 0.6) * k, rr(0.4, 1) * k, 0.12 * k),
          jit(0x5f8a34, 0.16), { cell: cSOLID, top: 0.55, lit: 1 });
        if (i % 3 === 2) continue;
        for (j = 0; j < 5; j++) {
          frond('veg', X(ex, q.y, ez, 0, Math.PI / 2 - a + (j - 2) * 0.55, 0), rr(0.7, 1.1), 0.3, 0.6, 0.95, cBANANA, jit(0x5c9a40, 0.12), 0.03, 3);
        }
        for (j = 0; j < 3; j++) {
          card('veg', ex + cx * 0.4 + rr(-0.4, 0.4), q.y + rr(0, 0.6), ez + sz * 0.4 + rr(-0.2, 0.2),
            cx, 0.25, sz, 0.42, 0.42, rr(0, 6), cFLOWER, C(i % 2 ? 0xffffff : 0xf2a0c4), 0.03);
        }
      }
    }
    [[-2.5, -17, 2.3, 1], [-20.5, -1.5, 2, 1], [-14.5, -13.5, 1.7, 1], [8.2, -17.5, 1.5, 1], [20.5, 6.5, 1.4, 1],
     [-24.5, 9.5, 1.6, 1], [-29, -11, 2.3, 0], [30, -17, 2, 0], [33, -31, 2.1, 0], [6, -33, 1.9, 0], [-36, 2, 2.1, 0], [32, 9.5, 1.8, 0]
    ].forEach(function (t) { giant(t[0], t[1], t[2], t[3]); });
    liana(V(-2.5, 17, -15), V(-14.5, 19, -12.2), 4.6);
    liana(V(-2, 18, -15), V(8.2, 16, -16.4), 4.2);
    liana(V(-14.5, 15, -12.4), V(-20.5, 18, -1.8), 4);

    // arbustos floridos
    var FL = [0xffffff, 0xf4a0c4, 0xe2473a, 0xf4c43e], i, j, n, x, z, k, y;
    for (i = 0, n = 0; i < 260 && n < 48; i++) {
      x = rr(-42, 36); z = rr(-24, 13);
      k = rr(0.6, 1.25);
      if (!free(x, z, k)) continue;
      n++; y = groundH(x, z);
      shade(x, z, 3.4 * k, 2.6 * k);
      cluster('veg', x, y + 0.6 * k, z, 1.1 * k, jit(pick(GREENS), 0.14), 8, 0.05);
      cluster('veg', x + rr(-0.9, 0.9) * k, y + 0.42 * k, z + rr(-0.7, 0.7) * k, 0.75 * k, jit(pick(GREENS), 0.14), 5, 0.04);
      if (R() < 0.62) {
        var fc = C(pick(FL));
        for (j = 0; j < 5; j++) {
          card('veg', x + rr(-0.9, 0.9) * k, y + rr(0.75, 1.35) * k, z + rr(0.2, 1) * k, rr(-0.4, 0.4), 0.6, 1, 0.34, 0.34, rr(0, 6), cFLOWER, fc, 0.05);
        }
      }
    }
    // pedras com musgo
    for (i = 0, n = 0; i < 200 && n < 42; i++) {
      x = rr(-38, 34); z = rr(-20, 13);
      if (!free(x, z, 0.8)) continue;
      n++; k = rr(0.35, 1);
      shade(x, z, 2.7 * k, 2.1 * k);
      rock(x, groundH(x, z) + 0.12 * k, z, k, k * rr(0.45, 0.75), k * rr(0.7, 1), jit(0x8c927c, 0.12), R() < 0.65);
    }
    // cogumelos em grupinhos
    for (i = 0, n = 0; i < 160 && n < 20; i++) {
      x = rr(-28, 26); z = rr(-10, 13);
      if (!free(x, z, 0.3)) continue;
      n++;
      var mc = C(n % 2 ? 0xd2432f : 0xeab53a);
      for (j = 0; j < 3; j++) {
        k = rr(0.5, 1.1);
        var MG = X(x + rr(-0.35, 0.35), groundH(x, z), z + rr(-0.35, 0.35), rr(-0.12, 0.12), 0, rr(-0.12, 0.12), k, k, k);
        lathe('veg', MG, [[0.06, -0.05], [0.045, 0.2], [0.05, 0.36]], 6, C(0xe6dcc0), { cell: cSTEM, lit: 1 });
        lathe('veg', MG, [[0.05, 0.3], [0.2, 0.3], [0.17, 0.42], [0.02, 0.5]], 9, mc, { cell: cSTEM, lit: 1 });
      }
    }
    // troncos caidos e raizes soltas
    function log(x1, y1, z1, x2, y2, z2, r) {
      var a = V(x1, y1, z1), b = V(x2, y2, z2), p = [], q;
      for (q = 0; q <= 5; q++) {
        var c = a.clone().lerp(b, q / 5);
        c.y += Math.sin(q / 5 * Math.PI) * 0.12;
        p.push(c);
      }
      tube('bark', p, [r * 1.12, r, r * 0.96, r * 0.92, r * 0.86, r * 0.76], 10, function (n2i, an) {
        return Math.cos(an) > 0.35 ? mixc(0x7a7050, 0x5f8a34, 0.7) : C(0x7a7050);
      }, { us: 2, vs: 0.3, lit: 1, cap: C(0xb08e5c), lump: function (an, m) { return 1 + 0.07 * Math.sin(an * 4 + m); } });
      for (q = 1; q < 5; q++) {
        put('veg', pick(BL), X(p[q].x, p[q].y + r * 0.8, p[q].z, 0, rr(0, 6), 0, r * rr(0.7, 1.1), r * 0.34, r * 0.6), jit(0x628e36, 0.15), { cell: cSOLID, top: 0.55, lit: 1 });
      }
    }
    [[-17.5, 11, 4.4, 0.5, 0.42], [-25, -5, 5, 1.9, 0.5], [17, 10.5, 3.8, 2.7, 0.4], [-19, -18.5, 5.5, 0.3, 0.55]].forEach(function (l) {
      var ex = l[0] + Math.cos(l[3]) * l[2], ez = l[1] + Math.sin(l[3]) * l[2];
      if (inArena(l[0], l[1]) || inArena(ex, ez)) return;
      log(l[0], groundH(l[0], l[1]) + l[4] * 0.75, l[1], ex, groundH(ex, ez) + l[4] * 0.7, ez, l[4]);
      shade((l[0] + ex) / 2, (l[1] + ez) / 2, l[2] * 1.4, l[2] * 0.9);
    });
    log(14, 0.35, -4.2, 19.6, -0.2, -8.4, 0.46);
    log(9.8, 0.4, -14.6, 15, -0.2, -18.6, 0.5);
    for (i = 0, n = 0; i < 80 && n < 12; i++) {
      x = rr(-30, 24); z = rr(-14, 12);
      var la = rr(0, TAU), le = rr(2, 4);
      if (!free(x, z, 0.4) || !free(x + Math.cos(la) * le, z + Math.sin(la) * le, 0.4)) continue;
      n++;
      var rpz = [];
      for (j = 0; j <= 5; j++) {
        var rx = x + Math.cos(la) * le * j / 5 + rr(-0.15, 0.15), rz = z + Math.sin(la) * le * j / 5 + rr(-0.15, 0.15);
        rpz.push(V(rx, groundH(rx, rz) + (j === 0 || j === 5 ? -0.1 : 0.05), rz));
      }
      tube('bark', rpz, [0.1, 0.17, 0.16, 0.13, 0.1, 0.05], 6, jit(0x7d7152, 0.1), { vs: 0.4 });
    }
    // folhas caidas: so fora do corredor da luta
    for (i = 0, n = 0; i < 700 && n < 190; i++) {
      x = rr(-26, 24); z = rr(-13, 13);
      if (inArena(x, z) || riverD(x, z) < 1.8) continue;
      n++; k = rr(0.16, 0.34);
      card('veg', x, groundH(x, z) + 0.07, z, rr(-0.2, 0.2), 1, rr(-0.2, 0.2), k, k * 2.2, rr(0, 6), cBANANA,
        jit(pick([0xb98a3c, 0x9a6a34, 0xc7a548, 0x7d8f3e, 0xa5502e]), 0.15), 0);
    }

    // ---------- margens e vida do rio ----------
    for (i = 6; i < 50; i++) {
      for (j = 0; j < 5; j++) {
        var sg = j % 2 ? 1 : -1, hp = riverAt(i, sg * (rHalf(i) + rr(-1.3, 0.5)));
        if (OBST.some(function (o) { return Math.hypot(hp.x - o[0], hp.z - o[1]) < o[2] + 0.5; })) continue;
        if (Math.abs(hp.x - 16) < 2.6 && Math.abs(hp.z + 7.8) < 2) continue;
        y = Math.max(groundH(hp.x, hp.z), -0.7);
        if (R() < 0.7) {
          k = rr(1.3, 2.6);
          var rc2 = jit(pick([0x7fa244, 0x5f8f3c, 0x98a24a]), 0.14), ra2 = rr(0, 3);
          card('veg', hp.x, y + k * 0.48, hp.z, Math.cos(ra2), 0, Math.sin(ra2), k, k, 0, cREED, rc2, 0.05, [0, 1, 0.5]);
          card('veg', hp.x, y + k * 0.48, hp.z, -Math.sin(ra2), 0, Math.cos(ra2), k, k, 0, cREED, rc2, 0.05, [0, 1, 0.5]);
        } else {
          k = rr(0.35, 0.95);
          rock(hp.x, y + 0.1, hp.z, k, k * 0.6, k * 0.85, jit(0x626a5a, 0.12), R() < 0.4);
        }
      }
    }
    for (i = 0, n = 0; i < 120 && n < 28; i++) { // vitorias-regias
      j = 12 + ((R() * 30) | 0);
      var lp = riverAt(j, rr(-1, 1) * (rHalf(j) - 1.6));
      k = rr(0.65, 1.45);
      if (OBST.some(function (o) { return Math.hypot(lp.x - o[0], lp.z - o[1]) < o[2] + k; })) continue;
      if (Math.abs(lp.x - 16) < 3 && Math.abs(lp.z + 7.8) < 2.6) continue;
      OBST.push([lp.x, lp.z, k]);
      n++;
      var pc = jit(pick([0x6fa544, 0x5c9a40, 0x86ab4a]), 0.1), la2 = rr(0, 6);
      card('veg', lp.x, WY + 0.05, lp.z, 0, 1, 0, k * 2.06, k * 2.06, la2, cPAD, pc, 0);
      lathe('veg', X(lp.x, WY, lp.z, 0, la2, 0), [[k * 0.94, 0], [k * 1.0, 0.16 * k]], 18, mixc(0x6fa544, 0xa35a4a, 0.55), { cell: cSTEM, lit: 1 });
      if (n % 3 === 0) {
        bloom('veg', lp.x + k * 0.75, WY + 0.24, lp.z + k * 0.6, 0.62, C(0xf08db8));
        bloom('veg', lp.x + k * 0.75, WY + 0.32, lp.z + k * 0.6, 0.4, C(0xffd3e4));
      }
    }
    // canoa vazia amarrada perto do trapiche
    (function canoe() {
      var G = X(16, WY - 0.08, -7.8, 0, 0.95, 0), b = bk('wood'), base = b.k, N = 10;
      var cx = [-1, -0.72, 0, 0.72, 1], cy = [0.5, 0.12, -0.12, 0.12, 0.5];
      for (var a = 0; a <= N; a++) {
        var t = a / N, w = 0.5 * Math.pow(Math.sin(Math.PI * clamp(t, 0.02, 0.98)), 0.6), lift = Math.pow(Math.abs(t * 2 - 1), 3) * 0.32;
        for (var c = 0; c < 5; c++) {
          vA.set(cx[c] * w, cy[c] + lift, (t - 0.5) * 4.4).applyMatrix4(G);
          nA.set(cx[c], c === 2 ? -1 : -0.35, 0).normalize().transformDirection(G);
          emit(b, vA, nA, t * 2, c * 0.2, C(c === 0 || c === 4 ? 0x9a7444 : 0x6f4f2c), 1, 0);
        }
      }
      grid(b, base, N + 1, 5);
      [-0.7, 0.8].forEach(function (zz) { put('wood', BX, X(0, 0.36, zz, 0, 0, 0, 0.84, 0.06, 0.3, G), C(0x8a673c), { lit: 1 }); });
      rope(at3(G, 0, 0.75, -2), V(14.6, 1.1, -9.1), 0.3, 0.035);
    })();

    // ---------- instancias ----------
    function inst(name, list) {
      if (!list.length) { delete B[name]; return; }
      var m = new T.InstancedMesh(geoOf(name), MT.veg, list.length);
      list.forEach(function (e, q) { m.setMatrixAt(q, e[0]); m.setColorAt(q, e[1]); });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.frustumCulled = false;
      W.add(m);
    }
    function tint() {
      var f = rr(0.78, 1.2);
      return new T.Color().setRGB(f * rr(0.86, 1.16), f, f * rr(0.8, 1.12));
    }

    // tres especies para a mata do fundo
    [[24, 0.75, 7, 3.7, 0.62, 5.2], [15, 0.5, 6, 3.1, 0.45, 3.4], [9, 0.32, 5, 2.4, 0.3, 2.3]].forEach(function (s, v) {
      var nm = 'tree' + v, H = s[0], lean = rr(-0.8, 0.8);
      tube(nm, [V(0, -0.5, 0), V(lean * 0.2, H * 0.12, 0), V(lean, H * 0.5, 0.3), V(lean * 0.6, H * 0.95, 0)],
        [s[1] * 1.9, s[1], s[1] * 0.8, s[1] * 0.35], 7, C(0x857d62), { cell: cSTEM });
      for (var q = 0; q < s[2]; q++) {
        var t = q / (s[2] - 1), a = q * 2.4 + v, rd = s[5] * (1 - t * 0.75);
        var cy = H * lerp(s[4], 1, t), cx = lean * 0.8 + Math.cos(a) * rd, cz = Math.sin(a) * rd;
        tube(nm, [V(lean * 0.8, cy - H * 0.14, 0), V(cx, cy, cz)], [s[1] * 0.4, 0.08], 4, C(0x7a7258), { cell: cSTEM, lit: 1 });
        cluster(nm, cx, cy, cz, s[3] * rr(0.8, 1.15), jit(GREENS[(q + v * 2) % 6], 0.08), 7, 0.09);
      }
    });
    var trees = [[], [], []];
    for (i = 0, n = 0; i < 700 && n < 84; i++) {
      var ta2 = rr(0, TAU), td = rr(26, 79);
      x = Math.cos(ta2) * td; z = Math.sin(ta2) * td - 2;
      if (z > 10 && !(Math.abs(x) > 36 || z > 54)) continue;
      if (z > 10 && R() > 0.35) continue;
      if (z > -14 && Math.abs(x) < 24) continue;
      if (!free(x, z, 2.2)) continue;
      n++;
      OBST.push([x, z, 0.9]);
      k = rr(0.8, 1.4);
      var kind = td < 40 ? pick([1, 2, 2]) : pick([0, 0, 1, 2]);
      trees[kind].push([X(x, groundH(x, z), z, rr(-0.04, 0.04), rr(0, 6), rr(-0.04, 0.04), k * rr(0.9, 1.15), k * rr(0.85, 1.2), k * rr(0.9, 1.15)), tint()]);
    }
    trees.forEach(function (l, v) { inst('tree' + v, l); });

    // palmeira de acai
    (function () {
      var H = 11;
      tube('palm', [V(0, -0.4, 0), V(0.15, H * 0.3, 0), V(0.5, H * 0.65, 0.1), V(0.7, H, 0.1)], [0.26, 0.17, 0.14, 0.11], 6, C(0xa39a80), { cell: cSTEM });
      tube('palm', [V(0.7, H - 0.1, 0.1), V(0.72, H + 0.7, 0.1)], [0.14, 0.1], 6, C(0x7da043), { cell: cSTEM, lit: 1 });
      for (var q = 0; q < 13; q++) {
        frond('palm', X(0.72, H + 0.55, 0.1, 0, q * 2.4, 0), rr(3.1, 4), 1.5, rr(0.35, 0.95), rr(0.75, 1.05), cFROND, jit(0x5b9a3c, 0.12), 0.16, 5);
      }
      var l = [], t = 0;
      for (var a = 0; a < 400 && t < 34; a++) {
        var px = rr(-38, 36), pz = rr(-32, 11);
        if (pz > -8 && Math.abs(px) < 16.5) continue;
        if (!free(px, pz, 0.7)) continue;
        t++; OBST.push([px, pz, 0.5]); shade(px, pz, 2.4, 1.6);
        var s = rr(0.62, 1.25);
        l.push([X(px, groundH(px, pz), pz, 0, rr(0, 6), 0, s, s * rr(0.85, 1.15), s), tint()]);
      }
      inst('palm', l);
    })();
    // samambaias
    (function () {
      for (var q = 0; q < 10; q++) {
        frond('fern', X(0, 0.05, 0, 0, q * 0.66 + rr(-0.15, 0.15), 0), rr(1, 1.4), 0.52, rr(0.75, 1.15), rr(0.8, 1.05), cFROND, jit(0x5f9f3e, 0.14), 0.05, 4);
      }
      var l = [], t = 0;
      for (var a = 0; a < 700 && t < 125; a++) {
        var px = rr(-42, 38), pz = rr(-28, 13);
        if (!free(px, pz, 0.7)) continue;
        t++;
        var s = rr(0.7, 1.7);
        l.push([X(px, groundH(px, pz), pz, 0, rr(0, 6), 0, s, s * rr(0.8, 1.15), s), tint()]);
      }
      inst('fern', l);
    })();
    // bananeiras
    (function () {
      tube('banana', [V(0, -0.2, 0), V(0.05, 0.9, 0), V(0, 1.8, 0)], [0.24, 0.19, 0.12], 7, C(0x8c9c56), { cell: cSTEM });
      for (var q = 0; q < 9; q++) {
        frond('banana', X(0, 1.65, 0, 0, q * 2.4, 0), rr(2, 2.7), 0.85, rr(0.7, 1.4), rr(0.75, 1.1), cBANANA, jit(0x6aa840, 0.13), 0.08, 4);
      }
      var l = [], t = 0;
      for (var a = 0; a < 400 && t < 24; a++) {
        var px = rr(-32, 30), pz = rr(-16, 12);
        if (pz > -8 && Math.abs(px) < 13.5) continue;
        if (!free(px, pz, 1.2)) continue;
        t++; OBST.push([px, pz, 0.8]); shade(px, pz, 3.6, 2.8);
        var s = rr(0.85, 1.5);
        l.push([X(px, groundH(px, pz), pz, 0, rr(0, 6), 0, s, s, s), tint()]);
      }
      inst('banana', l);
    })();

    // ---------- raios de luz ----------
    var rayTex = tex(pix(64, 256, function (u, v, o) {
      var g = Math.exp(-Math.pow((u - 0.5) * 4.4, 2)) * (0.7 + 0.3 * Math.sin(u * 34));
      o[0] = o[1] = o[2] = 255;
      o[3] = 255 * clamp(g * smooth(0, 0.3, v) * smooth(1, 0.55, v), 0, 1) * smooth(0, 0.12, u) * smooth(1, 0.88, u);
    }));
    var rays = [];
    [[-13, -7, 5], [-3.5, -10, 6], [6.5, -8.5, 4.5], [15, -13, 6.5], [-8, -20, 7], [23, -21, 8], [1.5, -22, 6], [12, -28, 8], [-21, -14, 6]].forEach(function (r, q) {
      card('ray' + (q % 3), r[0], 18, r[1], 0, 0, 1, r[2], 46, -0.42 + (q % 4) * 0.03, [0, 0, 1, 1], TC.setScalar(1), 0);
    });
    for (i = 0; i < 3; i++) {
      var rm = new T.MeshBasicMaterial({ map: rayTex, color: 0xffe6a2, transparent: true, opacity: 0.16,
        blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
      var rayMesh = new T.Mesh(geoOf('ray' + i), rm);
      rayMesh.renderOrder = -12;
      W.add(rayMesh);
      rays.push(rm);
    }

    // ---------- nevoa baixa e entre as camadas do fundo ----------
    var mistTex = tex(pix(256, 128, function (u, v, o) {
      o[0] = o[1] = o[2] = 255;
      o[3] = 255 * smooth(0.25, 0.8, fbm(u, v, 4, 3, 4)) * smooth(0, 0.45, v) * smooth(1, 0.7, v);
    }), true);
    [[3.4, -13, 130, 9], [4, -24, 150, 13], [5, -37, 170, 17], [6, -52, 170, 20]].forEach(function (m, q) {
      card('mist', 0, m[0], m[1], 0, 0, 1, m[2], m[3], 0, [q * 0.3, 0, q * 0.3 + 3, 1], TC.setScalar(1), 0);
    });
    card('mist', 0, 0.5, -2, 0, 1, 0, 70, 12, 0, [0.1, 0, 2.1, 1], TC.setScalar(1), 0);
    var mist = new T.Mesh(geoOf('mist'), new T.MeshBasicMaterial({ map: mistTex, color: 0xcbdfc4,
      transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide }));
    mist.renderOrder = -16;
    W.add(mist);

    // ---------- agua ----------
    var rippleTex = tex(pix(256, 256, function (u, v, o) {
      var g = fbm(u, v, 10, 5, 4);
      grey(o, 178 + 72 * smooth(0.45, 0.75, g) - 26 * smooth(0.5, 0.25, g), 1, 1, 1);
    }), true);
    var glintTex = tex(pix(256, 256, function (u, v, o) {
      var s = smooth(0.72, 0.93, n2(u * 50, v * 26, 50, 26)) * smooth(0.4, 0.7, fbm(u, v, 5, 5, 2));
      o[0] = o[1] = o[2] = 255; o[3] = 255 * s;
    }), true);
    var maskTex = tex(pix(128, 128, function (u, v, o) {
      var g = 255 * smooth(0.38, 0.7, fbm(u, v, 7, 7, 2)); o[0] = o[1] = o[2] = g;
    }), true, true);
    (function water() {
      var b = bk('water'), M = 10, len = 0, sh = C(0x8d8f5e), md = C(0x4f957d), dp = C(0x2d6f62), sk = C(0xa9d0b0);
      nA.set(0, 1, 0);
      for (var a = 0; a < rp.length; a++) {
        if (a) len += rp[a].distanceTo(rp[a - 1]);
        var hw = rHalf(a) + 1.3;
        for (var c = 0; c <= M; c++) {
          var f = c / M * 2 - 1, p = riverAt(a, f * hw), e = Math.abs(f);
          TC.copy(dp).lerp(md, smooth(0.15, 0.6, e)).lerp(sh, smooth(0.62, 0.95, e) * 0.85);
          TC.lerp(sk, 0.42 * smooth(-12, -55, p.z));
          vA.set(p.x, WY, p.z); nA.set(0, 1, 0);
          emit(b, vA, nA, f * hw / 7, len / 9, TC, 1, 0);
        }
      }
      grid(b, 0, rp.length, M + 1);
      var g = geoOf('water');
      var m = new T.Mesh(g, LM(rippleTex, 1.45, { transparent: true, opacity: 0.92, depthWrite: false, side: T.DoubleSide }));
      m.renderOrder = -30;
      W.add(m);
      var gl = new T.Mesh(g, new T.MeshBasicMaterial({ map: glintTex, alphaMap: maskTex, color: 0xfff0c0,
        transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
      gl.renderOrder = -29;
      W.add(gl);
    })();

    // ---------- fundo pintado: duas camadas em volta de tudo ----------
    function matte(cA, cB, topY, wash) {
      var w = 1024, h = 512, c = cnv(w, h), x2 = c.getContext('2d'), a, q, p;
      function mixs(t, al) {
        return 'rgba(' + [0, 1, 2].map(function (e) { return Math.round(lerp(cA[e], cB[e], clamp(t, 0, 1))); }).join(',') + ',' + al + ')';
      }
      function dot(px, py, r) {
        for (var o = -w; o <= w; o += w) {
          if (px + o + r < 0 || px + o - r > w) continue;
          x2.beginPath(); x2.arc(px + o, py, r, 0, 7); x2.fill();
        }
      }
      var gr = x2.createLinearGradient(0, h * topY, 0, h);
      gr.addColorStop(0, mixs(0, 0)); gr.addColorStop(0.35, mixs(0.05, wash)); gr.addColorStop(1, mixs(0.4, 1));
      x2.fillStyle = gr; x2.fillRect(0, 0, w, h);
      for (p = 0; p < 3; p++) {
        var by = h * (topY + 0.03 + p * 0.13), tt = 0.15 + p * 0.33;
        for (a = 0; a < 15; a++) {
          x2.fillStyle = mixs(tt + 0.14, 1);
          var tw = rr(3, 8) + p * 3, tx = rr(10, w - 30);
          x2.beginPath(); x2.moveTo(tx, by); x2.lineTo(tx + tw, by);
          x2.lineTo(tx + tw * 1.5, h); x2.lineTo(tx - tw * 0.5, h); x2.fill();
        }
        for (a = 0; a < 14; a++) {
          var cx = (a + rr(-0.45, 0.45)) / 14 * w, cy = by + rr(-0.07, 0.09) * h, cr = rr(13, 27);
          for (q = 0; q < 20; q++) {
            x2.fillStyle = mixs(tt + 0.16 - 0.24 * q / 20 + rr(-0.05, 0.05), 1);
            dot(cx + rr(-2.1, 2.1) * cr, cy + rr(-0.6, 0.75) * cr - q * 0.6, cr * rr(0.3, 0.8) * (1 - q * 0.015));
          }
        }
      }
      for (a = 0; a < 210; a++) {
        var uy = h * (0.72 + 0.3 * a / 210);
        x2.fillStyle = mixs(0.62 + 0.4 * a / 210 + rr(-0.12, 0.08), 1);
        dot(rr(0, w), uy + rr(-10, 14), rr(12, 32));
      }
      var t = cutTex(c, cA[0], cA[1], cA[2]);
      t.wrapS = T.RepeatWrapping;
      return t;
    }
    [[106, 62, 4, -90, [186, 208, 162], [126, 160, 116], 0.2, 0.5], [88, 40, 5, -80, [148, 180, 134], [88, 122, 80], 0.22, 0.3]].forEach(function (m) {
      var t = matte(m[4], m[5], m[6], m[7]);
      t.repeat.x = m[2];
      var o = new T.Mesh(new T.CylinderGeometry(m[0], m[0], m[1], 40, 1, true),
        new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.BackSide, fog: false }));
      o.position.set(0, m[1] / 2 - 2.5, -2);
      o.renderOrder = m[3];
      W.add(o);
    });
    // brilho quente do ceu, contido
    (function glow() {
      var c = cnv(256, 256), x2 = c.getContext('2d'), g = x2.createRadialGradient(128, 120, 4, 128, 128, 128);
      g.addColorStop(0, 'rgba(255,240,192,.85)');
      g.addColorStop(0.35, 'rgba(232,234,180,.5)');
      g.addColorStop(1, 'rgba(190,216,160,0)');
      x2.fillStyle = g; x2.fillRect(0, 0, 256, 256);
      var o = new T.Mesh(new T.PlaneGeometry(190, 120),
        new T.MeshBasicMaterial({ map: tex(c), transparent: true, opacity: 0.8, fog: false, depthWrite: false }));
      o.position.set(14, 46, -111);
      o.renderOrder = -100;
      W.add(o);
    })();

    // ---------- clareira da arena (coordenadas da luta) ----------
    (function clearing() {
      var base = pix(512, 256, function (u, v, o) {
        var a = fbm(u, v, 6, 3, 4), g = fbm(u, v, 24, 12, 3), d = rr(-9, 9);
        var t = smooth(0.3, 0.7, a), l = 0.84 + 0.32 * g;
        o[0] = lerp(112, 156, t) * l + d; o[1] = lerp(87, 125, t) * l + d; o[2] = lerp(55, 82, t) * l + d;
        var e = Math.hypot((u - 0.5) * 2, (v - 0.5) * 2) + (fbm(u, v, 10, 5, 4) - 0.5) * 0.5;
        o[3] = 246 * smooth(0.95, 0.6, e);
      });
      var c = cnv(1024, 512), x2 = c.getContext('2d'), a, px, py, r;
      x2.drawImage(base, 0, 0, 1024, 512);
      x2.globalCompositeOperation = 'source-atop'; // preserva a borda suave
      for (a = 0; a < 1500; a++) {
        x2.fillStyle = pick(['rgba(70,52,30,.32)', 'rgba(190,160,112,.3)', 'rgba(96,74,44,.3)', 'rgba(150,140,112,.32)']);
        x2.beginPath(); x2.ellipse(rr(0, 1024), rr(0, 512), rr(0.8, 2.8), rr(0.6, 1.8), rr(0, 3), 0, 7); x2.fill();
      }
      for (a = 0; a < 26; a++) { // marcas leves de arrasto
        px = rr(180, 840); py = rr(110, 400); r = rr(24, 90);
        x2.strokeStyle = a % 2 ? 'rgba(74,55,32,.13)' : 'rgba(198,168,118,.13)';
        x2.lineWidth = rr(2, 6);
        var s0 = rr(0, 6);
        x2.beginPath(); x2.ellipse(px, py, r, r * 0.4, rr(-0.4, 0.4), s0, s0 + rr(0.6, 1.6)); x2.stroke();
      }
      for (a = 0; a < 18; a++) { // luz filtrada pelas copas
        px = rr(120, 900); py = rr(70, 440); r = rr(26, 74);
        var g2 = x2.createRadialGradient(px, py, 2, px, py, r);
        g2.addColorStop(0, 'rgba(255,226,150,.15)'); g2.addColorStop(1, 'rgba(255,226,150,0)');
        x2.fillStyle = g2; x2.fillRect(px - r, py - r, r * 2, r * 2);
      }
      var disc = new T.Mesh(new T.PlaneGeometry(17.5, 9.6), new T.MeshLambertMaterial({
        map: cutTex(c, 118, 94, 58), transparent: true, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(0, 0.005, -0.45);
      disc.receiveShadow = true;
      disc.renderOrder = -50;
      root.add(disc);
    })();

    // ---------- fecha os baldes estaticos ----------
    (function () {
      var c = cnv(64, 64), x2 = c.getContext('2d'), g = x2.createRadialGradient(32, 32, 2, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.45, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x2.fillStyle = g; x2.fillRect(0, 0, 64, 64);
      var dotTex = tex(c);
      var sh = new T.Mesh(geoOf('shadow'), new T.MeshBasicMaterial({ map: dotTex, color: 0x111a0a, transparent: true,
        opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      sh.renderOrder = -45;
      W.add(sh);
      MT.dot = dotTex;
    })();
    ['bark', 'wood', 'weave', 'straw', 'glyph', 'veg', 'cloth'].forEach(function (nm) {
      if (B[nm]) W.add(new T.Mesh(geoOf(nm), MT[nm]));
    });

    // ---------- polen dourado ----------
    var N = 280, pBase = new Float32Array(N * 3), pPos = new Float32Array(N * 3);
    for (i = 0; i < N; i++) {
      pBase[i * 3] = rr(-34, 36); pBase[i * 3 + 1] = rr(0.7, 14); pBase[i * 3 + 2] = rr(-28, 13);
    }
    pPos.set(pBase);
    var pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(pPos, 3));
    var pMat = new T.PointsMaterial({ map: MT.dot, color: 0xffe9a0, size: 0.085, transparent: true, opacity: 0.75, depthWrite: false });
    var pts = new T.Points(pg, pMat);
    pts.frustumCulled = false;
    pts.renderOrder = -10;
    W.add(pts);

    // ---------- borboletas e passaros distantes (1 malha) ----------
    var BF = [[-9.5, 3.4, 3.4], [9.6, 3.2, 2.2], [-15.5, 3, 6], [14.5, 2.8, -4.5], [-5, 5.2, -9], [17, 2.6, 7]];
    var NB = 5, fPos = new Float32Array((BF.length + NB) * 18), fCol = new Float32Array(fPos.length);
    (function () {
      var cs = [0x3f9be0, 0x3f9be0, 0xf0b63c, 0x3f9be0, 0xf4f0dc, 0xf0b63c];
      for (var q = 0; q < BF.length + NB; q++) {
        var a = C(q < BF.length ? cs[q] : (q % 2 ? 0xb4483a : 0x3f6f8c));
        for (var e = 0; e < 6; e++) {
          var d = e % 3 ? 1 : 0.35;
          fCol[(q * 6 + e) * 3] = a.r * d; fCol[(q * 6 + e) * 3 + 1] = a.g * d; fCol[(q * 6 + e) * 3 + 2] = a.b * d;
        }
      }
    })();
    var fg = new T.BufferGeometry();
    fg.setAttribute('position', new T.BufferAttribute(fPos, 3));
    fg.setAttribute('color', new T.BufferAttribute(fCol, 3));
    var fly = new T.Mesh(fg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
    fly.frustumCulled = false;
    W.add(fly);
    function wings(q, px, py, pz, hd, flap, s, span) {
      var fx = Math.sin(hd), fz = Math.cos(hd), cf = Math.cos(flap) * s * span, sf = Math.sin(flap) * s * span;
      for (var w = 0; w < 2; w++) {
        var sg = w ? 1 : -1, o = q * 18 + w * 9, tx = px + fz * sg * cf, ty = py + sf, tz = pz - fx * sg * cf;
        fPos[o] = px + fx * s * 0.25; fPos[o + 1] = py; fPos[o + 2] = pz + fz * s * 0.25;
        fPos[o + 3] = tx + fx * s * 0.42; fPos[o + 4] = ty; fPos[o + 5] = tz + fz * s * 0.42;
        fPos[o + 6] = tx * 0.75 + px * 0.25 - fx * s * 0.5; fPos[o + 7] = ty * 0.75 + py * 0.25; fPos[o + 8] = tz * 0.75 + pz * 0.25 - fz * s * 0.5;
      }
    }

    // congela as matrizes: nada muda de lugar por transform
    root.traverse(function (o) {
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    });

    root.userData.update = function (t) {
      t = t || 0;
      var q;
      windT.value = t;
      for (q = 0; q < rays.length; q++) rays[q].opacity = 0.15 + 0.045 * Math.sin(t * 0.55 + q * 2.1);
      rippleTex.offset.set(Math.sin(t * 0.13) * 0.05, -t * 0.022);
      glintTex.offset.set(t * 0.011, -t * 0.034);
      maskTex.offset.set(-t * 0.017, t * 0.021);
      mistTex.offset.x = t * 0.0045;
      for (q = 0; q < N; q++) {
        pPos[q * 3] = ((pBase[q * 3] + 34 + t * (0.07 + (q % 5) * 0.018)) % 70) - 34 + Math.sin(t * 0.4 + q) * 0.3;
        pPos[q * 3 + 1] = pBase[q * 3 + 1] + Math.sin(t * 0.5 + q * 1.7) * 0.45;
      }
      pg.attributes.position.needsUpdate = true;
      pMat.opacity = 0.7 + 0.08 * Math.sin(t * 0.8);
      for (q = 0; q < BF.length; q++) {
        var p = t * 0.32 + q * 2;
        wings(q, BF[q][0] + Math.sin(p) * 1.4, BF[q][1] + Math.sin(p * 2.3) * 0.5, BF[q][2] + Math.cos(p * 0.8) * 0.9,
          p * 1.1, 0.35 + Math.sin(t * 9 + q * 2) * 0.85, 0.3, 1);
      }
      for (q = 0; q < NB; q++) {
        wings(BF.length + q, ((t * 1.5 + q * 9 + (q % 2) * 31) % 130) - 65, 25 + q * 1.7 + Math.sin(t * 0.5 + q) * 0.7,
          -46 - q * 3, Math.PI / 2, 0.12 + Math.sin(t * 4.2 + q * 1.3) * 0.5, 1, 1.5);
      }
      fg.attributes.position.needsUpdate = true;
    };
    root.userData.update(0);

    return root;
  }

  function amazonRainforestSkyTexture(T) {
    var cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    var ctx = cv.getContext('2d');
    var bg = AMAZON_RAINFOREST_STAGE.background;
    var gr = ctx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, bg.top);
    gr.addColorStop(0.5, bg.middle);
    gr.addColorStop(1, bg.bottom);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 256, 256);
    // calor suave entre as copas, sem estourar
    var gl = ctx.createRadialGradient(150, 84, 6, 150, 84, 150);
    gl.addColorStop(0, 'rgba(255,240,190,.38)');
    gl.addColorStop(0.5, 'rgba(240,238,186,.16)');
    gl.addColorStop(1, 'rgba(220,232,180,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(0, 0, 256, 256);
    var tex = new T.CanvasTexture(cv);
    if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  global.AMAZON_RAINFOREST_STAGE = AMAZON_RAINFOREST_STAGE;
  global.createAmazonRainforestStage = createAmazonRainforestStage;
  global.amazonRainforestSkyTexture = amazonRainforestSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      AMAZON_RAINFOREST_STAGE: AMAZON_RAINFOREST_STAGE,
      createAmazonRainforestStage: createAmazonRainforestStage,
      amazonRainforestSkyTexture: amazonRainforestSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);