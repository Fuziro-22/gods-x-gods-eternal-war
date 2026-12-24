// ============================================================
// HELLA — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual da Hella, sem
//    substituir ATK.Hella / SPC.Hella / ULT.Hella /
//    SOUL_DEVOURER_DEF do index.
// 2) A camada só DESENHA (disparos de energia esmeralda do
//    cajado, correntes próprias de Helheim, lâmina esmeralda,
//    explosão do cajado, vórtice com mãos espectrais, orbe da
//    alma, fumaça/caveirinhas do dash e efeitos da ENTRADA).
//    Quem decide dano, alcance, tempo, cooldown, acerto e
//    queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados da Hella no index SOMENTE com
//    esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção. Se a
//    camada só desenhar a explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada da Hella ("Entrada e tudo", Pedro).
// 7) CAJADO SEMPRE NA MÃO DELA, normal, mesmo sem atacar:
//    parado/andar/dash/entrada/defesa/ataques/vitória, nunca
//    some nem fica invertido. Carregamento com prioridade 1
//    (arma da lutadora da luta, nunca fundo) e retry — lição do
//    machado do Ares, do bastão do Sun e do chicote da Eris:
//    em fundo a arma ficava atrás dos preloads e ela lutava
//    sem cajado. Modelo assets/hella-cajado.glb na mão direita,
//    gema verde no topo.
// 8) Tudo em verde esmeralda de verdade (correção de Pedro,
//    18/12/2026): núcleo esmeralda saturado, nunca branco
//    estourado nem verde veneno do Loki. Básicos TODOS
//    disparos com o cajado, nada com o braço; especiais
//    emanando da gema do cajado; símbolos em runas nórdicas;
//    corrente própria, diferente da corrente do Odin; Dead
//    Queen Blade sem parecer arma do Ares nem da Eris.
// 9) Rastros curtos que somem rápido, sem poluir a luta
//    (correção do Zeus). Projéteis nunca travados no ar.
//    Sem pixel art. Sem mudar gameplay, dano, alcance, tempo
//    ou ordem dos golpes.
//
// ------------------------------------------------------------
// CAMADA VISUAL (HELLA.criarCamada) — como chamar:
//
//   var fx = HELLA_ANIMACOES_EFEITOS.criarCamada({
//     THREE: THREE, scene: scene, camera: camera,
//     dono: grupoDaHella,        // Object3D com origem nos pés
//     alvo: grupoDoOponente,     // Object3D com origem nos pés
//     cajado: modeloDoCajado,    // ou depois: fx.prenderCajado(obj)
//     lado: 1,                   // 1 = olhando pra +X, -1 = pra -X
//     chao: 0,                   // altura do chão
//     qualidade: 'media',        // 'baixa' | 'media'
//     aoPedirNocaute: function (nome) { /* tocar o K.O. do oponente */ },
//     aoFalhar: function (erro) { /* voltar pro visual antigo */ }
//   });
//   if (!fx) { /* manter o visual antigo */ }
//
//   Todo frame, DEPOIS do mixer:  fx.atualizar(dt, { lado: 1 });
//     (no hitstop, passar dt = 0: o efeito congela junto)
//   Começo de golpe:  fx.tocar('leve') / 'medio' / 'pesado' /
//     'baixo' / 'aereo' / 'chute' / 'agarrao' / 'helheimChains' /
//     'deadQueenBlade' / 'furyOfHelheim' / 'helheimVortex' /
//     'soulDevourer'
//   Outros:  fx.tocar('entrada') / 'dash' / 'pouso' / 'defesa' /
//     'parry' / 'passiva' / 'vitoria'
//     (dash pra trás: fx.tocar('dash', { dir: -1 }) em X do mundo)
//   Acerto confirmado pelo jogo:  fx.impacto('leve', ponto)
//   Ultimate conectou:  fx.conectou('helheimVortex')
//                       fx.conectou('soulDevourer')
//   Golpe interrompido:  fx.cancelar()
//   Fim de round / troca de luta:  fx.limpar()
//   Saiu da luta de vez:  fx.destruir()
//
// Convenção: luta no eixo X, altura no Y, câmera lateral no Z.
// A camada inteira usa 1 draw call, 1 material e 1 textura
// desenhada em código no carregamento (nenhum arquivo novo).
// ------------------------------------------------------------
//
// Identidade: Hella, rainha de Helheim (panteão nórdico),
// 1,70 m, 1.000 HP, velocidade normal (1x), verde esmeralda
// com preto. Fria, majestosa e implacável, comanda os mortos
// como um exército silencioso. Guarda elegante e ereta,
// cajado na mão direita, queixo erguido (GUARD_HELLA).
// Rig dela ainda é atalho herdado da Eris (Pedro ainda não
// mandou re-rigar): não deformar a pose dela.
// ============================================================
(function (global) {
  'use strict';

  var HELLA = {
    id: 'Hella',
    nome: 'Hella, rainha de Helheim (panteão nórdico)',
    altura: 1.70,
    hp: 1000,
    velocidade: 1.0,
    cores: {
      fx: 0x00a85c,        // esmeralda principal (HELLA_C)
      claro: 0x00cc6e,     // esmeralda claro (HELLA_LIGHT_C)
      nucleo: 0x00d977,    // esmeralda vivo do núcleo/brilho (HELLA_LIGHT, ainda verde de verdade)
      escuro: 0x03130b,    // preto esverdeado (HELLA_DARK, contorno/fumaça)
      dash: 0x00b35f,      // dash esmeralda saturado, sem estourar pra branco
      dashEscuro: 0x034d2c,
      dashMedio: 0x008c50,
      dashProfundo: 0x007a45
    },
    voz: {
      id: 'avocado_v2:Karen', // opção 1 oficial: fria e majestosa, velocidade 88; nunca mexer no tom/pitch
      nota: 'seleção/entrada/vitória aprovadas, gritos dos 5 ataques aprovados, 3 gritos de dor aprovados, efeitos sem assobio. Texto exato das frases de seleção/entrada/vitória NÃO está escrito no index (só os áudios hella-selecao/entrada/vitoria.mp3); não inventar frase.',
      entradaAudio: 'assets/hella-entrada.mp3 (5,33 s, voz entra aos 0,35 s da entrada)'
    },
    cajado: {
      modelo: 'assets/hella-cajado.glb',
      mao: 'direita',
      regra: 'SEMPRE na mão dela, normal, mesmo sem atacar (parado/andar/dash/entrada/defesa/ataques/vitória); nunca some nem fica invertido; carregamento prioridade 1 com retry (até 3 tentativas no código atual), nunca em fundo atrás dos preloads'
    },
    nomesEstilizados: ['HELHEIM VORTEX', 'SOUL DEVOURER'], // aprovados por Pedro, manter exatos

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 3.6,
      descricao: 'Desce flutuando de frente do vórtice verde com fumaça e caveirinhas, posa de frente e assume o idle elegante, falando na voz oficial aprovada, cajado sempre na mão.',
      vozEm: 0.35,
      descida: 'frontal: surge a 2,6 m de altura no vórtice esmeralda com clarão, faíscas e fumaça; voz aos 0,35s; desce flutuando até pousar por volta de 2,3s com fumaça esmeralda pelo chão; vórtice deformado no alto com runas nórdicas brilhando e correntes verdes próprias saindo do vórtice pros lados dela, recuando no pouso (até 3,05s); faíscas verdes girando ao redor até 3,2s; assume o idle elegante aos 3,3s, total 3,6s',
      guardaEm: 3.3,
      pulavel: true,
      efeitos: ['vórtice esmeralda deformado no alto com runas nórdicas brilhando',
        'fumaça verde e caveirinhas ao redor dela descendo flutuando de frente',
        'correntes verdes próprias dela saindo do vórtice pros lados, recuando no pouso',
        'cajado na mão direita o tempo todo da entrada, sem sumir nem inverter',
        'fumaça esmeralda pelo chão no pouso e faíscas verdes girando ao redor',
        'idle elegante assumido no final, cajado na mão',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Hella herda clipes no mixamo-clips.json: andar/corrida/
    // defesa/pulo do Reed, disparos do cajado na conjuração do
    // Antares apontando o cajado (leve/médio/baixo/aéreo/chute
    // triplo e Fury), pesado e Helheim Chains erguendo o
    // cajado (Flames), Dead Queen Blade girando o cajado
    // (Soul Reap), ultimates erguendo os braços/cajado
    // (Flames), vitória sentada rindo (Sitting Laughing).
    // Do Zeus ficam só reação/K.O./idle genéricos. Rig ainda
    // atalho herdado da Eris: não deformar a pose.
    // Durações individuais dos clipes de movimento NÃO estão
    // escritas no index — não inventar; quem manda no tempo é
    // o jogo/clipe atual.
    movimento: {
      idle: { clip: 'idle (procedural elegante, cajado na mão)' },
      andar: { clip: 'walk (do Reed)' },
      andarTras: { clip: 'walkback' },
      correr: { clip: 'run (do Reed)' },
      pular: { clip: 'jump (do Reed)' },
      apanhar: { clip: 'hit' },
      apanharForte: { clip: 'hitLarge' },
      defender: { clip: 'block (do Reed) + pose de defesa dela: cajado atravessado à frente do peito com as duas mãos, base elegante e ereta' },
      ko: { clip: 'ko' },
      olhar: { clip: 'looking' },
      arremessado: { clip: 'grabThrown' },
      guarda: 'GUARD_HELLA (pose exata do código; elegante e ereta, cajado na mão direita, queixo erguido)',
      paradoVivo: 'respiro/balanço leve na guarda elegante, cajado firme na mão, sem mudar a pose aprovada',
      defesa: 'cajado atravessado à frente do peito com as duas mãos, base elegante e ereta; parry com desvio metálico esmeralda próprio, sem assobio'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1x)
      recarga: 0.5,
      efeito: 'fumaça verde esmeralda com caveirinhas cortando o ar, cajado sempre na mão, rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Hella reais; dano na tabela genérica) ----------
    // TODOS os básicos são disparos de energia verde esmeralda
    // do cajado, saindo da gema — nada de braço/soco/chute. O
    // botão de chute vira disparo triplo e o baixo varre rente
    // ao chão. Cajado na mão em todos, sem sumir nem inverter.
    basicos: {
      leve:  { dmg: 30, dur: 0.34, a0: 0.36, a1: 0.62, reach: 2.00, push: 2.4, react: 0.20, lunge: 0.20, power: 0.60, anchor: 'blade', trailW: 0.12, clip: 'atkLight (Antares apontando o cajado)',
               efeito: 'disparo leve de energia esmeralda saindo da gema do cajado' },
      medio: { dmg: 55, dur: 0.48, a0: 0.44, a1: 0.70, reach: 2.10, push: 3.8, react: 0.30, lunge: 0.25, power: 0.88, anchor: 'blade', trailW: 0.14, clip: 'atkMed (Antares apontando o cajado)',
               efeito: 'disparo médio de energia esmeralda saindo da gema do cajado' },
      pesado:{ dmg: 90, dur: 0.62, a0: 0.48, a1: 0.76, reach: 2.30, push: 6.4, react: 0.42, lunge: 0.25, power: 1.0, anchor: 'blade', trailW: 0.16, clip: 'atkHeavy (Flames erguendo o cajado)',
               efeito: 'disparo pesado erguendo o cajado, energia esmeralda da gema' },
      baixo: { dmg: 45, dur: 0.46, a0: 0.42, a1: 0.68, reach: 2.10, push: 3.2, react: 0.28, lunge: 0.20, power: 0.72, anchor: 'blade', trailW: 0.13, clip: 'atkLow (Antares apontando o cajado)',
               efeito: 'disparo baixo do cajado rente ao chão, varrendo o solo' },
      aereo: { dmg: 65, dur: 0.44, a0: 0.34, a1: 0.74, reach: 2.10, push: 4.0, react: 0.32, lunge: 0, power: 0.92, anchor: 'blade', trailW: 0.14, clip: 'atkAir (Antares apontando o cajado)',
               efeito: 'disparo aéreo do cajado pra baixo, da gema' },
      chute: { dmg: 50, dur: 0.48, a0: 0.42, a1: 0.70, reach: 2.10, push: 4.6, react: 0.32, lunge: 0.20, power: 0.88, anchor: 'blade', trailW: 0.13, clip: 'kick (Antares apontando o cajado, disparo triplo)',
               efeito: 'disparo triplo de energia esmeralda do cajado; nenhuma perna, é cajado' }
    },

    // ---------- ESPECIAIS (SPC.Hella reais) ----------
    // Todos emanando da gema do cajado, verde esmeralda de
    // verdade, símbolos em runas nórdicas quando houver símbolo.
    especiais: {
      helheimChains: {
        label: 'Helheim Chains', dmg: 125, dur: 1.25, a0: 0.30, a1: 0.92,
        spawnU: 0.30, cd: 1.3, push: 5.2, react: 0.46, power: 1.0, reach: 6.8,
        anchor: 'blade', trailW: 0.14, clip: 'helheimChainsClip (Flames erguendo o cajado)',
        comportamento: 'o cajado emana energia esmeralda que cria as correntes de Helheim nascendo da gema: prendem o oponente e puxam ele pra perto dela; corrente própria dela, diferente da corrente do Odin; cajado na mão o tempo todo'
      },
      deadQueenBlade: {
        label: 'Dead Queen Blade', dmg: 135, dur: 1.05, a0: 0.30, a1: 0.92,
        spawnU: 0.30, cd: 1.2, push: 6.4, react: 0.46, power: 1.0, reach: 3.4,
        anchor: 'blade', trailW: 0.16, clip: 'deadQueenBladeClip (Soul Reap girando o cajado)',
        comportamento: 'a lâmina esmeralda de Helheim sai do cajado num corte gigante emanando da gema, sem parecer arma do Ares nem da Eris; cajado na mão o tempo todo'
      },
      furyOfHelheim: {
        label: 'Fury of Helheim', dmg: 130, dur: 0.95, a0: 0.30, a1: 0.92,
        spawnU: 0.30, cd: 1.2, push: 6.6, react: 0.48, power: 1.0, reach: 3.0,
        anchor: 'blade', trailW: 0.15, clip: 'furyOfHelheimClip (Antares disparando o cajado)',
        comportamento: 'explosão de energia esmeralda emanando da gema do cajado; cajado na mão o tempo todo'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      helheimVortex: {
        label: 'Helheim Vortex', nomeEstilizado: 'HELHEIM VORTEX', dmg: 260, dashDur: 0.42, cineDur: 2.6,
        recoverDur: 0.9, cd: 6, dashSpeed: 5.6, reach: 2.2, anchor: 'blade', trailW: 0.16,
        clip: 'helheimVortex (Flames erguendo os braços comandando o vórtice)',
        comportamento: 'avança; se conectar, vórtice verde esmeralda com mãos espectrais prende e drena o oponente, com explosão final, e ele cai em nocaute; errou o avanço, fica aberta na recuperação; cajado sempre na mão',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      soulDevourer: {
        label: 'Soul Devourer', nomeEstilizado: 'SOUL DEVOURER', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.0,
        recoverDur: 0.9, cd: 8, dashSpeed: 0, reach: 0, anchor: 'handL', trailW: 0.16,
        clip: 'soulDevourer (Flames erguendo o cajado drenando a alma)',
        comportamento: 'correntes de Helheim emanando da gema prendem o oponente, o orbe da alma sai dele, voa até ela e explode em chamas verdes esmeralda aos 2,20s da cena; ele cai em nocaute; cajado sempre na mão',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'HELLA_GRAB_KEYS (chaves exatas do código)',
      dur: 2.0,
      comportamento: 'correntes do cajado prendem e puxam o oponente pra perto, ela segura nas correntes com a chama esmeralda crescendo e a explosão de energia esmeralda do cajado joga ele longe (70% de perto); cajado na mão o tempo todo, sem sumir nem inverter. Dano específico do agarrão NÃO está isolado no index — não inventar número.'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: "Dead Queen's Gaze",
      comportamento: 'o olhar dela deixa o oponente lento de tempos em tempos: no código, a cada 10s (primeiro olhar após 6s), se o oponente estiver no chão, à frente dela e a até 4,5 m, ele fica lento por 3s (velocidade x0,55), com faíscas esmeralda nele. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'sittingLaughing',
      comportamento: 'senta no ar de pernas cruzadas rindo, cabeça pra trás, cajado apoiado no ombro, com fumaça/caveirinhas esmeralda ao redor; cajado sempre na mão, sem sumir nem inverter'
    },

    // ---------- VISUAL (só intensidade do desenho; nada aqui muda gameplay) ----------
    visual: {
      intensidade: {
        brilho: 1.0,      // 0.8 = mais escuro; o teto é sempre o núcleo esmeralda
        particulas: 1.0,  // 0.6 = menos fumaça e faísca
        impacto: 1.0      // tamanho dos estouros
      },
      qualidades: {
        baixa: { quads: 170, particulas: 70, atlas: 512, fator: 0.6, elos: 16 },
        media: { quads: 260, particulas: 120, atlas: 1024, fator: 1.0, elos: 24 }
      },
      // tam = grossura do disparo, alt = altura de chegada, n = quantos disparos
      basicos: {
        leve:   { tam: 0.26, alt: 1.15, n: 1, peso: 0.60 },
        medio:  { tam: 0.34, alt: 1.08, n: 1, peso: 0.85 },
        pesado: { tam: 0.52, alt: 1.05, n: 1, peso: 1.30, runa: true },
        baixo:  { tam: 0.32, alt: 0.14, n: 1, peso: 0.75, rente: true },
        aereo:  { tam: 0.36, alt: 0,    n: 1, peso: 0.95, desce: true },
        chute:  { tam: 0.25, alt: 1.05, n: 3, peso: 0.65 }
      },
      pesos: { helheimChains: 0.9, deadQueenBlade: 1.6, furyOfHelheim: 1.55 },
      entrada: { alturaVortice: 2.6, pouso: 2.3, fimCorrentes: 3.05, fimFaiscas: 3.2 },
      agarrao: { explode: 0.70 },            // fração de agarrao.dur, se o jogo não chamar impacto('agarrao')
      ultimates: { vortexExplode: 2.03,      // segundos na cena, se o jogo não chamar impacto('helheimVortex')
                   almaSai: 0.70, almaVoa: 1.15, almaExplode: 2.20 },
      passiva: { dur: 3.0 }
    }
  };

  // ============================================================
  // CAMADA VISUAL
  // ============================================================

  // Células do atlas (4 x 4)
  var FUMACA = 0, CAVEIRA = 1, CENTELHA = 2, DISPARO = 3,
      ELO = 4, ELO_LADO = 5, LAMINA = 6, VORTICE = 7,
      MAO = 8, ORBE = 9, ANEL = 10, CHAMA = 11,
      RUNA = 12 /* 12, 13 e 14: H, E e L em Elder Futhark */, ESTRELA = 15;

  // Grupos de efeito
  var G_GOLPE = 1, G_DASH = 2, G_PASSIVA = 3, G_CENA = 4, G_IMPACTO = 5;

  var PI2 = Math.PI * 2;

  function limita(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function mistura(a, b, k) { return a + (b - a) * k; }
  function sobe(v, a, b) { v = limita((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  function sai(k) { k = limita(k, 0, 1); return 1 - (1 - k) * (1 - k); }
  function acaso(a, b) { return a + Math.random() * (b - a); }

  // ------------------------------------------------------------
  // Atlas desenhado em código, uma vez, no carregamento.
  // Vermelho = cobertura; verde = tom (0 contorno preto
  // esverdeado, 1 núcleo esmeralda). A cor final sai do shader.
  // ------------------------------------------------------------
  function desenharAtlas(tam) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = tam;
    var c = cv.getContext('2d');
    if (!c) return null;
    var S = tam / 4;
    c.fillStyle = '#000';
    c.fillRect(0, 0, tam, tam);
    c.lineCap = 'round';
    c.lineJoin = 'round';

    function cor(t) { return 'rgb(255,' + Math.round(t * 255) + ',0)'; }
    function cel(i, f) {
      var col = i % 4, lin = Math.floor(i / 4);
      c.save();
      c.beginPath();
      c.rect(col * S, lin * S, S, S);
      c.clip();
      c.translate((col + 0.5) * S, (lin + 0.5) * S);
      c.scale(S / 2, S / 2);
      f();
      c.restore();
    }
    function bola(x, y, r, t) {
      c.fillStyle = cor(t);
      c.beginPath();
      c.arc(x, y, r, 0, PI2);
      c.fill();
    }
    function risco(p, l, t) {
      c.strokeStyle = cor(t);
      c.lineWidth = l;
      c.beginPath();
      c.moveTo(p[0], p[1]);
      for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.stroke();
    }
    function forma(p, t) {
      c.fillStyle = cor(t);
      c.beginPath();
      c.moveTo(p[0], p[1]);
      for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.closePath();
      c.fill();
    }

    var RUNAS = [
      [[-0.4, -0.75, -0.4, 0.75], [0.4, -0.75, 0.4, 0.75], [-0.4, -0.22, 0.4, 0.22]],
      [[-0.44, -0.75, -0.44, 0.75], [0.44, -0.75, 0.44, 0.75], [-0.44, -0.75, 0, -0.25, 0.44, -0.75]],
      [[-0.18, -0.78, -0.18, 0.78], [-0.18, -0.78, 0.38, -0.28]]
    ];
    function runa(i, l, t) {
      for (var j = 0; j < RUNAS[i].length; j++) risco(RUNAS[i][j], l, t);
    }

    // Fumaça com volume e contorno (nunca névoa)
    cel(FUMACA, function () {
      var l = [[0, 0, 0.5], [0.4, 0.08, 0.36], [-0.38, 0.14, 0.38], [0.16, -0.4, 0.36],
               [-0.24, -0.36, 0.33], [0.2, 0.4, 0.34], [-0.2, 0.44, 0.28]], i;
      for (i = 0; i < l.length; i++) bola(l[i][0], l[i][1], l[i][2] + 0.07, 0);
      for (i = 0; i < l.length; i++) bola(l[i][0], l[i][1], l[i][2] - 0.02, 0.3);
      for (i = 0; i < l.length; i++) bola(l[i][0] - 0.06, l[i][1] - 0.08, l[i][2] * 0.62, 0.56);
      bola(-0.16, -0.3, 0.15, 0.85);
      bola(0.2, -0.36, 0.11, 0.85);
    });

    // Caveirinha
    cel(CAVEIRA, function () {
      bola(0, -0.16, 0.68, 0);
      c.fillStyle = cor(0); c.fillRect(-0.38, 0.15, 0.76, 0.66);
      bola(0, -0.16, 0.57, 0.6);
      c.fillStyle = cor(0.6); c.fillRect(-0.28, 0.2, 0.56, 0.5);
      bola(-0.12, -0.38, 0.27, 0.95);
      bola(-0.24, -0.02, 0.19, 0);
      bola(0.24, -0.02, 0.19, 0);
      bola(-0.24, 0, 0.07, 1);
      bola(0.24, 0, 0.07, 1);
      forma([0, 0.12, -0.09, 0.3, 0.09, 0.3], 0);
      risco([-0.14, 0.46, -0.14, 0.7], 0.05, 0);
      risco([0, 0.46, 0, 0.7], 0.05, 0);
      risco([0.14, 0.46, 0.14, 0.7], 0.05, 0);
    });

    // Centelha alongada
    cel(CENTELHA, function () {
      forma([-0.94, 0, 0, -0.34, 0.94, 0, 0, 0.34], 0);
      forma([-0.8, 0, 0, -0.23, 0.8, 0, 0, 0.23], 0.65);
      forma([-0.6, 0, 0, -0.12, 0.6, 0, 0, 0.12], 1);
    });

    // Disparo: cabeça à direita, cauda curta à esquerda
    cel(DISPARO, function () {
      function gota(h, cauda, t) {
        c.fillStyle = cor(t);
        c.beginPath();
        c.moveTo(cauda, 0);
        c.quadraticCurveTo(-0.1, -h, 0.46, -h);
        c.arc(0.46, 0, h, -Math.PI / 2, Math.PI / 2);
        c.quadraticCurveTo(-0.1, h, cauda, 0);
        c.fill();
      }
      risco([-0.7, -0.42, 0.1, -0.36], 0.14, 0);
      risco([-0.62, 0.44, 0.14, 0.36], 0.14, 0);
      gota(0.46, -0.95, 0);
      gota(0.36, -0.78, 0.5);
      gota(0.27, -0.5, 0.75);
      gota(0.17, -0.12, 1);
      risco([-0.62, -0.42, 0.06, -0.36], 0.06, 0.75);
      risco([-0.54, 0.44, 0.1, 0.36], 0.06, 0.75);
    });

    // Elo de Helheim: pontudo, com espinhos
    cel(ELO, function () {
      function anel(l, t) {
        c.strokeStyle = cor(t);
        c.lineWidth = l;
        c.beginPath();
        c.moveTo(-0.7, 0);
        c.quadraticCurveTo(0, -0.95, 0.7, 0);
        c.quadraticCurveTo(0, 0.95, -0.7, 0);
        c.closePath();
        c.stroke();
      }
      forma([-0.18, -0.45, 0, -0.95, 0.18, -0.45], 0);
      forma([-0.18, 0.45, 0, 0.95, 0.18, 0.45], 0);
      anel(0.38, 0);
      forma([-0.09, -0.5, 0, -0.8, 0.09, -0.5], 0.7);
      forma([-0.09, 0.5, 0, 0.8, 0.09, 0.5], 0.7);
      anel(0.22, 0.58);
      anel(0.08, 1);
    });

    // Elo visto de lado: vértebra
    cel(ELO_LADO, function () {
      forma([-0.92, 0, -0.55, -0.34, 0, -0.2, 0.55, -0.34, 0.92, 0, 0.55, 0.34, 0, 0.2, -0.55, 0.34], 0);
      forma([-0.76, 0, -0.52, -0.2, 0, -0.1, 0.52, -0.2, 0.76, 0, 0.52, 0.2, 0, 0.1, -0.52, 0.2], 0.55);
      risco([-0.5, 0, 0.5, 0], 0.08, 1);
    });

    // Lâmina: lua espectral com runas gravadas
    cel(LAMINA, function () {
      function lua(x, y, fora, dentro, t) {
        c.fillStyle = cor(t);
        c.beginPath();
        c.moveTo(x, -y);
        c.quadraticCurveTo(fora, 0, x, y);
        c.quadraticCurveTo(dentro, 0, x, -y);
        c.fill();
      }
      lua(-0.45, 0.93, 1.5, 0.5, 0);
      lua(-0.38, 0.82, 1.32, 0.62, 0.5);
      lua(-0.32, 0.72, 1.24, 0.84, 0.78);
      lua(-0.26, 0.62, 1.17, 0.98, 1);
      for (var i = 0; i < 3; i++) {
        c.save();
        c.translate(i === 1 ? 0.21 : 0.1, (i - 1) * 0.36);
        c.scale(0.12, 0.12);
        runa(i, 0.34, 0);
        c.restore();
      }
    });

    // Vórtice: braços separados, com vão pra não tapar os lutadores
    cel(VORTICE, function () {
      var cam = [[0.24, 0], [0.15, 0.45], [0.055, 1]], k, a, s;
      for (k = 0; k < 3; k++) {
        for (a = 0; a < 5; a++) {
          for (s = 0; s < 22; s++) {
            var r0 = 0.82 - 0.7 * s / 22, r1 = 0.82 - 0.7 * (s + 1) / 22;
            var g0 = a * PI2 / 5 + (0.82 - r0) * 4.4, g1 = a * PI2 / 5 + (0.82 - r1) * 4.4;
            var l = cam[k][0] * (0.25 + 0.75 * Math.sin(Math.PI * (s + 1) / 24));
            risco([Math.cos(g0) * r0, Math.sin(g0) * r0, Math.cos(g1) * r1, Math.sin(g1) * r1], l, cam[k][1]);
          }
        }
      }
      bola(0, 0, 0.15, 0);
      bola(0, 0, 0.07, 0.8);
    });

    // Mão espectral: dedos pra cima
    cel(MAO, function () {
      var d = [[0, 0.88, 0, 0.35], [-0.25, 0.2, -0.42, -0.32, -0.28, -0.7],
               [-0.08, 0.1, -0.14, -0.48, -0.02, -0.84], [0.1, 0.1, 0.17, -0.46, 0.2, -0.8],
               [0.26, 0.2, 0.42, -0.26, 0.38, -0.6], [-0.2, 0.42, -0.6, 0.12, -0.6, -0.18]], i;
      for (i = 0; i < d.length; i++) risco(d[i], i ? 0.25 : 0.42, 0);
      bola(0, 0.3, 0.4, 0);
      for (i = 0; i < d.length; i++) risco(d[i], i ? 0.13 : 0.28, 0.48);
      bola(0, 0.3, 0.31, 0.48);
      for (i = 1; i < d.length; i++) risco(d[i], 0.045, 1);
      bola(-0.04, 0.26, 0.13, 0.85);
    });

    // Orbe da alma, com rosto
    cel(ORBE, function () {
      risco([-0.62, 0.3, -0.8, 0.62], 0.2, 0);
      risco([0.6, 0.34, 0.78, 0.66], 0.2, 0);
      bola(0, 0, 0.8, 0);
      bola(0, 0, 0.7, 0.4);
      bola(0, -0.03, 0.57, 0.7);
      bola(-0.1, -0.14, 0.38, 1);
      risco([-0.32, -0.12, -0.14, -0.02], 0.1, 0);
      risco([0.32, -0.12, 0.14, -0.02], 0.1, 0);
      bola(0, 0.27, 0.12, 0);
    });

    // Anel de choque marcado
    cel(ANEL, function () {
      function aro(l, t) {
        c.strokeStyle = cor(t);
        c.lineWidth = l;
        c.beginPath();
        c.arc(0, 0, 0.78, 0, PI2);
        c.stroke();
      }
      aro(0.28, 0);
      aro(0.16, 0.55);
      aro(0.06, 1);
      for (var i = 0; i < 12; i++) {
        var a = i * PI2 / 12;
        risco([Math.cos(a) * 0.7, Math.sin(a) * 0.7, Math.cos(a) * 0.88, Math.sin(a) * 0.88], 0.05, 0);
      }
    });

    // Chama
    cel(CHAMA, function () {
      function lingua(k, t) {
        c.save();
        c.translate(0, 0.76);
        c.scale(k, k);
        c.translate(0, -0.76);
        c.fillStyle = cor(t);
        c.beginPath();
        c.moveTo(0.05, -0.9);
        c.bezierCurveTo(0.1, -0.4, 0.64, -0.25, 0.6, 0.25);
        c.bezierCurveTo(0.58, 0.65, 0.3, 0.84, 0, 0.84);
        c.bezierCurveTo(-0.34, 0.84, -0.62, 0.6, -0.58, 0.2);
        c.bezierCurveTo(-0.56, -0.02, -0.38, -0.1, -0.36, -0.46);
        c.bezierCurveTo(-0.2, -0.3, -0.12, -0.14, -0.06, -0.1);
        c.bezierCurveTo(0.06, -0.3, -0.04, -0.6, 0.05, -0.9);
        c.fill();
        c.restore();
      }
      lingua(1, 0);
      lingua(0.84, 0.5);
      lingua(0.62, 0.76);
      lingua(0.38, 1);
    });

    // Runas H, E, L (Helheim)
    function celRuna(i) {
      cel(RUNA + i, function () {
        runa(i, 0.36, 0);
        runa(i, 0.2, 0.72);
        runa(i, 0.08, 1);
      });
    }
    celRuna(0); celRuna(1); celRuna(2);

    // Estrela de impacto irregular
    cel(ESTRELA, function () {
      var m = [1, 0.7, 0.9, 0.62, 0.96, 0.74, 0.88, 0.66, 1, 0.7, 0.84, 0.64];
      function pontas(fora, dentro, t) {
        var p = [], i, a;
        for (i = 0; i < 12; i++) {
          a = i * PI2 / 12;
          p.push(Math.cos(a) * fora * m[i], Math.sin(a) * fora * m[i]);
          a += PI2 / 24;
          p.push(Math.cos(a) * dentro, Math.sin(a) * dentro);
        }
        forma(p, t);
      }
      pontas(0.96, 0.44, 0);
      pontas(0.8, 0.36, 0.55);
      pontas(0.58, 0.27, 0.8);
      pontas(0.36, 0.18, 1);
    });

    return cv;
  }

  var VERTEX = [
    'attribute vec4 iPos;',   // xyz + rotação
    'attribute vec4 iEsc;',   // largura, altura, célula, modo
    'attribute vec4 iEixo;',  // eixo xyz + erosão
    'attribute vec2 iTom;',   // tom, opacidade
    'varying vec2 vUv;',
    'varying vec2 vLoc;',
    'varying vec4 vDado;',
    'void main() {',
    '  vec2 c = position.xy;',
    '  vLoc = c + 0.5;',
    '  float lin = floor((iEsc.z + 0.1) / 4.0);',
    '  float col = floor(iEsc.z - lin * 4.0 + 0.1);',
    '  vUv = vec2((col + 0.02 + vLoc.x * 0.96) / 4.0,',
    '             1.0 - (lin + 0.02 + (1.0 - vLoc.y) * 0.96) / 4.0);',
    '  vDado = vec4(iEixo.w, iTom.x, iTom.y, iEsc.z * 1.7);',
    '  float s = sin(iPos.w);',
    '  float k = cos(iPos.w);',
    '  vec4 mv = viewMatrix * vec4(iPos.xyz, 1.0);',
    '  if (iEsc.w < 0.5) {',                       // de frente pra câmera
    '    c *= iEsc.xy;',
    '    mv.xy += vec2(c.x * k - c.y * s, c.x * s + c.y * k);',
    '  } else if (iEsc.w < 1.5) {',                // alinhado a um eixo
    '    vec3 d = normalize((viewMatrix * vec4(iEixo.xyz, 0.0)).xyz);',
    '    vec3 l = normalize(cross(-mv.xyz, d) + vec3(0.0, 0.0001, 0.0));',
    '    mv.xyz += d * (c.x * iEsc.x) + l * (c.y * iEsc.y);',
    '  } else {',
    '    vec2 r = vec2(c.x * k - c.y * s, c.x * s + c.y * k) * iEsc.xy;',
    '    if (iEsc.w < 2.5) {',                     // deitado no chão
    '      mv = viewMatrix * vec4(iPos.xyz + vec3(r.x, 0.0, -r.y), 1.0);',
    '    } else {',                                // gira dentro da elipse
    '      mv.xy += r;',
    '    }',
    '  }',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  var FRAGMENT = [
    'uniform sampler2D mapa;',
    'uniform vec3 cEscuro;',
    'uniform vec3 cFundo;',
    'uniform vec3 cCorpo;',
    'uniform vec3 cNucleo;',
    'varying vec2 vUv;',
    'varying vec2 vLoc;',
    'varying vec4 vDado;',
    'void main() {',
    '  vec4 t = texture2D(mapa, vUv);',
    '  float n = 0.5 + 0.25 * (sin(vLoc.x * 19.0 + vDado.w) + sin(vLoc.y * 23.0 - vDado.w + vLoc.x * 7.0));',
    '  float lim = vDado.x * 1.15;',
    '  float corte = smoothstep(lim - 0.15, lim, n);',   // some rasgando, não lavando
    '  float a = t.r * corte * vDado.z;',
    '  if (a < 0.03) discard;',
    '  float tom = clamp(t.g / max(t.r, 0.02), 0.0, 1.0);',
    '  tom = clamp(tom * vDado.y * (0.6 + 0.4 * corte), 0.0, 1.0);',
    '  vec3 c = mix(cEscuro, cFundo, smoothstep(0.0, 0.3, tom));',
    '  c = mix(c, cCorpo, smoothstep(0.3, 0.65, tom));',
    '  c = mix(c, cNucleo, smoothstep(0.65, 1.0, tom));',
    '  gl_FragColor = vec4(c, a);',
    '}'
  ].join('\n');

  // Volume e separação do corpo: borda esmeralda em cima, escura embaixo
  var REALCE = [
    '#include <dithering_fragment>',
    '{',
    '  vec3 hN = normalize(normal);',
    '  float hF = 1.0 - clamp(dot(hN, normalize(vViewPosition)), 0.0, 1.0);',
    '  hF = smoothstep(0.55, 0.96, hF);',
    '  vec3 hB = mix(vec3(0.012, 0.075, 0.043), vec3(0.0, 0.659, 0.361), smoothstep(-0.2, 0.6, hN.y));',
    '  gl_FragColor.rgb *= mix(0.82, 1.0, smoothstep(-0.7, 0.3, hN.y));',
    '  gl_FragColor.rgb = mix(gl_FragColor.rgb, hB, hF * 0.38);',
    '}'
  ].join('\n');

  function criarCamada(o) {
    o = o || {};
    var THREE = o.THREE || global.THREE;
    var cena = o.scene || o.cena;
    if (!THREE || !cena || typeof document === 'undefined') return null;
    try {
      return montar(THREE, cena, o);
    } catch (erro) {
      if (typeof console !== 'undefined') console.warn('[Hella] camada visual desligada:', erro);
      if (o.aoFalhar) { try { o.aoFalhar(erro); } catch (e2) { /* nada */ } }
      return null;
    }
  }

  function montar(THREE, cena, o) {
    var V = HELLA.visual, VI = V.intensidade;
    var Q = V.qualidades[o.qualidade] || V.qualidades.media;
    var MAXQ = Q.quads;
    var chao = o.chao || 0;

    // ---------- malha única ----------
    var tela = desenharAtlas(Q.atlas);
    if (!tela) throw new Error('canvas 2D indisponível');
    var textura = new THREE.CanvasTexture(tela);
    textura.needsUpdate = true;

    function corVec(hex) {
      var r = ((hex >> 16) & 255) / 255, g = ((hex >> 8) & 255) / 255, b = (hex & 255) / 255;
      if (o.saidaLinear) { r = Math.pow(r, 2.2); g = Math.pow(g, 2.2); b = Math.pow(b, 2.2); }
      return new THREE.Vector3(r, g, b);
    }

    var material = new THREE.ShaderMaterial({
      uniforms: {
        mapa: { value: textura },
        cEscuro: { value: corVec(HELLA.cores.escuro) },
        cFundo: { value: corVec(HELLA.cores.dashEscuro) },
        cCorpo: { value: corVec(HELLA.cores.fx) },
        cNucleo: { value: corVec(HELLA.cores.nucleo) }
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide
    });
    material.forceSinglePass = true;

    var geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
      -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);

    function atributo(nome, itens) {
      var a = new THREE.InstancedBufferAttribute(new Float32Array(MAXQ * itens), itens);
      if (a.setUsage && THREE.DynamicDrawUsage) a.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(nome, a);
      return a;
    }
    var aPos = atributo('iPos', 4), aEsc = atributo('iEsc', 4),
        aEixo = atributo('iEixo', 4), aTom = atributo('iTom', 2);
    var bPos = aPos.array, bEsc = aEsc.array, bEixo = aEixo.array, bTom = aTom.array;

    var malha = new THREE.Mesh(geo, material);
    malha.name = 'hella-efeitos';
    malha.frustumCulled = false;
    malha.renderOrder = 5;
    malha.visible = false;
    malha.raycast = function () {};
    cena.add(malha);

    // ---------- estado ----------
    var viva = true, nq = 0, relogio = 0;
    var lado = o.lado < 0 ? -1 : 1, zc = 1;
    var refDono = o.dono || null, refAlvo = o.alvo || null, refGema = o.gema || null;
    var refCajado = null, paiCajado = null, ancoraGema = null;
    var D = { x: 0, y: 0, z: 0 }, A = { x: 0, y: 0, z: 0 }, G = { x: 0, y: 0, z: 0 }, P = { x: 0, y: 0, z: 0 };
    var corpo = { inclina: 0, rotacaoZ: 0 };
    var realces = [];

    // ---------- escrita dos quads ----------
    function escrever(cel, modo, x, y, z, sx, sy, rot, ex, ey, ez, ero, tom, op) {
      if (nq >= MAXQ || ero >= 1 || op <= 0) return;
      var i = nq * 4, j = nq * 2;
      bPos[i] = x; bPos[i + 1] = y; bPos[i + 2] = z; bPos[i + 3] = rot;
      bEsc[i] = sx; bEsc[i + 1] = sy; bEsc[i + 2] = cel; bEsc[i + 3] = modo;
      bEixo[i] = ex; bEixo[i + 1] = ey; bEixo[i + 2] = ez; bEixo[i + 3] = ero < 0 ? 0 : ero;
      bTom[j] = tom * VI.brilho; bTom[j + 1] = op;
      nq++;
    }
    function quad(cel, x, y, z, sx, sy, rot, ero, tom) {
      escrever(cel, 0, x, y, z, sx, sy, rot, 1, 0, 0, ero, tom, 1);
    }
    function quadEixo(cel, x, y, z, sx, sy, ex, ey, ez, ero, tom) {
      if (ex * ex + ey * ey + ez * ez < 1e-8) ex = 1;
      escrever(cel, 1, x, y, z, sx, sy, 0, ex, ey, ez, ero, tom, 1);
    }
    function quadChao(cel, x, y, z, sx, sy, rot, ero, tom) {
      escrever(cel, 2, x, y, z, sx, sy, rot, 1, 0, 0, ero, tom, 1);
    }
    function quadGiro(cel, x, y, z, sx, sy, rot, ero, tom) {
      escrever(cel, 3, x, y, z, sx, sy, rot, 1, 0, 0, ero, tom, 1);
    }

    // ---------- partículas (pool fixo) ----------
    var parts = [], cursor = 0, iP;
    for (iP = 0; iP < Q.particulas; iP++) {
      parts.push({ on: false, cel: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, d: 1,
        s0: 0, s1: 0, rot: 0, vr: 0, tom: 1, g: 0, arr: 0 });
    }
    function qtd(n) { return Math.max(1, Math.round(n * Q.fator * VI.particulas)); }
    function solta(cel, x, y, z, vx, vy, vz, d, s0, s1, tom, g, arr, rot, vr) {
      var p = null, i;
      for (i = 0; i < parts.length; i++) {
        cursor = (cursor + 1) % parts.length;
        if (!parts[cursor].on) { p = parts[cursor]; break; }
      }
      if (!p) { cursor = (cursor + 1) % parts.length; p = parts[cursor]; }
      p.on = true; p.cel = cel; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
      p.t = 0; p.d = d; p.s0 = s0; p.s1 = s1; p.tom = tom; p.g = g; p.arr = arr;
      p.rot = rot || 0; p.vr = vr || 0;
    }
    function fumaca(x, y, z, n, ex, ey, vx, vy, d, s) {
      n = qtd(n);
      for (var i = 0; i < n; i++) {
        solta(FUMACA, x + acaso(-ex, ex), y + acaso(0, ey), z + acaso(-0.1, 0.1),
          vx + acaso(-0.3, 0.3), vy + acaso(0, 0.3), 0, d * acaso(0.8, 1.2),
          s * 0.5, s * acaso(0.9, 1.25), 1, 0, 2, acaso(0, PI2), acaso(-1.2, 1.2));
      }
    }
    function faiscas(x, y, z, n, dx, dy, vel, abre, d, s) {
      var base = Math.atan2(dy, dx), i, a, v;
      n = qtd(n);
      for (i = 0; i < n; i++) {
        a = base + acaso(-abre, abre);
        v = vel * acaso(0.5, 1.1);
        solta(CENTELHA, x, y, z, Math.cos(a) * v, Math.sin(a) * v, acaso(-0.6, 0.6),
          d * acaso(0.7, 1.1), s, s * 0.4, 1, 5, 1.5, 0, 0);
      }
    }
    function caveiraSolta(x, y, z, vx, vy, d, s) {
      solta(CAVEIRA, x, y, z, vx, vy, 0, d, s * 0.7, s, 1, 0, 1.5, acaso(-0.25, 0.25), acaso(-0.6, 0.6));
    }
    function runaSolta(i, x, y, z, vx, vy, d, s) {
      solta(RUNA + i % 3, x, y, z, vx, vy, 0, d, s, s * 0.8, 1, 0, 2, 0, 0);
    }
    function moverParticulas(dt) {
      var h = Math.min(dt, 0.05), i, p, f;
      for (i = 0; i < parts.length; i++) {
        p = parts[i];
        if (!p.on) continue;
        p.t += dt;
        if (p.t >= p.d) { p.on = false; continue; }
        f = Math.max(0, 1 - p.arr * h);
        p.vx *= f; p.vz *= f; p.vy = p.vy * f - p.g * h;
        p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h;
        if (p.y < chao + 0.04) { p.y = chao + 0.04; p.vy = 0; }
        p.rot += p.vr * h;
      }
    }
    function desenharParticulas(soFumaca) {
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!p.on || (p.cel === FUMACA) !== soFumaca) continue;
        var k = p.t / p.d, s = mistura(p.s0, p.s1, sai(k));
        var ero = sobe(k, soFumaca ? 0.25 : 0.45, 1);
        if (p.cel === CENTELHA) {
          var v = Math.sqrt(p.vx * p.vx + p.vy * p.vy + p.vz * p.vz);
          quadEixo(CENTELHA, p.x, p.y, p.z, s * (1 + v * 0.28), s * 0.42, p.vx, p.vy, p.vz, ero, p.tom);
        } else {
          quad(p.cel, p.x, p.y, p.z, s, s, p.rot, ero, p.tom);
        }
      }
    }

    // ---------- efeitos compostos (pool fixo) ----------
    var efeitos = [], iE;
    for (iE = 0; iE < 14; iE++) {
      efeitos.push({ on: false, f: '', nome: '', g: 0, t: 0, d: 0, m: 0, a: 0, b: 0, te: -1, tp: -1,
        lado: 1, c: null, v: null, x: 0, y: 0, z: 0, x0: 0, y0: 0, z0: 0, xf: 0, yf: 0, s: 0, p: 1, fecha: false });
    }
    function novo(f, nome, g, d) {
      var e = null, i;
      for (i = 0; i < efeitos.length; i++) if (!efeitos[i].on) { e = efeitos[i]; break; }
      if (!e) {
        e = efeitos[0];
        for (i = 0; i < efeitos.length; i++) if (efeitos[i].g === G_IMPACTO) { e = efeitos[i]; break; }
      }
      e.on = true; e.f = f; e.nome = nome; e.g = g; e.t = 0; e.d = d;
      e.m = 0; e.a = 0; e.b = 0; e.te = -1; e.tp = -1; e.lado = lado; e.c = null; e.v = null;
      e.x = D.x; e.y = D.y; e.z = D.z; e.x0 = G.x; e.y0 = G.y; e.z0 = G.z; e.xf = 0; e.yf = 0;
      e.s = Math.random() * PI2; e.p = 1; e.fecha = false;
      return e;
    }
    function tirarGrupo(g) {
      for (var i = 0; i < efeitos.length; i++) if (efeitos[i].on && efeitos[i].g === g) efeitos[i].on = false;
    }
    function achar(nome) {
      for (var i = 0; i < efeitos.length; i++) if (efeitos[i].on && efeitos[i].nome === nome) return efeitos[i];
      return null;
    }
    function passou(e, t, bit) {
      if (e.t >= t && !(e.m & bit)) { e.m |= bit; return true; }
      return false;
    }
    function taxa(e, dt, porSegundo) {
      e.a += dt * porSegundo * Q.fator * VI.particulas;
      var n = Math.floor(e.a);
      e.a -= n;
      return Math.min(n, 6);
    }

    // ---------- posições ----------
    function ler(ref, fora) {
      if (typeof ref === 'function') ref = ref();
      if (!ref) return false;
      if (ref.isObject3D) {
        ref.updateWorldMatrix(true, false);
        var m = ref.matrixWorld.elements;
        fora.x = m[12]; fora.y = m[13]; fora.z = m[14];
      } else {
        fora.x = ref.x || 0; fora.y = ref.y || 0; fora.z = ref.z || 0;
      }
      return true;
    }
    function lerTudo() {
      ler(refDono, D);
      if (!ler(refAlvo, A)) { A.x = D.x + lado * 1.4; A.y = D.y; A.z = D.z; }
      if (!ler(refGema, G)) { G.x = D.x + lado * 0.35; G.y = D.y + 1.5; G.z = D.z; }
      if (o.camera && o.camera.position) zc = o.camera.position.z < D.z ? -1 : 1;
      else zc = o.ladoCamera < 0 ? -1 : 1;
    }

    // ---------- peças reaproveitadas ----------
    function carga(k, tam) {
      var i, a, r = (1 - k) * 0.42 + 0.06, z = G.z + zc * 0.1;
      quad(ESTRELA, G.x, G.y, z, tam * (0.3 + 0.7 * k), tam * (0.3 + 0.7 * k), k * 2.4, 0.4 * (1 - k), 1);
      for (i = 0; i < 4; i++) {
        a = i * PI2 / 4 + k * 2.2;
        quadEixo(CENTELHA, G.x + Math.cos(a) * r, G.y + Math.sin(a) * r, z, 0.2, 0.07,
          Math.cos(a), Math.sin(a), 0, 0.3 * (1 - k), 1);
      }
    }

    function corrente(ax, ay, az, bx, by, bz, ate, onda, fase, ero) {
      var dx = bx - ax, dy = by - ay, dz = bz - az;
      var dist = Math.sqrt(dx * dx + dy * dy + dz * dz) * ate;
      if (dist < 0.05 || ero >= 1) return;
      var n = limita(Math.ceil(dist / 0.19), 2, Q.elos);
      var px = ax, py = ay, pz = az;
      for (var i = 0; i < n; i++) {
        var f = (i + 1) / n, u = f * ate, env = Math.sin(Math.PI * f) * onda;
        var nx = ax + dx * u;
        var ny = ay + dy * u + Math.sin(u * 11 - fase * 13) * env;
        var nz = az + dz * u + Math.cos(u * 9 - fase * 11) * env * 0.6;
        var ex = nx - px, ey = ny - py, ez = nz - pz;
        var len = Math.sqrt(ex * ex + ey * ey + ez * ez);
        var mx = (nx + px) / 2, my = (ny + py) / 2, mz = (nz + pz) / 2;
        var pulso = 0.85 + 0.3 * Math.max(0, Math.sin(u * 12 - fase * 18));
        quadEixo(i % 2 ? ELO_LADO : ELO, mx, my, mz, len * 1.5, i % 2 ? 0.15 : 0.23, ex, ey, ez, ero, pulso);
        if (i % 7 === 4) quad(RUNA + (i % 3), mx, my + 0.19, mz, 0.14, 0.14, 0, ero, 1);
        px = nx; py = ny; pz = nz;
      }
    }

    // Três voltas em hélice: a metade de trás passa por trás do corpo
    function voltas(x, y, z, prog, fase, ero) {
      var n = Math.floor(27 * prog);
      if (ero >= 1) return;
      for (var i = 0; i < n; i++) {
        var th = i / 9 * PI2 + fase, cs = Math.cos(th), sn = Math.sin(th);
        quadEixo(i % 2 ? ELO_LADO : ELO, x + cs * 0.4, y + 0.48 + i / 27 * 0.7, z + sn * 0.4,
          0.38, i % 2 ? 0.14 : 0.21, -sn, 0.09, cs, ero, 0.9 + 0.2 * Math.sin(i - relogio * 14));
      }
    }

    function caveirasOrbita(x, y, z, n, r, vel, tam, ero, fase) {
      for (var i = 0; i < n; i++) {
        var a = fase + relogio * vel + i * PI2 / n, sn = Math.sin(a);
        quad(CAVEIRA, x + Math.cos(a) * r, y + Math.sin(relogio * 2.1 + i * 2) * 0.12, z + zc * sn * r * 0.55,
          sn > 0 ? tam : -tam, tam, Math.sin(relogio * 3 + i) * 0.12, ero, 1);
      }
    }

    function estouro(x, y, z, peso, noChao) {
      var e = novo('impacto', 'impacto', G_IMPACTO, 0.16 + 0.09 * peso);
      e.x = x; e.y = y; e.z = z;
      e.p = peso * VI.impacto;
      e.b = noChao ? 1 : 0;
      faiscas(x, y, z, 4 + peso * 5, lado, 0.35, 3.4 + peso * 1.8, 1.1, 0.24 + peso * 0.07, 0.12 + peso * 0.04);
    }

    function pedirNocaute(nome) {
      if (!o.aoPedirNocaute) return;
      try { o.aoPedirNocaute(nome); } catch (erro) {
        if (typeof console !== 'undefined') console.warn('[Hella] aoPedirNocaute falhou:', erro);
      }
    }

    function explodir(e) {
      if (e.te >= 0) return;
      e.te = e.t;
      var i, z = A.z + zc * 0.15;
      if (e.nome === 'agarrao') {
        estouro(A.x, A.y + 1.0, z, 1.45, true);
        estouro(G.x, G.y, G.z + zc * 0.1, 0.8, false);
        fumaca(A.x, A.y + 0.3, A.z - zc * 0.2, 4, 0.3, 0.6, e.lado * 1.6, 0.2, 0.4, 0.42);
      } else if (e.nome === 'helheimVortex') {
        estouro(A.x, A.y + 1.0, z, 2.1, true);
        fumaca(A.x, chao + 0.1, A.z - zc * 0.15, 6, 0.8, 0.5, 0, 0.4, 0.55, 0.55);
        for (i = 0; i < 4; i++) {
          caveiraSolta(A.x + (i - 1.5) * 0.35, A.y + 0.9, z, (i - 1.5) * 1.1, acaso(1.4, 2.4), 0.55, 0.3);
        }
        pedirNocaute(e.nome);
      } else if (e.nome === 'soulDevourer') {
        estouro(G.x, G.y, G.z + zc * 0.1, 1.2, false);
        estouro(A.x, A.y + 1.0, z, 1.4, true);
        pedirNocaute(e.nome);
      }
    }

    // ---------- desenho de cada efeito ----------
    var F = {};

    F.impacto = function (e) {
      var k = e.t / e.d, s = e.p * (0.45 + 0.55 * sai(k)), i, a;
      quad(ANEL, e.x, e.y, e.z, s * 1.4, s * 1.4, e.s + e.t * 3, sobe(k, 0.15, 1), 0.95);
      quad(ESTRELA, e.x, e.y, e.z, s, s, e.s, sobe(k, 0.3, 1), 1);
      if (e.p > 1.1) {
        for (i = 0; i < 3; i++) {
          a = e.s + i * PI2 / 3;
          quad(RUNA + i, e.x + Math.cos(a) * s * 0.75, e.y + Math.sin(a) * s * 0.75, e.z, 0.2, 0.2, 0, sobe(k, 0.4, 1), 1);
        }
      }
      if (e.b) quadChao(ANEL, e.x, chao + 0.03, e.z, s * 2, s * 1.5, e.s, sobe(k, 0.3, 1), 0.9);
    };

    function posTiro(e, i, u) {
      var yf = e.yf + (e.v.n > 1 ? (1 - i) * 0.26 : 0);
      P.x = mistura(e.x0, e.xf, u);
      P.y = mistura(e.y0, yf, e.v.rente ? Math.min(1, u * 2.6) : u);
      P.z = mistura(e.z0, D.z, u) + zc * 0.1;
    }

    F.disparo = function (e, dt) {
      var c = e.c, v = e.v, t0 = c.a0 * c.dur, t1 = c.a1 * c.dur, i;
      if (e.t < t0) { carga(e.t / t0, v.tam * 1.2); return; }
      if (passou(e, t0, 1)) {
        e.x0 = G.x; e.y0 = G.y; e.z0 = G.z;
        e.xf = D.x + e.lado * c.reach;
        e.yf = v.rente ? chao + 0.14 : (v.desce ? Math.max(chao + 0.15, D.y - 1.1) : D.y + v.alt);
        faiscas(G.x, G.y, G.z + zc * 0.1, 3 + v.peso * 3, e.lado, v.desce ? -0.7 : 0, 3, 0.7, 0.18, 0.11);
      }
      var boca = (e.t - t0) / 0.09;
      if (boca < 1) {
        quad(ESTRELA, G.x, G.y, G.z + zc * 0.1, v.tam * (1.3 + boca * 0.6), v.tam * (1.3 + boca * 0.6), e.s, sobe(boca, 0.2, 1), 1);
      }
      var gap = v.n > 1 ? (t1 - t0) * 0.2 : 0;
      var janela = (t1 - t0) - gap * (v.n - 1);
      var emite = taxa(e, dt, 34);
      for (i = 0; i < v.n; i++) {
        if (i < e.b) continue;                     // já acertou: não continua voando
        var tt = e.t - t0 - gap * i;
        if (tt < 0) continue;
        var u = Math.min(1, tt / janela), ero = tt > janela ? (tt - janela) / 0.07 : 0;
        if (ero >= 1) continue;
        posTiro(e, i, Math.max(0, u - 0.06));
        var ax = P.x, ay = P.y;
        posTiro(e, i, u);
        var ex = P.x - ax, ey = P.y - ay;
        if (Math.abs(ex) + Math.abs(ey) < 1e-4) { ex = e.lado; ey = 0; }
        quadEixo(DISPARO, P.x, P.y, P.z, v.tam * 2.7, v.tam * 1.15, ex, ey, 0, ero, 1);
        if (v.runa) {
          quad(RUNA, P.x, P.y + v.tam * 0.7, P.z, 0.2, 0.2, 0, ero, 1);
          quad(RUNA + 2, P.x - e.lado * 0.25, P.y - v.tam * 0.7, P.z, 0.17, 0.17, 0, ero, 1);
        }
        if (emite && u < 1) {
          if (v.rente) {
            faiscas(P.x, chao + 0.08, P.z, 1, -e.lado * 0.4, 1, 2.4, 0.4, 0.2, 0.1);
            fumaca(P.x, chao + 0.05, P.z, 1, 0.08, 0.05, 0, 0.25, 0.26, 0.24);
          } else {
            faiscas(P.x, P.y, P.z, 1, -ex, -ey, 1.2, 0.5, 0.13, 0.09);
          }
        }
      }
    };

    F.agarrao = function (e) {
      var u = e.t / e.d, fim = e.te >= 0 ? sobe(e.t, e.te, e.te + 0.2) : 0;
      if (e.te < 0 && u >= V.agarrao.explode) explodir(e);
      if (fim >= 1) return;
      corrente(G.x, G.y, G.z, A.x, A.y + 0.95, A.z, sobe(u, 0.02, 0.15), 0.13 * (1 - sobe(u, 0.15, 0.3)), e.t, fim);
      voltas(A.x, A.y, A.z, sobe(u, 0.12, 0.3), e.t * 1.3, fim);
      var k = sobe(u, 0.2, V.agarrao.explode), s = 0.18 + 0.36 * k, tr = 1 + 0.1 * Math.sin(e.t * 31);
      quad(CHAMA, G.x, G.y + s * 0.28, G.z + zc * 0.08, s, s * 1.35 * tr, 0, fim, 1);
      if (passou(e, e.d * 0.14, 2)) faiscas(A.x, A.y + 0.95, A.z + zc * 0.3, 6, 0, 1, 2.6, 3.1, 0.26, 0.13);
    };

    F.correntes = function (e) {
      var c = e.c, t0 = c.a0 * c.dur, t1 = c.a1 * c.dur, l = e.lado;
      if (e.t < t0) { carga(e.t / t0, 0.5); return; }
      if (passou(e, t0, 1)) {
        faiscas(G.x, G.y, G.z + zc * 0.1, 7, l, 0, 4, 0.6, 0.22, 0.13);
        runaSolta(0, G.x, G.y + 0.28, G.z, 0, 0.5, 0.3, 0.22);
      }
      var fim = sobe(e.t, t1, t1 + 0.12), bx, by, bz, ate, onda;
      if (e.tp >= 0) {
        bx = A.x; by = A.y + 0.95; bz = A.z; ate = 1;
        onda = 0.1 * (1 - sobe(e.t, e.tp, e.tp + 0.18));
        voltas(A.x, A.y, A.z, sobe(e.t, e.tp, e.tp + 0.14), e.t * 0.8, fim);
      } else {
        var k = (e.t - t0) / (t1 - t0);
        bx = D.x + l * c.reach; by = D.y + 0.95; bz = D.z;
        ate = k < 0.5 ? sai(k / 0.5) : 1 - sobe(k, 0.55, 1);
        onda = 0.14;
      }
      corrente(G.x, G.y, G.z, bx, by + 0.17, bz + zc * 0.12, ate, onda, e.t, fim);
      corrente(G.x, G.y, G.z, bx, by - 0.17, bz - zc * 0.05, ate, -onda, e.t + 0.4, fim);
      if (e.tp < 0 && ate > 0.04) {
        var px = mistura(G.x, bx, ate), py = mistura(G.y, by, ate);
        quadEixo(DISPARO, px, py + 0.17 * ate, bz + zc * 0.14, 0.5, 0.26, l, 0, 0, fim, 1);
        quadEixo(DISPARO, px, py - 0.17 * ate, bz + zc * 0.02, 0.5, 0.26, l, 0, 0, fim, 1);
      }
      quad(ESTRELA, G.x, G.y, G.z + zc * 0.08, 0.3, 0.3, e.t * 6, fim, 1);
    };

    F.lamina = function (e, dt) {
      var c = e.c, t0 = c.a0 * c.dur, t1 = c.a1 * c.dur, l = e.lado, i;
      if (e.t < t0) { carga(e.t / t0, 0.62); return; }
      var jan = (e.t - t0) / (t1 - t0), k = sai(jan / 0.55), ero = sobe(jan, 0.55, 0.95);
      var cx = 0, cy = 0, cs = 1, sn = 0;
      for (i = 2; i >= 0; i--) {                    // dois ecos curtos + lâmina
        var kk = Math.max(0, k - i * 0.09), th = mistura(1.2, -0.42, kk);
        var r = mistura(0.75, c.reach - 0.75, kk), esc = mistura(0.7, 1, kk);
        cs = Math.cos(th); sn = Math.sin(th);
        cx = D.x + l * cs * r;
        cy = Math.max(chao + 0.55, D.y + 1.0 + sn * r);
        quadEixo(LAMINA, cx, cy, D.z + zc * (0.2 - i * 0.03), 1.75 * esc, 2.5 * esc, l * cs, sn, 0,
          i ? Math.max(ero, i * 0.3 + jan * 0.7) : ero, 1 - i * 0.22);
      }
      if (jan < 0.5) {
        var dx = cx - G.x, dy = cy - G.y, dist = Math.sqrt(dx * dx + dy * dy);
        quadEixo(CENTELHA, (cx + G.x) / 2, (cy + G.y) / 2, G.z + zc * 0.12, dist * 1.05, 0.2, dx, dy, 0, sobe(jan, 0.2, 0.5), 1);
      }
      for (i = 0; i < 3; i++) {
        if (passou(e, t0 + (t1 - t0) * (0.08 + i * 0.12), 2 << i)) {
          runaSolta(i, cx - l * 0.3, cy + 0.2, D.z + zc * 0.22, l * 0.5, 0.2, 0.26, 0.28);
        }
      }
      if (taxa(e, dt, jan < 0.5 ? 26 : 0)) faiscas(cx, cy, D.z + zc * 0.2, 1, l * cs, sn, 2.6, 0.9, 0.2, 0.13);
      if (passou(e, t0 + (t1 - t0) * 0.5, 32)) fumaca(cx, chao + 0.06, D.z, 4, 0.5, 0.08, l * 0.7, 0.2, 0.36, 0.38);
    };

    F.furia = function (e) {
      var c = e.c, t0 = c.a0 * c.dur, t1 = c.a1 * c.dur, l = e.lado, i;
      if (e.t < t0) {
        var ck = e.t / t0;
        carga(ck, 0.72);
        for (i = 0; i < 3; i++) {
          var ca = i * PI2 / 3 + ck * 4, cr = (1 - ck) * 0.6 + 0.12;
          quad(RUNA + i, G.x + Math.cos(ca) * cr, G.y + Math.sin(ca) * cr, G.z + zc * 0.1, 0.18, 0.18, 0, 0.5 * (1 - ck), 1);
        }
        return;
      }
      if (passou(e, t0, 1)) faiscas(G.x, G.y, G.z + zc * 0.1, 12, l, 0, 6, 0.8, 0.3, 0.17);
      var jan = (e.t - t0) / (t1 - t0), k = sai(jan / 0.5), ero = sobe(jan, 0.4, 0.85);
      var fx = mistura(G.x, D.x + l * c.reach, k), fy = mistura(G.y, D.y + 0.95, k), d = Math.abs(fx - G.x);
      var s = 1.25 * sai(jan / 0.22);
      quad(ESTRELA, G.x, G.y, G.z + zc * 0.12, s, s, e.s + jan, sobe(jan, 0.15, 0.5), 1);
      for (i = 0; i < 5; i++) {
        var a = (i - 2) * 0.24, dd = d * (0.92 - Math.abs(i - 2) * 0.08);
        quadEixo(DISPARO, G.x + l * Math.cos(a) * dd, mistura(G.y, fy, 0.8) + Math.sin(a) * dd * 0.9, D.z + zc * 0.14,
          0.95, 0.4, l * Math.cos(a), Math.sin(a), 0, ero, 1);
      }
      quadEixo(ANEL, fx - l * 0.35, fy, D.z + zc * 0.08, 0.5, 1.5 * k + 0.2, l, 0, 0, Math.min(1, ero + 0.2), 0.8);
      quadEixo(ANEL, fx, fy, D.z + zc * 0.16, 0.75, 1.95 * k + 0.2, l, 0, 0, ero, 1);
      for (i = 0; i < 3; i++) {
        if (passou(e, t0 + (t1 - t0) * (0.1 + i * 0.1), 2 << i)) {
          var px = D.x + l * (0.9 + i * 0.85);
          solta(CHAMA, px, chao + 0.28, D.z, 0, 0.5, 0, 0.34, 0.3, 0.6, 1, 0, 1, 0, 0);
          fumaca(px, chao + 0.05, D.z - zc * 0.15, 1, 0.15, 0.05, l * 0.6, 0.2, 0.34, 0.36);
        }
      }
    };

    F.dash = function (e, dt) {
      var base = HELLA.dash.durBase / HELLA.velocidade, d = e.p, i;
      var fim = sobe(e.t, base * 0.8, e.d);
      for (i = 0; i < 3; i++) {
        quad(CAVEIRA, D.x - d * (0.42 + i * 0.32), D.y + 0.5 + (i % 2) * 0.42, D.z - zc * 0.12,
          d * (0.34 - i * 0.05), 0.34 - i * 0.05, -d * 0.12, Math.max(fim, i * 0.16), 1);
        quadEixo(CENTELHA, D.x - d * (0.55 + i * 0.12), D.y + 0.3 + i * 0.42, D.z - zc * 0.08, 0.8, 0.09, d, 0, 0, Math.max(fim, 0.1), 0.9);
      }
      if (e.t < base) {
        var n = taxa(e, dt, 44);
        if (n) fumaca(D.x - d * 0.3, D.y + 0.12, D.z - zc * 0.25, n, 0.12, 0.85, -d * 0.7, 0.1, 0.26, 0.4);
      }
    };

    F.avanco = function (e, dt) {
      var dur = e.c.dashDur, l = e.lado, fim = sobe(e.t, dur * 0.85, e.d), i;
      quadGiro(VORTICE, G.x + l * 0.1, G.y, G.z + zc * 0.08, 0.62, 0.62, -e.t * 11, fim, 1);
      for (i = 0; i < 3; i++) {
        quad(CAVEIRA, D.x - l * (0.45 + i * 0.36), D.y + 0.45 + (i % 2) * 0.45, D.z - zc * 0.14,
          l * 0.34, 0.34, 0, Math.max(fim, i * 0.15), 1);
        quad(RUNA + i, D.x - l * (0.3 + i * 0.34), D.y + 1.12 - i * 0.12, D.z - zc * 0.2, 0.17, 0.17, 0, Math.max(fim, i * 0.18), 1);
      }
      if (e.t < dur) {
        var n = taxa(e, dt, 30);
        if (n) fumaca(D.x - l * 0.3, D.y + 0.08, D.z - zc * 0.25, n, 0.12, 0.7, -l * 0.8, 0.1, 0.3, 0.42);
      }
    };

    F.vortice = function (e) {
      if (e.te < 0 && e.t >= V.ultimates.vortexExplode) explodir(e);
      var ab = sobe(e.t, 0, 0.3), fim = e.te >= 0 ? sobe(e.t, e.te, e.te + 0.32) : 0, i, a;
      if (e.te >= 0 && passou(e, e.te + 0.4, 2)) {   // poeira da queda; o K.O. é do jogo
        fumaca(A.x, chao + 0.05, A.z, 5, 0.6, 0.06, 0, 0.2, 0.42, 0.42);
      }
      if (fim >= 1) return;
      var pulso = 1 + 0.05 * Math.sin(e.t * 7);
      quadGiro(VORTICE, A.x, A.y + 1.0, A.z - zc * 0.5, 2.8 * ab * pulso, 2.4 * ab, -e.t * 4.2, fim, 0.92);
      quadChao(VORTICE, A.x, chao + 0.03, A.z, 2.5 * ab, 1.8 * ab, e.t * 3.1, fim, 0.85);
      for (i = 0; i < 6; i++) {
        a = i * PI2 / 6 + e.t * 1.4;
        quad(RUNA + i % 3, A.x + Math.cos(a) * 1.28 * ab, A.y + 1.0 + Math.sin(a) * 1.08 * ab, A.z - zc * 0.42, 0.24, 0.24, 0, fim, 1);
      }
      for (i = 0; i < 6; i++) {                      // mãos: altas atrás, baixas na frente
        var g = sobe(e.t, 0.18 + i * 0.06, 0.52 + i * 0.06);
        if (g <= 0) continue;
        a = i * PI2 / 6 + 0.4 + Math.sin(e.t * 2.2 + i) * 0.12;
        var hx = A.x + Math.cos(a) * mistura(0.95, 0.52, g), hy = A.y + 0.76 - Math.sin(a) * 0.42;
        var ang = Math.atan2(A.y + 0.95 - hy, A.x - hx) - Math.PI / 2;
        var hs = (0.62 + 0.04 * Math.sin(e.t * 13 + i * 2)) * g;
        quad(MAO, hx, hy, A.z + zc * Math.sin(a) * 0.45, i % 2 ? hs : -hs, hs, ang, fim, 1);
      }
      if (e.te < 0 && e.t > 0.5) {                   // drenagem até a gema
        for (i = 0; i < 6; i++) {
          var u = (e.t * 1.3 + i / 6) % 1, dx = G.x - A.x, dy = G.y - (A.y + 1.0);
          quadEixo(CENTELHA, A.x + dx * u, A.y + 1.0 + dy * u + Math.sin(u * Math.PI) * 0.22 * (i % 2 ? 1 : -1),
            A.z + zc * 0.2, 0.32, 0.1, dx, dy, 0, sobe(u, 0.8, 1), 1);
        }
      }
    };

    function posAlma(e, t) {
      var U = V.ultimates, s = sobe(t, U.almaSai, U.almaVoa);
      var k = limita((t - U.almaVoa) / (U.almaExplode - U.almaVoa), 0, 1);
      k = k * k * (1.6 - 0.6 * k);
      P.x = mistura(A.x - e.lado * 0.38 * s, G.x, k);
      P.y = mistura(A.y + 0.95 + 0.4 * s, G.y, k) + Math.sin(k * Math.PI) * 0.4;
      P.z = mistura(A.z, G.z, k) + zc * 0.22;
    }

    F.alma = function (e, dt) {
      var U = V.ultimates, i;
      if (e.te < 0 && e.t >= U.almaExplode) explodir(e);
      var fim = e.te >= 0 ? sobe(e.t, e.te, e.te + 0.22) : 0;
      corrente(G.x, G.y, G.z, A.x, A.y + 0.95, A.z, sobe(e.t, 0, 0.28), 0.12 * (1 - sobe(e.t, 0.28, 0.6)) + 0.015, e.t, fim);
      voltas(A.x, A.y, A.z, sobe(e.t, 0.22, 0.52), e.t * 0.7, fim);
      if (passou(e, 0.25, 1)) faiscas(A.x, A.y + 0.95, A.z + zc * 0.3, 7, 0, 1, 2.8, 3.1, 0.28, 0.13);
      if (e.te < 0 && e.t >= U.almaSai) {
        var ap = sobe(e.t, U.almaSai, U.almaSai + 0.3);
        if (e.t > U.almaVoa) {
          for (i = 3; i > 0; i--) {
            posAlma(e, e.t - i * 0.045);
            quad(ORBE, P.x, P.y, P.z - zc * 0.02 * i, 0.4 - i * 0.06, 0.4 - i * 0.06, 0, 0.2 + i * 0.2, 0.8);
          }
        }
        posAlma(e, e.t);
        var s = (0.46 + 0.03 * Math.sin(e.t * 16)) * ap;
        quad(ANEL, P.x, P.y, P.z, s * 1.5, s * 1.5, e.t * 3, 0.45, 0.9);
        quad(ORBE, P.x, P.y, P.z + zc * 0.02, s, s, Math.sin(e.t * 5) * 0.12, 0.35 * (1 - ap), 1);
        if (taxa(e, dt, 16)) faiscas(P.x, P.y, P.z, 1, e.lado, 0.3, 1.1, 0.9, 0.2, 0.1);
      }
      if (e.te >= 0) {
        var kt = e.t - e.te, sobeC = sai(kt / 0.2), ero = sobe(kt, 0.28, 0.72);
        for (i = 0; i < 7; i++) {                    // chamas ao redor dela, baixas na frente
          var a = i * PI2 / 7 + 0.3, sn = Math.sin(a);
          var h = (sn > 0 ? 0.55 : 1.15) * sobeC * (1 + 0.08 * Math.sin(e.t * 27 + i * 2));
          quad(CHAMA, D.x + Math.cos(a) * 0.8, chao + h * 0.46, D.z + zc * sn * 0.5, 0.6 * sobeC, h, 0, ero, 1);
        }
        if (passou(e, e.te + 0.4, 2)) fumaca(A.x, chao + 0.05, A.z, 5, 0.6, 0.06, 0, 0.2, 0.42, 0.42);
      }
    };

    F.entrada = function (e, dt) {
      var E = V.entrada, t = e.t, i, a;
      var vx = e.x, vy = chao + E.alturaVortice, vz = e.z - zc * 0.6;
      var ab = sobe(t, 0, 0.32), fe = sobe(t, E.pouso + 0.05, E.fimCorrentes);
      if (passou(e, 0, 1)) {
        faiscas(vx, vy, vz, 12, 0, -1, 3.4, 3.1, 0.42, 0.17);
        fumaca(vx, vy - 0.2, vz, 5, 0.7, 0.4, 0, -0.1, 0.6, 0.5);
      }
      if (t < 0.24) {
        var cl = sai(t / 0.24);
        quad(ESTRELA, vx, vy, vz - zc * 0.05, 2.1 * cl, 1.4 * cl, 0.3, sobe(t, 0.08, 0.24), 0.95);
      }
      if (fe < 1) {
        quadGiro(VORTICE, vx, vy, vz, (2.6 + 0.18 * Math.sin(t * 3.1)) * ab, (1.4 + 0.13 * Math.sin(t * 2.3 + 1)) * ab, -t * 2.6, fe, 0.85);
        quadGiro(VORTICE, vx + 0.07 * Math.sin(t * 2), vy, vz + zc * 0.04, 1.4 * ab, 0.76 * ab, -t * 4.4, fe, 1.1);
        for (i = 0; i < 6; i++) {
          a = i * PI2 / 6 - t * 0.7;
          quad(RUNA + i % 3, vx + Math.cos(a) * 1.42 * ab, vy + Math.sin(a) * 0.8 * ab, vz + zc * 0.06,
            0.25, 0.25, 0, fe, 0.85 + 0.25 * Math.sin(t * 6 + i));
        }
      }
      var k = sobe(t, 0.35, 1.0) * (1 - sobe(t, E.pouso, E.fimCorrentes));
      if (k > 0.03) {
        var cy = Math.min(D.y + 0.75, vy - 0.5);
        corrente(vx - 0.75, vy - 0.1, vz, D.x - 0.88, cy, D.z - zc * 0.15, k, 0.09, t, 0);
        corrente(vx + 0.75, vy - 0.1, vz, D.x + 0.88, cy, D.z - zc * 0.15, k, -0.09, t + 0.5, 0);
      }
      if (t < E.pouso) {
        var n = taxa(e, dt, 13);
        if (n) fumaca(D.x, D.y + 0.05, D.z - zc * 0.32, n, 0.5, 0.8, 0, 0.3, 0.55, 0.44);
      }
      var fc = sobe(t, 2.6, 3.15);
      if (fc < 1) caveirasOrbita(D.x, D.y + 0.62, D.z, 3, 0.82, 2.2, 0.32, Math.max(fc, 1 - sobe(t, 0.1, 0.45)), e.s);
      if (passou(e, E.pouso, 2)) {
        fumaca(D.x - 0.3, chao + 0.05, D.z, 4, 0.2, 0.06, -1.3, 0.1, 0.6, 0.48);
        fumaca(D.x + 0.3, chao + 0.05, D.z, 4, 0.2, 0.06, 1.3, 0.1, 0.6, 0.48);
      }
      var kp = (t - E.pouso) / 0.5;
      if (kp >= 0 && kp < 1) quadChao(ANEL, D.x, chao + 0.03, D.z, 0.6 + 2 * sai(kp), 0.45 + 1.4 * sai(kp), t, sobe(kp, 0.35, 1), 0.95);
      var ff = Math.max(sobe(t, E.fimFaiscas - 0.35, E.fimFaiscas), 1 - sobe(t, 0.2, 0.5));
      if (ff < 1) {
        for (i = 0; i < 8; i++) {
          a = i * PI2 / 8 + t * 3.4;
          quadEixo(CENTELHA, D.x + Math.cos(a) * 0.68, D.y + 0.2 + (i % 4) * 0.3, D.z + Math.sin(a) * 0.5,
            0.26, 0.08, -Math.sin(a), 0.12, Math.cos(a), ff, 1);
        }
      }
      if (passou(e, HELLA.entrada.guardaEm, 4)) faiscas(G.x, G.y, G.z, 5, 0, 1, 1.5, 3.1, 0.24, 0.1);
    };

    F.passiva = function (e, dt) {
      var fim = sobe(e.t, e.d - 0.3, e.d), ab = sobe(e.t, 0.12, 0.35), i, a;
      if (e.t < 0.24) {                              // o olhar indo até ele
        var u = e.t / 0.24, y0 = D.y + 1.52, dx = A.x - D.x, dy = A.y + 1.3 - y0;
        quadEixo(CENTELHA, D.x + dx * mistura(0.2, 0.95, u), y0 + dy * u, D.z + zc * 0.05, 0.75, 0.12, dx, dy, 0, sobe(u, 0.7, 1), 1);
      }
      quadChao(ANEL, A.x, chao + 0.03, A.z, 1.15 * ab, 0.85 * ab, e.t * 0.6, Math.max(fim, 0.12), 0.9);
      for (i = 0; i < 3; i++) {
        a = i * PI2 / 3 + e.t * 0.8;
        quad(RUNA + i, A.x + Math.cos(a) * 0.55 * ab, A.y + 0.22 + 0.04 * Math.sin(e.t * 3 + i), A.z + Math.sin(a) * 0.4, 0.18, 0.18, 0, Math.max(fim, 1 - ab), 1);
      }
      if (e.t < e.d - 0.3 && taxa(e, dt, 5)) {
        solta(CENTELHA, A.x + acaso(-0.35, 0.35), A.y + acaso(0.5, 1.2), A.z + zc * 0.25, 0, -0.5, 0, 0.45, 0.12, 0.06, 1, 0, 0, 0, 0);
      }
    };

    F.vitoria = function (e, dt) {
      var ab = 1 - sobe(e.t, 0, 0.6), i, a;
      caveirasOrbita(D.x, D.y + 0.55, D.z, 3, 0.95, 1.1, 0.32, ab, e.s);
      quadChao(VORTICE, D.x, chao + 0.03, D.z, 1.7, 1.2, -e.t * 0.9, Math.max(ab, 0.15), 0.8);
      for (i = 0; i < 3; i++) {
        a = i * PI2 / 3 - e.t * 0.5;
        quad(RUNA + i, D.x + Math.cos(a) * 0.98, chao + 0.2, D.z + Math.sin(a) * 0.6, 0.2, 0.2, 0, ab, 0.9 + 0.2 * Math.sin(e.t * 3 + i));
      }
      var n = taxa(e, dt, 6);
      if (n) fumaca(D.x, D.y + 0.05, D.z - zc * 0.28, n, 0.6, 0.35, 0, 0.12, 0.8, 0.46);
    };

    F.acende = function (e) {
      var k = e.t / e.d;
      quad(CHAMA, G.x, G.y + 0.1, G.z + zc * 0.08, 0.32 * sai(k * 2), 0.44 * sai(k * 2), 0, sobe(k, 0.5, 1), 1);
    };

    // Gema viva e discreta em qualquer estado
    function brilhoGema() {
      if (!refGema) return;
      var p = 0.13 + 0.025 * Math.sin(relogio * 2.4), z = G.z + zc * 0.06;
      quadEixo(CENTELHA, G.x, G.y, z, p * 1.7, p * 0.5, 0, 1, 0, 0, 1);
      quadEixo(CENTELHA, G.x, G.y, z, p * 1.1, p * 0.42, 1, 0, 0, 0, 1);
    }

    // ---------- cajado ----------
    function caixaEm(obj, raiz) {
      raiz.updateWorldMatrix(true, true);
      var inv = new THREE.Matrix4().copy(raiz.matrixWorld);
      if (inv.invert) inv.invert(); else inv.getInverse(raiz.matrixWorld);
      var total = new THREE.Box3(), b = new THREE.Box3(), m = new THREE.Matrix4();
      total.makeEmpty();
      obj.traverse(function (f) {
        if (!f.isMesh || !f.geometry) return;
        if (!f.geometry.boundingBox) f.geometry.computeBoundingBox();
        m.multiplyMatrices(inv, f.matrixWorld);
        total.union(b.copy(f.geometry.boundingBox).applyMatrix4(m));
      });
      return total;
    }
    function soltarAncora() {
      if (ancoraGema && ancoraGema.parent) ancoraGema.parent.remove(ancoraGema);
      ancoraGema = null;
    }
    function prenderCajado(obj, gemaLocal) {
      if (!obj || !obj.isObject3D) return false;
      soltarAncora();
      refCajado = obj;
      paiCajado = obj.parent || null;
      if (o.gema) return true;                       // gema informada pelo index manda
      var pos = new THREE.Vector3(), no = null, cx;
      gemaLocal = gemaLocal || o.gemaLocal;
      if (gemaLocal) {
        pos.set(gemaLocal.x || 0, gemaLocal.y || 0, gemaLocal.z || 0);
      } else {
        obj.traverse(function (f) {
          if (!no && f !== obj && /gem|crystal|cristal|emerald|esmeralda/i.test(f.name || '')) no = f;
        });
        cx = caixaEm(no || obj, obj);
        if (cx.isEmpty() && no) { no = null; cx = caixaEm(obj, obj); }
        if (cx.isEmpty()) return false;
        cx.getCenter(pos);
        if (!no) {                                   // sem nó da gema: ponta de cima do eixo maior
          var tx = cx.max.x - cx.min.x, ty = cx.max.y - cx.min.y, tz = cx.max.z - cx.min.z;
          if (ty >= tx && ty >= tz) pos.y = cx.min.y + ty * 0.93;
          else if (tx >= tz) pos.x = cx.min.x + tx * 0.93;
          else pos.z = cx.min.z + tz * 0.93;
        }
      }
      ancoraGema = new THREE.Object3D();
      ancoraGema.name = 'hella-gema';
      ancoraGema.position.copy(pos);
      obj.add(ancoraGema);
      refGema = ancoraGema;
      return true;
    }
    function vigiarCajado() {
      if (!refCajado) return;
      if (refCajado.parent) paiCajado = refCajado.parent;
      else if (paiCajado) paiCajado.add(refCajado);
      if (!refCajado.visible) refCajado.visible = true;
    }

    // ---------- corpo ----------
    // Chamar no carregamento (compila shader), nunca no meio da luta.
    function realcarCorpo(raiz) {
      if (!raiz || !raiz.traverse) return 0;
      var n = 0;
      raiz.traverse(function (f) {
        if (!f.isMesh || !f.material) return;
        var ms = Array.isArray(f.material) ? f.material : [f.material];
        ms.forEach(function (m) {
          if (!(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
          for (var i = 0; i < realces.length; i++) if (realces[i].m === m) return;
          var reg = { m: m, antes: m.onBeforeCompile, chave: m.customProgramCacheKey };
          m.onBeforeCompile = function (sh, r) {
            if (reg.antes) reg.antes.call(m, sh, r);
            sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', REALCE);
          };
          m.customProgramCacheKey = function () {
            return 'hella-realce|' + (reg.antes ? reg.antes.toString() : '');
          };
          m.needsUpdate = true;
          realces.push(reg);
          n++;
        });
      });
      return n;
    }
    function desfazerRealce() {
      realces.forEach(function (r) {
        r.m.onBeforeCompile = r.antes;
        if (r.chave) r.m.customProgramCacheKey = r.chave;
        r.m.needsUpdate = true;
      });
      realces.length = 0;
    }

    // Peso do corpo inteiro, sem tocar em osso. Opcional: aplicar
    // rotacaoZ num grupo por fora do modelo, com origem nos pés.
    var INCLINA = { idle: 0, andar: 0.02, andarTras: -0.02, correr: 0.07, dash: 0.1, pular: 0.03,
      defender: -0.025, apanhar: -0.08, apanharForte: -0.14, ko: 0, arremessado: 0 };
    function pesoCorpo(estado, dt) {
      var alvo = INCLINA[estado] || 0;
      if (!estado || estado === 'idle') alvo += Math.sin(relogio * 1.9) * 0.005;
      corpo.inclina += (alvo - corpo.inclina) * (1 - Math.exp(-Math.max(0, dt || 0) * 14));
      corpo.rotacaoZ = -lado * corpo.inclina;
      return corpo;
    }

    // ---------- comandos ----------
    var ROTA = {
      leve: 'disparo', medio: 'disparo', pesado: 'disparo', baixo: 'disparo', aereo: 'disparo', chute: 'disparo',
      helheimChains: 'correntes', deadQueenBlade: 'lamina', furyOfHelheim: 'furia'
    };
    function receber(ctx) {
      if (!ctx) return;
      if (ctx.lado) lado = ctx.lado < 0 ? -1 : 1;
      if (ctx.alvo) refAlvo = ctx.alvo;
      if (ctx.dono) refDono = ctx.dono;
    }

    function tocar(nome, ctx) {
      if (!viva) return false;
      receber(ctx);
      lerTudo();
      var c = HELLA.basicos[nome] || HELLA.especiais[nome] || HELLA.ultimates[nome], e, px, py;
      if (ROTA[nome]) {
        tirarGrupo(G_GOLPE);
        e = novo(ROTA[nome], nome, G_GOLPE, c.a1 * c.dur + (nome === 'helheimChains' ? 0.14 : 0.09));
        e.c = c;
        e.v = V.basicos[nome] || null;
        return true;
      }
      switch (nome) {
        case 'agarrao':
          tirarGrupo(G_GOLPE);
          novo('agarrao', nome, G_GOLPE, HELLA.agarrao.dur);
          return true;
        case 'helheimVortex':
          tirarGrupo(G_GOLPE);
          e = novo('avanco', nome, G_GOLPE, c.dashDur + 0.12);
          e.c = c;
          return true;
        case 'soulDevourer':
          tirarGrupo(G_GOLPE);
          novo('acende', nome, G_GOLPE, 0.24);
          return true;
        case 'entrada':
          limpar();
          novo('entrada', nome, G_CENA, HELLA.entrada.dur);
          return true;
        case 'dash':
          tirarGrupo(G_DASH);
          e = novo('dash', nome, G_DASH, HELLA.dash.durBase / HELLA.velocidade + 0.15);
          e.p = ctx && ctx.dir ? (ctx.dir < 0 ? -1 : 1) : lado;
          return true;
        case 'pouso':
          fumaca(D.x, chao + 0.05, D.z, 4, 0.35, 0.05, 0, 0.15, 0.32, 0.34);
          return true;
        case 'defesa':
        case 'parry':
          px = ctx && ctx.ponto ? ctx.ponto.x : D.x + lado * 0.42;
          py = ctx && ctx.ponto ? ctx.ponto.y : D.y + 1.1;
          estouro(px, py, D.z + zc * 0.2, nome === 'parry' ? 1.0 : 0.5, false);
          if (nome === 'parry') {
            for (var i = 0; i < 3; i++) runaSolta(i, px, py + (i - 1) * 0.25, D.z + zc * 0.2, lado * 0.9, (i - 1) * 0.7, 0.3, 0.22);
          }
          return true;
        case 'passiva':
          tirarGrupo(G_PASSIVA);
          novo('passiva', nome, G_PASSIVA, (ctx && ctx.dur) || V.passiva.dur);
          return true;
        case 'vitoria':
          tirarGrupo(G_GOLPE); tirarGrupo(G_PASSIVA); tirarGrupo(G_CENA);
          novo('vitoria', nome, G_CENA, 1e9);        // fica até limpar()
          return true;
      }
      return false;
    }

    // Começa a cena do ultimate, só depois que o JOGO confirmou o acerto
    function conectou(nome, ctx) {
      if (!viva || !HELLA.ultimates[nome]) return false;
      receber(ctx);
      lerTudo();
      tirarGrupo(G_GOLPE);
      var e = novo(nome === 'helheimVortex' ? 'vortice' : 'alma', nome, G_GOLPE, HELLA.ultimates[nome].cineDur);
      e.c = HELLA.ultimates[nome];
      e.fecha = true;
      return true;
    }

    // Acerto confirmado pelo JOGO
    function impacto(nome, ponto) {
      if (!viva) return false;
      lerTudo();
      var e = achar(nome);
      if (nome === 'agarrao' || HELLA.ultimates[nome]) {
        if (e && (nome === 'agarrao' || e.fecha)) explodir(e);
        return !!e;
      }
      var v = V.basicos[nome], alt = v ? (v.rente ? 0.3 : (v.desce ? 1.2 : v.alt)) : 1.0;
      var x = ponto ? ponto.x : A.x - lado * 0.2, y = ponto ? ponto.y : A.y + alt;
      if (nome === 'helheimChains') {
        if (e && e.tp < 0) e.tp = e.t;
      } else if (e && v) {
        e.b++;
      }
      var peso = v ? v.peso : (V.pesos[nome] || 0.8);
      estouro(x, y, A.z + zc * 0.2, peso, peso > 1.2);
      if (peso > 1.2) fumaca(x, y - 0.2, A.z - zc * 0.2, 3, 0.2, 0.3, lado * 1.2, 0.2, 0.32, 0.38);
      return true;
    }

    function cancelar() {
      tirarGrupo(G_GOLPE);
      tirarGrupo(G_DASH);
    }
    function limpar() {
      var i;
      for (i = 0; i < efeitos.length; i++) efeitos[i].on = false;
      for (i = 0; i < parts.length; i++) parts[i].on = false;
      nq = 0;
      malha.visible = false;
    }
    function sincronizar(nome, segundos) {
      var e = achar(nome);
      if (e && segundos >= 0) e.t = segundos;
      return !!e;
    }
    function destruir() {
      if (!viva) return;
      limpar();
      viva = false;
      api.ativa = false;
      if (malha.parent) malha.parent.remove(malha);
      geo.dispose();
      material.dispose();
      textura.dispose();
      desfazerRealce();
      soltarAncora();
      refCajado = paiCajado = refGema = refDono = refAlvo = null;
    }
    function falhar(erro) {
      if (typeof console !== 'undefined') console.warn('[Hella] camada visual desligada:', erro);
      try { destruir(); } catch (e2) { viva = false; api.ativa = false; malha.visible = false; }
      if (o.aoFalhar) { try { o.aoFalhar(erro); } catch (e3) { /* nada */ } }
    }

    function atualizar(dt, info) {
      if (!viva) return;
      try {
        dt = dt > 0 ? Math.min(dt, 0.25) : 0;
        receber(info);
        relogio += dt;
        vigiarCajado();
        lerTudo();
        nq = 0;
        moverParticulas(dt);
        desenharParticulas(true);
        for (var i = 0; i < efeitos.length; i++) {
          var e = efeitos[i];
          if (!e.on) continue;
          e.t += dt;
          if (e.t >= e.d) {
            if (e.fecha && e.te < 0) explodir(e);    // travada de frame nunca engole o final
            e.on = false;
            continue;
          }
          F[e.f](e, dt);
        }
        desenharParticulas(false);
        brilhoGema();
        malha.visible = nq > 0;
        if (nq > 0) {
          geo.instanceCount = nq;
          geo.maxInstancedCount = nq;                // versões antigas do three
          aPos.needsUpdate = aEsc.needsUpdate = aEixo.needsUpdate = aTom.needsUpdate = true;
        }
      } catch (erro) {
        falhar(erro);
      }
    }

    var api = {
      ativa: true,
      atualizar: atualizar,
      tocar: tocar,
      conectou: conectou,
      impacto: impacto,
      cancelar: cancelar,
      limpar: limpar,
      destruir: destruir,
      sincronizar: sincronizar,
      prenderCajado: prenderCajado,
      realcarCorpo: realcarCorpo,
      pesoCorpo: pesoCorpo
    };

    if (o.cajado) prenderCajado(o.cajado);
    if (o.corpo) realcarCorpo(o.corpo);
    lerTudo();
    return api;
  }

  HELLA.criarCamada = criarCamada;

  global.HELLA_ANIMACOES_EFEITOS = HELLA;
  if (typeof module !== 'undefined' && module.exports) module.exports = HELLA;
})(typeof window !== 'undefined' ? window : globalThis);

