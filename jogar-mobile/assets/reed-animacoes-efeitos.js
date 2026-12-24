/* Gods X Gods: Eternal War — Reed Acheron: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (android-beta/assets/index.html) em 22/12/2026.
 * NÃO inventa golpe, dano, alcance ou tempo: valores abaixo são os do jogo.
 * Reed: 1,80 m, espada vermelha na mão da frente, punho fechado segurando o cabo,
 * cabelo branco, olhos amarelos brilhantes, cicatriz de três linhas acima E abaixo
 * do olho DIREITO (levou o ataque ali e fechou o olho na hora).
 * Especiais: Antares (meia-lua vermelha da espada), Carmesim Impact (feixe da mão
 * LIVRE), Flames of Tartarus roxa (perto: agarrão pelos ombros; longe: bola roxa da mão livre).
 * Ultimates: Antares Requiem (cortes em X + explosão) e Army of the Red Warrior
 * (4 clones cercam o oponente, cada um descarrega Antares).
 * Clipes Mixamo existentes do Reed: idle, walk, run, jump, block, hit, ko,
 * dash-strafe-a, dash-strafe-b, atk-light, atk-med-low-slash, atk-heavy-combo-slash,
 * kick-spin, antares, carmesim-impact, flames-of-tartarus, antares-requiem.
 * Guarda parada aprovada: ereto, pernas afastadas, espada vermelha levantada na mão da frente.
 *
 * ---------------------------------------------------------------------------
 * CAMADA VISUAL (só visual, nenhum valor de gameplay foi alterado)
 * 1) Poses: sampleKeys soma uma camada leve de peso por cima das poses aprovadas.
 *    Para reduzir ou desligar: ReedAnimacoesEfeitos.sampleKeys.layerWeight = 0..1
 * 2) Efeitos (Three.js, luta no plano X/Y, câmera lateral):
 *    var fx = ReedAnimacoesEfeitos.REED_EFFECTS.create(THREE, scene, {low:false, intensity:1});
 *    fx.attach({ bladeBase:obj, bladeTip:obj, handL:obj, footL:obj,
 *                meshes:[skinnedMeshes do Reed], materials:[materiais do Reed],
 *                eyes:materialDosOlhos, blade:materialDaLamina });   // todos opcionais
 *    // todo frame, depois do mixer/pose:
 *    fx.update(dt, { move:'heavy', u:0..1, dir:1|-1, x:reedX, y:peReedY,
 *                    opp:{x:oponenteX, y:peOponenteY}, grabbed:true|false });
 *    // move: light med heavy low air kick antares impacto tartaro tartaroBall
 *    //       requiemDash requiemCine requiemRecover dashForward dashBack ou ''
 *    fx.impact('heavy', x, y, dir, defendeu);           // quando o jogo confirmar o acerto
 *    var h = fx.track('antares', projetil, dir, noAr);  // ou 'tartaroBall'; projetil com x,y ou position
 *    h.end(true, defendeu);                             // true = acertou, false = sumiu
 *    fx.cloneIn(x,y,dir); fx.cloneFire(x,y,dir); fx.cloneOut(x,y,dir); // um por clone
 *    fx.land(x,y);                                      // pouso do pulo
 *    fx.reset();                                        // fim de round/luta
 *    fx.dispose();                                      // ao sair da arena
 * Custo: 1 draw call para todos os efeitos + 1 por rastro ativo (lâmina, pé).
 * As imagens residuais só existem durante dash e avanço do Requiem.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsYaw','hipsPitch','spinePitch','spineYaw','headPitch','armPL','armPR','foreL','foreR','abdL','abdR','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){
  u=Math.max(0,Math.min(1,u));
  var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;
  var a=keys[i],b=keys[i+1]||a;
  var span=(b[0]-a[0])||1;
  var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);
  out=out||{};
  var j,n;
  for(j=0;j<POSE_KEYS.length;j++){n=POSE_KEYS[j];out[n]=a[1][n]+(b[1][n]-a[1][n])*s;}
  // Camada visual de peso: soma zero no começo e no fim do golpe.
  var L=keys.layer,w=sampleKeys.layerWeight;
  if(L&&w>0){
    i=0;while(i<L.length-2&&u>L[i+1][0])i++;
    a=L[i];b=L[i+1]||a;span=(b[0]-a[0])||1;
    s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);
    for(j=0;j<POSE_KEYS.length;j++){n=POSE_KEYS[j];out[n]+=(a[1][n]+(b[1][n]-a[1][n])*s)*w;}
  }
  return out;
}
sampleKeys.layerWeight=1;
var GUARD_R={hipsY:-0.17,hipsYaw:0.18,armPL:1.62,armPR:1.74,foreL:0.98,foreR:0.88,abdL:-0.20,abdR:-0.38,armYawL:0.10,armYawR:-0.18,thighL:0.72,thighR:-0.58,kneeL:0.62,kneeR:0.18,toeL:0.05,toeR:0.35,spinePitch:0.10,spineYaw:0.38,headPitch:-0.04};
var REED_MOVEMENT={height:1.80,speedMultiplier:1.1,dash:{distance:1.55,duration:0.19,cooldown:0.50,visual:'rastro de chamas carmesim etéreas + imagens residuais vermelhas, sem assobio'},clips:{idle:'idle.fbx',walk:'walk.fbx',run:'run.fbx',jump:'jump.fbx',block:'block.fbx',hit:'hit.fbx',ko:'ko.fbx',dashForward:'dash-strafe-a.fbx',dashBack:'dash-strafe-b.fbx'}};
var REED_BASICS=
{
          light: { label: 'corte leve', dur: 0.29, a0: 0.36, a1: 0.60, reach: 1.12, push: 1.7, react: 0.18, lunge: 0.5, power: 0.55, h: 'mid', anchor: 'blade', keys: expandKeys([
            [0, GUARD_R],
            [0.30, { armPR: -0.55, foreR: 0.35, armYawR: -1.0, spineYaw: 0.38, spinePitch: 0.02, armPL: 0.35, foreL: 0.7, thighL: 0.18, thighR: -0.12, kneeL: 0.22, kneeR: 0.18 }],
            [0.52, { armPR: 1.02, foreR: 0.10, abdR: -0.38, armYawR: 0.85, spineYaw: -0.46, spinePitch: 0.24, hipsYaw: -0.18, armPL: -0.38, foreL: 0.55, abdL: 0.30, thighL: 0.80, thighR: -0.64, kneeL: 0.58, kneeR: 0.18, toeR: 0.38, hipsY: -0.16 }],
            [0.78, { armPR: 0.30, foreR: 0.30, armYawR: 0.50, spineYaw: -0.15, spinePitch: 0.07, armPL: 0.26, foreL: 0.62 }],
            [1, GUARD_R]
          ]) },
          med: { label: 'corte médio', dur: 0.39, a0: 0.40, a1: 0.64, reach: 1.22, push: 2.6, react: 0.24, lunge: 0.8, power: 0.75, h: 'mid', anchor: 'blade', keys: expandKeys([
            [0, GUARD_R],
            [0.32, { armPR: 2.30, foreR: 0.50, armYawR: -0.35, spineYaw: 0.42, spinePitch: -0.10, headPitch: -0.12, armPL: 2.10, foreL: 0.60, abdL: -0.25, thighL: 0.68, thighR: -0.54, kneeL: 0.58, kneeR: 0.20, toeR: 0.34, hipsY: -0.15 }],
            [0.55, { armPR: 1.28, foreR: 0.08, abdR: -0.38, armYawR: 0.35, spineYaw: -0.42, spinePitch: 0.30, hipsYaw: -0.16, armPL: -0.42, foreL: 0.60, abdL: 0.32, thighL: 0.84, kneeL: 0.66, thighR: -0.68, kneeR: 0.18, toeR: 0.40, hipsY: -0.18 }],
            [1, GUARD_R]
          ]) },
          heavy: { label: 'corte pesado', dur: 0.61, a0: 0.46, a1: 0.68, reach: 1.28, push: 4.4, react: 0.36, lunge: 1.0, power: 1.0, h: 'mid', anchor: 'blade', keys: expandKeys([
            [0, GUARD_R],
            [0.38, { armPR: 2.52, foreR: 0.42, armYawR: -0.15, spineYaw: 0.30, spinePitch: -0.20, headPitch: -0.18, armPL: 2.30, foreL: 0.52, abdL: -0.22, hipsY: -0.08, thighL: 0.62, thighR: -0.50, kneeL: 0.52, kneeR: 0.20, toeR: 0.32 }],
            [0.58, { armPR: 1.48, foreR: 0.05, abdR: -0.38, armYawR: 0.10, spineYaw: -0.28, spinePitch: 0.42, headPitch: 0.06, armPL: -0.48, foreL: 0.58, abdL: 0.36, hipsY: -0.20, thighL: 0.90, kneeL: 0.72, thighR: -0.72, kneeR: 0.18, toeR: 0.42 }],
            [1, GUARD_R]
          ]) },
          low: { label: 'corte baixo', dur: 0.39, a0: 0.38, a1: 0.62, reach: 1.12, push: 2.2, react: 0.23, lunge: 0.5, power: 0.65, h: 'low', anchor: 'blade', keys: expandKeys([
            [0, GUARD_R],
            [0.30, { hipsY: -0.30, thighL: 0.85, kneeL: 1.15, thighR: 0.65, kneeR: 1.05, toeL: 0.10, toeR: 0.10, spinePitch: 0.30, armPR: -0.35, foreR: 0.30, armYawR: -0.85, spineYaw: 0.30, armPL: 0.50, foreL: 0.40 }],
            [0.52, { hipsY: -0.31, thighL: 0.90, kneeL: 1.10, thighR: 0.60, kneeR: 1.00, toeL: 0.10, toeR: 0.10, spinePitch: 0.34, armPR: 0.50, foreR: 0.12, armYawR: 1.05, spineYaw: -0.35, hipsYaw: -0.15, armPL: 0.45, foreL: 0.40 }],
            [1, GUARD_R]
          ]) },
          air: { label: 'corte aéreo', dur: 0.36, a0: 0.30, a1: 0.68, reach: 1.18, push: 2.8, react: 0.27, lunge: 0, power: 0.8, h: 'air', anchor: 'blade', keys: expandKeys([
            [0, { armPR: 2.45, foreR: 0.45, armYawR: -0.20, spinePitch: -0.12, spineYaw: 0.30, armPL: 2.25, foreL: 0.55, abdL: -0.20, thighL: 0.72, kneeL: 1.30, thighR: -0.52, kneeR: 0.95, toeL: 0.35, toeR: 0.35 }],
            [0.50, { armPR: 1.15, foreR: 0.20, abdR: -0.38, armYawR: 0.10, spinePitch: 0.18, spineYaw: -0.20, armPL: -0.45, foreL: 0.70, thighL: 0.78, kneeL: 1.28, thighR: -0.58, kneeR: 0.92, toeL: 0.38, toeR: 0.38, hipsY: -0.02 }],
            [1, { armPR: 0.50, foreR: 0.30, spinePitch: 0.12, armPL: 0.26, foreL: 0.6, thighL: 0.25, kneeL: 0.40, thighR: -0.20, kneeR: 0.45 }]
          ]) },
          kick: { label: 'chute frontal', dur: 0.36, a0: 0.38, a1: 0.60, reach: 1.05, push: 4.0, react: 0.25, lunge: 0.7, power: 0.7, h: 'mid', anchor: 'footL', trailW: 0.09, keys: expandKeys([
            [0, GUARD_R],
            [0.32, { thighL: 0.85, kneeL: 1.25, thighR: -0.05, kneeR: 0.12, spinePitch: -0.02, armPL: 0.45, armPR: -0.20, foreL: 0.60, foreR: 0.50, hipsY: -0.03 }],
            [0.52, { thighL: 1.40, kneeL: 0.12, toeL: 0.35, thighR: -0.08, kneeR: 0.10, spinePitch: -0.10, hipsYaw: 0.12, armPL: 0.60, armPR: -0.35, foreL: 0.50, foreR: 0.45, hipsY: -0.01 }],
            [1, GUARD_R]
          ]) }
        };
var REED_SPECIALS=
{
          antares: { label: 'Antares', type: 'projectile', dur: 0.47, a0: 0.34, a1: 0.58, spawnU: 0.42, cd: 0.55, push: 3.6, react: 0.32, power: 1.0, anchor: 'blade', keys: expandKeys([ // meia-lua MAIOR, totalmente vermelha, energia etérea vermelha poderosa (Pedro)
            [0, GUARD_R],
            [0.30, { armPR: -0.70, foreR: 0.30, armYawR: -1.25, spineYaw: 0.48, spinePitch: 0.0, armPL: 0.35, foreL: 0.7, thighL: 0.20, thighR: -0.14, kneeL: 0.24, kneeR: 0.20 }],
            [0.52, { armPR: 0.60, foreR: 0.06, armYawR: 1.35, spineYaw: -0.52, spinePitch: 0.12, hipsYaw: -0.22, armPL: 0.30, foreL: 0.6, thighL: 0.34, kneeL: 0.28, thighR: -0.22, kneeR: 0.20, hipsY: -0.04 }],
            [1, GUARD_R]
          ]) },
          impacto: { label: 'Carmesim Impact', type: 'beam', pierceBlock: 0.40, dur: 0.80, a0: 0.50, a1: 0.82, spawnU: 0.50, cd: 0.9, push: 5.4, react: 0.41, power: 1.0, beamLen: 9.0, beamR: 0.50, lightning: true, anchor: 'handL', keys: expandKeys([ // sai da mão LIVRE do Reed (sem espada), raio vermelho quase tela toda (Pedro)
            [0, GUARD_R],
            [0.30, { armPR: -1.30, foreR: 0.20, armYawR: -0.30, spineYaw: 0.25, spinePitch: -0.14, headPitch: -0.12, armPL: 0.55, foreL: 0.35, thighL: 0.18, thighR: -0.12, kneeL: 0.22, kneeR: 0.18, hipsY: 0.01 }],
            [0.50, { armPR: -1.45, foreR: 0.15, armYawR: -0.20, spineYaw: 0.30, spinePitch: -0.18, headPitch: -0.14, armPL: 0.60, foreL: 0.30, thighL: 0.20, thighR: -0.14, kneeL: 0.24, kneeR: 0.20 }],
            [0.60, { armPR: 1.05, foreR: 0.04, armYawR: 0.10, spineYaw: -0.15, spinePitch: 0.16, armPL: 0.95, foreL: 0.10, thighL: 0.42, kneeL: 0.30, thighR: -0.24, kneeR: 0.20, hipsY: -0.05 }],
            [0.80, { armPR: 1.00, foreR: 0.08, armYawR: 0.10, spineYaw: -0.12, spinePitch: 0.14, armPL: 0.90, foreL: 0.15, thighL: 0.40, kneeL: 0.28, thighR: -0.22, kneeR: 0.20, hipsY: -0.05 }],
            [1, GUARD_R]
          ]) },
          tartaro: { label: 'Flames of Tartarus', type: 'grab', dur: 1.32, a0: 0.26, a1: 0.80, grabU: 0.28, burnEndU: 0.78, grabRange: 1.28, cd: 0.9, push: 5.2, react: 0.45, power: 1.0, keys: expandKeys([
            [0, GUARD_R],
            [0.24, { armPL: 1.05, armPR: 1.05, foreL: 0.18, foreR: 0.18, abdL: -0.30, abdR: -0.30, spinePitch: 0.22, spineYaw: 0, thighL: 0.38, kneeL: 0.28, thighR: -0.18, kneeR: 0.20, hipsY: -0.04 }],
            [0.55, { armPL: 1.18, armPR: 1.18, foreL: 0.12, foreR: 0.12, abdL: -0.34, abdR: -0.34, spinePitch: 0.26, thighL: 0.40, kneeL: 0.30, thighR: -0.20, kneeR: 0.22, hipsY: -0.05 }],
            [0.80, { armPL: 1.18, armPR: 1.18, foreL: 0.12, foreR: 0.12, abdL: -0.34, abdR: -0.34, spinePitch: 0.26, thighL: 0.40, kneeL: 0.30, thighR: -0.20, kneeR: 0.22, hipsY: -0.05 }],
            [0.90, { armPL: 0.55, armPR: 0.55, foreL: 0.45, foreR: 0.45, abdL: -0.05, abdR: -0.05, spinePitch: 0.02, spineYaw: 0, thighL: 0.30, kneeL: 0.26, thighR: -0.24, kneeR: 0.22, hipsY: -0.03 }],
            [1, GUARD_R]
          ]) },
          // Chamas do Tartaro A DISTANCIA (Pedro): o MESMO ataque —
          // longe do alcance do agarrao, o Reed lanca com UMA mao
          // (a livre) uma bola de fogo roxa eterea poderosa; de
          // perto continua o agarrao pelos ombros corrigido.
          tartaroBall: { label: 'Flames of Tartarus', type: 'tartaroBall', dur: 0.88, spawnU: 0.44, cd: 0.9, push: 5.6, react: 0.45, power: 1.0, dmg: 110, anchor: 'handL', keys: expandKeys([
            [0, GUARD_R],
            [0.30, { armPL: -1.35, foreL: 0.55, abdL: 0.30, armPR: 0.30, foreR: 0.85, spineYaw: 0.42, spinePitch: -0.16, headPitch: -0.10, thighL: 0.18, kneeL: 0.22, thighR: -0.14, kneeR: 0.20, hipsY: -0.02 }],
            [0.46, { armPL: 1.52, foreL: 0.04, abdL: -0.12, armPR: -0.25, foreR: 0.70, spineYaw: -0.38, spinePitch: 0.24, headPitch: 0.08, thighL: 0.52, kneeL: 0.34, thighR: -0.30, kneeR: 0.26, hipsY: -0.06 }],
            [0.68, { armPL: 1.42, foreL: 0.10, abdL: -0.10, armPR: -0.15, foreR: 0.72, spineYaw: -0.30, spinePitch: 0.20, thighL: 0.46, kneeL: 0.30, thighR: -0.26, kneeR: 0.24, hipsY: -0.05 }],
            [1, GUARD_R]
          ]) }
        };
var REED_ULTIMATE_REQUIEM=
{
          id: 'requiem', label: 'Antares Requiem',
          dashDur: 0.42, cineDur: 2.35, recoverDur: 0.9, cd: 6,
          dashSpeed: 5.4, reach: 0.80, power: 1.0, anchor: 'blade',
          dashKeys: expandKeys([
            [0, GUARD_R],
            [0.35, { armPR: -0.75, foreR: 0.30, armYawR: -1.2, spineYaw: 0.45, spinePitch: 0.02, armPL: 0.35, foreL: 0.7, thighL: 0.42, kneeL: 0.35, thighR: -0.30, kneeR: 0.25, hipsY: -0.05 }],
            [0.62, { armPR: 0.65, foreR: 0.06, armYawR: 1.35, spineYaw: -0.52, spinePitch: 0.14, hipsYaw: -0.22, armPL: 0.30, foreL: 0.6, thighL: 0.48, kneeL: 0.32, thighR: -0.28, kneeR: 0.22, hipsY: -0.06 }],
            [1, { armPR: 0.40, foreR: 0.20, armYawR: 0.6, spineYaw: -0.2, spinePitch: 0.08, armPL: 0.28, foreL: 0.6, thighL: 0.30, kneeL: 0.26, thighR: -0.18, kneeR: 0.20 }]
          ]),
          cineKeys: expandKeys([
            [0, { armPR: 0.40, foreR: 0.20, armYawR: 0.6, spineYaw: -0.2, spinePitch: 0.08, armPL: 0.28, foreL: 0.6, thighL: 0.30, kneeL: 0.26, thighR: -0.18, kneeR: 0.20 }],
            [0.22, { armPR: -1.62, foreR: 0.12, armYawR: -0.15, spineYaw: 0.12, spinePitch: -0.20, headPitch: -0.14, armPL: 0.45, foreL: 0.55, thighL: 0.22, kneeL: 0.24, thighR: -0.16, kneeR: 0.20, hipsY: 0.01 }],
            [0.38, { armPR: -1.62, foreR: 0.12, armYawR: -0.15, spineYaw: 0.12, spinePitch: -0.20, headPitch: -0.14, armPL: 0.45, foreL: 0.55, thighL: 0.22, kneeL: 0.24, thighR: -0.16, kneeR: 0.20, hipsY: 0.01 }],
            [0.52, { armPR: 1.30, foreR: 0.05, armYawR: 0.85, spineYaw: -0.45, spinePitch: 0.28, hipsYaw: -0.2, armPL: 0.35, foreL: 0.55, thighL: 0.46, kneeL: 0.32, thighR: -0.26, kneeR: 0.2, hipsY: -0.06 }],
            [0.66, { armPR: 0.90, foreR: 0.10, armYawR: -1.05, spineYaw: 0.42, spinePitch: 0.22, hipsYaw: 0.18, armPL: 0.35, foreL: 0.55, thighL: 0.42, kneeL: 0.3, thighR: -0.24, kneeR: 0.2, hipsY: -0.055 }],
            [0.82, { armPR: 0.70, foreR: 0.25, armYawR: -0.4, spineYaw: 0.15, spinePitch: 0.05, armPL: 0.70, foreL: 0.4, abdL: 0.3, abdR: 0.3, thighL: 0.3, kneeL: 0.26, thighR: -0.18, kneeR: 0.2 }],
            [1, GUARD_R]
          ]),
          recoverKeys: expandKeys([
            [0, { armPR: 0.65, foreR: 0.35, armYawR: 1.0, spineYaw: -0.3, spinePitch: 0.22, headPitch: 0.14, armPL: 0.30, foreL: 0.65, thighL: 0.34, kneeL: 0.3, thighR: -0.2, kneeR: 0.22, hipsY: -0.05 }],
            [0.55, { armPR: 0.55, foreR: 0.45, spineYaw: -0.18, spinePitch: 0.18, headPitch: 0.10, armPL: 0.28, foreL: 0.62, thighL: 0.26, kneeL: 0.26, thighR: -0.16, kneeR: 0.2, hipsY: -0.04 }],
            [1, GUARD_R]
          ])
        };
var REED_EFFECTS={
 basics:{visual:'rastro carmesim da lâmina seguindo o arco do corte, núcleo claro, faíscas vermelhas no impacto; chute com rastro curto no pé'},
 antares:{visual:'meia-lua vermelha etérea maior lançada da espada, halo vermelho profundo, viaja pela arena; no ar sai em diagonal',spawn:{xOffset:0.55,y:1.08,scale:1.35,speed:4.6,airVy:-2.1}},
 carmesimImpact:{visual:'feixe/raio vermelho poderoso da mão livre, quase a arena toda, fitas serrilhadas de energia carmesim com núcleo claro',beamLength:9.0,beamRadius:0.50},
 flamesOfTartarus:{visual:'chamas roxas/púrpuras etéreas; perto tomam o corpo todo do oponente no agarrão pelos ombros; longe bola de fogo roxa com línguas de chama e espirais quebradas girando',ball:{xOffset:0.62,y:1.18,speed:5.4,maxLife:1.7}},
 antaresRequiem:{visual:'avanço rápido, cortes gigantes em X de chamas carmesim em camadas (fundo etéreo, chama, núcleo claro) e explosão final jogando o oponente longe'},
 armyOfTheRedWarrior:{visual:'Reed original parado com espada nas costas; 4 clones normais cercam o oponente, 2 de cada lado, cada um descarrega Antares em sequência; clones somem em raios vermelhos',clones:4}
};

/* ===================== CAMADA DE PESO DAS POSES ===================== */
/* Soma por cima das poses aprovadas: antecipação, peso do quadril, recuo e
 * cabeça compensada para o rosto (olhos e cicatriz) continuar no oponente. */
