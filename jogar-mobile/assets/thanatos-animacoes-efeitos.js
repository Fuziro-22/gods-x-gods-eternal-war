/* Gods X Gods: Eternal War — Thanatos: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (teste-jogavel-reed-e-killios/index.html)
 * em 22/12/2026. NÃO inventa golpe, dano, alcance ou tempo: os keyframes,
 * durações, janelas ativas, alcances, empurrões, reações, cooldowns e
 * valores abaixo são os que já estão no jogo.
 * Thanatos: 1,85 m, 1.100 HP, velocidade 2,0x (dobro, igual ao Hórus),
 * o deus da morte do panteão grego, arrogante, sádico e manipulador,
 * servo de Hades que sonha em ser maior que Zeus e coleciona almas e
 * corpos como troféus. Ataques pré-fusão com a Hella (cap. 38).
 * Foice longa separada (assets/foice-thanatos.glb, ~2,04 m), ligada à
 * mão direita, rígida, do jeito que o jogo já usa: fica na mão dele na
 * guarda, nos básicos, no agarrão e na entrada (no ombro). Não trocar
 * por outra arma, não sumir com a foice e não inventar segunda foice.
 * Cor: roxo escuro de morte — profundo 0x2a0a52, principal 0x6d28d9,
 * claro da mesma família 0xc4a1ff (núcleo/brilho), lua crescente no
 * card. Almas roxas são a assinatura dele. Sem outra cor.
 * ENTRADA: 3,6 s — portal roxo escuro atrás dele, sai andando em
 * direção à câmera com a foice no ombro e almas roxas ao redor, voz
 * aprovada "Kneel before death." aos 0,75 s, anda de 0,35 s a 2,45 s,
 * assume a guarda aos 2,9 s. Entrada pulável como as outras, outro
 * lutador invisível até a vez dele. Não mudar tempo nem coreografia:
 * a voz já está sincronizada.
 * Danos da tabela genérica: 30/55/90/45/65/50.
 * Agarrão (2,3 s, dano menor 40): engancha o pescoço com a lâmina,
 * puxa, segura a cabeça com a esquerda drenando a mana — aos 0,85 s
 * rouba 1 barra (excesso acima de 3 se perde) — e aos 1,9 s joga longe.
 * Dash (1,55 m; 0,19 s dividida pela velocidade 2,0x): portal/redemoinho
 * com almas, some e reaparece no fim, sem estrelas, sem assobio.
 * Especiais: Soul Reap (115), Execution of the God of Death (135,
 * reach/beamLen 3,60) e Phantom Harvest (120, reach 4,60; portal, NÃO
 * fumaça).
 * Ultimates: Celestial Sepulcher (2 barras, 260; orbe perseguidor) e
 * Extinction (3 barras, 299 = 260 + 15%; feixes de caveiras).
 * Passiva Soul Harvest: cada golpe que acerta sem ser defendido rouba
 * até 6 de energia do oponente e soma na dele. Não mexer na fórmula.
 * Clipes Mixamo reaproveitados (assets/mixamo-clips.json): as poses
 * abaixo são o fallback se os clipes não carregarem.
 * Guarda parada aprovada: corpo de lado, foice longa na mão direita.
 *
 * ============ LIGAÇÃO DA CAMADA VISUAL NO index.html ============
 * A camada fica em THANATOS_EFFECTS.create (não enumerável). Ela só
 * desenha: não altera dano, alcance, tempo, áudio, visibilidade do
 * corpo nem posição de ninguém. O eixo da luta é o X do mundo.
 *
 * 1) Criar uma vez por Thanatos na luta:
 *    var fx = ThanatosAnimacoesEfeitos.THANATOS_EFFECTS.create({
 *      THREE:THREE, scene:scene, camera:camera, renderer:renderer,
 *      body:modeloDoThanatos,   // opcional: contorno roxo e volume
 *      weapon:modeloDaFoice,    // opcional: mesmo tratamento
 *      quality:'mid',           // 'low' em celular fraco
 *      intensity:1,             // 0.4 a 1.3
 *      groundY:0,
 *      linear:false             // true se houver pós-processamento linear
 *    });
 *    Se voltar null, manter o visual antigo.
 *
 * 2) Todo frame, depois de atualizar corpos e ossos:
 *    fx.update(dt, {
 *      pos:pesDele, facing:1 ou -1, state:'idle',  // walk/run/jump/block/hit/ko
 *      vy:velocidadeVertical,                       // opcional
 *      move:null,  // light med heavy low air kick dash grab grabWhiff
 *                  // entrance soulReap execution phantom
 *                  // sepulcher extinction
 *      u:0,        // progresso REAL do golpe ou da fase, de 0 a 1
 *      phase:'cine',            // nos ultimates: dash, cine, recover
 *      blade:v3, handL:v3, handR:v3,  // âncoras em coordenada de mundo
 *      foe:pesDoOponente,
 *      projectile:v3 ou null,   // posição real do Soul Reap
 *      orb:v3 ou null,          // posição real do orbe perseguidor
 *      arena:{minX:-6,maxX:6},  // opcional
 *      hidden:false             // true enquanto o corpo está sumido
 *    });
 *    projectile/orb: null = ainda não existe; se o campo não for
 *    enviado, a camada faz um movimento visual aproximado.
 *
 * 3) No instante real do dano:
 *    fx.impact({move:'heavy', pos:pontoDoContato, blocked:false, stolen:6});
 * 4) Fim do round: fx.reset();  Ao sair da luta: fx.dispose();
 * 5) Só desligar os efeitos antigos enquanto (fx && fx.active) for true.
 *    Se der erro, a camada se remove sozinha e fx.active vira false.
 * 6) Opcional: somar fx.pose[chave] na pose. São só respiro e peso, e
 *    ficam indo a zero durante qualquer golpe.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
var GUARD_T = { hipsY: -0.10, hipsYaw: 0.18, armPL: 0.58, armPR: 0.42, foreL: 1.05, foreR: 1.30, abdL: -0.20, abdR: -0.30, armYawL: 0.14, armYawR: -0.18, thighL: 0.40, thighR: -0.32, kneeL: 0.42, kneeR: 0.30, toeL: 0.05, toeR: 0.22, spinePitch: 0.06, spineYaw: 0.26, headPitch: -0.04 };
var THANATOS_MOVEMENT={height:1.85,hp:1100,speedMultiplier:2.0,color:0x6d28d9,colorDeep:0x2a0a52,colorLight:0xc4a1ff,weapon:'foice longa separada ligada a mao direita, rigida, ~2,04 m',dash:{distance:1.55,duration:0.19,visual:'portal/redemoinho roxo escuro com almas voando, some e reaparece no fim do dash, detalhes cosmicos sem estrelas, sem assobio'},grab:{label:'engancha o pescoco e drena a mana',duration:2.3,damageTotal:40,drainAt:0.85,throwAt:1.9,visual:'engancha o pescoco com a lamina, puxa pra perto, segura a cabeca com a esquerda drenando a mana, almas fluindo do oponente pra ele, rouba 1 barra inteira de energia e vira energia dele (excesso acima de 3 se perde), joga longe com um corte da foice',clip:null},passive:{name:'Soul Harvest',stealPerHit:6,visual:'cada golpe que acerta sem ser defendido rouba ate 6 de energia do oponente e soma na dele; almas roxas saindo do oponente pra ele'},entrance:{duration:3.6,voiceAt:0.75,walkStart:0.35,walkDur:2.1,guardAt:2.9,visual:'portal roxo escuro atras dele, sai andando em direcao a camera com a foice no ombro, almas roxas ao redor, assume a guarda',clip:null},clips:{idle:'idle',walk:'walk',run:'run',jump:'jump',block:'block',hit:'hit',ko:'ko',atkLight:'atkLight',atkLow:'atkLow',atkAir:'atkAir',kick:'kick',looking:'looking',grabThrown:'grabThrown',grabCalypsusVictim:'grabCalypsusVictim',walkback:'walkback',hitLarge:'hitLarge',execution:'execution',extinction:'extinction',phantom:'phantom',atkMed:'atkMed',atkHeavy:'atkHeavy',soulReap:'soulReap',sepulcher:'sepulcher'}};
var THANATOS_BASICS = {
  light: { label: 'corte curto de foice', dur: 0.30, a0: 0.36, a1: 0.62, reach: 1.22, push: 1.8, react: 0.18, lunge: 0.65, power: 0.58, h: 'mid', anchor: 'blade', trailW: 0.11,
    keys: expandKeys([[0, GUARD_T], [0.34, { armPR: -0.55, foreR: 0.45, spineYaw: 0.44, hipsYaw: 0.20 }], [0.56, { armPR: 0.95, foreR: 0.10, spineYaw: -0.44, hipsYaw: -0.22, spinePitch: 0.14, thighL: 0.56, kneeL: 0.50, thighR: -0.44, kneeR: 0.30, hipsY: -0.11 }], [1, GUARD_T]]) },
  med: { label: 'corte horizontal girando a foice', dur: 0.44, a0: 0.42, a1: 0.68, reach: 1.34, push: 3.2, react: 0.27, lunge: 0.9, power: 0.84, h: 'mid', anchor: 'blade', trailW: 0.13,
    keys: expandKeys([[0, GUARD_T], [0.34, { armPR: -0.85, foreR: 0.35, spineYaw: 0.55, hipsYaw: 0.28, armPL: 0.45, foreL: 0.80 }], [0.60, { armPR: 1.15, foreR: 0.08, spineYaw: -0.55, hipsYaw: -0.32, spinePitch: 0.16, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.32, hipsY: -0.12 }], [1, GUARD_T]]) },
  heavy: { label: 'corte vertical com energia roxo escuro', dur: 0.60, a0: 0.46, a1: 0.72, reach: 1.38, push: 5.8, react: 0.40, lunge: 0.8, power: 1.0, h: 'mid', anchor: 'blade', trailW: 0.16,
    keys: expandKeys([[0, GUARD_T], [0.38, { armPR: -2.05, foreR: 0.30, armPL: 0.55, foreL: 0.95, spinePitch: -0.16, headPitch: -0.10, hipsY: 0.0 }], [0.62, { armPR: 0.85, foreR: 0.06, spinePitch: 0.38, headPitch: 0.16, hipsYaw: -0.16, thighL: 0.62, kneeL: 0.56, thighR: -0.50, kneeR: 0.32, hipsY: -0.16 }], [1, GUARD_T]]) },
  low: { label: 'varredura com a lâmina no chão', dur: 0.46, a0: 0.42, a1: 0.68, reach: 1.36, push: 2.8, react: 0.28, lunge: 0.5, power: 0.70, h: 'low', anchor: 'blade', trailW: 0.12,
    keys: expandKeys([[0, GUARD_T], [0.34, { hipsY: -0.32, thighL: 0.72, kneeL: 1.05, thighR: 0.58, kneeR: 0.88, spinePitch: 0.30, armPR: -0.45 }], [0.58, { hipsY: -0.33, spinePitch: 0.36, armPR: 0.85, spineYaw: -0.42, hipsYaw: -0.22 }], [1, GUARD_T]]) },
  air: { label: 'corte diagonal descendo', dur: 0.40, a0: 0.34, a1: 0.72, reach: 1.30, push: 3.4, react: 0.30, lunge: 0, power: 0.86, h: 'air', anchor: 'blade', trailW: 0.13,
    keys: expandKeys([[0, { armPR: -1.55, foreR: 0.35, armPL: 0.50, foreL: 0.65, thighL: 0.40, kneeL: 0.70, thighR: -0.28, kneeR: 0.50, spinePitch: -0.08 }], [0.54, { armPR: 0.95, foreR: 0.06, spinePitch: 0.34, headPitch: 0.12, thighL: 0.48, kneeL: 0.60, thighR: -0.34, kneeR: 0.55, hipsY: -0.03 }], [1, { armPR: 0.55, foreR: 0.30, spinePitch: 0.14 }]]) },
  kick: { label: 'empurrão com o cabo da foice', dur: 0.44, a0: 0.40, a1: 0.66, reach: 1.18, push: 4.6, react: 0.29, lunge: 0.6, power: 0.80, h: 'mid', anchor: 'handR', trailW: 0.10,
    keys: expandKeys([[0, GUARD_T], [0.36, { armPR: 0.15, foreR: 1.15, armPL: 0.55, foreL: 1.05, spineYaw: 0.34, hipsYaw: 0.16, hipsY: -0.09 }], [0.58, { armPR: 1.35, foreR: 0.05, armPL: 1.15, foreL: 0.10, spineYaw: -0.30, hipsYaw: -0.18, spinePitch: 0.18, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.30, hipsY: -0.12 }], [1, GUARD_T]]) }
};
THANATOS_BASICS.light.dmg=30;THANATOS_BASICS.med.dmg=55;THANATOS_BASICS.heavy.dmg=90;THANATOS_BASICS.kick.dmg=50;THANATOS_BASICS.low.dmg=45;THANATOS_BASICS.air.dmg=65;
var THANATOS_SPECIALS = {
  soulReap: { label: 'Soul Reap', type: 'soulReap', dur: 0.85, a0: 0.42, a1: 0.72, spawnU: 0.52, cd: 0.9, push: 4.6, react: 0.40, power: 1.0, anchor: 'blade', trailW: 0.14,
    keys: expandKeys([[0, GUARD_T], [0.36, { armPR: -1.15, foreR: 0.30, spineYaw: 0.58, hipsYaw: 0.30, armPL: 0.45, foreL: 0.85 }], [0.62, { armPR: 1.20, foreR: 0.06, spineYaw: -0.58, hipsYaw: -0.34, spinePitch: 0.18, thighL: 0.62, kneeL: 0.56, thighR: -0.50, kneeR: 0.32, hipsY: -0.13 }], [1, GUARD_T]]) },
  execution: { label: 'Execution of the God of Death', type: 'executionWeb', dur: 1.15, a0: 0.40, a1: 0.80, spawnU: 0.44, cd: 1.1, push: 3.4, react: 0.46, power: 1.0, reach: 3.60, beamLen: 3.60, beamR: 0.30, beamColor: 0x4c1d95, beamCore: 0xc4a1ff, anchor: 'handL', trailW: 0.12,
    keys: expandKeys([[0, GUARD_T], [0.36, { armPL: -0.75, armPR: -0.55, foreL: 0.40, foreR: 0.55, spinePitch: -0.12, headPitch: -0.10, hipsY: -0.05 }], [0.60, { armPL: 1.45, armPR: 0.85, foreL: 0.06, foreR: 0.20, abdL: 0.30, spineYaw: -0.28, spinePitch: 0.20, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.30, hipsY: -0.13 }], [1, GUARD_T]]) },
  phantom: { label: 'Phantom Harvest', type: 'phantomHarvest', dur: 0.95, a0: 0.40, a1: 0.76, spawnU: 0.40, cd: 1.0, push: 5.2, react: 0.42, power: 1.0, reach: 4.60, anchor: 'blade', trailW: 0.14,
    keys: expandKeys([[0, GUARD_T], [0.34, { armPR: -0.95, foreR: 0.35, spineYaw: 0.50, hipsYaw: 0.26, hipsY: -0.08 }], [0.62, { armPR: 1.15, foreR: 0.06, spineYaw: -0.52, hipsYaw: -0.30, spinePitch: 0.20, thighL: 0.62, kneeL: 0.56, thighR: -0.50, kneeR: 0.32, hipsY: -0.13 }], [1, GUARD_T]]) }
};
THANATOS_SPECIALS.soulReap.dmg=115;THANATOS_SPECIALS.execution.dmg=135;THANATOS_SPECIALS.phantom.dmg=120;
var THANATOS_ULTIMATE_SEPULCHER = {
  id: 'celestialSepulcher', label: 'Celestial Sepulcher',
  dashDur: 0.55, cineDur: 2.6, recoverDur: 0.9, cd: 6,
  dashSpeed: 0, reach: 6.8, power: 1.0, anchor: 'handL', trailW: 0.12,
  dashKeys: expandKeys([[0, GUARD_T], [0.55, { armPL: -0.70, armPR: -0.70, foreL: 0.45, foreR: 0.45, spinePitch: -0.12, hipsY: -0.05 }], [1, GUARD_T]]),
  cineKeys: expandKeys([[0, GUARD_T], [0.45, { armPL: 1.45, armPR: 1.45, foreL: 0.06, foreR: 0.06, abdL: -0.16, abdR: -0.16, spinePitch: 0.22, thighL: 0.62, kneeL: 0.56, thighR: -0.50, kneeR: 0.30, hipsY: -0.14 }], [1, GUARD_T]]),
  recoverKeys: expandKeys([[0, GUARD_T], [1, GUARD_T]])
};
THANATOS_ULTIMATE_SEPULCHER.dmg=260;
var THANATOS_ULTIMATE_EXTINCTION = {
  id: 'extinctionUlt', label: 'Extinction',
  dashDur: 0.01, cineDur: 2.4, recoverDur: 0.8, cd: 8,
  dashSpeed: 0, reach: 0, power: 1.0, anchor: 'handL', trailW: 0.12,
  dashKeys: expandKeys([[0, GUARD_T], [1, GUARD_T]]),
  cineKeys: expandKeys([[0, GUARD_T], [0.45, { armPL: 1.45, armPR: 0.85, foreL: 0.06, foreR: 0.20, spineYaw: -0.28, spinePitch: 0.20, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.30, hipsY: -0.13 }], [1, GUARD_T]]),
  recoverKeys: expandKeys([[0, GUARD_T], [1, GUARD_T]])
};
THANATOS_ULTIMATE_EXTINCTION.dmg=299;
var THANATOS_GRAB_KEYS = expandKeys([
  [0, GUARD_T],
  [0.16, { armPR: 1.42, foreR: 0.28, abdR: -0.10, armPL: 0.52, foreL: 0.85, spinePitch: 0.18, spineYaw: -0.20, headPitch: -0.04, thighL: 0.58, kneeL: 0.46, thighR: -0.50, kneeR: 0.36, hipsY: -0.10 }], // engancha o pescoço com a lâmina
  [0.34, { armPR: 0.72, foreR: 1.35, abdR: 0.12, armPL: 1.30, foreL: 0.30, abdL: -0.08, spinePitch: 0.10, spineYaw: -0.10, headPitch: -0.08, thighL: 0.44, kneeL: 0.40, thighR: -0.36, kneeR: 0.30, hipsY: -0.08 }], // puxa e segura a cabeça com a esquerda
  [0.55, { armPR: 0.60, foreR: 1.45, armPL: 1.38, foreL: 0.18, spinePitch: 0.06, headPitch: -0.12, thighL: 0.40, kneeL: 0.38, thighR: -0.34, kneeR: 0.28, hipsY: -0.07 }], // drenando a mana, almas fluindo
  [0.78, { armPR: 0.60, foreR: 1.45, armPL: 1.38, foreL: 0.18, spinePitch: 0.06, headPitch: -0.12, thighL: 0.40, kneeL: 0.38, thighR: -0.34, kneeR: 0.28, hipsY: -0.07 }],
  [0.88, { armPR: -0.85, foreR: 0.45, abdR: 0.42, armPL: 0.55, foreL: 0.80, spinePitch: 0.16, spineYaw: 0.30, headPitch: 0.02, thighL: 0.62, kneeL: 0.52, thighR: -0.44, kneeR: 0.34, hipsY: -0.10 }], // joga longe com o corte da foice
  [1, GUARD_T]
]);
var THANATOS_GRAB_WHIFF_KEYS = expandKeys([
  [0, GUARD_T],
  [0.30, { armPR: 1.52, foreR: 0.18, abdR: -0.10, spinePitch: 0.30, spineYaw: -0.22, thighL: 0.70, kneeL: 0.56, thighR: -0.54, kneeR: 0.38, hipsY: -0.13 }],
  [0.58, { armPR: 0.75, foreR: 0.40, spinePitch: 0.42, headPitch: 0.18, thighL: 0.76, kneeL: 0.64, thighR: -0.40, kneeR: 0.44, hipsY: -0.18 }],
  [1, GUARD_T]
]);
var THANATOS_EFFECTS={
 basics:{visual:'cortes da foice longa com rastro roxo escuro e almas, impacto roxo proporcional ao peso; pesado vertical com energia roxo escuro empurrando; chute e empurrao com o cabo no peito'},
 dash:{visual:'portal/redemoinho roxo escuro com almas voando, some e reaparece no fim, detalhes cosmicos sem estrelas, sem assobio'},
 grab:{visual:'lamina enganchando o pescoco, almas fluindo do oponente pra ele enquanto drena a mana e rouba 1 barra, corte final jogando longe'},
 entrance:{visual:'portal roxo escuro atras dele, sai andando com a foice no ombro, almas roxas ao redor, guarda assumida no fim'},
 soulReap:{visual:'meia-lua de energia roxo escuro lancada com a foice no giro, almas voando no rastro, viajando a arena'},
 execution:{visual:'feixes roxos em teia e vortice ao redor do oponente, prendendo e cortando, almas ao redor'},
 phantomHarvest:{visual:'some no portal roxo escuro do dash (portal, nao fumaca), reaparece atras do oponente cortando com a foice'},
 celestialSepulcher:{visual:'conjura com as duas maos um orbe roxo gigante que persegue o oponente ate acertar, almas ao redor'},
 extinction:{visual:'feixes roxos de caveiras varrendo a arena inteira sobre o oponente, almas ao redor, explosao final roxa'},
 soulHarvest:{visual:'almas roxas saindo do oponente e fluindo pra ele a cada golpe que acerta, leitura clara do roubo de energia'}
};

/* =====================================================================
 * CAMADA VISUAL
 * Draw calls: 1 para almas, faíscas, caveiras, poeira e marcas de chão;
 * +1 rastro, +1 feixes, até +2 portais, +2 meias-luas, +1 orbe, cada um
 * só quando aparece. Um atlas de 512 px desenhado uma vez. Pools fixos.
 * Mistura normal pré-multiplicada: o tom mais claro possível é 0xc4a1ff,
 * então nada estoura em branco.
 * ===================================================================== */
