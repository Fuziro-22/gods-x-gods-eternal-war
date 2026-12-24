// ============================================================
// LOKI — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Loki, sem
//    substituir ATK.Loki / SPC.Loki / ULT.Loki /
//    FINAL_LIE_DEF do index.
// 2) A camada só DESENHA (fumaça verde veneno, faíscas nos
//    punhos/pés, cópias ilusórias, serpente de energia do
//    Venom Lie, explosões verde veneno, confete da vitória
//    falsa, dash de fumaça e efeitos da ENTRADA). Quem decide
//    dano, alcance, tempo, cooldown, acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Loki no index SOMENTE com
//    esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção. Se a
//    camada só desenhar a explosão, a integração garante a queda.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Loki ("Entrada e tudo", Pedro).
// 7) SEM ARMA, mãos livres, NUNCA adagas (Pedro, 18/12/2026):
//    nada na mão em nenhum estado — parado/andar/dash/entrada/
//    defesa/ataques/vitória. Poderes originais dele, nada
//    copiado dos outros lutadores. A serpente dele fica como
//    está (Pedro decidiu manter a atual, mais leve, e não
//    trocar por modelo pronto).
// 8) Só verde veneno de verdade (ficha): veneno vivo bem
//    distinto do verde esmeralda da Hella, núcleo claro da
//    mesma família, nunca esmeralda, nunca outra cor.
// 9) Rastros curtos que somem rápido, sem poluir a luta
//    (correção do Zeus). Projéteis nunca travados no ar.
//    Sem pixel art. Sem mudar gameplay, dano, alcance, tempo
//    ou ordem dos golpes.
//
// Identidade: Loki, o deus da mentira (panteão nórdico),
// 1,80 m, 1.000 HP, velocidade 1,5x, só verde veneno, sem
// arma, mãos livres. Irônico e provocador: cópias ilusórias,
// serpente de veneno e mentiras que viram verdade — contra
// ele, nem a própria vitória é confiável. Guarda debochada,
// mãos livres baixas, peso num pé, queixo erguido
// (GUARD_LOKI); pose parada totalmente ereta com o modelo
// novo (Pedro, 19/12/2026). Rig próprio re-rigado no Mixamo
// (não é mais o atalho da Hella): não deformar a pose dele.
//
// ------------------------------------------------------------
// COMO CHAMAR A CAMADA VISUAL (LOKI.visual, novo neste arquivo)
//
//   var L = window.LOKI_ANIMACOES_EFEITOS;
//   var fx = L.visual.criar(THREE, scene, {
//     chao: 0,            // altura do chão
//     frenteZ: 1,         // lado da câmera no eixo Z (1 ou -1)
//     maximo: 170,        // teto de partículas
//     corLinear: false,   // true se usar EffectComposer/OutputPass
//     aoNocaute: function (nome) { /* tocar o K.O. do oponente */ }
//   });                   // devolve null se falhar: use o visual antigo
//
//   Início da luta: fx.limpar(); fx.ligar({ loki, alvo, maoE,
//     maoD, peE, peD, joelhoD });
//     loki/alvo = raiz de cada lutador, com origem nos pés.
//     mãos/pés/joelho = ossos do rig do Loki (só leitura).
//     Aceita Object3D, {x,y,z} ou function(saida).
//   Todo frame:     fx.atualizar(dt);  // dt do jogo; 0 no hitstop
//   Começo da ação: fx.tocar(nome, { dur: duracaoReal });
//     nomes: entrada, dash, leve, medio, pesado, baixo, aereo,
//     chute, agarrao, liarsMirage, venomLie, falseGod,
//     armyOfLiesAvanco, armyOfLies, theFinalLie, vitoria
//     (agarrao, armyOfLies e theFinalLie: só quando conectar;
//     dur é opcional, sem ela vale o tempo desta tabela)
//   Golpe acertou:  fx.impacto(nome, posicaoOpcional);
//   Interrompido:   fx.parar();
//   Defesa:         fx.defesa(foiParry);
//   Levou golpe:    fx.apanhar(forte);
//   Cópias atuais:  fx.copias([obj, obj]);  no fim: fx.copias(null);
//   Serpente atual: fx.serpente(obj);  errou: fx.serpente(null);
//   False God sem teleporte num frame só: fx.troca(de, para);
//   Passiva:        fx.passiva(true, lokiFalso); fx.passiva(false);
//   Contorno e volume no corpo (uma vez, no load): fx.corpo(obj);
//   Fim da luta:    fx.limpar();   Sair de vez: fx.descartar();
//
//   Passo, pulo e aterrissagem são detectados sozinhos.
//   Eixo da luta = X, altura = Y, profundidade = Z, em metros.
//   Intensidades para ajustar no aparelho: L.visual.ajuste
// ============================================================
(function (global) {
  'use strict';

  var LOKI = {
    id: 'Loki',
    nome: 'Loki, o deus da mentira (panteão nórdico)',
    altura: 1.80,
    hp: 1000,
    velocidade: 1.5,
    cores: {
      fx: 0x64dd17,        // verde veneno principal (LOKI_C)
      claro: 0xa0ff3c,     // verde veneno claro (LOKI_LIGHT_C)
      nucleo: 0xa0ff3c,    // núcleo/brilho claro da mesma família (LOKI_LIGHT)
      escuro: 0x041406,    // preto esverdeado (LOKI_DARK, contorno/fumaça)
      dash: 0x76ff03,      // núcleo do dash verde veneno saturado (LOKI_DASH_PAL.core)
      dashEscuro: 0x1b5e20,
      dashMedio: 0x43a047,
      dashProfundo: 0x33691e
    },
    voz: {
      id: 'avocado_v2:vd2_r8_rep5k_3320_v068_28k_g5k', // opção 3 oficial: irônica e provocadora; nunca mexer no tom
      entrada: 'Trust me. Everything will go wrong for you.',
      vitoria: 'I lied. Again.',
      nota: 'seleção/entrada/vitória aprovadas, gritos dos 5 ataques aprovados, mix de gritos de dor em um áudio só, efeitos sem assobio',
      entradaAudio: 'assets/loki-entrada.mp3 (3,16 s, voz entra aos 0,35 s da entrada)'
    },
    semArma: {
      regra: 'SEM ARMA, mãos livres, NUNCA adagas em nenhum estado (parado/andar/dash/entrada/defesa/ataques/vitória); poderes originais dele, nada copiado dos outros lutadores; serpente dele fica como está (Pedro manteve a atual, mais leve)'
    },
    nomesEstilizados: ['ARMY OF LIES', 'THE FINAL LIE'], // aprovados por Pedro, manter exatos

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 3.6,
      descricao: 'Entra andando debochado de frente, faz reverência falsa e ri, falando na voz oficial aprovada, mãos livres o tempo todo.',
      vozEm: 0.35,
      descida: 'frontal: surge em fumaça verde veneno a 1,45 m do ponto, clarão e faíscas; voz aos 0,35s; anda debochado até o ponto até 1,20s com fumaça verde veneno no rastro; reverência falsa de frente de 1,20s a 2,35s (tronco dobra curto e ereto, um braço varre pra trás e o outro atravessa a barriga, cabeça baixa debochada, faíscas verde veneno girando ao redor); levanta rindo de cabeça pra trás e braços abertos debochados, fumaça verde veneno em volta até 3,3s; assume o idle debochado aos 3,3s, total 3,6s',
      guardaEm: 3.3,
      pulavel: true,
      efeitos: ['fumaça verde veneno e clarão no surgimento, mãos livres sem arma nenhuma',
        'fumaça verde veneno no rastro enquanto anda debochado até o ponto',
        'faíscas verde veneno girando ao redor dele na reverência falsa',
        'fumaça verde veneno em volta enquanto levanta rindo de cabeça pra trás',
        'idle debochado e ereto assumido no final, mãos livres baixas',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Loki tem rig próprio re-rigado no Mixamo (19/12/2026).
    // Clipes herdados no mixamo-clips.json: andar/corrida/
    // defesa/pulo do Reed, básicos de mãos livres do Killios
    // (soco/chute, sem arma), Liar's Mirage e Army of Lies
    // erguendo os braços comandando as cópias (Flames), Venom
    // Lie disparando a serpente (Antares), False God sentado
    // rindo fingindo cair (Sitting Laughing), The Final Lie
    // procedural nas chaves do DEF e vitória sentado no ar
    // rindo (Sitting Laughing). Do Zeus ficam só reação/K.O./
    // idle genéricos. Não deformar a pose dele.
    // Durações individuais dos clipes de movimento NÃO estão
    // escritas no index — não inventar; quem manda no tempo é
    // o jogo/clipe atual.
    movimento: {
      idle: { clip: 'idle (procedural debochado e totalmente ereto, mãos livres baixas, queixo erguido)' },
      andar: { clip: 'walk (do Reed)' },
      andarTras: { clip: 'walkback' },
      correr: { clip: 'run (do Reed)' },
      pular: { clip: 'jump (do Reed)' },
      apanhar: { clip: 'hit' },
      apanharForte: { clip: 'hitLarge' },
      defender: { clip: 'block (do Reed), mãos livres' },
      ko: { clip: 'ko' },
      olhar: { clip: 'looking' },
      arremessado: { clip: 'grabThrown' },
      guarda: 'GUARD_LOKI (pose exata do código; debochada, mãos livres baixas, peso num pé, queixo erguido)',
      paradoVivo: 'respiro leve na guarda debochada e ereta, mãos livres relaxadas afastadas do corpo, sem mudar a pose aprovada',
      defesa: 'mãos livres, sem arma; parry com clarão verde veneno próprio, sem assobio'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1,5x)
      recarga: 0.5,
      efeito: 'some em fumaça verde veneno rindo e reaparece do outro lado — corpo oculto no percurso, só a fumaça viaja, rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Loki reais; dano na tabela genérica) ----------
    // Socos e chutes de mãos livres (sem arma, nunca adagas)
    // com faíscas verde veneno nos punhos/pés, ritmo de
    // lutador 1,5x, guarda debochada.
    basicos: {
      leve:  { dmg: 30, dur: 0.26, a0: 0.34, a1: 0.62, reach: 1.02, push: 2.2, react: 0.18, lunge: 0.22, power: 0.55, anchor: 'handL', trailW: 0.10, clip: 'atkLight (básico de mãos livres do Killios)',
               efeito: 'jab verde veneno com faíscas no punho' },
      medio: { dmg: 55, dur: 0.36, a0: 0.42, a1: 0.68, reach: 1.08, push: 3.6, react: 0.28, lunge: 0.26, power: 0.85, anchor: 'handR', trailW: 0.12, clip: 'atkMed (básico de mãos livres do Killios)',
               efeito: 'cruzado verde veneno com faíscas no punho' },
      pesado:{ dmg: 90, dur: 0.56, a0: 0.48, a1: 0.74, reach: 1.16, push: 6.2, react: 0.42, lunge: 0.30, power: 1.0, anchor: 'handR', trailW: 0.15, clip: 'atkHeavy (básico de mãos livres do Killios)',
               efeito: 'soco pesado com explosão verde veneno no punho' },
      baixo: { dmg: 45, dur: 0.40, a0: 0.42, a1: 0.68, reach: 1.10, push: 3.2, react: 0.28, lunge: 0.20, power: 0.72, anchor: 'footL', trailW: 0.12, clip: 'atkLow (básico de mãos livres do Killios)',
               efeito: 'chute baixo verde veneno com faíscas no pé' },
      aereo: { dmg: 65, dur: 0.34, a0: 0.34, a1: 0.74, reach: 1.02, push: 4.0, react: 0.32, lunge: 0, power: 0.92, anchor: 'legR', trailW: 0.13, clip: 'atkAir (básico de mãos livres do Killios)',
               efeito: 'joelhada aérea verde veneno' },
      chute: { dmg: 50, dur: 0.42, a0: 0.42, a1: 0.70, reach: 1.18, push: 4.6, react: 0.32, lunge: 0.22, power: 0.88, anchor: 'footR', trailW: 0.13, clip: 'kick (básico de mãos livres do Killios)',
               efeito: 'chute circular verde veneno com faíscas no pé' }
    },

    // ---------- ESPECIAIS (SPC.Loki reais) ----------
    // Todos só verde veneno, poderes originais dele, nada
    // copiado dos outros lutadores. Danos marcados provisórios
    // no código atual — manter os valores do código.
    especiais: {
      liarsMirage: {
        label: "Liar's Mirage", dmg: 130, dur: 1.15, a0: 0.55, a1: 0.85,
        spawnU: 0.22, cd: 1.3, push: 5.6, react: 0.46, power: 1.0, reach: 6.5,
        anchor: 'handR', trailW: 0.14, clip: 'liarsMirageClip (Flames, braços erguidos comandando as cópias)',
        comportamento: 'duas cópias ilusórias verde veneno avançam e o golpe real vem atrás do oponente: o verdadeiro some em fumaça verde veneno, só as cópias avançam por 0,50s, e ele reaparece atrás do oponente explodindo energia verde veneno; mãos livres o tempo todo'
      },
      venomLie: {
        label: 'Venom Lie', dmg: 110, dur: 1.05, a0: 0.45, a1: 0.85,
        spawnU: 0.30, cd: 1.2, push: 3.4, react: 0.38, power: 0.9, reach: 6.8,
        anchor: 'handL', trailW: 0.13, clip: 'venomLieClip (Antares, disparo da serpente)',
        comportamento: 'serpente de energia verde veneno voa em S da mão até o oponente em 0,55s, morde e envenena aos poucos (veneno de 3,0s, 4 de dano a cada 0,5s); errando, morde o ar e some em fumaça, nunca presa no ar; a serpente dele fica como está'
      },
      falseGod: {
        label: 'False God', dmg: 135, dur: 1.35, a0: 0.55, a1: 0.90,
        spawnU: 0.18, cd: 1.4, push: 6.2, react: 0.48, power: 1.0, reach: 3.2,
        anchor: 'handR', trailW: 0.15, clip: 'falseGodClip (Sitting Laughing, sentado rindo fingindo cair)',
        comportamento: 'finge cair sentado rindo; quando o oponente chega perto (a partir de 0,55s, até 1,7 m) vira fumaça verde veneno e reaparece atrás dele explodindo energia; se o oponente não cair até 1,02s, ele só troca de lado sem explodir'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      armyOfLies: {
        label: 'Army of Lies', nomeEstilizado: 'ARMY OF LIES', dmg: 260, dashDur: 0.42, cineDur: 2.7,
        recoverDur: 0.9, cd: 6, dashSpeed: 6.2, reach: 2.7, anchor: 'handR', trailW: 0.15,
        clip: 'armyOfLies (Flames, braços erguidos comandando as cópias)',
        comportamento: 'avança; se conectar, a arena enche de cópias verde veneno rindo e atacando de todos os lados (6 cópias ao redor do oponente) e a verdadeira dá o golpe final com explosão verde veneno aos 80% da cena, derrubando ele em nocaute; errou o avanço, fica aberto na recuperação; mãos livres o tempo todo',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      theFinalLie: {
        label: 'The Final Lie', nomeEstilizado: 'THE FINAL LIE', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.2,
        recoverDur: 0.9, cd: 8, dashSpeed: 0, reach: 0, anchor: 'handR', trailW: 0.15,
        clip: 'procedural (rindo nas chaves do FINAL_LIE_DEF)',
        comportamento: 'a arena inteira fica verde veneno, o oponente enxerga a própria vitória e comemora com pulinhos, confete verde veneno e cópias do Loki rindo dos lados dele, e aos 2,20s da cena acorda no chão com explosão verde veneno — era tudo mentira e o golpe final já tinha acertado, e ele cai em nocaute',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'LOKI_GRAB_KEYS (chaves exatas do código)',
      dur: 2.0,
      comportamento: 'chega perto, sussurra uma mentira no ouvido (mão em concha na boca, inclinado, faíscas verde veneno no ouvido dele), o oponente fica parado acreditando e aos 1,45s ele empurra com explosão verde veneno jogando longe, 75 de dano provisório (70% de perto); mãos livres o tempo todo, sem arma nenhuma'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'God of Lies',
      comportamento: 'a cada 20s conta uma mentira ativa por 8s (primeira aos 20s; ciclo de 8s ativa + 12s de espera), com ícone/selo verde veneno na tela, um Loki falso ao lado do verdadeiro e a defesa do oponente mais fraca (chip defendido sobe de 10% pra 35%; parry continua desviando tudo). Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'sittingLaughing',
      comportamento: 'sentado no ar de perna cruzada, cabeça pra trás rindo e apontando pro caído, com fumaça verde veneno ao redor; mãos livres, sem arma nenhuma'
    }
  };

  // ============================================================
  // CAMADA VISUAL — só desenha, não decide nada da luta.
  // Todas as partículas saem em 1 draw call. O véu dos ultimates
  // é mais 1, só enquanto a cena dura. Nada de blending aditivo:
  // cada efeito tem contorno escuro, corpo saturado e núcleo
  // claro ainda verde, e some por erosão em vez de ficar
  // transparente. Por isso não lava em cenário claro.
  // ============================================================

  // Intensidades (1 = padrão, 0 = desliga)
  var AJ = {
    fumaca: 1,
    faiscas: 1,
    explosao: 1,
    confete: 1,
    veu: 1,        // arena verde veneno dos ultimates
    sombra: 1,     // sombra de contato no chão
    corpo: 1,      // contorno e volume no corpo (fx.corpo)
    sorriso: 1     // sorriso torto de fumaça, marca das mentiras dele
  };

  var FUMACA = 0, FAISCA = 1, ANEL = 2, ESTOURO = 3;
  var ARCO = 4, CONFETE = 5, DISCO = 6, SORRISO = 7;
  var PI = Math.PI;

  var FORCA = {
    leve: 0.42, medio: 0.6, pesado: 1.0, baixo: 0.52, aereo: 0.68, chute: 0.7,
    agarrao: 1.0, liarsMirage: 1.1, venomLie: 0.75, falseGod: 1.1
  };
  var ALTURA_GOLPE = {
    leve: 1.42, medio: 1.42, pesado: 1.3, baixo: 0.28, aereo: 1.15, chute: 1.1,
    agarrao: 1.2, liarsMirage: 1.2, venomLie: 1.25, falseGod: 1.15
  };

  // ---------- Atlas de formas (gerado uma vez, sem imagem externa) ----------
  var LOBOS = [0.42, 0.10, 0.46, 0.12, 0.46, 0.42, -0.36, 0.28, 0.48,
    -0.40, -0.22, 0.42, 0.10, -0.42, 0.46];

  function forma(cel, x, y) {
    var r = Math.sqrt(x * x + y * y), a = Math.atan2(y, x), h, w, t, i, dx, dy;
    switch (cel) {
      case FUMACA:
        h = 1 - r / 0.66;
        for (i = 0; i < LOBOS.length; i += 3) {
          dx = x - LOBOS[i]; dy = y - LOBOS[i + 1];
          w = 0.92 - Math.sqrt(dx * dx + dy * dy) / LOBOS[i + 2];
          if (w > h) h = w;
        }
        return h - 0.1 * (0.5 + 0.5 * Math.sin(x * 11 + y * 5) * Math.sin(y * 12 - x * 4));
      case FAISCA:
        t = x > 0.35 ? (1 - x) / 0.65 : (x + 1) / 1.35;
        if (t <= 0) return 0;
        w = 0.86 * Math.pow(t, 1.1);
        return Math.min(1 - Math.abs(y) / w, t * 1.6);
      case ANEL:
        w = 0.17 * (0.7 + 0.3 * Math.sin(a * 3 + 0.6));
        return 1 - Math.abs(r - 0.74) / w;
      case ESTOURO:
        w = 0.36 + 0.54 * Math.pow(Math.abs(Math.cos(a * 4.5)), 3) * (0.7 + 0.3 * Math.sin(a * 2 + 1));
        return 1 - r / w;
      case ARCO:
        t = (a + 1.9) / 3.4;
        if (t <= 0 || t >= 1) return 0;
        w = 0.25 * Math.sin(PI * Math.pow(t, 1.7));
        return w > 0.004 ? 1 - Math.abs(r - 0.7) / w : 0;
      case CONFETE:
        return Math.min(0.5, (0.9 - Math.max(Math.abs(x), Math.abs(y))) * 3.5);
      case DISCO:
        return 1 - r / 0.95;
      case SORRISO:
        if (Math.abs(x) > 0.89) return 0;
        t = y - 0.26 - 0.12 * x;
        h = Math.min(t - (-0.58 + 0.80 * x * x), (-0.12 + 0.22 * x * x) - t) / 0.23;
        return h * (0.35 + 0.65 * Math.min(1, Math.abs(Math.sin(x * 10.5)) * 3));
    }
    return 0;
  }

  function criarAtlas(THREE) {
    var S = 128, W = S * 4, H = S * 2, d = new Uint8Array(W * H * 4);
    var c, i, j, h, k, ox, oy;
    for (c = 0; c < 8; c++) {
      ox = (c % 4) * S; oy = Math.floor(c / 4) * S;
      for (j = 0; j < S; j++) {
        for (i = 0; i < S; i++) {
          h = forma(c, (i + 0.5) / S * 2 - 1, (j + 0.5) / S * 2 - 1);
          h = h < 0 ? 0 : (h > 1 ? 1 : h);
          k = ((oy + j) * W + ox + i) * 4;
          d[k] = d[k + 1] = d[k + 2] = Math.round(h * 255);
          d[k + 3] = 255;
        }
      }
    }
    var tex = new THREE.DataTexture(d, W, H, THREE.RGBAFormat);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  // ---------- Shaders ----------
  var VERT = [
    'attribute vec4 aPos;',
    'attribute vec4 aForma;',
    'attribute vec4 aCor;',
    'attribute vec4 aNuc;',
    'varying vec2 vUv;',
    'varying vec4 vCor;',
    'varying vec4 vNuc;',
    'varying vec2 vExtra;',
    'void main() {',
    '  vec2 q = position.xy;',
    '  float c = cos(aPos.w), s = sin(aPos.w);',
    '  vec2 p = q * aForma.xy;',
    '  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);',
    '  vec4 mv;',
    '  if (aForma.w > 0.5) {',
    '    mv = viewMatrix * vec4(aPos.x + p.x, aPos.y, aPos.z + p.y, 1.0);',
    '  } else {',
    '    mv = viewMatrix * vec4(aPos.xyz, 1.0);',
    '    mv.xy += p;',
    '  }',
    '  gl_Position = projectionMatrix * mv;',
    '  float lin = floor(aForma.z * 0.25 + 0.01);',
    '  float col = aForma.z - lin * 4.0;',
    '  vUv = (vec2(col, lin) + (q + 0.5) * 0.98 + 0.01) / vec2(4.0, 2.0);',
    '  vCor = aCor;',
    '  vNuc = aNuc;',
    '  float vol = aForma.z < 0.5 ? s * q.x + c * q.y : 1.0;',
    '  vExtra = vec2(vol, (aForma.z > 5.5 && aForma.z < 6.5) ? 1.0 : 0.0);',
    '}'
  ].join('\n');

  var FRAG = [
    'uniform sampler2D uMapa;',
    'uniform vec3 uBorda;',
    'varying vec2 vUv;',
    'varying vec4 vCor;',
    'varying vec4 vNuc;',
    'varying vec2 vExtra;',
    'void main() {',
    '  float h = texture2D(uMapa, vUv).r;',
    '  if (vExtra.y > 0.5) {',
    '    gl_FragColor = vec4(vCor.rgb, smoothstep(0.0, 0.7, h) * vNuc.a);',
    '  } else {',
    '    float k = (h - vCor.a) / max(0.001, 1.0 - vCor.a);',
    '    vec3 c = mix(vCor.rgb, vNuc.rgb, smoothstep(0.50, 0.58, k));',
    '    c *= 1.0 - 0.38 * (1.0 - smoothstep(-0.30, -0.05, vExtra.x));',
    '    c = mix(uBorda, c, smoothstep(0.11, 0.19, k));',
    '    gl_FragColor = vec4(c, smoothstep(0.0, 0.07, k) * vNuc.a);',
    '  }',
    '}'
  ].join('\n');

  // Véu: cobre a tela na profundidade de um ponto ATRÁS dos
  // lutadores. O cenário fica verde veneno e os corpos não.
  var VEU_VERT = [
    'uniform vec3 uCentro;',
    'varying vec2 vP;',
    'void main() {',
    '  vP = position.xy;',
    '  vec4 c = projectionMatrix * viewMatrix * vec4(uCentro, 1.0);',
    '  gl_Position = vec4(position.xy * c.w, c.z, c.w);',
    '}'
  ].join('\n');

  var VEU_FRAG = [
    'uniform float uA;',
    'uniform float uT;',
    'uniform vec3 uFundo;',
    'uniform vec3 uMeio;',
    'uniform vec3 uFx;',
    'varying vec2 vP;',
    'void main() {',
    '  float r = length(vP * vec2(1.0, 0.8) + vec2(0.0, 0.1));',
    '  float o = sin(vP.x * 5.0 + sin(vP.y * 4.0 - uT * 1.7) * 1.6 + uT * 0.6);',
    '  vec3 c = mix(uMeio, uFundo, smoothstep(0.25, 1.15, r));',
    '  float faixa = smoothstep(0.82, 0.88, o) * (1.0 - smoothstep(0.3, 1.1, r));',
    '  c = mix(c, uFx, faixa * 0.28);',
    '  gl_FragColor = vec4(c, uA);',
    '}'
  ].join('\n');

  // Cópias: opacas, em 3 tons de veneno, com fendas subindo pelo
  // corpo. Dá para ver que é ilusão sem usar transparência.
  var ILUSAO_FRAG = [
    'if (fract(vLkV.y * 9.0 + uLkT * 1.4) < 0.22) discard;',
    'vec3 lkN = normalize(vLkN);',
    'float lkF = 1.0 - abs(dot(lkN, normalize(vLkV)));',
    'float lkL = dot(lkN, vec3(0.36, 0.82, 0.44)) * 0.5 + 0.5;',
    'vec3 lkC = mix(uLkProfundo, uLkFx, smoothstep(0.42, 0.48, lkL));',
    'lkC = mix(lkC, uLkClaro, smoothstep(0.82, 0.88, lkL));',
    'lkC = mix(lkC, uLkClaro, step(0.92, fract(vLkV.y * 1.3 - uLkT * 0.9)) * 0.7);',
    'lkC = mix(lkC, uLkEscuro, smoothstep(0.58, 0.76, lkF));',
    'gl_FragColor = vec4(lkC, 1.0);'
  ].join('\n');

  // Corpo: borda escura separando do cenário e filete verde
  // veneno por baixo. Nunca borda branca.
  var CORPO_FRAG = [
    'vec3 lkN = normalize(vLkN);',
    'float lkF = 1.0 - abs(dot(lkN, normalize(vLkV)));',
    'float lkB = smoothstep(0.60, 0.86, lkF);',
    'gl_FragColor.rgb = mix(gl_FragColor.rgb, uLkEscuro, lkB * 0.55 * uLkForca);',
    'float lkR = smoothstep(0.50, 0.78, lkF) * (1.0 - smoothstep(-0.5, 0.25, lkN.y));',
    'gl_FragColor.rgb = mix(gl_FragColor.rgb, uLkFx, lkR * 0.42 * uLkForca);'
  ].join('\n');

  var DECL_FRAG = [
    'varying vec3 vLkN;', 'varying vec3 vLkV;', 'uniform float uLkT;', 'uniform float uLkForca;',
    'uniform vec3 uLkFx;', 'uniform vec3 uLkClaro;', 'uniform vec3 uLkProfundo;', 'uniform vec3 uLkEscuro;', ''
  ].join('\n');

  function criarCamada(THREE, cena, opts) {
    opts = opts || {};
    var chao = +opts.chao || 0;
    var frente = opts.frenteZ < 0 ? -1 : 1;
    var MAX = Math.max(80, Math.min(260, opts.maximo || 170));
    var RESERVA = 30; // vagas guardadas para impacto e faísca

    // ----- cores em valores de tela -----
    function rgb(hex) {
      var c = [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255], i;
      if (opts.corLinear) for (i = 0; i < 3; i++) c[i] = Math.pow(c[i], 2.2);
      return c;
    }
    var C = {
      fx: rgb(LOKI.cores.fx),
      claro: rgb(LOKI.cores.claro),
      escuro: rgb(LOKI.cores.escuro),
      dash: rgb(LOKI.cores.dash),
      profundo: rgb(LOKI.cores.dashProfundo)
    };
    function v3(c) { return new THREE.Vector3(c[0], c[1], c[2]); }

    // Sorteio próprio, para não mexer no Math.random do jogo
    var semente = 7919;
    function rnd() {
      semente = (semente * 16807) % 2147483647;
      return semente / 2147483647;
    }
    function entre(a, b) { return a + (b - a) * rnd(); }

    // ----- lote único de partículas -----
    var PASSO = 16;
    var dados = new Float32Array((MAX + 1) * PASSO);
    var buffer = new THREE.InstancedInterleavedBuffer(dados, PASSO, 1);
    if (buffer.setUsage && THREE.DynamicDrawUsage) buffer.setUsage(THREE.DynamicDrawUsage);

    function atributo(g, nome, at) {
      if (g.setAttribute) g.setAttribute(nome, at); else g.addAttribute(nome, at);
    }
    function quad(g, m) {
      atributo(g, 'position', new THREE.BufferAttribute(new Float32Array([
        -m, -m, 0, m, -m, 0, m, m, 0, -m, m, 0]), 3));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1));
    }

    var geo = new THREE.InstancedBufferGeometry();
    quad(geo, 0.5);
    atributo(geo, 'aPos', new THREE.InterleavedBufferAttribute(buffer, 4, 0));
    atributo(geo, 'aForma', new THREE.InterleavedBufferAttribute(buffer, 4, 4));
    atributo(geo, 'aCor', new THREE.InterleavedBufferAttribute(buffer, 4, 8));
    atributo(geo, 'aNuc', new THREE.InterleavedBufferAttribute(buffer, 4, 12));

    function contar(q) {
      if ('instanceCount' in geo) geo.instanceCount = q; else geo.maxInstancedCount = q;
    }
    contar(0);

    var atlas = criarAtlas(THREE);
    var mat = new THREE.ShaderMaterial({
      uniforms: { uMapa: { value: atlas }, uBorda: { value: v3(C.escuro) } },
      vertexShader: VERT, fragmentShader: FRAG,
      transparent: true, depthTest: true, depthWrite: false,
      side: THREE.DoubleSide, blending: THREE.NormalBlending,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    });
    var malha = new THREE.Mesh(geo, mat);
    malha.name = 'loki-fx';
    malha.frustumCulled = false;
    malha.renderOrder = 6;
    malha.raycast = function () {};
    cena.add(malha);

    // ----- véu dos ultimates -----
    var geoVeu = new THREE.BufferGeometry();
    quad(geoVeu, 1);
    var matVeu = new THREE.ShaderMaterial({
      uniforms: {
        uCentro: { value: new THREE.Vector3() }, uA: { value: 0 }, uT: { value: 0 },
        uFundo: { value: v3(rgb(0x0a2606)) }, uMeio: { value: v3(rgb(0x2f7a10)) }, uFx: { value: v3(C.fx) }
      },
      vertexShader: VEU_VERT, fragmentShader: VEU_FRAG,
      transparent: true, depthTest: true, depthWrite: false, side: THREE.DoubleSide
    });
    var veu = new THREE.Mesh(geoVeu, matVeu);
    veu.name = 'loki-veu';
    veu.frustumCulled = false;
    veu.renderOrder = -1;
    veu.raycast = function () {};
    cena.add(veu);
    var veuAlvo = 0, veuAgora = 0, veuRitmo = 9;
    var aquecer = 3; // desenha o véu invisível no começo para compilar cedo

    // ----- material das cópias e realce do corpo -----
    var U = {
      t: { value: 0 }, forca: { value: 1 }, fx: { value: v3(C.fx) }, claro: { value: v3(C.claro) },
      profundo: { value: v3(C.profundo) }, escuro: { value: v3(C.escuro) }
    };

    function injetar(shader, trecho) {
      var v = shader.vertexShader, f = shader.fragmentShader;
      var a = '#include <defaultnormal_vertex>', b = '#include <project_vertex>', c = '#include <dithering_fragment>';
      if (v.indexOf(a) < 0 || v.indexOf(b) < 0 || f.indexOf(c) < 0) return;
      shader.uniforms.uLkT = U.t;
      shader.uniforms.uLkForca = U.forca;
      shader.uniforms.uLkFx = U.fx;
      shader.uniforms.uLkClaro = U.claro;
      shader.uniforms.uLkProfundo = U.profundo;
      shader.uniforms.uLkEscuro = U.escuro;
      shader.vertexShader = 'varying vec3 vLkN;\nvarying vec3 vLkV;\n' +
        v.replace(a, a + '\nvLkN = normalize(transformedNormal);')
          .replace(b, b + '\nvLkV = -mvPosition.xyz;');
      shader.fragmentShader = DECL_FRAG + f.replace(c, c + '\n' + trecho);
    }

    var matIlusao = new THREE.MeshLambertMaterial({ color: LOKI.cores.fx });
    if ('skinning' in matIlusao) matIlusao.skinning = true; // versões antigas do Three
    matIlusao.onBeforeCompile = function (s) { injetar(s, ILUSAO_FRAG); };
    matIlusao.customProgramCacheKey = function () { return 'loki-ilusao'; };

    var vestidos = []; // { raiz, itens: [{ o, m }] }
    function vestir(raiz) {
      var i, itens = [];
      if (!raiz || !raiz.traverse) return;
      for (i = 0; i < vestidos.length; i++) if (vestidos[i].raiz === raiz) return;
      raiz.traverse(function (o) {
        if (!o.isMesh || !o.material) return;
        itens.push({ o: o, m: o.material });
        if (Array.isArray(o.material)) o.material = o.material.map(function () { return matIlusao; });
        else o.material = matIlusao;
      });
      vestidos.push({ raiz: raiz, itens: itens });
    }
    function despir(raiz) { // sem raiz = todas
      var i, j, v;
      for (i = vestidos.length - 1; i >= 0; i--) {
        v = vestidos[i];
        if (raiz && v.raiz !== raiz) continue;
        for (j = 0; j < v.itens.length; j++) v.itens[j].o.material = v.itens[j].m;
        vestidos.splice(i, 1);
      }
    }

    var corpos = []; // materiais do Loki com realce
    function realcar(m) {
      var i, antes, propria, chaveAntes, chave;
      if (!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
      for (i = 0; i < corpos.length; i++) if (corpos[i].m === m) return;
      propria = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
      antes = m.onBeforeCompile;
      chaveAntes = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
      chave = 'loki-corpo|' + (chaveAntes ? chaveAntes.call(m) : String(antes));
      corpos.push({ m: m, antes: propria ? antes : null, chave: chaveAntes });
      m.onBeforeCompile = function (s, r) {
        if (antes) antes.call(m, s, r);
        injetar(s, CORPO_FRAG);
      };
      m.customProgramCacheKey = function () { return chave; };
      m.needsUpdate = true;
    }
    function soltarCorpos() {
      var i, c;
      for (i = 0; i < corpos.length; i++) {
        c = corpos[i];
        if (c.antes) c.m.onBeforeCompile = c.antes; else delete c.m.onBeforeCompile;
        if (c.chave) c.m.customProgramCacheKey = c.chave; else delete c.m.customProgramCacheKey;
        c.m.needsUpdate = true;
      }
      corpos.length = 0;
    }

    // ----- pool de partículas -----
    function zerar(p) {
      p.cel = 0; p.cam = 1; p.x = p.y = p.z = 0; p.vx = p.vy = p.vz = 0;
      p.g = 0; p.arr = 0; p.rot = 0; p.vr = 0; p.sx = p.sy = 0.2; p.ini = 1; p.fim = 1;
      p.vida = 0.3; p.idade = 0; p.ei = 0.35; p.cor = C.fx; p.nuc = C.claro;
      p.alfa = 1; p.plano = 0; p.segue = 0; p.fase = 0;
      return p;
    }
    var vivos = [], n = 0, i0;
    for (i0 = 0; i0 < MAX; i0++) vivos.push(zerar({}));
    var LIXO = zerar({}); // recebe o que não coube, sem criar objeto novo

    // cam: 0 = chão, 1 = fumaça, 2 = faísca/impacto (por cima)
    function nova(cam) {
      var p, i;
      if (cam < 2 && n >= MAX - RESERVA) return zerar(LIXO);
      if (n >= MAX) {
        p = vivos[0];
        for (i = 0; i < n - 1; i++) vivos[i] = vivos[i + 1];
        vivos[n - 1] = p;
      } else {
        p = vivos[n++];
      }
      zerar(p);
      p.cam = cam;
      return p;
    }

    var folga = 1, mediaDt = 1 / 60; // corta quantidade se o aparelho engasgar
    function qtd(q, aj) { return aj > 0 ? Math.max(1, Math.round(q * folga * aj)) : 0; }

    // tom: 0 = veneno vivo, 1 = fumaça escura com miolo vivo, 2 = dash
    function fumaca(x, y, z, tam, vida, vx, vy, tom) {
      if (AJ.fumaca <= 0) return LIXO;
      var p = nova(1);
      p.cel = FUMACA; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy;
      p.sx = p.sy = tam * Math.sqrt(AJ.fumaca);
      p.vida = vida; p.arr = 3; p.ini = 0.55; p.fim = 1.15; p.ei = 0.3;
      p.rot = entre(0, 6.28); p.vr = entre(-1.6, 1.6);
      if (tom === 1) { p.cor = C.profundo; p.nuc = C.fx; } else if (tom === 2) { p.cor = C.dash; }
      return p;
    }
    function faisca(x, y, z, ang, vel, comp, vida) {
      if (AJ.faiscas <= 0) return LIXO;
      var p = nova(2);
      p.cel = FAISCA; p.x = x; p.y = y; p.z = z;
      p.vx = Math.cos(ang) * vel; p.vy = Math.sin(ang) * vel;
      p.rot = ang; p.segue = 1; p.sx = comp; p.sy = comp * 0.28;
      p.vida = vida; p.arr = 4; p.g = -3; p.fim = 0.35; p.ei = 0.3;
      return p;
    }
    function leque(x, y, z, q, ang, abertura, vel, comp, vida) {
      var i, k = qtd(q, AJ.faiscas);
      for (i = 0; i < k; i++) {
        faisca(x, y, z, ang + entre(-0.5, 0.5) * abertura, vel * entre(0.6, 1.15),
          comp * entre(0.7, 1.2), vida * entre(0.75, 1.2));
      }
    }
    function anel(x, y, z, tam, vida, plano) {
      var p = nova(plano ? 0 : 2);
      p.cel = ANEL; p.x = x; p.y = y; p.z = z; p.sx = p.sy = tam;
      p.vida = vida; p.ini = 0.3; p.fim = 1; p.ei = 0.25; p.plano = plano ? 1 : 0;
      p.rot = entre(0, 6.28);
      return p;
    }
    function estouro(x, y, z, tam, vida) {
      var p = nova(2);
      p.cel = ESTOURO; p.x = x; p.y = y; p.z = z; p.sx = p.sy = tam;
      p.vida = vida; p.ini = 0.55; p.fim = 1.1; p.ei = 0.25; p.rot = entre(0, 6.28);
      return p;
    }
    function arco(x, y, z, tam, vida, rot, plano) {
      var p = nova(plano ? 0 : 2);
      p.cel = ARCO; p.x = x; p.y = y; p.z = z; p.sx = tam * lado; p.sy = tam;
      p.vida = vida; p.rot = rot * lado; p.vr = 5 * lado; p.ini = 0.85; p.fim = 1.1;
      p.ei = 0.2; p.plano = plano ? 1 : 0;
      return p;
    }
    function sorriso(x, y, z, tam, vida) {
      if (AJ.sorriso <= 0) return LIXO;
      var p = nova(1);
      p.cel = SORRISO; p.x = x; p.y = y; p.z = z; p.sx = tam * lado; p.sy = tam;
      p.vida = vida; p.ini = 0.6; p.fim = 1.05; p.ei = 0.55; p.vy = 0.15;
      return p;
    }
    // Coluna de fumaça na frente do corpo: sumir e reaparecer
    function nuvem(x, y, z, q, esc, tom) {
      var i, u, lat, k = qtd(q, AJ.fumaca);
      for (i = 0; i < k; i++) {
        u = (i + 0.5) / k;
        lat = (i % 2 ? 1 : -1) * entre(0.08, 0.3);
        fumaca(x + lat, y + 0.15 + u * 1.6, z + frente * entre(0.28, 0.4),
          entre(0.6, 0.88) * esc, entre(0.28, 0.42), lat * 1.6, entre(0.4, 1.1), i % 3 === 1 ? 1 : tom || 0);
      }
    }
    function poeira(x, z, f) {
      var i, s;
      anel(x, chao + 0.03, z, 2.2 * f, 0.28, true);
      for (i = 0; i < 4; i++) {
        s = i % 2 ? 1 : -1;
        fumaca(x + s * 0.2, chao + 0.1, z + frente * 0.15, entre(0.28, 0.42) * f,
          entre(0.26, 0.38), s * entre(1.2, 2.4) * f, entre(0.3, 0.7), i < 2 ? 1 : 0);
      }
    }
    function explosao(x, y, z, f) {
      var i, a, k, zf = z + frente * 0.32;
      f *= AJ.explosao;
      if (f <= 0) return;
      k = qtd(2 + 3 * f, AJ.fumaca);
      for (i = 0; i < k; i++) {
        a = i / k * 2 * PI + entre(-0.3, 0.3);
        fumaca(x + Math.cos(a) * 0.15 * f, y + Math.sin(a) * 0.15 * f, zf - frente * 0.08,
          entre(0.42, 0.62) * f, entre(0.26, 0.4), Math.cos(a) * 2.4 * f, Math.sin(a) * 2.0 * f + 0.4, i % 3 === 0 ? 1 : 0);
      }
      anel(x, y, zf, 1.5 * f, 0.2, false);
      estouro(x, y, zf + frente * 0.03, 1.1 * f, 0.12);
      leque(x, y, zf + frente * 0.05, 5 + 4 * f, 0, 2 * PI, 5.5 * f, 0.3 * f, 0.24);
    }
    // Presas fechando de cima e de baixo
    function mordida(x, y, z, f) {
      var i, p, s, zf = z + frente * 0.36;
      for (i = 0; i < 4; i++) {
        s = i < 2 ? 1 : -1;
        p = faisca(x + (i % 2 ? 0.11 : -0.11) * f, y + s * 0.42 * f, zf, -s * PI / 2, 3.2 * f, 0.5 * f, 0.15);
        p.g = 0; p.arr = 0; p.sy = 0.16 * f; p.fim = 0.8;
      }
    }

    // ----- leitura dos atores (nunca escreve neles) -----
    var atores = {};
    var L = { x: 0, y: 0, z: 0 }, O = { x: 2, y: 0, z: 0 }, M = { x: 0, y: 0, z: 0 };
    var ant = { x: 0, y: 0, z: 0 }, temAnt = false, lado = 1;

    function ler(fonte, s) {
      var r, e;
      if (!fonte) return false;
      if (typeof fonte === 'function') {
        r = fonte(s);
        if (r === false) return false;
        if (r && r !== s && r.x !== undefined) { s.x = r.x; s.y = r.y; s.z = r.z || 0; }
        return true;
      }
      if (fonte.isObject3D) {
        if (fonte.updateWorldMatrix) fonte.updateWorldMatrix(true, false);
        e = fonte.matrixWorld.elements;
        s.x = e[12]; s.y = e[13]; s.z = e[14];
        return true;
      }
      if (fonte.x === undefined) return false;
      s.x = +fonte.x || 0; s.y = +fonte.y || 0; s.z = +fonte.z || 0;
      return true;
    }
    function lerAtores() {
      var d;
      ler(atores.loki, L);
      if (!ler(atores.alvo, O)) { O.x = L.x + lado * 1.4; O.y = L.y; O.z = L.z; }
      d = O.x - L.x;
      if (Math.abs(d) > 0.05) lado = d > 0 ? 1 : -1;
    }

    var listaCopias = null;
    function posCopia(i, total, s) {
      var a;
      if (listaCopias && listaCopias[i] && ler(listaCopias[i], s)) return;
      a = i / total * 2 * PI + 0.4;
      s.x = O.x + Math.cos(a) * 1.35; s.y = chao; s.z = O.z + Math.sin(a) * 0.9;
    }

    // ----- linha do tempo da ação atual -----
    var acao = null;
    var A = { nome: '', t: 0, ant: -1, esc: 1, dur: 0, primeira: true, fix: -1, n: 0, tem: 0, x: 0, y: 0, z: 0, x0: 0, z0: 0 };

    function em(a, tp) { return a.ant < tp && a.t >= tp; }
    function marcas(t, ini, fim, passo) {
      return t < ini ? 0 : Math.floor((Math.min(t, fim) - ini) / passo) + 1;
    }
    function cad(a, ini, fim, passo) {
      return Math.min(2, marcas(a.t, ini, fim, passo) - marcas(a.ant, ini, fim, passo));
    }
    function avisarNocaute(nome) {
      if (typeof opts.aoNocaute === 'function') opts.aoNocaute(nome);
    }

    var OSSO = { handL: 'maoE', handR: 'maoD', footL: 'peE', footR: 'peD', legR: 'joelhoD' };
    function ancora(g, nome, u, s) {
      if (ler(atores[OSSO[g.anchor]], s)) return;
      if (g.anchor === 'legR' && ler(atores.peD, s)) return;
      s.x = L.x + lado * (0.3 + g.reach * 0.6 * Math.sin(PI * Math.max(0, Math.min(1, u))));
      s.y = L.y + (ALTURA_GOLPE[nome] || 1.2);
      s.z = L.z;
    }

    // ---------- ENTRADA ----------
    function fxEntrada(a) {
      var k, i, ang, p, s;
      if (em(a, 0)) {
        estouro(L.x, L.y + 1.05, L.z - frente * 0.3, 2.3, 0.2);
        nuvem(L.x, L.y, L.z, 9, 1.05);
        leque(L.x, L.y + 0.9, L.z + frente * 0.45, 8, PI / 2, 4.4, 3.8, 0.28, 0.32);
        anel(L.x, chao + 0.03, L.z, 2.3, 0.35, true);
      }
      for (k = cad(a, 0.16, 1.18, 0.12); k > 0; k--) {
        s = a.n++ % 2 ? 1 : -1;
        fumaca(L.x + s * 0.16, chao + 0.13, L.z - frente * 0.18, entre(0.32, 0.46), 0.42, s * 0.35, 0.35, a.n % 3 === 0 ? 1 : 0);
      }
      // reverência: duas fileiras de faíscas girando abaixo do rosto
      for (k = cad(a, 1.2, 2.33, 0.05); k > 0; k--) {
        for (i = 0; i < 2; i++) {
          ang = a.t * 6.5 + i * PI;
          p = faisca(L.x + Math.cos(ang) * 0.62, L.y + 0.45 + 0.2 * Math.sin(a.t * 3 + i * 2),
            L.z + Math.sin(ang) * 0.4, Math.sin(ang) > 0 ? PI : 0, 0.9, 0.26, 0.22);
          p.g = 0;
        }
      }
      if (em(a, 1.75)) anel(L.x, chao + 0.03, L.z, 1.9, 0.4, true);
      // levanta rindo: fumaça sobe dos lados e por trás
      if (em(a, 2.4)) poeira(L.x, L.z, 0.7);
      if (em(a, 2.55)) sorriso(L.x, L.y + 2.2, L.z - frente * 0.35, 0.62, 0.6);
      for (k = cad(a, 2.38, 3.22, 0.1); k > 0; k--) {
        s = a.n++ % 2 ? 1 : -1;
        fumaca(L.x + s * entre(0.5, 0.72), L.y + entre(0.15, 0.6), L.z - frente * 0.3,
          entre(0.4, 0.58), 0.5, s * 0.25, entre(0.9, 1.5), a.n % 3 === 0 ? 1 : 0);
      }
      if (em(a, 3.3)) {
        anel(L.x, chao + 0.03, L.z, 1.5, 0.26, true);
        leque(L.x, chao + 0.15, L.z + frente * 0.25, 4, PI / 2, 2.6, 2.4, 0.2, 0.24);
      }
    }

    // ---------- DASH ----------
    function fxDash(a) {
      var k, p;
      if (em(a, 0)) {
        nuvem(L.x, L.y, L.z, 6, 0.9, 2);
        sorriso(L.x, L.y + 1.55, L.z + frente * 0.5, 0.42, 0.22);
      }
      for (k = cad(a, 0.02, a.dur, 0.025); k > 0; k--) {
        p = fumaca(L.x, L.y + entre(0.45, 1.25), L.z, entre(0.42, 0.58), 0.17, 0, 0.1, 2);
        p.sx *= 1.6; p.sy *= 0.6; p.rot = 0; p.vr = 0;
      }
      if (em(a, a.dur)) {
        nuvem(L.x, L.y, L.z, 5, 0.75, 2);
        leque(L.x, L.y + 0.9, L.z + frente * 0.4, 4, PI / 2, 4, 3, 0.22, 0.2);
      }
    }

    // ---------- BÁSICOS ----------
    function fxBasico(a) {
      var g = LOKI.basicos[a.nome], ini = g.a0 * g.dur, fim = g.a1 * g.dur, meio = (ini + fim) / 2;
      var p, d, dx, dy, k, zf, frenteAng = lado > 0 ? 0 : PI;
      if (a.t < ini - 0.04 || a.ant > fim) { a.tem = 0; return; }
      ancora(g, a.nome, (a.t - ini) / (fim - ini), M);
      zf = M.z + frente * 0.1;
      if (a.tem) { // rastro curto costurado no caminho real do membro
        dx = M.x - a.x; dy = M.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d > 0.03 && d < 0.9) {
          p = nova(2);
          p.cel = FAISCA; p.x = (M.x + a.x) / 2; p.y = (M.y + a.y) / 2; p.z = zf - frente * 0.06;
          p.rot = Math.atan2(dy, dx); p.sx = d * 1.9 + 0.06; p.sy = g.trailW * 1.7;
          p.vida = 0.09 + 0.03 * g.power; p.ei = 0.1; p.fim = 0.8;
        }
      }
      a.x = M.x; a.y = M.y; a.tem = 1;
      if (em(a, ini)) leque(M.x, M.y, zf, 2 + 2 * g.power, frenteAng, 1.6, 3.2, 0.2, 0.16);
      for (k = cad(a, ini, fim, 0.045); k > 0; k--) {
        faisca(M.x, M.y, zf, frenteAng + PI + entre(-0.9, 0.9), 1.8, 0.16 + 0.06 * g.power, 0.14);
      }
      if (!em(a, meio)) return;
      if (a.nome === 'pesado') {
        estouro(M.x, M.y, zf, 0.72, 0.11);
        anel(M.x, M.y, zf, 0.85, 0.16, false);
        leque(M.x, M.y, zf, 5, frenteAng, 2.2, 4.6, 0.28, 0.2);
        fumaca(M.x - lado * 0.12, M.y + 0.05, M.z, 0.36, 0.24, -lado * 0.9, 0.4, 1);
        fumaca(M.x - lado * 0.08, M.y - 0.08, M.z, 0.32, 0.26, -lado * 0.6, -0.1, 0);
      } else if (a.nome === 'baixo') {
        arco(L.x + lado * 0.25, chao + 0.05, L.z, 1.9, 0.16, 0.3, true);
        fumaca(M.x, chao + 0.08, M.z, 0.26, 0.24, lado * 1.4, 0.3, 1);
        fumaca(M.x - lado * 0.25, chao + 0.07, M.z, 0.2, 0.2, lado * 0.8, 0.25, 0);
      } else if (a.nome === 'chute') {
        arco(L.x + lado * 0.3, L.y + 1.05, L.z + frente * 0.15, 1.55, 0.14, -0.2, false);
      } else if (a.nome === 'aereo') {
        arco(L.x + lado * 0.15, L.y + 0.95, L.z + frente * 0.15, 1.15, 0.13, 0.7, false);
      }
    }

    // ---------- AGARRÃO ----------
    function fxAgarrao(a) {
      var k, p, ox, oy;
      ox = O.x - lado * 0.13; oy = O.y + 1.62;
      for (k = cad(a, 0.25, 1.4, 0.13); k > 0; k--) { // a mentira entrando no ouvido
        p = faisca(ox - lado * 0.2, oy + 0.07 * Math.sin(a.t * 14), O.z + frente * 0.22,
          lado > 0 ? 0 : PI, 1.0, 0.13, 0.18);
        p.g = 0;
      }
      for (k = cad(a, 0.3, 1.35, 0.3); k > 0; k--) {
        fumaca((L.x + O.x) / 2 + entre(-0.45, 0.45), chao + 0.1, L.z - frente * 0.2, 0.32, 0.4, entre(-0.3, 0.3), 0.3, a.n++ % 2);
        p = anel(ox, oy, O.z + frente * 0.25, 0.26, 0.22, false);
        p.ini = 1; p.fim = 0.35;
      }
      if (em(a, 1.45)) {
        explosao(O.x - lado * 0.2, O.y + 1.2, O.z, 1.0);
        leque(O.x, O.y + 1.2, O.z + frente * 0.35, 5, lado > 0 ? 0.15 : PI - 0.15, 0.7, 7, 0.42, 0.22);
        sorriso(L.x, L.y + 2.15, L.z - frente * 0.3, 0.5, 0.4);
      }
      for (k = cad(a, 1.5, 1.78, 0.05); k > 0; k--) {
        fumaca(O.x - lado * 0.2, O.y + 0.9, O.z - frente * 0.15, 0.32, 0.18, -lado * 0.4, 0.2, a.n++ % 2);
      }
    }

    // ---------- LIAR'S MIRAGE ----------
    function fxMirage(a) {
      var g = LOKI.especiais.liarsMirage, some = g.spawnU * g.dur, volta = some + 0.50;
      var k, i, u, z;
      for (k = cad(a, 0, some - 0.03, 0.05); k > 0; k--) {
        i = a.n++ % 2 ? 1 : -1;
        faisca(L.x + i * 0.4, L.y + 1.5, L.z + frente * 0.15, PI / 2 + i * 0.3, 2, 0.2, 0.2);
      }
      if (em(a, some)) {
        a.x0 = L.x; a.z0 = L.z;
        nuvem(L.x, L.y, L.z, 7, 1);
        sorriso(L.x, L.y + 1.6, L.z + frente * 0.5, 0.45, 0.3);
      }
      for (k = cad(a, some + 0.04, volta - 0.03, 0.06); k > 0; k--) {
        u = (a.t - some) / 0.50;
        for (i = 0; i < 2; i++) {
          if (!(listaCopias && listaCopias[i] && ler(listaCopias[i], M))) {
            z = i ? 0.45 : -0.45;
            M.x = a.x0 + (O.x - lado * 0.5 - a.x0) * u; M.y = chao; M.z = a.z0 + z;
          }
          fumaca(M.x - lado * 0.2, chao + 0.12, M.z - frente * 0.1, 0.3, 0.2, -lado * 0.6, 0.3, a.n++ % 2);
          faisca(M.x, M.y + entre(0.6, 1.3), M.z + frente * 0.2, lado > 0 ? PI : 0, 1.4, 0.24, 0.14);
        }
      }
      if (em(a, volta)) {
        nuvem(L.x, L.y, L.z, 6, 0.85);
        estouro((L.x + O.x) / 2, L.y + 1.2, L.z + frente * 0.35, 0.85, 0.12);
        leque((L.x + O.x) / 2, L.y + 1.2, L.z + frente * 0.4, 6, lado > 0 ? 0 : PI, 1.8, 5, 0.3, 0.2);
      }
    }

    // ---------- VENOM LIE ----------
    // A serpente continua sendo a do jogo. Aqui ficam só a carga,
    // o disparo e o que acompanha o voo dela (fx.serpente).
    function fxVenom(a) {
      var g = LOKI.especiais.venomLie, sai = g.spawnU * g.dur, k, ang, p;
      if (a.t > sai + 0.1) return;
      if (!ler(atores.maoE, M)) { M.x = L.x + lado * 0.5; M.y = L.y + 1.3; M.z = L.z; }
      for (k = cad(a, 0.03, sai - 0.05, 0.04); k > 0; k--) {
        ang = entre(0, 6.28);
        p = faisca(M.x + Math.cos(ang) * 0.36, M.y + Math.sin(ang) * 0.36, M.z + frente * 0.12, ang + PI, 2.6, 0.18, 0.13);
        p.g = 0; p.arr = 0;
      }
      if (em(a, sai)) {
        estouro(M.x, M.y, M.z + frente * 0.15, 0.62, 0.11);
        anel(M.x, M.y, M.z + frente * 0.15, 0.75, 0.16, false);
        leque(M.x, M.y, M.z + frente * 0.2, 5, lado > 0 ? 0 : PI, 1.1, 4.2, 0.26, 0.18);
        fumaca(M.x - lado * 0.1, M.y, M.z, 0.34, 0.26, -lado * 0.7, 0.3, 1);
      }
    }

    // ---------- FALSE GOD ----------
    function trocar(de, para) {
      nuvem(de.x, de.y || chao, de.z || 0, 6, 0.9);
      nuvem(para.x, para.y || chao, para.z || 0, 6, 0.85);
      A.tem = 1; // já virou fumaça: para o convite da armadilha
    }
    function fxFalseGod(a) {
      var g = LOKI.especiais.falseGod, senta = g.spawnU * g.dur, k, s;
      if (em(a, senta)) poeira(L.x, L.z, 0.65);
      if (a.tem) return;
      for (k = cad(a, senta + 0.08, 1.02, 0.1); k > 0; k--) {
        s = a.n++ % 2 ? 1 : -1;
        faisca(L.x + s * entre(0.35, 0.55), chao + 0.12, L.z + frente * 0.15, PI / 2 + s * 0.25, 1.9, 0.18, 0.26);
      }
      // poça de mentira pulsando no chão: é a armadilha esperando
      for (k = cad(a, senta + 0.1, 1.02, 0.24); k > 0; k--) {
        anel(L.x, chao + 0.03, L.z, 1.9, 0.3, true);
        fumaca(L.x - lado * 0.35, chao + 0.1, L.z - frente * 0.2, 0.3, 0.36, -lado * 0.2, 0.3, 1);
      }
    }

    // ---------- ARMY OF LIES ----------
    function fxAvanco(a) {
      var k;
      if (em(a, 0)) {
        poeira(L.x, L.z, 0.9);
        estouro(L.x, L.y + 1.1, L.z - frente * 0.3, 1.4, 0.13);
      }
      for (k = cad(a, 0.03, a.dur, 0.045); k > 0; k--) {
        fumaca(L.x - lado * 0.35, L.y + entre(0.15, 0.9), L.z - frente * 0.2, entre(0.34, 0.48), 0.2, -lado * 0.8, 0.2, a.n++ % 2);
        faisca(L.x + lado * 0.3, L.y + entre(0.8, 1.35), L.z + frente * 0.15, lado > 0 ? PI : 0, 2.2, 0.3, 0.13);
      }
    }
    function fxArmy(a) {
      var golpe = LOKI.ultimates.armyOfLies.cineDur * 0.8, i, k, dx, y, p;
      if (em(a, 0)) {
        veuAlvo = 0.62; veuRitmo = 10;
        estouro(O.x, O.y + 1.1, O.z - frente * 0.4, 2.2, 0.16);
        anel(O.x, chao + 0.03, O.z, 3.2, 0.4, true);
      }
      for (i = 0; i < 6; i++) {
        if (em(a, 0.08 + i * 0.12)) {
          posCopia(i, 6, M);
          nuvem(M.x, M.y, M.z - frente * 0.2, 3, 0.8);
          if (i % 2) sorriso(M.x, M.y + 2.1, M.z - frente * 0.2, 0.4, 0.45);
        }
      }
      for (k = cad(a, 0.5, golpe - 0.16, 0.14); k > 0; k--) {
        i = a.n++ % 6;
        posCopia(i, 6, M);
        dx = O.x - M.x; y = O.y + entre(0.55, 1.5);
        p = arco(O.x - (dx > 0 ? 0.15 : -0.15), y, O.z + frente * 0.35, entre(0.8, 1.05), 0.11, entre(-0.8, 0.8), false);
        p.sx = Math.abs(p.sx) * (dx > 0 ? 1 : -1);
        leque(O.x, y, O.z + frente * 0.4, 3, dx > 0 ? 0 : PI, 1.5, 4.2, 0.26, 0.17);
        fumaca(M.x, chao + 0.12, M.z - frente * 0.15, 0.36, 0.3, dx > 0 ? 0.8 : -0.8, 0.3, 1);
      }
      if (em(a, golpe)) { // o verdadeiro
        explosao(O.x, O.y + 1.15, O.z, 1.55);
        poeira(O.x, O.z, 1.35);
        sorriso(O.x, O.y + 2.35, O.z - frente * 0.4, 0.95, 0.5);
        veuAlvo = 0; veuRitmo = 7;
        avisarNocaute('armyOfLies');
      }
      if (em(a, golpe + 0.4)) poeira(O.x, O.z, 0.9);
    }

    // ---------- THE FINAL LIE ----------
    function fxFinal(a) {
      var acorda = 2.20, k, i, p, s;
      if (em(a, 0)) {
        veuAlvo = 0.88; veuRitmo = 12;
        estouro(O.x, O.y + 1.2, O.z - frente * 0.4, 2.8, 0.2);
        anel(O.x, chao + 0.03, O.z, 3.4, 0.45, true);
      }
      for (i = 0; i < 2; i++) {
        s = i ? 1 : -1;
        if (em(a, 0.16 + i * 0.12) || em(a, 1.15 + i * 0.15)) {
          if (!(listaCopias && listaCopias[i] && ler(listaCopias[i], M))) { M.x = O.x + s * 1.05; M.y = chao; M.z = O.z - 0.2 * frente; }
          if (a.t < 0.8) nuvem(M.x, M.y, M.z, 4, 0.8);
          sorriso(M.x, M.y + 2.15, M.z - frente * 0.2, 0.5, 0.7);
        }
      }
      for (k = AJ.confete > 0 ? cad(a, 0.2, acorda - 0.15, 0.06 / AJ.confete) : 0; k > 0; k--) {
        p = nova(1);
        p.cel = CONFETE; p.x = O.x + entre(-1.5, 1.5); p.y = chao + entre(2.4, 2.9); p.z = O.z + entre(-0.5, 0.5);
        p.vx = entre(-0.4, 0.4); p.vy = -1.3; p.arr = 0.4; p.g = -0.6;
        p.sx = entre(0.07, 0.11); p.sy = p.sx * 1.5; p.vida = 1.35; p.ei = 0.85;
        p.rot = entre(0, 6.28); p.vr = entre(-5, 5); p.fase = entre(0, 6.28);
        i = a.n++ % 3; p.cor = i === 0 ? C.fx : (i === 1 ? C.claro : C.profundo);
      }
      if (em(a, acorda)) { // era tudo mentira
        for (i = 0; i < n; i++) {
          p = vivos[i];
          if (p.cel === CONFETE) { p.vida = Math.min(p.vida, p.idade + 0.16); p.ei = 0; }
        }
        explosao(O.x, chao + 0.7, O.z, 1.65);
        poeira(O.x, O.z, 1.4);
        sorriso(O.x, chao + 2.0, O.z - frente * 0.4, 1.15, 0.65);
        veuAlvo = 0; veuRitmo = 11;
        avisarNocaute('theFinalLie');
      }
      if (em(a, acorda + 0.35)) poeira(O.x, O.z, 0.85);
    }

    // ---------- VITÓRIA ----------
    function fxVitoria(a) {
      var k, s;
      if (em(a, 0)) nuvem(L.x, L.y, L.z - frente * 0.5, 5, 0.9);
      if (em(a, 0.4)) sorriso(L.x, L.y + 2.3, L.z - frente * 0.4, 0.7, 0.9);
      for (k = cad(a, 0.1, 1e9, 0.17); k > 0; k--) {
        s = a.n++ % 2 ? 1 : -1;
        fumaca(L.x + s * entre(0.3, 0.75), L.y + entre(0.05, 0.4), L.z - frente * 0.3,
          entre(0.42, 0.62), 0.75, s * 0.2, entre(0.3, 0.7), a.n % 3 === 0 ? 1 : 0);
        if (a.n % 4 === 0) faisca(L.x + s * 0.6, L.y + 0.4, L.z + frente * 0.1, PI / 2, 1.4, 0.18, 0.35);
      }
    }

    var ACOES = {
      entrada: [fxEntrada, LOKI.entrada.dur],
      dash: [fxDash, LOKI.dash.durBase / LOKI.velocidade],
      agarrao: [fxAgarrao, LOKI.agarrao.dur],
      liarsMirage: [fxMirage, LOKI.especiais.liarsMirage.dur],
      venomLie: [fxVenom, LOKI.especiais.venomLie.dur],
      falseGod: [fxFalseGod, LOKI.especiais.falseGod.dur],
      armyOfLiesAvanco: [fxAvanco, LOKI.ultimates.armyOfLies.dashDur],
      armyOfLies: [fxArmy, LOKI.ultimates.armyOfLies.cineDur],
      theFinalLie: [fxFinal, LOKI.ultimates.theFinalLie.cineDur],
      vitoria: [fxVitoria, Infinity]
    };
    Object.keys(LOKI.basicos).forEach(function (b) { ACOES[b] = [fxBasico, LOKI.basicos[b].dur]; });

    function rodarAcao(dt) {
      var a = acao;
      if (!a) return;
      if (a.primeira) { a.primeira = false; }
      else {
        a.ant = a.t;
        a.t += dt / a.esc;
        if (a.fix >= 0) { a.t = Math.max(a.t, a.fix); a.fix = -1; }
      }
      ACOES[a.nome][0](a);
      if (acao === a && a.t > a.dur + 0.1) { acao = null; veuAlvo = 0; }
    }

    // ---------- passo, pulo e aterrissagem ----------
    var passo = 0, noAr = false, vyAnt = 0;
    function movimentoAuto(dt) {
      var dx, d, s, solo, f, nome = acao ? acao.nome : '';
      if (!temAnt) { ant.x = L.x; ant.y = L.y; ant.z = L.z; temAnt = true; noAr = L.y > chao + 0.08; return; }
      dx = L.x - ant.x; d = Math.abs(dx) + Math.abs(L.z - ant.z); s = dx >= 0 ? 1 : -1;
      solo = L.y <= chao + 0.08;
      if (d >= 0.6) {
        if (nome === 'falseGod' && !acao.tem) trocar(ant, L);
        passo = 0;
      } else if (nome !== 'entrada' && nome !== 'dash' && nome !== 'vitoria') {
        if (solo && noAr) {
          f = Math.min(1, 0.45 + Math.abs(vyAnt) * 0.07);
          poeira(L.x, L.z, f);
        } else if (!solo && !noAr) {
          fumaca(L.x - 0.12, chao + 0.08, L.z, 0.26, 0.24, -0.9, 0.3, 1);
          fumaca(L.x + 0.12, chao + 0.08, L.z, 0.26, 0.24, 0.9, 0.3, 0);
        } else if (solo) {
          passo += d;
          if (passo > 0.62) {
            passo = 0;
            f = dt > 0 && d / dt > 3 ? 0.3 : 0.18;
            fumaca(L.x - s * 0.14, chao + 0.07, L.z - frente * 0.1, f, 0.22, -s * 0.6, 0.35, 1);
          }
        }
      }
      if (dt > 0) vyAnt = (L.y - ant.y) / dt;
      noAr = !solo;
      ant.x = L.x; ant.y = L.y; ant.z = L.z;
    }

    // ---------- acompanhamento da serpente atual ----------
    var sFonte = null, sT = 0, sPar = 0, sAc = 0, sTem = false, sN = 0, S = { x: 0, y: 0, z: 0 };
    function fimSerpente(errou) {
      var i;
      if (errou && sTem) {
        mordida(S.x, S.y, S.z, 0.6);
        for (i = 0; i < 3; i++) fumaca(S.x + entre(-0.12, 0.12), S.y + entre(-0.1, 0.1), S.z + frente * 0.2, 0.36, 0.28, lado * 0.6, 0.4, i % 2);
      }
      sFonte = null; sTem = false;
    }
    function rodarSerpente(dt) {
      var dx, dy, d, some;
      if (!sFonte) return;
      sT += dt;
      some = sFonte.isObject3D && (!sFonte.parent || sFonte.visible === false);
      if (some || sT > 1.2 || !ler(sFonte, M)) { fimSerpente(true); return; }
      if (sTem) {
        dx = M.x - S.x; dy = M.y - S.y; d = Math.sqrt(dx * dx + dy * dy);
        if (dt > 0) sPar = d < 0.004 ? sPar + dt : 0;
        if (sPar > 0.2) { fimSerpente(true); return; } // parou no ar: encerra o rastro
        sAc += d;
        if (sAc > 0.13) {
          sAc = 0; sN++;
          fumaca(M.x - dx, M.y - dy, M.z - frente * 0.12, 0.22, 0.18, 0, 0.1, 1);
          if (sN % 2) faisca(M.x, M.y, M.z + frente * 0.12, Math.atan2(-dy, -dx) + entre(-0.5, 0.5), 1.5, 0.2, 0.14);
        }
      }
      S.x = M.x; S.y = M.y; S.z = M.z; sTem = true;
    }

    // ---------- veneno agindo aos poucos (3,0s, pulso a cada 0,5s) ----------
    var V = { t: 0, ant: -1 }, venenoOn = false;
    function rodarVeneno(dt) {
      var k, i, p;
      if (!venenoOn) return;
      V.ant = V.t; V.t += dt;
      for (k = cad(V, 0.5, 3.0, 0.5); k > 0; k--) {
        p = anel(O.x, O.y + 1.15, O.z + frente * 0.3, 0.7, 0.2, false);
        p.ini = 0.5;
        fumaca(O.x + entre(-0.2, 0.2), O.y + 1.35, O.z - frente * 0.15, 0.36, 0.38, 0, 0.8, 1);
        for (i = 0; i < 2; i++) faisca(O.x + (i ? 0.18 : -0.18), O.y + 1.05, O.z + frente * 0.28, -PI / 2, 0.8, 0.18, 0.3);
      }
      for (k = cad(V, 0.15, 2.9, 0.19); k > 0; k--) {
        fumaca(O.x + entre(-0.28, 0.28), O.y + entre(0.5, 1.2), O.z + frente * 0.25, 0.11, 0.3, 0, 0.7, 0);
      }
      if (V.t > 3.05) venenoOn = false;
    }

    // ---------- passiva God of Lies ----------
    var G = { t: 0, ant: -1 }, passivaOn = false, falso = null;
    function desligarPassiva(comFumaca) {
      if (!passivaOn) return;
      if (comFumaca && ler(falso, M)) nuvem(M.x, M.y, M.z, 4, 0.75);
      if (falso) despir(falso);
      passivaOn = false; falso = null;
    }
    function rodarPassiva(dt) {
      var k;
      if (!passivaOn) return;
      G.ant = G.t; G.t += dt;
      for (k = cad(G, 0.2, 8, 0.32); k > 0; k--) {
        if (ler(falso, M)) {
          fumaca(M.x + entre(-0.3, 0.3), chao + 0.1, M.z - frente * 0.15, 0.32, 0.42, 0, 0.4, 1);
          faisca(M.x + entre(-0.3, 0.3), chao + 0.35, M.z + frente * 0.1, PI / 2, 1.5, 0.16, 0.3);
        }
      }
      for (k = cad(G, 0.5, 8, 0.8); k > 0; k--) { // guarda do oponente rachando
        faisca(O.x - lado * 0.25, O.y + 1.25, O.z + frente * 0.28, -PI / 2 - lado * 0.4, 1.2, 0.17, 0.26);
        faisca(O.x - lado * 0.2, O.y + 0.95, O.z + frente * 0.28, -PI / 2 + lado * 0.3, 1.0, 0.14, 0.24);
      }
      if (G.t > 8.6) desligarPassiva(true); // segurança: a mentira dura 8s
    }

    // ---------- simulação e envio para a GPU ----------
    function simular(dt) {
      var i, w = 0, p, f;
      for (i = 0; i < n; i++) {
        p = vivos[i];
        p.idade += dt;
        if (p.idade >= p.vida) continue;
        p.vy += p.g * dt;
        f = p.arr > 0 ? Math.max(0, 1 - p.arr * dt) : 1;
        p.vx *= f; p.vy *= f; p.vz *= f;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (p.segue) { if (dt > 0 && p.vx * p.vx + p.vy * p.vy > 0.01) p.rot = Math.atan2(p.vy, p.vx); }
        else p.rot += p.vr * dt;
        if (w !== i) { vivos[i] = vivos[w]; vivos[w] = p; } // compacta sem trocar a ordem
        w++;
      }
      n = w;
    }
    function por(k, x, y, z, rot, sx, sy, cel, plano, cor, ero, nuc, alfa) {
      var o = k * PASSO;
      dados[o] = x; dados[o + 1] = y; dados[o + 2] = z; dados[o + 3] = rot;
      dados[o + 4] = sx; dados[o + 5] = sy; dados[o + 6] = cel; dados[o + 7] = plano;
      dados[o + 8] = cor[0]; dados[o + 9] = cor[1]; dados[o + 10] = cor[2]; dados[o + 11] = ero;
      dados[o + 12] = nuc[0]; dados[o + 13] = nuc[1]; dados[o + 14] = nuc[2]; dados[o + 15] = alfa;
    }
    function enviar() {
      var k = 0, cam, i, p, u, e, s, sy, alt, oculto;
      oculto = !atores.loki || atores.loki.visible === false || (acao && acao.nome === 'dash');
      if (AJ.sombra > 0 && !oculto) {
        alt = Math.max(0, L.y - chao);
        s = 1 / (1 + alt * 0.7);
        por(k++, L.x, chao + 0.015, L.z, 0, 1.15 * s, 0.62 * s, DISCO, 1, C.escuro, 0, C.escuro, Math.min(0.8, 0.45 * AJ.sombra) * s);
      }
      for (cam = 0; cam < 3; cam++) {
        for (i = 0; i < n; i++) {
          p = vivos[i];
          if (p.cam !== cam) continue;
          u = p.idade / p.vida;
          e = u <= p.ei ? 0 : Math.pow((u - p.ei) / (1 - p.ei), 1.3) * 0.98;
          s = p.ini + (p.fim - p.ini) * (1 - (1 - u) * (1 - u));
          sy = p.sy * s;
          if (p.cel === CONFETE) sy *= 0.25 + 0.75 * Math.abs(Math.cos(p.idade * 9 + p.fase));
          por(k++, p.x, p.y, p.z, p.rot, p.sx * s, sy, p.cel, p.plano, p.cor, e, p.nuc, p.alfa);
        }
      }
      contar(k);
      buffer.needsUpdate = true;
    }
    function rodarVeu(dt) {
      var i, z;
      veuAgora += (veuAlvo - veuAgora) * Math.min(1, dt * veuRitmo);
      if (veuAlvo === 0 && veuAgora < 0.01) veuAgora = 0;
      if (aquecer > 0) aquecer--;
      veu.visible = aquecer > 0 || (veuAgora > 0 && AJ.veu > 0);
      if (!veu.visible) return;
      z = (L.z - O.z) * frente < 0 ? L.z : O.z;
      z -= frente * 1.9;
      if (listaCopias) {
        for (i = 0; i < listaCopias.length; i++) {
          if (ler(listaCopias[i], M) && (M.z - z) * frente < 0.6) z = M.z - frente * 0.6;
        }
      }
      matVeu.uniforms.uCentro.value.set((L.x + O.x) / 2, chao + 1, z);
      matVeu.uniforms.uA.value = Math.min(0.95, veuAgora * AJ.veu);
      matVeu.uniforms.uT.value = U.t.value;
    }

    // ---------- API ----------
    var viva = true;

    function limpar() {
      acao = null; n = 0; contar(0);
      venenoOn = false; sFonte = null; sTem = false;
      passivaOn = false; falso = null; listaCopias = null;
      veuAlvo = 0; veuAgora = 0; matVeu.uniforms.uA.value = 0; veu.visible = false;
      temAnt = false; noAr = false; passo = 0; vyAnt = 0;
      despir();
    }
    function descartar() {
      if (!viva) return;
      viva = false;
      limpar();
      soltarCorpos();
      if (malha.parent) malha.parent.remove(malha);
      if (veu.parent) veu.parent.remove(veu);
      geo.dispose(); mat.dispose(); atlas.dispose();
      geoVeu.dispose(); matVeu.dispose(); matIlusao.dispose();
    }
    // Se algo der errado, a camada se desliga e a luta continua
    function seguro(fn) {
      return function () {
        if (!viva) return false;
        try { return fn.apply(null, arguments); } catch (erro) {
          if (global.console) global.console.warn('[Loki] camada visual desligada:', erro);
          try { descartar(); } catch (e2) { viva = false; }
          return false;
        }
      };
    }

    return {
      ativa: function () { return viva; },
      ligar: seguro(function (a) { atores = a || {}; temAnt = false; lerAtores(); return true; }),

      tocar: seguro(function (nome, d) {
        var def = ACOES[nome];
        if (!def) return false;
        veuAlvo = 0;
        lerAtores();
        A.nome = nome; A.t = 0; A.ant = -1; A.primeira = true; A.fix = -1; A.n = 0; A.tem = 0;
        A.x0 = L.x; A.z0 = L.z; A.dur = def[1];
        A.esc = d && d.dur > 0 && isFinite(def[1]) ? d.dur / def[1] : 1;
        acao = A;
        return true;
      }),
      // t = segundos reais desde o começo da ação, se o jogo quiser forçar
      sincronizar: seguro(function (t) { if (acao) acao.fix = t / acao.esc; return true; }),
      parar: seguro(function () { acao = null; veuAlvo = 0; return true; }),

      impacto: seguro(function (nome, pos) {
        var f = FORCA[nome], x, y, z, ang;
        if (!f) return false; // ultimates já explodem na própria cena
        lerAtores();
        if (pos && ler(pos, M)) { x = M.x; y = M.y; z = M.z; }
        else { x = O.x - lado * 0.18; y = O.y + ALTURA_GOLPE[nome]; z = O.z; }
        ang = lado > 0 ? 0 : PI;
        if (nome === 'venomLie') {
          fimSerpente(false);
          mordida(x, y, z, 1);
          explosao(x, y, z, f);
          V.t = 0; V.ant = -1; venenoOn = true;
          return true;
        }
        if (nome === 'agarrao') return true; // o empurrão já explode aos 1,45s
        if (f >= 1) {
          explosao(x, y, z, f);
          leque(x, y, z + frente * 0.4, 4, ang, 0.8, 7, 0.4, 0.2);
          if (nome === 'pesado') poeira(O.x, O.z, 0.6);
          else sorriso(O.x, O.y + 2.2, O.z - frente * 0.35, 0.7, 0.45);
          return true;
        }
        estouro(x, y, z + frente * 0.35, 1.05 * f + 0.15, 0.1);
        leque(x, y, z + frente * 0.4, 3 + 5 * f, ang, 1.7, 3 + 3.5 * f, 0.18 + 0.16 * f, 0.2);
        if (f > 0.5) anel(x, y, z + frente * 0.33, 1.2 * f, 0.16, false);
        if (f > 0.65) fumaca(x, y, z + frente * 0.25, 0.4 * f, 0.26, lado * 1.2, 0.4, 1);
        if (nome === 'baixo') fumaca(x, chao + 0.08, z, 0.26, 0.26, lado * 1.5, 0.3, 1);
        return true;
      }),

      defesa: seguro(function (parry) {
        var x, y;
        lerAtores();
        x = L.x + lado * 0.42; y = L.y + 1.15;
        arco(x - lado * 0.3, y, L.z + frente * 0.25, parry ? 1.25 : 0.95, parry ? 0.18 : 0.13, 0.15, false);
        leque(x, y, L.z + frente * 0.3, parry ? 7 : 3, lado > 0 ? 0 : PI, 2.4, parry ? 4.6 : 2.6, parry ? 0.28 : 0.18, 0.18);
        if (parry) {
          estouro(x, y, L.z + frente * 0.32, 0.85, 0.13);
          anel(x, y, L.z + frente * 0.3, 1.15, 0.2, false);
        }
        return true;
      }),

      apanhar: seguro(function (forte) {
        lerAtores();
        fumaca(L.x - lado * 0.2, L.y + 1.1, L.z - frente * 0.15, forte ? 0.46 : 0.28, 0.26, -lado * 1.3, 0.3, 1);
        leque(L.x, L.y + 1.15, L.z + frente * 0.25, forte ? 4 : 2, lado > 0 ? PI : 0, 1.4, 2.8, 0.18, 0.18);
        if (forte) fumaca(L.x - lado * 0.1, chao + 0.08, L.z, 0.3, 0.28, -lado * 1.4, 0.3, 0);
        return true;
      }),

      copias: seguro(function (lista) {
        var i;
        if (listaCopias) for (i = 0; i < listaCopias.length; i++) despir(listaCopias[i]);
        listaCopias = lista && lista.length ? lista.slice() : null;
        if (listaCopias) for (i = 0; i < listaCopias.length; i++) vestir(listaCopias[i]);
        return true;
      }),

      serpente: seguro(function (obj) {
        if (!obj) { fimSerpente(true); return true; }
        sFonte = obj; sT = 0; sPar = 0; sAc = 0; sN = 0; sTem = false;
        return true;
      }),
      veneno: seguro(function (on) { venenoOn = !!on; V.t = 0; V.ant = -1; return true; }),
      troca: seguro(function (de, para) { trocar(de, para); return true; }),

      passiva: seguro(function (on, obj) {
        if (!on) { desligarPassiva(true); return true; }
        desligarPassiva(false);
        passivaOn = true; falso = obj || null; G.t = 0; G.ant = -1;
        if (falso) {
          vestir(falso);
          if (ler(falso, M)) { nuvem(M.x, M.y, M.z, 5, 0.85); sorriso(M.x, M.y + 2.15, M.z - frente * 0.2, 0.45, 0.6); }
        }
        return true;
      }),

      corpo: seguro(function (raiz) {
        if (!raiz || !raiz.traverse) return false;
        raiz.traverse(function (o) {
          if (!o.isMesh || !o.material) return;
          if (Array.isArray(o.material)) o.material.forEach(realcar); else realcar(o.material);
        });
        return true;
      }),

      atualizar: seguro(function (dt) {
        dt = dt > 0 ? Math.min(dt, 0.05) : 0;
        if (dt > 0) {
          mediaDt += (dt - mediaDt) * 0.05;
          if (mediaDt > 0.026) folga = 0.6; else if (mediaDt < 0.020) folga = 1;
        }
        U.t.value = (U.t.value + dt) % 1000;
        U.forca.value = Math.min(1.5, AJ.corpo);
        lerAtores();
        movimentoAuto(dt);
        rodarAcao(dt);
        rodarSerpente(dt);
        rodarVeneno(dt);
        rodarPassiva(dt);
        simular(dt);
        enviar();
        rodarVeu(dt);
        return true;
      }),

      limpar: seguro(function () { limpar(); return true; }),
      descartar: descartar
    };
  }

  LOKI.visual = {
    ajuste: AJ,
    // Devolve null se não der para montar: mantenha o visual antigo
    criar: function (THREE, cena, opts) {
      THREE = THREE || global.THREE;
      if (!THREE || !cena) return null;
      try { return criarCamada(THREE, cena, opts); } catch (erro) {
        if (global.console) global.console.warn('[Loki] camada visual não montou:', erro);
        return null;
      }
    }
  };

  global.LOKI_ANIMACOES_EFEITOS = LOKI;
  if (typeof module !== 'undefined' && module.exports) module.exports = LOKI;
})(typeof window !== 'undefined' ? window : globalThis);
