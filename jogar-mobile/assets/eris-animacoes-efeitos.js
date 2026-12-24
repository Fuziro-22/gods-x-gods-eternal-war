// ============================================================
// ERIS — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual da Eris, sem
//    substituir ATK.Eris / SPC.Eris / ULT.Eris /
//    DISCORD_RAIN_DEF do index.
// 2) A camada só DESENHA (cristais coloridos arco-íris, rastros
//    do chicote, esferas azul/roxo cósmicas etéreas, explosão
//    da maçã dourada, chuva de esferas/maçãs/cristais, flashes,
//    cristais do dash e efeitos da ENTRADA). Quem decide dano,
//    alcance, tempo, cooldown, acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados da Eris no index SOMENTE com
//    esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada da Eris ("Entrada e tudo", Pedro).
// 7) Maçã e chicote SÓ aparecem nos ataques/emotes (modelos
//    separados eris-chicote.glb na mão direita e eris-maca.glb
//    na esquerda): idle/andar sem nada na mão, dash de cristais
//    SEM chicote. Onde o chicote/maçã aparecem, nunca somem da
//    mão nem ficam invertidos no meio do golpe.
// 8) Cor padrão cristalino colorido arco-íris (correção de
//    Pedro, 18/12/2026; não amarelo/laranja). As esferas são
//    azul/roxo de energia cósmica etérea, explosão destrutiva
//    sem espinhos, e nunca ficam travadas no ar.
//
// ---------- CHAMADAS DA CAMADA VISUAL ----------
//   var fx = ERIS_ANIMACOES_EFEITOS.criarCamada(THREE, scene, {
//     qualidade: 'media',      // 'baixa' | 'media' | 'alta'
//     ladoCamera: 1,           // 1 = câmera em +Z, -1 = em -Z
//     saidaLinear: false,      // true só se usar EffectComposer
//     sombra: false,           // true se o jogo não tiver sombra
//     arena: { min: -6, max: 6 },          // opcional
//     chicote: objChicote, maca: objMaca,  // opcional: a camada
//                              // controla só o .visible deles
//     grupoCorpo: grupoVazio,  // opcional: grupo exclusivo, por
//                              // fora do giro de lado do modelo
//     aoMomentoQueda: function (ult) {},   // só um AVISO
//     aoFalhar: function (erro) {}         // religar visual antigo
//   });
//   if (fx) fx.preaquecer(renderer, camera);   // evita engasgo
//
//   A cada frame:
//   fx.atualizar(dt, {
//     acao: 'leve',   // idle, andar, andarTras, correr, pular,
//                     // apanhar, apanharForte, defender, ko, dash,
//                     // leve, medio, pesado, baixo, aereo, chute,
//                     // chaoticWhip, discordSpheres, goldenApple,
//                     // chaoticWhipFrenzy, discordRain, agarrao,
//                     // entrada, vitoria
//     u: 0.5,         // progresso 0..1 da ação (ou da fase)
//     fase: 'cine',   // SÓ ultimates: dash | cine | recuperacao
//     x: 0, y: 0, z: 0, piso: 0, lado: 1,   // pés; lado 1 ou -1
//     lamina: vec3,   // ponta do chicote no mundo (recomendado)
//     maoE: vec3,     // mão esquerda no mundo (recomendado)
//     alvo: vec3,     // pés do oponente
//     projetil: vec3, // posição real do projétil, se existir
//     tempestade: { ativa: true, x: 0, z: 0, raio: 1.1 }
//   });
//
//   Quando o JOGO confirmar um acerto:
//   fx.impacto('leve', { x: 1, y: 1.1, z: 0 });
//   (defesa: fx.impacto('bloqueio', ponto); no agarrão, chamar
//   quando o oponente bater no chão)
//
//   Troca de luta/round: fx.limpar();   Saída: fx.destruir();
//
// IMPORTANTE: esta camada NÃO toca a animação de nocaute. Ela
// desenha a explosão final; o JOGO precisa derrubar o oponente.
//
// Identidade: Eris, a deusa da discórdia (panteão grego),
// 1,65 m, 1.000 HP, velocidade normal (1x), cristalino
// colorido arco-íris. Fofa e obsessiva por Reed, pacto de
// 5.000 anos: a maçã dourada dela já começou guerras. Guarda
// fofa e perigosa, chicote à frente pronto, esquerda perto
// do rosto (GUARD_ERIS). Rig próprio do afk.ai aprovado:
// não deformar a pose dela.
// ============================================================
(function (global) {
  'use strict';

  var ERIS = {
    id: 'Eris',
    nome: 'Eris, a deusa da discórdia (panteão grego)',
    altura: 1.65,
    hp: 1000,
    velocidade: 1.0,
    cores: {
      fx: 0xc44dff,        // violeta cristalino principal (ERIS_C)
      claro: 0x38e1ff,     // ciano cristalino claro (ERIS_LIGHT_C)
      nucleo: 0xeafcff,    // branco cristalino (ERIS_LIGHT)
      escuro: 0x1b0640,    // violeta profundo (ERIS_DARK)
      esferas: [0x2fb9ff, 0x5a4dff, 0x9d4dff, 0x38e1ff, 0x7c5cff], // azul/roxo cósmico etéreo (ERIS_SPHERE)
      arcoIris: [0x2fb9ff, 0xff4fd8, 0x3dff8f, 0xffd200, 0xff8a3d, 0xc44dff], // cristais arco-íris do dash/entrada
      maca: 0xffd200       // dourado da maçã da discórdia
    },
    voz: {
      id: 'avocado_v2:vd2_r8_rep1k_0249_v068_28k_g5k', // opção 4 oficial: obsessiva e fofa
      entrada: "I am Eris! Come on, let's make some discord!",
      nota: 'seleção/entrada/vitória aprovadas, gritos dos 5 ataques aprovados, 3 gritos de dor aprovados, efeitos sem assobio'
    },

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 3.6,
      descricao: 'Surge de frente entre cristais coloridos arco-íris mordendo a maçã dourada, fofa e obsessiva, ri, morde de novo e assume o balanço parado.',
      vozEm: 0.35,
      descida: 'frontal: cristais prisma coloridos se juntando de 0,0s a 0,5s com clarão ciano e faíscas arco-íris, ela aparece rindo com a maçã dourada na mão esquerda; voz aos 0,35s; primeira mordida na maçã aos 1,25s com faíscas ciano; segunda mordida aos 2,15s com faíscas douradas e clarão violeta; cristais coloridos orbitando ela até 3,2s; some a maçã e assume o balanço fofo parado aos 3,3s, total 3,6s',
      guardaEm: 3.3,
      pulavel: true,
      efeitos: ['cristais prisma coloridos arco-íris se juntando e ela surgindo de frente rindo',
        'maçã dourada na mão esquerda o tempo todo da entrada, sem sumir nem inverter; chicote fora da entrada',
        'duas mordidas na maçã com faíscas ciano e depois douradas',
        'cristais coloridos orbitando ela enquanto ri',
        'balanço fofo parado no final, sem nada na mão',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais em assets/mixamo-clips.json) ----------
    // Eris reaproveita os cortes de arma longa que já existem
    // no inventário (Great Sword do Reed nos básicos/andada/
    // corrida/defesa/pulo, Chaotic Whip girando no Soul Reap,
    // esferas e maçã erguidas/arremessadas nos clipes dela);
    // do Zeus ficam só reação/K.O./idle genéricos. Rig próprio
    // do afk.ai, mesmo esqueleto.
    movimento: {
      idle: { clip: 'idle (procedural fofo, balanço parado)', dur: 2.0 },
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
      guarda: 'GUARD_ERIS (pose exata do código; fofa e perigosa, chicote à frente pronto, esquerda perto do rosto, sem nada na mão fora de ataque)',
      paradoVivo: 'balanço fofo e obsessivo na guarda, sem mudar a pose aprovada; cristais discretos de vez em quando'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1x)
      recarga: 0.5,
      efeito: 'desaparece e reaparece em cristais coloridos arco-íris com rastro, SEM o chicote aparecer e sem maçã, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Eris reais; dano na tabela genérica) ----------
    // TODOS os básicos são com o chicote (inclusive o botão de
    // chute, que vira giro alto do chicote). Maçã fora dos básicos.
    basicos: {
      leve:  { dmg: 30, dur: 0.34, a0: 0.36, a1: 0.62, reach: 1.95, push: 2.4, react: 0.20, lunge: 0.7, power: 0.60, anchor: 'blade', trailW: 0.13, clip: 'atkLight',
               efeito: 'estalo horizontal com o chicote, rastro cristalino arco-íris' },
      medio: { dmg: 55, dur: 0.48, a0: 0.44, a1: 0.70, reach: 2.05, push: 3.8, react: 0.30, lunge: 0.85, power: 0.88, anchor: 'blade', trailW: 0.15, clip: 'atkMed',
               efeito: 'diagonal descendo com o chicote, rastro cristalino largo' },
      pesado:{ dmg: 90, dur: 0.62, a0: 0.48, a1: 0.76, reach: 2.20, push: 6.4, react: 0.42, lunge: 0.55, power: 1.0, anchor: 'blade', trailW: 0.17, clip: 'atkHeavy',
               efeito: 'chicote por cima esmagando o chão com onda cristalina colorida' },
      baixo: { dmg: 45, dur: 0.46, a0: 0.42, a1: 0.68, reach: 2.00, push: 3.2, react: 0.28, lunge: 0.45, power: 0.72, anchor: 'blade', trailW: 0.13, clip: 'atkLow',
               efeito: 'varredura rente ao chão com o chicote, cristais varrendo o solo' },
      aereo: { dmg: 65, dur: 0.44, a0: 0.34, a1: 0.74, reach: 2.00, push: 4.0, react: 0.32, lunge: 0, power: 0.92, anchor: 'blade', trailW: 0.14, clip: 'atkAir',
               efeito: 'desce girando o chicote cristalino sobre o oponente' },
      chute: { dmg: 50, dur: 0.48, a0: 0.42, a1: 0.70, reach: 2.10, push: 4.6, react: 0.32, lunge: 0.70, power: 0.88, anchor: 'blade', trailW: 0.15, clip: 'kick (giro alto do chicote)',
               efeito: 'giro alto do chicote com arco cristalino arco-íris; nenhuma perna, é chicote' }
    },

    // ---------- ESPECIAIS (SPC.Eris reais) ----------
    especiais: {
      chaoticWhip: {
        label: 'Chaotic Whip of Discord', dmg: 125, dur: 1.05, a0: 0.30, a1: 0.92,
        spawnU: 0.30, cd: 1.2, push: 6.4, react: 0.46, power: 1.0, reach: 3.4,
        anchor: 'blade', trailW: 0.15, clip: 'chaoticWhipClip (Soul Reap girando)',
        comportamento: 'avança girando o Chicote Caótico totalmente em energia colorida cristalina e explode energia cristalina arco-íris no contato; chicote na mão o tempo todo'
      },
      discordSpheres: {
        label: 'Discord Spheres', dmg: 135, dur: 1.30, a0: 0.30, a1: 0.92,
        spawnU: 0.30, cd: 1.3, push: 6.8, react: 0.48, power: 1.0, reach: 6.8,
        anchor: 'handL', trailW: 0.14, clip: 'discordSpheresClip (esferas erguidas)',
        comportamento: 'esferas azul/roxo de energia cósmica etérea voam até o oponente e explodem destrutivas em área, sem espinhos, efeito visual forte; bolas nunca travadas no ar'
      },
      goldenApple: {
        label: 'Golden Apple of Discord', dmg: 130, dur: 1.25, a0: 0.28, a1: 0.90,
        spawnU: 0.28, cd: 1.2, push: 6.2, react: 0.46, power: 1.0, reach: 6.8,
        anchor: 'handL', trailW: 0.14, clip: 'goldenAppleClip (arremesso da maçã)',
        comportamento: 'arremessa a maçã dourada da discórdia, que explode em energia dourada forte no impacto; maçã só aparece neste golpe'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      chaoticWhipFrenzy: {
        label: 'Chaotic Whip Frenzy', dmg: 260, dashDur: 0.42, cineDur: 2.6,
        recoverDur: 0.9, cd: 6, reach: 2.2, anchor: 'blade', trailW: 0.16,
        clip: 'procedural (sequência frenética de chicotadas)',
        comportamento: 'avança; se conectar, sequência frenética de chicotadas caóticas cristalinas arco-íris presa no oponente e explosão final de cristais, oponente cai em nocaute; errou o avanço, fica aberta na recuperação',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      },
      discordRain: {
        label: 'Discord Rain', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.1,
        recoverDur: 0.9, cd: 8, reach: 0, anchor: 'handL', trailW: 0.16,
        clip: 'procedural (ergue os braços chamando a chuva)',
        comportamento: 'ergue os braços e uma chuva de esferas azul/roxo de energia cósmica etérea, maçãs douradas e cristais arco-íris cai sobre o oponente na arena toda e explode; ele cai em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'ERIS_GRAB_KEYS (chaves exatas do código)',
      comportamento: 'o chicote enrola o oponente, ela gira e joga ele no chão/longe (70% de perto); chicote na mão o tempo todo, sem sumir nem inverter'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'Discord Storm',
      comportamento: 'tempestade cristalina colorida cai na arena de tempos em tempos (primeira aos 10s, depois a cada 14s, dura 3s sobre a posição do oponente, 7 de dano a cada 0,5s em quem estiver embaixo), com cacos cristalinos arco-íris caindo. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      comportamento: 'jogando a maçã dourada pra cima, pegando e mandando beijo pra câmera, fofa e obsessiva'
    }
  };

  // ==========================================================
  // AJUSTES SÓ VISUAIS (nada aqui muda gameplay)
  // ==========================================================
  ERIS.visual = {
    // Mexer aqui para calibrar no aparelho (1 = padrão).
    intensidade: { cristais: 1.0, brilho: 1.0, rastro: 1.0, explosao: 1.0 },
    qualidade: { baixa: 0.55, media: 0.8, alta: 1.0 },
    limites: { cristais: 120, chapas: 30, esferas: 14, macas: 8 },
    // Segundos dentro dos 3,6s da entrada aprovada.
    entrada: { clarao: 0.42, orbitaDe: 0.6, mordida1: 1.25, mordida2: 2.15, orbitaAte: 3.2 },
    // Frações do agarrão: alinhar com ERIS_GRAB_KEYS se preciso.
    agarrao: { enrolaDe: 0.18, enrolaAte: 0.48, soltaEm: 0.66 },
    // Frações da fase 'cine' de cada ultimate.
    frenzy: { chicotadas: 9, de: 0.06, ate: 0.74, final: 0.80 },
    chuva: { total: 38, de: 0.20, ate: 0.76, final: 0.84 },
    // Frações da vitória.
    vitoria: { lanca: 0.20, pega: 0.50, beijo: 0.68 }
  };

  // ==========================================================
  // UTILITÁRIOS
  // ==========================================================
  var TAU = Math.PI * 2;
  function limitar(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function suave(v) { v = limitar(v, 0, 1); return v * v * (3 - 2 * v); }
  function num(v, padrao) { return (typeof v === 'number' && isFinite(v)) ? v : padrao; }
  function rgb(h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }

  // Sorteio próprio: não consome o Math.random do jogo.
  var semente = 48271;
  function sorte() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
  function entre(a, b) { return a + (b - a) * sorte(); }

  var C_FX = rgb(ERIS.cores.fx);
  var C_CIANO = rgb(ERIS.cores.claro);
  var C_ROSA = rgb(ERIS.cores.arcoIris[1]);
  var C_OURO = rgb(ERIS.cores.maca);
  var C_ESFERAS = ERIS.cores.esferas.map(rgb);
  // Arco-íris com frio dominante; dourado e laranja são só acentos.
  var C_ARCO = [
    0xc44dff, 0x2fb9ff, 0xff4fd8, 0x38e1ff, 0x3dff8f, 0xc44dff, 0x5a4dff,
    0xff4fd8, 0x2fb9ff, 0x3dff8f, 0x38e1ff, 0xffd200, 0xc44dff, 0xff8a3d
  ].map(rgb);
  var C_OUROS = [0xffd200, 0xffb400, 0xffe36b].map(rgb);
  function corArco() { return C_ARCO[(sorte() * C_ARCO.length) | 0]; }
  function corDe(lista) { return lista[(sorte() * lista.length) | 0]; }

  // ==========================================================
  // SHADERS (sem textura, sem luz da cena, sem blending aditivo)
  // ==========================================================
  var GLSL_COMUM = [
    'uniform float uT;',
    'uniform float uBrilho;',
    'float hash1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }',
    'vec3 arco(float t){',
    '  t = fract(t) * 5.0;',
    '  vec3 c = mix(vec3(0.22,0.88,1.0), vec3(0.19,0.45,1.0), clamp(t, 0.0, 1.0));',
    '  c = mix(c, vec3(0.77,0.30,1.0), clamp(t - 1.0, 0.0, 1.0));',
    '  c = mix(c, vec3(1.0,0.31,0.85), clamp(t - 2.0, 0.0, 1.0));',
    '  c = mix(c, vec3(0.24,1.0,0.56), clamp(t - 3.0, 0.0, 1.0));',
    '  return mix(c, vec3(0.22,0.88,1.0), clamp(t - 4.0, 0.0, 1.0));',
    '}',
    'vec3 saida(vec3 c){',
    '  c = clamp(c * uBrilho, 0.0, 1.0);',
    '  #ifdef ERIS_LINEAR',
    '  c = pow(c, vec3(2.2));',
    '  #endif',
    '  return c;',
    '}', ''
  ].join('\n');

  // Cristais e maçãs: opacos, facetados, somem encolhendo.
  var VS_SOLIDO = [
    'attribute vec3 aBorda;',
    'attribute float aTom;',
    'attribute vec4 iA;', // posição + comprimento
    'attribute vec4 iB;', // direção + giro
    'attribute vec4 iC;', // cor + espessura
    'varying vec3 vN; varying vec3 vV; varying vec3 vB; varying vec3 vCor;',
    'varying float vTom; varying float vFase;',
    'void main(){',
    '  vec3 d = iB.xyz;',
    '  vec3 apoio = abs(d.z) < 0.9 ? vec3(0.0,0.0,1.0) : vec3(1.0,0.0,0.0);',
    '  vec3 ex = normalize(cross(d, apoio));',
    '  vec3 ez = cross(ex, d);',
    '  float s = sin(iB.w); float c = cos(iB.w);',
    '  mat2 giro = mat2(c, s, -s, c);',
    '  vec3 p = position; vec3 n = normal;',
    '  p.xz = giro * p.xz; n.xz = giro * n.xz;',
    '  vec3 esc = max(vec3(iC.w, iA.w, iC.w), vec3(0.0001));',
    '  p *= esc; n = normalize(n / esc);',
    '  vec4 m = modelMatrix * vec4(iA.xyz + ex*p.x + d*p.y + ez*p.z, 1.0);',
    '  vN = ex*n.x + d*n.y + ez*n.z;',
    '  vV = cameraPosition - m.xyz;',
    '  vB = aBorda; vCor = iC.rgb; vTom = aTom;',
    '  vFase = iB.w * 0.16;',
    '  gl_Position = projectionMatrix * viewMatrix * m;',
    '}'
  ].join('\n');

  var FS_SOLIDO = GLSL_COMUM + [
    'uniform float uPrisma; uniform float uNucleo;',
    'uniform vec3 uClaro; uniform vec3 uEscuro;',
    'varying vec3 vN; varying vec3 vV; varying vec3 vB; varying vec3 vCor;',
    'varying float vTom; varying float vFase;',
    'void main(){',
    '  vec3 n = normalize(vN);',
    '  float frente = clamp(dot(n, normalize(vV)), 0.0, 1.0);',
    '  float luz = dot(n, vec3(0.34, 0.78, 0.52)) * 0.5 + 0.5;',
    '  float faixa = luz > 0.78 ? 1.0 : (luz > 0.46 ? 0.66 : 0.30);',
    '  vec3 cor = mix(vCor, arco(frente*0.9 + n.x*0.35 + n.y*0.25 + vFase), uPrisma);',
    '  vec3 c = mix(uEscuro, cor, 0.30 + 0.70*faixa);',
    '  float b = min(vB.x, min(vB.y, vB.z));',
    '  c = mix(c, uClaro, smoothstep(0.15, 0.33, b) * faixa * uNucleo);',
    '  c = mix(mix(cor, uClaro, 0.55), c, smoothstep(0.03, 0.09, b));',
    '  if (vTom > 1.5) c = vec3(0.16, 0.62, 0.30) * (0.5 + 0.5*faixa);',
    '  else if (vTom > 0.5) c = vec3(0.34, 0.17, 0.10) * (0.6 + 0.4*faixa);',
    '  c = mix(uEscuro, c, smoothstep(0.06, 0.30, frente));',
    '  gl_FragColor = vec4(saida(c), 1.0);',
    '}'
  ].join('\n');

  // Chapas: impactos, anéis, brilhos, sombra, área e coração.
  var VS_CHAPA = [
    'attribute vec4 iA;', // posição + tamanho
    'attribute vec4 iB;', // cor + tipo
    'attribute vec4 iC;', // progresso, semente, rotação, modo
    'varying vec2 vP; varying vec4 vCorTipo; varying vec2 vDados; varying float vArco;',
    'void main(){',
    '  vP = position.xy;',
    '  vCorTipo = iB; vDados = iC.xy;',
    '  vArco = step(1.5, iC.w);',
    '  float noChao = mod(iC.w, 2.0);',
    '  float s = sin(iC.z); float c = cos(iC.z);',
    '  vec2 q = mat2(c, s, -s, c) * position.xy * iA.w;',
    '  vec4 mv;',
    '  if (noChao > 0.5) {',
    '    mv = modelViewMatrix * vec4(iA.xyz + vec3(q.x, 0.0, q.y), 1.0);',
    '  } else {',
    '    mv = modelViewMatrix * vec4(iA.xyz, 1.0);',
    '    mv.xy += q;',
    '  }',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var FS_CHAPA = GLSL_COMUM + [
    'varying vec2 vP; varying vec4 vCorTipo; varying vec2 vDados; varying float vArco;',
    'void main(){',
    '  float r = length(vP);',
    '  if (r > 1.0) discard;',
    '  float tipo = vCorTipo.w; float k = vDados.x; float sem = vDados.y;',
    '  vec3 base = vCorTipo.rgb;',
    '  vec3 claro = mix(base, vec3(1.0, 0.98, 0.95), 0.76);',
    '  vec3 escuro = mix(vec3(0.106, 0.024, 0.25), base*0.25, 0.45);',
    '  float volta = atan(vP.y, vP.x) / 6.2831853 + 0.5;',
    '  vec3 c = base; float a = 1.0;',
    '  if (tipo < 0.5) {', // 0: estilhaço cristalino
    '    float f = volta * 13.0;',
    '    float cel = mod(floor(f), 13.0); float loc = fract(f) - 0.5;',
    '    float lim = mix(0.48, 1.0, hash1(cel + sem)) * (1.0 - abs(loc)*1.45);',
    '    float furo = k*k*lim;',
    '    a = (1.0 - smoothstep(lim - 0.03, lim, r)) * smoothstep(furo - 0.03, furo, r);',
    '    float q = r / max(lim, 0.001);',
    '    c = mix(base, arco(cel*0.17 + sem), vArco*0.75) * (loc > 0.0 ? 1.0 : 0.70);',
    '    c = mix(claro, c, smoothstep(0.20, 0.50, q + k*0.6));',
    '    c = mix(c, escuro, smoothstep(0.80, 0.93, q));',
    '  } else if (tipo < 1.5) {', // 1: explosão cósmica redonda, sem espinhos
    '    float A = volta * 6.2831853;',
    '    float lim = 0.82 + 0.10*sin(A*3.0 + sem) + 0.06*sin(A*5.0 - sem*1.7 + k*2.0);',
    '    float furo = pow(k, 1.6) * lim;',
    '    a = (1.0 - smoothstep(lim - 0.03, lim, r)) * smoothstep(furo - 0.03, furo, r);',
    '    float banda = sin(r*15.0 - k*10.0 + sin(A*4.0 + sem)*1.3);',
    '    c = mix(base*0.52, base, step(-0.1, banda));',
    '    c = mix(c, claro, step(0.74, banda)*0.75);',
    '    float q = (r - furo) / max(lim - furo, 0.001);',
    '    c = mix(claro, c, smoothstep(0.0, 0.34, q + k*0.3));',
    '    c = mix(c, escuro, smoothstep(0.84, 0.95, q));',
    '  } else if (tipo < 2.5) {', // 2: anel facetado
    '    float esp = mix(0.15, 0.015, k);',
    '    float d = abs(r - 0.83) / esp;',
    '    if (d > 1.0) discard;',
    '    float cel = floor(volta * 18.0);',
    '    c = mix(base, arco(cel/18.0 + sem), vArco*0.85);',
    '    c *= 0.72 + 0.28*step(0.5, fract(volta*18.0));',
    '    c = mix(claro, c, smoothstep(0.12, 0.42, d));',
    '    c = mix(c, escuro, smoothstep(0.70, 0.90, d));',
    '  } else if (tipo < 3.5) {', // 3: cintilação de 4 pontas
    '    float d = sqrt(abs(vP.x)) + sqrt(abs(vP.y));',
    '    float lim = max(1.0 - k*k, 0.02);',
    '    if (d > lim) discard;',
    '    c = mix(claro, base, smoothstep(0.40, 0.75, d/lim));',
    '    c = mix(c, escuro, smoothstep(0.93, 1.0, d/lim));',
    '  } else if (tipo < 4.5) {', // 4: sombra de contato
    '    c = vec3(0.06, 0.02, 0.13);',
    '    a = (1.0 - smoothstep(0.25, 1.0, r)) * 0.46;',
    '  } else if (tipo < 5.5) {', // 5: área da Discord Storm
    '    float g = fract(volta*16.0 + uT*0.35);',
    '    float fora = step(0.86, r) * step(r, 0.97) * step(g, 0.66);',
    '    float dentro = step(0.70, r) * step(r, 0.74);',
    '    if (fora + dentro < 0.5) discard;',
    '    c = mix(arco(floor(volta*16.0 + uT*0.35)*0.19), escuro, dentro*0.45);',
    '    c = mix(c, escuro, step(0.94, r));',
    '  } else {', // 6: coração de cristal do beijo
    '    vec2 q = vP * 1.35;',
    '    float raiz = sqrt(abs(q.x));',
    '    float d = (q.x*q.x + (q.y - raiz*0.62)*(q.y - raiz*0.62)) / 0.75;',
    '    if (d > 1.0) discard;',
    '    c = base * (q.x > 0.0 ? 1.0 : 0.78);',
    '    c = mix(claro, c, smoothstep(0.08, 0.30, d));',
    '    c = mix(c, escuro, smoothstep(0.80, 0.93, d));',
    '  }',
    '  if (a < 0.02) discard;',
    '  gl_FragColor = vec4(saida(c), a);',
    '}'
  ].join('\n');

  // Esferas da discórdia: esfera falsa em 2 triângulos.
  var VS_ESFERA = [
    'attribute vec4 iA;', // posição + raio
    'attribute vec4 iB;', // cor + semente
    'attribute vec4 iC;', // x = rastro (0 corpo, 1 eco)
    'varying vec2 vP; varying vec4 vCor; varying float vEco;',
    'void main(){',
    '  vP = position.xy * 1.28; vCor = iB; vEco = iC.x;',
    '  vec4 mv = modelViewMatrix * vec4(iA.xyz, 1.0);',
    '  mv.xy += position.xy * iA.w * 1.28;',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var FS_ESFERA = GLSL_COMUM + [
    'varying vec2 vP; varying vec4 vCor; varying float vEco;',
    'void main(){',
    '  float r = length(vP);',
    '  if (r > 1.27) discard;',
    '  vec3 claro = vec3(0.88, 0.96, 1.0);',
    '  vec3 escuro = vec3(0.09, 0.03, 0.30);',
    '  float t = uT*2.4 + vCor.w;',
    '  vec3 c; float a = 1.0;',
    '  if (r < 1.0) {',
    '    float z = sqrt(1.0 - r*r);',
    '    vec2 q = vP * (1.0 + (1.0 - z)*0.8);',
    '    float n = sin(q.x*4.6 + sin(q.y*3.8 + t)*1.7 + t*1.2);',
    '    float m = sin(q.y*5.4 - sin(q.x*3.2 - t*0.8)*1.5);',
    '    c = mix(vec3(0.20, 0.10, 0.72), vCor.rgb, smoothstep(-0.5, 0.45, n));',
    '    c = mix(c, vec3(0.66, 0.36, 1.0), smoothstep(0.25, 0.75, m)*0.6);',
    '    vec2 g = floor(q*7.0);',
    '    c = mix(c, claro, step(0.93, hash1(g.x*7.0 + g.y*13.0 + vCor.w))*0.85);',
    '    c = mix(claro, c, smoothstep(0.14, 0.48, r + vEco*0.5));',
    '    c = mix(c, escuro, smoothstep(0.80, 0.97, r));',
    '  } else {',
    '    float A = atan(vP.y, vP.x);',
    '    float fio = 1.10 + 0.13*sin(A*3.0 + t*1.6) + 0.04*sin(A*7.0 - t*2.1);',
    '    if (r > fio) discard;',
    '    c = mix(vCor.rgb, vec3(0.42, 0.22, 1.0), 0.45);',
    '    a = 0.82 - vEco*0.25;',
    '  }',
    '  gl_FragColor = vec4(saida(c), a);',
    '}'
  ].join('\n');

  // Rastro: fita facetada com núcleo claro e contorno escuro.
  var VS_FITA = [
    'attribute vec2 aF;',
    'varying vec2 vF;',
    'void main(){',
    '  vF = aF;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  var FS_FITA = GLSL_COMUM + [
    'uniform float uOuro; uniform float uQuebra; uniform float uFacetas;',
    'varying vec2 vF;',
    'void main(){',
    '  float v = abs(vF.y);',
    '  float f = vF.x*uFacetas + vF.y*0.45;',
    '  float cel = floor(f); float loc = fract(f); float h = hash1(cel + 3.0);',
    '  if (uQuebra > 0.5 && vF.x < 0.5 && h*0.5 > vF.x + 0.14*(1.0 - v)) discard;',
    '  vec3 cor = uOuro > 0.5 ? mix(vec3(1.0,0.62,0.04), vec3(1.0,0.86,0.22), h)',
    '                         : arco(cel*0.13 + uT*0.35);',
    '  vec3 claro = uOuro > 0.5 ? vec3(1.0,0.97,0.78) : vec3(0.92,0.99,1.0);',
    '  vec3 escuro = uOuro > 0.5 ? vec3(0.32,0.12,0.04) : vec3(0.106,0.024,0.25);',
    '  vec3 c = cor * (loc < 0.5 ? 1.0 : 0.74) * (vF.y > 0.0 ? 1.0 : 0.88);',
    '  c = mix(mix(cor, claro, 0.55), c, smoothstep(0.04, 0.13, loc));',
    '  c = mix(claro, c, smoothstep(0.16, 0.32, v + (1.0 - vF.x)*0.18));',
    '  c = mix(c, escuro, smoothstep(0.76, 0.86, v));',
    '  gl_FragColor = vec4(saida(c), 1.0);',
    '}'
  ].join('\n');

  // ==========================================================
  // GEOMETRIAS (criadas uma vez por camada)
  // ==========================================================
  function Malha() { this.pos = []; this.nor = []; this.bor = []; this.tom = []; }
  // esconde: 0 mostra as arestas; 1..3 esconde a oposta ao vértice; 4 todas
  Malha.prototype.tri = function (a, b, c, esconde, tom, centro) {
    var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    var wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
    var nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    var o = centro || [0, 0, 0];
    var fora = nx * ((a[0] + b[0] + c[0]) / 3 - o[0]) +
               ny * ((a[1] + b[1] + c[1]) / 3 - o[1]) +
               nz * ((a[2] + b[2] + c[2]) / 3 - o[2]);
    var vs = [a, b, c], bs = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], i, j;
    if (fora < 0) { vs = [a, c, b]; bs = [bs[0], bs[2], bs[1]]; l = -l; }
    for (i = 0; i < 3; i++) {
      this.pos.push(vs[i][0], vs[i][1], vs[i][2]);
      this.nor.push(nx / l, ny / l, nz / l);
      for (j = 0; j < 3; j++) {
        this.bor.push(esconde === 4 || esconde === j + 1 ? 1 : bs[i][j]);
      }
      this.tom.push(tom || 0);
    }
  };
  Malha.prototype.torno = function (perfil, lados, liso) {
    var i, k, a0, a1, p, q;
    function v(a, r) { return [Math.cos(a) * r[0], r[1], Math.sin(a) * r[0]]; }
    for (i = 0; i < lados; i++) {
      a0 = i / lados * TAU; a1 = (i + 1) / lados * TAU;
      for (k = 0; k < perfil.length - 1; k++) {
        p = perfil[k]; q = perfil[k + 1];
        if (p[0] === 0) this.tri(v(a0, p), v(a0, q), v(a1, q), liso ? 4 : 0, 0);
        else if (q[0] === 0) this.tri(v(a0, p), v(a1, p), v(a0, q), liso ? 4 : 0, 0);
        else {
          this.tri(v(a0, p), v(a1, p), v(a1, q), liso ? 4 : 2, 0);
          this.tri(v(a0, p), v(a1, q), v(a0, q), liso ? 4 : 3, 0);
        }
      }
    }
  };

  function malhaCristal() { // 20 triângulos
    var m = new Malha();
    m.torno([[0, 1], [0.40, 0.38], [0.32, -0.48], [0, -0.92]], 5, false);
    return m;
  }
  function malhaMaca() { // cerca de 85 triângulos
    var m = new Malha();
    m.torno([[0, 0.60], [0.30, 0.78], [0.74, 0.66], [1.0, 0.20], [0.86, -0.42], [0.46, -0.84], [0, -0.70]], 8, true);
    var topo = [0.10, 1.22, 0], meio = [0.03, 0.9, 0];
    var b1 = [0.09, 0.6, 0.05], b2 = [-0.09, 0.6, 0.05], b3 = [0, 0.6, -0.09];
    m.tri(topo, b1, b2, 4, 1, meio);
    m.tri(topo, b2, b3, 4, 1, meio);
    m.tri(topo, b3, b1, 4, 1, meio);
    var f1 = [0.06, 0.98, 0], f2 = [0.42, 1.24, 0.12], f3 = [0.62, 1.02, 0];
    m.tri(f1, f2, f3, 4, 2, [0.36, 1.08, 2]);
    m.tri(f1, f2, f3, 4, 2, [0.36, 1.08, -2]);
    return m;
  }

  // ==========================================================
  // LOTES (1 draw call por tipo), FITAS E POOLS
  // ==========================================================
  function Lote(THREE, malha, material, max, ordem) {
    var g = new THREE.InstancedBufferGeometry(), self = this;
    if (malha) {
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(malha.pos), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(malha.nor), 3));
      g.setAttribute('aBorda', new THREE.BufferAttribute(new Float32Array(malha.bor), 3));
      g.setAttribute('aTom', new THREE.BufferAttribute(new Float32Array(malha.tom), 1));
    } else {
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
    }
    this.max = max; this.n = 0; this.atr = [];
    ['iA', 'iB', 'iC'].forEach(function (nome) {
      var at = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
      if (at.setUsage && THREE.DynamicDrawUsage) at.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(nome, at); self.atr.push(at);
    });
    this.a = this.atr[0].array; this.b = this.atr[1].array; this.c = this.atr[2].array;
    this.geo = g;
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = ordem;
    this.mesh.visible = false;
  }
  Lote.prototype.por = function (a0, a1, a2, a3, b0, b1, b2, b3, c0, c1, c2, c3) {
    if (this.n >= this.max) return;
    var i = this.n * 4, a = this.a, b = this.b, c = this.c;
    a[i] = a0; a[i + 1] = a1; a[i + 2] = a2; a[i + 3] = a3;
    b[i] = b0; b[i + 1] = b1; b[i + 2] = b2; b[i + 3] = b3;
    c[i] = c0; c[i + 1] = c1; c[i + 2] = c2; c[i + 3] = c3;
    this.n++;
  };
  Lote.prototype.fechar = function () {
    this.mesh.visible = this.n > 0;
    if (this.n > 0) {
      this.geo.instanceCount = this.n;
      this.geo.maxInstancedCount = this.n; // versões antigas do three
      this.atr[0].needsUpdate = this.atr[1].needsUpdate = this.atr[2].needsUpdate = true;
    }
    this.n = 0;
  };

  function Fita(THREE, material, maxCtrl, sub, ordem) {
    var linhas = (maxCtrl - 1) * sub + 1, i, idx = [];
    this.max = maxCtrl; this.sub = sub; this.n = 0;
    this.cx = new Float32Array(maxCtrl); this.cy = new Float32Array(maxCtrl);
    this.cz = new Float32Array(maxCtrl); this.cw = new Float32Array(maxCtrl);
    this.ci = new Float32Array(maxCtrl);
    this.px = new Float32Array(linhas); this.py = new Float32Array(linhas);
    this.pz = new Float32Array(linhas); this.pw = new Float32Array(linhas);
    this.geo = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(new Float32Array(linhas * 6), 3);
    this.aF = new THREE.BufferAttribute(new Float32Array(linhas * 4), 2);
    if (this.aPos.setUsage && THREE.DynamicDrawUsage) {
      this.aPos.setUsage(THREE.DynamicDrawUsage); this.aF.setUsage(THREE.DynamicDrawUsage);
    }
    this.geo.setAttribute('position', this.aPos);
    this.geo.setAttribute('aF', this.aF);
    for (i = 0; i < linhas - 1; i++) {
      idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    this.geo.setIndex(idx);
    this.mat = material;
    this.mesh = new THREE.Mesh(this.geo, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = ordem;
    this.mesh.visible = false;
  }
  Fita.prototype.tirarPrimeiro = function () {
    this.cx.copyWithin(0, 1); this.cy.copyWithin(0, 1); this.cz.copyWithin(0, 1);
    this.cw.copyWithin(0, 1); this.ci.copyWithin(0, 1); this.n--;
  };
  Fita.prototype.empurrar = function (x, y, z, w, idade) {
    var u = this.n - 1, d;
    if (u >= 0) {
      d = (x - this.cx[u]) * (x - this.cx[u]) + (y - this.cy[u]) * (y - this.cy[u]) + (z - this.cz[u]) * (z - this.cz[u]);
      if (d < 0.0002) return;
      if (d > 12) this.n = 0; // salto grande: não liga pontos soltos
    }
    if (this.n >= this.max) this.tirarPrimeiro();
    u = this.n++;
    this.cx[u] = x; this.cy[u] = y; this.cz[u] = z; this.cw[u] = w; this.ci[u] = idade || 0;
  };
  Fita.prototype.arco = function (x, y, z, rx, ry, a0, a1, w, vida) {
    var i, k, a, n = 9;
    this.n = 0;
    for (i = 0; i < n; i++) {
      k = i / (n - 1); a = a0 + (a1 - a0) * k;
      this.empurrar(x + Math.cos(a) * rx, y + Math.sin(a) * ry, z, w, (1 - k) * vida * 0.6);
    }
  };
  Fita.prototype.envelhecer = function (dt, vida) {
    for (var i = 0; i < this.n; i++) this.ci[i] += dt;
    while (this.n > 0 && this.ci[0] > vida) this.tirarPrimeiro();
  };
  Fita.prototype.montar = function (vida, vertical) {
    var n = this.n, sub = this.sub, L = 0, i, s, t, t2, t3, i0, i2, i3, w, u, tx, ty, l, nx, ny, a, b, j;
    if (n < 2) { this.mesh.visible = false; return; }
    function cr(v, p0, p1, p2, p3) {
      return 0.5 * (2 * v[p1] + (v[p2] - v[p0]) * t + (2 * v[p0] - 5 * v[p1] + 4 * v[p2] - v[p3]) * t2 + (3 * v[p1] - v[p0] - 3 * v[p2] + v[p3]) * t3);
    }
    for (i = 0; i < n - 1; i++) {
      i0 = i > 0 ? i - 1 : 0; i2 = i + 1; i3 = i + 2 < n ? i + 2 : n - 1;
      for (s = 0; s < sub; s++) {
        t = s / sub; t2 = t * t; t3 = t2 * t;
        this.px[L] = cr(this.cx, i0, i, i2, i3);
        this.py[L] = cr(this.cy, i0, i, i2, i3);
        this.pz[L] = cr(this.cz, i0, i, i2, i3);
        w = 1 - (this.ci[i] + (this.ci[i2] - this.ci[i]) * t) / vida;
        this.pw[L] = (this.cw[i] + (this.cw[i2] - this.cw[i]) * t) * (0.4 + 0.6 * limitar(w, 0, 1));
        L++;
      }
    }
    this.px[L] = this.cx[n - 1]; this.py[L] = this.cy[n - 1];
    this.pz[L] = this.cz[n - 1]; this.pw[L] = this.cw[n - 1]; L++;
    a = this.aPos.array; b = this.aF.array;
    for (i = 0; i < L; i++) {
      i0 = i > 0 ? i - 1 : 0; i2 = i < L - 1 ? i + 1 : i;
      tx = this.px[i2] - this.px[i0]; ty = this.py[i2] - this.py[i0];
      l = Math.sqrt(tx * tx + ty * ty);
      if (vertical || l < 0.0005) { nx = 0; ny = 1; } else { nx = -ty / l; ny = tx / l; }
      u = i / (L - 1);
      w = this.pw[i];
      if (!vertical) w *= Math.min(1, u * 1.6 + 0.05) * Math.min(1, (1 - u) * 9 + 0.25);
      j = i * 6;
      a[j] = this.px[i] + nx * w; a[j + 1] = this.py[i] + ny * w; a[j + 2] = this.pz[i];
      a[j + 3] = this.px[i] - nx * w; a[j + 4] = this.py[i] - ny * w; a[j + 5] = this.pz[i];
      j = i * 4;
      b[j] = u; b[j + 1] = 1; b[j + 2] = u; b[j + 3] = -1;
    }
    this.geo.setDrawRange(0, (L - 1) * 6);
    this.aPos.needsUpdate = true; this.aF.needsUpdate = true;
    this.mesh.visible = true;
  };

  function Pool(max, fabrica) {
    this.l = []; this.c = 0;
    for (var i = 0; i < max; i++) this.l.push(fabrica());
  }
  Pool.prototype.pegar = function () {
    var l = this.l, n = l.length, i, k;
    for (i = 0; i < n; i++) {
      k = (this.c + i) % n;
      if (!l[k].on) { this.c = (k + 1) % n; l[k].on = true; return l[k]; }
    }
    k = this.c; this.c = (k + 1) % n; // cheio: recicla em vez de criar
    return l[k];
  };
  Pool.prototype.limpar = function () {
    for (var i = 0; i < this.l.length; i++) this.l[i].on = false;
  };

  // ==========================================================
  // TRAJETÓRIAS RESERVA (só se o jogo não mandar `lamina`)
  // ==========================================================
  var PONTA = {
    leve: { reto: true, y: 1.22, xi: -0.35, r: 0.90 },
    baixo: { reto: true, y: 0.14, xi: -0.25, r: 0.90 },
    medio: { a: 115, b: -38, y: 1.10, r: 0.88 },
    pesado: { a: 140, b: -36, y: 1.10, r: 0.90 },
    aereo: { a: 150, b: -200, y: 1.00, r: 0.62 },
    chute: { a: 200, b: -25, y: 1.35, r: 0.80 },
    chaoticWhip: { a: 90, b: -1350, y: 1.00, r: 0.40 },
    chaoticWhipFrenzy: { a: 90, b: -1350, y: 1.05, r: 0.58 }
  };

  var LIVRE = 0, JUNTAR = 1, ORBITA = 2, CHAO = 3, CHUVA = 4;
  var ESTRELA = 0, COSMICA = 1, ANEL = 2, BRILHO = 3, SOMBRA = 4, AREA = 5, CORACAO = 6;

  // ==========================================================
  // CAMADA VISUAL
  // ==========================================================
  function montarCamada(THREE, cena, op) {
    var V = ERIS.visual, I = V.intensidade;
    var q = V.qualidade[op.qualidade] || V.qualidade.media;
    var cam = op.ladoCamera === -1 ? -1 : 1;
    var defs = op.saidaLinear ? { ERIS_LINEAR: 1 } : {};
    var uT = { value: 0 }, uBrilho = { value: I.brilho };
    var raiz = new THREE.Group();
    raiz.name = 'ERIS_camada_visual';

    // ---------- materiais ----------
    function material(vs, fs, uni, transparente) {
      uni.uT = uT; uni.uBrilho = uBrilho;
      return new THREE.ShaderMaterial({
        vertexShader: vs, fragmentShader: fs, uniforms: uni, defines: defs,
        transparent: transparente, depthWrite: !transparente, depthTest: true,
        side: transparente ? THREE.DoubleSide : THREE.FrontSide, toneMapped: false
      });
    }
    function cor3(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
    var matCristal = material(VS_SOLIDO, FS_SOLIDO, {
      uPrisma: { value: 0.36 }, uNucleo: { value: 0.62 },
      uClaro: { value: cor3(rgb(ERIS.cores.nucleo)) }, uEscuro: { value: cor3(rgb(ERIS.cores.escuro)) }
    }, false);
    var matMaca = material(VS_SOLIDO, FS_SOLIDO, {
      uPrisma: { value: 0 }, uNucleo: { value: 0.26 },
      uClaro: { value: cor3([1, 0.96, 0.72]) }, uEscuro: { value: cor3([0.36, 0.13, 0.05]) }
    }, false);
    var matChapa = material(VS_CHAPA, FS_CHAPA, {}, true);
    var matEsfera = material(VS_ESFERA, FS_ESFERA, {}, true);
    function matFita(facetas) {
      return material(VS_FITA, FS_FITA, {
        uOuro: { value: 0 }, uQuebra: { value: 1 }, uFacetas: { value: facetas }
      }, true);
    }

    // ---------- 6 malhas no total = no máximo 6 draw calls ----------
    var loteCristal = new Lote(THREE, malhaCristal(), matCristal, V.limites.cristais, 0);
    var loteMaca = new Lote(THREE, malhaMaca(), matMaca, V.limites.macas + 1, 0);
    var loteChapa = new Lote(THREE, null, matChapa, V.limites.chapas + 2, 2);
    var fitaA = new Fita(THREE, matFita(14), 18, 3, 3); // chicote
    var fitaB = new Fita(THREE, matFita(14), 26, 3, 3); // maçã, voltas, chicotadas
    var loteEsfera = new Lote(THREE, null, matEsfera, (V.limites.esferas + 8) * 3, 4);
    var pecas = [loteCristal, loteMaca, loteChapa, fitaA, fitaB, loteEsfera];
    pecas.forEach(function (p) { raiz.add(p.mesh); });

    // ---------- pools ----------
    var cristais = new Pool(V.limites.cristais, function () {
      return { on: false, modo: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, comp: 0, esp: 0, cor: C_FX,
        t: 0, vida: 1, grav: 0, ang: 0, va: 0, incl: 0, giro: 0, vg: 0, x0: 0, y0: 0, z0: 0,
        ox: 0, oy: 0, oz: 0, raio: 0, a: 0, w: 0, meio: false };
    });
    var chapas = new Pool(V.limites.chapas, function () {
      return { on: false, tipo: 0, x: 0, y: 0, z: 0, s0: 0, s1: 0, cor: C_FX, t: 0, vida: 1,
        sem: 0, rot: 0, plano: false, arco: true, segue: false, vy: 0 };
    });
    var esferas = new Pool(V.limites.esferas, function () {
      return { on: false, x: 0, y: 0, z: 0, vy: 0, raio: 0, cor: C_ESFERAS[0], sem: 0, t: 0 };
    });
    var macas = new Pool(V.limites.macas, function () {
      return { on: false, x: 0, y: 0, z: 0, vy: 0, raio: 0, ang: 0, va: 0, t: 0 };
    });

    // ---------- estado lido do jogo ----------
    var E = { acao: 'idle', fase: '', u: 0, x: 0, y: 0, z: 0, piso: 0, lado: 1,
      px: 0, py: 1, pz: 0, mx: 0, my: 1.3, mz: 0, ax: 1.6, ay: 0, az: 0, proj: null, temp: null };
    var acaoAnt = '', faseAnt = '', uAnt = -1, xAnt = 0, tempo = 0, dtA = 0.016;
    var acum = 0, acumChuva = 0, acumBrilho = 0, passoChao = 0, relogioIdle = 0, noAr = false;
    var iChicotada = 0, iChuva = 0, areaT = 0;
    var vidaA = 0.18, vidaB = 0.2, verticalB = false;
    var voo = { on: false, tipo: '', x: 0, y: 0, z: 0, lado: 1, vel: 0, dist: 0, max: 0, t: 0, fim: 0, externo: false };

    var camada = {
      ativa: true,
      // Inclinações pequenas (radianos) para um grupo por fora do modelo.
      pose: { inclina: 0, balanco: 0 },
      // Sugestões de visibilidade; quem manda é o jogo.
      sugestao: { corpo: true, chicote: false, maca: false },
      raiz: raiz
    };

    function defDe(a) { return ERIS.basicos[a] || ERIS.especiais[a] || ERIS.ultimates[a] || null; }
    function cruzou(v) { return uAnt < v && E.u >= v; }
    function qtd(n) { return Math.max(1, Math.round(n * q * I.cristais)); }

    function lerEstado(e) {
      if (!e) { E.proj = null; return; }
      var d, k, g, a, R;
      E.acao = e.acao || 'idle';
      E.fase = e.fase || '';
      E.u = limitar(num(e.u, 0), 0, 1);
      E.x = num(e.x, E.x); E.y = num(e.y, E.y); E.z = num(e.z, E.z);
      E.piso = num(e.piso, 0);
      E.lado = e.lado === -1 ? -1 : 1;
      E.proj = e.projetil || null;
      E.temp = e.tempestade && e.tempestade.ativa ? e.tempestade : null;
      if (e.alvo) { E.ax = num(e.alvo.x, E.ax); E.ay = num(e.alvo.y, E.piso); E.az = num(e.alvo.z, E.z); }
      if (e.maoE) { E.mx = e.maoE.x; E.my = e.maoE.y; E.mz = e.maoE.z; }
      else {
        E.mx = E.x + E.lado * (E.acao === 'entrada' ? 0.12 : 0.42);
        E.my = E.y + 1.30; E.mz = E.z + cam * 0.16;
      }
      if (e.lamina) { E.px = e.lamina.x; E.py = e.lamina.y; E.pz = e.lamina.z; return; }
      g = PONTA[E.acao]; d = defDe(E.acao);
      if (!g || !d) { E.px = E.x + E.lado * 0.5; E.py = E.y + 1; E.pz = E.z; return; }
      k = d.a0 === undefined ? E.u : limitar((E.u - d.a0) / (d.a1 - d.a0), 0, 1);
      R = d.reach * g.r;
      if (g.reto) {
        k = suave(k);
        E.px = E.x + E.lado * R * (g.xi + (1 - g.xi) * k);
        E.py = E.y + g.y + Math.sin(k * Math.PI) * 0.07;
        E.pz = E.z + cam * (0.55 - 0.45 * k);
      } else {
        a = (g.a + (g.b - g.a) * k) * Math.PI / 180;
        E.px = E.x + E.lado * Math.cos(a) * R;
        E.py = Math.max(E.piso + 0.06, E.y + g.y + Math.sin(a) * R);
        E.pz = E.z + cam * 0.12;
      }
    }

    // ---------- emissores ----------
    function cristal(modo, x, y, z, vx, vy, vz, comp, cor, vida) {
      var p = cristais.pegar();
      p.modo = modo; p.x = p.x0 = x; p.y = p.y0 = y; p.z = p.z0 = z;
      p.vx = vx; p.vy = vy; p.vz = vz;
      p.comp = comp; p.esp = comp * 0.92; p.cor = cor; p.t = 0; p.vida = vida; p.grav = 9;
      p.ang = sorte() * TAU; p.va = entre(-11, 11); p.incl = entre(-0.6, 0.6);
      p.giro = sorte() * TAU; p.vg = entre(-6, 6);
      p.ox = p.oy = p.oz = 0; p.raio = 0; p.a = 0; p.w = 0; p.meio = false;
      return p;
    }
    function cacos(n, x, y, z, forca, tam, lista, empurra) {
      var i, a, f;
      n = qtd(n);
      for (i = 0; i < n; i++) {
        a = sorte() * TAU; f = forca * entre(0.45, 1);
        cristal(LIVRE, x, y, z, Math.cos(a) * f + (empurra || 0), Math.abs(Math.sin(a)) * f * 0.9 + 0.8,
          entre(-0.4, 0.4) * forca, tam * entre(0.6, 1.25), corDe(lista || C_ARCO), entre(0.36, 0.72));
      }
    }
    function cravado(x, z, comp, lean, vida, atraso, cor) {
      var p = cristal(CHAO, x, E.piso, z, 0, 0, 0, comp, cor || corArco(), vida);
      p.ang = lean; p.va = 0; p.vg = 0; p.incl = entre(-0.2, 0.2); p.t = -(atraso || 0);
      return p;
    }
    function chapa(tipo, x, y, z, s0, s1, cor, vida, atraso) {
      var c = chapas.pegar();
      c.tipo = tipo; c.x = x; c.y = y; c.z = z; c.s0 = s0; c.s1 = s1; c.cor = cor;
      c.vida = vida; c.t = -(atraso || 0); c.sem = sorte() * 9;
      c.rot = tipo === BRILHO || tipo === CORACAO ? 0 : sorte() * TAU;
      c.plano = false; c.arco = true; c.segue = false; c.vy = 0;
      return c;
    }
    function anelChao(x, z, s0, s1, cor, vida, arco, atraso) {
      var c = chapa(ANEL, x, E.piso + 0.03, z, s0, s1, cor, vida, atraso);
      c.plano = true; c.arco = arco !== false;
      return c;
    }
    function brilhos(n, x, y, z, raio, tam, lista, vida) {
      n = qtd(n);
      for (var i = 0; i < n; i++) {
        chapa(BRILHO, x + entre(-raio, raio), y + entre(-raio, raio), z + cam * 0.1,
          tam * 0.5, tam * entre(0.8, 1.2), corDe(lista), vida * entre(0.7, 1.2), i * 0.018);
      }
    }
    function chuvaCristal(x, z, comp, vel, altura) {
      var p = cristal(CHUVA, x, E.piso + altura, z, 0, -vel, 0, comp, corArco(), 3);
      p.ang = Math.PI + entre(-0.12, 0.12); p.va = 0; p.incl = 0;
    }
    function soltarDaPonta(taxa, tam) {
      acum += dtA * taxa * q * I.cristais;
      while (acum >= 1) {
        acum -= 1;
        cristal(LIVRE, E.px, E.py, E.pz, E.lado * entre(-0.6, 2.2), entre(-0.2, 2.2), entre(-0.8, 0.8),
          tam * entre(0.7, 1.3), corArco(), entre(0.24, 0.46));
      }
    }

    // ---------- explosões compostas ----------
    // Chapas grandes ficam ATRÁS dos corpos para não esconder ninguém.
    function explosaoCristal(x, y, z, tam, n) {
      tam *= I.explosao;
      chapa(ESTRELA, x, y, z - cam * 0.38, tam * 0.35, tam, C_FX, 0.34);
      chapa(ANEL, x, y, z - cam * 0.30, tam * 0.25, tam * 1.15, C_CIANO, 0.36, 0.03);
      anelChao(x, z, tam * 0.2, tam * 1.05, C_FX, 0.42);
      cacos(n, x, y, z, 2.6 + tam * 2.2, 0.085, C_ARCO, 0);
      brilhos(4, x, y, z, tam * 0.45, 0.24, C_ARCO, 0.26);
    }
    function explosaoCosmica(x, y, z, tam, atraso, frente) {
      tam *= I.explosao;
      chapa(COSMICA, x, y, z + (frente ? cam * 0.22 : -cam * 0.38), tam * 0.3, tam, corDe(C_ESFERAS), 0.42, atraso);
      chapa(ANEL, x, y, z - cam * 0.30, tam * 0.3, tam * 1.2, C_ESFERAS[4], 0.34, (atraso || 0) + 0.04).arco = false;
    }
    function explosaoDourada(x, y, z, tam, n) {
      tam *= I.explosao;
      chapa(ESTRELA, x, y, z - cam * 0.38, tam * 0.35, tam, C_OURO, 0.36).arco = false;
      chapa(COSMICA, x, y, z - cam * 0.32, tam * 0.2, tam * 0.72, C_OUROS[1], 0.44, 0.05).arco = false;
      anelChao(x, z, tam * 0.2, tam * 0.95, C_OURO, 0.40, false);
      cacos(n, x, y, z, 2.4 + tam * 1.9, 0.08, C_OUROS, 0);
      cacos(n * 0.4, x, y, z, 2.2 + tam * 1.6, 0.07, C_ARCO, 0);
    }
    function coroaNoChao(x, z, n, raio, comp, vida) {
      n = qtd(n);
      for (var i = 0; i < n; i++) {
        var k = n > 1 ? i / (n - 1) * 2 - 1 : 0;
        cravado(x + k * raio, z + entre(-0.35, 0.35), comp * entre(0.65, 1.15), k * 0.65, vida * entre(0.8, 1.1), Math.abs(k) * 0.05);
      }
    }
    function encerrarOrbitas() {
      var l = cristais.l, i;
      for (i = 0; i < l.length; i++) {
        if (l[i].on && l[i].modo === ORBITA) l[i].vida = Math.min(l[i].vida, Math.max(0, l[i].t) + 0.16);
      }
    }
    function orbitar(n, raio, yMin, yMax, vida, vel, meio) {
      n = qtd(n);
      for (var i = 0; i < n; i++) {
        var p = cristal(ORBITA, E.x, E.y + 1, E.z, 0, 0, 0, entre(0.07, 0.13), C_ARCO[i % C_ARCO.length], vida);
        p.a = i / n * TAU; p.raio = raio * entre(0.9, 1.1); p.w = vel;
        p.oy = yMin + (yMax - yMin) * ((i * 0.618) % 1);
        p.meio = !!meio; p.ang = entre(-0.3, 0.3); p.va = 0; p.vg = 2.4;
      }
    }
    function avisarQueda(nome) {
      if (typeof op.aoMomentoQueda === 'function') op.aoMomentoQueda(nome);
    }

    // ---------- MOVIMENTO ----------
    function comecarDash() {
      var i, n = qtd(14);
      for (i = 0; i < n; i++) { // abaixo do rosto
        cristal(LIVRE, E.x + entre(-0.22, 0.22), E.y + entre(0.15, 1.18), E.z + entre(-0.2, 0.2),
          entre(-1.6, 1.6), entre(0.2, 2.0), entre(-0.8, 0.8), entre(0.07, 0.14), corArco(), entre(0.24, 0.42)).grav = 3;
      }
      anelChao(E.x, E.z, 0.15, 0.6, C_CIANO, 0.24);
    }
    function terminarDash() {
      var i, n = qtd(11), a, p;
      for (i = 0; i < n; i++) {
        a = i / n * TAU;
        p = cristal(JUNTAR, E.x + Math.cos(a) * 0.75, E.y + 0.65 + Math.sin(a) * 0.55, E.z - cam * 0.2,
          0, 0, 0, entre(0.08, 0.14), corArco(), 0.17);
        p.ox = Math.cos(a) * 0.12; p.oy = 0.65 + Math.sin(a) * 0.35; p.oz = -cam * 0.12;
        p.ang = -a - Math.PI / 2; p.va = 0;
      }
      anelChao(E.x, E.z, 0.55, 0.2, C_FX, 0.18);
      brilhos(2, E.x, E.y + 0.7, E.z, 0.35, 0.18, C_ARCO, 0.2);
    }
    function movimento() {
      var alto = E.y > E.piso + 0.18;
      if (noAr && !alto) { // peso na aterrissagem
        anelChao(E.x, E.z, 0.12, 0.55, C_FX, 0.24);
        cacos(4, E.x, E.piso + 0.06, E.z, 1.6, 0.05, C_ARCO, 0);
      }
      noAr = alto;
      if (E.acao === 'dash') {
        acum += dtA * 70 * q * I.cristais;
        while (acum >= 1) {
          acum -= 1;
          cristal(LIVRE, E.x, E.y + entre(0.2, 1.15), E.z - cam * entre(0, 0.25),
            entre(-0.5, 0.5), entre(-0.2, 0.6), 0, entre(0.06, 0.12), corArco(), entre(0.18, 0.30)).grav = 1;
        }
      } else if (E.acao === 'correr') {
        if (cruzou(0.05) || cruzou(0.55)) cacos(2, E.x - E.lado * 0.12, E.piso + 0.04, E.z, 1.0, 0.04, C_ARCO, -E.lado * 0.8);
      } else if (E.acao === 'idle') {
        relogioIdle += dtA;
        if (relogioIdle > 1.7) {
          relogioIdle = 0;
          chapa(BRILHO, E.x + entre(-0.5, 0.5), E.y + entre(0.3, 1.1), E.z - cam * 0.25, 0.05, 0.13, corArco(), 0.42);
        }
      }
    }
    function atualizarPose() {
      var o = camada.pose, inc = 0, bal = 0, d, f = 1 - Math.exp(-dtA * 14), onda = Math.sin(tempo * Math.PI);
      switch (E.acao) {
        case 'idle': inc = onda * 0.012; bal = Math.sin(tempo * Math.PI + 0.9) * 0.016; break;
        case 'andar': inc = 0.028 + Math.sin(E.u * TAU * 2) * 0.008; bal = Math.sin(E.u * TAU) * 0.014; break;
        case 'andarTras': inc = -0.022; bal = Math.sin(E.u * TAU) * 0.012; break;
        case 'correr': inc = 0.085 + Math.sin(E.u * TAU * 2) * 0.012; break;
        case 'pular': inc = 0.035 * (1 - E.u); break;
        case 'defender': inc = -0.035; break;
        case 'apanhar': inc = -0.07 * (1 - suave(E.u)); break;
        case 'apanharForte': inc = -0.11 * (1 - suave(E.u)); break;
        default:
          d = ERIS.basicos[E.acao];
          if (d) inc = E.u < d.a0 ? -0.045 * d.power : 0.065 * d.power * (1 - suave((E.u - d.a0) / (1 - d.a0)));
      }
      o.inclina += (inc - o.inclina) * f;
      o.balanco += (bal - o.balanco) * f;
      if (op.grupoCorpo) {
        op.grupoCorpo.rotation.z = -E.lado * o.inclina;
        op.grupoCorpo.rotation.x = o.balanco;
      }
    }

    // ---------- BÁSICOS ----------
    function basico(nome, d) {
      var ativo = E.u >= d.a0 - 0.06 && E.u <= d.a1 + 0.03, x, c, i, n;
      vidaA = 0.13 + 0.08 * d.power;
      if (ativo) {
        fitaA.empurrar(E.px, E.py, E.pz, d.trailW * I.rastro);
        soltarDaPonta(24 + 30 * d.power, 0.05 + 0.025 * d.power);
      }
      if (nome === 'pesado' && cruzou(d.a1 - 0.05)) {
        x = E.x + E.lado * d.reach * 0.80;
        anelChao(x, E.z, 0.15, 0.95, C_FX, 0.40);
        anelChao(x, E.z, 0.10, 0.62, C_CIANO, 0.30, true, 0.05);
        n = qtd(8);
        for (i = 0; i < n; i++) { // onda dentro do alcance real
          cravado(E.x + E.lado * d.reach * (0.55 + 0.45 * i / n), E.z + entre(-0.28, 0.28),
            entre(0.12, 0.24), E.lado * entre(0.15, 0.5), entre(0.34, 0.48), i * 0.016);
        }
        cacos(7, x, E.piso + 0.08, E.z, 3.0, 0.07, C_ARCO, E.lado * 0.6);
      } else if (nome === 'baixo' && ativo && Math.abs(E.px - passoChao) > 0.20) {
        passoChao = E.px;
        cravado(E.px, E.pz, entre(0.07, 0.13), E.lado * 0.7, 0.26, 0);
      } else if (nome === 'aereo' && cruzou(d.a0)) {
        c = chapa(ANEL, E.x, E.y + 0.95, E.z - cam * 0.3, 0.55, 1.20, C_FX, 0.26); c.segue = true;
      } else if (nome === 'chute' && cruzou(d.a0 + 0.04)) {
        c = chapa(ANEL, E.x, E.y + 1.25, E.z - cam * 0.35, 0.7, 1.45, C_CIANO, 0.24); c.segue = true;
      }
    }

    // ---------- ESPECIAIS ----------
    function chaoticWhip(d) {
      var c;
      vidaA = 0.26;
      if (E.u >= d.a0 - 0.05 && E.u <= d.a1) {
        fitaA.empurrar(E.px, E.py, E.pz, d.trailW * 1.1 * I.rastro);
        soltarDaPonta(46, 0.07);
        if (Math.abs(E.x - passoChao) > 0.30) { // mostra a distância percorrida
          passoChao = E.x;
          cravado(E.x - E.lado * 0.15, E.z + entre(-0.25, 0.25), entre(0.10, 0.17), -E.lado * 0.45, 0.46, 0);
        }
        if (cruzou(0.32) || cruzou(0.46) || cruzou(0.60) || cruzou(0.74)) {
          c = chapa(ANEL, E.x, E.y + 1.0, E.z - cam * 0.36, 0.95, 1.40, C_FX, 0.24); c.segue = true;
        }
      }
    }
    function iniciarVoo(tipo, d) {
      voo.on = true; voo.tipo = tipo; voo.externo = false; voo.t = 0; voo.fim = 0; voo.dist = 0;
      voo.x = E.mx; voo.y = E.my; voo.z = E.mz; voo.lado = E.lado; voo.max = d.reach;
      voo.vel = d.reach / ((d.a1 - d.spawnU) * d.dur);
      if (tipo === 'goldenApple') {
        fitaB.n = 0; fitaB.mat.uniforms.uOuro.value = 1; fitaB.mat.uniforms.uQuebra.value = 1;
        verticalB = false; vidaB = 0.22;
      }
    }
    function desenharEsfera(x, y, z, raio, cor, sem, dx, dy) {
      var i, s;
      if (dx || dy) {
        for (i = 2; i > 0; i--) {
          s = i === 2 ? 0.46 : 0.70;
          loteEsfera.por(x - dx * raio * i * 1.05, y - dy * raio * i * 1.05, z - cam * 0.02 * i, raio * s,
            cor[0], cor[1], cor[2], sem + i, 1, 0, 0, 0);
        }
      }
      loteEsfera.por(x, y, z, raio, cor[0], cor[1], cor[2], sem, 0, 0, 0, 0);
    }
    function desenharMaca(x, y, z, raio, ang) {
      loteMaca.por(x, y, z, raio, Math.sin(ang), Math.cos(ang), 0, ang * 0.7, C_OURO[0], C_OURO[1], C_OURO[2], raio);
    }
    function discordSpheres(d) {
      var i, a, k;
      if (E.u < d.spawnU) {
        k = suave(E.u / (d.spawnU * 0.9));
        for (i = 0; i < 3; i++) {
          a = i / 3 * TAU + tempo * 7;
          desenharEsfera(E.mx + Math.cos(a) * 0.24 * k, E.my + 0.18 + Math.sin(a) * 0.13 * k, E.mz + Math.sin(a) * 0.14,
            0.11 * k, C_ESFERAS[i], i * 2.1, 0, 0);
        }
      }
      if (cruzou(d.spawnU)) {
        iniciarVoo('discordSpheres', d);
        chapa(ANEL, E.mx, E.my, E.mz - cam * 0.1, 0.1, 0.5, C_ESFERAS[1], 0.22).arco = false;
      }
    }
    function goldenApple(d) {
      if (cruzou(0.08)) brilhos(3, E.mx, E.my, E.mz, 0.12, 0.17, C_OUROS, 0.26);
      if (cruzou(d.spawnU)) {
        iniciarVoo('goldenApple', d);
        chapa(ANEL, E.mx, E.my, E.mz - cam * 0.1, 0.08, 0.42, C_OURO, 0.2).arco = false;
      }
    }
    function atualizarVoo() {
      var i, a, r, k = 1;
      if (!voo.on) return;
      voo.t += dtA;
      if (voo.fim > 0) { // some encolhendo, nunca parado no ar
        voo.fim -= dtA;
        if (voo.fim <= 0) { voo.on = false; return; }
        k = voo.fim / 0.12;
      }
      if (E.proj && voo.fim <= 0) {
        voo.externo = true;
        voo.x = num(E.proj.x, voo.x); voo.y = num(E.proj.y, voo.y); voo.z = num(E.proj.z, voo.z);
      } else if (voo.externo) {
        if (voo.fim <= 0) voo.fim = 0.12;
      } else {
        voo.x += voo.lado * voo.vel * dtA;
        voo.dist += voo.vel * dtA;
        voo.y += (E.piso + 1.08 - voo.y) * Math.min(1, dtA * 5);
        if (voo.dist > voo.max && voo.fim <= 0) voo.fim = 0.12;
      }
      if (voo.t > 4 && voo.fim <= 0) voo.fim = 0.12; // trava de segurança
      if (voo.tipo === 'discordSpheres') {
        r = 0.24 * Math.min(1, voo.t * 6);
        for (i = 0; i < 3; i++) {
          a = i / 3 * TAU + voo.t * 9;
          desenharEsfera(voo.x - voo.lado * i * 0.16, voo.y + Math.sin(a) * r, voo.z + Math.cos(a) * r,
            (0.17 - i * 0.015) * k, C_ESFERAS[i], i * 2.1, voo.lado, 0);
        }
      } else {
        desenharMaca(voo.x, voo.y, voo.z, 0.13 * k, voo.t * 11 * voo.lado);
        if (voo.fim <= 0) {
          fitaB.empurrar(voo.x, voo.y, voo.z, ERIS.especiais.goldenApple.trailW * 0.8 * I.rastro);
          acumBrilho += dtA * 22 * q;
          if (acumBrilho >= 1) {
            acumBrilho -= 1;
            cristal(LIVRE, voo.x, voo.y, voo.z, -voo.lado * entre(0, 1), entre(-0.4, 1), entre(-0.4, 0.4),
              entre(0.03, 0.06), corDe(C_OUROS), 0.32);
          }
        }
      }
    }

    // ---------- AGARRÃO ----------
    function agarrao() {
      var g = V.agarrao, k, n, i, f, a;
      if (cruzou(g.enrolaDe)) orbitar(9, 1.05, 0.3, 1.1, 1.6, 7, true);
      if (E.u >= g.enrolaDe && E.u < g.soltaEm) {
        k = suave((E.u - g.enrolaDe) / (g.enrolaAte - g.enrolaDe));
        n = Math.max(2, Math.ceil(k * 24) + 1);
        fitaB.n = 0;
        for (i = 0; i < n; i++) { // 3 voltas reais: a metade de trás fica atrás do corpo
          f = i / (n - 1) * k; a = f * 3 * TAU + tempo * 2.5;
          fitaB.empurrar(E.ax + Math.cos(a) * 0.36, E.ay + 0.42 + f * 0.72, E.az + Math.sin(a) * 0.36, 0.055 * I.rastro, 0);
        }
        fitaB.mat.uniforms.uOuro.value = 0; fitaB.mat.uniforms.uQuebra.value = 0;
        verticalB = true; vidaB = 0.2;
      }
      if (cruzou(g.soltaEm)) {
        fitaB.n = 0; verticalB = false; fitaB.mat.uniforms.uQuebra.value = 1;
        encerrarOrbitas();
        cacos(8, E.ax, E.ay + 0.8, E.az, 2.6, 0.06, C_ARCO, E.lado * 0.8);
      }
      if (E.u >= g.enrolaAte) {
        vidaA = 0.20;
        fitaA.empurrar(E.px, E.py, E.pz, 0.13 * I.rastro);
      }
    }

    // ---------- ULTIMATES ----------
    function frenzy(d) {
      var g = V.frenzy, a, y, lado, passo;
      vidaA = 0.20;
      if (E.fase !== 'recuperacao') fitaA.empurrar(E.px, E.py, E.pz, d.trailW * I.rastro);
      if (E.fase === 'dash') {
        soltarDaPonta(50, 0.07);
        if (Math.abs(E.x - passoChao) > 0.28) {
          passoChao = E.x;
          cravado(E.x, E.z + entre(-0.25, 0.25), entre(0.10, 0.18), -E.lado * 0.5, 0.42, 0);
        }
      }
      if (E.fase !== 'cine') return;
      passo = (g.ate - g.de) / g.chicotadas;
      while (iChicotada < g.chicotadas && E.u >= g.de + passo * iChicotada) {
        lado = iChicotada % 2 ? -1 : 1;
        a = iChicotada * 2.4;
        y = E.ay + 0.55 + (iChicotada % 3) * 0.28;
        fitaB.mat.uniforms.uOuro.value = 0; fitaB.mat.uniforms.uQuebra.value = 1;
        verticalB = false; vidaB = 0.24;
        fitaB.arco(E.ax, y, E.az + cam * 0.32, 0.85, 0.58, a, a + lado * 2.7, 0.12 * I.rastro, vidaB);
        chapa(ESTRELA, E.ax + Math.cos(a) * 0.22, y, E.az + cam * 0.30, 0.14, 0.40 + iChicotada * 0.02, corArco(), 0.17);
        cacos(3, E.ax, y, E.az, 2.8, 0.06, C_ARCO, lado * 1.1);
        iChicotada++;
      }
      if (cruzou(g.final)) {
        explosaoCristal(E.ax, E.ay + 0.9, E.az, 2.2, 26);
        coroaNoChao(E.ax, E.az, 9, 1.35, 0.32, 0.9);
        chapa(ANEL, E.ax, E.ay + 0.9, E.az - cam * 0.42, 0.5, 2.6, C_ROSA, 0.46, 0.09);
        avisarQueda('chaoticWhipFrenzy');
      }
    }
    function gota(k) {
      var min = op.arena ? num(op.arena.min, -6) : E.ax - 3.6;
      var max = op.arena ? num(op.arena.max, 6) : E.ax + 3.6;
      var x = k % 3 === 0 ? E.ax + entre(-0.45, 0.45) : entre(min, max);
      var z = E.az + (k % 3 === 0 ? 0 : entre(-0.7, 0.35) * cam), o;
      if (k % 4 === 0) {
        o = esferas.pegar();
        o.x = x; o.y = E.piso + 5.2; o.z = z; o.vy = -entre(10.5, 12.5); o.raio = entre(0.17, 0.25);
        o.cor = corDe(C_ESFERAS); o.sem = sorte() * 9; o.t = 0;
      } else if (k % 8 === 2) {
        o = macas.pegar();
        o.x = x; o.y = E.piso + 5.2; o.z = z; o.vy = -entre(9.5, 11.5); o.raio = 0.17;
        o.ang = sorte() * TAU; o.va = entre(-9, 9); o.t = 0;
      } else {
        chuvaCristal(x, z, entre(0.16, 0.28), entre(11, 14), 5.2);
      }
    }
    function discordRain() {
      var g = V.chuva, i, a, k, passo;
      if (E.fase !== 'cine') return;
      k = suave(E.u / 0.14) * (1 - suave((E.u - g.ate) / 0.08));
      if (k > 0.01) { // energia cósmica orbitando acima das mãos erguidas
        for (i = 0; i < 5; i++) {
          a = i / 5 * TAU + tempo * 4.2;
          desenharEsfera(E.x + Math.cos(a) * 0.72 * k, E.y + 2.0 + Math.sin(a * 2) * 0.08, E.z + Math.sin(a) * 0.45,
            0.12 * k, C_ESFERAS[i], i * 1.7, 0, 0);
        }
      }
      if (cruzou(0.03)) anelChao(E.x, E.z, 0.2, 1.1, C_ESFERAS[1], 0.5, false);
      if (cruzou(0.15)) chapa(ANEL, E.x, E.y + 2.0, E.z - cam * 0.3, 0.2, 1.3, C_ESFERAS[2], 0.42).arco = false;
      passo = (g.ate - g.de) / g.total;
      while (iChuva < g.total && E.u >= g.de + passo * iChuva) {
        if (iChuva % 4 === 0 || iChuva % 8 === 2 || sorte() < 0.35 + q * 0.65) gota(iChuva);
        iChuva++;
      }
      if (cruzou(g.final)) {
        explosaoCosmica(E.ax, E.ay + 0.9, E.az, 2.3, 0);
        explosaoCosmica(E.ax - 0.8, E.ay + 0.5, E.az, 1.2, 0.07);
        explosaoCosmica(E.ax + 0.8, E.ay + 0.6, E.az, 1.2, 0.12);
        explosaoDourada(E.ax, E.ay + 0.7, E.az, 1.3, 8);
        cacos(20, E.ax, E.ay + 1.0, E.az, 6.2, 0.09, C_ARCO, 0);
        coroaNoChao(E.ax, E.az, 7, 1.2, 0.26, 0.9);
        avisarQueda('discordRain');
      }
    }

    // ---------- ENTRADA (mesmos 3,6 s) ----------
    function entrada() {
      var g = V.entrada, D = ERIS.entrada.dur, i, n, a, p, r;
      if (cruzou(0)) {
        n = qtd(28);
        for (i = 0; i < n; i++) {
          a = i / n * TAU + entre(-0.1, 0.1); r = entre(1.5, 2.4);
          p = cristal(JUNTAR, E.x + Math.cos(a) * r, E.y + 0.85 + Math.sin(a) * r * 0.8, E.z - cam * entre(0.1, 0.7),
            0, 0, 0, entre(0.13, 0.26), C_ARCO[i % C_ARCO.length], 0.42);
          p.ox = Math.cos(a) * 0.30; p.oy = 0.82 + Math.sin(a) * 0.62; p.oz = -cam * 0.22;
          p.t = -(i % 4) * 0.02; p.ang = -a - Math.PI / 2; p.va = 0; p.vg = 5;
        }
        anelChao(E.x, E.z, 1.3, 0.35, C_FX, 0.42);
      }
      if (cruzou(g.clarao / D)) { // clarão ciano ATRÁS dela
        chapa(ESTRELA, E.x, E.y + 0.9, E.z - cam * 0.45, 0.5, 1.55 * I.explosao, C_CIANO, 0.34).arco = false;
        chapa(ANEL, E.x, E.y + 0.9, E.z - cam * 0.40, 0.4, 1.7, C_FX, 0.40, 0.04);
        anelChao(E.x, E.z, 0.3, 1.25, C_CIANO, 0.42);
        cacos(12, E.x, E.y + 0.75, E.z - cam * 0.2, 4.2, 0.08, C_ARCO, 0);
        brilhos(5, E.x, E.y + 0.7, E.z - cam * 0.2, 0.65, 0.2, C_ARCO, 0.34);
      }
      if (cruzou(g.orbitaDe / D)) orbitar(10, 0.92, 0.28, 1.12, g.orbitaAte - g.orbitaDe, 2.1, false);
      if (cruzou(g.mordida1 / D)) {
        cacos(7, E.mx, E.my, E.mz, 1.9, 0.035, [C_CIANO], 0);
        brilhos(3, E.mx + E.lado * 0.12, E.my - 0.05, E.mz, 0.09, 0.13, [C_CIANO], 0.28);
      }
      if (cruzou(g.mordida2 / D)) {
        cacos(8, E.mx, E.my, E.mz, 2.1, 0.035, C_OUROS, 0);
        brilhos(3, E.mx + E.lado * 0.12, E.my - 0.05, E.mz, 0.09, 0.14, C_OUROS, 0.28);
        chapa(ESTRELA, E.x, E.y + 0.95, E.z - cam * 0.45, 0.4, 1.25 * I.explosao, C_FX, 0.32).arco = false;
      }
      if (cruzou(g.orbitaAte / D)) encerrarOrbitas();
      if (cruzou(ERIS.entrada.guardaEm / D)) { // a maçã some e a guarda assume
        brilhos(3, E.mx, E.my, E.mz, 0.08, 0.13, C_OUROS, 0.22);
        anelChao(E.x, E.z, 0.25, 0.8, C_FX, 0.28);
      }
    }

    // ---------- VITÓRIA ----------
    function vitoria() {
      var g = V.vitoria, c, bx, by, bz;
      if (cruzou(0.02)) orbitar(5, 0.95, 0.25, 0.95, 2.6, 1.5, false);
      if (cruzou(g.lanca)) brilhos(3, E.mx, E.my, E.mz, 0.1, 0.15, C_OUROS, 0.28);
      if (E.u > g.lanca && E.u < g.pega) { // brilho segue a maçã real, se enviada
        acumBrilho += dtA * 9;
        if (acumBrilho >= 1) {
          acumBrilho -= 1;
          bx = E.proj ? E.proj.x : E.mx; by = E.proj ? E.proj.y : E.my + 0.25; bz = E.proj ? E.proj.z : E.mz;
          chapa(BRILHO, bx + entre(-0.1, 0.1), by, bz + cam * 0.1, 0.04, 0.12, C_OURO, 0.26);
        }
      }
      if (cruzou(g.pega)) {
        cacos(5, E.mx, E.my, E.mz, 1.5, 0.035, C_OUROS, 0);
        chapa(ANEL, E.mx, E.my, E.mz - cam * 0.08, 0.05, 0.3, C_OURO, 0.22).arco = false;
      }
      if (cruzou(g.beijo)) {
        c = chapa(CORACAO, E.x + E.lado * 0.34, E.y + 1.42, E.z + cam * 0.5, 0.05, 0.17, C_ROSA, 0.75); c.vy = 0.32;
        c = chapa(CORACAO, E.x + E.lado * 0.50, E.y + 1.28, E.z + cam * 0.45, 0.03, 0.10, C_FX, 0.65, 0.12); c.vy = 0.38;
      }
    }

    // ---------- PASSIVA ----------
    function tempestade() {
      var x, z, r;
      if (!E.temp) { areaT = 0; acumChuva = 0; return; }
      areaT += dtA;
      x = num(E.temp.x, E.ax); z = num(E.temp.z, E.az); r = num(E.temp.raio, 1.1);
      loteChapa.por(x, E.piso + 0.025, z, r * suave(areaT / 0.18), C_FX[0], C_FX[1], C_FX[2], AREA, 0, 0, 0, 1);
      acumChuva += dtA * 17 * q * I.cristais;
      while (acumChuva >= 1) {
        acumChuva -= 1;
        chuvaCristal(x + entre(-0.9, 0.9) * r, z + entre(-0.4, 0.4), entre(0.11, 0.20), entre(9, 11), 4.6);
      }
    }

    // ---------- IMPACTOS CONFIRMADOS PELO JOGO ----------
    function impacto(acao, ponto) {
      var x = ponto ? num(ponto.x, E.ax) : E.ax;
      var y = ponto ? num(ponto.y, E.ay + 1.05) : E.ay + 1.05;
      var z = ponto ? num(ponto.z, E.az) : E.az;
      var d = ERIS.basicos[acao], f;
      if (d) {
        f = d.power;
        chapa(ESTRELA, x, y, z + cam * 0.28, 0.12, (0.22 + 0.42 * f) * I.explosao, C_FX, 0.15 + 0.07 * f);
        chapa(ANEL, x, y, z - cam * 0.25, 0.15, (0.35 + 0.55 * f) * I.explosao, C_CIANO, 0.24);
        cacos(3 + 8 * f, x, y, z, 2.2 + 2.6 * f, 0.045 + 0.03 * f, C_ARCO, E.lado * (0.8 + f));
        if (acao === 'pesado') coroaNoChao(x, z, 5, 0.6, 0.2, 0.5);
      } else if (acao === 'bloqueio') {
        chapa(ANEL, x, y, z + cam * 0.25, 0.12, 0.42, C_CIANO, 0.18).arco = false;
        cacos(4, x, y, z, 2.0, 0.04, C_ARCO, -E.lado);
      } else if (acao === 'chaoticWhip') {
        explosaoCristal(x, y, z, 1.65, 20);
        coroaNoChao(x, z, 7, 0.95, 0.24, 1.0);
      } else if (acao === 'discordSpheres') {
        voo.on = false;
        explosaoCosmica(x, y, z, 1.7, 0);
        explosaoCosmica(x - 0.45, y + 0.30, z, 0.8, 0.06, true);
        explosaoCosmica(x + 0.45, y - 0.30, z, 0.8, 0.11, true);
        anelChao(x, z, 0.3, 1.6, C_ESFERAS[1], 0.44, false);
        brilhos(5, x, y, z, 0.7, 0.2, C_ESFERAS, 0.3);
      } else if (acao === 'goldenApple') {
        voo.on = false; fitaB.n = 0;
        explosaoDourada(x, y, z, 1.75, 16);
        brilhos(4, x, y, z, 0.6, 0.24, C_OUROS, 0.3);
      } else if (acao === 'agarrao') {
        y = E.piso + 0.35;
        explosaoCristal(x, y, z, 1.35, 15);
        coroaNoChao(x, z, 6, 0.85, 0.22, 0.75);
      }
      // Ultimates: a explosão final já sai na fase 'cine'.
    }

    // ---------- simulação ----------
    function simularCristais() {
      var l = cristais.l, i, p, k, s, sa, ci, cx, cz, alt;
      for (i = 0; i < l.length; i++) {
        p = l[i];
        if (!p.on) continue;
        p.t += dtA;
        if (p.t < 0) continue;
        if (p.t >= p.vida) { p.on = false; continue; }
        s = Math.min(1, (p.vida - p.t) / (p.vida * 0.35));
        alt = p.y;
        if (p.modo === LIVRE) {
          p.vy -= p.grav * dtA;
          p.x += p.vx * dtA; p.y += p.vy * dtA; p.z += p.vz * dtA;
          if (p.y < E.piso + 0.03 && p.vy < 0) {
            p.y = E.piso + 0.03; p.vy *= -0.32; p.vx *= 0.55; p.vz *= 0.55; p.va *= 0.4;
          }
          alt = p.y;
        } else if (p.modo === JUNTAR) {
          k = p.t / p.vida; k = k * k;
          p.x = p.x0 + (E.x + p.ox - p.x0) * k;
          p.y = p.y0 + (E.y + p.oy - p.y0) * k;
          p.z = p.z0 + (E.z + p.oz - p.z0) * k;
          alt = p.y;
          s = Math.min(1, p.t / 0.07) * Math.min(1, (p.vida - p.t) / (p.vida * 0.22));
        } else if (p.modo === ORBITA) {
          p.a += p.w * dtA;
          cx = p.meio ? (E.x + E.ax) * 0.5 : E.x; cz = p.meio ? (E.z + E.az) * 0.5 : E.z;
          p.x = cx + Math.cos(p.a) * p.raio; p.z = cz + Math.sin(p.a) * p.raio * 0.7;
          p.y = E.y + p.oy + Math.sin(p.a * 2 + i) * 0.05;
          alt = p.y;
          s = Math.min(1, p.t / 0.18) * Math.min(1, (p.vida - p.t) / 0.16);
        } else if (p.modo === CHAO) {
          s = Math.min(1, p.t / 0.07) * Math.min(1, (p.vida - p.t) / (p.vida * 0.4));
          alt = E.piso + p.comp * s * 0.55;
        } else { // CHUVA
          p.y += p.vy * dtA; alt = p.y; s = 1;
          if (p.y <= E.piso + p.comp * 0.5) {
            p.on = false;
            cacos(2, p.x, E.piso + 0.06, p.z, 1.9, p.comp * 0.34, C_ARCO, 0);
            cravado(p.x, p.z, p.comp * 0.7, entre(-0.35, 0.35), 0.34, 0, p.cor);
            continue;
          }
        }
        p.ang += p.va * dtA; p.giro += p.vg * dtA;
        sa = Math.sin(p.ang); ci = Math.cos(p.incl);
        loteCristal.por(p.x, alt, p.z, p.comp * s, sa * ci, Math.cos(p.ang) * ci, Math.sin(p.incl), p.giro,
          p.cor[0], p.cor[1], p.cor[2], p.esp * s);
      }
    }
    function simularQuedas() {
      var l = esferas.l, i, o;
      for (i = 0; i < l.length; i++) {
        o = l[i];
        if (!o.on) continue;
        o.t += dtA; o.y += o.vy * dtA;
        if (o.t > 2) { o.on = false; continue; } // nunca fica no ar
        if (o.y <= E.piso + o.raio) {
          o.on = false;
          explosaoCosmica(o.x, E.piso + 0.35, o.z, o.raio * 4, 0);
          brilhos(1, o.x, E.piso + 0.4, o.z, 0.25, 0.16, C_ESFERAS, 0.24);
          continue;
        }
        desenharEsfera(o.x, o.y, o.z, o.raio, o.cor, o.sem, 0, -1);
      }
      l = macas.l;
      for (i = 0; i < l.length; i++) {
        o = l[i];
        if (!o.on) continue;
        o.t += dtA; o.y += o.vy * dtA; o.ang += o.va * dtA;
        if (o.t > 2) { o.on = false; continue; }
        if (o.y <= E.piso + o.raio) {
          o.on = false;
          chapa(ESTRELA, o.x, E.piso + 0.35, o.z - cam * 0.3, 0.2, 0.72 * I.explosao, C_OURO, 0.28).arco = false;
          cacos(4, o.x, E.piso + 0.12, o.z, 2.8, 0.055, C_OUROS, 0);
          continue;
        }
        desenharMaca(o.x, o.y, o.z, o.raio, o.ang);
      }
    }
    function simularChapas() {
      var l = chapas.l, i, c, k, e, x;
      for (i = 0; i < l.length; i++) {
        c = l[i];
        if (!c.on) continue;
        c.t += dtA;
        if (c.t < 0) continue;
        if (c.t >= c.vida) { c.on = false; continue; }
        k = c.t / c.vida; e = 1 - (1 - k) * (1 - k) * (1 - k);
        c.y += c.vy * dtA;
        x = c.segue ? E.x : c.x;
        loteChapa.por(x, c.y, c.z, c.s0 + (c.s1 - c.s0) * e, c.cor[0], c.cor[1], c.cor[2], c.tipo,
          k, c.sem, c.rot, (c.plano ? 1 : 0) + (c.arco ? 2 : 0));
      }
    }

    // ---------- visibilidade de chicote e maçã ----------
    function atualizarSugestao() {
      var s = camada.sugestao, a = E.acao;
      s.chicote = !!ERIS.basicos[a] || a === 'chaoticWhip' || a === 'chaoticWhipFrenzy' || a === 'agarrao';
      s.maca = (a === 'goldenApple' && E.u < ERIS.especiais.goldenApple.spawnU) ||
               (a === 'entrada' && E.u * ERIS.entrada.dur < ERIS.entrada.guardaEm) || a === 'vitoria';
      s.corpo = !(a === 'dash' && E.u > 0.15 && E.u < 0.78);
      if (op.chicote) op.chicote.visible = s.chicote;
      if (op.maca) op.maca.visible = s.maca;
    }

    function trocarAcao() {
      if (acaoAnt !== E.acao) {
        if (acaoAnt === 'dash') terminarDash();
        if (acaoAnt === 'entrada' || acaoAnt === 'agarrao' || acaoAnt === 'vitoria') encerrarOrbitas();
        if (acaoAnt === 'agarrao') { fitaB.n = 0; verticalB = false; fitaB.mat.uniforms.uQuebra.value = 1; }
      }
      if (E.acao === 'dash') comecarDash();
      uAnt = -1; acum = 0; acumBrilho = 0; relogioIdle = 0;
      iChicotada = 0; iChuva = 0;
      passoChao = E.acao === 'baixo' ? E.px : E.x;
      if (defDe(E.acao) || E.acao === 'agarrao') fitaA.n = 0;
    }

    function passo(dt, e) {
      var d, h;
      dtA = limitar(num(dt, 0.016), 0, 0.05);
      tempo += dtA;
      uT.value = tempo % 62.8318;
      uBrilho.value = I.brilho;
      lerEstado(e);
      if (Math.abs(E.x - xAnt) > 3) fitaA.n = 0; // reposicionamento de round
      xAnt = E.x;
      if (E.acao !== acaoAnt || E.fase !== faseAnt || E.u < uAnt - 0.15) trocarAcao();

      if (op.sombra) {
        h = limitar(1 - (E.y - E.piso) * 0.3, 0.45, 1);
        loteChapa.por(E.x, E.piso + 0.02, E.z, 0.48 * h, 0, 0, 0, SOMBRA, 0, 0, 0, 1);
      }
      movimento();
      d = ERIS.basicos[E.acao];
      if (d) basico(E.acao, d);
      else if (E.acao === 'chaoticWhip') chaoticWhip(ERIS.especiais.chaoticWhip);
      else if (E.acao === 'discordSpheres') discordSpheres(ERIS.especiais.discordSpheres);
      else if (E.acao === 'goldenApple') goldenApple(ERIS.especiais.goldenApple);
      else if (E.acao === 'chaoticWhipFrenzy') frenzy(ERIS.ultimates.chaoticWhipFrenzy);
      else if (E.acao === 'discordRain') discordRain();
      else if (E.acao === 'agarrao') agarrao();
      else if (E.acao === 'entrada') entrada();
      else if (E.acao === 'vitoria') vitoria();

      atualizarVoo();
      tempestade();
      simularQuedas();
      simularCristais();
      simularChapas();
      fitaA.envelhecer(dtA, vidaA); fitaA.montar(vidaA, false);
      fitaB.envelhecer(dtA, vidaB); fitaB.montar(vidaB, verticalB);
      loteCristal.fechar(); loteMaca.fechar(); loteChapa.fechar(); loteEsfera.fechar();
      atualizarPose();
      atualizarSugestao();
      acaoAnt = E.acao; faseAnt = E.fase; uAnt = E.u;
    }

    function falhar(erro) {
      camada.ativa = false;
      raiz.visible = false;
      if (global.console) global.console.warn('[Eris] camada visual desligada:', erro);
      if (typeof op.aoFalhar === 'function') op.aoFalhar(erro);
    }

    // ---------- contorno escuro de volume no corpo (opcional) ----------
    var realcados = [];
    camada.realcarCorpo = function (modelo) {
      if (!modelo || !modelo.traverse) return;
      modelo.traverse(function (o) {
        if (!o.isMesh || !o.material) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
          var antes, chave;
          if (!(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
          if (realcados.some(function (r) { return r.m === m; })) return;
          antes = m.onBeforeCompile; chave = m.customProgramCacheKey;
          realcados.push({ m: m, antes: antes, chave: chave });
          m.onBeforeCompile = function (s, r) {
            if (antes) antes.call(m, s, r);
            s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', [
              'float erisBorda = 1.0 - clamp(dot(normalize(vViewPosition), normalize(normal)), 0.0, 1.0);',
              'erisBorda = smoothstep(0.58, 0.95, erisBorda);',
              'gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.40, 0.24, 0.66), erisBorda * 0.7);',
              '#include <dithering_fragment>'
            ].join('\n'));
          };
          m.customProgramCacheKey = function () { return (chave ? chave.call(m) : '') + '|eris-contorno'; };
          m.needsUpdate = true;
        });
      });
    };

    // ---------- API ----------
    camada.atualizar = function (dt, estado) {
      if (!camada.ativa) return;
      try { passo(dt, estado); } catch (erro) { falhar(erro); }
    };
    camada.impacto = function (acao, ponto) {
      if (!camada.ativa) return;
      try { impacto(acao, ponto); } catch (erro) { falhar(erro); }
    };
    camada.limpar = function () {
      cristais.limpar(); chapas.limpar(); esferas.limpar(); macas.limpar();
      fitaA.n = 0; fitaB.n = 0; voo.on = false; verticalB = false;
      fitaB.mat.uniforms.uOuro.value = 0; fitaB.mat.uniforms.uQuebra.value = 1;
      acaoAnt = ''; faseAnt = ''; uAnt = -1; noAr = false; areaT = 0;
      acum = acumChuva = acumBrilho = 0; iChicotada = 0; iChuva = 0;
      camada.pose.inclina = 0; camada.pose.balanco = 0;
      if (op.grupoCorpo) { op.grupoCorpo.rotation.x = 0; op.grupoCorpo.rotation.z = 0; }
      pecas.forEach(function (p) { p.n = 0; p.mesh.visible = false; });
    };
    camada.preaquecer = function (renderer, camera) {
      if (!camada.ativa || !renderer || !renderer.compile || !camera) return;
      try {
        pecas.forEach(function (p) { p.mesh.visible = true; });
        renderer.compile(cena, camera);
      } catch (erro) { /* só otimização: falhar aqui não atrapalha */ }
      pecas.forEach(function (p) { p.mesh.visible = false; });
    };
    camada.destruir = function () {
      camada.limpar();
      camada.ativa = false;
      if (raiz.parent) raiz.parent.remove(raiz);
      pecas.forEach(function (p) { p.geo.dispose(); p.mesh.material.dispose(); });
      realcados.forEach(function (r) {
        r.m.onBeforeCompile = r.antes; r.m.customProgramCacheKey = r.chave; r.m.needsUpdate = true;
      });
      realcados.length = 0;
    };

    cena.add(raiz); // por último: se algo falhar antes, a cena fica intacta
    return camada;
  }

  // Devolve a camada, ou null se não der (o jogo mantém o visual antigo).
  ERIS.criarCamada = function (THREE, cena, opcoes) {
    if (!THREE || !cena || !THREE.InstancedBufferGeometry) return null;
    try {
      return montarCamada(THREE, cena, opcoes || {});
    } catch (erro) {
      if (global.console) global.console.warn('[Eris] camada visual não carregou:', erro);
      return null;
    }
  };

  global.ERIS_ANIMACOES_EFEITOS = ERIS;
  if (typeof module !== 'undefined' && module.exports) module.exports = ERIS;
})(typeof window !== 'undefined' ? window : globalThis);