var TAU=Math.PI*2;
var C_SOUL=0,C_SOULB=1,C_SKULL=2,C_SPARK=3,C_PUFF=4,C_BURST=5,C_RING=6,C_CRACK=7,C_GLOW=9,C_SWIRL=10;
var A_SELF=0,A_FOE=1,A_ORB=2,A_PA=3,A_PB=4,A_EXEC=5,A_BLADE=6,A_HL=7,A_HR=8;
var FX_ALIAS={celestialSepulcher:'sepulcher',extinctionUlt:'extinction',phantomHarvest:'phantom',executionWeb:'execution',intro:'entrance'};
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function smooth(v){v=clamp(v,0,1);return v*v*(3-2*v);}
function rr(a,b){return a+(b-a)*Math.random();}
function warn(e){if(global.console&&global.console.warn)global.console.warn('[Thanatos FX] camada desligada, visual antigo mantido:',e);}

/* ---------- atlas: R = tom (escuro > principal > claro), A = forma ---------- */
var atlasCanvas=null;
function getAtlas(){
  if(atlasCanvas)return atlasCanvas;
  var cv=document.createElement('canvas');cv.width=cv.height=512;
  var c=cv.getContext('2d'),seed=7;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  function g(v,a){return 'rgba('+v+','+v+','+v+','+a+')';}
  function cell(i,fn){c.save();c.translate((i%4)*128,Math.floor(i/4)*128);c.beginPath();c.rect(2,2,124,124);c.clip();fn();c.restore();}
  function ell(x,y,rx,ry,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,TAU);c.fill();}
  function soulPath(b){
    c.beginPath();c.moveTo(64,14);
    c.bezierCurveTo(94,14,98,50,85,66);
    c.bezierCurveTo(76,84,b?100:92,98,b?82:70,121);
    c.bezierCurveTo(76,100,62,98,b?48:55,113);
    c.bezierCurveTo(58,94,42,86,43,66);
    c.bezierCurveTo(30,50,34,14,64,14);c.closePath();
  }
  function soul(b){
    var ink=c.createLinearGradient(0,10,0,120);
    ink.addColorStop(0,g(18,0.95));ink.addColorStop(0.6,g(18,0.7));ink.addColorStop(1,g(18,0));
    var gr=c.createLinearGradient(0,12,0,122);
    gr.addColorStop(0,g(240,1));gr.addColorStop(0.38,g(175,1));gr.addColorStop(0.7,g(112,0.85));gr.addColorStop(1,g(80,0));
    soulPath(b);c.lineWidth=9;c.lineJoin='round';c.strokeStyle=ink;c.stroke();
    soulPath(b);c.fillStyle=gr;c.fill();
    c.fillStyle=g(0,1);
    ell(52,42,7,b?10:8,0.25);ell(76,42,7,b?10:8,-0.25);ell(64,b?64:61,b?7:5,b?12:7);
  }
  cell(C_SOUL,function(){soul(false);});
  cell(C_SOULB,function(){soul(true);});
  cell(C_SKULL,function(){
    var gr=c.createLinearGradient(0,12,0,116);
    gr.addColorStop(0,g(238,1));gr.addColorStop(0.55,g(172,1));gr.addColorStop(1,g(120,1));
    function shape(){c.beginPath();c.moveTo(64,14);c.bezierCurveTo(104,14,112,56,96,78);c.lineTo(90,86);c.lineTo(86,110);c.quadraticCurveTo(64,118,42,110);c.lineTo(38,86);c.lineTo(32,78);c.bezierCurveTo(16,56,24,14,64,14);c.closePath();}
    shape();c.lineWidth=10;c.lineJoin='round';c.strokeStyle=g(12,0.95);c.stroke();
    shape();c.fillStyle=gr;c.fill();
    c.fillStyle=g(0,1);
    ell(46,58,13,15,0.3);ell(82,58,13,15,-0.3);
    c.beginPath();c.moveTo(64,70);c.lineTo(57,84);c.lineTo(71,84);c.closePath();c.fill();
    c.strokeStyle=g(8,1);c.lineWidth=3;
    for(var i=0;i<5;i++){c.beginPath();c.moveTo(48+i*8,93);c.lineTo(48+i*8,112);c.stroke();}
    c.beginPath();c.moveTo(41,101);c.lineTo(87,101);c.stroke();
  });
  cell(C_SPARK,function(){
    c.fillStyle=g(125,0.9);c.beginPath();c.moveTo(64,6);c.quadraticCurveTo(78,64,64,122);c.quadraticCurveTo(50,64,64,6);c.fill();
    c.fillStyle=g(238,1);c.beginPath();c.moveTo(64,16);c.quadraticCurveTo(70,56,64,104);c.quadraticCurveTo(58,56,64,16);c.fill();
  });
  cell(C_PUFF,function(){
    for(var i=0;i<9;i++){
      var a=rnd()*TAU,d=rnd()*26,x=64+Math.cos(a)*d,y=64+Math.sin(a)*d,r=18+rnd()*14;
      var gr=c.createRadialGradient(x-r*0.3,y-r*0.35,1,x,y,r);
      gr.addColorStop(0,g(135,0.75));gr.addColorStop(0.6,g(62,0.6));gr.addColorStop(1,g(30,0));
      c.fillStyle=gr;ell(x,y,r,r);
    }
  });
  cell(C_BURST,function(){
    var R=[],i;for(i=0;i<28;i++)R.push(i%2?18+rnd()*9:40+rnd()*21);
    function star(s){c.beginPath();for(var j=0;j<28;j++){var a=j/28*TAU,q=R[j]*s;c.lineTo(64+Math.cos(a)*q,64+Math.sin(a)*q);}c.closePath();c.fill();}
    c.fillStyle=g(30,0.9);star(1);c.fillStyle=g(128,1);star(0.84);c.fillStyle=g(238,1);star(0.56);c.fillStyle=g(45,1);star(0.26);
  });
  cell(C_RING,function(){
    for(var i=0;i<14;i++){
      var a=i/14*TAU,w=5+rnd()*8;
      c.beginPath();c.arc(64,64,50,a,a+TAU/14+0.03);c.lineWidth=w+6;c.strokeStyle=g(40,0.75);c.stroke();
      c.beginPath();c.arc(64,64,51,a,a+TAU/14+0.03);c.lineWidth=w*0.6;c.strokeStyle=g(215,1);c.stroke();
    }
  });
  cell(C_CRACK,function(){
    var lines=[],i,j;
    for(i=0;i<9;i++){
      var a=i/9*TAU+rnd()*0.4,x=64,y=64,p=[[x,y]],n=3+Math.floor(rnd()*2);
      for(j=0;j<n;j++){a+=(rnd()-0.5)*0.9;x+=Math.cos(a)*(11+rnd()*5);y+=Math.sin(a)*(11+rnd()*5);p.push([x,y]);}
      lines.push(p);
    }
    function draw(w,s){c.strokeStyle=s;c.lineCap='round';c.lineJoin='round';lines.forEach(function(p){for(var k=1;k<p.length;k++){c.lineWidth=Math.max(1.2,w*(1-(k-1)/p.length));c.beginPath();c.moveTo(p[k-1][0],p[k-1][1]);c.lineTo(p[k][0],p[k][1]);c.stroke();}});}
    draw(11,g(0,0.95));draw(4.5,g(165,1));
  });
  cell(C_GLOW,function(){
    var gr=c.createRadialGradient(64,64,2,64,64,60);
    gr.addColorStop(0,g(255,0.95));gr.addColorStop(0.45,g(255,0.55));gr.addColorStop(1,g(255,0));
    c.fillStyle=gr;ell(64,64,60,60);
  });
  cell(C_SWIRL,function(){
    c.lineCap='round';
    for(var pass=0;pass<2;pass++)for(var arm=0;arm<4;arm++)for(var k=0;k<22;k++){
      var u0=k/22,u1=(k+1)/22,a0=arm*TAU/4+u0*3.4,a1=arm*TAU/4+u1*3.4,r0=8+u0*48,r1=8+u1*48;
      c.beginPath();c.moveTo(64+Math.cos(a0)*r0,64+Math.sin(a0)*r0);c.lineTo(64+Math.cos(a1)*r1,64+Math.sin(a1)*r1);
      c.lineWidth=pass?1+4*(1-u0):5+9*(1-u0);c.strokeStyle=pass?g(210,1-u0*0.6):g(70,0.85-u0*0.45);c.stroke();
    }
  });
  atlasCanvas=cv;return cv;
}