function weigh(keys,layer){keys.layer=expandKeys(layer);}
weigh(REED_BASICS.light.keys,[[0,{}],
  [0.20,{spineYaw:0.06,hipsYaw:0.04,foreL:0.08}],
  [0.50,{headPitch:-0.14,spineYaw:-0.05,armPL:-0.08,hipsY:-0.008}],
  [0.64,{headPitch:-0.09,spineYaw:-0.07,spinePitch:0.04,armYawR:0.10}],[1,{}]]);
weigh(REED_BASICS.med.keys,[[0,{}],
  [0.28,{spinePitch:-0.05,headPitch:0.10,hipsYaw:0.06,kneeR:0.04}],
  [0.54,{headPitch:-0.18,spinePitch:0.04,hipsY:-0.015,kneeL:0.04}],
  [0.70,{headPitch:-0.13,spinePitch:0.07,spineYaw:-0.08,armPR:-0.14,hipsY:-0.012}],[1,{}]]);
weigh(REED_BASICS.heavy.keys,[[0,{}],
  [0.16,{hipsY:-0.025,kneeL:0.06,kneeR:0.05,spinePitch:0.05}],
  [0.38,{hipsY:0.015,spinePitch:-0.08,headPitch:0.17,hipsYaw:0.08,toeR:0.06}],
  [0.58,{headPitch:-0.26,spinePitch:0.05,hipsY:-0.025,kneeL:0.07,thighL:0.04}],
  [0.71,{headPitch:-0.22,spinePitch:0.12,hipsY:-0.032,kneeL:0.09,thighL:0.05,armPR:-0.20}],
  [0.87,{spinePitch:-0.03,headPitch:-0.02,hipsY:0.006}],[1,{}]]);
