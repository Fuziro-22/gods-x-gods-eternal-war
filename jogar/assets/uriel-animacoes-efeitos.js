/* Gods X Gods: Eternal War — Uriel: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (teste-jogavel-reed-e-killios/index.html)
 * em 23/12/2026. NÃO inventa golpe, dano, alcance ou tempo: durações,
 * janelas ativas, alcances, empurrões, reações, cooldowns e valores
 * abaixo são os que já estão no jogo.
 * Uriel: 1,80 m, 1.000 HP, velocidade normal, o arcanjo da morte do
 * panteão abraâmico, frio, sério e arrogante. Não usa mana divina:
 * usa energia celestial, que vem direto do Criador, a quem chama de
 * pai. Na invasão defendeu o Cairo e destruiu Mictlantecuhtli, o
 * Senhor dos Ossos, com um único golpe, libertando as almas
 * aprisionadas. Não luta por glória nem por raiva: ele purifica.
 * Cor: azul-céu principal 0x29b6f6, claro 0xdff4ff/0xd8f2ff,
 * dourado 0xffd76e/0xffc94d. Asas brancas abertas atrás do corpo do
 * jeito que o jogo já usa (penas rígidas no spine_03 do uriel.glb):
 * não deformar as asas, não sumir com elas e não inventar outra asa.
 * Espada separada ligada à mão direita (lâmina azul-prateada, guarda
 * dourada, cabo vermelho): mão direita sempre fechada segurando a
 * espada, esquerda abre conjurando. Não trocar a arma.
 * ENTRADA: 3,4 s, voz aos 0,25 s, efeito some aos 3,15 s, guarda no
 * final. Pulável. Não mudar tempo nem coreografia.
 * Danos dos básicos: 30/55/90/45/65/50. Agarrão 1,9 s, dano 75 aos
 * 1,45 s. Dash 2,3 m, 0,19 s, sem assobio.
 * Especiais: 110 / 125 / 97 + queimadura 18. Ultimates: 260 e 299.
 * Albedo: núcleo 0,62, casca 0,86, rim 1,0, 3 anéis, cresce em 1,15 s
 * até raio ~1,25 m, centro y 1,55, explosão aos 2,25 s da cinemática.
 * Celestial Burn: 3 s, 4 de dano a cada 0,5 s. Não mexer na fórmula.
 * Clipes Mixamo reaproveitados (assets/mixamo-clips.json). Uriel é rig
 * afk: só reaproveitar clipe de lutador afk. As poses abaixo são o
 * fallback se os clipes não carregarem; a estocada do pesado é
 * procedural por keyframes.
 *
 * KEYFRAMES: todos os originais foram mantidos. Só entrou uma pose de
 * acompanhamento depois do golpe (light, med, heavy, low, kick,
 * especiais e cinemática do Final Judgment), na mesma duração.
 *
 * LIGAÇÃO NO index.html (camada visual em URIEL_EFFECTS, propriedade
 * não enumerável):
 *
 *   var fx = UrielAnimacoesEfeitos.URIEL_EFFECTS.createLayer({
 *     THREE: THREE, scene: scene, camera: camera,
 *     model: modeloDoUriel,
 *     bladeBase: objNaGuarda, bladeTip: objNaPonta, // ou getBlade(base,tip)
 *     quality: 'mid',        // 'low' em celular fraco
 *     intensity: 1,          // 0.3 a 1.3
 *     contactShadow: true    // false se o jogo já desenha sombra no pé
 *   });
 *
 *   Todo frame, depois de posar o modelo (dt em segundos; 0 no hitstop):
 *   if (fx && fx.active) fx.update(dt, {
 *     x, y, z,               // pés do Uriel no mundo
 *     facing: 1 ou -1, groundY: 0, visible: true,
 *     state: 'idle|walk|run|jump|block|hit|hitLarge|ko|dash|grab|' +
 *            'entrance|light|med|heavy|low|air|kick|purification|' +
 *            'sacredFlame|endImpurity|finalJudgment|albedo',
 *     u: progresso 0..1 do golpe, t: segundos no estado (ou na fase),
 *     phase: 'dash|cine|recover',  // só nos ultimates
 *     tx, ty, tz,            // pés do oponente
 *     burning: true/false    // oponente com Celestial Burn ativa
 *   });
 *
 *   No instante real do dano: fx.impact(tipo, x, y, z, defendido)
 *     tipo = nome do golpe, 'grab' ou 'burn' (tick da queimadura).
 *   Fim de round/luta: fx.reset();   ao sair: fx.dispose();
 *   Opcional: fx.motion(dt, state, t) devolve pequenos deslocamentos
 *     (mesmas chaves de pose) para SOMAR à pose: respiro e peso.
 *
 *   Fail-safe: createLayer devolve null se falhar; se der erro na luta,
 *   a camada se descarta e fx.active vira false. Desligue os efeitos
 *   antigos do Uriel SOMENTE enquanto fx && fx.active for verdadeiro.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
var GUARD_U = { hipsY: -0.09, hipsYaw: 0.16, armPL: 0.60, armPR: 0.46, foreL: 1.10, foreR: 1.34, abdL: -0.22, abdR: -0.30, armYawL: 0.14, armYawR: -0.18, thighL: 0.40, thighR: -0.32, kneeL: 0.42, kneeR: 0.30, toeL: 0.05, toeR: 0.22, spinePitch: 0.05, spineYaw: 0.26, headPitch: -0.05 };
var URIEL_MOVEMENT={height:1.80,hp:1000,speedMultiplier:1.0,color:0x29b6f6,colorLight:0xdff4ff,colorGold:0xffd76e,weapon:'espada separada ligada a mao direita feita em codigo seguindo a arte: lamina azul-prateada, guarda dourada, cabo vermelho',wings:'asas brancas abertas atras do corpo do jeito que o jogo ja usa, penas rigidas no spine_03',dash:{distance:2.3,duration:0.19,visual:'dash longo proprio, mesma velocidade e mais distancia: luz celestial branca com imagens residuais, sem assobio'},grab:{label:'gira com as asas abertas e arremessa longe',duration:1.9,damageTotal:75,throwAt:1.45,visual:'bracos abertos pegando o oponente, gira com as asas abertas ao redor dele levantando ele no giro, arremessa longe com luz celestial branca e azul',clip:null},passive:{name:'Celestial Burn',burnDuration:3,tickEvery:0.5,tickDamage:4,visual:'golpe limpo nao defendido deixa queimadura celestial azul-ce dourada tirando vida aos poucos, sem gerar energia'},entrance:{duration:3.4,voiceAt:0.25,guardAt:3.15,visual:'surge no ponto dele em luz celestial branca, penas de luz branca e dourada descendo ao redor, asas abertas, assume a guarda',clip:null},clips:{idle:'idle',walk:'walk',run:'run',jump:'jump',block:'block',hit:'hit',hitLarge:'hitLarge',ko:'ko',walkback:'walkback',looking:'looking',grabThrown:'grabThrown',grabCalypsusVictim:'grabCalypsusVictim',atkLow:'atkLow',atkAir:'atkAir',atkLight:'atkLight',atkMed:'atkMed',kick:'kick',purification:'purification',sacredFlame:'sacredFlame',endImpurity:'endImpurity',finalJudgment:'finalJudgment',albedo:'albedo'}};
var URIEL_BASICS = {
  light: { label: 'corte horizontal de espada', dur: 0.30, a0: 0.36, a1: 0.62, reach: 1.22, push: 1.8, react: 0.18, lunge: 0.65, power: 0.58, h: 'mid', anchor: 'blade', trailW: 0.11,
    keys: expandKeys([[0, GUARD_U], [0.34, { armPR: -0.55, foreR: 0.45, spineYaw: 0.44, hipsYaw: 0.20 }], [0.56, { armPR: 0.95, foreR: 0.10, spineYaw: -0.44, hipsYaw: -0.22, spinePitch: 0.14, thighL: 0.56, kneeL: 0.50, thighR: -0.44, kneeR: 0.30, hipsY: -0.10 }], [0.72, { armPR: 0.82, foreR: 0.22, spineYaw: -0.36, hipsYaw: -0.18, spinePitch: 0.16, thighL: 0.55, kneeL: 0.52, thighR: -0.42, kneeR: 0.30, hipsY: -0.11 }], [1, GUARD_U]]) },
  med: { label: 'corte diagonal descendo', dur: 0.42, a0: 0.42, a1: 0.68, reach: 1.30, push: 3.2, react: 0.27, lunge: 0.9, power: 0.84, h: 'mid', anchor: 'blade', trailW: 0.13,
    keys: expandKeys([[0, GUARD_U], [0.34, { armPR: -1.85, foreR: 0.32, armPL: 0.50, foreL: 0.90, spinePitch: -0.14, headPitch: -0.08, hipsY: -0.02 }], [0.60, { armPR: 0.90, foreR: 0.08, spinePitch: 0.36, headPitch: 0.14, hipsYaw: -0.16, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.32, hipsY: -0.14 }], [0.75, { armPR: 0.74, foreR: 0.18, spinePitch: 0.32, headPitch: 0.10, hipsYaw: -0.14, thighL: 0.62, kneeL: 0.60, thighR: -0.46, kneeR: 0.32, hipsY: -0.155 }], [1, GUARD_U]]) },
  heavy: { label: 'estocada azul celeste', dur: 0.52, a0: 0.44, a1: 0.70, reach: 1.38, push: 5.6, react: 0.38, lunge: 1.05, power: 1.0, h: 'mid', anchor: 'blade', trailW: 0.15,
    keys: expandKeys([[0, GUARD_U], [0.36, { armPR: 0.10, foreR: 1.85, abdR: -0.42, armPL: 0.85, foreL: 0.55, spineYaw: 0.42, hipsYaw: 0.22, spinePitch: -0.04, thighL: 0.52, kneeL: 0.55, thighR: -0.55, kneeR: 0.42, hipsY: -0.11 }], [0.58, { armPR: 1.52, foreR: 0.03, abdR: 0.06, armPL: -0.45, foreL: 0.35, spineYaw: -0.34, hipsYaw: -0.18, spinePitch: 0.24, headPitch: 0.06, thighL: 0.72, kneeL: 0.68, thighR: -0.72, kneeR: 0.18, hipsY: -0.13 }], [0.75, { armPR: 1.43, foreR: 0.12, abdR: 0.04, armPL: -0.32, foreL: 0.42, spineYaw: -0.28, hipsYaw: -0.15, spinePitch: 0.22, headPitch: 0.05, thighL: 0.74, kneeL: 0.72, thighR: -0.70, kneeR: 0.20, hipsY: -0.14 }], [1, GUARD_U]]) },
  low: { label: 'corte varrendo', dur: 0.44, a0: 0.42, a1: 0.68, reach: 1.30, push: 2.8, react: 0.28, lunge: 0.5, power: 0.70, h: 'low', anchor: 'blade', trailW: 0.12,
    keys: expandKeys([[0, GUARD_U], [0.34, { hipsY: -0.30, thighL: 0.70, kneeL: 1.02, thighR: 0.56, kneeR: 0.85, spinePitch: 0.28, armPR: -0.40 }], [0.58, { hipsY: -0.31, spinePitch: 0.34, armPR: 0.88, spineYaw: -0.40, hipsYaw: -0.20 }], [0.72, { hipsY: -0.27, spinePitch: 0.30, armPR: 0.78, foreR: 0.12, spineYaw: -0.34, hipsYaw: -0.17 }], [1, GUARD_U]]) },
  air: { label: 'corte diagonal descendo no ar', dur: 0.40, a0: 0.34, a1: 0.72, reach: 1.28, push: 3.4, react: 0.30, lunge: 0, power: 0.86, h: 'air', anchor: 'blade', trailW: 0.13,
    keys: expandKeys([[0, { armPR: -1.50, foreR: 0.35, armPL: 0.50, foreL: 0.65, thighL: 0.40, kneeL: 0.70, thighR: -0.28, kneeR: 0.50, spinePitch: -0.08 }], [0.54, { armPR: 0.95, foreR: 0.06, spinePitch: 0.34, headPitch: 0.12, thighL: 0.48, kneeL: 0.60, thighR: -0.34, kneeR: 0.55, hipsY: -0.03 }], [1, { armPR: 0.55, foreR: 0.30, spinePitch: 0.14 }]]) },
  kick: { label: 'chute alto com giro de asa', dur: 0.46, a0: 0.44, a1: 0.68, reach: 1.28, push: 3.8, react: 0.30, lunge: 0.6, power: 0.82, h: 'mid', anchor: 'footR', trailW: 0.105,
    keys: expandKeys([[0, GUARD_U], [0.36, { thighR: 0.60, kneeR: 1.25, hipsYaw: 0.24, spineYaw: 0.22, armPL: 0.55, armPR: 0.42, spinePitch: -0.04 }], [0.58, { thighR: 1.52, kneeR: 0.08, toeR: 0.30, hipsYaw: -0.40, spineYaw: -0.32, spinePitch: -0.14, headPitch: -0.06, armPL: 0.65, armPR: -0.30, hipsY: -0.01 }], [0.74, { thighR: 1.18, kneeR: 0.55, toeR: 0.25, hipsYaw: -0.30, spineYaw: -0.24, spinePitch: -0.10, headPitch: -0.04, armPL: 0.62, armPR: -0.10, hipsY: -0.02 }], [1, GUARD_U]]) }
};
URIEL_BASICS.light.dmg=30;URIEL_BASICS.med.dmg=55;URIEL_BASICS.heavy.dmg=90;URIEL_BASICS.kick.dmg=50;URIEL_BASICS.low.dmg=45;URIEL_BASICS.air.dmg=65;
var URIEL_SPECIALS = {
  purification: { label: 'Heavenly Purification', type: 'beam', solarFlame: true, flamePalette: [0xffc93c, 0xffe27a, 0xfff3b0, 0xffffff], dur: 1.0, a0: 0.50, a1: 0.80, spawnU: 0.50, cd: 0.9, push: 4.8, react: 0.42, power: 1.0, beamLen: 3.2, beamR: 0.38, beamColor: 0xffe27a, beamCore: 0xffffff, anchor: 'handR', trailW: 0.13,
    keys: expandKeys([[0, GUARD_U], [0.38, { armPR: -0.70, foreR: 0.45, armPL: 0.55, foreL: 1.05, spineYaw: 0.36, hipsYaw: 0.20, spinePitch: -0.10, hipsY: -0.06 }], [0.60, { armPR: 1.52, foreR: 0.05, abdR: 0.12, spineYaw: -0.30, hipsYaw: -0.16, spinePitch: 0.18, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.32, hipsY: -0.13 }], [0.82, { armPR: 1.44, foreR: 0.12, abdR: 0.10, spineYaw: -0.25, hipsYaw: -0.13, spinePitch: 0.14, thighL: 0.58, kneeL: 0.56, thighR: -0.48, kneeR: 0.34, hipsY: -0.125 }], [1, GUARD_U]]) },
  sacredFlame: { label: 'Sacred Flame', type: 'beam', solarFlame: true, flamePalette: [0x0057ff, 0x00a2ff, 0x00e5ff, 0xd8fbff], dur: 1.15, a0: 0.52, a1: 0.82, spawnU: 0.52, cd: 1.1, push: 5.8, react: 0.46, power: 1.0, beamLen: 4.2, beamR: 0.50, beamColor: 0x00a2ff, beamCore: 0xd8fbff, anchor: 'handR', trailW: 0.15,
    keys: expandKeys([[0, GUARD_U], [0.40, { armPL: -0.70, armPR: -0.70, foreL: 0.45, foreR: 0.45, spinePitch: -0.12, hipsY: -0.04 }], [0.62, { armPL: 1.45, armPR: 1.45, foreL: 0.06, foreR: 0.06, abdL: -0.16, abdR: -0.16, spinePitch: 0.24, thighL: 0.64, kneeL: 0.56, thighR: -0.52, kneeR: 0.30, hipsY: -0.14 }], [0.84, { armPL: 1.38, armPR: 1.38, foreL: 0.13, foreR: 0.13, abdL: -0.15, abdR: -0.15, spinePitch: 0.18, thighL: 0.63, kneeL: 0.59, thighR: -0.52, kneeR: 0.33, hipsY: -0.135 }], [1, GUARD_U]]) },
  endImpurity: { label: 'End of Impurity', type: 'beam', solarFlame: true, burn: true, flamePalette: [0xbfd9ff, 0xeaf6ff, 0xffffff, 0xffffff], dur: 1.05, a0: 0.50, a1: 0.80, spawnU: 0.50, cd: 1.0, push: 5.2, react: 0.44, power: 1.0, beamLen: 4.8, beamR: 0.30, beamColor: 0xeaf6ff, beamCore: 0xffffff, anchor: 'handL', trailW: 0.12,
    keys: expandKeys([[0, GUARD_U], [0.38, { armPL: -0.75, armPR: -0.45, foreL: 0.40, foreR: 0.60, spinePitch: -0.12, headPitch: -0.10, hipsY: -0.04 }], [0.60, { armPL: 1.52, armPR: 0.75, foreL: 0.05, foreR: 0.25, abdL: 0.10, spineYaw: -0.26, spinePitch: 0.20, thighL: 0.62, kneeL: 0.54, thighR: -0.50, kneeR: 0.30, hipsY: -0.13 }], [0.82, { armPL: 1.45, armPR: 0.70, foreL: 0.11, foreR: 0.32, abdL: 0.08, spineYaw: -0.22, spinePitch: 0.15, thighL: 0.60, kneeL: 0.56, thighR: -0.50, kneeR: 0.32, hipsY: -0.125 }], [1, GUARD_U]]) }
};
URIEL_SPECIALS.purification.dmg=110;URIEL_SPECIALS.sacredFlame.dmg=125;URIEL_SPECIALS.endImpurity.dmg=97;
var URIEL_ULTIMATE_FINAL_JUDGMENT = {
  id: 'finalJudgment', label: 'Sacred Flame: Final Judgment',
  dashDur: 0.55, cineDur: 2.6, recoverDur: 0.9, cd: 6,
  dashSpeed: 0, reach: 6.8, power: 1.0, anchor: 'handR', trailW: 0.14,
  dashKeys: expandKeys([[0, GUARD_U], [0.55, { armPL: -0.85, armPR: -0.85, foreL: 0.35, foreR: 0.35, abdL: 0.30, abdR: 0.30, spinePitch: -0.16, headPitch: -0.14, hipsY: -0.02 }], [1, GUARD_U]]),
  cineKeys: expandKeys([[0, GUARD_U], [0.45, { armPL: 1.50, armPR: 1.50, foreL: 0.06, foreR: 0.06, abdL: -0.18, abdR: -0.18, spinePitch: 0.24, thighL: 0.64, kneeL: 0.56, thighR: -0.52, kneeR: 0.30, hipsY: -0.14 }], [0.78, { armPL: 1.44, armPR: 1.44, foreL: 0.11, foreR: 0.11, abdL: -0.17, abdR: -0.17, spinePitch: 0.20, thighL: 0.64, kneeL: 0.58, thighR: -0.52, kneeR: 0.31, hipsY: -0.14 }], [1, GUARD_U]]),
  recoverKeys: expandKeys([[0, GUARD_U], [1, GUARD_U]])
};
URIEL_ULTIMATE_FINAL_JUDGMENT.dmg=260;
var URIEL_ULTIMATE_ALBEDO = {
  id: 'albedo', label: 'Albedo',
  dashDur: 0.01, cineDur: 3.0, recoverDur: 0.8, cd: 8,
  dashSpeed: 0, reach: 0, power: 1.0, anchor: 'handR', trailW: 0.14,
  dashKeys: expandKeys([[0, GUARD_U], [1, GUARD_U]]),
  cineKeys: expandKeys([[0, GUARD_U], [0.45, { armPL: -1.65, armPR: -1.65, foreL: 0.30, foreR: 0.30, abdL: 0.35, abdR: 0.35, spinePitch: -0.18, headPitch: -0.16, hipsY: 0.0 }], [0.80, { armPL: 1.35, armPR: 1.35, foreL: 0.08, foreR: 0.08, abdL: -0.14, abdR: -0.14, spinePitch: 0.22, thighL: 0.62, kneeL: 0.54, thighR: -0.50, kneeR: 0.30, hipsY: -0.13 }], [1, GUARD_U]]),
  recoverKeys: expandKeys([[0, GUARD_U], [1, GUARD_U]])
};
URIEL_ULTIMATE_ALBEDO.dmg=299;
var URIEL_GRAB_KEYS = expandKeys([
  [0, GUARD_U],
  [0.18, { armPL: 1.30, armPR: 1.30, foreL: 0.25, foreR: 0.25, abdL: 0.55, abdR: 0.55, spinePitch: 0.10, hipsYaw: 0.30, spineYaw: 0.35, thighL: 0.55, kneeL: 0.48, thighR: -0.45, kneeR: 0.34, hipsY: -0.09 }], // braços abertos pegando o oponente
  [0.42, { armPL: 1.45, armPR: 1.45, foreL: 0.15, foreR: 0.15, abdL: 0.85, abdR: 0.85, spinePitch: -0.06, headPitch: -0.10, hipsYaw: -0.55, spineYaw: -0.60, thighL: 0.35, kneeL: 0.30, thighR: -0.30, kneeR: 0.24, hipsY: -0.02 }], // girando com as asas abertas
  [0.68, { armPL: 1.45, armPR: 1.45, foreL: 0.15, foreR: 0.15, abdL: 0.85, abdR: 0.85, spinePitch: -0.06, headPitch: -0.10, hipsYaw: 0.55, spineYaw: 0.60, thighL: 0.35, kneeL: 0.30, thighR: -0.30, kneeR: 0.24, hipsY: -0.02 }], // giro completo
  [0.84, { armPL: 1.20, armPR: 1.20, foreL: 0.10, foreR: 0.10, abdL: 0.30, abdR: 0.30, spinePitch: 0.28, spineYaw: -0.30, hipsYaw: -0.20, thighL: 0.65, kneeL: 0.58, thighR: -0.52, kneeR: 0.34, hipsY: -0.13 }], // arremessa longe
  [1, GUARD_U]
]);
var URIEL_GRAB_WHIFF_KEYS = expandKeys([
  [0, GUARD_U],
  [0.30, { armPL: 1.35, armPR: 1.35, foreL: 0.20, foreR: 0.20, abdL: 0.60, abdR: 0.60, spinePitch: 0.24, hipsYaw: 0.35, spineYaw: 0.40, thighL: 0.68, kneeL: 0.55, thighR: -0.52, kneeR: 0.38, hipsY: -0.12 }],
  [0.58, { armPL: 0.85, armPR: 0.85, foreL: 0.40, foreR: 0.40, spinePitch: 0.38, headPitch: 0.16, thighL: 0.74, kneeL: 0.62, thighR: -0.42, kneeR: 0.42, hipsY: -0.17 }],
  [1, GUARD_U]
]);
var URIEL_EFFECTS={
 basics:{visual:'fita azul-ce com fio dourado seguindo a lamina, penas de luz se soltando, impacto celestial proporcional ao peso; pesado com ponta de luz concentrada e onda empurrando; varredura levantando penas e poeira de luz; chute alto com penas girando ao redor'},
 dash:{visual:'dash longo de luz celestial branca com imagens residuais na pose real do corpo e penas de luz, sem assobio'},
 grab:{visual:'clarao ao pegar, giro com as asas brancas abertas levantando o oponente em espiral de penas de luz, arremesso longe com estouro branco e azul'},
 entrance:{visual:'coluna de luz celestial abrindo atras dele como um julgamento, penas de luz branca e dourada descendo, asas abertas, brilho na lamina ao assumir a guarda'},
 purification:{visual:'carga branca e amarela na mao direita, feixe etereo de nucleo branco e borda dourada, penas no rastro e coluna de purificacao no impacto'},
 sacredFlame:{visual:'chamas etereas azul neon nas duas maos, feixe largo de fogo sagrado com nucleo claro e linguas de chama se desprendendo'},
 endImpurity:{visual:'disparo fino de energia branca pura saindo da mao esquerda, nucleo incandescente, brasas brancas ficando no oponente'},
 finalJudgment:{visual:'aneis cosmicos sobre o oponente e coluna colossal de chamas azul neon caindo atras dele, penas e fagulhas azuis, lutadores sempre legiveis'},
 albedo:{visual:'estrela branca cosmica com casca azul-ce e tres aneis orbitando, puxando penas de luz, cabendo inteira na tela sem cortar, explosao final branca e azul-ce'},
 celestialBurn:{visual:'pequenas chamas azul-ce e douradas no oponente, leitura clara sem poluir a tela'}
};

/* ------------------------------------------------------------------ *
 * CAMADA VISUAL — no máximo 5 draw calls, 1 textura gerada em código,
 * menos de 450 triângulos. Nada aqui altera gameplay, áudio ou clipes.
 * ------------------------------------------------------------------ */
