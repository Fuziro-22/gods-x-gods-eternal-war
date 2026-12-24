// ============================================================
// GUARDIÃO DO DUAT — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Guardião,
//    sem substituir ATK.Guardiao / SPC.Guardiao /
//    ULT.Guardiao / MANA_CORE_COLLAPSE_DEF do index.
// 2) A camada só DESENHA (pedra rachada com veios dourados,
//    núcleo de mana dourado no peito, crateras/rachaduras
//    douradas, poeira de pedra, faíscas douradas, rajada
//    dourada pela boca, onda dourada pelo chão, bater das
//    asas de pedra, dash pesado, passiva e efeitos da
//    ENTRADA). Quem decide dano, alcance, tempo, cooldown,
//    acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Guardião no index
//    SOMENTE com esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com
//    o oponente caindo em animação de nocaute, sem exceção,
//    em Duat Fall e Mana Core Collapse. Se a camada só
//    desenhar a explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Guardião ("Entrada e tudo",
//    Pedro). Ele surge dos escombros, mão primeiro, levanta
//    abrindo as asas de pedra e ruge.
// 7) MÃO LIMPA, sem arma nenhuma (Pedro corrigiu: nada de
//    lança/escudo): só garras de pedra. Asas de pedra
//    INTEIRAS nas costas, rig afk.ai próprio do corpo sem
//    asas + asas nas costas (ossos wing_l/wing_r filhos do
//    spine_03) — nunca cortar ponta de asa, nunca deformar
//    o corpo nem a pose parada aprovada.
// 8) Só dourado de pedra de verdade (ficha): dourado
//    0xffb400 com núcleo claro 0xffe08a e pedra escura
//    0x2a1c05, distinto do dourado/branco da Athena, do
//    dourado egípcio do Hórus e do laranja/dourado do Sun,
//    nunca outra cor. Núcleo de mana dourado no peito é o
//    ponto fraco que ele protege ao bloquear.
// 9) SEM VOZ HUMANA (Pedro, 22/12/2026: "Não tem voz"): só
//    rugidos estridentes de monstro de pedra aprovados, um
//    pra cada especial e ultimate, sem assobio. As opções
//    de voz geradas antes da correção estão canceladas.
// 10) Câmera amplia pra cima com ele em todos os modos até
//     a Ponte (3,00 m + asas: topo 4,05 m com folga pro
//     HUD; sem zoom/close de ultimate com ele, que cortaria
//     as asas) — não mexer nisso fora do visual.
// 11) Rastros curtos que somem rápido, sem poluir a luta.
//     Projéteis/onda nunca travados no ar. Sem pixel art.
//     Sem mudar gameplay, dano, alcance, tempo ou ordem dos
//     golpes. Danos de especiais/ultimates/agarrão e valor
//     da passiva seguem provisórios nos valores reais
//     atuais do código.
//
// ------------------------------------------------------------
// 12) CHAMADAS DA CAMADA VISUAL (window.GUARDIAO_DUAT_VFX)
//
//  CRIAR (uma vez, com o modelo já carregado e na cena):
//    var vfx = null;
//    try {
//      vfx = window.GUARDIAO_DUAT_VFX.criar({
//        THREE: THREE,          // obrigatório se não for global
//        scene: scene,          // obrigatório
//        modelo: raizDoModelo,  // Object3D do Guardião
//        camera: camera,        // só leitura, nunca é alterada
//        chaoY: 0,              // altura do chão no modo atual
//        qualidade: 'auto',     // 'auto' | 'baixa' | 'media' | 'alta'
//        aoNocaute: function (info) {
//          // info.golpe = 'duatFall' ou 'manaCoreCollapse'
//          // AQUI o jogo derruba o oponente em nocaute,
//          // se ele ainda não estiver caindo.
//        },
//        aoFalhar: function (erro) {
//          // AQUI o jogo religa o visual antigo do Guardião.
//        }
//      });
//    } catch (e) { vfx = null; }
//    // vfx === null -> usar o visual antigo e seguir a luta.
//
//    Opcionais de criar():
//      ossos: { peito, cabeca, maoR, maoL, peR, peL, asaL, asaR }
//             (Object3D ou nome do osso, se os nomes não baterem)
//      nucleo: Object3D exatamente no núcleo do peito
//      eixo: [1, 0]         // direção X/Z quando dir = 1
//      veiosNoModelo: false // desliga o brilho dos veios no modelo
//
//  A CADA QUADRO (depois do mixer e antes do render):
//    if (vfx && vfx.ativo) vfx.atualizar(dt, {   // dt em SEGUNDOS
//      x: x, y: y, z: z,      // pés do Guardião no mundo
//      dir: 1,                // 1 ou -1, lado pra onde ele olha
//      vidaFrac: hp / hpMax,  // de 0 a 1 (passiva)
//      defendendo: false, ko: false, vitoria: false,
//      oponente: { x: ox, y: oy, z: oz },  // pés do oponente
//      tempoGolpe: t,         // opcional: segundos do golpe atual
//      tempoEntrada: te,      // opcional: segundos da entrada
//      projetil: null,        // opcional: {x,y,z} real do jogo
//      chaoY: 0               // opcional: se o chão mudar
//    });
//
//  TOCAR CADA GOLPE (no primeiro quadro do golpe):
//    vfx.golpe('leve' | 'medio' | 'pesado' | 'baixo' | 'aereo' |
//              'chute' | 'goldenRoar' | 'coreGuard' |
//              'executorsGrasp' | 'duatFall' |
//              'manaCoreCollapse' | 'agarrao');
//    vfx.golpe('dash', { sentido: 1 });   // -1 = dash pra trás
//
//  CONTATO (só quando O JOGO confirmar o acerto):
//    vfx.contato('leve', { x: px, y: py, z: pz }); // ponto opcional
//
//  OUTROS MOMENTOS:
//    vfx.evento('bloqueio' | 'parry' | 'apanhar', { x, y, z });
//      ('parry' só quando o Guardião é quem defendeu)
//    vfx.evento('ko');  vfx.evento('vitoria');
//      (também ligam sozinhos por ko/vitoria no estado)
//    vfx.cancelar();    // golpe interrompido ou cena cortada
//
//  ENTRADA:
//    vfx.entrada();       // junto com o início da entrada
//    vfx.pularEntrada();  // quando o jogador pular
//    A camada NUNCA move o corpo. Ao pular, o jogo precisa pôr
//    o Guardião com os pés no chão (y do chão, não -2,35) e na
//    guarda. Se ele continuar afundado, a camada avisa no
//    console e chama aoAfundado({ y, chaoY }), se existir.
//
//  ENTRE LUTAS / AO SAIR:
//    vfx.limpar();      // próxima luta ou round
//    vfx.descartar();   // libera memória e restaura o modelo
//
// 13) NOCAUTE DOS DOIS ULTIMATES (regra 5, sem exceção):
//     a) Acertou: chamar vfx.contato('duatFall') ou
//        vfx.contato('manaCoreCollapse').
//     b) A camada chama aoNocaute UMA vez: no impacto do Duat
//        Fall e no fim da cena do Mana Core Collapse (3,4 s).
//     c) Cena cortada, golpe trocado ou falha da camada com
//        acerto confirmado: o aviso sai na hora.
//     d) limpar() e descartar() NÃO avisam (luta encerrada).
//     e) A queda é do JOGO. Se vfx for null ou vfx.ativo for
//        false, o jogo derruba pelo próprio tempo dele.
//     f) Sem contato confirmado não existe aviso: errou, ele
//        fica aberto, como já é hoje.
//
// 14) A camada não toca som, não mexe em câmera, luz, osso,
//     pose, posição, dano ou tempo. O único toque no modelo é
//     somar brilho nos veios dourados da textura, desfeito em
//     descartar() e em caso de falha.
//
// 15) Tempos visuais ESTIMADOS ficam só em AJUSTE_VISUAL,
//     marcados com "CONFERIR NO CELULAR".
// ------------------------------------------------------------
//
// Identidade: Guardião do Duat, 29º lutador (o último da
// fila), executor de Hórus, gigante de pedra viva rachada
// com veios dourados, asas de pedra, núcleo de mana dourado
// no peito, mão limpa com garras, sem arma, 3,00 m,
// 1.000 HP, velocidade 0,8x, dourado. No manhwa (cap. 4) é
// bem maior; os 3 m são adaptação pro jogo definida por
// Pedro. Seco, só fala grosso: "ME ENTREGUEM A NÊMESIS!".
// Título da galeria: "Guardião do Duat, o executor de
// Hórus (panteão egípcio)". Lore: "Ele não conversa, não
// provoca e não sente. Hórus manda, ele executa." Modelo
// atual: assets/guardiao-duat.glb?v=guardiao1 (rig afk
// próprio, asas inteiras nas costas, atlas 4096 limpo).
// Hitbox do tamanho do corpo: [3.00, 0.42].
// ============================================================
(function (global) {
  'use strict';

  var GUARDIAO = {
    id: 'Guardiao',
    nome: 'Guardião do Duat, o executor de Hórus (panteão egípcio)',
    tituloGaleria: 'Guardião do Duat, o executor de Hórus (panteão egípcio)',
    lore: 'Ele não conversa, não provoca e não sente. Hórus manda, ele executa.',
    altura: 3.00,
    hp: 1000,
    velocidade: 0.8,
    hitbox: [3.00, 0.42],
    modelo: 'assets/guardiao-duat.glb?v=guardiao1',
    aparencia: 'gigante de pedra viva rachada com veios dourados, asas de pedra inteiras nas costas, núcleo de mana dourado no peito (ponto fraco, protege ao bloquear), mão limpa com garras, sem arma; design exato de Pedro, não alterar',
    rig: 'rig afk.ai próprio do corpo sem asas + asas inteiras nas costas nos ossos wing_l/wing_r (filhos do spine_03, giram em sinais opostos sem deformar o corpo); atlas 4096, mipmaps, caminho limpo Reed/Athena',
    camera: 'amplia pra cima com ele em todos os modos até a Ponte: topo enquadrado 4,05 m (cabeça + pontas das asas, folga pro HUD), sem zoom nem close de ultimate com ele (cortaria as asas), abre rápido pro Duat Fall não sair por cima; não mexer fora do visual',
    maoLimpa: {
      regra: 'mão limpa com garras em todos os estados, sem arma nenhuma (nada de lança/escudo, Pedro corrigiu); asas de pedra inteiras nas costas sempre visíveis, nenhuma ponta cortada'
    },
    cores: {
      fx: 0xffb400,          // dourado principal (GUARDIAO_C / card --dc)
      claro: 0xffe08a,       // núcleo claro (GUARDIAO_LIGHT / card --dl)
      escuro: 0x2a1c05,      // pedra escura (GUARDIAO_DARK / card --da)
      cardPrincipal: '#ffb400',
      cardClaro: '#ffe08a',
      cardFundo: '#2a1c05',
      cardBrilho: 'rgba(255,180,0,.72)',
      cardEscuro: 'rgba(26,17,2,.96)',
      hud: '#ffb400'
    },
    dashPaleta: {
      core: 0xffb400,
      stops: [
        { cores: [0x523808, 0x8a5f10, 0x2a1c05] },
        { cores: [0xffb400, 0xd98e00, 0x523808] },
        { cores: [0xfff3d6, 0xffd24d, 0xffb400] }
      ],
      shades: [[0.32, 0.22, 0.03], [1.0, 0.71, 0.0], [1.0, 0.95, 0.84]]
    },
    artes: {
      miniaturaHud: 'assets/miniatura-guardiao.png?v=pedro1',
      nome: 'assets/name-guardiao.png',
      portrait: 'assets/portrait-guardiao.png',
      corpoTodoSelecao: 'assets/guardiao-selecao-grande.webp?v=grande-v3',
      galeria: 'assets/galeria-guardiao.webp?v=galeria-aprovada1',
      vitoria: 'assets/victory-guardiao.png',
      iconesProvisorios: {
        goldenRoar: 'assets/ico-golden-roar.png',
        coreGuard: 'assets/ico-core-guard.png',
        executorsGrasp: 'assets/ico-executors-grasp.png',
        duatFall: 'assets/ico-duat-fall.png',
        manaCoreCollapse: 'assets/ico-mana-core-collapse.png'
      },
      nomesEstilizados: {
        duatFall: 'assets/nome-duat-fall.webp',
        manaCoreCollapse: 'assets/nome-mana-core-collapse.webp'
      },
      nota: 'artes/logos exatos de Pedro, aprovados/aplicados; não trocar, não recortar, sem fundo branco e sem borda branca'
    },
    audio: {
      regra: 'SEM VOZ HUMANA: só rugidos estridentes de monstro de pedra aprovados, sem assobio; opções de voz canceladas, nunca usar',
      selecao: 'assets/guardiao-selecao.mp3 (rugido, 1,17 s)',
      entrada: 'assets/guardiao-entrada.mp3 (rugido, 1,10 s, toca no rugido da entrada aos 2,4 s)',
      vitoria: 'assets/guardiao-vitoria.mp3 (rugido, 1,17 s)',
      rugidos: {
        goldenRoar: 'assets/guardiao-rugido-golden-roar.mp3 (1,06 s)',
        coreGuard: 'assets/guardiao-rugido-core-guard.mp3 (2,30 s)',
        executorsGrasp: 'assets/guardiao-rugido-executors-grasp.mp3 (2,15 s)',
        duatFall: 'assets/guardiao-rugido-duat-fall.mp3 (1,66 s)',
        manaCoreCollapse: 'assets/guardiao-rugido-mana-core-collapse.mp3 (0,98 s)',
        ataque: ['assets/guardiao-rugido-ataque-1.mp3', 'assets/guardiao-rugido-ataque-2.mp3', 'assets/guardiao-rugido-ataque-3.mp3'],
        esforco: ['assets/guardiao-rugido-esforco-1.mp3', 'assets/guardiao-rugido-esforco-2.mp3']
      },
      dor: ['assets/guardiao-dor-1.mp3', 'assets/guardiao-dor-2.mp3', 'assets/guardiao-dor-3.mp3']
    },
    nomesEstilizados: ['Duat Fall', 'Mana Core Collapse'], // aprovados por Pedro ("Show de bola"); manter exatos

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 5.4,
      limpezaEm: 5.1, // divergência interna atual: dur 5,4, limpeza aos 5,1; não mudar sem Pedro mandar
      descricao: 'Frontal: surge dos escombros, mão primeiro, levanta abrindo as asas de pedra e ruge, falando só em rugido, sem voz humana.',
      inicio: 'afundado nos escombros (y -2,35), só a mão aparece primeiro, cratera e poeira de pedra, faíscas douradas, tremor de câmera 0,10 e rugido curto de pedra rachando',
      subida: 'de 0 a 2,4 s sobe dos escombros mão primeiro (braço direito estendido pro alto, asas abrindo), faíscas e poeira douradas; depois de 55% da subida, cratera maior e tremor 0,14',
      rugido: 'aos 2,4 s em pé, asas abertas, cabeça pra cima rugindo: cratera, poeira, clarão e faíscas douradas, tremor 0,16 e o rugido de entrada aprovado uma única vez; faíscas discretas até 4,6 s e assume a guarda no fim; pular a entrada nunca deixa ele afundado nos escombros na luta',
      pulavel: true,
      efeitos: ['mão primeiro saindo dos escombros, pedra rachando com faíscas douradas',
        'subida pesada com asas de pedra abrindo, poeira e faíscas sem cobrir o corpo',
        'rugido em pé de asas abertas com clarão dourado e tremor, sem esconder o rosto nem o núcleo',
        'guarda ereta assumida no fim, garras prontas protegendo o núcleo',
        'sem mudar tempo, coreografia nem o momento do rugido']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Corpo pelos clipes que já existem (aliases do inventário)
    // com chaves procedurais de reserva (GUARD_GUARDIAO): base
    // do Zeus (reação/K.O./idle genéricos), garra descendente
    // do Killios, soco do Exel, duas mãos do Thanatos,
    // varredura da Eve, mergulho do Killios, pisão do Sun,
    // Golden Roar lançando (Antares do Reed), Core Guard
    // defendendo (block do Thanatos), Executor's Grasp
    // (phantom do Thanatos), Duat Fall (flames do Reed),
    // Mana Core Collapse (requiem do Reed), agarrão
    // procedural (pega pelo corpo, aperta, joga longe).
    // Asas batem nos ossos wing_l/wing_r: guarda respiro
    // lento 0,05, dash 0,55, Duat Fall 0,65, entrada 0,35,
    // vitória 0,38, Golden Roar 0,22 — asas sempre inteiras.
    // Núcleo pulsa 0,22 base; passiva abaixo de 30% HP 0,62;
    // Core Guard 0,85; vitória apaga devagar; K.O. 0,03.
    // Não deformar a pose dele. Durações individuais dos
    // clipes de movimento NÃO estão escritas no index — não
    // inventar; quem manda no tempo é o jogo/clipe atual.
    movimento: {
      idle: { clip: 'idle procedural aprovado (gigante ereto de frente pro oponente, pernas afastadas, garras prontas protegendo o núcleo, respiro lento e pesado)' },
      defender: { clip: 'block (clipe reaproveitado)', parry: 'clarão na cor de quem defendeu; atacante aberto; ultimate e agarrão não entram no parry' },
      ko: { clip: 'ko (clipe reaproveitado)', comportamento: 'cai nocauteado e ponto, sem replay; núcleo apaga' },
      guarda: { hipsY: -0.05, hipsPitch: 0.03, hipsYaw: 0.05, spinePitch: 0.05, spineYaw: 0.07, headPitch: -0.03, thighL: 0.38, thighR: -0.30, kneeL: 0.42, kneeR: 0.32, toeR: 0.16, armPL: 0.62, armPR: 0.52, abdL: 0.34, abdR: 0.36, foreL: 0.95, foreR: 1.05 },
      paradoVivo: 'respiro lento e pesado na guarda, asas com balanço leve, núcleo pulsando, sem mudar a pose aprovada'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (0,8x)
      recarga: 0.5,
      efeito: 'bate as asas de pedra e avança pesado, poeira e faísca dourada atrás dele na direção do dash (pra trás também); rastro curto que some rápido, sem assobio, asas inteiras e mão limpa sempre visíveis'
    },

    // ---------- BÁSICOS (ATK.Guardiao reais; dano na tabela genérica) ----------
    // Mão limpa com garras, lentos e pesados, alcance honesto
    // pro corpo de 3,00 m.
    basicos: {
      leve:  { label: 'garra descendente pesada rachando o chão', dmg: 30, dur: 0.44, a0: 0.40, a1: 0.66, reach: 2.00, push: 3.2, react: 0.28, lunge: 0.45, power: 0.78, h: 'mid', anchor: 'handR', trailW: 0.20,
               efeito: 'garra descendente pesada rachando o chão com faísca dourada e poeira de pedra' },
      medio: { label: 'soco reto esmagador empurrando', dmg: 55, dur: 0.56, a0: 0.44, a1: 0.70, reach: 2.10, push: 5.2, react: 0.40, lunge: 0.50, power: 0.95, h: 'mid', anchor: 'handR', trailW: 0.20,
               efeito: 'soco reto esmagador com o braço inteiro empurrando o oponente pra trás, faíscas douradas no impacto' },
      pesado:{ label: 'duas mãos no chão, onda de pedra e rachadura dourada', dmg: 90, dur: 0.72, a0: 0.50, a1: 0.78, reach: 2.20, push: 6.6, react: 0.52, lunge: 0.40, power: 1.0, h: 'mid', anchor: 'handR', trailW: 0.24,
               efeito: 'bate as duas mãos no chão, onda de pedra e rachadura dourada pra frente, cratera e poeira' },
      baixo: { label: 'varredura com a garra no chão', dmg: 45, dur: 0.56, a0: 0.44, a1: 0.70, reach: 2.10, push: 3.8, react: 0.36, lunge: 0.40, power: 0.85, h: 'low', anchor: 'handR', trailW: 0.20,
               efeito: 'varredura com a garra rente ao chão, faísca dourada raspando o solo' },
      aereo: { label: 'mergulha com as asas e cai esmagando com as duas garras', dmg: 65, dur: 0.52, a0: 0.36, a1: 0.76, reach: 2.00, push: 4.6, react: 0.42, lunge: 0, power: 1.0, h: 'air', anchor: 'handR', trailW: 0.22,
               efeito: 'mergulha com as asas de pedra abertas e cai esmagando com as duas garras, cratera dourada no pouso' },
      chute: { label: 'pisão gigante, tremor e pedra subindo', dmg: 50, dur: 0.58, a0: 0.46, a1: 0.72, reach: 2.10, push: 5.0, react: 0.44, lunge: 0.45, power: 0.98, h: 'mid', anchor: 'footR', trailW: 0.22,
               efeito: 'pisão gigante no chão, tremor, pedra subindo e rachadura dourada' }
    },

    // ---------- ESPECIAIS (SPC.Guardiao reais) ----------
    // Danos marcados provisórios no código atual — manter os
    // valores do código.
    especiais: {
      goldenRoar: {
        label: 'Golden Roar', dmg: 132, dur: 1.20, a0: 0.36, a1: 0.84,
        spawnU: 0.32, cd: 1.2, push: 5.8, react: 0.46, power: 1.0, reach: 5.6,
        anchor: 'handR', trailW: 0.20, clip: 'goldenRoarClip (rajada pela boca)',
        comportamento: 'rajada dourada pela boca viajando a 8,2 m/s na altura do peito até 5,6 m, igual no cap. 4; acerta só quando alcança o corpo do oponente abaixo de 1,55 m de altura — pular por cima escapa, longe demais morre no caminho em poeira dourada, nunca travada no ar'
      },
      coreGuard: {
        label: 'Core Guard', dmg: 128, dur: 1.10, a0: 0.40, a1: 0.86,
        spawnU: 0.30, cd: 1.3, push: 5.2, react: 0.42, power: 1.0, reach: 3.4,
        anchor: 'handR', trailW: 0.18, clip: 'coreGuardClip (protege o núcleo)',
        comportamento: 'protege o núcleo com os braços de pedra (postura de 0,62 da duração reduz o dano recebido pela metade, núcleo aceso), bloqueia e devolve onda dourada pelo chão a 7,2 m/s até 3,4 m a partir de 0,38 s depois do início; acerta só quem estiver abaixo de 0,95 m — pular escapa, nunca travada no chão'
      },
      executorsGrasp: {
        label: "Executor's Grasp", dmg: 138, dur: 1.30, a0: 0.42, a1: 0.88,
        spawnU: 0.30, cd: 1.3, push: 6.4, react: 0.50, power: 1.0, reach: 3.2,
        anchor: 'handR', trailW: 0.20, clip: 'executorsGraspClip (avança agarrando a cabeça)',
        comportamento: 'avança pesado até 2,6 m (mirando 82% da distância) e prensa a garra no chão rachando, igual fez com o Asif: cratera, clarão e faíscas douradas, acerta só quem estiver a até 1,05 m do impacto e abaixo de 1,05 m — errou o alcance, bate a garra no vazio e fica aberto'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      duatFall: {
        label: 'Duat Fall', nomeEstilizado: 'Duat Fall', dmg: 260, barras: 2,
        dashDur: 0.01, cineDur: 3.2, recoverDur: 1.0, cd: 6, dashSpeed: 0,
        reach: 4.8, power: 1.0, anchor: 'handR', trailW: 0.24, clip: 'duatFall (voa e cai esmagando)',
        comportamento: 'confirma dentro do alcance justo de 4,8 m (fora dele cai no vazio e fica aberto); voa batendo as asas de pedra subindo até 2,6 m (42% da cena), paira sobre a presa de asas abertas com o núcleo aceso (até 72%), e cai esmagando a arena com rachadura dourada gigante, cratera, poeira e tremor, derrubando em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      manaCoreCollapse: {
        label: 'Mana Core Collapse', nomeEstilizado: 'Mana Core Collapse', dmg: 299, barras: 3,
        dashDur: 0.01, cineDur: 3.4, recoverDur: 1.1, cd: 8, dashSpeed: 0,
        reach: 5.2, power: 1.0, anchor: 'handR', trailW: 0.26, clip: 'manaCoreCollapse (núcleo sobrecarrega)',
        comportamento: 'confirma dentro do alcance justo de 5,2 m (fora dele explode no vazio e fica aberto); o núcleo sobrecarrega com o brilho crescendo, o corpo racha em dourado com faíscas saindo das rachaduras e poeira, e aos 2,35 s explode em rajada e pedra pra todo lado com cratera, onda e tremor, derrubando em nocaute no fim da cena',
        fim: 'acertado = oponente cai em animação de nocaute no fim da cena (fujinKoFall 2,0); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'procedural aprovado (pega pelo corpo com uma mão, aperta e joga longe)',
      dur: 2.3,
      comportamento: 'estende a garra e levanta a presa pelo corpo até 0,60 s (suspensa a 1,15 m), aperta na mão gigante com ela se debatendo e faíscas douradas, e aos 1,55 s joga longe com cratera, corte, clarão e faíscas douradas, 82 de dano provisório (70% de perto), oponente nocauteado no fim'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'Stone Executor',
      comportamento: 'quando a vida cai abaixo de 30%, a pedra endurece: recebe 25% menos dano (valor provisório declarado) e o núcleo de mana no peito brilha mais forte pulsando. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'pose procedural aprovada (em pé sobre os escombros, asas abertas)',
      comportamento: 'fica em pé sobre os escombros, asas de pedra abertas batendo leve, núcleo apagando devagar, rugindo o rugido de vitória aprovado, sem voz humana e sem braços cruzados'
    }
  };

  // ============================================================
  // ============================================================
  // CAMADA VISUAL — daqui pra baixo só DESENHO, zero gameplay
  // ============================================================
  // ============================================================

  // ------------------------------------------------------------
  // AJUSTES SÓ VISUAIS. Nada aqui muda dano, alcance ou tempo.
  // ------------------------------------------------------------
  var AJUSTE_VISUAL = {
    // CONFERIR NO CELULAR: instante em que mão/pé encosta no chão,
    // em fração da duração. O arquivo só traz a janela a0/a1.
    batidaU: { leve: 0.62, pesado: 0.56, chute: 0.50, aereo: 0.76, executorsGrasp: 0.46 },

    // CONFERIR NO CELULAR: usado só se a camada não enxergar o
    // Guardião subindo (y). Com y certo, ela usa a queda real.
    duatFallQuedaU: 0.82,

    // CONFERIR NO CELULAR: usado só se a altura do oponente não
    // vier no estado.
    agarraoPousoS: 2.05,

    // CONFERIR NO CELULAR: corpo de pedra batendo no chão no K.O.
    koQuedaS: 0.75,

    // CONFERIR NO CELULAR: intervalo do vento das asas no voo.
    batidaAsaS: 0.32,

    // CONFERIR NO CELULAR: posições em metros. As alturas só valem
    // quando o osso não é encontrado; os "Frente" valem sempre.
    peitoY: 2.10, bocaY: 2.60, nucleoFrente: 0.34, bocaFrente: 0.32,

    // Altura em que a rajada viaja (o jogo acerta abaixo de 1,55 m).
    rajadaY: 1.15,

    // CONFERIR NO CELULAR: o que conta como veio dourado na textura.
    // Pedra acendendo junto: suba os valores. Veio apagado: baixe.
    veioSatMin: 0.60, veioSatMax: 0.88, veioLuzMin: 0.28, veioLuzMax: 0.65,

    // Duração do rastro das garras (curto de propósito).
    rastroS: 0.13
  };

  var NIVEIS = {
    baixa: { fator: 0.42, sprites: 150, chao: 16, pedras: 22, tela: 512 },
    media: { fator: 0.70, sprites: 260, chao: 24, pedras: 36, tela: 1024 },
    alta:  { fator: 1.00, sprites: 420, chao: 32, pedras: 56, tela: 1024 }
  };

  // ---------- utilidades ----------
  var TAU = Math.PI * 2;
  function lim(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function suave(k) { k = lim(k, 0, 1); return k * k * (3 - 2 * k); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function rgb(h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }
  function semente(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function aviso(msg, e) {
    if (typeof console !== 'undefined' && console.warn) console.warn('[Guardião VFX] ' + msg, e || '');
  }

  var OURO = rgb(GUARDIAO.cores.fx);
  var CLARO = rgb(GUARDIAO.cores.claro);
  var ESCURO = rgb(GUARDIAO.cores.escuro);
  var PEDRA = [0.40, 0.33, 0.23];
  var POEIRA = [0.50, 0.40, 0.24];

  // ------------------------------------------------------------
  // TEXTURAS PROCEDURAIS (geradas uma vez, nada baixado de fora)
  // ------------------------------------------------------------
  var guardado = { sprites: null, chao: {}, rachadura: null };

  function novaTela(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // Células: 0 brilho, 1 faísca, 2 poeira, 3 lasca, 4 anel,
  // 5 clarão de fratura, 6 rachadura no ar, 7 poeira alongada
  function telaSprites() {
    if (guardado.sprites) return guardado.sprites;
    var c = novaTela(512, 256), x = c.getContext('2d'), R = semente(7103);
    x.fillStyle = '#000';
    x.fillRect(0, 0, 512, 256);

    function celula(n, fn) {
      var cx = (n % 4) * 128, cy = Math.floor(n / 4) * 128;
      x.save();
      x.beginPath(); x.rect(cx, cy, 128, 128); x.clip();
      x.translate(cx + 64, cy + 64);
      x.globalCompositeOperation = 'lighter';
      fn();
      x.restore();
    }
    function radial(cx, cy, r, paradas) {
      var g = x.createRadialGradient(cx, cy, 0, cx, cy, r), i;
      for (i = 0; i < paradas.length; i++) g.addColorStop(paradas[i][0], 'rgba(255,255,255,' + paradas[i][1] + ')');
      x.fillStyle = g;
      x.fillRect(cx - r, cy - r, r * 2, r * 2);
    }

    celula(0, function () { radial(0, 0, 62, [[0, 1], [0.18, 0.72], [0.45, 0.22], [1, 0]]); });
    celula(1, function () { x.scale(1, 0.18); radial(0, 0, 60, [[0, 1], [0.45, 0.8], [1, 0]]); });
    celula(2, function () {
      for (var i = 0; i < 16; i++) {
        var a = R() * TAU, d = R() * 30;
        radial(Math.cos(a) * d, Math.sin(a) * d, 14 + R() * 16, [[0, 0.24], [0.6, 0.12], [1, 0]]);
      }
    });
    celula(3, function () {
      x.fillStyle = '#fff';
      x.beginPath();
      x.moveTo(-40, 12); x.lineTo(-14, -34); x.lineTo(30, -22);
      x.lineTo(44, 10); x.lineTo(6, 36); x.closePath(); x.fill();
    });
    celula(4, function () { radial(0, 0, 62, [[0, 0], [0.66, 0], [0.84, 0.75], [0.90, 1], [0.95, 0.4], [1, 0]]); });
    celula(5, function () {
      radial(0, 0, 40, [[0, 1], [0.35, 0.55], [1, 0]]);
      for (var i = 0; i < 13; i++) {
        var a = i / 13 * TAU + (R() - 0.5) * 0.35, r = 30 + R() * 31, l = 0.05 + R() * 0.09;
        var g = x.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(Math.cos(a - l * 3) * 7, Math.sin(a - l * 3) * 7);
        x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        x.lineTo(Math.cos(a + l * 3) * 7, Math.sin(a + l * 3) * 7);
        x.closePath(); x.fill();
      }
    });
    celula(6, function () {
      x.lineCap = 'round';
      for (var i = 0; i < 9; i++) {
        var a = i / 9 * TAU + (R() - 0.5) * 0.4, px = 0, py = 0, k, passos = 6;
        for (k = 0; k < passos; k++) {
          a += (R() - 0.5) * 0.9;
          var nx = px + Math.cos(a) * 9, ny = py + Math.sin(a) * 9, f = 1 - k / passos;
          x.strokeStyle = 'rgba(255,255,255,' + (0.22 * f) + ')';
          x.lineWidth = 7 * f + 1;
          x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
          x.strokeStyle = 'rgba(255,255,255,' + (0.95 * f) + ')';
          x.lineWidth = 2.4 * f + 0.5;
          x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
          px = nx; py = ny;
        }
      }
    });
    celula(7, function () {
      x.scale(1, 0.5);
      for (var i = 0; i < 14; i++) {
        radial((R() - 0.5) * 68, (R() - 0.5) * 50, 12 + R() * 14, [[0, 0.26], [0.6, 0.12], [1, 0]]);
      }
    });
    guardado.sprites = c;
    return c;
  }

  // Chão: vermelho = veio dourado, verde = fenda escura.
  // Células: 0 rachadura radial, 1 cratera, 2 fissura reta, 3 onda
  function telaChao(N) {
    if (guardado.chao[N]) return guardado.chao[N];
    var c = novaTela(N, N), x = c.getContext('2d'), R = semente(29017);
    var M = N / 2, q = M / 2, u = M / 512;
    x.fillStyle = '#000';
    x.fillRect(0, 0, N, N);
    x.lineCap = 'round';

    function celula(n, fn) {
      var cx = (n % 2) * M, cy = Math.floor(n / 2) * M;
      x.save();
      x.beginPath(); x.rect(cx, cy, M, M); x.clip();
      x.translate(cx + q, cy + q);
      x.globalCompositeOperation = 'lighter';
      fn();
      x.restore();
    }
    function linha(x0, y0, x1, y1, l, cor) {
      x.strokeStyle = cor; x.lineWidth = Math.max(0.6, l);
      x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    }
    function traco(x0, y0, x1, y1, l) {
      linha(x0, y0, x1, y1, l * 2.6, 'rgba(0,255,0,0.55)');
      linha(x0, y0, x1, y1, l * 3.4, 'rgba(255,0,0,0.15)');
      linha(x0, y0, x1, y1, l * 0.9, 'rgba(255,0,0,0.92)');
    }
    function ramo(px, py, ang, comp, larg, prof) {
      var passos = Math.max(3, Math.round(comp / (q * 0.075))), passo = comp / passos, a = ang, k;
      for (k = 0; k < passos; k++) {
        a = mix(a + (R() - 0.5) * 1.0, ang, 0.3);
        var nx = px + Math.cos(a) * passo, ny = py + Math.sin(a) * passo;
        var l = larg * (1 - k / passos * 0.85);
        traco(px, py, nx, ny, l);
        if (prof > 0 && R() < 0.36) {
          ramo(nx, ny, a + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.6), comp * (1 - k / passos) * 0.5, l * 0.65, prof - 1);
        }
        px = nx; py = ny;
      }
    }
    function mancha(r, canal, paradas) {
      var g = x.createRadialGradient(0, 0, 0, 0, 0, r), i;
      for (i = 0; i < paradas.length; i++) g.addColorStop(paradas[i][0], 'rgba(' + canal + ',' + paradas[i][1] + ')');
      x.fillStyle = g;
      x.fillRect(-r, -r, r * 2, r * 2);
    }

    celula(0, function () {
      mancha(q * 0.42, '0,255,0', [[0, 0.7], [1, 0]]);
      for (var i = 0; i < 9; i++) ramo(0, 0, i / 9 * TAU + (R() - 0.5) * 0.5, q * (0.62 + R() * 0.3), 8 * u, 2);
    });
    celula(1, function () {
      var i, j;
      mancha(q * 0.66, '0,255,0', [[0, 0.95], [0.55, 0.6], [1, 0]]);
      mancha(q * 0.30, '255,0,0', [[0, 0.35], [1, 0]]);
      for (i = 0; i < 13; i++) {
        var a = i / 13 * TAU + (R() - 0.5) * 0.3, r0 = q * 0.12;
        ramo(Math.cos(a) * r0, Math.sin(a) * r0, a, q * (0.62 + R() * 0.24), 9 * u, 2);
      }
      for (j = 0; j < 2; j++) {
        var rb = q * (0.34 + j * 0.24), px = null, py = null;
        for (i = 0; i <= 18; i++) {
          var b = i / 18 * TAU, r = rb * (0.9 + R() * 0.2), nx = Math.cos(b) * r, ny = Math.sin(b) * r;
          if (px !== null && R() < 0.72) traco(px, py, nx, ny, (5 - j * 1.5) * u);
          px = nx; py = ny;
        }
      }
    });
    celula(2, function () {
      var px = -q * 0.97, py = 0, k, n = 24;
      for (k = 0; k < n; k++) {
        var f = Math.sin((k + 1) / (n + 1) * Math.PI);
        var nx = px + (q * 1.92) / n, ny = lim(py + (R() - 0.5) * q * 0.24, -q * 0.3, q * 0.3);
        traco(px, py, nx, ny, (4 + 12 * f) * u);
        if (R() < 0.6) ramo(nx, ny, (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.5), q * (0.2 + R() * 0.26), 5 * u, 1);
        px = nx; py = ny;
      }
    });
    celula(3, function () {
      mancha(q * 0.98, '255,0,0', [[0, 0], [0.62, 0], [0.80, 0.35], [0.90, 1], [0.95, 0.3], [1, 0]]);
      mancha(q * 0.98, '0,255,0', [[0, 0], [0.5, 0], [0.8, 0.35], [1, 0]]);
      for (var i = 0; i < 26; i++) {
        var a = R() * TAU, r1 = q * (0.62 + R() * 0.1), r2 = q * (0.86 + R() * 0.08);
        linha(Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2, 3 * u, 'rgba(255,0,0,0.5)');
      }
    });
    guardado.chao[N] = c;
    return c;
  }

  // Pedra rachada repetível: R = fenda, G = placa, B = ondulação
  function dadosRachadura() {
    if (guardado.rachadura) return guardado.rachadura;
    var N = 128, d = new Uint8Array(N * N * 4), R = semente(1907), pts = [], i, x, y;
    for (i = 0; i < 22; i++) pts.push([R() * N, R() * N]);
    for (y = 0; y < N; y++) {
      for (x = 0; x < N; x++) {
        var d1 = 1e9, d2 = 1e9;
        for (i = 0; i < pts.length; i++) {
          var dx = Math.abs(x - pts[i][0]), dy = Math.abs(y - pts[i][1]);
          if (dx > N / 2) dx = N - dx;
          if (dy > N / 2) dy = N - dy;
          var dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd;
        }
        var ax = x / N * TAU, ay = y / N * TAU, o = (y * N + x) * 4;
        d[o] = Math.round(Math.pow(1 - lim((d2 - d1) / 6, 0, 1), 1.4) * 255);
        d[o + 1] = Math.round((1 - lim(d1 / 22, 0, 1)) * 255);
        d[o + 2] = Math.round(lim(0.5 + 0.25 * Math.sin(ax * 2 + Math.sin(ay * 3) * 1.3) + 0.25 * Math.sin(ay * 3 + Math.sin(ax) * 1.7), 0, 1) * 255);
        d[o + 3] = 255;
      }
    }
    guardado.rachadura = { n: N, dados: d };
    return guardado.rachadura;
  }

  // ------------------------------------------------------------
  // SHADERS
  // ------------------------------------------------------------
  var SPRITE_VS = [
    'attribute vec3 iPos; attribute vec4 iForma; attribute vec4 iCor; attribute vec3 iDir; attribute vec2 iExtra;',
    'varying vec2 vUv; varying vec4 vCor; varying float vAd;',
    'void main(){',
    '  vec4 mv = modelViewMatrix * vec4(iPos, 1.0);',
    '  vec2 ex = vec2(cos(iForma.z), sin(iForma.z));',
    '  if (dot(iDir, iDir) > 0.000001) {',
    '    vec2 d = (modelViewMatrix * vec4(iDir, 0.0)).xy; float l = length(d);',
    '    if (l > 0.0001) ex = d / l;',
    '  }',
    '  vec2 ey = vec2(-ex.y, ex.x);',
    '  mv.xy += ex * position.x * iForma.x + ey * position.y * iForma.y;',
    '  mv.z += iExtra.y;',
    '  gl_Position = projectionMatrix * mv;',
    '  vec2 l2 = mix(vec2(0.02), vec2(0.98), position.xy + 0.5);',
    '  float col = mod(iForma.w, 4.0); float lin = floor(iForma.w / 4.0 + 0.001);',
    '  vUv = vec2((col + l2.x) / 4.0, 1.0 - (lin + 1.0 - l2.y) / 2.0);',
    '  vCor = iCor; vAd = iExtra.x;',
    '}'
  ].join('\n');

  var SPRITE_FS = [
    'uniform sampler2D uMapa; uniform vec3 uClaro;',
    'varying vec2 vUv; varying vec4 vCor; varying float vAd;',
    'void main(){',
    '  float m = texture2D(uMapa, vUv).r;',
    '  float a = m * vCor.a;',
    '  if (a < 0.004) discard;',
    '  vec3 c = mix(vCor.rgb, uClaro, smoothstep(0.6, 1.0, m) * vAd * 0.8);',
    '  gl_FragColor = vec4(c * a, a * (1.0 - vAd));',
    '}'
  ].join('\n');

  var CHAO_VS = [
    'attribute vec3 iPos; attribute vec4 iForma; attribute vec3 iAnim;',
    'varying vec2 vUv; varying vec2 vL; varying vec3 vAnim; varying float vCel;',
    'void main(){',
    '  float c = cos(iForma.z), s = sin(iForma.z);',
    '  vec2 p = position.xy * iForma.xy;',
    '  vec3 w = vec3(iPos.x + p.x * c - p.y * s, iPos.y, iPos.z + p.x * s + p.y * c);',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(w, 1.0);',
    '  vL = position.xy + 0.5; vAnim = iAnim; vCel = iForma.w;',
    '  vec2 l2 = mix(vec2(0.004), vec2(0.996), vL);',
    '  float col = mod(iForma.w, 2.0); float lin = floor(iForma.w / 2.0 + 0.001);',
    '  vUv = vec2((col + l2.x) / 2.0, 1.0 - (lin + 1.0 - l2.y) / 2.0);',
    '}'
  ].join('\n');

  var CHAO_FS = [
    'uniform sampler2D uMapa; uniform vec3 uOuro; uniform vec3 uClaro; uniform vec3 uEscuro; uniform float uTempo;',
    'varying vec2 vUv; varying vec2 vL; varying vec3 vAnim; varying float vCel;',
    'void main(){',
    '  vec4 t = texture2D(uMapa, vUv);',
    '  vec2 q = vL * 2.0 - 1.0; float raio = length(q);',
    '  float reta = step(1.5, vCel) * step(vCel, 2.5);',
    '  float prog = mix(raio, vL.x, reta);',
    '  float bR = 1.0 - smoothstep(0.86, 1.0, raio);',
    '  float bL = (1.0 - smoothstep(0.75, 1.0, abs(q.y))) * (1.0 - smoothstep(0.92, 1.0, vL.x));',
    '  float borda = mix(bR, bL, reta);',
    '  float rev = 1.0 - smoothstep(vAnim.x - 0.10, vAnim.x, prog);',
    '  float frente = rev * smoothstep(vAnim.x - 0.30, vAnim.x - 0.05, prog);',
    '  float pulso = 0.78 + 0.22 * sin(prog * 16.0 - uTempo * 7.0);',
    '  float ouro = t.r * borda * rev * vAnim.y * (pulso + frente * 0.8);',
    '  float esc = clamp(t.g * borda * rev * vAnim.z, 0.0, 0.85);',
    '  if (ouro + esc < 0.006) discard;',
    '  vec3 cor = mix(uOuro, uClaro, smoothstep(0.55, 1.1, ouro)) * ouro;',
    '  gl_FragColor = vec4(cor + uEscuro * esc * (1.0 - clamp(ouro, 0.0, 1.0)), esc);',
    '}'
  ].join('\n');

  var PEDRA_VS = [
    'attribute vec4 iPos; attribute vec4 iEixo; attribute vec2 iPedra;',
    'varying vec3 vN; varying vec3 vP; varying vec2 vPedra;',
    'vec3 gira(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c); }',
    'void main(){',
    '  vec3 e = vec3(0.7 + 0.6 * fract(iPedra.y * 7.13), 0.75 + 0.7 * fract(iPedra.y * 3.71), 0.7 + 0.6 * fract(iPedra.y * 5.37));',
    '  vec3 p = gira(position * e, iEixo.xyz, iEixo.w) * iPos.w + iPos.xyz;',
    '  vN = gira(normal, iEixo.xyz, iEixo.w); vP = position; vPedra = iPedra;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
    '}'
  ].join('\n');

  var PEDRA_FS = [
    'uniform sampler2D uRuido; uniform vec3 uOuro; uniform vec3 uClaro; uniform vec3 uPedra;',
    'varying vec3 vN; varying vec3 vP; varying vec2 vPedra;',
    'void main(){',
    '  float luz = 0.42 + 0.58 * max(dot(normalize(vN), normalize(vec3(0.35, 0.85, 0.5))), 0.0);',
    '  float r = texture2D(uRuido, vP.xy * 0.22 + vec2(vP.z * 0.17 + vPedra.y)).r;',
    '  float v = smoothstep(0.35, 0.9, r);',
    '  vec3 c = uPedra * luz * (1.0 - v * 0.5);',
    '  c += mix(uOuro, uClaro, v * 0.5) * v * vPedra.x;',
    '  gl_FragColor = vec4(c, 1.0);',
    '}'
  ].join('\n');

  var FITA_VS = [
    'attribute vec3 aDado; varying vec3 vDado;',
    'void main(){ vDado = aDado; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'
  ].join('\n');

  var FITA_FS = [
    'uniform vec3 uOuro; uniform vec3 uClaro; varying vec3 vDado;',
    'void main(){',
    '  float u = vDado.x, v = vDado.y;',
    '  float corpo = smoothstep(0.0, 0.18, v) * (1.0 - smoothstep(0.82, 1.0, v));',
    '  float garras = pow(abs(sin(v * 12.5664)), 5.0);',
    '  float a = corpo * vDado.z * smoothstep(0.0, 0.35, u) * (0.34 + 0.5 * garras);',
    '  if (a < 0.004) discard;',
    '  vec3 c = mix(uOuro, uClaro, garras * 0.75 * u);',
    '  gl_FragColor = vec4(c * a * 1.15, a * 0.55);',
    '}'
  ].join('\n');

  var JORRO_VS = [
    'uniform vec3 uIni; uniform vec3 uFim; uniform float uRaio; uniform float uTempo;',
    'varying vec2 vUv; varying vec3 vN; varying vec3 vV;',
    'void main(){',
    '  float s = position.x;',
    '  vec3 d = uFim - uIni; vec3 e = d / max(length(d), 0.001);',
    '  vec3 lado = normalize(cross(e, vec3(0.0, 1.0, 0.001))); vec3 cima = cross(lado, e);',
    '  float ponta = max(s - 0.72, 0.0) / 0.28;',
    '  float perfil = (pow(max(s, 0.0001), 0.75) * 0.9 + 0.1) * sqrt(max(1.0 - ponta * ponta, 0.0));',
    '  float onda = 1.0 + 0.10 * sin(position.y * 3.0 + s * 18.0 - uTempo * 26.0) * (1.0 - s);',
    '  vec3 n = cima * position.y + lado * position.z;',
    '  vec4 mv = modelViewMatrix * vec4(uIni + d * s + n * uRaio * perfil * onda, 1.0);',
    '  vN = normalMatrix * n; vV = -mv.xyz; vUv = uv;',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var JORRO_FS = [
    'uniform sampler2D uRuido; uniform vec3 uOuro; uniform vec3 uClaro; uniform float uTempo; uniform float uForca; uniform float uComp;',
    'varying vec2 vUv; varying vec3 vN; varying vec3 vV;',
    'void main(){',
    '  float r = texture2D(uRuido, vec2(vUv.x * uComp * 0.6 - uTempo * 1.6, vUv.y * 2.0)).r;',
    '  float o = texture2D(uRuido, vec2(vUv.x * uComp * 0.35 - uTempo * 2.3, vUv.y)).b;',
    '  float f = abs(dot(normalize(vN), normalize(vV)));',
    '  float veio = smoothstep(0.35, 0.95, r);',
    '  float corpo = smoothstep(0.05, 0.75, f) * (0.30 + 0.45 * o);',
    '  float a = (corpo + veio * 0.75 * f) * smoothstep(0.0, 0.45, vUv.x) * uForca;',
    '  if (a < 0.004) discard;',
    '  vec3 c = mix(uOuro, uClaro, clamp(veio * 0.7 + vUv.x * vUv.x * vUv.x * 0.5, 0.0, 1.0));',
    '  gl_FragColor = vec4(c * a, clamp(a * 0.42, 0.0, 1.0));',
    '}'
  ].join('\n');

  var ESFERA_VS = [
    'uniform vec3 uCentro; uniform float uRaio;',
    'varying vec2 vUv; varying vec3 vN; varying vec3 vV;',
    'void main(){',
    '  vec4 mv = modelViewMatrix * vec4(uCentro + position * uRaio, 1.0);',
    '  vN = normalMatrix * position; vV = -mv.xyz; vUv = uv;',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var ESFERA_FS = [
    'uniform sampler2D uRuido; uniform vec3 uOuro; uniform vec3 uClaro; uniform float uTempo; uniform float uForca; uniform float uDiss;',
    'varying vec2 vUv; varying vec3 vN; varying vec3 vV;',
    'void main(){',
    '  vec4 t = texture2D(uRuido, vec2(vUv.x * 4.0, vUv.y * 2.0 + uTempo * 0.05));',
    '  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));',
    '  float veio = smoothstep(0.30, 0.90, t.r);',
    '  float corte = smoothstep(uDiss - 0.08, uDiss + 0.08, t.g);',
    '  float a = (veio + pow(f, 2.5) * 0.8 + 0.08) * corte * uForca;',
    '  if (a < 0.004) discard;',
    '  vec3 c = mix(uOuro, uClaro, clamp(veio * 0.6 + f * 0.2, 0.0, 1.0));',
    '  gl_FragColor = vec4(c * a, clamp(a * 0.25, 0.0, 1.0));',
    '}'
  ].join('\n');

  // ------------------------------------------------------------
  // VEIOS DO MODELO: soma brilho só onde a textura já é dourada.
  // Não troca material, textura, malha nem pose. É reversível.
  // ------------------------------------------------------------
  var registrosVeio = [];

  function registrarMaterial(m) {
    var i;
    for (i = 0; i < registrosVeio.length; i++) if (registrosVeio[i].m === m) return registrosVeio[i];
    var tem = Object.prototype.hasOwnProperty;
    var chaveAntiga = '';
    try { chaveAntiga = m.customProgramCacheKey ? String(m.customProgramCacheKey()) : ''; } catch (e) { chaveAntiga = ''; }
    var r = {
      m: m, donos: [],
      uV: { value: 0 }, uT: { value: 0 },
      compAntes: m.onBeforeCompile, compProprio: tem.call(m, 'onBeforeCompile'),
      chaveAntes: m.customProgramCacheKey, chavePropria: tem.call(m, 'customProgramCacheKey')
    };
    var A = AJUSTE_VISUAL;
    var trecho = [
      '#include <dithering_fragment>',
      '{',
      '  float gdSat = (diffuseColor.r - diffuseColor.b) / max(diffuseColor.r, 0.001);',
      '  float gdM = smoothstep(' + A.veioSatMin.toFixed(3) + ', ' + A.veioSatMax.toFixed(3) + ', gdSat)',
      '            * smoothstep(' + A.veioLuzMin.toFixed(3) + ', ' + A.veioLuzMax.toFixed(3) + ', diffuseColor.r);',
      '  float gdP = 0.8 + 0.2 * sin(gl_FragCoord.y * 0.018 - uGdTempo * 3.0);',
      '  gl_FragColor.rgb += vec3(1.0, 0.70, 0.16) * gdM * gdP * uGdVeio;',
      '}'
    ].join('\n');
    m.onBeforeCompile = function (shader, renderer) {
      if (r.compAntes) r.compAntes.call(m, shader, renderer);
      var fs = shader.fragmentShader;
      if (fs.indexOf('#include <dithering_fragment>') < 0 || fs.indexOf('diffuseColor') < 0) return;
      shader.uniforms.uGdVeio = r.uV;
      shader.uniforms.uGdTempo = r.uT;
      shader.fragmentShader = 'uniform float uGdVeio;\nuniform float uGdTempo;\n' +
        fs.replace('#include <dithering_fragment>', trecho);
    };
    m.customProgramCacheKey = function () { return chaveAntiga + '|gdVeios1'; };
    m.needsUpdate = true;
    registrosVeio.push(r);
    return r;
  }

  function ligarVeios(raiz, dono) {
    var lista = [];
    raiz.traverse(function (o) {
      if (!o.isMesh || !o.material) return;
      var ms = Array.isArray(o.material) ? o.material : [o.material], i;
      for (i = 0; i < ms.length; i++) {
        if (!ms[i] || ms[i].isShaderMaterial || ms[i].isRawShaderMaterial) continue;
        var r = registrarMaterial(ms[i]);
        if (lista.indexOf(r) < 0) { r.donos.push({ id: dono, v: 0 }); lista.push(r); }
      }
    });
    return lista;
  }

  function valorVeios(lista, dono, v, tempo) {
    for (var i = 0; i < lista.length; i++) {
      var r = lista[i], maior = 0, k;
      for (k = 0; k < r.donos.length; k++) {
        if (r.donos[k].id === dono) r.donos[k].v = v;
        if (r.donos[k].v > maior) maior = r.donos[k].v;
      }
      r.uV.value = maior;
      r.uT.value = tempo;
    }
  }

  function soltarVeios(lista, dono) {
    for (var i = 0; i < lista.length; i++) {
      var r = lista[i];
      r.donos = r.donos.filter(function (d) { return d.id !== dono; });
      if (r.donos.length) continue;
      if (r.compProprio) r.m.onBeforeCompile = r.compAntes; else delete r.m.onBeforeCompile;
      if (r.chavePropria) r.m.customProgramCacheKey = r.chaveAntes; else delete r.m.customProgramCacheKey;
      r.m.needsUpdate = true;
      var p = registrosVeio.indexOf(r);
      if (p >= 0) registrosVeio.splice(p, 1);
    }
    lista.length = 0;
  }

  // ------------------------------------------------------------
  // MONTAGEM DA CAMADA
  // ------------------------------------------------------------
  function montar(o) {
    var THREE = o.THREE || global.THREE;
    if (!THREE || !o.scene) throw new Error('faltou THREE ou scene em criar()');

    var AJ = AJUSTE_VISUAL;
    var idCamada = {};
    var auto = !NIVEIS[o.qualidade];
    var nivel = auto ? 'media' : o.qualidade;
    var fator = NIVEIS[nivel].fator;
    var MAXS = NIVEIS.alta.sprites + 24, MAXC = NIVEIS.alta.chao, MAXP = NIVEIS.alta.pedras;
    var descartaveis = [];
    var grupo = new THREE.Group();
    grupo.name = 'guardiao-duat-vfx';

    // ---------- ajudantes de Three ----------
    function atr(geo, nome, a) { if (geo.setAttribute) geo.setAttribute(nome, a); else geo.addAttribute(nome, a); return a; }
    function dinamico(a) { if (a.setUsage && THREE.DynamicDrawUsage) a.setUsage(THREE.DynamicDrawUsage); return a; }
    function inst(geo, nome, n, itens) {
      return atr(geo, nome, dinamico(new THREE.InstancedBufferAttribute(new Float32Array(n * itens), itens)));
    }
    function contar(malha, n) {
      if (malha.geometry.instanceCount !== undefined) malha.geometry.instanceCount = n;
      else malha.geometry.maxInstancedCount = n;
      malha.visible = n > 0;
    }
    function v3(c) { return new THREE.Vector3(c[0], c[1], c[2]); }
    function material(vs, fs, uni, solido) {
      var cfg = { vertexShader: vs, fragmentShader: fs, uniforms: uni, side: THREE.DoubleSide };
      if (!solido) {
        cfg.transparent = true; cfg.depthWrite = false;
        cfg.blending = THREE.CustomBlending; cfg.blendEquation = THREE.AddEquation;
        cfg.blendSrc = THREE.OneFactor; cfg.blendDst = THREE.OneMinusSrcAlphaFactor;
      }
      var m = new THREE.ShaderMaterial(cfg);
      m.toneMapped = false;
      descartaveis.push(m);
      return m;
    }
    function malha(geo, mat, ordem) {
      var m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false; m.renderOrder = ordem; m.visible = false;
      m.castShadow = false; m.receiveShadow = false;
      descartaveis.push(geo);
      grupo.add(m);
      return m;
    }
    function textura(tela) {
      var t = new THREE.CanvasTexture(tela);
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = true; t.needsUpdate = true;
      descartaveis.push(t);
      return t;
    }
    function quadrado() {
      var g = new THREE.InstancedBufferGeometry();
      atr(g, 'position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1));
      return g;
    }

    // ---------- texturas ----------
    var texS = textura(telaSprites());
    var texC = textura(telaChao(NIVEIS[nivel].tela));
    var dr = dadosRachadura();
    var texR = new THREE.DataTexture(dr.dados, dr.n, dr.n, THREE.RGBAFormat);
    texR.wrapS = texR.wrapT = THREE.RepeatWrapping;
    texR.minFilter = THREE.LinearMipmapLinearFilter; texR.magFilter = THREE.LinearFilter;
    texR.generateMipmaps = true; texR.needsUpdate = true;
    descartaveis.push(texR);

    var uTempo = { value: 0 }, uOuro = { value: v3(OURO) }, uClaro = { value: v3(CLARO) };

    // ---------- 1 draw call: partículas ----------
    var gS = quadrado();
    var sPos = inst(gS, 'iPos', MAXS, 3), sForma = inst(gS, 'iForma', MAXS, 4), sCor = inst(gS, 'iCor', MAXS, 4);
    var sDir = inst(gS, 'iDir', MAXS, 3), sExtra = inst(gS, 'iExtra', MAXS, 2);
    var mS = malha(gS, material(SPRITE_VS, SPRITE_FS, { uMapa: { value: texS }, uClaro: uClaro }), 10);

    // ---------- 1 draw call: rachaduras, crateras e ondas ----------
    var gC = quadrado();
    var cPos = inst(gC, 'iPos', MAXC, 3), cForma = inst(gC, 'iForma', MAXC, 4), cAnim = inst(gC, 'iAnim', MAXC, 3);
    var matC = material(CHAO_VS, CHAO_FS, { uMapa: { value: texC }, uOuro: uOuro, uClaro: uClaro, uEscuro: { value: v3(ESCURO) }, uTempo: uTempo });
    matC.polygonOffset = true; matC.polygonOffsetFactor = -2; matC.polygonOffsetUnits = -2;
    var mC = malha(gC, matC, 2);

    // ---------- 1 draw call: pedras 3D ----------
    var gP = (function () {
      var t = 1.618, R = semente(331), i, k;
      var V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
      var I = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8,
        3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
      for (i = 0; i < V.length; i++) {
        var f = (0.72 + R() * 0.5) / 1.9;
        V[i] = [V[i][0] * f, V[i][1] * f, V[i][2] * f];
      }
      var pos = new Float32Array(I.length * 3), nor = new Float32Array(I.length * 3);
      for (i = 0; i < I.length; i += 3) {
        var a = V[I[i]], b = V[I[i + 1]], c = V[I[i + 2]];
        var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
        var nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
        var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, tri = [a, b, c];
        for (k = 0; k < 3; k++) {
          pos.set(tri[k], (i + k) * 3);
          nor[(i + k) * 3] = nx / l; nor[(i + k) * 3 + 1] = ny / l; nor[(i + k) * 3 + 2] = nz / l;
        }
      }
      var g = new THREE.InstancedBufferGeometry();
      atr(g, 'position', new THREE.BufferAttribute(pos, 3));
      atr(g, 'normal', new THREE.BufferAttribute(nor, 3));
      return g;
    })();
    var pPos = inst(gP, 'iPos', MAXP, 4), pEixo = inst(gP, 'iEixo', MAXP, 4), pPedra = inst(gP, 'iPedra', MAXP, 2);
    var mP = malha(gP, material(PEDRA_VS, PEDRA_FS, { uRuido: { value: texR }, uOuro: uOuro, uClaro: uClaro, uPedra: { value: v3(PEDRA) } }, true), 0);

    // ---------- 1 draw call: arco das garras (2 fitas) ----------
    var NPT = 14, SUB = 3, NC = (NPT - 1) * SUB + 1;
    var gF = new THREE.BufferGeometry();
    var fPos = atr(gF, 'position', dinamico(new THREE.BufferAttribute(new Float32Array(NC * 2 * 2 * 3), 3)));
    var fDado = atr(gF, 'aDado', dinamico(new THREE.BufferAttribute(new Float32Array(NC * 2 * 2 * 3), 3)));
    (function () {
      var idx = [], f, c;
      for (f = 0; f < 2; f++) for (c = 0; c < NC - 1; c++) {
        var b = (f * NC + c) * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
      gF.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1));
    })();
    var mF = malha(gF, material(FITA_VS, FITA_FS, { uOuro: uOuro, uClaro: uClaro }), 9);

    // ---------- só nos especiais: rajada / onda ----------
    var gJ = (function () {
      var A = 16, B = 14, p = [], u = [], idx = [], i, k;
      for (i = 0; i <= A; i++) for (k = 0; k <= B; k++) {
        var a = k / B * TAU;
        p.push(i / A, Math.cos(a), Math.sin(a)); u.push(i / A, k / B);
      }
      for (i = 0; i < A; i++) for (k = 0; k < B; k++) {
        var q = i * (B + 1) + k;
        idx.push(q, q + 1, q + B + 1, q + 1, q + B + 2, q + B + 1);
      }
      var g = new THREE.BufferGeometry();
      atr(g, 'position', new THREE.BufferAttribute(new Float32Array(p), 3));
      atr(g, 'uv', new THREE.BufferAttribute(new Float32Array(u), 2));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1));
      return g;
    })();
    var uJ = { uIni: { value: new THREE.Vector3() }, uFim: { value: new THREE.Vector3() }, uRaio: { value: 0.4 }, uForca: { value: 0 }, uComp: { value: 1 }, uTempo: uTempo, uRuido: { value: texR }, uOuro: uOuro, uClaro: uClaro };
    var mJ = malha(gJ, material(JORRO_VS, JORRO_FS, uJ), 8);

    // ---------- só no Core Guard e no Collapse: casca do núcleo ----------
    var uE = { uCentro: { value: new THREE.Vector3() }, uRaio: { value: 0.3 }, uForca: { value: 0 }, uDiss: { value: -0.1 }, uTempo: uTempo, uRuido: { value: texR }, uOuro: uOuro, uClaro: uClaro };
    var mE = malha(new THREE.SphereGeometry(1, 24, 16), material(ESFERA_VS, ESFERA_FS, uE), 7);

    // ---------- piscinas (nada é alocado durante a luta) ----------
    function piscina(n) {
      var v = [], i;
      for (i = 0; i < n; i++) v.push({ viva: false, id: i });
      return { v: v, cur: 0, lim: n };
    }
    var PS = piscina(NIVEIS.alta.sprites), PC = piscina(MAXC), PP = piscina(MAXP);
    function aplicarNivel() {
      var n = NIVEIS[nivel];
      fator = n.fator; PS.lim = n.sprites; PC.lim = n.chao; PP.lim = n.pedras;
    }
    aplicarNivel();
    function pegar(p) {
      var i, k;
      for (i = 0; i < p.lim; i++) {
        k = (p.cur + i) % p.lim;
        if (!p.v[k].viva) { p.cur = (k + 1) % p.lim; return p.v[k]; }
      }
      k = p.cur % p.lim;
      p.cur = (k + 1) % p.lim;
      return p.v[k];
    }
    function esvaziar(p) { for (var i = 0; i < p.v.length; i++) p.v[i].viva = false; }

    // ---------- ossos (só leitura) ----------
    var NOMES_OSSO = {
      peito: ['spine_03', 'spine03', 'spine_3', 'chest', 'upperchest', 'spine2'],
      cabeca: ['head'],
      maoR: ['hand_r', 'handr', 'righthand', 'r_hand', 'hand.r'],
      maoL: ['hand_l', 'handl', 'lefthand', 'l_hand', 'hand.l'],
      peR: ['foot_r', 'footr', 'rightfoot', 'r_foot', 'foot.r'],
      peL: ['foot_l', 'footl', 'leftfoot', 'l_foot', 'foot.l'],
      asaL: ['wing_l'], asaR: ['wing_r']
    };
    var ossos = {};
    (function () {
      var porNome = {}, k, i;
      if (o.modelo && o.modelo.traverse) o.modelo.traverse(function (n) {
        var nm = String(n.name || '').toLowerCase().replace(/^.*[:|]/, '');
        if (nm && !porNome[nm]) porNome[nm] = n;
      });
      for (k in NOMES_OSSO) {
        var dado = o.ossos && o.ossos[k];
        if (dado && dado.isObject3D) { ossos[k] = dado; continue; }
        if (typeof dado === 'string' && porNome[dado.toLowerCase()]) { ossos[k] = porNome[dado.toLowerCase()]; continue; }
        for (i = 0; i < NOMES_OSSO[k].length; i++) {
          if (porNome[NOMES_OSSO[k][i]]) { ossos[k] = porNome[NOMES_OSSO[k][i]]; break; }
        }
      }
    })();

    // ---------- estado lido do jogo ----------
    var eixo = (o.eixo && o.eixo.length === 2) ? o.eixo : [1, 0];
    var E = {
      x: 0, y: 0, z: 0, fx: eixo[0], fz: eixo[1], chao: num(o.chaoY) ? o.chaoY : 0, vida: 1,
      defendendo: false, ko: false, vitoria: false, temOp: false, ox: 0, oy: 0, oz: 0,
      tGolpe: null, tEntrada: null, proj: null
    };
    var tempo = 0, nS = 0;
    var g = null, ent = null, J = null, boom = null, agenda = [], acum = {};
    var nucleo = 0.22, veio = 0.16, forcaNucleo = null, forcaVeio = null, usouEsfera = false;
    var koFeito = false, vitoriaT = -1, passivaLigada = false, conferirPe = 0;
    var mediaDt = 1 / 60, tempoPesado = 0;
    var P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), PN = new THREE.Vector3(), CAM = new THREE.Vector3();

    function mundo(obj, v) {
      if (obj.updateWorldMatrix) obj.updateWorldMatrix(true, false);
      return v.setFromMatrixPosition(obj.matrixWorld);
    }
    function relativo(v, frente, alt, lado) {
      return v.set(E.x + E.fx * frente - E.fz * lado, E.y + alt, E.z + E.fz * frente + E.fx * lado);
    }
    function ponto(nome, v) {
      if (ossos[nome]) return mundo(ossos[nome], v);
      switch (nome) {
        case 'peito': return relativo(v, 0.08, AJ.peitoY, 0);
        case 'cabeca': return relativo(v, 0.10, AJ.bocaY, 0);
        case 'maoR': return relativo(v, 0.75, 1.45, 0.4);
        case 'maoL': return relativo(v, 0.70, 1.45, -0.4);
        case 'peR': return relativo(v, 0.25, 0.1, 0.3);
        case 'peL': return relativo(v, -0.2, 0.1, -0.3);
        case 'asaL': return relativo(v, -0.35, 2.3, -0.5);
        case 'asaR': return relativo(v, -0.35, 2.3, 0.5);
      }
      return relativo(v, 0, 1.5, 0);
    }
    function pontoNucleo(v) {
      if (o.nucleo && o.nucleo.isObject3D) return mundo(o.nucleo, v);
      ponto('peito', v);
      v.x += E.fx * AJ.nucleoFrente; v.z += E.fz * AJ.nucleoFrente;
      return v;
    }
    function pontoBoca(v) {
      ponto('cabeca', v);
      v.x += E.fx * AJ.bocaFrente; v.z += E.fz * AJ.bocaFrente;
      return v;
    }
    // Trajeto de reserva da garra quando o osso não é encontrado
    var ARCOS = {
      leve: [0.55, 2.95, 1.75, 0.35, 0.55], medio: [0.20, 1.95, 2.00, 1.75, 0], pesado: [0.50, 3.10, 1.70, 0.10, 0.60],
      baixo: [0.30, 0.50, 1.95, 0.22, 0], aereo: [0.40, 2.20, 1.30, 0.50, 0.40], chute: [0.20, 1.20, 1.40, 0.05, 0.30],
      executorsGrasp: [0.40, 2.30, 1.60, 0.15, 0.50], agarrao: [0.40, 1.40, 1.30, 1.90, 0]
    };
    function pontoGolpe(nome, k, v) {
      if (ossos[nome] || !g || !ARCOS[g.nome]) return ponto(nome, v);
      var a = ARCOS[g.nome];
      k = suave(k);
      return relativo(v, mix(a[0], a[2], k) + Math.sin(k * Math.PI) * a[4], mix(a[1], a[3], k), nome === 'maoL' ? -0.35 : 0.2);
    }

    // ---------- emissores ----------
    function qtd(n) { n *= fator; var i = Math.floor(n); return i + (Math.random() < n - i ? 1 : 0); }
    function taxa(id, porSeg, dt) {
      var v = (acum[id] || 0) + porSeg * fator * dt, n = Math.floor(v);
      acum[id] = v - n;
      return n;
    }
    function part(x, y, z, cel, vida) {
      var p = pegar(PS);
      p.viva = true; p.t = 0; p.vida = vida; p.x = x; p.y = y; p.z = z; p.vx = p.vy = p.vz = 0;
      p.g = 0; p.arr = 0; p.w0 = p.w1 = p.h0 = p.h1 = 0.2; p.rot = 0; p.vr = 0; p.cel = cel;
      p.cor = OURO; p.a = 1; p.ad = 1; p.al = false; p.vies = 0; p.chao = false;
      return p;
    }
    function faisca(x, y, z, vx, vy, vz) {
      var p = part(x, y, z, 1, rnd(0.16, 0.38));
      p.vx = vx; p.vy = vy; p.vz = vz; p.g = -9; p.arr = 1.6;
      p.w0 = rnd(0.16, 0.34); p.w1 = 0.04; p.h0 = rnd(0.028, 0.055); p.h1 = 0.008;
      p.al = true; p.chao = true; p.cor = Math.random() < 0.35 ? CLARO : OURO;
      return p;
    }
    function faiscas(x, y, z, n, f, dx, dy, dz, abre) {
      for (n = qtd(n); n > 0; n--) {
        var v = f * rnd(0.45, 1.15);
        faisca(x, y, z, (dx + rnd(-abre, abre)) * v, (dy + rnd(-abre, abre)) * v, (dz + rnd(-abre, abre) * 0.7) * v);
      }
    }
    function poeira(x, y, z, n, f, tam, dx, dz) {
      dx = dx || 0; dz = dz || 0;
      for (n = qtd(n); n > 0; n--) {
        var a = rnd(0, TAU), v = f * rnd(0.3, 1), p = part(x + Math.cos(a) * tam * 0.6, y, z + Math.sin(a) * tam * 0.6, Math.random() < 0.6 ? 2 : 7, rnd(0.32, 0.62));
        p.vx = Math.cos(a) * v + dx; p.vz = Math.sin(a) * v * 0.7 + dz; p.vy = rnd(0.15, 0.7) * f * 0.7;
        p.arr = 3.2; p.w0 = p.h0 = tam * rnd(0.7, 1.1); p.w1 = p.h1 = tam * rnd(1.9, 2.9);
        p.rot = rnd(0, TAU); p.vr = rnd(-0.8, 0.8); p.cor = POEIRA; p.a = rnd(0.24, 0.40); p.ad = 0;
      }
    }
    function clarao(x, y, z, tam, vida, vies) {
      var p = part(x, y, z, 5, vida);
      p.w0 = p.h0 = tam * 0.55; p.w1 = p.h1 = tam * 1.25; p.rot = rnd(0, TAU); p.a = 0.95; p.vies = vies || 0.15;
      p = part(x, y, z, 0, vida * 1.3);
      p.w0 = p.h0 = tam * 0.9; p.w1 = p.h1 = tam * 1.5; p.a = 0.45; p.vies = vies || 0.1;
    }
    function rachaNoAr(x, y, z, tam, vida) {
      var p = part(x, y, z, 6, vida);
      p.w0 = p.h0 = tam * 0.6; p.w1 = p.h1 = tam * 1.15; p.rot = rnd(0, TAU); p.vies = 0.18;
    }
    function anelNoAr(x, y, z, tam, vida) {
      var p = part(x, y, z, 4, vida);
      p.w0 = p.h0 = tam * 0.25; p.w1 = p.h1 = tam; p.a = 0.75; p.vies = 0.1;
    }
    function marcaBase(x, z, cel, rot, vida) {
      var c = pegar(PC);
      c.viva = true; c.t = 0; c.vida = vida; c.x = x; c.z = z; c.cel = cel; c.rot = rot;
      c.a0 = c.a1 = c.b0 = c.b1 = 1; c.calor = 1; c.esc = 0.8; c.cresce = 0; c.anel = false;
      return c;
    }
    function marca(x, z, tam, cel, vida, calor, cresce, esc) {
      var c = marcaBase(x, z, cel, rnd(0, TAU), vida);
      c.a0 = c.a1 = c.b0 = c.b1 = tam; c.calor = calor; c.cresce = cresce; c.esc = esc;
      return c;
    }
    function anelChao(x, z, t0, t1, vida, calor, atraso) {
      var c = marcaBase(x, z, 3, rnd(0, TAU), vida);
      c.a0 = c.b0 = t0; c.a1 = c.b1 = t1; c.calor = calor; c.esc = 0.35; c.anel = true; c.t = -(atraso || 0);
    }
    function fissura(x, z, ang, comp, larg, vida, calor, cresce, atraso) {
      var c = marcaBase(x + Math.cos(ang) * comp * 0.5, z + Math.sin(ang) * comp * 0.5, 2, ang, vida);
      c.a0 = c.a1 = comp; c.b0 = c.b1 = larg; c.calor = calor; c.cresce = cresce; c.t = -(atraso || 0);
    }
    function pedraBase(x, y, z, esc, vida, modo) {
      var p = pegar(PP), ex = rnd(-1, 1), ey = rnd(-1, 1), ez = rnd(-1, 1), l = Math.sqrt(ex * ex + ey * ey + ez * ez);
      if (l < 0.01) { ex = 1; ey = 0; ez = 0; l = 1; }
      p.viva = true; p.t = 0; p.vida = vida; p.modo = modo; p.x = x; p.y = y; p.z = z;
      p.vx = p.vy = p.vz = 0; p.esc = esc; p.ex = ex / l; p.ey = ey / l; p.ez = ez / l;
      p.ang = rnd(0, TAU); p.va = 0; p.calor = 0.9; p.sem = Math.random(); p.alt = 0.2; p.y0 = y;
      return p;
    }
    function lascas(x, y, z, n, f, tam) {
      for (n = qtd(n); n > 0; n--) {
        var a = rnd(0, TAU), v = f * rnd(0.4, 1.1), p = pedraBase(x, y, z, tam * rnd(0.6, 1.5), rnd(0.45, 0.85), 0);
        p.vx = Math.cos(a) * v; p.vz = Math.sin(a) * v * 0.7; p.vy = f * rnd(0.6, 1.4); p.va = rnd(-11, 11);
      }
    }
    function brota(x, z, esc, alt, vida, atraso) {
      var p = pedraBase(x, E.chao, z, esc, vida, 1);
      p.alt = alt; p.t = -(atraso || 0); p.va = rnd(-0.4, 0.4);
    }
    function impacto(x, z, f) {
      var c = E.chao;
      marca(x, z, 1.5 + f * 1.9, f > 0.75 ? 1 : 0, 0.55 + f * 0.55, 1.1, 0.10 + f * 0.06, 0.8);
      anelChao(x, z, 0.4, 1.6 + f * 2.2, 0.26 + f * 0.12, 0.9);
      poeira(x, c + 0.14, z, 5 + f * 8, 0.9 + f * 1.3, 0.22 + f * 0.20);
      faiscas(x, c + 0.1, z, 7 + f * 13, 3.0 + f * 2.2, 0, 0.9, 0, 0.75);
      lascas(x, c + 0.08, z, 3 + f * 7, 1.6 + f * 1.8, 0.05 + f * 0.05);
      clarao(x, c + 0.25, z, 0.7 + f * 1.0, 0.12);
    }
    function pancada(x, y, z, f) {
      clarao(x, y, z, 0.8 + f * 0.7, 0.11 + f * 0.03);
      rachaNoAr(x, y, z, 0.8 + f * 0.6, 0.17);
      anelNoAr(x, y, z, 0.9 + f * 0.9, 0.18);
      faiscas(x, y, z, 8 + f * 9, 3.4 + f * 1.8, E.fx * 0.8, 0.25, E.fz * 0.8, 0.75);
      lascas(x, y, z, 2 + f * 4, 1.5 + f, 0.045 + f * 0.02);
      poeira(x, y, z, 2 + f * 3, 0.8, 0.22);
    }
    function sugar(cx, cy, cz, n, r0, r1) {
      for (; n > 0; n--) {
        var a = rnd(0, TAU), b = rnd(-0.5, 1), r = rnd(r0, r1), cb = Math.sqrt(Math.max(0, 1 - b * b));
        var dx = Math.cos(a) * cb, dz = Math.sin(a) * cb, v = rnd(0.24, 0.40);
        var p = part(cx + dx * r, Math.max(E.chao + 0.05, cy + b * r), cz + dz * r, 1, v);
        p.vx = (cx - p.x) / v * 0.95; p.vy = (cy - p.y) / v * 0.95; p.vz = (cz - p.z) / v * 0.95;
        p.al = true; p.w0 = 0.30; p.w1 = 0.10; p.h0 = 0.045; p.h1 = 0.015;
      }
    }

    // ---------- fitas das garras ----------
    function novaFita() {
      var a = [], i;
      for (i = 0; i < NPT; i++) a.push({ x: 0, y: 0, z: 0, t: 9 });
      return { p: a, n: 0, larg: 0.2 };
    }
    var FITAS = [novaFita(), novaFita()];
    function apagarFitas() { FITAS[0].n = 0; FITAS[1].n = 0; }
    function riscar(i, v, larg) {
      var f = FITAS[i], k, q;
      f.larg = larg;
      if (f.n) {
        q = f.p[0];
        var dx = v.x - q.x, dy = v.y - q.y, dz = v.z - q.z;
        if (dx * dx + dy * dy + dz * dz < 0.0004) return;
      }
      q = f.p[NPT - 1];
      for (k = NPT - 1; k > 0; k--) f.p[k] = f.p[k - 1];
      f.p[0] = q; q.x = v.x; q.y = v.y; q.z = v.z; q.t = 0;
      f.n = Math.min(NPT, f.n + 1);
    }
    function catmull(a, b, c, d, t) {
      return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    }
    function simFitas(dt) {
      var algum = false, fi, c, P = fPos.array, D = fDado.array;
      if (o.camera && o.camera.matrixWorld) CAM.setFromMatrixPosition(o.camera.matrixWorld);
      else CAM.set(E.x, E.y + 1.5, E.z + 10);
      for (fi = 0; fi < 2; fi++) {
        var f = FITAS[fi], i;
        for (i = 0; i < f.n; i++) f.p[i].t += dt;
        while (f.n > 0 && f.p[f.n - 1].t > AJ.rastroS) f.n--;
        var segs = (f.n - 1) * SUB, valido = f.n >= 2, px = 0, py = 0, pz = 0, nx = 0, ny = 1, nz = 0;
        if (valido) algum = true;
        for (c = 0; c < NC; c++) {
          var x = 0, y = 0, z = 0, u = 0, al = 0;
          if (valido) {
            var s = Math.min(c, segs) / SUB, i0 = Math.min(Math.floor(s), f.n - 2), fr = s - i0;
            var a = f.p[Math.max(0, i0 - 1)], b = f.p[i0], d = f.p[i0 + 1], e = f.p[Math.min(f.n - 1, i0 + 2)];
            x = catmull(a.x, b.x, d.x, e.x, fr); y = catmull(a.y, b.y, d.y, e.y, fr); z = catmull(a.z, b.z, d.z, e.z, fr);
            u = lim(1 - mix(b.t, d.t, fr) / AJ.rastroS, 0, 1);
            al = c > segs ? 0 : 1;
            var tx, ty, tz;
            if (c === 0) { tx = f.p[0].x - f.p[1].x; ty = f.p[0].y - f.p[1].y; tz = f.p[0].z - f.p[1].z; }
            else { tx = px - x; ty = py - y; tz = pz - z; }
            var vx = CAM.x - x, vy = CAM.y - y, vz = CAM.z - z;
            var wx = ty * vz - tz * vy, wy = tz * vx - tx * vz, wz = tx * vy - ty * vx;
            var l = Math.sqrt(wx * wx + wy * wy + wz * wz);
            if (l > 1e-5) { nx = wx / l; ny = wy / l; nz = wz / l; }
            px = x; py = y; pz = z;
          }
          var w = f.larg * (0.35 + 0.65 * u), o1 = (fi * NC + c) * 6;
          P[o1] = x + nx * w; P[o1 + 1] = y + ny * w; P[o1 + 2] = z + nz * w;
          P[o1 + 3] = x - nx * w; P[o1 + 4] = y - ny * w; P[o1 + 5] = z - nz * w;
          D[o1] = u; D[o1 + 1] = 0; D[o1 + 2] = al;
          D[o1 + 3] = u; D[o1 + 4] = 1; D[o1 + 5] = al;
        }
      }
      mF.visible = algum;
      if (algum) { fPos.needsUpdate = true; fDado.needsUpdate = true; }
    }

    // ---------- simulação e envio ----------
    function escreve(x, y, z, w, h, rot, cel, cor, a, ad, dx, dy, dz, vies) {
      if (nS >= MAXS || a <= 0) return;
      var i = nS * 3, j = nS * 4, k = nS * 2;
      sPos.array[i] = x; sPos.array[i + 1] = y; sPos.array[i + 2] = z;
      sForma.array[j] = w; sForma.array[j + 1] = h; sForma.array[j + 2] = rot; sForma.array[j + 3] = cel;
      sCor.array[j] = cor[0]; sCor.array[j + 1] = cor[1]; sCor.array[j + 2] = cor[2]; sCor.array[j + 3] = a;
      sDir.array[i] = dx; sDir.array[i + 1] = dy; sDir.array[i + 2] = dz;
      sExtra.array[k] = ad; sExtra.array[k + 1] = vies;
      nS++;
    }
    function brilho(x, y, z, tam, cel, cor, a, vies, rot) {
      escreve(x, y, z, tam, tam, rot || 0, cel, cor, a, 1, 0, 0, 0, vies || 0);
    }
    function simSprites(dt) {
      for (var i = 0; i < PS.v.length; i++) {
        var p = PS.v[i];
        if (!p.viva) continue;
        p.t += dt;
        if (p.t >= p.vida) { p.viva = false; continue; }
        var f = Math.max(0, 1 - p.arr * dt);
        p.vx *= f; p.vy = p.vy * f + p.g * dt; p.vz *= f;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
        if (p.chao && p.y < E.chao + 0.02) { p.y = E.chao + 0.02; p.vy *= -0.28; p.vx *= 0.6; p.vz *= 0.6; }
        var k = p.t / p.vida, kt = 1 - (1 - k) * (1 - k);
        var a = p.ad > 0.5 ? p.a * (1 - k * k) : p.a * Math.min(1, k / 0.1) * (1 - k);
        escreve(p.x, p.y, p.z, mix(p.w0, p.w1, kt), mix(p.h0, p.h1, kt), p.rot, p.cel, p.cor, a, p.ad,
          p.al ? p.vx : 0, p.al ? p.vy : 0, p.al ? p.vz : 0, p.vies);
      }
    }
    function simChao(dt) {
      var n = 0;
      for (var i = 0; i < PC.v.length; i++) {
        var c = PC.v[i];
        if (!c.viva) continue;
        c.t += dt;
        if (c.t < 0) continue;
        if (c.t >= c.vida) { c.viva = false; continue; }
        var k = c.t / c.vida, kt = 1 - Math.pow(1 - k, 3), a = n * 3, b = n * 4;
        cPos.array[a] = c.x; cPos.array[a + 1] = E.chao + 0.015 + c.id * 0.0006; cPos.array[a + 2] = c.z;
        cForma.array[b] = mix(c.a0, c.a1, kt); cForma.array[b + 1] = mix(c.b0, c.b1, kt);
        cForma.array[b + 2] = c.rot; cForma.array[b + 3] = c.cel;
        cAnim.array[a] = c.cresce > 0 ? Math.min(1.4, c.t / c.cresce * 1.4) : 1.4;
        cAnim.array[a + 1] = c.calor * (c.anel ? 1 - k : (k < 0.4 ? 1 : 1 - (k - 0.4) / 0.6));
        cAnim.array[a + 2] = c.esc * (1 - suave((k - 0.65) / 0.35));
        n++;
      }
      contar(mC, n);
      if (n) { cPos.needsUpdate = true; cForma.needsUpdate = true; cAnim.needsUpdate = true; }
    }
    function simPedras(dt) {
      var n = 0;
      for (var i = 0; i < PP.v.length; i++) {
        var p = PP.v[i];
        if (!p.viva) continue;
        p.t += dt;
        if (p.t < 0) continue;
        if (p.t >= p.vida) { p.viva = false; continue; }
        var k = p.t / p.vida, esc = p.esc;
        p.ang += p.va * dt;
        if (p.modo === 1) {
          var sobe = Math.min(1, p.t / 0.10), desce = suave((k - 0.6) / 0.4);
          p.y = p.y0 + mix(-p.esc * 1.2, p.alt, 1 - (1 - sobe) * (1 - sobe)) - desce * (p.alt + p.esc * 1.4);
        } else if (p.modo === 2) {
          p.vy = Math.min(p.vy + 1.2 * dt, 0.9);
          p.y += p.vy * dt; p.x += p.vx * dt; p.z += p.vz * dt;
          esc *= Math.min(1, p.t / 0.2);
          if (k > 0.85) esc *= (1 - k) / 0.15;
        } else {
          p.vy -= 11 * dt;
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          if (p.y < E.chao + p.esc * 0.5 && p.vy < 0) {
            p.y = E.chao + p.esc * 0.5; p.vy *= -0.30; p.vx *= 0.5; p.vz *= 0.5; p.va *= 0.4;
          }
          if (k > 0.7) esc *= (1 - k) / 0.3;
        }
        var b = n * 4, a = n * 2;
        pPos.array[b] = p.x; pPos.array[b + 1] = p.y; pPos.array[b + 2] = p.z; pPos.array[b + 3] = esc;
        pEixo.array[b] = p.ex; pEixo.array[b + 1] = p.ey; pEixo.array[b + 2] = p.ez; pEixo.array[b + 3] = p.ang;
        pPedra.array[a] = p.calor * (1 - k * 0.7); pPedra.array[a + 1] = p.sem;
        n++;
      }
      contar(mP, n);
      if (n) { pPos.needsUpdate = true; pEixo.needsUpdate = true; pPedra.needsUpdate = true; }
    }
    function soltarFlutuantes(cx, cy, cz, f) {
      for (var i = 0; i < PP.v.length; i++) {
        var p = PP.v[i];
        if (!p.viva || p.modo !== 2) continue;
        var dx = p.x - cx, dy = p.y - cy, dz = p.z - cz, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        p.modo = 0; p.t = 0; p.vida = rnd(0.6, 1.0);
        p.vx = dx / l * f; p.vy = dy / l * f + f * 0.35; p.vz = dz / l * f * 0.7; p.va = rnd(-10, 10);
      }
    }
    function esfera(v, raio, forca, diss) {
      uE.uCentro.value.copy(v); uE.uRaio.value = raio; uE.uForca.value = forca; uE.uDiss.value = diss;
      usouEsfera = true;
    }

    // ---------- rajada do Golden Roar e onda do Core Guard ----------
    function lancarJorro(tipo, x, y, z, vel, alc, comp, raio) {
      J = { tipo: tipo, x: x, y: y, z: z, fx: E.fx, fz: E.fz, vel: vel, alc: alc, comp: comp, raio: raio,
        t: 0, t0: g ? g.t : 0, dono: g, s: 0, fim: false, some: 1, marco: 0 };
    }
    function encerrarJorro() { if (J && !J.fim) J.fim = true; }
    function simJorro(dt) {
      if (!J) { mJ.visible = false; return; }
      if (!J.fim) {
        J.t = (g && g === J.dono) ? Math.max(J.t, g.t - J.t0) : J.t + dt;
        J.s = J.vel * J.t;
        if (E.proj && num(E.proj.x)) {
          J.s = lim((E.proj.x - J.x) * J.fx + ((num(E.proj.z) ? E.proj.z : J.z) - J.z) * J.fz, 0, J.alc);
        }
        // trava de segurança: passou do tempo de viagem, morre
        if (J.s >= J.alc || J.t > J.alc / J.vel + 0.15) { J.s = Math.min(J.s, J.alc); J.fim = true; }
      }
      var roar = J.tipo === 'goldenRoar';
      var hx = J.x + J.fx * J.s, hz = J.z + J.fz * J.s;
      var hy = roar ? mix(J.y, E.chao + AJ.rajadaY, suave(J.s / 1.3)) : E.chao + 0.04;
      var c0 = Math.max(0, J.s - J.comp);
      var cy = roar ? mix(J.y, E.chao + AJ.rajadaY, suave(c0 / 1.3)) : E.chao + 0.04;
      if (J.fim) {
        if (J.some === 1) {
          poeira(hx, hy + 0.1, hz, 9, 1.5, 0.28);
          faiscas(hx, hy + 0.1, hz, 14, 3.0, J.fx * 0.5, 0.4, J.fz * 0.5, 0.8);
          rachaNoAr(hx, hy + 0.15, hz, 0.9, 0.16);
        }
        J.some -= dt / 0.12;
        if (J.some <= 0) { J = null; mJ.visible = false; return; }
      } else {
        var n = taxa('jorroF', 60, dt);
        for (; n > 0; n--) faisca(hx, hy + rnd(-0.2, 0.3), hz + rnd(-0.25, 0.25), -J.fx * rnd(0.5, 3), rnd(0.4, 2.6), -J.fz * rnd(0.5, 3) + rnd(-0.8, 0.8));
        if (taxa('jorroP', 26, dt)) poeira(hx - J.fx * 0.3, E.chao + 0.14, hz - J.fz * 0.3, 2, 0.7, 0.22, -J.fx * 0.6, -J.fz * 0.6);
        var passo = roar ? 0.8 : 0.42;
        while (J.s >= J.marco + passo) {
          J.marco += passo;
          var mx = J.x + J.fx * J.marco, mz = J.z + J.fz * J.marco;
          fissura(mx - J.fx * passo, mz - J.fz * passo, Math.atan2(J.fz, J.fx), passo * 1.7, roar ? 0.55 : 0.85, 0.42, roar ? 0.75 : 1.1, 0.06);
          if (!roar) {
            brota(mx, mz + 0.28, rnd(0.10, 0.17), rnd(0.12, 0.30), 0.34, 0);
            brota(mx, mz - 0.28, rnd(0.10, 0.17), rnd(0.12, 0.30), 0.34, 0.02);
          }
        }
        brilho(hx, hy + (roar ? 0 : 0.22), hz, roar ? 1.35 : 1.15, 0, OURO, 0.55, 0.1);
        brilho(hx + J.fx * 0.08, hy + (roar ? 0 : 0.2), hz, roar ? 0.75 : 0.6, 6, CLARO, 0.8, 0.2, tempo * 9);
      }
      uJ.uIni.value.set(J.x + J.fx * c0, cy, J.z + J.fz * c0);
      uJ.uFim.value.set(hx + J.fx * 0.05, hy, hz + J.fz * 0.05);
      uJ.uRaio.value = J.raio * Math.min(1, 0.35 + J.s * 0.9) * (0.6 + 0.4 * J.some);
      uJ.uComp.value = Math.max(0.3, J.s - c0);
      uJ.uForca.value = lim(J.some, 0, 1);
      mJ.visible = J.s > 0.05;
    }

    // ---------- nocaute dos ultimates: só AVISA, quem derruba é o jogo ----------
    function chamar(fn, info) {
      if (typeof fn !== 'function') return;
      try { fn(info); } catch (e) { aviso('erro dentro de um callback do jogo', e); }
    }
    function avisarNocaute(golpe, motivo) {
      if (g && g.nome === golpe) {
        if (g.avisado) return;
        g.avisado = true;
      }
      chamar(o.aoNocaute, { golpe: golpe, ultimate: true, motivo: motivo });
    }
    function fecharGolpe(motivo) {
      if (g && g.ult && g.confirmado && !g.avisado) avisarNocaute(g.nome, motivo);
      g = null;
    }

    // ---------- linha do tempo dos golpes ----------
    var DADOS = {
      leve: GUARDIAO.basicos.leve, medio: GUARDIAO.basicos.medio, pesado: GUARDIAO.basicos.pesado,
      baixo: GUARDIAO.basicos.baixo, aereo: GUARDIAO.basicos.aereo, chute: GUARDIAO.basicos.chute,
      goldenRoar: GUARDIAO.especiais.goldenRoar, coreGuard: GUARDIAO.especiais.coreGuard,
      executorsGrasp: GUARDIAO.especiais.executorsGrasp,
      duatFall: GUARDIAO.ultimates.duatFall, manaCoreCollapse: GUARDIAO.ultimates.manaCoreCollapse,
      agarrao: GUARDIAO.agarrao, dash: GUARDIAO.dash
    };
    function duracao(nome) {
      var d = DADOS[nome];
      if (GUARDIAO.ultimates[nome]) return d.dashDur + d.cineDur + d.recoverDur;
      if (nome === 'dash') return d.durBase / GUARDIAO.velocidade;
      return d.dur;
    }
    function cruzou(t) { return g.ant < t && g.t >= t; }
    function angulo() { return Math.atan2(E.fz, E.fx); }

    function basico(u) {
      var d = g.d, ini = d.a0 - 0.12, k = (u - ini) / (d.a1 - ini);
      if (u >= ini && u <= d.a1) {
        riscar(0, pontoGolpe(d.anchor === 'footR' ? 'peR' : 'maoR', k, P1), d.trailW);
        if (g.nome === 'pesado' || g.nome === 'aereo') riscar(1, pontoGolpe('maoL', k, P2), d.trailW);
        forcaVeio = 0.55;
      }
      if (cruzou(ini * d.dur) && g.nome !== 'aereo') {
        poeira(E.x - E.fx * 0.3, E.chao + 0.12, E.z - E.fz * 0.3, 3, 0.8, 0.2, -E.fx * 0.6, -E.fz * 0.6);
      }
      return k;
    }
    function batida(nome) { return cruzou(AJ.batidaU[nome] * g.d.dur); }

    var FAZ = {
      leve: function (t, u) {
        var k = basico(u);
        if (batida('leve')) {
          pontoGolpe('maoR', k, P1);
          impacto(P1.x, P1.z, 0.32);
          fissura(P1.x, P1.z, angulo(), 1.0, 0.55, 0.5, 1, 0.08);
        }
      },
      medio: function (t, u) {
        var k = basico(u);
        if (cruzou(g.d.a0 * g.d.dur)) {
          pontoGolpe('maoR', k, P1);
          anelNoAr(P1.x, P1.y, P1.z, 1.0, 0.16);
          faiscas(P1.x, P1.y, P1.z, 10, 4.6, E.fx, 0.05, E.fz, 0.35);
          lascas(P1.x, P1.y, P1.z, 3, 1.3, 0.05);
        }
      },
      pesado: function (t, u) {
        var k = basico(u), i;
        if (batida('pesado')) {
          pontoGolpe('maoR', k, P1); pontoGolpe('maoL', k, P2);
          var x = (P1.x + P2.x) / 2, z = (P1.z + P2.z) / 2;
          impacto(x, z, 0.9);
          fissura(x, z, angulo(), g.d.reach, 1.0, 0.75, 1.25, 0.13);
          for (i = 0; i < 6; i++) {
            var s = 0.3 + i * 0.3;
            brota(x + E.fx * s, z + E.fz * s + (i % 2 ? 0.16 : -0.16), 0.11 + i * 0.012, 0.14 + i * 0.03, 0.42, i * 0.022);
          }
        }
      },
      baixo: function (t, u, dt) {
        var k = basico(u), d = g.d;
        if (u >= d.a0 && u <= d.a1) {
          pontoGolpe('maoR', k, P1);
          faiscas(P1.x, E.chao + 0.06, P1.z, 90 * dt, 3.4, E.fx * 0.7, 0.55, E.fz * 0.7, 0.45);
          if (taxa('raspa', 24, dt)) poeira(P1.x, E.chao + 0.12, P1.z, 2, 0.7, 0.18);
        }
        if (cruzou(d.a0 * d.dur)) fissura(E.x + E.fx * 0.6, E.z + E.fz * 0.6, angulo(), 1.5, 0.45, 0.42, 0.9, 0.12);
      },
      aereo: function (t, u) {
        basico(u);
        if (E.y > E.chao + 0.35) g.subiu = true;
        var pousou = g.subiu && u >= g.d.a0 && E.y <= E.chao + 0.12;
        if (!g.bateu && (pousou || (!g.subiu && u >= AJ.batidaU.aereo))) {
          g.bateu = true;
          impacto(E.x + E.fx * 0.6, E.z + E.fz * 0.6, 0.85);
        }
      },
      chute: function (t, u) {
        var k = basico(u), i;
        if (batida('chute')) {
          pontoGolpe('peR', k, P1);
          impacto(P1.x, P1.z, 0.65);
          for (i = 0; i < 6; i++) {
            var a = i / 6 * TAU + rnd(-0.3, 0.3);
            brota(P1.x + Math.cos(a) * 0.6, P1.z + Math.sin(a) * 0.45, rnd(0.09, 0.15), rnd(0.15, 0.35), 0.4, 0.02);
          }
        }
      },
      dash: function (t, u, dt) {
        var s = g.sentido;
        riscar(0, ponto('asaL', P1), 0.16);
        riscar(1, ponto('asaR', P1), 0.16);
        if (cruzou(0)) {
          poeira(E.x, E.chao + 0.14, E.z, 7, 1.3, 0.26, -E.fx * s * 1.6, -E.fz * s * 1.6);
          anelChao(E.x, E.z, 0.4, 1.7, 0.22, 0.6);
          lascas(E.x, E.chao + 0.08, E.z, 3, 1.3, 0.05);
        }
        faiscas(E.x - E.fx * s * 0.3, E.chao + rnd(0.1, 1.6), E.z - E.fz * s * 0.3, 70 * dt, 3.0, -E.fx * s, 0.12, -E.fz * s, 0.25);
        forcaVeio = 0.6;
      },

      goldenRoar: function (t, u, dt) {
        var d = g.d, s = d.spawnU * d.dur;
        pontoBoca(P1);
        if (t < s) {
          var k = t / s;
          sugar(P1.x, P1.y, P1.z, taxa('boca', 55, dt), 0.5, 1.1);
          brilho(P1.x, P1.y, P1.z, 0.25 + k * 0.55, 0, OURO, 0.35 + k * 0.5, 0.15);
          brilho(P1.x, P1.y, P1.z, 0.18 + k * 0.4, 6, CLARO, k * 0.9, 0.2, tempo * 7);
          forcaNucleo = 0.22 + k * 0.5; forcaVeio = 0.3 + k * 0.7;
        } else if (t < s + 0.35) { forcaNucleo = 0.6; forcaVeio = 0.9; }
        if (cruzou(s)) {
          clarao(P1.x, P1.y, P1.z, 1.3, 0.13);
          anelNoAr(P1.x, P1.y, P1.z, 1.7, 0.2);
          poeira(E.x, E.chao + 0.14, E.z, 6, 1.3, 0.26, -E.fx * 0.5, -E.fz * 0.5);
          anelChao(E.x, E.z, 0.5, 2.6, 0.3, 0.7);
          lancarJorro('goldenRoar', P1.x, P1.y, P1.z, 8.2, d.reach, 1.9, 0.42);
        }
      },
      coreGuard: function (t, u, dt) {
        var i, a;
        pontoNucleo(P1);
        if (cruzou(0)) {
          marca(E.x, E.z, 2.3, 0, 0.9, 0.9, 0.22, 0.7);
          for (i = 0; i < 7; i++) {
            a = i / 7 * TAU;
            brota(E.x + Math.cos(a) * 0.75, E.z + Math.sin(a) * 0.55, rnd(0.11, 0.18), rnd(0.2, 0.42), 0.66, i * 0.018);
          }
        }
        if (u < 0.62) {
          var pulso = 0.5 + 0.5 * Math.sin(tempo * 16);
          forcaNucleo = 0.85; forcaVeio = 1.0;
          esfera(P1, (0.34 + pulso * 0.04) * Math.min(1, u / 0.08), 0.85 * (1 - suave((u - 0.5) / 0.12)), -0.1);
          faiscas(P1.x, P1.y, P1.z, 26 * dt, 1.5, 0, 0.3, 0, 0.9);
        }
        if (cruzou(0.38)) {
          anelChao(E.x, E.z, 0.5, 2.4, 0.28, 1);
          clarao(E.x + E.fx * 0.7, E.chao + 0.35, E.z + E.fz * 0.7, 1.1, 0.12);
          poeira(E.x + E.fx * 0.6, E.chao + 0.14, E.z + E.fz * 0.6, 7, 1.2, 0.25);
          lancarJorro('coreGuard', E.x + E.fx * 0.45, E.chao, E.z + E.fz * 0.45, 7.2, g.d.reach, 1.35, 0.66);
        }
      },
      executorsGrasp: function (t, u, dt) {
        var d = g.d, bate = AJ.batidaU.executorsGrasp, ini = d.a0 - 0.14, k = (u - ini) / (bate - ini), i;
        if (u > 0.08 && u < bate) {
          if (taxa('avanco', 22, dt)) poeira(E.x - E.fx * 0.4, E.chao + 0.14, E.z - E.fz * 0.4, 2, 0.8, 0.22, -E.fx, -E.fz);
          faiscas(E.x - E.fx * 0.3, E.chao + 0.08, E.z - E.fz * 0.3, 30 * dt, 2.6, -E.fx * 0.6, 0.5, -E.fz * 0.6, 0.4);
          forcaVeio = 0.8; forcaNucleo = 0.5;
        }
        if (u >= ini && u <= bate + 0.04) riscar(0, pontoGolpe('maoR', k, P1), d.trailW * 1.25);
        if (cruzou(bate * d.dur)) {
          pontoGolpe('maoR', 1, P1);
          impacto(P1.x, P1.z, 1.05);
          for (i = 0; i < 4; i++) {
            var l = (i - 1.5) * 0.24;
            fissura(P1.x - E.fz * l - E.fx * 0.25, P1.z + E.fx * l - E.fz * 0.25, angulo() + (i - 1.5) * 0.09, 1.7, 0.42, 0.85, 1.25, 0.09, i * 0.012);
          }
          for (i = 0; i < 6; i++) {
            var a = i / 6 * TAU;
            brota(P1.x + Math.cos(a) * 0.8, P1.z + Math.sin(a) * 0.55, rnd(0.12, 0.2), rnd(0.18, 0.38), 0.55, 0.02);
          }
        }
        if (u >= bate && u < d.a1) forcaVeio = 1.0 - (u - bate);
      },

      agarrao: function (t, u, dt) {
        presa(P1);
        if (t < 0.60) {
          if (t > 0.18) riscar(0, pontoGolpe('maoR', t / 0.6, P2), 0.2);
          forcaVeio = 0.5;
        }
        if (cruzou(0.05)) poeira(E.x, E.chao + 0.14, E.z, 4, 0.9, 0.22, -E.fx * 0.5, -E.fz * 0.5);
        if (cruzou(0.60)) {
          clarao(P1.x, P1.y, P1.z, 0.9, 0.12);
          faiscas(P1.x, P1.y, P1.z, 12, 3.2, 0, 0.3, 0, 0.9);
          anelChao(E.x, E.z, 0.5, 1.9, 0.26, 0.7);
        }
        if (t >= 0.60 && t < 1.55) {
          var k = (t - 0.6) / 0.95;
          forcaNucleo = 0.4 + k * 0.4; forcaVeio = 0.6 + k * 0.7;
          brilho(P1.x, P1.y, P1.z, 0.7 + k * 0.4, 0, OURO, 0.22 + k * 0.25, 0.1);
          faiscas(P1.x, P1.y, P1.z, 34 * dt, 2.0, 0, -0.1, 0, 0.9);
          if (cruzou(0.80) || cruzou(1.05) || cruzou(1.28) || cruzou(1.45)) {
            rachaNoAr(P1.x, P1.y, P1.z, 0.8 + k * 0.6, 0.16);
            lascas(P1.x, P1.y, P1.z, 3, 1.1, 0.045);
            poeira(P1.x, P1.y - 0.1, P1.z, 2, 0.5, 0.18);
          }
        }
        if (cruzou(1.55)) {
          riscar(0, ponto('maoR', P2), 0.24);
          clarao(P1.x, P1.y, P1.z, 1.5, 0.14);
          anelNoAr(P1.x, P1.y, P1.z, 1.8, 0.2);
          faiscas(P1.x, P1.y, P1.z, 20, 5.2, E.fx, 0.25, E.fz, 0.4);
          impacto(E.x + E.fx * 0.7, E.z + E.fz * 0.7, 0.7);
        }
        if (t > 1.55 && !g.bateu) {
          if (t < 1.85) riscar(0, ponto('maoR', P2), 0.24);
          if (E.temOp) {
            if (E.oy > E.chao + 0.45) g.subiu = true;
            if (taxa('voo', 26, dt)) poeira(E.ox, E.oy + 0.7, E.oz, 1, 0.3, 0.2);
            faiscas(E.ox, E.oy + 0.7, E.oz, 26 * dt, 1.6, -E.fx * 0.7, 0.1, -E.fz * 0.7, 0.4);
          }
          if ((g.subiu && E.oy <= E.chao + 0.2) || t >= AJ.agarraoPousoS) {
            g.bateu = true;
            if (E.temOp) impacto(E.ox, E.oz, 0.95);
          }
        }
      },

      duatFall: function (t, u, dt) {
        var D = g.d, c = t - D.dashDur, k = c / D.cineDur, i, a;
        if (c < 0) return;
        if (E.y > E.chao + 0.5) g.subiu = true;
        if (cruzou(D.dashDur)) {
          impacto(E.x, E.z, 0.8);
          for (i = 0; i < 6; i++) { a = i / 6 * TAU; brota(E.x + Math.cos(a) * 0.8, E.z + Math.sin(a) * 0.55, 0.13, 0.25, 0.5, 0.02); }
        }
        if (k < 0.72) {
          // vento de pedra a cada batida de asa
          if (Math.floor(g.ant / AJ.batidaAsaS) !== Math.floor(t / AJ.batidaAsaS)) {
            anelChao(E.x, E.z, 0.7, 3.0, 0.34, 0.45);
            poeira(E.x, E.chao + 0.16, E.z, 6, 1.7, 0.26);
            ponto('asaL', P1); faiscas(P1.x, P1.y, P1.z, 4, 2.0, 0, -0.9, 0, 0.5); lascas(P1.x, P1.y, P1.z, 1, 0.5, 0.05);
            ponto('asaR', P1); faiscas(P1.x, P1.y, P1.z, 4, 2.0, 0, -0.9, 0, 0.5); lascas(P1.x, P1.y, P1.z, 1, 0.5, 0.05);
          }
        }
        if (k < 0.42) {
          forcaNucleo = 0.5 + k; forcaVeio = 0.6 + k;
          faiscas(E.x, E.y + 0.2, E.z, 30 * dt, 2.2, 0, -0.8, 0, 0.35);
        } else if (k < 0.72) {
          // paira: a sombra dourada racha o chão embaixo da presa
          var h = (k - 0.42) / 0.30, ax = E.temOp ? E.ox : E.x, az = E.temOp ? E.oz : E.z;
          forcaNucleo = 1.0 + h * 0.3; forcaVeio = 1.1 + h * 0.7;
          if (!g.alvo) { g.alvo = true; marca(ax, az, 3.4, 0, D.cineDur * 0.42, 0.95, D.cineDur * 0.30, 0.5); }
          pontoNucleo(P1);
          sugar(P1.x, P1.y, P1.z, taxa('paira', 34, dt), 0.8, 1.5);
          brilho(P1.x, P1.y, P1.z, 1.3 + h * 0.5, 6, CLARO, 0.5 + h * 0.4, 0.2, -tempo * 3);
          if (taxa('sobe', 9, dt)) flutuar(ax, az, 1.6, 0.8);
        } else if (!g.bateu) {
          forcaNucleo = 1.4; forcaVeio = 1.9;
          riscar(0, ponto('maoR', P1), D.trailW * 1.3);
          riscar(1, ponto('maoL', P1), D.trailW * 1.3);
          faiscas(E.x, E.y + 1.6, E.z, 90 * dt, 4.0, 0, 1, 0, 0.3);
          var caiu = g.subiu ? E.y <= E.chao + 0.12 : k >= AJ.duatFallQuedaU;
          if (caiu || k >= 0.94) {
            g.bateu = true;
            esmagar(E.x, E.z);
            if (g.confirmado) avisarNocaute('duatFall', 'impacto');
          }
        } else if (k < 1.0) { forcaNucleo = 0.8; forcaVeio = 1.2; }
      },

      manaCoreCollapse: function (t, u, dt) {
        var D = g.d, c = t - D.dashDur, EXP = 2.35, tExp = D.dashDur + EXP, i;
        if (c < 0) return;
        pontoNucleo(P1);
        if (c < EXP && !g.bateu) {
          var k = c / EXP, fim = lim((c - (EXP - 0.16)) / 0.16, 0, 1);
          var raio = mix(0.20, 0.58, k * k) * (1 + 0.07 * Math.sin(tempo * (14 + k * 26))) * (1 - fim * 0.7);
          forcaNucleo = 0.45 + k * 1.3; forcaVeio = 0.4 + k * 2.1;
          esfera(P1, raio, 0.55 + k * 0.6, -0.1);
          brilho(P1.x, P1.y, P1.z, 0.8 + k * 1.3, 6, CLARO, k * 0.9 * (1 - fim), 0.25, tempo * (2 + k * 6));
          sugar(P1.x, P1.y, P1.z, taxa('suga', 30 + k * 70, dt), 0.9, 1.4 + k);
          if (cruzou(D.dashDur)) marca(E.x, E.z, 4.2, 1, EXP + 0.5, 1.0, EXP * 0.95, 0.75);
          if (taxa('ergue', 5 + k * 13, dt)) flutuar(E.x, E.z, 2.0, 1.1);
          // o corpo racha: faíscas saindo das juntas de pedra
          var juntas = ['maoR', 'maoL', 'asaL', 'asaR', 'cabeca', 'peR'];
          for (i = taxa('corpo', 14 + k * 46, dt); i > 0; i--) {
            ponto(juntas[Math.floor(Math.random() * juntas.length)], P2);
            faisca(mix(P1.x, P2.x, 0.7), mix(P1.y, P2.y, 0.7), mix(P1.z, P2.z, 0.7), rnd(-2, 2), rnd(0.2, 2.8), rnd(-1.4, 1.4));
          }
          if (cruzou(0.8) || cruzou(1.35) || cruzou(1.8) || cruzou(2.1)) {
            anelChao(E.x, E.z, 0.5, 2.2 + k * 1.6, 0.32, 0.6 + k * 0.5);
            lascas(P1.x, P1.y, P1.z, 3 + k * 4, 1.4, 0.05);
            poeira(E.x, E.chao + 0.14, E.z, 5, 1.2, 0.26);
          }
        }
        if (!g.bateu && g.t >= tExp) {
          g.bateu = true;
          colapsar(P1.x, P1.y, P1.z);
        }
        if (g.bateu && c < D.cineDur) { forcaNucleo = 0.5; forcaVeio = Math.max(0.2, 1.6 - (c - EXP) * 1.6); }
        // o arquivo manda derrubar no FIM da cena
        if (g.confirmado && !g.avisado && c >= D.cineDur) avisarNocaute('manaCoreCollapse', 'fim-da-cena');
      }
    };

    function presa(v) {
      if (ossos.maoR) return ponto('maoR', v);
      if (E.temOp) return v.set(E.ox, E.oy + 0.9, E.oz);
      return relativo(v, 1.1, 1.9, 0);
    }
    function flutuar(cx, cz, raio, vida) {
      var a = rnd(0, TAU), r = raio * rnd(0.45, 1);
      var p = pedraBase(cx + Math.cos(a) * r, E.chao, cz + Math.sin(a) * r * 0.7, rnd(0.05, 0.13), vida * rnd(0.8, 1.2), 2);
      p.vy = 0.25; p.va = rnd(-3, 3);
    }
    function esmagar(x, z) {
      var i, a, c = E.chao;
      marca(x, z, 6.4, 1, 1.7, 1.45, 0.16, 0.85);
      marca(x, z, 8.0, 0, 1.4, 1.0, 0.24, 0.5);
      for (i = 0; i < 5; i++) {
        a = i / 5 * TAU + rnd(-0.25, 0.25);
        fissura(x + Math.cos(a) * 0.7, z + Math.sin(a) * 0.7, a, rnd(2.6, 3.8), 1.1, 1.4, 1.3, 0.20, 0.03);
      }
      anelChao(x, z, 0.6, 5.2, 0.38, 1.2); anelChao(x, z, 0.4, 7.2, 0.55, 0.7, 0.07);
      for (i = 0; i < 14; i++) {
        a = i / 14 * TAU + rnd(-0.15, 0.15);
        var r = i % 2 ? 1.15 : 1.75;
        brota(x + Math.cos(a) * r, z + Math.sin(a) * r * 0.75, rnd(0.18, 0.34), rnd(0.25, 0.6), rnd(0.9, 1.3), r * 0.03);
      }
      soltarFlutuantes(x, c, z, 4.5);
      lascas(x, c + 0.15, z, 16, 4.4, 0.10);
      poeira(x, c + 0.2, z, 22, 3.6, 0.46);
      faiscas(x, c + 0.2, z, 40, 6.4, 0, 0.9, 0, 0.9);
      clarao(x, c + 0.7, z, 3.0, 0.16); rachaNoAr(x, c + 0.8, z, 2.6, 0.22);
    }
    function colapsar(x, y, z) {
      var i, a;
      boom = { t: 0, x: x, y: y, z: z };
      clarao(x, y, z, 3.4, 0.17); rachaNoAr(x, y, z, 3.6, 0.26);
      anelNoAr(x, y, z, 5.4, 0.34);
      marca(E.x, E.z, 7.0, 1, 1.7, 1.5, 0.18, 0.85);
      for (i = 0; i < 6; i++) {
        a = i / 6 * TAU + rnd(-0.2, 0.2);
        fissura(E.x + Math.cos(a) * 0.6, E.z + Math.sin(a) * 0.6, a, rnd(2.8, 4.2), 1.1, 1.4, 1.3, 0.22, 0.02);
      }
      anelChao(E.x, E.z, 0.6, 6.0, 0.42, 1.2); anelChao(E.x, E.z, 0.4, 8.4, 0.62, 0.7, 0.08);
      soltarFlutuantes(x, y, z, 7.5);
      lascas(x, y, z, 26, 5.0, 0.11);
      faiscas(x, y, z, 54, 7.4, 0, 0.15, 0, 1);
      poeira(E.x, E.chao + 0.2, E.z, 24, 4.0, 0.5);
    }
    function simBoom(dt) {
      if (!boom) return;
      boom.t += dt;
      var k = boom.t / 0.62;
      if (k >= 1) { boom = null; return; }
      P2.set(boom.x, boom.y, boom.z);
      esfera(P2, mix(0.3, 4.4, 1 - Math.pow(1 - k, 3)), 1.15 * (1 - k), mix(-0.1, 0.95, k));
    }

    function tocarGolpe(dt) {
      if (!g) return;
      g.ant = g.t;
      g.t = num(E.tGolpe) ? Math.max(g.t, E.tGolpe) : Math.max(0, g.t) + dt;
      E.fx = g.fx; E.fz = g.fz; // direção travada no início do golpe
      FAZ[g.nome](g.t, g.t / g.dur, dt);
      if (g && g.t >= g.dur) fecharGolpe('fim-do-golpe');
    }

    // ---------- entrada (5,4 s) ----------
    function tocarEntrada(dt) {
      if (!ent) return;
      var D = GUARDIAO.entrada, SOBE = 2.4, ant = ent.t, t, i, a, c = E.chao;
      ent.t = t = num(E.tEntrada) ? Math.max(ent.t, E.tEntrada) : Math.max(0, ent.t) + dt;
      function em(q) { return ant < q && t >= q; }
      var resta = Math.max(0.3, D.limpezaEm - t);
      if (em(0)) {
        marca(E.x, E.z, 3.0, 0, Math.min(4.6, resta), 1.0, 1.1, 0.8);
        poeira(E.x, c + 0.14, E.z, 9, 1.1, 0.28);
        faiscas(E.x, c + 0.08, E.z, 14, 3.2, 0, 1, 0, 0.5);
        lascas(E.x, c + 0.08, E.z, 6, 2.0, 0.08);
      }
      if (t < SOBE) {
        var k = t / SOBE;
        ponto('maoR', P1);
        if (!ent.mao && ((ossos.maoR && P1.y > c + 0.02) || t > 0.35)) {
          ent.mao = true; // a mão fura o chão primeiro
          impacto(P1.x, P1.z, 0.6);
          for (i = 0; i < 6; i++) { a = i / 6 * TAU; brota(P1.x + Math.cos(a) * 0.42, P1.z + Math.sin(a) * 0.32, rnd(0.10, 0.16), rnd(0.1, 0.25), 1.6, i * 0.03); }
        }
        if (ent.mao && P1.y > c) {
          if (taxa('entMao', 12, dt)) lascas(P1.x, P1.y, P1.z, 1.5, 0.5, 0.045);
          faiscas(P1.x, P1.y, P1.z, 18 * dt, 1.8, 0, 0.2, 0, 0.7);
        }
        for (i = taxa('entPo', 24, dt); i > 0; i--) {
          a = rnd(0, TAU);
          poeira(E.x + Math.cos(a) * rnd(0.6, 1.2), c + 0.14, E.z + Math.sin(a) * rnd(0.4, 0.9), 1 / fator, 0.7, 0.24);
        }
        for (i = taxa('entFa', 30, dt); i > 0; i--) {
          a = rnd(0, TAU);
          faisca(E.x + Math.cos(a) * 0.8, c + 0.05, E.z + Math.sin(a) * 0.55, rnd(-0.8, 0.8), rnd(1.4, 4.2), rnd(-0.6, 0.6));
        }
        if (taxa('entPe', 8, dt)) {
          a = rnd(0, TAU);
          lascas(E.x + Math.cos(a) * 0.8, c + 0.08, E.z + Math.sin(a) * 0.55, 1.5, 1.8, 0.08);
        }
        forcaVeio = 0.15 + k * 1.15; forcaNucleo = 0.08 + k * 0.5;
      }
      if (em(SOBE * 0.55)) {
        marca(E.x, E.z, 4.6, 1, Math.min(3.2, resta), 1.15, 0.3, 0.85);
        anelChao(E.x, E.z, 0.6, 3.8, 0.36, 0.9);
        poeira(E.x, c + 0.16, E.z, 12, 1.9, 0.32);
        lascas(E.x, c + 0.1, E.z, 10, 2.6, 0.10);
        for (i = 0; i < 9; i++) { a = i / 9 * TAU; brota(E.x + Math.cos(a) * 1.25, E.z + Math.sin(a) * 0.9, rnd(0.14, 0.24), rnd(0.12, 0.3), 2.2, i * 0.02); }
      }
      if (t > SOBE * 0.55 && t < 3.0 && taxa('entAsa', 9, dt)) {
        ponto(Math.random() < 0.5 ? 'asaL' : 'asaR', P1);
        if (P1.y > c + 0.3) { poeira(P1.x, P1.y, P1.z, 1.5, 0.4, 0.2); lascas(P1.x, P1.y, P1.z, 1, 0.4, 0.05); }
      }
      if (em(SOBE)) {
        // clarão atrás do corpo: não cobre o rosto nem o núcleo
        ponto('peito', P1);
        clarao(P1.x - E.fx * 0.5, P1.y, P1.z - E.fz * 0.5, 3.0, 0.24, -0.7);
        anelChao(E.x, E.z, 0.6, 5.0, 0.45, 1.1); anelChao(E.x, E.z, 0.4, 6.6, 0.6, 0.6, 0.1);
        marca(E.x, E.z, 5.0, 0, Math.min(2.4, resta), 1.2, 0.3, 0.6);
        poeira(E.x, c + 0.18, E.z, 16, 2.8, 0.36);
        faiscas(E.x, c + 0.3, E.z, 34, 5.4, 0, 1, 0, 0.75);
        lascas(E.x, c + 0.1, E.z, 10, 3.0, 0.09);
      }
      if (t >= SOBE && t < 4.6) {
        var q = (t - SOBE) / 2.2;
        for (i = taxa('entFim', 11, dt); i > 0; i--) {
          a = rnd(0, TAU);
          faisca(E.x + Math.cos(a) * 1.1, c + rnd(0.05, 0.6), E.z + Math.sin(a) * 0.8, rnd(-0.4, 0.4), rnd(0.9, 2.4), rnd(-0.3, 0.3));
        }
        forcaVeio = mix(1.9, 0.35, suave(q)); forcaNucleo = mix(1.1, 0.30, suave(q));
      }
      if (t >= D.dur) { ent = null; conferirPe = 3; }
    }

    // ---------- defesa, dor, K.O., vitória, passiva ----------
    function lugar(op, frente, alt, v) {
      if (op && num(op.x)) return v.set(op.x, num(op.y) ? op.y : E.y + alt, num(op.z) ? op.z : E.z);
      return relativo(v, frente, alt, 0);
    }
    function evento(nome, op) {
      var f = op && num(op.forca) ? lim(op.forca, 0.2, 2) : 1, i, a;
      if (nome === 'bloqueio') {
        lugar(op, 0.75, 1.75, P1);
        clarao(P1.x, P1.y, P1.z, 0.9 * f, 0.11);
        faiscas(P1.x, P1.y, P1.z, 10 * f, 3.4, E.fx * 0.6, 0.2, E.fz * 0.6, 0.8);
        lascas(P1.x, P1.y, P1.z, 3 * f, 1.3, 0.05);
      } else if (nome === 'parry') {
        lugar(op, 0.85, 1.80, P1);
        clarao(P1.x, P1.y, P1.z, 1.7, 0.15); rachaNoAr(P1.x, P1.y, P1.z, 1.8, 0.2); anelNoAr(P1.x, P1.y, P1.z, 2.4, 0.24);
        faiscas(P1.x, P1.y, P1.z, 24, 5.0, E.fx * 0.6, 0.2, E.fz * 0.6, 0.9);
        anelChao(E.x, E.z, 0.5, 2.6, 0.28, 0.8);
      } else if (nome === 'apanhar') {
        lugar(op, 0.35, 1.70, P1);
        lascas(P1.x, P1.y, P1.z, 6 * f, 1.8, 0.06);
        poeira(P1.x, P1.y, P1.z, 4 * f, 0.9, 0.2, -E.fx * 0.5, -E.fz * 0.5);
        faiscas(P1.x, P1.y, P1.z, 7 * f, 2.8, -E.fx * 0.4, 0.3, -E.fz * 0.4, 0.8);
        rachaNoAr(P1.x, P1.y, P1.z, 0.7 * f, 0.13);
      } else if (nome === 'ko') {
        if (koFeito) return false; // sem replay
        koFeito = true;
        interromper('ko-do-guardiao');
        lugar(op, 0.2, 1.8, P1);
        lascas(P1.x, P1.y, P1.z, 10, 2.2, 0.08); poeira(P1.x, P1.y, P1.z, 5, 0.9, 0.26);
        agenda.push({ t: AJ.koQuedaS, fn: function () {
          ponto('peito', P1);
          marca(P1.x, P1.z, 3.4, 1, 1.6, 0.5, 0.14, 0.8);
          anelChao(P1.x, P1.z, 0.5, 3.2, 0.36, 0.5);
          poeira(P1.x, E.chao + 0.16, P1.z, 14, 1.9, 0.34);
          lascas(P1.x, E.chao + 0.1, P1.z, 9, 2.0, 0.09);
        } });
      } else if (nome === 'vitoria') {
        if (vitoriaT >= 0) return false;
        vitoriaT = 0;
        interromper('vitoria');
        marca(E.x, E.z, 3.6, 0, 7, 0.8, 0.6, 0.7);
        poeira(E.x, E.chao + 0.14, E.z, 8, 1.1, 0.28);
        for (i = 0; i < 10; i++) {
          a = i / 10 * TAU + rnd(-0.2, 0.2);
          brota(E.x + Math.cos(a) * rnd(0.8, 1.3), E.z + Math.sin(a) * rnd(0.55, 0.9), rnd(0.12, 0.24), rnd(0.03, 0.12), 30, i * 0.03);
        }
      } else return false;
      return true;
    }
    function endurecer() {
      pontoNucleo(P1);
      rachaNoAr(P1.x, P1.y, P1.z, 1.6, 0.26);
      faiscas(P1.x, P1.y, P1.z, 14, 2.8, 0, 0.3, 0, 0.9);
      marca(E.x, E.z, 2.4, 0, 0.9, 1, 0.2, 0.6);
      anelChao(E.x, E.z, 0.5, 2.6, 0.34, 0.8);
      lascas(E.x, E.chao + 0.1, E.z, 5, 1.8, 0.07);
    }

    function continuos(dt) {
      var baixa = E.vida < 0.30 && !koFeito && !ent;
      if (baixa && !passivaLigada && vitoriaT < 0) endurecer();
      passivaLigada = baixa;
      if (E.ko && !koFeito) evento('ko');
      if (E.vitoria && vitoriaT < 0 && !koFeito) evento('vitoria');

      var alvoN = baixa ? 0.62 : 0.22, alvoV = baixa ? 0.62 : 0.16;
      if (E.defendendo) { alvoN = Math.max(alvoN, 0.5); alvoV = Math.max(alvoV, 0.42); }
      if (vitoriaT >= 0) {
        vitoriaT += dt;
        var kv = Math.min(1, vitoriaT / 6);
        alvoN = mix(0.85, 0.22, kv); alvoV = mix(0.75, 0.2, kv);
        for (var i = taxa('vit', 7, dt); i > 0; i--) {
          var a = rnd(0, TAU), p = part(E.x + Math.cos(a) * 1.2, E.chao + 0.1, E.z + Math.sin(a) * 0.8, 0, rnd(0.9, 1.5));
          p.vy = rnd(0.4, 1.0); p.w0 = p.h0 = 0.07; p.w1 = p.h1 = 0.02; p.a = 0.8;
        }
      }
      if (forcaNucleo !== null) alvoN = Math.max(alvoN, forcaNucleo);
      if (forcaVeio !== null) alvoV = Math.max(alvoV, forcaVeio);
      if (ent) { alvoN = forcaNucleo === null ? 0.22 : forcaNucleo; alvoV = forcaVeio === null ? 0.2 : forcaVeio; }
      if (koFeito) { alvoN = 0.03; alvoV = 0.02; }
      var q = 1 - Math.exp(-dt * (koFeito ? 2.2 : 11));
      nucleo += (alvoN - nucleo) * q;
      veio += (alvoV - veio) * q;

      // respiro de pedra viva
      var ritmo = baixa ? 4.6 : 2.1, pulso = 0.5 + 0.5 * Math.sin(tempo * ritmo);
      var n = nucleo * (0.84 + 0.32 * pulso);
      pontoNucleo(PN);
      if (PN.y > E.chao + 0.12 && n > 0.02) {
        brilho(PN.x, PN.y, PN.z, 0.42 + n * 0.75, 0, OURO, Math.min(0.85, 0.16 + n * 0.72), 0.12);
        brilho(PN.x, PN.y, PN.z, 0.16 + n * 0.22, 0, CLARO, Math.min(1, n * 1.3), 0.16);
        if (n > 0.4) brilho(PN.x, PN.y, PN.z, 0.35 + n * 0.55, 6, OURO, Math.min(0.8, (n - 0.4) * 1.4), 0.17, tempo * 0.7);
      }
      if (veios.length) valorVeios(veios, idCamada, veio * (0.80 + 0.35 * pulso), tempo);

      if (!g && !ent && !koFeito) {
        var ns = ['maoR', 'maoL', 'asaL', 'asaR'];
        if (taxa('farelo', 0.55, dt)) {
          ponto(ns[Math.floor(Math.random() * 4)], P1);
          lascas(P1.x, P1.y, P1.z, 1 / fator, 0.25, 0.032);
        }
        if (taxa('sopro', 0.6, dt)) { pontoBoca(P1); poeira(P1.x, P1.y, P1.z, 1 / fator, 0.3, 0.13, E.fx * 0.35, E.fz * 0.35); }
        if (baixa && taxa('dura', 7, dt)) {
          ponto(ns[Math.floor(Math.random() * 4)], P1);
          faiscas(P1.x, P1.y, P1.z, 1 / fator, 1.2, 0, 0.5, 0, 0.6);
        }
      }
    }

    // ---------- leitura do estado ----------
    function lerEstado(s) {
      s = s || {};
      if (num(s.chaoY)) E.chao = s.chaoY;
      if (num(s.x)) {
        E.x = s.x; E.y = num(s.y) ? s.y : E.chao; E.z = num(s.z) ? s.z : 0;
      } else if (o.modelo && o.modelo.matrixWorld) {
        mundo(o.modelo, P1); E.x = P1.x; E.y = P1.y; E.z = P1.z;
      }
      var op = s.oponente;
      E.temOp = !!(op && num(op.x));
      if (E.temOp) { E.ox = op.x; E.oy = num(op.y) ? op.y : E.chao; E.oz = num(op.z) ? op.z : E.z; }
      if (num(s.dir) && s.dir !== 0) {
        var d = s.dir > 0 ? 1 : -1;
        E.fx = eixo[0] * d; E.fz = eixo[1] * d;
      } else if (E.temOp) {
        var dx = E.ox - E.x, dz = E.oz - E.z, l = Math.sqrt(dx * dx + dz * dz);
        if (l > 0.15) { E.fx = dx / l; E.fz = dz / l; }
      }
      E.vida = num(s.vidaFrac) ? lim(s.vidaFrac, 0, 1) : 1;
      E.defendendo = !!s.defendendo; E.ko = !!s.ko; E.vitoria = !!s.vitoria;
      E.tGolpe = num(s.tempoGolpe) ? s.tempoGolpe : null;
      E.tEntrada = num(s.tempoEntrada) ? s.tempoEntrada : null;
      E.proj = s.projetil || null;
    }

    function medir(dt) {
      if (!auto || dt <= 0) return;
      mediaDt += (Math.min(dt, 0.1) - mediaDt) * 0.03;
      tempoPesado = mediaDt > 0.036 ? tempoPesado + dt : 0;
      if (tempoPesado > 2 && nivel !== 'baixa') {
        nivel = nivel === 'alta' ? 'media' : 'baixa';
        aplicarNivel(); tempoPesado = 0; mediaDt = 1 / 60;
      }
    }

    function quadro(dt, estado) {
      dt = num(dt) ? Math.max(0, dt) : 0;
      medir(dt);
      dt = Math.min(dt, 0.05);
      tempo += dt; uTempo.value = tempo % 600;
      lerEstado(estado);
      nS = 0; forcaNucleo = null; forcaVeio = null; usouEsfera = false;

      if (conferirPe > 0 && --conferirPe === 0 && E.y < E.chao - 0.05) {
        aviso('entrada acabou com o Guardião afundado (y ' + E.y.toFixed(2) + '); o jogo precisa colocar ele no chão');
        chamar(o.aoAfundado, { y: E.y, chaoY: E.chao });
      }
      tocarEntrada(dt);
      tocarGolpe(dt);
      for (var i = agenda.length - 1; i >= 0; i--) {
        agenda[i].t -= dt;
        if (agenda[i].t <= 0) { var fn = agenda[i].fn; agenda.splice(i, 1); fn(); }
      }
      simBoom(dt);
      simJorro(dt);
      continuos(dt);
      simSprites(dt);
      simChao(dt);
      simPedras(dt);
      simFitas(dt);

      mE.visible = usouEsfera;
      contar(mS, nS);
      if (nS) {
        sPos.needsUpdate = true; sForma.needsUpdate = true; sCor.needsUpdate = true;
        sDir.needsUpdate = true; sExtra.needsUpdate = true;
      }
    }

    // ---------- controle ----------
    function interromper(motivo) {
      fecharGolpe(motivo || 'cancelado');
      encerrarJorro();
      apagarFitas();
      boom = null;
      soltarFlutuantes(E.x, E.chao, E.z, 1.2);
    }
    function apagarTudo() {
      esvaziar(PS); esvaziar(PC); esvaziar(PP); apagarFitas();
      J = null; boom = null; agenda.length = 0; acum = {};
      contar(mS, 0); contar(mC, 0); contar(mP, 0);
      mF.visible = false; mJ.visible = false; mE.visible = false;
    }
    function limpar() {
      g = null; ent = null; koFeito = false; vitoriaT = -1; passivaLigada = false; conferirPe = 0;
      nucleo = 0.22; veio = 0.16;
      apagarTudo();
    }
    function golpe(nome, op) {
      if (!FAZ[nome] || !DADOS[nome]) return false;
      fecharGolpe('golpe-trocado');
      if (ent) ent = null;
      apagarFitas();
      g = {
        nome: nome, d: DADOS[nome], dur: duracao(nome), t: -0.0001, ant: -0.0001,
        fx: E.fx, fz: E.fz, ult: !!GUARDIAO.ultimates[nome], confirmado: !!(op && op.acertou),
        avisado: false, subiu: false, bateu: false, alvo: false, sentido: op && op.sentido < 0 ? -1 : 1
      };
      return true;
    }
    function contato(nome, op) {
      if (!DADOS[nome]) return false;
      if (GUARDIAO.ultimates[nome]) {
        if (g && g.nome === nome) {
          g.confirmado = true;
          // confirmou depois da pancada do Duat Fall: avisa já
          if (nome === 'duatFall' && g.bateu) avisarNocaute(nome, 'impacto');
        } else {
          avisarNocaute(nome, 'contato-sem-cena');
        }
        return true;
      }
      if (op && num(op.x)) lugar(op, 1.2, 1.3, P1);
      else if (E.temOp) P1.set(E.ox, E.oy + (nome === 'baixo' || nome === 'coreGuard' ? 0.45 : 1.2), E.oz);
      else relativo(P1, 1.4, 1.3, 0);
      if (g) g.confirmado = true;
      var f = GUARDIAO.especiais[nome] ? 1.15 : (nome === 'leve' ? 0.45 : 0.75);
      if (nome === 'pesado' || nome === 'aereo') f = 0.95;
      if (J && J.tipo === nome) encerrarJorro();
      pancada(P1.x, P1.y, P1.z, f);
      if (nome === 'executorsGrasp') {
        // a garra fecha na presa: energia converge e estoura
        sugar(P1.x, P1.y, P1.z, qtd(16), 0.7, 1.2);
        var cx = P1.x, cy = P1.y, cz = P1.z;
        agenda.push({ t: 0.22, fn: function () { rachaNoAr(cx, cy, cz, 1.5, 0.2); lascas(cx, cy, cz, 5, 1.9, 0.06); } });
      }
      return true;
    }

    // ---------- API com fail-safe ----------
    var veios = [], camada, desfeita = false;
    function desmontar() {
      if (desfeita) return;
      desfeita = true;
      camada.ativo = false;
      try { soltarVeios(veios, idCamada); } catch (e) { aviso('não restaurou os veios', e); }
      if (grupo.parent) grupo.parent.remove(grupo);
      for (var i = 0; i < descartaveis.length; i++) {
        try { descartaveis[i].dispose(); } catch (e2) { /* segue liberando o resto */ }
      }
    }
    function falhar(e) {
      if (desfeita) return;
      aviso('falhou no meio da luta, visual antigo assume', e);
      var pend = g && g.ult && g.confirmado && !g.avisado ? g.nome : null;
      if (pend) avisarNocaute(pend, 'falha-da-camada');
      g = null;
      desmontar();
      chamar(o.aoFalhar, e);
    }
    function proteger(fn) {
      return function () {
        if (!camada.ativo) return false;
        try {
          var r = fn.apply(null, arguments);
          return r === undefined ? true : r;
        } catch (e) { falhar(e); return false; }
      };
    }

    camada = {
      ativo: true,
      atualizar: proteger(quadro),
      golpe: proteger(golpe),
      contato: proteger(contato),
      evento: proteger(evento),
      entrada: proteger(function () { limpar(); veio = 0.05; nucleo = 0.03; ent = { t: -0.0001, mao: false }; }),
      pularEntrada: proteger(function () { ent = null; apagarTudo(); conferirPe = 3; }),
      cancelar: proteger(function () { interromper('cancelado'); }),
      limpar: proteger(limpar),
      qualidade: proteger(function (q) {
        if (q === 'auto') { auto = true; return true; }
        if (!NIVEIS[q]) return false;
        auto = false; nivel = q; aplicarNivel();
        return true;
      }),
      nivelAtual: function () { return nivel; },
      ossosEncontrados: function () { return Object.keys(ossos); },
      descartar: function () { g = null; desmontar(); return true; }
    };

    o.scene.add(grupo);
    if (o.veiosNoModelo !== false && o.modelo && o.modelo.traverse) {
      try { veios = ligarVeios(o.modelo, idCamada); }
      catch (e) { aviso('veios do modelo desligados, resto da camada segue', e); veios = []; }
    }
    return camada;
  }

  // Nunca derruba o jogo: deu erro, devolve null e o index
  // continua com o visual antigo.
  function criarCamada(opcoes) {
    try { return montar(opcoes || {}); }
    catch (e) { aviso('não carregou, visual antigo mantido', e); return null; }
  }

  global.GUARDIAO_DUAT_VFX = { criar: criarCamada, ajuste: AJUSTE_VISUAL, dados: GUARDIAO };

  global.GUARDIAO_DUAT_ANIMACOES_EFEITOS = GUARDIAO;
  if (typeof module !== 'undefined' && module.exports) module.exports = GUARDIAO;
})(typeof window !== 'undefined' ? window : globalThis);