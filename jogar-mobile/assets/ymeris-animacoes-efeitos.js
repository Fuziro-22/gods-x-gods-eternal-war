// ============================================================
// YMERIS — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual da Ymeris, sem
//    substituir ATK.Ymeris / SPC.Ymeris / ULT.Ymeris /
//    FURYS_PRIZE_DEF do index.
// 2) A camada só DESENHA (correntes roxas de elos de verdade,
//    névoa roxa, cortes de garra, crateras roxas, anéis de
//    prisão, faíscas, dash de quatro com rastro roxo, passiva
//    e efeitos da ENTRADA). Quem decide dano, alcance, tempo,
//    cooldown, acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados da Ymeris no index SOMENTE
//    com esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com
//    o oponente caindo em animação de nocaute, sem exceção,
//    em Fury's Hunt e Fury's Prize. Se a camada só desenhar
//    a explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada da Ymeris ("Entrada e tudo", Pedro).
//    Ela desce pendurada em correntes roxas do céu, cai de
//    quatro e levanta rindo apontando a garra pra presa.
// 7) SEM ARMA separada: as correntes roxas são efeito dos
//    poderes dela, não modelo preso na mão. Garras, cauda,
//    chifres pretos, cabelo ruivo e olhos vermelhos são do
//    corpo/modelo dela — não deformar, não trocar a pose
//    parada ereta aprovada, não mudar roupa nem design.
// 8) Só roxo de fúria de verdade (ficha): roxo vivo 0xa855f7
//    com núcleo claro da mesma família, distinto do roxo
//    elétrico do Killios e do roxo escuro do Thanatos, nunca
//    outra cor. Corrente dela não é a corrente verde da
//    Hella, nem a dourada do Odin, nem o chicote da Eris.
// 9) Pedro disse "tá tudo 100%" sobre ela em 22/12/2026:
//    não mexer em nada aprovado fora do visual dos efeitos —
//    pose, guarda, tempos, voz, artes e funcionamento ficam
//    como estão. A tela de carregamento dela de correntes/
//    cosmos roxo é SÓ da luta do Modo História; fora dele
//    vale só o rodízio das meninas na praia — não mexer
//    nisso neste pacote.
// 10) Rastros curtos que somem rápido, sem poluir a luta.
//     Projéteis/correntes nunca travados no ar. Sem pixel
//     art. Sem mudar gameplay, dano, alcance, tempo ou ordem
//     dos golpes. Danos de especiais/ultimates/agarrão
//     seguem provisórios nos valores reais atuais do código.
//
// Identidade: Ymeris, 27ª lutadora, fúria divina caçadora
// enviada por Hórus (cap. 1: falsa Misa, correntes roxas,
// queria entregar Eve viva a Zeus, regenera se não acertar
// na cabeça, decapitada por Reed), 1,60 m, 800 HP,
// velocidade 1,0x, roxo. Título da galeria: "Ymeris, a fúria
// caçadora". Lore: "Caçadora cruel que se diverte com a
// presa. Quem ela marca, ela entrega." Modelo atual:
// assets/ymeris.glb?v=ymeris1 (rig Mixamo próprio).
//
// ============================================================
// CAMADA VISUAL — CHAMADAS PARA A INTEGRAÇÃO
// (nomes de variáveis do jogo abaixo são EXEMPLO: trocar
//  pelos nomes que o index já usa)
// ============================================================
//
// A) CRIAR (uma vez, quando a Ymeris entra na luta)
//
//    var fxYmeris = null;
//    try {
//      fxYmeris = YMERIS_ANIMACOES_EFEITOS.criarCamada({
//        THREE: THREE,          // o mesmo THREE do jogo
//        cena: scene,
//        camera: camera,
//        renderer: renderer,    // opcional: compila antes da luta
//        qualidade: 'auto',     // 'auto' | 'baixa' | 'media' | 'alta'
//        pisoY: 0,              // altura do chão da arena
//        aoNocaute: function (aviso) { /* ver item G */ },
//        aoFalhar: function (erro) { /* religar visual antigo */ }
//      });
//    } catch (e) { fxYmeris = null; }
//
//    criarCamada devolve null se não conseguir montar.
//    Em TODO desenho antigo da Ymeris no index:
//      if (fxYmeris && fxYmeris.ativa) { camada nova }
//      else { visual antigo }
//
// B) ATUALIZAR (todo quadro, depois de mover os lutadores)
//
//    fxYmeris.atualizar(dt, {
//      pos: ymeris.position,          // pés dela no mundo
//      frente: 1,                     // 1, -1 ou {x,z}
//      modelo: ymerisModelo,          // acha mãos/pés sozinho
//      oponente: { pos: rival.position, altura: 1.75,
//                  modelo: rivalModelo },
//      tempoGolpe: segundosDoGolpe,   // opcional, recomendado
//      hp: ymeris.hp, hpMax: 800,
//      emLuta: true, nocauteada: false,
//      pontaCorrente: metros          // opcional, item D
//    });
//
//    tempoGolpe = segundos já passados do golpe atual. Nos
//    ultimates confirmados = segundos da cena. Mandando esse
//    valor, câmera lenta e pausa de impacto ficam iguais às do
//    jogo. Fora de golpe, mandar null. Sem ele, a camada conta
//    o tempo sozinha pelo dt.
//
// C) TOCAR (UMA vez, no instante em que o jogo inicia o golpe)
//
//    fxYmeris.tocar('leve');
//    Nomes: leve, medio, pesado, baixo, aereo, chute,
//    purpleChains, furyLeap, falseFace, furysHunt, furysPrize,
//    agarrao, entrada, dash, defesa, parry, apanhar, ko,
//    vitoria.
//    Dash pra trás: fxYmeris.tocar('dash', { direcao: -1 });
//    Golpe forte recebido: tocar('apanhar', { forte: true });
//    Parado e passiva saem sozinhos do estado mandado em B.
//
// D) CONTATO (só quando o JOGO confirmar o acerto)
//
//    fxYmeris.contato('purpleChains', pontoDoImpacto);
//    O ponto {x,y,z} é opcional. Nos dois ultimates, é o
//    contato que abre a cena completa; sem contato, a camada
//    desenha as correntes errando e recolhendo.
//    Se o index já calcula a distância da ponta do Purple
//    Chains, mandar em estado.pontaCorrente: a corrente
//    desenhada fica exatamente igual à do acerto.
//
// E) INTERROMPER (golpe cancelado, entrada pulada)
//
//    fxYmeris.interromper();
//
// F) LIMPAR E DESCARTAR
//
//    fxYmeris.limpar();     // entre rounds e entre lutas
//    fxYmeris.descartar();  // ao sair da luta (libera memória)
//    fxYmeris = null;
//
// G) NOCAUTE DOS DOIS ULTIMATES — OBRIGATÓRIO
//
//    A camada NÃO derruba ninguém: ela avisa a hora certa.
//      Fury's Hunt : aviso aos 84% da cena (2,604 s de 3,1 s)
//      Fury's Prize: explosão aos 2,55 s e aviso no fim da
//                    cena (3,6 s)
//    O aviso sai UMA vez por ultimate confirmado:
//      aoNocaute({ golpe, tempo, motivo, faltam })
//      motivo: 'golpe-final', 'fim-da-cena', 'interrompido'
//              ou 'falha'
//      faltam: segundos que faltavam para a hora certa
//
//    A integração precisa das DUAS garantias:
//
//      function garantirQueda(rival) {
//        if (rival.jaCaiuNocauteado) return;
//        rival.jaCaiuNocauteado = true;
//        // chamar aqui a queda de nocaute que o index já usa
//      }
//      // 1) sincronizada com o visual:
//      aoNocaute: function (aviso) {
//        if (aviso.motivo !== 'falha') garantirQueda(rival);
//      }
//      // 2) no código do jogo, no fim da cena do ultimate
//      //    acertado, COM OU SEM camada:
//      garantirQueda(rival);
//
//    A segunda garante a queda mesmo com a camada desligada.
//    Zerar jaCaiuNocauteado no começo de cada ultimate.
//
// H) O QUE CONTINUA NO JOGO
//    - Vozes e sons, inclusive a frase de entrada no pouso
//      (1,55 s, uma única vez, sem cortar, mesmo sendo mais
//      longa que a entrada).
//    - Poses, clipes, respiro, balanço da cauda, tremor de
//      câmera e o sumir/voltar do corpo no False Face.
//    - Imagens residuais do dash: NÃO desligar, a camada só
//      soma rastro, faíscas e névoa.
//
// I) AJUSTES SÓ VISUAIS A CONFERIR NO CELULAR
//    Tempos que não estavam escritos no arquivo original ficam
//    em AJUSTE_VISUAL, com o aviso CONFERIR. Eles não mudam
//    acerto, dano nem duração.
//
// J) CORES
//    Se o jogo usar pós-processamento em espaço linear e o
//    roxo ficar lavado, criar com saidaLinear: true.
// ============================================================
(function (global) {
  'use strict';

  var YMERIS = {
    id: 'Ymeris',
    nome: 'Ymeris, a fúria caçadora',
    tituloGaleria: 'Ymeris, a fúria caçadora',
    lore: 'Caçadora cruel que se diverte com a presa. Quem ela marca, ela entrega.',
    altura: 1.60,
    hp: 800,
    velocidade: 1.0,
    modelo: 'assets/ymeris.glb?v=ymeris1',
    aparencia: 'cabelo ruivo, chifres pretos, olhos vermelhos, braços/pernas peludos, cauda, garras; design exato de Pedro, não alterar',
    correntes: {
      regra: 'correntes roxas são efeito dos poderes dela (elos de verdade no FX atual), não arma/modelo separado preso na mão; nascem das mãos, prendem, arrastam e recolhem, nunca travadas no ar'
    },
    cores: {
      fx: 0xa855f7,          // roxo principal (YMERIS_C / card --dc)
      claro: 0xe9d5ff,       // núcleo claro (YMERIS_LIGHT / card --dl)
      medio: 0xc084fc,       // roxo vivo do dash/anéis (dashColor)
      elo: 0x9333ea,         // elo da corrente (ymerisFxMat)
      eloEscuro: 0x6d28d9,   // elo escuro alternado da corrente
      profundo: 0x7c3aed,    // disco da cratera/névoa
      corteClaro: 0xd8b4fe,  // arco central do corte de garra
      escuro: 0x18062c,      // roxo escuro (YMERIS_DARK)
      portalFundo: 0x2a0a44, // fundo do card (card --da)
      cardPrincipal: '#a855f7',
      cardClaro: '#e9d5ff',
      cardFundo: '#18062c',
      cardBrilho: 'rgba(168,85,247,.72)',
      cardEscuro: 'rgba(24,6,44,.96)',
      hud: '#a855f7'
    },
    dashPaleta: {
      core: 0xa855f7,
      stops: [
        { cores: [0x2a0a44, 0x3b1160, 0x12041f], fator: 0.95 },
        { cores: [0xa855f7, 0x7c3aed, 0x2a0a44], fator: 1.0 },
        { cores: [0xe9d5ff, 0xc084fc, 0xa855f7], fator: 1.05 }
      ],
      shades: [[0.16, 0.04, 0.27], [0.66, 0.33, 0.97], [0.91, 0.84, 1.0]]
    },
    artes: {
      miniaturaHud: 'assets/miniatura-ymeris.png?v=ombro1',
      nome: 'assets/name-ymeris.png',
      portrait: 'assets/portrait-ymeris.png',
      corpoTodoSelecao: 'assets/ymeris-selecao-grande.webp?v=grande1',
      galeria: 'assets/galeria-ymeris-nova.webp?v=galeria1',
      vitoria: 'assets/victory-ymeris.png',
      carregamentoModoHistoria: 'assets/historia-cap1-ymeris-carregamento.webp?v=historia-cap1-2', // SÓ na luta do Modo História; fora dele, rodízio das meninas na praia
      iconesProvisorios: {
        purpleChains: 'assets/ico-purple-chains.png',
        furyLeap: 'assets/ico-fury-leap.png',
        falseFace: 'assets/ico-false-face.png'
      },
      nomesEstilizados: {
        furysHunt: 'assets/nome-furys-hunt.webp',
        furysPrize: 'assets/nome-furys-prize.webp'
      },
      nota: 'artes/logos exatos de Pedro; não trocar, não recortar, sem fundo branco e sem borda branca'
    },
    voz: {
      id: 'avocado_v2:pb1_villain_11', // opção 1 oficial: feminina cruel e debochada; frases vel. 90, gritos/dor vel. 100, sem mexer no tom
      selecao: 'Run if you want, little prey. The hunt is the fun part!',
      selecaoAudio: 'assets/ymeris-selecao.mp3 (6,01 s, sem se apresentar)',
      entrada: 'There you are! Come closer... I promise to deliver you alive. Mostly.',
      entradaAudio: 'assets/ymeris-entrada.mp3 (8,23 s, toca no pouso de quatro da entrada, sem cortar)',
      vitoria: 'Heh... caught you. You were never getting away from me.',
      vitoriaAudio: 'assets/ymeris-vitoria.mp3 (5,30 s)',
      gritos: {
        purpleChains: 'assets/ymeris-voz-purple-chains.mp3',
        furyLeap: 'assets/ymeris-voz-fury-leap.mp3',
        falseFace: 'assets/ymeris-voz-false-face.mp3',
        furysHunt: 'assets/ymeris-voz-furys-hunt.mp3',
        furysPrize: 'assets/ymeris-voz-furys-prize.mp3'
      },
      dor: ['assets/ymeris-dor-1.mp3', 'assets/ymeris-dor-2.mp3', 'assets/ymeris-dor-3.mp3'],
      efeitos: {
        purpleChains: 'assets/ymeris-sfx-purple-chains.wav',
        furyLeap: 'assets/ymeris-sfx-fury-leap.wav',
        falseFace: 'assets/ymeris-sfx-false-face.wav',
        furysHunt: 'assets/ymeris-sfx-furys-hunt.wav',
        furysPrize: 'assets/ymeris-sfx-furys-prize.wav',
        nota: 'efeitos aprovados sem assobio, correntes/garras roxas graves; reutilizados curtos em básicos, entrada, pouso e agarrão'
      }
    },
    nomesEstilizados: ["Fury's Hunt", "Fury's Prize"], // da ficha, sem Hórus/Zeus no nome; manter exatos

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 5.4,
      limpezaEm: 5.1, // divergência interna atual: dur 5,4, limpeza aos 5,1; não mudar sem Pedro mandar
      descricao: 'Frontal: desce pendurada em correntes roxas do céu, cai de quatro e levanta rindo apontando a garra pra presa, falando na voz oficial aprovada.',
      inicio: 'surge a 2,15 m pendurada nas correntes roxas do céu (elos subindo até 4,3 m), braços erguidos segurando as correntes, pernas balançando, faíscas roxas e efeito grave de correntes descendo',
      descidaAte: 1.55,
      descida: 'desce pendurada de 2,15 m até 0,55 m com suavização, faíscas roxas ao redor dela descendo',
      pouso: 'aos 1,55 s solta as correntes (elas sobem e somem), cai de quatro com cratera roxa, névoa roxa, clarão e faíscas, tremor de câmera 0,09, efeito de pouso e a frase de entrada uma única vez; fica de quatro fera pronta até 2,35 s',
      levanta: 'depois de 2,35 s levanta rindo, garra apontando pra presa, faíscas roxas discretas ao redor até 4,8 s, e assume a guarda ereta no fim',
      pulavel: true,
      efeitos: ['correntes roxas de elos legíveis do céu até as mãos dela, sem cobrir o corpo',
        'descida frontal pendurada com as pernas balançando, olhando pra presa',
        'pouso de quatro com cratera/névoa/faíscas roxas e correntes subindo e sumindo',
        'levanta rindo apontando a garra, faíscas discretas sem cobrir o rosto',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Rig Mixamo próprio. Clipes herdados no mixamo-clips.json:
    // idle/garra rápida/mergulho/corrida do Killios, andar do
    // Reed, andar pra trás/rasteira/apanhar do Eve, defesa e
    // descendente do Thanatos, pulo e chute do Sun, médio em
    // arco do Exel, Purple Chains lançando (Antares), Fury Leap
    // descendo (pesado do Thanatos), False Face sumindo/
    // cortando (Phantom), Fury's Hunt na sequência do Requiem,
    // Fury's Prize erguendo as correntes (Flames). Dash de
    // quatro e entrada/vitória são poses procedurais aprovadas.
    // Não deformar a pose dela nem agachar a pose parada ereta.
    // Durações individuais dos clipes de movimento NÃO estão
    // escritas no index — não inventar; quem manda no tempo é
    // o jogo/clipe atual.
    movimento: {
      idle: { clip: 'idle procedural aprovado (caçadora ereta de frente pro oponente, garras prontas na frente do corpo, respiro de fera, sem agachar nem inclinar o tronco)' },
      andar: { clip: 'walk (do Reed)' },
      andarTras: { clip: 'walkback (da Eve)' },
      correr: { clip: 'run (do Killios)' },
      pular: { clip: 'jump (do Sun)' },
      defender: { clip: 'block (do Thanatos)', parry: 'clarão na cor de quem defendeu; atacante aberto; ultimate e agarrão não entram no parry' },
      apanhar: { clip: 'hit (da Eve)' },
      apanharForte: { clip: 'hitLarge (do Exel)' },
      ko: { clip: 'ko (do Asif)', comportamento: 'cai nocauteada e ponto, sem replay' },
      olhar: { clip: 'looking (do Killios)' },
      arremessado: { clip: 'grabThrown (da Eve)' },
      guarda: 'GUARD_YMERIS (pose exata do código; ereta de frente pro oponente, garras prontas na frente do corpo, olhar fixo na presa)',
      paradoVivo: 'respiro de fera na guarda ereta, garras prontas alternando leve, sem mudar a pose aprovada'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1,0x)
      recarga: 0.5,
      efeito: 'de quatro, correndo como fera com tronco baixo, braços e pernas alternando no galope e cabeça erguida olhando a presa; rastro roxo, imagens residuais e névoa roxa atrás dela na direção do dash (pra trás também de quatro); rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Ymeris reais; dano na tabela genérica) ----------
    // Garras/corrente/cauda roxas de alcance curto e honesto
    // pro corpo de 1,60 m (corrente do médio chega a 1,75).
    basicos: {
      leve:  { label: 'garra rápida roxa', dmg: 30, dur: 0.30, a0: 0.34, a1: 0.60, reach: 1.30, push: 2.4, react: 0.20, lunge: 0.60, power: 0.62, h: 'mid', anchor: 'handR', trailW: 0.14, clip: 'atkLight (garra do Killios)',
               efeito: 'garra rápida com corte roxo curto e faíscas na ponta' },
      medio: { label: 'corrente roxa em arco levantando', dmg: 55, dur: 0.48, a0: 0.44, a1: 0.70, reach: 1.75, push: 3.4, react: 0.32, lunge: 0.55, power: 0.90, h: 'mid', anchor: 'handR', trailW: 0.16, launchVy: 2.4, clip: 'atkMed (arco de duas garras do Exel)',
               efeito: 'corrente roxa em arco de baixo pra cima levantando o oponente um pouco' },
      pesado:{ label: 'pula e desce com as duas garras rachando o chão', dmg: 90, dur: 0.60, a0: 0.48, a1: 0.76, reach: 1.45, push: 5.8, react: 0.44, lunge: 0.50, power: 1.0, h: 'mid', anchor: 'handR', trailW: 0.18, clip: 'atkHeavy (descendente do Thanatos)',
               efeito: 'descida com as duas garras, cratera roxa e faíscas no chão rachado' },
      baixo: { label: 'rasteira com a cauda', dmg: 45, dur: 0.44, a0: 0.42, a1: 0.68, reach: 1.50, push: 3.0, react: 0.30, lunge: 0.45, power: 0.74, h: 'low', anchor: 'footR', trailW: 0.14, clip: 'atkLow (rasteira da Eve)',
               efeito: 'rasteira girando a cauda rente ao chão, faíscas roxas no solo' },
      aereo: { label: 'mergulho aéreo com as garras na frente', dmg: 65, dur: 0.42, a0: 0.34, a1: 0.74, reach: 1.40, push: 3.8, react: 0.34, lunge: 0, power: 0.94, h: 'air', anchor: 'handR', trailW: 0.16, clip: 'atkAir (mergulho do Killios)',
               efeito: 'mergulho aéreo com as garras na frente, arco roxo legível' },
      chute: { label: 'chute com garra no pé, rastro roxo', dmg: 50, dur: 0.40, a0: 0.42, a1: 0.68, reach: 1.45, push: 3.8, react: 0.30, lunge: 0.60, power: 0.84, h: 'mid', anchor: 'footR', trailW: 0.15, clip: 'kick (chute do Sun)',
               efeito: 'chute com a garra do pé deixando rastro roxo curto' }
    },

    // ---------- ESPECIAIS (SPC.Ymeris reais) ----------
    // Danos marcados provisórios no código atual — manter os
    // valores do código.
    especiais: {
      purpleChains: {
        label: 'Purple Chains', dmg: 130, dur: 1.15, a0: 0.34, a1: 0.82,
        spawnU: 0.30, cd: 1.1, push: 5.4, react: 0.44, power: 1.0, reach: 5.2,
        anchor: 'handR', trailW: 0.15, clip: 'purpleChainsClip (Antares do Reed, lançando)',
        comportamento: 'duas correntes roxas de elos saem das mãos atravessando a arena: a ponta viaja de 1,0 m até 5,6 m e recolhe, acerta só quando a ponta alcança o corpo do oponente abaixo de 1,15 m de altura, prendendo ele num instante com corte de garra; errando, as correntes recolhem pras mãos, nunca travadas no ar'
      },
      furyLeap: {
        label: 'Fury Leap', dmg: 135, dur: 1.20, a0: 0.52, a1: 0.84,
        spawnU: 0.28, cd: 1.2, push: 6.4, react: 0.48, power: 1.0, reach: 1.45,
        anchor: 'handR', trailW: 0.17, clip: 'furyLeapClip (pesado do Thanatos, descendo)',
        comportamento: 'pula alto em arco de 1,55 m na direção da presa (até 3,6 m, mirando 92% da distância) e cai com as duas garras: cratera roxa, clarão e faíscas no pouso, acerta só quem estiver a até 1,30 m do impacto e abaixo de 1,0 m — errou, fica aberta na recuperação'
      },
      falseFace: {
        label: 'False Face', dmg: 135, dur: 1.05, a0: 0.42, a1: 0.80,
        spawnU: 0.30, cd: 1.3, push: 5.8, react: 0.46, power: 1.0, reach: 4.6,
        anchor: 'handR', trailW: 0.15, clip: 'falseFaceClip (Phantom do Thanatos, sumindo/cortando)',
        comportamento: 'some em névoa roxa com faíscas e reaparece atrás da presa cortando com as garras; alcance honesto de 4,6 m e oponente abaixo de 1,2 m — longe demais ou presa no alto, ela some e volta no mesmo lugar sem acertar, aberta na recuperação; o corpo nunca fica invisível depois do golpe'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      furysHunt: {
        label: "Fury's Hunt", nomeEstilizado: "Fury's Hunt", dmg: 260, barras: 2,
        dashDur: 0.01, cineDur: 3.1, recoverDur: 0.9, cd: 6, dashSpeed: 0,
        reach: 4.8, power: 1.0, anchor: 'handR', trailW: 0.17, clip: 'furysHunt (sequência do Requiem do Reed)',
        comportamento: 'confirma dentro do alcance justo de 4,8 m (fora dele as correntes não prendem ninguém e ela fica aberta); correntes roxas radiais e anéis prendem a presa onde ela foi pega, névoa roxa ao redor, quatro cortes de garra sem parar e o golpe final aos 84% da cena com explosão roxa, cratera e lançamento longe em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      furysPrize: {
        label: "Fury's Prize", nomeEstilizado: "Fury's Prize", dmg: 299, barras: 3,
        dashDur: 0.01, cineDur: 3.6, recoverDur: 0.9, cd: 8, dashSpeed: 0,
        reach: 5.2, power: 1.0, anchor: 'handR', trailW: 0.18, clip: 'furysPrize (Flames do Reed, erguendo as correntes)',
        comportamento: 'confirma dentro do alcance justo de 5,2 m (fora dele as correntes batem no vazio e ela fica aberta); correntes roxas prendem a presa de todos os lados até 1,0 s, arrasta ela acorrentada pela arena de 1,0 s a 2,15 s com faíscas no chão, e aos 2,55 s crava as garras com explosão roxa, cratera e névoa, derrubando em nocaute no fim da cena',
        fim: 'acertado = oponente cai em animação de nocaute no fim da cena (fujinKoFall 1,8); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'procedural aprovado (corrente no pescoço, puxa e joga no chão)',
      dur: 2.0,
      comportamento: 'corrente roxa no pescoço do oponente: puxa a presa pra perto dela até 0,45 s, deixa pendurada pela corrente se debatendo com anéis de prisão e faíscas, e aos 1,55 s joga no chão com cratera roxa, corte de garra, clarão e faíscas, 75 de dano provisório (70% de perto)'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'Fury Regeneration',
      comportamento: 'regenera EXTREMAMENTE devagar durante a luta, como no manhwa: 0,35 HP/s só com vida abaixo do máximo, na luta e sem estar nocauteada, com faísca roxa rara e aviso discreto — só volta se a presa deixar ela respirar. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'pose procedural aprovada (enrola a corrente no braço, desprezo e ri)',
      comportamento: 'enrola a corrente roxa no braço direito olhando o caído com desprezo e rindo, cabeça pra trás na risada, garra livre gesticulando debochada, faíscas roxas discretas na corrente enrolada; sem braços cruzados, falando a frase de vitória aprovada'
    }
  };

  // ============================================================
  // AJUSTES SÓ VISUAIS — não são valores de gameplay.
  // Estes tempos não estavam escritos no arquivo original.
  // CONFERIR no celular; mudar aqui não altera acerto nem dano.
  // Frações (…U) são de 0 a 1 da duração do golpe.
  // ============================================================
  var AJUSTE_VISUAL = {
    // CONFERIR: curva de ida e volta da ponta da corrente.
    // Ignorada se o jogo mandar estado.pontaCorrente.
    purpleChains: { idaAteU: 0.58, voltaDeU: 0.64, voltaAteU: 0.90 },
    // CONFERIR: cratera do pouso. Só vale se a altura (pos.y)
    // não subir no pulo; subindo, a camada usa o pouso real.
    furyLeap: { pousoU: 0.72 },
    // CONFERIR: instante em que o chão racha no pesado.
    pesado: { crateraU: 0.56 },
    // CONFERIR: momento dos quatro cortes. O golpe final aos
    // 84% é valor real e não está aqui.
    furysHunt: { cortesU: [0.24, 0.38, 0.52, 0.66], finalU: 0.84 },
    // CONFERIR: névoa quando o corpo dela encosta no chão.
    ko: { nevoaChaoEm: 0.45 }
  };

  // Marcos reais, tirados dos textos do próprio arquivo.
  var MARCOS = {
    entradaTopo: 4.3, entradaAltura0: 2.15, entradaAltura1: 0.55,
    entradaDeQuatroAte: 2.35, entradaFaiscasAte: 4.8,
    agarraoPuxaAte: 0.45, agarraoJogaEm: 1.55,
    prizePrendeAte: 1.0, prizeArrastaAte: 2.15, prizeCravaEm: 2.55,
    correntePontaMin: 1.0, correntePontaMax: 5.6
  };

  var QUALIDADES = {
    baixa: { particulas: 130, elos: 170, pedras: 10, nevoa: 0.45, faisca: 0.5, passo: 1.35, teto: 0.7, meia: 4, tubo: 4 },
    media: { particulas: 240, elos: 280, pedras: 18, nevoa: 0.75, faisca: 0.8, passo: 1.1, teto: 0.9, meia: 5, tubo: 5 },
    alta:  { particulas: 380, elos: 400, pedras: 28, nevoa: 1.0, faisca: 1.0, passo: 1.0, teto: 1.0, meia: 6, tubo: 6 }
  };

  // ---------- utilidades ----------
  var TAU = Math.PI * 2;
  function lim(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function faixa(v, a, b) { return lim((v - a) / (b - a), 0, 1); }
  function suave(k) { return k * k * (3 - 2 * k); }
  function saida(k) { k = 1 - k; return 1 - k * k * k; }
  function acelera(k) { return k * k * k; }
  function num(v, p) { return (typeof v === 'number' && isFinite(v)) ? v : p; }
  function acaso(a, b) { return a + Math.random() * (b - a); }
  function avisar(msg, erro) {
    if (typeof console !== 'undefined' && console.warn) console.warn('[Ymeris FX] ' + msg, erro || '');
  }

  // ============================================================
  // SHADERS
  // ============================================================
  var GLSL_CORES = [
    'uniform vec3 uFx; uniform vec3 uClaro; uniform vec3 uMedio; uniform vec3 uElo;',
    'uniform vec3 uEloEsc; uniform vec3 uProf; uniform vec3 uCorte; uniform vec3 uFundo;',
    'uniform float uTempo;'
  ].join('\n');

  var VERT_SOLIDO = [
    'attribute vec4 aInfo;',
    'varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec4 vI;',
    'void main(){',
    '  vec4 p = vec4(position, 1.0);',
    '  vec4 n = vec4(normal, 0.0);',
    '  #ifdef USE_INSTANCING',
    '    p = instanceMatrix * p;',
    '    n = instanceMatrix * n;',
    '  #endif',
    '  vec4 mv = modelViewMatrix * p;',
    '  vN = normalize(normalMatrix * n.xyz);',
    '  vV = -mv.xyz; vP = position; vI = aInfo;',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  // elos e lascas: metal roxo com brilho de borda e energia correndo
  // aInfo = tom, brilho, alfa, semente
  var FRAG_SOLIDO = [
    GLSL_CORES,
    'varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec4 vI;',
    'void main(){',
    '  if (vI.z < 0.02) discard;',
    '  vec3 N = normalize(vN); vec3 V = normalize(vV);',
    '  vec3 L = normalize(vec3(0.35, 0.8, 0.45));',
    '  float dif = 0.5 + 0.5 * dot(N, L);',
    '  float borda = pow(1.0 - max(dot(N, V), 0.0), 2.2);',
    '  float brilho = pow(max(dot(reflect(-L, N), V), 0.0), 20.0);',
    '  float veia = 0.5 + 0.5 * sin(vP.y * 8.0 - uTempo * 9.0 + vI.w * 6.283);',
    '  vec3 c = mix(uFundo, mix(uEloEsc, uElo, vI.x), 0.25 + 0.75 * dif);',
    '  c += uFx * borda * (0.55 + 0.6 * vI.y);',
    '  c += uMedio * veia * vI.y * 0.35;',
    '  c += uClaro * brilho * (0.35 + 0.4 * vI.y);',
    '  gl_FragColor = vec4(min(c, vec3(1.0)), vI.z);',
    '}'
  ].join('\n');

  // casca da explosão. aInfo = progresso, -, alfa, semente
  var FRAG_DOMO = [
    GLSL_CORES,
    'varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec4 vI;',
    'void main(){',
    '  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.8);',
    '  float b = 0.5 + 0.5 * sin(vP.y * 16.0 + vP.x * 9.0 + uTempo * 20.0 + vI.w * 6.0);',
    '  float a = clamp((f * (0.8 + 0.4 * b) + 0.08) * (1.0 - vI.x) * vI.z, 0.0, 1.0);',
    '  vec3 c = mix(uElo, uClaro, f * f * 0.7);',
    '  gl_FragColor = vec4(c * a, a * 0.55);',
    '}'
  ].join('\n');

  var VERT_PLANO = [
    'attribute vec4 aInfo;',
    'varying vec2 vUv; varying vec4 vI;',
    'void main(){',
    '  vec4 p = vec4(position, 1.0);',
    '  #ifdef USE_INSTANCING',
    '    p = instanceMatrix * p;',
    '  #endif',
    '  vUv = uv; vI = aInfo;',
    '  gl_Position = projectionMatrix * modelViewMatrix * p;',
    '}'
  ].join('\n');

  // cortes de garra. aInfo = progresso, faixas (1 ou 3), alfa, semente
  var FRAG_CORTE = [
    GLSL_CORES,
    'varying vec2 vUv; varying vec4 vI;',
    'void main(){',
    '  float u = vUv.x; float v = vUv.y;',
    '  float cab = vI.x * 1.85;',
    '  float d; float atraso = 0.0; float larg = 0.92;',
    '  if (vI.y > 1.5) {',
    '    float x = v * 3.0; float id = min(floor(x), 2.0);',
    '    d = abs(x - id - 0.5) * 2.0;',
    '    atraso = abs(id - 1.0) * 0.07; larg = 0.74;',
    '  } else {',
    '    d = abs(v - 0.5) * 2.0;',
    '  }',
    '  float uu = clamp(u + atraso, 0.0, 1.0);',
    '  float afina = sin(3.14159 * clamp(u, 0.0, 1.0));',
    '  float w = max(larg * afina, 0.02);',
    '  float corpo = 1.0 - smoothstep(w * 0.72, w, d);',
    '  float frente = 1.0 - smoothstep(cab - 0.07, cab, uu);',
    '  float cauda = smoothstep(cab - 0.85, cab - 0.18, uu);',
    '  float a = corpo * frente * cauda * smoothstep(0.0, 0.14, afina) * vI.z;',
    '  float nucleo = 1.0 - smoothstep(0.0, w * 0.5, d);',
    '  vec3 c = mix(uElo, uFx, 1.0 - d);',
    '  c = mix(c, mix(uCorte, uClaro, 0.5), nucleo * 0.85);',
    '  gl_FragColor = vec4(c * a, a * 0.82);',
    '}'
  ].join('\n');

  // planos. aInfo = progresso, modo, alfa, semente
  // modo 0 cratera, 1 onda, 2 anel de prisão, 3 falsa face, 4 coluna
  var FRAG_PLANO = [
    GLSL_CORES,
    'varying vec2 vUv; varying vec4 vI;',
    'float hs(float n){ return fract(sin(n * 12.9898) * 43758.5453); }',
    'void main(){',
    '  vec2 p = (vUv - 0.5) * 2.0;',
    '  float r = length(p);',
    '  float an = atan(p.y, p.x + 0.00001);',
    '  float k = vI.x; float m = vI.y;',
    '  float a = 0.0; float ad = 0.3; vec3 c = uFx;',
    '  if (m < 0.5) {',
    '    float s = an / 6.28318 * 11.0 + vI.w * 7.0;',
    '    float id = mod(floor(s), 11.0);',
    '    float f = fract(s) - 0.5;',
    '    float h = hs(id + 1.0 + floor(vI.w * 50.0));',
    '    float comp = 0.55 + 0.42 * h;',
    '    float zig = sin(r * 17.0 + h * 30.0) * 0.10 + sin(r * 41.0 + h * 11.0) * 0.05;',
    '    float lg = max(0.075 * (1.0 - r / comp) / max(r, 0.14), 0.0001);',
    '    float fenda = (1.0 - smoothstep(lg * 0.45, lg, abs(f + zig))) * step(r, comp);',
    '    float aro = abs(r - 0.42 - 0.05 * sin(an * 7.0 + vI.w * 9.0));',
    '    fenda = max(fenda, (1.0 - smoothstep(0.008, 0.028, aro)) * 0.8);',
    '    float aberto = min(k * 9.0, 1.0) * 1.15;',
    '    float mostra = 1.0 - smoothstep(aberto - 0.12, aberto + 0.001, r);',
    '    float quente = 1.0 - smoothstep(0.30, 0.95, k);',
    '    float fundo = (1.0 - smoothstep(0.22, 0.85, r)) * 0.74;',
    '    float luz = (1.0 - smoothstep(0.0, 0.5, r)) * quente * 0.5;',
    '    vec3 aceso = mix(uElo, uClaro, quente * (1.0 - r) * 0.8);',
    '    c = mix(uFundo, uProf, luz);',
    '    c = mix(c, mix(uFundo, aceso, 0.35 + 0.65 * quente), fenda);',
    '    a = max(fundo, fenda * 0.95) * mostra * vI.z;',
    '    ad = fenda * quente * 0.5;',
    '  } else if (m < 1.5) {',
    '    float w = 0.17 * (1.0 - k) + 0.02;',
    '    float rr = 0.08 + 0.84 * k + 0.012 * sin(an * 13.0 + vI.w * 20.0);',
    '    float x = abs(r - rr) / w;',
    '    a = (1.0 - smoothstep(0.0, 1.0, x)) * (1.0 - k) * vI.z;',
    '    c = mix(uFx, uClaro, (1.0 - smoothstep(0.0, 0.45, x)) * 0.8);',
    '    ad = 0.5;',
    '  } else if (m < 2.5) {',
    '    float sg = fract(an / 6.28318 * 18.0 + uTempo * 0.9);',
    '    float traco = smoothstep(0.0, 0.10, sg) * (1.0 - smoothstep(0.70, 0.82, sg));',
    '    float faixaR = (1.0 - smoothstep(0.045, 0.07, abs(r - 0.86))) * traco;',
    '    float fino = 1.0 - smoothstep(0.008, 0.024, abs(r - 0.73));',
    '    a = max(faixaR, fino * 0.75) * vI.z;',
    '    c = mix(uFx, uClaro, faixaR * 0.45);',
    '    ad = 0.4;',
    '  } else if (m < 3.5) {',
    '    float abre = smoothstep(0.5, 1.0, k) * 0.34;',
    '    p.x += sin(p.y * 14.0 + uTempo * 22.0) * 0.045 * (0.4 + k);',
    '    float lado = p.x < 0.0 ? -1.0 : 1.0;',
    '    p.x -= lado * abre; p.y += lado * abre * 0.45;',
    '    float vale = step(0.0, p.x * lado);',
    '    vec2 q = vec2(p.x / (0.56 - 0.20 * clamp(-p.y, 0.0, 1.0)), p.y / 0.82);',
    '    float o = length(q);',
    '    float rosto = (1.0 - smoothstep(0.95, 1.0, o)) * vale;',
    '    float contorno = smoothstep(0.72, 0.97, o);',
    '    vec2 e = vec2(abs(p.x) - 0.21, p.y - 0.12);',
    '    e.y -= e.x * 0.35;',
    '    float olho = 1.0 - smoothstep(0.75, 1.0, length(e / vec2(0.135, 0.055)));',
    '    float curva = -0.40 + p.x * p.x * 1.2;',
    '    float boca = (1.0 - smoothstep(0.018, 0.045, abs(p.y - curva))) * step(abs(p.x), 0.27);',
    '    float rach = (1.0 - smoothstep(0.0, 0.035, abs(p.x - 0.03 * sin(p.y * 19.0)))) * smoothstep(0.25, 0.5, k);',
    '    float buraco = max(olho, boca);',
    '    c = mix(uElo, uMedio, 0.35 + 0.3 * p.y);',
    '    c = mix(c, uClaro, max(contorno * 0.8, rach));',
    '    c = mix(c, uFundo, buraco);',
    '    float treme = 0.85 + 0.15 * sin(uTempo * 37.0 + p.y * 30.0);',
    '    a = rosto * max(0.42 + 0.45 * contorno, max(buraco * 0.9, rach * 0.9)) * treme * vI.z;',
    '    ad = 0.25 * (1.0 - buraco);',
    '  } else {',
    '    float x = 1.0 - abs(p.x);',
    '    float y = smoothstep(-1.0, -0.9, p.y) * (1.0 - smoothstep(-0.2, 1.0, p.y));',
    '    float t = 0.8 + 0.2 * sin(p.y * 12.0 - uTempo * 30.0 + p.x * 5.0);',
    '    a = x * x * y * t * (1.0 - k) * vI.z;',
    '    c = mix(uFx, uClaro, x * x * x * 0.7);',
    '    ad = 0.7;',
    '  }',
    '  a = clamp(a, 0.0, 1.0);',
    '  gl_FragColor = vec4(c * a, a * (1.0 - ad));',
    '}'
  ].join('\n');

  // partículas: uma única chamada de desenho para faísca, brilho e névoa
  // aPos = xyz, tamanho | aCor = rgb, soma | aExt = giro, célula, alfa, estica
  var VERT_PART = [
    'attribute vec4 aPos; attribute vec4 aCor; attribute vec4 aExt; attribute vec3 aVel;',
    'varying vec2 vUv; varying vec4 vC; varying float vA;',
    'void main(){',
    '  vec4 mv = modelViewMatrix * vec4(aPos.xyz, 1.0);',
    '  vec2 d = vec2(sin(aExt.x), cos(aExt.x));',
    '  if (aExt.w > 0.01) {',
    '    vec3 vv = (modelViewMatrix * vec4(aVel, 0.0)).xyz;',
    '    float l = length(vv.xy);',
    '    if (l > 0.001) d = vv.xy / l;',
    '  }',
    '  mv.xy += d * position.y * aPos.w * (1.0 + aExt.w) + vec2(d.y, -d.x) * position.x * aPos.w;',
    '  float cel = floor(aExt.y + 0.5);',
    '  vec2 canto = vec2(mod(cel, 2.0), floor(cel * 0.5));',
    '  vUv = (canto + position.xy + 0.5) * 0.5;',
    '  vC = aCor; vA = aExt.z;',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var FRAG_PART = [
    GLSL_CORES,
    'uniform sampler2D uAtlas;',
    'varying vec2 vUv; varying vec4 vC; varying float vA;',
    'void main(){',
    '  vec4 t = texture2D(uAtlas, vUv);',
    '  float a = t.r * vA;',
    '  if (a < 0.004) discard;',
    '  vec3 c = mix(vC.rgb, uClaro, t.g * 0.75);',
    '  gl_FragColor = vec4(c * a, a * (1.0 - vC.a));',
    '}'
  ].join('\n');

  // rastro curto das garras. aFita = posição no rastro, lado
  var VERT_FITA = [
    'attribute vec2 aFita; varying vec2 vF;',
    'void main(){ vF = aFita; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'
  ].join('\n');
  var FRAG_FITA = [
    GLSL_CORES,
    'varying vec2 vF;',
    'void main(){',
    '  float d = abs(vF.y);',
    '  float a = (1.0 - smoothstep(0.6, 1.0, d)) * (1.0 - vF.x) * 0.85;',
    '  vec3 c = mix(uElo, uCorte, (1.0 - d) * (1.0 - vF.x));',
    '  gl_FragColor = vec4(c * a, a * 0.7);',
    '}'
  ].join('\n');

  // ============================================================
  // MONTAGEM DA CAMADA
  // ============================================================
  function montarCamada(opts, recursos) {
    var T = opts.THREE || global.THREE;
    if (!T || !T.InstancedMesh || !T.ShaderMaterial || !T.InstancedBufferGeometry) {
      throw new Error('THREE com InstancedMesh não encontrado');
    }
    var cena = opts.cena || opts.scene;
    if (!cena || typeof cena.add !== 'function') throw new Error('cena não informada');

    var auto = !opts.qualidade || opts.qualidade === 'auto';
    var q = QUALIDADES[auto ? 'media' : opts.qualidade] || QUALIDADES.media;
    var densidade = 1;
    var tempo = 0;
    var api = { ativa: true };

    // ---------- cores ----------
    function rgb(hex) {
      var c = [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
      if (opts.saidaLinear) {
        c[0] = Math.pow(c[0], 2.2); c[1] = Math.pow(c[1], 2.2); c[2] = Math.pow(c[2], 2.2);
      }
      return c;
    }
    function uni(hex) { var c = rgb(hex); return { value: new T.Vector3(c[0], c[1], c[2]) }; }
    var C = {
      fx: rgb(YMERIS.cores.fx), claro: rgb(YMERIS.cores.claro), medio: rgb(YMERIS.cores.medio),
      elo: rgb(YMERIS.cores.elo), profundo: rgb(YMERIS.cores.profundo)
    };

    // ---------- textura procedural, gerada uma vez ----------
    function criarAtlas() {
      var N = 256, M = 128, d = new Uint8Array(N * N * 4), cel, x, y;
      function rnd(ix, iy) { var s = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453; return s - Math.floor(s); }
      function ruido(px, py) {
        var ix = Math.floor(px), iy = Math.floor(py), fx = suave(px - ix), fy = suave(py - iy);
        return mix(mix(rnd(ix, iy), rnd(ix + 1, iy), fx), mix(rnd(ix, iy + 1), rnd(ix + 1, iy + 1), fx), fy);
      }
      for (cel = 0; cel < 4; cel++) {
        for (y = 0; y < M; y++) {
          for (x = 0; x < M; x++) {
            var u = (x + 0.5) / M * 2 - 1, v = (y + 0.5) / M * 2 - 1;
            var borda = lim(1 - Math.sqrt(u * u + v * v), 0, 1), a, n;
            if (cel === 0) {
              a = borda * borda; n = Math.pow(borda, 5);
            } else if (cel === 1) {
              var larg = Math.max(0.24 * (1 - Math.abs(v)), 0.001);
              a = lim(1 - Math.abs(u) / larg, 0, 1) * lim((1 - Math.abs(v)) * 2, 0, 1);
              n = a * a;
            } else {
              var o = cel * 17.3;
              var f = ruido(u * 2.3 + o, v * 2.3 + o) * 0.6 + ruido(u * 5 + o, v * 5 + o) * 0.28 + ruido(u * 10 + o, v * 10 + o) * 0.12;
              a = suave(lim(borda * 1.6, 0, 1)) * lim((f - 0.26) * 1.9, 0, 1);
              n = lim((f - 0.58) * 1.6, 0, 1) * borda;
            }
            var i = (((cel >> 1) * M + y) * N + (cel & 1) * M + x) * 4;
            d[i] = Math.round(lim(a, 0, 1) * 255);
            d[i + 1] = Math.round(lim(n, 0, 1) * 255);
            d[i + 2] = 0; d[i + 3] = 255;
          }
        }
      }
      var tex = new T.DataTexture(d, N, N, T.RGBAFormat);
      tex.minFilter = T.LinearFilter; tex.magFilter = T.LinearFilter;
      tex.generateMipmaps = false; tex.needsUpdate = true;
      recursos.push(tex);
      return tex;
    }

    var uniformes = {
      uFx: uni(YMERIS.cores.fx), uClaro: uni(YMERIS.cores.claro), uMedio: uni(YMERIS.cores.medio),
      uElo: uni(YMERIS.cores.elo), uEloEsc: uni(YMERIS.cores.eloEscuro), uProf: uni(YMERIS.cores.profundo),
      uCorte: uni(YMERIS.cores.corteClaro), uFundo: uni(YMERIS.cores.portalFundo),
      uTempo: { value: 0 }, uAtlas: { value: criarAtlas() }
    };

    // ---------- materiais e lotes ----------
    var grupo = new T.Group();
    grupo.name = 'ymeris-camada-visual';
    recursos.grupo = grupo;
    var materiais = [];

    function material(nome, vert, frag, solido, lado) {
      var cfg = {
        uniforms: uniformes, vertexShader: vert, fragmentShader: frag,
        transparent: true, depthTest: true, depthWrite: !!solido,
        side: lado || T.FrontSide
      };
      if (!solido) {
        cfg.blending = T.CustomBlending; cfg.blendEquation = T.AddEquation;
        cfg.blendSrc = T.OneFactor; cfg.blendDst = T.OneMinusSrcAlphaFactor;
      }
      var m = new T.ShaderMaterial(cfg);
      m.name = 'ymeris-' + nome; m.toneMapped = false;
      materiais.push(m); recursos.push(m);
      return m;
    }
    function dinamico(attr) {
      if (attr.setUsage && T.DynamicDrawUsage !== undefined) attr.setUsage(T.DynamicDrawUsage);
      return attr;
    }
    function preparar(malha, ordem) {
      malha.frustumCulled = false; malha.visible = false; malha.renderOrder = ordem;
      malha.castShadow = false; malha.receiveShadow = false;
      malha.raycast = function () {};
      grupo.add(malha);
    }
    function lote(geo, mat, max, ordem) {
      var info = dinamico(new T.InstancedBufferAttribute(new Float32Array(max * 4), 4));
      geo.setAttribute('aInfo', info);
      recursos.push(geo);
      var malha = new T.InstancedMesh(geo, mat, max);
      dinamico(malha.instanceMatrix);
      malha.count = 0;
      preparar(malha, ordem);
      if (typeof malha.dispose === 'function') recursos.push(malha);
      return { malha: malha, m: malha.instanceMatrix.array, i: info.array, info: info, max: max, n: 0 };
    }
    // escreve uma instância: eixos X, Y, Z, posição e 4 dados
    function por(l, xx, xy, xz, yx, yy, yz, zx, zy, zz, px, py, pz, a, b, c, d) {
      if (l.n >= l.max) return;
      var o = l.n * 16, w = l.n * 4, m = l.m, i = l.i;
      m[o] = xx; m[o + 1] = xy; m[o + 2] = xz; m[o + 3] = 0;
      m[o + 4] = yx; m[o + 5] = yy; m[o + 6] = yz; m[o + 7] = 0;
      m[o + 8] = zx; m[o + 9] = zy; m[o + 10] = zz; m[o + 11] = 0;
      m[o + 12] = px; m[o + 13] = py; m[o + 14] = pz; m[o + 15] = 1;
      i[w] = a; i[w + 1] = b; i[w + 2] = c; i[w + 3] = d;
      l.n++;
    }
    function enviar(l) {
      l.malha.count = l.n;
      l.malha.visible = l.n > 0;
      if (l.n > 0) { l.malha.instanceMatrix.needsUpdate = true; l.info.needsUpdate = true; }
    }

    // elo de corrente: anel alongado de verdade, encaixa no próximo
    // a cada 1,0 de distância
    function geoElo(meia, tubo) {
      var H = 0.34, R = 0.26, G = 0.10, pos = [], nor = [], idx = [], total = meia * 2, i, j;
      for (i = 0; i < total; i++) {
        var topo = i < meia;
        var th = topo ? Math.PI * i / (meia - 1) : Math.PI + Math.PI * (i - meia) / (meia - 1);
        var cx = Math.cos(th), sy = Math.sin(th), oy = topo ? H : -H;
        for (j = 0; j < tubo; j++) {
          var f = TAU * j / tubo, a = Math.cos(f), b = Math.sin(f);
          pos.push(cx * (R + G * a), oy + sy * (R + G * a), b * G);
          nor.push(cx * a, sy * a, b);
        }
      }
      for (i = 0; i < total; i++) {
        var ni = (i + 1) % total;
        for (j = 0; j < tubo; j++) {
          var nj = (j + 1) % tubo;
          var A = i * tubo + j, B = ni * tubo + j, D = ni * tubo + nj, E = i * tubo + nj;
          idx.push(A, B, E, B, D, E);
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3));
      g.setIndex(idx);
      return g;
    }
    function geoLasca() {
      var c = new T.ConeGeometry(0.5, 1, 5, 1);
      var g = c.toNonIndexed();
      g.computeVertexNormals();
      c.dispose();
      return g;
    }
    function geoArco() {
      var n = 22, pos = [], uv = [], idx = [], i;
      for (i = 0; i <= n; i++) {
        var u = i / n, a = (u - 0.5) * 2.5, c = Math.cos(a), s = Math.sin(a);
        pos.push(c * 0.58, s * 0.58, 0, c, s, 0);
        uv.push(u, 0, u, 1);
        if (i < n) { var k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2));
      g.setIndex(idx);
      return g;
    }

    var matSolido = material('solido', VERT_SOLIDO, FRAG_SOLIDO, true);
    var matPlano = material('plano', VERT_PLANO, FRAG_PLANO, false, T.DoubleSide);
    matPlano.polygonOffset = true; matPlano.polygonOffsetFactor = -2; matPlano.polygonOffsetUnits = -2;

    var planos = lote(new T.PlaneGeometry(1, 1), matPlano, 28, 2);
    var elos = lote(geoElo(q.meia, q.tubo), matSolido, q.elos, 3);
    var lascas = lote(geoLasca(), matSolido, q.pedras + 48, 3);
    var domos = lote(new T.SphereGeometry(1, 18, 12), material('domo', VERT_SOLIDO, FRAG_DOMO, false), 6, 5);
    var cortes = lote(geoArco(), material('corte', VERT_PLANO, FRAG_CORTE, false, T.DoubleSide), 20, 6);
    var lotes = [planos, elos, lascas, domos, cortes];

    // ---------- partículas ----------
    var PS = 21, maxP = q.particulas, pp = new Float32Array(maxP * PS), np = 0, cursor = 0;
    var geoP = new T.InstancedBufferGeometry();
    geoP.setAttribute('position', new T.BufferAttribute(new Float32Array([
      -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
    geoP.setIndex([0, 1, 2, 0, 2, 3]);
    function attrP(nome, tam) {
      var a = dinamico(new T.InstancedBufferAttribute(new Float32Array(maxP * tam), tam));
      geoP.setAttribute(nome, a);
      return a;
    }
    var aPos = attrP('aPos', 4), aCor = attrP('aCor', 4), aExt = attrP('aExt', 4), aVel = attrP('aVel', 3);
    geoP.instanceCount = 0;
    recursos.push(geoP);
    var malhaP = new T.Mesh(geoP, material('particula', VERT_PART, FRAG_PART, false, T.DoubleSide));
    preparar(malhaP, 7);

    function particula(x, y, z, vx, vy, vz, vida, t0, t1, cel, soma, cor, alfa, atrito, grav, estica) {
      var i;
      if (np < maxP) { i = np++; } else { cursor = (cursor + 1) % maxP; i = cursor; }
      var o = i * PS;
      pp[o] = x; pp[o + 1] = y; pp[o + 2] = z;
      pp[o + 3] = vx; pp[o + 4] = vy; pp[o + 5] = vz;
      pp[o + 6] = vida; pp[o + 7] = vida; pp[o + 8] = t0; pp[o + 9] = t1;
      pp[o + 10] = Math.random() * TAU; pp[o + 11] = acaso(-0.8, 0.8);
      pp[o + 12] = cel; pp[o + 13] = soma;
      pp[o + 14] = cor[0]; pp[o + 15] = cor[1]; pp[o + 16] = cor[2];
      pp[o + 17] = alfa; pp[o + 18] = atrito; pp[o + 19] = grav; pp[o + 20] = estica;
    }
    function atualizarParticulas(dt) {
      var i = 0, o, u, j, k, a, s, f;
      while (i < np) {
        o = i * PS;
        pp[o + 6] -= dt;
        if (pp[o + 6] <= 0) {
          np--;
          if (i < np) { u = np * PS; for (j = 0; j < PS; j++) pp[o + j] = pp[u + j]; }
          continue;
        }
        f = Math.max(0, 1 - pp[o + 18] * dt);
        pp[o + 3] *= f; pp[o + 4] = pp[o + 4] * f + pp[o + 19] * dt; pp[o + 5] *= f;
        pp[o] += pp[o + 3] * dt; pp[o + 1] += pp[o + 4] * dt; pp[o + 2] += pp[o + 5] * dt;
        if (pp[o + 19] < 0 && pp[o + 1] < S.piso + 0.02 && pp[o + 4] < 0) {
          pp[o + 1] = S.piso + 0.02; pp[o + 4] *= -0.35;
        }
        pp[o + 10] += pp[o + 11] * dt;
        k = 1 - pp[o + 6] / pp[o + 7];
        a = pp[o + 17] * (1 - k);
        if (pp[o + 12] > 1.5) a *= Math.min(1, k * 7);
        s = mix(pp[o + 8], pp[o + 9], saida(k));
        var p4 = i * 4, p3 = i * 3;
        aPos.array[p4] = pp[o]; aPos.array[p4 + 1] = pp[o + 1]; aPos.array[p4 + 2] = pp[o + 2]; aPos.array[p4 + 3] = s;
        aCor.array[p4] = pp[o + 14]; aCor.array[p4 + 1] = pp[o + 15]; aCor.array[p4 + 2] = pp[o + 16]; aCor.array[p4 + 3] = pp[o + 13];
        aExt.array[p4] = pp[o + 10]; aExt.array[p4 + 1] = pp[o + 12]; aExt.array[p4 + 2] = a; aExt.array[p4 + 3] = pp[o + 20];
        aVel.array[p3] = pp[o + 3]; aVel.array[p3 + 1] = pp[o + 4]; aVel.array[p3 + 2] = pp[o + 5];
        i++;
      }
      geoP.instanceCount = np;
      malhaP.visible = np > 0;
      if (np > 0) { aPos.needsUpdate = true; aCor.needsUpdate = true; aExt.needsUpdate = true; aVel.needsUpdate = true; }
    }
    function conta(v) { return Math.floor(v * densidade + Math.random()); }

    function faiscas(x, y, z, n, forca, dx, dy, dz) {
      var m = conta(n * q.faisca), i, a, b, r, cor;
      for (i = 0; i < m; i++) {
        a = Math.random() * TAU; b = acaso(-1, 1); r = Math.sqrt(1 - b * b) * forca * acaso(0.3, 0.9);
        cor = Math.random() < 0.45 ? C.fx : (Math.random() < 0.6 ? C.medio : C.claro);
        particula(x, y, z,
          Math.cos(a) * r + (dx || 0) * forca, b * forca * 0.6 + (dy || 0) * forca + forca * 0.2,
          Math.sin(a) * r + (dz || 0) * forca,
          acaso(0.16, 0.40), acaso(0.09, 0.17), 0.02, 1, 0.75, cor, 1, 1.6, -7, 1.8);
      }
    }
    function nevoa(x, y, z, n, esp, tam, vida, vx, vy, vz) {
      var m = conta(n * q.nevoa), i;
      for (i = 0; i < m; i++) {
        particula(x + acaso(-esp, esp), y + acaso(-0.3, 0.5) * esp, z + acaso(-esp, esp),
          (vx || 0) + acaso(-0.5, 0.5), (vy || 0) + acaso(0.05, 0.4), (vz || 0) + acaso(-0.5, 0.5),
          vida * acaso(0.7, 1.15), tam * 0.5, tam * 1.3, Math.random() < 0.5 ? 2 : 3, 0.2,
          Math.random() < 0.5 ? C.elo : C.profundo, 0.44, 2.2, 0, 0);
      }
    }
    // névoa saindo em roda, rente ao chão
    function nevoaRoda(x, z, n, raio, tam, vida, vel) {
      var m = conta(n * q.nevoa), i, a, c, s;
      for (i = 0; i < m; i++) {
        a = (i + Math.random()) / m * TAU; c = Math.cos(a); s = Math.sin(a);
        particula(x + c * raio, S.piso + acaso(0.08, 0.25), z + s * raio, c * vel, acaso(0.1, 0.5), s * vel,
          vida * acaso(0.7, 1.15), tam * 0.5, tam * 1.4, i % 2 ? 2 : 3, 0.18, i % 2 ? C.elo : C.profundo, 0.46, 2.6, 0, 0);
      }
    }
    function clarao(x, y, z, tam, vida, alfa) {
      particula(x, y, z, 0, 0, 0, vida, tam, tam * 1.25, 0, 0.85, C.fx, alfa * 0.8, 0, 0, 0);
      particula(x, y, z, 0, 0, 0, vida * 0.65, tam * 0.45, tam * 0.3, 0, 1, C.claro, alfa * 0.75, 0, 0, 0);
    }

    // ---------- rastro das garras ----------
    var NF = 3, NP = 12, VIDA_FITA = 0.12, fitas = [];
    var geoF = new T.BufferGeometry();
    var fPos = dinamico(new T.BufferAttribute(new Float32Array(NF * NP * 6), 3));
    var fInf = dinamico(new T.BufferAttribute(new Float32Array(NF * NP * 4), 2));
    (function () {
      var idx = [], f, i, k;
      for (f = 0; f < NF; f++) {
        fitas.push({ p: new Float32Array(NP * 4), n: 0, emite: false, x: 0, y: 0, z: 0, larg: 0.1 });
        for (i = 0; i < NP - 1; i++) {
          k = (f * NP + i) * 2;
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      geoF.setAttribute('position', fPos);
      geoF.setAttribute('aFita', fInf);
      geoF.setIndex(idx);
    })();
    recursos.push(geoF);
    var malhaF = new T.Mesh(geoF, material('fita', VERT_FITA, FRAG_FITA, false, T.DoubleSide));
    preparar(malhaF, 6);

    function fita(id, v, larg) {
      var f = fitas[id];
      f.emite = true; f.x = v.x; f.y = v.y; f.z = v.z; f.larg = larg;
    }
    function atualizarFitas(dt) {
      var algum = false, f, id, i, o, d;
      for (id = 0; id < NF; id++) {
        f = fitas[id];
        for (i = 0; i < f.n; i++) f.p[i * 4 + 3] += dt;
        while (f.n > 0 && f.p[(f.n - 1) * 4 + 3] > VIDA_FITA) f.n--;
        if (f.emite) {
          if (f.n > 0) {
            d = Math.abs(f.x - f.p[0]) + Math.abs(f.y - f.p[1]) + Math.abs(f.z - f.p[2]);
            if (d > 1.4) f.n = 0; // salto grande: não esticar o rastro
          }
          for (i = Math.min(f.n, NP - 1) * 4 - 1; i >= 0; i--) f.p[i + 4] = f.p[i];
          f.p[0] = f.x; f.p[1] = f.y; f.p[2] = f.z; f.p[3] = 0;
          f.n = Math.min(f.n + 1, NP);
          f.emite = false;
        }
        for (i = 0; i < NP; i++) {
          o = Math.min(i, Math.max(f.n - 1, 0)) * 4;
          var x = f.p[o], y = f.p[o + 1], z = f.p[o + 2], idade = f.p[o + 3];
          var wx = 0, wy = 0, wz = 0;
          if (f.n > 1 && i < f.n) {
            algum = true;
            var a = Math.max(i - 1, 0) * 4, b = Math.min(i + 1, f.n - 1) * 4;
            var tx = f.p[a] - f.p[b], ty = f.p[a + 1] - f.p[b + 1], tz = f.p[a + 2] - f.p[b + 2];
            var cx = cam.x - x, cy = cam.y - y, cz = cam.z - z;
            wx = ty * cz - tz * cy; wy = tz * cx - tx * cz; wz = tx * cy - ty * cx;
            var l = Math.sqrt(wx * wx + wy * wy + wz * wz);
            var g = l > 1e-6 ? f.larg * 0.5 * (1 - i / f.n) / l : 0;
            wx *= g; wy *= g; wz *= g;
          }
          var v = (id * NP + i) * 6, w = (id * NP + i) * 4, k = lim(Math.max(idade / VIDA_FITA, i / NP), 0, 1);
          fPos.array[v] = x + wx; fPos.array[v + 1] = y + wy; fPos.array[v + 2] = z + wz;
          fPos.array[v + 3] = x - wx; fPos.array[v + 4] = y - wy; fPos.array[v + 5] = z - wz;
          fInf.array[w] = k; fInf.array[w + 1] = 1; fInf.array[w + 2] = k; fInf.array[w + 3] = -1;
        }
      }
      malhaF.visible = algum;
      if (algum) { fPos.needsUpdate = true; fInf.needsUpdate = true; }
    }

    // ============================================================
    // ESTADO RECEBIDO DO JOGO (só leitura)
    // ============================================================
    var S = {
      px: 0, py: 0, pz: 0, vx: 0, vz: 0, dx: 1, dz: 0, piso: num(opts.pisoY, 0), leu: false,
      temO: false, ox: 1.5, oy: 0, oz: 0, oh: 1.75,
      modelo: null, modeloO: null, ancoraFn: null,
      tempoGolpe: null, ponta: null,
      hp: null, hpMax: YMERIS.hp, emLuta: true, nocauteada: false
    };
    var cam = { x: 0, y: 1.5, z: 6, rx: 1, ry: 0, rz: 0, ux: 0, uy: 1, uz: 0 };

    function lerEstado(e, dt) {
      if (!e) { S.tempoGolpe = null; S.ponta = null; return; }
      var p = e.pos || e.posicao, o = e.oponente, op, f = e.frente, x, z, l;
      if (p) {
        x = num(p.x, S.px); z = num(p.z, S.pz);
        if (S.leu && dt > 0) { S.vx = (x - S.px) / dt; S.vz = (z - S.pz) / dt; }
        S.px = x; S.py = num(p.y, S.py); S.pz = z; S.leu = true;
      }
      S.piso = num(e.pisoY, num(opts.pisoY, 0));
      S.modelo = e.modelo || null;
      S.ancoraFn = typeof e.ancora === 'function' ? e.ancora : null;
      op = o && (o.pos || o.posicao || o.position);
      S.temO = !!op;
      if (op) {
        S.ox = num(op.x, S.ox); S.oy = num(op.y, S.oy); S.oz = num(op.z, S.oz);
        S.oh = num(o.altura, 1.75); S.modeloO = o.modelo || null;
      }
      if (f && typeof f === 'object') { x = num(f.x, 0); z = num(f.z, 0); }
      else if (typeof f === 'number' && f !== 0) { x = f > 0 ? 1 : -1; z = 0; }
      else if (op) { x = S.ox - S.px; z = S.oz - S.pz; }
      else { x = S.dx; z = S.dz; }
      l = Math.sqrt(x * x + z * z);
      if (l > 0.001) { S.dx = x / l; S.dz = z / l; }
      if (!op) { S.ox = S.px + S.dx * 1.5; S.oy = S.piso; S.oz = S.pz + S.dz * 1.5; }
      S.tempoGolpe = (typeof e.tempoGolpe === 'number' && isFinite(e.tempoGolpe)) ? e.tempoGolpe : null;
      S.ponta = (typeof e.pontaCorrente === 'number' && isFinite(e.pontaCorrente)) ? e.pontaCorrente : null;
      S.hp = (typeof e.hp === 'number' && isFinite(e.hp)) ? e.hp : null;
      S.hpMax = num(e.hpMax, YMERIS.hp);
      S.emLuta = e.emLuta !== false;
      S.nocauteada = !!e.nocauteada;
    }
    function lerCamera(e) {
      var c = (e && e.camera) || opts.camera, m = c && c.matrixWorld && c.matrixWorld.elements;
      if (!m) return;
      cam.rx = m[0]; cam.ry = m[1]; cam.rz = m[2];
      cam.ux = m[4]; cam.uy = m[5]; cam.uz = m[6];
      cam.x = m[12]; cam.y = m[13]; cam.z = m[14];
    }

    // ---------- ossos do modelo (rig Mixamo) ----------
    var OSSOS = {
      handR: /RightHand(_\d+)?$/i, handL: /LeftHand(_\d+)?$/i, footR: /RightFoot(_\d+)?$/i,
      foreArmR: /RightForeArm(_\d+)?$/i, neck: /Neck(_\d+)?$/i, hips: /Hips(_\d+)?$/i, tail: /(tail|cauda)/i
    };
    // posição aproximada se o modelo não for informado: frente, altura, lado
    var ESTIMADO = {
      handR: [0.38, 0.98, 0.16], handL: [0.38, 0.98, -0.16], footR: [0.15, 0.08, 0.10],
      foreArmR: [0.18, 1.06, 0.20], neck: [0, 1.32, 0], hips: [0, 0.85, 0], tail: [-0.42, 0.50, 0]
    };
    var cacheY = { modelo: null, ossos: {}, achou: false, prox: 0 };
    var cacheO = { modelo: null, ossos: {}, achou: false, prox: 0 };
    function ossosDe(cache, modelo) {
      if (!modelo || typeof modelo.traverse !== 'function') return null;
      if (cache.modelo === modelo && (cache.achou || tempo < cache.prox)) return cache.ossos;
      cache.modelo = modelo; cache.ossos = {}; cache.achou = false; cache.prox = tempo + 1;
      modelo.traverse(function (no) {
        var nome = no.name || '', k;
        if (!nome || no.isMesh) return;
        for (k in OSSOS) {
          if (OSSOS[k].test(nome) && (k === 'tail' || !cache.ossos[k])) { cache.ossos[k] = no; cache.achou = true; }
        }
      });
      return cache.ossos;
    }
    function valido(v) { return isFinite(v.x) && isFinite(v.y) && isFinite(v.z); }
    // devolve true quando a posição veio do corpo de verdade
    function ancora(nome, out) {
      var os, e;
      if (S.ancoraFn && S.ancoraFn(nome, out) && valido(out)) return true;
      os = ossosDe(cacheY, S.modelo);
      if (os && os[nome]) { os[nome].getWorldPosition(out); if (valido(out)) return true; }
      e = ESTIMADO[nome] || ESTIMADO.hips;
      out.set(S.px + S.dx * e[0] - S.dz * e[2], S.py + e[1], S.pz + S.dz * e[0] + S.dx * e[2]);
      return false;
    }
    function pescocoOponente(out) {
      var os = ossosDe(cacheO, S.modeloO);
      if (os && os.neck) { os.neck.getWorldPosition(out); if (valido(out)) return; }
      out.set(S.ox, S.oy + S.oh * 0.84, S.oz);
    }
    function centroOponente(out) {
      var os = ossosDe(cacheO, S.modeloO);
      if (os && os.hips) {
        os.hips.getWorldPosition(out);
        if (valido(out)) { out.y += S.oh * 0.10; return; }
      }
      out.set(S.ox, S.oy + S.oh * 0.62, S.oz);
    }
    var V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3();

    // ============================================================
    // DESENHO: correntes, garras, planos, cortes
    // Tudo é redesenhado a cada quadro. Golpe acabou, nada fica
    // parado no ar.
    // ============================================================
    var B = [1, 0, 0, 0, 0, 1];
    function base(dx, dy, dz) { // dois eixos perpendiculares a uma direção
      var x, y, z, l;
      if (Math.abs(dy) < 0.9) { x = dz; y = 0; z = -dx; } else { x = 0; y = -dz; z = dy; }
      l = Math.sqrt(x * x + y * y + z * z) || 1;
      x /= l; y /= l; z /= l;
      B[0] = x; B[1] = y; B[2] = z;
      B[3] = y * dz - z * dy; B[4] = z * dx - x * dz; B[5] = x * dy - y * dx;
    }

    function eloEntre(x0, y0, z0, x1, y1, z1, rx, ry, rz, ang, larg, tom, brilho, alfa, semente) {
      var tx = x1 - x0, ty = y1 - y0, tz = z1 - z0, len = Math.sqrt(tx * tx + ty * ty + tz * tz);
      if (len < 1e-5) return;
      tx /= len; ty /= len; tz /= len;
      var d = rx * tx + ry * ty + rz * tz, sx = rx - tx * d, sy = ry - ty * d, sz = rz - tz * d;
      var l = Math.sqrt(sx * sx + sy * sy + sz * sz);
      if (l < 1e-4) { base(tx, ty, tz); sx = B[0]; sy = B[1]; sz = B[2]; l = 1; }
      sx /= l; sy /= l; sz /= l;
      var ux = sy * tz - sz * ty, uy = sz * tx - sx * tz, uz = sx * ty - sy * tx;
      var c = Math.cos(ang), s = Math.sin(ang), w = Math.max(larg, len * 0.85);
      var X = sx * c + ux * s, Y = sy * c + uy * s, Z = sz * c + uz * s;
      por(elos, X * w, Y * w, Z * w, tx * len, ty * len, tz * len,
        (Y * tz - Z * ty) * w, (Z * tx - X * tz) * w, (X * ty - Y * tx) * w,
        (x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5, tom, brilho, alfa, semente);
    }

    var K = {}, P = [0, 0, 0];
    function pontoCurva(s) {
      var env = Math.sin(Math.PI * lim(s, 0, 1)) * K.onda, w = s * K.freq + K.fase;
      var a = env * Math.sin(w), b = env * 0.6 * Math.cos(w);
      P[0] = K.ax + K.dx * s + K.sx * a + K.ux * b;
      P[1] = K.ay + K.dy * s + K.sy * a + K.uy * b - K.barriga * 4 * s * (1 - s);
      P[2] = K.az + K.dz * s + K.sz * a + K.uz * b;
    }
    var vivas = [], nVivas = 0;

    // corrente de A (nasce) até B (ponta). Os elos têm tamanho fixo
    // e saem da origem, sem esticar.
    function corrente(ax, ay, az, bx, by, bz, o) {
      var dx = bx - ax, dy = by - ay, dz = bz - az, dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      var alfa = o.alfa === undefined ? 1 : o.alfa;
      if (!(dist > 0.03) || alfa < 0.02) return;
      var passo = (o.passo || 0.1) * q.passo, teto = Math.ceil((o.teto || 40) * q.teto);
      if (dist / passo > teto) passo = dist / teto;
      base(dx / dist, dy / dist, dz / dist);
      var sx = B[0], sy = B[1], sz = B[2];
      K.ax = ax; K.ay = ay; K.az = az; K.dx = dx; K.dy = dy; K.dz = dz;
      K.sx = sx; K.sy = sy; K.sz = sz; K.ux = B[3]; K.uy = B[4]; K.uz = B[5];
      K.onda = o.onda || 0; K.freq = o.freq || 9; K.fase = o.fase || 0; K.barriga = o.barriga || 0;
      var ps = passo / dist, n = Math.ceil(dist / passo), i, x1, y1, z1, s0, pulso;
      pontoCurva(1); x1 = P[0]; y1 = P[1]; z1 = P[2];
      for (i = 0; i < n; i++) {
        s0 = 1 - (i + 1) * ps;
        if (s0 + ps * 0.5 < 0) break;
        pontoCurva(s0);
        pulso = Math.max(0, Math.sin(i * 0.38 - tempo * 14));
        eloEntre(P[0], P[1], P[2], x1, y1, z1, sx, sy, sz,
          (i % 2) * Math.PI / 2 + (o.giro || 0) + Math.sin(i * 1.7 + K.fase) * 0.14,
          passo, i % 2 ? 0.95 : 0.25, (o.brilho === undefined ? 0.35 : o.brilho) + pulso * pulso * 0.6, alfa, (i % 7) / 7);
        x1 = P[0]; y1 = P[1]; z1 = P[2];
      }
      if (nVivas < 16) {
        var r = vivas[nVivas] || (vivas[nVivas] = [0, 0, 0, 0, 0, 0, 0, 0]);
        r[0] = ax; r[1] = ay; r[2] = az; r[3] = bx; r[4] = by; r[5] = bz; r[6] = o.passo || 0.1; r[7] = alfa;
        nVivas++;
      }
    }

    // corrente fechada em volta do corpo ou do pescoço
    function anelCorrente(cx, cy, cz, raio, passo, giro, incX, incZ, alfa, brilho) {
      var n = Math.max(6, Math.round(TAU * raio / (passo * q.passo))), i;
      if (n % 2) n++;
      var ux = Math.cos(incZ), uy = Math.sin(incZ), vy = Math.sin(incX), vz = Math.cos(incX);
      var a, c, s, x0, y0, z0, x1, y1, z1;
      for (i = 0; i <= n; i++) {
        a = i / n * TAU + giro; c = Math.cos(a); s = Math.sin(a);
        x1 = cx + ux * c * raio; y1 = cy + (uy * c + vy * s) * raio; z1 = cz + vz * s * raio;
        if (i > 0) {
          eloEntre(x0, y0, z0, x1, y1, z1, ux * c, uy * c + vy * s, vz * s,
            (i % 2) * Math.PI / 2, passo * q.passo, i % 2 ? 0.95 : 0.25, brilho, alfa, (i % 5) / 5);
        }
        x0 = x1; y0 = y1; z0 = z1;
      }
    }

    function espeto(x, y, z, dx, dy, dz, larg, alt, tom, brilho, alfa) {
      base(dx, dy, dz);
      por(lascas, B[0] * larg, B[1] * larg, B[2] * larg, dx * alt, dy * alt, dz * alt,
        B[3] * larg, B[4] * larg, B[5] * larg,
        x + dx * alt * 0.5, y + dy * alt * 0.5, z + dz * alt * 0.5, tom, brilho, alfa, 0.5);
    }
    // ponta da corrente em garra de caçadora
    function pontaGarra(x, y, z, dx, dy, dz, tam, alfa) {
      var l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, i, a, c, s, rx, ry, rz, ex, ey, ez;
      dx /= l; dy /= l; dz /= l;
      base(dx, dy, dz);
      var b0 = B[0], b1 = B[1], b2 = B[2], b3 = B[3], b4 = B[4], b5 = B[5];
      for (i = 0; i < 3; i++) {
        a = i / 3 * TAU + tempo * 9; c = Math.cos(a); s = Math.sin(a);
        rx = b0 * c + b3 * s; ry = b1 * c + b4 * s; rz = b2 * c + b5 * s;
        ex = dx * 0.94 - rx * 0.34; ey = dy * 0.94 - ry * 0.34; ez = dz * 0.94 - rz * 0.34;
        espeto(x + rx * tam * 0.36, y + ry * tam * 0.36, z + rz * tam * 0.36, ex, ey, ez, tam * 0.26, tam, 1, 1, alfa);
      }
    }

    // planos: no chão, de frente pra câmera, em pé
    function planoChao(x, y, z, raio, modo, k, alfa, semente) {
      por(planos, raio * 2, 0, 0, 0, 0, -raio * 2, 0, 1, 0, x, y, z, k, modo, alfa, semente);
    }
    function placa(x, y, z, w, h, modo, k, alfa, semente) {
      por(planos, cam.rx * w, cam.ry * w, cam.rz * w, cam.ux * h, cam.uy * h, cam.uz * h, 0, 0, 1, x, y, z, k, modo, alfa, semente);
    }
    function coluna(x, y, z, w, h, k, alfa) {
      var l = Math.sqrt(cam.rx * cam.rx + cam.rz * cam.rz) || 1;
      por(planos, cam.rx / l * w, 0, cam.rz / l * w, 0, h, 0, 0, 0, 1, x, y + h * 0.5, z, k, 4, alfa, 0);
    }
    function anelInclinado(x, y, z, raio, inc, giro, alfa) {
      var c = Math.cos(giro), s = Math.sin(giro), t = Math.sin(inc), u = Math.cos(inc), r = raio * 2;
      por(planos, c * r, t * s * r, s * r * u, -s * r, t * c * r, c * r * u, 0, 1, 0, x, y, z, 0.5, 2, alfa, 0);
    }

    // ============================================================
    // EFEITOS SOLTOS (todos têm fim)
    // ============================================================
    var efeitos = [];
    function adicionar(dur, fn) {
      if (efeitos.length >= 44) efeitos.shift();
      efeitos.push({ t: 0, dur: dur, fn: fn });
    }

    function corte(x, y, z, dx, dz, inc, raio, dur, faixas, alfa, inverte) {
      var sn = Math.sin(inc), cs = Math.cos(inc) * (inverte ? -1 : 1), sem = Math.random();
      if (inverte) sn = -sn;
      adicionar(dur, function (t, k) {
        var r = raio * (0.92 + 0.08 * k);
        por(cortes, dx * r, 0, dz * r, -dz * sn * r, cs * r, dx * sn * r, 0, 0, 1, x, y, z, saida(k), faixas, alfa, sem);
      });
    }
    // corte que passa por cima do ponto atingido
    function corteEm(x, y, z, inc, raio, dur, faixas, alfa, inverte) {
      corte(x - S.dx * raio * 0.8, y, z - S.dz * raio * 0.8, S.dx, S.dz, inc, raio, dur, faixas, alfa, inverte);
    }
    function ondaChao(x, z, raio, dur, alfa) {
      var sem = Math.random(), y = S.piso + 0.035;
      adicionar(dur, function (t, k) { planoChao(x, y, z, raio, 1, saida(k), alfa, sem); });
    }
    function ondaFrente(x, y, z, raio, dur, alfa) {
      var sem = Math.random();
      adicionar(dur, function (t, k) { placa(x, y, z, raio * 2, raio * 2, 1, saida(k), alfa, sem); });
    }
    function domo(x, y, z, raio, dur, alfa) {
      var sem = Math.random();
      adicionar(dur, function (t, k) {
        var r = raio * (0.25 + 0.75 * saida(k));
        por(domos, r, 0, 0, 0, r, 0, 0, 0, r, x, y, z, k, 0, alfa, sem);
      });
    }

    // lascas de chão que voam e caem
    var pedras = [];
    function soltarPedras(x, z, n, forca, raio) {
      var m = conta(n), i, a, r;
      for (i = 0; i < m; i++) {
        if (pedras.length >= q.pedras) pedras.shift();
        a = Math.random() * TAU; r = Math.random() * raio;
        pedras.push({
          x: x + Math.cos(a) * r, y: S.piso + 0.05, z: z + Math.sin(a) * r,
          vx: Math.cos(a) * forca * acaso(0.3, 0.8), vy: forca * acaso(0.7, 1.3), vz: Math.sin(a) * forca * acaso(0.3, 0.8),
          a: Math.random() * TAU, b: Math.random() * TAU, va: acaso(-9, 9), t: acaso(0.05, 0.13), vida: acaso(0.5, 0.9)
        });
      }
    }
    function atualizarPedras(dt) {
      var i, j = 0, p, ca, sa, cb, sb, s, f;
      for (i = 0; i < pedras.length; i++) {
        p = pedras[i];
        p.vida -= dt; p.vy -= 11 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        p.a += p.va * dt; p.b += p.va * 0.7 * dt;
        if (p.y < S.piso && p.vy < 0) p.vida = 0;
        if (p.vida <= 0) continue;
        pedras[j++] = p;
        ca = Math.cos(p.a); sa = Math.sin(p.a); cb = Math.cos(p.b); sb = Math.sin(p.b);
        s = p.t; f = Math.min(1, p.vida * 6);
        por(lascas, ca * s, 0, sa * s, sa * sb * s * 1.6, cb * s * 1.6, -ca * sb * s * 1.6,
          -sa * cb * s, sb * s, ca * cb * s, p.x, p.y, p.z, 0.1, 0.35, f, 0.3);
      }
      pedras.length = j;
    }

    function cratera(x, z, raio, vida, espetos) {
      var sem = Math.random(), y = S.piso + 0.02, n = Math.round(espetos * (q.teto < 0.8 ? 0.6 : 1));
      adicionar(vida, function (t, k) {
        var some = 1 - suave(faixa(k, 0.62, 1)), i, a, h, sobe, c, s, inc;
        planoChao(x, y, z, raio, 0, k, some, sem);
        sobe = saida(faixa(t, 0, 0.09)) * (1 - suave(faixa(k, 0.45, 0.85)));
        if (sobe < 0.03) return;
        for (i = 0; i < n; i++) {
          a = (i + sem) / n * TAU + Math.sin(i * 5.1 + sem * 9) * 0.25;
          h = raio * (0.16 + 0.14 * Math.abs(Math.sin(i * 3.7 + sem * 20))) * sobe;
          c = Math.cos(a); s = Math.sin(a); inc = 0.55;
          espeto(x + c * raio * 0.56, y - 0.03, z + s * raio * 0.56,
            c * Math.sin(inc), Math.cos(inc), s * Math.sin(inc), raio * 0.15, h, 0.05, 0.25, 1);
        }
      });
      ondaChao(x, z, raio * 1.7, 0.34, 0.85);
      soltarPedras(x, z, raio * 7, 2.6 + raio, raio * 0.4);
      nevoaRoda(x, z, 6 + raio * 5, raio * 0.4, 0.55 + raio * 0.35, 0.75, 1.6 + raio);
      faiscas(x, S.piso + 0.12, z, 10 + raio * 8, 3.2 + raio, 0, 0.5, 0);
    }

    function explosao(x, y, z, esc) {
      clarao(x, y, z, 2.6 * esc, 0.26, 0.9);
      domo(x, y, z, 1.5 * esc, 0.42, 0.95);
      domo(x, y, z, 0.95 * esc, 0.30, 0.8);
      cratera(x, z, 1.45 * esc, 1.7, 11);
      ondaChao(x, z, 3.1 * esc, 0.5, 0.7);
      adicionar(0.5, function (t, k) { coluna(x, S.piso, z, 1.5 * esc * (1 - k * 0.5), 4.2 * esc, k, 0.85); });
      faiscas(x, y, z, 34 * esc, 6.5, 0, 0.35, 0);
      nevoa(x, y, z, 10 * esc, 0.5 * esc, 1.3 * esc, 0.95, 0, 0.6, 0);
    }

    function impacto(x, y, z, f, faixas) {
      clarao(x, y, z, 0.75 + 0.6 * f, 0.14, 0.85);
      faiscas(x, y, z, 8 + 12 * f, 3 + 2.4 * f, S.dx * 0.5, 0.15, S.dz * 0.5);
      ondaFrente(x, y, z, 0.45 + 0.4 * f, 0.18, 0.75);
      corteEm(x, y, z, acaso(-0.7, 0.7), 0.55 + 0.25 * f, 0.15, faixas, 0.9, Math.random() < 0.5);
    }

    // correntes soltas: afrouxam, recolhem e somem em 0,16 s
    function soltarCorrentes() {
      var c = [], i;
      for (i = 0; i < nVivas; i++) c.push(vivas[i].slice());
      nVivas = 0;
      if (!c.length) return;
      adicionar(0.16, function (t, k) {
        for (var j = 0; j < c.length; j++) {
          var r = c[j], e = k * 0.7;
          corrente(r[0], r[1], r[2], mix(r[3], r[0], e), mix(r[4], r[1], e), mix(r[5], r[2], e),
            { passo: r[6], teto: 18, onda: 0.07, fase: tempo * 20 + j, alfa: r[7] * (1 - k), brilho: 0.8 });
        }
      });
    }

    // ============================================================
    // GOLPES
    // ============================================================
    var golpe = null;
    function uma(g, marca, cond) { // verdadeiro só na primeira vez
      if (!cond || g.marcas[marca]) return false;
      g.marcas[marca] = true;
      return true;
    }
    function rastroGarra(nome, id, larg) {
      if (ancora(nome, V1)) fita(id, V1, larg);
      return V1;
    }
    function naJanela(u, d) { return u >= d.a0 - 0.08 && u <= d.a1 + 0.04; }

    // correntes prendendo a presa de vários lados
    function prisao(t, n, chega, alfa) {
      var i, a, k, x0, y0, z0, x1, y1, z1, lx, lz, alto;
      centroOponente(V3);
      for (i = 0; i < n; i++) {
        a = i / n * TAU + 0.35;
        k = saida(faixa(t, i * 0.03, i * 0.03 + chega));
        if (k <= 0) continue;
        lx = S.dx * Math.cos(a) - S.dz * Math.sin(a) * 0.55;
        lz = S.dz * Math.cos(a) + S.dx * Math.sin(a) * 0.55;
        alto = i % 2 === 1;
        x0 = V3.x + lx * 2.5; z0 = V3.z + lz * 2.5; y0 = S.piso + (alto ? 2.55 : 0.02);
        x1 = V3.x + lx * 0.17; z1 = V3.z + lz * 0.17; y1 = V3.y + (alto ? 0.24 : -0.22) + (i % 3) * 0.06;
        corrente(x0, y0, z0, mix(x0, x1, k), mix(y0, y1, k), mix(z0, z1, k),
          { passo: 0.125, teto: 24, onda: k < 1 ? 0.10 : 0.014, fase: tempo * 26 + i * 2, alfa: alfa, brilho: 0.5 });
        if (k < 1) pontaGarra(mix(x0, x1, k), mix(y0, y1, k), mix(z0, z1, k), -lx, alto ? -0.8 : 0.4, -lz, 0.2, alfa);
      }
      if (t > chega) {
        anelCorrente(V3.x, V3.y + 0.12, V3.z, 0.30, 0.10, tempo * 1.4, 0.22, 0.12, alfa, 0.7);
        anelCorrente(V3.x, V3.y - 0.20, V3.z, 0.29, 0.10, -tempo * 1.2, -0.20, -0.12, alfa, 0.7);
      }
    }

    // ultimate sem confirmação: correntes chicoteiam o vazio e recolhem
    function ultimateNoVazio(t, reach) {
      var ida = saida(faixa(t, 0, 0.18)), volta = suave(faixa(t, 0.36, 0.72));
      var ponta = mix(mix(0.5, reach, ida), 0.4, volta), i, lado, x, y, z;
      if (t > 0.72) return;
      for (i = 0; i < 4; i++) {
        lado = (i - 1.5) * 0.16;
        ancora(i % 2 ? 'handR' : 'handL', V1);
        x = S.px + S.dx * ponta - S.dz * lado * ponta * 0.45;
        z = S.pz + S.dz * ponta + S.dx * lado * ponta * 0.45;
        y = mix(V1.y, S.piso + 0.08, faixa(t, 0.10, 0.34));
        corrente(V1.x, V1.y, V1.z, x, y, z,
          { passo: 0.12, teto: 42, onda: 0.12, fase: tempo * 18 + i, alfa: 1 - faixa(t, 0.6, 0.72), brilho: 0.4 });
        if (volta < 0.5) pontaGarra(x, y, z, S.dx, -0.3, S.dz, 0.2, 1 - volta);
      }
    }

    var bas = YMERIS.basicos, esp = YMERIS.especiais, ult = YMERIS.ultimates;

    var GOLPES = {
      // ---------- básicos ----------
      leve: { dur: bas.leve.dur, desenhar: function (g, u, t, dt) {
        var d = bas.leve;
        if (naJanela(u, d)) { var v = rastroGarra('handR', 0, d.trailW); faiscas(v.x, v.y, v.z, 38 * dt, 1.8, S.dx * 0.3, 0, S.dz * 0.3); }
        if (uma(g, 'corte', u >= d.a0 - 0.04)) {
          corte(S.px + S.dx * 0.3, S.py + 1.06, S.pz + S.dz * 0.3, S.dx, S.dz, 0.55, d.reach - 0.3, 0.17, 3, 0.95, true);
        }
      } },
      medio: { dur: bas.medio.dur, desenhar: function (g, u, t, dt) {
        var d = bas.medio, k = faixa(u, d.a0 - 0.06, d.a1), a, x, y, z, al;
        if (u < d.a0 - 0.06 || u > d.a1 + 0.14) return;
        a = mix(-1.15, 1.2, suave(k)); al = 1 - faixa(u, d.a1, d.a1 + 0.14);
        ancora('handR', V1);
        x = S.px + S.dx * (0.35 + (d.reach - 0.35) * Math.cos(a));
        z = S.pz + S.dz * (0.35 + (d.reach - 0.35) * Math.cos(a));
        y = S.py + 1.0 + Math.sin(a) * 0.95;
        corrente(V1.x, V1.y, V1.z, x, y, z, { passo: 0.085, teto: 24, barriga: 0.16 * (1 - k), onda: 0.04, fase: tempo * 16, alfa: al, brilho: 0.6 });
        pontaGarra(x, y, z, S.dx * Math.cos(a), Math.sin(a) + 0.3, S.dz * Math.cos(a), 0.16, al);
        faiscas(x, y, z, 45 * dt, 1.6, 0, 0.5, 0);
        if (uma(g, 'arco', u >= d.a0)) {
          corte(S.px + S.dx * 0.25, S.py + 1.0, S.pz + S.dz * 0.25, S.dx, S.dz, 0.12, d.reach - 0.25, 0.20, 1, 0.8, false);
        }
      } },
      pesado: { dur: bas.pesado.dur, desenhar: function (g, u, t, dt) {
        var d = bas.pesado, x, z;
        if (naJanela(u, d)) { rastroGarra('handR', 0, d.trailW); rastroGarra('handL', 1, d.trailW); }
        if (uma(g, 'corte', u >= d.a0 - 0.04)) {
          corte(S.px + S.dx * 0.2, S.py + 1.0, S.pz + S.dz * 0.2, S.dx, S.dz, 0.32, d.reach - 0.2, 0.20, 3, 1, true);
          corte(S.px + S.dx * 0.2, S.py + 1.0, S.pz + S.dz * 0.2, S.dx, S.dz, -0.32, d.reach - 0.2, 0.20, 3, 1, true);
        }
        if (uma(g, 'chao', u >= AJUSTE_VISUAL.pesado.crateraU)) {
          x = S.px + S.dx * 0.85; z = S.pz + S.dz * 0.85;
          cratera(x, z, 0.72, 0.95, 7); clarao(x, S.piso + 0.2, z, 1.1, 0.16, 0.8);
        }
      } },
      baixo: { dur: bas.baixo.dur, desenhar: function (g, u, t, dt) {
        var d = bas.baixo, a;
        if (naJanela(u, d)) {
          if (ancora('tail', V1)) fita(0, V1, d.trailW);
          a = mix(-1.2, 1.2, faixa(u, d.a0, d.a1));
          faiscas(S.px + (S.dx * Math.cos(a) - S.dz * Math.sin(a)) * 1.25, S.piso + 0.05,
            S.pz + (S.dz * Math.cos(a) + S.dx * Math.sin(a)) * 1.25, 80 * dt, 1.7, 0, 0.4, 0);
        }
        if (uma(g, 'corte', u >= d.a0 - 0.04)) {
          corte(S.px, S.py + 0.14, S.pz, S.dx, S.dz, Math.PI / 2, d.reach, 0.20, 1, 0.95, false);
          nevoa(S.px + S.dx * 0.7, S.piso + 0.1, S.pz + S.dz * 0.7, 3, 0.4, 0.5, 0.35, S.dx, 0, S.dz);
        }
      } },
      aereo: { dur: bas.aereo.dur, desenhar: function (g, u, t, dt) {
        var d = bas.aereo;
        if (naJanela(u, d)) {
          rastroGarra('handR', 0, d.trailW); rastroGarra('handL', 1, d.trailW);
          faiscas(V1.x, V1.y, V1.z, 40 * dt, 1.6, -S.dx * 0.3, 0.3, -S.dz * 0.3);
        }
        if (uma(g, 'corte', u >= d.a0)) {
          corte(S.px + S.dx * 0.2, S.py + 0.85, S.pz + S.dz * 0.2, S.dx, S.dz, 0.25, d.reach - 0.2, 0.20, 3, 1, true);
        }
      } },
      chute: { dur: bas.chute.dur, desenhar: function (g, u, t, dt) {
        var d = bas.chute;
        if (naJanela(u, d)) { var v = rastroGarra('footR', 0, d.trailW); faiscas(v.x, v.y, v.z, 40 * dt, 1.7, S.dx * 0.3, 0.1, S.dz * 0.3); }
        if (uma(g, 'corte', u >= d.a0 - 0.02)) {
          corte(S.px + S.dx * 0.2, S.py + 0.85, S.pz + S.dz * 0.2, S.dx, S.dz, 0.9, d.reach - 0.2, 0.18, 1, 0.95, false);
        }
      } },

      // ---------- dash ----------
      dash: { dur: YMERIS.dash.durBase, desenhar: function (g, u, t, dt) {
        var v = Math.sqrt(S.vx * S.vx + S.vz * S.vz), s = num(g.dados.direcao, 1) < 0 ? -1 : 1, mx = S.dx * s, mz = S.dz * s;
        if (v > 0.5) { mx = S.vx / v; mz = S.vz / v; }
        if (uma(g, 'saida', true)) {
          ondaChao(S.px, S.pz, 0.7, 0.22, 0.6);
          nevoa(S.px, S.piso + 0.15, S.pz, 4, 0.2, 0.6, 0.32, -mx * 1.5, 0, -mz * 1.5);
        }
        rastroGarra('handR', 0, 0.12); rastroGarra('handL', 1, 0.12);
        nevoa(S.px - mx * 0.35, S.piso + 0.3, S.pz - mz * 0.35, 48 * dt, 0.16, 0.55, 0.28, -mx * 1.2, 0, -mz * 1.2);
        faiscas(S.px - mx * 0.2, S.piso + 0.1, S.pz - mz * 0.2, 85 * dt, 2.2, -mx * 0.9, 0.1, -mz * 0.9);
      } },

      // ---------- Purple Chains ----------
      purpleChains: { dur: esp.purpleChains.dur, desenhar: function (g, u, t, dt) {
        var d = esp.purpleChains, a = AJUSTE_VISUAL.purpleChains, min = MARCOS.correntePontaMin, max = MARCOS.correntePontaMax;
        var lado, k, ponta, x, y, z, distO, preso = g.preso !== undefined, onda;
        if (u < d.spawnU) { // carrega: elos girando nos pulsos
          k = suave(u / d.spawnU);
          for (lado = -1; lado <= 1; lado += 2) {
            ancora(lado > 0 ? 'handR' : 'handL', V1);
            anelCorrente(V1.x, V1.y, V1.z, 0.09 + 0.07 * k, 0.06, tempo * 13 * lado, 0.5, 0.4 * lado, k, 0.8);
            faiscas(V1.x, V1.y, V1.z, 22 * dt, 1.3, 0, 0.3, 0);
          }
          return;
        }
        if (uma(g, 'lanca', true)) {
          for (lado = -1; lado <= 1; lado += 2) {
            ancora(lado > 0 ? 'handR' : 'handL', V1);
            clarao(V1.x, V1.y, V1.z, 0.7, 0.13, 0.8);
            faiscas(V1.x, V1.y, V1.z, 7, 3.5, S.dx, 0, S.dz);
          }
          nevoa(S.px + S.dx * 0.5, S.py + 0.95, S.pz + S.dz * 0.5, 4, 0.2, 0.6, 0.35, S.dx * 2, 0, S.dz * 2);
        }
        if (preso) {
          centroOponente(V3);
          distO = Math.sqrt((V3.x - S.px) * (V3.x - S.px) + (V3.z - S.pz) * (V3.z - S.pz));
          ponta = u < d.a1 ? distO : mix(distO, 0.35, suave(faixa(u, d.a1, 0.96)));
        } else if (S.ponta !== null) ponta = S.ponta;
        else if (u < a.idaAteU) ponta = mix(min, max, saida(faixa(u, d.spawnU, a.idaAteU)));
        else ponta = mix(max, 0.35, suave(faixa(u, a.voltaDeU, a.voltaAteU)));
        if (ponta < 0.45) return;
        onda = preso ? 0.016 : (u < a.idaAteU ? 0.07 : 0.13);
        for (lado = -1; lado <= 1; lado += 2) {
          ancora(lado > 0 ? 'handR' : 'handL', V1);
          x = S.px + S.dx * ponta - S.dz * lado * 0.13;
          z = S.pz + S.dz * ponta + S.dx * lado * 0.13;
          y = S.py + 0.95 + lado * 0.05;
          if (preso && u < d.a1) { x = V3.x - S.dz * lado * 0.12; z = V3.z + S.dx * lado * 0.12; y = V3.y + lado * 0.1; }
          corrente(V1.x, V1.y, V1.z, x, y, z,
            { passo: 0.11, teto: 54, onda: onda, freq: 13, fase: lado * tempo * 20, giro: tempo * 7 * lado, brilho: 0.55 });
          if (!preso) {
            pontaGarra(x, y, z, S.dx, 0, S.dz, 0.21, 1);
            faiscas(x, y, z, 34 * dt, 1.8, -S.dx * 0.4, 0.1, -S.dz * 0.4);
          }
        }
        if (preso && u < d.a1) {
          anelCorrente(V3.x, V3.y + 0.12, V3.z, 0.30, 0.095, tempo * 3, 0.2, 0.15, 1, 0.9);
          anelCorrente(V3.x, V3.y - 0.14, V3.z, 0.29, 0.095, -tempo * 3, -0.2, -0.1, 1, 0.9);
          faiscas(V3.x, V3.y, V3.z, 26 * dt, 1.9, -S.dx * 0.4, 0.2, -S.dz * 0.4);
        }
      } },

      // ---------- Fury Leap ----------
      furyLeap: { dur: esp.furyLeap.dur, desenhar: function (g, u, t, dt) {
        var d = esp.furyLeap, alt = S.py - S.piso, x, z;
        if (u < d.spawnU) {
          ancora('handR', V1); faiscas(V1.x, V1.y, V1.z, 18 * dt, 1.2, 0, 0.2, 0);
          ancora('handL', V1); faiscas(V1.x, V1.y, V1.z, 18 * dt, 1.2, 0, 0.2, 0);
          return;
        }
        if (uma(g, 'salto', true)) {
          ondaChao(S.px, S.pz, 1.0, 0.28, 0.7);
          nevoaRoda(S.px, S.pz, 7, 0.2, 0.65, 0.45, 1.7);
          faiscas(S.px, S.piso + 0.1, S.pz, 9, 2.8, 0, 0.6, 0);
        }
        if (alt > 0.25) g.alto = true;
        if (!g.marcas.pouso) {
          rastroGarra('handR', 0, d.trailW + 0.04); rastroGarra('handL', 1, d.trailW + 0.04);
          nevoa(S.px - S.dx * 0.25, S.py + 0.55, S.pz - S.dz * 0.25, 26 * dt, 0.18, 0.65, 0.36, -S.dx * 0.6, 0, -S.dz * 0.6);
          faiscas(V1.x, V1.y, V1.z, 36 * dt, 1.5, -S.dx * 0.4, 0.4, -S.dz * 0.4);
          if (uma(g, 'garras', u >= d.a0)) {
            corte(S.px + S.dx * 0.2, S.py + 0.75, S.pz + S.dz * 0.2, S.dx, S.dz, 0.3, 1.15, 0.22, 3, 1, true);
            corte(S.px + S.dx * 0.2, S.py + 0.75, S.pz + S.dz * 0.2, S.dx, S.dz, -0.3, 1.15, 0.22, 3, 1, true);
          }
        }
        if (uma(g, 'pouso', g.alto ? alt < 0.1 : u >= AJUSTE_VISUAL.furyLeap.pousoU)) {
          x = S.px + S.dx * 0.35; z = S.pz + S.dz * 0.35;
          cratera(x, z, 1.05, 1.25, 9);
          clarao(x, S.piso + 0.25, z, 1.7, 0.2, 0.85);
          domo(x, S.piso, z, 0.85, 0.28, 0.6);
        }
      } },

      // ---------- False Face ----------
      falseFace: { dur: esp.falseFace.dur, desenhar: function (g, u, t, dt) {
        var d = esp.falseFace, o = g.origem, k, i, a, f, al, x, y, z, longe;
        k = faixa(u, 0.03, 0.62);
        if (k > 0 && k < 1) { // a falsa face se mostra, racha e se abre
          al = suave(faixa(u, 0.03, 0.12)) * (1 - suave(faixa(u, 0.50, 0.62)));
          a = Math.sin(tempo * 31) * 0.03;
          placa(o.x + a, o.y + 1.32, o.z, 0.92, 1.12, 3, k, al, 0);
          f = 0.18 + 0.4 * k;
          placa(o.x + cam.rx * f, o.y + 1.30, o.z + cam.rz * f, 0.74, 0.9, 3, k * 0.8, al * 0.34, 0.3);
          placa(o.x - cam.rx * f, o.y + 1.30, o.z - cam.rz * f, 0.74, 0.9, 3, k * 0.8, al * 0.34, 0.6);
        }
        if (uma(g, 'n1', u >= 0.08)) nevoa(o.x, o.y + 0.7, o.z, 6, 0.32, 0.9, 0.55, 0, 0.3, 0);
        if (uma(g, 'some', u >= d.spawnU - 0.05)) {
          nevoa(o.x, o.y + 0.85, o.z, 11, 0.36, 1.05, 0.6, 0, 0.3, 0);
          faiscas(o.x, o.y + 0.9, o.z, 16, 3, 0, 0.2, 0);
          ondaFrente(o.x, o.y + 0.95, o.z, 0.95, 0.24, 0.75);
        }
        if (u > 0.2 && u < 0.56) { // correntes surgindo do nada em volta da ilusão
          f = Math.sin(Math.PI * faixa(u, 0.2, 0.56));
          for (i = 0; i < 4; i++) {
            a = i / 4 * TAU + 0.6 + u * 2.4;
            x = o.x + Math.cos(a) * 0.25; z = o.z + Math.sin(a) * 0.25; y = o.y + 0.45 + i * 0.26;
            corrente(x, y, z, o.x + Math.cos(a + 0.7) * (0.3 + 0.95 * f), y + 0.25 * Math.sin(a * 3), o.z + Math.sin(a + 0.7) * (0.3 + 0.95 * f),
              { passo: 0.085, teto: 13, onda: 0.10, fase: tempo * 17 + i * 2, alfa: f, brilho: 0.7 });
          }
        }
        longe = (S.px - o.x) * (S.px - o.x) + (S.pz - o.z) * (S.pz - o.z) > 0.3;
        if (uma(g, 'volta', (longe && u >= d.spawnU) || u >= d.a0 - 0.02)) {
          nevoa(S.px, S.py + 0.8, S.pz, 8, 0.32, 0.9, 0.45, 0, 0.2, 0);
          faiscas(S.px, S.py + 0.9, S.pz, 12, 2.8, 0, 0.2, 0);
          ondaFrente(S.px, S.py + 0.9, S.pz, 0.8, 0.2, 0.65);
        }
        if (naJanela(u, d)) { rastroGarra('handR', 0, d.trailW); rastroGarra('handL', 1, d.trailW); }
        if (uma(g, 'c1', u >= d.a0 + 0.04)) corte(S.px + S.dx * 0.15, S.py + 1.05, S.pz + S.dz * 0.15, S.dx, S.dz, 0.65, 1.1, 0.19, 3, 1, true);
        if (uma(g, 'c2', u >= d.a0 + 0.14)) corte(S.px + S.dx * 0.15, S.py + 1.0, S.pz + S.dz * 0.15, S.dx, S.dz, -0.65, 1.1, 0.19, 3, 1, false);
      } },

      // ---------- agarrão ----------
      agarrao: { dur: YMERIS.agarrao.dur, desenhar: function (g, u, t, dt) {
        var joga = MARCOS.agarraoJogaEm, puxa = MARCOS.agarraoPuxaAte, k, al;
        ancora('handR', V1); pescocoOponente(V2);
        if (t < joga) {
          k = saida(faixa(t, 0, 0.14));
          corrente(V1.x, V1.y, V1.z, mix(V1.x, V2.x, k), mix(V1.y, V2.y, k), mix(V1.z, V2.z, k),
            { passo: 0.09, teto: 32, onda: t < puxa ? 0.03 : 0.018, fase: tempo * 30, brilho: 0.65 });
          if (k >= 1) {
            anelCorrente(V2.x, V2.y, V2.z, 0.145, 0.062, tempo * 2.5, 0.18, 0.1, 1, 0.95);
            if (uma(g, 'pega', true)) { clarao(V2.x, V2.y, V2.z, 0.8, 0.14, 0.8); faiscas(V2.x, V2.y, V2.z, 10, 2.8, -S.dx * 0.4, 0.2, -S.dz * 0.4); }
          }
          if (t > puxa) {
            centroOponente(V3); al = faixa(t, puxa, puxa + 0.15);
            anelInclinado(V3.x, V3.y + 0.1, V3.z, 0.52, 0.28, tempo * 2.6, al * 0.85);
            anelInclinado(V3.x, V3.y - 0.25, V3.z, 0.46, -0.24, -tempo * 2.2, al * 0.7);
            faiscas(V2.x, V2.y, V2.z, 15 * dt, 1.7, 0, 0.1, 0);
          }
          return;
        }
        if (uma(g, 'chao', true)) {
          soltarCorrentes();
          cratera(S.ox, S.oz, 0.95, 1.2, 8);
          clarao(S.ox, S.piso + 0.3, S.oz, 1.6, 0.2, 0.9);
          corteEm(S.ox, S.piso + 0.65, S.oz, 0.45, 1.05, 0.22, 3, 1, true);
        }
      } },

      // ---------- Fury's Hunt ----------
      furysHunt: {
        durDe: function (g) { return g.confirmado ? ult.furysHunt.cineDur : ult.furysHunt.recoverDur; },
        nocauteEm: ult.furysHunt.cineDur * AJUSTE_VISUAL.furysHunt.finalU,
        desenhar: function (g, u, t, dt) {
          var a = AJUSTE_VISUAL.furysHunt, i, inc;
          if (!g.confirmado) { ultimateNoVazio(t, ult.furysHunt.reach); return; }
          if (u < a.finalU) {
            if (uma(g, 'prende', true)) { nevoaRoda(S.ox, S.oz, 10, 0.9, 1.0, 0.9, -0.7); ondaChao(S.ox, S.oz, 1.8, 0.4, 0.7); }
            prisao(t, 8, 0.32, 1);
            centroOponente(V3);
            i = faixa(t, 0.3, 0.55);
            anelInclinado(V3.x, V3.y + 0.35, V3.z, 0.72, 0.25, tempo * 2.4, i * 0.8);
            anelInclinado(V3.x, V3.y - 0.35, V3.z, 0.80, -0.2, -tempo * 2.0, i * 0.7);
            nevoa(S.ox, S.piso + 0.25, S.oz, 9 * dt, 0.8, 0.9, 0.8, 0, 0.1, 0);
            rastroGarra('handR', 0, ult.furysHunt.trailW); rastroGarra('handL', 1, ult.furysHunt.trailW);
            for (i = 0; i < a.cortesU.length; i++) {
              if (uma(g, 'corte' + i, u >= a.cortesU[i])) {
                inc = i % 2 ? -0.6 : 0.6;
                corteEm(V3.x, V3.y + 0.1, V3.z, inc, 1.15, 0.22, 3, 1, i % 2 === 1);
                corteEm(V3.x, V3.y - 0.05, V3.z, inc * 0.4, 0.95, 0.18, 1, 0.75, i % 2 === 0);
                clarao(V3.x, V3.y, V3.z, 1.15, 0.13, 0.75);
                faiscas(V3.x, V3.y, V3.z, 15, 4.2, S.dx * 0.4, 0.2, S.dz * 0.4);
                g.riscoEm = t + 0.13;
              }
            }
            // riscos finos entre os cortes: só visual, não são acertos
            if (g.riscoEm !== undefined && t >= g.riscoEm) {
              g.riscoEm = t + 0.13;
              corteEm(V3.x, V3.y + acaso(-0.25, 0.3), V3.z, acaso(-1.1, 1.1), acaso(0.55, 0.8), 0.13, 1, 0.6, Math.random() < 0.5);
            }
            return;
          }
          if (uma(g, 'final', true)) {
            soltarCorrentes(); centroOponente(V3);
            corteEm(V3.x, V3.y, V3.z, 0.75, 1.75, 0.28, 3, 1, true);
            corteEm(V3.x, V3.y, V3.z, -0.75, 1.75, 0.28, 3, 1, false);
            explosao(V3.x, V3.y, V3.z, 1.0);
          }
        }
      },

      // ---------- Fury's Prize ----------
      furysPrize: {
        durDe: function (g) { return g.confirmado ? ult.furysPrize.cineDur : ult.furysPrize.recoverDur; },
        nocauteEm: ult.furysPrize.cineDur,
        desenhar: function (g, u, t, dt) {
          var M = MARCOS, lado, k, i, n, a, x, z, topo, y, al;
          if (!g.confirmado) { ultimateNoVazio(t, ult.furysPrize.reach); return; }
          centroOponente(V3);
          if (t < M.prizePrendeAte) {
            if (uma(g, 'prende', true)) ondaChao(S.ox, S.oz, 2.0, 0.45, 0.75);
            prisao(t, 8, 0.45, 1);
            nevoa(S.ox, S.piso + 0.2, S.oz, 10 * dt, 0.8, 0.9, 0.7, 0, 0.1, 0);
            return;
          }
          if (t < M.prizeCravaEm) { // arrasta acorrentada
            if (uma(g, 'arrasta', true)) { soltarCorrentes(); faiscas(V3.x, V3.y, V3.z, 14, 4, 0, 0.2, 0); }
            for (lado = -1; lado <= 1; lado += 2) {
              ancora(lado > 0 ? 'handR' : 'handL', V1);
              corrente(V1.x, V1.y, V1.z, V3.x, V3.y + lado * 0.14, V3.z,
                { passo: 0.115, teto: 40, onda: 0.015, fase: tempo * 30 + lado, brilho: 0.8 });
            }
            anelCorrente(V3.x, V3.y + 0.16, V3.z, 0.31, 0.10, tempo * 2, 0.2, 0.12, 1, 0.9);
            anelCorrente(V3.x, V3.y - 0.16, V3.z, 0.30, 0.10, -tempo * 2, -0.2, -0.12, 1, 0.9);
            if (t < M.prizeArrastaAte) {
              faiscas(S.ox, S.piso + 0.05, S.oz, 75 * dt, 2.8, 0, 0.5, 0);
              nevoa(S.ox, S.piso + 0.12, S.oz, 20 * dt, 0.2, 0.6, 0.45, 0, 0, 0);
            }
          }
          topo = S.piso + 7.5; n = q.teto < 0.8 ? 3 : 4;
          if (t >= M.prizeArrastaAte && t < M.prizeCravaEm) { // correntes colossais caem do céu
            k = acelera(faixa(t, M.prizeArrastaAte, M.prizeCravaEm));
            anelInclinado(S.ox, S.piso + 0.05, S.oz, 1.5, 0, tempo * 3, faixa(t, M.prizeArrastaAte, M.prizeArrastaAte + 0.12) * 0.9);
            for (i = 0; i < n; i++) {
              a = i / n * TAU + 0.5; x = S.ox + Math.cos(a) * 0.5; z = S.oz + Math.sin(a) * 0.35;
              y = mix(topo - 1.2, S.piso + 0.25, k);
              corrente(x + Math.cos(a) * 0.9, topo, z + Math.sin(a) * 0.5, x, y, z,
                { passo: 0.36, teto: 21, onda: 0.05, fase: tempo * 9 + i, brilho: 0.85 });
              pontaGarra(x, y, z, 0, -1, 0, 0.55, 1);
            }
            return;
          }
          if (t < M.prizeCravaEm) return;
          if (uma(g, 'crava', true)) {
            g.fx = S.ox; g.fz = S.oz; nVivas = 0;
            corteEm(V3.x, S.piso + 0.8, V3.z, 0.5, 1.6, 0.26, 3, 1, true);
            corteEm(V3.x, S.piso + 0.8, V3.z, -0.5, 1.6, 0.26, 3, 1, true);
            explosao(g.fx, S.piso + 0.55, g.fz, 1.35);
          }
          al = 1 - suave(faixa(t, M.prizeCravaEm + 0.12, M.prizeCravaEm + 0.55));
          if (al > 0.02) {
            for (i = 0; i < n; i++) {
              a = i / n * TAU + 0.5; x = g.fx + Math.cos(a) * 0.5; z = g.fz + Math.sin(a) * 0.35;
              corrente(x + Math.cos(a) * 0.9, topo, z + Math.sin(a) * 0.5, x, S.piso + 0.1, z,
                { passo: 0.36, teto: 21, onda: 0.10 * (1 - al) + 0.03, fase: tempo * 14 + i, alfa: al, brilho: 1 });
            }
          }
          if (t < M.prizeCravaEm + 0.7) nevoa(g.fx, S.piso + 0.25, g.fz, 12 * dt, 0.9, 1.0, 0.7, 0, 0.2, 0);
        }
      },

      // ---------- entrada: 5,4 s ----------
      entrada: { dur: YMERIS.entrada.dur, desenhar: function (g, u, t, dt) {
        var e = YMERIS.entrada, topo = S.piso + MARCOS.entradaTopo, lado, i, real, h, k, y, tx, tz;
        if (t >= e.limpezaEm) return;
        if (!g.maos) g.maos = [0, 0, 0, 0, 0, 0];
        if (t < e.descidaAte) {
          h = mix(MARCOS.entradaAltura0, MARCOS.entradaAltura1, suave(t / e.descidaAte));
          for (lado = -1, i = 0; lado <= 1; lado += 2, i += 3) {
            real = ancora(lado > 0 ? 'handR' : 'handL', V1);
            if (!real) V1.set(S.px - S.dz * lado * 0.2, S.piso + h + 1.72, S.pz + S.dx * lado * 0.2);
            g.maos[i] = V1.x; g.maos[i + 1] = V1.y; g.maos[i + 2] = V1.z;
            tx = S.px - S.dz * lado * 0.26 + Math.sin(tempo * 2.4) * 0.05; tz = S.pz + S.dx * lado * 0.26;
            corrente(tx, topo, tz, V1.x, V1.y, V1.z, { passo: 0.105, teto: 28, onda: 0.025, fase: tempo * 5 + lado, brilho: 0.5 });
            faiscas(V1.x, V1.y, V1.z, 11 * dt, 1.1, 0, -0.1, 0);
            nevoa(tx, topo, tz, 5 * dt, 0.22, 0.8, 0.7, 0, 0, 0);
          }
          faiscas(S.px + acaso(-0.4, 0.4), S.piso + h + acaso(0.1, 0.9), S.pz + acaso(-0.4, 0.4), 8 * dt, 0.8, 0, -0.3, 0);
          return;
        }
        if (uma(g, 'pouso', true)) {
          cratera(S.px, S.pz, 1.2, 3.1, 10);
          clarao(S.px, S.piso + 0.35, S.pz, 1.9, 0.24, 0.85);
          domo(S.px, S.piso, S.pz, 1.0, 0.32, 0.55);
          nevoaRoda(S.px, S.pz, 9, 0.5, 1.0, 1.1, 1.3);
        }
        k = faixa(t, e.descidaAte, e.descidaAte + 0.5); // correntes sobem e somem
        if (k < 1) {
          for (lado = -1, i = 0; lado <= 1; lado += 2, i += 3) {
            y = mix(g.maos[i + 1], topo, k * k);
            corrente(S.px - S.dz * lado * 0.26, topo + 0.05, S.pz + S.dx * lado * 0.26, g.maos[i], y, g.maos[i + 2],
              { passo: 0.105, teto: 28, onda: 0.10, fase: tempo * 14 + lado, alfa: 1 - k * k, brilho: 0.8 });
          }
        }
        if (t < MARCOS.entradaDeQuatroAte) {
          nevoa(S.px, S.piso + 0.15, S.pz, 6 * dt, 0.6, 0.8, 0.6, 0, 0, 0);
        } else if (t < MARCOS.entradaFaiscasAte - 0.3) { // discretas, abaixo do rosto
          faiscas(S.px + acaso(-0.45, 0.45), S.py + acaso(0.15, 0.85), S.pz + acaso(-0.3, 0.3), 5 * dt, 0.6, 0, 0.3, 0);
          ancora('handR', V1); faiscas(V1.x, V1.y, V1.z, 6 * dt, 0.7, S.dx * 0.3, 0, S.dz * 0.3);
        }
      } },

      // ---------- K.O.: queda limpa, uma vez, sem replay ----------
      ko: { dur: 1.2, desenhar: function (g, u, t) {
        if (uma(g, 'solta', true)) { ancora('hips', V1); nevoa(V1.x, V1.y, V1.z, 5, 0.25, 0.7, 0.5, 0, 0, 0); }
        if (uma(g, 'chao', t >= AJUSTE_VISUAL.ko.nevoaChaoEm)) {
          ancora('hips', V1); nevoaRoda(V1.x, V1.z, 6, 0.25, 0.7, 0.6, 0.9);
        }
      } },

      // ---------- vitória: corrente enrolada no braço direito ----------
      vitoria: { dur: Infinity, desenhar: function (g, u, t, dt) {
        var cres = suave(faixa(t, 0.25, 1.9)), n = q.teto < 0.8 ? 26 : 38, i, s, a, r, c, d;
        var x0, y0, z0, x1, y1, z1, dx, dy, dz, l, b0, b1, b2, b3, b4, b5, bal;
        ancora('foreArmR', V1); ancora('handR', V2);
        dx = V2.x - V1.x; dy = V2.y - V1.y; dz = V2.z - V1.z; l = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (l < 0.02) return;
        base(dx / l, dy / l, dz / l);
        b0 = B[0]; b1 = B[1]; b2 = B[2]; b3 = B[3]; b4 = B[4]; b5 = B[5];
        for (i = 0; i <= n; i++) { // enrola da mão para o cotovelo
          s = i / n;
          if (s > cres) break;
          a = s * TAU * 4.5; r = 0.055 + 0.018 * s; c = Math.cos(a) * r; d = Math.sin(a) * r;
          x1 = V2.x - dx * s * 0.86 + b0 * c + b3 * d;
          y1 = V2.y - dy * s * 0.86 + b1 * c + b4 * d;
          z1 = V2.z - dz * s * 0.86 + b2 * c + b5 * d;
          if (i > 0) eloEntre(x0, y0, z0, x1, y1, z1, b0, b1, b2, (i % 2) * Math.PI / 2, 0.045, i % 2 ? 0.95 : 0.25, 0.5, 1, (i % 5) / 5);
          x0 = x1; y0 = y1; z0 = z1;
        }
        bal = Math.sin(tempo * 2.6) * 0.09; // sobra pendurada, vai encurtando
        corrente(V2.x, V2.y, V2.z, V2.x + S.dx * bal, V2.y - mix(0.62, 0.26, cres), V2.z + S.dz * bal,
          { passo: 0.062, teto: 14, onda: 0.02, fase: tempo * 4, brilho: 0.4 });
        faiscas(V2.x, V2.y, V2.z, (cres < 1 ? 9 : 2.5) * dt, 0.9, 0, 0.2, 0);
        nevoa(S.px, S.piso + 0.12, S.pz, 2.6 * dt, 0.7, 0.8, 1.1, 0, 0, 0);
      } }
    };

    // reações rápidas: não ocupam o lugar do golpe atual
    var REACOES = {
      defesa: function () {
        var x = S.px + S.dx * 0.5, y = S.py + 1.0, z = S.pz + S.dz * 0.5;
        clarao(x, y, z, 0.85, 0.14, 0.7); ondaFrente(x, y, z, 0.55, 0.2, 0.7);
        faiscas(x, y, z, 7, 2.4, S.dx * 0.3, 0.1, S.dz * 0.3);
      },
      parry: function () {
        var x = S.px + S.dx * 0.55, y = S.py + 1.05, z = S.pz + S.dz * 0.55;
        clarao(x, y, z, 1.6, 0.2, 1);
        ondaFrente(x, y, z, 0.7, 0.2, 0.95); ondaFrente(x, y, z, 1.15, 0.3, 0.7);
        faiscas(x, y, z, 20, 4.4, S.dx * 0.5, 0.2, S.dz * 0.5);
      },
      apanhar: function (dados) {
        var f = dados.forte ? 1.7 : 1, y = S.py + 0.95;
        nevoa(S.px, y, S.pz, 4 * f, 0.18, 0.6 * f, 0.35, -S.dx * 1.2, 0, -S.dz * 1.2);
        faiscas(S.px + S.dx * 0.2, y, S.pz + S.dz * 0.2, 5 * f, 2.2 * f, -S.dx * 0.4, 0.2, -S.dz * 0.4);
      }
    };

    // ============================================================
    // AVISO DE NOCAUTE DOS ULTIMATES
    // ============================================================
    function avisarNocaute(g, motivo) {
      var def = GOLPES[g.nome];
      if (!def || def.nocauteEm === undefined || !g.confirmado || g.avisou) return;
      g.avisou = true;
      if (typeof opts.aoNocaute !== 'function') return;
      try {
        opts.aoNocaute({ golpe: g.nome, tempo: def.nocauteEm, motivo: motivo, faltam: Math.max(0, def.nocauteEm - g.t) });
      } catch (erro) { avisar('erro dentro de aoNocaute (código do jogo)', erro); }
    }
    function encerrar(g, motivo) {
      avisarNocaute(g, motivo || 'fim-da-cena');
      if (golpe === g) golpe = null;
    }

    // ============================================================
    // CHAMADAS PÚBLICAS
    // ============================================================
    function limpar() {
      var i;
      golpe = null; efeitos.length = 0; pedras.length = 0; np = 0; nVivas = 0;
      for (i = 0; i < NF; i++) { fitas[i].n = 0; fitas[i].emite = false; }
      for (i = 0; i < lotes.length; i++) { lotes[i].n = 0; lotes[i].malha.count = 0; lotes[i].malha.visible = false; }
      geoP.instanceCount = 0; malhaP.visible = false; malhaF.visible = false;
      S.leu = false; S.vx = 0; S.vz = 0;
    }
    function interromper() {
      var g = golpe;
      if (!g) return;
      if (g.nome === 'entrada') { limpar(); return; } // entrada pulada
      encerrar(g, 'interrompido');
      soltarCorrentes();
    }
    function tocar(nome, dados) {
      dados = dados || {};
      if (REACOES[nome]) {
        if (nome === 'apanhar') interromper();
        REACOES[nome](dados);
        return true;
      }
      if (!GOLPES[nome]) return false;
      if (golpe && golpe.nome === nome && golpe.real < 0.05) return true; // chamada repetida
      interromper();
      golpe = {
        nome: nome, t: 0, real: 0, novo: true, dados: dados, marcas: {}, confirmado: false, avisou: false,
        origem: { x: S.px, y: S.py, z: S.pz }
      };
      return true;
    }
    function contato(nome, ponto) {
      var g = golpe, def, x, y, z, b, i;
      nome = nome || (g && g.nome);
      def = GOLPES[nome];
      if (!def) return false;
      if (ponto && isFinite(ponto.x) && isFinite(ponto.y) && isFinite(ponto.z)) { x = ponto.x; y = ponto.y; z = ponto.z; }
      else { centroOponente(V3); x = V3.x; y = V3.y; z = V3.z; }
      if (def.nocauteEm !== undefined) {
        if (!g || g.nome !== nome) { tocar(nome); g = golpe; }
        if (!g.confirmado) { // o jogo confirmou: começa a cena
          g.confirmado = true; g.t = 0; g.real = 0; g.novo = true; g.marcas = {};
          clarao(x, y, z, 1.2, 0.16, 0.8);
        } else {
          faiscas(x, y, z, 8, 3.2, S.dx * 0.3, 0.2, S.dz * 0.3);
        }
        return true;
      }
      if (nome === 'agarrao') { faiscas(x, y, z, 6, 2.4, 0, 0.2, 0); return true; }
      if (nome === 'purpleChains') { if (g && g.nome === nome) g.preso = g.t; impacto(x, y, z, 1, 3); return true; }
      if (nome === 'falseFace') {
        impacto(x, y, z, 1, 3);
        adicionar(0.30, function (t, k) { // correntes do nada prendem a presa
          var al = 1 - suave(faixa(k, 0.5, 1)), c = saida(faixa(k, 0, 0.3)), a, ax, ay, az;
          for (i = 0; i < 4; i++) {
            a = i / 4 * TAU + 0.4; ax = x + Math.cos(a) * 1.05; az = z + Math.sin(a) * 0.7; ay = y + (i % 2 ? 0.6 : -0.45);
            corrente(ax, ay, az, mix(ax, x, c), mix(ay, y, c), mix(az, z, c),
              { passo: 0.09, teto: 13, onda: 0.03, fase: tempo * 22 + i, alfa: al, brilho: 0.8 });
          }
        });
        return true;
      }
      b = bas[nome];
      impacto(x, y, z, b ? b.power * 0.8 : 1, nome === 'baixo' || nome === 'chute' || nome === 'medio' ? 1 : 3);
      return true;
    }

    // parado + passiva: bem discreto, longe do rosto
    var proxPassiva = 1;
    function ambiente(dt) {
      var i, m, a;
      if (S.nocauteada) return;
      if (!golpe) {
        ancora('handR', V1); faiscas(V1.x, V1.y, V1.z, 2.2 * dt, 0.5, 0, 0.2, 0);
        ancora('handL', V1); faiscas(V1.x, V1.y, V1.z, 2.2 * dt, 0.5, 0, 0.2, 0);
        if (ancora('tail', V1)) faiscas(V1.x, V1.y, V1.z, 0.8 * dt, 0.4, 0, 0.1, 0);
      }
      if (S.hp !== null && S.hp > 0 && S.hp < S.hpMax && S.emLuta && !(golpe && golpe.nome === 'entrada')) {
        proxPassiva -= dt;
        if (proxPassiva <= 0) {
          proxPassiva = acaso(1.0, 1.7); m = conta(2.5);
          for (i = 0; i < m; i++) {
            a = Math.random() * TAU;
            particula(S.px + Math.cos(a) * 0.3, S.py + acaso(0.2, 0.7), S.pz + Math.sin(a) * 0.24,
              0, acaso(0.45, 0.7), 0, acaso(0.55, 0.8), 0.09, 0.03, 0, 0.8, C.medio, 0.85, 0.3, 0, 0);
          }
        }
      }
    }

    // qualidade automática: reduz partículas se o aparelho engasgar
    var ultimoMs = 0, mediaMs = 17, quadros = 0;
    function medir() {
      if (!auto || typeof performance === 'undefined' || !performance.now) return;
      var agora = performance.now(), d = agora - ultimoMs;
      ultimoMs = agora;
      if (d < 1 || d > 200) return;
      mediaMs = mediaMs * 0.97 + d * 0.03; quadros++;
      if (quadros > 90 && mediaMs > 27) { densidade = Math.max(0.4, densidade * 0.8); quadros = 0; mediaMs = 18; }
    }

    function atualizar(dt, estado) {
      var i, j, g, def, dur, t, e;
      dt = lim(num(dt, 0), 0, 0.05);
      medir();
      tempo += dt; uniformes.uTempo.value = tempo % (TAU * 10);
      for (i = 0; i < lotes.length; i++) lotes[i].n = 0;
      nVivas = 0;
      lerEstado(estado, dt); lerCamera(estado);

      g = golpe;
      if (g) {
        def = GOLPES[g.nome];
        dur = def.durDe ? def.durDe(g) : def.dur;
        g.real += dt;
        if (g.novo && g.nome === 'falseFace') { g.origem.x = S.px; g.origem.y = S.py; g.origem.z = S.pz; }
        if (S.tempoGolpe !== null && dur !== Infinity) {
          if (!g.novo && S.tempoGolpe < g.t - 0.25) { encerrar(g); g = null; } // o jogo já saiu do golpe
          else g.t = g.novo ? S.tempoGolpe : Math.max(g.t, S.tempoGolpe);
        } else if (!g.novo) g.t += dt;
        if (g) {
          g.novo = false;
          t = Math.min(g.t, dur);
          def.desenhar(g, dur === Infinity ? 0 : t / dur, t, dt);
          if (golpe === g && def.nocauteEm !== undefined && g.confirmado && !g.avisou && g.t >= def.nocauteEm) {
            avisarNocaute(g, g.nome === 'furysHunt' ? 'golpe-final' : 'fim-da-cena');
          }
          if (golpe === g && (g.t >= dur || g.real > dur * 3 + 2)) encerrar(g);
        }
      }
      ambiente(dt);

      for (i = 0; i < efeitos.length; i++) {
        e = efeitos[i]; e.t += dt;
        if (e.t < e.dur) e.fn(e.t, e.t / e.dur, dt);
      }
      for (i = 0, j = 0; i < efeitos.length; i++) if (efeitos[i].t < efeitos[i].dur) efeitos[j++] = efeitos[i];
      efeitos.length = j;

      atualizarPedras(dt); atualizarFitas(dt); atualizarParticulas(dt);
      for (i = 0; i < lotes.length; i++) enviar(lotes[i]);
    }

    function descartar() {
      if (!api.ativa) return;
      api.ativa = false;
      try { limpar(); } catch (e) { /* segue descartando */ }
      liberar(recursos);
    }
    // falhou no meio da luta: desliga, avisa e devolve ao visual antigo
    function falhar(erro) {
      var g = golpe;
      if (!api.ativa) return;
      api.ativa = false;
      avisar('camada desligada, visual antigo assume', erro);
      if (g) { try { avisarNocaute(g, 'falha'); } catch (e) { /* o jogo garante no fim da cena */ } }
      golpe = null;
      liberar(recursos);
      if (typeof opts.aoFalhar === 'function') { try { opts.aoFalhar(erro); } catch (e2) { avisar('erro dentro de aoFalhar', e2); } }
    }
    function protege(fn) {
      return function (a, b) {
        if (!api.ativa) return false;
        try { return fn(a, b); } catch (erro) { falhar(erro); return false; }
      };
    }

    api.atualizar = protege(atualizar);
    api.tocar = protege(tocar);
    api.contato = protege(contato);
    api.interromper = protege(interromper);
    api.limpar = protege(limpar);
    api.definirDensidade = protege(function (v) { densidade = lim(num(v, 1), 0.3, 1); return densidade; });
    api.descartar = descartar;

    cena.add(grupo);

    // compila antes da luta e confere se os shaders funcionam no aparelho
    var R = opts.renderer;
    if (R && opts.camera && typeof R.compile === 'function') {
      try { R.compile(grupo, opts.camera); } catch (e) { avisar('pré-compilação ignorada', e); }
      var gl = typeof R.getContext === 'function' ? R.getContext() : null;
      if (gl && R.properties && R.properties.get) {
        materiais.forEach(function (m) {
          var pr = R.properties.get(m), prog = pr && (pr.currentProgram || pr.program);
          if (prog && prog.program && !gl.getProgramParameter(prog.program, gl.LINK_STATUS)) {
            throw new Error('shader não compilou: ' + m.name);
          }
        });
      }
    }
    return api;
  }

  function liberar(recursos) {
    var i, g = recursos.grupo;
    try { if (g && g.parent) g.parent.remove(g); } catch (e) { /* segue */ }
    for (i = 0; i < recursos.length; i++) {
      try { if (recursos[i] && recursos[i].dispose) recursos[i].dispose(); } catch (e2) { /* segue */ }
    }
    recursos.length = 0;
  }

  // Devolve a camada pronta, ou null se não der para montar.
  function criarCamada(opts) {
    var recursos = [];
    opts = opts || {};
    try {
      return montarCamada(opts, recursos);
    } catch (erro) {
      liberar(recursos);
      avisar('camada não montada, visual antigo continua', erro);
      if (typeof opts.aoFalhar === 'function') { try { opts.aoFalhar(erro); } catch (e) { /* nada trava a luta */ } }
      return null;
    }
  }

  YMERIS.criarCamada = criarCamada;
  YMERIS.ajusteVisual = AJUSTE_VISUAL;

  global.YMERIS_ANIMACOES_EFEITOS = YMERIS;
  if (typeof module !== 'undefined' && module.exports) module.exports = YMERIS;
})(typeof window !== 'undefined' ? window : globalThis);