weigh(REED_BASICS.low.keys,[[0,{}],
  [0.28,{headPitch:-0.20,hipsYaw:0.08}],
  [0.52,{headPitch:-0.26,spineYaw:-0.07,armPL:0.12}],
  [0.68,{headPitch:-0.18,spineYaw:-0.08,armYawR:0.10}],[1,{}]]);
weigh(REED_BASICS.air.keys,[[0,{}],
  [0.22,{spinePitch:-0.07,headPitch:0.06,kneeL:0.08,kneeR:0.08}],
  [0.50,{spinePitch:0.10,headPitch:-0.18,armPL:-0.10}],
  [0.72,{spinePitch:0.12,headPitch:-0.18,armPR:-0.16}],[1,{}]]);
weigh(REED_BASICS.kick.keys,[[0,{}],
  [0.28,{spinePitch:0.07,kneeR:0.05,headPitch:-0.05}],
  [0.52,{spinePitch:-0.08,headPitch:0.05,hipsYaw:0.08,thighL:0.05,toeR:0.08}],
  [0.68,{spinePitch:-0.03,kneeL:0.10}],[1,{}]]);
weigh(REED_SPECIALS.antares.keys,[[0,{}],
  [0.28,{hipsY:-0.02,kneeL:0.06,kneeR:0.05,hipsYaw:0.12,spineYaw:0.08}],
  [0.52,{headPitch:-0.10,thighL:0.10,kneeL:0.08,thighR:-0.08,spineYaw:-0.07}],
  [0.68,{headPitch:-0.08,spineYaw:-0.08,armYawR:0.10}],[1,{}]]);
// Carmesim Impact: a mão LIVRE carrega recolhida e já está estendida no spawnU;
// o braço da espada fica recuado para ninguém ler o feixe como saindo da lâmina.
weigh(REED_SPECIALS.impacto.keys,[[0,{}],
  [0.30,{armPL:-0.40,foreL:0.70,hipsY:-0.02,kneeL:0.05,kneeR:0.05,headPitch:0.08}],
  [0.41,{armPL:-0.46,foreL:0.78,hipsY:-0.03,kneeL:0.07,kneeR:0.06,headPitch:0.08}],
  [0.50,{armPL:0.86,foreL:-0.22,spinePitch:0.16,headPitch:0.02}],
  [0.60,{armPL:0.52,foreL:-0.04,armPR:-0.80,foreR:0.50,armYawR:-0.35,headPitch:-0.12}],
  [0.80,{armPL:0.54,foreL:-0.08,armPR:-0.76,foreR:0.46,armYawR:-0.35,headPitch:-0.12,spinePitch:-0.04}],[1,{}]]);
weigh(REED_SPECIALS.tartaro.keys,[[0,{}],
  [0.24,{headPitch:-0.12,thighL:0.08,kneeL:0.06}],
  [0.40,{headPitch:-0.18,spinePitch:0.05,hipsY:-0.015}],
  [0.58,{headPitch:-0.15,spinePitch:0.01,hipsY:-0.004}],
  [0.76,{headPitch:-0.20,spinePitch:0.07,hipsY:-0.018}],
  [0.88,{headPitch:0.02,spinePitch:-0.06}],[1,{}]]);
weigh(REED_SPECIALS.tartaroBall.keys,[[0,{}],
  [0.28,{hipsY:-0.018,kneeL:0.05,kneeR:0.05,headPitch:0.08}],
  [0.46,{headPitch:-0.18,spinePitch:0.04,thighL:0.06,kneeL:0.05}],
  [0.62,{headPitch:-0.10,spinePitch:0.05}],[1,{}]]);
weigh(REED_ULTIMATE_REQUIEM.dashKeys,[[0,{}],
  [0.35,{spinePitch:0.14,headPitch:-0.12,hipsY:-0.02,kneeL:0.05}],
  [0.62,{spinePitch:0.10,headPitch:-0.14}],[1,{}]]);
weigh(REED_ULTIMATE_REQUIEM.cineKeys,[[0,{}],
  [0.22,{spinePitch:-0.05,headPitch:0.08}],
  [0.38,{spinePitch:-0.08,headPitch:0.10,hipsY:0.008}],
  [0.52,{headPitch:-0.18,thighL:0.08,kneeL:0.07,hipsY:-0.02}],
  [0.66,{headPitch:-0.16,thighL:0.08,kneeL:0.07,hipsY:-0.02}],
  [0.82,{spinePitch:-0.06,headPitch:-0.02}],[1,{}]]);
weigh(REED_ULTIMATE_REQUIEM.recoverKeys,[[0,{}],[0.30,{spinePitch:0.03,hipsY:-0.008}],[0.60,{headPitch:-0.06}],[1,{}]]);

/* Vida nos estados comuns. Soma em cima da pose atual.
 * t: segundos em idle/block; fase 0..1 do ciclo em walk/run; progresso 0..1 em hit/dash.
 * vy: velocidade vertical no pulo. k: peso 0..1. */