var CELL={glow:0,feather:1,streak:2,flame:3,ring:4,burst:5,arc:6,limb:7};
var BONE_NAMES={
  head:['head'],chest:['spine03','spine2'],hips:['pelvis','hips'],
  foreR:['lowerarmr','rightforearm'],foreL:['lowerarml','leftforearm'],
  handR:['handr','righthand'],handL:['handl','lefthand'],
  kneeR:['calfr','rightleg'],kneeL:['calfl','leftleg'],
  footR:['footr','rightfoot'],footL:['footl','leftfoot']
};
var BONE_FALLBACK={head:[0.05,1.64],chest:[0,1.32],hips:[0,0.95],foreR:[0.22,1.12],foreL:[0.26,1.16],handR:[0.46,1.18],handL:[0.44,1.24],kneeR:[-0.10,0.50],kneeL:[0.20,0.50],footR:[-0.24,0.08],footL:[0.26,0.08]};
var GHOST_LIMBS=[['chest','hips',0.30],['chest','foreR',0.13],['foreR','handR',0.11],['chest','foreL',0.13],['foreL','handL',0.11],['hips','kneeR',0.17],['kneeR','footR',0.13],['hips','kneeL',0.17],['kneeL','footL',0.13]];

function clamp(v,a,b){return v<a?a:v>b?b:v;}
function smooth(a,b,x){var t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
function rgb(h){return[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255];}
var COL={sky:rgb(0x29b6f6),light:rgb(0xd8f2ff),pale:rgb(0xeaf6ff),gold:rgb(0xffc94d),goldL:rgb(0xffe27a),navy:rgb(0x0a2348),shadow:rgb(0x050b18),neon:rgb(0x00a2ff),neonD:rgb(0x0057ff),neonL:rgb(0x00e5ff)};

/* Gerador próprio: não consome Math.random do jogo. */
var seed=48271;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
function rr(a,b){return a+(b-a)*rnd();}

/* Máscaras: R = corpo, G = núcleo, B = ruído que se repete. */
function maskCell(c,x,y,o){
  var d=Math.sqrt(x*x+y*y),r=0,g=0,t,w,v,dx,ang,ray;
  if(c===0){r=Math.pow(Math.max(0,1-d),1.8);g=Math.pow(Math.max(0,1-d*1.9),1.5);}
  else if(c===1){
    t=(y+0.92)/1.84;
    if(t>0&&t<1){
      dx=x-(0.16*Math.sin(t*Math.PI)-0.08);
      w=t<0.14?0.03:0.03+0.27*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow((t-0.14)/0.86,0.75))),0.75);
      w*=dx<0?0.78:1;
      w*=0.88+0.12*Math.sin(t*30+Math.abs(dx)*16);
      r=(1-smooth(0.70,1,Math.abs(dx)/w))*smooth(0,0.04,t)*(1-smooth(0.96,1,t));
      g=r*(0.30+0.70*(1-smooth(0.01,0.05,Math.abs(dx))));
    }
  }
  else if(c===2){
    w=Math.max(0.001,(1-x*x)*0.9);v=Math.abs(y)/w;
    r=(1-smooth(0.2,1,v))*(1-Math.abs(x*x*x));
    g=(1-smooth(0,0.42,v))*Math.max(0,1-x*x);
  }
  else if(c===3){
    t=(y+0.95)/1.9;
    if(t>0&&t<1){
      w=Math.max(0.001,0.62*Math.pow(1-t,0.75)*Math.sqrt(Math.min(1,t*5)));
      v=Math.abs(x-0.14*Math.sin(t*5))/w;
      r=1-smooth(0.45,1,v);g=(1-smooth(0.1,0.55,v))*(1-smooth(0.35,0.75,t));
    }
  }
  else if(c===4){
    r=Math.max(1-smooth(0,0.13,Math.abs(d-0.8)),d<0.8?smooth(0.3,0.8,d)*0.22:0);
    g=1-smooth(0,0.05,Math.abs(d-0.8));
  }
  else if(c===5){
    ang=Math.atan2(y,x);
    ray=0.24+0.76*Math.pow(Math.abs(Math.cos(ang*4+0.4)),6)*(0.7+0.3*Math.cos(ang*3+1));
    v=d/(0.95*ray);r=1-smooth(0.35,1,v);g=1-smooth(0.1,0.6,v);
  }
  else if(c===6){
    v=Math.sqrt((x+0.3)*(x+0.3)+y*y);
    r=(1-smooth(0.82,0.94,d))*smooth(0.80,0.95,v);
    g=(1-smooth(0,0.07,Math.abs(d-0.84)))*r;
  }
  else{
    w=1-smooth(0.70,1,Math.abs(x));
    r=(1-smooth(0.55,0.98,Math.abs(y)))*w*0.9;
    g=(1-smooth(0,0.35,Math.abs(y)))*w*0.5;
  }
  o[0]=clamp(r,0,1);o[1]=clamp(g,0,1);
}
function lattice(px,py){var a=new Float32Array(px*py);for(var i=0;i<a.length;i++)a[i]=rnd();return a;}
function latticeAt(a,px,py,u,v){
  var x=u*px,y=v*py,x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0;
  fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  x0%=px;y0%=py;
  var x1=(x0+1)%px,y1=(y0+1)%py;
  var p=a[y0*px+x0]+(a[y0*px+x1]-a[y0*px+x0])*fx;
  var q=a[y1*px+x0]+(a[y1*px+x1]-a[y1*px+x0])*fx;
  return p+(q-p)*fy;
}
function makeAtlas(TH){
  var W=512,H=256,S=128,data=new Uint8Array(W*H*4),o=[0,0];
  var l1=lattice(8,4),l2=lattice(16,8),l3=lattice(32,16);
  for(var j=0;j<H;j++)for(var i=0;i<W;i++){
    var cell=Math.floor(i/S)+4*Math.floor(j/S);
    maskCell(cell,((i%S)+0.5)/S*2-1,((j%S)+0.5)/S*2-1,o);
    var u=i/W,v=j/H;
    var n=0.55*latticeAt(l1,8,4,u,v)+0.30*latticeAt(l2,16,8,u,v)+0.15*latticeAt(l3,32,16,u,v);
    var k=(j*W+i)*4;
    data[k]=Math.round(o[0]*255);data[k+1]=Math.round(o[1]*255);
    data[k+2]=Math.round(smooth(0.2,0.8,n)*255);data[k+3]=255;
  }
  var tex=new TH.DataTexture(data,W,H,TH.RGBAFormat);
  tex.wrapS=tex.wrapT=TH.RepeatWrapping;
  tex.magFilter=tex.minFilter=TH.LinearFilter;
  tex.generateMipmaps=false;tex.needsUpdate=true;
  return tex;
}
/* Textura única, dividida entre dois Uriels se houver luta espelho. */
var LIB={tex:null,TH:null,refs:0};
function acquireTex(TH){
  if(!LIB.tex||LIB.TH!==TH){LIB.tex=makeAtlas(TH);LIB.TH=TH;LIB.refs=0;}
  LIB.refs++;return LIB.tex;
}
function releaseTex(tex){
  if(tex!==LIB.tex){if(tex)tex.dispose();return;}
  if(--LIB.refs<=0){LIB.tex.dispose();LIB.tex=null;LIB.TH=null;LIB.refs=0;}
}

