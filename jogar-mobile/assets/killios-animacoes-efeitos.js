/* Gods X Gods: Eternal War — Killios: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (teste-jogavel-reed-e-killios/index.html)
 * em 22/12/2026. NÃO inventa golpe, dano, alcance ou tempo: os keyframes,
 * durações, janelas ativas, alcances, empurrões, reações, cooldowns e
 * valores abaixo são os que já estão no jogo.
 * Killios: 1,80 m, 1.050 HP, velocidade normal (1,0x), caçador de deuses,
 * corpo a corpo SEM arma, sempre os dois punhos fechados, cabelo roxo
 * claro/lilás espetado, roupa preta com detalhes roxos, munhequeiras roxas.
 * Cor dele: roxo elétrico vivo (0x9333ff), luz roxa clara 0xc07dff,
 * roxo profundo 0x4c0d99. Energia dele é RAIO roxo elétrico estalando em
 * zigue-zague emanando do corpo e principalmente dos punhos fechados —
 * não é chama e não é aura genérica igual à dos outros lutadores.
 * Básicos: jab, cruzado, soco pesado, chute baixo, joelhada aérea e
 * chute circular. Agarrão atual: arremesso por cima do ombro, com
 * impacto roxo na queda do oponente.
 * Especiais: Gorilla Punch, Knuckle Shot e Brachius Strike.
 * Ultimates: Ragnarok Knucklestorm (com o Bjorn) e Galaxy Miltstein
 * (SEM Bjorn).
 * Passiva Bjorn's Rage: quanto menos vida, mais dano nos socos
 * (fórmula atual no código: até +35% conforme a vida perdida, só em
 * básicos/especiais — valor de gameplay, não mexer).
 * Clipes Mixamo existentes do Killios (assets/mixamo-clips.json):
 * idle, walk, run, jump, block, hit, ko, atkLight, atkMed, atkHeavy,
 * atkLow, atkAir, kick, dodge, gorilla, brachius, ragnarok, knuckle,
 * looking, grabThrow, grabThrown, galaxy.
 * Guarda parada aprovada: punhos fechados altos protegendo o rosto,
 * pernas afastadas, tronco levemente inclinado, pronto para entrar.
 *
 * CAMADA VISUAL (não altera gameplay; as exportações são as mesmas):
 *   var fx = KilliosAnimacoesEfeitos.KILLIOS_EFFECTS.create(THREE, scene);
 *   fx.bind(modeloDoKillios);
 *   fx.update(dt, {x,y,dir,hp,hpMax,state,move,phase,u,foe:{x,y}});
 *   fx.hit('heavy', {x,y,blocked});
 *   fx.reset();    // começo e fim de cada luta
 *   fx.dispose();  // ao descarregar o Killios
 * move: light med heavy low air kick gorilla knuckle brachius ragnarok
 *       galaxy dash grab (ou null). u: progresso 0..1 do golpe ou da fase.
 * phase: 'dash' | 'cine' | 'recover' (só nos ultimates).
 * hit: os mesmos ids, mais 'grabLand' (queda do arremesso) e 'land' (pouso).
 *      Em 'ragnarok' e 'galaxy', chamar UMA vez, na explosão final.
 * Opcionais em update: proj:{x,y} (posição real do Brachius; null = acabou),
 *      bjorn:{x,y,z,alpha,eyeX,eyeY} (posição da arte aprovada do Bjorn).
 * Convenção: luta no eixo X, altura em Y, câmera lateral olhando de +Z.
 * Custo: 1 malha, 1 material, 1 draw call, no máximo 1.100 quads.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
var GUARD_K={hipsY:-0.13,hipsYaw:0.10,armPL:0.92,armPR:0.58,foreL:1.28,foreR:1.52,abdL:-0.22,abdR:-0.28,thighL:0.52,thighR:-0.42,kneeL:0.58,kneeR:0.42,toeL:0.06,toeR:0.22,spinePitch:0.14,spineYaw:0.22,headPitch:0.04};
var KILLIOS_MOVEMENT={height:1.80,hp:1050,speedMultiplier:1.0,color:0x9333ff,colorLight:0xc07dff,colorDeep:0x4c0d99,dash:{distance:1.55,duration:0.19,cooldown:0.50,visual:'raios roxos elétricos estalando em zigue-zague ao redor do corpo e dos punhos fechados, com rescaldo elétrico, sem assobio'},grab:{visual:'arremesso por cima do ombro, impacto roxo no solo na queda do oponente',clip:'grabThrow'},passive:{name:"Bjorn's Rage",visual:'raios roxos mais intensos conforme a vida cai, sem mudar a fórmula de dano'},clips:{idle:'idle',walk:'walk',run:'run',jump:'jump',block:'block',hit:'hit',ko:'ko',atkLight:'atkLight',atkMed:'atkMed',atkHeavy:'atkHeavy',atkLow:'atkLow',atkAir:'atkAir',kick:'kick',dodge:'dodge',gorilla:'gorilla',knuckle:'knuckle',brachius:'brachius',ragnarok:'ragnarok',galaxy:'galaxy',grabThrow:'grabThrow',grabThrown:'grabThrown',looking:'looking'},
 // Camada opcional para poses vindas de sampleKeys (não usar sobre clipes Mixamo).
 motion:{overlay:killiosMotionOverlay,blend:killiosPoseBlend}};
var KILLIOS_BASICS=
{
          light: { label: 'jab', dur: 0.26, a0: 0.34, a1: 0.58, reach: 0.98, push: 1.5, react: 0.16, lunge: 0.6, power: 0.5, h: 'mid', anchor: 'handL', trailW: 0.075, keys: expandKeys([
            [0, GUARD_K],
            [0.30, { armPL: 0.35, foreL: 0.85, armPR: 0.30, foreR: 0.7, spineYaw: 0.15, thighL: 0.20, kneeL: 0.22, thighR: -0.12, kneeR: 0.18 }],
            [0.50, { armPL: 1.55, foreL: 0.03, abdL: 0.30, armPR: 0.58, foreR: 1.52, abdR: -0.30, spineYaw: -0.30, hipsYaw: -0.16, spinePitch: 0.14, thighL: 0.58, kneeL: 0.52, thighR: -0.46, kneeR: 0.36, toeR: 0.26, hipsY: -0.13 }],
            [1, GUARD_K]
          ]) },
          med: { label: 'cruzado', dur: 0.37, a0: 0.40, a1: 0.62, reach: 1.08, push: 2.7, react: 0.24, lunge: 0.9, power: 0.75, h: 'mid', anchor: 'handR', trailW: 0.085, keys: expandKeys([
            [0, GUARD_K],
            [0.32, { armPR: 0.25, foreR: 0.95, armPL: 0.35, foreL: 0.7, spineYaw: 0.34, hipsYaw: 0.20, spinePitch: 0.02, thighR: 0.15, kneeR: 0.20, thighL: 0.14, kneeL: 0.20 }],
            [0.54, { armPR: 1.60, foreR: 0.03, abdR: 0.30, armPL: 0.72, foreL: 1.45, abdL: -0.26, spineYaw: -0.32, hipsYaw: -0.34, spinePitch: 0.16, thighL: 0.62, kneeL: 0.56, thighR: -0.50, kneeR: 0.34, toeR: 0.30, hipsY: -0.14 }],
            [1, GUARD_K]
          ]) },
          heavy: { label: 'soco pesado', dur: 0.58, a0: 0.48, a1: 0.70, reach: 1.12, push: 4.8, react: 0.38, lunge: 1.0, power: 1.0, h: 'mid', anchor: 'handR', trailW: 0.11, keys: expandKeys([
            [0, GUARD_K],
            [0.40, { armPR: -0.65, foreR: 1.15, armPL: 0.40, foreL: 0.7, spineYaw: 0.52, hipsYaw: 0.30, spinePitch: -0.12, headPitch: -0.10, thighL: 0.18, thighR: -0.14, kneeL: 0.22, kneeR: 0.18 }],
            [0.60, { armPR: 1.66, foreR: 0.02, abdR: 0.35, armPL: 0.74, foreL: 1.48, abdL: -0.28, spineYaw: -0.42, hipsYaw: -0.42, spinePitch: 0.22, hipsY: -0.16, thighL: 0.70, kneeL: 0.60, thighR: -0.56, kneeR: 0.32, toeR: 0.34 }],
            [1, GUARD_K]
          ]) },
          low: { label: 'chute baixo', dur: 0.42, a0: 0.40, a1: 0.64, reach: 1.15, push: 2.4, react: 0.25, lunge: 0.4, power: 0.65, h: 'low', anchor: 'footL', trailW: 0.09, keys: expandKeys([
            [0, GUARD_K],
            [0.32, { hipsY: -0.33, thighR: 0.80, kneeR: 1.15, thighL: 0.55, kneeL: 0.70, toeL: 0.10, toeR: 0.10, spinePitch: 0.34, armPL: 0.55, foreL: 0.35, armPR: 0.30, foreR: 0.50, spineYaw: 0.20 }],
            [0.55, { hipsY: -0.34, thighR: 0.85, kneeR: 1.10, thighL: 1.00, kneeL: 0.12, toeL: 0.25, toeR: 0.10, spinePitch: 0.38, hipsYaw: -0.30, spineYaw: -0.30, armPL: 0.70, foreL: 0.30, armPR: 0.35, foreR: 0.45 }],
            [1, GUARD_K]
          ]) },
          air: { label: 'joelhada aérea', dur: 0.34, a0: 0.30, a1: 0.66, reach: 1.00, push: 3.0, react: 0.27, lunge: 0, power: 0.8, h: 'air', anchor: 'legR', trailW: 0.10, keys: expandKeys([
            [0, { thighR: 0.40, kneeR: 0.70, thighL: -0.20, kneeL: 0.40, armPL: 0.40, armPR: 0.40, foreL: 0.60, foreR: 0.60, spinePitch: 0.05 }],
            [0.48, { thighR: 1.20, kneeR: 1.55, thighL: -0.35, kneeL: 0.55, toeL: 0.20, armPL: 0.65, armPR: 0.65, foreL: 0.50, foreR: 0.50, spinePitch: 0.16, hipsY: -0.02 }],
            [1, { thighR: 0.60, kneeR: 0.90, thighL: -0.25, kneeL: 0.50, armPL: 0.35, armPR: 0.35, foreL: 0.55, foreR: 0.55, spinePitch: 0.08 }]
          ]) },
          kick: { label: 'chute circular', dur: 0.44, a0: 0.42, a1: 0.64, reach: 1.25, push: 3.2, react: 0.27, lunge: 0.6, power: 0.78, h: 'mid', anchor: 'footR', trailW: 0.095, keys: expandKeys([
            [0, GUARD_K],
            [0.34, { thighR: 0.55, kneeR: 1.15, thighL: 0.05, kneeL: 0.14, hipsYaw: 0.22, spineYaw: 0.20, spinePitch: -0.02, armPR: -0.20, foreR: 0.5, armPL: 0.40, foreL: 0.55, hipsY: -0.03 }],
            [0.56, { thighR: 1.18, kneeR: 0.10, toeR: 0.30, thighL: 0.02, kneeL: 0.10, hipsYaw: -0.38, spineYaw: -0.30, spinePitch: -0.08, armPR: -0.50, foreR: 0.50, armPL: 0.55, foreL: 0.55, hipsY: -0.015 }],
            [1, GUARD_K]
          ]) }
};
var KILLIOS_SPECIALS=
{
          // Gorilla Punch (Pedro): o punho emana energia roxa etérea;
          // ao acertar, empurra o oponente por METADE da arena
          // (3,3 = (ARENA_MAX-ARENA_MIN)/2, ver applyGorillaHit),
          // com a energia destruindo o solo por todo o caminho até
          // onde ele para. react longo cobre o deslize + recuperação.
          gorilla: { label: 'Gorilla Punch', type: 'dash', dur: 0.53, a0: 0.28, a1: 0.68, cd: 0.6, push: 4.8, react: 1.02, power: 1.0, reach: 1.05, dashSpeed: 5.0, anchor: 'handR', trailW: 0.20, keys: expandKeys([
            [0, GUARD_K],
            [0.26, { hipsY: -0.10, thighL: 0.45, kneeL: 0.55, thighR: 0.30, kneeR: 0.45, spinePitch: 0.22, armPR: -0.55, foreR: 1.10, armPL: 0.40, foreL: 0.65, spineYaw: 0.30, hipsYaw: 0.18 }],
            [0.50, { hipsY: -0.06, thighL: 0.52, kneeL: 0.30, thighR: -0.26, kneeR: 0.20, spinePitch: 0.24, armPR: 1.62, foreR: 0.02, armPL: 0.45, foreL: 0.55, spineYaw: -0.55, hipsYaw: -0.32 }],
            [0.72, { hipsY: -0.05, thighL: 0.48, kneeL: 0.28, thighR: -0.22, kneeR: 0.20, spinePitch: 0.20, armPR: 1.55, foreR: 0.05, armPL: 0.42, foreL: 0.58, spineYaw: -0.48, hipsYaw: -0.28 }],
            [1, GUARD_K]
          ]) },
          // Knuckle Shot (Pedro): o chute libera energia roxa eterea
          // e destruidora emanando dos pes do Killios (aura no pe do
          // chute + anel de energia no pe de apoio, ver updateKnuckleFx)
          // e AFASTA o oponente um pouco (~1,4 m deslizando para tras
          // com um pulinho baixo, ver applyKnuckleHit) — bem menos que
          // a metade da arena do Gorilla Punch.
          knuckle: { label: 'Knuckle Shot', type: 'launchKick', dur: 0.49, a0: 0.38, a1: 0.64, cd: 0.6, push: 4.2, react: 0.52, power: 1.0, reach: 1.22, launchVy: 2.7, anchor: 'footR', trailW: 0.18, keys: expandKeys([
            [0, GUARD_K],
            [0.32, { thighR: 0.70, kneeR: 1.30, thighL: 0.06, kneeL: 0.16, hipsYaw: 0.26, spineYaw: 0.24, spinePitch: 0.0, armPR: -0.25, foreR: 0.55, armPL: 0.42, foreL: 0.55, hipsY: -0.04 }],
            [0.54, { thighR: 1.45, kneeR: 0.10, toeR: 0.30, thighL: 0.04, kneeL: 0.12, hipsYaw: -0.30, spineYaw: -0.26, spinePitch: -0.14, headPitch: -0.06, armPR: -0.55, foreR: 0.50, armPL: 0.58, foreL: 0.55, hipsY: -0.02 }],
            [1, GUARD_K]
          ]) },
          // Brachius Strike (Pedro): rajada de energia roxa etérea
          // do tamanho do punho, viajando até metade do alcance do
          // Carmesim Impact (beamLen 9,0 do Reed / 2 = 4,5)
          brachius: { label: 'Brachius Strike', type: 'brachius', dur: 0.92, a0: 0.55, a1: 0.78, spawnU: 0.55, cd: 0.9, push: 5.2, react: 0.43, power: 1.0, anchor: 'handR', trailW: 0.12,
            proj: { speed: 7.5, y: 1.12, range: 4.5 }, keys: expandKeys([
            [0, GUARD_K],
            [0.34, { armPR: -0.85, foreR: 1.25, armPL: 0.42, foreL: 0.65, spineYaw: 0.58, hipsYaw: 0.34, spinePitch: -0.14, headPitch: -0.10, thighL: 0.20, thighR: -0.16, kneeL: 0.24, kneeR: 0.20, hipsY: -0.02 }],
            [0.52, { armPR: -0.95, foreR: 1.30, armPL: 0.45, foreL: 0.60, spineYaw: 0.64, hipsYaw: 0.38, spinePitch: -0.16, headPitch: -0.12, thighL: 0.22, thighR: -0.18, kneeL: 0.26, kneeR: 0.20 }],
            [0.64, { armPR: 1.66, foreR: 0.02, armPL: 0.48, foreL: 0.55, spineYaw: -0.66, hipsYaw: -0.40, spinePitch: 0.22, hipsY: -0.06, thighL: 0.50, kneeL: 0.32, thighR: -0.30, kneeR: 0.20 }],
            [0.80, { armPR: 1.60, foreR: 0.04, armPL: 0.46, foreL: 0.58, spineYaw: -0.60, hipsYaw: -0.36, spinePitch: 0.20, hipsY: -0.055, thighL: 0.46, kneeL: 0.30, thighR: -0.27, kneeR: 0.20 }],
            [1, GUARD_K]
          ]) }
};
var KILLIOS_ULTIMATE_RAGNAROK=
{
          id: 'ragnarok', label: 'Ragnarok Knucklestorm',
          dashDur: 0.42, cineDur: 2.6, recoverDur: 0.9, cd: 6,
          dashSpeed: 5.4, reach: 0.80, power: 1.0, anchor: 'handR', trailW: 0.14,
          dashKeys: expandKeys([
            [0, GUARD_K],
            [0.35, { hipsY: -0.10, thighL: 0.45, kneeL: 0.55, thighR: 0.30, kneeR: 0.45, spinePitch: 0.22, armPR: -0.55, foreR: 1.10, armPL: 0.40, foreL: 0.65, spineYaw: 0.30, hipsYaw: 0.18 }],
            [0.62, { hipsY: -0.06, thighL: 0.52, kneeL: 0.30, thighR: -0.26, kneeR: 0.20, spinePitch: 0.24, armPR: 1.62, foreR: 0.02, armPL: 0.45, foreL: 0.55, spineYaw: -0.55, hipsYaw: -0.32 }],
            [1, { hipsY: -0.05, thighL: 0.44, kneeL: 0.28, thighR: -0.2, kneeR: 0.2, spinePitch: 0.18, armPR: 1.45, foreR: 0.1, armPL: 0.42, foreL: 0.58, spineYaw: -0.42, hipsYaw: -0.24 }]
          ]),
          cineKeys: expandKeys([
            [0, { hipsY: -0.05, thighL: 0.44, kneeL: 0.28, thighR: -0.2, kneeR: 0.2, spinePitch: 0.18, armPR: 1.45, foreR: 0.1, armPL: 0.42, foreL: 0.58, spineYaw: -0.42, hipsYaw: -0.24 }],
            [0.16, { armPL: -0.9, armPR: -0.9, foreL: 0.25, foreR: 0.25, abdL: 0.35, abdR: 0.35, spinePitch: -0.22, headPitch: -0.30, spineYaw: 0, thighL: 0.24, kneeL: 0.26, thighR: -0.16, kneeR: 0.2, hipsY: 0.01 }],
            [0.30, { armPL: -0.85, armPR: -0.85, foreL: 0.3, foreR: 0.3, abdL: 0.32, abdR: 0.32, spinePitch: -0.18, headPitch: -0.26, thighL: 0.24, kneeL: 0.26, thighR: -0.16, kneeR: 0.2 }],
            [0.42, { armPL: 1.55, foreL: 0.04, armPR: 0.4, foreR: 0.7, spineYaw: -0.35, hipsYaw: -0.2, spinePitch: 0.16, thighL: 0.4, kneeL: 0.3, thighR: -0.24, kneeR: 0.2, hipsY: -0.05 }],
            [0.54, { armPR: 1.6, foreR: 0.03, armPL: 0.42, foreL: 0.65, spineYaw: -0.5, hipsYaw: -0.3, spinePitch: 0.18, thighL: 0.44, kneeL: 0.3, thighR: -0.26, kneeR: 0.2, hipsY: -0.05 }],
            [0.66, { armPL: 1.55, foreL: 0.04, armPR: 0.4, foreR: 0.7, spineYaw: -0.35, hipsYaw: -0.2, spinePitch: 0.16, thighL: 0.4, kneeL: 0.3, thighR: -0.24, kneeR: 0.2, hipsY: -0.05 }],
            [0.78, { armPR: 1.66, foreR: 0.02, armPL: 0.48, foreL: 0.55, spineYaw: -0.62, hipsYaw: -0.38, spinePitch: 0.22, hipsY: -0.06, thighL: 0.5, kneeL: 0.32, thighR: -0.3, kneeR: 0.2 }],
            [1, GUARD_K]
          ]),
          recoverKeys: expandKeys([
            [0, { armPR: 0.9, foreR: 0.6, spineYaw: -0.3, spinePitch: 0.26, headPitch: 0.14, armPL: 0.35, foreL: 0.7, thighL: 0.32, kneeL: 0.3, thighR: -0.18, kneeR: 0.22, hipsY: -0.06 }],
            [0.55, { armPR: 0.6, foreR: 0.6, spineYaw: -0.16, spinePitch: 0.18, headPitch: 0.10, armPL: 0.32, foreL: 0.62, thighL: 0.26, kneeL: 0.26, thighR: -0.15, kneeR: 0.2, hipsY: -0.04 }],
            [1, GUARD_K]
          ])
};
var KILLIOS_ULTIMATE_GALAXY=
{

        id: 'galaxy', label: 'Galaxy Miltstein',
        dashDur: 0.01, cineDur: 2.6, recoverDur: 0.7, cd: 8,
        dashSpeed: 0, reach: 0, power: 1.0, anchor: 'handR', trailW: 0.13,
        dashKeys: expandKeys([[0, GUARD_K], [1, GUARD_K]]),
        cineKeys: expandKeys([[0, GUARD_K], [1, GUARD_K]]),
        recoverKeys: expandKeys([[0, GUARD_K], [1, GUARD_K]])
};
var KILLIOS_EFFECTS={
 basics:{visual:'rastro roxo elétrico curto seguindo punho/pé, faíscas roxas e impacto proporcional ao peso; pesado com carga de raios no punho bem mais imponente que o jab; chute circular com arco roxo legível',trailWidths:{light:0.075,med:0.085,heavy:0.11,low:0.09,air:0.10,kick:0.095}},
 gorillaPunch:{visual:'punho emanando energia roxa etérea com filetes de raio e anéis ao redor, crescendo na carga e no avanço; acertando, frente de energia roxa colada no peito do oponente empurrando por metade da arena, trincheira escura com rachaduras roxas brilhantes se abrindo no solo atrás dele e detritos voando até onde ele para; defendendo, empurrão é metade, solo destrói igual',shoveDistance:3.3,shoveDistanceBlocked:1.65,shoveDuration:0.78,shoveDurationBlocked:0.55,impactSparks:30,impactSparksLight:16,impactFlash:1.5,groundFlash:1.1,debris:14,hitstop:0.085,cameraShake:0.11},
 knuckleShot:{visual:'energia roxa etérea destruidora emanando dos pés: aura crescendo no pé do chute e anel de energia no pé de apoio, faíscas roxas dos dois pés; acertando afasta o oponente cerca de 1,4 m para trás com pulinho baixo e solo destruído no contato',pushDistance:1.4,impactSparks:30,impactSparksLight:16,impactFlash:1.35,groundFlash:0.9,debris:9,hitstop:0.07,cameraShake:0.09},
 brachiusStrike:{visual:'rajada de energia roxa etérea do tamanho do punho nascendo no punho direito já desprendida dele, núcleo brilhante roxo com faíscas e gotas de energia, viajando até metade da arena',spawn:{xOffset:0.62,y:1.12,speed:7.5,range:4.5},impactSparks:22,impactSparksLight:12,impactFlash:0.95},
 ragnarokKnucklestorm:{visual:'Bjorn gigante de energia roxa translúcida atrás do Killios a partir da arte aprovada (juba elétrica, olho brilhando, presas, garras e raios roxos ao redor), chuva de punhos de energia roxa com nós dos dedos caindo sobre o oponente e explosão final jogando longe; Bjorn se dissipa em fade na explosão',bjorn:{width:4.3,height:2.87,haloWidth:4.55,haloHeight:3.03,bolts:5,fadeOut:0.38},energyFists:16},
 galaxyMiltstein:{visual:'galáxia roxa pequena girando ao redor do punho fechado: pontos em espiral de três braços, núcleo brilhante, anéis inclinados, estrelas e raios roxos; avanço e soco carregado explodindo em energia roxa, jogando o oponente longe e rachando o chão com fitas escuras e brilho roxo irradiando do impacto; sem Bjorn neste ultimate',galaxy:{points:260,arms:3,coreRadius:0.085,ringRadii:[0.34,0.46]},groundCrack:{branches:9}},
 // Ajuste no aparelho: 1 = padrão. Só visual, pode mudar com o jogo rodando.
 tuning:{electric:1,trail:1,impact:1,ground:1,ultimate:1,rim:1,quality:1},
 create:createKilliosFx
};

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */
function clamp01(v){return v<0?0:v>1?1:v;}
function easeOut(t){t=1-clamp01(t);return 1-t*t*t;}
function hash1(n){var s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s);}
function addPose(o,n,v){o[n]=(o[n]||0)+v;}

