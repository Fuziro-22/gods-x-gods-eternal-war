// ============================================================
// RUNES OF WAR — cenario procedural completo em Three.js
// Gods X Gods: Eternal War
//
// Clareira de floresta azul em DIA claro. Sem GLB, sem import,
// sem arquivo externo: geometria procedural + texturas canvas.
// Sem nenhuma pessoa. Arena plana em y = 0, livre de x -6,0 a
// +5,8. Rio a direita a partir de x ~7,1. Loop de 20 s.
//
// AJUSTE FINO NO APARELHO: mexa so no bloco AJUSTES abaixo.
// ============================================================
(function (global) {
  'use strict';

  var LOOP = 20;                      // segundos do loop ambiente
  var W = (Math.PI * 2) / LOOP;       // toda frequencia e multiplo inteiro
  var WS = W.toFixed(8);              // mesma constante para GLSL

  var AJUSTES = {
    claridade: 1.0,   // grama, copas, troncos e pedra (0.8 a 1.2)
    runas: 1.0,       // brilho dos glifos e do halo
    cristais: 1.0,    // brilho interno e halo dos cristais
    agua: 1.0,        // brilho do sol no rio
    particulas: 1.0   // faiscas, polen e raios de luz
  };

  var RUNES_OF_WAR_STAGE = {
    id: 'runas-da-guerra',
    name: 'Runes of War',
    music: 'assets/runas-da-guerra-musica.mp3',
    groundY: 0,
    background: { top: '#2f6fd0', middle: '#93cdf2', bottom: '#e8f8ff' },
    fog: { color: 0xc4e6f8, near: 20, far: 100 },
    fogIntro: { color: 0xc4e6f8, near: 27, far: 108 },
    lights: {
      hemiSky: 0xcfe4ff, hemiGround: 0x243f3a, hemiIntensity: 0.9,
      sunColor: 0xfff1dd, sunIntensity: 2.05, sunPosition: [3.5, 6, 4.5],
      rimColor: 0x9cc4ff, rimIntensity: 1.0
    },
    exposure: 1.12,
    cineDuration: 7.6,
    cineShots: [
      [[-5.2, 4.3, 12.5], [1.4, 3.3, -16]],   // copas azuis e obeliscos
      [[4.8, 2.7, 9.8], [8.8, 0.6, -9]],      // rio a direita
      [[1.5, 2.0, 8.2], [2.4, 3.0, -20]],     // trilha e runas ao fundo
      [[0, 1.45, 5.4], [0, 0.92, 0]]          // enquadramento da luta
    ],
    ajustes: AJUSTES
  };

  // ----------------------------------------------------------
  // MATEMATICA E UTILITARIOS
  // ----------------------------------------------------------
  function prender(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function suave(a, b, v) {
    var t = prender((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function mist(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function vezes(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function norm(a) {
    var l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }
  function cruz(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function menos(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function normalFace(a, b, c) { return norm(cruz(menos(b, a), menos(c, a))); }

  function sorte(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash2(ix, iy, s) {
    var h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 1274126177)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function ruido(x, y, s, per) {
    var x0 = Math.floor(x), y0 = Math.floor(y);
    var fx = x - x0, fy = y - y0;
    var x1 = x0 + 1, y1 = y0 + 1;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    if (per) {
      x0 = ((x0 % per) + per) % per; x1 = ((x1 % per) + per) % per;
      y0 = ((y0 % per) + per) % per; y1 = ((y1 % per) + per) % per;
    }
    var a = hash2(x0, y0, s), b = hash2(x1, y0, s);
    var c = hash2(x0, y1, s), d = hash2(x1, y1, s);
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  }

  // Cor sRGB -> componentes lineares, em qualquer versao do Three
  function lin(T, hex) {
    var c = new T.Color(hex);
    if ((parseInt(T.REVISION, 10) || 160) < 152 && c.convertSRGBToLinear) c.convertSRGBToLinear();
    return [c.r, c.g, c.b];
  }
  function corLin(T, hex, k) {
    var a = lin(T, hex), c = new T.Color();
    c.r = a[0] * (k || 1); c.g = a[1] * (k || 1); c.b = a[2] * (k || 1);
    return c;
  }

  function tela(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function textura(T, c, srgb, repete, aniso) {
    var t = new T.CanvasTexture(c);
    if (srgb) {
      if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
      else if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
    }
    if (repete) { t.wrapS = T.RepeatWrapping; t.wrapT = T.RepeatWrapping; }
    if (aniso) t.anisotropy = aniso;
    return t;
  }
  // Mancha radial macia, base de quase toda a pintura
  function mancha(g, x, y, rx, ry, rgb, a) {
    if (rx <= 0 || ry <= 0) return;
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    var gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
    gr.addColorStop(0.5, 'rgba(' + rgb + ',' + (a * 0.55) + ')');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }

  // Acumulador de triangulos: tudo que divide material vira 1 malha
  function Malha() { this.p = []; this.n = []; this.u = []; this.c = []; this.f = []; }
  Malha.prototype.v = function (p, n, u, v, c) {
    this.p.push(p[0], p[1], p[2]);
    this.n.push(n[0], n[1], n[2]);
    this.u.push(u, v);
    this.c.push(c[0], c[1], c[2]);
  };
  Malha.prototype.geo = function (T) {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    if (this.f.length) g.setAttribute('aFase', new T.Float32BufferAttribute(this.f, 1));
    return g;
  };

  // Pequenos remendos de shader sobre materiais prontos do Three.
  // A chave unica evita que dois materiais dividam o programa errado.
  function remendar(mat, chave, cfg) {
    mat.onBeforeCompile = function (sh) {
      var k;
      for (k in cfg.uniforms) {
        if (Object.prototype.hasOwnProperty.call(cfg.uniforms, k)) sh.uniforms[k] = cfg.uniforms[k];
      }
      function aplicar(fonte, pares) {
        (pares || []).forEach(function (par) {
          var alvo = '#include <' + par[0] + '>';
          fonte = fonte.replace(alvo, alvo + '\n' + par[1]);
        });
        return fonte;
      }
      sh.vertexShader = (cfg.vPars || '') + '\n' + aplicar(sh.vertexShader, cfg.v);
      sh.fragmentShader = (cfg.fPars || '') + '\n' + aplicar(sh.fragmentShader, cfg.f);
      if (cfg.ponto) {
        sh.vertexShader = sh.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size * aTam.x;');
      }
    };
    mat.customProgramCacheKey = function () { return 'runes-of-war-' + chave; };
    return mat;
  }

  // ----------------------------------------------------------
  // PLANTA DO CENARIO: rio, relevo, obeliscos e trilha
  // ----------------------------------------------------------
  // Nos do rio a cada 7 m, de z = 35 ate z = -42
  var RIO_C = [14.5, 12.4, 11.4, 12.6, 11.6, 10.1, 11.3, 10.3, 11.6, 15.2, 18.2, 20.0];
  var RIO_M = [3.0, 2.8, 2.7, 2.9, 2.9, 2.85, 2.8, 3.0, 2.9, 2.7, 2.7, 2.7];
  var RIO_Y = -0.16;

  function curva(lista, z) {
    var n = lista.length;
    var f = prender((35 - z) / 7, 0, n - 1);
    var i = Math.min(Math.floor(f), n - 2), t = f - i;
    var p0 = lista[Math.max(i - 1, 0)], p1 = lista[i];
    var p2 = lista[i + 1], p3 = lista[Math.min(i + 2, n - 1)];
    return 0.5 * (2 * p1 + (p2 - p0) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
      (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
  }
  function rioCentro(z) { return curva(RIO_C, z); }
  function rioMeia(z) { return curva(RIO_M, z); }
  function foraDoRio(x, z) { return Math.abs(x - rioCentro(z)) - rioMeia(z); }

  // y = 0 exato na clareira; ondula so dentro da floresta
  function altura(x, z) {
    var d = foraDoRio(x, z);
    if (d < 0) return -0.78 * suave(0, 1.5, -d);
    var longe = Math.max(suave(9.5, 20, -z), suave(9.5, 20, -x), suave(15, 24, x), suave(15, 26, z));
    if (longe <= 0) return 0;
    return longe * suave(0.2, 4.5, d) *
      ((ruido(x * 0.11 + 9, z * 0.11 + 4, 3) - 0.35) * 1.3 +
        suave(30, 50, Math.sqrt(x * x + z * z)) * 1.6);
  }

  // heroi = tem janela de visao aberta entre as arvores
  var OBELISCOS = [
    { x: -9.5, z: -26.0, h: 8.8, ry: 0.22, ix: 0.012, iz: -0.010, s: 101, fase: 0.0, heroi: true },
    { x: 3.2, z: -27.5, h: 9.5, ry: -0.08, ix: -0.006, iz: 0.004, s: 211, fase: 1.4, heroi: true },
    { x: 11.2, z: -30.0, h: 9.0, ry: -0.30, ix: -0.016, iz: 0.000, s: 307, fase: 2.9, heroi: true },
    { x: -4.4, z: -32.4, h: 7.4, ry: 0.12, ix: 0.022, iz: 0.010, s: 401, fase: 4.1, heroi: false },
    { x: 7.0, z: -32.7, h: 7.9, ry: -0.18, ix: 0.010, iz: -0.012, s: 503, fase: 5.2, heroi: false },
    { x: -17.5, z: -30.0, h: 8.4, ry: 0.38, ix: -0.018, iz: 0.006, s: 601, fase: 2.1, heroi: false }
  ];

  var TRILHA = [[-1.0, -2.6], [-1.8, -6.0], [-0.4, -9.5], [0.9, -13.0], [0.2, -17.0], [1.6, -21.0], [2.7, -25.2]];

  function distTrilha(x, z) {
    var m = 99;
    for (var i = 0; i < TRILHA.length - 1; i++) {
      var a = TRILHA[i], b = TRILHA[i + 1];
      var dx = b[0] - a[0], dz = b[1] - a[1];
      var t = prender(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
      var ex = x - a[0] - dx * t, ez = z - a[1] - dz * t;
      m = Math.min(m, Math.sqrt(ex * ex + ez * ez));
    }
    return m;
  }
  function distObelisco(x, z) {
    var m = 99;
    OBELISCOS.forEach(function (o) {
      m = Math.min(m, Math.sqrt((x - o.x) * (x - o.x) + (z - o.z) * (z - o.z)));
    });
    return m;
  }
  // Altura maxima de uma arvore para nao tapar um obelisco heroi
  function tetoJanela(x, z, raio) {
    var teto = 99;
    OBELISCOS.forEach(function (o) {
      if (!o.heroi || z <= o.z || z > 2) return;
      var t = (5.4 - z) / (5.4 - o.z);
      if (Math.abs(x - o.x * t) < raio * 0.8 + 0.9 + 1.1 * (1 - t)) {
        teto = Math.min(teto, 1.45 + (o.h * 0.40 - 1.45) * t);
      }
    });
    return teto;
  }
  function noCorredor(x, z) { return x > -7.0 && x < 6.5 && z > -3.2 && z < 6.4; }

  function planejar() {
    var r = sorte(20261222);
    var todos = [], perto = [], fundo = [], arbustos = [], grama = [], flores = [], pedras = [], cristais = [];
    var TONS = [[1, 1, 1], [0.84, 1.02, 1.06], [1.14, 1.06, 1.0], [0.92, 0.88, 1.08], [0.78, 1.10, 1.02], [1.02, 0.96, 1.10]];

    function livre(x, z, d) {
      for (var i = 0; i < todos.length; i++) {
        var a = todos[i].x - x, b = todos[i].z - z;
        if (a * a + b * b < d * d) return false;
      }
      return true;
    }
    function plantar(lista, x, z, h) {
      var larg = h * (0.94 + r() * 0.24), k = 0.88 + r() * 0.24;
      var a = {
        x: x, y: altura(x, z) - 0.04, z: z, h: h,
        ry: r() * 6.283, rx: (r() - 0.5) * 0.07, rz: (r() - 0.5) * 0.07,
        sx: larg, sy: h, sz: larg,
        cor: vezes(TONS[Math.floor(r() * TONS.length)], k)
      };
      lista.push(a);
      todos.push(a);
    }
    function semear(lista, n, x0, x1, z0, z1, h0, h1, dist) {
      for (var t = 0, ok = 0; t < n * 14 && ok < n; t++) {
        var x = x0 + (x1 - x0) * r(), z = z0 + (z1 - z0) * r(), h = h0 + (h1 - h0) * r();
        if (foraDoRio(x, z) < 1.1 || distTrilha(x, z) < 1.7 || distObelisco(x, z) < 2.6) continue;
        if (!livre(x, z, dist)) continue;
        var teto = tetoJanela(x, z, h * 0.3);
        if (teto < h) {
          h = teto * (0.78 + 0.2 * r());
          if (h < 1.5) continue;
        }
        plantar(lista, x, z, h);
        ok++;
      }
    }

    // Moldura escolhida a mao: esquerda e margem oposta do rio
    [[-9.6, -4.6, 5.6], [-12.4, -1.0, 6.2], [-11.2, -8.3, 6.0], [-14.8, -5.4, 6.4], [-16.6, 1.6, 6.0], [-8.0, -10.8, 5.4],
      [16.2, -3.5, 6.0], [17.9, -8.5, 6.4], [15.7, 1.8, 5.5], [15.7, -12.5, 5.6], [17.3, -17.0, 6.2], [19.8, -0.8, 6.4], [20.8, -12.6, 6.4]
    ].forEach(function (a) { plantar(perto, a[0], a[1], a[2]); });
    semear(perto, 13, -21, 6.3, -17, -11, 4.6, 6.2, 2.9);
    semear(perto, 19, -26, 26, -25, -17.5, 4.8, 6.4, 2.9);
    semear(fundo, 50, -38, 38, -46, -26, 5.0, 7.0, 2.6);
    semear(fundo, 17, -36, -18, -24, 8, 5.2, 6.8, 3.0);
    semear(fundo, 13, 22, 36, -24, 8, 5.2, 6.8, 3.0);

    // Arbustos costurando a base da floresta
    for (var i = 0, t = 0; i < 34 && t < 500; t++) {
      var lado = r(), x, z;
      if (lado < 0.55) { x = -20 + r() * 26; z = -9.6 - r() * 14; }
      else if (lado < 0.78) { x = -18 + r() * 8.6; z = -9 + r() * 11; }
      else { x = 14.6 + r() * 7; z = -20 + r() * 22; }
      if (foraDoRio(x, z) < 1.0 || distTrilha(x, z) < 1.5 || distObelisco(x, z) < 1.9) continue;
      var s = 0.8 + r() * 0.75;
      arbustos.push({
        x: x, y: altura(x, z) - 0.08, z: z, ry: r() * 6.283, rx: 0, rz: 0,
        sx: s * 1.15, sy: s * (0.8 + r() * 0.3), sz: s,
        cor: vezes(TONS[Math.floor(r() * TONS.length)], 0.78 + r() * 0.2)
      });
      i++;
    }

    // Cristais: [x, z, altura]
    [[-8.5, -3.9, 0.72], [-10.4, -6.5, 1.05], [-7.0, -7.9, 0.86], [-13.2, -3.0, 1.15], [3.9, -9.8, 0.80], [5.7, -7.5, 0.66],
      [7.3, -9.2, 0.92], [6.4, -14.5, 1.20], [14.1, -2.6, 0.82], [15.0, -6.9, 1.20], [14.4, -11.0, 0.95], [14.3, -15.6, 1.30],
      [14.0, 2.3, 0.70], [7.2, -19.6, 1.25], [-6.4, -13.7, 1.20], [-2.9, -12.4, 0.95], [-11.6, -12.2, 1.35], [-8.1, -21.0, 1.30],
      [-7.6, -24.6, 1.40], [5.4, -25.4, 1.40], [9.0, -28.0, 1.35], [0.4, -28.4, 1.20]
    ].forEach(function (a) {
      cristais.push({
        x: a[0], y: altura(a[0], a[1]) - 0.03, z: a[1], h: a[2],
        ry: r() * 6.283, rx: 0, rz: 0, sx: a[2], sy: a[2], sz: a[2],
        cor: vezes([1, 1, 1], 0.92 + r() * 0.14)
      });
    });

    // Pedras das margens e escombros dos obeliscos
    function pedra(x, z, s) {
      var y = Math.max(altura(x, z), -0.30) - s * 0.18, k = 0.78 + r() * 0.34;
      pedras.push({
        x: x, y: y, z: z, s: s, ry: r() * 6.283, rx: (r() - 0.5) * 0.4, rz: (r() - 0.5) * 0.4,
        sx: s * (1.0 + r() * 0.5), sy: s * (0.55 + r() * 0.35), sz: s * (0.85 + r() * 0.4),
        cor: [k * 0.95, k, k * 1.03]
      });
    }
    for (i = 0; i < 36; i++) {
      var pz = 5 - r() * 36, sinal = r() < 0.5 ? -1 : 1;
      var fora = -0.55 + r() * 0.8, ps = 0.14 + r() * r() * 0.42;
      var px = rioCentro(pz) + sinal * (rioMeia(pz) + fora);
      if (px < 6.95) px = 6.95 + r() * 0.3;
      pedra(px, pz, ps);
    }
    OBELISCOS.forEach(function (o) {
      for (var k = 0; k < 3; k++) {
        var a = r() * 6.283, d = 1.5 + r() * 0.9;
        pedra(o.x + Math.cos(a) * d, o.z + Math.sin(a) * d, 0.24 + r() * 0.36);
      }
    });

    // Grama em moitas, sempre fora do corredor
    for (t = 0; t < 2600 && grama.length < 650; t++) {
      var q = r(), gx, gz;
      if (q < 0.46) { gx = -17 + r() * 23.4; gz = -3.4 - Math.pow(r(), 1.25) * 15; }
      else if (q < 0.62) { gx = -17 + r() * 9.7; gz = -4 + r() * 8; }
      else if (q < 0.80) {
        gz = -24 + r() * 29;
        gx = rioCentro(gz) + (r() < 0.6 ? -1 : 1) * (rioMeia(gz) + 0.05 + r() * 0.85);
      } else if (q < 0.92) { gz = -18 + r() * 23; gx = rioCentro(gz) + rioMeia(gz) + 0.5 + r() * 6; }
      else { gx = -11 + r() * 17; gz = 6.8 + r() * 5.4; }
      var qtd = 1 + Math.floor(r() * 4);
      for (var j = 0; j < qtd; j++) {
        var mx = gx + (r() - 0.5) * 0.8, mz = gz + (r() - 0.5) * 0.8;
        if (noCorredor(mx, mz) || foraDoRio(mx, mz) < 0.02 || distTrilha(mx, mz) < 0.75) continue;
        var gh = (0.20 + r() * 0.24) * (mz > -6 ? 0.75 : 1), gk = 0.75 + r() * 0.5;
        grama.push({
          x: mx, y: altura(mx, mz) - 0.02, z: mz, ry: r() * 6.283, rx: 0, rz: 0,
          sx: gh * 1.35, sy: gh, sz: gh * 1.35, cor: [gk * (0.85 + r() * 0.3), gk, gk * (0.85 + r() * 0.35)]
        });
      }
      if (r() < 0.16 && flores.length < 80 && !noCorredor(gx, gz) && foraDoRio(gx, gz) > 0.2 && distTrilha(gx, gz) > 0.8) {
        var fs = 0.17 + r() * 0.12, fk = 0.85 + r() * 0.2;
        flores.push({
          x: gx, y: altura(gx, gz) - 0.01, z: gz, ry: r() * 6.283, rx: 0.12, rz: 0,
          sx: fs, sy: fs, sz: fs, cor: [fk * (0.7 + r() * 0.3), fk * 0.95, fk]
        });
      }
    }
    return {
      perto: perto, fundo: fundo, arbustos: arbustos, cristais: cristais,
      pedras: pedras, grama: grama, flores: flores
    };
  }

  // ----------------------------------------------------------
  // TEXTURAS EM CANVAS
  // ----------------------------------------------------------
  function nuvem(g, r, x, y, l, a, forca) {
    for (var passe = 0; passe < 2; passe++) {
      for (var i = 0; i < 20; i++) {
        var f = r() * 2 - 1, corpo = 1 - f * f;
        var raio = a * (0.32 + 0.45 * r()) * (0.4 + 0.6 * corpo);
        var py = y - r() * a * 0.55 * corpo + (passe ? -a * 0.10 : a * 0.14);
        mancha(g, x + f * l * 0.5, py, raio * 1.6, raio,
          passe ? '255,255,255' : '168,204,236', (passe ? 0.24 : 0.15) * forca);
      }
    }
  }
  function solDifuso(g, x, y, raio) {
    var s = g.createRadialGradient(x, y, 0, x, y, raio);
    s.addColorStop(0, 'rgba(255,250,230,0.50)');
    s.addColorStop(0.4, 'rgba(255,248,220,0.19)');
    s.addColorStop(1, 'rgba(255,248,220,0)');
    g.fillStyle = s;
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  }

  // Ceu de dia (mesmo degrade aprovado), agora com nuvens leves
  function runesOfWarSkyTexture(T) {
    var c = tela(512, 512), g = c.getContext('2d'), r = sorte(77);
    var gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#2f6fd0');
    gr.addColorStop(0.35, '#5ea9e6');
    gr.addColorStop(0.62, '#93cdf2');
    gr.addColorStop(0.82, '#c8ecfb');
    gr.addColorStop(1, '#e8f8ff');
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
    solDifuso(g, 368, 82, 300);
    nuvem(g, r, 110, 150, 190, 34, 0.8);
    nuvem(g, r, 400, 205, 210, 30, 0.7);
    nuvem(g, r, 235, 262, 170, 22, 0.6);
    var haze = g.createLinearGradient(0, 384, 0, 512);
    haze.addColorStop(0, 'rgba(240,252,255,0)');
    haze.addColorStop(1, 'rgba(240,252,255,0.35)');
    g.fillStyle = haze;
    g.fillRect(0, 384, 512, 128);
    return textura(T, c, true, false, 0);
  }

  // Domo: a textura cobre 180 graus e de -8 a +50 de elevacao,
  // entao o azul forte aparece de verdade no quadro da luta.
  function texDomo(T) {
    var c = tela(1024, 512), g = c.getContext('2d'), r = sorte(915), i;
    var gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#2f6fd0');
    gr.addColorStop(0.36, '#3577d4');
    gr.addColorStop(0.60, '#5ea9e6');
    gr.addColorStop(0.73, '#93cdf2');
    gr.addColorStop(0.83, '#c8ecfb');
    gr.addColorStop(0.90, '#e8f8ff');
    gr.addColorStop(1, '#e8f8ff');
    g.fillStyle = gr;
    g.fillRect(0, 0, 1024, 512);
    solDifuso(g, 740, 90, 330);
    for (i = 0; i < 16; i++) {   // veus altos e finos
      mancha(g, r() * 1024, 120 + r() * 150, 70 + r() * 120, 3 + r() * 6, '255,255,255', 0.10 + r() * 0.08);
    }
    [[90, 300, 150, 34, 0.9], [262, 252, 120, 26, 0.75], [405, 318, 170, 30, 0.95], [560, 268, 110, 22, 0.7],
      [668, 330, 160, 28, 0.9], [835, 284, 170, 36, 0.95], [965, 338, 120, 24, 0.8], [505, 200, 90, 16, 0.5]
    ].forEach(function (n) { nuvem(g, r, n[0], n[1], n[2], n[3], n[4]); });
    var t = textura(T, c, true, false, 0);
    t.wrapS = T.MirroredRepeatWrapping;
    return t;
  }

  // Ultima fileira da floresta, bem longe, fechando o mundo
  function texHorizonte(T) {
    var LG = 2048, AL = 256, c = tela(LG, AL), g = c.getContext('2d'), r = sorte(4242);
    [{ y: 92, cor: '#9ccaea', luz: '196,228,248', n: 74, a: 24 },
      { y: 122, cor: '#6ea8dc', luz: '160,210,244', n: 62, a: 30 },
      { y: 156, cor: '#3f7cc2', luz: '122,184,236', n: 54, a: 34 }
    ].forEach(function (f) {
      var copas = [], i;
      for (i = 0; i < f.n; i++) {
        copas.push([(i + r() * 0.8) * LG / f.n, f.y - r() * f.a * 1.1 + 8, f.a * (0.75 + r() * 0.75)]);
      }
      g.fillStyle = f.cor;
      g.fillRect(0, f.y + 10, LG, AL);
      copas.forEach(function (k) {
        [-LG, 0, LG].forEach(function (dx) {
          g.fillStyle = f.cor;
          g.beginPath();
          g.arc(k[0] + dx, k[1], k[2], 0, 6.2832);
          g.fill();
        });
      });
      copas.forEach(function (k) {
        [-LG, 0, LG].forEach(function (dx) {
          mancha(g, k[0] + dx + k[2] * 0.25, k[1] - k[2] * 0.35, k[2] * 0.6, k[2] * 0.5, f.luz, 0.40);
        });
      });
    });
    var b = g.createLinearGradient(0, 176, 0, 256);
    b.addColorStop(0, 'rgba(30,74,96,0)');
    b.addColorStop(1, 'rgba(38,84,78,0.95)');
    g.fillStyle = b;
    g.fillRect(0, 176, LG, 80);
    var t = textura(T, c, true, false, 0);
    t.wrapS = T.RepeatWrapping;
    return t;
  }

  // Detalhe de grama neutro (media ~0,5), multiplicado no chao
  function texDetalhe(T) {
    var N = 512, c = tela(N, N), g = c.getContext('2d'), r = sorte(31), i;
    g.fillStyle = 'rgb(126,128,122)';
    g.fillRect(0, 0, N, N);
    function emVolta(x, y, m, fn) {
      for (var a = -1; a <= 1; a++) {
        for (var b = -1; b <= 1; b++) {
          var px = x + a * N, py = y + b * N;
          if (px > -m && px < N + m && py > -m && py < N + m) fn(px, py);
        }
      }
    }
    for (i = 0; i < 90; i++) {
      (function () {
        var rr = 20 + r() * 46, claro = r() < 0.5, al = 0.10 + r() * 0.12;
        emVolta(r() * N, r() * N, rr, function (x, y) {
          mancha(g, x, y, rr, rr, claro ? '176,182,140' : '78,94,88', al);
        });
      })();
    }
    g.lineCap = 'round';
    for (i = 0; i < 2600; i++) {
      (function () {
        var a = r() * 6.283, l = 6 + r() * 13, lw = 0.8 + r() * 1.3;
        var cor = r() < 0.5 ?
          'rgba(' + Math.floor(172 + r() * 40) + ',' + Math.floor(182 + r() * 36) + ',138,0.42)' :
          'rgba(' + Math.floor(52 + r() * 30) + ',' + Math.floor(70 + r() * 30) + ',64,0.42)';
        emVolta(r() * N, r() * N, 22, function (x, y) {
          g.strokeStyle = cor;
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5 - 2,
            x + Math.cos(a) * l, y + Math.sin(a) * l);
          g.stroke();
        });
      })();
    }
    return textura(T, c, false, true, 4);
  }

  // Mapa unico do chao: tons, trilha, margens, sombras e oclusao.
  // Cobre x -36..36 e z -50..22; nada nele se repete.
  function texChao(T, plano) {
    var N = 1024, TAM = 72, K = N / TAM;
    var c = tela(N, N), g = c.getContext('2d'), r = sorte(808), i;
    function X(x) { return (x + 36) * K; }
    function Z(z) { return (z + 50) * K; }
    function m(x, z, rx, rz, rgb, a) { mancha(g, X(x), Z(z), rx * K, rz * K, rgb, a); }

    g.fillStyle = '#4c9040';
    g.fillRect(0, 0, N, N);
    var VERDES = ['52,116,56', '112,170,70', '134,186,84', '46,112,74', '92,152,58', '66,136,78'];
    for (i = 0; i < 420; i++) {
      var s = 0.7 + r() * 3.6;
      m(-36 + r() * 72, -50 + r() * 72, s, s * (0.5 + r() * 0.6), VERDES[Math.floor(r() * 6)], 0.14 + r() * 0.16);
    }

    // Chao da floresta mais frio e fundo que a clareira
    function faixa(x0, y0, x1, y1, a) {
      var gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, 'rgba(24,66,72,0)');
      gr.addColorStop(1, 'rgba(24,66,72,' + a + ')');
      g.fillStyle = gr;
      g.fillRect(0, 0, N, N);
    }
    faixa(0, Z(-8), 0, Z(-23), 0.46);
    faixa(X(-9), 0, X(-20), 0, 0.42);
    faixa(X(15), 0, X(25), 0, 0.42);

    // Clareira pisada: mais quente e clara, sem virar terra nua
    m(0, 0.4, 8.6, 4.2, '166,190,98', 0.36);
    m(-0.6, 0.2, 5.4, 2.0, '178,182,104', 0.24);
    for (i = 0; i < 26; i++) {
      m(-5.6 + r() * 11, -1.2 + r() * 2.6, 0.35 + r() * 0.7, 0.18 + r() * 0.35, '146,124,80', 0.10 + r() * 0.10);
    }
    // Trilha de terra ate o obelisco central
    for (i = 0; i < 300; i++) {
      var f = r() * (TRILHA.length - 1), k = Math.floor(f), u = f - k;
      var tx = TRILHA[k][0] + (TRILHA[k + 1][0] - TRILHA[k][0]) * u + (r() - 0.5) * 0.9;
      var tz = TRILHA[k][1] + (TRILHA[k + 1][1] - TRILHA[k][1]) * u + (r() - 0.5) * 0.7;
      m(tx, tz, 0.35 + r() * 0.65, 0.35 + r() * 0.5, r() < 0.7 ? '148,124,84' : '176,154,106', 0.16 + r() * 0.12);
    }

    // Leito e margens, linha a linha, com borda irregular
    for (i = 0; i < N; i++) {
      var z = -50 + (i + 0.5) / K;
      var cx = rioCentro(z), meia = rioMeia(z) + 0.9 + (ruido(z * 1.3, 2, 9) - 0.5) * 0.5, L = meia * 2;
      var gr = g.createLinearGradient(X(cx - meia), 0, X(cx + meia), 0);
      var e1 = 0.62 / L, e2 = 1.35 / L, e3 = 2.1 / L;
      gr.addColorStop(0, 'rgba(150,140,94,0)');
      gr.addColorStop(e1, 'rgba(156,144,100,0.62)');
      gr.addColorStop(e2, 'rgba(110,122,96,0.95)');
      gr.addColorStop(e3, 'rgba(46,122,136,0.98)');
      gr.addColorStop(1 - e3, 'rgba(46,122,136,0.98)');
      gr.addColorStop(1 - e2, 'rgba(110,122,96,0.95)');
      gr.addColorStop(1 - e1, 'rgba(156,144,100,0.62)');
      gr.addColorStop(1, 'rgba(150,140,94,0)');
      g.fillStyle = gr;
      g.fillRect(X(cx - meia), i, L * K, 1.5);
    }

    // Sombra das copas na direcao oposta ao sol + contato
    plano.perto.concat(plano.fundo).forEach(function (a) {
      var ox = a.x - 0.583 * a.h * 0.62, oz = a.z - 0.75 * a.h * 0.62, R = a.h * 0.3;
      for (var j = 0; j < 6; j++) {
        m(ox + (r() - 0.5) * R * 1.5, oz + (r() - 0.5) * R * 1.4, R * (0.45 + r() * 0.4), R * (0.4 + r() * 0.35), '16,46,62', 0.20);
      }
      m(a.x, a.z, a.h * 0.15, a.h * 0.13, '14,30,42', 0.62);
    });
    plano.arbustos.forEach(function (a) { m(a.x - 0.2, a.z - 0.2, a.sx * 1.15, a.sz * 1.0, '14,40,52', 0.55); });
    plano.pedras.forEach(function (a) { m(a.x - 0.05, a.z - 0.06, a.sx * 1.4, a.sz * 1.35, '18,38,42', 0.45); });
    OBELISCOS.forEach(function (o) {
      m(o.x - 1.4, o.z - 1.8, 2.4, 2.8, '16,44,58', 0.45);
      m(o.x, o.z, 2.2, 2.1, '14,32,42', 0.65);
      m(o.x, o.z + 1.7, 1.9, 1.1, '110,228,250', 0.20);
    });
    plano.cristais.forEach(function (a) {
      m(a.x, a.z, a.h * 1.7, a.h * 1.5, '128,236,255', 0.36);
      m(a.x, a.z, a.h * 0.55, a.h * 0.5, '18,64,84', 0.55);
    });
    return textura(T, c, true, false, 4);
  }

  function texPedra(T) {
    var N = 256, c = tela(N, N), g = c.getContext('2d'), r = sorte(64);
    var im = g.createImageData(N, N), d = im.data, i = 0, x, y;
    for (y = 0; y < N; y++) {
      for (x = 0; x < N; x++) {
        var u = x / N, v = y / N;
        var n = ruido(u * 5, v * 5, 21, 5) * 0.5 + ruido(u * 14, v * 14, 22, 14) * 0.3 + ruido(u * 48, v * 48, 23, 48) * 0.2;
        var veio = 1 - Math.abs(ruido(u * 4, v * 7 + 0.0, 24, 28) * 2 - 1);
        veio = Math.pow(veio, 14) * 0.16;
        var k = 0.62 + n * 0.62 + veio;
        d[i++] = prender(138 * k, 0, 255);
        d[i++] = prender(146 * k, 0, 255);
        d[i++] = prender(156 * k, 0, 255);
        d[i++] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    g.lineCap = 'round';
    function risco(pts, cor, lw) {
      for (var a = -N; a <= N; a += N) {
        for (var b = -N; b <= N; b += N) {
          g.strokeStyle = cor;
          g.lineWidth = lw;
          g.beginPath();
          pts.forEach(function (p, k) {
            if (k) g.lineTo(p[0] + a, p[1] + b); else g.moveTo(p[0] + a, p[1] + b);
          });
          g.stroke();
        }
      }
    }
    for (var q = 0; q < 9; q++) {       // rachaduras com fio de luz
      var px = r() * N, py = r() * N, ang = 1.1 + r() * 1.0, pts = [], luz = [];
      for (var j = 0; j < 7; j++) {
        pts.push([px, py]);
        luz.push([px + 1.4, py + 1.0]);
        ang += (r() - 0.5) * 1.1;
        px += Math.cos(ang) * (8 + r() * 12);
        py += Math.sin(ang) * (8 + r() * 12);
      }
      risco(luz, 'rgba(214,226,236,0.30)', 1.2);
      risco(pts, 'rgba(38,46,58,0.72)', 0.9 + r() * 1.1);
    }
    for (q = 0; q < 120; q++) {         // furos de desgaste
      mancha(g, r() * N, r() * N, 1 + r() * 3, 1 + r() * 2.4, r() < 0.7 ? '52,60,72' : '206,216,224', 0.5);
    }
    return textura(T, c, true, true, 2);
  }

  function texCasca(T) {
    var LG = 128, AL = 256, c = tela(LG, AL), g = c.getContext('2d'), r = sorte(12);
    g.fillStyle = '#4a3066';
    g.fillRect(0, 0, LG, AL);
    for (var i = 0; i < 170; i++) {
      var x = r() * LG, y = r() * AL, l = 26 + r() * 80, claro = r() < 0.42;
      g.strokeStyle = claro ? 'rgba(134,100,166,0.42)' : 'rgba(26,14,44,0.55)';
      g.lineWidth = 1 + r() * 3;
      for (var a = -LG; a <= LG; a += LG) {
        for (var b = -AL; b <= 0; b += AL) {
          g.beginPath();
          g.moveTo(x + a, y + b);
          g.bezierCurveTo(x + a + 6, y + b + l * 0.3, x + a - 6, y + b + l * 0.6, x + a + 2, y + b + l);
          g.stroke();
        }
      }
    }
    return textura(T, c, true, true, 0);
  }

  // R e G: fios de luz; B: ondulacao macia. Tudo emenda sem costura.
  function texAgua(T) {
    var N = 256, c = tela(N, N), g = c.getContext('2d');
    var im = g.createImageData(N, N), d = im.data, i = 0;
    function fio(n) { return Math.pow(1 - Math.abs(n * 2 - 1), 4) * 255; }
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var u = x / N, v = y / N;
        d[i++] = fio(ruido(u * 6, v * 6, 11, 6) * 0.68 + ruido(u * 12, v * 12, 12, 12) * 0.32);
        d[i++] = fio(ruido(u * 8, v * 8, 13, 8) * 0.66 + ruido(u * 16, v * 16, 14, 16) * 0.34);
        d[i++] = (ruido(u * 4, v * 4, 15, 4) * 0.7 + ruido(u * 9, v * 9, 16, 9) * 0.3) * 255;
        d[i++] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    return textura(T, c, false, true, 4);
  }

  // Glifos inventados: arcos, losangos e pontos. Nenhum e letra.
  var PI2 = Math.PI * 2;
  var GLIFOS = [
    [['c', 0, -0.40, 0.45, 0, PI2], ['l', 0, 0.05, 0, 0.95], ['l', 0, 0.50, 0.42, 0.80]],
    [['l', 0, -0.90, 0.55, -0.25, 0, 0.40, -0.55, -0.25, 0, -0.90], ['c', 0, -0.25, 0.07, 0, PI2], ['l', -0.50, 0.85, 0.50, 0.85]],
    [['c', 0, 0, 0.80, 0.30, 4.90], ['c', 0, 0, 0.42, 3.30, 8.00], ['c', 0, 0, 0.07, 0, PI2]],
    [['c', 0, -0.25, 0.60, 0, Math.PI], ['l', 0, 0.35, 0, 0.95], ['c', 0, -0.45, 0.10, 0, PI2]],
    [['l', -0.60, -0.70, 0, -0.30, 0.60, -0.70], ['l', -0.60, -0.10, 0, 0.30, 0.60, -0.10], ['l', -0.60, 0.50, 0, 0.90, 0.60, 0.50]],
    [['l', 0, -0.90, 0.70, 0.50, -0.70, 0.50, 0, -0.90], ['c', 0, 0.08, 0.20, 0, PI2], ['c', 0, 0.85, 0.07, 0, PI2]],
    [['l', -0.55, -0.90, 0.55, -0.90, -0.55, 0.90, 0.55, 0.90, -0.55, -0.90]],
    [['c', 0, 0.55, 1.0, -2.50, -0.64], ['c', 0, -0.55, 1.0, 0.64, 2.50], ['c', 0, 0, 0.22, 0, PI2]]
  ];
  function texGlifos(T) {
    var c = tela(512, 256), g = c.getContext('2d'), E = 46;
    GLIFOS.forEach(function (ops, i) {
      g.save();
      g.translate((i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 64);
      g.scale(E, E);
      g.lineCap = 'round';
      g.lineJoin = 'round';
      [[18, 'rgba(16,28,42,0.80)'], [11, '#27c4ec'], [5, '#dcfcff']].forEach(function (p) {
        g.lineWidth = p[0] / E;
        g.strokeStyle = p[1];
        ops.forEach(function (o) {
          g.beginPath();
          if (o[0] === 'c') g.arc(o[1], o[2], o[3], o[4], o[5]);
          else {
            g.moveTo(o[1], o[2]);
            for (var k = 3; k < o.length; k += 2) g.lineTo(o[k], o[k + 1]);
          }
          g.stroke();
        });
      });
      g.restore();
    });
    return textura(T, c, true, false, 2);
  }

  function texBrilho(T) {
    var c = tela(64, 64), g = c.getContext('2d');
    var s = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    s.addColorStop(0, 'rgba(255,255,255,1)');
    s.addColorStop(0.18, 'rgba(255,255,255,0.62)');
    s.addColorStop(0.5, 'rgba(255,255,255,0.16)');
    s.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = s;
    g.fillRect(0, 0, 64, 64);
    return textura(T, c, false, false, 0);
  }
  function texRaio(T) {
    var c = tela(64, 128), g = c.getContext('2d');
    var h = g.createLinearGradient(0, 0, 64, 0);
    h.addColorStop(0, 'rgba(255,255,255,0)');
    h.addColorStop(0.35, 'rgba(255,255,255,0.7)');
    h.addColorStop(0.55, 'rgba(255,255,255,1)');
    h.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = h;
    g.fillRect(0, 0, 64, 128);
    g.globalCompositeOperation = 'destination-in';
    var v = g.createLinearGradient(0, 0, 0, 128);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(0.3, 'rgba(0,0,0,1)');
    v.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = v;
    g.fillRect(0, 0, 64, 128);
    return textura(T, c, false, false, 0);
  }

  // ----------------------------------------------------------
  // GEOMETRIA
  // ----------------------------------------------------------
  var SOL = norm([3.5, 6, 4.5]);

  function bolha(T, M, b, semente, r, centro, pintar) {
    var g = new T.IcosahedronGeometry(1, 1);
    if (g.index) g = g.toNonIndexed();
    var a = g.attributes.position, q = [], i, j;
    for (i = 0; i < a.count; i++) {
      var x = a.getX(i), y = a.getY(i), z = a.getZ(i);
      var k = b[3] * (1 + 0.10 * Math.sin(x * 4.3 + semente) +
        0.08 * Math.sin(y * 5.7 + semente * 1.7) + 0.08 * Math.sin(z * 6.1 + semente * 2.3));
      q.push([b[0] + x * k, b[1] + y * k * 0.92, b[2] + z * k]);
    }
    for (i = 0; i < q.length; i += 3) {
      var nf = normalFace(q[i], q[i + 1], q[i + 2]), jit = 0.90 + r() * 0.20;
      for (j = 0; j < 3; j++) {
        var p = q[i + j], nr = norm(menos(p, centro));
        var n = norm([nf[0] * 0.55 + nr[0] * 0.45, nf[1] * 0.55 + nr[1] * 0.45, nf[2] * 0.55 + nr[2] * 0.45]);
        M.v(p, n, p[0] * 0.6 + p[2] * 0.4, p[1] * 0.6 + p[2] * 0.3, pintar(p, n, jit));
      }
    }
    g.dispose();
  }

  // Copa: massas facetadas + folhas soltas quebrando a silhueta
  function geoCopa(T, blobs, nFolhas, semente, y0, y1) {
    var M = new Malha(), r = sorte(semente);
    var escuro = lin(T, 0x14347c), medio = lin(T, 0x2a70cc), claro = lin(T, 0x86cdf6);
    var centro = [0, y0 + (y1 - y0) * 0.5, 0], raioT = (y1 - y0) * 0.62;
    function pintar(p, n, jit) {
      var d = menos(p, centro);
      var ao = prender(Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) / raioT, 0, 1);
      var luz = n[0] * SOL[0] + n[1] * SOL[1] + n[2] * SOL[2];
      var k = prender((p[1] - y0) / (y1 - y0), 0, 1) * 0.52 + (luz * 0.5 + 0.5) * 0.32 + ao * 0.24 - 0.12;
      k = prender(k, 0, 1);
      return vezes(k < 0.5 ? mist(escuro, medio, k * 2) : mist(medio, claro, (k - 0.5) * 2), jit);
    }
    blobs.forEach(function (b, i) { bolha(T, M, b, semente * 0.37 + i * 2.1, r, centro, pintar); });

    for (var t = 0, ok = 0; t < nFolhas * 6 && ok < nFolhas; t++) {
      var b = blobs[Math.floor(r() * blobs.length)];
      var d = norm([r() * 2 - 1, r() * 1.8 - 0.6, r() * 2 - 1]);
      var p = [b[0] + d[0] * b[3] * 1.04, b[1] + d[1] * b[3] * 0.98, b[2] + d[2] * b[3] * 1.04];
      var dentro = false;
      for (var j = 0; j < blobs.length; j++) {
        var o = blobs[j];
        if (o === b) continue;
        var e = menos(p, o);
        if (e[0] * e[0] + e[1] * e[1] + e[2] * e[2] < o[3] * o[3] * 0.85) { dentro = true; break; }
      }
      if (dentro) continue;
      var eixo = norm([d[0] + (r() - 0.5) * 1.4, d[1] + (r() - 0.5) * 1.4, d[2] + (r() - 0.5) * 1.4]);
      var u = norm(cruz(eixo, [0.31, 0.9, 0.29])), v = cruz(eixo, u);
      var s = b[3] * (0.17 + r() * 0.12), cor = vezes(pintar(p, d, 1), 1.0 + r() * 0.35);
      var P = [
        [p[0] - v[0] * s * 1.5, p[1] - v[1] * s * 1.5, p[2] - v[2] * s * 1.5],
        [p[0] + u[0] * s * 0.65, p[1] + u[1] * s * 0.65, p[2] + u[2] * s * 0.65],
        [p[0] + v[0] * s * 1.5, p[1] + v[1] * s * 1.5, p[2] + v[2] * s * 1.5],
        [p[0] - u[0] * s * 0.65, p[1] - u[1] * s * 0.65, p[2] - u[2] * s * 0.65]
      ];
      [0, 1, 2, 0, 2, 3].forEach(function (k) { M.v(P[k], d, 0, 0, cor); });
      ok++;
    }
    return M.geo(T);
  }

  function tubo(M, pts, raios, lados, c0, c1) {
    var aneis = [], n = pts.length, i, j;
    for (j = 0; j < n; j++) {
      var t = norm(menos(pts[Math.min(j + 1, n - 1)], pts[Math.max(j - 1, 0)]));
      var u = norm(cruz(t, [0.05, 0.02, 1])), v = cruz(t, u), anel = [];
      for (i = 0; i <= lados; i++) {
        var a = i / lados * PI2, ca = Math.cos(a), sa = Math.sin(a);
        var d = [u[0] * ca + v[0] * sa, u[1] * ca + v[1] * sa, u[2] * ca + v[2] * sa];
        var R = raios[j] * (1 + 0.12 * Math.sin((i % lados) * 2.4 + j));
        anel.push({ p: [pts[j][0] + d[0] * R, pts[j][1] + d[1] * R, pts[j][2] + d[2] * R], n: d, u: i / lados * 2, v: j * 0.35 });
      }
      aneis.push(anel);
    }
    for (j = 0; j < n - 1; j++) {
      var ca0 = mist(c0, c1, j / (n - 1)), ca1 = mist(c0, c1, (j + 1) / (n - 1));
      for (i = 0; i < lados; i++) {
        var A = aneis[j][i], B = aneis[j][i + 1], C = aneis[j + 1][i], D = aneis[j + 1][i + 1];
        M.v(A.p, A.n, A.u, A.v, ca0); M.v(B.p, B.n, B.u, B.v, ca0); M.v(C.p, C.n, C.u, C.v, ca1);
        M.v(B.p, B.n, B.u, B.v, ca0); M.v(D.p, D.n, D.u, D.v, ca1); M.v(C.p, C.n, C.u, C.v, ca1);
      }
    }
  }
  function geoTronco(T, blobs, semente, simples) {
    var M = new Malha(), r = sorte(semente);
    var base = [0.55, 0.52, 0.60], meio = [1.05, 1.0, 1.05], topo = [0.55, 0.55, 0.72];
    var a = (r() - 0.5) * 0.05, b = (r() - 0.5) * 0.05;
    if (simples) {
      tubo(M, [[0, -0.03, 0], [a, 0.18, b], [0, 0.58, 0]], [0.046, 0.029, 0.018], 5, base, topo);
      return M.geo(T);
    }
    tubo(M, [[0, -0.04, 0], [0, 0.03, 0], [a * 0.6, 0.12, b * 0.6], [a, 0.27, b], [-a * 0.5, 0.42, 0], [0, 0.62, 0]],
      [0.066, 0.046, 0.035, 0.030, 0.025, 0.015], 7, base, meio);
    var i, ang = r() * 6.283;
    for (i = 0; i < 4; i++) {           // raizes assentando no chao
      var g = ang + i * 1.571 + (r() - 0.5) * 0.6, l = 0.085 + r() * 0.045;
      tubo(M, [[0, 0.055, 0], [Math.cos(g) * l * 0.6, 0.018, Math.sin(g) * l * 0.6], [Math.cos(g) * l, -0.016, Math.sin(g) * l]],
        [0.022, 0.015, 0.005], 5, meio, base);
    }
    for (i = 1; i < 5; i++) {           // galhos entrando nas copas
      var c = blobs[i], y = 0.30 + i * 0.035;
      tubo(M, [[a * 0.6, y, b * 0.6], [c[0] * 0.55, y + (c[1] - y) * 0.45, c[2] * 0.55], [c[0], c[1], c[2]]],
        [0.015, 0.011, 0.006], 5, meio, topo);
    }
    return M.geo(T);
  }

  // Obelisco: perfil unico com plinto, corpo gasto, friso e ponta
  function obelisco(T, M, R, H, o) {
    var r = sorte(o.s), w0 = o.h * 0.105, y0 = altura(o.x, o.z) - 0.10;
    var cs = Math.cos(o.ry), sn = Math.sin(o.ry), i, j;
    var musgo = [0.50, 0.66, 0.46], pedra = [1, 1, 1];
    function xf(x, y, z) {
      x += y * o.ix; z += y * o.iz;
      return [o.x + x * cs + z * sn, y0 + y, o.z - x * sn + z * cs];
    }
    function larg(f) { return 1 - 0.42 * f / 0.86; }
    var perfil = [[-0.05, 1.46], [0.028, 1.42], [0.034, 1.24], [0.070, 1.20], [0.078, larg(0.078)]];
    [0.18, 0.30, 0.42, 0.54, 0.66, 0.78].forEach(function (f) { perfil.push([f, larg(f)]); });
    perfil.push([0.786, larg(0.786) + 0.05], [0.822, larg(0.822) + 0.05], [0.828, larg(0.828)], [0.866, 0.575], [1.0, 0.012]);

    var ultimo = perfil.length - 1;
    var aneis = perfil.map(function (n, k) {
      var w = w0 * n[1], a = w * 0.84, y = n[0] * o.h;
      return [[w, a], [w, -a], [a, -w], [-a, -w], [-w, -a], [-w, a], [-a, w], [a, w]].map(function (q) {
        var g = k === ultimo ? 1 : 1 - r() * 0.035;
        if (k > 0 && k < ultimo && r() < 0.11) g -= 0.07;       // lasca
        return xf(q[0] * g, y + (k > 4 && k < ultimo ? (r() - 0.5) * 0.05 : 0), q[1] * g);
      });
    });
    var PER = [0, 1.68, 1.9, 3.58, 3.8, 5.48, 5.7, 7.38, 7.6], desl = r();
    function cor(f, k) { return vezes(mist(musgo, pedra, suave(0.0, 0.20, f)), (0.78 + 0.30 * f) * k); }
    for (j = 0; j < ultimo; j++) {
      var f0 = perfil[j][0], f1 = perfil[j + 1][0];
      var v0 = f0 * o.h * 0.27 + desl, v1 = f1 * o.h * 0.27 + desl;
      for (i = 0; i < 8; i++) {
        var A = aneis[j][i], B = aneis[j][(i + 1) % 8], C = aneis[j + 1][i], D = aneis[j + 1][(i + 1) % 8];
        var u0 = PER[i] * w0 * 0.27 + desl, u1 = PER[i + 1] * w0 * 0.27 + desl;
        var k = (i % 2 ? 1.10 : 0.98) * (0.94 + r() * 0.12), c0 = cor(f0, k), c1 = cor(f1, k);
        var n = normalFace(A, B, C);
        M.v(A, n, u0, v0, c0); M.v(B, n, u1, v0, c0); M.v(C, n, u0, v1, c1);
        n = normalFace(B, D, C);
        M.v(B, n, u1, v0, c0); M.v(D, n, u1, v1, c1); M.v(C, n, u0, v1, c1);
      }
    }

    function placa(alvo, face, yc, s, off, uv, fase, tom) {
      function canto(a, b) {          // a: lado na tela, b: altura
        var y = yc + b * s * 0.5, w = w0 * larg(y / o.h) + off, l = a * s * 0.5;
        if (face === 0) return xf(l, y, w);
        if (face === 1) return xf(w, y, -l);
        return xf(-w, y, l);
      }
      var P = [canto(-1, -1), canto(1, -1), canto(1, 1), canto(-1, 1)];
      var U = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]];
      var n = normalFace(P[0], P[1], P[2]);
      [0, 1, 2, 0, 2, 3].forEach(function (q) {
        alvo.v(P[q], n, U[q][0], U[q][1], tom);
        alvo.f.push(fase);
      });
    }
    var anterior = -1;
    for (j = 0; j < 5; j++) {
      var f = 0.19 + j * 0.128, s = w0 * larg(f) * 1.22;
      for (i = 0; i < 3; i++) {
        var g = Math.floor(r() * 8);
        if (g === anterior) g = (g + 3) % 8;
        anterior = g;
        var cx = g % 4, cy = Math.floor(g / 4);
        placa(R, i, f * o.h, s, 0.035, [cx / 4, 1 - (cy + 1) / 2, (cx + 1) / 4, 1 - cy / 2], o.fase - f * 5, [1, 1, 1]);
      }
      placa(H, 0, f * o.h, s * 2.3, 0.16, [0, 0, 1, 1], o.fase - f * 5, [1, 1, 1]);
    }
  }

  function geoCristais(T, semente, qtd) {
    var M = new Malha(), r = sorte(semente);
    var cA = lin(T, 0x1b92bd), cB = lin(T, 0x5cdcf2), cC = lin(T, 0xf0feff);
    for (var q = 0; q < qtd; q++) {
      var a = q * 2.399 + r(), d = q ? 0.13 + r() * 0.17 : 0;
      var bx = Math.cos(a) * d, bz = Math.sin(a) * d;
      var h = q ? 0.34 + r() * 0.42 : 1, R = q ? 0.055 + r() * 0.05 : 0.125;
      var ix = q ? Math.cos(a) * (0.25 + r() * 0.35) : 0.06, iz = q ? Math.sin(a) * (0.25 + r() * 0.35) : 0.03;
      var baixo = [], alto = [], corte = 0.66 + r() * 0.12;
      for (var i = 0; i < 6; i++) {
        var t = i / 6 * PI2, c = Math.cos(t), s = -Math.sin(t), y = h * (corte + (r() - 0.5) * 0.08);
        baixo.push([bx + c * R * 0.82, -0.06, bz + s * R * 0.82]);
        alto.push([bx + ix * y + c * R, y, bz + iz * y + s * R]);
      }
      var ponta = [bx + ix * h + R * 0.2, h, bz + iz * h];
      for (i = 0; i < 6; i++) {
        var A = baixo[i], B = baixo[(i + 1) % 6], C = alto[i], D = alto[(i + 1) % 6];
        var k = 0.78 + r() * 0.42, a0 = vezes(cA, k), a1 = vezes(cB, k), a2 = vezes(cC, 0.85 + r() * 0.15);
        var n = normalFace(A, B, C);
        M.v(A, n, 0, 0, a0); M.v(B, n, 1, 0, a0); M.v(C, n, 0, 1, a1);
        M.v(B, n, 1, 0, a0); M.v(D, n, 1, 1, a1); M.v(C, n, 0, 1, a1);
        n = normalFace(C, D, ponta);
        M.v(C, n, 0, 0, a1); M.v(D, n, 1, 0, a1); M.v(ponta, n, 0.5, 1, a2);
      }
    }
    return M.geo(T);
  }

  function geoGrama(T) {
    var M = new Malha(), r = sorte(5);
    var c0 = lin(T, 0x1d5434), c1 = lin(T, 0x33783c), c2 = lin(T, 0x78b656);
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * PI2 + r() * 0.5, h = 0.68 + r() * 0.32, inc = 0.22 + r() * 0.42;
      var dx = Math.cos(a), dz = Math.sin(a), lx = -dz * 0.055, lz = dx * 0.055, b = 0.05 + r() * 0.08;
      var n = norm([dx * 0.35, 1, dz * 0.35]);
      var A = [dx * b - lx, 0, dz * b - lz], B = [dx * b + lx, 0, dz * b + lz];
      var m = b + inc * 0.38;
      var C = [dx * m - lx * 0.75, h * 0.58, dz * m - lz * 0.75], D = [dx * m + lx * 0.75, h * 0.58, dz * m + lz * 0.75];
      var P = [dx * (b + inc), h, dz * (b + inc)];
      M.v(A, n, 0, 0, c0); M.v(B, n, 0, 0, c0); M.v(C, n, 0, 0, c1);
      M.v(B, n, 0, 0, c0); M.v(D, n, 0, 0, c1); M.v(C, n, 0, 0, c1);
      M.v(C, n, 0, 0, c1); M.v(D, n, 0, 0, c1); M.v(P, n, 0, 0, c2);
    }
    return M.geo(T);
  }
  function geoFlor(T) {
    var M = new Malha(), n = [0, 1, 0];
    var talo = lin(T, 0x2f7440), petala = lin(T, 0xdff3ff), base = lin(T, 0x7cbcf0), miolo = lin(T, 0xffe9a0);
    M.v([-0.035, 0, 0], n, 0, 0, talo); M.v([0.035, 0, 0], n, 0, 0, talo); M.v([0, 1, 0], n, 0, 0, talo);
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * PI2, e = 0.42;
      var p0 = [Math.cos(a - e) * 0.24, 1.03, Math.sin(a - e) * 0.24];
      var p1 = [Math.cos(a + e) * 0.24, 1.03, Math.sin(a + e) * 0.24];
      var p2 = [Math.cos(a) * 0.42, 1.10, Math.sin(a) * 0.42];
      M.v([0, 1, 0], n, 0, 0, miolo); M.v(p1, n, 0, 0, base); M.v(p0, n, 0, 0, base);
      M.v(p0, n, 0, 0, base); M.v(p1, n, 0, 0, base); M.v(p2, n, 0, 0, petala);
    }
    return M.geo(T);
  }

  // Malha do terreno acompanha as curvas do rio, sem serrilhar a margem
  function geoTerreno(T) {
    var ESQ = 42, MEIO = 16, DIR = 16, LIN = 90, cols = ESQ + MEIO + DIR;
    var p = [], u = [], idx = [], i, j;
    for (j = 0; j <= LIN; j++) {
      var z = 32 - 82 * j / LIN, e = rioCentro(z) - rioMeia(z) - 0.3, d = rioCentro(z) + rioMeia(z) + 0.3;
      for (i = 0; i <= cols; i++) {
        var x;
        if (i <= ESQ) x = -48 + (e + 48) * i / ESQ;
        else if (i <= ESQ + MEIO) x = e + (d - e) * (i - ESQ) / MEIO;
        else x = d + (48 - d) * (i - ESQ - MEIO) / DIR;
        p.push(x, altura(x, z), z);
        u.push((x + 36) / 72, 1 - (z + 50) / 72);
      }
    }
    for (j = 0; j < LIN; j++) {
      for (i = 0; i < cols; i++) {
        var a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, f = c + 1;
        idx.push(a, b, c, b, f, c);
      }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  function geoRio(T) {
    var COL = 6, LIN = 84, p = [], q = [], idx = [], i, j;
    for (j = 0; j <= LIN; j++) {
      var z = 32 - 82 * j / LIN, c = rioCentro(z), m = rioMeia(z) - 0.35;
      for (i = 0; i <= COL; i++) {
        var s = i / COL * 2 - 1;
        p.push(c + s * m, RIO_Y, z);
        q.push(s, z);
      }
    }
    for (j = 0; j < LIN; j++) {
      for (i = 0; i < COL; i++) {
        var a = j * (COL + 1) + i, b = a + 1, d = a + COL + 1;
        idx.push(a, b, d, b, d + 1, d);
      }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('aRio', new T.Float32BufferAttribute(q, 2));
    g.setIndex(idx);
    return g;
  }

  // ----------------------------------------------------------
  // MONTAGEM DO CENARIO
  // ----------------------------------------------------------
  function createRunesOfWarStage(T) {
    var root = new T.Group();
    root.name = 'runes-of-war';
    root.userData.stage = RUNES_OF_WAR_STAGE;

    var camada = {};
    ['ceu_dia', 'Horizonte', 'Terreno', 'Rio_Agua', 'Arvores_Tronco', 'Arvores_Copa', 'Arbustos', 'Cristais',
      'Obeliscos', 'Runas', 'Grama', 'Pedras', 'fx_raios', 'fx_folhas', 'fx_faiscas'
    ].forEach(function (nome) {
      var g = new T.Group();
      g.name = nome;
      root.add(g);
      camada[nome] = g;
    });

    var plano = planejar();
    var uT = { value: 0 };
    // A partir do r155 a luz do Three ficou ~3x mais fraca; isto
    // mantem as cores pintadas parecidas nas duas geracoes.
    var ganho = ((parseInt(T.REVISION, 10) || 160) >= 155 ? 1.2 : 0.5) * AJUSTES.claridade;
    var brilho = texBrilho(T);
    var i, k;

    function iluminado(op) {
      var m = new T.MeshLambertMaterial(op);
      m.color.setScalar(ganho);
      return m;
    }
    function por(nome, obj, rotulo, ordem) {
      obj.name = rotulo;
      if (ordem !== undefined) obj.renderOrder = ordem;
      camada[nome].add(obj);
      return obj;
    }
    var boneco = new T.Object3D(), corTmp = new T.Color();
    function instanciar(geo, mat, lista, comCor) {
      var m = new T.InstancedMesh(geo, mat, lista.length);
      lista.forEach(function (a, n) {
        boneco.position.set(a.x, a.y, a.z);
        boneco.rotation.set(a.rx, a.ry, a.rz);
        boneco.scale.set(a.sx, a.sy, a.sz);
        boneco.updateMatrix();
        m.setMatrixAt(n, boneco.matrix);
        if (comCor) {
          corTmp.r = a.cor[0]; corTmp.g = a.cor[1]; corTmp.b = a.cor[2];
          m.setColorAt(n, corTmp);
        }
      });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.frustumCulled = false;
      return m;
    }

    // ---- CEU -------------------------------------------------
    var gCeu = new T.SphereGeometry(72, 40, 20, 0, PI2, 0, Math.PI * 0.58);
    var uvc = gCeu.attributes.uv;
    for (i = 0; i < uvc.count; i++) {
      var elev = 90 - (1 - uvc.getY(i)) * 104.4;
      uvc.setXY(i, 2 - 2 * uvc.getX(i), prender((elev + 8) / 58, 0, 1));
    }
    por('ceu_dia', new T.Mesh(gCeu, new T.MeshBasicMaterial({
      map: texDomo(T), side: T.BackSide, fog: false, depthWrite: false, toneMapped: false
    })), 'domo_ceu', -100);

    // ---- HORIZONTE DE FLORESTA --------------------------------
    var MH = new Malha(), SEG = 48;
    function arco(n, y) {
      var a = -1.95 + 3.9 * n / SEG;
      return [Math.sin(a) * 52, y, -Math.cos(a) * 52];
    }
    for (i = 0; i < SEG; i++) {
      var h0 = arco(i, -1.5), h1 = arco(i + 1, -1.5), h2 = arco(i + 1, 10), h3 = arco(i, 10);
      var ua = i / SEG * 2, ub = (i + 1) / SEG * 2, um = [1, 1, 1], nz = [0, 0, 1];
      MH.v(h0, nz, ua, 0, um); MH.v(h1, nz, ub, 0, um); MH.v(h2, nz, ub, 1, um);
      MH.v(h0, nz, ua, 0, um); MH.v(h2, nz, ub, 1, um); MH.v(h3, nz, ua, 1, um);
    }
    por('Horizonte', new T.Mesh(MH.geo(T), new T.MeshBasicMaterial({
      map: texHorizonte(T), transparent: true, depthWrite: false, side: T.DoubleSide
    })), 'floresta_distante', -60);

    // ---- CHAO ------------------------------------------------
    var mChao = remendar(iluminado({ map: texChao(T, plano) }), 'chao', {
      uniforms: { uDet: { value: texDetalhe(T) } },
      vPars: 'varying vec2 vXZ;',
      v: [['begin_vertex', 'vXZ = position.xz;']],
      fPars: 'varying vec2 vXZ;\nuniform sampler2D uDet;',
      f: [['map_fragment', [
        'vec3 det1 = texture2D(uDet, vXZ * 0.31).rgb;',
        'vec3 det2 = texture2D(uDet, vec2(-vXZ.y, vXZ.x) * 0.117 + 0.37).rgb;',
        'diffuseColor.rgb *= mix(det1, det2, 0.42) * 2.0;'
      ].join('\n')]]
    });
    var chao = por('Terreno', new T.Mesh(geoTerreno(T), mChao), 'chao_clareira');
    chao.receiveShadow = true;

    // ---- RIO -------------------------------------------------
    var mRio = remendar(new T.MeshBasicMaterial({ transparent: true, depthWrite: false }), 'rio', {
      uniforms: {
        uT: uT,
        uAgua: { value: texAgua(T) },
        uRaso: { value: corLin(T, 0x86dbe0) },
        uFundo: { value: corLin(T, 0x2f90c8) },
        uCeu: { value: corLin(T, 0xa2dcf6) },
        uCopa: { value: corLin(T, 0x3f88cf) },
        uLuz: { value: corLin(T, 0xf4fdff) },
        uForca: { value: AJUSTES.agua }
      },
      vPars: 'attribute vec2 aRio;\nvarying vec2 vRio;\nvarying vec3 vVista;',
      v: [['begin_vertex', 'vRio = aRio;\nvVista = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition;']],
      fPars: [
        'varying vec2 vRio;', 'varying vec3 vVista;',
        'uniform float uT;', 'uniform float uForca;', 'uniform sampler2D uAgua;',
        'uniform vec3 uRaso;', 'uniform vec3 uFundo;', 'uniform vec3 uCeu;', 'uniform vec3 uCopa;', 'uniform vec3 uLuz;'
      ].join('\n'),
      f: [['color_fragment', [
        'float lado = abs(vRio.x);',
        'float fres = pow(1.0 - clamp(-normalize(vVista).y, 0.0, 1.0), 3.0);',
        // 0.15 * 20 = 3 e 0.25 * 20 = 5 voltas inteiras: loop perfeito
        'vec3 n1 = texture2D(uAgua, vec2(vRio.x * 0.50 + vRio.y * 0.03, vRio.y * 0.16 - uT * 0.15)).rgb;',
        'vec2 pb = vec2(vRio.x * 0.85 + 0.31, vRio.y * 0.29 - uT * 0.25) + vec2((n1.b - 0.5) * 0.10);',
        'vec3 n2 = texture2D(uAgua, pb).rgb;',
        'float onda = n1.b * 0.5 + n2.b * 0.5;',
        'float copas = texture2D(uAgua, vec2(vRio.x * 0.16 + 0.1, vRio.y * 0.035) + vec2((onda - 0.5) * 0.09)).b;',
        'vec3 refl = mix(uCopa, uCeu, smoothstep(0.40, 0.62, copas));',
        'vec3 agua = mix(uFundo, uRaso, smoothstep(0.35, 1.0, lado));',
        'agua = mix(agua, refl, 0.26 + 0.48 * fres);',
        'agua *= 0.82 + onda * 0.36;',
        'float fios = n1.r * 0.5 + n2.g * 0.5;',
        'agua = mix(agua, uLuz, smoothstep(0.55, 0.95, fios) * 0.32);',
        'agua += uLuz * smoothstep(0.55, 0.95, n1.r * n2.g) * 0.55 * uForca;',
        'float espuma = smoothstep(0.80, 1.04, lado + (n2.r - 0.4) * 0.22);',
        'agua = mix(agua, uLuz, espuma * 0.42);',
        'diffuseColor = vec4(agua, mix(0.94, 0.55, smoothstep(0.78, 1.0, lado)));'
      ].join('\n')]]
    });
    por('Rio_Agua', new T.Mesh(geoRio(T), mRio), 'rio', -50);

    // ---- ARVORES ---------------------------------------------
    var FASE = [
      'float vtF = 0.0;',
      '#ifdef USE_INSTANCING',
      'vtF = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21;',
      '#endif'
    ].join('\n');
    // Normal unica nos dois lados: folha fina nao escurece no verso
    var NORMAL = [['normal_fragment_begin', 'normal = normalize(vNormal);']];

    var mCopa = remendar(iluminado({ vertexColors: true, side: T.DoubleSide }), 'copa', {
      uniforms: { uT: uT },
      vPars: 'uniform float uT;',
      v: [['begin_vertex', FASE + '\n' + [
        'float vtH = max(0.0, position.y - 0.25);',
        'transformed.x += (sin(uT * ' + WS + ' * 3.0 + vtF) * 0.024 + sin(uT * ' + WS + ' * 7.0 + vtF * 1.7 + position.z * 9.0) * 0.008) * vtH;',
        'transformed.z += sin(uT * ' + WS + ' * 4.0 + vtF * 1.3 + position.x * 7.0) * 0.012 * vtH;'
      ].join('\n')]],
      f: NORMAL
    });
    var mTronco = iluminado({ map: texCasca(T), vertexColors: true });

    var FORMAS = [
      [[0, 0.72, 0, 0.24], [-0.20, 0.62, 0.05, 0.17], [0.20, 0.64, -0.03, 0.18], [0.04, 0.60, 0.19, 0.16],
        [-0.05, 0.62, -0.18, 0.16], [0.10, 0.84, 0.05, 0.15], [-0.12, 0.80, -0.04, 0.15]],
      [[0, 0.70, 0, 0.22], [-0.25, 0.66, 0.04, 0.16], [0.26, 0.60, 0.02, 0.17], [0.08, 0.80, -0.10, 0.17],
        [-0.10, 0.83, 0.04, 0.16], [0.10, 0.60, 0.18, 0.14], [-0.14, 0.56, -0.14, 0.14]],
      [[0, 0.60, 0, 0.20], [0.17, 0.60, -0.04, 0.15], [-0.17, 0.56, 0.06, 0.14], [0.05, 0.50, 0.15, 0.13],
        [-0.10, 0.70, -0.12, 0.15], [0.02, 0.78, 0.02, 0.19], [-0.02, 0.91, 0, 0.10]]
    ];
    FORMAS.forEach(function (f, v) {
      var lista = plano.perto.filter(function (a, n) { return n % 3 === v; });
      por('Arvores_Tronco', instanciar(geoTronco(T, f, 40 + v, false), mTronco, lista, false), 'troncos_' + v);
      por('Arvores_Copa', instanciar(geoCopa(T, f, 90, 71 + v * 13, 0.40, 0.99), mCopa, lista, true), 'copas_' + v);
    });
    var longe = [[0, 0.72, 0, 0.25], [-0.18, 0.62, 0.06, 0.19], [0.19, 0.64, 0.02, 0.19], [0.02, 0.86, 0, 0.13]];
    por('Arvores_Tronco', instanciar(geoTronco(T, longe, 55, true), mTronco, plano.fundo, false), 'troncos_fundo');
    por('Arvores_Copa', instanciar(geoCopa(T, longe, 40, 131, 0.40, 0.99), mCopa, plano.fundo, true), 'copas_fundo');

    var moita = [[0, 0.42, 0, 0.42], [-0.42, 0.30, 0.08, 0.32], [0.40, 0.32, -0.05, 0.34], [0.05, 0.28, 0.32, 0.28]];
    por('Arbustos', instanciar(geoCopa(T, moita, 46, 177, 0.0, 0.86), mCopa, plano.arbustos, true), 'arbustos_azuis');

    // ---- GRAMA E FLORES --------------------------------------
    var mGrama = remendar(iluminado({ vertexColors: true, side: T.DoubleSide }), 'grama', {
      uniforms: { uT: uT },
      vPars: 'uniform float uT;',
      v: [['begin_vertex', FASE + '\n' + [
        'float vtG = position.y * position.y;',
        'transformed.x += (sin(uT * ' + WS + ' * 4.0 + vtF * 2.0) * 0.11 + sin(uT * ' + WS + ' * 9.0 + vtF * 5.0) * 0.035) * vtG;',
        'transformed.z += sin(uT * ' + WS + ' * 5.0 + vtF * 3.0) * 0.06 * vtG;'
      ].join('\n')]],
      f: NORMAL
    });
    por('Grama', instanciar(geoGrama(T), mGrama, plano.grama, true), 'tufos');
    por('Grama', instanciar(geoFlor(T), mGrama, plano.flores, true), 'flores');

    // ---- PEDRA: OBELISCOS E MARGENS --------------------------
    var mPedra = iluminado({ map: texPedra(T), vertexColors: true });
    var MO = new Malha(), MR = new Malha(), MB = new Malha();
    OBELISCOS.forEach(function (o) { obelisco(T, MO, MR, MB, o); });
    por('Obeliscos', new T.Mesh(MO.geo(T), mPedra), 'obeliscos');

    var MP = new Malha(), rp = sorte(88);
    bolha(T, MP, [0, 0.35, 0, 0.8], 3.3, rp, [0, 0.35, 0], function (p, n, jit) {
      return vezes(mist([0.55, 0.68, 0.52], [1.05, 1.05, 1.05], prender(p[1] * 0.9 + 0.3, 0, 1)), jit);
    });
    por('Pedras', instanciar(MP.geo(T), mPedra, plano.pedras, true), 'pedras');

    // ---- RUNAS -----------------------------------------------
    function pulsar(mat, chave, min) {
      return remendar(mat, chave, {
        uniforms: { uT: uT },
        vPars: 'attribute float aFase;\nvarying float vPulso;\nuniform float uT;',
        v: [['begin_vertex', 'vPulso = ' + (1 - (1 - min) / 2).toFixed(3) + ' + ' + ((1 - min) / 2).toFixed(3) +
          ' * sin(uT * ' + WS + ' * 4.0 + aFase);']],
        fPars: 'varying float vPulso;',
        f: [['color_fragment', 'diffuseColor.rgb *= vPulso;']]
      });
    }
    var mGlifo = pulsar(new T.MeshBasicMaterial({ map: texGlifos(T), transparent: true, depthWrite: false }), 'glifo', 0.62);
    mGlifo.color.setScalar(1.15 * AJUSTES.runas);
    por('Runas', new T.Mesh(MR.geo(T), mGlifo), 'glifos', -40);
    var mHalo = pulsar(new T.MeshBasicMaterial({
      map: brilho, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0.34
    }), 'halo', 0.40);
    mHalo.color.copy(corLin(T, 0x4fdcff, AJUSTES.runas));
    por('Runas', new T.Mesh(MB.geo(T), mHalo), 'halo_runas', -35);

    // ---- CRISTAIS --------------------------------------------
    var mCristal = new T.MeshPhongMaterial({ vertexColors: true, shininess: 70 });
    mCristal.color.setScalar(ganho * 0.92);
    mCristal.specular.copy(corLin(T, 0x9fdcf0, 0.7));
    mCristal.emissive.copy(corLin(T, 0x58d8f4));
    mCristal.emissiveIntensity = 0.4;
    remendar(mCristal, 'cristal', {
      uniforms: {},
      f: [['emissivemap_fragment', 'totalEmissiveRadiance *= vColor.rgb;']]
    });
    [0, 1].forEach(function (v) {
      var lista = plano.cristais.filter(function (a, n) { return n % 2 === v; });
      por('Cristais', instanciar(geoCristais(T, 19 + v * 8, v ? 5 : 7), mCristal, lista, true), 'cristais_' + v);
    });

    // ---- PONTOS DE LUZ (1 draw cada, animados na GPU) --------
    function pontos(lista, tam, opac) {
      var p = [], c = [], s = [], t = [];
      lista.forEach(function (a) {
        p.push(a.p[0], a.p[1], a.p[2]);
        c.push(a.c[0], a.c[1], a.c[2]);
        s.push(a.s[0], a.s[1], a.s[2], a.s[3]);
        t.push(a.t[0], a.t[1]);
      });
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.setAttribute('aSem', new T.Float32BufferAttribute(s, 4));
      g.setAttribute('aTam', new T.Float32BufferAttribute(t, 2));
      var m = remendar(new T.PointsMaterial({
        map: brilho, size: tam, sizeAttenuation: true, vertexColors: true, transparent: true,
        opacity: opac, depthWrite: false, blending: T.AdditiveBlending, fog: false
      }), 'pontos', {
        ponto: true,
        uniforms: { uT: uT },
        vPars: 'attribute vec4 aSem;\nattribute vec2 aTam;\nvarying float vPisca;\nuniform float uT;',
        v: [['begin_vertex', [
          'float tw = uT * ' + WS + ';',
          'transformed += vec3(sin(tw * aSem.x + aSem.w) * 0.8, sin(tw * aSem.y + aSem.w * 1.7) * 0.4, cos(tw * aSem.z + aSem.w * 2.3) * 0.5) * aTam.y;',
          'vPisca = 0.64 + 0.36 * sin(tw * 5.0 + aSem.w * 3.0);'
        ].join('\n')]],
        fPars: 'varying float vPisca;',
        f: [['color_fragment', 'diffuseColor.a *= vPisca;']]
      });
      var o = new T.Points(g, m);
      o.frustumCulled = false;
      return o;
    }
    var rf = sorte(303), ciano = lin(T, 0x7fe9ff), polen = lin(T, 0xfff0b8), branco = lin(T, 0xe8fbff);
    var haloCristais = por('Cristais', pontos(plano.cristais.map(function (a) {
      return { p: [a.x, a.y + a.h * 0.45, a.z], c: ciano, s: [1, 1, 1, rf() * 6.283], t: [a.h, 0] };
    }), 2.0, 0.30 * AJUSTES.cristais), 'halo_cristais', -30);

    var faiscas = [];
    for (i = 0; i < 84; i++) {
      var tipo = rf();
      faiscas.push({
        p: [-13 + rf() * 27, 0.3 + Math.pow(rf(), 1.3) * 3.9, -2.8 - rf() * 14],
        c: tipo < 0.45 ? ciano : (tipo < 0.85 ? polen : branco),
        s: [1 + Math.floor(rf() * 2), 1 + Math.floor(rf() * 3), 1 + Math.floor(rf() * 2), rf() * 6.283],
        t: [0.55 + rf() * 0.9, 1]
      });
    }
    por('fx_faiscas', pontos(faiscas, 0.11, 0.80 * AJUSTES.particulas), 'faiscas_polen', -20);

    // ---- RAIOS DE SOL entre as arvores, atras da luta --------
    var MS = new Malha();
    [[-6.6, -9.4, 1.5], [-2.6, -12.0, 1.1], [4.9, -13.2, 1.7]].forEach(function (a) {
      var x = a[0], z = a[1], l = a[2], um1 = [1, 1, 1], n1 = [0, 0, 1];
      var A = [x - l, 0.05, z], B = [x + l, 0.05, z], C = [x + l + 4.6, 8.4, z], D = [x - l + 4.6, 8.4, z];
      MS.v(A, n1, 0, 0, um1); MS.v(B, n1, 1, 0, um1); MS.v(C, n1, 1, 1, um1);
      MS.v(A, n1, 0, 0, um1); MS.v(C, n1, 1, 1, um1); MS.v(D, n1, 0, 1, um1);
    });
    var mRaio = new T.MeshBasicMaterial({
      map: texRaio(T), transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      fog: false, side: T.DoubleSide, opacity: 0.10
    });
    mRaio.color.copy(corLin(T, 0xfff0cc));
    por('fx_raios', new T.Mesh(MS.geo(T), mRaio), 'raios_de_sol', -25);

    // ---- FOLHINHAS AZUIS caindo fora do corredor -------------
    var fp = [], fc = [], fs = [], rl = sorte(717);
    for (i = 0; i < 22; i++) {
      var zona = rl(), cx, cz;
      if (zona < 0.45) { cx = -15 + rl() * 7; cz = -10 + rl() * 10; }
      else if (zona < 0.68) { cx = 14 + rl() * 4; cz = -12 + rl() * 12; }
      else { cx = -8 + rl() * 14; cz = -16 + rl() * 8; }
      var cAlt = 3.0 + rl() * 1.6, tam = 0.05 + rl() * 0.035;
      var s0 = rl(), s1 = 2 + rl() * 2.5, s2 = 1 + Math.floor(rl() * 2);
      var Q = [[0, -tam * 1.5, 0], [tam * 0.7, 0, 0], [0, tam * 1.5, 0], [-tam * 0.7, 0, 0]];
      [0, 1, 2, 0, 2, 3].forEach(function (n) {
        fp.push(Q[n][0], Q[n][1], Q[n][2]);
        fc.push(cx, cAlt, cz);
        fs.push(s0, s1, s2);
      });
    }
    var gFolha = new T.BufferGeometry();
    gFolha.setAttribute('position', new T.Float32BufferAttribute(fp, 3));
    gFolha.setAttribute('aCentro', new T.Float32BufferAttribute(fc, 3));
    gFolha.setAttribute('aSem', new T.Float32BufferAttribute(fs, 3));
    var mFolha = remendar(new T.MeshBasicMaterial({ side: T.DoubleSide }), 'folha', {
      uniforms: { uT: uT },
      vPars: 'attribute vec3 aCentro;\nattribute vec3 aSem;\nuniform float uT;',
      v: [['begin_vertex', [
        'float fq = fract(uT * 0.05 * aSem.z + aSem.x);',
        'float fa = 6.28318 * (fq * aSem.y + aSem.x);',
        'float fe = smoothstep(0.0, 0.10, fq) * (1.0 - smoothstep(0.92, 1.0, fq));',
        'float c1 = cos(fa); float s1 = sin(fa);',
        'vec3 fv = transformed * fe;',
        'fv = vec3(c1 * fv.x - s1 * fv.y, s1 * fv.x + c1 * fv.y, fv.z);',
        'fv = vec3(fv.x, c1 * fv.y - s1 * fv.z, s1 * fv.y + c1 * fv.z);',
        'transformed = fv + aCentro + vec3(sin(fq * 11.0 + aSem.x * 6.0) * 0.45 - fq * 0.9, -fq * (aCentro.y - 0.05), cos(fq * 9.0 + aSem.y) * 0.3);'
      ].join('\n')]]
    });
    mFolha.color.copy(corLin(T, 0x5aaae8));
    var folhas = por('fx_folhas', new T.Mesh(gFolha, mFolha), 'folhas_caindo');
    folhas.frustumCulled = false;

    // ---- MARCADORES DE GAMEPLAY ------------------------------
    var marcadores = {
      spawn_P1: [-1.35, 0, 0],
      spawn_P2: [1.35, 0, 0],
      limite_esquerdo: [-6.0, 0, 0],
      limite_direito: [5.8, 0, 0],
      inicio_rio: [7.1, 0, 0],
      camera_luta_2_5D: [0, 1.45, 5.4]
    };
    for (k in marcadores) {
      if (Object.prototype.hasOwnProperty.call(marcadores, k)) {
        var marca = new T.Object3D();
        marca.name = k;
        marca.position.set(marcadores[k][0], marcadores[k][1], marcadores[k][2]);
        root.add(marca);
      }
    }

    // ---- ANIMACAO: so troca 1 uniform e 3 numeros por frame --
    root.userData.update = function (tSegundos) {
      var t = Number(tSegundos) || 0;
      t = ((t % LOOP) + LOOP) % LOOP;
      uT.value = t;
      var respiro = Math.sin(t * W * 3);
      mCristal.emissiveIntensity = (0.40 + 0.10 * respiro) * AJUSTES.cristais;
      haloCristais.material.opacity = (0.28 + 0.06 * respiro) * AJUSTES.cristais;
      mRaio.opacity = (0.10 + 0.025 * Math.sin(t * W * 2 + 1)) * AJUSTES.particulas;
    };
    root.userData.update(0);

    return root;
  }

  // ----------------------------------------------------------
  // EXPORTACOES
  // ----------------------------------------------------------
  global.RUNES_OF_WAR_STAGE = RUNES_OF_WAR_STAGE;
  global.RUNAS_STAGE = RUNES_OF_WAR_STAGE; // alias do nome interno atual do jogo
  global.createRunesOfWarStage = createRunesOfWarStage;
  global.runesOfWarSkyTexture = runesOfWarSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      RUNES_OF_WAR_STAGE: RUNES_OF_WAR_STAGE,
      RUNAS_STAGE: RUNES_OF_WAR_STAGE,
      createRunesOfWarStage: createRunesOfWarStage,
      runesOfWarSkyTexture: runesOfWarSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);