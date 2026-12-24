// ============================================================
// CRYSTAL DIMENSION - cenario procedural completo
// Gods X Gods: Eternal War
//
// Tudo em codigo: sem GLB, sem import, sem arquivo externo.
// - luz das rochas assada nos vertices (custo minimo no celular)
// - geometria mesclada por material (cerca de 15 draw calls)
// - nenhuma luz pontual: so as luzes do palco
// - animacao inteira na GPU, por um unico uniform de tempo
// - transparencias com renderOrder negativo e sem depthWrite
//
// AJUSTE RAPIDO: CRYSTAL_DIMENSION_STAGE.glow (1.0 = padrao)
// controla cristais, portal, veios, brilhos e particulas.
// ============================================================
(function (global) {
  'use strict';

  var CRYSTAL_DIMENSION_STAGE = {
    id: 'dimensao-cristal',
    name: 'Crystal Dimension',
    music: 'assets/dimensao-cristal-musica.mp3',
    groundY: 0,
    background: { top: '#150f33', middle: '#4d2a7d', bottom: '#251a4e' },
    fog: { color: 0x251a4e, near: 24, far: 260 },
    fogIntro: { near: 32, far: 340 },
    lights: {
      hemiSky: 0x9a7bff, hemiGround: 0x24163f, hemiIntensity: 1.0,
      sunColor: 0xd9ccff, sunIntensity: 1.35, sunPosition: [0, 18, -14],
      rimColor: 0x7df0ff, rimIntensity: 0.75
    },
    exposure: 1.0,
    glow: 1.0,
    cineDuration: 7.6,
    cineShots: [
      [[-9, 5.2, 13], [0, 30, -70]],        // ceu em espiral e auroras
      [[11, 4.2, 10], [-4, 11, -71.6]],     // portal e montanhas
      [[-5.5, 2.6, 8.2], [7, 4, -26]],      // cristais gigantes
      [[0, 1.45, 5.4], [0, 0.92, 0]]        // enquadramento da luta
    ]
  };

  // ----------------------------------------------------------
  // Utilitarios
  // ----------------------------------------------------------
  var TAU = Math.PI * 2;

  function sorteador(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function limitar(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function suave(a, b, x) {
    var t = limitar((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function mix(a, b, t) { return a + (b - a) * t; }
  function mix3(a, b, t) {
    return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  }
  function cruz(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function unit(a) {
    var l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }
  function normalTri(a, b, c) {
    return cruz(
      [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    );
  }

  // Ruido de valor que fecha nas bordas (textura sem emenda)
  function criarRuido(seed) {
    var rg = sorteador(seed);
    var tab = new Float32Array(4096);
    for (var i = 0; i < 4096; i++) tab[i] = rg();
    function valor(x, y, per, off) {
      var xi = Math.floor(x), yi = Math.floor(y);
      var fx = x - xi, fy = y - yi;
      fx = fx * fx * (3 - 2 * fx);
      fy = fy * fy * (3 - 2 * fy);
      var x0 = ((xi % per) + per) % per, x1 = (x0 + 1) % per;
      var y0 = ((yi % per) + per) % per, y1 = (y0 + 1) % per;
      var o = off * 977;
      var a = tab[(y0 * 64 + x0 + o) & 4095], b = tab[(y0 * 64 + x1 + o) & 4095];
      var c = tab[(y1 * 64 + x0 + o) & 4095], d = tab[(y1 * 64 + x1 + o) & 4095];
      return mix(mix(a, b, fx), mix(c, d, fx), fy);
    }
    return function (u, v, per, oitavas, off) {
      var s = 0, amp = 0.5, tot = 0;
      for (var o = 0; o < oitavas; o++) {
        s += valor(u * per, v * per, per, off + o) * amp;
        tot += amp;
        amp *= 0.5;
        per = Math.min(per * 2, 64);
      }
      return s / tot;
    };
  }

  function novoCanvas(w, h) {
    var cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    return cv;
  }
  function texturaDe(T, cv, cor, repetir) {
    var tex = new T.CanvasTexture(cv);
    if (cor && T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    if (repetir) tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }
  function geometria(T, attrs) {
    var g = new T.BufferGeometry();
    Object.keys(attrs).forEach(function (k) {
      g.setAttribute(k, new T.BufferAttribute(new Float32Array(attrs[k][0]), attrs[k][1]));
    });
    return g;
  }

  // ----------------------------------------------------------
  // Paleta (valores de tela, 0..1)
  // ----------------------------------------------------------
  var CORES = [
    [0.25, 0.85, 1.00],   // 0 ciano
    [1.00, 0.35, 0.72],   // 1 rosa
    [0.62, 0.34, 1.00],   // 2 roxo
    [1.00, 0.66, 0.25],   // 3 ambar
    [0.30, 0.95, 0.60]    // 4 verde
  ];

  // Aglomerados gigantes: x, z, cor, tamanho, quantidade, vidros
  var AGLOMERADOS = [
    [-17, -14.5, 1, 6.5, 9, 2], [18, -16.5, 0, 7.5, 9, 2],
    [-27, -25, 0, 10, 10, 3], [28, -27, 2, 10.5, 10, 3],
    [-29, -5, 2, 8, 8, 2], [30, -6, 3, 8, 8, 2],
    [-38, -41, 4, 14, 9, 2], [40, -43, 1, 14.5, 9, 2],
    [-23, -45, 3, 7, 8, 1], [24, -47, 4, 8, 8, 1],
    [-16.5, -62, 2, 7, 7, 1], [17, -63, 0, 7.5, 7, 1],
    [-62, -66, 0, 20, 8, 0], [60, -70, 3, 18, 8, 0],
    [-36, -84, 1, 15, 7, 0], [38, -88, 2, 16, 7, 0]
  ];

  // ----------------------------------------------------------
  // Texturas em canvas
  // ----------------------------------------------------------
  function texturasBase(T, fbm) {
    var S = 256, n = S * S, x, y, i;
    var R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
    for (y = 0; y < S; y++) {
      for (x = 0; x < S; x++) {
        i = y * S + x;
        R[i] = limitar((fbm(x / S, y / S, 4, 4, 0) - 0.5) * 1.8 + 0.5, 0, 1);
        G[i] = limitar((fbm(x / S, y / S, 8, 3, 9) - 0.5) * 1.8 + 0.5, 0, 1);
        B[i] = Math.pow(1 - Math.abs(fbm(x / S, y / S, 5, 3, 17) * 2 - 1), 2.2);
      }
    }
    var cvN = novoCanvas(S, S), cN = cvN.getContext('2d'), dN = cN.createImageData(S, S);
    var cvR = novoCanvas(S, S), cR = cvR.getContext('2d'), dR = cR.createImageData(S, S);
    for (y = 0; y < S; y++) {
      for (x = 0; x < S; x++) {
        i = y * S + x;
        dN.data[i * 4] = R[i] * 255;
        dN.data[i * 4 + 1] = G[i] * 255;
        dN.data[i * 4 + 2] = B[i] * 255;
        dN.data[i * 4 + 3] = 255;
        // rocha: manchas, grao, estratos e fissuras escuras
        var j = ((y * 3) % S) * S + ((x * 3) % S);
        var v = 0.63 + (R[i] - 0.5) * 0.42 + (G[j] - 0.5) * 0.34;
        v += Math.sin((y / S) * TAU * 7 + R[i] * 7) * 0.035;
        v *= 1 - 0.55 * suave(0.84, 1, B[i]);
        v = limitar(v, 0.08, 1);
        dR.data[i * 4] = v * 242;
        dR.data[i * 4 + 1] = v * 240;
        dR.data[i * 4 + 2] = v * 255;
        dR.data[i * 4 + 3] = 255;
      }
    }
    cN.putImageData(dN, 0, 0);
    cR.putImageData(dR, 0, 0);
    return {
      ruido: texturaDe(T, cvN, false, true),
      rocha: texturaDe(T, cvR, true, true)
    };
  }

  // Piso unico da arena: placas irregulares, rachaduras e veios
  function texturasPiso(T, rg) {
    var LX = 40, LZ = 13, C = 15, L = 5, r, c, i, k;
    var cv = novoCanvas(2048, 1024), g = cv.getContext('2d');
    var ce = novoCanvas(1024, 512), e = ce.getContext('2d');
    g.scale(2048 / LX, 1024 / LZ);
    e.scale(1024 / LX, 512 / LZ);
    g.lineJoin = g.lineCap = e.lineJoin = e.lineCap = 'round';
    g.fillStyle = '#141126';
    g.fillRect(0, 0, LX, LZ);
    e.fillStyle = '#000';
    e.fillRect(0, 0, LX, LZ);

    var nos = [];
    for (r = 0; r <= L; r++) {
      nos.push([]);
      for (c = 0; c <= C; c++) {
        var jx = (c === 0 || c === C) ? 0 : (rg() - 0.5) * 1.15;
        var jz = (r === 0 || r === L) ? 0 : (rg() - 0.5) * 0.95;
        nos[r].push([c * LX / C + jx, r * LZ / L + jz]);
      }
    }

    function tracar(ctx, pts, fechar) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (var q = 1; q < pts.length; q++) ctx.lineTo(pts[q][0], pts[q][1]);
      if (fechar) ctx.closePath();
    }
    function quebrar(pts, passos, amp, fechar) {
      var out = [], total = fechar ? pts.length : pts.length - 1;
      for (var q = 0; q < total; q++) {
        var a = pts[q], b = pts[(q + 1) % pts.length];
        out.push(a);
        for (var s = 1; s < passos; s++) {
          var t = s / passos;
          out.push([
            mix(a[0], b[0], t) + (rg() - 0.5) * amp,
            mix(a[1], b[1], t) + (rg() - 0.5) * amp
          ]);
        }
      }
      if (!fechar) out.push(pts[pts.length - 1]);
      return out;
    }
    function placa(pts) {
      var cx = 0, cz = 0, q;
      for (q = 0; q < pts.length; q++) { cx += pts[q][0]; cz += pts[q][1]; }
      cx /= pts.length;
      cz /= pts.length;
      var dentro = pts.map(function (p) {
        var dx = p[0] - cx, dz = p[1] - cz, d = Math.sqrt(dx * dx + dz * dz) || 1;
        var f = 1 - 0.06 / d;
        return [cx + dx * f, cz + dz * f];
      });
      var borda = quebrar(dentro, 5, 0.055, true);
      var h = 240 + rg() * 24, s = 16 + rg() * 12, l = 24 + rg() * 11;
      tracar(g, borda, true);
      g.fillStyle = 'hsl(' + h + ',' + s + '%,' + l + '%)';
      g.fill();
      var an = rg() * TAU, dx2 = Math.cos(an) * 1.4, dz2 = Math.sin(an) * 1.4;
      var gr = g.createLinearGradient(cx - dx2, cz - dz2, cx + dx2, cz + dz2);
      gr.addColorStop(0, 'rgba(160,150,225,0.13)');
      gr.addColorStop(0.5, 'rgba(60,50,110,0)');
      gr.addColorStop(1, 'rgba(8,6,22,0.30)');
      g.fillStyle = gr;
      g.fill();
      g.strokeStyle = 'rgba(165,155,230,0.17)';
      g.lineWidth = 0.035;
      g.stroke();
      for (q = 0; q < 12; q++) {
        g.fillStyle = rg() > 0.5 ? 'rgba(10,8,26,0.28)' : 'rgba(170,165,225,0.13)';
        g.beginPath();
        g.arc(cx + (rg() - 0.5) * 1.5, cz + (rg() - 0.5) * 1.4, 0.012 + rg() * 0.035, 0, TAU);
        g.fill();
      }
    }

    for (r = 0; r < L; r++) {
      for (c = 0; c < C; c++) {
        var a = nos[r][c], b = nos[r][c + 1], d = nos[r + 1][c + 1], f = nos[r + 1][c];
        var tipo = rg();
        if (tipo < 0.2) {
          placa([a, b, d]);
          placa([a, d, f]);
        } else if (tipo < 0.5) {
          var t1 = 0.35 + rg() * 0.3, t2 = 0.35 + rg() * 0.3;
          var m1 = [mix(a[0], b[0], t1), mix(a[1], b[1], t1)];
          var m2 = [mix(f[0], d[0], t2), mix(f[1], d[1], t2)];
          placa([a, m1, m2, f]);
          placa([m1, b, d, m2]);
        } else {
          placa([a, b, d, f]);
        }
      }
    }

    // manchas largas para nenhuma area parecer repetida
    for (i = 0; i < 38; i++) {
      var mx = rg() * LX, mz = rg() * LZ, mr = 1 + rg() * 3.2;
      var gm = g.createRadialGradient(mx, mz, 0, mx, mz, mr);
      var tom = rg() > 0.42 ? '10,8,28,' : '96,72,170,';
      gm.addColorStop(0, 'rgba(' + tom + '0.22)');
      gm.addColorStop(1, 'rgba(' + tom + '0)');
      g.fillStyle = gm;
      g.fillRect(mx - mr, mz - mr, mr * 2, mr * 2);
    }

    function rachadura(x, z, ang, tam) {
      var pts = [[x, z]], n = 6 + Math.floor(rg() * 6);
      for (var q = 0; q < n; q++) {
        ang += (rg() - 0.5) * 1.1;
        x += Math.cos(ang) * tam / n;
        z += Math.sin(ang) * tam / n;
        pts.push([x, z]);
      }
      tracar(g, pts.map(function (p) { return [p[0] + 0.02, p[1] + 0.022]; }), false);
      g.strokeStyle = 'rgba(165,155,230,0.16)';
      g.lineWidth = 0.02;
      g.stroke();
      tracar(g, pts, false);
      g.strokeStyle = 'rgba(8,6,20,0.82)';
      g.lineWidth = 0.018 + rg() * 0.022;
      g.stroke();
      return pts;
    }
    for (i = 0; i < 48; i++) rachadura(rg() * LX, rg() * LZ, rg() * TAU, 0.7 + rg() * 2.4);

    // veios de energia caminhando pelas juntas das placas
    e.globalCompositeOperation = 'lighter';
    function veio(pts, cor, forca) {
      tracar(g, pts, false);
      g.strokeStyle = 'rgba(8,6,20,0.9)';
      g.lineWidth = 0.085;
      g.stroke();
      [[0.42, 0.045], [0.2, 0.10], [0.085, 0.26], [0.03, 0.72]].forEach(function (w) {
        tracar(e, pts, false);
        e.strokeStyle = 'rgba(' + cor + ',' + (w[1] * forca) + ')';
        e.lineWidth = w[0];
        e.stroke();
      });
    }
    for (i = 0; i < 9; i++) {
      var cor = i % 2 ? '150,92,255' : '64,205,255';
      var lin = 1 + (i % (L - 1)), col = Math.floor(rg() * (C - 5)), dir = rg() > 0.5 ? 1 : -1;
      if (dir < 0) col += 5;
      var cam = [nos[lin][col]], passos = 4 + Math.floor(rg() * 4);
      for (k = 0; k < passos; k++) {
        if (rg() < 0.32) lin = limitar(lin + (rg() > 0.5 ? 1 : -1), 1, L - 1);
        else col = limitar(col + dir, 0, C);
        cam.push(nos[lin][col]);
      }
      veio(quebrar(cam, 7, 0.09, false), cor, 0.85);
      for (k = 0; k < 3; k++) {
        var ini = cam[Math.floor(rg() * cam.length)];
        veio(rachadura(ini[0], ini[1], rg() * TAU, 0.8 + rg() * 1.3), cor, 0.45);
      }
    }
    // luz dos cristais derramada nas bordas do piso
    [[0, 3, '150,86,255'], [2.5, 0, '255,90,180'], [40, 3, '255,168,66'],
     [37.5, 0, '64,215,255'], [11, 0, '110,70,220'], [29, 0, '110,70,220']
    ].forEach(function (p) {
      var gp = e.createRadialGradient(p[0], p[1], 0, p[0], p[1], 6.5);
      gp.addColorStop(0, 'rgba(' + p[2] + ',0.17)');
      gp.addColorStop(1, 'rgba(' + p[2] + ',0)');
      e.fillStyle = gp;
      e.fillRect(0, 0, LX, LZ);
    });

    return { mapa: texturaDe(T, cv, true, false), emissivo: texturaDe(T, ce, true, false) };
  }

  // ----------------------------------------------------------
  // Cenario
  // ----------------------------------------------------------
  function createCrystalDimensionStage(T) {
    var root = new T.Group();
    root.name = 'crystal-dimension';
    root.userData.stage = CRYSTAL_DIMENSION_STAGE;

    var camadas = {};
    [
      'ceu_cosmico', 'cenario_rocha', 'arena_plataforma', 'cristais_gigantes',
      'cristais_vidro', 'fx_brilho_nevoa', 'portal_vortex', 'particulas_cristal_A',
      'particulas_cristal_B', 'faiscas_A', 'faiscas_B'
    ].forEach(function (nome) {
      var grupo = new T.Group();
      grupo.name = nome;
      root.add(grupo);
      camadas[nome] = grupo;
    });
    camadas.portal_vortex.position.set(0, 12, -71.6);

    var marcadores = {
      spawn_P1: [-4, 0, 0],
      spawn_P2: [4, 0, 0],
      limite_esquerdo: [-18.5, 0, 0],
      limite_direito: [18.5, 0, 0],
      camera_luta_2_5D: [0, 2.1, 9.5]
    };
    Object.keys(marcadores).forEach(function (nome) {
      var m = new T.Object3D();
      m.name = nome;
      m.position.set(marcadores[nome][0], marcadores[nome][1], marcadores[nome][2]);
      root.add(m);
    });

    var rg = sorteador(71612);
    var fbm = criarRuido(4242);
    var tex = texturasBase(T, fbm);
    var piso = texturasPiso(T, sorteador(1977));
    var brilho = CRYSTAL_DIMENSION_STAGE.glow;
    if (typeof brilho !== 'number') brilho = 1;
    var U = { t: { value: 0 }, n: { value: tex.ruido }, b: { value: brilho } };

    // ---- partes comuns dos shaders ----
    var trechos = T.ShaderChunk || {};
    var SAIDA = '#include <tonemapping_fragment>\n' +
      ((trechos.encodings_fragment && !trechos.colorspace_fragment)
        ? '#include <encodings_fragment>'
        : '#include <colorspace_fragment>');
    var COMUM = [
      'uniform float uT;',
      'uniform float uB;',
      'uniform sampler2D uN;',
      'vec3 cdLin(vec3 c){ return pow(max(c, vec3(0.0)), vec3(2.2)); }',
      'vec3 cdTeto(vec3 c, float m){ return c * (m / max(max(c.r, max(c.g, c.b)), m)); }'
    ].join('\n');

    function uniforms(comNevoa) {
      var u = { uT: U.t, uN: U.n, uB: U.b };
      if (comNevoa) {
        u.fogColor = { value: new T.Color(CRYSTAL_DIMENSION_STAGE.fog.color) };
        u.fogNear = { value: CRYSTAL_DIMENSION_STAGE.fog.near };
        u.fogFar = { value: CRYSTAL_DIMENSION_STAGE.fog.far };
        u.fogDensity = { value: 0 };
      }
      return u;
    }
    function malha(camada, geo, mat, ordem, nome) {
      var m = new T.Mesh(geo, mat);
      m.name = nome;
      m.renderOrder = ordem;
      camadas[camada].add(m);
      return m;
    }

    // ========================================================
    // CEU: degrade, nebulosas, espiral e auroras
    // ========================================================
    var matCeu = new T.ShaderMaterial({
      uniforms: uniforms(true),
      side: T.BackSide,
      depthWrite: false,
      fog: true,
      vertexShader: [
        'varying vec3 vDir;',
        '#include <fog_pars_vertex>',
        'void main(){',
        '  vDir = position;',
        '  vec4 mvPosition = vec4((modelViewMatrix * vec4(position, 0.0)).xyz, 1.0);',
        '  gl_Position = projectionMatrix * mvPosition;',
        '  gl_Position.z = gl_Position.w * 0.99999;',
        '  #include <fog_vertex>',
        '}'
      ].join('\n'),
      fragmentShader: [
        COMUM,
        'varying vec3 vDir;',
        '#include <fog_pars_fragment>',
        'vec3 aurora(float a, float A, float e, float base, float s, vec3 baixo, vec3 alto){',
        '  float w = texture2D(uN, vec2(A * 3.0 + s, uT * 0.0025 + s)).r - 0.5;',
        '  float v = e - (base + 0.045 * sin(a * 2.0 + uT * 0.05 + s * 9.0) + w * 0.16);',
        '  float raio = texture2D(uN, vec2(A * 11.0 + w * 0.3 + s, uT * 0.006 + e * 0.1)).g;',
        '  float faixa = smoothstep(-0.018, 0.012, v) * exp(-max(v, 0.0) * 8.5);',
        '  float forca = 0.62 + 0.38 * sin(a + s * 7.0 + uT * 0.03);',
        '  return mix(baixo, alto, clamp(v * 6.0, 0.0, 1.0)) * faixa * (0.28 + 1.05 * raio * raio) * forca;',
        '}',
        'void main(){',
        '  vec3 d = normalize(vDir);',
        '  float e = d.y;',
        '  float a = atan(d.x, -d.z);',
        '  float A = a * 0.1591549;',
        '  vec3 n1 = texture2D(uN, vec2(A * 2.0, e * 0.55) + vec2(uT * 0.0012, uT * 0.0004)).rgb;',
        '  vec3 n2 = texture2D(uN, vec2(A * 5.0, e * 1.6) - vec2(uT * 0.0021, 0.0)).rgb;',
        // degrade base
        '  vec3 col = mix(vec3(0.15, 0.10, 0.32), vec3(0.30, 0.15, 0.47), smoothstep(-0.02, 0.22, e));',
        '  col = mix(col, vec3(0.12, 0.09, 0.30), smoothstep(0.20, 0.62, e));',
        '  col = mix(col, vec3(0.055, 0.04, 0.15), smoothstep(0.55, 1.0, e));',
        // nebulosas em duas escalas e poeira escura
        '  float nb = n1.r * 0.65 + n2.r * 0.35;',
        '  float lado = sin(a + 0.4) + (n2.g - 0.5) * 0.9;',
        '  vec3 cn = mix(vec3(0.66, 0.20, 0.52), vec3(0.14, 0.36, 0.74), smoothstep(-0.55, 0.55, lado));',
        '  col += cn * smoothstep(0.42, 0.86, nb) * 0.44;',
        '  col *= 1.0 - 0.34 * smoothstep(0.55, 0.95, n1.b) * (1.0 - nb);',
        // espiral cosmica acima do portal
        '  float cd = dot(d, vec3(0.0, 0.42, -0.9075));',
        '  vec2 p = vec2(d.x, (d.y * 0.9075 + d.z * 0.42) * 1.4) / max(cd, 0.08);',
        '  float r = length(p);',
        '  float ang = atan(p.y, p.x + 0.00001);',
        '  vec3 n3 = texture2D(uN, p * 0.55 + vec2(uT * 0.0015, 0.0)).rgb;',
        '  float braco = 0.5 + 0.5 * cos(ang * 2.0 + log(r + 0.06) * 4.6 - uT * 0.035 + (n3.r - 0.5) * 2.6);',
        '  braco = braco * braco * (0.32 + 0.95 * n3.g);',
        '  float alcance = (1.0 - smoothstep(0.25, 1.55, r)) * smoothstep(0.05, 0.35, cd);',
        '  vec3 ce = mix(vec3(0.96, 0.52, 0.92), vec3(0.34, 0.46, 0.98), smoothstep(0.10, 0.55, r));',
        '  ce = mix(ce, vec3(0.20, 0.80, 0.62), smoothstep(0.50, 1.15, r) * 0.78);',
        '  col += ce * braco * alcance * 0.46;',
        '  col += vec3(0.76, 0.60, 1.0) * exp(-r * r * 16.0) * 0.40 * step(0.0, cd);',
        // auroras: verde-azul e rosa-violeta
        '  col += aurora(a, A, e, 0.125, 0.13, vec3(0.18, 0.86, 0.60), vec3(0.20, 0.36, 0.95)) * 0.62;',
        '  col += aurora(a, A, e, 0.245, 0.57, vec3(0.95, 0.34, 0.70), vec3(0.42, 0.24, 0.92)) * 0.58;',
        '  col = cdTeto(col, 0.80);',
        '  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 190.0;',
        '  gl_FragColor = vec4(cdLin(col), 1.0);',
        SAIDA,
        // o horizonte sempre casa com a nevoa atual do jogo
        '  #ifdef USE_FOG',
        '    gl_FragColor.rgb = mix(fogColor, gl_FragColor.rgb, smoothstep(-0.03, 0.10, e));',
        '  #endif',
        '}'
      ].join('\n')
    });
    malha('ceu_cosmico', new T.SphereGeometry(50, 40, 24), matCeu, -100, 'ceu').frustumCulled = false;

    // estrelas com tamanho, cor e cintilacao variados
    (function () {
      var p = [], c = [], d = [], r2 = sorteador(909);
      for (var i = 0; i < 620; i++) {
        var az = r2() * TAU, y = 0.03 + Math.pow(r2(), 1.25) * 0.95, h = Math.sqrt(1 - Math.min(y * y, 0.999));
        p.push(Math.cos(az) * h, y, Math.sin(az) * h);
        var cor = mix3([0.86, 0.88, 1], CORES[Math.floor(r2() * 5)], r2() * 0.5);
        c.push(cor[0], cor[1], cor[2]);
        var grande = r2() < 0.06;
        d.push(grande ? 4.5 + r2() * 3 : 1.3 + r2() * 1.7, r2() * TAU, grande ? 0.85 : 0.3 + r2() * 0.45);
      }
      var u = uniforms(false);
      u.uPx = { value: Math.min((global.devicePixelRatio || 1), 2) };
      var mat = new T.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: [
          'uniform float uT;', 'uniform float uPx;',
          'attribute vec3 aCol;', 'attribute vec3 aDat;',
          'varying vec4 vC;',
          'void main(){',
          '  float pisca = 0.76 + 0.24 * sin(uT * (0.5 + fract(aDat.y) * 0.9) + aDat.y);',
          '  vC = vec4(aCol, aDat.z * pisca * smoothstep(0.03, 0.16, position.y));',
          '  gl_Position = projectionMatrix * vec4((modelViewMatrix * vec4(position * 50.0, 0.0)).xyz, 1.0);',
          '  gl_Position.z = gl_Position.w * 0.99998;',
          '  gl_PointSize = aDat.x * uPx;',
          '}'
        ].join('\n'),
        fragmentShader: [
          COMUM,
          'varying vec4 vC;',
          'void main(){',
          '  vec2 q = gl_PointCoord * 2.0 - 1.0;',
          '  float r = length(q);',
          '  float cruzada = exp(-abs(q.x * q.y) * 38.0) * (1.0 - smoothstep(0.2, 1.0, r)) * 0.4;',
          '  float a = (exp(-r * r * 6.0) + cruzada) * (1.0 - smoothstep(0.75, 1.0, r));',
          '  gl_FragColor = vec4(cdLin(vC.rgb), min(a, 1.0) * vC.a);',
          SAIDA,
          '}'
        ].join('\n')
      });
      var pts = new T.Points(geometria(T, { position: [p, 3], aCol: [c, 3], aDat: [d, 3] }), mat);
      pts.name = 'estrelas';
      pts.renderOrder = -90;
      pts.frustumCulled = false;
      camadas.ceu_cosmico.add(pts);
    })();

    // ========================================================
    // LUZ ASSADA: ambiente, luz fria, portal e cristais
    // ========================================================
    function chao(x, z) {
      var dx = Math.max(Math.abs(x) - 20, 0), dz = Math.max(Math.abs(z) - 6.5, 0);
      var d = Math.sqrt(dx * dx + dz * dz);
      var n = fbm(x / 120 + 0.31, z / 120 + 0.17, 6, 4, 31);
      var abre = z > 0 ? 1 : 0.25 + 0.75 * suave(8, 26, Math.abs(x));
      return -0.62 + (n - 0.5) * 0.16 + suave(10, 60, d) * (n * 5 - 0.8) * abre;
    }

    var fontes = AGLOMERADOS.map(function (s) {
      var c = CORES[s[2]];
      return {
        x: s[0], y: chao(s[0], s[1]) + s[3] * 0.4, z: s[1],
        r: Math.pow(c[0], 2.2), g: Math.pow(c[1], 2.2), b: Math.pow(c[2], 2.2),
        raio: (s[3] * 0.9 + 2) * 2.6
      };
    });

    function luz(p, n) {
      var h = n[1] * 0.5 + 0.5;
      var k = Math.max(0, -0.35 * n[0] + 0.45 * n[1] + 0.82 * n[2]);
      var r = 0.15 + 0.38 * h + 0.30 * k;
      var g = 0.115 + 0.37 * h + 0.33 * k;
      var b = 0.24 + 0.50 * h + 0.48 * k;
      var dx = -p[0], dy = 12 - p[1], dz = -71.6 - p[2];
      var d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) || 1;
      var w = Math.max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / d) / (1 + d2 / 400);
      r += w * 2.0;
      g += w * 1.35;
      b += w * 3.1;
      for (var i = 0; i < fontes.length; i++) {
        var f = fontes[i];
        dx = f.x - p[0];
        dy = f.y - p[1];
        dz = f.z - p[2];
        d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.01;
        var a = 1 - d / f.raio;
        if (a <= 0) continue;
        w = Math.max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / d * 0.75 + 0.25) * a * a * 1.7;
        r += f.r * w;
        g += f.g * w;
        b += f.b * w;
      }
      return [r, g, b];
    }

    // Acumulador de rocha: posicao, uv por projecao e cor assada
    function Rocha() { this.p = []; this.u = []; this.c = []; }
    Rocha.prototype.tri = function (a, b, c, al, us, uo) {
      var n = normalTri(a, b, c);
      if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-10) return;
      n = unit(n);
      var ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
      var i0 = 0, i1 = 1;
      if (ay >= ax && ay >= az) i1 = 2;
      else if (ax >= az) i0 = 2;
      var v = [a, b, c];
      for (var i = 0; i < 3; i++) {
        var q = v[i], L = luz(q, n);
        this.p.push(q[0], q[1], q[2]);
        this.u.push(q[i0] * us + uo, q[i1] * us + uo * 1.7);
        this.c.push(al[0] * L[0], al[1] * L[1], al[2] * L[2]);
      }
    };
    Rocha.prototype.quad = function (a, b, c, d, centro, al, us, uo) {
      var n = normalTri(a, b, c);
      var f = (a[0] - centro[0]) * n[0] + (a[1] - centro[1]) * n[1] + (a[2] - centro[2]) * n[2];
      if (f >= 0) {
        this.tri(a, b, c, al, us, uo);
        this.tri(a, c, d, al, us, uo);
      } else {
        this.tri(a, c, b, al, us, uo);
        this.tri(a, d, c, al, us, uo);
      }
    };
    Rocha.prototype.geo = function () {
      return geometria(T, { position: [this.p, 3], uv: [this.u, 2], color: [this.c, 3] });
    };

    function tomRocha(k) {
      var c = mix3([0.095, 0.112, 0.33], [0.155, 0.10, 0.32], rg());
      return [c[0] * k, c[1] * k, c[2] * k];
    }

    // Pico pontudo com cristas, inclinacao e estratos proprios
    function pico(R, cx, cz, base, raio, alt, o) {
      var seg = o.seg || 8, niv = o.niv || 6, tap = o.tap || 1.3, rug = o.rug || 0.34;
      var lx = (rg() - 0.5) * (o.inc || 0.22), lz = (rg() - 0.5) * (o.inc || 0.22);
      var giro = rg() * TAU, torc = (rg() - 0.5) * 0.8, us = o.us || 0.11, uo = rg() * 9;
      var crista = [], linhas = [], cor = tomRocha(1), l, s;
      for (s = 0; s < seg; s++) crista.push(0.72 + rg() * 0.52);
      for (l = 0; l <= niv; l++) {
        var t = l / niv, meio = l > 0 && l < niv;
        if (meio) t += (rg() - 0.5) * 0.5 / niv;
        var rr = l === niv ? 0 : raio * Math.pow(1 - t, tap), linha = [];
        for (s = 0; s < seg; s++) {
          var an = (s + (rg() - 0.5) * 0.36) / seg * TAU + giro + t * torc;
          var q = rr * crista[s] * (1 + (rg() - 0.5) * rug);
          linha.push([
            cx + Math.cos(an) * q + lx * t * alt,
            base + alt * t + (meio ? (rg() - 0.5) * alt / niv * 0.7 : 0),
            cz + Math.sin(an) * q + lz * t * alt
          ]);
        }
        linhas.push(linha);
      }
      for (l = 0; l < niv; l++) {
        for (s = 0; s < seg; s++) {
          var s2 = (s + 1) % seg;
          var k = (0.74 + rg() * 0.5) * (0.58 + 0.42 * Math.min(1, (l + 0.6) / niv * 2.6));
          var al = [cor[0] * k, cor[1] * k, cor[2] * k];
          R.tri(linhas[l][s], linhas[l + 1][s], linhas[l][s2], al, us, uo);
          if (l < niv - 1) R.tri(linhas[l][s2], linhas[l + 1][s], linhas[l + 1][s2], al, us, uo);
        }
      }
    }

    // Bloco de pedra lascado, com eixos livres
    var FACES = [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]];
    function bloco(R, c, ex, ey, ez, hx, hy, hz, jit, al, us, tetoY) {
      var q = [], i;
      for (i = 0; i < 8; i++) {
        var sx = (i & 1 ? 1 : -1) * hx + (rg() - 0.5) * jit;
        var sy = (i & 2 ? 1 : -1) * hy + (rg() - 0.5) * jit;
        var sz = (i & 4 ? 1 : -1) * hz + (rg() - 0.5) * jit;
        var y = c[1] + ex[1] * sx + ey[1] * sy + ez[1] * sz;
        if (tetoY !== undefined) y = Math.min(y, tetoY);
        q.push([
          c[0] + ex[0] * sx + ey[0] * sy + ez[0] * sz, y,
          c[2] + ex[2] * sx + ey[2] * sy + ez[2] * sz
        ]);
      }
      var uo = rg() * 9;
      for (i = 0; i < 6; i++) {
        var f = FACES[i];
        R.quad(q[f[0]], q[f[1]], q[f[2]], q[f[3]], c, al, us, uo);
      }
    }

    // Prisma facetado usado em cristais e em espigoes de pedra
    function prisma(base, dir, tam, raio, lados, emitir, duplo) {
      var D = unit(dir);
      var A = unit(cruz(D, Math.abs(D[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      var B = cruz(A, D);
      function pt(an, r, h) {
        var ca = Math.cos(an) * r, sa = Math.sin(an) * r;
        return [
          base[0] + A[0] * ca + B[0] * sa + D[0] * h,
          base[1] + A[1] * ca + B[1] * sa + D[1] * h,
          base[2] + A[2] * ca + B[2] * sa + D[2] * h
        ];
      }
      var lo = [], hi = [], th = [], giro = rg() * TAU, s;
      for (s = 0; s < lados; s++) {
        var an = (s + (rg() - 0.5) * 0.42) / lados * TAU + giro;
        var f = 0.8 + rg() * 0.4, h = 0.62 + rg() * 0.2;
        lo.push(pt(an, raio * f * 0.74, 0));
        hi.push(pt(an, raio * f, tam * h));
        th.push(h);
      }
      var topo = pt(rg() * TAU, raio * 0.28, tam);
      var fundo = pt(rg() * TAU, raio * 0.15, -tam * 0.32);
      for (s = 0; s < lados; s++) {
        var n = (s + 1) % lados;
        emitir(lo[s], hi[s], lo[n], [0, -1, 1], [th[s], -1, 1], [0, 1, 1]);
        emitir(lo[n], hi[s], hi[n], [0, 1, 1], [th[s], -1, 1], [th[n], 1, 1]);
        emitir(hi[s], topo, hi[n], [th[s], -1, 1], [1, 0, 0], [th[n], 1, 1]);
        if (duplo) emitir(lo[s], lo[n], fundo, [0, -1, 1], [0, 1, 1], [0, 0, 0]);
      }
    }

    function Cristais() { this.p = []; this.n = []; this.c = []; this.d = []; this.v = []; }
    Cristais.prototype.por = function (base, dir, tam, raio, lados, cor, pivo) {
      var self = this, sem = rg();
      prisma(base, dir, tam, raio, lados, function (a, b, c, da, db, dc) {
        var n = unit(normalTri(a, b, c)), v = [a, b, c], d = [da, db, dc];
        for (var i = 0; i < 3; i++) {
          self.p.push(v[i][0], v[i][1], v[i][2]);
          self.n.push(n[0], n[1], n[2]);
          self.c.push(cor[0], cor[1], cor[2]);
          self.d.push(d[i][0], sem, d[i][1], d[i][2]);
          if (pivo) self.v.push(pivo[0], pivo[1], pivo[2], sem * TAU);
        }
      }, !!pivo);
    };
    Cristais.prototype.geo = function () {
      var a = { position: [this.p, 3], normal: [this.n, 3], aCol: [this.c, 3], aDat: [this.d, 4] };
      if (this.v.length) a.aPiv = [this.v, 4];
      return geometria(T, a);
    };

    var rocha = new Rocha(), borda = new Rocha();
    var cristal = new Cristais(), vidro = new Cristais(), solto = new Cristais();
    var i, j, lado;

    // ========================================================
    // TERRENO em volta da plataforma
    // ========================================================
    (function () {
      var NX = 44, NZ = 40, g = [], a, b;
      for (b = 0; b <= NZ; b++) {
        g.push([]);
        for (a = 0; a <= NX; a++) {
          var s = a / NX * 2 - 1, t = b / NZ;
          var x = (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 1.5) * 170;
          var z = 34 - Math.pow(t, 1.35) * 260;
          if (a > 0 && a < NX && b > 0 && b < NZ) {
            x += (rg() - 0.5) * (0.6 + Math.abs(s) * 3);
            z += (rg() - 0.5) * (0.6 + t * 3);
          }
          g[b].push([x, chao(x, z), z]);
        }
      }
      for (b = 0; b < NZ; b++) {
        for (a = 0; a < NX; a++) {
          var al = tomRocha(0.62 + rg() * 0.26);
          rocha.tri(g[b][a], g[b][a + 1], g[b + 1][a], al, 0.16, 0);
          rocha.tri(g[b][a + 1], g[b + 1][a + 1], g[b + 1][a], al, 0.16, 0);
        }
      }
    })();

    // ========================================================
    // MONTANHAS em quatro planos de profundidade
    // ========================================================
    function macico(x, z, raio, alt, subs, det, comCristal) {
      var y = chao(x, z) - 2.5, tap = 1.05 + rg() * 0.6;
      pico(rocha, x, z, y, raio, alt + 2.5, { seg: det ? 8 : 6, niv: det ? 6 : 4, tap: tap });
      for (var s = 0; s < subs; s++) {
        var an = rg() * TAU, ds = raio * (0.55 + rg() * 0.5);
        var sx = x + Math.cos(an) * ds, sz = z + Math.sin(an) * ds;
        pico(rocha, sx, sz, chao(sx, sz) - 2, raio * (0.3 + rg() * 0.28), alt * (0.35 + rg() * 0.42), {
          seg: det ? 7 : 5, niv: det ? 5 : 3, tap: 1 + rg() * 0.5, inc: 0.34
        });
      }
      if (!comCristal) return;
      // cristais nascendo da encosta voltada para a arena
      var t = 0.2 + rg() * 0.28, ac = Math.PI / 2 + (rg() - 0.5) * 1.7;
      var q = raio * Math.pow(1 - t, tap) * 0.7, cor = CORES[Math.floor(rg() * 5)];
      for (s = 0; s < 4; s++) {
        prismaEncosta(x + Math.cos(ac) * q, y + (alt + 2.5) * t, z + Math.sin(ac) * q, ac, raio, cor);
      }
    }
    function prismaEncosta(x, y, z, ac, raio, cor) {
      var an = ac + (rg() - 0.5) * 1.3, tam = raio * (0.22 + rg() * 0.3);
      cristal.por(
        [x + (rg() - 0.5) * raio * 0.16, y + (rg() - 0.5) * raio * 0.16, z],
        [Math.cos(an) * 0.8, 0.55 + rg() * 0.5, Math.sin(an) * 0.8],
        tam, tam * 0.15, 5, cor
      );
    }

    for (lado = -1; lado <= 1; lado += 2) {
      // plano 1: paredoes laterais proximos
      for (i = 0; i < 5; i++) {
        macico(lado * (46 + rg() * 13 - i * 1.5), -30 - i * 9 - rg() * 3, 7 + rg() * 3, 13 + rg() * 12, 3, true, i % 2 === 0);
      }
      // laterais ao lado da arena, para a camera nunca ver vazio
      for (i = 0; i < 3; i++) {
        macico(lado * (58 + rg() * 10), 12 - i * 15, 9 + rg() * 3, 16 + rg() * 10, 2, false, false);
      }
      // plano 2: moldura do portal
      for (i = 0; i < 5; i++) {
        macico(lado * (25 + i * 15 + rg() * 5), -84 - rg() * 14, 8 + rg() * 4, 15 + rg() * 8 + i * 3, 3, true, i < 4);
      }
      // agulhas finas quebrando a repeticao das silhuetas
      for (i = 0; i < 7; i++) {
        var ax = lado * (31 + rg() * 42), az = -50 - rg() * 46;
        pico(rocha, ax, az, chao(ax, az) - 1.5, 1.6 + rg() * 1.7, 10 + rg() * 13, {
          seg: 6, niv: 6, tap: 0.85 + rg() * 0.4, inc: 0.2
        });
      }
      // sentinelas de rocha ao lado do arco
      pico(rocha, lado * 15.6, -74, -2, 2.6, lado < 0 ? 19 : 22, { seg: 7, niv: 7, tap: 0.95, inc: 0.1, us: 0.2 });
      pico(rocha, lado * 18.8, -72.5, -2, 2.1, lado < 0 ? 13 : 10.5, { seg: 6, niv: 5, tap: 1, inc: 0.18, us: 0.2 });
    }
    // plano 3
    for (i = 0; i < 12; i++) {
      var x3 = -135 + i * 24.5 + (rg() - 0.5) * 10;
      macico(x3, -122 - rg() * 28, 13 + rg() * 6, Math.abs(x3) < 20 ? 17 + rg() * 5 : 26 + rg() * 18, 2, false, false);
    }
    // plano 4: quase so nevoa
    for (i = 0; i < 11; i++) {
      var x4 = -170 + i * 34 + (rg() - 0.5) * 14;
      macico(x4, -185 - rg() * 25, 20 + rg() * 9, Math.abs(x4) < 30 ? 30 : 40 + rg() * 22, 1, false, false);
    }

    // ========================================================
    // PORTAL: arco de aduelas, juntas, espigoes e cristais
    // ========================================================
    (function () {
      var X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], PZ = -71.6, k, s;
      // soleira e degraus
      bloco(rocha, [0, 0, PZ], X, Y, Z, 13, 1.4, 4.4, 0.25, tomRocha(0.95), 0.22);
      for (k = 0; k < 4; k++) {
        bloco(rocha, [(rg() - 0.5) * 0.5, 0.25 - k * 0.35, PZ + 5 + k * 1.5], X, Y, Z,
          11.6 - k * 0.5, 0.8, 1.1, 0.2, tomRocha(0.9 + rg() * 0.25), 0.22);
      }
      function aduela(c, rad, tan, meia, larg) {
        // nucleo recuado e escuro: aparece como junta funda
        bloco(rocha, c, rad, tan, Z, larg * 0.8, meia * 1.16, 1.75, 0, [0.022, 0.018, 0.055], 0.25);
        bloco(rocha, c, rad, tan, Z, larg + (rg() - 0.5) * 0.35, meia * 0.94, 2.15 + (rg() - 0.5) * 0.4, 0.3, tomRocha(0.85 + rg() * 0.5), 0.25);
      }
      function cravar(c, rad, alcance) {
        var cor = CORES[[0, 2, 1, 0, 2][Math.floor(rg() * 5)]];
        var n = 2 + Math.floor(rg() * 2);
        for (var q = 0; q < n; q++) {
          var tam = 1 + rg() * 2;
          cristal.por(
            [c[0] + rad[0] * alcance, c[1] + rad[1] * alcance + (rg() - 0.5) * 0.7, PZ + 0.8 + rg() * 1.2],
            [rad[0] + (rg() - 0.5) * 0.7, rad[1] + rg() * 0.5, 0.35 + rg() * 0.5],
            tam, tam * 0.15, 5, cor
          );
        }
      }
      for (s = -1; s <= 1; s += 2) {
        bloco(rocha, [s * 9.4, 1.4, PZ], X, Y, Z, 2.8, 1.1, 2.9, 0.35, tomRocha(1.05), 0.25);
        for (k = 0; k < 5; k++) {
          var cy = 3.4 + k * 1.95;
          aduela([s * 9.2, cy, PZ], [s, 0, 0], Y, 0.97, 1.75);
          if (k % 2 === 1) cravar([s * 9.2, cy, PZ], [s, 0, 0], 1.5);
        }
      }
      for (k = 0; k < 15; k++) {
        var th = Math.PI * (k + 0.5) / 15, co = Math.cos(th), se = Math.sin(th);
        var c = [co * 9.2, 12 + se * 11, PZ];
        var rad = unit([co * 11, se * 9.2, 0]), tan = [-rad[1], rad[0], 0];
        var chave = k === 7;
        aduela(c, rad, tan, 1.08, chave ? 2.35 : 1.75);
        if (k % 2 === 1) {
          var tam = chave ? 6.4 : 2 + rg() * 2.6, al = tomRocha(1);
          prisma(
            [c[0] + rad[0] * 1.2, c[1] + rad[1] * 1.2, PZ - 0.3],
            [rad[0], rad[1] + 0.3, (rg() - 0.5) * 0.2], tam, chave ? 1.15 : 0.85, 5,
            (function (al2) {
              return function (a, b, d) { rocha.tri(a, b, d, al2, 0.25, 3); };
            })(al)
          );
        } else {
          cravar(c, rad, 1.45);
        }
      }
    })();

    // ========================================================
    // CRISTAIS GIGANTES, de vidro e fragmentos
    // ========================================================
    AGLOMERADOS.forEach(function (s) {
      var x = s[0], z = s[1], tam = s[3], n = s[4], y = chao(x, z) - 0.25 - tam * 0.05;
      var cor = CORES[s[2]], viz = CORES[(s[2] + 1) % 5], q, an, inc, ds, t;
      function tom() { return mix3(cor, viz, rg() * rg() * 0.5); }
      cristal.por([x, y, z], [(rg() - 0.5) * 0.28, 1, (rg() - 0.5) * 0.2], tam, tam * 0.125, 6, cor);
      for (q = 1; q < n; q++) {
        an = q / (n - 1) * TAU + rg() * 0.7;
        inc = 0.24 + rg() * 0.58;
        ds = tam * (0.07 + rg() * 0.14);
        t = tam * (0.3 + rg() * 0.5) * (1 - inc * 0.3);
        cristal.por([x + Math.cos(an) * ds, y, z + Math.sin(an) * ds],
          [Math.cos(an) * inc, 1, Math.sin(an) * inc], t, t * (0.12 + rg() * 0.05), rg() > 0.4 ? 6 : 5, tom());
      }
      for (q = 0; q < s[5]; q++) {
        an = rg() * TAU;
        inc = 0.2 + rg() * 0.42;
        ds = tam * (0.16 + rg() * 0.12);
        t = tam * (0.5 + rg() * 0.34);
        vidro.por([x + Math.cos(an) * ds, y, z + Math.sin(an) * ds],
          [Math.cos(an) * inc, 1, Math.sin(an) * inc], t, t * 0.16, 6, mix3(cor, [0.8, 0.85, 1], 0.4));
      }
      // base: pedras e lascas assentando o conjunto
      for (q = 0; q < 6; q++) {
        an = rg() * TAU;
        ds = tam * (0.14 + rg() * 0.2);
        pico(rocha, x + Math.cos(an) * ds, z + Math.sin(an) * ds, y - 0.2, tam * (0.09 + rg() * 0.08), tam * (0.09 + rg() * 0.12) + 0.4, {
          seg: 6, niv: 2, tap: 0.7, us: 0.3
        });
      }
      for (q = 0; q < 8; q++) {
        an = rg() * TAU;
        ds = tam * (0.24 + rg() * 0.28);
        var lx = x + Math.cos(an) * ds, lz = z + Math.sin(an) * ds;
        t = tam * (0.05 + rg() * 0.09) + 0.15;
        cristal.por([lx, chao(lx, lz) - 0.08, lz], [Math.cos(an) * 0.7, 1, Math.sin(an) * 0.7], t, t * 0.2, 5, tom());
      }
    });

    // sorteia ponto no chao sempre fora da arena
    function pontoFora() {
      if (rg() < 0.66) return [(rg() - 0.5) * 66, -9 - Math.pow(rg(), 1.4) * 40];
      return [(rg() > 0.5 ? 1 : -1) * (23 + rg() * 16), 5 - rg() * 14];
    }
    for (i = 0; i < 105; i++) {
      var pr = pontoFora(), corredor = Math.abs(pr[0]) < 9 ? 0.5 : 1, hr = (0.25 + rg() * 0.85) * corredor;
      pico(rocha, pr[0], pr[1], chao(pr[0], pr[1]) - 0.15, hr * (0.7 + rg() * 0.6), hr + 0.15, {
        seg: 5, niv: 2, tap: 0.6 + rg() * 0.3, us: 0.4, inc: 0.6
      });
    }
    for (i = 0; i < 48; i++) {
      var pc = pontoFora(), cf = CORES[Math.floor(rg() * 5)], qt = 1 + Math.floor(rg() * 3);
      for (j = 0; j < qt; j++) {
        var fx = pc[0] + (rg() - 0.5) * 0.5, fz = pc[1] + (rg() - 0.5) * 0.5;
        var tf = (0.18 + rg() * 0.6) * (Math.abs(fx) < 9 ? 0.6 : 1);
        cristal.por([fx, chao(fx, fz) - 0.06, fz], [(rg() - 0.5) * 1.3, 1, (rg() - 0.5) * 1.3], tf, tf * 0.2, 4, cf);
      }
    }

    // cristais flutuantes: so laterais e fundo
    for (i = 0; i < 32; i++) {
      var la = i % 2 ? 1 : -1, zf = -15 - rg() * 45;
      var pv = [la * (11 + rg() * 20), 3.6 + rg() * 9.5, zf], tv = 0.45 + rg() * 1.25;
      solto.por([pv[0], pv[1] - tv * 0.35, pv[2]], [(rg() - 0.5) * 0.7, 1, (rg() - 0.5) * 0.7],
        tv, tv * 0.22, 5, CORES[i % 5], pv);
    }

    // ---- material dos cristais (opaco, vidro e flutuante) ----
    function materialCristal(tipo) {
      var defs = {};
      if (tipo === 'vidro') defs.CD_VIDRO = 1;
      if (tipo === 'solto') defs.CD_SOLTO = 1;
      return new T.ShaderMaterial({
        defines: defs,
        uniforms: uniforms(true),
        fog: true,
        transparent: tipo === 'vidro',
        depthWrite: tipo !== 'vidro',
        vertexShader: [
          'uniform float uT;',
          'attribute vec3 aCol;',
          'attribute vec4 aDat;',
          '#ifdef CD_SOLTO',
          'attribute vec4 aPiv;',
          '#endif',
          'varying vec3 vC;',
          'varying vec3 vNor;',
          'varying vec3 vW;',
          'varying vec4 vD;',
          '#include <fog_pars_vertex>',
          'void main(){',
          '  vec3 p = position;',
          '  vec3 n = normal;',
          '  #ifdef CD_SOLTO',
          '    float g = uT * 0.13 + aPiv.w;',
          '    float cg = cos(g);',
          '    float sg = sin(g);',
          '    p -= aPiv.xyz;',
          '    p = vec3(p.x * cg + p.z * sg, p.y, p.z * cg - p.x * sg);',
          '    n = vec3(n.x * cg + n.z * sg, n.y, n.z * cg - n.x * sg);',
          '    p += aPiv.xyz;',
          '    p.y += sin(uT * 0.45 + aPiv.w * 3.0) * 0.32;',
          '    p.x += sin(uT * 0.21 + aPiv.w) * 0.22;',
          '  #endif',
          '  vec4 w = modelMatrix * vec4(p, 1.0);',
          '  vW = w.xyz;',
          '  vNor = (modelMatrix * vec4(n, 0.0)).xyz;',
          '  vC = aCol;',
          '  vD = aDat;',
          '  vec4 mvPosition = viewMatrix * w;',
          '  gl_Position = projectionMatrix * mvPosition;',
          '  #include <fog_vertex>',
          '}'
        ].join('\n'),
        fragmentShader: [
          COMUM,
          'varying vec3 vC;',
          'varying vec3 vNor;',
          'varying vec3 vW;',
          'varying vec4 vD;',
          '#include <fog_pars_fragment>',
          'void main(){',
          '  vec3 V = normalize(cameraPosition - vW);',
          '  vec3 N = normalize(vNor);',
          '  vec3 K = vec3(-0.35, 0.45, 0.82);',
          '  float nv = abs(dot(N, V));',
          '  float fr = pow(1.0 - nv, 3.0);',
          '  float t = vD.x;',
          // amostra deslocada pela visao: parece estrutura interna
          '  vec3 q = vW * 0.16 - V * (0.25 + 0.5 * nv);',
          '  vec3 nn = texture2D(uN, q.xy * 0.7 + q.zx * 0.45 + vD.y).rgb;',
          '  vec3 claro = mix(vC, vec3(1.0), 0.42);',
          '  float aresta = smoothstep(0.87, 1.0, abs(vD.z) / max(vD.w, 0.02));',
          '  float esp = pow(max(dot(reflect(-V, N), K), 0.0), 26.0);',
          '  float lp = max(dot(N, normalize(vec3(0.0, 12.0, -71.6) - vW)), 0.0);',
          '  float lk = max(dot(N, K), 0.0);',
          '  float pulso = 1.0 + 0.05 * sin(uT * 0.7 + vD.y * 6.2831);',
          '  float alfa = 1.0;',
          '  #ifdef CD_VIDRO',
          '    vec3 rr = refract(-V, N, 0.72);',
          '    vec3 amb = mix(vec3(0.15, 0.12, 0.42), vec3(0.82, 0.40, 0.84), smoothstep(-0.3, 0.6, rr.y + (nn.r - 0.5) * 0.7));',
          '    amb = mix(amb, vec3(0.28, 0.80, 0.94), smoothstep(0.35, 0.95, rr.x * 0.5 + 0.5 + (nn.g - 0.5) * 0.4) * 0.7);',
          '    vec3 col = mix(amb * 0.6, vC, 0.34) * (0.42 + 0.5 * t);',
          '    col += claro * (fr * 0.52 + aresta * 0.30) + vec3(0.9, 0.92, 1.0) * esp * 0.4;',
          '    alfa = clamp(0.24 + fr * 0.55 + aresta * 0.32 + esp * 0.4, 0.0, 0.88);',
          '  #else',
          '    vec3 col = vC * mix(0.10, 0.48, smoothstep(0.0, 1.0, t));',
          '    col += vC * nn.r * 0.20 + claro * smoothstep(0.60, 0.96, nn.b) * 0.17 * (0.3 + t);',
          '    col += vC * vec3(0.95, 0.82, 1.0) * lp * 0.30 + vC * lk * 0.22;',
          '    col += claro * (fr * 0.32 + aresta * 0.22 * (0.35 + t));',
          '    col += vec3(0.9, 0.9, 1.0) * esp * 0.32;',
          '  #endif',
          '  col = cdTeto(col * pulso * uB, 0.93);',
          '  gl_FragColor = vec4(cdLin(col), alfa);',
          SAIDA,
          '  #include <fog_fragment>',
          '}'
        ].join('\n')
      });
    }

    // ========================================================
    // ARENA: plataforma lisa em y = 0
    // ========================================================
    (function () {
      var X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], v, h;
      var o = [0, -0.6, 0], al = tomRocha(0.8), B = -1.4;
      borda.quad([-20, 0, 6.5], [20, 0, 6.5], [20, B, 6.5], [-20, B, 6.5], o, al, 0.3, 0);
      borda.quad([-20, 0, -6.5], [20, 0, -6.5], [20, B, -6.5], [-20, B, -6.5], o, al, 0.3, 2);
      borda.quad([-20, 0, -6.5], [-20, 0, 6.5], [-20, B, 6.5], [-20, B, -6.5], o, al, 0.3, 4);
      borda.quad([20, 0, -6.5], [20, 0, 6.5], [20, B, 6.5], [20, B, -6.5], o, al, 0.3, 6);
      // moldura de blocos quebrados, sempre abaixo do piso
      for (var s = -1; s <= 1; s += 2) {
        for (v = -21; v < 21; v += 1.5 + h) {
          h = 0.5 + rg() * 0.5;
          bloco(borda, [v + h, -0.56 - rg() * 0.24, s * (7.32 + rg() * 0.25)], X, Y, Z,
            0.7 + h * 0.4, 0.5, 0.72, 0.16, tomRocha(0.85 + rg() * 0.4), 0.35, -0.04);
        }
        for (v = -6.3; v < 6.3; v += 1.5 + h) {
          h = 0.4 + rg() * 0.5;
          bloco(borda, [s * (20.85 + rg() * 0.25), -0.56 - rg() * 0.24, v + h], X, Y, Z,
            0.76, 0.5, 0.7 + h * 0.4, 0.16, tomRocha(0.85 + rg() * 0.4), 0.35, -0.04);
        }
      }
    })();

    var matPiso = new T.MeshStandardMaterial({
      map: piso.mapa, emissive: 0xffffff, emissiveMap: piso.emissivo,
      roughness: 0.6, metalness: 0.08
    });
    matPiso.onBeforeCompile = function (sh) {
      sh.uniforms.uT = U.t;
      sh.uniforms.uN = U.n;
      sh.uniforms.uB = U.b;
      sh.vertexShader = 'varying vec3 vCdW;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvCdW = (modelMatrix * vec4(position, 1.0)).xyz;'
      );
      sh.fragmentShader = 'uniform float uT;\nuniform float uB;\nuniform sampler2D uN;\nvarying vec3 vCdW;\n' +
        sh.fragmentShader.replace('#include <map_fragment>', [
          '#include <map_fragment>',
          'float cdM = texture2D(uN, vCdW.xz * 0.137).r;',
          'float cdG = texture2D(uN, vCdW.zx * vec2(0.47, 0.43)).g;',
          'diffuseColor.rgb *= 0.70 + 0.34 * cdM + 0.28 * cdG;'
        ].join('\n')).replace('#include <emissivemap_fragment>', [
          '#include <emissivemap_fragment>',
          // veios pulsam em onda lenta
          'totalEmissiveRadiance *= (0.74 + 0.26 * sin(uT * 0.8 + vCdW.x * 0.35 + cdM * 5.0)) * uB;',
          // piso minimo de luz para nunca virar um buraco preto
          'totalEmissiveRadiance += diffuseColor.rgb * 0.22;',
          // reflexo falso e barato do portal, sem render extra
          'vec3 cdV = normalize(vCdW - cameraPosition);',
          'float cdF = pow(1.0 - abs(cdV.y), 4.0);',
          'vec3 cdR = vec3(cdV.x + (cdG - 0.5) * 0.06, abs(cdV.y) + (cdM - 0.5) * 0.03, min(cdV.z, -0.05));',
          'vec2 cdH = (vCdW + cdR * ((-71.6 - vCdW.z) / cdR.z)).xy;',
          'float cdL = exp(-cdH.x * cdH.x * 0.012) * exp(-(cdH.y - 12.0) * (cdH.y - 12.0) * 0.008);',
          'totalEmissiveRadiance += vec3(0.20, 0.13, 0.42) * cdL * cdF * 0.42 * uB;'
        ].join('\n'));
    };
    var geoPiso = new T.PlaneGeometry(40, 13);
    geoPiso.rotateX(-Math.PI / 2);
    var arena = malha('arena_plataforma', geoPiso, matPiso, -180, 'piso_arena');
    arena.receiveShadow = true;

    var matRocha = new T.MeshBasicMaterial({ map: tex.rocha, vertexColors: true });
    malha('cenario_rocha', rocha.geo(), matRocha, -200, 'rochas_portal_montanhas');
    malha('arena_plataforma', borda.geo(), matRocha, -200, 'borda_arena');
    malha('cristais_gigantes', cristal.geo(), materialCristal('opaco'), -190, 'cristais');
    malha('cristais_gigantes', solto.geo(), materialCristal('solto'), -190, 'cristais_flutuantes').frustumCulled = false;
    malha('cristais_vidro', vidro.geo(), materialCristal('vidro'), -40, 'vidros');

    // ========================================================
    // VORTICE E FEIXE DO PORTAL
    // ========================================================
    var VERT_UV = [
      'varying vec2 vUv2;',
      'void main(){',
      '  vUv2 = uv;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n');

    var matVortex = new T.ShaderMaterial({
      uniforms: uniforms(false), transparent: true, depthWrite: false,
      vertexShader: VERT_UV,
      fragmentShader: [
        COMUM,
        'varying vec2 vUv2;',
        'void main(){',
        '  vec2 p = (vUv2 - 0.5) * vec2(17.6, 22.4) / vec2(8.3, 10.7);',
        '  float r = length(p);',
        '  float m = p.y > 0.0 ? r : abs(p.x);',
        '  float ang = atan(p.y, p.x + 0.00001);',
        '  float lr = log(r + 0.14);',
        '  float th = uT * 0.22 + lr * 1.9;',
        '  float ct = cos(th);',
        '  float st = sin(th);',
        '  vec3 n = texture2D(uN, vec2(p.x * ct - p.y * st, p.x * st + p.y * ct) * 0.42 + 0.3).rgb;',
        '  float braco = 0.5 + 0.5 * cos(3.0 * ang + lr * 5.7 + uT * 0.66 + (n.r - 0.5) * 3.0);',
        '  braco *= braco;',
        '  float fino = 0.5 + 0.5 * cos(7.0 * ang + lr * 12.0 + uT * 1.2 + n.g * 4.0);',
        '  vec3 col = mix(vec3(0.10, 0.05, 0.28), vec3(0.46, 0.25, 0.90), braco * (0.35 + 0.8 * n.r));',
        '  col += vec3(0.60, 0.46, 0.92) * fino * braco * 0.24 * (1.0 - smoothstep(0.25, 1.0, r));',
        '  float nucleo = exp(-r * r * 5.5);',
        '  col = mix(col, vec3(0.92, 0.88, 1.0), nucleo * (0.70 + 0.22 * braco));',
        '  col += vec3(0.42, 0.28, 0.92) * smoothstep(0.70, 1.0, m) * 0.42;',
        // parte baixa mais escura: lutadores sempre legiveis
        '  col *= mix(0.50, 1.0, smoothstep(-1.0, -0.12, p.y));',
        '  col = cdTeto(col * uB, 0.92);',
        '  gl_FragColor = vec4(cdLin(col), 0.97 * (1.0 - smoothstep(0.97, 1.03, m)));',
        SAIDA,
        '}'
      ].join('\n')
    });
    malha('portal_vortex', new T.PlaneGeometry(17.6, 22.4), matVortex, -50, 'vortice');

    var matFeixe = new T.ShaderMaterial({
      uniforms: uniforms(false), transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: VERT_UV,
      fragmentShader: [
        COMUM,
        'varying vec2 vUv2;',
        'void main(){',
        '  float x = vUv2.x * 2.0 - 1.0;',
        '  float y = vUv2.y;',
        '  float n = texture2D(uN, vec2(x * 0.22 + 0.4, y * 2.2 - uT * 0.045)).r;',
        '  float q1 = x / (0.15 + 0.10 * y);',
        '  float q2 = x / (0.42 + 0.22 * y);',
        '  float a = exp(-q1 * q1) * 0.46 + exp(-q2 * q2) * 0.26;',
        '  a *= (1.0 - x * x) * smoothstep(0.0, 0.05, y) * pow(max(1.0 - y, 0.0), 1.6);',
        '  a *= (0.62 + 0.55 * n) * (0.90 + 0.10 * sin(uT * 0.5)) * 0.72 * uB;',
        '  vec3 col = mix(vec3(0.84, 0.76, 1.0), vec3(0.52, 0.34, 1.0), smoothstep(0.0, 0.5, y));',
        '  gl_FragColor = vec4(cdLin(col), clamp(a, 0.0, 0.75));',
        SAIDA,
        '}'
      ].join('\n')
    });
    var feixe = malha('portal_vortex', new T.PlaneGeometry(17, 136), matFeixe, -60, 'feixe');
    feixe.position.set(0, 68, -1.8);

    // ========================================================
    // BRILHOS, NEVOA BAIXA, PARTICULAS E FAISCAS
    // tipo: 0 brilho, 1 nevoa, 2 lasca de cristal, 3 faisca
    // ========================================================
    var matFx = new T.ShaderMaterial({
      uniforms: uniforms(false), transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: [
        'uniform float uT;',
        'attribute vec4 aQua;',
        'attribute vec3 aCol;',
        'attribute vec4 aDat;',
        'varying vec2 vQ;',
        'varying vec3 vC;',
        'varying vec3 vK;',
        'void main(){',
        '  vec3 c = position;',
        '  vec2 q = aQua.xy;',
        '  float k = aDat.x;',
        '  float f = aDat.y;',
        '  float v = aDat.z;',
        '  float a = aDat.w;',
        '  if (k < 0.5) {',
        '    a *= 0.92 + 0.08 * sin(uT * 0.6 + f);',
        '  } else if (k < 1.5) {',
        '    c.x += sin(uT * 0.05 * v + f) * 2.5;',
        '  } else if (k < 2.5) {',
        '    c.x += sin(uT * 0.17 * v + f) * 0.9;',
        '    c.y += sin(uT * 0.23 * v + f * 1.7) * 0.6;',
        '    c.z += cos(uT * 0.13 * v + f) * 0.5;',
        '    float g = uT * 0.3 * v + f;',
        '    q = vec2(q.x * cos(g) - q.y * sin(g), q.x * sin(g) + q.y * cos(g));',
        '    a *= 0.62 + 0.38 * sin(uT * 0.9 * v + f * 5.0);',
        '  } else {',
        '    float vida = fract(uT * 0.045 * v + f * 0.15915);',
        '    c.y += vida * 5.5;',
        '    c.x += sin(vida * 8.0 + f) * 0.45;',
        '    a *= sin(vida * 3.14159);',
        '  }',
        '  vQ = aQua.xy;',
        '  vC = aCol;',
        '  vK = vec3(k, f, a);',
        '  vec4 mv = modelViewMatrix * vec4(c, 1.0);',
        '  mv.xy += q * aQua.zw;',
        '  gl_Position = projectionMatrix * mv;',
        '}'
      ].join('\n'),
      fragmentShader: [
        COMUM,
        'varying vec2 vQ;',
        'varying vec3 vC;',
        'varying vec3 vK;',
        'void main(){',
        '  float r2 = dot(vQ, vQ);',
        '  float a = 0.0;',
        '  if (vK.x < 0.5) {',
        '    a = max(exp(-r2 * 4.5) - 0.0112, 0.0);',
        '  } else if (vK.x < 1.5) {',
        '    float n = texture2D(uN, vec2(vQ.x * 0.35 + vK.y + uT * 0.006, vQ.y * 0.18)).r;',
        '    float y = vQ.y * 0.5 + 0.5;',
        '    a = smoothstep(0.0, 0.35, y) * (1.0 - y) * (1.0 - y);',
        '    a *= (1.0 - smoothstep(0.3, 1.0, abs(vQ.x))) * (0.3 + n) * 1.9;',
        '  } else if (vK.x < 2.5) {',
        '    float d = abs(vQ.x) * 1.8 + abs(vQ.y) * 1.1;',
        '    a = (1.0 - smoothstep(0.62, 0.78, d)) * (vQ.x > 0.0 ? 0.95 : 0.55);',
        '    a += max(exp(-r2 * 5.0) - 0.0068, 0.0) * 0.30;',
        '  } else {',
        '    a = max(exp(-r2 * 7.0) - 0.001, 0.0);',
        '  }',
        '  gl_FragColor = vec4(cdLin(vC), clamp(a * vK.z * uB, 0.0, 0.85));',
        SAIDA,
        '}'
      ].join('\n')
    });

    function camadaFx(nome, lista, ordem) {
      var p = [], q = [], c = [], d = [], ind = [];
      var cantos = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      lista.forEach(function (o, n) {
        for (var k = 0; k < 4; k++) {
          p.push(o.p[0], o.p[1], o.p[2]);
          q.push(cantos[k][0], cantos[k][1], o.s[0], o.s[1]);
          c.push(o.c[0], o.c[1], o.c[2]);
          d.push(o.k, o.f === undefined ? rg() * TAU : o.f, o.v || 1, o.a);
        }
        var b = n * 4;
        ind.push(b, b + 1, b + 2, b, b + 2, b + 3);
      });
      var g = geometria(T, { position: [p, 3], aQua: [q, 4], aCol: [c, 3], aDat: [d, 4] });
      g.setIndex(ind);
      malha(nome, g, matFx, ordem, nome + '_fx').frustumCulled = false;
    }

    // brilhos contidos e nevoa baixa entre os planos
    var fx = [
      { k: 0, p: [0, 13, -75], s: [34, 34], c: [0.55, 0.36, 1], a: 0.44 },
      { k: 0, p: [0, 12, -69], s: [13, 14], c: [0.80, 0.70, 1], a: 0.11 }
    ];
    AGLOMERADOS.forEach(function (s) {
      var t = s[3];
      fx.push({
        k: 0, p: [s[0], chao(s[0], s[1]) + t * 0.45, s[1]],
        s: [t * 0.95, t * 1.05], c: CORES[s[2]], a: 0.17
      });
    });
    [[-20, -20, 17, 1.6], [20, -23, 18, 1.7], [0, -36, 26, 1.8], [-34, -34, 20, 2.6],
     [35, -37, 21, 2.6], [-14, -54, 24, 2.6], [15, -57, 24, 2.6], [-46, -70, 32, 5],
     [47, -74, 33, 5], [0, -104, 52, 7], [-72, -110, 46, 8], [74, -112, 46, 8],
     [-32, -166, 78, 12], [50, -168, 78, 12]
    ].forEach(function (m, n) {
      fx.push({
        k: 1, p: [m[0], chao(m[0], m[1]) + m[3] * 0.72, m[1]], s: [m[2], m[3]],
        c: n % 3 === 0 ? [0.36, 0.42, 0.95] : [0.52, 0.30, 0.86], a: 0.20, v: 0.7 + rg() * 0.6
      });
    });
    camadaFx('fx_brilho_nevoa', fx, -45);

    var pa = [], pb = [], fa = [], fb = [], te;
    for (i = 0; i < 70; i++) {
      te = 0.05 + rg() * 0.10;
      pa.push({
        k: 2, p: [(rg() - 0.5) * 60, 1.6 + rg() * 12, -12 - rg() * 42], s: [te, te * 1.5],
        c: CORES[Math.floor(rg() * 5)], a: 0.55, v: 0.6 + rg() * 0.8
      });
    }
    for (i = 0; i < 44; i++) {
      var an = rg() * TAU, ra = 10.5 + rg() * 8;
      te = 0.13 + rg() * 0.2;
      pb.push({
        k: 2, p: [Math.cos(an) * ra, Math.max(1.5, 12 + Math.sin(an) * ra * 1.1), -68 - rg() * 6], s: [te, te * 1.5],
        c: mix3(CORES[2], [0.85, 0.8, 1], rg()), a: 0.6, v: 0.6 + rg() * 0.8
      });
    }
    for (i = 0; i < 42; i++) {
      var ag = AGLOMERADOS[i % 12];
      te = 0.05 + rg() * 0.05;
      fa.push({
        k: 3, p: [ag[0] + (rg() - 0.5) * ag[3] * 0.6, chao(ag[0], ag[1]) + rg() * 1.5, ag[1] + (rg() - 0.3) * ag[3] * 0.4],
        s: [te, te], c: mix3(CORES[ag[2]], [1, 1, 1], 0.25), a: 0.75, v: 0.6 + rg() * 0.8
      });
    }
    for (i = 0; i < 36; i++) {
      te = 0.03 + rg() * 0.035;
      fb.push({
        k: 3, p: [(rg() - 0.5) * 54, -0.4, -10 - rg() * 20], s: [te, te],
        c: CORES[Math.floor(rg() * 5)], a: 0.65, v: 0.5 + rg() * 0.7
      });
    }
    camadaFx('particulas_cristal_A', pa, -30);
    camadaFx('particulas_cristal_B', pb, -31);
    camadaFx('faiscas_A', fa, -29);
    camadaFx('faiscas_B', fb, -28);

    // ========================================================
    // Animacao e limpeza
    // ========================================================
    root.userData.update = function (tSegundos) {
      if (typeof tSegundos === 'number' && isFinite(tSegundos)) U.t.value = tSegundos;
      var g = CRYSTAL_DIMENSION_STAGE.glow;
      if (typeof g === 'number') U.b.value = g;
    };
    // opcional: chame ao trocar de cenario para liberar memoria
    root.userData.dispose = function () {
      root.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      tex.ruido.dispose();
      tex.rocha.dispose();
      piso.mapa.dispose();
      piso.emissivo.dispose();
    };

    return root;
  }

  // ----------------------------------------------------------
  // Fundo de reserva (scene.background), casado com o ceu
  // ----------------------------------------------------------
  function crystalDimensionSkyTexture(T) {
    var cv = novoCanvas(256, 256), ctx = cv.getContext('2d');
    var gr = ctx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, CRYSTAL_DIMENSION_STAGE.background.top);
    gr.addColorStop(0.55, CRYSTAL_DIMENSION_STAGE.background.middle);
    gr.addColorStop(1, CRYSTAL_DIMENSION_STAGE.background.bottom);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 256, 256);
    [[60, 90, 95, '200,70,160'], [200, 80, 100, '50,110,220'],
     [130, 130, 80, '50,190,150'], [130, 40, 70, '150,100,240']
    ].forEach(function (m) {
      var g = ctx.createRadialGradient(m[0], m[1], 0, m[0], m[1], m[2]);
      g.addColorStop(0, 'rgba(' + m[3] + ',0.20)');
      g.addColorStop(1, 'rgba(' + m[3] + ',0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    var tex = new T.CanvasTexture(cv);
    if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }

  global.CRYSTAL_DIMENSION_STAGE = CRYSTAL_DIMENSION_STAGE;
  global.createCrystalDimensionStage = createCrystalDimensionStage;
  global.crystalDimensionSkyTexture = crystalDimensionSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      CRYSTAL_DIMENSION_STAGE: CRYSTAL_DIMENSION_STAGE,
      createCrystalDimensionStage: createCrystalDimensionStage,
      crystalDimensionSkyTexture: crystalDimensionSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);