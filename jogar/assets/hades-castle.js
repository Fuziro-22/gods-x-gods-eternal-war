// ============================================================
// HADES CASTLE - versao definitiva em codigo (Three.js)
// Gods X Gods: Eternal War
//
// Salao do trono gotico do submundo, 100% procedural: sem GLB,
// sem import, sem arquivo externo. Texturas geradas em canvas.
// Sem pessoas, sem estatuas, sem tapete e sem braseiros.
//
// A luz das velas, da lava e dos arcos e pre-calculada por
// vertice (atributo aLuz) e animada por 3 cores compartilhadas,
// no lugar das 8 luzes pontuais do modelo antigo.
// ============================================================
(function (global) {
  'use strict';

  // ---------- AJUSTE FINO (1 = padrao) ----------
  var AJUSTE = {
    vela: 1.0,    // luz de vela nas colunas, abobada e piso
    lava: 1.0,    // brilho das fendas e reflexo na pedra
    arco: 1.0,    // luz vermelho-laranja dos arcos laterais
    halo: 1.0,    // halo em volta das chamas
    brasas: 1.0   // brilho das brasas e da poeira
  };

  var HADES_CASTLE_STAGE = {
    id: 'castelo-de-hades',
    name: 'Hades Castle',
    music: 'assets/castelo-de-hades-musica.mp3',
    musicGain: 0.99,
    groundY: 0,
    background: { top: '#0a0508', middle: '#140608', bottom: '#2a0d08' },
    fog: { color: 0x140608, near: 14, far: 72 },
    fogIntro: { near: 25, far: 170 },
    lights: {
      hemiSky: 0x9a7a68, hemiGround: 0x2a0d08, hemiIntensity: 0.85,
      sunColor: 0xffd9b0, sunIntensity: 1.9, sunPosition: [3, 7, 5],
      rimColor: 0xff5a2a, rimIntensity: 1.0
    },
    exposure: 1.12,
    cineDuration: 7.6,
    // Voo pelo eixo central (|x| < 3): lustres comecam em
    // |x| ~4,4 e colunas em |x| ~6,1, entao nada e cruzado.
    cineShots: [
      [[-2.2, 9.4, 17], [1.4, 11.2, -8]],
      [[2.3, 6.0, 9.5], [-0.4, 6.6, -20]],
      [[-0.9, 2.5, 7.2], [0, 2.6, -14]],
      [[0, 1.45, 5.4], [0, 0.92, 0]]
    ]
  };

  // ==========================================================
  // MEDIDAS
  // ==========================================================
  var PI = Math.PI;
  var COL_X = 7, PAREDE_X = 12, FUNDO_Z = -27;
  var COLS_Z = [-18, -10, -2, 6, 14, 22];
  var BAIAS = [[-27, -18], [-18, -10], [-10, -2], [-2, 6], [6, 14], [14, 22], [22, 26]];
  var MOLA = 11, NAVE_H = 12.1, LAT_H = 5, LAT_CX = 9.65, LAT_A = 2.35;
  var VAO = { a: 2.15, y0: 0.7, y1: 4.6, h: 4.1 };
  var JAN = { a: 3.3, y0: 3.0, y1: 10.3, h: 6.2 };
  var LUSTRE_Y = 12.5, LUSTRES = [];
  [-14, -2, 12].forEach(function (z) { LUSTRES.push([-5.5, z], [5.5, z]); });

  // ==========================================================
  // MATEMATICA
  // ==========================================================
  function lerp(a, b, t) { return a + (b - a) * t; }
  function trava(v, a, b) { return v < a ? a : v > b ? b : v; }
  function suave(a, b, v) {
    var t = trava((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function sorteio(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function norm3(v) {
    var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function cross3(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  // Arco apontado: a = meio vao, h = altura (h >= a)
  function ogiva(a, h) {
    var k = (h * h - a * a) / (2 * a), R = a + k;
    return {
      a: a, h: h,
      alt: function (o) { var q = Math.abs(o) + k; return Math.sqrt(Math.max(0, R * R - q * q)); },
      larg: function (y) { return Math.max(0, Math.sqrt(Math.max(0, R * R - y * y)) - k); }
    };
  }
  var ARCO_NAVE = ogiva(COL_X, NAVE_H);
  var ARCO_LAT = ogiva(LAT_A, LAT_H);

  function tetoNave(x, z) {
    for (var i = 0; i < BAIAS.length; i++) {
      var b = BAIAS[i];
      if (z >= b[0] && z <= b[1]) {
        var arco = ogiva((b[1] - b[0]) / 2, NAVE_H);
        return MOLA + Math.max(ARCO_NAVE.alt(x), arco.alt(z - (b[0] + b[1]) / 2));
      }
    }
    return MOLA + ARCO_NAVE.alt(x);
  }

  // ==========================================================
  // CONSTRUTOR DE MALHA (tudo mesclado por material)
  // ==========================================================
  function Malha() { this.p = []; this.n = []; this.u = []; this.c = []; this.l = []; this.i = []; }

  // Folha parametrica com normal suave e lado automatico.
  // o.olha: ponto [x,y,z] que ela encara, ou funcao(p,u,v) -> direcao
  function folha(M, nu, nv, fn, o) {
    var w = nu + 1, total = w * (nv + 1), base = M.p.length / 3;
    var P = [], N = new Float32Array(total * 3), I = [], D = [], i, j, k, a;
    for (j = 0; j <= nv; j++) for (i = 0; i <= nu; i++) P.push(fn(i / nu, j / nv));
    for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) {
      a = j * w + i;
      I.push(a, a + 1, a + w + 1, a, a + w + 1, a + w);
    }
    for (k = 0; k < I.length; k += 3) {
      var A = P[I[k]], B = P[I[k + 1]], C = P[I[k + 2]];
      var n = cross3([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [C[0] - A[0], C[1] - A[1], C[2] - A[2]]);
      for (j = 0; j < 3; j++) {
        a = I[k + j] * 3;
        N[a] += n[0]; N[a + 1] += n[1]; N[a + 2] += n[2];
      }
    }
    if (o.fecha) {
      for (j = 0; j <= nv; j++) {
        var q0 = j * w * 3, q1 = (j * w + nu) * 3;
        for (k = 0; k < 3; k++) N[q0 + k] = N[q1 + k] = N[q0 + k] + N[q1 + k];
      }
    }
    var soma = 0, mx = 0, my = 0, mz = 0;
    for (k = 0; k < total; k++) {
      var p = P[k], d;
      if (typeof o.olha === 'function') d = o.olha(p, (k % w) / nu, Math.floor(k / w) / nv);
      else d = [o.olha[0] - p[0], o.olha[1] - p[1], o.olha[2] - p[2]];
      D.push(d);
      soma += N[k * 3] * d[0] + N[k * 3 + 1] * d[1] + N[k * 3 + 2] * d[2];
      mx += N[k * 3]; my += N[k * 3 + 1]; mz += N[k * 3 + 2];
    }
    var s = soma < 0 ? -1 : 1;
    mx = Math.abs(mx); my = Math.abs(my); mz = Math.abs(mz);
    var esc = o.esc || 1 / 3.2, off = o.off || 0;
    for (k = 0; k < total; k++) {
      var pp = P[k], uu = (k % w) / nu, vv = Math.floor(k / w) / nv;
      var x = N[k * 3] * s, y = N[k * 3 + 1] * s, z = N[k * 3 + 2] * s;
      var L = Math.sqrt(x * x + y * y + z * z);
      if (L < 1e-9) { var f = norm3(D[k]); x = f[0]; y = f[1]; z = f[2]; L = 1; }
      M.p.push(pp[0], pp[1], pp[2]);
      M.n.push(x / L, y / L, z / L);
      if (o.uv) { var t = o.uv(uu, vv, pp); M.u.push(t[0], t[1]); }
      else if (my >= mx && my >= mz) M.u.push(pp[0] * esc + off, pp[2] * esc + off * 0.7);
      else if (mx >= mz) M.u.push(pp[2] * esc + off, pp[1] * esc + off * 0.7);
      else M.u.push(pp[0] * esc + off, pp[1] * esc + off * 0.7);
      var c = o.cor === undefined ? 1 : (typeof o.cor === 'function' ? o.cor(uu, vv, pp) : o.cor);
      if (typeof c === 'number') M.c.push(c, c, c); else M.c.push(c[0], c[1], c[2]);
      var l = o.luz ? (typeof o.luz === 'function' ? o.luz(uu, vv, pp) : o.luz) : null;
      if (l) M.l.push(l[0], l[1], l[2]); else M.l.push(0, 0, 0);
    }
    for (k = 0; k < I.length; k += 3) {
      if (s > 0) M.i.push(base + I[k], base + I[k + 1], base + I[k + 2]);
      else M.i.push(base + I[k], base + I[k + 2], base + I[k + 1]);
    }
  }

  // Bloco de pedra com chanfro (c = 0 vira caixa simples)
  function eixo(h, c, s) {
    if (!c) return [-h, h];
    var r = [-h], i;
    for (i = 0; i <= s; i++) r.push(lerp(-(h - c), h - c, i / s));
    r.push(h);
    return r;
  }
  function bloco(M, cx, cy, cz, hx, hy, hz, c, o) {
    o = o || {};
    var s = o.seg || [1, 1, 1], H = [hx, hy, hz];
    var E = [eixo(hx, c, s[0]), eixo(hy, c, s[1]), eixo(hz, c, s[2])];
    function face(ax, sg) {
      var b = (ax + 1) % 3, d = (ax + 2) % 3;
      folha(M, E[b].length - 1, E[d].length - 1, function (u, v) {
        var q = [0, 0, 0], k;
        q[ax] = sg * H[ax];
        q[b] = E[b][Math.round(u * (E[b].length - 1))];
        q[d] = E[d][Math.round(v * (E[d].length - 1))];
        if (c) {
          var m = [0, 0, 0], e = [0, 0, 0];
          for (k = 0; k < 3; k++) { m[k] = trava(q[k], -(H[k] - c), H[k] - c); e[k] = q[k] - m[k]; }
          e = norm3(e);
          for (k = 0; k < 3; k++) q[k] = m[k] + e[k] * c;
        }
        return [cx + q[0], cy + q[1], cz + q[2]];
      }, {
        olha: function (p) { return [p[0] - cx, p[1] - cy, p[2] - cz]; },
        cor: o.cor, luz: o.luz, off: o.off, esc: o.esc
      });
    }
    for (var ax = 0; ax < 3; ax++) {
      face(ax, 1);
      if (ax !== 1 || o.embaixo) face(ax, -1);
    }
  }

  // Peca torneada. perfil = [[raio, y], ...]; ponto repetido = quina viva
  function torno(M, seg, perfil, cx, cy, cz, o) {
    o = o || {};
    var nv = perfil.length - 1;
    folha(M, seg, nv, function (u, v) {
      var k = Math.round(v * nv), th = u * PI * 2 + (o.giro || 0);
      var r = perfil[k][0] * (o.mod ? o.mod(th, k) : 1);
      return [cx + Math.cos(th) * r, cy + perfil[k][1], cz + Math.sin(th) * r];
    }, {
      olha: function (p) { return [p[0] - cx, 0, p[2] - cz]; },
      uv: function (u, v, p) { return [u * (o.uRep || 1), p[1] / 3.2 + (o.off || 0)]; },
      cor: o.cor, luz: o.luz, fecha: true
    });
  }

  // Varre um perfil [[lado, fundo], ...] por um caminho 3D.
  // centro: ponto para onde "fundo" aponta, ou funcao(p) -> direcao
  function varrer(M, path, perfil, centro, o) {
    o = o || {};
    var n = path.length, np = perfil.length, i, comp = 0, c0 = 0, c1 = 0;
    var A = path[0], Z = path[n - 1];
    var fechado = Math.abs(A[0] - Z[0]) + Math.abs(A[1] - Z[1]) + Math.abs(A[2] - Z[2]) < 1e-5;
    for (i = 0; i < np; i++) { c0 += perfil[i][0] / np; c1 += perfil[i][1] / np; }
    var Q = path.map(function (p, k) {
      var a = path[k > 0 ? k - 1 : (fechado ? n - 2 : 0)];
      var b = path[k < n - 1 ? k + 1 : (fechado ? 1 : n - 1)];
      var t = norm3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      var c = typeof centro === 'function' ? centro(p) : [centro[0] - p[0], centro[1] - p[1], centro[2] - p[2]];
      var dt = t[0] * c[0] + t[1] * c[1] + t[2] * c[2];
      var e = norm3([c[0] - t[0] * dt, c[1] - t[1] * dt, c[2] - t[2] * dt]);
      if (k > 0) {
        var q = path[k - 1];
        comp += Math.sqrt(Math.pow(p[0] - q[0], 2) + Math.pow(p[1] - q[1], 2) + Math.pow(p[2] - q[2], 2));
      }
      return { p: p, e: e, l: cross3(t, e) };
    });
    function ponto(f, a, b) {
      return [f.p[0] + f.l[0] * a + f.e[0] * b, f.p[1] + f.l[1] * a + f.e[1] * b, f.p[2] + f.l[2] * a + f.e[2] * b];
    }
    var pf = perfil[0], pl = perfil[np - 1];
    folha(M, np - 1, n - 1, function (u, v) {
      var q = perfil[Math.round(u * (np - 1))];
      return ponto(Q[Math.round(v * (n - 1))], q[0], q[1]);
    }, {
      olha: function (p, u, v) {
        var c = ponto(Q[Math.round(v * (n - 1))], c0, c1);
        return [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
      },
      uv: function (u, v) { return [u * 0.45 + (o.off || 0), v * comp / 3.2]; },
      cor: o.cor, luz: o.luz,
      fecha: Math.abs(pf[0] - pl[0]) + Math.abs(pf[1] - pl[1]) < 1e-6
    });
  }
  function poligono(r, lados) {
    var a = [], i;
    for (i = 0; i <= lados; i++) {
      var t = (i % lados) / lados * PI * 2;
      a.push([Math.cos(t) * r, Math.sin(t) * r]);
    }
    return a;
  }
  function barra(M, path, r, dir, lados, o) {
    varrer(M, path, poligono(r, lados || 6), function () { return dir; }, o);
  }

  // Contorno ogival [s, y], da base esquerda ate a base direita
  function contorno(c, a, y0, y1, h, n) {
    var ar = ogiva(a, h), e = [[c - a, y0], [c - a, (y0 + y1) / 2], [c - a, y1]], j;
    for (j = 1; j < n; j++) e.push([c - ar.larg(h * j / n), y1 + h * j / n]);
    var d = e.slice().reverse().map(function (p) { return [2 * c - p[0], p[1]]; });
    return e.concat([[c, y1 + h]], d);
  }
  function moldura(M, P, ct, w, f0, f1, centro, o) {
    var m = lerp(f0, f1, 0.35);
    var perfil = [[-w * 0.55, f0], [-w, m], [-w * 0.75, f1], [w * 0.75, f1], [w, m], [w * 0.55, f0], [-w * 0.55, f0]];
    varrer(M, ct.map(function (p) { return P(p[0], p[1], 0); }), perfil, centro, o);
  }
  function arcoCego(M, P, c, a, y0, y1, h, frente, w, o) {
    o = o || {};
    var ar = ogiva(a, h);
    folha(M, 8, 5, function (u, v) {
      var s = c - a * Math.cos(PI * u);
      return P(s, lerp(y0, y1 + ar.alt(s - c), v), -0.02);
    }, { olha: frente, cor: o.fundo === undefined ? 0.4 : o.fundo, luz: o.luz });
    moldura(M, P, contorno(c, a, y0, y1, h, 5), w, -w * 0.9, w * 0.5, P(c, y1, 0));
  }

  // Parede com (ou sem) vao ogival. P(s, y, profundidade) -> mundo
  function parede(M, P, s0, s1, topo, vao, olha, off) {
    var o = { olha: olha, esc: 1 / 6, off: off || 0 };
    if (!vao) {
      folha(M, 12, 8, function (u, v) {
        var s = (s0 + s1) / 2 - (s1 - s0) / 2 * Math.cos(PI * u);
        return P(s, topo(s) * v, 0);
      }, o);
      return;
    }
    var ar = ogiva(vao.a, vao.h), e = vao.c - vao.a, d = vao.c + vao.a;
    folha(M, 4, 9, function (u, v) {
      var s = lerp(s0, e + 0.03, u * u);
      return P(s, topo(s) * v, 0);
    }, o);
    folha(M, 4, 9, function (u, v) {
      var s = lerp(d - 0.03, s1, 1 - (1 - u) * (1 - u));
      return P(s, topo(s) * v, 0);
    }, o);
    folha(M, 6, 1, function (u, v) { return P(lerp(e, d, u), vao.y0 * v, 0); }, o);
    folha(M, 12, 5, function (u, v) {
      var s = vao.c - vao.a * Math.cos(PI * u);
      return P(s, lerp(vao.y1 + ar.alt(s - vao.c), topo(s), v), 0);
    }, o);
  }
  function espessura(M, P, ct, prof, centro) {
    var n = ct.length - 1, a = ct[0], b = ct[n];
    folha(M, n, 1, function (u, v) {
      var p = ct[Math.round(u * n)];
      return P(p[0], p[1], prof * v);
    }, { olha: centro, cor: 0.9 });
    folha(M, 4, 1, function (u, v) {
      return P(lerp(a[0], b[0], u), a[1], prof * v);
    }, { olha: centro, cor: 0.8 });
  }

  // ==========================================================
  // LUZ PRE-CALCULADA (x = vela, y = lava, z = arcos/janelao)
  // ==========================================================
  var L_VELAS = LUSTRES.map(function (l) { return [l[0], 12.7, l[1]]; });
  var L_ARCOS = [];
  BAIAS.slice(0, 6).forEach(function (b) {
    var z = (b[0] + b[1]) / 2;
    L_ARCOS.push([-14.5, 3.6, z], [14.5, 3.6, z]);
  });
  var L_TRONO = [0, 4.2, -19.2], L_FRENTE = [0, 2, 18], L_JANELA = [0, 9, -29.5];

  function termo(L, r, w, x, y, z, nx, ny, nz) {
    var dx = L[0] - x, dy = L[1] - y, dz = L[2] - z;
    var d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) || 1;
    var k = ((nx * dx + ny * dy + nz * dz) / d + w) / (1 + w);
    return k > 0 ? k / (1 + d2 / (r * r)) : 0;
  }
  function assar(M, o) {
    o = o || {};
    var ox = o.x || 0, oz = o.z || 0, n = M.p.length / 3, i, k;
    for (i = 0; i < n; i++) {
      var x = M.p[i * 3] + ox, y = M.p[i * 3 + 1], z = M.p[i * 3 + 2] + oz;
      var a = M.n[i * 3], b = M.n[i * 3 + 1], c = M.n[i * 3 + 2];
      var ve = 0, la = 0, ar = 0;
      for (k = 0; k < L_VELAS.length; k++) ve += termo(L_VELAS[k], 4.6, 0.25, x, y, z, a, b, c);
      for (k = 0; k < L_ARCOS.length; k++) ar += termo(L_ARCOS[k], 5.2, 0.12, x, y, z, a, b, c);
      la += 2.2 * termo(L_TRONO, 4.2, 0.2, x, y, z, a, b, c);
      la += 0.6 * termo(L_FRENTE, 4.0, 0.2, x, y, z, a, b, c);
      ar = ar * 2.3 + 1.3 * termo(L_JANELA, 5, 0.1, x, y, z, a, b, c);
      if (!o.piso) la += 0.8 * Math.exp(-Math.max(y, 0) / 1.2) * (0.7 - 0.45 * b);
      M.l[i * 3] += ve * 2.3;
      M.l[i * 3 + 1] += la;
      M.l[i * 3 + 2] += ar;
      var m = 0.9 + 0.07 * Math.sin(x * 0.71 + y * 0.37 + 1.3) + 0.06 * Math.sin(z * 0.53 - y * 0.61 + x * 0.2);
      if (!o.piso) m *= 0.55 + 0.45 * suave(0, 1.4, y);
      M.c[i * 3] *= m; M.c[i * 3 + 1] *= m; M.c[i * 3 + 2] *= m;
    }
  }

  // ==========================================================
  // TEXTURAS EM CANVAS
  // ==========================================================
  function tela(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function textura(T, c, repete, dados) {
    var t = new T.CanvasTexture(c);
    if (repete) t.wrapS = t.wrapT = T.RepeatWrapping;
    if (!dados) {
      if (T.SRGBColorSpace) t.colorSpace = T.SRGBColorSpace;
      else if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
    }
    t.anisotropy = 4;
    return t;
  }
  // Ruido fractal que emenda nas bordas, normalizado em 0..1
  function campo(N, per, oct, seed) {
    var out = new Float32Array(N * N), r = sorteio(seed), amp = 1, o, i, x, y;
    for (o = 0; o < oct; o++) {
      var P = per << o, lat = new Float32Array(P * P);
      for (i = 0; i < lat.length; i++) lat[i] = r();
      for (y = 0; y < N; y++) {
        var fy = y * P / N, y0 = fy | 0, ty = fy - y0;
        ty = ty * ty * (3 - 2 * ty);
        var a = y0 * P, b = ((y0 + 1) % P) * P;
        for (x = 0; x < N; x++) {
          var fx = x * P / N, x0 = fx | 0, tx = fx - x0, x1 = (x0 + 1) % P;
          tx = tx * tx * (3 - 2 * tx);
          var p = lat[a + x0] + (lat[a + x1] - lat[a + x0]) * tx;
          var q = lat[b + x0] + (lat[b + x1] - lat[b + x0]) * tx;
          out[y * N + x] += (p + (q - p) * ty) * amp;
        }
      }
      amp *= 0.5;
    }
    var mi = 1e9, ma = -1e9;
    for (i = 0; i < out.length; i++) { if (out[i] < mi) mi = out[i]; if (out[i] > ma) ma = out[i]; }
    for (i = 0; i < out.length; i++) out[i] = (out[i] - mi) / (ma - mi);
    return out;
  }
  function crista(v) { return 1 - Math.abs(v - 0.5) * 2; }

  function telaPedra() {
    var N = 512, c0 = tela(N, N), g0 = c0.getContext('2d'), im = g0.createImageData(N, N), d = im.data;
    var a = campo(N, 4, 6, 11), b = campo(N, 3, 4, 23), v = campo(N, 3, 5, 37), w = campo(N, 4, 5, 41);
    var r = sorteio(5), i;
    for (i = 0; i < N * N; i++) {
      var m = a[i], man = suave(0.5, 0.85, b[i]);
      var veio = suave(0.955, 1, crista(v[i])) * suave(0.3, 0.7, b[i]);
      var trinca = suave(0.968, 1, crista(w[i])) * suave(0.35, 0.65, a[i]);
      var gr = (r() - 0.5) * 13, k = 1 - trinca * 0.55;
      d[i * 4] = (lerp(62, 134, m) * (1 + 0.12 * man) + veio * 34 + gr) * k;
      d[i * 4 + 1] = (lerp(46, 104, m) * (1 - 0.07 * man) + veio * 25 + gr) * k;
      d[i * 4 + 2] = (lerp(41, 90, m) * (1 - 0.12 * man) + veio * 19 + gr) * k;
      d[i * 4 + 3] = 255;
    }
    g0.putImageData(im, 0, 0);
    var S = 1024, c = tela(S, S), g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.drawImage(c0, 0, 0, S, S);
    for (i = 0; i < 2400; i++) {
      var x = r() * S, y = r() * S, s = 0.7 + r() * 1.7;
      g.fillStyle = 'rgba(14,7,6,' + (0.16 + r() * 0.3) + ')';
      g.fillRect(x, y, s, s);
      g.fillStyle = 'rgba(236,196,166,' + (0.04 + r() * 0.09) + ')';
      g.fillRect(x + s, y + s, s, s);
    }
    // riscos e trincas finas, repetidos nas bordas para emendar
    for (i = 0; i < 24; i++) {
      var px = r() * S, py = r() * S, an = r() * PI * 2, pts = [[px, py]], j;
      for (j = 0; j < 7; j++) {
        an += (r() - 0.5) * 0.9;
        px += Math.cos(an) * (12 + r() * 26); py += Math.sin(an) * (12 + r() * 26);
        pts.push([px, py]);
      }
      for (var ox = -S; ox <= S; ox += S) for (var oy = -S; oy <= S; oy += S) {
        for (var q = 0; q < 2; q++) {
          g.strokeStyle = q ? 'rgba(12,6,5,0.55)' : 'rgba(224,180,150,0.10)';
          g.lineWidth = q ? 1.3 : 1.6;
          g.beginPath();
          for (j = 0; j < pts.length; j++) {
            var X = pts[j][0] + ox + (q ? 0 : 1.4), Y = pts[j][1] + oy + (q ? 0 : 1.4);
            if (j) g.lineTo(X, Y); else g.moveTo(X, Y);
          }
          g.stroke();
        }
      }
    }
    return c;
  }

  function telaNormal(src, N, forca) {
    var c = tela(N, N), g = c.getContext('2d'), x, y, i;
    g.drawImage(src, 0, 0, N, N);
    var d = g.getImageData(0, 0, N, N).data, h = new Float32Array(N * N);
    for (i = 0; i < N * N; i++) h[i] = (d[i * 4] * 0.4 + d[i * 4 + 1] * 0.4 + d[i * 4 + 2] * 0.2) / 255;
    var im = g.createImageData(N, N), o = im.data;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var nx = (h[y * N + (x + N - 1) % N] - h[y * N + (x + 1) % N]) * forca;
      var ny = (h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]) * forca;
      var l = Math.sqrt(nx * nx + ny * ny + 1);
      i = (y * N + x) * 4;
      o[i] = (nx / l * 0.5 + 0.5) * 255;
      o[i + 1] = (ny / l * 0.5 + 0.5) * 255;
      o[i + 2] = (1 / l * 0.5 + 0.5) * 255;
      o[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c;
  }

  function telaBlocos(pedra) {
    var S = 1024, c = tela(S, S), g = c.getContext('2d'), r = sorteio(77), y = 0, i;
    g.fillStyle = '#150b09';
    g.fillRect(0, 0, S, S);
    var alt = [112, 92, 108, 96, 118, 90, 104, 98, 110, 96];
    function um(x, yy, w, h, sx, sy, tom, quente) {
      g.drawImage(pedra, sx, sy, w, h, x, yy, w, h);
      g.fillStyle = tom > 0 ? 'rgba(210,150,112,' + tom + ')' : 'rgba(0,0,0,' + (-tom) + ')';
      g.fillRect(x, yy, w, h);
      if (quente) { g.fillStyle = 'rgba(120,34,16,0.14)'; g.fillRect(x, yy, w, h); }
      g.fillStyle = 'rgba(255,206,166,0.17)'; g.fillRect(x, yy, w, 3);
      g.fillStyle = 'rgba(255,206,166,0.08)'; g.fillRect(x, yy, 3, h);
      g.fillStyle = 'rgba(0,0,0,0.42)'; g.fillRect(x, yy + h - 5, w, 5);
      g.fillStyle = 'rgba(0,0,0,0.26)'; g.fillRect(x + w - 4, yy, 4, h);
    }
    alt.forEach(function (h) {
      var x0 = r() * 200, x = 0;
      while (x < S) {
        var w = 120 + r() * 120;
        if (S - x - w < 110) w = S - x;
        w = Math.min(w, 330);
        var X = x + x0, bw = w - 6, bh = h - 6;
        var sx = r() * (S - bw), sy = r() * (S - bh), tom = r() * 0.42 - 0.32, q = r() < 0.22;
        um(X + 3, y + 3, bw, bh, sx, sy, tom, q);
        if (X + w > S) um(X + 3 - S, y + 3, bw, bh, sx, sy, tom, q);
        x += w;
      }
      y += h;
    });
    // fuligem escorrida
    for (i = 0; i < 20; i++) {
      var fx = r() * (S - 60), fy = r() * 500, fh = 200 + r() * 300;
      var gr = g.createLinearGradient(0, fy, 0, fy + fh);
      gr.addColorStop(0, 'rgba(6,3,3,0)');
      gr.addColorStop(0.3, 'rgba(6,3,3,0.24)');
      gr.addColorStop(1, 'rgba(6,3,3,0)');
      g.fillStyle = gr;
      g.fillRect(fx, fy, 10 + r() * 40, fh);
    }
    return c;
  }

  // rocha = false: lava das fendas; true: terreno escuro com veios de lava
  function telaLava(rocha) {
    var N = 512, c = tela(N, N), g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data, i, k;
    var a = campo(N, rocha ? 5 : 4, 5, 71), b = campo(N, 6, 4, 83);
    var rampa = [[0, 84, 12, 4], [0.45, 222, 62, 10], [0.78, 255, 142, 34], [1, 255, 220, 124]];
    for (i = 0; i < N * N; i++) {
      var q = crista(a[i]), h = trava(Math.pow(q, 2) * 0.72 + b[i] * 0.34, 0, 1);
      for (k = 0; k < 2 && h > rampa[k + 1][0]; k++) { /* acha a faixa */ }
      var A = rampa[k], B = rampa[k + 1], t = trava((h - A[0]) / (B[0] - A[0]), 0, 1);
      var R = lerp(A[1], B[1], t), G = lerp(A[2], B[2], t), Z = lerp(A[3], B[3], t);
      if (rocha) {
        var m = suave(0.9, 0.99, q), s = 0.5 + b[i] * 0.9;
        R = lerp(34 * s, R, m); G = lerp(14 * s, G * 0.85, m); Z = lerp(12 * s, Z * 0.7, m);
      }
      d[i * 4] = R; d[i * 4 + 1] = G; d[i * 4 + 2] = Z; d[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c;
  }

  function telaHalo() {
    var c = tela(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.16, 'rgba(255,255,255,0.62)');
    r.addColorStop(0.42, 'rgba(255,255,255,0.2)');
    r.addColorStop(0.72, 'rgba(255,255,255,0.05)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return c;
  }

  function nuvem(g, x, y, r, achata, cor, alfa) {
    g.save();
    g.translate(x, y);
    g.scale(1, achata);
    var q = g.createRadialGradient(0, 0, 0, 0, 0, r);
    q.addColorStop(0, 'rgba(' + cor + ',' + alfa + ')');
    q.addColorStop(1, 'rgba(' + cor + ',0)');
    g.fillStyle = q;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
  }
  function pintarCeu(w, h, exterior) {
    var c = tela(w, h), g = c.getContext('2d'), r = sorteio(exterior ? 91 : 17), i;
    var gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0a0508');
    if (exterior) {
      gr.addColorStop(0.35, '#1c090a');
      gr.addColorStop(0.62, '#3a100a');
      gr.addColorStop(0.82, '#7a240d');
      gr.addColorStop(1, '#b8430f');
    } else {
      gr.addColorStop(0.55, '#140608');
      gr.addColorStop(0.85, '#241008');
      gr.addColorStop(1, '#2a0d08');
    }
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (i = 0; i < 46; i++) {
      var y = r() * h * 0.8, f = y / h;
      nuvem(g, r() * w, y, w * (0.08 + r() * 0.16), 0.24, '6,3,5', 0.25 + r() * 0.3);
      nuvem(g, r() * w, y + h * 0.04, w * (0.06 + r() * 0.1), 0.16, '190,58,20', (exterior ? 0.15 : 0.05) * f);
    }
    nuvem(g, w / 2, h, w * 0.7, 0.55, '255,90,42', exterior ? 0.3 : 0.2);
    return c;
  }

  // Mundo de lava visto pelos arcos laterais
  function telaPanorama() {
    var W = 2048, H = 512, hz = 340, c = tela(W, H), g = c.getContext('2d'), r = sorteio(131), i, x;
    var gr = g.createLinearGradient(0, 0, 0, hz);
    gr.addColorStop(0, '#0d0506');
    gr.addColorStop(0.35, '#2c0b06');
    gr.addColorStop(0.72, '#8a2809');
    gr.addColorStop(1, '#e8691c');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, hz);
    gr = g.createLinearGradient(0, hz, 0, H);
    gr.addColorStop(0, '#f07a22');
    gr.addColorStop(0.25, '#c9470e');
    gr.addColorStop(1, '#7a2007');
    g.fillStyle = gr;
    g.fillRect(0, hz, W, H - hz);
    for (i = 0; i < 40; i++) nuvem(g, r() * W, r() * 190, 90 + r() * 170, 0.3, '8,4,4', 0.3 + r() * 0.3);

    // torres muito distantes, vazias, com janelinhas em brasa
    [[330, 1], [1010, 0.75], [1590, 1.1]].forEach(function (cj) {
      for (var k = -3; k <= 3; k++) {
        var e = cj[1], tw = (13 + r() * 12) * e, th = (120 - Math.abs(k) * 20 + r() * 34) * e, tx = cj[0] + k * 27 * e;
        g.fillStyle = '#2a0c08';
        g.fillRect(tx - tw / 2, hz - th, tw, th);
        g.beginPath();
        g.moveTo(tx - tw * 0.72, hz - th);
        g.lineTo(tx, hz - th - 44 * e);
        g.lineTo(tx + tw * 0.72, hz - th);
        g.fill();
        g.fillStyle = '#ff6a28';
        for (var j = 0; j < 4; j++) if (r() < 0.7) g.fillRect(tx - 2 + (r() - 0.5) * tw * 0.4, hz - th * (0.3 + r() * 0.6), 2.4, 5.5);
      }
      g.fillStyle = '#2a0c08';
      g.fillRect(cj[0] - 95 * cj[1], hz - 40 * cj[1], 190 * cj[1], 40 * cj[1]);
    });
    // duas linhas de rocha pontuda
    for (var camada = 0; camada < 2; camada++) {
      var base = hz + 8 + camada * 46;
      g.fillStyle = camada ? '#120605' : '#220a07';
      g.beginPath();
      g.moveTo(0, base);
      for (x = 0; x < W;) {
        var lw = 22 + r() * 70, pico = (r() < 0.3 ? 95 : 34) * (0.4 + r()) * (camada ? 0.9 : 0.75);
        g.lineTo(x + lw * (0.3 + r() * 0.3), base - pico);
        x += lw;
        g.lineTo(x, base - r() * 8);
      }
      g.lineTo(W, base + 14);
      g.lineTo(0, base + 14);
      g.fill();
      // cascatas finas de lava
      for (i = 0; i < 9; i++) {
        var cx = r() * W, ch = 16 + r() * 24;
        gr = g.createLinearGradient(0, base - ch, 0, base + 16);
        gr.addColorStop(0, 'rgba(255,120,30,0)');
        gr.addColorStop(0.4, 'rgba(255,130,36,0.9)');
        gr.addColorStop(1, 'rgba(255,196,90,0.95)');
        g.fillStyle = gr;
        g.fillRect(cx, base - ch, 2 + r() * 4, ch + 16);
      }
    }
    // veios no lago de lava
    for (i = 0; i < 260; i++) {
      var ly = hz + 30 + Math.pow(r(), 0.8) * (H - hz - 30);
      g.fillStyle = r() < 0.6 ? 'rgba(40,10,5,0.42)' : 'rgba(255,190,84,0.42)';
      g.fillRect(r() * W, ly, 30 + r() * 130, 1 + r() * 4);
    }
    return c;
  }

  function telaVidro() {
    var W = 512, H = 1024, c = tela(W, H), g = c.getContext('2d'), r = sorteio(211), i, j;
    var frio = ['70,96,118', '46,64,86', '96,116,128'], quente = ['178,74,28', '124,34,18', '200,130,60'];
    var dx = 43, dy = 62;
    for (j = -1; j < H / (dy / 2) + 1; j++) for (i = -1; i < W / dx + 1; i++) {
      var x = i * dx + (j % 2 ? dx / 2 : 0), y = j * dy / 2;
      var pq = 0.2 + 0.5 * (y / H), lista = r() < pq ? quente : frio;
      g.fillStyle = 'rgba(' + lista[(r() * 3) | 0] + ',' + (0.14 + r() * 0.24) + ')';
      g.beginPath();
      g.moveTo(x, y - dy / 2); g.lineTo(x + dx / 2, y); g.lineTo(x, y + dy / 2); g.lineTo(x - dx / 2, y);
      g.fill();
      g.strokeStyle = 'rgba(12,6,7,0.8)';
      g.lineWidth = 2.6;
      g.stroke();
    }
    // medalhao geometrico, sem simbolo
    var cx = 256, cy = 243, R = 143;
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(cx, cy, R, 0, PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over';
    for (i = 0; i < 16; i++) {
      var a0 = i / 16 * PI * 2, a1 = (i + 1) / 16 * PI * 2;
      for (j = 0; j < 2; j++) {
        var r0 = j ? 48 : 96, r1 = j ? 96 : R;
        g.fillStyle = 'rgba(' + ((i + j) % 2 ? quente[(i >> 1) % 3] : frio[(i >> 1) % 3]) + ',' + (0.34 + r() * 0.16) + ')';
        g.beginPath(); g.arc(cx, cy, r1, a0, a1); g.arc(cx, cy, r0, a1, a0, true); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(12,6,7,0.85)'; g.lineWidth = 3; g.stroke();
      }
    }
    var q = g.createRadialGradient(cx, cy, 0, cx, cy, 48);
    q.addColorStop(0, 'rgba(255,170,80,0.7)');
    q.addColorStop(1, 'rgba(150,44,18,0.5)');
    g.fillStyle = q;
    g.beginPath(); g.arc(cx, cy, 48, 0, PI * 2); g.fill();
    return c;
  }

  // ==========================================================
  // PISO: lajes unicas cortadas do retangulo do salao
  // ==========================================================
  function cortar(poly, nx, nz, d) {
    var A = [], B = [], n = poly.length, i;
    for (i = 0; i < n; i++) {
      var p = poly[i], q = poly[(i + 1) % n];
      var a = p[0] * nx + p[1] * nz - d, b = q[0] * nx + q[1] * nz - d;
      if (a <= 0) A.push(p);
      if (a >= 0) B.push(p);
      if ((a < 0 && b > 0) || (a > 0 && b < 0)) {
        var t = a / (a - b), m = [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
        A.push(m); B.push(m);
      }
    }
    return [A, B];
  }
  function dividir(poly, r, saida) {
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    poly.forEach(function (p) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]);
    });
    var w = x1 - x0, h = z1 - z0, m = Math.max(w, h);
    if (m < lerp(2.3, 3.3, r())) { saida.push(poly); return; }
    var ang = (r() * 2 - 1) * (m > 9 ? 0.015 : 0.075), f = lerp(0.37, 0.63, r());
    var nx, nz, px = lerp(x0, x1, 0.5), pz = lerp(z0, z1, 0.5);
    if (w >= h) { nx = Math.cos(ang); nz = Math.sin(ang); px = lerp(x0, x1, f); }
    else { nx = Math.sin(ang); nz = Math.cos(ang); pz = lerp(z0, z1, f); }
    var s = cortar(poly, nx, nz, nx * px + nz * pz);
    if (s[0].length < 3 || s[1].length < 3) { saida.push(poly); return; }
    dividir(s[0], r, saida);
    dividir(s[1], r, saida);
  }
  function encolher(poly, d) {
    // poly com area negativa em (x,z): o lado de dentro e (dz, -dx)
    var n = poly.length, L = [], i;
    for (i = 0; i < n; i++) {
      var p = poly[i], q = poly[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.sqrt(dx * dx + dz * dz) || 1;
      var nx = dz / l, nz = -dx / l;
      L.push([nx, nz, nx * p[0] + nz * p[1] + d]);
    }
    return poly.map(function (p, k) {
      var a = L[(k + n - 1) % n], b = L[k], det = a[0] * b[1] - a[1] * b[0];
      if (Math.abs(det) < 0.05) return [p[0] + b[0] * d, p[1] + b[1] * d];
      return [(a[2] * b[1] - a[1] * b[2]) / det, (a[0] * b[2] - a[2] * b[0]) / det];
    });
  }
  function fazPiso() {
    var M = new Malha(), r = sorteio(404), lajes = [];
    dividir([[-12, -27], [-12, 26], [12, 26], [12, -27]], r, lajes);
    lajes.forEach(function (poly) {
      var area = 0, i, n = poly.length;
      for (i = 0; i < n; i++) { var a = poly[i], b = poly[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
      if (area > 0) poly = poly.slice().reverse();
      poly = encolher(poly, 0.028 + r() * 0.03);
      // cantos lascados: a lava abre um pouco nos encontros
      var q = [];
      n = poly.length;
      for (i = 0; i < n; i++) {
        var p = poly[i], an = poly[(i + n - 1) % n], pr = poly[(i + 1) % n];
        if (r() < 0.25) { q.push(p); continue; }
        [an, pr].forEach(function (o) {
          var dx = o[0] - p[0], dz = o[1] - p[1], l = Math.sqrt(dx * dx + dz * dz) || 1;
          var t = Math.min(0.04 + r() * 0.13, l * 0.3);
          q.push([p[0] + dx / l * t, p[1] + dz / l * t]);
        });
      }
      n = q.length;
      var cx = 0, cz = 0;
      q.forEach(function (o) { cx += o[0] / n; cz += o[1] / n; });
      var ang = r() * PI * 2, ca = Math.cos(ang) / 3.2, sa = Math.sin(ang) / 3.2, ou = r(), ov = r();
      var tom = 0.74 + r() * 0.36, tq = (r() - 0.4) * 0.12, base = M.p.length / 3;
      function v(x, y, z, nx, ny, nz, c, la) {
        M.p.push(x, y, z); M.n.push(nx, ny, nz);
        M.u.push(x * ca - z * sa + ou, x * sa + z * ca + ov);
        M.c.push(tom * c * (1 + tq), tom * c, tom * c * (1 - tq));
        M.l.push(0, la, 0);
      }
      // [recuo, y, cor, luz de lava, inclinacao da normal]
      var aneis = [[0, -0.16, 0.5, 2.4, 0], [0, -0.03, 0.8, 1.9, 0.6], [0.035, 0, 0.92, 0.9, 1], [0.18, 0, 1, 0.27, 1], [0.52, 0, 1, 0.04, 1]];
      aneis.forEach(function (e) {
        q.forEach(function (o) {
          var dx = o[0] - cx, dz = o[1] - cz, l = Math.sqrt(dx * dx + dz * dz) || 1, f = Math.min(e[0] / l, 0.8);
          var nn = e[4] === 1 ? [0, 1, 0] : norm3([dx / l, e[4] * 1.4, dz / l]);
          v(o[0] - dx * f, e[1], o[1] - dz * f, nn[0], nn[1], nn[2], e[2], e[3]);
        });
      });
      v(cx, 0, cz, 0, 1, 0, 1.04, 0);
      for (var k = 0; k < aneis.length - 1; k++) for (i = 0; i < n; i++) {
        var j = (i + 1) % n, A = base + k * n, B = A + n;
        M.i.push(A + i, A + j, B + j, A + i, B + j, B + i);
      }
      var U = base + (aneis.length - 1) * n, C = base + aneis.length * n;
      for (i = 0; i < n; i++) M.i.push(C, U + i, U + (i + 1) % n);
    });
    assar(M, { piso: true });
    return M;
  }

  // ==========================================================
  // COLUNA CANELADA (instanciada 12 vezes)
  // ==========================================================
  function fazColuna() {
    var M = new Malha();
    bloco(M, 0, 0.2, 0, 0.9, 0.2, 0.9, 0.045, { cor: 0.85 });
    bloco(M, 0, 0.5, 0, 0.79, 0.1, 0.79, 0.04, { cor: 0.9, off: 0.3 });
    torno(M, 24, [[0.74, 0.6], [0.8, 0.67], [0.79, 0.78], [0.69, 0.84], [0.69, 0.84], [0.66, 0.9], [0.73, 0.97], [0.71, 1.06], [0.62, 1.12]], 0, 0, 0, {
      uRep: 2, cor: function (u, v) { return 0.72 + 0.28 * Math.abs(Math.sin(v * PI * 2)); }
    });
    var ys = [1.1, 1.4, 3.2, 5.2, 7.2, 8.7, 9.35, 9.6];
    var fundo = [0, 1, 1, 1, 1, 1, 1, 0];
    folha(M, 64, ys.length - 1, function (u, v) {
      var k = Math.round(v * (ys.length - 1)), th = u * PI * 2, t = (ys[k] - 1.1) / 8.5;
      var R = lerp(0.62, 0.53, t * t * 0.6 + t * 0.4) - 0.075 * fundo[k] * Math.abs(Math.sin(th * 8));
      return [Math.cos(th) * R, ys[k], Math.sin(th) * R];
    }, {
      olha: function (p) { return [p[0], 0, p[2]]; },
      uv: function (u, v, p) { return [u * 1.2, p[1] / 3.2]; },
      cor: function (u, v) {
        var k = Math.round(v * (ys.length - 1));
        return (1.1 - 0.56 * fundo[k] * Math.abs(Math.sin(u * PI * 16))) * (k > 5 ? 0.82 : 1);
      },
      fecha: true
    });
    var amp = [0, 0, 0, 0, 0, 0.05, 0.13, 0.17, 0.05];
    torno(M, 32, [[0.53, 9.55], [0.6, 9.6], [0.6, 9.68], [0.54, 9.74], [0.54, 9.74], [0.57, 9.95], [0.66, 10.2], [0.8, 10.42], [0.74, 10.53]], 0, 0, 0, {
      uRep: 2,
      mod: function (th, k) { return 1 + amp[k] * (Math.abs(Math.cos(th * 4)) - 0.4); },
      cor: function (u, v) {
        var k = Math.round(v * 8);
        return (0.8 + amp[k] * 2.4 * (Math.abs(Math.cos(u * PI * 8)) - 0.45)) * (k === 8 ? 0.6 : 1);
      }
    });
    bloco(M, 0, 10.62, 0, 0.8, 0.1, 0.8, 0.04, { embaixo: true, cor: 0.85 });
    bloco(M, 0, 10.86, 0, 0.9, 0.14, 0.9, 0.05, { embaixo: true, off: 0.4 });
    assar(M, { x: COL_X, z: -10 });
    return M;
  }

  // ==========================================================
  // PAREDES, ARCOS E ABOBADA
  // ==========================================================
  function teia(MB, cx, ax, zc, az, H, n) {
    [-1, 1].forEach(function (sx) {
      [-1, 1].forEach(function (sz) {
        var alvo = [cx, MOLA - 2, zc];
        folha(MB, n, 2, function (u, v) {
          var h = H * u;
          return [cx + sx * ax.larg(h), MOLA + h, zc + sz * lerp(az.a, az.larg(h), v)];
        }, { olha: alvo, uv: function (u, v, p) { return [p[2] / 6 + sx * 0.13, p[1] * 1.15 / 6]; }, cor: 0.92 });
        folha(MB, n, 2, function (u, v) {
          var h = H * u;
          return [cx + sx * lerp(ax.a, ax.larg(h), v), MOLA + h, zc + sz * az.larg(h)];
        }, { olha: alvo, uv: function (u, v, p) { return [p[0] / 6 + sz * 0.17, p[1] * 1.15 / 6]; }, cor: 0.84 });
      });
    });
  }
  function perfilCostela(w, d) {
    return [[-w, -0.06], [-w, d * 0.5], [-w * 0.35, d], [w * 0.35, d], [w, d * 0.5], [w, -0.06]];
  }
  function costelas(MP, cx, ax, zc, az, H, n, w, d) {
    [-1, 1].forEach(function (sx) {
      [-1, 1].forEach(function (sz) {
        var p = [], i;
        for (i = 0; i <= n; i++) p.push([cx + sx * ax.larg(H * i / n), MOLA + H * i / n, zc + sz * az.larg(H * i / n)]);
        varrer(MP, p, perfilCostela(w, d), [cx, MOLA, zc], { off: 0.21 * sx });
      });
    });
  }
  function arcoTransversal(MP, cx, ax, z, H, n, w, d) {
    var p = [], i;
    for (i = 0; i <= n; i++) p.push([cx + ax.larg(H * i / n), MOLA + H * i / n, z]);
    for (i = n - 1; i >= 0; i--) p.push([cx - ax.larg(H * i / n), MOLA + H * i / n, z]);
    varrer(MP, p, perfilCostela(w, d), [cx, MOLA, z]);
  }
  function arcoLongitudinal(MP, x, zc, az, H, n, w, d) {
    var p = [], i;
    for (i = 0; i <= n; i++) p.push([x, MOLA + H * i / n, zc + az.larg(H * i / n)]);
    for (i = n - 1; i >= 0; i--) p.push([x, MOLA + H * i / n, zc - az.larg(H * i / n)]);
    varrer(MP, p, perfilCostela(w, d), [x, MOLA, zc]);
  }
  function Pfundo(s, y, d) { return [s, y, FUNDO_Z - d]; }

  function fazArquitetura(MB, MP) {
    BAIAS.forEach(function (b, ib) {
      var zc = (b[0] + b[1]) / 2, half = (b[1] - b[0]) / 2;
      var an = ogiva(half, NAVE_H), al = ogiva(half, LAT_H);
      // nave
      teia(MB, 0, ARCO_NAVE, zc, an, NAVE_H, 8);
      costelas(MP, 0, ARCO_NAVE, zc, an, NAVE_H, 8, 0.17, 0.36);
      arcoTransversal(MP, 0, ARCO_NAVE, b[0] + (ib ? 0 : 0.2), NAVE_H, 8, 0.3, 0.42);
      varrer(MP, [[0, MOLA + NAVE_H, b[0]], [0, MOLA + NAVE_H, b[1]]], perfilCostela(0.15, 0.28), function () { return [0, -1, 0]; });
      torno(MP, 8, [[0.05, -0.62], [0.3, -0.5], [0.46, -0.3], [0.4, 0]], 0, MOLA + NAVE_H, zc, {});
      [-1, 1].forEach(function (sx) {
        var cx = sx * LAT_CX;
        // naves laterais
        teia(MB, cx, ARCO_LAT, zc, al, LAT_H, 6);
        costelas(MP, cx, ARCO_LAT, zc, al, LAT_H, 6, 0.12, 0.24);
        arcoTransversal(MP, cx, ARCO_LAT, b[0] + (ib ? 0 : 0.15), LAT_H, 6, 0.2, 0.28);
        arcoLongitudinal(MP, sx * COL_X, zc, an, NAVE_H, 8, 0.2, 0.3);
        arcoLongitudinal(MP, sx * (COL_X - 0.02), zc, al, LAT_H, 7, 0.26, 0.28);
        // parede alta entre a arcada e a abobada
        folha(MB, 14, 4, function (u, v) {
          var o = -half * Math.cos(PI * u);
          return [sx * COL_X, MOLA + lerp(al.alt(o), an.alt(o) + 0.1, v), zc + o];
        }, { olha: [0, 12, zc], esc: 1 / 6, off: 0.2 * ib });
        folha(MP, 14, 1, function (u, v) {
          var o = -half * Math.cos(PI * u);
          return [sx * lerp(COL_X, 7.6, v), MOLA + al.alt(o), zc + o];
        }, { olha: [sx * 7.3, MOLA, zc], cor: 0.8 });
        // parede externa com arco ogival aberto para a lava
        var P = function (s, y, d) { return [sx * (PAREDE_X + d), y, s]; };
        var aberto = ib < 6;
        var vao = aberto ? { c: zc, a: VAO.a, y0: VAO.y0, y1: VAO.y1, h: VAO.h } : null;
        parede(MB, P, b[0], b[1], function (s) { return MOLA + al.alt(s - zc) + 0.15; }, vao, [0, 5, zc], ib * 0.31 + (sx > 0 ? 0.45 : 0));
        if (aberto) {
          var ct = contorno(zc, VAO.a, VAO.y0, VAO.y1, VAO.h, 7), alvo = P(zc, VAO.y1, 0);
          espessura(MP, P, ct, 1.1, P(zc, VAO.y1, 0.55));
          moldura(MP, P, ct, 0.27, -0.56, -0.2, alvo);
          moldura(MP, P, ct, 0.15, -0.15, 0.07, alvo, { off: 0.4 });
          bloco(MP, sx * (PAREDE_X + 0.2), VAO.y0 + 0.02, zc, 0.42, 0.07, VAO.a + 0.2, 0.03, { seg: [1, 1, 4] });
        }
      });
    });

    // meias-colunas das paredes, rodape e cantos do fundo
    var resp = [[0.46, 0], [0.46, 0.4], [0.46, 0.4], [0.36, 0.55], [0.3, 0.62], [0.3, 4], [0.29, 7.4], [0.29, 10.1], [0.29, 10.1], [0.36, 10.2], [0.32, 10.35], [0.46, 10.8], [0.46, 11]];
    [-1, 1].forEach(function (sx) {
      COLS_Z.forEach(function (z) { torno(MP, 10, resp, sx * 11.95, 0, z, { off: z * 0.13 }); });
      torno(MP, 12, resp.map(function (p) { return [p[0] * 1.5, p[1]]; }), sx * COL_X, 0, FUNDO_Z + 0.1, {});
      bloco(MP, sx * 11.95, 0.2, -0.5, 0.2, 0.2, 26.4, 0.05, { seg: [1, 1, 18] });
    });

    // parede do fundo
    var frente = [0, 7, 0];
    parede(MB, Pfundo, -COL_X, COL_X, function (s) { return MOLA + ARCO_NAVE.alt(s) + 0.15; },
      { c: 0, a: JAN.a, y0: JAN.y0, y1: JAN.y1, h: JAN.h }, frente, 0.12);
    [-1, 1].forEach(function (sx) {
      parede(MB, Pfundo, sx > 0 ? COL_X : -PAREDE_X, sx > 0 ? PAREDE_X : -COL_X,
        function (s) { return MOLA + ARCO_LAT.alt(Math.abs(s) - LAT_CX) + 0.15; }, null, [sx * 9.5, 7, 0], 0.37 * sx);
      arcoCego(MP, Pfundo, sx * 5.15, 0.8, 2.9, 8.6, 1.9, frente, 0.15);
      arcoCego(MP, Pfundo, sx * 9.6, 1.45, 0.9, 5.0, 2.6, [sx * 9.6, 5, 0], 0.2);
    });
    assar(MB);
    assar(MP);
  }

  // ==========================================================
  // JANELAO
  // ==========================================================
  function fazJanela() {
    var M = new Malha(), ct = contorno(0, JAN.a, JAN.y0, JAN.y1, JAN.h, 9), alvo = Pfundo(0, 9, 0), i, k;
    espessura(M, Pfundo, ct, 0.85, Pfundo(0, 9, 0.4));
    moldura(M, Pfundo, ct, 0.34, -0.62, -0.26, alvo);
    moldura(M, Pfundo, ct, 0.24, -0.2, 0.08, alvo, { off: 0.3 });
    bloco(M, 0, JAN.y0 - 0.1, FUNDO_Z + 0.05, JAN.a + 0.55, 0.12, 0.36, 0.05, { seg: [6, 1, 1], embaixo: true });
    var z = FUNDO_Z - 0.45, dir = [0, 0, 1];
    function pt(x, y) { return [x, y, z]; }
    function circ(cx, cy, r, n, esp, lados) {
      var p = [];
      for (var q = 0; q <= n; q++) {
        var t = (q % n) / n * PI * 2;
        p.push(pt(cx + Math.cos(t) * r, cy + Math.sin(t) * r));
      }
      barra(M, p, esp, dir, lados || 6);
    }
    [-1.1, 1.1].forEach(function (x) { barra(M, [pt(x, JAN.y0), pt(x, 6), pt(x, 9.1)], 0.11, dir); });
    [-2.2, 0, 2.2].forEach(function (x) {
      barra(M, contorno(x, 1.08, 8.8, 9, 1.9, 5).map(function (p) { return pt(p[0], p[1]); }), 0.09, dir);
    });
    [4.9, 6.9, 8.9].forEach(function (y) { barra(M, [pt(-JAN.a, y), pt(0, y), pt(JAN.a, y)], 0.045, dir, 4); });
    var my = JAN.y1 + 3;
    circ(0, my, 1.85, 32, 0.13);
    circ(0, my, 0.62, 16, 0.08);
    for (i = 0; i < 8; i++) {
      var a = (i + 0.5) / 8 * PI * 2, c = Math.cos(a), s = Math.sin(a);
      barra(M, [pt(c * 0.62, my + s * 0.62), pt(c * 1.85, my + s * 1.85)], 0.05, dir, 4);
      k = i / 8 * PI * 2;
      circ(Math.cos(k) * 1.3, my + Math.sin(k) * 1.3, 0.37, 10, 0.04, 4);
    }
    barra(M, [pt(0, 10.9), pt(0, my - 1.85)], 0.09, dir);
    [-1, 1].forEach(function (q) { barra(M, [pt(q * 2.2, 10.9), pt(q * 1.25, 11.94)], 0.08, dir); });
    assar(M);
    // rendilhado com um fio de luz de fora
    for (i = 0; i < M.p.length / 3; i++) if (M.p[i * 3 + 2] < FUNDO_Z - 0.2) M.l[i * 3 + 2] += 0.55;
    return M;
  }
  function fazVidro() {
    var M = new Malha(), ar = ogiva(JAN.a, JAN.h), H = JAN.y1 + JAN.h - JAN.y0;
    folha(M, 16, 4, function (u, v) {
      var s = -JAN.a * Math.cos(PI * u);
      return [s, lerp(JAN.y0, JAN.y1 + ar.alt(s), v), FUNDO_Z - 0.5];
    }, { olha: [0, 8, 0], uv: function (u, v, p) { return [p[0] / (2 * JAN.a) + 0.5, (p[1] - JAN.y0) / H]; } });
    return M;
  }

  // ==========================================================
  // TRONO VAZIO E DEGRAUS
  // ==========================================================
  function fazTrono() {
    var M = new Malha(), i;
    for (i = 0; i < 6; i++) {
      var zf = -19.6 - 0.62 * i, zt = -26.95;
      bloco(M, 0, 0.14 + 0.28 * i, (zf + zt) / 2, 7.4 - 0.5 * i, 0.14, (zf - zt) / 2, 0.035, {
        seg: [10, 1, 5], off: i * 0.37,
        cor: function (u, v, p) { return 0.82 + 0.18 * suave(zf - 0.7, zf - 0.1, p[2]); }
      });
    }
    var y = 1.68;
    bloco(M, 0, y + 0.14, -24.2, 1.75, 0.14, 1.3, 0.04, { seg: [3, 1, 2], off: 0.2 });
    bloco(M, 0, 2.45, -24.25, 0.92, 0.5, 0.95, 0.05, { seg: [2, 2, 2], cor: 0.86 });
    bloco(M, 0, 3.04, -24.2, 0.98, 0.09, 1.04, 0.035, { seg: [2, 1, 2], embaixo: true, off: 0.6 });
    [-1, 1].forEach(function (s) {
      bloco(M, s * 1.1, 2.95, -24.2, 0.17, 1.0, 0.86, 0.04, { seg: [1, 2, 2], off: 0.3 });
      bloco(M, s * 1.1, 4.03, -24.18, 0.24, 0.09, 0.98, 0.035, { seg: [1, 1, 2], embaixo: true });
      torno(M, 8, [[0.2, 0], [0.24, 0.12], [0.13, 0.2], [0.13, 0.2], [0.2, 0.32], [0.02, 0.8]], s * 1.1, 4.12, -23.42, { giro: PI / 8 });
      // pilares do espaldar com pinaculo
      torno(M, 8, [[0.31, 0], [0.31, 0.3], [0.31, 0.3], [0.21, 0.42], [0.2, 2.6], [0.2, 2.6], [0.26, 2.7], [0.2, 2.8], [0.19, 5.6], [0.19, 5.6], [0.3, 5.75], [0.3, 5.95], [0.3, 5.95], [0.19, 6.05], [0.12, 6.7], [0.17, 6.78], [0.02, 7.45]],
        s * 1.42, y, -25.05, { giro: PI / 8 });
    });
    // espaldar ogival
    var P = function (a, b, d) { return [a, b, -24.95 - d]; };
    var A = 1.15, Y0 = 1.96, Y1 = 7.1, H = 2.1, ar = ogiva(A, H), ct = contorno(0, A, Y0, Y1, H, 7), frente = [0, 5, 0];
    folha(M, 12, 10, function (u, v) {
      var s = -A * Math.cos(PI * u);
      return P(s, lerp(Y0, Y1 + ar.alt(s), v), 0);
    }, { olha: frente, cor: 0.72 });
    folha(M, ct.length - 1, 1, function (u, v) {
      var p = ct[Math.round(u * (ct.length - 1))];
      return P(p[0], p[1], 0.5 * v);
    }, { olha: function (p) { return [p[0], p[1] - 5, 0]; } });
    moldura(M, P, ct, 0.2, -0.16, 0.14, P(0, 6, 0));
    [-0.62, 0, 0.62].forEach(function (x) {
      var alto = x ? 0 : 0.7;
      arcoCego(M, P, x, 0.23, 3.4, 6.4 + alto, 0.75, frente, 0.06, {
        fundo: 0.5, luz: function (u, v) { return [0, 1.5 * (1 - v * 0.8), 0]; }
      });
    });
    for (i = 3; i < ct.length - 3; i++) {
      if (i === (ct.length - 1) / 2) continue;
      var p = ct[i], d = norm3([p[0], (p[1] - 6.6) * 0.5, 0]);
      bloco(M, p[0] + d[0] * 0.2, p[1] + d[1] * 0.2, -25.02, 0.075, 0.1, 0.085, 0.035, { embaixo: true });
    }
    torno(M, 8, [[0.16, 0], [0.2, 0.12], [0.1, 0.24], [0.1, 0.24], [0.21, 0.42], [0.08, 0.6], [0.015, 1.05]], 0, 9.15, -25.05, { giro: PI / 8 });
    assar(M);
    return M;
  }

  // ==========================================================
  // LUSTRES, CORRENTES, VELAS E CHAMAS
  // ==========================================================
  var VELAS_LOCAL = [];
  (function () {
    var i, a;
    for (i = 0; i < 8; i++) { a = (i + 0.5) / 8 * PI * 2; VELAS_LOCAL.push([Math.cos(a) * 0.93, 0, Math.sin(a) * 0.93]); }
    for (i = 0; i < 4; i++) { a = i / 4 * PI * 2; VELAS_LOCAL.push([Math.cos(a) * 0.46, 0.05, Math.sin(a) * 0.46]); }
  })();
  function fazLustre() {
    var M = new Malha(), i;
    function anel(r, y, n, w, h) {
      var p = [];
      for (var k = 0; k <= n; k++) { var t = (k % n) / n * PI * 2; p.push([Math.cos(t) * r, y, Math.sin(t) * r]); }
      varrer(M, p, [[-h, -w], [h, -w], [h, w], [-h, w], [-h, -w]], [0, y, 0]);
    }
    anel(0.93, -0.27, 28, 0.03, 0.075);
    anel(0.93, -0.13, 28, 0.018, 0.018);
    anel(0.46, -0.2, 18, 0.024, 0.045);
    for (i = 0; i < 8; i++) {
      var a = (i + 0.5) / 8 * PI * 2, c = Math.cos(a), s = Math.sin(a), p = [];
      [[0.05, -0.7], [0.24, -0.98], [0.52, -1.0], [0.78, -0.72], [0.93, -0.28]].forEach(function (q) { p.push([c * q[0], q[1], s * q[0]]); });
      barra(M, p, 0.024, [0, 1, 0], 4);
      var b = i / 8 * PI * 2;
      torno(M, 4, [[0.02, -0.24], [0.045, -0.08], [0.002, 0.16]], Math.cos(b) * 0.93, 0, Math.sin(b) * 0.93, {});
    }
    for (i = 0; i < 4; i++) {
      var e = i / 4 * PI * 2, ce = Math.cos(e), se = Math.sin(e);
      barra(M, [[ce * 0.05, -0.42, se * 0.05], [ce * 0.46, -0.2, se * 0.46]], 0.02, [0, 1, 0], 4);
      var f = (i + 0.5) / 4 * PI * 2 + PI / 8;
      barra(M, [[Math.cos(f) * 0.93, -0.2, Math.sin(f) * 0.93], [Math.cos(f) * 0.05, 1.75, Math.sin(f) * 0.05]], 0.014, [0, 1, 0], 4);
    }
    VELAS_LOCAL.forEach(function (v) {
      torno(M, 6, [[0.02, -0.26], [0.05, -0.12], [0.12, -0.03], [0.125, 0.015], [0.03, 0.005]], v[0], v[1], v[2], {});
    });
    torno(M, 8, [[0.004, -2.4], [0.05, -2.0], [0.02, -1.86], [0.12, -1.55], [0.14, -1.35], [0.05, -1.15], [0.05, -0.8], [0.1, -0.6], [0.05, -0.4], [0.035, 0.7], [0.08, 0.85], [0.035, 1.0], [0.035, 1.7], [0.09, 1.8], [0.03, 1.95]], 0, 0, 0, {});
    for (i = 0; i < M.p.length / 3; i++) {
      var x = M.p[i * 3], y = M.p[i * 3 + 1], z = M.p[i * 3 + 2], r = Math.sqrt(x * x + z * z) - 0.8;
      M.l[i * 3] = 0.45 + 2.2 * Math.exp(-(r * r + (y - 0.15) * (y - 0.15)) * 1.6);
      M.l[i * 3 + 1] = 0.25 * suave(0, 1, -M.n[i * 3 + 1]);
    }
    return M;
  }
  function fazElo() {
    var M = new Malha(), p = [], k;
    for (k = 0; k <= 6; k++) { var t = (k % 6) / 6 * PI * 2; p.push([Math.cos(t) * 0.085, Math.sin(t) * 0.2, 0]); }
    barra(M, p, 0.022, [0, 0, 1], 3, { luz: [0.5, 0, 0] });
    return M;
  }
  function fazVela() {
    var M = new Malha();
    torno(M, 7, [[0.056, 0], [0.05, 0.12], [0.05, 0.38], [0.058, 0.43], [0.045, 0.5], [0.004, 0.46]], 0, 0, 0, {
      cor: function (u, v) { return 0.85 + 0.15 * v; },
      luz: function (u, v) { return [0.3 + 1.35 * v * v, 0, 0]; }
    });
    return M;
  }
  function fazChama() {
    var M = new Malha();
    var cores = [[0.1, 0.12, 0.3], [0.5, 0.3, 0.18], [1, 0.66, 0.26], [1, 0.6, 0.2], [0.9, 0.36, 0.08], [0.4, 0.1, 0.02]];
    torno(M, 6, [[0.004, 0], [0.034, 0.05], [0.05, 0.12], [0.036, 0.22], [0.014, 0.33], [0.002, 0.4]], 0, 0, 0, {
      cor: function (u, v) { return cores[Math.round(v * 5)]; }
    });
    return M;
  }

  // ==========================================================
  // EXTERIOR
  // ==========================================================
  function altTerreno(x, z) {
    var d = trava((-29 - z) / 121, 0, 1), ax = Math.abs(x);
    var y = lerp(-4, 8, suave(0.05, 0.6, d));
    y += 2.0 * Math.sin(x * 0.19 + z * 0.08) * Math.sin(z * 0.13 - x * 0.06) * suave(0, 0.2, d);
    y += suave(18, 80, ax) * suave(0.12, 0.7, d) * (13 + 5 * Math.sin(x * 0.31 + z * 0.1));
    return y + 3 * Math.exp(-(x * x / 900 + (z + 88) * (z + 88) / 700));
  }
  function fazTerreno() {
    var M = new Malha();
    folha(M, 52, 32, function (u, v) {
      var x = lerp(-90, 90, u), z = lerp(-29, -150, v);
      return [x, altTerreno(x, z), z];
    }, {
      olha: function () { return [0, 1, 0]; },
      uv: function (u, v, p) { return [p[0] / 15, p[2] / 15 + p[1] / 22]; },
      cor: function (u, v, p) {
        var vale = 1 - suave(4, 20, p[1]);
        return [0.65 + 0.6 * vale, 0.55 + 0.45 * vale, 0.5 + 0.35 * vale];
      }
    });
    return M;
  }
  var TORRES = [
    // x, z, raio, altura, telhado
    [0, -92, 5.0, 31, 12.5], [-8.6, -84, 2.7, 21, 9], [8.2, -86, 2.9, 18, 10], [-5.4, -72, 1.8, 11, 6],
    [6.0, -70, 1.8, 10, 6.5], [-14, -90, 3.1, 16, 8], [14.5, -93, 3.3, 24, 10], [-24, -98, 3.5, 20, 9],
    [24, -100, 3.3, 15, 8], [-34, -105, 3.6, 13, 8], [31, -107, 3.2, 18, 9], [-41.5, -109, 3.0, 9, 7]
  ];
  function corCastelo(y0) {
    return function (u, v, p) {
      var t = suave(0, 24, p[1] - y0), lado = 0.75 + 0.35 * Math.abs(Math.sin(u * PI * 2 + 0.6));
      return [lerp(0.12, 0.011, t) * lado, lerp(0.028, 0.005, t) * lado, lerp(0.013, 0.006, t) * lado];
    };
  }
  function fazCastelo() {
    var M = new Malha(), i, k;
    TORRES.forEach(function (t) {
      var r = t[2], h = t[3], y0 = altTerreno(t[0], t[1]) - 2, cor = corCastelo(y0);
      torno(M, 8, [[r * 1.15, 0], [r, h * 0.16], [r * 0.95, h * 0.84], [r * 0.95, h * 0.84], [r * 1.2, h * 0.9], [r * 1.2, h], [r * 1.2, h], [r * 1.32, h], [r * 0.5, h + t[4] * 0.45], [0.02, h + t[4]]], t[0], y0, t[1], { giro: PI / 8, cor: cor });
      for (k = 0; k < 4; k++) {
        var a = (k + 0.5) / 4 * PI * 2;
        torno(M, 4, [[r * 0.16, h * 0.86], [r * 0.16, h * 1.06], [r * 0.22, h * 1.06], [0.01, h * 1.06 + t[4] * 0.32]], t[0] + Math.cos(a) * r * 1.22, y0, t[1] + Math.sin(a) * r * 1.22, { cor: cor });
      }
    });
    // muralhas com ameias
    [[-14, -5.4, -76, 7], [5.6, 14.5, -78, 7], [-6, 6.5, -80, 12], [-24, -13, -92, 9], [13, 24, -95, 9], [-41, -23, -103, 7], [23, 31, -103, 8]].forEach(function (m) {
      var cx = (m[0] + m[1]) / 2, y0 = altTerreno(cx, m[2]) - 3, hx = (m[1] - m[0]) / 2, h = m[3] / 2 + 1.5;
      bloco(M, cx, y0 + h, m[2], hx, h, 0.8, 0, { cor: corCastelo(y0) });
      var n = Math.max(3, Math.round(hx * 0.9));
      for (i = 0; i < n; i++) bloco(M, lerp(m[0], m[1], (i + 0.5) / n), y0 + h * 2 + 0.45, m[2] + 0.5, 0.55, 0.45, 0.25, 0, { cor: corCastelo(y0) });
    });
    return M;
  }

  // ==========================================================
  // CENARIO
  // ==========================================================
  function createHadesCastleStage(T) {
    var root = new T.Group();
    root.name = 'hades-castle';
    root.userData.stage = HADES_CASTLE_STAGE;

    var G = {};
    ['Piso_Pedra', 'Piso_Lava', 'Colunas', 'Paredes_Abobada', 'Janela_Moldura', 'Janela_Vidro', 'Trono_Degraus',
      'Lustres_Ferro', 'Velas', 'Chamas', 'Brasas', 'Exterior_Terreno_Lava', 'Castelo_Distante', 'Castelo_Janelas',
      'fx_brilho_lava'].forEach(function (nome) {
      var g = new T.Group();
      g.name = nome;
      root.add(g);
      G[nome] = g;
    });

    // ---------- texturas compartilhadas ----------
    var cPedra = telaPedra();
    var tPedra = textura(T, cPedra, true);
    var tNormal = textura(T, telaNormal(cPedra, 512, 3.2), true, true);
    var tBlocos = textura(T, telaBlocos(cPedra), true);
    var tLava = textura(T, telaLava(false), true);
    var tTerreno = textura(T, telaLava(true), true);
    var tHalo = textura(T, telaHalo());

    // ---------- luz animada compartilhada ----------
    var U = { vela: { value: new T.Color() }, lava: { value: new T.Color() }, arco: { value: new T.Color() } };
    function comLuz(mat) {
      mat.onBeforeCompile = function (sh) {
        sh.uniforms.uVela = U.vela;
        sh.uniforms.uLava = U.lava;
        sh.uniforms.uArco = U.arco;
        sh.vertexShader = 'attribute vec3 aLuz;\nvarying vec3 vLuz;\n' +
          sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLuz = aLuz;');
        sh.fragmentShader = 'uniform vec3 uVela;\nuniform vec3 uLava;\nuniform vec3 uArco;\nvarying vec3 vLuz;\n' +
          sh.fragmentShader.replace('#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * (uVela * vLuz.x + uLava * vLuz.y + uArco * vLuz.z);');
      };
      mat.customProgramCacheKey = function () { return 'hades-luz-v1'; };
      mat.dithering = true;
      return mat;
    }
    var mPedra = comLuz(new T.MeshLambertMaterial({ map: tPedra, vertexColors: true }));
    var mBlocos = comLuz(new T.MeshLambertMaterial({ map: tBlocos, vertexColors: true }));
    var mPiso = comLuz(new T.MeshStandardMaterial({ map: tPedra, normalMap: tNormal, roughness: 0.66, metalness: 0, vertexColors: true }));
    var mFerro = comLuz(new T.MeshPhongMaterial({ color: 0x4a3a34, specular: 0x6a4a34, shininess: 26, vertexColors: true }));
    var mCera = comLuz(new T.MeshLambertMaterial({ color: 0xd8c29a, vertexColors: true }));

    function geo(M) {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(M.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(M.n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(M.u, 2));
      g.setAttribute('color', new T.Float32BufferAttribute(M.c, 3));
      g.setAttribute('aLuz', new T.Float32BufferAttribute(M.l, 3));
      g.setIndex(M.i);
      return g;
    }
    function por(grupo, M, mat, ordem) {
      var m = new T.Mesh(geo(M), mat);
      m.name = grupo + '_malha';
      m.castShadow = false;
      m.receiveShadow = false;
      if (ordem) m.renderOrder = ordem;
      G[grupo].add(m);
      return m;
    }
    function instancias(grupo, M, mat, n, ordem) {
      var m = new T.InstancedMesh(geo(M), mat, n);
      m.name = grupo + '_inst';
      m.frustumCulled = false;
      if (ordem) m.renderOrder = ordem;
      G[grupo].add(m);
      return m;
    }
    function aditivo(extra) {
      var o = { transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false };
      for (var k in extra) o[k] = extra[k];
      return o;
    }

    var mat4 = new T.Matrix4(), cor = new T.Color(), rnd = sorteio(2026), i, k;

    // ---------- piso ----------
    por('Piso_Pedra', fazPiso(), mPiso).receiveShadow = true;
    var ML = new Malha();
    folha(ML, 1, 1, function (u, v) { return [lerp(-12, 12, u), -0.1, lerp(-27, 26, v)]; }, {
      olha: function () { return [0, 1, 0]; }, esc: 1 / 4.2
    });
    var mLava = new T.MeshBasicMaterial({ map: tLava });
    por('Piso_Lava', ML, mLava);

    // oclusao de contato no pe das colunas, degraus e paredes
    var MO = new Malha();
    function mancha(x, z, hx, hz) {
      folha(MO, 1, 1, function (u, v) { return [x + lerp(-hx, hx, u), 0.006, z + lerp(-hz, hz, v)]; }, {
        olha: function () { return [0, 1, 0]; }, uv: function (u, v) { return [u, v]; }
      });
    }
    [-1, 1].forEach(function (s) {
      COLS_Z.forEach(function (z) { mancha(s * COL_X, z, 2.2, 2.2); });
      mancha(s * 11.9, -1, 1.5, 31);
    });
    mancha(0, -19.7, 9.6, 1.6);
    por('Piso_Pedra', MO, new T.MeshBasicMaterial({
      map: tHalo, color: 0x000000, transparent: true, opacity: 0.9, depthWrite: false, fog: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    }), -12);

    // ---------- colunas ----------
    var colunas = instancias('Colunas', fazColuna(), mPedra, 12);
    COLS_Z.forEach(function (z, n) {
      [1, -1].forEach(function (s, q) {
        var id = n * 2 + q, t = 0.9 + rnd() * 0.2;
        mat4.makeRotationY(s > 0 ? 0 : PI);
        mat4.setPosition(s * COL_X, 0, z);
        colunas.setMatrixAt(id, mat4);
        cor.setRGB(t * 1.02, t, t * 0.97);
        colunas.setColorAt(id, cor);
      });
    });

    // ---------- arquitetura, janelao e trono ----------
    var MB = new Malha(), MP = new Malha();
    fazArquitetura(MB, MP);
    por('Paredes_Abobada', MB, mBlocos);
    por('Paredes_Abobada', MP, mPedra);
    por('Janela_Moldura', fazJanela(), mPedra);
    por('Janela_Vidro', fazVidro(), new T.MeshBasicMaterial({
      map: textura(T, telaVidro()), transparent: true, depthWrite: false, fog: false, side: T.DoubleSide
    }), -10);
    por('Trono_Degraus', fazTrono(), mPedra);

    // ---------- lustres e correntes ----------
    var lustres = instancias('Lustres_Ferro', fazLustre(), mFerro, 6), elos = [];
    LUSTRES.forEach(function (l, n) {
      mat4.identity();
      mat4.setPosition(l[0], LUSTRE_Y, l[1]);
      lustres.setMatrixAt(n, mat4);
      var topo = tetoNave(l[0], l[1]);
      for (var y = LUSTRE_Y + 2.08, q = 0; y < topo + 0.1; y += 0.33, q++) elos.push([l[0], y, l[1], q % 2 ? PI / 2 : 0]);
    });
    var corrente = instancias('Lustres_Ferro', fazElo(), mFerro, elos.length);
    elos.forEach(function (e, n) {
      mat4.makeRotationY(e[3]);
      mat4.setPosition(e[0], e[1], e[2]);
      corrente.setMatrixAt(n, mat4);
    });

    // ---------- velas, chamas e halos ----------
    var NV = LUSTRES.length * VELAS_LOCAL.length;
    var velas = instancias('Velas', fazVela(), mCera, NV);
    var chamas = instancias('Chamas', fazChama(), new T.MeshBasicMaterial(aditivo({ vertexColors: true })), NV, -6);
    if (chamas.instanceMatrix.setUsage) chamas.instanceMatrix.setUsage(T.DynamicDrawUsage);
    var fogo = [], hPos = new Float32Array(NV * 3), hCor = new Float32Array(NV * 3);
    LUSTRES.forEach(function (l, n) {
      VELAS_LOCAL.forEach(function (v, q) {
        var id = n * VELAS_LOCAL.length + q, sy = 0.76 + rnd() * 0.24;
        var x = l[0] + v[0], y = LUSTRE_Y + v[1], z = l[1] + v[2];
        mat4.makeScale(1, sy, 1);
        mat4.setPosition(x, y, z);
        velas.setMatrixAt(id, mat4);
        fogo.push({ x: x, y: y + 0.47 * sy, z: z, f: rnd() * 60, e: 0.9 + rnd() * 0.25 });
        hPos[id * 3] = x; hPos[id * 3 + 1] = y + 0.47 * sy + 0.15; hPos[id * 3 + 2] = z;
      });
    });
    function pontos(grupo, pos, cores, tam, ordem) {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setAttribute('color', new T.BufferAttribute(cores, 3));
      var p = new T.Points(g, new T.PointsMaterial(aditivo({ size: tam, map: tHalo, vertexColors: true, sizeAttenuation: true })));
      p.frustumCulled = false;
      p.renderOrder = ordem;
      G[grupo].add(p);
      return p;
    }
    var halos = pontos('Chamas', hPos, hCor, 1.5, -7);
    var gPos = new Float32Array(18), gCor = new Float32Array(18);
    LUSTRES.forEach(function (l, n) {
      gPos[n * 3] = l[0]; gPos[n * 3 + 1] = LUSTRE_Y + 0.5; gPos[n * 3 + 2] = l[1];
      gCor[n * 3] = 0.15 * AJUSTE.halo; gCor[n * 3 + 1] = 0.072 * AJUSTE.halo; gCor[n * 3 + 2] = 0.024 * AJUSTE.halo;
    });
    var halosG = pontos('Chamas', gPos, gCor, 8, -8);

    // ---------- brasas e poeira quente (um draw so) ----------
    var NB = 120, NP = 50, NT = NB + NP, bras = [];
    var bPos = new Float32Array(NT * 3), bCor = new Float32Array(NT * 3);
    for (i = 0; i < NT; i++) {
      var po = i >= NB, bz = lerp(-24.7, 2.2, rnd()), bx = lerp(-11, 11, rnd());
      // corredor da luta livre: perto da arena so nas laterais
      if (bz > -4 && Math.abs(bx) < 6.4) bx = (bx < 0 ? -1 : 1) * lerp(6.4, 11, rnd());
      bras.push({
        x: bx, z: bz, f: rnd(), c: po ? 1 : 1 + Math.floor(rnd() * 3), h: po ? 9 : 8 + rnd() * 8,
        a: 0.15 + rnd() * 0.5, w: (2 + Math.floor(rnd() * 5)) * PI * 2 / 44, q: rnd() * 6.28,
        r: po ? 0.1 : 0.75 + rnd() * 0.5, g: po ? 0.06 : 0.34 + rnd() * 0.22, b: po ? 0.035 : 0.06 + rnd() * 0.08
      });
    }
    var brasas = pontos('Brasas', bPos, bCor, 0.17, -5);

    // ---------- exterior ----------
    var MC = new Malha();
    folha(MC, 1, 1, function (u, v) { return [lerp(-130, 130, u), lerp(-6, 88, v), -152]; }, {
      olha: [0, 10, 0], uv: function (u, v) { return [u, v]; }
    });
    por('Exterior_Terreno_Lava', MC, new T.MeshBasicMaterial({ map: textura(T, pintarCeu(1024, 512, true)), fog: false }));
    var mTerreno = new T.MeshBasicMaterial({ map: tTerreno, vertexColors: true, fog: false });
    por('Exterior_Terreno_Lava', fazTerreno(), mTerreno);

    // mundo de lava atras dos arcos laterais
    var MR = new Malha(), cam = [[17.5, 27], [17.5, -26], [16.8, -30], [14.8, -32.6], [12.2, -33.6]], acum = [0];
    for (i = 1; i < cam.length; i++) {
      acum.push(acum[i - 1] + Math.sqrt(Math.pow(cam[i][0] - cam[i - 1][0], 2) + Math.pow(cam[i][1] - cam[i - 1][1], 2)));
    }
    [-1, 1].forEach(function (s) {
      folha(MR, 4, 1, function (u, v) {
        var p = cam[Math.round(u * 4)];
        return [s * p[0], lerp(-5, 15, v), p[1]];
      }, {
        olha: [0, 5, 0],
        uv: function (u, v) { var t = acum[Math.round(u * 4)] / acum[4]; return [s > 0 ? t : 1 - t, v]; }
      });
    });
    var mPanorama = new T.MeshBasicMaterial({ map: textura(T, telaPanorama()), fog: false });
    por('Exterior_Terreno_Lava', MR, mPanorama);

    por('Castelo_Distante', fazCastelo(), new T.MeshBasicMaterial({ vertexColors: true, fog: false }));
    var jan = [];
    TORRES.forEach(function (t) {
      var n = 4 + Math.round(t[3] / 5), y0 = altTerreno(t[0], t[1]) - 2;
      for (var q = 0; q < n; q++) {
        var a = (rnd() * 2 - 1) * 0.85, r = t[2] + 0.08;
        jan.push({
          x: t[0] + Math.sin(a) * r, y: y0 + t[3] * lerp(0.24, 0.8, (q + rnd() * 0.7) / n), z: t[1] + Math.cos(a) * r,
          a: a, e: 0.85 + rnd() * 0.5, f: rnd() * 40, b: 0.55 + rnd() * 0.45
        });
      }
    });
    var MJ = new Malha(), arJ = ogiva(0.32, 0.5);
    folha(MJ, 4, 1, function (u, v) {
      var s = -0.32 * Math.cos(PI * u);
      return [s, lerp(-0.6, 0.35 + arJ.alt(s), v), 0];
    }, { olha: [0, 0, 5] });
    var janelas = instancias('Castelo_Janelas', MJ, new T.MeshBasicMaterial({ fog: false, side: T.DoubleSide }), jan.length);
    jan.forEach(function (j, n) {
      mat4.makeRotationY(j.a);
      mat4.scale(new T.Vector3(j.e, j.e, j.e));
      mat4.setPosition(j.x, j.y, j.z);
      janelas.setMatrixAt(n, mat4);
      cor.setRGB(1, 0.2, 0.06);
      janelas.setColorAt(n, cor);
    });

    // ---------- calor dos arcos e contraluz do janelao ----------
    var MF = new Malha();
    BAIAS.slice(0, 6).forEach(function (b) {
      var zc = (b[0] + b[1]) / 2;
      [-1, 1].forEach(function (s) {
        [[11.45, 2.7, 8.2, 0.2], [9.9, 3.5, 7.2, 0.085]].forEach(function (c) {
          folha(MF, 8, 6, function (u, v) { return [s * c[0], 0.05 + c[2] * v, zc + c[1] * (2 * u - 1)]; }, {
            olha: [0, 4, zc],
            cor: function (u, v) {
              var q = c[3] * Math.pow(Math.max(0, Math.sin(PI * u)), 1.5) * Math.pow(1 - v, 0.9) * suave(-0.15, 0.2, v);
              return [q, q * 0.25, q * 0.06];
            }
          });
        });
      });
    });
    folha(MF, 10, 10, function (u, v) { return [6.4 * (2 * u - 1), 8.4 + 8 * (2 * v - 1), -26.4]; }, {
      olha: [0, 8, 0],
      cor: function (u, v) {
        var a = 2 * u - 1, b = 2 * v - 1, q = Math.max(0, 1 - a * a - b * b);
        q = q * q * 0.1;
        return [q, q * 0.36, q * 0.2];
      }
    });
    var mBrilho = new T.MeshBasicMaterial(aditivo({ vertexColors: true, side: T.DoubleSide }));
    por('fx_brilho_lava', MF, mBrilho, -9);

    // ---------- marcadores de gameplay ----------
    var markers = {
      spawn_P1: [-1.35, 0, 0],
      spawn_P2: [1.35, 0, 0],
      limite_esquerdo: [-6.0, 0, 0],
      limite_direito: [6.0, 0, 0],
      trono: [0, 0, -23],
      janelao_fundo: [0, 10, -27.5],
      camera_luta_2_5D: [0, 1.45, 5.4]
    };
    Object.keys(markers).forEach(function (nome) {
      var m = new T.Object3D();
      m.name = nome;
      m.position.set(markers[nome][0], markers[nome][1], markers[nome][2]);
      root.add(m);
    });

    // ---------- animacao ----------
    var passoJanela = -1;
    root.userData.update = function (tSegundos) {
      var t = +tSegundos || 0, n, q, f;

      var pv = (0.965 + 0.02 * Math.sin(t * 7.3) + 0.015 * Math.sin(t * 11.9 + 2)) * AJUSTE.vela;
      var pl = (0.9 + 0.075 * Math.sin(t * 1.1) + 0.03 * Math.sin(t * 2.7 + 1)) * AJUSTE.lava;
      var pa = (0.94 + 0.06 * Math.sin(t * 0.42)) * AJUSTE.arco;
      U.vela.value.setRGB(1.0 * pv, 0.6 * pv, 0.3 * pv);
      U.lava.value.setRGB(1.0 * pl, 0.28 * pl, 0.07 * pl);
      U.arco.value.setRGB(1.0 * pa, 0.23 * pa, 0.06 * pa);

      mLava.color.setRGB(pl, pl, pl);
      tLava.offset.set((t * 0.006) % 1, (t * 0.011) % 1);
      mTerreno.color.setRGB(pl, pl, pl);
      mPanorama.color.setRGB(pa * 0.95, pa * 0.95, pa * 0.95);
      mBrilho.color.setRGB(pa, pa, pa);

      // chamas: escala e inclinacao direto na matriz
      var m = chamas.instanceMatrix.array;
      for (n = 0; n < NV; n++) {
        f = fogo[n];
        var s = t + f.f;
        var tr = 0.5 * Math.sin(s * 9.1) + 0.3 * Math.sin(s * 15.7 + 1.1) + 0.2 * Math.sin(s * 23.3);
        var lx = f.e * (1 - 0.08 * tr), ly = f.e * (1.06 + 0.16 * tr);
        q = n * 16;
        m[q] = lx; m[q + 1] = 0; m[q + 2] = 0; m[q + 3] = 0;
        m[q + 4] = 0.16 * Math.sin(s * 2.3) + 0.07 * tr; m[q + 5] = ly; m[q + 6] = 0.13 * Math.sin(s * 1.9 + 2); m[q + 7] = 0;
        m[q + 8] = 0; m[q + 9] = 0; m[q + 10] = lx; m[q + 11] = 0;
        m[q + 12] = f.x; m[q + 13] = f.y; m[q + 14] = f.z; m[q + 15] = 1;
        var b = (0.27 + 0.045 * tr) * AJUSTE.halo;
        hCor[n * 3] = b; hCor[n * 3 + 1] = b * 0.52; hCor[n * 3 + 2] = b * 0.18;
      }
      chamas.instanceMatrix.needsUpdate = true;
      halos.geometry.attributes.color.needsUpdate = true;
      halosG.material.color.setRGB(pv, pv, pv);

      // brasas: ciclo exato de 44 s
      for (n = 0; n < NT; n++) {
        f = bras[n];
        var fr = (f.f + t * f.c / 44) % 1;
        if (fr < 0) fr += 1;
        q = n * 3;
        bPos[q] = f.x + Math.sin(t * f.w + f.q) * f.a;
        bPos[q + 1] = 0.1 + fr * f.h;
        bPos[q + 2] = f.z + Math.cos(t * f.w + f.q * 1.7) * f.a * 0.6;
        var br = Math.sin(PI * fr) * (0.82 + 0.18 * Math.sin(t * 5 + f.q * 9)) * AJUSTE.brasas;
        bCor[q] = f.r * br; bCor[q + 1] = f.g * br; bCor[q + 2] = f.b * br;
      }
      brasas.geometry.attributes.position.needsUpdate = true;
      brasas.geometry.attributes.color.needsUpdate = true;

      // janelinhas distantes: 8 atualizacoes por segundo bastam
      var passo = Math.floor(t * 8);
      if (passo !== passoJanela) {
        passoJanela = passo;
        var c = janelas.instanceColor.array;
        for (n = 0; n < jan.length; n++) {
          f = jan[n];
          var v = f.b * (0.8 + 0.14 * Math.sin(t * 1.3 + f.f) + 0.08 * Math.sin(t * 3.7 + f.f * 2.1));
          c[n * 3] = v; c[n * 3 + 1] = v * 0.17; c[n * 3 + 2] = v * 0.05;
        }
        janelas.instanceColor.needsUpdate = true;
      }
    };
    root.userData.update(0);

    // opcional: libera a memoria ao trocar de cenario
    root.userData.dispose = function () {
      root.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          ['map', 'normalMap'].forEach(function (k2) { if (o.material[k2]) o.material[k2].dispose(); });
          o.material.dispose();
        }
      });
    };

    return root;
  }

  // Trevas avermelhadas com o calor da lava subindo de baixo
  function hadesCastleSkyTexture(T) {
    return textura(T, pintarCeu(512, 512, false));
  }

  global.HADES_CASTLE_STAGE = HADES_CASTLE_STAGE;
  global.HADES_STAGE = HADES_CASTLE_STAGE; // alias do nome interno atual do jogo
  global.createHadesCastleStage = createHadesCastleStage;
  global.hadesCastleSkyTexture = hadesCastleSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      HADES_CASTLE_STAGE: HADES_CASTLE_STAGE,
      HADES_STAGE: HADES_CASTLE_STAGE,
      createHadesCastleStage: createHadesCastleStage,
      hadesCastleSkyTexture: hadesCastleSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);