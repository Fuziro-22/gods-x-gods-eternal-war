// ============================================================
// SETH — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Seth, sem
//    substituir ATK.Seth / SPC.Seth / ULT.Seth /
//    BEASTS_REVENGE_DEF do index.
// 2) A camada só DESENHA (chamas deformes vermelho-vinho,
//    cortes de garra, onda pelo chão, massa giratória,
//    explosões, dash de chamas e efeitos da ENTRADA). Quem
//    decide dano, alcance, tempo, cooldown, acerto e queda
//    é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Seth no index SOMENTE com
//    esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção. Se a
//    camada só desenhar a explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Seth ("Entrada e tudo", Pedro).
// 7) SEM ARMA, mãos livres (bastão removido do modelo, Pedro
//    19/12/2026): nada na mão em nenhum estado. Poderes
//    originais dele, nada copiado dos outros lutadores,
//    nada genérico/feio (liberdade criativa dentro do
//    combinado).
// 8) TODOS os poderes em chamas vermelho-vinho DEFORMES, em
//    forma de chama de verdade e sólidas (Pedro, 19/12/2026):
//    nada de polígonos nem coisas feitas — sem cones, anéis,
//    esfera geométrica, caixas ou selo geométrico. SEM
//    dourado nos poderes (dourado só no card/roupa) e SEM
//    símbolo nenhum (símbolo egípcio revogado por Pedro em
//    19/12/2026 às 12:35). Vermelho-vinho de verdade, nunca
//    vermelho vivo genérico nem carmesim do Reed.
// 9) Rastros curtos que somem rápido, sem poluir a luta
//    (correção do Zeus). Projéteis nunca travados no ar.
//    Sem pixel art. Sem mudar gameplay, dano, alcance, tempo
//    ou ordem dos golpes. Transformação/Forma Bestial
//    esquecida por agora (Pedro, 19/12/2026) — não entra.
//
// Identidade: Seth, o deus da traição (panteão egípcio),
// 1,78 m, 1.050 HP, velocidade normal, vermelho-vinho com
// dourado no card/roupa, poderes só vermelho-vinho.
// Rebelde, invejoso, manipulador e cruel, sem remorso:
// trocaria qualquer um por poder, e faria tudo de novo
// rindo. Guarda ereta debochada (GUARD_SETH), mãos livres
// em garras de chama. Modelo remodelado perfeito no celular
// de Pedro (19/12/2026), rig próprio do Mixamo, sem bastão:
// não deformar a pose dele nem curvar o tronco.
//
// ------------------------------------------------------------
// COMO CHAMAR A CAMADA VISUAL (SETH.visual, novo)
//
//   // uma vez, ao montar a luta:
//   var fxSeth = SETH_ANIMACOES_EFEITOS.visual.criar({
//     THREE: THREE, scene: scene, camera: camera,
//     chao: 0,                 // altura do piso
//     qualidade: 'media',      // 'baixa' | 'media' | 'alta'
//     tremer: function (forca, segundos) {} // opcional
//   });
//
//   // todo quadro, DEPOIS do mixer e ANTES do render:
//   var ok = fxSeth.atualizar(dt, {
//     raiz: modeloDoSeth,      // Object3D
//     oponente: modeloDoRival, // Object3D
//     lado: 1,                 // 1 olha para +x, -1 para -x
//     estado: 'medio',         // nomes abaixo
//     fase: 'cine',            // só ultimates: dash|cine|recover
//     t: 0.12,                 // segundos no estado (ou na fase)
//     // ou u: 0..1 no lugar de t
//     bloqueado: false,        // rival sob efeito do Mana Block
//     regenerando: false,      // passiva devolvendo vida agora
//     acertou: false,          // golpe atual confirmou
//     ondaX: undefined         // opcional: x real da Crimson Wave
//   });
//   // ok === false: a camada falhou; use o visual antigo.
//
//   fxSeth.impacto('medio', x, y, z); // acerto confirmado
//   fxSeth.defendeu(x, y, z);         // parry/defesa
//   fxSeth.queda(x, z);               // corpo do rival bate no chão
//   fxSeth.cancelarOnda();            // se o jogo cancelar a onda
//   fxSeth.limpar();                  // troca de round/luta
//   fxSeth.descartar();               // sair da luta de vez
//
// Hitstop: passe dt = 0 e tudo congela junto com o jogo.
//
// estados: idle, guarda, olhar, andar, andarTras, correr,
//   pular, defender, apanhar, apanharForte, arremessado, ko,
//   dash, leve, medio, pesado, baixo, aereo, chute, agarrao,
//   manaBlock, crimsonWave, beastClaws, crimsonCatastrophe,
//   beastsRevenge, entrada, vitoria
// ============================================================
(function (global) {
  'use strict';

  var SETH = {
    id: 'Seth',
    nome: 'Seth, o deus da traição (panteão egípcio)',
    altura: 1.78,
    hp: 1050,
    velocidade: 1.0,
    cores: {
      fx: 0xa0122c,        // vermelho-vinho principal (SETH_C)
      claro: 0xd92848,     // vermelho-vinho claro (SETH_LIGHT_C)
      nucleo: 0xff5a72,    // núcleo/brilho claro da mesma família (SETH_LIGHT)
      escuro: 0x22000a,    // vinho quase preto (SETH_DARK, contorno/fumaça)
      dash: 0xa0122c,      // núcleo do dash vinho saturado (SETH_DASH_PAL.core)
      dashProfundo: 0x4d0016,
      dashMedio: 0x6e0a20,
      dashVinho: 0x800020
      // SEM dourado nos poderes: dourado só no card/roupa dele.
    },
    voz: {
      id: 'avocado_v2:hubert', // opção 3 oficial: alta, rouca, gritona; nunca mexer no tom
      entrada: 'Kneel, trash. Seth is here.',
      vitoria: 'Ha! I would do it all again.',
      nota: 'seleção/entrada/vitória aprovadas, gritos dos 5 ataques aprovados, 3 gritos de dor aprovados alternando, efeitos sem assobio',
      entradaAudio: 'assets/seth-entrada.mp3 (3,08 s, voz entra aos 1,35 s da entrada)'
    },
    semArma: {
      regra: 'SEM ARMA, mãos livres em todos os estados (bastão removido do modelo por Pedro em 19/12/2026); poderes originais dele, nada copiado dos outros lutadores; Forma Bestial/transformação esquecida por agora'
    },
    nomesEstilizados: ['Crimson Catastrophe', "Beast's Revenge"], // aprovados por Pedro, manter exatos, vermelho-vinho sem dourado

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 4.0,
      descricao: 'Cai de cima em chamas vermelho-vinho, pousa agachado com uma mão no chão em chamas, levanta devagar rindo e olhando pra câmera, mãos livres o tempo todo.',
      vozEm: 1.35,
      descida: 'frontal: cai de cima de 3,1 m acelerando até 0,85s com chamas deformes vermelho-vinho descendo com ele; pousa agachado aos 0,85s com uma mão no chão em chamas, explosão de chamas pelo chão, clarão vinho e tremor de câmera; levanta devagar de 1,05s a 2,30s (clipe Crouched To Standing) com chamas pelo chão ao redor, voz aos 1,35s; ereto rindo e olhando pra câmera (clipe Laughing) de 2,35s com brasas vinho subindo; assume a guarda ereta debochada aos 3,7s, total 4,0s',
      guardaEm: 3.7,
      pulavel: true,
      efeitos: ['chamas deformes vermelho-vinho descendo com ele na queda, mãos livres sem arma nenhuma',
        'explosão de chamas vinho pelo chão no pouso agachado, mão no chão em chamas',
        'chamas pelo chão ao redor enquanto levanta devagar',
        'brasas vinho subindo enquanto ri ereto olhando pra câmera',
        'guarda ereta debochada assumida no final, mãos livres em garras de chama',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Seth remodelado tem rig próprio do Mixamo e clipes
    // próprios em assets/seth-clips.json: beastClawsClip
    // (Mutant Swiping, garra, 2,0s), chokeLiftClip
    // (Superhuman Choke Lift, agarrão no pescoço, 4,4s),
    // crouchedStandClip (Crouched To Standing, entrada, 0,63s),
    // laughingClip (Laughing, risada, 4,0s) e victoryClip
    // (Victory, vitória, 5,4s). Especiais manaBlockClip /
    // crimsonWaveClip / beastClawsClip (MX_SPC_SETH). Andar/
    // corrida/defesa/pulo e básicos de mãos livres reaproveitam
    // os cortes que já existem no inventário; do Zeus ficam só
    // reação/K.O./idle genéricos. Não deformar a pose dele.
    // Durações individuais dos clipes de movimento herdados
    // NÃO estão escritas no index — não inventar; quem manda
    // no tempo é o jogo/clipe atual.
    movimento: {
      idle: { clip: 'idle (procedural ereto debochado, mãos livres em garras, respiro leve)' },
      andar: { clip: 'walk' },
      andarTras: { clip: 'walkback' },
      correr: { clip: 'run' },
      pular: { clip: 'jump' },
      apanhar: { clip: 'hit' },
      apanharForte: { clip: 'hitLarge' },
      defender: { clip: 'block, mãos livres' },
      ko: { clip: 'ko' },
      olhar: { clip: 'looking' },
      arremessado: { clip: 'grabThrown' },
      guarda: 'GUARD_SETH (pose exata do código; ereta debochada, mãos livres em garras de chama, peso de predador)',
      paradoVivo: 'respiro leve na guarda ereta debochada, brasas vinho discretas nas mãos, sem mudar a pose aprovada',
      defesa: 'mãos livres, sem arma; parry com clarão vermelho-vinho próprio, sem assobio'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (normal)
      recarga: 0.5,
      efeito: 'disparada com rastro de chamas deformes vermelho-vinho e olhos acendendo em vermelho, rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Seth reais; dano na tabela genérica) ----------
    // Todos sem arma, chamas vermelho-vinho deformes nas mãos/
    // pés, originais dele, nada parecido com os outros.
    basicos: {
      leve:  { dmg: 30, dur: 0.26, a0: 0.34, a1: 0.62, reach: 1.04, push: 2.3, react: 0.18, lunge: 0.24, power: 0.56, anchor: 'handL', trailW: 0.11, clip: 'atkLight',
               efeito: 'soco rápido com a mão em chamas vermelho-vinho deformes' },
      medio: { dmg: 55, dur: 0.38, a0: 0.42, a1: 0.70, reach: 1.14, push: 3.8, react: 0.30, lunge: 0.28, power: 0.88, anchor: 'handR', trailW: 0.14, clip: 'atkMed',
               efeito: 'corte de garra em arco com rastro de chamas vermelho-vinho deformes' },
      pesado:{ dmg: 90, dur: 0.58, a0: 0.48, a1: 0.76, reach: 1.22, push: 6.6, react: 0.44, lunge: 0.30, power: 1.0, anchor: 'handR', trailW: 0.16, clip: 'atkHeavy',
               efeito: 'garra descendente rachando o chão com energia vermelho-vinho deforme' },
      baixo: { dmg: 45, dur: 0.42, a0: 0.42, a1: 0.70, reach: 1.16, push: 3.4, react: 0.30, lunge: 0.24, power: 0.74, anchor: 'footR', trailW: 0.13, clip: 'atkLow',
               efeito: 'rasteira com rastro de chamas vermelho-vinho rente ao chão' },
      aereo: { dmg: 65, dur: 0.36, a0: 0.34, a1: 0.74, reach: 1.10, push: 4.2, react: 0.34, lunge: 0, power: 0.94, anchor: 'handR', trailW: 0.14, clip: 'atkAir',
               efeito: 'mergulho de garra pra baixo com as mãos em chamas vermelho-vinho' },
      chute: { dmg: 50, dur: 0.34, a0: 0.40, a1: 0.68, reach: 1.18, push: 4.4, react: 0.30, lunge: 0.24, power: 0.86, anchor: 'footR', trailW: 0.13, clip: 'kick',
               efeito: 'chute rápido com chama vermelho-vinho deforme no pé' }
    },

    // ---------- ESPECIAIS (SPC.Seth reais) ----------
    // Todos só chamas vermelho-vinho deformes, sem dourado,
    // sem símbolo, sem polígono. Danos marcados provisórios
    // no código atual — manter os valores do código.
    especiais: {
      manaBlock: {
        label: 'Mana Block', dmg: 115, dur: 1.00, a0: 0.30, a1: 0.88,
        spawnU: 0.24, cd: 1.3, push: 5.4, react: 0.46, power: 1.0, reach: 3.4,
        anchor: 'handR', trailW: 0.15, clip: 'manaBlockClip (mão com energia avançando)',
        comportamento: 'avança com a mão em energia vermelho-vinho deforme e acerta de curta-média distância (confirma até 1,10 m): dano e o oponente fica sem especial/ultimate por 4,0s; mãos livres o tempo todo'
      },
      crimsonWave: {
        label: 'Crimson Wave', dmg: 130, dur: 1.25, a0: 0.32, a1: 0.94,
        spawnU: 0.30, cd: 1.4, push: 6.4, react: 0.48, power: 1.0, reach: 9.0,
        anchor: 'handR', trailW: 0.15, clip: 'crimsonWaveClip (conjuracao da onda pelo chão)',
        comportamento: 'onda de chamas vermelho-vinho deformes pelo chão atravessando a arena inteira (viaja a 6,4 m/s a partir dele), acerta quem estiver no chão no caminho e joga longe; nunca travada no ar'
      },
      beastClaws: {
        label: 'Beast Claws', dmg: 140, dur: 1.20, a0: 0.26, a1: 0.92,
        spawnU: 0.18, cd: 1.3, push: 7.2, react: 0.50, power: 1.0, reach: 5.6,
        anchor: 'handR', trailW: 0.15, clip: 'beastClawsClip (Mutant Swiping, garra nova)',
        comportamento: 'disparada média-longa com garras em chamas vermelho-vinho deformes, cortes seguidos rápidos no oponente (7 cortes) e o final explode em chamas jogando ele longe; mãos livres o tempo todo'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      crimsonCatastrophe: {
        label: 'Crimson Catastrophe', nomeEstilizado: 'Crimson Catastrophe', dmg: 260, dashDur: 0.42, cineDur: 3.0,
        recoverDur: 0.9, cd: 6, dashSpeed: 0, reach: 9.0, anchor: 'handR', trailW: 0.16,
        clip: 'procedural (braços erguidos conjurando a massa de chamas)',
        comportamento: 'devasta TODA a arena: massa giratória colossal de chamas vermelho-vinho deformes cresce sobre o oponente (sem esfera geométrica, sem símbolo, câmera normal), cortes de garra de chama dentro dela e explosão final aos 2,30s da cena derrubando ele longe em nocaute; errou, fica aberto na recuperação',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      beastsRevenge: {
        label: "Beast's Revenge", nomeEstilizado: "Beast's Revenge", dmg: 299, barras: 3, dashDur: 0.42, cineDur: 3.2,
        recoverDur: 0.9, cd: 8, dashSpeed: 0, reach: 9.0, anchor: 'handR', trailW: 0.16,
        clip: 'beastClawsClip (Mutant Swiping, sequência brutal de garras em chamas, sem transformação)',
        comportamento: 'disparada até o oponente com rastro de chamas vermelho-vinho, sequência brutal de cortes de garra em chamas deformes bem feita e garra descendente final rachando o chão com explosão, o oponente cai em nocaute; sem Forma Bestial/transformação',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'chokeLiftClip (Superhuman Choke Lift, pelo pescoço levantando) + SETH_GRAB_KEYS',
      dur: 2.6,
      comportamento: 'pelo pescoço com a mão em chamas vermelho-vinho, levanta o oponente suspenso rindo com desprezo (suspenso a 0,58 m, se debatendo) e aos 2,05s joga ele no chão com explosão de chamas vinho, 75 de dano provisório (70% de perto); mãos livres o tempo todo, sem arma nenhuma'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: "Traitor's Regeneration",
      comportamento: 'regeneração lenta, só ferida superficial: guarda 35% do dano recente recebido (teto 90) e devolve aos poucos a 3,2 de vida por segundo enquanto estiver machucado na luta, nunca um golpe pesado inteiro, com aviso discreto na tela e brasas vermelho-vinho ao ativar. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'victoryClip (Victory, apaga a chama fechando o punho) e depois laughingClip (Laughing, ri)',
      comportamento: 'ereto olhando o caído com desprezo, apaga a chama fechando o punho e ri, sem braços cruzados; mãos livres, sem arma nenhuma'
    }
  };

  // ============================================================
  // CAMADA VISUAL
  // 2 draw calls no total (chão + chamas), 1 material, 1 textura
  // 64x64. Nada aqui altera gameplay, pose, clipe ou câmera.
  // ============================================================

  // Só intensidade visual. Pode mexer à vontade no aparelho.
  var AJUSTE = {
    tamanho: 1.0,      // tamanho geral das chamas
    densidade: 1.0,    // quantidade (baixe primeiro se pesar)
    nucleo: 0.75,      // força do miolo claro (0 a 1)
    contorno: 1.0,     // espessura do contorno vinho escuro
    aroCorpo: 1.0,     // volume/recorte no corpo do Seth (0 desliga)
    tremor: 1.0,       // multiplica o pedido de tremor de câmera
    olhoAltura: 0.09,  // olhos em relação ao osso da cabeça (m)
    olhoFrente: 0.09,
    // Marcas só do desenho: conferir com o clipe no aparelho.
    vitoriaApaga: 1.8, // instante em que o punho fecha
    beastsRevengeCortes: [0.25, 0.48, 0.68, 0.86, 1.02, 1.17, 1.31, 1.44, 1.62, 1.80],
    beastsRevengeFinal: 2.45
  };

  // Tipos de desenho
  var CHAMA = 0, GARRA = 1, ARCO = 2, RACHA = 3, MANCHA = 4, ESTOURO = 5;

  // Âncoras
  var MAO_E = 0, MAO_D = 1, PE_E = 2, PE_D = 3, CABECA = 4, QUADRIL = 5,
      R_MAO_E = 6, R_MAO_D = 7, R_PESCOCO = 8, R_QUADRIL = 9;

  // [osso preferido, osso reserva, frente (m), altura (m)]
  var MAPA_OSSOS = [
    [/LeftHandMiddle1([._]\d+)?$/i, /LeftHand([._]\d+)?$/i, 0.34, 1.12],
    [/RightHandMiddle1([._]\d+)?$/i, /RightHand([._]\d+)?$/i, 0.28, 1.05],
    [/LeftFoot([._]\d+)?$/i, null, 0.14, 0.08],
    [/RightFoot([._]\d+)?$/i, null, -0.14, 0.08],
    [/Head([._]\d+)?$/i, null, 0.02, 1.56],
    [/Hips([._]\d+)?$/i, null, 0, 0.95],
    [/LeftHandMiddle1([._]\d+)?$/i, /LeftHand([._]\d+)?$/i, 0.30, 1.10],
    [/RightHandMiddle1([._]\d+)?$/i, /RightHand([._]\d+)?$/i, 0.26, 1.05],
    [/Neck([._]\d+)?$/i, /Head([._]\d+)?$/i, 0.02, 1.45],
    [/Hips([._]\d+)?$/i, null, 0, 0.95]
  ];
  var NOMES_ANCORA = ['handL', 'handR', 'footL', 'footR', 'cabeca', 'quadril'];

  // Emissores contínuos
  var E_MAO_E = 0, E_MAO_D = 1, E_PE_E = 2, E_PE_D = 3, E_CORPO = 4, E_CHAO = 5,
      E_BRASA = 6, E_OLHO = 7, E_MASSA = 8, E_BLOQ = 9, E_REGEN = 10, N_EMISSORES = 11;

  // Desenho dos básicos. corte: [tipo, tamanho, giro, desce, altura]
  var DESENHO_BASICO = {
    leve:   { anc: MAO_E, tam: 0.20, dur: 0.13, corte: null },
    medio:  { anc: MAO_D, tam: 0.22, dur: 0.15, corte: [GARRA, 0.60, -0.25, false, 0.25] },
    pesado: { anc: MAO_D, tam: 0.29, dur: 0.18, corte: [GARRA, 0.88, 0.20, true, 0.12], racha: 0.64 },
    baixo:  { anc: PE_D,  tam: 0.20, dur: 0.15, corte: null, raspa: true },
    aereo:  { anc: MAO_D, tam: 0.24, dur: 0.15, corte: [GARRA, 0.70, -0.45, true, 0.05], duasMaos: true },
    chute:  { anc: PE_D,  tam: 0.23, dur: 0.14, corte: [ARCO, 0.55, 0.30, false, 0.05] }
  };

  // Variação dos cortes em sequência: [giro, desce, desvio x, desvio y]
  var PADRAO_CORTES = [
    [0.50, false, 0.00, 0.10], [-0.60, true, 0.06, 0.02], [1.05, false, -0.05, -0.08],
    [-0.15, true, 0.04, 0.12], [0.85, true, -0.06, 0.00], [-1.00, false, 0.05, 0.06],
    [0.20, true, 0.00, 0.04]
  ];

  // Quanto a chama ilumina o corpo em cada estado
  var LUZ_CORPO = {
    ko: 0, arremessado: 0.05, apanhar: 0.1, apanharForte: 0.1, dash: 0.8, defender: 0.35,
    leve: 0.4, medio: 0.5, pesado: 0.7, baixo: 0.45, aereo: 0.55, chute: 0.45, agarrao: 0.6,
    manaBlock: 0.75, crimsonWave: 0.8, beastClaws: 0.8, crimsonCatastrophe: 1, beastsRevenge: 1,
    entrada: 0.7, vitoria: 0.35
  };

  var VERTICE = [
    'attribute vec4 aPos;',
    'attribute vec4 aForma;',
    'attribute vec4 aVida;',
    'varying vec2 vP;',
    'varying vec4 vV;',
    'varying float vT;',
    'void main() {',
    '  vec2 c = position.xy;',
    '  vP = c; vV = aVida; vT = aForma.w;',
    '  vec4 mv;',
    '  if (aForma.w > 2.5 && aForma.w < 4.5) {',
    '    mv = viewMatrix * vec4(aPos.x + c.x * aForma.x, aPos.y, aPos.z - (c.y - 0.5) * aForma.y, 1.0);',
    '  } else {',
    '    float pivo = aForma.w < 0.5 ? 0.1 : 0.5;',
    '    vec2 o = vec2(c.x * aForma.x, (c.y - pivo) * aForma.y);',
    '    float cs = cos(aForma.z), sn = sin(aForma.z);',
    '    mv = viewMatrix * vec4(aPos.xyz, 1.0);',
    '    mv.xy += vec2(cs * o.x - sn * o.y, sn * o.x + cs * o.y);',
    '    mv.z += aPos.w;',
    '  }',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');

  // d = "espessura" da chama no pixel. A chama morre sendo comida
  // pela borda (erosão), nunca ficando transparente.
  var FRAGMENTO = [
    'uniform sampler2D uRuido;',
    'uniform vec3 uEscuro;',
    'uniform vec3 uProfundo;',
    'uniform vec3 uVinho;',
    'uniform vec3 uClaro;',
    'uniform vec3 uMiolo;',
    'uniform float uNucleo;',
    'uniform float uContorno;',
    'varying vec2 vP;',
    'varying vec4 vV;',
    'varying float vT;',
    'void main() {',
    '  float k = vV.x, idade = vV.y, s = vV.z, calor = vV.w;',
    '  float d = 0.0;',
    '  if (vT < 0.5) {',
    // chama: gota de fogo com línguas mordidas pelo ruído
    '    float y = max(vP.y, 0.0);',
    '    float n = texture2D(uRuido, vec2(vP.x * 0.24 + s, y * 0.38 - idade * 0.85 + s * 3.1)).r * 0.62',
    '            + texture2D(uRuido, vec2(vP.x * 0.55 - s * 1.7, y * 0.9 - idade * 1.7)).g * 0.38;',
    '    float x = vP.x + (n - 0.5) * 0.85 * y;',
    '    d = 1.6 * sqrt(y) * (1.0 - y) - abs(x) + (n - 0.5) * 0.55 * (0.3 + y);',
    '    d -= smoothstep(0.82, 1.0, y) * 0.5 + (1.0 - smoothstep(0.0, 0.06, y)) * 0.25;',
    '    d -= smoothstep(0.35, 1.0, k) * (0.45 + n * 0.5);',
    '  } else if (vT < 2.5) {',
    // garra (três rasgos paralelos) ou arco (um rasgo largo)
    '    vec2 p = vec2(vP.x, vP.y * 2.0 - 1.0);',
    '    float n = texture2D(uRuido, vec2(p.x * 0.45 + s, p.y * 0.30 - idade * 1.6 + s * 2.3)).g * 0.6',
    '            + texture2D(uRuido, vec2(p.x * 0.2 - s, p.y * 0.2 - idade * 0.9)).r * 0.4;',
    '    float curva = 1.0 - p.y * p.y;',
    '    if (vT < 1.5) {',
    '      float q = p.x - 0.45 * curva + (n - 0.5) * 0.12;',
    '      float id = clamp(floor((q + 0.55) / 0.35 + 0.5), 0.0, 2.0);',
    '      float yy = p.y + (id - 1.0) * 0.12;',
    '      float w = 0.12 * (1.0 - yy * yy * 1.25);',
    '      d = (w - abs(q + 0.55 - id * 0.35) + (n - 0.5) * 0.16 * curva) * 3.0;',
    '    } else {',
    '      float q = p.x - 0.55 * curva + 0.25;',
    '      float w = 0.26 * (1.0 - p.y * p.y * 1.1);',
    '      d = (w - abs(q) + (n - 0.5) * 0.30 * curva) * 1.9;',
    '    }',
    '    float ponta = mix(-1.1, 1.1, smoothstep(0.0, 0.3, k));',
    '    float cauda = mix(-1.3, 1.1, smoothstep(0.3, 1.0, k));',
    '    d -= max(0.0, p.y - ponta) * 4.0 + max(0.0, cauda - p.y) * 4.0;',
    '  } else if (vT < 3.5) {',
    // rachadura: sete ramos tortos de comprimentos diferentes
    '    vec2 p = vec2(vP.x, vP.y * 2.0 - 1.0);',
    '    float r = length(p);',
    '    float a = atan(p.y, p.x + 0.0001);',
    '    float n = texture2D(uRuido, p * 0.3 + s).r;',
    '    float n2 = texture2D(uRuido, p * 0.9 - s).g;',
    '    float q = a * 1.114085 + (n - 0.5) * 2.2;',
    '    float id = mod(floor(q), 7.0);',
    '    float f = abs(fract(q) - 0.5);',
    '    float comp = 0.5 + 0.42 * fract(sin(id * 12.99 + s * 78.2) * 437.585);',
    '    comp *= 0.15 + 0.85 * smoothstep(0.0, 0.12, k);',
    '    d = (0.09 * (1.0 - r / comp) - f * r * 0.9 + (n2 - 0.5) * 0.03) * 5.0;',
    '    d -= smoothstep(0.55, 1.0, k) * 0.6;',
    '    calor *= 1.0 - k * 0.8;',
    '  } else if (vT < 4.5) {',
    // mancha queimada: dá contato e contraste em piso claro
    '    vec2 p = vec2(vP.x, vP.y * 2.0 - 1.0);',
    '    float n = texture2D(uRuido, p * 0.35 + s).r;',
    '    d = 0.62 - length(p) + (n - 0.5) * 0.9 - smoothstep(0.4, 1.0, k) * 1.05;',
    '  } else {',
    // estouro: respingo de fogo com línguas irregulares
    '    vec2 p = vec2(vP.x, vP.y * 2.0 - 1.0);',
    '    float r = length(p);',
    '    vec2 dir = p / max(r, 0.001);',
    '    float n = texture2D(uRuido, dir * 0.33 + s).r;',
    '    float n2 = texture2D(uRuido, p * 0.5 - dir * idade * 0.8 + s).g;',
    '    d = (0.25 + 0.7 * n * n - r) * 0.9 + (n2 - 0.5) * 0.3;',
    '    d -= smoothstep(0.85, 1.0, r) * 0.3 + smoothstep(0.2, 1.0, k) * (0.5 + n2 * 0.8);',
    '  }',
    '  if (d < 0.01) discard;',
    '  float alfa = smoothstep(0.01, 0.05, d);',
    '  vec3 c;',
    '  if (vT > 3.5 && vT < 4.5) {',
    '    c = mix(uEscuro, uProfundo, smoothstep(0.25, 0.6, d) * (1.0 - k));',
    '    alfa *= 0.85;',
    '  } else {',
    '    float m = d * (0.65 + 0.7 * calor);',
    '    c = mix(uEscuro, uProfundo, smoothstep(0.05 * uContorno, 0.09 * uContorno, d));',
    '    c = mix(c, uVinho, smoothstep(0.11, 0.17, m));',
    '    c = mix(c, uClaro, smoothstep(0.27, 0.36, m) * (0.9 - k * 0.5));',
    '    c = mix(c, uMiolo, smoothstep(0.46, 0.58, m) * uNucleo * calor * (1.0 - k));',
    '  }',
    '  #ifdef SAIDA_LINEAR',
    '    c = pow(c, vec3(2.2));',
    '  #endif',
    '  gl_FragColor = vec4(c, alfa);',
    '}'
  ].join('\n');

  // Volume e recorte vinho no corpo, sem luz extra e sem borda branca.
  var CORPO_TRECHO = [
    '#include <dithering_fragment>',
    '{',
    '  vec3 sN = normalize(normal);',
    '  float sF = 1.0 - clamp(abs(dot(sN, normalize(vViewPosition))), 0.0, 1.0);',
    '  vec3 sC = gl_FragColor.rgb;',
    '  sC *= mix(1.0, mix(0.80, 1.0, smoothstep(-0.6, 0.5, sN.y)), uSethAro);',
    '  sC = mix(sC, vec3(0.133, 0.0, 0.039), smoothstep(0.55, 0.95, sF) * 0.6 * uSethAro);',
    '  float sL = smoothstep(0.45, 0.9, sF) * smoothstep(-0.1, 0.7, sN.y);',
    '  sC = mix(sC, vec3(0.74, 0.12, 0.23), sL * (0.20 + 0.5 * uSethAceso) * uSethAro);',
    '  gl_FragColor.rgb = sC;',
    '}'
  ].join('\n');

  function entre(a, b) { return a + (b - a) * Math.random(); }

  function criarRuido(THREE) {
    var N = 64, dados = new Uint8Array(N * N * 4), semente = 7919;
    function sorte() {
      semente = (semente * 16807) % 2147483647;
      return semente / 2147483647;
    }
    function grade(n) {
      var g = new Float32Array(n * n), i;
      for (i = 0; i < g.length; i++) g[i] = sorte();
      return function (u, v) {
        var x = u * n, y = v * n, x0 = Math.floor(x), y0 = Math.floor(y);
        var fx = x - x0, fy = y - y0;
        fx = fx * fx * (3 - 2 * fx);
        fy = fy * fy * (3 - 2 * fy);
        x0 %= n; y0 %= n;
        var x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
        var a = g[y0 * n + x0] * (1 - fx) + g[y0 * n + x1] * fx;
        var b = g[y1 * n + x0] * (1 - fx) + g[y1 * n + x1] * fx;
        return a * (1 - fy) + b * fy;
      };
    }
    function byte(v) {
      v = (v - 0.5) * 1.5 + 0.5;
      return Math.round(Math.max(0, Math.min(1, v)) * 255);
    }
    var a = grade(4), b = grade(8), c = grade(16), e = grade(8), f = grade(16);
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var u = x / N, v = y / N, i = (y * N + x) * 4;
        dados[i] = byte(a(u, v) * 0.5 + b(u, v) * 0.3 + c(u, v) * 0.2);
        dados[i + 1] = byte(e(u, v) * 0.45 + f(u, v) * 0.55);
        dados[i + 2] = 0;
        dados[i + 3] = 255;
      }
    }
    var tex = new THREE.DataTexture(dados, N, N, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.minFilter = tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  // ---------- RESERVA (pool fixo, zero alocação durante a luta) ----------
  var CAMPOS = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'grav', 'arr', 'idade', 'dur', 'larg', 'alt',
    'cresce', 'rot', 'giro', 'tipo', 'sem', 'calor', 'prof', 'segue'];

  function Reserva(THREE, max, material, ordem) {
    var i;
    this.max = max;
    this.prox = 0;
    for (i = 0; i < CAMPOS.length; i++) this[CAMPOS[i]] = new Float32Array(max);
    var g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(
      new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.aPos = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.aForma = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.aVida = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    var lista = [this.aPos, this.aForma, this.aVida];
    for (i = 0; i < 3; i++) {
      if (lista[i].setUsage && THREE.DynamicDrawUsage) lista[i].setUsage(THREE.DynamicDrawUsage);
    }
    g.setAttribute('aPos', this.aPos);
    g.setAttribute('aForma', this.aForma);
    g.setAttribute('aVida', this.aVida);
    g.instanceCount = 0;
    this.geo = g;
    this.malha = new THREE.Mesh(g, material);
    this.malha.frustumCulled = false;
    this.malha.castShadow = false;
    this.malha.receiveShadow = false;
    this.malha.renderOrder = ordem;
    this.malha.visible = false;
    this.malha.raycast = function () {};
  }

  Reserva.prototype.nova = function () {
    var i = this.prox, j;
    for (j = 0; j < 12 && this.dur[i] > 0; j++) i = (i + 1) % this.max;
    this.prox = (i + 1) % this.max;
    for (j = 0; j < CAMPOS.length; j++) this[CAMPOS[j]][i] = 0;
    this.segue[i] = -1;
    this.sem[i] = Math.random();
    return i;
  };

  Reserva.prototype.limpar = function () {
    for (var i = 0; i < this.max; i++) this.dur[i] = 0;
    this.geo.instanceCount = 0;
    this.malha.visible = false;
  };

  Reserva.prototype.avancar = function (dt, ancoras) {
    var p = this.aPos.array, f = this.aForma.array, v = this.aVida.array, n = 0;
    for (var i = 0; i < this.max; i++) {
      var dur = this.dur[i];
      if (dur <= 0) continue;
      var id = this.idade[i] + dt;
      this.idade[i] = id;
      if (id >= dur) { this.dur[i] = 0; continue; }
      var sg = this.segue[i];
      if (sg >= 0) {
        var a = ancoras[sg];
        this.x[i] += a.dx; this.y[i] += a.dy; this.z[i] += a.dz;
      }
      if (id < 0) continue; // ainda esperando o atraso
      var at = Math.max(0, 1 - this.arr[i] * dt);
      this.vx[i] *= at;
      this.vy[i] = this.vy[i] * at + this.grav[i] * dt;
      this.vz[i] *= at;
      this.x[i] += this.vx[i] * dt;
      this.y[i] += this.vy[i] * dt;
      this.z[i] += this.vz[i] * dt;
      this.rot[i] += this.giro[i] * dt;
      var k = id / dur;
      var g = (k < 0.15 ? 0.5 + 0.5 * k / 0.15 : 1) * (1 + this.cresce[i] * k);
      var o = n * 4;
      p[o] = this.x[i]; p[o + 1] = this.y[i]; p[o + 2] = this.z[i]; p[o + 3] = this.prof[i];
      f[o] = this.larg[i] * g; f[o + 1] = this.alt[i] * g; f[o + 2] = this.rot[i]; f[o + 3] = this.tipo[i];
      v[o] = k; v[o + 1] = id; v[o + 2] = this.sem[i]; v[o + 3] = this.calor[i];
      n++;
    }
    this.geo.instanceCount = n;
    this.malha.visible = n > 0;
    if (n > 0) {
      this.aPos.needsUpdate = true;
      this.aForma.needsUpdate = true;
      this.aVida.needsUpdate = true;
    }
  };

  // ---------- CRIAÇÃO DA CAMADA ----------
  function criar(op) {
    op = op || {};
    var THREE = op.THREE || global.THREE;
    if (!THREE || !op.scene || !op.camera) {
      if (global.console) console.warn('[Seth] camada visual sem THREE/scene/camera: manter o visual antigo.');
      return null;
    }

    var chao = op.chao || 0;
    var qualidade = op.qualidade || 'media';
    var baseDens = (qualidade === 'baixa' ? 0.6 : qualidade === 'alta' ? 1.2 : 1);
    var folga = 1; // cai sozinho se o aparelho engasgar
    var dens = baseDens;

    function cor(hex) {
      // cor crua (sRGB): sai na tela exatamente como está em SETH.cores
      return new THREE.Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
    }

    var textura = criarRuido(THREE);
    var material = new THREE.ShaderMaterial({
      uniforms: {
        uRuido: { value: textura },
        uEscuro: { value: cor(SETH.cores.escuro) },
        uProfundo: { value: cor(SETH.cores.dashProfundo) },
        uVinho: { value: cor(SETH.cores.fx) },
        uClaro: { value: cor(SETH.cores.claro) },
        uMiolo: { value: cor(SETH.cores.nucleo) },
        uNucleo: { value: AJUSTE.nucleo },
        uContorno: { value: AJUSTE.contorno }
      },
      defines: op.saidaLinear ? { SAIDA_LINEAR: '' } : {}, // só se houver pós-processo linear
      vertexShader: VERTICE,
      fragmentShader: FRAGMENTO,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide
    });
    material.toneMapped = false;

    var F = new Reserva(THREE, qualidade === 'baixa' ? 90 : qualidade === 'alta' ? 200 : 140, material, 6);
    var G = new Reserva(THREE, 20, material, 5);
    var grupo = new THREE.Group();
    grupo.name = 'fx-seth';
    grupo.add(G.malha);
    grupo.add(F.malha);
    op.scene.add(grupo);

    // ---------- estado interno ----------
    var falhou = false, i;
    var tmp = new THREE.Vector3();
    var anc = [];
    for (i = 0; i < 10; i++) {
      anc.push({ x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, osso: null, nova: true, desceu: false });
    }
    var S = anc[QUADRIL], O = anc[R_QUADRIL];
    var acum = new Float32Array(N_EMISSORES);
    var raizS = null, raizO = null, lado = 1, tela = 1, fz = 1;
    var est = '', fase = '', estAntes = '', t = 0, tAnt = -1;
    var acertou = false, regenAntes = false;
    var alvoX = 0, alvoY = 0, alvoZ = 0, massaX = 0, massaZ = 0;
    var onda = { viva: false, externa: false, x: 0, z: 0, lado: 1, andou: 0, resto: 0, passos: 0 };
    var corpoU = { aceso: { value: 0 }, aro: { value: AJUSTE.aroCorpo } };
    var vestidos = [];

    // ---------- corpo: volume e recorte ----------
    function vestirMaterial(m) {
      if (!m || m.__sethAro) return;
      if (!(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
      var antes = m.onBeforeCompile;
      var tinhaChave = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey');
      var chaveFn = m.customProgramCacheKey;
      var chave = 'seth-aro|' + (chaveFn ? chaveFn.call(m) : '');
      m.__sethAro = true;
      m.onBeforeCompile = function (sh, renderer) {
        if (antes) antes.call(m, sh, renderer);
        var fs = sh.fragmentShader;
        if (fs.indexOf('#include <normal_fragment_begin>') < 0 ||
            fs.indexOf('#include <dithering_fragment>') < 0) return;
        sh.uniforms.uSethAceso = corpoU.aceso;
        sh.uniforms.uSethAro = corpoU.aro;
        sh.fragmentShader = 'uniform float uSethAceso;\nuniform float uSethAro;\n' +
          fs.replace('#include <dithering_fragment>', CORPO_TRECHO);
      };
      m.customProgramCacheKey = function () { return chave; };
      m.needsUpdate = true;
      vestidos.push({ m: m, antes: antes, tinhaChave: tinhaChave, chaveFn: chaveFn });
    }

    function vestir(raiz) {
      if (!raiz || AJUSTE.aroCorpo <= 0) return;
      raiz.traverse(function (o) {
        if (!o.isMesh || !o.material) return;
        if (Array.isArray(o.material)) o.material.forEach(vestirMaterial);
        else vestirMaterial(o.material);
      });
    }

    function despir() {
      vestidos.forEach(function (v) {
        v.m.onBeforeCompile = v.antes;
        if (v.tinhaChave) v.m.customProgramCacheKey = v.chaveFn;
        else delete v.m.customProgramCacheKey;
        delete v.m.__sethAro;
        v.m.needsUpdate = true;
      });
      vestidos.length = 0;
    }

    // ---------- âncoras ----------
    function acharOsso(raiz, regra) {
      var achado = null;
      if (!raiz || !regra) return null;
      raiz.traverse(function (o) {
        if (!achado && o.isBone && regra.test(o.name)) achado = o;
      });
      return achado;
    }

    function ligar(raiz, de, ate) {
      for (var j = de; j < ate; j++) {
        var m = MAPA_OSSOS[j];
        var dado = j < 6 && op.ossos ? op.ossos[NOMES_ANCORA[j]] : null;
        anc[j].osso = dado || acharOsso(raiz, m[0]) || acharOsso(raiz, m[1]);
        anc[j].nova = true;
      }
    }

    function lerAncora(j) {
      var a = anc[j], rival = j >= 6, raiz = rival ? raizO : raizS, x, y, z;
      if (a.osso) {
        a.osso.getWorldPosition(tmp);
        x = tmp.x; y = tmp.y; z = tmp.z;
      } else if (raiz) {
        raiz.getWorldPosition(tmp);
        x = tmp.x + MAPA_OSSOS[j][2] * (rival ? -lado : lado);
        y = tmp.y + MAPA_OSSOS[j][3];
        z = tmp.z;
      } else {
        x = S.x + lado * 1.2; y = chao + MAPA_OSSOS[j][3]; z = S.z;
      }
      a.dx = x - a.x; a.dy = y - a.y; a.dz = z - a.z;
      // teleporte de round não vira rastro
      if (a.nova || Math.abs(a.dx) + Math.abs(a.dy) + Math.abs(a.dz) > 1.6) a.dx = a.dy = a.dz = 0;
      a.x = x; a.y = y; a.z = z; a.nova = false;
    }

    // ---------- peças de efeito ----------
    function qtd(n) { return Math.max(1, Math.round(n * dens)); }

    function jorra(id, taxa, dt) {
      acum[id] += taxa * dens * dt;
      var n = Math.floor(acum[id]);
      acum[id] -= n;
      return n > 3 ? 3 : n;
    }

    function cruzou(m) { return tAnt < m && t >= m; }

    // giro para a ponta da chama apontar em (dx, dy)
    function apontar(dx, dy) { return Math.atan2(-dx * tela, dy); }

    function tremer(forca, seg) {
      if (op.tremer && AJUSTE.tremor > 0) op.tremer(forca * AJUSTE.tremor, seg);
    }

    function chama(x, y, z, larg, alt, dur, calor) {
      var n = F.nova();
      F.x[n] = x; F.y[n] = y; F.z[n] = z;
      F.larg[n] = larg * AJUSTE.tamanho;
      F.alt[n] = alt * AJUSTE.tamanho;
      F.dur[n] = dur;
      F.calor[n] = calor;
      F.tipo[n] = CHAMA;
      return n;
    }

    function brasas(x, y, z, n, espalha, forca) {
      for (var j = 0; j < n; j++) {
        var b = chama(x + entre(-espalha, espalha), y + entre(-espalha, espalha) * 0.5, z,
          entre(0.016, 0.030), entre(0.06, 0.10), entre(0.40, 0.80), 1);
        F.vx[b] = entre(-1, 1) * forca;
        F.vy[b] = entre(0.5, 1.4) * forca;
        F.arr[b] = 1.4;
        F.grav[b] = -0.35;
        F.rot[b] = apontar(F.vx[b] * 0.5, 1);
        F.prof[b] = entre(-0.2, 0.2);
      }
    }

    // Chama presa à mão/pé. A maioria nasce ATRÁS para a mão ler sempre.
    function acesa(id, emissor, tam, taxa, calor, dt) {
      var a = anc[id], n = jorra(emissor, taxa, dt);
      while (n-- > 0) {
        var c = chama(a.x + entre(-0.03, 0.03), a.y - 0.02, a.z, tam * 0.55, tam * entre(1.3, 1.8),
          entre(0.18, 0.30), calor);
        F.vy[c] = 0.35;
        F.segue[c] = id;
        F.prof[c] = Math.random() < 0.3 ? 0.05 : -0.07;
        F.rot[c] = apontar(-a.dx / dt * 0.35 + entre(-0.25, 0.25), 1.2);
      }
    }

    function maos(tam, taxa, calor, dt) {
      acesa(MAO_E, E_MAO_E, tam, taxa, calor, dt);
      acesa(MAO_D, E_MAO_D, tam, taxa, calor, dt);
    }

    // Rastro curto costurado entre o quadro anterior e o atual
    function rastro(id, tam, dur, calor, dt) {
      var a = anc[id];
      var dist = Math.sqrt(a.dx * a.dx + a.dy * a.dy + a.dz * a.dz);
      if (dist < 0.012) return;
      var n = Math.min(4, Math.ceil(dist / 0.11 * dens));
      for (var j = 0; j < n; j++) {
        var f = (j + Math.random()) / n;
        var c = chama(a.x - a.dx * (1 - f), a.y - a.dy * (1 - f), a.z,
          tam * 0.6, tam * entre(1.4, 1.9), dur * (0.7 + 0.5 * f), calor);
        F.rot[c] = apontar(-a.dx, -a.dy + 0.02) + entre(-0.25, 0.25);
        F.vx[c] = a.dx / dt * 0.06;
        F.vy[c] = a.dy / dt * 0.06 + 0.2;
        F.prof[c] = -0.05;
      }
    }

    function corte(tipo, x, y, z, tam, giro, desce, dur, calor, prof) {
      var n = F.nova(), esp = lado * tela;
      tam *= AJUSTE.tamanho;
      F.tipo[n] = tipo;
      F.x[n] = x; F.y[n] = y; F.z[n] = z;
      F.larg[n] = tam * esp;
      F.alt[n] = tam * 2 * (desce ? -1 : 1);
      F.rot[n] = giro * esp;
      F.dur[n] = dur;
      F.calor[n] = calor;
      F.cresce[n] = 0.12;
      F.prof[n] = prof === undefined ? 0.22 : prof;
    }

    function estouro(x, y, z, forca, prof) {
      var n = F.nova(), j, q;
      F.tipo[n] = ESTOURO;
      F.x[n] = x; F.y[n] = y; F.z[n] = z;
      F.larg[n] = 0.55 * forca * AJUSTE.tamanho;
      F.alt[n] = 1.10 * forca * AJUSTE.tamanho;
      F.dur[n] = 0.16 + 0.08 * forca;
      F.cresce[n] = 0.5;
      F.calor[n] = 0.9;
      F.rot[n] = entre(-0.6, 0.6);
      F.prof[n] = prof;
      q = qtd(4 + 4 * forca);
      for (j = 0; j < q; j++) {
        var ang = (j + Math.random()) / q * 6.2832, vel = entre(2.0, 3.6) * forca;
        var ca = Math.cos(ang), sa = Math.sin(ang), tam = entre(0.16, 0.30) * forca;
        var c = chama(x + ca * 0.1 * forca, y + sa * 0.1 * forca, z, tam * 0.5, tam * 1.7, entre(0.20, 0.34), 0.75);
        F.vx[c] = ca * vel;
        F.vy[c] = sa * vel;
        F.arr[c] = 4.5;
        F.rot[c] = apontar(ca, sa);
        F.prof[c] = prof * 0.6;
      }
      brasas(x, y, z, qtd(3 + 3 * forca), 0.12 * forca, 1.2 * forca);
    }

    function marcaChao(tipo, x, z, tam, dur, calor) {
      var n = G.nova();
      G.tipo[n] = tipo;
      G.x[n] = x;
      G.y[n] = chao + (tipo === RACHA ? 0.022 : 0.012);
      G.z[n] = z;
      G.larg[n] = tam;
      G.alt[n] = tam * 1.1;
      G.dur[n] = dur;
      G.calor[n] = calor;
    }

    function labareda(x, z, alt, dur, atraso, calor) {
      var c = chama(x, chao - 0.03, z, alt * 0.42, alt, dur, calor);
      F.vy[c] = 0.12;
      F.idade[c] = -atraso;
      F.rot[c] = entre(-0.18, 0.18);
      return c;
    }

    function rachar(x, z, forca) {
      marcaChao(MANCHA, x, z, 0.95 * forca, 0.9, 0);
      marcaChao(RACHA, x, z, 1.05 * forca, 0.85, 1);
      var n = qtd(7 * forca);
      for (var j = 0; j < n; j++) {
        var dx = ((j + Math.random()) / n * 2 - 1) * 0.8 * forca;
        var longe = Math.abs(dx) / (0.8 * forca);
        labareda(x + dx, z - fz * entre(0.05, 0.4), entre(0.45, 0.9) * forca * (1 - longe * 0.55),
          entre(0.26, 0.42), Math.abs(dx) * 0.12, 0.85);
      }
      brasas(x, chao + 0.1, z, qtd(5 * forca), 0.4 * forca, 1.5 * forca);
    }

    // Fogo espalhando pelo piso para os dois lados
    function alastrar(x, z, alcance, alt, n) {
      n = qtd(n);
      for (var j = 0; j < n; j++) {
        var dist = 0.2 + alcance * Math.random();
        labareda(x + (j % 2 ? 1 : -1) * dist, z - fz * entre(0.1, 0.7),
          alt * (1 - 0.6 * dist / (alcance + 0.2)) * entre(0.8, 1.2), entre(0.28, 0.46), dist * 0.13, 0.7);
      }
    }

    function olhos(dt) {
      var a = anc[CABECA], n = jorra(E_OLHO, 42, dt);
      while (n-- > 0) {
        var c = chama(a.x + lado * AJUSTE.olhoFrente, a.y + AJUSTE.olhoAltura, a.z, 0.022, entre(0.09, 0.14), 0.10, 1);
        F.rot[c] = apontar(-lado, 0.15);
        F.segue[c] = CABECA;
        F.prof[c] = 0.14;
      }
    }

    // Rastro do corpo em disparada: sempre atrás dele, abaixo do rosto
    function disparada(dt, forca) {
      var n = jorra(E_CORPO, 62 * forca, dt);
      while (n-- > 0) {
        var c = chama(S.x - lado * entre(0.12, 0.34), S.y + entre(-0.65, 0.38), S.z,
          entre(0.13, 0.20) * forca, entre(0.45, 0.72) * forca, entre(0.14, 0.21), 0.55);
        F.rot[c] = apontar(-lado, entre(0.05, 0.5));
        F.vx[c] = lado * 0.8;
        F.prof[c] = -0.28;
      }
      olhos(dt);
    }

    // Labareda baixa em volta dele; as da frente são sempre pequenas
    function fogoAoRedor(dt, taxa, raio, alt) {
      var n = jorra(E_CHAO, taxa, dt);
      while (n-- > 0) {
        var frente = Math.random() < 0.2;
        labareda(S.x + entre(-raio, raio), S.z + fz * (frente ? 0.3 : -entre(0.15, 0.7)),
          (frente ? 0.35 : 1) * alt * entre(0.6, 1.1), entre(0.3, 0.5), 0, 0.6);
      }
    }

    function brasasSubindo(dt, taxa, raio) {
      var n = jorra(E_BRASA, taxa, dt);
      while (n-- > 0) {
        var c = chama(S.x + entre(-raio, raio), chao + entre(0.05, 0.7), S.z, entre(0.016, 0.028),
          entre(0.06, 0.10), entre(0.7, 1.2), 1);
        F.vy[c] = entre(0.5, 1.0);
        F.vx[c] = entre(-0.15, 0.15);
        F.prof[c] = -entre(0.05, 0.4);
      }
    }

    function pisada(id) {
      var a = anc[id];
      if (a.dy < -0.002) a.desceu = true;
      else if (a.desceu && a.dy > -0.0006 && a.y - chao < 0.22) {
        a.desceu = false;
        brasas(a.x, chao + 0.04, a.z, est === 'correr' ? 3 : 1, 0.06, 0.6);
        if (est === 'correr') labareda(a.x - lado * 0.05, a.z - fz * 0.05, 0.20, 0.18, 0, 0.5);
      }
    }

    function mirar() {
      var dist = (O.x - S.x) * lado;
      if (raizO && dist > -0.2 && dist < 2.0) {
        alvoX = O.x; alvoY = O.y + 0.28; alvoZ = O.z;
      } else {
        alvoX = S.x + lado * 0.8; alvoY = S.y + 0.25; alvoZ = S.z;
      }
    }

    function corteEmSerie(n, tam, dur) {
      var p = PADRAO_CORTES[n % PADRAO_CORTES.length];
      mirar();
      corte(GARRA, alvoX + p[2], alvoY + p[3], alvoZ, tam, p[0], p[1], dur, 0.9);
      brasas(alvoX, alvoY, alvoZ, qtd(2), 0.15, 1.3);
    }

    // ---------- Crimson Wave ----------
    function iniciarOnda(x) {
      onda.viva = true;
      onda.externa = false;
      onda.x = x;
      onda.z = S.z;
      onda.lado = lado;
      onda.andou = 0;
      onda.resto = 0;
      onda.passos = 0;
    }

    function moverOnda(dt, q) {
      var mov;
      if (typeof q.ondaX === 'number') {
        if (!onda.viva) iniciarOnda(q.ondaX);
        onda.externa = true;
        mov = q.ondaX - onda.x;
      } else if (!onda.viva) {
        return;
      } else if (onda.externa) {
        onda.viva = false; // o jogo encerrou a onda
        return;
      } else {
        mov = onda.lado * 6.4 * dt;
      }
      onda.x += mov;
      onda.andou += Math.abs(mov);
      onda.resto = Math.min(onda.resto + Math.abs(mov), 0.7);
      while (onda.resto > 0.17) {
        onda.resto -= 0.17;
        onda.passos++;
        var x = onda.x - onda.lado * onda.resto;
        var alt = 1.08 + Math.sin(onda.andou * 3.1) * 0.16;
        // crista alta, curvada para a frente, correndo junto
        var c = labareda(x - onda.lado * entre(0, 0.15), onda.z, alt * entre(0.85, 1.1), entre(0.26, 0.36), 0, 0.85);
        F.vx[c] = onda.lado * 4.6;
        F.arr[c] = 2.2;
        F.rot[c] = apontar(onda.lado * 0.45, 1);
        F.prof[c] = onda.passos % 2 ? 0.16 : -0.16;
        // chamas raspando o piso no caminho
        labareda(x, onda.z + fz * entre(-0.35, 0.2), entre(0.25, 0.42), entre(0.24, 0.34), 0.03, 0.55);
        if (onda.passos % 3 === 0) {
          marcaChao(MANCHA, x, onda.z, 0.45, 0.5, 0);
          brasas(x, chao + 0.4, onda.z, 1, 0.2, 1.1);
        }
      }
      if (!onda.externa && onda.andou >= SETH.especiais.crimsonWave.reach) onda.viva = false;
    }

    // ---------- Crimson Catastrophe ----------
    function massa(dt, raio) {
      var n = jorra(E_MASSA, 44, dt), cy = chao + 2.35, w = 4.2;
      while (n-- > 0) {
        var ang = Math.random() * 6.2832, j = 0.3 + 0.7 * Math.sqrt(Math.random());
        // contorno torto que muda o tempo todo: nunca lê como esfera
        var r = raio * j * (1 + 0.20 * Math.sin(ang * 3 + t * 2.3) + 0.10 * Math.sin(ang * 5 - t * 3.1));
        var ox = Math.cos(ang) * r * 1.15, oy = Math.sin(ang) * r * 0.8, tam = raio * entre(0.34, 0.64);
        var c = chama(massaX + ox, cy + oy, massaZ, tam * 0.55, tam * 1.5, entre(0.34, 0.54), 1 - 0.6 * j);
        F.vx[c] = -Math.sin(ang) * r * w * 1.15 - ox * 1.3;
        F.vy[c] = Math.cos(ang) * r * w * 0.8 - oy * 1.3;
        F.arr[c] = 1.5;
        F.rot[c] = apontar(F.vx[c], F.vy[c]);
        F.giro[c] = w * 0.7 * tela;
        F.prof[c] = Math.random() < 0.18 ? 0.35 : -entre(0.3, 0.9);
      }
    }

    function arenaEmChamas(dt, taxa) {
      var n = jorra(E_CHAO, taxa, dt);
      while (n-- > 0) {
        labareda(massaX + entre(-4.5, 4.5), massaZ - fz * entre(0.35, 1.2), entre(0.35, 0.75), entre(0.32, 0.5), 0, 0.6);
      }
    }

    // ---------- leitura dos estados ----------
    function desenharBasico(nome, dt) {
      var d = SETH.basicos[nome], v = DESENHO_BASICO[nome];
      var ini = d.a0 * d.dur, fim = d.a1 * d.dur;
      var emissor = v.anc; // âncoras 0 a 3 = emissores 0 a 3
      if (t < ini) {
        acesa(v.anc, emissor, v.tam * (0.5 + 0.5 * t / ini), 26, 0.7, dt);
      } else if (t <= fim) {
        acesa(v.anc, emissor, v.tam, 30, 0.95, dt);
        rastro(v.anc, v.tam, v.dur, 0.85, dt);
        if (v.duasMaos) rastro(MAO_E, v.tam * 0.9, v.dur, 0.8, dt);
        if (v.raspa) {
          labareda(anc[v.anc].x, anc[v.anc].z - fz * 0.05, entre(0.20, 0.32), 0.18, 0, 0.7);
        }
      } else {
        acesa(v.anc, emissor, v.tam * 0.5, 10, 0.4, dt);
      }
      if (v.corte && cruzou(ini + 0.015)) {
        corte(v.corte[0], S.x + lado * d.reach * 0.6, S.y + v.corte[4], S.z, v.corte[1], v.corte[2], v.corte[3],
          v.dur + 0.06, 0.9);
      }
      if (v.raspa && cruzou(ini)) marcaChao(MANCHA, S.x + lado * 0.6, S.z, 0.55, 0.35, 0);
      if (v.racha && cruzou(v.racha * d.dur)) {
        rachar(S.x + lado * 0.78, S.z, 0.85);
        tremer(0.35, 0.14);
      }
    }

    function desenharEntrada(dt) {
      var n, c, mao;
      if (t < 0.85) {
        n = jorra(E_CORPO, 50, dt);
        while (n-- > 0) {
          c = chama(S.x + entre(-0.28, 0.28), S.y + entre(-0.6, 0.25), S.z, entre(0.15, 0.24), entre(0.7, 1.1),
            entre(0.20, 0.30), 0.65);
          F.vy[c] = 1.3;
          F.segue[c] = QUADRIL;
          F.prof[c] = -0.26;
        }
        acesa(PE_E, E_PE_E, 0.26, 22, 0.9, dt);
        acesa(PE_D, E_PE_D, 0.26, 22, 0.9, dt);
        maos(0.20, 20, 0.8, dt);
        return;
      }
      if (cruzou(0.85)) {
        rachar(S.x, S.z, 1.35);
        estouro(S.x, chao + 0.2, S.z, 1.5, -0.35); // clarão vinho atrás, rosto livre
        alastrar(S.x, S.z, 1.9, 0.85, 16);
        tremer(0.8, 0.28);
      }
      if (t < 2.30) {
        mao = anc[MAO_E].y < anc[MAO_D].y ? MAO_E : MAO_D; // a mão que está no chão
        acesa(mao, mao, t < 1.05 ? 0.30 : 0.22, 28, 0.95, dt);
        fogoAoRedor(dt, 20 - 11 * (t - 0.85) / 1.45, 1.25, 0.6);
      } else if (t < 3.7) {
        brasasSubindo(dt, 13, 0.75);
        maos(0.11, 9, 0.7, dt);
      }
      if (cruzou(3.7)) {
        brasas(anc[MAO_E].x, anc[MAO_E].y, anc[MAO_E].z, qtd(4), 0.05, 0.9);
        brasas(anc[MAO_D].x, anc[MAO_D].y, anc[MAO_D].z, qtd(4), 0.05, 0.9);
      }
      if (t >= 3.7) maos(0.22, 26, 0.95, dt);
    }

    function desenharAgarrao(dt) {
      if (t < 2.05) {
        var p = anc[R_PESCOCO];
        var dE = Math.abs(anc[MAO_E].x - p.x) + Math.abs(anc[MAO_E].y - p.y);
        var dD = Math.abs(anc[MAO_D].x - p.x) + Math.abs(anc[MAO_D].y - p.y);
        var mao = dE < dD ? MAO_E : MAO_D;
        acesa(mao, mao, 0.20, 26, 0.9, dt);
        if (t > 0.35) {
          var n = jorra(E_BRASA, 9, dt);
          while (n-- > 0) brasas(p.x, p.y, p.z, 1, 0.08, 0.7);
        }
      }
      if (cruzou(2.05)) {
        rachar(O.x, O.z, 1.15);
        estouro(O.x, chao + 0.25, O.z, 1.25, -0.3);
        alastrar(O.x, O.z, 1.2, 0.6, 8);
        tremer(0.6, 0.2);
      }
      if (t >= 2.05) maos(0.12, 10, 0.6, dt);
    }

    function desenharManaBlock(dt) {
      var d = SETH.especiais.manaBlock, ini = d.spawnU * d.dur, fim = d.a1 * d.dur;
      if (t < ini) {
        acesa(MAO_D, E_MAO_D, 0.12 + 0.24 * t / ini, 36, 0.95, dt);
      } else if (t < fim) {
        acesa(MAO_D, E_MAO_D, 0.36, 36, 1, dt);
        rastro(MAO_D, 0.26, 0.16, 0.8, dt);
        var n = jorra(E_CORPO, 16, dt);
        while (n-- > 0) {
          labareda(S.x - lado * entre(0.1, 0.35), S.z - fz * 0.12, entre(0.22, 0.38), 0.2, 0, 0.5);
        }
      } else {
        acesa(MAO_D, E_MAO_D, 0.12, 10, 0.5, dt);
      }
      if (cruzou(ini)) {
        marcaChao(MANCHA, S.x, S.z, 0.55, 0.4, 0);
        brasas(anc[MAO_D].x, anc[MAO_D].y, anc[MAO_D].z, qtd(5), 0.06, 1.2);
      }
    }

    function desenharCrimsonWave(dt, q) {
      var d = SETH.especiais.crimsonWave, ini = d.spawnU * d.dur;
      if (t < ini) {
        maos(0.14 + 0.16 * t / ini, 26, 0.9, dt);
        fogoAoRedor(dt, 14, 0.6, 0.35);
      } else {
        maos(0.14, 12, 0.6, dt);
      }
      if (cruzou(ini)) {
        rachar(S.x + lado * 0.55, S.z, 0.8);
        tremer(0.4, 0.16);
        if (!onda.viva && typeof q.ondaX !== 'number') iniciarOnda(S.x + lado * 0.6);
      }
    }

    function desenharBeastClaws(dt) {
      var d = SETH.especiais.beastClaws, j;
      if (t < d.a0 * d.dur) {
        if (t >= d.spawnU * d.dur * 0.5) disparada(dt, 0.9);
        maos(0.22, 26, 0.9, dt);
        return;
      }
      if (t < d.a1 * d.dur) {
        maos(0.22, 22, 0.95, dt);
        rastro(MAO_D, 0.20, 0.12, 0.8, dt);
        rastro(MAO_E, 0.20, 0.12, 0.8, dt);
      } else {
        maos(0.12, 9, 0.5, dt);
      }
      for (j = 0; j < 7; j++) {
        if (cruzou((0.30 + j * 0.09) * d.dur)) corteEmSerie(j, 0.58 + j * 0.03, 0.17);
      }
      if (cruzou(0.90 * d.dur)) {
        mirar();
        if (acertou) {
          estouro(alvoX, alvoY, alvoZ, 1.5, 0.2);
          rachar(alvoX, alvoZ, 0.8);
          tremer(0.6, 0.2);
        } else {
          brasas(alvoX, alvoY, alvoZ, qtd(6), 0.2, 1.4);
        }
      }
    }

    function desenharCatastrophe(dt) {
      var j;
      if (fase === 'dash') {
        maos(0.18 + 0.4 * t, 34, 1, dt);
        fogoAoRedor(dt, 18, 0.8, 0.5);
        return;
      }
      if (fase === 'recover') {
        maos(0.12, 9, 0.5, dt);
        return;
      }
      if (cruzou(0)) { massaX = O.x; massaZ = O.z; }
      if (t < 2.30) {
        var g = Math.min(1, t / 1.1);
        massa(dt, 0.45 + 1.15 * g * g * (3 - 2 * g));
        arenaEmChamas(dt, 8 + 16 * g);
        maos(0.26, 18, 1, dt);
        for (j = 0; j < 6; j++) {
          if (cruzou(0.95 + j * 0.21)) {
            var p = PADRAO_CORTES[j];
            corte(GARRA, massaX + p[2] * 6, chao + 2.1 + p[3] * 3, massaZ, 1.05, p[0], p[1], 0.24, 1, 0.4);
          }
        }
      }
      if (cruzou(2.30)) {
        estouro(massaX, chao + 1.5, massaZ, 2.6, 0.1);
        rachar(massaX, massaZ, 1.7);
        alastrar(massaX, massaZ, 4.4, 1.0, 22);
        tremer(1, 0.45);
      }
      if (t >= 2.30) brasasSubindo(dt, 8, 1.4); // lutadores livres para ler a queda
    }

    function desenharBeastsRevenge(dt) {
      var j, cortes = AJUSTE.beastsRevengeCortes, fim = AJUSTE.beastsRevengeFinal;
      if (fase === 'dash') {
        if (cruzou(0)) marcaChao(MANCHA, S.x, S.z, 0.8, 0.45, 0);
        disparada(dt, 1.15);
        maos(0.26, 26, 1, dt);
        return;
      }
      if (fase === 'recover') {
        maos(0.12, 9, 0.5, dt);
        return;
      }
      var ultimo = cortes[cortes.length - 1];
      if (t < ultimo + 0.1) {
        maos(0.24, 22, 0.95, dt);
        rastro(MAO_D, 0.22, 0.12, 0.85, dt);
        rastro(MAO_E, 0.22, 0.12, 0.85, dt);
      } else if (t < fim) {
        // respiro antes do golpe final: a garra carrega
        acesa(MAO_D, E_MAO_D, 0.26 + 0.18 * (t - ultimo) / (fim - ultimo), 36, 1, dt);
        olhos(dt);
      } else {
        brasasSubindo(dt, 7, 0.9);
      }
      for (j = 0; j < cortes.length; j++) {
        if (cruzou(cortes[j])) {
          corteEmSerie(j, 0.62 + j * 0.035, 0.17);
          if (j % 3 === 2) estouro(alvoX, alvoY, alvoZ, 0.6, 0.15);
        }
      }
      if (cruzou(fim)) {
        mirar();
        corte(GARRA, alvoX, chao + 1.05, alvoZ, 1.25, 0.12, true, 0.28, 1);
        rachar(alvoX, alvoZ, 1.6);
        estouro(alvoX, chao + 0.5, alvoZ, 1.8, -0.2);
        alastrar(alvoX, alvoZ, 2.2, 0.9, 14);
        tremer(1, 0.4);
      }
    }

    function desenharVitoria(dt) {
      var ap = AJUSTE.vitoriaApaga;
      if (t < ap) {
        maos(0.24 * (1 - 0.6 * Math.max(0, (t - ap + 0.5) / 0.5)), 22, 0.9, dt);
      }
      if (cruzou(ap)) {
        brasas(anc[MAO_E].x, anc[MAO_E].y, anc[MAO_E].z, qtd(5), 0.04, 0.9);
        brasas(anc[MAO_D].x, anc[MAO_D].y, anc[MAO_D].z, qtd(5), 0.04, 0.9);
      }
      if (t > ap) brasasSubindo(dt, 7, 0.8);
    }

    function desenharEstado(dt, q) {
      switch (est) {
        case 'leve': case 'medio': case 'pesado':
        case 'baixo': case 'aereo': case 'chute':
          desenharBasico(est, dt); break;
        case 'dash':
          if (cruzou(0)) {
            marcaChao(MANCHA, S.x, S.z, 0.6, 0.35, 0);
            brasas(S.x - lado * 0.1, chao + 0.08, S.z, qtd(4), 0.12, 1.1);
          }
          disparada(dt, 1);
          maos(0.16, 14, 0.8, dt);
          break;
        case 'andar': case 'andarTras': case 'correr':
          pisada(PE_E); pisada(PE_D);
          maos(0.10, 8, 0.65, dt);
          break;
        case 'pular':
          if (cruzou(0)) {
            marcaChao(MANCHA, S.x, S.z, 0.45, 0.3, 0);
            brasas(S.x, chao + 0.06, S.z, qtd(4), 0.18, 0.9);
          }
          maos(0.11, 9, 0.7, dt);
          break;
        case 'defender':
          maos(0.16, 15, 0.8, dt); break;
        case 'apanhar': case 'apanharForte':
          if (cruzou(0)) brasas(S.x, S.y + 0.25, S.z, qtd(est === 'apanharForte' ? 6 : 3), 0.15, 1);
          maos(0.07, 4, 0.3, dt);
          break;
        case 'agarrao': desenharAgarrao(dt); break;
        case 'manaBlock': desenharManaBlock(dt); break;
        case 'crimsonWave': desenharCrimsonWave(dt, q); break;
        case 'beastClaws': desenharBeastClaws(dt); break;
        case 'crimsonCatastrophe': desenharCatastrophe(dt); break;
        case 'beastsRevenge': desenharBeastsRevenge(dt); break;
        case 'entrada': desenharEntrada(dt); break;
        case 'vitoria': desenharVitoria(dt); break;
        case 'ko': case 'arremessado': break; // chama apagada
        default: maos(0.10, 8, 0.65, dt);     // idle, guarda, olhar
      }
    }

    // Mana bloqueada: chamas escuras, abafadas, escorrendo para BAIXO
    function desenharBloqueio(dt) {
      var n = jorra(E_BLOQ, 13, dt);
      while (n-- > 0) {
        var id = Math.random() < 0.4 ? R_MAO_E : Math.random() < 0.67 ? R_MAO_D : R_QUADRIL;
        var a = anc[id], tam = entre(0.13, 0.22);
        var c = chama(a.x + entre(-0.06, 0.06), a.y + (id === R_QUADRIL ? 0.3 : 0), a.z,
          tam * 0.5, tam * 1.6, entre(0.3, 0.45), 0.12);
        F.rot[c] = Math.PI + entre(-0.2, 0.2);
        F.vy[c] = -0.5;
        F.segue[c] = id;
        F.prof[c] = 0.12;
      }
    }

    // Passiva: brasas de fora voltando para o corpo dele
    function desenharRegeneracao(dt) {
      var n = jorra(E_REGEN, 7, dt);
      while (n-- > 0) {
        var dx = (Math.random() < 0.5 ? -1 : 1) * entre(0.28, 0.45), dy = entre(-0.55, 0.05);
        var c = chama(S.x + dx, S.y + dy, S.z, 0.030, 0.11, entre(0.5, 0.7), 0.9);
        F.vx[c] = -dx * 1.5;
        F.vy[c] = 0.55;
        F.segue[c] = QUADRIL;
        F.prof[c] = -0.05;
        F.rot[c] = apontar(-dx, 0.6);
      }
    }

    function duracao(e, f) {
      var d = SETH.basicos[e] || SETH.especiais[e];
      if (d) return d.dur;
      d = SETH.ultimates[e];
      if (d) return f === 'dash' ? d.dashDur : f === 'recover' ? d.recoverDur : d.cineDur;
      if (e === 'entrada') return SETH.entrada.dur;
      if (e === 'agarrao') return SETH.agarrao.dur;
      if (e === 'dash') return SETH.dash.durBase / SETH.velocidade;
      return 1;
    }

    function passo(dt, q) {
      if (!(dt > 0) || !q || !q.raiz) return; // hitstop: tudo congelado
      dt = Math.min(dt, 0.05);

      // alivia sozinho se o aparelho engasgar
      folga = dt > 0.036 ? Math.max(0.5, folga - 0.015) : Math.min(1, folga + 0.002);
      dens = baseDens * AJUSTE.densidade * folga;
      material.uniforms.uNucleo.value = AJUSTE.nucleo;
      material.uniforms.uContorno.value = AJUSTE.contorno;
      corpoU.aro.value = AJUSTE.aroCorpo;

      if (q.raiz !== raizS) {
        despir();
        raizS = q.raiz;
        ligar(raizS, 0, 6);
        vestir(raizS);
      }
      if ((q.oponente || null) !== raizO) {
        raizO = q.oponente || null;
        ligar(raizO, 6, 10);
      }
      lado = q.lado < 0 ? -1 : 1;
      // quadril primeiro: serve de base quando não há oponente
      lerAncora(QUADRIL);
      for (var j = 0; j < 10; j++) if (j !== QUADRIL) lerAncora(j);

      var m = op.camera.matrixWorld.elements;
      tela = m[0] >= 0 ? 1 : -1;
      fz = m[14] >= S.z ? 1 : -1;

      // estado e tempo sempre mandados pelo jogo
      var e = q.estado || 'idle', f = SETH.ultimates[e] ? (q.fase || 'cine') : '';
      var tNovo = typeof q.t === 'number' ? q.t
        : typeof q.u === 'number' ? q.u * duracao(e, f) : null;
      if (e !== est || f !== fase || (tNovo !== null && tNovo < t - 0.02)) {
        estAntes = est;
        est = e; fase = f;
        tAnt = -1;
        t = tNovo === null ? 0 : tNovo;
        acertou = false;
        if ((estAntes === 'pular' || estAntes === 'aereo') && est !== estAntes && S.y - chao < 1.25) {
          marcaChao(MANCHA, S.x, S.z, 0.55, 0.35, 0); // peso da aterrissagem
          brasas(S.x, chao + 0.06, S.z, qtd(5), 0.22, 0.9);
        }
      } else {
        t = tNovo === null ? t + dt : tNovo;
      }
      if (q.acertou) acertou = true;

      desenharEstado(dt, q);
      moverOnda(dt, q);
      if (q.bloqueado && raizO) desenharBloqueio(dt);
      if (q.regenerando) {
        if (!regenAntes) brasas(S.x, S.y + 0.1, S.z, qtd(7), 0.25, 0.8);
        desenharRegeneracao(dt);
      }
      regenAntes = !!q.regenerando;

      var luz = LUZ_CORPO[est];
      if (luz === undefined) luz = 0.15;
      corpoU.aceso.value += (luz - corpoU.aceso.value) * Math.min(1, dt * 10);

      G.avancar(dt, anc);
      F.avancar(dt, anc);
      tAnt = t;
    }

    // Qualquer erro desliga só a camada; a luta continua.
    function seguro(fn) {
      if (falhou) return false;
      try {
        fn();
        return true;
      } catch (erro) {
        falhou = true;
        grupo.visible = false;
        try { despir(); } catch (e2) { /* nada a fazer */ }
        if (global.console) console.warn('[Seth] camada visual desligada:', erro);
        return false;
      }
    }

    function limpar() {
      F.limpar();
      G.limpar();
      onda.viva = false;
      onda.externa = false;
      est = ''; fase = ''; estAntes = '';
      t = 0; tAnt = -1;
      acertou = false; regenAntes = false;
      for (var j = 0; j < N_EMISSORES; j++) acum[j] = 0;
      for (j = 0; j < 10; j++) { anc[j].nova = true; anc[j].desceu = false; }
      corpoU.aceso.value = 0;
    }

    return {
      ativa: function () { return !falhou; },

      atualizar: function (dt, quadro) {
        return seguro(function () { passo(dt, quadro); });
      },

      // Chamar só quando o JOGO confirmar o acerto.
      impacto: function (golpe, x, y, z) {
        return seguro(function () {
          var d = SETH.basicos[golpe] || SETH.especiais[golpe] || SETH.ultimates[golpe];
          var serie = golpe === 'beastClaws' || !!SETH.ultimates[golpe];
          var forca = serie ? 0.65 : Math.min(1.4, 0.45 + (d ? d.dmg : 50) / 150);
          acertou = true;
          if (x === undefined) { x = O.x; y = O.y + 0.28; z = O.z; }
          estouro(x, y, z, forca, 0.22);
          if (golpe === 'manaBlock') {
            var n = qtd(8);
            for (var j = 0; j < n; j++) {
              var c = chama(x + entre(-0.25, 0.25), y + entre(-0.1, 0.4), z, 0.11, 0.42, entre(0.35, 0.55), 0.15);
              F.rot[c] = Math.PI + entre(-0.25, 0.25);
              F.vy[c] = -0.9;
              F.prof[c] = 0.15;
              F.idade[c] = -0.08;
            }
          }
          if (!serie && forca > 1) tremer(forca * 0.35, 0.14);
        });
      },

      defendeu: function (x, y, z) {
        return seguro(function () {
          if (x === undefined) { x = S.x + lado * 0.4; y = S.y + 0.3; z = S.z; }
          estouro(x, y, z, 0.55, 0.2);
        });
      },

      // Só poeira de chamas. A ANIMAÇÃO de nocaute é do jogo.
      queda: function (x, z, forca) {
        return seguro(function () {
          forca = forca || 1;
          if (x === undefined) { x = O.x; z = O.z; }
          marcaChao(MANCHA, x, z || 0, 0.8 * forca, 0.6, 0);
          alastrar(x, z || 0, 0.8 * forca, 0.4 * forca, 7);
          brasas(x, chao + 0.08, z || 0, qtd(6), 0.35, 1);
          tremer(0.4 * forca, 0.15);
        });
      },

      cancelarOnda: function () { onda.viva = false; onda.externa = false; },

      limpar: limpar,

      descartar: function () {
        limpar();
        despir();
        if (grupo.parent) grupo.parent.remove(grupo);
        F.geo.dispose();
        G.geo.dispose();
        material.dispose();
        textura.dispose();
        falhou = true;
      }
    };
  }

  SETH.visual = { ajuste: AJUSTE, criar: criar };

  global.SETH_ANIMACOES_EFEITOS = SETH;
  if (typeof module !== 'undefined' && module.exports) module.exports = SETH;
})(typeof window !== 'undefined' ? window : globalThis);