REED_MOVEMENT.layer=function(state,t,out,k,vy){
  k=k==null?1:k;var a,b,c,TAU=Math.PI*2;
  if(state==='idle'){
    a=Math.sin(t*2.1);b=Math.sin(t*2.1-0.7);c=Math.sin(t*0.9);
    out.hipsY+=0.006*a*k;out.spinePitch+=0.016*b*k;out.headPitch-=0.014*b*k;out.spineYaw+=0.010*c*k;
    out.armPR+=0.014*b*k;out.foreR-=0.012*b*k;out.armPL+=0.018*b*k;
    out.kneeL-=0.012*a*k;out.kneeR-=0.010*a*k;
  }else if(state==='walk'){
    a=Math.sin(t*TAU);b=Math.cos(t*TAU*2);
    out.hipsY-=0.010*b*k;out.hipsYaw+=0.040*a*k;out.spineYaw-=0.045*a*k;out.spinePitch+=0.025*k;out.headPitch-=0.022*k;
  }else if(state==='run'){
    a=Math.sin(t*TAU);b=Math.cos(t*TAU*2);
    out.hipsY-=0.020*b*k;out.hipsYaw+=0.070*a*k;out.spineYaw-=0.080*a*k;out.spinePitch+=(0.090+0.015*b)*k;out.headPitch-=0.080*k;
  }else if(state==='jump'){
    a=Math.max(-1,Math.min(1,(vy||0)/6));
    out.spinePitch+=(a>0?-0.05:0.09)*Math.abs(a)*k;out.headPitch-=(a>0?-0.03:0.12)*Math.abs(a)*k;
    out.kneeL+=0.12*(1-Math.abs(a))*k;out.kneeR+=0.12*(1-Math.abs(a))*k;
  }else if(state==='block'){
    a=Math.sin(t*2.6);
    out.hipsY+=(-0.015+0.003*a)*k;out.spinePitch+=(0.05+0.008*a)*k;out.headPitch-=0.05*k;out.kneeL+=0.04*k;out.kneeR+=0.04*k;
  }else if(state==='hit'){
    a=Math.max(0,1-t);a=a*a;
    out.spinePitch-=0.20*a*k;out.headPitch-=0.16*a*k;out.spineYaw+=0.14*a*k;out.hipsY-=0.020*a*k;out.kneeR+=0.10*a*k;
  }else if(state==='dashForward'||state==='dashBack'){
    a=Math.sin(Math.max(0,Math.min(1,t))*Math.PI)*(state==='dashForward'?1:-0.7);
    out.spinePitch+=0.20*a*k;out.headPitch-=0.16*a*k;out.hipsY-=0.030*Math.abs(a)*k;
  }
  return out;
};
/* Mistura limpa entre duas poses. k 0..1 com entrada e saída suaves. */
REED_MOVEMENT.blend=function(from,to,k,out){
  k=Math.max(0,Math.min(1,k));k=k*k*(3-2*k);out=out||{};
  for(var i=0;i<POSE_KEYS.length;i++){var n=POSE_KEYS[i];out[n]=from[n]+(to[n]-from[n])*k;}
  return out;
};

/* ===================== INTENSIDADE VISUAL POR GOLPE ===================== */
/* life: duração do rastro | wide: largura | ext: quanto passa da ponta
 * star/ring: tamanho do impacto em metros | embers: chamas por segundo na lâmina
 * ang/spread: direção e abertura das faíscas | pal: 0 carmesim, 1 roxo */
REED_EFFECTS.style={
  light:{life:0.10,wide:0.45,ext:0.04,embers:0,star:0.55,ring:0,sparks:6,flames:0,spd:4.0,size:0.20,ang:0.10,spread:1.1,pal:0},
  med:{life:0.13,wide:0.65,ext:0.08,embers:14,star:0.80,ring:0.9,sparks:9,flames:2,spd:4.8,size:0.25,ang:-0.35,spread:1.3,pal:0},
  heavy:{life:0.20,wide:1.0,ext:0.20,embers:42,star:1.35,ring:1.9,sparks:16,flames:5,spd:6.4,size:0.34,ang:-0.45,spread:2.1,pal:0},
  low:{life:0.12,wide:0.55,ext:0.06,embers:10,star:0.65,ring:0.7,sparks:8,flames:1,spd:4.4,size:0.22,ang:0.18,spread:0.8,pal:0},
  air:{life:0.15,wide:0.75,ext:0.12,embers:18,star:0.90,ring:1.0,sparks:10,flames:2,spd:5.0,size:0.26,ang:-0.70,spread:1.2,pal:0},
  kick:{life:0.09,wide:1.0,ext:0,embers:0,star:0.60,ring:1.5,sparks:7,flames:0,spd:5.2,size:0.20,ang:0.0,spread:0.7,pal:0},
  antares:{life:0.17,wide:0.95,ext:0.18,embers:30,star:1.25,ring:1.7,sparks:14,flames:4,spd:6.0,size:0.32,ang:0.0,spread:1.8,pal:0},
  impacto:{life:0.10,wide:0.5,ext:0,embers:0,star:1.55,ring:2.2,sparks:18,flames:5,spd:7.0,size:0.36,ang:0.0,spread:2.3,pal:0},
  tartaro:{life:0.10,wide:0.5,ext:0,embers:0,star:1.60,ring:2.3,sparks:16,flames:7,spd:6.0,size:0.34,ang:0.25,spread:2.6,pal:1},
  tartaroBall:{life:0.10,wide:0.5,ext:0,embers:0,star:1.50,ring:2.0,sparks:15,flames:6,spd:6.0,size:0.34,ang:0.15,spread:2.3,pal:1},
  requiem:{life:0.24,wide:1.0,ext:0.28,embers:46,star:2.20,ring:4.0,sparks:22,flames:9,spd:8.0,size:0.42,ang:0.30,spread:3.0,pal:0}
};
/* Momentos VISUAIS dentro da cinemática, tirados das poses de cineKeys. */
REED_EFFECTS.antaresRequiem.cineFx={cutA:0.46,cutB:0.60,boom:0.80};

/* ===================== SHADERS ===================== */
var SPARK=0,FLAME=1,RING=2,STAR=3,HALO=4,MOON=5,BEAM=6,SLASH=7,BALL=8,BOLT=9;
var RAMP=[
 'vec3 ramp(float h,float p){',
 ' vec3 a=mix(vec3(.17,.008,.035),vec3(.085,.015,.20),p);',
 ' vec3 b=mix(vec3(.58,.015,.06),vec3(.32,.05,.62),p);',
 ' vec3 c=mix(vec3(.94,.10,.09),vec3(.66,.20,.96),p);',
 ' vec3 d=mix(vec3(1.,.70,.54),vec3(.93,.74,1.),p);',
 ' vec3 r=mix(a,b,smoothstep(0.,.34,h));',
 ' r=mix(r,c,smoothstep(.28,.64,h));',
 ' return mix(r,d,smoothstep(.74,1.,h));',
 '}'].join('\n');
var FX_VERT=[
 'attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;',
 'uniform float uT;varying vec2 vP;varying vec2 vN;varying vec4 vI;',
 'void main(){',
 ' vP=position.xy*2.;float k=iC.x;float sd=iB.w;',
 ' if(k<.5)vN=vP*.2+sd;',
 ' else if(k<1.5)vN=vec2(vP.x*.35+sd,vP.y*.30-uT*1.1+sd);',
 ' else if(k<2.5)vN=vP*.6+sd;',
 ' else if(k<3.5)vN=vP*.4+sd;',
 ' else if(k<4.5)vN=vP*.35+vec2(sd,sd-uT*.3);',
 ' else if(k<5.5)vN=vec2(vP.x*.35+uT*.9,vP.y*.6+sd);',
 ' else if(k<6.5)vN=vec2(vP.x*3.-uT*2.2,vP.y*.35+sd);',
 ' else if(k<7.5)vN=vec2(vP.x*.9-uT*1.2,vP.y*.3+sd);',
 ' else if(k<8.5){float q=uT*5.;float cq=cos(q);float sq=sin(q);vN=vec2(vP.x*cq-vP.y*sq,vP.x*sq+vP.y*cq)*.5+sd;}',
 ' else vN=vec2(vP.x*.5+sd,floor(uT*18.)*.137+sd);',
 ' vI=vec4(k,iC.y,iC.z,iB.z);',
 ' float c=cos(iA.w);float s=sin(iA.w);vec2 q2=position.xy*iB.xy;',
 ' vec3 w=vec3(iA.x+q2.x*c-q2.y*s,iA.y+q2.x*s+q2.y*c,iA.z);',
 ' gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);',
 '}'].join('\n');
