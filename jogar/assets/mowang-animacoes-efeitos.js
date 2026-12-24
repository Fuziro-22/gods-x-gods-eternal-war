// ============================================================
// MOWANG — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — valores REAIS do código atual do
// teste (teste-jogavel-reed-e-killios) + camada visual.
//
// O objeto de dados é o MESMO de antes: nenhum valor, nome,
// tempo ou dano mudou. A novidade é a camada que DESENHA:
//   MOWANG_ANIMACOES_EFEITOS.criarCamada(opcoes)
//
// COMO LIGAR NO INDEX:
//   var fx = MOWANG_ANIMACOES_EFEITOS.criarCamada({
//     THREE: THREE, scene: scene, camera: camera,
//     chao: 0,                 // altura do chão
//     qualidade: 'media',      // 'baixa' | 'media' | 'alta'
//     saidaLinear: false,      // true se houver EffectComposer
//     sombra: true,            // false se o jogo já tem sombra
//     // opcionais (i = 0 direita, 1 esquerda; preencha v):
//     // pontaBastao: function (i, v) {},
//     // maoBastao:   function (i, v) {},
//     // cabeca:      function (v) {},
//     // bastaoNoAr:  function (i, v) {}, // ver item 7
//     // aoNocaute:   function (nome) {}  // ver item 5
//   });
//   fx.definirLutadores(raizMowang, raizOponente);
//   fx.iniciar('leve');            // no 1o quadro do golpe
//   fx.impacto('leve');            // só quando o JOGO acertar
//   fx.atualizar(dt);              // 1x por quadro (0 no hitstop)
//   fx.atualizar(dt, tempoGolpe);  // opcional: relógio do jogo
//   fx.evento('aterrissar');       // passo, pular, aterrissar,
//                                  // defesa, parry, apanhar,
//                                  // apanharForte, queda
//   fx.passiva(true);              // jogo avisa: vida cheia
//   fx.interromper();              // ela foi interrompida
//   fx.limpar();                   // SEMPRE entre lutas
//   fx.descartar();                // ao sair da arena
//   fx.aquecer(renderer);          // na tela de carregamento
//
//   Nomes de iniciar(): entrada, vitoria, dash, leve, medio,
//   pesado, baixo, aereo, chute, homeRunAzul, doubleSwing,
//   bullCharge, agarrao, grandSlamAvanco, grandSlam,
//   blueMoonHomerun. Nos dois ultimates, chamar no início da
//   CENA (tempo 0 = início da cena, não do avanço).
//   Extras: iniciar('homeRunAzul', { projetil: objeto3D })
//   segue a bola do jogo; iniciar('dash', { dirMov: -1 }).
//
// REGRAS:
// 1) Camada só visual: não substituir ATK.Mowang / SPC.Mowang /
//    ULT.Mowang / BLUE_MOON_HOMERUN_DEF do index.
// 2) Quem decide dano, alcance, tempo, cooldown, acerto e queda
//    é o jogo.
// 3) Fail-safe: se a camada falhar, fx.ativa vira false. Nesse
//    caso manter o visual antigo e não travar a luta.
// 4) Desligar efeitos duplicados da Mowang no index SOMENTE com
//    fx.ativa === true e a camada conferida no aparelho.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em nocaute, sem exceção. Esta camada NÃO
//    toca essa animação: só desenha e chama aoNocaute(nome) no
//    fim da cena. A integração garante a queda mesmo sem o
//    aviso, inclusive com fx.ativa === false.
// 6) A ENTRADA faz parte do pacote. Chamar iniciar('entrada')
//    com ela já posicionada no começo do desfile.
// 7) DOIS BASTÕES BRANCOS COM FITA AZUL NO CABO, um em cada
//    mão, SEMPRE (Pedro, 20/12/2026). Esta camada nunca toca
//    nos holders. assets/mowang-bastao.glb com prioridade 1 e
//    retry (até 3 tentativas), nunca em fundo atrás dos
//    preloads. Única exceção: Blue Moon Homerun, holders
//    escondidos de 0,35s da cena até a recuperação. Se o index
//    já desenha os bastões voando, passar bastaoNoAr (a camada
//    só põe os arcos neles). Sem bastaoNoAr, a camada desenha
//    os dois bastões no ar: aí desligar os do index.
// 8) LUA AZUL REMOVIDA (Pedro, 20/12/2026): sem lua, halo ou
//    anel orbital na cabeça dela em nenhum momento. A lua só
//    existe no Blue Moon Homerun, atrás dos lutadores, e some
//    na hora do impacto.
// 9) Tudo azul rainha saturado, contorno azul-escuro e núcleo
//    claro ainda azul. Mistura normal, nunca aditiva, para não
//    estourar em cenário claro. Sem copiar outro lutador.
// 10) Rastros curtos. Todo efeito tem vida finita: projétil
//    nunca fica travado no ar. Sem pixel art. Sem mudar
//    gameplay, dano, alcance, tempo ou ordem dos golpes.
//
// DESEMPENHO: 1 geometria, 1 material e 1 InstancedMesh para
// todos os efeitos (1 draw call; 0 quando não há nada na tela),
// pool fixo e nenhuma textura.
//
// Identidade: Mowang, a rainha boi (panteão chinês), 22ª,
// 1,75 m, 1.050 HP, velocidade normal (1x), azul rainha.
// Ereta, queixo erguido, dois bastões prontos (GUARD_MOWANG).
// Rig próprio no afk.ai, atlas 4096 limpo, sem cauda, fechada e
// perfeita no celular de Pedro: não deformar a pose dela.
// ============================================================
(function (global) {
  'use strict';

  var MOWANG = {
    id: 'Mowang',
    nome: 'Mowang, a rainha boi (panteão chinês)',
    altura: 1.75,
    hp: 1050,
    velocidade: 1.0,
    cores: {
      fx: 0x2f7bff,        // azul rainha principal (MOWANG_C)
      claro: 0x9fd0ff,     // azul claro (MOWANG_LIGHT_C)
      nucleo: 0xcfe6ff,    // núcleo claro azul-branco dos arcos/estrelas
      escuro: 0x081a3a,    // azul quase preto (contorno/profundidade do dash)
      dash: 0x2f7bff,      // núcleo do dash azul saturado (MOWANG_DASH_PAL.core)
      dashProfundo: 0x123a7a,
      dashMedio: 0x1d55b8,
      dashVivo: 0x5aa2ff   // azul vivo dos anéis/chifres espectrais
      // Bastões BRANCOS com fita AZUL no cabo; energia azul/branco.
    },
    voz: {
      id: 'avocado_v2:vd3_vd2_r82_rep5k_0142_v068_28k_g5k', // opção 4 das grossas oficial: feminina bem grossa, áspera/rouca e autoritária; vel. 90 falas / 100 gritos e dor, nunca mexer no tom
      selecao: 'I am Mowang, queen of the bulls. I do not ask for permission. Kneel, or be trampled.',
      entrada: 'Kneel. Your queen has arrived.',
      vitoria: 'Trampled. As all who defy me.',
      nota: 'seleção/entrada/vitória aprovadas, gritos dos 5 ataques aprovados, 3 gritos de dor aprovados, efeitos sem assobio',
      entradaAudio: 'assets/mowang-entrada.mp3 (3,21 s, voz entra aos 0,65 s da entrada)'
    },
    bastoes: {
      modelo: 'assets/mowang-bastao.glb',
      maos: 'um em cada mão (direita e esquerda)',
      regra: 'SEMPRE nas mãos dela, brancos com fita azul no cabo, em todos os estados (parado/andar/dash/entrada/defesa/ataques/vitória); nunca somem nem ficam invertidos; carregamento prioridade 1 com retry (até 3 tentativas no código atual), nunca em fundo atrás dos preloads; holders nascem já nas mãos, orientação por estado no index. Única exceção: arremessados girando no Blue Moon Homerun (0,35s da cena até a recuperação) e voltando às mãos no fim'
    },
    lua: {
      regra: 'lua azul REMOVIDA totalmente (Pedro, 20/12/2026): sem lua/halo/anel orbital na cabeça dela em nenhum momento, inclusive passiva e vitória. A lua azul colossal com anéis orbitais SÓ existe no Blue Moon Homerun, atrás do plano dos lutadores, nunca sobre o rosto dela, explodindo e sumindo no impacto'
    },
    nomesEstilizados: ['Grand Slam', 'Blue Moon Homerun'], // aprovados por Pedro, manter exatos, azul rainha

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 3.8,
      descricao: 'Desfila ereta sobre tapete de luz azul, com pilares de estádio e estrelas azuis, falando na voz grossa aprovada, dois bastões sempre nas mãos. Sem lua/halo na cabeça.',
      vozEm: 0.65,
      desfile: 'frontal: surge a 1,65 m do ponto de entrada com tapete de luz azul no chão, pilares de estádio atrás e estrelas azuis; desfila ereta de rainha até o ponto em 2,15s, voz aos 0,65s, estrelas azuis ao redor no caminho; ao parar, arco azul crescente grande, anel de choque azul e explosão de estrelas azuis com tremor leve de câmera; estrelas azuis ao redor até 3,35s; assume a guarda ereta de rainha aos 3,5s, total 3,8s',
      guardaEm: 3.5,
      pulavel: true,
      efeitos: ['tapete de luz azul desfilando no chão, bastões brancos de fita azul nas duas mãos o tempo todo sem sumir nem inverter',
        'pilares de luz de estádio azuis atrás dela e estrelas azuis ao redor no desfile',
        'arco azul crescente grande, anel de choque azul e explosão de estrelas azuis ao parar ereta',
        'guarda ereta de rainha assumida no final, dois bastões prontos nas mãos',
        'SEM lua, halo ou anel orbital na cabeça dela em nenhum momento da entrada',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais reaproveitados no código) ----------
    // Mowang tem rig próprio no afk.ai (atlas 4096 limpo, sem
    // cauda). No mixamo-clips.json ela mistura fontes afk,
    // nunca o pacote inteiro de um só lutador: idle do Zeus,
    // andar do Reed, recuar da Eve, corrida do Killios,
    // defesa do Thanatos, pulo do Sun, dano leve da Eve, dano
    // pesado do Exel, K.O. do Asif, olhar do Killios;
    // básicos: leve do Reed, médio/aéreo do Killios, pesado
    // do Thanatos, baixo da Eve, chute do Sun; especiais:
    // Home Run Azul no Antares do Reed (homeRunAzulClip),
    // Double Swing no Ragnarok do Killios (doubleSwingClip),
    // Bull Charge no Execution do Thanatos (bullChargeClip);
    // ultimates: Grand Slam no Ragnarok do Killios
    // (grandSlam) e Blue Moon Homerun no Flames do Reed
    // (blueMoonHomerun). Agarrão procedural dos dois lados
    // (MOWANG_GRAB_KEYS). Durações individuais dos clipes de
    // movimento NÃO estão escritas no index — não inventar;
    // quem manda no tempo é o jogo/clipe atual. Não deformar
    // a pose dela.
    movimento: {
      idle: { clip: 'idle (do Zeus; procedural ereto de rainha, queixo erguido, dois bastões prontos nas mãos, respiro leve)' },
      andar: { clip: 'walk (do Reed)' },
      andarTras: { clip: 'walkback (da Eve)' },
      correr: { clip: 'run (do Killios)' },
      pular: { clip: 'jump (do Sun)' },
      apanhar: { clip: 'hit (da Eve)' },
      apanharForte: { clip: 'hitLarge (do Exel)' },
      defender: { clip: 'block (do Thanatos), bastões cruzados à frente do peito, base firme e ereta de rainha, queixo erguido' },
      ko: { clip: 'ko (do Asif)' },
      olhar: { clip: 'looking (do Killios, olhando com desprezo)' },
      arremessado: { clip: 'grabThrown (da Eve)' },
      guarda: 'GUARD_MOWANG (pose exata do código; rainha totalmente ereta, queixo erguido, dois bastões brancos de fita azul prontos nas mãos)',
      paradoVivo: 'respiro leve na guarda ereta de rainha, sem mudar a pose aprovada; com a vida cheia, só estrelas azuis saindo dos bastões (Queen\'s Pride), NENHUMA lua/halo na cabeça',
      defesa: 'bastões cruzados à frente do peito, base firme e ereta de rainha, queixo erguido; parry com desvio azul próprio, sem assobio; bastões sempre nas mãos'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1x)
      recarga: 0.5,
      efeito: 'disparada girando os dois bastões com rastro azul e imagens residuais azuis atrás dela, bastões sempre nas mãos, rastro curto que some rápido, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Mowang reais; dano na tabela genérica) ----------
    // Bastonadas alternadas com os dois bastões brancos de
    // fita azul, arcos azuis crescentes; bastões nas mãos em
    // todos, sem sumir nem inverter.
    basicos: {
      leve:  { dmg: 30, dur: 0.27, a0: 0.34, a1: 0.62, reach: 1.22, push: 2.6, react: 0.19, lunge: 0.28, power: 0.60, anchor: 'blade', trailW: 0.12, clip: 'atkLight (do Reed)',
               efeito: 'bastonada rápida azul com arco crescente' },
      medio: { dmg: 55, dur: 0.39, a0: 0.42, a1: 0.70, reach: 1.28, push: 4.0, react: 0.31, lunge: 0.32, power: 0.90, anchor: 'blade', trailW: 0.15, clip: 'atkMed (do Killios)',
               efeito: 'arco azul com o outro bastão' },
      pesado:{ dmg: 90, dur: 0.57, a0: 0.48, a1: 0.76, reach: 1.32, push: 6.8, react: 0.45, lunge: 0.34, power: 1.05, anchor: 'blade', trailW: 0.17, clip: 'atkHeavy (do Thanatos)',
               efeito: 'descendente com os dois bastões rachando o chão em azul' },
      baixo: { dmg: 45, dur: 0.43, a0: 0.42, a1: 0.70, reach: 1.26, push: 3.6, react: 0.31, lunge: 0.28, power: 0.76, anchor: 'blade', trailW: 0.14, clip: 'atkLow (da Eve)',
               efeito: 'varredura baixa dos bastões com arco azul rente ao chão' },
      aereo: { dmg: 65, dur: 0.37, a0: 0.34, a1: 0.74, reach: 1.24, push: 4.4, react: 0.35, lunge: 0, power: 0.96, anchor: 'blade', trailW: 0.15, clip: 'atkAir (do Killios)',
               efeito: 'mergulho aéreo com os dois bastões e arco azul' },
      chute: { dmg: 50, dur: 0.43, a0: 0.42, a1: 0.70, reach: 1.24, push: 4.8, react: 0.33, lunge: 0.24, power: 0.90, anchor: 'footR', trailW: 0.14, clip: 'kick (do Sun)',
               efeito: 'chute com arco azul, bastões sempre nas mãos' }
    },

    // ---------- ESPECIAIS (SPC.Mowang reais) ----------
    // Poderes só azul/branco de rainha, sem lua na cabeça.
    // Danos marcados provisórios no código atual — manter os
    // valores do código.
    especiais: {
      homeRunAzul: {
        label: 'Home Run Azul', dmg: 130, dur: 1.05, a0: 0.30, a1: 0.90,
        spawnU: 0.26, cd: 1.3, push: 8.2, react: 0.52, power: 1.0, reach: 5.2,
        anchor: 'blade', trailW: 0.16, clip: 'homeRunAzulClip (Antares do Reed, swing de home run)',
        comportamento: 'bastonada colossal lança uma bola-cometa de energia azul girando com rastro espiral que explode no oponente e joga ele longe; bola pequena de projétil, nunca lua na cabeça dela, nunca travada no ar; bastões nas mãos o tempo todo'
      },
      doubleSwing: {
        label: 'Double Swing', dmg: 140, dur: 1.20, a0: 0.26, a1: 0.92,
        spawnU: 0.18, cd: 1.3, push: 7.4, react: 0.50, power: 1.0, reach: 5.6,
        anchor: 'blade', trailW: 0.16, clip: 'doubleSwingClip (Ragnarok do Killios, giro com dois bastões)',
        comportamento: 'avança girando os dois bastões num redemoinho azul de arcos crescentes alternados que corta de todos os lados, sequência de cortes e o final joga longe; bastões nas mãos o tempo todo'
      },
      bullCharge: {
        label: 'Bull Charge', dmg: 135, dur: 1.15, a0: 0.28, a1: 0.92,
        spawnU: 0.20, cd: 1.35, push: 8.0, react: 0.52, power: 1.0, reach: 6.2,
        anchor: 'blade', trailW: 0.16, clip: 'bullChargeClip (Execution do Thanatos, investida de chifres)',
        comportamento: 'investida de rainha boi com chifres espectrais azuis gigantes, chão rachando em azul com anéis de choque, atropela o oponente e joga longe; bastões nas mãos o tempo todo'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      grandSlam: {
        label: 'Grand Slam', nomeEstilizado: 'Grand Slam', dmg: 260, dashDur: 0.42, cineDur: 3.1,
        recoverDur: 0.9, cd: 6, dashSpeed: 0, reach: 9.0, anchor: 'blade', trailW: 0.17,
        clip: 'grandSlam (Ragnarok do Killios, sequência de bastonadas)',
        comportamento: 'avança bastonando com arcos azuis crescentes alternados, pilares de luz de estádio azuis acendem em volta do oponente, sequência de bastonadas de 0,55s a 2,45s da cena e o home run final aos 2,45s joga o oponente em nocaute no fim da cena; bastões sempre nas mãos, sem lua nenhuma',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      },
      blueMoonHomerun: {
        label: 'Blue Moon Homerun', nomeEstilizado: 'Blue Moon Homerun', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.5,
        recoverDur: 0.9, cd: 8, dashSpeed: 0, reach: 9.0, anchor: 'blade', trailW: 0.17,
        clip: 'blueMoonHomerun (Flames do Reed, arremessa os bastões e chama a lua)',
        comportamento: 'arremessa os dois bastões girando aos 0,35s da cena (única exceção dos bastões fora das mãos, eles voltam no fim), a lua azul colossal com anéis orbitais desce atrás do plano dos lutadores de 1,05s a 2,55s, nunca sobre o rosto dela, explode em nova azul na arena aos 2,55s e some na hora, e o oponente cai em nocaute no fim da cena. Sem manada de bois. É o ÚNICO lugar onde a lua azul existe',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção); se a camada só desenhar a explosão, a integração garante a queda'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'MOWANG_GRAB_KEYS (chaves exatas do código, procedural dos dois lados)',
      dur: 2.0,
      dmg: 75,
      comportamento: 'cruza os dois bastões prendendo o oponente à frente, arcos e estrelas azuis ao redor dele preso, explosão azul aos 1,42s e lançamento longe (70% de perto); ereta e autoritária, bastões nas mãos o tempo todo, sem sumir nem inverter'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: "Queen's Pride",
      comportamento: 'com a vida cheia, o orgulho da rainha faz cada golpe dela bater 20% mais forte (provisório), com aviso discreto de estrelas azuis e, na luta, só estrelas azuis saindo dos bastões. NENHUMA lua, halo ou anel orbital na cabeça dela (Pedro, 20/12/2026: "suma com essa lua"). Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      clip: 'looking/guard (ereta autoritária, olhando o caído com desprezo)',
      comportamento: 'ereta de rainha olhando o oponente caído com desprezo, dois bastões brancos de fita azul nas mãos, estrelas azuis ao redor; SEM lua, halo ou anel orbital na cabeça; bastões sempre nas mãos, sem sumir nem inverter'
    }
  };

  // ============================================================
  // CAMADA VISUAL (só desenho)
  // Ajuste fino no aparelho: mexer SÓ em "intensidade".
  // 1 = padrão, 0.7 = mais discreto, 1.3 = mais forte.
  // ============================================================
  MOWANG.visual = {
    nucleoEfeito: 0x8cc4ff,  // núcleo claro ainda azul (não lava em cenário claro)
    brancoBastao: 0xf1f5ff,
    intensidade: {
      arco: 1,       // espessura dos arcos crescentes
      estrelas: 1,   // quantidade de estrelas
      impacto: 1,    // tamanho das explosões de acerto
      chao: 1,       // rachaduras e anéis no chão
      pilares: 1,    // largura dos pilares de estádio
      chifres: 1,    // tamanho dos chifres do Bull Charge
      lua: 1,        // tamanho da lua do Blue Moon Homerun
      residuos: 1    // opacidade das imagens do dash
    },
    luaDistancia: 5, // metros atrás dos lutadores; diminuir se o cenário cobrir a lua
    qualidade: {
      baixa: { max: 48, estrelas: 0.5, pilares: 2 },
      media: { max: 84, estrelas: 0.8, pilares: 4 },
      alta: { max: 120, estrelas: 1, pilares: 4 }
    }
  };

  // Tipos de desenho (todos no mesmo shader e no mesmo draw call)
  var K = { ARCO: 0, ESTRELA: 1, ANEL: 2, RACHA: 3, PILAR: 4, TAPETE: 5, COMETA: 6,
    CHIFRE: 7, LUA: 8, NOVA: 9, RESIDUO: 10, BASTAO: 11, RASTRO: 12, SOMBRA: 13 };
  // Ordem de pintura, de trás para a frente
  var CAM = { FUNDO: 0, CHAO: 1, TRAS: 2, MEIO: 3, FRENTE: 4 };
  // Orientação: de frente para a câmera, deitado no chão, em pé
  var MODO = { TELA: 0, CHAO: 1, PE: 2 };
  // O que o efeito segue
  var SEGUE = { NADA: 0, MOWANG: 1, ALVO: 2, PROJETIL: 3, LUA: 4, BASTAO: 5 };

  var VERT = [
    'attribute vec4 aA;',
    'attribute vec4 aB;',
    'varying vec2 vP;',
    'varying vec4 vA;',
    'varying vec4 vB;',
    'void main(){',
    '  vP = position.xy * 2.0;',
    '  vA = aA; vB = aB;',
    '  vec4 w = vec4(position, 1.0);',
    '  #ifdef USE_INSTANCING',
    '  w = instanceMatrix * w;',
    '  #endif',
    '  gl_Position = projectionMatrix * modelViewMatrix * w;',
    '}'
  ].join('\n');

  var FRAG = [
    'uniform vec3 uEsc; uniform vec3 uProf; uniform vec3 uFx;',
    'uniform vec3 uVivo; uniform vec3 uNuc; uniform vec3 uBranco;',
    'uniform float uLinear;',
    'varying vec2 vP; varying vec4 vA; varying vec4 vB;',

    'float h1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }',

    // 0 = contorno escuro, meio = azul rainha, 1 = núcleo claro azul
    'vec3 rampa(float k){',
    '  vec3 c = mix(uEsc, uFx, smoothstep(0.08, 0.22, k));',
    '  c = mix(c, uVivo, smoothstep(0.46, 0.60, k));',
    '  return mix(c, uNuc, smoothstep(0.76, 0.88, k));',
    '}',

    'float seg(vec2 p, vec2 a, vec2 b, float r){',
    '  vec2 pa = p - a; vec2 ba = b - a;',
    '  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);',
    '  return length(pa - ba * h) - r;',
    '}',

    // arco crescente: cabeça grossa, cauda em fios que some comida
    'vec4 fArco(vec2 p, float u, float sw, float th, float sd){',
    '  float r = length(p);',
    '  float s = atan(p.y, p.x) / (2.0 * sw) + 0.5;',
    '  float hd = smoothstep(0.0, 0.42, u) * 1.04;',
    '  float tl = smoothstep(0.22, 1.0, u) * 1.04;',
    '  float k = (s - tl) / max(hd - tl, 0.001);',
    '  if (k <= 0.0 || k >= 1.0) return vec4(0.0);',
    '  float w = th * sqrt(k) * (1.0 - smoothstep(0.88, 1.0, k));',
    '  float e = (0.94 - r) / max(w, 0.001);',
    '  float b = min(e * 2.9, (1.0 - e) * 1.5);',
    '  if (b <= 0.0) return vec4(0.0);',
    '  float fio = step(h1(floor(r * 38.0) + sd) * 0.55, k + 0.12);',
    '  return vec4(rampa(b), smoothstep(0.0, 0.06, b) * fio);',
    '}',

    // estrela de estádio facetada
    'vec4 fEstrela(vec2 p){',
    '  float sg = 1.2566371;',
    '  float a = mod(atan(p.x, p.y) + sg * 0.5, sg) - sg * 0.5;',
    '  vec2 q = length(p) * vec2(cos(a), abs(sin(a)));',
    '  float d = -dot(q - vec2(0.94, 0.0), vec2(0.3105, 0.9506));',
    '  if (d <= 0.0) return vec4(0.0);',
    '  vec3 c = a > 0.0 ? uFx : uVivo;',
    '  c = mix(c, uNuc, smoothstep(0.17, 0.24, d));',
    '  c = mix(uEsc, c, smoothstep(0.04, 0.075, d));',
    '  return vec4(c, smoothstep(0.0, 0.025, d));',
    '}',

    'vec4 fAnel(vec2 p, float u, float sd){',
    '  float cel = floor((atan(p.y, p.x) + 3.14159265) * 4.4563);',
    '  float w = mix(0.26, 0.02, u) * (0.7 + 0.3 * h1(cel + sd));',
    '  float e = (0.95 - length(p)) / w;',
    '  float b = min(e * 2.9, (1.0 - e) * 1.5);',
    '  if (b <= 0.0) return vec4(0.0);',
    '  return vec4(rampa(b), smoothstep(0.0, 0.06, b));',
    '}',

    'vec4 fRacha(vec2 p, float u, float sd){',
    '  float r = length(p);',
    '  float sg = 0.8975979;',
    '  float a = atan(p.y, p.x) + 3.14159265;',
    '  float id = floor(a / sg);',
    '  float h = h1(id + sd * 7.0);',
    '  float l = a - (id + 0.5) * sg;',
    '  l -= (h - 0.5) * 0.36 + 0.13 * sin(r * 17.0 + h * 20.0)',
    '     + 0.07 * sign(sin(r * 31.0 + h * 9.0));',
    '  float len = (0.6 + 0.38 * h) * smoothstep(0.0, 0.16, u);',
    '  if (r >= len) return vec4(0.0);',
    '  float w = 0.085 * (1.0 - r / max(len, 0.01)) * (1.0 - smoothstep(0.55, 1.0, u));',
    '  float e = 1.0 - abs(l) * r / max(w, 0.0005);',
    '  if (e <= 0.0) return vec4(0.0);',
    '  return vec4(rampa(e * 0.95), smoothstep(0.0, 0.1, e));',
    '}',

    // pilar: facho sólido com painel de refletores no topo
    'vec4 fPilar(vec2 p, float u){',
    '  float ab = smoothstep(0.0, 0.12, u) * (1.0 - smoothstep(0.84, 1.0, u));',
    '  float topo = mix(-1.0, 1.0, smoothstep(0.0, 0.14, u));',
    '  if (p.y > topo || ab < 0.01) return vec4(0.0);',
    '  if (p.y > 0.76) {',
    '    float x = p.x / (0.92 * ab);',
    '    if (abs(x) > 1.0) return vec4(0.0);',
    '    vec2 g = vec2(fract((x * 0.5 + 0.5) * 3.0), fract((p.y - 0.76) / 0.24 * 2.0));',
    '    float d = length(g - 0.5);',
    '    vec3 c = mix(uNuc, uVivo, smoothstep(0.12, 0.26, d));',
    '    c = mix(c, uEsc, smoothstep(0.32, 0.38, d));',
    '    return vec4(c, 1.0);',
    '  }',
    '  float w = mix(0.66, 0.34, (p.y + 1.0) / 1.76) * ab;',
    '  float b = 1.0 - abs(p.x) / max(w, 0.001);',
    '  if (b <= 0.0) return vec4(0.0);',
    '  vec3 c2 = mix(uProf, uFx, smoothstep(0.1, 0.45, b));',
    '  c2 = mix(c2, uVivo, smoothstep(0.74, 0.92, b));',
    '  c2 *= 0.84 + 0.16 * step(0.5, fract(p.y * 5.0 - u * 9.0));',
    '  return vec4(c2, smoothstep(0.0, 0.08, b) * 0.9);',
    '}',

    // tapete: abre na frente dela, divisas de rainha correndo
    'vec4 fTapete(vec2 p, float u, float ab, float fe, float n){',
    '  float s = p.x * 0.5 + 0.5;',
    '  float hd = smoothstep(0.0, ab, u) * 1.01;',
    '  float tl = smoothstep(fe, 1.0, u) * 1.01;',
    '  if (s > hd || s < tl) return vec4(0.0);',
    '  float y = abs(p.y);',
    '  float ch = fract(s * n + y * 0.45 - u * 7.0);',
    '  vec3 c = mix(uProf, uFx, smoothstep(0.46, 0.52, ch));',
    '  c = mix(c, uVivo, smoothstep(0.86, 0.92, ch));',
    '  c = mix(c, uVivo, 1.0 - smoothstep(0.0, 0.05, hd - s));',
    '  c = mix(c, uNuc, smoothstep(0.76, 0.79, y));',
    '  c = mix(c, uEsc, smoothstep(0.88, 0.91, y));',
    '  return vec4(c, 0.95 * (1.0 - smoothstep(0.97, 1.0, y)));',
    '}',

    // bola-cometa: costura de beisebol girando + cauda em espiral
    'vec4 fCometa(vec2 p, float u){',
    '  vec2 q = vec2(p.x * 2.2, p.y);',
    '  vec2 v = (q - vec2(1.35, 0.0)) / 0.62;',
    '  float rr = length(v);',
    '  if (rr < 1.0) {',
    '    float g = -u * 26.0; float cg = cos(g); float sg = sin(g);',
    '    vec2 m = vec2(v.x * cg - v.y * sg, v.x * sg + v.y * cg);',
    '    float cs = min(abs(length(m - vec2(1.15, 0.0)) - 0.8),',
    '                   abs(length(m + vec2(1.15, 0.0)) - 0.8));',
    '    vec3 c = mix(uFx, uVivo, smoothstep(-0.2, 0.5, v.y - rr * 0.2));',
    '    c = mix(uNuc, c, smoothstep(0.07, 0.13, cs));',
    '    c = mix(c, uEsc, smoothstep(0.84, 0.90, rr));',
    '    return vec4(c, 1.0);',
    '  }',
    '  float k = (q.x + 2.2) / 3.55;',
    '  if (k <= 0.0 || k >= 1.0) return vec4(0.0);',
    '  float y1 = 0.46 * k * sin(q.x * 6.0 + u * 40.0);',
    '  float w = 0.2 * k + 0.001;',
    '  float e = max(1.0 - abs(q.y - y1) / w, 1.0 - abs(q.y + y1) / w);',
    '  e = max(e, (1.0 - abs(q.y) / (0.34 * k * k + 0.001)) * 0.6);',
    '  if (e <= 0.0) return vec4(0.0);',
    '  return vec4(rampa(e), smoothstep(0.0, 0.1, e));',
    '}',

    // chifre espectral: base grossa com anéis, ponta afiada
    'vec4 fChifre(vec2 p, float u){',
    '  float g = smoothstep(0.0, 0.2, u) * (1.0 - smoothstep(0.88, 1.0, u));',
    '  float s = (atan(p.y, p.x) + 1.5707963) / (1.95 * max(g, 0.01));',
    '  if (s < 0.0 || s > 1.0) return vec4(0.0);',
    '  float w = 0.24 * (1.0 - s) + 0.002;',
    '  float e = 1.0 - abs(length(p) - 0.70) / w;',
    '  if (e <= 0.0) return vec4(0.0);',
    '  float b = e * 0.95 - 0.24 * step(0.62, fract(s * 11.0)) * (1.0 - smoothstep(0.35, 0.5, s));',
    '  return vec4(rampa(max(b, 0.0)), smoothstep(0.0, 0.1, e));',
    '}',

    // lua azul com anéis orbitais (só Blue Moon Homerun)
    'vec4 fLua(vec2 p, float u){',
    '  float r = length(p) / 0.52;',
    '  vec2 q = vec2(p.x * 0.94 + p.y * 0.34, -p.x * 0.34 + p.y * 0.94);',
    '  float frente = step(q.y, 0.0);',
    '  q.y /= 0.27;',
    '  float lr = length(q);',
    '  float e = max(1.0 - abs(lr - 0.90) / 0.055, 1.0 - abs(lr - 0.73) / 0.035);',
    '  if (e > 0.0 && (frente > 0.5 || r > 1.0)) {',
    '    float giro = step(0.82, sin(atan(q.y, q.x) * 5.0 - u * 22.0));',
    '    return vec4(rampa(e * 0.66 + giro * 0.3), smoothstep(0.0, 0.15, e));',
    '  }',
    '  if (r < 1.0) {',
    '    vec2 v = p / 0.52;',
    '    float l = dot(vec3(v, sqrt(1.0 - r * r)), vec3(-0.50, 0.60, 0.62));',
    '    vec3 c = mix(uProf, uFx, smoothstep(0.02, 0.18, l));',
    '    c = mix(c, uVivo, smoothstep(0.60, 0.76, l));',
    '    float cr = min(length(v - vec2(-0.32, 0.28)) / 0.24,',
    '               min(length(v - vec2(0.30, 0.02)) / 0.30,',
    '                   length(v - vec2(-0.12, -0.45)) / 0.20));',
    '    c *= 0.76 + 0.24 * smoothstep(0.86, 1.0, cr);',
    '    c = mix(c, uEsc, smoothstep(0.945, 0.975, r));',
    '    return vec4(c, 1.0);',
    '  }',
    '  float h = 1.0 - (r - 1.0) / 0.14;',
    '  if (h <= 0.0) return vec4(0.0);',
    '  return vec4(mix(uProf, uFx, step(0.5, h)), smoothstep(0.0, 0.2, h));',
    '}',

    // explosão pontuda que abre do centro e libera a visão
    'vec4 fNova(vec2 p, float u, float n, float sd){',
    '  float r = length(p);',
    '  float a = (atan(p.y, p.x) / 6.2831853 + 0.5) * n;',
    '  float h = h1(mod(floor(a), n) + sd);',
    '  float t = abs(fract(a) - 0.5) * 2.0;',
    '  float ext = mix(0.34, 0.5 + 0.45 * h, pow(1.0 - t, 1.6)) * smoothstep(-0.12, 0.25, u);',
    '  float inn = ext * smoothstep(0.2, 1.0, u);',
    '  if (r >= ext || r < inn) return vec4(0.0);',
    '  float e = (r - inn) / max(ext - inn, 0.001);',
    '  float b = (1.0 - e) * 2.2;',
    '  if (inn > 0.02) b = min(b, e * 6.0);',
    '  b = min(b, 1.0);',
    '  return vec4(rampa(b), smoothstep(0.0, 0.08, b));',
    '}',

    // imagem residual ereta, com os dois bastões, comida em faixas
    'vec4 fResiduo(vec2 p, float u, float sd){',
    '  vec2 q = vec2(p.x * 0.75, p.y);',
    '  float d = seg(q, vec2(-0.17, -0.90), vec2(-0.04, -0.20), 0.085);',
    '  d = min(d, seg(q, vec2(0.20, -0.90), vec2(0.04, -0.20), 0.085));',
    '  d = min(d, seg(q, vec2(0.0, -0.20), vec2(0.03, 0.42), 0.165));',
    '  d = min(d, length(q - vec2(0.05, 0.72)) - 0.13);',
    '  d = min(d, seg(q, vec2(0.18, 0.16), vec2(0.62, 0.58), 0.045));',
    '  d = min(d, seg(q, vec2(-0.14, 0.12), vec2(-0.60, 0.42), 0.045));',
    '  if (d >= 0.0) return vec4(0.0);',
    '  float f = step(u * 1.05, h1(floor(p.y * 16.0) + sd));',
    '  return vec4(rampa(min(-d / 0.09, 0.62)), smoothstep(0.0, 0.02, -d) * f);',
    '}',

    // bastão branco, fita azul no cabo, contorno escuro
    'vec4 fBastao(vec2 p){',
    '  float w = mix(0.30, 0.84, smoothstep(-0.35, 0.45, p.x));',
    '  w = mix(w, 0.52, step(p.x, -0.92));',
    '  float t = clamp((p.x - 0.86) / 0.14, 0.0, 1.0);',
    '  w *= sqrt(max(1.0 - t * t, 0.0));',
    '  float d = 1.0 - abs(p.y) / max(w, 0.001);',
    '  if (d <= 0.0) return vec4(0.0);',
    '  vec3 c = mix(uBranco * vec3(0.66, 0.76, 0.94), uBranco, smoothstep(-0.35, 0.05, p.y));',
    '  vec3 fita = mix(uProf, uFx, step(0.35, fract(p.x * 9.0 + p.y * 0.5)));',
    '  c = mix(c, fita, step(p.x, -0.38));',
    '  c = mix(uEsc, c, smoothstep(0.12, 0.2, d));',
    '  return vec4(c, 1.0);',
    '}',

    'vec4 fRastro(vec2 p, float u){',
    '  float k = (p.x + 1.0) * 0.5;',
    '  float w = k * (1.0 - smoothstep(0.15, 1.0, u)) * (1.0 - smoothstep(0.94, 1.0, k));',
    '  float e = 1.0 - abs(p.y) / max(w, 0.001);',
    '  if (e <= 0.0) return vec4(0.0);',
    '  return vec4(rampa(e * 0.9), smoothstep(0.0, 0.12, e));',
    '}',

    'void main(){',
    '  float k = floor(vA.x + 0.5);',
    '  float u = vA.y;',
    '  vec4 c;',
    '  if (k < 0.5) c = fArco(vP, u, vB.x, vB.y, vA.w);',
    '  else if (k < 1.5) c = fEstrela(vP);',
    '  else if (k < 2.5) c = fAnel(vP, u, vA.w);',
    '  else if (k < 3.5) c = fRacha(vP, u, vA.w);',
    '  else if (k < 4.5) c = fPilar(vP, u);',
    '  else if (k < 5.5) c = fTapete(vP, u, vB.x, vB.y, vB.w);',
    '  else if (k < 6.5) c = fCometa(vP, u);',
    '  else if (k < 7.5) c = fChifre(vP, u);',
    '  else if (k < 8.5) c = fLua(vP, u);',
    '  else if (k < 9.5) c = fNova(vP, u, vB.x, vA.w);',
    '  else if (k < 10.5) c = fResiduo(vP, u, vA.w);',
    '  else if (k < 11.5) c = fBastao(vP);',
    '  else if (k < 12.5) c = fRastro(vP, u);',
    '  else c = vec4(uEsc, 0.5 * (1.0 - smoothstep(0.35, 1.0, length(vP))));',
    '  c.a *= vA.z;',
    '  if (c.a < 0.02) discard;',
    '  c.rgb *= vB.z;',
    '  if (uLinear > 0.5) c.rgb = pow(c.rgb, vec3(2.2));',
    '  gl_FragColor = c;',
    '}'
  ].join('\n');

  function avisar(e) {
    if (typeof console !== 'undefined' && console.warn) {
      console.warn('[Mowang] camada visual desligada, usar o visual antigo:', e);
    }
  }

  function nada() { return false; }

  function camadaNula() {
    return { ativa: false, definirLutadores: nada, iniciar: nada, impacto: nada, evento: nada,
      passiva: nada, atualizar: nada, interromper: nada, limpar: nada, aquecer: nada, descartar: nada };
  }

  function montar(op) {
    var T = op.THREE || global.THREE;
    var cena = op.scene;
    if (!T || !T.InstancedMesh || !cena || !cena.add) {
      throw new Error('passar THREE (com InstancedMesh) e scene');
    }

    var V = MOWANG.visual, I = V.intensidade, C = MOWANG.cores;
    var Q = V.qualidade[op.qualidade] || V.qualidade.media;
    var N = Q.max;
    var cam = op.camera || null;
    var chao = typeof op.chao === 'number' ? op.chao : 0;

    // ---------- malha única ----------
    function rgb(h) {
      return new T.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
    }
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array([
      -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    var atA = new T.InstancedBufferAttribute(new Float32Array((N + 1) * 4), 4);
    var atB = new T.InstancedBufferAttribute(new Float32Array((N + 1) * 4), 4);
    geo.setAttribute('aA', atA);
    geo.setAttribute('aB', atB);

    var mat = new T.ShaderMaterial({
      uniforms: {
        uEsc: { value: rgb(C.escuro) }, uProf: { value: rgb(C.dashProfundo) },
        uFx: { value: rgb(C.fx) }, uVivo: { value: rgb(C.dashVivo) },
        uNuc: { value: rgb(V.nucleoEfeito) }, uBranco: { value: rgb(V.brancoBastao) },
        uLinear: { value: op.saidaLinear ? 1 : 0 }
      },
      vertexShader: VERT, fragmentShader: FRAG,
      transparent: true, depthWrite: false, depthTest: true,
      side: T.DoubleSide, blending: T.NormalBlending
    });
    mat.toneMapped = false;
    mat.forceSinglePass = true;

    var malha = new T.InstancedMesh(geo, mat, N + 1);
    malha.name = 'mowang-efeitos';
    malha.frustumCulled = false;
    malha.castShadow = false;
    malha.receiveShadow = false;
    malha.renderOrder = 5;
    malha.raycast = function () {};
    malha.visible = false;
    malha.count = 0;
    if (T.DynamicDrawUsage) {
      [malha.instanceMatrix, atA, atB].forEach(function (a) {
        if (a.setUsage) a.setUsage(T.DynamicDrawUsage);
      });
    }
    cena.add(malha);

    // ---------- estado (tudo pré-alocado) ----------
    var pm = new T.Vector3(), pa = new T.Vector3();
    var v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3();
    var pos = new T.Vector3(), esc = new T.Vector3(), M = new T.Matrix4();
    var qCam = new T.Quaternion(), qYaw = new T.Quaternion(), qZ = new T.Quaternion(), qT = new T.Quaternion();
    var eixoY = new T.Vector3(0, 1, 0);
    var qChao = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
    var L = { mow: null, alvo: null, proj: null };
    var dir = 1, mov = 1, lado = 1;  // lado: a câmera vê +X à direita (1) ou à esquerda (-1)
    var zx = 0, zz = 1;              // horizontal que aponta para a câmera
    var R = { g: null, nome: '', t: 0, i: 0 };
    var acum = [0, 0, 0, 0];
    var ent = { x: 0, z: 0, ok: false };
    var orgulho = false;
    var P = [], ix;

    function vaga() {
      return { on: false, k: 0, cam: 0, modo: 0, t: 0, dur: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0,
        sx: 1, sy: 1, esc: 1, rot: 0, vr: 0, alfa: 1, sd: 0, p1: 0, p2: 0, tom: 1, asp: 0,
        seg: 0, ox: 0, oy: 0, oz: 0 };
    }
    for (ix = 0; ix < N; ix++) P.push(vaga());
    var LIXO = vaga(), SOMB = vaga();

    function rnd() { return Math.random(); }
    function suave(k) { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }

    function ler(o, v) {
      if (!o) return false;
      if (o.getWorldPosition) { o.getWorldPosition(v); return true; }
      var p = o.position || o;
      if (typeof p.x !== 'number') return false;
      v.set(p.x, p.y || 0, p.z || 0);
      return true;
    }

    function lerCena() {
      ler(L.mow, pm);
      if (!ler(L.alvo, pa)) pa.set(pm.x + dir * 1.2, pm.y, pm.z);
      if (cam) {
        cam.getWorldQuaternion(qCam);
        var e = cam.matrixWorld.elements;
        lado = e[0] >= 0 ? 1 : -1;
        var h = Math.sqrt(e[8] * e[8] + e[10] * e[10]);
        if (h > 0.001) { zx = e[8] / h; zz = e[10] / h; }
        qYaw.setFromAxisAngle(eixoY, Math.atan2(zx, zz));
      }
    }

    // ---------- pool ----------
    function nasce(k, camada, x, y, z, sx, sy, dur) {
      var i, s = null;
      for (i = 0; i < N; i++) if (!P[i].on) { s = P[i]; break; }
      if (!s && k !== K.ESTRELA) { // pool cheio: golpe toma a vaga da estrela mais velha
        for (i = 0; i < N; i++) if (P[i].k === K.ESTRELA && (!s || P[i].t > s.t)) s = P[i];
      }
      if (!s) s = LIXO;
      s.on = true; s.k = k; s.cam = camada; s.modo = MODO.TELA; s.t = 0; s.dur = Math.max(dur, 0.02);
      s.x = x; s.y = y; s.z = z; s.vx = s.vy = s.vz = s.g = 0;
      s.sx = sx; s.sy = sy; s.esc = 1; s.rot = 0; s.vr = 0; s.alfa = 1; s.sd = rnd() * 9;
      s.p1 = s.p2 = 0; s.tom = 1; s.asp = 0; s.seg = SEGUE.NADA; s.ox = s.oy = s.oz = 0;
      return s;
    }
    // d > 0 afasta da câmera, d < 0 aproxima
    function recua(s, d) { s.x -= zx * d; s.z -= zz * d; return s; }
    function prende(s, quem) {
      var p = quem === SEGUE.ALVO ? pa : pm;
      s.seg = quem; s.ox = s.x - p.x; s.oy = s.y - p.y; s.oz = s.z - p.z;
      return s;
    }

    // ---------- peças ----------
    // sent: 1 = de baixo para cima, -1 = de cima para baixo
    function arco(x, y, z, raio, rot, abre, gros, vida, sent, achata) {
      var tela = dir * lado;
      var s = nasce(K.ARCO, CAM.MEIO, x, y, z, 2.13 * raio * tela, 2.13 * raio * sent * (achata || 1), vida);
      s.rot = rot * tela; s.esc = 1.08; s.p1 = abre; s.p2 = gros * I.arco;
      return s;
    }
    function arcoChao(x, z, raio, abre, gros, vida, sent) {
      var s = nasce(K.ARCO, CAM.CHAO, x, chao + 0.045, z, 2.13 * raio * dir, 2.13 * raio * sent, vida);
      s.modo = MODO.CHAO; s.esc = 1.08; s.p1 = abre; s.p2 = gros * I.arco;
      return s;
    }
    function estrelas(n, x, y, z, vel, tam, dur, ang, cone) {
      n = Math.round(n * Q.estrelas * I.estrelas);
      for (var i = 0; i < n; i++) {
        var a = ang + (rnd() - 0.5) * cone, v = vel * (0.5 + rnd() * 0.7), d = tam * (0.7 + rnd() * 0.7);
        var s = nasce(K.ESTRELA, CAM.FRENTE, x, y, z, d, d, dur * (0.7 + rnd() * 0.5));
        s.vx = Math.cos(a) * v * dir; s.vy = Math.sin(a) * v; s.vz = (rnd() - 0.5) * v * 0.35;
        s.g = 5; s.esc = 0.25; s.rot = rnd() * 6; s.vr = (rnd() - 0.5) * 14;
      }
    }
    // estrela solta que sobe devagar, sempre ao lado do corpo, nunca no rosto
    function estrelaAoRedor(p, alto) {
      if (rnd() > Q.estrelas * I.estrelas + 0.15) return;
      var l = rnd() < 0.5 ? -1 : 1, d = 0.09 + rnd() * 0.08, r = l * (0.6 + rnd() * 0.5);
      var s = nasce(K.ESTRELA, CAM.FRENTE, p.x + zz * r, p.y + 0.2 + rnd() * alto, p.z - zx * r, d, d, 0.7 + rnd() * 0.4);
      s.vy = 0.45 + rnd() * 0.35; s.vx = zz * l * 0.12; s.esc = 0.2; s.rot = rnd() * 6; s.vr = l * 3;
    }
    function anelChao(x, z, raio, dur) {
      if (!I.chao) return;
      var d = 0.6 * raio * I.chao;
      var s = nasce(K.ANEL, CAM.CHAO, x, chao + 0.03, z, d, d, dur);
      s.modo = MODO.CHAO; s.esc = 3.33;
    }
    function anelAr(x, y, z, raio, dur, estreito) {
      var s = nasce(K.ANEL, CAM.MEIO, x, y, z, 0.7 * raio * (estreito || 1), 0.7 * raio, dur);
      s.esc = 2.86;
      return s;
    }
    function racha(x, z, raio, dur) {
      if (!I.chao) return;
      var s = nasce(K.RACHA, CAM.CHAO, x, chao + 0.022, z, 2 * raio * I.chao, 2 * raio * I.chao, dur);
      s.modo = MODO.CHAO; s.rot = rnd() * 6;
    }
    function nova(x, y, z, raio, dur, pontas, camada) {
      var s = nasce(K.NOVA, camada, x, y, z, 2 * raio * I.impacto, 2 * raio * I.impacto, dur);
      s.p1 = pontas; s.esc = 1.12; s.rot = rnd() * 6;
      return s;
    }
    function pilar(x, z, dur, atraso, larg, alt) {
      if (!I.pilares) return;
      var s = nasce(K.PILAR, CAM.FUNDO, x, chao + alt * 0.5, z, larg * I.pilares, alt, dur);
      s.modo = MODO.PE; s.t = -atraso;
    }
    function rastro(x, y, z, comp, larg, dur, sentido) {
      var s = nasce(K.RASTRO, CAM.TRAS, x, y, z, comp * sentido * lado, larg, dur);
      return recua(s, 0.2);
    }
    function residuo(atraso, dur, tom) {
      if (!I.residuos) return;
      var s = nasce(K.RESIDUO, CAM.TRAS, pm.x, pm.y + 0.92, pm.z, 1.42 * dir * lado, 1.9, dur);
      s.modo = MODO.PE; s.alfa = 0.88 * Math.min(I.residuos, 1.13); s.tom = tom; s.t = -atraso;
      recua(s, 0.28);
    }
    function batida(x, y, z, f) {
      var px = x + zx * 0.35, pz = z + zz * 0.35, i;
      nova(px, y, pz, 0.46 * f, 0.15 + 0.05 * f, 9, CAM.MEIO);
      anelAr(px, y, pz, 0.62 * f, 0.18 + 0.05 * f);
      estrelas(3 + 5 * f, px, y, pz, 3.4 * f, 0.15, 0.34, 0.35, 2.6);
      if (f > 0.85) {
        for (i = -1; i < 2; i += 2) {
          rastro(x + dir * 0.45 * f, y + i * 0.2 * f, z, 0.95 * f, 0.11, 0.16, dir).vx = dir * 3;
        }
      }
    }

    // ---------- pontos do corpo (jogo informa ou estimativa) ----------
    function mao(i, v) {
      if (op.maoBastao && op.maoBastao(i, v) !== false) return v;
      return v.set(pm.x + dir * (i ? -0.26 : 0.32), pm.y + 0.98, pm.z);
    }
    function ponta(i, v) {
      if (op.pontaBastao && op.pontaBastao(i, v) !== false) return v;
      return v.set(pm.x + dir * (i ? -0.48 : 0.56), pm.y + 1.3, pm.z);
    }
    function pulso(i, intervalo, dt) {
      acum[i] += dt;
      if (acum[i] < intervalo) return false;
      acum[i] = Math.min(acum[i] - intervalo, intervalo);
      return true;
    }

    // ============================================================
    // ROTEIROS — os tempos vêm dos dados acima, nunca mudam o jogo
    // ============================================================
    var G = {};
    var B = MOWANG.basicos, S = MOWANG.especiais, U = MOWANG.ultimates, EN = MOWANG.entrada;

    function basico(nome, desenha, extra) {
      var d = B[nome], jan = (d.a1 - d.a0) * d.dur, vida = Math.min(jan / 0.42, 0.4);
      var cues = [[d.a0 * d.dur, function () { desenha(d, vida); }]];
      if (extra) cues.push([(d.a0 + (d.a1 - d.a0) * 0.65) * d.dur, function () { extra(d, vida); }]);
      G[nome] = { fim: d.dur, cues: cues, tick: null };
    }

    basico('leve', function (d, v) {
      prende(arco(pm.x, pm.y + 1.12, pm.z, d.reach, 0.08, 0.95, 0.25, v, -1), SEGUE.MOWANG);
    });
    basico('medio', function (d, v) {
      prende(arco(pm.x, pm.y + 1.05, pm.z, d.reach, 0.12, 1.25, 0.32, v, 1), SEGUE.MOWANG);
      var s = arco(pm.x, pm.y + 1.05, pm.z, d.reach * 0.72, -0.05, 1.0, 0.16, v * 0.85, 1);
      s.tom = 0.8; prende(s, SEGUE.MOWANG);
    });
    basico('pesado', function (d, v) {
      prende(arco(pm.x, pm.y + 1.0, pm.z, d.reach * 1.06, 0.3, 1.35, 0.34, v, -1), SEGUE.MOWANG);
      var s = arco(pm.x + dir * 0.06, pm.y + 0.96, pm.z, d.reach * 0.8, 0.18, 1.3, 0.24, v, -1);
      recua(s, 0.18); s.tom = 0.85; prende(s, SEGUE.MOWANG);
    }, function (d) {
      var x = pm.x + dir * d.reach * 0.8;
      racha(x, pm.z, 0.95, 0.5);
      anelChao(x, pm.z, 1.05, 0.28);
      estrelas(7, x, chao + 0.1, pm.z, 3.6, 0.14, 0.4, 1.57, 1.9);
    });
    basico('baixo', function (d, v) {
      prende(arcoChao(pm.x, pm.z, d.reach, 1.35, 0.3, v, 1), SEGUE.MOWANG);
      prende(arco(pm.x, chao + 0.24, pm.z, d.reach, 0, 1.2, 0.26, v, 1, 0.24), SEGUE.MOWANG);
    }, function (d) {
      estrelas(4, pm.x + dir * d.reach * 0.8, chao + 0.08, pm.z, 2.4, 0.11, 0.28, 0.5, 0.8);
    });
    basico('aereo', function (d, v) {
      prende(arco(pm.x, pm.y + 0.95, pm.z, d.reach * 1.04, -0.5, 1.25, 0.32, v, -1), SEGUE.MOWANG);
      var s = arco(pm.x, pm.y + 0.95, pm.z, d.reach * 0.78, -0.62, 1.15, 0.2, v, -1);
      recua(s, 0.16); s.tom = 0.85; prende(s, SEGUE.MOWANG);
      var r = rastro(pm.x - dir * 0.35, pm.y + 1.45, pm.z, 1.1, 0.16, 0.18, dir);
      r.rot = -0.8 * dir * lado;
    });
    basico('chute', function (d, v) {
      prende(arco(pm.x, pm.y + 0.82, pm.z, d.reach, 0.05, 0.85, 0.24, v, 1), SEGUE.MOWANG);
    }, function (d) {
      anelAr(pm.x + dir * d.reach * 0.9, pm.y + 0.95, pm.z, 0.34, 0.16, 0.45);
    });

    // ---------- dash ----------
    var dDash = MOWANG.dash.durBase / MOWANG.velocidade;
    G.dash = {
      fim: dDash,
      cues: [
        [0, function () {
          residuo(0, 0.17, 0.7);
          anelChao(pm.x, pm.z, 0.6, 0.2);
          rastro(pm.x - mov * 0.35, pm.y + 1.05, pm.z, 1.5, 0.15, 0.2, mov).vx = mov * 5;
          rastro(pm.x - mov * 0.45, pm.y + 0.5, pm.z, 1.2, 0.12, 0.17, mov).vx = mov * 5;
          prende(arco(pm.x, pm.y + 0.95, pm.z, 0.85, 0.15, 2.5, 0.24, 0.17, 1, 0.42), SEGUE.MOWANG);
        }],
        [dDash * 0.36, function () { residuo(0, 0.15, 0.85); }],
        [dDash * 0.7, function () {
          residuo(0, 0.13, 1);
          prende(arco(pm.x, pm.y + 0.85, pm.z, 0.85, -0.15, 2.5, 0.24, 0.16, -1, 0.42), SEGUE.MOWANG);
        }]
      ],
      tick: null
    };

    // ---------- entrada: 3,8 s, mesma coreografia ----------
    function estendeTapete(hx, hz, t) {
      ent.ok = true;
      var comp = 1.65 + 1.3, meio = comp * 0.5 - 0.45, vida = EN.dur - t;
      var s = nasce(K.TAPETE, CAM.CHAO, ent.x + hx * meio, chao + 0.018, ent.z + hz * meio, comp, 0.95, vida);
      s.modo = MODO.CHAO; s.rot = Math.atan2(-hz, hx); s.p1 = 0.2; s.p2 = 0.88; s.asp = 8;
      // pilares atrás do ponto de chegada, com vão livre no meio para o rosto
      var px = ent.x + hx * 1.65 - zx * 2.6, pz = ent.z + hz * 1.65 - zz * 2.6;
      var ordem = [-1.15, 1.15, -2.5, 2.5];
      for (var i = 0; i < Q.pilares; i++) {
        var atraso = 0.12 + i * 0.16;
        pilar(px + zz * ordem[i], pz - zx * ordem[i], Math.max(3.5 - t - atraso, 0.5), atraso, 0.85, 4.6);
      }
    }
    G.entrada = {
      fim: EN.dur,
      cues: [
        [0, function () { ent.x = pm.x; ent.z = pm.z; ent.ok = false; }],
        [2.15, function () {
          recua(arco(pm.x, pm.y + 0.95, pm.z, 1.6, 0, 1.3, 0.32, 0.5, 1), 0.3);
          anelChao(pm.x, pm.z, 1.9, 0.45);
          anelChao(pm.x, pm.z, 1.1, 0.32);
          racha(pm.x, pm.z, 0.85, 0.7);
          estrelas(8, pm.x + 0.45, pm.y + 0.8, pm.z, 3.4, 0.17, 0.6, 0.7, 1.7);
          estrelas(8, pm.x - 0.45, pm.y + 0.8, pm.z, 3.4, 0.17, 0.6, 2.44, 1.7);
        }],
        [EN.guardaEm, function () {
          anelChao(pm.x, pm.z, 0.95, 0.26);
          for (var i = 0; i < 2; i++) {
            ponta(i, v1);
            estrelas(3, v1.x, v1.y, v1.z, 1.6, 0.12, 0.3, i ? 2.4 : 0.7, 1.2);
          }
        }]
      ],
      tick: function (t, dt) {
        if (!ent.ok) {
          var dx = pm.x - ent.x, dz = pm.z - ent.z, d = Math.sqrt(dx * dx + dz * dz);
          if (d > 0.02) estendeTapete(dx / d, dz / d, t);
          else if (t > 0.3) estendeTapete(dir, 0, t);
        }
        if (t < 3.35 && pulso(0, 0.14, dt)) estrelaAoRedor(pm, 1.2);
      }
    };

    G.vitoria = {
      fim: Infinity, // até limpar() ou outro iniciar()
      cues: [[0, function () {
        anelChao(pm.x, pm.z, 1.2, 0.4);
        estrelas(6, pm.x, pm.y + 0.5, pm.z, 2.4, 0.14, 0.55, 1.57, 2.8);
      }]],
      tick: function (t, dt) { if (pulso(0, 0.2, dt)) estrelaAoRedor(pm, 1.1); }
    };

    // ---------- agarrão ----------
    G.agarrao = {
      fim: MOWANG.agarrao.dur,
      cues: [
        [0.18, function () { // X dos dois bastões fechando a prisão
          prende(arco(pa.x - dir * 0.55, pa.y + 1.05, pa.z, 0.85, 0.55, 0.8, 0.22, 0.3, -1), SEGUE.ALVO);
          prende(arco(pa.x - dir * 0.55, pa.y + 1.05, pa.z, 0.85, -0.55, 0.8, 0.22, 0.3, 1), SEGUE.ALVO);
          anelChao(pa.x, pa.z, 0.8, 0.26);
        }],
        [1.42, function () {
          batida(pa.x, pa.y + 1.05, pa.z, 1.7);
          anelChao(pa.x, pa.z, 1.7, 0.36);
          racha(pa.x, pa.z, 1.0, 0.55);
        }]
      ],
      tick: function (t, dt) {
        if (t < 0.32 || t > 1.34) return;
        if (pulso(0, 0.24, dt)) {
          var par = Math.floor(t / 0.24) % 2;
          prende(arco(pa.x, pa.y + (par ? 0.72 : 1.12), pa.z, 0.62, par ? 0.16 : -0.16, 2.6, 0.24, 0.28, par ? 1 : -1, 0.34), SEGUE.ALVO);
        }
        if (pulso(1, 0.15, dt)) estrelaAoRedor(pa, 1.0);
      }
    };

    // ---------- Home Run Azul ----------
    var hr = S.homeRunAzul, tBola = hr.spawnU * hr.dur, vBola = (hr.a1 - hr.spawnU) * hr.dur;
    var bola = null;
    function bolaViva() { return !!(bola && bola.on && bola.k === K.COMETA); }
    G.homeRunAzul = {
      fim: hr.dur,
      cues: [
        [0, function () { // carga do swing atrás do corpo
          var s = arco(pm.x, pm.y + 1.0, pm.z, 1.05, 2.9, 0.9, 0.18, tBola, -1);
          s.tom = 0.85; recua(s, 0.15); prende(s, SEGUE.MOWANG);
          anelChao(pm.x, pm.z, 0.7, 0.24);
        }],
        [tBola, function () {
          prende(arco(pm.x, pm.y + 1.02, pm.z, 1.75, 0.1, 1.5, 0.36, 0.34, 1), SEGUE.MOWANG);
          var s = arco(pm.x, pm.y + 1.02, pm.z, 1.3, 0, 1.3, 0.18, 0.28, 1);
          s.tom = 0.8; recua(s, 0.16); prende(s, SEGUE.MOWANG);
          racha(pm.x, pm.z, 0.7, 0.45);
          var x = pm.x + dir * 0.9, y = pm.y + 1.1;
          nova(x + zx * 0.3, y, pm.z + zz * 0.3, 0.42, 0.15, 8, CAM.MEIO);
          bola = nasce(K.COMETA, CAM.FRENTE, x, y, pm.z, 1.3 * dir * lado, 0.59, vBola);
          if (L.proj) bola.seg = SEGUE.PROJETIL;
          else bola.vx = dir * (hr.reach - 0.9) / vBola;
        }],
        [tBola + vBola, function () {
          if (bolaViva()) { // não acertou: desfaz em estrelas, nunca fica no ar
            estrelas(5, bola.x, bola.y, bola.z, 2, 0.12, 0.3, 0, 6.28);
            bola.on = false;
          }
          bola = null;
        }]
      ],
      tick: function (t, dt) {
        if (bolaViva() && pulso(0, 0.1, dt)) {
          anelAr(bola.x - dir * 0.3, bola.y, bola.z, 0.36, 0.2, 0.4);
          estrelas(1.3, bola.x - dir * 0.5, bola.y, bola.z, 1.2, 0.11, 0.26, 3.14, 1.4);
        }
      }
    };

    // ---------- Double Swing ----------
    var ds = S.doubleSwing;
    G.doubleSwing = (function () {
      var cues = [], ini = ds.a0 * ds.dur, fim = 0.8 * ds.dur, n = 6;
      var alt = [1.18, 0.72, 0.98], inc = [0.2, -0.22, 0.06];
      cues.push([ds.spawnU * ds.dur, function () {
        anelChao(pm.x, pm.z, 0.9, 0.26);
        prende(arcoChao(pm.x, pm.z, 1.1, 2.7, 0.24, 0.34, 1), SEGUE.MOWANG);
      }]);
      function corte(i) {
        return function () {
          var sent = i % 2 ? -1 : 1;
          prende(arco(pm.x, pm.y + alt[i % 3], pm.z, 1.3, inc[i % 3], 2.6, 0.3, 0.27, sent, 0.4), SEGUE.MOWANG);
          if (i % 2) prende(arcoChao(pm.x, pm.z, 1.15, 2.7, 0.2, 0.28, sent), SEGUE.MOWANG);
          estrelas(2, pm.x + dir * 0.9, pm.y + alt[i % 3], pm.z, 2.4, 0.12, 0.28, 0.4, 2);
        };
      }
      for (var i = 0; i < n; i++) cues.push([ini + (fim - ini) * i / n, corte(i)]);
      cues.push([fim, function () {
        prende(arco(pm.x, pm.y + 1.02, pm.z, 1.65, 0.1, 1.45, 0.36, 0.32, 1), SEGUE.MOWANG);
        anelChao(pm.x + dir * 0.6, pm.z, 1.3, 0.3);
      }]);
      return { fim: ds.dur, cues: cues, tick: null };
    })();

    // ---------- Bull Charge ----------
    var bc = S.bullCharge;
    function chifre(perto) {
      if (!I.chifres) return;
      var tam = (perto ? 1.45 : 1.2) * I.chifres, rot = perto ? -0.42 : -0.24, h = 0.35 * tam;
      if (!(op.cabeca && op.cabeca(v1) !== false)) v1.set(pm.x + dir * 0.24, pm.y + 1.45, pm.z);
      var s = nasce(K.CHIFRE, perto ? CAM.MEIO : CAM.TRAS,
        v1.x + dir * (0.12 - h * Math.sin(rot)), v1.y + 0.06 + h * Math.cos(rot), v1.z,
        tam * dir * lado, tam, bc.a1 * bc.dur);
      s.rot = rot * dir * lado; s.tom = perto ? 1 : 0.72;
      recua(s, perto ? -0.16 : 0.22);
      prende(s, SEGUE.MOWANG);
    }
    G.bullCharge = {
      fim: bc.dur,
      cues: [
        [0, function () {
          chifre(false); chifre(true);
          racha(pm.x, pm.z, 0.6, 0.4);
          anelChao(pm.x, pm.z, 0.8, 0.26);
        }],
        [bc.spawnU * bc.dur, function () {
          racha(pm.x, pm.z, 1.0, 0.55);
          anelChao(pm.x, pm.z, 1.4, 0.32);
          estrelas(6, pm.x - dir * 0.3, chao + 0.15, pm.z, 3, 0.14, 0.4, 2.3, 1.2);
        }]
      ],
      tick: function (t, dt) {
        if (t < bc.a0 * bc.dur || t > bc.a1 * bc.dur) return;
        if (pulso(0, 0.12, dt)) {
          racha(pm.x, pm.z, 0.72, 0.42);
          rastro(pm.x - dir * 0.7, pm.y + 0.45 + rnd() * 0.8, pm.z, 1.3, 0.13, 0.17, dir).vx = dir * 3;
          estrelas(1.5, pm.x - dir * 0.3, chao + 0.12, pm.z, 2.6, 0.12, 0.34, 2.2, 1);
        }
        if (pulso(1, 0.2, dt)) {
          anelChao(pm.x, pm.z, 1.0, 0.28);
          recua(anelAr(pm.x - dir * 0.25, pm.y + 0.9, pm.z, 0.95, 0.24, 0.32), 0.2);
        }
      }
    };

    // ---------- Grand Slam ----------
    var gs = U.grandSlam;
    G.grandSlamAvanco = {
      fim: gs.dashDur,
      cues: [
        [0, function () {
          residuo(0, 0.18, 0.75);
          anelChao(pm.x, pm.z, 1.1, 0.28);
          prende(arco(pm.x, pm.y + 1.05, pm.z, 1.3, 0.1, 1.25, 0.3, 0.24, 1), SEGUE.MOWANG);
        }],
        [gs.dashDur * 0.5, function () {
          residuo(0, 0.16, 0.95);
          prende(arco(pm.x, pm.y + 1.05, pm.z, 1.3, 0.05, 1.25, 0.3, 0.24, -1), SEGUE.MOWANG);
        }]
      ],
      tick: null
    };
    G.grandSlam = (function () {
      var ini = 0.55, home = 2.45, n = 7, cues = [];
      cues.push([0, function () {
        anelChao(pa.x, pa.z, 1.5, 0.4);
        var ordem = [-1.25, 1.25, -2.6, 2.6];
        for (var i = 0; i < Q.pilares; i++) {
          var fundo = i < 2 ? 1.7 : 2.7, atraso = 0.08 + i * 0.12;
          pilar(pa.x - zx * fundo + zz * ordem[i], pa.z - zz * fundo - zx * ordem[i], 2.9 - atraso, atraso, 0.9, 4.8);
        }
      }]);
      var alt = [1.25, 0.8, 1.05, 1.35, 0.7, 1.1, 0.95];
      function golpe(i) {
        return function () {
          var sent = i % 2 ? 1 : -1, y = alt[i % alt.length];
          prende(arco(pm.x, pm.y + 1.02, pm.z, 1.42, sent * 0.14, 1.2, 0.31, 0.26, sent), SEGUE.MOWANG);
          batida(pa.x - dir * 0.1, pa.y + y, pa.z, 0.8 + i * 0.05);
          if (i % 2) anelChao(pa.x, pa.z, 1.0, 0.24);
        };
      }
      for (var i = 0; i < n; i++) cues.push([ini + (home - ini) * i / n, golpe(i)]);
      cues.push([home, function () {
        prende(arco(pm.x, pm.y + 1.02, pm.z, 1.95, 0.15, 1.55, 0.38, 0.42, 1), SEGUE.MOWANG);
        batida(pa.x, pa.y + 1.05, pa.z, 2.1);
        racha(pa.x, pa.z, 1.7, 0.6);
        anelChao(pa.x, pa.z, 2.6, 0.46);
        anelChao(pa.x, pa.z, 1.5, 0.32);
        estrelas(12, pa.x, pa.y + 0.4, pa.z, 5.2, 0.2, 0.55, 1.2, 2.2);
      }]);
      cues.push([gs.cineDur, function () { nocaute('grandSlam'); }]);
      return { fim: gs.cineDur, cues: cues, tick: null };
    })();

    // ---------- Blue Moon Homerun (único lugar da lua) ----------
    var bm = U.blueMoonHomerun, LUA_INI = 1.05, LUA_FIM = 2.55, ARREMESSO = 0.35;
    var lua = null;
    function posLua(k, v) {
      // sempre atrás dos lutadores em relação à câmera
      var q = k * k * (1.6 - 0.6 * k), d = V.luaDistancia;
      return v.set((pm.x + pa.x) * 0.5 - zx * d, chao + 8.6 - 5.2 * q, (pm.z + pa.z) * 0.5 - zz * d);
    }
    function posBastao(i, t, v) {
      if (op.bastaoNoAr) { op.bastaoNoAr(i, v); return v; }
      var a = t * 3.2 + i * Math.PI, r = Math.cos(a) * 1.7, k;
      v.set((pm.x + pa.x) * 0.5 + zz * r - zx * 1.3, chao + 3 + Math.sin(a) * 0.35, (pm.z + pa.z) * 0.5 - zx * r - zz * 1.3);
      if (t < LUA_INI) k = suave((t - ARREMESSO) / (LUA_INI - ARREMESSO));
      else if (t < LUA_FIM + 0.05) return v;
      else k = 1 - suave((t - LUA_FIM - 0.05) / (bm.cineDur - LUA_FIM - 0.05));
      mao(i, v3);
      return v.set(v3.x + (v.x - v3.x) * k, v3.y + (v.y - v3.y) * k, v3.z + (v.z - v3.z) * k);
    }
    G.blueMoonHomerun = {
      fim: bm.cineDur,
      cues: [
        [0, function () {
          anelChao(pm.x, pm.z, 1.2, 0.34);
          estrelas(5, pm.x, pm.y + 0.4, pm.z, 2.4, 0.14, 0.4, 1.57, 2.6);
        }],
        [ARREMESSO, function () {
          prende(arco(pm.x, pm.y + 1.15, pm.z, 1.35, 0.7, 1.2, 0.3, 0.3, 1), SEGUE.MOWANG);
          anelChao(pm.x, pm.z, 1.0, 0.26);
          if (!op.bastaoNoAr) {
            for (var i = 0; i < 2; i++) {
              posBastao(i, ARREMESSO, v1);
              var s = nasce(K.BASTAO, CAM.MEIO, v1.x, v1.y, v1.z, 0.9, 0.17, bm.cineDur - ARREMESSO);
              s.seg = SEGUE.BASTAO; s.p2 = i; s.vr = (i ? -1 : 1) * 22;
            }
          }
        }],
        [LUA_INI, function () {
          posLua(0, v1);
          var tam = 9 * I.lua;
          lua = nasce(K.LUA, CAM.FUNDO, v1.x, v1.y, v1.z, tam, tam, LUA_FIM - LUA_INI);
          lua.seg = SEGUE.LUA;
          anelChao((pm.x + pa.x) * 0.5, pa.z, 2.4, 0.5);
        }],
        [LUA_FIM, function () {
          if (lua && lua.k === K.LUA) lua.on = false; // some na hora do impacto
          lua = null;
          posLua(1, v1);
          nova(v1.x, v1.y, v1.z, 4.6, 0.4, 14, CAM.FUNDO);
          var s = nasce(K.ANEL, CAM.FUNDO, v1.x, v1.y, v1.z, 3, 3, 0.45);
          s.esc = 3.6;
          batida(pa.x, pa.y + 1.0, pa.z, 2.1);
          racha(pa.x, pa.z, 2.0, 0.65);
          anelChao(pa.x, pa.z, 3.4, 0.55);
          anelChao(pa.x, pa.z, 1.9, 0.38);
          estrelas(12, pa.x, pa.y + 0.6, pa.z, 5.4, 0.21, 0.6, 1.57, 3.4);
        }],
        [bm.cineDur, function () { nocaute('blueMoonHomerun'); }]
      ],
      tick: function (t, dt) {
        if (t >= ARREMESSO && pulso(0, t < LUA_INI || t > LUA_FIM ? 0.1 : 0.22, dt)) {
          for (var i = 0; i < 2; i++) {
            posBastao(i, t, v1);
            arco(v1.x, v1.y, v1.z, 0.52, t * 9 + i * 3, 1.9, 0.26, 0.17, i ? -1 : 1);
          }
        }
        if (t > LUA_INI && t < LUA_FIM && pulso(1, 0.11, dt)) {
          posLua((t - LUA_INI) / (LUA_FIM - LUA_INI), v2);
          var a = rnd() * 6.28, r = 2.9 * I.lua, d = 0.26 + rnd() * 0.2;
          var s = nasce(K.ESTRELA, CAM.FUNDO, v2.x + zz * Math.cos(a) * r, v2.y + Math.sin(a) * r, v2.z - zx * Math.cos(a) * r, d, d, 0.45);
          s.vy = -1.6; s.esc = 0.2; s.vr = 4;
        }
      }
    };

    // Só AVISA. Quem toca a animação de nocaute é o jogo.
    function nocaute(nome) {
      if (!op.aoNocaute) return;
      try { op.aoNocaute(nome); } catch (e) {
        if (typeof console !== 'undefined' && console.error) console.error('[Mowang] erro em aoNocaute:', e);
      }
    }
    // ---------- eventos de movimento e defesa ----------
    var EV = {
      passo: function () { anelChao(pm.x, pm.z, 0.3, 0.16); },
      pular: function () {
        anelChao(pm.x, pm.z, 0.75, 0.24);
        estrelas(2, pm.x, chao + 0.08, pm.z, 1.8, 0.1, 0.24, 1.57, 2.4);
      },
      aterrissar: function () {
        anelChao(pm.x, pm.z, 0.95, 0.26);
        racha(pm.x, pm.z, 0.5, 0.34);
      },
      defesa: function () {
        var x = pm.x + dir * 0.42, y = pm.y + 1.12;
        arco(x - dir * 0.4, y, pm.z, 0.62, 0.45, 0.7, 0.2, 0.17, 1);
        arco(x - dir * 0.4, y, pm.z, 0.62, -0.45, 0.7, 0.2, 0.17, -1);
        estrelas(3, x, y, pm.z, 2.2, 0.1, 0.24, 0.4, 1.8);
      },
      parry: function () {
        var x = pm.x + dir * 0.55, y = pm.y + 1.15;
        anelAr(x, y, pm.z, 0.85, 0.26, 0.6);
        arco(pm.x, y, pm.z, 1.05, 0.1, 1.2, 0.3, 0.24, 1);
        estrelas(7, x, y, pm.z, 3.6, 0.15, 0.36, 0.4, 2);
      },
      apanhar: function () { estrelas(3, pm.x, pm.y + 1.0, pm.z, 2, 0.1, 0.26, 2.6, 1.8); },
      apanharForte: function () {
        estrelas(6, pm.x, pm.y + 1.0, pm.z, 3, 0.13, 0.36, 2.5, 2);
        anelChao(pm.x, pm.z, 0.8, 0.24);
      },
      queda: function () { // chão recebendo o oponente nocauteado
        anelChao(pa.x, pa.z, 1.5, 0.36);
        racha(pa.x, pa.z, 0.9, 0.5);
        estrelas(5, pa.x, chao + 0.1, pa.z, 2.6, 0.13, 0.4, 1.57, 2.6);
      }
    };

    // ---------- motor ----------
    function solta() { // corta agendados e efeitos longos presos ao golpe anterior
      for (var i = 0; i < N; i++) {
        var s = P[i];
        if (s.on && s.seg !== SEGUE.PROJETIL && (s.t < 0 || (s.seg && s.dur > 0.5))) s.on = false;
      }
      lua = null;
    }

    function avancar(dt, tempo) {
      if (!R.g) return;
      R.t = typeof tempo === 'number' && tempo >= 0 ? tempo : R.t + dt;
      var g = R.g;
      while (R.i < g.cues.length && g.cues[R.i][0] <= R.t) g.cues[R.i++][1]();
      if (g.tick && dt > 0) g.tick(R.t, dt);
      if (R.t >= g.fim) R.g = null;
    }

    function mover(dt) {
      for (var i = 0; i < N; i++) {
        var s = P[i];
        if (!s.on) continue;
        s.t += dt;
        if (s.t >= s.dur) { s.on = false; continue; }
        if (s.t < 0) continue;
        s.rot += s.vr * dt;
        if (s.seg === SEGUE.MOWANG || s.seg === SEGUE.ALVO) {
          var p = s.seg === SEGUE.ALVO ? pa : pm;
          s.x = p.x + s.ox; s.y = p.y + s.oy; s.z = p.z + s.oz;
        } else if (s.seg === SEGUE.PROJETIL) {
          var o = L.proj;
          if (!o || o.visible === false || ('parent' in o && !o.parent) || !ler(o, v1)) { s.on = false; continue; }
          s.x = v1.x; s.y = v1.y; s.z = v1.z;
        } else if (s.seg === SEGUE.LUA) {
          posLua(s.t / s.dur, v1);
          s.x = v1.x; s.y = v1.y; s.z = v1.z;
        } else if (s.seg === SEGUE.BASTAO) {
          posBastao(s.p2, ARREMESSO + s.t, v1);
          s.x = v1.x; s.y = v1.y; s.z = v1.z;
        } else {
          s.vy -= s.g * dt;
          s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
          if (s.g && s.y < chao + 0.05 && s.vy < 0) { s.y = chao + 0.05; s.vy *= -0.35; s.vx *= 0.6; }
        }
      }
    }

    function escreve(s, n) {
      var u = Math.min(s.t / s.dur, 0.999), e = 1 - (1 - u) * (1 - u) * (1 - u);
      var f = 1 + (s.esc - 1) * e, j = n * 4;
      qZ.set(0, 0, Math.sin(s.rot * 0.5), Math.cos(s.rot * 0.5));
      qT.copy(s.modo === MODO.CHAO ? qChao : s.modo === MODO.PE ? qYaw : qCam).multiply(qZ);
      pos.set(s.x, s.y, s.z);
      esc.set(s.sx * f, s.sy * f, 1);
      M.compose(pos, qT, esc);
      M.toArray(malha.instanceMatrix.array, n * 16);
      atA.array[j] = s.k; atA.array[j + 1] = u; atA.array[j + 2] = s.alfa; atA.array[j + 3] = s.sd;
      atB.array[j] = s.p1; atB.array[j + 1] = s.p2; atB.array[j + 2] = s.tom; atB.array[j + 3] = s.asp;
    }

    function desenhar() {
      var n = 0, c, i, s;
      for (c = 0; c < 5; c++) {
        if (c === CAM.CHAO && op.sombra !== false && L.mow && L.mow.visible !== false) {
          var alto = Math.max(pm.y - chao, 0), t = Math.max(1 - alto * 0.3, 0.4);
          SOMB.k = K.SOMBRA; SOMB.modo = MODO.CHAO; SOMB.x = pm.x; SOMB.y = chao + 0.012; SOMB.z = pm.z;
          SOMB.sx = 1.15 * t; SOMB.sy = 0.75 * t; SOMB.alfa = t;
          escreve(SOMB, n++);
        }
        for (i = 0; i < N; i++) {
          s = P[i];
          if (s.on && s.t >= 0 && s.cam === c) escreve(s, n++);
        }
      }
      malha.count = n;
      malha.visible = n > 0;
      if (n > 0) {
        malha.instanceMatrix.needsUpdate = true;
        atA.needsUpdate = true;
        atB.needsUpdate = true;
      }
    }

    // ---------- API ----------
    var api = camadaNula();
    api.ativa = true;

    function seguro(fn) {
      return function (a, b) {
        if (!api.ativa) return false;
        try { return fn(a, b); } catch (e) {
          api.ativa = false;
          malha.visible = false;
          avisar(e);
          return false;
        }
      };
    }

    api.definirLutadores = seguro(function (mowang, alvo) {
      L.mow = mowang || null; L.alvo = alvo || null;
      lerCena();
      return true;
    });

    api.iniciar = seguro(function (nome, c) {
      var g = G[nome];
      if (!g) return false;
      c = c || {};
      if (c.mowang) L.mow = c.mowang;
      if (c.alvo) L.alvo = c.alvo;
      if (nome === 'homeRunAzul') L.proj = c.projetil || null;
      lerCena();
      dir = c.dir ? (c.dir < 0 ? -1 : 1) : (L.alvo ? (pa.x >= pm.x ? 1 : -1) : dir);
      mov = c.dirMov ? (c.dirMov < 0 ? -1 : 1) : dir;
      solta();
      acum[0] = acum[1] = acum[2] = 0;
      R.g = g; R.nome = nome; R.t = 0; R.i = 0;
      avancar(0);
      return true;
    });

    api.impacto = seguro(function (nome, c) {
      // agarrão e ultimates já desenham os próprios impactos na cena
      if (R.g && (nome === 'agarrao' || nome === 'grandSlam' || nome === 'blueMoonHomerun')) return true;
      lerCena();
      c = c || {};
      var x = pa.x - dir * 0.15, y = pa.y + (nome === 'baixo' ? 0.35 : 1.1), z = pa.z;
      if (c.ponto) { x = c.ponto.x; y = c.ponto.y; z = c.ponto.z; }
      if (B[nome]) {
        batida(x, y, z, B[nome].power);
        if (nome === 'pesado') anelChao(pa.x, pa.z, 1.1, 0.28);
        return true;
      }
      if (nome === 'homeRunAzul') {
        if (bolaViva()) bola.on = false; // a bola some no acerto
        bola = null;
        batida(x, y, z, 1.75);
        anelChao(pa.x, pa.z, 1.6, 0.34);
        estrelas(8, x, y, z, 4.6, 0.18, 0.5, 0.5, 3);
        return true;
      }
      if (nome === 'doubleSwing') {
        var fim = typeof c.final === 'boolean' ? c.final : (!R.g || R.t >= 0.75 * ds.dur);
        batida(x, y, z, fim ? 1.65 : 0.75);
        if (fim) { anelChao(pa.x, pa.z, 1.6, 0.34); racha(pa.x, pa.z, 0.9, 0.5); }
        return true;
      }
      if (nome === 'bullCharge') {
        batida(x, y, z, 1.8);
        racha(pa.x, pa.z, 1.4, 0.6);
        anelChao(pa.x, pa.z, 2.0, 0.4);
        return true;
      }
      batida(x, y, z, 1);
      return true;
    });

    api.evento = seguro(function (nome) {
      if (!EV[nome]) return false;
      lerCena();
      EV[nome]();
      return true;
    });

    api.passiva = seguro(function (ligada) {
      if (ligada && !orgulho && L.mow) { // aviso discreto, só estrelas nos bastões
        lerCena();
        for (var i = 0; i < 2; i++) {
          ponta(i, v1);
          estrelas(3, v1.x, v1.y, v1.z, 1.5, 0.12, 0.4, i ? 2.3 : 0.8, 1.2);
        }
      }
      orgulho = !!ligada;
      return true;
    });

    api.atualizar = seguro(function (dt, tempo) {
      dt = dt > 0 ? Math.min(dt, 0.1) : 0;
      lerCena();
      avancar(dt, tempo);
      if (orgulho && L.mow && pulso(3, 0.26, dt) && I.estrelas > 0) {
        var i = rnd() < 0.5 ? 0 : 1, d = 0.08 + rnd() * 0.05;
        ponta(i, v1);
        var s = nasce(K.ESTRELA, CAM.FRENTE, v1.x, v1.y, v1.z, d, d, 0.5);
        s.vx = dir * (i ? -0.5 : 0.5); s.vy = 0.55; s.esc = 0.2; s.vr = 5;
      }
      mover(dt);
      desenhar();
      return true;
    });

    api.interromper = seguro(function () {
      solta();
      R.g = null;
      return true;
    });

    api.limpar = seguro(function () {
      for (var i = 0; i < N; i++) P[i].on = false;
      R.g = null; bola = null; lua = null; L.proj = null; orgulho = false;
      acum[0] = acum[1] = acum[2] = acum[3] = 0;
      malha.count = 0; malha.visible = false;
      return true;
    });

    api.aquecer = seguro(function (renderer) { // compila o shader antes da luta
      if (!renderer || !renderer.compile || !cam) return false;
      var antes = malha.visible;
      malha.visible = true;
      renderer.compile(cena, cam);
      malha.visible = antes;
      return true;
    });

    api.descartar = function () { // funciona mesmo depois de uma falha
      api.ativa = false;
      if (malha.parent) malha.parent.remove(malha);
      if (malha.dispose) malha.dispose();
      geo.dispose();
      mat.dispose();
      L.mow = L.alvo = L.proj = null;
      return true;
    };

    return api;
  }

  MOWANG.criarCamada = function (opcoes) {
    try { return montar(opcoes || {}); } catch (e) { avisar(e); return camadaNula(); }
  };

  global.MOWANG_ANIMACOES_EFEITOS = MOWANG;
  if (typeof module !== 'undefined' && module.exports) module.exports = MOWANG;
})(typeof window !== 'undefined' ? window : globalThis);
