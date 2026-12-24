/* Gods X Gods: Eternal War — Hórus: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (teste-jogavel-reed-e-killios/index.html)
 * em 22/12/2026. NÃO inventa golpe, dano, alcance ou tempo: os keyframes,
 * durações, janelas ativas, alcances, empurrões, reações, cooldowns e
 * valores abaixo são os que já estão no jogo.
 * Hórus: 1,75 m, 1.000 HP, velocidade 2,0x (dobro dos outros), deus da
 * luz (panteão egípcio), filho de Osíris e herdeiro do sol, sem arma,
 * sem falcão nos básicos. Cor dele: dourado egípcio vivo (0xffb400),
 * dourado claro (0xffe08a) no núcleo/brilho, dash também dourado.
 * Energia dele é solar dourada etérea em chamas — sol, raio de sol,
 * olho de Hórus e imagens residuais douradas da velocidade dele.
 * ENTRADA (incluída como Pedro pediu na Eve): ele desce num raio de sol
 * dourado em 3,4 s — nasce alto (y 1,7) dentro do raio, desce suave
 * (começa a descer aos 0,15 s, descida de 1,75 s), faíscas douradas
 * subindo ao redor, voz aprovada "The sun rises again! And so do I!"
 * (3,0 s) toca aos 0,25 s, assume a guarda aos 3,15 s. Entrada pulável
 * como as outras, outro lutador invisível até a vez dele. Não mudar
 * tempo nem coreografia: a voz já está sincronizada com isso.
 * Básicos sem falcão: soco rápido, cotovelada giratória, pesado com ki
 * blasts dourados de uma mão (projétil), varredura, chute diagonal
 * descendo no ar e chute alto giratório. Agarrão Illegal Knee (2,27 s,
 * clipe do FBX baixado por Pedro): segura pela gola, joelhada no
 * estômago aos 0,93 s (40 de dano) e empurra com ki blast dourado aos
 * 1,25 s (35 de dano, total 75). Dash (1,55 m em 0,19 s): raios de luz
 * dourada com imagens residuais dele, sem assobio.
 * Especiais: Eternal Sun (rajada de energia dourada etérea em chamas
 * direto no oponente, beamLen 4,6, beamR 0,44, 115 de dano), Golden
 * Extinction (disparo direto e colossal da mesma energia, beamLen 5,6,
 * beamR 0,70, 140 de dano, SEM desintegrar o oponente) e Solar
 * Explosion (expande a própria mana em chamas douradas etéreas ao
 * redor do corpo, reach 2,2 = 1/3 do cenário, 85 de dano, empurrão
 * forte).
 * Ultimates: Eye of Horus: Total Extinction (2 barras, 260 de dano;
 * olho gigante abre no centro da cena entre o Hórus e o oponente e
 * dispara um raio dourado da pupila direto no peito dele, halo radial,
 * pode tomar todo o cenário, sem quadro/PNG fora do centro) e Supreme
 * Eternal Sun (segundo ultimate, 3 barras, 299 de dano; sol dourado
 * gigante cai na arena explodindo em chamas douradas etéreas).
 * Passiva Eternal Sun: regenera vida aos poucos (no código: +2,5 HP/s
 * enquanto estiver abaixo do máximo, faíscas douradas discretas) e não
 * cai de golpe fraco (descrição aprovada; não mexer na fórmula).
 * Clipes Mixamo reaproveitados do Hórus (mixamoSel): idle, walk,
 * walkback, run, jump, block, hit, ko, atkLight, atkMed, atkHeavy,
 * atkLow, atkAir, kick, grab (Illegal Knee), eternalSun,
 * goldenExtinction, solarExplosion, eyeUlt, supremeUlt, entrance,
 * victory. As poses abaixo são o fallback se os clipes não carregarem.
 * Guarda parada aprovada: leve e rápida, punhos altos, base pronta pra
 * sair no dobro da velocidade.
 *
 * CAMADA VISUAL (só aparência, nada aqui decide acerto, dano ou empurrão):
 *  - HORUS_EFFECTS.criar({...}) devolve o desenhista dos efeitos (Three.js).
 *  - HORUS_MOVEMENT.peso(pose, estado, tempo, forca) soma respiro e peso
 *    na pose de fallback já amostrada. Chamar uma vez por frame, depois
 *    do sampleKeys.
 *  - As duas funções ficam penduradas nos objetos que já existiam, sem
 *    aparecer em for...in, então as exportações são as mesmas.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}

/* Peso nas poses de fallback: as chaves aprovadas ficam onde estavam. Entram
 * só duas chaves na recuperação: o golpe fica estendido até o fim da janela
 * ativa e o corpo assenta de leve ao voltar. PESO = 0 devolve as poses antigas. */
var PESO=1;
function comPeso(keys,a1){
  if(!PESO||keys.length<3)return keys;
  var f=keys.length-1,golpe=keys[f-1],antes=keys[f-2],fim=keys[f];
  var uh=Math.max(a1,golpe[0]+0.06);
  if(uh>0.92)return keys;
  var us=uh+(1-uh)*0.68,segura=blankPose(),assenta=blankPose();
  POSE_KEYS.forEach(function(k){
    segura[k]=golpe[1][k]+(golpe[1][k]-antes[1][k])*0.04*PESO;
    assenta[k]=fim[1][k]+(fim[1][k]-golpe[1][k])*0.06*PESO;
    if(k.indexOf('knee')===0||k.indexOf('fore')===0){segura[k]=Math.max(0,segura[k]);assenta[k]=Math.max(0,assenta[k]);}
  });
  return keys.slice(0,f).concat([[uh,segura],[us,assenta],fim]);
}
/* estado: idle, walk, walkback, run, jump, block, hit.
 * forca: 0 a 1 (no jump, velocidade vertical de -1 a 1; em block e hit, 1 no
 * contato caindo até 0). */
function pesoDoCorpo(p,estado,t,forca){
  var v=forca==null?1:forca,s;
  if(estado==='idle'){
    s=Math.sin(t*2.7);
    p.spinePitch+=0.014*s*v;p.headPitch-=0.010*s*v;p.hipsY+=0.005*s*v;
    p.armPL+=0.018*s*v;p.armPR+=0.015*Math.sin(t*2.7-0.5)*v;
  }else if(estado==='walk'||estado==='walkback'){
    s=Math.sin(t*6.2);
    p.hipsY-=0.018*Math.abs(s)*v;p.spineYaw+=0.030*s*v;p.spinePitch+=(estado==='walk'?0.025:-0.020)*v;
  }else if(estado==='run'){
    s=Math.sin(t*12.4);
    p.hipsY-=0.028*Math.abs(s)*v;p.spineYaw+=0.050*s*v;p.spinePitch+=0.10*v;p.headPitch-=0.06*v;
  }else if(estado==='jump'){
    p.kneeL+=0.16*Math.max(0,v);p.kneeR+=0.20*Math.max(0,v);p.spinePitch-=0.05*v;
  }else if(estado==='block'){
    p.hipsY-=0.035*v;p.spinePitch-=0.05*v;p.foreL+=0.06*v;p.foreR+=0.06*v;
  }else if(estado==='hit'){
    p.spinePitch-=0.16*v;p.headPitch-=0.12*v;p.hipsY-=0.030*v;p.spineYaw+=0.08*v;
  }
  return p;
}
function pendurar(obj,nome,fn){Object.defineProperty(obj,nome,{value:fn,enumerable:false,configurable:true,writable:true});}

