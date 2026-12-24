// ============================================================
// ODIN — animações de movimento + efeitos visuais dos poderes
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Odin, sem
//    substituir ATK.Odin / ODIN_ATK / SPC.Odin / ultimates do index.
// 2) A camada só DESENHA (correntes, ondas, cortes, chamas,
//    cristais, raio, bloco do Hrym, flashes, faíscas, imagens
//    residuais do dash e efeitos da ENTRADA). Quem decide dano,
//    alcance, tempo, cooldown, acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Odin no index SOMENTE com
//    esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Odin.
// 7) NENHUMA arma pode sumir da mão dele nem ficar invertida:
//    machado, espada e alabarda são modelos separados
//    (odin-machado.glb / odin-espada.glb / odin-alabarda.glb),
//    a escolhida fica na mão o tempo todo, menos no ultimate
//    (regra do Pedro). Espada segura pelo cabo, desinvertida.
//
// Identidade: Odin, o pai de todos (panteão nórdico), outro
// chefe final, mesmo nível do Zeus e único que dá trabalho pra
// ele. 1,90 m, 1.150 HP, velocidade 2,5x. Velho, cansado e
// sábio, cabelo e barba longos, tapa-olho: pagou com o próprio
// olho pelo conhecimento. Guarda ERETA e superior, sem curvar,
// queixo erguido (GUARD_O). Não mostrar os corvos Hugin/Munin
// nem o Fenrir: só armas, runas, correntes e armadura.
//
// ------------------------------------------------------------
// CAMADA DE DESENHO (Three.js) — como chamar
//
//   var camada = ODIN_ANIMACOES_EFEITOS.criarCamada({
//     THREE: THREE, scene: scene, camera: camera,
//     qualidade: 'media'            // ou 'baixa'
//   });
//   // null = não ligou: manter o visual antigo.
//
//   // Uma vez por quadro, depois do mixer:
//   if (camada && camada.ativa) camada.atualizar(dt, {
//     chaoY: 0,
//     odin: {
//       raiz: objetoComOrigemNosPes, modelo: modeloComSkin,
//       ancoras: { blade: pontaDaArma, handR: o, handL: o,
//                  footR: o, head: o, chest: o },
//       arma: 'axe',                // 'axe' | 'sword' | 'halberd'
//       acao: 'chainSpin',          // chaves deste arquivo, mais
//                                   // 'entrada', 'agarrao', 'dash',
//                                   // 'parado', 'andar', 'correr'...
//       u: 0.0,                     // progresso 0..1 do golpe
//       t: 0.0                      // segundos (entrada, agarrão e
//                                   // ultimates usam este relógio)
//     },
//     opp: { raiz: o, altura: 1.8, ancoras: { chest: o } },
//     projetil: null                // {x,y,z} se o jogo já move um
//   });
//
//   camada.evento('acerto', { golpe: 'garm' });  // x,y,z opcionais
//   camada.evento('bloqueio');
//   camada.evento('apanhou', { forca: 1 });
//   camada.evento('fimEfeito', { nome: 'garm' });
//   camada.aplicarPose({ coluna: o, peito: o, pescoco: o }); // opcional
//   camada.limpar();     // fim de round / troca de luta
//   camada.destruir();   // sair da luta
//
// Custo: 1 draw call para todos os efeitos; imagens residuais do
// dash somam no máximo 6, só enquanto aparecem.
// ============================================================
(function (global) {
  'use strict';

  var ODIN = {
    id: 'Odin',
    nome: 'Odin, o pai de todos (panteão nórdico)',
    altura: 1.90,
    hp: 1150,
    velocidade: 2.5,
    cores: {
      machado: 0xffc400,        // energia amarela do machado (ODIN_C)
      machadoClaro: 0xffe9a8,   // amarelo claro (ODIN_LIGHT_C)
      espada: 0xffffff,         // energia branca da espada (ODIN_WHITE_C)
      espadaClaro: 0xeaf6ff,
      alabarda: 0xff2d95,       // vermelho magenta da alabarda (ODIN_MAGENTA_C)
      alabardaClaro: 0xff8cc8,
      hrungnirBege: 0xd8c49a,   // energia bege dos cristais (ODIN_BEIGE_C)
      ragnarok: [0x8f0000, 0xff1808, 0xff3b1f, 0xffe9e2], // SÓ vermelho, sem magenta
      baugi: [0x00e676, 0x00ff88, 0x69ffb0],               // verde cristalino forte
      dash: 0xffd200            // dash amarelo/dourado
    },
    voz: {
      id: 'qvd_04911', // Voz K oficial: velha porém adulta, cansada e sábia
      selecao: 'Estou cansado de guerras, mas ainda sei vencer uma. Venha, mostre-me o que aprendeu.',
      entrada: 'O conhecimento custou meu olho. O que custará a você enfrentar o Pai de Todos?', // opção 3 da seleção, 4,48s
      vitoria: 'Aprenda com a derrota. Eu aprendi.'
    },

    // ---------- SISTEMA DE 3 ARMAS (Pedro) ----------
    // 3 figuras num canto da tela (machado/espada/alabarda, céu,
    // sem cobrir HUD/personagens); clicar numa arma muda básicos
    // e especiais para os dela. Ultimates iguais em qualquer arma.
    // Arma escolhida fica na mão, menos no ultimate. Começa de machado.
    armas: {
      axe:     { label: 'Machado',  cor: 0xffc400, claro: 0xffe9a8, especiais: ['chainThrow', 'chainSpin', 'goldenWave'], modelo: 'assets/odin-machado.glb' },
      sword:   { label: 'Espada',   cor: 0xffffff, claro: 0xeaf6ff, especiais: ['ravenSword', 'thoughtSync', 'huginSlash'], modelo: 'assets/odin-espada.glb' },
      halberd: { label: 'Alabarda', cor: 0xff2d95, claro: 0xff8cc8, especiais: ['garm', 'hrungnir', 'ragnarok'], modelo: 'assets/odin-alabarda.glb' },
      troca: 'flash + faíscas na cor da arma nova (0,65s), arma nova já fica na mão; passiva Allfather\'s Knowledge enche energia e arma o próximo golpe'
    },

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 5.0,
      descricao: 'Sentado no trono de runas douradas, levanta devagar, o trono vira runas caindo e some, fica ereto olhando o oponente. Sem corvos, sem Fenrir.',
      sentadoAte: 2.1,        // sentado sobre o assento de runas (y 0,42)
      levantaAte: 3.5,        // levanta devagar de 2,1s a 3,5s
      tronoSomeAte: 4.3,      // runas do trono caem de 3,1s a 4,3s
      vozEm: 0.30,
      guardaEm: 4.8,          // ereto, olhando o oponente
      pulavel: true,
      efeitos: ['flash amarelo 0xffc400 + claro 0xffe9a8 ao surgir sentado',
        'faíscas douradas 0xffd200/0xffe9a8 ao redor',
        'trono de runas douradas se formando (som de runas, sem assobio)',
        'runas douradas em espiral ao redor dele até 4,6s',
        'trono virando runas caindo e sumindo',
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
      guarda: 'GUARD_O (pose exata do código; ERETO e superior, sem curvar, queixo erguido)',
      paradoVivo: 'respiro/balanço leve na guarda, sem mudar a pose aprovada'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19,          // dividida pela velocidade (2,5x)
      recarga: 0.5,           // padrão dos outros (só o Zeus tem 1,0s)
      efeito: 'raios dourados/amarelos + imagens residuais (ODIN_DASH_PAL: núcleo 0xffe9a8, paradas 0xffd200/0xffc400), sem assobio'
    },

    // ---------- BÁSICOS por arma (ATK.Odin + ODIN_ATK + ODIN_DMG reais) ----------
    // Machado = base. Espada: dur x0,78, reach x0,96, trailW 0,10
    // (mais rápida e curta, branco). Alabarda: dur x1,18, reach
    // x1,28, push x1,25, trailW 0,16 (mais lenta, longa e pesada,
    // magenta). Chute igual nas três. Dano igual nas três.
    basicos: {
      leve:  { dmg: 88, dur: 0.30, a0: 0.34, a1: 0.60, reach: 1.22, push: 2.2, react: 0.20, lunge: 0.8, power: 0.62, anchor: 'blade', trailW: 0.11,
               clip: 'atkLight', clipDur: 0.75,
               labels: { axe: 'corte rápido de machado', sword: 'corte rápido de espada', halberd: 'corte de alabarda' },
               efeito: 'corte rápido com rastro na cor da arma (amarelo/branco/magenta)' },
      medio: { dmg: 88, dur: 0.48, a0: 0.44, a1: 0.72, reach: 1.34, push: 4.8, react: 0.32, lunge: 0.9, power: 0.88, anchor: 'blade', trailW: 0.14,
               clip: 'atkMed', clipDur: 1.35,
               labels: { axe: 'machado girando', sword: 'espada girando', halberd: 'alabarda girando' },
               efeito: 'arma girando com arco de energia na cor dela' },
      pesado:{ dmg: 96, dur: 0.66, a0: 0.50, a1: 0.78, reach: 2.15, push: 7.4, react: 0.42, lunge: 0.55, power: 1.0, anchor: 'blade', trailW: 0.15,
               clip: 'atkHeavy', clipDur: 1.45,
               labels: { axe: 'machado com corrente de energia dourada', sword: 'estocada branca', halberd: 'golpe pesado de alabarda' },
               efeito: 'machado: corrente de energia dourada esticando o alcance; espada: estocada branca; alabarda: golpe pesado magenta de alcance longo' },
      baixo: { dmg: 88, dur: 0.46, a0: 0.42, a1: 0.68, reach: 1.38, push: 3.2, react: 0.30, lunge: 0.5, power: 0.74, anchor: 'blade', trailW: 0.12,
               clip: 'atkLow', clipDur: 0.75,
               labels: { axe: 'varredura com o machado', sword: 'varredura com a espada', halberd: 'varredura com a alabarda' },
               efeito: 'varredura rente ao chão com rastro na cor da arma' },
      aereo: { dmg: 88, dur: 0.42, a0: 0.34, a1: 0.72, reach: 1.24, push: 3.8, react: 0.32, lunge: 0, power: 0.90, anchor: 'blade', trailW: 0.13,
               clip: 'atkAir', clipDur: 0.6,
               labels: { axe: 'machado descendo', sword: 'espada descendo', halberd: 'alabarda descendo' },
               efeito: 'arma descendo com arco de energia na cor dela' },
      chute: { dmg: 88, dur: 0.46, a0: 0.44, a1: 0.68, reach: 1.30, push: 4.2, react: 0.32, lunge: 0.65, power: 0.85, anchor: 'footR', trailW: 0.11,
               clip: 'kick', clipDur: 0.8,
               efeito: 'chute alto, igual nas três armas' }
    },

    // ---------- ESPECIAIS por arma (SPC.Odin reais, 1 barra cada) ----------
    especiais: {
      // MACHADO (amarelo/dourado)
      chainThrow: {
        label: 'Chain Throw', arma: 'axe', dmg: 144, dur: 0.95, a0: 0.42, a1: 0.82,
        spawnU: 0.44, cd: 1.0, push: 3.0, react: 0.44, power: 1.0, reach: 4.6,
        anchor: 'blade', trailW: 0.14, clip: 'ravenSword', clipDur: 1.4,
        comportamento: 'arremessa o machado com a corrente de energia dourada (corrente visível de 0,40 a 0,98 do golpe, faíscas amarelas no machado voando) e ele volta puxando o oponente pra perto (acerto em u 0,62; puxão pushVel -6,4). O machado volta pra mão: nunca some nem inverte.'
      },
      chainSpin: {
        label: 'Chain Spin', arma: 'axe', dmg: 153, dur: 1.05, a0: 0.40, a1: 0.85,
        spawnU: 0.42, cd: 1.1, push: 7.6, react: 0.46, power: 1.0, reach: 2.1,
        anchor: 'blade', trailW: 0.16, clip: 'memoryHalberd', clipDur: 1.4,
        comportamento: 'gira a corrente de energia dourada em volta do corpo (raio 1,85, de 0,36 a 0,92 do golpe, faíscas amarelas/clara), atingindo quem estiver perto e jogando longe (acerto em u 0,52).'
      },
      goldenWave: {
        label: 'Golden Wave', arma: 'axe', dmg: 176, dur: 1.00, a0: 0.44, a1: 0.82,
        spawnU: 0.48, cd: 1.1, push: 7.2, react: 0.46, power: 1.0, reach: 3.6,
        anchor: 'blade', trailW: 0.16, clip: 'allfatherSeal', clipDur: 2.6,
        comportamento: 'onda de energia amarela pelo chão na direção do oponente; só pega oponente no chão (pular escapa), joga longe.'
      },
      // ESPADA (branco)
      ravenSword: {
        label: 'Raven Sword', arma: 'sword', dmg: 108, dur: 0.90, a0: 0.42, a1: 0.78,
        spawnU: 0.46, cd: 1.0, push: 4.6, react: 0.44, power: 1.0, reach: 3.4,
        anchor: 'blade', trailW: 0.14, clip: 'ravenSword', clipDur: 1.4,
        comportamento: 'corta de perto com energia branca e rouba metade dos atributos do oponente por 10s, somando nos dele (oponente: dano x0,5, velocidade x0,65, recebe x1,25; Odin: dano x1,5). Flash/faíscas brancas no corte e entre os dois; faíscas brancas discretas no Odin enquanto durar. Sem mostrar corvo.'
      },
      thoughtSync: {
        label: 'Thought Sync', arma: 'sword', dmg: 0, dur: 0.95, a0: 0.42, a1: 0.80,
        spawnU: 0.46, cd: 1.2, push: 0, react: 0, power: 1.0, reach: 99,
        anchor: 'handL', trailW: 0.13, clip: 'allfatherSeal', clipDur: 2.6,
        comportamento: 'sincroniza o pensamento: Odin rápido (velocidade x1,5) e oponente lento (x0,45) por 10s, de qualquer distância. Flash branco nos dois + faíscas brancas; faíscas brancas discretas no Odin enquanto durar. Sem dano.'
      },
      huginSlash: {
        label: 'Hugin Slash', arma: 'sword', dmg: 176, dur: 0.90, a0: 0.42, a1: 0.78,
        spawnU: 0.46, cd: 1.0, push: 5.2, react: 0.44, power: 1.0, reach: 6.8,
        anchor: 'blade', trailW: 0.14, clip: 'ravenSword', clipDur: 1.4,
        comportamento: 'meia-lua de energia branca etérea lançada de longe, atravessando a arena. Sem mostrar corvo.'
      },
      // ALABARDA (vermelho magenta)
      garm: {
        label: 'Garm', arma: 'halberd', dmg: 90, dur: 1.00, a0: 0.44, a1: 0.82,
        spawnU: 0.48, cd: 1.1, push: 5.6, react: 0.46, power: 1.0, reach: 3.2,
        anchor: 'blade', trailW: 0.16, clip: 'memoryHalberd', clipDur: 1.4,
        comportamento: 'chamas magenta etéreas do Garm apodrecendo: golpe 90 + chamas no oponente por 4s (tick de 9 a cada 0,5s, flash magenta a cada tick). NÃO mostrar o Garm, só as chamas.'
      },
      hrungnir: {
        label: 'Hrungnir', arma: 'halberd', dmg: 108, dur: 1.10, a0: 0.46, a1: 0.86,
        spawnU: 0.50, cd: 1.2, push: 2.0, react: 0.46, power: 1.0, reach: 4.4,
        anchor: 'handL', trailW: 0.13, clip: 'allfatherSeal', clipDur: 2.6,
        comportamento: 'cristais minerais marrons com energia bege (0xd8c49a) surgem do chão sob o oponente, prendem ele por 1,6s e drenam meia barra de energia (50). Cristais visíveis enquanto preso, faíscas bege.'
      },
      ragnarok: {
        label: 'Ragnarok', arma: 'halberd', dmg: 198, dur: 1.15, a0: 0.44, a1: 0.86,
        spawnU: 0.48, cd: 1.3, push: 8.6, react: 0.50, power: 1.0, reach: 9.5,
        type: 'beam', beamLen: 9.5, beamR: 1.15, anchor: 'blade', trailW: 0.17,
        clip: 'memoryHalberd', clipDur: 1.4,
        comportamento: 'raio VERMELHO poderoso de energia etérea cósmica, SÓ vermelho sem magenta (paleta 0x8f0000/0xff1808/0xff3b1f/0xffe9e2), muito mais colossal que o Carmesim Impact (beamR 1,15 contra 0,50).',
        notaRuntime: 'o index normaliza beamLen ao teto BEAM_RANGE_MAX=5.2 e reach ao teto SPC_RANGE_MAX=3.6; manter os valores do pacote sem alterar'
      }
    },

    // ---------- ULTIMATES (iguais em qualquer arma) ----------
    ultimates: {
      baugiShot: {
        label: 'Baugi Shot', dmg: 260, dashDur: 0.55, cineDur: 2.7,
        recover: 0.9, cd: 6, reach: 6.8, power: 1.0, anchor: 'handR', trailW: 0.15,
        clip: 'gungnirShot', clipDur: 1.5,
        comportamento: 'raio verde etéreo poderoso, verde cristalino forte (0x00e676/0x00ff88/0x69ffb0), carrega na mão (faíscas verdes em espiral, flash aos 0,55s) e dispara reto na altura do peito de 1,15s a 1,57s, PERSEGUE o oponente e ATRAVESSA a defesa (defender não evita nem reduz); explosão aos 1,62s arremessando longe. Fora do alcance do ultimate, erra e fica aberto. Baugi é a técnica mostrada no manhwa; Gungnir é arma futura, NÃO entra.',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      },
      hrym: {
        label: 'Hrym', dmg: 299, dashDur: 0.01, cineDur: 3.1,
        recover: 0.8, cd: 8, reach: 0, power: 1.0, anchor: 'handR', trailW: 0.15,
        clip: 'hrym', clipDur: 2.1,
        comportamento: 'técnica de gigante em vermelho magenta (0xff2d95 + vermelho 0xff1808): runas e frio se juntando em volta do Odin, flash aos 0,45s, bloco colossal despencando sobre a área do oponente de 1,15s a 2,0s com faíscas magenta, explosão aos 2,05s com estilhaços explodindo do chão, arremessando longe. Vale 1 ultimate e meio na ficha; dano atual 299 = 260 + 15%.',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      }
    },

    // ---------- AGARRÃO ----------
    agarrão: {
      dur: 2.2, dmg: 264, alcance: 2.2, clip: 'grab', clipDur: 1.6,
      conectar: '70% de perto como os outros; alcança mais longe que o comum (2,2 contra 1,28) por causa da corrente dourada',
      comportamento: 'corrente de energia dourada prende o oponente (0-0,35s), arrasta ele se debatendo até a frente do Odin (0,35-1,5s, faíscas amarelas/clara no corpo dele) e o golpe final de machado aos 1,65s arremessa longe (flash branco/amarelo, faíscas, hitstop, tremor).'
    },

    // ---------- PASSIVA ----------
    passiva: {
      label: "Allfather's Knowledge",
      comportamento: 'trocar de arma enche um pouco de energia (+12) e o primeiro golpe que acertar depois da troca dá dano extra (+20%, raw x1.20). Aviso discreto, sem mudar valores.'
    },

    // PAUSADO (Pedro): transformação armadura de gelo do Fenrir
    // (terceiro ultimate secreto) tem que ser MODELADA, nunca
    // peças montadas em código. Não reativar visual nem botão
    // até o modelo existir. Não entra neste pacote.
    pausado: 'armadura de gelo do Fenrir: pausada, só volta modelada e com prévia aprovada',

    // ---------- VISUAL (só aparência, nada aqui muda gameplay) ----------
    visual: {
      // 1 = padrão. Ajustar no aparelho entre 0,5 e 1,4.
      intensidade: {
        rastro: 1, impacto: 1, faiscas: 1, corrente: 1, runas: 1,
        chamas: 1, raio: 1, poeira: 1, entrada: 1, aura: 1,
        dash: 1, separacao: 1, sombra: 1, respiro: 1
      },
      limites: { quads: 760, quadsBaixa: 440, particulas: 170, particulasBaixa: 90, chamadasDash: 6 },
      // cópia das regras dos básicos, usada só para o desenho acompanhar a arma
      escalaArma: {
        axe:     { dur: 1.00, reach: 1.00, trailW: 0 },
        sword:   { dur: 0.78, reach: 0.96, trailW: 0.10 },
        halberd: { dur: 1.18, reach: 1.28, trailW: 0.16 }
      },
      // quanto tempo o sinal visual fica no corpo (igual aos textos acima)
      duracoes: { ravenSword: 10, thoughtSync: 10, garm: 4, hrungnir: 1.6 },
      raioNaTela: 5.2 // teto real do index; odin.beamLen no estado substitui
    }
  };

  // ============================================================
  // CAMADA DE DESENHO
  // Todos os efeitos viram quads num único buffer reaproveitado,
  // redesenhado a cada quadro. Nada é criado durante a luta e
  // nada sobra de uma luta para a outra.
  // ============================================================
  function montarCamada(op) {
    var THREE = op.THREE || global.THREE, cena = op.scene, camera = op.camera;
    if (!THREE || !cena || !camera || typeof document === 'undefined') return null;

    var V = ODIN.visual, I = V.intensidade;
    var baixa = op.qualidade === 'baixa';
    var Q = baixa ? 0.55 : 1;
    var MAXQ = baixa ? V.limites.quadsBaixa : V.limites.quads;
    var MAXP = baixa ? V.limites.particulasBaixa : V.limites.particulas;

    // ---------- matemática ----------
    var sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max;
    var piso = Math.floor, PI = Math.PI, PI2 = Math.PI * 2;
    function raiz(x, y, z) { return Math.sqrt(x * x + y * y + z * z); }
    function lim(k) { return k < 0 ? 0 : (k > 1 ? 1 : k); }
    function fx(t, a, b) { return lim((t - a) / (b - a)); }
    function sai(k) { k = 1 - k; return 1 - k * k * k; }
    function suave(k) { return k * k * (3 - 2 * k); }
    function janela(t, a, b, e) { return min(fx(t, a, a + e), 1 - fx(t, b - e, b)); }
    function frac(k) { return k - piso(k); }
    function acaso(n) { return frac(sin(n * 127.1 + 11.7) * 43758.5453); }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    // ---------- cores ----------
    function K(h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }
    var CO = ODIN.cores;
    var C = {
      ouro: K(CO.dash), amarelo: K(CO.machado), amareloC: K(CO.machadoClaro), amareloE: K(0x7a4300),
      branco: K(CO.espada), brancoC: K(CO.espadaClaro), brancoE: K(0x54708f),
      magenta: K(CO.alabarda), magentaC: K(CO.alabardaClaro), magentaE: K(0x6a0036),
      bege: K(CO.hrungnirBege), begeC: K(0xf0e2c0), marrom: K(0x8a5a33),
      v0: K(CO.ragnarok[0]), v1: K(CO.ragnarok[1]), v2: K(CO.ragnarok[2]), v3: K(CO.ragnarok[3]),
      g0: K(CO.baugi[0]), g1: K(CO.baugi[1]), g2: K(CO.baugi[2]), gE: K(0x00573a),
      rocha: K(0xb3154f), preto: K(0x0a0704), po: K(0x9b8a72)
    };
    // [principal, clara, escura]
    var PAL = {
      axe: [C.amarelo, C.amareloC, C.amareloE],
      sword: [C.branco, C.brancoC, C.brancoE],
      halberd: [C.magenta, C.magentaC, C.magentaE],
      ouro: [C.ouro, C.amareloC, C.amareloE],
      ragnarok: [C.v1, C.v3, C.v0],
      baugi: [C.g1, C.g2, C.gE],
      bege: [C.bege, C.begeC, C.marrom]
    };

    // ---------- atlas desenhado uma vez (512x256) ----------
    // vermelho = corpo (preto = contorno), verde = brilho interno.
    var FACETA = 0, BRILHO = 1, FAISCA = 2, FITA = 3, ELO_F = 4, ELO_L = 5, FUMACA = 6, ANEL = 7,
        CHAMA = 8, MEIALUA = 10, ESTRELA = 11, SUAVE = 12, FENDA = 13, LASCA = 14, MACHADO = 15,
        RUNA = 16, SOMBRA = 24;

    function desenharAtlas() {
      var cv = document.createElement('canvas');
      cv.width = 512; cv.height = 256;
      var g = cv.getContext('2d');
      function cel(i, f) {
        g.save();
        g.translate((i % 8) * 64, piso(i / 8) * 64);
        g.beginPath(); g.rect(0, 0, 64, 64); g.clip();
        g.lineCap = 'round'; g.lineJoin = 'round';
        f(); g.restore();
      }
      function radial(p) {
        var r = g.createRadialGradient(32, 32, 0, 32, 32, 31);
        for (var i = 0; i < p.length; i++) r.addColorStop(p[i][0], p[i][1]);
        g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      }
      function traco(cor, larg, f) { g.strokeStyle = cor; g.lineWidth = larg; g.beginPath(); f(); g.stroke(); }
      function forma(cor, f) { g.fillStyle = cor; g.beginPath(); f(); g.closePath(); g.fill(); }

      cel(FACETA, function () {
        g.fillStyle = '#f00'; g.fillRect(0, 0, 64, 64);
        traco('#400', 5, function () { g.rect(1, 1, 62, 62); });
        traco('rgba(255,170,0,0.8)', 2, function () { g.moveTo(8, 56); g.lineTo(8, 8); g.lineTo(40, 8); });
      });
      cel(BRILHO, function () {
        radial([[0, 'rgba(255,150,0,1)'], [0.3, 'rgba(255,20,0,0.7)'], [0.65, 'rgba(255,0,0,0.2)'], [1, 'rgba(255,0,0,0)']]);
      });
      cel(SOMBRA, function () {
        radial([[0, 'rgba(255,0,0,1)'], [0.45, 'rgba(255,0,0,0.6)'], [1, 'rgba(255,0,0,0)']]);
      });
      cel(FAISCA, function () {
        forma('#f00', function () { g.moveTo(2, 32); g.quadraticCurveTo(44, 12, 62, 32); g.quadraticCurveTo(44, 52, 2, 32); });
        forma('#ff0', function () { g.moveTo(18, 32); g.quadraticCurveTo(46, 23, 58, 32); g.quadraticCurveTo(46, 41, 18, 32); });
      });
      cel(FITA, function () {
        for (var y = 0; y < 64; y++) {
          var d = abs(y - 31.5) / 32;
          var a = d < 0.74 ? 1 : max(0, 1 - (d - 0.74) / 0.24);
          var r = d < 0.52 ? 255 : piso(255 * (1 - (d - 0.52) / 0.48 * 0.8));
          var v = d < 0.2 ? piso(190 * (1 - d / 0.2)) : 0;
          g.fillStyle = 'rgba(' + r + ',' + v + ',0,' + a.toFixed(3) + ')';
          g.fillRect(0, y, 64, 1);
        }
      });
      cel(SUAVE, function () {
        for (var y = 0; y < 64; y++) {
          var a = max(0, 1 - abs(y - 31.5) / 31);
          g.fillStyle = 'rgba(255,0,0,' + (a * a).toFixed(3) + ')';
          g.fillRect(0, y, 64, 1);
        }
      });
      cel(ELO_F, function () {
        function e() { g.ellipse(32, 32, 22, 14, 0, 0, PI2); }
        traco('#000', 17, e); traco('#f00', 10, e);
        traco('#ff0', 3, function () { g.ellipse(32, 31, 22, 14, 0, PI * 1.1, PI * 1.9); });
      });
      cel(ELO_L, function () {
        function l() { g.moveTo(12, 32); g.lineTo(52, 32); }
        traco('#000', 22, l); traco('#f00', 13, l);
        traco('#ff0', 3, function () { g.moveTo(14, 28); g.lineTo(50, 28); });
      });
      cel(FUMACA, function () {
        var p = [[24, 36, 18], [40, 38, 17], [32, 25, 17], [33, 36, 20]];
        for (var i = 0; i < p.length; i++) {
          var r = g.createRadialGradient(p[i][0], p[i][1], 1, p[i][0], p[i][1], p[i][2]);
          r.addColorStop(0, 'rgba(255,0,0,0.6)'); r.addColorStop(1, 'rgba(190,0,0,0)');
          g.fillStyle = r; g.fillRect(0, 0, 64, 64);
        }
      });
      cel(ANEL, function () {
        radial([[0, 'rgba(255,0,0,0)'], [0.6, 'rgba(255,0,0,0)'], [0.74, 'rgba(255,0,0,0.75)'],
          [0.82, 'rgba(255,190,0,1)'], [0.9, 'rgba(150,0,0,0.85)'], [1, 'rgba(60,0,0,0)']]);
      });
      function chama(i, t) {
        cel(i, function () {
          function f(e) {
            return function () {
              var b = 62, m = 32;
              g.moveTo(m - 19 * e, b - 16 * e);
              g.bezierCurveTo(m - 22 * e, b - 34 * e, m - 6 * e + t, b - 36 * e, m + t, b - 59 * e);
              g.bezierCurveTo(m + 6 * e + t, b - 42 * e, m + 23 * e, b - 34 * e, m + 19 * e, b - 15 * e);
              g.bezierCurveTo(m + 13 * e, b, m - 13 * e, b, m - 19 * e, b - 16 * e);
            };
          }
          forma('#500', f(1)); forma('#f00', f(0.86)); forma('#ff0', f(0.42));
        });
      }
      chama(CHAMA, 6); chama(CHAMA + 1, -7);
      cel(MEIALUA, function () {
        function lua(r, c) {
          return function () {
            g.arc(24, 32, r, -1.25, 1.25);
            g.quadraticCurveTo(c, 32, 24 + r * cos(1.25), 32 - r * sin(1.25));
          };
        }
        forma('#400', lua(30, 44)); forma('#f00', lua(28, 50));
        traco('#ff0', 3, function () { g.arc(24, 32, 25, -0.95, 0.95); });
      });
      cel(ESTRELA, function () {
        function est(e) {
          return function () {
            for (var i = 0; i < 16; i++) {
              var r = (i % 2 ? 7 : (i % 4 ? 18 : 31)) * e, a = i / 16 * PI2;
              if (i) g.lineTo(32 + cos(a) * r, 32 + sin(a) * r); else g.moveTo(32 + r, 32);
            }
          };
        }
        forma('#f00', est(1)); forma('#ff0', est(0.62));
      });
      cel(FENDA, function () {
        function f() {
          for (var i = 0; i < 7; i++) {
            var a = i / 7 * PI2 + 0.3, r = 18 + acaso(i) * 11;
            g.moveTo(32, 32);
            g.lineTo(32 + cos(a + 0.25) * r * 0.5, 32 + sin(a + 0.25) * r * 0.5);
            g.lineTo(32 + cos(a) * r, 32 + sin(a) * r);
          }
        }
        traco('#000', 6, f); traco('#f00', 2.5, f);
      });
      cel(LASCA, function () {
        forma('#300', function () { g.moveTo(8, 52); g.lineTo(38, 4); g.lineTo(56, 44); });
        forma('#f00', function () { g.moveTo(14, 49); g.lineTo(37, 11); g.lineTo(51, 42); });
        forma('#ff0', function () { g.moveTo(18, 46); g.lineTo(36, 15); g.lineTo(33, 42); });
      });
      cel(MACHADO, function () {
        function m() {
          g.moveTo(14, 24); g.lineTo(30, 22); g.quadraticCurveTo(38, 18, 44, 6);
          g.quadraticCurveTo(62, 32, 44, 58); g.quadraticCurveTo(38, 46, 30, 42); g.lineTo(14, 40);
        }
        forma('#f00', m);
        traco('#000', 4, function () { m(); g.closePath(); });
        traco('#ff0', 3, function () { g.moveTo(45, 13); g.quadraticCurveTo(56, 32, 45, 51); });
      });
      var R = [
        [22, 8, 22, 56, 22, 10, 44, 24, 22, 26, 44, 40],                   // ansuz, a runa de Odin
        [22, 8, 22, 56, 22, 8, 42, 20, 42, 20, 22, 32, 22, 32, 44, 56],    // raidho
        [42, 10, 22, 32, 22, 32, 42, 54],                                  // kenaz
        [16, 12, 48, 52, 48, 12, 16, 52],                                  // gebo
        [22, 8, 22, 56, 22, 8, 42, 20, 42, 20, 22, 32],                    // wunjo
        [24, 8, 24, 56, 24, 8, 44, 26],                                    // laguz
        [32, 12, 48, 32, 48, 32, 32, 52, 32, 52, 16, 32, 16, 32, 32, 12],  // ingwaz
        [14, 12, 14, 52, 50, 12, 50, 52, 14, 12, 50, 52, 50, 12, 14, 52]   // dagaz
      ];
      function runa(l) {
        return function () {
          for (var j = 0; j < l.length; j += 4) { g.moveTo(l[j], l[j + 1]); g.lineTo(l[j + 2], l[j + 3]); }
        };
      }
      for (var i = 0; i < 8; i++) {
        (function (n) {
          cel(RUNA + n, function () {
            traco('#000', 13, runa(R[n])); traco('#f00', 7, runa(R[n])); traco('#ff0', 2.5, runa(R[n]));
          });
        })(i);
      }
      return cv;
    }

    var UV = new Float32Array(32 * 4);
    (function () {
      for (var i = 0; i < 32; i++) {
        var c = i % 8, l = piso(i / 8);
        UV[i * 4] = (c * 64 + 1) / 512;
        UV[i * 4 + 1] = 1 - (l * 64 + 63) / 256;
        UV[i * 4 + 2] = (c * 64 + 63) / 512;
        UV[i * 4 + 3] = 1 - (l * 64 + 1) / 256;
      }
    })();

    var textura = new THREE.CanvasTexture(desenharAtlas());
    textura.generateMipmaps = false;
    textura.minFilter = THREE.LinearFilter;
    textura.magFilter = THREE.LinearFilter;

    // ---------- lote único ----------
    var bPos = new Float32Array(MAXQ * 12), bUv = new Float32Array(MAXQ * 12), bCor = new Float32Array(MAXQ * 16);
    var bIdx = new Uint16Array(MAXQ * 6);
    for (var qi = 0; qi < MAXQ; qi++) {
      var q6 = qi * 6, q4 = qi * 4;
      bIdx[q6] = q4; bIdx[q6 + 1] = q4 + 1; bIdx[q6 + 2] = q4 + 2;
      bIdx[q6 + 3] = q4; bIdx[q6 + 4] = q4 + 2; bIdx[q6 + 5] = q4 + 3;
    }
    var geo = new THREE.BufferGeometry();
    var aPos = new THREE.BufferAttribute(bPos, 3);
    var aUv = new THREE.BufferAttribute(bUv, 3);
    var aCor = new THREE.BufferAttribute(bCor, 4);
    [aPos, aUv, aCor].forEach(function (a) { if (a.setUsage) a.setUsage(THREE.DynamicDrawUsage); });
    geo.setAttribute('position', aPos);
    geo.setAttribute('aUv', aUv);
    geo.setAttribute('aCor', aCor);
    geo.setIndex(new THREE.BufferAttribute(bIdx, 1));
    geo.setDrawRange(0, 0);

    // Alfa pré-multiplicado: mistura normal e soma no mesmo draw call.
    var mat = new THREE.ShaderMaterial({
      uniforms: { mapa: { value: textura } },
      vertexShader: [
        'attribute vec3 aUv;', 'attribute vec4 aCor;',
        'varying vec3 vUv3;', 'varying vec4 vCor4;',
        'void main(){ vUv3 = aUv; vCor4 = aCor;',
        'gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D mapa;', 'varying vec3 vUv3;', 'varying vec4 vCor4;',
        'void main(){ vec4 t = texture2D(mapa, vUv3.xy);',
        'float a = t.a * vCor4.a;',
        'vec3 c = vCor4.rgb * (0.12 + 0.88 * t.r);',
        'c = mix(c, vCor4.rgb * 0.5 + 0.5, t.g * 0.85);',
        'gl_FragColor = vec4(c * a, a * (1.0 - vUv3.z)); }'
      ].join('\n'),
      transparent: true, depthTest: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
    });
    var malha = new THREE.Mesh(geo, mat);
    malha.name = 'odin-camada-visual';
    malha.frustumCulled = false;
    malha.renderOrder = 20;
    malha.visible = false;
    cena.add(malha);

    // ---------- câmera do quadro ----------
    var RX = 1, RY = 0, RZ = 0, UX = 0, UY = 1, UZ = 0, VX = 0, VY = 0, VZ = 1, CX = 0, CY = 1, CZ = 5;
    function lerCamera() {
      var e = camera.matrixWorld.elements;
      RX = e[0]; RY = e[1]; RZ = e[2]; UX = e[4]; UY = e[5]; UZ = e[6];
      VX = e[8]; VY = e[9]; VZ = e[10]; CX = e[12]; CY = e[13]; CZ = e[14];
    }

    // ---------- pincel e formas ----------
    var nq = 0, pr = 1, pg = 1, pb = 1, pa = 1, pd = 0, u0 = 0, v0 = 0, u1 = 1, v1 = 1;
    function pincel(cel, cor, alfa, soma) {
      var o = cel * 4;
      u0 = UV[o]; v0 = UV[o + 1]; u1 = UV[o + 2]; v1 = UV[o + 3];
      pr = cor[0]; pg = cor[1]; pb = cor[2]; pa = lim(alfa); pd = soma || 0;
    }
    function quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, a0, a1) {
      if (nq >= MAXQ || pa < 0.004) return;
      var i = nq * 12, j = nq * 16, A = pa * a0, B = pa * a1;
      bPos[i] = ax; bPos[i + 1] = ay; bPos[i + 2] = az;
      bPos[i + 3] = bx; bPos[i + 4] = by; bPos[i + 5] = bz;
      bPos[i + 6] = cx; bPos[i + 7] = cy; bPos[i + 8] = cz;
      bPos[i + 9] = dx; bPos[i + 10] = dy; bPos[i + 11] = dz;
      bUv[i] = u0; bUv[i + 1] = v0; bUv[i + 2] = pd;
      bUv[i + 3] = u1; bUv[i + 4] = v0; bUv[i + 5] = pd;
      bUv[i + 6] = u1; bUv[i + 7] = v1; bUv[i + 8] = pd;
      bUv[i + 9] = u0; bUv[i + 10] = v1; bUv[i + 11] = pd;
      for (var k = 0; k < 16; k += 4) { bCor[j + k] = pr; bCor[j + k + 1] = pg; bCor[j + k + 2] = pb; }
      bCor[j + 3] = A; bCor[j + 7] = B; bCor[j + 11] = B; bCor[j + 15] = A;
      nq++;
    }
    // sprite virado para a câmera
    function bill(x, y, z, w, h, rot) {
      var c = 1, s = 0;
      if (rot) { c = cos(rot); s = sin(rot); }
      w *= 0.5; h *= 0.5;
      var ax = (RX * c + UX * s) * w, ay = (RY * c + UY * s) * w, az = (RZ * c + UZ * s) * w;
      var bx = (UX * c - RX * s) * h, by = (UY * c - RY * s) * h, bz = (UZ * c - RZ * s) * h;
      quad(x - ax - bx, y - ay - by, z - az - bz, x + ax - bx, y + ay - by, z + az - bz,
        x + ax + bx, y + ay + by, z + az + bz, x - ax + bx, y - ay + by, z - az + bz, 1, 1);
    }
    // faixa entre dois pontos, sempre de frente para a câmera
    function fita(x0, y0, z0, x1, y1, z1, w0, w1, a0, a1) {
      var sx = x1 - x0, sy = y1 - y0, sz = z1 - z0;
      var nx = sy * VZ - sz * VY, ny = sz * VX - sx * VZ, nz = sx * VY - sy * VX;
      var l = raiz(nx, ny, nz);
      if (l < 1e-5) return;
      w0 *= 0.5 / l; w1 *= 0.5 / l;
      quad(x0 - nx * w0, y0 - ny * w0, z0 - nz * w0, x1 - nx * w1, y1 - ny * w1, z1 - nz * w1,
        x1 + nx * w1, y1 + ny * w1, z1 + nz * w1, x0 + nx * w0, y0 + ny * w0, z0 + nz * w0, a0, a1);
    }
    // decalque deitado no chão
    function noChao(x, z, w, h, rot, sobe) {
      var c = cos(rot || 0), s = sin(rot || 0), y = chaoY + 0.02 + (sobe || 0);
      w *= 0.5; h *= 0.5;
      var ax = c * w, az = s * w, bx = -s * h, bz = c * h;
      quad(x - ax - bx, y, z - az - bz, x + ax - bx, y, z + az - bz,
        x + ax + bx, y, z + az + bz, x - ax + bx, y, z - az + bz, 1, 1);
    }
    // cristal/bloco facetado: só as faces viradas para a câmera
    function prisma(x, y, z, ax, ay, az, h, rb, r, n, giro, cor, alfa) {
      var ex, ey, ez, l;
      if (abs(ay) > 0.95) { ex = 1 - ax * ax; ey = -ax * ay; ez = -ax * az; }
      else { ex = az; ey = 0; ez = -ax; }
      l = raiz(ex, ey, ez) || 1; ex /= l; ey /= l; ez /= l;
      var fx2 = ay * ez - az * ey, fy2 = az * ex - ax * ez, fz2 = ax * ey - ay * ex;
      var mx = x + ax * h * 0.68, my = y + ay * h * 0.68, mz = z + az * h * 0.68;
      var tx = x + ax * h, ty = y + ay * h, tz = z + az * h;
      var kx = CX - mx, ky = CY - my, kz = CZ - mz;
      l = raiz(kx, ky, kz) || 1; kx /= l; ky /= l; kz /= l;
      pincel(FACETA, cor, alfa, 0);
      for (var i = 0; i < n; i++) {
        var a0 = giro + i / n * PI2, a1 = giro + (i + 1) / n * PI2, am = (a0 + a1) * 0.5;
        var c0 = cos(a0), s0 = sin(a0), c1 = cos(a1), s1 = sin(a1), cm = cos(am), sm = sin(am);
        var nx = ex * cm + fx2 * sm, ny = ey * cm + fy2 * sm, nz = ez * cm + fz2 * sm;
        var p0x = ex * c0 + fx2 * s0, p0y = ey * c0 + fy2 * s0, p0z = ez * c0 + fz2 * s0;
        var p1x = ex * c1 + fx2 * s1, p1y = ey * c1 + fy2 * s1, p1z = ez * c1 + fz2 * s1;
        var luz;
        if (nx * kx + ny * ky + nz * kz > 0) {
          luz = 0.42 + 0.58 * max(0, nx * 0.4 + ny * 0.75 + (nx * VX + ny * VY + nz * VZ) * 0.5);
          luz = min(1.1, luz); pr = cor[0] * luz; pg = cor[1] * luz; pb = cor[2] * luz;
          quad(x + p0x * rb, y + p0y * rb, z + p0z * rb, x + p1x * rb, y + p1y * rb, z + p1z * rb,
            mx + p1x * r, my + p1y * r, mz + p1z * r, mx + p0x * r, my + p0y * r, mz + p0z * r, 1, 1);
        }
        nx = nx * 0.8 + ax * 0.6; ny = ny * 0.8 + ay * 0.6; nz = nz * 0.8 + az * 0.6;
        if (nx * kx + ny * ky + nz * kz > 0) {
          luz = 0.55 + 0.6 * max(0, nx * 0.4 + ny * 0.75 + (nx * VX + ny * VY + nz * VZ) * 0.5);
          luz = min(1.2, luz); pr = min(1, cor[0] * luz); pg = min(1, cor[1] * luz); pb = min(1, cor[2] * luz);
          quad(mx + p0x * r, my + p0y * r, mz + p0z * r, mx + p1x * r, my + p1y * r, mz + p1z * r,
            tx, ty, tz, tx, ty, tz, 1, 1);
        }
      }
    }

    // ---------- estado interno ----------
    var tempo = 0, DT = 0, chaoY = 0, est = null;
    var acao = '', arma = '', tAc = 0, uAc = 0, marcas = 0, primeira = true;
    var DX = 1, DZ = 0, SX = 0, SZ = 1, SG = 1, dist = 2;
    var alvo = [0, 0, 0], base0 = [0, 0, 0];
    var passivaArmada = false, trocaEm = -9, apanhouEm = -9, apanhouForca = 0;
    var fim = { ravenSword: 0, thoughtSync: 0, garm: 0, hrungnir: 0 };
    var ini = { ravenSword: 0, thoughtSync: 0, garm: 0, hrungnir: 0 };
    var cristal = { ate: 0, ini: 0, vivo: false, x: 0, z: 0 };
    var acum = new Float32Array(16);

    function lutador() {
      return { x: 0, y: 0, z: 0, alt: 1.9, esc: 1, noAr: false, pico: 0,
        head: [0, 0, 0], chest: [0, 0, 0], hand: [0, 0, 0], handL: [0, 0, 0], blade: [0, 0, 0], foot: [0, 0, 0] };
    }
    var O = lutador(), A = lutador();

    function ponto(o, d, x, y, z) {
      if (o && o.matrixWorld) {
        if (o.updateWorldMatrix) o.updateWorldMatrix(true, false);
        var e = o.matrixWorld.elements;
        d[0] = e[12]; d[1] = e[13]; d[2] = e[14];
      } else if (o && typeof o.x === 'number') { d[0] = o.x; d[1] = o.y; d[2] = o.z; }
      else { d[0] = x; d[1] = y; d[2] = z; }
    }
    var tmp = [0, 0, 0];
    function lerBase(f, F, altura) {
      ponto(f.raiz || f, tmp, F.x, F.y, F.z);
      F.x = tmp[0]; F.y = tmp[1]; F.z = tmp[2];
      F.alt = f.altura || altura;
    }
    function lerAncoras(f, F, s) {
      var a = f.ancoras || {}, h = F.alt, x = F.x, y = F.y, z = F.z, dx = DX * s, dz = DZ * s;
      ponto(a.head, F.head, x + dx * 0.04, y + h * 0.92, z + dz * 0.04);
      ponto(a.chest, F.chest, x + dx * 0.05, y + h * 0.69, z + dz * 0.05);
      ponto(a.handR, F.hand, x + dx * 0.42, y + h * 0.62, z + dz * 0.42);
      ponto(a.handL, F.handL, x + dx * 0.36, y + h * 0.60, z + dz * 0.36);
      ponto(a.blade, F.blade, x + dx * 0.95, y + h * 0.78, z + dz * 0.95);
      ponto(a.footR, F.foot, x + dx * 0.25, y + h * 0.06, z + dz * 0.25);
      F.esc = max(0.35, min(1.1, (F.chest[1] - y) / (h * 0.69)));
    }

    function uma(bit, cond) {
      if (!cond || (marcas & (1 << bit))) return false;
      marcas |= (1 << bit);
      return true;
    }
    function quantos(id, taxa) {
      acum[id] += taxa * DT * Q * I.faiscas;
      var n = piso(acum[id]);
      acum[id] -= n;
      return min(n, 6);
    }
    // apaga o que passar na frente do rosto do Odin
    function rosto(x, y, z) {
      var dx = x - O.head[0], dy = y - O.head[1], dz = z - O.head[2];
      if (dx * VX + dy * VY + dz * VZ < -0.08) return 1;
      var r = dx * RX + dy * RY + dz * RZ, u = dx * UX + dy * UY + dz * UZ;
      var d = (r * r + u * u) / 0.0729;
      return d >= 1 ? 1 : 0.08 + 0.92 * d * d;
    }

    // ---------- partículas (pool fixo) ----------
    var P = new Float32Array(MAXP * 11), pCel = new Uint8Array(MAXP), pCor = new Array(MAXP), pProx = 0;
    for (var pi0 = 0; pi0 < MAXP; pi0++) pCor[pi0] = C.amarelo;
    // modo 0 = faísca esticada, 1 = sprite girando, 2 = fumaça/poeira
    function part(x, y, z, vx, vy, vz, dur, tam, cor, cel, grav, modo) {
      var i = pProx, o = i * 11;
      pProx = (pProx + 1) % MAXP;
      P[o] = x; P[o + 1] = y; P[o + 2] = z; P[o + 3] = vx; P[o + 4] = vy; P[o + 5] = vz;
      P[o + 6] = dur; P[o + 7] = dur; P[o + 8] = tam; P[o + 9] = grav; P[o + 10] = modo;
      pCel[i] = cel; pCor[i] = cor;
    }
    function faiscas(n, x, y, z, forca, c1, c2, dx, dz) {
      n = Math.round(n * Q * I.faiscas);
      for (var i = 0; i < n; i++) {
        var a = rnd(0, PI2), f = forca * rnd(0.35, 1), k = f * 0.75;
        part(x, y, z,
          (dx || 0) * f + (RX * cos(a) + UX * sin(a)) * k,
          f * 0.25 + (RY * cos(a) + UY * sin(a)) * k,
          (dz || 0) * f + (RZ * cos(a) + UZ * sin(a)) * k,
          rnd(0.18, 0.42), rnd(0.035, 0.065), i % 3 ? c1 : c2, FAISCA, -6.5, 0);
      }
    }
    function runas(n, x, y, z, esp, cor, sobe) {
      n = Math.round(n * Q * I.runas);
      for (var i = 0; i < n; i++) {
        part(x + rnd(-esp, esp), y + rnd(-esp, esp) * 0.6, z + rnd(-esp, esp),
          rnd(-0.6, 0.6), sobe ? rnd(0.5, 1.3) : rnd(-0.2, 0.9), rnd(-0.4, 0.4),
          rnd(0.35, 0.7), rnd(0.09, 0.14), cor, RUNA + piso(rnd(0, 7.99)), sobe ? 0 : -1.8, 1);
      }
    }
    function poeira(n, x, z, forca) {
      n = Math.round(n * Q * I.poeira);
      for (var i = 0; i < n; i++) {
        var a = rnd(0, PI2);
        part(x + cos(a) * 0.12, chaoY + 0.08, z + sin(a) * 0.12, cos(a) * forca, rnd(0.2, 0.7), sin(a) * forca * 0.5,
          rnd(0.3, 0.55), rnd(0.24, 0.42), C.po, FUMACA, 0, 2);
      }
    }
    function lascas(n, x, y, z, forca, cor) {
      n = Math.round(n * Q * I.impacto);
      for (var i = 0; i < n; i++) {
        var a = rnd(0, PI2);
        part(x + cos(a) * 0.2, y + rnd(0, 0.7), z + sin(a) * 0.2, cos(a) * forca * rnd(0.4, 1), rnd(1.2, 3.4), sin(a) * forca * 0.5,
          rnd(0.35, 0.65), rnd(0.10, 0.2), cor, LASCA, -9, 1);
      }
    }
    function desenharParticulas() {
      var freio = 1 - min(0.5, DT * 1.7);
      for (var i = 0; i < MAXP; i++) {
        var o = i * 11;
        if (P[o + 6] <= 0) continue;
        P[o + 6] -= DT;
        if (P[o + 6] <= 0) { P[o + 6] = 0; continue; }
        P[o + 3] *= freio; P[o + 5] *= freio;
        P[o + 4] = P[o + 4] * freio + P[o + 9] * DT;
        P[o] += P[o + 3] * DT; P[o + 1] += P[o + 4] * DT; P[o + 2] += P[o + 5] * DT;
        if (P[o + 1] < chaoY + 0.03 && P[o + 4] < 0) { P[o + 1] = chaoY + 0.03; P[o + 4] *= -0.3; P[o + 3] *= 0.6; }
        var x = P[o], y = P[o + 1], z = P[o + 2], k = P[o + 6] / P[o + 7], m = rosto(x, y, z), tam = P[o + 8];
        if (P[o + 10] === 0) {
          var vx = P[o + 3], vy = P[o + 4], vz = P[o + 5];
          pincel(FAISCA, pCor[i], min(1, k * 2.2) * m, 0.2);
          if (vx * vx + vy * vy + vz * vz < 0.4) bill(x, y, z, tam * 1.6, tam * 1.2, 0);
          else fita(x - vx * 0.045, y - vy * 0.045, z - vz * 0.045, x, y, z, tam, tam, 1, 1);
        } else if (P[o + 10] === 1) {
          pincel(pCel[i], pCor[i], min(1, k * 2.5) * m, 0);
          bill(x, y, z, tam, tam, (1 - k) * 2.4 * (i % 2 ? 1 : -1));
        } else {
          pincel(pCel[i], pCor[i], 0.42 * k * m, 0);
          bill(x, y, z, tam * (1.9 - k), tam * (1.5 - 0.7 * k), i);
        }
      }
    }

    // ---------- estouros e anéis (pool fixo) ----------
    var EV = [], evProx = 0;
    for (var e0 = 0; e0 < 18; e0++) EV.push({ tipo: 0, t: 0, dur: 1, x: 0, y: 0, z: 0, tam: 1, c1: C.amarelo, c2: C.amareloC });
    function registrar(tipo, x, y, z, tam, pal, dur) {
      var e = EV[evProx]; evProx = (evProx + 1) % EV.length;
      e.tipo = tipo; e.t = 0; e.dur = dur; e.x = x; e.y = y; e.z = z; e.tam = tam; e.c1 = pal[0]; e.c2 = pal[1];
    }
    function estouro(x, y, z, tam, pal, dur) { registrar(1, x, y, z, tam, pal, dur || 0.26); }
    function anelChao(x, z, tam, pal, dur) { registrar(2, x, 0, z, tam, pal, dur || 0.4); }
    function desenharEventos() {
      for (var i = 0; i < EV.length; i++) {
        var e = EV[i];
        if (!e.tipo) continue;
        e.t += DT;
        var k = e.t / e.dur;
        if (k >= 1) { e.tipo = 0; continue; }
        var s = 1 - k;
        if (e.tipo === 1) {
          var x = e.x + VX * 0.3, y = e.y + VY * 0.3, z = e.z + VZ * 0.3, a = I.impacto * rosto(e.x, e.y, e.z);
          pincel(ANEL, e.c1, 0.85 * s * a, 0);
          bill(x, y, z, e.tam * (0.5 + 1.3 * sai(k)), e.tam * (0.5 + 1.3 * sai(k)), 0);
          pincel(ESTRELA, e.c1, s * a, 0.1);
          bill(x, y, z, e.tam * (0.75 + 0.7 * sai(k)), e.tam * (0.75 + 0.7 * sai(k)), i * 0.7);
          if (k < 0.45) {
            pincel(BRILHO, e.c2, (1 - k / 0.45) * 0.9 * a, 0.3);
            bill(x, y, z, e.tam * 0.75, e.tam * 0.75, 0);
          }
        } else {
          pincel(ANEL, e.c1, 0.8 * s * I.impacto, 0);
          var d = e.tam * (0.35 + 0.95 * sai(k));
          noChao(e.x, e.z, d, d, 0, 0.01);
        }
      }
    }

    // ---------- rastro da arma/pé ----------
    var TN = 14, TR = new Float32Array(TN * 6), TT = new Float32Array(TN), tn = 0, tPal = PAL.axe, tVida = 0.15;
    function rastro(p, q, larg, pal) {
      if (DT <= 0) return;
      if (tn && tempo - TT[0] > 0.09) tn = 0;
      var dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = raiz(dx, dy, dz) || 1, k = min(larg, l * 0.8) / l;
      TR.copyWithin(6, 0, (TN - 1) * 6);
      TT.copyWithin(1, 0, TN - 1);
      TR[0] = p[0]; TR[1] = p[1]; TR[2] = p[2];
      TR[3] = p[0] + dx * k; TR[4] = p[1] + dy * k; TR[5] = p[2] + dz * k;
      TT[0] = tempo; tPal = pal;
      if (tn < TN) tn++;
    }
    var ra = new Float32Array(6), rb0 = new Float32Array(6);
    function curva(i, s, d) {
      var a = max(0, i - 1) * 6, b = i * 6, c = min(tn - 1, i + 1) * 6, e = min(tn - 1, i + 2) * 6, s2 = s * s, s3 = s2 * s;
      for (var j = 0; j < 6; j++) {
        var p0 = TR[a + j], p1 = TR[b + j], p2 = TR[c + j], p3 = TR[e + j];
        d[j] = 0.5 * (2 * p1 + (p2 - p0) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (3 * p1 - p0 - 3 * p2 + p3) * s3);
      }
    }
    function desenharRastro() {
      while (tn && tempo - TT[tn - 1] > tVida) tn--;
      if (tn < 2) return;
      var sub = baixa ? 1 : 2;
      for (var camada = 0; camada < 2; camada++) {
        for (var i = 0; i < tn - 1; i++) {
          for (var j = 0; j < sub; j++) {
            var s0 = j / sub, s1 = (j + 1) / sub;
            curva(i, s0, ra); curva(i, s1, rb0);
            var ida = TT[i] + (TT[i + 1] - TT[i]) * s0, idb = TT[i] + (TT[i + 1] - TT[i]) * s1;
            var la = lim(1 - (tempo - ida) / tVida), lb = lim(1 - (tempo - idb) / tVida);
            var ka = camada ? 0.26 : 0.35 + 0.65 * la, kb = camada ? 0.26 : 0.35 + 0.65 * lb;
            if (camada) pincel(SUAVE, tPal[1], 0.9 * I.rastro, 0.35);
            else pincel(FITA, tPal[0], 0.92 * I.rastro, 0);
            quad(ra[0] + (ra[3] - ra[0]) * ka, ra[1] + (ra[4] - ra[1]) * ka, ra[2] + (ra[5] - ra[2]) * ka,
              rb0[0] + (rb0[3] - rb0[0]) * kb, rb0[1] + (rb0[4] - rb0[1]) * kb, rb0[2] + (rb0[5] - rb0[2]) * kb,
              rb0[0], rb0[1], rb0[2], ra[0], ra[1], ra[2], la, lb);
          }
        }
      }
    }

    // ---------- peças reutilizadas ----------
    var q1 = [0, 0, 0], q2 = [0, 0, 0];
    var kx0, ky0, kz0, kdx, kdy, kdz, kf;
    function noElo(s, d) {
      s = lim(s);
      d[0] = kx0 + kdx * s; d[2] = kz0 + kdz * s;
      d[1] = ky0 + kdy * s - kf * 4 * s * (1 - s) + sin(s * 11 - tempo * 20) * 0.025 * sin(PI * s);
    }
    function corrente(x0, y0, z0, x1, y1, z1, folga, alfa) {
      kx0 = x0; ky0 = y0; kz0 = z0; kdx = x1 - x0; kdy = y1 - y0; kdz = z1 - z0; kf = folga;
      var L = raiz(kdx, kdy, kdz), i;
      if (L < 0.1) return;
      alfa *= I.corrente;
      for (i = 0; i < 4; i++) {
        noElo(i / 4, q1); noElo((i + 1) / 4, q2);
        pincel(SUAVE, C.amarelo, 0.45 * alfa, 0.4);
        fita(q1[0], q1[1], q1[2], q2[0], q2[1], q2[2], 0.34, 0.34, 1, 1);
      }
      var n = max(2, min(baixa ? 18 : 30, Math.round(L / 0.17)));
      for (i = 0; i < n; i++) {
        noElo((i - 0.2) / n, q1); noElo((i + 1.2) / n, q2);
        var pulso = frac(i / n - tempo * 2.4) > 0.8;
        pincel(i % 2 ? ELO_L : ELO_F, pulso ? C.amareloC : C.amarelo, alfa, 0);
        fita(q1[0], q1[1], q1[2], q2[0], q2[1], q2[2], 0.15, 0.15, 1, 1);
      }
    }
    // voltas de corrente no corpo do oponente
    function enlace(F, alfa) {
      var n = baixa ? 8 : 11;
      for (var v = 0; v < 2; v++) {
        var y = F.y + F.alt * F.esc * (v ? 0.70 : 0.54);
        for (var i = 0; i < n; i++) {
          var a0 = (i - 0.15) / n * PI2 + tempo * (v ? 1.2 : -1.2), a1 = a0 + 1.3 / n * PI2;
          pincel(i % 2 ? ELO_L : ELO_F, C.amarelo, alfa * I.corrente, 0);
          fita(F.x + cos(a0) * 0.33, y + sin(a0) * 0.06, F.z + sin(a0) * 0.33,
            F.x + cos(a1) * 0.33, y + sin(a1) * 0.06, F.z + sin(a1) * 0.33, 0.13, 0.13, 1, 1);
        }
      }
    }
    function cabecaMachado(x, y, z, tam, rot, alfa) {
      pincel(BRILHO, C.amarelo, 0.45 * alfa, 0.4); bill(x, y, z, tam * 1.7, tam * 1.7, 0);
      pincel(MACHADO, C.amarelo, alfa, 0); bill(x + VX * 0.05, y, z + VZ * 0.05, tam * SG, tam, rot);
    }
    function converge(p, raioC, n, c1, c2, k, giro) {
      n = Math.round(n * Q);
      for (var i = 0; i < n; i++) {
        var s = frac(acaso(i + 3) + tempo * 1.9), r = (1 - s) * raioC, a = i * 2.4 + s * giro;
        var r2 = r + 0.16, a2 = a - 0.12 * giro * 0.4;
        var x0 = p[0] + (RX * cos(a2) + UX * sin(a2)) * r2, y0 = p[1] + (RY * cos(a2) + UY * sin(a2)) * r2, z0 = p[2] + (RZ * cos(a2) + UZ * sin(a2)) * r2;
        var x1 = p[0] + (RX * cos(a) + UX * sin(a)) * r, y1 = p[1] + (RY * cos(a) + UY * sin(a)) * r, z1 = p[2] + (RZ * cos(a) + UZ * sin(a)) * r;
        pincel(FAISCA, i % 3 ? c1 : c2, k * sin(PI * s) * rosto(x1, y1, z1), 0.2);
        fita(x0, y0, z0, x1, y1, z1, 0.05, 0.06, 1, 1);
      }
    }
    function orbe(p, tam, cE, cM, cC, alfa) {
      var m = alfa * rosto(p[0], p[1], p[2]), t = 1 + 0.07 * sin(tempo * 34);
      pincel(BRILHO, cE, 0.9 * m, 0); bill(p[0], p[1], p[2], tam * 1.9 * t, tam * 1.9 * t, 0);
      pincel(BRILHO, cM, m, 0.15); bill(p[0], p[1], p[2], tam * 1.15 * t, tam * 1.15 * t, 0);
      pincel(BRILHO, cC, m, 0.2); bill(p[0], p[1], p[2], tam * 0.5, tam * 0.5, 0);
    }
    // feixe em 4 camadas; as largas ficam atrás dos corpos
    function feixe(x, y, z, dx, dy, dz, L, W, cs, recuo) {
      if (L < 0.1 || W < 0.02) return;
      var n = baixa ? 6 : 9, LW = [1, 0.74, 0.46, 0.2], i, c;
      for (c = 0; c < 4; c++) {
        var b = recuo * (c < 3 ? 1 - c * 0.2 : 0);
        pincel(c === 2 ? SUAVE : FITA, cs[c], (c === 0 ? 0.82 : 0.95) * min(1, I.raio), c === 2 ? 0.25 : 0);
        for (i = 0; i < n; i++) {
          var s0 = i / n, s1 = (i + 1) / n;
          var w0 = larguraFeixe(s0, L, c) * W * LW[c], w1b = larguraFeixe(s1, L, c) * W * LW[c];
          fita(x + dx * L * s0 - VX * b, y + dy * L * s0 - VY * b, z + dz * L * s0 - VZ * b,
            x + dx * L * s1 - VX * b, y + dy * L * s1 - VY * b, z + dz * L * s1 - VZ * b, w0, w1b, 1, 1);
        }
      }
      n = baixa ? 4 : 8;
      for (i = 0; i < n; i++) {
        var s = frac(acaso(i) + tempo * 3.4) * L, h = (acaso(i + 9) - 0.5) * W * 0.8, l2 = min(L, s + 0.5);
        pincel(FAISCA, cs[3], 0.8, 0.2);
        fita(x + dx * s + UX * h, y + dy * s + UY * h, z + dz * s + UZ * h,
          x + dx * l2 + UX * h, y + dy * l2 + UY * h, z + dz * l2 + UZ * h, 0.05, 0.05, 1, 1);
      }
    }
    function larguraFeixe(s, L, c) {
      var d = s * L;
      return min(1, 0.28 + d * 1.2) * (1 - 0.45 * fx(s, 0.86, 1)) *
        (1 + 0.09 * sin(d * 5.2 - tempo * 38 + c * 2) + 0.05 * sin(d * 11 - tempo * 57));
    }
    function noFilete(a, b, s, k, d) {
      var arco = sin(PI * s) * (0.16 + 0.12 * k);
      d[0] = a[0] + (b[0] - a[0]) * s;
      d[1] = a[1] + (b[1] - a[1]) * s + arco * (k % 2 ? 1 : -0.6);
      d[2] = a[2] + (b[2] - a[2]) * s + sin(s * 7 + k) * 0.06;
    }
    // energia escorrendo de um corpo para o outro
    function filetes(a, b, pal, alfa) {
      var n = baixa ? 3 : 4;
      for (var k = 0; k < n; k++) {
        var f = frac(tempo * 1.5 + k / n);
        for (var j = 0; j < 4; j++) {
          var s1 = f - j * 0.05, s0 = s1 - 0.055;
          if (s0 < 0) break;
          noFilete(a, b, s0, k, q1); noFilete(a, b, s1, k, q2);
          pincel(FITA, j ? pal[0] : pal[1], alfa * (1 - j * 0.22) * rosto(q2[0], q2[1], q2[2]), 0);
          fita(q1[0], q1[1], q1[2], q2[0], q2[1], q2[2], 0.075 - j * 0.014, 0.09 - j * 0.014, 1, 1);
        }
      }
    }

    // ---------- básicos ----------
    function basico(nome, u) {
      var b = ODIN.basicos[nome], es = V.escalaArma[arma] || V.escalaArma.axe;
      var chute = nome === 'chute', pal = chute ? PAL.ouro : (PAL[arma] || PAL.axe);
      var alc = b.reach * (chute ? 1 : es.reach), w = (!chute && es.trailW) || b.trailW;
      var ativo = u > b.a0 - 0.08 && u < b.a1 + 0.05;
      var p = chute ? O.foot : O.blade;
      if (ativo) {
        var larg = w * (nome === 'medio' || nome === 'aereo' ? 4.4 : 3.4);
        tVida = nome === 'leve' ? 0.11 : 0.16;
        rastro(p, chute ? O.chest : O.hand, larg, pal);
        if (quantos(0, 34)) faiscas(1, p[0], p[1], p[2], 1.8, pal[0], pal[1], DX * 0.4, DZ * 0.4);
        if (!chute && quantos(1, 9)) runas(1, p[0], p[1], p[2], 0.06, pal[0], false);
      }
      if (nome === 'pesado') pesado(b, u, alc, pal);
      if (nome === 'baixo' && ativo) {
        var k = sai(fx(u, b.a0 - 0.08, b.a1)), f = 0.25 + (alc - 0.25) * k, y = chaoY + 0.09;
        pincel(FITA, pal[0], 0.85 * (1 - fx(u, b.a1 - 0.04, b.a1 + 0.05)), 0);
        fita(O.x + DX * 0.25, y, O.z + DZ * 0.25, O.x + DX * f, y, O.z + DZ * f, 0.05, 0.2, 0.15, 1);
        if (quantos(2, 26)) poeira(1, O.x + DX * f, O.z + DZ * f, 0.7);
      }
    }
    function pesado(b, u, alc, pal) {
      var a0 = b.a0 - 0.06, a1 = b.a1 + 0.1;
      if (u < a0 || u > a1) return;
      var s = sai(fx(u, a0, b.a0 + 0.1)) * (1 - suave(fx(u, b.a1 - 0.04, a1)));
      var al = janela(u, a0, a1, 0.05), y = O.y + O.alt * 0.64;
      var x = O.x + DX * alc * s, z = O.z + DZ * alc * s;
      if (arma === 'halberd') {
        pincel(MEIALUA, pal[0], al * I.rastro, 0);
        bill(O.x + DX * alc * 0.72, y, O.z + DZ * alc * 0.72, 1.35 * SG, 1.9 * (0.6 + 0.4 * s), (0.5 - fx(u, a0, a1)) * 1.3 * SG);
        if (uma(1, u >= b.a0 + 0.1)) {
          anelChao(O.x + DX * alc * 0.85, O.z + DZ * alc * 0.85, 1.3, pal, 0.35);
          poeira(5, O.x + DX * alc * 0.85, O.z + DZ * alc * 0.85, 1.3);
        }
        pincel(FENDA, pal[2], al * 0.9, 0);
        noChao(O.x + DX * alc * 0.85, O.z + DZ * alc * 0.85, 1.1, 0.8, 0.4, 0);
      } else if (arma === 'sword') {
        pincel(FITA, C.brancoE, 0.55 * al, 0);
        fita(O.hand[0], O.hand[1], O.hand[2], x, y, z, 0.05, 0.26, 0.2, 1);
        pincel(FITA, C.branco, al, 0);
        fita(O.hand[0], O.hand[1], O.hand[2], x, y, z, 0.03, 0.14, 0.3, 1);
        pincel(ESTRELA, C.branco, al, 0.1);
        bill(x + VX * 0.1, y, z + VZ * 0.1, 0.55 * (0.6 + 0.4 * s), 0.55 * (0.6 + 0.4 * s), tempo * 5);
      } else {
        corrente(O.hand[0], O.hand[1], O.hand[2], x, y, z, 0.05 + 0.2 * (1 - s), al);
        cabecaMachado(x, y, z, 0.46, -tempo * 9 * SG, al);
        if (quantos(3, 40)) faiscas(1, x, y, z, 2.2, C.amarelo, C.amareloC, 0, 0);
      }
    }

    // ---------- especiais do machado ----------
    function chainThrow(u) {
      api.machado.ativo = false;
      if (u < 0.40) { if (u > 0.12) converge(O.blade, 0.6, 8, C.amarelo, C.amareloC, fx(u, 0.12, 0.36), 2); return; }
      if (u > 0.98) return;
      if (u < 0.62) {
        var dx = A.chest[0] - O.hand[0], dy = A.chest[1] - O.hand[1], dz = A.chest[2] - O.hand[2];
        var l = raiz(dx, dy, dz) || 1, k = min(1, ODIN.especiais.chainThrow.reach / l);
        alvo[0] = O.hand[0] + dx * k; alvo[1] = O.hand[1] + dy * k; alvo[2] = O.hand[2] + dz * k;
      }
      var s = u < 0.62 ? sai(fx(u, 0.40, 0.62)) : 1 - suave(fx(u, 0.62, 0.97));
      var x = O.hand[0] + (alvo[0] - O.hand[0]) * s, y = O.hand[1] + (alvo[1] - O.hand[1]) * s, z = O.hand[2] + (alvo[2] - O.hand[2]) * s;
      var pj = est.projetil, rot = -tempo * 24 * SG;
      if (pj) { x = pj.x; y = pj.y; z = pj.z; }
      var m = api.machado; m.ativo = true; m.x = x; m.y = y; m.z = z; m.rot = rot;
      corrente(O.hand[0], O.hand[1], O.hand[2], x, y, z, u < 0.62 ? 0.04 : 0.16 * s, 1);
      if (!pj) cabecaMachado(x, y, z, 0.62, rot, 1);
      if (quantos(3, 60)) faiscas(2, x, y, z, 2.4, C.amarelo, C.amareloC, -DX * 0.4, -DZ * 0.4);
      if (uma(2, u >= 0.95)) {
        estouro(O.hand[0], O.hand[1], O.hand[2], 0.45, PAL.axe, 0.2);
        faiscas(6, O.hand[0], O.hand[1], O.hand[2], 2, C.amarelo, C.amareloC, 0, 0);
      }
    }
    function chainSpin(u) {
      if (u < 0.36 || u > 0.92) { if (u < 0.36) converge(O.hand, 0.7, 8, C.amarelo, C.amareloC, fx(u, 0.08, 0.34), 3); return; }
      var R = 1.85 * sai(fx(u, 0.36, 0.50)), al = 1 - fx(u, 0.83, 0.92), ang = u * PI2 * 3.4, n = baixa ? 22 : 34, i;
      var y0 = O.y + O.alt * 0.50;
      pincel(ANEL, C.amarelo, 0.5 * al, 0); noChao(O.x, O.z, R * 2.45, R * 2.45, 0, 0);
      for (i = 0; i < n; i += 2) {
        var g0 = ang - i / n * PI2, g1 = g0 - 2 / n * PI2;
        pincel(SUAVE, C.amarelo, 0.5 * al * (1 - i / n * 0.7), 0.35);
        fita(O.x + cos(g0) * R, y0 + sin(g0 * 2) * 0.09, O.z + sin(g0) * R, O.x + cos(g1) * R, y0 + sin(g1 * 2) * 0.09, O.z + sin(g1) * R, 0.42, 0.42, 1, 1);
      }
      for (i = 0; i < n; i++) {
        var a0 = ang - (i - 0.2) / n * PI2, a1 = ang - (i + 1.2) / n * PI2;
        pincel(i % 2 ? ELO_L : ELO_F, i % 7 === 0 ? C.amareloC : C.amarelo, al * I.corrente, 0);
        fita(O.x + cos(a0) * R, y0 + sin(a0 * 2) * 0.09, O.z + sin(a0) * R, O.x + cos(a1) * R, y0 + sin(a1 * 2) * 0.09, O.z + sin(a1) * R, 0.2, 0.2, 1, 1);
      }
      var tx = O.x + cos(ang) * R, tz = O.z + sin(ang) * R;
      pincel(ESTRELA, C.amareloC, al, 0.15); bill(tx, y0, tz, 0.5, 0.5, tempo * 8);
      if (quantos(4, 60)) faiscas(2, tx, y0, tz, 2.6, C.amarelo, C.amareloC, -sin(ang) * 0.7, cos(ang) * 0.7);
      if (quantos(5, 12)) poeira(1, tx, tz, 0.5);
    }
    function goldenWave(u) {
      var d = ODIN.especiais.goldenWave;
      if (u < d.spawnU) { converge(O.blade, 0.7, 9, C.amarelo, C.amareloC, fx(u, 0.1, 0.44), 2); return; }
      if (uma(3, true)) { anelChao(O.x + DX * 0.6, O.z + DZ * 0.6, 1.5, PAL.axe, 0.35); poeira(4, O.x + DX * 0.6, O.z + DZ * 0.6, 1); }
      var al = 1 - fx(u, 0.86, 0.98), f = 0.6 + (d.reach - 0.6) * fx(u, d.spawnU, 0.88);
      var x = O.x + DX * f, z = O.z + DZ * f, pj = est.projetil;
      if (pj) { x = pj.x; z = pj.z; }
      if (al <= 0) return;
      pincel(FENDA, C.amareloE, 0.8 * al, 0); noChao(x - DX * 0.5, z - DZ * 0.5, 1.5, 0.8, tempo, 0);
      pincel(FITA, C.amarelo, 0.9 * al, 0);
      fita(x - DX * 1.7, chaoY + 0.07, z - DZ * 1.7, x, chaoY + 0.1, z, 0.03, 0.2, 0, 1);
      var n = baixa ? 5 : 8;
      for (var i = n - 1; i >= 0; i--) {
        var h = (0.5 - i * 0.045) * (0.9 + 0.18 * sin(tempo * 21 + i * 1.7));
        pincel(CHAMA + ((i + piso(tempo * 12)) & 1), i % 2 ? C.amarelo : C.ouro, al * (1 - i / n * 0.6), 0);
        bill(x - DX * i * 0.17, chaoY + h * 0.44, z - DZ * i * 0.17, 0.36, h, -0.5 * SG);
      }
      if (quantos(4, 50)) faiscas(1, x, chaoY + 0.2, z, 2.2, C.ouro, C.amareloC, -DX * 0.3, -DZ * 0.3);
      if (quantos(5, 14)) poeira(1, x - DX * 0.3, z - DZ * 0.3, 0.6);
    }

    // ---------- especiais da espada ----------
    function ravenSword(u) {
      var d = ODIN.especiais.ravenSword;
      if (u > d.a0 - 0.08 && u < d.a1 + 0.04) { tVida = 0.17; rastro(O.blade, O.hand, d.trailW * 4.4, PAL.sword); }
      if (u < d.spawnU || u > 0.86) return;
      var k = fx(u, d.spawnU, 0.86), f = min(d.reach, max(0.9, dist)) * 0.8;
      pincel(MEIALUA, C.branco, (1 - k) * I.rastro, 0);
      bill(O.x + DX * f, O.y + O.alt * 0.62, O.z + DZ * f, 1.1 * SG, 1.75, (0.7 - 1.4 * sai(k)) * SG);
      if (uma(3, true)) faiscas(8, O.blade[0], O.blade[1], O.blade[2], 3, C.branco, C.brancoC, DX, DZ);
    }
    function thoughtSync(u) {
      var d = ODIN.especiais.thoughtSync;
      if (u < d.spawnU) { converge(O.handL, 0.6, 9, C.branco, C.brancoC, fx(u, 0.08, 0.44), 4); return; }
      if (uma(3, true)) ligarEfeito('thoughtSync');
    }
    function huginSlash(u) {
      var d = ODIN.especiais.huginSlash;
      if (u > d.a0 - 0.08 && u < d.a1) { tVida = 0.16; rastro(O.blade, O.hand, d.trailW * 4, PAL.sword); }
      if (u < d.spawnU) { converge(O.blade, 0.6, 8, C.branco, C.brancoC, fx(u, 0.1, 0.44), 2); return; }
      var k = fx(u, d.spawnU, 0.97), f = 0.7 + (d.reach - 0.7) * k, al = 1 - fx(u, 0.88, 0.99);
      var x = O.x + DX * f, y = O.y + O.alt * 0.60, z = O.z + DZ * f, pj = est.projetil;
      if (pj) { x = pj.x; y = pj.y; z = pj.z; }
      if (uma(3, true)) estouro(O.blade[0], O.blade[1], O.blade[2], 0.7, PAL.sword, 0.2);
      for (var i = 3; i >= 1; i--) {
        pincel(MEIALUA, i === 1 ? C.brancoC : C.brancoE, al * (0.5 - i * 0.12), 0);
        bill(x - DX * i * 0.24, y, z - DZ * i * 0.24, 1.0 * SG, 1.65 - i * 0.12, 0);
      }
      pincel(MEIALUA, C.branco, al, 0); bill(x, y, z, 1.1 * SG, 1.75, 0);
      for (i = 0; i < 3; i++) {
        var h = (i - 1) * 0.55;
        pincel(FAISCA, C.branco, 0.75 * al, 0.1);
        fita(x - DX * (1.2 + 0.3 * i), y + h, z - DZ * (1.2 + 0.3 * i), x, y + h * 0.9, z, 0.05, 0.05, 1, 1);
      }
      if (quantos(4, 45)) faiscas(1, x, y + rnd(-0.6, 0.6), z, 1.8, C.branco, C.brancoC, -DX * 0.5, -DZ * 0.5);
    }

    // ---------- especiais da alabarda ----------
    function garm(u) {
      var d = ODIN.especiais.garm;
      if (u > d.a0 - 0.08 && u < d.a1 + 0.03) { tVida = 0.18; rastro(O.blade, O.hand, d.trailW * 4, PAL.halberd); }
      var carga = fx(u, 0.12, 0.44) * (1 - fx(u, 0.8, 0.95));
      if (carga > 0) {
        for (var j = 0; j < 3; j++) {
          pincel(CHAMA + ((j + piso(tempo * 11)) & 1), C.magenta, carga * I.chamas, 0);
          bill(O.blade[0] + (j - 1) * 0.1, O.blade[1] + 0.12, O.blade[2], 0.24, 0.42 + 0.08 * sin(tempo * 19 + j), 0);
        }
      }
      if (u < d.spawnU || u > 0.86) return;
      var frente = d.reach * sai(fx(u, d.spawnU, 0.66)), al = 1 - fx(u, 0.72, 0.86), n = baixa ? 7 : 12;
      for (var i = 0; i < n; i++) {
        var s = i / (n - 1), f = 0.6 + (frente - 0.6) * s;
        if (f < 0.5) continue;
        var h = (0.45 + 0.65 * s) * (0.85 + 0.25 * sin(tempo * 17 + i * 2.1));
        var y = O.y + O.alt * (0.62 - 0.2 * s) + sin(i * 2.4) * 0.22 * s;
        pincel(CHAMA + ((i + piso(tempo * 11)) & 1), i % 3 === 0 ? C.magentaE : C.magenta, al * I.chamas, 0);
        bill(O.x + DX * f, y, O.z + DZ * f + (acaso(i) - 0.5) * 0.4, h * 0.66, h, -0.9 * SG);
      }
      if (quantos(4, 40)) faiscas(1, O.x + DX * frente, O.y + 1, O.z + DZ * frente, 2, C.magenta, C.magentaC, 0, 0);
    }
    function hrungnir(u) {
      var d = ODIN.especiais.hrungnir;
      if (u < d.spawnU) {
        var k = fx(u, 0.18, 0.48);
        converge(O.handL, 0.6, 8, C.bege, C.begeC, k, 2);
        if (dist <= d.reach) { pincel(FENDA, C.marrom, k, 0); noChao(A.x, A.z, 1.5 * k, 1.1 * k, 0.3, 0); }
        return;
      }
      if (uma(3, dist <= d.reach && tempo > cristal.ate)) brotar(0.42);
    }
    function brotar(dur) {
      if (!cristal.vivo) { cristal.ini = tempo; poeira(5, A.x, A.z, 1.1); anelChao(A.x, A.z, 1.5, PAL.bege, 0.35); }
      cristal.vivo = true; cristal.x = A.x; cristal.z = A.z; cristal.ate = tempo + dur;
    }
    function desenharCristais() {
      if (!cristal.vivo) return;
      if (tempo >= cristal.ate) {
        cristal.vivo = false;
        lascas(9, cristal.x, chaoY + 0.2, cristal.z, 2.4, C.marrom);
        faiscas(8, cristal.x, chaoY + 0.6, cristal.z, 2.4, C.bege, C.begeC, 0, 0);
        return;
      }
      var preso = tempo < fim.hrungnir;
      if (preso) { cristal.x = A.x; cristal.z = A.z; }
      pincel(FENDA, C.marrom, 0.95, 0); noChao(cristal.x, cristal.z, 1.7, 1.2, 0.3, 0);
      var n = baixa ? 5 : 7, cs = VX * SX + VZ * SZ >= 0 ? 1 : -1;
      for (var i = 0; i < n; i++) {
        var g = sai(fx(tempo - cristal.ini, i * 0.018, 0.16 + i * 0.018));
        var f = (i / (n - 1) - 0.5) * 1.05, lado = i % 2 ? -0.34 : 0.3;      // ímpares atrás, pares na frente
        var h = (i % 2 ? 1.25 + 0.25 * acaso(i) : 0.42 + 0.16 * acaso(i)) * g;
        var ax = DX * f * 0.55, az = DZ * f * 0.55, l = raiz(ax, 1, az);
        prisma(cristal.x + DX * f + SX * lado * cs, chaoY - 0.05, cristal.z + DZ * f + SZ * lado * cs,
          ax / l, 1 / l, az / l, h, 0.11, 0.15, 5, i * 1.3, C.marrom, 1);
        pincel(FAISCA, C.bege, 0.55 + 0.3 * sin(tempo * 7 + i), 0.1);
        bill(cristal.x + DX * f * 1.3 + SX * lado * cs + VX * 0.17, chaoY + h * 0.6, cristal.z + DZ * f * 1.3 + SZ * lado * cs + VZ * 0.17, h * 0.55, 0.05, PI / 2);
      }
      if (quantos(6, 16)) faiscas(1, cristal.x + rnd(-0.4, 0.4), chaoY + rnd(0.3, 1.1), cristal.z, 1, C.bege, C.begeC, 0, 0);
      if (preso) filetes(A.chest, O.chest, PAL.bege, 0.95 * I.aura);
    }
    var CR = [C.v0, C.v1, C.v2, C.v3];
    function ragnarok(u) {
      var d = ODIN.especiais.ragnarok, c = fx(u, 0.04, 0.44);
      if (u < d.spawnU) {
        converge(O.blade, 1.25, 16, C.v1, C.v3, c, 2.4);
        orbe(O.blade, 0.15 + 0.6 * c, C.v0, C.v1, C.v3, c);
        pincel(ANEL, C.v1, 0.7 * c, 0); noChao(O.x, O.z, 2.6 - 1.2 * c, 2.6 - 1.2 * c, 0, 0);
        return;
      }
      if (u > 0.90) return;
      if (uma(3, true)) {
        estouro(O.blade[0], O.blade[1], O.blade[2], 1.3, PAL.ragnarok, 0.26);
        anelChao(O.x, O.z, 2.8, PAL.ragnarok, 0.45); poeira(7, O.x, O.z, 1.8);
      }
      var L = (est.odin.beamLen || V.raioNaTela) * sai(fx(u, d.spawnU, 0.56));
      var W = d.beamR * 2 * (1 - suave(fx(u, 0.80, 0.90)));
      feixe(O.blade[0], O.blade[1], O.blade[2], DX, 0, DZ, L, W, CR, 0.55);
      orbe(O.blade, 0.7 * W / 2.3, C.v0, C.v1, C.v3, 1);
      pincel(BRILHO, C.v1, 0.5, 0.2); noChao(O.blade[0] + DX * L * 0.5, O.blade[2] + DZ * L * 0.5, L, 1.6, Math.atan2(DZ, DX), 0);
      if (quantos(4, 70)) {
        var s = rnd(0.2, 1) * L;
        faiscas(2, O.blade[0] + DX * s, O.blade[1] + rnd(-0.8, 0.8), O.blade[2] + DZ * s, 3, C.v1, C.v2, DX, DZ);
      }
    }

    // ---------- ultimates (relógio em segundos) ----------
    var CB = [C.gE, C.g0, C.g1, C.g2];
    function errou() { return est.odin.acertou === false; }
    function baugiShot(t) {
      var c = fx(t, 0.05, 1.1);
      if (t < 1.15) {
        converge(O.hand, 0.95, 16, C.g0, C.g2, min(1, c * 1.6), 6);
        orbe(O.hand, 0.12 + 0.42 * c, C.gE, C.g1, C.g2, 1);
        if (uma(1, t >= 0.55)) { estouro(O.hand[0], O.hand[1], O.hand[2], 0.9, PAL.baugi, 0.25); anelChao(O.x, O.z, 1.8, PAL.baugi, 0.4); }
        return;
      }
      var dx = A.chest[0] - O.hand[0], dy = A.chest[1] - O.hand[1], dz = A.chest[2] - O.hand[2], l = raiz(dx, dy, dz) || 1;
      dx /= l; dy /= l; dz /= l;
      if (t < 1.62) {
        if (uma(2, true)) { estouro(O.hand[0], O.hand[1], O.hand[2], 1.1, PAL.baugi, 0.22); poeira(5, O.x, O.z, 1.4); }
        // passa 0,9 m além do oponente: leitura de que atravessa a defesa
        var L = min(ODIN.ultimates.baugiShot.reach + 0.9, l + 0.9) * sai(fx(t, 1.15, 1.27));
        var W = 0.95 * (1 - suave(fx(t, 1.52, 1.62)));
        feixe(O.hand[0], O.hand[1], O.hand[2], dx, dy, dz, L, W, CB, 0.35);
        orbe(O.hand, 0.42, C.gE, C.g1, C.g2, W);
        if (!errou() && L > l) {
          pincel(ANEL, C.g2, 0.9, 0);
          var r = 0.8 + 0.5 * frac(t * 7);
          bill(A.chest[0] - dx * 0.3 + VX * 0.2, A.chest[1], A.chest[2] - dz * 0.3 + VZ * 0.2, r * 0.45, r, 0);
          if (quantos(4, 60)) lascas(1, A.chest[0], A.chest[1] - 0.3, A.chest[2], 2.6, C.g0);
        }
      }
      if (uma(4, t >= 1.62 && !errou())) {
        estouro(A.chest[0], A.chest[1], A.chest[2], 2.3, PAL.baugi, 0.42);
        anelChao(A.x, A.z, 3, PAL.baugi, 0.5);
        faiscas(22, A.chest[0], A.chest[1], A.chest[2], 6, C.g0, C.g2, DX * 0.6, DZ * 0.6);
        lascas(8, A.x, A.y + 0.6, A.z, 3.4, C.g0); poeira(6, A.x, A.z, 2);
      }
    }
    function hrym(t) {
      var i, a, k;
      if (t < 1.3) {
        k = janela(t, 0, 1.3, 0.25);
        for (i = 0; i < 10; i++) {
          a = i / 10 * PI2 + t * 1.6; var r = 1.35 - 0.6 * fx(t, 0, 0.9), y = O.y + 0.25 + 0.9 * frac(i * 0.37 + t * 0.5);
          var x = O.x + cos(a) * r, z = O.z + sin(a) * r;
          pincel(RUNA + i % 8, i % 3 ? C.magenta : C.v1, k * I.runas * rosto(x, y, z), 0); bill(x, y, z, 0.24, 0.24, 0);
        }
        pincel(ANEL, C.magenta, 0.75 * k, 0); noChao(O.x, O.z, 2.6, 2.6, t, 0);
        if (quantos(5, 16)) { a = rnd(0, PI2); part(O.x + cos(a) * 1.3, chaoY + 0.15, O.z + sin(a) * 1.3, -cos(a) * 1.4, 0.15, -sin(a) * 1.4, 0.6, 0.4, C.magentaC, FUMACA, 0, 2); }
        converge(O.hand, 0.8, 9, C.magenta, C.magentaC, k, 3);
        if (uma(1, t >= 0.45)) { estouro(O.chest[0], O.chest[1], O.chest[2], 1.1, PAL.halberd, 0.28); anelChao(O.x, O.z, 2.6, PAL.halberd, 0.4); }
      }
      if (t < 2.0) { alvo[0] = A.x; alvo[2] = A.z; }
      if (t > 0.45 && t < 2.05) {
        k = fx(t, 0.45, 2.0);
        pincel(SOMBRA, C.preto, 0.6 * k, 0); noChao(alvo[0], alvo[2], 0.8 + 2.2 * k, 0.6 + 1.6 * k, 0, 0);
        pincel(ANEL, C.magenta, 0.8 * k, 0); noChao(alvo[0], alvo[2], 3.4 - 0.8 * k, 3.4 - 0.8 * k, -t, 0.01);
      }
      if (t >= 1.15 && t < 2.14) {
        // o bloco cai logo atrás do oponente na profundidade: não esconde os corpos
        k = fx(t, 1.15, 2.0); var ponta = chaoY - 0.25 + 6.2 * (1 - k * k), H = 3.1;
        var bx = alvo[0] - VX * 1.05, bz = alvo[2] - VZ * 1.05, al = 1 - fx(t, 2.06, 2.14);
        for (i = 0; i < 4; i++) {
          var f = (i - 1.5) * 0.55;
          pincel(FAISCA, C.magenta, 0.75 * al * (1 - fx(t, 1.95, 2.03)), 0.1);
          fita(bx + RX * f, ponta + H + 1.6, bz + RZ * f, bx + RX * f, ponta + H * 0.7, bz + RZ * f, 0.12, 0.18, 1, 1);
        }
        prisma(bx, ponta + H, bz, 0, -1, 0, H, 0.95, 1.25, 7, 0.4, C.rocha, al);
        for (i = 0; i < 3; i++) {
          pincel(RUNA + [0, 3, 7][i], i === 1 ? C.v1 : C.magentaC, al * (0.75 + 0.25 * sin(tempo * 12 + i)), 0.1);
          bill(bx + RX * (i - 1) * 0.5 + VX * 1.3, ponta + H * (0.62 + 0.12 * (i % 2)), bz + RZ * (i - 1) * 0.5 + VZ * 1.3, 0.42, 0.42, 0);
        }
        if (quantos(4, 60)) faiscas(2, bx + rnd(-0.8, 0.8), ponta + rnd(0.3, 2), bz + VZ, 2.6, C.magenta, C.v1, 0, 0);
      }
      if (uma(4, t >= 2.05)) {
        estouro(alvo[0], chaoY + 0.7, alvo[2], 2.8, PAL.halberd, 0.42);
        anelChao(alvo[0], alvo[2], 4.2, PAL.halberd, 0.55); anelChao(alvo[0], alvo[2], 2.4, PAL.ragnarok, 0.4);
        faiscas(24, alvo[0], chaoY + 0.5, alvo[2], 6.5, C.magenta, C.v1, 0, 0);
        lascas(8, alvo[0], chaoY + 0.1, alvo[2], 4, C.rocha); poeira(9, alvo[0], alvo[2], 2.6);
      }
      if (t >= 2.05 && t < 3.0) {
        var te = t - 2.05, n = baixa ? 6 : 10, some = 1 - fx(te, 0.6, 0.95);
        pincel(FENDA, C.magentaE, some, 0); noChao(alvo[0], alvo[2], 3, 2.1, 0.7, 0);
        for (i = 0; i < n; i++) {
          a = i / n * PI2 + acaso(i); var v = 1.6 + 2.2 * acaso(i + 5), vy = 3.4 + 2.6 * acaso(i + 11);
          var yy = max(chaoY + 0.05, chaoY + 0.1 + vy * te - 5.6 * te * te), g = a + te * (4 + 3 * acaso(i));
          var ax = sin(g), ay = cos(g);
          prisma(alvo[0] + cos(a) * v * te, yy, alvo[2] + sin(a) * v * te * 0.6 - VZ * 0.2, ax, ay, 0,
            (0.35 + 0.35 * acaso(i + 2)) * some, 0.09 * some, 0.14 * some, 5, a, i % 3 ? C.rocha : C.magenta, 1);
        }
      }
    }

    // ---------- agarrão ----------
    function agarrao(t) {
      if (errou()) return;
      if (t < 1.65) {
        var k = sai(fx(t, 0.02, 0.32)), p = O.handL, q = A.chest;
        corrente(p[0], p[1], p[2], p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k,
          t < 0.35 ? 0.05 : 0.05 + 0.05 * sin(t * 17), 1);
        if (uma(1, t >= 0.33)) { estouro(q[0], q[1], q[2], 0.7, PAL.axe, 0.2); faiscas(8, q[0], q[1], q[2], 2.6, C.amarelo, C.amareloC, 0, 0); }
        if (t > 0.30) enlace(A, fx(t, 0.30, 0.42));
        if (t > 0.35 && quantos(4, 26)) faiscas(1, q[0] + rnd(-0.25, 0.25), q[1] + rnd(-0.5, 0.2), q[2], 1.8, C.amarelo, C.amareloC, 0, 0);
        if (t > 0.35 && t < 1.5 && quantos(5, 9)) poeira(1, A.x, A.z, 0.5);
      }
      if (t > 1.45 && t < 1.8) { tVida = 0.18; rastro(O.blade, O.hand, 0.55, PAL.axe); }
      if (uma(4, t >= 1.65)) {
        estouro(A.chest[0], A.chest[1], A.chest[2], 1.7, PAL.axe, 0.34);
        anelChao(A.x, A.z, 2.2, PAL.axe, 0.42);
        faiscas(20, A.chest[0], A.chest[1], A.chest[2], 5.5, C.amarelo, C.amareloC, DX * 0.8, DZ * 0.8);
        runas(4, A.chest[0], A.chest[1], A.chest[2], 0.25, C.amarelo, false); poeira(5, A.x, A.z, 1.6);
      }
    }

    // ---------- entrada ----------
    // perfil do trono em metros: [frente, altura, vale nos dois lados?]
    var TRONO = [
      [-0.42, 0.20, 0], [-0.44, 0.52, 0], [-0.46, 0.82, 0], [-0.48, 1.10, 0], [-0.51, 1.38, 0], [-0.54, 1.66, 0], [-0.57, 1.92, 0],
      [-0.62, 2.18, 0], [-0.47, 2.24, 0], [-0.55, 2.42, 0],
      [-0.24, 0.42, 1], [-0.06, 0.42, 1], [0.12, 0.42, 1], [0.30, 0.42, 1],
      [0.36, 0.24, 1], [-0.24, 0.84, 0], [-0.04, 0.85, 0], [0.16, 0.85, 0], [0.36, 0.84, 0], [0.38, 0.62, 0],
      [-0.66, 0.06, 1], [-0.36, 0.06, 1], [-0.06, 0.06, 1], [0.24, 0.06, 1], [0.54, 0.06, 1]
    ];
    var VIGAS = [[-0.42, 0.06, -0.58, 2.14], [-0.44, 0.42, 0.38, 0.42], [-0.46, 0.84, 0.40, 0.84], [0.38, 0.06, 0.38, 0.84], [-0.7, 0.05, 0.6, 0.05]];
    function entrada(t) {
      var E = ODIN.entrada, X = base0[0], Z = base0[2], cs = VX * SX + VZ * SZ >= 0 ? 1 : -1, i, l, f, al;
      if (uma(1, true)) {
        estouro(X, chaoY + 0.9, Z, 1.7, PAL.axe, 0.38); anelChao(X, Z, 2.6, PAL.axe, 0.6);
        faiscas(16, X, chaoY + 0.7, Z, 3.2, C.ouro, C.amareloC, 0, 0);
      }
      // vigas de energia e encosto
      al = sai(fx(t, 0.12, 0.6)) * (1 - fx(t, 3.1, 3.55)) * I.entrada;
      if (al > 0) {
        for (l = -1; l <= 1; l += 2) {
          for (i = 0; i < VIGAS.length; i++) {
            var v = VIGAS[i];
            pincel(FITA, l > 0 ? C.amarelo : C.amareloE, al * (l > 0 ? 0.62 : 0.85), 0);
            fita(X + DX * v[0] + SX * 0.42 * l * cs, chaoY + v[1], Z + DZ * v[0] + SZ * 0.42 * l * cs,
              X + DX * v[2] + SX * 0.42 * l * cs, chaoY + v[3], Z + DZ * v[2] + SZ * 0.42 * l * cs, 0.075, 0.075, 1, 1);
          }
        }
        pincel(FACETA, C.amareloE, 0.7 * al, 0);
        var ex = SX * 0.42, ez = SZ * 0.42;
        quad(X - DX * 0.44 - ex, chaoY + 0.42, Z - DZ * 0.44 - ez, X - DX * 0.44 + ex, chaoY + 0.42, Z - DZ * 0.44 + ez,
          X - DX * 0.57 + ex, chaoY + 2.0, Z - DZ * 0.57 + ez, X - DX * 0.57 - ex, chaoY + 2.0, Z - DZ * 0.57 - ez, 1, 1);
        quad(X - DX * 0.42 - ex, chaoY + 0.42, Z - DZ * 0.42 - ez, X - DX * 0.42 + ex, chaoY + 0.42, Z - DZ * 0.42 + ez,
          X + DX * 0.36 + ex, chaoY + 0.42, Z + DZ * 0.36 + ez, X + DX * 0.36 - ex, chaoY + 0.42, Z + DZ * 0.36 - ez, 1, 1);
      }
      // runas do trono: juntam, brilham, caem e somem até 4,3s
      if (t < E.tronoSomeAte) {
        for (l = 0; l < 2; l++) {
          for (i = 0; i < TRONO.length; i++) {
            var p = TRONO[i];
            if (l && !p[2]) continue;                         // na frente dele só base e assento
            var n = i + l * 31, a = acaso(n), chega = sai(fx(t, a * 0.25, 0.35 + a * 0.25));
            var cai = max(0, t - 3.1 - a * 0.5), y = chaoY + p[1] + (1 - chega) * (0.8 + a) - 3.2 * cai * cai;
            y = max(chaoY + 0.05, y);
            f = p[0] * (1 + (1 - chega) * 1.8);
            var lado = (l ? 0.44 : -0.44) * cs * (1 + (1 - chega) * 2);
            var x = X + DX * f + SX * lado, z = Z + DZ * f + SZ * lado;
            pincel(RUNA + n % 8, (n + piso(t * 3)) % 5 ? C.amarelo : C.amareloC,
              chega * (1 - fx(cai, 0.35, 0.7)) * I.entrada * rosto(x, y, z), 0);
            bill(x, y, z, 0.19, 0.19, cai * (a - 0.5) * 6);
          }
        }
      }
      // espiral subindo ao redor do corpo até 4,6s
      al = janela(t, 0.15, 4.6, 0.35) * I.entrada * I.runas;
      if (al > 0) {
        var ne = baixa ? 10 : 16;
        for (i = 0; i < ne; i++) {
          var s = frac(i / ne + t * 0.16), g = i * 2.4 + t * 1.5, r = 0.82 - 0.18 * s;
          var xx = O.x + cos(g) * r, yy = chaoY + 0.05 + s * 2.05, zz = O.z + sin(g) * r;
          pincel(RUNA + i % 8, i % 4 ? C.ouro : C.amareloC, al * sin(PI * s) * rosto(xx, yy, zz), 0);
          bill(xx, yy, zz, 0.15, 0.15, 0);
        }
        pincel(ANEL, C.amarelo, 0.55 * al, 0); noChao(X, Z, 2.1, 2.1, t * 0.5, 0);
      }
      if (t < 4.5 && quantos(4, 12)) faiscas(1, X + rnd(-0.8, 0.8), chaoY + rnd(0.1, 1), Z + rnd(-0.4, 0.4), 0.9, C.ouro, C.amareloC, 0, 0);
      if (uma(2, t >= E.sentadoAte)) { anelChao(X, Z, 2.2, PAL.axe, 0.7); poeira(4, X, Z, 0.7); }
      if (uma(3, t >= E.levantaAte)) { anelChao(O.x, O.z, 1.8, PAL.axe, 0.5); poeira(5, O.x, O.z, 0.9); }
      if (uma(4, t >= E.guardaEm)) estouro(O.blade[0], O.blade[1], O.blade[2], 0.5, PAL[arma] || PAL.axe, 0.2);
    }

    // ---------- efeitos que ficam no corpo ----------
    function ligarEfeito(nome) {
      if (tempo < fim[nome] && tempo - ini[nome] < 0.4) return;
      ini[nome] = tempo; fim[nome] = tempo + V.duracoes[nome];
      if (nome === 'thoughtSync') {
        estouro(O.chest[0], O.chest[1], O.chest[2], 1, PAL.sword, 0.28); estouro(A.chest[0], A.chest[1], A.chest[2], 1, PAL.sword, 0.28);
        faiscas(8, O.chest[0], O.chest[1], O.chest[2], 2.6, C.branco, C.brancoC, 0, 0);
        faiscas(6, A.chest[0], A.chest[1], A.chest[2], 1.4, C.branco, C.brancoC, 0, 0);
      }
      if (nome === 'hrungnir') brotar(V.duracoes.hrungnir);
    }
    function duradouros() {
      var i, a, k;
      if (tempo < fim.ravenSword) {
        k = tempo - ini.ravenSword;
        if (k < 1.1) filetes(A.chest, O.chest, PAL.sword, (1 - fx(k, 0.8, 1.1)) * I.aura);
        if (quantos(7, 6)) faiscas(1, O.x + rnd(-0.3, 0.3), O.y + rnd(0.3, 1.2), O.z + rnd(-0.2, 0.2), 0.8, C.branco, C.brancoC, 0, 0);
      }
      if (tempo < fim.thoughtSync) {
        k = min(fx(tempo - ini.thoughtSync, 0, 0.25), fx(fim.thoughtSync - tempo, 0, 0.5)) * I.aura;
        for (i = 0; i < 6; i++) {                              // coroa acima do rosto
          a = i / 6 * PI2 + tempo * 3.2;
          pincel(RUNA + i, C.branco, 0.85 * k, 0);
          bill(O.head[0] + cos(a) * 0.34, O.head[1] + 0.30 + sin(a) * 0.04, O.head[2] + sin(a) * 0.34, 0.12, 0.12, 0);
        }
        for (i = 0; i < 2; i++) {                              // anéis lentos no oponente
          a = frac(tempo * 0.35 + i * 0.5);
          pincel(ANEL, C.brancoE, 0.75 * sin(PI * a) * k, 0); noChao(A.x, A.z, 1.7 - a, 1.7 - a, 0, 0.02 + a * 0.5);
        }
        if (quantos(8, 7)) faiscas(1, O.x + rnd(-0.3, 0.3), O.y + rnd(0.2, 1.2), O.z, 1.2, C.branco, C.brancoC, -DX * 0.5, -DZ * 0.5);
      }
      if (tempo < fim.garm) {
        k = tempo - ini.garm; a = k % 0.5;
        var pulso = 1 + 0.45 * max(0, 1 - a / 0.16), al = min(fx(k, 0, 0.15), fx(fim.garm - tempo, 0, 0.35)) * I.chamas;
        var n = baixa ? 6 : 9;
        for (i = 0; i < n; i++) {
          var g = i * 2.4, h = A.alt * A.esc * (0.1 + 0.72 * i / (n - 1));
          var tam = (0.36 + 0.12 * acaso(i)) * (0.8 + 0.28 * sin(tempo * (9 + i % 3 * 2) + i * 1.9)) * pulso;
          pincel(CHAMA + ((i + piso(tempo * 10)) & 1), i % 3 === 2 ? C.magentaE : C.magenta, al, 0);
          bill(A.x + cos(g) * 0.27, A.y + h + tam * 0.3, A.z + sin(g) * 0.27, tam * 0.7, tam * 1.35, sin(tempo * 6 + i) * 0.15);
        }
        pincel(BRILHO, C.magentaE, 0.6 * al, 0); noChao(A.x, A.z, 1.2, 0.9, 0, 0);
        if (quantos(9, 14)) faiscas(1, A.x + rnd(-0.25, 0.25), A.y + rnd(0.3, 1.4) * A.esc, A.z, 1.2, C.magenta, C.magentaC, 0, 0);
      }
      desenharCristais();
      // passiva armada: uma runa ansuz pequena junto da arma
      var armada = typeof est.odin.passivaArmada === 'boolean' ? est.odin.passivaArmada : passivaArmada;
      if (armada && acao !== 'entrada') {
        var pal = PAL[arma] || PAL.axe, s = 0.4, x = O.hand[0] + (O.blade[0] - O.hand[0]) * s, y = O.hand[1] + (O.blade[1] - O.hand[1]) * s, z = O.hand[2] + (O.blade[2] - O.hand[2]) * s;
        pincel(RUNA, pal[0], (0.55 + 0.35 * sin(tempo * 5)) * I.aura * rosto(x, y, z), 0);
        bill(x + VX * 0.12, y, z + VZ * 0.12, 0.17, 0.17, 0);
      }
    }
    function troca() {
      var k = (tempo - trocaEm) / 0.65;
      if (k < 0 || k >= 1) return;
      var pal = PAL[arma] || PAL.axe, a = 1 - k, h = O.hand, b = O.blade;
      pincel(FITA, pal[0], 0.75 * a * a, 0); fita(h[0], h[1], h[2], b[0], b[1], b[2], 0.12, 0.3, 0.4, 1);
      for (var i = 0; i < 5; i++) {
        var g = i / 5 * PI2 + k * 4, r = 0.25 + 0.45 * sai(k);
        var x = h[0] + (RX * cos(g) + UX * sin(g)) * r, y = h[1] + (RY * cos(g) + UY * sin(g)) * r, z = h[2] + (RZ * cos(g) + UZ * sin(g)) * r;
        pincel(RUNA + i, pal[0], a * rosto(x, y, z), 0); bill(x, y, z, 0.15, 0.15, 0);
      }
    }

    // ---------- dash: raios + imagens residuais na pose real ----------
    var dash = { ate: 0, x0: 0, z0: 0, x1: 0, z1: 0, prox: 0 };
    var FAN = [], fanModelo = null, fanProx = 0;
    function soltarFantasmas() {
      for (var i = 0; i < FAN.length; i++) {
        for (var j = 0; j < FAN[i].partes.length; j++) {
          var g = FAN[i].partes[j];
          cena.remove(g.malha);
          if (g.esq.dispose) g.esq.dispose();
        }
        FAN[i].mat.dispose();
      }
      FAN = []; fanProx = 0;
    }
    function montarFantasmas(modelo) {
      soltarFantasmas();
      fanModelo = modelo;
      if (!modelo || !modelo.traverse) return;
      var ms = [], teto = V.limites.chamadasDash;
      modelo.traverse(function (o) { if (o.isSkinnedMesh && o.visible && o.skeleton) ms.push(o); });
      if (!ms.length) return;
      ms.sort(function (a, b) { return b.geometry.attributes.position.count - a.geometry.attributes.position.count; });
      if (ms.length > teto) ms.length = teto;
      var n = max(1, min(baixa ? 1 : 3, piso(teto / ms.length)));
      for (var i = 0; i < n; i++) {
        var m = new THREE.MeshBasicMaterial({ color: i % 2 ? CO.machado : CO.dash, transparent: true, opacity: 0, depthWrite: false });
        if ('skinning' in m) m.skinning = true;               // versões antigas do Three
        var f = { mat: m, vida: 0, partes: [] };
        for (var j = 0; j < ms.length; j++) {
          var o = ms[j], esq = new THREE.Skeleton(o.skeleton.bones, o.skeleton.boneInverses);
          esq.update = function () {};                        // pose congelada
          var g = new THREE.SkinnedMesh(o.geometry, m);
          g.bindMode = o.bindMode;
          g.bind(esq, o.bindMatrix);
          g.matrixAutoUpdate = false; g.frustumCulled = false; g.visible = false; g.renderOrder = 9;
          cena.add(g);
          f.partes.push({ malha: g, esq: esq, orig: o });
        }
        FAN.push(f);
      }
    }
    function fotografar() {
      if (!FAN.length) return;
      var f = FAN[fanProx]; fanProx = (fanProx + 1) % FAN.length;
      f.vida = 0.26;
      for (var j = 0; j < f.partes.length; j++) {
        var p = f.partes[j], de = p.orig.skeleton, n = de.bones.length * 16;
        de.update();
        for (var k = 0; k < n; k++) p.esq.boneMatrices[k] = de.boneMatrices[k];
        if (p.esq.boneTexture) p.esq.boneTexture.needsUpdate = true;
        p.malha.matrix.copy(p.orig.matrixWorld);
        p.malha.matrixWorldNeedsUpdate = true;
        p.malha.visible = true;
      }
    }
    function desenharDash() {
      if (acao === 'dash') {
        dash.x1 = O.x; dash.z1 = O.z; dash.ate = tempo + 0.2;
        if (tempo >= dash.prox) { dash.prox = tempo + 0.028; fotografar(); }
        if (quantos(10, 70)) faiscas(2, O.x, O.y + rnd(0.2, 1.1), O.z, 2, C.ouro, C.amareloC, 0, 0);
      }
      for (var i = 0; i < FAN.length; i++) {
        var f = FAN[i];
        if (f.vida <= 0) continue;
        f.vida -= DT;
        f.mat.opacity = max(0, f.vida / 0.26) * 0.42 * I.dash;
        if (f.vida <= 0) for (var j = 0; j < f.partes.length; j++) f.partes[j].malha.visible = false;
      }
      if (tempo >= dash.ate) return;
      var a = lim((dash.ate - tempo) / 0.2) * I.dash, sem = piso(tempo * 22), n = 5;
      for (var r = 0; r < 3; r++) {
        var y = O.y + O.alt * (0.14 + 0.22 * r), px = dash.x0, py = y, pz = dash.z0;
        for (var s = 1; s <= n; s++) {
          var k = s / n, nx = dash.x0 + (dash.x1 - dash.x0) * k, nz = dash.z0 + (dash.z1 - dash.z0) * k;
          var ny = y + (s < n ? (acaso(sem + s * 7 + r * 31) - 0.5) * 0.3 : 0);
          pincel(FITA, r % 2 ? C.amarelo : C.ouro, a, 0); fita(px, py, pz, nx, ny, nz, 0.03 + 0.05 * k, 0.05 + 0.05 * k, 1, 1);
          pincel(SUAVE, C.amareloC, a, 0.3); fita(px, py, pz, nx, ny, nz, 0.04, 0.05, 1, 1);
          px = nx; py = ny; pz = nz;
        }
      }
    }

    // ---------- chão, peso e separação do cenário ----------
    function peso(F, forte) {
      var h = F.y - chaoY;
      if (h > 0.14) { F.noAr = true; F.pico = max(F.pico, h); }
      else if (F.noAr && h < 0.05) {
        F.noAr = false;
        poeira(forte ? 5 : 3, F.x, F.z, 0.8 + min(1, F.pico));
        anelChao(F.x, F.z, 0.9 + 0.5 * min(1.2, F.pico), [C.po, C.po], 0.3);
        F.pico = 0;
      }
    }
    function corpo() {
      if (I.separacao > 0) {
        pincel(SOMBRA, C.preto, 0.2 * I.separacao, 0);
        bill(O.x - VX * 0.6, O.y + O.alt * 0.52, O.z - VZ * 0.6, 1.5, 2.6, 0);
      }
      if (I.sombra > 0) {
        var h = 1 - 0.5 * lim((O.y - chaoY) / 1.5);
        pincel(SOMBRA, C.preto, 0.5 * h * I.sombra, 0); noChao(O.x, O.z, 1.15 * h, 0.7 * h, 0, -0.005);
      }
      peso(O, false); peso(A, true);
      if (acao === 'correr' && quantos(11, 7)) poeira(1, O.x - DX * 0.2, O.z - DZ * 0.2, 0.5);
      if ((acao === 'andar' || acao === 'andarTras') && quantos(11, 2)) poeira(1, O.x, O.z, 0.25);
    }

    // ---------- respiro e peso (soma pequena por cima da pose) ----------
    var regs = {}, qd = new THREE.Quaternion();
    function girar(o, x, z) {
      if (!o || !o.quaternion) return;
      var r = regs[o.uuid];
      if (!r) r = regs[o.uuid] = { base: new THREE.Quaternion(), fim: new THREE.Quaternion(), usado: false };
      // se ninguém reescreveu o osso, desfaz a soma anterior: nunca acumula
      if (r.usado && o.quaternion.equals(r.fim)) o.quaternion.copy(r.base);
      r.base.copy(o.quaternion);
      qd.set(x * 0.5, 0, z * 0.5, 1).normalize();
      o.quaternion.multiply(qd);
      r.fim.copy(o.quaternion); r.usado = true;
    }
    function aplicarPose(ossos) {
      if (!api.ativa || !ossos) return;
      var x = 0, z = 0, resp = 0.5 + 0.5 * sin(tempo * PI2 / 3.6 + 0.35 * sin(tempo * 0.61));
      if (acao === 'parado') { x = -0.018 * resp; z = 0.006 * sin(tempo * 0.83); }
      else if (acao === 'andar' || acao === 'andarTras') z = 0.012 * sin(tempo * PI2 / ODIN.movimento.andar.dur);
      else if (acao === 'correr') z = 0.016 * sin(tempo * PI2 / ODIN.movimento.correr.dur);
      else if (acao === 'defender') x = -0.008 * resp;
      var g = lim(1 - (tempo - apanhouEm) / 0.28);
      x = (x - 0.06 * g * g * apanhouForca) * I.respiro; z *= I.respiro;
      girar(ossos.coluna, x * 0.5, z);
      girar(ossos.peito, x, -z * 0.4);
      girar(ossos.pescoco, -x * 1.2, -z * 0.4);               // queixo continua erguido
    }

    // ---------- eventos vindos do jogo ----------
    var APELIDO = {
      idle: 'parado', guarda: 'parado', walk: 'andar', walkback: 'andarTras', run: 'correr', jump: 'pular', block: 'defender',
      light: 'leve', med: 'medio', medium: 'medio', heavy: 'pesado', low: 'baixo', air: 'aereo', kick: 'chute',
      grab: 'agarrao', 'agarrão': 'agarrao', intro: 'entrada'
    };
    function nomeAcao(n) { n = n || 'parado'; return APELIDO[n] || n; }
    function palDe(g, d) {
      if (g === 'chute') return PAL.ouro;
      if (g === 'agarrao') return PAL.axe;
      if (g === 'ragnarok') return PAL.ragnarok;
      if (g === 'baugiShot') return PAL.baugi;
      if (g === 'hrym') return PAL.halberd;
      if (g === 'hrungnir') return PAL.bege;
      return PAL[(d && d.arma) || arma] || PAL.axe;
    }
    function evento(nome, dados) {
      if (!api.ativa) return;
      dados = dados || {};
      if (nome === 'apanhou') { apanhouEm = tempo; apanhouForca = min(1.5, dados.forca || 1); return; }
      if (nome === 'fimEfeito') {
        if (fim[dados.nome] !== undefined) fim[dados.nome] = 0;
        if (dados.nome === 'hrungnir') cristal.ate = 0;
        return;
      }
      var temPos = typeof dados.x === 'number';
      var x = temPos ? dados.x : A.chest[0] - DX * 0.16, y = temPos ? dados.y : A.chest[1], z = temPos ? dados.z : A.chest[2] - DZ * 0.16;
      if (nome === 'bloqueio') {
        var pb0 = PAL[arma] || PAL.axe;
        estouro(x, y, z, 0.5, pb0, 0.16); faiscas(6, x, y, z, 2.4, pb0[0], pb0[1], -DX * 0.4, -DZ * 0.4);
        return;
      }
      if (nome !== 'acerto') return;
      var g = nomeAcao(dados.golpe || acao);
      var d = ODIN.basicos[g] || ODIN.especiais[g] || ODIN.ultimates[g];
      if (g === 'thoughtSync') { ligarEfeito(g); return; }
      // ultimates e agarrão já têm a própria explosão na linha do tempo
      if (!ODIN.ultimates[g] && g !== 'agarrao') {
        var pal = palDe(g, d), forca = (d && d.power) || 0.8, emp = (d && d.push) || 3;
        var tam = 0.35 + 0.55 * forca + emp * 0.045;
        if (g === 'ragnarok') tam = 2.1;
        estouro(x, y, z, tam, pal, 0.18 + 0.1 * forca);
        faiscas(5 + 9 * forca + (g === 'ragnarok' ? 8 : 0), x, y, z, 2.4 + emp * 0.4, pal[0], pal[1], DX * 0.8, DZ * 0.8);
        if (emp >= 5) { anelChao(A.x, A.z, 1.2 + emp * 0.08, pal, 0.36); poeira(4, A.x, A.z, 1.2); }
        if (g !== 'chute' && forca >= 0.85) runas(2, x, y, z, 0.12, pal[0], false);
        if (passivaArmada) { estouro(x, y, z, tam * 0.7, pal, 0.34); runas(5, x, y, z, 0.2, pal[1], true); }
      }
      passivaArmada = false;
      if (g === 'ravenSword' || g === 'garm' || g === 'hrungnir') ligarEfeito(g);
    }

    // ---------- quadro ----------
    var ACOES = {
      chainThrow: chainThrow, chainSpin: chainSpin, goldenWave: goldenWave,
      ravenSword: ravenSword, thoughtSync: thoughtSync, huginSlash: huginSlash,
      garm: garm, hrungnir: hrungnir, ragnarok: ragnarok
    };
    var RELOGIO = { baugiShot: baugiShot, hrym: hrym, agarrao: agarrao, entrada: entrada };

    function subir(attr, n) {
      if (attr.clearUpdateRanges) { attr.clearUpdateRanges(); attr.addUpdateRange(0, n); }
      else if (attr.updateRange) { attr.updateRange.offset = 0; attr.updateRange.count = n; }
      attr.needsUpdate = true;
    }
    function enviar() {
      malha.visible = nq > 0;
      geo.setDrawRange(0, nq * 6);
      if (!nq) return;
      subir(aPos, nq * 12); subir(aUv, nq * 12); subir(aCor, nq * 16);
    }
    function passo(dt, e) {
      nq = 0;
      if (!e || !e.odin) { enviar(); return; }
      est = e; DT = max(0, min(0.05, dt || 0)); tempo += DT; chaoY = e.chaoY || 0;
      lerCamera();
      var fo = e.odin, fa = e.opp;
      lerBase(fo, O, ODIN.altura);
      if (fa) lerBase(fa, A, 1.8); else { A.x = O.x + DX * 2.5; A.y = chaoY; A.z = O.z + DZ * 2.5; }

      var nova = nomeAcao(fo.acao), t = typeof fo.t === 'number' ? fo.t : -1;
      var comecou = nova !== acao || (t >= 0 && t < tAc - 0.02);
      var ddx = A.x - O.x, ddz = A.z - O.z;
      dist = Math.sqrt(ddx * ddx + ddz * ddz);
      var atacando = ODIN.basicos[nova] || ODIN.especiais[nova] || ODIN.ultimates[nova] || nova === 'agarrao';
      // a direção trava no começo do golpe
      if (dist > 0.08 && (comecou || !atacando)) { DX = ddx / dist; DZ = ddz / dist; }
      SX = -DZ; SZ = DX; SG = DX * RX + DZ * RZ >= 0 ? 1 : -1;
      lerAncoras(fo, O, 1); lerAncoras(fa || {}, A, -1);

      if (comecou) {
        acao = nova; marcas = 0; tAc = 0;
        if (atacando) tn = 0;
        alvo[0] = A.chest[0]; alvo[1] = A.chest[1]; alvo[2] = A.chest[2];
        base0[0] = O.x; base0[1] = O.y; base0[2] = O.z;
        api.machado.ativo = false;
        if (nova === 'dash') { dash.x0 = O.x; dash.z0 = O.z; dash.prox = 0; poeira(3, O.x, O.z, 0.9); }
      }
      tAc = t >= 0 ? t : tAc + DT;
      var na = V.escalaArma[fo.arma] ? fo.arma : 'axe';
      if (na !== arma) {
        arma = na;
        if (!primeira) {
          trocaEm = tempo; passivaArmada = true;
          estouro(O.hand[0], O.hand[1], O.hand[2], 0.8, PAL[na], 0.26);
          faiscas(12, O.blade[0], O.blade[1], O.blade[2], 2.8, PAL[na][0], PAL[na][1], 0, 0);
        }
      }
      primeira = false;
      if (fo.modelo && fo.modelo !== fanModelo) montarFantasmas(fo.modelo);

      var def = ODIN.basicos[acao] || ODIN.especiais[acao], dur = def ? def.dur : 1;
      if (ODIN.basicos[acao] && acao !== 'chute') dur *= V.escalaArma[arma].dur;
      uAc = typeof fo.u === 'number' ? fo.u : tAc / dur;

      corpo();
      desenharDash();
      if (ODIN.basicos[acao]) basico(acao, uAc);
      else if (ACOES[acao]) ACOES[acao](uAc);
      else if (RELOGIO[acao]) RELOGIO[acao](tAc);
      duradouros();
      troca();
      desenharRastro();
      desenharEventos();
      desenharParticulas();
      enviar();
    }

    function limpar() {
      var i, j;
      nq = 0; tn = 0; marcas = 0; acao = ''; arma = ''; tAc = 0; primeira = true;
      passivaArmada = false; trocaEm = apanhouEm = -9; dash.ate = 0; cristal.vivo = false; cristal.ate = 0;
      for (i in fim) if (fim.hasOwnProperty(i)) fim[i] = 0;
      for (i = 0; i < MAXP; i++) P[i * 11 + 6] = 0;
      for (i = 0; i < EV.length; i++) EV[i].tipo = 0;
      for (i = 0; i < acum.length; i++) acum[i] = 0;
      for (i = 0; i < FAN.length; i++) {
        FAN[i].vida = 0;
        for (j = 0; j < FAN[i].partes.length; j++) FAN[i].partes[j].malha.visible = false;
      }
      O.noAr = A.noAr = false; O.pico = A.pico = 0;
      api.machado.ativo = false;
      geo.setDrawRange(0, 0); malha.visible = false;
    }

    var api = {
      ativa: true,
      erro: null,
      // posição do machado no Chain Throw, caso o jogo queira mover o modelo por ela
      machado: { ativo: false, x: 0, y: 0, z: 0, rot: 0 },
      atualizar: function (dt, e) {
        if (!api.ativa) return false;
        try { passo(dt, e); return true; }
        catch (err) {
          api.ativa = false; api.erro = err;                  // o jogo volta ao visual antigo
          try { limpar(); } catch (e2) {}
          if (global.console) global.console.warn('[Odin] camada visual desligada:', err);
          return false;
        }
      },
      evento: evento,
      aplicarPose: aplicarPose,
      limpar: limpar,
      destruir: function () {
        limpar(); api.ativa = false;
        soltarFantasmas(); fanModelo = null; regs = {};
        cena.remove(malha); geo.dispose(); mat.dispose(); textura.dispose();
      }
    };
    return api;
  }

  // Devolve null se não der para ligar: o jogo segue com o visual antigo.
  ODIN.criarCamada = function (op) {
    try { return montarCamada(op || {}); }
    catch (err) {
      if (global.console) global.console.warn('[Odin] camada visual não carregou:', err);
      return null;
    }
  };

  global.ODIN_ANIMACOES_EFEITOS = ODIN;
  if (typeof module !== 'undefined' && module.exports) module.exports = ODIN;
})(typeof window !== 'undefined' ? window : globalThis);