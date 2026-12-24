/* Gods X Gods: Eternal War — Anúbis: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (teste-jogavel-reed-e-killios/index.html)
 * em 23/12/2026. NÃO inventa golpe, dano, alcance ou tempo: os keyframes,
 * durações, janelas ativas, alcances, empurrões, reações, cooldowns e
 * valores abaixo são os que já estão no jogo.
 * Anúbis: 1,80 m, 1.050 HP, velocidade normal, o juiz do Duat do
 * panteão egípcio. Para ele morte não é tristeza, é trabalho — e ele
 * faz o dele se divertindo: jovem, determinado, divertido e debochado.
 * Sem arma e sem cajado: garras prontas, corpo de lado na guarda.
 * Cor: azul forte neon principal 0x0066ff, claro 0x00cfff, cor técnica
 * 0x008cff, dourado das runas/linhas 0xffc440. Não trocar por outra cor
 * e não copiar poder de outro lutador.
 * ENTRADA (incluída, Pedro reforçou não ignorar a entrada de cada
 * personagem): 3,5 s — surge do portal do Duat azul forte neon no chão
 * com almas ao redor em espiral (faíscas azul neon e douradas), voz da
 * entrada aprovada (3,04 s) toca aos 0,30 s, portal some a partir de
 * 2,85 s e ele assume a guarda debochado aos 3,25 s. Entrada pulável,
 * outro lutador invisível até a vez dele. Não mudar tempo nem
 * coreografia: a voz já está sincronizada.
 * Básicos aprovados, sem arma: garra rápida, corte de energia azul
 * neon, pesado disparo do Duat com as duas mãos, varredura, aéreo
 * mergulho com garra e chute alto. Danos da tabela genérica:
 * 30/55/90/45/65/50.
 * Agarrão: portal do Duat abre embaixo do oponente aos 0,18 s, almas
 * sobem segurando ele enquanto o Anúbis debocha, e ele chuta pra longe.
 * Dash comum 1,55 m / 0,19 s: rastro de chamas azul forte neon etéreas
 * com imagens residuais, sem assobio.
 * Especiais (danos provisórios de integração): Duat Arrow (feixe
 * poderoso azul forte neon, beamLen 4,6, beamR 0,42, 125), Infinite
 * Mirror (dois espelhos de energia azul forte neon com moldura/runas
 * douradas ao lado dele; dano = reflexo, ver passiva; reach 6,8) e
 * Final Rift (meia-lua tipo Antares azul forte neon DEFORMADA, arcos
 * deslocados/tortos com aura de chamas, projétil vx 3,7, reach 6,8,
 * 120).
 * Ultimates: Eternal Howl (2 barras, 260 provisório; grito de besta,
 * onda colossal azul forte neon por metade da arena destruindo tudo,
 * reach 3,4, explosão aos 1,75 s da cinemática) e Gate of the Eternal
 * (segundo ultimate, 3 barras, 299 = 260 + 15%; grande portão etéreo
 * azul com runas douradas atrás do oponente, linhas de energia dourada
 * agarram aos 0,70 s e puxam pra dentro até 2,3 s, explosão aos 2,45 s
 * jogando ele pra fora caindo com animação de nocaute).
 * REGRA GERAL (Pedro, 23/12/2026): todo ultimate deve acabar fazendo o
 * oponente cair com alguma animação de nocaute — vale pros dois dele.
 * Passiva Judgment of the Dead, fórmula real do código: o Infinite
 * Mirror reflete 50% do dano que o inimigo já causou na partida
 * (matchDamageTaken), subindo até 75% conforme o dano que o próprio
 * Anúbis já causou (50% + até 25% de _passiveDealt/2000); defender
 * reduz o reflexo a 10% (chip). Não mexer na fórmula.
 * Clipes Mixamo reaproveitados do Anúbis (assets/mixamo-clips.json):
 * idle, walk, walkback, run, jump, hit, hitLarge, block, ko, looking,
 * grabThrown, grabCalypsusVictim, atkLight, atkMed, atkHeavy, atkLow,
 * atkAir, kick, duatArrow, infiniteMirror, finalRift, eternalHowl,
 * gate, grab. As poses abaixo são o fallback se os clipes não
 * carregarem.
 *
 * LIGAÇÃO NO index.html (camada visual em ANUBIS_EFFECTS, propriedade
 * não enumerável), mesmo padrão Eve/Hórus/Exel/Thanatos/Uriel:
 *   var fx = AnubisAnimacoesEfeitos.ANUBIS_EFFECTS.createLayer({
 *     THREE: THREE, scene: scene, camera: camera, model: modeloDoAnubis,
 *     quality: 'mid', intensity: 1 });
 *   Todo frame, depois de posar o modelo:
 *   if (fx && fx.active) fx.update(dt, { x, y, z, facing, groundY,
 *     state: 'idle|walk|run|jump|block|hit|hitLarge|ko|dash|grab|' +
 *       'entrance|light|med|heavy|low|air|kick|duatArrow|' +
 *       'infiniteMirror|finalRift|eternalHowl|gateEternal',
 *     u: progresso 0..1, t: segundos no estado,
 *     phase: 'dash|cine|recover', tx, ty, tz });
 *   No instante real do dano: fx.impact(tipo, x, y, z, defendido).
 *   Fim de round/luta: fx.reset(); ao sair: fx.dispose();
 *   Fail-safe: createLayer devolve null se falhar; em erro a camada se
 *   descarta e fx.active vira false. Desligue os efeitos antigos do
 *   Anúbis SOMENTE enquanto fx && fx.active for verdadeiro.
 *
 * CONVENÇÕES DA CAMADA
 *   x,y,z e tx,ty,tz = pés dos lutadores; facing = 1 (olha pra +x) ou -1.
 *   Opcionais no update:
 *     passiveDealt: dano que o Anúbis já causou (_passiveDealt). Só acende
 *       os espelhos. Sem ele, a camada estima pelos fx.impact().
 *     projX, projY, projZ: posição real do projétil do Final Rift. Sem
 *       eles, a camada anda sozinha a 3,7 até 6,8.
 *   Opcionais no createLayer:
 *     quality: 'low' | 'mid' | 'high'
 *     intensity: 0.3 a 1.4 (opacidade geral dos efeitos)
 *     linear: true  -> use se o jogo tiver pós-processamento e o azul
 *                      aparecer lavado
 *     bodyMotion: false -> desliga o respiro somado aos ossos
 *   Custo: 1 draw call, 1 material, 1 textura gerada uma única vez, pools
 *   fixos. Nenhum som é tocado aqui e a câmera do jogo não é alterada.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
var GUARD_AN = { hipsY: -0.10, hipsYaw: 0.18, armPL: 0.72, armPR: 0.55, foreL: 1.25, foreR: 1.45, abdL: -0.30, abdR: -0.38, armYawL: 0.20, armYawR: -0.25, thighL: 0.42, thighR: -0.34, kneeL: 0.44, kneeR: 0.32, toeL: 0.05, toeR: 0.22, spinePitch: 0.08, spineYaw: 0.28, headPitch: -0.02 };
var ANUBIS_MOVEMENT={height:1.80,hp:1050,speedMultiplier:1.0,color:0x0066ff,colorLight:0x00cfff,colorTech:0x008cff,colorGold:0xffc440,weapon:null,dash:{distance:1.55,duration:0.19,visual:'rastro de chamas azul forte neon etereas com imagens residuais, sem assobio'},grab:{label:'portal do Duat, almas seguram e chuta longe',portalAt:0.18,visual:'portal do Duat azul forte neon embaixo do oponente, almas subindo segurando ele, Anubis debocha e chuta pra longe',clip:'grab'},passive:{name:'Judgment of the Dead',mirrorBase:0.50,mirrorMaxBonus:0.25,mirrorBonusDivisor:2000,blockedChip:0.10,visual:'quanto mais dano ele ja causou, mais o Infinite Mirror reflete (50% ate 75% do dano que o inimigo ja causou na partida); defender reduz a 10%'},entrance:{duration:3.5,voiceAt:0.30,guardAt:3.25,fadeFrom:2.85,visual:'surge do portal do Duat azul forte neon no chao, almas ao redor em espiral azul neon e douradas, assume a guarda debochado',clip:null},clips:{idle:'idle',walk:'walk',walkback:'walkback',run:'run',jump:'jump',hit:'hit',hitLarge:'hitLarge',block:'block',ko:'ko',looking:'looking',grabThrown:'grabThrown',grabCalypsusVictim:'grabCalypsusVictim',atkLight:'atkLight',atkMed:'atkMed',atkHeavy:'atkHeavy',atkLow:'atkLow',atkAir:'atkAir',kick:'kick',duatArrow:'duatArrow',infiniteMirror:'infiniteMirror',finalRift:'finalRift',eternalHowl:'eternalHowl',gate:'gate',grab:'grab'}};
var ANUBIS_BASICS = {
  light: { label: 'garra rápida', dur: 0.27, a0: 0.34, a1: 0.58, reach: 1.02, push: 1.6, react: 0.16, lunge: 0.65, power: 0.52, h: 'mid', anchor: 'handL', trailW: 0.085,
    keys: expandKeys([[0, GUARD_AN], [0.50, { armPL: 1.60, foreL: 0.04, abdL: 0.30, spineYaw: -0.32, hipsYaw: -0.18, thighL: 0.58, kneeL: 0.52, thighR: -0.46, kneeR: 0.34, hipsY: -0.12 }], [1, GUARD_AN]]) },
  med: { label: 'corte de energia azul neon', dur: 0.40, a0: 0.42, a1: 0.66, reach: 1.16, push: 3.0, react: 0.26, lunge: 0.9, power: 0.82, h: 'mid', anchor: 'handR', trailW: 0.12,
    keys: expandKeys([[0, GUARD_AN], [0.34, { armPR: -0.85, foreR: 0.35, armYawR: -1.05, spineYaw: 0.46, hipsYaw: 0.24 }], [0.58, { armPR: 0.85, foreR: 0.06, armYawR: 1.15, spineYaw: -0.48, hipsYaw: -0.26, spinePitch: 0.16, thighL: 0.62, kneeL: 0.56, thighR: -0.50, kneeR: 0.32, hipsY: -0.13 }], [1, GUARD_AN]]) },
  heavy: { label: 'disparo do Duat', dur: 0.60, a0: 0.48, a1: 0.72, reach: 1.30, push: 5.4, react: 0.38, lunge: 0.8, power: 1.0, h: 'mid', anchor: 'handR', trailW: 0.14,
    keys: expandKeys([[0, GUARD_AN], [0.38, { armPL: -0.60, armPR: -0.60, foreL: 0.55, foreR: 0.55, spinePitch: -0.12, hipsY: -0.05 }], [0.60, { armPL: 1.45, armPR: 1.45, foreL: 0.06, foreR: 0.06, abdL: -0.14, abdR: -0.14, spinePitch: 0.26, thighL: 0.66, kneeL: 0.58, thighR: -0.54, kneeR: 0.30, hipsY: -0.14 }], [1, GUARD_AN]]) },
  low: { label: 'varredura', dur: 0.44, a0: 0.42, a1: 0.66, reach: 1.20, push: 2.6, react: 0.27, lunge: 0.4, power: 0.68, h: 'low', anchor: 'footR', trailW: 0.10,
    keys: expandKeys([[0, GUARD_AN], [0.34, { hipsY: -0.32, thighL: 0.72, kneeL: 1.08, thighR: 0.56, kneeR: 0.82, spinePitch: 0.32 }], [0.58, { hipsY: -0.33, thighR: 1.08, kneeR: 0.10, toeR: 0.28, thighL: 0.82, kneeL: 1.12, hipsYaw: -0.36, spineYaw: -0.34, spinePitch: 0.38 }], [1, GUARD_AN]]) },
  air: { label: 'mergulho com garra', dur: 0.40, a0: 0.34, a1: 0.70, reach: 1.12, push: 3.2, react: 0.29, lunge: 0, power: 0.85, h: 'air', anchor: 'handR', trailW: 0.12,
    keys: expandKeys([[0, { armPR: -1.40, foreR: 0.35, armPL: 0.50, foreL: 0.70, thighL: 0.42, kneeL: 0.72, thighR: -0.30, kneeR: 0.52, spinePitch: -0.06 }], [0.54, { armPR: 1.05, foreR: 0.06, spinePitch: 0.36, headPitch: 0.12, thighL: 0.50, kneeL: 0.62, thighR: -0.36, kneeR: 0.58, hipsY: -0.03 }], [1, { armPR: 0.60, foreR: 0.30, spinePitch: 0.14 }]]) },
  kick: { label: 'chute alto', dur: 0.46, a0: 0.44, a1: 0.68, reach: 1.28, push: 3.8, react: 0.30, lunge: 0.6, power: 0.82, h: 'mid', anchor: 'footR', trailW: 0.105,
    keys: expandKeys([[0, GUARD_AN], [0.36, { thighR: 0.60, kneeR: 1.25, hipsYaw: 0.24, spineYaw: 0.22, armPL: 0.60, armPR: 0.45, spinePitch: -0.04 }], [0.58, { thighR: 1.55, kneeR: 0.08, toeR: 0.30, hipsYaw: -0.40, spineYaw: -0.32, spinePitch: -0.14, headPitch: -0.06, armPL: 0.70, armPR: -0.30, hipsY: -0.01 }], [1, GUARD_AN]]) }
};
ANUBIS_BASICS.light.dmg=30;ANUBIS_BASICS.med.dmg=55;ANUBIS_BASICS.heavy.dmg=90;ANUBIS_BASICS.kick.dmg=50;ANUBIS_BASICS.low.dmg=45;ANUBIS_BASICS.air.dmg=65;
var ANUBIS_SPECIALS = {
  duatArrow: { label: 'Duat Arrow', type: 'beam', solarFlame: true, flamePalette: [0x0033ff, 0x0066ff, 0x00cfff, 0xd8fbff], dur: 1.05, a0: 0.50, a1: 0.80, spawnU: 0.50, cd: 1.0, push: 5.4, react: 0.44, power: 1.0, beamLen: 4.6, beamR: 0.42, beamColor: 0x0066ff, beamCore: 0xd8fbff, anchor: 'handR', trailW: 0.14,
    keys: expandKeys([[0, GUARD_AN], [0.38, { armPR: -0.75, foreR: 0.45, armPL: 0.60, foreL: 1.10, spineYaw: 0.38, hipsYaw: 0.22, spinePitch: -0.10, hipsY: -0.06 }], [0.60, { armPR: 1.55, foreR: 0.05, abdR: 0.10, spineYaw: -0.32, hipsYaw: -0.18, spinePitch: 0.20, thighL: 0.62, kneeL: 0.56, thighR: -0.50, kneeR: 0.32, hipsY: -0.13 }], [1, GUARD_AN]]) },
  infiniteMirror: { label: 'Infinite Mirror', type: 'infiniteMirror', dur: 1.15, a0: 0.45, a1: 0.85, spawnU: 0.45, cd: 1.2, push: 4.6, react: 0.42, power: 1.0, reach: 6.8, anchor: 'handL', trailW: 0.13,
    keys: expandKeys([[0, GUARD_AN], [0.36, { armPL: -0.85, armPR: -0.85, foreL: 0.40, foreR: 0.40, abdL: 0.45, abdR: 0.45, spinePitch: -0.14, headPitch: -0.12, hipsY: -0.03 }], [0.62, { armPL: 1.30, armPR: 1.30, foreL: 0.10, foreR: 0.10, abdL: 0.55, abdR: 0.55, spinePitch: 0.16, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.30, hipsY: -0.12 }], [1, GUARD_AN]]) },
  finalRift: { label: 'Final Rift', type: 'finalRift', dur: 0.85, a0: 0.42, a1: 0.78, spawnU: 0.48, cd: 1.0, push: 5.0, react: 0.44, power: 1.0, reach: 6.8, anchor: 'handR', trailW: 0.15,
    keys: expandKeys([[0, GUARD_AN], [0.34, { armPR: -0.95, foreR: 0.32, armYawR: -1.30, spineYaw: 0.50, hipsYaw: 0.26, armPL: 0.45, foreL: 0.80 }], [0.58, { armPR: 0.85, foreR: 0.06, armYawR: 1.40, spineYaw: -0.55, hipsYaw: -0.30, spinePitch: 0.18, thighL: 0.64, kneeL: 0.58, thighR: -0.52, kneeR: 0.32, hipsY: -0.13 }], [1, GUARD_AN]]) }
};
ANUBIS_SPECIALS.duatArrow.dmg=125;ANUBIS_SPECIALS.infiniteMirror.dmg=0;ANUBIS_SPECIALS.finalRift.dmg=120;
var ANUBIS_ULTIMATE_ETERNAL_HOWL = {
  id: 'eternalHowl', label: 'Eternal Howl',
  dashDur: 0.55, cineDur: 2.6, recoverDur: 0.9, cd: 6,
  dashSpeed: 0, reach: 3.4, power: 1.0, anchor: 'handR', trailW: 0.15,
  dashKeys: expandKeys([[0, GUARD_AN], [0.55, { armPL: -0.55, armPR: -0.55, foreL: 0.65, foreR: 0.65, abdL: 0.50, abdR: 0.50, spinePitch: -0.20, headPitch: -0.28, hipsY: -0.04 }], [1, GUARD_AN]]),
  cineKeys: expandKeys([[0, GUARD_AN], [0.40, { armPL: -1.15, armPR: -1.15, foreL: 0.35, foreR: 0.35, abdL: 0.65, abdR: 0.65, spinePitch: -0.26, headPitch: -0.38, hipsY: 0.02 }], [0.75, { armPL: 0.85, armPR: 0.85, foreL: 0.25, foreR: 0.25, abdL: 0.40, abdR: 0.40, spinePitch: 0.28, headPitch: 0.10, thighL: 0.64, kneeL: 0.58, thighR: -0.52, kneeR: 0.32, hipsY: -0.14 }], [1, GUARD_AN]]),
  recoverKeys: expandKeys([[0, GUARD_AN], [1, GUARD_AN]])
};
ANUBIS_ULTIMATE_ETERNAL_HOWL.dmg=260;
var ANUBIS_ULTIMATE_GATE_OF_THE_ETERNAL = {
  id: 'gateEternal', label: 'Gate of the Eternal',
  dashDur: 0.01, cineDur: 3.2, recoverDur: 0.8, cd: 8,
  dashSpeed: 0, reach: 0, power: 1.0, anchor: 'handR', trailW: 0.14,
  dashKeys: expandKeys([[0, GUARD_AN], [1, GUARD_AN]]),
  cineKeys: expandKeys([[0, GUARD_AN], [0.45, { armPL: -1.55, armPR: -1.55, foreL: 0.32, foreR: 0.32, abdL: 0.42, abdR: 0.42, spinePitch: -0.20, headPitch: -0.20, hipsY: 0.0 }], [0.80, { armPL: 1.35, armPR: 1.35, foreL: 0.08, foreR: 0.08, abdL: -0.14, abdR: -0.14, spinePitch: 0.24, thighL: 0.62, kneeL: 0.54, thighR: -0.50, kneeR: 0.30, hipsY: -0.13 }], [1, GUARD_AN]]),
  recoverKeys: expandKeys([[0, GUARD_AN], [1, GUARD_AN]])
};
ANUBIS_ULTIMATE_GATE_OF_THE_ETERNAL.dmg=299;
var ANUBIS_GRAB_KEYS = expandKeys([
  [0, GUARD_AN],
  [0.16, { armPL: 1.35, armPR: 1.35, foreL: 0.20, foreR: 0.20, abdL: 0.45, abdR: 0.45, spinePitch: 0.14, headPitch: 0.06, thighL: 0.52, kneeL: 0.46, thighR: -0.42, kneeR: 0.32, hipsY: -0.09 }], // invoca o portal do Duat
  [0.45, { armPL: 0.85, armPR: 0.85, foreL: 0.65, foreR: 0.65, abdL: 0.30, abdR: 0.30, spinePitch: 0.06, headPitch: -0.06, thighL: 0.46, kneeL: 0.42, thighR: -0.36, kneeR: 0.28, hipsY: -0.07 }], // almas segurando, ele debocha
  [0.68, { armPL: 0.85, armPR: 0.85, foreL: 0.65, foreR: 0.65, abdL: 0.30, abdR: 0.30, spinePitch: 0.06, headPitch: -0.06, thighL: 0.46, kneeL: 0.42, thighR: -0.36, kneeR: 0.28, hipsY: -0.07 }],
  [0.84, { thighR: 1.55, kneeR: 0.08, toeR: 0.30, thighL: 0.30, kneeL: 0.34, hipsYaw: -0.34, spineYaw: -0.28, spinePitch: -0.10, armPL: 0.70, armPR: -0.30, foreL: 0.55, foreR: 0.50, hipsY: -0.01 }], // chute que joga longe
  [1, GUARD_AN]
]);
var ANUBIS_GRAB_WHIFF_KEYS = expandKeys([
  [0, GUARD_AN],
  [0.30, { armPL: 1.35, armPR: 1.35, foreL: 0.20, foreR: 0.20, abdL: 0.45, abdR: 0.45, spinePitch: 0.26, thighL: 0.66, kneeL: 0.52, thighR: -0.50, kneeR: 0.36, hipsY: -0.12 }],
  [0.58, { armPL: 0.80, armPR: 0.80, foreL: 0.50, foreR: 0.50, spinePitch: 0.38, headPitch: 0.14, thighL: 0.72, kneeL: 0.60, thighR: -0.42, kneeR: 0.40, hipsY: -0.16 }],
  [1, GUARD_AN]
]);
var ANUBIS_EFFECTS={
 basics:{visual:'garras com rastro azul forte neon, impacto proporcional ao peso; pesado disparo do Duat com as duas maos; varredura e chute com chamas neon rente ao chao'},
 dash:{visual:'chamas azul forte neon etereas com imagens residuais na pose real do corpo, sem assobio'},
 grab:{visual:'portal do Duat azul neon embaixo do oponente, almas subindo segurando ele, chute longe com estouro neon'},
 entrance:{visual:'portal do Duat azul forte neon no chao, almas em espiral azul neon e douradas ao redor, guarda debochada no final'},
 duatArrow:{visual:'carga azul forte neon na mao direita, feixe poderoso de nucleo claro e borda neon, impacto do Duat'},
 infiniteMirror:{visual:'dois espelhos de energia azul forte neon com moldura e runas douradas ao lado dele, feixes dos dois espelhos refletindo o dano ja causado'},
 finalRift:{visual:'meia-lua azul forte neon deformada, arcos deslocados/tortos com aura de chamas, lancada pra frente'},
 eternalHowl:{visual:'grito de besta, onda colossal azul forte neon por metade da arena destruindo tudo, oponente caindo em nocaute no fim'},
 gateEternal:{visual:'grande portao etereo azul com runas douradas atras do oponente, linhas de energia dourada agarrando e puxando pra dentro, explosao jogando pra fora caindo em nocaute'},
 judgmentOfTheDead:{visual:'brilho azul neon e dourado nos espelhos crescendo com o dano ja causado, leitura clara do reflexo'}
};

/* =====================================================================
 * CAMADA VISUAL
 * Tudo (portal, almas, runas, garras, feixe, espelhos, portão, sombra)
 * vai para um único lote de quads com uma única textura. A textura guarda
 * R = forma, G = núcleo claro, B = ruído. O shader pinta contorno escuro
 * da própria cor -> neon -> núcleo, por isso lê bem em cenário claro.
 * ===================================================================== */