var GUARD_H = { hipsY: -0.11, hipsYaw: 0.14, armPL: 0.85, armPR: 0.62, foreL: 1.30, foreR: 1.48, abdL: -0.26, abdR: -0.30, armYawL: 0.18, armYawR: -0.18, thighL: 0.46, thighR: -0.36, kneeL: 0.48, kneeR: 0.34, toeL: 0.05, toeR: 0.24, spinePitch: 0.09, spineYaw: 0.24, headPitch: 0.0 };
var HORUS_MOVEMENT={height:1.75,hp:1000,speedMultiplier:2.0,color:0xffb400,colorLight:0xffe08a,colorDash:0xffb400,weapon:null,dash:{distance:1.55,duration:0.19,visual:'raios de luz dourada com imagens residuais dele ficando para trás, sem assobio'},grab:{label:'Illegal Knee',duration:2.27,damageTotal:75,damageSteps:[{at:0.93,dmg:40},{at:1.25,dmg:35}],visual:'segura pela gola, joelhada no estômago e empurra com ki blast dourado jogando o oponente para trás',clip:'grab'},passive:{name:'Eternal Sun',regenPerSecond:2.5,visual:'regenera vida aos poucos com faíscas douradas discretas subindo pelo corpo e não cai de golpe fraco; sem mudar a fórmula'},entrance:{duration:3.4,voiceAt:0.25,guardAt:3.15,startY:1.7,descendStart:0.15,descendDur:1.75,visual:'desce num raio de sol dourado: nasce alto dentro do raio de luz, desce suave com faíscas douradas subindo ao redor e assume a guarda no chão',clip:'entrance'},clips:{idle:'idle',walk:'walk',walkback:'walkback',run:'run',jump:'jump',block:'block',hit:'hit',ko:'ko',atkLight:'atkLight',atkMed:'atkMed',atkHeavy:'atkHeavy',atkLow:'atkLow',atkAir:'atkAir',kick:'kick',grab:'grab',eternalSun:'eternalSun',goldenExtinction:'goldenExtinction',solarExplosion:'solarExplosion',eyeUlt:'eyeUlt',supremeUlt:'supremeUlt',entrance:'entrance',victory:'victory'}};
pendurar(HORUS_MOVEMENT,'peso',pesoDoCorpo);
var HORUS_BASICS = {
  light: { label: 'soco rápido', dur: 0.26, a0: 0.36, a1: 0.62, reach: 1.00, push: 1.6, react: 0.17, lunge: 0.7, power: 0.55, h: 'mid', anchor: 'handL', trailW: 0.085,
    keys: comPeso(expandKeys([[0, GUARD_H], [0.5, { armPL: 1.58, foreL: 0.04, abdL: 0.28, spineYaw: -0.30, hipsYaw: -0.16, thighL: 0.56, kneeL: 0.50, thighR: -0.44, kneeR: 0.34, hipsY: -0.13 }], [1, GUARD_H]]), 0.62) },
  med: { label: 'cotovelada giratória', dur: 0.38, a0: 0.42, a1: 0.66, reach: 1.08, push: 3.0, react: 0.26, lunge: 1.0, power: 0.82, h: 'mid', anchor: 'handR', trailW: 0.10,
    keys: comPeso(expandKeys([[0, GUARD_H], [0.34, { armPR: 0.20, foreR: 1.05, spineYaw: 0.40, hipsYaw: 0.22 }], [0.56, { armPR: 1.62, foreR: 0.03, abdR: 0.30, spineYaw: -0.36, hipsYaw: -0.34, spinePitch: 0.16, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.32, hipsY: -0.14 }], [1, GUARD_H]]), 0.66) },
  heavy: { label: 'ki blast dourado', dur: 0.58, a0: 0.42, a1: 0.70, reach: 0.95, push: 4.8, react: 0.37, lunge: 0.2, power: 1.0, h: 'mid', anchor: 'handR', trailW: 0.12, spawnU: 0.50,
    proj: { speed: 7.2, vy: 0, y: 1.18, size: 1.0, ki: true },
    keys: comPeso(expandKeys([[0, GUARD_H], [0.36, { armPR: -0.55, foreR: 0.55, armPL: 0.55, foreL: 1.10, spineYaw: 0.34, hipsYaw: 0.18, hipsY: -0.08 }], [0.58, { armPR: 1.52, foreR: 0.05, abdR: 0.10, spineYaw: -0.28, hipsYaw: -0.14, spinePitch: 0.14, thighL: 0.58, kneeL: 0.52, thighR: -0.46, kneeR: 0.30, hipsY: -0.13 }], [1, GUARD_H]]), 0.70) },
  low: { label: 'varredura', dur: 0.42, a0: 0.42, a1: 0.66, reach: 1.18, push: 2.6, react: 0.27, lunge: 0.5, power: 0.68, h: 'low', anchor: 'footR', trailW: 0.095,
    keys: comPeso(expandKeys([[0, GUARD_H], [0.34, { hipsY: -0.30, thighL: 0.70, kneeL: 1.05, thighR: 0.55, kneeR: 0.80, spinePitch: 0.30 }], [0.56, { hipsY: -0.32, thighR: 1.05, kneeR: 0.10, toeR: 0.28, thighL: 0.80, kneeL: 1.10, hipsYaw: -0.34, spineYaw: -0.32, spinePitch: 0.36 }], [1, GUARD_H]]), 0.66) },
  air: { label: 'chute diagonal descendo', dur: 0.36, a0: 0.34, a1: 0.70, reach: 1.08, push: 3.2, react: 0.29, lunge: 0, power: 0.85, h: 'air', anchor: 'footR', trailW: 0.105,
    keys: comPeso(expandKeys([[0, { thighR: 0.35, kneeR: 0.65, thighL: -0.20, kneeL: 0.45, armPL: 0.50, armPR: 0.50, foreL: 0.60, foreR: 0.60, spinePitch: 0.04 }], [0.52, { thighR: 1.30, kneeR: 0.10, toeR: 0.34, thighL: -0.38, kneeL: 0.55, spinePitch: 0.20, armPL: 0.75, armPR: 0.75, hipsY: -0.02 }], [1, { thighR: 0.55, kneeR: 0.70, thighL: -0.22, kneeL: 0.50, spinePitch: 0.10 }]]), 0.70) },
  kick: { label: 'chute alto giratório', dur: 0.44, a0: 0.44, a1: 0.66, reach: 1.26, push: 3.6, react: 0.29, lunge: 0.7, power: 0.80, h: 'mid', anchor: 'footR', trailW: 0.10,
    keys: comPeso(expandKeys([[0, GUARD_H], [0.36, { thighR: 0.55, kneeR: 1.20, hipsYaw: 0.26, spineYaw: 0.24, armPL: 0.45, armPR: 0.45 }], [0.58, { thighR: 1.22, kneeR: 0.10, toeR: 0.30, hipsYaw: -0.42, spineYaw: -0.34, spinePitch: -0.08, armPL: 0.65, armPR: -0.30, hipsY: -0.04 }], [1, GUARD_H]]), 0.66) }
};
HORUS_BASICS.light.dmg=30;HORUS_BASICS.med.dmg=55;HORUS_BASICS.heavy.dmg=90;HORUS_BASICS.kick.dmg=50;HORUS_BASICS.low.dmg=45;HORUS_BASICS.air.dmg=65;
var HORUS_SPECIALS = {
  eternal: { label: 'Eternal Sun', type: 'beam', solarFlame: true, dur: 1.0, a0: 0.50, a1: 0.80, spawnU: 0.50, cd: 0.9, push: 5.0, react: 0.42, power: 1.0, beamLen: 4.6, beamR: 0.44, beamColor: 0xffb400, beamCore: 0xfff36b, anchor: 'handR', trailW: 0.14,
    keys: comPeso(expandKeys([[0, GUARD_H], [0.38, { armPR: -0.70, foreR: 0.45, armPL: 0.55, foreL: 1.05, spineYaw: 0.36, hipsYaw: 0.20, spinePitch: -0.10, hipsY: -0.07 }], [0.60, { armPR: 1.52, foreR: 0.05, abdR: 0.12, spineYaw: -0.30, hipsYaw: -0.16, spinePitch: 0.18, thighL: 0.60, kneeL: 0.54, thighR: -0.48, kneeR: 0.32, hipsY: -0.14 }], [1, GUARD_H]]), 0.80) },
  extinction: { label: 'Golden Extinction', type: 'beam', solarFlame: true, dur: 1.25, a0: 0.55, a1: 0.85, spawnU: 0.55, cd: 1.2, push: 6.4, react: 0.48, power: 1.0, beamLen: 5.6, beamR: 0.70, beamColor: 0xffa200, beamCore: 0xfff36b, anchor: 'handR', trailW: 0.17,
    keys: comPeso(expandKeys([[0, GUARD_H], [0.42, { armPL: -0.70, armPR: -0.70, foreL: 0.45, foreR: 0.45, spinePitch: -0.12, hipsY: -0.05 }], [0.64, { armPL: 1.45, armPR: 1.45, foreL: 0.06, foreR: 0.06, abdL: -0.16, abdR: -0.16, spinePitch: 0.24, thighL: 0.64, kneeL: 0.56, thighR: -0.52, kneeR: 0.30, hipsY: -0.15 }], [1, GUARD_H]]), 0.85) },
  solar: { label: 'Solar Explosion', type: 'repulse', solar: true, dur: 0.95, a0: 0.42, a1: 0.72, spawnU: 0.46, cd: 1.1, push: 8.8, react: 0.44, power: 0.95, reach: 2.2, anchor: 'handL', trailW: 0.10,
    keys: comPeso(expandKeys([[0, GUARD_H], [0.36, { armPL: 0.55, armPR: 0.55, foreL: 1.65, foreR: 1.65, abdL: -0.40, abdR: -0.40, spinePitch: 0.18, hipsY: -0.15 }], [0.58, { armPL: 1.05, armPR: 1.05, foreL: 0.35, foreR: 0.35, abdL: 0.55, abdR: 0.55, spinePitch: -0.06, headPitch: -0.08, hipsY: -0.07 }], [1, GUARD_H]]), 0.72) }
};
HORUS_SPECIALS.eternal.dmg=115;HORUS_SPECIALS.extinction.dmg=140;HORUS_SPECIALS.solar.dmg=85;
var HORUS_ULTIMATE_EYE = {
  id: 'eyeHorus', label: 'Eye of Horus: Total Extinction',
  dashDur: 0.38, cineDur: 2.4, recoverDur: 0.9, cd: 6,
  dashSpeed: 6.4, reach: 0.95, power: 1.0, anchor: 'handR', trailW: 0.12,
  dashKeys: expandKeys([[0, GUARD_H], [0.6, { armPR: -0.85, foreR: 0.40, spinePitch: 0.22, thighL: 0.70, kneeL: 0.60 }], [1, GUARD_H]]),
  cineKeys: comPeso(expandKeys([[0, GUARD_H], [0.45, { armPR: 1.85, foreR: 0.15, armPL: 0.85, foreL: 0.45, spinePitch: -0.16, headPitch: -0.12 }], [1, GUARD_H]]), 0.82),
  recoverKeys: expandKeys([[0, GUARD_H], [1, GUARD_H]])
};
HORUS_ULTIMATE_EYE.dmg=260;
var HORUS_ULTIMATE_SUPREME = {
  id: 'supremeSun', label: 'Supreme Eternal Sun',
  dashDur: 0.01, cineDur: 3.0, recoverDur: 0.8, cd: 8,
  dashSpeed: 0, reach: 0, power: 1.0, anchor: 'handR', trailW: 0.12,
  dashKeys: expandKeys([[0, GUARD_H], [1, GUARD_H]]),
  cineKeys: comPeso(expandKeys([[0, GUARD_H], [0.4, { armPL: 1.85, armPR: 1.85, foreL: 0.15, foreR: 0.15, spinePitch: -0.18, headPitch: -0.14 }], [1, GUARD_H]]), 0.70),
  recoverKeys: expandKeys([[0, GUARD_H], [1, GUARD_H]])
};
HORUS_ULTIMATE_SUPREME.dmg=299;
var HORUS_GRAB_KEYS = expandKeys([
  [0, GUARD_H],
  [0.16, { armPL: 1.50, foreL: 0.06, abdL: -0.10, armPR: 1.42, foreR: 0.10, abdR: -0.12, spinePitch: 0.22, thighL: 0.64, kneeL: 0.52, thighR: -0.50, kneeR: 0.38, hipsY: -0.13 }],
  [0.30, { armPL: 1.02, foreL: 1.05, armPR: 0.95, foreR: 1.10, spinePitch: 0.10, thighL: 0.42, kneeL: 0.46, thighR: -0.60, kneeR: 0.40, hipsY: -0.14 }],
  [0.41, { armPL: 1.00, foreL: 1.10, armPR: 0.92, foreR: 1.12, spinePitch: 0.26, thighL: 0.55, kneeL: 0.55, thighR: 1.25, kneeR: 1.95, toeR: 0.45, hipsY: -0.10 }],
  [0.55, { armPL: 0.85, foreL: 0.70, armPR: 1.52, foreR: 0.05, abdR: 0.10, spinePitch: 0.16, thighL: 0.55, kneeL: 0.52, thighR: -0.42, kneeR: 0.36, hipsY: -0.12 }],
  [1, GUARD_H]
]);
var HORUS_GRAB_WHIFF_KEYS = expandKeys([
  [0, GUARD_H],
  [0.30, { armPL: 1.52, foreL: 0.05, abdL: -0.08, armPR: 1.44, foreR: 0.08, abdR: -0.10, spinePitch: 0.30, thighL: 0.72, kneeL: 0.55, thighR: -0.55, kneeR: 0.40, hipsY: -0.13 }],
  [0.58, { armPL: 0.72, foreL: 0.30, armPR: 0.65, foreR: 0.35, spinePitch: 0.42, thighL: 0.78, kneeL: 0.68, thighR: -0.42, kneeR: 0.46, hipsY: -0.18 }],
  [1, GUARD_H]
]);
var HORUS_EFFECTS={
 basics:{visual:'energia solar dourada etérea nos punhos e pés, rastro dourado rápido e legível, impacto de faíscas douradas proporcional ao peso; pesado dispara ki blast dourado de uma mão, esfera de chamas douradas com línguas de fogo viajando até o oponente'},
 dash:{visual:'raios de luz dourada saindo do corpo com imagens residuais douradas dele ficando para trás, leitura clara do dobro de velocidade, sem assobio'},
 grab:{visual:'mão na gola do oponente, joelhada no estômago com clarão dourado no impacto e empurrão final com ki blast dourado jogando ele para trás'},
 entrance:{visual:'raio de sol dourado vertical descendo do céu com ele dentro, faíscas douradas subindo ao redor, clarão dourado no chão ao pousar e guarda assumida no fim do raio'},
 eternalSun:{visual:'rajada de energia dourada etérea em chamas saindo da mão dele direto no oponente, núcleo amarelo claro, línguas de chama dourada ao redor do feixe e impacto de chamas douradas'},
 goldenExtinction:{visual:'disparo direto e colossal da mesma energia dourada etérea em chamas, feixe bem mais largo e pesado que o Eternal Sun, impacto colossal sem desintegrar o oponente'},
 solarExplosion:{visual:'mana dele expandindo em esfera de chamas douradas etéreas ao redor do corpo cobrindo 1/3 do cenário, onda de calor e faíscas douradas empurrando o oponente para longe'},
 eyeOfHorus:{visual:'olho gigante dourado abrindo no centro da cena entre ele e o oponente, halo radial de luz dourada, raio de energia dourada etérea em chamas saindo da pupila direto no peito do oponente, sem quadro fora do centro'},
 supremeEternalSun:{visual:'sol dourado gigante de chamas etéreas caindo do céu na arena e explodindo em chamas douradas poderosas, onda de calor e faíscas douradas pelo cenário'},
 eternalSunPassive:{visual:'faíscas douradas discretas subindo pelo corpo dele enquanto regenera, brilho solar leve e constante, leitura clara de que a vida está voltando aos poucos'}
};