var FX_FRAG=[
 'uniform sampler2D uN;uniform float uT;varying vec2 vP;varying vec2 vN;varying vec4 vI;',
 RAMP,
 'void main(){',
 ' vec4 n=texture2D(uN,vN);vec2 p=vP;float k=vI.x;float u=vI.w;float h=0.;float a=0.;',
 ' if(k<.5){',                                                  // faísca
 '  float w=(1.-abs(p.x))*.9+.001;float f=clamp(1.-abs(p.y)/w,0.,1.);',
 '  h=f*(1.1-u*.7);a=smoothstep(0.,.35,f)*(1.-u*u);',
 ' }else if(k<1.5){',                                           // língua de chama
 '  float v=p.y*.5+.5;float x=p.x+(n.r-.5)*v;float w=1.75*sqrt(v+.03)*(1.-v)+.001;',
 '  float f=1.-abs(x)/w-n.g*v*.55-u*u*1.1;',
 '  a=smoothstep(0.,.28,f);h=f*1.15*(1.-u*.55);',
 ' }else if(k<2.5){',                                           // onda de impacto
 '  float r=length(p);float R=.9*(1.-(1.-u)*(1.-u))+.04;float th=.17*(1.-u)+.015;',
 '  float f=1.-abs(r-R+(n.r-.5)*.10)/th;',
 '  a=smoothstep(0.,.5,f)*(1.-u);h=f*.85*(1.-u*.5);',
 ' }else if(k<3.5){',                                           // estrela de impacto
 '  p*=1.+u;vec2 q=sqrt(abs(p));float f=max(1.-q.x-q.y,.5-length(p)*1.5)*(.75+n.r*.5);',
 '  a=smoothstep(0.,.10,f)*(1.-u);h=clamp(f*2.4,0.,1.)*(1.-u*.6);',
 ' }else if(k<4.5){',                                           // halo etéreo
 '  float f=max(0.,1.-length(p));a=f*f*(.45+n.r*.9)*(1.-u);h=.10+f*.35;',
 ' }else if(k<5.5){',                                           // meia-lua Antares
 '  float o=.84-length(p);float i=length(p+vec2(.42,0.))-.94;',
 '  float oe=smoothstep(0.,.05,o);',
 '  float body=oe*smoothstep(0.,.07,i);',
 '  float fl=oe*smoothstep(0.,.16,i+n.r*.32-.07);',
 '  float c=smoothstep(0.,.03,i)*(1.-smoothstep(0.,.055,abs(o-.06)));',
 '  float hl=(1.-smoothstep(0.,.16,-o))*smoothstep(-.12,.10,i);',
 '  h=max(fl*(.40+n.g*.16),body*.60+c*.42);',
 '  a=max(max(body,fl*.85),hl*.38)*(1.-smoothstep(.85,1.,u));',
 ' }else if(k<6.5){',                                           // feixe Carmesim Impact
 '  float g=smoothstep(0.,.10,u)*(1.-smoothstep(.80,1.,u));',
 '  float ws=.35+.65*smoothstep(-1.,-.88,p.x);float y=abs(p.y);',
 '  float w=(.30+n.r*.42)*ws*g+.001;float f=1.-y/w;',
 '  float c=1.-smoothstep(.05,.14,abs(p.y+(n.g-.5)*.16)/max(ws*g,.01));',
 '  float hd=-1.+2.2*smoothstep(0.,.14,u);',
 '  float rv=(1.-smoothstep(hd-.08,hd,p.x))*(1.-smoothstep(.90,1.,p.x+n.r*.08))*smoothstep(-1.,-.985,p.x);',
 '  a=max(smoothstep(0.,.22,f),(1.-y)*(1.-y)*g*.45)*rv;',
 '  h=max(clamp(f,0.,1.)*.68,c*.96);',
 ' }else if(k<7.5){',                                           // corte em X
 '  float w=.62*(1.-p.x*p.x)+.001;float y=abs(p.y+(p.x*p.x-.5)*.24);',
 '  float f=1.-y/(w*(.55+n.r*.7));',
 '  float hd=-1.1+2.3*smoothstep(0.,.28,u);float tl=-1.2+2.2*smoothstep(.45,1.,u);',
 '  float rv=(1.-smoothstep(hd-.10,hd,p.x))*smoothstep(tl,tl+.35,p.x+n.g*.15);',
 '  float c=1.-smoothstep(0.,.16,y/w);',
 '  a=smoothstep(0.,.25,f)*rv;h=max(clamp(f,0.,1.)*.70,c*(1.-u*.5));',
 ' }else if(k<8.5){',                                           // bola roxa
 '  float r=length(p);float f=.66-r+(n.r-.5)*.42;',
 '  float sp=sin(atan(p.y,p.x+.0001)*3.+r*10.-uT*13.)*.5+.5;',
 '  float br=smoothstep(.35,.85,sp)*smoothstep(.35,.55,n.g)*smoothstep(.18,.40,r)*(1.-smoothstep(.78,.98,r));',
 '  float e=max(0.,1.-r);',
 '  a=max(max(smoothstep(0.,.16,f),br*.9),e*e*.45)*(1.-smoothstep(.85,1.,u));',
 '  h=max(clamp(f*1.5,0.,1.),br*.62);',
 ' }else{',                                                     // raio
 '  float tp=1.-p.x*p.x;float d=abs(p.y-(n.r-.5)*1.1*tp-(n.g-.5)*.35*tp);',
 '  float c=1.-smoothstep(.02,.09,d);float hl=1.-smoothstep(.05,.38,d);',
 '  a=max(c,hl*.5)*smoothstep(0.,.2,tp)*(1.-u*u);h=max(c*.92,hl*.42);',
 ' }',
 ' h=clamp(h,0.,1.);a=clamp(a*vI.z,0.,.96);',
 ' gl_FragColor=vec4(ramp(h,vI.y)*a,a*mix(.96,.82,h));',
 '}'].join('\n');
var TRAIL_VERT='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
var TRAIL_FRAG=[
 'uniform sampler2D uN;uniform float uT;uniform float uA;varying vec2 vU;',
 RAMP,
 'void main(){',
 ' float s=vU.x;float v=vU.y;float e=1.-s;',
 ' vec4 n=texture2D(uN,vec2(s*1.4-uT*.9,v*.55));',
 ' float body=smoothstep(0.,.32,e*1.25-n.r*(.35+.65*s));',
 ' float inn=smoothstep(0.,.35,v-s*.35*n.g);',
 ' float ot=1.-smoothstep(.86,1.,v+n.r*.18*s);',
 ' float c=(1.-smoothstep(0.,.11,abs(v-.80)))*e;',
 ' float h=clamp(max(.16+.48*v*e+n.g*.16,c*1.02),0.,1.);',
 ' float a=clamp(body*inn*ot*uA,0.,.94);',
 ' gl_FragColor=vec4(ramp(h,0.)*a,a*mix(.95,.82,h));',
 '}'].join('\n');
/* Contorno por mistura (não soma luz): nunca vira borda branca, nem no cabelo. */
var RIM_FRAG=[
 '{',
 ' float rF=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);',
 ' float rL=dot(gl_FragColor.rgb,vec3(.299,.587,.114));',
 ' vec3 rS=gl_FragColor.rgb*vec3(1.05,.80,.92)+vec3(.030,0.,.014);',
 ' gl_FragColor.rgb=mix(rS,gl_FragColor.rgb,smoothstep(.02,.34,rL));',
 ' gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.80,.05,.09),smoothstep(.58,.95,rF)*uReedRim);',
 '}'].join('\n');

/* Textura única de ruído 64x64, gerada uma vez e repetível nas bordas. */
function makeNoise(THREE){
  var S=64,d=new Uint8Array(S*S*4),sd=1337;
  function r(){sd=(sd*16807)%2147483647;return sd/2147483647;}
  function lat(p){var a=new Float32Array(p*p);for(var i=0;i<a.length;i++)a[i]=r();return{p:p,a:a};}
  function val(l,x,y){
    var p=l.p,fx=x*p,fy=y*p,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,x1=(ix+1)%p,y1=(iy+1)%p;
    tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty);
    var a=l.a[iy*p+ix],b=l.a[iy*p+x1],c=l.a[y1*p+ix],e=l.a[y1*p+x1];
    return (a+(b-a)*tx)*(1-ty)+(c+(e-c)*tx)*ty;
  }
  var A=lat(4),B=lat(8),C=lat(16),D=lat(8),E=lat(16);
  for(var y=0;y<S;y++)for(var x=0;x<S;x++){
    var u=x/S,v=y/S,i=(y*S+x)*4;
    var f=val(A,u,v)*0.5+val(B,u,v)*0.32+val(C,u,v)*0.18;
    f=Math.max(0,Math.min(1,(f-0.5)*1.8+0.5));
    var g=1-Math.abs(2*(val(D,u,v)*0.6+val(E,u,v)*0.4)-1);
    d[i]=f*255;d[i+1]=g*255;d[i+2]=0;d[i+3]=255;
  }
  var t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;
  t.generateMipmaps=false;t.needsUpdate=true;
  return t;
}

