/* Gods X Gods: Eternal War — Eve: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (teste-jogavel-reed-e-killios/index.html)
 * em 22/12/2026. NÃO inventa golpe, dano, alcance ou tempo: durações,
 * janelas ativas, alcances, empurrões, reações, cooldowns e valores
 * abaixo são os que já estão no jogo.
 * Eve Summers: 1,60 m, 950 HP, velocidade normal (1,0x), reencarnação de
 * Nêmesis (panteão grego), sem arma, mãos fechadas abrindo só em palma
 * aberta. Defesa: esfera azul transparente cobrindo todo o corpo dela.
 * Cor dela: azul vivo (0x5db9ff), azul claro (0xbfe6ff), ciano do dash
 * (0x2fc9ff). Energia: mana azul etérea neon, cristais azuis e ilusões
 * azuis transparentes dela mesma.
 * ENTRADA: 5,05 s, 4 clones, voz aos 0,15 s, guarda aos 4,55 s (intacta).
 * Passiva Revenge Memory: fórmula do jogo intacta; aqui só o brilho.
 * Clipes Mixamo da Eve (assets/mixamo-clips.json): idle, walk, walkback,
 * run, jump, block, hit, hitLarge, ko, koForward, atkLight, atkMed,
 * atkHeavy, atkLow, atkAir, kick, grab, cannon, repulsion, seal, rain,
 * scales, entrance, victory, grabThrown, looking, stunned,
 * grabCalypsusVictim.
 *
 * ===================== COMO LIGAR OS EFEITOS =====================
 * As exportações são as mesmas. O desenho fica em EVE_EFFECTS.create.
 *
 *  1) Ao carregar a Eve (uma vez por luta):
 *     var fx = EveAnimacoesEfeitos.EVE_EFFECTS.create({
 *       THREE: THREE, scene: scene, root: modeloDaEve,
 *       quality: 'media',   // 'baixa' = menos partículas
 *       intensity: 1,       // brilho geral, 0.6 a 1.2
 *       outline: true,      // false se o jogo já desenha contorno
 *       body: true          // false para não tocar no material dela
 *     });
 *     fx.warm(renderer, camera);   // opcional: evita engasgo no 1º golpe
 *
 *  2) A cada quadro, depois de animar e antes de renderizar:
 *     fx.update(dt, {
 *       action: 'light',    // light med heavy low air kick dash grab
 *                           // cannon repulsion seal rain scales entrance
 *                           // ou null
 *       t: segundosNaAcao,  // tempo desde o começo da ação
 *       phase: 'cine',      // só ultimates: dash | cine | recover
 *                           // (com phase, t conta desde o começo da fase)
 *       dir: 1,             // 1 olha para +x, -1 para -x
 *       pos: {x,y,z},       // pés da Eve
 *       foe: {x,y,z},       // pés do oponente
 *       foeHeight: 1.8, blocking: false, hidden: false,
 *       rage: 0             // 0 a 1: quanto a Balança já encheu
 *     });
 *
 *  3) Quando o jogo confirmar acerto:   fx.impact('med', {x,y,z});
 *     (light med heavy low air kick grab cannon repulsion seal)
 *     Quando ela defender um golpe:     fx.blockHit({x,y,z});
 *     Quando ela receber dano:          fx.hurt();
 *     Se o cristal soltar antes da hora: fx.freeSeal();
 *
 *  4) Fim de round: fx.reset();   Fim de luta: fx.dispose();
 * =================================================================
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
var GUARD_E = { hipsY: -0.09, hipsYaw: 0.12, armPL: 0.72, armPR: 0.66, foreL: 1.35, foreR: 1.42, abdL: -0.30, abdR: -0.32, armYawL: 0.22, armYawR: -0.22, thighL: 0.40, thighR: -0.32, kneeL: 0.44, kneeR: 0.30, toeL: 0.05, toeR: 0.22, spinePitch: 0.07, spineYaw: 0.20, headPitch: 0.02 };

/* ---------- Montagem das poses ----------
 * Junta omitida segura a guarda (antes voltava a zero e a outra mão caía).
 * O contato mantém os valores e o instante originais. */
function poseOver(base,over){var o={},n;for(n in base)o[n]=base[n];for(n in over)o[n]=over[n];return o;}
function poseMix(a,b,k){var o={};POSE_KEYS.forEach(function(n){var x=a[n]||0,y=b[n]||0;o[n]=x+(y-x)*k;});return o;}
function guardWith(over){return poseOver(GUARD_E,over);}
var SETTLE={hipsY:-0.108,kneeL:0.48,kneeR:0.33,spinePitch:0.09,headPitch:0.035};
function strikeKeys(s){
  var base=s.base||GUARD_E,wind=poseOver(base,s.wind[1]),hit=poseOver(base,s.hit[1]);
  var k=[[0,s.start||GUARD_E]];
  if(s.pre)k.push([s.pre[0],poseOver(base,s.pre[1])]);
  k.push([s.wind[0],wind]);
  k.push([s.snap,poseMix(wind,hit,0.90)]);
  k.push([s.hit[0],hit]);
  k.push([s.hold[0],poseOver(hit,s.hold[1])]);
  if(!s.end)k.push([0.88,guardWith(SETTLE)]);
  k.push([1,s.end||GUARD_E]);
  return expandKeys(k);
}

var EVE_MOVEMENT={height:1.60,hp:950,speedMultiplier:1.0,color:0x5db9ff,colorLight:0xbfe6ff,colorDash:0x2fc9ff,weapon:null,defense:{visual:'esfera azul transparente cobrindo todo o corpo dela ao defender, casca com ondulação e anéis saindo do ponto do golpe'},dash:{distance:1.55,duration:0.19,visual:'fitas de luz azul ciano fluindo para trás em ondas suaves, filetes espiralando, gotas de luz e ilusões azuis, sem assobio'},grab:{label:'troca por ilusão',duration:1.05,visual:'encosta a mão no peito do oponente, some numa ilusão azul deixando cópia transparente na frente dele, reaparece atrás e dispara explosão de mana azul nas costas, jogando-o para frente e trocando de lado',clip:'grab'},passive:{name:'Revenge Memory',visual:'dano que ela recebe enche a energia da Balança mais rápido; brilho azul crescendo nela conforme apanha, sem mudar a fórmula'},entrance:{duration:5.05,voiceAt:0.15,guardAt:4.55,clones:4,spots:[{x:-1.12,z:-0.34},{x:-0.58,z:0.14},{x:0.58,z:0.14},{x:1.12,z:-0.34}],bornStart:0.20,bornStep:0.24,dieStart:1.95,dieStep:0.42,cloneOpacity:0.38,visual:'ilusão azul fluida: 4 clones transparentes surgem deslizando de perto dela pros lados, balançam fluidos copiando a pose tímida da verdadeira e somem um por um com fade e faíscas; só a verdadeira fica no meio, envergonhada, com a esfera da defesa bem leve ao redor, até assumir a guarda',clip:'entrance'},clips:{idle:'idle',walk:'walk',walkback:'walkback',run:'run',jump:'jump',block:'block',hit:'hit',hitLarge:'hitLarge',ko:'ko',koForward:'koForward',atkLight:'atkLight',atkMed:'atkMed',atkHeavy:'atkHeavy',atkLow:'atkLow',atkAir:'atkAir',kick:'kick',grab:'grab',cannon:'cannon',repulsion:'repulsion',seal:'seal',rain:'rain',scales:'scales',entrance:'entrance',victory:'victory',grabThrown:'grabThrown',looking:'looking',stunned:'stunned'}};

/* Camada viva opcional: pequenos deltas para SOMAR à pose atual.
 * Uso: var d=EVE_MOVEMENT.livingPose('idle',tempo,d); pose[k]+=d[k]; */
function livingPose(state,t,out){
  out=out||{};POSE_KEYS.forEach(function(k){out[k]=0;});
  var b,s,k;
  if(state==='idle'){
    b=Math.sin(t*2.3);s=Math.pow(Math.max(0,Math.sin(t*0.55)),6);
    out.spinePitch=0.014*b+0.018*s;out.hipsY=-0.006*b;out.kneeL=0.012*b;out.kneeR=0.010*b;
    out.abdL=-0.012*b;out.abdR=-0.012*b;out.headPitch=0.045*s-0.006*b;out.foreL=0.05*s;out.foreR=0.05*s;
    out.hipsRoll=0.008*Math.sin(t*1.15);
  }else if(state==='walk'||state==='walkback'||state==='run'){
    k=state==='run'?1.6:1;s=Math.sin(t*(state==='run'?13:8.5));
    out.hipsY=-0.012*k*Math.abs(s);out.hipsRoll=0.020*k*s;out.spineYaw=-0.030*k*s;
    out.spinePitch=state==='run'?0.05:(state==='walkback'?-0.02:0.015);
  }else if(state==='jump'){
    s=Math.min(1,t/0.35);out.spinePitch=0.05*(1-s);out.abdL=0.08*s;out.abdR=0.08*s;out.headPitch=-0.03*(1-s);
  }else if(state==='block'){
    b=Math.sin(t*3.1);out.hipsY=-0.020-0.004*b;out.spinePitch=0.030;out.kneeL=0.05;out.kneeR=0.04;out.headPitch=0.03;
  }else if(state==='hit'||state==='hitLarge'){
    k=(state==='hitLarge'?1.7:1)*Math.exp(-t*9);
    out.spinePitch=-0.10*k;out.headPitch=-0.12*k;out.hipsY=-0.03*k;out.hipsRoll=0.03*k*Math.sin(t*38);out.kneeR=0.10*k;
  }
  return out;
}
Object.defineProperty(EVE_MOVEMENT,'livingPose',{value:livingPose});