var VS_SPRITE=[
'attribute vec4 iPos;attribute vec4 iDim;attribute vec4 iCol;',
'varying vec2 vUv;varying vec4 vCol;varying float vA;',
'void main(){',
' float s=sin(iDim.z),c=cos(iDim.z);vec2 p=position.xy*iDim.xy;',
' p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);',
' vec4 mv=viewMatrix*vec4(iPos.xyz,1.0);mv.xy+=p;',
' gl_Position=projectionMatrix*mv;',
' float id=floor(iPos.w+0.5);float row=floor(id/4.0+0.01);',
' vUv=(vec2(id-4.0*row,row)+uv)*vec2(0.25,0.5);',
' vCol=iCol;vA=iDim.w;',
'}'].join('\n');
var FS_SPRITE=[
'uniform sampler2D uMap;varying vec2 vUv;varying vec4 vCol;varying float vA;',
'void main(){',
' vec2 m=texture2D(uMap,vUv).rg;float a=m.r*vA;',
' vec3 e=vCol.rgb*vCol.rgb;e=e*e*0.55;',
' vec3 c=mix(e,vCol.rgb,smoothstep(0.12,0.58,m.r));',
' c=mix(c,mix(vCol.rgb,vec3(1.0),0.78),m.g*min(1.0,vCol.a*3.0));',
' gl_FragColor=vec4(c*a,a*(1.0-vCol.a));',
'}'].join('\n');
var VS_QUAD='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
var FS_BEAM=[
'uniform sampler2D uMap;uniform float uTime,uAlpha,uGrow,uFlame,uTip,uAspect;',
'uniform vec3 uDeep,uMid,uLight,uCore;varying vec2 vUv;',
'void main(){',
' float x=vUv.x,y=abs(vUv.y-0.5)*2.0;',
' float n=texture2D(uMap,vec2(x*uAspect*0.11-uTime*0.85,vUv.y*0.30+uTime*0.07)).b;',
' float n2=texture2D(uMap,vec2(x*uAspect*0.23-uTime*1.35,vUv.y*0.55-uTime*0.11)).b;',
' float tip=clamp((uGrow-x)/0.16,0.0,1.0);',
' float w=mix(0.60,0.38+0.50*n,uFlame);',
' w*=mix(1.0,0.35+0.65*smoothstep(0.0,0.12,x),step(0.01,uTip));',
' w*=mix(1.0,sqrt(tip),uTip);',
' float d=y/max(w,0.02)+(n2-0.5)*mix(0.18,0.75,uFlame);',
' float body=(1.0-smoothstep(0.66,1.0,d))*(1.0-smoothstep(0.9,1.0,y));',
' vec3 c=mix(uDeep,uMid,1.0-smoothstep(0.50,0.86,d));',
' c=mix(c,uLight,1.0-smoothstep(0.26,0.58,d));',
' c=mix(c,uCore,(1.0-smoothstep(0.06,0.34,d))*0.92);',
' float a=body*smoothstep(0.0,0.3,tip)*uAlpha;',
' gl_FragColor=vec4(c*a,a*0.70);',
'}'].join('\n');
var FS_STAR=[
'uniform sampler2D uMap;uniform float uTime,uAlpha;varying vec2 vUv;',
'float orbit(vec2 p,float an,float k,float R,float ph,float hid){',
' float ca=cos(an),sa=sin(an);vec2 q=vec2(p.x*ca+p.y*sa,-p.x*sa+p.y*ca);',
' float front=step(q.y,0.0);q.y*=k;float r=length(q);',
' float b=1.0-smoothstep(0.015,0.060,abs(r-R));',
' float run=0.45+0.55*dot(q/max(r,0.001),vec2(cos(ph),sin(ph)));',
' return b*max(run,0.14)*max(front,1.0-hid);',
'}',
'void main(){',
' vec2 p=(vUv-0.5)*2.8;float r=length(p);',
' float z=sqrt(max(0.0,1.0-r*r));vec2 q=p/(0.6+z);',
' float n=texture2D(uMap,q*0.16+vec2(uTime*0.05,-uTime*0.03)).b;',
' float n2=texture2D(uMap,q*0.33-vec2(uTime*0.08,uTime*0.02)).b;',
' float core=1.0-smoothstep(0.50,0.66,r+(n-0.5)*0.14);',
' float shell=1.0-smoothstep(0.80,0.88,r+(n2-0.5)*0.05);',
' float rim=1.0-smoothstep(0.94,1.0,r);',
' float cor=max(0.0,1.0-max(0.0,r-0.96)/0.32);cor=cor*cor*0.38;',
' vec3 c=mix(vec3(0.05,0.36,0.78),vec3(0.498,0.831,1.0),rim*(0.45+0.55*n2));',
' c=mix(c,mix(vec3(0.42,0.78,0.98),vec3(0.749,0.902,1.0),n),shell);',
' c=mix(c,vec3(0.97,0.99,1.0)-vec3(0.16,0.07,0.0)*n2,core);',
' float a=max(rim*0.96,cor);',
' float g=orbit(p,0.42,3.4,1.12,uTime*2.6,rim);',
' g=max(g,orbit(p,-0.50,4.0,1.20,-uTime*2.1,rim));',
' float l=orbit(p,0.05,4.6,1.27,uTime*1.7,rim);',
' float k=clamp(g+l,0.0,1.0);',
' vec3 rc=mix(vec3(0.62,0.88,1.0),vec3(1.0,0.80,0.36),step(l,g));',
' vec4 o=vec4(c*a,a*0.90);',
' o.rgb=o.rgb*(1.0-k)+rc*k;o.a=o.a*(1.0-k)+k*0.8;',
' gl_FragColor=o*uAlpha;',
'}'].join('\n');
var FS_GROUND=[
'uniform sampler2D uMap;uniform float uTime,uAlpha,uR,uFill;uniform vec3 uA,uB;varying vec2 vUv;',
'void main(){',
' vec2 p=(vUv-0.5)*2.0;float d=length(p);',
' float n=texture2D(uMap,p*0.35+vec2(uTime*0.05,0.0)).b;',
' float e=d+(n-0.5)*0.10;',
' float b=1.0-smoothstep(0.02,0.11,abs(e-uR));',
' float b2=(1.0-smoothstep(0.01,0.04,abs(e-uR*0.74)))*0.6;',
' float f=(1.0-smoothstep(uR*0.2,max(uR,0.05),d))*uFill*(0.6+0.4*n);',
' float a=clamp(max(max(b,b2),f),0.0,1.0)*(1.0-smoothstep(0.90,1.0,d))*uAlpha;',
' vec3 c=mix(uA,uB,clamp(b*0.8+b2,0.0,1.0));',
' gl_FragColor=vec4(c*a,a*0.70);',
'}'].join('\n');
var VS_TRAIL='attribute vec2 aInfo;varying vec2 vI;void main(){vI=aInfo;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
var FS_TRAIL=[
'uniform float uAlpha;varying vec2 vI;',
'void main(){',
' float g=vI.x,s=vI.y;float f=1.0-g;',
' float m=smoothstep(g*0.75,g*0.75+0.40,s)*(1.0-smoothstep(0.97,1.0,s));',
' vec3 c=mix(vec3(0.02,0.22,0.60),vec3(0.161,0.714,0.965),smoothstep(0.10,0.62,s));',
' c=mix(c,vec3(0.86,0.95,1.0),smoothstep(0.58,0.80,s)*f);',
' float gd=smoothstep(0.82,0.88,s)*(1.0-smoothstep(0.94,0.98,s));',
' c=mix(c,vec3(1.0,0.79,0.30),gd*0.9);',
' float a=m*f*sqrt(max(f,0.0))*uAlpha;',
' gl_FragColor=vec4(c*a,a*0.66);',
'}'].join('\n');