/* ---------- shaders ---------- */
var FS_HEAD='uniform float uTime;uniform vec3 uDeep;uniform vec3 uMain;uniform vec3 uLight;\n';
var VS_QUAD=[
'attribute vec3 iPos;attribute vec4 iA;attribute vec4 iB;varying vec2 vUv;varying vec3 vK;',
'void main(){',
' vec2 q=position.xy;vec2 p=vec2(q.x,q.y*iB.z)*iA.x;',
' float c=cos(iA.y),s=sin(iA.y);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);',
' vec4 mv;',
' if(iB.y>.5){mv=modelViewMatrix*vec4(iPos.x+p.x,iPos.y,iPos.z-p.y,1.);}',
' else{mv=modelViewMatrix*vec4(iPos,1.);mv.xy+=p;}',
' vec2 cel=vec2(floor(mod(iA.z+.1,4.)),3.-floor((iA.z+.1)*.25));',
' vUv=(cel+mix(vec2(.02),vec2(.98),q+.5))*.25;',
' vK=vec3(iB.x,iB.w,iA.w);',
' gl_Position=projectionMatrix*mv;',
'}'].join('\n');
var FS_QUAD=[
'uniform sampler2D uMap;varying vec2 vUv;varying vec3 vK;',
'void main(){',
' vec4 t=texture2D(uMap,vUv);float s=clamp(t.r*vK.x,0.,1.);',
' vec3 c=s<.5?mix(uDeep*.5,uMain,s*2.):mix(uMain,uLight,s*2.-1.);',
' float a=t.a*smoothstep(vK.y-.12,vK.y+.06,t.a)*vK.z;',
' gl_FragColor=vec4(c*a,a);',
'}'].join('\n');
var VS_SHAPE='varying vec2 vP;void main(){vP=position.xy*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
var FS_PORTAL=[
'uniform float uSeed;varying vec2 vP;',
'void main(){',
' float r=length(vP);float a=atan(vP.y,vP.x);',
' float R=.82+.045*sin(a*5.+uTime*5.+uSeed)+.03*sin(a*9.-uTime*7.);',
' float arms=smoothstep(.1,.8,sin(a*3.+log(r+.08)*7.+uTime*6.5));',
' float neb=.5+.5*sin(vP.x*4.+sin(vP.y*3.+uTime*1.3)*2.+uSeed);',
' float ins=1.-smoothstep(R-.03,R+.02,r);',
' float rim=smoothstep(R-.26,R-.04,r)*(1.-smoothstep(R-.01,R+.10,r));',
' vec3 c=mix(uDeep*.28,uDeep*1.15,neb*smoothstep(.12,.6,r));',
' c=mix(c,uMain*.8,arms*smoothstep(.12,.7,r)*.8);',
' c=mix(c,uMain,rim);c=mix(c,uLight,rim*arms*.75);',
' float al=max(ins*.96,rim);gl_FragColor=vec4(c*al,al);',
'}'].join('\n');
var FS_CRESCENT=[
'uniform float uFade;uniform float uAlpha;varying vec2 vP;',
'void main(){',
' float L=length(vP);float A=.92-L;',
' float B=length(vP-vec2(-.42,0.))-.86+.045*sin(vP.y*15.+uTime*19.)+.03*sin(vP.y*31.-uTime*27.);',
' float d=min(A,B)-uFade*.5;',
' float al=smoothstep(0.,.05,d)*uAlpha;',
' float st=.5+.5*sin(L*36.-uTime*20.+vP.y*4.);',
' vec3 c=mix(uDeep*.6,uMain,smoothstep(.0,.34,B)*(.55+.45*st));',
' c=mix(c,uLight,(1.-smoothstep(.02,.12,A))*.9);',
' gl_FragColor=vec4(c*al,al);',
'}'].join('\n');
var FS_ORB=[
'varying vec2 vP;',
'void main(){',
' float r=length(vP)/.9;float z=sqrt(max(0.,1.-r*r));float a=atan(vP.y,vP.x);',
' float v=smoothstep(.15,.85,sin(a*2.+(1.-z)*7.-uTime*4.)*.65+sin(a*5.-z*9.+uTime*3.)*.45);',
' float rim=smoothstep(.55,1.,r);',
' float ins=1.-smoothstep(.96,1.,r);',
' vec3 c=mix(uDeep*.32,uMain*.85,v*(.35+.65*r));',
' c=mix(c,uMain,rim*.75);c=mix(c,uLight,rim*rim*(.35+.5*v));',
' float halo=(1.-smoothstep(.97,1.1,r))*.55;',
' float al=max(ins*.97,halo);gl_FragColor=vec4(c*al,al);',
'}'].join('\n');
var VS_BEAM=[
'attribute vec3 bS;attribute vec3 bE;attribute vec4 bP;varying vec3 vB;varying float vA;',
'void main(){',
' vec4 s=modelViewMatrix*vec4(bS,1.);vec4 e=modelViewMatrix*vec4(bE,1.);',
' vec2 d=e.xy-s.xy;float L=max(length(d),.001);d/=L;',
' float y=(position.y+.5)*bP.w;vec4 p=mix(s,e,y);',
' p.xy+=vec2(-d.y,d.x)*position.x*bP.x;',
' vB=vec3(position.x*2.,y*L,bP.z);vA=bP.y;gl_Position=projectionMatrix*p;',
'}'].join('\n');
var FS_BEAM=[
'varying vec3 vB;varying float vA;',
'void main(){',
' float d=abs(vB.x+.07*sin(vB.y*5.-uTime*22.+vB.z*6.));',
' float body=1.-smoothstep(.62,.88,d);float mid=1.-smoothstep(.28,.62,d);float core=1.-smoothstep(.05,.2,d);',
' float pu=.55+.45*sin(vB.y*8.-uTime*26.+vB.z*9.);',
' vec3 c=mix(uDeep*.55,uMain,mid);c=mix(c,uLight,core*pu);',
' float al=body*vA;gl_FragColor=vec4(c*al,al);',
'}'].join('\n');
var VS_TRAIL='attribute vec2 aT;varying vec2 vT;void main(){vT=aT;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
var FS_TRAIL=[
'uniform float uPow;varying vec2 vT;',
'void main(){',
' float x=vT.x,y=vT.y;float fr=.5+.5*sin(y*23.+x*5.+uTime*3.);',
' float al=(1.-smoothstep(.55,1.,x+(1.-y)*.35+fr*.18))*smoothstep(0.,.14,y)*(1.-smoothstep(.975,1.,y))*uPow;',
' vec3 c=mix(uDeep*.7,uMain,smoothstep(.25,.9,y)*(.6+.4*fr));',
' c=mix(c,uLight,smoothstep(.80,.95,y)*(1.-x)*.9);',
' gl_FragColor=vec4(c*al,al);',
'}'].join('\n');