var C_GLOW=0,C_SPARK=1,C_FLAME=2,C_SOUL=3,C_SCALE=4,C_FEATHER=5,C_JACKAL=6,C_RING=7,C_PORTAL=8,C_CRESCENT=9,C_CLAW=10,C_BEAM=11,C_FRAME=12,C_GLASS=13,C_GATE=14,C_WAVE=15;
var P_BLUE=0,P_HOT=1,P_GOLD=2,P_DEEP=3,P_TECH=4,P_INK=5,P_DUST=6;
var PALETTE=[[0x0066ff,0x00cfff],[0x0066ff,0xd8fbff],[0xffc440,0xffe9a8],[0x0033ff,0x0066ff],[0x008cff,0x00cfff],[0x00103c,0x002a8c],[0x2c3c6e,0x5f7ab8]];
var QUALITY={
  low:{quads:200,parts:56,ghosts:3,atlas:512,dens:0.6},
  mid:{quads:320,parts:104,ghosts:4,atlas:1024,dens:1},
  high:{quads:440,parts:150,ghosts:5,atlas:1024,dens:1.25}
};
var HIT_POWER={light:0.52,med:0.82,heavy:1.0,low:0.68,air:0.85,kick:0.82,grab:1.05,duatArrow:1.15,infiniteMirror:1.1,finalRift:1.15,eternalHowl:1.6,gateEternal:1.6};
var RIFT_VX=3.7,RIFT_REACH=ANUBIS_SPECIALS.finalRift.reach,HOWL_SWEEP=5.6,TAU=Math.PI*2;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function sat(v){return v<0?0:v>1?1:v;}
function ss(a,b,x){x=sat((x-a)/((b-a)||1));return x*x*(3-2*x);}
function bump(a,b,c,d,x){return ss(a,b,x)*(1-ss(c,d,x));}
function dmgOf(type){
  if(ANUBIS_BASICS[type])return ANUBIS_BASICS[type].dmg;
  if(ANUBIS_SPECIALS[type])return ANUBIS_SPECIALS[type].dmg;
  if(type==='eternalHowl')return ANUBIS_ULTIMATE_ETERNAL_HOWL.dmg;
  if(type==='gateEternal')return ANUBIS_ULTIMATE_GATE_OF_THE_ETERNAL.dmg;
  return 0;
}