var AIR_START={ thighR: 0.35, kneeR: 0.65, thighL: -0.20, kneeL: 0.45, armPL: 0.50, armPR: 0.50, foreL: 0.60, foreR: 0.60, spinePitch: 0.04 };
var EVE_BASICS = {
  light: { label: 'soco leve de mana', dur: 0.30, a0: 0.36, a1: 0.62, reach: 1.00, push: 1.6, react: 0.17, lunge: 0.6, power: 0.55, h: 'mid', anchor: 'handL', trailW: 0.085,
    keys: strikeKeys({
      wind:[0.14,{ armPL: 0.60, foreL: 1.52, spineYaw: 0.28, hipsYaw: 0.17, hipsY: -0.10 }], snap:0.35,
      hit:[0.5,{ armPL: 1.58, foreL: 0.04, abdL: 0.28, spineYaw: -0.30, hipsYaw: -0.16, thighL: 0.56, kneeL: 0.50, thighR: -0.44, kneeR: 0.34, hipsY: -0.11 }],
      hold:[0.60,{ foreL: 0.10, spineYaw: -0.27 }] }) },
  med: { label: 'soco médio explosivo', dur: 0.42, a0: 0.42, a1: 0.66, reach: 1.08, push: 3.0, react: 0.26, lunge: 0.9, power: 0.82, h: 'mid', anchor: 'handR', trailW: 0.10,
    keys: strikeKeys({
      wind:[0.34,{ armPR: 0.20, foreR: 1.05, spineYaw: 0.40, hipsYaw: 0.22, hipsY: -0.12, kneeR: 0.42 }], snap:0.48,
      hit:[0.56,{ armPR: 1.62, foreR: 0.03, abdR: 0.30, spineYaw: -0.36, hipsYaw: -0.34, spinePitch: 0.16, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.32, hipsY: -0.12 }],
      hold:[0.65,{ foreR: 0.09, spinePitch: 0.19, hipsY: -0.13 }] }) },
  heavy: { label: 'pesado empurrando', dur: 0.66, a0: 0.48, a1: 0.72, reach: 1.12, push: 5.6, react: 0.40, lunge: 0.8, power: 1.0, h: 'mid', anchor: 'handR', trailW: 0.12,
    keys: strikeKeys({
      pre:[0.14,{ hipsY: -0.14, spinePitch: 0.13, kneeL: 0.56, kneeR: 0.42 }],
      wind:[0.40,{ armPL: -0.55, armPR: -0.55, foreL: 0.55, foreR: 0.55, spinePitch: -0.10, hipsY: -0.05 }], snap:0.53,
      hit:[0.60,{ armPL: 1.45, armPR: 1.45, foreL: 0.08, foreR: 0.08, abdL: -0.15, abdR: -0.15, spinePitch: 0.26, hipsYaw: -0.10, thighL: 0.66, kneeL: 0.58, thighR: -0.54, kneeR: 0.30, hipsY: -0.14 }],
      hold:[0.72,{ foreL: 0.02, foreR: 0.02, spinePitch: 0.30, hipsY: -0.155, headPitch: 0.05 }] }) },
  low: { label: 'baixo varrendo', dur: 0.46, a0: 0.42, a1: 0.66, reach: 1.18, push: 2.6, react: 0.27, lunge: 0.4, power: 0.68, h: 'low', anchor: 'footR', trailW: 0.095,
    keys: strikeKeys({
      wind:[0.34,{ hipsY: -0.30, thighL: 0.70, kneeL: 1.05, thighR: 0.55, kneeR: 0.80, spinePitch: 0.30, hipsYaw: 0.22, spineYaw: 0.26 }], snap:0.48,
      hit:[0.56,{ hipsY: -0.32, thighR: 1.05, kneeR: 0.10, toeR: 0.28, thighL: 0.80, kneeL: 1.10, hipsYaw: -0.34, spineYaw: -0.32, spinePitch: 0.36 }],
      hold:[0.65,{ hipsYaw: -0.42, spineYaw: -0.36, kneeR: 0.16 }] }) },
  air: { label: 'aéreo descendo', dur: 0.40, a0: 0.34, a1: 0.70, reach: 1.08, push: 3.2, react: 0.29, lunge: 0, power: 0.85, h: 'air', anchor: 'footR', trailW: 0.105,
    keys: strikeKeys({ base:AIR_START, start:AIR_START,
      wind:[0.12,{ thighR: 0.62, kneeR: 1.00, thighL: -0.26, spinePitch: -0.04 }], snap:0.35,
      hit:[0.52,{ thighR: 1.30, kneeR: 0.10, toeR: 0.34, thighL: -0.38, kneeL: 0.55, spinePitch: 0.20, armPL: 0.75, armPR: 0.75, hipsY: -0.02 }],
      hold:[0.70,{ thighR: 1.22, kneeR: 0.14, spinePitch: 0.23 }],
      end:{ thighR: 0.55, kneeR: 0.70, thighL: -0.22, kneeL: 0.50, spinePitch: 0.10 } }) },
  kick: { label: 'chute giratório', dur: 0.48, a0: 0.44, a1: 0.66, reach: 1.26, push: 3.6, react: 0.29, lunge: 0.6, power: 0.80, h: 'mid', anchor: 'footR', trailW: 0.10,
    keys: strikeKeys({
      wind:[0.36,{ thighR: 0.55, kneeR: 1.20, hipsYaw: 0.26, spineYaw: 0.24, armPL: 0.45, armPR: 0.45, hipsY: -0.07 }], snap:0.50,
      hit:[0.58,{ thighR: 1.22, kneeR: 0.10, toeR: 0.30, hipsYaw: -0.42, spineYaw: -0.34, spinePitch: -0.08, armPL: 0.65, armPR: -0.30, hipsY: -0.02 }],
      hold:[0.66,{ hipsYaw: -0.50, spineYaw: -0.38, kneeR: 0.18 }] }) }
};
EVE_BASICS.light.dmg=30;EVE_BASICS.med.dmg=55;EVE_BASICS.heavy.dmg=90;EVE_BASICS.kick.dmg=50;EVE_BASICS.low.dmg=45;EVE_BASICS.air.dmg=65;
var EVE_SPECIALS = {
  cannon: { label: 'Cannon Revenge', type: 'beam', cannonFx: true, dur: 1.05, a0: 0.52, a1: 0.82, spawnU: 0.52, cd: 0.9, push: 5.2, react: 0.42, power: 1.0, beamLen: 3.4, beamR: 0.34, anchor: 'handR', trailW: 0.11,
    keys: strikeKeys({
      pre:[0.14,{ hipsY: -0.13, kneeL: 0.54, kneeR: 0.40, spinePitch: 0.12 }],
      wind:[0.38,{ armPL: -0.70, armPR: -0.70, foreL: 0.45, foreR: 0.45, spinePitch: -0.12, hipsY: -0.04 }], snap:0.52,
      hit:[0.60,{ armPL: 1.42, armPR: 1.42, foreL: 0.06, foreR: 0.06, abdL: -0.18, abdR: -0.18, spinePitch: 0.22, thighL: 0.62, kneeL: 0.56, thighR: -0.52, kneeR: 0.30, hipsY: -0.13 }],
      hold:[0.80,{ foreL: 0.14, foreR: 0.14, spinePitch: 0.15, hipsY: -0.145, kneeR: 0.40 }] }) },
  repulsion: { label: 'Repulsion Sphere', type: 'repulse', dur: 0.92, a0: 0.40, a1: 0.68, spawnU: 0.46, cd: 0.9, push: 8.8, react: 0.42, power: 0.9, reach: 2.15, anchor: 'handL', trailW: 0.10,
    keys: strikeKeys({
      wind:[0.36,{ armPL: 0.55, armPR: 0.55, foreL: 1.65, foreR: 1.65, abdL: -0.40, abdR: -0.40, spinePitch: 0.18, hipsY: -0.14, headPitch: 0.10, kneeL: 0.56, kneeR: 0.42 }], snap:0.47,
      hit:[0.58,{ armPL: 1.05, armPR: 1.05, foreL: 0.35, foreR: 0.35, abdL: 0.55, abdR: 0.55, spinePitch: -0.06, headPitch: -0.08, hipsY: -0.06 }],
      hold:[0.70,{ abdL: 0.60, abdR: 0.60, foreL: 0.28, foreR: 0.28 }] }) },
  seal: { label: 'Diamond Seal', type: 'seal', dur: 1.00, a0: 0.46, a1: 0.80, spawnU: 0.52, cd: 1.4, push: 0.8, react: 0.30, power: 0.85, reach: 3.05, anchor: 'handR', trailW: 0.10,
    keys: strikeKeys({
      wind:[0.40,{ armPR: -0.85, foreR: 0.40, armPL: 0.45, foreL: 0.80, spineYaw: 0.34, hipsYaw: 0.18, hipsY: -0.10 }], snap:0.53,
      hit:[0.62,{ armPR: 1.55, foreR: 0.05, armPL: 0.85, foreL: 0.45, spineYaw: -0.28, spinePitch: 0.14, thighL: 0.56, kneeL: 0.50, hipsY: -0.11 }],
      hold:[0.77,{ foreR: 0.10, spinePitch: 0.12 }] }) }
};
EVE_SPECIALS.cannon.dmg=120;EVE_SPECIALS.repulsion.dmg=70;EVE_SPECIALS.seal.dmg=40;EVE_SPECIALS.seal.sealSeconds=1.8;
var RAIN_UP=guardWith({ armPR: 1.85, foreR: 0.15, spinePitch: -0.18, headPitch: -0.12, armPL: 0.62, foreL: 1.72 });
var EVE_ULTIMATE_RAIN = {
  id: 'rain', label: 'Rain of Revenge',
  dashDur: 0.70, cineDur: 2.4, recoverDur: 0.9, cd: 6,
  dashSpeed: 0, reach: 3.2, power: 1.0, anchor: 'handR', trailW: 0.11,
  dashKeys: expandKeys([[0, GUARD_E], [0.22, guardWith({ hipsY: -0.13, spinePitch: 0.12, headPitch: 0.08 })], [0.6, guardWith({ armPR: -0.9, foreR: 0.4, spinePitch: -0.10 })], [1, GUARD_E]]),
  cineKeys: expandKeys([[0, GUARD_E], [0.10, guardWith({ hipsY: -0.13, armPR: 0.40, headPitch: 0.08 })], [0.26, poseMix(GUARD_E, RAIN_UP, 0.92)], [0.45, RAIN_UP], [0.76, poseOver(RAIN_UP, { armPR: 1.78, spinePitch: -0.13 })], [0.92, guardWith(SETTLE)], [1, GUARD_E]]),
  recoverKeys: expandKeys([[0, GUARD_E], [0.45, guardWith({ hipsY: -0.105, headPitch: 0.10, foreL: 1.46, foreR: 1.52 })], [1, GUARD_E]])
};
EVE_ULTIMATE_RAIN.dmg=260;
var SCALES_UP=guardWith({ armPR: 1.9, foreR: 0.12, spinePitch: -0.14, headPitch: -0.10, armPL: 0.60, foreL: 1.70 });
var EVE_ULTIMATE_SCALES = {
  id: 'scales', label: 'Scales of Judgment',
  dashDur: 0.01, cineDur: 3.1, recoverDur: 0.7, cd: 8,
  dashSpeed: 0, reach: 0, power: 1.0, anchor: 'handR', trailW: 0.11,
  dashKeys: expandKeys([[0, GUARD_E], [1, GUARD_E]]),
  cineKeys: expandKeys([[0, GUARD_E], [0.12, guardWith({ hipsY: -0.13, headPitch: 0.10, spinePitch: 0.12 })], [0.32, poseMix(GUARD_E, SCALES_UP, 0.92)], [0.5, SCALES_UP], [0.66, guardWith({ armPR: 1.45, foreR: 0.06, spinePitch: 0.10, spineYaw: -0.18, hipsY: -0.12 })], [0.84, guardWith({ armPR: 1.30, foreR: 0.20, spinePitch: 0.09 })], [1, GUARD_E]]),
  recoverKeys: expandKeys([[0, GUARD_E], [0.45, guardWith({ hipsY: -0.105, headPitch: 0.08 })], [1, GUARD_E]])
};
EVE_ULTIMATE_SCALES.dmg=299;

/* Textos originais + "tune": números só de visual, seguros para ajustar. */
var EVE_EFFECTS={
 basics:{visual:'mana azul etérea neon nos punhos e pés, rastro azul legível e explosão de mana azul no impacto proporcional ao peso; pesado empurrando com as duas mãos e onda azul para frente',
  tune:{light:{burst:0.30,ring:0,sparks:4,shards:0},med:{burst:0.52,ring:0.55,sparks:8,shards:3},heavy:{burst:0.66,ring:0.85,sparks:10,shards:6},low:{burst:0.36,ring:0,sparks:6,shards:2},air:{burst:0.46,ring:0.45,sparks:7,shards:3},kick:{burst:0.48,ring:0.50,sparks:7,shards:3}}},
 defense:{visual:'esfera azul transparente cobrindo todo o corpo dela, casca com brilho azul claro e ondulação ao bloquear',tune:{rx:0.74,ry:0.96,alpha:1.0}},
 dash:{visual:'fitas de luz azul ciano fluindo para trás em ondas suaves, filetes espiralando ao redor do corpo, gotas de luz e ilusões azuis transparentes ficando para trás, sem assobio',tune:{ghostAlpha:0.34,ghostLife:0.26,ribbonAlpha:0.85}},
 grab:{visual:'cópia transparente azul fica na frente do oponente enquanto a verdadeira some e reaparece atrás dele, explosão de mana azul nas costas jogando-o para frente',tune:{copyAlpha:0.46,copyLife:0.62}},
 entrance:{visual:'4 clones transparentes azuis surgindo deslizando pros lados, balanço fluido tímido copiando a verdadeira, sumindo um por um com fade e faíscas azuis claras, esfera da defesa bem leve ao redor da verdadeira envergonhada no meio',tune:{sphereAlpha:0.36,slide:0.62,sway:0.045}},
 cannonRevenge:{visual:'disparo de energia etérea azul ciano poderoso e proporcional ao tamanho dela, em linha reta, núcleo claro e borda azul viva, impacto de cristais e faíscas azuis',tune:{alpha:0.95}},
 repulsionSphere:{visual:'esfera azul da defesa expandindo de uma vez a partir do corpo dela, onda circular azul empurrando o oponente para longe, faíscas azuis claras no contato',tune:{alpha:1.0}},
 diamondSeal:{visual:'cristal azul viajando até o oponente e prendendo ele dentro de um cristal azul facetado por 1,8 segundos, brilho interno e faíscas ao se desfazer',tune:{alpha:0.9,fill:0.16}},
 rainOfRevenge:{visual:'rajadas de energia azul neon etérea poderosa caindo do céu direto no oponente, anéis e faíscas azuis nos impactos, cenário azul durante o ataque',tune:{backdrop:0.66,bolts:9,backdropZ:-1.5}},
 scalesOfJudgment:{visual:'balança gigante de energia azul etérea flamejante atrás dela, pilar, travessão que pende para o lado do oponente e pratos de energia, devolução do dano em explosão azul sobre ele',tune:{backdrop:0.58,size:1.0,payU:0.66,offsetZ:-0.95}},
 revengeMemory:{visual:'brilho azul crescendo no corpo dela conforme recebe dano, leitura clara de que a Balança está enchendo mais rápido',tune:{outline:0.011,outlineRage:0.007}}
};