/* ---------- contorno roxo e volume no corpo (sem borda branca) ---------- */
var RIM_GLSL=[
'{vec3 thN=normalize(normal);',
'float thR=pow(1.-clamp(dot(thN,normalize(vViewPosition)),0.,1.),3.);',
'gl_FragColor.rgb*=mix(.80,1.,smoothstep(-.7,.4,thN.y));',
'gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.427,.157,.851),thR*.55*smoothstep(-.3,.6,thN.y+abs(thN.x)*.6));}',
'#include <dithering_fragment>'].join('\n');
function patchMaterial(m){
  if(!m||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return null;
  m.userData=m.userData||{};
  if(m.userData.thanatosRim){m.userData.thanatosRim++;}
  else{
    var ownB=Object.prototype.hasOwnProperty.call(m,'onBeforeCompile'),oldB=m.onBeforeCompile;
    var ownK=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey'),oldK=m.customProgramCacheKey;
    var key=(oldK?String(oldK.call(m)):'')+'|thanatosRim';
    m.onBeforeCompile=function(sh,r){
      if(oldB)oldB.call(m,sh,r);
      sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',RIM_GLSL);
    };
    m.customProgramCacheKey=function(){return key;};
    m.userData.thanatosRim=1;m.needsUpdate=true;
    m.userData.thanatosRimUndo=function(){
      if(ownB)m.onBeforeCompile=oldB;else delete m.onBeforeCompile;
      if(ownK)m.customProgramCacheKey=oldK;else delete m.customProgramCacheKey;
      delete m.userData.thanatosRim;delete m.userData.thanatosRimUndo;m.needsUpdate=true;
    };
  }
  return function(){
    if(!m.userData.thanatosRim)return;
    m.userData.thanatosRim--;
    if(m.userData.thanatosRim<=0&&m.userData.thanatosRimUndo)m.userData.thanatosRimUndo();
  };
}
function patchBody(root,undo){
  if(!root||!root.traverse)return;
  var seen=[];
  root.traverse(function(n){
    if(!n.isMesh||!n.material)return;
    (Array.isArray(n.material)?n.material:[n.material]).forEach(function(m){
      if(seen.indexOf(m)>=0)return;seen.push(m);
      var u=patchMaterial(m);if(u)undo.push(u);
    });
  });
}

function createLayer(opts){
  try{return buildLayer(opts||{});}catch(e){warn(e);return null;}
}
function buildLayer(o){
  var T=o.THREE||global.THREE,scene=o.scene,cam=o.camera;
  if(!T||!scene||!cam||typeof document==='undefined')return null;
  var low=o.quality==='low',NP=low?64:104,NQ=NP+14,NB=10,ROWS=low?18:26,HN=14;
  var qBase=low?0.6:1,q=qBase,avg=0.016;
  var inten=clamp(o.intensity==null?1:o.intensity,0.4,1.3),groundY=o.groundY||0;
  var group=new T.Group();group.name='ThanatosFX';
  var trash=[],undo=[];
  function col(h){
    var v=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
    if(o.linear)v=v.map(function(x){return Math.pow(x,2.2);});
    return new T.Vector3(v[0],v[1],v[2]);
  }
  var U={uTime:{value:0},uDeep:{value:col(THANATOS_MOVEMENT.colorDeep)},uMain:{value:col(THANATOS_MOVEMENT.color)},uLight:{value:col(THANATOS_MOVEMENT.colorLight)}};
  function mat(vs,fs,extra){
    var u={uTime:U.uTime,uDeep:U.uDeep,uMain:U.uMain,uLight:U.uLight};
    for(var k in extra)u[k]=extra[k];
    var m=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:FS_HEAD+fs,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,blending:T.NormalBlending,premultipliedAlpha:true});
    m.forceSinglePass=true;trash.push(m);return m;
  }
  function quadGeo(Cls){
    var g=new Cls();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array([-0.5,-0.5,0,0.5,-0.5,0,0.5,0.5,0,-0.5,0.5,0]),3));
    g.setIndex([0,1,2,0,2,3]);trash.push(g);return g;
  }
  function dyn(a){if(a.setUsage&&T.DynamicDrawUsage)a.setUsage(T.DynamicDrawUsage);return a;}
  function inst(g,name,size,n){var a=dyn(new T.InstancedBufferAttribute(new Float32Array(n*size),size));g.setAttribute(name,a);return a;}
  function setCount(g,n){g.instanceCount=n;g.maxInstancedCount=n;}
  function mesh(g,m,order){var x=new T.Mesh(g,m);x.frustumCulled=false;x.renderOrder=order;x.visible=false;x.castShadow=false;x.receiveShadow=false;group.add(x);return x;}

  var tex=new T.CanvasTexture(getAtlas());
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;trash.push(tex);

  var gQ=quadGeo(T.InstancedBufferGeometry),aPos=inst(gQ,'iPos',3,NQ),aA=inst(gQ,'iA',4,NQ),aB=inst(gQ,'iB',4,NQ);
  var mQ=mesh(gQ,mat(VS_QUAD,FS_QUAD,{uMap:{value:tex}}),6);
  var gB=quadGeo(T.InstancedBufferGeometry),aS=inst(gB,'bS',3,NB),aE=inst(gB,'bE',3,NB),aP=inst(gB,'bP',4,NB);
  var mB=mesh(gB,mat(VS_BEAM,FS_BEAM),4);
  var gS=quadGeo(T.BufferGeometry);
  var portals=[0,1].map(function(i){
    return {mesh:mesh(gS,mat(VS_SHAPE,FS_PORTAL,{uSeed:{value:i*2.7}}),2),o:0,hold:0,x:0,y:0,z:0,w:1.5,h:2.5};
  });
  var arcs=[0,1].map(function(){
    var f={value:0},a={value:1};
    return {mesh:mesh(gS,mat(VS_SHAPE,FS_CRESCENT,{uFade:f,uAlpha:a}),5),f:f,a:a,on:0,t:0,max:1,x:0,y:0,z:0,vx:0,size:1,asp:1,rot:0,ds:1,follow:0};
  });
  var orbMesh=mesh(gS,mat(VS_SHAPE,FS_ORB),3);
  var orb={s:0,x:0,y:0,z:0,r:0,t:0,ext:0};
  var proj={on:0,ext:0,x:0,y:0,z:0,d:1,t:0};

  /* rastro da foice */
  var gT=new T.BufferGeometry(),tPos=dyn(new T.BufferAttribute(new Float32Array(ROWS*6),3)),tUV=dyn(new T.BufferAttribute(new Float32Array(ROWS*4),2)),tIdx=[];
  for(var ti=0;ti<ROWS-1;ti++){var tb=ti*2;tIdx.push(tb,tb+1,tb+2,tb+1,tb+3,tb+2);}
  gT.setAttribute('position',tPos);gT.setAttribute('aT',tUV);gT.setIndex(tIdx);trash.push(gT);
  var uPow={value:1},mT=mesh(gT,mat(VS_TRAIL,FS_TRAIL,{uPow:uPow}),5);
  var hist=new Float32Array(HN*7),hn=0,trailOn=false,trailW=0.13,trailPow=1,trailLife=0.16;

  /* partículas em arrays fixos */
  function fa(){return new Float32Array(NP);}
  var pL=fa(),pM=fa(),pX=fa(),pY=fa(),pZ=fa(),vX=fa(),vY=fa(),vZ=fa(),s0=fa(),s1=fa(),pR=fa(),pW=fa(),pC=fa(),pT=fa(),pAl=fa(),pSt=fa(),pFl=fa(),pAg=fa(),pBh=fa(),pAn=fa(),pDr=fa(),pGr=fa(),oA=fa(),oR=fa(),oH=fa(),oW=fa(),oV=fa();
  var head=0,nq=0,nb=0;

  var An=new Float32Array(27),acc={},camQ=new T.Quaternion(),rotQ=new T.Quaternion(),zAx=new T.Vector3(0,0,1);
  var time=0,sx=0,sy=0,sz=0,f=1,ds=1,rx=1,rz=0,bx=0,bz=-1,hasBlade=false;
  var cur='',curPh='',pu=-1,cu=0,exMask=0,bigDone=false,startX=0,startZ=0,stepT=0,hitT=0,lastState='';
  var pose=blankPose(),target=blankPose();

  function setA(i,x,y,z){i*=3;An[i]=x;An[i+1]=y;An[i+2]=z;}
  function ax(i){return An[i*3];}function ay(i){return An[i*3+1];}function az(i){return An[i*3+2];}
  function cross(th){return pu<th&&cu>=th;}
  function due(k,rate,dt){acc[k]=(acc[k]||0)+rate*q*dt;if(acc[k]<1)return 0;var n=Math.floor(acc[k]);acc[k]-=n;return n>4?4:n;}
  function many(n){return Math.max(1,Math.round(n*q));}

  function quad(cell,x,y,z,size,rot,tint,al,st,flat,er){
    if(nq>=NQ||al<=0.004||size<=0.004)return;
    var i=nq++,a=i*3,b=i*4;
    aPos.array[a]=x;aPos.array[a+1]=y;aPos.array[a+2]=z;
    aA.array[b]=size;aA.array[b+1]=rot;aA.array[b+2]=cell;aA.array[b+3]=Math.min(1,al*inten);
    aB.array[b]=tint;aB.array[b+1]=flat;aB.array[b+2]=st;aB.array[b+3]=er;
  }
  function beam(x0,y0,z0,x1,y1,z1,w,al,seed,grow){
    if(nb>=NB||al<=0.01||w<=0.005||grow<=0)return;
    var i=nb++,a=i*3,b=i*4;
    aS.array[a]=x0;aS.array[a+1]=y0;aS.array[a+2]=z0;aE.array[a]=x1;aE.array[a+1]=y1;aE.array[a+2]=z1;
    aP.array[b]=w;aP.array[b+1]=Math.min(1,al*inten);aP.array[b+2]=seed;aP.array[b+3]=Math.min(1,grow);
  }
  function emit(cell,x,y,z,vx,vy,vz,life,a,b,tint,al,st){
    var i=head,n=0;
    while(n<NP&&pL[i]>0){i=(i+1)%NP;n++;}
    head=(i+1)%NP;
    pL[i]=pM[i]=life;pX[i]=x;pY[i]=y;pZ[i]=z;vX[i]=vx;vY[i]=vy;vZ[i]=vz;s0[i]=a;s1[i]=b;
    pC[i]=cell;pT[i]=tint;pAl[i]=al;pSt[i]=st;pFl[i]=0;pBh[i]=0;pAn[i]=0;pDr[i]=2;pGr[i]=0;pW[i]=0;
    pAg[i]=(cell===C_SOUL||cell===C_SOULB||cell===C_SPARK)?1:0;
    pR[i]=cell===C_SKULL?rr(-0.15,0.15):pAg[i]?0:rr(0,TAU);
    return i;
  }
  function soul(x,y,z,vx,vy,vz,life,size){
    var i=emit(Math.random()<0.5?C_SOUL:C_SOULB,x,y,z,vx,vy,vz,life,size,size*0.72,1,0.96,1.4);pGr[i]=0.9;return i;
  }
  function homeSoul(x,y,z,an,life,size){
    var i=soul(x,y,z,rr(-1.6,1.6),rr(0.4,2.2),rr(-0.8,0.8),life,size);pBh[i]=1;pAn[i]=an;return i;
  }
  function homeSpark(an,rad){
    var a=rr(0,TAU),i=emit(C_SPARK,ax(an)+rx*Math.cos(a)*rad,ay(an)+Math.sin(a)*rad,az(an)+rz*Math.cos(a)*rad,0,0,0,rr(0.18,0.30),0.16,0.07,1,0.95,1.9);
    pBh[i]=1;pAn[i]=an;return i;
  }
  function orbitSoul(an,rad,h,w,life,size,vr){
    var i=soul(ax(an),ay(an)+h,az(an),0,0,0,life,size);
    pBh[i]=2;pAn[i]=an;oA[i]=rr(0,TAU);oR[i]=rad;oH[i]=h;oW[i]=w;oV[i]=vr||0;
    pX[i]=ax(an)+Math.cos(oA[i])*rad;pZ[i]=az(an)+Math.sin(oA[i])*rad;return i;
  }
  function puff(x,y,z,vx,vy,size,life,al){
    var i=emit(C_PUFF,x,y,z,vx,vy,rr(-0.2,0.2),life,size,size*1.7,1,al,1);pW[i]=rr(-1.2,1.2);return i;
  }
  function decal(cell,x,z,a,b,life,tint,al){
    var i=emit(cell,x,groundY+0.02,z,0,0,0,life,a,b,tint,al,1);pFl[i]=1;return i;
  }
  function burst(x,y,z,p){
    var i,n;
    emit(C_BURST,x,y,z,0,0,0,0.11+0.07*p,0.32+0.42*p,0.50+0.62*p,1,1,1);
    emit(C_RING,x,y,z,0,0,0,0.16+0.08*p,0.18,0.55+0.75*p,1,0.95,1);
    for(n=many(3+6*p);n>0;n--){
      var a=rr(-1.1,1.1),v=rr(3,5.5)*(0.6+0.6*p);
      i=emit(C_SPARK,x,y,z,Math.cos(a)*v*f,Math.sin(a)*v,rr(-0.8,0.8),rr(0.14,0.26),0.16+0.10*p,0.05,1,1,2.4);pDr[i]=5;
    }
    for(n=many(1+3*p);n>0;n--)soul(x,y,z,f*rr(0.3,2.4),rr(0.4,2.2),rr(-0.5,0.5),rr(0.35,0.55),0.18+0.10*p);
  }
  function explosion(x,z,skull){
    var y=groundY+1.05,i,n;
    emit(C_BURST,x+bx*0.5,y,z+bz*0.5,0,0,0,0.26,1.5,3.1,1,1,1);
    emit(C_RING,x+bx*0.4,y,z+bz*0.4,0,0,0,0.34,0.6,3.9,1,1,1);
    decal(C_RING,x,z,0.8,5.4,0.45,1,0.95);decal(C_CRACK,x,z,2.6,2.9,1.1,1,1);
    if(skull){i=emit(C_SKULL,x+bx*0.7,y+0.55,z+bz*0.7,0,0.7,0,0.42,1.3,2.1,1,1,1);pR[i]=0;}
    for(n=many(8);n>0;n--)puff(x+rr(-0.7,0.7),groundY+rr(0.1,0.5),z+rr(-0.4,0.4),rr(-2.4,2.4),rr(0.4,1.6),0.55,rr(0.45,0.8),0.6);
    for(n=many(16);n>0;n--){var a=rr(0,TAU);soul(x,y,z,Math.cos(a)*rr(1.8,5),Math.sin(a)*rr(1.2,3.4)+0.8,rr(-1.2,1.2),rr(0.6,1.05),rr(0.24,0.40));}
    for(n=many(10);n>0;n--){var b=rr(0,TAU);i=emit(C_SPARK,x,y,z,Math.cos(b)*8,Math.sin(b)*6,0,rr(0.2,0.34),0.34,0.08,1,1,2.8);pDr[i]=4;}
  }

  function place(i,x,y,z){
    var p=portals[i];p.x=x+bx*0.42;p.y=y+1.05;p.z=z+bz*0.42;setA(A_PA+i,p.x,p.y,p.z);
  }
  function keep(i){portals[i].hold=0.07;}
  function showArc(i,x,y,z,vx,size,asp,rot,life,follow){
    var a=arcs[i];a.on=1;a.t=0;a.max=life;a.x=x;a.y=y;a.z=z;a.vx=vx;a.size=size;a.asp=asp;a.rot=rot;a.ds=ds;a.follow=follow;
  }

  function begin(m,c){
    startX=sx;startZ=sz;exMask=0;bigDone=false;stepT=0;
    if(m==='dash'||m==='phantom'){
      hn=0;place(0,sx,sy,sz);keep(0);
      for(var n=many(m==='dash'?4:7);n>0;n--)homeSoul(sx+rr(-0.8,0.8),sy+rr(0.3,1.4),sz+rr(-0.3,0.3),A_PA,rr(0.16,0.30),0.24);
    }
    if(m==='entrance'){portals[0].w=1.9;portals[0].h=2.7;place(0,sx,sy,sz);}
    else{portals[0].w=1.5;portals[0].h=2.5;}
    if(m==='sepulcher'){orb.s=1;orb.r=0;orb.t=0;orb.ext=0;}
  }
  function finish(m){
    if(m==='dash'){
      place(1,sx,sy,sz);keep(1);
      var d=sx>=startX?1:-1;
      for(var n=many(5);n>0;n--)soul(sx-d*0.2,sy+rr(0.3,1.35),sz,d*rr(0.6,2.6),rr(0.1,1.1),rr(-0.4,0.4),rr(0.26,0.42),0.22);
    }
    if(m==='entrance'||m==='phantom'){portals[0].hold=0;portals[1].hold=0;}
  }

  function drive(m,u,ph,dt,c){
    var B=THANATOS_BASICS[m]||THANATOS_SPECIALS[m],n,i,k,a,x,y;
    var hb=m==='kick'?A_HR:A_BLADE;
    if(B&&m!=='execution'){
      var st=m==='phantom'?B.spawnU+0.02:B.a0-0.10;
      if(u>=st&&u<=B.a1+0.04){
        trailOn=true;trailW=B.trailW;trailPow=0.66+0.34*B.power;trailLife=0.10+0.09*B.power;
        if(u>=B.a0){n=due('cut',14+22*B.power,dt);while(n-->0)soul(ax(hb),ay(hb),az(hb),-f*rr(-0.4,1.3),rr(0.1,1.3),rr(-0.3,0.3),rr(0.24,0.42),0.13+0.10*B.power);}
      }
    }
    switch(m){
    case 'heavy':
      if(u>0.12&&u<0.46){n=due('chg',22,dt);while(n-->0)homeSpark(A_BLADE,0.55);k=(u-0.12)/0.34;quad(C_GLOW,ax(6),ay(6),az(6),0.25+0.5*k,0,0.55,0.55*k,1,0,0);}
      if(cross(0.62)){
        showArc(1,sx+f*0.50,sy+0.72,sz,f*2.4,1.35,0.6,0,0.22,0);
        if(sy<groundY+0.25){
          decal(C_CRACK,sx+f*0.95,sz,1.25,1.45,0.75,1,1);
          for(n=many(5);n>0;n--)puff(sx+f*rr(0.6,1.25),groundY+0.12,sz+rr(-0.3,0.3),f*rr(0.6,2.2),rr(0.3,1.1),0.32,rr(0.3,0.5),0.62);
        }
      }
      break;
    case 'low':
      if(u>=B.a0&&u<=B.a1){n=due('low',42,dt);while(n-->0){puff(ax(6)+rr(-0.15,0.15),groundY+0.08,az(6),f*rr(0.2,1.1),rr(0.3,0.9),0.20,rr(0.24,0.4),0.6);if(Math.random()<0.45)soul(ax(6),groundY+0.12,az(6),f*rr(-0.3,0.6),rr(1,2),0,rr(0.3,0.45),0.18);}}
      break;
    case 'air':
      if(cross(0.44))showArc(1,f*0.42,0.85,0,0,1.5,0.78,-0.75*ds,0.20,1);
      break;
    case 'soulReap':
      if(u>0.06&&u<0.52){
        k=(u-0.06)/0.46;n=due('chg',18+26*k,dt);while(n-->0)homeSpark(A_BLADE,0.65);
        quad(C_GLOW,ax(6),ay(6),az(6),0.30+0.85*k,0,0.52,0.65*k,1,0,0);
        quad(C_SWIRL,ax(6),ay(6),az(6),0.25+0.60*k,-time*11*ds,1,0.9*k,1,0,0);
      }
      if(cross(0.52)&&c.projectile===undefined){proj.on=1;proj.ext=0;proj.x=sx+f*0.8;proj.y=sy+1.05;proj.z=sz;proj.d=f;proj.t=0;}
      break;
    case 'execution':
      x=clamp((ax(A_FOE)-sx)*f,0.6,B.reach);setA(A_EXEC,sx+f*x,ay(A_FOE),az(A_FOE));
      if(u<0.42){k=clamp(u/0.36,0,1);quad(C_GLOW,ax(7),ay(7),az(7),0.2+0.5*k,0,0.55,0.6*k,1,0,0);n=due('chg',20,dt);while(n-->0)homeSpark(A_HL,0.5);}
      if(u>=0.40){
        k=clamp((u-0.40)/0.40,0,1);
        var fade=u>0.80?1-clamp((u-0.80)/0.12,0,1):1,R=1.32-0.46*smooth(k),ex=ax(5),ey=ay(5),ez=az(5);
        quad(C_SWIRL,ex,groundY+0.025,ez,(3.0-0.9*k)*smooth(k*6),-time*7,1,0.95*fade,1,1,0);
        if(u>=B.spawnU)beam(ax(7),ay(7),az(7),ex,ey,ez,B.beamR*fade,u<0.70?0.95:0.95*(1-clamp((u-0.70)/0.1,0,1)),9,(u-B.spawnU)/0.06);
        for(i=0;i<7;i++){
          a=i*0.8976+time*0.8;var b=a+2.35,dep=(i%2?0.42:-0.30);
          beam(ex+rx*Math.cos(a)*R+bx*dep,Math.max(groundY+0.05,ey+Math.sin(a)*R*0.92),ez+rz*Math.cos(a)*R+bz*dep,
               ex+rx*Math.cos(b)*R+bx*dep,Math.max(groundY+0.05,ey+Math.sin(b)*R*0.92),ez+rz*Math.cos(b)*R+bz*dep,
               (i%2?0.22:0.15)*(0.4+0.6*fade),fade,i,(k-i*0.05)/0.16);
        }
        if(u<0.82){n=due('web',16,dt);while(n-->0)orbitSoul(A_EXEC,rr(0.25,0.5),rr(-0.8,0.35),rr(7,10),rr(0.35,0.55),0.22,1.6);}
      }
      break;
    case 'phantom':
      if(u<0.30){keep(0);n=due('pin',20,dt);while(n-->0)homeSoul(startX+rr(-0.9,0.9),sy+rr(0.2,1.5),startZ,A_PA,rr(0.16,0.26),0.22);}
      if(u>=0.40&&u<0.50){place(1,sx,sy,sz);keep(1);}
      else if(u>=0.50&&u<0.66)keep(1);
      if(cross(0.40)){hn=0;for(n=many(7);n>0;n--)soul(sx,sy+rr(0.4,1.4),sz,f*rr(0.4,2.8),rr(0,1.3),rr(-0.4,0.4),rr(0.3,0.5),0.25);}
      break;
    case 'dash':
      if(u<0.4)keep(0);
      if(u>=0.45){place(1,sx,sy,sz);keep(1);}
      break;
    case 'grab':
      if(u>0.08&&u<0.30){n=due('hook',26,dt);while(n-->0){i=emit(C_SPARK,ax(1),ay(1)+0.32,az(1),rr(-2.4,2.4),rr(0,2.4),rr(-0.5,0.5),rr(0.12,0.22),0.17,0.05,1,1,2.2);pDr[i]=4;}}
      if(cross(0.16))emit(C_RING,ax(1),ay(1)+0.32,az(1),0,0,0,0.18,0.15,0.62,1,0.95,1);
      if(u>0.30&&u<0.80){
        k=0.5+0.5*Math.sin(time*16);
        quad(C_GLOW,ax(7)+bx*0.12,ay(7),az(7)+bz*0.12,0.42+0.10*k,0,0.60,0.6,1,0,0);
        n=due('drain',24,dt);while(n-->0)homeSoul(ax(1)+rr(-0.12,0.12),ay(1)+rr(-0.35,0.3),az(1),Math.random()<0.6?A_SELF:A_HL,rr(0.28,0.44),rr(0.17,0.26));
      }
      if(cross(THANATOS_MOVEMENT.grab.drainAt/THANATOS_MOVEMENT.grab.duration)){
        for(n=0;n<3;n++)homeSoul(ax(1),ay(1)+0.1*n,az(1),A_SELF,0.42+0.08*n,0.46);
        emit(C_RING,ax(0)+bx*0.3,ay(0),az(0)+bz*0.3,0,0,0,0.42,1.5,0.35,1,0.95,1);
      }
      if(u>0.79&&u<0.91){trailOn=true;trailW=0.15;trailPow=1;trailLife=0.19;}
      if(cross(THANATOS_MOVEMENT.grab.throwAt/THANATOS_MOVEMENT.grab.duration))burst(ax(1),ay(1),az(1),0.9);
      if(u>0.83){n=due('thr',20,dt);while(n-->0)soul(ax(1),ay(1)+rr(-0.4,0.3),az(1),-f*rr(0,0.8),rr(0.2,1),0,rr(0.3,0.5),0.22);}
      break;
    case 'grabWhiff':
      if(u>0.18&&u<0.56){trailOn=true;trailW=0.12;trailPow=0.75;trailLife=0.14;}
      break;
    case 'entrance':
      var t=u*THANATOS_MOVEMENT.entrance.duration,W0=THANATOS_MOVEMENT.entrance.walkStart,W1=W0+THANATOS_MOVEMENT.entrance.walkDur;
      if(t<2.25){
        keep(0);var p=portals[0];
        n=due('rim',11,dt);
        while(n-->0){a=rr(0,TAU);x=Math.cos(a)*p.w*0.42*p.o;y=Math.sin(a)*p.h*0.42*p.o;soul(p.x+rx*x,p.y+y,p.z+rz*x,rx*-Math.sin(a)*1.5,Math.cos(a)*1.5,rz*-Math.sin(a)*1.5,rr(0.45,0.8),rr(0.20,0.30));}
      }
      for(i=0;i<6;i++)if(cross((W0+0.10+i*0.16)/3.6))orbitSoul(A_SELF,rr(0.55,0.75),-0.75+i*0.17,(i%2?-1:1)*rr(2.2,3.0),3.05-t+0.15,0.25,0);
      if(t>W0&&t<W1){stepT+=dt;if(stepT>0.42){stepT=0;for(n=many(2);n>0;n--)puff(sx+rr(-0.2,0.2),groundY+0.08,sz+rr(-0.1,0.1),rr(-0.5,0.5),0.3,0.24,0.42,0.5);}}
      if(cross(THANATOS_MOVEMENT.entrance.guardAt/THANATOS_MOVEMENT.entrance.duration)){
        decal(C_RING,sx,sz,0.5,2.5,0.42,1,0.9);
        for(n=many(6);n>0;n--){a=rr(0,TAU);soul(sx+Math.cos(a)*0.3,sy+rr(0.1,0.7),sz,Math.cos(a)*2,rr(0.5,1.4),Math.sin(a)*1.2,rr(0.4,0.6),0.24);}
        emit(C_BURST,ax(6),ay(6),az(6),0,0,0,0.14,0.18,0.42,1,1,1);
      }
      break;
    case 'sepulcher':
      if(orb.s===1){
        n=due('orbin',24,dt);
        while(n-->0){a=rr(0,TAU);homeSoul(orb.x+rx*Math.cos(a)*1.7,Math.max(groundY+0.1,orb.y+Math.sin(a)*1.3),orb.z+rz*Math.cos(a)*1.7,A_ORB,rr(0.3,0.5),rr(0.2,0.32));}
        quad(C_SWIRL,orb.x,groundY+0.025,orb.z,orb.r*3.2,-time*5,1,0.85,1,1,0);
        quad(C_GLOW,ax(7),ay(7),az(7),0.42,0,0.6,0.55,1,0,0);quad(C_GLOW,ax(8),ay(8),az(8),0.42,0,0.6,0.55,1,0,0);
      }
      break;
    case 'extinction':
      if(ph==='recover'||ph==='dash')break;
      k=clamp(u/0.12,0,1)*(1-clamp((u-0.85)/0.1,0,1));
      quad(C_SWIRL,ax(7),ay(7),az(7),0.75*k,-time*9*ds,1,0.95*k,1,0,0);
      quad(C_GLOW,ax(7)+bx*0.1,ay(7),az(7)+bz*0.1,0.8*k,0,0.5,0.55*k,1,0,0);
      var mid=(sx+ax(1))*0.5,lo=c.arena&&c.arena.minX!=null?c.arena.minX:mid-5,hi=c.arena&&c.arena.maxX!=null?c.arena.maxX:mid+5;
      for(i=0;i<7;i++){
        var s=0.14+i*0.09;k=(u-s)/0.26;if(k<=0||k>=1)continue;
        var last=i===6,fr=(i+0.5)/6;if(f<0)fr=1-fr;
        x=last?ax(1):lo+(hi-lo)*fr+f*(k-0.5)*1.5;
        var dz=last?0.35:(i%2?0.65:-0.20),zz=az(1)+bz*dz,xx=x+bx*dz,tx=xx-f*1.3,ty=groundY+6.4,w=(last?1.15:0.72)*Math.sqrt(Math.sin(Math.PI*k));
        beam(tx,ty,zz,xx,groundY+0.02,zz,w,1,i,k*4.5);
        if(!(exMask&(1<<i))){
          exMask|=1<<i;
          for(n=0;n<3;n++){var q0=0.30+n*0.26,j=emit(C_SKULL,tx+(xx-tx)*q0,ty+(groundY-ty)*q0,zz-bz*0.12,(xx-tx)*0.35+(last?0:f*2.4),-2.3,0,0.56,last?0.72:0.52,last?0.80:0.60,1,1,1);pDr[j]=0;pR[j]=0;}
        }
        if(!(exMask&(1<<(i+8)))&&k>0.24){
          exMask|=1<<(i+8);decal(C_CRACK,xx,zz,1.3,1.6,0.8,1,1);
          for(n=many(3);n>0;n--)puff(xx+rr(-0.3,0.3),groundY+0.12,zz,rr(-1.6,1.6),rr(0.4,1.2),0.4,rr(0.35,0.55),0.6);
        }
      }
      if(u<0.92){n=due('ext',15,dt);while(n-->0)soul(rr(lo,hi),groundY+rr(0.2,2.6),az(1)+bz*rr(0.2,1.1),f*rr(0.8,2.6),rr(0.4,1.6),0,rr(0.6,0.95),rr(0.22,0.34));}
      break;
    }
  }

  function ambient(m,u,dt,c){
    var gone=c.hidden===true||m==='dash'||(m==='phantom'&&u>0.22&&u<0.40);
    if(gone)return;
    var ko=c.state==='ko'?0.45:1,up=clamp(1-(sy-groundY)/2.2,0,1),n;
    quad(C_GLOW,sx,groundY+0.012,sz,1.35,0,0,0.42*up*ko,0.75,1,0);
    quad(C_GLOW,sx+bx*0.55,sy+0.98,sz+bz*0.55,1.65,0,0.40,0.42*ko,1.45,0,0);
    n=due('body',5*ko,dt);while(n-->0)puff(sx+rr(-0.22,0.22)+bx*0.22,sy+rr(0.15,1.25),sz+bz*0.22,-f*rr(0,0.3),rr(0.25,0.6),0.20,rr(0.6,0.95),0.34);
    if(hasBlade){n=due('scy',3.5*ko,dt);while(n-->0)puff(ax(6)+rr(-0.08,0.08),ay(6),az(6)+bz*0.05,-f*0.15,rr(0.15,0.4),0.13,rr(0.45,0.7),0.42);}
    if(!m&&ko===1){n=due('idle',0.9,dt);while(n-->0)orbitSoul(A_SELF,rr(0.45,0.62),rr(-0.8,0.05),rr(1.6,2.4)*(Math.random()<0.5?-1:1),rr(1.3,1.9),0.17,0.03);}
  }

  function catmull(a,b,c,d,t){return 0.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);}
  function stepTrail(m,dt){
    var i,k,T0=trailLife;
    for(i=0;i<hn;i++)hist[i*7+6]+=dt;
    while(hn>1&&hist[(hn-2)*7+6]>T0)hn--;
    if(hn===1&&hist[6]>T0)hn=0;
    if(trailOn&&hasBlade&&dt>0){
      var kick=m==='kick',id=kick?A_HR:A_BLADE,x=ax(id),y=ay(id),z=az(id),hx=ax(8)-x,hy=ay(8)-y,hz=az(8)-z,L=Math.sqrt(hx*hx+hy*hy+hz*hz)||1,W=Math.min(trailW*3.2,L*0.6);
      if(kick){hx=0;hy=-1;hz=0;L=1;W=0.24;}
      if(hn>0){var jx=x-hist[0],jy=y-hist[1],jz=z-hist[2];if(jx*jx+jy*jy+jz*jz>5.8)hn=0;}
      if(hn>0)hist.copyWithin(7,0,Math.min(hn,HN-1)*7);
      hist[0]=x;hist[1]=y;hist[2]=z;hist[3]=x+hx/L*W;hist[4]=y+hy/L*W;hist[5]=z+hz/L*W;hist[6]=0;
      if(hn<HN)hn++;
    }
    mT.visible=hn>1;if(hn<2)return;
    uPow.value=Math.min(1,trailPow*inten);
    for(i=0;i<ROWS;i++){
      var t=i/(ROWS-1)*(hn-1),b=Math.min(hn-2,Math.floor(t)),fr=t-b,a=Math.max(0,b-1),c=b+1,d=Math.min(hn-1,b+2);
      for(k=0;k<6;k++){tPos.array[i*6+k]=catmull(hist[a*7+k],hist[b*7+k],hist[c*7+k],hist[d*7+k],fr);}
      var age=Math.min(1,(hist[b*7+6]+(hist[c*7+6]-hist[b*7+6])*fr)/T0);
      tUV.array[i*4]=age;tUV.array[i*4+1]=1;tUV.array[i*4+2]=age;tUV.array[i*4+3]=0;
    }
    tPos.needsUpdate=true;tUV.needsUpdate=true;
  }
  function stepPortals(dt){
    for(var i=0;i<2;i++){
      var p=portals[i],open=p.hold>0;p.hold-=dt;
      p.o+=((open?1:0)-p.o)*Math.min(1,dt*(open?(cur==='entrance'?9:30):11));
      p.mesh.visible=p.o>0.03;if(!p.mesh.visible)continue;
      var pul=1+0.025*Math.sin(time*9+i);
      p.mesh.position.set(p.x,p.y,p.z);p.mesh.quaternion.copy(camQ);p.mesh.scale.set(p.w*p.o*pul,p.h*(0.35+0.65*p.o)*p.o/pul,1);
    }
  }
  function drawArc(a,x,y,z){
    a.mesh.visible=true;a.mesh.position.set(x,y,z);
    a.mesh.quaternion.copy(camQ).multiply(rotQ.setFromAxisAngle(zAx,a.rot));
    a.mesh.scale.set(a.size*a.asp*a.ds,a.size,1);
  }
  function stepArc(dt){
    var a=arcs[1];if(!a.on){a.mesh.visible=false;return;}
    a.t+=dt;var k=a.t/a.max;if(k>=1){a.on=0;a.mesh.visible=false;return;}
    a.x+=a.vx*dt;a.f.value=smooth((k-0.35)/0.65);a.a.value=Math.min(1,inten);
    drawArc(a,a.x+(a.follow?sx:0),a.y+(a.follow?sy:0),a.z+(a.follow?sz:0));
  }
  function stepProjectile(c,dt){
    var p=c.projectile,a=arcs[0],n;
    if(p){
      if(!proj.on){proj.on=1;proj.t=0;proj.d=f;}
      else if(Math.abs(p.x-proj.x)>0.001)proj.d=p.x>proj.x?1:-1;
      proj.ext=1;proj.x=p.x;proj.y=p.y;proj.z=p.z||0;
    }else if(proj.on){
      proj.x+=proj.d*8.5*dt;
      if(proj.ext||proj.t>1.3){
        proj.on=0;proj.ext=0;
        for(n=many(5);n>0;n--)soul(proj.x,proj.y+rr(-0.4,0.4),proj.z,proj.d*rr(0.2,1.8),rr(0.2,1.6),0,rr(0.35,0.55),0.24);
      }
    }
    if(!proj.on){a.mesh.visible=false;return;}
    proj.t+=dt;
    a.ds=proj.d*(rx>=0?1:-1);a.size=1.55*(0.55+0.45*smooth(proj.t/0.12))*(1+0.03*Math.sin(time*24));a.asp=0.72;a.rot=0;a.f.value=0;a.a.value=Math.min(1,inten);
    drawArc(a,proj.x,proj.y,proj.z);
    n=due('wake',34,dt);
    while(n-->0){
      soul(proj.x-proj.d*0.25,proj.y+rr(-0.6,0.6),proj.z+rr(-0.15,0.15),proj.d*rr(1.2,3.6),rr(-0.2,0.7),0,rr(0.28,0.48),rr(0.18,0.28));
      if(Math.random()<0.3)puff(proj.x-proj.d*0.3,groundY+0.1,proj.z,proj.d*0.8,0.4,0.22,0.36,0.5);
    }
  }
  function stepOrb(m,u,ph,c,dt){
    var g=c.orb,n;
    if(orb.s===0){
      if(!g){orbMesh.visible=false;return;}
      orb.s=2;orb.r=0.3;orb.t=0;
    }
    orb.t+=dt;
    if(g){orb.s=2;orb.ext=1;orb.x=g.x;orb.y=g.y;orb.z=g.z||0;}
    else if(orb.s===1){
      orb.x=(ax(7)+ax(8))*0.5+f*(orb.r+0.12);orb.y=Math.max(groundY+orb.r+0.1,(ay(7)+ay(8))*0.5+0.05);orb.z=(az(7)+az(8))*0.5;
      if(m!=='sepulcher')orb.s=0;
      else if(g===undefined&&(ph==='recover'||(ph==='cine'&&u>=0.45)))orb.s=2;
    }else if(orb.ext||orb.t>6){
      orb.s=0;for(n=many(8);n>0;n--)soul(orb.x,orb.y,orb.z,rr(-2,2),rr(-0.5,2),rr(-0.6,0.6),rr(0.4,0.6),0.28);
    }else{
      var dx=ax(1)-orb.x,dy=ay(1)-orb.y,dz=az(1)-orb.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1,mv=Math.min(d,5.5*dt);
      orb.x+=dx/d*mv;orb.y+=dy/d*mv;orb.z+=dz/d*mv;
    }
    if(orb.s===0){orb.ext=0;orbMesh.visible=false;return;}
    orb.r+=(0.75-orb.r)*Math.min(1,dt*2.2);
    setA(A_ORB,orb.x,orb.y,orb.z);
    var S=orb.r*2/0.9*(1+0.03*Math.sin(time*13));
    orbMesh.visible=true;orbMesh.position.set(orb.x,orb.y,orb.z);orbMesh.quaternion.copy(camQ);orbMesh.scale.set(S,S,1);
    n=due('orbit',7,dt);while(n-->0)orbitSoul(A_ORB,orb.r*rr(0.95,1.2),rr(-0.5,0.5)*orb.r,rr(4,6.5),rr(0.5,0.8),0.26,0);
    if(orb.s===2){
      n=due('otail',24,dt);while(n-->0)soul(orb.x+rr(-0.4,0.4)*orb.r,orb.y+rr(-0.7,0.7)*orb.r,orb.z+bz*0.2,rr(-0.5,0.5),rr(0,0.8),0,rr(0.4,0.65),rr(0.22,0.34));
      quad(C_GLOW,orb.x,groundY+0.02,orb.z,orb.r*2.6,0,0.25,0.5,0.8,1,0);
    }
  }
  function stepParticles(dt){
    for(var i=0;i<NP;i++){
      if(pL[i]<=0)continue;
      pL[i]-=dt;if(pL[i]<=0){pL[i]=0;continue;}
      var k=1-pL[i]/pM[i],x=pX[i],y=pY[i],z=pZ[i],a=pAn[i]*3;
      if(pBh[i]===1){
        var dx=An[a]-x,dy=An[a+1]-y,dz=An[a+2]-z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);
        if(d<0.14){pL[i]=0;continue;}
        var sp=Math.max(2.2,d/Math.max(pL[i],0.03)*1.15),s=Math.min(1,dt*(4+k*22));
        vX[i]+=(dx/d*sp-vX[i])*s;vY[i]+=(dy/d*sp-vY[i])*s;vZ[i]+=(dz/d*sp-vZ[i])*s;
        x+=vX[i]*dt;y+=vY[i]*dt;z+=vZ[i]*dt;
      }else if(pBh[i]===2){
        oA[i]+=oW[i]*dt;oR[i]+=oV[i]*dt;
        x=An[a]+Math.cos(oA[i])*oR[i];z=An[a+2]+Math.sin(oA[i])*oR[i];y=An[a+1]+oH[i]+0.06*Math.sin(oA[i]*1.7);
      }else{
        var dr=Math.max(0,1-pDr[i]*dt);
        vX[i]*=dr;vY[i]=vY[i]*dr+pGr[i]*dt;vZ[i]*=dr;
        x+=vX[i]*dt;y+=vY[i]*dt;z+=vZ[i]*dt;
      }
      if(pAg[i]){
        var mx=(x-pX[i])*rx+(z-pZ[i])*rz,my=y-pY[i];
        if(mx*mx+my*my>1e-7)pR[i]=Math.atan2(-mx,my);
      }else pR[i]+=pW[i]*dt;
      pX[i]=x;pY[i]=y;pZ[i]=z;
      quad(pC[i],x,y,z,s0[i]+(s1[i]-s0[i])*(1-(1-k)*(1-k)),pR[i],pT[i],pAl[i]*Math.min(1,0.4+k*10),pSt[i],pFl[i],1.2*smooth((k-0.55)/0.45));
    }
  }

  /* respiro e peso: offsets pequenos, zerados durante os golpes */
  function stepPose(m,c,dt){
    var i,k=POSE_KEYS,st=c.state||'idle',b=Math.sin(time*1.9);
    for(i=0;i<k.length;i++)target[k[i]]=0;
    if(st!==lastState){if(st==='hit')hitT=0.22;lastState=st;}
    hitT=Math.max(0,hitT-dt);
    if(!m){
      if(st==='idle'){target.spinePitch=0.014*b;target.headPitch=-0.010*Math.sin(time*1.9-0.5);target.hipsY=0.004*b;target.armPL=0.012*Math.sin(time*1.9-0.4);target.armPR=0.010*Math.sin(time*1.9-0.7);target.abdL=-0.008*b;}
      else if(st==='walk'){target.spinePitch=0.022;target.headPitch=-0.020;target.hipsRoll=0.014*Math.sin(time*5.2);}
      else if(st==='run'){target.spinePitch=0.070;target.headPitch=-0.050;target.hipsY=-0.012;}
      else if(st==='jump'){var v=clamp((c.vy||0)/6,-1,1);target.spinePitch=-0.045*v;target.kneeL=0.06*(1-Math.abs(v));target.kneeR=target.kneeL;}
      else if(st==='block'){target.hipsY=-0.018;target.spinePitch=-0.025;target.headPitch=0.030;}
      if(hitT>0){var h=hitT/0.22;target.spinePitch-=0.07*h;target.headPitch-=0.09*h;target.hipsY-=0.02*h;}
    }
    var e=1-Math.exp(-dt*(m?22:11));
    for(i=0;i<k.length;i++)pose[k[i]]+=(target[k[i]]-pose[k[i]])*e;
  }

  function anchor(id,v,dx,dy){if(v)setA(id,v.x,v.y,v.z);else setA(id,sx+f*dx,sy+dy,sz);}
  function update(rawDt,c){
    c=c||{};
    var raw=rawDt>0?rawDt:0,dt=Math.min(raw,0.05);
    if(raw>0&&raw<0.25)avg+=(raw-avg)*0.03;
    if(avg>0.030)q=Math.max(qBase*0.45,q-dt*0.25);else if(avg<0.020)q=Math.min(qBase,q+dt*0.10);
    time=(time+dt)%628.3185;U.uTime.value=time;
    var e=cam.matrixWorld.elements,l=Math.sqrt(e[0]*e[0]+e[2]*e[2])||1;
    rx=e[0]/l;rz=e[2]/l;bx=-e[8];bz=-e[10];l=Math.sqrt(bx*bx+bz*bz);
    if(l<1e-4){bx=0;bz=-1;}else{bx/=l;bz/=l;}
    cam.getWorldQuaternion(camQ);
    var p=c.pos||{x:sx,y:sy,z:sz};
    sx=p.x;sy=p.y;sz=p.z||0;f=c.facing<0?-1:1;ds=f*(rx>=0?1:-1);
    setA(A_SELF,sx,sy+1.2,sz);
    if(c.foe)setA(A_FOE,c.foe.x,c.foe.y+1.15,c.foe.z||0);else setA(A_FOE,sx+f*1.3,sy+1.15,sz);
    hasBlade=!!c.blade;
    anchor(A_BLADE,c.blade,0.9,1.3);anchor(A_HL,c.handL,0.45,1.2);anchor(A_HR,c.handR,0.35,1.15);
    var m=c.move?(FX_ALIAS[c.move]||c.move):'',ph=c.phase||'cine',u=clamp(c.u||0,0,1);
    nq=0;nb=0;trailOn=false;cu=u;
    if(m!==cur||(ph===curPh&&u<pu-0.02)){
      if(cur)finish(cur);
      cur=m;curPh=ph;pu=-1;if(m)begin(m,c);
    }else if(ph!==curPh){curPh=ph;pu=-1;}
    ambient(m,u,dt,c);
    if(m)drive(m,u,ph,dt,c);
    pu=u;
    stepPose(m,c,dt);stepTrail(m,dt);stepPortals(dt);stepArc(dt);stepProjectile(c,dt);stepOrb(m,u,ph,c,dt);stepParticles(dt);
    mQ.visible=nq>0;setCount(gQ,nq);if(nq){aPos.needsUpdate=true;aA.needsUpdate=true;aB.needsUpdate=true;}
    mB.visible=nb>0;setCount(gB,nb);if(nb){aS.needsUpdate=true;aE.needsUpdate=true;aP.needsUpdate=true;}
  }
  function impact(ev){
    ev=ev||{};
    var m=ev.move?(FX_ALIAS[ev.move]||ev.move):cur,P=ev.pos,x=P?P.x:ax(1),y=P?P.y:ay(1),z=P?(P.z||0):az(1),n,i;
    var B=THANATOS_BASICS[m]||THANATOS_SPECIALS[m],p=B?B.power:0.8;
    if(m==='soulReap'){proj.on=0;proj.ext=0;}
    if(m==='sepulcher'){orb.s=0;orb.ext=0;orb.r=0;}
    if(ev.blocked){
      emit(C_BURST,x,y,z,0,0,0,0.10,0.20,0.38,0.62,1,1);
      for(n=many(4);n>0;n--){i=emit(C_SPARK,x,y,z,-f*rr(1,3),rr(-1,2.4),0,rr(0.12,0.2),0.13,0.04,0.8,1,2.2);pDr[i]=5;}
      return;
    }
    if((m==='sepulcher'||m==='extinction')&&!bigDone){bigDone=true;explosion(x,z,m==='extinction');}
    else burst(x,y,z,p);
    if(m==='soulReap')for(n=many(7);n>0;n--)soul(x,y+rr(-0.4,0.4),z,f*rr(-0.6,3),rr(0.2,2.4),rr(-0.5,0.5),rr(0.4,0.65),rr(0.22,0.32));
    if(m==='kick')emit(C_RING,x+f*0.15,y,z,f*2.2,0,0,0.20,0.25,0.95,1,1,1.25);
    if(m==='heavy'&&y<groundY+2.2)decal(C_RING,x,z,0.5,2.1,0.30,1,0.9);
    if(m==='low')for(n=many(3);n>0;n--)puff(x,groundY+0.1,z,f*rr(0.3,1.4),rr(0.3,0.9),0.26,0.36,0.6);
    /* Soul Harvest: só mostra o roubo; o valor continua sendo do jogo */
    var st=ev.stolen==null?4:ev.stolen;
    if(st>0){n=clamp(Math.ceil(st/2),1,3);while(n-->0)homeSoul(x,y+rr(-0.15,0.2),z,A_SELF,rr(0.32,0.50),0.23);}
  }
  function reset(){
    pL.fill(0);hn=0;nq=0;nb=0;cur='';curPh='';pu=-1;acc={};exMask=0;bigDone=false;hitT=0;lastState='';
    orb.s=0;orb.ext=0;orb.r=0;proj.on=0;proj.ext=0;arcs[1].on=0;
    portals.forEach(function(p){p.o=0;p.hold=0;});
    POSE_KEYS.forEach(function(k){pose[k]=0;});
    group.children.forEach(function(x){x.visible=false;});
  }
  function dispose(){
    if(!layer.active)return;
    layer.active=false;
    if(group.parent)group.parent.remove(group);
    trash.forEach(function(t){if(t&&t.dispose)t.dispose();});trash.length=0;
    undo.forEach(function(fn){try{fn();}catch(e){}});undo.length=0;
    POSE_KEYS.forEach(function(k){pose[k]=0;});
  }
  function guard(fn){
    return function(a,b){
      if(!layer.active)return;
      try{fn(a,b);}catch(e){warn(e);try{dispose();}catch(e2){}if(typeof o.onFail==='function')o.onFail(e);}
    };
  }
  var layer={active:true,pose:pose,update:guard(update),impact:guard(impact),reset:guard(reset),dispose:dispose};

  scene.add(group);
  try{patchBody(o.body,undo);patchBody(o.weapon,undo);}catch(e){warn(e);}
  /* compila tudo antes da luta para o primeiro golpe não engasgar */
  if(o.renderer&&o.renderer.compile){
    try{
      setCount(gQ,1);setCount(gB,1);
      group.children.forEach(function(x){x.visible=true;});
      o.renderer.compile(scene,cam);
    }catch(e){}
    group.children.forEach(function(x){x.visible=false;});
  }
  return layer;
}
Object.defineProperty(THANATOS_EFFECTS,'create',{value:createLayer,enumerable:false});
Object.defineProperty(THANATOS_EFFECTS,'visualVersion',{value:2,enumerable:false});

var api={GUARD_T:GUARD_T,THANATOS_MOVEMENT:THANATOS_MOVEMENT,THANATOS_BASICS:THANATOS_BASICS,THANATOS_SPECIALS:THANATOS_SPECIALS,THANATOS_ULTIMATE_SEPULCHER:THANATOS_ULTIMATE_SEPULCHER,THANATOS_ULTIMATE_EXTINCTION:THANATOS_ULTIMATE_EXTINCTION,THANATOS_GRAB_KEYS:THANATOS_GRAB_KEYS,THANATOS_GRAB_WHIFF_KEYS:THANATOS_GRAB_WHIFF_KEYS,THANATOS_EFFECTS:THANATOS_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.ThanatosAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