/* ===================== DESENHO DOS EFEITOS (Three.js) =====================
 * Cada efeito é um quadrado de 2 triângulos com chama calculada no shader,
 * reaproveitado de um pool fixo. Faíscas: um único desenho. Rastro: uma fita.
 * A chama tem corpo opaco e borda âmbar escura, para destacar em cenário claro
 * sem lavar e sem borda branca. */
var DISCO=0.55; /* raio do disco do sol dentro do quadrado (0 a 1) */
var VERT='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
var CABECA=[
'varying vec2 vUv;uniform sampler2D uN;uniform float uT,uA,uS,uB;uniform vec3 uCor,uNuc;',
'const vec3 SOMBRA=vec3(.47,.21,.0);const vec3 CLARO=vec3(1.,.878,.541);',
'vec3 rampa(float h){vec3 c=mix(SOMBRA,uCor,smoothstep(.02,.36,h));c=mix(c,CLARO,smoothstep(.50,.80,h));return mix(c,uNuc,smoothstep(.82,1.,h));}',
'void sai(vec3 c,float a,float g){a=clamp(a*uA*uB,0.,1.);gl_FragColor=vec4(c*a,a*(1.-g));}',
''].join('\n');
var FRAG={
/* feixe de chamas: núcleo claro, línguas nas bordas, anéis de calor viajando */
FAIXA:[
'uniform float uLin,uFrente,uFina,uAneis;',
'void main(){',
' float x=vUv.x,s=vUv.y*2.-1.,y=abs(s);',
' float n=texture2D(uN,vec2(x*uLin*.22-uT*1.9,s*.30+uS)).r;',
' float m=texture2D(uN,vec2(x*uLin*.55-uT*3.1,s*.55-uS)).g;',
' float o=smoothstep(.70,1.,1.-abs(fract(x*uAneis-uT*2.2)*2.-1.));',
' float b=smoothstep(0.,.14,x);',
' float f=clamp((uFrente-x)*uLin*2.,0.,1.);',
' float r=min(.97,mix(.26,.50,b)+(n-.5)*.44*b+(m-.5)*.20+o*.10)*sqrt(f)*uFina;',
' float h=1.-y/max(r,.001);',
' float c=clamp(h*1.2+(m-.5)*.40+o*.22,0.,1.);',
' sai(rampa(c),smoothstep(0.,.10,h)*step(.002,f),.16*(1.-c));',
'}'].join('\n'),
/* esfera solar: superfície granulada, volume e coroa de línguas de fogo */
SOL:[
'uniform float uCauda,uAsp,uDisco;',
'void main(){',
' vec2 p=vUv*2.-1.;',
' vec2 q=vec2((p.x-uCauda*.5)*uAsp+1e-4,p.y);',
' q.x*=mix(1.,.38,uCauda*step(q.x,0.));',
' float r=length(q),a=atan(q.y,q.x)/6.2832;',
' float n=texture2D(uN,vec2(a*2.+uS,r*.55-uT*.9)).r;',
' float m=texture2D(uN,vec2(a*4.-uT*.2,r*.9-uT*1.7)).g;',
' float R=uDisco+.03+.26*n+.16*m;',
' float h=1.-r/R;',
' float k=clamp(r/uDisco,0.,1.);',
' float g=texture2D(uN,q*.45/(.35+sqrt(1.-k*k))+vec2(uT*.06,uS)).b;',
' float d=1.-smoothstep(uDisco-.06,uDisco,r);',
' float c=mix(clamp(h*1.7+(m-.5)*.30,0.,1.),.60+.42*g-.38*k*k*k,d);',
' sai(rampa(c),smoothstep(0.,.10,h)*mix(.86,1.,d),.18*(1.-d));',
'}'].join('\n'),
/* clarão de impacto: estrela de chamas que abre e esvazia pelo meio */
CLARAO:[
'uniform float uAbre,uVazio;',
'void main(){',
' vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x+1e-4)/6.2832;',
' float n=texture2D(uN,vec2(a*3.+uS,uS)).r;',
' float m=texture2D(uN,vec2(a*2.-uS,r*.5-uT*1.3)).g;',
' float R=min(.98,mix(.28,.92,uAbre)*(.34+.95*n*n+.18*m));',
' float h=1.-r/R;',
' float b=smoothstep(uVazio-.12,uVazio+.02,r+(m-.5)*.20);',
' sai(rampa(clamp(h*1.25+(m-.5)*.25,0.,1.)),smoothstep(0.,.12,h)*b,.18);',
'}'].join('\n'),
/* anel de calor no chão e casca de fogo da explosão */
ANEL:[
'uniform float uR,uE,uMiolo;',
'void main(){',
' vec2 p=vUv*2.-1.;float r=length(p),a=atan(p.y,p.x+1e-4)/6.2832;',
' float n=texture2D(uN,vec2(a*3.+uS,r*.8-uT*.8)).r;',
' float m=texture2D(uN,vec2(a*6.,r*1.3-uT*1.5)).g;',
' float d=r-uR;',
' float b=d>0.?1.-d/(.02+.18*n*m):1.+d/(uE*(.6+.8*n));',
' b=clamp(b,0.,1.);',
' float f=smoothstep(.54,.78,n*.55+m*.45)*uMiolo*smoothstep(uR*.30,uR*.85,r)*step(r,uR);',
' sai(rampa(max(b*.95,f*.55)),max(smoothstep(0.,.25,b),f*.6),.18*(1.-b));',
'}'].join('\n'),
/* raio de sol volumétrico da entrada */
LUZ:[
'uniform float uAbre,uFrente;',
'void main(){',
' float x=abs(vUv.x*2.-1.);',
' float n=texture2D(uN,vec2(vUv.x*.9+uS,vUv.y*.12+uT*.10)).r;',
' float m=texture2D(uN,vec2(vUv.x*2.3-uT*.05,vUv.y*.25+uT*.35)).g;',
' float l=max(.02,mix(.95,.62,vUv.y)*uAbre);',
' float b=1.-smoothstep(l*.55,l,x);',
' float k=1.-smoothstep(0.,l*.5,x);',
' float f=smoothstep(.30,.75,n)*.55+.45+(m-.5)*.25;',
' float c=smoothstep(1.-uFrente-.08,1.-uFrente+.04,vUv.y)*(1.-smoothstep(.82,1.,vUv.y));',
' sai(mix(uCor,CLARO,k*.55),b*f*c*(.36+.24*k),.32);',
'}'].join('\n'),
/* raios de luz do dash */
RISCO:[
'void main(){',
' float y=abs(vUv.y*2.-1.);',
' float n=texture2D(uN,vec2(vUv.x*.30+uT*1.2,vUv.y*1.6+uS)).g;',
' float l=smoothstep(.52,.74,n);',
' float c=smoothstep(0.,.55,vUv.x)*(1.-smoothstep(.86,1.,vUv.x))*(1.-smoothstep(.60,1.,y));',
' sai(rampa(.30+l*c*.60),l*c*.85,.22);',
'}'].join('\n'),
/* olho de Hórus: pálpebras, sobrancelha, marcas, íris, pupila e halo radial */
OLHO:[
'uniform float uAb,uFogo;',
'float tr(float d,float w){return clamp(1.-d/w,0.,1.);}',
'float cap(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));}',
'void main(){',
' vec2 p=(vUv*2.-1.)*vec2(1.5,1.);',
' vec2 e=p-vec2(0.,.06);',
' float an=atan(e.y,e.x+1e-4)/6.2832,ri=length(e);',
' float rh=length(p/vec2(1.5,1.));',
' float ra=texture2D(uN,vec2(an*4.+uT*.03,.3)).r;',
' float halo=smoothstep(.42,.74,ra)*smoothstep(.22,.50,rh)*(1.-smoothstep(.60,1.,rh))*uAb;',
' vec3 cor=mix(uCor,CLARO,.25);float al=halo*.50;',
' float k=1.-(e.x*e.x)/.64;',
' float de=min(.36*uAb*k-e.y,e.y+.24*uAb*k);',
' float dentro=smoothstep(0.,.02,de);',
' float n=texture2D(uN,e*.55+vec2(uT*.07,uS)).r;',
' float fi=texture2D(uN,vec2(an*5.,ri*1.2-uT*.5)).g;',
' vec3 co=mix(SOMBRA,uCor,.25+.45*n);',
' vec3 ir=rampa(clamp(.42+.55*fi-.9*abs(ri-.17),0.,1.));',
' ir=mix(ir,SOMBRA*.6,smoothstep(.215,.25,ri));',
' co=mix(co,ir,1.-smoothstep(.25,.265,ri));',
' vec3 pu=mix(SOMBRA*.35,uNuc,uFogo*(1.-smoothstep(.03,.10,ri)));',
' co=mix(co,pu,1.-smoothstep(.095,.112,ri));',
' cor=mix(cor,co,dentro);al=mix(al,1.,dentro);',
' float mk=smoothstep(.35,1.,uAb);',
' float l=tr(abs(de),.065);',
' l=max(l,tr(abs(e.y-(.20+.36*uAb*(1.-e.x*e.x/1.1))),.070)*(1.-smoothstep(.74,.90,abs(e.x))));',
' l=max(l,mk*tr(cap(e,vec2(-.10,-.24),vec2(-.17,-.72)),.070));',
' l=max(l,mk*tr(cap(e,vec2(.10,-.24),vec2(.60,-.58)),.060));',
' vec2 q=e-vec2(.64,-.45);',
' l=max(l,mk*tr(abs(length(q)-.13),.055)*max(smoothstep(-.04,0.,q.x),smoothstep(-.04,0.,q.y)));',
' float cl=smoothstep(0.,.22,l);',
' cor=mix(cor,rampa(l),cl);al=max(al,cl);',
' sai(cor,al*smoothstep(0.,.08,uAb),.12*(1.-max(dentro,cl)));',
'}'].join('\n'),
/* fita de energia nos punhos e pés */
RASTRO:[
'void main(){',
' float i=clamp(vUv.x,0.,1.),y=abs(vUv.y*2.-1.);',
' float n=texture2D(uN,vec2(i*1.4+uT*1.6,vUv.y*.5+uS)).r;',
' float r=max(.02,mix(.96,.18,i)-n*.40*i);',
' float h=1.-y/r;',
' sai(rampa(clamp(h*1.15-i*.35,0.,1.)),smoothstep(0.,.15,h)*(1.-smoothstep(.65,1.,i)),.14);',
'}'].join('\n')
};
var VERT_FAISCA=[
'attribute vec4 aD;uniform float uPx;varying vec2 vUv;varying vec4 vD;',
'void main(){',
' vUv=vec2(0.);vD=vec4(aD.y,aD.z,cos(aD.w),sin(aD.w));',
' gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);',
' gl_PointSize=clamp(aD.x*uPx*projectionMatrix[1][1]/max(gl_Position.w,.01),1.,72.);',
'}'].join('\n');
var FRAG_FAISCA=[
'varying vec4 vD;',
'void main(){',
' vec2 q=gl_PointCoord*2.-1.;q.y=-q.y;',
' vec2 k=vec2(dot(q,vD.zw),dot(q,vec2(-vD.w,vD.z)));',
' float h=1.-length(vec2(k.x*.98,k.y*2.8));',
' sai(rampa(clamp(h*.65+vD.x*.50,0.,1.)),smoothstep(0.,.22,h)*vD.y,.15);',
'}'].join('\n');
/* n = quantos existem ao mesmo tempo; ordem = quem desenha por cima */
var TIPOS={
  LUZ:{n:1,ordem:1,u:{uAbre:1,uFrente:0}},
  OLHO:{n:1,ordem:1,u:{uAb:0,uFogo:0}},
  RISCO:{n:1,ordem:2,u:{}},
  ANEL:{n:4,ordem:3,u:{uR:0.8,uE:0.2,uMiolo:0}},
  FAIXA:{n:1,ordem:4,u:{uLin:1,uFrente:0,uFina:1,uAneis:3}},
  SOL:{n:4,ordem:5,u:{uCauda:0,uAsp:1,uDisco:DISCO}},
  CLARAO:{n:3,ordem:6,u:{uAbre:0,uVazio:-0.2}}
};

