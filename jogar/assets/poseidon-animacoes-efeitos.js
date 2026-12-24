// ============================================================
// POSEIDON — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Poseidon, sem
//    substituir ATK.Poseidon / SPC.Poseidon / ULT.Poseidon /
//    ABSOLUTE_ZERO_DEF do index.
// 2) A camada só DESENHA (água líquida das ondas e do vórtice,
//    rastros do tridente, spray/espuma, gelo do Absolute Zero,
//    flashes, imagens residuais do dash e efeitos da ENTRADA).
//    Quem decide dano, alcance, tempo, cooldown, acerto e queda
//    é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Poseidon no index SOMENTE
//    com esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Poseidon ("Entrada e tudo", Pedro).
// 7) O tridente NUNCA some da mão nem fica invertido (modelo
//    separado poseidon-tridente.glb, mão direita). Ele só sai
//    da mão onde já sai hoje: Trident Throw (voa e volta pra
//    mão, nunca travado no ar) e Absolute Zero (cravado no
//    chão à frente dele e retirado no fim).
// 8) ÁGUA LÍQUIDA de verdade, poderosa, azul oceano — nunca
//    fumaça azul, nunca borrão preto (correção de Pedro).
// 9) Kraken foi RECUSADO por Pedro: não entra, não desenhar.
//
// ------------------------------------------------------------
// LIGAÇÃO DA CAMADA QUE DESENHA (Three.js r125 ou mais novo)
//
//   var fx = POSEIDON_ANIMACOES_EFEITOS.criarCamada(THREE, scene, {
//     camera: camera,
//     corpo: modeloDoPoseidon,       // raiz com o SkinnedMesh
//     tridente: objetoDoTridente,    // o MESMO objeto da mão e do voo
//     oponente: modeloDoOponente,
//     chaoY: 0,
//     qualidade: 'media',            // ou 'leve'
//     aoMomentoDaQueda: function (nomeDoUltimate) {
//       // o JOGO toca aqui a animação de nocaute do oponente
//     }
//   });
//   if (!fx) { /* falhou: manter o visual antigo */ }
//   else fx.aquecer(renderer, camera);   // na tela de carregamento
//
// Todo frame, DEPOIS do mixer/pose e ANTES do render, com o dt
// do jogo (dt = 0 no hitstop e na pausa):
//   fx.update(dt, {
//     x: p.x, y: p.y, z: p.z, lado: 1 ou -1,
//     movimento: 'idle',             // chave de POSEIDON.movimento
//     oponente: { x: o.x, y: o.y, z: o.z },
//     t: tempoDoGolpeAtual,          // opcional: sincronia exata
//     projetilX: xDaOceanWave,       // opcional: posição real da onda
//     tridente: objetoEmVoo,         // opcional: se o voo usa outro objeto
//     passiva: { regenerando: false, carregado: false }
//   });
//
// Eventos:
//   fx.iniciar('entrada')  ou leve, medio, pesado, baixo, aereo,
//      chute, oceanWave, tridentThrow, abyssVortex, dash
//      (dash aceita { dir: 1 ou -1 })
//   fx.iniciar('agarrao')            // quando o agarrão conecta
//   fx.iniciar('tsunamiOfTheAbyss')  // no COMEÇO da cena (cineDur)
//   fx.iniciar('absoluteZero')       // no COMEÇO da cena (cineDur)
//   fx.acertou(nome, {x,y,z}, { congelou: true })  // cada acerto
//      (congelou só quando a passiva congelar o oponente)
//   fx.marco('arremesso')            // instante real do arremesso
//   fx.marco('queda', {x,y,z})       // oponente bateu no chão
//   fx.interromper()                 // golpe cancelado / entrada pulada
//   fx.definirOponente(modelo)       // troca de adversário
//   fx.reset()                       // fim de round / nova luta
//   fx.dispose()                     // ao sair da luta
//
// fx.ativa vira false se algo falhar: voltar ao visual antigo.
// fx.congelamento vai de 0 a 1 no Absolute Zero: o jogo pode usar
// para parar animações do cenário e do oponente.
//
// IMPORTANTE: esta camada NÃO toca animação de nocaute. Ela só
// desenha explosão, respingo, gelo quebrando e avisa o momento.
// Quem faz o oponente cair é o JOGO.
// ------------------------------------------------------------
//
// Identidade: Poseidon, o senhor dos oceanos (panteão grego).
// 1,80 m, 1.100 HP, velocidade 1,5x, SÓ azul oceano, sem
// dourado. Frio, sereno e totalmente neutro, como quem já
// decidiu o fim antes da luta começar. Guarda ereta e serena
// com o tridente na mão direita baixa à frente
// (GUARD_POSEIDON), sem curvar. Nunca lutou no manhwa até o
// cap. 45: ataques criados e aprovados por Pedro um por um.
// ============================================================
(function (global) {
  'use strict';

  var POSEIDON = {
    id: 'Poseidon',
    nome: 'Poseidon, o senhor dos oceanos (panteão grego)',
    altura: 1.80,
    hp: 1100,
    velocidade: 1.5,
    cores: {
      fx: 0x0096c7,        // azul oceano principal (POSEIDON_C)
      claro: 0x48cae4,     // azul oceano claro (POSEIDON_LIGHT_C)
      dash: 0x00b4d8,      // dash líquido azul oceano
      espuma: 0xcaf0f8,    // espuma da onda
      profundo: 0x023e8a,  // azul profundo do abismo
      gelo: 0x90e0ef       // azul-gelo do Absolute Zero
    },
    voz: {
      id: 'avocado_v2:vd3_vd2_r8_rep5k_3363_v068_28k_g5k', // opção 4 oficial: fria, serena, séria, totalmente neutra
      selecao: 'You entered my domain without permission. The tide has already decided your end, and I will not stop it.',
      entrada: 'Silence. The ocean is deciding.',
      vitoria: 'The ocean has decided. As always.',
      nota: 'gritos dos 5 ataques e 3 gritos de dor frios/contidos aprovados, efeitos sem assobio'
    },

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 3.4,
      descricao: 'Surge ereto e sereno subindo de uma onda azul oceano, com o tridente na mão, e assume a guarda.',
      vozEm: 0.30,
      subida: 'começa embaixo da onda (y -1,15), sobe de 0,20s a 2,10s; onda azul oceano visível desde o primeiro quadro, encolhendo de 2,05s a 2,75s e sumindo; espuma azul oceano ao redor até 2,7s',
      guardaEm: 3.15,
      pulavel: true,
      efeitos: ['onda azul oceano líquida e poderosa surgindo com ele, espuma clara no topo',
        'tridente na mão direita o tempo todo, sem sumir nem inverter',
        'gotas e espuma azul oceano caindo ao redor na subida',
        'onda recuando e guarda ereta e serena no final',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais em assets/mixamo-clips.json) ----------
    // Poseidon reaproveita clipes genéricos do Zeus e cortes de
    // arma longa do Reed/Thanatos (mesmo esqueleto afk); parado
    // é pose procedural ereta, sem clipe curvado.
    movimento: {
      idle: { clip: 'idle (procedural ereto)', dur: 2.0 },
      andar: { clip: 'walk', dur: 1.367 },
      andarTras: { clip: 'walkback', dur: 1.2 },
      correr: { clip: 'run', dur: 0.6 },
      pular: { clip: 'jump', dur: 0.9 },
      apanhar: { clip: 'hit', dur: 0.85 },
      apanharForte: { clip: 'hitLarge', dur: 1.1 },
      defender: { clip: 'block', dur: 0.967 },
      ko: { clip: 'ko', dur: 2.15 },
      olhar: { clip: 'looking', dur: 2.9 },
      arremessado: { clip: 'grabThrown', dur: 1.55 },
      guarda: 'GUARD_POSEIDON (pose exata do código; ereto e sereno, tridente na mão direita baixa à frente, sem curvar)',
      paradoVivo: 'respiro mínimo e sereno na guarda, sem mudar a pose aprovada; ele quase não se mexe, o oceano se mexe por ele'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1,5x)
      recarga: 0.5,
      efeito: 'dash líquido azul oceano poderoso, corpo virando água com rastro de água e espuma por onde passa, imagens residuais líquidas, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Poseidon reais; dano na tabela genérica) ----------
    // TODOS os básicos são com o tridente, nenhum com braço/mão
    // vazia nem perna, e todos de longo alcance (Pedro,
    // 17/12/2026): o botão de chute é giro alto do tridente.
    basicos: {
      leve:  { dmg: 30, dur: 0.32, a0: 0.36, a1: 0.62, reach: 1.80, push: 2.0, react: 0.18, lunge: 0.7, power: 0.58, anchor: 'blade', trailW: 0.12, clip: 'atkLight', clipDur: 0.75,
               efeito: 'corte rápido horizontal com o tridente, rastro de água azul oceano' },
      medio: { dmg: 55, dur: 0.44, a0: 0.44, a1: 0.70, reach: 1.90, push: 3.4, react: 0.28, lunge: 0.9, power: 0.85, anchor: 'blade', trailW: 0.15, clip: 'atkMed', clipDur: 1.35,
               efeito: 'giro horizontal do tridente com água girando ao redor' },
      pesado:{ dmg: 90, dur: 0.62, a0: 0.48, a1: 0.76, reach: 2.00, push: 6.2, react: 0.40, lunge: 0.5, power: 1.0, anchor: 'blade', trailW: 0.17, clip: 'atkHeavy', clipDur: 1.45,
               efeito: 'tridente erguido descendo com onda azul oceano no impacto' },
      baixo: { dmg: 45, dur: 0.44, a0: 0.42, a1: 0.68, reach: 1.90, push: 3.0, react: 0.28, lunge: 0.45, power: 0.72, anchor: 'blade', trailW: 0.13, clip: 'atkLow', clipDur: 0.75,
               efeito: 'varredura com o tridente rente ao chão, água varrendo o solo' },
      aereo: { dmg: 65, dur: 0.40, a0: 0.34, a1: 0.72, reach: 1.80, push: 3.6, react: 0.30, lunge: 0, power: 0.88, anchor: 'blade', trailW: 0.13, clip: 'atkAir', clipDur: 0.6,
               efeito: 'mergulho com o tridente apontado para baixo, rastro de água' },
      chute: { dmg: 50, dur: 0.46, a0: 0.44, a1: 0.68, reach: 1.90, push: 4.0, react: 0.30, lunge: 0.65, power: 0.84, anchor: 'blade', trailW: 0.14, clip: 'soulReap (giro alto)', clipDur: 0.9,
               efeito: 'giro alto do tridente com arco de água — NÃO é chute, nenhuma perna' }
    },

    // ---------- ESPECIAIS (SPC.Poseidon reais) ----------
    especiais: {
      oceanWave: {
        label: 'Ocean Wave', dmg: 120, dur: 1.15, a0: 0.30, a1: 0.90,
        spawnU: 0.30, cd: 1.2, push: 5.8, react: 0.44, power: 1.0, reach: 6.8,
        anchor: 'blade', trailW: 0.16, clip: 'kingsJudgment', clipDur: 2.6,
        comportamento: 'onda gigante de água líquida azul oceano, poderosa de verdade, atravessando a arena na direção do oponente com crista de espuma clara; tridente na mão o tempo todo'
      },
      tridentThrow: {
        label: 'Trident Throw', dmg: 115, dur: 1.25, a0: 0.28, a1: 0.85,
        spawnU: 0.28, cd: 1.1, push: 4.8, react: 0.42, power: 1.0, reach: 6.8,
        anchor: 'blade', trailW: 0.13, clip: 'kingsDischarge', clipDur: 1.5,
        comportamento: 'arremessa o tridente com água girando ao redor dele atravessando a arena; o tridente volta pra mão dele no fim, nunca travado no ar, nunca invertido'
      },
      abyssVortex: {
        label: 'Abyss Vortex', dmg: 135, dur: 1.60, a0: 0.30, a1: 0.90,
        spawnU: 0.30, cd: 1.3, push: 3.2, react: 0.40, power: 1.0, reach: 4.6,
        anchor: 'handL', trailW: 0.14, clip: 'kingsImmortality', clipDur: 1.4,
        comportamento: 'redemoinho de água azul oceano do abismo surge embaixo do oponente, prende e gira ele (3 ticks de 45 = 135); mão esquerda comandando, tridente firme na direita'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      tsunamiOfTheAbyss: {
        label: 'Tsunami of the Abyss', dmg: 260, dashDur: 0.55, cineDur: 3.0,
        recoverDur: 0.9, cd: 6, reach: 6.5, anchor: 'blade', trailW: 0.16,
        clip: 'tsunamiOfTheAbyss', clipDur: 3.2,
        comportamento: 'comanda no lugar erguendo o tridente e um tsunami colossal de água líquida azul oceano cobre metade da arena na direção do oponente (onda de 0,35s a 2,55s crescendo, explosão líquida aos 1,90s, oponente preso na onda e jogado longe quando ela recua, aos 2,45s)',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      },
      absoluteZero: {
        label: 'Absolute Zero', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.2,
        recoverDur: 0.9, cd: 8, reach: 0, anchor: 'blade', trailW: 0.14,
        clip: 'absoluteZero', clipDur: 2.1,
        comportamento: 'criação de Pedro: ergue o tridente e crava ele no chão à frente (aos 1,10s, pontas pra baixo) e o Zero Absoluto congela o próprio tempo — todo o cenário e o oponente congelam na cor azul-gelo (véu, névoa e casca de gelo de 0,55s a 3,05s), TUDO menos Poseidon e o tridente, que continuam nas cores normais; dano terrível de 299, ele retira o tridente do chão e o gelo derrete',
        fim: 'acertado = oponente cai em animação de nocaute quando o gelo quebra (regra geral do Pedro, sem exceção)'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      dur: 2.0, clip: 'grab', clipDur: 1.6,
      comportamento: 'a água azul oceano prende o oponente à frente dele e ele arremessa longe com o tridente (70% de perto); tridente na mão o tempo todo'
    },

    // ---------- PASSIVA ----------
    passiva: {
      label: "Ocean's Silence",
      comportamento: 'parado sem tomar dano por 2s, regenera energia (+6 por segundo) com faíscas azul oceano discretas e o próximo golpe que acertar congela um pouco o oponente (paralisa 0,7s, faíscas azul-gelo); apanhar zera o silêncio. Não mudar a fórmula.'
    }
  };

  // ============================================================
  // AJUSTES VISUAIS (só desenho; nada aqui muda gameplay)
  // ============================================================
  POSEIDON.visual = {
    intensidade: {
      onda: 1.0,      // altura das ondas
      gotas: 1.0,     // quantidade de gotas e espuma
      impacto: 1.0,   // tamanho do estouro de água
      rastro: 1.0,    // largura do rastro do tridente
      veu: 0.58,      // força do azul-gelo no cenário (0 a 0.75)
      respiro: 1.0,   // respiro e peso do corpo
      contorno: 0.45, // escurecimento azul na borda do corpo
      sombra: 0.30    // sombra de contato no chão
    },
    qualidade: {
      leve:  { gotas: 120, residuais: 2, malhas: 1 },
      media: { gotas: 220, residuais: 3, malhas: 2 }
    },
    // marcos já descritos nos textos acima, repetidos em número
    marcos: {
      entrada: { recuaDe: 2.05, recuaAte: 2.75, espumaAte: 2.7 },
      tsunami: { de: 0.35, explode: 1.90, recua: 2.45, ate: 2.55 },
      zero: { de: 0.55, crava: 1.10, quebra: 2.85, ate: 3.05 },
      arremessoU: 0.62 // só estimativa visual; fx.marco('arremesso') manda
    }
  };

  // ---------- utilidades ----------
  function lim(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function suave(v) { v = lim(v, 0, 1); return v * v * (3 - 2 * v); }
  function sai(v) { v = 1 - lim(v, 0, 1); return 1 - v * v * v; }
  function mist(a, b, k) { return a + (b - a) * k; }
  function sorteio(a, b) { return a + Math.random() * (b - a); }

  // Ruído 64x64 que se repete: R = nuvem, G = veios/rachaduras.
  function criarRuido(T) {
    var N = 64, C = 6, d = new Uint8Array(N * N * 4), s = 7919;
    var g8 = [], g16 = [], cx = [], cy = [], i, x, y;
    function r() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    for (i = 0; i < 64; i++) g8.push(r());
    for (i = 0; i < 256; i++) g16.push(r());
    for (i = 0; i < C * C; i++) { cx.push(r()); cy.push(r()); }
    function vn(g, n, u, v) {
      var fx = u * n, fy = v * n, ix = Math.floor(fx), iy = Math.floor(fy);
      var tx = suave(fx - ix), ty = suave(fy - iy);
      var x1 = (ix + 1) % n, y1 = (iy + 1) % n;
      return mist(mist(g[iy * n + ix], g[iy * n + x1], tx),
        mist(g[y1 * n + ix], g[y1 * n + x1], tx), ty);
    }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var u = x / N, v = y / N, o = (y * N + x) * 4;
      var f = vn(g8, 8, u, v) * 0.65 + vn(g16, 16, u, v) * 0.35;
      var pu = u * C, pv = v * C, iu = Math.floor(pu), iv = Math.floor(pv);
      var f1 = 9, f2 = 9, a, b;
      for (b = -1; b <= 1; b++) for (a = -1; a <= 1; a++) {
        var q = ((iv + b + C) % C) * C + ((iu + a + C) % C);
        var dx = iu + a + cx[q] - pu, dy = iv + b + cy[q] - pv;
        var ds = Math.sqrt(dx * dx + dy * dy);
        if (ds < f1) { f2 = f1; f1 = ds; } else if (ds < f2) f2 = ds;
      }
      d[o] = lim((f - 0.5) * 1.5 + 0.5, 0, 1) * 255;
      d[o + 1] = lim(f2 - f1, 0, 1) * 255;
      d[o + 2] = r() * 255;
      d[o + 3] = 255;
    }
    var t = new T.DataTexture(d, N, N, T.RGBAFormat);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = t.minFilter = T.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  }

  // ============================================================
  // SHADERS (água opaca em faixas de cor: líquida, nunca névoa)
  // ============================================================
  var GLSL = [
    'uniform sampler2D uRuido; uniform float uT;',
    'uniform vec3 uFx; uniform vec3 uClaro; uniform vec3 uEsp; uniform vec3 uProf; uniform vec3 uGelo;',
    'vec3 agua(float luz, vec2 fl){',
    '  float n = texture2D(uRuido, fl).r;',
    '  float veia = texture2D(uRuido, fl*1.6 + n*.12).g;',
    '  float l = luz + (n-.5)*.34;',
    '  vec3 c = mix(uProf, uFx, smoothstep(.30,.44,l));',
    '  c = mix(c, uClaro, smoothstep(.72,.80,l));',
    '  return mix(c, uClaro, (1.-smoothstep(.03,.10,veia))*.5*smoothstep(.34,.5,l));',
    '}', ''
  ].join('\n');

  var ONDA_VS = [
    'uniform float uT; uniform float uDobra;',
    'varying vec2 vUv; varying vec3 vN; varying float vAlt;',
    'void main(){',
    '  vUv = uv; vec3 p = position; vAlt = p.y;',
    '  p.y *= 1. + .06*sin(uT*8. + p.z*5. + p.x*4.);',
    '  p.x += .05*p.y*sin(uT*6. + p.z*3.) + uDobra*p.y*p.y*.35;',
    '  vN = normalMatrix*normal;',
    '  gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);',
    '}'
  ].join('\n');
  var ONDA_FS = [
    'uniform float uEro; varying vec2 vUv; varying vec3 vN; varying float vAlt;',
    'void main(){',
    '  vec3 n = normalize(vN + vec3(0.,.0001,0.)); if(!gl_FrontFacing) n = -n;',
    '  float luz = (dot(n, vec3(.30,.76,.57))*.5+.5)*.72 + vAlt*.24;',
    '  vec2 fl = vec2(vUv.y*1.3, vUv.x*1.6 - uT*.55);',
    '  float r = texture2D(uRuido, fl).r;',
    '  if(r < uEro) discard;',
    '  vec3 c = agua(luz, fl);',
    '  float crista = 1.-smoothstep(0.,.17,abs(vUv.x-.47));',
    '  float pe = smoothstep(.90,1.,vUv.x) + smoothstep(.82,1.,abs(vUv.y*2.-1.));',
    '  float e = smoothstep(.60,.66, r*.55 + crista*.62 + min(pe,1.)*.42);',
    '  c = mix(c, uEsp*(.78+.20*luz), e);',
    '  gl_FragColor = vec4(c,1.);',
    '}'
  ].join('\n');

  var VORT_VS = [
    'uniform float uT; uniform float uR0; uniform float uR1;',
    'varying vec2 vUv; varying vec3 vN;',
    'void main(){',
    '  vUv = uv; float a = uv.x*6.2831853; float h = uv.y;',
    '  float r = mix(uR0,uR1,h*h)*(1.+.08*sin(a*3.+uT*11.-h*7.));',
    '  vN = normalMatrix*vec3(cos(a),.15,sin(a));',
    '  gl_Position = projectionMatrix*modelViewMatrix*vec4(cos(a)*r,h,sin(a)*r,1.);',
    '}'
  ].join('\n');
  var VORT_FS = [
    'uniform float uFaixas; uniform float uPasso; uniform float uVel;',
    'uniform float uCheio; uniform float uFrente; uniform float uEro;',
    'varying vec2 vUv; varying vec3 vN;',
    'void main(){',
    '  vec3 n = normalize(vN + vec3(0.,.0001,0.));',
    '  float perto = smoothstep(-.15,.25,n.z);',
    '  vec2 fl = vec2(vUv.x*2. + uT*uVel, vUv.y*.8 + vUv.x);',
    '  float r = texture2D(uRuido, fl).r;',
    '  float b = abs(fract(vUv.x*uFaixas + vUv.y*uPasso + uT*uVel*1.6)-.5)*2.;',
    '  float cheio = uCheio*mix(1.,uFrente,perto) + (r-.5)*.40;',
    '  if(b > cheio || r < uEro || vUv.y > .88+(r-.5)*.5) discard;',
    '  vec3 c = agua((dot(n, vec3(.30,.60,.74))*.5+.5)*.85, fl);',
    '  float e = smoothstep(cheio-.17,cheio-.09,b)*smoothstep(.36,.46,r);',
    '  e = max(e, smoothstep(.74,.82,vUv.y+(r-.5)*.4));',
    '  c = mix(c, uEsp*mix(.74,.97,perto), e);',
    '  gl_FragColor = vec4(c,1.);',
    '}'
  ].join('\n');

  // Lâminas: 0 poça/anel, 1 redemoinho, 2 gelo no chão,
  // 3 estouro de impacto, 4 sombra, 5 véu de gelo do cenário.
  var LAM_VS = [
    'varying vec2 vUv;',
    'void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }'
  ].join('\n');
  var LAM_FS = [
    'uniform float uModo; uniform float uVaz; uniform float uSem; uniform float uAlfa; uniform vec2 uEsc;',
    'varying vec2 vUv;',
    'void main(){',
    '  vec2 p = vUv*2.-1.; float d = length(p);',
    '  float a = atan(p.y, p.x + .00001)/6.2831853;',
    '  vec3 c; float al = uAlfa;',
    '  if(uModo < .5){',
    '    float r = texture2D(uRuido, p*.45+uSem).r;',
    '    float vz = step(.001,uVaz);',
    '    float fora = min(.84+(r-.5)*.5,.99);',
    '    float dentro = (uVaz*1.3+(r-.5)*.5)*vz;',
    '    if(d > fora || d < dentro) discard;',
    '    c = agua(.44+r*.2, p*.55+vec2(uSem+uT*.06,uT*.04));',
    '    float e = max(smoothstep(fora-.13,fora-.07,d), (1.-smoothstep(dentro+.05,dentro+.11,d))*vz);',
    '    c = mix(c, uEsp*.94, e);',
    '  } else if(uModo < 1.5){',
    '    float r = texture2D(uRuido, vec2(a*2.+uT*.5,d*.8)).r;',
    '    if(d > .88+(r-.5)*.24) discard;',
    '    float s = abs(fract(a*3.+1.2/(d+.25)+uT*1.6)-.5)*2.;',
    '    c = mix(uProf*.80, uFx, smoothstep(.12,.85,d+(r-.5)*.4));',
    '    c = mix(c, uClaro, smoothstep(.62,.72,s+(r-.5)*.4)*.8);',
    '    c = mix(c, uEsp*.96, smoothstep(.86,.93,s)*smoothstep(.25,.6,d));',
    '  } else if(uModo < 2.5){',
    '    vec4 m = texture2D(uRuido, p*uEsc*.16+uSem);',
    '    float frente = uVaz+(m.r-.5)*.20;',
    '    if(d > frente) discard;',
    '    float raia = abs(fract(a*11.+(m.r-.5)*1.3)-.5)*2.;',
    '    c = mix(uFx*.62+uGelo*.22, uGelo*.86, smoothstep(.25,.75,m.r));',
    '    c = mix(c, uEsp, (1.-smoothstep(.02,.07,m.g))*.75);',
    '    c = mix(c, uProf, (1.-smoothstep(.04,.12,raia))*(1.-smoothstep(.04,.26,d))*.85);',
    '    c = mix(c, uEsp, smoothstep(frente-.04,frente-.01,d));',
    '  } else if(uModo < 3.5){',
    '    float r = texture2D(uRuido, vec2(a*3.,uSem)).r;',
    '    float ponta = mix(.38,1.,smoothstep(.35,.78,r));',
    '    float q = d/ponta;',
    '    if(q > 1. || q < uVaz) discard;',
    '    c = mix(uEsp, uClaro, smoothstep(.30,.38,q));',
    '    c = mix(c, uFx, smoothstep(.58,.66,q));',
    '    c = mix(c, uProf, smoothstep(.86,.92,q));',
    '  } else if(uModo < 4.5){',
    '    c = uProf*.28; al *= 1.-smoothstep(.15,1.,d);',
    '  } else {',
    '    vec4 m = texture2D(uRuido, p*vec2(2.6,1.2)+uSem);',
    '    c = mix(uGelo*.80, uFx*.62+uGelo*.16, smoothstep(-.7,.8,p.y+(m.r-.5)*.6));',
    '    c = mix(c, uEsp*.92, (1.-smoothstep(.02,.06,m.g))*.45);',
    '    al *= .88+.12*m.r;',
    '  }',
    '  gl_FragColor = vec4(c,al);',
    '}'
  ].join('\n');

  var GOTA_VS = [
    'attribute vec3 aPos; attribute vec3 aVel; attribute vec4 aDad;',
    'varying vec2 vQ; varying float vTipo;',
    'void main(){',
    '  vQ = position.xy; vTipo = aDad.z;',
    '  vec4 c = modelViewMatrix*vec4(aPos,1.);',
    '  vec3 v = (modelViewMatrix*vec4(aVel,0.)).xyz;',
    '  float sp = length(v.xy);',
    '  vec2 d = sp > .05 ? v.xy/sp : vec2(0.,1.);',
    '  float est = aDad.z < .5 ? 1.+min(sp*.20,2.0) : 1.;',
    '  if(aDad.z > 1.5){ float g = aDad.w*6.28; d = vec2(cos(g),sin(g)); est = 1.5; }',
    '  float tam = aDad.x*smoothstep(0.,.25,aDad.y);',
    '  c.xy += d*position.y*tam*est + vec2(d.y,-d.x)*position.x*tam;',
    '  gl_Position = projectionMatrix*c;',
    '}'
  ].join('\n');
  var GOTA_FS = [
    'varying vec2 vQ; varying float vTipo;',
    'void main(){',
    '  vec3 c;',
    '  if(vTipo < .5){',
    '    float w = mix(.35,1.,smoothstep(-1.,.5,vQ.y));',
    '    float d = length(vec2(vQ.x/w,vQ.y)); if(d > 1.) discard;',
    '    c = mix(uFx, uProf, smoothstep(.66,.80,d));',
    '    c = mix(c, uClaro, 1.-smoothstep(.34,.42,length(vQ-vec2(-.20,.28))));',
    '    c = mix(c, uEsp, 1.-smoothstep(.12,.18,length(vQ-vec2(-.24,.38))));',
    '  } else if(vTipo < 1.5){',
    '    float d = length(vQ); if(d > 1.) discard;',
    '    c = mix(uEsp, uClaro, smoothstep(.10,.24,d*.5-vQ.y*.4-.20));',
    '  } else {',
    '    float e = abs(vQ.x)*1.7+abs(vQ.y); if(e > 1.) discard;',
    '    c = mix(uGelo*.70+uFx*.20, uGelo, step(0.,vQ.x));',
    '    c = mix(c, uEsp, step(.80,e)*step(0.,vQ.y));',
    '  }',
    '  gl_FragColor = vec4(c,1.);',
    '}'
  ].join('\n');

  var RASTRO_FS = [
    'uniform float uFim; varying vec2 vUv;',
    'void main(){',
    '  float r = texture2D(uRuido, vec2(vUv.x*1.4-uT*1.6, vUv.y*.5)).r;',
    '  float larg = mix(1.,.16,vUv.x);',
    '  float corte = 1.-larg+(r-.5)*.34;',
    '  if(vUv.y < corte || vUv.x+uFim > .96+(r-.5)*.30) discard;',
    '  vec3 c = agua(.38+vUv.y*.34, vec2(vUv.x*.9-uT*1.1, vUv.y*.45));',
    '  float e = max(smoothstep(.84,.90,vUv.y+(r-.5)*.18), 1.-smoothstep(corte+.04,corte+.10,vUv.y));',
    '  c = mix(c, uEsp*.96, e*smoothstep(.30,.42,r+.12));',
    '  gl_FragColor = vec4(c,1.);',
    '}'
  ].join('\n');

  var GELO_VS = [
    'varying vec3 vN; varying float vAlt;',
    'void main(){ vN = normalMatrix*normal; vAlt = position.y;',
    '  gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }'
  ].join('\n');
  var GELO_FS = [
    'varying vec3 vN; varying float vAlt;',
    'void main(){',
    '  float l = dot(normalize(vN+vec3(0.,.0001,0.)), vec3(.45,.60,.66))*.5+.5;',
    '  vec3 c = mix(uFx*.55+uGelo*.18, uGelo*.94, smoothstep(.42,.72,l));',
    '  c = mix(c, uEsp, smoothstep(.55,1.,vAlt)*.6);',
    '  gl_FragColor = vec4(c,1.);',
    '}'
  ].join('\n');

  // Casca sobre a malha real do corpo (água no dash, gelo no oponente).
  var CASCA_VS = [
    'vGW = (modelMatrix*vec4(transformed,1.)).xyz; vGN = vec3(0.,0.,1.);',
    '#ifdef USE_SKINNING',
    '  vGN = (boneMatX*(bindMatrix*vec4(normal,0.))).xyz;',
    '#endif',
    '#include <project_vertex>',
    'gl_Position.x += (1.-uGeloM)*sin(vGW.y*16.+uT*26.)*.006*gl_Position.w;',
    'gl_Position.z += uAtras*gl_Position.w;'
  ].join('\n');
  var CASCA_FS = [
    'float rz = texture2D(uRuido, vGW.xy*.55 + vec2(0.,(1.-uGeloM)*uT*.4)).r;',
    'if(vGW.y > uCorte+(rz-.5)*.30 || rz < uEro) discard;',
    'vec3 nz = normalize(vGN+vec3(0.,.0001,0.));',
    'vec3 cz;',
    'if(uGeloM < .5){',
    '  cz = agua(.44+.30*dot(nz,vec3(.3,.75,.55)), vGW.xy*.5+vec2(0.,-uT*.35));',
    '  cz = mix(cz, uEsp*.95, smoothstep(.70,.75,rz)*.9);',
    '} else {',
    '  vec3 fz = normalize(floor(nz*2.5+.5)+vec3(.001,.002,.001));',
    '  float lz = .5+.5*dot(fz,vec3(.3,.75,.55));',
    '  cz = mix(uFx*.55+uGelo*.20, uGelo*.96, smoothstep(.30,.75,lz));',
    '  cz = mix(cz, uEsp, (1.-smoothstep(.02,.08,texture2D(uRuido,vGW.xy*.7).g))*.7);',
    '  cz = mix(cz, uEsp, smoothstep(uCorte-.10,uCorte,vGW.y));',
    '}',
    'gl_FragColor = vec4(cz,1.);',
    '#include <fog_fragment>'
  ].join('\n');

  // ============================================================
  // CAMADA QUE DESENHA
  // ============================================================
  function montar(T, cena, opts) {
    var V = POSEIDON.visual, I = V.intensidade, M = V.marcos;
    var Q = V.qualidade[opts.qualidade] || V.qualidade.media;
    var CHAO = opts.chaoY || 0;
    var FUNDO_Z = opts.fundoZ == null ? -2.4 : opts.fundoZ;
    var REV = parseInt(T.REVISION, 10) || 150;
    var grupo = new T.Group();
    grupo.name = 'PoseidonFX';
    var descartar = [], restaurar = [], destruida = false;

    // cor crua em sRGB: evita conversão dupla e azul lavado
    function rgb(hex) {
      return new T.Vector3((hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255);
    }
    var ruido = criarRuido(T);
    descartar.push(ruido);
    var comum = {
      uRuido: { value: ruido }, uT: { value: 0 },
      uFx: { value: rgb(POSEIDON.cores.fx) },
      uClaro: { value: rgb(POSEIDON.cores.claro) },
      uEsp: { value: rgb(POSEIDON.cores.espuma) },
      uProf: { value: rgb(POSEIDON.cores.profundo) },
      uGelo: { value: rgb(POSEIDON.cores.gelo) }
    };

    function material(vs, fs, uni, extra) {
      var u = {}, k;
      for (k in comum) u[k] = comum[k];
      for (k in uni) u[k] = { value: uni[k] };
      var m = new T.ShaderMaterial({
        uniforms: u, vertexShader: vs, fragmentShader: GLSL + fs, side: T.DoubleSide
      });
      m.toneMapped = false;
      if (extra) for (k in extra) m[k] = extra[k];
      descartar.push(m);
      return m;
    }
    function malha(nu, nv, fn) {
      var p = [], uv = [], ix = [], i, j, q, a, c;
      for (j = 0; j <= nv; j++) for (i = 0; i <= nu; i++) {
        q = fn(i / nu, j / nv);
        p.push(q[0], q[1], q[2]);
        uv.push(i / nu, j / nv);
      }
      for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) {
        a = j * (nu + 1) + i; c = a + nu + 1;
        ix.push(a, a + 1, c + 1, a, c + 1, c);
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      descartar.push(g);
      return g;
    }
    function objeto(geo, mat, ordem) {
      var m = new T.Mesh(geo, mat);
      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = ordem || 0;
      grupo.add(m);
      return m;
    }

    // ---------- estado lido do jogo ----------
    var eu = { x: 0, y: 0, z: 0, lado: 1, mov: 'idle' };
    var op = { x: 1.8, y: 0, z: 0 };
    var quadro = {}, dtA = 0, densidade = I.gotas, cong = 0;
    var atual = null, ultimoNome = '', parcial = 0;

    // ---------- geometrias compartilhadas ----------
    var perfil = new T.SplineCurve([
      [-1.0, 0], [-0.72, 0.16], [-0.46, 0.40], [-0.22, 0.68], [0, 0.90],
      [0.20, 1.0], [0.40, 0.98], [0.55, 0.86], [0.44, 0.80], [0.30, 0.74],
      [0.18, 0.60], [0.13, 0.42], [0.20, 0.22], [0.36, 0.08], [0.60, 0]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); }));
    var geoOnda = malha(26, 12, function (u, v) {
      var q = perfil.getPoint(u), z = 1 - 2 * v;
      var w = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(z), 2.6)));
      return [q.x * (0.55 + 0.45 * w) - z * z * 0.22, Math.max(0, q.y * w), z];
    });
    var geoVort = malha(28, 9, function (u, v) {
      var a = u * Math.PI * 2;
      return [Math.cos(a), v, Math.sin(a)];
    });
    var geoQuad = malha(1, 1, function (u, v) { return [u * 2 - 1, v * 2 - 1, 0]; });

    // ---------- pools ----------
    function novoSlot(m) { return { m: m, u: m.material.uniforms, t: 0, vivo: false, o: null, x: 0, k: 0, pulso: 0 }; }
    function pegar(lista) {
      var i, melhor = lista[0], maior = -1, f;
      for (i = 0; i < lista.length; i++) {
        if (!lista[i].vivo) return lista[i];
        f = lista[i].t / lista[i].o.dur;
        if (f > maior && !lista[i].o.preso) { maior = f; melhor = lista[i]; }
      }
      return melhor;
    }
    function apagar(s) { s.vivo = false; s.m.visible = false; }
    function acender(s, o) { s.o = o; s.t = 0; s.pulso = 0; s.vivo = true; s.m.visible = true; return s; }

    var ondas = [], vorts = [], laminas = [], i;
    for (i = 0; i < 3; i++) ondas.push(novoSlot(objeto(geoOnda,
      material(ONDA_VS, ONDA_FS, { uEro: 0, uDobra: 0 }), 0)));
    for (i = 0; i < 2; i++) vorts.push(novoSlot(objeto(geoVort,
      material(VORT_VS, VORT_FS, { uR0: 1, uR1: 1, uFaixas: 3, uPasso: 1, uVel: 1, uCheio: 0.6, uFrente: 0.5, uEro: 0 }), 0)));
    function matLamina() {
      return material(LAM_VS, LAM_FS,
        { uModo: 0, uVaz: 0, uSem: 0, uAlfa: 1, uEsc: new T.Vector2(1, 1) },
        { transparent: true, depthWrite: false });
    }
    for (i = 0; i < 6; i++) laminas.push(novoSlot(objeto(geoQuad, matLamina(), 3)));

    var sombra = objeto(geoQuad, matLamina(), 1);
    sombra.rotation.x = -Math.PI / 2;
    sombra.material.uniforms.uModo.value = 4;
    sombra.material.uniforms.uAlfa.value = I.sombra;

    // Onda: grande atrás dos lutadores, baixa na frente deles.
    // Assim há volume sem esconder ninguém.
    function onda(o) {
      var s = acender(pegar(ondas), o);
      passoOnda(s, 0);
      return s;
    }
    function passoOnda(s, dt) {
      var o = s.o, r, k, x;
      s.t += dt;
      if (s.t >= o.dur) { apagar(s); return; }
      k = mist(o.k0 || 0, 1, suave(s.t / (o.tIn || 0.1)));
      r = lim((s.t - (o.dur - o.tOut)) / o.tOut, 0, 1);
      x = mist(o.x0, o.x1, lim(s.t / (o.tMov || o.dur), 0, 1));
      if (o.segue === 'projetil' && typeof quadro.projetilX === 'number') x = quadro.projetilX;
      if (o.segue === 'oponente') x = op.x + (o.dx || 0);
      s.x = x;
      s.k = k * (1 - 0.92 * suave(r));
      s.m.position.set(x, CHAO, o.z);
      s.m.scale.set(o.lado * o.l * (0.7 + 0.3 * k) * (1 + 0.7 * r),
        Math.max(0.02, o.h * I.onda * s.k), o.p * (0.75 + 0.25 * k));
      s.u.uEro.value = r > 0.5 ? (r - 0.5) * 1.7 : 0;
      s.u.uDobra.value = (o.dobra || 0) * k;
    }

    var CIMA = new T.Vector3(0, 1, 0), vt = new T.Vector3();
    function vortice(o) {
      var s = acender(pegar(vorts), o), u = s.u;
      u.uFaixas.value = o.faixas; u.uPasso.value = o.passo; u.uVel.value = o.vel;
      u.uCheio.value = o.cheio; u.uFrente.value = o.frente;
      s.m.quaternion.set(0, 0, 0, 1);
      passoVortice(s, 0);
      return s;
    }
    function passoVortice(s, dt) {
      var o = s.o, r, k, e;
      s.t += dt;
      if (s.t >= o.dur) { apagar(s); return; }
      k = mist(o.k0 || 0, 1, suave(s.t / (o.tIn || 0.1)));
      r = lim((s.t - (o.dur - o.tOut)) / o.tOut, 0, 1);
      s.pulso = Math.max(0, s.pulso - dt * 5);
      s.k = k * (1 - 0.65 * suave(r));
      e = (0.6 + 0.4 * k) * (1 + 0.55 * r) * (1 + 0.22 * s.pulso);
      s.u.uR0.value = o.r0 * e;
      s.u.uR1.value = o.r1 * e;
      s.u.uEro.value = r * 0.85;
      s.m.scale.set(1, Math.max(0.02, o.alt * s.k), 1);
      if (o.segue === 'oponente') s.m.position.set(op.x, CHAO + (o.y || 0), op.z);
      else if (o.segue === 'tridente') {
        s.m.quaternion.setFromUnitVectors(CIMA, tri.dir);
        vt.copy(tri.dir).multiplyScalar(-o.alt * 0.92).add(tri.ponta);
        s.m.position.copy(vt);
      } else if (o.segue === 'eu') s.m.position.set(eu.x, eu.y + (o.y || 0), eu.z);
      else s.m.position.set(o.x, CHAO + (o.y || 0), o.z);
    }

    function lamina(o) {
      var s = acender(pegar(laminas), o), u = s.u, m = s.m;
      u.uModo.value = o.modo;
      u.uSem.value = Math.random();
      u.uEsc.value.set(o.w, o.h);
      m.rotation.set(o.plano === 'chao' ? -Math.PI / 2 : 0, 0, 0);
      m.renderOrder = o.modo === 5 ? 0 : (o.modo === 3 ? 5 : 3);
      passoLamina(s, 0);
      return s;
    }
    function passoLamina(s, dt) {
      var o = s.o, e, x, z, al;
      s.t += dt;
      if (s.t >= o.dur) { apagar(s); return; }
      e = mist(o.e0 == null ? 1 : o.e0, 1, sai(s.t / o.dur * (o.rap || 1.7)));
      x = o.x; z = o.z;
      if (o.segue === 'oponente') { x = op.x; z = op.z; }
      if (o.ancora) x += o.ancora * o.w * e;
      s.m.position.set(x, o.y, z);
      s.m.scale.set(o.w * e, o.h * e, 1);
      if (o.plano === 'camera' && opts.camera) s.m.quaternion.copy(opts.camera.quaternion);
      s.u.uVaz.value = o.vazFixo != null ? o.vazFixo
        : (o.vaz || 0) * suave((s.t - (o.vazDe || 0)) / Math.max(0.01, o.dur - (o.vazDe || 0)));
      al = o.alfa == null ? 1 : o.alfa;
      if (o.tOut) al *= 1 - suave((s.t - (o.dur - o.tOut)) / o.tOut);
      s.u.uAlfa.value = al;
      s.m.visible = al > 0.005;
    }
    function poca(x, z, w, h, dur, ancora) {
      return lamina({ modo: 0, plano: 'chao', x: x, y: CHAO + 0.02, z: z, w: w, h: h,
        dur: dur, e0: 0.25, vaz: 1, vazDe: dur * 0.30, ancora: ancora || 0 });
    }
    function estouro(x, y, z, tam, dur) {
      return lamina({ modo: 3, plano: 'camera', x: x, y: y, z: z + 0.38,
        w: tam * I.impacto, h: tam * I.impacto, dur: dur, e0: 0.35, rap: 2.2, vaz: 1, vazDe: dur * 0.25 });
    }

    // ---------- gotas, espuma e cristais (1 draw call) ----------
    var MAXG = Q.gotas, nG = 0;
    var gPos = new Float32Array(MAXG * 3), gVel = new Float32Array(MAXG * 3), gDad = new Float32Array(MAXG * 4);
    var gRit = new Float32Array(MAXG), gGrav = new Float32Array(MAXG);
    var geoG = new T.InstancedBufferGeometry();
    geoG.setIndex(geoQuad.index);
    geoG.setAttribute('position', geoQuad.attributes.position);
    var atP = new T.InstancedBufferAttribute(gPos, 3);
    var atV = new T.InstancedBufferAttribute(gVel, 3);
    var atD = new T.InstancedBufferAttribute(gDad, 4);
    atP.setUsage(T.DynamicDrawUsage); atV.setUsage(T.DynamicDrawUsage); atD.setUsage(T.DynamicDrawUsage);
    geoG.setAttribute('aPos', atP); geoG.setAttribute('aVel', atV); geoG.setAttribute('aDad', atD);
    geoG.instanceCount = 0;
    descartar.push(geoG);
    var meshG = objeto(geoG, material(GOTA_VS, GOTA_FS, {}), 0);

    function gota(x, y, z, vx, vy, vz, tam, vida, tipo) { // tipo: 0 gota, 1 espuma, 2 gelo
      if (nG >= MAXG) return -1;
      var n = nG++, a = n * 3, b = n * 4;
      gPos[a] = x; gPos[a + 1] = y; gPos[a + 2] = z;
      gVel[a] = vx; gVel[a + 1] = vy; gVel[a + 2] = vz;
      gDad[b] = tam; gDad[b + 1] = 1; gDad[b + 2] = tipo; gDad[b + 3] = Math.random();
      gRit[n] = 1 / vida;
      gGrav[n] = tipo === 1 ? 6 : 9.8;
      return n;
    }
    function passoGotas(dt) {
      var d = dt * (1 - cong), n = 0, a, b, k, f; // no Zero Absoluto elas param no ar
      while (n < nG) {
        a = n * 3; b = n * 4;
        gDad[b + 1] -= d * gRit[n];
        if (gDad[b + 1] <= 0 || (gPos[a + 1] < CHAO + 0.01 && gVel[a + 1] < 0 && gDad[b + 2] < 0.5)) {
          nG--;
          if (n < nG) {
            f = nG;
            for (k = 0; k < 3; k++) { gPos[a + k] = gPos[f * 3 + k]; gVel[a + k] = gVel[f * 3 + k]; }
            for (k = 0; k < 4; k++) gDad[b + k] = gDad[f * 4 + k];
            gRit[n] = gRit[f]; gGrav[n] = gGrav[f];
          }
          continue;
        }
        gVel[a + 1] -= gGrav[n] * d;
        gPos[a] += gVel[a] * d; gPos[a + 1] += gVel[a + 1] * d; gPos[a + 2] += gVel[a + 2] * d;
        if (gPos[a + 1] < CHAO + 0.03 && gVel[a + 1] < 0) {
          gPos[a + 1] = CHAO + 0.03; gVel[a + 1] = 0;
          gVel[a] *= 0.8; gVel[a + 2] *= 0.8;
        }
        n++;
      }
      geoG.instanceCount = nG;
      meshG.visible = nG > 0;
      if (nG) { atP.needsUpdate = true; atV.needsUpdate = true; atD.needsUpdate = true; }
    }
    function jato(x, y, z, dx, dy, n, f, esp, gelo) {
      n = Math.round(n * densidade);
      while (n-- > 0) {
        var t = gelo ? 2 : (Math.random() < esp ? 1 : 0);
        gota(x + sorteio(-0.12, 0.12), y + sorteio(-0.10, 0.10), z + sorteio(-0.12, 0.12),
          (dx * sorteio(0.35, 1) + sorteio(-0.35, 0.35)) * f,
          (dy * sorteio(0.4, 1) + sorteio(0, 0.35)) * f,
          sorteio(-0.4, 0.4) * f,
          t === 1 ? sorteio(0.035, 0.08) : sorteio(0.028, 0.065),
          sorteio(0.35, 0.80), t);
      }
    }
    function sugar(n, x, y, z, raio) { // água obedecendo e indo até o ponto
      while (n-- > 0) {
        var a = Math.random() * 6.2832, dx = Math.cos(a) * raio, dy = -sorteio(0.1, 0.9) * raio, dz = Math.sin(a) * raio * 0.6;
        gota(x + dx, Math.max(CHAO + 0.05, y + dy), z + dz, -dx * 4.2, -dy * 4.2 + 1, -dz * 4.2, sorteio(0.025, 0.05), 0.24, 0);
      }
    }
    function taxa(a, k, porSeg) {
      var v = (a.r[k] || 0) + porSeg * dtA * densidade, n = Math.floor(v);
      a.r[k] = v - n;
      return n > 6 ? 6 : n;
    }

    // ---------- tridente (a camada só LÊ a posição dele) ----------
    var tri = {
      obj: null, pontaL: new T.Vector3(0, 1, 0), caboL: new T.Vector3(),
      ponta: new T.Vector3(), cabo: new T.Vector3(), dir: new T.Vector3(0, 1, 0),
      antes: new T.Vector3(), vel: new T.Vector3(), pronto: false
    };
    function medirTridente(obj) {
      tri.obj = obj; tri.pronto = false;
      if (!obj) return;
      if (opts.pontaLocal && opts.caboLocal) {
        tri.pontaL.copy(opts.pontaLocal); tri.caboL.copy(opts.caboLocal);
        return;
      }
      obj.updateWorldMatrix(true, true);
      var inv = new T.Matrix4().copy(obj.matrixWorld).invert(), pts = [], v = new T.Vector3();
      obj.traverse(function (c) {
        if (!c.isMesh || !c.geometry || !c.geometry.attributes.position) return;
        var p = c.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 600)), n;
        for (n = 0; n < p.count; n += st) {
          v.fromBufferAttribute(p, n).applyMatrix4(c.matrixWorld).applyMatrix4(inv);
          pts.push([v.x, v.y, v.z]);
        }
      });
      if (!pts.length) return;
      var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], e = 0, k;
      pts.forEach(function (q) {
        for (k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], q[k]); mx[k] = Math.max(mx[k], q[k]); }
      });
      for (k = 1; k < 3; k++) if (mx[k] - mn[k] > mx[e] - mn[e]) e = k;
      // o lado mais largo é o das três pontas
      var comp = mx[e] - mn[e], largA = 0, largB = 0;
      var c1 = (e + 1) % 3, c2 = (e + 2) % 3;
      var m1 = (mn[c1] + mx[c1]) / 2, m2 = (mn[c2] + mx[c2]) / 2;
      pts.forEach(function (q) {
        var l = Math.max(Math.abs(q[c1] - m1), Math.abs(q[c2] - m2));
        if (q[e] > mx[e] - comp * 0.18) largA = Math.max(largA, l);
        if (q[e] < mn[e] + comp * 0.18) largB = Math.max(largB, l);
      });
      var emCima = largA >= largB, P = [0, 0, 0], K = [0, 0, 0];
      P[c1] = K[c1] = m1; P[c2] = K[c2] = m2;
      P[e] = emCima ? mx[e] : mn[e];
      K[e] = emCima ? mx[e] - comp * 0.45 : mn[e] + comp * 0.45;
      tri.pontaL.set(P[0], P[1], P[2]);
      tri.caboL.set(K[0], K[1], K[2]);
    }
    function lerTridente(dt) {
      var o = quadro.tridente || tri.obj;
      if (o && o.matrixWorld) {
        o.updateWorldMatrix(true, false);
        tri.ponta.copy(tri.pontaL).applyMatrix4(o.matrixWorld);
        tri.cabo.copy(tri.caboL).applyMatrix4(o.matrixWorld);
      } else {
        tri.ponta.set(eu.x + eu.lado * 0.75, eu.y + 1.35, eu.z);
        tri.cabo.set(eu.x + eu.lado * 0.45, eu.y + 0.85, eu.z);
      }
      tri.dir.copy(tri.ponta).sub(tri.cabo);
      if (tri.dir.lengthSq() < 1e-6) tri.dir.set(0, 1, 0);
      tri.dir.normalize();
      if (tri.pronto && dt > 0) {
        tri.vel.copy(tri.ponta).sub(tri.antes).multiplyScalar(1 / dt);
        if (tri.vel.length() > 12) tri.vel.setLength(12);
      } else tri.vel.set(0, 0, 0);
      tri.antes.copy(tri.ponta);
      tri.pronto = true;
    }

    // ---------- rastro líquido do tridente ----------
    var NR = 16;
    var geoR = malha(NR - 1, 1, function () { return [0, 0, 0]; });
    var atR = geoR.attributes.position, rP = atR.array;
    atR.setUsage(T.DynamicDrawUsage);
    var meshR = objeto(geoR, material(LAM_VS, RASTRO_FS, { uFim: 0 }), 0);
    var rastro = { on: false, vivo: false, larg: 0.5, voo: false, fim: 0,
      a0: new T.Vector3(), b0: new T.Vector3(), a1: new T.Vector3(), b1: new T.Vector3() };
    function pontosRastro(a, b) {
      if (rastro.voo) { // em voo o rastro abre para os lados do cabo
        a.copy(tri.cabo); a.y -= rastro.larg * 0.5;
        b.copy(tri.cabo); b.y += rastro.larg * 0.5;
      } else {
        b.copy(tri.ponta);
        a.copy(tri.dir).multiplyScalar(-rastro.larg).add(tri.ponta);
      }
    }
    function rastroLigar(larg, voo) {
      rastro.on = rastro.vivo = true;
      rastro.larg = larg * I.rastro; rastro.voo = !!voo; rastro.fim = 0;
      pontosRastro(rastro.a0, rastro.b0);
      for (var n = 0; n < NR; n++) {
        rP[n * 3] = rastro.a0.x; rP[n * 3 + 1] = rastro.a0.y; rP[n * 3 + 2] = rastro.a0.z;
        rP[(NR + n) * 3] = rastro.b0.x; rP[(NR + n) * 3 + 1] = rastro.b0.y; rP[(NR + n) * 3 + 2] = rastro.b0.z;
      }
      atR.needsUpdate = true;
      meshR.visible = true;
    }
    function rastroDesligar() { rastro.on = false; }
    function passoRastro(dt) {
      if (!rastro.vivo || dt <= 0) return;
      if (rastro.on) {
        pontosRastro(rastro.a1, rastro.b1);
        var n = lim(Math.round(dt * 90), 1, 4), k, f, B = NR * 3;
        for (k = 1; k <= n; k++) {
          f = k / n;
          rP.copyWithin(3, 0, B - 3);
          rP.copyWithin(B + 3, B, B * 2 - 3);
          rP[0] = mist(rastro.a0.x, rastro.a1.x, f);
          rP[1] = mist(rastro.a0.y, rastro.a1.y, f);
          rP[2] = mist(rastro.a0.z, rastro.a1.z, f);
          rP[B] = mist(rastro.b0.x, rastro.b1.x, f);
          rP[B + 1] = mist(rastro.b0.y, rastro.b1.y, f);
          rP[B + 2] = mist(rastro.b0.z, rastro.b1.z, f);
        }
        rastro.a0.copy(rastro.a1); rastro.b0.copy(rastro.b1);
        atR.needsUpdate = true;
      } else {
        rastro.fim += dt / 0.14;
        if (rastro.fim >= 1.2) { rastro.vivo = false; meshR.visible = false; }
      }
      meshR.material.uniforms.uFim.value = rastro.fim;
    }

    // ---------- blocos de gelo ----------
    var geoGelo = (function () {
      var p = [], n, k;
      for (n = 0; n < 11; n++) {
        var a = n / 11 * 6.2832 + (n % 3) * 0.3, d = 0.14 + (n % 4) * 0.10;
        var bx = Math.cos(a) * d, bz = Math.sin(a) * d * 0.8;
        var r = 0.07 + (n % 3) * 0.025, h = 1 - (n % 4) * 0.20;
        var tx = bx * 1.9, tz = bz * 1.9;
        for (k = 0; k < 4; k++) {
          var q = k * 1.5708 + n, w = q + 1.5708;
          p.push(bx + Math.cos(q) * r, 0, bz + Math.sin(q) * r, tx, h, tz,
            bx + Math.cos(w) * r, 0, bz + Math.sin(w) * r);
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.computeVertexNormals();
      descartar.push(g);
      return g;
    })();
    var matGelo = material(GELO_VS, GELO_FS, {});
    var blocos = [objeto(geoGelo, matGelo, 0), objeto(geoGelo, matGelo, 0)];
    function bloco(n, x, z, larg, alt) {
      blocos[n].visible = alt > 0.01;
      blocos[n].position.set(x, CHAO, z);
      blocos[n].scale.set(larg, Math.max(0.01, alt), larg);
    }

    // ---------- cascas na pose real do corpo ----------
    function listarMalhas(raiz) {
      var l = [];
      if (raiz) raiz.traverse(function (o) {
        if (o.isSkinnedMesh && o.skeleton && o.geometry.attributes.position) l.push(o);
      });
      l.sort(function (a, b) { return b.geometry.attributes.position.count - a.geometry.attributes.position.count; });
      return l.slice(0, Q.malhas);
    }
    function criarCasca(src, gelo, congelada) {
      var uni = { uGeloM: { value: gelo ? 1 : 0 }, uCorte: { value: 99 }, uEro: { value: 0 },
        uAtras: { value: congelada ? 0.0015 : 0 } };
      var m = new T.MeshBasicMaterial({ color: 0xffffff });
      m.fog = false; m.toneMapped = false;
      if (!congelada) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
      if (REV < 129) m.skinning = true;
      m.onBeforeCompile = function (sh) {
        var k;
        for (k in comum) sh.uniforms[k] = comum[k];
        for (k in uni) sh.uniforms[k] = uni[k];
        sh.vertexShader = 'uniform float uT; uniform float uGeloM; uniform float uAtras;\nvarying vec3 vGW; varying vec3 vGN;\n' +
          sh.vertexShader.replace('#include <project_vertex>', CASCA_VS);
        sh.fragmentShader = GLSL + 'uniform float uGeloM; uniform float uCorte; uniform float uEro;\nvarying vec3 vGW; varying vec3 vGN;\n' +
          sh.fragmentShader.replace('#include <fog_fragment>', CASCA_FS);
      };
      m.customProgramCacheKey = function () { return 'poseidon-casca-1'; };
      var g = new T.SkinnedMesh(src.geometry, m), sk = null;
      g.bindMode = src.bindMode;
      if (congelada) {
        sk = new T.Skeleton(src.skeleton.bones, src.skeleton.boneInverses);
        sk.update = function () {}; // guarda a pose fotografada
        g.bind(sk, src.bindMatrix);
      } else g.bind(src.skeleton, src.bindMatrix);
      g.matrixAutoUpdate = false;
      g.frustumCulled = false;
      g.visible = false;
      grupo.add(g);
      return { g: g, m: m, u: uni, sk: sk, src: src };
    }
    function colar(c) {
      c.src.updateWorldMatrix(true, false);
      c.g.matrix.copy(c.src.matrixWorld);
      c.g.matrixWorldNeedsUpdate = true;
    }
    function mostrarCascas(l, corte, ero) {
      for (var n = 0; n < l.length; n++) {
        colar(l[n]);
        l[n].u.uCorte.value = corte;
        l[n].u.uEro.value = ero || 0;
        l[n].g.visible = true;
      }
    }
    function esconderCascas(l) { for (var n = 0; n < l.length; n++) l[n].g.visible = false; }
    function soltarCascas(l) {
      l.forEach(function (c) {
        grupo.remove(c.g);
        c.m.dispose();
        if (c.sk && c.sk.dispose) c.sk.dispose();
      });
      l.length = 0;
    }

    var malhasCorpo = listarMalhas(opts.corpo);
    var cascaCorpo = malhasCorpo.map(function (s) { return criarCasca(s, false, false); });
    var cascaOp = [], residuais = [];
    for (i = 0; i < Q.residuais; i++) residuais.push({
      t: 0, dur: 0.24, vivo: false,
      l: malhasCorpo.map(function (s) { return criarCasca(s, false, true); })
    });
    function fotografar() {
      var s = residuais[0], n;
      for (n = 0; n < residuais.length; n++) {
        if (!residuais[n].vivo) { s = residuais[n]; break; }
        if (residuais[n].t > s.t) s = residuais[n];
      }
      s.vivo = true; s.t = 0;
      s.l.forEach(function (c) {
        var de = c.src.skeleton, tam = de.bones.length * 16;
        de.update();
        c.sk.boneMatrices.set(de.boneMatrices.subarray(0, tam));
        if (c.sk.boneTexture) c.sk.boneTexture.needsUpdate = true;
        colar(c);
        c.u.uEro.value = 0;
        c.g.visible = true;
      });
    }
    function passoResiduais(dt) {
      residuais.forEach(function (s) {
        if (!s.vivo) return;
        s.t += dt;
        if (s.t >= s.dur) { s.vivo = false; esconderCascas(s.l); return; }
        for (var n = 0; n < s.l.length; n++) s.l[n].u.uEro.value = 0.18 + s.t / s.dur * 0.80;
      });
    }
    function definirOponente(raiz) {
      soltarCascas(cascaOp);
      listarMalhas(raiz).forEach(function (s) { cascaOp.push(criarCasca(s, true, false)); });
    }

    // ---------- volume do corpo: borda azul ESCURA, nunca branca ----------
    function contornar(raiz) {
      if (!raiz || I.contorno <= 0) return;
      var vistos = [];
      raiz.traverse(function (o) {
        if (!o.isMesh) return;
        (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) {
          if (!m || vistos.indexOf(m) >= 0) return;
          if (!(m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial)) return;
          vistos.push(m);
          var ant = m.onBeforeCompile, antK = m.customProgramCacheKey;
          m.onBeforeCompile = function (sh, r) {
            if (ant) ant.call(m, sh, r);
            sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>',
              'float pzB = 1.-abs(dot(normalize(vViewPosition), normal));\n' +
              'gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb*vec3(.12,.28,.48), smoothstep(.55,.95,pzB)*' +
              lim(I.contorno, 0, 1).toFixed(3) + ');\n#include <fog_fragment>');
          };
          m.customProgramCacheKey = function () { return (antK ? antK.call(m) : '') + '|poseidon-contorno'; };
          m.needsUpdate = true;
          restaurar.push(function () {
            m.onBeforeCompile = ant; m.customProgramCacheKey = antK; m.needsUpdate = true;
          });
        });
      });
    }

    // ---------- respiro e peso (soma mínima, sem mudar a pose) ----------
    var ossos = [], eul = new T.Euler(), qt = new T.Quaternion();
    var mov = { t: 0, peso: 0, incl: 0, mola: 0, vm: 0, antes: 'idle', passo: 0 };
    (function () {
      function por(b, f) {
        if (b) ossos.push({ b: b, f: f, base: new T.Quaternion(), fim: new T.Quaternion(), tem: false });
      }
      if (opts.ossos) { por(opts.ossos.coluna, 0.5); por(opts.ossos.peito, 0.5); por(opts.ossos.pescoco, -0.5); return; }
      if (!opts.corpo) return;
      var fator = { spine: 0.4, spine1: 0.6, neck: -0.6 };
      opts.corpo.traverse(function (o) {
        if (!o.isBone) return;
        var n = o.name.replace(/^.*?mixamorig\d*:?/i, '').toLowerCase();
        if (fator[n]) { por(o, fator[n]); fator[n] = 0; }
      });
    })();
    function desfazerOssos() {
      ossos.forEach(function (s) {
        if (s.tem && s.b.quaternion.equals(s.fim)) s.b.quaternion.copy(s.base);
        s.tem = false;
      });
    }
    function passoMovimento(dt) {
      var m = eu.mov, livre = !atual, alvo = 0, n, s, rx;
      if (m !== mov.antes) {
        if (mov.antes === 'pular' && m !== 'apanhar' && m !== 'apanharForte') { // pouso com peso
          mov.vm += 0.55;
          poca(eu.x, eu.z, 0.75, 0.36, 0.34);
          jato(eu.x, CHAO + 0.08, eu.z, 0, 0.5, 8, 2.2, 0.4);
        }
        if (m === 'defender') {
          mov.vm -= 0.35;
          jato(eu.x + eu.lado * 0.45, eu.y + 1.05, eu.z, -eu.lado * 0.4, 0.4, 6, 2.0, 0.4);
        }
        if (m === 'apanhar') mov.vm -= 0.7;
        if (m === 'apanharForte') mov.vm -= 1.1;
        mov.antes = m;
      }
      if (m === 'correr') alvo = 0.045; else if (m === 'andar') alvo = 0.014; else if (m === 'andarTras') alvo = -0.012;
      mov.t += dt;
      mov.peso += ((livre && m !== 'ko' && m !== 'arremessado' ? 1 : 0) - mov.peso) * Math.min(1, dt * 12);
      mov.incl += (alvo - mov.incl) * Math.min(1, dt * 9);
      var h = Math.min(dt, 0.033);
      mov.vm += (-mov.mola * 160 - mov.vm * 18) * h;
      mov.mola = lim(mov.mola + mov.vm * h, -0.05, 0.05);
      if (m === 'correr' && livre) {
        mov.passo += dt;
        if (mov.passo > POSEIDON.movimento.correr.dur * 0.5) {
          mov.passo = 0;
          jato(eu.x - eu.lado * 0.15, CHAO + 0.05, eu.z, -eu.lado * 0.5, 0.5, 3, 1.6, 0.3);
        }
      }
      rx = (Math.sin(mov.t * 1.571) * (m === 'idle' ? 0.007 : 0.003) + mov.incl + mov.mola) * mov.peso * I.respiro;
      for (n = 0; n < ossos.length; n++) {
        s = ossos[n];
        if (s.tem && s.b.quaternion.equals(s.fim)) s.b.quaternion.copy(s.base);
        s.base.copy(s.b.quaternion);
        eul.set(rx * s.f, 0, 0);
        s.b.quaternion.multiply(qt.setFromEuler(eul));
        s.fim.copy(s.b.quaternion);
        s.tem = true;
      }
    }

    // ============================================================
    // GOLPES (o tempo vem sempre da tabela aprovada)
    // ============================================================
    function vez(a, k, t) {
      if (a.t >= t && !a.m[k]) { a.m[k] = 1; return true; }
      return false;
    }
    function gotasDaPonta(n) {
      while (n-- > 0) gota(tri.ponta.x, tri.ponta.y, tri.ponta.z,
        tri.vel.x * 0.25 + sorteio(-0.8, 0.8), tri.vel.y * 0.25 + sorteio(-0.2, 1.2), sorteio(-0.7, 0.7),
        sorteio(0.025, 0.055), sorteio(0.25, 0.50), Math.random() < 0.3 ? 1 : 0);
    }
    function corte(a, d, larg) {
      var t0 = (d.a0 - 0.07) * a.dur, t1 = (d.a1 + 0.05) * a.dur;
      if (vez(a, 'on', t0)) rastroLigar(d.trailW * larg);
      if (a.t > t0 && a.t < t1) gotasDaPonta(taxa(a, 'g', 75 * d.power));
      if (vez(a, 'off', t1)) rastroDesligar();
    }
    function avisarQueda(a) {
      if (a.m.queda) return;
      a.m.queda = 1;
      if (a.acertou && typeof opts.aoMomentoDaQueda === 'function') opts.aoMomentoDaQueda(a.nome);
    }
    var B = POSEIDON.basicos, S = POSEIDON.especiais;

    var ACOES = {
      entrada: function (a) {
        var E = M.entrada, n, an, sx, sz, frente;
        if (vez(a, 'ini', 0)) {
          a.x = eu.x; a.z = eu.z;
          a.onda = onda({ x0: a.x - eu.lado * 0.55, x1: a.x - eu.lado * 0.20, z: a.z - 1.30, lado: eu.lado,
            h: 2.35, l: 1.65, p: 1.0, k0: 0.62, tIn: 0.8, dur: E.recuaAte, tOut: E.recuaAte - E.recuaDe, dobra: 0.15 });
          // coroa baixa na frente: esconde a saída do chão, nunca o rosto
          vortice({ x: a.x, z: a.z, r0: 0.62, r1: 0.86, alt: 0.82, faixas: 4, passo: 0.6, vel: 0.55,
            cheio: 0.82, frente: 0.86, dur: 2.62, tIn: 1.5, k0: 0.38, tOut: 0.60 });
          lamina({ modo: 0, plano: 'chao', x: a.x, y: CHAO + 0.02, z: a.z, w: 2.1, h: 1.05,
            dur: 3.30, e0: 0.55, vaz: 1, vazDe: E.recuaDe });
        }
        if (a.t < E.espumaAte) {
          n = taxa(a, 'g', 46);
          while (n-- > 0) {
            an = Math.random() * 6.2832; sx = Math.cos(an); sz = Math.sin(an); frente = sz > 0;
            gota(a.x + sx * 0.75, CHAO + sorteio(0.35, 0.6), a.z + sz * 0.55, sx * sorteio(0.5, 1.6),
              frente ? sorteio(1.0, 1.9) : sorteio(2.4, 4.4), sz * 0.7,
              sorteio(0.03, 0.065), sorteio(0.5, 0.95), Math.random() < 0.35 ? 1 : 0);
          }
          if (a.onda.vivo) {
            n = taxa(a, 'c', 20);
            while (n-- > 0) gota(a.onda.x + eu.lado * sorteio(0.2, 0.9), CHAO + 2.1 * a.onda.k, a.z - sorteio(0.6, 1.4),
              eu.lado * sorteio(0.4, 1.5), sorteio(0, 1.2), sorteio(-0.3, 0.3), sorteio(0.04, 0.085), sorteio(0.5, 0.9), 1);
          }
        }
        if (vez(a, 'guarda', POSEIDON.entrada.guardaEm)) {
          poca(a.x, a.z, 1.15, 0.52, 0.24);
          jato(a.x, CHAO + 0.06, a.z, 0, 0.35, 10, 2.0, 0.4);
        }
      },

      leve: function (a) { corte(a, B.leve, 4.2); },
      medio: function (a) {
        var d = B.medio;
        corte(a, d, 4.2);
        if (vez(a, 'giro', d.a0 * a.dur)) vortice({ segue: 'eu', y: 0.80, r0: 0.95, r1: 1.25, alt: 0.34,
          faixas: 2, passo: 0.8, vel: 2.6, cheio: 0.62, frente: 0.70,
          dur: (d.a1 - d.a0) * a.dur + 0.16, tIn: 0.05, k0: 0.5, tOut: 0.12 });
      },
      pesado: function (a) {
        var d = B.pesado, x;
        corte(a, d, 4.4);
        if (vez(a, 'imp', mist(d.a0, d.a1, 0.6) * a.dur)) {
          x = eu.x + eu.lado * 1.25;
          onda({ x0: x, x1: x + eu.lado * 0.95, z: eu.z - 0.85, lado: eu.lado, h: 1.15, l: 0.95, p: 0.58,
            k0: 0.35, tIn: 0.09, dur: 0.46, tOut: 0.24, dobra: 0.2 });
          poca(x, eu.z, 1.25, 0.55, 0.50);
          estouro(x, CHAO + 0.30, eu.z, 0.75, 0.20);
          jato(x, CHAO + 0.12, eu.z, eu.lado * 0.45, 1, 22, 4.2, 0.40);
        }
      },
      baixo: function (a) {
        var d = B.baixo;
        corte(a, d, 3.8);
        if (vez(a, 'var', d.a0 * a.dur)) {
          onda({ x0: eu.x + eu.lado * 0.5, x1: eu.x + eu.lado * 1.75, z: eu.z + 0.28, lado: eu.lado,
            h: 0.34, l: 0.62, p: 0.42, k0: 0.5, tIn: 0.06, dur: 0.34, tOut: 0.16, dobra: 0.25 });
          poca(eu.x + eu.lado * 0.2, eu.z, 0.95, 0.42, 0.44, eu.lado);
          jato(eu.x + eu.lado * 0.9, CHAO + 0.08, eu.z, eu.lado, 0.35, 14, 3.4, 0.45);
        }
      },
      aereo: function (a) {
        var d = B.aereo, n;
        corte(a, d, 4.4);
        if (a.u > d.a0 && a.u < d.a1) {
          n = taxa(a, 'm', 50); // água ficando para trás no mergulho
          while (n-- > 0) gota(tri.cabo.x + sorteio(-0.15, 0.15), tri.cabo.y, tri.cabo.z + sorteio(-0.15, 0.15),
            -eu.lado * sorteio(0.2, 1), sorteio(1, 2.8), sorteio(-0.4, 0.4), sorteio(0.03, 0.06), 0.4, 0);
        }
      },
      chute: function (a) { // giro ALTO do tridente, nenhuma perna
        var d = B.chute, n;
        corte(a, d, 5.0);
        if (a.u > d.a0 && a.u < d.a1) {
          n = taxa(a, 'm', 45);
          while (n-- > 0) gota(tri.ponta.x, tri.ponta.y, tri.ponta.z, tri.vel.x * 0.35, tri.vel.y * 0.2 + 0.6,
            sorteio(-0.5, 0.5), sorteio(0.035, 0.07), sorteio(0.4, 0.7), Math.random() < 0.4 ? 1 : 0);
        }
      },

      dash: function (a) {
        if (vez(a, 'ini', 0)) {
          fotografar();
          onda({ x0: eu.x - a.dir * 0.55, x1: eu.x + a.dir * (POSEIDON.dash.distancia - 0.70), z: eu.z - 0.75,
            lado: a.dir, h: 0.95, l: 0.85, p: 0.48, k0: 0.45, tIn: 0.05, tMov: a.dur, dur: a.dur + 0.24, tOut: 0.20, dobra: 0.3 });
          poca(eu.x - a.dir * 0.2, eu.z, 0.98, 0.34, 0.42, a.dir);
          jato(eu.x, CHAO + 0.45, eu.z, -a.dir * 0.7, 0.5, 14, 3.2, 0.40);
        }
        if (vez(a, 'f1', a.dur * 0.35)) fotografar();
        if (vez(a, 'f2', a.dur * 0.70) && Q.residuais > 2) fotografar();
        // do peito para baixo ele vira água; o rosto fica limpo
        mostrarCascas(cascaCorpo, eu.y + POSEIDON.altura * 0.70, 0);
        var n = taxa(a, 'g', 120);
        while (n-- > 0) gota(eu.x, eu.y + sorteio(0.1, 1.2), eu.z - 0.1, -a.dir * sorteio(0.5, 2.4), sorteio(0, 1.6),
          sorteio(-0.6, 0.6), sorteio(0.03, 0.065), sorteio(0.3, 0.55), Math.random() < 0.35 ? 1 : 0);
      },

      agarrao: function (a) {
        var n, an, tA = M.arremessoU * a.dur;
        if (vez(a, 'ini', 0)) {
          a.v = vortice({ segue: 'oponente', r0: 0.46, r1: 0.60, alt: 1.45, faixas: 2, passo: 2.4, vel: 1.5,
            cheio: 0.50, frente: 0.55, dur: tA + 0.20, tIn: 0.28, k0: 0.1, tOut: 0.20 });
          a.p = lamina({ modo: 1, plano: 'chao', segue: 'oponente', x: op.x, y: CHAO + 0.02, z: op.z, w: 0.95, h: 0.48,
            dur: tA + 0.20, e0: 0.2, tOut: 0.18 });
        }
        if (!a.m.arr) {
          n = taxa(a, 'g', 26);
          while (n-- > 0) {
            an = Math.random() * 6.2832;
            gota(op.x + Math.cos(an) * 0.5, op.y + sorteio(0.2, 1.2), op.z + Math.sin(an) * 0.4,
              -Math.sin(an) * 2, sorteio(0.4, 1.4), Math.cos(an) * 2, sorteio(0.025, 0.05), 0.4, Math.random() < 0.3 ? 1 : 0);
          }
          if (a.t >= tA) arremesso(a);
        }
      },

      oceanWave: function (a) {
        var d = S.oceanWave, t0 = d.spawnU * a.dur, tv = (d.a1 - d.spawnU) * a.dur, n, s;
        if (vez(a, 'on', 0.06)) { rastroLigar(d.trailW * 3.8); poca(eu.x, eu.z, 1.0, 0.45, t0 + 0.25); }
        if (a.t < t0) sugar(taxa(a, 's', 60), tri.ponta.x, tri.ponta.y, tri.ponta.z, 0.8);
        if (vez(a, 'solta', t0)) {
          a.s = onda({ segue: 'projetil', x0: eu.x + eu.lado * 0.7, x1: eu.x + eu.lado * d.reach, z: eu.z - 1.15, lado: eu.lado,
            h: 2.15, l: 1.55, p: 0.88, k0: 0.35, tIn: 0.16, tMov: tv, dur: tv + 0.36, tOut: 0.34, dobra: 0.25 });
          onda({ segue: 'projetil', x0: eu.x + eu.lado * 0.7, x1: eu.x + eu.lado * d.reach, z: eu.z + 0.48, lado: eu.lado,
            h: 0.55, l: 1.05, p: 0.40, k0: 0.35, tIn: 0.14, tMov: tv, dur: tv + 0.30, tOut: 0.28, dobra: 0.2 });
          lamina({ modo: 0, plano: 'chao', x: eu.x + eu.lado * 0.3, y: CHAO + 0.02, z: eu.z, w: d.reach * 0.48, h: 0.75,
            dur: tv + 0.55, e0: 0.12, rap: 1.2, ancora: eu.lado, vaz: 1, vazDe: tv * 0.8 });
          estouro(tri.ponta.x, tri.ponta.y, eu.z, 0.70, 0.18);
          jato(eu.x + eu.lado * 0.7, CHAO + 0.4, eu.z, eu.lado, 0.7, 18, 4.5, 0.40);
        }
        if (vez(a, 'off', t0 + 0.12)) rastroDesligar();
        s = a.s;
        if (s && s.vivo) {
          n = taxa(a, 'c', 75);
          while (n-- > 0) gota(s.x + eu.lado * sorteio(0.4, 1.0), CHAO + sorteio(0.3, 2.0) * s.k, eu.z - sorteio(-0.3, 1.2),
            eu.lado * sorteio(3, 6), sorteio(0.4, 2.4), sorteio(-0.5, 0.5), sorteio(0.03, 0.075), sorteio(0.3, 0.6), Math.random() < 0.45 ? 1 : 0);
        }
      },

      tridentThrow: function (a) {
        var d = S.tridentThrow, t0 = d.spawnU * a.dur, t1 = d.a1 * a.dur, n, an;
        if (a.t < t0) sugar(taxa(a, 's', 45), tri.ponta.x, tri.ponta.y, tri.ponta.z, 0.6);
        if (vez(a, 'solta', t0)) {
          // a espiral acompanha o objeto real do tridente, ida e volta
          vortice({ segue: 'tridente', r0: 0.32, r1: 0.13, alt: 1.45, faixas: 2, passo: 3.0, vel: 2.8,
            cheio: 0.46, frente: 0.55, dur: a.dur - t0, tIn: 0.08, k0: 0.4, tOut: Math.max(0.1, a.dur - t1) });
          rastroLigar(0.42, true);
          jato(tri.ponta.x, tri.ponta.y, tri.ponta.z, -eu.lado * 0.4, 0.4, 14, 3.4, 0.45);
        }
        if (a.t > t0 && a.t < t1) {
          n = taxa(a, 'g', 80);
          while (n-- > 0) {
            an = Math.random() * 6.2832;
            gota(tri.cabo.x, tri.cabo.y + Math.cos(an) * 0.22, tri.cabo.z + Math.sin(an) * 0.22,
              tri.vel.x * 0.12, Math.cos(an) * 1.6, Math.sin(an) * 1.6, sorteio(0.025, 0.06), sorteio(0.3, 0.6), Math.random() < 0.3 ? 1 : 0);
          }
        }
        if (vez(a, 'volta', t1)) {
          rastroDesligar();
          jato(tri.cabo.x, tri.cabo.y, tri.cabo.z, -eu.lado * 0.3, 0.5, 10, 2.4, 0.40);
        }
      },

      abyssVortex: function (a) {
        var d = S.abyssVortex, t0 = d.a0 * a.dur, t1 = d.a1 * a.dur, n, an, mao;
        if (vez(a, 'chao', t0 * 0.35)) lamina({ modo: 1, plano: 'chao', segue: 'oponente', x: op.x, y: CHAO + 0.02, z: op.z,
          w: 1.35, h: 0.72, dur: t1 - t0 * 0.35 + 0.22, e0: 0.12, rap: 2.4, tOut: 0.20 });
        if (opts.maoEsquerda && a.t < t1) {
          mao = opts.maoEsquerda.getWorldPosition(vt);
          sugar(taxa(a, 'mao', 14), mao.x, mao.y, mao.z, 0.35);
        }
        if (vez(a, 'sobe', t0)) {
          a.v = vortice({ segue: 'oponente', r0: 0.52, r1: 1.05, alt: 2.15, faixas: 3, passo: 1.8, vel: 1.9,
            cheio: 0.56, frente: 0.50, dur: t1 - t0 + 0.26, tIn: 0.18, k0: 0.1, tOut: 0.26 });
          jato(op.x, CHAO + 0.1, op.z, 0, 1, 22, 4.6, 0.40);
        }
        if (a.t > t0 && a.t < t1) {
          n = taxa(a, 'g', 70);
          while (n-- > 0) {
            an = Math.random() * 6.2832;
            gota(op.x + Math.cos(an) * 0.8, CHAO + sorteio(0.1, 1.8), op.z + Math.sin(an) * 0.6,
              -Math.sin(an) * 3.2, sorteio(0.8, 2.6), Math.cos(an) * 3.2, sorteio(0.03, 0.065), sorteio(0.3, 0.55), Math.random() < 0.4 ? 1 : 0);
          }
        }
        if (vez(a, 'fim', t1)) {
          poca(op.x, op.z, 1.7, 0.80, 0.62);
          jato(op.x, CHAO + 0.7, op.z, 0, 0.5, 16, 3.0, 0.45);
        }
      },

      tsunamiOfTheAbyss: function (a) {
        var K = M.tsunami, n, s, L = eu.lado;
        if (vez(a, 'ini', 0)) poca(eu.x, eu.z, 1.5, 0.65, 0.95);
        if (a.t < K.de + 0.5) sugar(taxa(a, 's', 55), tri.ponta.x, tri.ponta.y, tri.ponta.z, 1.0);
        if (vez(a, 'onda', K.de)) {
          a.s = onda({ x0: eu.x + L * 2.1, x1: eu.x + L * 4.0, z: eu.z - 2.05, lado: L, h: 4.3, l: 3.3, p: 1.75,
            k0: 0.10, tIn: 1.25, dur: K.ate - K.de, tOut: 0.26, dobra: 0.30 });
          onda({ segue: 'oponente', dx: -L * 0.55, x0: op.x, x1: op.x, z: eu.z + 0.55, lado: L, h: 0.72, l: 1.35, p: 0.46,
            k0: 0.10, tIn: 0.8, dur: K.ate - K.de, tOut: 0.26, dobra: 0.2 });
          lamina({ modo: 0, plano: 'chao', x: eu.x + L * 0.6, y: CHAO + 0.02, z: eu.z, w: 3.2, h: 1.35,
            dur: 2.60, e0: 0.12, rap: 1.6, ancora: L, vaz: 1, vazDe: K.recua - K.de });
        }
        s = a.s;
        if (s && s.vivo) {
          n = taxa(a, 'c', 85);
          while (n-- > 0) gota(s.x + L * sorteio(0.2, 2.2), CHAO + sorteio(0.6, 1.0) * 4.2 * s.k, eu.z - sorteio(0.4, 2.4),
            L * sorteio(1.5, 4.5), sorteio(0, 2.2), sorteio(-0.3, 0.8), sorteio(0.045, 0.10), sorteio(0.5, 0.95), Math.random() < 0.55 ? 1 : 0);
          n = taxa(a, 'd', 30); // correnteza arrastando o oponente
          while (n-- > 0) gota(op.x - L * 0.4, op.y + sorteio(0.1, 1.1), op.z + 0.25, L * sorteio(2, 4), sorteio(0.2, 1.4),
            sorteio(-0.3, 0.3), sorteio(0.03, 0.06), 0.4, Math.random() < 0.4 ? 1 : 0);
        }
        if (vez(a, 'explode', K.explode)) {
          estouro(op.x, op.y + 1.1, op.z, 1.75, 0.30);
          estouro(op.x + L * 0.4, op.y + 0.7, op.z - 0.2, 1.20, 0.22);
          jato(op.x, op.y + 0.9, op.z, L * 0.5, 0.9, 40, 6.2, 0.45);
          jato(op.x, CHAO + 0.2, op.z, 0, 1.3, 16, 6.0, 0.30);
        }
        if (vez(a, 'recua', K.recua)) {
          jato(op.x, op.y + 0.8, op.z, L, 0.6, 22, 5.2, 0.45);
          avisarQueda(a);
        }
      },

      absoluteZero: function (a) {
        var K = M.zero, t = a.t, k, n, q;
        // tempo parando: 0 a 0.3 antes de cravar, 1 depois
        if (t < K.de) k = 0;
        else if (t < K.crava) k = 0.3 * suave((t - K.de) / (K.crava - K.de));
        else if (t < K.quebra) k = mist(0.3, 1, suave((t - K.crava) / 0.28));
        else k = 1 - suave((t - K.quebra) / (K.ate - K.quebra));
        cong = k;

        if (vez(a, 'on', 0.10)) rastroLigar(POSEIDON.ultimates.absoluteZero.trailW * 4);
        if (t < K.crava) {
          n = taxa(a, 'f', 22);
          while (n-- > 0) gota(tri.ponta.x + sorteio(-0.3, 0.3), tri.ponta.y + sorteio(-0.3, 0.3), tri.ponta.z + sorteio(-0.2, 0.2),
            0, sorteio(-0.6, 0.3), 0, sorteio(0.025, 0.05), 0.5, 2);
        }
        if (vez(a, 'veu', K.de)) {
          a.veu = lamina({ modo: 5, preso: true, plano: 'frente', x: (eu.x + op.x) / 2, y: CHAO + 5, z: eu.z + FUNDO_Z,
            w: 24, h: 10, dur: 9, alfa: 0 });
          a.chao = lamina({ modo: 2, preso: true, plano: 'chao', x: tri.ponta.x, y: CHAO + 0.018, z: tri.ponta.z,
            w: 17, h: 7, dur: 9, alfa: 0, vazFixo: 0 });
        }
        if (vez(a, 'crava', K.crava)) {
          rastroDesligar();
          a.x = tri.ponta.x; a.z = tri.ponta.z;
          if (a.chao) { a.chao.o.x = a.x; a.chao.o.z = a.z; }
          for (n = 0; n < nG; n++) gDad[n * 4 + 2] = 2; // a água no ar vira gelo
          jato(a.x, CHAO + 0.15, a.z, 0, 1, 30, 6.5, 0, true);
          jato(op.x, op.y + 1.0, op.z, 0, 0.4, 18, 4.5, 0, true);
        }
        if (a.veu) a.veu.o.alfa = I.veu * k;
        if (a.chao) {
          a.chao.o.alfa = 0.92 * lim(k * 2.5, 0, 1);
          a.chao.o.vazFixo = t < K.crava ? 0.07 * suave((t - K.de) / 0.5) : mist(0.07, 1.25, sai((t - K.crava) / 0.6));
        }
        if (t >= K.crava && t < K.quebra + 0.12) {
          q = sai((t - K.crava) / 0.16);
          bloco(0, a.x, a.z - 0.05, 0.85 * q, 0.42 * q);
          q = sai((t - K.crava - 0.12) / 0.20);
          bloco(1, op.x, op.z, 1.35 * q, 0.62 * q);
        } else { blocos[0].visible = blocos[1].visible = false; }
        // o gelo sobe dos pés à cabeça do oponente
        if (t >= K.de && t < K.quebra + 0.13) {
          q = t < K.crava ? 0.55 * suave((t - K.de) / (K.crava - K.de)) : mist(0.55, 2.8, suave((t - K.crava) / 0.35));
          mostrarCascas(cascaOp, op.y + q, t > K.quebra ? (t - K.quebra) * 6 : 0);
        } else esconderCascas(cascaOp);
        if (vez(a, 'quebra', K.quebra)) {
          jato(op.x, op.y + 1.1, op.z, eu.lado * 0.4, 0.7, 34, 4.6, 0, true);
          jato(a.x, CHAO + 0.2, a.z, 0, 0.8, 12, 3.0, 0, true);
        }
        if (vez(a, 'derrete', K.ate)) {
          if (a.veu) apagar(a.veu);
          if (a.chao) apagar(a.chao);
          poca(op.x, op.z, 1.3, 0.60, 0.80);
          poca(a.x, a.z, 0.8, 0.38, 0.60);
          avisarQueda(a);
        }
      }
    };

    function arremesso(a) {
      if (a.m.arr) return;
      a.m.arr = 1;
      if (a.v && a.v.vivo) a.v.t = Math.max(a.v.t, a.v.o.dur - a.v.o.tOut);
      if (a.p && a.p.vivo) a.p.t = Math.max(a.p.t, a.p.o.dur - a.p.o.tOut);
      estouro(op.x, op.y + 1.0, op.z, 1.10, 0.24);
      jato(op.x, op.y + 0.9, op.z, eu.lado, 0.6, 28, 5.4, 0.45);
      onda({ x0: op.x - eu.lado * 0.2, x1: op.x + eu.lado * 1.2, z: op.z - 0.85, lado: eu.lado, h: 1.0, l: 0.9, p: 0.55,
        k0: 0.35, tIn: 0.08, dur: 0.44, tOut: 0.24, dobra: 0.3 });
      poca(op.x, op.z, 1.2, 0.52, 0.5);
    }

    function duracao(nome) {
      if (nome === 'entrada') return POSEIDON.entrada.dur;
      if (nome === 'dash') return POSEIDON.dash.durBase / POSEIDON.velocidade;
      if (nome === 'agarrao') return POSEIDON.agarrao.dur;
      if (B[nome]) return B[nome].dur;
      if (S[nome]) return S[nome].dur;
      if (POSEIDON.ultimates[nome]) return POSEIDON.ultimates[nome].cineDur;
      return 0;
    }
    function encerrar() {
      if (atual) {
        if (atual.veu) apagar(atual.veu);
        if (atual.chao) apagar(atual.chao);
      }
      atual = null; cong = 0;
      rastroDesligar();
      esconderCascas(cascaCorpo);
      esconderCascas(cascaOp);
      blocos[0].visible = blocos[1].visible = false;
    }
    function limparTudo() {
      encerrar();
      ondas.concat(vorts, laminas).forEach(apagar);
      residuais.forEach(function (s) { s.vivo = false; esconderCascas(s.l); });
      nG = 0; geoG.instanceCount = 0; meshG.visible = false;
      rastro.vivo = false; meshR.visible = false;
      sombra.visible = false;
      parcial = 0; ultimoNome = '';
      passivo.r = {}; passivo.anel = 0;
      mov.mola = mov.vm = mov.incl = mov.peso = 0; mov.antes = 'idle';
      desfazerOssos();
      tri.pronto = false;
      comum.uT.value = 0;
    }
    function destruir() {
      if (destruida) return;
      destruida = true;
      desfazerOssos();
      soltarCascas(cascaCorpo);
      soltarCascas(cascaOp);
      residuais.forEach(function (s) { soltarCascas(s.l); });
      restaurar.forEach(function (f) { f(); });
      if (grupo.parent) grupo.parent.remove(grupo);
      descartar.forEach(function (d) { d.dispose(); });
    }

    // ---------- passiva e gelo parcial ----------
    var passivo = { r: {}, anel: 0 };
    function passoPassiva(dt) {
      var p = quadro.passiva, n, an, id;
      if (p && !atual) {
        if (p.regenerando) {
          n = taxa(passivo, 'g', 9);
          while (n-- > 0) {
            an = Math.random() * 6.2832;
            id = gota(eu.x + Math.cos(an) * 0.5, eu.y + sorteio(0.05, 0.5), eu.z + Math.sin(an) * 0.4,
              0, sorteio(0.5, 1.0), 0, sorteio(0.018, 0.034), sorteio(0.7, 1.1), 0);
            if (id >= 0) gGrav[id] = 0;
          }
        }
        if (p.carregado) {
          n = taxa(passivo, 'c', 12);
          while (n-- > 0) {
            an = Math.random() * 6.2832;
            id = gota(tri.ponta.x + Math.cos(an) * 0.16, tri.ponta.y + sorteio(-0.25, 0.05), tri.ponta.z + Math.sin(an) * 0.16,
              Math.cos(an) * 0.2, sorteio(0.1, 0.4), 0, sorteio(0.02, 0.04), sorteio(0.4, 0.7), 2);
            if (id >= 0) gGrav[id] = 0;
          }
          passivo.anel -= dt;
          if (passivo.anel <= 0) {
            passivo.anel = 1.2;
            lamina({ modo: 2, plano: 'chao', x: eu.x, y: CHAO + 0.02, z: eu.z, w: 0.72, h: 0.34, dur: 0.8,
              e0: 0.3, vazFixo: 0.95, alfa: 0.9, tOut: 0.35 });
          }
        }
      }
      if (parcial > 0) {
        parcial -= dt;
        if (parcial <= 0) {
          esconderCascas(cascaOp);
          jato(op.x, op.y + 0.6, op.z, 0, 0.5, 10, 2.6, 0, true);
        } else if (!atual || atual.nome !== 'absoluteZero') {
          mostrarCascas(cascaOp, op.y + 0.95, parcial < 0.12 ? (0.12 - parcial) * 7 : 0);
          n = taxa(passivo, 'o', 16);
          while (n-- > 0) gota(op.x + sorteio(-0.35, 0.35), op.y + sorteio(0.2, 1.5), op.z + 0.2, 0, sorteio(0, 0.6), 0,
            sorteio(0.02, 0.045), 0.4, 2);
        }
      }
    }

    // ============================================================
    // API PÚBLICA (qualquer erro desliga a camada, nunca a luta)
    // ============================================================
    var camada = { ativa: true, congelamento: 0 };
    function falhar(e) {
      camada.ativa = false;
      camada.congelamento = 0;
      try { destruir(); } catch (x) { /* nada a fazer */ }
      if (global.console) global.console.warn('[Poseidon FX] camada desligada, manter visual antigo:', e);
    }
    function seguro(fn) {
      return function () {
        if (!camada.ativa) return false;
        try { fn.apply(null, arguments); return true; } catch (e) { falhar(e); return false; }
      };
    }

    var relogio = 0, media = 16, automatico = 1;
    camada.update = seguro(function (dt, q) {
      var n, agora, algum;
      dt = lim(dt || 0, 0, 0.05);
      dtA = dt;
      quadro = q || {};
      if (quadro.x != null) eu.x = quadro.x;
      if (quadro.y != null) eu.y = quadro.y;
      if (quadro.z != null) eu.z = quadro.z;
      if (quadro.lado) eu.lado = quadro.lado < 0 ? -1 : 1;
      if (quadro.movimento) eu.mov = quadro.movimento;
      if (quadro.oponente) {
        op.x = quadro.oponente.x || 0; op.y = quadro.oponente.y || 0; op.z = quadro.oponente.z || 0;
      } else { op.x = eu.x + eu.lado * 1.8; op.y = CHAO; op.z = eu.z; }

      // celular engasgando: menos gotas, mesma leitura do golpe
      agora = global.performance ? global.performance.now() : Date.now();
      n = agora - relogio; relogio = agora;
      if (n > 0 && n < 200) media += (n - media) * 0.05;
      if (media > 27) automatico = 0.55; else if (media < 20) automatico = 1;
      densidade = I.gotas * automatico;

      passoMovimento(dt);
      lerTridente(dt);
      comum.uT.value += dt * (1 - cong);

      if (atual) {
        if (typeof quadro.t === 'number') atual.t = Math.max(atual.t, quadro.t);
        else atual.t += dt;
        atual.u = atual.t / atual.dur;
        ACOES[atual.nome](atual);
        if (atual && atual.t >= atual.dur) encerrar();
      }
      passoPassiva(dt);
      for (n = 0; n < ondas.length; n++) if (ondas[n].vivo) { passoOnda(ondas[n], dt); algum = true; }
      for (n = 0; n < vorts.length; n++) if (vorts[n].vivo) { passoVortice(vorts[n], dt); algum = true; }
      for (n = 0; n < laminas.length; n++) if (laminas[n].vivo) { passoLamina(laminas[n], dt); algum = true; }
      passoResiduais(dt);
      passoRastro(dt);
      passoGotas(dt);
      if (!algum && !atual && !rastro.vivo && comum.uT.value > 60) comum.uT.value = 0;

      if (I.sombra > 0 && !(atual && atual.nome === 'entrada' && atual.t < 2.1)) {
        n = lim(1 - (eu.y - CHAO) * 0.35, 0.35, 1);
        sombra.visible = true;
        sombra.position.set(eu.x, CHAO + 0.012, eu.z);
        sombra.scale.set(0.62 * n, 0.30 * n, 1);
      } else sombra.visible = false;
      camada.congelamento = cong;
    });

    camada.iniciar = seguro(function (nome, ex) {
      if (!ACOES[nome]) return;
      encerrar();
      ex = ex || {};
      ultimoNome = nome;
      atual = { nome: nome, t: 0, u: 0, dur: ex.dur || duracao(nome), m: {}, r: {},
        dir: ex.dir ? (ex.dir < 0 ? -1 : 1) : eu.lado, acertou: !!ex.acertou };
    });

    camada.acertou = seguro(function (nome, pos, ex) {
      var d = B[nome] || S[nome], p = d ? d.power : 0.8, n;
      var x = pos ? pos.x : op.x - eu.lado * 0.2, y = pos ? pos.y : op.y + 1.1, z = pos ? pos.z || 0 : op.z;
      if (atual && atual.nome === nome) atual.acertou = true;
      if (ex && ex.congelou) {
        parcial = 0.7;
        jato(x, y, z, eu.lado * 0.4, 0.5, 14, 3.2, 0, true);
      }
      if (POSEIDON.ultimates[nome]) return; // o impacto deles já está na cena
      if (nome === 'abyssVortex') {
        for (n = 0; n < vorts.length; n++) if (vorts[n].vivo) vorts[n].pulso = 1;
        estouro(op.x, op.y + 1.0, op.z, 0.70, 0.18);
        jato(op.x, op.y + 0.9, op.z, 0, 0.8, 12, 3.8, 0.45);
        return;
      }
      estouro(x, y, z, 0.32 + 0.55 * p * p, 0.13 + 0.11 * p);
      jato(x, y, z, eu.lado * 0.8, 0.45, 5 + 17 * p * p, 2.4 + 2.6 * p, 0.40);
      if (nome === 'oceanWave') {
        jato(x, y - 0.4, z, eu.lado, 0.9, 18, 5.6, 0.50);
        poca(op.x, op.z, 1.4, 0.60, 0.55);
      }
    });

    camada.marco = seguro(function (nome, pos) {
      if (nome === 'arremesso' && atual && atual.nome === 'agarrao') arremesso(atual);
      if (nome === 'queda') {
        var x = pos ? pos.x : op.x, z = pos ? pos.z || 0 : op.z, gelo = ultimoNome === 'absoluteZero';
        poca(x, z, 1.35, 0.60, 0.60);
        jato(x, CHAO + 0.1, z, 0, 0.7, 20, 3.6, 0.45, gelo);
      }
    });

    camada.interromper = seguro(function () {
      encerrar();
      ondas.concat(vorts).forEach(function (s) {
        if (s.vivo) s.t = Math.max(s.t, s.o.dur - s.o.tOut);
      });
      laminas.forEach(function (s) {
        if (!s.vivo) return;
        s.o.dur = Math.min(s.o.dur, s.t + 0.22);
        if (s.o.modo === 0) { s.o.vaz = 1; s.o.vazDe = s.t; } else if (s.o.modo !== 3) s.o.tOut = 0.2;
      });
    });

    camada.definirOponente = seguro(definirOponente);
    camada.definirTridente = seguro(medirTridente);
    camada.reset = seguro(function () { limparTudo(); camada.congelamento = 0; });
    camada.aquecer = seguro(function (renderer, camera) {
      if (renderer && renderer.compile) renderer.compile(cena, camera || opts.camera);
    });
    camada.dispose = function () {
      camada.ativa = false;
      camada.congelamento = 0;
      try { destruir(); } catch (e) { /* nada a fazer */ }
    };

    medirTridente(opts.tridente || null);
    definirOponente(opts.oponente || null);
    contornar(opts.corpo);
    cena.add(grupo);
    return camada;
  }

  // Devolve a camada pronta, ou null se algo falhar (fail-safe).
  POSEIDON.criarCamada = function (THREE, cena, opts) {
    try {
      if (!THREE || !cena) throw new Error('faltou THREE ou a cena');
      return montar(THREE, cena, opts || {});
    } catch (e) {
      if (global.console) global.console.warn('[Poseidon FX] não carregou, manter visual antigo:', e);
      return null;
    }
  };

  global.POSEIDON_ANIMACOES_EFEITOS = POSEIDON;
  if (typeof module !== 'undefined' && module.exports) module.exports = POSEIDON;
})(typeof window !== 'undefined' ? window : globalThis);
