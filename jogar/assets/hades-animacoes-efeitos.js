// ============================================================
// HADES — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Hades, sem
//    substituir ATK.Hades / SPC.Hades / HADES_MODES /
//    HADES_ULT_DEFS do index.
// 2) A camada só DESENHA (chamas etéreas na cor do modo,
//    onda, Impact, alma queimando, fantasma, lanças azuis,
//    colunas, almas, clones invisíveis, olhar, tiro cósmico,
//    dash, troca de modo e efeitos da ENTRADA). Quem decide
//    dano, alcance, tempo, cooldown, acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Hades no index SOMENTE
//    com esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com
//    o oponente caindo em animação de nocaute, sem exceção,
//    nos 6 ultimates dos 3 modos. Se a camada só desenhar a
//    explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Hades ("Entrada e tudo", Pedro).
//    Ele entra EM PÉ, ereto, caminhando pra tela emanando
//    chamas vermelho-inferno, SEM trono.
// 7) SÓ 3 MODOS: base, capacete e bidente. O 4º modo foi
//    cancelado por Pedro ("Não não deixa quieto") — nunca
//    inventar modo novo. Troca de modo só dentro da luta/
//    treino, nunca em menu/seleção/galeria.
// 8) Especial 2 é o MESMO Impact nos três modos, mesma
//    animação (Impacto Carmesim), mesmo alcance e mesmo
//    movimento, só muda a cor: Hell Impact vermelho-inferno,
//    Tartarus Impact roxo, Tartarus Impact V2 azul neon.
//    Movimento do capacete igual ao da base (crash corrigido
//    na 0.1.57 — não mexer sem Pedro mandar).
// 9) Bidente só aparece no modo bidente, nas cores do modelo
//    (pontas prateadas, gema roxa central, cabo escuro com
//    anéis dourados; azul é só dos poderes, nunca da arma),
//    sem sumir nem inverter quando aparecer, carregamento
//    com prioridade 1 e retry (até 3 tentativas), nunca em
//    fundo. Capacete é modelo integrado inteiro preto/
//    dourado de olhos amarelos, corpo semitransparente roxo
//    (opacidade 0,65), ainda visível pra jogar.
// 10) Rastros curtos que somem rápido, sem poluir a luta
//    (correção do Zeus). Projéteis nunca travados no ar.
//    Sem pixel art. Sem mudar gameplay, dano, alcance, tempo
//    ou ordem dos golpes. Tema/música, voz do Impact e ícone
//    próprio do especial 2 seguem pendentes — não inventar.
// 11) LIGAÇÃO DA CAMADA QUE DESENHA:
//
//    // uma vez, no carregamento da luta (null = visual antigo)
//    var camada = HADES_ANIMACOES_EFEITOS.criarCamada(THREE, scene, {
//      renderer: renderer, camera: camera, chaoY: 0,
//      aoExplodir: function (ultimate) { /* tocar NOCAUTE */ },
//      aoFalhar: function (erro) { /* religar visual antigo */ }
//    });
//
//    // todo frame, com o MESMO objeto reaproveitado
//    var saida = camada.atualizar(dt, {
//      x: 0, y: 0, z: 0,   // pés do Hades no mundo
//      face: 1,            // 1 = direita, -1 = esquerda
//      modo: 'base',       // 'base' | 'helm' | 'bident'
//      acao: 'idle',       // chave deste arquivo ou estado:
//                          // idle andar andarTras correr pular
//                          // defender apanhar apanharForte ko
//                          // dash agarrao entrada vitoria
//      u: 0,               // progresso 0..1 do golpe
//      t: 0,               // segundos (entrada e ultimates)
//      op: { x: 2, y: 0, z: 0 },  // pés do oponente
//      handR: v3, handL: v3, footR: v3, blade: v3, head: v3,
//      proj: null,         // posição real do projétil, se houver
//      dirDash: 1,         // lado do dash, se for pra trás
//      passiva: false      // true enquanto drena energia
//    });
//    // saida.opacidade: opacidade do corpo (1 ou capacete 0,65)
//    // saida.tremor: 0..1 pra câmera | saida.respiro: metros em Y
//    // saida.queda: true no frame da explosão do ultimate
//
//    camada.impacto('leve', pontoV3, false); // no acerto; true = bloqueado
//    camada.defesa(pontoV3, true);           // parry
//    camada.limpar();                        // fim da luta/round
//    camada.descartar();                     // sair da luta
//
// Identidade: Hades, imperador do submundo (panteão grego),
// 24º, 1,90 m, 1.150 HP, velocidade 2x. Ereto, nada de
// curvado, queixo erguido, mãos normais e separadas em
// guarda de luta (GUARD_HADES). Guarda do Killios nos modos
// base/capacete e guarda do Reed no modo bidente. Rig
// Mixamo próprio, atlas 4096 limpo: não deformar a pose.
// ============================================================
(function (global) {
  'use strict';

  var HADES = {
    id: 'Hades',
    nome: 'Hades, imperador do submundo (panteão grego)',
    altura: 1.90,
    hp: 1150,
    velocidade: 2.0,
    cores: {
      fx: 0xff2a1a,          // vermelho-inferno principal (HADES_C, modo base)
      claro: 0xff8a66,       // núcleo claro da chama etérea (HADES_LIGHT)
      nucleoImpact: 0xffc4a8, // núcleo do Hell Impact
      capacete: 0x9a5cff,    // roxo etéreo das chamas do Tártaro (HADES_HELM_C)
      capaceteClaro: 0xd9a8ff,
      capaceteImpact: 0xb44dff, // feixe do Tartarus Impact
      capaceteNucleo: 0xe9d5ff,
      bidente: 0x2e9bff,     // azul neon etéreo (HADES_BIDENT_C, só poderes)
      bidenteClaro: 0x9fdcff,
      cosmico: 0x2bff9e,     // verde cósmico só do Emperor Shot (HADES_COSMIC_C)
      escuro: 0x2b0302       // fundo escuro do card/dash
    },
    voz: {
      id: 'avocado_v2:qvd_01376', // opção 5 oficial: grave, áspera e sombria; vel. 90 falas / 100 gritos e dor, nunca mexer no tom
      selecao: 'I am Hades, emperor of the underworld. I do not seek war... but every soul here already belongs to me.',
      entrada: 'Kneel. The emperor of the underworld has arrived.',
      vitoria: 'It is finished. Your soul belongs to me now.',
      nota: 'seleção/entrada/vitória aprovadas, gritos dos 9 especiais e dos 6 ultimates aprovados, 3 gritos de dor aprovados, efeitos sem assobio; voz do Impact e ícone próprio do especial 2 pendentes, não inventar',
      entradaAudio: 'assets/hades-entrada.mp3 (3,88 s, voz entra aos 0,55 s da entrada)'
    },
    modos: {
      base:   { label: 'Base',     cor: 0xff2a1a, claro: 0xff8a66, guarda: 'Killios (boxe, Fighting Idle)', arma: 'nenhuma, mãos livres com chamas vermelho-inferno',
                especiais: ['hellfireWave', 'hellImpact', 'soulBurn'], ultimate: 'tartarusFall', ultimate2: 'soulRequiem' },
      helm:   { label: 'Capacete', cor: 0x9a5cff, claro: 0xd9a8ff, guarda: 'Killios (boxe, mesma da base)', arma: 'nenhuma; capacete integrado preto/dourado, corpo semitransparente roxo opacidade 0,65, especiais do oponente com 30% de chance de errar',
                especiais: ['invisibleStrike', 'tartarusImpact', 'tartarusPhantom'], ultimate: 'invisibleArmy', ultimate2: 'gazeOfTruth' },
      bident: { label: 'Bidente',  cor: 0x2e9bff, claro: 0x9fdcff, guarda: 'Reed (Great Sword Idle, bidente no lugar da espada)', arma: 'bidente nas cores do modelo (pontas prateadas, gema roxa, cabo escuro com anéis dourados), pontas pra cima na guarda, sem sumir nem inverter',
                especiais: ['azureHellThrust', 'tartarusImpactV2', 'soulImpale'], ultimate: 'azureJudgment', ultimate2: 'emperorShot' },
      regra: 'SÓ estes 3 modos; 4º cancelado por Pedro ("Não não deixa quieto"); troca só dentro da luta/treino, com explosão de chamas na cor do modo novo; movimento do capacete igual ao da base'
    },
    nomesEstilizados: ['Tartarus Fall', 'Soul Requiem', 'Invisible Army', 'Gaze of Truth', 'Azure Judgment', 'Emperor Shot'], // artes exatas de Pedro, manter; não trocar arte/logo

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 4.4,
      descricao: 'Em pé, normal e ereto, sem trono, caminhando pra frente em direção à tela/câmera com o corpo emanando chamas vermelho-inferno, falando na voz oficial aprovada.',
      vozEm: 0.55,
      caminhada: 'frontal: surge no fundo do enquadramento de frente pra câmera já no modo base, voz aos 0,55s, caminha em profundidade rumo à tela até 2,6s com línguas de chama vermelho-inferno dos lados do corpo atrás dele (ele aparece emanando, não escondido); para, explosão de chamas e anel de choque no chão com tremor leve, faíscas até 3,9s, guarda ereta assumida, total 4,4s (pose liberada aos 4,15s no código)',
      guardaEm: 2.6,
      pulavel: true,
      efeitos: ['chamas vermelho-inferno emanando do corpo inteiro atrás dele, sem esconder o rosto',
        'caminhada ereta de imperador rumo à tela, sem trono, sem sentar, sem curvar',
        'explosão de chamas e anel de choque vermelho-inferno no chão ao parar',
        'guarda ereta de mãos normais e separadas assumida no final',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Rig Mixamo próprio. Base misturando fontes, nunca o
    // pacote inteiro de um só lutador: idle/guarda do Killios
    // (base/capacete) e do Reed (bidente), andar do Killios/
    // Reed conforme o modo, correr do Killios/Reed, dash pra
    // trás do Killios/Reed, defender do Killios/Reed conforme
    // o modo, pulo do Sun, dano leve da Eve, dano pesado do
    // Exel, K.O. do Asif, olhar do Killios; básicos: soco do
    // Reed, garra do Killios, punho do Thanatos, varredura da
    // Eve, mergulho do Killios, chute do Sun; especiais:
    // Hellfire Wave no Flames do Reed, Impact dos 3 modos no
    // Carmesim do Reed (mesma animação), Soul Burn no King's
    // Discharge do Zeus, Invisible Strike no dodge do
    // Killios, Tartarus Phantom no phantom do Thanatos, Azure
    // Hell Thrust no Staff Slam do Sun, Soul Impale no
    // Execution do Thanatos; ultimates: Tartarus Fall no
    // King's Judgment do Zeus, Soul Requiem no Soul Reap do
    // Thanatos, Invisible Army no Monkey Clones do Sun, Gaze
    // of Truth no Scales da Eve, Azure Judgment no Julgamento
    // Celeste do Zeus, Emperor Shot no ultShoot do Asif.
    // Assinatura imperial (capacete, bidente, almas, troca de
    // modo) é procedural/FX por cima. Agarrão procedural dos
    // dois lados (HADES_GRAB_KEYS). Durações individuais dos
    // clipes de movimento NÃO estão escritas no index — não
    // inventar; quem manda no tempo é o jogo/clipe atual.
    movimento: {
      idle: { clip: 'idle do Killios (base/capacete) / idleReed do Reed (bidente); procedural ereto, queixo erguido, mãos normais separadas' },
      andar: { clip: 'walkKillios (base/capacete) / walk do Reed (bidente)' },
      andarTras: { clip: 'walkback (reserva; recuo segue a guarda do modo)' },
      correr: { clip: 'run do Killios (base/capacete) / runReed do Reed (bidente, bidente na mão)' },
      pular: { clip: 'jump (do Sun)' },
      apanhar: { clip: 'hit (da Eve)' },
      apanharForte: { clip: 'hitLarge (do Exel)' },
      defender: { clip: 'blockKillios (base/capacete) / blockReed (bidente), base ereta de imperador' },
      ko: { clip: 'ko (do Asif)' },
      olhar: { clip: 'looking (do Killios, olhando o caído)' },
      arremessado: { clip: 'grabThrown (da Eve)' },
      guarda: 'GUARD_HADES (pose exata do código; imperador ereto normal, nada curvado, queixo erguido, mãos normais e separadas, punhos fechados)',
      paradoVivo: 'respiro leve na guarda ereta, sem mudar a pose aprovada; bidente na orientação de guarda aprovada (pontas pra cima) no modo bidente',
      defesa: 'guarda do modo (Killios base/capacete, Reed bidente), ereto; parry com desvio etéreo na cor do modo, sem assobio'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (2x)
      recarga: 0.5,
      efeito: 'chamas sólidas poderosas na cor do modo (vermelho-inferno/roxo/azul neon etéreos); no capacete some e reaparece semitransparente roxo, no bidente gira com rastro azul e bidente na mão, rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Hades reais; dano na tabela genérica) ----------
    // Punhos com chamas sólidas na cor do modo; no bidente o
    // mesmo conjunto bate com a arma, rastro na ponta.
    basicos: {
      leve:  { dmg: 30, dur: 0.26, a0: 0.34, a1: 0.62, reach: 1.24, push: 2.7, react: 0.19, lunge: 0.30, power: 0.62, anchor: 'handR', trailW: 0.13, clip: 'atkLight (do Reed)',
               efeito: 'soco imperial rápido com chama sólida na cor do modo' },
      medio: { dmg: 55, dur: 0.38, a0: 0.42, a1: 0.70, reach: 1.30, push: 4.2, react: 0.31, lunge: 0.34, power: 0.92, anchor: 'handL', trailW: 0.15, clip: 'atkMed (do Killios)',
               efeito: 'garra do submundo com arco de chama etérea na cor do modo' },
      pesado:{ dmg: 90, dur: 0.55, a0: 0.48, a1: 0.76, reach: 1.34, push: 7.0, react: 0.46, lunge: 0.36, power: 1.08, anchor: 'handR', trailW: 0.17, clip: 'atkHeavy (do Thanatos)',
               efeito: 'punho do Tártaro com explosão de chamas no chão na cor do modo' },
      baixo: { dmg: 45, dur: 0.42, a0: 0.42, a1: 0.70, reach: 1.28, push: 3.7, react: 0.31, lunge: 0.28, power: 0.78, anchor: 'footR', trailW: 0.14, clip: 'atkLow (da Eve)',
               efeito: 'varredura infernal rente ao chão com chamas na cor do modo' },
      aereo: { dmg: 65, dur: 0.36, a0: 0.34, a1: 0.74, reach: 1.26, push: 4.5, react: 0.35, lunge: 0, power: 0.97, anchor: 'handR', trailW: 0.15, clip: 'atkAir (do Killios)',
               efeito: 'mergulho do imperador com chama etérea na cor do modo' },
      chute: { dmg: 50, dur: 0.40, a0: 0.42, a1: 0.70, reach: 1.28, push: 4.9, react: 0.33, lunge: 0.24, power: 0.90, anchor: 'footR', trailW: 0.14, clip: 'kick (do Sun)',
               efeito: 'chute de chama sólida na cor do modo' }
    },

    // ---------- ESPECIAIS (SPC.Hades reais, 9 = 3 por modo) ----------
    // Danos marcados provisórios no código atual — manter os
    // valores do código. Especial 2 igual nos três modos.
    especiais: {
      hellfireWave: {
        modo: 'base', label: 'Hellfire Wave', dmg: 132, dur: 1.10, a0: 0.30, a1: 0.92,
        spawnU: 0.28, cd: 1.3, push: 7.4, react: 0.50, power: 1.0, reach: 9.0,
        anchor: 'handR', trailW: 0.16, clip: 'hellfireWaveClip (Flames do Reed)',
        comportamento: 'onda de chamas vermelhas do Tártaro atravessa a arena inteira pelo chão, vermelho-inferno etéreo'
      },
      hellImpact: {
        modo: 'base', label: 'Hell Impact', dmg: 128, dur: 0.80, a0: 0.50, a1: 0.82,
        spawnU: 0.50, cd: 0.9, push: 5.4, react: 0.41, power: 1.0, reach: 9.0, beamLen: 9.0, beamR: 0.50, pierceBlock: 0.40,
        anchor: 'handL', clip: 'carmesimClip (mesma animação do Impacto Carmesim, mão livre)',
        comportamento: 'impacto de chamas etéreas vermelho-inferno da mão livre atravessando a arena inteira; mesmo movimento/alcance do Tartarus Impact e do V2, só muda a cor'
      },
      soulBurn: {
        modo: 'base', label: 'Soul Burn', dmg: 140, dur: 1.15, a0: 0.34, a1: 0.90,
        spawnU: 0.34, cd: 1.35, push: 8.2, react: 0.52, power: 1.0, reach: 9.5,
        anchor: 'handR', trailW: 0.16, clip: 'soulBurnClip (King\'s Discharge do Zeus)',
        comportamento: 'raio vermelho poderoso que queima a alma do oponente, vermelho-inferno etéreo'
      },
      invisibleStrike: {
        modo: 'helm', label: 'Invisible Strike', dmg: 138, dur: 1.05, a0: 0.40, a1: 0.88,
        spawnU: 0.22, cd: 1.3, push: 7.6, react: 0.50, power: 1.0, reach: 6.5,
        anchor: 'handR', trailW: 0.15, clip: 'invisibleStrikeClip (dodge do Killios)',
        comportamento: 'some semitransparente roxo e aparece atrás cortando em roxo etéreo; corpo nunca some de vez a ponto de não dar pra jogar'
      },
      tartarusImpact: {
        modo: 'helm', label: 'Tartarus Impact', dmg: 118, dur: 0.80, a0: 0.50, a1: 0.82,
        spawnU: 0.50, cd: 0.9, push: 5.4, react: 0.41, power: 1.0, reach: 9.0, beamLen: 9.0, beamR: 0.50, pierceBlock: 0.40,
        anchor: 'handL', clip: 'carmesimClip (mesma animação do Impacto Carmesim, mão livre)',
        comportamento: 'o mesmo impacto em chamas roxas etéreas do Tártaro atravessando a arena inteira; mesmo movimento/alcance do Hell Impact e do V2, só muda a cor; movimento do capacete igual ao da base'
      },
      tartarusPhantom: {
        modo: 'helm', label: 'Tartarus Phantom', dmg: 136, dur: 1.25, a0: 0.32, a1: 0.94,
        spawnU: 0.30, cd: 1.4, push: 7.8, react: 0.52, power: 1.0, reach: 9.0,
        anchor: 'handL', trailW: 0.16, clip: 'tartarusPhantomClip (phantom do Thanatos)',
        comportamento: 'um fantasma roxo etéreo atravessa o oponente e explode atrás dele em chamas roxas'
      },
      azureHellThrust: {
        modo: 'bident', label: 'Azure Hell Thrust', dmg: 136, dur: 1.20, a0: 0.34, a1: 0.94,
        spawnU: 0.34, cd: 1.4, push: 7.8, react: 0.52, power: 1.0, reach: 6.8,
        anchor: 'blade', trailW: 0.16, clip: 'azureHellThrustClip (Staff Slam do Sun)',
        comportamento: 'crava o bidente no chão e lanças de chama azul neon etérea sobem do solo; bidente na mão sem sumir nem inverter'
      },
      tartarusImpactV2: {
        modo: 'bident', label: 'Tartarus Impact V2', dmg: 140, dur: 0.80, a0: 0.50, a1: 0.82,
        spawnU: 0.50, cd: 0.9, push: 5.4, react: 0.41, power: 1.0, reach: 9.0, beamLen: 9.0, beamR: 0.50, pierceBlock: 0.40,
        anchor: 'handL', clip: 'carmesimClip (mesma animação do Impacto Carmesim, mão livre)',
        comportamento: 'o mesmo impacto em chamas azuis neon etéreas atravessando a arena inteira; mesmo movimento/alcance do Hell Impact e do Tartarus Impact, só muda a cor; bidente continua na outra mão'
      },
      soulImpale: {
        modo: 'bident', label: 'Soul Impale', dmg: 148, dur: 1.20, a0: 0.34, a1: 0.92,
        spawnU: 0.30, cd: 1.45, push: 9.2, react: 0.56, power: 1.0, reach: 5.4,
        anchor: 'blade', trailW: 0.17, clip: 'soulImpaleClip (Execution do Thanatos)',
        comportamento: 'crava o bidente no peito e as chamas azuis neon explodem por dentro, jogando longe; bidente na mão sem sumir nem inverter'
      }
    },

    // ---------- ULTIMATES (6 = 2 por modo) ----------
    ultimates: {
      tartarusFall: {
        modo: 'base', label: 'Tartarus Fall', nomeEstilizado: 'Tartarus Fall', dmg: 260, dashDur: 0.01, cineDur: 3.2,
        recoverDur: 0.9, cd: 6, dashSpeed: 0, reach: 9.0, anchor: 'handR', trailW: 0.17,
        clip: 'tartarusFall (King\'s Judgment do Zeus)',
        comportamento: 'o chão racha em vermelho-inferno com runas gregas, o fogo sobe em coluna e explode aos 2,35s da cena; oponente cai em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      soulRequiem: {
        modo: 'base', label: 'Soul Requiem', nomeEstilizado: 'Soul Requiem', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.5,
        recoverDur: 0.9, cd: 8, dashSpeed: 0, reach: 9.0, anchor: 'handR', trailW: 0.17,
        clip: 'soulRequiem (Soul Reap do Thanatos)',
        comportamento: 'arranca a alma do oponente, ela flutua em chamas vermelho-inferno e ele esmaga com a mão, explosão aos 2,55s da cena; oponente cai em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      invisibleArmy: {
        modo: 'helm', label: 'Invisible Army', nomeEstilizado: 'Invisible Army', dmg: 260, dashDur: 0.01, cineDur: 3.4,
        recoverDur: 0.9, cd: 6, dashSpeed: 0, reach: 9.0, anchor: 'handR', trailW: 0.17,
        clip: 'invisibleArmy (Monkey Clones do Sun)',
        comportamento: 'vários Hades semitransparentes roxos atacam de todos os lados em chamas roxas etéreas; oponente cai em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      gazeOfTruth: {
        modo: 'helm', label: 'Gaze of Truth', nomeEstilizado: 'Gaze of Truth', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.4,
        recoverDur: 0.9, cd: 8, dashSpeed: 0, reach: 9.0, anchor: 'handL', trailW: 0.17,
        clip: 'gazeOfTruth (Scales da Eve)',
        comportamento: 'quem olha nos olhos amarelos dele queima junto com tudo ao redor em coluna roxa etérea; oponente cai em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      azureJudgment: {
        modo: 'bident', label: 'Azure Judgment', nomeEstilizado: 'Azure Judgment', dmg: 260, dashDur: 0.01, cineDur: 3.2,
        recoverDur: 0.9, cd: 6, dashSpeed: 0, reach: 9.0, anchor: 'blade', trailW: 0.17,
        clip: 'azureJudgment (Julgamento Celeste do Zeus)',
        comportamento: 'coluna gigante de chamas azuis neon etéreas desce sobre o oponente e explode aos 2,45s da cena; bidente na mão; oponente cai em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      emperorShot: {
        modo: 'bident', label: 'Emperor Shot', nomeEstilizado: 'Emperor Shot', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.5,
        recoverDur: 0.9, cd: 8, dashSpeed: 0, reach: 9.0, anchor: 'blade', trailW: 0.17,
        clip: 'emperorShot (ultShoot do Asif)',
        comportamento: 'disparo verde cósmico com almas na ponta que desintegra o oponente; verde cósmico só neste ultimate, bidente na mão; oponente cai em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'HADES_GRAB_KEYS (chaves exatas do código, procedural dos dois lados)',
      dur: 2.2,
      comportamento: 'segura pelo pescoço, a alma sai do corpo do oponente em chamas etéreas na cor do modo e joga longe com nocaute (70% de perto); dano específico do agarrão NÃO está isolado no index — não inventar número'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: "Emperor's Presence",
      comportamento: 'a presença do imperador drena a energia de quem fica perto dele, devagar, o tempo todo: no código, oponente a até 2,6 m e abaixo de 1,2 m de altura perde 2,2 de energia por segundo, com faíscas de alma e aviso transparente discreto. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'looking/guard (em pé ereto olhando pra baixo)',
      comportamento: 'em pé, normal e ereto, olhando pra baixo pro caído com pena e desprezo, braços baixos normais, chamas etéreas discretas na cor do modo ao redor; sem trono, sem sentar, sem curvar'
    }
  };

  // ============================================================
  // CAMADA VISUAL (só desenha; não altera nada dos dados acima)
  // 3 lotes instanciados = no máximo 3 draw calls:
  //   SP sprites (chama, faísca, alma, arco, estouro, fantasma, clone)
  //   SG segmentos (língua, feixe, coluna, lança, rastro)
  //   CH chão (anel, rachadura, rachadura com runas, brasa)
  // Os golpes são redesenhados do zero a cada frame a partir do
  // progresso que o jogo informa: acabou o golpe, acabou o efeito.
  // ============================================================
  HADES.visual = {
    intensidade: 1.0,  // tamanho de chamas e explosões (0.7 a 1.2)
    nucleo: 0.8,       // força do núcleo claro (0.5 a 1); baixe se estourar
    qualidade: 1.0,    // quantidade de partículas (0.4 a 1)
    tremor: 1.0,       // multiplicador de saida.tremor (0 desliga)
    bordas: {          // contorno escuro que recorta a chama do cenário
      base: 0x5c0503, helm: 0x2a0a60, bident: 0x05245e, cosmico: 0x03402a, olho: 0x5a3600
    },
    olho: 0xffc414, olhoClaro: 0xffe468,   // olhos amarelos do capacete
    cosmicoClaro: 0x9dffd0,
    tempos: {          // só visual; o jogo continua mandando no tempo
      explosao: {
        tartarusFall: 2.35, soulRequiem: 2.55, azureJudgment: 2.45, // do código
        invisibleArmy: 2.60, gazeOfTruth: 2.60, emperorShot: 2.60   // estimados: conferir no index
      },
      agarraoSolta: 0.72 // estimado (0..1): conferir com HADES_GRAB_KEYS
    }
  };

  var IDX = { base: 0, helm: 1, bident: 2 };
  var COSMICO = 3, OLHO = 4;
  var PI2 = Math.PI * 2;

  // ---------- utilidades ----------
  function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function rampa(v, a, b) { return lim((v - a) / (b - a), 0, 1); }
  function suave(k) { return k * k * (3 - 2 * k); }
  function solta(k) { var i = 1 - k; return 1 - i * i * i; }
  function pulso(v, a, b, c, d) { return rampa(v, a, b) * (1 - rampa(v, c, d)); }
  function hash(i) { var s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); }
  function rnd(a) { return (Math.random() * 2 - 1) * a; }

  // ---------- shaders ----------
  var GL_PALETA = [
    'uniform vec3 uPal[15];',
    'varying vec3 vE; varying vec3 vM; varying vec3 vL;',
    'void paleta(float p){ int i=int(p*3.0+0.5); vE=uPal[i]; vM=uPal[i+1]; vL=uPal[i+2]; }'
  ].join('\n');

  // Rampa: contorno escuro -> cor do modo -> núcleo claro da cor.
  var GL_PINTA = [
    'uniform sampler2D uNoise; uniform float uTime; uniform float uNuc; uniform float uLin;',
    'varying vec3 vE; varying vec3 vM; varying vec3 vL;',
    'void pinta(float f,float al){',
    '  float a=smoothstep(0.0,0.14,f)*al;',
    '  if(a<0.02) discard;',
    '  vec3 c=mix(vE,vM,smoothstep(0.10,0.34,f));',
    '  c=mix(c,vL,smoothstep(0.62,1.05,f)*uNuc);',
    '  c=mix(c,c*c,uLin);',
    '  gl_FragColor=vec4(c,a);',
    '}'
  ].join('\n');

  var VS_SP = [
    'attribute vec3 iPos; attribute vec4 iA; attribute vec4 iB;',
    GL_PALETA,
    'varying vec2 vQ; varying vec4 vI;',
    'void main(){',
    '  paleta(iB.y);',
    '  vQ=position.xy*2.0;',
    '  vI=vec4(iB.x,iB.z,iB.w,iA.w);',
    '  float c=cos(iA.z), s=sin(iA.z);',
    '  vec2 p=position.xy*iA.xy;',
    '  p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);',
    '  if(viewMatrix[0][0]<0.0) p.x=-p.x;',
    '  vec4 mv=modelViewMatrix*vec4(iPos,1.0);',
    '  mv.xy+=p;',
    '  gl_Position=projectionMatrix*mv;',
    '}'
  ].join('\n');

  var FS_SP = [
    GL_PINTA,
    'varying vec2 vQ; varying vec4 vI;',
    'float cap(vec2 p,vec2 a,vec2 b,float r){',
    '  vec2 pa=p-a, ba=b-a;',
    '  float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);',
    '  return 1.0-length(pa-ba*h)/r;',
    '}',
    'void main(){',
    '  vec2 q=vQ; float tp=vI.x, sd=vI.y, vd=vI.z; float f=0.0;',
    '  if(tp<0.5){',                                        // 0 chama sólida
    '    float y=q.y*0.5+0.5;',
    '    float n=texture2D(uNoise,vec2(q.x*0.3+sd,y*0.45-uTime*0.9+sd)).r;',
    '    float lg=smoothstep(0.0,0.25,y)*(1.0-y)*0.95+0.02;',
    '    f=1.0-abs(q.x+(n-0.5)*1.1*y)/lg+(n-0.5)*0.5-vd*0.9;',
    '    f=min(f,y*8.0);',
    '  } else if(tp<1.5){',                                 // 1 faísca
    '    f=(1.0-abs(q.x)-abs(q.y))*1.4-vd*0.5;',
    '  } else if(tp<2.5){',                                 // 2 alma
    '    float y=q.y;',
    '    float x=q.x+sin(y*4.0+uTime*5.0+sd*6.0)*0.16*(1.0-smoothstep(-1.0,0.3,y));',
    '    f=1.0-length(vec2(x,y-0.42))/0.46;',
    '    if(y<0.42) f=max(f,(1.0-abs(x)/max(0.02,0.36*(y+1.0)/1.42))*0.85);',
    '    float e=length(vec2(abs(x)-0.17,(y-0.46)*0.7));',
    '    f=mix(0.12,f,smoothstep(0.06,0.11,e))-vd*0.9;',
    '  } else if(tp<3.5){',                                 // 3 arco de corte
    '    float r=length(q);',
    '    float t=atan(q.y,q.x)/1.35;',
    '    float h=t*0.5+0.5;',
    '    float n=texture2D(uNoise,vec2(h*0.8-uTime*0.6+sd,r*0.6+sd)).r;',
    '    float lg=max(0.001,0.27*(1.0-t*t));',
    '    f=1.0-abs(r-0.72)/lg+(n-0.5)*0.55;',
    '    f-=max(0.0,vd*2.0-h)*1.1;',
    '    f-=2.0*smoothstep(0.0,0.15,h-vd*5.0-0.1);',
    '  } else if(tp<4.5){',                                 // 4 estouro de chamas
    '    float r=length(q);',
    '    float an=atan(q.y,q.x)*0.159155;',
    '    float n=texture2D(uNoise,vec2(an*3.0+sd,r*0.35-vd*0.8-uTime*0.6)).r;',
    '    f=min((0.42+0.55*n-r)*2.2,(r-vd*0.85)*3.0+(1.0-vd));',
    '    f-=vd*0.35;',
    '  } else if(tp<5.5){',                                 // 5 fantasma do Tártaro
    '    float y=q.y;',
    '    float n=texture2D(uNoise,vec2(q.x*0.4+uTime*0.6,y*0.4+sd)).r;',
    '    float x=q.x+sin(y*4.0+uTime*6.0)*0.14*(1.0-smoothstep(-1.0,0.1,y));',
    '    f=1.0-length(vec2(x-0.1,y-0.55)/vec2(0.27,0.33));',
    '    f=max(f,1.0-length(vec2(x,y-0.12)/vec2(0.42,0.30)));',
    '    f=max(f,cap(q,vec2(0.2,0.16),vec2(0.82,0.26),0.13));',
    '    f=max(f,cap(q,vec2(0.2,0.0),vec2(0.74,-0.04),0.12));',
    '    if(y<0.15) f=max(f,1.0-abs(x+0.18*(0.15-y))/max(0.02,0.4*(y+1.0)/1.15));',
    '    f+=(n-0.5)*0.35-vd;',
    '    float e=length(vec2(abs(x-0.17)-0.08,(y-0.57)*0.8));',
    '    f=mix(min(f,0.12),f,smoothstep(0.04,0.075,e));',
    '  } else {',                                           // 6 clone semitransparente
    '    float n=texture2D(uNoise,q*0.4+vec2(sd,-uTime*0.6)).r;',
    '    f=cap(q,vec2(0.0,-0.02),vec2(0.0,0.34),0.20);',
    '    f=max(f,cap(q,vec2(0.03,0.60),vec2(0.03,0.66),0.125));',
    '    f=max(f,cap(q,vec2(-0.13,0.70),vec2(0.07,0.84),0.055));',
    '    f=max(f,cap(q,vec2(-0.06,-0.12),vec2(-0.22,-0.90),0.10));',
    '    f=max(f,cap(q,vec2(0.06,-0.12),vec2(0.20,-0.90),0.10));',
    '    f=max(f,cap(q,vec2(-0.10,0.36),vec2(0.16,0.12),0.08));',
    '    f=max(f,cap(q,vec2(0.16,0.12),vec2(0.30,0.42),0.075));',
    '    f=max(f,cap(q,vec2(0.10,0.36),vec2(0.34,0.20),0.08));',
    '    f=max(f,cap(q,vec2(0.34,0.20),vec2(0.46,0.46),0.075));',
    '    f-=vd*1.3*(0.5+n);',
    '    float a=smoothstep(0.0,0.1,f)*vI.w*0.78;',
    '    if(a<0.02) discard;',
    '    vec3 c=mix(mix(vE,vM,0.5),vL,(1.0-smoothstep(0.08,0.5,f))*0.7);',
    '    float e=min(length(q-vec2(0.06,0.65)),length(q-vec2(0.13,0.65)));',
    '    c=mix(vec3(1.0,0.80,0.10),c,smoothstep(0.018,0.034,e));',
    '    c=mix(c,c*c,uLin);',
    '    gl_FragColor=vec4(c,a);',
    '    return;',
    '  }',
    '  pinta(f,vI.w);',
    '}'
  ].join('\n');

  var VS_SG = [
    'attribute vec3 iP0; attribute vec3 iP1; attribute vec4 iC; attribute vec4 iD;',
    GL_PALETA,
    'varying vec2 vQ; varying vec4 vI; varying vec2 vR;',
    'void main(){',
    '  paleta(iD.x);',
    '  float t=position.y+0.5;',
    '  vec3 a=(modelViewMatrix*vec4(iP0,1.0)).xyz;',
    '  vec3 b=(modelViewMatrix*vec4(iP1,1.0)).xyz;',
    '  vec3 d=b-a; float l=length(d.xy);',
    '  vec2 dir=l>0.0001?d.xy/l:vec2(0.0,1.0);',
    '  float w=mix(iC.x,iC.y,t);',
    '  vec3 p=mix(a,b,t);',
    '  p.xy+=vec2(-dir.y,dir.x)*position.x*w;',
    '  vQ=vec2(position.x*2.0,t);',
    '  vI=vec4(iC.w,iD.y,iD.z,iC.z);',
    '  vR=vec2(length(d)/max(0.05,(iC.x+iC.y)*0.5),iD.w);',
    '  gl_Position=projectionMatrix*vec4(p,1.0);',
    '}'
  ].join('\n');

  var FS_SG = [
    GL_PINTA,
    'varying vec2 vQ; varying vec4 vI; varying vec2 vR;',
    'void main(){',
    '  float x=vQ.x, y=vQ.y, tp=vI.x, sd=vI.y, vd=vI.z; float f=0.0;',
    '  float n=texture2D(uNoise,vec2(x*0.3+sd,y*vR.x*0.35-uTime*vR.y)).r;',
    '  float n2=texture2D(uNoise,vec2(x*0.8+sd*2.0,y*vR.x*0.9-uTime*vR.y*2.0)).g;',
    '  float m=n*0.65+n2*0.35;',
    '  if(tp<0.5){',                                        // 0 língua de chama
    '    float lg=pow(max(0.0,1.0-y),0.65)*smoothstep(-0.03,0.10,y)*0.9+0.01;',
    '    f=1.0-abs(x+(m-0.5)*0.9*y)/lg+(m-0.5)*0.7-vd*1.1;',
    '  } else if(tp<1.5){',                                 // 1 feixe com raios etéreos
    '    f=1.1-abs(x)*1.45+(m-0.5)*0.8;',
    '    f=max(f,0.62-abs(x-(n2*2.0-1.0)*0.95)*7.0);',
    '    f-=(1.0-smoothstep(0.0,0.05,y))*0.8;',
    '    f-=smoothstep(0.90,1.0,y)*abs(x)*1.6+vd*1.3;',
    '  } else if(tp<2.5){',                                 // 2 coluna
    '    f=1.1-abs(x)*1.35+(m-0.5)*1.0;',
    '    f-=smoothstep(0.72,1.0,y)*1.3+vd*1.3;',
    '  } else if(tp<3.5){',                                 // 3 lança de chama
    '    float haste=mix(0.5,0.26,smoothstep(0.0,0.55,y))*(1.0-step(0.72,y));',
    '    float lam=0.62*max(0.0,1.0-abs(y-0.68)/0.32)*step(0.5,y);',
    '    f=1.0-abs(x)/max(0.01,max(haste,lam))+(m-0.5)*0.45-vd*1.1;',
    '  } else {',                                           // 4 rastro curto
    '    f=1.0-abs(x)+(m-0.5)*0.6-vd;',
    '  }',
    '  pinta(f,vI.w);',
    '}'
  ].join('\n');

  var VS_CH = [
    'attribute vec3 iPos; attribute vec4 iA; attribute vec4 iB;',
    GL_PALETA,
    'varying vec2 vQ; varying vec4 vI;',
    'void main(){',
    '  paleta(iB.x);',
    '  vQ=position.xy*2.0;',
    '  vI=vec4(iA.w,iB.y,iB.z,iA.z);',
    '  float c=cos(iA.y), s=sin(iA.y);',
    '  vec2 p=position.xy*iA.x;',
    '  vec3 w=iPos+vec3(p.x*c-p.y*s,0.0,p.x*s+p.y*c);',
    '  gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.0);',
    '}'
  ].join('\n');

  var FS_CH = [
    GL_PINTA,
    'varying vec2 vQ; varying vec4 vI;',
    'void main(){',
    '  vec2 q=vQ; float tp=vI.x, sd=vI.y, vd=vI.z; float f=0.0;',
    '  float r=length(q); float an=atan(q.y,q.x)*0.159155;',
    '  if(tp<0.5){',                                        // 0 anel de choque
    '    float n=texture2D(uNoise,vec2(an*3.0+sd,r*0.4-uTime*0.3)).r;',
    '    f=1.0-abs(r-0.82+(n-0.5)*0.14)/(0.16*(1.0-vd)+0.015)-vd*0.5;',
    '  } else if(tp<2.5){',                                 // 1 rachadura, 2 com runas gregas
    '    float n=texture2D(uNoise,q*0.45+sd).r;',
    '    float cel=abs(fract(an*9.0+(n-0.5)*1.4)-0.5);',
    '    float e=max(0.002,0.055*(1.0-r*0.9)*(0.5+n));',
    '    f=1.0-cel*0.7*r/e;',
    '    f=min(f,(vd*1.15-r)*8.0);',
    '    f=min(f,(0.98-r)*10.0);',
    '    if(tp>1.5){',
    '      float c=an*12.0;',
    '      vec2 g=vec2((fract(c)-0.5)*2.6,(r-0.76)/0.12);',
    '      float id=mod(floor(c)+24.0,4.0);',
    '      float l=abs(abs(g.x)-(1.0-g.y)*0.35);',          // Lambda
    '      if(id>0.5&&id<1.5) l=min(l,abs(g.y+0.85));',     // Delta
    '      else if(id>1.5&&id<2.5) l=min(abs(abs(g.x)-0.5),abs(g.y-0.85));', // Pi
    '      else if(id>2.5) l=min(abs(g.x),g.y>0.2?abs(abs(g.x)-0.6):abs(length(vec2(g.x,g.y-0.2))-0.6));', // Psi
    '      float rf=(abs(g.y)<1.0&&abs(g.x)<0.85)?1.0-l/0.2:-1.0;',
    '      f=max(f,min(rf,(vd-0.35)*4.0));',
    '    }',
    '  } else {',                                           // 3 brasa no chão
    '    float n=texture2D(uNoise,q*0.5+vec2(sd,-uTime*0.1)).r;',
    '    f=(1.0-r)*0.9+(n-0.5)*0.9*(1.0-r*0.5)-vd;',
    '    f=min(f,(1.0-r)*4.0);',
    '  }',
    '  pinta(f-(1.0-vI.w)*1.1,1.0);',
    '}'
  ].join('\n');

  // Ruído 64x64 repetível, gerado uma vez (mais barato que ruído no shader)
  function criarRuido(T) {
    var N = 64, total = N * N, dados = new Uint8Array(total * 4), semente = 7331;
    function sorteio() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
    function grade(per) {
      var g = [], i;
      for (i = 0; i < per * per; i++) g.push(sorteio());
      return function (x, y) {
        var fx = x / N * per, fy = y / N * per, ix = Math.floor(fx), iy = Math.floor(fy);
        var u = suave(fx - ix), v = suave(fy - iy), jx = (ix + 1) % per, jy = (iy + 1) % per;
        return mix(mix(g[iy * per + ix], g[iy * per + jx], u), mix(g[jy * per + ix], g[jy * per + jx], u), v);
      };
    }
    function canal(a, b, desloc) {
      var v = new Float32Array(total), mn = 9, mx = -9, i, k;
      for (i = 0; i < total; i++) {
        k = a(i % N, (i / N) | 0) * 0.68 + b(i % N, (i / N) | 0) * 0.32;
        v[i] = k; if (k < mn) mn = k; if (k > mx) mx = k;
      }
      for (i = 0; i < total; i++) dados[i * 4 + desloc] = Math.round((v[i] - mn) / (mx - mn) * 255);
    }
    canal(grade(8), grade(16), 0);
    canal(grade(16), grade(32), 1);
    for (var i = 0; i < total; i++) { dados[i * 4 + 2] = 0; dados[i * 4 + 3] = 255; }
    var tex = new T.DataTexture(dados, N, N, T.RGBAFormat);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.magFilter = tex.minFilter = T.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }

  function montarCamada(T, cena, o) {
    var V = HADES.visual, BAS = HADES.basicos, ESP = HADES.especiais, ULT = HADES.ultimates, COR = HADES.cores;
    var CHAO = num(o.chaoY, 0);
    var grupo = new T.Group();
    grupo.name = 'hades-camada-visual';

    // ---------- paletas e uniforms compartilhados ----------
    function rgb(h) { return new T.Vector3((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255); }
    var paletas = [
      V.bordas.base, COR.fx, COR.claro,
      V.bordas.helm, COR.capacete, COR.capaceteClaro,
      V.bordas.bident, COR.bidente, COR.bidenteClaro,
      V.bordas.cosmico, COR.cosmico, V.cosmicoClaro,
      V.bordas.olho, V.olho, V.olhoClaro
    ].map(rgb);
    var ruido = criarRuido(T);
    var U = {
      uTime: { value: 0 }, uNoise: { value: ruido }, uPal: { value: paletas },
      uNuc: { value: V.nucleo }, uLin: { value: o.linear ? 1 : 0 } // linear: true só se houver pós-processamento
    };
    function material(vs, fs) {
      return new T.ShaderMaterial({
        uniforms: { uTime: U.uTime, uNoise: U.uNoise, uPal: U.uPal, uNuc: U.uNuc, uLin: U.uLin },
        vertexShader: vs, fragmentShader: fs,
        transparent: true, depthWrite: false, depthTest: true,
        side: T.DoubleSide, blending: T.NormalBlending
      });
    }

    // ---------- lotes instanciados ----------
    function atributo(g, nome, a) { if (g.setAttribute) g.setAttribute(nome, a); else g.addAttribute(nome, a); }
    function criarLote(pos, ind, campos, max, mat, ordem) {
      var g = new T.InstancedBufferGeometry(), L = { n: 0, max: max, geo: g, mat: mat, at: [] };
      g.setIndex(new T.BufferAttribute(new Uint16Array(ind), 1));
      atributo(g, 'position', new T.BufferAttribute(new Float32Array(pos), 3));
      Object.keys(campos).forEach(function (nome) {
        var arr = new Float32Array(max * campos[nome]);
        var a = new T.InstancedBufferAttribute(arr, campos[nome]);
        if (a.setUsage && T.DynamicDrawUsage) a.setUsage(T.DynamicDrawUsage);
        else if (a.setDynamic) a.setDynamic(true);
        atributo(g, nome, a);
        L[nome] = arr; L.at.push(a);
      });
      L.malha = new T.Mesh(g, mat);
      L.malha.frustumCulled = false;
      L.malha.renderOrder = ordem;
      L.malha.visible = false;
      L.malha.raycast = function () {};
      grupo.add(L.malha);
      return L;
    }
    function enviar(L) {
      L.malha.visible = L.n > 0;
      if (!L.n) return;
      if ('instanceCount' in L.geo) L.geo.instanceCount = L.n; else L.geo.maxInstancedCount = L.n;
      for (var i = 0; i < L.at.length; i++) L.at[i].needsUpdate = true;
    }

    var QUAD = [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], QIND = [0, 1, 2, 0, 2, 3];
    var TIRA = [], TIND = [];
    (function () {
      for (var i = 0; i <= 4; i++) {
        TIRA.push(-0.5, i / 4 - 0.5, 0, 0.5, i / 4 - 0.5, 0);
        if (i < 4) { var b = i * 2; TIND.push(b, b + 1, b + 3, b, b + 3, b + 2); }
      }
    })();
    var CH = criarLote(QUAD, QIND, { iPos: 3, iA: 4, iB: 4 }, 16, material(VS_CH, FS_CH), 20);
    var SG = criarLote(TIRA, TIND, { iP0: 3, iP1: 3, iC: 4, iD: 4 }, 72, material(VS_SG, FS_SG), 21);
    var SP = criarLote(QUAD, QIND, { iPos: 3, iA: 4, iB: 4 }, 136, material(VS_SP, FS_SP), 22);

    // sprite virado pra câmera
    function sp(tipo, pal, x, y, z, sx, sy, rot, vida, alfa, sem) {
      if (SP.n >= SP.max) return;
      var i = SP.n++, j = i * 3, k = i * 4, p = SP.iPos, a = SP.iA, b = SP.iB;
      p[j] = x; p[j + 1] = y; p[j + 2] = z;
      a[k] = sx; a[k + 1] = sy; a[k + 2] = rot; a[k + 3] = alfa;
      b[k] = tipo; b[k + 1] = pal; b[k + 2] = sem; b[k + 3] = vida;
    }
    // segmento de chama entre dois pontos
    function sg(tipo, pal, x0, y0, z0, x1, y1, z1, w0, w1, vida, alfa, fluxo, sem) {
      if (SG.n >= SG.max) return;
      var i = SG.n++, j = i * 3, k = i * 4, a = SG.iP0, b = SG.iP1, c = SG.iC, d = SG.iD;
      a[j] = x0; a[j + 1] = y0; a[j + 2] = z0;
      b[j] = x1; b[j + 1] = y1; b[j + 2] = z1;
      c[k] = w0; c[k + 1] = w1; c[k + 2] = alfa; c[k + 3] = tipo;
      d[k] = pal; d[k + 1] = sem; d[k + 2] = vida; d[k + 3] = fluxo;
    }
    // marca no chão
    function ch(tipo, pal, x, z, tam, rot, vida, forca, sem) {
      if (CH.n >= CH.max) return;
      var i = CH.n++, j = i * 3, k = i * 4, p = CH.iPos, a = CH.iA, b = CH.iB;
      p[j] = x; p[j + 1] = CHAO + 0.02 + i * 0.002; p[j + 2] = z;
      a[k] = tam; a[k + 1] = rot; a[k + 2] = forca; a[k + 3] = tipo;
      b[k] = pal; b[k + 1] = sem; b[k + 2] = vida; b[k + 3] = 0;
    }

    // ---------- estado ----------
    var DT = 0, tempo = 0, relogio = 0, QL = 1, IN = 1;
    var Q = null, F = 1, hx = 0, hy = 0, hz = 0, ox = 0, oy = 0, oz = 0, bx = 0, bz = -1;
    var modo = 'base', modoAnt = null, P = 0, acaoAnt = null, cur = 0, prev = -1, yAnt = 0, acertou = false, passoOnda = -1;
    var AN = { x: 0, y: 0, z: 0 }, AN2 = { x: 0, y: 0, z: 0 }, tiro = { x: 0, y: 0, z: 0 };
    var saida = { opacidade: 1, tremor: 0, respiro: 0, queda: false };
    var tremor = 0;
    var queima = { t: 0, dur: 1, pal: 0 };

    function passou(l) { return prev < l && cur >= l; }
    function qtd(taxa) { var v = taxa * DT * QL, n = Math.floor(v); return n + (Math.random() < v - n ? 1 : 0); }
    function tremer(v) { if (v > tremor) tremor = v; }

    // posição real do osso, se o jogo mandar; senão, estimativa
    var DEF = { handR: [0.55, 1.35, 0.12], handL: [0.5, 1.4, 0.16], footR: [0.6, 0.55, 0.12], blade: [1.0, 1.6, 0.16], head: [0.06, 1.76, 0.1] };
    function ancora(nome, destino) {
      var s = destino || AN, p = Q[nome], d = DEF[nome] || DEF.handR;
      s.x = num(p && p.x, hx + F * d[0]);
      s.y = num(p && p.y, hy + d[1]);
      s.z = num(p && p.z, hz + d[2]);
      return s;
    }

    // ---------- partículas (pool fixo, vida curta) ----------
    var PN = 96, PC = 13, pv = new Float32Array(PN * PC), pc = 0;
    // x y z vx vy vz t dur tam tipo pal sem grav
    function pt(tipo, pal, x, y, z, vx, vy, vz, dur, tam, grav) {
      var i = pc * PC; pc = (pc + 1) % PN;
      pv[i] = x; pv[i + 1] = y; pv[i + 2] = z;
      pv[i + 3] = vx; pv[i + 4] = vy; pv[i + 5] = vz;
      pv[i + 6] = 0; pv[i + 7] = dur; pv[i + 8] = tam;
      pv[i + 9] = tipo; pv[i + 10] = pal; pv[i + 11] = Math.random(); pv[i + 12] = grav;
    }
    function particulas() {
      for (var n = 0; n < PN; n++) {
        var i = n * PC, dur = pv[i + 7];
        if (dur <= 0) continue;
        var t = pv[i + 6] + DT;
        if (t >= dur) { pv[i + 7] = 0; continue; }
        pv[i + 6] = t;
        pv[i + 4] -= pv[i + 12] * DT;
        var vx = pv[i + 3], vy = pv[i + 4];
        pv[i] += vx * DT; pv[i + 1] += vy * DT; pv[i + 2] += pv[i + 5] * DT;
        if (pv[i + 1] < CHAO + 0.03) { pv[i + 1] = CHAO + 0.03; pv[i + 4] = Math.abs(vy) * 0.3; }
        var v = t / dur, tam = pv[i + 8], tp = pv[i + 9], sx, sy, rot = 0;
        if (tp === 1) {
          var vel = Math.min(6, Math.sqrt(vx * vx + vy * vy));
          sx = tam * (1 + vel * 0.28) * (1 - v * 0.6); sy = tam * 0.42 * (1 - v * 0.6);
          rot = Math.atan2(vy, vx);
        } else if (tp === 3) { sx = vx < 0 ? -tam : tam; sy = tam; }
        else if (tp === 4) { sx = sy = tam * (0.45 + 0.55 * solta(v)); rot = pv[i + 11] * PI2; }
        else if (tp === 0) { sx = tam * 0.8; sy = tam * 1.25; }
        else { sx = tam * 0.8; sy = tam * 1.15; }
        sp(tp, pv[i + 10], pv[i], pv[i + 1], pv[i + 2], sx, sy, rot, v, 1, pv[i + 11]);
      }
    }
    function faiscas(n, pal, x, y, z, forca, dir) {
      n = Math.ceil(n * QL);
      for (var i = 0; i < n; i++) {
        var a = Math.random() * PI2, f = forca * (0.4 + Math.random() * 0.6);
        pt(1, pal, x + rnd(0.08), y + rnd(0.08), z + 0.08, Math.cos(a) * f + (dir || 0) * forca * 0.6, Math.sin(a) * f + forca * 0.35, rnd(0.8),
          0.22 + Math.random() * 0.22, 0.09 + Math.random() * 0.07, 7);
      }
    }

    // ---------- ecos: explosões curtas em pool fixo ----------
    // tipo 0 estrela de chamas | 1 coroa no chão | 2 anel | 3 rachadura
    var ecosP = [], eco = 0;
    for (var ei = 0; ei < 12; ei++) ecosP.push({ k: 0, x: 0, y: 0, z: 0, t: 0, dur: 0, tam: 1, pal: 0, sem: 0 });
    function criarEco(k, pal, x, y, z, tam, dur) {
      var e = ecosP[eco]; eco = (eco + 1) % ecosP.length;
      e.k = k; e.pal = pal; e.x = x; e.y = y; e.z = z; e.tam = tam; e.dur = dur; e.t = 0; e.sem = Math.random();
    }
    function desenharEcos() {
      for (var n = 0; n < ecosP.length; n++) {
        var e = ecosP[n], i, a, h;
        if (e.dur <= 0) continue;
        e.t += DT;
        if (e.t >= e.dur) { e.dur = 0; continue; }
        var v = e.t / e.dur, s = solta(v);
        if (e.k === 0) {
          for (i = 0; i < 7; i++) {
            h = hash(i + e.sem * 50);
            a = e.sem * PI2 + i * PI2 / 7 + (h - 0.5) * 0.5;
            var r0 = e.tam * 0.3 * v, r1 = e.tam * (0.55 + 0.45 * h) * (0.3 + 0.7 * s), c = Math.cos(a), q = Math.sin(a);
            sg(0, e.pal, e.x + c * r0, e.y + q * r0, e.z, e.x + c * r1, e.y + q * r1, e.z, e.tam * 0.34 * (1 - v * 0.4), e.tam * 0.34 * (1 - v * 0.4), v * 0.85, 1, 0.9, e.sem + i * 0.17);
          }
        } else if (e.k === 1) {
          for (i = 0; i < 8; i++) {
            h = hash(i + e.sem * 30); a = i * PI2 / 8 + e.sem;
            var cs = Math.cos(a), sn = Math.sin(a), R = e.tam * (0.25 + 0.4 * s);
            // as línguas da frente são baixas pra não cobrir o lutador
            var alt = e.tam * (0.55 + 0.45 * h) * pulso(v, 0, 0.18, 0.3, 1) * (sn > 0.2 ? 0.4 : 1);
            sg(0, e.pal, e.x + cs * R, e.y, e.z + sn * R * 0.6, e.x + cs * (R + 0.25 * e.tam * s), e.y + alt + 0.02, e.z + sn * R * 0.6,
              e.tam * 0.3, e.tam * 0.3, v * 0.6, 1, 0.9, e.sem + i * 0.13);
          }
        } else if (e.k === 2) ch(0, e.pal, e.x, e.z, e.tam * (0.25 + 0.75 * s), e.sem * PI2, v, 1, e.sem);
        else ch(1, e.pal, e.x, e.z, e.tam, e.sem * PI2, Math.min(1, v * 4), 1 - rampa(v, 0.45, 1), e.sem);
      }
    }
    function explosao(x, y, z, pal, tam, noChao) {
      tam *= IN;
      pt(4, pal, x, y, z, 0, 0, 0, 0.34, tam, 0);
      criarEco(0, pal, x, y, z + 0.06, tam * 0.95, 0.32);
      if (noChao) criarEco(2, pal, x, CHAO, z, tam * 1.7, 0.42);
      faiscas(5 + tam * 4, pal, x, y, z, 2.4 + tam, 0);
    }

    // ---------- peças reaproveitadas ----------
    function lingua(pal, x, y, z, dx, alt, larg, vida, sem) {
      sg(0, pal, x, y, z, x + dx, y + alt, z, larg, larg, vida, 1, 0.9, sem);
    }
    function chamaMao(x, y, z, tam, pal, sem) {
      tam *= IN;
      sp(0, pal, x, y + tam * 0.3, z + 0.05, tam * 0.95, tam * 1.35, 0, 0.02, 1, sem);
      sp(0, pal, x - F * tam * 0.22, y + tam * 0.18, z + 0.03, tam * 0.7, tam, F * 0.35, 0.1, 1, sem + 0.4);
    }
    function carga(x, y, z, k, pal, tam) {
      if (k <= 0.02) return;
      tam *= IN * k;
      sp(4, pal, x, y, z + 0.08, tam, tam, tempo * 2, 0.12, 1, 0.37);
      sp(0, pal, x, y + tam * 0.42, z + 0.04, tam * 0.8, tam * 1.1, 0, 0.05, 1, 0.71);
      for (var n = qtd(34 * k); n > 0; n--) {
        var a = Math.random() * PI2, r = 0.5 + 0.5 * k;
        pt(1, pal, x + Math.cos(a) * r, y + Math.sin(a) * r, z + 0.1, -Math.cos(a) * r * 4.5, -Math.sin(a) * r * 4.5, 0, 0.2, 0.09, 0);
      }
    }
    function coluna(pal, x, z, y0, y1, larg, vida, desce) {
      // fica atrás do oponente: a silhueta continua legível
      larg *= IN;
      sg(2, pal, x, y0, z - 0.45, x, y1, z - 0.45, larg * 1.3, larg * 1.1, vida + 0.12, 1, desce ? -0.6 : 0.6, 0.13);
      sg(2, pal, x, y0, z - 0.38, x, y1, z - 0.38, larg * 0.62, larg * 0.52, vida, 1, desce ? -1 : 1, 0.57);
    }

    // rastro curto: histórico de 8 pontos, some em 0,11 s
    var RN = 8, rx = new Float32Array(RN), ry = new Float32Array(RN), rz = new Float32Array(RN), rt = new Float32Array(RN), rn = 0;
    function rastro(p, pal, larg) {
      var i;
      if (rn && Math.abs(p.x - rx[0]) + Math.abs(p.y - ry[0]) > 1.7) rn = 0;
      for (i = Math.min(rn, RN - 1); i > 0; i--) { rx[i] = rx[i - 1]; ry[i] = ry[i - 1]; rz[i] = rz[i - 1]; rt[i] = rt[i - 1]; }
      rx[0] = p.x; ry[0] = p.y; rz[0] = p.z; rt[0] = relogio;
      if (rn < RN) rn++;
      for (i = 0; i < rn - 1; i++) {
        var v0 = (relogio - rt[i + 1]) / 0.11, v1 = (relogio - rt[i]) / 0.11;
        if (v0 >= 1) break;
        sg(4, pal, rx[i + 1], ry[i + 1], rz[i + 1], rx[i], ry[i], rz[i], larg * (1 - v0) + 0.01, larg * (1 - v1) + 0.01, v0 * 0.45, 1, 0.6, 0.3);
      }
    }

    // ---------- movimento, dash e troca de modo ----------
    function trocarModo() {
      explosao(hx + bx * 0.35, hy + 0.95, hz + bz * 0.35, P, 1.9, true);
      criarEco(1, P, hx, hy, hz, 1.6, 0.5);
      tremer(0.25);
    }
    var VIVOS = { idle: 1, andar: 1, andarTras: 1, correr: 1, pular: 1, defender: 1 };
    function movimento(a) {
      if (!VIVOS[a]) return;
      var n, p;
      if (a === 'idle') {
        saida.respiro = Math.sin(relogio * 1.9) * 0.006;
        ch(3, P, hx, hz, 1.5, 0, 0.42, 1, 0.2);
      }
      if (modo !== 'bident') {
        p = ancora('handR'); chamaMao(p.x, p.y, p.z, 0.24, P, 0.21);
        p = ancora('handL'); chamaMao(p.x, p.y, p.z, 0.24, P, 0.63);
      } else {
        // só faíscas perto da ponta: a arma mantém as cores do modelo
        p = ancora('blade');
        for (n = qtd(6); n > 0; n--) pt(1, P, p.x + rnd(0.12), p.y + rnd(0.12), p.z, rnd(0.2), 0.7, 0, 0.35, 0.08, 0);
      }
      if (a === 'correr') for (n = qtd(16); n > 0; n--) pt(0, P, hx - F * 0.2 + rnd(0.15), hy + 0.1, hz + rnd(0.1), -F * 0.9, 0.5, 0, 0.2, 0.26, 0);
    }
    function dash() {
      var u = cur, d = num(Q.dirDash, F) < 0 ? -1 : 1, k = 1 - rampa(u, 0.65, 1), i;
      if (passou(0)) { explosao(hx, hy + 0.8, hz - 0.2, P, 1.0, false); criarEco(2, P, hx, CHAO, hz, 1.6, 0.28); }
      for (i = 0; i < 4; i++) {
        var y = hy + 0.4 + i * 0.4, c = (0.75 + 0.4 * hash(i)) * k;
        sg(0, P, hx - d * 0.05, y, hz - 0.12, hx - d * (0.15 + c), y + 0.06, hz - 0.12, 0.46 * IN, 0.46 * IN, 0.05 + u * 0.35, 1, 0.9, i * 0.23);
      }
      if (modo === 'helm') {
        saida.opacidade = 0.65 - 0.35 * Math.sin(Math.PI * lim(u, 0, 1));
        if (passou(0.85)) faiscas(9, P, hx, hy + 1, hz, 2.2, 0);
      }
      if (modo === 'bident') {
        sp(3, P, hx, hy + 1.05, hz + 0.2, 1.7 * d, 1.7, -d * u * PI2, 0.32, 1, 0.4);
        rastro(ancora('blade'), P, 0.3);
      }
    }

    // ---------- básicos ----------
    // h altura | s tamanho | r rotação | sy sentido/achatamento | n arcos
    var ARCO = {
      medio: { h: 1.25, s: 1.55, r: 0.35, sy: -1, n: 3 },
      pesado: { h: 1.25, s: 1.8, r: 0, sy: -1, n: 1 },
      baixo: { h: 0.24, s: 1.9, r: 0, sy: 0.3, n: 1 },
      aereo: { h: 1.0, s: 1.8, r: -0.6, sy: -1, n: 1 },
      chute: { h: 1.0, s: 1.8, r: 0.3, sy: 1, n: 1 }
    };
    function basico(id, d) {
      var u = cur, p = ancora(modo === 'bident' ? 'blade' : d.anchor), i;
      var k = pulso(u, d.a0 - 0.16, d.a0, d.a1, d.a1 + 0.16), v = (u - d.a0) / (d.a1 - d.a0);
      if (u > d.a0 - 0.1 && u < d.a1 + 0.1) rastro(p, P, d.trailW * 2.5 * IN);
      if (k > 0.02) chamaMao(p.x, p.y, p.z, (0.42 + 0.42 * d.power) * k * (modo === 'bident' ? 0.75 : 1), P, 0.21);
      var a = ARCO[id];
      if (a && v >= 0 && v <= 1.15) {
        for (i = 0; i < a.n; i++) {
          var t = a.s * (1 - i * 0.17) * IN;
          sp(3, P, hx + F * 0.4, hy + a.h - i * 0.06, hz + 0.22 + i * 0.02, F * t, t * a.sy, F * a.r, v / 1.15, 1, 0.15 + i * 0.3);
        }
      }
      if (id === 'baixo' && k > 0.02) {
        for (i = 0; i < 4; i++) lingua(P, hx + F * (0.4 + i * 0.3), CHAO, hz + 0.1, -F * 0.16, (0.28 + 0.2 * hash(i)) * k, 0.3, 0.1, i * 0.27);
      }
      if (id === 'pesado' && passou((d.a0 + d.a1) * 0.5)) {
        var gx = hx + F * 0.95;
        criarEco(3, P, gx, CHAO, hz, 1.9, 0.6);
        criarEco(1, P, gx, CHAO, hz, 1.05 * IN, 0.36);
        criarEco(2, P, gx, CHAO, hz, 2.2, 0.36);
        faiscas(8, P, gx, CHAO + 0.15, hz, 2.8, 0);
        tremer(0.3);
      }
    }

    // ---------- especiais ----------
    var ACOES = {};
    ACOES.hellfireWave = function (d) {
      var u = cur, p = ancora(d.anchor), i;
      carga(p.x, p.y, p.z, rampa(u, 0.04, d.spawnU) * (1 - rampa(u, d.spawnU, d.spawnU + 0.06)), P, 0.7);
      if (passou(d.spawnU)) { explosao(hx + F * 0.7, CHAO + 0.35, hz, P, 1.2, true); tremer(0.3); passoOnda = 0; }
      if (u < d.spawnU || u > d.a1 + 0.04) return;
      var av = rampa(u, d.spawnU, d.a1) * d.reach, some = rampa(u, d.a1 - 0.08, d.a1 + 0.04);
      var xf = Q.proj ? num(Q.proj.x, hx + F * av) : hx + F * (0.6 + av * 0.94);
      var zf = Q.proj ? num(Q.proj.z, hz) : hz, nasce = rampa(u, d.spawnU, d.spawnU + 0.08);
      for (i = 0; i < 8; i++) {
        var bal = 0.86 + 0.14 * Math.sin(tempo * 14 + i * 1.9);
        lingua(P, xf - F * i * 0.27, CHAO, zf + (i % 2 ? 0.14 : -0.12), F * (0.42 - i * 0.03), (1.6 - i * 0.15) * bal * nasce * IN, 0.72 - i * 0.03, 0.02 + i * 0.05 + some, i * 0.19);
      }
      // crista enrolando pra frente
      sp(3, P, xf - F * 0.35, CHAO + 0.7 * IN, zf + 0.18, F * 1.7 * IN, 1.7 * IN * nasce, F * 0.55, 0.3 + some * 0.7, 1, 0.5);
      ch(3, P, xf - F * 0.6, zf, 2.4, 0, 0.12 + some, 1, 0.6);
      var marca = Math.floor(av / 2.2);
      if (marca > passoOnda) { passoOnda = marca; criarEco(2, P, xf, CHAO, zf, 1.9, 0.32); }
      for (i = qtd(34); i > 0; i--) pt(1, P, xf + rnd(0.3), CHAO + 0.3 + Math.random() * 0.9, zf, F * 1.5, 1.6 + Math.random() * 1.4, rnd(0.4), 0.35, 0.12, 3);
    };

    // o MESMO Impact nos três modos: só a paleta muda
    function impact(d) {
      var u = cur, p = ancora(d.anchor), i;
      carga(p.x, p.y, p.z, rampa(u, 0.1, d.spawnU) * (1 - rampa(u, d.a1, d.a1 + 0.08)), P, 0.95);
      if (passou(d.spawnU)) { explosao(p.x + F * 0.25, p.y, p.z, P, 1.35, false); criarEco(2, P, hx, CHAO, hz, 2.4, 0.34); tremer(0.45); }
      if (u < d.spawnU || u > d.a1 + 0.08) return;
      var c = d.beamLen * solta(rampa(u, d.spawnU, d.spawnU + 0.1)), some = rampa(u, d.a1, d.a1 + 0.08);
      var x1 = p.x + F * c, l = d.beamR * 2 * (1 + 0.06 * Math.sin(tempo * 40));
      sg(1, P, p.x, p.y, p.z, x1, p.y, p.z, l * 1.35, l * 1.45, some, 1, 1, 0.11);
      sg(1, P, p.x, p.y, p.z + 0.05, x1, p.y, p.z + 0.05, l * 0.62, l * 0.7, some, 1, 1.5, 0.47);
      sp(4, P, x1, p.y, p.z + 0.08, l * 1.7, l * 1.7, tempo * 3, 0.15 + some * 0.8, 1, 0.82);
      for (i = qtd(40); i > 0; i--) pt(1, P, p.x + F * Math.random() * c, p.y + rnd(0.5), p.z + 0.1, F * 3, rnd(1.4), 0, 0.24, 0.12, 0);
    }
    ACOES.hellImpact = ACOES.tartarusImpact = ACOES.tartarusImpactV2 = impact;

    ACOES.soulBurn = function (d) {
      var u = cur, p = ancora(d.anchor), i;
      carga(p.x, p.y, p.z, rampa(u, 0.06, d.spawnU) * (1 - rampa(u, d.a1 - 0.1, d.a1)), P, 0.75);
      if (passou(d.spawnU)) { explosao(p.x, p.y, p.z, P, 1.0, false); tremer(0.3); }
      if (u < d.spawnU || u > d.a1) return;
      var c = d.reach * solta(rampa(u, d.spawnU, d.spawnU + 0.12)), some = rampa(u, d.a1 - 0.14, d.a1);
      var x1 = p.x + F * c, y1 = p.y;
      if (acertou) { x1 = ox; y1 = oy + 1.15; }
      sg(1, P, p.x, p.y, p.z, x1, y1, p.z, 0.5 * IN, 0.62 * IN, some, 1, 1.2, 0.23);
      // almas em espiral no raio: assinatura do Hades, não é relâmpago
      for (i = 0; i < 4; i++) {
        var k = (tempo * 1.5 + i * 0.25) % 1, a = k * 14 + i * 1.6;
        sp(2, P, mix(p.x, x1, k), mix(p.y, y1, k) + Math.sin(a) * 0.24, p.z + 0.12, 0.3, 0.44, -F * 1.35, 0.05 + some, 1, i * 0.21);
      }
    };

    ACOES.invisibleStrike = function (d) {
      var u = cur, i;
      saida.opacidade = 0.65 - 0.35 * pulso(u, 0.06, d.spawnU, d.spawnU + 0.06, d.a0);
      if (passou(d.spawnU - 0.02)) { explosao(hx, hy + 1, hz - 0.2, P, 1.2, false); faiscas(8, P, hx, hy + 1, hz, 2.4, 0); }
      if (passou(d.spawnU + 0.1)) { criarEco(1, P, hx, hy, hz, 1.1, 0.34); faiscas(8, P, hx, hy + 1, hz, 2, 0); }
      if (u < d.a0) for (i = qtd(26); i > 0; i--) pt(1, P, hx + rnd(0.3), hy + 0.3 + Math.random() * 1.4, hz + 0.1, 0, 1, 0, 0.3, 0.1, 0);
      if (u > d.a0 - 0.04 && u < d.a1) {
        rastro(ancora(d.anchor), P, d.trailW * 2.6);
        var v = (u - d.a0) / (d.a1 - d.a0) * 1.9;
        if (v >= 0 && v <= 1) sp(3, P, hx + F * 0.5, hy + 1.15, hz + 0.25, F * 2.3 * IN, -2.3 * IN, F * 0.45, v, 1, 0.2);
        if (v >= 0.35 && v <= 1.35) sp(3, P, hx + F * 0.5, hy + 1.1, hz + 0.28, F * 2 * IN, 2 * IN, -F * 0.45, v - 0.35, 1, 0.7);
      }
    };

    ACOES.tartarusPhantom = function (d) {
      var u = cur, p = ancora(d.anchor), i;
      carga(p.x, p.y, p.z, rampa(u, 0.05, d.spawnU) * (1 - rampa(u, d.spawnU, d.spawnU + 0.05)), P, 0.8);
      if (passou(d.spawnU)) { tiro.x = p.x; tiro.y = p.y; tiro.z = p.z; faiscas(8, P, p.x, p.y, p.z, 2.4, F); }
      if (u < d.spawnU) return;
      var fimU = mix(d.spawnU, d.a1, 0.82), k = rampa(u, d.spawnU, fimU);
      var alvo = lim(Math.abs(ox - tiro.x) + 1.3, 2.5, d.reach);
      var x = Q.proj ? num(Q.proj.x, tiro.x) : tiro.x + F * alvo * k;
      var y = Q.proj ? num(Q.proj.y, tiro.y) : mix(tiro.y, CHAO + 1.15, k), z = tiro.z;
      if (passou(fimU)) { explosao(x, y, z, P, 2.1, true); criarEco(1, P, x, CHAO, z, 1.5, 0.42); tremer(0.45); }
      if (u >= fimU) return;
      var nasce = rampa(u, d.spawnU, d.spawnU + 0.06), t = 2.1 * IN * (0.5 + 0.5 * nasce);
      sg(0, P, x - F * 0.2, y - 0.1, z - 0.05, x - F * 1.35, y - 0.2, z - 0.05, 0.95, 0.95, 0.12, 1, 0.9, 0.33);
      sp(5, P, x, y + Math.sin(tempo * 9) * 0.05, z + 0.12, F * t, t, 0, (1 - nasce) * 0.5, 0.92, 0.3);
      for (i = qtd(26); i > 0; i--) pt(0, P, x - F * 0.5 + rnd(0.2), y + rnd(0.4), z, -F * 0.6, 0.5, 0, 0.24, 0.3, 0);
    };

    ACOES.azureHellThrust = function (d) {
      var u = cur, p = ancora(d.anchor), i;
      if (u < d.spawnU + 0.05) rastro(p, P, d.trailW * 2.4);
      if (passou(d.spawnU)) {
        tiro.x = lim(p.x, hx - 1.4, hx + 1.4); tiro.z = hz;
        explosao(tiro.x, CHAO + 0.25, hz - 0.05, P, 1.35, true);
        criarEco(3, P, tiro.x, CHAO, hz, 2.4, 0.8);
        tremer(0.5);
      }
      if (u < d.spawnU || u > d.a1 + 0.04) return;
      var k = rampa(u, d.spawnU, d.a1);
      for (i = 0; i < 8; i++) {
        var t0 = i * 0.082, s = pulso(k, t0, t0 + 0.05, t0 + 0.24, t0 + 0.4);
        if (s <= 0.01) continue;
        var x = hx + F * (0.9 + i * (d.reach - 0.9) / 7), alt = (1.45 + 0.4 * hash(i)) * solta(s) * IN, z = hz + (i % 2 ? 0.18 : -0.16);
        sg(3, P, x, CHAO - 0.05, z, x + F * 0.28, CHAO + alt, z, 0.5, 0.42, (1 - s) * 0.45, 1, 1, i * 0.21);
        lingua(P, x - F * 0.14, CHAO, z + 0.05, -F * 0.12, alt * 0.45, 0.42, 0.1 + (1 - s) * 0.5, i * 0.37);
        if (k < t0 + 0.08) for (var n = qtd(60); n > 0; n--) pt(1, P, x, CHAO + 0.1, z, rnd(1.6), 2.6 + Math.random() * 1.6, 0, 0.32, 0.12, 6);
      }
      ch(3, P, hx + F * (0.9 + k * d.reach * 0.75), hz, 2.2, 0, 0.2 + rampa(k, 0.85, 1), 1, 0.4);
    };

    ACOES.soulImpale = function (d) {
      var u = cur, p = ancora(d.anchor), k = pulso(u, d.a0 - 0.12, d.a0, d.a0 + 0.2, d.a0 + 0.34);
      if (u > d.a0 - 0.16 && u < d.a0 + 0.24) rastro(p, P, d.trailW * 2.8);
      if (k > 0.02) {
        // chama sai de trás da ponta: a ponta prateada segue visível
        sg(0, P, p.x - F * 0.1, p.y, p.z - 0.06, p.x - F * (0.1 + 1.1 * k), p.y, p.z - 0.06, 0.55 * k, 0.55 * k, 0.05, 1, 0.9, 0.2);
        for (var n = qtd(30); n > 0; n--) pt(1, P, p.x, p.y + rnd(0.1), p.z, -F * 1.8, rnd(1.2), 0, 0.24, 0.11, 0);
      }
      if (passou(d.a0)) { criarEco(2, P, hx, CHAO, hz, 1.8, 0.3); tremer(0.25); }
    };

    // ---------- ultimates ----------
    // Desenha a explosão e o baque no chão. QUEM TOCA O NOCAUTE É O JOGO.
    function fecho(id, tf, pal, tam) {
      if (passou(tf)) {
        explosao(ox, oy + 1, oz - 0.25, pal, tam, true);
        criarEco(1, pal, ox, CHAO, oz, tam * 0.75, 0.55);
        criarEco(2, pal, ox, CHAO, oz, tam * 2.3, 0.6);
        faiscas(12, pal, ox, oy + 1, oz, 4, 0);
        tremer(1);
        saida.queda = true;
        if (typeof o.aoExplodir === 'function') {
          try { o.aoExplodir(id); } catch (e) { if (global.console) console.error('[Hades] aoExplodir', e); }
        }
      }
      if (passou(tf + 0.5)) { criarEco(2, pal, ox, CHAO, oz, 1.7, 0.36); faiscas(7, pal, ox, CHAO + 0.1, oz, 1.8, 0); }
    }
    function tempoFinal(id, d) { return num(V.tempos.explosao[id], d.cineDur * 0.76); }

    ACOES.tartarusFall = function (d, id) {
      var t = cur, tf = tempoFinal(id, d), i, k = pulso(t, 0.05, 0.5, tf - 0.1, tf + 0.1), p;
      if (k > 0.02) {
        p = ancora('handR'); chamaMao(p.x, p.y, p.z, 0.7 * k, P, 0.2);
        p = ancora('handL'); chamaMao(p.x, p.y, p.z, 0.7 * k, P, 0.6);
      }
      if (passou(0.4)) { criarEco(2, P, ox, CHAO, oz, 3, 0.45); tremer(0.35); }
      if (t > 0.4 && t < tf + 0.75) ch(2, P, ox, oz, 5.2, 0.2, rampa(t, 0.4, 1.4), 1 - rampa(t, tf + 0.2, tf + 0.75), 0.31);
      var kc = pulso(t, 0.8, 1.5, tf, tf + 0.3);
      if (kc > 0.02) for (i = 0; i < 9; i++) {
        var a = i * PI2 / 9 + 0.3, s = Math.sin(a), x = ox + Math.cos(a) * 1.6;
        lingua(P, x, CHAO, oz + s * 0.9, (x - ox) * 0.08, (0.6 + 0.7 * hash(i)) * kc * (s > 0.2 ? 0.45 : 1) * (0.88 + 0.12 * Math.sin(tempo * 11 + i * 2)), 0.5, 0.05 + (1 - kc) * 0.4, i * 0.17);
      }
      if (passou(1.35)) { explosao(ox, CHAO + 0.3, oz - 0.3, P, 1.8, true); tremer(0.6); }
      if (t > 1.35 && t < tf + 0.35) coluna(P, ox, oz, CHAO, CHAO + 6.5 * solta(rampa(t, 1.35, 1.75)) + 0.05, 1.7 + 0.5 * rampa(t, 1.75, tf), rampa(t, tf, tf + 0.35), false);
      if (t > 0.8 && t < tf) for (i = qtd(30); i > 0; i--) pt(1, P, ox + rnd(1.6), CHAO + 0.1, oz + rnd(0.6), 0, 2 + Math.random() * 2, 0, 0.5, 0.13, 0);
      fecho(id, tf, P, 3);
    };

    ACOES.soulRequiem = function (d, id) {
      var t = cur, tf = tempoFinal(id, d), m = ancora(d.anchor, AN2), i;
      var k0 = pulso(t, 0.1, 0.4, tf - 0.05, tf);
      if (k0 > 0.02) chamaMao(m.x, m.y, m.z, 0.55 * k0, P, 0.2);
      if (passou(0.35)) { faiscas(10, P, ox, oy + 1.2, oz, 2.6, -F); tremer(0.3); }
      if (t > 0.35 && t < tf) {
        var a = suave(rampa(t, 0.35, 1.1)), b = suave(rampa(t, 1.3, 2.15)), esm = rampa(t, tf - 0.16, tf);
        var x = mix(mix(ox, ox - F * 0.2, a), m.x, b), y = mix(mix(oy + 1.15, oy + 2.15, a), m.y + 0.25, b) + Math.sin(b * Math.PI) * 0.3;
        var z = mix(oz, m.z, b) + 0.18, tam = mix(1.15, 0.72, b) * (1 - 0.65 * esm) * IN;
        // fio de alma ainda preso ao corpo até ceder
        if (b < 0.9) sg(4, P, ox, oy + 1.15, oz + 0.1, x, y - tam * 0.3, z, 0.36 * (1 - b), 0.24, 0.1 + b * 0.8, 1, 0.8, 0.4);
        for (i = 0; i < 4; i++) lingua(P, x + (i - 1.5) * tam * 0.24, y - tam * 0.45, z - 0.1, (i - 1.5) * 0.08, tam * (0.95 + 0.25 * Math.sin(tempo * 10 + i * 2)), tam * 0.42, 0.08, i * 0.23);
        sp(2, P, x, y, z, tam * (1 + esm * 0.5), tam * 1.35, F * b * 0.3, (1 - rampa(t, 0.35, 0.6)) * 0.5, 1, 0.3);
        for (i = qtd(24); i > 0; i--) pt(1, P, x + rnd(0.3), y + rnd(0.3), z, rnd(0.4), 1.2, 0, 0.35, 0.11, 0);
      }
      if (passou(tf)) { explosao(m.x, m.y + 0.2, m.z, P, 1.8, false); for (i = 0; i < 3; i++) pt(2, P, m.x + rnd(0.2), m.y + 0.3, m.z, rnd(0.8), 1.3, 0, 0.6, 0.34, 0); }
      fecho(id, tf, P, 2.7);
    };

    var CLONE_Z = [-0.9, 0.55, -0.4, 0.8, -1.2];
    ACOES.invisibleArmy = function (d, id) {
      var t = cur, tf = tempoFinal(id, d), N = QL < 0.7 ? 4 : 5, i, n;
      var k0 = pulso(t, 0.05, 0.35, 0.9, 1.2);
      if (k0 > 0.02) { var p = ancora('handR'); chamaMao(p.x, p.y, p.z, 0.6 * k0, P, 0.2); p = ancora('handL'); chamaMao(p.x, p.y, p.z, 0.6 * k0, P, 0.6); }
      for (i = 0; i < N; i++) {
        var lado = i % 2 ? 1 : -1, nasce = 0.35 + i * 0.12, bate = 0.95 + i * 0.28;
        if (t < nasce || t > tf + 0.14) continue;
        var g = Math.max(pulso(t, bate - 0.16, bate, bate + 0.06, bate + 0.24), rampa(t, tf - 0.18, tf));
        var x = ox + lado * mix(2.1 + 0.25 * hash(i), 0.7, suave(g)), z = oz + CLONE_Z[i] * mix(1, 0.6, g);
        var vida = Math.max(1 - rampa(t, nasce, nasce + 0.25), rampa(t, tf, tf + 0.14));
        if (passou(nasce)) { criarEco(1, P, x, CHAO, z, 0.9, 0.34); faiscas(5, P, x, CHAO + 1, z, 1.8, 0); }
        lingua(P, x + lado * 0.2, CHAO, z - 0.06, lado * 0.25, 1.4 * (1 - vida), 0.6, 0.15 + vida * 0.6, i * 0.29);
        // CORRECAO (Pedro, 23/12/2026): o sprite 6 era o clone
        // bonequinho roxo de capsulas, nao parecia o Hades.
        // Desligado so ele: os clones reais (copia do modelo
        // de capacete em energia roxa, igual Sun/Reed) sao
        // desenhados pela integracao no index, nos mesmos
        // instantes de impacto. Arcos, chamas, faiscas e a
        // explosao final desta camada ficam intactos.
        // sp(6, P, x, CHAO + 1.0, z, -lado * 2.05, 2.05, 0, vida, 0.95, i * 0.19);
        var va = (t - bate + 0.04) / 0.26;
        if (va >= 0 && va <= 1) sp(3, P, x - lado * 0.45, CHAO + 1.15, z + 0.15, -lado * 1.6, i % 2 ? 1.6 : -1.6, lado * 0.3, va, 1, i * 0.31);
        if (passou(bate)) { pt(4, P, ox + rnd(0.15), oy + 0.9 + rnd(0.35), oz + 0.15, 0, 0, 0, 0.22, 0.8, 0); faiscas(6, P, ox, oy + 1, oz, 2.6, 0); tremer(0.25); }
      }
      if (t > 0.6 && t < tf) for (n = qtd(20); n > 0; n--) pt(1, P, ox + rnd(1.9), CHAO + 0.3 + Math.random() * 1.5, oz, 0, 0.9, 0, 0.35, 0.11, 0);
      fecho(id, tf, P, 2.9);
    };

    ACOES.gazeOfTruth = function (d, id) {
      var t = cur, tf = tempoFinal(id, d), c = ancora('head', AN2), k = pulso(t, 0.15, 0.5, tf, tf + 0.3), i;
      if (k > 0.02) {
        var br = k * (0.9 + 0.1 * Math.sin(tempo * 20));
        sp(1, OLHO, c.x + F * 0.03, c.y, c.z + 0.12, 0.34 * br, 0.09 * br, 0, 0, 1, 0);
        sp(1, OLHO, c.x + F * 0.11, c.y, c.z + 0.12, 0.34 * br, 0.09 * br, 0, 0, 1, 0);
      }
      if (t > 0.65 && t < tf) {
        var q = solta(rampa(t, 0.65, 0.85));
        sg(1, P, c.x + F * 0.14, c.y, c.z + 0.05, mix(c.x, ox, q), mix(c.y, oy + 1.2, q), mix(c.z, oz, q), 0.1, 0.34, rampa(t, tf - 0.15, tf), 1, 1.2, 0.3);
      }
      if (passou(0.85)) { explosao(ox, oy + 1.1, oz, P, 1.1, true); tremer(0.4); }
      if (t > 0.85 && t < tf + 0.35) {
        var some = rampa(t, tf, tf + 0.35);
        ch(3, P, ox, oz, 7, 0, 0.55 - 0.4 * rampa(t, 0.85, 1.5) + some, 1, 0.3);
        for (i = 0; i < 9; i++) {
          var dist = Math.abs(i - 4), kk = rampa(t, 0.9 + dist * 0.14, 1.3 + dist * 0.14);
          if (kk > 0.02) lingua(P, ox + (i - 4) * 1.05, CHAO, oz - 1.1, 0.2 * Math.sin(tempo * 4 + i), (0.9 + 0.9 * hash(i)) * kk * (0.86 + 0.14 * Math.sin(tempo * 10 + i * 2)) * IN, 0.85, 0.05 + some, i * 0.23);
        }
        for (i = 0; i < 3; i++) lingua(P, ox + (i - 1) * 0.24, oy + 0.15, oz + 0.12, (i - 1) * 0.1, 0.9 + 0.2 * Math.sin(tempo * 12 + i), 0.34, 0.25 + some, i * 0.4);
      }
      if (t > 1.15 && t < tf + 0.35) coluna(P, ox, oz, CHAO, CHAO + 6.5 * solta(rampa(t, 1.15, 1.6)) + 0.05, 1.9, rampa(t, tf, tf + 0.35), false);
      fecho(id, tf, P, 3);
    };

    ACOES.azureJudgment = function (d, id) {
      var t = cur, tf = tempoFinal(id, d), p = ancora(d.anchor), k = pulso(t, 0.1, 0.45, 1.1, 1.35), i;
      if (k > 0.02) {
        // o chamado sobe acima das pontas; a arma fica nas cores do modelo
        sg(0, P, p.x, p.y + 0.12, p.z - 0.08, p.x, p.y + 0.12 + 2.6 * k, p.z - 0.08, 0.55 * k, 0.4 * k, 0.05, 1, 1.2, 0.2);
        for (i = qtd(30); i > 0; i--) pt(1, P, p.x + rnd(0.25), p.y + 0.1, p.z, 0, 2.6, 0, 0.36, 0.12, 0);
      }
      if (t > 0.5 && t < 1.45) ch(0, P, ox, oz, mix(4.4, 2.2, rampa(t, 0.5, 1.45)), tempo, 0.55, rampa(t, 0.5, 0.8), 0.4);
      if (t > 1.1 && t < tf + 0.35) {
        var desce = rampa(t, 1.1, 1.45), base = CHAO + 9 * (1 - desce * desce);
        coluna(P, ox, oz, base, CHAO + 10, 2 + 0.4 * rampa(t, 1.45, tf), rampa(t, tf, tf + 0.35), true);
      }
      if (passou(1.45)) { explosao(ox, CHAO + 0.35, oz - 0.3, P, 2, true); criarEco(3, P, ox, CHAO, oz, 3.4, 1.2); criarEco(1, P, ox, CHAO, oz, 1.8, 0.5); tremer(0.7); }
      if (passou(1.8) || passou(2.1)) criarEco(2, P, ox, CHAO, oz, 4, 0.45);
      if (t > 1.45 && t < tf) for (i = qtd(30); i > 0; i--) pt(1, P, ox + rnd(0.9), CHAO + 0.15, oz + 0.1, rnd(2.4), 1.8 + Math.random() * 1.6, 0, 0.36, 0.13, 5);
      fecho(id, tf, P, 3);
    };

    ACOES.emperorShot = function (d, id) {
      var t = cur, tf = tempoFinal(id, d), ts = tf - 0.42, p = ancora(d.anchor), C = COSMICO, i, a;
      var k = pulso(t, 0.35, 1.2, ts, ts + 0.06), px = p.x + F * 0.3;
      if (k > 0.02) {
        carga(px, p.y, p.z, k, C, 0.95);
        for (i = 0; i < 3; i++) {
          a = tempo * 7 + i * PI2 / 3;
          sp(2, C, px + Math.cos(a) * 0.55 * k, p.y + Math.sin(a) * 0.42 * k, p.z + 0.14, 0.34 * k, 0.48 * k, a, 0.05, 1, i * 0.3);
        }
      }
      if (passou(ts)) { tiro.x = px; tiro.y = p.y; tiro.z = p.z; explosao(px, p.y, p.z, C, 1.5, false); tremer(0.5); }
      if (t >= ts && t < tf + 0.12) {
        var v = (t - ts) / (tf - ts), some = rampa(t, tf, tf + 0.12);
        var x = Q.proj ? num(Q.proj.x, ox) : mix(tiro.x, ox, v), y = Q.proj ? num(Q.proj.y, oy + 1.2) : mix(tiro.y, oy + 1.2, Math.min(1, v)), z = tiro.z;
        var cauda = Math.min(1.8, Math.abs(x - tiro.x) + 0.2);
        sg(0, C, x, y, z, x - F * cauda, y, z, 0.95 * IN, 0.95 * IN, 0.05 + some, 1, 1.2, 0.2);
        sp(4, C, x, y, z + 0.08, 1.05 * IN, 1.05 * IN, tempo * 5, 0.12 + some * 0.8, 1, 0.5);
        for (i = 0; i < 3; i++) {
          a = tempo * 16 + i * PI2 / 3;
          sp(2, C, x + F * 0.18, y + Math.sin(a) * 0.4, z + 0.16 + Math.cos(a) * 0.12, 0.36, 0.52, -F * 1.4, 0.05 + some, 1, i * 0.3);
        }
      }
      // desintegração curta em faíscas e almas
      if (t > tf && t < tf + 0.4) {
        for (i = qtd(80); i > 0; i--) pt(1, C, ox + rnd(0.3), oy + 0.2 + Math.random() * 1.5, oz + 0.1, F * (1 + Math.random() * 2), 0.8 + rnd(1), 0, 0.4, 0.13, 0);
        for (i = qtd(9); i > 0; i--) pt(2, C, ox + rnd(0.3), oy + 1, oz + 0.1, F * 0.6, 1.4, 0, 0.6, 0.32, 0);
      }
      fecho(id, tf, C, 3);
    };

    // ---------- agarrão, entrada e vitória ----------
    function agarrao() {
      var u = cur, us = num(V.tempos.agarraoSolta, 0.72), m = ancora('handR'), i;
      var k = pulso(u, 0.08, 0.2, us - 0.03, us);
      if (k > 0.02) chamaMao(m.x, m.y - 0.05, m.z - 0.08, 0.42 * k, P, 0.2); // atrás da mão: a pegada fica legível
      if (passou(0.16)) { faiscas(7, P, m.x, m.y, m.z, 2, 0); tremer(0.2); }
      if (u > 0.24 && u < us) {
        var a = suave(rampa(u, 0.24, us - 0.08)), y = mix(oy + 1.05, oy + 2.35, a), x = ox + Math.sin(tempo * 9) * 0.05 + F * 0.12 * a;
        sg(4, P, ox, oy + 1.0, oz + 0.02, x, y - 0.3, oz + 0.05, 0.4, 0.22, 0.12, 1, 0.8, 0.4);
        sp(2, P, x, y, oz + 0.1, 0.85 * IN, 1.15 * IN, 0, 0.35 * (1 - a), 1, 0.3);
        for (i = 0; i < 3; i++) lingua(P, ox + (i - 1) * 0.26, oy + 0.3, oz - 0.2, (i - 1) * 0.14, 1.1 + 0.2 * Math.sin(tempo * 11 + i * 2), 0.42, 0.12, i * 0.33);
        for (i = qtd(22); i > 0; i--) pt(1, P, ox + rnd(0.25), oy + 0.8 + Math.random(), oz + 0.1, 0, 1.6, 0, 0.35, 0.1, 0);
      }
      if (passou(us)) { explosao(ox, oy + 1.1, oz - 0.1, P, 1.9, true); tremer(0.6); }
      if (u > us && u < us + 0.14) sg(0, P, ox, oy + 0.9, oz - 0.08, ox - F * 1.1, oy + 0.9, oz - 0.08, 0.6, 0.6, (u - us) * 5, 1, 0.9, 0.5);
    }

    function entrada() {
      var t = cur, tg = HADES.entrada.guardaEm, sx = -bz, sz = bx, i;
      var k = rampa(t, 0, 0.45) * (1 - 0.7 * rampa(t, tg + 0.1, 3.9)) * (1 - rampa(t, 3.9, 4.15));
      var tx = hx + bx * 0.3, tz = hz + bz * 0.3; // atrás dele, visto da câmera
      if (k > 0.02) {
        for (i = 0; i < 10; i++) {
          var lado = i % 2 ? 1 : -1, n = i >> 1, ab = 0.1 + n * 0.12;
          var alt = (2.15 - n * 0.27) * (0.88 + 0.12 * Math.sin(tempo * 8 + i * 1.7)) * k * IN;
          var X = tx + sx * lado * ab, Z = tz + sz * lado * ab, ab2 = lado * (ab + 0.1 + n * 0.05);
          sg(0, 0, X, hy + 0.05, Z, tx + sx * ab2, hy + 0.05 + alt, tz + sz * ab2, 0.62, 0.62, 0.04 + (1 - k) * 0.35, 1, 0.9, i * 0.19);
        }
        ch(3, 0, hx, hz, 2.3, 0, 0.55 - 0.35 * k, 1, 0.3);
      }
      if (t < tg) for (i = qtd(20); i > 0; i--) pt(0, 0, tx + rnd(0.35), hy + 0.08, tz + rnd(0.2), rnd(0.3), 0.8, 0, 0.3, 0.3, 0);
      if (passou(tg)) {
        pt(4, 0, tx + bx * 0.2, hy + 0.55, tz + bz * 0.2, 0, 0, 0, 0.36, 2.3 * IN, 0);
        criarEco(1, 0, hx, hy, hz, 1.9 * IN, 0.6);
        criarEco(3, 0, hx, CHAO, hz, 2.6, 1.1);
        criarEco(2, 0, hx, CHAO, hz, 4.2, 0.55);
        criarEco(2, 0, hx, CHAO, hz, 2.6, 0.4);
        faiscas(16, 0, hx, hy + 0.3, hz, 3.2, 0);
        tremer(0.35);
      }
      if (t > tg && t < 3.9) for (i = qtd(20); i > 0; i--) {
        var l = rnd(1) < 0 ? -1 : 1, af = l * (0.45 + Math.random() * 0.5);
        pt(1, 0, hx + sx * af, hy + Math.random() * 1.3, hz + sz * af, 0, 1 + Math.random(), 0, 0.42, 0.1, 0);
      }
      if (t > 3.6) saida.respiro = Math.sin(relogio * 1.9) * 0.006 * rampa(t, 3.6, 4.2);
    }

    function vitoria() {
      saida.respiro = Math.sin(relogio * 1.6) * 0.006;
      for (var i = 0; i < 6; i++) {
        var a = i * PI2 / 6 + 0.4, s = Math.sin(a);
        lingua(P, hx + Math.cos(a) * 0.6, hy, hz + s * 0.35 - 0.15, Math.cos(a) * 0.1, (s > 0.2 ? 0.28 : 0.62) * (0.85 + 0.15 * Math.sin(tempo * 6 + i * 2)) * IN, 0.36, 0.12, i * 0.21);
      }
      ch(3, P, hx, hz, 2, 0, 0.35, 1, 0.2);
      for (i = qtd(7); i > 0; i--) pt(1, P, hx + rnd(0.7), hy + 0.2, hz - 0.1, 0, 0.9, 0, 0.6, 0.09, 0);
    }

    // chama tomando o corpo do oponente por dentro (Soul Burn / Soul Impale)
    function queimando() {
      if (queima.t <= 0) return;
      queima.t -= DT;
      var k = lim(queima.t / queima.dur, 0, 1), i;
      for (i = 0; i < 4; i++) lingua(queima.pal, ox + (i - 1.5) * 0.17, oy + 0.25 + 0.2 * (i % 2), oz + 0.1, (i - 1.5) * 0.08, (1.1 + 0.25 * Math.sin(tempo * 13 + i * 2)) * (0.5 + 0.5 * k), 0.36, 0.1 + (1 - k) * 0.7, i * 0.27);
      for (i = qtd(26); i > 0; i--) pt(1, queima.pal, ox + rnd(0.25), oy + 0.5 + Math.random(), oz + 0.12, 0, 2, 0, 0.35, 0.12, 0);
      for (i = qtd(6); i > 0; i--) pt(2, queima.pal, ox + rnd(0.2), oy + 1.3, oz + 0.12, 0, 1.3, 0, 0.5, 0.26, 0);
    }

    function passiva() {
      ch(0, P, hx, hz, 6.3, tempo * 0.15, 0.78, 1, 0.5); // raio visual de ~2,6 m
      for (var n = qtd(8); n > 0; n--) pt(2, P, ox + rnd(0.25), oy + 0.7 + Math.random() * 0.7, oz + 0.12, (hx - ox) * 1.3, 0.3, (hz - oz) * 1.3, 0.6, 0.18, 0);
    }

    // ---------- quadro ----------
    function desenhar(q) {
      Q = q;
      F = num(q.face, 1) < 0 ? -1 : 1;
      hx = num(q.x, 0); hy = num(q.y, CHAO); hz = num(q.z, 0);
      var op = q.op;
      ox = num(op && op.x, hx + F * 2.2); oy = num(op && op.y, CHAO); oz = num(op && op.z, hz);
      bx = 0; bz = -1;
      if (o.camera && o.camera.position) {
        var cx = hx - o.camera.position.x, cz = hz - o.camera.position.z, cl = Math.sqrt(cx * cx + cz * cz);
        if (cl > 0.01) { bx = cx / cl; bz = cz / cl; }
      }
      if (IDX.hasOwnProperty(q.modo)) modo = q.modo;
      P = IDX[modo];
      saida.opacidade = modo === 'helm' ? 0.65 : 1;

      var a = q.acao || 'idle', d = ESP[a] || ULT[a] || null, dur = 1;
      if (a === 'entrada') cur = num(q.t, num(q.u, 0) * HADES.entrada.dur);
      else if (ULT[a]) cur = num(q.t, num(q.u, 0) * ULT[a].cineDur);
      else {
        if (d) dur = d.dur;
        else if (BAS[a]) dur = BAS[a].dur;
        else if (a === 'dash') dur = HADES.dash.durBase / HADES.velocidade;
        else if (a === 'agarrao') dur = HADES.agarrao.dur;
        cur = num(q.u, num(q.t, 0) / dur);
      }
      if (a !== acaoAnt || cur < prev - 0.001) { prev = -1; acertou = false; rn = 0; passoOnda = -1; }
      if (modoAnt !== null && modoAnt !== modo && a !== 'entrada') trocarModo();
      modoAnt = modo;

      if (yAnt - CHAO > 0.25 && hy - CHAO <= 0.05 && a !== 'ko' && a !== 'entrada') {
        criarEco(2, P, hx, CHAO, hz, 1.6, 0.28); faiscas(5, P, hx, CHAO + 0.1, hz, 1.6, 0);
      }
      yAnt = hy;

      if (d) { P = IDX[d.modo]; ACOES[a](d, a); P = IDX[modo]; }
      else if (BAS[a]) basico(a, BAS[a]);
      else if (a === 'dash') dash();
      else if (a === 'agarrao') agarrao();
      else if (a === 'entrada') entrada();
      else if (a === 'vitoria') vitoria();
      else movimento(a);

      queimando();
      if (q.passiva) passiva();
      acaoAnt = a; prev = cur;
    }

    function passo(dt, q) {
      DT = lim(num(dt, 0), 0, 0.05);
      QL = lim(num(V.qualidade, 1), 0.4, 1);
      IN = lim(num(V.intensidade, 1), 0.5, 1.4);
      relogio += DT; tempo = (tempo + DT) % 40;
      U.uTime.value = tempo; U.uNuc.value = V.nucleo;
      SP.n = SG.n = CH.n = 0;
      saida.queda = false; saida.respiro = 0; saida.opacidade = 1;
      tremor = Math.max(0, tremor - DT * 3);
      if (q) desenhar(q);
      desenharEcos();
      particulas();
      enviar(CH); enviar(SG); enviar(SP);
      saida.tremor = tremor * num(V.tremor, 1);
    }

    function limpar() {
      var i;
      for (i = 0; i < PN; i++) pv[i * PC + 7] = 0;
      for (i = 0; i < ecosP.length; i++) ecosP[i].dur = 0;
      queima.t = 0; tremor = 0; rn = 0; relogio = 0; acertou = false;
      acaoAnt = null; modoAnt = null; prev = -1; yAnt = CHAO;
      SP.n = SG.n = CH.n = 0;
      enviar(CH); enviar(SG); enviar(SP);
      saida.opacidade = 1; saida.tremor = 0; saida.respiro = 0; saida.queda = false;
    }

    // Se algo quebrar, a camada se apaga sozinha e a luta continua.
    function falhar(e) {
      camada.ativa = false;
      grupo.visible = false;
      saida.opacidade = modo === 'helm' ? 0.65 : 1; saida.tremor = 0; saida.respiro = 0;
      if (global.console) console.error('[Hades] camada visual desligada', e);
      if (typeof o.aoFalhar === 'function') { try { o.aoFalhar(e); } catch (e2) {} }
    }

    var camada = {
      ativa: true,
      saida: saida,
      atualizar: function (dt, quadro) {
        if (camada.ativa) { try { passo(dt, quadro); } catch (e) { falhar(e); } }
        return saida;
      },
      // chamar quando o jogo confirmar o acerto
      impacto: function (id, ponto, bloqueado) {
        if (!camada.ativa) return;
        try {
          var d = BAS[id] || ESP[id] || ULT[id], pal = d && d.modo ? IDX[d.modo] : IDX[modo], f = num(d && d.power, 1);
          if (id === 'emperorShot') pal = COSMICO;
          var x = num(ponto && ponto.x, ox), y = num(ponto && ponto.y, oy + 1.15), z = num(ponto && ponto.z, oz) + 0.12;
          if (bloqueado) { pt(3, pal, x, y, z, -F * 0.01, 0, 0, 0.2, 0.95, 0); faiscas(4, pal, x, y, z, 1.8, -F); return; }
          acertou = true;
          if (BAS[id] || !d) {
            pt(4, pal, x, y, z, 0, 0, 0, 0.2, (0.35 + 0.65 * f) * IN, 0);
            criarEco(0, pal, x, y, z + 0.04, (0.45 + 0.75 * f) * IN, 0.2);
            faiscas(4 + 6 * f, pal, x, y, z, 1.8 + 1.6 * f, F);
            tremer(0.12 + 0.25 * f * f);
          } else if (ESP[id]) {
            explosao(x, y, z, pal, 1.8, true);
            faiscas(8, pal, x, y, z, 3.4, F);
            tremer(0.6);
            if (id === 'soulBurn' || id === 'soulImpale') { queima.dur = queima.t = 0.6; queima.pal = pal; }
          }
        } catch (e) { falhar(e); }
      },
      defesa: function (ponto, perfeito) {
        if (!camada.ativa) return;
        try {
          var pal = IDX[modo], x = num(ponto && ponto.x, hx + F * 0.6), y = num(ponto && ponto.y, hy + 1.25), z = num(ponto && ponto.z, hz) + 0.15;
          pt(3, pal, x - F * 0.35, y, z, F * 0.01, 0, 0, perfeito ? 0.3 : 0.2, perfeito ? 1.7 : 1.1, 0);
          faiscas(perfeito ? 10 : 4, pal, x, y, z, perfeito ? 3 : 1.8, F);
          if (perfeito) criarEco(2, pal, hx, CHAO, hz, 2, 0.3);
        } catch (e) { falhar(e); }
      },
      limpar: limpar,
      descartar: function () {
        limpar();
        camada.ativa = false;
        if (grupo.parent) grupo.parent.remove(grupo);
        [CH, SG, SP].forEach(function (L) { L.geo.dispose(); L.mat.dispose(); });
        ruido.dispose();
      }
    };

    cena.add(grupo);
    // compila os shaders no carregamento pra não engasgar no 1º golpe
    if (o.renderer && o.camera && o.renderer.compile) {
      try { o.renderer.compile(grupo, o.camera, cena); } catch (e) { /* compila no primeiro uso */ }
    }
    return camada;
  }

  // Devolve a camada ou null. Com null, manter o visual antigo.
  HADES.criarCamada = function (THREElib, cena, opcoes) {
    var T = THREElib || global.THREE;
    if (!T || !cena) return null;
    try { return montarCamada(T, cena, opcoes || {}); }
    catch (e) {
      if (global.console) console.error('[Hades] camada visual não montou; manter visual antigo', e);
      return null;
    }
  };

  global.HADES_ANIMACOES_EFEITOS = HADES;
  if (typeof module !== 'undefined' && module.exports) module.exports = HADES;
})(typeof window !== 'undefined' ? window : globalThis);
