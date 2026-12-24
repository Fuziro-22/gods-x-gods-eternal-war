// ============================================================
// FUJIN — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual da Fujin, sem
//    substituir ATK.Fujin / SPC.Fujin / ULT.Fujin /
//    STORM_OF_SUSANOO_DEF do index.
// 2) A camada só DESENHA (cortes de vento prata azul, tornados
//    negros, lâmina de vento, aura do dragão, dash de vento e
//    efeitos da ENTRADA). Quem decide dano, alcance, tempo,
//    cooldown, acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados da Fujin no index SOMENTE com
//    esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção. Se a
//    camada só desenhar a explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada da Fujin ("Entrada e tudo", Pedro).
// 7) KATANA SEMPRE NA MÃO DIREITA, leve, sem sumir nem ficar
//    invertida (Pedro aprovou a katana leve na mão em
//    19/12/2026). Modelo separado assets/fujin-katana.glb,
//    carregamento com prioridade 1 e retry (até 3 tentativas
//    no código atual), nunca em fundo atrás dos preloads —
//    arma em fundo já fez lutador lutar sem arma na mão
//    (machado do Ares, bastão do Sun, chicote da Eris).
// 8) Prata azul tempestade de verdade nos poderes, tornado
//    NEGRO de tempestade (Storm Tornado, agarrão, entrada e
//    Storm of Susanoo), sem vermelho e sem dourado. Dragão
//    oriental prata azul com aura de tempestade, modelo
//    separado assets/fujin-dragao.glb inteiro na tela,
//    voando e mordendo com movimento de verdade.
//    CRÉDITO OBRIGATÓRIO do dragão (CC BY 4.0, manter):
//    "Eastern Dragon" by vinish.dev
//    (https://vinish.dev/free-3d-models/), CC BY 4.0,
//    recoloured. Licença:
//    https://creativecommons.org/licenses/by/4.0/
//    Fonte: https://vinish.dev/free-3d-models/dragons
//    Modificação: recolorido para prata azul tempestade com
//    juba vento branco (Heaven Devouring Dragon da Fujin,
//    Gods X Gods: Eternal War).
// 9) Rastros curtos que somem rápido, sem poluir a luta
//    (correção do Zeus). Projéteis nunca travados no ar.
//    Sem pixel art. Sem mudar gameplay, dano, alcance, tempo
//    ou ordem dos golpes.
//
// ------------------------------------------------------------
// CAMADA VISUAL (FUJIN_ANIMACOES_EFEITOS.visual)
// 10) CRIAR uma vez por luta. Se voltar null, manter o visual
//     antigo:
//       var fx = FUJIN_ANIMACOES_EFEITOS.visual.criar({
//         THREE: THREE, scene: scene, chao: 0,
//         qualidade: 'media' });            // ou 'baixa'
//       fx.ligar({ raiz: grupoFujin, oponente: grupoOponente,
//         katana: objKatana, maoDir: ossoMaoDireita,
//         peDir: ossoPeDireito, dragao: objDragao,
//         aoPedirQueda: function (golpe) {
//           /* tocar o nocaute do oponente, se ainda não caiu */
//         } });
//       fx.aquecer(renderer, camera);  // na tela de carregamento
// 11) A CADA QUADRO, depois do mixer e das posições:
//       var ok = fx.quadro(dt, {
//         estado: 'basico', // entrada idle andar andarTras correr
//                           // pular dash defender apanhar
//                           // apanharForte ko vitoria basico
//                           // especial ultimate agarrao
//         golpe: 'leve',    // chave deste arquivo, ex. 'windBlade'
//         fase: 'cine',     // ultimates: 'dash' 'cine' 'recover'
//         u: 0.4,           // progresso 0..1 do golpe
//         t: 0.1,           // segundos (entrada e cena do ultimate)
//         lado: 1,          // 1 olha para +X, -1 olha para -X
//         acertou: false, defendeu: false, arremessou: false,
//         mordeu: false, dirDash: 1,
//         passiva: true,    // quando o empurrão estiver agindo
//         projetil: null    // { tipo:'windBlade', x, y, z, lado }
//       });
//     Se ok for false, a camada se desligou: usar visual antigo.
//     Em pausa ou hit stop, passar dt = 0.
// 12) QUEDA: fx.queda(x, z) desenha SÓ o vento do corpo batendo
//     no chão. A animação de nocaute é do jogo. aoPedirQueda
//     avisa no fim da cena de todo ultimate acertado.
// 13) FIM DE LUTA: fx.limpar() entre rounds; fx.destruir() ao
//     sair, para nada vazar para a luta seguinte.
// 14) OPCIONAL: fx.contraste(modeloFujin) logo após carregar o
//     modelo, antes de o index guardar referência aos materiais.
// 15) Supõe luta no eixo X, Y para cima, câmera no lado +Z,
//     unidades em metros e raiz dos lutadores nos pés.
// ------------------------------------------------------------
//
// Identidade: Fujin, a deusa da tempestade (panteão
// xintoísta), 21ª, 1,72 m, 1.050 HP, velocidade 1,5x, prata
// azul tempestade. Fria como a tempestade, superior como uma
// deusa, triste como quem perdeu tudo: entrou pro lado de
// Zeus pra poupar Susanoo e culpa os mortais pelo que
// fizeram com quem ela ama. Guarda fria/superior ereta
// (GUARD_FUJIN), katana leve na mão direita. Modelo HY 3D
// com textura limpa e pernas inteiras, rig próprio no
// afk.ai, perfeita no celular de Pedro (19/12/2026): não
// deformar a pose dela.
// ============================================================
(function (global) {
  'use strict';

  var FUJIN = {
    id: 'Fujin',
    nome: 'Fujin, a deusa da tempestade (panteão xintoísta)',
    altura: 1.72,
    hp: 1050,
    velocidade: 1.5,
    cores: {
      fx: 0x468cd8,        // prata azul tempestade principal (FUJIN_C)
      claro: 0x7ec8ff,     // prata azul claro (FUJIN_LIGHT_C)
      nucleo: 0xa8dcff,    // núcleo/brilho claro da mesma família (FUJIN_LIGHT)
      escuro: 0x0a182c,    // azul quase preto (FUJIN_DARK, contorno/tornado negro)
      dash: 0x468cd8,      // núcleo do dash prata azul saturado (FUJIN_DASH_PAL.core)
      dashProfundo: 0x1d3a5f,
      dashMedio: 0x2c5a8f,
      dashVivo: 0x3570b8
      // Tornado NEGRO de tempestade; sem vermelho e sem dourado.
    },
    voz: {
      id: 'avocado_v2:qvd_00540', // opção 3 oficial: fria, superior e depressiva, grave e sombria; vel. 90 falas / 100 gritos, nunca mexer no tom. Teste 1 (lady_macbeth) é a voz da Athena, fora.
      selecao: 'I am Fujin, goddess of the storm. Forgive me, Susanoo... mortals took everything from me, and now the wind will take everything from them.',
      entrada: 'The storm has come for you.',
      vitoria: 'Forgive me, Susanoo... it is done.',
      nota: 'seleção/entrada/vitória aprovadas, gritos dos 5 ataques aprovados, 3 gritos de dor aprovados alternando, efeitos sem assobio',
      entradaAudio: 'assets/fujin-entrada.mp3 (2,32 s, voz entra aos 0,5 s da entrada)'
    },
    katana: {
      modelo: 'assets/fujin-katana.glb',
      mao: 'direita',
      regra: 'SEMPRE na mão direita, leve, em todos os estados (parado/andar/dash/entrada/defesa/ataques/vitória); nunca some nem fica invertida; carregamento prioridade 1 com retry (até 3 tentativas no código atual), nunca em fundo atrás dos preloads; holder nasce já na mão, orientação por estado igual à espada da Athena'
    },
    dragao: {
      modelo: 'assets/fujin-dragao.glb',
      regra: 'dragão oriental prata azul tempestade com aura, juba vento branco, barriga prata azul clara, chifres/garras prata metálica, olhos azul elétrico, sem vermelho e sem dourado; inteiro na tela, voando e mordendo com movimento de verdade (clipes Idle/Walk/Fly/Roar/Attack, mandíbula funcional); escondido até o ultimate',
      credito: '"Eastern Dragon" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0, recoloured'
    },
    nomesEstilizados: ['HEAVEN DEVOURING DRAGON', 'STORM OF SUSANOO'], // aprovados por Pedro, manter exatos, prata azul tempestade

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 3.4,
      descricao: 'Desce girando dentro de um tornado negro, pousa ereta com desprezo, falando na voz oficial aprovada, katana sempre na mão.',
      vozEm: 0.5,
      descida: 'frontal: surge a 2,6 m de altura dentro do tornado negro que cresce (escala 0,4 até 1,25), pose ereta fria/superior durante a descida, faíscas de vento prata azul ao redor; voz aos 0,5s; desce girando até pousar ereta aos 1,7s com explosão de vento e tremor leve de câmera; o tornado encolhe e some de 1,7s a 2,7s com faíscas de vento; ereta olhando com desprezo; assume a guarda fria/superior aos 3,1s, total 3,4s',
      guardaEm: 3.1,
      pulavel: true,
      efeitos: ['tornado negro de tempestade crescendo com ela descendo girando dentro, katana na mão direita o tempo todo sem sumir nem inverter',
        'faíscas de vento prata azul ao redor dela na descida',
        'explosão de vento prata azul no pouso ereto com desprezo',
        'tornado encolhendo e sumindo ao redor dela já no chão',
        'guarda fria/superior assumida no final, katana leve na mão',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Fujin tem rig próprio no afk.ai (Humanoid, 66 juntas,
    // textura limpa). No mixamo-clips.json ela reaproveita a
    // base do Zeus, com andar/corrida/defesa/pulo e cortes de
    // espada do Reed por cima; especiais: Dance of a Thousand
    // Cuts no Ragnarok do Killios (danceOfAThousandCutsClip),
    // Storm Tornado e os dois ultimates no Flames do Reed
    // (stormTornadoClip/heavenDevouringDragon/stormOfSusanoo)
    // e Wind Blade no Antares do Reed (windBladeClip).
    // Agarrão procedural dos dois lados (FUJIN_GRAB_KEYS).
    // Durações individuais dos clipes de movimento NÃO estão
    // escritas no index — não inventar; quem manda no tempo é
    // o jogo/clipe atual. Não deformar a pose dela.
    movimento: {
      idle: { clip: 'idle (procedural frio/superior ereto, katana leve na mão direita, respiro leve)' },
      andar: { clip: 'walk (do Reed)' },
      andarTras: { clip: 'walkback' },
      correr: { clip: 'run (do Reed)' },
      pular: { clip: 'jump (do Reed)' },
      apanhar: { clip: 'hit' },
      apanharForte: { clip: 'hitLarge' },
      defender: { clip: 'block (do Reed), katana na mão' },
      ko: { clip: 'ko' },
      olhar: { clip: 'looking' },
      arremessado: { clip: 'grabThrown' },
      guarda: 'GUARD_FUJIN (pose exata do código; fria/superior ereta, katana leve na mão direita, mão em lâmina semiaberta pro corte de vento)',
      paradoVivo: 'respiro leve na guarda fria/superior, vento prata azul discreto ao redor, sem mudar a pose aprovada',
      defesa: 'katana na mão, sem sumir nem inverter; parry com desvio de vento prata azul próprio, sem assobio'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1,5x)
      recarga: 0.5,
      efeito: 'disparada com rastro de vento prata azul atrás dela, katana sempre na mão, rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Fujin reais; dano na tabela genérica) ----------
    // Cortes de vento prata azul com a katana (baixo e chute
    // são varredura/chute de vento); katana na mão em todos,
    // sem sumir nem inverter.
    basicos: {
      leve:  { dmg: 30, dur: 0.26, a0: 0.34, a1: 0.62, reach: 1.08, push: 2.3, react: 0.18, lunge: 0.26, power: 0.58, anchor: 'blade', trailW: 0.11, clip: 'atkLight (corte de espada do Reed)',
               efeito: 'corte de vento rápido prata azul com a katana' },
      medio: { dmg: 55, dur: 0.38, a0: 0.42, a1: 0.70, reach: 1.16, push: 3.8, react: 0.30, lunge: 0.30, power: 0.88, anchor: 'blade', trailW: 0.14, clip: 'atkMed (corte de espada do Reed)',
               efeito: 'corte de vento em arco prata azul com a katana' },
      pesado:{ dmg: 90, dur: 0.56, a0: 0.48, a1: 0.76, reach: 1.24, push: 6.6, react: 0.44, lunge: 0.32, power: 1.0, anchor: 'blade', trailW: 0.16, clip: 'atkHeavy (corte de espada do Reed)',
               efeito: 'corte de vento descendente prata azul com a katana' },
      baixo: { dmg: 45, dur: 0.42, a0: 0.42, a1: 0.70, reach: 1.18, push: 3.4, react: 0.30, lunge: 0.26, power: 0.74, anchor: 'footR', trailW: 0.13, clip: 'atkLow (do Reed)',
               efeito: 'varredura de vento prata azul rente ao chão' },
      aereo: { dmg: 65, dur: 0.36, a0: 0.34, a1: 0.74, reach: 1.12, push: 4.2, react: 0.34, lunge: 0, power: 0.94, anchor: 'blade', trailW: 0.14, clip: 'atkAir (corte de espada do Reed)',
               efeito: 'mergulho cortante de vento prata azul com a katana' },
      chute: { dmg: 50, dur: 0.34, a0: 0.40, a1: 0.68, reach: 1.20, push: 4.4, react: 0.30, lunge: 0.26, power: 0.86, anchor: 'footR', trailW: 0.13, clip: 'kick (do Reed)',
               efeito: 'chute de vento prata azul' }
    },

    // ---------- ESPECIAIS (SPC.Fujin reais) ----------
    // Poderes só prata azul tempestade, tornado só negro.
    // Danos marcados provisórios no código atual — manter os
    // valores do código.
    especiais: {
      danceOfAThousandCuts: {
        label: 'Dance of a Thousand Cuts', dmg: 140, dur: 1.15, a0: 0.28, a1: 0.90,
        spawnU: 0.20, cd: 1.3, push: 7.0, react: 0.50, power: 1.0, reach: 5.4,
        anchor: 'handR', trailW: 0.15, clip: 'danceOfAThousandCutsClip (Ragnarok do Killios)',
        comportamento: 'avança com cortes de vento prata azul seguidos, igual ao manhwa (Dança dos 1000 Cortes), e o final explode em vento jogando o oponente longe; katana na mão o tempo todo'
      },
      stormTornado: {
        label: 'Storm Tornado', dmg: 130, dur: 1.25, a0: 0.32, a1: 0.94,
        spawnU: 0.30, cd: 1.4, push: 6.4, react: 0.48, power: 1.0, reach: 9.0,
        anchor: 'handR', trailW: 0.15, clip: 'stormTornadoClip (Flames do Reed)',
        comportamento: 'tornado negro de tempestade avançando pela arena inteira, com faíscas de vento prata azul ao redor, acerta quem estiver no caminho e joga longe; nunca travado no ar; katana na mão o tempo todo'
      },
      windBlade: {
        label: 'Wind Blade', dmg: 125, dur: 0.95, a0: 0.30, a1: 0.88,
        spawnU: 0.26, cd: 1.2, push: 5.2, react: 0.44, power: 0.98, reach: 9.0,
        anchor: 'handR', trailW: 0.14, clip: 'windBladeClip (Antares do Reed)',
        comportamento: 'lâmina de vento prata azul atravessando a arena em linha reta, estilo Antares só que de vento, nunca travada no ar; katana na mão o tempo todo'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      heavenDevouringDragon: {
        label: 'Heaven Devouring Dragon', nomeEstilizado: 'HEAVEN DEVOURING DRAGON', dmg: 260, dashDur: 0.42, cineDur: 3.0,
        recoverDur: 0.9, cd: 6, dashSpeed: 0, reach: 9.0, anchor: 'handR', trailW: 0.16,
        clip: 'heavenDevouringDragon (Flames do Reed, braços erguidos chamando o dragão)',
        comportamento: 'o dragão oriental prata azul com aura de tempestade desce voando inteiro na tela, morde o oponente (mandíbula funcional, preso até o final), sobe voando e some no vento a partir de 2,15s da cena, e o oponente mordido cai em nocaute no fim da cena; katana sempre na mão. Crédito do dragão CC BY 4.0 obrigatório (ver cabeçalho)',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      stormOfSusanoo: {
        label: 'Storm of Susanoo', nomeEstilizado: 'STORM OF SUSANOO', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.4,
        recoverDur: 0.9, cd: 8, dashSpeed: 0, reach: 9.0, anchor: 'handR', trailW: 0.16,
        clip: 'stormOfSusanoo (Flames do Reed, braços erguidos comandando a tempestade)',
        comportamento: 'tempestade colossal toma a arena toda: tornado negro colossal sobre o oponente com dois tornados negros menores ao lado (a 2,3 m de cada lado), vento prata azul devastando a arena, e o oponente cai em nocaute no meio do caos; katana sempre na mão',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'FUJIN_GRAB_KEYS (chaves exatas do código, procedural dos dois lados)',
      dur: 2.0,
      comportamento: 'levanta a mão e um tornado negro nasce embaixo do oponente, gira ele no ar enquanto ela olha com desprezo e arremessa com a mão jogando ele longe (70% de perto); katana na mão o tempo todo, sem sumir nem inverter. Dano específico do agarrão NÃO está isolado no index — não inventar número.'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'Storm Blessing',
      comportamento: 'o vento da tempestade empurra o oponente devagar, o tempo todo, pra longe dela: empurrão leve contínuo de 0,22 m/s (provisório) enquanto ele estiver no chão na luta, sem tirar o controle dele nem empurrar através da parede, com vento prata azul bem visível nele e faíscas prata azul. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'guard (katana baixa na mão, desprezo)',
      comportamento: 'ereta olhando o oponente caído com desprezo, katana baixa na mão direita, vento prata azul subindo ao redor dela; katana sempre na mão, sem sumir nem inverter'
    }
  };

  // ============================================================
  // CAMADA VISUAL — só desenha, nunca decide gameplay
  // No máximo 4 draw calls, e 0 quando não há efeito na tela:
  //   1 fitas de vento | 2 tornados | 3 faíscas | 4 rastro katana
  // Cores entram cruas no shader, com mistura normal e contorno
  // azul quase preto, para não lavar em cenário claro.
  // ============================================================

  // Intensidades só visuais: 1 = padrão. Pode mudar com o jogo aberto.
  var AJUSTES = {
    cortes: 1,        // largura dos cortes de vento
    rastroKatana: 1,  // largura do rastro colado na lâmina
    faiscas: 1,       // quantidade de faíscas e detritos
    tornado: 1,       // largura visual dos tornados
    passiva: 1,       // presença do vento da Storm Blessing
    contraste: 0.55   // recorte de luz no corpo (0 a 1)
  };

  // Desenho de cada básico. A ponta do arco cai exatamente no
  // reach do golpe, então o visual não promete alcance falso.
  var DESENHO_BASICO = {
    leve:   { y: 1.14, raio: 0.84, larg: 0.20, ang: 1.15,  varre: -2.0, tilt: 0.85, eco: 0, faiscas: 3 },
    medio:  { y: 1.08, raio: 0.96, larg: 0.27, ang: 2.10,  varre: -2.9, tilt: 0.38, eco: 1, faiscas: 4 },
    pesado: { y: 1.05, raio: 1.06, larg: 0.36, ang: 2.05,  varre: -2.9, tilt: 0.05, eco: 1, faiscas: 6 },
    baixo:  { y: 0.17, raio: 1.02, larg: 0.27, ang: 2.30,  varre: -3.0, tilt: 1.30, eco: 0, faiscas: 5 },
    aereo:  { y: 0.86, raio: 0.96, larg: 0.30, ang: 1.85,  varre: -2.6, tilt: 0.22, eco: 1, faiscas: 4 },
    chute:  { y: 0.92, raio: 1.00, larg: 0.24, ang: -1.10, varre: 2.2,  tilt: 0.30, eco: 0, faiscas: 4 }
  };

  // Dance of a Thousand Cuts: [ângulo, varredura, inclinação, altura]
  var DESENHO_DANCA = [
    [2.0, -2.6, 0.25, 1.10],
    [-1.2, 2.5, 0.35, 0.95],
    [1.3, -2.3, 0.95, 1.20],
    [-0.4, 2.7, 0.15, 1.00],
    [2.4, -2.8, 0.50, 0.90],
    [-1.4, 2.6, 0.75, 1.15],
    [1.8, -2.7, 0.10, 1.05]
  ];

  var PI = Math.PI;
  var VOLTA = PI * 2;

  function ehNum(v) { return typeof v === 'number' && isFinite(v); }
  function limita(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function sorte(a, b) { return a + Math.random() * (b - a); }
  function suave(v) { v = limita(v, 0, 1); return v * v * (3 - 2 * v); }

  // ---------- SHADERS ----------
  var GLSL_COR = [
    'uniform vec3 cE;', 'uniform vec3 cP;', 'uniform vec3 cF;',
    'uniform vec3 cC;', 'uniform vec3 cN;', 'uniform float uLin;',
    'vec3 saida(vec3 c){ return mix(c, pow(c, vec3(2.2)), uLin); }'
  ].join('\n');

  // Tipos: 0 corte | 1 vento negro | 2 anel | 3 sombra | 4 linha
  var VS_FITA = [
    'attribute vec4 aPos;', 'attribute vec4 aVel;',
    'attribute vec4 aArc;', 'attribute vec4 aEix;', 'attribute vec2 aExt;',
    'uniform float uT;',
    'varying vec2 vUv;', 'varying float vK;', 'varying float vTipo;', 'varying float vSem;',
    'void main(){',
    '  float t = uT - aPos.w;',
    '  float k = t / max(aVel.w, 0.001);',
    '  vUv = uv; vK = k; vTipo = aEix.z; vSem = fract(aPos.w * 7.31 + 0.13);',
    '  if (k < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }',
    '  float cab = clamp(k / max(aExt.x, 0.001), 0.0, 1.0);',
    '  cab = 1.0 - (1.0 - cab) * (1.0 - cab);',
    '  float cau = clamp((k - aExt.y) / max(1.0 - aExt.y, 0.001), 0.0, 1.0);',
    '  cau *= cau;',
    '  float s = mix(cau, cab, uv.x);',
    '  float perfil = sin(3.14159 * pow(uv.x, 1.5));',
    '  vec3 p;',
    '  if (aEix.z > 3.5) {',
    '    float x = (s - 0.5) * aArc.x;',
    '    float y = (uv.y - 0.5) * aArc.y * perfil + sin(s * 5.0 + aPos.w * 9.0) * aArc.w;',
    '    float c = cos(aArc.z); float n = sin(aArc.z);',
    '    p = vec3(x * c - y * n, x * n + y * c, 0.0);',
    '  } else {',
    '    float w = aArc.y * (aEix.z > 1.5 ? (1.0 - 0.75 * k) : perfil);',
    '    float r = aArc.x * (1.0 + aEix.w * (1.0 - (1.0 - k) * (1.0 - k)));',
    '    if (aEix.z > 2.5) w = r;',
    '    r -= (1.0 - uv.y) * w;',
    '    float a = aArc.z + aArc.w * s;',
    '    p = vec3(cos(a) * r, sin(a) * r, 0.0);',
    '  }',
    '  float ct = cos(aEix.x); float st = sin(aEix.x);',
    '  p = vec3(p.x, p.y * ct, p.y * st);',
    '  float cy = cos(aEix.y); float sy = sin(aEix.y);',
    '  p = vec3(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);',
    '  p += aPos.xyz + aVel.xyz * t;',
    '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
    '}'
  ].join('\n');

  // Some comido pelos fios de vento, em vez de virar névoa lavada.
  var FS_FITA = [
    GLSL_COR,
    'varying vec2 vUv;', 'varying float vK;', 'varying float vTipo;', 'varying float vSem;',
    'void main(){',
    '  float v = vUv.y;',
    '  float fio = 0.5 + 0.5 * sin(v * 17.0 + vSem * 6.28 + sin(vUv.x * 5.0 + vSem * 9.0) * 1.7);',
    '  float q = smoothstep(0.42, 1.0, vK) * 1.25 - 0.12;',
    '  float m = fio * 0.55 + vUv.x * 0.45;',
    '  float a = smoothstep(q - 0.10, q + 0.10, m);',
    '  vec3 c;',
    '  if (vTipo > 2.5 && vTipo < 3.5) {',
    '    c = cE;',
    '    a = (1.0 - v * v) * 0.75 * smoothstep(0.0, 0.12, vK) * (1.0 - smoothstep(0.7, 1.0, vK));',
    '  } else if (vTipo > 0.5 && vTipo < 1.5) {',
    '    c = mix(cE, cP, fio * 0.5);',
    '    c = mix(c, cF, (1.0 - smoothstep(0.0, 0.16, abs(v - 0.8))) * 0.85);',
    '  } else {',
    '    float centro = vTipo > 3.5 ? 0.5 : 0.72;',
    '    float borda = max(smoothstep(0.86, 0.97, v), 1.0 - smoothstep(0.03, 0.15, v));',
    '    c = mix(cP, cF, smoothstep(0.10, 0.40, v));',
    '    c = mix(c, cC, smoothstep(0.42, 0.68, v) * fio * 0.8);',
    '    c = mix(c, cN, (1.0 - smoothstep(0.02, 0.14, abs(v - centro))) * (1.0 - vK) * 0.9);',
    '    c = mix(c, cE, borda * 0.85);',
    '  }',
    '  if (a < 0.02) discard;',
    '  gl_FragColor = vec4(saida(c), a);',
    '}'
  ].join('\n');

  var VS_RASTRO = [
    'attribute vec2 aI;',
    'varying vec2 vUv;', 'varying float vK;', 'varying float vTipo;', 'varying float vSem;',
    'void main(){',
    '  vUv = aI; vK = (1.0 - aI.x) * 0.62; vTipo = 0.0; vSem = 0.37;',
    '  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  // Funil opaco com relevo girando. "abre" recorta só a frente:
  // o fundo negro fica atrás do corpo e a silhueta aparece.
  var VS_TORNADO = [
    'attribute vec4 aTP;', 'attribute vec4 aTQ;',
    'uniform float uT;',
    'varying float vA;', 'varying float vH;', 'varying float vF;',
    'varying float vS;', 'varying float vV;', 'varying float vAb;',
    'void main(){',
    '  float a = position.x; float h = position.y; float miolo = position.z;',
    '  vA = a; vH = h; vF = 0.0; vS = aTQ.w; vV = aTQ.y; vAb = aTQ.z;',
    '  if (aTQ.y <= 0.001 || (miolo > 0.5 && aTQ.z > 0.3)) {',
    '    gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return;',
    '  }',
    '  float g = uT + aTQ.w;',
    '  float perfil = 0.30 + 0.70 * pow(h, 1.35) + 0.30 * exp(-h * 13.0);',
    '  float r = aTQ.x * perfil * mix(1.0, 0.5, miolo);',
    '  r *= 1.0 + 0.09 * sin(a * 3.0 + h * 12.0 - g * 24.0);',
    '  vec3 p = vec3(cos(a) * r, h * aTP.w, sin(a) * r);',
    '  p.x += sin(g * 3.0 + h * 4.5) * 0.16 * aTQ.x * h;',
    '  p.z += cos(g * 2.6 + h * 4.0) * 0.12 * aTQ.x * h;',
    '  p += aTP.xyz;',
    '  vec4 mv = viewMatrix * vec4(p, 1.0);',
    '  vec3 n = normalize(vec3(cos(a), -0.35, sin(a)));',
    '  vF = dot((viewMatrix * vec4(n, 0.0)).xyz, normalize(-mv.xyz));',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var FS_TORNADO = [
    GLSL_COR,
    'uniform float uT;',
    'varying float vA;', 'varying float vH;', 'varying float vF;',
    'varying float vS;', 'varying float vV;', 'varying float vAb;',
    'void main(){',
    '  float g = uT + vS;',
    '  float b1 = 0.5 + 0.5 * sin(vA * 3.0 + vH * 12.0 - g * 24.0);',
    '  float b2 = 0.5 + 0.5 * sin(vA * 5.0 + vH * 25.0 - g * 38.0);',
    '  float m = b1 * 0.6 + b2 * 0.4;',
    '  float corte = max(smoothstep(0.74, 1.0, vH) * 0.85, (1.0 - vV) * 1.08);',
    '  if (m < corte) discard;',
    '  if (vAb > 0.01 && vF > 1.02 - vAb * (0.66 + 0.16 * (b1 - 0.5))) discard;',
    '  vec3 c = mix(cE * 0.55, cE * 1.35, b1);',
    '  c = mix(c, cP, smoothstep(0.62, 0.95, b2) * 0.60);',
    '  c = mix(c, cF, smoothstep(0.90, 0.99, b1) * smoothstep(0.35, 0.70, b2) * 0.90);',
    '  float rim = 1.0 - smoothstep(0.0, 0.30, abs(vF));',
    '  c = mix(c, cF, rim * b2 * 0.50);',
    '  if (vF < 0.0) c = mix(c, cE * 0.6, 0.6);',
    '  c *= 0.78 + 0.32 * clamp(vF, 0.0, 1.0);',
    '  gl_FragColor = vec4(saida(c), 1.0);',
    '}'
  ].join('\n');

  // Movimento inteiro na GPU: a CPU só escreve no nascimento.
  var VS_FAISCA = [
    'attribute vec4 aPos;', 'attribute vec4 aVel;',
    'attribute vec4 aOrb;', 'attribute vec3 aCfg;',
    'uniform float uT;', 'uniform float uChao;',
    'varying vec2 vQ;', 'varying float vTipo;',
    'void main(){',
    '  float t = uT - aPos.w;',
    '  float k = t / max(aVel.w, 0.001);',
    '  vQ = position.xy; vTipo = aCfg.z;',
    '  if (k < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }',
    '  float ve = exp(-2.6 * t);',
    '  vec3 p = aPos.xyz + aVel.xyz * ((1.0 - ve) / 2.6);',
    '  vec3 v = aVel.xyz * ve;',
    '  if (aOrb.x > 0.001) {',
    '    float a = aOrb.y + aOrb.z * t;',
    '    float r = aOrb.x * (1.0 + 0.3 * k);',
    '    p.x += cos(a) * r; p.z += sin(a) * r;',
    '    v += vec3(-sin(a), 0.0, cos(a)) * aOrb.z * r;',
    '  } else {',
    '    p.y -= aOrb.w * t * t * 0.5; v.y -= aOrb.w * t;',
    '    p.y = max(p.y, uChao + 0.02);',
    '  }',
    '  vec4 mv = viewMatrix * vec4(p, 1.0);',
    '  vec2 d = (viewMatrix * vec4(v, 0.0)).xy;',
    '  float l = length(d);',
    '  d = l > 0.001 ? d / l : vec2(1.0, 0.0);',
    '  float s = aCfg.x * (1.0 - k * k);',
    '  mv.xy += d * position.x * s * aCfg.y + vec2(-d.y, d.x) * position.y * s;',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var FS_FAISCA = [
    GLSL_COR,
    'varying vec2 vQ;', 'varying float vTipo;',
    'void main(){',
    '  float d = abs(vQ.x) + abs(vQ.y);',
    '  if (d > 1.0) discard;',
    '  vec3 vento = mix(cN, cF, step(0.34, d));',
    '  vento = mix(vento, cP, step(0.74, d));',
    '  vec3 detrito = mix(cE, cP, step(0.62, d));',
    '  gl_FragColor = vec4(saida(vTipo < 0.5 ? vento : detrito), 1.0);',
    '}'
  ].join('\n');

  // ============================================================
  function montarCamada(op) {
    var T = op.THREE || global.THREE;
    var cena = op.scene || op.cena;
    if (!T || !cena || !T.InstancedBufferGeometry || !T.ShaderMaterial) return null;

    var BAIXA = op.qualidade === 'baixa';
    var QF = BAIXA ? 0.6 : 1;
    var N_FITA = BAIXA ? 26 : 40;
    var N_FAISCA = BAIXA ? 46 : 84;
    var N_TOR = 4;       // 0 principal | 1 e 2 menores | 3 viajante
    var RESERVA = 2;     // fitas 0 e 1 são da Wind Blade viva
    var N_AM = 9;        // amostras do rastro da katana
    var SUB = 3;         // suavização entre amostras

    var viva = true;
    var tempo = 1;
    var dt = 0;
    var chao = ehNum(op.chao) ? op.chao : 0;
    var malhas = [];
    var trocados = [];   // materiais trocados pelo contraste

    function corCrua(h) {
      return new T.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
    }
    var U = {
      uT: { value: tempo },
      uChao: { value: chao },
      uLin: { value: op.saidaLinear ? 1 : 0 },
      cE: { value: corCrua(FUJIN.cores.escuro) },
      cP: { value: corCrua(FUJIN.cores.dashProfundo) },
      cF: { value: corCrua(FUJIN.cores.fx) },
      cC: { value: corCrua(FUJIN.cores.claro) },
      cN: { value: corCrua(FUJIN.cores.nucleo) }
    };

    function material(vs, fs, transp) {
      var m = new T.ShaderMaterial({
        uniforms: U, vertexShader: vs, fragmentShader: fs,
        transparent: !!transp, depthWrite: !transp, depthTest: true,
        side: T.DoubleSide
      });
      m.forceSinglePass = true;
      m.toneMapped = false;
      return m;
    }
    function malha(geo, mat, ordem, nome) {
      var o = new T.Mesh(geo, mat);
      o.name = nome;
      o.frustumCulled = false;
      o.matrixAutoUpdate = false;
      o.castShadow = false;
      o.receiveShadow = false;
      o.renderOrder = ordem;
      o.raycast = function () {};
      o.visible = false;
      cena.add(o);
      malhas.push(o);
      return o;
    }
    function dinamico(a) {
      if (a.setUsage) a.setUsage(T.DynamicDrawUsage || 35048);
      return a;
    }
    function atributoInst(g, nome, n, tam) {
      var a = dinamico(new T.InstancedBufferAttribute(new Float32Array(n * tam), tam));
      g.setAttribute(nome, a);
      return a;
    }
    function geoInst(pos, uv, idx, n) {
      var g = new T.InstancedBufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
      if (uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
      g.setIndex(idx);
      g.instanceCount = n;
      return g;
    }

    // ---------- 1) FITAS ----------
    var segs = BAIXA ? 16 : 22;
    var fp = [], fu = [], fi = [], i, j;
    for (i = 0; i <= segs; i++) {
      fp.push(0, 0, 0, 0, 0, 0);
      fu.push(i / segs, 0, i / segs, 1);
      if (i < segs) {
        j = i * 2;
        fi.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
      }
    }
    var gFita = geoInst(fp, fu, fi, N_FITA);
    var fPos = atributoInst(gFita, 'aPos', N_FITA, 4);
    var fVel = atributoInst(gFita, 'aVel', N_FITA, 4);
    var fArc = atributoInst(gFita, 'aArc', N_FITA, 4);
    var fEix = atributoInst(gFita, 'aEix', N_FITA, 4);
    var fExt = atributoInst(gFita, 'aExt', N_FITA, 2);
    var matFita = material(VS_FITA, FS_FITA, true);
    var mFita = malha(gFita, matFita, 12, 'fujin-fitas');
    var fitaProx = RESERVA, fitaAte = 0, fitaSuja = false;

    function gravaFita(n, tipo, x, y, z, raio, larg, ang, varre, tilt, yaw, vida, cresce, ponta, cauda, vx, vy, nasc) {
      var a = n * 4;
      fPos.array[a] = x; fPos.array[a + 1] = y; fPos.array[a + 2] = z; fPos.array[a + 3] = nasc;
      fVel.array[a] = vx; fVel.array[a + 1] = vy; fVel.array[a + 2] = 0; fVel.array[a + 3] = vida;
      fArc.array[a] = raio; fArc.array[a + 1] = larg; fArc.array[a + 2] = ang; fArc.array[a + 3] = varre;
      fEix.array[a] = tilt; fEix.array[a + 1] = yaw; fEix.array[a + 2] = tipo; fEix.array[a + 3] = cresce;
      fExt.array[n * 2] = ponta; fExt.array[n * 2 + 1] = cauda;
      if (nasc + vida > fitaAte) fitaAte = nasc + vida;
      fitaSuja = true;
    }
    function fita(tipo, x, y, z, raio, larg, ang, varre, tilt, yaw, vida, cresce, ponta, cauda, vx, vy) {
      gravaFita(fitaProx, tipo, x, y, z, raio, larg, ang, varre, tilt, yaw, vida, cresce, ponta, cauda, vx, vy, tempo);
      fitaProx++;
      if (fitaProx >= N_FITA) fitaProx = RESERVA;
    }
    // Corte em meia lua, espelhado conforme o lado
    function corte(tipo, x, y, z, lad, raio, larg, ang, varre, tilt, yaw, vida) {
      if (lad < 0) { ang = PI - ang; varre = -varre; yaw = -yaw; }
      fita(tipo, x, y, z, raio, larg * AJUSTES.cortes, ang, varre, tilt, yaw, vida, 0.05, 0.38, 0.42, 0, 0);
    }
    function anel(tipo, x, y, z, raio, larg, tilt, vida, cresce) {
      fita(tipo, x, y, z, raio, larg, 0, VOLTA, tilt, 0, vida, cresce, 0.01, 0.99, 0, 0);
    }
    function linha(x, y, z, comp, larg, ang, onda, vida, vx, vy) {
      if (vx < 0) ang += PI;
      fita(4, x, y, z, comp, larg, ang, onda, 0, 0, vida, 0, 0.45, 0.40, vx, vy);
    }

    // ---------- 2) TORNADOS ----------
    var tp = [], ti = [];
    function camadaFunil(rad, alt, miolo) {
      var ini = tp.length / 3, a, h;
      for (h = 0; h <= alt; h++) {
        for (a = 0; a <= rad; a++) tp.push(a / rad * VOLTA, h / alt, miolo);
      }
      for (h = 0; h < alt; h++) {
        for (a = 0; a < rad; a++) {
          var q = ini + h * (rad + 1) + a, w = q + rad + 1;
          ti.push(q, w, q + 1, w, w + 1, q + 1);
        }
      }
    }
    camadaFunil(BAIXA ? 12 : 16, BAIXA ? 9 : 12, 0);
    camadaFunil(8, 6, 1);
    var gTor = geoInst(tp, null, ti, N_TOR);
    var tTP = atributoInst(gTor, 'aTP', N_TOR, 4);
    var tTQ = atributoInst(gTor, 'aTQ', N_TOR, 4);
    var matTor = material(VS_TORNADO, FS_TORNADO, false);
    var mTor = malha(gTor, matTor, 2, 'fujin-tornados');
    var tor = [];
    for (i = 0; i < N_TOR; i++) {
      tor.push({ x: 0, y: 0, z: 0, H: 1, R: 1, vida: 0, abre: 0, vx: 0, toc: false });
    }

    // Precisa ser chamado todo quadro: quem não é tocado se
    // desfaz sozinho em 0,22 s e nunca fica preso na arena.
    function tornado(n, x, y, z, H, R, vida, abre) {
      var o = tor[n];
      if (o.vida > 0.01 && dt > 0) o.vx = limita((x - o.x) / dt, -14, 14);
      else if (o.vida <= 0.01) o.vx = 0;
      o.x = x; o.y = y; o.z = z; o.H = H; o.R = R * AJUSTES.tornado;
      o.vida = limita(vida, 0, 1); o.abre = abre; o.toc = true;
    }

    // ---------- 3) FAÍSCAS ----------
    var gFai = geoInst([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], null, [0, 1, 2, 0, 2, 3], N_FAISCA);
    var sPos = atributoInst(gFai, 'aPos', N_FAISCA, 4);
    var sVel = atributoInst(gFai, 'aVel', N_FAISCA, 4);
    var sOrb = atributoInst(gFai, 'aOrb', N_FAISCA, 4);
    var sCfg = atributoInst(gFai, 'aCfg', N_FAISCA, 3);
    var matFai = material(VS_FAISCA, FS_FAISCA, false);
    var mFai = malha(gFai, matFai, 3, 'fujin-faiscas');
    var faiProx = 0, faiAte = 0, faiSuja = false;

    // tipo 0 = faísca prata azul | tipo 1 = detrito negro
    function faisca(tipo, x, y, z, vx, vy, vz, vida, tam, estica, raio, ang, omega, grav) {
      var n = faiProx, a = n * 4;
      faiProx = (faiProx + 1) % N_FAISCA;
      sPos.array[a] = x; sPos.array[a + 1] = y; sPos.array[a + 2] = z; sPos.array[a + 3] = tempo;
      sVel.array[a] = vx; sVel.array[a + 1] = vy; sVel.array[a + 2] = vz; sVel.array[a + 3] = vida;
      sOrb.array[a] = raio; sOrb.array[a + 1] = ang; sOrb.array[a + 2] = omega; sOrb.array[a + 3] = grav;
      sCfg.array[n * 3] = tam; sCfg.array[n * 3 + 1] = estica; sCfg.array[n * 3 + 2] = tipo;
      if (tempo + vida > faiAte) faiAte = tempo + vida;
      faiSuja = true;
    }
    function quantas(n) { return Math.round(n * QF * AJUSTES.faiscas); }
    function orbita(x, y, z, raio, sobe, vida, tam, tipo) {
      if (Math.random() > AJUSTES.faiscas) return;
      faisca(tipo || 0, x, y, z, 0, sobe, 0, vida, tam, 3.4, raio, sorte(0, VOLTA), -sorte(7, 11), 0);
    }
    function leque(x, y, z, n, vel, lad, tam, detrito) {
      n = quantas(n);
      for (var q = 0; q < n; q++) {
        var a = lad ? sorte(-0.9, 1.1) : sorte(0.15, PI - 0.15);
        var v = vel * sorte(0.55, 1.1);
        faisca(detrito && q % 3 === 0 ? 1 : 0, x, y, z,
          Math.cos(a) * v * (lad || 1), Math.sin(a) * v, sorte(-0.8, 0.8),
          sorte(0.20, 0.38), tam * sorte(0.7, 1.2), 3.2, 0, 0, 0, 5);
      }
    }

    // ---------- 4) RASTRO DA KATANA ----------
    var maxPts = (N_AM - 1) * SUB + 1;
    var gRas = new T.BufferGeometry();
    var rPos = dinamico(new T.BufferAttribute(new Float32Array(maxPts * 6), 3));
    var rI = dinamico(new T.BufferAttribute(new Float32Array(maxPts * 4), 2));
    var ri = [];
    for (i = 0; i < maxPts - 1; i++) {
      j = i * 2;
      ri.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
    }
    gRas.setAttribute('position', rPos);
    gRas.setAttribute('aI', rI);
    gRas.setIndex(ri);
    gRas.setDrawRange(0, 0);
    var matRas = material(VS_RASTRO, FS_FITA, true);
    var mRas = malha(gRas, matRas, 13, 'fujin-rastro-katana');
    var am = [], amN = 0;
    for (i = 0; i < N_AM; i++) am.push(new Float32Array(7));

    // ---------- REFERÊNCIAS DO JOGO ----------
    var raiz = null, rival = null, katana = null, maoDir = null, peDir = null, dragao = null;
    var aoPedirQueda = null;
    var ossos = [];
    var P = new T.Vector3(), O = new T.Vector3(), V = new T.Vector3(), W = new T.Vector3();
    var kBase = new T.Vector3(), kPonta = new T.Vector3(), kPronta = false;
    var L = 1;
    var avisos = { katanaReexibida: 0, katanaSemPai: false, erro: null };

    // Descobre cabo e ponta pela caixa do modelo
    function medirKatana() {
      kPronta = false;
      if (!katana) return;
      katana.updateWorldMatrix(true, true);
      var inv = new T.Matrix4().copy(katana.matrixWorld);
      if (inv.invert) inv.invert(); else inv.getInverse(katana.matrixWorld);
      var min = new T.Vector3(Infinity, Infinity, Infinity);
      var max = new T.Vector3(-Infinity, -Infinity, -Infinity);
      var achou = false;
      katana.traverse(function (o) {
        if (!o.isMesh || !o.geometry) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        var b = o.geometry.boundingBox;
        if (!b) return;
        for (var c = 0; c < 8; c++) {
          V.set(c & 1 ? b.max.x : b.min.x, c & 2 ? b.max.y : b.min.y, c & 4 ? b.max.z : b.min.z);
          V.applyMatrix4(o.matrixWorld).applyMatrix4(inv);
          min.min(V); max.max(V);
          achou = true;
        }
      });
      if (!achou) return;
      var tx = max.x - min.x, ty = max.y - min.y, tz = max.z - min.z;
      var eixo = tx >= ty && tx >= tz ? 'x' : (ty >= tz ? 'y' : 'z');
      var a = new T.Vector3().addVectors(min, max).multiplyScalar(0.5);
      var b2 = a.clone();
      a[eixo] = min[eixo];
      b2[eixo] = max[eixo];
      W.set(0, 0, 0);
      if (maoDir) { maoDir.getWorldPosition(W); W.applyMatrix4(inv); }
      var aEhCabo = a.distanceToSquared(W) <= b2.distanceToSquared(W);
      kPonta.copy(aEhCabo ? b2 : a);
      kBase.copy(aEhCabo ? a : b2);
      kBase.lerp(kPonta, 0.5); // só a metade da ponta deixa rastro
      kPronta = true;
    }

    function medirDragao() {
      ossos = [];
      if (!dragao) return;
      var todos = [];
      dragao.traverse(function (o) { if (o.isBone) todos.push(o); });
      if (!todos.length) { ossos.push(dragao); return; }
      var n = Math.min(6, todos.length);
      for (var q = 0; q < n; q++) {
        ossos.push(todos[Math.floor(q * (todos.length - 1) / Math.max(1, n - 1))]);
      }
    }

    function ligar(r) {
      r = r || {};
      if (r.raiz !== undefined) raiz = r.raiz;
      if (r.oponente !== undefined) rival = r.oponente;
      if (r.maoDir !== undefined) maoDir = r.maoDir;
      if (r.peDir !== undefined) peDir = r.peDir;
      if (typeof r.aoPedirQueda === 'function') aoPedirQueda = r.aoPedirQueda;
      if (ehNum(r.chao)) { chao = r.chao; U.uChao.value = chao; }
      try {
        if (r.katana !== undefined) { katana = r.katana; medirKatana(); }
        if (r.dragao !== undefined) { dragao = r.dragao; medirDragao(); }
      } catch (e) { avisos.erro = e; }
      return api;
    }

    function curva(a, b, c, d, s) {
      return 0.5 * ((2 * b) + (c - a) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (3 * b - a - 3 * c + d) * s * s * s);
    }
    function rastro(ativo, ancora, larg) {
      while (amN && tempo - am[0][6] > 0.12) { am.push(am.shift()); amN--; }
      if (ativo && dt > 0) {
        var ok = false;
        if (ancora === 'footR' && peDir) {
          peDir.getWorldPosition(V);
          W.copy(V); W.y += larg * 1.7;
          ok = true;
        } else if (ancora !== 'footR' && katana && kPronta) {
          katana.updateWorldMatrix(true, false);
          V.copy(kPonta).applyMatrix4(katana.matrixWorld);
          W.copy(kBase).applyMatrix4(katana.matrixWorld);
          ok = true;
        }
        if (ok) {
          if (amN === N_AM) { am.push(am.shift()); amN--; }
          var s = am[amN++];
          s[0] = W.x; s[1] = W.y; s[2] = W.z;
          s[3] = V.x; s[4] = V.y; s[5] = V.z;
          s[6] = tempo;
        }
      }
      if (amN < 2) { mRas.visible = false; return; }
      var pts = (amN - 1) * SUB + 1;
      for (var n = 0; n < pts; n++) {
        var g = Math.min(Math.floor(n / SUB), amN - 2);
        var f = n / SUB - g;
        var a = am[Math.max(0, g - 1)], b = am[g], c = am[g + 1], d = am[Math.min(amN - 1, g + 2)];
        var idade = n / (pts - 1);
        var lw = idade * AJUSTES.rastroKatana;
        for (var e = 0; e < 3; e++) {
          var base = curva(a[e], b[e], c[e], d[e], f);
          var ponta = curva(a[e + 3], b[e + 3], c[e + 3], d[e + 3], f);
          rPos.array[n * 6 + e] = ponta + (base - ponta) * lw;
          rPos.array[n * 6 + 3 + e] = ponta;
        }
        rI.array[n * 4] = idade; rI.array[n * 4 + 1] = 0;
        rI.array[n * 4 + 2] = idade; rI.array[n * 4 + 3] = 1;
      }
      rPos.needsUpdate = true;
      rI.needsUpdate = true;
      gRas.setDrawRange(0, (pts - 1) * 6);
      mRas.visible = true;
    }

    // ---------- PEÇAS REAPROVEITADAS ----------
    function impacto(x, y, z, f) {
      f = limita(f, 0.35, 2);
      var giro = sorte(-0.5, 0.5);
      anel(1, x, y, z - 0.05, 0.20 + 0.16 * f, 0.12 + 0.07 * f, 0, 0.20, 1.1);
      anel(2, x, y, z, 0.14 + 0.13 * f, 0.09 + 0.06 * f, 0, 0.16, 1.3);
      linha(x, y, z + 0.04, 0.70 + 0.60 * f, 0.10 + 0.08 * f, giro + 0.6, 0, 0.15, 0, 0);
      linha(x, y, z + 0.05, 0.55 + 0.50 * f, 0.08 + 0.06 * f, giro - 0.7, 0, 0.13, 0, 0);
      leque(x, y, z, 3 + 6 * f, 3.2 + 2.4 * f, L, 0.028 + 0.010 * f, f > 0.9);
    }
    function explosaoVento(x, z, f) {
      var y = chao + 0.05;
      anel(1, x, y, z, 0.32 + 0.22 * f, 0.18 + 0.10 * f, 1.45, 0.36, 2.2);
      anel(2, x, y + 0.02, z, 0.26 + 0.20 * f, 0.14 + 0.09 * f, 1.45, 0.28, 2.0);
      corte(0, x + 0.15, y, z + 0.05, 1, 0.42 * f + 0.2, 0.20 * f, -0.1, 1.5, 0.15, 0, 0.24);
      corte(0, x - 0.15, y, z + 0.05, -1, 0.42 * f + 0.2, 0.20 * f, -0.1, 1.5, 0.15, 0, 0.24);
      leque(x, y, z, 5 + 6 * f, 3.4 + 1.6 * f, 0, 0.034, true);
    }
    function poeiraPe(f) {
      linha(P.x - L * 0.22, chao + 0.07, P.z + 0.05, 0.42 * f, 0.06, 0.12 * L, 0.015, 0.20, -L * 0.9, 0.15);
    }
    function aparar() {
      corte(1, P.x + L * 0.20, P.y + 1.05, P.z + 0.08, L, 0.62, 0.20, -1.0, 2.0, 0, 0.25, 0.22);
      corte(0, P.x + L * 0.24, P.y + 1.05, P.z + 0.12, L, 0.60, 0.17, -0.9, 1.8, 0, 0.25, 0.18);
      leque(P.x + L * 0.75, P.y + 1.10, P.z + 0.1, 6, 3.6, L, 0.028, false);
    }
    function queda(x, z, f) {
      if (viva) explosaoVento(x, ehNum(z) ? z : P.z, ehNum(f) ? f : 1.2);
    }

    // ---------- RITMO DAS EMISSÕES ----------
    var rit = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    function ritmo(n, intervalo) {
      rit[n] += dt;
      if (rit[n] < intervalo) return false;
      rit[n] %= intervalo;
      return true;
    }

    // ---------- PROJÉTEIS ----------
    var pjX = NaN, pjParado = 0, jogoMandaProjetil = false, origemX = 0;
    var lam = { ativa: false, toc: false, x: 0, y: 0, z: 0, l: 1, vx: 0 };

    function desenhaLamina(nasc, vida, vx) {
      var ang = -1.15, varre = 2.3;
      if (lam.l < 0) { ang = PI - ang; varre = -varre; }
      var recuo = tempo - nasc;
      var x = lam.x - vx * recuo;
      gravaFita(0, 0, x - lam.l * 0.45, lam.y, lam.z + 0.05, 0.80, 0.44 * AJUSTES.cortes, ang, varre, 0, 0, vida, 0, 0.1, 0.9, vx, 0, nasc);
      gravaFita(1, 1, x - lam.l * 0.64, lam.y, lam.z, 0.86, 0.34 * AJUSTES.cortes, ang, varre, 0, 0, vida, 0, 0.1, 0.9, vx, 0, nasc);
    }
    function laminaViva(x, y, z, l) {
      lam.vx = lam.ativa && dt > 0 ? limita((x - lam.x) / dt, -20, 20) : 0;
      lam.x = x; lam.y = y; lam.z = z; lam.l = l;
      lam.ativa = true; lam.toc = true;
      desenhaLamina(tempo - 0.30, 1, 0);
      if (ritmo(7, 0.035)) {
        linha(x - l * 0.55, y + sorte(-0.55, 0.55), z, sorte(0.45, 0.75), 0.06, 0, 0.01, 0.14, l * 2, 0);
        faisca(0, x, y + sorte(-0.5, 0.5), z, -l * sorte(1, 3), sorte(-0.6, 0.6), 0, 0.20, 0.026, 3.4, 0, 0, 0, 0);
      }
    }
    function tornadoViajante(x, z) {
      tornado(3, x, chao, z, 2.7, 0.88, 1, 0);
      if (ritmo(7, 0.045)) {
        orbita(x, chao + sorte(0.2, 1.9), z, sorte(0.55, 0.95), 0.9, 0.36, 0.034, 0);
        orbita(x, chao + sorte(0.1, 0.8), z, sorte(0.5, 0.8), 1.5, 0.42, 0.045, 1);
      }
      if (ritmo(8, 0.10)) {
        linha(x, chao + 0.07, z + 0.3, 0.9, 0.08, 0, 0.02, 0.18, -L * 1.2, 0);
      }
    }
    // Parado por mais de 0,14 s, o projétil se desfaz no vento.
    function seguirProjetil(tipo, x, y, z, l) {
      if (dt > 0) {
        if (Math.abs(x - pjX) < 0.002) pjParado += dt; else pjParado = 0;
      }
      pjX = x;
      if (pjParado > 0.14) return;
      if (tipo === 'windBlade') laminaViva(x, y, z, l);
      else if (tipo === 'stormTornado') tornadoViajante(x, z);
    }

    // ---------- MÁQUINA DE ESTADO (só leitura do jogo) ----------
    var est = '', gol = '', fase = '', antes = '';
    var t = 0, u = 0, tAnt = -1, uAnt = -1, tInt = 0;
    var acertouAnt = false, defendeuAnt = false, arremessou = false, mordeu = false;
    var quedaPendente = '', rivalX0 = 0, dancaN = 0;

    function passou(m) { return uAnt < m && u >= m; }
    function passouT(m) { return tAnt < m && t >= m; }
    function defDe(e, g) {
      if (e === 'basico') return FUJIN.basicos[g];
      if (e === 'especial') return FUJIN.especiais[g];
      if (e === 'ultimate') return FUJIN.ultimates[g];
      if (e === 'agarrao') return FUJIN.agarrao;
      if (e === 'entrada') return FUJIN.entrada;
      return null;
    }
    function avisaQueda() {
      var g = quedaPendente;
      quedaPendente = '';
      if (g && aoPedirQueda) {
        try { aoPedirQueda(g); } catch (e) { avisos.erro = e; }
      }
    }

    // ---------- ENTRADA: 3,4 s, mesmos marcos ----------
    function fxEntrada() {
      if (t < 1.7) {
        var c = suave(t / 1.7);
        var esc = 0.4 + 0.85 * c;
        var base = chao + Math.max(0, P.y - chao) * 0.85;
        tornado(0, P.x, base, P.z, 2.35 * esc, 0.98 * esc, Math.min(1, t / 0.15 + 0.2), 1);
        if (ritmo(0, 0.05)) orbita(P.x, P.y + sorte(0.1, 1.2), P.z, sorte(0.65, 0.95), 0.5, 0.42, 0.034, 0);
        if (ritmo(1, 0.16)) {
          corte(0, P.x, P.y + sorte(0.15, 0.85), P.z - 0.1, 1, 0.85, 0.10, sorte(0, VOLTA), 2.2, 1.22, 0, 0.24);
        }
      }
      if (passouT(1.7)) {
        explosaoVento(P.x, P.z, 1.35);
        anel(2, P.x, chao + 0.9, P.z - 0.3, 0.5, 0.16, 0, 0.24, 1.4);
      }
      if (t >= 1.7 && t < 2.7) {
        var e = 1 - suave((t - 1.7) / 1.0);
        tornado(0, P.x, chao, P.z, 0.7 + 2.24 * e, 0.45 + 0.78 * e, 0.15 + 0.85 * e, 1);
        if (ritmo(0, 0.08)) orbita(P.x, chao + sorte(0.1, 0.9), P.z, sorte(0.6, 0.9), 0.8, 0.40, 0.030, 0);
      }
      if (passouT(FUJIN.entrada.guardaEm)) {
        anel(2, P.x, chao + 0.05, P.z, 0.35, 0.10, 1.45, 0.30, 1.6);
        linha(P.x - L * 0.5, P.y + 0.55, P.z - 0.3, 1.0, 0.08, 0.05, 0.03, 0.32, L * 1.6, 0);
        linha(P.x + L * 0.5, P.y + 0.85, P.z - 0.3, 0.8, 0.06, 0.05, 0.03, 0.32, L * 1.4, 0);
      }
    }

    // ---------- BÁSICOS ----------
    function fxBasico(d) {
      var g = DESENHO_BASICO[gol];
      if (!d || !g) { rastro(false); return; }
      if (passou(d.a0)) {
        var vida = Math.max(0.15, d.dur * (d.a1 - d.a0) + 0.08);
        var x = P.x + L * (d.reach - g.raio);
        var y = P.y + g.y;
        if (g.eco) corte(1, x - L * 0.07, y, P.z + 0.02, L, g.raio * 0.98, g.larg * 1.15, g.ang + 0.12, g.varre, g.tilt, 0, vida + 0.05);
        corte(0, x, y, P.z + 0.10, L, g.raio, g.larg, g.ang, g.varre, g.tilt, 0, vida);
        leque(P.x + L * d.reach * 0.75, y, P.z + 0.1, g.faiscas, 2.8, L, 0.024, false);
      }
      if (gol === 'pesado' && passou(d.a0 + (d.a1 - d.a0) * 0.75)) {
        explosaoVento(P.x + L * d.reach * 0.85, P.z, 0.75);
      }
      if (gol === 'baixo' && u >= d.a0 && u <= d.a1 && ritmo(0, 0.03)) {
        faisca(1, P.x + L * sorte(0.4, d.reach), chao + 0.05, P.z + 0.1, L * sorte(1, 2.6), sorte(0.6, 1.6), 0, 0.26, 0.032, 2.2, 0, 0, 0, 6);
        linha(P.x + L * sorte(0.4, 0.9), chao + 0.06, P.z + 0.15, 0.5, 0.05, 0, 0.01, 0.14, L * 2.2, 0);
      }
      if (gol === 'aereo' && u >= d.a0 && u <= d.a1 && ritmo(0, 0.04)) {
        linha(P.x - L * 0.1, P.y + sorte(0.5, 1.0), P.z - 0.2, 0.7, 0.07, -0.75 * L, 0, 0.14, L * 0.6, 0);
      }
      rastro(u >= d.a0 - 0.10 && u <= d.a1 + 0.04, d.anchor, d.trailW);
    }

    // ---------- ESPECIAIS ----------
    function fxDanca(d) {
      var ini = d.a0, fim = 0.76, n = DESENHO_DANCA.length;
      while (dancaN < n && u >= ini + (fim - ini) * dancaN / (n - 1)) {
        var c = DESENHO_DANCA[dancaN];
        var x = P.x + L * (0.42 + 0.06 * (dancaN % 3));
        corte(0, x, P.y + c[3], P.z + 0.10 + 0.02 * (dancaN % 2), L, 0.86 + 0.05 * (dancaN % 3), 0.24, c[0], c[1], c[2], 0, 0.16);
        leque(x + L * 0.6, P.y + c[3], P.z + 0.1, 2, 2.6, L, 0.024, false);
        dancaN++;
      }
      if (u > d.spawnU && u < 0.8 && ritmo(0, 0.05)) {
        linha(P.x - L * 0.45, P.y + sorte(0.2, 1.0), P.z - 0.25, 0.7, 0.07, 0, 0.02, 0.15, -L * 0.8, 0);
      }
      if (passou(0.82)) {
        var fx = P.x + L * 0.55;
        corte(1, fx - L * 0.08, P.y + 1.05, P.z + 0.04, L, 1.22, 0.46, 2.1, -3.0, 0.1, 0, 0.30);
        corte(0, fx, P.y + 1.05, P.z + 0.12, L, 1.18, 0.40, 2.0, -2.9, 0.1, 0, 0.24);
        corte(0, fx, P.y + 1.00, P.z + 0.14, L, 1.05, 0.30, -1.3, 2.7, 0.2, 0, 0.22);
        explosaoVento(P.x + L * 1.15, P.z, 1.3);
      }
      rastro(u >= d.a0 - 0.05 && u <= d.a1, 'blade', d.trailW);
    }

    function fxProjetil(d, s) {
      if (u < d.spawnU && ritmo(0, 0.05)) { // conjuração
        orbita(P.x + L * 0.35, P.y + sorte(0.3, 1.2), P.z, 0.45, 0.7, 0.26, 0.028, 0);
      }
      if (passou(d.spawnU)) {
        origemX = P.x + L * 0.75;
        pjX = NaN; pjParado = 0;
        if (gol === 'windBlade') {
          corte(1, P.x + L * 0.18, P.y + 1.08, P.z + 0.04, L, 0.98, 0.34, 1.9, -2.7, 0.15, 0, 0.24);
          corte(0, P.x + L * 0.22, P.y + 1.08, P.z + 0.12, L, 0.95, 0.30, 1.8, -2.6, 0.15, 0, 0.18);
          leque(P.x + L * 0.9, P.y + 1.05, P.z, 6, 4.2, L, 0.028, false);
        } else {
          fita(3, origemX, chao + 0.04, P.z, 0.75, 0, 0, VOLTA, PI / 2, 0, 0.45, 0.3, 0.01, 0.99, 0, 0);
          explosaoVento(origemX, P.z, 0.8);
        }
      }
      // Só se o jogo nunca informar a posição do projétil
      var parouNoAlvo = gol === 'windBlade' && s.acertou;
      if (!jogoMandaProjetil && op.projetilProprio !== false && !parouNoAlvo && u >= d.spawnU && u <= d.a1) {
        var f = (u - d.spawnU) / (d.a1 - d.spawnU);
        seguirProjetil(gol, origemX + L * f * (d.reach - 0.75), P.y + 1.05, P.z, L);
      }
      rastro(gol === 'windBlade' && u >= d.spawnU - 0.12 && u <= d.spawnU + 0.10, 'blade', d.trailW);
    }

    // ---------- AGARRÃO ----------
    function fxAgarrao(s) {
      if (passou(0.02)) {
        arremessou = false;
        rivalX0 = O.x;
        corte(0, P.x + L * 0.1, P.y + 0.95, P.z + 0.05, L, 0.62, 0.14, -0.6, 1.9, 0.1, 0, 0.26);
      }
      if (passou(0.16)) {
        fita(3, O.x, chao + 0.04, O.z, 0.95, 0, 0, VOLTA, PI / 2, 0, 1.0, 0.25, 0.01, 0.99, 0, 0);
        anel(1, O.x, chao + 0.05, O.z, 0.40, 0.20, 1.45, 0.34, 1.3);
        anel(2, O.x, chao + 0.07, O.z, 0.30, 0.12, 1.45, 0.28, 1.5);
        leque(O.x, chao + 0.05, O.z, 7, 3.4, 0, 0.032, true);
      }
      if (u >= 0.16 && !arremessou) {
        var solto = s.arremessou || (u > 0.35 && Math.abs(O.x - rivalX0) > 0.45) || u > 0.80;
        if (solto) {
          arremessou = true;
          var dir = O.x >= P.x ? 1 : -1;
          impacto(O.x, O.y + 1.0, O.z, 1.5);
          explosaoVento(rivalX0, O.z, 1.0);
          linha(O.x, O.y + 1.2, O.z - 0.2, 1.5, 0.13, 0, 0.03, 0.22, dir * 5, 0);
          linha(O.x, O.y + 0.7, O.z - 0.2, 1.2, 0.10, 0, 0.03, 0.22, dir * 6, 0);
        } else {
          var c = suave((u - 0.16) / 0.16);
          var H = (Math.max(0, O.y - chao) + 2.2) * (0.25 + 0.75 * c);
          tornado(0, O.x, chao, O.z, H, 0.55 + 0.55 * c, 0.4 + 0.6 * c, 1);
          if (ritmo(0, 0.05)) orbita(O.x, chao + sorte(0.2, H * 0.8), O.z, sorte(0.8, 1.1), 0.7, 0.36, 0.034, 0);
          if (ritmo(1, 0.14)) orbita(O.x, chao + 0.15, O.z, 0.7, 2.0, 0.45, 0.044, 1);
        }
      }
    }

    // ---------- ULTIMATES ----------
    function comando(ateT) { // braços erguidos: vento sobe em volta dela
      if (passouT(0)) {
        anel(1, P.x, chao + 0.05, P.z, 0.5, 0.22, 1.45, 0.40, 1.6);
        anel(2, P.x, chao + 0.07, P.z, 0.4, 0.14, 1.45, 0.34, 1.8);
      }
      if (t < ateT && ritmo(0, 0.06)) {
        orbita(P.x, chao + 0.15, P.z, sorte(0.55, 0.85), 2.6, 0.45, 0.032, 0);
      }
      if (t < ateT && ritmo(1, 0.17)) {
        corte(0, P.x, chao + sorte(0.2, 0.9), P.z - 0.1, 1, 0.75, 0.10, sorte(0, VOLTA), 2.3, 1.22, 0, 0.26);
      }
    }

    function fxDragao(d, s) {
      comando(0.7);
      var naTela = dragao && dragao.visible && ossos.length;
      if (naTela && ritmo(2, 0.05)) {
        ossos[Math.floor(Math.random() * ossos.length)].getWorldPosition(V);
        corte(Math.random() < 0.4 ? 1 : 0, V.x, V.y, V.z - 0.12, L, sorte(0.40, 0.62), 0.13, sorte(0, VOLTA), 2.2, sorte(-0.5, 0.5), sorte(-0.6, 0.6), 0.24);
        orbita(V.x, V.y, V.z, 0.42, 0.3, 0.32, 0.036, 0);
      }
      if (!mordeu) {
        var pegou = !!s.mordeu;
        if (!pegou && naTela && s.acertou && t < 2.15 && ritmo(3, 0.05)) {
          for (var q = 0; q < ossos.length && !pegou; q++) {
            ossos[q].getWorldPosition(V);
            W.set(O.x, O.y + 1.1, O.z);
            pegou = V.distanceToSquared(W) < 0.6;
          }
        }
        if (pegou) {
          mordeu = true;
          impacto(O.x, O.y + 1.1, O.z + 0.1, 2);
          explosaoVento(O.x, O.z, 1.3);
        }
      }
      if (t >= 2.15 && t < 2.7) { // sobe e some no vento
        var bx = O.x, by = chao + 1.6, bz = O.z;
        if (naTela) { ossos[0].getWorldPosition(V); bx = V.x; by = V.y; bz = V.z; }
        if (passouT(2.15)) {
          anel(1, bx, by, bz - 0.2, 0.55, 0.24, 0.5, 0.40, 1.5);
          anel(2, bx, by, bz - 0.1, 0.45, 0.17, 0.5, 0.32, 1.7);
        }
        if (ritmo(4, 0.05)) {
          linha(bx + sorte(-0.8, 0.8), by + sorte(-0.4, 0.6), bz - 0.2, 1.1, 0.10, PI / 2, 0.05, 0.28, 0, 3.4);
          orbita(bx, by, bz, sorte(0.4, 0.9), 2.4, 0.40, 0.036, 0);
        }
      }
    }

    function fxSusanoo(d) {
      comando(1.0);
      var fim = 1 - suave((t - 2.85) / 0.5);
      var c = suave(t / 0.6), m = suave((t - 0.25) / 0.6);
      if (fim > 0.02) {
        tornado(0, O.x, chao, O.z, 1.2 + 4.2 * c, (0.6 + 1.35 * c) * (0.5 + 0.5 * fim), Math.min(c + 0.2, fim), 0.95);
        if (m > 0.01) { // um pouco ao fundo para não tapar a Fujin
          tornado(1, O.x - 2.3, chao, O.z - 0.9, 0.8 + 2.3 * m, 0.40 + 0.45 * m, Math.min(m + 0.1, fim), 0);
          tornado(2, O.x + 2.3, chao, O.z - 0.9, 0.8 + 2.3 * m, 0.40 + 0.45 * m, Math.min(m + 0.1, fim), 0);
        }
      }
      if (t > 0.3 && t < 2.9) {
        if (ritmo(2, 0.055)) {
          var frente = Math.random() < 0.2;
          linha(O.x + sorte(-4.5, 4.5), chao + sorte(0.2, 3.4), O.z + (frente ? 0.5 : sorte(-1.4, -0.5)),
            sorte(1.4, 2.5), frente ? 0.06 : sorte(0.10, 0.18), sorte(-0.10, 0.10), 0.06, 0.28,
            (Math.random() < 0.75 ? L : -L) * sorte(6, 10), 0);
        }
        if (ritmo(3, 0.05)) {
          orbita(O.x, chao + sorte(0.2, 3.2), O.z, sorte(1.2, 2.1), 0.8, 0.50, 0.042, 0);
          orbita(O.x, chao + sorte(0.1, 1.4), O.z, sorte(1.0, 1.8), 1.8, 0.55, 0.058, 1);
        }
        if (ritmo(4, 0.48)) anel(2, O.x, chao + 0.06, O.z, 0.9, 0.22, 1.45, 0.42, 2.2);
      }
      if (passouT(0.6)) explosaoVento(O.x, O.z, 1.6);
      if (passouT(2.75)) {
        impacto(O.x, O.y + 1.0, O.z + 0.1, 2);
        explosaoVento(O.x, O.z, 1.9);
      }
    }

    // ---------- PASSIVA + VITÓRIA ----------
    function fxPassiva() {
      var dir = O.x >= P.x ? 1 : -1;
      var f = AJUSTES.passiva;
      if (f <= 0) return;
      if (ritmo(5, 0.15 / f)) {
        linha(O.x - dir * sorte(0.25, 0.5), O.y + sorte(0.2, 1.3), O.z + sorte(-0.25, 0.22),
          sorte(0.55, 0.85), 0.075, sorte(-0.06, 0.06), 0.035, 0.32, dir * 2.4, 0);
      }
      if (ritmo(6, 0.30 / f)) {
        faisca(0, O.x - dir * 0.35, O.y + sorte(0.2, 1.2), O.z + 0.1, dir * 3, sorte(0, 0.5), 0, 0.34, 0.026, 3.6, 0, 0, 0, 0);
      }
    }
    function fxVitoria() {
      if (ritmo(0, 0.17)) {
        fita(0, P.x, chao + 0.10, P.z - 0.05, sorte(0.55, 0.78), 0.11, sorte(0, VOLTA), 2.6, 1.22, 0, 0.60, 0.15, 0.45, 0.45, 0, 1.3);
      }
      if (ritmo(1, 0.11)) orbita(P.x, chao + 0.1, P.z, sorte(0.6, 0.85), 2.0, 0.65, 0.026, 0);
    }

    // ---------- LEITURA DO ESTADO ----------
    function dirigir(s) {
      raiz.getWorldPosition(P);
      L = s.lado < 0 ? -1 : 1;
      if (rival) rival.getWorldPosition(O); else O.set(P.x + L * 1.6, chao, P.z);

      // A katana nunca some, em estado nenhum
      if (katana && op.vigiarKatana !== false) {
        if (!katana.visible) { katana.visible = true; avisos.katanaReexibida++; }
        avisos.katanaSemPai = !katana.parent;
      }

      var e = s.estado || 'idle', g = s.golpe || '', f = s.fase || '';
      var uIn = ehNum(s.u) ? s.u : null, tIn = ehNum(s.t) ? s.t : null;
      var novo = e !== est || g !== gol || f !== fase ||
        (uIn !== null && uIn < u - 0.25) ||
        (uIn === null && tIn !== null && tIn < t - 0.15);
      if (novo) {
        if (quedaPendente) avisaQueda();
        antes = est;
        est = e; gol = g; fase = f;
        tAnt = -1; uAnt = -1; tInt = 0;
        acertouAnt = false; defendeuAnt = false;
        arremessou = false; mordeu = false; dancaN = 0;
        rivalX0 = O.x;
      } else {
        tAnt = t; uAnt = u; tInt += dt;
      }
      var d = defDe(est, gol);
      t = tIn !== null ? tIn : tInt;
      var dur = d ? (d.dur || d.cineDur || 1) : 1;
      u = uIn !== null ? uIn : limita(t / dur, 0, 1);

      if (novo && antes === 'pular' && est !== 'pular' && P.y - chao < 0.25) {
        anel(2, P.x, chao + 0.05, P.z, 0.26, 0.10, 1.45, 0.24, 1.6);
        leque(P.x, chao + 0.05, P.z, 3, 2.0, 0, 0.024, true);
      }

      var pj = s.projetil;
      if (pj) {
        var pp = pj.position || pj;
        jogoMandaProjetil = true;
        seguirProjetil(pj.tipo || gol, pp.x, ehNum(pp.y) ? pp.y : chao + 1.05, ehNum(pp.z) ? pp.z : P.z, pj.lado ? (pj.lado < 0 ? -1 : 1) : L);
      }

      var comRastro = false;
      switch (est) {
        case 'entrada': fxEntrada(); break;
        case 'idle': case 'guarda': case 'olhar':
          if (ritmo(0, 0.42)) {
            linha(P.x - L * sorte(0, 0.5), P.y + sorte(0.12, 0.95), P.z - 0.32, sorte(0.5, 0.75), 0.05, 0.04, 0.045, 0.55, L * 0.7, 0.05);
          }
          break;
        case 'andar': case 'andarTras':
          if (ritmo(0, 0.30)) poeiraPe(0.8);
          break;
        case 'correr':
          if (ritmo(0, 0.12)) {
            poeiraPe(1.3);
            linha(P.x - L * 0.45, P.y + sorte(0.3, 1.05), P.z - 0.25, 0.6, 0.055, 0, 0.02, 0.18, -L * 0.8, 0);
          }
          break;
        case 'pular':
          if (novo) {
            anel(2, P.x, chao + 0.05, P.z, 0.22, 0.09, 1.45, 0.22, 1.5);
            linha(P.x, P.y + 0.25, P.z - 0.2, 0.7, 0.07, PI / 2, 0.02, 0.20, 0, 1.5);
          }
          break;
        case 'dash':
          var dd = ehNum(s.dirDash) && s.dirDash !== 0 ? (s.dirDash < 0 ? -1 : 1) : L;
          if (novo) {
            anel(1, P.x, chao + 0.05, P.z, 0.28, 0.14, 1.45, 0.22, 1.4);
            leque(P.x - dd * 0.2, chao + 0.08, P.z, 4, 2.6, -dd, 0.026, true);
          }
          if (ritmo(0, 0.022)) { // sempre abaixo do rosto
            linha(P.x - dd * sorte(0.45, 0.65), P.y + sorte(0.15, 1.15), P.z - sorte(0.05, 0.3), sorte(0.7, 1.05), 0.09, dd < 0 ? PI : 0, 0.012, 0.16, 0, 0);
          }
          break;
        case 'defender':
          if (novo) corte(0, P.x + L * 0.16, P.y + 1.0, P.z + 0.1, L, 0.58, 0.10, -0.8, 1.6, 0, 0.25, 0.20);
          break;
        case 'apanhar':
          if (novo) leque(P.x, P.y + 1.1, P.z + 0.1, 3, 2.4, -L, 0.024, false);
          break;
        case 'apanharForte':
          if (novo) {
            leque(P.x, P.y + 1.1, P.z + 0.1, 6, 3.4, -L, 0.030, true);
            linha(P.x, P.y + 0.9, P.z - 0.2, 0.9, 0.09, 0, 0.03, 0.22, -L * 2.4, 0);
          }
          break;
        case 'basico': fxBasico(d); comRastro = true; break;
        case 'especial':
          if (d) {
            if (gol === 'danceOfAThousandCuts') fxDanca(d); else fxProjetil(d, s);
            comRastro = true;
          }
          break;
        case 'agarrao': fxAgarrao(s); break;
        case 'ultimate':
          if (!d) break;
          if (fase === '' || fase === 'cine') {
            if (gol === 'heavenDevouringDragon') fxDragao(d, s); else fxSusanoo(d);
            if (s.acertou && !acertouAnt) quedaPendente = gol;
            if (quedaPendente && t >= d.cineDur - 0.05) avisaQueda();
          } else if (fase === 'dash') comando(d.dashDur);
          break;
        case 'vitoria': fxVitoria(); break;
        default: break;
      }
      if (!comRastro) rastro(false);

      if (s.acertou && !acertouAnt && (est === 'basico' || est === 'especial') && d) {
        impacto(O.x - L * 0.12, O.y + (gol === 'baixo' ? 0.35 : 1.1), O.z + 0.18, d.dmg / 90);
      }
      if (s.defendeu && !defendeuAnt) aparar();
      acertouAnt = !!s.acertou;
      defendeuAnt = !!s.defendeu;

      if (s.passiva && rival) fxPassiva();
    }

    function fecharQuadro() {
      // Lâmina que o jogo parou de mover se desfaz em 0,13 s
      if (lam.ativa && !lam.toc) {
        desenhaLamina(tempo - 0.13, 0.26, lam.vx * 0.5);
        lam.ativa = false;
      }
      lam.toc = false;

      var algum = false;
      for (var n = 0; n < N_TOR; n++) {
        var o = tor[n];
        if (!o.toc && o.vida > 0) {
          o.vida = Math.max(0, o.vida - dt / 0.22);
          o.x += o.vx * dt;
        }
        o.toc = false;
        if (o.vida > 0) algum = true;
        var a = n * 4;
        tTP.array[a] = o.x; tTP.array[a + 1] = o.y; tTP.array[a + 2] = o.z; tTP.array[a + 3] = o.H;
        tTQ.array[a] = o.R; tTQ.array[a + 1] = o.vida; tTQ.array[a + 2] = o.abre; tTQ.array[a + 3] = n * 1.7;
      }
      if (algum || mTor.visible) { tTP.needsUpdate = true; tTQ.needsUpdate = true; }
      mTor.visible = algum;

      if (fitaSuja) {
        fPos.needsUpdate = fVel.needsUpdate = fArc.needsUpdate = fEix.needsUpdate = fExt.needsUpdate = true;
        fitaSuja = false;
      }
      if (faiSuja) {
        sPos.needsUpdate = sVel.needsUpdate = sOrb.needsUpdate = sCfg.needsUpdate = true;
        faiSuja = false;
      }
      mFita.visible = tempo < fitaAte;
      mFai.visible = tempo < faiAte;
    }

    // ---------- CONTROLE ----------
    function zera(a) {
      for (var n = 0; n < a.array.length; n++) a.array[n] = 0;
      a.needsUpdate = true;
    }
    function limpar() {
      if (!viva) return;
      [fPos, fVel, fArc, fEix, fExt, sPos, sVel, sOrb, sCfg, tTP, tTQ].forEach(zera);
      tempo = 1; U.uT.value = tempo;
      fitaAte = faiAte = 0; fitaProx = RESERVA; faiProx = 0;
      fitaSuja = faiSuja = false;
      amN = 0; gRas.setDrawRange(0, 0);
      tor.forEach(function (o) { o.vida = 0; o.vx = 0; o.toc = false; });
      lam.ativa = lam.toc = false;
      pjX = NaN; pjParado = 0;
      est = gol = fase = antes = '';
      t = u = tInt = 0; tAnt = uAnt = -1;
      acertouAnt = defendeuAnt = arremessou = mordeu = false;
      quedaPendente = ''; dancaN = 0;
      for (var n = 0; n < rit.length; n++) rit[n] = 0;
      malhas.forEach(function (m) { m.visible = false; });
    }
    function destruir() {
      if (!viva) return;
      viva = false;
      malhas.forEach(function (m) {
        if (m.parent) m.parent.remove(m);
        m.geometry.dispose();
        m.material.dispose();
      });
      trocados.forEach(function (q) {
        q.malha.material = q.original;
        q.novos.forEach(function (m) { m.dispose(); });
      });
      trocados = [];
      malhas = [];
      raiz = rival = katana = maoDir = peDir = dragao = aoPedirQueda = null;
      ossos = [];
    }
    function quadro(delta, s) {
      if (!viva) return false;
      try {
        dt = ehNum(delta) ? limita(delta, 0, 0.05) : 0;
        tempo += dt;
        U.uT.value = tempo;
        if (s && raiz) dirigir(s); else rastro(false);
        fecharQuadro();
        return true;
      } catch (e) { // fail-safe: a luta segue com o visual antigo
        avisos.erro = e;
        if (global.console) global.console.warn('[Fujin] camada visual desligada:', e);
        // Um ultimate já acertado não pode perder o aviso de queda
        if (quedaPendente) avisaQueda();
        try { destruir(); } catch (e2) { viva = false; }
        return false;
      }
    }
    function aquecer(renderer, camera) {
      if (!viva || !renderer || !renderer.compile || !camera) return;
      var vis = malhas.map(function (m) { return m.visible; });
      malhas.forEach(function (m) { m.visible = true; });
      try { renderer.compile(cena, camera); } catch (e) { avisos.erro = e; }
      malhas.forEach(function (m, n) { m.visible = vis[n]; });
    }

    // Recorte prata azul com borda escura, sem borda branca e sem
    // draw call extra. Não mexe em pose, malha nem textura.
    function contraste(modelo) {
      if (!viva || !modelo) return;
      var forca = { value: AJUSTES.contraste };
      modelo.traverse(function (o) {
        if (!o.isMesh || !o.material) return;
        var novos = [];
        function troca(m) {
          if (!m || !(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return m;
          if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) return m;
          var c = m.clone();
          c.onBeforeCompile = function (sh) {
            sh.uniforms.fjForca = forca;
            sh.uniforms.fjLuz = U.cF;
            sh.uniforms.fjSombra = U.cE;
            sh.fragmentShader = 'uniform float fjForca;\nuniform vec3 fjLuz;\nuniform vec3 fjSombra;\n' +
              sh.fragmentShader.replace('#include <dithering_fragment>', [
                '#include <dithering_fragment>',
                '{',
                '  float fj = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);',
                '  gl_FragColor.rgb = mix(gl_FragColor.rgb, fjLuz, smoothstep(0.55, 0.82, fj) * 0.7 * fjForca);',
                '  gl_FragColor.rgb = mix(gl_FragColor.rgb, fjSombra, smoothstep(0.84, 0.98, fj) * fjForca);',
                '}'
              ].join('\n'));
          };
          c.customProgramCacheKey = function () { return 'fujin-contraste'; };
          novos.push(c);
          return c;
        }
        var original = o.material;
        var novo = Array.isArray(original) ? original.map(troca) : troca(original);
        if (novos.length) {
          o.material = novo;
          trocados.push({ malha: o, original: original, novos: novos });
        }
      });
    }

    var api = {
      ligar: ligar,
      quadro: quadro,
      queda: queda,
      limpar: limpar,
      destruir: destruir,
      aquecer: aquecer,
      contraste: contraste,
      avisos: avisos,
      ativa: function () { return viva; }
    };
    return api;
  }

  FUJIN.visual = {
    ajustes: AJUSTES,
    criar: function (opcoes) {
      try {
        return montarCamada(opcoes || {});
      } catch (e) {
        if (global.console) global.console.warn('[Fujin] camada visual não carregou, manter visual antigo:', e);
        return null;
      }
    }
  };

  global.FUJIN_ANIMACOES_EFEITOS = FUJIN;
  if (typeof module !== 'undefined' && module.exports) module.exports = FUJIN;
})(typeof window !== 'undefined' ? window : globalThis);
