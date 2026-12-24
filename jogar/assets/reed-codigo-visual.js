/* ============================================================================
 * reed-codigo-visual.js — Gods X Gods: Eternal War
 * Camada visual do REED ACHERON + ESPADA VERMELHA (mesmo arquivo).
 * Alvo: estilização nível Street Fighter V adaptada a celular fraco.
 *
 * COMO USAR
 *   const reed = applyReedVisualDesign(THREE, reedRoot, {
 *     swordRoot: espadaRoot,   // opcional
 *     renderer: renderer       // opcional (limite real de anisotropia)
 *   });
 *   // a cada frame, delta em SEGUNDOS:
 *   updateReedVisualDesign(reed, delta, { dash: emDash, attack: atacando });
 *   // efeito único:       reed.pulse('dash');  reed.pulse('attack');
 *   // o que foi aplicado: console.log(reed.report);
 *   // voltar ao original: reed.restore();  ou  reed.dispose();
 *
 * O QUE ESTE CÓDIGO NÃO FAZ
 *   - Não resculpe: não cria mecha, dobra ou capa que não exista no GLB.
 *   - Não move vértice, não subdivide, não toca rig, pesos, animação ou pose.
 *   - Não pinta textura nova. Só realça o atlas que já existe.
 *   - Não aplica cicatriz sem UV real ou âncora 3D conferida.
 *   - Não separa a lâmina da espada: o GLB atual é um mesh só. O brilho usa a
 *     COR de cada pixel, o que não é separação de peças.
 *
 * REQUISITOS: THREE global, WebGLRenderer. (WebGPURenderer ignora
 * onBeforeCompile: lá sobram textura, relevo e normais, sem contorno.)
 * ========================================================================== */