/* ======================= SHADERS ======================= */
/* Cor limitada ao azul claro dela: nunca chega em branco. */
var GL=[
'const vec3 DEEP=vec3(.035,.17,.56);',
'const vec3 VIV=vec3(.365,.725,1.);',
'const vec3 CYA=vec3(.184,.788,1.);',
'const vec3 LIT=vec3(.749,.902,1.);',
'vec3 ramp(float h){h=clamp(h,0.,1.);return h<.5?mix(DEEP,VIV,h*2.):mix(VIV,LIT,h*2.-1.);}',
'vec4 ink(vec3 c,float a,float k){a=clamp(a,0.,1.);return vec4(c*a,a*k);}',''].join('\n');

var PART_VS=[
'attribute vec3 aVel;','attribute vec4 aInfo;','attribute vec2 aLook;',
'uniform float uTime;','uniform float uHalf;','uniform float uFloor;',
'varying float vA;','varying float vKind;','varying float vTint;','varying vec2 vRot;',
'void main(){',
' float age=uTime-aInfo.x;float q=age/max(aInfo.y,.001);',
' vA=0.;vKind=aInfo.w;vTint=aLook.x;vRot=vec2(1.,0.);',
' if(q<0.||q>=1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}',
' float dr=(1.-exp(-3.2*age))/3.2;',
' vec3 p=position+aVel*dr;p.y-=aLook.y*age*age*.5;p.y=max(p.y,uFloor+.02);',
' gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);',
' vec3 v=(modelViewMatrix*vec4(aVel*exp(-3.2*age)-vec3(0.,aLook.y*age,0.),0.)).xyz;',
' vRot=normalize(v.xy+vec2(.0003,.0001));',
' float px=aInfo.z*(1.-q*.55)*projectionMatrix[1][1]*uHalf/max(gl_Position.w,.001);',
' gl_PointSize=clamp(px,1.,72.);',
' vA=smoothstep(0.,.08,q)*(1.-q*q);',
'}'].join('\n');
var PART_FS=[
'uniform float uGain;',
'varying float vA;','varying float vKind;','varying float vTint;','varying vec2 vRot;',
'void main(){',
' vec2 c=gl_PointCoord*2.-1.;c.y=-c.y;',
' vec2 p=vec2(c.x*vRot.x+c.y*vRot.y,-c.x*vRot.y+c.y*vRot.x);',
' float a=0.,h=.5;',
' if(vKind<.5){float r=length(vec2(p.x*.85,p.y*(1.5-p.x*.4)));a=1.-smoothstep(.55,.92,r);h=.95-r*.7;}',
' else if(vKind<1.5){float d=abs(p.x)+abs(p.y)*6.;a=1.-smoothstep(.45,1.,d);h=1.-d*.6;}',
' else{float d=abs(p.x)+abs(p.y)*1.9;a=1.-smoothstep(.82,.94,d);h=p.y>0.?.88:.34;if(d>.68)h=.16;}',
' gl_FragColor=ink(ramp(h*.7+vTint*.3),a*vA*uGain,.9);',
'}'].join('\n');

var QUAD_VS=[
'attribute vec4 aFx;','varying vec2 vP;','varying vec4 vF;',
'void main(){vP=position.xy;vF=aFx;',
' gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}'].join('\n');
/* 0 anel | 1 explosão | 2 feixe | 3 rajada | 4 núcleo | 5 arco | 6 chama */
var QUAD_FS=[
'uniform float uTime;','varying vec2 vP;','varying vec4 vF;',
'void main(){',
' float k=vF.x,q=vF.y,al=vF.z,sd=vF.w;vec2 p=vP;float r=length(p);float a=0.,h=.5;',
' if(k<.5){',
'  float w=mix(.26,.06,q);float an=atan(p.y,p.x+.0001);',
'  float br=.74+.26*sin(an*5.+sd*6.28+q*3.);float d=abs(r-.72)/w;',
'  a=(1.-smoothstep(.45,1.,d))*br*(1.-q*q);h=mix(.88,.14,clamp(d,0.,1.));',
' }else if(k<1.5){',
'  float an=atan(p.y,p.x+.0001)+sd*6.28;float sp=.5+.5*sin(an*7.)*sin(an*4.+1.3);',
'  float e=mix(.42,.96,sp*sp)*(.55+.45*sqrt(q));float ho=q*q*.95;',
'  a=(1.-smoothstep(e-.10,e,r))*smoothstep(ho-.12,ho+.02,r)*(1.-q*q*q);',
'  h=1.-smoothstep(0.,e,r)*.92;',
' }else if(k<2.5){',
'  float u=p.x*.5+.5,y=abs(p.y);',
'  float fl=sin(p.x*11.-uTime*34.+sd)*.5+sin(p.x*23.-uTime*51.)*.5;',
'  float e=max((.66+.08*fl)*smoothstep(-.04,.08,u)*(1.-smoothstep(.88,1.,u)*.8)*(1.-q*.75),.01);',
'  a=1.-smoothstep(e*.80,e,y);h=mix(.98,.08,smoothstep(e*.24,e,y));',
' }else if(k<3.5){',
'  float v=p.y*.5+.5,y=abs(p.x);',
'  float e=max((1.-v)*smoothstep(0.,.10,v)*.85+sin(v*30.-uTime*40.)*.05*(1.-v),.01);',
'  a=(1.-smoothstep(e*.62,e,y))*(1.-v*v);h=mix(.96,.10,smoothstep(e*.15,e,y));',
' }else if(k<4.5){',
'  float s=max(1.-r,0.);a=s*sqrt(s)*(.88+.12*sin(uTime*26.+sd*9.));h=.30+.66*s;',
' }else if(k<5.5){',
'  float i=length(p+vec2(.42,0.));',
'  a=(1.-smoothstep(.88,.98,r))*smoothstep(.86,1.02,i)*(1.-q*q);',
'  h=mix(.95,.10,smoothstep(.62,.98,r));',
' }else{',
'  float v=p.y*.5+.5;',
'  float sw=sin(v*6.-uTime*7.+sd*9.)*.22*v+sin(v*13.-uTime*11.+sd*5.)*.08*v;',
'  float e=max(.62*(1.-v)*(.35+smoothstep(0.,.25,v)),.01);float y=abs(p.x-sw);',
'  a=(1.-smoothstep(e*.55,e,y))*(1.-v*.6);h=mix(.90,.10,smoothstep(0.,e,y));',
' }',
' gl_FragColor=ink(ramp(h),a*al,.9);',
'}'].join('\n');

var RIB_VS=[
'attribute vec4 aRib;','varying vec4 vR;',
'void main(){vR=aRib;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'].join('\n');
var RIB_FS=[
'uniform float uTime;','varying vec4 vR;',
'void main(){',
' float s=abs(vR.x);float fl=.5+.5*sin(vR.y*16.-uTime*22.+vR.w*4.);',
' float a=(1.-smoothstep(.70,1.,s))*vR.z*(.80+.20*fl);',
' float h=mix(.92,.10,smoothstep(.10,.95,s))-vR.y*.22;',
' vec3 c=mix(ramp(h),CYA,.22);',
' gl_FragColor=ink(c,a,.9);',
'}'].join('\n');

var CRY_VS=[
'attribute vec3 aBary;','attribute vec4 aCry;',
'varying vec3 vB;','varying vec4 vC;','varying vec3 vN;','varying vec3 vV;','varying vec3 vL;',
'void main(){',
' vB=aBary;vC=aCry;vL=position;',
' vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);',
' vN=normalize((modelViewMatrix*vec4(mat3(instanceMatrix)*normal,0.)).xyz);',
' vV=-mv.xyz;gl_Position=projectionMatrix*mv;',
'}'].join('\n');
/* aCry: x alfa, y rachadura, z semente, w preenchimento */
var CRY_FS=[
'uniform float uTime;',
'varying vec3 vB;','varying vec4 vC;','varying vec3 vN;','varying vec3 vV;','varying vec3 vL;',
'void main(){',
' vec3 n=normalize(vN);float m=min(vB.x,min(vB.y,vB.z));',
' float edge=1.-smoothstep(.02,.075,m);',
' float f=1.-abs(dot(n,normalize(vV)));',
' float li=.5+.5*dot(n,normalize(vec3(-.45,.75,.5)));',
' float glint=smoothstep(.93,1.,sin(vL.y*2.6+vL.x*1.7-uTime*2.2+vC.z*6.));',
' float ck=0.;',
' if(vC.y>.001){',
'  float g=abs(sin(vL.x*6.+sin(vL.y*7.+vC.z)*1.8+vL.y*3.));',
'  float g2=abs(sin(vL.y*8.+sin(vL.z*6.+vL.x*5.)*2.));',
'  ck=(1.-smoothstep(0.,.05+.12*vC.y,min(g,g2)))*vC.y;',
' }',
' float h=.14+.40*li+.24*f+edge*.38+glint*.28+ck*.55;',
' float a=vC.w*(.65+.6*li)+f*.20+edge*.62+glint*.22+ck*.65;',
' gl_FragColor=ink(ramp(h),a*vC.x,.92);',
'}'].join('\n');

var SPH_VS=[
'varying vec3 vN;','varying vec3 vV;','varying vec3 vL;',
'void main(){vL=position;vec4 mv=modelViewMatrix*vec4(position,1.);',
' vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}'].join('\n');
var SPH_FS=[
'uniform float uTime;','uniform float uA;','uniform float uBurst;','uniform float uHitAge;','uniform vec3 uHit;',
'varying vec3 vN;','varying vec3 vV;','varying vec3 vL;',
'void main(){',
' float f=1.-abs(dot(normalize(vN),normalize(vV)));',
' float rim=smoothstep(.45,.92,f),lip=smoothstep(.90,1.,f);',
' float fl=.5+.5*sin(vL.y*9.-uTime*2.6+sin(vL.x*5.+uTime*1.7)*1.4);',
' float line=smoothstep(.90,1.,fl);',
' float d=distance(vL,uHit),w=uHitAge*3.4;',
' float ring=(1.-smoothstep(0.,.16,abs(d-w)))+(1.-smoothstep(0.,.10,abs(d-w*.6)))*.7;',
' ring*=1.-smoothstep(0.,.55,uHitAge);',
' float a=.07+rim*(.50+.25*uBurst)+line*.10+ring*.55;',
' float h=mix(.40+.40*rim+ring*.35,.08,lip);',
' gl_FragColor=ink(ramp(h),a*uA,.92);',
'}'].join('\n');

var SKIN_HEAD=[
'#include <common>',
'#include <skinning_pars_vertex>',
'uniform float uFoot;','varying float vH;','varying vec3 vN;','varying vec3 vV;','varying vec2 vU;'].join('\n');
var SKIN_BODY=[
' vU=uv;',
'#include <beginnormal_vertex>',
'#include <begin_vertex>',
'#include <skinbase_vertex>',
'#include <skinnormal_vertex>',
'#include <skinning_vertex>',
' vec4 mv=modelViewMatrix*vec4(transformed,1.);',
' vN=normalize(normalMatrix*objectNormal);',
' vH=clamp(((modelMatrix*vec4(transformed,1.)).y-uFoot)/1.6,0.,1.);'].join('\n');
var GHOST_VS=[SKIN_HEAD,'void main(){',SKIN_BODY,' vV=-mv.xyz;gl_Position=projectionMatrix*mv;','}'].join('\n');
var GHOST_FS=[
'uniform float uTime;','uniform float uAlpha;','uniform float uDis;','uniform float uMapOn;','uniform sampler2D uMap;',
'varying float vH;','varying vec3 vN;','varying vec3 vV;','varying vec2 vU;',
'void main(){',
' float n=.5+.25*sin(vU.x*41.+uTime)+.25*sin(vU.y*37.-uTime*1.3+vH*19.);',
' float e=vH*.65+n*.35-uDis*1.08;',
' if(uDis>.001&&e<0.)discard;',
' float edge=uDis>.001?1.-smoothstep(0.,.10,e):0.;',
' float f=1.-abs(dot(normalize(vN),normalize(vV)));',
' float lum=.45;',
' if(uMapOn>.5)lum=smoothstep(.02,.65,dot(texture2D(uMap,vU).rgb,vec3(.3,.59,.11)));',
' float flow=.5+.5*sin(vH*13.-uTime*3.2);',
' float h=.16+lum*.42+f*.34+flow*.06+edge*.4;',
' float a=uAlpha*(.82+.40*f+.08*flow+edge*.8);',
' gl_FragColor=ink(ramp(h),a,.95);',
'}'].join('\n');
var LINE_VS=[SKIN_HEAD,'uniform float uW;','void main(){',SKIN_BODY,
' mv.xyz+=vN*uW;vV=-mv.xyz;gl_Position=projectionMatrix*mv;','}'].join('\n');
var LINE_FS=[
'uniform float uTime;','uniform float uRage;',
'varying float vH;','varying vec3 vN;','varying vec3 vV;','varying vec2 vU;',
'void main(){',
' float b=smoothstep(.55,1.,.5+.5*sin(vH*20.-uTime*6.5));',
' gl_FragColor=vec4(ramp(.27+uRage*(.16+.26*b)),1.);',
'}'].join('\n');