/* Peso e respiro somados por cima da pose já amostrada. Nos golpes o ajuste
 * é ZERO dentro da janela ativa e volta a zero no fim: a pose de contato
 * aprovada não muda. st: {state,time,u,phase,vy} (state = estado ou golpe). */
function killiosMotionOverlay(out,st){
 var id=st.state,t=st.time||0,u=clamp01(st.u||0),s,k,q,p,d;
 if(id==='idle'){
  s=Math.sin(t*2.3);k=Math.sin(t*1.15+0.6);
  addPose(out,'hipsY',-0.007+0.007*s);addPose(out,'spinePitch',0.016*s);addPose(out,'headPitch',-0.012*s);
  addPose(out,'armPL',0.022*s);addPose(out,'armPR',0.018*s);addPose(out,'foreL',-0.016*s);addPose(out,'foreR',-0.014*s);
  addPose(out,'hipsRoll',0.010*k);addPose(out,'spineYaw',0.014*k);
 }else if(id==='walk'||id==='run'){
  p=st.phase!=null?st.phase:t*(id==='run'?11:7);k=id==='run'?1.6:1;s=Math.sin(p);
  addPose(out,'hipsY',-0.016*k*Math.abs(s));addPose(out,'hipsRoll',0.022*k*s);
  addPose(out,'spineYaw',-0.040*k*s);addPose(out,'spinePitch',0.020*k);
 }else if(id==='jump'){
  k=Math.max(-1,Math.min(1,(st.vy||0)/6));
  addPose(out,'spinePitch',-0.05*k);addPose(out,'kneeL',-0.10*k);addPose(out,'kneeR',-0.10*k);addPose(out,'headPitch',-0.04*k);
 }else if(id==='block'){
  k=1-easeOut(u);s=Math.sin(t*2.0);
  addPose(out,'hipsY',-0.022*k);addPose(out,'spinePitch',0.05*k+0.008*s);addPose(out,'kneeL',0.06*k);addPose(out,'kneeR',0.06*k);
 }else if(id==='hit'){
  k=(1-u)*(1-u);
  addPose(out,'spinePitch',-0.15*k);addPose(out,'headPitch',-0.12*k);addPose(out,'spineYaw',0.10*k);addPose(out,'hipsY',-0.020*k);
 }else{
  d=KILLIOS_BASICS[id]||KILLIOS_SPECIALS[id];
  if(d){
   if(u<d.a0){
    k=Math.sin(Math.PI*u/d.a0)*d.power;
    addPose(out,'hipsY',-0.016*k);addPose(out,'spinePitch',-0.030*k);addPose(out,'headPitch',0.018*k);
   }else if(u>d.a1){
    q=(u-d.a1)/(1-d.a1);k=Math.sin(Math.PI*2*q)*(1-q)*d.power;
    addPose(out,'hipsY',-0.018*Math.abs(k));addPose(out,'spineYaw',-0.050*k);addPose(out,'spinePitch',0.034*k);
   }
  }
 }
 return out;
}
function killiosPoseBlend(a,b,k,out){
 k=clamp01(k);k=k*k*(3-2*k);out=out||{};
 for(var i=0;i<POSE_KEYS.length;i++){var n=POSE_KEYS[i],x=a[n]||0;out[n]=x+((b[n]||0)-x)*k;}
 return out;
}

