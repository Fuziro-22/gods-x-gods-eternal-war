// ============================================================
// ZEUS — animações de movimento + efeitos visuais dos poderes
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Zeus, sem
//    substituir ATK.Zeus / SPC.Zeus / ultimates do index.
// 2) A camada só DESENHA (raios, ondas, coluna, faíscas, flashes,
//    imagens residuais do dash e efeitos da ENTRADA). Quem decide
//    dano, alcance, tempo, cooldown, acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Zeus no index SOMENTE com
//    esta camada ativa e conferida (fx.ativa() === true).
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção.
//    Esta camada NÃO toca essa animação: ela só desenha a explosão
//    e a poeira. O JOGO precisa garantir a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Zeus.
//
// CHAMADAS (criar na tela de carregamento, não no meio da luta):
//   var fx = ZEUS_ANIMACOES_EFEITOS.criarCamadaVisual({
//     THREE: THREE, scene: scene, camera: camera,
//     modelo: modeloZeus, modeloOponente: modeloFoe,  // opcionais
//     chaoY: 0, arena: { min: -6, max: 6 },           // limites REAIS
//     aoPedirNocaute: function (ultimate, foe) {}     // opcional
//   });                                   // null = usar visual antigo
//   fx.tocar('leve', { f: f, foe: foe, dur: duracaoReal });
//   fx.impacto('leve', x, y, z, dir);     // no contato confirmado
//   fx.atualizar(dt, { f: f, foe: foe, acao: 'idle' });
//        // 1x por frame, DEPOIS do mixer e da lógica, ANTES do render;
//        // dt do jogo (já com hitstop). acao = chave de ZEUS.movimento
//        // ou 'golpe' durante ataques.
//   fx.queda(x, z);    // quando o corpo bate no chão no nocaute
//   fx.cancelar();     // golpe interrompido / entrada pulada
//   fx.limpar();       // fim de round / troca de luta
//   fx.destruir();     // Zeus saiu da cena
//
// IDS: entrada, dash, leve, medio, pesado, baixo, aereo, chute,
//   agarrão (ou agarrao), kingsDischarge, kingsWrath,
//   kingsImmortality, julgamentoCeleste, killerOfTitans.
//   impacto() aceita os mesmos ids de golpe e também 'bloqueio'.
// CONTEXTO opcional de tocar(): dur, tempo (função que devolve o
//   tempo do golpe em s), acertou (true/false, pode mudar depois no
//   mesmo objeto), alvoX, alcance, pousoEm, onda ({x, y, vivo}).
// ULTIMATES: chamar tocar() no começo da CINEMÁTICA (depois do
//   dashDur), pois os tempos descritos contam a partir dela.
// baixo/aereo/chute não têm "dur" na tabela: passe a real do index.
//
// Identidade: Zeus, rei dos céus, chefe final. 1,90 m, 1.150 HP,
// velocidade 3x, terno branco, gravata dourada, cabelo branco
// comprido, sem arma. Azul royal + dourado. Pose ereta, superior
// e relaxada; uma mão no bolso na ficha/guarda.
// ============================================================
(function (global) {
  'use strict';

  var ZEUS = {
    id: 'Zeus',
    nome: 'Zeus, o rei dos céus (panteão grego)',
    altura: 1.90,
    hp: 1150,
    velocidade: 3.0,
    cores: {
      fx: 0x0047cc,        // azul royal principal
      claro: 0x9fdcff,     // azul claro dos raios
      dourado: 0xffc440,   // dourado
      dash: 0x66c7ff,      // dash elétrico/divino
      pesadoBeam: 0x1a8cff,
      pesadoNucleo: 0xe6f6ff,
      onda: 0x2f7bff
    },
    voz: {
      id: 'avocado_v2:qvd_01114', // Voz M oficial: serena, adulta, sádica, manipuladora, arrogante; ultimates sem risada
      selecao: 'O universo está imundo. Eu vim limpar.',
      entrada: 'Divine euthanasia has begun.', // voz em inglês, 2,87s
      entradaLegenda: 'A eutanásia divina começou.',
      vitoria: 'Curve-se diante do Rei dos Céus.'
    },

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 3.4,
      descricao: 'Desce envolto em raios azuis e dourados, postura serena e arrogante, até pousar na guarda.',
      vozEm: 0.30,
      faiscasEspiralAte: 3.0,
      guardaEm: 3.15,
      pulavel: true,
      efeitos: ['raios azuis/dourados envolvendo o corpo na descida',
        'faíscas em espiral ao redor até 3,0s',
        'flash azul royal + dourado ao pousar',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais em assets/mixamo-clips.json) ----------
    movimento: {
      idle: { clip: 'idle', dur: 2.0 },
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
      guarda: 'GUARD_Z (pose exata do código; ereto, superior, relaxado)',
      paradoVivo: 'respiro/balanço leve na guarda, sem mudar a pose aprovada'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19,          // dividida pela velocidade (3x; 3,4x abaixo de 30% HP)
      recarga: 1.0,           // outros lutadores: 0,5s — não mudar
      efeito: 'imagem residual de raios azul royal/dourado, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Zeus + ZEUS_DMG reais) ----------
    basicos: {
      leve:  { dmg: 79, dur: 0.26, reach: 1.04, clip: 'atkLight', clipDur: 0.8,
               efeito: 'soco curto envolto em raios azuis/dourados' },
      medio: { dmg: 79, dur: 0.40, reach: 1.18, push: 4.6, clip: 'atkMed', clipDur: 0.95,
               efeito: 'palma com descarga elétrica' },
      pesado:{ dmg: 86, dur: 0.62, spawnU: 0.50, type: 'beam', beamLen: 9.0, beamR: 0.50,
               clip: 'kingsDischarge', clipDur: 1.5,
               efeito: 'raio azul lançado com a mão (beam 0x1a8cff, núcleo 0xe6f6ff); mesma área do Carmesim Impact',
               notaRuntime: 'o index normaliza beamLen ao teto BEAM_RANGE_MAX=5.2 e reach ao teto SPC_RANGE_MAX=3.6; manter os valores do pacote sem alterar' },
      baixo: { dmg: 79, clip: 'atkLow', clipDur: 0.7,
               efeito: 'varredura com descarga elétrica pelo chão' },
      aereo: { dmg: 79, clip: 'atkAir', clipDur: 0.65,
               efeito: 'punho envolto em raios descendo' },
      chute: { dmg: 79, clip: 'kick', clipDur: 0.8,
               efeito: 'chute alto giratório com raios' }
    },

    // ---------- ESPECIAIS (SPC.Zeus reais) ----------
    especiais: {
      kingsDischarge: {
        label: "King's Discharge", dmg: 158, dur: 0.95, a0: 0.42, a1: 0.78,
        spawnU: 0.46, cd: 1.0, push: 7.8, react: 0.46, power: 1.0, reach: 6.8,
        anchor: 'handR', trailW: 0.15, clip: 'kingsDischarge', clipDur: 1.5,
        comportamento: 'onda de raios azul royal/dourado viajando pra frente (spawnZeusWave: nasce a 0,62 à frente, altura 1,08, vx 4,1, vida 1,35s), repele e joga o oponente longe',
        notaRuntime: 'reach normalizado ao teto 3,6 no index; a onda viaja como projétil'
      },
      kingsWrath: {
        label: "King's Wrath", dmg: 158, dur: 1.55, spawnU: 0.58, cd: 1.2, reach: 99,
        clip: 'kingsJudgment', clipDur: 2.6,
        comportamento: 'carga com raios rastejando ao redor dos pés; aos ~0,90s onda elétrica no chão cobrindo a arena inteira (disco eletrificado, anéis expandindo, filetes rastejando pros dois lados, dur visual 0,9s); defender evita com chip de 10%; pular alto escapa (só pega foe.y < 0,6)',
        notaRuntime: 'visual cobre até a ponta mais longe da arena + 0,7; a checagem de acerto atual usa |foe.x - f.x| <= 5,6 — não mudar sem ordem do Pedro',
        voz: 'sem voz por enquanto (a antiga gritava King\'s Judgment; voz nova pendente)'
      },
      kingsImmortality: {
        label: "King's Immortality", dmg: 0, dur: 1.25, cd: 1.4, cura: 200,
        clip: 'kingsImmortality', clipDur: 1.4,
        comportamento: 'raios pelo corpo regenerando elétrons; cura exatamente 200 HP no pico (u >= 0,58), com flash azul claro/dourado, faíscas e número +200 dourado subindo',
        voz: 'efeito de raios sem assobio + voz oficial (vozImmortality)'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      julgamentoCeleste: {
        label: 'Julgamento Celeste', dmg: 260, dashDur: 0.55, cineDur: 2.7,
        recover: 0.9, cd: 6, reach: 4.6, clip: 'julgamentoCeleste', clipDur: 3.2,
        comportamento: 'círculo de runas no chão sob o oponente carregando até 0,95s (oponente preso tremendo com a carga), coluna colossal de raios azuis desce de 1,05s a 1,60s, explosão aos 1,72s (flash branco/azul, faíscas azuis e douradas, hitstop, tremor de câmera); errando o alcance, a coluna desce no vazio à frente e dissipa',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      },
      killerOfTitans: {
        label: 'Killer of Titans', dmg: 299, dashDur: 0.01, cineDur: 3.1,
        recover: 0.8, cd: 8, reach: 0, clip: 'killerOfTitans', clipDur: 2.1,
        comportamento: 'corpo envolto em raios azuis com runas douradas no braço (faíscas até 1,55s, flash aos 0,45s), onda colossal de raios varrendo a arena de 1,45s a 2,50s arrastando o oponente, explosão aos 2,45s arremessando longe',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      }
    },

    // ---------- AGARRÃO ----------
    agarrão: {
      dur: 2.2, dmg: 238, clip: 'grab', clipDur: 1.6,
      conectar: '70% de perto (até 1,28), 40% de longe, teto ULT_RANGE_MAX; errando também teleporta e volta',
      comportamento: 'teleporta pra trás do oponente (0,12s, flash azul royal + faíscas azuis/douradas), segura pelo rosto levantando o oponente se debatendo com raios pelo corpo, explode raios aos 1,70s jogando longe (flash branco/azul, faíscas, hitstop, tremor), teleporta de volta ao ponto inicial aos 1,95s'
    },

    // ---------- PASSIVA ----------
    passiva: {
      label: "King's Limiter",
      comportamento: 'abaixo de 30% HP: velocidade 3x -> 3,4x e dano +15% (raw*1.15, fora dano exact/ultimate); curando acima de 30% volta ao normal. Aviso discreto, sem mudar valores.'
    }
  };

  // ============================================================
  // AJUSTES SÓ DE VISUAL (não tocam em gameplay)
  // ============================================================
  ZEUS.visual = {
    intensidade: 1.0,      // espessura dos raios (0.7 discreto, 1.3 forte)
    faiscas: 1.0,          // quantidade de faíscas (0 a 1.3)
    recorteCorpo: 0.45,    // borda azul royal no corpo (0 = desligada)
    fundoContraste: 0.12,  // sombra azul suave atrás do Zeus (0 = desligada)
    sombraContato: 0.32,   // sombra no chão (0 se o jogo já desenha uma)
    vidaGuarda: 1.0,       // respiro/peso aditivo no corpo (0 = desligado)
    numeroCura: true,      // false se o index continuar desenhando o +200
    qualidadeAuto: true    // reduz detalhes sozinho se o aparelho engasgar
  };

  // Constantes de leitura visual, copiadas das notas da tabela acima.
  var TETO_FEIXE = 5.2;
  var ONDA = { frente: 0.62, altura: 1.08, vx: 4.1, vida: 1.35 };
  var WRATH_VISUAL = 0.9;

  // ---------- limites fixos (tudo pré-alocado) ----------
  var MAX_QUADS = 1300, MAX_VERT = MAX_QUADS * 4, MAX_PTS = 40;
  var MAX_FAISCAS = 110, MAX_MARCAS = 28, MAX_EFEITOS = 8, MAX_FANTASMAS = 4;
  var PI = Math.PI, TAU = PI * 2;

  // Ruído em tabela: barato, sem Math.random por frame.
  var RUIDO = new Float32Array(1024);
  (function () {
    var s = 7919, i;
    for (i = 0; i < 1024; i++) {
      s = (s * 16807) % 2147483647;
      RUIDO[i] = (s % 100000) / 100000;
    }
  })();
  function R(i) { return RUIDO[i & 1023]; }
  function RS(i) { return RUIDO[i & 1023] * 2 - 1; }

  function num(v, p) { return (typeof v === 'number' && isFinite(v)) ? v : p; }
  function lim(k) { return k < 0 ? 0 : (k > 1 ? 1 : k); }
  function ease(k) { k = 1 - lim(k); return 1 - k * k * k; }
  // Trapézio: sobe de a até b, desce de c até d.
  function env(t, a, b, c, d) {
    if (t <= a || t >= d) return 0;
    if (t < b) return (t - a) / (b - a);
    if (t > c) return (d - t) / (d - c);
    return 1;
  }

  // Estilo = borda RGB, meio RGB, força do núcleo claro. A borda royal
  // opaca garante contraste em cenário claro, sem borda branca.
  function estilo(borda, meio, nucleo) {
    return [(borda >> 16) & 255, (borda >> 8) & 255, borda & 255,
      (meio >> 16) & 255, (meio >> 8) & 255, meio & 255, (nucleo * 255) | 0];
  }
  var K = ZEUS.cores;
  var AZUL = estilo(K.fx, K.claro, 1);
  var ROYAL = estilo(K.fx, K.onda, 0);
  var OURO = estilo(K.fx, K.dourado, 0);
  var FEIXE = estilo(K.fx, K.pesadoBeam, 1);
  var DASH = estilo(K.fx, K.dash, 0);
  var SOMBRA = estilo(0x020a24, 0x020a24, 0);
  var POEIRA = estilo(0x7c879c, 0x98a2b5, 0);

  // Runas próprias do Zeus (raio, lambda, upsilon, zeta, losango, pi).
  var RUNAS = [
    [[0, 0.5, -0.3, 0, 0.1, 0, -0.1, -0.5]],
    [[-0.35, -0.5, 0, 0.5, 0.35, -0.5]],
    [[-0.35, 0.5, 0, 0, 0.35, 0.5], [0, 0, 0, -0.5]],
    [[-0.3, 0.5, 0.3, 0.5, -0.3, -0.5, 0.3, -0.5]],
    [[0, 0.5, 0.35, 0, 0, -0.5, -0.35, 0, 0, 0.5]],
    [[-0.35, -0.5, -0.35, 0.5, 0.35, 0.5, 0.35, -0.5]]
  ];
  var DIGITOS = {
    '0': [[0, 0, 0.6, 0, 0.6, 1, 0, 1, 0, 0]],
    '1': [[0.15, 0.8, 0.35, 1, 0.35, 0]],
    '2': [[0, 1, 0.6, 1, 0.6, 0.5, 0, 0.5, 0, 0, 0.6, 0]],
    '3': [[0, 1, 0.6, 1, 0.6, 0.5, 0.1, 0.5], [0.6, 0.5, 0.6, 0, 0, 0]],
    '4': [[0, 1, 0, 0.45, 0.6, 0.45], [0.6, 1, 0.6, 0]],
    '5': [[0.6, 1, 0, 1, 0, 0.5, 0.6, 0.5, 0.6, 0, 0, 0]],
    '6': [[0.6, 1, 0, 1, 0, 0, 0.6, 0, 0.6, 0.5, 0, 0.5]],
    '7': [[0, 1, 0.6, 1, 0.2, 0]],
    '8': [[0, 0, 0.6, 0, 0.6, 1, 0, 1, 0, 0], [0, 0.5, 0.6, 0.5]],
    '9': [[0.6, 0.5, 0, 0.5, 0, 1, 0.6, 1, 0.6, 0, 0, 0]],
    '+': [[0.05, 0.5, 0.55, 0.5], [0.3, 0.25, 0.3, 0.75]]
  };

  // Pontos do corpo (ossos Mixamo). Sem ossos, usa a pose aproximada.
  var CABECA = 0, PESCOCO = 1, PEITO = 2, QUADRIL = 3, COT_D = 5, MAO_D = 6,
    MAO_E = 9, PE_D = 11, PE_E = 13, N_PONTOS = 14;
  var OSSOS = [/head$/i, /neck$/i, /spine2$/i, /hips$/i,
    /rightarm$/i, /rightforearm$/i, /righthand$/i,
    /leftarm$/i, /leftforearm$/i, /lefthand$/i,
    /rightleg$/i, /rightfoot$/i, /leftleg$/i, /leftfoot$/i];
  var POSE = [0.02, 1.72, 0, 1.58, 0, 1.35, 0, 1.0,
    0.08, 1.5, 0.2, 1.25, 0.4, 1.32,
    -0.08, 1.5, -0.16, 1.22, -0.08, 0.98,
    0.12, 0.53, 0.16, 0.08, -0.12, 0.53, -0.18, 0.08];
  // Segmentos do corpo. A cabeça fica de fora: raio nunca cobre o rosto.
  var SEG = [[1, 3, 0.16], [4, 5, 0.06], [5, 6, 0.05], [7, 8, 0.06], [8, 9, 0.05],
    [3, 10, 0.09], [10, 11, 0.06], [3, 12, 0.09], [12, 13, 0.06]];

  // Impacto proporcional ao peso: [tamanho, faíscas, pontas, anel no chão].
  var IMPACTOS = {
    bloqueio: [0.26, 5, 3, 0],
    leve: [0.34, 7, 4, 0], medio: [0.46, 11, 5, 0], pesado: [0.74, 18, 7, 0],
    baixo: [0.36, 8, 4, 1], aereo: [0.48, 11, 5, 0], chute: [0.52, 12, 5, 0],
    agarrao: [0.95, 24, 8, 0], kingsDischarge: [0.92, 24, 8, 0],
    kingsWrath: [0.55, 12, 5, 1],
    julgamentoCeleste: [1.0, 16, 7, 1], killerOfTitans: [1.0, 16, 7, 1]
  };
  var APELIDOS = { 'agarrão': 'agarrao', grab: 'agarrao' };

  var VERT = [
    'attribute vec4 aCor;', 'attribute vec4 aMeio;', 'attribute vec4 aForma;',
    'varying vec4 vCor;', 'varying vec4 vMeio;', 'varying vec4 vForma;',
    'void main() {',
    '  vCor = aCor; vMeio = aMeio; vForma = aForma;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'].join('\n');
  // Faixas de cor bem definidas (borda, meio, núcleo), sem blend aditivo:
  // não estoura no claro e não lava o azul.
  var FRAG = [
    'uniform vec3 uNucleo;',
    'varying vec4 vCor;', 'varying vec4 vMeio;', 'varying vec4 vForma;',
    'void main() {',
    '  float r = mix(abs(vForma.x), length(vForma.xy), vForma.z);',
    '  float duro = 1.0 - smoothstep(0.80, 1.0, r);',
    '  float brando = clamp(1.0 - r, 0.0, 1.0);',
    '  float a = mix(duro, brando * brando, vForma.w) * vCor.a;',
    '  vec3 c = mix(vCor.rgb, vMeio.rgb, 1.0 - smoothstep(0.40, 0.58, r));',
    '  c = mix(c, uNucleo, (1.0 - smoothstep(0.10, 0.28, r)) * vMeio.a);',
    '  gl_FragColor = vec4(c, a);',
    '}'].join('\n');

  // ============================================================
  // CAMADA VISUAL — 1 malha, 1 material, 1 draw call
  // ============================================================
  function montarCamada(op) {
    var THREE = op.THREE || global.THREE;
    if (!THREE || !op.scene) throw new Error('THREE e scene são obrigatórios');

    var V = ZEUS.visual;
    var chaoY = num(op.chaoY, 0);
    var arena = op.arena || { min: -6, max: 6 };
    var falhou = false, morta = false;

    // ---------- malha única ----------
    var pos = new Float32Array(MAX_VERT * 3);
    var cor = new Uint8Array(MAX_VERT * 4);
    var meio = new Uint8Array(MAX_VERT * 4);
    var forma = new Int8Array(MAX_VERT * 4);
    var indice = new Uint16Array(MAX_QUADS * 6);
    (function () {
      for (var i = 0; i < MAX_QUADS; i++) {
        var a = i * 4, b = i * 6;
        indice[b] = a; indice[b + 1] = a + 1; indice[b + 2] = a + 2;
        indice[b + 3] = a + 2; indice[b + 4] = a + 1; indice[b + 5] = a + 3;
      }
    })();
    function atributo(arr, tam, norm) {
      var at = new THREE.BufferAttribute(arr, tam, norm);
      if (at.setUsage && THREE.DynamicDrawUsage) at.setUsage(THREE.DynamicDrawUsage);
      return at;
    }
    var geo = new THREE.BufferGeometry();
    var atPos = atributo(pos, 3, false), atCor = atributo(cor, 4, true);
    var atMeio = atributo(meio, 4, true), atForma = atributo(forma, 4, true);
    geo.setAttribute('position', atPos);
    geo.setAttribute('aCor', atCor);
    geo.setAttribute('aMeio', atMeio);
    geo.setAttribute('aForma', atForma);
    geo.setIndex(new THREE.BufferAttribute(indice, 1));
    geo.setDrawRange(0, 0);

    var mat = new THREE.ShaderMaterial({
      uniforms: { uNucleo: { value: new THREE.Vector3(
        ((K.pesadoNucleo >> 16) & 255) / 255,
        ((K.pesadoNucleo >> 8) & 255) / 255,
        (K.pesadoNucleo & 255) / 255) } },
      vertexShader: VERT, fragmentShader: FRAG,
      transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide
    });
    mat.toneMapped = false;
    var malha = new THREE.Mesh(geo, mat);
    malha.name = 'ZeusCamadaVisual';
    malha.frustumCulled = false;
    malha.renderOrder = 20;
    malha.visible = false;
    op.scene.add(malha);

    // ---------- estado ----------
    var nv = 0, relogio = 0, tick = 0, contador = 0, sorte = 0;
    var est = { f: null, foe: null, acao: 'idle' };
    var Z = { x: 0, y: chaoY, z: 0, dir: 1 };
    var O = { x: 2, y: chaoY, z: 0, dir: -1 };
    var temO = false;
    var qual = num(op.qualidade, 2), mediaDt = 0.016, tempoLento = 0;
    var limitador = false, forca = 1;
    var ultimoX = 0, proxFaisca = 0;
    // eixos da câmera: direita, cima, em direção ao olho
    var dX = 1, dY = 0, dZ = 0, cX = 0, cY = 1, cZ = 0, oX = 0, oY = 0, oZ = 1;
    // rascunhos reaproveitados
    var PX = new Float32Array(MAX_PTS), PY = new Float32Array(MAX_PTS);
    var PZ = new Float32Array(MAX_PTS), PW = new Float32Array(MAX_PTS);
    var qx = 0, qy = 0, qz = 0;

    function rnd() { sorte = (sorte + 1) & 1023; return RUIDO[sorte]; }
    function rs() { return rnd() * 2 - 1; }
    function qtd(n) {
      return Math.max(1, Math.round(n * (qual >= 2 ? 1 : (qual === 1 ? 0.7 : 0.45))));
    }

    // ---------- primitivas ----------
    function vert(x, y, z, s, a, u, v, red, mac) {
      var p = nv * 3, q = nv * 4;
      pos[p] = x; pos[p + 1] = y; pos[p + 2] = z;
      cor[q] = s[0]; cor[q + 1] = s[1]; cor[q + 2] = s[2]; cor[q + 3] = a;
      meio[q] = s[3]; meio[q + 1] = s[4]; meio[q + 2] = s[5]; meio[q + 3] = s[6];
      forma[q] = u; forma[q + 1] = v; forma[q + 2] = red; forma[q + 3] = mac;
      nv++;
    }
    function byteAlfa(a) { return a >= 1 ? 255 : (a * 255) | 0; }

    // Fita contínua pelos pontos em PX/PY/PZ com meia-largura PW.
    function fita(n, s, alfa, chao, macio) {
      if (n < 2 || alfa <= 0.01 || nv + (n - 1) * 4 > MAX_VERT) return;
      var a = byteAlfa(alfa), m = macio ? 127 : 0;
      var i, i0, i1, tx, ty, tz, sx, sy, sz, l;
      var ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0;
      for (i = 0; i < n; i++) {
        i0 = i > 0 ? i - 1 : 0; i1 = i < n - 1 ? i + 1 : i;
        tx = PX[i1] - PX[i0]; ty = PY[i1] - PY[i0]; tz = PZ[i1] - PZ[i0];
        if (chao) { sx = -tz; sy = 0; sz = tx; }
        else { sx = ty * oZ - tz * oY; sy = tz * oX - tx * oZ; sz = tx * oY - ty * oX; }
        l = PW[i] / (Math.sqrt(sx * sx + sy * sy + sz * sz) || 1);
        sx *= l; sy *= l; sz *= l;
        if (i > 0) {
          vert(ax + bx, ay + by, az + bz, s, a, 127, 0, 0, m);
          vert(ax - bx, ay - by, az - bz, s, a, -127, 0, 0, m);
          vert(PX[i] + sx, PY[i] + sy, PZ[i] + sz, s, a, 127, 0, 0, m);
          vert(PX[i] - sx, PY[i] - sy, PZ[i] - sz, s, a, -127, 0, 0, m);
        }
        ax = PX[i]; ay = PY[i]; az = PZ[i]; bx = sx; by = sy; bz = sz;
      }
    }

    // Quadrilátero redondo: centro + dois eixos.
    function redondo(x, y, z, ax, ay, az, bx, by, bz, s, alfa, macio) {
      if (alfa <= 0.01 || nv + 4 > MAX_VERT) return;
      var a = byteAlfa(alfa), m = macio ? 127 : 0;
      vert(x + ax + bx, y + ay + by, z + az + bz, s, a, 127, 127, 127, m);
      vert(x - ax + bx, y - ay + by, z - az + bz, s, a, -127, 127, 127, m);
      vert(x + ax - bx, y + ay - by, z + az - bz, s, a, 127, -127, 127, m);
      vert(x - ax - bx, y - ay - by, z - az - bz, s, a, -127, -127, 127, m);
    }
    function disco(x, y, z, rx, ry, s, alfa, macio) {
      redondo(x, y, z, dX * rx, dY * rx, dZ * rx, cX * ry, cY * ry, cZ * ry, s, alfa, macio);
    }
    function discoChao(x, z, rx, rz, s, alfa, macio) {
      redondo(x, chaoY + 0.012, z, rx, 0, 0, 0, 0, rz, s, alfa, macio);
    }

    // Raio quebrado de A até B. A forma muda a ~22 Hz (vivo, sem chiado).
    function raio(ax, ay, az, bx, by, bz, w, amp, n, sem, s, alfa, chao) {
      var i, k, e, o1, o2;
      if (n > MAX_PTS) n = MAX_PTS;
      w *= forca;
      for (i = 0; i < n; i++) {
        k = i / (n - 1);
        e = Math.min(1, 5 * k * (1 - k)) * amp;
        o1 = RS(sem + i * 7) * e; o2 = RS(sem + i * 13 + 5) * e;
        PX[i] = ax + (bx - ax) * k; PY[i] = ay + (by - ay) * k; PZ[i] = az + (bz - az) * k;
        if (chao) {
          PX[i] += o1 * 0.5; PZ[i] += o2; PY[i] += Math.abs(o1) * 0.12;
        } else {
          PX[i] += dX * o1 + cX * o2; PY[i] += dY * o1 + cY * o2; PZ[i] += dZ * o1 + cZ * o2;
        }
        PW[i] = w * (1 - 0.6 * k) * (0.75 + 0.5 * R(sem + i * 3));
      }
      PW[0] = w * 0.55; PW[n - 1] = 0.002;
      fita(n, s, alfa, chao, false);
    }
    // Raio com um galho saindo do meio.
    function raioGalho(ax, ay, az, bx, by, bz, w, amp, n, sem, s, s2, alfa) {
      raio(ax, ay, az, bx, by, bz, w, amp, n, sem, s, alfa, false);
      if (qual < 1) return;
      var m = (n * (0.3 + 0.4 * R(sem + 91))) | 0;
      var gx = PX[m], gy = PY[m], gz = PZ[m], c = amp * 2.4;
      var g1 = RS(sem + 17) * c, g2 = RS(sem + 43) * c;
      raio(gx, gy, gz, gx + dX * g1 + cX * g2, gy + dY * g1 + cY * g2,
        gz + dZ * g1 + cZ * g2, w * 0.6, amp * 0.5, 4, sem + 200, s2, alfa, false);
    }

    function anel(x, y, z, r, w, s, alfa, n) {
      for (var i = 0; i <= n; i++) {
        var a = i / n * TAU, c = Math.cos(a) * r, q = Math.sin(a) * r;
        PX[i] = x + dX * c + cX * q; PY[i] = y + dY * c + cY * q; PZ[i] = z + dZ * c + cZ * q;
        PW[i] = w * (0.7 + 0.6 * R(tick * 11 + (i % n) * 5));
      }
      fita(n + 1, s, alfa, false, false);
    }
    function anelChao(x, z, rx, rz, w, s, alfa, n, trem) {
      for (var i = 0; i <= n; i++) {
        var a = i / n * TAU, j = 1 + RS(tick * 13 + (i % n) * 9) * trem;
        PX[i] = x + Math.cos(a) * rx * j; PZ[i] = z + Math.sin(a) * rz * j;
        PY[i] = chaoY + 0.02; PW[i] = w;
      }
      fita(n + 1, s, alfa, true, false);
    }

    // Hélice ao redor do corpo. Some quando passaria na frente do rosto.
    function helice(x, y, z, r, h, fase, voltas, w, s, alfa) {
      var n = qual > 0 ? 18 : 12, i, k, a, c, q;
      for (i = 0; i < n; i++) {
        k = i / (n - 1); a = fase + k * voltas * TAU;
        c = Math.cos(a) * r; q = Math.sin(a) * r;
        PX[i] = x + dX * c + oX * q; PZ[i] = z + dZ * c + oZ * q;
        PY[i] = y + k * h + RS(tick * 5 + i * 3) * 0.03;
        PW[i] = w * forca * Math.sin(k * PI) + 0.002;
        if (q > 0 && k > 0.70 && Math.abs(c) < r * 0.6) PW[i] = 0;
      }
      fita(n, s, alfa, false, false);
    }

    // Feixe com volume: corpo tremulando + filetes elétricos nas bordas.
    function feixe(ax, ay, az, bx, by, bz, r, alfa, sem) {
      var n = 13, i, k;
      if (r <= 0.005) return;
      for (i = 0; i < n; i++) {
        k = i / (n - 1);
        PX[i] = ax + (bx - ax) * k; PY[i] = ay + (by - ay) * k; PZ[i] = az + (bz - az) * k;
        PW[i] = r * (0.78 + 0.32 * R(sem + tick * 19 + i * 7));
      }
      PW[0] = r * 0.4; PW[n - 1] = r * 0.7;
      fita(n, FEIXE, alfa, false, false);
      var q = qtd(3);
      for (i = 0; i < q; i++) {
        raio(ax, ay, az, bx, by, bz, 0.035 + r * 0.05, r * 1.15, 12,
          sem + tick * 23 + i * 131, i === 1 ? OURO : AZUL, alfa, false);
      }
    }

    // Crescente de energia com barriga pra frente.
    function crescente(x, y, z, dir, h, w, curva, s, alfa) {
      for (var i = 0; i < 11; i++) {
        var k = i / 5 - 1;
        PX[i] = x - dir * curva * k * k + RS(tick * 7 + i * 11) * 0.03;
        PY[i] = Math.max(chaoY + 0.03, y + k * h); PZ[i] = z;
        PW[i] = w * (1 - k * k) + 0.004;
      }
      fita(11, s, alfa, false, false);
    }

    function glifo(g, x, y, z, ax, ay, az, bx, by, bz, tam, w, s, alfa, chao) {
      for (var t = 0; t < g.length; t++) {
        var p = g[t], n = p.length / 2;
        for (var i = 0; i < n; i++) {
          var u = p[i * 2] * tam, v = p[i * 2 + 1] * tam;
          PX[i] = x + ax * u + bx * v; PY[i] = y + ay * u + by * v; PZ[i] = z + az * u + bz * v;
          PW[i] = w;
        }
        fita(n, s, alfa, chao, false);
      }
    }

    // ---------- corpo: ossos e posições ----------
    function acharOssos(modelo) {
      if (!modelo || !modelo.traverse) return null;
      var r = new Array(N_PONTOS), achou = 0;
      modelo.traverse(function (o) {
        if (!o.name) return;
        var nome = o.name.replace(/_\d+$/, '').replace(/[^a-z0-9]/gi, '');
        for (var i = 0; i < N_PONTOS; i++) {
          if (!r[i] && OSSOS[i].test(nome)) { r[i] = o; achou++; break; }
        }
      });
      return achou > 0 ? r : null;
    }
    var ossosZ = acharOssos(op.modelo), ossosO = acharOssos(op.modeloOponente);

    // Resultado em qx, qy, qz.
    function pontoDe(ossos, L, i) {
      var o = ossos && ossos[i];
      if (o) {
        var m = o.matrixWorld.elements;
        if (isFinite(m[12]) && isFinite(m[13]) && isFinite(m[14])) {
          qx = m[12]; qy = m[13]; qz = m[14]; return;
        }
      }
      qx = L.x + L.dir * POSE[i * 2]; qy = L.y + POSE[i * 2 + 1]; qz = L.z;
    }
    function ponto(i) { pontoDe(ossosZ, Z, i); }
    // Mão / pé que está golpeando agora, seja qual for o clipe.
    function maoAtiva() {
      ponto(MAO_E); var e = qx * Z.dir;
      ponto(MAO_D);
      if (qx * Z.dir >= e) return MAO_D;
      ponto(MAO_E); return MAO_E;
    }
    function peAtivo(alto) {
      ponto(PE_E); var e = alto ? qy : qx * Z.dir;
      ponto(PE_D);
      if ((alto ? qy : qx * Z.dir) >= e) return PE_D;
      ponto(PE_E); return PE_E;
    }

    function lerLutador(l, o, alvoX) {
      if (!l) return false;
      var d = op.ler ? op.ler(l) : l, p = d.position || d;
      o.x = num(d.x, num(p.x, o.x));
      o.y = num(d.y, num(p.y, chaoY));
      o.z = num(d.z, num(p.z, 0));
      var s = num(d.dir, num(d.facing, num(d.face, 0)));
      if (s !== 0) o.dir = s > 0 ? 1 : -1;
      else if (isFinite(alvoX) && Math.abs(alvoX - o.x) > 0.05) o.dir = alvoX > o.x ? 1 : -1;
      return true;
    }
    function posicionar() {
      temO = lerLutador(est.foe, O, Z.x);
      lerLutador(est.f, Z, temO ? O.x : NaN);
      var c = op.camera;
      if (c && c.matrixWorld) {
        var m = c.matrixWorld.elements;
        dX = m[0]; dY = m[1]; dZ = m[2];
        cX = m[4]; cY = m[5]; cZ = m[6];
        oX = m[8]; oY = m[9]; oZ = m[10];
      }
    }

    // Raios correndo pelo corpo, colados nos membros e um pouco à frente.
    function raiosCorpo(ossos, L, q, w, sem, alfa) {
      for (var i = 0; i < q; i++) {
        var sg = SEG[(R(sem + i * 37) * SEG.length) | 0];
        pontoDe(ossos, L, sg[0]);
        var ax = qx + oX * 0.12, ay = qy, az = qz + oZ * 0.12;
        pontoDe(ossos, L, sg[1]);
        raio(ax, ay, az, qx + oX * 0.12, qy, qz + oZ * 0.12, w, 0.09 + sg[2] * 0.5, 7,
          sem + i * 71, (i % 3) === 1 ? OURO : AZUL, alfa, false);
      }
    }

    // ---------- faíscas ----------
    var FA = new Float32Array(MAX_FAISCAS * 9), FE = new Array(MAX_FAISCAS), cursorF = 0;
    function faisca(x, y, z, vx, vy, vz, vida, w, s) {
      var i = cursorF * 9;
      FA[i] = x; FA[i + 1] = y; FA[i + 2] = z;
      FA[i + 3] = vx; FA[i + 4] = vy; FA[i + 5] = vz;
      FA[i + 6] = vida; FA[i + 7] = vida; FA[i + 8] = w;
      FE[cursorF] = s;
      cursorF = (cursorF + 1) % MAX_FAISCAS;
    }
    function espirrar(x, y, z, n, vel, dir) {
      if (V.faiscas <= 0) return;
      n = qtd(n * V.faiscas);
      for (var i = 0; i < n; i++) {
        var a = rnd() * TAU, v = vel * (0.45 + 0.75 * rnd());
        faisca(x, y, z, Math.cos(a) * v + dir * vel * 0.45, Math.sin(a) * v * 0.9 + vel * 0.25,
          rs() * vel * 0.25, 0.13 + rnd() * 0.18, 0.016 + rnd() * 0.016, (i % 5) < 2 ? OURO : AZUL);
      }
    }
    function desenharFaiscas(dt) {
      for (var n = 0; n < MAX_FAISCAS; n++) {
        var i = n * 9;
        if (FA[i + 6] <= 0) continue;
        FA[i + 6] -= dt;
        if (FA[i + 6] <= 0) continue;
        FA[i + 4] -= 7.5 * dt;
        FA[i] += FA[i + 3] * dt; FA[i + 1] += FA[i + 4] * dt; FA[i + 2] += FA[i + 5] * dt;
        if (FA[i + 1] < chaoY + 0.02) {
          FA[i + 1] = chaoY + 0.02; FA[i + 4] *= -0.35; FA[i + 3] *= 0.6;
        }
        var vx = FA[i + 3], vy = FA[i + 4], vz = FA[i + 5];
        var v = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
        var c = Math.min(0.17, Math.max(0.02, v * 0.028)) / v;
        var k = FA[i + 6] / FA[i + 7], w = FA[i + 8] * (0.35 + 0.65 * k);
        var sx = vy * oZ - vz * oY, sy = vz * oX - vx * oZ, sz = vx * oY - vy * oX;
        var l = w / (Math.sqrt(sx * sx + sy * sy + sz * sz) || 1);
        redondo(FA[i], FA[i + 1], FA[i + 2], vx * c, vy * c, vz * c,
          sx * l, sy * l, sz * l, FE[n], 1, false);
      }
    }

    // ---------- marcas curtas (flash, anel, estrela, poeira, número) ----------
    var FLASH = 0, ANEL = 1, ANEL_CHAO = 2, ESTRELA = 3, PO = 4, NUMERO = 5;
    var marcas = [], cursorM = 0, im;
    for (im = 0; im < MAX_MARCAS; im++) {
      marcas.push({ v: false, tipo: 0, t: 0, dur: 1, x: 0, y: 0, z: 0, tam: 1, n: 0, s: AZUL, sem: 0 });
    }
    function marca(tipo, x, y, z, tam, dur, s, n) {
      var m = marcas[cursorM];
      cursorM = (cursorM + 1) % MAX_MARCAS;
      m.v = true; m.tipo = tipo; m.t = 0; m.dur = dur; m.x = x; m.y = y; m.z = z;
      m.tam = tam; m.s = s; m.n = n || 0; m.sem = (rnd() * 1000) | 0;
    }
    function desenharMarcas(dt) {
      for (var j = 0; j < MAX_MARCAS; j++) {
        var m = marcas[j];
        if (!m.v) continue;
        m.t += dt;
        if (m.t >= m.dur) { m.v = false; continue; }
        var k = m.t / m.dur, r = 1 - k, i, a, c, q, g;
        if (m.tipo === FLASH) {
          disco(m.x, m.y, m.z, m.tam * (0.8 + 0.4 * k), m.tam * (0.8 + 0.4 * k), ROYAL, 0.8 * r, true);
          disco(m.x, m.y, m.z, m.tam * 0.36 * r, m.tam * 0.36 * r, m.s, 1, false);
        } else if (m.tipo === ANEL) {
          anel(m.x, m.y, m.z, m.tam * ease(k), m.tam * 0.09 * r, m.s, 1, 18);
        } else if (m.tipo === ANEL_CHAO) {
          anelChao(m.x, m.z, m.tam * ease(k), m.tam * ease(k), 0.02 + 0.07 * r, m.s, r, 22, 0.02);
        } else if (m.tipo === ESTRELA) {
          for (i = 0; i < m.n; i++) {
            a = (i + 0.5 * RS(m.sem + i * 9)) / m.n * TAU;
            c = Math.cos(a); q = Math.sin(a);
            g = m.tam * (0.45 + 0.55 * R(m.sem + i * 5)) * (0.5 + 0.6 * ease(k));
            a = m.tam * (0.10 + 0.45 * k);
            raio(m.x + (dX * c + cX * q) * a, m.y + (dY * c + cY * q) * a, m.z + (dZ * c + cZ * q) * a,
              m.x + (dX * c + cX * q) * g, m.y + (dY * c + cY * q) * g, m.z + (dZ * c + cZ * q) * g,
              (0.03 + m.tam * 0.05) * r, m.tam * 0.09, 5, m.sem + i * 61 + tick * 3,
              (i % 3) === 2 ? OURO : AZUL, 1, false);
          }
        } else if (m.tipo === PO) {
          for (i = 0; i < 6; i++) {
            c = (i - 2.5) / 2.5 * m.tam * (0.35 + 0.65 * ease(k));
            g = m.tam * (0.10 + 0.10 * R(m.sem + i)) * (0.6 + 0.6 * k);
            disco(m.x + c, chaoY + g * 0.6 + k * 0.12, m.z + RS(m.sem + i * 3) * 0.2,
              g, g * 0.7, POEIRA, 0.5 * r, true);
          }
        } else if (m.tipo === NUMERO) {
          var txt = '+' + m.n, esc = m.tam * (k < 0.12 ? 0.6 + 0.4 * k / 0.12 : 1);
          var y = m.y + 0.6 * ease(k), x0 = -txt.length * 0.8 * esc * 0.5;
          for (i = 0; i < txt.length; i++) {
            c = x0 + i * 0.8 * esc;
            glifo(DIGITOS[txt.charAt(i)] || DIGITOS['0'], m.x + dX * c, y + dY * c, m.z + dZ * c,
              dX, dY, dZ, cX, cY, cZ, esc, esc * 0.15, OURO, k > 0.75 ? (1 - k) * 4 : 1, false);
          }
        }
      }
    }

    function explosao(x, y, z, tam, nf, dir) {
      marca(FLASH, x, y, z, tam * 1.05, 0.13, FEIXE);
      marca(ESTRELA, x, y, z, tam * 1.2, 0.30, AZUL, qtd(10));
      marca(ANEL, x, y, z, tam * 1.15, 0.28, OURO);
      marca(ANEL_CHAO, x, chaoY, z, tam * 1.6, 0.42, AZUL);
      marca(PO, x, chaoY, z, tam * 1.1, 0.5, POEIRA);
      espirrar(x, y, z, nf, 5.2, dir);
    }

    // ---------- imagens residuais (silhueta elétrica do próprio corpo) ----------
    var fantasmas = [], cursorG = 0;
    for (im = 0; im < MAX_FANTASMAS; im++) {
      fantasmas.push({ v: false, t: 0, s: DASH, p: new Float32Array(N_PONTOS * 3) });
    }
    function fantasma(s) {
      var g = fantasmas[cursorG];
      cursorG = (cursorG + 1) % MAX_FANTASMAS;
      g.v = true; g.t = 0; g.s = s;
      for (var i = 0; i < N_PONTOS; i++) {
        ponto(i);
        g.p[i * 3] = qx - oX * 0.22; g.p[i * 3 + 1] = qy; g.p[i * 3 + 2] = qz - oZ * 0.22;
      }
    }
    // Afina em vez de ficar transparente: some limpo, sem lavar a cor.
    function desenharFantasmas(dt) {
      for (var j = 0; j < MAX_FANTASMAS; j++) {
        var g = fantasmas[j];
        if (!g.v) continue;
        g.t += dt;
        var k = 1 - g.t / 0.12; // Pedro 23/12: residuo do dash some mais rapido
        if (k <= 0) { g.v = false; continue; }
        for (var i = 0; i < SEG.length; i++) {
          var a = SEG[i][0] * 3, b = SEG[i][1] * 3;
          PX[0] = g.p[a]; PY[0] = g.p[a + 1]; PZ[0] = g.p[a + 2]; PW[0] = SEG[i][2] * k;
          PX[1] = g.p[b]; PY[1] = g.p[b + 1]; PZ[1] = g.p[b + 2]; PW[1] = SEG[i][2] * 0.75 * k;
          fita(2, g.s, 0.85, false, false);
        }
        disco(g.p[0], g.p[1] + 0.06, g.p[2], 0.11 * k, 0.13 * k, g.s, 0.85, false);
      }
    }

    // ---------- efeitos (instâncias reaproveitadas) ----------
    var efeitos = [];
    for (im = 0; im < MAX_EFEITOS; im++) {
      efeitos.push({ v: false, id: '', t: 0, dur: 0, vida: 0, dir: 1, x0: 0, z0: 0,
        ax: 0, ay: 0, bits: 0, flag: 0, solto: false, fimX: NaN, sem: 0, ctx: null,
        h: new Float32Array(30), hn: 0 });
    }
    function parar(e) { e.v = false; e.ctx = null; e.solto = false; e.hn = 0; }
    function marco(e, bit, quando) {
      if ((e.bits & bit) || e.t < quando) return false;
      e.bits |= bit; return true;
    }

    // Rastro preso ao membro que golpeia, com miolo dourado.
    function rastro(e, dt, x, y, z, w, alfa) {
      var h = e.h, i, n = e.hn, dx, dy;
      if (dt > 0) {
        dx = n ? x - h[0] : 1; dy = n ? y - h[1] : 1;
        if (dx * dx + dy * dy > 0.0002) {
          for (i = Math.min(n, 5) * 3 + 2; i >= 3; i--) h[i] = h[i - 3]; // Pedro 23/12: rastro some mais rapido
          h[0] = x; h[1] = y; h[2] = z;
          e.hn = n = Math.min(6, n + 1);
        } else if (n > 1) { e.hn = n = Math.max(0, n - 2); }
      }
      if (n < 2) return;
      for (i = 0; i < n; i++) {
        PX[i] = h[i * 3]; PY[i] = h[i * 3 + 1]; PZ[i] = h[i * 3 + 2];
        PW[i] = w * forca * (1 - i / n);
      }
      fita(n, FEIXE, alfa, false, false);
      for (i = 0; i < n; i++) PW[i] *= 0.4;
      fita(n, OURO, alfa, false, false);
    }
    // Raios grudados do cotovelo até a mão (ou joelho até o pé).
    function raiosMembro(e, i, q, w) {
      ponto(i - 1); var ax = qx, ay = qy, az = qz;
      ponto(i);
      var bx = qx, by = qy, bz = qz;
      for (var j = 0; j < q; j++) {
        raio(ax + oX * 0.08, ay, az + oZ * 0.08, bx + Z.dir * 0.06, by, bz + oZ * 0.08,
          w, 0.10, 6, e.sem + tick * 29 + j * 83, j === 1 ? OURO : AZUL, 1, false);
      }
      qx = bx; qy = by; qz = bz;
    }
    // Raios convergindo para um ponto: leitura de carga.
    function carga(x, y, z, r, q, w, sem) {
      for (var i = 0; i < q; i++) {
        var a = R(sem + tick * 31 + i * 47) * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r;
        raio(x + dX * c + cX * s, y + dY * c + cY * s, z + dZ * c + cZ * s, x, y, z,
          w, r * 0.28, 5, sem + tick * 17 + i * 59, (i % 3) === 1 ? OURO : AZUL, 1, false);
      }
    }
    function teleporte(x, z) {
      marca(FLASH, x, chaoY + 1.05, z - oZ * 0.3, 0.75, 0.12, FEIXE);
      marca(ESTRELA, x, chaoY + 1.0, z - oZ * 0.2, 0.8, 0.18, AZUL, qtd(6));
      marca(ANEL_CHAO, x, chaoY, z, 0.7, 0.25, OURO);
      espirrar(x, chaoY + 1.0, z, 10, 3.2, 0);
    }

    var FX = {
      // ----- ENTRADA: rei descendo dentro da própria tempestade -----
      entrada: function (e, t) {
        var fim = ZEUS.entrada.faiscasEspiralAte, a = env(t, 0, 0.25, fim - 0.35, fim), i, k, g, c, q;
        ponto(PE_D); var py = qy;
        ponto(PE_E); py = Math.min(py, qy);
        var alt = py - 0.09 - chaoY;
        ponto(QUADRIL);
        var cx = qx, base = qy - 0.98, cz = qz, sem = e.sem + tick * 29;
        if (alt > 0.25) e.flag = 1;
        if (a > 0) {
          helice(cx, base, cz, 0.62, 1.95, t * 5.2, 1.3, 0.050, AZUL, a);
          helice(cx, base, cz, 0.52, 1.80, -t * 4.1 + 2, 1.1, 0.036, OURO, a);
          raiosCorpo(ossosZ, Z, qtd(2), 0.024, sem, a);
          if (alt > 0.05) {
            // raios do céu atrás do corpo: enquadram sem tapar o rosto
            for (i = 0; i < qtd(3); i++) {
              raioGalho(cx + (i - 1) * 0.55, base + 4.4, cz - oZ * 0.45,
                cx + (i - 1) * 0.30, base + 0.5, cz - oZ * 0.35,
                0.05, 0.24, 11, sem + i * 137, i === 1 ? OURO : AZUL, AZUL, a);
            }
          }
          for (i = 0; i < qtd(12); i++) {
            k = (i / 12 + t * 0.30) % 1; g = i * 2.4 + t * 6;
            c = Math.cos(g) * 0.74; q = Math.sin(g) * 0.74;
            if (q > 0 && k > 0.70 && Math.abs(c) < 0.4) continue;
            disco(cx + dX * c + oX * q, base + k * 2.05, cz + dZ * c + oZ * q,
              0.030, 0.030, (i & 1) ? OURO : AZUL, a, false);
          }
        }
        if (!(e.bits & 1) && ((e.flag && alt < 0.05) || t >= num(e.ctx.pousoEm, fim))) {
          e.bits |= 1;
          marca(FLASH, cx, chaoY + 0.35, cz - oZ * 0.35, 1.05, 0.16, FEIXE);
          marca(ANEL_CHAO, cx, chaoY, cz, 1.7, 0.45, AZUL);
          marca(ANEL_CHAO, cx, chaoY, cz, 1.1, 0.38, OURO);
          marca(PO, cx, chaoY, cz, 0.8, 0.45, POEIRA);
          espirrar(cx, chaoY + 0.15, cz, 20, 3.8, 0);
        }
        if (marco(e, 2, ZEUS.entrada.guardaEm)) {
          marca(ANEL_CHAO, Z.x, chaoY, Z.z, 0.65, 0.24, OURO);
          espirrar(Z.x, chaoY + 0.1, Z.z, 5, 1.8, 0);
        }
      },

      // ----- DASH -----
      dash: function (e, t) {
        if (marco(e, 1, 0)) { fantasma(DASH); e.ax = Z.x; }
        if (t <= e.dur + 0.03 && Math.abs(Z.x - e.ax) > 0.42 && e.flag < 2) {
          e.ax = Z.x; e.flag++;
          fantasma(e.flag === 1 ? OURO : DASH);
        }
        var k = 1 - t / 0.18;
        if (k > 0 && Math.abs(Z.x - e.x0) > 0.1) {
          for (var i = 0; i < 3; i++) {
            raio(e.x0, chaoY + 0.42 + i * 0.42, e.z0 - oZ * 0.2, Z.x, chaoY + 0.42 + i * 0.42,
              Z.z - oZ * 0.2, 0.034 * k, 0.09, 8, e.sem + tick * 29 + i * 77, i === 1 ? OURO : AZUL, 1, false);
          }
        }
      },

      // ----- BÁSICOS -----
      leve: function (e, t, dt) {
        var u = t / e.dur;
        if (u < 0.10 || u > 1) return;
        var m = maoAtiva();
        rastro(e, dt, qx, qy, qz, 0.075, 1);
        if (u < 0.85) raiosMembro(e, m, qtd(2), 0.026);
      },
      medio: function (e, t, dt) {
        var u = t / e.dur, m, i;
        if (u > 1) return;
        m = maoAtiva();
        if (u < 0.45) { carga(qx, qy, qz, 0.26 * (1 - u), qtd(3), 0.022, e.sem); return; }
        rastro(e, dt, qx, qy, qz, 0.085, 1);
        raiosMembro(e, m, qtd(2), 0.028);
        if (marco(e, 1, e.dur * 0.45)) marca(FLASH, qx + Z.dir * 0.08, qy, qz, 0.24, 0.09, FEIXE);
        if (u < 0.80) {
          for (i = 0; i < 3; i++) {
            raio(qx, qy, qz, qx + Z.dir * 0.40, qy + (i - 1) * 0.24, qz, 0.034, 0.09, 5,
              e.sem + tick * 23 + i * 67, i === 1 ? OURO : AZUL, 1, false);
          }
        }
      },
      pesado: function (e, t) {
        var d = ZEUS.basicos.pesado, t0 = e.dur * d.spawnU, k;
        maoAtiva();
        var x = qx + Z.dir * 0.08, y = qy, z = qz;
        if (t < t0) {
          k = t / t0;
          carga(x, y, z, 0.42 * (1 - 0.5 * k), qtd(4), 0.024 + 0.012 * k, e.sem);
          disco(x, y, z, 0.03 + 0.08 * k, 0.03 + 0.08 * k, FEIXE, 1, false);
          return;
        }
        if (marco(e, 1, t0)) { marca(FLASH, x, y, z, 0.42, 0.10, FEIXE); espirrar(x, y, z, 7, 3, Z.dir); }
        var len = num(e.ctx.alcance, Math.min(d.beamLen, TETO_FEIXE));
        var bx = x + Z.dir * len * ease((t - t0) / 0.07);
        if (isFinite(e.fimX) && (e.fimX - bx) * Z.dir < 0) bx = e.fimX;
        k = lim((e.dur + 0.10 - t) / 0.13);
        feixe(x, y, z, bx, y, z, d.beamR * 0.52 * k, 1, e.sem);
        disco(x, y, z, 0.17 * k, 0.17 * k, FEIXE, 1, false);
        for (var i = 0; i < 3; i++) {
          raio(bx, y, z, bx + Z.dir * 0.22 * RS(tick * 3 + i), y + RS(tick * 5 + i * 9) * 0.55, z,
            0.036 * k, 0.10, 5, e.sem + tick * 19 + i * 41, i === 1 ? OURO : AZUL, 1, false);
        }
      },
      baixo: function (e, t, dt) {
        var u = t / e.dur, i;
        if (u < 0.12 || u > 1) return;
        peAtivo(false);
        var x = qx, z = qz;
        rastro(e, dt, qx, qy, qz, 0.080, 1);
        if (u < 0.85) {
          for (i = 0; i < qtd(4); i++) {
            raio(x - Z.dir * 0.35, chaoY + 0.04, z, x + Z.dir * (0.30 + 0.12 * i), chaoY + 0.03,
              z + (i - 1.5) * 0.24, 0.036, 0.16, 7, e.sem + tick * 23 + i * 61,
              (i & 1) ? OURO : AZUL, 1, true);
          }
          raio(x, chaoY + 0.05, z, x + Z.dir * 0.25, chaoY + 0.30, z, 0.024, 0.08, 5,
            e.sem + tick * 31, AZUL, 1, false);
        }
      },
      aereo: function (e, t, dt) {
        var u = t / e.dur;
        if (u < 0.08 || u > 1) return;
        var m = maoAtiva();
        rastro(e, dt, qx, qy, qz, 0.115, 1);
        if (u < 0.90) {
          raiosMembro(e, m, qtd(3), 0.030);
          raioGalho(qx - Z.dir * 0.55, qy + 1.0, qz - oZ * 0.25, qx, qy, qz, 0.040, 0.15, 8,
            e.sem + tick * 23, AZUL, OURO, 1);
        }
      },
      chute: function (e, t, dt) {
        var u = t / e.dur;
        if (u < 0.10 || u > 1) return;
        var p = peAtivo(true);
        rastro(e, dt, qx, qy, qz, 0.125, 1);
        if (u < 0.88) raiosMembro(e, p, qtd(3), 0.030);
      },

      // ----- AGARRÃO (não escreve orientação em ninguém) -----
      agarrao: function (e, t) {
        var ok = e.ctx.acertou !== false && temO, k;
        if (marco(e, 1, 0)) { fantasma(DASH); teleporte(e.x0, e.z0); }
        if (marco(e, 2, 0.12)) teleporte(Z.x, Z.z);
        if (ok && t > 0.30 && t < 1.70) {
          k = lim((t - 0.30) / 1.4);
          raiosCorpo(ossosO, O, qtd(2 + 2 * k), 0.022 + 0.010 * k, e.sem + tick * 29, 1);
          maoAtiva();
          carga(qx, qy, qz, 0.18 + 0.10 * k, 2, 0.020, e.sem + 300);
        }
        if (ok && marco(e, 4, 1.70)) {
          pontoDe(ossosO, O, PEITO);
          explosao(qx, qy, qz, 1.0, 26, Z.dir);
        }
        // guarda onde ele estava antes da volta
        if (t < 1.93) e.ax = Z.x;
        if (marco(e, 8, 1.95)) { teleporte(e.ax, Z.z); teleporte(e.x0, e.z0); }
      },

      // ----- KING'S DISCHARGE -----
      kingsDischarge: function (e, t) {
        var t0 = e.dur * ZEUS.especiais.kingsDischarge.spawnU, k, i;
        if (t < t0) {
          k = t / t0;
          ponto(MAO_D);
          carga(qx, qy, qz, 0.50 * (1 - 0.4 * k), qtd(5), 0.026 + 0.014 * k, e.sem);
          disco(qx, qy, qz, 0.04 + 0.11 * k, 0.04 + 0.11 * k, FEIXE, 1, false);
          return;
        }
        if (marco(e, 1, t0)) {
          e.solto = true; e.dir = Z.dir;
          e.ax = Z.x + e.dir * ONDA.frente; e.ay = Z.y + ONDA.altura;
          marca(FLASH, e.ax, e.ay, Z.z, 0.6, 0.11, FEIXE);
          espirrar(e.ax, e.ay, Z.z, 10, 3.4, e.dir);
        }
        var o = e.ctx.onda, v = t - t0;
        if (v >= ONDA.vida || (o && o.vivo === false)) { parar(e); return; }
        var x = o ? num(o.x, e.ax) : e.ax + e.dir * ONDA.vx * v;
        var y = o ? num(o.y, e.ay) : e.ay, z = e.z0, d = e.dir;
        k = Math.min(ease(v / 0.10), lim((ONDA.vida - v) / 0.12));
        // três camadas em profundidade diferente dão volume
        crescente(x - d * 0.24, y, z - oZ * 0.22, d, 0.80 * k, 0.17 * k, 0.55, ROYAL, 1);
        crescente(x - d * 0.12, y, z, d, 0.70 * k, 0.10 * k, 0.48, OURO, 1);
        crescente(x, y, z + oZ * 0.10, d, 0.62 * k, 0.21 * k, 0.42, FEIXE, 1);
        for (i = 0; i < qtd(5); i++) {
          raio(x - d * 0.05, y + (i - 2) * 0.24 * k, z, x - d * (0.75 + 0.3 * R(tick + i * 7)),
            y + (i - 2) * 0.34 * k, z, 0.036 * k, 0.13, 7, e.sem + tick * 23 + i * 71,
            (i & 1) ? OURO : AZUL, 1, false);
        }
        raio(x, y - 0.55 * k, z, x - d * 0.30, chaoY + 0.03, z, 0.028, 0.12, 6, e.sem + tick * 41, AZUL, 1, false);
      },

      // ----- KING'S WRATH: tudo abaixo de 0,6 (pular alto escapa) -----
      kingsWrath: function (e, t) {
        var t0 = e.dur * ZEUS.especiais.kingsWrath.spawnU, k, i, a, r, l;
        if (t < t0) {
          k = t / t0;
          discoChao(Z.x, Z.z, 0.9 * k, 0.7 * k, ROYAL, 0.75, true);
          anelChao(Z.x, Z.z, 0.95 - 0.35 * k, 0.75 - 0.28 * k, 0.026 + 0.02 * k, OURO, 1, 20, 0.05);
          for (i = 0; i < qtd(6); i++) {
            a = i / 6 * TAU + R(tick + i * 13) * 0.8; r = 0.45 + 0.55 * k;
            raio(Z.x + Math.cos(a) * 0.14, chaoY + 0.03, Z.z + Math.sin(a) * 0.14,
              Z.x + Math.cos(a) * r, chaoY + 0.03, Z.z + Math.sin(a) * r * 0.8,
              0.034, 0.13, 7, e.sem + tick * 23 + i * 57, (i % 3) === 1 ? OURO : AZUL, 1, true);
          }
          raiosCorpo(ossosZ, Z, 1, 0.020, e.sem + tick * 29, k);
          return;
        }
        if (marco(e, 1, t0)) {
          e.ax = Z.x; e.solto = true;
          marca(FLASH, Z.x, chaoY + 0.2, Z.z - oZ * 0.3, 0.85, 0.13, FEIXE);
          marca(PO, Z.x, chaoY, Z.z, 0.9, 0.45, POEIRA);
          espirrar(Z.x, chaoY + 0.1, Z.z, 16, 4, 0);
        }
        var v = (t - t0) / WRATH_VISUAL;
        if (v >= 1) { parar(e); return; }
        var x = e.ax, z = e.z0, alfa = lim((1 - v) / 0.25);
        l = Math.max(Math.abs(num(arena.max, 6) - x), Math.abs(x - num(arena.min, -6))) + 0.7;
        r = l * ease(v / 0.60);
        discoChao(x, z, r, Math.min(r, 2.0), ROYAL, 0.70 * alfa, true);
        for (i = 0; i < 3; i++) {
          a = l * ease((v - i * 0.10) / 0.60);
          if (a > 0.1) {
            anelChao(x, z, a, Math.min(a, 1.9 - i * 0.3), 0.075 - i * 0.015,
              i === 1 ? OURO : AZUL, alfa, 30, 0.02);
          }
        }
        for (var lado = -1; lado <= 1; lado += 2) {
          for (i = 0; i < qtd(5); i++) {
            raio(x + lado * 0.2, chaoY + 0.04, z + (i - 2) * 0.22, x + lado * r, chaoY + 0.03,
              z + (i - 2) * 0.42, 0.042, 0.30, 16, e.sem + tick * 23 + i * 61 + lado * 7,
              (i % 3) === 1 ? OURO : AZUL, alfa, true);
          }
          // crista baixa na frente da onda
          for (i = 0; i < 3; i++) {
            raio(x + lado * (r - 0.12 * i), chaoY + 0.02, z + (i - 1) * 0.35,
              x + lado * (r + 0.10), chaoY + 0.28 + 0.18 * R(tick * 3 + i * 7), z + (i - 1) * 0.35,
              0.042, 0.10, 5, e.sem + tick * 37 + i * 43, i === 1 ? OURO : AZUL, alfa, false);
          }
        }
      },

      // ----- KING'S IMMORTALITY -----
      kingsImmortality: function (e, t) {
        var pico = e.dur * 0.58, k = lim(t / pico), a = env(t, 0, 0.12, pico + 0.15, e.dur), i, g, c, q;
        ponto(QUADRIL);
        var x = qx, y = qy, z = qz, base = y - 0.98;
        if (a > 0) {
          disco(x, y + 0.1, z - oZ * 0.40, 0.55 + 0.35 * k, 1.0 + 0.3 * k, DASH, 0.55 * a * k, true);
          helice(x, base, z, 0.50, 1.9, -t * 7, 1.4, 0.044, AZUL, a);
          helice(x, base, z, 0.44, 1.7, -t * 7 + PI, 1.2, 0.034, OURO, a);
          raiosCorpo(ossosZ, Z, qtd(2 + 2 * k), 0.022, e.sem + tick * 29, a);
          // elétrons em órbita fechando no peito até o pico
          for (i = 0; i < qtd(6); i++) {
            g = t * (6 + i * 0.6) + i * 1.05; c = Math.cos(g) * (0.95 - 0.45 * k); q = Math.sin(g);
            disco(x + dX * c + oX * q * 0.4, y + 0.25 + Math.sin(g + i) * 0.30,
              z + dZ * c + oZ * q * 0.4 + (q > 0 ? oZ * 0.1 : 0),
              0.036, 0.036, (i & 1) ? OURO : AZUL, a, false);
          }
        }
        if (marco(e, 1, pico)) {
          marca(FLASH, x, y + 0.2, z - oZ * 0.35, 1.0, 0.16, FEIXE);
          marca(ANEL, x, y + 0.2, z - oZ * 0.30, 1.0, 0.30, OURO);
          marca(ANEL_CHAO, x, chaoY, z, 1.0, 0.35, AZUL);
          espirrar(x, y + 0.2, z, 18, 3.2, 0);
          if (V.numeroCura) {
            marca(NUMERO, x, Z.y + 2.12, z + oZ * 0.2, 0.30, 0.95, OURO,
              ZEUS.especiais.kingsImmortality.cura);
          }
        }
      },

      // ----- JULGAMENTO CELESTE -----
      julgamentoCeleste: function (e, t) {
        var ok = e.ctx.acertou !== false && temO, i, a, k = lim(t / 0.95), r = 1.12, z = e.z0, c;
        if (t < 1.05) e.ax = ok ? O.x : num(e.ctx.alvoX, e.x0 + e.dir * 2.4);
        var x = e.ax;
        c = env(t, 0, 0.15, 1.72, 2.05);
        if (c > 0) {
          discoChao(x, z, r * k, r * k, ROYAL, 0.75 * c, true);
          anelChao(x, z, r, r, 0.045, OURO, c, 28, 0);
          anelChao(x, z, r * 0.66, r * 0.66, 0.032, AZUL, c, 24, 0.03 * k);
          for (i = 0; i < 8; i++) {
            if (t < 0.06 + i * 0.10) break;       // acendem uma a uma
            a = i / 8 * TAU + t * 0.35;
            var ca = Math.cos(a), sa = Math.sin(a);
            glifo(RUNAS[i % RUNAS.length], x + ca * r * 0.84, chaoY + 0.025, z + sa * r * 0.84,
              -sa, 0, ca, ca, 0, sa, 0.27, 0.026, OURO, c, true);
          }
          for (i = 0; i < qtd(1 + 4 * k); i++) {
            a = R(tick * 3 + i * 29) * TAU;
            raio(x + Math.cos(a) * r, chaoY + 0.03, z + Math.sin(a) * r, x, chaoY + 0.05, z,
              0.032, 0.14, 7, e.sem + tick * 23 + i * 53, (i & 1) ? OURO : AZUL, c, true);
          }
        }
        if (ok && t < 1.72) {
          raiosCorpo(ossosO, O, qtd(1 + 3 * k), 0.020 + 0.012 * k, e.sem + tick * 29, 1);
        }
        // fio de aviso antes da coluna
        if (t > 0.90 && t < 1.05) {
          raio(x, chaoY + 8.5, z - oZ * 0.3, x, chaoY + 0.05, z - oZ * 0.3,
            0.030, 0.16, 16, e.sem + tick * 31, OURO, 1, false);
        }
        // coluna ATRÁS do oponente: a silhueta dele continua legível
        if (t >= 1.05 && t < 1.68) {
          var baseY = chaoY + 8.5 * (1 - ease((t - 1.05) / 0.09));
          a = lim((1.68 - t) / 0.12);
          feixe(x, chaoY + 8.5, z - oZ * 0.40, x, baseY, z - oZ * 0.40, 0.72 * a, 1, e.sem);
          for (i = -1; i <= 1; i += 2) {
            raioGalho(x + i * 0.75, chaoY + 6.5, z, x + i * 0.45, baseY + 0.02, z,
              0.055 * a, 0.24, 13, e.sem + tick * 19 + i * 91, i > 0 ? OURO : AZUL, AZUL, 1);
          }
          if (marco(e, 1, 1.14)) {
            marca(ANEL_CHAO, x, chaoY, z, 1.8, 0.40, AZUL);
            marca(PO, x, chaoY, z, 1.1, 0.5, POEIRA);
            espirrar(x, chaoY + 0.1, z, 14, 4, 0);
          }
        }
        if (marco(e, 2, 1.72)) {
          if (ok) {
            pontoDe(ossosO, O, PEITO);
            explosao(qx, qy, qz, 1.45, 42, 0);
            pedirNocaute(e);
          } else {
            marca(ANEL_CHAO, x, chaoY, z, 1.3, 0.35, AZUL);
            espirrar(x, chaoY + 0.2, z, 12, 2.6, 0);
          }
        }
        if (t > 1.72 && t < 2.45) {
          a = (2.45 - t) / 0.73;
          for (i = 0; i < qtd(4); i++) {
            c = R(e.sem + i * 17 + ((t * 9) | 0)) * TAU;
            raio(x, chaoY + 0.03, z, x + Math.cos(c) * 1.3, chaoY + 0.03, z + Math.sin(c) * 0.9,
              0.034 * a, 0.18, 7, e.sem + tick * 23 + i * 47, (i & 1) ? OURO : AZUL, 1, true);
          }
        }
      },

      // ----- KILLER OF TITANS -----
      killerOfTitans: function (e, t) {
        var ok = e.ctx.acertou !== false && temO, i, k, a, d = e.dir;
        if (t < 1.55) {
          k = lim(t / 0.9); a = env(t, 0, 0.10, 1.40, 1.55);
          raiosCorpo(ossosZ, Z, qtd(3 + 3 * k), 0.026 + 0.010 * k, e.sem + tick * 29, a);
          ponto(QUADRIL);
          helice(qx, qy - 0.98, qz, 0.60, 1.9, t * 7, 1.3, 0.046, AZUL, a);
          anelChao(Z.x, Z.z, 0.55 + 0.25 * k, 0.45 + 0.2 * k, 0.034, OURO, a, 20, 0.05);
        }
        // runas douradas no braço direito, acesas em sequência
        if (t > 0.12 && t < 2.55) {
          ponto(COT_D); var ex = qx, ey = qy, ez = qz;
          ponto(MAO_D);
          a = lim((2.55 - t) / 0.3);
          for (i = 0; i < 4; i++) {
            if (t < 0.12 + i * 0.09) break;
            k = 0.12 + i * 0.26;
            glifo(RUNAS[(i + 2) % RUNAS.length], ex + (qx - ex) * k + oX * 0.14,
              ey + (qy - ey) * k, ez + (qz - ez) * k + oZ * 0.14,
              dX, dY, dZ, cX, cY, cZ, 0.125, 0.017, OURO, a, false);
          }
        }
        if (marco(e, 1, 0.45)) {
          ponto(PEITO);
          marca(FLASH, qx, qy, qz - oZ * 0.35, 1.0, 0.13, FEIXE);
          marca(ANEL, qx, qy, qz - oZ * 0.30, 1.1, 0.28, OURO);
          espirrar(qx, qy, qz, 14, 3.8, 0);
        }
        if (t >= 1.45 && t < 2.50) {
          if (marco(e, 2, 1.45)) {
            e.ax = Z.x + d * 0.5;
            marca(FLASH, e.ax, chaoY + 1.1, Z.z, 0.75, 0.12, FEIXE);
            marca(PO, Z.x, chaoY, Z.z, 0.9, 0.45, POEIRA);
          }
          var borda = d > 0 ? num(arena.max, 6) : num(arena.min, -6);
          var frente = e.ax + (borda - e.ax) * ease((t - 1.45) / 0.95), crista = frente, z = e.z0;
          if (ok) {
            if ((frente - O.x) * d > 0) e.flag = 1;
            // depois do contato a crista empurra por trás do oponente
            if (e.flag) crista = O.x - d * 0.40;
          }
          k = Math.min(ease((t - 1.45) / 0.12), lim((2.50 - t) / 0.10));
          var y = chaoY + 1.12;
          crescente(crista - d * 0.40, y, z - oZ * 0.45, d, 1.55 * k, 0.40 * k, 0.95, ROYAL, 1);
          crescente(crista - d * 0.18, y, z - oZ * 0.35, d, 1.35 * k, 0.14 * k, 0.85, OURO, 1);
          crescente(crista, y, z - oZ * 0.25, d, 1.20 * k, 0.34 * k, 0.75, FEIXE, 1);
          for (i = 0; i < qtd(6); i++) {
            raio(crista - d * 0.1, chaoY + 0.18 + i * 0.38, z - oZ * 0.2, e.ax,
              chaoY + 0.55 + i * 0.22, z - oZ * 0.2, 0.060 * k, 0.24, 14,
              e.sem + tick * 23 + i * 67, (i % 3) === 1 ? OURO : AZUL, 1, false);
          }
          for (i = 0; i < 3; i++) {
            raio(e.ax, chaoY + 0.03, z + (i - 1) * 0.4, frente, chaoY + 0.03, z + (i - 1) * 0.5,
              0.044 * k, 0.26, 14, e.sem + tick * 31 + i * 89, i === 1 ? OURO : AZUL, 1, true);
          }
          if (ok && e.flag) raiosCorpo(ossosO, O, qtd(3), 0.026, e.sem + tick * 37, 1);
        }
        if (marco(e, 4, 2.45)) {
          if (ok) {
            pontoDe(ossosO, O, PEITO);
            explosao(qx, qy, qz, 1.55, 44, d);
            pedirNocaute(e);
          } else {
            a = d > 0 ? num(arena.max, 6) : num(arena.min, -6);
            marca(ANEL_CHAO, a, chaoY, e.z0, 1.2, 0.35, AZUL);
            espirrar(a, chaoY + 0.6, e.z0, 14, 3, 0);
          }
        }
      }
    };

    // Só avisa. Quem toca a animação de nocaute é o jogo.
    function pedirNocaute(e) {
      if (e.ctx && e.ctx.acertou === true && typeof op.aoPedirNocaute === 'function') {
        op.aoPedirNocaute(e.id, est.foe);
      }
    }

    // [duração base, sobra visual depois do golpe]
    function duracao(id) {
      var b = ZEUS.basicos[id], s = ZEUS.especiais[id], u = ZEUS.ultimates[id];
      if (id === 'entrada') return [ZEUS.entrada.dur, 0];
      if (id === 'dash') return [ZEUS.dash.durBase / ZEUS.velocidade, 0.20];
      if (id === 'agarrao') return [ZEUS['agarrão'].dur, 0];
      if (b) return [num(b.dur, 0.40), id === 'pesado' ? 0.10 : 0];
      if (s) return [s.dur, id === 'kingsImmortality' ? 0 : 1.5];
      return [u.cineDur, 0];
    }

    // ---------- corpo: respiro e peso aditivos ----------
    var vida = [], inclina = 0, pesoVida = 0, dq = new THREE.Quaternion();
    if (op.modelo && op.modelo.traverse && V.vidaGuarda > 0) {
      op.modelo.traverse(function (o) {
        if (!o.isBone) return;
        var n = o.name.replace(/_\d+$/, '').replace(/[^a-z0-9]/gi, '');
        var c = /spine$/i.test(n) ? 1 : (/spine1$/i.test(n) ? 0.8 : (/head$/i.test(n) ? -1.1 : 0));
        if (c) vida.push({ o: o, c: c, antes: new THREE.Quaternion(), depois: new THREE.Quaternion(), on: false });
      });
    }
    var INCLINA = { idle: 0, andar: 0.012, andarTras: -0.012, correr: 0.045, pular: 0.018,
      defender: 0.030, apanhar: -0.040, apanharForte: -0.055 };
    function restaurarOsso(b) {
      if (!b.on) return;
      var q = b.o.quaternion, d = b.depois;
      // se o mixer não reescreveu o osso, desfaz o ajuste anterior (não acumula)
      if (q.x === d.x && q.y === d.y && q.z === d.z && q.w === d.w) q.copy(b.antes);
      b.on = false;
    }
    function vidaCorpo(dt) {
      if (!vida.length) return;
      var acao = est.acao || 'idle', conhecida = INCLINA.hasOwnProperty(acao);
      inclina += ((conhecida ? INCLINA[acao] : 0) - inclina) * Math.min(1, dt * 12);
      // nos golpes o peso vai a zero: animação aprovada fica intacta
      pesoVida += ((acao === 'idle' ? 1 : (conhecida ? 0.35 : 0)) - pesoVida) * Math.min(1, dt * 9);
      var rx = (inclina + Math.sin(relogio * 1.9) * 0.010 * pesoVida) * V.vidaGuarda;
      var rz = Math.sin(relogio * 0.95 + 0.6) * 0.008 * pesoVida * V.vidaGuarda;
      for (var i = 0; i < vida.length; i++) {
        var b = vida[i];
        restaurarOsso(b);
        if (Math.abs(rx) + Math.abs(rz) < 0.0004) continue;
        b.antes.copy(b.o.quaternion);
        dq.set(rx * b.c * 0.5, 0, rz * b.c * 0.5, 1).normalize();
        b.o.quaternion.multiply(dq);
        b.depois.copy(b.o.quaternion);
        b.on = true;
      }
    }

    // ---------- recorte do corpo: borda azul royal, nunca branca ----------
    var recortes = [], uRim = { value: V.recorteCorpo };
    var uRimCor = { value: new THREE.Vector3(((K.fx >> 16) & 255) / 255,
      ((K.fx >> 8) & 255) / 255, (K.fx & 255) / 255) };
    function tem(o, p) { return Object.prototype.hasOwnProperty.call(o, p); }
    function recortar(m) {
      if (!m || m.transparent || !(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
      for (var i = 0; i < recortes.length; i++) if (recortes[i].m === m) return;
      if (m.userData && m.userData.zeusRecorte) return;
      var g = { m: m, temC: tem(m, 'onBeforeCompile'), c: m.onBeforeCompile,
        temK: tem(m, 'customProgramCacheKey'), k: m.customProgramCacheKey };
      m.onBeforeCompile = function (sh, ren) {
        if (g.temC && g.c) g.c.call(m, sh, ren);
        sh.uniforms.uZeusRim = uRim;
        sh.uniforms.uZeusRimCor = uRimCor;
        sh.fragmentShader = 'uniform float uZeusRim;\nuniform vec3 uZeusRimCor;\n' +
          sh.fragmentShader.replace('#include <dithering_fragment>', [
            '#include <dithering_fragment>',
            '{',
            '  float zr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));',
            '  gl_FragColor.rgb = mix(gl_FragColor.rgb, uZeusRimCor, zr * zr * zr * uZeusRim);',
            '}'].join('\n'));
      };
      m.customProgramCacheKey = function () {
        return 'zeusRecorte|' + (g.temK && g.k ? g.k.call(m) : (g.temC && g.c ? g.c.toString() : ''));
      };
      if (m.userData) m.userData.zeusRecorte = true;
      m.needsUpdate = true;
      recortes.push(g);
    }
    function desfazerRecortes() {
      for (var i = 0; i < recortes.length; i++) {
        var g = recortes[i], m = g.m;
        if (g.temC) m.onBeforeCompile = g.c; else delete m.onBeforeCompile;
        if (g.temK) m.customProgramCacheKey = g.k; else delete m.customProgramCacheKey;
        if (m.userData) delete m.userData.zeusRecorte;
        m.needsUpdate = true;
      }
      recortes.length = 0;
    }
    if (op.modelo && op.modelo.traverse && V.recorteCorpo > 0) {
      op.modelo.traverse(function (o) {
        if (!o.isMesh) return;
        if (Array.isArray(o.material)) o.material.forEach(recortar); else recortar(o.material);
      });
    }

    // ---------- presença: sombra, contraste, passiva e passos ----------
    function presenca() {
      var alt = Math.max(0, Z.y - chaoY), k = 1 / (1 + alt * 1.2);
      if (V.sombraContato > 0) {
        discoChao(Z.x, Z.z, 0.62 * k, 0.42 * k, SOMBRA, V.sombraContato * 1.6 * k, true);
      }
      if (V.fundoContraste > 0) {
        ponto(PEITO);
        disco(qx - oX * 0.5, qy - 0.25, qz - oZ * 0.5, 0.75, 1.25, ROYAL, V.fundoContraste * 2, true);
      }
    }
    function passiva() {
      var f = est.f, hp = f ? num(f.hp, NaN) : NaN;
      var max = f ? num(f.hpMax, num(f.maxHp, ZEUS.hp)) : ZEUS.hp;
      var agora = isFinite(hp) && hp > 0 && hp / max < 0.30;
      if (agora && !limitador) {
        // soltou o limitador: um pulso só, sem aura permanente
        marca(ANEL_CHAO, Z.x, chaoY, Z.z, 1.0, 0.35, OURO);
        espirrar(Z.x, Z.y + 1.0, Z.z, 8, 2.4, 0);
      }
      limitador = agora;
      uRim.value = V.recorteCorpo * (limitador ? 1.25 : 1);
      if (limitador && (relogio % 0.42) < 0.12) {
        raiosCorpo(ossosZ, Z, 1, 0.018, ((relogio / 0.42) | 0) * 97 + tick, 1);
      }
    }
    function passos(dt) {
      if (dt <= 0) return;
      var v = Math.abs(Z.x - ultimoX) / dt;
      ultimoX = Z.x;
      if (v > 1.2 && v < 30 && Z.y - chaoY < 0.05 && relogio > proxFaisca && V.faiscas > 0) {
        proxFaisca = relogio + (limitador ? 0.10 : 0.17);
        ponto((contador++ & 1) ? PE_D : PE_E);
        faisca(qx, chaoY + 0.05, qz, rs() * 0.8, 1.2 + rnd(), 0, 0.25, 0.016, (contador & 3) ? AZUL : OURO);
      }
    }

    // ---------- envio para a GPU ----------
    function subir(at, n) {
      if (at.clearUpdateRanges && at.addUpdateRange) { at.clearUpdateRanges(); at.addUpdateRange(0, n); }
      else if (at.updateRange) { at.updateRange.offset = 0; at.updateRange.count = n; }
      at.needsUpdate = true;
    }
    function enviar() {
      malha.visible = nv > 0;
      geo.setDrawRange(0, nv / 4 * 6);
      if (!nv) return;
      subir(atPos, nv * 3); subir(atCor, nv * 4); subir(atMeio, nv * 4); subir(atForma, nv * 4);
    }

    // ---------- API ----------
    function tocar(id, ctx) {
      id = APELIDOS[id] || id;
      if (!FX.hasOwnProperty(id)) return false;
      ctx = ctx || {};
      if (ctx.f) est.f = ctx.f;
      if (ctx.foe) est.foe = ctx.foe;
      posicionar();
      var e = null, i, velho = efeitos[0];
      for (i = 0; i < MAX_EFEITOS; i++) {
        if (efeitos[i].v && !efeitos[i].solto) parar(efeitos[i]);
        if (!efeitos[i].v && !e) e = efeitos[i];
        if (efeitos[i].t > velho.t) velho = efeitos[i];
      }
      e = e || velho;
      var d = duracao(id);
      e.v = true; e.id = id; e.t = 0; e.ctx = ctx;
      e.dur = Math.max(0.02, num(ctx.dur, d[0])); e.vida = e.dur + d[1];
      e.dir = Z.dir; e.x0 = Z.x; e.z0 = Z.z; e.ax = Z.x; e.ay = Z.y;
      e.bits = 0; e.flag = 0; e.hn = 0; e.fimX = NaN;
      e.solto = id === 'dash';
      e.sem = (contador++ * 97) & 1023;
      return true;
    }

    function atualizar(dt, estado) {
      if (estado) {
        if (estado.f) est.f = estado.f;
        if (estado.foe) est.foe = estado.foe;
        if (estado.acao) est.acao = estado.acao;
      }
      dt = num(dt, 0.016);
      if (V.qualidadeAuto && qual > 0 && dt > 0) {
        mediaDt += (Math.min(dt, 0.1) - mediaDt) * 0.05;
        tempoLento = mediaDt > 0.030 ? tempoLento + dt : 0;
        if (tempoLento > 1.5) { qual--; tempoLento = 0; mediaDt = 0.016; }
      }
      dt = Math.max(0, Math.min(dt, 0.05));
      relogio += dt;
      tick = (relogio * 22) | 0;
      nv = 0;
      posicionar();
      forca = V.intensidade * (limitador ? 1.18 : 1);
      vidaCorpo(dt);
      presenca();
      desenharFantasmas(dt);
      for (var i = 0; i < MAX_EFEITOS; i++) {
        var e = efeitos[i];
        if (!e.v) continue;
        e.t = typeof e.ctx.tempo === 'function' ? num(e.ctx.tempo(), e.t) : e.t + dt;
        if (e.t >= e.vida) { parar(e); continue; }
        FX[e.id](e, e.t, dt);
      }
      passiva();
      passos(dt);
      desenharMarcas(dt);
      desenharFaiscas(dt);
      enviar();
      return true;
    }

    function impacto(id, x, y, z, dir) {
      id = APELIDOS[id] || id;
      var d = IMPACTOS[id];
      if (!d) return false;
      x = num(x, O.x); y = num(y, chaoY + 1.1); z = num(z, 0); dir = num(dir, Z.dir);
      for (var i = 0; i < MAX_EFEITOS; i++) {
        var e = efeitos[i];
        if (!e.v || e.id !== id) continue;
        if (id === 'pesado') e.fimX = x;                       // feixe para no corpo
        if (id === 'kingsDischarge' && e.solto) parar(e);      // onda estoura no contato
      }
      marca(FLASH, x, y, z, d[0] * 0.75, 0.10, FEIXE);
      marca(ESTRELA, x, y, z, d[0], 0.16 + d[0] * 0.10, AZUL, d[2]);
      if (d[0] >= 0.45) marca(ANEL, x, y, z, d[0] * 0.85, 0.20, OURO);
      if (d[3]) marca(ANEL_CHAO, x, chaoY, z, d[0] * 1.2, 0.28, AZUL);
      espirrar(x, y, z, d[1], 2.6 + d[0] * 2.6, dir);
      return true;
    }

    function queda(x, z) {
      x = num(x, O.x); z = num(z, 0);
      marca(PO, x, chaoY, z, 1.0, 0.55, POEIRA);
      marca(ANEL_CHAO, x, chaoY, z, 0.9, 0.30, AZUL);
      espirrar(x, chaoY + 0.08, z, 8, 2.2, 0);
      return true;
    }

    // Sem id: corta só o golpe em curso; onda já solta segue viagem.
    function cancelar(id) {
      id = APELIDOS[id] || id;
      for (var i = 0; i < MAX_EFEITOS; i++) {
        var e = efeitos[i];
        if (e.v && (id ? e.id === id : !e.solto)) parar(e);
      }
      return true;
    }

    function limpar() {
      var i;
      for (i = 0; i < MAX_EFEITOS; i++) parar(efeitos[i]);
      for (i = 0; i < MAX_MARCAS; i++) marcas[i].v = false;
      for (i = 0; i < MAX_FANTASMAS; i++) fantasmas[i].v = false;
      for (i = 0; i < MAX_FAISCAS; i++) FA[i * 9 + 6] = 0;
      for (i = 0; i < vida.length; i++) restaurarOsso(vida[i]);
      est.f = null; est.foe = null; est.acao = 'idle';
      limitador = false; inclina = 0; pesoVida = 0; proxFaisca = 0; relogio = 0; nv = 0;
      uRim.value = V.recorteCorpo;
      malha.visible = false; geo.setDrawRange(0, 0);
      return true;
    }

    function destruir() {
      if (morta) return true;
      limpar();
      morta = true;
      if (malha.parent) malha.parent.remove(malha);
      geo.dispose(); mat.dispose();
      desfazerRecortes();
      vida.length = 0; ossosZ = null; ossosO = null;
      return true;
    }

    // Qualquer erro desliga só a camada; a luta continua com o visual antigo.
    function falha(erro) {
      falhou = true;
      try { limpar(); } catch (x1) { malha.visible = false; }
      try { desfazerRecortes(); } catch (x2) { /* segue a luta */ }
      if (global.console) global.console.warn('[Zeus] camada visual desligada:', erro);
      if (typeof op.aoFalhar === 'function') { try { op.aoFalhar(erro); } catch (x3) { /* segue */ } }
    }
    function proteger(fn) {
      return function (a, b, c, d, e) {
        if (falhou || morta) return false;
        try { return fn(a, b, c, d, e); } catch (erro) { falha(erro); return false; }
      };
    }

    return {
      tocar: proteger(tocar),
      atualizar: proteger(atualizar),
      impacto: proteger(impacto),
      queda: proteger(queda),
      cancelar: proteger(cancelar),
      limpar: proteger(limpar),
      oponente: proteger(function (modelo) { ossosO = acharOssos(modelo); return true; }),
      arena: proteger(function (min, max) { arena = { min: min, max: max }; return true; }),
      ativa: function () { return !falhou && !morta; },
      destruir: function () { try { return destruir(); } catch (erro) { return false; } }
    };
  }

  // Devolve a camada pronta, ou null se algo faltar (usar visual antigo).
  ZEUS.criarCamadaVisual = function (opcoes) {
    try {
      return montarCamada(opcoes || {});
    } catch (erro) {
      if (global.console) global.console.warn('[Zeus] camada visual não criada:', erro);
      return null;
    }
  };

  global.ZEUS_ANIMACOES_EFEITOS = ZEUS;
  if (typeof module !== 'undefined' && module.exports) module.exports = ZEUS;
})(typeof window !== 'undefined' ? window : globalThis);