/* ---------- textura única, desenhada uma vez ---------- */
function paintAtlas(size){
  var cv=document.createElement('canvas');cv.width=cv.height=size;
  var g=cv.getContext('2d');
  if(!g)throw new Error('canvas 2D indisponivel');
  var k=size/1024,i,j;
  g.fillStyle='#000';g.fillRect(0,0,size,size);
  function R(a){return 'rgba(255,0,0,'+a+')';}
  function G(a){return 'rgba(0,255,0,'+a+')';}
  function cell(n,fn){
    g.save();g.scale(k,k);g.translate((n&3)*256,(n>>2)*256);
    g.beginPath();g.rect(0,0,256,256);g.clip();
    g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
    fn();g.restore();
  }
  function rad(x,y,r,sx,sy,col,stops){
    g.save();g.translate(x,y);g.scale(sx,sy);
    var gr=g.createRadialGradient(0,0,0,0,0,r);
    for(var n=0;n<stops.length;n+=2)gr.addColorStop(stops[n],col(stops[n+1]));
    g.fillStyle=gr;g.fillRect(-r,-r,r*2,r*2);g.restore();
  }
  function nest(n,cx,cy,shr,ar,path,gFrom,ag){
    for(var q=0;q<n;q++){
      var s=1-q*shr;
      g.save();g.translate(cx,cy);g.scale(s,s);g.translate(-cx,-cy);
      g.beginPath();path();g.fillStyle=R(ar);g.fill();
      if(q>=gFrom){g.fillStyle=G(ag);g.fill();}
      g.restore();
    }
  }
  function glyph(path,w){
    g.beginPath();path();
    g.strokeStyle=R(0.22);g.lineWidth=w*2.4;g.stroke();
    g.strokeStyle=R(0.30);g.lineWidth=w*1.6;g.stroke();
    g.strokeStyle=R(0.60);g.lineWidth=w;g.stroke();
    g.strokeStyle=G(0.85);g.lineWidth=w*0.45;g.stroke();
  }
  function blade(ax,ay,cx,cy,bx,by,th){
    for(var q=0;q<3;q++){
      var t=th*(1-0.3*q);
      g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(cx,cy-t,bx,by);g.quadraticCurveTo(cx,cy+t,ax,ay);
      g.fillStyle=R(0.42);g.fill();
      if(q===2){g.fillStyle=G(0.8);g.fill();}
    }
  }
  cell(C_GLOW,function(){
    rad(128,128,122,1,1,R,[0,1,0.35,0.72,0.7,0.24,1,0]);
    rad(128,128,64,1,1,G,[0,0.9,0.5,0.38,1,0]);
  });
  cell(C_SPARK,function(){
    rad(128,128,124,1,0.17,R,[0,1,0.5,0.8,1,0]);
    rad(128,128,104,1,0.08,G,[0,1,0.6,0.6,1,0]);
  });
  cell(C_FLAME,function(){
    nest(8,128,186,0.105,0.17,function(){
      g.moveTo(128,242);g.bezierCurveTo(36,220,58,134,116,92);g.bezierCurveTo(142,70,130,40,152,10);
      g.bezierCurveTo(158,72,218,120,206,182);g.bezierCurveTo(200,228,160,244,128,242);
    },4,0.24);
  });
  cell(C_SOUL,function(){
    nest(7,128,96,0.10,0.20,function(){
      g.moveTo(94,16);g.lineTo(112,48);g.quadraticCurveTo(128,42,144,48);g.lineTo(162,16);
      g.quadraticCurveTo(180,56,174,88);g.bezierCurveTo(170,130,150,150,160,190);
      g.bezierCurveTo(164,216,142,236,120,250);g.bezierCurveTo(134,216,104,200,98,160);
      g.bezierCurveTo(92,130,84,112,82,84);g.quadraticCurveTo(80,50,94,16);
    },4,0.22);
    /* olhos e sorriso debochado, vazados em azul escuro */
    g.globalCompositeOperation='source-over';g.fillStyle='rgb(88,0,0)';g.strokeStyle='rgb(88,0,0)';
    g.save();g.translate(110,82);g.rotate(0.35);g.scale(1,0.62);g.beginPath();g.arc(0,0,12,0,TAU);g.fill();g.restore();
    g.save();g.translate(147,82);g.rotate(-0.35);g.scale(1,0.62);g.beginPath();g.arc(0,0,12,0,TAU);g.fill();g.restore();
    g.lineWidth=6;g.beginPath();g.moveTo(113,108);g.quadraticCurveTo(132,122,148,104);g.stroke();
  });
  cell(C_SCALE,function(){glyph(function(){
    g.moveTo(128,38);g.lineTo(128,212);g.moveTo(88,214);g.lineTo(168,214);
    g.moveTo(50,66);g.lineTo(206,84);
    g.moveTo(50,66);g.lineTo(28,128);g.moveTo(50,66);g.lineTo(76,128);g.moveTo(24,130);g.quadraticCurveTo(52,162,80,130);
    g.moveTo(206,84);g.lineTo(182,146);g.moveTo(206,84);g.lineTo(230,146);g.moveTo(178,148);g.quadraticCurveTo(206,180,234,148);
  },11);});
  cell(C_FEATHER,function(){glyph(function(){
    g.moveTo(104,230);g.quadraticCurveTo(120,140,142,58);
    g.moveTo(108,192);g.bezierCurveTo(62,150,84,56,148,24);g.bezierCurveTo(190,56,178,148,110,190);
    g.moveTo(118,150);g.lineTo(92,126);g.moveTo(126,116);g.lineTo(104,90);
    g.moveTo(120,150);g.lineTo(154,134);g.moveTo(130,112);g.lineTo(162,96);
  },10);});
  cell(C_JACKAL,function(){glyph(function(){
    g.moveTo(86,220);g.lineTo(82,126);g.lineTo(64,28);g.lineTo(110,90);g.lineTo(126,30);g.lineTo(140,96);
    g.lineTo(216,136);g.lineTo(206,154);g.lineTo(148,160);g.lineTo(152,220);g.moveTo(130,118);g.lineTo(144,122);
  },12);});
  cell(C_RING,function(){
    glyph(function(){g.moveTo(228,128);g.arc(128,128,100,0,TAU);},8);
    g.strokeStyle=R(0.5);g.lineWidth=14;
    for(i=0;i<5;i++){g.beginPath();g.arc(128,128,97,i*1.26+0.2,i*1.26+0.75);g.stroke();}
  });
  cell(C_PORTAL,function(){
    rad(128,128,124,1,1,R,[0,0.40,0.78,0.36,0.94,0.22,1,0]);
    for(i=0;i<5;i++){
      g.beginPath();
      for(j=0;j<=24;j++){
        var rr0=10+j/24*76,an=i*TAU/5+j/24*2.5;
        if(j===0)g.moveTo(128+Math.cos(an)*rr0,128+Math.sin(an)*rr0);else g.lineTo(128+Math.cos(an)*rr0,128+Math.sin(an)*rr0);
      }
      g.strokeStyle=R(0.28);g.lineWidth=15;g.stroke();
      g.strokeStyle=R(0.35);g.lineWidth=6;g.stroke();
      g.strokeStyle=G(0.45);g.lineWidth=2.5;g.stroke();
    }
    glyph(function(){g.moveTo(240,128);g.arc(128,128,112,0,TAU);},5);
    glyph(function(){g.moveTo(220,128);g.arc(128,128,92,0,TAU);},3.5);
    glyph(function(){for(i=0;i<20;i++){var a=i*TAU/20;g.moveTo(128+Math.cos(a)*97,128+Math.sin(a)*97);g.lineTo(128+Math.cos(a+0.06)*107,128+Math.sin(a+0.06)*107);}},3);
  });
  cell(C_CRESCENT,function(){
    nest(6,182,128,0.075,0.22,function(){
      g.moveTo(88,8);g.bezierCurveTo(190,18,246,82,230,138);g.bezierCurveTo(218,196,150,240,56,248);
      g.bezierCurveTo(128,216,162,192,156,162);g.lineTo(180,142);g.lineTo(162,122);g.bezierCurveTo(172,92,160,56,88,8);
    },3,0.32);
    /* arcos deslocados e tortos */
    blade(52,34,170,70,140,140,9);blade(24,226,112,196,128,150,8);blade(30,92,96,96,132,122,6);
  });
  cell(C_CLAW,function(){for(i=0;i<4;i++)blade(14+i*7,72+i*44,128,14+i*44,242-i*9,50+i*46,i===1||i===2?17:12);});
  cell(C_BEAM,function(){
    var lr=g.createLinearGradient(0,0,0,256);
    lr.addColorStop(0,R(0));lr.addColorStop(0.12,R(0.18));lr.addColorStop(0.3,R(0.72));lr.addColorStop(0.5,R(1));
    lr.addColorStop(0.7,R(0.72));lr.addColorStop(0.88,R(0.18));lr.addColorStop(1,R(0));
    g.fillStyle=lr;g.fillRect(0,0,256,256);
    var lg=g.createLinearGradient(0,0,0,256);
    lg.addColorStop(0.32,G(0));lg.addColorStop(0.5,G(1));lg.addColorStop(0.68,G(0));
    g.fillStyle=lg;g.fillRect(0,0,256,256);
  });
  function oval(rx,ry){g.save();g.translate(128,126);g.scale(rx/100,ry/100);g.moveTo(100,0);g.arc(0,0,100,0,TAU);g.restore();}
  cell(C_FRAME,function(){
    glyph(function(){oval(82,102);},7);
    glyph(function(){oval(98,116);},3);
    glyph(function(){for(i=0;i<16;i++){var a=i*TAU/16;g.moveTo(128+Math.cos(a)*86,126+Math.sin(a)*106);g.lineTo(128+Math.cos(a+0.05)*95,126+Math.sin(a+0.05)*113);}},3);
    glyph(function(){g.moveTo(104,26);g.lineTo(98,8);g.lineTo(118,20);g.moveTo(152,26);g.lineTo(158,8);g.lineTo(138,20);},5);
  });
  cell(C_GLASS,function(){
    g.beginPath();oval(82,102);g.clip();
    g.fillStyle=R(0.46);g.fillRect(0,0,256,256);
    rad(128,126,104,0.8,1,R,[0,0,0.6,0.12,1,0.5]);
    g.strokeStyle=R(0.35);g.lineWidth=26;g.beginPath();g.moveTo(40,170);g.lineTo(176,20);g.stroke();
    g.strokeStyle=G(0.55);g.lineWidth=9;g.beginPath();g.moveTo(52,168);g.lineTo(166,40);g.stroke();
    g.strokeStyle=G(0.4);g.lineWidth=4;g.beginPath();g.moveTo(92,206);g.lineTo(204,82);g.stroke();
  });
  cell(C_GATE,function(){
    function pylon(m){
      function X0(x){return m?256-x:x;}
      g.beginPath();g.moveTo(X0(16),252);g.lineTo(X0(32),44);g.lineTo(X0(78),44);g.lineTo(X0(84),252);g.closePath();
      g.fillStyle=R(0.48);g.fill();
      glyph(function(){g.moveTo(X0(18),250);g.lineTo(X0(32),44);g.lineTo(X0(78),44);g.lineTo(X0(84),250);},5);
      glyph(function(){for(i=0;i<4;i++){g.moveTo(X0(30-i*3),88+i*44);g.lineTo(X0(80+i),88+i*44);}},2.5);
    }
    pylon(false);pylon(true);
    g.beginPath();g.moveTo(26,44);g.lineTo(14,14);g.lineTo(242,14);g.lineTo(230,44);g.closePath();g.fillStyle=R(0.5);g.fill();
    glyph(function(){g.moveTo(28,44);g.lineTo(14,14);g.lineTo(242,14);g.lineTo(228,44);g.lineTo(28,44);},5);
    glyph(function(){g.moveTo(86,250);g.lineTo(84,62);g.lineTo(172,62);g.lineTo(170,250);},3);
  });
  cell(C_WAVE,function(){
    for(i=0;i<3;i++){
      var x0=70-i*24,y0=8+i*22,cx=396-i*96;
      for(j=0;j<3;j++){
        g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(cx-j*8,128,x0,256-y0);g.quadraticCurveTo(cx-104+i*20+j*16,128,x0,y0);
        g.fillStyle=R(i===0?0.36:0.26);g.fill();
        if(j===2&&i<2){g.fillStyle=G(i===0?0.7:0.35);g.fill();}
      }
    }
    for(i=0;i<9;i++)blade(6+((i*37)%46),30+i*24,100,30+i*24+(i%2?4:-4),176+((i*23)%30),36+i*22,5);
  });
  /* ruído repetível no canal azul */
  var ts=size>>3,tc=document.createElement('canvas');tc.width=tc.height=ts;
  var tg=tc.getContext('2d'),im=tg.createImageData(ts,ts),lat=[],seed=7;
  for(i=0;i<256;i++){seed=(seed*16807)%2147483647;lat[i]=(seed&65535)/65535;}
  function vn(x,y,p,o){
    var xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,x1=(xi+1)%p,y1=(yi+1)%p;
    fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
    var a=lat[(xi+yi*p+o)&255],b=lat[(x1+yi*p+o)&255],c=lat[(xi+y1*p+o)&255],d=lat[(x1+y1*p+o)&255];
    return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy;
  }
  for(j=0;j<ts;j++)for(i=0;i<ts;i++){
    var ux=i/ts,uy=j/ts,n=vn(ux*4,uy*4,4,11)*0.5+vn(ux*8,uy*8,8,60)*0.32+vn(ux*16,uy*16,16,0)*0.18;
    n=sat((n-0.5)*1.5+0.5);
    var o=(j*ts+i)*4;im.data[o]=0;im.data[o+1]=0;im.data[o+2]=n*255;im.data[o+3]=255;
  }
  tg.putImageData(im,0,0);
  g.globalCompositeOperation='lighter';g.fillStyle=g.createPattern(tc,'repeat');g.fillRect(0,0,size,size);
  return cv;
}
var ATLAS=null;
function acquireAtlas(THREE,size){
  if(ATLAS&&ATLAS.THREE===THREE){ATLAS.refs++;return ATLAS;}
  var tex=new THREE.CanvasTexture(paintAtlas(size));
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.needsUpdate=true;
  ATLAS={THREE:THREE,refs:1,tex:tex};
  return ATLAS;
}
function releaseAtlas(a){
  if(!a||a.refs<=0)return;
  a.refs--;
  if(a.refs===0){a.tex.dispose();if(ATLAS===a)ATLAS=null;}
}

var VERT=[
'attribute vec4 aUv;attribute vec4 aE;attribute vec4 aC;attribute vec4 aP;',
'varying vec4 vUv;varying vec4 vE;varying vec4 vC;varying vec4 vP;',
'void main(){vUv=aUv;vE=aE;vC=aC;vP=aP;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}'
].join('\n');
var FRAG=[
'uniform sampler2D uMap;uniform float uTime;uniform float uLin;',
'varying vec4 vUv;varying vec4 vE;varying vec4 vC;varying vec4 vP;',
'void main(){',
' vec2 p=vUv.xy;',
' float n=texture2D(uMap,p*0.12+vP.z*vec2(0.73,0.41)-uTime*vec2(0.10,0.16)).b;',
' p=clamp(p+(n-0.5)*vP.y*0.5,0.015,0.985);',
' vec4 t=texture2D(uMap,(vUv.zw+p)*0.25);',
' float cut=smoothstep(vP.x*1.25-0.25,vP.x*1.25,n);',
' float a=smoothstep(0.0,0.36,t.r)*vE.a*cut;',
' vec3 c=mix(vE.rgb*0.30,vE.rgb,smoothstep(0.22,0.62,t.r));',
' c=mix(c,vC.rgb,clamp(t.g,0.0,1.0));',
' c=mix(vC.rgb,c,cut);',
' c=mix(c,c*c,uLin);',
' gl_FragColor=vec4(c*a,a*vC.a);',
'}'
].join('\n');

/* juntas usadas: 0 cabeça,1 peito,2 quadril,3-5 braço E,6-8 braço D,9-11 perna E,12-14 perna D */
var BONE_NAMES=[['head'],['spine2','chest','upperchest','spine1','spine'],['hips','pelvis'],['leftarm','leftupperarm'],['leftforearm','leftlowerarm'],['lefthand'],['rightarm','rightupperarm'],['rightforearm','rightlowerarm'],['righthand'],['leftupleg','leftupperleg'],['leftleg','leftlowerleg'],['leftfoot'],['rightupleg','rightupperleg'],['rightleg','rightlowerleg'],['rightfoot']];
var FALLBACK=[0.02,1.60,0, 0,1.30,0, 0,0.95,0, 0.08,1.42,-0.14, 0.28,1.22,-0.16, 0.48,1.36,-0.10, -0.08,1.40,0.14, 0.06,1.12,0.18, 0.30,1.22,0.14, 0.06,0.92,-0.09, 0.22,0.52,-0.10, 0.24,0.08,-0.10, -0.06,0.92,0.09, -0.16,0.50,0.10, -0.32,0.08,0.10];
var LIMBS=[1,2,0.44, 3,4,0.16, 4,5,0.13, 6,7,0.16, 7,8,0.13, 9,10,0.23, 10,11,0.16, 12,13,0.23, 13,14,0.16];