var SCA_VS=[
'attribute float aPart;','uniform float uTilt;','uniform float uTime;',
'varying vec2 vXY;','varying vec3 vN;','varying vec3 vV;',
'void main(){',
' vec3 p=position+normal*sin(position.y*9.-uTime*8.+position.x*5.)*.010;',
' float c=cos(uTilt),s=sin(uTilt);vec3 pv=vec3(0.,2.55,0.);',
' if(aPart>1.5){',
'  float sd=aPart<2.5?-1.:1.;float w=sin(uTime*2.4+sd*.9)*.05+uTilt*.25;',
'  float cw=cos(w),sw=sin(w);',
'  p=vec3(p.x*cw-p.y*sw,p.x*sw+p.y*cw,p.z)+pv+vec3(sd*1.15*c,sd*1.15*s,0.);',
' }else if(aPart>.5){p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)+pv;}',
' vXY=p.xy;vec4 mv=modelViewMatrix*vec4(p,1.);',
' vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;',
'}'].join('\n');
var SCA_FS=[
'uniform float uTime;','uniform float uForm;','uniform float uA;',
'varying vec2 vXY;','varying vec3 vN;','varying vec3 vV;',
'void main(){',
' float top=uForm*3.3-vXY.y;if(top<0.)discard;',
' float edge=(1.-smoothstep(0.,.35,top))*(1.-step(.999,uForm));',
' float fl=.5+.5*sin(vXY.y*10.-uTime*9.+sin(vXY.x*8.+uTime*3.)*1.5);',
' float f=1.-abs(dot(normalize(vN),normalize(vV)));',
' float h=.16+.30*fl+.38*f+edge*.5;',
' gl_FragColor=ink(ramp(h),uA*(.70+.18*fl+edge*.2),.94);',
'}'].join('\n');

var BACK_VS='varying vec2 vP;\nvoid main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
var BACK_FS=[
'uniform float uTime;','uniform float uA;','uniform float uRain;','varying vec2 vP;',
'void main(){',
' float v=vP.y*.5+.5;',
' float s=smoothstep(.94,1.,.5+.5*sin(vP.x*46.+sin(vP.x*7.)*4.));',
' s*=smoothstep(.55,1.,fract(v*1.2+uTime*1.2+sin(vP.x*9.)*.7));',
' vec3 c=mix(vec3(.04,.16,.46),vec3(.012,.04,.17),v)+VIV*s*.20*uRain;',
' float a=uA*(1.-smoothstep(.72,1.,abs(vP.x)));',
' gl_FragColor=ink(c,a,1.);',
'}'].join('\n');

var BODY_GLSL=[
'#include <dithering_fragment>',
'{',
' float eF=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);',
' float eL=dot(gl_FragColor.rgb,vec3(.3,.59,.11));',
' vec3 eS=gl_FragColor.rgb*vec3(.62,.80,1.12)+vec3(0.,.015,.05);',
' gl_FragColor.rgb=mix(gl_FragColor.rgb,eS,(1.-smoothstep(.10,.55,eL))*.45);',
' gl_FragColor.rgb=min(gl_FragColor.rgb+vec3(.16,.42,.72)*pow(eF,3.)*(.32+.55*uEveRage)*gl_FragColor.a,vec3(1.));',
'}'].join('\n');

/* ======================= RUNTIME ======================= */
var RING=0,BURST=1,BEAM=2,BOLT=3,GLOW=4,ARC=5,FLAME=6;
var DROP=0,SPARK=1,SHARD=2;
function clamp01(x){return x<0?0:(x>1?1:x);}
function smooth(x){x=clamp01(x);return x*x*(3-2*x);}
function easeOut(x){x=1-clamp01(x);return 1-x*x*x;}
function rnd(a,b){return a+Math.random()*(b-a);}

