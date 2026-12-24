// ============================================================
// TRICKTUR — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Tricktur, sem
//    substituir ATK.Tricktur / SPC.Tricktur / ULT.Tricktur /
//    ZHALDURIN_EARTHQUAKE_DEF do index.
// 2) A camada só DESENHA (portal cósmico verde mato da entrada,
//    faíscas e arcos do machado, disco de giro, crateras e
//    rachaduras verde mato, onda pelo chão, machado voador
//    girando, dash com faísca arrastando no chão, passiva e
//    efeitos da ENTRADA). Quem decide dano, alcance, tempo,
//    cooldown, acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Tricktur no index SOMENTE
//    com esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com
//    o oponente caindo em animação de nocaute, sem exceção,
//    em Worse Monsters e Zhaldurin Earthquake. Se a camada só
//    desenhar a explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Tricktur ("Entrada e tudo", Pedro).
//    Ele desce de um portal cósmico verde mato, cai de pé com
//    o machado no ombro e aponta pro oponente chamando pra luta.
// 7) MACHADO sempre na mão direita, sem sumir nem inverter,
//    parado/andar/dash/entrada/defesa/ataques/vitória. Única
//    exceção: no Axe Throw ele arremessa o machado girando
//    (holder escondido enquanto voa) e ele volta pra mão no
//    fim, nunca travado no ar. Carregamento do machado (e da
//    instância voadora) com prioridade 1 e retry, nunca em
//    fundo atrás de outros carregamentos.
// 8) Só verde mato de verdade (ficha): verde mato vivo com
//    núcleo claro da mesma família, distinto do verde veneno
//    do Loki e do verde esmeralda da Hella, nunca outra cor.
// 9) Pedro disse "Perfeito" sobre ele em 22/12/2026: não mexer
//    em nada aprovado fora do visual dos efeitos — pose, guarda,
//    tempos, voz, artes e funcionamento ficam como estão.
// 10) Rastros curtos que somem rápido, sem poluir a luta.
//     Projéteis nunca travados no ar. Sem pixel art. Sem mudar
//     gameplay, dano, alcance, tempo ou ordem dos golpes.
//     Danos de especiais/ultimates/agarrão seguem provisórios
//     nos valores reais atuais do código.
//
// Identidade: Tricktur, 26º lutador, navegador cósmico da
// Calypsus e guarda da Eve, 1,30 m, 850 HP (o mais frágil do
// jogo), velocidade 1,0x, verde mato, machado de 1,02 m.
// Título da galeria: "Tricktur, o navegador cósmico". Lore:
// "Pequeno no tamanho, gigante na lealdade. Quem ele jurou
// proteger, ninguém toca." Modelo atual:
// assets/tricktur.glb?v=tricktur1 (rig próprio afk). Machado
// separado: assets/tricktur-machado.glb.
//
// ------------------------------------------------------------
// CAMADA VISUAL — CHAMADAS (Three.js r125 ou mais novo)
// ------------------------------------------------------------
// A) MACHADO PRIMEIRO. EXIGÊNCIA TRAVADA: prioridade 1, com
//    retry, ANTES de qualquer outro carregamento do Tricktur.
//    Tenta de novo sozinho até conseguir. Nunca em fundo.
//
//      var cargaMachado = TRICKTUR_CAMADA_FX.carregarMachado({
//        loader: gltfLoader,
//        aoCarregar: function (obj) { holder.add(obj); },
//        aoTentar: function (n, erro) { console.warn(n, erro); }
//      });
//      // ao sair da tela: cargaMachado.cancelar();
//
//    O machado voador é um clone do que já está na mão, então
//    não existe segundo download que possa falhar.
//
// B) CRIAR (uma vez, ao montar a luta):
//
//      var fx = TRICKTUR_CAMADA_FX.criar({
//        THREE: THREE, scene: scene, camera: camera,
//        renderer: renderer,
//        qualidade: 'alta',        // 'alta' | 'media' | 'baixa'
//        chao: 0,                  // altura do chão da arena
//        pontaLocal: [0, 0.64, 0], // ponta no espaço do holder
//        linear: false,            // true se usar EffectComposer
//        aoFalhar: function (e) { ligarVisualAntigo(); },
//        aoFimUltimate: function (nome) { garantirNocaute(); }
//      });
//      if (fx.ativa) desligarVisualAntigo();
//
// C) ATUALIZAR (todo quadro, DEPOIS do mixer e das posições):
//
//      fx.atualizar(dt, {
//        x: f.x, y: f.y, z: f.z,   // pés do Tricktur
//        facing: f.facing,         // 1 ou -1
//        holder: holder,           // Object3D do machado na mão
//        ponta: null,              // Vector3 da lâmina, se tiver
//        peD: null,                // Vector3 do pé direito
//        dashDir: f.dashDir,       // 1 ou -1
//        oponente: { x: o.x, y: o.y, z: o.z },
//        passiva: passivaCarregada,// true/false decidido no jogo
//        machadoVoo: null,         // ver item F
//        tGolpe: undefined         // opcional: segundos do golpe
//      });
//
// D) TOCAR CADA GOLPE (no instante em que o jogo o inicia):
//
//      fx.golpe('leve');  // medio pesado baixo aereo chute
//      fx.golpe('axeThrow');  // navigatorsSpin zhaldurinLeap
//      fx.golpe('worseMonsters');  // zhaldurinEarthquake
//      fx.golpe('dash');  // agarrao entrada vitoria
//      fx.interromper();  // apanhou no meio / pulou a entrada
//
// E) CONTATO (só quando o JOGO confirmar o acerto):
//
//      var r = fx.contato('leve', pontoVector3OuNada);
//      if (r.exigeNocaute) marcarNocauteObrigatorio();
//      fx.contato('defesa', ponto);  // também: parry, apanhar
//
//    Nos ultimates, contato() inicia a cena. r.exigeNocaute vem
//    true em TODO ultimate acertado, mesmo com a camada caída.
//    aoFimUltimate é só um lembrete no fim da cena: a queda é
//    do jogo e não pode depender apenas desse aviso.
//    Para casar com o clipe, o jogo pode adiantar uma marca:
//      fx.marcar('impacto' | 'pouso' | 'final' | 'cravar' |
//                'explosao' | 'cabo' | 'arremesso');
//
// F) AXE THROW: se o jogo já move o próprio machado voador,
//    passe a posição dele em machadoVoo durante o voo; a camada
//    desenha só o rastro e não toca no holder. Se não passar, a
//    camada voa um clone, esconde o holder e o devolve no fim,
//    na interrupção, na limpeza ou em qualquer erro.
//
// G) LIMPAR entre rounds/lutas: fx.limpar();
//    DESCARTAR ao sair da luta: fx.descartar();
//
// H) SOM, VOZ, TREMOR DE CÂMERA E POSE continuam no jogo.
//    A camada nunca mexe em posição, rotação, escala ou
//    parentesco do machado da mão, então não tem como inverter.
// ============================================================
(function (global) {
  'use strict';

  var TRICKTUR = {
    id: 'Tricktur',
    nome: 'Tricktur, o navegador cósmico',
    tituloGaleria: 'Tricktur, o navegador cósmico',
    lore: 'Pequeno no tamanho, gigante na lealdade. Quem ele jurou proteger, ninguém toca.',
    altura: 1.30,
    hp: 850,
    velocidade: 1.0,
    modelo: 'assets/tricktur.glb?v=tricktur1',
    machado: {
      modelo: 'assets/tricktur-machado.glb',
      comprimento: 1.02, // machado quase do tamanho dele (1,30 m)
      mao: 'direita, fechada no cabo a 0,38 m da base, lâmina à frente; ponta a 0,64 m no espaço do holder',
      regra: 'sempre na mão direita sem sumir nem inverter em nenhum estado; só sai da mão voando no Axe Throw e volta pra mão no fim; carregamento prioridade 1 com retry, nunca em fundo'
    },
    cores: {
      fx: 0x5c8a3a,          // verde mato principal (TRICKTUR_C / card --dc)
      claro: 0xcfe8b0,       // núcleo claro (TRICKTUR_LIGHT / card --dl)
      medio: 0x7cb342,       // verde mato vivo do dash/onda (dashColor)
      escuro: 0x14260a,      // verde mato escuro (TRICKTUR_DARK)
      portalFundo: 0x2e4a1a, // disco do portal cósmico (card --da)
      cardPrincipal: '#5c8a3a',
      cardClaro: '#cfe8b0',
      cardFundo: '#0a1806',
      cardBrilho: 'rgba(92,138,58,.72)',
      cardEscuro: 'rgba(10,24,6,.96)',
      hud: '#7cb342'
    },
    dashPaleta: {
      core: 0x5c8a3a,
      stops: [
        { cores: [0x1d3310, 0x2e4a1a, 0x0a1806], fator: 0.95 },
        { cores: [0x5c8a3a, 0x44682a, 0x1d3310], fator: 1.0 },
        { cores: [0xcfe8b0, 0x7cb342, 0x5c8a3a], fator: 1.05 }
      ],
      shades: [[0.18, 0.29, 0.10], [0.36, 0.54, 0.23], [0.81, 0.91, 0.69]]
    },
    artes: {
      miniaturaHud: 'assets/miniatura-tricktur.png?v=ombro1',
      nome: 'assets/name-tricktur.png',
      portrait: 'assets/portrait-tricktur.png',
      corpoTodoSelecao: 'assets/tricktur-corpo-todo-bleach.webp',
      galeria: 'assets/galeria-tricktur.jpg', // bebendo numa taverna, machado encostado ao lado
      vitoria: 'assets/victory-tricktur.png',
      iconesProvisorios: {
        axeThrow: 'assets/ico-axe-throw.png',
        navigatorsSpin: 'assets/ico-navigators-spin.png',
        zhaldurinLeap: 'assets/ico-zhaldurin-leap.png'
      },
      nomesEstilizados: {
        worseMonsters: 'assets/nome-worse-monsters.webp',
        zhaldurinEarthquake: 'assets/nome-zhaldurin-earthquake.webp'
      },
      nota: 'artes/logos exatos de Pedro; não trocar, não recortar, sem fundo branco e sem borda branca'
    },
    voz: {
      id: 'avocado_v2:vd3_pirate-7', // opção 2 oficial: anão escocês grave pirata; vel. 90 falas / 100 gritos e dor, sem mexer no tom
      selecao: "Name's Tricktur, Calypsus' cosmic navigator. Small, aye. But I've faced worse monsters than you!",
      selecaoAudio: 'assets/tricktur-selecao.mp3 (7,03 s)',
      entrada: "Nobody touches who I protect! Come on then, show me what you've got!",
      entradaAudio: 'assets/tricktur-entrada.mp3 (5,17 s, toca no pouso da entrada)',
      vitoria: "Heh... told you. I've faced worse monsters than you, and you weren't even the worst.",
      vitoriaAudio: 'assets/tricktur-vitoria.mp3 (limite de reprodução 6,85 s)',
      gritos: {
        axeThrow: 'assets/tricktur-voz-axe-throw.mp3',
        navigatorsSpin: 'assets/tricktur-voz-navigators-spin.mp3',
        zhaldurinLeap: 'assets/tricktur-voz-zhaldurin-leap.mp3',
        worseMonsters: 'assets/tricktur-voz-worse-monsters.mp3',
        zhaldurinEarthquake: 'assets/tricktur-voz-zhaldurin-earthquake.mp3'
      },
      dor: ['assets/tricktur-dor-1.mp3', 'assets/tricktur-dor-2.mp3', 'assets/tricktur-dor-3.mp3'],
      efeitos: {
        axeThrow: 'assets/tricktur-sfx-axe-throw.wav',
        navigatorsSpin: 'assets/tricktur-sfx-navigators-spin.wav',
        zhaldurinLeap: 'assets/tricktur-sfx-zhaldurin-leap.wav',
        worseMonsters: 'assets/tricktur-sfx-worse-monsters.wav',
        zhaldurinEarthquake: 'assets/tricktur-sfx-zhaldurin-earthquake.wav',
        nota: 'efeitos aprovados sem assobio, graves de machado/madeira/terra/onda verde; reutilizados curtos em básicos, entrada, pouso e agarrão'
      }
    },
    nomesEstilizados: ['Worse Monsters', 'Zhaldurin Earthquake'], // escolhidos por Pedro, manter exatos

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 5.6,
      limpezaEm: 5.3, // divergência interna atual: dur 5,6, limpeza aos 5,3; não mudar sem Pedro mandar
      descricao: 'Frontal: desce de um portal cósmico verde mato, cai de pé com o machado no ombro e aponta pro oponente chamando pra luta, falando na voz oficial aprovada.',
      inicio: 'portal verde mato abre a 2,55 m de altura atrás dele, faíscas verde mato e efeito grave de portal; ele surge a 2,35 m com o machado no ombro e o braço esquerdo aberto descendo',
      quedaAte: 0.95,
      queda: 'f.y = 2,35 * (1 - fk * fk); portal encolhe e sobe junto, faíscas verde mato ao redor dele descendo',
      pouso: 'cai de pé com cratera verde mato no chão, clarão e faíscas, tremor de câmera 0,09, efeito de pouso e a frase de entrada uma única vez; assume a pose apontando pro oponente com o machado no ombro',
      faiscasAte: 4.6,
      faiscasIntervalo: 0.16,
      pulavel: true,
      efeitos: ['portal cósmico verde mato legível atrás dele, sem cobrir o corpo',
        'descida frontal com o machado no ombro o tempo todo, sem sumir nem inverter',
        'pouso de pé com cratera/faíscas verde mato e pose apontando pro oponente',
        'faíscas discretas ao redor dele parado apontando, sem cobrir o rosto',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Rig próprio afk. Clipes herdados no mixamo-clips.json:
    // leve/baixo/chute/andada/corrida/defesa/pulo do Great Sword
    // do Reed, médio em arco e pesado esmagando do Thanatos,
    // aéreo e Navigator's Spin girando (Soul Reap), Axe Throw
    // lançando (Antares), Zhaldurin Leap descendo (pesado do
    // Thanatos), Worse Monsters na sequência do Requiem,
    // Zhaldurin Earthquake erguendo e cravando (Flames). Do Zeus
    // ficam só reação/K.O./idle genéricos. Guarda, entrada e
    // vitória são poses procedurais aprovadas. Não deformar a
    // pose dele nem tirar o machado da mão.
    // Durações individuais dos clipes de movimento NÃO estão
    // escritas no index — não inventar; quem manda no tempo é
    // o jogo/clipe atual.
    movimento: {
      idle: { clip: 'idle procedural aprovado (baixinho brigão, base larga, machado pronto no ombro, punho esquerdo fechado, tronco levemente inclinado sem curvar)' },
      andar: { clip: 'walk (Great Sword do Reed)' },
      andarTras: { clip: 'walkback', loop: 2.6 },
      correr: { clip: 'run (Great Sword do Reed)' },
      pular: { clip: 'jump (Great Sword do Reed)' },
      defender: { clip: 'block (Great Sword do Reed), machado na mão', parry: 'clarão na cor de quem defendeu; atacante aberto; ultimate e agarrão não entram no parry' },
      apanhar: { clip: 'hit (genérico do Zeus)' },
      apanharForte: { clip: 'hitLarge (genérico do Zeus)' },
      ko: { clip: 'ko (genérico do Zeus)', comportamento: 'cai nocauteado e ponto, sem replay' },
      olhar: { clip: 'looking (genérico do Zeus)' },
      arremessado: { clip: 'grabThrown (genérico)' },
      guarda: 'GUARD_TRICKTUR (pose exata do código; base larga, machado no ombro na mão direita, punho esquerdo fechado, queixo firme)',
      paradoVivo: 'respiro leve na guarda de baixinho brigão, machado firme no ombro, sem mudar a pose aprovada'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1,0x)
      recarga: 0.5,
      efeito: 'corrida curta com rastro verde mato e imagens residuais, machado arrastando faísca verde mato no chão atrás dele (direção do dash, não do facing); rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Tricktur reais; dano na tabela genérica) ----------
    // Machado de 1,02 m num corpo de 1,30 m: alcance curto e
    // honesto (1,42–1,55 no machado, 1,05 no chute), nada acerta
    // de onde o machado não chega.
    basicos: {
      leve:  { label: 'machadada rápida horizontal', dmg: 30, dur: 0.32, a0: 0.36, a1: 0.62, reach: 1.42, push: 2.2, react: 0.20, lunge: 0.55, power: 0.60, h: 'mid', anchor: 'blade', trailW: 0.13, clip: 'atkLight (Great Sword do Reed)',
               efeito: 'machadada horizontal rápida com arco verde mato curto na lâmina' },
      medio: { label: 'machadada em arco de baixo pra cima', dmg: 55, dur: 0.46, a0: 0.44, a1: 0.70, reach: 1.48, push: 3.2, react: 0.30, lunge: 0.65, power: 0.88, h: 'mid', anchor: 'blade', trailW: 0.15, launchVy: 2.1, clip: 'atkMed (arco do Thanatos)',
               efeito: 'arco verde mato de baixo pra cima levantando o oponente um pouco' },
      pesado:{ label: 'pula e desce com o machado nas duas mãos rachando o chão', dmg: 90, dur: 0.60, a0: 0.48, a1: 0.76, reach: 1.55, push: 5.6, react: 0.42, lunge: 0.45, power: 1.0, h: 'mid', anchor: 'blade', trailW: 0.17, clip: 'atkHeavy (esmagando do Thanatos)',
               efeito: 'descida com as duas mãos, cratera verde mato e faíscas no chão rachado' },
      baixo: { label: 'rasteira girando o machado rente ao chão', dmg: 45, dur: 0.44, a0: 0.42, a1: 0.68, reach: 1.45, push: 2.8, react: 0.28, lunge: 0.40, power: 0.72, h: 'low', anchor: 'blade', trailW: 0.13, clip: 'atkLow (Great Sword do Reed)',
               efeito: 'rasteira com o machado girando rente ao chão, faíscas verde mato no solo' },
      aereo: { label: 'mergulho descendo com o machado na frente', dmg: 65, dur: 0.42, a0: 0.34, a1: 0.74, reach: 1.45, push: 3.6, react: 0.32, lunge: 0, power: 0.92, h: 'air', anchor: 'blade', trailW: 0.14, clip: 'atkAir (Soul Reap do Thanatos)',
               efeito: 'mergulho aéreo girando o machado na frente, arco verde mato legível' },
      chute: { label: 'chute baixo rápido na canela', dmg: 50, dur: 0.40, a0: 0.42, a1: 0.68, reach: 1.05, push: 3.4, react: 0.28, lunge: 0.55, power: 0.80, h: 'low', anchor: 'footR', trailW: 0.12, clip: 'kick (Great Sword do Reed)',
               efeito: 'chute baixo na canela estilo baixinho brigão, faísca verde mato no impacto, machado firme na mão' }
    },

    // ---------- ESPECIAIS (SPC.Tricktur reais) ----------
    // Danos marcados provisórios no código atual — manter os
    // valores do código.
    especiais: {
      axeThrow: {
        label: 'Axe Throw', dmg: 135, dur: 1.30, a0: 0.34, a1: 0.80,
        spawnU: 0.30, cd: 1.1, push: 5.2, react: 0.42, power: 1.0, reach: 4.8,
        anchor: 'blade', trailW: 0.14, clip: 'axeThrowClip (Antares do Reed, lançamento)',
        comportamento: 'arremessa o machado real girando: sai da mão (holder escondido), voa em arco baixo até 4,8 m em 0,88 s de ida e volta, acerta no caminho de ida a até 0,42 m do oponente abaixo de 1,55 m de altura e volta pra mão dele; errando, completa o voo e volta, nunca travado no ar'
      },
      navigatorsSpin: {
        label: "Navigator's Spin", dmg: 130, dur: 1.00, a0: 0.36, a1: 0.82,
        spawnU: 0.32, cd: 1.1, push: 5.6, react: 0.44, power: 1.0, reach: 1.15,
        anchor: 'blade', trailW: 0.15, clip: 'navigatorsSpinClip (Soul Reap do Thanatos, girando)',
        comportamento: 'gira igual pião com o machado avançando a 5,0 m/s com disco verde mato ao redor, igual ao massacre de ghoul; confirma só no alcance do machado, a até 1,05 m à frente e abaixo de 1,55 m, dano total único no contato'
      },
      zhaldurinLeap: {
        label: 'Zhaldurin Leap', dmg: 135, dur: 1.25, a0: 0.52, a1: 0.84,
        spawnU: 0.30, cd: 1.2, push: 6.2, react: 0.46, power: 1.0, reach: 1.35,
        anchor: 'blade', trailW: 0.16, clip: 'zhaldurinLeapClip (pesado do Thanatos, descendo)',
        comportamento: 'pula alto em arco de 1,55 m na direção do oponente e cai com o machado: cratera e onda verde mato no pouso, acerta só quem estiver a até 1,20 m do impacto e abaixo de 1,15 m — errou, fica aberto na recuperação'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      worseMonsters: {
        label: 'Worse Monsters', nomeEstilizado: 'Worse Monsters', dmg: 260, barras: 2,
        dashDur: 0.42, cineDur: 2.6, recoverDur: 0.9, cd: 6, dashSpeed: 5.4,
        reach: 1.55, power: 1.0, anchor: 'blade', trailW: 0.16, clip: 'worseMonsters (sequência do Requiem do Reed)',
        comportamento: 'avança corpo a corpo; se conectar, sequência de cortes girando o machado sem parar presa no oponente com disco de giro verde mato ao redor dele e faíscas, termina com machadada no chão jogando o oponente longe; errou o avanço, fica aberto na recuperação; machado na mão o tempo todo',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      zhaldurinEarthquake: {
        label: 'Zhaldurin Earthquake', nomeEstilizado: 'Zhaldurin Earthquake', dmg: 299, barras: 3,
        dashDur: 0.01, cineDur: 3.0, recoverDur: 0.9, cd: 8, dashSpeed: 0,
        reach: 5.2, power: 1.0, anchor: 'blade', trailW: 0.17, clip: 'zhaldurinEarthquake (Flames do Reed, erguendo e cravando)',
        comportamento: 'confirma dentro do alcance justo de 5,2 m (fora dele não prende ninguém e fica aberto); ergue o machado juntando energia verde mato, crava no chão aos 1,05 s com cratera, onda verde mato devastando o chão até o oponente preso, explosão no oponente aos 1,85 s aplicando o dano e cratera sob ele',
        fim: 'acertado = oponente cai em animação de nocaute no fim da cena (fujinKoFall 1,5); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'TRICKTUR_GRAB_KEYS (chaves exatas do código, procedural)',
      dur: 1.9,
      comportamento: 'pula no pescoço do oponente (sobe 0,42 m), agarra pelo pescoço com a mão esquerda suspendendo ele a 0,38 m, bate com o cabo do machado aos 1,05 s com faíscas verde mato e joga no chão aos 1,50 s com cratera verde mato, 75 de dano provisório (70% de perto); machado na mão direita o tempo todo, sem sumir nem inverter'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'Cosmic Navigator',
      comportamento: 'lê a mana do oponente: o primeiro especial que acertar nele em cada round causa metade do dano (defendido também conta como acertar; ultimate e agarrão não contam), com faíscas verde mato e aviso discreto, volta a valer a cada round. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'pose procedural aprovada (sentado no machado cravado, bocejando)',
      comportamento: 'senta no machado cravado e boceja: pernas dobradas com os pés no chão, tronco levemente reclinado, mão direita apoiada no cabo e a esquerda cobrindo a boca no bocejo, cabeça inclinando pra trás; sem braços cruzados e sem desprezo, falando a frase de vitória aprovada'
    }
  };

  global.TRICKTUR_ANIMACOES_EFEITOS = TRICKTUR;
  if (typeof module !== 'undefined' && module.exports) module.exports = TRICKTUR;
})(typeof window !== 'undefined' ? window : globalThis);

// ============================================================
// CAMADA VISUAL (só desenha; lê os dados acima, nunca escreve)
// ============================================================
(function (global) {
  'use strict';

  var D = global.TRICKTUR_ANIMACOES_EFEITOS;
  if (!D) return;

  // Tempos que os dados acima descrevem em texto
  var VOO_DUR = 0.88;       // Axe Throw: ida e volta
  var QUAKE_CRAVA = 1.05;   // Zhaldurin Earthquake: crava
  var QUAKE_EXPLODE = 1.85; // Zhaldurin Earthquake: explosão
  var GRAB_CABO = 1.05;     // agarrão: batida com o cabo
  var GRAB_CHAO = 1.50;     // agarrão: joga no chão
  var PORTAL_Y = 2.55;      // entrada: altura do portal
  var LEAP_RAIO = 1.20;     // Zhaldurin Leap: área real do impacto

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function lim(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function num(v, p) { return (typeof v === 'number' && isFinite(v)) ? v : p; }
  function suave(k) { k = lim(k, 0, 1); return k * k * (3 - 2 * k); }

  function temMalha(obj) {
    var tem = false;
    if (obj && obj.traverse) obj.traverse(function (o) { if (o.isMesh) tem = true; });
    return tem;
  }

  // ----------------------------------------------------------
  // SHADERS
  // Mistura pré-multiplicada: o efeito brilha E cobre um pouco
  // o fundo. Assim o verde mato continua escuro e fechado em
  // arena clara, sem estourar pro verde veneno.
  // ----------------------------------------------------------
  var RUIDO = [
    'float tkHash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float tkRuido(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.0-2.0*f);',
    ' return mix(mix(tkHash(i),tkHash(i+vec2(1.0,0.0)),f.x),',
    '  mix(tkHash(i+vec2(0.0,1.0)),tkHash(i+vec2(1.0,1.0)),f.x),f.y);}',
    'float tkFbm(vec2 p){return tkRuido(p)*0.55+tkRuido(p*2.1+7.3)*0.30+tkRuido(p*4.3+3.1)*0.15;}'
  ].join('\n');

  var VERT_PLACA = [
    'varying vec2 vUv;',
    'void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}'
  ].join('\n');

  function fragPlaca(corpo) {
    return [
      'uniform vec3 uC;uniform vec3 uF;uniform vec3 uM;uniform vec3 uE;',
      'uniform float uT;uniform float uV;uniform float uA;uniform float uS;uniform vec2 uP;',
      'varying vec2 vUv;',
      RUIDO,
      'void main(){',
      ' vec2 p=vUv*2.0-1.0;float r=length(p);float ang=atan(p.y,p.x+0.00001);',
      ' vec3 c=uF;float a=0.0;float o=0.5;',
      corpo,
      ' a=clamp(a,0.0,1.0)*uA;',
      ' if(a<0.004) discard;',
      ' gl_FragColor=vec4(c*a,a*o);',
      '}'
    ].join('\n');
  }

  var FRAG = {
    // rachaduras irregulares que esfriam do claro pro escuro
    cratera: fragPlaca([
      ' if(r>1.0) discard;',
      ' float n=tkFbm(p*3.5+uS);',
      ' float N=11.0;',
      ' float k=ang/6.28318*N+(n-0.5)*2.2*r;',
      ' float ki=floor(k+0.5);',
      ' float id=mod(ki,N);',
      ' float d=abs(k-ki)*r*6.28318/N;',
      ' float alc=(0.45+0.55*tkHash(vec2(id+1.7,uS)))*smoothstep(0.0,0.10,uV);',
      ' float larg=max(0.040*(1.0-r/max(alc,0.01)),0.0015);',
      ' float den=step(r,alc);',
      ' float traco=(1.0-smoothstep(larg*0.3,larg,d))*den;',
      ' float calor=1.0-smoothstep(0.12,0.80,uV);',
      ' float halo=exp(-d*24.0)*den*calor;',
      ' float miolo=1.0-smoothstep(0.10,0.40,r+(n-0.5)*0.28);',
      ' vec3 quente=mix(uF,uC,calor*(1.0-r));',
      ' c=mix(uE,quente,clamp(traco*(0.25+0.75*calor)+halo*0.8,0.0,1.0));',
      ' a=max(max(traco,miolo*0.72),halo*0.42)*(1.0-smoothstep(0.62,1.0,uV));',
      ' o=0.92;'
    ].join('\n')),

    // onda de choque rente ao chão
    anel: fragPlaca([
      ' if(r>1.0) discard;',
      ' float R=0.92*(1.0-pow(1.0-uV,2.5));',
      ' float n=tkFbm(p*4.0+uS);',
      ' float d=abs(r-R+(n-0.5)*0.11);',
      ' float fio=1.0-smoothstep(0.0,0.09*(1.0-uV)+0.02,d);',
      ' float dentro=smoothstep(R-0.5,R,r)*step(r,R)*0.28*n;',
      ' a=(fio+dentro)*(1.0-uV);',
      ' c=mix(uF,uC,fio*0.65*(1.0-uV));',
      ' o=0.5;'
    ].join('\n')),

    // estrela de impacto
    clarao: fragPlaca([
      ' float raio=pow(0.5+0.5*cos(ang*uP.x+uS*6.28318),10.0);',
      ' float corpo=exp(-r*r*(9.0+22.0*uV));',
      ' float ra=raio*(1.0-smoothstep(0.0,0.30+0.70*smoothstep(0.0,0.25,uV),r));',
      ' a=(corpo+ra*0.75)*(1.0-uV)*(1.0-uV)*(1.0-smoothstep(0.80,1.0,r));',
      ' c=mix(uF,uC,clamp(corpo*1.3+ra*0.45,0.0,1.0));',
      ' o=0.42;'
    ].join('\n')),

    // vulto do dash e coluna da explosão (uP.x = quanto clareia)
    vulto: fragPlaca([
      ' float n=tkFbm(vec2(p.x*3.0+uS,p.y*2.2-uT*3.0));',
      ' float corpo=1.0-smoothstep(0.15,1.0,r+(n-0.5)*0.35);',
      ' a=corpo*(0.45+0.55*n)*(1.0-uV)*(1.0-uV);',
      ' c=mix(uE,uF,0.35+0.65*n);',
      ' c=mix(c,uC,uP.x*exp(-p.x*p.x*9.0)*(1.0-uV));',
      ' o=0.68;'
    ].join('\n')),

    // paredão de energia correndo pelo chão (uP.x = frente)
    onda: fragPlaca([
      ' float x=vUv.x;float y=vUv.y;',
      ' float atras=uP.x-x;',
      ' float vivo=smoothstep(0.0,0.03,atras)*exp(-max(atras,0.0)*3.4);',
      ' float h=max(vivo*(0.30+0.70*tkFbm(vec2(x*16.0+uS,uT*3.0-y*2.0))),0.002);',
      ' float corpo=1.0-smoothstep(h*0.55,h,y);',
      ' c=mix(uC,uF,smoothstep(0.0,h*0.70,y));',
      ' c=mix(c,uE,smoothstep(h*0.60,h,y)*0.6);',
      ' a=corpo*smoothstep(0.02,0.22,vivo)*(1.0-smoothstep(0.80,1.0,uV));',
      ' o=0.62;'
    ].join('\n')),

    // disco do giro: duas lâminas com cauda
    disco: fragPlaca([
      ' float g=fract(ang/6.28318*2.0+r*0.6-uT*3.2);',
      ' float cauda=pow(g,2.5);',
      ' float faixa=smoothstep(0.30,0.72,r)*(1.0-smoothstep(0.93,1.0,r));',
      ' float fio=exp(-abs(r-0.90)*26.0)*(1.0-smoothstep(0.96,1.0,r));',
      ' float risco=0.55+0.45*tkRuido(vec2(r*26.0,g*3.0+uS));',
      ' a=faixa*cauda*risco*0.72+fio*cauda;',
      ' c=mix(mix(uE,uF,0.35+0.65*cauda),uM,cauda*0.45);',
      ' c=mix(c,uC,clamp(fio*cauda*cauda,0.0,1.0));',
      ' o=0.55;'
    ].join('\n')),

    // portal cósmico: nebulosa em espiral, estrelas e aro vivo
    portal: fragPlaca([
      ' float borda=0.80+0.04*sin(ang*6.0+uT*3.0)+0.09*(tkFbm(p*3.0+uT*0.6)-0.5);',
      ' float dentro=1.0-smoothstep(borda-0.05,borda,r);',
      ' float g=ang+5.0*(1.0-r)+uT*1.6;',
      ' vec2 q=vec2(cos(g),sin(g))*r;',
      ' float neb=tkFbm(q*3.2+uS);',
      ' float braco=pow(0.5+0.5*sin(ang*3.0+r*9.0-uT*4.0),3.0);',
      ' c=mix(uE,uF,neb*0.85);',
      ' c=mix(c,uM,braco*0.42*r);',
      ' vec2 s=q*14.0;float hs=tkHash(floor(s));',
      ' float est=step(0.955,hs)*(1.0-smoothstep(0.0,0.38,length(fract(s)-0.5)));',
      ' c=mix(c,uC,est*(0.6+0.4*sin(uT*8.0+hs*90.0)));',
      ' float aro=exp(-abs(r-borda)*16.0);',
      ' c=mix(c,uC,aro*0.72);',
      ' a=max(dentro*0.95,aro*0.90)*(1.0-smoothstep(0.92,1.0,r));',
      ' o=0.92;'
    ].join('\n')),

    // bússola cósmica da passiva
    bussola: fragPlaca([
      ' float aro=exp(-abs(r-0.74)*30.0)+0.55*exp(-abs(r-0.56)*42.0);',
      ' vec2 s=abs(p);',
      ' float est=1.0-smoothstep(0.64,0.76,sqrt(s.x)+sqrt(s.y));',
      ' float t=uT*0.9+0.5*sin(uT*1.7);',
      ' vec2 q=vec2(p.x*cos(t)-p.y*sin(t),p.x*sin(t)+p.y*cos(t));',
      ' float ag=(1.0-smoothstep(0.0,0.07,abs(q.x)))*step(abs(q.y),0.50)*(0.35+0.65*step(0.0,q.y));',
      ' float halo=exp(-r*r*5.0)*0.30;',
      ' a=(aro*0.60+est*0.55+ag*0.85+halo)*(1.0-smoothstep(0.88,1.0,r));',
      ' c=mix(uF,uC,clamp(ag+est*0.7+aro*0.35,0.0,1.0));',
      ' o=0.40;'
    ].join('\n')),

    // fita da lâmina (vUv.x = idade, vUv.y = fora para dentro)
    fita: fragPlaca([
      ' float v=vUv.x;float y=vUv.y;',
      ' float fio=exp(-y*9.0);',
      ' float risco=0.50+0.50*tkRuido(vec2(y*14.0+uS,v*5.0-uT*2.0));',
      ' float corpo=(1.0-smoothstep(0.0,1.0,y))*risco;',
      ' a=(fio+corpo*0.70)*(1.0-v)*(1.0-v);',
      ' c=mix(mix(uF,uE,y*0.75),uC,clamp(fio*(1.0-v),0.0,1.0));',
      ' o=0.58;'
    ].join('\n'))
  };

  var VERT_PART = [
    'attribute vec3 aCor;attribute vec3 aDado;attribute vec3 aVel;',
    'uniform float uAlt;',
    'varying vec3 vCor;varying vec2 vAO;varying vec2 vDir;varying float vEst;',
    'void main(){',
    ' vCor=aCor;vAO=aDado.yz;',
    ' vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);',
    ' vec4 p2=projectionMatrix*modelViewMatrix*vec4(position+aVel*0.02,1.0);',
    ' vec2 d=p2.xy/max(p2.w,0.001)-p.xy/max(p.w,0.001);',
    ' d.x*=projectionMatrix[1][1]/projectionMatrix[0][0];',
    ' float l=length(d);',
    ' vDir=l>0.00001?d/l:vec2(1.0,0.0);',
    ' vEst=clamp(length(aVel)/4.0,0.0,1.0)*(1.0-step(0.9,aDado.z));',
    ' gl_Position=p;',
    ' gl_PointSize=clamp(aDado.x*projectionMatrix[1][1]*uAlt*0.5/max(p.w,0.001),1.0,220.0);',
    '}'
  ].join('\n');

  var FRAG_PART = [
    'uniform vec3 uC;',
    'varying vec3 vCor;varying vec2 vAO;varying vec2 vDir;varying float vEst;',
    'void main(){',
    ' vec2 q=(gl_PointCoord-0.5)*2.0;q.y=-q.y;',
    ' float al=dot(q,vDir);float tr=dot(q,vec2(-vDir.y,vDir.x));',
    ' float r=length(vec2(al,tr*mix(1.0,4.5,vEst)));',
    ' if(r>1.0) discard;',
    ' float n=exp(-r*r*7.0)*(1.0-step(0.9,vAO.y));',
    ' float a=(1.0-smoothstep(0.1,1.0,r))*vAO.x;',
    ' gl_FragColor=vec4(mix(vCor,uC,n)*a,a*vAO.y);',
    '}'
  ].join('\n');

  // ----------------------------------------------------------
  // PLACAS: conjunto fixo de quadros reutilizados
  // ----------------------------------------------------------
  function Placas(ctx, tipo, n, chao) {
    this.ctx = ctx;
    this.chao = chao;
    this.itens = [];
    for (var i = 0; i < n; i++) {
      var pl = ctx.novaPlaca(tipo, chao ? 2 : 6);
      if (chao) pl.mesh.rotation.x = -Math.PI / 2;
      pl.t = 0; pl.dur = 1; pl.vivo = false;
      pl.sx0 = pl.sx1 = pl.sy0 = pl.sy1 = 1;
      pl.vira = true;
      this.itens.push(pl);
    }
  }
  Placas.prototype.lancar = function (x, y, z, sx0, sx1, sy0, sy1, dur, alfa, px) {
    var alvo = null, velho = -1;
    for (var i = 0; i < this.itens.length; i++) {
      var it = this.itens[i];
      if (!it.vivo) { alvo = it; break; }
      if (it.t / it.dur > velho) { velho = it.t / it.dur; alvo = it; }
    }
    alvo.vivo = true; alvo.t = 0; alvo.dur = dur; alvo.vira = true;
    alvo.sx0 = sx0; alvo.sx1 = sx1; alvo.sy0 = sy0; alvo.sy1 = sy1;
    alvo.mesh.position.set(x, y, z);
    alvo.mesh.scale.set(sx0, sy0, 1);
    alvo.mesh.visible = true;
    alvo.u.uS.value = rnd(0, 20);
    alvo.u.uA.value = alfa;
    alvo.u.uV.value = 0;
    alvo.u.uP.value.set(px || 0, 0);
    if (this.chao) alvo.mesh.rotation.z = rnd(0, 6.283);
    return alvo;
  };
  Placas.prototype.atualizar = function (dt) {
    for (var i = 0; i < this.itens.length; i++) {
      var it = this.itens[i];
      if (!it.vivo) continue;
      it.t += dt;
      var v = it.t / it.dur;
      if (v >= 1) { it.vivo = false; it.mesh.visible = false; continue; }
      var e = 1 - (1 - v) * (1 - v);
      it.mesh.scale.set(it.sx0 + (it.sx1 - it.sx0) * e, it.sy0 + (it.sy1 - it.sy0) * e, 1);
      it.u.uV.value = v;
      if (!this.chao && it.vira && this.ctx.camera) it.mesh.quaternion.copy(this.ctx.camera.quaternion);
    }
  };
  Placas.prototype.limpar = function () {
    for (var i = 0; i < this.itens.length; i++) {
      this.itens[i].vivo = false;
      this.itens[i].mesh.visible = false;
    }
  };

  // ----------------------------------------------------------
  // PARTÍCULAS: um único draw call
  // ----------------------------------------------------------
  function Particulas(ctx, n) {
    var T = ctx.THREE;
    this.ctx = ctx; this.n = n; this.cursor = 0;
    this.pos = new Float32Array(n * 3);
    this.cor = new Float32Array(n * 3);
    this.dado = new Float32Array(n * 3); // tamanho, alfa, cobertura
    this.vel = new Float32Array(n * 3);
    this.vida = new Float32Array(n);
    this.dur = new Float32Array(n);
    this.grav = new Float32Array(n);
    this.arr = new Float32Array(n);
    this.tam = new Float32Array(n);
    this.alfa = new Float32Array(n);
    var g = this.geo = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3));
    g.setAttribute('aCor', new T.BufferAttribute(this.cor, 3));
    g.setAttribute('aDado', new T.BufferAttribute(this.dado, 3));
    g.setAttribute('aVel', new T.BufferAttribute(this.vel, 3));
    this.u = { uC: ctx.uC, uAlt: { value: 720 } };
    this.mat = ctx.material(this.u, VERT_PART, FRAG_PART);
    this.pontos = new T.Points(g, this.mat);
    this.pontos.frustumCulled = false;
    this.pontos.renderOrder = 7;
    this.pontos.visible = false;
    ctx.grupo.add(this.pontos);
  }
  Particulas.prototype.emitir = function (x, y, z, vx, vy, vz, dur, tam, cor, grav, arr, cob, alfa) {
    var i = this.cursor, j = i * 3;
    this.cursor = (i + 1) % this.n;
    this.pos[j] = x; this.pos[j + 1] = y; this.pos[j + 2] = z;
    this.vel[j] = vx; this.vel[j + 1] = vy; this.vel[j + 2] = vz;
    this.cor[j] = cor[0]; this.cor[j + 1] = cor[1]; this.cor[j + 2] = cor[2];
    this.vida[i] = this.dur[i] = dur;
    this.tam[i] = tam; this.grav[i] = grav; this.arr[i] = arr; this.alfa[i] = alfa;
    this.dado[j] = tam; this.dado[j + 1] = 0; this.dado[j + 2] = cob;
    this.pontos.visible = true;
  };
  Particulas.prototype.atualizar = function (dt) {
    if (!this.pontos.visible) return;
    var vivos = 0, piso = this.ctx.chao + 0.015;
    for (var i = 0; i < this.n; i++) {
      var j = i * 3;
      if (this.vida[i] <= 0) { this.dado[j + 1] = 0; continue; }
      this.vida[i] -= dt;
      if (this.vida[i] <= 0) { this.dado[j + 1] = 0; this.dado[j] = 0; continue; }
      vivos++;
      var k = this.vida[i] / this.dur[i];
      var f = Math.exp(-this.arr[i] * dt);
      this.vel[j] *= f; this.vel[j + 1] = this.vel[j + 1] * f - this.grav[i] * dt; this.vel[j + 2] *= f;
      this.pos[j] += this.vel[j] * dt;
      this.pos[j + 1] += this.vel[j + 1] * dt;
      this.pos[j + 2] += this.vel[j + 2] * dt;
      if (this.pos[j + 1] < piso && this.grav[i] > 0) {
        this.pos[j + 1] = piso;
        this.vel[j + 1] *= -0.32; this.vel[j] *= 0.6; this.vel[j + 2] *= 0.6;
      }
      var poeira = this.dado[j + 2] >= 0.9;
      this.dado[j] = this.tam[i] * (poeira ? (1.6 - 0.8 * k) : (0.4 + 0.6 * k));
      this.dado[j + 1] = this.alfa[i] * Math.min(1, k * 1.6);
    }
    var r = this.ctx.renderer;
    this.u.uAlt.value = (r && r.domElement && r.domElement.height) ||
      (global.innerHeight || 720) * (global.devicePixelRatio || 1);
    var at = this.geo.attributes;
    at.position.needsUpdate = at.aCor.needsUpdate = at.aDado.needsUpdate = at.aVel.needsUpdate = true;
    if (!vivos) this.pontos.visible = false;
  };
  Particulas.prototype.limpar = function () {
    for (var i = 0; i < this.n; i++) { this.vida[i] = 0; this.dado[i * 3] = 0; this.dado[i * 3 + 1] = 0; }
    this.pontos.visible = false;
  };

  // ----------------------------------------------------------
  // PEDRAS: lascas de chão em InstancedMesh
  // ----------------------------------------------------------
  function Pedras(ctx, n) {
    var T = ctx.THREE;
    this.ctx = ctx; this.n = n; this.cursor = 0; this.p = [];
    this.geo = new T.IcosahedronGeometry(1, 0);
    this.mat = new T.MeshLambertMaterial({ color: D.cores.portalFundo, emissive: D.cores.escuro });
    this.mesh = new T.InstancedMesh(this.geo, this.mat, n);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.boneco = new T.Object3D();
    for (var i = 0; i < n; i++) this.p.push({ v: 0, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, r: 0, w: 0 });
    ctx.grupo.add(this.mesh);
  }
  Pedras.prototype.emitir = function (x, y, z, vx, vy, vz, s, dur) {
    var p = this.p[this.cursor];
    this.cursor = (this.cursor + 1) % this.n;
    p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
    p.s = s; p.v = p.d = dur; p.r = rnd(0, 6); p.w = rnd(-14, 14);
    this.mesh.visible = true;
  };
  Pedras.prototype.atualizar = function (dt) {
    if (!this.mesh.visible) return;
    var vivos = 0, b = this.boneco, piso = this.ctx.chao;
    for (var i = 0; i < this.n; i++) {
      var p = this.p[i], s = 0;
      if (p.v > 0) {
        p.v -= dt; vivos++;
        p.vy -= 11 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.y < piso + p.s * 0.5) {
          p.y = piso + p.s * 0.5;
          p.vy *= -0.28; p.vx *= 0.55; p.vz *= 0.55; p.w *= 0.5;
        }
        p.r += p.w * dt;
        s = p.s * lim(p.v / p.d * 3, 0, 1);
      }
      b.position.set(p.x, p.y, p.z);
      b.rotation.set(p.r, p.r * 0.7, p.r * 1.3);
      b.scale.set(s, s * 0.75, s * 0.9);
      b.updateMatrix();
      this.mesh.setMatrixAt(i, b.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (!vivos) this.mesh.visible = false;
  };
  Pedras.prototype.limpar = function () {
    for (var i = 0; i < this.n; i++) this.p[i].v = 0;
    this.mesh.visible = false;
  };

  // ----------------------------------------------------------
  // FITA: arco da lâmina suavizado por Catmull-Rom, para o
  // corte ficar redondo mesmo a 30 fps
  // ----------------------------------------------------------
  function Fita(ctx, max, sub, vida) {
    var T = ctx.THREE;
    this.max = max; this.sub = sub; this.vida = vida;
    this.am = []; this.qtd = 0;
    for (var i = 0; i < max; i++) this.am.push({ e: new T.Vector3(), i: new T.Vector3(), t: 0 });
    var nv = (max - 1) * sub + 1;
    this.pos = new Float32Array(nv * 6);
    this.uv = new Float32Array(nv * 4);
    var idx = [];
    for (var k = 0; k < nv - 1; k++) {
      var a = k * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    this.geo = new T.BufferGeometry();
    this.geo.setAttribute('position', new T.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('uv', new T.BufferAttribute(this.uv, 2));
    this.geo.setIndex(idx);
    this.pl = ctx.novaPlaca('fita', 5, this.geo);
  }
  Fita.prototype.inserir = function (ext, int, alfa) {
    if (this.qtd && this.am[0].t > 0.09) this.qtd = 0; // golpe novo não emenda no velho
    var u = this.am.pop();
    this.am.unshift(u);
    u.e.copy(ext); u.i.copy(int); u.t = 0;
    this.qtd = Math.min(this.qtd + 1, this.max);
    this.pl.u.uA.value = alfa;
  };
  function cat(a, b, c, d, t) {
    var t2 = t * t, t3 = t2 * t;
    return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
  }
  Fita.prototype.envelhecer = function (dt) {
    for (var i = 0; i < this.qtd; i++) this.am[i].t += dt;
    while (this.qtd && this.am[this.qtd - 1].t > this.vida) this.qtd--;
  };
  Fita.prototype.montar = function () {
    var n = this.qtd;
    if (n < 2) { this.pl.mesh.visible = false; return; }
    var v = 0, am = this.am;
    for (var s = 0; s < n - 1; s++) {
      var A = am[Math.max(s - 1, 0)], B = am[s], C = am[s + 1], E = am[Math.min(s + 2, n - 1)];
      var fim = (s === n - 2) ? this.sub : this.sub - 1;
      for (var k = 0; k <= fim; k++) {
        var t = k / this.sub, j = v * 6, w = v * 4;
        this.pos[j] = cat(A.e.x, B.e.x, C.e.x, E.e.x, t);
        this.pos[j + 1] = cat(A.e.y, B.e.y, C.e.y, E.e.y, t);
        this.pos[j + 2] = cat(A.e.z, B.e.z, C.e.z, E.e.z, t);
        this.pos[j + 3] = cat(A.i.x, B.i.x, C.i.x, E.i.x, t);
        this.pos[j + 4] = cat(A.i.y, B.i.y, C.i.y, E.i.y, t);
        this.pos[j + 5] = cat(A.i.z, B.i.z, C.i.z, E.i.z, t);
        var idade = lim((B.t + (C.t - B.t) * t) / this.vida, 0, 1);
        this.uv[w] = idade; this.uv[w + 1] = 0; this.uv[w + 2] = idade; this.uv[w + 3] = 1;
        v++;
      }
    }
    this.geo.setDrawRange(0, (v - 1) * 6);
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.uv.needsUpdate = true;
    this.pl.mesh.visible = true;
  };
  Fita.prototype.limpar = function () { this.qtd = 0; this.pl.mesh.visible = false; };

  // ----------------------------------------------------------
  // MACHADO: carregamento prioridade 1, com retry até conseguir
  // ----------------------------------------------------------
  function carregarMachado(o) {
    var url = o.url || D.machado.modelo;
    var esperas = [0, 250, 500, 1000, 2000, 3000];
    var n = 0, pronto = false, cancelado = false, relogio = null, vigia = null;

    function tentar() {
      if (pronto || cancelado) return;
      n++;
      var desta = n, encerrada = false;
      var u = n === 1 ? url : url + (url.indexOf('?') < 0 ? '?' : '&') + 'tentativa=' + n;

      function falha(e) {
        if (encerrada || pronto || cancelado || desta !== n) return;
        encerrada = true;
        clearTimeout(vigia);
        if (o.aoTentar) { try { o.aoTentar(desta, e); } catch (x) { /* aviso não derruba o retry */ } }
        relogio = setTimeout(tentar, esperas[Math.min(n, esperas.length - 1)]);
      }
      function ok(g) {
        if (pronto || cancelado) return;
        var obj = g && (g.scene || g);
        if (!temMalha(obj)) { falha(new Error('machado veio vazio')); return; }
        pronto = true;
        clearTimeout(vigia); clearTimeout(relogio);
        o.aoCarregar(obj, g);
      }

      vigia = setTimeout(function () { falha(new Error('tempo esgotado')); }, 12000);
      try { o.loader.load(u, ok, undefined, falha); } catch (e) { falha(e); }
    }

    tentar();
    return {
      pronto: function () { return pronto; },
      tentativas: function () { return n; },
      cancelar: function () { cancelado = true; clearTimeout(vigia); clearTimeout(relogio); }
    };
  }

  // ----------------------------------------------------------
  // CAMADA
  // ----------------------------------------------------------
  function ehUltimate(nome) {
    return Object.prototype.hasOwnProperty.call(D.ultimates, nome);
  }

  function inerte() {
    var nada = function () {};
    return {
      ativa: false, atualizar: nada, golpe: nada, marcar: nada, interromper: nada,
      limpar: nada, descartar: nada,
      contato: function (nome) { return { exigeNocaute: ehUltimate(nome) }; }
    };
  }

  function avisarFalha(opts, e) {
    if (global.console) console.warn('[Tricktur FX] camada desligada, visual antigo mantido:', e);
    if (opts && opts.aoFalhar) {
      try { opts.aoFalhar(e); } catch (x) { if (global.console) console.warn(x); }
    }
  }

  function montarCamada(opts) {
    var T = opts.THREE || global.THREE;
    if (!T || !opts.scene) throw new Error('faltou THREE ou scene');

    var Q = {
      alta: { part: 640, pedra: 40, fator: 1 },
      media: { part: 380, pedra: 24, fator: 0.65 },
      baixa: { part: 200, pedra: 12, fator: 0.38 }
    }[opts.qualidade || 'alta'] || { part: 380, pedra: 24, fator: 0.65 };

    function rgb(hex) {
      var c = [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];
      return opts.linear ? c.map(function (v) { return Math.pow(v, 2.2); }) : c;
    }
    var COR = {
      claro: rgb(D.cores.claro), fx: rgb(D.cores.fx),
      medio: rgb(D.cores.medio), escuro: rgb(D.cores.escuro), fundo: rgb(D.cores.portalFundo)
    };
    function v3(c) { return { value: new T.Vector3(c[0], c[1], c[2]) }; }

    var descartaveis = [];
    var ctx = {
      THREE: T, camera: opts.camera || null, renderer: opts.renderer || null,
      chao: num(opts.chao, 0), grupo: new T.Group(),
      uC: v3(COR.claro), uF: v3(COR.fx), uM: v3(COR.medio), uE: v3(COR.escuro), uT: { value: 0 },
      material: function (u, vert, frag) {
        var m = new T.ShaderMaterial({
          uniforms: u, vertexShader: vert, fragmentShader: frag,
          transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide,
          blending: T.CustomBlending, blendEquation: T.AddEquation,
          blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor
        });
        descartaveis.push(m);
        return m;
      },
      novaPlaca: function (tipo, ordem, geo) {
        var u = {
          uC: ctx.uC, uF: ctx.uF, uM: ctx.uM, uE: ctx.uE, uT: ctx.uT,
          uV: { value: 0 }, uA: { value: 0 }, uS: { value: rnd(0, 20) },
          uP: { value: new T.Vector2() }
        };
        var mesh = new T.Mesh(geo || geoPlano, ctx.material(u, VERT_PLACA, FRAG[tipo]));
        mesh.frustumCulled = false;
        mesh.visible = false;
        mesh.renderOrder = ordem;
        ctx.grupo.add(mesh);
        return { mesh: mesh, u: u };
      }
    };
    ctx.grupo.name = 'tricktur-camada-fx';
    var geoPlano = new T.PlaneGeometry(1, 1);
    descartaveis.push(geoPlano);

    var part = new Particulas(ctx, Q.part);
    var pedras = new Pedras(ctx, Q.pedra);
    var crateras = new Placas(ctx, 'cratera', 9, true);
    var aneis = new Placas(ctx, 'anel', 6, true);
    var claroes = new Placas(ctx, 'clarao', 8, false);
    var vultos = new Placas(ctx, 'vulto', 8, false);
    var ondas = new Placas(ctx, 'onda', 2, false);
    var fitaLamina = new Fita(ctx, 16, 4, 0.17);
    var fitaVoo = new Fita(ctx, 18, 4, 0.20);
    var disco1 = ctx.novaPlaca('disco', 5);
    var disco2 = ctx.novaPlaca('disco', 5);
    var portal = ctx.novaPlaca('portal', 1);
    var bussola = ctx.novaPlaca('bussola', 8);
    descartaveis.push(part.geo, pedras.geo, pedras.mat, fitaLamina.geo, fitaVoo.geo);
    var sistemas = [part, pedras, crateras, aneis, claroes, vultos, ondas];

    // ---------- estado lido do jogo ----------
    var pl = opts.pontaLocal || [0, 0.64, 0];
    var pontaLocal = new T.Vector3(pl[0], pl[1], pl[2]);
    var est = {
      x: 0, y: 0, z: 0, dir: 1, dashDir: 1, passiva: false, passivaAntes: false,
      ponta: new T.Vector3(), mao: new T.Vector3(), pe: new T.Vector3(),
      op: new T.Vector3(), voo: null
    };
    var holder = null, acao = null, fator = Q.fator, mediaDt = 1 / 60;
    var tA = new T.Vector3(), tB = new T.Vector3(), tC = new T.Vector3();

    function ler(e) {
      e = e || {};
      est.x = num(e.x, est.x); est.y = num(e.y, est.y); est.z = num(e.z, est.z);
      if (e.facing) est.dir = e.facing < 0 ? -1 : 1;
      est.dashDir = e.dashDir ? (e.dashDir < 0 ? -1 : 1) : est.dir;
      est.passiva = !!e.passiva;
      est.voo = e.machadoVoo ? (e.machadoVoo.isObject3D ? e.machadoVoo.position : e.machadoVoo) : null;
      if (e.holder && e.holder !== holder) { devolverMao(); holder = e.holder; }
      if (holder) holder.updateWorldMatrix(true, false);
      if (e.mao) est.mao.copy(e.mao);
      else if (holder) est.mao.setFromMatrixPosition(holder.matrixWorld);
      else est.mao.set(est.x + est.dir * 0.28, est.y + 0.72, est.z);
      if (e.ponta) est.ponta.copy(e.ponta);
      else if (holder) est.ponta.copy(pontaLocal).applyMatrix4(holder.matrixWorld);
      else est.ponta.set(est.x + est.dir * 0.70, est.y + 0.95, est.z);
      if (e.peD) est.pe.copy(e.peD);
      else est.pe.set(est.x + est.dir * 0.50, est.y + 0.25, est.z);
      if (e.oponente) est.op.set(num(e.oponente.x, 0), num(e.oponente.y, 0), num(e.oponente.z, est.z));
      else est.op.set(est.x + est.dir * 1.2, est.y, est.z);
    }

    // ---------- pincéis ----------
    function q(n) { return Math.max(1, Math.round(n * fator)); }
    function corFaisca() {
      var r = Math.random();
      return r < 0.30 ? COR.claro : (r < 0.68 ? COR.medio : COR.fx);
    }
    function faiscas(x, y, z, n, forca, dx, dy) {
      for (var i = q(n); i > 0; i--) {
        var a = rnd(0, 6.283), f = forca * rnd(0.35, 1);
        part.emitir(x, y, z,
          Math.cos(a) * f + (dx || 0) * forca,
          Math.abs(Math.sin(a)) * f * 0.8 + (dy || 0) * forca,
          Math.sin(a * 1.7) * f * 0.5,
          rnd(0.18, 0.46), rnd(0.05, 0.13), corFaisca(), 9, 1.6, 0.35, 1);
      }
    }
    function poeira(x, z, n, raio) {
      for (var i = q(n); i > 0; i--) {
        var a = rnd(0, 6.283);
        part.emitir(x + Math.cos(a) * raio * 0.3, ctx.chao + rnd(0.03, 0.12), z + Math.sin(a) * raio * 0.2,
          Math.cos(a) * raio * 1.8, rnd(0.2, 0.8), Math.sin(a) * raio * 0.8,
          rnd(0.35, 0.65), rnd(0.22, 0.42), Math.random() < 0.5 ? COR.fundo : COR.escuro, -0.2, 3.2, 1, 0.42);
      }
    }
    function lascas(x, z, n, forca) {
      for (var i = q(n); i > 0; i--) {
        var a = rnd(0, 6.283);
        pedras.emitir(x + Math.cos(a) * 0.15, ctx.chao + 0.05, z + Math.sin(a) * 0.12,
          Math.cos(a) * forca * rnd(0.3, 0.8), forca * rnd(0.6, 1.2), Math.sin(a) * forca * 0.4,
          rnd(0.025, 0.075), rnd(0.55, 0.95));
      }
    }
    function cratera(x, z, raio, dur) {
      crateras.lancar(x, ctx.chao + rnd(0.010, 0.018), z, raio * 2, raio * 2, raio * 2, raio * 2, dur, 1);
    }
    function anel(x, z, raio, dur, alfa) {
      aneis.lancar(x, ctx.chao + 0.022, z, raio * 2, raio * 2, raio * 2, raio * 2, dur, alfa || 1);
    }
    function clarao(x, y, z, tam, dur, raios) {
      claroes.lancar(x, y, z, tam * 0.55, tam, tam * 0.55, tam, dur, 1, raios || 5);
    }
    function impactoChao(x, z, raio, peso) {
      cratera(x, z, raio, 0.9 + peso * 0.5);
      anel(x, z, raio * 1.15, 0.34 + peso * 0.14);
      clarao(x, ctx.chao + 0.12, z + 0.08, 0.7 + peso * 0.8, 0.16 + peso * 0.06, 7);
      faiscas(x, ctx.chao + 0.06, z, 12 + 18 * peso, 2.6 + 2.2 * peso, 0, 0.35);
      poeira(x, z, 5 + 7 * peso, raio);
      lascas(x, z, 5 + 10 * peso, 2.2 + 1.8 * peso);
    }

    function tracarLamina(larg, forca) {
      tA.copy(est.mao).sub(est.ponta);
      var L = tA.length() || 1;
      tB.copy(est.ponta).addScaledVector(tA, lim(larg * 2.6 / L, 0, 0.95));
      fitaLamina.inserir(est.ponta, tB, 0.65 + 0.35 * forca);
      if (Math.random() < 0.55 * fator) faiscas(est.ponta.x, est.ponta.y, est.ponta.z, 1, 1.4 * forca);
    }
    function tracarPe(larg, forca) {
      tB.copy(est.pe); tB.y += larg * 1.6;
      fitaLamina.inserir(est.pe, tB, 0.6 + 0.3 * forca);
    }

    // disco: cada quadro que o pede renova a intensidade
    var discoPede = 0, discoInt = 0;
    function pedirDisco(x, y, z, raio, forca) {
      discoPede = forca;
      disco1.mesh.position.set(x, y, z);
      disco2.mesh.position.set(x, y + 0.10, z);
      disco1.mesh.scale.set(raio * 2, raio * 2, 1);
      disco2.mesh.scale.set(raio * 1.7, raio * 1.7, 1);
    }
    function atualizarDisco(dt) {
      discoInt += (discoPede - discoInt) * (1 - Math.exp(-dt * 20));
      discoPede = 0;
      var on = discoInt > 0.02;
      disco1.mesh.visible = disco2.mesh.visible = on;
      if (!on) return;
      var b = Math.sin(ctx.uT.value * 9) * 0.10;
      disco1.mesh.rotation.set(-Math.PI / 2 + 0.16 + b, 0.08, 0);
      disco2.mesh.rotation.set(-Math.PI / 2 - 0.20 - b, -0.10, 1.4);
      disco1.u.uA.value = discoInt;
      disco2.u.uA.value = discoInt * 0.6;
    }

    // ---------- machado voador ----------
    // Clone do machado que já está na mão: mesma malha, mesmo
    // material, sem segundo download.
    var maoEscondida = null, vooOrigem = null, vooPivo = null, vooGiro = 0;

    function prepararVoador() {
      if (!holder || !temMalha(holder)) return null;
      if (vooPivo && vooOrigem === holder) return vooPivo;
      if (vooPivo) ctx.grupo.remove(vooPivo);
      var copia = holder.clone(true);
      copia.visible = true;
      copia.position.set(0, 0, 0);
      copia.quaternion.set(0, 0, 0, 1);
      holder.getWorldScale(copia.scale);
      copia.updateMatrixWorld(true);
      var caixa = new T.Box3().setFromObject(copia);
      var tam = caixa.getSize(new T.Vector3());
      copia.position.sub(caixa.getCenter(new T.Vector3()));
      // cabo no plano da luta, lâmina de perfil para a câmera
      var eixos = [
        { v: new T.Vector3(1, 0, 0), s: tam.x },
        { v: new T.Vector3(0, 1, 0), s: tam.y },
        { v: new T.Vector3(0, 0, 1), s: tam.z }
      ].sort(function (a, b) { return b.s - a.s; });
      var longo = eixos[0].v, meio = eixos[1].v, fino = eixos[2].v;
      if (new T.Vector3().crossVectors(meio, longo).dot(fino) < 0) meio.negate();
      var m = new T.Matrix4().makeBasis(meio, longo, fino).transpose();
      var alinhado = new T.Group();
      alinhado.quaternion.setFromRotationMatrix(m);
      alinhado.add(copia);
      vooPivo = new T.Group();
      vooPivo.visible = false;
      vooPivo.add(alinhado);
      ctx.grupo.add(vooPivo);
      vooOrigem = holder;
      return vooPivo;
    }
    function esconderMao() {
      if (holder && !maoEscondida) { maoEscondida = holder; holder.visible = false; }
    }
    function devolverMao() {
      if (vooPivo) vooPivo.visible = false;
      if (maoEscondida) { maoEscondida.visible = true; maoEscondida = null; }
    }
    function rastroVoo(c, giro) {
      var cs = Math.cos(giro), sn = Math.sin(giro);
      tA.set(c.x - sn * 0.50, c.y + cs * 0.50, c.z);
      tB.set(c.x - sn * 0.14, c.y + cs * 0.14, c.z);
      fitaVoo.inserir(tA, tB, 1);
      if (Math.random() < 0.8 * fator) faiscas(c.x, c.y, c.z, 1, 1.5);
    }

    // ---------- golpes ----------
    function basico(nome) {
      var d = D.basicos[nome];
      var a = {
        dur: d.dur, marcas: [],
        quadro: function (t) {
          var u = t / d.dur;
          if (u < d.a0 - 0.06 || u > d.a1) return;
          if (d.anchor === 'footR') tracarPe(d.trailW, d.power);
          else tracarLamina(d.trailW, d.power);
          if (nome === 'baixo') faiscas(est.ponta.x, ctx.chao + 0.04, est.ponta.z, 2, 1.7, -est.dir * 0.4, 0.2);
        }
      };
      if (nome === 'pesado') {
        a.marcas.push({
          id: 'impacto', t: d.dur * (d.a0 + (d.a1 - d.a0) * 0.55),
          fn: function () { impactoChao(est.ponta.x, est.z, 0.72, 0.45); }
        });
      }
      return a;
    }

    var GOLPES = {
      dash: function () {
        var prox = 0;
        return {
          dur: D.dash.durBase / D.velocidade, marcas: [],
          quadro: function (t) {
            var s = est.dashDir;
            // o machado raspa o chão atrás dele, pela direção do dash
            faiscas(est.x - s * 0.42, ctx.chao + 0.03, est.z + 0.05, 4, 2.0, -s * 0.8, 0.35);
            if (t >= prox) {
              prox = t + 0.042;
              vultos.lancar(est.x - s * 0.12, est.y + 0.64, est.z - 0.06, 0.72, 0.50, 1.32, 1.20, 0.22, 0.62, 0.25);
              poeira(est.x - s * 0.2, est.z, 1, 0.35);
            }
          }
        };
      },

      axeThrow: function () {
        var d = D.especiais.axeThrow, ini = d.dur * d.spawnU;
        var voando = false, doJogo = false;
        var saida = new T.Vector3(), c = new T.Vector3();
        return {
          dur: Math.max(d.dur, ini + VOO_DUR + 0.03), marcas: [],
          quadro: function (t, dt) {
            if (t < ini && !est.voo) { tracarLamina(d.trailW, d.power); return; }
            vooGiro -= est.dir * dt * 24;
            if (est.voo) { // o jogo move o machado: só rastro
              doJogo = true;
              rastroVoo(est.voo, vooGiro);
              return;
            }
            if (doJogo) return;
            var k = (t - ini) / VOO_DUR;
            if (k < 1) {
              if (!voando) {
                var p = prepararVoador();
                if (!p) return; // sem malha para voar, a mão não é escondida
                voando = true;
                saida.copy(est.mao);
                p.visible = true;
                esconderMao();
                clarao(saida.x, saida.y, saida.z + 0.1, 0.6, 0.14, 4);
              }
              var ida = Math.sin(Math.PI * k);
              tC.copy(k < 0.5 ? saida : est.mao);
              c.set(tC.x + est.dir * d.reach * ida, tC.y + 0.22 * Math.sin(Math.PI * 2 * k), tC.z);
              vooPivo.position.copy(c);
              vooPivo.rotation.z = vooGiro;
              rastroVoo(c, vooGiro);
            } else if (voando) {
              voando = false;
              devolverMao();
              clarao(est.mao.x, est.mao.y, est.mao.z + 0.1, 0.55, 0.14, 4);
              faiscas(est.mao.x, est.mao.y, est.mao.z, 8, 1.8);
            }
          },
          fim: devolverMao
        };
      },

      navigatorsSpin: function () {
        var d = D.especiais.navigatorsSpin;
        return {
          dur: d.dur, marcas: [],
          quadro: function (t) {
            var u = t / d.dur;
            if (u < d.a0 - 0.05 || u > d.a1) return;
            pedirDisco(est.x, est.y + 0.64, est.z, 1.05, 1);
            tracarLamina(d.trailW, d.power);
            var a = rnd(0, 6.283);
            for (var i = q(2); i > 0; i--) {
              part.emitir(est.x + Math.cos(a) * 0.95, est.y + 0.64, est.z + Math.sin(a) * 0.95,
                -Math.sin(a) * 3.6, rnd(-0.2, 0.9), Math.cos(a) * 3.6,
                rnd(0.16, 0.30), rnd(0.06, 0.12), corFaisca(), 5, 1.4, 0.35, 1);
            }
            if (Math.random() < 0.5 * fator) poeira(est.x, est.z, 1, 0.6);
          }
        };
      },

      zhaldurinLeap: function () {
        var d = D.especiais.zhaldurinLeap, subiu = false;
        var a = {
          dur: d.dur,
          marcas: [{ id: 'pouso', t: d.dur * d.a1, fn: function () {
            impactoChao(est.x + est.dir * 0.40, est.z, LEAP_RAIO, 0.85);
          } }],
          quadro: function (t) {
            var alto = est.y - ctx.chao;
            if (alto > 0.15) subiu = true;
            if (!a.marcas[0].feito) {
              if (subiu) tracarLamina(d.trailW, d.power);
              // pouso real; se o jogo não mexe no y, usa a janela do golpe
              if ((subiu && alto <= 0.04) || (!subiu && t >= d.dur * d.a0)) dispararMarca(a.marcas[0]);
            }
          }
        };
        poeira(est.x, est.z, 6, 0.6);
        anel(est.x, est.z, 0.55, 0.26, 0.6);
        return a;
      },

      // avanço; a cena só começa em contato()
      worseMonsters: function () {
        var d = D.ultimates.worseMonsters;
        clarao(est.ponta.x, est.ponta.y, est.ponta.z + 0.1, 0.9, 0.20, 4);
        return {
          dur: d.dashDur, marcas: [],
          quadro: function () {
            tracarLamina(d.trailW, d.power);
            faiscas(est.x - est.dir * 0.4, ctx.chao + 0.03, est.z, 3, 2.2, -est.dir * 0.8, 0.3);
          }
        };
      },

      zhaldurinEarthquake: function () {
        clarao(est.ponta.x, est.ponta.y, est.ponta.z + 0.1, 0.8, 0.20, 4);
        faiscas(est.ponta.x, est.ponta.y, est.ponta.z, 8, 1.6);
        return { dur: 0.3, marcas: [], quadro: null };
      },

      agarrao: function () {
        return {
          dur: D.agarrao.dur, quadro: null,
          marcas: [
            { id: 'cabo', t: GRAB_CABO, fn: function () {
              clarao(est.op.x, est.op.y + 1.05, est.op.z + 0.15, 0.8, 0.16, 5);
              faiscas(est.op.x, est.op.y + 1.05, est.op.z + 0.1, 16, 2.6, est.dir * 0.3, 0.1);
            } },
            { id: 'arremesso', t: GRAB_CHAO, fn: function () {
              impactoChao(est.op.x, est.op.z, 0.85, 0.55);
            } }
          ]
        };
      },

      entrada: function () {
        var d = D.entrada, prox = 0;
        var px = est.x, pz = est.z - 0.45;
        if (ctx.camera) { // "atrás dele" é sempre longe da câmera
          tA.setFromMatrixPosition(ctx.camera.matrixWorld);
          tA.set(est.x - tA.x, 0, est.z - tA.z);
          if (tA.lengthSq() > 0.001) {
            tA.normalize();
            px = est.x + tA.x * 0.45; pz = est.z + tA.z * 0.45;
          }
        }
        clarao(px, ctx.chao + PORTAL_Y, pz, 1.8, 0.30, 6);
        return {
          dur: d.dur,
          marcas: [{ id: 'pouso', t: d.quedaAte, fn: function () {
            impactoChao(est.x, est.z, 0.95, 0.7);
          } }],
          quadro: function (t) {
            var some = d.quedaAte + 0.30;
            if (t < some) {
              var fk = lim(t / d.quedaAte, 0, 1);
              var esc = suave(t / 0.20) * (1 - suave((t - 0.45) / (some - 0.45)));
              portal.mesh.visible = esc > 0.01;
              portal.mesh.position.set(px, ctx.chao + PORTAL_Y + 0.35 * fk, pz);
              portal.mesh.scale.set(2.1 * esc + 0.001, 2.1 * esc + 0.001, 1);
              if (ctx.camera) portal.mesh.quaternion.copy(ctx.camera.quaternion);
              portal.u.uA.value = 1;
              if (t < d.quedaAte) {
                var a = rnd(0, 6.283);
                for (var i = q(3); i > 0; i--) {
                  a += 2.1;
                  part.emitir(est.x + Math.cos(a) * 0.48, est.y + rnd(0.1, 1.2), est.z + Math.sin(a) * 0.3 - 0.15,
                    Math.cos(a) * 0.3, rnd(0.8, 2.0), 0,
                    rnd(0.25, 0.45), rnd(0.05, 0.11), corFaisca(), 0, 1.2, 0.35, 1);
                }
              }
            } else {
              portal.mesh.visible = false;
            }
            if (t > d.quedaAte && t < d.faiscasAte && t >= prox) {
              prox = t + d.faiscasIntervalo;
              var lado = Math.random() < 0.5 ? -1 : 1; // dos lados, nunca no rosto
              part.emitir(est.x + lado * rnd(0.42, 0.75), ctx.chao + rnd(0.05, 0.45), est.z + rnd(-0.2, 0.2),
                lado * 0.15, rnd(0.5, 1.0), 0, rnd(0.5, 0.8), rnd(0.05, 0.09), corFaisca(), -0.2, 0.6, 0.35, 0.9);
            }
            if (t >= d.limpezaEm) portal.mesh.visible = false;
          },
          fim: function () { portal.mesh.visible = false; }
        };
      },

      // brasas baixas: servem à pose de vitória aprovada sem cobri-la
      vitoria: function () {
        var prox = 0;
        cratera(est.x, est.z, 0.6, 2.4);
        faiscas(est.x, ctx.chao + 0.05, est.z, 10, 1.6, 0, 0.3);
        return {
          dur: 1e9, marcas: [],
          quadro: function (t) {
            if (t < prox) return;
            prox = t + 0.20;
            var lado = Math.random() < 0.5 ? -1 : 1;
            part.emitir(est.x + lado * rnd(0.40, 0.95), ctx.chao + rnd(0.02, 0.3), est.z + rnd(-0.3, 0.2),
              rnd(-0.1, 0.1), rnd(0.3, 0.7), 0, rnd(0.9, 1.5), rnd(0.04, 0.08), corFaisca(), -0.1, 0.4, 0.35, 0.8);
          }
        };
      }
    };

    // ---------- cenas dos ultimates (só depois do contato) ----------
    var CENAS = {
      worseMonsters: function () {
        var d = D.ultimates.worseMonsters, prox = 0, acabou = false;
        return {
          dur: d.cineDur,
          marcas: [{ id: 'final', t: d.cineDur * 0.82, fn: function () {
            acabou = true;
            impactoChao(est.op.x, est.op.z, 1.45, 1);
            anel(est.op.x, est.op.z, 2.1, 0.55, 0.7);
            vultos.lancar(est.op.x, ctx.chao + 0.9, est.op.z - 0.1, 0.9, 1.3, 1.2, 2.2, 0.35, 0.9, 0.9);
          } }],
          quadro: function (t) {
            if (acabou) return;
            pedirDisco(est.op.x, est.op.y + 0.85, est.op.z, 1.05, 1);
            tracarLamina(d.trailW, d.power);
            if (t >= prox) { // um corte legível por vez
              prox = t + 0.17;
              var y = est.op.y + rnd(0.55, 1.35), x = est.op.x + rnd(-0.22, 0.22);
              clarao(x, y, est.op.z + 0.2, rnd(0.6, 0.95), 0.13, 2);
              faiscas(x, y, est.op.z + 0.15, 8, 3.0);
            }
          },
          fimNatural: function () { avisarFim('worseMonsters'); }
        };
      },

      zhaldurinEarthquake: function () {
        var d = D.ultimates.zhaldurinEarthquake;
        var x0 = 0, comp = 1, sentido = 1, onda = null, cravou = false, explodiu = false, proxRacha = 0, proxAnel = 0;
        return {
          dur: d.cineDur,
          marcas: [
            { id: 'cravar', t: QUAKE_CRAVA, fn: function () {
              cravou = true;
              x0 = est.x + est.dir * 0.55;
              sentido = est.op.x < x0 ? -1 : 1;
              comp = Math.max(Math.abs(est.op.x - x0), 0.6);
              impactoChao(x0, est.z, 1.15, 0.9);
              onda = ondas.lancar(x0 + sentido * comp / 2, ctx.chao + 0.55, est.z + 0.05,
                comp * sentido, comp * sentido, 1.1, 1.1, 1.25, 1);
              onda.vira = false;
              onda.mesh.quaternion.set(0, 0, 0, 1);
              proxRacha = 0.55;
            } },
            { id: 'explosao', t: QUAKE_EXPLODE, fn: function () {
              explodiu = true;
              impactoChao(est.op.x, est.op.z, 1.6, 1);
              anel(est.op.x, est.op.z, 2.6, 0.62, 0.8);
              clarao(est.op.x, est.op.y + 0.9, est.op.z + 0.2, 2.4, 0.30, 7);
              vultos.lancar(est.op.x, ctx.chao + 1.35, est.op.z - 0.1, 1.0, 1.7, 1.8, 3.2, 0.50, 1, 1);
              faiscas(est.op.x, est.op.y + 0.6, est.op.z, 26, 4.6, 0, 0.5);
            } }
          ],
          quadro: function (t, dt) {
            if (!cravou) { // energia convergindo para a lâmina
              var k = lim(t / QUAKE_CRAVA, 0, 1);
              for (var i = q(1 + 3 * k); i > 0; i--) {
                var a = rnd(0, 6.283), r = rnd(0.6, 1.1), v = rnd(0.22, 0.34);
                part.emitir(est.ponta.x + Math.cos(a) * r, est.ponta.y + Math.sin(a) * r, est.ponta.z + rnd(-0.3, 0.3),
                  -Math.cos(a) * r / v, -Math.sin(a) * r / v, 0,
                  v, rnd(0.06, 0.12), corFaisca(), 0, 0, 0.35, 1);
              }
              if (t >= proxAnel) {
                proxAnel = t + 0.30;
                anel(est.x, est.z, 0.6 + 0.5 * k, 0.32, 0.55);
                clarao(est.ponta.x, est.ponta.y, est.ponta.z + 0.1, 0.5 + 0.6 * k, 0.22, 4);
              }
              return;
            }
            if (onda && onda.vivo) onda.u.uP.value.x = lim((t - QUAKE_CRAVA) / (QUAKE_EXPLODE - QUAKE_CRAVA), 0, 1) * 1.04 +
              Math.max(0, t - QUAKE_EXPLODE) * 1.5;
            if (!explodiu) {
              var frente = lim((t - QUAKE_CRAVA) / (QUAKE_EXPLODE - QUAKE_CRAVA), 0, 1) * comp;
              var fx = x0 + sentido * frente;
              faiscas(fx, ctx.chao + 0.08, est.z, 3, 2.8, sentido * 0.4, 0.5);
              if (frente >= proxRacha) {
                proxRacha += 0.75;
                cratera(fx, est.z, 0.62, 1.3);
                lascas(fx, est.z, 5, 3.2);
                poeira(fx, est.z, 2, 0.6);
              }
            }
          },
          fimNatural: function () { avisarFim('zhaldurinEarthquake'); }
        };
      }
    };

    function avisarFim(nome) {
      if (!opts.aoFimUltimate) return;
      // erro no código do jogo não pode derrubar a camada
      try { opts.aoFimUltimate(nome); } catch (e) { if (global.console) console.warn(e); }
    }

    function dispararMarca(m) { if (!m.feito) { m.feito = true; m.fn(); } }

    function encerrar(natural) {
      var a = acao;
      acao = null;
      if (a && a.fim) a.fim();
      devolverMao();
      portal.mesh.visible = false;
      if (natural && a && a.fimNatural) a.fimNatural();
    }

    function iniciar(nome, fabrica) {
      encerrar(false);
      var a = fabrica();
      a.nome = nome; a.t = 0;
      acao = a;
    }

    // ---------- passiva: bússola cósmica na lâmina ----------
    function atualizarBussola() {
      var alvo = est.voo || (maoEscondida && vooPivo ? vooPivo.position : est.ponta);
      if (est.passiva) {
        var p = 0.5 + 0.5 * Math.sin(ctx.uT.value * 2.6);
        bussola.mesh.visible = true;
        bussola.mesh.position.set(alvo.x, alvo.y, alvo.z + 0.08);
        bussola.mesh.scale.setScalar(0.32 + 0.03 * p);
        bussola.u.uA.value = 0.42 + 0.20 * p;
        if (ctx.camera) bussola.mesh.quaternion.copy(ctx.camera.quaternion);
      } else {
        bussola.mesh.visible = false;
        if (est.passivaAntes) { // o jogo acabou de gastar a passiva
          clarao(alvo.x, alvo.y, alvo.z + 0.1, 1.0, 0.26, 4);
          faiscas(alvo.x, alvo.y, alvo.z, 14, 2.2);
        }
      }
      est.passivaAntes = est.passiva;
    }

    // ---------- API interna ----------
    function atualizar(dt, e) {
      dt = lim(num(dt, 0), 0, 0.1);
      ctx.uT.value = (ctx.uT.value + dt) % 600;
      ler(e);

      // celular sofrendo: menos partícula, mesma coreografia
      if (dt > 0) mediaDt += (dt - mediaDt) * 0.02;
      fator = mediaDt > 1 / 38 ? Q.fator * 0.5 : Q.fator;

      fitaLamina.envelhecer(dt);
      fitaVoo.envelhecer(dt);

      if (acao) {
        var a = acao;
        a.t = (e && typeof e.tGolpe === 'number') ? e.tGolpe : a.t + dt;
        if (a.quadro) a.quadro(a.t, dt);
        for (var i = 0; i < a.marcas.length; i++) {
          if (a.t >= a.marcas[i].t) dispararMarca(a.marcas[i]);
        }
        if (acao === a && a.t >= a.dur) encerrar(true);
      }

      atualizarDisco(dt);
      atualizarBussola();
      for (var s = 0; s < sistemas.length; s++) sistemas[s].atualizar(dt);
      fitaLamina.montar();
      fitaVoo.montar();

      // trava do machado: fora do Axe Throw a mão nunca fica vazia
      if (holder && !maoEscondida && !est.voo && holder.visible === false &&
          !(acao && acao.nome === 'axeThrow')) {
        holder.visible = true;
      }
    }

    function golpe(nome) {
      if (Object.prototype.hasOwnProperty.call(D.basicos, nome)) {
        iniciar(nome, function () { return basico(nome); });
      } else if (Object.prototype.hasOwnProperty.call(GOLPES, nome)) {
        iniciar(nome, GOLPES[nome]);
      }
    }

    function contato(nome, ponto) {
      if (ehUltimate(nome)) {
        iniciar(nome, CENAS[nome]);
        clarao(est.op.x, est.op.y + 0.9, est.op.z + 0.15, 1.3, 0.18, 6);
        return;
      }
      var def = D.basicos[nome] || D.especiais[nome];
      var naDefesa = nome === 'defesa' || nome === 'parry' || nome === 'apanhar';
      var x, y, z;
      if (ponto) { x = ponto.x; y = ponto.y; z = ponto.z; }
      else if (naDefesa) { x = est.x + est.dir * 0.35; y = est.y + 0.85; z = est.z; }
      else {
        x = est.op.x - est.dir * 0.18; z = est.op.z;
        y = est.op.y + (def && def.h === 'low' ? 0.35 : 0.95);
      }
      z += 0.12;
      var peso = def ? lim(def.dmg / 135, 0.25, 1) : (nome === 'parry' ? 0.8 : 0.3);
      clarao(x, y, z, 0.55 + 0.85 * peso, 0.12 + 0.07 * peso, peso > 0.7 ? 7 : 5);
      faiscas(x, y, z, 7 + 16 * peso, 2.0 + 2.2 * peso, naDefesa ? 0 : est.dir * 0.35, nome === 'medio' ? 0.7 : 0.1);
      if (def && peso > 0.6) anel(est.op.x, est.op.z, 0.8, 0.28, 0.6);
    }

    function limpar() {
      encerrar(false);
      for (var i = 0; i < sistemas.length; i++) sistemas[i].limpar();
      fitaLamina.limpar(); fitaVoo.limpar();
      discoPede = discoInt = 0;
      disco1.mesh.visible = disco2.mesh.visible = false;
      portal.mesh.visible = bussola.mesh.visible = false;
      est.passiva = est.passivaAntes = false;
    }

    function descartar() {
      try { limpar(); } finally {
        devolverMao();
        if (ctx.grupo.parent) ctx.grupo.parent.remove(ctx.grupo);
        // a malha do machado é do jogo: só o que é da camada é descartado
        for (var i = 0; i < descartaveis.length; i++) descartaveis[i].dispose();
        if (pedras.mesh.dispose) pedras.mesh.dispose();
        descartaveis.length = 0;
        holder = null; vooPivo = null; vooOrigem = null;
      }
    }

    // ---------- fail-safe: nenhum erro chega à luta ----------
    function falhar(e) {
      if (!api.ativa) return;
      api.ativa = false;
      try { devolverMao(); } catch (x) { /* segue desligando */ }
      try { descartar(); } catch (x) { /* segue desligando */ }
      avisarFalha(opts, e);
    }
    function proteger(fn) {
      return function () {
        if (!api.ativa) return;
        try { fn.apply(null, arguments); } catch (e) { falhar(e); }
      };
    }

    var contatoSeguro = proteger(contato);
    var api = {
      ativa: true,
      atualizar: proteger(atualizar),
      golpe: proteger(golpe),
      contato: function (nome, ponto) {
        contatoSeguro(nome, ponto);
        return { exigeNocaute: ehUltimate(nome) }; // vale mesmo se a camada cair
      },
      marcar: proteger(function (id) {
        if (!acao) return;
        for (var i = 0; i < acao.marcas.length; i++) {
          if (acao.marcas[i].id === id) dispararMarca(acao.marcas[i]);
        }
      }),
      interromper: proteger(function () { encerrar(false); }),
      limpar: proteger(limpar),
      descartar: function () {
        if (!api.ativa) return;
        api.ativa = false;
        try { descartar(); } catch (e) { if (global.console) console.warn(e); }
      }
    };

    opts.scene.add(ctx.grupo);

    // compila os shaders antes da luta para não engasgar no 1º golpe
    if (ctx.renderer && ctx.camera && ctx.renderer.compile) {
      var filhos = ctx.grupo.children;
      try {
        filhos.forEach(function (m) { m.visible = true; });
        ctx.renderer.compile(opts.scene, ctx.camera);
      } finally {
        filhos.forEach(function (m) { m.visible = false; });
      }
    }
    return api;
  }

  global.TRICKTUR_CAMADA_FX = {
    carregarMachado: carregarMachado,
    criar: function (opts) {
      opts = opts || {};
      try { return montarCamada(opts); } catch (e) {
        avisarFalha(opts, e);
        return inerte();
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis)