function lim(x,a,b){return x<a?a:x>b?b:x;}
function trecho(t,a,b){return lim((t-a)/(b-a),0,1);}
function saida(u){u=1-u;return 1-u*u*u;}

/* textura de ruído 64x64 que se repete sem emenda, feita uma vez só */
function criarRuido(T){
  var N=64,d=new Uint8Array(N*N*4),sem=7919;
  function rnd(){sem=(sem*16807)%2147483647;return sem/2147483647;}
  function camada(f){
    var g=[],i;for(i=0;i<f*f;i++)g.push(rnd());
    return function(x,y){
      var u=x/N*f,v=y/N*f,a=Math.floor(u),b=Math.floor(v),s=u-a,t=v-b,a1=(a+1)%f,b1=(b+1)%f;
      s=s*s*(3-2*s);t=t*t*(3-2*t);
      var c=g[b*f+a]+(g[b*f+a1]-g[b*f+a])*s,e=g[b1*f+a]+(g[b1*f+a1]-g[b1*f+a])*s;
      return c+(e-c)*t;
    };
  }
  [[8,16],[16,32],[8,32]].forEach(function(par,canal){
    var A=camada(par[0]),B=camada(par[1]),v=[],mi=9,ma=-9,x,y,i,k;
    for(y=0;y<N;y++)for(x=0;x<N;x++){k=A(x,y)*0.66+B(x,y)*0.34;v.push(k);if(k<mi)mi=k;if(k>ma)ma=k;}
    for(i=0;i<v.length;i++)d[i*4+canal]=Math.round((v[i]-mi)/(ma-mi)*255);
  });
  for(var j=3;j<d.length;j+=4)d[j]=255;
  var t=new T.DataTexture(d,N,N,T.RGBAFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
  return t;
}

/* opções: THREE, cena, camera (obrigatórias); modelo (Object3D do Hórus),
 * alvo (Object3D do oponente), renderer, chao (altura do piso, 0),
 * qualidade ('baixa' | 'media' | 'alta'), brilho (1), contorno (0.42),
 * alturaOlho (2.2), ancoras ({handL,handR,footL,footR,peito}). */
function criar(o){
  o=o||{};
  var T=o.THREE||global.THREE,cena=o.cena,camera=o.camera,modelo=o.modelo||null,alvo=o.alvo||null;
  if(!T||!cena||!camera)throw new Error('HORUS_EFFECTS.criar precisa de THREE, cena e camera');
  var Q={baixa:[56,1],media:[112,2],alta:[168,3]}[o.qualidade]||[112,2];
  var nP=Q[0],nF=Q[1],fP=nP/112,chao=o.chao||0;
  var OURO=HORUS_MOVEMENT.color,NUCLEO=HORUS_SPECIALS.eternal.beamCore;
  function V(x,y,z){return new T.Vector3(x||0,y||0,z||0);}
  function pintar(v,hex){v.set((hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255);}

  var grupo=new T.Group();grupo.name='horus-efeitos';cena.add(grupo);
  var ruido=criarRuido(T),plano=new T.PlaneGeometry(1,1);
  var uN={value:ruido},uT={value:0},uB={value:o.brilho==null?1:o.brilho},uPx={value:360};
  var materiais=[],pools={},tarefas=[],agora=0;

  function material(vert,frag,extra){
    var u={uN:uN,uT:uT,uB:uB,uA:{value:1},uS:{value:0},uCor:{value:V()},uNuc:{value:V()}},k;
    pintar(u.uCor.value,OURO);pintar(u.uNuc.value,NUCLEO);
    for(k in extra)u[k]=(extra[k]&&typeof extra[k]==='object')?extra[k]:{value:extra[k]};
    var m=new T.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:CABECA+frag,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
    materiais.push(m);return m;
  }
  Object.keys(TIPOS).forEach(function(tipo){
    var d=TIPOS[tipo],i,m;pools[tipo]=[];
    for(i=0;i<d.n;i++){
      m=new T.Mesh(plano,material(VERT,FRAG[tipo],d.u));
      m.visible=false;m.renderOrder=d.ordem;grupo.add(m);
      pools[tipo].push({m:m,u:m.material.uniforms,tipo:tipo,livre:true,dono:null});
    }
  });
  function pegar(tipo,cor){
    var p=pools[tipo],i,k,s,d=TIPOS[tipo].u;
    for(i=0;i<p.length;i++)if(p[i].livre){
      s=p[i];s.livre=false;s.dono=null;s.m.visible=true;
      for(k in d)s.u[k].value=d[k];
      s.u.uA.value=1;s.u.uS.value=Math.random();
      pintar(s.u.uCor.value,cor||OURO);
      s.m.scale.set(0.001,0.001,1);
      return s;
    }
    return null;
  }
  function soltar(s){if(s){s.livre=true;s.dono=null;s.m.visible=false;}}

  /* ---- câmera e orientação dos quadrados ---- */
  var camP=V(),camQ=new T.Quaternion(),camX=V(1,0,0),camY=V(0,1,0),eX=V(),eY=V(),eZ=V(),mB=new T.Matrix4(),tR=V();
  var qChao=new T.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2);
  function lerCamera(){
    camera.getWorldPosition(camP);camera.getWorldQuaternion(camQ);
    camX.set(1,0,0).applyQuaternion(camQ);camY.set(0,1,0).applyQuaternion(camQ);
    var r=o.renderer&&o.renderer.domElement;
    uPx.value=(r?r.height:(global.innerHeight||720)*(global.devicePixelRatio||1))*0.5;
  }
  function deFrente(m,p,w,h){m.quaternion.copy(camQ);m.position.copy(p);m.scale.set(w,h,1);}
  function noChao(m,p,d){m.quaternion.copy(qChao);m.position.set(p.x,chao+0.025,p.z);m.scale.set(d,d,1);}
  function mirar(m,p,dir,w,h){
    eX.copy(dir).normalize();eZ.subVectors(camP,p);eZ.addScaledVector(eX,-eZ.dot(eX));
    if(eZ.lengthSq()<1e-6)eZ.set(0,0,1);
    eZ.normalize();eY.crossVectors(eZ,eX);mB.makeBasis(eX,eY,eZ);
    m.quaternion.setFromRotationMatrix(mB);m.position.copy(p);m.scale.set(w,h,1);
  }
  function emPe(m,p,w,h){
    eX.set(camX.x,0,camX.z);if(eX.lengthSq()<1e-6)eX.set(1,0,0);
    eX.normalize();eY.set(0,1,0);eZ.crossVectors(eX,eY);mB.makeBasis(eX,eY,eZ);
    m.quaternion.setFromRotationMatrix(mB);m.position.copy(p);m.scale.set(w,h,1);
  }
  function atras(v,d){tR.set(camP.x-v.x,0,camP.z-v.z);if(tR.lengthSq()>1e-6)v.addScaledVector(tR.normalize(),-d);return v;}

  /* ---- pontos do corpo ---- */
  var RE={handL:/left_?hand$/i,handR:/right_?hand$/i,footL:/left_?foot$/i,footR:/right_?foot$/i,peito:/spine_?2$/i};
  var ossos={},dirV=V(1,0,0),dA=V(),dB=V();
  function mapear(){
    ossos={};
    Object.keys(RE).forEach(function(n){
      ossos[n]=(o.ancoras&&o.ancoras[n])||null;
      if(!ossos[n]&&modelo)modelo.traverse(function(x){if(!ossos[n]&&RE[n].test(x.name||''))ossos[n]=x;});
    });
  }
  function raiz(out){if(modelo)modelo.getWorldPosition(out);else out.set(0,chao,0);return out;}
  function direcao(out){
    if(alvo&&modelo){alvo.getWorldPosition(dA);raiz(dB);dA.sub(dB);dA.y=0;if(dA.lengthSq()>1e-4)dirV.copy(dA).normalize();}
    return out.copy(dirV);
  }
  var tD=V();
  function ancora(n,out){
    if(ossos[n])return ossos[n].getWorldPosition(out);
    raiz(out);direcao(tD);
    var pe=n==='footL'||n==='footR';
    out.y+=pe?0.25:n==='peito'?1.25:1.18;
    return out.addScaledVector(tD,n==='peito'?0:0.45);
  }
  var tM=V();
  function meio(lista,out){
    out.set(0,0,0);
    for(var i=0;i<lista.length;i++)out.add(ancora(lista[i],tM));
    return out.multiplyScalar(1/lista.length);
  }
  function noAlvo(alt,out){
    if(alvo)alvo.getWorldPosition(out);else{raiz(out);out.addScaledVector(direcao(tD),1.2);}
    out.y+=alt;return out;
  }

  /* ---- linha do tempo: tudo termina e devolve o que pegou ---- */
  function tarefa(atraso,dur,ini,passo,fim,solta){
    var k={t:-atraso,dur:dur,ini:ini,passo:passo,fim:fim,solta:!!solta,on:false,s:null,e:0};
    tarefas.push(k);return k;
  }
  function em(atraso,fn){return tarefa(atraso,0,fn,null,null,true);}
  function soltarDaTarefa(k){soltar(k.s);k.s=null;}
  function encerrar(i){var k=tarefas[i];tarefas.splice(i,1);if(k.on&&k.fim)k.fim(k);}
  function cota(k,taxa,dt){k.e+=taxa*fP*dt;var n=k.e|0;k.e-=n;return n;}

  /* ---- faíscas ---- */
  var P=[],vivos=0,pPos=new Float32Array(nP*3),pDado=new Float32Array(nP*4),i0;
  for(i0=0;i0<nP;i0++)P.push({x:0,y:0,z:0,vx:0,vy:0,vz:0,v:0,vm:1,tam:0,g:0,c:0});
  function dinamico(a){if(a.setUsage)a.setUsage(T.DynamicDrawUsage);return a;}
  var gP=new T.BufferGeometry(),aPos=dinamico(new T.BufferAttribute(pPos,3)),aDado=dinamico(new T.BufferAttribute(pDado,4));
  gP.setAttribute('position',aPos);gP.setAttribute('aD',aDado);gP.setDrawRange(0,0);
  var pontos=new T.Points(gP,material(VERT_FAISCA,FRAG_FAISCA,{uPx:uPx}));
  pontos.frustumCulled=false;pontos.renderOrder=7;pontos.visible=false;grupo.add(pontos);
  function faisca(x,y,z,vx,vy,vz,vida,tam,g,c){
    if(vivos>=nP)return;
    var p=P[vivos++];
    p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.v=p.vm=vida;p.tam=tam;p.g=g;p.c=c;
  }
  /* abre no plano da câmera, para ler bem na visão lateral */
  function jorro(p,n,vel,dir,forcaDir,sobe,tam){
    n=Math.ceil(n*fP);
    for(var i=0;i<n;i++){
      var a=Math.random()*6.2832,r=vel*(0.35+Math.random()*0.65),k=Math.cos(a)*r,j=Math.sin(a)*r,f=dir?forcaDir*(0.4+Math.random()*0.8):0;
      faisca(p.x,p.y,p.z,camX.x*k+(dir?dir.x*f:0),j+sobe*Math.random()+(dir?dir.y*f:0),camX.z*k+(dir?dir.z*f:0),0.22+Math.random()*0.30,tam*(0.6+Math.random()*0.7),-5.5,0.5+Math.random()*0.5);
    }
  }
  /* faíscas correndo para dentro da carga */
  function puxar(c,raio,n){
    for(var i=0;i<n;i++){
      var a=Math.random()*6.2832,x=Math.cos(a)*raio,y=Math.sin(a)*raio;
      faisca(c.x+camX.x*x,c.y+y,c.z+camX.z*x,-camX.x*x*4.5,-y*4.5,-camX.z*x*4.5,0.20,0.07,0,0.8);
    }
  }
  function andarFaiscas(dt){
    var i,p,q,fr;dt=Math.min(dt,0.05);fr=Math.max(0,1-1.8*dt);
    for(i=vivos-1;i>=0;i--){
      p=P[i];p.v-=dt;
      if(p.v<=0){vivos--;q=P[vivos];P[vivos]=p;P[i]=q;continue;}
      p.vx*=fr;p.vz*=fr;p.vy=p.vy*fr+p.g*dt;
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
      if(p.y<chao+0.02&&p.vy<0){p.y=chao+0.02;p.vy*=-0.35;}
    }
    pontos.visible=vivos>0;gP.setDrawRange(0,vivos);
    if(!vivos)return;
    for(i=0;i<vivos;i++){
      p=P[i];q=p.v/p.vm;
      pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;
      pDado[i*4]=p.tam*(0.45+0.55*q);pDado[i*4+1]=p.c*q;pDado[i*4+2]=Math.min(1,q*2.5);
      pDado[i*4+3]=Math.atan2(p.vx*camY.x+p.vy*camY.y+p.vz*camY.z,p.vx*camX.x+p.vy*camX.y+p.vz*camX.z);
    }
    aPos.needsUpdate=true;aDado.needsUpdate=true;
  }

  /* ---- fita de rastro ---- */
  var RN=22,RV=0.15,rD=new Float32Array(RN*4),rN=0,rLarg=0.15,rPos=new Float32Array(RN*6),rUv=new Float32Array(RN*4),rI=[];
  for(i0=0;i0<RN-1;i0++){var b0=i0*2;rI.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2);}
  for(i0=0;i0<RN;i0++)rUv[i0*4+3]=1;
  var gR=new T.BufferGeometry(),aRP=dinamico(new T.BufferAttribute(rPos,3)),aRU=dinamico(new T.BufferAttribute(rUv,2));
  gR.setAttribute('position',aRP);gR.setAttribute('uv',aRU);gR.setIndex(rI);
  var fita=new T.Mesh(gR,material(VERT,FRAG.RASTRO,{}));
  fita.frustumCulled=false;fita.renderOrder=4;fita.visible=false;grupo.add(fita);
  function porPonto(x,y,z){
    if(rN===RN){rD.copyWithin(0,4);rN--;}
    var i=rN*4;rD[i]=x;rD[i+1]=y;rD[i+2]=z;rD[i+3]=agora;rN++;
  }
  function amostrar(p){
    if(rN>=2){
      var a=rN*4-8,b=rN*4-4,dx=p.x-rD[b],dy=p.y-rD[b+1],dz=p.z-rD[b+2];
      /* celular a 30 fps: ponto extra na curva para o arco não ficar quebrado */
      if(dx*dx+dy*dy+dz*dz>0.02)porPonto(-0.125*rD[a]+0.75*rD[b]+0.375*p.x,-0.125*rD[a+1]+0.75*rD[b+1]+0.375*p.y,-0.125*rD[a+2]+0.75*rD[b+2]+0.375*p.z);
    }
    porPonto(p.x,p.y,p.z);
  }
  function desenharFita(){
    while(rN>0&&agora-rD[3]>RV){rD.copyWithin(0,4);rN--;}
    fita.visible=rN>1;if(rN<2)return;
    var sx=0,sy=1,sz=0,i,a,b,c,tx,ty,tz,vx,vy,vz,nx,ny,nz,l,w=rLarg,id;
    for(i=0;i<rN;i++){
      c=i*4;a=Math.max(0,i-1)*4;b=Math.min(rN-1,i+1)*4;
      tx=rD[b]-rD[a];ty=rD[b+1]-rD[a+1];tz=rD[b+2]-rD[a+2];
      vx=camP.x-rD[c];vy=camP.y-rD[c+1];vz=camP.z-rD[c+2];
      nx=ty*vz-tz*vy;ny=tz*vx-tx*vz;nz=tx*vy-ty*vx;
      l=Math.sqrt(nx*nx+ny*ny+nz*nz);
      if(l>1e-5){sx=nx/l;sy=ny/l;sz=nz/l;}
      a=i*6;id=(agora-rD[c+3])/RV;
      rPos[a]=rD[c]-sx*w;rPos[a+1]=rD[c+1]-sy*w;rPos[a+2]=rD[c+2]-sz*w;
      rPos[a+3]=rD[c]+sx*w;rPos[a+4]=rD[c+1]+sy*w;rPos[a+5]=rD[c+2]+sz*w;
      rUv[i*4]=id;rUv[i*4+2]=id;
    }
    gR.setDrawRange(0,(rN-1)*6);aRP.needsUpdate=true;aRU.needsUpdate=true;
  }

  /* ---- imagens residuais: mesma malha do Hórus, pose congelada ---- */
  var fantasmas=[],fProx=0;
  function montarFantasmas(){
    if(!modelo)return;
    var malhas=[],g;
    modelo.traverse(function(m){if(m.isMesh&&m.visible&&m.geometry&&m.geometry.attributes.position)malhas.push(m);});
    malhas.sort(function(a,b){return b.geometry.attributes.position.count-a.geometry.attributes.position.count;});
    malhas=malhas.slice(0,4);
    for(g=0;g<nF;g++){
      var mat=new T.MeshBasicMaterial({color:HORUS_MOVEMENT.colorDash,transparent:true,opacity:0,fog:false,toneMapped:false});
      if(parseInt(T.REVISION,10)<129)mat.skinning=true;
      materiais.push(mat);
      var f={mat:mat,partes:[],uso:0};
      malhas.forEach(function(src){
        var m,bs=null;
        if(src.isSkinnedMesh&&src.skeleton){
          bs=src.skeleton.bones.map(function(){var b=new T.Bone();b.matrixAutoUpdate=false;return b;});
          m=new T.SkinnedMesh(src.geometry,mat);
          m.bind(new T.Skeleton(bs,src.skeleton.boneInverses),src.bindMatrix);m.bindMode=src.bindMode;
        }else m=new T.Mesh(src.geometry,mat);
        m.matrixAutoUpdate=false;m.frustumCulled=false;m.visible=false;m.renderOrder=0;grupo.add(m);
        f.partes.push({src:src,m:m,bs:bs});
      });
      fantasmas.push(f);
    }
  }
  function mostrarFantasma(f,v){f.partes.forEach(function(p){p.m.visible=v;});}
  function fantasma(){
    if(!fantasmas.length)return;
    var f=fantasmas[fProx++%fantasmas.length],uso=++f.uso;
    f.partes.forEach(function(p){
      p.m.matrix.copy(p.src.matrixWorld);p.m.matrixWorldNeedsUpdate=true;
      if(p.bs)for(var i=0;i<p.bs.length;i++)if(p.src.skeleton.bones[i])p.bs[i].matrixWorld.copy(p.src.skeleton.bones[i].matrixWorld);
    });
    f.mat.opacity=0.55;mostrarFantasma(f,true);
    tarefa(0,0.24,null,function(k,u){if(f.uso===uso)f.mat.opacity=0.55*(1-u)*(1-u);},function(){if(f.uso===uso)mostrarFantasma(f,false);},true);
  }

  /* ---- contorno dourado no próprio material do Hórus ---- */
  var contBase=o.contorno==null?0.42:o.contorno,uCont={value:contBase},uCorCont={value:new T.Color(OURO)},contPulso=0,remendos=[];
  function ligarContorno(){
    if(!modelo||contBase<=0)return;
    modelo.traverse(function(m){
      if(!m.isMesh||!m.material)return;
      (Array.isArray(m.material)?m.material:[m.material]).forEach(function(mat){
        if(!(mat.isMeshStandardMaterial||mat.isMeshPhongMaterial||mat.isMeshToonMaterial)||mat.userData.horusContorno)return;
        var antes=mat.onBeforeCompile,chave=mat.customProgramCacheKey;
        mat.userData.horusContorno=true;
        mat.onBeforeCompile=function(sh,r){
          if(antes)antes.call(mat,sh,r);
          sh.uniforms.uHCont=uCont;sh.uniforms.uHCor=uCorCont;
          sh.fragmentShader='uniform float uHCont;uniform vec3 uHCor;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat hB=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);totalEmissiveRadiance+=uHCor*uHCont*(hB*hB*hB+max(-normal.y,0.)*.12);');
        };
        mat.customProgramCacheKey=function(){return 'horusContorno|'+String(antes);};
        mat.needsUpdate=true;
        remendos.push(function(){mat.onBeforeCompile=antes;mat.customProgramCacheKey=chave;delete mat.userData.horusContorno;mat.needsUpdate=true;});
      });
    });
  }

  /* ---- peças dos efeitos ---- */
  function clarao(p,tam,dur,fundo){
    var c=p.clone();if(fundo)atras(c,fundo);
    tarefa(0,dur,function(k){k.s=pegar('CLARAO');},function(k,u){
      if(!k.s)return;
      deFrente(k.s.m,c,tam,tam);
      k.s.u.uAbre.value=saida(u);k.s.u.uVazio.value=-0.2+1.1*u*u;k.s.u.uA.value=1-u*u*u;
    },soltarDaTarefa,true);
  }
  /* a borda visível fica exatamente no raio pedido */
  function anel(p,q){
    var c=p.clone();if(q.fundo)atras(c,q.fundo);
    tarefa(q.atraso||0,q.dur,function(k){k.s=pegar('ANEL',q.cor);},function(k,u){
      if(!k.s)return;
      var r=q.r0+(q.r1-q.r0)*saida(lim(u/(q.cresce||1),0,1)),d=2*r/0.8,some=trecho(u,q.some==null?0.5:q.some,1);
      if(q.chao)noChao(k.s.m,c,d);else deFrente(k.s.m,c,d,d);
      k.s.u.uE.value=(q.esp||0.2)*(1-0.85*some);k.s.u.uMiolo.value=(q.miolo||0)*(1-some);k.s.u.uA.value=1-some*some;
    },soltarDaTarefa,true);
  }
  function carga(lista,atraso,dur,raio,cor){
    var c=V();
    tarefa(atraso,dur,function(k){k.s=pegar('SOL',cor);},function(k,u,dt){
      if(!k.s)return;
      meio(lista,c);
      var r=raio*(0.25+0.75*u*u)*(1+0.06*Math.sin(k.t*38)),d=2*r/DISCO;
      deFrente(k.s.m,c,d,d);puxar(c,raio*2.6,cota(k,34,dt));
    },soltarDaTarefa);
  }
  function impacto(p,forca){
    var f=forca==null?0.6:lim(forca,0.2,1.5),c=V().copy(p),dir=direcao(V());
    clarao(c,0.42+0.80*f,0.13+0.12*f);
    jorro(c,5+15*f,1.6+2.2*f,dir,2.4*f,1.2,0.07+0.05*f);
    if(f>=0.9)anel(c,{r0:0.12,r1:0.55+0.45*f,dur:0.24,esp:0.10,some:0.3});
  }
  var KI_NULO={mover:function(){},fim:function(){}};
  function ki(origem,direc,escala){
    var s=pegar('SOL');if(!s)return KI_NULO;
    var e=(escala||HORUS_BASICS.heavy.proj.size)*0.62,p=V().copy(origem),d=direc?V().copy(direc).normalize():direcao(V()),n=0,h;
    s.u.uCauda.value=1;s.u.uAsp.value=1.9;
    h={
      mover:function(x,y,z){
        if(s.dono!==h)return;
        if(typeof x==='object')p.copy(x);else p.set(x,y,z);
        mirar(s.m,p,d,e*1.9,e);
        if(++n%3===0)faisca(p.x-d.x*0.2,p.y+(Math.random()-0.5)*0.16,p.z-d.z*0.2,-d.x*0.8,0.5,-d.z*0.8,0.26,0.07,0.6,0.7);
      },
      fim:function(acertou){if(s.dono!==h)return;soltar(s);if(acertou)impacto(p,HORUS_BASICS.heavy.power);}
    };
    s.dono=h;h.mover(p);return h;
  }

  /* ---- golpes ---- */
  function golpe(nome){
    var d=HORUS_BASICS[nome];if(!d)return;
    var p=V(),dir=V();
    if(d.proj){
      carga([d.anchor],0,d.spawnU*d.dur,0.13,OURO);
      em(d.spawnU*d.dur,function(){clarao(ancora(d.anchor,p),0.55,0.14);});
      return;
    }
    var ini=d.a0*d.dur*0.55;
    tarefa(ini,d.a1*d.dur-ini+0.02,function(){
      rN=0;rLarg=d.trailW*1.7;fita.material.uniforms.uS.value=Math.random();direcao(dir);
    },function(k,u,dt){
      amostrar(ancora(d.anchor,p));
      if(nome==='low')for(var n=cota(k,90,dt);n>0;n--)faisca(p.x,chao+0.04,p.z,dir.x*(0.6+Math.random()),0.8+Math.random()*1.4,dir.z*(0.6+Math.random()),0.30,0.075,-5,0.8);
    });
  }
  function feixe(d,maos){
    var t0=d.spawnU*d.dur,vivo=(d.a1-d.spawnU)*d.dur,sobra=0.14,alt=d.beamR*3.8,org=V(),dir=V(),c=V(),pesado=maos.length>1;
    carga(maos,0,t0,d.beamR*(pesado?0.62:0.50),d.beamColor);
    tarefa(t0,vivo+sobra,function(k){
      meio(maos,org);direcao(dir);
      k.s=pegar('FAIXA',d.beamColor);
      if(k.s){pintar(k.s.u.uNuc.value,d.beamCore);k.s.u.uLin.value=d.beamLen/alt;k.s.u.uAneis.value=pesado?2.5:3.5;}
      clarao(org,d.beamR*(pesado?3.4:2.6),0.20);
      anel(org,{r0:d.beamR*0.4,r1:d.beamR*(pesado?2.2:1.6),dur:0.28,esp:0.10,some:0.3,cor:d.beamColor});
      jorro(org,pesado?18:10,2.2,dir,5,0.6,0.10);
    },function(k,u,dt){
      if(!k.s)return;
      k.s.u.uFrente.value=lim(k.t/0.07,0.05,1.02);
      k.s.u.uFina.value=k.t>vivo?1-(k.t-vivo)/sobra:0.55+0.45*lim(k.t/0.08,0,1);
      mirar(k.s.m,c.copy(org).addScaledVector(dir,d.beamLen/2),dir,d.beamLen,alt);
      for(var n=cota(k,pesado?70:40,dt);n>0;n--){
        var a=Math.random()*d.beamLen,y=(Math.random()<0.5?-1:1)*d.beamR*(0.7+Math.random()*0.5);
        faisca(org.x+dir.x*a,org.y+y,org.z+dir.z*a,dir.x*4,y*1.6,dir.z*4,0.28,pesado?0.12:0.09,0,0.7);
      }
    },soltarDaTarefa);
    tarefa(t0,vivo+sobra,function(k){k.s=pegar('SOL',d.beamColor);},function(k){
      if(!k.s)return;
      var r=d.beamR*0.52*(k.t>vivo?1-(k.t-vivo)/sobra:1)*(1+0.05*Math.sin(k.t*46)),q=2*r/DISCO;
      deFrente(k.s.m,org,q,q);
    },soltarDaTarefa);
  }
  function explosaoSolar(){
    var d=HORUS_SPECIALS.solar,t0=d.spawnU*d.dur,t1=d.a1*d.dur,c=V(),pe=V();
    carga(['peito'],0,t0,0.20,OURO);
    em(t0,function(){
      raiz(pe);c.copy(pe);c.y+=1.0;
      var dur=(t1-t0)+0.22;
      anel(c,{r0:0.35,r1:d.reach,cresce:0.45,dur:dur,esp:0.30,miolo:1,some:0.58,fundo:0.15});
      anel(pe,{chao:true,r0:0.30,r1:d.reach,cresce:0.45,dur:dur,esp:0.16,miolo:0.4,some:0.58});
      clarao(c,1.9,0.22,0.2);
      var n=Math.ceil(26*fP);
      for(var i=0;i<n;i++){
        var a=i/n*6.2832,x=Math.cos(a),y=Math.sin(a);
        faisca(c.x+camX.x*x*0.4,c.y+y*0.4,c.z+camX.z*x*0.4,camX.x*x*6.5,y*4.5+0.6,camX.z*x*6.5,0.38+Math.random()*0.15,0.12,-1,0.9);
      }
      contPulso=0.45;
    });
  }
  function especial(nome){
    if(nome==='eternal')feixe(HORUS_SPECIALS.eternal,['handR']);
    else if(nome==='extinction')feixe(HORUS_SPECIALS.extinction,['handL','handR']);
    else if(nome==='solar')explosaoSolar();
  }

  /* chamar no começo da cinemática. impactoU = momento do dano (0 a 1 do cineDur) */
  function olhoDeHorus(q){
    var D=HORUS_ULTIMATE_EYE,C=D.cineDur,uI=q.impactoU==null?0.55:q.impactoU,uF=Math.max(uI+0.12,0.84),ab=0.12,fe=Math.max(0.86,uF+0.02);
    var alt=3.0,centro=V(),pup=V(),peito=V(),dir=V(),c=V();
    carga([D.anchor],0,C*0.22,0.16,OURO);
    tarefa(C*ab,C*(1-ab),function(k){
      k.s=pegar('OLHO');raiz(centro);noAlvo(0,peito);
      centro.add(peito).multiplyScalar(0.5);centro.y=chao+(o.alturaOlho||2.2);atras(centro,0.7);
      pup.copy(centro);pup.y+=0.03*alt;
      jorro(centro,16,3,null,0,0.5,0.11);
    },function(k){
      if(!k.s)return;
      var u=ab+k.t/C,abre=saida(trecho(u,ab,0.38))*(1-trecho(u,fe,0.98));
      k.s.u.uAb.value=abre;k.s.u.uFogo.value=trecho(u,uI-0.14,uI)*(1-trecho(u,uF,uF+0.05));
      deFrente(k.s.m,centro,alt*1.5,alt);
    },soltarDaTarefa);
    tarefa(C*uI,C*(uF-uI),function(k){
      k.s=pegar('FAIXA');noAlvo(1.2,peito);dir.subVectors(peito,pup);
      clarao(pup,1.1,0.20);impacto(peito,1.3);
    },function(k,u,dt){
      if(!k.s)return;
      noAlvo(1.2,peito);dir.subVectors(peito,pup);
      var len=Math.max(0.3,dir.length()),h=0.36*3.8;
      k.s.u.uLin.value=len/h;k.s.u.uAneis.value=2;k.s.u.uFrente.value=lim(k.t/0.06,0.05,1.1);
      k.s.u.uFina.value=(0.6+0.4*lim(k.t/0.08,0,1))*(1-trecho(u,0.82,1));
      mirar(k.s.m,c.addVectors(pup,peito).multiplyScalar(0.5),dir,len,h);
      if(cota(k,26,dt))jorro(peito,2,2.4,null,0,1,0.10);
    },soltarDaTarefa);
  }
  function solSupremo(q){
    var D=HORUS_ULTIMATE_SUPREME,C=D.cineDur,uI=q.impactoU==null?0.68:q.impactoU,uC=uI-0.28,R=1.25,yA=chao+4.6,yB=chao+0.95;
    var base=V(),c=V(),a=V();
    carga(['handL','handR'],0,C*uC*0.9,0.18,OURO);
    tarefa(0,C*uI,function(k){
      k.s=pegar('SOL');raiz(base);noAlvo(0,a);base.lerp(a,0.6);base.y=chao;atras(base,0.45);
    },function(k,u,dt){
      if(!k.s)return;
      var t=k.t/C,cai=trecho(t,uC,uI),r=R*saida(trecho(t,0,uC))*(1+0.02*Math.sin(k.t*9)),d=2*Math.max(0.02,r)/DISCO;
      c.copy(base);c.y=yA+(yB-yA)*cai*cai;
      deFrente(k.s.m,c,d,d);
      if(cai<=0)puxar(c,R*1.7,cota(k,30,dt));
      else for(var n=cota(k,50,dt);n>0;n--)faisca(c.x+camX.x*(Math.random()-0.5)*2*R,c.y+R*0.6,c.z+camX.z*(Math.random()-0.5)*2*R,0,1.5,0,0.45,0.14,1,0.9);
    },soltarDaTarefa);
    /* luz crescendo no chão, para ler onde ele vai cair */
    tarefa(C*uC,C*(uI-uC),function(k){k.s=pegar('ANEL');if(k.s)k.s.u.uE.value=0.25;},function(k,u){
      if(!k.s)return;noChao(k.s.m,base,2*R*(0.5+0.6*u)/0.8);k.s.u.uA.value=u*0.8;
    },soltarDaTarefa);
    em(C*uI,function(){
      c.copy(base);c.y=yB;
      clarao(c,4.4,0.34);
      anel(c,{r0:0.8,r1:3.0,cresce:0.6,dur:0.62,esp:0.34,miolo:1,some:0.45});
      anel(base,{chao:true,r0:0.5,r1:3.4,cresce:0.7,dur:0.75,esp:0.20,miolo:0.5,some:0.5});
      jorro(c,40,5.5,null,0,3.5,0.15);contPulso=0.5;
    });
    tarefa(C*uI,C*(1-uI),null,function(k,u,dt){
      for(var n=cota(k,22*(1-u),dt);n>0;n--){
        var x=(Math.random()-0.5)*5;
        faisca(base.x+camX.x*x,chao+0.1,base.z+camX.z*x,0,1+Math.random()*1.4,0,0.6,0.10,0.4,0.8);
      }
    },null,true);
  }
  function ultimate(id,q){
    q=q||{};
    if(id===HORUS_ULTIMATE_EYE.id)olhoDeHorus(q);
    else if(id===HORUS_ULTIMATE_SUPREME.id)solSupremo(q);
  }

  function entrada(){
    var E=HORUS_MOVEMENT.entrance,pouso=E.descendStart+E.descendDur,H=5.4,base=V(),c=V(),p=V();
    tarefa(0,E.duration,function(k){
      k.s=pegar('LUZ');raiz(base);base.y=chao;c.copy(base);c.y=chao+H/2;atras(c,0.35);
    },function(k,u,dt){
      var t=k.t,some=trecho(t,pouso+0.45,E.guardAt);
      if(k.s){
        k.s.u.uFrente.value=1.1*saida(trecho(t,0,0.35));
        k.s.u.uAbre.value=(0.45+0.55*trecho(t,0,0.5))*(1-0.80*some);
        k.s.u.uA.value=1-some*some;
        emPe(k.s.m,c,1.9,H);
      }
      if(t<E.guardAt){
        raiz(p);
        for(var n=cota(k,20,dt);n>0;n--){
          var a=Math.random()*6.2832,r=0.40+Math.random()*0.25;
          faisca(p.x+Math.cos(a)*r,p.y+Math.random()*0.9,p.z+Math.sin(a)*r,0,0.9+Math.random()*0.7,0,0.75,0.075,0.3,0.8);
        }
      }
    },soltarDaTarefa);
    em(pouso,function(){
      anel(base,{chao:true,r0:0.15,r1:1.5,dur:0.60,esp:0.18,miolo:0.4,some:0.35});
      p.copy(base);p.y+=0.12;clarao(p,1.1,0.24,0.25);jorro(p,14,1.6,null,0,2.6,0.09);
    });
    em(E.guardAt,function(){contPulso=0.55;});
  }

  function dash(){
    var D=HORUS_MOVEMENT.dash.duration,ini=V(),p=V(),dir=V(),c=V(),i;
    for(i=0;i<nF;i++)em(0.015+i*D/nF,fantasma);
    tarefa(0,D+0.16,function(k){k.s=pegar('RISCO',HORUS_MOVEMENT.colorDash);raiz(ini);},function(k){
      if(!k.s)return;
      if(k.t<=D+0.03)raiz(p);
      dir.subVectors(p,ini);dir.y=0;
      var l=dir.length();if(l<0.05){k.s.u.uA.value=0;return;}
      /* abaixo da cabeça e atrás do corpo, para não cobrir o rosto */
      c.addVectors(ini,p).multiplyScalar(0.5);c.y=p.y+0.72;atras(c,0.12);
      k.s.u.uA.value=1-trecho(k.t,D,D+0.16);
      mirar(k.s.m,c,dir,l+0.5,1.15);
    },soltarDaTarefa,true);
  }
  /* chamar só quando o agarrão conecta */
  function agarrao(){
    var S=HORUS_MOVEMENT.grab.damageSteps,p=V(),d=V(),h=null;
    em(0.36,function(){jorro(ancora('handL',p),4,0.8,null,0,0.4,0.06);});
    em(S[0].at,function(){impacto(noAlvo(1.0,p),0.90);});
    carga(['handR'],S[1].at-0.24,0.24,0.13,OURO);
    tarefa(S[1].at,0.14,function(){
      ancora('handR',p);direcao(d);clarao(p,0.6,0.14);h=ki(p,d,1.0);
    },function(k,u,dt){p.addScaledVector(d,HORUS_BASICS.heavy.proj.speed*dt);if(h)h.mover(p);},function(){if(h)h.fim(true);});
  }

  var regen=false,regenE={e:0};
  function passiva(ligada){regen=!!ligada;}

  /* ---- ciclo ---- */
  var tP=V();
  function atualizar(dt){
    dt=dt>0?dt:0;agora+=dt;uT.value=(uT.value+dt)%100;lerCamera();
    for(var i=tarefas.length-1;i>=0;i--){
      var k=tarefas[i];k.t+=dt;
      if(k.t<0)continue;
      if(!k.on){k.on=true;if(k.ini)k.ini(k);}
      if(k.t>=k.dur)encerrar(i);else if(k.passo)k.passo(k,k.t/k.dur,dt);
    }
    if(regen){
      raiz(tP);
      for(var n=cota(regenE,5,dt);n>0;n--){
        var a=Math.random()*6.2832;
        faisca(tP.x+Math.cos(a)*0.28,tP.y+0.2+Math.random()*0.8,tP.z+Math.sin(a)*0.28,0,0.55,0,0.8,0.055,0.15,0.7);
      }
    }
    contPulso=Math.max(0,contPulso-dt*1.6);
    uCont.value=contBase+(regen?0.10+0.05*Math.sin(agora*3.2):0)+contPulso;
    andarFaiscas(dt);desenharFita();
  }
  /* Hórus tomou golpe no meio: some o que está preso nele e o que não saiu */
  function interromper(){
    for(var i=tarefas.length-1;i>=0;i--){var k=tarefas[i];if(k&&(!k.on||!k.solta))encerrar(i);}
    rN=0;fita.visible=false;
  }
  /* fim de round ou de luta: nada passa para a próxima */
  function limpar(){
    while(tarefas.length)encerrar(tarefas.length-1);
    Object.keys(pools).forEach(function(t){pools[t].forEach(soltar);});
    fantasmas.forEach(function(f){f.uso++;mostrarFantasma(f,false);});
    vivos=0;gP.setDrawRange(0,0);pontos.visible=false;rN=0;fita.visible=false;
    regen=false;contPulso=0;uCont.value=contBase;
  }
  function descartar(){
    limpar();if(grupo.parent)grupo.parent.remove(grupo);
    fantasmas.forEach(function(f){f.partes.forEach(function(p){if(p.m.skeleton&&p.m.skeleton.dispose)p.m.skeleton.dispose();});});
    fantasmas.length=0;
    materiais.forEach(function(m){m.dispose();});materiais.length=0;
    plano.dispose();gP.dispose();gR.dispose();ruido.dispose();
    remendos.forEach(function(f){f();});remendos.length=0;
  }

  mapear();montarFantasmas();ligarContorno();lerCamera();
  return {
    atualizar:atualizar,golpe:golpe,impacto:impacto,ki:ki,especial:especial,ultimate:ultimate,
    entrada:entrada,dash:dash,agarrao:agarrao,passiva:passiva,
    interromper:interromper,limpar:limpar,descartar:descartar,
    alvo:function(x){alvo=x||null;},
    brilho:function(v){uB.value=v;},
    contorno:function(v){contBase=v;},
    /* chamar no carregamento, para o primeiro golpe não engasgar */
    aquecer:function(r){r=r||o.renderer;if(r&&r.compile)r.compile(cena,camera);}
  };
}
pendurar(HORUS_EFFECTS,'criar',criar);

var api={GUARD_H:GUARD_H,HORUS_MOVEMENT:HORUS_MOVEMENT,HORUS_BASICS:HORUS_BASICS,HORUS_SPECIALS:HORUS_SPECIALS,HORUS_ULTIMATE_EYE:HORUS_ULTIMATE_EYE,HORUS_ULTIMATE_SUPREME:HORUS_ULTIMATE_SUPREME,HORUS_GRAB_KEYS:HORUS_GRAB_KEYS,HORUS_GRAB_WHIFF_KEYS:HORUS_GRAB_WHIFF_KEYS,HORUS_EFFECTS:HORUS_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.HorusAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
