// ============================================================
// ATHENA — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual da Athena, sem
//    substituir ATK.Athena / SPC.Athena / ULT.Athena /
//    CELESTIAL_OWL_DEF do index.
// 2) A camada só DESENHA (luz celestial dourada e penas de luz,
//    rastros da espada, onda de corte, cratera, cortes girando,
//    sol do Golden Eclipse, luz e penas da coruja colossal do
//    ultimate 2, flashes, imagens residuais do dash e efeitos
//    da ENTRADA). Quem decide dano, alcance, tempo, cooldown,
//    acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados da Athena no index SOMENTE
//    com esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção.
//    ESTE ARQUIVO NÃO TOCA A ANIMAÇÃO DE NOCAUTE: ele desenha a
//    explosão e a poeira de luz da queda. O jogo toca o nocaute.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada da Athena ("Entrada e tudo", Pedro).
// 7) A espada NUNCA some da mão nem fica invertida (modelo
//    separado athena-espada.glb, mão direita). Ela só sai da
//    mão onde já sai hoje: cravada no chão no Firmament Fall e
//    no agarrão, e retirada no fim de cada um. Esta camada só
//    LÊ a posição da espada, nunca mexe nela.
// 8) Base visual aprovada por Pedro (19/12/2026): luz celestial
//    dourada bem feita e penas de luz em tudo; defesa com escudo
//    de luz grega translúcido; dash só dourado com penas caindo.
// 9) Pégaso SÓ na entrada e coruja colossal SÓ no ultimate 2
//    (corujinha pequena só na vitória). A coruja é modelo
//    separado (athena-coruja.glb), nunca peças em código. O jogo
//    continua movendo os dois modelos; a camada lê a posição
//    deles e desenha luz e penas em volta.
//
// ------------------------------------------------------------
// LIGAÇÃO DA CAMADA DE DESENHO
//
//   var fx = ATHENA_ANIMACOES_EFEITOS.criarCamada({
//     THREE: THREE, scene: scene, renderer: renderer,
//     raiz: grupoDaAthena,            // Object3D, origem nos pés
//     espadaPonta: obj, espadaBase: obj,   // Object3D ou função(out)
//     peDireito: osso, joelhoDireito: osso,
//     oponente: grupoDoOponente,      // origem nos pés
//     coruja: modeloDaCoruja,         // athena-coruja.glb
//     pegaso: modeloDoPegaso,
//     piso: 0,                        // altura Y do chão
//     qualidade: 'medio',             // ou 'baixo'
//     saidaLinear: false              // true se usar EffectComposer linear
//   });
//   if (!fx) { /* manter o visual antigo */ }
//
//   Na tela de carregamento ....... fx.aquecer(camera)
//   Todo frame, depois do mixer ... fx.atualizar(dt)
//      (dt do jogo, já com hitstop/câmera lenta; opcional:
//       fx.atualizar(dt, u) com u de 0 a 1 do golpe atual)
//   Começo de golpe/especial ...... fx.iniciar('leve', { dir: 1 })
//      ids: leve medio pesado baixo aereo chute goldenSlash
//           firmamentFall aegisStorm goldenEclipse
//           celestialOwlDawn entrada
//      ultimates: chamar no começo do cineDur, não do dashDur
//      goldenSlash: passar projetil: obj se o jogo já move a onda
//   Golpe acertou ................. fx.impacto('leve', ponto)
//      OBRIGATÓRIO no Golden Eclipse: é ele que explode o sol
//   Golpe interrompido/pular ...... fx.cancelar()
//   Agarrão ....................... fx.agarrao('cravar' | 'prender'
//                                    | 'chute' | 'retirar', ponto)
//   Dash .......................... fx.dash(dir)
//   Defesa ........................ fx.defender(true | false)
//   Bloqueou golpe ................ fx.bloqueou(ponto)
//   Contra-ataque pronto .......... fx.contraCarregado(true | false)
//   Contra-ataque acertou ......... fx.contraGolpe(ponto)
//   Aterrissou / pisou forte ...... fx.pouso(forca 0 a 1)
//   Oponente bateu no chão ........ fx.queda(ponto)
//   Vitória ....................... fx.vitoria(true | false)
//   Fim de round / troca de luta .. fx.limpar()
//   Sair da luta .................. fx.destruir()
//
// CUSTO: 3 draw calls no pico normal (placas, penas, rastro) e
// até 6 a mais por ~0,3s no dash (imagens residuais). Tudo em
// pools fixos; as partículas são animadas na GPU.
//
// Identidade: Athena, a deusa da guerra estratégica (panteão
// grego). 1,90 m, 1.050 HP, velocidade normal (1x), dourado e
// branco, dash só dourado. Dura, militar e sem paciência: ela
// carrega a espada como quem carrega uma sentença, sem raiva,
// sem dúvida, sem volta. Cabelo longo ruivo em rabo de cavalo
// alto com tiara dourada grega, olhos dourados, armadura
// dourada, saia branca com tecido longo atrás, grevas douradas
// e espada dourada longa de cabo escuro. Guarda ereta e serena
// com o braço da espada pronto (GUARD_ATHENA). Rig próprio
// aprovado, perfeita no celular: não deformar a pose dela.
// ============================================================
(function (global) {
  'use strict';

  var ATHENA = {
    id: 'Athena',
    nome: 'Athena, a deusa da guerra estratégica (panteão grego)',
    altura: 1.90,
    hp: 1050,
    velocidade: 1.0,
    cores: {
      fx: 0xffc440,        // dourado principal (ATHENA_C)
      claro: 0xffe3a3,     // dourado claro (ATHENA_LIGHT_C)
      nucleo: 0xffffff,    // núcleo branco (ATHENA_LIGHT)
      dash: 0xffc440,      // dash só dourado (ATHENA_DASH_GOLD)
      dashEscuro: 0x8a6414,
      dashSombra: 0x4a3404
    },
    voz: {
      id: 'avocado_v2:lady_macbeth', // opção 1 oficial: dura e militar
      selecao: 'This battle was decided before it began. Stand down, or be removed.',
      entrada: 'I am Athena. Your strategy ends here.',
      vitoria: 'As calculated. Return when you have a plan.',
      nota: 'gritos dos 5 ataques e 3 gritos de dor duros/militares aprovados, efeitos sem assobio'
    },

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 4.4,
      descricao: 'Desce de frente sentada montada no pégaso de asas inteiras sem corte, pousa, desmonta, o pégaso sobe e some em luz dourada/branca e ela ergue a espada de frente pra câmera antes de assumir a guarda.',
      vozEm: 0.55,
      descida: 'começa alta montada (y 2,65), desce de frente de 0,20s a 2,35s com o pégaso batendo as asas embaixo dela e rastro dourado; pousa e desmonta de 2,35s a 3,05s; pégaso sobe e some em luz de 3,05s a 3,95s com faíscas douradas/brancas; espada erguida pra câmera até 4,25s',
      guardaEm: 4.4,
      pulavel: true,
      efeitos: ['pégaso de asas inteiras descendo de frente com ela sentada montada, luz celestial dourada e penas de luz caindo',
        'espada na mão direita o tempo todo, sem sumir nem inverter',
        'pouso com toque dourado e penas de luz ao redor, desmonta sem esconder o corpo dela',
        'pégaso subindo e sumindo em luz dourada/branca atrás dela',
        'espada erguida de frente pra câmera e guarda ereta e serena no final',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais em assets/mixamo-clips.json) ----------
    // Athena usa os cortes de espada que já existem no inventário
    // (Great Sword do Reed nos básicos/andada/corrida/defesa/pulo,
    // médio girando e cravar do Thanatos); do Zeus ficam só
    // reação/K.O./idle genéricos. Rig próprio aprovado.
    movimento: {
      idle: { clip: 'idle (procedural ereto)', dur: 2.0 },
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
      guarda: 'GUARD_ATHENA (pose exata do código; ereta e serena, braço da espada pronto, sem curvar)',
      paradoVivo: 'respiro firme e militar na guarda, sem mudar a pose aprovada; presença de sentença, sem balanço solto',
      defesa: 'escudo de luz grega translúcido dourado/branco na frente dela ao defender (base aprovada por Pedro)'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1x)
      recarga: 0.5,
      efeito: 'dash só dourado com rastro de luz celestial, penas de luz caindo por onde passa e imagens residuais douradas, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Athena reais; dano na tabela genérica) ----------
    // Espada na mão em todos, menos o chute alto com a greva
    // dourada (a espada continua na mão durante o chute).
    basicos: {
      leve:  { dmg: 30, dur: 0.36, a0: 0.38, a1: 0.64, reach: 1.50, push: 2.4, react: 0.20, lunge: 0.7, power: 0.60, anchor: 'blade', trailW: 0.13, clip: 'atkLight',
               efeito: 'corte rápido horizontal com a espada, rastro dourado e penas de luz' },
      medio: { dmg: 55, dur: 0.50, a0: 0.46, a1: 0.72, reach: 1.56, push: 3.8, react: 0.30, lunge: 0.8, power: 0.88, anchor: 'blade', trailW: 0.16, clip: 'atkMed (giro do Thanatos)',
               efeito: 'corte diagonal descendo com rastro dourado largo e núcleo branco' },
      pesado:{ dmg: 90, dur: 0.56, a0: 0.42, a1: 0.70, reach: 1.66, push: 6.0, react: 0.40, lunge: 1.15, power: 1.0, anchor: 'blade', trailW: 0.15, clip: 'atkHeavy',
               efeito: 'estocada forte avançando um passo, ponta da espada com clarão dourado/branco' },
      baixo: { dmg: 45, dur: 0.46, a0: 0.42, a1: 0.68, reach: 1.56, push: 3.0, react: 0.28, lunge: 0.45, power: 0.72, anchor: 'blade', trailW: 0.13, clip: 'atkLow',
               efeito: 'varredura com a espada rente ao chão, luz dourada varrendo o solo' },
      aereo: { dmg: 65, dur: 0.42, a0: 0.34, a1: 0.72, reach: 1.46, push: 3.6, react: 0.30, lunge: 0, power: 0.88, anchor: 'blade', trailW: 0.13, clip: 'atkAir',
               efeito: 'mergulho com a espada apontada para baixo, rastro dourado e penas de luz' },
      chute: { dmg: 50, dur: 0.48, a0: 0.44, a1: 0.68, reach: 1.42, push: 4.2, react: 0.30, lunge: 0.65, power: 0.86, anchor: 'footR', trailW: 0.12, clip: 'kick',
               efeito: 'chute alto com a greva dourada, arco de luz dourada; espada firme na mão' }
    },

    // ---------- ESPECIAIS (SPC.Athena reais) ----------
    especiais: {
      goldenSlash: {
        label: 'Golden Slash', dmg: 120, dur: 1.15, a0: 0.34, a1: 0.90,
        spawnU: 0.34, cd: 1.2, push: 5.6, react: 0.44, power: 1.0, reach: 8.6,
        anchor: 'blade', trailW: 0.16, clip: 'antares (corte que lança a onda)',
        comportamento: 'gira a espada e solta uma onda de corte dourada com núcleo branco em meia-lua atravessando a arena na altura do peito, com penas de luz no caminho; espada na mão o tempo todo'
      },
      firmamentFall: {
        label: 'Firmament Fall', dmg: 135, dur: 1.35, a0: 0.34, a1: 0.92,
        spawnU: 0.34, cd: 1.3, push: 6.4, react: 0.46, power: 1.0, reach: 4.2,
        anchor: 'blade', trailW: 0.16, clip: 'atkHeavy do Thanatos (arma descendo/cravando)',
        comportamento: 'Queda do Firmamento (cap. 26): salta e desce cravando a espada no chão, cratera de energia dourada/branca com anéis dourados e onda pelo solo; retira a espada no fim, nunca invertida'
      },
      aegisStorm: {
        label: 'Aegis Storm', dmg: 115, dur: 1.30, a0: 0.28, a1: 0.90,
        spawnU: 0.28, cd: 1.2, push: 7.0, react: 0.44, power: 1.0, reach: 2.7,
        anchor: 'blade', trailW: 0.15, clip: 'soulReap (giro alto em volta dela)',
        comportamento: 'Égide Storm (cap. 28): cortes dourados com núcleo branco girando em volta dela como uma tempestade de lâminas e penas de luz, empurrando pra longe quem estiver perto; espada na mão o tempo todo'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      goldenEclipse: {
        label: 'Golden Eclipse', dmg: 260, dashDur: 0.55, cineDur: 3.0,
        recoverDur: 0.9, cd: 6, reach: 6.5, anchor: 'blade', trailW: 0.16,
        clip: 'requiem (ergue a espada, sol explode)',
        comportamento: 'Eclipse Dourado (cap. 28): ergue a espada e um sol dourado surge atrás dela explodindo em luz branca/dourada cobrindo metade da arena na direção do oponente, com penas de luz na explosão, jogando ele longe; explosão dourada limpa, sem cobrir a Athena',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      },
      celestialOwlDawn: {
        label: 'Celestial Owl Dawn', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.2,
        recoverDur: 0.9, cd: 8, reach: 0, anchor: 'blade', trailW: 0.15,
        clip: 'flames (ergue a espada chamando a coruja)',
        comportamento: 'Alvorada da Coruja Celestial (cap. 28): ergue a espada e a coruja COLOSSAL de energia dourada/branca desce do céu sobre o oponente batendo as asas (descida de 0,30s a 1,90s, penas de luz caindo dela), explode em luz dourada/branca no impacto e ele cai. A coruja é o modelo separado athena-coruja.glb em escala colossal, nunca peças em código, e tem que aparecer de verdade, não só luz',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'ATHENA_GRAB_KEYS (chaves exatas do código)',
      comportamento: 'crava a espada, a onda dourada prende o oponente e ela joga longe com o chute da greva dourada (70% de perto); espada retirada e de volta na mão, nunca invertida'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'Wisdom of War',
      comportamento: 'defender golpe enche energia e o contra-ataque dá dano extra, com escudo de luz grega translúcido e faíscas douradas discretas ao defender e clarão dourado/branco no contra-ataque. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      comportamento: 'a coruja desce pequena (mesmo modelo, escala pequena) e pousa no ombro/costas dela, e ela faz carinho olhando pra câmera, com luz dourada suave e penas de luz; nada de braços cruzados'
    }
  };

  // ============================================================
  // AJUSTES VISUAIS (só aparência; 1 = padrão). Podem ser mudados
  // com o jogo rodando, menos "acabamento" e "imagensResiduais",
  // que valem na criação da camada.
  // ============================================================
  ATHENA.visual = {
    ajustes: {
      penas: 1.0,            // quantidade de penas (0 desliga)
      rastro: 1.0,           // largura do rastro da espada
      clarao: 1.0,           // tamanho dos clarões
      escudo: 1.0,           // força do escudo grego (0 a 1)
      explosao: 1.0,         // tamanho das explosões dos ultimates
      acabamento: 1.0,       // contorno e volume no corpo (0 desliga)
      imagensResiduais: 1.0  // opacidade no dash (0 desliga)
    },
    // Janela em que o rastro é DESENHADO nos especiais (não é a
    // janela ativa do golpe, que continua em a0/a1).
    janelaRastro: {
      goldenSlash: [0.08, 0.44],
      firmamentFall: [0.10, 0.40],
      aegisStorm: [0.24, 0.90]
    },
    // Sugestão opcional de mistura entre clipes, em segundos.
    // Só tem efeito se o index ler estes valores.
    mistura: { guarda: 0.16, andar: 0.14, correr: 0.12, defender: 0.07, apanhar: 0.04 }
  };

  // Respiro militar opcional: sobe firme, segura, solta devagar.
  // Devolve radianos bem pequenos para SOMAR à pose da guarda.
  // Quem aplica nos ossos é o index; esta função não mexe no rig.
  var _resp = { peito: 0, ombros: 0, cabeca: 0 };
  ATHENA.respiro = function (tempo) {
    var c = ATHENA.movimento.idle.dur * 2;
    var f = (((tempo % c) + c) % c) / c;
    var s = f < 0.34 ? f / 0.34 : (f < 0.48 ? 1 : 1 - (f - 0.48) / 0.52);
    s = s * s * (3 - 2 * s);
    _resp.peito = -0.014 * s;
    _resp.ombros = 0.008 * s;
    _resp.cabeca = 0.006 * s; // compensa o peito: o olhar fica cravado
    return _resp;
  };

  // ============================================================
  // SHADERS
  // Toda forma calcula um "k": 0 na borda, 1 no núcleo. A função
  // lamina() pinta contorno dourado escuro -> dourado -> claro ->
  // branco. O contorno escuro é o que segura a leitura em cenário
  // claro; a saída é alfa pré-multiplicado, sem somar luz sobre
  // luz, então o dourado não lava nem estoura.
  // ============================================================
  function corGLSL(hex, linear) {
    var c = [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
    if (linear) c = c.map(function (v) { return Math.pow(v, 2.2); });
    return 'vec3(' + c[0].toFixed(4) + ',' + c[1].toFixed(4) + ',' + c[2].toFixed(4) + ')';
  }

  function paletaGLSL(linear) {
    var c = ATHENA.cores;
    return [
      '#define OURO ' + corGLSL(c.fx, linear),
      '#define CLARO ' + corGLSL(c.claro, linear),
      '#define BRANCO ' + corGLSL(c.nucleo, linear),
      '#define ESCURO ' + corGLSL(c.dashEscuro, linear),
      '#define SOMBRA ' + corGLSL(c.dashSombra, linear),
      'vec4 lamina(float k){',
      '  float al = smoothstep(0.0, 0.08, k);',
      '  vec3 c = mix(ESCURO, OURO, smoothstep(0.04, 0.26, k));',
      '  c = mix(c, CLARO, smoothstep(0.38, 0.62, k));',
      '  c = mix(c, BRANCO, smoothstep(0.66, 0.86, k));',
      '  return vec4(c, al);',
      '}',
      'float ruido(float x){ return fract(sin(x * 12.9898) * 43758.5453); }',
      ''
    ].join('\n');
  }

  var VS_PLACA = [
    'uniform float uT;',
    'attribute vec4 aCentro;', // xyz, w = 1 vira pra câmera
    'attribute vec4 aGiro;',   // quaternion, ou x = ângulo
    'attribute vec4 aTam;',    // meia largura/altura: início e fim
    'attribute vec4 aVida;',   // nascimento, duração, tipo, semente
    'attribute vec4 aVel;',    // xyz m/s, w = giro rad/s
    'attribute vec2 aExtra;',  // parâmetro da forma, força
    'varying vec2 vP;',
    'varying vec4 vI;',
    'varying vec3 vE;',
    'vec3 giraQ(vec3 v, vec4 q){ return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }',
    'void main(){',
    '  float idade = uT - aVida.x;',
    '  float t = idade / aVida.y;',
    '  vI = vec4(idade, aVida.y - idade, t, aVida.z);',
    '  vE = vec3(aVida.w, aExtra.x, aExtra.y);',
    '  vP = position.xy;',
    '  if (t < 0.0 || t >= 1.0) {',
    '    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);',
    '  } else {',
    '    float g = -aVel.w * idade;',
    '    float cg = cos(g), sg = sin(g);',
    '    vP = vec2(cg * position.x - sg * position.y, sg * position.x + cg * position.y);',
    '    float inv = 1.0 - t;',
    '    vec2 o = position.xy * mix(aTam.xy, aTam.zw, 1.0 - inv * inv * inv);',
    '    vec3 centro = aCentro.xyz + aVel.xyz * idade;',
    '    if (aCentro.w > 0.5) {',
    '      vec4 mv = viewMatrix * vec4(centro, 1.0);',
    '      float c = cos(aGiro.x), s = sin(aGiro.x);',
    '      mv.xy += vec2(c * o.x - s * o.y, s * o.x + c * o.y);',
    '      gl_Position = projectionMatrix * mv;',
    '    } else {',
    '      gl_Position = projectionMatrix * viewMatrix * vec4(centro + giraQ(vec3(o, 0.0), aGiro), 1.0);',
    '    }',
    '  }',
    '}'
  ].join('\n');

  var FS_PLACA = [
    'varying vec2 vP;',
    'varying vec4 vI;',
    'varying vec3 vE;',
    'float ruidoS(float x){',
    '  float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(ruido(i), ruido(i + 1.0), f);',
    '}',
    // ruído angular que fecha a volta sem emenda
    'float ruidoA(float a, float n, float s){',
    '  float x = a * n, i = mod(floor(x), n), f = fract(x); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(ruido(i + s * 17.0), ruido(mod(i + 1.0, n) + s * 17.0), f);',
    '}',
    'void main(){',
    '  vec2 p = vP;',
    '  float r = length(p);',
    '  float a = atan(p.y, p.x) * 0.15915494 + 0.5;',
    '  float idade = vI.x, fim = vI.y, t = vI.z, tipo = vI.w;',
    '  float sem = vE.x, par = vE.y;',
    '  float entra = smoothstep(0.0, 0.08, idade);',
    '  float sai = smoothstep(0.0, min(0.18, (idade + fim) * 0.6), fim);',
    '  float k = -1.0, teto = 1.0, opac = 1.0, fundoA = 0.0;',
    '  vec3 fundo = SOMBRA;',
    '  vec3 brilho = vec3(0.0);',

    '  if (tipo < 0.5) {', // 0 clarão em estrela
    '    float raio = (0.30 + 0.70 * pow(abs(cos(a * 3.14159265 * par)), 14.0)) * sai;',
    '    k = raio > 0.01 ? 1.0 - r / raio : -1.0;',

    '  } else if (tipo < 1.5) {', // 1 anel
    '    float esp = max(0.015, par * (1.0 - 0.75 * t) * sai);',
    '    k = 1.0 - abs(r - (0.97 - esp)) / esp;',
    '    opac = smoothstep(0.0, 0.06, fim);',

    '  } else if (tipo < 2.5) {', // 2 cratera com rachaduras de luz
    '    float x = a * 9.0;',
    '    float id = mod(floor(x), 9.0);',
    '    float comp = (0.50 + 0.48 * ruido(id + sem * 7.0)) * smoothstep(0.0, 0.14, idade);',
    '    float loc = fract(x) - 0.5 + (ruido(id + 3.0 + sem) - 0.5) * 0.5 + 0.15 * sin(r * 13.0 + id * 4.0) * r;',
    '    float larg = 0.055 * (1.0 - r / max(comp, 0.01)) * sai;',
    '    k = larg > 0.002 ? 1.0 - abs(loc) * 0.698 * r / larg : -1.0;',
    '    k = max(k, 1.0 - r / (0.20 * sai + 0.001));',
    '    fundoA = 0.58 * (1.0 - smoothstep(0.25, 0.80, r)) * sai * entra;',

    '  } else if (tipo < 3.5) {', // 3 meia-lua do Golden Slash
    '    float d1 = 1.0 - length(p - vec2(-0.25, 0.0));',
    '    float d2 = length(p - vec2(-0.62, 0.0)) - 1.08;',
    '    k = min(d1 / 0.10, d2 / 0.19);',
    '    float frente = -0.62 + sqrt(max(0.0, 1.1664 - p.y * p.y));',
    '    float atras = frente - p.x;',
    '    if (atras > 0.0 && abs(p.y) < 0.92) {',
    '      float fio = (ruidoS(p.y * 9.0 + sem * 20.0) - 0.55) * 2.4 * (1.0 - clamp(atras / 0.95, 0.0, 1.0));',
    '      k = max(k, min(fio, 0.55));',
    '    }',
    '    k = k * entra - (1.0 - sai);',

    '  } else if (tipo < 4.5) {', // 4 lâminas em arco (duas por placa)
    '    float u = fract(a * 2.0) / par;',
    '    if (u < 1.0) {',
    '      float esp = 0.13 * pow(u, 0.6) * (1.0 - smoothstep(0.90, 1.0, u)) * entra * sai;',
    '      k = esp > 0.002 ? 1.0 - abs(r - 0.84) / esp : -1.0;',
    '    }',

    '  } else if (tipo < 5.5) {', // 5 sol do Golden Eclipse
    '    float ap = smoothstep(0.0, 0.55, idade) * sai;',
    '    float R = 0.40 * ap;',
    '    if (r < R) {',
    '      k = min(1.0, (1.0 - r / R) * 1.25);',
    '    } else {',
    '      float tri = pow(abs(cos(a * 37.6991118)), 2.0);',
    '      float rc = (0.52 + 0.26 * tri + 0.16 * ruidoA(fract(a + idade * 0.04), 24.0, sem)) * ap;',
    '      k = min(min((rc - r) / 0.20, 0.60), (r - R) / 0.08);',
    '    }',
    '    fundo = ESCURO;',
    '    fundoA = (1.0 - smoothstep(0.03, 0.06, abs(r - R))) * step(0.05, ap);',
    '    brilho = OURO * 0.14 * ap * pow(max(0.0, 1.0 - r), 2.0);',

    '  } else if (tipo < 6.5) {', // 6 explosão que abre no meio
    '    float fora = 0.70 + 0.26 * ruidoA(a, 13.0, sem);',
    '    float dentro = mix(-0.30, 0.92, smoothstep(0.10, 0.95, t));',
    '    k = min((fora - r) / 0.18, (r - dentro) / 0.22);',
    '    k = min(k, 1.0) - 0.30 * ruidoA(a, 47.0, sem + 2.0) * t;',
    '    teto = mix(1.0, 0.64, smoothstep(0.05, 0.35, t));',

    '  } else if (tipo < 7.5) {', // 7 escudo grego translúcido
    '    float mascara = step(r, 1.02 * smoothstep(0.0, 0.10, idade)) * smoothstep(0.0, 0.12, fim);',
    '    fundo = mix(OURO, CLARO, 0.35);',
    '    fundoA = 0.20 * step(r, 0.95);',
    '    fundoA += 0.16 * step(0.93, abs(cos(a * 25.1327412))) * step(r, 0.64) * step(0.20, r);',
    '    k = max(1.0 - abs(r - 0.66) / 0.030, 1.0 - abs(r - 0.94) / 0.055);',
    '    k = max(k, 1.0 - r / 0.16);',
    '    if (r > 0.70 && r < 0.88) {', // friso de meandro
    '      vec2 g = floor(vec2(fract(a * 14.0) * 6.0, (r - 0.70) / 0.18 * 5.0));',
    '      float lit = 0.0;',
    '      if (g.x < 0.5) lit = 1.0;',
    '      if (g.y > 3.5 && g.x < 4.5) lit = 1.0;',
    '      if (g.x > 3.5 && g.x < 4.5 && g.y > 1.5) lit = 1.0;',
    '      if (g.y > 1.5 && g.y < 2.5 && g.x > 1.5 && g.x < 4.5) lit = 1.0;',
    '      if (g.y < 0.5 && g.x > 1.5) lit = 1.0;',
    '      k = max(k, lit * 0.56);',
    '    }',
    '    opac = 0.92 * mascara;',
    '    fundoA *= mascara;',

    '  } else if (tipo < 8.5) {', // 8 onda correndo no solo
    '    float env = 1.0 - pow(abs(p.x), 1.6);',
    '    float h = -1.0 + 2.0 * env * (0.40 + 0.60 * ruidoS(p.x * 5.0 + sem * 10.0 - idade * 10.0)) * entra * sai;',
    '    k = (h - p.y) / 0.85;',
    '    teto = 0.95;',

    '  } else if (tipo < 9.5) {', // 9 feixes celestiais de fundo
    '    k = (ruidoS(p.x * 4.5 + sem * 10.0 + idade * 0.25) - 0.42) * 2.2 * (1.0 - p.x * p.x);',
    '    teto = 0.55;',
    '    opac = 0.40 * smoothstep(-1.0, -0.55, p.y) * (1.0 - smoothstep(0.6, 1.0, p.y));',
    '    opac *= smoothstep(0.0, 0.35, idade) * smoothstep(0.0, 0.35, fim);',

    '  } else {', // 10 lança de luz (estocada e dash)
    '    float larg = 0.80 * pow(max(0.0, p.x * 0.5 + 0.5), 1.3) * (1.0 - smoothstep(0.72, 1.0, p.x)) * sai;',
    '    k = larg > 0.01 ? 1.0 - abs(p.y) / larg : -1.0;',
    '  }',

    '  vec4 l = lamina(min(k, teto));',
    '  l.a *= opac;',
    '  float al = l.a + fundoA * (1.0 - l.a);',
    '  vec3 pre = l.rgb * l.a + fundo * fundoA * (1.0 - l.a) + brilho;',
    '  gl_FragColor = vec4(min(pre, vec3(1.0)), al) * vE.z;',
    '}'
  ].join('\n');

  var VS_PENA = [
    'uniform float uT;',
    'uniform float uAlt;',
    'uniform float uPiso;',
    'attribute vec4 aVel;',   // xyz, w = velocidade terminal de queda
    'attribute vec4 aVida;',  // nascimento, duração, tipo, semente
    'attribute vec2 aForma;', // tamanho em metros, balanço
    'varying vec4 vF;',
    'varying float vS;',
    'void main(){',
    '  float id = uT - aVida.x;',
    '  float t = id / aVida.y;',
    '  vF = vec4(0.0, 1.0, 1.0, aVida.z);',
    '  vS = 0.0;',
    '  if (t < 0.0 || t >= 1.0) {',
    '    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);',
    '    gl_PointSize = 1.0;',
    '  } else {',
    '    float arr = aVida.z < 0.5 ? 3.2 : 4.5;',
    '    float f = (1.0 - exp(-arr * id)) / arr;',
    '    float fase = aVida.w * 6.2831853;',
    '    vec3 p = position + aVel.xyz * f;',
    '    p.y -= aVel.w * (id - f);',
    '    float solta = smoothstep(0.1, 0.6, id) * aForma.y;',
    '    p.x += sin(id * 3.1 + fase) * solta;',
    '    p.z += cos(id * 2.3 + fase) * solta * 0.5;',
    '    p.y = max(p.y, uPiso + 0.03);',
    '    if (aVida.z < 0.5) {',
    '      float ang = fase + sin(id * 3.1 + fase) * 0.9;',
    '      vF.xy = vec2(cos(ang), sin(ang));',
    '      vF.z = 0.35 + 0.65 * abs(cos(id * 2.7 + fase));',
    '    } else {',
    '      vec2 v = (viewMatrix * vec4(aVel.xyz, 0.0)).xy;',
    '      float m = length(v);',
    '      vF.xy = m > 0.001 ? vec2(v.y, v.x) / m : vec2(1.0, 0.0);',
    '    }',
    '    vS = 1.0 - smoothstep(0.70, 1.0, t);',
    '    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
    '    gl_PointSize = clamp(aForma.x * projectionMatrix[1][1] * uAlt * 0.5 / max(gl_Position.w, 0.01), 2.0, 72.0);',
    '  }',
    '}'
  ].join('\n');

  var FS_PENA = [
    'varying vec4 vF;',
    'varying float vS;',
    'void main(){',
    '  vec2 p = vec2(gl_PointCoord.x * 2.0 - 1.0, 1.0 - gl_PointCoord.y * 2.0);',
    '  vec2 q = vec2(vF.x * p.x - vF.y * p.y, vF.y * p.x + vF.x * p.y);',
    '  if (vF.w < 0.5) {', // pena: curva, recortes nas barbas, haste branca
    '    float y = q.y;',
    '    float x = abs(q.x / vF.z - 0.16 * y * y + 0.05);',
    '    float w = 0.34 * pow(max(0.0, 1.0 - y * y), 0.55) * (0.80 + 0.20 * y);',
    '    w *= (1.0 - 0.22 * step(0.72, fract(y * 3.5 + x * 2.2))) * vS;',
    '    float al = (1.0 - smoothstep(w - 0.07, w, x)) * step(0.01, w);',
    '    vec3 c = mix(CLARO, OURO, smoothstep(0.08, 0.20, x));',
    '    c = mix(c, ESCURO, smoothstep(w * 0.62, w + 0.001, x));',
    '    c = mix(BRANCO, c, smoothstep(0.03, 0.10, x));',
    '    gl_FragColor = vec4(c * al, al);',
    '  } else {', // faísca alongada no sentido do movimento
    '    vec4 l = lamina(1.0 - (abs(q.x) * 3.6 + abs(q.y)) - (1.0 - vS));',
    '    gl_FragColor = vec4(l.rgb * l.a, l.a);',
    '  }',
    '}'
  ].join('\n');

  var VS_FITA = [
    'attribute vec2 aFita;',
    'varying vec2 vU;',
    'void main(){',
    '  vU = aFita;',
    '  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  // A cauda afina em direção ao fio da espada em vez de sumir por
  // transparência: o corte continua nítido até o fim.
  var FS_FITA = [
    'varying vec2 vU;',
    'void main(){',
    '  float corte = 0.92 * vU.x;',
    '  float x = (vU.y - corte) / max(0.02, 1.0 - corte);',
    '  float k = min((1.0 - vU.y) / 0.16, x / 0.62);',
    '  k = min(k, 1.0) - 0.22 * step(0.70, ruido(floor(vU.y * 9.0) + 4.0)) * vU.x;',
    '  vec4 l = lamina(k);',
    '  gl_FragColor = vec4(l.rgb * l.a, l.a);',
    '}'
  ].join('\n');

  // ============================================================
  // CAMADA DE DESENHO
  // ============================================================
  var CLARAO = 0, ANEL = 1, CRATERA = 2, MEIALUA = 3, ARCO = 4, SOL = 5,
      EXPLOSAO = 6, ESCUDO = 7, ONDA = 8, FEIXE = 9, LANCA = 10;
  var PENA = 0, FAISCA = 1;
  var SEMPRE = 10000;
  var Q_FRENTE = [0, 0, 0, 1];
  var Q_CHAO = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2];
  var VAZIO = {};

  function num(v, padrao) { return typeof v === 'number' && isFinite(v) ? v : padrao; }

  function montarCamada(op) {
    var THREE = op.THREE || global.THREE;
    if (!THREE) throw new Error('THREE não encontrado');
    if (!op.scene || !op.raiz) throw new Error('faltou scene ou raiz');

    var cena = op.scene, raiz = op.raiz;
    var piso = num(op.piso, 0);
    var rev = parseInt(THREE.REVISION, 10) || 0;
    var baixo = op.qualidade === 'baixo';
    var fator = baixo ? 0.55 : 1;
    var aj = ATHENA.visual.ajustes;
    var paleta = paletaGLSL(!!op.saidaLinear);

    var rel = 0;       // relógio da camada (segue o dt do jogo)
    var lado = 1;      // 1 = olhando para +x
    var at = null;     // golpe em andamento
    var avisos = {};

    var P = new THREE.Vector3(), PT = new THREE.Vector3(), PB = new THREE.Vector3(),
        PA = new THREE.Vector3(), PC = new THREE.Vector3(), PM = new THREE.Vector3(),
        TELA = new THREE.Vector2(), _q = new THREE.Quaternion(), _e = new THREE.Euler();

    // Aleatório próprio: não consome o Math.random do jogo.
    var semente = 48271;
    function rnd() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
    function rs() { return rnd() * 2 - 1; }

    function avisar(chave, texto) {
      if (avisos[chave]) return;
      avisos[chave] = true;
      if (global.console) global.console.warn('[Athena FX] ' + texto);
    }

    // Aceita Object3D, Vector3/{x,y,z} ou função(out).
    function ler(ref, out) {
      if (!ref) return false;
      if (typeof ref === 'function') {
        var v = ref(out);
        if (v === false) return false;
        if (v && v !== out && typeof v.x === 'number') out.set(v.x, v.y, v.z || 0);
        return true;
      }
      if (ref.isObject3D) { ref.getWorldPosition(out); return true; }
      if (typeof ref.x === 'number') { out.set(ref.x, ref.y, ref.z || 0); return true; }
      return false;
    }

    function quat(x, y, z) {
      _q.setFromEuler(_e.set(x, y, z));
      return [_q.x, _q.y, _q.z, _q.w];
    }

    // ---------- materiais ----------
    var uT = { value: 0 }, uAlt = { value: 720 }, uPiso = { value: piso }, uCarga = { value: 0 };

    function material(vs, fs, uniforms) {
      var m = new THREE.ShaderMaterial({
        uniforms: uniforms,
        vertexShader: vs,
        fragmentShader: paleta + fs,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.CustomBlending,
        blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor
      });
      m.toneMapped = false;
      m.forceSinglePass = true; // evita desenhar frente e verso em dois passes
      return m;
    }

    function dinamico(at_) {
      if (at_.setUsage && THREE.DynamicDrawUsage) at_.setUsage(THREE.DynamicDrawUsage);
      return at_;
    }

    function preparar(obj, ordem) {
      obj.frustumCulled = false;
      obj.renderOrder = ordem;
      obj.visible = false;
      obj.castShadow = false;
      obj.receiveShadow = false;
      if (obj.geometry) obj.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
      cena.add(obj);
      return obj;
    }

    // ---------- pool de placas (1 draw call) ----------
    var NP = 36;
    var geoP = new THREE.InstancedBufferGeometry();
    geoP.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    geoP.setIndex([0, 1, 2, 0, 2, 3]);
    geoP.instanceCount = NP;
    if (rev && rev < 117) geoP.maxInstancedCount = NP;

    function attInst(nome, itens) {
      var b = dinamico(new THREE.InstancedBufferAttribute(new Float32Array(NP * itens), itens));
      geoP.setAttribute(nome, b);
      return b;
    }
    var aCentro = attInst('aCentro', 4), aGiro = attInst('aGiro', 4), aTam = attInst('aTam', 4),
        aVida = attInst('aVida', 4), aVel = attInst('aVel', 4), aExtra = attInst('aExtra', 2);
    var geracao = new Uint32Array(NP), fixa = new Uint8Array(NP), fimPlacas = 0;
    var matP = material(VS_PLACA, FS_PLACA, { uT: uT });
    var malhaP = preparar(new THREE.Mesh(geoP, matP), 20);

    function placa(tipo, o) {
      var v = aVida.array, i = -1, velho = -1, menor = Infinity, k, f;
      for (k = 0; k < NP; k++) {
        f = v[k * 4] + v[k * 4 + 1];
        if (rel >= f) { i = k; break; }
        if (!fixa[k] && f < menor) { menor = f; velho = k; }
      }
      if (i < 0) i = velho;
      if (i < 0) return null;

      var a = i * 4, q = o.q || Q_FRENTE;
      var w0 = num(o.w0, 1), h0 = num(o.h0, w0);
      geracao[i]++;
      fixa[i] = o.fixa ? 1 : 0;
      aCentro.array[a] = o.x; aCentro.array[a + 1] = o.y; aCentro.array[a + 2] = o.z; aCentro.array[a + 3] = o.bill ? 1 : 0;
      aGiro.array[a] = o.bill ? (o.ang || 0) : q[0];
      aGiro.array[a + 1] = q[1]; aGiro.array[a + 2] = q[2]; aGiro.array[a + 3] = q[3];
      aTam.array[a] = w0; aTam.array[a + 1] = h0;
      aTam.array[a + 2] = num(o.w1, w0); aTam.array[a + 3] = num(o.h1, num(o.w1, h0));
      v[a] = rel + (o.atraso || 0); v[a + 1] = o.dur; v[a + 2] = tipo; v[a + 3] = rnd();
      aVel.array[a] = o.vx || 0; aVel.array[a + 1] = o.vy || 0; aVel.array[a + 2] = o.vz || 0; aVel.array[a + 3] = o.giro || 0;
      aExtra.array[i * 2] = num(o.par, 0); aExtra.array[i * 2 + 1] = num(o.forca, 1);
      aCentro.needsUpdate = aGiro.needsUpdate = aTam.needsUpdate = true;
      aVida.needsUpdate = aVel.needsUpdate = aExtra.needsUpdate = true;
      fimPlacas = Math.max(fimPlacas, v[a] + v[a + 1]);
      return { i: i, g: geracao[i] };
    }

    function viva(h) {
      if (!h || geracao[h.i] !== h.g) return false;
      return rel < aVida.array[h.i * 4] + aVida.array[h.i * 4 + 1];
    }
    function mover(h, x, y, z) {
      if (!viva(h)) return;
      var a = h.i * 4;
      aCentro.array[a] = x; aCentro.array[a + 1] = y; aCentro.array[a + 2] = z;
      aCentro.needsUpdate = true;
    }
    function encerrar(h, seg) {
      if (!viva(h)) return;
      var a = h.i * 4, v = aVida.array, idade = rel - v[a];
      if (idade <= 0) { v[a] = -10; v[a + 1] = 1; }
      else v[a + 1] = Math.min(v[a + 1], idade + seg);
      fixa[h.i] = 0;
      aVida.needsUpdate = true;
      // recalcula o fim para a malha poder voltar a dormir
      fimPlacas = 0;
      for (var k = 0; k < NP; k++) fimPlacas = Math.max(fimPlacas, v[k * 4] + v[k * 4 + 1]);
    }

    // ---------- pool de penas e faíscas (1 draw call) ----------
    var NF = baixo ? 96 : 192;
    var geoF = new THREE.BufferGeometry();
    function attPonto(nome, itens) {
      var b = dinamico(new THREE.BufferAttribute(new Float32Array(NF * itens), itens));
      geoF.setAttribute(nome, b);
      return b;
    }
    var fPos = attPonto('position', 3), fVel = attPonto('aVel', 4),
        fVida = attPonto('aVida', 4), fForma = attPonto('aForma', 2);
    var cursor = 0, fimPenas = 0;
    var matF = material(VS_PENA, FS_PENA, { uT: uT, uAlt: uAlt, uPiso: uPiso });
    var malhaF = preparar(new THREE.Points(geoF, matF), 22);

    function soltar(tipo, n, x, y, z, o) {
      o = o || VAZIO;
      if (tipo === PENA) {
        if (aj.penas <= 0) return;
        n *= aj.penas;
      }
      n = Math.min(48, Math.max(1, Math.round(n * fator)));
      var ra = o.raio || 0, ry = num(o.raioY, ra), esp = o.espalha || 0;
      for (var c = 0; c < n; c++) {
        var i = cursor, a = i * 4, v = 0.6 + 0.4 * rnd();
        cursor = (cursor + 1) % NF;
        fPos.array[i * 3] = x + rs() * ra;
        fPos.array[i * 3 + 1] = Math.max(piso + 0.04, y + rs() * ry);
        fPos.array[i * 3 + 2] = z + rs() * ra * 0.6;
        fVel.array[a] = (o.vx || 0) * v + rs() * esp;
        fVel.array[a + 1] = (o.vy || 0) * v + rs() * esp;
        fVel.array[a + 2] = (o.vz || 0) * v + rs() * esp * 0.5;
        fVel.array[a + 3] = num(o.queda, tipo === PENA ? 0.55 : 2.4);
        fVida.array[a] = rel + rnd() * (o.atraso || 0);
        fVida.array[a + 1] = (o.dur || (tipo === PENA ? 1.1 : 0.32)) * (0.75 + 0.5 * rnd());
        fVida.array[a + 2] = tipo;
        fVida.array[a + 3] = rnd();
        fForma.array[i * 2] = (o.tam || (tipo === PENA ? 0.17 : 0.11)) * (0.75 + 0.5 * rnd());
        fForma.array[i * 2 + 1] = tipo === PENA ? 0.16 : 0;
        fimPenas = Math.max(fimPenas, fVida.array[a] + fVida.array[a + 1]);
      }
      fPos.needsUpdate = fVel.needsUpdate = fVida.needsUpdate = fForma.needsUpdate = true;
    }

    // ---------- rastro da espada / greva (1 draw call) ----------
    var FA = 24, SUB = 3, FC = (FA - 1) * SUB + 1;
    var amostra = new Float32Array(FA * 6), amostraT = new Float32Array(FA), nAm = 0;
    var geoR = new THREE.BufferGeometry();
    var rPos = dinamico(new THREE.BufferAttribute(new Float32Array(FC * 6), 3));
    var rUV = dinamico(new THREE.BufferAttribute(new Float32Array(FC * 4), 2));
    geoR.setAttribute('position', rPos);
    geoR.setAttribute('aFita', rUV);
    (function () {
      var idx = [], c;
      for (c = 0; c < FC - 1; c++) idx.push(c * 2, c * 2 + 1, c * 2 + 2, c * 2 + 1, c * 2 + 3, c * 2 + 2);
      geoR.setIndex(idx);
    })();
    var malhaR = preparar(new THREE.Mesh(geoR, material(VS_FITA, FS_FITA, {})), 21);

    function curva(a, b, c, d, t) {
      return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    }

    function atualizarFita(ligada, pe, largura, vida, dt) {
      if (ligada && dt > 0) {
        var temPonta = ler(pe ? op.peDireito : op.espadaPonta, PT);
        var temBase = ler(pe ? op.joelhoDireito : op.espadaBase, PB);
        if (temPonta && temBase) {
          amostra.copyWithin(6, 0, (FA - 1) * 6);
          amostraT.copyWithin(1, 0, FA - 1);
          amostra[0] = PT.x; amostra[1] = PT.y; amostra[2] = PT.z;
          amostra[3] = PB.x; amostra[4] = PB.y; amostra[5] = PB.z;
          amostraT[0] = rel;
          nAm = Math.min(FA, nAm + 1);
        } else {
          avisar(pe ? 'pe' : 'espada', pe ? 'peDireito/joelhoDireito não ligados: chute sem rastro.'
                                          : 'espadaPonta/espadaBase não ligadas: espada sem rastro.');
        }
      }
      while (nAm > 0 && rel - amostraT[nAm - 1] > vida) nAm--;
      if (nAm < 2) { malhaR.visible = false; return; }

      var col = 0, pos = rPos.array, uv = rUV.array;
      for (var i = 0; i < nAm - 1; i++) {
        var a = Math.max(i - 1, 0) * 6, b = i * 6, c = (i + 1) * 6, d = Math.min(i + 2, nAm - 1) * 6;
        var passos = i === nAm - 2 ? SUB + 1 : SUB;
        for (var s = 0; s < passos; s++) {
          var f = s / SUB;
          for (var e = 0; e < 3; e++) {
            var pt = curva(amostra[a + e], amostra[b + e], amostra[c + e], amostra[d + e], f);
            var bs = curva(amostra[a + 3 + e], amostra[b + 3 + e], amostra[c + 3 + e], amostra[d + 3 + e], f);
            pos[col * 6 + e] = pt;
            pos[col * 6 + 3 + e] = pt + (bs - pt) * largura;
          }
          var id = (rel - (amostraT[i] + (amostraT[i + 1] - amostraT[i]) * f)) / vida;
          id = Math.max(0, Math.min(1, id));
          uv[col * 4] = id; uv[col * 4 + 1] = 1;
          uv[col * 4 + 2] = id; uv[col * 4 + 3] = 0;
          col++;
        }
      }
      geoR.setDrawRange(0, (col - 1) * 6);
      rPos.needsUpdate = rUV.needsUpdate = true;
      malhaR.visible = true;
    }

    // ---------- imagens residuais do dash (pose real) ----------
    // Mesma geometria do corpo, com uma cópia congelada das
    // matrizes dos ossos. Não clona modelo nem mexe no rig.
    var ecos = [], proxEco = 0, ECO_VIDA = 0.26;
    function semAtualizar() {}

    function prepararEcos() {
      if (aj.imagensResiduais <= 0) return;
      var malhas = op.malhasCorpo ? op.malhasCorpo.slice() : [];
      if (!malhas.length) raiz.traverse(function (o) { if (o.isSkinnedMesh && o.skeleton) malhas.push(o); });
      malhas.sort(function (a, b) {
        return b.geometry.attributes.position.count - a.geometry.attributes.position.count;
      });
      malhas = malhas.slice(0, baixo ? 1 : 2);
      if (!malhas.length) { avisar('ecos', 'nenhum SkinnedMesh na raiz: dash sem imagens residuais.'); return; }
      for (var n = 0; n < (baixo ? 2 : 3); n++) {
        var mat = new THREE.MeshBasicMaterial({ color: ATHENA.cores.dash, transparent: true, opacity: 0, depthWrite: true });
        mat.toneMapped = false;
        mat.fog = false;
        if (rev && rev < 129) mat.skinning = true;
        var partes = malhas.map(function (m) {
          var esq = new THREE.Skeleton(m.skeleton.bones, m.skeleton.boneInverses);
          esq.update = semAtualizar; // congela: só atualiza na captura
          var g = new THREE.SkinnedMesh(m.geometry, mat);
          g.bindMode = m.bindMode;
          g.bind(esq, m.bindMatrix);
          g.matrixAutoUpdate = false;
          g.frustumCulled = false;
          g.renderOrder = 19;
          g.visible = false;
          g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
          cena.add(g);
          return { malha: g, esq: esq, origem: m };
        });
        ecos.push({ mat: mat, partes: partes, nasc: -10, x: 0, ligado: false });
      }
    }

    function capturarEco() {
      if (!ecos.length) return;
      var e = ecos[proxEco];
      proxEco = (proxEco + 1) % ecos.length;
      e.partes.forEach(function (p) {
        THREE.Skeleton.prototype.update.call(p.esq);
        p.malha.matrix.copy(p.origem.matrixWorld);
        p.malha.matrixWorldNeedsUpdate = true;
      });
      e.nasc = rel; e.x = P.x; e.ligado = true;
    }

    function atualizarEcos() {
      for (var n = 0; n < ecos.length; n++) {
        var e = ecos[n];
        if (!e.ligado) continue;
        var q = (rel - e.nasc) / ECO_VIDA;
        // só aparece depois que ela já saiu de cima: não cobre o rosto
        var longe = Math.max(0, Math.min(1, (Math.abs(P.x - e.x) - 0.25) / 0.35));
        var op_ = q >= 1 ? 0 : 0.62 * (1 - q * q) * longe * Math.min(1, aj.imagensResiduais);
        if (q >= 1) e.ligado = false;
        e.mat.opacity = op_;
        for (var k = 0; k < e.partes.length; k++) e.partes[k].malha.visible = op_ > 0.02;
      }
    }

    // ---------- acabamento do corpo ----------
    // Contorno dourado escuro, luz quente vinda de cima e sombra
    // por baixo. Separa do cenário sem borda branca. Reversível.
    var pintados = [];
    function acabamento(obj, forca) {
      if (!obj || !obj.traverse || aj.acabamento <= 0) return;
      var uForca = { value: Math.min(1, forca * aj.acabamento) };
      obj.traverse(function (o) {
        if (!o.isMesh || !o.material) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
          if (!m || !(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
          if (pintados.some(function (p) { return p.m === m; })) return;
          var antes = m.onBeforeCompile, chave = m.customProgramCacheKey;
          pintados.push({ m: m, antes: antes, chave: chave });
          m.onBeforeCompile = function (sh, r) {
            if (antes) antes.call(m, sh, r);
            var alvo = '#include <dithering_fragment>';
            if (sh.fragmentShader.indexOf(alvo) < 0) return;
            sh.uniforms.uAthCarga = uCarga;
            sh.uniforms.uAthForca = uForca;
            sh.fragmentShader = 'uniform float uAthCarga;\nuniform float uAthForca;\n' +
              sh.fragmentShader.replace(alvo, alvo + '\n' + [
                '{',
                '  vec3 athN = normalize(normal);',
                '  float athF = pow(1.0 - clamp(dot(athN, normalize(vViewPosition)), 0.0, 1.0), 3.0);',
                '  float athC = athN.y * 0.5 + 0.5;',
                '  vec3 athO = ' + corGLSL(ATHENA.cores.fx, !!op.saidaLinear) + ';',
                '  vec3 athB = gl_FragColor.rgb;',
                '  athB *= 1.0 - 0.16 * (1.0 - athC) * uAthForca;',
                '  athB += athO * smoothstep(0.16, 0.42, athF) * (1.0 - smoothstep(0.45, 0.75, athF)) * athC * 0.20 * uAthForca;',
                '  athB = mix(athB, athB * vec3(0.42, 0.32, 0.18), smoothstep(0.55, 0.92, athF) * uAthForca);',
                '  athB += athO * athF * 0.42 * uAthCarga;',
                '  gl_FragColor.rgb = min(athB, vec3(1.0));',
                '}'
              ].join('\n'));
          };
          m.customProgramCacheKey = function () { return (chave ? chave.call(m) : '') + '|athena-acabamento'; };
          m.needsUpdate = true;
        });
      });
    }

    function tirarAcabamento() {
      pintados.forEach(function (p) {
        p.m.onBeforeCompile = p.antes || function () {};
        if (p.chave) p.m.customProgramCacheKey = p.chave;
        p.m.needsUpdate = true;
      });
      pintados.length = 0;
    }

    // ---------- peças prontas ----------
    function clarao(x, y, z, tam, dur, raios, atraso) {
      tam *= aj.clarao;
      return placa(CLARAO, { x: x, y: y, z: z, bill: true, ang: rnd() * 3.14, w0: tam * 0.55, w1: tam, dur: dur, par: raios || 6, atraso: atraso });
    }
    function anelChao(x, z, r0, r1, dur, esp, atraso) {
      return placa(ANEL, { x: x, y: piso + 0.03, z: z, q: Q_CHAO, w0: r0, w1: r1, dur: dur, par: esp, atraso: atraso });
    }
    function anelFrente(x, y, z, r0, r1, dur, esp) {
      return placa(ANEL, { x: x, y: y, z: z, bill: true, w0: r0, w1: r1, dur: dur, par: esp });
    }
    function feixe(x, z, larg, alt, dur, forca) {
      return placa(FEIXE, { x: x, y: piso + alt, z: z, w0: larg, h0: alt, dur: dur, forca: num(forca, 1), fixa: dur >= SEMPRE });
    }
    function ondaSolo(x, z, sentido, dist, dur, alt) {
      placa(ONDA, { x: x, y: piso + alt, z: z, w0: 0.45 * sentido, h0: alt * 0.7, w1: 0.95 * sentido, h1: alt, dur: dur, vx: sentido * dist / dur });
    }

    function lerPonta() {
      if (!ler(op.espadaPonta, PT)) PT.set(P.x + lado * 0.9, P.y + 1.2, P.z);
      return PT;
    }
    function lerAlvo(ref) {
      if (!ler(ref, PA) && !ler(at && at.alvo, PA) && !ler(op.oponente, PA)) PA.set(P.x + lado * 2.2, piso, P.z);
      return PA;
    }

    // ---------- roteiros dos golpes ----------
    // "em" está em segundos e sai sempre dos valores da ficha.
    function roteiroDe(id, d) {
      var r = [];
      function em(seg, faz) { r.push({ em: seg, faz: faz }); }

      if (id === 'medio') {
        em(d.a0 * d.dur, function () {
          lerPonta();
          soltar(PENA, 4, PT.x, PT.y, PT.z, { vx: lado * 1.6, vy: -0.6, espalha: 0.7, dur: 0.9 });
        });
      } else if (id === 'pesado') {
        em(d.a0 * d.dur, function () {
          lerPonta();
          placa(LANCA, { x: PT.x - lado * 0.15, y: PT.y, z: PT.z - 0.05, w0: 0.45 * lado, h0: 0.10, w1: 0.95 * lado, h1: 0.16, dur: 0.20, vx: lado * 2.2 });
          clarao(PT.x + lado * 0.12, PT.y, PT.z + 0.05, 0.42, 0.16, 4);
          anelChao(P.x + lado * 0.3, P.z, 0.15, 0.75, 0.26, 0.12);
        });
      } else if (id === 'baixo') {
        em(d.a0 * d.dur, function () {
          placa(ARCO, { x: P.x + lado * 0.15, y: piso + 0.05, z: P.z, q: Q_CHAO, w0: 0.85 * lado, h0: 0.85, w1: 1.30 * lado, h1: 1.30, dur: 0.28, giro: 13, par: 0.62 });
          soltar(FAISCA, 6, P.x + lado * 0.8, piso + 0.08, P.z, { raio: 0.3, raioY: 0.03, vx: lado * 3.0, vy: 0.9, espalha: 0.6 });
        });
      } else if (id === 'aereo') {
        em(d.a0 * d.dur, function () {
          lerPonta();
          clarao(PT.x, PT.y, PT.z + 0.05, 0.28, 0.13, 4);
        });
      } else if (id === 'chute') {
        em(d.a0 * d.dur, function () {
          if (!ler(op.peDireito, PM)) PM.set(P.x + lado * 0.8, P.y + 1.4, P.z);
          soltar(PENA, 3, PM.x, PM.y, PM.z, { vx: lado * 1.2, vy: 1.0, espalha: 0.5, dur: 0.8 });
        });

      } else if (id === 'goldenSlash') {
        em(d.spawnU * d.dur, function (g) {
          var x = P.x + lado * 0.9, y = P.y + 1.35;
          if (ler(g.proj, PM)) { x = PM.x; y = PM.y; }
          g.ox = x; g.oy = y; g.oz = P.z;
          g.vel = d.reach / ((d.a1 - d.spawnU) * d.dur);
          g.onda = placa(MEIALUA, { x: x, y: y, z: P.z, w0: 0.80 * lado, h0: 0.95, dur: SEMPRE, fixa: true });
          g.presas.push(g.onda);
          clarao(x, y, P.z + 0.05, 0.55, 0.16, 6);
          anelChao(P.x, P.z, 0.2, 1.0, 0.30, 0.12);
          soltar(PENA, 8, x, y, P.z, { raio: 0.25, vx: lado * 3.2, vy: 0.6, espalha: 1.0 });
        });
        em(d.a1 * d.dur, function (g) { encerrar(g.onda, 0.14); });

      } else if (id === 'firmamentFall') {
        em(d.spawnU * d.dur, function () {
          lerPonta();
          var x = PT.x, z = PT.z, R = d.reach * 0.5;
          placa(CRATERA, { x: x, y: piso + 0.02, z: z, q: Q_CHAO, w0: R * 0.8, w1: R, dur: 1.15 });
          clarao(x, piso + 0.35, z + 0.08, 0.95, 0.20, 8);
          anelChao(x, z, 0.3, R, 0.42, 0.14);
          anelChao(x, z, 0.2, R * 0.72, 0.44, 0.10, 0.09);
          ondaSolo(x + lado * 0.4, z, lado, d.reach * 0.75, 0.46, 0.42);
          ondaSolo(x - lado * 0.4, z, -lado, d.reach * 0.32, 0.36, 0.26);
          soltar(PENA, 16, x, piso + 0.15, z, { raio: 0.5, raioY: 0.05, vy: 4.6, espalha: 1.3, dur: 1.3 });
          soltar(FAISCA, 14, x, piso + 0.1, z, { raio: 0.2, vy: 5.0, espalha: 3.0, dur: 0.42 });
        });
        em(d.a1 * d.dur, function () { // espada sai limpa do chão
          lerPonta();
          soltar(FAISCA, 5, PT.x, piso + 0.1, PT.z, { vy: 2.4, espalha: 0.8 });
          soltar(PENA, 2, PT.x, piso + 0.2, PT.z, { vy: 1.4, espalha: 0.4, dur: 0.8 });
        });

      } else if (id === 'aegisStorm') {
        em(d.spawnU * d.dur, function (g) {
          var dur = (d.a1 - d.spawnU) * d.dur;
          // raio, altura, inclinação, giro, espelho
          var camadas = [[1.15, 0.50, 0.26, 12, 1], [1.75, 1.12, -0.32, 10, -1], [2.35, 1.72, 0.22, 14, 1]];
          if (baixo) camadas.splice(1, 1);
          g.voltas = camadas.map(function (c) {
            var h = placa(ARCO, {
              x: P.x, y: P.y + c[1], z: P.z, q: quat(-Math.PI / 2 + c[2], 0, c[2] * 0.5),
              w0: c[0] * 0.5 * c[4], h0: c[0] * 0.5, w1: c[0] * c[4], h1: c[0],
              dur: dur, giro: c[3], par: 0.78, fixa: true
            });
            g.presas.push(h);
            return { h: h, y: c[1] };
          });
          anelChao(P.x, P.z, 0.4, d.reach * 0.92, 0.36, 0.13);
          soltar(PENA, 8, P.x, P.y + 1.0, P.z, { raio: 0.7, espalha: 2.4, vy: 0.8 });
        });
        em((d.spawnU + (d.a1 - d.spawnU) * 0.5) * d.dur, function () {
          anelChao(P.x, P.z, 0.4, d.reach * 0.92, 0.36, 0.10);
        });

      } else if (id === 'goldenEclipse') {
        em(0.20, function () { lerPonta(); clarao(PT.x, PT.y, PT.z + 0.05, 0.40, 0.22, 4); });
        em(0.32, function (g) {
          g.sol = placa(SOL, { x: P.x, y: P.y + 1.75, z: P.z - 1.2, bill: true, w0: 2.35 * aj.explosao, dur: SEMPRE, fixa: true });
          g.presas.push(g.sol);
          anelChao(P.x, P.z, 0.3, 1.7, 0.6, 0.08);
        });

      } else if (id === 'celestialOwlDawn') {
        em(0.05, function () { lerPonta(); clarao(PT.x, PT.y, PT.z + 0.05, 0.46, 0.24, 4); });
        em(0.15, function (g) {
          lerAlvo();
          g.feixe = feixe(PA.x, PA.z - 1.3, 2.4, 3.2, SEMPRE);
          g.presas.push(g.feixe);
        });
        em(0.30, function () { // marca no chão do tamanho da coruja
          lerAlvo();
          anelChao(PA.x, PA.z, 0.4, 2.4, 1.60, 0.07);
        });
        em(0.70, function () {
          if (!op.coruja || op.coruja.visible === false) {
            avisar('coruja', 'athena-coruja.glb não está visível no Celestial Owl Dawn. O modelo é obrigatório.');
          }
        });
        em(1.90, function (g) { explodirCoruja(g); });

      } else if (id === 'entrada') {
        em(0.0, function (g) { g.feixe = feixe(P.x, P.z - 1.4, 2.0, 3.0, 2.75); });
        em(2.35, function () { // pouso
          anelChao(P.x, P.z, 0.3, 1.9, 0.46, 0.12);
          anelChao(P.x, P.z, 0.2, 1.2, 0.46, 0.08, 0.10);
          soltar(PENA, 14, P.x, piso + 0.15, P.z, { raio: 0.7, raioY: 0.05, vy: 2.4, espalha: 1.6, dur: 1.2 });
          soltar(FAISCA, 8, P.x, piso + 0.08, P.z, { raio: 0.4, raioY: 0.02, vy: 1.6, espalha: 2.4 });
        });
        em(3.05, function () { // pégaso decola atrás dela
          posPegaso();
          anelChao(PC.x, PC.z - 0.5, 0.3, 1.5, 0.40, 0.09);
        });
        em(3.72, function () { // pégaso some em luz, sempre ao fundo
          posPegaso();
          clarao(PC.x, PC.y + 0.4, Math.min(PC.z, P.z - 0.9), 1.25, 0.30, 8);
          soltar(PENA, 14, PC.x, PC.y + 0.4, Math.min(PC.z, P.z - 0.9), { raio: 0.7, espalha: 1.7, vy: 0.6, dur: 1.3 });
          soltar(FAISCA, 10, PC.x, PC.y + 0.4, Math.min(PC.z, P.z - 0.9), { raio: 0.5, espalha: 3.0, dur: 0.45 });
        });
        em(3.90, function () { // brilho na espada erguida
          lerPonta();
          clarao(PT.x, PT.y, PT.z + 0.05, 0.50, 0.30, 4);
          soltar(PENA, 4, PT.x, PT.y, PT.z, { espalha: 0.7, dur: 1.0 });
        });
        em(4.25, function () { anelChao(P.x, P.z, 0.25, 1.05, 0.34, 0.09); });
      }
      return r;
    }

    function posPegaso() {
      if (!ler(op.pegaso, PC)) PC.set(P.x, P.y + 0.6, P.z - 0.9);
      return PC;
    }

    // Emissão contínua enquanto o golpe dura.
    function continuo(g, dt) {
      if (dt <= 0) return;
      g.acum += dt;
      var x, y;
      if (g.id === 'goldenSlash' && viva(g.onda)) {
        if (ler(g.proj, PM)) { g.ox = PM.x; g.oy = PM.y; g.oz = PM.z; }
        else g.ox += lado * g.vel * dt;
        mover(g.onda, g.ox, g.oy, g.oz);
        if (g.acum >= 0.05) {
          g.acum = 0;
          soltar(PENA, 2, g.ox - lado * 0.3, g.oy, g.oz, { raio: 0.2, raioY: 0.6, vx: lado * 1.8, espalha: 0.5, dur: 0.9 });
        }
      } else if (g.id === 'aegisStorm' && g.voltas) {
        g.voltas.forEach(function (v) { mover(v.h, P.x, P.y + v.y, P.z); });
        if (g.acum >= 0.07 && g.t < g.d.a1 * g.dur) {
          g.acum = 0;
          var a = g.t * 11;
          x = Math.cos(a); y = Math.sin(a);
          soltar(PENA, 1, P.x + x * 1.5, P.y + 0.6 + rnd() * 1.2, P.z + y * 1.5, { vx: -y * 3.4 + x * 1.6, vz: x * 3.4, dur: 0.9 });
        }
      } else if (g.id === 'goldenEclipse' && viva(g.sol)) {
        mover(g.sol, P.x, P.y + 1.75, P.z - 1.2);
        if (g.acum >= 0.13) {
          g.acum = 0;
          soltar(PENA, 1, P.x + rs() * 1.7, P.y + 3.1, P.z - 0.8, { espalha: 0.3, dur: 1.5 });
        }
      } else if (g.id === 'celestialOwlDawn' && g.t >= 0.30 && g.t < 1.90 && !g.explodiu) {
        if (g.acum >= 0.06) {
          g.acum = 0;
          lerAlvo();
          if (!ler(op.coruja, PC)) PC.set(PA.x, piso + 6 - 4.2 * ((g.t - 0.30) / 1.60), PA.z);
          soltar(PENA, 2, PC.x, PC.y, PC.z, { raio: 1.6, raioY: 0.4, espalha: 0.5, dur: 1.6, tam: 0.24, queda: 0.8 });
        }
      } else if (g.id === 'entrada') {
        if (g.t >= 0.20 && g.t < 2.35 && g.acum >= 0.08) {
          g.acum = 0;
          posPegaso();
          soltar(PENA, 1, PC.x + (rnd() < 0.5 ? -1 : 1) * (0.7 + rnd() * 0.8), PC.y + 0.5, PC.z - 0.2, { vy: 0.8, espalha: 0.4, dur: 1.4 });
          soltar(FAISCA, 1, PC.x, PC.y + 0.3, PC.z - 0.4, { raio: 0.8, vy: 2.0, espalha: 0.3, dur: 0.45, queda: 0.4 });
        } else if (g.t >= 3.05 && g.t < 3.72 && g.acum >= 0.06) {
          g.acum = 0;
          posPegaso();
          soltar(FAISCA, 2, PC.x, PC.y + 0.2, PC.z - 0.2, { raio: 0.7, vy: -1.4, espalha: 0.5, dur: 0.5, queda: 0.4 });
          soltar(PENA, 1, PC.x, PC.y + 0.2, PC.z - 0.2, { raio: 0.9, espalha: 0.5, dur: 1.2 });
        }
      } else if (g.fitaLigada && g.acum >= (g.d.power >= 0.8 ? 0.05 : 0.08)) {
        // penas se soltando do fio nos básicos
        g.acum = 0;
        if (ler(g.d.anchor === 'footR' ? op.peDireito : op.espadaPonta, PM)) {
          soltar(PENA, 1, PM.x, PM.y, PM.z, { vx: lado * 0.9, espalha: 0.5, dur: 0.85, tam: 0.15 });
        }
      }
    }

    // ---------- explosões dos ultimates ----------
    // A explosão grande fica ATRÁS dos lutadores e abre no meio:
    // cobre metade da arena sem apagar a silhueta de ninguém.
    function explodirEclipse(g, ref) {
      if (g) {
        if (g.explodiu) return;
        g.explodiu = true;
        encerrar(g.sol, 0.16);
      }
      var temPonto = ler(ref, PM);
      lerAlvo(temPonto ? VAZIO : null);
      if (!temPonto) PM.set(PA.x, piso + 1.15, PA.z);
      var e = aj.explosao, meio = P.x + lado * 3.0;
      placa(EXPLOSAO, { x: meio, y: piso + 1.5, z: P.z - 1.0, bill: true, w0: 0.9 * e, h0: 0.9 * e, w1: 3.9 * e, h1: 3.0 * e, dur: 0.66 });
      clarao(PM.x, PM.y, PM.z + 0.05, 1.10, 0.20, 8);
      anelChao(meio, P.z, 0.5, 3.6, 0.55, 0.10);
      ondaSolo(P.x + lado * 1.0, P.z - 0.2, lado, 4.6, 0.52, 0.55);
      soltar(PENA, 14, PM.x, PM.y, PM.z, { raio: 0.4, vx: lado * 4.2, vy: 1.6, espalha: 2.2, dur: 1.3 });
      soltar(PENA, 20, meio, piso + 3.2, P.z - 0.3, { raio: 2.6, raioY: 0.5, espalha: 0.3, atraso: 0.7, dur: 1.8 });
      soltar(FAISCA, 16, PM.x, PM.y, PM.z, { vx: lado * 5.0, espalha: 3.4, dur: 0.45 });
    }

    function explodirCoruja(g, ref) {
      if (g) {
        if (g.explodiu) return;
        g.explodiu = true;
        encerrar(g.feixe, 0.35);
      }
      if (ler(ref, PM)) PA.set(PM.x, piso, PM.z); else lerAlvo();
      var e = aj.explosao;
      placa(EXPLOSAO, { x: PA.x, y: piso + 1.6, z: PA.z - 0.9, bill: true, w0: 1.0 * e, w1: 3.1 * e, dur: 0.62 });
      clarao(PA.x, piso + 1.1, PA.z + 0.05, 1.30, 0.22, 8);
      anelChao(PA.x, PA.z, 0.4, 3.2, 0.50, 0.12);
      anelChao(PA.x, PA.z, 0.3, 2.2, 0.52, 0.08, 0.10);
      soltar(PENA, 26, PA.x, piso + 1.4, PA.z, { raio: 0.7, vy: 2.6, espalha: 3.6, dur: 1.6, tam: 0.21 });
      soltar(PENA, 10, PA.x, piso + 3.6, PA.z, { raio: 1.8, raioY: 0.4, espalha: 0.3, atraso: 0.6, dur: 1.8 });
      soltar(FAISCA, 16, PA.x, piso + 1.0, PA.z, { vy: 2.0, espalha: 4.6, dur: 0.45 });
    }

    // ---------- controle ----------
    function dados(id) {
      return ATHENA.basicos[id] || ATHENA.especiais[id] || ATHENA.ultimates[id] || (id === 'entrada' ? ATHENA.entrada : null);
    }

    function soltarPresas() {
      if (!at) return;
      at.presas.forEach(function (h) { encerrar(h, 0.12); });
      at.presas.length = 0;
    }

    var roteiros = {}, escudo = null, vit = false, vitFeixe = null, vitT = 0,
        cargaAlvo = 0, cargaT = 0, dashAt = null, fitaCfg = { pe: false, larg: 0.5, vida: 0.14 };

    function iniciar(id, ctx) {
      var d = dados(id);
      if (!d) { avisar('id-' + id, 'golpe desconhecido: ' + id); return false; }
      ctx = ctx || VAZIO;
      soltarPresas();
      if (ctx.dir) lado = ctx.dir < 0 ? -1 : 1;
      ler(raiz, P);
      nAm = 0;
      if (!roteiros[id]) roteiros[id] = roteiroDe(id, d);
      at = {
        id: id, d: d, t: 0, dur: d.cineDur || d.dur, passo: 0, rot: roteiros[id],
        alvo: ctx.alvo || null, proj: ctx.projetil || null,
        presas: [], acum: 0, explodiu: false, fitaLigada: false
      };
      if (d.trailW) {
        fitaCfg.pe = d.anchor === 'footR';
        fitaCfg.larg = Math.min(1, (d.trailW / 0.16) * 0.62);
        fitaCfg.vida = 0.11 + 0.06 * num(d.power, 1);
      }
      return true;
    }

    function janelaFita(g) {
      if (!g.d.trailW) return false;
      if (g.d.cineDur) return g.t < 0.45; // erguendo a espada
      var u = g.t / g.dur, j = ATHENA.visual.janelaRastro[g.id];
      return j ? (u >= j[0] && u <= j[1]) : (u >= g.d.a0 - 0.06 && u <= g.d.a1);
    }

    function impacto(id, ponto) {
      ler(raiz, P);
      var g = at && at.id === id ? at : null;
      if (id === 'goldenEclipse') { explodirEclipse(g, ponto); return; }
      if (id === 'celestialOwlDawn') { explodirCoruja(g, ponto); return; }
      var d = dados(id), f = d ? num(d.power, 0.8) : 0.8;
      if (!ler(ponto, PM)) { lerAlvo(); PM.set(PA.x, piso + 1.15, PA.z); }
      var x = PM.x, y = PM.y, z = PM.z;
      if (ATHENA.especiais[id]) {
        if (id === 'goldenSlash' && g) encerrar(g.onda, 0.06);
        clarao(x, y, z + 0.08, 0.95, 0.20, 8);
        anelFrente(x, y, z, 0.25, 1.15, 0.30, 0.13);
        soltar(PENA, 12, x, y, z, { raio: 0.2, vx: lado * 3.6, vy: 1.4, espalha: 1.8, dur: 1.1 });
        soltar(FAISCA, 12, x, y, z, { vx: lado * 4.6, espalha: 3.0, dur: 0.38 });
        return;
      }
      clarao(x, y, z + 0.08, 0.26 + 0.46 * f, 0.11 + 0.07 * f, f >= 0.95 ? 8 : 6);
      if (f >= 0.85) anelFrente(x, y, z, 0.15, 0.42 + 0.40 * f, 0.22, 0.13);
      soltar(FAISCA, 3 + 7 * f, x, y, z, { vx: lado * (2.4 + 2.6 * f), vy: id === 'aereo' ? -1.2 : 0.5, espalha: 1.4 + 1.2 * f });
      soltar(PENA, 1 + 5 * f * f, x, y, z, { vx: lado * 1.8, vy: 0.8, espalha: 0.9, dur: 0.95 });
    }

    function agarrao(fase, ponto) {
      ler(raiz, P);
      if (fase === 'cravar') {
        if (!ler(ponto, PM)) PM.copy(lerPonta());
        placa(CRATERA, { x: PM.x, y: piso + 0.02, z: PM.z, q: Q_CHAO, w0: 0.75, w1: 1.05, dur: 1.0 });
        clarao(PM.x, piso + 0.2, PM.z + 0.05, 0.50, 0.16, 6);
        ondaSolo(PM.x, PM.z, lado, 1.3, 0.26, 0.24);
        soltar(FAISCA, 7, PM.x, piso + 0.08, PM.z, { vy: 3.0, espalha: 1.6 });
      } else if (fase === 'prender') {
        lerAlvo(ponto);
        anelChao(PA.x, PA.z, 0.95, 0.62, 0.55, 0.13);
        for (var i = 0; i < 3; i++) { // anéis finos subindo pelo corpo preso
          placa(ANEL, { x: PA.x, y: piso + 0.08, z: PA.z, q: Q_CHAO, w0: 0.62, w1: 0.50, dur: 0.50, vy: 3.5, par: 0.13, atraso: i * 0.13 });
        }
        soltar(PENA, 6, PA.x, piso + 0.2, PA.z, { raio: 0.5, raioY: 0.1, vy: 3.2, espalha: 0.3, dur: 0.9 });
      } else if (fase === 'chute') {
        if (!ler(ponto, PM)) { lerAlvo(); PM.set(PA.x, piso + 1.2, PA.z); }
        clarao(PM.x, PM.y, PM.z + 0.08, 0.80, 0.18, 8);
        anelFrente(PM.x, PM.y, PM.z, 0.2, 0.95, 0.26, 0.13);
        soltar(PENA, 10, PM.x, PM.y, PM.z, { vx: lado * 4.0, vy: 1.2, espalha: 1.4, dur: 1.0 });
        soltar(FAISCA, 10, PM.x, PM.y, PM.z, { vx: lado * 5.0, espalha: 2.2 });
      } else if (fase === 'retirar') {
        lerPonta();
        soltar(FAISCA, 5, PT.x, piso + 0.1, PT.z, { vy: 2.2, espalha: 0.8 });
      }
    }

    function dash(dir) {
      if (dir) lado = dir < 0 ? -1 : 1;
      ler(raiz, P);
      dashAt = { t: 0, dur: ATHENA.dash.durBase / ATHENA.velocidade, eco: 0, pena: 0 };
      var vx = lado * ATHENA.dash.distancia / dashAt.dur;
      placa(LANCA, { x: P.x - lado * 0.55, y: P.y + 1.05, z: P.z - 0.22, w0: 0.4 * lado, h0: 0.10, w1: 0.95 * lado, h1: 0.13, dur: 0.24, vx: vx * 0.72 });
      placa(LANCA, { x: P.x - lado * 0.60, y: P.y + 0.45, z: P.z - 0.26, w0: 0.3 * lado, h0: 0.06, w1: 0.75 * lado, h1: 0.08, dur: 0.22, vx: vx * 0.66 });
      anelChao(P.x, P.z, 0.15, 0.70, 0.24, 0.12);
    }

    function defender(ligado) {
      if (ligado) {
        if (viva(escudo)) return;
        ler(raiz, P);
        escudo = placa(ESCUDO, {
          x: P.x + lado * 0.62, y: P.y + 1.10, z: P.z + 0.12, q: quat(0, lado * 0.85, 0),
          w0: 0.66, dur: SEMPRE, fixa: true, forca: Math.max(0, Math.min(1, aj.escudo))
        });
      } else {
        encerrar(escudo, 0.12);
        escudo = null;
      }
    }

    function bloqueou(ponto) {
      ler(raiz, P);
      if (!ler(ponto, PM)) PM.set(P.x + lado * 0.72, P.y + 1.15, P.z + 0.15);
      clarao(PM.x, PM.y, PM.z + 0.06, 0.26, 0.12, 4);
      placa(ANEL, { x: P.x + lado * 0.64, y: P.y + 1.10, z: P.z + 0.14, q: quat(0, lado * 0.85, 0), w0: 0.45, w1: 0.76, dur: 0.20, par: 0.09 });
      soltar(FAISCA, 5, PM.x, PM.y, PM.z, { vx: lado * 1.4, vy: 0.8, espalha: 1.4 });
    }

    function contraGolpe(ponto) {
      ler(raiz, P);
      cargaAlvo = 0;
      if (!ler(ponto, PM)) { lerAlvo(); PM.set(PA.x, piso + 1.2, PA.z); }
      clarao(PM.x, PM.y, PM.z + 0.10, 0.90, 0.20, 8);
      anelFrente(PM.x, PM.y, PM.z, 0.2, 1.0, 0.26, 0.11);
      soltar(PENA, 8, PM.x, PM.y, PM.z, { vx: lado * 2.6, vy: 1.0, espalha: 1.5 });
    }

    function pouso(forca) {
      ler(raiz, P);
      var f = Math.max(0.1, Math.min(1, num(forca, 0.6)));
      anelChao(P.x, P.z, 0.15, 0.45 + 0.65 * f, 0.18 + 0.12 * f, 0.10);
      if (f > 0.4) soltar(PENA, 1 + 3 * f, P.x, piso + 0.1, P.z, { raio: 0.3, raioY: 0.02, vy: 1.4, espalha: 0.7, dur: 0.8 });
    }

    function queda(ponto) {
      lerAlvo(ponto);
      anelChao(PA.x, PA.z, 0.25, 1.35, 0.36, 0.11);
      soltar(FAISCA, 7, PA.x, piso + 0.08, PA.z, { raio: 0.4, raioY: 0.02, vy: 1.6, espalha: 1.8 });
      soltar(PENA, 7, PA.x, piso + 0.1, PA.z, { raio: 0.6, raioY: 0.03, vy: 2.0, espalha: 0.9, dur: 1.3 });
    }

    function vitoria(ligada) {
      if (ligada === false) {
        vit = false;
        encerrar(vitFeixe, 0.4);
        vitFeixe = null;
        return;
      }
      if (vit) return;
      ler(raiz, P);
      vit = true; vitT = 0;
      vitFeixe = feixe(P.x, P.z - 1.3, 1.6, 2.6, SEMPRE, 0.8);
      soltar(PENA, 8, P.x, P.y + 2.4, P.z - 0.2, { raio: 0.9, raioY: 0.3, espalha: 0.3, atraso: 0.8, dur: 2.0 });
    }

    function cancelar() {
      soltarPresas();
      at = null;
      dashAt = null;
    }

    function limpar() {
      var i;
      at = null; dashAt = null; escudo = null; vit = false; vitFeixe = null;
      cargaAlvo = 0; uCarga.value = 0; nAm = 0;
      for (i = 0; i < NP; i++) { aVida.array[i * 4] = -10; aVida.array[i * 4 + 1] = 1; fixa[i] = 0; geracao[i]++; }
      for (i = 0; i < NF; i++) { fVida.array[i * 4] = -10; fVida.array[i * 4 + 1] = 1; }
      aVida.needsUpdate = fVida.needsUpdate = true;
      rel = 0; uT.value = 0; fimPlacas = 0; fimPenas = 0; cursor = 0;
      malhaP.visible = malhaF.visible = malhaR.visible = false;
      ecos.forEach(function (e) {
        e.ligado = false; e.nasc = -10;
        e.partes.forEach(function (p) { p.malha.visible = false; });
      });
    }

    function atualizar(dt, u) {
      dt = Math.max(0, Math.min(0.05, num(dt, 0)));
      rel += dt;
      uT.value = rel;
      ler(raiz, P);

      if (at) {
        at.t = typeof u === 'number' ? u * at.dur : at.t + dt;
        while (at.passo < at.rot.length && at.t >= at.rot[at.passo].em) at.rot[at.passo++].faz(at);
        at.fitaLigada = janelaFita(at);
        continuo(at, dt);
      }
      atualizarFita(!!at && at.fitaLigada, fitaCfg.pe, Math.min(1, fitaCfg.larg * aj.rastro), fitaCfg.vida, dt);
      if (at && at.t >= at.dur) { soltarPresas(); at = null; }

      if (dashAt) {
        if (dashAt.eco < ecos.length && dashAt.t >= dashAt.eco * dashAt.dur * 0.33) { capturarEco(); dashAt.eco++; }
        dashAt.pena -= dt;
        if (dashAt.pena <= 0) {
          dashAt.pena = 0.03;
          soltar(PENA, 1, P.x - lado * 0.25, P.y + 0.5 + rnd() * 1.0, P.z - 0.12, { vx: lado * 0.8, espalha: 0.35, dur: 1.0 });
        }
        dashAt.t += dt;
        if (dashAt.t >= dashAt.dur) dashAt = null;
      }
      atualizarEcos();

      if (escudo) mover(escudo, P.x + lado * 0.62, P.y + 1.10, P.z + 0.12);

      var alvoC = cargaAlvo * (0.82 + 0.18 * Math.sin(rel * 9));
      uCarga.value += (alvoC - uCarga.value) * Math.min(1, dt * 10);
      if (cargaAlvo > 0) { // contra-ataque pronto: faíscas subindo da lâmina
        cargaT -= dt;
        if (cargaT <= 0) {
          cargaT = 0.12;
          if (ler(op.espadaPonta, PT) && ler(op.espadaBase, PB)) {
            PM.copy(PB).lerp(PT, rnd());
            soltar(FAISCA, 1, PM.x, PM.y, PM.z, { vy: 1.3, espalha: 0.2, queda: 0.2, dur: 0.35 });
          }
        }
      }

      if (vit) {
        vitT -= dt;
        if (vitT <= 0) {
          vitT = 0.38;
          soltar(PENA, 1, P.x + rs() * 0.9, P.y + 2.5, P.z - 0.25, { espalha: 0.15, dur: 2.2, queda: 0.7 });
        }
      }

      malhaP.visible = rel < fimPlacas;
      malhaF.visible = rel < fimPenas;
      if (malhaF.visible) {
        if (op.renderer && op.renderer.getDrawingBufferSize) uAlt.value = op.renderer.getDrawingBufferSize(TELA).y;
        else if (global.innerHeight) uAlt.value = global.innerHeight * Math.min(2, global.devicePixelRatio || 1);
      }
      // zera o relógio quando nada está vivo, para não perder precisão
      if (rel > 600 && !at && !dashAt && !escudo && !vit && !cargaAlvo &&
          !malhaP.visible && !malhaF.visible && !malhaR.visible) limpar();
    }

    // Compila tudo na tela de carregamento, sem engasgo na luta.
    function aquecer(camera) {
      if (!op.renderer || !op.renderer.compile || !camera) return false;
      var todos = [malhaP, malhaF, malhaR];
      ecos.forEach(function (e) { e.partes.forEach(function (p) { todos.push(p.malha); }); });
      var antes = todos.map(function (m) { return m.visible; });
      todos.forEach(function (m) { m.visible = true; });
      try { op.renderer.compile(cena, camera); }
      finally { todos.forEach(function (m, i) { m.visible = antes[i]; }); }
      return true;
    }

    function destruir() {
      limpar();
      tirarAcabamento();
      [malhaP, malhaF, malhaR].forEach(function (m) {
        cena.remove(m); m.geometry.dispose(); m.material.dispose();
      });
      ecos.forEach(function (e) {
        e.partes.forEach(function (p) {
          cena.remove(p.malha); // a geometria é do corpo dela: não descartar
          if (p.esq.dispose) p.esq.dispose();
        });
        e.mat.dispose();
      });
      ecos.length = 0;
      camada.ativa = false;
    }

    // ---------- API com fail-safe ----------
    var camada = { ativa: true };
    function expor(nome, fn) {
      camada[nome] = function (a, b) {
        if (!camada.ativa) return false;
        try {
          var r = fn(a, b);
          return r === undefined ? true : r;
        } catch (erro) {
          camada.ativa = false;
          try { limpar(); } catch (e2) { /* nada a fazer */ }
          if (global.console) global.console.warn('[Athena FX] desligada por erro em ' + nome + ':', erro);
          if (typeof op.aoFalhar === 'function') op.aoFalhar(erro);
          return false;
        }
      };
    }
    expor('atualizar', atualizar);
    expor('iniciar', iniciar);
    expor('impacto', impacto);
    expor('cancelar', cancelar);
    expor('agarrao', agarrao);
    expor('dash', dash);
    expor('defender', defender);
    expor('bloqueou', bloqueou);
    expor('contraCarregado', function (sim) { cargaAlvo = sim ? 1 : 0; });
    expor('contraGolpe', contraGolpe);
    expor('pouso', pouso);
    expor('queda', queda);
    expor('vitoria', vitoria);
    expor('aquecer', aquecer);
    expor('limpar', limpar);
    expor('destruir', destruir);

    limpar();
    prepararEcos();
    if (op.acabamento !== false) {
      acabamento(raiz, 0.85);
      acabamento(op.coruja, 1.0);
    }
    return camada;
  }

  // Devolve a camada, ou null se algo faltar: nesse caso o index
  // mantém o visual antigo e a luta segue normal.
  ATHENA.criarCamada = function (opcoes) {
    try {
      return montarCamada(opcoes || {});
    } catch (erro) {
      if (global.console) global.console.warn('[Athena FX] camada não criada, manter visual antigo:', erro);
      return null;
    }
  };

  global.ATHENA_ANIMACOES_EFEITOS = ATHENA;
  if (typeof module !== 'undefined' && module.exports) module.exports = ATHENA;
})(typeof window !== 'undefined' ? window : globalThis);