var ReedCodigoVisual = (function () {
  'use strict';

  var GLOBAL = typeof globalThis !== 'undefined' ? globalThis
    : (typeof window !== 'undefined' ? window : {});

  /* ==========================================================================
   * 1. FICHA DE DESIGN (dados)
   * ======================================================================== */

  var REED_DESIGN = {
    nome: 'Reed Acheron',
    titulo: 'Semideus, caçador de deuses do panteão grego',
    alturaMetros: 1.80,
    alvoDeQualidade: {
      nivel: 'Street Fighter V adaptado a celular fraco',
      estilo: 'Estilização de jogo de luta AAA, não fotorrealismo',
      prioridades: [
        'silhueta forte e legível de longe',
        'cores vibrantes sem estourar',
        'volume por sombra e contraste',
        'materiais distintos para pele, cabelo, tecido e metal',
        'contorno carmesim separando do cenário'
      ],
      proibido: ['fundo branco', 'borda branca', 'neon estourado',
        'plástico', 'lavado', 'aura genérica']
    },
    cores: {
      padrao: '#ff0000',
      contorno: '#e0122d',
      chamaFora: '#8c0412',
      chamaMeio: '#e01026',
      chamaCentro: '#ff5a2a',
      olhos: '#ffd21a',
      cabelo: '#f4f5f8',
      cicatriz: '#1d0507',
      espada: '#cc0c20'
    },
    aparencia: {
      cabelo: 'Branco, espetado, com mechas e volume',
      olhos: 'Amarelos brilhantes',
      cicatriz: {
        linhas: 3,
        lado: 'olho DIREITO do personagem',
        posicao: 'acima E abaixo do olho',
        historia: 'Levou o ataque ali e fechou o olho na hora'
      },
      roupa: 'Roupa e capa vermelhas, tecido com dobras e caimento',
      // Observado na arte enviada, que não mostra capa solta:
      referenciaVisual: 'Colete vermelho sem mangas com capuz, camiseta preta, ' +
        'calça cargo preta com costura vermelha, munhequeiras pretas, tênis vermelho'
    },
    espada: {
      descricao: 'Lâmina vermelha com runas escuras, fio cinza metálico, ' +
        'guarda preta e vermelha com gema, cabo preto',
      mao: 'Mão fechada segurando o cabo',
      energia: 'Chamas etéreas carmesim combinando com a aura'
    },
    // Referência de design. Este arquivo não altera gameplay nem animação.
    referenciaDeGolpe: {
      impactoCarmesim: 'Sai da mão LIVRE, nunca da mão da espada',
      dash: 'Dash de chamas carmesim'
    },
    posePresentacao: 'Ereto, em guarda, pernas afastadas, espada levantada na mão da frente',
    // Identidade da aura: cada chama se abre em três línguas, como as três
    // linhas da cicatriz.
    assinaturaDaChama: 'Chama de três línguas',
    melhoriaModeloTextura: {
      textura: 'Realce do atlas existente via canvas (nitidez, contraste local, saturação)',
      modelo: 'Mistura de normais suavizadas com as originais, em cópia da geometria',
      relevo: 'Bump derivado da luminância e das bordas da própria textura',
      dependeDeArteNova: [
        'mechas de cabelo modeladas',
        'dobras e capa modeladas',
        'cicatriz sem UV ou âncora conferida',
        'olhos amarelos, se o atlas não tiver íris amarela',
        'lâmina, guarda e cabo separados'
      ]
    }
  };

  /* ==========================================================================
   * 2. OPÇÕES PADRÃO (todas passam por clamp)
   * ======================================================================== */

  var REED_DEFAULTS = {
    quality: 'low',                  // 'low' = celular fraco | 'high'
    // --- Textura ---
    enhanceTexture: true,
    textureSharpness: 0.45,          // 0..1
    textureLocalContrast: 0.22,      // 0..0.6
    textureContrast: 0.10,           // 0..0.3
    textureSaturation: 0.16,         // 0..0.4
    maxTextureSize: 2048,            // acima disso mantém o atlas original
    maxAnisotropy: 4,                // 1..8
    // --- Relevo ---
    proceduralRelief: true,
    proceduralReliefIntensity: 0.5,  // 0..1
    microDetailIntensity: 0.3,       // 0..1
    reliefMaxSize: 512,              // 128..1024
    // --- Modelo (só shading) ---
    smoothNormals: true,
    smoothNormalsStrength: 0.35,     // 0..0.7
    maxSmoothVertices: 120000,
    // --- Luz e material ---
    rimIntensity: 0.6,               // 0..1.2
    volumeIntensity: 0.5,            // 0..1
    // --- Aura ---
    aura: true,
    auraIntensity: 0.75,             // 0..1.2
    // --- Olhos e cicatriz ---
    autoEyesByColor: true,           // só acende pixels que JÁ são amarelos
    eyeIntensity: 0.8,               // 0..1.5
    eyeUV: null,    // [{ u, v, radius, force?, material? }] até 2 olhos
    scarUV: null,   // { u, v, width, height, rotation?, mirror?, material? }
    scarAnchor: null, // { object, position, rotation, width, height, verified:true }
    // --- Espada ---
    swordRoot: null,
    swordOptions: null,              // sobrescreve opções só na espada
    swordGlow: true,
    swordGlowIntensity: 0.7,         // 0..1.2
    swordEmissiveIntensity: 0.55,    // 0..1.2
    swordMetalMax: 0.55,             // teto: sem envMap, metal puro fica preto
    bladeRange: null,                // [inicio, fim] de 0 a 1 no eixo maior
    // --- Geral ---
    height: null,                    // altura no mundo; null = medir
    renderer: null,
    debug: false
  };

  /* ==========================================================================
   * 3. UTILITÁRIOS
   * ======================================================================== */

  function clamp(value, min, max, fallback) {
    if (value === null || value === undefined) return fallback;
    var n = Number(value);
    if (!isFinite(n)) return fallback;
    return n < min ? min : (n > max ? max : n);
  }

  function fract(x) { return x - Math.floor(x); }

  function smoothstepJS(a, b, x) {
    var t = clamp((x - a) / (b - a), 0, 1, 0);
    return t * t * (3 - 2 * t);
  }

  function resolveThree(T) {
    var lib = T || GLOBAL.THREE;
    if (!lib || !lib.Mesh) throw new Error('[Reed] THREE não encontrado.');
    return lib;
  }

  function normalizeOptions(opts) {
    var D = REED_DEFAULTS;
    var o = Object.assign({}, D, opts || {});
    var high = o.quality === 'high';
    function num(key, min, max) { o[key] = clamp(o[key], min, max, D[key]); }
    num('textureSharpness', 0, 1);
    num('textureLocalContrast', 0, 0.6);
    num('textureContrast', 0, 0.3);
    num('textureSaturation', 0, 0.4);
    num('maxTextureSize', 256, 4096);
    num('maxAnisotropy', 1, 8);
    num('proceduralReliefIntensity', 0, 1);
    num('microDetailIntensity', 0, 1);
    num('reliefMaxSize', 128, 1024);
    num('smoothNormalsStrength', 0, 0.7);
    num('maxSmoothVertices', 1000, 400000);
    num('rimIntensity', 0, 1.2);
    num('volumeIntensity', 0, 1);
    num('auraIntensity', 0, 1.2);
    num('eyeIntensity', 0, 1.5);
    num('swordGlowIntensity', 0, 1.2);
    num('swordEmissiveIntensity', 0, 1.2);
    num('swordMetalMax', 0, 1);
    o.auraFlames = Math.round(clamp(o.auraFlames, 4, 20, high ? 16 : 10));
    o.swordFlames = Math.round(clamp(o.swordFlames, 3, 12, high ? 10 : 7));
    return o;
  }

  function hexChannels(hex) {
    var n = parseInt(String(hex).replace('#', ''), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  /** Cor sRGB direta: chamas, que escrevem direto na tela. */
  function hexToDisplay(THREE, hex) {
    var c = hexChannels(hex);
    return new THREE.Vector3(c[0], c[1], c[2]);
  }

  /** Cor linear: usada dentro da iluminação dos materiais. */
  function hexToLinear(THREE, hex) {
    var c = hexChannels(hex).map(function (v) {
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return new THREE.Vector3(c[0], c[1], c[2]);
  }

  /** Compatível com THREE antigo (encoding) e novo (colorSpace). */
  function markAsSRGB(THREE, texture) {
    if ('colorSpace' in texture) texture.colorSpace = THREE.SRGBColorSpace || 'srgb';
    else if (THREE.sRGBEncoding !== undefined) texture.encoding = THREE.sRGBEncoding;
  }

  function anisotropyLimit(o) {
    var limit = o.maxAnisotropy || 4;
    var caps = o.renderer && o.renderer.capabilities;
    if (caps && caps.getMaxAnisotropy) limit = Math.min(limit, caps.getMaxAnisotropy());
    return Math.max(1, limit);
  }

  function isPowerOfTwo(n) { return n > 0 && (n & (n - 1)) === 0; }

  /** Copia encaixe de UV e define filtros. Não usa texture.clone(): em THREE
   *  recente o clone divide a imagem e alteraria o atlas original. */
  function configureDerivedTexture(THREE, source, target, o) {
    target.wrapS = source.wrapS;
    target.wrapT = source.wrapT;
    target.flipY = source.flipY;
    target.offset.copy(source.offset);
    target.repeat.copy(source.repeat);
    target.center.copy(source.center);
    target.rotation = source.rotation;
    target.matrixAutoUpdate = source.matrixAutoUpdate;
    target.matrix.copy(source.matrix);
    if ('channel' in source) target.channel = source.channel;
    var img = target.image;
    var mip = source.generateMipmaps !== false ||
      (isPowerOfTwo(img.width) && isPowerOfTwo(img.height));
    target.generateMipmaps = mip;
    target.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    target.magFilter = THREE.LinearFilter;
    target.anisotropy = anisotropyLimit(o);
    target.needsUpdate = true;
  }

  function createCanvas(w, h) {
    if (typeof document !== 'undefined' && document.createElement) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    }
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
    return null;
  }

  /** Lê os pixels da imagem. Nunca lança erro: devolve { error }. */
  function readImagePixels(image, maxSize, allowDownscale) {
    if (!image) return { error: 'textura sem imagem carregada' };
    if (image.data) return { error: 'textura de dados ou comprimida, não legível em canvas' };
    var w = image.naturalWidth || image.videoWidth || image.width;
    var h = image.naturalHeight || image.videoHeight || image.height;
    if (!w || !h) return { error: 'imagem ainda não carregada' };
    var big = Math.max(w, h);
    if (big > maxSize) {
      // Reduzir o atlas de cor borraria o rosto; só o relevo pode reduzir.
      if (!allowDownscale) {
        return { error: 'atlas de ' + w + 'x' + h + ' acima do teto de ' + maxSize };
      }
      var k = maxSize / big;
      w = Math.max(1, Math.round(w * k));
      h = Math.max(1, Math.round(h * k));
    }
    try {
      var canvas = createCanvas(w, h);
      if (!canvas) return { error: 'canvas indisponível' };
      var ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return { error: 'contexto 2D indisponível' };
      ctx.drawImage(image, 0, 0, w, h);
      return { canvas: canvas, ctx: ctx, w: w, h: h, pixels: ctx.getImageData(0, 0, w, h) };
    } catch (e) {
      return { error: 'navegador bloqueou a leitura (CORS ou memória): ' + e.message };
    }
  }

  function computeLuma(data, count) {
    var luma = new Uint8ClampedArray(count);
    for (var i = 0, p = 0; i < count; i++, p += 4) {
      luma[i] = data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114;
    }
    return luma;
  }

  /** Desfoque de caixa separável; custo não depende do raio. */
  function boxBlur(src, w, h, r) {
    var tmp = new Uint8ClampedArray(src.length);
    var out = new Uint8ClampedArray(src.length);
    var n = 2 * r + 1;
    var x, y, i, s, o;
    for (y = 0; y < h; y++) {
      o = y * w;
      s = src[o] * (r + 1);
      for (i = 1; i <= r; i++) s += src[o + Math.min(i, w - 1)];
      for (x = 0; x < w; x++) {
        tmp[o + x] = s / n;
        s += src[o + Math.min(x + r + 1, w - 1)] - src[o + Math.max(x - r, 0)];
      }
    }
    var sums = new Float64Array(w);
    for (x = 0; x < w; x++) sums[x] = tmp[x] * (r + 1);
    for (i = 1; i <= r; i++) {
      o = Math.min(i, h - 1) * w;
      for (x = 0; x < w; x++) sums[x] += tmp[o + x];
    }
    for (y = 0; y < h; y++) {
      o = y * w;
      var add = Math.min(y + r + 1, h - 1) * w;
      var sub = Math.max(y - r, 0) * w;
      for (x = 0; x < w; x++) {
        out[o + x] = sums[x] / n;
        sums[x] += tmp[add + x] - tmp[sub + x];
      }
    }
    return out;
  }

  /** Percorre a árvore pulando uma subárvore e os efeitos deste arquivo. */
  function walk(node, skip, fn) {
    if (!node || node === skip) return;
    if (node.userData && node.userData.reedEfeito) return;
    fn(node);
    for (var i = 0; i < node.children.length; i++) walk(node.children[i], skip, fn);
  }

  function inverseWorld(THREE, object) {
    var m = new THREE.Matrix4().copy(object.matrixWorld);
    if (m.invert) m.invert(); else m.getInverse(object.matrixWorld);
    return m;
  }

  function noRaycast() {}

  function setVector(target, value) {
    if (!value) return;
    if (Array.isArray(value)) target.set(value[0] || 0, value[1] || 0, value[2] || 0);
    else target.set(value.x || 0, value.y || 0, value.z || 0);
  }

  /* ==========================================================================
   * 4. TEXTURA: OLHOS, CICATRIZ E REALCE DO ATLAS
   * ======================================================================== */

  function isYellowPixel(r, g, b) {
    return r > 140 && g > 105 && b < g * 0.55 && r >= g * 0.92 &&
      r < g * 1.38 && (r - b) > 80;
  }

  /**
   * Procura as íris amarelas nos pixels REAIS do atlas. Só confia quando acha
   * exatamente duas manchas pequenas, compactas, parecidas e próximas.
   */
  function detectYellowEyes(data, w, h, flipY) {
    var cell = Math.max(1, Math.round(Math.max(w, h) / 256));
    var gw = Math.ceil(w / cell), gh = Math.ceil(h / cell);
    var counts = new Uint16Array(gw * gh);
    var x, y, p = 0, total = 0;
    for (y = 0; y < h; y++) {
      var row = Math.floor(y / cell) * gw;
      for (x = 0; x < w; x++, p += 4) {
        if (isYellowPixel(data[p], data[p + 1], data[p + 2])) {
          counts[row + Math.floor(x / cell)]++;
          total++;
        }
      }
    }
    if (!total) return { confident: false, candidates: [], reason: 'nenhum pixel amarelo no atlas' };

    var seen = new Uint8Array(gw * gh);
    var stack = [], spots = [];
    var minPixels = Math.max(6, Math.round(w * h * 0.000006));
    for (var s = 0; s < counts.length; s++) {
      if (!counts[s] || seen[s]) continue;
      var c = { n: 0, sx: 0, sy: 0, x0: gw, x1: 0, y0: gh, y1: 0 };
      stack.push(s); seen[s] = 1;
      while (stack.length) {
        var k = stack.pop();
        var cx = k % gw, cy = (k - cx) / gw, q = counts[k];
        c.n += q; c.sx += cx * q; c.sy += cy * q;
        if (cx < c.x0) c.x0 = cx;
        if (cx > c.x1) c.x1 = cx;
        if (cy < c.y0) c.y0 = cy;
        if (cy > c.y1) c.y1 = cy;
        for (var dy = -1; dy <= 1; dy++) {
          for (var dx = -1; dx <= 1; dx++) {
            var nx = cx + dx, ny = cy + dy;
            if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
            var nk = ny * gw + nx;
            if (counts[nk] && !seen[nk]) { seen[nk] = 1; stack.push(nk); }
          }
        }
      }
      if (c.n >= minPixels) spots.push(c);
    }
    spots.sort(function (a, b) { return b.n - a.n; });

    var candidates = spots.slice(0, 6).map(function (c) {
      var u = (c.sx / c.n + 0.5) * cell / w;
      var v = (c.sy / c.n + 0.5) * cell / h;
      var bw = (c.x1 - c.x0 + 1) * cell / w, bh = (c.y1 - c.y0 + 1) * cell / h;
      return {
        u: u, v: flipY ? 1 - v : v,
        radius: Math.max(bw, bh) * 0.68,
        pixels: c.n,
        aspect: Math.max(bw, bh) / Math.max(1e-6, Math.min(bw, bh))
      };
    });

    var ok = false, reason = 'encontradas ' + spots.length + ' manchas amarelas; esperado: 2';
    if (spots.length === 2) {
      var a = candidates[0], b = candidates[1];
      var dist = Math.sqrt(Math.pow(a.u - b.u, 2) + Math.pow(a.v - b.v, 2));
      ok = a.pixels / b.pixels <= 2.5 && a.pixels < w * h * 0.0015 &&
        a.aspect < 3 && b.aspect < 3 && dist < 0.25 &&
        (a.pixels + b.pixels) > total * 0.7;
      reason = ok ? 'duas íris amarelas compactas' : 'duas manchas amarelas sem formato de par de olhos';
    }
    return { confident: ok, candidates: candidates, reason: reason };
  }

  /** Um risco afinado nas pontas. */
  function drawSlash(ctx, x0, y0, x1, y1, width, bend) {
    var dx = x1 - x0, dy = y1 - y0;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx + nx * width, my + ny * width, x1, y1);
    ctx.quadraticCurveTo(mx - nx * width, my - ny * width, x0, y0);
    ctx.fill();
  }

  /** Três linhas ACIMA e três ABAIXO; o vão central é o olho. */
  function drawScar(ctx, cx, cy, w, h, rotation, mirror) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation || 0);
    ctx.scale(mirror ? -1 : 1, 1);
    for (var i = -1; i <= 1; i++) {
      var x = i * w * 0.27;
      var slant = w * 0.05;
      var extra = i === 0 ? 0.04 : 0;     // a linha do meio é a mais longa
      ctx.fillStyle = REED_DESIGN.cores.cicatriz;
      drawSlash(ctx, x + slant, -h * (0.43 + extra), x + slant * 0.3, -h * 0.13, w * 0.055, w * 0.015);
      drawSlash(ctx, x - slant * 0.3, h * 0.12, x - slant, h * (0.44 + extra), w * 0.065, -w * 0.015);
      ctx.fillStyle = 'rgba(150,18,30,0.55)';
      drawSlash(ctx, x + slant * 0.9, -h * 0.36, x + slant * 0.4, -h * 0.18, w * 0.018, 0);
      drawSlash(ctx, x - slant * 0.4, h * 0.17, x - slant * 0.9, h * 0.36, w * 0.020, 0);
    }
    ctx.restore();
  }

  /** Textura transparente da cicatriz. Só gera; não aplica em nada. */
  function createReedScarTexture(T, opts) {
    var THREE = resolveThree(T);
    var size = Math.round(clamp(opts && opts.size, 64, 512, 256));
    var canvas = createCanvas(size, size);
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    drawScar(ctx, size / 2, size / 2, size * 0.9, size * 0.98, 0, !!(opts && opts.mirror));
    var texture = new THREE.CanvasTexture(canvas);
    markAsSRGB(THREE, texture);
    texture.anisotropy = 2;
    texture.name = 'reed_cicatriz_tres_linhas';
    texture.needsUpdate = true;
    return texture;
  }

  /**
   * Realça o atlas numa CÓPIA em canvas do mesmo tamanho.
   * Retorna { texture, applied, reason, eyes, scarPainted }.
   * Em falha, texture é a original, intacta.
   */
  function enhanceReedTextureImage(T, texture, opts) {
    var THREE = resolveThree(T);
    var o = normalizeOptions(opts);
    var result = { texture: texture, applied: false, reason: '', eyes: null, scarPainted: false };
    if (!texture || texture.isCompressedTexture) {
      result.reason = texture ? 'textura comprimida, não legível em canvas' : 'sem textura';
      return result;
    }
    var img = readImagePixels(texture.image, o.maxTextureSize, false);
    if (img.error) { result.reason = img.error; return result; }

    var w = img.w, h = img.h, count = w * h, d = img.pixels.data;
    var i, p;
    result.eyes = detectYellowEyes(d, w, h, texture.flipY);

    // O canvas perde a cor de pixels transparentes, o que criaria costura
    // escura no modelo. Com alfa relevante, mantém o atlas original.
    var translucent = 0;
    for (i = 0, p = 3; i < count; i++, p += 4) if (d[p] < 250) translucent++;
    if (translucent > count * 0.001) {
      result.reason = 'atlas com transparência; original mantido para não criar costura';
      return result;
    }

    var luma = computeLuma(d, count);
    var fine = boxBlur(luma, w, h, 1);
    var broad = boxBlur(luma, w, h, Math.max(4, Math.round(Math.max(w, h) / 128)));
    var sharp = o.textureSharpness * 1.4, local = o.textureLocalContrast;
    var contrast = o.textureContrast, satBoost = o.textureSaturation;

    for (i = 0, p = 0; i < count; i++, p += 4) {
      var r = d[p], g = d[p + 1], b = d[p + 2], L = luma[i];
      var delta = sharp * (L - fine[i]) + local * (L - broad[i]);
      if (delta > 20) delta = 20; else if (delta < -20) delta = -20;  // sem halo
      var c = L - 128;
      var L2 = L + delta + contrast * c * (1 - Math.abs(c) / 128);
      var mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
      var mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
      var sat = mx > 0 ? (mx - mn) / mx : 0;
      var boost = satBoost * (1 - sat * 0.5);
      if (r > 60 && r > 1.8 * (g > b ? g : b)) boost = satBoost * 0.9;            // vermelho
      else if (r > g && g > b && g > r * 0.58 && b > r * 0.4) boost *= 0.4;       // pele
      else if (L > 165 && sat < 0.12) boost = -0.35;                              // branco limpo
      var k = 1 + boost;
      d[p] = L2 + (r - L) * k;
      d[p + 1] = L2 + (g - L) * k;
      d[p + 2] = L2 + (b - L) * k;
    }
    img.ctx.putImageData(img.pixels, 0, 0);

    if (o.scarUV && isFinite(o.scarUV.u) && isFinite(o.scarUV.v) &&
        o.scarUV.width > 0 && o.scarUV.height > 0) {
      var sv = texture.flipY ? 1 - o.scarUV.v : o.scarUV.v;
      drawScar(img.ctx, o.scarUV.u * w, sv * h, o.scarUV.width * w,
        o.scarUV.height * h, o.scarUV.rotation, o.scarUV.mirror);
      result.scarPainted = true;
    }

    var out = new THREE.CanvasTexture(img.canvas);
    configureDerivedTexture(THREE, texture, out, o);
    markAsSRGB(THREE, out);
    out.name = (texture.name || 'atlas') + '_reed_realcado';
    result.texture = out;
    result.applied = true;
    result.reason = 'realçado em ' + w + 'x' + h;
    return result;
  }

  /* ==========================================================================
   * 5. RELEVO PROCEDURAL
   * ======================================================================== */

  /**
   * Bump derivado da própria textura. Pele recebe pouco relevo e amarelo quase
   * nenhum, para proteger rosto e olhos.
   * opts.protectUV: [{ u, v, radius }] zera o relevo nessas áreas.
   */
  function createReedProceduralReliefTexture(T, texture, opts) {
    var THREE = resolveThree(T);
    var o = normalizeOptions(opts);
    var result = { texture: null, applied: false, reason: '' };
    if (!texture || texture.isCompressedTexture) {
      result.reason = texture ? 'textura comprimida, não legível em canvas' : 'sem textura';
      return result;
    }
    var img = readImagePixels(texture.image, o.reliefMaxSize, true);
    if (img.error) { result.reason = img.error; return result; }

    var w = img.w, h = img.h, d = img.pixels.data;
    var luma = computeLuma(d, w * h);
    var fine = boxBlur(luma, w, h, 1);
    var broad = boxBlur(luma, w, h, Math.max(3, Math.round(Math.max(w, h) / 64)));
    var micro = o.microDetailIntensity * 14;
    var protect = opts && opts.protectUV ? opts.protectUV : [];

    for (var y = 0; y < h; y++) {
      var up = Math.max(y - 1, 0) * w, down = Math.min(y + 1, h - 1) * w, row = y * w;
      for (var x = 0; x < w; x++) {
        var i = row + x, p = i * 4;
        var r = d[p], g = d[p + 1], b = d[p + 2];
        var gx = fine[row + Math.min(x + 1, w - 1)] - fine[row + Math.max(x - 1, 0)];
        var gy = fine[down + x] - fine[up + x];
        var edge = Math.min(60, Math.abs(gx) + Math.abs(gy));
        var form = luma[i] - broad[i];
        if (form > 50) form = 50; else if (form < -50) form = -50;

        var weight = 1, microWeight = 1;
        if (isYellowPixel(r, g, b)) { weight = 0.1; microWeight = 0; }
        else if (r > g && g > b && g > r * 0.55 && g < r * 0.92 && b > r * 0.35 && r > 70) {
          weight = 0.3; microWeight = 0.15;                       // pele
        } else if (luma[i] > 140 && Math.max(r, g, b) - Math.min(r, g, b) < 28) {
          weight = 1.25; microWeight = 0.5;                       // cabelo branco
        }
        for (var k = 0; k < protect.length; k++) {
          var pu = (x + 0.5) / w - protect[k].u;
          var tv = (y + 0.5) / h;
          var pv = (texture.flipY ? 1 - tv : tv) - protect[k].v;
          var fade = smoothstepJS(1, 1.6, Math.sqrt(pu * pu + pv * pv) / Math.max(1e-5, protect[k].radius));
          weight *= fade; microWeight *= fade;
        }
        var n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        var height = 128 + weight * (form * 1.1 - edge * 0.45) +
          microWeight * micro * (n - Math.floor(n) - 0.5);
        d[p] = d[p + 1] = d[p + 2] = height;
        d[p + 3] = 255;
      }
    }
    img.ctx.putImageData(img.pixels, 0, 0);
    var out = new THREE.CanvasTexture(img.canvas);
    configureDerivedTexture(THREE, texture, out, o);
    out.anisotropy = 1;       // relevo não precisa; economiza GPU
    out.name = (texture.name || 'atlas') + '_reed_relevo';
    result.texture = out;
    result.applied = true;
    result.reason = 'gerado em ' + w + 'x' + h;
    return result;
  }

  /** O significado de bumpScale mudou entre versões do THREE; aqui a versão é
   *  detectada pelo próprio shader. */
  function resolveBumpScale(THREE, intensity, worldSize) {
    var chunk = THREE.ShaderChunk && THREE.ShaderChunk.bumpmap_pars_fragment;
    var normalized = !!chunk && /normalize\(\s*dFdx/.test(chunk);
    var scale = intensity * 1.4;
    return normalized ? scale : scale * (worldSize || 1.8) / 400;
  }

  /* ==========================================================================
   * 6. MODELO: SUAVIZAÇÃO SEGURA DE NORMAIS
   * ======================================================================== */

  /**
   * Mistura normais suavizadas com as originais, numa cópia da geometria.
   * Une vértices de mesma posição só no CÁLCULO, para não marcar costura de UV,
   * e preserva quinas duras. Nenhum vértice se move.
   * Retorna { geometry, applied, reason }.
   */
  function smoothReedGeometryNormals(T, geometry, opts) {
    var THREE = resolveThree(T);
    var o = opts || {};
    var strength = clamp(o.strength !== undefined ? o.strength : o.smoothNormalsStrength, 0, 0.7, 0.35);
    var maxVertices = clamp(o.maxSmoothVertices, 1000, 400000, 120000);
    function skip(reason) { return { geometry: geometry, applied: false, reason: reason }; }

    if (!geometry || !geometry.attributes || !geometry.attributes.position) return skip('geometria inválida');
    if (!geometry.index) return skip('geometria sem índice; mantida como está');
    if (!geometry.attributes.normal) return skip('geometria sem normais; mantida como está');
    if (geometry.morphAttributes && geometry.morphAttributes.normal &&
        geometry.morphAttributes.normal.length) return skip('morph de normal presente; mantida como está');
    if (strength <= 0) return skip('intensidade zero');

    var pos = geometry.attributes.position, nor = geometry.attributes.normal, index = geometry.index;
    var n = pos.count, i;
    if (n > maxVertices) return skip(n + ' vértices, acima do teto de ' + maxVertices);

    var x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    for (i = 0; i < n; i++) {
      var ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i);
      if (ax < x0) x0 = ax;
      if (ax > x1) x1 = ax;
      if (ay < y0) y0 = ay;
      if (ay > y1) y1 = ay;
      if (az < z0) z0 = az;
      if (az > z1) z1 = az;
    }
    var extent = Math.max(x1 - x0, y1 - y0, z1 - z0);
    if (!(extent > 0) || !isFinite(extent)) return skip('geometria degenerada');

    var q = 131071 / extent, groups = new Map(), groupOf = new Uint32Array(n), total = 0;
    for (i = 0; i < n; i++) {
      var key = Math.round((pos.getX(i) - x0) * q) +
        Math.round((pos.getY(i) - y0) * q) * 131072 +
        Math.round((pos.getZ(i) - z0) * q) * 17179869184;
      var id = groups.get(key);
      if (id === undefined) { id = total++; groups.set(key, id); }
      groupOf[i] = id;
    }

    var acc = new Float64Array(total * 3);
    for (i = 0; i + 2 < index.count; i += 3) {
      var a = index.getX(i), b = index.getX(i + 1), c = index.getX(i + 2);
      var px = pos.getX(a), py = pos.getY(a), pz = pos.getZ(a);
      var ux = pos.getX(b) - px, uy = pos.getY(b) - py, uz = pos.getZ(b) - pz;
      var vx = pos.getX(c) - px, vy = pos.getY(c) - py, vz = pos.getZ(c) - pz;
      var fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
      var ga = groupOf[a] * 3, gb = groupOf[b] * 3, gc = groupOf[c] * 3;
      acc[ga] += fx; acc[ga + 1] += fy; acc[ga + 2] += fz;
      if (gb !== ga) { acc[gb] += fx; acc[gb + 1] += fy; acc[gb + 2] += fz; }
      if (gc !== ga && gc !== gb) { acc[gc] += fx; acc[gc + 1] += fy; acc[gc + 2] += fz; }
    }

    var out = new Float32Array(n * 3);
    for (i = 0; i < n; i++) {
      var nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i);
      var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      var g3 = groupOf[i] * 3;
      var sx = acc[g3], sy = acc[g3 + 1], sz = acc[g3 + 2];
      var sl = Math.sqrt(sx * sx + sy * sy + sz * sz);
      if (sl > 1e-20) {
        sx /= sl; sy /= sl; sz /= sl;
        var t = strength * smoothstepJS(0.42, 0.90, nx * sx + ny * sy + nz * sz);
        nx += (sx - nx) * t; ny += (sy - ny) * t; nz += (sz - nz) * t;
        nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
      }
      out[i * 3] = nx; out[i * 3 + 1] = ny; out[i * 3 + 2] = nz;
    }

    var copy = geometry.clone();     // pesos, índices e UV vão idênticos
    copy.setAttribute('normal', new THREE.BufferAttribute(out, 3));
    copy.name = (geometry.name || 'geometria') + '_reed_normais';
    return { geometry: copy, applied: true, reason: n + ' vértices, mistura de ' + strength.toFixed(2) };
  }

  /* ==========================================================================
   * 7. SHADERS DOS MATERIAIS (injeção leve, sem passe extra)
   * ======================================================================== */

  // Como o corpo é um atlas único, os tipos de material são estimados pela COR
  // de cada pixel. Isso dá resposta de luz própria a cabelo, pele, vermelho e
  // preto, mas não é separação real: outro item branco responde como cabelo.
  var BODY_PARS = [
    'uniform vec3 uReedRimCor;',
    'uniform float uReedRim;',
    'uniform float uReedPulso;',
    'uniform float uReedVolume;',
    'uniform vec4 uReedParte;',       // cabelo, pele, vermelho, preto
    'uniform float uReedForcar;',
    'uniform vec4 uReedOlhoA;',       // u, v, raio, modo (0 off, 1 amarelo, 2 forçado)
    'uniform vec4 uReedOlhoB;',
    'uniform vec3 uReedOlhoCor;',
    'uniform float uReedOlhoForca;',
    'varying vec2 vReedUv;',
    'float reedOlho( vec4 o, float amarelo, float lum ) {',
    '  float d = distance( vReedUv, o.xy ) / max( o.z, 0.0001 );',
    '  float dentro = 1.0 - smoothstep( 0.75, 1.0, d );',
    '  float forcado = smoothstep( 0.05, 0.18, lum );',
    '  return dentro * step( 0.5, o.w ) * mix( amarelo, forcado, step( 1.5, o.w ) );',
    '}'
  ].join('\n');

  var COLOR_ANALYSIS = [
    '  vec3 rV = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition );',
    '  float rNV = clamp( dot( reedN, rV ), 0.0, 1.0 );',
    '  float rBorda = 1.0 - rNV;',
    '  vec3 rA = diffuseColor.rgb;',
    '  float rMx = max( rA.r, max( rA.g, rA.b ) );',
    '  float rMn = min( rA.r, min( rA.g, rA.b ) );',
    '  float rSat = ( rMx - rMn ) / max( rMx, 0.001 );',
    '  float rGR = rA.g / max( rA.r, 0.001 );',
    '  float rBR = rA.b / max( rA.r, 0.001 );',
    '  float rVerm = smoothstep( 0.015, 0.07, rA.r ) * ( 1.0 - smoothstep( 0.12, 0.30, max( rGR, rBR ) ) );'
  ].join('\n');

  var BODY_MAIN = [
    '{',
    COLOR_ANALYSIS,
    '  float rBranco = smoothstep( 0.22, 0.50, rMn ) * ( 1.0 - smoothstep( 0.15, 0.35, rSat ) );',
    '  float rPele = smoothstep( 0.06, 0.18, rA.r ) * smoothstep( 0.32, 0.44, rGR )',
    '    * ( 1.0 - smoothstep( 0.78, 0.92, rGR ) ) * smoothstep( 0.12, 0.22, rBR )',
    '    * ( 1.0 - smoothstep( 0.0, 0.08, rA.b - rA.g ) );',
    '  float rPreto = 1.0 - smoothstep( 0.02, 0.07, rMx );',
    '  vec4 rM = mix( vec4( rBranco, rPele, rVerm, rPreto ), uReedParte, uReedForcar );',
    // Volume: sombra colorida na virada da forma e leve luz de cima.
    '  vec3 rSombra = mix( vec3( 0.80, 0.74, 0.80 ), vec3( 1.0, 0.66, 0.56 ), rM.y );',
    '  rSombra = mix( rSombra, vec3( 0.70, 0.76, 0.92 ), rM.x );',
    '  float rForma = smoothstep( 0.05, 0.70, rNV );',
    '  float rTopo = 0.5 + 0.5 * reedN.y;',
    '  diffuseColor.rgb *= mix( rSombra * ( 1.0 - 0.55 * uReedVolume ), vec3( 1.0 ), rForma );',
    '  diffuseColor.rgb *= mix( 1.0 - 0.22 * uReedVolume, 1.0 + 0.08 * uReedVolume, rTopo );',
    '  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 1.10, 0.82, 0.84 ), rM.z * 0.6 );',
    '  diffuseColor.rgb += rM.w * vec3( 0.012, 0.008, 0.010 ) * rTopo;',
    '  #ifdef STANDARD',
    '    roughnessFactor = mix( roughnessFactor, 0.46, rM.x * 0.7 );',
    '    roughnessFactor = mix( roughnessFactor, 0.54, rM.y * 0.6 );',
    '    roughnessFactor = mix( roughnessFactor, 0.78, rM.z * 0.6 );',
    '    roughnessFactor = mix( roughnessFactor, 0.52, rM.w * 0.5 );',
    '    metalnessFactor *= 1.0 - 0.85 * clamp( max( rM.x, max( rM.y, rM.z ) ), 0.0, 1.0 );',
    '  #endif',
    // Contorno carmesim, mais forte em cima, com corte estilizado.
    '  float rCont = smoothstep( 0.52, 0.92, rBorda ) * mix( 0.45, 1.0, smoothstep( -0.5, 0.7, reedN.y ) );',
    '  vec3 rSoma = uReedRimCor * rCont * uReedRim * ( 1.0 + uReedPulso );',
    // Pele viva, faixa de luz no cabelo (quebrada pelo relevo) e tecido.
    '  rSoma += rM.y * rA * vec3( 0.16, 0.035, 0.02 ) * smoothstep( 0.15, 0.60, rBorda ) * ( 1.0 - rCont );',
    '  float rFaixa = smoothstep( 0.30, 0.50, normal.y ) * ( 1.0 - smoothstep( 0.55, 0.80, normal.y ) );',
    '  rSoma += rM.x * rA * vec3( 0.15, 0.155, 0.17 ) * rFaixa;',
    '  rSoma += rM.z * rA * vec3( 0.30, 0.05, 0.06 ) * rBorda * rBorda;',
    '  float rAmar = smoothstep( 0.10, 0.25, rA.r ) * smoothstep( 0.42, 0.55, rGR )',
    '    * ( 1.0 - smoothstep( 0.16, 0.30, rBR ) );',
    '  float rOlho = max( reedOlho( uReedOlhoA, rAmar, rMx ), reedOlho( uReedOlhoB, rAmar, rMx ) );',
    '  rSoma += uReedOlhoCor * rOlho * uReedOlhoForca;',
    '  totalEmissiveRadiance += min( rSoma, vec3( 0.95 ) );',   // teto antiestouro
    '}'
  ].join('\n');

  var SWORD_PARS = [
    'uniform vec3 uReedRimCor;',
    'uniform float uReedRim;',
    'uniform float uReedPulso;',
    'uniform float uReedLamina;',
    'uniform float uReedMetalMax;',
    'uniform vec3 uReedEixo;',
    'uniform vec2 uReedFaixa;',
    'uniform float uReedBrilhoPos;',
    'uniform float uReedBrilho;',
    'varying vec3 vReedPos;'
  ].join('\n');

  var SWORD_MAIN = [
    '{',
    COLOR_ANALYSIS,
    '  float rCinza = smoothstep( 0.02, 0.10, rMx ) * ( 1.0 - smoothstep( 0.15, 0.35, rSat ) );',
    '  diffuseColor.rgb *= mix( 0.62, 1.0, smoothstep( 0.05, 0.65, rNV ) );',
    '  #ifdef STANDARD',
    '    roughnessFactor = min( roughnessFactor, mix( 0.40, 0.26, rCinza ) );',
    '    metalnessFactor = min( max( metalnessFactor, 0.35 ), uReedMetalMax );',
    '  #endif',
    // Reflexo estilizado em faixas: metal legível mesmo sem envMap.
    '  vec3 rR = reflect( -rV, normal );',
    '  float rCeu = 0.18 * smoothstep( -0.10, 0.50, rR.y )',
    '    + 0.55 * smoothstep( 0.42, 0.50, rR.y ) * ( 1.0 - smoothstep( 0.72, 0.86, rR.y ) );',
    '  vec3 rSoma = rA * rCeu * ( 0.55 + 0.65 * rCinza );',
    '  rSoma += rCinza * vec3( 0.20, 0.17, 0.17 ) * smoothstep( 0.55, 0.95, rBorda );',
    '  rSoma += uReedRimCor * smoothstep( 0.55, 0.95, rBorda ) * uReedRim * ( 0.7 + uReedPulso );',
    // Energia só nos pixels vermelhos da própria textura.
    '  rSoma += rVerm * uReedRimCor * uReedLamina * ( 0.28 + 0.60 * uReedPulso );',
    // Fio de luz que corre pela espada.
    '  float rT = ( dot( vReedPos, uReedEixo ) - uReedFaixa.x ) / max( uReedFaixa.y, 0.0001 );',
    '  float rFio = 1.0 - smoothstep( 0.0, 0.07, abs( rT + reedN.x * 0.05 - uReedBrilhoPos ) );',
    '  rSoma += rFio * uReedBrilho * ( 0.35 + 0.65 * rCinza ) * vec3( 1.0, 0.55, 0.50 );',
    '  totalEmissiveRadiance += min( rSoma, vec3( 0.95 ) );',
    '}'
  ].join('\n');

  function insertAfter(source, anchor, code) {
    return source.replace(anchor, function (m) { return m + '\n' + code + '\n'; });
  }

  function injectReedShader(material, original, uniforms, isSword, onMissing) {
    material.onBeforeCompile = function (shader, renderer) {
      if (typeof original.onBeforeCompile === 'function') {
        original.onBeforeCompile.call(material, shader, renderer);
      }
      var fs = shader.fragmentShader, vs = shader.vertexShader;
      var ready = fs.indexOf('#include <common>') >= 0 &&
        fs.indexOf('#include <normal_fragment_begin>') >= 0 &&
        fs.indexOf('#include <emissivemap_fragment>') >= 0 &&
        vs.indexOf('#include <common>') >= 0 && vs.indexOf('#include <begin_vertex>') >= 0;
      if (!ready) { onMissing(); return; }
      Object.keys(uniforms).forEach(function (k) { shader.uniforms[k] = uniforms[k]; });
      vs = insertAfter(vs, '#include <common>', isSword ? 'varying vec3 vReedPos;' : 'varying vec2 vReedUv;');
      // Apenas repassa dados; transformed (posição final) não é alterado.
      vs = insertAfter(vs, '#include <begin_vertex>', isSword ? 'vReedPos = position;' : 'vReedUv = uv;');
      fs = insertAfter(fs, '#include <common>', isSword ? SWORD_PARS : BODY_PARS);
      fs = insertAfter(fs, '#include <normal_fragment_begin>', 'vec3 reedN = normal;');
      fs = insertAfter(fs, '#include <emissivemap_fragment>', isSword ? SWORD_MAIN : BODY_MAIN);
      shader.vertexShader = vs;
      shader.fragmentShader = fs;
    };
    var baseKey = typeof original.customProgramCacheKey === 'function'
      ? original.customProgramCacheKey() : '';
    material.customProgramCacheKey = function () {
      return 'reed-' + (isSword ? 'espada' : 'corpo') + '|' + baseKey;
    };
    material.needsUpdate = true;
  }

  /* ==========================================================================
   * 8. CHAMAS ETÉREAS (1 draw call na aura, 1 na espada)
   * ======================================================================== */

  var FLAME_VERTEX = [
    'uniform float uTempo;',
    'uniform float uReforco;',
    'uniform float uRecuo;',
    'uniform vec3 uVento;',
    'attribute vec2 aCanto;',
    'attribute vec4 aChama;',       // largura, altura, fase, velocidade
    'varying vec2 vP;',
    'varying float vFade;',
    'varying float vFase;',
    'varying float vT;',
    'void main() {',
    '  float vida = fract( uTempo * aChama.w + aChama.z );',
    '  float esc = length( modelMatrix[ 1 ].xyz );',
    '  vec4 mv = modelViewMatrix * vec4( position, 1.0 );',
    '  float alt = aChama.y * esc * ( 0.55 + 0.45 * smoothstep( 0.0, 0.25, vida ) ) * ( 1.0 + 0.55 * uReforco );',
    '  float larg = aChama.x * esc * ( 1.0 - 0.35 * vida ) * ( 1.0 + 0.20 * uReforco );',
    // Sobe sempre para o alto do MUNDO, mesmo com a espada girando.
    '  vec2 cima = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xy + vec2( 0.0, 0.001 ) );',
    '  vec2 lado = vec2( cima.y, -cima.x );',
    '  vec2 vento = ( viewMatrix * vec4( uVento, 0.0 ) ).xy * esc;',
    '  float y = aCanto.y;',
    '  mv.xy += lado * aCanto.x * larg + cima * ( y * alt + vida * aChama.y * esc * 0.45 ) + vento * y * y;',
    // Recuo: a chama fica atrás do corpo, sem cobrir rosto nem textura.
    '  mv.z -= uRecuo * esc;',
    '  vP = aCanto;',
    '  vFade = sin( vida * 3.14159265 );',
    '  vFase = aChama.z;',
    '  vT = mod( uTempo, 6.2831853 );',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var FLAME_FRAGMENT = [
    'uniform vec3 uCorFora;',
    'uniform vec3 uCorMeio;',
    'uniform vec3 uCorCentro;',
    'uniform float uIntensidade;',
    'uniform float uReforco;',
    'varying vec2 vP;',
    'varying float vFade;',
    'varying float vFase;',
    'varying float vT;',
    'float lingua( vec2 p, float abre, float alt ) {',
    '  float h = clamp( p.y / alt, 0.0, 1.0 );',
    '  float larg = ( 0.26 - 0.10 * h + 0.62 * h * ( 1.0 - h ) ) * pow( 1.0 - h, 0.7 );',
    '  return larg - abs( p.x - abre * h * h );',
    '}',
    'void main() {',
    '  vec2 p = vP;',
    '  p.x += sin( p.y * 6.5 - vT * 9.0 + vFase * 40.0 ) * 0.13 * p.y;',
    '  p.x += sin( p.y * 14.0 - vT * 15.0 + vFase * 23.0 ) * 0.05 * p.y;',
    '  float d = lingua( p, 0.0, 1.0 );',            // três línguas = três cicatrizes
    '  d = max( d, lingua( p, -0.62, 0.74 ) );',
    '  d = max( d, lingua( p, 0.62, 0.66 ) );',
    '  float fora = smoothstep( 0.0, 0.08, d );',
    '  float meio = smoothstep( 0.07, 0.18, d );',
    '  float centro = smoothstep( 0.17, 0.30, d ) * ( 1.0 - p.y );',
    '  vec3 cor = mix( uCorFora, uCorMeio, meio ) + uCorCentro * centro * ( 0.35 + 0.45 * uReforco );',
    '  float a = fora * vFade * smoothstep( 0.0, 0.16, p.y ) * uIntensidade * 0.7;',
    '  gl_FragColor = vec4( cor, clamp( a, 0.0, 1.0 ) );',
    '}'
  ].join('\n');

  /** flames: [{ x, y, z, w, h, phase, speed }] em unidades relativas. */
  function createFlameMesh(THREE, flames, config) {
    var n = flames.length;
    var pos = new Float32Array(n * 12), corner = new Float32Array(n * 8);
    var param = new Float32Array(n * 16), index = new Uint16Array(n * 6);
    var corners = [-1, 0, 1, 0, 1, 1, -1, 1];
    for (var i = 0; i < n; i++) {
      var f = flames[i];
      for (var c = 0; c < 4; c++) {
        var v = i * 4 + c;
        pos[v * 3] = f.x; pos[v * 3 + 1] = f.y; pos[v * 3 + 2] = f.z;
        corner[v * 2] = corners[c * 2]; corner[v * 2 + 1] = corners[c * 2 + 1];
        param[v * 4] = f.w; param[v * 4 + 1] = f.h;
        param[v * 4 + 2] = f.phase; param[v * 4 + 3] = f.speed;
      }
      var b = i * 4;
      index.set([b, b + 1, b + 2, b, b + 2, b + 3], i * 6);
    }
    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute('aCanto', new THREE.BufferAttribute(corner, 2));
    geometry.setAttribute('aChama', new THREE.BufferAttribute(param, 4));
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    // Limites justos aos pontos-base, para a chama quase não influenciar
    // cálculos de caixa feitos sobre o personagem.
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    var cores = REED_DESIGN.cores;
    var material = new THREE.ShaderMaterial({
      uniforms: {
        uTempo: { value: 0 },
        uReforco: { value: 0 },
        uRecuo: { value: config.push },
        uVento: { value: new THREE.Vector3() },
        uIntensidade: { value: config.intensity },
        uCorFora: { value: hexToDisplay(THREE, cores.chamaFora) },
        uCorMeio: { value: hexToDisplay(THREE, cores.chamaMeio) },
        uCorCentro: { value: hexToDisplay(THREE, cores.chamaCentro) }
      },
      vertexShader: FLAME_VERTEX,
      fragmentShader: FLAME_FRAGMENT,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    material.toneMapped = false;

    var mesh = new THREE.Mesh(geometry, material);
    mesh.name = config.name;
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.renderOrder = 2;
    mesh.raycast = noRaycast;           // não interfere em clique ou colisão por raio
    mesh.userData.reedEfeito = true;
    return mesh;
  }

  /** Aura do corpo em unidades de altura (0 = pés, 1 = topo). Retorna Mesh. */
  function createReedCrimsonFlameAura(T, opts) {
    var THREE = resolveThree(T);
    var o = normalizeOptions(opts);
    var flames = [];
    for (var i = 0; i < o.auraFlames; i++) {
      var y = 0.02 + 0.72 * fract(i * 0.382 + 0.07);
      var radius = 0.17 - 0.10 * (y / 0.74);
      var angle = i * 2.39996;
      var small = i % 4 === 3;          // línguas soltas no lugar de partículas
      var vary = fract(i * 0.618 + 0.13);
      flames.push({
        x: Math.cos(angle) * radius,
        y: small ? y + 0.12 : y,
        z: Math.sin(angle) * radius * 0.7,
        w: small ? 0.045 : 0.10 + 0.05 * vary,
        h: small ? 0.16 : 0.34 + 0.18 * vary,
        phase: vary,
        speed: 0.45 + 0.30 * fract(i * 0.271)
      });
    }
    return createFlameMesh(THREE, flames, {
      name: 'reed_aura_carmesim', intensity: o.auraIntensity, push: 0.16
    });
  }

  /**
   * Mede a espada e estima onde fica a lâmina: a guarda é o ponto mais largo e
   * a lâmina é o lado mais comprido. É estimativa pela silhueta; se errar,
   * informe opts.bladeRange.
   */
  function analyzeSword(THREE, swordRoot, bladeRange) {
    swordRoot.updateMatrixWorld(true);
    var inv = inverseWorld(THREE, swordRoot);
    var box = new THREE.Box3(), v = new THREE.Vector3(), rel = new THREE.Matrix4();
    var meshes = [];
    walk(swordRoot, null, function (node) {
      if (node.isMesh && node.geometry && node.geometry.attributes.position) meshes.push(node);
    });
    function eachPoint(fn) {
      meshes.forEach(function (mesh) {
        rel.multiplyMatrices(inv, mesh.matrixWorld);
        var p = mesh.geometry.attributes.position;
        var step = Math.max(1, Math.ceil(p.count / 15000));
        for (var i = 0; i < p.count; i += step) fn(v.fromBufferAttribute(p, i).applyMatrix4(rel));
      });
    }
    eachPoint(function (pt) { box.expandByPoint(pt); });
    if (!meshes.length || box.isEmpty()) return null;

    var size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
    var axis = size.x >= size.y && size.x >= size.z ? 0 : (size.y >= size.z ? 1 : 2);
    var length = size.getComponent(axis);
    if (!(length > 0)) return null;
    var start = box.min.getComponent(axis);
    var info = { axis: axis, start: start, length: length, center: center,
      from: 0.12, to: 0.95, method: 'extensão inteira (guarda não identificada)' };

    if (Array.isArray(bladeRange) && bladeRange.length === 2) {
      info.from = clamp(bladeRange[0], 0, 1, 0);
      info.to = clamp(bladeRange[1], 0, 1, 1);
      info.method = 'bladeRange informado';
      return info;
    }
    var BINS = 24, widths = new Float64Array(BINS);
    eachPoint(function (pt) {
      var t = (pt.getComponent(axis) - start) / length;
      var bin = Math.min(BINS - 1, Math.max(0, Math.floor(t * BINS)));
      pt.sub(center).setComponent(axis, 0);
      widths[bin] = Math.max(widths[bin], pt.length());
    });
    var widest = 0;
    for (var i = 1; i < BINS; i++) if (widths[i] > widths[widest]) widest = i;
    var median = Array.prototype.slice.call(widths).sort(function (a, b) { return a - b; })[BINS >> 1];
    var guard = (widest + 0.5) / BINS;
    if (widths[widest] > median * 1.15 && guard > 0.08 && guard < 0.92 && Math.abs(guard - 0.5) > 0.05) {
      if (guard < 0.5) { info.from = guard + 0.05; info.to = 0.97; }
      else { info.from = guard - 0.05; info.to = 0.03; }
      info.method = 'lâmina ESTIMADA pela silhueta (conferir na tela)';
    }
    return info;
  }

  /** Chamas ao longo da espada. Já adiciona ao swordRoot. Retorna Mesh ou null. */
  function createReedSwordFlameGlow(T, swordRoot, opts) {
    var THREE = resolveThree(T);
    var o = normalizeOptions(opts);
    if (!swordRoot) return null;
    var info = (opts && opts.swordInfo) || analyzeSword(THREE, swordRoot, o.bladeRange);
    if (!info) return null;
    var flames = [], base = new THREE.Vector3();
    for (var i = 0; i < o.swordFlames; i++) {
      var t = info.from + (info.to - info.from) * ((i + 0.5) / o.swordFlames);
      var vary = fract(i * 0.618 + 0.31);
      base.copy(info.center).setComponent(info.axis, info.start + t * info.length);
      base.divideScalar(info.length);
      flames.push({
        x: base.x, y: base.y, z: base.z,
        w: 0.055 + 0.025 * vary, h: 0.16 + 0.10 * vary,
        phase: vary, speed: 0.75 + 0.40 * fract(i * 0.271)
      });
    }
    var mesh = createFlameMesh(THREE, flames, {
      name: 'reed_espada_chamas', intensity: o.swordGlowIntensity, push: 0.02
    });
    mesh.scale.setScalar(info.length);
    swordRoot.add(mesh);
    return mesh;
  }

  /* ==========================================================================
   * 9. PREPARAÇÃO DOS MATERIAIS
   * ======================================================================== */

  function classifyPart(mesh, material) {
    var n = ((mesh.name || '') + ' ' + (material.name || '')).toLowerCase();
    if (/sword|espada|blade|l[aâ]mina|katana/.test(n)) return 'espada';
    if (/(^|[^a-z])(eye|eyes|iris|olho|olhos)([^a-z]|$)/.test(n)) return 'olho';
    if (/hair|cabelo/.test(n)) return 'cabelo';
    if (/skin|pele/.test(n)) return 'pele';
    if (/cape|cloak|capa|hood|capuz|vest|colete|jacket|jaqueta/.test(n)) return 'vermelho';
    if (/pants|cal[cç]a|shirt|camisa/.test(n)) return 'preto';
    return 'atlas';
  }

  function isLitMaterial(m) {
    return !!(m && (m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial));
  }

  function describe(mesh, material) {
    return (mesh.name || 'mesh sem nome') + '/' + (material.name || 'material sem nome');
  }

  function createReport() {
    return {
      alvo: REED_DESIGN.alvoDeQualidade.nivel,
      textura: [], relevo: [], normais: [], materiais: [],
      olhos: { aplicado: false, metodo: null, detalhe: 'não processado', candidatosUV: [] },
      cicatriz: { aplicado: false, metodo: null,
        detalhe: 'NÃO aplicada: precisa de opts.scarUV (UV real) ou opts.scarAnchor com verified:true' },
      aura: 'não aplicada',
      espada: null,
      avisos: [],
      dependeDeArteNova: REED_DESIGN.melhoriaModeloTextura.dependeDeArteNova.slice()
    };
  }

  function createHandle(type, root, options, report) {
    var handle = {
      type: type, root: root, options: options, report: report,
      active: true, sword: null, aura: null, glow: null,
      time: 0, dash: 0, attack: 0,
      _pulse: { dash: 0, attack: 0 },
      _meshes: [], _textures: [], _created: [], _objects: [],
      _shared: null, _motion: null,
      /** Efeito único: 'dash' ou 'attack', força de 0 a 1. */
      pulse: function (name, strength) {
        if (name !== 'dash' && name !== 'attack') return;
        handle._pulse[name] = clamp(strength, 0, 1, 1);
        if (handle.sword) handle.sword.pulse(name, strength);
      },
      setAuraIntensity: function (v) {
        options.auraIntensity = clamp(v, 0, 1.2, options.auraIntensity);
      },
      setSwordGlowIntensity: function (v) {
        var target = handle.sword || handle;
        target.options.swordGlowIntensity = clamp(v, 0, 1.2, target.options.swordGlowIntensity);
      },
      update: function (delta, state) { updateReedVisualDesign(handle, delta, state); },
      restore: function () { restoreHandle(handle); },
      dispose: function () { restoreHandle(handle); }
    };
    return handle;
  }

  /** Volta tudo ao original e libera só o que este arquivo criou. */
  function restoreHandle(handle) {
    if (!handle.active) return;
    handle.active = false;
    if (handle.sword) handle.sword.restore();
    handle._meshes.forEach(function (r) {
      r.mesh.material = r.material;
      r.mesh.geometry = r.geometry;
    });
    handle._textures.forEach(function (r) {
      r.texture.anisotropy = r.anisotropy;
      r.texture.needsUpdate = true;
    });
    handle._objects.forEach(function (obj) { if (obj.parent) obj.parent.remove(obj); });
    handle._created.forEach(function (res) { if (res && res.dispose) res.dispose(); });
    handle._meshes = []; handle._textures = []; handle._objects = []; handle._created = [];
    handle.aura = null; handle.glow = null; handle._motion = null;
    if (HANDLES.get(handle.root) === handle) HANDLES.delete(handle.root);
  }

  // WeakMap em vez de userData: não quebra root.clone() nem segura memória.
  var HANDLES = new WeakMap();

  function tuneOriginalTexture(ctx, texture) {
    var limit = anisotropyLimit(ctx.o);
    if (!texture || !texture.image || texture.anisotropy >= limit) return;
    var known = ctx.handle._textures.some(function (r) { return r.texture === texture; });
    if (known) return;
    ctx.handle._textures.push({ texture: texture, anisotropy: texture.anisotropy });
    texture.anisotropy = limit;
    texture.needsUpdate = true;
  }

  function matchesTarget(spec, material) {
    return !!spec && (!spec.material || spec.material === material.name);
  }

  function hasIdentityUV(t) {
    return t.repeat.x === 1 && t.repeat.y === 1 && t.offset.x === 0 &&
      t.offset.y === 0 && t.rotation === 0 && !t.channel;
  }

  function processTextures(ctx, original, label) {
    var map = original.map;
    if (!map) {
      ctx.report.textura.push(label + ': sem textura; mantida a cor do material');
      ctx.report.relevo.push(label + ': sem textura para derivar relevo');
      return { map: null, relief: null, eyes: null };
    }
    if (ctx.textures.has(map)) return ctx.textures.get(map);

    var o = ctx.o, out = { map: map, relief: null, eyes: null };
    var wantsScar = !ctx.isSword && matchesTarget(o.scarUV, original) && !ctx.scarDone;
    if (o.enhanceTexture !== false || wantsScar) {
      var local = Object.assign({}, o, { scarUV: wantsScar ? o.scarUV : null });
      if (o.enhanceTexture === false) {
        local.textureSharpness = local.textureLocalContrast = 0;
        local.textureContrast = local.textureSaturation = 0;
      }
      var e = enhanceReedTextureImage(ctx.THREE, map, local);
      out.eyes = e.eyes;
      ctx.report.textura.push(label + ': ' + (e.applied ? '' : 'original mantida, ') + e.reason);
      if (e.applied) {
        out.map = e.texture;
        ctx.handle._created.push(e.texture);
      }
      if (wantsScar) {
        ctx.scarDone = e.scarPainted;
        ctx.report.cicatriz = e.scarPainted
          ? { aplicado: true, metodo: 'scarUV',
              detalhe: 'três linhas acima e abaixo, pintadas na cópia do atlas na UV informada; ' +
                'o código não confirma se a UV é a do olho direito' }
          : { aplicado: false, metodo: null, detalhe: 'NÃO aplicada: ' +
              (e.applied ? 'scarUV incompleto (u, v, width, height)' : e.reason) };
      }
    } else {
      ctx.report.textura.push(label + ': realce desligado por opção');
    }
    if (out.map === map) tuneOriginalTexture(ctx, map);

    if (o.proceduralRelief === false) {
      ctx.report.relevo.push(label + ': desligado por opção');
    } else if (original.normalMap || original.bumpMap) {
      ctx.report.relevo.push(label + ': o GLB já tem normal/bump; relevo próprio preservado');
    } else {
      var protect = [];
      if (!ctx.isSword) {
        if (out.eyes && out.eyes.confident) {
          out.eyes.candidates.slice(0, 2).forEach(function (c) {
            protect.push({ u: c.u, v: c.v, radius: c.radius * 2.2 });
          });
        }
        (Array.isArray(o.eyeUV) ? o.eyeUV : []).forEach(function (c) {
          protect.push({ u: c.u, v: c.v, radius: (c.radius || 0.01) * 2.2 });
        });
        if (o.scarUV) {
          protect.push({ u: o.scarUV.u, v: o.scarUV.v,
            radius: Math.max(o.scarUV.width || 0, o.scarUV.height || 0) * 0.6 });
        }
      }
      var rel = createReedProceduralReliefTexture(ctx.THREE, map,
        Object.assign({}, o, { protectUV: protect }));
      ctx.report.relevo.push(label + ': ' + (rel.applied ? '' : 'não aplicado, ') + rel.reason);
      if (rel.applied) {
        out.relief = rel.texture;
        ctx.handle._created.push(rel.texture);
      }
    }
    ctx.textures.set(map, out);
    return out;
  }

  /** Olhos: parte nomeada > UV informada > detecção por cor. */
  function configureEyes(ctx, uniforms, original, part, tex) {
    var o = ctx.o, report = ctx.report.olhos;
    if (tex.eyes) report.candidatosUV = tex.eyes.candidates;

    if (part === 'olho') {
      uniforms.uReedOlhoA.value.set(0.5, 0.5, 100, original.map ? 1 : 2);
      report.aplicado = true;
      report.metodo = 'parte nomeada';
      report.detalhe = original.map ? 'acende só os pixels já amarelos da textura do olho'
        : 'parte de olho sem textura, realce no material inteiro';
      return;
    }
    if (report.aplicado) return;

    var manual = (Array.isArray(o.eyeUV) ? o.eyeUV : (o.eyeUV ? [o.eyeUV] : []))
      .filter(function (e) { return e && isFinite(e.u) && isFinite(e.v) && matchesTarget(e, original); })
      .slice(0, 2);
    if (manual.length) {
      manual.forEach(function (e, i) {
        (i ? uniforms.uReedOlhoB : uniforms.uReedOlhoA).value
          .set(e.u, e.v, clamp(e.radius, 0.0005, 0.2, 0.01), e.force ? 2 : 1);
      });
      report.aplicado = true;
      report.metodo = 'eyeUV';
      report.detalhe = 'realce na UV informada; sem force:true só acende pixels já amarelos';
      return;
    }
    if (o.autoEyesByColor === false) { report.detalhe = 'NÃO aplicado: detecção desligada e sem eyeUV'; return; }
    if (!tex.eyes) { report.detalhe = 'NÃO aplicado: atlas não foi lido; informe opts.eyeUV'; return; }
    if (!tex.eyes.confident) {
      report.detalhe = 'NÃO aplicado: ' + tex.eyes.reason + '; informe opts.eyeUV';
      return;
    }
    if (!hasIdentityUV(original.map)) {
      report.detalhe = 'NÃO aplicado: atlas usa transformação de UV; informe opts.eyeUV';
      return;
    }
    tex.eyes.candidates.slice(0, 2).forEach(function (c, i) {
      (i ? uniforms.uReedOlhoB : uniforms.uReedOlhoA).value.set(c.u, c.v, c.radius, 1);
    });
    report.aplicado = true;
    report.metodo = 'detecção por cor no atlas';
    report.detalhe = 'só acende pixels que já são amarelos; confira na tela. Desligue com autoEyesByColor:false';
  }

  function buildBodyMaterial(ctx, mesh, original, part) {
    var THREE = ctx.THREE, o = ctx.o, label = describe(mesh, original);
    var tex = processTextures(ctx, original, label);
    var mat = original.clone();
    ctx.handle._created.push(mat);
    if (tex.map) mat.map = tex.map;
    if (tex.relief && 'bumpMap' in mat) {
      mat.bumpMap = tex.relief;
      mat.bumpScale = resolveBumpScale(THREE, o.proceduralReliefIntensity, ctx.worldSize);
    }
    var s = ctx.handle._shared;
    var uniforms = {
      uReedRimCor: s.rimColor, uReedRim: s.rim, uReedPulso: s.pulse,
      uReedVolume: { value: o.volumeIntensity },
      uReedParte: { value: new THREE.Vector4(
        part === 'cabelo' ? 1 : 0, part === 'pele' ? 1 : 0,
        part === 'vermelho' ? 1 : 0, part === 'preto' ? 1 : 0) },
      uReedForcar: { value: part === 'atlas' ? 0 : (part === 'olho' ? 1 : 0.75) },
      uReedOlhoA: { value: new THREE.Vector4(0, 0, 1, 0) },
      uReedOlhoB: { value: new THREE.Vector4(0, 0, 1, 0) },
      uReedOlhoCor: { value: hexToLinear(THREE, REED_DESIGN.cores.olhos) },
      uReedOlhoForca: s.eye
    };
    configureEyes(ctx, uniforms, original, part, tex);
    injectReedShader(mat, original, uniforms, false, function () {
      ctx.report.avisos.push(label + ': shader incompatível, contorno e volume não aplicados');
    });
    ctx.report.materiais.push(label + ': ' + (part === 'atlas'
      ? 'atlas único, tipos de material estimados pela cor do pixel' : 'parte "' + part + '"'));
    return mat;
  }

  function buildSwordMaterial(ctx, mesh, original, singleMesh) {
    var THREE = ctx.THREE, o = ctx.o, label = describe(mesh, original);
    var tex = processTextures(ctx, original, label);
    var mat = original.clone();
    ctx.handle._created.push(mat);
    if (tex.map) mat.map = tex.map;
    if (tex.relief && 'bumpMap' in mat) {
      mat.bumpMap = tex.relief;
      mat.bumpScale = resolveBumpScale(THREE, o.proceduralReliefIntensity * 0.7, ctx.worldSize);
    }
    var names = ((mesh.name || '') + ' ' + (original.name || '')).toLowerCase();
    var isBlade = !singleMesh && /blade|l[aâ]mina|edge|(^|[^a-z])fio([^a-z]|$)/.test(names);

    var geo = mesh.geometry;
    if (!geo.boundingBox) geo.computeBoundingBox();
    var size = geo.boundingBox.getSize(new THREE.Vector3());
    var axis = size.x >= size.y && size.x >= size.z ? 0 : (size.y >= size.z ? 1 : 2);
    var dir = new THREE.Vector3().setComponent(axis, 1);

    var s = ctx.handle._shared;
    injectReedShader(mat, original, {
      uReedRimCor: s.rimColor, uReedRim: s.rim, uReedPulso: s.pulse,
      uReedLamina: { value: o.swordEmissiveIntensity * (isBlade ? 1.3 : 0.7) },
      uReedMetalMax: { value: o.swordMetalMax },
      uReedEixo: { value: dir },
      uReedFaixa: { value: new THREE.Vector2(
        geo.boundingBox.min.getComponent(axis), size.getComponent(axis)) },
      uReedBrilhoPos: s.glintPos,
      uReedBrilho: singleMesh || isBlade ? s.glint : { value: 0 }
    }, true, function () {
      ctx.report.avisos.push(label + ': shader incompatível, reflexo e energia não aplicados');
    });
    ctx.report.materiais.push(label + ': ' + (isBlade ? 'lâmina identificada pelo nome'
      : 'espada tratada inteira; energia só nos pixels vermelhos, lâmina NÃO separada'));
    return mat;
  }

  function applyToMeshes(ctx, root, skip) {
    var list = [], materials = new Map(), geometries = new Map();
    walk(root, skip, function (n) { if (n.isMesh && n.geometry && n.material) list.push(n); });

    list.forEach(function (mesh) {
      var originalMaterial = mesh.material, originalGeometry = mesh.geometry;
      var first = Array.isArray(originalMaterial) ? originalMaterial[0] : originalMaterial;
      if (!ctx.isSword && first && classifyPart(mesh, first) === 'espada') {
        ctx.report.avisos.push(mesh.name + ': parece ser a espada; passe em opts.swordRoot');
        return;
      }
      try {
        var convert = function (m) {
          if (!isLitMaterial(m)) {
            ctx.report.avisos.push(describe(mesh, m || {}) + ': material não suportado, mantido original');
            return m;
          }
          if (ctx.isSword) return buildSwordMaterial(ctx, mesh, m, list.length === 1);
          var part = classifyPart(mesh, m), key = m.uuid + '|' + part;
          if (!materials.has(key)) materials.set(key, buildBodyMaterial(ctx, mesh, m, part));
          return materials.get(key);
        };
        var newMaterial = Array.isArray(originalMaterial)
          ? originalMaterial.map(convert) : convert(originalMaterial);

        var newGeometry = originalGeometry;
        if (ctx.o.smoothNormals !== false) {
          if (!geometries.has(originalGeometry)) {
            var g = smoothReedGeometryNormals(ctx.THREE, originalGeometry, ctx.o);
            geometries.set(originalGeometry, g);
            if (g.applied) ctx.handle._created.push(g.geometry);
            ctx.report.normais.push((mesh.name || 'mesh') + ': ' + g.reason);
          }
          newGeometry = geometries.get(originalGeometry).geometry;
        } else {
          ctx.report.normais.push((mesh.name || 'mesh') + ': desligado por opção');
        }
        ctx.handle._meshes.push({ mesh: mesh, material: originalMaterial, geometry: originalGeometry });
        mesh.material = newMaterial;
        mesh.geometry = newGeometry;
      } catch (e) {
        mesh.material = originalMaterial;
        mesh.geometry = originalGeometry;
        ctx.report.avisos.push((mesh.name || 'mesh') + ': mantido original após erro: ' + e.message);
      }
    });
    if (!list.length) ctx.report.avisos.push('nenhum mesh encontrado; o GLB já carregou?');
  }

  /** Mede o personagem pelos ossos (confiável com qualquer escala de rig). */
  function measureCharacter(THREE, root, skip, forcedHeight) {
    root.updateMatrixWorld(true);
    var inv = inverseWorld(THREE, root), v = new THREE.Vector3();
    var bones = new THREE.Box3(), meshes = new THREE.Box3(), count = 0, hips = null;
    walk(root, skip, function (n) {
      if (n.isBone) {
        bones.expandByPoint(v.setFromMatrixPosition(n.matrixWorld).applyMatrix4(inv));
        count++;
        if (!hips && /hips|pelvis|quadril/i.test(n.name || '')) hips = n;
      } else if (n.isMesh && n.geometry && n.geometry.attributes.position) {
        if (!n.geometry.boundingBox) n.geometry.computeBoundingBox();
        var b = n.geometry.boundingBox.clone();
        b.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld));
        meshes.union(b);
      }
    });
    var useBones = count >= 8;
    var box = useBones ? bones : meshes;
    if (box.isEmpty()) return null;
    var scale = Math.abs(root.getWorldScale(new THREE.Vector3()).y) || 1;
    var height = (box.max.y - box.min.y) * (useBones ? 1.12 : 1);   // osso não inclui o cabelo
    if (forcedHeight > 0) height = forcedHeight / scale;
    if (!(height > 0)) return null;
    var center = box.getCenter(new THREE.Vector3());
    var hipsLocal = hips ? new THREE.Vector3().setFromMatrixPosition(hips.matrixWorld).applyMatrix4(inv) : null;
    return {
      height: height, worldHeight: height * scale, hips: hips, hipsLocal: hipsLocal,
      base: new THREE.Vector3(hipsLocal ? hipsLocal.x : center.x, box.min.y, hipsLocal ? hipsLocal.z : center.z)
    };
  }

  function applyScarAnchor(ctx) {
    var a = ctx.o.scarAnchor;
    if (!a || ctx.report.cicatriz.aplicado) return;
    if (!a.object || !a.object.add || a.verified !== true || !(a.width > 0) || !(a.height > 0)) {
      ctx.report.cicatriz.detalhe = 'NÃO aplicada: scarAnchor exige object, width, height e verified:true';
      return;
    }
    var THREE = ctx.THREE, texture = createReedScarTexture(THREE, { mirror: a.mirror });
    if (!texture) { ctx.report.cicatriz.detalhe = 'NÃO aplicada: canvas indisponível'; return; }
    var geometry = new THREE.PlaneGeometry(a.width, a.height);
    var material = new THREE.MeshBasicMaterial({
      map: texture, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    });
    var decal = new THREE.Mesh(geometry, material);
    decal.name = 'reed_cicatriz_ancorada';
    decal.userData.reedEfeito = true;
    decal.raycast = noRaycast;
    decal.renderOrder = 1;
    setVector(decal.position, a.position);
    if (a.rotation) {
      var r = Array.isArray(a.rotation) ? a.rotation : [a.rotation.x, a.rotation.y, a.rotation.z];
      decal.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0);
    }
    a.object.add(decal);
    ctx.handle._objects.push(decal);
    ctx.handle._created.push(texture, geometry, material);
    ctx.report.cicatriz = { aplicado: true, metodo: 'scarAnchor',
      detalhe: 'três linhas acima e abaixo, na âncora conferida por você' };
  }

  /* ==========================================================================
   * 10. API PRINCIPAL
   * ======================================================================== */

  /** Aplica o visual na espada. Pode ser usada sozinha. */
  function applyReedSwordVisualDesign(T, swordRoot, opts) {
    var THREE = resolveThree(T);
    if (!swordRoot || !swordRoot.isObject3D) {
      console.warn('[Reed] swordRoot inválido; espada não aplicada.');
      return null;
    }
    if (HANDLES.has(swordRoot)) HANDLES.get(swordRoot).restore();
    var o = normalizeOptions(opts);
    var report = createReport();
    delete report.olhos; delete report.cicatriz; delete report.aura; delete report.espada;
    var handle = createHandle('espada', swordRoot, o, report);
    handle._shared = {
      rimColor: { value: hexToLinear(THREE, REED_DESIGN.cores.contorno) },
      rim: { value: o.rimIntensity * 0.8 }, pulse: { value: 0 },
      glintPos: { value: -1 }, glint: { value: 0 }
    };
    var info = analyzeSword(THREE, swordRoot, o.bladeRange);
    var scale = Math.abs(swordRoot.getWorldScale(new THREE.Vector3()).y) || 1;
    var ctx = { THREE: THREE, o: o, report: report, handle: handle, isSword: true,
      textures: new Map(), worldSize: info ? info.length * scale : 1.2 };
    applyToMeshes(ctx, swordRoot, null);

    if (o.swordGlow === false) report.chamas = 'desligadas por opção';
    else if (!info) report.chamas = 'não aplicadas: não foi possível medir a espada';
    else {
      handle.glow = createReedSwordFlameGlow(THREE, swordRoot, Object.assign({}, o, { swordInfo: info }));
      handle._objects.push(handle.glow);
      handle._created.push(handle.glow.geometry, handle.glow.material);
      report.chamas = o.swordFlames + ' chamas em 1 draw call; posição: ' + info.method;
    }
    HANDLES.set(swordRoot, handle);
    if (o.debug) console.log('[Reed] relatório da espada', report);
    return handle;
  }

  /** Aplica o visual no Reed e, com opts.swordRoot, também na espada. */
  function applyReedVisualDesign(T, root, opts) {
    var THREE = resolveThree(T);
    if (!root || !root.isObject3D) {
      console.warn('[Reed] root inválido; visual não aplicado.');
      return null;
    }
    if (HANDLES.has(root)) HANDLES.get(root).restore();
    var o = normalizeOptions(opts);
    var report = createReport();
    var handle = createHandle('corpo', root, o, report);
    handle._shared = {
      rimColor: { value: hexToLinear(THREE, REED_DESIGN.cores.contorno) },
      rim: { value: o.rimIntensity }, pulse: { value: 0 }, eye: { value: o.eyeIntensity }
    };
    var size = measureCharacter(THREE, root, o.swordRoot, o.height);
    var ctx = { THREE: THREE, o: o, report: report, handle: handle, isSword: false,
      textures: new Map(), scarDone: false,
      worldSize: size ? size.worldHeight : REED_DESIGN.alturaMetros };
    applyToMeshes(ctx, root, o.swordRoot);
    applyScarAnchor(ctx);

    if (o.aura === false) report.aura = 'desligada por opção';
    else if (!size) report.aura = 'não aplicada: não foi possível medir o personagem';
    else {
      var aura = createReedCrimsonFlameAura(THREE, o);
      aura.position.copy(size.base);
      aura.scale.setScalar(size.height);
      root.add(aura);
      handle.aura = aura;
      handle._objects.push(aura);
      handle._created.push(aura.geometry, aura.material);
      // Tudo pré-alocado: nenhum objeto novo por frame.
      handle._motion = {
        size: size, last: root.getWorldPosition(new THREE.Vector3()),
        now: new THREE.Vector3(), wind: new THREE.Vector3(), hips: new THREE.Vector3()
      };
      report.aura = o.auraFlames + ' chamas de três línguas em 1 draw call';
    }

    if (o.swordRoot) {
      handle.sword = applyReedSwordVisualDesign(THREE, o.swordRoot,
        Object.assign({}, opts, o.swordOptions || {}));
      report.espada = handle.sword ? handle.sword.report : 'não aplicada: swordRoot inválido';
    } else {
      report.espada = 'não informada (opts.swordRoot)';
    }
    HANDLES.set(root, handle);
    if (o.debug) console.log('[Reed] relatório', report);
    return handle;
  }

  /* ==========================================================================
   * 11. ATUALIZAÇÃO POR FRAME (sem alocação)
   * ======================================================================== */

  var EMPTY_STATE = {};

  function level(v) { return v === true ? 1 : clamp(v, 0, 1, 0); }

  function approach(current, target, dt, up, down) {
    return current + (target - current) * (1 - Math.exp(-(target > current ? up : down) * dt));
  }

  function updateAuraMotion(handle, dt, state) {
    var m = handle._motion, aura = handle.aura, height = m.size.worldHeight || 1;
    handle.root.getWorldPosition(m.now);
    var vx = (m.now.x - m.last.x) / height, vy = (m.now.y - m.last.y) / height;
    var vz = (m.now.z - m.last.z) / height;
    m.last.copy(m.now);
    var tx = 0, ty = 0, tz = 0;
    // Salto maior que 1,5 altura num frame é reposicionamento, não movimento.
    if (dt > 0 && vx * vx + vy * vy + vz * vz < 2.25) {
      var k = -0.14 / dt;
      tx = clamp(vx * k, -0.55, 0.55, 0);
      ty = clamp(vy * k, -0.30, 0.30, 0);
      tz = clamp(vz * k, -0.55, 0.55, 0);
    }
    // Opcional: state.dashDirection (-1 ou 1 no X do mundo).
    if (state.dashDirection && Math.abs(tx) < 0.1) {
      tx = -(state.dashDirection > 0 ? 1 : -1) * 0.45 * handle.dash;
    }
    m.wind.x = approach(m.wind.x, tx, dt, 10, 10);
    m.wind.y = approach(m.wind.y, ty, dt, 10, 10);
    m.wind.z = approach(m.wind.z, tz, dt, 10, 10);
    aura.material.uniforms.uVento.value.copy(m.wind);

    // Acompanha o quadril quando a animação desloca o corpo. Só leitura do osso.
    if (m.size.hips) {
      m.hips.setFromMatrixPosition(m.size.hips.matrixWorld);
      handle.root.worldToLocal(m.hips);
      aura.position.x = m.size.base.x + (m.hips.x - m.size.hipsLocal.x);
      aura.position.z = m.size.base.z + (m.hips.z - m.size.hipsLocal.z);
      aura.position.y = m.size.base.y + Math.max(0, m.hips.y - m.size.hipsLocal.y) * 0.8;
    }
  }

  /**
   * Chame uma vez por frame.
   * delta: segundos desde o último frame.
   * state: { dash: bool|0..1, attack: bool|0..1, dashDirection: -1|1 }
   */
  function updateReedVisualDesign(handle, delta, state) {
    if (!handle || !handle.active) return;
    var st = state || EMPTY_STATE;
    var dt = clamp(delta, 0, 0.1, 1 / 60);
    var o = handle.options, s = handle._shared, pulse = handle._pulse;

    handle.time = (handle.time + dt) % 600;
    handle.dash = approach(handle.dash, Math.max(level(st.dash), pulse.dash), dt, 18, 4.5);
    handle.attack = approach(handle.attack, Math.max(level(st.attack), pulse.attack), dt, 24, 5.5);
    pulse.dash = Math.max(0, pulse.dash - dt * 2.4);
    pulse.attack = Math.max(0, pulse.attack - dt * 3.2);
    var breath = 0.5 + 0.5 * Math.sin(handle.time * 2.1);
    var u;

    if (handle.type === 'corpo') {
      s.pulse.value = 0.08 * breath + 0.55 * handle.dash + 0.25 * handle.attack;
      s.eye.value = o.eyeIntensity * (0.92 + 0.08 * breath + 0.25 * handle.attack);
      if (handle.aura) {
        u = handle.aura.material.uniforms;
        u.uTempo.value = handle.time;
        u.uReforco.value = Math.min(1, handle.dash + 0.35 * handle.attack);
        u.uIntensidade.value = Math.min(1.3, o.auraIntensity *
          (0.86 + 0.14 * breath + 0.45 * handle.dash + 0.20 * handle.attack));
        updateAuraMotion(handle, dt, st);
      }
      if (handle.sword) updateReedVisualDesign(handle.sword, dt, st);
      return;
    }

    // Espada
    s.pulse.value = 0.12 * breath + 0.80 * handle.attack + 0.25 * handle.dash;
    var cycle = handle.time % 4.5;
    s.glintPos.value = cycle < 0.7 ? -0.15 + 1.3 * (cycle / 0.7) : -1;
    s.glint.value = 0.35;
    if (handle.attack > 0.05) {              // no golpe o fio de luz corre rápido
      s.glintPos.value = -0.15 + 1.3 * fract(handle.time * 3.2);
      s.glint.value = 0.35 + 0.45 * handle.attack;
    }
    if (handle.glow) {
      u = handle.glow.material.uniforms;
      u.uTempo.value = handle.time;
      u.uReforco.value = Math.min(1, handle.attack + 0.4 * handle.dash);
      u.uIntensidade.value = Math.min(1.3, o.swordGlowIntensity *
        (0.80 + 0.20 * breath + 0.55 * handle.attack));
    }
  }

  /* ==========================================================================
   * 12. EXPORTAÇÕES
   * ======================================================================== */

  var api = {
    REED_DESIGN: REED_DESIGN,
    applyReedVisualDesign: applyReedVisualDesign,
    applyReedSwordVisualDesign: applyReedSwordVisualDesign,
    createReedSwordFlameGlow: createReedSwordFlameGlow,
    updateReedVisualDesign: updateReedVisualDesign,
    createReedScarTexture: createReedScarTexture,
    createReedCrimsonFlameAura: createReedCrimsonFlameAura,
    enhanceReedTextureImage: enhanceReedTextureImage,
    createReedProceduralReliefTexture: createReedProceduralReliefTexture,
    smoothReedGeometryNormals: smoothReedGeometryNormals
  };

  // Disponível como função global e como ReedCodigoVisual.nomeDaFuncao.
  Object.keys(api).forEach(function (k) { GLOBAL[k] = api[k]; });
  GLOBAL.ReedCodigoVisual = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  return api;
})();

/* Se o jogo usa  import { applyReedVisualDesign } from './reed-codigo-visual.js'
 * remova as duas barras do início da linha abaixo. Em <script> comum, deixe
 * comentada, senão o navegador acusa erro de sintaxe. */
// export const { REED_DESIGN, applyReedVisualDesign, applyReedSwordVisualDesign, createReedSwordFlameGlow, updateReedVisualDesign, createReedScarTexture, createReedCrimsonFlameAura, enhanceReedTextureImage, createReedProceduralReliefTexture, smoothReedGeometryNormals } = ReedCodigoVisual;