/* ------------------------------------------------------------------ */
/* Motor visual: tudo sai em um único lote dinâmico                     */
/* ------------------------------------------------------------------ */
function createKilliosFx(THREE,scene,opts){
 opts=opts||{};
 var T=KILLIOS_EFFECTS.tuning,PI=Math.PI,TAU=PI*2;
 var GY=opts.groundY||0,MAXQ=1100,Q=1;
 var VIVID=[147,51,255],LIGHT=[192,125,255],DEEP=[76,13,153],DARK=[20,8,34],ROCK=[50,40,64];

 /* ---- lote ---- */
 var P=new Float32Array(MAXQ*12),U=new Float32Array(MAXQ*8),C=new Uint8Array(MAXQ*16),F=new Uint8Array(MAXQ*16);
 var IDX=new Uint16Array(MAXQ*6),nq=0,i0;
 for(i0=0;i0<MAXQ;i0++){IDX[i0*6]=i0*4;IDX[i0*6+1]=i0*4+1;IDX[i0*6+2]=i0*4+2;IDX[i0*6+3]=i0*4;IDX[i0*6+4]=i0*4+2;IDX[i0*6+5]=i0*4+3;}
 var geo=new THREE.BufferGeometry();
 var aP=new THREE.BufferAttribute(P,3),aU=new THREE.BufferAttribute(U,2),aC=new THREE.BufferAttribute(C,4,true),aF=new THREE.BufferAttribute(F,4,true);
 [aP,aU,aC,aF].forEach(function(a){if(a.setUsage)a.setUsage(THREE.DynamicDrawUsage);});
 geo.setAttribute('position',aP);geo.setAttribute('aUv',aU);geo.setAttribute('aCol',aC);geo.setAttribute('aFx',aF);
 geo.setIndex(new THREE.BufferAttribute(IDX,1));geo.setDrawRange(0,0);
 // Mistura pré-multiplicada: o roxo cobre o fundo em vez de só somar luz.
 // Por isso não vira branco em cenário claro nem some em cenário escuro.
 var mat=new THREE.ShaderMaterial({
  vertexShader:[
   'attribute vec2 aUv;','attribute vec4 aCol;','attribute vec4 aFx;',
   'varying vec2 vUv2;','varying vec4 vCol;','varying vec4 vFx;',
   'void main(){vUv2=aUv;vCol=aCol;vFx=aFx;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}'
  ].join('\n'),
  fragmentShader:[
   'varying vec2 vUv2;','varying vec4 vCol;','varying vec4 vFx;',
   'void main(){',
   ' float d=mix(abs(vUv2.y),length(vUv2),vFx.z);',
   ' float halo=clamp(1.0-d,0.0,1.0);halo*=halo;',
   ' float body=1.0-smoothstep(0.40,0.60,d);',
   ' float hard=1.0-smoothstep(0.84,1.0,d);',
   ' float core=(1.0-smoothstep(0.08,0.30,d))*vFx.x;',
   ' float shape=mix(max(halo*0.5,body),hard,vFx.w);',
   ' vec3 rgb=mix(vec3(0.298,0.051,0.60),vCol.rgb,max(body,vFx.w));',
   ' rgb=mix(rgb,vec3(0.86,0.70,1.0),core);',
   ' float a=shape*vCol.a;',
   ' gl_FragColor=vec4(rgb*a,a*vFx.y);',
   '}'
  ].join('\n'),
  transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,
  blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor
 });
 mat.toneMapped=false;mat.forceSinglePass=true;
 var mesh=new THREE.Mesh(geo,mat);
 mesh.name='KilliosFx';mesh.frustumCulled=false;mesh.renderOrder=20;mesh.visible=false;
 scene.add(mesh);

 var cr=0,cg=0,cb=0,fCore=0,fCover=0,fRad=0,fHard=0;
 function pen(c,core,cover,hard){cr=c[0];cg=c[1];cb=c[2];fCore=core;fCover=cover;fHard=hard;}
 function vtx(k,x,y,z,u,v,a){
  var i=k*3;P[i]=x;P[i+1]=y;P[i+2]=z;
  i=k*2;U[i]=u;U[i+1]=v;
  i=k*4;C[i]=cr;C[i+1]=cg;C[i+2]=cb;C[i+3]=a<=0?0:a>=1?255:(a*255)|0;
  F[i]=fCore;F[i+1]=fCover;F[i+2]=fRad;F[i+3]=fHard;
 }
 var SX=new Float32Array(32),SY=new Float32Array(32),SW=new Float32Array(32),SA=new Float32Array(32),NX=new Float32Array(32),NY=new Float32Array(32);
 // Fita pelos pontos SX/SY. ground=true deita a fita no chão (SY vira Z).
 function strip(n,depth,ground){
  if(n<2||nq+n-1>MAXQ)return;
  var i,j,p,q,tx,ty,l,k,ax,ay,bx,by;
  for(i=0;i<n;i++){
   p=i>0?i-1:0;q=i<n-1?i+1:i;tx=SX[q]-SX[p];ty=SY[q]-SY[p];l=Math.sqrt(tx*tx+ty*ty)||1;
   NX[i]=-ty/l;NY[i]=tx/l;
  }
  fRad=0;
  for(i=0;i<n-1;i++){
   j=i+1;k=nq*4;ax=NX[i]*SW[i];ay=NY[i]*SW[i];bx=NX[j]*SW[j];by=NY[j]*SW[j];
   if(ground){
    vtx(k,SX[i]+ax,depth,SY[i]+ay,0,1,SA[i]);vtx(k+1,SX[i]-ax,depth,SY[i]-ay,0,-1,SA[i]);
    vtx(k+2,SX[j]-bx,depth,SY[j]-by,1,-1,SA[j]);vtx(k+3,SX[j]+bx,depth,SY[j]+by,1,1,SA[j]);
   }else{
    vtx(k,SX[i]+ax,SY[i]+ay,depth,0,1,SA[i]);vtx(k+1,SX[i]-ax,SY[i]-ay,depth,0,-1,SA[i]);
    vtx(k+2,SX[j]-bx,SY[j]-by,depth,1,-1,SA[j]);vtx(k+3,SX[j]+bx,SY[j]+by,depth,1,1,SA[j]);
   }
   nq++;
  }
 }
 function dot(x,y,z,rx,ry,a){
  if(nq>=MAXQ)return;
  var k=nq*4;fRad=255;
  vtx(k,x-rx,y+ry,z,-1,1,a);vtx(k+1,x-rx,y-ry,z,-1,-1,a);vtx(k+2,x+rx,y-ry,z,1,-1,a);vtx(k+3,x+rx,y+ry,z,1,1,a);
  nq++;
 }
 function line(x0,y0,w0,a0,x1,y1,w1,a1,z){
  SX[0]=x0;SY[0]=y0;SW[0]=w0;SA[0]=a0;SX[1]=x1;SY[1]=y1;SW[1]=w1;SA[1]=a1;strip(2,z,false);
 }
 // Raio em zigue-zague de verdade: alterna o lado a cada ponto.
 function bolt(x0,y0,x1,y1,z,w,a,amp,seed,n){
  var dx=x1-x0,dy=y1-y0,l=Math.sqrt(dx*dx+dy*dy),i,t,o,nx,ny;
  if(l<0.01)return;
  nx=-dy/l;ny=dx/l;
  for(i=0;i<=n;i++){
   t=i/n;o=(i===0||i===n)?0:((i&1)?1:-1)*amp*(0.3+0.7*hash1(seed+i*3.7));
   SX[i]=x0+dx*t+nx*o;SY[i]=y0+dy*t+ny*o;SW[i]=w*(1-0.6*t);SA[i]=a;
  }
  strip(n+1,z,false);
 }
 function arc(cx,cy,z,rx,ry,tilt,a0,span,w,a,amp,seed,n,closed){
  var ct=Math.cos(tilt),st=Math.sin(tilt),i,t,an,q,k,ex,ey,e;
  for(i=0;i<=n;i++){
   t=i/n;an=a0+span*t;q=closed?i%n:i;k=1+((q&1)?1:-1)*amp*hash1(seed+q*2.3);
   ex=Math.cos(an)*rx*k;ey=Math.sin(an)*ry*k;e=closed?1:Math.sin(PI*(0.08+0.84*t));
   SX[i]=cx+ex*ct-ey*st;SY[i]=cy+ex*st+ey*ct;SW[i]=w*(closed?1:0.35+0.65*e);SA[i]=a*e;
  }
  strip(n+1,z,false);
 }
 function groundRing(cx,cz,r,w,a,amp,seed,n){
  var i,q,k,an;
  for(i=0;i<=n;i++){
   q=i%n;an=TAU*q/n;k=r*(1+((q&1)?1:-1)*amp*hash1(seed+q*2.3));
   SX[i]=cx+Math.cos(an)*k;SY[i]=cz+Math.sin(an)*k*0.7;SW[i]=w;SA[i]=a;
  }
  strip(n+1,GY+0.022,true);
 }

 /* ---- estado ---- */
 var rs=19840731;
 function rnd(){rs=(rs*16807)%2147483647;return rs/2147483647;}
 var EMPTY={},time=0,tick=0,pulse=false,pulseT=0,dir=1,rage=0,foeX=1.2,foeY=0,hasFoe=false;
 var lastMove='',lastPhase='',lastU=0,chargeNow=0,residual=0,fistSpd=0,hasPrev=false,moveSign=1;
 var bjEnd=-1,gxEnd=-1;

 /* ---- pools fixos ---- */
 var SPN=96,SP=new Float32Array(SPN*10),spI=0;   // x y z vx vy idade vida larg grav semente
 var DBN=30,DB=new Float32Array(DBN*10),dbI=0;   // x y z vx vy idade vida tam rot giro
 var CRN=40,CK=new Float32Array(CRN*8),ckI=0;    // x z ang comp larg semente idade vida
 var RGN=10,RG=new Float32Array(RGN*10),rgI=0;   // x y z r0 r1 larg idade vida chao semente
 var FLN=10,FL=new Float32Array(FLN*9),flI=0;    // x y z raio idade vida pontas semente alfa
 var GHN=4,GH=new Float32Array(GHN*24),ghI=0,ghT=0;
 var TRN={on:false,x0:0,x1:0,z:0,age:0,seed:0};
 var SH={on:false,t:0,dur:1,dist:0,d:1,x0:0,last:0,blocked:false};
 var PR={on:false,x:0,y:0,d:1,dist:0};

 function spark(x,y,z,vx,vy,life,w,g){
  var i=spI*10;spI=(spI+1)%SPN;
  SP[i]=x;SP[i+1]=y;SP[i+2]=z;SP[i+3]=vx;SP[i+4]=vy;SP[i+5]=0;SP[i+6]=life;SP[i+7]=w;SP[i+8]=g;SP[i+9]=rnd()*50;
 }
 function burst(x,y,z,n,spd,dx,spread,w,life){
  n=Math.round(n*T.impact*Q);
  var base=dx===0?PI/2:(dx>0?0:PI),k,a,v;
  for(k=0;k<n;k++){
   a=base+(rnd()-0.5)*spread;v=spd*(0.35+0.65*rnd());
   spark(x,y,z+(rnd()-0.5)*0.12,Math.cos(a)*v,Math.sin(a)*v+spd*0.12,life*(0.6+0.4*rnd()),w*(0.6+0.6*rnd()),7);
  }
 }
 function debris(x,z,n,dx,pow){
  n=Math.round(n*T.ground*Q);
  for(var k=0;k<n;k++){
   var i=dbI*10;dbI=(dbI+1)%DBN;
   DB[i]=x+(rnd()-0.5)*0.3;DB[i+1]=GY+0.04;DB[i+2]=z+(rnd()-0.5)*0.35;
   DB[i+3]=dx*pow*0.45*rnd()+(rnd()-0.5)*pow*0.6;DB[i+4]=pow*(0.55+0.6*rnd());
   DB[i+5]=0;DB[i+6]=0.55+0.35*rnd();DB[i+7]=0.022+0.034*rnd();DB[i+8]=rnd()*TAU;DB[i+9]=(rnd()-0.5)*18;
  }
 }
 function crack(x,z,ang,len,w,life){
  var i=ckI*8;ckI=(ckI+1)%CRN;
  CK[i]=x;CK[i+1]=z;CK[i+2]=ang;CK[i+3]=len;CK[i+4]=w;CK[i+5]=rnd()*90;CK[i+6]=0;CK[i+7]=life;
 }
 function groundBreak(x,z,k,len,w,life){
  if(T.ground<=0)return;
  var o=rnd()*TAU;
  for(var i=0;i<k;i++)crack(x,z,o+TAU*i/k+(rnd()-0.5)*0.4,len*(0.65+0.5*rnd()),w,life);
 }
 function ring(x,y,z,r0,r1,w,life,ground){
  var i=rgI*10;rgI=(rgI+1)%RGN;
  RG[i]=x;RG[i+1]=y;RG[i+2]=z;RG[i+3]=r0;RG[i+4]=r1;RG[i+5]=w;RG[i+6]=0;RG[i+7]=life;RG[i+8]=ground?1:0;RG[i+9]=rnd()*40;
 }
 function flash(x,y,z,r,life,spikes,al){
  var i=flI*9;flI=(flI+1)%FLN;
  FL[i]=x;FL[i+1]=y;FL[i+2]=z;FL[i+3]=r;FL[i+4]=0;FL[i+5]=life;FL[i+6]=spikes;FL[i+7]=rnd()*60;FL[i+8]=al;
 }

 /* ---- articulações ---- */
 // 0 cabeça 1 peito 2 quadril 3 punhoE 4 punhoD 5 cotoveloE 6 cotoveloD 7 péE 8 péD 9 joelhoE 10 joelhoD
 var JN=['head','chest','hips','handL','handR','elbowL','elbowR','footL','footR','kneeL','kneeR'];
 var BN=[['Head'],['Spine2','Spine1','Spine'],['Hips'],['LeftHand'],['RightHand'],['LeftForeArm'],['RightForeArm'],['LeftToeBase','LeftFoot'],['RightToeBase','RightFoot'],['LeftLeg'],['RightLeg']];
 var ESX=[0.06,0.04,0,0.42,0.26,0.30,0.10,0.34,-0.32,0.26,-0.14],ESY=[1.66,1.32,0.95,1.42,1.40,1.16,1.12,0.06,0.06,0.50,0.48];
 var JX=new Float32Array(11),JY=new Float32Array(11),JZ=new Float32Array(11);
 var bones=[null,null,null,null,null,null,null,null,null,null,null],rank=[9,9,9,9,9,9,9,9,9,9,9],model=null;
 var ANCH={handL:3,handR:4,footL:7,footR:8,legR:10,legL:9};
 var SRC=[1,1,1,5,6,1,1,9,10,2,2];
 var PAIRS=[[1,6],[6,4],[1,5],[5,3],[2,10],[10,8],[2,9],[9,7],[1,2]];
 function readJoints(s){
  var bx=s.x||0,by=s.y||0,bz=s.z||0,i,e,p;
  if(model&&model.updateWorldMatrix)model.updateWorldMatrix(true,true);
  for(i=0;i<11;i++){
   if(bones[i]){e=bones[i].matrixWorld.elements;JX[i]=e[12];JY[i]=e[13];JZ[i]=e[14];}
   else{JX[i]=bx+ESX[i]*dir;JY[i]=by+ESY[i];JZ[i]=bz;}
  }
  // O osso da mão fica no pulso: avança até o centro do punho fechado.
  for(i=3;i<5;i++)if(bones[i]&&bones[i+2]){
   JX[i]+=(JX[i]-JX[i+2])*0.30;JY[i]+=(JY[i]-JY[i+2])*0.30;JZ[i]+=(JZ[i]-JZ[i+2])*0.30;
  }
  if(s.points)for(i=0;i<11;i++){p=s.points[JN[i]];if(p){JX[i]=p.x;JY[i]=p.y;JZ[i]=p.z||0;}}
 }

 /* ---- contorno roxo e sombra colorida no corpo ---- */
 var rimU={value:0},patched=[];
 var RIM=[
  '{',
  ' float kFr=1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0);',
  ' float kLum=dot(gl_FragColor.rgb,vec3(0.299,0.587,0.114));',
  ' gl_FragColor.rgb+=vec3(0.050,0.018,0.090)*(1.0-clamp(kLum*2.4,0.0,1.0))*min(uKilliosRim,1.0);',
  ' gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(0.576,0.200,1.0),smoothstep(0.62,0.94,kFr)*clamp(uKilliosRim,0.0,1.0)*0.85);',
  '}'
 ].join('\n');
 function patch(m){
  if(!m||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return;
  m.userData=m.userData||{};
  if(m.userData.killiosRim)return;
  var prev=m.onBeforeCompile,key=m.customProgramCacheKey,base=key?key.call(m):'';
  m.userData.killiosRim=true;
  m.onBeforeCompile=function(sh,r){
   if(prev)prev.call(m,sh,r);
   sh.uniforms.uKilliosRim=rimU;
   sh.fragmentShader='uniform float uKilliosRim;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',RIM+'\n#include <dithering_fragment>');
  };
  if(key)m.customProgramCacheKey=function(){return base+'|killios-rim';};
  m.needsUpdate=true;
  patched.push({m:m,prev:prev,key:key});
 }
 function unbind(){
  patched.forEach(function(p){
   p.m.onBeforeCompile=p.prev;if(p.key)p.m.customProgramCacheKey=p.key;
   p.m.userData.killiosRim=false;p.m.needsUpdate=true;
  });
  patched.length=0;model=null;
  for(var i=0;i<11;i++){bones[i]=null;rank[i]=9;}
 }
 function bind(root){
  unbind();model=root||null;
  if(!model)return fx;
  model.traverse(function(o){
   var nm,k,l;
   if(o.isMesh){
    if(o.material&&opts.rim!==false){if(Array.isArray(o.material))o.material.forEach(patch);else patch(o.material);}
    return;
   }
   nm=(o.name||'').replace(/^.*mixamorig\d*[:_]?/i,'');
   for(k=0;k<11;k++){l=BN[k].indexOf(nm);if(l>=0&&l<rank[k]){bones[k]=o;rank[k]=l;}}
  });
  hasPrev=false;
  return fx;
 }

 /* ---- rastros ---- */
 var TL=0.12;
 function newTrail(){return{x:new Float32Array(12),y:new Float32Array(12),t:new Float32Array(12),n:0,z:0,w:0.08,al:1};}
 var trA=newTrail(),trB=newTrail();
 function trailPush(tr,j,w,al){
  var i;
  if(tr.n===12){for(i=1;i<12;i++){tr.x[i-1]=tr.x[i];tr.y[i-1]=tr.y[i];tr.t[i-1]=tr.t[i];}tr.n=11;}
  tr.x[tr.n]=JX[j];tr.y[tr.n]=JY[j];tr.t[tr.n]=0;tr.n++;tr.z=JZ[j]-0.03;tr.w=w;tr.al=al;
 }
 function cr4(a,b,c,d,t){return 0.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);}
 function trailDraw(tr,dt){
  var i,k,drop=0,n,m,f,t,a,b,c,d,q,al;
  for(i=0;i<tr.n;i++){tr.t[i]+=dt;if(tr.t[i]>TL)drop=i+1;}
  if(drop){for(i=drop;i<tr.n;i++){tr.x[i-drop]=tr.x[i];tr.y[i-drop]=tr.y[i];tr.t[i-drop]=tr.t[i];}tr.n-=drop;}
  n=tr.n;if(n<2||T.trail<=0)return;
  m=Math.min(20,(n-1)*4+1);
  for(i=0;i<m;i++){
   f=i/(m-1)*(n-1);b=Math.min(n-2,Math.floor(f));t=f-b;a=b>0?b-1:0;c=b+1;d=c<n-1?c+1:c;q=i/(m-1);
   SX[i]=cr4(tr.x[a],tr.x[b],tr.x[c],tr.x[d],t);SY[i]=cr4(tr.y[a],tr.y[b],tr.y[c],tr.y[d],t);
   al=1-(tr.t[b]+(tr.t[c]-tr.t[b])*t)/TL;
   SW[i]=tr.w*1.3*(0.22+0.78*q);SA[i]=clamp01(tr.al*T.trail*al*(0.25+0.75*q));
  }
  pen(VIVID,215,225,0);strip(m,tr.z,false);
  // Borda serrilhada: um raio fino costurando os dois lados do rastro.
  for(k=0;k<m;k++){
   f=((k&1)?1:-1)*SW[k]*(0.55+0.6*hash1(tick*1.9+k*4.1));
   SX[k]+=NX[k]*f;SY[k]+=NY[k]*f;SW[k]=0.010+SW[k]*0.20;SA[k]*=0.95;
  }
  pen(LIGHT,255,225,0);strip(m,tr.z+0.01,false);
 }

 /* ---- blocos visuais ---- */
 function charge(j,c,sc){
  c*=T.electric;if(c<=0.02)return;
  if(c>1.4)c=1.4;
  if(c>chargeNow)chargeNow=c;
  var e=SRC[j],x=JX[j],y=JY[j],z=JZ[j],r=(0.10+0.05*c)*sc,k=1+Math.floor(c*3),i,sd=0,an;
  pen(DEEP,0,170,0);dot(x,y,z-0.08,r*2.1,r*2.1,0.5*c);
  pen(VIVID,230,225,0);
  for(i=0;i<k;i++){
   sd=tick*3.1+i*17+j;
   arc(x,y,z+((i&1)?0.05:-0.05),r*(1+0.22*i),r*(0.9+0.2*i),hash1(sd)*TAU,0,2.1+hash1(sd+2)*1.4,0.024+0.014*c,Math.min(1,0.5+0.5*c),0.28,sd,7,false);
  }
  if(c>0.3)bolt(JX[e],JY[e],x,y,z+0.07,0.030,Math.min(1,0.85*c),0.06,sd+5,6);
  if(c>0.6)for(i=0;i<2;i++){
   an=hash1(tick*2.7+i*9+j)*TAU;
   bolt(x+Math.cos(an)*r,y+Math.sin(an)*r,x+Math.cos(an)*r*2.7,y+Math.sin(an)*r*2.7,z-0.02,0.026,0.9,0.045,sd+i*7,4);
  }
  if(pulse&&c>0.4){an=rnd()*TAU;spark(x+Math.cos(an)*r,y+Math.sin(an)*r,z,Math.cos(an)*1.5,Math.sin(an)*1.5+0.5,0.20,0.016,3);}
 }
 function bodyArcs(n,al){
  if(al>1)al=1;
  pen(VIVID,220,225,0);
  for(var i=0;i<n;i++){
   var p=PAIRS[Math.floor(hash1(tick*1.7+i*5.3)*8.99)],a=p[0],b=p[1];
   bolt(JX[a],JY[a],JX[b],JY[b],Math.max(JZ[a],JZ[b])+0.13,0.028,al,0.085,tick*2.1+i*13,6);
  }
 }
 function ghostSnap(){
  var g=ghI*24;ghI=(ghI+1)%GHN;
  for(var i=0;i<11;i++){GH[g+i*2]=JX[i];GH[g+i*2+1]=JY[i];}
  GH[g+22]=0.0001;GH[g+23]=JZ[2]-0.22;
 }
 function limb(g,a,b,c,w,al,z){
  SX[0]=GH[g+a*2];SY[0]=GH[g+a*2+1];SX[1]=GH[g+b*2];SY[1]=GH[g+b*2+1];SX[2]=GH[g+c*2];SY[2]=GH[g+c*2+1];
  SW[0]=w;SW[1]=w*0.8;SW[2]=w*0.6;SA[0]=SA[1]=SA[2]=al;strip(3,z,false);
 }
 function ghosts(dt){
  for(var k=0;k<GHN;k++){
   var g=k*24,ag=GH[g+22],al,z;
   if(ag<=0)continue;
   ag+=dt;if(ag>0.24){GH[g+22]=0;continue;}
   GH[g+22]=ag;al=0.42*(1-ag/0.24);z=GH[g+23];
   pen(VIVID,0,150,0);
   limb(g,1,5,3,0.11,al,z);limb(g,1,6,4,0.11,al,z);limb(g,2,9,7,0.14,al,z);limb(g,2,10,8,0.14,al,z);
   line(GH[g+4],GH[g+5],0.20,al,GH[g+2],GH[g+3],0.24,al,z);
   dot(GH[g],GH[g+1]+0.06,z,0.20,0.22,al);
  }
 }
 function speedBolts(n,len,al){
  pen(VIVID,200,220,0);
  for(var i=0;i<n;i++){
   var j=i===0?3:i===1?4:i===2?2:9,y=JY[j]+(hash1(tick+i*3)-0.5)*0.12;
   bolt(JX[j]-moveSign*0.10,y,JX[j]-moveSign*(0.10+len*(0.7+0.5*hash1(tick*1.3+i))),y+(hash1(tick+i*7)-0.5)*0.16,JZ[j]-0.12,0.036,al,0.07,tick*1.1+i*21,6);
  }
 }
 // Punho de energia SEMPRE fechado: bloco da mão, dobras, polegar e quatro nós.
 function energyFist(x,y,ux,uy,sz,al,seed){
  var px=-uy,py=ux,z=JZ[2]+0.16,i,o;
  pen(VIVID,150,215,0);line(x-ux*sz*6,y-uy*sz*6,sz*0.15,0,x-ux*sz*0.8,y-uy*sz*0.8,sz*0.95,al*0.7,z-0.02);
  pen(VIVID,0,235,255);line(x-ux*sz*1.1,y-uy*sz*1.1,sz*0.62,al*0.9,x+ux*sz*0.55,y+uy*sz*0.55,sz*0.88,al*0.95,z);
  pen(DEEP,0,235,255);
  for(i=0;i<3;i++){o=(-0.4+0.4*i)*sz;line(x+ux*sz*0.5+px*o,y+uy*sz*0.5+py*o,sz*0.05,al,x-ux*sz*0.12+px*o,y-uy*sz*0.12+py*o,sz*0.05,al,z+0.005);}
  line(x-ux*sz*0.2-px*sz*0.62,y-uy*sz*0.2-py*sz*0.62,sz*0.10,al,x-ux*sz*0.05+px*sz*0.55,y-uy*sz*0.05+py*sz*0.55,sz*0.13,al,z+0.006);
  pen(LIGHT,170,235,255);
  for(i=0;i<4;i++){o=(-0.63+0.42*i)*sz;dot(x+ux*sz*0.55+px*o,y+uy*sz*0.55+py*o,z+0.01,sz*0.27,sz*0.27,al);}
  pen(VIVID,230,225,0);bolt(x-ux*sz*0.6,y-uy*sz*0.6,x-ux*sz*4.4+px*sz*0.6,y-uy*sz*4.4+py*sz*0.6,z+0.012,0.028,al,sz*0.6,seed+tick,4);
 }
 // Bjorn: a figura é a arte aprovada do jogo; aqui entra a eletricidade viva.
 function bjornLife(s,u){
  var cfg=KILLIOS_EFFECTS.ragnarokKnucklestorm.bjorn,b=s.bjorn||EMPTY,al,cx,cy,z,rx,ry,i,an,sd,l,x0,y0;
  if(bjEnd>=0)al=1-clamp01(bjEnd/cfg.fadeOut);else al=clamp01((u-0.08)/0.14);
  if(b.alpha!=null)al=b.alpha;
  al*=T.ultimate;if(al<=0.02)return;
  if(al>1)al=1;
  cx=b.x!=null?b.x:JX[2]-dir*0.55;cy=b.y!=null?b.y:GY+cfg.height*0.5;z=b.z!=null?b.z+0.05:JZ[2]-0.45;
  rx=cfg.haloWidth*0.5;ry=cfg.haloHeight*0.5;
  pen(VIVID,200,205,0);
  // Juba: mechas de raio com base fixa e pontas que ondulam.
  for(i=0;i<9;i++){
   an=0.55+i*0.26;sd=tick*1.3+i*11;l=1.0+0.10*Math.sin(time*5+i*1.3)+0.08*hash1(sd);
   x0=cx+dir*Math.cos(an)*rx*0.74;y0=cy+Math.sin(an)*ry*0.74;
   bolt(x0,y0,cx+dir*Math.cos(an+0.10)*rx*l,cy+Math.sin(an+0.10)*ry*l,z,0.050,0.85*al,0.10,sd,5);
  }
  for(i=0;i<cfg.bolts;i++){
   sd=Math.floor(time*11)*2.9+i*23;
   arc(cx,cy,z+0.01,rx*0.98,ry*0.98,0,hash1(sd)*TAU,0.55+0.5*hash1(sd+3),0.042,0.8*al,0.07,sd,8,false);
  }
  if(b.eyeX!=null&&b.eyeY!=null){
   pen(LIGHT,255,225,0);dot(b.eyeX,b.eyeY,z+0.02,0.11,0.08,al*(0.85+0.15*Math.sin(time*9)));
  }
 }
 function knuckleStorm(u,pu){
  var n=KILLIOS_EFFECTS.ragnarokKnucklestorm.energyFists,i,t0,t,tx,ty,sx,sy,e,l,ux,uy,hx,hy;
  for(i=0;i<n;i++){
   t0=0.30+i*(0.3825/Math.max(1,n-1));t=(u-t0)/0.095;
   tx=foeX+(hash1(i*7.7)-0.5)*0.72;ty=foeY+0.55+hash1(i*3.9+2)*0.85;
   if(pu<t0+0.095&&u>=t0+0.095){
    flash(tx,ty,JZ[2]+0.12,0.15+(i===n-1?0.10:0),0.13,5,0.85);
    burst(tx,ty,JZ[2]+0.12,3,3.2,0,3.6,0.020,0.24);
    if(i%4===3){ring(tx,GY,JZ[2],0.08,0.55,0.035,0.24,true);debris(tx,JZ[2],2,0,2.2);}
   }
   if(t<=0||t>=1)continue;
   sx=tx-dir*0.85;sy=ty+2.3;e=0.4*t+0.6*t*t;ux=tx-sx;uy=ty-sy;l=Math.sqrt(ux*ux+uy*uy);ux/=l;uy/=l;
   hx=sx+(tx-sx)*e;hy=sy+(ty-sy)*e;
   energyFist(hx,hy,ux,uy,0.14+0.045*hash1(i*5.1),Math.min(1,t*5)*Math.min(1,T.ultimate),i*31);
  }
 }
 var GXN=KILLIOS_EFFECTS.galaxyMiltstein.galaxy.points,GA=new Float32Array(GXN),GR=new Float32Array(GXN),GS=new Float32Array(GXN);
 for(i0=0;i0<GXN;i0++){
  var gt=Math.sqrt((i0+4)/(GXN+4));
  GA[i0]=(i0%KILLIOS_EFFECTS.galaxyMiltstein.galaxy.arms)*TAU/KILLIOS_EFFECTS.galaxyMiltstein.galaxy.arms+gt*4.2+(hash1(i0*1.3)-0.5)*0.42;
  GR[i0]=0.07+0.37*gt;GS[i0]=0.011+0.013*hash1(i0*2.9);
 }
 function galaxyFist(u){
  var g=KILLIOS_EFFECTS.galaxyMiltstein.galaxy,env=easeOut(u/0.16),x=JX[4],y=JY[4],z=JZ[4],i,n,a,r,ex,ey,tw,ct=0.94,st=0.34*dir,rot=-time*3.2*dir,sd;
  if(gxEnd>=0)env*=1-clamp01(gxEnd/0.16);
  env*=Math.min(1.2,T.ultimate);if(env<=0.02)return;
  chargeNow=1;
  pen(DEEP,0,175,0);dot(x,y,z-0.30,0.50*env,0.36*env,0.60*env);
  pen(VIVID,150,215,0);
  for(i=0;i<g.ringRadii.length;i++){
   r=g.ringRadii[i]*env;arc(x,y,z-0.02+i*0.03,r,r*0.36,0.35*dir*(i?-0.7:1),rot*0.6,TAU,0.020,0.75*env,0.03,i*9,22,true);
  }
  n=Math.floor(GXN*Q);
  for(i=0;i<n;i++){
   a=GA[i]+rot*(1.25-0.5*GR[i]);r=GR[i]*env;ex=Math.cos(a)*r;ey=Math.sin(a)*r;
   tw=0.62+0.38*Math.sin(time*7+i*2.4);
   if(i%9===0)pen(LIGHT,255,225,0);else if(i%3===0)pen(LIGHT,120,215,0);else pen(VIVID,150,215,0);
   dot(x+ex*ct-ey*0.42*st,y+ex*st+ey*0.42*ct,z-ey*0.9,GS[i]*(i%9===0?1.9:1.2),GS[i]*(i%9===0?1.9:1.2),tw*Math.min(1,env));
  }
  pen(VIVID,255,230,0);dot(x,y,z-0.03,g.coreRadius*2.3*env,g.coreRadius*2.3*env,0.95*env);
  for(i=0;i<3;i++){
   sd=tick*2.3+i*19;a=hash1(sd)*TAU;
   bolt(x+Math.cos(a)*0.10,y+Math.sin(a)*0.08,x+Math.cos(a)*0.48*env,y+Math.sin(a)*0.34*env,z+0.04,0.028,0.9*env,0.06,sd,5);
  }
 }
 function projectile(dt,s){
  var cfg=KILLIOS_EFFECTS.brachiusStrike.spawn,z,i,sd,l,y0;
  if(!PR.on)return;
  if(s.proj===null){PR.on=false;return;}
  if(s.proj){PR.dist+=Math.abs(s.proj.x-PR.x);PR.x=s.proj.x;if(s.proj.y!=null)PR.y=s.proj.y;}
  else{
   PR.x+=PR.d*cfg.speed*dt;PR.dist+=cfg.speed*dt;
   if(PR.dist>=cfg.range){PR.on=false;ring(PR.x,PR.y,JZ[2],0.05,0.26,0.03,0.18,false);burst(PR.x,PR.y,JZ[2],6,2.4,PR.d,4.5,0.018,0.22);return;}
  }
  z=JZ[2]+0.05;l=Math.min(PR.dist,0.95);
  pen(DEEP,0,185,0);dot(PR.x-PR.d*0.05,PR.y,z-0.02,0.34,0.27,0.80);
  pen(VIVID,200,220,0);line(PR.x-PR.d*(0.10+l),PR.y,0.01,0,PR.x,PR.y,0.12,0.75,z-0.01);
  pen(LIGHT,235,225,0);
  for(i=0;i<3;i++){
   sd=tick*1.7+i*15;y0=(i-1)*0.07;
   bolt(PR.x-PR.d*0.06,PR.y+y0,PR.x-PR.d*(0.12+l*(0.65+0.35*hash1(sd))),PR.y+y0*2.2,z,0.030,0.9,0.07,sd,6);
  }
  pen(VIVID,255,235,0);dot(PR.x,PR.y,z+0.01,0.17,0.16,1);
  for(i=0;i<2;i++)arc(PR.x,PR.y,z+0.02,0.155,0.145,time*14*(i?-1:1),i*PI,2.4,0.026,0.95,0.22,tick*2+i*8,7,false);
  if(pulse)spark(PR.x-PR.d*0.12,PR.y+(rnd()-0.5)*0.16,z,-PR.d*(0.6+rnd()),(rnd()-0.4)*1.4,0.26,0.018,4);
 }
 function shove(dt){
  if(!SH.on)return;
  SH.t+=dt;
  var k=clamp01(SH.t/SH.dur),d=SH.d,x=hasFoe?foeX:SH.x0+d*SH.dist*easeOut(k),z=JZ[2],y=foeY+1.18,c=1-0.45*k,i,sd,face=d>0?PI:0;
  TRN.x1=x;
  if(Math.abs(x-SH.last)>0.24){
   SH.last=x;
   crack(x,z,PI*0.5+(rnd()-0.5)*0.8+(d>0?0.4:-0.4),0.42+0.22*rnd(),0.030,1.9);
   crack(x,z,-PI*0.5+(rnd()-0.5)*0.8+(d>0?-0.4:0.4),0.42+0.22*rnd(),0.030,1.9);
   debris(x-d*0.1,z,SH.blocked?1:2,-d,2.7);
   burst(x-d*0.1,GY+0.06,z,2,2.4,0,1.6,0.018,0.26);
  }
  // Frente de energia colada no peito, do lado do Killios: não cobre o oponente.
  pen(VIVID,215,225,0);arc(x,y,z+0.14,0.34,0.62,0,face-1.15,2.3,0.095*c+0.02,0.95*c,0.05,tick*1.1,12,false);
  pen(LIGHT,240,225,0);arc(x,y,z+0.16,0.40,0.70,0,face-0.95,1.9,0.034,0.9*c,0.14,tick*2.3,10,false);
  pen(VIVID,210,220,0);
  for(i=0;i<3;i++){sd=tick*1.9+i*12;bolt(x-d*0.38,y+(i-1)*0.32,x-d*(0.62+0.42*hash1(sd)),y+(i-1)*0.40,z+0.12,0.036,0.85*c,0.07,sd,5);}
  if(k>=1){
   SH.on=false;
   flash(x-d*0.12,foeY+0.95,z+0.1,SH.blocked?0.28:0.42,0.18,8,0.9);
   ring(x,GY,z,0.12,SH.blocked?0.7:1.05,0.06,0.34,true);
   groundBreak(x,z,SH.blocked?5:7,SH.blocked?0.5:0.75,0.042,1.9);
   debris(x,z,SH.blocked?4:8,d,3.4);burst(x,GY+0.1,z,10,4.2,0,2.4,0.024,0.34);
  }
 }
 function trench(dt){
  if(!TRN.on)return;
  TRN.age+=dt;
  if(TRN.age>2.3){TRN.on=false;return;}
  var L=Math.abs(TRN.x1-TRN.x0),d=TRN.x1>=TRN.x0?1:-1,n,i,al;
  if(L<0.06||T.ground<=0)return;
  n=Math.min(16,Math.floor(L/0.24)+2);al=TRN.age>1.5?1-(TRN.age-1.5)/0.8:1;
  for(i=0;i<n;i++){
   SX[i]=i===n-1?TRN.x1:TRN.x0+d*0.24*i;SY[i]=TRN.z+(hash1(TRN.seed+i*1.9)-0.5)*0.10;
   SW[i]=(i===0||i===n-1)?0.03:0.12+0.08*hash1(TRN.seed+i*4.3);SA[i]=0.94*al;
  }
  pen(DARK,Math.round(245*(1-clamp01((TRN.age-0.5)/1.3))),255,255);strip(n,GY+0.012,true);
 }
 function cracks(dt){
  var k,i,o,ag,lf,g,al,ca,sa,t,j,ln;
  for(k=0;k<CRN;k++){
   o=k*8;ag=CK[o+6];lf=CK[o+7];if(ag>=lf)continue;
   ag+=dt;CK[o+6]=ag;if(ag>=lf)continue;
   g=easeOut(ag/0.10);al=clamp01((lf-ag)/(lf*0.35));ca=Math.cos(CK[o+2]);sa=Math.sin(CK[o+2]);ln=CK[o+3]*g;
   for(i=0;i<5;i++){
    t=i/4;j=i===0?0:((i&1)?1:-1)*0.09*CK[o+3]*(0.4+hash1(CK[o+5]+i*2.7));
    SX[i]=CK[o]+ca*ln*t-sa*j*g;SY[i]=CK[o+1]+(sa*ln*t+ca*j*g)*0.75;SW[i]=CK[o+4]*(1.25-1.15*t);SA[i]=0.95*al;
   }
   pen(DARK,Math.round(250*(1-clamp01(ag/(lf*0.7)))),255,255);strip(5,GY+0.014+k*0.0001,true);
  }
 }
 function pools(dt){
  var k,i,o,ag,lf,t,al,r,x,y,z,vx,vy,l,w,n,an,ln,c,s;
  for(k=0;k<RGN;k++){
   o=k*10;ag=RG[o+6];lf=RG[o+7];if(ag>=lf)continue;
   ag+=dt;RG[o+6]=ag;if(ag>=lf)continue;
   t=ag/lf;r=RG[o+3]+(RG[o+4]-RG[o+3])*easeOut(t);al=(1-t)*(1-t*0.4);w=RG[o+5]*(1-0.55*t);
   pen(VIVID,200,220,0);
   if(RG[o+8]>0)groundRing(RG[o],RG[o+2],r,w*1.4,al,0.07,RG[o+9]+tick,18);
   else arc(RG[o],RG[o+1],RG[o+2],r,r,0,0,TAU,w,al,0.06,RG[o+9]+tick,20,true);
  }
  for(k=0;k<FLN;k++){
   o=k*9;ag=FL[o+4];lf=FL[o+5];if(ag>=lf)continue;
   ag+=dt;FL[o+4]=ag;if(ag>=lf)continue;
   t=ag/lf;x=FL[o];y=FL[o+1];z=FL[o+2];r=FL[o+3];al=FL[o+8]*(1-t*t);n=FL[o+6];
   pen(DEEP,0,185,0);dot(x,y,z-0.02,r*1.7,r*1.7,0.75*al);
   pen(VIVID,215,228,0);
   for(i=0;i<n;i++){
    an=TAU*i/n+hash1(FL[o+7]+i)*0.7;ln=r*(0.9+1.1*hash1(FL[o+7]+i*3.3))*(0.45+0.75*easeOut(t*1.6));c=Math.cos(an);s=Math.sin(an);
    line(x+c*r*0.12,y+s*r*0.12,r*0.20*(1-0.6*t),al,x+c*ln,y+s*ln,0.002,al*0.6,z);
   }
   pen(VIVID,240,232,0);dot(x,y,z+0.01,r*0.82*(1-0.5*t),r*0.82*(1-0.5*t),al);
  }
  pen(ROCK,60,255,255);
  for(k=0;k<DBN;k++){
   o=k*10;ag=DB[o+5];lf=DB[o+6];if(ag>=lf)continue;
   ag+=dt;DB[o+5]=ag;if(ag>=lf)continue;
   DB[o+4]-=11*dt;DB[o]+=DB[o+3]*dt;DB[o+1]+=DB[o+4]*dt;DB[o+8]+=DB[o+9]*dt;
   if(DB[o+1]<GY+0.02&&DB[o+4]<0){DB[o+1]=GY+0.02;DB[o+4]*=-0.3;DB[o+3]*=0.5;DB[o+9]*=0.4;}
   l=DB[o+7];c=Math.cos(DB[o+8])*l;s=Math.sin(DB[o+8])*l;al=clamp01((lf-ag)*6);
   line(DB[o]-c,DB[o+1]-s,l*0.85,al,DB[o]+c,DB[o+1]+s,l*0.5,al,DB[o+2]);
  }
  pen(VIVID,245,228,0);
  for(k=0;k<SPN;k++){
   o=k*10;ag=SP[o+5];lf=SP[o+6];if(ag>=lf)continue;
   ag+=dt;SP[o+5]=ag;if(ag>=lf)continue;
   vx=SP[o+3]*(1-2.2*dt);vy=SP[o+4]*(1-2.2*dt)-SP[o+8]*dt;
   SP[o]+=vx*dt;SP[o+1]+=vy*dt;
   if(SP[o+1]<GY+0.015&&vy<0){SP[o+1]=GY+0.015;vy*=-0.35;}
   SP[o+3]=vx;SP[o+4]=vy;
   x=SP[o];y=SP[o+1];w=SP[o+7];al=1-ag/lf;l=0.05;t=(hash1(SP[o+9]+tick)-0.5)*0.022;
   SX[0]=x-vx*l;SY[0]=y-vy*l;SW[0]=0;SA[0]=0;
   SX[1]=x-vx*l*0.5-vy*t;SY[1]=y-vy*l*0.5+vx*t;SW[1]=w*0.7;SA[1]=al*0.8;
   SX[2]=x;SY[2]=y;SW[2]=w;SA[2]=al;strip(3,SP[o+2],false);
  }
 }

 /* ---- golpes ---- */
 function startMove(move,phase){
  trA.n=0;trB.n=0;
  if(phase!=='recover'){bjEnd=-1;gxEnd=-1;}
  if(move==='dash')ghT=0;
 }
 function drawMove(s,move,phase,u,pu,dt){
  var d=KILLIOS_BASICS[move],j,c,i,z=JZ[2];
  if(d){
   j=ANCH[d.anchor];c=u<d.a0?u/d.a0:u<=d.a1?1:1-(u-d.a1)/(1-d.a1);
   charge(j,c*(move==='heavy'?1.15:move==='light'?0.14:0.18+0.36*d.power),move==='heavy'?1.45:0.95);
   if(move==='heavy'&&u<d.a0&&c>0.45)bodyArcs(1,0.7);
   if(dt>0&&u>=d.a0-0.12&&u<=d.a1+0.05)trailPush(trA,j,d.trailW*(move==='kick'?1.35:1),0.62+0.38*d.power);
   if(move==='low'&&pulse&&u>=d.a0&&u<=d.a1)spark(JX[j],GY+0.05,JZ[j],-dir*1.2,1.1,0.22,0.016,6);
   return;
  }
  if(move==='dash'){
   ghT-=dt;if(ghT<=0&&dt>0){ghostSnap();ghT=KILLIOS_MOVEMENT.dash.duration/3;}
   charge(3,0.5,1);charge(4,0.5,1);bodyArcs(3,0.9);speedBolts(4,0.55,0.8);residual=0.30;
   return;
  }
  if(move==='grab'){
   charge(3,0.45,1);charge(4,0.55,1.1);
   if(dt>0&&u>0.12&&u<0.80){trailPush(trA,4,0.10,0.9);trailPush(trB,3,0.08,0.75);}
   if(u>0.2&&u<0.7)bodyArcs(1,0.75);
   return;
  }
  if(move==='gorilla'||(move==='ragnarok'&&phase==='dash')){
   d=move==='gorilla'?KILLIOS_SPECIALS.gorilla:null;
   var a0=d?d.a0:0.35,a1=d?d.a1:1,w=d?d.trailW:KILLIOS_ULTIMATE_RAGNAROK.trailW;
   c=u<a0?u/a0:u<=a1?1:1-(u-a1)/(1-a1);
   charge(4,0.25+1.0*c,d?1.65:1.3);
   pen(VIVID,170,220,0);
   for(i=0;i<2;i++)arc(JX[4]-dir*(0.05+0.13*i),JY[4],JZ[4]+0.02,0.055+0.03*c,(0.17+0.05*i)*(0.5+0.5*c),0.18*dir,time*9*(i?-1:1),TAU,0.022,0.85*c,0.07,tick+i*7,14,true);
   if(u>=a0&&u<=a1){
    arc(JX[4],JY[4],JZ[4]+0.04,0.27,0.31,0,(dir>0?0:PI)-1.1,2.2,0.060,0.9,0.06,tick*1.3,10,false);
    speedBolts(4,0.60,0.85);
    if(dt>0)trailPush(trA,4,w*0.75,1);
    if(pulse)spark(JX[7],GY+0.05,z,-dir*2.2,1.3,0.26,0.020,7);
   }
   return;
  }
  if(move==='knuckle'){
   d=KILLIOS_SPECIALS.knuckle;c=u<d.a0?u/d.a0:u<=d.a1?1:1-(u-d.a1)/(1-d.a1);
   charge(8,0.25+1.0*c,1.5);charge(7,0.45*c,1);
   pen(VIVID,215,225,0);
   groundRing(JX[7],JZ[7],0.17+0.11*c+0.02*Math.sin(time*22),0.050,0.95*c,0.12,tick*1.7,16);
   groundRing(JX[7],JZ[7],(0.17+0.11*c)*1.55,0.026,0.65*c,0.18,tick*2.9,16);
   if(pulse){
    spark(JX[7],GY+0.05,JZ[7],(rnd()-0.5)*2.4,1.6+rnd(),0.28,0.020,6);
    spark(JX[8],JY[8],JZ[8],(rnd()-0.5)*2.6,rnd()*1.8,0.26,0.020,5);
   }
   if(dt>0&&u>=d.a0-0.12&&u<=d.a1+0.05)trailPush(trA,8,d.trailW*0.75,1);
   return;
  }
  if(move==='brachius'){
   d=KILLIOS_SPECIALS.brachius;
   if(u<d.spawnU){c=u/d.spawnU;charge(4,0.2+1.05*c,1.45);if(c>0.6)bodyArcs(1,0.7);}
   else{
    charge(4,0.7*(1-(u-d.spawnU)/(1-d.spawnU)),1.1);
    if(dt>0&&u<=d.a1)trailPush(trA,4,d.trailW*0.8,0.9);
    if(pu<d.spawnU){
     var sp=KILLIOS_EFFECTS.brachiusStrike.spawn;
     PR.on=true;PR.d=dir;PR.dist=0;PR.x=(s.x!=null?s.x:JX[2])+dir*sp.xOffset;PR.y=(s.y||0)+sp.y;
     ring(PR.x,PR.y,z+0.04,0.07,0.34,0.045,0.18,false);burst(PR.x,PR.y,z+0.04,7,3.2,dir,1.8,0.020,0.22);
    }
   }
   return;
  }
  if(move==='ragnarok'){
   if(phase==='recover'){charge(4,0.35*(1-u),1);charge(3,0.35*(1-u),1);if(bjEnd>=0)bjornLife(s,1);return;}
   if(u>=0.82&&bjEnd<0&&!(s.bjorn&&s.bjorn.alpha!=null))bjEnd=0;
   bjornLife(s,u);
   c=u<0.30?0.4+0.6*(u/0.30):u<0.80?0.9:0.9*(1-(u-0.80)/0.20);
   charge(3,c,1.25);charge(4,c,1.25);
   if(u>0.10&&u<0.32)bodyArcs(3,0.9);
   if(dt>0&&fistSpd>3.5)trailPush(trA,4,KILLIOS_ULTIMATE_RAGNAROK.trailW*0.8,1);
   knuckleStorm(u,pu);
   return;
  }
  if(move==='galaxy'&&phase!=='dash'){
   if(phase==='recover'){if(gxEnd<0)gxEnd=0;galaxyFist(1);charge(4,0.35*(1-u),1);return;}
   if(u>0.94&&gxEnd<0)gxEnd=0;
   galaxyFist(u);
   if(gxEnd<0&&u>0.25)bodyArcs(1,0.75);
   if(dt>0&&fistSpd>3.5){trailPush(trA,4,KILLIOS_ULTIMATE_GALAXY.trailW,1);if(pulse)ghostSnap();}
  }
 }

 /* ---- impactos ---- */
 var HIT={
  light:{r:0.16,n:7,k:5,v:3.2,y:1.38},med:{r:0.22,n:10,k:6,v:4.0,y:1.36},heavy:{r:0.35,n:18,k:9,v:5.4,y:1.30,ring:0.75},
  low:{r:0.19,n:9,k:5,v:3.4,y:0.34},air:{r:0.26,n:12,k:6,v:4.0,y:1.30},kick:{r:0.27,n:13,k:7,v:4.4,y:1.15,ring:0.55},
  gorilla:{r:0.46,n:0,k:10,v:6.0,y:1.22,ring:0.95},knuckle:{r:0.41,n:0,k:9,v:5.4,y:1.05,ring:0.80},brachius:{r:0.32,n:0,k:8,v:4.8,y:1.12,ring:0.60}
 };
 var CFG={gorilla:KILLIOS_EFFECTS.gorillaPunch,knuckle:KILLIOS_EFFECTS.knuckleShot,brachius:KILLIOS_EFFECTS.brachiusStrike};
 function boom(x,z,sc,branches){
  flash(x,foeY+1.0,z+0.12,0.62*sc,0.26,12,0.92);
  ring(x,foeY+1.0,z+0.10,0.20,1.35*sc,0.085,0.36,false);
  ring(x,GY,z,0.15,1.70*sc,0.085,0.46,true);ring(x,GY,z,0.05,1.05*sc,0.050,0.34,true);
  burst(x,foeY+1.0,z+0.12,38,7.0,0,TAU,0.030,0.50);
  groundBreak(x,z,branches,1.15*sc,0.055,2.2);debris(x,z,14,dir,4.4);
 }
 function hit(id,o){
  o=o||EMPTY;
  var b=!!o.blocked,d=o.dir?(o.dir<0?-1:1):dir,z=JZ[2],h=HIT[id],cfg=CFG[id],x,y,n,m;
  if(id==='land'){
   x=o.x!=null?o.x:JX[2];ring(x,GY,z,0.10,0.48,0.028,0.20,true);burst(x,GY+0.04,z,4,1.8,0,2.6,0.015,0.20);return;
  }
  if(id==='grabLand'){
   x=o.x!=null?o.x:foeX;
   flash(x,GY+0.12,z+0.05,0.34,0.18,9,0.9);ring(x,GY,z,0.12,1.15,0.075,0.36,true);ring(x,GY,z,0.05,0.65,0.045,0.26,true);
   burst(x,GY+0.08,z,16,4.4,0,2.7,0.025,0.36);groundBreak(x,z,7,0.80,0.045,1.8);debris(x,z,8,0,3.2);return;
  }
  if(id==='ragnarok'){bjEnd=0;boom(o.x!=null?o.x:foeX,z,1.0,9);return;}
  if(id==='galaxy'){gxEnd=0;boom(o.x!=null?o.x:foeX,z,1.12,KILLIOS_EFFECTS.galaxyMiltstein.groundCrack.branches);return;}
  if(!h)return;
  x=o.x!=null?o.x:foeX-d*0.18;y=o.y!=null?o.y:foeY+h.y;m=b?0.68:1;
  n=cfg?(b?cfg.impactSparksLight:cfg.impactSparks):h.n*(b?0.55:1);
  flash(x,y,z+0.16,h.r*m*Math.min(1.4,T.impact),0.12+h.r*0.22,b?Math.max(4,h.k-3):h.k,b?0.75:0.95);
  burst(x,y,z+0.16,n,h.v*m,d,b?4.4:2.3,0.017+h.r*0.022,0.22+h.r*0.35);
  if(h.ring)ring(x,y,z+0.14,0.08,h.ring*m,0.030+h.r*0.07,0.20+h.r*0.2,false);
  if(id==='gorilla'){
   SH.on=true;SH.t=0;SH.blocked=b;SH.d=d;SH.x0=foeX;SH.last=foeX;
   SH.dur=b?cfg.shoveDurationBlocked:cfg.shoveDuration;SH.dist=b?cfg.shoveDistanceBlocked:cfg.shoveDistance;
   TRN.on=true;TRN.x0=foeX;TRN.x1=foeX;TRN.z=z;TRN.age=0;TRN.seed=rnd()*80;
   groundBreak(foeX,z,5,0.55,0.040,1.9);debris(foeX,z,cfg.debris*0.5,d,3.2);
  }else if(id==='knuckle'){
   groundBreak(JX[7],JZ[7],6,0.55,0.038,1.7);debris(JX[7],JZ[7],cfg.debris,d,2.9);
   ring(JX[7],GY,JZ[7],0.12,0.95,0.055,0.30,true);
  }else if(id==='brachius')PR.on=false;
 }

 /* ---- quadro ---- */
 function mark(a,count){
  if(a.addUpdateRange){a.clearUpdateRanges();a.addUpdateRange(0,count);}
  else if(a.updateRange){a.updateRange.offset=0;a.updateRange.count=count;}
  a.needsUpdate=true;
 }
 function commit(){
  geo.setDrawRange(0,nq*6);mesh.visible=nq>0;
  if(nq>0){mark(aP,nq*12);mark(aU,nq*8);mark(aC,nq*16);mark(aF,nq*16);}
 }
 function update(dt,s){
  s=s||EMPTY;dt=dt>0?Math.min(dt,0.05):0;
  var px=JX[4],py=JY[4],hx=JX[2],move=s.move||'',phase=s.phase||'',u=clamp01(s.u||0),pu,ko=s.state==='ko',mx;
  Q=Math.max(0.4,Math.min(1,T.quality));
  time+=dt;tick=Math.floor(time*18);pulse=false;pulseT+=dt;
  if(pulseT>0.035/Q){pulseT=0;pulse=true;}
  dir=s.dir<0?-1:1;hasFoe=!!s.foe;if(hasFoe){foeX=s.foe.x;foeY=s.foe.y||0;}
  rage=s.hp!=null?1-clamp01(s.hp/(s.hpMax||KILLIOS_MOVEMENT.hp)):0;
  readJoints(s);
  if(dt>0){
   mx=JX[4]-px;py=JY[4]-py;fistSpd=hasPrev?Math.sqrt(mx*mx+py*py)/dt:0;
   mx=JX[2]-hx;moveSign=hasPrev&&Math.abs(mx)>0.004?(mx<0?-1:1):dir;hasPrev=true;
  }
  if(!hasFoe&&!SH.on)foeX=JX[2]+dir*1.0;
  if((move==='ragnarok'||move==='galaxy')&&!phase)phase='cine';
  pu=lastU;
  if(move!==lastMove||phase!==lastPhase||u<lastU-0.2){startMove(move,phase);pu=0;}
  lastMove=move;lastPhase=phase;lastU=u;
  if(bjEnd>=0)bjEnd+=dt;
  if(gxEnd>=0)gxEnd+=dt;
  chargeNow=0;nq=0;
  trench(dt);cracks(dt);ghosts(dt);
  if(move&&!ko)drawMove(s,move,phase,u,pu,dt);
  // Bjorn's Rage: quanto menos vida, mais raios no corpo (só visual).
  if(!ko&&T.electric>0){
   if(residual>0){residual-=dt;bodyArcs(2,clamp01(residual/0.30)*0.85);}
   if(hash1(tick*0.77+3)<0.22+0.70*rage)bodyArcs(1+Math.floor(rage*2.6),(0.55+0.40*rage)*T.electric);
   if(!move){
    if(hash1(tick*0.53+8)<0.34+0.55*rage)charge(3,0.16+0.42*rage,0.9);
    if(hash1(tick*0.61+5)<0.34+0.55*rage)charge(4,0.16+0.42*rage,0.9);
   }
  }
  trailDraw(trA,dt);trailDraw(trB,dt);
  shove(dt);projectile(dt,s);pools(dt);
  rimU.value=ko?0.25*T.rim:T.rim*(0.52+0.22*rage+0.22*Math.min(1,chargeNow));
  commit();
 }
 function reset(){
  SP.fill(0);DB.fill(0);CK.fill(0);RG.fill(0);FL.fill(0);GH.fill(0);
  trA.n=0;trB.n=0;TRN.on=false;SH.on=false;PR.on=false;
  bjEnd=-1;gxEnd=-1;residual=0;chargeNow=0;lastMove='';lastPhase='';lastU=0;hasPrev=false;fistSpd=0;
  nq=0;commit();
 }
 function dispose(){reset();unbind();scene.remove(mesh);geo.dispose();mat.dispose();}
 var fx={bind:bind,update:update,hit:hit,reset:reset,dispose:dispose,mesh:mesh};
 return fx;
}
var api={GUARD_K:GUARD_K,KILLIOS_MOVEMENT:KILLIOS_MOVEMENT,KILLIOS_BASICS:KILLIOS_BASICS,KILLIOS_SPECIALS:KILLIOS_SPECIALS,KILLIOS_ULTIMATE_RAGNAROK:KILLIOS_ULTIMATE_RAGNAROK,KILLIOS_ULTIMATE_GALAXY:KILLIOS_ULTIMATE_GALAXY,KILLIOS_EFFECTS:KILLIOS_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.KilliosAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