/* ===================== RUNTIME DOS EFEITOS ===================== */
REED_EFFECTS.create=function(THREE,scene,opts){
  if(!THREE||!scene)throw new Error('REED_EFFECTS.create precisa de THREE e scene');
  opts=opts||{};
  var low=!!opts.low,INT=opts.intensity==null?1:opts.intensity,RIM=opts.rim==null?0.50:opts.rim;
  var GHOSTS=opts.ghosts==null?(low?1:2):opts.ghosts;
  var MAX=low?80:128,MAJOR=24,STYLE=REED_EFFECTS.style,PI=Math.PI,rnd=Math.random;
  var LAYER_Z=[-0.35,0.06,0.42],planeZ=0,T=0,uT={value:0};
  var noise=makeNoise(THREE),V=new THREE.Vector3(),A={x:0,y:0,z:0},B={x:0,y:0,z:0},H={x:0,y:0,z:0};
  var rig={},cur='',prevU=-1,curU=0,acc=[0,0,0,0,0,0,0,0],alive=true;

  function setAttr(g,n,a){if(g.setAttribute)g.setAttribute(n,a);else g.addAttribute(n,a);}
  function dyn(a){if(a.setUsage)a.setUsage(35048);else a.dynamic=true;return a;}
  function makeMat(vs,fs,uni){
    var m=new THREE.ShaderMaterial({uniforms:uni,vertexShader:vs,fragmentShader:fs,transparent:true,depthTest:true,depthWrite:false,
      side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
    m.toneMapped=false;m.forceSinglePass=true;return m;
  }

  /* --- lote único de quads --- */
  var geo=new THREE.InstancedBufferGeometry();
  setAttr(geo,'position',new THREE.BufferAttribute(new Float32Array([-0.5,-0.5,0,0.5,-0.5,0,0.5,0.5,0,-0.5,0.5,0]),3));
  geo.setIndex(new THREE.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1));
  var bA=dyn(new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4));
  var bB=dyn(new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4));
  var bC=dyn(new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4));
  setAttr(geo,'iA',bA);setAttr(geo,'iB',bB);setAttr(geo,'iC',bC);
  var fxMat=makeMat(FX_VERT,FX_FRAG,{uN:{value:noise},uT:uT});
  var mesh=new THREE.Mesh(geo,fxMat);
  mesh.frustumCulled=false;mesh.renderOrder=20;mesh.visible=false;mesh.name='ReedFx';scene.add(mesh);

  function blankP(){return{on:false,hold:false,align:false,k:0,pal:0,layer:0,x:0,y:0,rot:0,sx:1,sy:1,gx:0,gy:0,vx:0,vy:0,g:0,drag:0,life:1,age:0,u:0,a:1,seed:0};}
  var pool=[],trash=blankP();
  for(var pi=0;pi<MAX;pi++)pool.push(blankP());
  function emit(k,pal,layer,x,y,sx,sy,life,a){
    var big=k===MOON||k===BEAM||k===SLASH||k===BALL,i=big?0:MAJOR,end=big?MAJOR:MAX,p=trash;
    for(;i<end;i++)if(!pool[i].on){p=pool[i];break;}
    p.on=true;p.hold=false;p.align=false;p.k=k;p.pal=pal;p.layer=layer;p.x=x;p.y=y;p.rot=0;p.sx=sx;p.sy=sy;p.gx=p.gy=0;
    p.vx=p.vy=p.g=p.drag=0;p.life=life;p.age=0;p.u=0;p.a=a==null?1:a;p.seed=rnd();
    return p;
  }
  function fwd(d,a){return d>0?a:PI-a;}
  function tick(c,dt,rate){acc[c]+=dt*rate*(low?0.6:1);var n=acc[c]|0;acc[c]-=n;return n;}
  function cross(v){return prevU<v&&curU>=v;}

  function sparks(n,pal,x,y,ang,spread,spd,size){
    if(low)n=Math.ceil(n*0.6);
    while(n-->0){
      var a=ang+(rnd()-0.5)*spread,v=spd*(0.45+rnd()*0.75),l=size*(0.7+rnd()*0.8);
      var p=emit(SPARK,pal,2,x,y,l,l*0.16,0.16+rnd()*0.20,1);
      p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;p.g=-7;p.drag=3.2;p.align=true;
    }
  }
  function flame(pal,layer,x,y,w,h,life,a,rot){
    var p=emit(FLAME,pal,layer,x,y,w,h,life,a);p.rot=rot||0;p.vy=0.55;p.gy=h*0.8;return p;
  }
  /* Energia puxada para um ponto: leitura de carga sem luz extra. */
  function charge(pal,P,k,dt){
    var n=tick(1,dt,34),a,r,p;
    while(n-->0){
      a=rnd()*PI*2;r=0.35+0.35*k;p=emit(SPARK,pal,2,P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,0.20,0.035,0.16,0.9);
      p.vx=-Math.cos(a)*r/0.16;p.vy=-Math.sin(a)*r/0.16;p.align=true;
    }
    n=tick(2,dt,22);
    while(n-->0)flame(pal,2,P.x+(rnd()-0.5)*0.08,P.y+0.06,0.18+0.22*k,0.26+0.34*k,0.18,0.95,(rnd()-0.5)*0.9);
    n=tick(3,dt,12);
    while(n-->0)emit(HALO,pal,0,P.x,P.y,0.8+0.9*k,0.8+0.9*k,0.22,0.9);
  }

  /* --- rastro da lâmina e do pé --- */
  function makeTrail(){
    var K=16,N=28,h=new Float32Array(K*6),ag=new Float32Array(K),cnt=0,fed=false,was=false,j;
    var pos=new Float32Array(N*6),uv=new Float32Array(N*4),idx=new Uint16Array((N-1)*6);
    for(j=0;j<N;j++){uv[j*4]=uv[j*4+2]=j/(N-1);uv[j*4+1]=0;uv[j*4+3]=1;}
    for(j=0;j<N-1;j++){var q=j*2,o=j*6;idx[o]=q;idx[o+1]=q+1;idx[o+2]=q+2;idx[o+3]=q+1;idx[o+4]=q+3;idx[o+5]=q+2;}
    var g=new THREE.BufferGeometry(),pa=dyn(new THREE.BufferAttribute(pos,3));
    setAttr(g,'position',pa);setAttr(g,'uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(idx,1));
    var m=makeMat(TRAIL_VERT,TRAIL_FRAG,{uN:{value:noise},uT:uT,uA:{value:INT}});
    var me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=19;me.visible=false;scene.add(me);
    var tr={life:0.1,mat:m,
      push:function(a,b){
        if(!was&&!fed)cnt=0;
        fed=true;
        if(!(cnt>1&&ag[1]<0.02)){h.copyWithin(6,0,(K-1)*6);ag.copyWithin(1,0,K-1);cnt=Math.min(K,cnt+1);}
        h[0]=a.x;h[1]=a.y;h[2]=a.z;h[3]=b.x;h[4]=b.y;h[5]=b.z;ag[0]=0;
      },
      step:function(dt){
        was=fed;fed=false;
        for(var i=0;i<cnt;i++)ag[i]+=dt;
        while(cnt>0&&ag[cnt-1]>tr.life)cnt--;
        if(cnt<2){me.visible=false;return;}
        me.visible=true;
        for(var s=0;s<N;s++){
          var t=s/(N-1)*(cnt-1),i1=Math.min(cnt-2,t|0),f=t-i1,i0=Math.max(0,i1-1),i2=i1+1,i3=Math.min(cnt-1,i1+2),f2=f*f,f3=f2*f;
          for(var c=0;c<6;c++){
            var p0=h[i0*6+c],p1=h[i1*6+c],p2=h[i2*6+c],p3=h[i3*6+c];
            pos[s*6+c]=0.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f2+(3*p1-p0-3*p2+p3)*f3);
          }
        }
        pa.needsUpdate=true;
      },
      clear:function(){cnt=0;fed=was=false;me.visible=false;},
      dispose:function(){scene.remove(me);g.dispose();m.dispose();}
    };
    return tr;
  }
  var bladeTrail=makeTrail(),footTrail=makeTrail();

  /* Aceita Object3D, objeto {x,y,z} ou função que preenche {x,y,z}. */
  function pt(o,out){
    if(!o)return false;
    if(typeof o==='function'){o(out);return true;}
    if(o.getWorldPosition){o.getWorldPosition(V);out.x=V.x;out.y=V.y;out.z=V.z;return true;}
    out.x=o.x;out.y=o.y;out.z=o.z||0;return true;
  }
  function feedBlade(st){
    if(!pt(rig.bladeBase,A)||!pt(rig.bladeTip,B))return false;
    var dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z,i=(1-st.wide)*0.55;
    A.x+=dx*i;A.y+=dy*i;A.z+=dz*i;B.x+=dx*st.ext;B.y+=dy*st.ext;B.z+=dz*st.ext;
    bladeTrail.life=st.life;bladeTrail.push(A,B);return true;
  }
  function feedFoot(w,st){
    if(!pt(rig.footL,A))return;
    B.x=A.x;B.y=A.y+w*1.3;B.z=A.z;A.y-=w*1.3;footTrail.life=st.life;footTrail.push(A,B);
  }
  function hand(x,y,d){if(!pt(rig.handL,H)){H.x=x+d*0.55;H.y=y+1.18;H.z=planeZ;}return H;}

  /* --- imagens residuais: mesma geometria do Reed, esqueleto congelado --- */
  var ghosts=[],ghostNext=0;
  function buildGhosts(list){
    clearGhosts();
    var src=(list||[]).filter(function(m){return m&&m.isSkinnedMesh&&m.skeleton;});
    src.sort(function(a,b){return b.geometry.attributes.position.count-a.geometry.attributes.position.count;});
    src=src.slice(0,3);
    if(!src.length)return;
    for(var g=0;g<GHOSTS;g++){
      var mat=new THREE.MeshBasicMaterial({color:0xa80f22,transparent:true,opacity:0,depthWrite:false});
      if('skinning' in mat)mat.skinning=true;
      mat.toneMapped=false;
      var set={mat:mat,age:1,life:0.22,parts:[]};
      for(var i=0;i<src.length;i++){
        var m=src[i],sk=new THREE.Skeleton(m.skeleton.bones,m.skeleton.boneInverses);
        sk.update=function(){};
        var c=new THREE.SkinnedMesh(m.geometry,mat);
        c.bindMode='detached';c.bind(sk,m.bindMatrix);
        c.matrixAutoUpdate=false;c.matrix.makeTranslation(0,0,-0.30).multiply(m.bindMatrix);c.matrixWorldNeedsUpdate=true;
        c.frustumCulled=false;c.castShadow=c.receiveShadow=false;c.visible=false;c.renderOrder=1;scene.add(c);
        set.parts.push({src:m,mesh:c,sk:sk});
      }
      ghosts.push(set);
    }
  }
  function captureGhost(){
    if(!ghosts.length)return;
    var g=ghosts[ghostNext++%ghosts.length];g.age=0;
    for(var i=0;i<g.parts.length;i++){
      var p=g.parts[i],from=p.src.skeleton.boneMatrices,to=p.sk.boneMatrices,n=Math.min(from.length,to.length,p.sk.bones.length*16);
      for(var j=0;j<n;j++)to[j]=from[j];
      if(p.sk.boneTexture)p.sk.boneTexture.needsUpdate=true;
      p.mesh.visible=true;
    }
  }
  function stepGhosts(dt){
    for(var i=0;i<ghosts.length;i++){
      var g=ghosts[i];if(g.age>=g.life)continue;
      g.age+=dt;var k=1-Math.min(1,g.age/g.life);g.mat.opacity=Math.min(0.6,0.42*k*k*INT);
      if(g.age>=g.life)for(var j=0;j<g.parts.length;j++)g.parts[j].mesh.visible=false;
    }
  }
  function hideGhosts(){ghosts.forEach(function(g){g.age=g.life;g.mat.opacity=0;g.parts.forEach(function(p){p.mesh.visible=false;});});}
  function clearGhosts(){
    ghosts.forEach(function(g){g.parts.forEach(function(p){scene.remove(p.mesh);if(p.sk.dispose)p.sk.dispose();});g.mat.dispose();});
    ghosts=[];ghostNext=0;
  }

  /* --- acabamento no próprio material do Reed: zero draw call extra --- */
  var rimU={value:RIM},patched=[],glow=[];
  function finish(m){
    if(!m||m.__reedFinish||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return;
    var oc=m.onBeforeCompile,ok=m.customProgramCacheKey;
    var ownC=Object.prototype.hasOwnProperty.call(m,'onBeforeCompile'),ownK=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey');
    var baseKey=ok?ok.call(m):'';
    m.__reedFinish=true;
    m.onBeforeCompile=function(sh,r){
      if(oc)oc.call(m,sh,r);
      sh.uniforms.uReedRim=rimU;
      sh.fragmentShader='uniform float uReedRim;\n'+sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+RIM_FRAG);
    };
    m.customProgramCacheKey=function(){return baseKey+'|reedFinish';};
    m.needsUpdate=true;
    patched.push({m:m,oc:oc,ok:ok,ownC:ownC,ownK:ownK});
  }
  function unfinish(){
    patched.forEach(function(p){
      if(p.ownC)p.m.onBeforeCompile=p.oc;else delete p.m.onBeforeCompile;
      if(p.ownK)p.m.customProgramCacheKey=p.ok;else delete p.m.customProgramCacheKey;
      delete p.m.__reedFinish;p.m.needsUpdate=true;
    });
    patched=[];
    glow.forEach(function(g){g.m.emissiveIntensity=g.base;});glow=[];
  }

  function attach(r){
    rig=r||{};unfinish();buildGhosts(rig.meshes);
    (rig.materials||[]).forEach(finish);
    if(rig.eyes&&typeof rig.eyes.emissiveIntensity==='number')glow.push({m:rig.eyes,base:rig.eyes.emissiveIntensity,amp:0.10,hot:0.15});
    if(rig.blade&&typeof rig.blade.emissiveIntensity==='number')glow.push({m:rig.blade,base:rig.blade.emissiveIntensity,amp:0.06,hot:0.35});
  }

  /* --- impacto proporcional ao peso do golpe --- */
  function impact(id,x,y,dir,blocked){
    var s=STYLE[id]||STYLE.light,d=dir<0?-1:1,k=blocked?0.55:1,p,i;
    p=emit(HALO,s.pal,0,x,y,s.star*2.0*k,s.star*2.0*k,0.20+s.star*0.06,0.95);
    p=emit(STAR,s.pal,2,x,y,s.star*k,s.star*k,0.09+s.star*0.06,1);p.rot=(rnd()-0.5)*0.8;p.gx=p.gy=s.star*2.2;
    if(s.ring){
      p=emit(RING,s.pal,2,x,y,s.ring*k*(id==='kick'?0.42:1),s.ring*k,0.16+s.ring*0.07,0.85);
      if(id==='kick')p.vx=d*2.4;
    }
    sparks(Math.ceil(s.sparks*k),s.pal,x,y,fwd(d,s.ang),s.spread,s.spd,s.size);
    if(!blocked)for(i=0;i<s.flames;i++){
      p=flame(s.pal,i%2?2:0,x+(rnd()-0.5)*s.star*0.6,y+(rnd()-0.3)*s.star*0.5,0.22+s.star*0.18,0.36+s.star*0.32,0.24+rnd()*0.16,0.95,(rnd()-0.5)*1.4);
      p.vx=d*(0.6+rnd()*1.4);
    }
    if(id==='heavy'&&!blocked){
      // peso vertical: golpe descendo pelo corpo
      p=emit(SLASH,0,2,x,y,1.9,0.30,0.20,0.95);p.rot=PI*0.5*d;
    }
  }

  /* --- projéteis: o jogo move, o visual só acompanha --- */
  var tracks=[];
  function makeTrack(){
    var t={on:false,kind:'',proj:null,dir:1,main:null,halo:null,px:0,py:0,ang:0,age:0};
    t.end=function(hit,blocked){
      if(!t.on)return;
      t.on=false;
      if(hit){if(t.main)t.main.on=false;impact(t.kind,t.px,t.py,t.dir,blocked);}
      else if(t.main){t.main.hold=false;t.main.life=0.8;t.main.age=0.69;}
      if(t.halo){t.halo.hold=false;t.halo.life=0.4;t.halo.age=0.2;}
      t.main=t.halo=t.proj=null;
    };
    return t;
  }
  for(var ti=0;ti<8;ti++)tracks.push(makeTrack());
  function track(kind,proj,dir,air){
    var t=null,i,sp=REED_EFFECTS.antares.spawn;
    for(i=0;i<tracks.length;i++)if(!tracks[i].on){t=tracks[i];break;}
    if(!t){t=tracks[0];t.end(false);}
    var P=proj.position||proj,ball=kind==='tartaroBall',S=ball?1.25:sp.scale*1.28;
    t.on=true;t.kind=ball?'tartaroBall':'antares';t.proj=proj;t.dir=dir<0?-1:1;t.px=P.x;t.py=P.y;t.age=0;
    t.ang=(!ball&&air)?Math.atan2(sp.airVy,sp.speed):0;
    t.halo=emit(HALO,ball?1:0,0,P.x,P.y,S*1.55,S*1.55,1,0.95);t.halo.hold=true;t.halo.u=0.1;
    t.main=emit(ball?BALL:MOON,ball?1:0,2,P.x,P.y,S*t.dir,S,1,1);t.main.hold=true;t.main.u=0.3;
    placeTrack(t,P.x,P.y);
    return t;
  }
  function placeTrack(t,x,y){
    var back=t.kind==='antares'?0.25*t.main.sy:0,r=t.ang*t.dir;
    t.main.x=x-t.dir*Math.cos(t.ang)*back;t.main.y=y-Math.sin(t.ang)*back;t.main.rot=r;
    t.halo.x=x;t.halo.y=y;
  }
  function stepTracks(dt){
    for(var i=0;i<tracks.length;i++){
      var t=tracks[i];if(!t.on)continue;
      t.age+=dt;if(t.age>4){t.end(false);continue;}
      var P=t.proj.position||t.proj,dx=P.x-t.px,dy=P.y-t.py,ball=t.kind==='tartaroBall',pal=ball?1:0,n,p,o;
      if(Math.abs(dx)+Math.abs(dy)>0.0001)t.ang=Math.atan2(dy,Math.abs(dx));
      t.px=P.x;t.py=P.y;placeTrack(t,P.x,P.y);
      n=tick(4,dt,ball?34:24);
      while(n-->0){
        o=(rnd()-0.5)*(ball?0.55:1.05);
        p=flame(pal,ball&&n%2===0?2:0,P.x-t.dir*(ball?0.30:0.22),P.y+o,ball?0.36:0.26,ball?0.72:0.62,0.24+rnd()*0.10,0.9,(PI/2+t.ang)*t.dir+(rnd()-0.5)*0.4);
        p.vx=-t.dir*0.6;p.vy=0.1;
      }
      n=tick(5,dt,ball?14:18);
      while(n-->0){
        p=emit(SPARK,pal,2,P.x-t.dir*0.15,P.y+(rnd()-0.5)*(ball?0.6:1.2),0.26,0.036,0.20+rnd()*0.12,0.95);
        p.vx=-t.dir*(1.2+rnd()*2);p.vy=(rnd()-0.5)*1.4;p.align=true;
      }
    }
  }

  /* --- Carmesim Impact --- */
  var beam=null,beamHalo=null,grabHalo=null;
  function closeBeam(){if(beam)beam.on=false;if(beamHalo)beamHalo.on=false;beam=beamHalo=null;}
  function closeGrab(){if(grabHalo)grabHalo.on=false;grabHalo=null;}

  /* --- Antares Requiem --- */
  function xCut(x,y,ang,d){
    var p=emit(SLASH,0,0,x,y,3.9*d,1.55,0.74,0.85);p.rot=ang*d;
    p=emit(SLASH,0,2,x,y,3.6*d,0.62,0.56,1);p.rot=ang*d;
    sparks(8,0,x,y,fwd(d,ang),0.7,7.5,0.36);
  }
  function boom(x,y,ground,d){
    impact('requiem',x,y,d,false);
    var p=emit(RING,0,0,x,ground+0.06,5.2,0.95,0.52,0.95),i;
    for(i=0;i<(low?4:7);i++){
      p=flame(0,i%2?2:0,x+(i-3)*0.42,ground+0.42,0.50,1.05+rnd()*0.5,0.34+rnd()*0.16,0.95,(rnd()-0.5)*0.5);p.vx=(i-3)*0.5;
    }
  }

  /* --- Army of the Red Warrior: um chamado por clone --- */
  function bolts(x,y,n){
    for(var i=0;i<n;i++){
      var p=emit(BOLT,0,i%2?0:2,x+(rnd()-0.5)*0.35,y+1.15,2.6,0.75,0.16+i*0.05,1);p.rot=PI/2+(rnd()-0.5)*0.16;
    }
  }
  function cloneIn(x,y,dir){
    y=y||0;bolts(x,y,low?2:3);
    emit(RING,0,0,x,y+0.05,1.7,0.36,0.30,0.95);emit(HALO,0,0,x,y+0.95,1.7,2.3,0.32,0.9);
    sparks(6,0,x,y+0.15,PI/2,2.0,3.6,0.22);
    flame(0,0,x-0.2,y+0.45,0.38,0.9,0.30,0.9,0.12);flame(0,0,x+0.2,y+0.45,0.38,0.9,0.34,0.9,-0.12);
  }
  function cloneFire(x,y,dir){
    var d=dir<0?-1:1,p;y=y||0;
    p=emit(SLASH,0,2,x+d*0.55,y+1.08,1.5*d,0.40,0.22,0.95);p.rot=-0.35*d;
    p=emit(STAR,0,2,x+d*0.62,y+1.08,0.75,0.75,0.13,1);p.rot=0.3;
    sparks(5,0,x+d*0.6,y+1.08,fwd(d,0),1.0,4.6,0.24);
  }
  function cloneOut(x,y,dir){
    y=y||0;bolts(x,y,low?2:3);emit(HALO,0,0,x,y+0.95,1.5,2.2,0.26,0.9);
    for(var i=0;i<3;i++)flame(0,i%2?2:0,x+(i-1)*0.18,y+0.5+i*0.32,0.34,0.8,0.26+i*0.04,0.9,(rnd()-0.5)*0.4);
    sparks(6,0,x,y+1.0,PI/2,2.6,3.4,0.22);
  }
  function land(x,y){
    emit(RING,0,0,x,(y||0)+0.04,1.25,0.22,0.22,0.7);
    sparks(3,0,x,(y||0)+0.06,PI,0.5,2.2,0.15);sparks(3,0,x,(y||0)+0.06,0,0.5,2.2,0.15);
  }

  /* --- leitura do golpe atual --- */
  function bladeEmbers(st,dt){
    if(!st.embers)return;
    var n=tick(0,dt,st.embers);
    while(n-->0){var q=0.45+rnd()*0.55;flame(0,n%2?2:0,A.x+(B.x-A.x)*q,A.y+(B.y-A.y)*q,0.16+st.star*0.08,0.28+st.star*0.16,0.20+rnd()*0.10,0.9,(rnd()-0.5)*0.9);}
  }
  function runMove(id,u,d,x,y,s,dt){
    var b,st,n,p,P,q,o=s.opp,ox=o?o.x:x+d*1.1,oy=o?(o.y||0):y,i;
    if(Object.prototype.hasOwnProperty.call(REED_BASICS,id)){
      b=REED_BASICS[id];st=STYLE[id];
      if(u>=b.a0-0.05&&u<=b.a1+0.03){
        if(id==='kick')feedFoot(b.trailW,st);
        else if(feedBlade(st))bladeEmbers(st,dt);
      }
    }else if(id==='antares'){
      b=REED_SPECIALS.antares;st=STYLE.antares;
      if(u<b.a0&&pt(rig.bladeTip,H))charge(0,H,u/b.a0*0.6,dt);
      if(u>=b.a0-0.05&&u<=b.a1+0.03&&feedBlade(st))bladeEmbers(st,dt);
      if(cross(b.spawnU)){
        q=REED_EFFECTS.antares.spawn;
        p=emit(STAR,0,2,x+d*q.xOffset,y+q.y,1.0,1.0,0.14,1);p.rot=0.4;
        sparks(7,0,x+d*q.xOffset,y+q.y,fwd(d,0),1.2,5.2,0.28);
      }
    }else if(id==='impacto'){
      b=REED_SPECIALS.impacto;P=hand(x,y,d);
      if(u<b.a0)charge(0,P,u/b.a0,dt);
      if(u>=b.a0&&u<=b.a1){
        q=s.beamLen||b.beamLen;
        if(!beam){
          beamHalo=emit(HALO,0,0,P.x,P.y,q*1.1,b.beamR*5.6,1,0.85);beamHalo.hold=true;beamHalo.u=0.1;
          beam=emit(BEAM,0,2,P.x,P.y,q*d,b.beamR*3.8,1,1);beam.hold=true;
          p=emit(STAR,0,2,P.x,P.y,1.5,1.5,0.18,1);p=emit(RING,0,2,P.x,P.y,0.7,1.7,0.24,0.9);p.vx=d*1.5;
          sparks(10,0,P.x,P.y,fwd(d,0),1.5,6.5,0.32);
        }
        beam.x=beamHalo.x=P.x+d*q*0.5;beam.y=beamHalo.y=P.y;beam.u=(u-b.a0)/(b.a1-b.a0);
        beamHalo.u=0.1+0.9*Math.max(0,(beam.u-0.75)/0.25);
        n=tick(2,dt,15);
        while(n-->0){p=emit(BOLT,0,2,P.x+d*q*(0.12+rnd()*0.7),P.y+(rnd()-0.5)*0.4,1.5+rnd()*0.9,0.7,0.10+rnd()*0.05,0.9);p.rot=(rnd()-0.5)*0.35;}
        n=tick(3,dt,30);
        while(n-->0){p=emit(SPARK,0,2,P.x+d*q*rnd()*0.9,P.y+(rnd()-0.5)*0.9,0.42,0.045,0.18,0.95);p.vx=d*(5+rnd()*4);p.vy=(rnd()-0.5)*1.6;p.align=true;}
      }else closeBeam();
    }else if(id==='tartaro'){
      b=REED_SPECIALS.tartaro;
      if(u<b.grabU){
        P=hand(x,y,d);charge(1,P,0.55*u/b.grabU,dt);
      }else if(s.grabbed&&u<=b.burnEndU){
        q=(u-b.grabU)/(b.burnEndU-b.grabU);
        if(!grabHalo){
          grabHalo=emit(HALO,1,0,ox,oy+0.95,2.3,3.0,1,0.95);grabHalo.hold=true;grabHalo.u=0.05;
          emit(RING,1,2,ox,oy+1.35,1.3,1.3,0.26,0.9);sparks(8,1,ox,oy+1.4,PI/2,2.6,4.2,0.26);
        }
        grabHalo.x=ox;grabHalo.y=oy+0.95;
        // chamas do pé à cabeça, crescendo; metade atrás para o corpo continuar legível
        n=tick(2,dt,36+22*q);
        while(n-->0){
          i=rnd();p=flame(1,n%2||rnd()<0.45?0:2,ox+(rnd()-0.5)*(0.62-i*0.22),oy+0.22+i*1.45,0.34+rnd()*0.14,0.62+0.34*q+rnd()*0.2,0.26+rnd()*0.12,0.95,(rnd()-0.5)*0.5);
          p.vy=0.9+q*0.7;
        }
        n=tick(3,dt,16);
        while(n-->0)sparks(1,1,ox+(rnd()-0.5)*0.5,oy+0.4+rnd()*1.2,PI/2,1.2,3.4,0.20);
      }
      if(cross(b.burnEndU)&&s.grabbed){closeGrab();impact('tartaro',ox,oy+1.05,d,false);emit(RING,1,0,ox,oy+0.05,2.8,0.55,0.36,0.95);}
      if(u>b.burnEndU)closeGrab();
    }else if(id==='tartaroBall'){
      b=REED_SPECIALS.tartaroBall;P=hand(x,y,d);
      if(u<b.spawnU)charge(1,P,u/b.spawnU,dt);
      if(cross(b.spawnU)){p=emit(STAR,1,2,P.x,P.y,1.05,1.05,0.15,1);p=emit(RING,1,2,P.x,P.y,0.6,1.3,0.22,0.9);p.vx=d*1.6;sparks(8,1,P.x,P.y,fwd(d,0),1.4,5.2,0.26);}
    }else if(id==='requiemDash'){
      if(cross(0.05)||cross(0.45))captureGhost();
      if(u>0.30&&u<0.80&&feedBlade(STYLE.requiem))bladeEmbers(STYLE.requiem,dt);
      bodyFlames(x,y,d,dt,52,1.25);
      if(cross(0.05)){emit(RING,0,0,x-d*0.2,y+0.05,2.0,0.40,0.30,0.95);sparks(8,0,x-d*0.2,y+0.15,fwd(-d,0.35),0.9,5.0,0.28);}
    }else if(id==='requiemCine'){
      q=REED_EFFECTS.antaresRequiem.cineFx;
      if(u<q.cutA&&pt(rig.bladeTip,H))charge(0,H,Math.min(1,u/0.38),dt);
      if(u>=q.cutA-0.03&&u<=q.cutB+0.08&&feedBlade(STYLE.requiem))bladeEmbers(STYLE.requiem,dt);
      if(cross(q.cutA))xCut(ox,oy+1.05,-0.72,d);
      if(cross(q.cutB))xCut(ox,oy+1.05,0.72,d);
      if(cross(q.boom))boom(ox,oy+1.05,oy,d);
    }else if(id==='requiemRecover'){
      if(u<0.6)bodyFlames(x,y,d,dt,9*(1-u),0.7);
    }else if(id==='dash'||id==='dashForward'||id==='dashBack'){
      i=id==='dashBack'?-d:d;
      if(cross(0))captureGhost();
      if(cross(0.42)&&ghosts.length>1)captureGhost();
      if(cross(0)){
        emit(RING,0,0,x,y+0.05,1.4,0.26,0.24,0.85);
        for(n=0;n<3;n++){p=emit(SPARK,0,0,x-i*0.35,y+0.35+n*0.36,1.25,0.07,0.22,0.8);p.vx=i*2.2;}
      }
      bodyFlames(x,y,i,dt,62,1.0);
    }
  }
  /* Chamas atrás do corpo, sempre abaixo do ombro: não cobrem rosto nem espada. */
  function bodyFlames(x,y,d,dt,rate,k){
    var n=tick(6,dt,rate),p;
    while(n-->0){
      p=flame(0,0,x-d*(0.16+rnd()*0.22),y+0.18+rnd()*0.95,0.30*k,(0.62+rnd()*0.3)*k,0.20+rnd()*0.12,0.9,d*(0.85+rnd()*0.45));
      p.vx=-d*(0.5+rnd()*0.8);p.vy=0.25;
    }
  }

  var NONE={};
  function update(dt,s){
    if(!alive)return;
    s=s||NONE;dt=Math.min(Math.max(dt||0,0),0.05);T=(T+dt)%64;uT.value=T;
    var id=s.move||'',u=s.u||0,d=s.dir<0?-1:1,x=s.x||0,y=s.y||0,i,n,p,L,o,f;
    planeZ=s.z||0;
    if(id!==cur||u<prevU-0.02){cur=id;prevU=-1;closeBeam();closeGrab();}
    curU=u;
    if(id&&dt>0)runMove(id,u,d,x,y,s,dt);
    else if(!id&&s.x!=null&&s.aura!==false){
      // aura discreta da guarda, atrás das pernas e da capa
      n=tick(7,dt,5);
      while(n-->0)flame(0,0,x-d*(0.05+rnd()*0.25),y+0.20+rnd()*0.7,0.20,0.46,0.42,0.50,(rnd()-0.5)*0.3);
    }
    if(dt>0)prevU=u;
    bladeTrail.step(dt);footTrail.step(dt);stepTracks(dt);stepGhosts(dt);

    var hot=(id==='antares'||id==='impacto'||id.indexOf('requiem')===0)?1:0;
    rimU.value+=((RIM*(1+0.45*hot))-rimU.value)*Math.min(1,dt*10);
    for(i=0;i<glow.length;i++)glow[i].m.emissiveIntensity=glow[i].base*(1+glow[i].amp*Math.sin(T*3.1)+glow[i].hot*hot);

    for(i=0;i<MAX;i++){
      p=pool[i];if(!p.on)continue;
      if(!p.hold){p.age+=dt;if(p.age>=p.life){p.on=false;continue;}p.u=p.age/p.life;}
      if(p.drag){f=1/(1+p.drag*dt);p.vx*=f;p.vy*=f;}
      p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.sx+=p.gx*dt;p.sy+=p.gy*dt;
      if(p.align)p.rot=Math.atan2(p.vy,p.vx);
    }
    n=0;
    var a=bA.array,b=bB.array,c=bC.array;
    for(L=0;L<3;L++)for(i=0;i<MAX;i++){
      p=pool[i];if(!p.on||p.layer!==L)continue;
      o=n*4;
      a[o]=p.x;a[o+1]=p.y;a[o+2]=planeZ+LAYER_Z[L];a[o+3]=p.rot;
      b[o]=p.sx;b[o+1]=p.sy;b[o+2]=p.u;b[o+3]=p.seed;
      c[o]=p.k;c[o+1]=p.pal;c[o+2]=p.a*INT;c[o+3]=0;
      n++;
    }
    geo.instanceCount=n;geo.maxInstancedCount=n;mesh.visible=n>0;
    if(n){bA.needsUpdate=true;bB.needsUpdate=true;bC.needsUpdate=true;}
  }
  /* Limpa tudo: nada passa para o round ou luta seguinte. */
  function reset(){
    var i;
    for(i=0;i<MAX;i++)pool[i].on=pool[i].hold=false;
    for(i=0;i<tracks.length;i++){tracks[i].on=false;tracks[i].main=tracks[i].halo=tracks[i].proj=null;}
    for(i=0;i<acc.length;i++)acc[i]=0;
    beam=beamHalo=grabHalo=null;bladeTrail.clear();footTrail.clear();hideGhosts();
    cur='';prevU=-1;curU=0;mesh.visible=false;geo.instanceCount=0;geo.maxInstancedCount=0;rimU.value=RIM;
    for(i=0;i<glow.length;i++)glow[i].m.emissiveIntensity=glow[i].base;
  }
  function dispose(){
    if(!alive)return;
    reset();alive=false;clearGhosts();unfinish();bladeTrail.dispose();footTrail.dispose();
    scene.remove(mesh);geo.dispose();fxMat.dispose();noise.dispose();rig={};
  }
  return{attach:attach,update:update,impact:impact,track:track,cloneIn:cloneIn,cloneFire:cloneFire,cloneOut:cloneOut,land:land,reset:reset,dispose:dispose};
};

var api={GUARD_R:GUARD_R,REED_MOVEMENT:REED_MOVEMENT,REED_BASICS:REED_BASICS,REED_SPECIALS:REED_SPECIALS,REED_ULTIMATE_REQUIEM:REED_ULTIMATE_REQUIEM,REED_EFFECTS:REED_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.ReedAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);