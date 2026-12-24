// ============================================================
// CERBERUS — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Cerberus, sem
//    substituir ATK.Cerberus / SPC.Cerberus / ULT.Cerberus /
//    PURE_HATRED_DEF do index.
// 2) A camada só DESENHA (fumaça negra, brasas vermelhas,
//    cortes de garra, rachaduras, anéis de choque, onda pelo
//    chão, escuridão, olhos vermelhos, mordida gigante, dash,
//    passivas e efeitos da ENTRADA). Quem decide dano, alcance,
//    tempo, cooldown, acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Cerberus no index SOMENTE
//    com esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com
//    o oponente caindo em animação de nocaute, sem exceção,
//    em Hatred Devourer e Pure Hatred. Se a camada só desenhar
//    a explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Cerberus ("Entrada e tudo", Pedro).
//    Ele cai do céu de frente, racha o chão com energia negra,
//    assume pose bestial e ruge bem alto.
// 7) Cerberus é lutador separado, NÃO modo/botão/transformação
//    do Reed. Nome visível é só Cerberus; "mod 1" é interno.
// 8) Sem voz humana/fala: só rugidos e grunhidos. Sem arma:
//    garras semiabertas de fera. Dash negro com rastro
//    vermelho, sem olhos. Card/miniatura sem fundo branco.
//    Arte de corpo todo da seleção bem bestial, sem língua,
//    caninos só vermelhos e escuro puro na boca.
// 9) Rig próprio aprovado e pose parada fica como está
//    ("Deixa quieto", Pedro em 21/12/2026): não deformar nem
//    mudar a pose. GLB egípcio baixado por engano deve ser
//    descartado e nunca usado.
// 10) Rastros curtos que somem rápido, sem poluir a luta.
//     Projéteis/ondas nunca travados no ar nem no chão.
//     Sem pixel art. Sem mudar gameplay, dano, alcance, tempo
//     ou ordem dos golpes. HP, dano e passivas seguem
//     provisórios nos valores reais atuais do código.
//
// CAMADA VISUAL (novo, só acréscimo: nenhum campo antigo mudou)
// 11) Criar uma vez por luta:
//       var fx = CERBERUS_ANIMACOES_EFEITOS.criarCamada({
//         THREE: THREE, cena: scene, chao: 0,
//         ler: function (f, s) {            // opcional
//           s.x = f.x; s.y = f.y; s.z = 0; s.dir = f.facing; },
//         aoTremer: function (forca, seg) {},      // opcional
//         aoExigirQueda: function (ult, alvo) {}   // nocaute
//       });
//       if (!fx) { /* manter o visual antigo */ }
//       fx.acompanhar(cerberus);           // fome, passos, pulo
//       fx.aplicarContorno(modelo);        // opcional
// 12) No começo de cada golpe:
//       fx.tocar('hateRush', atacante, alvo, extra);
//     Nomes: entrada, leve, medio, pesado, baixo, aereo, chute,
//     dash, agarrao, hateRush, wrathClaws, hatredHowl,
//     hatredDevourer, pureHatred, parry, defesa, apanhar,
//     apanharForte, ko, energyDevourer, lifeSteal, vitoria.
//     Ultimates: tocar no início da cena (cineDur).
//     energyDevourer/lifeSteal: atacante = Cerberus.
// 13) Quando o JOGO confirmar o contato:
//       fx.acerto('hateRush', atacante, alvo, {defendeu:false});
//     Ultimate que conectou: fx.acerto('pureHatred', ...) ou
//     extra.conectou = true (aceita função também).
// 14) A cada quadro, com o MESMO dt da luta (hitstop incluso):
//       fx.atualizar(dt, camera);
//     Golpe interrompido: fx.interromper(cerberus).
//     Entrada pulada, fim de round ou de luta: fx.limpar().
//     Sair da luta: fx.destruir().
//     Se fx.ativa virar false, voltar ao visual antigo.
// 15) Custo: 1 draw call para todos os efeitos, +2 somente
//     durante a escuridão do Pure Hatred.
//
// Identidade: Cerberus, 25º lutador, 1,80 m, 1.100 HP,
// velocidade 3,5x, preto/vermelho. Título da galeria:
// "Cerberus: maldição cósmica do ódio". Lore: "Cerberus não
// tem lados. Ele só quer se divertir devorando tudo e todos."
// Modelo atual: assets/cerberus.glb?v=cerberus1. Clipes
// próprios atuais: assets/cerberus-clips.json?v=cerberus1,
// prioridade 1, por cima dos aliases de reserva do index.
// ============================================================
(function (global) {
  'use strict';

  var CERBERUS = {
    id: 'Cerberus',
    nome: 'Cerberus',
    tituloGaleria: 'Cerberus: maldição cósmica do ódio',
    lore: 'Cerberus não tem lados. Ele só quer se divertir devorando tudo e todos.',
    altura: 1.80,
    hp: 1100, // provisório no código
    velocidade: 3.5,
    modelo: 'assets/cerberus.glb?v=cerberus1',
    clipes: 'assets/cerberus-clips.json?v=cerberus1',
    cores: {
      fx: 0xe8112d,          // vermelho principal (cerberus.fxColor / CERB_C)
      claro: 0xff6a55,       // núcleo claro (CERBERUS_LIGHT / CERB_LIGHT_C)
      dash: 0x8a0010,        // vermelho escuro do dash (cerberus.dashColor)
      escuro: 0x14060a,      // negro avermelhado dos efeitos (CERB_DARK_C)
      cardPrincipal: '#e8112d',
      cardClaro: '#ffb3ab',
      cardFundo: '#0a0204',
      cardBrilho: 'rgba(200,0,20,.72)',
      cardEscuro: 'rgba(8,0,2,.96)',
      galeria: 'rgba(232,17,45,0.9)'
    },
    dashPaleta: {
      core: 0xe8112d,
      stops: [
        { cores: [0x050102, 0x14060a, 0x020103], fator: 0.95 },
        { cores: [0x8a0010, 0x3d0208, 0x050102], fator: 1.0 },
        { cores: [0xff6a55, 0xe8112d, 0x8a0010], fator: 1.05 }
      ],
      shades: [[0.08, 0.02, 0.04], [0.54, 0.0, 0.06], [1.0, 0.42, 0.33]]
    },
    artes: {
      miniaturaHud: 'assets/miniatura-cerberus.png?v=ombro1', // sem fundo branco
      nome: 'assets/name-cerberus.png?v=cerberus1',
      portrait: 'assets/portrait-cerberus.png?v=cerberus2',
      corpoTodoSelecao: 'assets/cerberus-corpo-todo-bleach.webp', // bem bestial, sem língua, caninos só vermelhos, boca escuro puro
      galeria: 'assets/cerberus-arte-corpo-inteiro.jpg',
      vitoria: 'assets/victory-cerberus.png?v=cerberus1',
      iconesProvisorios: {
        hateRush: 'assets/ico-hate-rush.png?v=cerberus1',
        wrathClaws: 'assets/ico-wrath-claws.png?v=cerberus1',
        hatredHowl: 'assets/ico-hatred-howl.png?v=cerberus1',
        hatredDevourer: 'assets/ico-hatred-devourer.png?v=cerberus1',
        pureHatred: 'assets/ico-pure-hatred.png?v=cerberus1'
      },
      nomesEstilizados: {
        hatredDevourer: 'assets/nome-hatred-devourer.webp',
        pureHatred: 'assets/nome-pure-hatred.webp'
      },
      nota: 'artes/logos exatos de Pedro; não trocar, não recortar, sem fundo branco e sem borda branca'
    },
    audio: {
      regra: 'sem voz humana/fala, só rugidos e grunhidos; efeitos sem assobio; dor em grunhidos no tom original',
      selecao: 'assets/cerberus-selecao-rugido.mp3 (0,92 s; limite de reprodução 1,15 s)',
      entrada: 'assets/cerberus-entrada-rugido.mp3 (1,66 s; limite 1,95 s para não cortar)',
      vitoria: 'assets/cerberus-vitoria-rugido.mp3 (1,82 s; limite 2,05 s)',
      especiais: {
        hateRush: ['assets/cerberus-voz-hate-rush.mp3', 'assets/cerberus-sfx-hate-rush.mp3'],
        wrathClaws: ['assets/cerberus-voz-wrath-claws.mp3', 'assets/cerberus-sfx-wrath-claws.mp3'],
        hatredHowl: ['assets/cerberus-voz-hatred-howl.mp3', 'assets/cerberus-sfx-hatred-howl.mp3']
      },
      ultimates: {
        hatredDevourer: ['assets/cerberus-voz-hatred-devourer.mp3', 'assets/cerberus-sfx-hatred-devourer.mp3'],
        pureHatred: ['assets/cerberus-voz-pure-hatred.mp3', 'assets/cerberus-sfx-pure-hatred.mp3']
      },
      basicos: {
        leve: 'assets/cerberus-sfx-garra-leve.mp3',
        medio: 'assets/cerberus-sfx-garra-media.mp3',
        pesado: 'assets/cerberus-sfx-garra-pesada.mp3',
        chute: 'assets/cerberus-sfx-chute-garra.mp3',
        baixo: 'assets/cerberus-sfx-rasteira.mp3',
        aereo: 'assets/cerberus-sfx-mergulho.mp3',
        grunhidosAtaque: ['assets/cerberus-grito-ataque-1.mp3', 'assets/cerberus-grito-ataque-2.mp3']
      },
      outros: {
        dash: 'assets/cerberus-sfx-dash.mp3',
        agarrao: 'assets/cerberus-sfx-agarrao.mp3',
        defesa: 'assets/cerberus-sfx-defesa.mp3',
        entradaEfeito: 'assets/cerberus-sfx-entrada.mp3',
        apanhar: 'assets/cerberus-sfx-apanhar.mp3',
        nocaute: 'assets/cerberus-sfx-nocaute.mp3',
        dor: ['assets/cerberus-dor.mp3', 'assets/cerberus-nocaute-grunhido.mp3', 'assets/cerberus-dor.mp3']
      }
    },

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 4.6,
      limpezaEm: 4.3, // divergência interna atual: dur 4,6, limpeza aos 4,3; não mudar sem Pedro mandar
      descricao: 'Frontal: cai do céu em pé rachando o chão com energia negra, pose bestial e rugido bem alto.',
      inicio: 'f.y = 3,6, sem portal/anel/rachadura genéricos; fumaça negra em y = 3,4 e efeito de entrada na largada',
      quedaAte: 0.85,
      queda: 'f.y = 3,6 * (1 - fk * fk); fumaça e brasas a cada 0,06 s; landClip durante a queda',
      pouso: 'explosão negra no chão, rachadura, anel de choque, fumaça e brasas, tremor de câmera 0,16 e rugido de entrada uma única vez; roarClip depois do pouso',
      brasasAte: 3.9,
      brasasIntervalo: 0.14,
      pulavel: true,
      efeitos: ['queda frontal legível, sem portal genérico',
        'impacto negro/vermelho rachando o chão no pouso',
        'pose bestial e rugido alto no mesmo momento atual',
        'brasas ao redor sem cobrir o corpo nem o rosto',
        'sem mudar tempo, coreografia nem o momento dos rugidos']
    },

    // ---------- MOVIMENTO (clipes próprios reais) ----------
    // cerberus-clips.json sobrescreve os aliases de reserva.
    // Reservas no index: idle Killios, walk Reed, walkback Eve,
    // run Killios, dodge Killios, block Thanatos, jump Sun,
    // crouch Eve, hit Eve, hitLarge Exel, ko Asif, looking
    // Killios, básicos Killios/Exel/Thanatos/Eve/Killios/Sun,
    // especiais Thanatos/Killios/Zeus, roar Zeus, land Sun,
    // grab Killios, grabThrown Eve. Não trocar a pose parada.
    movimento: {
      idle: { clip: 'idle', durClip: 1.3333, guarda: 'GUARD_CERBERUS exata do código; guarda bestial baixa, garras prontas, sem arma; pose parada fica como está' },
      andar: { clip: 'walk', durClip: 1.2667, loop: 7.0 },
      andarTras: { clip: 'walkback (reserva Eve)', loop: 4.7 },
      correrDashFrente: { clip: 'run', durClip: 0.6333, loop: 6.65 },
      dashTras: { clip: 'dodge', durClip: 1.4333, loop: 9.1 },
      pular: { clip: 'jump', durClip: 1.2333 },
      agachar: { clip: 'crouch', durClip: 2.0 },
      defender: { clip: 'block', durClip: 0.9, parry: 'clarão na cor de quem defendeu; atacante aberto; ultimate e agarrão não entram no parry' },
      apanhar: { clip: 'hit', durClip: 0.3333 },
      apanharForte: { clip: 'hitLarge', durClip: 0.8333 },
      ko: { clip: 'ko', durClip: 2.3667, comportamento: 'cai nocauteado e ponto, sem replay' },
      olhar: { clip: 'looking', durClip: 2.5 },
      arremessado: { clip: 'grabThrown (reserva Eve)' },
      garras: { normal: 0.55, atacandoEspecialUltimateAgarrao: 0.72, ko: 0.25, nota: 'fator de abertura das garras semiabertas de fera, sem arma' },
      paradoVivo: 'respiro/balanço leve na guarda bestial, ritmo próprio, sem mudar pose nem animação aprovada'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade 3,5x no jogo
      recarga: 0.5,
      efeito: 'dash negro com rastro vermelho e imagens residuais, sem olhos; fumaça negra e brasas na largada; rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Cerberus + CERBERUS_DMG reais) ----------
    // Comentário antigo dizia metade do especial, mas os danos
    // reais gravados abaixo são os que valem.
    basicos: {
      leve:  { label: 'garra rápida', dmg: 55, dur: 0.24, a0: 0.32, a1: 0.62, reach: 1.28, push: 2.8, react: 0.20, lunge: 0.34, power: 0.68, h: 'mid', anchor: 'handR', trailW: 0.13, clip: 'atkLight', durClip: 0.8,
               efeito: 'garra rápida negra com detalhes vermelhos e rastro curto' },
      medio: { label: 'corte em arco com duas garras', dmg: 65, dur: 0.36, a0: 0.40, a1: 0.70, reach: 1.34, push: 4.4, react: 0.32, lunge: 0.38, power: 0.95, h: 'mid', anchor: 'handL', trailW: 0.16, clip: 'atkMed', durClip: 1.0,
               efeito: 'arco das duas garras negro/vermelho, legível e curto' },
      pesado:{ label: 'garra descendente rachando o chão', dmg: 78, dur: 0.52, a0: 0.46, a1: 0.76, reach: 1.38, push: 7.2, react: 0.47, lunge: 0.40, power: 1.12, h: 'mid', anchor: 'handR', trailW: 0.18, clip: 'atkHeavy', durClip: 1.6,
               efeito: 'garra descendente com rachadura e explosão negra no chão; grunhido' },
      baixo: { label: 'rasteira', dmg: 58, dur: 0.40, a0: 0.40, a1: 0.70, reach: 1.32, push: 3.9, react: 0.32, lunge: 0.30, power: 0.82, h: 'low', anchor: 'footR', trailW: 0.15, clip: 'atkLow', durClip: 1.6,
               efeito: 'rasteira de garra rente ao chão com fumaça negra curta' },
      aereo: { label: 'mergulho aéreo de garra', dmg: 70, dur: 0.34, a0: 0.32, a1: 0.74, reach: 1.32, push: 4.8, react: 0.36, lunge: 0, power: 1.0, h: 'air', anchor: 'handR', trailW: 0.16, clip: 'atkAir', durClip: 1.8,
               efeito: 'mergulho aéreo de garra negro/vermelho; grunhido' },
      chute: { label: 'chute de garra', dmg: 62, dur: 0.38, a0: 0.40, a1: 0.70, reach: 1.32, push: 5.1, react: 0.34, lunge: 0.28, power: 0.94, h: 'mid', anchor: 'footR', trailW: 0.15, clip: 'kick', durClip: 1.2,
               efeito: 'chute de garra com arco negro/vermelho curto' }
    },

    // ---------- ESPECIAIS (SPC.Cerberus reais) ----------
    especiais: {
      hateRush: {
        label: 'Hate Rush', dmg: 130, dur: 0.95, a0: 0.20, a1: 0.92,
        spawnU: 0.18, cd: 1.2, push: 9.0, react: 0.55, power: 1.0, reach: 6.5,
        anchor: 'handR', trailW: 0.16, clip: 'hateRushClip', durClip: 2.4,
        comportamento: 'avança num dash negro rápido em direção ao oponente e morde no contato; no código persegue até 0,85 m à frente dele com aproximação dt * 13,5, acerta a até 1,15 m e abaixo de 1,25 m de altura, empurrão final 9,4 se não houver parry'
      },
      wrathClaws: {
        label: 'Wrath Claws', dmg: 130, dur: 1.05, a0: 0.18, a1: 0.94,
        spawnU: 0.15, cd: 1.3, push: 8.4, react: 0.52, power: 1.0, reach: 5.5,
        anchor: 'handR', trailW: 0.17, clip: 'wrathClawsClip', durClip: 1.1,
        comportamento: 'sequência de cortes de garra avançando, negros com detalhes vermelhos, corte visual a cada 0,16 s alternando altura; persegue até 0,90 m à frente do oponente com aproximação dt * 7,5, dano total único no contato a até 1,12 m e abaixo de 1,25 m, empurrão final 8,8 se não houver parry'
      },
      hatredHowl: {
        label: 'Hatred Howl', dmg: 130, dur: 1.50, a0: 0.30, a1: 0.95,
        spawnU: 0.30, cd: 1.5, push: 7.6, react: 0.52, power: 1.0, reach: 9.5,
        anchor: 'handR', trailW: 0.16, clip: 'hatredHowlClip', durClip: 2.8,
        comportamento: 'uivo bestial com onda negra pelo chão cruzando a arena; onda nasce 0,8 m à frente, viaja a 7,5 m/s, acerta oponente no chão abaixo de 0,35 m quando alcança ele, empurrão 7,6 e subida 2,4 se não houver parry; onda some no fim do especial e nunca fica travada'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      hatredDevourer: {
        label: 'Hatred Devourer', nomeEstilizado: 'Hatred Devourer', dmg: 650, barras: 2,
        dashDur: 0.01, cineDur: 3.2, recoverDur: 0.9, cd: 6, dashSpeed: 0,
        reach: 9.0, power: 1.0, anchor: 'handR', trailW: 0.18, clip: 'hateRushClip',
        comportamento: 'pula no oponente até 0,55 s com altura máxima 1,35, para a 0,78 m dele, cortes aos 0,65 s, 1,0 s, 1,35 s e 1,7 s, explosão negra aos 2,15 s aplicando o dano se conectou e jogando longe',
        fim: 'acertado = oponente cai em animação de nocaute no fim da cena (fujinKoFall 1,6); se a camada só desenhar a explosão, a integração garante a queda'
      },
      pureHatred: {
        label: 'Pure Hatred', nomeEstilizado: 'Pure Hatred', dmg: 780, barras: 3,
        dashDur: 0.01, cineDur: 3.8, recoverDur: 0.9, cd: 8, dashSpeed: 0,
        reach: 9.0, power: 1.0, anchor: 'handR', trailW: 0.18, clip: 'roarClip',
        comportamento: 'arena escurece até 3,3 s, olhos vermelhos no escuro até 2,55 s, ataques de todos os lados aos 0,75 s, 1,2 s, 1,65 s e 2,1 s alternando lado a 0,95 m do oponente; corpo visível antes de 0,55 s, durante cada ataque e a partir de 2,55 s; mordida gigante de energia negra aos 2,65 s; explosão e dano aos 3,05 s',
        fim: 'acertado = oponente cai em animação de nocaute no fim da cena (fujinKoFall 1,6); corpo volta visível e escuridão sai na recuperação; se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'grabClip', durClip: 1.8, dur: 2.2, alcance: 1.28, chancePerto: 0.70,
      dmg: 260,
      comportamento: 'morde o pescoço, levanta com a garra e joga no chão com explosão negra; até 0,42 s puxa o oponente para 0,82 m à frente e eleva até y 0,35, depois levanta mais 0,55 com oscilação; mordida visual e grunhido aos 0,60 s; arremesso/explosão aos 1,72 s, dano 260 e queda de nocaute se ele continuar vivo; life steal não vale no agarrão'
    },

    // ---------- PASSIVAS + VITÓRIA ----------
    passivas: {
      labelGaleria: 'Hatred Hunger + Energy Devourer + Life Steal',
      hatredHunger: 'quanto menos vida, mais dano: raw * (1 + teto * (1 - hp/maxHp)); teto 0,50 fora da Ponte, 0,30 na Ponte normal e 0,40 na Ponte difícil; não vale em dano passivo/contínuo',
      energyDevourer: 'consome 2 barras (200 de energia) do oponente sem precisar se mexer; primeira vez aos 12 s, depois a cada 20 s, só se o oponente tiver pelo menos 200, ambos vivos, em luta e Cerberus não nocauteado; aviso discreto por 1,6 s, fumaça/brasas nos dois e grunhido curto',
      lifeSteal: 'básicos e especiais curam 15% do dano realmente causado, já considerando chip de defesa; ultimates, agarrão, dano passivo e reflexo não curam; só com Cerberus vivo e abaixo do HP máximo, cura limitada ao HP faltante; aviso LIFE STEAL +N por 1,1 s e faíscas vermelhas, sem som novo',
      notaNome: 'Energy Devourer é o nome atual no código/galeria; notas antigas diziam que o nome da segunda passiva ainda não estava aprovado — não renomear sem Pedro mandar'
    },
    vitoria: {
      clip: 'roarClip', durClip: 2.8,
      comportamento: 'pose bestial rugindo bem alto, sem voz humana, fumaça negra e brasas discretas ao redor sem cobrir o corpo'
    }
  };

  // ============================================================
  // INTENSIDADES VISUAIS (só aparência; ajustar no aparelho)
  // ============================================================
  CERBERUS.visual = {
    versao: 'cerberus-visual2',
    maxElementos: 240,     // teto fixo de elementos na tela
    reservaGolpes: 56,     // vagas que fumaça/brasa nunca ocupam
    qualidade: 'auto',     // 'auto' ou número de 0.4 a 1
    fumaca: 1.0,           // quantidade de fumaça negra
    brasas: 1.0,           // quantidade de brasas
    cortes: 1.0,           // tamanho dos cortes de garra
    rachaduras: 1.0,       // tamanho das rachaduras
    contorno: 0.55,        // borda vermelha no corpo (0 desliga)
    escuridao: 0.92,       // força do escuro no Pure Hatred
    tremor: 1.0,           // multiplica o valor enviado a aoTremer
    saidaLinear: false     // true só se o jogo usa pós-processamento e o vermelho sair lavado
  };

  // ============================================================
  // FERRAMENTAS MATEMÁTICAS
  // ============================================================
  function sat(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function ss(a, b, v) { var k = sat((v - a) / (b - a)); return k * k * (3 - 2 * k); }
  function mistura(a, b, k) { return a + (b - a) * k; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function num(a, b) { return typeof a === 'number' ? a : (typeof b === 'number' ? b : 0); }
  function sorteio(x, y) {
    var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function ruido(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    return mistura(
      mistura(sorteio(ix, iy), sorteio(ix + 1, iy), fx),
      mistura(sorteio(ix, iy + 1), sorteio(ix + 1, iy + 1), fx), fy);
  }
  function fbm(x, y) {
    return ruido(x, y) * 0.55 + ruido(x * 2 + 7, y * 2 + 3) * 0.30 + ruido(x * 4 + 1, y * 4 + 13) * 0.15;
  }
  function distSegmento(px, py, s) {
    var dx = s[2] - s[0], dy = s[3] - s[1];
    var k = sat(((px - s[0]) * dx + (py - s[1]) * dy) / (dx * dx + dy * dy));
    var ex = px - s[0] - dx * k, ey = py - s[1] - dy * k;
    return Math.sqrt(ex * ex + ey * ey) - s[4];
  }

  // ============================================================
  // ATLAS PROCEDURAL (gerado uma vez, sem baixar imagem)
  // Canal R = corpo/dissolução, G = calor vermelho, B = núcleo.
  // O corte por limiar mantém borda nítida, sem névoa lavada.
  // ============================================================
  var CEL = {
    FUMACA: 0, FIAPO: 1, BRASA: 2, GARRAS: 3, ARCO: 4, RACHADURA: 5, ANEL: 6,
    EXPLOSAO: 7, OLHOS: 8, MANDIBULA: 9, ONDA: 10, RISCO: 11, VULTO: 12
  };
  var TAM_CEL = 128, LADO = 4;

  function pintorFumaca(sx, sy, esc, recorte) {
    return function (u, v, c) {
      var r = Math.sqrt(u * u + v * v);
      var n = fbm(u * esc + sx, v * esc + sy);
      var m = fbm(u * esc * 1.7 + sy, v * esc * 1.7 + sx);
      var corpo = 1.02 - r * 1.05 + (n - 0.5) * recorte;
      c[0] = sat(corpo) * (1 - ss(0.80, 0.98, r));
      c[1] = sat(1 - Math.abs(m - 0.5) * 11) * 0.75 * ss(0.15, 0.5, corpo);
      c[2] = 0;
    };
  }

  // Silhueta de fera correndo, SEM olhos (imagem residual do dash)
  var SILHUETA = [
    [-0.18, -0.04, 0.28, 0.30, 0.23],
    [0.28, 0.32, 0.52, 0.36, 0.14],
    [0.52, 0.36, 0.68, 0.28, 0.07],
    [0.28, 0.20, 0.60, -0.10, 0.09],
    [0.60, -0.10, 0.82, -0.26, 0.05],
    [0.12, 0.18, -0.10, -0.24, 0.08],
    [-0.16, -0.08, 0.16, -0.44, 0.12],
    [0.16, -0.44, -0.02, -0.86, 0.07],
    [-0.20, -0.08, -0.52, -0.38, 0.12],
    [-0.52, -0.38, -0.86, -0.58, 0.06]
  ];

  var PINTORES = [
    // 0 e 1: fumaça negra com veios de calor
    pintorFumaca(5.0, 9.0, 2.2, 1.05),
    pintorFumaca(21.0, 14.0, 3.1, 1.55),

    // 2: brasa
    function (u, v, c) {
      var k = 1 - (Math.abs(u) * 1.02 + Math.abs(v) * 1.5);
      c[0] = sat(k * 1.6);
      c[1] = 1;
      c[2] = ss(0.55, 0.95, k) * 0.8;
    },

    // 3: quatro marcas de garra (contorno negro, miolo vermelho)
    function (u, v, c) {
      var corpo = 0, i, uu, curva, esp, d;
      for (i = 0; i < 4; i++) {
        uu = (u - (i - 1.5) * 0.045) / 0.90;
        if (uu <= -1 || uu >= 1) continue;
        curva = (i - 1.5) * 0.36 + 0.28 * (1 - uu * uu) - 0.14;
        esp = (i === 1 || i === 2 ? 0.145 : 0.115) * (1 - uu * uu) * (0.72 + 0.28 * uu);
        d = 1 - Math.abs(v - curva) / Math.max(0.002, esp);
        if (d > corpo) corpo = d;
      }
      c[1] = ss(0.42, 0.68, corpo);
      c[2] = ss(0.88, 1, corpo) * 0.7;
      c[0] = sat(corpo * 1.5) * (0.55 + 0.45 * (u + 1) * 0.5);
    },

    // 4: arco largo de garra/chute
    function (u, v, c) {
      var rr = Math.sqrt(u * u + (v + 0.75) * (v + 0.75));
      var esp = 0.28 * (1 - (u * u) / 0.88);
      var corpo = esp > 0 ? 1 - Math.abs(rr - 1.25) / Math.max(0.002, esp) : 0;
      var fio = ruido(u * 3 + 6, rr * 22);
      corpo = sat(corpo);
      c[0] = sat(corpo * 1.5) * (0.72 + 0.28 * fio) * (0.55 + 0.45 * (u + 1) * 0.5);
      c[1] = ss(0.40, 0.72, corpo) * (0.55 + 0.45 * fio);
      c[2] = ss(0.88, 1, corpo) * 0.6;
    },

    // 5: rachadura radial com energia vermelha dentro
    function (u, v, c) {
      var r = Math.sqrt(u * u + v * v), an = Math.atan2(v, u);
      var corpo = sat(1 - r / 0.13), k, a, l, w, d;
      for (k = 0; k < 9; k++) {
        l = 0.62 + 0.34 * sorteio(k, 3);
        a = k * 0.698 + (sorteio(k, 1) - 0.5) * 0.5 + (ruido(r * 6, k * 3.7) - 0.5) * 0.7;
        if (r < l && Math.cos(an - a) > 0) {
          d = r * Math.abs(Math.sin(an - a));
          w = 0.085 * (1 - r / l) + 0.004;
          corpo = Math.max(corpo, 1 - d / w);
        }
        if (r > 0.34 && r < l * 0.9) {
          a += (k % 2 ? 1 : -1) * 1.1 * (r - 0.34);
          if (Math.cos(an - a) > 0) {
            d = r * Math.abs(Math.sin(an - a));
            w = 0.055 * (1 - r / (l * 0.9)) + 0.003;
            corpo = Math.max(corpo, 1 - d / w);
          }
        }
      }
      c[0] = sat(corpo * 1.4) * (1 - ss(0.94, 1, r));
      c[1] = ss(0.30, 0.62, corpo);
      c[2] = ss(0.92, 1, corpo) * (1 - r) * 0.6;
    },

    // 6: anel de choque irregular
    function (u, v, c) {
      var r = Math.sqrt(u * u + v * v) || 0.0001;
      var n = ruido(u / r * 3.2 + 9, v / r * 3.2 + 9);
      var corpo = 1 - Math.abs(r - 0.76 - (n - 0.5) * 0.10) / (0.05 + 0.10 * n);
      c[0] = sat(corpo * 1.4) * (1 - ss(0.94, 1, r));
      c[1] = ss(0.42, 0.75, corpo);
      c[2] = 0;
    },

    // 7: explosão negra em pontas, vermelha só no miolo
    function (u, v, c) {
      var r = Math.sqrt(u * u + v * v) || 0.0001;
      var n = ruido(u / r * 4.3 + 8, v / r * 4.3 + 8);
      var corpo = 1 - r / (0.38 + 0.58 * n * n);
      var m = fbm(u * 4 + 3, v * 4 + 17);
      c[0] = sat(corpo * 1.8);
      c[1] = ss(0.24, 0.62, corpo + (m - 0.5) * 0.5);
      c[2] = ss(0.74, 0.96, corpo) * 0.65;
    },

    // 8: par de olhos de fera
    function (u, v, c) {
      var ex = Math.abs(u) - 0.46, q = v - ex * 0.5;
      var corpo = 1 - (ex / 0.36) * (ex / 0.36) - Math.abs(q) / 0.26;
      c[0] = sat(corpo * 1.5);
      c[1] = ss(0, 0.28, corpo);
      c[2] = ss(0.6, 1, corpo) * 0.8;
    },

    // 9: mandíbula de energia negra, dentes só vermelhos
    function (u, v, c) {
      var x = (u + 1) * 3.5, k = Math.floor(x), tri = 1 - 2 * Math.abs(x - k - 0.5);
      var canino = (k === 1 || k === 5) ? 0.34 : 0;
      var ponta = 0.05 - (0.42 + canino) * tri;
      var topo = 0.10 + 0.72 * Math.sqrt(Math.max(0, 1 - u * u));
      var s = Math.min((topo - v) * 4, (v - ponta) * 3.2, (1 - Math.abs(u)) * 7);
      var m = fbm(u * 4 + 11, v * 4 + 2);
      c[0] = sat(s);
      c[1] = v < 0.08 ? ss(0.12, 0.40, s) : sat(1 - Math.abs(m - 0.5) * 12) * 0.7;
      c[2] = 0;
    },

    // 10: crista da onda negra pelo chão (avança para +u)
    function (u, v, c) {
      var f = ss(-1, 0.5, u);
      var topo = -1 + 1.7 * Math.pow(f, 1.5) * (1 - ss(0.55, 0.95, u)) + (ruido(u * 7 + 3, 2.5) - 0.5) * 0.34 * f;
      var corpo = (topo - v) * 1.7 + (fbm(u * 3 + 9, v * 3 + 4) - 0.5) * 0.5;
      var m = fbm(u * 4 + 2, v * 3 + 19);
      c[0] = sat(corpo * 1.3) * (1 - ss(0.92, 1, Math.abs(u)));
      c[1] = Math.max(1 - ss(0.12, 0.42, corpo), sat(1 - Math.abs(m - 0.5) * 10) * 0.8);
      c[2] = 0;
    },

    // 11: risco de velocidade (cabeça em +u)
    function (u, v, c) {
      var esp = 0.42 * ss(-1, 0.55, u) * (1 - ss(0.72, 0.98, u));
      var corpo = 1 - Math.abs(v) / Math.max(0.002, esp);
      var fio = ruido(u * 1.6 + 4, v * 16 + 30);
      c[0] = sat(corpo * 1.5) * (0.45 + 0.55 * fio);
      c[1] = ss(0.55, 0.85, fio) * 0.9;
      c[2] = 0;
    },

    // 12: vulto residual do dash, sem olhos
    function (u, v, c) {
      var d = 9, i, k;
      for (i = 0; i < SILHUETA.length; i++) {
        k = distSegmento(u, v, SILHUETA[i]);
        if (k < d) d = k;
      }
      c[0] = sat(0.08 - d * 7) * (0.62 + 0.38 * (u + 1) * 0.5);
      c[1] = ss(0.60, 0.82, ruido(u * 2 + 3, v * 12 + 40)) * 0.7;
      c[2] = 0;
    }
  ];

  function criarAtlas(T) {
    var n = TAM_CEL * LADO, dados = new Uint8Array(n * n * 4), c = [0, 0, 0];
    var i, x, y, ox, oy, p, tex;
    for (i = 0; i < PINTORES.length; i++) {
      ox = (i % LADO) * TAM_CEL;
      oy = Math.floor(i / LADO) * TAM_CEL;
      for (y = 0; y < TAM_CEL; y++) {
        for (x = 0; x < TAM_CEL; x++) {
          PINTORES[i]((x + 0.5) / TAM_CEL * 2 - 1, (y + 0.5) / TAM_CEL * 2 - 1, c);
          p = ((oy + y) * n + ox + x) * 4;
          dados[p] = sat(c[0]) * 255;
          dados[p + 1] = sat(c[1]) * 255;
          dados[p + 2] = sat(c[2]) * 255;
          dados[p + 3] = 255;
        }
      }
    }
    tex = new T.DataTexture(dados, n, n, T.RGBAFormat);
    tex.magFilter = T.LinearFilter;
    tex.minFilter = T.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  // ============================================================
  // SHADERS (mistura normal: o negro continua negro no claro)
  // ============================================================
  var VS_FX = [
    'attribute vec4 aPos;',
    'attribute vec4 aTam;',
    'attribute vec4 aFx;',
    'uniform float uLado;',
    'varying vec2 vUv2;',
    'varying vec4 vFx;',
    'void main() {',
    '  float c = cos(aPos.w), s = sin(aPos.w);',
    '  vec2 q = position.xy * aTam.xy;',
    '  q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);',
    '  vec4 mv;',
    '  if (aTam.z < 0.5) {',
    '    mv = modelViewMatrix * vec4(aPos.xyz, 1.0);',
    '    mv.xy += vec2(q.x * uLado, q.y);',
    '  } else {',
    '    mv = modelViewMatrix * vec4(aPos.x + q.x, aPos.y, aPos.z - q.y, 1.0);',
    '  }',
    '  gl_Position = projectionMatrix * mv;',
    '  vec2 cel = vec2(mod(aTam.w, 4.0), floor(aTam.w / 4.0));',
    '  vUv2 = (cel + clamp(position.xy + 0.5, 0.008, 0.992)) * 0.25;',
    '  vFx = aFx;',
    '}'
  ].join('\n');

  var FS_FX = [
    'uniform sampler2D uMapa;',
    'uniform vec3 uEscuro;',
    'uniform vec3 uSangue;',
    'uniform vec3 uVermelho;',
    'uniform vec3 uClaro;',
    'varying vec2 vUv2;',
    'varying vec4 vFx;',
    'void main() {',
    '  vec3 m = texture2D(uMapa, vUv2).rgb;',
    '  float lim = mix(0.06, 1.0, vFx.x);',
    '  float a = smoothstep(lim, lim + 0.10, m.r);',
    '  float borda = 1.0 - smoothstep(lim + 0.04, lim + 0.24, m.r);',
    '  float calor = clamp(m.g * vFx.y + borda * vFx.w, 0.0, 1.0);',
    '  vec3 cor = mix(uEscuro, uSangue, smoothstep(0.10, 0.35, calor));',
    '  cor = mix(cor, uVermelho, smoothstep(0.35, 0.62, calor));',
    '  cor = mix(cor, uClaro, m.b * vFx.y * 0.85);',
    '  gl_FragColor = vec4(cor, a * vFx.z);',
    '}'
  ].join('\n');

  var VS_NOITE = [
    'uniform float uProf;',
    'varying vec2 vP;',
    'void main() {',
    '  vP = position.xy * 2.0;',
    '  gl_Position = vec4(vP, uProf, 1.0);',
    '}'
  ].join('\n');

  var FS_NOITE = [
    'uniform float uForca;',
    'uniform float uFrente;',
    'uniform float uAspecto;',
    'uniform vec2 uFoco;',
    'uniform vec3 uNegro;',
    'uniform vec3 uSangue;',
    'varying vec2 vP;',
    'void main() {',
    '  vec2 d = vP - uFoco;',
    '  d.x *= uAspecto;',
    '  float r = length(d);',
    '  float a = mix(1.0, mix(0.10, 0.92, smoothstep(0.45, 1.55, r)), uFrente);',
    '  vec3 cor = mix(uNegro, uSangue, (1.0 - smoothstep(0.0, 1.5, r)) * 0.28 * (1.0 - uFrente));',
    '  gl_FragColor = vec4(cor, a * uForca);',
    '}'
  ].join('\n');

  // ============================================================
  // CAMADA VISUAL
  // ============================================================
  function montarCamada(T, cena, o) {
    var V = CERBERUS.visual;
    var chao = num(o.chao, 0);
    var N = V.maxElementos;
    var fator = 1, mediaDt = 0.016, relogio = 0;
    var cameraAtual = o.camera || null;
    var tmpV = new T.Vector3();
    var TA = { x: 0, y: 0, z: 0, dir: 1 }, TB = { x: 0, y: 0, z: 0, dir: 1 }, TP = { x: 0, y: 0, z: 0, dir: 1 };
    var camada = { ativa: true, falhou: false };

    function corVec(hex) {
      var r = ((hex >> 16) & 255) / 255, g = ((hex >> 8) & 255) / 255, b = (hex & 255) / 255;
      if (V.saidaLinear) { r = Math.pow(r, 2.2); g = Math.pow(g, 2.2); b = Math.pow(b, 2.2); }
      return new T.Vector3(r, g, b);
    }

    // ---------- leitura dos lutadores (nunca escreve neles) ----------
    function lerPadrao(f, s) {
      var p = (f.group && f.group.position) || f.position || f.pos || f;
      s.x = num(f.x, p.x);
      s.y = num(f.y, p.y);
      s.z = num(f.z, p.z);
      s.dir = num(f.dir, f.facing);
    }
    var lerJogo = typeof o.ler === 'function' ? o.ler : lerPadrao;
    function ler(f, s) {
      s.x = s.y = s.z = s.dir = 0;
      lerJogo(f, s);
      s.x = num(s.x); s.y = num(s.y); s.z = num(s.z); s.dir = num(s.dir);
    }
    function lerPar(atk, alvo, A, B) {
      ler(atk, A);
      if (alvo) ler(alvo, B);
      if (!A.dir) A.dir = alvo ? (B.x < A.x ? -1 : 1) : 1;
      A.dir = A.dir < 0 ? -1 : 1;
      if (!alvo) { B.x = A.x + A.dir * 1.1; B.y = chao; B.z = A.z; B.dir = -A.dir; }
    }

    // ---------- pool fixo ----------
    function elemento(i) {
      return {
        i: i, on: false, um: false, cel: 0, cam: 0, modo: 0,
        x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, atrito: 0,
        rot: 0, vr: 0, w0: 1, w1: 1, h0: 1, h1: 1, t: 0, vida: 1,
        e0: 0, e1: 1, c0: 1, c1: 1, b: 0, alfa: 1, alinha: false,
        f: null, sx: 0, sy: 0, sz: 0, arco: 0
      };
    }
    var pool = [], livres = new Int16Array(N), nl = 0, lixo = elemento(-1), i;
    for (i = 0; i < N; i++) { pool.push(elemento(i)); livres[nl++] = N - 1 - i; }

    // camadas: 0 chão, 1 fumaça/rastro, 2 cortes/explosão, 3 brasas, 4 olhos/mandíbula
    function nova(cel, cam, x, y, z, w, h, vida) {
      var p;
      if (nl === 0 || ((cam === 1 || cam === 3) && nl <= V.reservaGolpes)) p = lixo;
      else { p = pool[livres[--nl]]; p.on = true; }
      p.um = false; p.cel = cel; p.cam = cam; p.modo = 0;
      p.x = x; p.y = y; p.z = z; p.vx = p.vy = p.vz = 0; p.g = 0; p.atrito = 0;
      p.rot = 0; p.vr = 0; p.w0 = p.w1 = w; p.h0 = p.h1 = h; p.t = 0; p.vida = vida;
      p.e0 = 0; p.e1 = 1; p.c0 = p.c1 = 1; p.b = 0; p.alfa = 1; p.alinha = false;
      p.f = null; p.arco = 0;
      return p;
    }
    function liberar(p) {
      if (!p.on) return;
      p.on = false; p.f = null;
      livres[nl++] = p.i;
    }
    function qtd(n) { return Math.max(1, Math.round(n * fator)); }

    // ---------- peças visuais ----------
    function fumaca(n, x, y, z, tam, esp, vx, vy, vida) {
      if (V.fumaca <= 0) return;
      var s, p;
      for (n = qtd(n * V.fumaca); n > 0; n--) {
        s = tam * rnd(0.7, 1.25);
        p = nova(Math.random() < 0.6 ? CEL.FUMACA : CEL.FIAPO, 1,
          x + rnd(-esp, esp), y + rnd(-esp, esp) * 0.5, z + rnd(-0.25, 0.08),
          s * 0.55, s * 0.55, vida * rnd(0.75, 1.15));
        p.w1 = s * 1.35; p.h1 = s * 1.25;
        p.vx = vx * rnd(0.5, 1.2) + rnd(-1.2, 1.2) * esp;
        p.vy = vy * rnd(0.5, 1.2);
        p.atrito = 3.2; p.rot = rnd(0, 6.28); p.vr = rnd(-1.6, 1.6);
        p.c0 = 0.9; p.c1 = 0.3; p.b = 0.5; p.alfa = 0.94;
      }
    }
    function brasas(n, x, y, z, forca, dx, dy) {
      if (V.brasas <= 0) return;
      var s, p;
      for (n = qtd(n * V.brasas); n > 0; n--) {
        s = rnd(0.05, 0.115);
        p = nova(CEL.BRASA, 3, x + rnd(-0.12, 0.12), y + rnd(-0.12, 0.12), z + rnd(-0.1, 0.25),
          s * 2.6, s, rnd(0.24, 0.52));
        p.w1 = s * 0.9; p.h1 = s * 0.5;
        p.vx = dx * rnd(0.4, 1.1) + rnd(-1, 1) * forca;
        p.vy = dy * rnd(0.5, 1.2) + rnd(-0.2, 1) * forca;
        p.g = -6.5; p.atrito = 1.2; p.alinha = true; p.c1 = 0.55;
      }
    }
    function brasaLenta(x, y, z) {
      if (V.brasas <= 0) return;
      var s = rnd(0.04, 0.085), p = nova(CEL.BRASA, 3, x, y, z, s * 1.9, s, rnd(0.6, 1.0));
      p.w1 = s; p.h1 = s * 0.5;
      p.vx = rnd(-0.25, 0.25); p.vy = rnd(0.6, 1.2); p.g = 0.5; p.alinha = true; p.c1 = 0.5;
    }
    function puxar(cel, x, y, z, f, tam, vida, arco) {
      var b = cel === CEL.BRASA, p = nova(cel, b ? 3 : 1, x, y, z, b ? tam * 2.4 : tam, tam, vida);
      p.w1 = p.w0 * 0.6; p.h1 = p.h0 * 0.6;
      p.sx = x; p.sy = y; p.sz = z; p.f = f; p.arco = arco;
      p.alinha = b; p.vr = b ? 0 : rnd(-3, 3); p.b = b ? 0 : 0.55; p.c1 = 0.7;
    }
    function corte(cel, x, y, z, tam, alt, ang, dir, vida, atraso) {
      tam *= V.cortes; alt *= V.cortes;
      var p = nova(cel, 2, x, y, z, tam * 0.82 * dir, alt, vida);
      p.w1 = tam * 1.12 * dir; p.h1 = alt * 1.05;
      p.rot = ang * dir; p.t = -(atraso || 0); p.c1 = 0.8;
    }
    function anelChao(x, z, tam, vida) {
      var p = nova(CEL.ANEL, 0, x, chao + 0.035, z, tam * 0.2, tam * 0.2, vida);
      p.modo = 1; p.w1 = p.h1 = tam; p.rot = rnd(0, 6.28); p.c1 = 0.6;
    }
    function anelAr(x, y, z, tam, vida) {
      var p = nova(CEL.ANEL, 2, x, y, z, tam * 0.2, tam * 0.2, vida);
      p.w1 = p.h1 = tam; p.rot = rnd(0, 6.28); p.c1 = 0.6;
    }
    function rachadura(x, z, tam, vida) {
      tam *= V.rachaduras;
      var p = nova(CEL.RACHADURA, 0, x, chao + 0.022, z, tam * 0.92, tam * 0.92, vida);
      p.modo = 1; p.w1 = p.h1 = tam; p.rot = rnd(0, 6.28); p.c1 = 0.25;
    }
    function estouro(x, y, z, tam, vida) {
      var p = nova(CEL.EXPLOSAO, 2, x, y, z, tam * 0.4, tam * 0.4, vida);
      p.w1 = p.h1 = tam; p.rot = rnd(0, 6.28); p.c1 = 0.7;
    }
    function vulto(x, y, z, dir, vida) {
      var p = nova(CEL.VULTO, 1, x, y + 0.84, z - 0.22, 1.7 * dir, 1.62, vida);
      p.w1 = 1.95 * dir; p.h1 = 1.55; p.b = 0.8; p.c1 = 0.6; p.alfa = 0.92;
    }
    function risco(x, y, z, tam, alt, ang, dir, vida) {
      var p = nova(CEL.RISCO, 1, x, y, z, tam * dir, alt, vida);
      p.w1 = tam * 0.7 * dir; p.h1 = alt * 0.5; p.rot = ang * dir; p.b = 0.35;
    }
    // zb: afasta a explosão vertical do corpo (negativo = atrás)
    function explosaoNegra(x, z, esc, zb) {
      estouro(x, chao + 0.36 * esc, z + zb, 1.75 * esc, 0.20);
      fumaca(4 * esc, x, chao + 0.24 * esc, z + Math.min(0, zb), 0.70 * esc, 0.34 * esc, 0, 1.6 * esc, 0.42);
      rachadura(x, z, 1.9 * esc, 0.70);
      anelChao(x, z, 2.8 * esc, 0.30);
      brasas(7 * esc, x, chao + 0.25, z + 0.1, 2.4, 0, 2.6);
    }
    function poeiraQueda(x, z) {
      anelChao(x, z, 1.7, 0.24);
      fumaca(4, x, chao + 0.14, z, 0.5, 0.40, 0, 0.7, 0.32);
      brasas(3, x, chao + 0.1, z, 1.4, 0, 1.6);
    }
    function tremer(forca, seg) {
      if (typeof o.aoTremer === 'function' && V.tremor > 0) o.aoTremer(forca * V.tremor, seg);
    }

    // Elementos de um quadro só: não existe como ficarem travados
    function instante(cel, cam, x, y, z, w, h, ero, borda) {
      var p = nova(cel, cam, x, y, z, w, h, 1);
      p.um = true; p.e0 = ero; p.b = borda;
      return p;
    }
    function mandibulas(x, y, z, tam, abertura, ero) {
      var d = tam * (0.14 + abertura * 0.40);
      instante(CEL.MANDIBULA, 4, x, y + d, z, tam, tam * 0.6, ero, 0.35);
      instante(CEL.MANDIBULA, 4, x, y - d, z, tam, -tam * 0.6, ero, 0.35);
    }
    function olhos(x, y, z, tam, abre) {
      if (abre > 0.03) instante(CEL.OLHOS, 4, x, y, z, tam, tam * 0.5 * abre, 0, 0);
    }
    function onda(x, z, dir, t, ero) {
      var h = 1 + 0.08 * Math.sin(t * 24);
      instante(CEL.ONDA, 2, x - dir * 0.10, chao + 0.64 * h, z - 0.42, 2.0 * dir, 1.28 * h, ero, 0.30);
      instante(CEL.ONDA, 2, x + dir * 0.10, chao + 0.50 * h, z, 1.7 * dir, 1.00 * h, ero, 0.30);
      instante(CEL.ONDA, 2, x - dir * 0.04, chao + 0.34 * h, z + 0.42, 1.35 * dir, 0.68 * h, ero, 0.30);
    }

    // ---------- roteiros ----------
    var ROT = {}, rots = [], proximoId = 1;
    for (i = 0; i < 16; i++) {
      rots.push({
        on: false, id: 0, r: null, t: 0, i: 0, atk: null, alvo: null, ex: null,
        A: { x: 0, y: 0, z: 0, dir: 1 }, B: { x: 0, y: 0, z: 0, dir: 1 },
        ac: 0, ux: 0, n: 0, con: false, subiu: false, caiu: false
      });
    }
    var noite = 0, noiteAlvo = 0, foco = { x: 0, y: 1, z: 0 };
    var MORDIDA_PESCOCO = { tam: 0.80, y: 1.42 }, MORDIDA_CORPO = { tam: 1.05, y: 1.25 };

    function passou(a, dt, intervalo) {
      a.ac += dt;
      if (a.ac < intervalo) return false;
      a.ac = a.ac % intervalo;
      return true;
    }
    function acertou(a) {
      var c = a.ex && a.ex.conectou;
      return a.con || !!(typeof c === 'function' ? c() : c);
    }
    function trilha(a, passo, vida) {
      var dx = a.A.x - a.ux, s = dx < 0 ? -1 : 1;
      var n = Math.min(4, Math.floor(Math.abs(dx) / passo));
      for (; n > 0; n--) {
        a.ux += s * passo;
        a.n++;
        vulto(a.ux - s * 0.25, a.A.y, a.A.z, s, vida);
        risco(a.ux - s * 0.55, a.A.y + (a.n % 2 ? 1.05 : 0.60), a.A.z - 0.12, 1.3, 0.26, 0, s, vida);
      }
      if (Math.abs(a.A.x - a.ux) > passo * 2) a.ux = a.A.x;
    }
    function vigiarQueda(a) {
      if (a.B.y > chao + 0.3) a.subiu = true;
      else if (a.subiu && !a.caiu && a.B.y <= chao + 0.06) { a.caiu = true; poeiraQueda(a.B.x, a.B.z); }
    }
    function pedirQueda(nome) {
      return function (a) {
        if (a.alvo && acertou(a) && typeof o.aoExigirQueda === 'function') o.aoExigirQueda(nome, a.alvo);
      };
    }

    // Entrada: mesmos tempos do bloco "entrada"
    ROT.entrada = {
      g: 1, dur: CERBERUS.entrada.limpezaEm,
      m: [
        [0, function (a) {
          fumaca(5, a.A.x, chao + 3.4, a.A.z - 0.45, 0.95, 0.35, 0, 0.5, 0.42);
          brasas(6, a.A.x, chao + 3.4, a.A.z - 0.3, 1.8, 0, 0.5);
        }],
        [CERBERUS.entrada.quedaAte, function (a) {
          var x = a.A.x, z = a.A.z;
          explosaoNegra(x, z, 1.35, -0.60);
          rachadura(x, z, 3.5, 3.2);
          anelChao(x, z, 5.2, 0.42);
          fumaca(3, x - 0.9, chao + 0.18, z - 0.2, 0.65, 0.2, -2.6, 0.7, 0.42);
          fumaca(3, x + 0.9, chao + 0.18, z - 0.2, 0.65, 0.2, 2.6, 0.7, 0.42);
          tremer(0.16, 0.25);
        }],
        [1.02, function (a) { anelAr(a.A.x, a.A.y + 1.45, a.A.z - 0.50, 2.6, 0.32); }],
        [1.32, function (a) { anelAr(a.A.x, a.A.y + 1.45, a.A.z - 0.50, 3.1, 0.34); anelChao(a.A.x, a.A.z, 3.2, 0.32); }],
        [1.62, function (a) { anelAr(a.A.x, a.A.y + 1.45, a.A.z - 0.50, 3.5, 0.36); }]
      ],
      c: function (a, dt) {
        var lado;
        if (a.t < CERBERUS.entrada.quedaAte) {
          if (passou(a, dt, 0.06)) {
            fumaca(1, a.A.x, a.A.y + 1.95, a.A.z - 0.45, 0.65, 0.18, 0, 2.2, 0.30);
            brasas(1, a.A.x + rnd(-0.45, 0.45), a.A.y + 1.5, a.A.z - 0.3, 0.8, 0, 3.0);
            risco(a.A.x + rnd(-0.4, 0.4), a.A.y + 1.7, a.A.z - 0.55, 2.2, 0.30, -1.5708, 1, 0.13);
          }
        } else if (a.t < CERBERUS.entrada.brasasAte && passou(a, dt, CERBERUS.entrada.brasasIntervalo)) {
          lado = Math.random() < 0.5 ? -1 : 1;
          brasaLenta(a.A.x + lado * rnd(0.60, 1.35), chao + rnd(0.05, 0.7), a.A.z + rnd(-0.5, 0.2));
        }
      }
    };

    // Básicos: janelas lidas direto de CERBERUS.basicos
    var DESENHO = {
      leve: function (a, v) {
        corte(CEL.GARRAS, a.A.x + a.A.dir * 0.78, a.A.y + 1.18, a.A.z + 0.35, 1.05, 0.58, -0.45, a.A.dir, v);
      },
      medio: function (a, v) {
        corte(CEL.ARCO, a.A.x + a.A.dir * 0.72, a.A.y + 1.12, a.A.z + 0.30, 1.45, 0.92, -0.15, a.A.dir, v);
        corte(CEL.GARRAS, a.A.x + a.A.dir * 0.84, a.A.y + 1.14, a.A.z + 0.40, 1.25, 0.66, 0.50, a.A.dir, v, 0.04);
        brasas(2, a.A.x + a.A.dir * 0.9, a.A.y + 1.1, a.A.z + 0.3, 1.2, a.A.dir * 2.2, 0.6);
      },
      pesado: function (a, v) {
        corte(CEL.GARRAS, a.A.x + a.A.dir * 0.82, a.A.y + 1.05, a.A.z + 0.38, 1.75, 0.95, -1.12, a.A.dir, v);
        risco(a.A.x + a.A.dir * 0.80, a.A.y + 1.25, a.A.z + 0.15, 1.5, 0.45, -1.12, a.A.dir, v * 0.8);
      },
      baixo: function (a, v) {
        corte(CEL.ARCO, a.A.x + a.A.dir * 0.74, a.A.y + 0.22, a.A.z + 0.32, 1.45, 0.40, 0, a.A.dir, v);
        fumaca(3, a.A.x + a.A.dir * 0.65, chao + 0.10, a.A.z, 0.36, 0.30, a.A.dir * 2.6, 0.35, 0.24);
      },
      aereo: function (a, v) {
        corte(CEL.GARRAS, a.A.x + a.A.dir * 0.66, a.A.y + 0.85, a.A.z + 0.36, 1.50, 0.80, -0.85, a.A.dir, v);
        fumaca(1, a.A.x - a.A.dir * 0.2, a.A.y + 1.3, a.A.z - 0.3, 0.5, 0.1, -a.A.dir, 1.2, 0.22);
        brasas(3, a.A.x + a.A.dir * 0.5, a.A.y + 0.9, a.A.z + 0.2, 1.0, a.A.dir * 1.5, 1.5);
      },
      chute: function (a, v) {
        corte(CEL.ARCO, a.A.x + a.A.dir * 0.76, a.A.y + 0.92, a.A.z + 0.32, 1.45, 0.86, 0.32, a.A.dir, v);
        corte(CEL.GARRAS, a.A.x + a.A.dir * 1.00, a.A.y + 1.02, a.A.z + 0.40, 0.72, 0.36, 0.32, a.A.dir, v * 0.9, 0.03);
      }
    };
    function montarBasico(k) {
      var d = CERBERUS.basicos[k], ta = d.a0 * d.dur, tb = d.a1 * d.dur;
      var vida = Math.max(0.11, Math.min(0.19, (tb - ta) * 1.15));
      var m = [[ta * 0.92, function (a) { DESENHO[k](a, vida); }]];
      if (k === 'pesado') {
        m.push([tb * 0.90, function (a) {
          explosaoNegra(a.A.x + a.A.dir * 0.98, a.A.z, 0.72, 0.15);
          tremer(0.05, 0.10);
        }]);
      }
      return { g: 1, dur: d.dur, m: m };
    }
    for (var chave in DESENHO) ROT[chave] = montarBasico(chave);

    // Dash negro, sem olhos no rastro
    ROT.dash = {
      dur: 0.24,
      m: [[0, function (a) {
        fumaca(3, a.A.x, chao + 0.35, a.A.z - 0.15, 0.52, 0.16, 0, 0.7, 0.22);
        brasas(5, a.A.x, chao + 0.35, a.A.z, 1.5, 0, 1.2);
        anelChao(a.A.x, a.A.z, 1.35, 0.18);
      }]],
      c: function (a) { trilha(a, 0.34, 0.12); }
    };

    // Mordida curta usada no agarrão, Hate Rush e Hatred Devourer
    ROT._mordida = {
      dur: 0.26, m: [],
      c: function (a) {
        mandibulas(a.B.x, a.B.y + a.ex.y, a.B.z + 0.48, a.ex.tam, 1 - ss(0, 0.09, a.t), ss(0.15, 0.26, a.t));
      }
    };

    ROT.agarrao = {
      g: 1, dur: CERBERUS.agarrao.dur,
      m: [
        [0.10, function (a) {
          corte(CEL.GARRAS, a.A.x + a.A.dir * 0.70, a.A.y + 1.2, a.A.z + 0.35, 0.95, 0.5, -0.2, a.A.dir, 0.13);
        }],
        [0.52, function (a) { tocar('_mordida', a.atk, a.alvo, MORDIDA_PESCOCO); }],
        [0.60, function (a) {
          corte(CEL.GARRAS, a.B.x, a.B.y + 1.38, a.B.z + 0.42, 0.85, 0.42, -0.7, a.A.dir, 0.15);
          brasas(9, a.B.x, a.B.y + 1.42, a.B.z + 0.3, 1.9, a.A.dir * 1.2, 1.2);
          fumaca(2, a.B.x, a.B.y + 1.35, a.B.z - 0.35, 0.45, 0.12, 0, 0.8, 0.26);
          tremer(0.05, 0.08);
        }],
        [1.72, function (a) {
          explosaoNegra(a.B.x, a.B.z, 1.25, -0.35);
          tremer(0.14, 0.20);
        }]
      ],
      c: function (a, dt) {
        if (a.t > 0.62 && a.t < 1.65 && passou(a, dt, 0.15)) {
          brasas(1, a.B.x, a.B.y + 1.35, a.B.z + 0.2, 0.5, 0, 0.2);
        }
      }
    };

    ROT.hateRush = (function () {
      var d = CERBERUS.especiais.hateRush, ini = d.a0 * d.dur, fim = d.a1 * d.dur;
      return {
        g: 1, dur: d.dur,
        m: [
          [0, function (a) { fumaca(2, a.A.x, chao + 0.25, a.A.z - 0.2, 0.5, 0.2, 0, 0.6, 0.28); }],
          [ini * 0.95, function (a) {
            a.ux = a.A.x;
            corte(CEL.GARRAS, a.A.x + a.A.dir * 0.72, a.A.y + 1.1, a.A.z + 0.35, 1.2, 0.62, -0.25, a.A.dir, 0.14);
            anelChao(a.A.x, a.A.z, 1.9, 0.22);
            fumaca(4, a.A.x - a.A.dir * 0.2, chao + 0.35, a.A.z - 0.2, 0.68, 0.2, -a.A.dir * 1.6, 0.9, 0.28);
            brasas(8, a.A.x, chao + 0.4, a.A.z, 1.6, -a.A.dir * 2.6, 1.4);
          }]
        ],
        c: function (a, dt) {
          if (a.t < ini || a.t > fim) return;
          var antes = a.ux;
          trilha(a, 0.40, 0.13);
          if (a.ux !== antes && passou(a, dt, 0.045)) {
            fumaca(1, a.A.x - a.A.dir * 0.4, chao + 0.18, a.A.z, 0.42, 0.1, -a.A.dir * 1.2, 0.6, 0.20);
            brasas(1, a.A.x - a.A.dir * 0.3, chao + 0.5, a.A.z, 0.8, -a.A.dir * 2.0, 0.8);
          }
        }
      };
    })();

    ROT.wrathClaws = (function () {
      var d = CERBERUS.especiais.wrathClaws, ini = d.a0 * d.dur, fim = d.a1 * d.dur;
      var ALT = [1.28, 0.82, 1.48, 1.02], ANG = [-0.62, 0.48, -0.30, 0.68];
      return {
        g: 1, dur: d.dur,
        m: [[ini * 0.98, function (a) {
          a.ac = 0.16;
          fumaca(2, a.A.x, chao + 0.2, a.A.z - 0.1, 0.48, 0.2, -a.A.dir, 0.6, 0.24);
        }]],
        c: function (a, dt) {
          if (a.t < ini || a.t > fim || !passou(a, dt, 0.16)) return;
          var k = a.n++ % 4;
          corte(CEL.GARRAS, a.A.x + a.A.dir * 0.80, a.A.y + ALT[k], a.A.z + 0.36, 1.28, 0.62, ANG[k], a.A.dir, 0.13);
          brasas(3, a.A.x + a.A.dir * 1.0, a.A.y + ALT[k], a.A.z + 0.25, 1.1, a.A.dir * 2.4, 0.7);
          fumaca(1, a.A.x - a.A.dir * 0.2, chao + 0.14, a.A.z, 0.42, 0.14, -a.A.dir * 1.4, 0.5, 0.22);
        }
      };
    })();

    ROT.hatredHowl = (function () {
      var d = CERBERUS.especiais.hatredHowl, ini = d.spawnU * d.dur;
      return {
        g: 1, dur: d.dur,
        m: [
          [0.12, function (a) {
            fumaca(2, a.A.x, chao + 0.15, a.A.z - 0.3, 0.5, 0.35, 0, 1.0, 0.32);
            brasas(3, a.A.x, chao + 0.2, a.A.z - 0.2, 0.9, 0, 1.8);
          }],
          [ini, function (a) {
            a.sx = a.A.x; a.sd = a.A.dir; a.ux = a.A.x; a.ac = 0;
            anelAr(a.A.x + a.A.dir * 0.15, a.A.y + 1.55, a.A.z - 0.45, 2.7, 0.30);
            anelChao(a.A.x, a.A.z, 3.4, 0.34);
            rachadura(a.A.x, a.A.z, 1.7, 0.75);
            fumaca(3, a.A.x - 0.65, chao + 0.25, a.A.z - 0.3, 0.7, 0.2, -2.2, 1.0, 0.36);
            fumaca(3, a.A.x + 0.65, chao + 0.25, a.A.z - 0.3, 0.7, 0.2, 2.2, 1.0, 0.36);
            brasas(8, a.A.x, chao + 0.4, a.A.z - 0.2, 2.4, 0, 2.0);
            tremer(0.08, 0.16);
          }],
          [ini + 0.24, function (a) {
            anelAr(a.A.x + a.A.dir * 0.15, a.A.y + 1.55, a.A.z - 0.45, 3.2, 0.30);
          }]
        ],
        // Onda: 0,8 m à frente, 7,5 m/s, dissolve antes do fim do especial
        c: function (a, dt) {
          if (a.t < ini) return;
          var x = a.sx + a.sd * (0.8 + 7.5 * (a.t - ini)), px;
          if (a.ex && typeof a.ex.ondaX === 'function') { px = a.ex.ondaX(); if (typeof px === 'number') x = px; }
          onda(x, a.A.z, a.sd, a.t, ss(d.dur - 0.13, d.dur - 0.01, a.t));
          if (a.t < d.dur - 0.12 && passou(a, dt, 0.055)) {
            fumaca(1, x - a.sd * 0.7, chao + 0.18, a.A.z - 0.1, 0.48, 0.12, a.sd * 1.5, 0.8, 0.22);
            brasas(2, x + a.sd * 0.2, chao + 0.65, a.A.z + 0.2, 1.0, a.sd * 3.0, 1.6);
          }
        }
      };
    })();

    ROT.hatredDevourer = (function () {
      var d = CERBERUS.ultimates.hatredDevourer;
      function rasgo(k) {
        return function (a) {
          var lado = k % 2 ? -1 : 1, y = a.B.y + (k % 2 ? 1.02 : 1.28);
          corte(CEL.GARRAS, a.B.x, y, a.B.z + 0.45, 1.55, 0.80, k % 2 ? -0.35 : -0.75, a.A.dir * lado, 0.17);
          estouro(a.B.x, y, a.B.z + 0.25, 0.75, 0.10);
          brasas(6, a.B.x, y, a.B.z + 0.3, 1.8, a.A.dir * lado * 2.6, 1.0);
          fumaca(2, a.B.x, a.B.y + 0.7, a.B.z - 0.4, 0.62, 0.2, a.A.dir * lado, 0.9, 0.28);
          tremer(0.05, 0.07);
        };
      }
      return {
        g: 1, dur: d.cineDur,
        m: [
          [0, function (a) {
            anelChao(a.A.x, a.A.z, 2.4, 0.26);
            rachadura(a.A.x, a.A.z, 1.3, 0.5);
            fumaca(5, a.A.x, chao + 0.3, a.A.z - 0.2, 0.75, 0.3, -a.A.dir, 1.2, 0.36);
            brasas(9, a.A.x, chao + 0.4, a.A.z, 1.8, -a.A.dir * 1.5, 2.2);
          }],
          [0.55, function (a) { tocar('_mordida', a.atk, a.alvo, MORDIDA_CORPO); }],
          [0.65, rasgo(0)], [1.0, rasgo(1)], [1.35, rasgo(2)], [1.7, rasgo(3)],
          [2.15, function (a) {
            var x = a.B.x, z = a.B.z;
            explosaoNegra(x, z, 2.1, 0.10);
            estouro(x, chao + 1.0, z + 0.2, 3.1, 0.24);
            rachadura(x, z, 3.8, 0.95);
            anelChao(x, z, 6.4, 0.42);
            anelAr(x, chao + 1.0, z - 0.2, 3.6, 0.30);
            brasas(12, x, chao + 0.8, z + 0.2, 4.2, a.A.dir * 2.0, 2.6);
            tremer(0.22, 0.32);
          }],
          [d.cineDur, pedirQueda('hatredDevourer')]
        ],
        c: function (a, dt) {
          if (a.t < 0.55) {
            trilha(a, 0.42, 0.14);
            if (passou(a, dt, 0.06)) brasas(1, a.A.x, a.A.y + 0.9, a.A.z, 0.9, -a.A.dir * 1.5, 0.6);
          } else if (a.t > 1.84 && a.t < 2.08 && a.alvo) {
            // antecipação: a energia é sugada antes da explosão
            if (passou(a, dt, 0.03)) {
              puxar(CEL.BRASA, a.B.x + rnd(-1.5, 1.5), a.B.y + rnd(0.2, 2.2), a.B.z + rnd(-0.3, 0.4), a.alvo, 0.09, 0.17, 0);
            }
          } else if (a.t > 2.2) vigiarQueda(a);
        }
      };
    })();

    ROT.pureHatred = (function () {
      var d = CERBERUS.ultimates.pureHatred, TEMPOS = [0.75, 1.2, 1.65, 2.1];
      function investida(k) {
        return function (a) {
          // usa o lado real em que o jogo colocou o Cerberus
          var lado = a.A.x < a.B.x ? -1 : 1, y = a.B.y + (k % 2 ? 1.0 : 1.3);
          corte(CEL.GARRAS, a.B.x, y, a.B.z + 0.48, 1.7, 0.86, k % 2 ? 0.45 : -0.65, -lado, 0.17);
          corte(CEL.ARCO, a.B.x + lado * 0.25, y, a.B.z + 0.36, 1.6, 0.9, k % 2 ? -0.3 : 0.2, -lado, 0.14, 0.04);
          risco(a.B.x + lado * 0.9, y - 0.15, a.B.z - 0.1, 2.0, 0.42, 0, -lado, 0.13);
          fumaca(4, a.B.x + lado * 0.95, chao + 0.8, a.B.z - 0.35, 0.8, 0.3, -lado * 1.4, 0.8, 0.28);
          brasas(7, a.B.x, y, a.B.z + 0.3, 1.8, -lado * 3.0, 1.0);
          tremer(0.06, 0.08);
        };
      }
      return {
        g: 1, dur: d.cineDur,
        m: [
          [0, function (a) {
            anelChao(a.A.x, a.A.z, 3.2, 0.36);
            fumaca(5, a.A.x, chao + 0.3, a.A.z - 0.35, 0.85, 0.4, 0, 1.4, 0.44);
          }],
          [0.52, function (a) { fumaca(5, a.A.x, a.A.y + 0.9, a.A.z, 0.95, 0.3, 0, 0.6, 0.28); }],
          [TEMPOS[0], investida(0)], [TEMPOS[1], investida(1)],
          [TEMPOS[2], investida(2)], [TEMPOS[3], investida(3)],
          [2.65, function (a) {
            anelAr(a.B.x, a.B.y + 1.0, a.B.z + 0.4, 2.8, 0.24);
            brasas(12, a.B.x, a.B.y + 1.0, a.B.z + 0.5, 3.2, 0, 1.0);
            tremer(0.14, 0.14);
          }],
          [3.05, function (a) {
            var x = a.B.x, z = a.B.z;
            explosaoNegra(x, z, 2.3, 0.10);
            estouro(x, chao + 1.1, z + 0.25, 3.7, 0.26);
            rachadura(x, z, 4.3, 0.74);
            anelChao(x, z, 7.2, 0.44);
            anelAr(x, chao + 1.1, z - 0.2, 4.2, 0.32);
            brasas(14, x, chao + 0.9, z + 0.2, 4.8, 0, 2.8);
            tremer(0.26, 0.36);
          }],
          [d.cineDur, pedirQueda('pureHatred')]
        ],
        c: function (a) {
          var t = a.t, perto = 9, k, lado = 1, abre, ab, ero;
          foco.x = a.B.x; foco.y = a.B.y + 1.0; foco.z = a.B.z;
          if (t < 3.3) noiteAlvo = 1;
          if (t > 0.5 && t < 2.55) {
            for (k = 0; k < 4; k++) {
              perto = Math.min(perto, Math.abs(t - TEMPOS[k]));
              if (t > TEMPOS[k]) lado = -lado;
            }
            // fecham durante cada investida: o corpo real aparece no lugar
            abre = sat((perto - 0.10) / 0.09) * ss(0.5, 0.62, t) * (1 - ss(2.45, 2.55, t));
            olhos(a.B.x + lado * (1.2 + 0.22 * Math.sin(t * 7)), chao + 1.58 + 0.12 * Math.sin(t * 5),
              a.B.z + 0.55, 0.64, abre);
            olhos(a.B.x - lado * 2.3, chao + 2.1, a.B.z - 0.85, 0.44, abre * 0.85);
          }
          if (t > 2.35 && t < 3.05) {
            ab = t < 2.55 ? mistura(0.65, 1, ss(2.35, 2.55, t)) : 1 - ss(2.55, 2.65, t);
            ero = t < 2.5 ? 1 - ss(2.35, 2.5, t) : ss(2.88, 3.05, t);
            mandibulas(a.B.x, a.B.y + 1.0, a.B.z + 0.8, 2.9, ab, ero);
          }
          if (t > 3.1) vigiarQueda(a);
        }
      };
    })();

    // ---------- defesa, dano e passivas ----------
    ROT.parry = { dur: 0.3, m: [[0, function (a) {
      var x = a.A.x + a.A.dir * 0.55, y = a.A.y + 1.15;
      estouro(x, y, a.A.z + 0.4, 1.15, 0.14);
      anelAr(x, y, a.A.z + 0.42, 1.9, 0.22);
      brasas(9, x, y, a.A.z + 0.3, 2.6, a.A.dir * 1.5, 0.8);
    }]] };
    ROT.defesa = { dur: 0.2, m: [[0, function (a) {
      var x = a.A.x + a.A.dir * 0.48, y = a.A.y + 1.1;
      anelAr(x, y, a.A.z + 0.35, 0.85, 0.14);
      brasas(3, x, y, a.A.z + 0.3, 1.5, a.A.dir, 0.5);
    }]] };
    ROT.apanhar = { dur: 0.2, m: [[0, function (a) {
      brasas(3, a.A.x, a.A.y + 1.15, a.A.z + 0.2, 1.3, -a.A.dir * 1.6, 0.8);
      fumaca(1, a.A.x, a.A.y + 1.0, a.A.z - 0.35, 0.42, 0.1, -a.A.dir, 0.5, 0.20);
    }]] };
    ROT.apanharForte = { dur: 0.25, m: [[0, function (a) {
      brasas(7, a.A.x, a.A.y + 1.1, a.A.z + 0.2, 2.0, -a.A.dir * 2.6, 1.2);
      fumaca(3, a.A.x, a.A.y + 0.9, a.A.z - 0.35, 0.60, 0.18, -a.A.dir * 1.6, 0.7, 0.28);
    }]] };
    ROT.ko = { dur: 0.4, m: [[0, function (a) { poeiraQueda(a.A.x, a.A.z); }]] };

    ROT.energyDevourer = {
      dur: 1.6,
      m: [
        [0, function (a) { fumaca(3, a.B.x, a.B.y + 0.9, a.B.z - 0.35, 0.55, 0.25, 0, 0.9, 0.36); }],
        [1.18, function (a) {
          anelAr(a.A.x, a.A.y + 1.05, a.A.z - 0.45, 1.5, 0.26);
          brasas(5, a.A.x, a.A.y + 1.0, a.A.z - 0.2, 1.1, 0, 1.4);
        }]
      ],
      c: function (a, dt) {
        if (a.t > 1.05 || !passou(a, dt, 0.075)) return;
        a.n++;
        var fio = a.n % 3 === 0;
        puxar(fio ? CEL.FIAPO : CEL.BRASA, a.B.x + rnd(-0.25, 0.25), a.B.y + rnd(0.6, 1.5), a.B.z + 0.1,
          a.atk, fio ? 0.34 : 0.085, 0.50, rnd(0.25, 0.7));
      }
    };
    ROT.lifeSteal = { dur: 0.1, m: [[0, function (a) {
      var n = qtd(3 + Math.min(4, num(a.ex && a.ex.dano) / 40));
      for (; n > 0; n--) {
        puxar(CEL.BRASA, a.B.x + rnd(-0.2, 0.2), a.B.y + rnd(0.8, 1.4), a.B.z + 0.25,
          a.atk, 0.075, rnd(0.28, 0.46), rnd(0.10, 0.45));
      }
    }]] };

    function rugidoVitoria(tam) {
      return function (a) {
        anelAr(a.A.x, a.A.y + 1.5, a.A.z - 0.5, tam, 0.36);
        anelChao(a.A.x, a.A.z, tam, 0.34);
      };
    }
    ROT.vitoria = {
      g: 1, dur: CERBERUS.vitoria.durClip,
      m: [[0.45, rugidoVitoria(2.6)], [0.85, rugidoVitoria(3.1)], [1.25, rugidoVitoria(3.5)]],
      c: function (a, dt) {
        if (!passou(a, dt, 0.13)) return;
        var lado = a.n++ % 2 ? -1 : 1;
        brasaLenta(a.A.x + lado * rnd(0.6, 1.3), chao + rnd(0.05, 0.8), a.A.z + rnd(-0.5, 0.15));
        if (a.n % 3 === 0) fumaca(1, a.A.x + lado * 0.7, chao + 0.14, a.A.z - 0.35, 0.55, 0.15, lado * 0.5, 0.7, 0.45);
      }
    };

    // ---------- controle dos roteiros ----------
    function encerrar(a) { a.on = false; a.atk = a.alvo = a.ex = null; }

    function tocar(nome, atk, alvo, ex) {
      var r = ROT[nome], a = null, k;
      if (!camada.ativa || !r || !atk) return 0;
      for (k = 0; k < rots.length; k++) {
        if (r.g && rots[k].on && rots[k].r.g && rots[k].atk === atk) encerrar(rots[k]);
        if (!a && !rots[k].on) a = rots[k];
      }
      if (!a) return 0;
      a.on = true; a.id = proximoId++; a.r = r; a.t = 0; a.i = 0;
      a.atk = atk; a.alvo = alvo || null; a.ex = ex || null;
      a.ac = 0; a.n = 0; a.con = a.subiu = a.caiu = false;
      lerPar(a.atk, a.alvo, a.A, a.B);
      a.ux = a.A.x;
      return a.id;
    }

    function rodar(a, dt) {
      var m = a.r.m;
      a.t += dt;
      lerPar(a.atk, a.alvo, a.A, a.B);
      while (a.on && a.i < m.length && a.t >= m[a.i][0]) m[a.i++][1](a);
      if (!a.on) return;
      if (a.r.c) a.r.c(a, dt);
      if (a.t >= a.r.dur) encerrar(a);
    }

    function acerto(nome, atk, alvo, ex) {
      var d = CERBERUS.basicos[nome], k, x, y, f;
      if (!camada.ativa || !atk || !alvo) return;
      for (k = 0; k < rots.length; k++) {
        if (rots[k].on && rots[k].atk === atk && rots[k].r === ROT[nome]) rots[k].con = true;
      }
      lerPar(atk, alvo, TA, TB);
      x = TB.x - TA.dir * 0.24;
      if (ex && ex.defendeu) {
        anelAr(x, TB.y + 1.1, TB.z + 0.4, 0.9, 0.14);
        brasas(4, x, TB.y + 1.1, TB.z + 0.3, 1.6, -TA.dir, 0.6);
        return;
      }
      if (d) {
        f = d.power;
        y = TB.y + (d.h === 'low' ? 0.28 : (d.h === 'air' ? 1.30 : 1.15));
        estouro(x, y, TB.z + 0.4, 0.50 + f * 0.60, 0.09 + f * 0.05);
        brasas(2 + f * 6, x, y, TB.z + 0.3, 1.3 + f, TA.dir * 3.6 * f, 0.9);
        if (f >= 0.9) {
          anelAr(x, y, TB.z + 0.3, 0.9 + f * 0.7, 0.18);
          fumaca(2, x, y, TB.z - 0.3, 0.45 * f, 0.1, TA.dir * 1.6, 0.4, 0.22);
        }
      } else if (nome === 'hateRush') {
        tocar('_mordida', atk, alvo, MORDIDA_CORPO);
        explosaoNegra(TB.x, TB.z, 1.10, -0.30);
        brasas(9, x, TB.y + 1.1, TB.z + 0.3, 2.2, TA.dir * 4.2, 1.2);
        anelAr(x, TB.y + 1.1, TB.z + 0.2, 2.0, 0.22);
        tremer(0.10, 0.14);
      } else if (nome === 'wrathClaws') {
        corte(CEL.GARRAS, TB.x, TB.y + 1.15, TB.z + 0.44, 1.75, 0.84, -0.72, TA.dir, 0.17);
        corte(CEL.GARRAS, TB.x, TB.y + 1.15, TB.z + 0.48, 1.75, 0.84, 0.72, TA.dir, 0.17, 0.05);
        estouro(x, TB.y + 1.15, TB.z + 0.25, 1.20, 0.14);
        brasas(9, x, TB.y + 1.15, TB.z + 0.3, 2.2, TA.dir * 4.0, 1.0);
        anelChao(TB.x, TB.z, 2.2, 0.24);
        tremer(0.09, 0.13);
      } else if (nome === 'hatredHowl') {
        explosaoNegra(TB.x, TB.z, 1.20, -0.25);
        brasas(7, TB.x, chao + 0.5, TB.z + 0.3, 1.8, TA.dir * 2.4, 4.0);
        tremer(0.10, 0.15);
      }
    }

    function interromper(f) {
      for (var k = 0; k < rots.length; k++) if (rots[k].on && rots[k].atk === f) encerrar(rots[k]);
    }

    // ---------- presença: passos, pulo, pouso e Hatred Hunger ----------
    var seguidos = [];
    var uBorda = { value: V.contorno }, uCorBorda = { value: corVec(CERBERUS.cores.fx) };

    function acompanhar(f) {
      var k;
      if (!f) return;
      for (k = 0; k < seguidos.length; k++) if (seguidos[k].f === f) return;
      if (seguidos.length >= 2) seguidos.shift();
      ler(f, TP);
      seguidos.push({ f: f, ux: TP.x, ar: TP.y - chao > 0.25, ac: 0, acp: 0, acf: 0 });
    }

    function presenca(s, dt) {
      var f = s.f, v, av, sv, h, hp, max, fome, lado;
      ler(f, TP);
      v = dt > 0 ? (TP.x - s.ux) / dt : 0;
      s.ux = TP.x;
      av = Math.abs(v); sv = v < 0 ? -1 : 1; h = TP.y - chao;
      hp = num(f.hp, 1); max = num(f.maxHp, num(f.hpMax, CERBERUS.hp));
      fome = typeof f.hp === 'number' ? sat(1 - hp / Math.max(1, max)) : 0;
      uBorda.value = Math.min(0.9, V.contorno * (0.78 + 0.10 * Math.sin(relogio * 2.9) + 0.45 * fome));
      if (noite > 0.3) return;

      if (h > 0.25) {
        if (!s.ar) { s.ar = true; fumaca(2, TP.x, chao + 0.12, TP.z, 0.38, 0.2, 0, 0.5, 0.22); }
      } else if (s.ar && h < 0.05) {
        s.ar = false;
        fumaca(3, TP.x, chao + 0.10, TP.z, 0.42, 0.3, 0, 0.45, 0.26);
        anelChao(TP.x, TP.z, 1.1, 0.18);
      }
      if (!s.ar && av > 2.2 && av < 40) {
        s.acp += dt;
        if (s.acp > 0.15) {
          s.acp = 0;
          fumaca(1, TP.x - sv * 0.3, chao + 0.09, TP.z - 0.05, 0.32, 0.05, -sv * 0.8, 0.45, 0.20);
        }
      }
      if (hp <= 0 || fome < 0.05) return;
      s.ac += dt;
      if (s.ac > mistura(0.90, 0.10, Math.sqrt(fome))) {
        s.ac = 0;
        lado = Math.random() < 0.5 ? -1 : 1;
        brasaLenta(TP.x + lado * rnd(0.25, 0.65), TP.y + rnd(0.1, 1.2), TP.z - rnd(0.15, 0.45));
      }
      if (fome > 0.65 && !s.ar) {
        s.acf += dt;
        if (s.acf > 0.38) {
          s.acf = 0;
          fumaca(1, TP.x + rnd(-0.4, 0.4), chao + 0.12, TP.z - 0.35, 0.42, 0.08, 0, 0.8, 0.34);
        }
      }
    }

    // ---------- GPU ----------
    function porAtributo(geo, nome, attr) {
      if (geo.setAttribute) geo.setAttribute(nome, attr); else geo.addAttribute(nome, attr);
    }
    function atributoVivo(dados) {
      var a = new T.InstancedBufferAttribute(dados, 4);
      if (a.setUsage) a.setUsage(T.DynamicDrawUsage); else a.dynamic = true;
      return a;
    }
    var quad = new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]);
    var bPos = new Float32Array(N * 4), bTam = new Float32Array(N * 4), bFx = new Float32Array(N * 4);
    var aPos = atributoVivo(bPos), aTam = atributoVivo(bTam), aFx = atributoVivo(bFx);
    var geo = new T.InstancedBufferGeometry();
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    porAtributo(geo, 'position', new T.BufferAttribute(quad, 3));
    porAtributo(geo, 'aPos', aPos);
    porAtributo(geo, 'aTam', aTam);
    porAtributo(geo, 'aFx', aFx);

    var atlas = criarAtlas(T);
    var mat = new T.ShaderMaterial({
      uniforms: {
        uMapa: { value: atlas }, uLado: { value: 1 },
        uEscuro: { value: corVec(CERBERUS.cores.escuro) },
        uSangue: { value: corVec(CERBERUS.cores.dash) },
        uVermelho: { value: corVec(CERBERUS.cores.fx) },
        uClaro: { value: corVec(CERBERUS.cores.claro) }
      },
      vertexShader: VS_FX, fragmentShader: FS_FX,
      transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide
    });
    var malha = new T.Mesh(geo, mat);
    malha.name = 'CerberusFX';
    malha.frustumCulled = false;
    malha.renderOrder = 50;
    malha.visible = false;

    var geoNoite = new T.BufferGeometry();
    geoNoite.setIndex([0, 1, 2, 0, 2, 3]);
    porAtributo(geoNoite, 'position', new T.BufferAttribute(quad, 3));
    var uFoco = { value: new T.Vector2(0, 0) }, uForca = { value: 0 }, uAspecto = { value: 1 };
    var uNegro = { value: corVec(0x050102) }, uSangueN = { value: corVec(CERBERUS.cores.dash) };
    function criarNoite(frente) {
      var m = new T.Mesh(geoNoite, new T.ShaderMaterial({
        uniforms: {
          uProf: { value: 0 }, uFrente: { value: frente ? 1 : 0 },
          uForca: uForca, uFoco: uFoco, uAspecto: uAspecto, uNegro: uNegro, uSangue: uSangueN
        },
        vertexShader: VS_NOITE, fragmentShader: FS_NOITE,
        transparent: true, depthWrite: false, depthTest: !frente, side: T.DoubleSide
      }));
      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = frente ? 41 : 40;
      return m;
    }
    var noiteFundo = criarNoite(false), noiteFrente = criarNoite(true);

    function atualizarNoite(dt) {
      var dif = noiteAlvo - noite, d;
      noite += Math.max(-dt / 0.30, Math.min(dt / 0.25, dif));
      noite = sat(noite);
      if (noite < 0.004 || !cameraAtual) {
        noiteFundo.visible = noiteFrente.visible = false;
        return;
      }
      uForca.value = noite * V.escuridao;
      uAspecto.value = num(cameraAtual.aspect, 1) || 1;
      // escurece o cenário atrás dos dois lutadores, sem apagar os corpos
      tmpV.set(foco.x, foco.y, foco.z).applyMatrix4(cameraAtual.matrixWorldInverse);
      d = -tmpV.z + 1.3;
      tmpV.applyMatrix4(cameraAtual.projectionMatrix);
      uFoco.value.set(tmpV.x, tmpV.y);
      tmpV.set(0, 0, -d).applyMatrix4(cameraAtual.projectionMatrix);
      noiteFundo.material.uniforms.uProf.value = tmpV.z;
      noiteFundo.visible = noiteFrente.visible = true;
    }

    function mover(dt) {
      var k, p, s, u, x, y;
      for (k = 0; k < N; k++) {
        p = pool[k];
        if (!p.on) continue;
        if (p.um) { liberar(p); continue; }
        p.t += dt;
        if (p.t >= p.vida) { liberar(p); continue; }
        if (p.t < 0) continue;
        if (p.f) {
          ler(p.f, TP);
          u = p.t / p.vida;
          s = u * u * (3 - 2 * u);
          x = mistura(p.sx, TP.x, s);
          y = mistura(p.sy, TP.y + 1.05, s) + Math.sin(u * Math.PI) * p.arco;
          if (dt > 0) { p.vx = (x - p.x) / dt; p.vy = (y - p.y) / dt; }
          p.x = x; p.y = y; p.z = mistura(p.sz, TP.z, s);
        } else {
          if (p.atrito) {
            s = Math.max(0, 1 - p.atrito * dt);
            p.vx *= s; p.vy *= s; p.vz *= s;
          }
          p.vy += p.g * dt;
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          if (p.cam === 3 && p.vy < 0 && p.y < chao + 0.03) {
            p.y = chao + 0.03; p.vy *= -0.35; p.vx *= 0.6;
          }
        }
        p.rot += p.vr * dt;
      }
    }

    function escrever() {
      var n = 0, c, k, p, u, q, j;
      for (c = 0; c < 5; c++) {
        for (k = 0; k < N; k++) {
          p = pool[k];
          if (!p.on || p.cam !== c || p.t < 0) continue;
          u = p.um ? 0 : p.t / p.vida;
          q = 1 - (1 - u) * (1 - u);
          j = n * 4;
          bPos[j] = p.x; bPos[j + 1] = p.y; bPos[j + 2] = p.z;
          bPos[j + 3] = p.alinha ? Math.atan2(p.vy, p.vx) : p.rot;
          bTam[j] = mistura(p.w0, p.w1, q);
          bTam[j + 1] = mistura(p.h0, p.h1, q);
          bTam[j + 2] = p.modo; bTam[j + 3] = p.cel;
          bFx[j] = mistura(p.e0, p.e1, u * u);
          bFx[j + 1] = mistura(p.c0, p.c1, u);
          bFx[j + 2] = p.alfa; bFx[j + 3] = p.b;
          n++;
        }
      }
      geo.instanceCount = n;
      geo.maxInstancedCount = n; // versões antigas do Three.js
      malha.visible = n > 0;
      if (n > 0) { aPos.needsUpdate = true; aTam.needsUpdate = true; aFx.needsUpdate = true; }
    }

    function limpar() {
      var k;
      for (k = 0; k < N; k++) liberar(pool[k]);
      for (k = 0; k < rots.length; k++) encerrar(rots[k]);
      noite = noiteAlvo = 0;
      malha.visible = noiteFundo.visible = noiteFrente.visible = false;
    }

    function falhar(e) {
      camada.ativa = false;
      camada.falhou = true;
      try { limpar(); } catch (e2) { /* a luta continua */ }
      if (global.console && console.warn) console.warn('[Cerberus FX] camada desligada, usar visual antigo:', e);
    }

    function atualizar(dt, camera) {
      var k;
      if (!camada.ativa) return;
      try {
        dt = Math.max(0, Math.min(0.1, num(dt)));
        if (camera) cameraAtual = camera;
        relogio += dt;
        if (dt > 0) mediaDt += (dt - mediaDt) * 0.05;
        fator = typeof V.qualidade === 'number'
          ? Math.max(0.4, Math.min(1, V.qualidade))
          : (mediaDt > 0.030 ? 0.5 : (mediaDt > 0.021 ? 0.75 : 1));
        if (cameraAtual) mat.uniforms.uLado.value = cameraAtual.matrixWorld.elements[0] < 0 ? -1 : 1;
        mover(dt);
        noiteAlvo = 0;
        for (k = 0; k < rots.length; k++) if (rots[k].on) rodar(rots[k], dt);
        for (k = 0; k < seguidos.length; k++) presenca(seguidos[k], dt);
        atualizarNoite(dt);
        escrever();
      } catch (e) { falhar(e); }
    }

    // ---------- contorno vermelho e volume no corpo (não toca no rig) ----------
    var desfazer = [];
    function contornarMaterial(m) {
      var antes = m.onBeforeCompile, chaveAntes = m.customProgramCacheKey, k;
      if (!(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
      for (k = 0; k < desfazer.length; k++) if (desfazer[k].m === m) return;
      desfazer.push({ m: m, antes: antes, chave: chaveAntes });
      m.onBeforeCompile = function (s, r) {
        if (antes) antes.call(m, s, r);
        s.uniforms.uCerbBorda = uBorda;
        s.uniforms.uCerbCor = uCorBorda;
        s.fragmentShader = 'uniform float uCerbBorda;\\nuniform vec3 uCerbCor;\\n' +
          s.fragmentShader.replace('#include <dithering_fragment>', [
            '#include <dithering_fragment>',
            '{',
            '  float cbF = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);',
            '  gl_FragColor.rgb *= mix(0.80, 1.0, smoothstep(0.1, 0.7, 0.5 + 0.5 * normal.y));',
            '  gl_FragColor.rgb = mix(gl_FragColor.rgb, uCerbCor, smoothstep(0.62, 0.95, cbF) * uCerbBorda);',
            '}'
          ].join('\\n'));
      };
      m.customProgramCacheKey = function () {
        return (chaveAntes ? chaveAntes.call(m) : '') + '|cerberusContorno';
      };
      m.needsUpdate = true;
    }
    function aplicarContorno(modelo) {
      if (!modelo || !modelo.traverse || V.contorno <= 0) return;
      modelo.traverse(function (obj) {
        if (!obj.isMesh || !obj.material) return;
        if (Array.isArray(obj.material)) obj.material.forEach(contornarMaterial);
        else contornarMaterial(obj.material);
      });
    }
    function removerContorno() {
      desfazer.forEach(function (d) {
        d.m.onBeforeCompile = d.antes;
        d.m.customProgramCacheKey = d.chave;
        d.m.needsUpdate = true;
      });
      desfazer.length = 0;
    }

    function destruir() {
      limpar();
      removerContorno();
      seguidos.length = 0;
      camada.ativa = false;
      cena.remove(malha); cena.remove(noiteFundo); cena.remove(noiteFrente);
      geo.dispose(); geoNoite.dispose(); mat.dispose(); atlas.dispose();
      noiteFundo.material.dispose(); noiteFrente.material.dispose();
    }

    function protegido(fn) {
      return function (a, b, c, d) {
        try { return fn(a, b, c, d); } catch (e) { falhar(e); return 0; }
      };
    }

    camada.tocar = protegido(tocar);
    camada.acerto = protegido(acerto);
    camada.interromper = protegido(interromper);
    camada.acompanhar = protegido(acompanhar);
    camada.aplicarContorno = protegido(aplicarContorno);
    camada.removerContorno = protegido(removerContorno);
    camada.limpar = protegido(limpar);
    camada.atualizar = atualizar;
    camada.destruir = destruir;

    cena.add(noiteFundo);
    cena.add(noiteFrente);
    cena.add(malha);
    return camada;
  }

  // Devolve null se não der para criar: o jogo mantém o visual antigo
  CERBERUS.criarCamada = function (opcoes) {
    var o = opcoes || {}, T = o.THREE || global.THREE, cena = o.cena || o.scene;
    if (!T || !cena) return null;
    try {
      return montarCamada(T, cena, o);
    } catch (e) {
      if (global.console && console.warn) console.warn('[Cerberus FX] não carregou, usar visual antigo:', e);
      return null;
    }
  };

  global.CERBERUS_ANIMACOES_EFEITOS = CERBERUS;
  if (typeof module !== 'undefined' && module.exports) module.exports = CERBERUS;
})(typeof window !== 'undefined' ? window : globalThis);