function buildLayer(opt){
  opt=opt||{};
  var TH=opt.THREE||global.THREE,scene=opt.scene;
  if(!TH||!scene)return null;
  var low=opt.quality==='low',Q=low?0.6:1;
  var GAIN=opt.intensity==null?1:clamp(opt.intensity,0.3,1.3);
  var DYN=low?110:170,MAX=DYN+12;
  var tex=acquireTex(TH);
  var group=new TH.Group();group.name='UrielCelestialFX';
  var disposables=[];

  function v3(){return new TH.Vector3();}
  function mat(vs,fs,uni){
    uni.uMap={value:tex};
    var m=new TH.ShaderMaterial({uniforms:uni,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,depthTest:true,side:TH.DoubleSide,blending:TH.NormalBlending,premultipliedAlpha:true});
    m.toneMapped=false;m.forceSinglePass=true;disposables.push(m);return m;
  }
  function mesh(geo,m,order){
    var o=new TH.Mesh(geo,m);
    o.frustumCulled=false;o.visible=false;o.renderOrder=order;
    o.castShadow=false;o.receiveShadow=false;o.matrixAutoUpdate=false;
    o.raycast=function(){};
    group.add(o);return o;
  }
  function dyn(a){if(a.setUsage)a.setUsage(TH.DynamicDrawUsage);return a;}
  function vecHex(h){var c=rgb(h);return new TH.Vector3(c[0],c[1],c[2]);}
  function palette(a,b,c,d){return{deep:vecHex(a),mid:vecHex(b),light:vecHex(c),core:vecHex(d)};}

  var FP=URIEL_SPECIALS;
  var PAL={
    purification:palette(0xc07a12,FP.purification.flamePalette[0],FP.purification.flamePalette[2],0xffffff),
    sacredFlame:palette(FP.sacredFlame.flamePalette[0],FP.sacredFlame.flamePalette[1],FP.sacredFlame.flamePalette[2],FP.sacredFlame.flamePalette[3]),
    endImpurity:palette(0x3f8fdc,FP.endImpurity.flamePalette[0],FP.endImpurity.flamePalette[1],0xffffff),
    holy:palette(0x3aa0e8,0xa9dcff,0xdff4ff,0xffffff)
  };

  /* --- 1 draw call: todos os sprites ------------------------------- */
  var sg=new TH.InstancedBufferGeometry();
  sg.setAttribute('position',new TH.BufferAttribute(new Float32Array([-0.5,-0.5,0,0.5,-0.5,0,0.5,0.5,0,-0.5,0.5,0]),3));
  sg.setAttribute('uv',new TH.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));
  sg.setIndex(new TH.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1));
  var aPos=dyn(new TH.InstancedBufferAttribute(new Float32Array(MAX*4),4));
  var aDim=dyn(new TH.InstancedBufferAttribute(new Float32Array(MAX*4),4));
  var aCol=dyn(new TH.InstancedBufferAttribute(new Float32Array(MAX*4),4));
  sg.setAttribute('iPos',aPos);sg.setAttribute('iDim',aDim);sg.setAttribute('iCol',aCol);
  disposables.push(sg);
  var sprites=mesh(sg,mat(VS_SPRITE,FS_SPRITE,{}),6);

  /* --- quadrado compartilhado: feixe, estrela e chão --------------- */
  var quad=new TH.PlaneGeometry(1,1);disposables.push(quad);
  var uBeam={uTime:{value:0},uAlpha:{value:0},uGrow:{value:0},uFlame:{value:0},uTip:{value:1},uAspect:{value:1},uDeep:{value:PAL.holy.deep},uMid:{value:PAL.holy.mid},uLight:{value:PAL.holy.light},uCore:{value:PAL.holy.core}};
  var beamMesh=mesh(quad,mat(VS_QUAD,FS_BEAM,uBeam),5);
  var uStar={uTime:{value:0},uAlpha:{value:0}};
  var starMesh=mesh(quad,mat(VS_QUAD,FS_STAR,uStar),4);
  var uGround={uTime:{value:0},uAlpha:{value:0},uR:{value:0},uFill:{value:0},uA:{value:v3()},uB:{value:v3()}};
  var groundMesh=mesh(quad,mat(VS_QUAD,FS_GROUND,uGround),3);

  /* --- rastro da lâmina -------------------------------------------- */
  var TM=10,TSUB=3,TROWS=(TM-1)*TSUB+1,TLIFE=0.15;
  var tg=new TH.BufferGeometry();
  var tPos=dyn(new TH.BufferAttribute(new Float32Array(TROWS*6),3));
  var tInf=dyn(new TH.BufferAttribute(new Float32Array(TROWS*4),2));
  var tIdx=new Uint16Array((TROWS-1)*6);
  for(var ti=0;ti<TROWS-1;ti++){var tb=ti*2,tk=ti*6;tIdx[tk]=tb;tIdx[tk+1]=tb+1;tIdx[tk+2]=tb+3;tIdx[tk+3]=tb;tIdx[tk+4]=tb+3;tIdx[tk+5]=tb+2;}
  tg.setAttribute('position',tPos);tg.setAttribute('aInfo',tInf);
  tg.setIndex(new TH.BufferAttribute(tIdx,1));disposables.push(tg);
  var uTrail={uAlpha:{value:1}};
  var trailMesh=mesh(tg,mat(VS_TRAIL,FS_TRAIL,uTrail),7);
  var hist=new Float32Array(TM*6),hAge=new Float32Array(TM),hN=0,fed=false;

  /* --- pool de partículas ------------------------------------------ */
  function fa(){return new Float32Array(DYN);}
  var L=fa(),ML=fa(),X=fa(),Y=fa(),Z=fa(),VX=fa(),VY=fa(),VZ=fa(),GR=fa(),DR=fa(),PW=fa(),PH=fa(),RO=fa(),VR=fa(),GW=fa(),AL=fa(),GL=fa(),CR=fa(),CG=fa(),CB=fa(),CE=fa(),MO=fa(),FI=fa(),SN=fa(),CX=fa(),CY=fa(),CZ=fa();
  var cursor=0,n=0;

  /* --- estado ------------------------------------------------------- */
  var clock=0,F=1,px=0,py=0,pz=0,gy=0,ox=0,oy=0,oz=0;
  var state='',phase='',cU=0,cT=0,pU=-1,pT=-1;
  var R=[1,0,0],U=[0,1,0],V=[0,0,-1],AX=0,AZ=-1;
  var vHead=v3(),va=v3(),vb=v3(),vc=v3(),vd=v3();
  var acc={wing:0,step:0,slash:0,charge:0,beam:0,flame:0,spark:0,fall:0,burn:0,orbit:0};
  var wv={on:false,t:0,dur:1,x:0,z:0,r0:0,r1:1,a:1,fill:0};
  var ghostT=0,ghosts=0,layer;

  var bones={};
  function scan(model){
    bones={};
    if(model&&model.traverse)model.traverse(function(o){
      if(!o.isBone)return;
      var k=String(o.name||'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^mixamorig\d*/,'');
      for(var b in BONE_NAMES)if(!bones[b]&&BONE_NAMES[b].indexOf(k)>=0)bones[b]=o;
    });
    if(opt.bones)for(var c in opt.bones)if(opt.bones[c])bones[c]=opt.bones[c];
  }
  scan(opt.model);

  function worldPos(o,out,fresh){
    if(fresh&&o.updateWorldMatrix)o.updateWorldMatrix(true,false);
    return out.setFromMatrixPosition(o.matrixWorld);
  }
  function bonePos(name,out,fresh){
    if(bones[name])return worldPos(bones[name],out,fresh);
    var f=BONE_FALLBACK[name];
    return out.set(px+F*f[0],py+f[1],pz);
  }
  function blade(base,tip){
    if(opt.getBlade&&opt.getBlade(base,tip)!==false)return;
    if(opt.bladeBase&&opt.bladeTip){worldPos(opt.bladeBase,base,true);worldPos(opt.bladeTip,tip,true);return;}
    bonePos('handR',base,true);bonePos('foreR',tip,true);
    tip.subVectors(base,tip);
    if(tip.lengthSq()<1e-6)tip.set(F,0,0);
    tip.normalize().multiplyScalar(0.95).add(base);
  }
  function readCamera(){
    var c=opt.camera;if(!c)return;
    var e=c.matrixWorld.elements;
    R[0]=e[0];R[1]=e[1];R[2]=e[2];U[0]=e[4];U[1]=e[5];U[2]=e[6];
    V[0]=-e[8];V[1]=-e[9];V[2]=-e[10];
    var l=Math.sqrt(V[0]*V[0]+V[2]*V[2])||1;AX=V[0]/l;AZ=V[2]/l;
  }
  function angle(dx,dy,dz){return Math.atan2(dx*U[0]+dy*U[1]+dz*U[2],dx*R[0]+dy*R[1]+dz*R[2]);}
  function crossT(p){return pT<p&&cT>=p;}
  function crossU(p){return pU<p&&cU>=p;}
  function cnt(k){return Math.max(1,Math.round(k*Q));}
  function rate(key,perSec,dt){acc[key]+=perSec*Q*dt;var k=Math.floor(acc[key]);acc[key]-=k;return Math.min(k,6);}

  function put(cell,x,y,z,w,h,rot,alpha,c0,c1,c2,glow){
    if(n>=MAX||alpha<=0.004)return;
    var i=n*4,p=aPos.array,d=aDim.array,c=aCol.array;
    p[i]=x;p[i+1]=y;p[i+2]=z;p[i+3]=cell;
    d[i]=w;d[i+1]=h;d[i+2]=rot;d[i+3]=Math.min(1,alpha*GAIN);
    c[i]=c0;c[i+1]=c1;c[i+2]=c2;c[i+3]=glow;n++;
  }
  function putC(cell,x,y,z,w,h,rot,alpha,c,glow){put(cell,x,y,z,w,h,rot,alpha,c[0],c[1],c[2],glow);}
  function emit(cell,x,y,z,w,h,life,c,alpha,glow){
    var i=cursor;cursor=(cursor+1)%DYN;
    L[i]=ML[i]=Math.max(0.03,life);X[i]=x;Y[i]=y;Z[i]=z;VX[i]=VY[i]=VZ[i]=0;
    GR[i]=DR[i]=0;PW[i]=w;PH[i]=h;RO[i]=VR[i]=0;GW[i]=1;AL[i]=alpha;GL[i]=glow;
    CR[i]=c[0];CG[i]=c[1];CB[i]=c[2];CE[i]=cell;MO[i]=0;FI[i]=rnd()*6.283;SN[i]=0;
    CX[i]=CY[i]=CZ[i]=0;return i;
  }
  function feather(x,y,z,vx,vy,vz,life,size,gold){
    var i=emit(CELL.feather,x,y,z,size*0.9,size,life,gold?COL.gold:COL.light,0.95,0.30);
    VX[i]=vx;VY[i]=vy;VZ[i]=vz;GR[i]=0.45;DR[i]=1.3;RO[i]=rnd()*6.283;VR[i]=rr(-2.2,2.2);MO[i]=1;
    return i;
  }
  function streak(x,y,z,dx,dy,len,thick,speed,life,c){
    var i=emit(CELL.streak,x,y,z,len,thick,life,c,0.95,0.38);
    RO[i]=angle(dx,dy,0);VX[i]=dx*speed;VY[i]=dy*speed;DR[i]=5;SN[i]=1;GW[i]=0.7;
    return i;
  }
  function flame(x,y,z,vx,vy,size,life,c){
    var i=emit(CELL.flame,x,y,z,size*0.62,size,life,c,0.9,0.36);
    VX[i]=vx;VY[i]=vy;DR[i]=1.2;RO[i]=angle(vx,vy,0)-Math.PI/2;GW[i]=0.45;
    return i;
  }
  function pull(tx,ty,tz,rad,life,size,isFeather,c){
    var a=rnd()*6.283,x=tx+Math.cos(a)*rad*R[0],y=ty+Math.sin(a)*rad,z=tz+Math.cos(a)*rad*R[2];
    var i=emit(isFeather?CELL.feather:CELL.streak,x,y,z,isFeather?size*0.9:size*1.7,isFeather?size:size*0.32,life,c,0.9,0.34);
    RO[i]=angle(tx-x,ty-y,tz-z)-(isFeather?Math.PI/2:0);
    MO[i]=2;CX[i]=tx;CY[i]=ty;CZ[i]=tz;GW[i]=0.5;return i;
  }
  function orbit(cx,cy,cz,rad,spin,rise,life,size,isFeather,c){
    var i=emit(isFeather?CELL.feather:CELL.glow,cx,cy,cz,isFeather?size*0.9:size,size,life,c,0.95,0.32);
    MO[i]=3;CX[i]=cx;CZ[i]=cz;VX[i]=spin;VY[i]=rise;VZ[i]=rad;VR[i]=spin*0.6;RO[i]=rnd()*6.283;
    return i;
  }
  function wave(x,z,r0,r1,dur,a,fill,cA,cB){
    wv.on=true;wv.t=0;wv.x=x;wv.z=z;wv.r0=r0;wv.r1=r1;wv.dur=dur;wv.a=a;wv.fill=fill;
    uGround.uA.value.set(cA[0],cA[1],cA[2]);uGround.uB.value.set(cB[0],cB[1],cB[2]);
  }
  function place(o,x0,x1,x2,y0,y1,y2,cx,cy,cz){
    var a=x1*y2-x2*y1,b=x2*y0-x0*y2,c=x0*y1-x1*y0,l=Math.sqrt(a*a+b*b+c*c)||1;
    o.matrix.set(x0,y0,a/l,cx,x1,y1,b/l,cy,x2,y2,c/l,cz,0,0,0,1);
    o.matrixWorldNeedsUpdate=true;o.visible=true;
  }
  function beam(x,y,z,dx,dy,dz,len,rad,pal,fl,grow,alpha,tip){
    if(alpha<=0.01||grow<=0.01)return;
    var s0=dy*V[2]-dz*V[1],s1=dz*V[0]-dx*V[2],s2=dx*V[1]-dy*V[0];
    var l=Math.sqrt(s0*s0+s1*s1+s2*s2)||1,w=rad*3.2/l;
    place(beamMesh,dx*len,dy*len,dz*len,s0*w,s1*w,s2*w,x+dx*len/2,y+dy*len/2,z+dz*len/2);
    uBeam.uTime.value=clock;uBeam.uAlpha.value=Math.min(1,alpha*GAIN);
    uBeam.uGrow.value=grow;uBeam.uFlame.value=fl;uBeam.uTip.value=tip;
    uBeam.uAspect.value=len/Math.max(0.1,rad*3.2);
    uBeam.uDeep.value=pal.deep;uBeam.uMid.value=pal.mid;uBeam.uLight.value=pal.light;uBeam.uCore.value=pal.core;
  }
  /* A esfera sempre cabe: reduz ou recua para dentro do quadro. */
  function star(x,y,z,sc,alpha){
    var c=opt.camera;
    if(c&&c.isPerspectiveCamera){
      var e=c.matrixWorld.elements,a=x-e[12],b=y-e[13],d=z-e[14];
      var dist=a*V[0]+b*V[1]+d*V[2];
      if(dist>0.5){
        var hh=dist*Math.tan(c.fov*Math.PI/360)/(c.zoom||1),hw=hh*(c.aspect||1.7);
        sc=Math.min(sc,0.94*Math.min(hh,hw)/1.30);
        var lx=Math.max(0,hw*0.97-1.30*sc),ly=Math.max(0,hh*0.97-1.05*sc);
        var qx=a*R[0]+b*R[1]+d*R[2],qy=a*U[0]+b*U[1]+d*U[2];
        var mx=clamp(qx,-lx,lx)-qx,my=clamp(qy,-ly,ly)-qy;
        x+=R[0]*mx+U[0]*my;y+=R[1]*mx+U[1]*my;z+=R[2]*mx+U[2]*my;
      }
    }
    var s=2.8*sc;
    place(starMesh,R[0]*s,R[1]*s,R[2]*s,U[0]*s,U[1]*s,U[2]*s,x,y,z);
    uStar.uTime.value=clock;uStar.uAlpha.value=clamp(alpha,0,1);
  }

  /* --- rastro -------------------------------------------------------- */
  function feedTrail(foot,w){
    if(foot){
      bonePos('footR',vb,true);bonePos('hips',va,true);
      va.sub(vb);if(va.lengthSq()<1e-6)va.set(0,1,0);
      va.normalize().multiplyScalar(w*2.4).add(vb);
    }else{blade(va,vb);va.lerp(vb,0.30);}
    hist.copyWithin(6,0,(TM-1)*6);hAge.copyWithin(1,0,TM-1);
    hist[0]=va.x;hist[1]=va.y;hist[2]=va.z;hist[3]=vb.x;hist[4]=vb.y;hist[5]=vb.z;
    hAge[0]=0;hN=Math.min(TM,hN+1);fed=true;
  }
  function catmull(a,b,c,d,t){
    return 0.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  }
  function drawTrail(){
    while(hN>0&&hAge[hN-1]>=TLIFE)hN--;
    if(hN<2){trailMesh.visible=false;return;}
    var p=tPos.array,f=tInf.array,row=0;
    for(var k=0;k<hN-1;k++){
      var i0=Math.max(0,k-1)*6,i1=k*6,i2=(k+1)*6,i3=Math.min(hN-1,k+2)*6;
      var steps=k===hN-2?TSUB+1:TSUB;
      for(var j=0;j<steps;j++){
        var t=j/TSUB,g=clamp((hAge[k]+(hAge[k+1]-hAge[k])*t)/TLIFE,0,1);
        for(var m=0;m<6;m++)p[row*6+m]=catmull(hist[i0+m],hist[i1+m],hist[i2+m],hist[i3+m],t);
        f[row*4]=g;f[row*4+1]=0;f[row*4+2]=g;f[row*4+3]=1;row++;
      }
    }
    tg.setDrawRange(0,(row-1)*6);tPos.needsUpdate=true;tInf.needsUpdate=true;
    uTrail.uAlpha.value=Math.min(1,0.95*GAIN);trailMesh.visible=true;
  }

  /* --- movimento ----------------------------------------------------- */
  function wingFeathers(k,force,life){
    for(var i=0;i<k;i++){
      var side=rnd()<0.5?-1:1;
      feather(px+side*rr(0.25,0.70)+AX*0.25,py+rr(1.05,1.80),pz+AZ*0.25,side*force*rr(0.4,1),rr(0.1,0.6)*force,0,life*rr(0.75,1.15),rr(0.13,0.21),rnd()<0.28);
    }
  }
  function dust(k,spread){
    for(var i=0;i<k;i++){
      var s=rnd()<0.5?-1:1,j=emit(CELL.glow,px+s*rr(0.05,0.3),gy+0.08,pz,rr(0.18,0.32),rr(0.10,0.18),rr(0.25,0.42),COL.light,0.5,0.22);
      VX[j]=s*spread*rr(0.5,1);VY[j]=rr(0.1,0.4);DR[j]=3;GW[j]=1.8;
    }
  }
  function ghost(){
    var c=ghosts%2?COL.sky:COL.pale,i,k,g;
    for(k=0;k<GHOST_LIMBS.length;k++){
      g=GHOST_LIMBS[k];bonePos(g[0],va);bonePos(g[1],vb);
      var dx=vb.x-va.x,dy=vb.y-va.y,dz=vb.z-va.z,len=Math.sqrt(dx*dx+dy*dy+dz*dz);
      i=emit(CELL.limb,(va.x+vb.x)/2+AX*0.2,(va.y+vb.y)/2,(va.z+vb.z)/2+AZ*0.2,len*1.3+0.04,g[2],0.20,c,0.46,0.26);
      RO[i]=angle(dx,dy,dz);SN[i]=1;
    }
    i=emit(CELL.limb,vHead.x+AX*0.2,vHead.y+0.06,vHead.z+AZ*0.2,0.24,0.25,0.20,c,0.40,0.24);SN[i]=1;
    bonePos('chest',vc);
    for(k=0;k<4;k++){
      var s=k<2?-1:1,a=(k%2?1.15:0.62)*s,ln=k%2?0.70:0.88;
      i=emit(CELL.feather,vc.x-Math.sin(a)*ln*0.5*R[0]+AX*0.3,vc.y+0.12+Math.cos(a)*ln*0.5,vc.z-Math.sin(a)*ln*0.5*R[2]+AZ*0.3,ln*0.8,ln,0.22,COL.light,0.42,0.26);
      RO[i]=a;SN[i]=1;
    }
    ghosts++;
  }
  function doDash(dt){
    ghostT-=dt;
    if(ghostT<=0&&ghosts<(low?3:4)){ghost();ghostT=0.045;}
    for(var k=rate('spark',46,dt);k>0;k--)streak(px-F*rr(0.2,0.6)+AX*0.2,py+rr(0.35,1.45),pz+AZ*0.2,-F,0,rr(0.6,1.1),rr(0.04,0.08),1.2,0.16,rnd()<0.25?COL.gold:COL.light);
    for(k=rate('wing',30,dt);k>0;k--)feather(px-F*rr(0.2,0.6)+AX*0.25,py+rr(0.7,1.7),pz+AZ*0.25,-F*rr(0.3,1.2),rr(0,0.5),0,rr(0.45,0.7),rr(0.12,0.19),rnd()<0.2);
  }

  /* --- entrada (3,4 s; tudo some antes de 3,15 s) -------------------- */
  function doEntrance(dt){
    var t=cT,i,k;
    if(t<3.10){
      var open=smooth(0,0.45,t),fade=1-smooth(2.35,3.05,t);
      beam(px+AX*0.6,gy+4.8,pz+AZ*0.6,0,-1,0,4.8,0.10+0.66*open,PAL.holy,0.12,smooth(0,0.28,t)*1.06,0.66*fade,0);
      putC(CELL.glow,px+AX*0.5,gy+1.25,pz+AZ*0.5,2.6*open,2.9*open,0,0.46*fade,COL.sky,0.30);
      putC(CELL.ring,px+AX*0.55,gy+2.12,pz+AZ*0.55,0.95*open,0.26*open,0,0.80*fade,COL.gold,0.34);
    }
    if(crossT(0.22)){
      wave(px,pz,0.15,1.7,2.4,0.85,0.5,COL.sky,COL.goldL);
      for(k=cnt(8);k>0;k--)streak(px+rr(-0.5,0.5)+AX*0.3,gy+rr(0.1,0.4),pz+AZ*0.3,0,1,rr(0.4,0.9),0.05,rr(1,2.2),rr(0.25,0.4),k%3?COL.light:COL.gold);
    }
    if(crossT(0.50))wingFeathers(cnt(12),1.7,1.3);
    if(t>0.10&&t<2.35)for(k=rate('fall',17,dt);k>0;k--){
      var s=rnd()<0.5?-1:1;
      i=feather(px+s*rr(0.28,1.20),gy+rr(2.2,3.1),pz+rr(-0.35,0.35)+AZ*0.15,rr(-0.1,0.1),-rr(0.9,1.4),0,Math.min(rr(1.2,1.7),3.05-t),rr(0.15,0.25),rnd()<0.38);
      DR[i]=0.25;GR[i]=0.1;
    }
    if(crossT(2.80)){
      blade(va,vb);
      i=emit(CELL.burst,vb.x-AX*0.15,vb.y,vb.z-AZ*0.15,0.42,0.42,0.24,COL.goldL,0.95,0.40);SN[i]=1;VR[i]=2;
    }
  }

  /* --- básicos ------------------------------------------------------- */
  function doBasic(name,def,dt){
    var on=cU>=def.a0-0.06&&cU<=def.a1+0.05,foot=def.anchor==='footR',i,k;
    if(on&&dt>0)feedTrail(foot,def.trailW);
    if(on)for(k=rate('slash',name==='light'?14:24,dt);k>0;k--){
      if(foot)bonePos('footR',vb,true);else blade(va,vb);
      feather(vb.x,vb.y,vb.z+AZ*0.1,F*rr(0.2,1.0),rr(-0.2,0.7),0,rr(0.30,0.50),rr(0.10,0.16),rnd()<0.30);
    }
    if(!crossU(def.a0))return;
    if(name==='heavy'){
      bonePos('handR',va,true);
      i=streak(va.x+F*0.75-AX*0.1,va.y,va.z-AZ*0.1,F,0,1.7,0.24,2.2,0.18,COL.sky);AL[i]=1;
      streak(va.x+F*0.90-AX*0.12,va.y,va.z-AZ*0.12,F,0,1.25,0.09,2.4,0.16,COL.pale);
      i=emit(CELL.burst,va.x+F*1.15-AX*0.15,va.y,va.z-AZ*0.15,0.50,0.50,0.17,COL.goldL,1,0.42);SN[i]=1;VX[i]=F*1.8;
      for(k=0;k<2;k++){
        i=emit(CELL.ring,va.x+F*(0.65+k*0.35),va.y,va.z,0.16,0.50,0.22+k*0.05,k?COL.light:COL.sky,0.9,0.34);
        VX[i]=F*3.2;DR[i]=3;GW[i]=1.7;SN[i]=1;
      }
    }else if(name==='low'){
      for(k=cnt(6);k>0;k--){
        var x=px+F*rr(0.35,1.35);
        feather(x,gy+0.06,pz,F*rr(0.2,0.9),rr(1.0,1.9),0,rr(0.40,0.65),rr(0.11,0.17),k%3===0);
        i=emit(CELL.glow,x,gy+0.08,pz,rr(0.22,0.38),rr(0.10,0.18),rr(0.24,0.38),COL.light,0.55,0.24);
        VX[i]=F*rr(0.5,1.5);VY[i]=rr(0.15,0.5);DR[i]=3;GW[i]=1.7;
      }
    }else if(name==='air'||name==='med'){
      bonePos('chest',vc);var a=name==='air';
      i=emit(CELL.arc,vc.x+F*(a?0.35:0.30)+AX*0.1,vc.y-0.05,vc.z+AZ*0.1,a?1.35:1.10,a?1.50:1.20,a?0.20:0.15,COL.sky,a?0.72:0.45,0.32);
      RO[i]=angle(F,-0.55,0);SN[i]=1;GW[i]=1.12;
    }else if(name==='kick'){
      for(k=cnt(9);k>0;k--)orbit(px,py+rr(0.7,1.55),pz,rr(0.50,0.85),F*rr(8,11),rr(0.2,0.8),rr(0.32,0.46),rr(0.13,0.20),true,k%4===0?COL.gold:COL.light);
    }
  }

  /* --- especiais ----------------------------------------------------- */
  function charge(x,y,z,k,c,hot){
    putC(CELL.glow,x-AX*0.12,y,z-AZ*0.12,0.30+0.55*k,0.30+0.55*k,0,0.40+0.50*k,c,0.36);
    putC(CELL.burst,x-AX*0.14,y,z-AZ*0.14,0.16+0.30*k,0.16+0.30*k,clock*3,0.9*k,hot,0.42);
  }
  function doSpecial(name,def,dt){
    var two=name==='sacredFlame',fire=two?1:name==='purification'?0.28:0.08;
    var c=two?COL.neon:name==='purification'?COL.gold:COL.light;
    var hot=two?COL.neonL:name==='purification'?COL.goldL:COL.pale;
    var k,i,s0=def.spawnU,end=def.a1+0.12;
    if(cU>end)return;
    bonePos(name==='endImpurity'?'handL':'handR',va,true);
    if(two)bonePos('handL',vb,true);
    if(cU<s0){
      k=smooth(0.06,s0,cU);
      charge(va.x,va.y,va.z,k,c,hot);
      if(two){
        charge(vb.x,vb.y,vb.z,k,c,hot);
        for(i=rate('flame',30,dt);i>0;i--){var h=rnd()<0.5?va:vb;flame(h.x+rr(-0.06,0.06),h.y,h.z,rr(-0.2,0.2),rr(0.7,1.4),rr(0.16,0.30),rr(0.22,0.36),rnd()<0.5?COL.neon:COL.neonD);}
      }
      for(i=rate('charge',22,dt);i>0;i--)pull(va.x,va.y,va.z,rr(0.45,0.75),0.28,rr(0.10,0.16),rnd()<0.35,rnd()<0.4?hot:c);
      return;
    }
    if(two)va.lerp(vb,0.5);
    var bx=va.x-AX*0.15,by=va.y,bz=va.z-AZ*0.15;
    var grow=smooth(s0-0.02,s0+0.12,cU),alpha=1-smooth(def.a1,end,cU);
    beam(bx,by,bz,F,0,0,def.beamLen,def.beamR,PAL[name],fire,grow,alpha*0.97,1);
    putC(CELL.glow,bx,by,bz,def.beamR*2.0,def.beamR*2.0,0,0.75*alpha,c,0.38);
    if(crossU(s0)){
      i=emit(CELL.ring,bx+F*0.12,by,bz,def.beamR*0.6,def.beamR*1.7,0.26,hot,0.9,0.36);SN[i]=1;GW[i]=1.7;VX[i]=F*1.4;
      for(k=cnt(5);k>0;k--)streak(bx,by+rr(-0.12,0.12),bz,F,rr(-0.35,0.35),rr(0.35,0.7),0.06,rr(3,6),rr(0.15,0.24),k%2?c:hot);
    }
    if(alpha>0.3){
      var reach=def.beamLen*grow;
      for(k=rate('beam',two?12:18,dt);k>0;k--)feather(bx+F*rr(0.2,reach),by+rr(-1,1)*def.beamR*0.9,bz,F*rr(1.2,2.8),rr(-0.3,0.6),0,rr(0.35,0.6),rr(0.11,0.18),name==='purification'?rnd()<0.6:rnd()<0.15);
      if(two)for(k=rate('flame',34,dt);k>0;k--)flame(bx+F*rr(0.3,reach),by+rr(-0.4,0.45),bz,F*rr(1.2,2.6),rr(0.5,1.5),rr(0.22,0.44),rr(0.24,0.42),rnd()<0.55?COL.neon:COL.neonD);
    }
  }

  /* --- agarrão ------------------------------------------------------- */
  function doGrab(dt){
    var mx=(px+ox)/2,mz=(pz+oz)/2,i,k;
    if(crossT(0.30)){
      i=emit(CELL.burst,mx+AX*0.35,py+1.25,mz+AZ*0.35,1.25,1.25,0.20,COL.sky,0.85,0.36);SN[i]=1;GW[i]=1.25;
      i=emit(CELL.glow,mx+AX*0.40,py+1.20,mz+AZ*0.40,1.9,1.9,0.28,COL.light,0.60,0.34);SN[i]=1;
      wingFeathers(cnt(6),1.2,0.7);
    }
    if(cT>0.42&&cT<1.36){
      for(k=rate('orbit',28,dt);k>0;k--)orbit(mx,py+rr(0.15,1.2),mz,rr(0.75,1.10),F*rr(6.5,8.5),rr(0.8,1.5),rr(0.45,0.65),rr(0.14,0.22),true,rnd()<0.28?COL.gold:COL.light);
      for(k=rate('spark',14,dt);k>0;k--)orbit(mx,py+rr(0.2,1.5),mz,rr(0.85,1.15),F*8.5,1.0,0.4,rr(0.08,0.14),false,COL.sky);
    }
    if(crossT(URIEL_MOVEMENT.grab.throwAt)){
      for(k=cnt(6);k>0;k--)streak(px+F*0.6,py+rr(0.8,1.6),pz+AZ*0.1,F,rr(-0.05,0.4),rr(0.7,1.3),0.08,rr(4,8),rr(0.18,0.28),k%3?COL.sky:COL.pale);
      wave(px+F*0.4,pz,0.2,1.7,0.45,0.75,0.15,COL.sky,COL.light);
    }
  }

  /* --- ultimates ----------------------------------------------------- */
  function doJudgment(dt){
    var i,k,s;
    if(phase==='recover')return;
    if(phase==='dash'){
      k=smooth(0.02,0.50,cT);bonePos('handR',va,true);bonePos('handL',vb,true);
      charge(va.x,va.y,va.z,k,COL.neon,COL.neonL);charge(vb.x,vb.y,vb.z,k,COL.neon,COL.neonL);
      for(i=rate('flame',34,dt);i>0;i--){s=rnd()<0.5?va:vb;flame(s.x,s.y,s.z,rr(-0.2,0.2),rr(0.8,1.6),rr(0.18,0.34),rr(0.22,0.36),rnd()<0.5?COL.neon:COL.neonD);}
      return;
    }
    var bx=ox+AX*0.55,bz=oz+AZ*0.55,al=1-smooth(1.95,2.40,cT);
    if(cT<2.40){
      k=smooth(0,0.35,cT)*al;
      for(i=0;i<3;i++)putC(CELL.ring,bx,gy+2.95+i*0.24,bz,(2.5-i*0.5)*(0.75+0.25*k),(0.52-i*0.09),Math.sin(clock*1.3+i*2)*0.05,0.85*k,i===1?COL.gold:COL.neonL,0.34);
      for(i=rate('orbit',20,dt);i>0;i--)orbit(ox,gy+rr(2.6,3.4),oz,rr(0.7,1.3),rr(4,6),rr(-0.5,0.2),rr(0.4,0.7),rr(0.07,0.15),false,rnd()<0.3?COL.gold:COL.neonL);
      beam(bx,gy+5.2,bz,0,-1,0,5.2,0.88+0.05*Math.sin(clock*17),PAL.sacredFlame,1,smooth(0.28,0.58,cT)*1.08,0.94*al,0.12);
    }
    if(crossT(0.56)){
      wave(ox,oz,0.3,2.4,0.95,0.95,0.55,COL.neonD,COL.neonL);
      for(i=cnt(10);i>0;i--){s=i%2?1:-1;feather(ox+s*rr(0.2,0.5),gy+rr(0.2,1.0),oz,s*rr(1.2,2.8),rr(1.0,2.4),0,rr(0.7,1.1),rr(0.15,0.24),i%4===0);}
    }
    if(crossT(1.30))wave(ox,oz,0.3,2.1,0.80,0.80,0.45,COL.neonD,COL.neonL);
    if(cT>0.56&&cT<1.95){
      for(i=rate('flame',32,dt);i>0;i--){s=rnd()<0.5?-1:1;flame(ox+s*rr(0.38,1.10),gy+rr(0.05,0.3),oz+AZ*0.1,s*rr(0.1,0.7),rr(1.4,3.0),rr(0.30,0.62),rr(0.28,0.48),rnd()<0.5?COL.neon:COL.neonD);}
      for(i=rate('spark',14,dt);i>0;i--)streak(ox+rr(-1.5,1.5),gy+rr(1.4,3.2),oz+AZ*0.2,0,-1,rr(0.3,0.7),0.05,rr(3,6),rr(0.2,0.35),rnd()<0.2?COL.gold:COL.neonL);
      for(i=rate('fall',8,dt);i>0;i--)feather(ox+rr(-1.6,1.6),gy+rr(1.6,3.0),oz+AZ*0.15,rr(-0.4,0.4),-rr(0.2,0.7),0,rr(0.7,1.1),rr(0.14,0.22),rnd()<0.25);
    }
  }
  function doAlbedo(dt){
    if(phase==='dash'||phase==='recover')return;
    var sx=ox+AX*0.6,sy=gy+1.55,sz=oz+AZ*0.6,i,k;
    if(cT<1.25){
      k=smooth(0,0.5,cT)*(1-smooth(1.0,1.25,cT));
      bonePos('handR',va,true);bonePos('handL',vb,true);
      charge(va.x,va.y,va.z,k*0.8,COL.sky,COL.pale);charge(vb.x,vb.y,vb.z,k*0.8,COL.sky,COL.pale);
    }
    if(cT<2.47){
      var g=clamp(cT/1.15,0,1);g=1-Math.pow(1-g,2.4);
      var boom=clamp((cT-2.25)/0.22,0,1);
      star(sx,sy,sz,Math.max(0.02,1.25*g*(1+0.018*Math.sin(clock*9)+0.05*boom)),1-boom);
    }
    if(cT<2.10){
      for(i=rate('orbit',20,dt);i>0;i--)pull(sx,sy,sz,rr(1.7,2.4),rr(0.45,0.70),rr(0.16,0.24),true,rnd()<0.28?COL.gold:COL.light);
      for(i=rate('spark',16,dt);i>0;i--)pull(sx,sy,sz,rr(1.5,2.2),rr(0.30,0.45),rr(0.14,0.24),false,rnd()<0.3?COL.goldL:COL.sky);
    }
    if(crossT(2.25)){
      i=emit(CELL.burst,sx,sy,sz,2.3,2.3,0.30,COL.light,0.88,0.38);SN[i]=1;GW[i]=1.35;
      i=emit(CELL.ring,sx,sy,sz,1.5,1.5,0.42,COL.sky,0.95,0.34);SN[i]=1;GW[i]=2.2;
      i=emit(CELL.ring,sx,sy,sz,1.0,1.0,0.52,COL.gold,0.80,0.32);SN[i]=1;GW[i]=2.6;
      for(k=cnt(12);k>0;k--){var a=rnd()*6.283;streak(sx+Math.cos(a)*0.7,sy+Math.sin(a)*0.7,sz,Math.cos(a),Math.sin(a),rr(0.6,1.2),0.09,rr(4,8),rr(0.24,0.40),k%4?COL.sky:COL.pale);}
      for(k=cnt(18);k>0;k--){var b=rnd()*6.283;feather(sx+Math.cos(b)*0.5,sy+Math.sin(b)*0.5,sz+AZ*0.05,Math.cos(b)*rr(1.8,4.2),Math.sin(b)*rr(1.4,3.4)+0.5,0,rr(0.6,0.75),rr(0.16,0.27),k%4===0);}
      wave(ox,oz,0.4,2.9,0.70,0.90,0.35,COL.sky,COL.pale);
    }
  }

  /* --- impacto no instante real do dano ------------------------------ */
  function impactCore(kind,x,y,z,blocked){
    var ix=x-AX*0.32,iz=z-AZ*0.32,i,k,a;
    if(kind==='burn'){
      for(k=0;k<2;k++)flame(ix+rr(-0.18,0.18),y+rr(-0.2,0.2),iz,rr(-0.15,0.15),rr(0.6,1.1),rr(0.16,0.24),0.32,k?COL.gold:COL.sky);
      return;
    }
    if(blocked){
      i=emit(CELL.arc,ix,y,iz,0.55,0.85,0.18,COL.sky,0.9,0.34);RO[i]=angle(-F,0,0);SN[i]=1;GW[i]=1.15;
      for(k=cnt(3);k>0;k--)streak(ix,y,iz,-F*rr(0.4,1),rr(-0.8,0.8),0.26,0.05,rr(2,4),0.16,COL.light);
      feather(ix,y,iz,-F*0.6,0.8,0,0.45,0.14,false);
      return;
    }
    var basic=URIEL_BASICS[kind],ult=kind==='finalJudgment'||kind==='albedo';
    var p=basic?basic.power:ult?1.7:kind==='grab'?1.15:1.25;
    var fire=kind==='sacredFlame'||kind==='finalJudgment';
    var c=fire?COL.neon:kind==='purification'?COL.gold:kind==='endImpurity'||kind==='albedo'?COL.light:COL.sky;
    var c2=fire?COL.neonL:kind==='endImpurity'||kind==='albedo'?COL.sky:COL.goldL;
    var sz=0.42+0.58*p;
    i=emit(CELL.burst,ix,y,iz,sz*1.15,sz*1.15,0.13+0.05*p,c,0.95,0.36);SN[i]=1;RO[i]=rnd()*6.283;GW[i]=1.35;
    i=emit(CELL.burst,ix-AX*0.03,y,iz-AZ*0.03,sz*0.58,sz*0.58,0.11+0.03*p,c2,1,0.42);SN[i]=1;RO[i]=rnd()*6.283;
    i=emit(CELL.ring,ix,y,iz,sz*0.40,sz*0.40,0.20+0.06*p,c,0.85,0.32);SN[i]=1;GW[i]=2.9;
    for(k=cnt(3+p*5);k>0;k--){a=rr(-1.05,1.05);streak(ix,y,iz,F*Math.cos(a),Math.sin(a),rr(0.25,0.50)*sz,0.055*sz+0.02,rr(3,6.5)*sz,rr(0.15,0.26),k%3?c:c2);}
    for(k=cnt(2+p*4);k>0;k--)feather(ix,y+rr(-0.1,0.1),iz,F*rr(0.4,2.2)*p,rr(0.4,1.9),0,rr(0.45,0.80),rr(0.12,0.19),k%3===0&&!fire);
    if(kind==='heavy'||kind==='grab'){
      i=emit(CELL.ring,ix+F*0.1,y,iz,0.20,0.75,0.24,COL.light,0.85,0.34);SN[i]=1;GW[i]=1.8;VX[i]=F*3.4;DR[i]=3;
    }
    if(kind==='purification')for(k=0;k<3;k++)streak(ix+(k-1)*0.20,y+0.15,iz,0,1,k===1?1.9:1.2,k===1?0.20:0.10,0.9,0.32,k===1?COL.goldL:COL.gold);
    if(fire)for(k=cnt(9);k>0;k--)flame(ix+rr(-0.35,0.35),y+rr(-0.5,0.3),iz,F*rr(0,0.8),rr(1.2,2.8),rr(0.26,0.50),rr(0.28,0.50),k%2?COL.neon:COL.neonD);
    if(kind==='endImpurity')for(k=cnt(7);k>0;k--)flame(ix+rr(-0.25,0.25),y+rr(-0.5,0.3),iz,rr(-0.1,0.1),rr(0.4,1.0),rr(0.16,0.28),rr(0.45,0.75),k%3?COL.light:COL.sky);
    if(ult)wave(x,z,0.3,2.3,0.6,0.85,0.3,fire?COL.neonD:COL.sky,fire?COL.neonL:COL.pale);
  }

  /* --- entrada em cada estado ----------------------------------------- */
  function enter(s,prev){
    var i;ghostT=0;ghosts=0;
    if(prev==='entrance'){for(i=0;i<DYN;i++)L[i]=0;wv.on=false;}
    if((prev==='jump'||prev==='air')&&s!=='jump'&&s!=='air'&&s!=='hit'&&s!=='hitLarge'&&s!=='ko'){dust(cnt(5),1.3);wingFeathers(cnt(2),0.6,0.6);}
    if(s==='jump'){dust(cnt(3),0.8);wingFeathers(cnt(3),0.8,0.7);}
    else if(s==='hit')wingFeathers(cnt(3),1.3,0.6);
    else if(s==='hitLarge')wingFeathers(cnt(7),2.0,0.8);
    else if(s==='ko')wingFeathers(cnt(10),1.4,1.5);
    else if(s==='block'){i=emit(CELL.arc,px+F*0.42,py+1.15,pz,0.50,1.15,0.18,COL.sky,0.55,0.30);RO[i]=angle(F,0,0);SN[i]=1;}
  }

  function stepParticles(dt){
    for(var i=0;i<DYN;i++){
      if(L[i]<=0)continue;
      L[i]-=dt;if(L[i]<=0)continue;
      var q=1-L[i]/ML[i],m=MO[i],k;
      if(m===3){
        FI[i]+=VX[i]*dt;Y[i]+=VY[i]*dt;
        X[i]=CX[i]+Math.cos(FI[i])*VZ[i];Z[i]=CZ[i]+Math.sin(FI[i])*VZ[i];
      }else if(m===2){
        k=Math.min(1,dt*(2+q*12));
        X[i]+=(CX[i]-X[i])*k;Y[i]+=(CY[i]-Y[i])*k;Z[i]+=(CZ[i]-Z[i])*k;
      }else{
        k=Math.max(0,1-DR[i]*dt);
        VX[i]*=k;VY[i]=VY[i]*k-GR[i]*dt;VZ[i]*=k;
        X[i]+=VX[i]*dt;Y[i]+=VY[i]*dt;Z[i]+=VZ[i]*dt;
        if(m===1){
          X[i]+=Math.cos(clock*3.2+FI[i])*0.18*dt;
          RO[i]+=Math.sin(clock*5+FI[i])*1.4*dt;
          if(Y[i]<gy+0.03){Y[i]=gy+0.03;VY[i]=0;VR[i]=0;}
        }
      }
      RO[i]+=VR[i]*dt;
      var a=AL[i]*Math.min(1,(1-q)*2.2);
      if(!SN[i])a*=Math.min(1,q*9);
      /* Nada cobre o rosto dele. */
      var hx=(X[i]-vHead.x)*R[0]+(Z[i]-vHead.z)*R[2],hy=Y[i]-vHead.y-0.05;
      if(hx*hx+hy*hy<0.05)a*=0.12;
      var g=1+(GW[i]-1)*(1-(1-q)*(1-q));
      put(CE[i],X[i],Y[i],Z[i],PW[i]*g,PH[i]*g,RO[i],a,CR[i],CG[i],CB[i],GL[i]);
    }
  }
  function drawWave(dt){
    if(!wv.on){groundMesh.visible=false;return;}
    wv.t+=dt;var q=wv.t/wv.dur;
    if(q>=1){wv.on=false;groundMesh.visible=false;return;}
    var e=1-Math.pow(1-q,3),half=wv.r1*1.12,r=wv.r0+(wv.r1-wv.r0)*e;
    uGround.uTime.value=clock;uGround.uR.value=r/half;uGround.uFill.value=wv.fill*(1-q);
    uGround.uAlpha.value=Math.min(1,wv.a*GAIN*Math.min(1,(1-q)*1.8));
    place(groundMesh,half*2,0,0,0,0,-half*2,wv.x,gy+0.025,wv.z);
  }

  function updateCore(dt,s){
    dt=clamp(+dt||0,0,0.05);clock+=dt;
    F=s.facing<0?-1:1;px=+s.x||0;py=+s.y||0;pz=+s.z||0;gy=+s.groundY||0;
    ox=s.tx==null?px+F*1.4:+s.tx;oy=s.ty==null?gy:+s.ty;oz=s.tz==null?pz:+s.tz;
    readCamera();
    n=0;fed=false;beamMesh.visible=false;starMesh.visible=false;
    if(s.visible===false){group.visible=false;return;}
    group.visible=true;
    bonePos('head',vHead);

    var name=s.state||'idle',ph=s.phase||'cine';
    var basic=URIEL_BASICS[name],spec=URIEL_SPECIALS[name],def=basic||spec;
    var dur=def?def.dur:name==='grab'?URIEL_MOVEMENT.grab.duration:name==='entrance'?URIEL_MOVEMENT.entrance.duration:name==='finalJudgment'?URIEL_ULTIMATE_FINAL_JUDGMENT[ph+'Dur']:name==='albedo'?URIEL_ULTIMATE_ALBEDO[ph+'Dur']:1;
    dur=dur||1;
    cT=s.t!=null?+s.t:(+s.u||0)*dur;
    cU=s.u!=null?+s.u:cT/dur;
    if(name!==state||ph!==phase||cU<pU-0.3){
      if(name!==state)enter(name,state);
      state=name;phase=ph;pU=pT=-1;
    }

    /* Fundo azul-profundo: destaca asas e espada até em cenário claro. */
    var show=name==='entrance'?smooth(0.05,0.6,cT):name==='ko'?0.4:1;
    putC(CELL.glow,px+AX*0.45,py+1.18,pz+AZ*0.45,2.3,2.7,0,0.36*show,COL.navy,0);
    if(opt.contactShadow!==false)putC(CELL.glow,px,gy+0.04,pz,1.25,0.22,0,0.42*show*Math.max(0,1-(py-gy)*0.6),COL.shadow,0);

    var k;
    if(basic)doBasic(name,basic,dt);
    else if(spec)doSpecial(name,spec,dt);
    else if(name==='entrance')doEntrance(dt);
    else if(name==='dash')doDash(dt);
    else if(name==='grab')doGrab(dt);
    else if(name==='finalJudgment')doJudgment(dt);
    else if(name==='albedo')doAlbedo(dt);
    else{
      k=name==='run'?3.5:name==='jump'?2.5:name==='walk'||name==='walkback'?1.4:name==='idle'?0.7:0;
      if(k)for(k=rate('wing',k,dt);k>0;k--)wingFeathers(1,0.35,1.1);
      if(name==='run'&&rate('step',5,dt))dust(1,0.6);
    }
    if(s.burning)for(k=rate('burn',8,dt);k>0;k--)flame(ox+rr(-0.24,0.24)-AX*0.2,oy+rr(0.45,1.35),oz-AZ*0.2,rr(-0.08,0.08),rr(0.5,1.0),rr(0.14,0.24),rr(0.30,0.46),rnd()<0.35?COL.gold:COL.sky);

    for(k=fed?1:0;k<hN;k++)hAge[k]+=dt;
    drawTrail();drawWave(dt);stepParticles(dt);

    aPos.needsUpdate=aDim.needsUpdate=aCol.needsUpdate=true;
    sg.instanceCount=n;if('maxInstancedCount' in sg)sg.maxInstancedCount=n;
    sprites.visible=n>0;
    pU=cU;pT=cT;
  }

  function reset(){
    for(var i=0;i<DYN;i++)L[i]=0;
    for(var a in acc)acc[a]=0;
    for(var m in mot)mot[m]=0;
    hN=0;n=0;cursor=0;clock=0;wv.on=false;state='';phase='';pU=pT=-1;ghosts=0;ghostT=0;
    sprites.visible=beamMesh.visible=starMesh.visible=groundMesh.visible=trailMesh.visible=false;
  }
  function dispose(){
    if(!layer.active)return;
    layer.active=false;
    try{
      if(group.parent)group.parent.remove(group);
      disposables.forEach(function(d){d.dispose();});
      disposables.length=0;releaseTex(tex);
    }catch(e){}
  }
  function guard(fn){
    try{fn();return true;}
    catch(e){
      if(global.console)console.warn('[Uriel FX] desligado, volta o visual anterior:',e);
      dispose();return false;
    }
  }

  /* --- respiro e peso: somar à pose, nunca substituir ----------------- */
  var mot=blankPose(),goal=blankPose();
  function motion(dt,s,t){
    var i,k,e,w;t=+t||0;
    for(i=0;i<POSE_KEYS.length;i++)goal[POSE_KEYS[i]]=0;
    if(s==='idle'){
      w=Math.sin(t*1.75);
      goal.spinePitch=0.012*w;goal.headPitch=-0.009*w;goal.hipsY=0.004*w;
      goal.armPL=0.014*Math.sin(t*1.75-0.5);goal.armPR=0.008*Math.sin(t*1.75-0.7);
      goal.foreL=0.012*Math.sin(t*1.75-0.9);goal.hipsRoll=0.006*Math.sin(t*0.87);
    }else if(s==='walk'||s==='walkback'){
      w=Math.sin(t*7);
      goal.hipsRoll=0.018*w;goal.spineYaw=-0.020*w;goal.hipsY=-0.006*Math.abs(w);
      goal.spinePitch=s==='walk'?0.020:-0.015;
    }else if(s==='run'){
      w=Math.sin(t*11);
      goal.hipsRoll=0.024*w;goal.spineYaw=-0.030*w;goal.hipsY=-0.010*Math.abs(w);goal.spinePitch=0.045;goal.headPitch=-0.030;
    }else if(s==='jump'){goal.spinePitch=-0.030;goal.headPitch=0.020;goal.kneeL=0.06;goal.kneeR=0.06;}
    else if(s==='block'){goal.spinePitch=0.030;goal.hipsY=-0.012;goal.headPitch=-0.015;}
    else if(s==='hit'||s==='hitLarge'){
      e=Math.exp(-t*7)*(s==='hit'?1:1.8);
      goal.spinePitch=-0.09*e;goal.headPitch=-0.07*e;goal.hipsY=-0.018*e;goal.hipsRoll=0.030*e;
    }
    e=1-Math.exp(-14*clamp(+dt||0,0,0.05));
    for(i=0;i<POSE_KEYS.length;i++){k=POSE_KEYS[i];mot[k]+=(goal[k]-mot[k])*e;}
    return mot;
  }

  layer={
    active:true,
    update:function(dt,s){if(!layer.active||!s)return false;return guard(function(){updateCore(dt,s);});},
    impact:function(kind,x,y,z,blocked){if(!layer.active)return false;return guard(function(){impactCore(kind,+x||0,+y||0,+z||0,!!blocked);});},
    motion:motion,
    setModel:function(m){opt.model=m;scan(m);},
    reset:function(){if(layer.active)reset();},
    dispose:dispose
  };
  scene.add(group);
  return layer;
}
function createLayer(opt){
  try{return buildLayer(opt);}
  catch(e){if(global.console)console.warn('[Uriel FX] nao iniciou, segue o visual anterior:',e);return null;}
}
Object.defineProperty(URIEL_EFFECTS,'createLayer',{value:createLayer,enumerable:false});

var api={GUARD_U:GUARD_U,URIEL_MOVEMENT:URIEL_MOVEMENT,URIEL_BASICS:URIEL_BASICS,URIEL_SPECIALS:URIEL_SPECIALS,URIEL_ULTIMATE_FINAL_JUDGMENT:URIEL_ULTIMATE_FINAL_JUDGMENT,URIEL_ULTIMATE_ALBEDO:URIEL_ULTIMATE_ALBEDO,URIEL_GRAB_KEYS:URIEL_GRAB_KEYS,URIEL_GRAB_WHIFF_KEYS:URIEL_GRAB_WHIFF_KEYS,URIEL_EFFECTS:URIEL_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.UrielAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
