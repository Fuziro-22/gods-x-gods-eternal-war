// ============================================================
// MAEGUS — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Maegus, sem
//    substituir ATK.Maegus / SPC.Maegus / ULT.Maegus /
//    LAST_HUNT_DEF do index.
// 2) A camada só DESENHA (cortes de lâmina preto-azul, onda
//    azul pelo chão, névoa azul, crateras azuis, anéis de
//    prisão, faíscas, dash com rastro azul, passiva e efeitos
//    da ENTRADA). Quem decide dano, alcance, tempo, cooldown,
//    acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Maegus no index SOMENTE
//    com esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com
//    o oponente caindo em animação de nocaute, sem exceção,
//    em Blood of the God e Last Hunt. Se a camada só desenhar
//    a explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Maegus ("Entrada e tudo", Pedro).
//    Ele surge pendurado de cabeça pra baixo no ar balançando
//    debochado, solta, gira no ar, cai de pé e fica rindo com
//    a lâmina apontando pra presa.
// 7) SEM ARMA separada: as lâminas fazem parte do corpo dele,
//    presas aos pulsos — não são modelo preso na mão, nunca
//    somem, nunca invertem e nunca viram adaga/katana/espada
//    solta. Cabelo branco comprido, chifres pretos e design
//    são do corpo/modelo dele — não deformar, não trocar a
//    pose parada aprovada, não mudar roupa nem design.
// 8) Só preto com azul de fúria de verdade (ficha): azul vivo
//    0x38b6ff com núcleo claro da mesma família, distinto do
//    azul oceano do Poseidon, do azul rainha da Mowang e do
//    prata azul tempestade da Fujin, nunca outra cor.
// 9) Artes aprovadas/aplicadas e voz opção 2 aprovada: não
//    mexer em nada aprovado fora do visual dos efeitos —
//    pose, guarda, tempos, voz, artes e funcionamento ficam
//    como estão.
// 10) Rastros curtos que somem rápido, sem poluir a luta.
//     Projéteis/onda nunca travados no ar. Sem pixel art.
//     Sem mudar gameplay, dano, alcance, tempo ou ordem dos
//     golpes. Danos de especiais/ultimates/agarrão seguem
//     provisórios nos valores reais atuais do código.
//
// Identidade: Maegus, 28º lutador, fúria de cabelo branco
// comprido e chifres pretos, substituto da Ymeris, servo que
// desprezava o próprio senhor, poder do sangue de Hórus,
// queimado até a morte pelo próprio Hórus (cap. 2), 1,75 m,
// 800 HP, velocidade 1,0x, preto com detalhes azuis. Título
// da galeria: "Maegus, a fúria substituta". Lore: "Servo que
// desprezava o próprio senhor. Covarde, cruel e sempre
// fugindo." Modelo atual: assets/maegus.glb?v=maegus1.
//
// ============================================================
// CAMADA VISUAL — CHAMADAS (acrescentado)
// ============================================================
// A) CRIAR (na tela de carregamento, pra compilar os shaders antes
//    da luta):
//
//   var fx = null;
//   try {
//     fx = window.MAEGUS_ANIMACOES_EFEITOS.criarCamada({
//       THREE: THREE, scene: scene, camera: camera, renderer: renderer,
//       modelo: modeloDoMaegus,      // Object3D; acha ossos do Mixamo
//       qualidade: 'auto',           // 'baixa' | 'media' | 'alta' | 'auto'
//       chaoY: 0,
//       // opcionais:
//       // ossos: { maoD: osso, antebracoD: osso, pontaD: objeto, ... },
//       // comprimentoLamina: 0.45,
//       // cortesBlood: [0.20, 0.36, 0.52, 0.68],  // fração da cena
//       onNocaute: function (a) { /* ver E */ },
//       onDePe:    function (a) { /* ver F */ },
//       onErro:    function (e) { /* religar o visual antigo */ }
//     });
//   } catch (e) { fx = null; }
//
// B) ATUALIZAR A CADA QUADRO, depois do mixer/pose e antes do render:
//
//   if (fx) fx.atualizar(dt, {
//     pos: maegus.pos,               // {x,y,z} dos pés
//     dir: maegus.dir,               // 1/-1 no eixo X, ou {x,z}
//     acao: 'parado',                // parado | andando | dash | defesa |
//                                    // apanhando | caido | golpe
//     golpe: 'blueWave', tGolpe: t,  // opcional: segundos desde o começo
//                                    // do golpe (nos ultimates acertados,
//                                    // desde o começo da cena). Mantém os
//                                    // efeitos presos ao tempo do jogo.
//     visivel: true,                 // opcional: false enquanto ele some
//     regenerando: false,            // opcional: passiva curando agora
//     onda: { x: 0, z: 0, ativa: true }, // opcional: onda real do jogo
//     oponente: { pos: inimigo.pos, altura: 1.8 }
//   });
//
// C) TOCAR CADA GOLPE. Devolve true só se a camada vai desenhar;
//    com false, use o efeito antigo (é o fail-safe por golpe):
//
//   if (!(fx && fx.tocar('blueWave'))) efeitoAntigoBlueWave();
//
//   Nomes: entrada, dash (aceita {dx,dz}), leve, medio, pesado, baixo,
//   aereo, chute, blueClawRush, blueWave, groundBreak, bloodOfTheGod,
//   lastHunt, agarrao (chamar quando AGARROU), vitoria, defesa, parry,
//   apanhou, passiva. Defesa, parry e apanhou aceitam {x,y,z}.
//
// D) AVISAR O CONTATO, só quando o JOGO confirmar o acerto:
//
//   if (fx) fx.contato('leve', { x: px, y: py, z: pz, defendido: false });
//
//   Nos ultimates, o contato abre a cena de acerto. Sem contato, a
//   camada desenha o erro: os anéis fecham no vazio.
//
// E) NOCAUTE OBRIGATÓRIO NOS ULTIMATES (regra do Pedro, sem exceção):
//    a camada NÃO derruba ninguém, ela avisa a hora por onNocaute:
//      { golpe, fase: 'golpeFinal', t }    -> momento da explosão
//      { golpe, fase: 'garantirQueda', t } -> fim da cena: se o oponente
//         ainda não estiver caindo, force a animação de nocaute AGORA.
//    Blood of the God: explosão a 84% de 3,1 s; cena termina aos 3,1 s.
//    Last Hunt: explosão aos 2,55 s; cena termina aos 3,6 s.
//    O jogo deve manter também a PRÓPRIA garantia no fim da cena, pra
//    queda acontecer mesmo sem a camada. Os tempos ficam em
//    MAEGUS_ANIMACOES_EFEITOS.temposNocaute.
//
// F) ENTRADA: fx.tocar('entrada') no segundo zero. Ao pular, chamar
//    fx.pularEntrada(). A camada nunca gira o modelo; no fim, ao pular
//    ou em erro ela chama onDePe({motivo}): nesse aviso a integração
//    zera a rotação de cabeça pra baixo e põe a guarda.
//
// G) OUTRAS CHAMADAS:
//    fx.interromper()       golpe cancelado
//    fx.ligarModelo(m, o)   modelo recarregado (o = ossos manuais)
//    fx.qualidade('baixa')  trocar a qualidade
//    fx.limpar()            entre lutas, rounds e revanche
//    fx.descartar()         ao sair da luta (libera a memória)
//    fx.ok()                false se a camada falhou ou foi descartada
//    fx.estatisticas()      partículas, peças, draw calls
//
// H) A camada nunca mexe em visible, rotação, ossos ou material do
//    modelo, não toca som e não treme a câmera: isso segue no jogo.
//    As lâminas são as do MODELO; aqui só existe a luz no fio delas.
// ============================================================
(function (global) {
  'use strict';

  var MAEGUS = {
    id: 'Maegus',
    nome: 'Maegus, a fúria substituta',
    tituloGaleria: 'Maegus, a fúria substituta',
    lore: 'Servo que desprezava o próprio senhor. Covarde, cruel e sempre fugindo.',
    altura: 1.75,
    hp: 800,
    velocidade: 1.0,
    modelo: 'assets/maegus.glb?v=maegus1',
    aparencia: 'cabelo branco comprido, chifres pretos, lâminas presas aos pulsos fazendo parte do corpo; design exato de Pedro, não alterar',
    laminas: {
      regra: 'lâminas são parte do corpo dele, presas aos pulsos, não arma/modelo separado preso na mão; nunca somem, nunca invertem, nunca viram adaga/katana/espada solta; cortes nascem das lâminas dos pulsos'
    },
    cores: {
      fx: 0x38b6ff,          // azul principal (MAEGUS_C / card --dc)
      claro: 0xcfeaff,       // núcleo claro (MAEGUS_LIGHT / card --dl)
      arco: 0x1e90ff,        // arco das lâminas (flameArc a)
      escuro: 0x060a1a,      // preto-azul escuro (MAEGUS_DARK / card --da)
      cardPrincipal: '#38b6ff',
      cardClaro: '#cfeaff',
      cardFundo: '#060a1a',
      cardBrilho: 'rgba(56,182,255,.72)',
      cardEscuro: 'rgba(4,10,26,.96)',
      hud: '#38b6ff'
    },
    dashPaleta: {
      core: 0x38b6ff,
      stops: [
        { cores: [0x0a1e3d, 0x123a6e, 0x040a1a] },
        { cores: [0x1e90ff, 0x1565c0, 0x0a1e3d] },
        { cores: [0xcfeaff, 0x38b6ff, 0x1e90ff] }
      ],
      shades: [[0.04, 0.12, 0.24], [0.12, 0.56, 1.0], [0.81, 0.92, 1.0]]
    },
    artes: {
      miniaturaHud: 'assets/miniatura-maegus.png?v=ombro1',
      nome: 'assets/name-maegus.png',
      portrait: 'assets/portrait-maegus.png',
      corpoTodoSelecao: 'assets/maegus-selecao-grande.webp?v=grande1',
      galeria: 'assets/galeria-maegus-nova.webp?v=galeria1',
      vitoria: 'assets/victory-maegus.png',
      iconesProvisorios: {
        blueClawRush: 'assets/ico-blue-claw-rush.png',
        blueWave: 'assets/ico-blue-wave.png',
        groundBreak: 'assets/ico-ground-break.png',
        lastHunt: 'assets/ico-last-hunt.png'
      },
      nomesEstilizados: {
        bloodOfTheGod: 'assets/nome-blood-of-the-god.webp',
        lastHunt: 'assets/nome-last-hunt.webp'
      },
      nota: 'artes/logos exatos de Pedro, aprovados/aplicados; não trocar, não recortar, sem fundo branco e sem borda branca'
    },
    voz: {
      id: 'avocado_v2:vd2_wry_bramble', // opção 2 oficial: covarde e debochada; frases vel. 90, gritos/dor vel. 100, sem mexer no tom
      selecao: 'Oh, please, do not hurt me... heh. That face never gets old. Come on, then!',
      selecaoAudio: 'assets/maegus-selecao.mp3 (5,21 s, sem se apresentar)',
      entrada: 'There you are! My master wants you gone... but between us, I just want to have some fun first.',
      entradaAudio: 'assets/maegus-entrada.mp3 (6,05 s, toca uma única vez no pouso da entrada, sem cortar)',
      vitoria: 'Heh... told you. Running away is only fun when you are the one chasing.',
      vitoriaAudio: 'assets/maegus-vitoria.mp3 (4,81 s)',
      gritos: {
        blueClawRush: 'assets/maegus-voz-blue-claw-rush.mp3',
        blueWave: 'assets/maegus-voz-blue-wave.mp3',
        groundBreak: 'assets/maegus-voz-ground-break.mp3',
        bloodOfTheGod: 'assets/maegus-voz-blood-of-the-god.mp3',
        lastHunt: 'assets/maegus-voz-last-hunt.mp3'
      },
      dor: ['assets/maegus-dor-1.mp3', 'assets/maegus-dor-2.mp3', 'assets/maegus-dor-3.mp3'],
      efeitos: {
        blueClawRush: 'assets/maegus-sfx-blue-claw-rush.wav',
        blueWave: 'assets/maegus-sfx-blue-wave.wav',
        groundBreak: 'assets/maegus-sfx-ground-break.wav',
        bloodOfTheGod: 'assets/maegus-sfx-blood-of-the-god.wav',
        lastHunt: 'assets/maegus-sfx-last-hunt.wav',
        nota: 'efeitos aprovados sem assobio, garras/ondas preto-azul graves com lowpass forte; reutilizados curtos em básicos, entrada, pouso e agarrão'
      }
    },
    nomesEstilizados: ['Blood of the God', 'Last Hunt'], // da ficha; manter exatos

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 5.2,
      limpezaEm: 4.9, // divergência interna atual: dur 5,2, limpeza aos 4,9; não mudar sem Pedro mandar
      descricao: 'Frontal: surge pendurado de cabeça pra baixo no ar balançando debochado, solta, gira no ar, cai de pé e fica rindo com a lâmina apontando pra presa, falando na voz oficial aprovada.',
      inicio: 'surge pendurado de cabeça pra baixo a 2,55 m balançando debochado até 1,7 s, faíscas azuis ao redor',
      giro: 'de 1,7 s a 2,6 s solta e gira no ar até ficar de pé',
      pouso: 'aos 2,6 s pousa de pé com cratera azul, névoa azul, clarão e faíscas, tremor de câmera 0,09, efeito de pouso e a frase de entrada uma única vez no pouso',
      levanta: 'fica rindo com a lâmina apontando pra presa, faíscas azuis discretas ao redor até 4,6 s, e assume a guarda no fim; pular a entrada nunca deixa ele de cabeça pra baixo na luta',
      pulavel: true,
      efeitos: ['pendurado de cabeça pra baixo balançando debochado, olhando pra presa, faíscas azuis sem cobrir o corpo',
        'giro no ar legível até ficar de pé, rastro azul curto',
        'pouso de pé com cratera/névoa/clarão/faíscas azuis',
        'rindo com a lâmina apontando pra presa, faíscas discretas sem cobrir o rosto',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Corpo pelos clipes reaproveitados com chaves procedurais
    // de reserva (GUARD_MAEGUS). Pedro deu liberdade de
    // animações/efeitos usando animações do Mixamo já baixadas,
    // conferindo existentes antes de baixar. Não deformar a
    // pose dele. Durações individuais dos clipes de movimento
    // NÃO estão escritas no index — não inventar; quem manda
    // no tempo é o jogo/clipe atual.
    movimento: {
      idle: { clip: 'idle procedural aprovado (guarda debochada de frente pro oponente, lâminas dos pulsos prontas, respiro debochado)' },
      defender: { clip: 'block (clipe reaproveitado)', parry: 'clarão na cor de quem defendeu; atacante aberto; ultimate e agarrão não entram no parry' },
      ko: { clip: 'ko (clipe reaproveitado)', comportamento: 'cai nocauteado e ponto, sem replay' },
      guarda: { hipsY: -0.035, hipsPitch: 0.02, hipsYaw: 0.06, spinePitch: 0.04, spineYaw: 0.08, headPitch: -0.04, thighL: 0.34, thighR: -0.26, kneeL: 0.38, kneeR: 0.28, toeR: 0.16, armPL: 0.58, armPR: 0.48, abdL: 0.36, abdR: 0.38, foreL: 0.80, foreR: 0.90 },
      paradoVivo: 'respiro debochado na guarda [2.0, 0.95, 0.9, 0.85], lâminas prontas alternando leve, sem mudar a pose aprovada'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1,0x)
      recarga: 0.5,
      efeito: 'avanço preto com rastro azul, imagens residuais e névoa azul atrás dele na direção do dash (pra trás também); rastro curto que some rápido, sem assobio, lâminas dos pulsos sempre visíveis'
    },

    // ---------- BÁSICOS (ATK.Maegus reais; dano na tabela genérica) ----------
    // Lâminas dos pulsos de alcance curto e honesto pro corpo
    // de 1,75 m.
    basicos: {
      leve:  { label: 'garra rápida preta com rastro azul', dmg: 30, dur: 0.30, a0: 0.34, a1: 0.60, reach: 1.35, push: 2.4, react: 0.20, lunge: 0.60, power: 0.62, h: 'mid', anchor: 'handR', trailW: 0.14,
               efeito: 'garra rápida preta com corte azul curto e faíscas na ponta da lâmina' },
      medio: { label: 'arco levantando o oponente', dmg: 55, dur: 0.48, a0: 0.44, a1: 0.70, reach: 1.55, push: 3.4, react: 0.32, lunge: 0.55, power: 0.90, h: 'mid', anchor: 'handR', trailW: 0.16, launchVy: 2.4,
               efeito: 'arco azul de baixo pra cima com a lâmina levantando o oponente um pouco' },
      pesado:{ label: 'pula e desce com as duas garras em onda azul', dmg: 90, dur: 0.60, a0: 0.48, a1: 0.76, reach: 1.50, push: 5.8, react: 0.44, lunge: 0.50, power: 1.0, h: 'mid', anchor: 'handR', trailW: 0.18,
               efeito: 'descida com as duas lâminas, cratera azul e faíscas no chão rachado' },
      baixo: { label: 'rasteira girando', dmg: 45, dur: 0.44, a0: 0.42, a1: 0.68, reach: 1.55, push: 3.0, react: 0.30, lunge: 0.45, power: 0.74, h: 'low', anchor: 'footR', trailW: 0.14,
               efeito: 'rasteira girando rente ao chão, faíscas azuis no solo' },
      aereo: { label: 'mergulho aéreo com as garras', dmg: 65, dur: 0.42, a0: 0.34, a1: 0.74, reach: 1.45, push: 3.8, react: 0.34, lunge: 0, power: 0.94, h: 'air', anchor: 'handR', trailW: 0.16,
               efeito: 'mergulho aéreo com as lâminas na frente, arco azul legível' },
      chute: { label: 'chute com garra no pé', dmg: 50, dur: 0.40, a0: 0.42, a1: 0.68, reach: 1.50, push: 3.8, react: 0.30, lunge: 0.60, power: 0.84, h: 'mid', anchor: 'footR', trailW: 0.15,
               efeito: 'chute com a garra do pé deixando rastro azul curto' }
    },

    // ---------- ESPECIAIS (SPC.Maegus reais) ----------
    // Danos marcados provisórios no código atual — manter os
    // valores do código.
    especiais: {
      blueClawRush: {
        label: 'Blue Claw Rush', dmg: 130, dur: 1.05, a0: 0.30, a1: 0.84,
        spawnU: 0.28, cd: 1.1, push: 5.6, react: 0.44, power: 1.0, reach: 3.4,
        anchor: 'handR', trailW: 0.16, clip: 'blueClawRushClip (avanço cortando)',
        comportamento: 'avança cortando com as duas lâminas até ~3,2 m com cortes azuis e faíscas no caminho; acerto só no contato com o corpo do oponente abaixo de 1,15 m de altura — passou longe ou errou, fica aberto na recuperação'
      },
      blueWave: {
        label: 'Blue Wave', dmg: 130, dur: 1.15, a0: 0.34, a1: 0.82,
        spawnU: 0.30, cd: 1.1, push: 5.4, react: 0.44, power: 1.0, reach: 5.6,
        anchor: 'handR', trailW: 0.15, clip: 'blueWaveClip (onda lançada)',
        comportamento: 'onda azul viajando pelo chão a 7,5 m/s até 5,6 m; acerta só quando alcança o corpo do oponente abaixo de 0,90 m de altura — pular por cima escapa, longe demais ela morre no caminho em névoa azul, nunca travada no ar nem no chão'
      },
      groundBreak: {
        label: 'Ground Break', dmg: 135, dur: 1.20, a0: 0.52, a1: 0.84,
        spawnU: 0.28, cd: 1.2, push: 6.4, react: 0.48, power: 1.0, reach: 1.50,
        anchor: 'handR', trailW: 0.17, clip: 'groundBreakClip (cravada no chão)',
        comportamento: 'pula em arco de 1,55 m na direção da presa (até 3,4 m, mirando 92% da distância) e crava as lâminas rachando o chão azul: cratera, clarão e faíscas no pouso, acerta só quem estiver a até 1,30 m do impacto e abaixo de 1,0 m — errou, fica aberto na recuperação'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      bloodOfTheGod: {
        label: 'Blood of the God', nomeEstilizado: 'Blood of the God', dmg: 260, barras: 2,
        dashDur: 0.01, cineDur: 3.1, recoverDur: 0.9, cd: 6, dashSpeed: 0,
        reach: 4.8, power: 1.0, anchor: 'handR', trailW: 0.17, clip: 'bloodOfTheGod',
        comportamento: 'confirma dentro do alcance justo de 4,8 m (fora dele os anéis não prendem ninguém e ele fica aberto); anéis azuis prendem a presa onde ela foi pega, névoa azul ao redor, quatro cortes azuis sem parar e o golpe final aos 84% da cena com explosão azul, cratera e lançamento longe em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      lastHunt: {
        label: 'Last Hunt', nomeEstilizado: 'Last Hunt', dmg: 299, barras: 3,
        dashDur: 0.01, cineDur: 3.6, recoverDur: 0.9, cd: 8, dashSpeed: 0,
        reach: 5.2, power: 1.0, anchor: 'handR', trailW: 0.18,
        comportamento: 'confirma dentro do alcance justo de 5,2 m (fora dele bate no vazio e fica aberto); anéis azuis prendem a presa até 0,7 s, ele some em clarão azul aos 0,7 s (covarde, nunca de frente), reaparece atrás cortando aos 1,6 s, arrasta a presa presa nos anéis de 1,6 s a 2,55 s, e aos 2,55 s crava as lâminas com explosão azul, derrubando em nocaute no fim da cena; o corpo nunca fica invisível depois do golpe',
        fim: 'acertado = oponente cai em animação de nocaute no fim da cena (fujinKoFall 1,8); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'procedural aprovado (pula nas costas e derruba cortando)',
      dur: 1.9,
      comportamento: 'pula nas costas da presa até 0,55 s com faíscas azuis, fica nas costas com a presa se debatendo presa nos anéis azuis, e aos 1,25 s derruba cortando com cratera azul, corte, clarão e faíscas, 75 de dano provisório (70% de perto)'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'Fury Regeneration',
      comportamento: 'regenera EXTREMAMENTE devagar durante a luta, igual a Ymeris: 0,35 HP/s só com vida abaixo do máximo, na luta e sem estar nocauteado, com faísca azul rara e aviso discreto — só volta se a presa deixar ele respirar. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'pose procedural aprovada (desprezo e some em clarão azul)',
      comportamento: 'olha o caído com desprezo rindo, falando a frase de vitória aprovada, e aos 2,2 s some em clarão azul com faíscas e névoa azul (volta na revanche/luta seguinte); sem braços cruzados'
    }
  };

  // ==========================================================
  // CAMADA VISUAL (acrescentada; nada acima foi alterado)
  // Assinatura do Maegus: RASGO DE GARRA — miolo preto que tapa
  // o fundo, fio azul elétrico na borda.
  // ==========================================================

  // Horas do nocaute, tiradas dos dados acima. Servem também como
  // garantia própria do jogo quando a camada não está ativa.
  var TEMPOS_NOCAUTE = {
    bloodOfTheGod: { golpeFinal: MAEGUS.ultimates.bloodOfTheGod.cineDur * 0.84, garantirQueda: MAEGUS.ultimates.bloodOfTheGod.cineDur },
    lastHunt: { golpeFinal: 2.55, garantirQueda: MAEGUS.ultimates.lastHunt.cineDur }
  };

  var QUALIDADES = {
    baixa: { particulas: 90,  pecas: 56,  aneis: 6,  fantasmas: 1, densidade: 0.45, amostras: 7 },
    media: { particulas: 180, pecas: 96,  aneis: 9,  fantasmas: 2, densidade: 0.75, amostras: 10 },
    alta:  { particulas: 320, pecas: 140, aneis: 12, fantasmas: 3, densidade: 1.0,  amostras: 12 }
  };

  // Tipos de peça desenhada (todas num único draw call)
  var CORTE = 0, RASGO = 1, ANEL = 2, CRATERA = 3, CLARAO = 4,
      CRISTA = 5, CAPSULA = 6, FIO = 7, RISCO = 8;
  // Orientação: de frente pra câmera, deitada no chão, ou por um eixo
  var TELA = 0, CHAO = 1, EIXO = 2;

  // Sorteio próprio: não mexe no Math.random do jogo
  var semente = 20117;
  function rnd() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
  function rgb(h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }
  function mistura(a, b, k) { return a + (b - a) * k; }
  function num(v, padrao) { return (typeof v === 'number' && isFinite(v)) ? v : padrao; }

  // ---------- SHADERS ----------
  // Saída pré-multiplicada: "luz" soma e "pre" tapa o fundo, então preto
  // e azul saem juntos no mesmo draw call.
  var COMUM = [
    'uniform sampler2D uRuido; uniform float uTempo;',
    'uniform vec3 uAzul; uniform vec3 uClaro; uniform vec3 uEscuro;',
    'float sino(float x){ return exp(-x*x); }',
    'void sair(float luz, float nuc, float pre, float a){',
    '  pre = clamp(pre, 0.0, 1.0);',
    '  vec3 c = uAzul*luz + uClaro*nuc + uEscuro*pre;',
    '  gl_FragColor = vec4(c*a, clamp(pre + luz*0.3, 0.0, 1.0)*a);',
    '}'
  ].join('\n');

  var VERT_PECA = [
    'attribute vec3 iCentro; attribute vec3 iEixoX; attribute vec3 iEixoY; attribute vec4 iPar;',
    'varying vec2 vP; varying vec4 vPar;',
    'void main(){',
    '  vP = position.xy; vPar = iPar;',
    '  vec3 m = iCentro + iEixoX*position.x + iEixoY*position.y;',
    '  gl_Position = projectionMatrix * viewMatrix * vec4(m, 1.0);',
    '}'
  ].join('\n');

  var FRAG_PECA = [
    'varying vec2 vP; varying vec4 vPar;',
    COMUM,
    'void main(){',
    '  float tipo = vPar.x; float g = vPar.y; float s = vPar.z; float a = vPar.w;',
    '  float n = texture2D(uRuido, vP*0.35 + vec2(s, s*1.7)).r;',
    '  float r = length(vP);',
    '  float luz = 0.0; float nuc = 0.0; float pre = 0.0;',
    // 0: arco da lâmina, varrendo de baixo pra cima
    '  if (tipo < 0.5) {',
    '    float k = (atan(vP.y, vP.x + 0.0001) + 1.35) / 2.7;',
    '    float cab = g*1.55;',
    '    float v = (1.0 - smoothstep(cab-0.12, cab, k)) * smoothstep(cab-0.95, cab-0.45, k);',
    '    v *= step(0.0, k) * step(k, 1.0);',
    '    float esp = 0.34*sin(3.1416*clamp(k, 0.0, 1.0)) + 0.001;',
    '    float q = (0.94 - r) / esp;',
    '    float corpo = step(0.0, q) * (1.0 - smoothstep(0.5 + 0.4*n, 1.0, q)) * v;',
    '    nuc = corpo * (1.0 - smoothstep(0.0, 0.16, q));',
    '    luz = corpo * (1.0 - smoothstep(0.1, 0.5, q));',
    '    pre = corpo * smoothstep(0.2, 0.45, q) * 0.9;',
    // 1: rasgo de garra, preto com borda azul
    '  } else if (tipo < 1.5) {',
    '    float w = 0.55*(1.0 - vP.x*vP.x)*sin(3.1416*clamp(g*0.85 + 0.12, 0.0, 1.0));',
    '    w = max(w*(0.75 + 0.5*n), 0.001);',
    '    float q = abs(vP.y) / w;',
    '    float rev = 1.0 - smoothstep(g*5.0 - 1.2, g*5.0 - 1.0, vP.x);',
    '    nuc = sino((q - 0.86)*8.0) * rev;',
    '    luz = sino((q - 0.95)*3.2) * rev;',
    '    pre = (1.0 - smoothstep(0.6, 0.88, q)) * rev;',
    // 2: anel de choque
    '  } else if (tipo < 2.5) {',
    '    float esp = 0.2*(1.0 - g) + 0.03;',
    '    float lim = 1.0 - smoothstep(0.9, 1.0, r);',
    '    luz = sino((r - 0.84)/esp) * (0.4 + 0.8*n) * lim;',
    '    nuc = sino((r - 0.87)/(esp*0.35)) * 0.8 * lim;',
    '    pre = sino((r - 0.68)/(esp*1.2)) * 0.5 * lim;',
    // 3: cratera com rachaduras que esfriam
    '  } else if (tipo < 3.5) {',
    '    float x = atan(vP.y, vP.x + 0.0001)/6.28318*9.0 + (n - 0.5)*1.6*r;',
    '    float d = abs(fract(x) - 0.5)*r;',
    '    float linha = 1.0 - smoothstep(0.015, 0.06, d);',
    '    float ext = 1.0 - smoothstep(0.5 + 0.35*n, 0.97, r);',
    '    luz = linha*ext*(1.0 - smoothstep(0.15, 0.8, g)) + sino(r*3.0)*(1.0 - smoothstep(0.0, 0.25, g));',
    '    nuc = (1.0 - smoothstep(0.0, 0.025, d))*ext*(1.0 - smoothstep(0.0, 0.4, g));',
    '    pre = (1.0 - smoothstep(0.3 + 0.3*n, 0.9, r))*0.8 + linha*ext*0.7;',
    // 4: clarão com risco horizontal
    '  } else if (tipo < 4.5) {',
    '    float lim = 1.0 - smoothstep(0.7, 1.0, r);',
    '    nuc = sino(r*4.5) * lim;',
    '    luz = (sino(r*2.2)*0.8 + sino(vP.y*14.0)*sino(vP.x*1.9)*0.8) * lim;',
    // 5: crista da onda, garra inclinada pra frente
    '  } else if (tipo < 5.5) {',
    '    float y = vP.y*0.5 + 0.5;',
    '    float x = vP.x - 0.5*y*y + 0.15;',
    '    float w = 0.62*pow(max(1.0 - y, 0.0), 0.7)*(0.8 + 0.4*n) + 0.001;',
    '    float corpo = step(-w, x) * step(x, w);',
    '    float f = (w - x) / (2.0*w);',
    '    float est = texture2D(uRuido, vec2(vP.x*0.8 - y*0.6 + s, y*0.5 - uTempo*1.5)).r;',
    '    nuc = corpo * (1.0 - smoothstep(0.0, 0.10, f));',
    '    luz = corpo * ((1.0 - smoothstep(0.05, 0.35, f)) + smoothstep(0.62, 0.72, est)*0.7);',
    '    pre = corpo * smoothstep(0.12, 0.4, f) * (1.0 - 0.7*smoothstep(0.7, 1.0, f)) * 0.92;',
    // 6: membro da imagem residual
    '  } else if (tipo < 6.5) {',
    '    float e = length(vec2(max(abs(vP.x) - 0.72, 0.0)/0.28, vP.y));',
    '    float some = smoothstep(g - 0.2, g + 0.05, n + 0.15) * (1.0 - smoothstep(0.94, 1.0, e));',
    '    pre = (1.0 - smoothstep(0.55, 0.9, e)) * 0.75 * some;',
    '    luz = sino((e - 0.8)*6.0) * 0.8 * some;',
    // 7: luz no fio da lâmina do corpo
    '  } else if (tipo < 7.5) {',
    '    float x = vP.x*0.5 + 0.5;',
    '    float w = 0.5*(1.0 - x*x) + 0.05;',
    '    float lim = smoothstep(0.0, 0.15, x) * (1.0 - smoothstep(0.92, 1.0, x));',
    '    float onda = 0.55 + 0.6*sino((x - fract(uTempo*0.7 + s))*5.0);',
    '    luz = sino(vP.y/w*1.6) * lim * onda;',
    '    nuc = sino(vP.y/w*4.0) * lim * onda * 0.8;',
    // 8: três arranhões paralelos no chão
    '  } else {',
    '    float yy = vP.y + (n - 0.5)*0.3;',
    '    float d = abs(fract(yy*1.5 + 0.5 + 0.5) - 0.5) / 1.5;',
    '    d = abs(abs(d - 0.3333) - 0.0);',
    '    float esp = 0.09*(1.0 - vP.x*vP.x) + 0.002;',
    '    float rev = (1.0 - smoothstep(g*6.0 - 1.2, g*6.0 - 1.0, vP.x)) * step(abs(vP.y), 0.92);',
    '    float frio = 1.0 - smoothstep(0.2, 0.85, g);',
    '    luz = (1.0 - smoothstep(esp*0.5, esp, d)) * frio * rev;',
    '    nuc = (1.0 - smoothstep(0.0, esp*0.45, d)) * frio * rev * 0.7;',
    '    pre = (1.0 - smoothstep(esp, esp*1.8, d)) * 0.8 * rev;',
    '  }',
    '  sair(luz, nuc, pre, a);',
    '}'
  ].join('\n');

  // Anéis de prisão: argolas de garras pretas com fio azul
  var VERT_ANEL = [
    'attribute vec3 iCentro; attribute vec4 iForma; attribute vec4 iPar;',
    'varying vec2 vU; varying vec4 vPar;',
    'void main(){',
    '  vU = uv; vPar = iPar;',
    '  vec3 p = vec3(position.x*iForma.x, position.y*iForma.y, position.z*iForma.x);',
    '  float c = cos(iForma.z); float s = sin(iForma.z);',
    '  p = vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z);',
    '  c = cos(iForma.w); s = sin(iForma.w);',
    '  p = vec3(c*p.x - s*p.y, s*p.x + c*p.y, p.z);',
    '  gl_Position = projectionMatrix * viewMatrix * vec4(iCentro + p, 1.0);',
    '}'
  ].join('\n');

  var FRAG_ANEL = [
    'varying vec2 vU; varying vec4 vPar;',
    COMUM,
    'void main(){',
    '  float z = abs(fract(vU.x*14.0 + vPar.x) - 0.5)*2.0;',
    '  float d = abs(vU.y - 0.5)*2.0;',
    '  float lim = 0.3 + 0.62*z*z;',
    '  float corpo = 1.0 - smoothstep(lim - 0.06, lim, d);',
    '  float luz = corpo * smoothstep(lim - 0.35, lim - 0.08, d);',
    '  float nuc = corpo * smoothstep(lim - 0.14, lim - 0.05, d) * 0.7;',
    '  float pre = corpo * (1.0 - smoothstep(lim - 0.4, lim - 0.1, d)) * 0.9;',
    '  sair(luz, nuc, pre, vPar.w);',
    '}'
  ].join('\n');

  // Rastro real da lâmina: superfície varrida pelo fio
  var VERT_FITA = [
    'attribute vec2 aFita; varying vec2 vF;',
    'void main(){ vF = aFita; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }'
  ].join('\n');

  var FRAG_FITA = [
    'varying vec2 vF;',
    COMUM,
    'void main(){',
    '  float v = vF.x; float vivo = 1.0 - clamp(vF.y, 0.0, 1.0);',
    '  float n = texture2D(uRuido, vec2(v*0.7, vF.y*0.9 + uTempo)).r;',
    '  float nuc = smoothstep(0.82, 0.96, v);',
    '  float luz = smoothstep(0.45, 0.9, v) * (0.6 + 0.6*n);',
    '  float pre = smoothstep(0.0, 0.3, v) * (1.0 - smoothstep(0.6, 0.85, v)) * 0.85;',
    '  sair(luz, nuc, pre, vivo*vivo);',
    '}'
  ].join('\n');

  // Partículas: faísca esticada na direção da velocidade, ou névoa
  var VERT_PART = [
    'attribute vec3 aVel; attribute vec4 aCor; attribute vec3 aPar; uniform float uAltura;',
    'varying vec4 vCor; varying vec2 vDir; varying vec2 vTipo;',
    'void main(){',
    '  vCor = aCor; vTipo = aPar.yz;',
    '  vec2 d = (viewMatrix * vec4(aVel, 0.0)).xy;',
    '  float m = length(d);',
    '  vDir = m > 0.001 ? d/m : vec2(0.0, 1.0);',
    '  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);',
    '  float w = max(gl_Position.w, 0.05);',
    '  gl_PointSize = clamp(aPar.x*uAltura*0.5*projectionMatrix[1][1]/w, 1.0, 170.0);',
    '}'
  ].join('\n');

  var FRAG_PART = [
    'uniform sampler2D uRuido; varying vec4 vCor; varying vec2 vDir; varying vec2 vTipo;',
    'void main(){',
    '  vec2 q = gl_PointCoord*2.0 - 1.0; q.y = -q.y;',
    '  float n = texture2D(uRuido, q*0.3 + vCor.a).r;',
    '  float f; vec3 c = vCor.rgb;',
    '  if (vTipo.y < 0.5) {',
    '    float l = abs(dot(q, vDir)); float p = abs(dot(q, vec2(-vDir.y, vDir.x)));',
    '    f = max(0.0, 1.0 - l) * max(0.0, 1.0 - p*7.0);',
    '    c += vec3(0.45)*f*vTipo.x;',
    '    f = min(f*1.8, 1.0);',
    '  } else {',
    '    f = (1.0 - smoothstep(0.1, 1.0, length(q))) * (0.35 + 0.75*n);',
    '  }',
    '  f *= vCor.a;',
    '  gl_FragColor = vec4(c*f, f*(1.0 - vTipo.x));',
    '}'
  ].join('\n');

  // Ruído suave gerado uma única vez aqui mesmo (64x64, sem emenda)
  function texturaRuido(THREE) {
    var N = 64, dados = new Uint8Array(N * N * 4);
    function grade(G) {
      var g = new Float32Array(G * G), i;
      for (i = 0; i < g.length; i++) g[i] = rnd();
      return function (x, y) {
        var fx = x / N * G, fy = y / N * G;
        var ix = Math.floor(fx), iy = Math.floor(fy);
        var ax = fx - ix, ay = fy - iy;
        ax = ax * ax * (3 - 2 * ax); ay = ay * ay * (3 - 2 * ay);
        var x1 = (ix + 1) % G, y1 = (iy + 1) % G;
        return mistura(mistura(g[iy * G + ix], g[iy * G + x1], ax),
                       mistura(g[y1 * G + ix], g[y1 * G + x1], ax), ay);
      };
    }
    var a = grade(6), b = grade(13), x, y, v, k;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      v = a(x, y) * 0.62 + b(x, y) * 0.38;
      v = Math.max(0, Math.min(1, (v - 0.5) * 1.5 + 0.5));
      k = (y * N + x) * 4;
      dados[k] = dados[k + 1] = dados[k + 2] = Math.round(v * 255);
      dados[k + 3] = 255;
    }
    var t = new THREE.DataTexture(dados, N, N, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  }

  // Camada inerte: tudo devolve false, então o jogo usa o visual antigo
  function camadaInerte() {
    function nao() { return false; }
    return {
      ok: nao, atualizar: nao, tocar: nao, contato: nao, interromper: nao,
      pularEntrada: nao, ligarModelo: nao, qualidade: nao, limpar: nao,
      descartar: nao, estatisticas: function () { return null; }
    };
  }

  function criarCamada(opts) {
    opts = opts || {};
    try {
      var THREE = opts.THREE || global.THREE;
      if (!THREE || !opts.scene) throw new Error('Maegus: faltou THREE ou scene em criarCamada');
      return montarCamada(THREE, opts);
    } catch (e) {
      try { if (opts.onErro) opts.onErro(e); } catch (e2) { /* nunca travar o jogo */ }
      return camadaInerte();
    }
  }

  function montarCamada(THREE, opts) {
    var AZUL = rgb(MAEGUS.cores.fx), CLARO = rgb(MAEGUS.cores.claro),
        ARCO = rgb(MAEGUS.cores.arco), ESCURO = rgb(MAEGUS.cores.escuro);
    var MAXQ = QUALIDADES.alta;
    var MAX_PECAS = MAXQ.pecas + 12;   // folga: fios das lâminas e onda
    var MAX_PART = MAXQ.particulas, MAX_ANEL = MAXQ.aneis;
    var N_FITAS = 3, MAX_AM = MAXQ.amostras;
    var COMP_LAMINA = num(opts.comprimentoLamina, 0.45);
    var VIDA_FITA = 0.13;

    var ativa = true, tempo = 0, quadros = 0;
    var modoAuto = false, Q = QUALIDADES.media, nomeQ = 'media';
    var somaDt = 0, contaDt = 0;

    // ---------- estado lido do jogo ----------
    var E = { x: 0, y: 0, z: 0, fx: 1, fz: 0, dx: 0, dy: 0, dz: 0, chao: num(opts.chaoY, 0),
              ax: 1.5, ay: 0, az: 0, adx: 0, ady: 0, adz: 0, aAlt: 1.8,
              acao: 'parado', visivel: true, regen: false, lido: false, alvoLido: false };
    var cam = { dx: 1, dy: 0, dz: 0, ux: 0, uy: 1, uz: 0, vx: 0, vy: 0, vz: 1 };
    var V = new THREE.Vector3();
    var modelo = null, ossos = {}, sumiu = false;

    // ---------- recursos de GPU ----------
    function vec(c) { return { value: new THREE.Vector3(c[0], c[1], c[2]) }; }
    var ruido = texturaRuido(THREE);
    var U = { uRuido: { value: ruido }, uTempo: { value: 0 }, uAltura: { value: 720 },
              uAzul: vec(AZUL), uClaro: vec(CLARO), uEscuro: vec(ESCURO) };

    function material(vs, fs) {
      return new THREE.ShaderMaterial({
        uniforms: U, vertexShader: vs, fragmentShader: fs,
        transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide,
        blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
        blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
      });
    }
    function atributo(geo, nome, arr, tam, inst) {
      var a = inst ? new THREE.InstancedBufferAttribute(arr, tam) : new THREE.BufferAttribute(arr, tam);
      if (a.setUsage) a.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(nome, a);
      return a;
    }

    var gPeca = new THREE.InstancedBufferGeometry();
    gPeca.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    gPeca.setIndex([0, 1, 2, 0, 2, 3]);
    var pC = new Float32Array(MAX_PECAS * 3), pX = new Float32Array(MAX_PECAS * 3),
        pY = new Float32Array(MAX_PECAS * 3), pP = new Float32Array(MAX_PECAS * 4);
    var atPeca = [atributo(gPeca, 'iCentro', pC, 3, true), atributo(gPeca, 'iEixoX', pX, 3, true),
                  atributo(gPeca, 'iEixoY', pY, 3, true), atributo(gPeca, 'iPar', pP, 4, true)];

    var cilindro = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true);
    var gAnel = new THREE.InstancedBufferGeometry();
    gAnel.setIndex(cilindro.index);
    gAnel.setAttribute('position', cilindro.attributes.position);
    gAnel.setAttribute('uv', cilindro.attributes.uv);
    var aC = new Float32Array(MAX_ANEL * 3), aF = new Float32Array(MAX_ANEL * 4), aP = new Float32Array(MAX_ANEL * 4);
    var atAnel = [atributo(gAnel, 'iCentro', aC, 3, true), atributo(gAnel, 'iForma', aF, 4, true),
                  atributo(gAnel, 'iPar', aP, 4, true)];

    var gFita = new THREE.BufferGeometry();
    var fPos = new Float32Array(N_FITAS * MAX_AM * 6), fPar = new Float32Array(N_FITAS * MAX_AM * 4), fIdx = [];
    (function () {
      var i, j, b;
      for (i = 0; i < N_FITAS; i++) for (j = 0; j < MAX_AM - 1; j++) {
        b = (i * MAX_AM + j) * 2;
        fIdx.push(b, b + 1, b + 3, b, b + 3, b + 2);
      }
    })();
    gFita.setIndex(fIdx);
    var atFita = [atributo(gFita, 'position', fPos, 3, false), atributo(gFita, 'aFita', fPar, 2, false)];

    var gPart = new THREE.BufferGeometry();
    var qPos = new Float32Array(MAX_PART * 3), qVel = new Float32Array(MAX_PART * 3),
        qCor = new Float32Array(MAX_PART * 4), qPar = new Float32Array(MAX_PART * 3);
    var atPart = [atributo(gPart, 'position', qPos, 3, false), atributo(gPart, 'aVel', qVel, 3, false),
                  atributo(gPart, 'aCor', qCor, 4, false), atributo(gPart, 'aPar', qPar, 3, false)];

    var mPeca = new THREE.Mesh(gPeca, material(VERT_PECA, FRAG_PECA));
    var mAnel = new THREE.Mesh(gAnel, material(VERT_ANEL, FRAG_ANEL));
    var mFita = new THREE.Mesh(gFita, material(VERT_FITA, FRAG_FITA));
    var mPart = new THREE.Points(gPart, material(VERT_PART, FRAG_PART));
    var malhas = [mPeca, mAnel, mFita, mPart];
    var grupo = new THREE.Group();
    grupo.name = 'maegus-camada-visual';
    malhas.forEach(function (m, i) {
      m.frustumCulled = false;
      m.renderOrder = 5 + i;
      m.matrixAutoUpdate = false;
      m.raycast = function () {}; // não atrapalha cliques/toques do jogo
      grupo.add(m);
    });
    function contarInst(geo, n) { geo.instanceCount = n; geo.maxInstancedCount = n; }
    contarInst(gPeca, 0); contarInst(gAnel, 0); gPart.setDrawRange(0, 0);

    // ---------- reservas fixas (nada é criado durante a luta) ----------
    var pecas = [], parts = [], aneis = [], fitas = [], i, j;
    for (i = 0; i < MAXQ.pecas; i++) pecas.push({ viva: false });
    for (i = 0; i < MAX_PART; i++) parts.push({ viva: false });
    for (i = 0; i < MAX_ANEL; i++) aneis.push({ viva: false });
    for (i = 0; i < N_FITAS; i++) {
      fitas.push({ am: [], n: 0, liga: false, larg: 0.15 });
      for (j = 0; j < MAX_AM; j++) fitas[i].am.push({ bx: 0, by: 0, bz: 0, tx: 0, ty: 0, tz: 0, t: 0 });
    }
    var curPeca = 0, curPart = 0, curAnel = 0, nPeca = 0, nPartViva = 0;
    // lam[0] = esquerda, lam[1] = direita
    var lam = [{ bx: 0, by: 0, bz: 0, tx: 0, ty: 0, tz: 0, ux: 1, uy: 0, uz: 0 },
               { bx: 0, by: 0, bz: 0, tx: 0, ty: 0, tz: 0, ux: 1, uy: 0, uz: 0 }];
    var onda = { viva: false, x: 0, z: 0, x0: 0, z0: 0, fx: 1, fz: 0, d: 0, marca: 0, sem: 0 };
    var cena = null;

    // ---------- ossos ----------
    var PROCURA = {
      maoE: /LeftHand$/i, maoD: /RightHand$/i, antebracoE: /LeftForeArm$/i, antebracoD: /RightForeArm$/i,
      bracoE: /LeftArm$/i, bracoD: /RightArm$/i, peE: /LeftFoot$/i, peD: /RightFoot$/i,
      joelhoE: /LeftLeg$/i, joelhoD: /RightLeg$/i, coxaE: /LeftUpLeg$/i, coxaD: /RightUpLeg$/i,
      cabeca: /Head$/i, peito: /Spine2$/i, quadril: /Hips$/i
    };
    // Reserva quando falta um osso: [frente, altura, lado] em metros
    var ESTIMA = {
      maoE: [0.45, 1.2, 0.16], maoD: [0.42, 1.12, -0.18], antebracoE: [0.22, 1.16, 0.22], antebracoD: [0.18, 1.1, -0.22],
      bracoE: [0, 1.4, 0.2], bracoD: [0, 1.4, -0.2], peE: [0.16, 0.08, 0.14], peD: [-0.14, 0.08, -0.14],
      joelhoE: [0.16, 0.5, 0.12], joelhoD: [0, 0.48, -0.12], coxaE: [0, 0.88, 0.1], coxaD: [0, 0.88, -0.1],
      cabeca: [0.05, 1.6, 0], peito: [0, 1.3, 0], quadril: [0, 0.92, 0]
    };
    function ligarModelo(m, manuais) {
      var k;
      modelo = m || null; ossos = {};
      if (modelo && modelo.traverse) modelo.traverse(function (o) {
        for (var nome in PROCURA) if (!ossos[nome] && o.name && PROCURA[nome].test(o.name)) ossos[nome] = o;
      });
      if (manuais) for (k in manuais) if (manuais[k]) ossos[k] = manuais[k];
      return true;
    }
    // Posição no mundo. Usa sempre o mesmo vetor: copiar logo.
    function osso(nome) {
      var o = ossos[nome];
      if (o && o.getWorldPosition) { o.getWorldPosition(V); return V; }
      var e = ESTIMA[nome] || ESTIMA.peito;
      return V.set(E.x + E.fx * e[0] - E.fz * e[2], E.y + e[1], E.z + E.fz * e[0] + E.fx * e[2]);
    }

    // ---------- emissores ----------
    function quant(n) { return Math.max(1, Math.round(n * Q.densidade)); }

    function emitir(tipo, x, y, z, vx, vy, vz, vida, tam, cor, soma, grav, freio, alfa) {
      var p = parts[curPart % Q.particulas];
      curPart = (curPart + 1) % Q.particulas;
      p.viva = true; p.t = 0; p.tipo = tipo; p.x = x; p.y = y; p.z = z;
      p.vx = vx; p.vy = vy; p.vz = vz; p.vida = vida; p.tam = tam; p.cor = cor;
      p.soma = soma; p.grav = grav; p.freio = freio; p.alfa = alfa;
    }
    function espalhar(x, y, z, n, forca, dx, dy, dz, escura) {
      var k, a, e, h, s;
      for (k = quant(n); k > 0; k--) {
        a = rnd() * 6.283; e = rnd() * 2 - 1; h = Math.sqrt(1 - e * e);
        s = forca * (0.45 + 0.75 * rnd());
        emitir(0, x, y, z, h * Math.cos(a) * s + (dx || 0) * forca, (e * 0.8 + 0.25) * s + (dy || 0) * forca,
          h * Math.sin(a) * s + (dz || 0) * forca,
          escura ? 0.3 + 0.25 * rnd() : 0.16 + 0.22 * rnd(), 0.13 + 0.16 * rnd(),
          escura ? ESCURO : (rnd() < 0.35 ? CLARO : AZUL), escura ? 0 : 1, escura ? 11 : 7, 2.2, 1);
      }
    }
    function faiscas(x, y, z, n, forca, dx, dy, dz) { espalhar(x, y, z, n, forca, dx, dy, dz, false); }
    function lascas(x, y, z, n, forca, dx, dy, dz) { espalhar(x, y, z, n, forca, dx, dy, dz, true); }
    function nevoa(x, y, z, n, raio, sobe, tam) {
      var k, a, r, preta;
      for (k = quant(n); k > 0; k--) {
        a = rnd() * 6.283; r = raio * Math.sqrt(rnd()); preta = rnd() < 0.55;
        emitir(1, x + Math.cos(a) * r, y + rnd() * 0.15, z + Math.sin(a) * r,
          Math.cos(a) * raio * 0.7, sobe * (0.5 + rnd()), Math.sin(a) * raio * 0.7,
          0.45 + 0.45 * rnd(), tam * (0.7 + 0.6 * rnd()),
          preta ? ESCURO : ARCO, preta ? 0 : 1, 0, 1.6, preta ? 0.5 : 0.26);
      }
    }
    function implodir(x, y, z, n, raio) {
      var k, a, e, h, t = 0.28;
      for (k = quant(n); k > 0; k--) {
        a = rnd() * 6.283; e = rnd() * 2 - 1; h = Math.sqrt(1 - e * e);
        emitir(0, x + h * Math.cos(a) * raio, y + e * raio, z + h * Math.sin(a) * raio,
          -h * Math.cos(a) * raio / t, -e * raio / t, -h * Math.sin(a) * raio / t,
          t, 0.26, rnd() < 0.4 ? CLARO : AZUL, 1, 0, 0, 0.9);
      }
    }

    function peca(tipo, modo, x, y, z, lx0, ly0, lx1, ly1, rot, dur, alfa) {
      var p = pecas[curPeca % Q.pecas];
      curPeca = (curPeca + 1) % Q.pecas;
      p.viva = true; p.t = 0; p.tipo = tipo; p.modo = modo; p.x = x; p.y = y; p.z = z;
      p.lx0 = lx0; p.ly0 = ly0; p.lx1 = lx1; p.ly1 = ly1; p.rot = rot; p.dur = dur; p.alfa = alfa;
      p.fx = E.fx; p.fz = E.fz; p.ux = 1; p.uy = 0; p.uz = 0;
      p.atraso = 0; p.segue = 0; p.sem = rnd();
      return p;
    }
    function corte(x, y, z, tam, rot, sobe, dur) {
      var s = sobe ? 1 : -1;
      return peca(CORTE, TELA, x, y, z, tam * 0.8, s * tam * 0.8, tam, s * tam, rot, dur, 1);
    }
    function rasgo(x, y, z, comp, larg, rot, dur) { return peca(RASGO, TELA, x, y, z, comp * 0.85, larg, comp, larg, rot, dur, 1); }
    function clarao(x, y, z, tam, dur) { return peca(CLARAO, TELA, x, y, z, tam * 0.5, tam * 0.5, tam, tam, 0, dur, 1); }
    function cratera(x, z, r, dur) { return peca(CRATERA, CHAO, x, E.chao + 0.02, z, r * 0.5, r * 0.5, r, r, rnd() * 6.28, dur, 1); }
    function anelChao(x, z, r, dur) { return peca(ANEL, CHAO, x, E.chao + 0.03, z, r * 0.15, r * 0.15, r, r, 0, dur, 0.9); }
    function risco(x, z, comp, larg, rot, dur) { return peca(RISCO, CHAO, x, E.chao + 0.025, z, comp, larg, comp, larg, rot, dur, 0.95); }

    function pecaEixo(tipo, x0, y0, z0, x1, y1, z1, esp, dur, alfa) {
      var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
      var d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001, m = d / 2 + esp * 0.6;
      var p = peca(tipo, EIXO, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, esp, m, esp, 0, dur, alfa);
      p.ux = dx / d; p.uy = dy / d; p.uz = dz / d;
      return p;
    }

    // Imagem residual na pose real daquele instante, com chifres e lâminas
    var MEMBROS = [['quadril', 'peito', 0.17], ['peito', 'cabeca', 0.10],
      ['bracoE', 'antebracoE', 0.065], ['antebracoE', 'maoE', 0.055], ['bracoD', 'antebracoD', 0.065], ['antebracoD', 'maoD', 0.055],
      ['coxaE', 'joelhoE', 0.095], ['joelhoE', 'peE', 0.07], ['coxaD', 'joelhoD', 0.095], ['joelhoD', 'peD', 0.07]];
    function fantasma(ordem) {
      if ((ordem % 3) >= Q.fantasmas) return;
      var k, m, a, x, y, z, hx, hy, hz, nx, ny, nz, d, l;
      for (k = 0; k < MEMBROS.length; k++) {
        m = MEMBROS[k];
        a = osso(m[0]); x = a.x; y = a.y; z = a.z;
        a = osso(m[1]);
        pecaEixo(CAPSULA, x, y, z, a.x, a.y, a.z, m[2], 0.24, 0.6);
      }
      a = osso('peito'); x = a.x; y = a.y; z = a.z;
      a = osso('cabeca'); hx = a.x; hy = a.y; hz = a.z;
      // "pra cima" da cabeça, pra funcionar também de ponta-cabeça
      nx = hx - x; ny = hy - y; nz = hz - z;
      d = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= d; ny /= d; nz /= d;
      for (k = -1; k <= 1; k += 2) {
        x = -E.fz * k * 0.08; z = E.fx * k * 0.08;
        pecaEixo(CAPSULA, hx + x + nx * 0.12, hy + ny * 0.12, hz + z + nz * 0.12,
          hx + x * 2 + nx * 0.34, hy + ny * 0.34, hz + z * 2 + nz * 0.34, 0.025, 0.24, 0.7);
      }
      for (k = 0; k < 2; k++) {
        l = lam[k];
        pecaEixo(FIO, l.bx, l.by, l.bz, l.tx, l.ty, l.tz, 0.05, 0.2, 0.7);
      }
    }

    function anel(segue, x, y, z, r0, r1, alt, tx, tz, giro, dur) {
      var a = aneis[curAnel % Q.aneis];
      curAnel = (curAnel + 1) % Q.aneis;
      a.viva = true; a.t = 0; a.segue = segue; a.x = x; a.y = y; a.z = z; a.r0 = r0; a.r1 = r1;
      a.alt = alt; a.tx = tx; a.tz = tz; a.giro = giro; a.dur = dur;
      return a;
    }
    function prender(dur) {
      var h = E.aAlt / 1.8;
      anel(true, 0, 0.42 * h, 0, 1.3, 0.44, 0.20, 0.10, 0.14, 0.9, dur);
      anel(true, 0, 0.90 * h, 0, 1.5, 0.42, 0.24, -0.16, 0.08, -1.2, dur);
      anel(true, 0, 1.36 * h, 0, 1.3, 0.40, 0.20, 0.12, -0.12, 1.0, dur);
      nevoa(E.ax, E.chao + 0.1, E.az, 8, 0.7, 0.5, 0.6);
    }
    function quebrarAneis() {
      var k, a, q, x, y, z;
      for (k = 0; k < aneis.length; k++) {
        a = aneis[k];
        if (!a.viva || a.t > a.dur - 0.12) continue;
        a.t = a.dur - 0.12;
        x = a.x + (a.segue ? E.ax : 0); y = a.y + (a.segue ? E.ay : 0); z = a.z + (a.segue ? E.az : 0);
        for (q = 0; q < 4; q++)
          lascas(x + Math.cos(q * 1.57) * a.r1, y, z + Math.sin(q * 1.57) * a.r1, 1, 2.4, Math.cos(q * 1.57) * 0.6, 0.2, Math.sin(q * 1.57) * 0.6);
      }
    }

    // ---------- composições ----------
    function impacto(x, y, z, forca) {
      var t = 0.35 + 0.4 * forca, giro = rnd() * 0.5 - 0.25;
      rasgo(x, y, z, t, t * 0.34, 0.75 + giro, 0.2);
      rasgo(x, y, z, t * 0.85, t * 0.28, -0.7 + giro, 0.2).atraso = 0.025;
      clarao(x, y, z, 0.35 + 0.45 * forca, 0.13);
      faiscas(x, y, z, 7 + 9 * forca, 2.4 + 2 * forca, E.fx * 0.5, 0.1, E.fz * 0.5);
      if (forca > 0.8) {
        lascas(x, y, z, 6, 2.6, E.fx * 0.4, 0.2, E.fz * 0.4);
        peca(ANEL, TELA, x, y, z, 0.15, 0.15, 0.85 * forca, 0.85 * forca, 0, 0.22, 0.8);
      }
    }
    function pancadaChao(x, z, r, dur) {
      cratera(x, z, r, dur);
      anelChao(x, z, r * 1.15, 0.34);
      clarao(x, E.chao + 0.25, z, r * 0.95, 0.18);
      faiscas(x, E.chao + 0.08, z, 18 * r, 3.2, 0, 0.45, 0);
      lascas(x, E.chao + 0.08, z, 9 * r, 2.8, 0, 0.6, 0);
      nevoa(x, E.chao + 0.08, z, 9 * r, r * 0.7, 0.5, 0.6);
    }
    function explosao(x, y, z, r) {
      var k;
      clarao(x, y, z, r * 1.6, 0.34);
      for (k = 0; k < 5; k++)
        rasgo(x, y, z, r * (1.0 + 0.35 * rnd()), r * 0.2, k * 0.628 + rnd() * 0.2, 0.42).atraso = k * 0.025;
      cratera(x, z, r, 1.0);
      anelChao(x, z, r * 1.6, 0.45);
      peca(ANEL, TELA, x, y, z, 0.2, 0.2, r * 1.35, r * 1.35, 0, 0.36, 0.9);
      faiscas(x, y, z, 34, 5.2, 0, 0.2, 0);
      lascas(x, y, z, 16, 4.2, 0, 0.35, 0);
      nevoa(x, E.chao + 0.15, z, 14, r * 0.8, 0.8, 0.9);
    }
    // Some ou surge por uma fenda vertical rasgada no ar
    function fenda(x, y, z) {
      rasgo(x, y + 0.95, z, 1.25, 0.42, 1.5708, 0.34);
      rasgo(x, y + 0.95, z, 0.8, 0.2, 1.32, 0.26).atraso = 0.04;
      clarao(x, y + 1.0, z, 1.25, 0.22);
      faiscas(x, y + 1.0, z, 18, 3.4, 0, 0.1, 0);
      nevoa(x, y + 0.3, z, 12, 0.5, 1.1, 0.7);
    }

    // ---------- avisos à integração ----------
    function chamar(nome, dado) {
      if (typeof opts[nome] !== 'function') return;
      try { opts[nome](dado); }
      catch (e) { if (global.console && console.error) console.error('[Maegus] erro em ' + nome, e); }
    }
    function avisarNocaute(c, fase) {
      if (fase === 'garantirQueda') { if (c.avisou) return; c.avisou = true; }
      chamar('onNocaute', { golpe: c.nome, fase: fase, t: c.t });
    }

    // ---------- linhas do tempo (tempos vindos dos dados) ----------
    var LINHAS = {}, ACERTO = {};
    function cada(c, k, intervalo, dt) {
      c[k] = (c[k] || 0) + dt;
      if (c[k] < intervalo) return false;
      c[k] = 0; return true;
    }
    function ligarFita(k, larg) { fitas[k].liga = true; fitas[k].larg = larg; }
    // Pouso: vale a altura real do lutador; sem ela, a janela do golpe
    function pousou(c, t0, t1) {
      if (c.pousou) return false;
      if (E.y > E.chao + 0.15) c.subiu = true;
      var ja = c.t >= t1 || (c.subiu ? (c.t >= t0 * 0.9 && E.y <= E.chao + 0.06) : c.t >= (t0 + t1) / 2);
      if (ja) c.pousou = true;
      return ja;
    }

    // ----- básicos -----
    function basico(nome, desenho, usaFitas, quadroExtra) {
      var d = MAEGUS.basicos[nome], t0 = d.a0 * d.dur, t1 = d.a1 * d.dur;
      LINHAS[nome] = {
        dur: d.dur,
        ev: [[t0, desenho]],
        quadro: function (c, dt) {
          if (c.t >= t0 - 0.05 && c.t <= t1 + 0.02)
            for (var k = 0; k < usaFitas.length; k++) ligarFita(usaFitas[k], d.trailW);
          if (quadroExtra) quadroExtra(c, dt, t0, t1);
        }
      };
    }
    basico('leve', function () {
      corte(E.x + E.fx * 0.5, E.y + 1.15, E.z + E.fz * 0.5, 0.58, -0.3, false, 0.17).segue = 1;
      faiscas(lam[1].tx, lam[1].ty, lam[1].tz, 5, 2, E.fx * 0.5, 0, E.fz * 0.5);
    }, [1]);
    basico('medio', function () {
      corte(E.x + E.fx * 0.4, E.y + 1.05, E.z + E.fz * 0.4, 0.88, 0.25, true, 0.24).segue = 1;
      risco(E.x + E.fx * 0.65, E.z + E.fz * 0.65, 0.42, 0.16, 0, 0.35);
      faiscas(E.x + E.fx * 0.75, E.y + 0.7, E.z + E.fz * 0.75, 9, 2.4, E.fx * 0.2, 0.8, E.fz * 0.2);
    }, [1]);
    basico('pesado', function () {
      corte(E.x + E.fx * 0.4, E.y + 1.15, E.z + E.fz * 0.4, 0.98, 0.1, false, 0.24).segue = 1;
      var p = corte(E.x + E.fx * 0.28, E.y + 1.1, E.z + E.fz * 0.28, 0.8, -0.15, false, 0.24);
      p.segue = 1; p.atraso = 0.035;
    }, [0, 1], function (c, dt, t0, t1) {
      if (pousou(c, t0, t1)) {
        pancadaChao(E.x + E.fx * 0.7, E.z + E.fz * 0.7, 0.85, 0.65);
        risco(E.x + E.fx * 1.0, E.z + E.fz * 1.0, 0.5, 0.22, 0, 0.45);
      }
    });
    basico('baixo', function () {
      var p = peca(CORTE, CHAO, E.x, E.chao + 0.12, E.z, 0.8, 0.8, 1.1, 1.1, 0, 0.26, 1);
      p.segue = 1;
      nevoa(E.x + E.fx * 0.4, E.chao + 0.05, E.z + E.fz * 0.4, 4, 0.5, 0.2, 0.4);
    }, [2], function (c, dt, t0, t1) {
      if (c.t >= t0 && c.t <= t1 && cada(c, 'k0', 0.035, dt)) {
        var o = osso('peD');
        faiscas(o.x + E.fx * 0.15, E.chao + 0.05, o.z + E.fz * 0.15, 2, 1.8, 0, 0.4, 0);
      }
    });
    basico('aereo', function () {
      corte(E.x + E.fx * 0.4, E.y + 0.85, E.z + E.fz * 0.4, 0.9, -0.65, false, 0.26).segue = 1;
      fantasma(0);
      faiscas(lam[1].tx, lam[1].ty, lam[1].tz, 6, 2.2, E.fx * 0.4, -0.5, E.fz * 0.4);
    }, [0, 1]);
    basico('chute', function () {
      corte(E.x + E.fx * 0.5, E.y + 0.95, E.z + E.fz * 0.5, 0.64, 0.2, true, 0.18).segue = 1;
      var o = osso('peD');
      faiscas(o.x + E.fx * 0.2, o.y, o.z + E.fz * 0.2, 5, 2, E.fx * 0.6, 0.1, E.fz * 0.6);
    }, [2]);

    // ----- dash -----
    LINHAS.dash = {
      dur: MAEGUS.dash.durBase,
      ev: [
        [0, function (c) {
          fantasma(0);
          risco(E.x, E.z, 0.45, 0.14, 0, 0.3).fx = c.dx; pecaUltima().fz = c.dz;
          nevoa(E.x - c.dx * 0.2, E.chao + 0.1, E.z - c.dz * 0.2, 6, 0.3, 0.35, 0.5);
        }],
        [MAEGUS.dash.durBase * 0.36, function () { fantasma(1); }],
        [MAEGUS.dash.durBase * 0.72, function () { fantasma(2); }]
      ],
      quadro: function (c, dt) {
        ligarFita(0, 0.14); ligarFita(1, 0.14);
        if (cada(c, 'k0', 0.03, dt)) {
          var h = 0.4 + rnd() * 1.0;
          pecaEixo(RASGO, E.x - c.dx * 0.95, E.y + h, E.z - c.dz * 0.95, E.x - c.dx * 0.15, E.y + h, E.z - c.dz * 0.15, 0.06, 0.15, 0.85);
          faiscas(E.x - c.dx * 0.3, E.y + h, E.z - c.dz * 0.3, 1, 1.4, -c.dx, 0, -c.dz);
        }
      }
    };
    function pecaUltima() { return pecas[(curPeca - 1 + Q.pecas) % Q.pecas]; }

    // ----- Blue Claw Rush -----
    (function () {
      var d = MAEGUS.especiais.blueClawRush, t0 = d.a0 * d.dur, t1 = d.a1 * d.dur;
      LINHAS.blueClawRush = {
        dur: d.dur,
        ev: [
          [d.spawnU * d.dur, function () {
            clarao(E.x, E.y + 0.9, E.z, 0.7, 0.16);
            anelChao(E.x, E.z, 0.8, 0.28);
            nevoa(E.x - E.fx * 0.2, E.chao + 0.1, E.z - E.fz * 0.2, 9, 0.4, 0.5, 0.6);
          }],
          [t1, function () {
            nevoa(E.x, E.chao + 0.1, E.z, 5, 0.4, 0.4, 0.5);
            risco(E.x + E.fx * 0.35, E.z + E.fz * 0.35, 0.6, 0.2, 0, 0.45);
          }]
        ],
        quadro: function (c, dt) {
          if (c.t < t0 || c.t > t1) return;
          ligarFita(0, d.trailW); ligarFita(1, d.trailW);
          if (cada(c, 'k0', 0.09, dt)) {
            c.par = !c.par;
            corte(E.x + E.fx * 0.55, E.y + (c.par ? 0.95 : 0.75), E.z + E.fz * 0.55, 0.76, c.par ? 0.35 : -0.35, c.par, 0.18).segue = 1;
            risco(E.x, E.z, 0.36, 0.15, 0, 0.38);
            faiscas(E.x + E.fx * 0.75, E.y + 0.8, E.z + E.fz * 0.75, 4, 2.4, E.fx * 0.4, 0.2, E.fz * 0.4);
          }
          if (cada(c, 'k1', 0.17, dt)) { c.nf = (c.nf || 0) + 1; fantasma(c.nf); }
        }
      };
    })();

    // ----- Blue Wave -----
    (function () {
      var d = MAEGUS.especiais.blueWave, t0 = d.a0 * d.dur;
      LINHAS.blueWave = {
        dur: d.dur,
        ev: [[d.spawnU * d.dur, function () {
          corte(E.x + E.fx * 0.4, E.y + 0.7, E.z + E.fz * 0.4, 0.92, -0.35, false, 0.24);
          clarao(E.x + E.fx * 0.5, E.chao + 0.3, E.z + E.fz * 0.5, 0.75, 0.16);
          cratera(E.x + E.fx * 0.5, E.z + E.fz * 0.5, 0.5, 0.6);
          faiscas(E.x + E.fx * 0.5, E.chao + 0.1, E.z + E.fz * 0.5, 10, 2.8, E.fx * 0.4, 0.4, E.fz * 0.4);
          onda.viva = true; onda.fx = E.fx; onda.fz = E.fz; onda.x0 = E.x; onda.z0 = E.z;
          onda.d = 0.4; onda.marca = 0.4; onda.sem = rnd();
          onda.x = E.x + E.fx * 0.4; onda.z = E.z + E.fz * 0.4;
        }]],
        quadro: function (c) { if (c.t > d.spawnU * d.dur - 0.08 && c.t < t0 + 0.12) ligarFita(1, d.trailW); }
      };
    })();
    var VEL_ONDA = 7.5; // m/s, valor escrito em especiais.blueWave.comportamento
    function matarOnda() {
      if (!onda.viva) return;
      onda.viva = false;
      nevoa(onda.x, E.chao + 0.15, onda.z, 9, 0.45, 0.6, 0.6);
      anelChao(onda.x, onda.z, 0.65, 0.26);
      faiscas(onda.x, E.chao + 0.3, onda.z, 7, 2, onda.fx * 0.3, 0.4, onda.fz * 0.3);
    }
    function avancarOnda(dt, est) {
      if (!onda.viva) return;
      var o = est.onda, p;
      if (o) {
        if (o.ativa === false) { matarOnda(); return; }
        p = o.pos || o; onda.x = num(p.x, onda.x); onda.z = num(p.z, onda.z);
        onda.d = Math.sqrt((onda.x - onda.x0) * (onda.x - onda.x0) + (onda.z - onda.z0) * (onda.z - onda.z0));
      } else {
        onda.d += VEL_ONDA * dt;
        onda.x = onda.x0 + onda.fx * onda.d; onda.z = onda.z0 + onda.fz * onda.d;
      }
      if (onda.d >= MAEGUS.especiais.blueWave.reach) { matarOnda(); return; }
      if (onda.d - onda.marca >= 0.42) {
        onda.marca = onda.d;
        p = risco(onda.x - onda.fx * 0.2, onda.z - onda.fz * 0.2, 0.34, 0.2, 0, 0.42); p.fx = onda.fx; p.fz = onda.fz;
        nevoa(onda.x - onda.fx * 0.3, E.chao + 0.08, onda.z - onda.fz * 0.3, 2, 0.25, 0.4, 0.45);
        faiscas(onda.x, E.chao + 0.15, onda.z, 3, 2, -onda.fx * 0.2, 0.7, -onda.fz * 0.2);
      }
    }
    function desenharOnda() {
      if (!onda.viva) return;
      // topo em 0,84 m: a imagem respeita a altura de acerto de 0,90 m
      gravar(CRISTA, 0.5, onda.sem, 1, TELA, onda.x, E.chao + 0.42, onda.z, 0.62, 0.42, 0, onda.fx, onda.fz, 0, 0, 0);
      if (nomeQ !== 'baixa') {
        gravar(CRISTA, 0.5, onda.sem + 0.3, 0.7, TELA, onda.x - onda.fx * 0.36, E.chao + 0.31, onda.z - onda.fz * 0.36, 0.48, 0.31, 0, onda.fx, onda.fz, 0, 0, 0);
        gravar(CRISTA, 0.5, onda.sem + 0.6, 0.45, TELA, onda.x - onda.fx * 0.66, E.chao + 0.21, onda.z - onda.fz * 0.66, 0.36, 0.21, 0, onda.fx, onda.fz, 0, 0, 0);
      }
    }

    // ----- Ground Break -----
    (function () {
      var d = MAEGUS.especiais.groundBreak, t0 = d.a0 * d.dur, t1 = d.a1 * d.dur, ts = d.spawnU * d.dur;
      LINHAS.groundBreak = {
        dur: d.dur,
        ev: [
          [ts, function () {
            anelChao(E.x, E.z, 0.85, 0.3);
            nevoa(E.x, E.chao + 0.08, E.z, 8, 0.4, 0.3, 0.55);
            fantasma(0);
          }],
          [t0, function () { if (!cena.pousou) corte(E.x + E.fx * 0.35, E.y + 0.9, E.z + E.fz * 0.35, 1.0, -0.2, false, 0.24).segue = 1; }]
        ],
        quadro: function (c, dt) {
          if (c.t >= ts && !c.pousou) {
            ligarFita(0, d.trailW); ligarFita(1, d.trailW);
            if (cada(c, 'k0', 0.13, dt)) { c.nf = (c.nf || 0) + 1; fantasma(c.nf); }
          }
          if (c.t >= ts && pousou(c, t0, t1)) {
            // raio 1,30 m = alcance real do impacto
            var k, a, x, z, p;
            pancadaChao(E.x, E.z, 1.3, 1.0);
            for (k = 0; k < 4; k++) {
              a = k * 1.5708 + 0.5 + rnd() * 0.4; x = Math.cos(a); z = Math.sin(a);
              p = risco(E.x + x * 0.75, E.z + z * 0.75, 0.52, 0.15, 0, 0.7); p.fx = x; p.fz = z;
            }
            for (k = -1; k <= 1; k++)
              rasgo(E.x + E.fx * k * 0.4, E.chao + 0.5, E.z + E.fz * k * 0.4, 0.6 - Math.abs(k) * 0.15, 0.16, 1.5708 - k * 0.35, 0.28).atraso = Math.abs(k) * 0.03;
          }
        }
      };
    })();

    // ----- ultimates: preparo e erro (sem contato) -----
    function preparoUltimate(alcance) {
      return {
        dur: 0.75,
        ev: [
          [0, function () {
            clarao(E.x, E.y + 1.2, E.z, 1.0, 0.24);
            anelChao(E.x, E.z, 1.3, 0.36);
            nevoa(E.x, E.chao + 0.1, E.z, 12, 0.6, 0.9, 0.75);
            faiscas(E.x, E.y + 1.0, E.z, 14, 3, 0, 0.3, 0);
          }],
          // Só chega aqui se o jogo NÃO confirmou: anéis fecham no vazio
          [0.16, function () {
            var m = alcance * 0.5, x = E.x + E.fx * m, z = E.z + E.fz * m;
            anel(false, x, E.chao + 0.5, z, 1.2, 0.12, 0.2, 0.1, 0.1, 1.2, 0.34);
            anel(false, x, E.chao + 1.05, z, 1.3, 0.12, 0.2, -0.12, 0.08, -1.2, 0.34);
          }],
          [0.46, function () {
            var m = alcance * 0.5;
            lascas(E.x + E.fx * m, E.chao + 0.8, E.z + E.fz * m, 8, 2, 0, 0.1, 0);
            nevoa(E.x + E.fx * m, E.chao + 0.5, E.z + E.fz * m, 5, 0.3, 0.3, 0.5);
          }]
        ],
        quadro: null
      };
    }
    LINHAS.bloodOfTheGod = preparoUltimate(MAEGUS.ultimates.bloodOfTheGod.reach);
    LINHAS.lastHunt = preparoUltimate(MAEGUS.ultimates.lastHunt.reach);

    // ----- Blood of the God acertado -----
    (function () {
      var d = MAEGUS.ultimates.bloodOfTheGod, fim = TEMPOS_NOCAUTE.bloodOfTheGod.golpeFinal;
      var us = (opts.cortesBlood && opts.cortesBlood.length) ? opts.cortesBlood : [0.20, 0.36, 0.52, 0.68];
      var ANG = [0.7, -0.65, 0.12, 1.25];
      var ev = [[0, function () { prender(fim); clarao(E.ax, E.ay + 1, E.az, 0.9, 0.2); anelChao(E.ax, E.az, 1.2, 0.4); }]];
      us.forEach(function (u, k) {
        ev.push([u * d.cineDur, function () {
          var y = E.ay + 1.0, a = ANG[k % 4];
          rasgo(E.ax, y, E.az, 1.15 + k * 0.08, 0.26, a, 0.32);
          rasgo(E.ax, y + 0.16, E.az, 0.85, 0.14, a, 0.28).atraso = 0.03;
          rasgo(E.ax, y - 0.16, E.az, 0.85, 0.14, a, 0.28).atraso = 0.06;
          corte(E.ax, y, E.az, 1.0, a * 0.5, k % 2 === 0, 0.24);
          clarao(E.ax, y, E.az, 0.7, 0.14);
          faiscas(E.ax, y, E.az, 13, 3.6, Math.cos(a) * E.fx * 0.4, Math.sin(a) * 0.4, Math.cos(a) * E.fz * 0.4);
          fantasma(k);
        }]);
      });
      ev.push([fim - 0.34, function () { implodir(E.ax, E.ay + 1, E.az, 26, 1.7); }]);
      ev.push([fim, function () {
        quebrarAneis();
        explosao(E.ax, E.ay + 0.95, E.az, 1.55);
        avisarNocaute(cena, 'golpeFinal');
      }]);
      ev.sort(function (a, b) { return a[0] - b[0]; });
      ACERTO.bloodOfTheGod = {
        dur: d.cineDur, ev: ev,
        quadro: function (c, dt) {
          if (c.t >= fim) return;
          ligarFita(0, d.trailW); ligarFita(1, d.trailW);
          if (cada(c, 'k0', 0.1, dt)) {
            var a = c.t * 5, x = Math.cos(a) * 0.85, z = Math.sin(a) * 0.85;
            nevoa(E.ax + x, E.chao + 0.15, E.az + z, 1, 0.15, 0.9, 0.6);
            nevoa(E.ax - x, E.chao + 0.15, E.az - z, 1, 0.15, 0.9, 0.6);
          }
        }
      };
    })();

    // ----- Last Hunt acertado -----
    (function () {
      var d = MAEGUS.ultimates.lastHunt, T_SOME = 0.7, T_VOLTA = 1.6, T_FIM = TEMPOS_NOCAUTE.lastHunt.golpeFinal;
      ACERTO.lastHunt = {
        dur: d.cineDur,
        ev: [
          [0, function () { prender(T_SOME); clarao(E.ax, E.ay + 1, E.az, 0.8, 0.2); }],
          [T_SOME, function () { fantasma(0); fenda(E.x, E.y, E.z); }],
          [T_VOLTA, function () {
            fenda(E.x, E.y, E.z);
            corte(E.ax, E.ay + 1.05, E.az, 1.25, -0.3, false, 0.3);
            rasgo(E.ax, E.ay + 1.05, E.az, 1.2, 0.28, -0.55, 0.34);
            faiscas(E.ax, E.ay + 1.05, E.az, 16, 3.8, E.fx * 0.4, 0.1, E.fz * 0.4);
            prender(T_FIM - T_VOLTA);
          }],
          [T_FIM - 0.3, function () { implodir(E.ax, E.ay + 0.8, E.az, 24, 1.6); }],
          [T_FIM, function () {
            quebrarAneis();
            explosao(E.ax, E.ay + 0.8, E.az, 1.7);
            avisarNocaute(cena, 'golpeFinal');
          }]
        ],
        quadro: function (c, dt) {
          var a, r, x, z, p;
          if (c.t > T_SOME + 0.1 && c.t < T_VOLTA - 0.05) {
            // sumido: só as garras riscam o chão, fechando o cerco na presa
            if (cada(c, 'k0', 0.11, dt)) {
              c.ang = (c.ang === undefined ? 0 : c.ang) + 1.15;
              a = c.ang; r = mistura(1.9, 0.75, (c.t - T_SOME) / (T_VOLTA - T_SOME));
              x = E.ax + Math.cos(a) * r; z = E.az + Math.sin(a) * r;
              p = risco(x, z, 0.44, 0.16, 0, 0.42); p.fx = -Math.sin(a); p.fz = Math.cos(a);
              faiscas(x, E.chao + 0.08, z, 3, 1.8, 0, 0.6, 0);
              nevoa(x, E.chao + 0.1, z, 1, 0.15, 0.5, 0.5);
            }
          } else if (c.t >= T_VOLTA && c.t < T_FIM) {
            ligarFita(0, d.trailW); ligarFita(1, d.trailW);
            if (cada(c, 'k1', 0.08, dt)) {
              risco(E.ax, E.az, 0.36, 0.2, 0, 0.5);
              faiscas(E.ax, E.chao + 0.08, E.az, 4, 2.2, 0, 0.6, 0);
              nevoa(E.ax, E.chao + 0.08, E.az, 1, 0.25, 0.4, 0.5);
            }
            if (cada(c, 'k2', 0.24, dt)) { c.nf = (c.nf || 0) + 1; fantasma(c.nf); }
          }
        }
      };
    })();

    // ----- agarrão -----
    LINHAS.agarrao = {
      dur: MAEGUS.agarrao.dur,
      ev: [
        [0, function () { fantasma(0); nevoa(E.x, E.chao + 0.08, E.z, 6, 0.35, 0.3, 0.5); }],
        [0.55, function () {
          anel(true, 0, 0.6, 0, 1.0, 0.44, 0.2, 0.12, 0.1, 1.1, 0.7);
          anel(true, 0, 1.15, 0, 1.0, 0.42, 0.2, -0.14, 0.08, -1.1, 0.7);
          faiscas(E.ax, E.ay + 1.3, E.az, 9, 2.4, 0, 0.3, 0);
        }],
        [1.25, function () {
          quebrarAneis();
          corte(E.ax, E.ay + 0.8, E.az, 1.0, -0.4, false, 0.26);
          rasgo(E.ax, E.ay + 0.7, E.az, 0.9, 0.24, -0.6, 0.28);
          pancadaChao(E.ax, E.az, 0.95, 0.62);
        }]
      ],
      quadro: function (c, dt) {
        if (c.t < 0.55) {
          ligarFita(0, 0.14); ligarFita(1, 0.14);
          if (cada(c, 'k0', 0.07, dt)) faiscas(E.x, E.y + 0.8, E.z, 2, 1.8, 0, 0.2, 0);
        } else if (c.t < 1.25) {
          if (cada(c, 'k1', 0.14, dt)) faiscas(E.ax, E.ay + 0.6 + rnd() * 0.8, E.az, 2, 2, 0, 0.1, 0);
        } else if (c.t < 1.4) { ligarFita(0, 0.16); ligarFita(1, 0.16); }
      }
    };

    // ----- vitória -----
    LINHAS.vitoria = {
      dur: 2.7,
      ev: [
        [0.4, function () { clarao(lam[1].tx, lam[1].ty, lam[1].tz, 0.22, 0.25); }],
        [2.0, function () { osso('peito'); implodir(V.x, V.y, V.z, 14, 1.1); }],
        [2.2, function () { fantasma(0); fenda(E.x, E.y, E.z); anelChao(E.x, E.z, 1.1, 0.4); sumiu = true; }]
      ],
      quadro: function (c, dt) {
        if (c.t < 2.2 && cada(c, 'k0', 0.3, dt)) nevoa(E.x, E.chao + 0.08, E.z, 1, 0.45, 0.25, 0.5);
      }
    };

    // ----- ENTRADA: 5,2 s, coreografia do jogo, só a luz é daqui -----
    LINHAS.entrada = {
      dur: MAEGUS.entrada.dur,
      ev: [
        // rasgo preto no ar, no ponto alto de onde ele pende pelos pés
        [0, function () {
          var a = osso('peE'), x = a.x, y = a.y, z = a.z;
          a = osso('peD'); x = (x + a.x) / 2; y = Math.max(y, a.y); z = (z + a.z) / 2;
          rasgo(x, y + 0.08, z, 0.85, 0.2, 0, 1.5);
          clarao(x, y, z, 0.7, 0.24);
          nevoa(x, y, z, 8, 0.4, -0.35, 0.55);
        }],
        [1.7, function () {
          osso('quadril'); clarao(V.x, V.y, V.z, 0.6, 0.18);
          faiscas(V.x, V.y, V.z, 10, 2.4, 0, 0.1, 0);
          fantasma(0);
        }],
        [2.0, function () { fantasma(1); }],
        [2.3, function () { fantasma(2); }],
        [2.6, function () {
          // as marcas acabam até limpezaEm (4,9 s)
          pancadaChao(E.x, E.z, 1.15, MAEGUS.entrada.limpezaEm - 2.6);
          clarao(E.x, E.chao + 0.6, E.z, 1.4, 0.26);
          nevoa(E.x, E.chao + 0.1, E.z, 12, 0.9, 0.6, 0.85);
          rasgo(E.x - 0.45, E.chao + 0.45, E.z, 0.5, 0.13, 1.85, 0.3);
          rasgo(E.x + 0.45, E.chao + 0.45, E.z, 0.5, 0.13, 1.29, 0.3);
        }],
        [3.5, function () { clarao(lam[1].tx, lam[1].ty, lam[1].tz, 0.26, 0.28); }]
      ],
      quadro: function (c, dt) {
        var k, a;
        if (c.t < 1.7) {
          if (cada(c, 'k0', 0.12, dt)) {
            osso('quadril'); a = rnd() * 6.283; // ao redor, sem cobrir o corpo
            faiscas(V.x + Math.cos(a) * 0.65, V.y + rnd() * 1.2 - 0.6, V.z + Math.sin(a) * 0.65, 1, 0.9, 0, 0, 0);
          }
        } else if (c.t < 2.6) {
          ligarFita(0, 0.16); ligarFita(1, 0.16);
        } else if (c.t > 2.9 && c.t < 4.6) {
          if (cada(c, 'k1', 0.22, dt)) {
            k = rnd() < 0.7 ? 1 : 0;
            faiscas(lam[k].tx, lam[k].ty, lam[k].tz, 1, 0.9, 0, 0.2, 0);
          }
        }
      }
    };

    // ---------- controle de cena ----------
    function iniciar(nome, linha, confirmado) {
      encerrar('troca');
      cena = { nome: nome, linha: linha, t: 0, prox: 0, confirmado: confirmado, avisou: false, dx: E.fx, dz: E.fz };
      sumiu = false;
    }
    function encerrar(motivo) {
      var c = cena;
      if (!c) return;
      cena = null;
      if (c.nome === 'entrada') chamar('onDePe', { motivo: motivo });
      if (c.confirmado) {
        quebrarAneis();
        if (motivo !== 'limpar') avisarNocaute(c, 'garantirQueda');
      }
    }
    function avancarCena(dt, est) {
      var c = cena, ev;
      if (!c) return;
      c.t += dt;
      // tempo do jogo manda; nunca volta pra trás
      if (est.golpe === c.nome && num(est.tGolpe, -1) > c.t) c.t = est.tGolpe;
      ev = c.linha.ev;
      while (c.prox < ev.length && c.t >= ev[c.prox][0]) ev[c.prox++][1](c);
      if (c.linha.quadro) c.linha.quadro(c, dt);
      if (c.t >= c.linha.dur) encerrar('fim');
    }

    // ---------- leitura por quadro ----------
    function lerEstado(est) {
      var p = est.pos, o, op, m, nx, ny, nz;
      if (!p && modelo) { modelo.getWorldPosition(V); p = V; }
      if (p) {
        nx = num(p.x, E.x); ny = num(p.y, E.y); nz = num(p.z, E.z);
        E.dx = nx - E.x; E.dy = ny - E.y; E.dz = nz - E.z;
        // primeira leitura ou teletransporte não arrasta os efeitos
        if (!E.lido || Math.abs(E.dx) + Math.abs(E.dy) + Math.abs(E.dz) > 1.5) E.dx = E.dy = E.dz = 0;
        E.x = nx; E.y = ny; E.z = nz; E.lido = true;
      }
      E.chao = num(est.chaoY, E.chao);
      o = est.oponente; op = o && (o.pos || o);
      if (op) {
        E.ax = num(op.x, E.ax); E.ay = num(op.y, E.ay); E.az = num(op.z, E.az);
        E.aAlt = num(o.altura, E.aAlt); E.alvoLido = true;
      }
      nx = 0; nz = 0;
      if (typeof est.dir === 'number' && est.dir) nx = est.dir > 0 ? 1 : -1;
      else if (est.dir && typeof est.dir === 'object') { nx = num(est.dir.x, 0); nz = num(est.dir.z, 0); }
      else if (E.alvoLido) { nx = E.ax - E.x; nz = E.az - E.z; }
      m = Math.sqrt(nx * nx + nz * nz);
      if (m > 0.05) { E.fx = nx / m; E.fz = nz / m; }
      if (!E.alvoLido) { E.ax = E.x + E.fx * 1.4; E.ay = E.chao; E.az = E.z + E.fz * 1.4; }
      E.acao = est.acao || (cena ? 'golpe' : 'parado');
      E.regen = !!est.regenerando;
      if (est.visivel !== undefined) E.visivel = !!est.visivel;
      else E.visivel = !sumiu && !(cena && cena.confirmado && cena.nome === 'lastHunt' && cena.t >= 0.7 && cena.t < 1.6);
    }
    function lerCamera(est) {
      var c = est.camera || opts.camera, e, r = opts.renderer;
      if (c && c.matrixWorld) {
        e = c.matrixWorld.elements;
        cam.dx = e[0]; cam.dy = e[1]; cam.dz = e[2];
        cam.ux = e[4]; cam.uy = e[5]; cam.uz = e[6];
        cam.vx = e[8]; cam.vy = e[9]; cam.vz = e[10];
      }
      U.uAltura.value = (r && r.domElement && r.domElement.height) ||
        num(global.innerHeight, 720) * Math.min(num(global.devicePixelRatio, 1), 3);
    }
    function lerLaminas() {
      var k, l, a, lado, x, y, z, d;
      for (k = 0; k < 2; k++) {
        l = lam[k]; lado = k ? 'D' : 'E';
        a = osso('antebraco' + lado); x = a.x; y = a.y; z = a.z;
        a = osso('mao' + lado); l.bx = a.x; l.by = a.y; l.bz = a.z;
        if (ossos['ponta' + lado]) { a = osso('ponta' + lado); x = a.x - l.bx; y = a.y - l.by; z = a.z - l.bz; }
        else { x = l.bx - x; y = l.by - y; z = l.bz - z; }
        d = Math.sqrt(x * x + y * y + z * z);
        if (d > 0.0001) { l.ux = x / d; l.uy = y / d; l.uz = z / d; }
        if (!ossos['ponta' + lado] || d < 0.0001) d = COMP_LAMINA;
        l.tx = l.bx + l.ux * d; l.ty = l.by + l.uy * d; l.tz = l.bz + l.uz * d;
      }
    }

    // ---------- vida constante: parado, andando, passiva ----------
    var amb = {};
    function ambiente(dt) {
      if (!E.visivel || E.acao === 'caido') return;
      if (cena && cena.nome === 'entrada') return;
      if (cada(amb, 'faisca', 0.42, dt)) {
        var l = lam[rnd() < 0.5 ? 0 : 1], k = rnd();
        emitir(0, mistura(l.bx, l.tx, k), mistura(l.by, l.ty, k), mistura(l.bz, l.tz, k),
          (rnd() - 0.5) * 0.6, 0.3 + rnd() * 0.4, (rnd() - 0.5) * 0.6, 0.28, 0.12, AZUL, 1, 1.5, 1, 0.85);
      }
      if (E.acao === 'andando' && cada(amb, 'passo', 0.28, dt)) nevoa(E.x, E.chao + 0.05, E.z, 1, 0.2, 0.15, 0.36);
      if (E.regen && cada(amb, 'regen', 2.6, dt)) brilhoPassiva();
    }
    function brilhoPassiva() {
      var k, a = osso('peito'), x = a.x, y = a.y, z = a.z;
      for (k = 0; k < 3; k++)
        emitir(0, x + (rnd() - 0.5) * 0.4, y - 0.2 + rnd() * 0.3, z + (rnd() - 0.5) * 0.4, 0, 0.5 + rnd() * 0.3, 0, 0.6, 0.13, k ? AZUL : CLARO, 1, 0, 0.5, 0.7);
    }

    // ---------- desenho ----------
    function gravar(tipo, g, sem, alfa, modo, x, y, z, lx, ly, rot, fx, fz, ux, uy, uz) {
      if (nPeca >= MAX_PECAS) return;
      var a = nPeca * 3, b = nPeca * 4, c = Math.cos(rot), s = Math.sin(rot);
      var x1, x2, x3, y1, y2, y3, m;
      if (modo === CHAO) {
        x1 = fx * c - fz * s; x2 = 0; x3 = fz * c + fx * s;
        y1 = -fx * s - fz * c; y2 = 0; y3 = fx * c - fz * s;
      } else if (modo === EIXO) {
        x1 = ux; x2 = uy; x3 = uz;
        y1 = cam.vy * uz - cam.vz * uy; y2 = cam.vz * ux - cam.vx * uz; y3 = cam.vx * uy - cam.vy * ux;
        m = Math.sqrt(y1 * y1 + y2 * y2 + y3 * y3);
        if (m < 0.001) { y1 = cam.ux; y2 = cam.uy; y3 = cam.uz; m = 1; }
        y1 /= m; y2 /= m; y3 /= m;
      } else {
        m = (cam.dx * fx + cam.dz * fz) < 0 ? -1 : 1;
        x1 = cam.dx * m * c + cam.ux * s; x2 = cam.dy * m * c + cam.uy * s; x3 = cam.dz * m * c + cam.uz * s;
        y1 = -cam.dx * m * s + cam.ux * c; y2 = -cam.dy * m * s + cam.uy * c; y3 = -cam.dz * m * s + cam.uz * c;
      }
      pC[a] = x; pC[a + 1] = y; pC[a + 2] = z;
      pX[a] = x1 * lx; pX[a + 1] = x2 * lx; pX[a + 2] = x3 * lx;
      pY[a] = y1 * ly; pY[a + 1] = y2 * ly; pY[a + 2] = y3 * ly;
      pP[b] = tipo; pP[b + 1] = g; pP[b + 2] = sem; pP[b + 3] = alfa;
      nPeca++;
    }
    function desenharPecas(dt) {
      var k, p, g, e;
      for (k = 0; k < pecas.length; k++) {
        p = pecas[k];
        if (!p.viva) continue;
        if (p.segue === 1) { p.x += E.dx; p.y += E.dy; p.z += E.dz; }
        if (p.atraso > 0) { p.atraso -= dt; continue; }
        p.t += dt; g = p.t / p.dur;
        if (g >= 1) { p.viva = false; continue; }
        e = 1 - (1 - g) * (1 - g) * (1 - g);
        gravar(p.tipo, g, p.sem, p.alfa * (g < 0.65 ? 1 : (1 - g) / 0.35), p.modo, p.x, p.y, p.z,
          mistura(p.lx0, p.lx1, e), mistura(p.ly0, p.ly1, e), p.rot, p.fx, p.fz, p.ux, p.uy, p.uz);
      }
    }
    // Luz no fio das lâminas do modelo, em todos os estados
    function desenharLaminas() {
      if (!E.visivel) return;
      var b = 0.42 + 0.12 * Math.sin(tempo * 2.0), k, l, dx, dy, dz, m;
      if (E.acao === 'defesa') b = 0.85;
      else if (E.acao === 'apanhando') b = 0.45 + 0.35 * rnd();
      else if (E.acao === 'caido') b = 0.22;
      else if (cena || E.acao === 'golpe' || E.acao === 'dash') b = 1;
      for (k = 0; k < 2; k++) {
        l = lam[k];
        dx = l.tx - l.bx; dy = l.ty - l.by; dz = l.tz - l.bz;
        m = Math.sqrt(dx * dx + dy * dy + dz * dz) / 2;
        gravar(FIO, 0.5, k * 0.5, b, EIXO, (l.bx + l.tx) / 2, (l.by + l.ty) / 2, (l.bz + l.tz) / 2,
          m, 0.05, 0, E.fx, E.fz, l.ux, l.uy, l.uz);
      }
    }
    function marcar(ats) { for (var k = 0; k < ats.length; k++) ats[k].needsUpdate = true; }

    function desenharAneis(dt) {
      var k, a, n = 0, f, r, alfa;
      for (k = 0; k < aneis.length; k++) {
        a = aneis[k];
        if (!a.viva) continue;
        a.t += dt;
        if (a.t >= a.dur) { a.viva = false; continue; }
        f = Math.min(a.t / 0.2, 1); f = 1 - (1 - f) * (1 - f);
        r = mistura(a.r0, a.r1, f) * (1 + 0.03 * Math.sin(tempo * 17 + k));
        alfa = Math.min(1, a.t / 0.06) * Math.min(1, (a.dur - a.t) / 0.14);
        aC[n * 3] = a.x + (a.segue ? E.ax : 0);
        aC[n * 3 + 1] = a.y + (a.segue ? E.ay : 0);
        aC[n * 3 + 2] = a.z + (a.segue ? E.az : 0);
        aF[n * 4] = r; aF[n * 4 + 1] = a.alt; aF[n * 4 + 2] = a.tx; aF[n * 4 + 3] = a.tz;
        aP[n * 4] = (tempo * a.giro) % 1; aP[n * 4 + 1] = 0; aP[n * 4 + 2] = 0; aP[n * 4 + 3] = alfa;
        n++;
      }
      contarInst(gAnel, n);
      if (n) marcar(atAnel);
      mAnel.visible = n > 0 || quadros < 3;
    }

    function desenharFitas(dt) {
      var k, q, f, s, l, o, v, algum = false, w;
      for (k = 0; k < N_FITAS; k++) {
        f = fitas[k];
        for (q = 0; q < f.n; q++) f.am[q].t += dt;
        while (f.n > 0 && f.am[f.n - 1].t > VIDA_FITA) f.n--;
        if (f.liga && E.visivel) {
          s = f.am.pop(); f.am.unshift(s); s.t = 0;
          w = f.larg * 1.8;
          if (k < 2) {
            l = lam[k]; s.tx = l.tx; s.ty = l.ty; s.tz = l.tz;
            s.bx = l.tx - l.ux * w; s.by = l.ty - l.uy * w; s.bz = l.tz - l.uz * w;
          } else {
            o = osso('peD'); s.bx = o.x; s.by = o.y; s.bz = o.z;
            s.tx = o.x + E.fx * w; s.ty = o.y + 0.03; s.tz = o.z + E.fz * w;
          }
          f.n = Math.min(f.n + 1, Q.amostras);
        }
        f.liga = false;
        if (f.n > 1) algum = true;
        for (q = 0; q < MAX_AM; q++) {
          v = (k * MAX_AM + q) * 2;
          s = f.am[f.n > 1 ? Math.min(q, f.n - 1) : 0];
          fPos[v * 3] = s.bx; fPos[v * 3 + 1] = s.by; fPos[v * 3 + 2] = s.bz;
          if (f.n > 1) { fPos[v * 3 + 3] = s.tx; fPos[v * 3 + 4] = s.ty; fPos[v * 3 + 5] = s.tz; }
          else { fPos[v * 3 + 3] = s.bx; fPos[v * 3 + 4] = s.by; fPos[v * 3 + 5] = s.bz; }
          w = f.n > 1 ? Math.max(s.t / VIDA_FITA, Math.min(q, f.n - 1) / (f.n - 1)) : 1;
          fPar[v * 2] = 0; fPar[v * 2 + 1] = w; fPar[v * 2 + 2] = 1; fPar[v * 2 + 3] = w;
        }
      }
      if (algum) marcar(atFita);
      mFita.visible = algum || quadros < 3;
    }

    function desenharParticulas(dt) {
      var k, p, n = 0, g, f, a, a4, alfa;
      for (k = 0; k < parts.length; k++) {
        p = parts[k];
        if (!p.viva) continue;
        p.t += dt; g = p.t / p.vida;
        if (g >= 1) { p.viva = false; continue; }
        f = Math.max(0, 1 - p.freio * dt);
        p.vx *= f; p.vy = p.vy * f - p.grav * dt; p.vz *= f;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.grav > 0 && p.y < E.chao + 0.02) { p.y = E.chao + 0.02; p.vy = Math.abs(p.vy) * 0.3; }
        alfa = p.alfa * (p.tipo ? (g < 0.2 ? g / 0.2 : 1 - (g - 0.2) / 0.8) : 1 - g * g);
        a = n * 3; a4 = n * 4;
        qPos[a] = p.x; qPos[a + 1] = p.y; qPos[a + 2] = p.z;
        qVel[a] = p.vx; qVel[a + 1] = p.vy; qVel[a + 2] = p.vz;
        qCor[a4] = p.cor[0]; qCor[a4 + 1] = p.cor[1]; qCor[a4 + 2] = p.cor[2]; qCor[a4 + 3] = alfa;
        qPar[a] = p.tam * (p.tipo ? 1 + g * 0.9 : 1); qPar[a + 1] = p.soma; qPar[a + 2] = p.tipo;
        n++;
      }
      nPartViva = n;
      gPart.setDrawRange(0, n);
      if (n) marcar(atPart);
      mPart.visible = n > 0 || quadros < 3;
    }

    // ---------- qualidade ----------
    function definirQualidade(q) {
      modoAuto = q === 'auto' || !QUALIDADES[q];
      nomeQ = modoAuto ? 'media' : q;
      Q = QUALIDADES[nomeQ];
      curPeca = curPart = curAnel = 0; somaDt = contaDt = 0;
      return true;
    }
    function vigiarDesempenho(dt) {
      if (!modoAuto || nomeQ === 'baixa' || !(dt > 0) || dt > 0.5) return;
      somaDt += dt;
      if (++contaDt < 90) return;
      if (somaDt / contaDt > 1 / 42) { nomeQ = 'baixa'; Q = QUALIDADES.baixa; curPeca = curPart = curAnel = 0; }
      somaDt = contaDt = 0;
    }

    function apagarDesenho() {
      var k;
      for (k = 0; k < pecas.length; k++) pecas[k].viva = false;
      for (k = 0; k < parts.length; k++) parts[k].viva = false;
      for (k = 0; k < aneis.length; k++) aneis[k].viva = false;
      for (k = 0; k < fitas.length; k++) { fitas[k].n = 0; fitas[k].liga = false; }
      onda.viva = false; nPeca = 0; nPartViva = 0;
      contarInst(gPeca, 0); contarInst(gAnel, 0); gPart.setDrawRange(0, 0);
      mFita.visible = false;
    }

    // ---------- fail-safe ----------
    function falhar(erro) {
      if (!ativa) return;
      ativa = false;
      var c = cena; cena = null;
      try { grupo.visible = false; if (grupo.parent) grupo.parent.remove(grupo); } catch (e) { /* segue */ }
      // mesmo quebrando no meio, a queda e o "de pé" são avisados
      if (c && c.confirmado) avisarNocaute(c, 'garantirQueda');
      if (c && c.nome === 'entrada') chamar('onDePe', { motivo: 'erro' });
      if (global.console && console.warn) console.warn('[Maegus] camada desligada, usar visual antigo:', erro);
      chamar('onErro', erro);
    }
    function protegido(fn) {
      return function (a, b) {
        if (!ativa) return false;
        try { return fn(a, b) !== false; } catch (e) { falhar(e); return false; }
      };
    }
    function ponto(info, x, y, z) {
      return { x: num(info && info.x, x), y: num(info && info.y, y), z: num(info && info.z, z) };
    }

    // ---------- chamadas públicas ----------
    var api = {
      ok: function () { return ativa; },

      atualizar: protegido(function (dt, est) {
        est = est || {};
        vigiarDesempenho(dt);
        dt = Math.max(0, Math.min(num(dt, 0), 0.1));
        tempo += dt; quadros++;
        U.uTempo.value = tempo % 600;
        lerEstado(est); lerCamera(est); lerLaminas();
        avancarCena(dt, est);
        ambiente(dt);
        avancarOnda(dt, est);
        nPeca = 0;
        desenharPecas(dt); desenharLaminas(); desenharOnda();
        contarInst(gPeca, nPeca);
        if (nPeca) marcar(atPeca);
        mPeca.visible = nPeca > 0 || quadros < 3;
        desenharAneis(dt); desenharFitas(dt); desenharParticulas(dt);
      }),

      tocar: protegido(function (nome, info) {
        var p, m;
        if (nome === 'defesa' || nome === 'parry') {
          p = ponto(info, E.x + E.fx * 0.5, E.y + 1.15, E.z + E.fz * 0.5);
          rasgo(p.x, p.y, p.z, 0.36, 0.09, 0.8, 0.16);
          rasgo(p.x, p.y, p.z, 0.36, 0.09, -0.8, 0.16);
          faiscas(p.x, p.y, p.z, nome === 'parry' ? 16 : 7, nome === 'parry' ? 3.4 : 2.2, E.fx * 0.2, 0.2, E.fz * 0.2);
          if (nome === 'parry') {
            clarao(p.x, p.y, p.z, 1.0, 0.22);
            peca(ANEL, TELA, p.x, p.y, p.z, 0.15, 0.15, 0.9, 0.9, 0, 0.26, 0.9);
          }
          return true;
        }
        if (nome === 'apanhou') {
          p = ponto(info, E.x, E.y + 1.1, E.z);
          if (cena && !cena.confirmado && cena.nome !== 'entrada') encerrar('interrompido');
          faiscas(p.x, p.y, p.z, 7, 2.2, -E.fx * 0.5, 0.2, -E.fz * 0.5);
          lascas(p.x, p.y, p.z, 4, 2, -E.fx * 0.4, 0.3, -E.fz * 0.4);
          nevoa(p.x, p.y, p.z, 2, 0.15, 0.2, 0.4);
          return true;
        }
        if (nome === 'passiva') { brilhoPassiva(); return true; }
        if (!Object.prototype.hasOwnProperty.call(LINHAS, nome)) return false;
        iniciar(nome, LINHAS[nome], false);
        if (nome === 'dash' && info) {
          p = { x: num(info.dx, 0), z: num(info.dz, 0) };
          m = Math.sqrt(p.x * p.x + p.z * p.z);
          if (m > 0.0001) { cena.dx = p.x / m; cena.dz = p.z / m; }
        }
        return true;
      }),

      contato: protegido(function (nome, info) {
        var p = ponto(info, E.ax, E.ay + 1.1, E.az), d;
        if (nome === 'blueWave') matarOnda();
        if (info && info.defendido) {
          faiscas(p.x, p.y, p.z, 6, 2.2, -E.fx * 0.3, 0.2, -E.fz * 0.3);
          return true;
        }
        if (ACERTO[nome]) {
          // um só início de cena, mesmo com vários avisos de acerto
          if (!(cena && cena.nome === nome && cena.confirmado)) iniciar(nome, ACERTO[nome], true);
          return true;
        }
        d = MAEGUS.basicos[nome] || MAEGUS.especiais[nome];
        impacto(p.x, p.y, p.z, d ? d.power : 0.8);
        if (MAEGUS.especiais[nome])
          rasgo(p.x, p.y, p.z, 0.95, 0.2, 0.1, 0.26).atraso = 0.05;
        return true;
      }),

      interromper: protegido(function () { encerrar('interrompido'); }),

      pularEntrada: protegido(function () {
        if (!cena || cena.nome !== 'entrada') return false;
        encerrar('pulada');
        apagarDesenho();
        return true;
      }),

      ligarModelo: protegido(function (m, manuais) { return ligarModelo(m, manuais); }),
      qualidade: protegido(function (q) { return definirQualidade(q); }),

      limpar: protegido(function () {
        encerrar('limpar');
        apagarDesenho();
        sumiu = false; amb = {}; E.lido = false; E.alvoLido = false;
      }),

      descartar: function () {
        try {
          if (ativa) { encerrar('limpar'); ativa = false; }
          if (grupo.parent) grupo.parent.remove(grupo);
          malhas.forEach(function (m) { m.geometry.dispose(); m.material.dispose(); });
          cilindro.dispose(); ruido.dispose();
          modelo = null; ossos = {};
          return true;
        } catch (e) { return false; }
      },

      estatisticas: function () {
        return {
          ativa: ativa, qualidade: nomeQ, automatica: modoAuto,
          particulas: nPartViva, pecas: nPeca,
          drawCalls: ativa ? malhas.filter(function (m) { return m.visible; }).length : 0
        };
      }
    };

    definirQualidade(opts.qualidade || 'auto');
    ligarModelo(opts.modelo, opts.ossos);
    opts.scene.add(grupo); // por último: se algo falhar antes, a cena fica intacta
    return api;
  }

  // Só acréscimos ao pacote; a exportação original continua igual.
  MAEGUS.criarCamada = criarCamada;
  MAEGUS.temposNocaute = TEMPOS_NOCAUTE;

  global.MAEGUS_ANIMACOES_EFEITOS = MAEGUS;
  if (typeof module !== 'undefined' && module.exports) module.exports = MAEGUS;
})(typeof window !== 'undefined' ? window : globalThis);
