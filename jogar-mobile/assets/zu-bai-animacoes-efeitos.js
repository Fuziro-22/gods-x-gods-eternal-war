// ============================================================
// ZU BAI — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Zu Bai, sem
//    substituir ATK.ReiPorco / SPC.ReiPorco / ULT.ReiPorco /
//    PIG_METEOR_DEF do index. ReiPorco é só o id interno;
//    o nome dele é Zu Bai, nunca só Rei Porco.
// 2) A camada só DESENHA (poeira e migalhas bege, ondas de
//    impacto, rachaduras, anéis de choque, rolamento, banquete
//    caindo do céu, cratera, comida na mão e efeitos da
//    ENTRADA). Quem decide dano, alcance, tempo, cooldown,
//    acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Zu Bai no index SOMENTE
//    com esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com
//    o oponente caindo em animação de nocaute, sem exceção. Se
//    a camada só desenhar a explosão, a integração garante a
//    queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Zu Bai ("Entrada e tudo", Pedro).
//    Ele entra ROLANDO, para ereto e fala; entrada rolando
//    corrigida e aprovada por Pedro em 20/12/2026.
// 7) SEM ARMA NENHUMA, em nenhum momento: Pedro recusou
//    corrente e ancinho e afirmou "Ele não tem arma". Ele
//    luta no peso: barriga, soco, chute, rolamento e o corpo
//    inteiro como golpe. Tigela/coxa só aparecem comendo na
//    passiva/vitória/fim do Royal Feast, nunca como arma.
// 8) Tudo bege de rei comilão: poeira bege, migalhas douradas,
//    rachaduras e anéis de choque bege, banquete real e
//    cratera de poeira bege. Sem copiar chama, vento, lua ou
//    poder de outro lutador, nada genérico.
// 9) Rastros curtos que somem rápido, sem poluir a luta
//    (correção do Zeus). Projéteis nunca travados no ar.
//    Sem pixel art. Sem mudar gameplay, dano, alcance, tempo
//    ou ordem dos golpes.
//
// ------------------------------------------------------------
// CAMADA DE DESENHO (nova): como chamar
//
//   var fx = ZU_BAI_ANIMACOES_EFEITOS.criarCamada({
//     THREE: THREE, scene: scene, camera: camera,
//     chaoY: 0,                 // altura do chão da arena
//     qualidade: 'media',       // 'baixa' | 'media' | 'alta'
//     posProcesso: false,       // true só se a cena passa por composer linear
//     tremor: function (forca, dur) {},   // opcional: tremor do jogo
//     aoMarco: function (golpe, marco) {} // opcional: avisos
//   });
//   // fx === null -> falhou: manter o visual antigo.
//
//   var id = fx.tocar('bellySlam', {
//     pos: raizDoZuBai,         // Object3D ou {x,y,z}, nos PÉS dele
//     alvo: raizDoOponente,     // idem
//     dir: 1,                   // 1 olhando pra direita, -1 esquerda
//     maoD: osso, maoE: osso, peD: osso, // opcionais
//     escala: function () { return escalaAtual; } // opcional (gigante)
//   });
//   fx.contato('bellySlam', { x: x, y: y, z: 0 }, dir); // SÓ no acerto real
//   fx.sincronizar(id, tempoDoGolpe); // opcional: segue o relógio do jogo
//   fx.parar(id);      // golpe interrompido ou fim de estado em loop
//   fx.atualizar(dt);  // 1x por frame, dt em segundos (0 no hitstop)
//   fx.limpar();       // OBRIGATÓRIO na troca de luta/round
//   fx.destruir();     // ao sair da tela de luta
//
// Nomes para tocar():
//   uma vez: entrada, passo, pulo, pouso, dash, dashTras, defesa,
//     apanhar, apanharForte, ko, leve, medio, pesado, baixo, aereo,
//     chute, agarrao, bellySlam, rollingKing, earthShake,
//     royalFeast, pigMeteor, passivaCura
//   em loop (parar com fx.parar): andar, correr, passiva, vitoria
// royalFeast e pigMeteor começam no t=0 da CENA, só se acertar.
// Tigela e coxa só são desenhadas se maoE/maoD forem passados; se
// o jogo já mostra a comida, não passe as mãos.
// ------------------------------------------------------------
//
// Identidade: Zu Bai, o rei porco (panteão chinês), 23º,
// título da galeria exatamente "Zu bai, o rei porco
// (panteão chinês)", 1,50 m, 1.100 HP, lento 0,8x
// provisório no código, bege, sem arma. Come, ri, esmaga:
// ereto de punhos fechados, barriga pra frente, balanço de
// rei bonachão (GUARD_REIPORCO). Rig próprio no afk.ai,
// atlas 4096 limpo; poderes perfeitos segundo Pedro e
// entrada rolando corrigida ("Perfeito" na entrada,
// 20/12/2026): não deformar a pose dele.
// ============================================================
(function (global) {
  'use strict';

  var ZU_BAI = {
    id: 'ReiPorco', // id interno do código; nome visível é Zu Bai
    nome: 'Zu Bai, o rei porco (panteão chinês)',
    tituloGaleria: 'Zu bai, o rei porco (panteão chinês)',
    altura: 1.50,
    hp: 1100,
    velocidade: 0.8, // lento 0,8x provisório no código; multiplicador ainda pendente com Pedro
    cores: {
      fx: 0xc9a86a,        // bege principal (REIPORCO_C)
      claro: 0xd9bd8f,     // bege claro do card/passiva
      nucleo: 0xfff0d0,    // núcleo claro bege-creme (REIPORCO_LIGHT)
      nucleoDash: 0xfff3d6,
      escuro: 0x2b1c0c,    // marrom quase preto (contorno/profundidade do dash)
      dash: 0xc9a86a,      // núcleo do dash bege saturado (REIPORCO_DASH_PAL.core)
      dashProfundo: 0x5a4020,
      dashMedio: 0x8a6a38,
      dashClaro: 0xe8d3a8
    },
    voz: {
      id: 'avocado_v2:jolly_saint', // opção 1 das gordas oficial: gordo cômico grave e bonachão tipo Papai Noel; vel. 90 falas / 100 gritos e dor, nunca mexer no tom
      selecao: 'I am the Pig King, ruler of the Ying Yang Runes! Ha! Come closer, and I will sit on you!',
      entrada: 'Ha! The Pig King has arrived! Who brought lunch?',
      vitoria: 'Ha! Now that was a feast! Anyone got seconds?',
      nota: 'seleção/entrada/vitória aprovadas, gritos dos 5 ataques aprovados, 3 gritos de dor aprovados, efeitos sem assobio',
      entradaAudio: 'assets/rei-porco-entrada.mp3 (4,94 s, voz entra aos 0,55 s da entrada)'
    },
    arma: {
      regra: 'SEM ARMA NENHUMA em nenhum momento (parado/andar/dash/entrada/defesa/ataques/vitória); Pedro recusou corrente e ancinho. Tigela com coxa de peru só comendo na passiva, na vitória e no fim do Royal Feast, nunca como arma'
    },
    nomesEstilizados: ['Royal Feast', 'Pig Meteor'], // aprovados por Pedro, manter exatos, bege/creme com coroa

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 4.6,
      descricao: 'Entra rolando de frente com poeira e migalhas bege, para ereto de rei bonachão e fala na voz gorda aprovada, sem arma. Entrada rolando corrigida e aprovada por Pedro.',
      vozEm: 0.55,
      rolamento: 'frontal: surge 2,3 m atrás do ponto de entrada já recolhido em bola, rola até o ponto em 2,3 s (duas voltas completas do corpo, giro procedural), voz aos 0,55s, poeira e migalhas bege no rastro; ao parar ereto, explosão no chão, poeira e migalhas bege com tremor leve de câmera; migalhas ao redor até 3,9s; guarda ereta de rei bonachão assumida, total 4,6s (pose liberada aos 4,3s no código)',
      guardaEm: 4.3,
      pulavel: true,
      efeitos: ['rolamento de verdade recolhido em bola, poeira e migalhas bege no rastro, sem arma nenhuma',
        'parada ereta de rei bonachão com explosão no chão, poeira e migalhas bege e tremor leve',
        'migalhas bege ao redor dele parado risonho até perto do fim',
        'guarda ereta de punhos fechados e barriga pra frente assumida no final',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Zu Bai tem rig próprio no afk.ai (atlas 4096 limpo). No
    // mixamo-clips.json ele mistura fontes afk, nunca o pacote
    // inteiro de um só lutador e nada de clip mixamorig: idle
    // do Zeus, andar do Reed, recuar da Eve, corrida do
    // Killios, defesa do Thanatos, pulo do Sun, dano leve da
    // Eve, dano pesado do Exel, K.O. do Asif, olhar do
    // Killios; básicos: soco do Reed, barrigada média do
    // Killios, barrigada pesada do Thanatos, varredura da Eve,
    // barriga aérea do Killios, chute do Sun; especiais:
    // Belly Slam no Execution do Thanatos (bellySlamClip),
    // Rolling King no Ragnarok do Killios (rollingKingClip),
    // Earth Shake no Arm do Exel (earthShakeClip); ultimates:
    // Royal Feast no Seal da Eve (royalFeastClip) e Pig Meteor
    // no Staff Slam do Sun (pigMeteorClip). Assinatura (rolar,
    // barrigada, sentar em cima, comer, crescer gigante) é
    // procedural por cima. Agarrão procedural dos dois lados
    // (REIPORCO_GRAB_KEYS). Durações individuais dos clipes de
    // movimento NÃO estão escritas no index — não inventar;
    // quem manda no tempo é o jogo/clipe atual. Não deformar
    // a pose dele.
    movimento: {
      idle: { clip: 'idle (do Zeus; procedural totalmente ereto, punhos fechados, barriga pra frente, balanço de rei bonachão)' },
      andar: { clip: 'walk (do Reed, andar pesado)' },
      andarTras: { clip: 'walkback (da Eve)' },
      correr: { clip: 'run (do Killios; dash rolando procedural por cima)' },
      pular: { clip: 'jump (do Sun)' },
      apanhar: { clip: 'hit (da Eve)' },
      apanharForte: { clip: 'hitLarge (do Exel)' },
      defender: { clip: 'block (do Thanatos), antebraços cruzados na frente da barriga, base larga e pesada, ereto e risonho' },
      ko: { clip: 'ko (do Asif)' },
      olhar: { clip: 'looking (do Killios, olhando risonho)' },
      arremessado: { clip: 'grabThrown (da Eve)' },
      guarda: 'GUARD_REIPORCO (pose exata do código; rei totalmente ereto, punhos fechados, barriga pronta, sem arma)',
      paradoVivo: 'balanço leve de rei bonachão na guarda ereta, sem mudar a pose aprovada; comendo na passiva quando o apetite chama, tigela numa mão e coxa na boca',
      defesa: 'antebraços cruzados na frente da barriga, base larga e pesada, ereto e risonho; parry com desvio bege próprio, sem assobio; sem arma nenhuma'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (0,8x provisório)
      recarga: 0.5,
      efeito: 'recolhido em bola rolando de verdade, pra frente e pra trás, com rastro bege e imagens residuais bege atrás dele, poeira bege no chão, rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.ReiPorco reais; dano na tabela genérica) ----------
    // Barriga, soco e chute, pesados e lentos, sem arma
    // nenhuma: o corpo inteiro é o golpe.
    basicos: {
      leve:  { dmg: 30, dur: 0.30, a0: 0.34, a1: 0.62, reach: 1.16, push: 2.8, react: 0.20, lunge: 0.30, power: 0.62, anchor: 'handR', trailW: 0.12, clip: 'atkLight (do Reed)',
               efeito: 'soco de rei pesado com poeira bege no punho' },
      medio: { dmg: 55, dur: 0.44, a0: 0.42, a1: 0.72, reach: 1.24, push: 4.6, react: 0.34, lunge: 0.42, power: 0.95, anchor: 'handR', trailW: 0.15, clip: 'atkMed (do Killios)',
               efeito: 'barrigada média com onda de impacto bege' },
      pesado:{ dmg: 90, dur: 0.60, a0: 0.48, a1: 0.78, reach: 1.30, push: 7.4, react: 0.48, lunge: 0.46, power: 1.10, anchor: 'handR', trailW: 0.17, clip: 'atkHeavy (do Thanatos)',
               efeito: 'barrigada pesada de rei rachando o chão em bege' },
      baixo: { dmg: 45, dur: 0.46, a0: 0.42, a1: 0.72, reach: 1.22, push: 3.8, react: 0.33, lunge: 0.28, power: 0.78, anchor: 'footR', trailW: 0.14, clip: 'atkLow (da Eve)',
               efeito: 'varredura baixa pesada com poeira bege rente ao chão' },
      aereo: { dmg: 65, dur: 0.40, a0: 0.34, a1: 0.74, reach: 1.20, push: 4.8, react: 0.37, lunge: 0, power: 1.0, anchor: 'handR', trailW: 0.15, clip: 'atkAir (do Killios)',
               efeito: 'barriga aérea caindo com poeira bege' },
      chute: { dmg: 50, dur: 0.45, a0: 0.42, a1: 0.72, reach: 1.22, push: 5.2, react: 0.35, lunge: 0.26, power: 0.92, anchor: 'footR', trailW: 0.14, clip: 'kick (do Sun)',
               efeito: 'chute de rei pesado com arco bege' }
    },

    // ---------- ESPECIAIS (SPC.ReiPorco reais) ----------
    // Espetáculo bege sem arma. Danos marcados provisórios no
    // código atual — manter os valores do código.
    especiais: {
      bellySlam: {
        label: 'Belly Slam', dmg: 135, dur: 1.00, a0: 0.30, a1: 0.90,
        spawnU: 0.24, cd: 1.3, push: 9.0, react: 0.55, power: 1.0, reach: 5.2,
        anchor: 'handR', trailW: 0.16, clip: 'bellySlamClip (Execution do Thanatos, barrigada de rei)',
        comportamento: 'infla a barriga, avança com a pança e a onda de impacto bege joga o oponente longe, com poeira, migalhas e rachadura no chão; contato real do código a até 1,18 m, sem arma nenhuma'
      },
      rollingKing: {
        label: 'Rolling King', dmg: 140, dur: 1.25, a0: 0.22, a1: 0.94,
        spawnU: 0.16, cd: 1.35, push: 8.6, react: 0.54, power: 1.0, reach: 6.4,
        anchor: 'handR', trailW: 0.16, clip: 'rollingKingClip (Ragnarok do Killios, giro rolando)',
        comportamento: 'se enrola e avança rolando de verdade como uma bola viva, atropelando quem estiver na frente, rastro de poeira bege, anéis de choque, rachaduras e tremor no chão; contato real do código a até 1,10 m, sem arma nenhuma'
      },
      earthShake: {
        label: 'Earth Shake', dmg: 130, dur: 1.15, a0: 0.30, a1: 0.92,
        spawnU: 0.28, cd: 1.4, push: 7.8, react: 0.52, power: 1.0, reach: 6.8,
        anchor: 'footR', trailW: 0.16, clip: 'earthShakeClip (Arm do Exel, pisada que treme a terra)',
        comportamento: 'pisada de banquete: o chão da arena treme, racha em ondas bege que se espalham e derruba quem estiver de pé no alcance; acerto real do código em oponente no chão a até 4,6 m à frente, pulo escapa, sem arma nenhuma'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      royalFeast: {
        label: 'Royal Feast', nomeEstilizado: 'Royal Feast', dmg: 260, dashDur: 0.42, cineDur: 3.1,
        recoverDur: 0.9, cd: 6, dashSpeed: 0, reach: 9.0, anchor: 'handR', trailW: 0.17,
        clip: 'royalFeastClip (Seal da Eve, conjura o banquete)',
        comportamento: 'conjura de braços abertos com migalhas douradas subindo, o banquete real inteiro (mesa, toalha, peru, cloche, tigelas e taças) surge no céu aos 0,85s da cena, cai girando devagar sobre o oponente e impacta aos 1,95s com poeira dourada-bege e migalhas voando, quica e assenta, os pratos desabam num segundo impacto visual aos 2,45s e ele come uma coxa comemorando; oponente cai em nocaute no fim da cena',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      pigMeteor: {
        label: 'Pig Meteor', nomeEstilizado: 'Pig Meteor', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.6,
        recoverDur: 0.9, cd: 8, dashSpeed: 0, reach: 9.0, anchor: 'handR', trailW: 0.17,
        clip: 'pigMeteorClip (Staff Slam do Sun, queda de meteoro)',
        comportamento: 'cresce gigante até 2,65x em 0,85s com poeira e migalhas bege, pula gigante em direção ao oponente virando SENTADO no céu, bumbum pra baixo, cai como meteoro sentado esmagando com o bumbum aos 2,15s da cena numa cratera de poeira bege com onda de choque e rachaduras, levanta gigante com a poeira assentando e encolhe de volta na recuperação; oponente cai em nocaute no fim da cena. No código atual ele já cai sentado esmagando, sem cabeçada — manter exatamente assim, sem mudar gameplay',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'REIPORCO_GRAB_KEYS (chaves exatas do código, procedural dos dois lados)',
      dur: 2.2,
      dmg: 78,
      comportamento: 'pula e senta em cima do oponente esmagando, quica em cima dele com poeira e migalhas bege voando, vítima se debatendo embaixo dele, e aos 1,70s sai com explosão no chão e o oponente cai nocauteado no chão, levantando sozinho se ainda estiver vivo (70% de perto); sem arma nenhuma'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'Royal Appetite',
      comportamento: 'machucado e em condição segura (no chão, parado, sem atacar/defender/apanhar), ele para pra comer da tigela e recupera +8 HP depois de 2,0s comendo, sem passar do máximo, com recarga de 1,6s entre bocadas e interrupção se apanhar ou agir; aviso discreto bege com migalhas. Valores do código atual, ainda provisórios com Pedro — não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'looking/guard (comendo e rindo, tigela numa mão, coxa de peru indo à boca)',
      comportamento: 'comendo e rindo, tigela firme numa mão, coxa de peru indo à boca, barriga balançando, halo bege atrás dele e migalhas ao redor; sem arma nenhuma, a comida é celebração, não golpe'
    }
  };

  // ==========================================================
  // AJUSTE VISUAL — só aparência, nada aqui afeta a luta
  // ==========================================================
  ZU_BAI.visual = {
    // 1 = padrão. Pode mudar com o jogo rodando.
    intensidade: { poeira: 1, migalhas: 1, rachaduras: 1, aneis: 1, tremor: 1 },
    qualidade: {
      baixa: { sprites: 72,  decalques: 14, fator: 0.60 },
      media: { sprites: 112, decalques: 20, fator: 0.80 },
      alta:  { sprites: 160, decalques: 24, fator: 1.00 }
    },
    nucleo: 0xf6dfae, // brilho bege-creme saturado, nunca branco
    // Marcos já descritos no pacote original, em segundos.
    marcos: {
      entradaPara: 2.3,
      entradaMigalhasAte: 3.9,
      quiques: [0.62, 0.92, 1.20, 1.46], // ESTIMADOS: conferir com REIPORCO_GRAB_KEYS
      agarraoSaida: 1.70,
      banqueteSurge: 0.85,
      banqueteCai: 1.95,
      pratosDesabam: 2.45,
      meteoroCresceAte: 0.85,
      meteoroSalto: 0.90,                // ESTIMADO: conferir com o salto real
      meteoroCai: 2.15,
      terremotoAlcance: 4.6
    },
    // Peso visual do impacto (não é dano).
    impacto: {
      leve: 0.45, medio: 0.70, pesado: 1.00, baixo: 0.55, aereo: 0.75, chute: 0.68,
      bellySlam: 1.25, rollingKing: 1.20, earthShake: 0.95, defesa: 0.35
    }
  };

  // ==========================================================
  // SHADERS — cel shading bege com contorno marrom, cor cheia.
  // A poeira some por erosão da forma, não virando névoa.
  // ==========================================================
  var GLSL_CORES = [
    'uniform vec3 uEscuro; uniform vec3 uProfundo; uniform vec3 uMedio;',
    'uniform vec3 uFx; uniform vec3 uClaro; uniform vec3 uNucleo;',
    'uniform float uLinear;',
    'vec3 saida(vec3 c){ return uLinear > 0.5 ? pow(c, vec3(2.2)) : c; }'
  ].join('\n');

  var SPRITE_VS = [
    'attribute vec4 iA;', // x y z rotação
    'attribute vec4 iB;', // largura altura célula erosão
    'attribute vec2 iC;', // tom dourado, opacidade
    'varying vec2 vUv; varying vec2 vP; varying vec4 vD; varying vec3 vR;',
    'void main(){',
    '  float c = cos(iA.w); float s = sin(iA.w);',
    '  vec2 q = position.xy * iB.xy;',
    '  q = vec2(q.x*c - q.y*s, q.x*s + q.y*c);',
    '  vec4 mv = modelViewMatrix * vec4(iA.xyz, 1.0);',
    '  mv.xy += q;',
    '  gl_Position = projectionMatrix * mv;',
    '  vP = position.xy * 2.0;',
    '  float cel = min(iB.z, 7.0);',
    '  vec2 base = vec2(mod(cel, 4.0), floor(cel / 4.0 + 0.001));',
    '  vUv = (base + 0.5 + position.xy * 0.984) / vec2(4.0, 2.0);',
    '  vD = vec4(iB.z, iB.w, iC.x, iC.y);',
    '  vR = vec3(c, s, iB.x < 0.0 ? -1.0 : 1.0);',
    '}'
  ].join('\n');

  var SPRITE_FS = [
    'uniform sampler2D uAtlas;',
    GLSL_CORES,
    'varying vec2 vUv; varying vec2 vP; varying vec4 vD; varying vec3 vR;',
    'void main(){',
    '  vec3 cor; float a;',
    '  if (vD.x > 8.5) {', // halo real da vitória
    '    float r = length(vP);',
    '    float ang = atan(vP.y, vP.x);',
    '    float k1 = 0.055 - abs(r - 0.66);',
    '    float raio = 0.5 + 0.5 * cos(ang * 16.0 + vD.y);',
    '    float k2 = min(r - 0.76, 0.79 + 0.17 * raio * raio * raio - r);',
    '    float k = max(k1, k2);',
    '    a = smoothstep(0.0, 0.018, k);',
    '    cor = mix(uProfundo, uFx, smoothstep(0.008, 0.026, k));',
    '    cor = mix(cor, uClaro, smoothstep(0.030, 0.045, k1));',
    '  } else if (vD.x > 7.5) {', // anel de choque de frente
    '    float r = length(vP);',
    '    float k = vD.y - abs(r - (0.96 - vD.y));',
    '    a = smoothstep(0.0, 0.025, k);',
    '    cor = mix(uProfundo, uFx, smoothstep(0.008, 0.030, k));',
    '    cor = mix(cor, uClaro, smoothstep(0.045, 0.070, k));',
    '  } else {', // poeira, migalha, bola residual e arco
    '    vec4 t = texture2D(uAtlas, vUv);',
    '    a = smoothstep(vD.y, vD.y + 0.05, t.r);',
    '    vec2 n = t.gb * 2.0 - 1.0;',
    '    n.x *= vR.z;',
    '    n = vec2(n.x*vR.x - n.y*vR.y, n.x*vR.y + n.y*vR.x);',
    '    float nz = sqrt(max(0.0, 1.0 - dot(n, n)));',
    '    float luz = dot(vec3(n, nz), vec3(-0.42, 0.72, 0.55));',
    '    cor = mix(uMedio, uFx, smoothstep(0.08, 0.17, luz));',
    '    cor = mix(cor, uClaro, smoothstep(0.54, 0.63, luz));',
    '    cor = mix(cor, uNucleo, smoothstep(0.89, 0.94, luz) * 0.8);',
    '    cor = mix(cor, cor * vec3(1.07, 0.92, 0.60), vD.z);',
    '    cor = mix(uProfundo, cor, smoothstep(vD.y + 0.03, vD.y + 0.13, t.r));',
    '  }',
    '  gl_FragColor = vec4(saida(cor), a * vD.w);',
    '}'
  ].join('\n');

  var CHAO_VS = [
    'attribute vec4 iA;', // x y z rotação
    'attribute vec4 iB;', // largura profundidade modo progresso
    'attribute vec4 iC;', // espessura opacidade semente erosão
    'varying vec2 vUv; varying vec2 vP; varying vec4 vC; varying vec2 vM;',
    'void main(){',
    '  float c = cos(iA.w); float s = sin(iA.w);',
    '  vec2 q = vec2(position.x*c - position.y*s, position.x*s + position.y*c) * iB.xy;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(iA.x + q.x, iA.y, iA.z + q.y, 1.0);',
    '  vP = position.xy * 2.0;',
    '  vec2 base = vec2(mod(iB.z, 4.0), floor(iB.z / 4.0 + 0.001));',
    '  vUv = (base + 0.5 + position.xy * 0.984) / vec2(4.0, 2.0);',
    '  vC = iC; vM = iB.zw;',
    '}'
  ].join('\n');

  var CHAO_FS = [
    'uniform sampler2D uAtlas;',
    GLSL_CORES,
    'varying vec2 vUv; varying vec2 vP; varying vec4 vC; varying vec2 vM;',
    'void main(){',
    '  vec3 cor; float a; float r = length(vP);',
    '  if (vM.x > 3.5) {', // rachadura que corre do centro pra fora
    '    float f = texture2D(uAtlas, vUv).r;',
    '    float falta = 1.0 - clamp((vM.y * 1.25 - r) * 4.0, 0.0, 1.0);',
    '    float corte = 0.40 + falta + vC.w * 0.9;',
    '    a = smoothstep(corte - 0.24, corte - 0.18, f);',
    '    cor = mix(uFx, uEscuro, smoothstep(corte - 0.06, corte + 0.02, f));',
    '  } else if (vM.x > 0.5 && vM.x < 1.5) {', // sombra de queda
    '    a = (1.0 - smoothstep(0.50, 0.98, r)) * 0.55;',
    '    cor = uEscuro;',
    '  } else {',
    '    float ang = atan(vP.y, vP.x);',
    '    float onda = 0.035 * sin(ang * 5.0 + vC.z) + 0.022 * sin(ang * 11.0 - vC.z * 1.7);',
    '    float rr = r + onda;',
    '    if (vM.x > 1.5) {', // cratera em degraus de terra bege
    '      a = 1.0 - smoothstep(0.90, 0.94, rr);',
    '      cor = mix(uEscuro, uProfundo, smoothstep(0.26, 0.32, rr));',
    '      cor = mix(cor, uMedio, smoothstep(0.48, 0.54, rr));',
    '      cor = mix(cor, uClaro, smoothstep(0.64, 0.68, rr));',
    '      cor = mix(cor, uFx, smoothstep(0.75, 0.79, rr));',
    '      cor = mix(cor, uProfundo, smoothstep(0.86, 0.89, rr));',
    '    } else {', // anel de choque no chão
    '      float k = vC.x - abs(rr - (0.93 - vC.x));',
    '      a = smoothstep(0.0, 0.025, k);',
    '      cor = mix(uProfundo, uFx, smoothstep(0.012, 0.040, k));',
    '      cor = mix(cor, uClaro, smoothstep(0.070, 0.100, k));',
    '    }',
    '  }',
    '  gl_FragColor = vec4(saida(cor), a * vC.y);',
    '}'
  ].join('\n');

  // Comida: a malha inteira em 1 draw call, cada peça se move no shader.
  function comidaVS(n) {
    return [
      'attribute vec3 cor; attribute float peca;',
      'uniform vec4 uPecas[' + n + ']; uniform vec3 uPivos[' + n + '];',
      'uniform float uContorno;',
      'varying vec3 vCor; varying vec3 vN;',
      'void main(){',
      '  int i = int(peca + 0.5);',
      '  vec4 m = uPecas[i]; vec3 pv = uPivos[i];',
      '  float c = cos(m.w); float s = sin(m.w);',
      '  vec3 p = position - pv + normal * uContorno;',
      '  p.xy = vec2(p.x*c - p.y*s, p.x*s + p.y*c);',
      '  p += pv + m.xyz;',
      '  vec3 n = normal;',
      '  n.xy = vec2(n.x*c - n.y*s, n.x*s + n.y*c);',
      '  vN = normalMatrix * n;',
      '  vCor = cor;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
      '}'
    ].join('\n');
  }

  var COMIDA_FS = [
    GLSL_CORES,
    'uniform float uContorno;',
    'varying vec3 vCor; varying vec3 vN;',
    'void main(){',
    '  vec3 c = uEscuro;',
    '  if (uContorno <= 0.0) {',
    '    float luz = dot(normalize(vN), vec3(-0.40, 0.70, 0.59));',
    '    c = mix(vCor * vec3(0.58, 0.47, 0.37), vCor, smoothstep(0.05, 0.14, luz));',
    '    c = mix(c, min(vCor * 1.14, vec3(0.97, 0.89, 0.72)), smoothstep(0.76, 0.83, luz));',
    '  }',
    '  gl_FragColor = vec4(saida(c), 1.0);',
    '}'
  ].join('\n');

  // ==========================================================
  // ATLAS PROCEDURAL 512x256 (gerado uma vez, sem baixar imagem)
  // 0-2 poeira | 3 migalha | 4-5 rachaduras | 6 bola | 7 arco
  // R = forma/erosão, G e B = normal para o sombreado
  // ==========================================================
  function gerarAtlas() {
    var L = 512, A = 256, T = 128, dados = new Uint8Array(L * A * 4), semente = 23;

    function rnd() {
      semente = (semente * 16807) % 2147483647;
      return semente / 2147483647;
    }
    function indice(cel, i, j) {
      return ((Math.floor(cel / 4) * T + j) * L + (cel % 4) * T + i) * 4;
    }
    function grava(cel, i, j, r, nx, ny) {
      var o = indice(cel, i, j);
      dados[o] = Math.max(0, Math.min(255, r * 255));
      dados[o + 1] = Math.max(0, Math.min(255, (nx * 0.5 + 0.5) * 255));
      dados[o + 2] = Math.max(0, Math.min(255, (ny * 0.5 + 0.5) * 255));
    }
    function pinta(cel, fn) {
      var s = [0, 0, 0];
      for (var j = 0; j < T; j++) {
        for (var i = 0; i < T; i++) {
          fn((i + 0.5) / 64 - 1, (j + 0.5) / 64 - 1, s);
          grava(cel, i, j, s[0], s[1], s[2]);
        }
      }
    }
    // Esferas somadas: volume de nuvem cheia com luz de verdade.
    function esferas(lobos, ganho) {
      return function (x, y, s) {
        var melhor = 0;
        s[0] = 0; s[1] = 0; s[2] = 0;
        for (var k = 0; k < lobos.length; k++) {
          var l = lobos[k], dx = x - l[0], dy = y - l[1], h = l[2] * l[2] - dx * dx - dy * dy;
          if (h <= 0) continue;
          h = Math.sqrt(h);
          if (h > melhor) {
            melhor = h;
            s[0] = Math.min(1, h * ganho);
            s[1] = dx / l[2];
            s[2] = dy / l[2];
          }
        }
      };
    }

    for (var p = 3; p < dados.length; p += 4) {
      dados[p] = 255; dados[p - 1] = 128; dados[p - 2] = 128;
    }

    for (var c = 0; c < 3; c++) {
      var lobos = [[0, 0, 0.56]], n = 7 + c;
      for (var q = 0; q < n; q++) {
        var an = (q / n) * Math.PI * 2 + rnd() * 0.45, d = 0.42 + rnd() * 0.12;
        lobos.push([Math.cos(an) * d, Math.sin(an) * d, 0.24 + rnd() * 0.14]);
      }
      pinta(c, esferas(lobos, 1.85));
    }

    // Migalha facetada
    pinta(3, function (x, y, s) {
      var r = Math.sqrt(x * x + y * y), a = Math.atan2(y, x);
      var ra = 0.72 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5 + 2);
      var f = Math.round(a / (Math.PI * 0.4)) * Math.PI * 0.4;
      s[0] = Math.max(0, Math.min(1, (1 - r / ra) * 2.2));
      s[1] = r > 0.26 ? Math.cos(f) * 0.72 : 0;
      s[2] = r > 0.26 ? Math.sin(f) * 0.72 : 0.15;
    });

    // Bola viva: corpo enrolado com dobra em espiral e orelhas
    var corpo = esferas([[0, 0, 0.80], [0.28, 0.78, 0.15], [-0.10, 0.83, 0.13]], 1.9);
    pinta(6, function (x, y, s) {
      corpo(x, y, s);
      var r = Math.sqrt(x * x + y * y);
      if (r > 0.10 && r < 0.70) {
        var e = Math.atan2(y, x) / (Math.PI * 2) + r * 1.7 + 2;
        e -= Math.floor(e);
        if (Math.abs(e - 0.5) < 0.065) s[0] *= 0.15;
      }
    });

    // Arco pesado (soco, barriga e chute), aberto pra trás
    pinta(7, function (x, y, s) {
      var ra = Math.sqrt(x * x + y * y), bx = x + 0.38, rb = Math.sqrt(bx * bx + y * y);
      var fora = 0.90 - ra, dentro = rb - 0.92;
      s[0] = 0; s[1] = 0; s[2] = 0;
      if (fora <= 0 || dentro <= 0) return;
      s[0] = Math.min(1, Math.min(fora, dentro) / 0.15);
      var nn = 0.75 - 1.1 * (fora / (fora + dentro));
      s[1] = x / ra * nn; s[2] = y / ra * nn;
    });

    // Rachaduras como campo de distância: nítidas em qualquer tamanho
    function risco(cel, x0, y0, x1, y1, w0, w1) {
      var m = Math.max(w0, w1), dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1e-6;
      var i0 = Math.max(2, Math.floor((Math.min(x0, x1) - m + 1) * 64));
      var i1 = Math.min(T - 3, Math.ceil((Math.max(x0, x1) + m + 1) * 64));
      var j0 = Math.max(2, Math.floor((Math.min(y0, y1) - m + 1) * 64));
      var j1 = Math.min(T - 3, Math.ceil((Math.max(y0, y1) + m + 1) * 64));
      for (var j = j0; j <= j1; j++) {
        for (var i = i0; i <= i1; i++) {
          var x = (i + 0.5) / 64 - 1, y = (j + 0.5) / 64 - 1;
          var u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
          var ex = x - x0 - dx * u, ey = y - y0 - dy * u;
          var v = (1 - Math.sqrt(ex * ex + ey * ey) / (w0 + (w1 - w0) * u)) * 255;
          var o = indice(cel, i, j);
          if (v > dados[o]) dados[o] = v;
        }
      }
    }
    function rachar(cel, ramos, teia) {
      var pontas = [];
      for (var b = 0; b < ramos; b++) {
        var a = (b / ramos) * Math.PI * 2 + rnd() * 0.5, x = 0, y = 0, passos = 4;
        var alcance = 0.72 + rnd() * 0.18;
        for (var k = 1; k <= passos; k++) {
          var aa = a + (rnd() - 0.5) * 0.55, rr = alcance * k / passos;
          var nx = Math.cos(aa) * rr, ny = Math.sin(aa) * rr;
          var w0 = 0.125 - 0.022 * (k - 1), w1 = 0.125 - 0.022 * k;
          risco(cel, x, y, nx, ny, w0, w1);
          if (k === 2) pontas.push([nx, ny]);
          if (k > 1 && k < passos && rnd() > 0.35) {
            var ga = aa + (rnd() > 0.5 ? 0.8 : -0.8);
            risco(cel, nx, ny, nx + Math.cos(ga) * 0.22, ny + Math.sin(ga) * 0.22, 0.065, 0.035);
          }
          x = nx; y = ny;
        }
      }
      if (teia) {
        for (var t = 0; t < pontas.length; t++) {
          var z = pontas[(t + 1) % pontas.length];
          if (rnd() > 0.25) risco(cel, pontas[t][0], pontas[t][1], z[0], z[1], 0.06, 0.05);
        }
      }
    }
    rachar(4, 7, false);
    rachar(5, 10, true);
    return dados;
  }

  // ==========================================================
  // CAMADA
  // ==========================================================
  function montarCamada(op) {
    var THREE = op.THREE || global.THREE, cena = op.scene;
    if (!THREE || !cena) throw new Error('faltou THREE ou scene');

    var V = ZU_BAI.visual, C = ZU_BAI.cores, M = V.marcos, F = V.intensidade;
    var Q = V.qualidade[op.qualidade] || V.qualidade.media;
    var camera = op.camera || null, chao = op.chaoY || 0;
    var lado = 1;  // lado da câmera (1 = câmera em +Z)
    var zBase = 0; // plano da luta
    var descartar = [];

    function f32(n) { return new Float32Array(n); }
    function rnd(a, b) { return a + (b - a) * Math.random(); }
    function lim(x, a, b) { return x < a ? a : (x > b ? b : x); }
    function rgb(h) {
      return new THREE.Vector3((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255);
    }
    function atributo(geo, nome, attr) {
      if (geo.setAttribute) geo.setAttribute(nome, attr); else geo.addAttribute(nome, attr);
      return attr;
    }
    function guardar(x) { descartar.push(x); return x; }

    var atlas = guardar(new THREE.DataTexture(gerarAtlas(), 512, 256, THREE.RGBAFormat));
    atlas.magFilter = THREE.LinearFilter;
    atlas.minFilter = THREE.LinearFilter;
    atlas.generateMipmaps = false;
    atlas.needsUpdate = true;

    // Uniforms compartilhados por todos os materiais
    var U = {
      uAtlas: { value: atlas },
      uEscuro: { value: rgb(C.escuro) },
      uProfundo: { value: rgb(C.dashProfundo) },
      uMedio: { value: rgb(C.dashMedio) },
      uFx: { value: rgb(C.fx) },
      uClaro: { value: rgb(C.dashClaro) },
      uNucleo: { value: rgb(V.nucleo) },
      uLinear: { value: op.posProcesso ? 1 : 0 }
    };
    function uniforms(extra) {
      var o = {}, k;
      for (k in U) o[k] = U[k];
      for (k in extra) o[k] = extra[k];
      return o;
    }

    var raiz = new THREE.Group();
    raiz.name = 'ZuBaiFX';

    // ---------- lotes instanciados: 1 draw call cada ----------
    function lote(cap, vs, fs, itensC, ordem, noChao) {
      var geo = guardar(new THREE.InstancedBufferGeometry());
      atributo(geo, 'position', new THREE.BufferAttribute(new Float32Array([
        -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      function inst(nome, itens) {
        var a = new THREE.InstancedBufferAttribute(f32(cap * itens), itens);
        if (a.setUsage && THREE.DynamicDrawUsage) a.setUsage(THREE.DynamicDrawUsage);
        return atributo(geo, nome, a);
      }
      var A = inst('iA', 4), B = inst('iB', 4), Cc = inst('iC', itensC);
      geo.instanceCount = 0;
      var mat = guardar(new THREE.ShaderMaterial({
        uniforms: uniforms({}), vertexShader: vs, fragmentShader: fs,
        transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide
      }));
      mat.forceSinglePass = true;
      if (noChao) {
        mat.polygonOffset = true;
        mat.polygonOffsetFactor = -2;
        mat.polygonOffsetUnits = -2;
      }
      var malha = new THREE.Mesh(geo, mat);
      malha.frustumCulled = false;
      malha.visible = false;
      malha.renderOrder = ordem;
      malha.raycast = function () {};
      raiz.add(malha);
      return {
        a: A.array, b: B.array, c: Cc.array,
        enviar: function (n) {
          geo.instanceCount = n;
          malha.visible = n > 0;
          if (n > 0) { A.needsUpdate = B.needsUpdate = Cc.needsUpdate = true; }
        }
      };
    }
    var loteS = lote(Q.sprites + 1, SPRITE_VS, SPRITE_FS, 2, 3, false);
    var loteD = lote(Q.decalques, CHAO_VS, CHAO_FS, 4, 1, true);

    // ---------- pools fixos ----------
    function pool(n, campos) {
      var P = { n: n, cursor: 0 };
      campos.forEach(function (c) { P[c] = f32(n); });
      return P;
    }
    function vaga(P) {
      var i;
      for (var k = 0; k < P.n; k++) {
        i = (P.cursor + k) % P.n;
        if (P.max[i] <= 0) { P.cursor = (i + 1) % P.n; return i; }
      }
      i = P.cursor;
      P.cursor = (i + 1) % P.n;
      return i;
    }
    var S = pool(Q.sprites, ['x', 'y', 'z', 'vx', 'vy', 'vz', 'g', 'arr', 't', 'max',
      't0', 't1', 'rot', 'vrot', 'cel', 'tom', 'ero', 'estica', 'quica', 'flip', 'op']);
    var D = pool(Q.decalques, ['x', 'z', 'r0', 'r1', 't', 'max', 'modo', 'esp', 'rot', 'sem']);

    function sprite(cel, x, y, z, vx, vy, t0, t1, vida) {
      var i = vaga(S);
      S.cel[i] = cel; S.x[i] = x; S.y[i] = y; S.z[i] = zBase + z * lado;
      S.vx[i] = vx; S.vy[i] = vy; S.vz[i] = 0;
      S.t0[i] = t0; S.t1[i] = t1; S.t[i] = 0; S.max[i] = vida;
      S.g[i] = 0; S.arr[i] = 3; S.rot[i] = 0; S.vrot[i] = 0; S.tom[i] = 0;
      S.ero[i] = 0.08; S.estica[i] = 0; S.quica[i] = 0; S.flip[i] = 1; S.op[i] = 1;
      return i;
    }
    function decalque(modo, x, r0, r1, vida, esp, atraso) {
      var i = vaga(D);
      D.modo[i] = modo; D.x[i] = x; D.z[i] = zBase; D.r0[i] = r0; D.r1[i] = r1;
      D.max[i] = vida; D.t[i] = -(atraso || 0); D.esp[i] = esp || 0;
      D.rot[i] = rnd(0, 6.283); D.sem[i] = rnd(0, 6.283);
      return i;
    }

    // ---------- pincéis ----------
    function qtd(n, mult) { return mult <= 0 ? 0 : Math.max(1, Math.round(n * Q.fator * mult)); }

    function fofo(x, y, z, vx, vy, tam, vida) {
      if (F.poeira <= 0) return;
      var i = sprite((Math.random() * 3) | 0, x, y, z, vx, vy, tam * 0.45, tam, vida);
      S.rot[i] = rnd(-3, 3); S.vrot[i] = rnd(-1.3, 1.3);
      S.arr[i] = 4.2; S.g[i] = -0.25;
    }
    // Abre pros dois lados e deixa o miolo livre: corpos e rostos visíveis
    function poeiraChao(x, n, forca, tam, vida, miolo) {
      n = qtd(n, F.poeira);
      for (var k = 0; k < n; k++) {
        var sd = k % 2 ? 1 : -1, t = tam * rnd(0.7, 1.1);
        fofo(x + sd * ((miolo || 0) + rnd(0, 0.16)), chao + t * 0.26, (k % 3 - 1) * 0.32,
          sd * forca * rnd(0.45, 1), forca * rnd(0.05, 0.18), t, vida * rnd(0.75, 1.1));
      }
    }
    function migalhas(x, y, n, forca, subida, dir) {
      n = qtd(n, F.migalhas);
      for (var k = 0; k < n; k++) {
        var tam = rnd(0.05, 0.11);
        var i = sprite(3, x + rnd(-0.12, 0.12), y, rnd(-0.35, 0.35),
          (dir ? dir * rnd(0.15, 1) : rnd(-1, 1)) * forca, subida * rnd(0.45, 1),
          tam, tam * 0.8, rnd(0.42, 0.78));
        S.g[i] = 9.5; S.arr[i] = 0.6; S.quica[i] = 1;
        S.rot[i] = rnd(0, 6); S.vrot[i] = rnd(-12, 12);
        S.vz[i] = rnd(-0.5, 0.5);
        S.tom[i] = Math.random() < 0.6 ? 1 : 0;
      }
    }
    function migalhaSobe(x, abre, y0, vel) {
      if (F.migalhas <= 0) return;
      var tam = rnd(0.045, 0.095), sd = Math.random() < 0.5 ? -1 : 1;
      var i = sprite(3, x + sd * rnd(abre * 0.45, abre), y0, rnd(-0.45, 0.1),
        -sd * 0.15, vel * rnd(0.6, 1), tam, tam * 0.7, rnd(0.45, 0.75));
      S.arr[i] = 0.8; S.tom[i] = 1; S.vrot[i] = rnd(-7, 7);
    }
    function riscos(x, y, n, forca, dir) {
      n = qtd(n, F.migalhas);
      for (var k = 0; k < n; k++) {
        var a = rnd(-1.15, 1.15), v = forca * rnd(0.6, 1);
        var i = sprite(3, x, y, 0.22, Math.cos(a) * v * dir, Math.sin(a) * v, 0.075, 0.03, rnd(0.11, 0.18));
        S.estica[i] = 0.62; S.arr[i] = 6;
      }
    }
    function arco(x, y, z, dir, tam, giro, vida) {
      var i = sprite(7, x, y, z, dir * 0.6, 0, tam * 0.72, tam, vida);
      S.flip[i] = dir; S.rot[i] = giro * dir; S.arr[i] = 6;
    }
    function anelFrente(x, y, tam, esp, vida) {
      if (F.aneis <= 0) return;
      var i = sprite(8, x, y, 0.2, 0, 0, tam * 0.35, tam, vida);
      S.ero[i] = esp * F.aneis;
    }
    function anel(x, raio, vida, esp, atraso) {
      if (F.aneis > 0) decalque(0, x, raio * 0.18, raio, vida, (esp || 0.13) * F.aneis, atraso);
    }
    function racha(x, raio, vida, teia) {
      if (F.rachaduras > 0) decalque(teia ? 5 : 4, x, raio, raio * F.rachaduras, vida);
    }
    function sombra(x, r0, r1, vida) { decalque(1, x, r0, r1, vida); }
    function cratera(x, raio, vida) { decalque(2, x, raio * 0.3, raio, vida); }
    function bola(x, y, tam, vida) {
      var i = sprite(6, x, y, -0.32, 0, 0, tam, tam * 0.9, vida);
      S.rot[i] = -x / 0.42; // giro coerente com a distância rolada
      S.arr[i] = 0;
    }
    function tremor(forca, dur) {
      if (op.tremor && F.tremor > 0) op.tremor(forca * F.tremor, dur);
    }
    function marco(golpe, nome) { if (op.aoMarco) op.aoMarco(golpe, nome); }

    function impacto(x, y, dir, p) {
      anelFrente(x, y, 0.5 + 0.75 * p, 0.11, 0.15 + 0.06 * p);
      arco(x + dir * 0.06, y, 0.18, dir, 0.55 + 0.55 * p, 0, 0.14);
      riscos(x, y, 3 + 5 * p, 6 + 3 * p, dir);
      var n = qtd(2 + 3 * p, F.poeira);
      for (var k = 0; k < n; k++) {
        fofo(x, y + rnd(-0.2, 0.15), -0.28, dir * rnd(0.8, 3.2) * p, rnd(-0.4, 1), rnd(0.22, 0.38) * (0.7 + 0.5 * p), 0.3);
      }
      migalhas(x, y, 3 + 7 * p, 2 + 2 * p, 1.8 + 1.8 * p, dir);
    }

    // ---------- comida (malhas únicas com contorno marrom) ----------
    function G(nome) { return THREE[nome + 'BufferGeometry'] || THREE[nome + 'Geometry']; }
    var Cil = G('Cylinder'), Esf = G('Sphere'), Cx = G('Box');
    function peca(geo, cor, id, pos, esc, rot) {
      return { g: geo, cor: cor, id: id, p: pos, s: esc || [1, 1, 1], r: rot || [0, 0, 0] };
    }
    function juntar(lista) {
      var P = [], N = [], K = [], I = [], X = [], base = 0;
      var m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      var vp = new THREE.Vector3(), vs = new THREE.Vector3();
      lista.forEach(function (o) {
        q.setFromEuler(e.set(o.r[0], o.r[1], o.r[2]));
        m.compose(vp.set(o.p[0], o.p[1], o.p[2]), q, vs.set(o.s[0], o.s[1], o.s[2]));
        o.g.applyMatrix4(m);
        var ap = o.g.attributes.position, an = o.g.attributes.normal, c = rgb(o.cor), i;
        for (i = 0; i < ap.count; i++) {
          P.push(ap.getX(i), ap.getY(i), ap.getZ(i));
          N.push(an.getX(i), an.getY(i), an.getZ(i));
          K.push(c.x, c.y, c.z);
          I.push(o.id);
        }
        var ix = o.g.index;
        for (i = 0; i < ix.count; i++) X.push(ix.getX(i) + base);
        base += ap.count;
      });
      var geo = guardar(new THREE.BufferGeometry());
      atributo(geo, 'position', new THREE.BufferAttribute(new Float32Array(P), 3));
      atributo(geo, 'normal', new THREE.BufferAttribute(new Float32Array(N), 3));
      atributo(geo, 'cor', new THREE.BufferAttribute(new Float32Array(K), 3));
      atributo(geo, 'peca', new THREE.BufferAttribute(new Float32Array(I), 1));
      geo.setIndex(X);
      return geo;
    }
    function malhaComida(lista, pivos, traco) {
      var geo = juntar(lista), estado = [], i;
      for (i = 0; i < pivos.length; i++) estado.push(new THREE.Vector4(0, 0, 0, 0));
      var uE = { value: estado };
      var uP = { value: pivos.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }) };
      function mat(contorno, face) {
        return guardar(new THREE.ShaderMaterial({
          uniforms: uniforms({ uPecas: uE, uPivos: uP, uContorno: { value: contorno } }),
          vertexShader: comidaVS(pivos.length), fragmentShader: COMIDA_FS, side: face
        }));
      }
      var malha = new THREE.Mesh(geo, mat(0, THREE.FrontSide));
      var borda = new THREE.Mesh(geo, mat(traco, THREE.BackSide));
      malha.frustumCulled = borda.frustumCulled = false;
      malha.raycast = borda.raycast = function () {};
      malha.add(borda);
      malha.visible = false;
      raiz.add(malha);
      return { malha: malha, e: estado, pivos: pivos };
    }

    var ASSADO = 0xa8702f, TOALHA = C.dashClaro, LOUCA = C.claro, MADEIRA = C.dashMedio, FRISO = C.fx;
    function tigela(id, x, y, z) {
      return [
        peca(new Cil(0.13, 0.07, 0.10, 12), LOUCA, id, [x, y + 0.05, z]),
        peca(new Esf(0.115, 10, 6), ASSADO, id, [x, y + 0.10, z], [1, 0.42, 1])
      ];
    }
    function taca(id, x, y, z) {
      return [
        peca(new Cil(0.058, 0.032, 0.11, 10), FRISO, id, [x, y + 0.155, z]),
        peca(new Cil(0.013, 0.013, 0.09, 6), FRISO, id, [x, y + 0.06, z]),
        peca(new Cil(0.046, 0.050, 0.018, 10), FRISO, id, [x, y + 0.01, z])
      ];
    }

    var TOPO = 0.80;
    var itens = [
      peca(new Cx(2.0, 0.07, 0.95), MADEIRA, 0, [0, 0.74, 0]),
      peca(new Cx(2.08, 0.025, 1.02), TOALHA, 0, [0, 0.787, 0]),
      peca(new Cx(2.08, 0.22, 0.02), TOALHA, 0, [0, 0.68, 0.51]),
      peca(new Cx(2.08, 0.22, 0.02), TOALHA, 0, [0, 0.68, -0.51]),
      peca(new Cx(0.02, 0.22, 1.02), TOALHA, 0, [1.04, 0.68, 0]),
      peca(new Cx(0.02, 0.22, 1.02), TOALHA, 0, [-1.04, 0.68, 0]),
      peca(new Cx(2.10, 0.035, 0.03), FRISO, 0, [0, 0.585, 0.515]),
      // peru na travessa
      peca(new Cil(0.36, 0.30, 0.035, 16), LOUCA, 1, [0, TOPO + 0.018, 0], [1.2, 1, 0.9]),
      peca(new Esf(0.24, 12, 9), ASSADO, 1, [0, TOPO + 0.22, 0], [1.2, 0.86, 0.95]),
      peca(new Esf(0.10, 9, 7), ASSADO, 1, [0.24, TOPO + 0.20, 0.17], [1.45, 0.9, 0.9], [0, 0, 0.5]),
      peca(new Esf(0.10, 9, 7), ASSADO, 1, [0.24, TOPO + 0.20, -0.17], [1.45, 0.9, 0.9], [0, 0, 0.5]),
      peca(new Cil(0.024, 0.030, 0.15, 6), TOALHA, 1, [0.40, TOPO + 0.29, 0.17], null, [0, 0, -1.05]),
      peca(new Cil(0.024, 0.030, 0.15, 6), TOALHA, 1, [0.40, TOPO + 0.29, -0.17], null, [0, 0, -1.05]),
      // cloche
      peca(new Cil(0.26, 0.24, 0.03, 16), LOUCA, 2, [0.70, TOPO + 0.015, 0]),
      peca(new Esf(0.22, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), FRISO, 2, [0.70, TOPO + 0.03, 0]),
      peca(new Esf(0.035, 8, 6), TOALHA, 2, [0.70, TOPO + 0.27, 0])
    ];
    [[-0.9, 0.4], [0.9, 0.4], [-0.9, -0.4], [0.9, -0.4]].forEach(function (p) {
      itens.push(peca(new Cil(0.055, 0.04, 0.72, 8), MADEIRA, 0, [p[0], 0.36, p[1]]));
    });
    itens = itens.concat(tigela(3, -0.68, TOPO, 0.08), tigela(4, -0.42, TOPO, 0.32),
      taca(5, -0.88, TOPO, 0.32), taca(6, 0.42, TOPO, 0.34));

    var banquete = malhaComida(itens, [
      [0, 0, 0], [0, TOPO + 0.1, 0], [0.70, TOPO + 0.1, 0], [-0.68, TOPO + 0.05, 0.08],
      [-0.42, TOPO + 0.05, 0.32], [-0.88, TOPO + 0.08, 0.32], [0.42, TOPO + 0.08, 0.34]
    ], 0.016);
    // Destino de cada peça no 2º impacto: dx, dz, queda, giro
    var DESABA = [null, [0, 0, 0, 0.16], [0.62, 0.45, 0.74, -2.2], [-0.70, 0.55, 0.78, 2.4],
      [-0.20, 0.62, 0.78, 2.9], [-0.55, 0.50, 0.80, 1.57], [0.30, 0.60, 0.80, -1.57]];

    var naMao = malhaComida(
      tigela(0, 0, -0.03, 0).concat([
        peca(new Esf(0.085, 10, 8), ASSADO, 1, [0, 0.11, 0], [0.95, 1.35, 0.95]),
        peca(new Cil(0.020, 0.024, 0.16, 6), TOALHA, 1, [0, -0.02, 0]),
        peca(new Esf(0.032, 7, 5), TOALHA, 1, [0, -0.10, 0])
      ]), [[0, 0, 0], [0, 0, 0]], 0.011);

    function posarBanquete(x, t, fim) {
      var s = M.banqueteSurge, c = M.banqueteCai, T = M.pratosDesabam - c, m = banquete.malha;
      if (t < s || t >= fim) { m.visible = false; return; }
      var y = 0, ry = 0.2, rz = 0, esc = 1, amassa = 1, d = t - c, i;
      if (d < 0) {
        var u = (t - s) / (c - s);
        y = 4.2 * (1 - Math.pow(u, 2.1));
        ry = -0.85 + 1.05 * u;
        rz = 0.14 * (1 - u);
        var g = lim((t - s) / 0.18, 0, 1);
        esc = g * (1 + 0.25 * Math.sin(g * Math.PI));
      } else {
        if (d < 0.30) y = 1.04 * (d / 0.30) * (1 - d / 0.30);
        else if (d < 0.45) y = 0.28 * ((d - 0.30) / 0.15) * (1 - (d - 0.30) / 0.15);
        if (d < 0.45) rz = 0.05 * Math.sin(d * 21) * (1 - d / 0.45);
        amassa = 1 - 0.16 * Math.exp(-d * 14);
        esc = lim((fim - t) / 0.16, 0.001, 1); // some dentro da poeira
      }
      m.visible = true;
      m.position.set(x, chao + y, zBase);
      m.rotation.set(0, ry * lado, rz);
      m.scale.set(Math.max(0.001, esc), Math.max(0.001, esc * amassa), Math.max(0.001, esc));
      var e = lim(d, 0, T);
      for (i = 1; i < DESABA.length; i++) {
        var q = DESABA[i], vy = (4.9 * T * T - q[2]) / T, k = e / T;
        var giro = i === 1 ? q[3] * Math.sin(k * Math.PI) : q[3] * k;
        banquete.e[i].set(q[0] * k, vy * e - 4.9 * e * e, q[1] * k, giro);
      }
    }

    // ---------- leitura de posição ----------
    var tmp = new THREE.Vector3();
    function lerPonto(o, out) {
      if (o && o.getWorldPosition) return o.getWorldPosition(out);
      if (o && typeof o.x === 'number') return out.set(o.x, o.y || 0, o.z || 0);
      return null;
    }
    function lerContexto(k) {
      var c = k.c;
      k.dir = c.dir < 0 ? -1 : 1;
      if (!lerPonto(c.pos, k.p)) k.p.set(0, chao, 0);
      if (!lerPonto(c.alvo, k.a)) k.a.set(k.p.x + k.dir * 1.6, chao, k.p.z);
      var e = typeof c.escala === 'function' ? c.escala() : c.escala;
      k.esc = e > 0 ? e : 1;
      zBase = k.p.z;
    }
    function ancora(k, chave, dx, dy) {
      if (k.c[chave] && lerPonto(k.c[chave], tmp)) return tmp;
      return tmp.set(k.p.x + k.dir * dx * k.esc, k.p.y + dy * k.esc, k.p.z);
    }
    function cada(k, j, intervalo) {
      k.ac[j] += k.dt;
      if (k.ac[j] < intervalo) return false;
      k.ac[j] = k.ac[j] > intervalo * 2 ? 0 : k.ac[j] - intervalo;
      return true;
    }

    // Tigela e coxa: só comendo, sempre presas às mãos informadas
    function comer(k) {
      var temE = !!k.c.maoE, temD = !!k.c.maoD;
      if (temE || temD) {
        naMao.malha.visible = true;
        if (temE) { lerPonto(k.c.maoE, tmp); naMao.e[0].set(tmp.x, tmp.y, tmp.z, 0); }
        else naMao.e[0].set(0, -999, 0, 0);
        if (temD) {
          lerPonto(k.c.maoD, tmp);
          var bx = k.p.x + k.dir * 0.16 - tmp.x, by = k.p.y + 1.2 - tmp.y;
          naMao.e[1].set(tmp.x, tmp.y, tmp.z, Math.atan2(by, bx) - Math.PI / 2);
        } else naMao.e[1].set(0, -999, 0, 0);
      }
      if (cada(k, 2, 0.24)) migalhas(k.p.x + k.dir * 0.24, k.p.y + 1.12, 1, 0.7, 0.9, k.dir);
    }
    function largarComida() { naMao.malha.visible = false; }

    var halo = { on: false, x: 0, y: 0, z: 0, t: 0 };

    // ---------- roteiros ----------
    var R = {}, B = ZU_BAI.basicos, E = ZU_BAI.especiais, UL = ZU_BAI.ultimates;
    function roteiro(nome, dur, ev, cont, extra) {
      ev.sort(function (a, b) { return a[0] - b[0]; });
      R[nome] = { dur: dur, ev: ev, cont: cont || null, loop: !!(extra && extra.loop), fim: extra && extra.fim };
    }

    // Movimento
    function pisada(k, tam) {
      fofo(k.p.x - k.dir * 0.10, chao + tam * 0.24, 0.28, -k.dir * 0.7, 0.12, tam, 0.3);
      fofo(k.p.x + k.dir * 0.16, chao + tam * 0.20, -0.2, k.dir * 0.4, 0.10, tam * 0.75, 0.26);
    }
    roteiro('passo', 0.05, [[0, function (k) { pisada(k, 0.26); }]]);
    roteiro('andar', 1, [], function (k) { if (cada(k, 0, 0.46)) pisada(k, 0.24); }, { loop: true });
    roteiro('correr', 1, [], function (k) {
      if (cada(k, 0, 0.27)) { pisada(k, 0.34); migalhas(k.p.x, chao + 0.08, 1, 0.9, 1.4, -k.dir); }
    }, { loop: true });
    roteiro('pulo', 0.05, [[0, function (k) {
      poeiraChao(k.p.x, 5, 1.8, 0.34, 0.32, 0.1); anel(k.p.x, 0.6, 0.22, 0.12);
    }]]);
    roteiro('pouso', 0.05, [[0, function (k) {
      poeiraChao(k.p.x, 8, 2.6, 0.42, 0.38, 0.16);
      anel(k.p.x, 0.95, 0.26, 0.14);
      racha(k.p.x, 0.55, 0.45);
      migalhas(k.p.x, chao + 0.05, 5, 1.6, 2.2, 0);
      tremor(0.14, 0.12);
    }]]);
    roteiro('defesa', 0.05, [[0, function (k) {
      var x = k.p.x + k.dir * 0.48, y = k.p.y + 0.82;
      anelFrente(x, y, 0.72, 0.10, 0.16);
      arco(x, y, 0.2, k.dir, 0.85, 0, 0.14);
      riscos(x, y, 4, 5, k.dir);
      pisada(k, 0.28);
    }]]);
    roteiro('apanhar', 0.05, [[0, function (k) {
      migalhas(k.p.x, k.p.y + 0.85, 4, 1.8, 1.9, -k.dir);
    }]]);
    roteiro('apanharForte', 0.05, [[0, function (k) {
      migalhas(k.p.x, k.p.y + 0.80, 8, 2.8, 2.8, -k.dir);
      poeiraChao(k.p.x, 5, 2, 0.36, 0.34, 0.1);
    }]]);
    roteiro('ko', 0.05, [[0, function (k) { // chamar quando o corpo toca o chão
      poeiraChao(k.p.x, 12, 3, 0.5, 0.5, 0.35);
      anel(k.p.x, 1.3, 0.34, 0.14);
      racha(k.p.x, 0.9, 0.7);
      migalhas(k.p.x, chao + 0.08, 10, 2.2, 2.6, 0);
      tremor(0.3, 0.2);
    }]]);

    // Dash: bola viva com residuais curtos atrás do movimento
    function rolar(k, mov, intBola, vidaBola, intPo, tam) {
      if (cada(k, 0, intBola)) bola(k.p.x - mov * 0.30, k.p.y + 0.52, 1.02, vidaBola);
      if (cada(k, 1, intPo / Q.fator)) {
        fofo(k.p.x - mov * 0.42, chao + tam * 0.26, rnd(-0.25, 0.32), -mov * rnd(0.6, 1.8), rnd(0.15, 0.5), tam * rnd(0.75, 1.1), 0.27);
      }
    }
    var durDash = ZU_BAI.dash.durBase / ZU_BAI.velocidade;
    [['dash', 1], ['dashTras', -1]].forEach(function (d) {
      roteiro(d[0], durDash, [
        [0, function (k) {
          poeiraChao(k.p.x, 4, 1.8, 0.32, 0.26, 0.05);
          migalhas(k.p.x, chao + 0.1, 3, 1.8, 1.7, -k.dir * d[1]);
        }]
      ], function (k) { rolar(k, k.dir * d[1], 0.05, 0.15, 0.04, 0.32); });
    });

    // Entrada: mesmos 4,6 s, mesma coreografia, mesma voz
    var parou = M.entradaPara, batida = function (forca) {
      return function (k) {
        anel(k.p.x, 0.75 * forca, 0.24, 0.13);
        racha(k.p.x, 0.5 * forca, 0.45);
        migalhas(k.p.x, chao + 0.06, 3, 1.4, 2, -k.dir);
        tremor(0.08 * forca, 0.08);
      };
    };
    roteiro('entrada', ZU_BAI.entrada.dur, [
      [parou * 0.25, batida(0.9)],
      [parou * 0.50, batida(1.0)],
      [parou * 0.75, batida(1.15)],
      [parou, function (k) {
        racha(k.p.x, 1.35, 1.1, true);
        anel(k.p.x, 1.9, 0.42, 0.14);
        anel(k.p.x, 1.2, 0.34, 0.10, 0.09);
        poeiraChao(k.p.x, 16, 3.8, 0.52, 0.55, 0.38);
        migalhas(k.p.x, chao + 0.08, 16, 2.8, 3.4, 0);
        tremor(0.35, 0.28);
        marco('entrada', 'parou');
      }],
      [ZU_BAI.entrada.guardaEm, function (k) {
        anel(k.p.x, 0.85, 0.24, 0.11);
        poeiraChao(k.p.x, 4, 1.3, 0.28, 0.27, 0.24);
        marco('entrada', 'guarda');
      }]
    ], function (k, t) {
      if (t < parou) {
        rolar(k, k.dir, 0.15, 0.17, 0.065, 0.36);
        if (cada(k, 2, 0.11 / Q.fator)) migalhas(k.p.x - k.dir * 0.3, chao + 0.15, 1, 1.4, 2.2, -k.dir);
      } else if (t < M.entradaMigalhasAte && cada(k, 2, 0.15 / Q.fator)) {
        migalhaSobe(k.p.x, 0.85, chao + rnd(0.05, 0.5), 0.9);
      }
    });

    // Básicos: tempo lido da tabela do próprio arquivo
    function ini(g) { return g.dur * g.a0; }
    function meio(g) { return g.dur * (g.a0 + g.a1) * 0.5; }
    function ativo(g, t) { return t >= g.dur * g.a0 && t <= g.dur * g.a1; }

    roteiro('leve', B.leve.dur, [
      [ini(B.leve), function (k) {
        var m = ancora(k, 'maoD', 0.5, 0.95);
        arco(m.x, m.y, 0.12, k.dir, 0.5, 0.15, 0.11);
        fofo(m.x - k.dir * 0.12, m.y, -0.2, -k.dir * 0.8, 0.2, 0.22, 0.18);
      }]
    ]);
    roteiro('medio', B.medio.dur, [
      [B.medio.dur * 0.2, function (k) { pisada(k, 0.28); }],
      [ini(B.medio), function (k) {
        arco(k.p.x + k.dir * 0.52, k.p.y + 0.72, 0.15, k.dir, 0.95, 0, 0.15);
        poeiraChao(k.p.x, 4, 1.7, 0.32, 0.28, 0.15);
      }]
    ]);
    roteiro('pesado', B.pesado.dur, [
      [B.pesado.dur * 0.25, function (k) { pisada(k, 0.36); }],
      [ini(B.pesado), function (k) {
        arco(k.p.x + k.dir * 0.56, k.p.y + 0.72, 0.15, k.dir, 1.25, 0, 0.17);
      }],
      [meio(B.pesado), function (k) {
        var x = k.p.x + k.dir * 0.55;
        racha(x, 0.95, 0.6);
        anel(x, 1.15, 0.28, 0.14);
        poeiraChao(x, 9, 2.8, 0.42, 0.38, 0.2);
        migalhas(x, chao + 0.06, 8, 2, 2.9, 0);
        tremor(0.22, 0.14);
      }]
    ]);
    roteiro('baixo', B.baixo.dur, [
      [ini(B.baixo), function (k) {
        arco(k.p.x + k.dir * 0.6, chao + 0.2, 0.25, k.dir, 0.72, -0.25, 0.14);
      }]
    ], function (k, t) {
      if (ativo(B.baixo, t) && cada(k, 0, 0.028 / Q.fator)) {
        var m = ancora(k, 'peD', 0.65, 0.1);
        fofo(m.x, chao + 0.09, rnd(0, 0.35), k.dir * rnd(0.6, 2), 0.12, rnd(0.2, 0.32), 0.26);
      }
    });
    roteiro('aereo', B.aereo.dur, [
      [ini(B.aereo), function (k) {
        arco(k.p.x + k.dir * 0.42, k.p.y + 0.55, 0.15, k.dir, 1.05, -0.6, 0.15);
      }]
    ], function (k, t) {
      if (ativo(B.aereo, t) && cada(k, 0, 0.045 / Q.fator)) {
        fofo(k.p.x - k.dir * 0.32, k.p.y + 0.75, -0.3, -k.dir * 0.6, 0.9, 0.28, 0.2);
      }
    });
    roteiro('chute', B.chute.dur, [
      [B.chute.dur * 0.2, function (k) { pisada(k, 0.26); }],
      [ini(B.chute), function (k) {
        var m = ancora(k, 'peD', 0.62, 0.6);
        arco(m.x - k.dir * 0.12, m.y, 0.16, k.dir, 1.1, 0.35, 0.16);
        migalhas(m.x, m.y, 3, 1.8, 1.5, k.dir);
      }]
    ]);

    // Agarrão: senta, quica e sai com explosão
    var evAg = M.quiques.map(function (t, n) {
      return [t, function (k) {
        poeiraChao(k.a.x, 7, 2.3, 0.38, 0.32, 0.45);
        anel(k.a.x, 1.05 + n * 0.08, 0.24, 0.13);
        migalhas(k.a.x, chao + 0.15, 6, 2.1, 2.6, 0);
        if (n === 0) racha(k.a.x, 0.95, 1.1);
        tremor(0.18 + n * 0.03, 0.1);
      }];
    });
    evAg.push([M.agarraoSaida, function (k) {
      racha(k.a.x, 1.35, 0.9, true);
      anel(k.a.x, 1.9, 0.38, 0.14);
      anel(k.a.x, 1.2, 0.32, 0.10, 0.08);
      poeiraChao(k.a.x, 14, 3.6, 0.5, 0.46, 0.5);
      migalhas(k.a.x, chao + 0.1, 14, 2.8, 3.5, 0);
      tremor(0.45, 0.24);
      marco('agarrao', 'quedaNocaute');
    }]);
    roteiro('agarrao', ZU_BAI.agarrao.dur, evAg, function (k, t) {
      if (t > M.quiques[0] && t < M.agarraoSaida && cada(k, 0, 0.13 / Q.fator)) {
        var sd = Math.random() < 0.5 ? -1 : 1; // vítima raspando o chão
        fofo(k.a.x + sd * 0.7, chao + 0.07, 0.3, sd * 0.7, 0.15, 0.2, 0.24);
      }
    });

    // Belly Slam
    var bs = E.bellySlam;
    roteiro('bellySlam', bs.dur, [
      [bs.dur * bs.spawnU, function (k) {
        anel(k.p.x, 1.1, 0.28, 0.14);
        poeiraChao(k.p.x, 8, 2.6, 0.42, 0.34, 0.2);
        tremor(0.14, 0.1);
      }]
    ], function (k, t) {
      if (t < bs.dur * bs.spawnU) {
        if (cada(k, 0, 0.022 / Q.fator)) { // migalhas sugadas pra pança
          var a = rnd(0, 6.283), r = rnd(0.55, 0.85), v = 0.2;
          var x = k.p.x + k.dir * 0.32, y = k.p.y + 0.72;
          var i = sprite(3, x + Math.cos(a) * r, Math.max(chao + 0.05, y + Math.sin(a) * r), 0.1,
            -Math.cos(a) * r / v, -Math.sin(a) * r / v, 0.09, 0.05, v);
          S.arr[i] = 0; S.tom[i] = 1; S.vrot[i] = 8;
        }
      } else if (ativo(bs, t)) {
        if (cada(k, 0, 0.10)) arco(k.p.x + k.dir * 0.62, k.p.y + 0.70, 0.15, k.dir, 1.25, 0, 0.13);
        if (cada(k, 1, 0.05 / Q.fator)) {
          fofo(k.p.x - k.dir * 0.3, chao + 0.11, rnd(-0.25, 0.32), -k.dir * rnd(0.6, 1.8), 0.3, rnd(0.28, 0.42), 0.28);
        }
      }
    });

    // Rolling King
    var rk = E.rollingKing;
    function atropelo(k) {
      anel(k.p.x, 0.95, 0.26, 0.14);
      racha(k.p.x, 0.7, 0.5);
      migalhas(k.p.x, chao + 0.06, 4, 1.8, 2.6, -k.dir);
      tremor(0.13, 0.09);
    }
    roteiro('rollingKing', rk.dur, [
      [rk.dur * rk.spawnU, function (k) {
        anel(k.p.x, 1.15, 0.28, 0.14);
        poeiraChao(k.p.x, 8, 2.4, 0.4, 0.34, 0.15);
      }],
      [rk.dur * 0.32, atropelo], [rk.dur * 0.48, atropelo],
      [rk.dur * 0.64, atropelo], [rk.dur * 0.80, atropelo],
      [rk.dur * rk.a1, function (k) { // freada
        for (var n = qtd(5, F.poeira); n > 0; n--) {
          fofo(k.p.x + k.dir * 0.3, chao + 0.13, rnd(-0.3, 0.35), k.dir * rnd(1, 2.8), 0.3, rnd(0.3, 0.45), 0.32);
        }
      }]
    ], function (k, t) {
      if (!ativo(rk, t)) return;
      rolar(k, k.dir, 0.085, 0.15, 0.04, 0.42);
      if (cada(k, 2, 0.08 / Q.fator)) migalhas(k.p.x - k.dir * 0.3, chao + 0.2, 1, 1.9, 2.4, -k.dir);
    });

    // Earth Shake: a onda corre rente ao chão, o pulo escapa
    var es = E.earthShake, ONDAS = 6;
    roteiro('earthShake', es.dur, [
      [es.dur * es.spawnU, function (k) {
        k.ox = k.p.x + k.dir * 0.35;
        racha(k.ox, 1.25, 0.85, true);
        anel(k.ox, 1.9, 0.38, 0.14);
        anel(k.ox, 1.1, 0.30, 0.10, 0.07);
        poeiraChao(k.ox, 12, 3.4, 0.48, 0.44, 0.25);
        migalhas(k.ox, chao + 0.08, 12, 2.4, 3.6, 0);
        tremor(0.6, 0.4);
      }]
    ], function (k, t) {
      if (t < es.dur * es.spawnU) {
        if (cada(k, 0, 0.055 / Q.fator)) { // terra caindo do pé erguido
          var m = ancora(k, 'peD', 0.35, 0.5);
          migalhas(m.x, m.y, 1, 0.3, 0.2, 0);
        }
        return;
      }
      var u = (t - es.dur * es.a0) / (es.dur * (es.a1 - es.a0));
      while (k.n < ONDAS && u >= (k.n / ONDAS) * 0.8) {
        var x = k.p.x + k.dir * (0.95 + (M.terremotoAlcance - 0.4 - 0.95) * (k.n / (ONDAS - 1)));
        x += k.ox - (k.p.x + k.dir * 0.35);
        racha(x, 0.72, 0.5);
        if (k.n % 2 === 0) anel(x, 0.85, 0.24, 0.13);
        for (var n = qtd(3, F.poeira); n > 0; n--) {
          fofo(x + rnd(-0.3, 0.3), chao + 0.1, rnd(-0.3, 0.32), k.dir * rnd(0.2, 1), rnd(0.5, 1.1), rnd(0.28, 0.42), 0.32);
        }
        migalhas(x, chao + 0.05, 3, 0.9, 2.6, 0);
        tremor(0.12, 0.08);
        k.n++;
      }
    });

    // Royal Feast (t = 0 no início da cena)
    var rf = UL.royalFeast, sumir = rf.cineDur - 0.20;
    roteiro('royalFeast', rf.cineDur, [
      [0, function (k) {
        anel(k.p.x, 1.3, 0.4, 0.13);
        poeiraChao(k.p.x, 6, 1.8, 0.36, 0.4, 0.3);
      }],
      [M.banqueteSurge * 0.5, function (k) { anel(k.p.x, 1.6, 0.4, 0.13); }],
      [M.banqueteSurge, function (k) {
        k.ox = k.a.x;
        sombra(k.ox, 0.45, 1.5, M.banqueteCai - M.banqueteSurge);
        marco('royalFeast', 'banqueteSurge');
      }],
      [M.banqueteCai, function (k) {
        racha(k.ox, 2.1, 1.1, true);
        anel(k.ox, 2.9, 0.48, 0.13);
        anel(k.ox, 1.9, 0.38, 0.11, 0.09);
        poeiraChao(k.ox, 20, 5.0, 0.68, 0.55, 0.85);
        migalhas(k.ox, chao + 0.7, 22, 3.6, 4.4, 0);
        tremor(0.9, 0.4);
        marco('royalFeast', 'impacto');
      }],
      [M.pratosDesabam, function (k) {
        anel(k.ox, 1.7, 0.34, 0.12);
        poeiraChao(k.ox, 9, 2.8, 0.42, 0.38, 0.8);
        migalhas(k.ox - 0.8, chao + 0.1, 8, 1.8, 3, 0);
        migalhas(k.ox + 0.8, chao + 0.1, 8, 1.8, 3, 0);
        tremor(0.35, 0.2);
      }],
      [sumir, function (k) { poeiraChao(k.ox, 12, 1.8, 0.62, 0.36, 0.25); }],
      [rf.cineDur, function () { marco('royalFeast', 'quedaNocaute'); }]
    ], function (k, t) {
      if (t < M.banqueteSurge) {
        if (cada(k, 0, 0.045 / Q.fator)) migalhaSobe(k.p.x, 0.95, chao + rnd(0.05, 0.6), 2.6);
      } else {
        posarBanquete(k.ox, t, rf.cineDur);
        if (t < M.banqueteCai && cada(k, 0, 0.06 / Q.fator)) {
          migalhaSobe(k.ox, 1.0, banquete.malha.position.y + 0.9, 1.2);
        }
        if (t >= M.pratosDesabam) comer(k);
      }
    }, { fim: function () { banquete.malha.visible = false; largarComida(); } });

    // Pig Meteor (t = 0 no início da cena): cai SENTADO
    var pm = UL.pigMeteor;
    roteiro('pigMeteor', pm.cineDur + pm.recoverDur, [
      [0.05, function (k) { anel(k.p.x, 1.2, 0.35, 0.13); poeiraChao(k.p.x, 7, 2.2, 0.42, 0.4, 0.35); }],
      [M.meteoroCresceAte * 0.5, function (k) {
        anel(k.p.x, 1.9, 0.38, 0.13); poeiraChao(k.p.x, 7, 2.8, 0.52, 0.42, 0.7); tremor(0.18, 0.12);
      }],
      [M.meteoroSalto, function (k) {
        racha(k.p.x, 1.6, 0.8);
        anel(k.p.x, 2.4, 0.42, 0.13);
        poeiraChao(k.p.x, 12, 3.6, 0.62, 0.46, 0.7);
        migalhas(k.p.x, chao + 0.1, 8, 2.6, 3.6, 0);
        tremor(0.4, 0.2);
      }],
      [M.meteoroCai - 0.65, function (k) {
        k.ox = k.a.x;
        sombra(k.ox, 0.5, 2.0, 0.65);
      }],
      [M.meteoroCai, function (k) {
        cratera(k.ox, 2.0, 1.55);
        racha(k.ox, 3.1, 1.45, true);
        anel(k.ox, 3.8, 0.52, 0.12);
        anel(k.ox, 2.8, 0.44, 0.11, 0.08);
        anel(k.ox, 2.0, 0.36, 0.09, 0.17);
        poeiraChao(k.ox, 26, 6.0, 0.86, 0.68, 1.35);
        migalhas(k.ox - 1.1, chao + 0.15, 13, 3.4, 5, -1);
        migalhas(k.ox + 1.1, chao + 0.15, 13, 3.4, 5, 1);
        tremor(1.2, 0.55);
        marco('pigMeteor', 'impacto');
      }],
      [pm.cineDur, function (k) {
        marco('pigMeteor', 'quedaNocaute');
        anel(k.p.x, 1.6, 0.36, 0.11);
        poeiraChao(k.p.x, 6, 1.6, 0.44, 0.42, 0.6);
      }],
      [pm.cineDur + pm.recoverDur * 0.6, function (k) {
        anel(k.p.x, 0.9, 0.26, 0.11);
        poeiraChao(k.p.x, 4, 1.3, 0.3, 0.3, 0.25);
      }]
    ], function (k, t) {
      if (t < M.meteoroCresceAte) {
        if (cada(k, 0, 0.045 / Q.fator)) migalhaSobe(k.p.x, 0.8 + t * 1.2, chao + rnd(0.05, 0.6), 2.4);
      } else if (t > M.meteoroSalto && t < M.meteoroCai) {
        var caindo = k.p.y < k.uy - 0.001;
        if (caindo && cada(k, 0, 0.035 / Q.fator)) { // rastro curto acima dele
          fofo(k.p.x + rnd(-0.6, 0.6), k.p.y + 1.7 * k.esc, -0.6, rnd(-0.4, 0.4), 2.2, rnd(0.45, 0.7), 0.24);
        }
        if (caindo && cada(k, 1, 0.05)) {
          var i = sprite(3, k.p.x + rnd(-1.1, 1.1), k.p.y + rnd(0.4, 1.2) * k.esc, -0.5, 0, 9, 0.10, 0.04, 0.15);
          S.estica[i] = 0.55; S.arr[i] = 2;
        }
      } else if (t > M.meteoroCai + 0.3 && t < pm.cineDur - 0.3) {
        if (cada(k, 0, 0.12 / Q.fator)) { // poeira assentando nas bordas
          var sd = Math.random() < 0.5 ? -1 : 1;
          fofo(k.ox + sd * rnd(1.3, 2), chao + 0.16, rnd(-0.4, 0.35), sd * 0.4, 0.2, rnd(0.4, 0.6), 0.42);
        }
      }
      k.uy = k.p.y;
    });

    // Passiva e vitória
    roteiro('passiva', 1, [], function (k) {
      comer(k);
      if (cada(k, 0, 0.42)) migalhaSobe(k.p.x, 0.6, chao + rnd(0.1, 0.5), 0.8);
    }, { loop: true, fim: largarComida });
    roteiro('passivaCura', 0.05, [[0, function (k) { // chamar quando o jogo cura
      anel(k.p.x, 0.9, 0.4, 0.13);
      for (var n = qtd(8, F.migalhas); n > 0; n--) migalhaSobe(k.p.x, 0.65, chao + rnd(0.05, 0.7), 1.7);
    }]]);
    roteiro('vitoria', 1, [], function (k) {
      if (!halo.on) { halo.on = true; halo.t = 0; }
      halo.x = k.p.x; halo.y = k.p.y + 0.88; halo.z = k.p.z - 0.75 * lado;
      comer(k);
      if (cada(k, 0, 0.17 / Q.fator)) migalhaSobe(k.p.x, 1.0, chao + rnd(0.05, 0.8), 1.1);
    }, { loop: true, fim: function () { halo.on = false; largarComida(); } });

    // ---------- execução dos roteiros ----------
    var EXEC = [], seq = 0;
    for (var ie = 0; ie < 8; ie++) {
      EXEC.push({ r: null, id: 0, nome: '', c: null, t: 0, dt: 0, i: 0, n: 0, dir: 1, esc: 1,
        ox: 0, uy: 0, fixo: -1, ac: f32(3), p: new THREE.Vector3(), a: new THREE.Vector3() });
    }
    function encerrar(k) {
      var r = k.r;
      k.r = null; k.c = null;
      if (r && r.fim) r.fim();
    }
    function achar(id) {
      for (var i = 0; i < EXEC.length; i++) if (EXEC[i].r && EXEC[i].id === id) return EXEC[i];
      return null;
    }
    function rodar(k, dt) {
      var d = dt, r = k.r;
      if (k.fixo >= 0) { d = Math.max(0, k.fixo - k.t); k.fixo = -1; }
      k.dt = d; k.t += d;
      lerContexto(k);
      while (k.i < r.ev.length && k.t >= r.ev[k.i][0]) r.ev[k.i++][1](k);
      if (r.cont) r.cont(k, k.t);
      if (k.t >= r.dur) {
        if (r.loop) { k.t -= r.dur; k.i = 0; } else encerrar(k);
      }
    }

    // ---------- atualização dos pools ----------
    function passoSprites(dt) {
      var a = loteS.a, b = loteS.b, c = loteS.c, n = 0, j;
      if (halo.on) {
        halo.t += dt;
        var h = 2.35 * (1 - Math.pow(1 - Math.min(1, halo.t / 0.35), 3));
        a[0] = halo.x; a[1] = halo.y; a[2] = halo.z; a[3] = 0;
        b[0] = b[1] = Math.max(0.001, h); b[2] = 9; b[3] = (halo.t * 0.6) % 6.283;
        c[0] = 0; c[1] = 1;
        n = 1;
      }
      for (var i = 0; i < S.n; i++) {
        if (S.max[i] <= 0) continue;
        S.t[i] += dt;
        var u = S.t[i] / S.max[i];
        if (u >= 1) { S.max[i] = 0; continue; }
        var k = 1 / (1 + S.arr[i] * dt);
        S.vx[i] *= k; S.vz[i] *= k;
        S.vy[i] = (S.vy[i] - S.g[i] * dt) * k;
        S.x[i] += S.vx[i] * dt; S.y[i] += S.vy[i] * dt; S.z[i] += S.vz[i] * dt;
        if (S.quica[i] && S.y[i] < chao + 0.025 && S.vy[i] < 0) {
          S.y[i] = chao + 0.025;
          S.vy[i] *= -0.34; S.vx[i] *= 0.55; S.vz[i] *= 0.55; S.vrot[i] *= 0.4;
        }
        S.rot[i] += S.vrot[i] * dt;
        var e = 1 - (1 - u) * (1 - u) * (1 - u);
        var tam = S.t0[i] + (S.t1[i] - S.t0[i]) * e, larg = tam, rot = S.rot[i];
        if (S.estica[i] > 0) {
          rot = Math.atan2(S.vy[i], S.vx[i]);
          larg = tam * (1 + S.estica[i] * Math.sqrt(S.vx[i] * S.vx[i] + S.vy[i] * S.vy[i]));
        }
        var ero = S.ero[i];
        if (S.cel[i] === 8) ero *= 1 - u; // o anel afina até sumir
        else if (u > 0.3) ero += (1 - ero) * Math.pow((u - 0.3) / 0.7, 1.5);
        j = n * 4;
        a[j] = S.x[i]; a[j + 1] = S.y[i]; a[j + 2] = S.z[i]; a[j + 3] = rot * lado;
        b[j] = larg * S.flip[i] * lado; b[j + 1] = tam; b[j + 2] = S.cel[i]; b[j + 3] = ero;
        c[n * 2] = S.tom[i]; c[n * 2 + 1] = S.op[i];
        n++;
      }
      loteS.enviar(n);
    }
    function passoDecalques(dt) {
      var a = loteD.a, b = loteD.b, c = loteD.c, n = 0;
      for (var i = 0; i < D.n; i++) {
        if (D.max[i] <= 0) continue;
        D.t[i] += dt;
        if (D.t[i] < 0) continue;
        var u = D.t[i] / D.max[i];
        if (u >= 1) { D.max[i] = 0; continue; }
        var m = D.modo[i], r = D.r1[i], prog = 1, esp = 0, opac = 1, ero = 0;
        if (m === 0) {
          r = D.r0[i] + (D.r1[i] - D.r0[i]) * (1 - Math.pow(1 - u, 3));
          esp = D.esp[i] * (1 - u * u);
        } else if (m === 1) {
          r = D.r0[i] + (D.r1[i] - D.r0[i]) * u;
          opac = Math.min(1, u * 5);
        } else if (m === 2) {
          r = D.r0[i] + (D.r1[i] - D.r0[i]) * (1 - Math.pow(1 - Math.min(1, D.t[i] / 0.14), 3));
          opac = u > 0.82 ? (1 - u) / 0.18 : 1;
        } else {
          prog = Math.min(1, D.t[i] / 0.14);
          ero = Math.max(0, (u - 0.55) / 0.45);
        }
        var j = n * 4;
        a[j] = D.x[i]; a[j + 1] = chao + 0.015; a[j + 2] = D.z[i]; a[j + 3] = D.rot[i];
        b[j] = r * 2; b[j + 1] = r * 1.7; b[j + 2] = m; b[j + 3] = prog;
        c[j] = esp; c[j + 1] = opac; c[j + 2] = D.sem[i]; c[j + 3] = ero;
        n++;
      }
      loteD.enviar(n);
    }

    // ---------- API ----------
    var api = {
      ativa: true,

      tocar: function (nome, contexto) {
        var r = R[nome], k = null, i;
        if (!api.ativa || !r) return 0;
        contexto = contexto || {};
        for (i = 0; i < EXEC.length; i++) {
          if (r.loop && EXEC[i].r === r && EXEC[i].c.pos === contexto.pos) {
            EXEC[i].c = contexto;
            return EXEC[i].id;
          }
          if (!EXEC[i].r && !k) k = EXEC[i];
        }
        if (!k) {
          k = EXEC[0];
          for (i = 1; i < EXEC.length; i++) if (EXEC[i].id < k.id) k = EXEC[i];
          encerrar(k);
        }
        k.r = r; k.nome = nome; k.c = contexto; k.id = ++seq;
        k.t = k.dt = k.i = k.n = 0; k.fixo = -1;
        k.ac[0] = k.ac[1] = k.ac[2] = 0;
        lerContexto(k);
        k.ox = k.a.x; k.uy = k.p.y;
        if (nome === 'earthShake') k.ox = k.p.x + k.dir * 0.35;
        return k.id;
      },

      // Só no acerto confirmado pelo jogo
      contato: function (nome, ponto, dir) {
        if (!api.ativa || !ponto) return;
        var p = V.impacto[nome] || 0.7, x = ponto.x, y = ponto.y || chao + 0.8;
        dir = dir < 0 ? -1 : 1;
        zBase = ponto.z || 0;
        impacto(x, y, dir, p);
        if (nome === 'pesado' || nome === 'aereo') {
          poeiraChao(x, 5, 2.2, 0.36, 0.32, 0.2);
        } else if (nome === 'bellySlam' || nome === 'rollingKing') {
          racha(x, 1.35, 0.8, true);
          anel(x, 1.9, 0.38, 0.14);
          poeiraChao(x, 12, 3.6, 0.5, 0.42, 0.35);
          tremor(0.5, 0.24);
        } else if (nome === 'earthShake') {
          poeiraChao(x, 6, 2.2, 0.4, 0.36, 0.2);
        }
      },

      sincronizar: function (id, t) {
        var k = achar(id);
        if (k && t >= 0) k.fixo = t;
      },

      parar: function (id) {
        var k = achar(id);
        if (k) encerrar(k);
      },

      atualizar: function (dt) {
        if (!api.ativa) return;
        try {
          dt = dt > 0 ? Math.min(dt, 0.25) : 0;
          if (camera) lado = camera.matrixWorld.elements[0] < 0 ? -1 : 1;
          for (var i = 0; i < EXEC.length; i++) if (EXEC[i].r) rodar(EXEC[i], dt);
          var d = Math.min(dt, 0.05);
          passoDecalques(d);
          passoSprites(d);
        } catch (e) { // fail-safe: desliga a camada e a luta continua
          api.ativa = false;
          api.limpar();
          if (global.console) global.console.warn('[Zu Bai FX] desligada, usar visual antigo:', e);
        }
      },

      limpar: function () {
        for (var i = 0; i < EXEC.length; i++) if (EXEC[i].r) encerrar(EXEC[i]);
        S.max.fill(0);
        D.max.fill(0);
        halo.on = false;
        banquete.malha.visible = false;
        largarComida();
        loteS.enviar(0);
        loteD.enviar(0);
      },

      destruir: function () {
        api.limpar();
        api.ativa = false;
        if (raiz.parent) raiz.parent.remove(raiz);
        descartar.forEach(function (x) { x.dispose(); });
        descartar.length = 0;
      }
    };

    cena.add(raiz); // por último: se algo falhou antes, a cena fica intacta
    return api;
  }

  // Retorna null se falhar: o jogo mantém o visual antigo.
  ZU_BAI.criarCamada = function (opcoes) {
    try {
      return montarCamada(opcoes || {});
    } catch (e) {
      if (global.console) global.console.warn('[Zu Bai FX] não carregou, manter visual antigo:', e);
      return null;
    }
  };

  // OPCIONAL: escurece de leve a silhueta do corpo em marrom quente, pra
  // dar volume e separar do cenário sem borda branca. Não mexe em pose,
  // malha nem textura. Só materiais Standard/Phong. Retorna o desfazer.
  // Não usar se o material do Zu Bai for compartilhado com outro lutador.
  ZU_BAI.realcarCorpo = function (modelo, forca) {
    var feitos = [], f = (forca === undefined ? 0.35 : forca).toFixed(3);
    modelo.traverse(function (o) {
      var lista = !o.material ? [] : (Array.isArray(o.material) ? o.material : [o.material]);
      lista.forEach(function (m) {
        if (!(m.isMeshStandardMaterial || m.isMeshPhongMaterial)) return;
        for (var i = 0; i < feitos.length; i++) if (feitos[i].m === m) return;
        var antes = m.onBeforeCompile;
        var chave = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
        feitos.push({ m: m, antes: antes, chave: chave });
        m.onBeforeCompile = function (shader, renderer) {
          if (antes) antes.call(m, shader, renderer);
          shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', [
            '#include <dithering_fragment>',
            'float zbBorda = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);',
            'gl_FragColor.rgb *= mix(vec3(1.0), vec3(0.52, 0.40, 0.27), smoothstep(0.55, 0.92, zbBorda) * ' + f + ');'
          ].join('\n'));
        };
        m.customProgramCacheKey = function () {
          return 'zubai-' + f + (chave ? chave.call(m) : (antes ? antes.toString() : ''));
        };
        m.needsUpdate = true;
      });
    });
    return function desfazer() {
      feitos.forEach(function (x) {
        x.m.onBeforeCompile = x.antes;
        if (x.chave) x.m.customProgramCacheKey = x.chave; else delete x.m.customProgramCacheKey;
        x.m.needsUpdate = true;
      });
      feitos.length = 0;
    };
  };

  global.ZU_BAI_ANIMACOES_EFEITOS = ZU_BAI;
  if (typeof module !== 'undefined' && module.exports) module.exports = ZU_BAI;
})(typeof window !== 'undefined' ? window : globalThis);