function buildLayer(opts,guard){
  var THREE=opts.THREE||global.THREE,scene=opts.scene,camera=opts.camera,model=opts.model||null;
  if(!THREE||!scene||!camera||typeof document==='undefined')throw new Error('THREE, scene e camera sao obrigatorios');
  var cfg=QUALITY[opts.quality]||QUALITY.mid,MAX=cfg.quads,DENS=cfg.dens;
  var INT=Math.max(0.3,Math.min(1.4,num(opts.intensity,1)));
  var useMotion=opts.bodyMotion!==false;
  var i;

  /* ---------- lote único ---------- */
  var pos=new Float32Array(MAX*12),uvs=new Float32Array(MAX*16),cE=new Uint8Array(MAX*16),cC=new Uint8Array(MAX*16),cP=new Uint8Array(MAX*16),idx=new Uint16Array(MAX*6);
  for(i=0;i<MAX;i++){var v0=i*4,q0=i*6;idx[q0]=v0;idx[q0+1]=v0+1;idx[q0+2]=v0+2;idx[q0+3]=v0;idx[q0+4]=v0+2;idx[q0+5]=v0+3;}
  var pal=new Uint8Array(PALETTE.length*6);
  for(i=0;i<PALETTE.length;i++)for(var h=0;h<2;h++){var hx0=PALETTE[i][h];pal[i*6+h*3]=hx0>>16&255;pal[i*6+h*3+1]=hx0>>8&255;pal[i*6+h*3+2]=hx0&255;}
  guard.atlas=acquireAtlas(THREE,cfg.atlas);
  var geo=new THREE.BufferGeometry();
  function attr(name,arr,n,norm){
    var a=new THREE.BufferAttribute(arr,n,!!norm);
    if(a.setUsage&&THREE.DynamicDrawUsage)a.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute(name,a);return a;
  }
  var attrs=[attr('position',pos,3),attr('aUv',uvs,4),attr('aE',cE,4,true),attr('aC',cC,4,true),attr('aP',cP,4,true)];
  geo.setIndex(new THREE.BufferAttribute(idx,1));
  geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e5);
  geo.setDrawRange(0,0);
  var mat=new THREE.ShaderMaterial({
    uniforms:{uMap:{value:guard.atlas.tex},uTime:{value:0},uLin:{value:opts.linear?1:0}},
    vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,
    blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor
  });
  mat.toneMapped=false;mat.forceSinglePass=true;
  var mesh=new THREE.Mesh(geo,mat);
  mesh.name='anubis-fx';mesh.frustumCulled=false;mesh.renderOrder=5;mesh.matrixAutoUpdate=false;
  mesh.castShadow=false;mesh.receiveShadow=false;mesh.raycast=function(){};

  /* ---------- estado da camada ---------- */
  var nq=0,clk=0,uTime=0,rdt=0,emAcc=0;
  var RX=1,RY=0,RZ=0,UX=0,UY=1,UZ=0,BX=0,BY=0,BZ=1,KX=0,KZ=1,RS=1;
  var X=0,Y=0,Z=0,F=1,FR=1,GY=0,TX=0,TY=0,TZ=0,hasT=false;
  var st='',U=0,stT=0,lastT=0,fired=0,ph='',phT=0,ultT=0,W=0,est=0;
  var beamY=0,capX=0,capZ=0;
  var J=new Float32Array(45);
  var EMPTY={};
  var rift={on:false,x:0,y:0,z:0,f:1,d:0};
  var trail=new Float32Array(40),trailN=0,trailKind=0,trailW=0.1;
  var ghosts=[],ghostCur=0,ghostAcc=0;
  for(i=0;i<cfg.ghosts;i++)ghosts.push({t:9,j:new Float32Array(45)});
  var parts=[],pCur=0;
  for(i=0;i<cfg.parts;i++)parts.push({on:false,c:0,p:0,m:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,t:0,l:1,w:1,h:1,g:0,r:0,s:0,a:1,k:1,wb:0,gr:0,dr:0,sd:0});
  var rs=(Date.now()%2147483000)+1;
  function rnd(){rs=(rs*16807)%2147483647;return (rs&1048575)/1048575;}
  function rn(a){return (rnd()*2-1)*a;}

  /* ---------- ossos reais ---------- */
  var bones=[],hasBones=false,mb=[];
  (function(){
    if(!model||!model.traverse)return;
    var map={};
    model.traverse(function(o){
      if(!o.name)return;
      var n=String(o.name).toLowerCase().replace(/mixamorig\d*/,'').replace(/[^a-z0-9]/g,'');
      if(!map[n]||(o.isBone&&!map[n].isBone))map[n]=o;
    });
    for(var b=0;b<BONE_NAMES.length;b++){
      var found=null;
      for(var c=0;c<BONE_NAMES[b].length&&!found;c++)found=map[BONE_NAMES[b][c]]||null;
      bones[b]=found;if(found)hasBones=true;
    }
    var sp0=map.spine||null,ch=bones[1];
    if(sp0===ch)sp0=null;
    mb=[sp0,ch,bones[0]];
  })();

  /* ---------- respiro e peso: soma pequena, sem mudar a pose aprovada ---------- */
  var mCur=new Float64Array(9),mTgt=new Float64Array(9),mBase=new Float64Array(12),mOut=new Float64Array(12),mOn=[false,false,false];
  function untouched(n,q){var o=n*4;return mOn[n]&&q.x===mOut[o]&&q.y===mOut[o+1]&&q.z===mOut[o+2]&&q.w===mOut[o+3];}
  function restoreBones(){
    for(var n=0;n<3;n++){
      var b=mb[n];
      if(b&&untouched(n,b.quaternion)){var o=n*4;b.quaternion.set(mBase[o],mBase[o+1],mBase[o+2],mBase[o+3]);}
      mOn[n]=false;
    }
    for(n=0;n<9;n++)mCur[n]=0;
  }
  function bodyMotion(){
    var n,m=mTgt,e;
    for(n=0;n<9;n++)m[n]=0;
    if(st==='idle'){
      var br=Math.sin(clk*2.1),nod=Math.max(0,Math.sin(clk*0.9));nod*=nod;nod*=nod;
      m[0]=0.012*br;m[3]=0.022*br;m[6]=-0.02*br+0.045*nod;m[7]=0.03*Math.sin(clk*0.41);m[8]=0.05*Math.sin(clk*0.63);
    }else if(st==='walk'){m[3]=0.03+0.012*Math.sin(clk*7);m[8]=0.02*Math.sin(clk*3.5);}
    else if(st==='run'){m[0]=0.03;m[3]=0.06;m[6]=-0.05;}
    else if(st==='jump'){m[3]=0.05;m[6]=-0.03;}
    else if(st==='block'){m[3]=0.04;m[6]=0.05;}
    else if(st==='hit'||st==='hitLarge'){e=Math.exp(-9*stT)*(st==='hit'?1:1.6);m[3]=-0.07*e;m[6]=-0.14*e;m[8]=0.05*e;}
    var f=1-Math.exp(-12*rdt);
    for(n=0;n<9;n++)mCur[n]+=(m[n]-mCur[n])*f;
    for(n=0;n<3;n++){
      var b=mb[n];if(!b)continue;
      var q=b.quaternion,o=n*4,c=n*3;
      if(!untouched(n,q)){mBase[o]=q.x;mBase[o+1]=q.y;mBase[o+2]=q.z;mBase[o+3]=q.w;}
      var x=mCur[c]*0.5,y=mCur[c+1]*0.5,z=mCur[c+2]*0.5,w=1/Math.sqrt(1+x*x+y*y+z*z);x*=w;y*=w;z*=w;
      var bx=mBase[o],by=mBase[o+1],bz=mBase[o+2],bw=mBase[o+3];
      q.set(bw*x+bx*w+by*z-bz*y,bw*y-bx*z+by*w+bz*x,bw*z+bx*y-by*x+bz*w,bw*w-bx*x-by*y-bz*z);
      mOut[o]=q.x;mOut[o+1]=q.y;mOut[o+2]=q.z;mOut[o+3]=q.w;mOn[n]=true;
    }
  }
  function readJoints(){
    if(hasBones){if(model.updateWorldMatrix)model.updateWorldMatrix(true,true);else model.updateMatrixWorld(true);}
    var ext=0,an=-1,b=ANUBIS_BASICS[st]||ANUBIS_SPECIALS[st];
    if(b){ext=Math.sin(Math.PI*sat(U))*0.45;an=b.anchor==='handL'?5:b.anchor==='footR'?14:8;}
    for(var n=0;n<15;n++){
      var o=n*3,bo=bones[n],ok=false;
      if(bo){
        var e=bo.matrixWorld.elements;
        if(isFinite(e[12])&&isFinite(e[13])&&isFinite(e[14])){J[o]=e[12];J[o+1]=e[13];J[o+2]=e[14];ok=true;}
      }
      if(!ok){J[o]=X+F*(FALLBACK[o]+(n===an?ext:0));J[o+1]=Y+FALLBACK[o+1]+(n===14&&st==='kick'?ext*2:0);J[o+2]=Z+FALLBACK[o+2];}
    }
  }

  /* ---------- escrita de quads ---------- */
  function quad(cell,pl0,a,k,dis,wob,seed,x0,y0,z0,x1,y1,z1,x2,y2,z2,x3,y3,z3){
    a*=INT;
    if(nq>=MAX||!(a>0.012))return;
    if(a>1)a=1;
    var o=nq*12,j=nq*16,p=pl0*6,cx=cell&3,cy=3-(cell>>2),n;
    pos[o]=x0;pos[o+1]=y0;pos[o+2]=z0;pos[o+3]=x1;pos[o+4]=y1;pos[o+5]=z1;
    pos[o+6]=x2;pos[o+7]=y2;pos[o+8]=z2;pos[o+9]=x3;pos[o+10]=y3;pos[o+11]=z3;
    uvs[j]=0;uvs[j+1]=0;uvs[j+4]=1;uvs[j+5]=0;uvs[j+8]=1;uvs[j+9]=1;uvs[j+12]=0;uvs[j+13]=1;
    var ab=a*255|0,kb=sat(k)*255|0,db=sat(dis)*255|0,wb=sat(wob)*255|0,sb=sat(seed)*255|0;
    for(n=0;n<4;n++,j+=4){
      uvs[j+2]=cx;uvs[j+3]=cy;
      cE[j]=pal[p];cE[j+1]=pal[p+1];cE[j+2]=pal[p+2];cE[j+3]=ab;
      cC[j]=pal[p+3];cC[j+1]=pal[p+4];cC[j+2]=pal[p+5];cC[j+3]=kb;
      cP[j]=db;cP[j+1]=wb;cP[j+2]=sb;cP[j+3]=0;
    }
    nq++;
  }
  /* virado pra câmera */
  function bb(c,p,a,k,dis,wob,sd,x,y,z,w,hh,rot){
    var co=Math.cos(rot),si=Math.sin(rot);w*=0.5;hh*=0.5;
    var ex=(RX*co+UX*si)*w,ey=(RY*co+UY*si)*w,ez=(RZ*co+UZ*si)*w,fx=(UX*co-RX*si)*hh,fy=(UY*co-RY*si)*hh,fz=(UZ*co-RZ*si)*hh;
    quad(c,p,a,k,dis,wob,sd,x-ex-fx,y-ey-fy,z-ez-fz,x+ex-fx,y+ey-fy,z+ez-fz,x+ex+fx,y+ey+fy,z+ez+fz,x-ex+fx,y-ey+fy,z-ez+fz);
  }
  /* faixa entre dois pontos */
  function seg(c,p,a,k,dis,wob,sd,ax,ay,az,bx,by,bz,wa,wb){
    var dx=bx-ax,dy=by-ay,dz=bz-az,sx=dy*BZ-dz*BY,sy=dz*BX-dx*BZ,sz=dx*BY-dy*BX,l=Math.sqrt(sx*sx+sy*sy+sz*sz);
    if(l<1e-5)return;
    l=0.5/l;sx*=l;sy*=l;sz*=l;
    quad(c,p,a,k,dis,wob,sd,ax-sx*wa,ay-sy*wa,az-sz*wa,bx-sx*wb,by-sy*wb,bz-sz*wb,bx+sx*wb,by+sy*wb,bz+sz*wb,ax+sx*wa,ay+sy*wa,az+sz*wa);
  }
  /* deitado no chão */
  function gq(c,p,a,k,dis,wob,sd,x,y,z,w,d,rot){
    var co=Math.cos(rot)*0.5,si=Math.sin(rot)*0.5,q=co+si,m=co-si;
    quad(c,p,a,k,dis,wob,sd,x-m*w,y,z+q*d,x+q*w,y,z+m*d,x+m*w,y,z-q*d,x-q*w,y,z-m*d);
  }
  /* em pé, com perspectiva */
  function pl(c,p,a,k,dis,wob,sd,x,y,z,w,hh,yaw,rot){
    var co=Math.cos(rot)*0.5,si=Math.sin(rot)*0.5,q=co+si,m=co-si,cy=Math.cos(yaw)*w,sy=Math.sin(yaw)*w;
    quad(c,p,a,k,dis,wob,sd,x-m*cy,y-q*hh,z+m*sy,x+q*cy,y-m*hh,z-q*sy,x+m*cy,y+q*hh,z-m*sy,x-q*cy,y+m*hh,z+q*sy);
  }
  function sil(a0,p,a,k,dis,wob,wm,back){
    var ox=-KX*back,oz=-KZ*back;
    for(var n=0;n<LIMBS.length;n+=3){
      var A=LIMBS[n]*3,B=LIMBS[n+1]*3,w=LIMBS[n+2]*wm,dx=(a0[B]-a0[A])*0.22,dy=(a0[B+1]-a0[A+1])*0.22,dz=(a0[B+2]-a0[A+2])*0.22;
      seg(C_GLOW,p,a,k,dis,wob,n*0.03,a0[A]-dx+ox,a0[A+1]-dy,a0[A+2]-dz+oz,a0[B]+dx+ox,a0[B+1]+dy,a0[B+2]+dz+oz,w,w);
    }
    bb(C_GLOW,p,a,k,dis,wob,0.9,a0[0]+ox,a0[1]+0.09,a0[2]+oz,0.34*wm,0.42*wm,0);
  }

  /* ---------- partículas (pool fixo) ---------- */
  function sp(c,p,m,x,y,z,vx,vy,vz,life,w,hh,grow,rot,spin,a,k,wob,grav,drag){
    var n,q=null,N=parts.length,id=pCur;
    for(n=0;n<N;n++){id=(pCur+n)%N;if(!parts[id].on){q=parts[id];break;}}
    if(!q){id=pCur;q=parts[id];}
    pCur=(id+1)%N;
    q.on=true;q.c=c;q.p=p;q.m=m;q.x=x;q.y=y;q.z=z;q.vx=vx;q.vy=vy;q.vz=vz;q.t=0;q.l=life;q.w=w;q.h=hh;q.g=grow;q.r=rot;q.s=spin;
    q.a=a;q.k=k;q.wb=wob;q.gr=grav;q.dr=drag;q.sd=rnd();
  }
  function cnt(n){return Math.max(1,Math.round(n*DENS));}
  function rate(n){emAcc+=n*rdt*DENS;var c=emAcc|0;emAcc-=c;return c>4?4:c;}
  function sparks(x,y,z,n,spd,dir,p){
    for(n=cnt(n);n>0;n--){
      var an=rnd()*TAU,v=spd*(0.45+rnd()*0.75);
      sp(C_SPARK,p,1,x,y,z,Math.cos(an)*v+dir*spd*0.55,Math.sin(an)*v+spd*0.2,rn(spd*0.25),0.18+rnd()*0.2,0.16+rnd()*0.2,0.045+rnd()*0.03,-0.4,0,0,1,0.8,0,6,2.6);
    }
  }
  function souls(x,y,z,n,spd){
    for(n=cnt(n);n>0;n--){
      var s=0.17+rnd()*0.12;
      sp(C_SOUL,rnd()<0.28?P_GOLD:P_BLUE,3,x+rn(0.25),y+rn(0.2),z-KZ*0.18,rn(spd),0.5+rnd()*spd,rn(0.15),0.5+rnd()*0.35,s,s*1.35,0.35,rn(0.3),0,0.85,0.88,0.16,-0.6,1.2);
    }
  }
  function runes(x,y,z,n,spd){
    for(n=cnt(n);n>0;n--)sp(C_SCALE+(rnd()*3|0),P_GOLD,0,x+rn(0.2),y+rn(0.25),z,rn(spd),rnd()*spd*0.8,0,0.38+rnd()*0.25,0.17,0.17,0.3,rn(0.4),rn(3),0.95,0.9,0,1.5,2);
  }
  function dust(x,z,n,sprd){
    for(n=cnt(n);n>0;n--){var s=0.24+rnd()*0.2;sp(C_GLOW,P_DUST,4,x+rn(sprd),GY+0.1,z+rn(0.12),rn(1.5),0.3+rnd()*0.5,0,0.32+rnd()*0.22,s,s*0.75,1.1,rn(1),0,0.55,1,0.3,0,3);}
  }
  function fallDust(x,z){
    dust(x,z,8,0.5);
    sp(C_RING,P_BLUE,2,x,GY+0.03,z,0,0,0,0.34,0.8,0.8,1.6,0,0,0.85,0.85,0.08,0,0);
    souls(x,GY+0.3,z,2,0.4);
  }
  function drawParts(){
    for(var n=0;n<parts.length;n++){
      var q=parts[n];if(!q.on)continue;
      q.t+=rdt;if(q.t>=q.l){q.on=false;continue;}
      var d=Math.exp(-q.dr*rdt);q.vx*=d;q.vz*=d;q.vy=q.vy*d-q.gr*rdt;
      q.x+=q.vx*rdt;q.y+=q.vy*rdt;q.z+=q.vz*rdt;q.r+=q.s*rdt;
      if(q.gr>0&&q.y<GY+0.03){q.y=GY+0.03;q.vy=0;q.vx*=0.6;}
      var u=q.t/q.l,a=q.a*(1-u*u),s=1+q.g*u,di=u*u*0.8;
      if(q.m===1){
        var v=Math.sqrt(q.vx*q.vx+q.vy*q.vy+q.vz*q.vz)||1,L=q.w*s/v;
        seg(q.c,q.p,a,q.k,0,q.wb,q.sd,q.x-q.vx*L,q.y-q.vy*L,q.z-q.vz*L,q.x,q.y,q.z,q.h*s,q.h*s);
      }else if(q.m===2)gq(q.c,q.p,a,q.k,di,q.wb,q.sd,q.x,q.y,q.z,q.w*s,q.h*s,q.r);
      else if(q.m===3)bb(q.c,q.p,a*ss(0,0.15,u),q.k,di,q.wb,q.sd,q.x+Math.sin(q.t*9+q.sd*6)*0.05,q.y,q.z,q.w*s,q.h*s,q.r+Math.sin(q.t*7+q.sd*6)*0.18);
      else if(q.m===4)bb(q.c,q.p,a,q.k,0.38+u*0.5,q.wb,q.sd,q.x,q.y,q.z,q.w*s,q.h*s,q.r);
      else bb(q.c,q.p,a,q.k,di,q.wb,q.sd,q.x,q.y,q.z,q.w*s,q.h*s,q.r);
    }
  }

  /* ---------- peças reutilizadas ---------- */
  function once(bit,cond){if(cond&&!(fired&bit)){fired|=bit;return true;}return false;}
  function soulAt(x,y,z,s,p,a,rot,sd){bb(C_SOUL,p,a,0.88,0.05,0.16,sd,x,y,z,s,s*1.35,rot);}
  function portal(x,z,size,a,spin,dis){
    if(a<=0.01)return;
    bb(C_GLOW,P_DEEP,a*0.5,0.7,0.15,0.3,0.7,x-KX*0.42,GY+0.42,z-KZ*0.42,size*1.15,1.15,0);
    gq(C_PORTAL,P_BLUE,a,0.96,dis,0.05,0.1,x,GY+0.02,z,size,size,spin);
    gq(C_RING,P_GOLD,a*0.9,0.92,dis,0,0.3,x,GY+0.03,z,size*0.78,size*0.78,-spin*0.7);
    for(var n=0;n<6;n++){
      var an=n*TAU/6+spin*0.8,s=Math.sin(an);
      bb(C_SCALE+n%3,P_GOLD,a*(0.7+0.3*s),0.92,dis,0,n*0.13,x+Math.cos(an)*size*0.5,GY+0.15,z+s*size*0.5,0.18,0.18,0);
    }
  }

  /* ---------- entrada ---------- */
  function fxEntrance(){
    var t=stT,op=ss(0,0.45,t),cl=ss(2.85,3.35,t),a=op*(1-cl),n,N=cnt(10);
    portal(X,Z,2.15*op*(1-0.35*cl),a,t*1.5,cl*0.8);
    for(n=0;n<5;n++){
      var fa=n*0.7-1.4,fh=(0.7+0.25*Math.sin(t*5+n*2))*bump(0.08,0.4,1.5,2.7,t);
      bb(C_FLAME,n%2?P_BLUE:P_DEEP,a*0.85,0.9,0.1,0.35,n*0.19,X+Math.sin(fa)*0.85,GY+fh*0.5,Z-KZ*0.5,0.5,fh+0.05,Math.sin(t*3+n)*0.1);
    }
    for(n=0;n<N;n++){
      var ph0=n/N,lp=(t*0.42+ph0)%1,an=ph0*TAU*2+t*2.6+lp*5,r=0.98-0.25*lp,c=Math.cos(an)*r,d=Math.sin(an)*r,y=0.1+lp*2.1;
      var al=bump(0,0.15,0.7,1,lp)*a;
      if(d>0&&y>1.2&&y<2.0&&Math.abs(c)<0.36)al*=0.1; /* rosto livre */
      soulAt(X+c,GY+y,Z+KZ*d,0.25*(1-0.25*lp),n%3===0?P_GOLD:P_BLUE,al,-Math.sin(an)*0.45,ph0);
    }
    for(n=rate(9*a);n>0;n--){var ra=rnd()*TAU;sp(C_SPARK,rnd()<0.4?P_GOLD:P_BLUE,1,X+Math.cos(ra)*0.9,GY+0.1,Z+Math.sin(ra)*0.6,-Math.sin(ra)*0.8,1.6+rnd()*1.2,0,0.45,0.16,0.04,0,0,0,0.95,0.8,0,-0.5,0.6);}
    if(once(1,t>=0.02))sp(C_RING,P_BLUE,2,X,GY+0.035,Z,0,0,0,0.45,0.6,0.6,3.4,0,0,0.95,0.85,0.08,0,0);
    if(once(2,t>=0.30&&t<1)){runes(X,GY+0.4,Z-KZ*0.3,4,1.1);sp(C_RING,P_GOLD,2,X,GY+0.04,Z,0,0,0,0.5,1.2,1.2,0.9,0,0,0.9,0.9,0,0,0);}
    if(once(4,t>=3.25)){
      sp(C_SPARK,P_HOT,0,J[15],J[16],J[17]+KZ*0.05,0,0,0,0.2,0.62,0.2,0.3,0.7,0,0.95,0.75,0,0,0);
      sp(C_SPARK,P_HOT,0,J[24],J[25],J[26]+KZ*0.05,0,0,0,0.2,0.62,0.2,0.3,-0.7,0,0.95,0.75,0,0,0);
      sp(C_RING,P_BLUE,2,X,GY+0.03,Z,0,0,0,0.3,0.7,0.7,1.3,0,0,0.85,0.85,0.05,0,0);
      souls(X-F*0.3,GY+0.9,Z,2,0.4);dust(X,Z,3,0.35);
    }
  }

  /* ---------- básicos ---------- */
  function fxBasic(){
    var b=ANUBIS_BASICS[st],hx=J[24],hy=J[25],hz=J[26],fz=Z+KZ*0.16,n;
    if(U>=b.a0-0.12&&U<=b.a1+0.08){
      var o=b.anchor==='handL'?15:b.anchor==='footR'?42:24;
      trailKind=o===42?1:0;trailW=b.trailW;pushTrail(J[o],J[o+1],J[o+2]);
    }
    if(st==='light'){
      if(once(1,U>=b.a0))sp(C_CLAW,P_BLUE,0,X+F*0.70,J[16],fz,F*1.2,0,0,0.15,FR*0.85,0.48,0.25,-FR*0.12,0,1,0.9,0.05,0,0);
    }else if(st==='med'){
      if(once(1,U>=b.a0)){
        sp(C_CLAW,P_HOT,0,X+F*0.72,Y+1.18,fz,F*1.0,-0.4,0,0.21,FR*1.22,0.98,0.22,-FR*0.42,0,1,0.9,0.08,0,0);
        sparks(X+F*0.9,Y+1.15,Z,4,2.6,F,P_BLUE);souls(X+F*0.7,Y+1.1,Z,1,0.6);
      }
    }else if(st==='heavy'){
      var c=ss(0.02,0.46,U)*(1-ss(0.48,0.56,U));
      if(c>0.01){
        var pu=1+0.12*Math.sin(clk*38);
        bb(C_GLOW,P_BLUE,c,0.85,0.08,0.3,0.2,J[15],J[16],J[17],(0.2+0.34*c)*pu,(0.2+0.34*c)*pu,0);
        bb(C_GLOW,P_BLUE,c,0.85,0.08,0.3,0.6,hx,hy,hz,(0.2+0.34*c)*pu,(0.2+0.34*c)*pu,0);
        bb(C_RING,P_GOLD,c*0.85,0.9,0,0,0.4,(hx+J[15])*0.5,(hy+J[16])*0.5,(hz+J[17])*0.5,1.0-0.55*c,1.0-0.55*c,clk*5);
      }
      if(once(1,U>=b.a0)){
        var my=(hy+J[16])*0.5;
        sp(C_WAVE,P_HOT,0,X+F*0.70,my,fz,F*3.4,0,0,0.20,FR*0.85,1.25,0.35,0,0,1,0.9,0.14,0,2);
        sp(C_WAVE,P_DEEP,0,X+F*0.55,my,Z-KZ*0.12,F*3.0,0,0,0.25,FR*1.1,1.5,0.3,0,0,0.9,0.95,0.3,0,2);
        sp(C_GLOW,P_HOT,0,X+F*0.62,my,fz,0,0,0,0.09,0.75,0.75,0.4,0,0,0.85,0.7,0.1,0,0);
        sparks(X+F*0.8,my,Z,7,3.6,F,P_BLUE);sparks(X+F*0.8,my,Z,2,3,F,P_GOLD);souls(X+F*0.8,my,Z,2,0.8);dust(X-F*0.25,Z,3,0.25);
      }
    }else if(st==='low'){
      if(once(1,U>=b.a0)){
        dust(X+F*0.7,Z,5,0.45);
        gq(C_RING,P_BLUE,0,0,0,0,0,0,0,0,0,0,0);
        for(n=0;n<4;n++)sp(C_FLAME,n%2?P_DEEP:P_BLUE,0,X+F*(0.3+n*0.28),GY+0.17,Z+KZ*0.06,F*1.4,0.25,0,0.22+n*0.025,0.26,0.42,0.3,-FR*0.55,0,0.95,0.9,0.4,0,2);
        sparks(X+F*0.9,GY+0.12,Z,3,2.2,F,P_BLUE);
      }
    }else if(st==='air'){
      if(once(1,U>=b.a0)){
        sp(C_CLAW,P_HOT,0,X+F*0.55,Y+0.95,fz,F*1.5,-1.6,0,0.20,FR*1.15,0.9,0.25,-FR*0.95,0,1,0.9,0.08,0,0);
        sparks(X+F*0.6,Y+0.9,Z,4,2.4,F,P_BLUE);souls(X,Y+1.2,Z,1,0.5);
      }
    }else if(st==='kick'){
      if(once(1,U>=b.a0)){
        for(n=0;n<3;n++)sp(C_FLAME,n===1?P_HOT:P_BLUE,0,J[42]-F*n*0.16,J[43]-n*0.14,J[44],-F*0.4,0.7,0,0.22,0.28,0.48,0.3,FR*(0.5+n*0.2),0,0.95,0.88,0.4,0,2);
        sparks(J[42],J[43],J[44],4,2.6,F,P_BLUE);
      }
    }
  }
  function pushTrail(x,y,z){
    if(trailN>0){
      var dx=x-trail[0],dy=y-trail[1],dz=z-trail[2];
      if(dx*dx+dy*dy+dz*dz>2.2)trailN=0;
    }
    for(var n=Math.min(trailN,9);n>0;n--){var o=n*4;trail[o]=trail[o-4];trail[o+1]=trail[o-3];trail[o+2]=trail[o-2];trail[o+3]=trail[o-1];}
    trail[0]=x;trail[1]=y;trail[2]=z;trail[3]=0;
    if(trailN<10)trailN++;
  }
  function drawTrail(){
    var n,LIFE=0.15;
    for(n=0;n<trailN;n++)trail[n*4+3]+=rdt;
    while(trailN>0&&trail[(trailN-1)*4+3]>LIFE)trailN--;
    for(n=0;n<trailN-1;n++){
      var o=n*4,ax=trail[o+4],ay=trail[o+5],az=trail[o+6],bx=trail[o],by=trail[o+1],bz=trail[o+2];
      var fa=1-trail[o+7]/LIFE,fb=1-trail[o+3]/LIFE;if(fa<0)fa=0;
      if(trailKind===1){
        seg(C_BEAM,P_DEEP,fb*0.95,0.92,(1-fb)*0.6,0.35,n*0.09,ax,ay,az,bx,by,bz,trailW*3.2*fa,trailW*3.2*fb);
        seg(C_BEAM,P_BLUE,fb,0.88,(1-fb)*0.4,0.15,n*0.07,ax,ay,az,bx,by,bz,trailW*1.4*fa,trailW*1.4*fb);
      }else{
        var dx=bx-ax,dy=by-ay,dz=bz-az,sx=dy*BZ-dz*BY,sy=dz*BX-dx*BZ,sz=dx*BY-dy*BX,l=Math.sqrt(sx*sx+sy*sy+sz*sz);
        if(l<1e-5)continue;
        l=trailW*0.72/l;sx*=l;sy*=l;sz*=l;
        for(var c=-1;c<2;c++)seg(C_BEAM,c===0?P_HOT:P_BLUE,fb,0.9,(1-fb)*0.35,0.08,(c+2)*0.2,ax+sx*c,ay+sy*c,az+sz*c,bx+sx*c,by+sy*c,bz+sz*c,trailW*0.72*fa,trailW*0.72*fb);
      }
    }
  }

  /* ---------- dash ---------- */
  function fxDash(){
    ghostAcc+=rdt;
    if(once(1,true)||ghostAcc>0.036){
      ghostAcc=0;
      var gh=ghosts[ghostCur];ghostCur=(ghostCur+1)%ghosts.length;gh.t=0;gh.j.set(J);
    }
    for(var n=rate(60);n>0;n--){
      var jn=[2,9,10,12,13,1][rnd()*6|0]*3;
      sp(C_FLAME,rnd()<0.5?P_BLUE:P_DEEP,0,J[jn]-F*0.12,J[jn+1]+rn(0.1),J[jn+2]-KZ*0.12,-F*(0.8+rnd()),0.35,0,0.24,0.24,0.5,0.25,FR*(1.05+rn(0.25)),0,0.9,0.86,0.42,0,2);
    }
    if(once(2,true)){souls(X-F*0.3,Y+0.9,Z,2,0.6);dust(X-F*0.2,Z,3,0.2);}
  }
  function drawGhosts(){
    for(var n=0;n<ghosts.length;n++){
      var gh=ghosts[n];if(gh.t>0.26)continue;
      gh.t+=rdt;
      var q=gh.t/0.26;if(q>=1||gh.t<0.02)continue;
      sil(gh.j,n%2?P_BLUE:P_DEEP,(1-q)*0.72,0.85,q*0.7,0.22,1.12+q*0.25,0.16);
    }
  }

  /* ---------- agarrão ---------- */
  function fxGrab(){
    var d=hasT?F*(TX-X):9,near=d>-0.4&&d<2.4,n;
    if(once(1,stT>=0.18)){
      capX=near?TX:X+F*0.95;capZ=near?TZ:Z;
      sp(C_GLOW,P_HOT,0,capX,GY+0.12,capZ-KZ*0.3,0,0,0,0.16,1.3,0.5,0.5,0,0,0.85,0.75,0.1,0,0);
      sp(C_RING,P_BLUE,2,capX,GY+0.04,capZ,0,0,0,0.3,0.5,0.5,2.6,0,0,0.95,0.85,0.05,0,0);
    }
    if(!(fired&1))return;
    var op=ss(0.18,0.36,stT),a=op*(1-ss(0.82,0.96,U));
    portal(capX,capZ,1.55*op,a,stT*2.4,(1-op)*0.5+ss(0.82,0.96,U)*0.6);
    if(near&&U<0.84){
      for(n=0;n<6;n++){
        var lp=(stT*0.8+n/6)%1,an=n*1.047+stT*3.2,s=Math.sin(an);
        soulAt(TX+Math.cos(an)*0.42,GY+0.12+lp*1.25,TZ+KZ*s*0.42,0.25,n%3===0?P_GOLD:P_BLUE,a*bump(0,0.15,0.75,1,lp)*(s>0?0.72:1),-Math.cos(an)*0.3,n*0.15);
      }
      var gr=a*ss(0.2,0.4,U);
      bb(C_RING,P_BLUE,gr*0.8,0.85,0,0.06,0.2,TX,TY+0.55,TZ+KZ*0.05,0.82,0.20,0.06);
      bb(C_RING,P_GOLD,gr*0.8,0.88,0,0.04,0.5,TX,TY+0.95,TZ+KZ*0.05,0.90,0.20,-0.06);
      /* alminha rindo junto com ele */
      soulAt(X-F*0.48,Y+1.42+Math.abs(Math.sin(clk*9))*0.07,Z-KZ*0.2,0.24,P_GOLD,gr*0.9,Math.sin(clk*9)*0.2,0.8);
    }
    if(U>=0.74&&U<=0.92){trailKind=1;trailW=0.12;pushTrail(J[42],J[43],J[44]);}
    if(near&&once(2,U>=0.84))hitFx('grab',TX-F*0.15,TY+0.95,TZ,false);
  }

  /* ---------- Duat Arrow ---------- */
  function fxArrow(){
    var S=ANUBIS_SPECIALS.duatArrow,hx=J[24],hy=J[25],hz=J[26],n,lp,an;
    var c=ss(0.03,0.46,U)*(1-ss(0.50,0.56,U));
    if(c>0.01){
      var pu=1+0.1*Math.sin(clk*34);
      bb(C_GLOW,P_DEEP,c*0.9,0.85,0.12,0.4,0.1,hx,hy,hz-KZ*0.06,(0.35+0.6*c)*pu,(0.35+0.6*c)*pu,0);
      bb(C_GLOW,P_HOT,c,0.85,0,0.15,0.4,hx,hy,hz+KZ*0.04,0.12+0.30*c,0.12+0.30*c,0);
      bb(C_RING,P_GOLD,c*0.9,0.9,0,0,0.3,hx,hy,hz,1.05-0.55*c,1.05-0.55*c,clk*4);
      for(n=0;n<6;n++){
        lp=(stT*2.4+n/6)%1;an=n*2.4+0.4;var r=0.75*(1-lp),ca=Math.cos(an),sa=Math.sin(an);
        seg(C_SPARK,n%3===0?P_GOLD:P_BLUE,c*lp,0.8,0,0,n*0.1,hx+ca*(r+0.2),hy+sa*(r+0.2),hz,hx+ca*r,hy+sa*r,hz,0.05,0.05);
      }
    }
    if(once(1,U>=S.spawnU)){
      beamY=hy;
      sp(C_GLOW,P_HOT,0,hx+F*0.1,hy,hz+KZ*0.08,0,0,0,0.10,0.8,0.8,0.5,0,0,0.85,0.7,0.1,0,0);
      sparks(hx,hy,hz,7,3.6,F,P_BLUE);dust(X-F*0.3,Z,4,0.25);
    }
    var b=ss(0.50,0.55,U)*(1-ss(0.78,0.88,U));
    if(b>0.01&&(fired&1)){
      var len=S.beamLen*ss(0.50,0.585,U),x1=hx+F*len,wv=1+0.07*Math.sin(clk*46);
      seg(C_BEAM,P_DEEP,b*0.96,0.96,0.06,0.26,0.2,hx,beamY,hz,x1,beamY,hz,S.beamR*1.3*b,S.beamR*2.3*b*wv);
      seg(C_BEAM,P_HOT,b,0.92,0,0.10,0.6,hx,beamY,hz+KZ*0.03,x1,beamY,hz+KZ*0.03,S.beamR*0.6*b,S.beamR*1.05*b*wv);
      bb(C_WAVE,P_BLUE,b,0.92,0.04,0.2,0.4,x1-F*0.12,beamY,hz,FR*0.8,1.05*b*wv,0);
      bb(C_RING,P_BLUE,b,0.88,0,0.05,0.7,hx+F*0.12,beamY,hz+KZ*0.04,0.24,0.85*b,0);
      for(n=0;n<5;n++){
        lp=(stT*1.9+n/5)%1;
        bb(C_SCALE+n%3,P_GOLD,b*bump(0,0.12,0.85,1,lp),0.92,0,0,n*0.2,hx+F*len*lp,beamY+Math.sin(lp*9+stT*14)*0.34,hz+KZ*0.06,0.2,0.2,0);
      }
      for(n=rate(22);n>0;n--)sp(C_SPARK,rnd()<0.3?P_GOLD:P_BLUE,1,hx+F*len*rnd(),beamY+rn(0.3),hz,F*(2+rnd()*2),rn(1.2),0,0.2,0.24,0.045,0,0,0,0.95,0.8,0,0,1);
    }
    if(once(2,U>=0.84))for(n=0;n<3;n++)souls(hx+F*(0.9+n*1.2),beamY,hz,1,0.3);
  }

  /* ---------- Infinite Mirror + passiva ---------- */
  function fxMirror(){
    var S=ANUBIS_SPECIALS.infiniteMirror,op=ss(0.04,0.34,U)*(1-ss(0.88,1,U));
    if(op<=0.01)return;
    var dx=hasT?F*(TX-X):S.reach,ex=X+F*Math.max(0.6,Math.min(S.reach,dx)),ey=(hasT?TY:Y)+1.12,ez=hasT?TZ:Z;
    var ga=bump(0.10,0.18,0.38,0.46,U),b=ss(0.45,0.50,U)*(1-ss(0.80,0.88,U)),N=3+Math.round(3*W),m,n;
    for(m=-1;m<2;m+=2){
      var mx=X+m*0.95,my=Y+1.18+Math.sin(clk*2.4+m)*0.03,mz=Z-KZ*0.32,yaw=F*0.42,sd=0.3+m*0.2;
      bb(C_GLOW,P_DEEP,op*(0.38+0.42*W),0.75,0.05,0.2,sd,mx,my,mz-KZ*0.12,1.35+0.45*W,2.2+0.35*W,0);
      pl(C_GLASS,W>0.5||b>0.3?P_HOT:P_BLUE,op*0.94,0.96,(1-op)*0.6,0.05+0.12*b,sd,mx,my,mz,1.05,1.85*op,yaw,0);
      pl(C_FRAME,P_GOLD,op,0.95,(1-op)*0.5,0,sd,mx,my,mz+KZ*0.03,1.05,1.85*op,yaw,0);
      for(n=0;n<N;n++){
        var an=n*TAU/N+clk*(1.4+W)*m;
        bb(C_SCALE+n%3,P_GOLD,op*(0.75+0.25*W),0.92,0,0,n*0.12,mx+Math.cos(an)*0.60,my+Math.sin(an)*1.02,mz+KZ*0.05,0.15+0.05*W,0.15+0.05*W,0);
      }
      /* o dano que ele causou sai dele e entra no espelho... */
      if(ga>0.01)for(n=0;n<4;n++){
        var l0=(stT*2.2+n*0.25+(m>0?0.12:0))%1,l1=Math.min(1,l0+0.09),a0=Math.sin(l0*Math.PI)*0.35*m,a1=Math.sin(l1*Math.PI)*0.35*m;
        seg(C_SPARK,n&1?P_GOLD:P_BLUE,ga,0.85,0,0,n*0.2,ex+(mx-ex)*l0,ey+(my-ey)*l0+a0,ez+(mz-ez)*l0,ex+(mx-ex)*l1,ey+(my-ey)*l1+a1,ez+(mz-ez)*l1,0.09,0.09);
      }
      /* ...e volta em feixe */
      if(b>0.01){
        var g=ss(0.45,0.52,U),fx=mx+(ex-mx)*g,fy=my+(ey-my)*g,fz=mz+(ez-mz)*g,w=0.24+0.14*W;
        seg(C_BEAM,P_DEEP,b*0.95,0.95,0.05,0.24,sd,mx,my,mz+KZ*0.06,fx,fy,fz,w*1.1,w*1.9);
        seg(C_BEAM,P_HOT,b,0.9,0,0.08,sd+0.2,mx,my,mz+KZ*0.08,fx,fy,fz+KZ*0.02,w*0.5,w*0.85);
        bb(C_GLOW,P_HOT,b*0.8,0.75,0,0.1,sd,mx,my,mz+KZ*0.09,0.45+0.2*W,0.45+0.2*W,0);
        var rl=(stT*2.1+(m>0?0.5:0))%1;
        bb(C_SCALE+(m>0?0:1),P_GOLD,b*bump(0,0.1,0.85,1,rl),0.92,0,0,0.5,mx+(fx-mx)*rl,my+(fy-my)*rl,mz+(fz-mz)*rl+KZ*0.1,0.22,0.22,0);
      }
      if(once(m>0?1:2,U>=0.45)){sparks(mx,my,mz,4,2.6,F,P_BLUE);sparks(mx,my,mz,2+3*W,2.2,F,P_GOLD);}
      if(once(m>0?4:8,U>=0.90)){sparks(mx,my,mz,4,1.8,0,P_GOLD);souls(mx,my,mz,1,0.4);}
    }
  }

  /* ---------- Final Rift ---------- */
  function fxRift(){
    var hx=J[24],hy=J[25],hz=J[26],c=ss(0.16,0.46,U)*(1-ss(0.48,0.52,U));
    if(c>0.01){
      bb(C_CRESCENT,P_DEEP,c*0.9,0.95,0.15,0.45,0.2,hx-F*0.05,hy,hz-KZ*0.05,FR*1.15*c,1.5*c,FR*0.35);
      bb(C_CRESCENT,P_BLUE,c,0.92,0.05,0.25,0.6,hx+F*0.05,hy,hz+KZ*0.03,FR*0.85*c,1.15*c,-FR*0.15);
      for(var n=rate(16);n>0;n--){var a=rnd()*TAU;sp(C_SPARK,rnd()<0.35?P_GOLD:P_BLUE,1,hx+Math.cos(a)*0.6,hy+Math.sin(a)*0.6,hz,-Math.cos(a)*2.6,-Math.sin(a)*2.6,0,0.2,0.16,0.04,0,0,0,0.95,0.8,0,0,0);}
    }
    if(once(1,U>=ANUBIS_SPECIALS.finalRift.spawnU)){
      rift.on=true;rift.f=F;rift.x=hx+F*0.2;rift.y=Y+1.1;rift.z=Z;rift.d=0;
      sp(C_RING,P_BLUE,0,hx+F*0.15,Y+1.1,hz,0,0,0,0.2,0.3,1.0,0.8,0,0,0.9,0.85,0.06,0,0);
      sparks(hx,hy,hz,6,3.2,F,P_BLUE);dust(X-F*0.25,Z,3,0.2);
    }
  }
  function drawRift(s){
    if(!rift.on)return;
    var f=rift.f,fr=f*RS,mv=RIFT_VX*rdt,n;
    rift.d+=mv;
    rift.x=num(s.projX,rift.x+f*mv);rift.y=num(s.projY,rift.y);rift.z=num(s.projZ,rift.z);
    if(rift.d>=RIFT_REACH){rift.on=false;souls(rift.x,rift.y,rift.z,2,0.4);return;}
    var a=sat(0.55+rift.d*2)*(1-ss(RIFT_REACH-0.6,RIFT_REACH,rift.d)),x=rift.x,y=rift.y,z=rift.z,w=Math.sin(clk*17);
    gq(C_GLOW,P_DEEP,a*0.6,0.8,0.1,0.3,0.3,x-f*0.2,GY+0.025,z,1.7,0.6,0);
    for(n=0;n<4;n++)bb(C_FLAME,n%2?P_BLUE:P_DEEP,a*0.9,0.88,0.12,0.45,n*0.21,x-f*(0.42+0.1*(n%2)),y+0.62-n*0.42,z-KZ*0.05,0.42,0.85+0.12*Math.sin(clk*21+n*2),fr*(1.57+(n-1.5)*0.16));
    bb(C_CRESCENT,P_DEEP,a*0.9,0.96,0.12,0.42,0.2,x-f*0.2,y+0.07,z-KZ*0.03,fr*1.5,2.05,fr*(0.17+0.05*w));
    bb(C_CRESCENT,P_BLUE,a,0.95,0.02,0.16,0.6,x,y,z,fr*1.25,1.75,-fr*(0.08+0.03*w));
    bb(C_CRESCENT,P_HOT,a*0.95,0.88,0.16,0.25,0.8,x+f*0.10,y-0.10,z+KZ*0.03,fr*0.8,1.05,fr*0.24);
    for(n=rate(20);n>0;n--)sp(C_SPARK,rnd()<0.45?P_GOLD:P_BLUE,1,x-f*0.3,y+rn(0.8),z,-f*(0.6+rnd()*1.5),rn(0.8),0,0.28,0.18,0.045,0,0,0,0.95,0.8,0,2,1);
    if(rnd()<rdt*7*DENS)souls(x-f*0.4,y,z,1,0.4);
  }

  /* ---------- Eternal Howl ---------- */
  function fxHowl(){
    var p=phT,hx=J[0]+F*0.12,hy=J[1]+0.12,hz=J[2],n,lp,an,r;
    var inh=ph==='dash'?ss(0,0.4,p):ph==='cine'?1-ss(1.0,1.3,p):0;
    if(inh>0.01)for(n=0;n<7;n++){
      lp=(clk*1.1+n/7)%1;an=n*2.4;r=2.0*(1-lp);
      var sx=hx+Math.cos(an)*r,sy=Math.max(GY+0.15,hy-0.15+Math.sin(an)*r*0.8);
      soulAt(sx,sy,hz-KZ*0.35,0.26*(1-0.55*lp),n%3===0?P_GOLD:P_BLUE,inh*bump(0,0.2,0.8,1,lp),-Math.cos(an)*0.8,n*0.13);
    }
    if(ph==='recover'){for(n=rate(4*(1-ss(0,0.6,p)));n>0;n--)souls(X+rn(0.5),GY+0.4,Z,1,0.4);return;}
    var A=ph==='dash'?ss(0,0.5,p)*0.6:0.6+0.4*ss(0,0.8,p);
    if(ph==='cine')A*=1-ss(2.05,2.5,p);
    if(A>0.01){
      bb(C_GLOW,P_DEEP,A*0.6,0.8,0.1,0.3,0.2,X,Y+1.05,Z-KZ*0.55,2.3,2.9,0);
      gq(C_RING,P_GOLD,A*0.9,0.92,0,0,0.4,X,GY+0.03,Z,1.9,1.9,clk*1.6);
      gq(C_RING,P_BLUE,A*0.9,0.88,0,0.06,0.1,X,GY+0.025,Z,2.5,2.5,-clk*1.1);
      for(n=0;n<5;n++){
        var fh=(1.1+0.35*Math.sin(clk*7+n*1.9))*A*(n===2?1.35:1);
        bb(C_FLAME,n%2?P_BLUE:P_DEEP,A*0.85,0.88,0.12,0.42,n*0.17,X+(n-2)*0.36,GY+fh*0.5,Z-KZ*0.42,0.62,fh,Math.sin(clk*4+n)*0.12);
      }
    }
    if(ph!=='cine')return;
    /* uivo: anéis saindo da boca erguida */
    var ha=bump(0.95,1.1,1.7,1.95,p);
    if(ha>0.01)for(n=0;n<4;n++){
      lp=((p-0.95)*2.1+n/4)%1;
      pl(C_RING,n%2?P_BLUE:P_TECH,ha*bump(0,0.12,0.6,1,lp),0.86,lp*0.3,0.08,n*0.2,hx+F*lp*1.35,hy+0.05+lp*0.3,hz-KZ*0.05,0.22+0.4*lp,0.35+1.35*lp,0,0);
    }
    if(once(1,p>=1.75)){
      sp(C_RING,P_HOT,2,X,GY+0.04,Z,0,0,0,0.5,1.2,1.2,4.2,0,0,1,0.85,0.08,0,0);
      sp(C_GLOW,P_HOT,0,X+F*0.6,Y+1.2,Z-KZ*0.4,0,0,0,0.13,2.0,2.0,0.5,0,0,0.8,0.75,0.12,0,0);
      sparks(X+F*0.6,Y+1.1,Z,14,5,F,P_BLUE);sparks(X+F*0.6,Y+1.1,Z,5,4,F,P_GOLD);runes(X+F*0.6,Y+1.2,Z-KZ*0.3,4,2);dust(X,Z,6,0.7);
    }
    var q=(p-1.75)/0.62;
    if(q>0&&q<1.3){
      var e=1-(1-sat(q))*(1-sat(q)),fx=X+F*(0.7+HOWL_SWEEP*e),wa=1-ss(0.8,1.3,q);
      seg(C_BEAM,P_DEEP,wa*0.8,0.9,0.12,0.4,0.3,X+F*0.3,GY+0.22,Z-KZ*0.5,fx,GY+0.28,Z-KZ*0.5,0.4,1.1);
      for(n=0;n<7;n++){
        var bx=fx-F*(0.35+n*0.5);if(F*(bx-X)<0.2)continue;
        var hh=(1.5-n*0.13)*(1+0.18*Math.sin(clk*19+n*2.3));
        bb(C_FLAME,n%2?P_DEEP:P_BLUE,wa*(1-n*0.1),0.9,0.1+0.05*n,0.45,n*0.14,bx,GY+hh*0.5,Z-KZ*(0.45+0.1*(n%3)),0.75,hh,FR*0.32);
      }
      for(n=2;n>=0;n--){
        var wh=3.2-n*0.45;
        bb(C_WAVE,n===0?P_HOT:n===1?P_BLUE:P_DEEP,wa*(1-n*0.12),0.94,0.03+n*0.07+ss(0.8,1.3,q)*0.6,0.18+n*0.1,n*0.3,fx-F*n*0.5,GY+wh*0.47,Z-KZ*(0.4+n*0.08),FR*(1.8-n*0.15),wh,0);
      }
      bb(C_WAVE,P_BLUE,wa*0.4,0.8,0.25,0.3,0.9,fx+F*0.05,GY+0.55,Z+KZ*0.4,FR*0.8,1.1,0);
      for(n=rate(46*wa);n>0;n--)sp(C_SPARK,rnd()<0.3?P_GOLD:P_BLUE,1,fx-F*rnd()*0.8,GY+rnd()*2.2,Z-KZ*0.25,F*(2+rnd()*3),1+rnd()*2.4,0,0.36,0.28,0.06,0,0,0,1,0.85,0,7,0.8);
      if(rnd()<rdt*14*DENS)souls(fx-F*0.6,GY+0.9,Z-KZ*0.2,1,1.0);
      if(rnd()<rdt*16*DENS)dust(fx-F*0.3,Z,1,0.3);
    }
    if(hasT&&once(2,p>=2.28))fallDust(TX,TZ);
  }

  /* ---------- Gate of the Eternal ---------- */
  function fxGate(){
    if(ph!=='cine')return;
    var p=phT,n,lp,an;
    if(once(1,true)){capX=hasT?TX+F*1.05:X+F*2.8;capZ=hasT?TZ:Z;}
    var gx=capX,gz=capZ-KZ*0.62,o=ss(0.05,0.62,p),sh=ss(2.42,2.75,p),a=o*(1-sh),yaw=F*0.40,cy=Math.cos(yaw),sy=Math.sin(yaw);
    var pull=ss(0.70,1.1,p)*(1-ss(2.30,2.45,p)),H=3.5*(0.15+0.85*o),shk=pull*0.012*Math.sin(clk*60),imp=ss(2.28,2.45,p);
    if(a>0.01){
      bb(C_GLOW,P_DEEP,a*(0.5+0.25*pull),0.8,0.08,0.25,0.3,gx,GY+1.6,gz-KZ*0.3,3.7,4.1,0);
      gq(C_PORTAL,P_DEEP,a*0.8,0.9,sh*0.6,0.06,0.5,gx,GY+0.02,gz+KZ*0.3,2.3,1.5,clk*1.4);
      pl(C_PORTAL,imp>0.4?P_HOT:P_BLUE,a,0.96,sh*0.8,0.06+0.1*pull,0.1,gx+shk,GY+H*0.38,gz,1.55*(1-0.35*imp),H*0.74*(1-0.2*imp),yaw,-clk*(1.6+3*pull)*F);
      pl(C_GATE,P_BLUE,a,0.96,(1-o)*0.7+sh*0.9,0.03,0.6,gx+shk,GY+H*0.5,gz+KZ*0.03,2.75,H,yaw,0);
      for(n=0;n<8;n++){
        var lx=(n<4?-1:1)*0.82,ly=0.55+(n%4)*0.72,ra=ss(0.35+n*0.06,0.55+n*0.06,p)*(1-sh)*(0.82+0.18*Math.sin(clk*6+n));
        bb(C_SCALE+n%3,P_GOLD,ra,0.94,sh*0.6,0,n*0.1,gx+lx*cy+shk,GY+ly*H/3.5,gz-lx*sy+KZ*0.09,0.30,0.30,0);
      }
      bb(C_JACKAL,P_GOLD,ss(0.7,0.9,p)*(1-sh),0.94,sh*0.6,0,0.4,gx+shk,GY+H*0.985,gz+KZ*0.1,FR*0.46,0.46,0);
      for(n=0;n<8;n++){
        lp=(clk*(0.55+0.5*pull)+n/8)%1;an=n*2.4+lp*3.2;var r=2.4*(1-lp);
        soulAt(gx-F*Math.abs(Math.cos(an))*r,Math.max(GY+0.2,GY+1.35+Math.sin(an)*r*0.62),gz+KZ*(0.08-0.2*(1-lp)),0.32*(1-0.65*lp),n%3===0?P_GOLD:P_BLUE,a*bump(0,0.15,0.8,1,lp),F*RS*(0.9-lp),n*0.12);
      }
    }
    if(once(2,p>=0.10)){sp(C_RING,P_BLUE,2,gx,GY+0.03,gz+KZ*0.3,0,0,0,0.45,0.8,0.8,3,0,0,0.9,0.85,0.06,0,0);dust(gx,gz,5,1);}
    /* linhas douradas: agarram aos 0,70 e puxam até 2,30 */
    var g=ss(0.42,0.70,p),la=g*(1-ss(2.36,2.45,p));
    if(la>0.01&&hasT){
      for(n=0;n<5;n++){
        var ax=gx+shk,ay=GY+0.5+n*0.42,az=gz+KZ*0.08,bx=ax+(TX-ax)*g,by=ay+(TY+0.35+n*0.27-ay)*g,bz=az+(TZ-az)*g;
        var sag=(1-pull)*0.22*(n%2?1:-1)+pull*0.03*Math.sin(clk*48+n*2),mx=(ax+bx)*0.5,my=(ay+by)*0.5+sag,mz=(az+bz)*0.5;
        seg(C_BEAM,P_GOLD,la,0.94,0,0.05,n*0.2,ax,ay,az,mx,my,mz,0.10,0.085);
        seg(C_BEAM,P_GOLD,la,0.94,0,0.05,n*0.2,mx,my,mz,bx,by,bz,0.085,0.07);
        bb(C_SPARK,P_GOLD,la,0.88,0,0,0.3,bx,by,bz+KZ*0.05,0.3,0.13,clk*3+n);
      }
      if(p>=0.66){
        bb(C_RING,P_GOLD,la*0.9,0.92,0,0.03,0.2,TX,TY+0.72,TZ+KZ*0.05,0.80,0.18,0.08);
        bb(C_RING,P_GOLD,la*0.9,0.92,0,0.03,0.6,TX,TY+1.12,TZ+KZ*0.05,0.86,0.18,-0.08);
      }
      if(once(4,p>=0.70)){sparks(TX,TY+1,TZ,7,2.8,0,P_GOLD);sp(C_RING,P_GOLD,0,TX,TY+0.95,TZ+KZ*0.1,0,0,0,0.22,1.5,1.5,-0.55,0,0,0.95,0.9,0,0,0);}
      for(n=rate(16*pull);n>0;n--)sp(C_SPARK,rnd()<0.5?P_GOLD:P_BLUE,1,TX+rn(0.3),TY+0.3+rnd()*1.2,TZ,F*(2.4+rnd()*2),rn(0.6),0,0.24,0.2,0.045,0,0,0,0.95,0.82,0,0,0);
    }
    if(once(8,p>=2.45)){
      var ez=gz+KZ*0.25;
      sp(C_GLOW,P_HOT,0,gx,GY+1.35,gz-KZ*0.05,0,0,0,0.15,2.5,2.5,0.45,0,0,0.85,0.78,0.12,0,0);
      sp(C_RING,P_HOT,0,gx,GY+1.35,ez,0,0,0,0.34,1.0,1.0,3.0,0,0,1,0.86,0.08,0,0);
      sp(C_RING,P_GOLD,0,gx,GY+1.35,ez,0,0,0,0.44,0.7,0.7,3.4,0.6,0,0.95,0.9,0.03,0,0);
      sp(C_RING,P_BLUE,2,gx,GY+0.04,gz+KZ*0.4,0,0,0,0.5,1.0,1.0,4,0,0,0.95,0.86,0.06,0,0);
      for(n=0;n<5;n++)sp(C_FLAME,n%2?P_DEEP:P_BLUE,0,gx+(n-2)*0.42,GY+0.75,gz,(n-2)*0.9,1.0,0,0.4,0.8,1.5,0.35,-(n-2)*0.24*RS,0,0.95,0.88,0.45,0,1);
      sparks(gx,GY+1.3,ez,16,5.5,-F*0.5,P_BLUE);sparks(gx,GY+1.3,ez,9,4.8,-F*0.5,P_GOLD);
      runes(gx,GY+1.6,ez,6,3);souls(gx,GY+1.2,ez,5,1.6);dust(gx,gz,6,1);
    }
    if(hasT&&once(16,p>=2.95))fallDust(TX,TZ);
  }

  /* ---------- locomoção, defesa, dano ---------- */
  function fxMove(){
    var n;
    if(st==='idle'){if(rnd()<rdt*0.75*DENS)souls(X-F*0.28,Y+0.75,Z-KZ*0.15,1,0.25);}
    else if(st==='walk'){if(rnd()<rdt*1.1*DENS)souls(X-F*0.25,Y+0.6,Z-KZ*0.15,1,0.25);}
    else if(st==='run'){
      for(n=rate(9);n>0;n--){
        var o=rnd()<0.5?33:42;if(J[o+1]>GY+0.24)continue;
        sp(C_FLAME,rnd()<0.5?P_BLUE:P_DEEP,0,J[o]-F*0.1,GY+0.13,J[o+2],-F*0.8,0.3,0,0.2,0.18,0.3,0.2,FR*0.8,0,0.85,0.88,0.4,0,2);
        dust(J[o]-F*0.12,J[o+2],1,0.06);
      }
    }else if(st==='jump'){if(once(1,true)){dust(X,Z,4,0.25);sp(C_RING,P_BLUE,2,X,GY+0.03,Z,0,0,0,0.25,0.45,0.45,1.3,0,0,0.75,0.85,0.05,0,0);}}
    else if(st==='block'){
      var a=ss(0,0.08,stT);
      pl(C_RING,P_TECH,a*0.72,0.88,0.05,0.06,0.3,X+F*0.46,Y+1.08,Z,0.34,1.45,0,0);
      bb(C_FEATHER,P_GOLD,a*0.75,0.92,0,0,0.3,X+F*0.50,Y+0.72+0.03*Math.sin(clk*4),Z+KZ*0.05,0.2,0.2,0);
    }else if(st==='hit'){if(once(1,true))souls(X-F*0.15,Y+1,Z,1,0.7);}
    else if(st==='hitLarge'){if(once(1,true)){souls(X-F*0.2,Y+1,Z,3,1);dust(X-F*0.2,Z,3,0.25);}}
    else if(st==='ko'){
      if(once(1,stT>=0.45))dust(J[6],J[8],6,0.45);
      if(stT<1.6&&rnd()<rdt*3*DENS)souls(J[6],J[7]+0.15,J[8],1,0.35);
    }
  }

  /* ---------- impacto ---------- */
  function hitFx(type,x,y,z,blk){
    var pw=HIT_POWER[type]||0.7,fz=z+KZ*0.24,bz=z-KZ*0.4;
    if(blk){
      sp(C_RING,P_TECH,0,x,y,fz,0,0,0,0.18,0.3+0.12*pw,0.7+0.3*pw,0.5,0,0,0.9,0.86,0.04,0,0);
      sp(C_SPARK,P_TECH,0,x,y,fz,0,0,0,0.12,0.6,0.18,0.3,1.2,0,0.9,0.8,0,0,0);
      sparks(x,y,fz,3+3*pw,2.4,-F*0.6,P_TECH);runes(x,y,fz,1,0.8);
      return;
    }
    sp(C_GLOW,P_HOT,0,x,y,fz,0,0,0,0.10,0.42+0.46*pw,0.42+0.46*pw,0.4,0,0,0.85,0.75,0.1,0,0);
    sp(C_RING,P_BLUE,0,x,y,fz,0,0,0,0.18+0.10*pw,0.4+0.15*pw,0.4+0.15*pw,1.5+pw*0.7,0,0,0.95,0.86,0.06,0,0);
    sp(C_SPARK,P_HOT,0,x,y,fz,0,0,0,0.13,0.9+0.7*pw,0.2+0.1*pw,0.3,-FR*0.5,0,1,0.82,0,0,0);
    if(type==='light'||type==='med'||type==='air')sp(C_CLAW,P_HOT,0,x,y,fz+KZ*0.02,F*0.6,0,0,0.20,FR*(0.5+0.6*pw),0.35+0.55*pw,0.25,-FR*(0.3+rnd()*0.4),0,1,0.92,0.06,0,0);
    sparks(x,y,fz,4+8*pw,2.4+2*pw,F,P_BLUE);sparks(x,y,fz,1+3*pw,2+1.6*pw,F,P_GOLD);
    if(pw>=0.8)souls(x,y,z,pw>=1?3:1,0.9);
    if(type==='low')dust(x,z,4,0.3);
    if(type==='heavy'||type==='grab'){
      sp(C_WAVE,P_BLUE,0,x+F*0.15,y,bz+KZ*0.2,F*2.6,0,0,0.24,FR*0.9,1.4,0.4,0,0,0.95,0.92,0.2,0,1.5);
      dust(x,z,4,0.35);
    }
    if(type==='duatArrow'||type==='infiniteMirror'||type==='finalRift'){
      var gl=type==='duatArrow'?C_SCALE:type==='infiniteMirror'?C_FEATHER:C_JACKAL;
      sp(gl,P_GOLD,0,x,y+0.15,bz,0,0.25,0,0.42,(gl===C_JACKAL?FR:1)*0.95,0.95,0.25,0,0,0.95,0.92,0,0,0);
      runes(x,y,z,2,1.6);
      if(type==='finalRift'){
        sp(C_SPARK,P_DEEP,0,x,y,bz+KZ*0.1,0,0,0,0.38,2.5,0.75,0.15,FR*1.25,0,1,0.96,0.25,0,0);
        sp(C_SPARK,P_HOT,0,x,y,fz,0,0,0,0.26,2.1,0.26,0.1,FR*1.25,0,1,0.88,0.12,0,0);
      }
    }
    if(pw>1.4){
      sp(C_RING,P_GOLD,0,x,y,bz+KZ*0.1,0,0,0,0.4,0.8,0.8,2.4,0,0,0.95,0.9,0.03,0,0);
      runes(x,y,z,3,2.2);dust(x,z,5,0.5);
    }
  }

  /* ---------- ciclo ---------- */
  function basis(){
    var e=camera.matrixWorld.elements;
    RX=e[0];RY=e[1];RZ=e[2];UX=e[4];UY=e[5];UZ=e[6];BX=e[8];BY=e[9];BZ=e[10];
    var l=Math.sqrt(BX*BX+BZ*BZ);
    if(l>1e-4){KX=BX/l;KZ=BZ/l;}else{KX=0;KZ=1;}
    RS=RX>=0?1:-1;
  }
  function enter(prev){
    fired=0;stT=0;ph='';phT=0;ultT=0;ghostAcc=0;trailN=0;
    if((prev==='jump'||prev==='air')&&st!=='jump'&&st!=='air'&&Y-GY<0.15){dust(X,Z,4,0.3);sp(C_RING,P_BLUE,2,X,GY+0.03,Z,0,0,0,0.24,0.5,0.5,1.1,0,0,0.7,0.85,0.05,0,0);}
    if(prev==='entrance'&&lastT<3.2)for(var n=0;n<parts.length;n++)if(parts[n].on)parts[n].l=Math.min(parts[n].l,parts[n].t+0.12);
  }
  function commit(){
    for(var n=0;n<attrs.length;n++){
      var a=attrs[n],c=nq*4*a.itemSize;
      if(a.clearUpdateRanges){a.clearUpdateRanges();a.addUpdateRange(0,c);}
      else if(a.updateRange){a.updateRange.offset=0;a.updateRange.count=c;}
      a.needsUpdate=true;
    }
    geo.setDrawRange(0,nq*6);mesh.visible=nq>0;
  }
  function step(dt,s){
    s=s||EMPTY;dt=num(dt,0);rdt=dt<0?0:dt>0.1?0.1:dt;
    clk+=rdt;uTime=(uTime+rdt)%25;mat.uniforms.uTime.value=uTime;
    nq=0;basis();
    X=num(s.x,X);Y=num(s.y,0);Z=num(s.z,0);F=num(s.facing,1)<0?-1:1;FR=F*RS;GY=num(s.groundY,0);
    hasT=typeof s.tx==='number'&&isFinite(s.tx);
    if(hasT){TX=s.tx;TY=num(s.ty,GY);TZ=num(s.tz,Z);}
    W=sat(num(s.passiveDealt,est)/ANUBIS_MOVEMENT.passive.mirrorBonusDivisor);
    var ns=s.state||'idle';if(ns==='gate')ns='gateEternal';if(ns==='walkback')ns='walk';
    var ult=ns==='eternalHowl'||ns==='gateEternal',tt=num(s.t,-1),prev=st,fresh=ns!==st;
    if(!fresh){
      if(ult)fresh=s.phase==='dash'&&ph!=='dash'&&ph!=='';
      else fresh=tt>=0&&tt+0.03<lastT;
    }
    st=ns;
    if(fresh)enter(prev);else stT+=rdt;
    if(tt>=0)stT=tt;
    lastT=stT;
    var D=ANUBIS_BASICS[st]||ANUBIS_SPECIALS[st];
    U=sat(num(s.u,stT/(D?D.dur:1.1)));
    if(ult){
      if(s.phase){if(s.phase!==ph){ph=s.phase;phT=0;}else phT+=rdt;}
      else{
        var K=st==='eternalHowl'?ANUBIS_ULTIMATE_ETERNAL_HOWL:ANUBIS_ULTIMATE_GATE_OF_THE_ETERNAL;
        if(!fresh)ultT+=rdt;
        if(ultT<K.dashDur){ph='dash';phT=ultT;}
        else if(ultT<K.dashDur+K.cineDur){ph='cine';phT=ultT-K.dashDur;}
        else{ph='recover';phT=ultT-K.dashDur-K.cineDur;}
      }
    }
    if(useMotion&&hasBones)bodyMotion();
    readJoints();

    /* sombra de contato + contorno escuro atrás do corpo */
    var vis=st==='entrance'?ss(0.35,1.0,stT):1,air=sat((Y-GY)/2),ko=st==='ko';
    gq(C_GLOW,P_INK,0.5*vis*(1-0.6*air),1,0,0,0,ko?J[6]:X,GY+0.012,ko?J[8]:Z,(ko?1.7:1.15)*(1-0.3*air),0.6*(1-0.3*air),0);
    if(st!=='dash')sil(J,P_INK,0.38*vis*(ko?0.5:1),1,0,0.05,1.5,0.22);

    if(st==='entrance')fxEntrance();
    else if(ANUBIS_BASICS[st])fxBasic();
    else if(st==='dash')fxDash();
    else if(st==='grab')fxGrab();
    else if(st==='duatArrow')fxArrow();
    else if(st==='infiniteMirror')fxMirror();
    else if(st==='finalRift')fxRift();
    else if(st==='eternalHowl')fxHowl();
    else if(st==='gateEternal')fxGate();
    else fxMove();

    drawRift(s);drawGhosts();drawTrail();
    /* garras sempre vivas, discretas */
    if(!ko&&vis>0.05){
      var gp=(0.42+0.08*Math.sin(clk*3.2))*vis;
      bb(C_GLOW,P_TECH,gp,0.75,0.05,0.2,0.3,J[15],J[16],J[17],0.21,0.21,0);
      bb(C_GLOW,P_TECH,gp,0.75,0.05,0.2,0.7,J[24],J[25],J[26],0.21,0.21,0);
    }
    drawParts();
    commit();
  }
  function clear(){
    var n;
    for(n=0;n<parts.length;n++)parts[n].on=false;
    for(n=0;n<ghosts.length;n++)ghosts[n].t=9;
    rift.on=false;trailN=0;emAcc=0;fired=0;st='';ph='';stT=0;lastT=0;phT=0;ultT=0;est=0;W=0;nq=0;
    geo.setDrawRange(0,0);mesh.visible=false;
    restoreBones();
  }
  var fx={active:true};
  function kill(){
    if(!fx.active)return;
    fx.active=false;
    try{clear();}catch(e){}
    try{if(mesh.parent)mesh.parent.remove(mesh);}catch(e){}
    try{geo.dispose();mat.dispose();}catch(e){}
    releaseAtlas(guard.atlas);guard.atlas=null;
    model=null;bones.length=0;mb=[];hasBones=false;
  }
  function safe(fn){
    try{fn();}catch(e){
      if(global.console&&global.console.warn)global.console.warn('[Anubis FX] camada desligada:',e);
      kill();
    }
  }
  fx.update=function(dt,s){if(fx.active)safe(function(){step(dt,s);});};
  fx.impact=function(type,x,y,z,defended){
    if(!fx.active)return;
    safe(function(){
      if(type==='gate')type='gateEternal';
      if(!defended)est+=dmgOf(type);
      if(type==='finalRift')rift.on=false;
      if(type==='grab'&&st==='grab'){if(fired&2)return;fired|=2;}
      hitFx(type,num(x,hasT?TX:X+F),num(y,(hasT?TY:Y)+1.05),num(z,hasT?TZ:Z),!!defended);
    });
  };
  fx.reset=function(){if(fx.active)safe(clear);};
  fx.dispose=kill;
  mesh.visible=false;
  scene.add(mesh);
  return fx;
}
function createLayer(opts){
  var guard={atlas:null};
  try{return buildLayer(opts||{},guard);}
  catch(e){
    if(guard.atlas)releaseAtlas(guard.atlas);
    if(global.console&&global.console.warn)global.console.warn('[Anubis FX] createLayer falhou, usando efeitos antigos:',e);
    return null;
  }
}
Object.defineProperty(ANUBIS_EFFECTS,'createLayer',{value:createLayer,enumerable:false,writable:true,configurable:true});

var api={GUARD_AN:GUARD_AN,ANUBIS_MOVEMENT:ANUBIS_MOVEMENT,ANUBIS_BASICS:ANUBIS_BASICS,ANUBIS_SPECIALS:ANUBIS_SPECIALS,ANUBIS_ULTIMATE_ETERNAL_HOWL:ANUBIS_ULTIMATE_ETERNAL_HOWL,ANUBIS_ULTIMATE_GATE_OF_THE_ETERNAL:ANUBIS_ULTIMATE_GATE_OF_THE_ETERNAL,ANUBIS_GRAB_KEYS:ANUBIS_GRAB_KEYS,ANUBIS_GRAB_WHIFF_KEYS:ANUBIS_GRAB_WHIFF_KEYS,ANUBIS_EFFECTS:ANUBIS_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.AnubisAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