function buildEveFx(o){
  var T=o.THREE||global.THREE,scene=o.scene,root=o.root||null;
  if(!T||!scene)throw new Error('faltou THREE ou scene');
  var E=EVE_EFFECTS,low=o.quality==='baixa',dens=low?0.55:1;
  var gain=o.intensity==null?1:+o.intensity;
  var rev=parseInt(T.REVISION,10)||0;
  var uTime={value:0},uGain={value:gain},uRage={value:0},uFoot={value:0};
  var time=0,frame=0,beat=false,beatAcc=0;
  var group=new T.Group();group.name='eveFx';scene.add(group);
  var trash=[];
  function keep(x){trash.push(x);return x;}
  function mat(vs,fs,uni,extra){
    var p={uniforms:uni,vertexShader:vs,fragmentShader:GL+fs,transparent:true,depthWrite:false,depthTest:true,
      blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false};
    for(var n in extra)p[n]=extra[n];
    return keep(new T.ShaderMaterial(p));
  }
  function dyn(attr){if(attr.setUsage)attr.setUsage(T.DynamicDrawUsage);return attr;}
  function addMesh(m,order){m.frustumCulled=false;m.renderOrder=order;m.visible=false;group.add(m);return m;}

  /* ---- estado ---- */
  var dir=1,foeH=1.8;
  var pos={x:0,y:0,z:0},last={x:0,y:0,z:0},foe={x:1.5,y:0,z:0};
  var cur=null,prevT=0,prevU=-1,u=0;
  function crossed(m){return prevU<m&&u>=m;}

  /* ---- partículas: posição calculada na GPU, 1 draw call ---- */
  var PN=low?56:96,pi=0,pUntil=-1,pDirty=false;
  var pPos=new Float32Array(PN*3),pVel=new Float32Array(PN*3),pInf=new Float32Array(PN*4),pLook=new Float32Array(PN*2);
  var pGeo=keep(new T.BufferGeometry());
  var paPos=dyn(new T.BufferAttribute(pPos,3)),paVel=dyn(new T.BufferAttribute(pVel,3));
  var paInf=dyn(new T.BufferAttribute(pInf,4)),paLook=dyn(new T.BufferAttribute(pLook,2));
  pGeo.setAttribute('position',paPos);pGeo.setAttribute('aVel',paVel);pGeo.setAttribute('aInfo',paInf);pGeo.setAttribute('aLook',paLook);
  var uHalf={value:400};
  var points=addMesh(new T.Points(pGeo,mat(PART_VS,PART_FS,{uTime:uTime,uHalf:uHalf,uFloor:uFoot,uGain:uGain})),9);
  points.onBeforeRender=function(r){if(r&&r.domElement)uHalf.value=r.domElement.height*0.5;};
  function emit(kind,x,y,z,vx,vy,vz,life,size,tint,grav){
    var a=pi*3,b=pi*4,c=pi*2;pi=(pi+1)%PN;
    pPos[a]=x;pPos[a+1]=y;pPos[a+2]=z;pVel[a]=vx;pVel[a+1]=vy;pVel[a+2]=vz;
    pInf[b]=time;pInf[b+1]=life;pInf[b+2]=size;pInf[b+3]=kind;pLook[c]=tint;pLook[c+1]=grav;
    if(time+life>pUntil)pUntil=time+life;pDirty=true;
  }
  function spray(kind,n,x,y,z,ang,spread,speed,life,size,tint,grav){
    n=Math.max(1,Math.round(n*dens));
    for(var i=0;i<n;i++){
      var a=ang+rnd(-spread,spread),s=speed*rnd(0.45,1.2);
      emit(kind,x,y,z,Math.cos(a)*s,Math.sin(a)*s,rnd(-0.18,0.18)*speed,life*rnd(0.7,1.15),size*rnd(0.75,1.2),tint,grav);
    }
  }
  function gather(x,y,z,r){
    var a=rnd(0,6.283),ox=Math.cos(a)*r,oy=Math.sin(a)*r;
    emit(DROP,x+ox,y+oy,z+rnd(-0.1,0.1),-ox*5.6,-oy*5.6,0,0.22,0.055,0.8,0);
  }

  /* ---- placas de energia: 1 draw call ---- */
  var QN=36,qn=0;
  var qGeo=keep(new T.BufferGeometry());
  var quadPos=new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3);
  qGeo.setAttribute('position',quadPos);qGeo.setIndex([0,1,2,0,2,3]);
  var qFx=dyn(new T.InstancedBufferAttribute(new Float32Array(QN*4),4));qGeo.setAttribute('aFx',qFx);
  var quads=addMesh(new T.InstancedMesh(qGeo,mat(QUAD_VS,QUAD_FS,{uTime:uTime},{side:T.DoubleSide}),QN),7);
  dyn(quads.instanceMatrix);
  function quad(kind,x,y,z,sx,sy,rot,flat,q,al,sd){
    if(qn>=QN||al<=0.004)return;
    var m=quads.instanceMatrix.array,i=qn*16,j=qn*4,f=qFx.array,c=Math.cos(rot),s=Math.sin(rot);qn++;
    if(flat){m[i]=sx;m[i+1]=0;m[i+2]=0;m[i+4]=0;m[i+5]=0;m[i+6]=-sy;m[i+8]=0;m[i+9]=1;m[i+10]=0;}
    else{m[i]=c*sx;m[i+1]=s*sx;m[i+2]=0;m[i+4]=-s*sy;m[i+5]=c*sy;m[i+6]=0;m[i+8]=0;m[i+9]=0;m[i+10]=1;}
    m[i+3]=0;m[i+7]=0;m[i+11]=0;m[i+12]=x;m[i+13]=y;m[i+14]=z;m[i+15]=1;
    f[j]=kind;f[j+1]=q;f[j+2]=al*gain;f[j+3]=sd;
  }
  var pops=[],popI=0,k0;
  for(k0=0;k0<18;k0++)pops.push({on:false,age:0,life:1,kind:0,x:0,y:0,z:0,s0:0,s1:0,ax:1,ay:1,al:1,rot:0,flat:false,vx:0,sd:0});
  function pop(kind,x,y,z,s0,s1,life,al,opt){
    var p=pops[popI];popI=(popI+1)%pops.length;opt=opt||{};
    p.on=true;p.age=0;p.life=life;p.kind=kind;p.x=x;p.y=y;p.z=z;p.s0=s0;p.s1=s1;p.al=al;
    p.ax=opt.ax||1;p.ay=opt.ay||1;p.rot=opt.rot||0;p.flat=!!opt.flat;p.vx=opt.vx||0;p.sd=Math.random();
  }
  function floorRing(x,z,s,life,al){pop(RING,x,pos.y+0.025,z,s*0.25,s,life,al,{flat:true});}

  /* ---- cristais facetados: 1 draw call, 24 triângulos cada ---- */
  var CN=12,cn=0;
  function crystalGeometry(){
    var P=[],B=[],i,h=0.55;
    function v(a,y){return[Math.cos(a),y,Math.sin(a)];}
    function tri(a,b,c,ba,bb,bc){P.push.apply(P,a.concat(b,c));B.push.apply(B,ba.concat(bb,bc));}
    for(i=0;i<6;i++){
      var a0=i*Math.PI/3,a1=(i+1)*Math.PI/3,t0=v(a0,h),t1=v(a1,h),b0=v(a0,-h),b1=v(a1,-h);
      tri(b0,t1,b1,[1,0,1],[0,1,1],[0,0,1]);
      tri(b0,t0,t1,[1,1,0],[0,1,0],[0,1,1]);
      tri(t0,[0,1,0],t1,[1,0,0],[0,1,0],[0,0,1]);
      tri(b0,b1,[0,-1,0],[1,0,0],[0,1,0],[0,0,1]);
    }
    var g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));
    g.setAttribute('aBary',new T.BufferAttribute(new Float32Array(B),3));
    g.computeVertexNormals();return g;
  }
  var cGeo=keep(crystalGeometry());
  var cFx=dyn(new T.InstancedBufferAttribute(new Float32Array(CN*4),4));cGeo.setAttribute('aCry',cFx);
  var crystals=addMesh(new T.InstancedMesh(cGeo,mat(CRY_VS,CRY_FS,{uTime:uTime}),CN),5);
  dyn(crystals.instanceMatrix);
  var mA=new T.Matrix4(),qA=new T.Quaternion(),eA=new T.Euler(),vA=new T.Vector3(),vB=new T.Vector3();
  function crystal(x,y,z,sx,sy,sz,ry,rz,al,crack,sd,fill){
    if(cn>=CN||al<=0.004)return;
    eA.set(0,ry,rz,'ZYX');qA.setFromEuler(eA);vA.set(x,y,z);vB.set(Math.max(sx,0.001),Math.max(sy,0.001),Math.max(sz,0.001));
    mA.compose(vA,qA,vB);mA.toArray(crystals.instanceMatrix.array,cn*16);
    var j=cn*4,f=cFx.array;f[j]=al*gain;f[j+1]=crack;f[j+2]=sd;f[j+3]=fill;cn++;
  }
  var spikes=[],spI=0;
  for(k0=0;k0<5;k0++)spikes.push({on:false,age:0,life:0.4,x:0,y:0,z:0,rz:0,s:0.1,sd:0});
  function spike(x,y,z,rz,s,life){
    var p=spikes[spI];spI=(spI+1)%spikes.length;
    p.on=true;p.age=0;p.life=life;p.x=x;p.y=y;p.z=z;p.rz=rz;p.s=s;p.sd=Math.random();
  }

  /* ---- fitas e rastros: 1 draw call ---- */
  var RN=7,SEG=13,RV=(SEG+1)*2;
  var rPos=new Float32Array(RN*RV*3),rDat=new Float32Array(RN*RV*4),rOn=[],rIdx=[];
  for(k0=0;k0<RN;k0++){
    rOn.push(false);
    for(var s0=0;s0<SEG;s0++){var b0=k0*RV+s0*2;rIdx.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2);}
  }
  var rGeo=keep(new T.BufferGeometry());
  var raPos=dyn(new T.BufferAttribute(rPos,3)),raDat=dyn(new T.BufferAttribute(rDat,4));
  rGeo.setAttribute('position',raPos);rGeo.setAttribute('aRib',raDat);rGeo.setIndex(rIdx);
  var ribbons=addMesh(new T.Mesh(rGeo,mat(RIB_VS,RIB_FS,{uTime:uTime},{side:T.DoubleSide})),8);
  var sx=new Float32Array(SEG+1),sy=new Float32Array(SEG+1),sz=new Float32Array(SEG+1),sw=new Float32Array(SEG+1),sa=new Float32Array(SEG+1);
  function putRibbon(r,seed){
    for(var j=0;j<=SEG;j++){
      var a=j>0?j-1:0,b=j<SEG?j+1:SEG,tx=sx[b]-sx[a],ty=sy[b]-sy[a],l=Math.sqrt(tx*tx+ty*ty)||1;
      var nx=-ty/l*sw[j],ny=tx/l*sw[j];
      for(var s=0;s<2;s++){
        var g=s?1:-1,v=r*RV+j*2+s,p=v*3,d=v*4;
        rPos[p]=sx[j]+nx*g;rPos[p+1]=sy[j]+ny*g;rPos[p+2]=sz[j];
        rDat[d]=g;rDat[d+1]=j/SEG;rDat[d+2]=sa[j]*gain;rDat[d+3]=seed;
      }
    }
    rOn[r]=true;
  }
  function dropRibbon(r){
    if(!rOn[r])return;rOn[r]=false;
    for(var i=r*RV*3;i<(r+1)*RV*3;i++)rPos[i]=0;
    for(i=r*RV*4;i<(r+1)*RV*4;i++)rDat[i]=0;
  }
  var HN=12,trails=[];
  for(k0=0;k0<2;k0++)trails.push({n:0,w:0.09,life:0.15,x:new Float32Array(HN),y:new Float32Array(HN),z:new Float32Array(HN),t:new Float32Array(HN)});
  function feedTrail(i,p,w,life){
    var h=trails[i];h.w=w;h.life=life;
    for(var j=Math.min(h.n,HN-1);j>0;j--){h.x[j]=h.x[j-1];h.y[j]=h.y[j-1];h.z[j]=h.z[j-1];h.t[j]=h.t[j-1];}
    h.x[0]=p.x;h.y[0]=Math.max(p.y,pos.y+0.05);h.z[0]=p.z;h.t[0]=time;if(h.n<HN)h.n++;
  }
  function cat(a,i,f,n){
    var p0=a[Math.max(0,i-1)],p1=a[i],p2=a[Math.min(n-1,i+1)],p3=a[Math.min(n-1,i+2)];
    return 0.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f);
  }
  function drawTrail(i){
    var h=trails[i];
    while(h.n>0&&time-h.t[h.n-1]>h.life)h.n--;
    if(h.n<3){dropRibbon(i);return;}
    var fade=1-(time-h.t[0])/h.life;
    for(var j=0;j<=SEG;j++){
      var f=j/SEG,g=f*(h.n-1),n=Math.min(h.n-2,Math.floor(g)),r=g-n;
      sx[j]=cat(h.x,n,r,h.n);sy[j]=cat(h.y,n,r,h.n);sz[j]=cat(h.z,n,r,h.n);
      sw[j]=h.w*1.3*Math.pow(1-f,0.7)*Math.min(1,0.4+f*5);sa[j]=(1-f)*0.92*fade;
    }
    putRibbon(i,i);
  }

  /* ---- esfera da defesa, usada também na entrada e na Repulsion ---- */
  var SphereG=T.SphereBufferGeometry||T.SphereGeometry,CylG=T.CylinderBufferGeometry||T.CylinderGeometry;
  var uSph={uTime:uTime,uA:{value:0},uBurst:{value:0},uHitAge:{value:9},uHit:{value:new T.Vector3(1,0,0)}};
  var sphere=addMesh(new T.Mesh(keep(new SphereG(1,low?18:24,low?12:16)),mat(SPH_VS,SPH_FS,uSph)),6);
  var sphA=0;

  /* ---- cenário azul dos ultimates ---- */
  var bGeo=keep(new T.BufferGeometry());bGeo.setAttribute('position',quadPos);bGeo.setIndex([0,1,2,0,2,3]);
  var uBack={uTime:uTime,uA:{value:0},uRain:{value:0}};
  var back=addMesh(new T.Mesh(bGeo,mat(BACK_VS,BACK_FS,uBack,{side:T.DoubleSide})),1);
  var backA=0;

  /* ---- balança gigante: uma geometria, 1 draw call ---- */
  function scalesGeometry(){
    var P=[],N=[],K=[];
    function add(g,part,x,y,rz){
      var h=g.index?g.toNonIndexed():g,p=h.attributes.position.array,n=h.attributes.normal.array;
      var c=Math.cos(rz||0),s=Math.sin(rz||0);
      for(var i=0;i<p.length;i+=3){
        P.push(p[i]*c-p[i+1]*s+x,p[i]*s+p[i+1]*c+y,p[i+2]);
        N.push(n[i]*c-n[i+1]*s,n[i]*s+n[i+1]*c,n[i+2]);K.push(part);
      }
      g.dispose();if(h!==g)h.dispose();
    }
    var H=Math.PI/2;
    add(new CylG(0.42,0.55,0.14,8),0,0,0.07);add(new CylG(0.26,0.34,0.12,8),0,0,0.20);
    add(new CylG(0.075,0.11,2.20,8),0,0,1.34);add(new CylG(0.17,0.09,0.16,8),0,0,2.44);
    add(new CylG(0.004,0.09,0.36,6),0,0,2.84);
    add(new CylG(0.11,0.11,0.20,8),1,0,0);
    add(new CylG(0.028,0.06,1.15,6),1,0.575,0,-H);add(new CylG(0.028,0.06,1.15,6),1,-0.575,0,H);
    for(var part=2;part<4;part++){
      add(new CylG(0.40,0.20,0.12,12),part,0,-0.98);
      add(new CylG(0.010,0.010,1.0,3),part,0.18,-0.465,0.369);
      add(new CylG(0.010,0.010,1.0,3),part,-0.18,-0.465,-0.369);
      add(new CylG(0.010,0.010,0.93,3),part,0,-0.465);
    }
    var g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));
    g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));
    g.setAttribute('aPart',new T.BufferAttribute(new Float32Array(K),1));
    return g;
  }
  var uSca={uTime:uTime,uTilt:{value:0},uForm:{value:0},uA:{value:0}};
  var balance=addMesh(new T.Mesh(keep(scalesGeometry()),mat(SCA_VS,SCA_FS,uSca,{depthWrite:true,side:T.DoubleSide})),2);
  var scaA=0,paid=false;

  /* ---- corpo dela: âncoras, partes, contorno e ilusões ---- */
  var bones={},parts=[],lines=[],ghosts=[],dressed=[];
  function underBone(m){for(m=m.parent;m;m=m.parent)if(m.isBone)return true;return false;}
  function shown(m){for(;m;m=m.parent)if(!m.visible)return false;return true;}
  function firstMap(m){m=Array.isArray(m)?m[0]:m;return m&&m.map?m.map:null;}
  function skinExtra(x){x=x||{};if(rev&&rev<129)x.skinning=true;return x;}
  if(root){
    var anySkin=false;
    root.traverse(function(m){
      var n=(m.name||'').replace(/[:_\s]/g,'');
      if(/LeftHand$/i.test(n))bones.handL=m;else if(/RightHand$/i.test(n))bones.handR=m;
      else if(/LeftFoot$/i.test(n))bones.footL=m;else if(/RightFoot$/i.test(n))bones.footR=m;
      if(m.isSkinnedMesh)anySkin=true;
    });
    root.traverse(function(m){
      if(!m.isMesh||m.isInstancedMesh||!m.geometry||!m.geometry.attributes||!m.geometry.attributes.position)return;
      if(m.isSkinnedMesh||!anySkin||underBone(m))parts.push(m);
    });
    parts.sort(function(a,b){return b.geometry.attributes.position.count-a.geometry.attributes.position.count;});
    parts=parts.slice(0,o.maxParts||6);
  }
  var uW={value:E.revengeMemory.tune.outline};
  if(o.outline!==false)parts.forEach(function(src){
    var m=mat(LINE_VS,LINE_FS,{uTime:uTime,uRage:uRage,uW:uW,uFoot:uFoot},
      skinExtra({transparent:false,depthWrite:true,blending:T.NormalBlending,side:T.BackSide}));
    var l;
    if(src.isSkinnedMesh){l=new T.SkinnedMesh(src.geometry,m);l.bind(src.skeleton,src.bindMatrix);}
    else{l=new T.Mesh(src.geometry,m);l.matrixAutoUpdate=false;}
    addMesh(l,0);lines.push({mesh:l,src:src});
  });
  /* Cada ilusão usa a mesma geometria e guarda só uma cópia dos ossos. */
  function makeGhost(){
    var g={meshes:[],skels:[],mode:0,age:0,life:1,al:0,vx:0,px:0,py:0,pz:0};
    parts.forEach(function(src){
      var map=firstMap(src.material);
      var un={uTime:uTime,uFoot:uFoot,uAlpha:{value:0},uDis:{value:0},uMap:{value:map},uMapOn:{value:map?1:0}};
      var m=mat(GHOST_VS,GHOST_FS,un,skinExtra({depthWrite:true})),mesh,base=new T.Matrix4();
      if(src.isSkinnedMesh){
        var rec=null;
        g.skels.forEach(function(r){if(r.from===src.skeleton)rec=r;});
        if(!rec){
          var sk=new T.Skeleton(src.skeleton.bones,src.skeleton.boneInverses);
          sk.update=function(){};rec={from:src.skeleton,to:sk};g.skels.push(rec);
        }
        mesh=new T.SkinnedMesh(src.geometry,m);mesh.bindMode='detached';mesh.bind(rec.to,src.bindMatrix);
        base.copy(src.bindMatrix);
      }else mesh=new T.Mesh(src.geometry,m);
      mesh.matrixAutoUpdate=false;addMesh(mesh,3);
      g.meshes.push({mesh:mesh,src:src,base:base,un:un});
    });
    return g;
  }
  for(k0=0;k0<4;k0++)ghosts.push(makeGhost());
  var off=new T.Matrix4();
  function copyPose(g,p){
    g.px=p.x;g.py=p.y;g.pz=p.z;
    g.skels.forEach(function(r){
      var a=r.from.boneMatrices,b=r.to.boneMatrices;if(!a||!b)return;
      for(var i=0,n=Math.min(a.length,b.length,r.from.bones.length*16);i<n;i++)b[i]=a[i];
      if(r.to.boneTexture)r.to.boneTexture.needsUpdate=true;
    });
    g.meshes.forEach(function(q){
      if(!q.src.isSkinnedMesh)q.base.copy(q.src.matrixWorld);
      else q.mesh.material.side=q.src.matrixWorld.determinant()*q.base.determinant()<0?T.BackSide:T.FrontSide;
    });
  }
  function placeGhost(g,dx,dy,dz,rot,st,al,dis){
    var c=Math.cos(rot),s=Math.sin(rot);
    off.set(c,-s*st,0,g.px+dx-(c*g.px-s*st*g.py), s,c*st,0,g.py+dy-(s*g.px+c*st*g.py), 0,0,1,dz, 0,0,0,1);
    g.meshes.forEach(function(q){
      q.mesh.visible=al>0.004;q.un.uAlpha.value=al*gain;q.un.uDis.value=dis;
      q.mesh.matrix.multiplyMatrices(off,q.base);q.mesh.matrixWorldNeedsUpdate=true;
    });
  }
  function hideGhost(g){g.mode=0;g.meshes.forEach(function(q){q.mesh.visible=false;});}
  function freeze(i,p,life,al,vx){var g=ghosts[i];copyPose(g,p);g.mode=1;g.age=0;g.life=life;g.al=al;g.vx=vx||0;}

  /* Volume e sombra azul no próprio material, sem draw call extra. */
  function dress(m){
    if(!m||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return;
    for(var i=0;i<dressed.length;i++)if(dressed[i].m===m)return;
    var own=Object.prototype.hasOwnProperty,r={m:m,c:m.onBeforeCompile,k:m.customProgramCacheKey,
      hc:own.call(m,'onBeforeCompile'),hk:own.call(m,'customProgramCacheKey')};
    m.onBeforeCompile=function(sh,re){
      if(r.c)r.c.call(m,sh,re);
      sh.uniforms.uEveRage=uRage;
      sh.fragmentShader='uniform float uEveRage;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',BODY_GLSL);
    };
    m.customProgramCacheKey=function(){return(r.hk&&r.k?r.k.call(m):'')+(r.hc?String(r.c):'')+'|eve';};
    m.needsUpdate=true;dressed.push(r);
  }
  if(o.body!==false)parts.forEach(function(p){(Array.isArray(p.material)?p.material:[p.material]).forEach(dress);});

  /* ---- âncoras ---- */
  var A={handL:{x:0,y:0,z:0},handR:{x:0,y:0,z:0},footL:{x:0,y:0,z:0},footR:{x:0,y:0,z:0}},mid={x:0,y:0,z:0};
  function readAnchors(){
    for(var n in A){
      var b=bones[n],p=A[n];
      if(b){vA.setFromMatrixPosition(b.matrixWorld);p.x=vA.x;p.y=vA.y;p.z=vA.z;}
      else{p.x=pos.x+dir*0.45;p.y=pos.y+(n.charAt(0)==='h'?1.08:0.35);p.z=pos.z+0.05;}
    }
    mid.x=(A.handL.x+A.handR.x)*0.5+dir*0.10;mid.y=(A.handL.y+A.handR.y)*0.5;mid.z=(A.handL.z+A.handR.z)*0.5;
  }
  function ang(){return dir>0?0:Math.PI;}

  /* ---- ações ---- */
  var dash={on:false,k:0,sx:0,x:0,y:0,z:0,mv:1,shot:0};
  var grab={gone:false,back:false,hid:false};
  var seal={fly:false,x:0,y:0,z:0,ex:0,age:-1};
  var pulse=0,hitAge=9;

  function doBasic(name,d){
    var both=name==='heavy',p=A[d.anchor],a0=d.a0,a1=d.a1;
    if(u>a0-0.12&&u<a1+0.04){
      feedTrail(0,p,d.trailW,name==='air'||name==='kick'?0.19:0.15);
      if(both)feedTrail(1,A.handL,d.trailW,0.15);
    }
    if(u>a0-0.24&&u<a1+0.05){
      var g=smooth((u-a0+0.24)/0.2)*(1-smooth((u-a1+0.04)/0.09)),r=0.09+0.09*d.power;
      quad(GLOW,p.x,p.y,p.z+0.06,r,r,0,false,0,0.80*g,0.3);
      if(both)quad(GLOW,A.handL.x,A.handL.y,A.handL.z+0.06,r,r,0,false,0,0.80*g,0.7);
    }
    if(!crossed(a0))return;
    if(name==='heavy'){
      pop(ARC,pos.x+dir*0.62,pos.y+1.02,pos.z+0.08,0.34,0.60,0.22,0.88,{rot:ang(),vx:dir*1.9,ax:0.62});
      floorRing(pos.x+dir*0.25,pos.z,0.62,0.26,0.6);
    }else if(name==='low'){
      floorRing(pos.x+dir*0.45,pos.z,0.72,0.24,0.75);
      spray(DROP,5,pos.x+dir*0.5,pos.y+0.08,pos.z+0.1,dir>0?0.25:Math.PI-0.25,0.3,2.2,0.28,0.06,0.6,5);
    }else if(name==='kick'){
      pop(ARC,pos.x+dir*0.42,pos.y+0.98,pos.z+0.08,0.42,0.66,0.20,0.80,{rot:ang(),ax:0.9});
    }else if(name==='air'){
      spray(SPARK,5,p.x,p.y,p.z,dir>0?2.3:0.84,0.35,2.6,0.24,0.12,0.6,0);
    }else if(name==='med'){
      pop(RING,p.x,p.y,p.z+0.05,0.08,0.24,0.16,0.7,{ax:0.45});
    }
  }

  function doDash(t){
    if(prevU<0){dash.sx=pos.x;dash.shot=0;dash.mv=dir;}
    dash.on=true;dash.k=1;dash.x=pos.x;dash.y=pos.y;dash.z=pos.z;
    if(Math.abs(pos.x-dash.sx)>0.02)dash.mv=pos.x>dash.sx?1:-1;
    var n=low?2:3;
    if(dash.shot<n&&t>=dash.shot*0.065){freeze(dash.shot,last,E.dash.tune.ghostLife,E.dash.tune.ghostAlpha,-dash.mv*0.35);dash.shot++;}
    if(beat)emit(DROP,pos.x-dash.mv*0.25,pos.y+rnd(0.25,1.15),pos.z+rnd(-0.2,0.2),-dash.mv*rnd(1,2.4),rnd(0,0.5),0,0.30,0.06,0.9,2);
  }
  function drawDash(dt,active){
    if(!dash.on)return;
    if(!active)dash.k-=dt/0.22;
    if(dash.k<=0){dash.on=false;for(var r=2;r<RN;r++)dropRibbon(r);return;}
    var len=Math.min(1.45,Math.abs(dash.x-dash.sx)+0.35),mv=dash.mv,al=dash.k*E.dash.tune.ribbonAlpha,i,j,f;
    for(i=0;i<3;i++){
      for(j=0;j<=SEG;j++){
        f=j/SEG;sx[j]=dash.x-mv*(0.12+len*(0.85+i*0.08)*f);
        sy[j]=dash.y+0.42+i*0.34+Math.sin(f*6.3-time*15+i*2)*0.085*f;sz[j]=dash.z+(i-1)*0.10;
        sw[j]=(0.058-i*0.008)*(1-f)*Math.min(1,0.3+f*5);sa[j]=(1-f*f)*al;
      }
      putRibbon(2+i,i+2);
    }
    for(i=0;i<2;i++){
      for(j=0;j<=SEG;j++){
        f=j/SEG;var a=f*8.5-time*20+i*Math.PI,rad=0.30*(1-f*0.5);
        sx[j]=dash.x-mv*(len*f-0.10);sy[j]=dash.y+0.78+Math.sin(a)*rad;sz[j]=dash.z+Math.cos(a)*rad;
        sw[j]=0.015*(1-f*0.6);sa[j]=(1-f)*al*0.95;
      }
      putRibbon(5+i,i+6);
    }
  }

  function doGrab(hidden){
    if(prevU<0){grab.gone=false;grab.back=false;grab.hid=false;}
    var jump=Math.abs(pos.x-last.x)>0.45;
    if(!grab.gone&&u<0.30)quad(GLOW,A.handR.x,A.handR.y,A.handR.z+0.06,0.18,0.18,0,false,0,0.8*smooth(u/0.18),0.4);
    if(!grab.gone&&(hidden||jump||u>=0.34)){
      grab.gone=true;
      freeze(3,last,E.grab.tune.copyLife,E.grab.tune.copyAlpha,0);
      spray(DROP,8,last.x,last.y+0.8,last.z+0.1,Math.PI/2,1.4,1.5,0.42,0.07,0.8,-0.6);
      pop(RING,last.x,last.y+0.8,last.z,0.25,0.75,0.24,0.6,{ax:0.6});
    }
    if(grab.gone&&!grab.back&&!hidden&&(jump||grab.hid)){
      grab.back=true;
      pop(RING,pos.x,pos.y+0.8,pos.z,0.75,0.28,0.18,0.75,{ax:0.6});
      spray(SPARK,6,pos.x,pos.y+0.8,pos.z+0.1,Math.PI/2,3.1,1.6,0.26,0.13,0.7,0);
    }
    grab.hid=hidden;
  }

  function doCannon(d){
    var i,a0=d.a0,a1=d.a1;
    if(u<a0&&u>0.08){
      var c=smooth((u-0.08)/(a0-0.10)),r=0.07+0.20*c;
      quad(GLOW,mid.x,mid.y,mid.z+0.05,r,r,0,false,0,0.9,0.5);
      quad(RING,mid.x,mid.y,mid.z+0.06,0.46-0.28*c,0.46-0.28*c,time*3,false,0.45,0.55*c,0.2);
      if(beat){gather(mid.x,mid.y,mid.z,0.42);if(!low)gather(mid.x,mid.y,mid.z,0.36);}
    }
    if(crossed(a0)){
      pop(RING,mid.x+dir*0.10,mid.y,mid.z+0.03,0.16,0.52,0.24,0.9,{ax:0.42});
      pop(BURST,mid.x,mid.y,mid.z+0.06,0.14,0.36,0.16,0.9);
      spray(SPARK,7,mid.x,mid.y,mid.z,ang(),0.7,3.6,0.26,0.14,0.7,0);
      floorRing(pos.x,pos.z,0.65,0.28,0.55);
    }
    if(u>=a0&&u<a1+0.05){
      var len=d.beamLen*easeOut((u-a0)/0.09),end=smooth((u-a1+0.07)/0.12),al=E.cannonRevenge.tune.alpha*(1-end*0.85);
      quad(BEAM,mid.x+dir*len*0.5,mid.y,mid.z,len*0.5,d.beamR*1.3,ang(),false,end,al,0);
      for(i=0;i<3;i++){
        var f=(time*2.6+i/3)%1,e=smooth(f/0.12)*(1-smooth((f-0.8)/0.2));
        quad(RING,mid.x+dir*len*f,mid.y,mid.z+0.03,0.13,d.beamR*1.45,0,false,0.35,0.78*e*al,i*0.31);
      }
      quad(GLOW,mid.x,mid.y,mid.z+0.06,0.30,0.30,0,false,0,0.85*(1-end),0.1);
      if(beat)emit(SPARK,mid.x+dir*len*rnd(0.2,0.9),mid.y+rnd(-0.2,0.2),mid.z+0.1,dir*rnd(2,4),rnd(-0.6,0.6),0,0.22,0.12,0.8,0);
    }
  }

  function doSeal(d){
    var h=A.handR;
    if(u<d.spawnU&&u>0.10){
      var c=smooth((u-0.10)/(d.spawnU-0.14));
      crystal(h.x,h.y+0.04,h.z+0.04,0.075*c,0.17*c,0.075*c,time*5,0.2,0.95,0,0.3,0.5);
      quad(GLOW,h.x,h.y,h.z+0.02,0.20*c,0.20*c,0,false,0,0.6*c,0.3);
      if(beat)gather(h.x,h.y,h.z,0.34);
    }
    if(crossed(d.spawnU)){
      seal.fly=true;seal.x=h.x;seal.y=h.y;seal.z=h.z;
      seal.ex=pos.x+dir*Math.min(Math.max(0.3,Math.abs(foe.x-pos.x)),d.reach);
      pop(RING,h.x,h.y,h.z+0.03,0.10,0.34,0.18,0.85,{ax:0.45});
    }
    if(!seal.fly)return;
    var k=clamp01((u-d.spawnU)/(d.a1-d.spawnU)),x=seal.x+(seal.ex-seal.x)*k,y=seal.y+(foe.y+foeH*0.52-seal.y)*k*0.6;
    crystal(x,y,seal.z,0.115,0.28,0.115,time*9,-dir*Math.PI/2,1,0,0.6,0.55);
    quad(GLOW,x,y,seal.z-0.04,0.30,0.20,0,false,0,0.55,0.6);
    if(beat){emit(SPARK,x-dir*0.2,y+rnd(-0.08,0.08),seal.z,-dir*rnd(0.4,1.4),rnd(-0.5,0.5),0,0.30,0.12,0.8,0);
      emit(SHARD,x-dir*0.2,y,seal.z,-dir*rnd(0.2,0.8),rnd(-0.4,0.6),0,0.36,0.07,0.6,3);}
    if(u>=d.a1){seal.fly=false;spray(SHARD,5,x,y,seal.z,ang(),1.4,1.6,0.36,0.08,0.6,5);}
  }
  function breakSeal(){
    if(seal.age<0)return;seal.age=-1;
    var y=foe.y+foeH*0.5;
    spray(SHARD,14,foe.x,y,foe.z+0.2,Math.PI/2,3.1,2.8,0.55,0.13,0.6,6);
    spray(SPARK,8,foe.x,y,foe.z+0.2,Math.PI/2,3.1,3.0,0.30,0.14,0.8,0);
    pop(RING,foe.x,y,foe.z+0.1,0.40,0.95,0.28,0.75);
    floorRing(foe.x,foe.z,0.8,0.32,0.6);
  }
  function drawPrison(dt){
    if(seal.age<0)return;
    seal.age+=dt;
    var S=EVE_SPECIALS.seal.sealSeconds,t=seal.age,tn=E.diamondSeal.tune;
    if(t>=S){breakSeal();return;}
    var f=easeOut(t/0.16),c=1.28-0.28*f,ck=smooth((t-(S-0.42))/0.40),sh=ck*0.012*Math.sin(time*70);
    var al=tn.alpha*f;
    crystal(foe.x+sh,foe.y+foeH*0.52,foe.z,0.56*c,foeH*0.64*c,0.46*c,0.26,0,al,ck,0.2,tn.fill);
    crystal(foe.x-0.46,foe.y+0.18,foe.z+0.10,0.13,0.34*f,0.13,0.4,0.42,al,ck,0.5,0.40);
    crystal(foe.x+0.46,foe.y+0.20,foe.z+0.10,0.14,0.38*f,0.14,0.1,-0.38,al,ck,0.8,0.40);
    if(!low)crystal(foe.x+0.16,foe.y+0.10,foe.z+0.42,0.10,0.24*f,0.10,0.7,-0.16,al,ck,0.1,0.40);
    if(beat&&Math.random()<0.25+ck)emit(SPARK,foe.x+rnd(-0.45,0.45),foe.y+rnd(0.2,foeH),foe.z+0.4,0,rnd(0.1,0.5),0,0.34,0.11,0.9,0);
  }

  var RO=[0,-0.22,0.20,-0.10,0.26,-0.28,0.12,-0.05,0];
  function doRain(ph){
    var h=A.handR,i;
    if(ph==='dash'){
      quad(GLOW,h.x,h.y,h.z+0.05,0.10+0.14*u,0.10+0.14*u,0,false,0,0.8*smooth(u*2),0.2);
      if(beat)gather(h.x,h.y,h.z,0.4);
      return 0;
    }
    if(ph!=='cine')return 0;
    var up=smooth(u/0.16)*(1-smooth((u-0.82)/0.12));
    quad(GLOW,h.x,h.y+0.05,h.z+0.05,0.26*up,0.26*up,0,false,0,0.85*up,0.2);
    if(crossed(0.16)){
      pop(RING,h.x,h.y+0.08,h.z,0.10,0.60,0.34,0.85,{ay:0.5});
      spray(SPARK,8,h.x,h.y,h.z,Math.PI/2,0.35,5,0.34,0.15,0.8,0);
    }
    var n=low?6:Math.min(9,E.rainOfRevenge.tune.bolts);
    for(i=0;i<n;i++){
      var at=0.24+i*0.52/Math.max(1,n-1),big=i===n-1?1.5:1,x=foe.x+RO[i%9]*(i===n-1?0:1),y=foe.y+foeH*(i%2?0.42:0.62);
      if(u>at-0.075&&u<at){
        var k=(u-at+0.075)/0.075,hl=0.85*big;
        quad(BOLT,x-dir*(1-k)*0.35,y+hl+(1-k)*3.4,foe.z+0.14,0.17*big,hl,-dir*0.08,false,0,0.96,i*0.13);
      }
      if(crossed(at)){
        pop(BURST,x,y,foe.z+0.20,0.14*big,0.38*big,0.17,0.90);
        pop(RING,x,y,foe.z+0.16,0.14*big,0.48*big,0.22,0.70);
        floorRing(x,foe.z,0.62*big,0.26,0.65);
        spray(SPARK,5*big,x,y,foe.z+0.2,Math.PI/2,1.5,3.0,0.28,0.14,0.8,4);
        if(i===n-1)spray(SHARD,8,x,y,foe.z+0.2,Math.PI/2,1.6,3.0,0.45,0.10,0.6,7);
      }
    }
    return up;
  }

  function payBack(){
    if(paid)return;paid=true;
    var x=foe.x,y=foe.y+foeH*0.55,z=foe.z+0.2;
    pop(BURST,x,y,z,0.24,0.74,0.26,0.95);pop(BURST,x,y,z+0.02,0.10,0.42,0.18,0.85);
    pop(RING,x,y,z,0.25,1.05,0.36,0.85);floorRing(x,foe.z,1.15,0.42,0.75);
    spray(SPARK,12,x,y,z,ang(),1.8,4.2,0.36,0.17,0.8,3);
    spray(SHARD,10,x,y,z,Math.PI/2,1.8,3.4,0.55,0.12,0.6,7);
  }
  function doScales(ph){
    if(ph!=='cine')return 0;
    if(prevU<0)paid=false;
    var tn=E.scalesOfJudgment.tune,S=tn.size,pay=tn.payU;
    var form=smooth(u/0.32),out=1-smooth((u-0.88)/0.11);
    var k=smooth((u-0.36)/Math.max(0.05,pay-0.40)),wob=u>pay?Math.sin((u-pay)*42)*Math.exp(-(u-pay)*13)*0.10:0;
    var tilt=-dir*(0.32*k*(1-0.55*smooth((u-pay-0.06)/0.14))+wob)+Math.sin(time*1.7)*0.018*(1-k);
    uSca.uForm.value=form>0.998?1:form;uSca.uTilt.value=tilt;scaA=out;
    if(prevU<0)balance.position.set(pos.x+dir*0.25,pos.y,pos.z+tn.offsetZ);
    balance.scale.set(S,S,S);
    var bx=balance.position.x,by=balance.position.y,bz=balance.position.z+0.05,fa=smooth((u-0.20)/0.14)*out,c=Math.cos(tilt),s=Math.sin(tilt),i;
    for(i=-1;i<2;i+=2)quad(FLAME,bx+i*1.15*c*S,by+(2.55+i*1.15*s-0.62)*S,bz,0.34*S,0.38*S,0,false,0,0.80*fa,0.4+i*0.2);
    quad(FLAME,bx,by+3.02*S,bz,0.22*S,0.40*S,0,false,0,0.85*fa,0.9);
    if(!low)for(i=-1;i<2;i+=2)quad(FLAME,bx+i*0.30*S,by+0.42*S,bz,0.22*S,0.36*S,0,false,0,0.65*fa,0.2+i*0.1);
    quad(GLOW,A.handR.x,A.handR.y,A.handR.z+0.05,0.20,0.20,0,false,0,0.8*form*out,0.2);
    if(beat&&form<1)emit(DROP,bx+rnd(-0.5,0.5),by+form*3*S,bz+0.1,rnd(-0.3,0.3),rnd(0.4,1.2),0,0.42,0.07,0.8,-0.5);
    if(crossed(0.02))floorRing(bx,balance.position.z,1.0,0.5,0.7);
    if(crossed(pay))payBack();
    return smooth(u/0.14)*out;
  }

  function doEntrance(t){
    var e=EVE_MOVEMENT.entrance,tn=E.entrance.tune,n=Math.min(e.clones,ghosts.length),i;
    for(i=0;i<n;i++){
      var g=ghosts[i],tb=e.bornStart+i*e.bornStep,td=e.dieStart+i*e.dieStep,s=e.spots[i];
      if(t<tb||t>=td+e.dieStep){if(g.mode===2)hideGhost(g);continue;}
      if(g.mode!==2||((frame+i)&1)===0)copyPose(g,pos);
      if(g.mode!==2){g.mode=2;g.cry=false;spray(DROP,3,pos.x+s.x*0.3,pos.y+0.7,pos.z+s.z,Math.PI/2,1.2,0.9,0.4,0.06,0.8,-0.4);}
      var q=(t-tb)/tn.slide,k=easeOut(q),d=clamp01((t-td)/e.dieStep);
      var w=Math.sin(t*2.1-i*0.75),x=s.x*k+w*0.022*k;
      var near=smooth((Math.abs(x)-0.08)/0.34),al=e.cloneOpacity*smooth(q*1.5)*near*(1-d*d);
      placeGhost(g,x,0.012*Math.sin(t*2.9+i)+0.20*d*d,s.z*k,w*tn.sway*k,1+0.05*d,al,Math.max(d,(1-clamp01(q*1.3))*0.6));
      if(t>=td){
        if(!g.cry){g.cry=true;spray(SPARK,6,pos.x+x,pos.y+0.85,pos.z+s.z+0.1,Math.PI/2,1.5,1.7,0.40,0.13,0.9,-0.5);
          if(i===n-1)floorRing(pos.x,pos.z,0.85,0.55,0.6);}
        if(beat)emit(DROP,pos.x+x+rnd(-0.2,0.2),pos.y+0.2+d*1.2,pos.z+s.z+0.1,rnd(-0.2,0.2),rnd(0.5,1.1),0,0.42,0.055,0.9,-0.4);
      }
    }
    return t>0.55&&t<e.guardAt?tn.sphereAlpha:0;
  }

  /* ---- atualização por quadro ---- */
  function update(dt,st){
    st=st||{};dt=Math.max(0,Math.min(0.05,+dt||0));
    time+=dt;uTime.value=time;frame++;
    beatAcc+=dt;beat=false;if(beatAcc>=(low?0.05:0.032)){beatAcc=0;beat=true;}
    dir=st.dir<0?-1:1;foeH=st.foeHeight||1.8;
    last.x=pos.x;last.y=pos.y;last.z=pos.z;
    if(st.pos){pos.x=st.pos.x;pos.y=st.pos.y||0;pos.z=st.pos.z||0;}
    if(frame===1){last.x=pos.x;last.y=pos.y;last.z=pos.z;}
    if(st.foe){foe.x=st.foe.x;foe.y=st.foe.y||0;foe.z=st.foe.z||0;}
    if(st.action!=='air')uFoot.value=Math.min(pos.y,st.foe?foe.y:pos.y);
    readAnchors();qn=0;cn=0;

    var act=st.action||null,t=+st.t||0,ph=null,ult=act==='rain'?EVE_ULTIMATE_RAIN:(act==='scales'?EVE_ULTIMATE_SCALES:null);
    if(ult){
      ph=st.phase;
      if(!ph){
        if(t<ult.dashDur)ph='dash';
        else if(t<ult.dashDur+ult.cineDur){ph='cine';t-=ult.dashDur;}
        else{ph='recover';t-=ult.dashDur+ult.cineDur;}
      }
    }
    var key=act?act+(ph||''):null,wasEntrance=cur==='entrance';
    if(key!==cur||t<prevT-0.001){
      cur=key;prevU=-1;seal.fly=false;
      if(act==='entrance'||wasEntrance)ghosts.forEach(hideGhost);
    }
    prevT=t;

    var want=st.blocking?E.defense.tune.alpha:0,rx=E.defense.tune.rx,ry=E.defense.tune.ry,burst=0,direct=false,backWant=0,rainy=0;
    if(EVE_BASICS[act]){u=t/EVE_BASICS[act].dur;doBasic(act,EVE_BASICS[act]);}
    else if(act==='dash'){u=t/EVE_MOVEMENT.dash.duration;doDash(t);}
    else if(act==='grab'){u=t/EVE_MOVEMENT.grab.duration;doGrab(!!st.hidden);}
    else if(act==='cannon'){u=t/EVE_SPECIALS.cannon.dur;doCannon(EVE_SPECIALS.cannon);}
    else if(act==='seal'){u=t/EVE_SPECIALS.seal.dur;doSeal(EVE_SPECIALS.seal);}
    else if(act==='repulsion'){
      var R=EVE_SPECIALS.repulsion,rt=E.repulsionSphere.tune.alpha,k;u=t/R.dur;direct=true;
      if(u<R.a0){
        k=clamp01(u/R.a0);want=rt*smooth(k*2.2);rx*=1-0.14*k;ry*=1-0.14*k;
        if(beat)gather(pos.x,pos.y+0.82,pos.z+0.2,0.8);
      }else{
        k=(u-R.a0)/(R.a1-R.a0);var ex=easeOut(k),r0=rx*0.86,r1=ry*0.86;burst=1;
        rx=r0+(R.reach-r0)*ex;ry=r1+(R.reach*0.78-r1)*ex;
        want=k<0.55?rt:rt*Math.max(0,1-(k-0.55)/0.60);
      }
      if(crossed(R.a0)){
        floorRing(pos.x,pos.z,R.reach*1.3,0.30,0.85);
        pop(RING,pos.x,pos.y+0.82,pos.z,0.6,R.reach*1.2,0.26,0.60);
        spray(SPARK,10,pos.x,pos.y+0.82,pos.z+0.2,0,3.14,5.0,0.30,0.15,0.8,0);
      }
    }
    else if(act==='rain'){u=t/(ult[ph+'Dur']||1);backWant=doRain(ph)*E.rainOfRevenge.tune.backdrop;rainy=1;}
    else if(act==='scales'){u=t/(ult[ph+'Dur']||1);backWant=doScales(ph)*E.scalesOfJudgment.tune.backdrop;}
    else if(act==='entrance'){u=t/EVE_MOVEMENT.entrance.duration;want=Math.max(want,doEntrance(t));}
    else u=0;
    prevU=act?u:-1;

    /* esfera */
    sphA=direct?want:sphA+(want-sphA)*(1-Math.exp(-dt*(want>sphA?18:11)));
    if(sphA<0.01&&want===0)sphA=0;
    hitAge+=dt;sphere.visible=sphA>0;
    if(sphere.visible){
      sphere.position.set(pos.x,pos.y+0.82,pos.z);sphere.scale.set(rx,ry,rx);
      uSph.uA.value=sphA*gain;uSph.uBurst.value=burst;uSph.uHitAge.value=hitAge;
    }
    /* cenário azul */
    backA+=(backWant-backA)*(1-Math.exp(-dt*9));if(backA<0.01&&backWant===0)backA=0;
    back.visible=backA>0;
    if(back.visible){
      back.position.set((pos.x+foe.x)*0.5,uFoot.value+3.2,pos.z+E.rainOfRevenge.tune.backdropZ);back.scale.set(10,5,1);
      uBack.uA.value=Math.min(0.75,backA);if(act)uBack.uRain.value=rainy;
    }
    /* balança */
    if(act!=='scales'||ph!=='cine')scaA=Math.max(0,scaA-dt*6);
    balance.visible=scaA>0.004;uSca.uA.value=scaA*Math.min(1,gain);

    drawTrail(0);drawTrail(1);drawDash(dt,act==='dash');drawPrison(dt);

    var i,p,q;
    for(i=0;i<ghosts.length;i++){
      var g=ghosts[i];if(g.mode!==1)continue;
      g.age+=dt;q=g.age/g.life;if(q>=1){hideGhost(g);continue;}
      placeGhost(g,g.vx*g.age,0.05*q*q,0,0,1,g.al*(1-q*q),Math.max(0,q-0.25)*1.2);
    }
    for(i=0;i<spikes.length;i++){
      p=spikes[i];if(!p.on)continue;p.age+=dt;q=p.age/p.life;if(q>=1){p.on=false;continue;}
      var sc=p.s*easeOut(q*4),fd=1-smooth((q-0.6)/0.4);
      crystal(p.x,p.y,p.z,sc*0.36,sc,sc*0.36,p.sd*6,p.rz,fd,smooth((q-0.4)/0.5),p.sd,0.5);
    }
    for(i=0;i<pops.length;i++){
      p=pops[i];if(!p.on)continue;p.age+=dt;q=p.age/p.life;if(q>=1){p.on=false;continue;}
      var z=p.s0+(p.s1-p.s0)*easeOut(q);p.x+=p.vx*dt;
      quad(p.kind,p.x,p.y,p.z,z*p.ax,z*p.ay,p.rot,p.flat,q,p.al,p.sd);
    }

    /* Revenge Memory */
    pulse=Math.max(0,pulse-dt*2.6);
    var rage=clamp01(+st.rage||0),rt2=Math.min(1,rage*(0.88+0.12*Math.sin(time*5))+pulse*0.6);
    uRage.value+=(rt2-uRage.value)*(1-Math.exp(-dt*8));
    uW.value=E.revengeMemory.tune.outline+E.revengeMemory.tune.outlineRage*uRage.value;
    if(beat&&rage>0.35&&!st.hidden&&Math.random()<rage*0.22)
      emit(DROP,pos.x+rnd(-0.28,0.28),pos.y+rnd(0.1,0.9),pos.z+0.15,0,rnd(0.5,1.1),0,0.5,0.05,0.8,-0.4);
    for(i=0;i<lines.length;i++){
      var l=lines[i];l.mesh.visible=!st.hidden&&shown(l.src);
      if(!l.mesh.visible)continue;
      if(l.src.isSkinnedMesh)l.mesh.material.side=l.src.matrixWorld.determinant()<0?T.FrontSide:T.BackSide;
      else{l.mesh.matrix.copy(l.src.matrixWorld);l.mesh.matrixWorldNeedsUpdate=true;}
    }

    /* envio para a GPU só do que está em uso */
    quads.count=qn;quads.visible=qn>0;if(qn){quads.instanceMatrix.needsUpdate=true;qFx.needsUpdate=true;}
    crystals.count=cn;crystals.visible=cn>0;if(cn){crystals.instanceMatrix.needsUpdate=true;cFx.needsUpdate=true;}
    var any=false;for(i=0;i<RN;i++)any=any||rOn[i];
    ribbons.visible=any;if(any){raPos.needsUpdate=true;raDat.needsUpdate=true;}
    if(pDirty){paPos.needsUpdate=paVel.needsUpdate=paInf.needsUpdate=paLook.needsUpdate=true;pDirty=false;}
    points.visible=time<pUntil;
  }

  /* ---- eventos confirmados pelo jogo ---- */
  function impact(name,p){
    var x=p?p.x:foe.x-dir*0.15,y=p&&p.y!=null?p.y:foe.y+foeH*(name==='low'?0.15:0.58),z=(p&&p.z!=null?p.z:foe.z)+0.16,a=ang(),i;
    var b=E.basics.tune[name];
    if(b){
      pop(BURST,x,y,z,b.burst*0.35,b.burst,0.13+b.burst*0.14,0.95);
      if(name==='med')pop(BURST,x+dir*0.06,y,z+0.02,0.10,0.34,0.14,0.85);
      if(b.ring)pop(RING,x,y,z,b.ring*0.3,b.ring,0.24,0.75,name==='heavy'?{ax:0.6}:null);
      if(name==='heavy'||name==='low')floorRing(x,foe.z,name==='heavy'?0.9:0.55,0.28,0.65);
      spray(SPARK,b.sparks,x,y,z,a,name==='low'?0.5:0.95,2.4+b.burst*3.2,0.28,0.10+b.burst*0.10,0.8,3);
      if(b.shards)spray(SHARD,b.shards,x,y,z,a,1.1,2.4,0.42,0.08,0.6,7);
    }else if(name==='grab'){
      pop(BURST,x,y,z,0.20,0.62,0.22,0.95);pop(RING,x,y,z,0.2,0.85,0.28,0.8,{ax:0.65});
      floorRing(x,foe.z,0.8,0.3,0.6);
      spray(SPARK,10,x,y,z,a,0.8,4.4,0.32,0.16,0.8,2);spray(DROP,5,x,y,z,a,1.2,2.4,0.4,0.08,0.7,4);
    }else if(name==='cannon'){
      pop(BURST,x,y,z,0.22,0.62,0.22,0.95);pop(RING,x,y,z,0.2,0.80,0.28,0.85,{ax:0.7});
      for(i=0;i<(low?3:5);i++)spike(x+rnd(-0.10,0.10),y+rnd(-0.18,0.18),z,-dir*(0.5+i*0.45),rnd(0.18,0.30),0.42);
      spray(SHARD,8,x,y,z,a,1.2,3.4,0.48,0.11,0.6,7);spray(SPARK,8,x,y,z,a,1.0,4.2,0.32,0.16,0.8,2);
    }else if(name==='repulsion'){
      pop(RING,x,y,z,0.2,0.75,0.24,0.8,{ax:0.5});pop(BURST,x,y,z,0.12,0.40,0.16,0.8);
      spray(SPARK,9,x,y,z,a,0.8,4.4,0.32,0.15,0.9,2);
    }else if(name==='seal'){
      seal.fly=false;seal.age=0;
      pop(RING,foe.x,foe.y+foeH*0.5,foe.z+0.1,0.95,0.45,0.18,0.8);floorRing(foe.x,foe.z,0.75,0.3,0.7);
      spray(SPARK,7,foe.x,foe.y+foeH*0.5,foe.z+0.3,0,3.14,2.0,0.28,0.13,0.9,0);
    }else if(name==='scales')payBack();
  }
  function blockHit(p){
    var x=p?p.x:pos.x+dir*0.7,y=p&&p.y!=null?p.y:pos.y+1.0,z=p&&p.z!=null?p.z:pos.z,d=E.defense.tune;
    uSph.uHit.value.set((x-pos.x)/d.rx,(y-pos.y-0.82)/d.ry,(z-pos.z)/d.rx+0.25).normalize();
    hitAge=0;
    pop(RING,x,y,z+0.12,0.12,0.42,0.22,0.75,{ax:0.55});
    spray(SPARK,5,x,y,z+0.12,ang(),1.1,2.2,0.24,0.12,0.9,0);
  }
  function hurt(){
    pulse=1;
    for(var i=0;i<(low?3:5);i++)gather(pos.x,pos.y+0.9,pos.z+0.2,0.55);
  }
  function reset(){
    time=0;uTime.value=0;frame=0;cur=null;prevU=-1;prevT=0;pUntil=-1;sphA=0;backA=0;scaA=0;paid=false;pulse=0;hitAge=9;
    seal.fly=false;seal.age=-1;dash.on=false;dash.k=0;grab.gone=grab.back=grab.hid=false;uRage.value=0;
    var i;for(i=0;i<PN;i++)pInf[i*4+1]=0;paInf.needsUpdate=true;
    pops.forEach(function(p){p.on=false;});spikes.forEach(function(p){p.on=false;});
    trails.forEach(function(h){h.n=0;});for(i=0;i<RN;i++)dropRibbon(i);
    ghosts.forEach(hideGhost);lines.forEach(function(l){l.mesh.visible=false;});
    points.visible=quads.visible=crystals.visible=ribbons.visible=sphere.visible=back.visible=balance.visible=false;
  }
  function dispose(){
    reset();if(group.parent)group.parent.remove(group);
    trash.forEach(function(x){x.dispose();});trash.length=0;
    if(quads.dispose)quads.dispose();if(crystals.dispose)crystals.dispose();
    ghosts.forEach(function(g){g.skels.forEach(function(r){if(r.to.dispose)r.to.dispose();});});
    dressed.forEach(function(r){
      if(r.hc)r.m.onBeforeCompile=r.c;else delete r.m.onBeforeCompile;
      if(r.hk)r.m.customProgramCacheKey=r.k;else delete r.m.customProgramCacheKey;
      r.m.needsUpdate=true;
    });
    dressed.length=0;ghosts.length=0;lines.length=0;
    api2.update=api2.impact=api2.blockHit=api2.hurt=api2.freeSeal=api2.reset=api2.dispose=api2.warm=function(){};
  }
  var api2={ok:true,update:update,impact:impact,blockHit:blockHit,hurt:hurt,freeSeal:breakSeal,reset:reset,dispose:dispose,
    setIntensity:function(v){gain=Math.max(0,+v||0);uGain.value=gain;},
    warm:function(renderer,camera){if(renderer&&renderer.compile&&camera)renderer.compile(scene,camera);}};
  return api2;
}
/* Se algo faltar na montagem, a luta segue sem os efeitos e o motivo
 * aparece no console e em fx.error. */
function createEveFx(o){
  try{return buildEveFx(o||{});}
  catch(e){
    if(global.console&&console.warn)console.warn('[Eve FX] efeitos desligados:',e);
    var n=function(){};
    return{ok:false,error:e,update:n,impact:n,blockHit:n,hurt:n,freeSeal:n,reset:n,dispose:n,setIntensity:n,warm:n};
  }
}
/* Não enumerável: quem percorre EVE_EFFECTS vê as mesmas 11 entradas. */
Object.defineProperty(EVE_EFFECTS,'create',{value:createEveFx});

var api={GUARD_E:GUARD_E,EVE_MOVEMENT:EVE_MOVEMENT,EVE_BASICS:EVE_BASICS,EVE_SPECIALS:EVE_SPECIALS,EVE_ULTIMATE_RAIN:EVE_ULTIMATE_RAIN,EVE_ULTIMATE_SCALES:EVE_ULTIMATE_SCALES,EVE_EFFECTS:EVE_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.EveAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
