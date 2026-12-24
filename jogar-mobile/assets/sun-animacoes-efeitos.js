// ============================================================
// SUN WUUKONG — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Sun, sem
//    substituir ATK.Sun / SPC.Sun / ULT.Sun / ultimates do index.
// 2) A camada só DESENHA (rastros do bastão, clones de luz,
//    nuvem dourada, onda laranja, punho flamejante, bastão do
//    céu, flashes, faíscas, imagens residuais do dash e efeitos
//    da ENTRADA). Quem decide dano, alcance, tempo, cooldown,
//    acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Sun no index SOMENTE com
//    esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção.
//    ATENÇÃO: esta camada só desenha a explosão e a poeira da
//    queda. Quem toca a animação de nocaute é o JOGO, e a
//    integração PRECISA garantir a queda no Great Sage Fury e
//    no Heaven Fall.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Sun ("Entrada e tudo", Pedro).
// 7) O bastão Ruyi Jingu Bang NUNCA some da mão nem fica
//    invertido (modelo separado sun-bastao.glb). Ele só sai da
//    mão onde já sai hoje: pesado esticando, Staff Slam e
//    Heaven Fall (bastão gigante/do céu); nos outros golpes e
//    nos clones fica na mão. No Great Sage Fury vai às costas.
//    A camada nunca esconde, gira nem move o bastão da mão.
// 8) EXCEÇÃO DO SUN (Pedro, 22/12/2026): ataques à distância
//    dele pegam de QUALQUER distância, único sem limite de
//    alcance. Não colocar teto de alcance nele.
// 9) Clones/áudio do especial e clones do ultimate já foram
//    corrigidos e o ultimate 2 está PERFEITO: não mudar o
//    funcionamento, só melhorar o visual.
//
// CHAMADAS DA CAMADA VISUAL (Three.js):
//   var fx = SUN_ANIMACOES_EFEITOS.visual.criar({
//     THREE: THREE, scene: scene, camera: camera,
//     qualidade: 'media'            // 'baixa' | 'media' | 'alta'
//   });                             // null = manter visual antigo
//   fx.prepararSun(modeloDoSun, { bastao: objetoDoBastao });
//   fx.aquecer(renderer);           // no loading, evita engasgo
//
//   A cada quadro, DEPOIS do mixer/pose e ANTES do render:
//   fx.quadro(dt, {
//     pos: sun.position,            // pés do Sun
//     dir: 1,                       // 1 olha p/ +x, -1 p/ -x
//     chao: 0,                      // altura do chão
//     alvo: oponente.position,      // pés do oponente
//     estado: 'idle',               // chaves de SUN.movimento
//     golpe: 'leve',                // null quando não ataca
//     u: 0.35                       // progresso REAL do golpe 0..1
//   });
//   golpe: leve medio pesado baixo aereo chute | monkeyClones
//     cloudDash staffSlam | greatSageFury heavenFall | agarrao
//     dash entrada
//   No greatSageFury pode mandar fase:'dash'|'cine'|'recover'
//   com o u daquela fase. Se o jogo já calcula o bastão gigante,
//   mande bastaoBase, bastaoPonta e bastaoRaio e a camada segue.
//
//   Nos eventos do jogo:
//   fx.impacto(golpe, ponto, { defendido:false, parcial:false });
//     // parcial:true = batida de clone, sem a explosão final
//   fx.vestirClone(objetoClone, i, bastaoDoClone); // i = 0..4
//   fx.soltarClone(i);      // clone se desfaz em luz
//   fx.devolver(pontoDoAtacante);   // defesa devolvendo dano
//   fx.risada();            // passiva
//   fx.queda(ponto);        // corpo do oponente bateu no chão
//   fx.limpar();            // fim de round/luta
//   fx.descartar();         // saiu da luta de vez
//   fx.ativo()              // false = falhou, usar visual antigo
//   fx.tremor.x / .y        // opcional: somar na câmera
// ============================================================
(function (global) {
  'use strict';

  var SUN = {
    id: 'Sun',
    nome: 'Sun Wuukong, o Rei Macaco (panteão chinês)',
    altura: 1.65,
    hp: 1100,
    velocidade: 2.0,
    cores: {
      fx: 0xff7a00,        // laranja principal (SUN_C)
      claro: 0xffc400,     // dourado claro (SUN_LIGHT_C)
      dashNucleo: 0xffc400,
      dashBorda: 0x7a3400,
      dashClaro: 0xffe3a3
    },
    voz: {
      id: 'avocado_v2:casper', // Voz C oficial: jovem, alegre, risonho, debochado
      nota: 'seleção/entrada/vitória/dor na Voz C; risadas só na luta, metade dos ataques falando rindo e metade normal; gritos dos especiais/ultimates aprovados, efeitos sem assobio'
    },

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 3.4,
      descricao: 'Desce da nuvem dourada girando o bastão, rindo (clipe Laughing de Pedro), e assume a guarda debochada.',
      vozEm: 0.25,
      descida: 'começa alto sobre a nuvem (y 2,6), desce de 0,25s a 2,15s com balanço leve; nuvem acompanha a descida e some ao pousar; faíscas laranja/douradas da nuvem até 2,6s',
      guardaEm: 3.15,
      pulavel: true,
      efeitos: ['nuvem dourada bem feita descendo com ele, rastro laranja',
        'bastão girando na mão, sem sumir nem inverter',
        'faíscas laranja/douradas ao redor na descida',
        'pouso com a nuvem se dissipando e guarda debochada no final',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais em assets/mixamo-clips.json) ----------
    movimento: {
      idle: { clip: 'idle', dur: 1.958 },
      andar: { clip: 'walk', dur: 1.367 },
      andarTras: { clip: 'walkback', dur: 1.2 },
      correr: { clip: 'run', dur: 0.6 },
      pular: { clip: 'jump', dur: 0.9 },
      apanhar: { clip: 'hit', dur: 0.85 },
      apanharForte: { clip: 'hitLarge', dur: 1.1 },
      defender: { clip: 'block', dur: 0.967 },
      ko: { clip: 'ko', dur: 2.15 },
      olhar: { clip: 'looking', dur: 2.9 },
      arremessado: { clip: 'grabThrown', dur: 1.55 },
      rindo: { clip: 'laughing', dur: 3.5 },
      rindoSentado: { clip: 'sittingLaughing', dur: 3.5 },
      guarda: 'GUARD_SUN (pose exata do código; ereto, bastão atrás do pescoço/ombros, duas mãos apoiadas, debochado; cauda balança devagar)',
      paradoVivo: 'respiro/balanço leve na guarda e cauda balançando natural, sem mudar a pose aprovada'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (2x)
      efeito: 'nuvem dourada com rastro laranja e imagens residuais; pula e desce da nuvem sempre que usar, mesmo em alta velocidade (arco de altura 0,55), sem assobio'
    },

    // ---------- BÁSICOS (ATK.Sun + SUN_DMG reais) ----------
    basicos: {
      leve:  { dmg: 30, dur: 0.34, a0: 0.36, a1: 0.62, reach: 1.30, push: 2.0, react: 0.18, lunge: 0.7, power: 0.58, clip: 'atkLight', clipDur: 1.875,
               efeito: 'giro rápido do bastão com rastro laranja' },
      medio: { dmg: 55, dur: 0.44, a0: 0.44, a1: 0.70, reach: 1.38, push: 3.6, react: 0.28, lunge: 0.9, power: 0.85, clip: 'atkMed', clipDur: 1.833,
               efeito: 'pancada horizontal do bastão' },
      pesado:{ dmg: 99, dur: 0.62, a0: 0.48, a1: 0.76, reach: 3.30, push: 6.4, react: 0.40, lunge: 0.35, power: 1.0, clip: 'atkHeavy', clipDur: 1.45,
               efeito: 'bastão estica metade da arena (+10% de dano); bastão sai da mão esticando e volta, sem inverter' },
      baixo: { dmg: 45, dur: 0.44, a0: 0.42, a1: 0.68, reach: 1.42, push: 3.0, react: 0.28, lunge: 0.45, power: 0.72, clip: 'atkLow', clipDur: 0.75,
               efeito: 'varredura do bastão rente ao chão' },
      aereo: { dmg: 65, dur: 0.40, a0: 0.34, a1: 0.72, reach: 1.28, push: 3.6, react: 0.30, lunge: 0, power: 0.88, clip: 'atkAir', clipDur: 0.6,
               efeito: 'mergulho com o bastão para baixo' },
      chute: { dmg: 50, dur: 0.46, a0: 0.44, a1: 0.68, reach: 1.30, push: 4.0, react: 0.30, lunge: 0.65, power: 0.84, clip: 'kick', clipDur: 0.9,
               efeito: 'chute giratório com rastro laranja' }
    },

    // ---------- ESPECIAIS (SPC.Sun reais) ----------
    especiais: {
      monkeyClones: {
        label: 'Monkey Clones', dmg: 120, dur: 2.3, a0: 0.40, a1: 0.90,
        spawnU: 0.40, cd: 1.2, push: 4.6, react: 0.42, power: 1.0, reach: 6.8,
        clip: 'monkeyClones', clipDur: 3.0,
        comportamento: 'sopra fios de cabelo e 3 cópias exatas dele, feitas totalmente de luz laranja e dourada, surgem atacando com o bastão (dano dividido entre os clones) enquanto ele ri atrás, sentado na nuvem dourada; clones somem no fim e ele desce da nuvem. Funcionamento e áudio já corrigidos: não mexer, só visual.'
      },
      cloudDash: {
        label: 'Cloud Dash', dmg: 115, dur: 1.45, a0: 0.30, a1: 0.85,
        spawnU: 0.30, cd: 1.1, push: 5.6, react: 0.44, power: 1.0, reach: 6.8,
        clip: 'cloudDash', clipDur: 0.6,
        comportamento: 'sobe agachado na nuvem dourada (0,30s), voa atravessando a arena com rastro laranja batendo com o bastão ao passar (até 1,08s) e pula na ponta contrária longe do oponente, descendo da nuvem; Sun pula e desce da nuvem sempre que usar, mesmo em alta velocidade'
      },
      staffSlam: {
        label: 'Staff Slam', dmg: 135, dur: 1.25, a0: 0.48, a1: 0.82,
        spawnU: 0.48, cd: 1.2, push: 6.8, react: 0.46, power: 1.0, reach: 3.6,
        clip: 'staffSlam', clipDur: 1.45,
        comportamento: 'bastão gigante (~3x a altura dele, grosso sem cobrir a tela) esmaga o chão com onda laranja de energia etérea extremamente poderosa; exceção do Sun: o bastão gigante estica até onde o oponente estiver na direção dele, sem limite de alcance'
      }
    },

    // ---------- ULTIMATES (15% mais poderosos que os normais) ----------
    ultimates: {
      greatSageFury: {
        label: 'Great Sage Fury', dmg: 299, dashDur: 0.55, cineDur: 3.0,
        recoverDur: 0.9, cd: 6, reach: 6.8, clip: 'greatSageFury', clipDur: 0.8,
        comportamento: 'ri dourado no lugar, 5 cópias exatas dele feitas totalmente de luz cercam o oponente batendo com o bastão em fases distintas e o verdadeiro desce da nuvem com soco de fogo gigante bem visível (bastão nas costas no final); exceção do Sun: os clones cercam o oponente de qualquer distância, sem limite de alcance (pulo bem timed no preparo ainda escapa). Clones já corrigidos: não mexer no funcionamento.',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      },
      heavenFall: {
        label: 'Ruyi Jingu Bang: Heaven Fall', dmg: 344, barras: 3,
        clip: 'heavenFall', clipDur: 2.1,
        comportamento: 'o bastão desce do céu esmagando metade da arena com destruição absurda; conecta de qualquer distância (exceção do Sun). Ultimate 2 PERFEITO segundo Pedro: não mexer no funcionamento, só melhorar o visual sem mudar tempo nem coreografia.',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'grab', clipDur: 2.208,
      comportamento: 'a cauda enrola o oponente, gira e arremessa longe (SUN_GRAB_KEYS reais no index)'
    },

    // ---------- DEFESA + PASSIVA ----------
    defesa: {
      comportamento: 'quem ataca o Sun enquanto ele se defende toma 3,5% da própria vida máxima de volta, por golpe, de perto ou de longe (básicos/projéteis/especiais; atravessa a defesa do atacante)'
    },
    passiva: {
      label: "Monkey King's Laugh",
      comportamento: 'ri parado de tempos em tempos (4s parado, recarga 7s, +10 de energia) e ao acertar especial, cada risada enche um pouco de energia; risada só na luta. Não mudar a fórmula.'
    }
  };

  // ============================================================
  // CAMADA VISUAL — só desenha, nunca decide gameplay
  // No máximo 5 draw calls próprios, mais as imagens residuais
  // enquanto o dash ou o Cloud Dash estiver na tela.
  // ============================================================

  // Momentos que NÃO existem nos dados originais. São só o
  // desenho de reserva; confira com o index e ajuste em
  // criar({ momentos: {...} }) se o visual não casar.
  var MOMENTOS = {
    furyDesce: 0.66,     // fração da fase 'cine'
    furySoco: 0.84,      // fração da fase 'cine'
    heavenDesce: 0.30,   // fração do golpe
    heavenBate: 0.55,    // fração do golpe
    agarraoSolta: 0.68   // fração do clipe
  };

  var QUALIDADE = {
    baixa: { ar: 90,  part: 0.55, imagens: 1 },
    media: { ar: 150, part: 0.80, imagens: 2 },
    alta:  { ar: 220, part: 1.00, imagens: 3 }
  };

  // ---------- utilidades ----------
  function lim(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function suave(a, b, x) { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function hex(h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }
  function glsl(h) {
    var c = hex(h);
    return 'vec3(' + c[0].toFixed(4) + ',' + c[1].toFixed(4) + ',' + c[2].toFixed(4) + ')';
  }
  function aviso(e) {
    if (typeof console !== 'undefined' && console.warn) console.warn('[Sun visual] desligado, usar visual antigo:', e);
  }
  // sorteio próprio: não mexe no Math.random do jogo
  var semente = 91827;
  function sorte(a, b) {
    semente = (semente * 16807) % 2147483647;
    return a + (semente / 2147483647) * (b - a);
  }

  // ---------- cores de tela (núcleo, borda) ----------
  var QUEIMADO = 0x5a1e00;
  var PAL = {
    ouro:   [hex(0xffc400), hex(0xb84400)],
    fogo:   [hex(0xffc400), hex(0xb03000)],
    brasa:  [hex(0xff7a00), hex(QUEIMADO)],
    nuvem:  [hex(0xffd04a), hex(0xb85a00)],
    clarao: [hex(0xffe3a3), hex(0xff7a00)],
    cabelo: [hex(0xffc400), hex(QUEIMADO)],
    poeira: [hex(0xc99c68), hex(0x6a4526)],
    sombra: [[0, 0, 0], [0.05, 0.02, 0]]
  };

  // ---------- atlas procedural: 8 formas numa textura ----------
  // R = núcleo/borda, G = ordem em que a forma se desfaz, A = máscara
  var FAISCA = 0, NUVEM = 1, CHAMA = 2, ANEL = 3, CLARAO = 4, RACHA = 5, POEIRA = 6, SOMBRA = 7;
  var atlasPronto = null;

  function hash(i, j) { var s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }
  function ruido(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  }
  function fbm(x, y) { return ruido(x, y) * 0.65 + ruido(x * 2.1 + 7, y * 2.1 + 3) * 0.35; }

  function forma(c, x, y, o) {
    var rad = Math.sqrt(x * x + y * y), ang = Math.atan2(y, x);
    var r = 0, g = 1, a = 0, d, n, v, L, i, ai, dif, w, k;
    if (c === FAISCA) {
      v = 0.36 * (1 - x * x) * (0.55 + 0.45 * x);
      if (v > 0.001) {
        d = Math.abs(y) / v;
        a = (1 - d) * 5; r = 1.25 - d * 1.5; g = 0.25 + 0.4 * (x + 1);
      }
    } else if (c === NUVEM) {
      d = rad / (0.80 + 0.07 * Math.sin(5 * ang) + 0.05 * Math.sin(3 * ang + 1));
      a = (1 - d) * 12;
      r = 0.62 + 0.42 * y;
      k = Math.abs(Math.sin(ang * 0.5 + rad * 6.5));
      if (d < 0.74 && k < 0.16) r -= 0.45;
      if (d > 0.86) r = 0;
      g = 1.05 - d * 0.55 - ruido(x * 4 + 9, y * 4 + 9) * 0.35;
    } else if (c === CHAMA) {
      v = (y + 1) / 2;
      L = 1.2 * Math.sqrt(Math.max(v, 0)) * (1 - v);
      n = fbm(x * 3 + 4, y * 2.4 + 11);
      if (L > 0.01) {
        d = Math.abs(x + 0.18 * Math.sin(v * 5) * v) / L + (n - 0.5) * 0.5;
        a = (1 - d) * 7; r = 1.25 - d * 1.35 - v * 0.35; g = 1.1 - v * 0.6 - n * 0.4;
      }
    } else if (c === ANEL) {
      if (rad > 0.01) {
        n = fbm(x / rad * 3 + 5, y / rad * 3 + 5);
        v = rad + (n - 0.5) * 0.09;
        d = v > 0.82 ? (v - 0.82) / 0.09 : (0.82 - v) / (0.14 + 0.22 * n);
        a = (1 - d) * 5; r = 1.1 - d * 1.2; g = 0.25 + 0.8 * n;
      }
    } else if (c === CLARAO) {
      L = 0.30 + 0.62 * Math.pow(Math.abs(Math.cos(ang * 4)), 6) * (0.62 + 0.38 * Math.cos(ang * 3 + 1));
      d = rad / L;
      a = (1 - d) * 7; r = 1.2 - d * 1.25; g = 1.05 - d * 0.75;
    } else if (c === RACHA) {
      for (i = 0; i < 9; i++) {
        ai = i * 0.698 + (hash(i, 3) - 0.5) * 0.5;
        L = 0.60 + 0.36 * hash(i, 8);
        if (rad < L) {
          dif = ang - ai - 0.17 * Math.sin(rad * 14 + i * 2.1) - 0.07 * Math.sin(rad * 31 + i);
          if (Math.cos(dif) > 0) {
            w = 0.062 * (1 - rad / L) + 0.006;
            d = rad * Math.abs(Math.sin(dif)) / w;
            if (d < 1) { a = Math.max(a, (1 - d) * 4); r = Math.max(r, 1.1 - d * 1.5); }
          }
        }
      }
      if (rad < 0.12) { a = 1; r = 0.8; }
      g = 1.05 - rad * 0.8;
    } else if (c === POEIRA) {
      n = fbm(x * 3 + 21, y * 3 + 2);
      d = rad / (0.62 + 0.30 * n);
      a = (1 - d) * 4; r = 0.45 + 0.4 * y + (n - 0.5) * 0.6; g = 0.15 + n * 0.6 + 0.35 * (1 - d);
    } else {
      a = 0.32 * lim(1 - rad, 0, 1) * 1.6; if (a > 0.32) a = 0.32;
    }
    if (Math.abs(x) > 0.96 || Math.abs(y) > 0.96) a = 0;
    o[0] = lim(r, 0, 1); o[1] = lim(g, 0, 1); o[2] = lim(a, 0, 1);
  }

  function dadosAtlas() {
    if (atlasPronto) return atlasPronto;
    var N = 128, W = N * 4, H = N * 2, d = new Uint8Array(W * H * 4), o = [0, 0, 0], c, i, j, k;
    for (c = 0; c < 8; c++) {
      for (j = 0; j < N; j++) {
        for (i = 0; i < N; i++) {
          forma(c, (i + 0.5) / N * 2 - 1, (j + 0.5) / N * 2 - 1, o);
          k = ((Math.floor(c / 4) * N + j) * W + (c % 4) * N + i) * 4;
          d[k] = o[0] * 255; d[k + 1] = o[1] * 255; d[k + 2] = 0; d[k + 3] = o[2] * 255;
        }
      }
    }
    atlasPronto = { dados: d, w: W, h: H };
    return atlasPronto;
  }

  // ---------- shaders ----------
  // Cores saem prontas para a tela: laranja não lava e nada vai a branco.
  var VS_SPRITE = [
    'attribute vec4 iPos; attribute vec4 iTam; attribute vec4 iCorA; attribute vec4 iCorB;',
    'varying vec2 vUv; varying vec4 vA; varying vec4 vB;',
    'void main(){',
    '  vec2 p = position.xy * iTam.xy;',
    '  float c = cos(iPos.w), s = sin(iPos.w);',
    '  p = vec2(c*p.x - s*p.y, s*p.x + c*p.y);',
    '  vec4 mv;',
    '  if (iTam.w > 0.5) { mv = viewMatrix * vec4(iPos.xyz + vec3(p.x, 0.0, -p.y), 1.0); }',
    '  else { mv = viewMatrix * vec4(iPos.xyz, 1.0); p.x *= viewMatrix[0][0] < 0.0 ? -1.0 : 1.0; mv.xy += p; }',
    '  gl_Position = projectionMatrix * mv;',
    '  float col = mod(iTam.z + 0.01, 4.0); float lin = floor((iTam.z + 0.01) / 4.0);',
    '  vUv = (vec2(floor(col), lin) + position.xy + 0.5) / vec2(4.0, 2.0);',
    '  vA = iCorA; vB = iCorB;',
    '}'].join('\n');
  // some por erosão (borda dura), não por transparência lavada
  var FS_SPRITE = [
    'uniform sampler2D uMapa;',
    'varying vec2 vUv; varying vec4 vA; varying vec4 vB;',
    'void main(){',
    '  vec4 t = texture2D(uMapa, vUv);',
    '  float e = 1.0 - vA.a * 1.14;',
    '  float a = t.a * smoothstep(e, e + 0.14, t.g);',
    '  vec3 c = mix(vB.rgb, vA.rgb, t.r);',
    '  gl_FragColor = vec4(c * a, a * (1.0 - vB.a));',
    '}'].join('\n');

  var VS_RASTRO = [
    'attribute vec3 aDado; varying vec3 vD;',
    'void main(){ vD = aDado; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }'
  ].join('\n');
  var FS_RASTRO = [
    'varying vec3 vD;',
    'void main(){',
    '  float u = vD.x, v = vD.y;',
    '  float fio = 0.5 + 0.5 * sin(v * 38.0 + sin(u * 9.0) * 2.0);',
    '  float vivo = v - 0.10 - u * 0.72 - fio * 0.22 * u - (1.0 - vD.z) * 0.85;',
    '  float a = smoothstep(0.0, 0.08, vivo);',
    '  vec3 c = mix(' + glsl(QUEIMADO) + ', ' + glsl(0xff7a00) + ', smoothstep(0.03, 0.20, vivo));',
    '  c = mix(c, ' + glsl(0xffc400) + ', smoothstep(0.50, 0.72, v - u * 0.45 + fio * 0.10));',
    '  c = mix(c, ' + glsl(0x7a3400) + ', smoothstep(0.945, 0.975, v));',
    '  gl_FragColor = vec4(c * a, a * 0.90);',
    '}'].join('\n');

  var VS_NUVEM = [
    'attribute vec3 aCentro; attribute float aFase;',
    'uniform float uTempo; uniform float uVida;',
    'varying vec3 vN; varying float vF;',
    'void main(){',
    '  float r = clamp(uVida * 1.6 - aFase * 0.6, 0.0, 1.0);',
    '  vec3 p = aCentro * (1.0 + (1.0 - r) * 0.7);',
    '  p.y += sin(uTempo * 4.0 + aFase * 17.0) * 0.018;',
    '  p += position * r * (1.0 + 0.06 * sin(uTempo * 5.0 + aFase * 23.0));',
    '  vN = normalMatrix * normal; vF = aFase * 6.0;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
    '}'].join('\n');
  // nuvem oriental: volume em faixas, espiral desenhada e contorno queimado
  var FS_NUVEM = [
    'varying vec3 vN; varying float vF;',
    'void main(){',
    '  vec3 n = normalize(vN);',
    '  float luz = n.y * 0.72 + n.z * 0.26 + n.x * 0.16;',
    '  vec3 c = mix(' + glsl(0xc85a00) + ', ' + glsl(0xf59a00) + ', smoothstep(-0.12, -0.04, luz));',
    '  c = mix(c, ' + glsl(0xffc400) + ', smoothstep(0.20, 0.28, luz));',
    '  c = mix(c, ' + glsl(0xffe3a3) + ', smoothstep(0.70, 0.76, luz) * 0.75);',
    '  float r = length(n.xy);',
    '  float esp = abs(sin(atan(n.y, n.x + 0.0001) * 0.5 + r * 5.5 + vF));',
    '  c = mix(c, ' + glsl(0xa84600) + ', (1.0 - smoothstep(0.07, 0.15, esp)) * (1.0 - step(0.80, r)) * 0.75);',
    '  c = mix(c, ' + glsl(QUEIMADO) + ', smoothstep(0.90, 0.95, r));',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'].join('\n');

  // as ponteiras mantêm o tamanho mesmo com o bastão esticando
  var VS_BASTAO = [
    'uniform float uComp; uniform float uRaio; uniform float uK;',
    'varying vec3 vN; varying float vY; varying float vC; varying float vG;',
    'void main(){',
    '  float y = position.y < 0.5 ? position.y * uK : uComp - (1.0 - position.y) * uK;',
    '  float r = length(position.xz);',
    '  vC = (position.y < 0.07 || position.y > 0.93 || r > 1.05) ? 1.0 : 0.0;',
    '  vN = normalMatrix * normal; vY = y / max(uRaio, 0.001); vG = uv.x * 6.283185;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * uRaio, y, position.z * uRaio, 1.0);',
    '}'].join('\n');
  var FS_BASTAO = [
    'uniform float uTempo;',
    'varying vec3 vN; varying float vY; varying float vC; varying float vG;',
    'void main(){',
    '  vec3 n = normalize(vN);',
    '  float luz = n.y * 0.50 + n.z * 0.36 + n.x * 0.34;',
    '  vec3 corpo = mix(' + glsl(0x7a2400) + ', ' + glsl(0xd65a00) + ', smoothstep(0.10, 0.20, luz));',
    '  float h = sin(vG * 2.0 + vY * 1.1 - uTempo * 14.0);',
    '  corpo = mix(corpo, ' + glsl(0xff7a00) + ', smoothstep(0.35, 0.60, h));',
    '  corpo = mix(corpo, ' + glsl(0xffc400) + ', smoothstep(0.74, 0.86, h));',
    '  vec3 ouro = mix(' + glsl(0xa85a00) + ', ' + glsl(0xffc400) + ', smoothstep(0.05, 0.16, luz));',
    '  ouro = mix(ouro, ' + glsl(0xffe3a3) + ', smoothstep(0.60, 0.66, luz) * 0.8);',
    '  vec3 c = mix(corpo, ouro, smoothstep(0.4, 0.6, vC));',
    '  c = mix(' + glsl(QUEIMADO) + ', c, smoothstep(0.12, 0.28, abs(n.z)));',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'].join('\n');

  // casca de trás da chama: o punho continua visível na frente
  var VS_FOGO = [
    'uniform float uTempo;',
    'varying vec3 vN; varying vec3 vP; varying float vT;',
    'void main(){',
    '  float t = clamp(position.y * 0.5 + 0.5, 0.0, 1.0);',
    '  vec3 p = position;',
    '  p.y = position.y > 0.0 ? position.y * 2.4 : position.y;',
    '  p.xz *= 1.0 - t * t * 0.55;',
    '  p.x += sin(uTempo * 17.0 + t * 6.0) * 0.24 * t * t;',
    '  p.z += cos(uTempo * 14.0 + t * 5.0) * 0.16 * t * t;',
    '  p *= 1.0 + 0.07 * sin(uTempo * 31.0 + position.y * 4.0);',
    '  vN = normalMatrix * normal; vP = position; vT = t;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
    '}'].join('\n');
  var FS_FOGO = [
    'uniform float uTempo; uniform float uVida;',
    'varying vec3 vN; varying vec3 vP; varying float vT;',
    'void main(){',
    '  float f = abs(normalize(vN).z);',
    '  float n = 0.5 + 0.25 * sin(vP.x * 8.0 + vP.z * 6.0 + uTempo * 13.0) + 0.25 * sin(vP.y * 9.0 - uTempo * 22.0 + vP.x * 5.0);',
    '  float q = f * 0.90 + n * 0.45 - vT * 0.72 - (1.0 - uVida) * 1.2;',
    '  if (q < 0.20) discard;',
    '  vec3 c = mix(' + glsl(0x8a2200) + ', ' + glsl(0xff7a00) + ', smoothstep(0.28, 0.36, q));',
    '  c = mix(c, ' + glsl(0xffc400) + ', smoothstep(0.62, 0.72, q));',
    '  c = mix(c, ' + glsl(0xffe3a3) + ', smoothstep(1.02, 1.12, q) * 0.7);',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'].join('\n');

  // corpo de luz: opaco, com os detalhes do modelo real do Sun
  var VS_LUZ = [
    '#include <common>',
    '#include <skinning_pars_vertex>',
    'uniform float uRecuo;',
    'varying vec3 vN; varying vec3 vV; varying vec2 vU;',
    'void main(){',
    '  #include <beginnormal_vertex>',
    '  #include <skinbase_vertex>',
    '  #include <skinnormal_vertex>',
    '  #include <defaultnormal_vertex>',
    '  #include <begin_vertex>',
    '  #include <skinning_vertex>',
    '  #include <project_vertex>',
    '  vN = transformedNormal; vV = -mvPosition.xyz; vU = uv;',
    '  mvPosition.z -= uRecuo;',
    '  gl_Position = projectionMatrix * mvPosition;',
    '}'].join('\n');
  var FS_LUZ = [
    'uniform float uTempo; uniform float uVida; uniform float uFase; uniform float uCorte;',
    'uniform sampler2D uTex;',
    'varying vec3 vN; varying vec3 vV; varying vec2 vU;',
    'void main(){',
    '  vec4 t = texture2D(uTex, vU);',
    '  if (t.a < uCorte) discard;',
    '  float n = 0.5 + 0.25 * sin(vV.x * 31.0 + sin(vV.y * 17.0) * 2.0) + 0.25 * sin(vV.y * 37.0 - vV.x * 11.0 + uFase);',
    '  float sobra = uVida * 1.06 - n;',
    '  if (sobra < 0.0) discard;',
    '  float f = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);',
    '  float onda = 0.5 + 0.5 * sin(vV.y * 20.0 - uTempo * 9.0 + uFase + sin(vV.x * 14.0) * 1.3);',
    '  float lum = pow(clamp(dot(t.rgb, vec3(0.30, 0.59, 0.11)), 0.0, 1.0), 0.6);',
    '  vec3 c = mix(' + glsl(0x7a3400) + ', ' + glsl(0xff7a00) + ', smoothstep(0.18, 0.42, f));',
    '  c = mix(c, ' + glsl(0xffc400) + ', smoothstep(0.48, 0.84, f) * (0.50 + 0.50 * onda));',
    '  c *= mix(0.60, 1.10, lum);',
    '  c = mix(c, ' + glsl(0xffe3a3) + ', (1.0 - smoothstep(0.0, 0.10, sobra)) * step(uVida, 0.985));',
    '  gl_FragColor = vec4(min(c, ' + glsl(0xffe3a3) + '), 1.0);',
    '}'].join('\n');

  // contorno escuro quente no próprio material do Sun: separa do
  // cenário claro sem borda branca e reforça o volume do corpo
  var GL_BORDA = [
    '{',
    '  float sunF = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);',
    '  gl_FragColor.rgb *= mix(vec3(1.0), vec3(0.34, 0.16, 0.08), smoothstep(0.58, 0.92, sunF) * 0.85);',
    '  gl_FragColor.rgb += vec3(0.12, 0.045, 0.002) * smoothstep(0.30, 0.55, sunF) * (1.0 - smoothstep(0.55, 0.75, sunF)) * max(normal.y, 0.0);',
    '}',
    '#include <tonemapping_fragment>'].join('\n');

  // ---------- duração de reserva (só se o jogo não mandar u) ----------
  function durDe(g) {
    var f = SUN.ultimates.greatSageFury;
    if (SUN.basicos[g]) return SUN.basicos[g].dur;
    if (SUN.especiais[g]) return SUN.especiais[g].dur;
    if (g === 'entrada') return SUN.entrada.dur;
    if (g === 'dash') return SUN.dash.durBase / SUN.velocidade;
    if (g === 'agarrao') return SUN.agarrao.clipDur;
    if (g === 'greatSageFury') return f.dashDur + f.cineDur + f.recoverDur;
    if (g === 'heavenFall') return SUN.ultimates.heavenFall.clipDur;
    return 1;
  }

  // ============================================================
  function montar(T, cena, opts) {
    var Q = QUALIDADE[opts.qualidade] || QUALIDADE.media;
    var AJ = { particulas: 1, brilho: 1, rastro: 1, tremor: 1 };
    var DES = { nuvem: true, bastaoGigante: true, punho: true, imagens: true, corpo: true, borda: true, sombra: false };
    var MOM = {}, chave;
    for (chave in MOMENTOS) MOM[chave] = MOMENTOS[chave];
    for (chave in (opts.momentos || {})) MOM[chave] = opts.momentos[chave];
    for (chave in (opts.ajuste || {})) AJ[chave] = opts.ajuste[chave];
    for (chave in (opts.desenhar || {})) DES[chave] = opts.desenhar[chave];

    var antigo = (parseInt(T.REVISION, 10) || 999) < 129;
    var raiz = new T.Group();
    raiz.name = 'sun-camada-visual';

    var P = new T.Vector3(), A = new T.Vector3(), M = new T.Vector3();
    var v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3();
    var EIXO_Y = new T.Vector3(0, 1, 0), eul = new T.Euler(), qua = new T.Quaternion();

    var V = {
      falhou: false, tempo: 0, g: null, u: 0, uAnt: -1, t: 0, dir: 1, chao: 0,
      frente: 1, temAlvo: false, bateu: false, hx: 0, hz: 0, trem: 0,
      acum: [0, 0, 0, 0], estado: 'idle'
    };
    var S = { raiz: null, bastao: null, ossos: {}, cauda: [], espinha: null, bordas: [], resp: 0, lean: 0, pesoCauda: 0 };
    var tremor = { x: 0, y: 0 };
    var uTempo = { value: 0 };

    function poe(geo, nome, attr) { (geo.setAttribute || geo.addAttribute).call(geo, nome, attr); }
    function dinamico(attr) {
      if (attr.setUsage) attr.setUsage(T.DynamicDrawUsage); else attr.dynamic = true;
      return attr;
    }
    function malha(geo, mat, ordem) {
      var m = new T.Mesh(geo, mat);
      m.frustumCulled = false; m.renderOrder = ordem; m.visible = false;
      m.castShadow = false; m.receiveShadow = false;
      raiz.add(m);
      return m;
    }
    function matMistura(vs, fs, un) {
      return new T.ShaderMaterial({
        uniforms: un, vertexShader: vs, fragmentShader: fs, transparent: true,
        depthWrite: false, depthTest: true, side: T.DoubleSide,
        blending: T.CustomBlending, blendEquation: T.AddEquation,
        blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
      });
    }

    // ---------- texturas ----------
    var at = dadosAtlas();
    var texAtlas = new T.DataTexture(at.dados, at.w, at.h, T.RGBAFormat);
    texAtlas.minFilter = texAtlas.magFilter = T.LinearFilter;
    texAtlas.generateMipmaps = false; texAtlas.needsUpdate = true;
    var texLisa = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, T.RGBAFormat);
    texLisa.needsUpdate = true;

    // ---------- 1) sprites: 1 draw call, pool fixo ----------
    var NCHAO = 20, NTOT = NCHAO + Q.ar, sprites = [], curChao = 0, curAr = 0, i;
    for (i = 0; i < NTOT; i++) {
      sprites.push({
        on: false, cel: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, vida: 1, w0: 1, w1: 1,
        asp: 1, rot: 0, vrot: 0, alinha: false, grav: 0, arr: 0, modo: 0, pal: PAL.ouro, adit: 0, atraso: 0
      });
    }
    var gSpr = new T.InstancedBufferGeometry();
    poe(gSpr, 'position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0]), 3));
    gSpr.setIndex([0, 1, 2, 2, 1, 3]);
    function atribInst() { return dinamico(new T.InstancedBufferAttribute(new Float32Array(NTOT * 4), 4)); }
    var aPos = atribInst(), aTam = atribInst(), aCorA = atribInst(), aCorB = atribInst();
    poe(gSpr, 'iPos', aPos); poe(gSpr, 'iTam', aTam); poe(gSpr, 'iCorA', aCorA); poe(gSpr, 'iCorB', aCorB);
    var mSpr = matMistura(VS_SPRITE, FS_SPRITE, { uMapa: { value: texAtlas } });
    var meshSpr = malha(gSpr, mSpr, 12);

    function vaga(ini, n, cur) {
      for (var c = 0; c < n; c++) { var k = ini + ((cur + c) % n); if (!sprites[k].on) return k; }
      return ini + (cur % n);
    }
    function nasce(cel, x, y, z, vx, vy, vz, vida, w0, w1, pal, noChao) {
      var k;
      if (noChao) { k = vaga(0, NCHAO, curChao); curChao = (k + 1) % NCHAO; }
      else { k = vaga(NCHAO, Q.ar, curAr); curAr = (k - NCHAO + 1) % Q.ar; }
      var p = sprites[k];
      p.on = true; p.cel = cel; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
      p.t = 0; p.vida = vida; p.w0 = w0; p.w1 = w1; p.pal = pal; p.asp = 1; p.rot = 0; p.vrot = 0;
      p.alinha = false; p.grav = 0; p.arr = 0; p.modo = noChao ? 1 : 0; p.adit = 0; p.atraso = 0;
      return p;
    }
    function gravaSprite(n, cel, x, y, z, rot, w, h, modo, pal, vida, adit) {
      var k = n * 4, a = aPos.array, b = aTam.array, c = aCorA.array, d = aCorB.array;
      a[k] = x; a[k + 1] = y; a[k + 2] = z; a[k + 3] = rot;
      b[k] = w; b[k + 1] = h; b[k + 2] = cel; b[k + 3] = modo;
      c[k] = pal[0][0]; c[k + 1] = pal[0][1]; c[k + 2] = pal[0][2]; c[k + 3] = vida;
      d[k] = pal[1][0]; d[k + 1] = pal[1][1]; d[k + 2] = pal[1][2]; d[k + 3] = lim(adit * AJ.brilho, 0, 0.6);
    }
    function atualizaSprites(dt) {
      var n = 0, k, p, q, f, w, alt;
      if (DES.sombra && S.raiz) {
        alt = lim(1 - (P.y - V.chao) * 0.35, 0.35, 1);
        gravaSprite(n++, SOMBRA, P.x, V.chao + 0.012, P.z, 0, 1.15 * alt, 0.62 * alt, 1, PAL.sombra, 1, 0);
      }
      for (k = 0; k < NTOT && n < NTOT; k++) {
        p = sprites[k];
        if (!p.on) continue;
        if (p.atraso > 0) { p.atraso -= dt; continue; }
        p.t += dt; q = p.t / p.vida;
        if (q >= 1) { p.on = false; continue; }
        f = 1 - lim(p.arr * dt, 0, 0.9);
        p.vx *= f; p.vy = p.vy * f - p.grav * dt; p.vz *= f;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vrot * dt;
        if (!p.modo && p.y < V.chao + 0.03 && p.vy < 0) { p.y = V.chao + 0.03; p.vy *= -0.32; p.vx *= 0.7; }
        w = p.w0 + (p.w1 - p.w0) * (1 - (1 - q) * (1 - q));
        gravaSprite(n++, p.cel, p.x, p.y, p.z, p.alinha ? Math.atan2(p.vy, p.vx) : p.rot,
          w, w * p.asp, p.modo, p.pal, q < 0.5 ? 1 : 1 - (q - 0.5) / 0.5, p.adit);
      }
      gSpr.instanceCount = n; gSpr.maxInstancedCount = n;
      meshSpr.visible = n > 0;
      if (n > 0) { aPos.needsUpdate = aTam.needsUpdate = aCorA.needsUpdate = aCorB.needsUpdate = true; }
    }

    // ---------- receitas de partículas ----------
    function qtd(n) { return Math.max(1, Math.round(n * Q.part * AJ.particulas)); }
    function faiscas(n, x, y, z, ang, abre, vel, tam, pal) {
      n = qtd(n);
      while (n-- > 0) {
        var a = ang + sorte(-abre, abre), v = vel * sorte(0.45, 1);
        var p = nasce(FAISCA, x, y, z, Math.cos(a) * v, Math.sin(a) * v, sorte(-0.15, 0.15) * v,
          sorte(0.18, 0.42), tam * sorte(0.7, 1.2), tam * 0.25, pal);
        p.asp = 0.24; p.alinha = true; p.grav = 6; p.arr = 2.2; p.adit = 0.2;
      }
    }
    function poeira(n, x, z, larg, tam) {
      n = qtd(n);
      while (n-- > 0) {
        var s = sorte(-1, 1);
        var p = nasce(POEIRA, x + s * larg * 0.5, V.chao + tam * 0.25, z - V.frente * sorte(0.05, 0.4),
          s * larg * 1.5, sorte(0.3, 1.0), 0, sorte(0.35, 0.60), tam * 0.5, tam * sorte(0.9, 1.3), PAL.poeira);
        p.arr = 3; p.rot = sorte(0, 6.28); p.vrot = s * 1.2;
      }
    }
    function anelChao(x, z, r0, r1, vida, pal) {
      nasce(ANEL, x, V.chao + 0.03, z, 0, 0, 0, vida, r0, r1, pal, true).adit = 0.12;
    }
    function anelAr(x, y, z, r0, r1, vida, pal) {
      nasce(ANEL, x, y, z, 0, 0, 0, vida, r0, r1, pal).rot = sorte(0, 6.28);
    }
    function rachadura(x, z, tam, vida) {
      nasce(RACHA, x, V.chao + 0.02, z, 0, 0, 0, vida, tam * 0.75, tam, PAL.brasa, true).rot = sorte(0, 6.28);
    }
    function clarao(x, y, z, tam) {
      var p = nasce(CLARAO, x, y, z, 0, 0, 0, 0.12, tam * 0.6, tam, PAL.clarao);
      p.rot = sorte(0, 6.28); p.adit = 0.2;
    }
    function chama(x, y, z, alt, vida, vy) {
      var p = nasce(CHAMA, x, y + alt * 0.42, z, 0, vy, 0, vida, alt * 0.55, alt * 0.78, PAL.fogo);
      p.asp = 1.45; p.rot = sorte(-0.16, 0.16); p.adit = 0.12;
      return p;
    }
    function baforada(n, x, y, z, larg) {
      n = qtd(n);
      while (n-- > 0) {
        var s = sorte(-1, 1);
        var p = nasce(NUVEM, x + s * larg * 0.4, y + sorte(-0.05, 0.08), z - V.frente * 0.12,
          s * larg * 1.3, sorte(0.1, 0.7), 0, sorte(0.28, 0.48), 0.34, 0.12, PAL.nuvem);
        p.arr = 2.5; p.vrot = s * 2;
      }
    }
    // emissão por segundo, independente da taxa de quadros
    function cadencia(k, porSeg, dt) {
      V.acum[k] += porSeg * dt * Q.part * AJ.particulas;
      var n = Math.floor(V.acum[k]); V.acum[k] -= n;
      return n > 6 ? 6 : n;
    }
    function treme(f) { V.trem = Math.max(V.trem, f * AJ.tremor); }

    // ---------- 2) rastros: 1 draw call para todos ----------
    // 0 e 1 = pontas do bastão, 2 = corpo/pé/cauda, 3..7 = clones
    var NR = 8, NS = 16, MP = 12, rastros = [];
    for (i = 0; i < NR; i++) rastros.push({ p: new Float32Array(MP * 8), n: 0, dur: 0.14, tem: false, ux: 0, uy: 0, uz: 0, lado: 0 });
    var gRas = new T.BufferGeometry();
    var rPos = dinamico(new T.BufferAttribute(new Float32Array(NR * NS * 2 * 3), 3));
    var rDad = dinamico(new T.BufferAttribute(new Float32Array(NR * NS * 2 * 3), 3));
    poe(gRas, 'position', rPos); poe(gRas, 'aDado', rDad);
    (function () {
      var ix = [], r, s, b;
      for (r = 0; r < NR; r++) for (s = 0; s < NS - 1; s++) {
        b = (r * NS + s) * 2;
        ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
      }
      gRas.setIndex(ix);
    })();
    var mRas = matMistura(VS_RASTRO, FS_RASTRO, {});
    var meshRas = malha(gRas, mRas, 11);

    function poeRastro(k, bx, by, bz, px, py, pz, forca, dur) {
      var R = rastros[k], p = R.p, dx, dy, dz;
      if (R.n) {
        dx = px - p[3]; dy = py - p[4]; dz = pz - p[5];
        if (dx * dx + dy * dy + dz * dz > 6.25) R.n = 0;
      }
      if (!(R.n >= 2 && p[14] < 0.07)) {
        if (R.n < MP) R.n++;
        p.copyWithin(8, 0, (R.n - 1) * 8);
      }
      R.dur = dur;
      p[0] = bx; p[1] = by; p[2] = bz; p[3] = px; p[4] = py; p[5] = pz; p[6] = 0;
      p[7] = lim(forca * AJ.rastro, 0, 1);
    }
    function envelheceRastros(dt) {
      for (var r = 0; r < NR; r++) {
        var R = rastros[r], k;
        for (k = 0; k < R.n; k++) R.p[k * 8 + 6] += dt / R.dur;
        while (R.n > 0 && R.p[(R.n - 1) * 8 + 6] >= 1) R.n--;
      }
    }
    function curva(a, b, c, d, t) {
      return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    }
    function escreveRastros() {
      var usados = 0, pos = rPos.array, dad = rDad.array, r, s, c;
      for (r = 0; r < NR; r++) {
        var R = rastros[r], p = R.p, n = R.n;
        if (n < 2) continue;
        for (s = 0; s < NS; s++) {
          var f = s / (NS - 1) * (n - 1), k = Math.min(Math.floor(f), n - 2), t = f - k;
          var i0 = Math.max(k - 1, 0) * 8, i1 = k * 8, i2 = (k + 1) * 8, i3 = Math.min(k + 2, n - 1) * 8;
          var o = (usados * NS + s) * 6;
          for (c = 0; c < 6; c++) pos[o + c] = curva(p[i0 + c], p[i1 + c], p[i2 + c], p[i3 + c], t);
          var idade = lim(p[i1 + 6] + (p[i2 + 6] - p[i1 + 6]) * t, 0, 1);
          var forca = p[i1 + 7] + (p[i2 + 7] - p[i1 + 7]) * t;
          dad[o] = idade; dad[o + 1] = 0; dad[o + 2] = forca;
          dad[o + 3] = idade; dad[o + 4] = 1; dad[o + 5] = forca;
        }
        usados++;
      }
      meshRas.visible = usados > 0;
      if (usados) { gRas.setDrawRange(0, usados * (NS - 1) * 6); rPos.needsUpdate = rDad.needsUpdate = true; }
    }
    function forcaPorVelocidade(R, w, dt, v0, v1v) {
      var f = 0;
      if (R.tem && dt > 0) {
        var dx = w.x - R.ux, dy = w.y - R.uy, dz = w.z - R.uz;
        f = suave(v0, v1v, Math.sqrt(dx * dx + dy * dy + dz * dz) / dt);
      }
      R.ux = w.x; R.uy = w.y; R.uz = w.z; R.tem = true;
      return f;
    }

    // ---------- pontas do bastão pelo modelo real ----------
    function pontas(obj) {
      if (!obj || !obj.traverse) return null;
      var m = null, tam = -1;
      obj.traverse(function (o) {
        if (!o.isMesh || !o.geometry) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        var d = o.geometry.boundingBox.max.distanceTo(o.geometry.boundingBox.min);
        if (d > tam) { tam = d; m = o; }
      });
      if (!m) return null;
      var bb = m.geometry.boundingBox, c = bb.getCenter(new T.Vector3()), s = bb.getSize(new T.Vector3());
      var e = s.x >= s.y && s.x >= s.z ? 'x' : (s.y >= s.z ? 'y' : 'z');
      var a = c.clone(), b = c.clone(); a[e] = bb.min[e]; b[e] = bb.max[e];
      return { m: m, a: a, b: b, wa: new T.Vector3(), wb: new T.Vector3() };
    }
    function lePontas(b) {
      b.m.updateWorldMatrix(true, false);
      b.wa.copy(b.a).applyMatrix4(b.m.matrixWorld);
      b.wb.copy(b.b).applyMatrix4(b.m.matrixWorld);
    }
    function mundo(osso, saida) {
      if (!osso) return false;
      osso.updateWorldMatrix(true, false);
      saida.setFromMatrixPosition(osso.matrixWorld);
      return true;
    }
    function rastroBastao(dt, dur) {
      var b = S.bastao;
      if (!b) return;
      lePontas(b);
      v1.copy(b.wa).lerp(b.wb, 0.5);
      for (var k = 0; k < 2; k++) {
        var w = k ? b.wb : b.wa, f = forcaPorVelocidade(rastros[k], w, dt, 1.5, 6);
        v2.copy(v1).lerp(w, 0.35);
        poeRastro(k, v2.x, v2.y, v2.z, w.x, w.y, w.z, f, dur);
      }
    }
    // centro do bastão na mão; sem bastão usa a mão, sem mão usa o peito
    function leMao() {
      if (S.bastao) { lePontas(S.bastao); M.copy(S.bastao.wa).lerp(S.bastao.wb, 0.5); return; }
      if (mundo(S.ossos.maoD, M)) return;
      M.set(P.x + V.dir * 0.3, P.y + 1.05, P.z);
    }

    // ---------- 3) nuvem dourada: 1 malha opaca ----------
    function esferaEm(saida, seg, an, r, cx, cy, cz, fase) {
      var base = saida.pos.length / 3, j, k, th, ph, x, y, z, a, b;
      for (j = 0; j <= an; j++) for (k = 0; k <= seg; k++) {
        th = j / an * Math.PI; ph = k / seg * Math.PI * 2;
        x = Math.sin(th) * Math.cos(ph); y = Math.cos(th); z = Math.sin(th) * Math.sin(ph);
        saida.pos.push(x * r, y * r * 0.88, z * r); saida.nor.push(x, y, z);
        saida.cen.push(cx, cy, cz); saida.fas.push(fase);
      }
      for (j = 0; j < an; j++) for (k = 0; k < seg; k++) {
        a = base + j * (seg + 1) + k; b = a + seg + 1;
        saida.ix.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    var bolas = [[0, 0, 0, 0.30], [0.34, 0.02, 0.06, 0.25], [-0.32, 0.03, 0.05, 0.26], [0.60, -0.03, 0, 0.17],
      [-0.60, -0.02, 0, 0.19], [0.15, -0.06, 0.20, 0.21], [-0.16, -0.05, 0.20, 0.21], [-0.84, 0.03, 0, 0.11]];
    var dn = { pos: [], nor: [], cen: [], fas: [], ix: [] };
    for (i = 0; i < bolas.length; i++) esferaEm(dn, 10, 7, bolas[i][3], bolas[i][0], bolas[i][1], bolas[i][2], i / bolas.length);
    var gNuv = new T.BufferGeometry();
    poe(gNuv, 'position', new T.BufferAttribute(new Float32Array(dn.pos), 3));
    poe(gNuv, 'normal', new T.BufferAttribute(new Float32Array(dn.nor), 3));
    poe(gNuv, 'aCentro', new T.BufferAttribute(new Float32Array(dn.cen), 3));
    poe(gNuv, 'aFase', new T.BufferAttribute(new Float32Array(dn.fas), 1));
    gNuv.setIndex(dn.ix);
    var mNuv = new T.ShaderMaterial({ uniforms: { uTempo: uTempo, uVida: { value: 0 } }, vertexShader: VS_NUVEM, fragmentShader: FS_NUVEM });
    var N = { mesh: malha(gNuv, mNuv, 0), quer: false, estava: false, vida: 0, ritmo: 8, x: 0, y: 0, z: 0 };

    function nuvemEm(x, y, z, esc, ritmo) {
      N.quer = true; N.ritmo = ritmo; N.x = x; N.y = Math.max(y, V.chao + 0.14); N.z = z;
      N.mesh.position.set(N.x, N.y, N.z);
      N.mesh.rotation.y = V.dir > 0 ? 0 : Math.PI;
      N.mesh.scale.setScalar(esc);
    }
    function atualizaNuvem(dt) {
      if (N.quer) { N.vida = Math.min(1, N.vida + dt * N.ritmo); N.estava = true; }
      else {
        if (N.estava) {
          N.estava = false;
          if (N.vida > 0.3) {
            baforada(6, N.x, N.y, N.z, 1.0);
            faiscas(9, N.x, N.y, N.z, Math.PI / 2, 1.5, 2.4, 0.16, PAL.ouro);
          }
        }
        N.vida = Math.max(0, N.vida - dt * 4);
      }
      mNuv.uniforms.uVida.value = N.vida;
      N.mesh.visible = DES.nuvem && N.vida > 0.01;
      N.quer = false;
    }

    // ---------- 4) bastão gigante: 1 malha ----------
    var perfil = [[0, 0], [1.25, 0], [1.25, 0.06], [1, 0.065], [1, 0.11], [1.15, 0.115], [1.15, 0.13], [1, 0.135],
      [1, 0.865], [1.15, 0.87], [1.15, 0.885], [1, 0.89], [1, 0.935], [1.25, 0.94], [1.25, 1], [0, 1]];
    for (i = 0; i < perfil.length; i++) perfil[i] = new T.Vector2(perfil[i][0], perfil[i][1]);
    var gBas = new (T.LatheBufferGeometry || T.LatheGeometry)(perfil, 12);
    var mBas = new T.ShaderMaterial({
      uniforms: { uTempo: uTempo, uComp: { value: 1 }, uRaio: { value: 0.1 }, uK: { value: 1 } },
      vertexShader: VS_BASTAO, fragmentShader: FS_BASTAO, side: T.DoubleSide
    });
    var G = { mesh: malha(gBas, mBas, 0), quer: false, px: 0, py: 0, pz: 0 };

    function bastaoEntre(ax, ay, az, bx, by, bz, raio) {
      v3.set(bx - ax, by - ay, bz - az);
      var c = v3.length();
      if (c < 0.05 || raio < 0.004) return;
      v3.multiplyScalar(1 / c);
      G.quer = true; G.px = bx; G.py = by; G.pz = bz;
      G.mesh.position.set(ax, ay, az);
      G.mesh.quaternion.setFromUnitVectors(EIXO_Y, v3);
      mBas.uniforms.uComp.value = c;
      mBas.uniforms.uRaio.value = raio;
      mBas.uniforms.uK.value = Math.min(raio * 14, c);
    }
    function bastaoDoJogo(e, raio) {
      if (!e.bastaoBase || !e.bastaoPonta) return false;
      var a = e.bastaoBase, b = e.bastaoPonta;
      bastaoEntre(a.x, a.y, a.z || 0, b.x, b.y, b.z || 0, num(e.bastaoRaio) ? e.bastaoRaio : raio);
      return true;
    }

    // ---------- 5) punho em chamas: 1 malha ----------
    var df = { pos: [], nor: [], cen: [], fas: [], ix: [] };
    esferaEm(df, 12, 10, 1, 0, 0, 0, 0);
    var gFog = new T.BufferGeometry();
    poe(gFog, 'position', new T.BufferAttribute(new Float32Array(df.pos), 3));
    poe(gFog, 'normal', new T.BufferAttribute(new Float32Array(df.nor), 3));
    gFog.setIndex(df.ix);
    var mFog = new T.ShaderMaterial({
      uniforms: { uTempo: uTempo, uVida: { value: 0 } },
      vertexShader: VS_FOGO, fragmentShader: FS_FOGO, side: T.BackSide
    });
    var F = { mesh: malha(gFog, mFog, 0), quer: false, vida: 0 };

    // ---------- corpos de luz (clones + imagens residuais) ----------
    function novoSlot(fase, recuo) {
      return { vida: { value: 0 }, fase: { value: fase }, recuo: { value: recuo }, mats: {}, obj: null, troca: [], bastao: null, mao: null, saindo: false };
    }
    function matLuz(s, m) {
      var mapa = m && m.map ? m.map : null;
      var corte = m && mapa && (m.alphaTest > 0 || m.transparent) ? 0.35 : -1;
      var lado = m && m.side !== undefined ? m.side : T.FrontSide;
      var k = (mapa ? mapa.uuid : 'liso') + '|' + corte + '|' + lado;
      if (s.mats[k]) return s.mats[k];
      var mat = new T.ShaderMaterial({
        uniforms: { uTempo: uTempo, uVida: s.vida, uFase: s.fase, uRecuo: s.recuo, uCorte: { value: corte }, uTex: { value: mapa || texLisa } },
        vertexShader: VS_LUZ, fragmentShader: FS_LUZ, side: lado
      });
      if (antigo) mat.skinning = true;
      mat.userData.sunLuz = true;
      s.mats[k] = mat;
      return mat;
    }
    function luzDe(s, material) {
      if (!Array.isArray(material)) return matLuz(s, material);
      var r = [];
      for (var k = 0; k < material.length; k++) r.push(matLuz(s, material[k]));
      return r;
    }
    function ehLuz(m) {
      if (Array.isArray(m)) m = m[0];
      return !!(m && m.userData && m.userData.sunLuz);
    }

    var clones = [];
    for (i = 0; i < 5; i++) clones.push(novoSlot(i * 1.7, 0));

    function achaNome(obj, re) {
      var r = null;
      obj.traverse(function (o) { if (!r && re.test(o.name || '')) r = o; });
      return r;
    }
    function devolveClone(s) {
      for (var k = 0; k < s.troca.length; k += 2) if (ehLuz(s.troca[k].material)) s.troca[k].material = s.troca[k + 1];
      s.troca.length = 0; s.obj = null; s.bastao = null; s.mao = null; s.saindo = false; s.vida.value = 0;
    }
    function estouroDeLuz(obj, n) {
      obj.updateWorldMatrix(true, false);
      v1.setFromMatrixPosition(obj.matrixWorld);
      faiscas(n, v1.x, v1.y + 0.9, v1.z, Math.PI / 2, 2.6, 2.8, 0.18, PAL.ouro);
    }
    function vestirClone(obj, k, bast) {
      if (!obj) return;
      k = ((k | 0) % 5 + 5) % 5;
      var s = clones[k];
      if (s.obj) devolveClone(s);
      s.obj = obj;
      obj.traverse(function (o) {
        if (!o.isMesh || ehLuz(o.material)) return;
        s.troca.push(o, o.material);
        o.material = luzDe(s, o.material);
      });
      s.bastao = pontas(bast || achaNome(obj, /bast|staff|ruyi/i));
      s.mao = achaNome(obj, /right_?hand$/i);
      s.vida.value = 0.05;
      rastros[3 + k].n = 0; rastros[3 + k].tem = false;
      estouroDeLuz(obj, 7);
    }
    function soltarClone(k) {
      var s = clones[((k | 0) % 5 + 5) % 5];
      if (!s.obj || s.saindo) return;
      s.saindo = true;
      estouroDeLuz(s.obj, 9);
    }
    function atualizaClones(dt) {
      for (var k = 0; k < 5; k++) {
        var s = clones[k];
        if (!s.obj) continue;
        if (s.saindo) {
          s.vida.value -= dt / 0.24;
          if (s.vida.value <= 0) { devolveClone(s); continue; }
        } else s.vida.value = Math.min(1, s.vida.value + dt / 0.16);
        if (!s.bastao) continue;
        lePontas(s.bastao);
        var R = rastros[3 + k], lado = 1;
        if (mundo(s.mao, v1)) lado = s.bastao.wa.distanceToSquared(v1) > s.bastao.wb.distanceToSquared(v1) ? 0 : 1;
        if (lado !== R.lado) { R.lado = lado; R.n = 0; R.tem = false; }
        var w = lado ? s.bastao.wb : s.bastao.wa, o = lado ? s.bastao.wa : s.bastao.wb;
        var f = forcaPorVelocidade(R, w, dt, 2, 7);
        v2.copy(o).lerp(w, 0.62);
        poeRastro(3 + k, v2.x, v2.y, v2.z, w.x, w.y, w.z, f * s.vida.value, 0.13);
      }
    }

    // imagens residuais: mesma geometria do Sun, esqueleto congelado
    var imagens = [], curImg = 0;
    function criaImagens() {
      if (!DES.imagens || !S.raiz) return;
      var fontes = [], k, j;
      function junta(o) { if (o.isMesh && o.visible && fontes.length < 4 && fontes.indexOf(o) < 0) fontes.push(o); }
      S.raiz.traverse(junta);
      if (S.bastao) junta(S.bastao.m);
      for (k = 0; k < Q.imagens; k++) {
        var s = novoSlot(k * 2.3, 0.35);
        s.pecas = []; s.t = 9;
        for (j = 0; j < fontes.length; j++) {
          var f = fontes[j], m, esq = null;
          if (f.isSkinnedMesh && f.skeleton) {
            var ossos = [];
            for (var b = 0; b < f.skeleton.bones.length; b++) ossos.push(new T.Bone());
            esq = new T.Skeleton(ossos, f.skeleton.boneInverses);
            m = new T.SkinnedMesh(f.geometry, luzDe(s, f.material));
            m.bind(esq, f.bindMatrix);
          } else {
            m = new T.Mesh(f.geometry, luzDe(s, f.material));
            m.matrixAutoUpdate = false;
          }
          m.frustumCulled = false; m.visible = false; m.castShadow = false;
          raiz.add(m);
          s.pecas.push({ f: f, m: m, esq: esq });
        }
        imagens.push(s);
      }
    }
    function tiraImagem() {
      if (!imagens.length) return;
      var s = imagens[curImg]; curImg = (curImg + 1) % imagens.length;
      S.raiz.updateMatrixWorld(true);
      for (var k = 0; k < s.pecas.length; k++) {
        var p = s.pecas[k];
        if (p.esq) {
          for (var b = 0; b < p.esq.bones.length; b++) if (p.f.skeleton.bones[b]) p.esq.bones[b].matrixWorld.copy(p.f.skeleton.bones[b].matrixWorld);
        } else {
          p.f.updateWorldMatrix(true, false);
          p.m.matrix.copy(p.f.matrixWorld); p.m.matrixWorldNeedsUpdate = true;
        }
        p.m.visible = true;
      }
      s.t = 0; s.vida.value = 0.9;
    }
    function atualizaImagens(dt) {
      for (var k = 0; k < imagens.length; k++) {
        var s = imagens[k];
        if (s.t > 1) continue;
        s.t += dt / 0.22;
        s.vida.value = Math.max(0, 0.9 * (1 - s.t));
        if (s.t >= 1) { s.t = 9; for (var j = 0; j < s.pecas.length; j++) s.pecas[j].m.visible = false; }
      }
    }

    // ---------- corpo vivo: soma leve por cima da pose do jogo ----------
    function regOsso(o) { return { o: o, b: new T.Quaternion(), s: new T.Quaternion(), tem: false }; }
    function mesmaPose(r) {
      var q = r.o.quaternion;
      return r.tem && Math.abs(q.x - r.s.x) + Math.abs(q.y - r.s.y) + Math.abs(q.z - r.s.z) + Math.abs(q.w - r.s.w) < 1e-6;
    }
    function somaPose(r, rx, rz) {
      var q = r.o.quaternion;
      if (mesmaPose(r)) q.copy(r.b);   // jogo não reescreveu: não acumula
      r.b.copy(q);
      eul.set(rx, 0, rz); qua.setFromEuler(eul); q.multiply(qua);
      r.s.copy(q); r.tem = true;
    }
    var LEAN = { andar: 0.02, andarTras: -0.02, correr: 0.07, pular: -0.03, defender: -0.02, apanhar: -0.05, apanharForte: -0.08 };
    function corpoVivo(dt) {
      if (!DES.corpo || !S.raiz) return;
      var livre = !V.g, est = V.estado, parado = est === 'idle' || est === 'guarda';
      var queda = est === 'ko' || est === 'arremessado';
      var k = Math.min(1, dt * 10), t = V.tempo, j;
      S.resp += ((livre && !queda ? (parado ? 1 : 0.4) : 0) - S.resp) * k;
      S.lean += ((livre ? (LEAN[est] || 0) : 0) - S.lean) * k;
      S.pesoCauda += ((V.g === 'agarrao' || queda ? 0 : (livre ? 1 : 0.35)) - S.pesoCauda) * k;
      if (S.espinha) somaPose(S.espinha, Math.sin(t * 1.9) * 0.012 * S.resp + S.lean, Math.sin(t * 0.95) * 0.014 * S.resp);
      for (j = 0; j < S.cauda.length; j++) {
        somaPose(S.cauda[j], Math.sin(t * 1.1 - j * 0.5 + 0.8) * 0.045 * S.pesoCauda, Math.sin(t * 1.5 - j * 0.55) * 0.085 * S.pesoCauda);
      }
    }

    // ---------- contorno quente no material do Sun ----------
    function poeBorda(m) {
      if (!m || m.userData.sunBorda || !(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
      var antes = m.onBeforeCompile;
      var tinhaC = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
      var tinhaK = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey');
      var chaveAntes = m.customProgramCacheKey, chaveFixa = 'sunBorda1|' + String(antes);
      S.bordas.push({ m: m, antes: antes, tinhaC: tinhaC, chaveAntes: chaveAntes, tinhaK: tinhaK });
      m.userData.sunBorda = true;
      m.onBeforeCompile = function (sh, r) {
        if (antes) antes.call(m, sh, r);
        sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', GL_BORDA);
      };
      m.customProgramCacheKey = function () { return chaveFixa + (tinhaK ? chaveAntes.call(m) : ''); };
      m.needsUpdate = true;
    }

    function soltaSun() {
      var k, j, r;
      for (k = 0; k < S.bordas.length; k++) {
        r = S.bordas[k];
        if (r.tinhaC) r.m.onBeforeCompile = r.antes; else delete r.m.onBeforeCompile;
        if (r.tinhaK) r.m.customProgramCacheKey = r.chaveAntes; else delete r.m.customProgramCacheKey;
        delete r.m.userData.sunBorda; r.m.needsUpdate = true;
      }
      S.bordas.length = 0;
      if (S.espinha && mesmaPose(S.espinha)) S.espinha.o.quaternion.copy(S.espinha.b);
      for (k = 0; k < S.cauda.length; k++) if (mesmaPose(S.cauda[k])) S.cauda[k].o.quaternion.copy(S.cauda[k].b);
      for (k = 0; k < imagens.length; k++) {
        for (j = 0; j < imagens[k].pecas.length; j++) {
          raiz.remove(imagens[k].pecas[j].m);
          if (imagens[k].pecas[j].esq && imagens[k].pecas[j].esq.dispose) imagens[k].pecas[j].esq.dispose();
        }
        for (j in imagens[k].mats) imagens[k].mats[j].dispose();
      }
      imagens.length = 0; curImg = 0;
      S.raiz = null; S.bastao = null; S.ossos = {}; S.cauda = []; S.espinha = null;
    }

    function prepararSun(modelo, op) {
      op = op || {};
      soltaSun();
      if (!modelo) return;
      S.raiz = modelo;
      S.bastao = pontas(op.bastao || achaNome(modelo, /bast|staff|ruyi/i));
      S.ossos.maoD = op.maoDir || achaNome(modelo, /right_?hand$/i);
      S.ossos.peD = op.peDir || achaNome(modelo, /right_?(foot|toebase)$/i);
      S.ossos.quadril = op.quadril || achaNome(modelo, /hips$/i);
      S.ossos.cabeca = op.cabeca || achaNome(modelo, /head$/i);
      var esp = achaNome(modelo, /spine_?0?1$/i) || achaNome(modelo, /spine$/i);
      S.espinha = esp ? regOsso(esp) : null;
      modelo.traverse(function (o) {
        if (o.isBone && /tail|cauda|rabo/i.test(o.name || '') && S.cauda.length < 10) S.cauda.push(regOsso(o));
        if (DES.borda && o.isMesh) {
          if (Array.isArray(o.material)) o.material.forEach(poeBorda); else poeBorda(o.material);
        }
      });
      criaImagens();
    }

    // ============================================================
    // COREOGRAFIAS — seguem o u que o jogo manda
    // ============================================================
    function passou(x) { return V.uAnt < x && V.u >= x; }
    function atras(d) { return P.z - V.frente * d; }

    function basico(g, dt, e) {
      var b = SUN.basicos[g], u = V.u, dentro = u > b.a0 - 0.14 && u < b.a1 + 0.06, n, x, y, z;
      if (g === 'chute') {
        if (dentro && mundo(S.ossos.peD, v1)) {
          if (!mundo(S.ossos.quadril, v2)) v2.set(P.x, P.y + 0.9, P.z);
          v2.lerp(v1, 0.5);
          poeRastro(2, v2.x, v2.y, v2.z, v1.x, v1.y, v1.z, forcaPorVelocidade(rastros[2], v1, dt, 1.5, 5), 0.15);
          if (passou(b.a0)) faiscas(5, v1.x, v1.y, v1.z, V.dir > 0 ? 0.3 : 2.84, 0.7, 3.4, 0.16, PAL.ouro);
        }
        return;
      }
      if (dentro) rastroBastao(dt, g === 'leve' ? 0.12 : 0.16);
      leMao();
      x = M.x + V.dir * 0.55; y = M.y; z = M.z;
      if (g === 'pesado') { pesado(b, e); return; }
      if (g === 'baixo') {
        if (u > b.a0 && u < b.a1) {
          n = cadencia(1, 34, dt);
          while (n-- > 0) {
            x = P.x + V.dir * sorte(0.45, 1.35);
            chama(x, V.chao, atras(0.12), sorte(0.22, 0.38), 0.20, 0.5);
            if (sorte(0, 1) < 0.5) poeira(1, x, P.z, 0.3, 0.34);
          }
        }
        if (passou(b.a0)) faiscas(6, P.x + V.dir * 0.9, V.chao + 0.12, P.z, V.dir > 0 ? 0.35 : 2.79, 0.4, 3.8, 0.17, PAL.ouro);
        return;
      }
      if (!passou(b.a0)) return;
      if (g === 'aereo') {
        faiscas(8, P.x + V.dir * 0.35, P.y + 0.25, z, -Math.PI / 2, 0.8, 3.6, 0.18, PAL.ouro);
        anelAr(P.x + V.dir * 0.3, P.y + 0.25, atras(0.15), 0.25, 0.85, 0.18, PAL.brasa);
      } else faiscas(g === 'leve' ? 4 : 7, x, y, z, V.dir > 0 ? 0.25 : 2.89, 0.6, g === 'leve' ? 3.0 : 4.0, g === 'leve' ? 0.14 : 0.18, PAL.ouro);
    }

    function pesado(b, e) {
      var u = V.u, k = suave(b.a0 - 0.08, b.a0 + 0.05, u) * (1 - suave(b.a1, b.a1 + 0.16, u));
      if (k <= 0.02) return;
      if (!bastaoDoJogo(e, 0.055)) bastaoEntre(M.x, M.y, M.z, M.x + V.dir * Math.max(0.1, b.reach * k), M.y, M.z, 0.055);
      if (passou(b.a0)) faiscas(6, M.x + V.dir * 0.4, M.y, M.z, V.dir > 0 ? 0 : Math.PI, 0.35, 5, 0.2, PAL.ouro);
      if (passou(b.a0 + 0.05)) {
        anelAr(G.px, G.py, G.pz, 0.2, 0.9, 0.2, PAL.ouro);
        faiscas(9, G.px, G.py, G.pz, V.dir > 0 ? 0 : Math.PI, 0.9, 4.6, 0.2, PAL.ouro);
        treme(0.3);
      }
    }

    var COREO = {
      leve: function (dt, e) { basico('leve', dt, e); },
      medio: function (dt, e) { basico('medio', dt, e); },
      pesado: function (dt, e) { basico('pesado', dt, e); },
      baixo: function (dt, e) { basico('baixo', dt, e); },
      aereo: function (dt, e) { basico('aereo', dt, e); },
      chute: function (dt, e) { basico('chute', dt, e); },

      entrada: function (dt) {
        var D = SUN.entrada.dur, t = V.u * D, n;
        rastroBastao(dt, 0.17);
        if (t < 2.15) {
          nuvemEm(P.x, P.y - 0.19, P.z, 1.08, 9);
          poeRastro(2, P.x - V.dir * 0.40, N.y - 0.05, atras(0.30), P.x + V.dir * 0.40, N.y - 0.05, atras(0.30), t > 0.25 ? 0.9 : 0, 0.45);
        }
        if (t < 2.6) {
          n = cadencia(0, 26, dt);
          while (n-- > 0) faiscas(1, P.x + sorte(-0.65, 0.65), Math.max(P.y - 0.15, V.chao + 0.1), atras(sorte(0.1, 0.35)), Math.PI / 2, 0.9, 1.9, 0.14, sorte(0, 1) < 0.5 ? PAL.ouro : PAL.brasa);
        }
        if (passou(2.15 / D)) { anelChao(P.x, P.z, 0.4, 2.0, 0.34, PAL.ouro); poeira(5, P.x, P.z, 0.9, 0.42); treme(0.2); }
        if (passou(SUN.entrada.guardaEm / D)) {
          leMao();
          faiscas(4, M.x + 0.55, M.y, atras(0.1), 0.6, 0.5, 2, 0.14, PAL.ouro);
          faiscas(4, M.x - 0.55, M.y, atras(0.1), 2.5, 0.5, 2, 0.14, PAL.ouro);
          anelChao(P.x, P.z, 0.5, 1.4, 0.3, PAL.brasa);
        }
      },

      dash: function (dt) {
        nuvemEm(P.x, P.y - 0.17, P.z, 0.82, 40);
        poeRastro(2, P.x, P.y + 0.08, atras(0.28), P.x, P.y + 0.98, atras(0.28), 1, 0.20);
        if (passou(0.15) || passou(0.5) || passou(0.85)) {
          tiraImagem();
          faiscas(3, P.x, P.y + 0.1, atras(0.15), V.dir > 0 ? 2.8 : 0.34, 0.5, 2.8, 0.15, PAL.ouro);
        }
      },

      monkeyClones: function (dt) {
        var u = V.u, n, p, y;
        if (u > 0.10 && u < SUN.especiais.monkeyClones.spawnU) {
          if (!mundo(S.ossos.cabeca, v1)) v1.set(P.x, P.y + 1.5, P.z);
          n = cadencia(0, 38, dt);
          while (n-- > 0) {
            p = nasce(FAISCA, v1.x + V.dir * 0.18, v1.y + sorte(-0.06, 0.06), v1.z + sorte(-0.1, 0.1),
              V.dir * sorte(2.2, 4.0), sorte(-0.5, 1.0), 0, 0.36, 0.30, 0.16, PAL.cabelo);
            p.asp = 0.07; p.alinha = true; p.grav = 1.2; p.arr = 1.5;
          }
        }
        if (u > 0.34 && u < 0.92) {
          y = mundo(S.ossos.quadril, v2) ? v2.y - 0.36 : P.y - 0.17;
          nuvemEm(P.x, y, P.z, 1.05, 8);
          n = cadencia(1, 9, dt);
          while (n-- > 0) faiscas(1, P.x + sorte(-0.5, 0.5), y + 0.25, atras(0.25), Math.PI / 2, 0.5, 1.6, 0.12, PAL.ouro);
        }
        if (passou(0.90)) for (n = 0; n < 5; n++) soltarClone(n);
      },

      cloudDash: function (dt) {
        var u = V.u, D = SUN.especiais.cloudDash.dur, sobe = 0.30 / D, fim = 1.08 / D, n;
        if (u < fim) nuvemEm(P.x, P.y - 0.19, P.z, 1.05, 9);
        if (u > sobe && u < fim) {
          rastroBastao(dt, 0.17);
          poeRastro(2, P.x, P.y - 0.30, atras(0.30), P.x, P.y + 0.38, atras(0.30), 1, 0.30);
          n = cadencia(0, 46, dt);
          while (n-- > 0) faiscas(1, P.x - V.dir * 0.4, P.y + sorte(-0.2, 0.2), atras(0.1), V.dir > 0 ? 2.9 : 0.24, 0.45, 3.4, 0.17, sorte(0, 1) < 0.6 ? PAL.ouro : PAL.brasa);
          if (passou(sobe + 0.08) || passou(sobe + 0.24) || passou(sobe + 0.40)) tiraImagem();
        }
        if (passou(sobe)) { anelAr(P.x, P.y, atras(0.2), 0.4, 1.5, 0.22, PAL.brasa); poeira(4, P.x, P.z, 0.8, 0.4); }
        if (passou(0.94)) { poeira(3, P.x, P.z, 0.6, 0.36); anelChao(P.x, P.z, 0.3, 1.3, 0.25, PAL.ouro); }
      },

      staffSlam: function (dt, e) {
        var b = SUN.especiais.staffSlam, u = V.u, raio = 0.15, L = SUN.altura * 3, d, a, k, h, n, x, i2;
        leMao();
        d = V.temAlvo ? (A.x - P.x) * V.dir : 0;
        if (d > 0) L = Math.max(L, d + 0.6);      // sem teto de alcance
        k = suave(0.16, 0.38, u) * (1 - suave(b.a1, 0.95, u));
        if (k > 0.03) {
          h = M.y - V.chao - raio;
          a = 1.75;
          if (u > 0.40) {
            d = lim((u - 0.40) / (b.a0 - 0.40), 0, 1);
            a = 1.75 + (-Math.asin(lim(h / L, -0.95, 0.95)) - 1.75) * d * d;
          }
          if (!bastaoDoJogo(e, raio)) {
            bastaoEntre(M.x, M.y, M.z, M.x + Math.cos(a) * V.dir * L * k, M.y + Math.sin(a) * L * k, M.z, raio * (0.4 + 0.6 * k));
          }
          if (u > 0.40 && u < b.a0 + 0.04) {
            poeRastro(2, M.x + (G.px - M.x) * 0.55, M.y + (G.py - M.y) * 0.55, atras(0.2), G.px, G.py, atras(0.2), 1, 0.16);
          }
          if (u < b.a0) {
            n = cadencia(0, 30, dt);
            while (n-- > 0) {
              d = sorte(0.1, 1);
              faiscas(1, M.x + (G.px - M.x) * d, M.y + (G.py - M.y) * d, atras(0.1), Math.PI / 2, 1.4, 2, 0.18, PAL.ouro);
            }
          }
        }
        if (passou(b.a0)) {
          x = P.x + V.dir * L * 0.62;
          anelChao(x, P.z, 1.0, 5.2, 0.42, PAL.fogo);
          rachadura(P.x + V.dir * L * 0.45, P.z, 1.7, 0.85);
          rachadura(P.x + V.dir * L * 0.88, P.z, 2.2, 0.95);
          for (i2 = 1; i2 <= 3; i2++) faiscas(5, P.x + V.dir * L * i2 * 0.3, V.chao + 0.12, P.z, Math.PI / 2, 0.8, 5.2, 0.24, PAL.ouro);
          poeira(9, x, P.z, L * 0.6, 0.6);
          treme(0.8);
        }
        if (u > b.a0 && u < b.a0 + 0.18) {        // onda correndo pelo chão
          k = (u - b.a0) / 0.18;
          n = cadencia(1, 62, dt);
          while (n-- > 0) chama(P.x + V.dir * (0.6 + L * k + sorte(-0.35, 0.35)), V.chao, atras(sorte(0.15, 0.5)), sorte(0.7, 1.15) * (1.15 - k * 0.4), 0.28, 1.4);
        }
      },

      greatSageFury: function (dt, e) {
        var f = SUN.ultimates.greatSageFury, t = V.u * durDe('greatSageFury'), c = (t - f.dashDur) / f.cineDur, n;
        if (passou(0.001)) { anelChao(P.x, P.z, 0.5, 2.6, 0.4, PAL.ouro); faiscas(12, P.x, P.y + 0.6, atras(0.2), Math.PI / 2, 1.0, 3.6, 0.2, PAL.ouro); }
        if (c < MOM.furyDesce) {
          n = cadencia(0, 20, dt);
          while (n-- > 0) faiscas(1, P.x + sorte(-0.6, 0.6), P.y + sorte(0.1, 0.8), atras(0.25), Math.PI / 2, 0.35, 2.2, 0.15, PAL.ouro);
        }
        if (c >= 0 && c < MOM.furyDesce) nuvemEm(P.x, P.y - 0.19, P.z, 1.05, 7);
        if (c >= MOM.furyDesce && c < MOM.furySoco + 0.06 && !V.bateu) {
          if (e.punho) v1.set(e.punho.x, e.punho.y, e.punho.z || 0);
          else if (!mundo(S.ossos.maoD, v1)) v1.set(P.x + V.dir * 0.45, P.y + 1.1, P.z);
          F.quer = true;
          F.mesh.position.copy(v1);
          v3.set(-V.dir * 0.5, 0.86, 0).normalize();
          F.mesh.quaternion.setFromUnitVectors(EIXO_Y, v3);
          F.mesh.scale.setScalar(0.30 + 0.16 * suave(MOM.furyDesce, MOM.furySoco, c));
          n = cadencia(1, 34, dt);
          while (n-- > 0) {
            chama(v1.x - V.dir * sorte(0.1, 0.5), v1.y + sorte(0, 0.5), atras(0.2), sorte(0.35, 0.6), 0.22, 1.2);
            faiscas(1, v1.x, v1.y, v1.z, Math.PI / 2, 1.2, 2.6, 0.16, PAL.ouro);
          }
        }
      },

      heavenFall: function (dt, e) {
        var u = V.u, ini = MOM.heavenDesce, bate = MOM.heavenBate, raio = 0.85, k, y, sai, n;
        if (u < ini || V.uAnt < 0) {
          V.hx = V.temAlvo ? A.x : P.x + V.dir * 3; V.hz = V.temAlvo ? A.z : P.z;
          n = cadencia(0, 24, dt);
          while (n-- > 0) faiscas(1, P.x + sorte(-0.6, 0.6), P.y + sorte(0, 0.7), atras(0.25), Math.PI / 2, 0.25, 3.4, 0.17, PAL.ouro);
        }
        if (passou(ini * 0.4)) anelChao(V.hx, V.hz, 3.3, 1.0, 0.5, PAL.brasa);
        if (u >= ini) {
          sai = suave(bate + 0.16, bate + 0.30, u);
          if (sai < 1) {
            k = V.bateu ? 1 : lim((u - ini) / (bate - ini), 0, 1);
            y = V.chao + (1 - k * k * k) * 9 + sai * 5;
            // atrás dos lutadores: ninguém fica escondido
            if (!bastaoDoJogo(e, raio)) bastaoEntre(V.hx, y, V.hz - V.frente * raio * 1.05, V.hx, y + 10, V.hz - V.frente * raio * 1.05, raio * (1 - sai));
            if (!V.bateu) {
              n = cadencia(1, 44, dt);
              while (n-- > 0) faiscas(1, V.hx + sorte(-1, 1) * raio, y + sorte(0, 1.5), V.hz, Math.PI / 2, 0.2, 4.5, 0.26, PAL.ouro);
            }
          }
        }
        if (u >= bate && !V.bateu) destruicao();
        if (passou(bate + 0.20)) {              // energia volta para a mão
          leMao();
          for (n = qtd(9); n > 0; n--) {
            v1.set(V.hx + sorte(-0.6, 0.6), V.chao + sorte(0.6, 2.4), V.hz);
            var p = nasce(FAISCA, v1.x, v1.y, v1.z, (M.x - v1.x) / 0.32, (M.y - v1.y) / 0.32, (M.z - v1.z) / 0.32, 0.32, 0.30, 0.12, PAL.ouro);
            p.asp = 0.2; p.alinha = true; p.adit = 0.2;
          }
        }
      },

      agarrao: function (dt) {
        var u = V.u, solta = MOM.agarraoSolta, ang, r, y, n;
        if (!V.temAlvo) return;
        if (u > 0.18 && u < solta && !V.bateu) {  // faixa dourada lendo a cauda
          ang = u * 30; r = 0.36; y = A.y + 0.82 + Math.sin(u * 14) * 0.14;
          v1.set(A.x + Math.cos(ang) * r, y, A.z + Math.sin(ang) * r);
          poeRastro(2, v1.x, v1.y - 0.07, v1.z, v1.x, v1.y + 0.07, v1.z, 1, 0.20);
          n = cadencia(0, 18, dt);
          while (n-- > 0) faiscas(1, v1.x, v1.y, v1.z, V.dir > 0 ? 0.8 : 2.3, 1.2, 2.4, 0.14, PAL.brasa);
        }
        if (passou(solta) && !V.bateu) arremesso(A.x, A.y + 0.9, A.z);
      }
    };

    function arremesso(x, y, z) {
      V.bateu = true;
      clarao(x, y, z - V.frente * 0.2, 0.9);
      anelAr(x, y, z - V.frente * 0.25, 0.3, 1.5, 0.24, PAL.ouro);
      faiscas(14, x, y, z, V.dir > 0 ? 0.35 : 2.79, 0.7, 5, 0.2, PAL.ouro);
      treme(0.4);
    }
    function destruicao() {
      var x = V.hx, z = V.hz, k, n = qtd(11), p;
      V.bateu = true;
      clarao(x, V.chao + 0.5, z - V.frente * 0.4, 2.2);
      anelChao(x, z, 1.2, 6.6, 0.50, PAL.fogo);
      anelChao(x, z, 0.6, 4.2, 0.62, PAL.ouro);
      rachadura(x, z, 3.3, 1.1); rachadura(x - 1.1, z, 1.9, 0.95); rachadura(x + 1.1, z, 1.9, 0.95);
      for (k = 0; k < n; k++) {
        p = chama(x + (k / Math.max(1, n - 1) - 0.5) * 3.3, V.chao, z - V.frente * sorte(0.25, 0.7), sorte(0.9, 1.6), 0.36, 1.8);
        p.atraso = Math.abs(k / Math.max(1, n - 1) - 0.5) * 0.14;
      }
      faiscas(24, x, V.chao + 0.15, z, Math.PI / 2, 1.2, 7, 0.28, PAL.ouro);
      poeira(12, x, z, 3.0, 0.75);
      treme(1);
    }

    // ---------- eventos ----------
    function impacto(g, pt, op) {
      op = op || {};
      var x = pt ? pt.x : (V.temAlvo ? A.x : P.x + V.dir), y = pt ? pt.y : (V.temAlvo ? A.y + 1 : P.y + 1), z = pt ? (pt.z || 0) : P.z;
      var b = SUN.basicos[g], f = op.parcial ? 0.5 : (b ? b.power : 1), ang = V.dir > 0 ? 0.3 : 2.84, zf = z + V.frente * 0.28, k, n;
      if (op.defendido) {
        anelAr(x, y, zf, 0.2, 0.55 + 0.4 * f, 0.16, PAL.brasa);
        faiscas(4, x, y, zf, Math.PI - ang, 0.9, 3, 0.13, PAL.ouro);
        return;
      }
      if (g === 'heavenFall' && !op.parcial) { if (!V.bateu) { V.hx = x; V.hz = z; destruicao(); } return; }
      if (g === 'agarrao') { if (!V.bateu) arremesso(x, y, z); return; }
      if (g === 'greatSageFury' && !op.parcial) {
        V.bateu = true;
        clarao(x, y, zf, 1.9);
        anelAr(x, y, z - V.frente * 0.3, 0.6, 3.0, 0.32, PAL.fogo);
        anelChao(x, z, 0.8, 4.4, 0.45, PAL.fogo);
        rachadura(x, z, 2.4, 1.0);
        for (k = 0, n = qtd(12); k < n; k++) chama(x + sorte(-0.8, 0.8), Math.max(V.chao, y - sorte(0.4, 1)), z - V.frente * sorte(0.15, 0.6), sorte(0.8, 1.5), sorte(0.28, 0.42), 1.8);
        faiscas(22, x, y, zf, ang, 1.4, 6.5, 0.26, PAL.ouro);
        poeira(7, x, z, 1.6, 0.6);
        treme(1);
        return;
      }
      clarao(x, y, zf, 0.40 + 0.55 * f);
      faiscas(4 + 10 * f, x, y, zf, ang, 0.75, 3 + 3 * f, 0.13 + 0.08 * f, PAL.ouro);
      if (f > 0.7) anelAr(x, y, zf - V.frente * 0.1, 0.25, 0.6 + 0.8 * f, 0.2, PAL.brasa);
      if (g === 'baixo' || g === 'aereo') poeira(3, x, z, 0.6, 0.36);
      treme(f * f * 0.45);
    }
    function devolver(pt) {
      if (!pt) return;
      var x = P.x + V.dir * 0.3, y = P.y + 1.15, z = P.z + V.frente * 0.25, k, p, py = num(pt.y) ? pt.y : y, pz = num(pt.z) ? pt.z : P.z;
      anelAr(x, y, z, 1.1, 0.45, 0.2, PAL.ouro);
      for (k = qtd(8); k > 0; k--) {
        p = nasce(FAISCA, x, y + sorte(-0.2, 0.2), z, (pt.x - x) / 0.16, (py - y) / 0.16 + sorte(-1, 1), (pz - z) / 0.16, 0.16, 0.32, 0.2, PAL.ouro);
        p.asp = 0.2; p.alinha = true; p.adit = 0.2; p.atraso = k * 0.008;
      }
      p = nasce(CLARAO, pt.x, py, pz + V.frente * 0.25, 0, 0, 0, 0.14, 0.35, 0.75, PAL.clarao);
      p.atraso = 0.15; p.rot = sorte(0, 6.28);
    }
    function risada() {
      for (var k = qtd(7); k > 0; k--) {
        var s = k % 2 ? 1 : -1;
        var p = nasce(FAISCA, P.x + s * sorte(0.35, 0.6), P.y + sorte(0.2, 0.9), atras(0.15), -s * 0.5, sorte(0.9, 1.6), 0, 0.55, 0.13, 0.05, k % 3 ? PAL.ouro : PAL.brasa);
        p.asp = 0.3; p.alinha = true; p.atraso = sorte(0, 0.25);
      }
    }
    function queda(pt) {
      if (!pt) return;
      poeira(7, pt.x, pt.z || 0, 1.3, 0.5);
      anelChao(pt.x, pt.z || 0, 0.4, 2.2, 0.35, PAL.poeira);
      faiscas(5, pt.x, V.chao + 0.1, pt.z || 0, Math.PI / 2, 1.1, 3, 0.15, PAL.brasa);
      treme(0.45);
    }

    // ---------- ciclo ----------
    function zeraRastrosDoSun() { for (var k = 0; k < 3; k++) { rastros[k].n = 0; rastros[k].tem = false; } }
    function comeca() {
      V.t = 0; V.uAnt = -1; V.bateu = false;
      V.acum[0] = V.acum[1] = V.acum[2] = V.acum[3] = 0;
      zeraRastrosDoSun();
    }
    function progresso(g, e) {
      if (!num(e.u)) return V.t / durDe(g);
      if (g === 'greatSageFury' && e.fase) {
        var f = SUN.ultimates.greatSageFury, k = lim(e.u, 0, 1), tot = durDe(g);
        if (e.fase === 'dash') return k * f.dashDur / tot;
        if (e.fase === 'cine') return (f.dashDur + k * f.cineDur) / tot;
        return (f.dashDur + f.cineDur + k * f.recoverDur) / tot;
      }
      return e.u;
    }
    function quadro(dt, e) {
      var g, u, k, el;
      dt = lim(num(dt) ? dt : 0, 0, 0.05); e = e || {};
      V.tempo += dt; uTempo.value = V.tempo % 628.3185;
      if (e.pos) P.set(e.pos.x, e.pos.y, e.pos.z || 0);
      else if (S.raiz) { S.raiz.updateWorldMatrix(true, false); P.setFromMatrixPosition(S.raiz.matrixWorld); }
      V.temAlvo = !!e.alvo;
      if (e.alvo) A.set(e.alvo.x, e.alvo.y, e.alvo.z || 0);
      V.dir = num(e.dir) && e.dir < 0 ? -1 : 1;
      V.chao = num(e.chao) ? e.chao : 0;
      V.estado = e.estado || 'idle';
      if (opts.camera) { el = opts.camera.matrixWorld.elements; V.frente = el[14] >= P.z ? 1 : -1; }

      g = COREO[e.golpe] ? e.golpe : null;
      if (g !== V.g) {
        if (V.g === 'monkeyClones' || V.g === 'greatSageFury') for (k = 0; k < 5; k++) soltarClone(k);
        V.g = g;
        if (g) comeca();
      }
      corpoVivo(dt);
      envelheceRastros(dt);
      if (g) {
        V.t += dt;
        u = lim(progresso(g, e), 0, 1);
        if (u < V.uAnt - 0.15) { comeca(); V.t = dt; }
        V.u = u;
        COREO[g](dt, e);
        V.uAnt = u;
      }
      atualizaClones(dt);
      atualizaNuvem(dt);
      G.mesh.visible = DES.bastaoGigante && G.quer; G.quer = false;
      F.vida = F.quer ? Math.min(1, F.vida + dt * 8) : Math.max(0, F.vida - dt * 7);
      mFog.uniforms.uVida.value = F.vida;
      F.mesh.visible = DES.punho && F.vida > 0.02; F.quer = false;
      atualizaImagens(dt);
      atualizaSprites(dt);
      escreveRastros();
      V.trem = Math.max(0, V.trem - dt * 3.2);
      tremor.x = Math.sin(V.tempo * 61) * V.trem * V.trem * 0.05;
      tremor.y = Math.sin(V.tempo * 47 + 1) * V.trem * V.trem * 0.06;
    }

    function limpar() {
      var k, j;
      for (k = 0; k < NTOT; k++) sprites[k].on = false;
      for (k = 0; k < NR; k++) { rastros[k].n = 0; rastros[k].tem = false; }
      for (k = 0; k < 5; k++) if (clones[k].obj) devolveClone(clones[k]);
      for (k = 0; k < imagens.length; k++) { imagens[k].t = 9; for (j = 0; j < imagens[k].pecas.length; j++) imagens[k].pecas[j].m.visible = false; }
      N.vida = 0; N.estava = N.quer = false; F.vida = 0; F.quer = false; G.quer = false;
      meshSpr.visible = meshRas.visible = N.mesh.visible = G.mesh.visible = F.mesh.visible = false;
      V.g = null; V.uAnt = -1; V.bateu = false; V.trem = 0; tremor.x = tremor.y = 0;
    }
    function aquecer(renderer) {
      if (!renderer || !renderer.compile || !opts.camera) return;
      var lista = raiz.children, antes = [], k;
      for (k = 0; k < lista.length; k++) { antes.push(lista[k].visible); lista[k].visible = true; }
      try { renderer.compile(cena, opts.camera); }
      finally { for (k = 0; k < lista.length; k++) lista[k].visible = antes[k]; }
    }
    function descartar() {
      var k, j;
      limpar(); soltaSun();
      if (raiz.parent) raiz.parent.remove(raiz);
      for (k = 0; k < 5; k++) { for (j in clones[k].mats) clones[k].mats[j].dispose(); clones[k].mats = {}; }
      [gSpr, gRas, gNuv, gBas, gFog, mSpr, mRas, mNuv, mBas, mFog, texAtlas, texLisa].forEach(function (o) { o.dispose(); });
      V.falhou = true;
    }

    // qualquer erro desliga só a camada; a luta continua
    function protege(fn) {
      return function () {
        if (V.falhou) return undefined;
        try { return fn.apply(null, arguments); }
        catch (erro) {
          V.falhou = true; raiz.visible = false; tremor.x = tremor.y = 0;
          try { limpar(); } catch (e1) { /* já desligada */ }
          try { soltaSun(); } catch (e2) { /* já desligada */ }
          aviso(erro);
          return undefined;
        }
      };
    }

    cena.add(raiz);
    return {
      prepararSun: protege(prepararSun),
      aquecer: protege(aquecer),
      quadro: protege(quadro),
      impacto: protege(impacto),
      vestirClone: protege(vestirClone),
      soltarClone: protege(soltarClone),
      devolver: protege(devolver),
      risada: protege(risada),
      queda: protege(queda),
      limpar: protege(limpar),
      descartar: protege(descartar),
      ativo: function () { return !V.falhou; },
      ajuste: AJ,
      tremor: tremor
    };
  }

  SUN.visual = {
    momentos: MOMENTOS,
    criar: function (opts) {
      opts = opts || {};
      var T = opts.THREE || global.THREE;
      if (!T || !opts.scene) { aviso('faltou THREE ou scene'); return null; }
      try { return montar(T, opts.scene, opts); }
      catch (erro) { aviso(erro); return null; }
    }
  };

  global.SUN_ANIMACOES_EFEITOS = SUN;
  if (typeof module !== 'undefined' && module.exports) module.exports = SUN;
})(typeof window !== 'undefined' ? window : globalThis);
