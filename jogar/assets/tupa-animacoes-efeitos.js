/* Gods X Gods: Eternal War — Tupã: animações de movimento + efeitos visuais
 * Ficha aprovada por Pedro (~/workspace/jogo-luta-3d/tupa/ficha-tupa.md),
 * 3 formas aprovadas uma a uma. NÃO inventa golpe novo. Tempos, danos,
 * alcances, janelas, empurrões e cooldowns são os que já estavam no código.
 * Tupã: 1,85 m, 1.150 HP, velocidade 2x, rainha divina do panteão guarani,
 * deusa oposta que nunca sai do próprio território nem da Runa dos Homens;
 * protege todos que dependem da força dela, foi o que prometeu.
 * Coleciona crânios dos deuses que matou.
 * 3 FORMAS trocando na luta (9 especiais e 6 ultimates no total):
 *  - BASE: humana, SEM ASAS, cabelos pretos longos, pinturas vermelhas,
 *    olhos verdes, roupa indígena marrom/laranja, proteção de madeira no
 *    antebraço esquerdo, mãos livres. TODA a energia é VERDE NATUREZA.
 *  - GAVIÃO: ave gigante marrom, runas vermelhas, bico/garras/olhos
 *    amarelos, raios verdes.
 *  - ONÇA: onça azul gigante, manchas pretas, runas vermelhas, olhos
 *    amarelos, chamas azuis.
 * NÃO misturar energia: base/gavião verde, onça azul; runas vermelhas são
 * detalhe. As raízes da passiva são verdes em qualquer forma (ficha).
 * SÓ A FORMA BASE FALA o nome dos ataques. Gavião e onça usam só os sons
 * animais (gaviao1-3.mp3, onca1-4.mp3).
 * Carteirinha na luta: hitbox do corpo de cada forma, alcance certo por
 * golpe, ultimate fora do alcance erra e fica aberto, preparo/golpe/
 * recuperação sem cancelar. Ultimate acertado termina em nocaute. K.O. é
 * cair nocauteado e ponto, sem replay.
 * Carregamento prioritário com retry dos assets dela pra nada sumir.
 * Voz aprovada: opção 5, avocado_v2:vd3_vd2_coaxing_seashell.
 *
 * ---------------------------------------------------------------------
 * CAMADA VISUAL (Three.js, 1 draw call, 1 textura, pools fixos)
 * Só desenha: nunca decide acerto, dano, alcance ou movimento.
 * Eixos: X lateral, Y pra cima, Z profundidade, chão em groundY (0).
 *
 *   var fx = TupaAnimacoesEfeitos.TUPA_EFFECTS.createRuntime(THREE, scene,
 *              { groundY:0, onShake:function(forca){} });
 *   fx.body(modeloDaForma, 'base');           // contorno + sombra colorida
 *   var id = fx.play('stormLightning', { self:tupa, target:oponente,
 *              anchor:ossoDaMao, dir:1 });    // no começo do golpe
 *   fx.hit(id);                               // quando o jogo confirmar
 *   fx.update(dt);                            // 1x por frame (0 = hitstop)
 *   fx.stop(id);                              // efeito em loop
 *   fx.clear();                               // fim da luta
 *
 * Nomes: light, med, heavy, low, air, push (com form), os 9 especiais,
 * os 6 ultimates (tocar no início da cine), grab, dash, formSwitch (com
 * form), entry, victory e queensPromise (loop, com form).
 * Extras: dur, reach, hit, loop e projs (os 3 projéteis de Amazon Claws).
 * ---------------------------------------------------------------------
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
/* 3º item opcional da key: 'in' acelera, 'out' chega rápido e assenta. */
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return k[2]?[k[0],full,k[2]]:[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));if(b[2]==='out')s=1-(1-s)*(1-s)*(1-s);else if(b[2]==='in')s=s*s;else s=s*s*(3-2*s);out=out||{};for(var j=0;j<POSE_KEYS.length;j++){var n=POSE_KEYS[j];out[n]=a[1][n]+(b[1][n]-a[1][n])*s;}return out;}
var GUARD_T={hipsY:-0.07,hipsYaw:0.08,armPL:0.80,armPR:0.68,foreL:0.50,foreR:0.62,abdL:-0.30,abdR:-0.24,thighL:0.36,thighR:-0.30,kneeL:0.34,kneeR:0.26,toeL:0.04,toeR:0.16,spinePitch:0.03,spineYaw:0.12,headPitch:-0.04};
/* Pose construída sobre a guarda: o que não é citado continua em guarda. */
function P(o){var r={},n;for(n in GUARD_T)r[n]=GUARD_T[n];for(n in o)r[n]=o[n];return r;}

/* Movimento por forma. w=peso, st=passada, ln=inclinação, ab=abertura.
 * Keys normalizadas 0..1: o tempo continua sendo o do jogo. */
function motionSet(w,st,ln,ab,breath){
 return{
  idle:{loop:true,breathSeconds:breath,keys:expandKeys([[0,GUARD_T],[0.34,P({hipsY:-0.062,spinePitch:0.012,headPitch:-0.052,armPL:0.82,armPR:0.70,abdL:-0.32,abdR:-0.26})],[0.70,P({hipsY:-0.07-0.012*w,spinePitch:0.042,spineYaw:0.10,headPitch:-0.032,kneeL:0.36,kneeR:0.28})],[1,GUARD_T]])},
  walk:{loop:true,keys:expandKeys([[0,P({hipsY:-0.09*w,thighL:0.52*st,thighR:-0.42*st,kneeL:0.16,kneeR:0.34,spineYaw:0.06})],[0.25,P({hipsY:-0.05,thighL:0.08,thighR:0.14,kneeL:0.20,kneeR:0.70})],[0.50,P({hipsY:-0.09*w,thighL:-0.42*st,thighR:0.52*st,kneeL:0.34,kneeR:0.16,spineYaw:0.18})],[0.75,P({hipsY:-0.05,thighL:0.14,thighR:0.08,kneeL:0.70,kneeR:0.20})],[1,P({hipsY:-0.09*w,thighL:0.52*st,thighR:-0.42*st,kneeL:0.16,kneeR:0.34,spineYaw:0.06})]])},
  run:{loop:true,keys:expandKeys([[0,P({hipsY:-0.12*w,thighL:0.88*st,thighR:-0.62*st,kneeL:0.30,kneeR:0.62,spinePitch:ln,headPitch:-ln*0.6,armPL:0.20,armPR:1.05,abdL:-0.30-ab,abdR:-0.24-ab})],[0.25,P({hipsY:-0.02,thighL:0.10,thighR:0.42,kneeL:0.24,kneeR:1.30,spinePitch:ln,headPitch:-ln*0.6})],[0.50,P({hipsY:-0.12*w,thighL:-0.62*st,thighR:0.88*st,kneeL:0.62,kneeR:0.30,spinePitch:ln,headPitch:-ln*0.6,armPL:1.05,armPR:0.20,abdL:-0.30-ab,abdR:-0.24-ab})],[0.75,P({hipsY:-0.02,thighL:0.42,thighR:0.10,kneeL:1.30,kneeR:0.24,spinePitch:ln,headPitch:-ln*0.6})],[1,P({hipsY:-0.12*w,thighL:0.88*st,thighR:-0.62*st,kneeL:0.30,kneeR:0.62,spinePitch:ln,headPitch:-ln*0.6,armPL:0.20,armPR:1.05,abdL:-0.30-ab,abdR:-0.24-ab})]])},
  jump:{keys:expandKeys([[0,GUARD_T],[0.10,P({hipsY:-0.20*w,thighL:0.62,kneeL:0.82,thighR:0.20,kneeR:0.78,spinePitch:0.16})],[0.28,P({hipsY:0,thighL:0.20,kneeL:0.18,thighR:-0.20,kneeR:0.22,spinePitch:-0.06,abdL:-0.55-ab,abdR:-0.50-ab}),'out'],[0.55,P({hipsY:0,thighL:0.72,kneeL:0.95,thighR:0.30,kneeR:0.85,abdL:-0.60-ab,abdR:-0.55-ab})],[0.84,P({hipsY:0,thighL:0.40,kneeL:0.30,thighR:-0.10,kneeR:0.30})],[0.92,P({hipsY:-0.18*w,thighL:0.60,kneeL:0.74,thighR:0,kneeR:0.62,spinePitch:0.14})],[1,GUARD_T]])},
  block:{keys:expandKeys([[0,GUARD_T],[0.30,P({hipsY:-0.12*w,armPL:1.12,armPR:0.98,foreL:1.02,foreR:1.08,spinePitch:0.10,headPitch:0.08,kneeL:0.48,kneeR:0.40}),'out'],[1,P({hipsY:-0.11*w,armPL:1.10,armPR:0.96,foreL:1.00,foreR:1.06,spinePitch:0.09,headPitch:0.07,kneeL:0.46,kneeR:0.38})]])},
  hurt:{keys:expandKeys([[0,GUARD_T],[0.18,P({hipsY:-0.10*w,spinePitch:-0.26/w,headPitch:-0.28,spineYaw:-0.12,armPL:0.40,armPR:0.30,abdL:-0.62,abdR:-0.58,thighR:-0.48,kneeR:0.42}),'out'],[0.52,P({hipsY:-0.13*w,spinePitch:0.16,headPitch:0.12,armPL:0.62,armPR:0.52,kneeL:0.46})],[1,GUARD_T]])}
 };
}
var TUPA_MOVEMENT={height:1.85,hp:1150,speedMultiplier:2.0,forms:['base','gaviao','onca'],formSwitchInFight:true,weapon:null,freeHands:true,baseWings:false,speaksAttackNamesOnlyInForm:'base',animalSounds:{gaviao:['sons/gaviao1.mp3','sons/gaviao2.mp3','sons/gaviao3.mp3'],onca:['sons/onca1.mp3','sons/onca2.mp3','sons/onca3.mp3','sons/onca4.mp3']},colors:{verdeNatureza:0x1faa3c,verdeClaro:0x7dff8a,verdeProfundo:0x0b5d24,azulOnca:0x1450ff,chamaAzulClara:0x66c2ff,runaVermelha:0xff2a2a,marromGaviao:0x6b3a1e},assetLoading:{priority:true,retry:true,assets:['modelo base','modelo gaviao','modelo onca','artes/ultimate-base1-nome.png','artes/ultimate-base2-nome.png','artes/ultimate-gaviao1-nome.png','artes/ultimate-gaviao2-nome.png','artes/ultimate-onca1-nome.png','artes/ultimate-onca2-nome.png','artes/nome-tupa.png','artes/tupa-venceu.png','voz opcao 5 avocado_v2:vd3_vd2_coaxing_seashell','sons/gaviao1.mp3','sons/gaviao2.mp3','sons/gaviao3.mp3','sons/onca1.mp3','sons/onca2.mp3','sons/onca3.mp3','sons/onca4.mp3']},dash:{base:{distance:1.90,duration:0.18,cooldown:0.50,visual:'desliza como raio verde natureza deixando faíscas verdes e folhas'},gaviao:{distance:2.00,duration:0.18,cooldown:0.50,visual:'desliza como raio verde natureza com penas e folhas'},onca:{distance:1.90,duration:0.18,cooldown:0.50,visual:'salto baixo e feroz com rastro de chamas azuis'}},grabs:{base:{visual:'agarra pelo pescoço com uma mão e ergue o oponente, raízes verdes prendem as pernas dele, raio verde natureza direto no peito jogando pra trás entre folhas e faíscas',voice:'vozes/ataques/agarrao-base.mp3'},gaviao:{visual:'garras nos ombros, sobe com o oponente girando na tempestade verde e solta de cima; ele cai de costas com faíscas verdes',sound:'sons/gaviao2.mp3'},onca:{visual:'mordida no ombro com chamas azuis na boca, arrasta pelo chão deixando rastro de fogo azul e joga pra longe com giro da cabeça, rosnando',sound:'sons/onca2.mp3'}},passive:{name:"Queen's Promise",visual:'abaixo de metade da vida, raízes verdes sobem ao redor dela em qualquer forma, regenera vida aos poucos e a energia da forma acende mais forte (verde natureza na base/gavião, azul na onça)'},entry:{visual:'tempestade verde se forma, raio verde natureza cai rachando a terra com raízes brotando ao redor, Tupã surge na forma base SEM cruzar os braços, cabelos pretos longos ao vento, pinturas vermelhas no rosto, guarda de rainha'},victory:{visual:'volta à forma base, caminha devagar até o oponente caído, para ao lado dele olhando pra baixo, raízes verdes brotando ao redor dos pés, folhas caindo na tempestade que acalma, queixo erguido de rainha'},voice:{option:5,id:'avocado_v2:vd3_vd2_coaxing_seashell',selection:'This is my territory. Leave, or become part of my collection.',speaksOnlyInForm:'base'},gallery:{title:'Tupã: rainha divina do panteão guarani',lore:'Tupã não abandona o próprio território nem quem depende dela. Quem invade, vira crânio na coleção.'},
 motion:{base:motionSet(1.0,1.0,0.20,0,3.4),gaviao:motionSet(1.1,0.8,0.26,0.35,2.8),onca:motionSet(1.3,1.15,0.32,0,3.0)}};

var TUPA_BASICS={
 base:{
          light: { label: 'palma de faíscas verdes', dur: 0.42, a0: 0.38, a1: 0.64, reach: 1.08, push: 1.2, react: 0.16, lunge: 0.35, power: 0.55, h: 'mid', anchor: 'handR', dmg: 26,
            keys: expandKeys([[0, GUARD_T], [0.18, P({ armPR: 0.30, foreR: 1.15, spineYaw: -0.16, hipsYaw: -0.02, hipsY: -0.10, kneeL: 0.42 })], [0.39, P({ armPR: 1.38, foreR: 0.14, spineYaw: 0.34, hipsYaw: 0.20, hipsY: -0.10, thighL: 0.46, kneeL: 0.44 }), 'out'], [0.5, P({ armPR: 1.45, foreR: 0.08, spineYaw: 0.36, hipsYaw: 0.22, hipsY: -0.10, thighL: 0.48, kneeL: 0.46, spinePitch: 0.08 })], [0.64, P({ armPR: 1.34, foreR: 0.22, spineYaw: 0.29, hipsYaw: 0.18, hipsY: -0.10 })], [0.83, P({ armPR: 0.54, foreR: 0.80, spineYaw: 0.07, hipsY: -0.09 })], [1, GUARD_T]]) },
          med: { label: 'chute giratório de folhas', dur: 0.52, a0: 0.42, a1: 0.68, reach: 1.28, push: 1.8, react: 0.20, lunge: 0.45, power: 0.7, h: 'mid', anchor: 'footR', trailW: 0.10, dmg: 46,
            keys: expandKeys([[0, GUARD_T], [0.20, P({ thighR: 0.55, kneeR: 1.25, hipsYaw: 0.22, spineYaw: 0.30, hipsY: -0.11, kneeL: 0.42 })], [0.43, P({ thighR: 1.28, kneeR: 0.22, spineYaw: -0.40, hipsYaw: -0.30, hipsY: -0.03, thighL: 0.08, kneeL: 0.18, abdR: -0.55 }), 'out'], [0.5, P({ thighR: 1.35, kneeR: 0.10, spineYaw: -0.45, hipsYaw: -0.35, hipsY: -0.02, thighL: 0.06, kneeL: 0.16, spinePitch: -0.10, armPL: 0.95, armPR: 0.35, abdR: -0.60 })], [0.67, P({ thighR: 1.08, kneeR: 0.42, spineYaw: -0.38, hipsYaw: -0.32, thighL: 0.10, kneeL: 0.22, abdR: -0.50 })], [0.85, P({ thighR: 0.22, kneeR: 0.62, spineYaw: -0.04, hipsYaw: -0.06, hipsY: -0.09 })], [1, GUARD_T]]) },
          heavy: { label: 'descarga verde duas mãos', dur: 0.66, a0: 0.48, a1: 0.74, reach: 1.12, push: 3.0, react: 0.30, lunge: 0.40, power: 1.0, h: 'mid', anchor: 'handL', dmg: 76,
            keys: expandKeys([[0, GUARD_T], [0.28, P({ armPL: 0.34, armPR: 0.34, foreL: 1.28, foreR: 1.28, spinePitch: -0.12, hipsY: -0.16, headPitch: 0.03, thighL: 0.30, kneeL: 0.52, kneeR: 0.46, spineYaw: 0 })], [0.49, P({ armPL: 1.32, armPR: 1.32, foreL: 0.14, foreR: 0.14, spinePitch: 0.14, hipsY: -0.12, thighL: 0.54, kneeL: 0.50, thighR: -0.42, kneeR: 0.16, spineYaw: 0 }), 'out'], [0.55, P({ armPL: 1.40, armPR: 1.40, foreL: 0.05, foreR: 0.05, spinePitch: 0.16, hipsY: -0.12, thighL: 0.58, kneeL: 0.54, thighR: -0.46, kneeR: 0.12, spineYaw: 0 })], [0.74, P({ armPL: 1.34, armPR: 1.34, foreL: 0.12, foreR: 0.12, spinePitch: 0.18, hipsY: -0.13, thighL: 0.56, kneeL: 0.54, thighR: -0.44, kneeR: 0.16, spineYaw: 0.02 })], [0.89, P({ armPL: 0.92, armPR: 0.82, foreL: 0.42, foreR: 0.50, spinePitch: 0.08, hipsY: -0.10 })], [1, GUARD_T]]) },
          low: { label: 'rasteira de raiz', dur: 0.50, a0: 0.42, a1: 0.68, reach: 1.32, push: 1.6, react: 0.20, lunge: 0.55, power: 0.62, h: 'low', anchor: 'footL', trailW: 0.09, dmg: 40,
            keys: expandKeys([[0, GUARD_T], [0.21, P({ hipsY: -0.25, thighL: 0.92, kneeL: 1.25, thighR: 0.48, kneeR: 1.05, spinePitch: 0.24, hipsYaw: -0.16 })], [0.43, P({ hipsY: -0.30, thighL: 1.40, kneeL: 0.18, thighR: 0.52, kneeR: 1.16, spinePitch: 0.21, hipsYaw: 0.18 }), 'out'], [0.5, P({ hipsY: -0.30, thighL: 1.45, kneeL: 0.08, thighR: 0.52, kneeR: 1.18, spinePitch: 0.20, hipsYaw: 0.26, abdL: -0.55 })], [0.67, P({ hipsY: -0.28, thighL: 1.26, kneeL: 0.30, thighR: 0.48, kneeR: 1.08, spinePitch: 0.20, hipsYaw: 0.30 })], [0.86, P({ hipsY: -0.16, thighL: 0.60, kneeL: 0.60, thighR: 0, kneeR: 0.56, spinePitch: 0.12 })], [1, GUARD_T]]) },
          air: { label: 'chute aéreo diagonal', dur: 0.50, a0: 0.40, a1: 0.70, reach: 1.22, push: 2.0, react: 0.23, lunge: 0.60, power: 0.78, h: 'air', anchor: 'footR', trailW: 0.10, dmg: 56,
            keys: expandKeys([[0, GUARD_T], [0.19, P({ thighR: 0.78, kneeR: 1.22, thighL: 0.50, kneeL: 0.85, spinePitch: -0.06, abdL: -0.60, abdR: -0.55 })], [0.41, P({ thighR: 1.10, kneeR: 0.34, thighL: 0.55, kneeL: 1.00, spinePitch: 0.19, hipsPitch: 0.22, abdL: -0.62, abdR: -0.60 }), 'out'], [0.5, P({ thighR: 1.15, kneeR: 0.25, thighL: 0.56, kneeL: 1.05, spinePitch: 0.22, hipsPitch: 0.25, abdL: -0.64, abdR: -0.62 })], [0.70, P({ thighR: 1.02, kneeR: 0.32, thighL: 0.50, kneeL: 0.90, spinePitch: 0.18, hipsPitch: 0.20 })], [1, GUARD_T]]) },
          push: { label: 'empurrão de vento da tempestade', dur: 0.48, a0: 0.42, a1: 0.68, reach: 1.08, push: 4.2, react: 0.26, lunge: 0.30, power: 0.72, h: 'mid', anchor: 'handR', dmg: 42,
            keys: expandKeys([[0, GUARD_T], [0.21, P({ armPL: 0.55, armPR: 0.55, foreL: 1.20, foreR: 1.20, spinePitch: -0.08, hipsY: -0.12, spineYaw: 0.02 })], [0.43, P({ armPL: 1.28, armPR: 1.28, foreL: 0.14, foreR: 0.14, spinePitch: 0.12, hipsY: -0.10, spineYaw: 0 }), 'out'], [0.5, P({ armPL: 1.35, armPR: 1.35, foreL: 0.05, foreR: 0.05, spinePitch: 0.14, hipsY: -0.10, thighL: 0.50, kneeL: 0.46, spineYaw: 0 })], [0.68, P({ armPL: 1.28, armPR: 1.28, foreL: 0.14, foreR: 0.14, abdL: -0.42, abdR: -0.38, spinePitch: 0.13 })], [1, GUARD_T]]) }
 },
 gaviao:{
          light: { label: 'bicada rápida', dur: 0.40, a0: 0.36, a1: 0.62, reach: 1.15, push: 1.2, react: 0.16, lunge: 0.40, power: 0.55, h: 'mid', anchor: 'beak', dmg: 26, sound:'sons/gaviao1.mp3',
            keys: expandKeys([[0, GUARD_T], [0.17, P({ spinePitch: -0.14, headPitch: -0.24, abdL: -0.55, abdR: -0.50, hipsY: -0.10 })], [0.37, P({ spinePitch: 0.35, headPitch: 0.26, abdL: -0.75, abdR: -0.70 }), 'out'], [0.5, P({ spinePitch: 0.38, headPitch: 0.30, abdL: -0.80, abdR: -0.75, thighL: 0.48, kneeL: 0.44 })], [0.63, P({ spinePitch: 0.28, headPitch: 0.12, abdL: -0.60, abdR: -0.55 })], [1, GUARD_T]]) },
          med: { label: 'garra girando', dur: 0.52, a0: 0.42, a1: 0.68, reach: 1.30, push: 1.8, react: 0.20, lunge: 0.45, power: 0.7, h: 'mid', anchor: 'talonR', trailW: 0.10, dmg: 46, sound:'sons/gaviao3.mp3',
            keys: expandKeys([[0, GUARD_T], [0.20, P({ hipsYaw: 0.34, spineYaw: 0.32, thighR: 0.40, kneeR: 1.05, abdL: -0.85, abdR: -0.80 })], [0.43, P({ hipsYaw: -0.44, spineYaw: -0.40, thighR: 1.05, kneeR: 0.24, abdL: -0.95, abdR: -0.90 }), 'out'], [0.5, P({ hipsYaw: -0.50, spineYaw: -0.45, thighR: 1.10, kneeR: 0.16, abdL: -1.00, abdR: -0.95, spinePitch: -0.10 })], [0.68, P({ hipsYaw: -0.46, spineYaw: -0.40, thighR: 0.80, kneeR: 0.50, abdL: -0.80, abdR: -0.75 })], [1, GUARD_T]]) },
          heavy: { label: 'batida de asa pesada', dur: 0.64, a0: 0.46, a1: 0.72, reach: 1.35, push: 3.2, react: 0.30, lunge: 0.35, power: 1.0, h: 'mid', anchor: 'wingR', trailW: 0.12, dmg: 76, sound:'sons/gaviao2.mp3',
            keys: expandKeys([[0, GUARD_T], [0.27, P({ abdR: -0.12, spineYaw: 0.42, hipsYaw: 0.26, hipsY: -0.15, spinePitch: -0.06, abdL: -0.70, kneeL: 0.50 })], [0.47, P({ abdR: -1.12, spineYaw: -0.34, hipsYaw: -0.16, hipsY: -0.11, abdL: -0.50 }), 'out'], [0.55, P({ abdR: -1.20, spineYaw: -0.40, hipsYaw: -0.22, hipsY: -0.11, spinePitch: 0.12, abdL: -0.45, thighL: 0.54, kneeL: 0.50 })], [0.73, P({ abdR: -0.95, spineYaw: -0.44, hipsYaw: -0.22, hipsY: -0.12, spinePitch: 0.14 })], [0.89, P({ abdR: -0.50, spineYaw: -0.08, hipsY: -0.09 })], [1, GUARD_T]]) },
          low: { label: 'mergulho baixo', dur: 0.50, a0: 0.42, a1: 0.68, reach: 1.35, push: 1.6, react: 0.20, lunge: 0.60, power: 0.62, h: 'low', anchor: 'talonL', trailW: 0.09, dmg: 40, sound:'sons/gaviao1.mp3',
            keys: expandKeys([[0, GUARD_T], [0.20, P({ hipsY: -0.02, spinePitch: -0.10, abdL: -0.95, abdR: -0.90 })], [0.43, P({ hipsY: -0.27, spinePitch: 0.28, thighL: 1.00, kneeL: 0.30, abdL: -0.60, abdR: -0.55 }), 'out'], [0.5, P({ hipsY: -0.28, spinePitch: 0.30, thighL: 1.10, kneeL: 0.20, abdL: -0.50, abdR: -0.45, headPitch: -0.12 })], [0.68, P({ hipsY: -0.24, spinePitch: 0.26, thighL: 0.90, kneeL: 0.40, abdL: -0.65, abdR: -0.60 })], [1, GUARD_T]]) },
          air: { label: 'bicada diagonal descendo', dur: 0.50, a0: 0.40, a1: 0.70, reach: 1.25, push: 2.0, react: 0.23, lunge: 0.65, power: 0.78, h: 'air', anchor: 'beak', trailW: 0.10, dmg: 56, sound:'sons/gaviao3.mp3',
            keys: expandKeys([[0, GUARD_T], [0.19, P({ spinePitch: -0.16, headPitch: -0.20, hipsPitch: -0.08, abdL: -1.05, abdR: -1.00 })], [0.41, P({ spinePitch: 0.32, hipsPitch: 0.25, headPitch: 0.10, abdL: -0.45, abdR: -0.40 }), 'out'], [0.5, P({ spinePitch: 0.35, hipsPitch: 0.28, headPitch: 0.14, abdL: -0.38, abdR: -0.34, thighL: 0.10, thighR: -0.20 })], [0.70, P({ spinePitch: 0.28, hipsPitch: 0.20, abdL: -0.65, abdR: -0.60 })], [1, GUARD_T]]) },
          push: { label: 'rajada de vento', dur: 0.48, a0: 0.42, a1: 0.68, reach: 1.20, push: 4.4, react: 0.26, lunge: 0.25, power: 0.72, h: 'mid', anchor: 'wingR', dmg: 42, sound:'sons/gaviao2.mp3',
            keys: expandKeys([[0, GUARD_T], [0.22, P({ abdL: -0.20, abdR: -0.16, spinePitch: -0.10, hipsY: -0.12 })], [0.43, P({ abdL: -1.02, abdR: -1.02, spinePitch: 0.10 }), 'out'], [0.5, P({ abdL: -1.10, abdR: -1.10, spinePitch: 0.12, thighL: 0.46, kneeL: 0.42 })], [0.68, P({ abdL: -0.92, abdR: -0.90, spinePitch: 0.13 })], [1, GUARD_T]]) }
 },
 onca:{
          light: { label: 'patada de chamas azuis', dur: 0.40, a0: 0.36, a1: 0.62, reach: 1.12, push: 1.3, react: 0.16, lunge: 0.40, power: 0.58, h: 'mid', anchor: 'pawR', dmg: 28, sound:'sons/onca1.mp3',
            keys: expandKeys([[0, GUARD_T], [0.17, P({ armPR: 0.40, foreR: 0.95, spineYaw: -0.18, hipsY: -0.12 })], [0.37, P({ armPR: 1.30, foreR: 0.20, spineYaw: 0.31, hipsY: -0.10 }), 'out'], [0.5, P({ armPR: 1.35, foreR: 0.12, spineYaw: 0.34, hipsYaw: 0.18, hipsY: -0.10, headPitch: 0.06 })], [0.63, P({ armPR: 1.05, foreR: 0.30, spineYaw: 0.34, hipsY: -0.11 })], [1, GUARD_T]]) },
          med: { label: 'garra girando azul', dur: 0.52, a0: 0.42, a1: 0.68, reach: 1.28, push: 1.9, react: 0.20, lunge: 0.45, power: 0.72, h: 'mid', anchor: 'pawL', trailW: 0.10, dmg: 48, sound:'sons/onca2.mp3',
            keys: expandKeys([[0, GUARD_T], [0.20, P({ hipsYaw: 0.34, spineYaw: 0.32, armPL: 0.40, foreL: 0.95, hipsY: -0.14 })], [0.43, P({ hipsYaw: -0.42, spineYaw: -0.37, armPL: 1.36, foreL: 0.18, hipsY: -0.10 }), 'out'], [0.5, P({ hipsYaw: -0.48, spineYaw: -0.42, armPL: 1.42, foreL: 0.10, hipsY: -0.10, headPitch: 0.06 })], [0.68, P({ hipsYaw: -0.44, spineYaw: -0.40, armPL: 1.10, foreL: 0.30, hipsY: -0.12 })], [1, GUARD_T]]) },
          heavy: { label: 'mordida pesada', dur: 0.64, a0: 0.46, a1: 0.72, reach: 1.10, push: 3.0, react: 0.30, lunge: 0.45, power: 1.0, h: 'mid', anchor: 'jaw', dmg: 78, sound:'sons/onca3.mp3',
            keys: expandKeys([[0, GUARD_T], [0.27, P({ spinePitch: -0.16, headPitch: -0.28, hipsY: -0.18, thighL: 0.44, kneeL: 0.66, kneeR: 0.52 })], [0.47, P({ spinePitch: 0.31, headPitch: 0.20, hipsY: -0.10, armPL: 1.05, armPR: 0.95 }), 'out'], [0.55, P({ spinePitch: 0.34, headPitch: 0.26, hipsY: -0.10, armPL: 1.10, armPR: 1.00, thighL: 0.54, kneeL: 0.50, thighR: -0.44 })], [0.66, P({ spinePitch: 0.32, headPitch: 0.18, spineYaw: 0.26, hipsY: -0.12, armPL: 1.05, armPR: 0.95 })], [0.76, P({ spinePitch: 0.28, headPitch: 0.16, spineYaw: -0.06, hipsY: -0.12 })], [1, GUARD_T]]) },
          low: { label: 'patada baixa rasteira', dur: 0.50, a0: 0.42, a1: 0.68, reach: 1.32, push: 1.7, react: 0.20, lunge: 0.55, power: 0.64, h: 'low', anchor: 'pawL', trailW: 0.09, dmg: 42, sound:'sons/onca1.mp3',
            keys: expandKeys([[0, GUARD_T], [0.20, P({ hipsY: -0.24, spinePitch: 0.12, armPL: 0.30, spineYaw: 0.30, kneeL: 0.72, kneeR: 0.66 })], [0.43, P({ hipsY: -0.30, spinePitch: 0.21, armPL: 0.92, foreL: 0.14, spineYaw: -0.22, kneeL: 0.80, kneeR: 0.76 }), 'out'], [0.5, P({ hipsY: -0.30, spinePitch: 0.22, armPL: 0.96, foreL: 0.08, spineYaw: -0.28, thighL: 0.62, kneeL: 0.82, kneeR: 0.78 })], [0.68, P({ hipsY: -0.26, spinePitch: 0.20, armPL: 0.80, spineYaw: -0.26, kneeL: 0.70, kneeR: 0.66 })], [1, GUARD_T]]) },
          air: { label: 'salto com garra descendo', dur: 0.50, a0: 0.40, a1: 0.70, reach: 1.24, push: 2.1, react: 0.23, lunge: 0.62, power: 0.80, h: 'air', anchor: 'pawR', trailW: 0.10, dmg: 58, sound:'sons/onca4.mp3',
            keys: expandKeys([[0, GUARD_T], [0.19, P({ hipsY: 0.06, spinePitch: -0.14, armPL: 1.75, armPR: 1.90, foreL: 0.40, foreR: 0.40 })], [0.41, P({ hipsY: 0.18, spinePitch: 0.23, armPL: 1.40, armPR: 1.42, foreL: 0.16, foreR: 0.14 }), 'out'], [0.5, P({ hipsY: 0.20, spinePitch: 0.26, armPL: 1.22, armPR: 1.20, foreL: 0.10, foreR: 0.08, thighL: -0.10, thighR: -0.36, kneeL: 0.52, kneeR: 0.46 })], [0.70, P({ hipsY: 0.08, spinePitch: 0.24, armPL: 0.92, armPR: 0.82 })], [1, GUARD_T]]) },
          push: { label: 'rugido curto', dur: 0.48, a0: 0.42, a1: 0.68, reach: 1.15, push: 4.4, react: 0.26, lunge: 0.20, power: 0.72, h: 'mid', anchor: 'jaw', dmg: 42, sound:'sons/onca3.mp3',
            keys: expandKeys([[0, GUARD_T], [0.22, P({ headPitch: 0.16, spinePitch: 0.12, hipsY: -0.14 })], [0.43, P({ headPitch: -0.16, spinePitch: -0.08, hipsY: -0.12 }), 'out'], [0.5, P({ headPitch: -0.18, spinePitch: -0.10, hipsY: -0.12, abdL: -0.46, abdR: -0.42, kneeL: 0.46, kneeR: 0.40 })], [0.68, P({ headPitch: -0.12, spinePitch: -0.05, hipsY: -0.12, abdL: -0.42, abdR: -0.38 })], [1, GUARD_T]]) }
 }
};
var TUPA_SPECIALS={
 base:{
          stormLightning: { label: 'Storm Lightning', type: 'strikeSpc', effect: 'stormLightning', dur: 0.95, a0: 0.42, a1: 0.68, cd: 2.0, push: 2.0, react: 0.28, power: 0.85, anchor: 'handR', dmg: 65, voice: 'vozes/ataques/storm-lightning.mp3',
            keys: expandKeys([[0, GUARD_T], [0.16, P({ armPR: 0.42, foreR: 0.95, hipsY: -0.14, spinePitch: 0.10, headPitch: 0.06 })], [0.34, P({ armPR: 2.00, foreR: 0.10, headPitch: -0.12, spinePitch: -0.09, hipsY: -0.03 }), 'out'], [0.42, P({ armPR: 2.05, foreR: 0.05, headPitch: -0.14, spinePitch: -0.10, hipsY: -0.02, armPL: 0.55, abdL: -0.48 })], [0.50, P({ armPR: 1.72, foreR: 0.05, spinePitch: 0.10, hipsY: -0.12, headPitch: 0.02 }), 'in'], [0.62, P({ armPR: 1.55, foreR: 0.08, spinePitch: 0.14, hipsY: -0.13, thighL: 0.48, kneeL: 0.50 })], [0.80, P({ armPR: 1.10, foreR: 0.34, spinePitch: 0.08 })], [1, GUARD_T]]) },
          mothersRoots: { label: "Mother's Roots", type: 'trapSpc', effect: 'mothersRoots', dur: 1.05, a0: 0.40, a1: 0.80, cd: 2.6, push: 0.6, react: 0.30, power: 0.6, anchor: 'footR', dmg: 30, trapSeconds: 1.6, voice: 'vozes/ataques/mothers-roots.mp3',
            keys: expandKeys([[0, GUARD_T], [0.24, P({ hipsY: 0, thighR: 1.15, kneeR: 1.20, spinePitch: -0.10, armPL: 1.05, armPR: 0.95 })], [0.40, P({ hipsY: -0.16, thighR: 0.85, kneeR: 0.20, spinePitch: 0.12, armPL: 0.62, armPR: 0.52, kneeL: 0.52 }), 'in'], [0.56, P({ hipsY: -0.18, thighR: 0.62, kneeR: 0.44, spinePitch: 0.16, armPL: 0.95, armPR: 0.90, foreL: 0.72, foreR: 0.76, kneeL: 0.56 })], [0.80, P({ hipsY: -0.13, thighR: 0.18, kneeR: 0.38, spinePitch: 0.09, armPL: 0.90, armPR: 0.82 })], [1, GUARD_T]]) },
          skullCollector: { label: 'Skull Collector', type: 'dashSpc', effect: 'skullCollector', dur: 0.92, a0: 0.40, a1: 0.70, cd: 1.9, push: 4.6, react: 0.34, power: 0.95, anchor: 'handR', trailW: 0.11, dmg: 70, voice: 'vozes/ataques/skull-collector.mp3',
            keys: expandKeys([[0, GUARD_T], [0.20, P({ armPR: 0.20, foreR: 1.30, spineYaw: -0.28, hipsY: -0.16, spinePitch: 0.14, kneeL: 0.56 })], [0.38, P({ armPR: 1.48, foreR: 0.36, spineYaw: 0.28, hipsY: -0.08, spinePitch: 0.12, thighL: 0.62, kneeL: 0.40 }), 'out'], [0.45, P({ armPR: 1.55, foreR: 0.25, spineYaw: 0.34, hipsY: -0.06, spinePitch: 0.08, thighL: 0.56, kneeL: 0.42 })], [0.58, P({ armPR: 1.62, foreR: 0.32, spineYaw: 0.30, hipsY: -0.07, spinePitch: 0.02, headPitch: -0.08 })], [0.68, P({ armPR: 1.40, foreR: 0.05, spineYaw: 0.40, hipsY: -0.12, spinePitch: 0.16, kneeL: 0.50 }), 'out'], [0.84, P({ armPR: 1.00, foreR: 0.36, spineYaw: 0.22 })], [1, GUARD_T]]) }
 },
 gaviao:{
          songOfTheSky: { label: 'Song of the Sky', type: 'beamSpc', effect: 'songOfTheSky', dur: 1.15, a0: 0.45, a1: 0.85, cd: 2.2, push: 3.4, react: 0.32, power: 0.95, anchor: 'beak', trailW: 0.13, dmg: 70, sound: 'sons/gaviao2.mp3',
            keys: expandKeys([[0, GUARD_T], [0.22, P({ headPitch: 0.10, spinePitch: 0.10, abdL: -0.40, abdR: -0.36, hipsY: -0.14 })], [0.45, P({ headPitch: -0.16, spinePitch: -0.12, abdL: -0.90, abdR: -0.90, hipsY: -0.04 })], [0.52, P({ headPitch: 0.10, spinePitch: 0.14, abdL: -1.05, abdR: -1.05, hipsY: -0.12, kneeL: 0.46 }), 'out'], [0.70, P({ headPitch: 0.18, spinePitch: 0.20, abdL: -0.98, abdR: -0.98, hipsY: -0.13, kneeL: 0.48 })], [0.86, P({ headPitch: 0.10, spinePitch: 0.14, abdL: -0.70, abdR: -0.66 })], [1, GUARD_T]]) },
          skyDive: { label: 'Sky Dive', type: 'dashSpc', effect: 'skyDive', dur: 0.92, a0: 0.40, a1: 0.72, cd: 1.8, push: 4.2, react: 0.32, power: 0.92, anchor: 'talonR', trailW: 0.12, dmg: 68, sound: 'sons/gaviao1.mp3',
            keys: expandKeys([[0, GUARD_T], [0.12, P({ hipsY: -0.16, spinePitch: 0.12, abdL: -0.20, abdR: -0.16 })], [0.35, P({ hipsY: 0.30, spinePitch: -0.16, abdL: -1.20, abdR: -1.15, thighL: 0.20, thighR: 0.10 }), 'out'], [0.44, P({ hipsY: 0.24, spinePitch: 0.26, hipsPitch: 0.24, abdL: -0.40, abdR: -0.36, thighL: 0.85, thighR: 0.80 }), 'in'], [0.60, P({ hipsY: 0.05, spinePitch: 0.34, hipsPitch: 0.30, abdL: -0.30, abdR: -0.26, thighL: 1.00, thighR: 0.95, kneeL: 0.20, kneeR: 0.18 })], [0.76, P({ hipsY: 0.12, spinePitch: -0.10, hipsPitch: -0.08, abdL: -1.10, abdR: -1.05 })], [1, GUARD_T]]) },
          stormWings: { label: 'Storm Wings', type: 'waveSpc', effect: 'stormWings', dur: 1.00, a0: 0.42, a1: 0.78, cd: 2.1, push: 5.0, react: 0.30, power: 0.85, anchor: 'wingR', trailW: 0.12, dmg: 60, sound: 'sons/gaviao3.mp3',
            keys: expandKeys([[0, GUARD_T], [0.18, P({ abdL: -0.55, abdR: -0.50, hipsY: -0.14, spinePitch: 0.10 })], [0.36, P({ abdL: -1.18, abdR: -1.18, spinePitch: -0.09, hipsY: -0.02 })], [0.42, P({ abdL: -1.25, abdR: -1.25, spinePitch: -0.10, hipsY: -0.01, headPitch: -0.12 })], [0.52, P({ abdL: -0.40, abdR: -0.40, spinePitch: 0.14, hipsY: -0.13, armPL: 1.10, armPR: 1.05 }), 'in'], [0.66, P({ abdL: -0.25, abdR: -0.25, spinePitch: 0.18, hipsY: -0.14, armPL: 1.15, armPR: 1.10, kneeL: 0.50 })], [0.84, P({ abdL: -0.50, abdR: -0.46, spinePitch: 0.08 })], [1, GUARD_T]]) }
 },
 onca:{
          blueFlamePounce: { label: 'Blue Flame Pounce', type: 'dashSpc', effect: 'blueFlamePounce', dur: 0.92, a0: 0.40, a1: 0.72, cd: 1.8, push: 4.4, react: 0.34, power: 0.95, anchor: 'pawR', trailW: 0.12, dmg: 70, knockdown: true, sound: 'sons/onca4.mp3',
            keys: expandKeys([[0, GUARD_T], [0.22, P({ hipsY: -0.20, spinePitch: 0.14, thighL: 0.62, kneeL: 0.86, thighR: 0.18, kneeR: 0.84, headPitch: -0.12 })], [0.35, P({ hipsY: -0.22, spinePitch: 0.18, thighL: 0.66, kneeL: 0.92, thighR: 0.22, kneeR: 0.90, headPitch: -0.16 })], [0.44, P({ hipsY: 0.16, spinePitch: 0.12, armPL: 1.55, armPR: 1.60, foreL: 0.20, foreR: 0.18, thighL: -0.20, thighR: -0.46, kneeL: 0.20, kneeR: 0.18 }), 'out'], [0.60, P({ hipsY: 0.26, spinePitch: 0.28, armPL: 1.30, armPR: 1.34, foreL: 0.08, foreR: 0.06, thighL: 0.10, thighR: -0.20, kneeL: 0.52, kneeR: 0.48 })], [0.82, P({ hipsY: -0.20, spinePitch: 0.20, headPitch: -0.14, kneeL: 0.78, kneeR: 0.70 })], [1, GUARD_T]]) },
          jaguarRoar: { label: 'Jaguar Roar', type: 'waveSpc', effect: 'jaguarRoar', dur: 1.00, a0: 0.42, a1: 0.78, cd: 2.1, push: 5.2, react: 0.30, power: 0.85, anchor: 'jaw', trailW: 0.12, dmg: 60, sound: 'sons/onca3.mp3',
            keys: expandKeys([[0, GUARD_T], [0.20, P({ hipsY: -0.16, headPitch: 0.10, spinePitch: 0.10, kneeL: 0.56, kneeR: 0.48 })], [0.42, P({ headPitch: -0.20, spinePitch: -0.12, hipsY: -0.12, abdL: -0.50, abdR: -0.46 })], [0.50, P({ headPitch: 0.10, spinePitch: 0.13, hipsY: -0.15, abdL: -0.54, abdR: -0.50, kneeL: 0.56, kneeR: 0.50 }), 'out'], [0.66, P({ headPitch: 0.16, spinePitch: 0.18, hipsY: -0.16, abdL: -0.50, abdR: -0.46, kneeL: 0.58, kneeR: 0.52 })], [0.84, P({ headPitch: 0.04, spinePitch: 0.10, hipsY: -0.12 })], [1, GUARD_T]]) },
          amazonClaws: { label: 'Amazon Claws', type: 'projSpc', effect: 'amazonClaws', dur: 1.10, a0: 0.42, a1: 0.88, spawnU: 0.48, cd: 2.0, push: 1.5, react: 0.24, power: 0.82, anchor: 'pawR', dmg: 48, claws: 3, sound: 'sons/onca1.mp3',
            proj: { speed: 7.4, vy: 0, y: 1.05, size: 1.0, claw: true, count: 3, interval: 0.15 },
            keys: expandKeys([[0, GUARD_T], [0.26, P({ armPR: 0.30, foreR: 1.10, spineYaw: -0.32, hipsY: -0.15 })], [0.48, P({ armPR: 1.55, foreR: 0.10, spineYaw: 0.36, hipsY: -0.10, armPL: 0.40, foreL: 0.95 }), 'in'], [0.60, P({ armPR: 0.95, armPL: 1.45, foreL: 0.14, spineYaw: -0.28, hipsY: -0.11 })], [0.72, P({ armPL: 1.55, foreL: 0.08, spineYaw: -0.36, hipsY: -0.11, armPR: 1.30, foreR: 0.30 })], [0.86, P({ armPL: 1.10, armPR: 0.95, spineYaw: -0.08, hipsY: -0.10 })], [1, GUARD_T]]) }
 }
};
function ult(id,label,dmg,cineDur,reach,stylizedName,extra){var u={id:id,label:label,dmg:dmg,dashDur:0.70,cineDur:cineDur,recoverDur:0.9,cd:dmg>280?8:6,dashSpeed:0,reach:reach,power:1.0,trailW:0.14,stylizedName:stylizedName,endsInKnockout:true,dashKeys:expandKeys([[0,GUARD_T],[0.25,P({hipsY:-0.17,spinePitch:0.16,armPL:0.55,armPR:0.45,foreL:1.05,foreR:1.10,kneeL:0.58})],[0.6,P({armPL:1.2,armPR:1.2,foreL:0.9,foreR:0.9,spinePitch:0.10,hipsY:-0.11,thighL:0.50,kneeL:0.44})],[1,GUARD_T]]),cineKeys:expandKeys([[0,GUARD_T],[0.4,{armPL:1.55,armPR:1.55,abdL:-0.85,abdR:-0.85,headPitch:-0.14}],[0.7,{armPL:1.40,armPR:1.40,spinePitch:0.16}],[1,GUARD_T]]),recoverKeys:expandKeys([[0,GUARD_T],[0.28,P({hipsY:-0.14,spinePitch:0.16,headPitch:0.10,armPL:0.50,armPR:0.42,kneeL:0.50,kneeR:0.42})],[0.66,P({hipsY:-0.10,spinePitch:0.08,headPitch:0.02,armPL:0.66,armPR:0.56})],[1,GUARD_T]])};for(var k in extra)u[k]=extra[k];return u;}
var TUPA_ULTIMATES={
 base:{
  rootOfTheHeavens: ult('rootOfTheHeavens','Root of the Heavens',260,3.0,3.40,'artes/ultimate-base1-nome.png',{anchor:'handR',voice:'vozes/ataques/root-of-the-heavens.mp3',
   cineKeys:expandKeys([[0,GUARD_T],[0.12,P({hipsY:-0.20,spinePitch:0.22,headPitch:0.12,armPL:0.40,armPR:0.36,foreL:0.30,foreR:0.30,abdL:-0.55,abdR:-0.50,kneeL:0.66,kneeR:0.58})],[0.28,P({hipsY:-0.03,armPL:1.35,armPR:1.35,foreL:0.45,foreR:0.45,abdL:-0.70,abdR:-0.70,headPitch:-0.06}),'out'],[0.40,P({armPL:1.55,armPR:1.55,foreL:0.20,foreR:0.20,abdL:-0.85,abdR:-0.85,headPitch:-0.14,hipsY:-0.02})],[0.66,P({armPL:1.95,armPR:1.95,foreL:0.10,foreR:0.10,abdL:-0.60,abdR:-0.60,headPitch:-0.18,spinePitch:-0.08,hipsY:-0.01})],[0.70,P({armPL:1.40,armPR:1.40,foreL:0.08,foreR:0.08,spinePitch:0.16,hipsY:-0.15,kneeL:0.54}),'in'],[0.86,P({armPL:0.95,armPR:0.85,spinePitch:0.08,headPitch:-0.08})],[1,GUARD_T]])}),
  naturesVerdict: ult('naturesVerdict',"Nature's Verdict",299,3.4,3.70,'artes/ultimate-base2-nome.png',{anchor:'handR',voice:'vozes/ataques/natures-verdict.mp3',
   cineKeys:expandKeys([[0,GUARD_T],[0.14,P({armPL:1.00,armPR:0.20,foreL:0.10,foreR:0.10,abdL:-1.05,abdR:-0.60,spineYaw:-0.16,headPitch:-0.10,hipsY:-0.04})],[0.24,P({armPL:0.95,armPR:0.95,foreL:0.10,foreR:0.10,abdL:-1.10,abdR:-1.10,spineYaw:0,headPitch:-0.18,spinePitch:-0.12,hipsY:0})],[0.32,P({armPL:0.60,armPR:0.60,foreL:1.25,foreR:1.25,spinePitch:-0.06,hipsY:-0.17,kneeL:0.60,kneeR:0.52,spineYaw:0})],[0.40,P({armPL:1.55,armPR:1.55,foreL:0.06,foreR:0.06,abdL:-0.20,abdR:-0.20,spinePitch:0.14,hipsY:-0.14,thighL:0.58,kneeL:0.56,thighR:-0.46,spineYaw:0}),'out'],[0.70,P({armPL:1.40,armPR:1.40,foreL:0.10,foreR:0.10,abdL:-0.24,abdR:-0.24,spinePitch:0.16,hipsY:-0.16,thighL:0.60,kneeL:0.58,thighR:-0.48,spineYaw:0})],[0.86,P({armPL:1.00,armPR:0.90,spinePitch:0.10,hipsY:-0.11})],[1,GUARD_T]])})
 },
 gaviao:{
  queensTempest: ult('queensTempest',"Queen's Tempest",260,3.0,3.60,'artes/ultimate-gaviao1-nome.png',{anchor:'wingR',sound:'sons/gaviao2.mp3',
   cineKeys:expandKeys([[0,GUARD_T],[0.10,P({hipsY:-0.20,spinePitch:0.18,abdL:-0.16,abdR:-0.12,kneeL:0.66,kneeR:0.60})],[0.24,P({hipsY:0.16,abdL:-1.30,abdR:-1.30,spinePitch:-0.12,headPitch:-0.16,thighL:0.10,thighR:-0.10}),'out'],[0.32,P({hipsY:0.20,abdL:-0.80,abdR:-0.80,spinePitch:-0.02})],[0.40,P({hipsY:0.24,armPL:1.55,armPR:1.55,abdL:-1.30,abdR:-1.30,headPitch:-0.14})],[0.55,P({hipsY:0.22,armPL:1.45,armPR:1.45,abdL:-1.05,abdR:-1.05,headPitch:0.04})],[0.70,P({hipsY:0.24,armPL:1.40,armPR:1.40,abdL:-1.35,abdR:-1.35,spinePitch:0.16,headPitch:0.12})],[0.85,P({hipsY:-0.16,abdL:-1.15,abdR:-1.15,spinePitch:0.12,kneeL:0.58,kneeR:0.52})],[0.94,P({hipsY:-0.09,abdL:-1.10,abdR:-1.10,headPitch:-0.12})],[1,GUARD_T]])}),
  screamingHeaven: ult('screamingHeaven','Screaming Heaven',299,3.3,3.70,'artes/ultimate-gaviao2-nome.png',{anchor:'beak',sound:'sons/gaviao2.mp3',
   cineKeys:expandKeys([[0,GUARD_T],[0.14,P({abdL:-1.10,abdR:-1.10,hipsY:-0.10,spinePitch:0.04})],[0.34,P({abdL:-1.30,abdR:-1.30,spinePitch:-0.24,headPitch:-0.28,hipsY:-0.01})],[0.40,P({armPL:1.20,armPR:1.20,abdL:-1.20,abdR:-1.20,headPitch:-0.14,spinePitch:0.10,hipsY:-0.12}),'in'],[0.52,P({armPL:1.10,armPR:1.10,abdL:-1.28,abdR:-1.28,headPitch:0.10,spinePitch:0.22,hipsY:-0.15,kneeL:0.54})],[0.70,P({armPL:1.05,armPR:1.05,abdL:-1.20,abdR:-1.20,headPitch:0.12,spinePitch:0.20,hipsY:-0.15,kneeL:0.54})],[0.86,P({abdL:-0.75,abdR:-0.70,spinePitch:0.08})],[1,GUARD_T]])})
 },
 onca:{
  queensHunt: ult('queensHunt',"Queen's Hunt",260,3.2,3.30,'artes/ultimate-onca1-nome.png',{anchor:'pawR',sound:'sons/onca3.mp3',
   cineKeys:expandKeys([[0,GUARD_T],[0.12,P({hipsY:-0.24,spinePitch:0.22,headPitch:-0.18,kneeL:0.92,kneeR:0.86})],[0.22,P({hipsY:0.12,spinePitch:0.22,armPL:1.60,armPR:1.65,foreL:0.10,foreR:0.10}),'out'],[0.32,P({armPR:1.45,foreR:0.10,armPL:0.40,spineYaw:0.38,hipsY:-0.16,spinePitch:0.26})],[0.40,P({armPL:1.55,foreL:0.10,armPR:0.40,spineYaw:-0.36,hipsY:-0.16,spinePitch:0.26})],[0.48,P({spinePitch:0.40,headPitch:0.28,hipsY:-0.18,armPL:1.10,armPR:1.00})],[0.56,P({armPR:1.50,foreR:0.08,armPL:0.45,spineYaw:0.38,hipsY:-0.16,spinePitch:0.26})],[0.63,P({armPL:1.50,foreL:0.08,armPR:0.45,spineYaw:-0.38,hipsY:-0.16,spinePitch:0.26})],[0.70,P({armPL:1.40,armPR:1.40,spinePitch:0.36,headPitch:0.20,hipsY:-0.18}),'in'],[0.79,P({headPitch:0.14,spinePitch:0.10,hipsY:-0.13})],[0.86,P({headPitch:-0.26,spinePitch:-0.14,abdL:-0.55,abdR:-0.50,hipsY:-0.10}),'out'],[0.94,P({headPitch:-0.20,spinePitch:-0.10,hipsY:-0.10})],[1,GUARD_T]])}),
  blueInferno: ult('blueInferno','Blue Inferno',299,3.3,3.50,'artes/ultimate-onca2-nome.png',{anchor:'jaw',sound:'sons/onca4.mp3',
   cineKeys:expandKeys([[0,GUARD_T],[0.10,P({hipsY:-0.18,headPitch:0.18,spinePitch:0.18,kneeL:0.62,kneeR:0.56})],[0.20,P({headPitch:-0.28,spinePitch:-0.16,hipsY:-0.08,abdL:-0.60,abdR:-0.55}),'out'],[0.40,P({armPL:1.05,armPR:0.95,abdL:-0.60,abdR:-0.60,headPitch:-0.14,hipsY:-0.14})],[0.64,P({headPitch:-0.22,spinePitch:-0.12,hipsY:-0.10,abdL:-0.62,abdR:-0.58})],[0.70,P({armPL:1.20,armPR:1.15,spinePitch:0.20,headPitch:0.10,hipsY:-0.20,kneeL:0.66,kneeR:0.60}),'in'],[0.82,P({thighL:0.50,thighR:-0.38,hipsY:-0.12,spinePitch:0.10,headPitch:0.06})],[0.91,P({thighL:-0.30,thighR:0.46,hipsY:-0.12,spinePitch:0.09,headPitch:0.05})],[1,GUARD_T]])})
 }
};
var TUPA_EFFECTS={
 basics:{base:'palma/chute/pesado com energia verde natureza, folhas e faíscas verdes; rasteira com raiz brotando; empurrão de vento da tempestade',gaviao:'bicada, garra, batida de asa e rajada com raios verdes e penas, sons de gavião',onca:'patada, garra, mordida e rugido curto com chamas azuis, rugidos de onça'},
 stormLightning:{visual:'ergue uma mão pro céu, runas vermelhas acendem, raio verde natureza cai direto na posição do oponente com estrondo e faíscas verdes pelo chão'},
 mothersRoots:{visual:'bate o pé no chão e raízes grossas irrompem da terra ao redor do oponente prendendo ele no lugar por tempo curto, energia verde natureza nas raízes'},
 skullCollector:{visual:'avança com a mão envolta em raios verdes em forma de garra, agarra o rosto do oponente, descarrega a tempestade verde na cabeça dele e joga pra trás no clarão'},
 rootOfTheHeavens:{visual:'mana primordial de Gaia acende, raízes colossais irrompem do chão e do céu enrolando o oponente, tempestade verde natureza desaba sobre ele preso, termina em queda de nocaute entre raízes que se desfazem em folhas e faíscas',reach:3.40,endsInKnockout:true},
 naturesVerdict:{visual:'invoca a mãe pra destruição e o pai pra criação, mana primordial verde natureza explode ao redor, feixe colossal de energia verde atravessa a arena arrastando o oponente com raízes, folhas e raios verdes girando dentro, termina em nocaute',reach:3.70,endsInKnockout:true},
 songOfTheSky:{visual:'gavião concentra energia verde no bico e dispara feixe colossal de raios verdes atravessando a tela, som de gavião, sem fala',reach:3.60},
 skyDive:{visual:'gavião sobe girando na tempestade verde e mergulha em diagonal com garras em raios verdes rasgando o oponente, penas e faíscas verdes, som de gavião'},
 stormWings:{visual:'asas gigantes de runas vermelhas batem uma vez soltando rajada da tempestade com penas cortantes e raios verdes empurrando pra longe, som de gavião'},
 queensTempest:{visual:'céu escurece, gavião sobe de asas abertas com runas vermelhas acesas, chuva de raios verdes cai por toda a arena, oponente atingido cai em nocaute e ela pousa de asas abertas sobre ele',reach:3.60,endsInKnockout:true},
 screamingHeaven:{visual:'gavião abre as asas, enche o peito e solta o grito da tempestade: onda sonora colossal com raios verdes atravessa a arena rachando o chão e jogando o oponente longe, termina em nocaute, som de gavião',reach:3.70,endsInKnockout:true},
 blueFlamePounce:{visual:'onça azul se abaixa com chamas azuis ao redor e salta sobre o oponente com garras em chamas azuis derrubando ele, pousa do outro lado rosnando, rugido de onça'},
 jaguarRoar:{visual:'onça planta as patas, runas vermelhas acendem, rugido com onda de choque e chamas azuis varre a frente empurrando e queimando, rugido de onça'},
 amazonClaws:{visual:'três cortes de garra com chamas azuis viajam pela tela como lâminas de fogo azul, um atrás do outro, rugido curto de onça',claws:3},
 queensHunt:{visual:'onça some nas chamas azuis, reaparece atrás do oponente, derruba e ataca sem parar com garras e mordidas em chamas azuis arrastando pela arena, termina rugindo sobre ele em nocaute, runas vermelhas acesas',reach:3.30,endsInKnockout:true},
 blueInferno:{visual:'onça ruge e o chão pega fogo azul, chamas azuis sobem em espiral fechando numa coluna de fogo azul com runas vermelhas girando dentro até explodir pra cima, oponente cai em nocaute nas cinzas azuis',reach:3.50,endsInKnockout:true},
 queensPromise:{visual:'abaixo de metade da vida raízes verdes sobem ao redor em qualquer forma, regeneração aos poucos e energia da forma mais forte, verde na base/gavião e azul na onça'},
 entry:{visual:'tempestade verde, raio verde natureza cai rachando a terra com raízes brotando, forma base surge SEM cruzar os braços, guarda de rainha, sem mudar tempo nem coreografia'},
 victory:{visual:'volta à base, caminha até o oponente caído, raízes verdes e folhas, queixo erguido de rainha'},
 dash:{base:'raio verde natureza com faíscas e folhas',gaviao:'raio verde natureza com penas e folhas',onca:'salto baixo com rastro de chamas azuis'},
 formSwitch:{visual:'troca de forma na luta com clarão da energia da forma nova (verde base/gavião, azul onça) e folhas/penas/chamas conforme a forma, sem mudar tempo nem deixar a rainha indefesa além do que está no código'}
};

/* =====================================================================
 * RUNTIME VISUAL
 * ===================================================================== */
function rgb(h){return[(h>>16)&255,(h>>8)&255,h&255];}
var CC=TUPA_MOVEMENT.colors;
/* d=contorno escuro, m=corpo da energia, l=claro, k=núcleo (nunca branco) */
var VERDE={d:rgb(0x073a17),m:rgb(CC.verdeNatureza),l:rgb(CC.verdeClaro),k:rgb(0xc4ffc8)};
var AZUL={d:rgb(0x081a66),m:rgb(CC.azulOnca),l:rgb(CC.chamaAzulClara),k:rgb(0xbfe6ff)};
var COR={terra:rgb(0x1e140c),raiz:rgb(0x6a4a24),folha:rgb(0x2f9440),pena:rgb(CC.marromGaviao),runa:rgb(CC.runaVermelha),nuvem:rgb(0x12281c),ceu:rgb(0x06140c),cinza:rgb(0x35508c),po:rgb(0x5a4a38)};
var SOFT=0,FITA=1,GLOW=2,LEAF=3,FEATHER=4,FLAME=5,RING=6,RUNE=7,SPARK=8,SLASH=9,CRACK=10,CLOUD=11,CHIP=12,FLAME2=13,DUST=14,BURST=15;
var kFOLHA=0,kPENA=1,kFAISCA=2,kCHAMA=3,kFAZUL=4,kCINZA=5,kPO=6,kLASCA=7;
/* g=gravidade, d=arrasto, gl=quanto soma luz (0 = cor sólida) */
var KINDS=[
 {cell:LEAF,c:COR.folha,g:1.5,d:1.3,gl:0},
 {cell:FEATHER,c:COR.pena,g:1.1,d:1.6,gl:0},
 {cell:SPARK,c:VERDE.m,k:VERDE.k,g:5.0,d:0.8,gl:0.3},
 {cell:FLAME,c:AZUL.m,k:AZUL.l,g:-1.8,d:1.8,gl:0.25},
 {cell:SPARK,c:AZUL.m,k:AZUL.k,g:5.0,d:0.8,gl:0.3},
 {cell:CHIP,c:COR.cinza,g:0.7,d:1.6,gl:0},
 {cell:DUST,c:COR.po,g:-0.2,d:2.6,gl:0},
 {cell:CHIP,c:COR.terra,g:9.0,d:0.3,gl:0}
];
/* cx,cy,raio,ang0,ang1,largura,garras — cx+raio nunca passa do alcance */
var ARCOS={
 base:{med:[0.1,1.0,1.15,-1.2,0.55,0.17,1],low:[0.1,0.18,1.2,-0.5,0.15,0.13,1],air:[0.1,1.2,1.1,0.6,-0.7,0.16,1]},
 gaviao:{light:[0.35,1.35,0.75,1.1,-0.1,0.11,1],med:[0.1,1.0,1.15,-1.2,0.6,0.09,3],heavy:[0,1.3,1.35,1.5,-0.6,0.28,1],low:[0.1,0.35,1.2,0.5,-0.2,0.09,2],air:[0.2,1.4,1.0,0.9,-0.6,0.14,1]},
 onca:{light:[0.2,1.0,0.9,1.0,-0.5,0.09,3],med:[0.1,1.0,1.15,1.3,-0.7,0.10,3],low:[0.1,0.25,1.2,0.6,-0.1,0.09,3],air:[0.1,1.3,1.1,1.2,-0.7,0.10,3]}
};
function win(u,a,b){u=(u-a)/(b-a);return u<0?0:u>1?1:u;}
function pul(u,a,b,c,d){return win(u,a,b)*(1-win(u,c,d));}
function eo(x){x=1-x;return 1-x*x*x;}
function hs(n){n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n);}
function A8(a){return a<=0?0:a>=1?255:(a*255)|0;}

function criaAtlas(THREE){
 var S=128,cv=document.createElement('canvas'),i;cv.width=cv.height=S*4;
 var g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,S*4,S*4);g.lineCap='round';g.lineJoin='round';
 function tom(v){return'rgb(255,'+v+',0)';}
 function cel(n,fn){g.save();g.beginPath();g.rect((n%4)*S,(n>>2)*S,S,S);g.clip();g.translate((n%4)*S+64,(n>>2)*S+64);fn();g.restore();}
 function grad(gr,st){for(var j=0;j<st.length;j++)gr.addColorStop(st[j][0],'rgb('+st[j][1]+','+st[j][2]+',0)');g.fillStyle=gr;g.fillRect(-64,-64,128,128);}
 function poli(p,c){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(var j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.closePath();g.fill();}
 function linha(p,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(var j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.stroke();}
 function bola(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.2832);g.fill();}
 cel(SOFT,function(){grad(g.createRadialGradient(0,0,0,0,0,60),[[0,255,255],[0.45,150,150],[1,0,0]]);});
 cel(FITA,function(){grad(g.createLinearGradient(0,-64,0,64),[[0,0,0],[0.10,255,255],[0.55,255,205],[0.90,255,110],[1,0,0]]);});
 cel(GLOW,function(){grad(g.createLinearGradient(0,-64,0,64),[[0,0,0],[0.5,255,255],[1,0,0]]);});
 cel(LEAF,function(){
  g.fillStyle=tom(250);g.beginPath();g.moveTo(-56,0);g.quadraticCurveTo(-5,-46,56,0);g.quadraticCurveTo(-5,46,-56,0);g.fill();
  g.fillStyle=tom(130);g.beginPath();g.moveTo(-56,0);g.quadraticCurveTo(-5,46,56,0);g.closePath();g.fill();
  linha([-54,0,50,0],5,tom(40));});
 cel(FEATHER,function(){
  g.fillStyle=tom(235);g.beginPath();g.moveTo(-58,0);g.quadraticCurveTo(0,-34,58,-4);g.quadraticCurveTo(10,30,-58,0);g.fill();
  poli([-6,20,4,2,14,18],'#000');poli([20,-22,24,-4,36,-18],'#000');
  linha([-60,0,46,-3],4,tom(60));});
 cel(FLAME,function(){
  g.fillStyle=tom(170);g.beginPath();g.moveTo(6,-60);g.bezierCurveTo(14,-30,48,-8,36,28);g.bezierCurveTo(28,60,-28,60,-36,28);g.bezierCurveTo(-46,0,-14,-14,6,-60);g.fill();
  g.fillStyle=tom(255);g.beginPath();g.moveTo(4,-18);g.bezierCurveTo(10,0,24,14,18,32);g.bezierCurveTo(12,48,-14,48,-18,32);g.bezierCurveTo(-22,14,-4,4,4,-18);g.fill();});
 cel(FLAME2,function(){
  g.fillStyle=tom(170);g.beginPath();g.moveTo(-18,-54);g.bezierCurveTo(-2,-30,4,-22,8,-14);g.quadraticCurveTo(18,-26,20,-46);g.bezierCurveTo(44,-10,46,18,34,36);g.bezierCurveTo(22,58,-24,58,-34,34);g.bezierCurveTo(-46,4,-14,-16,-18,-54);g.fill();
  bola(0,28,18,tom(255));});
 cel(RING,function(){grad(g.createRadialGradient(0,0,0,0,0,60),[[0,0,0],[0.70,0,0],[0.86,255,255],[0.93,255,190],[1,0,0]]);});
 cel(RUNE,function(){linha([0,-48,0,48],11,tom(255));linha([-30,-24,0,-48,30,-24],11,tom(255));linha([-30,14,0,-8,30,14],11,tom(255));linha([-18,46,18,46],11,tom(255));});
 cel(SPARK,function(){poli([-60,0,0,-13,60,0,0,13],tom(255));});
 cel(SLASH,function(){g.fillStyle=tom(255);g.beginPath();g.moveTo(-20,-58);g.quadraticCurveTo(64,0,-20,58);g.quadraticCurveTo(24,0,-20,-58);g.fill();});
 cel(CRACK,function(){for(i=0;i<8;i++){var a=i*0.785+hs(i)*0.4,x=0,y=0,l=0,w=9;for(var j=0;j<4;j++){var b=a+(hs(i*9+j)-0.5)*0.9,q=9+hs(i*5+j)*7,nx=x+Math.cos(b)*q,ny=y+Math.sin(b)*q;linha([x,y,nx,ny],w,tom(255));x=nx;y=ny;w*=0.62;l+=q;}}});
 cel(CLOUD,function(){
  [[-34,10,20],[-12,-6,28],[16,-10,28],[38,8,20],[0,16,26]].forEach(function(c){bola(c[0],c[1],c[2],tom(110));});
  [[-34,4,14],[-12,-14,20],[16,-18,20],[38,2,13]].forEach(function(c){bola(c[0],c[1],c[2],tom(230));});});
 cel(CHIP,function(){poli([-40,-14,-6,-44,38,-20,44,18,4,40,-34,24],tom(230));poli([-34,24,4,40,44,18,2,8],tom(90));});
 cel(DUST,function(){[[-24,8,28],[8,-14,32],[26,14,26],[-2,22,28]].forEach(function(c){bola(c[0],c[1],c[2],tom(150));});bola(4,-18,22,tom(240));});
 cel(BURST,function(){var p=[];for(i=0;i<20;i++){var r=i%2?20:40+hs(i+3)*21,a=i*0.31416;p.push(Math.cos(a)*r,Math.sin(a)*r);}poli(p,tom(255));});
 var tx=new THREE.CanvasTexture(cv);tx.needsUpdate=true;return tx;
}

function criarRuntime(THREE,scene,opts){
 opts=opts||{};
 var MAXQ=Math.min(opts.maxQuads||720,4000),MAXP=opts.maxParticulas||140,PISO=opts.groundY||0;
 var qMax=opts.quality===undefined?1:opts.quality,q=qMax,media=1/60;
 var pos=new Float32Array(MAXQ*12),uvg=new Float32Array(MAXQ*12),col=new Uint8Array(MAXQ*16),idx=new Uint16Array(MAXQ*6),nq=0,nv=0,i;
 for(i=0;i<MAXQ;i++){var b=i*4,e=i*6;idx[e]=b;idx[e+1]=b+1;idx[e+2]=b+2;idx[e+3]=b;idx[e+4]=b+2;idx[e+5]=b+3;}
 var geo=new THREE.BufferGeometry(),aPos=new THREE.BufferAttribute(pos,3),aUvg=new THREE.BufferAttribute(uvg,3),aCol=new THREE.BufferAttribute(col,4,true);
 [aPos,aUvg,aCol].forEach(function(a){if(a.setUsage&&THREE.DynamicDrawUsage)a.setUsage(THREE.DynamicDrawUsage);});
 var setA=geo.setAttribute||geo.addAttribute;setA.call(geo,'position',aPos);setA.call(geo,'aUvg',aUvg);setA.call(geo,'aCol',aCol);
 geo.setIndex(new THREE.BufferAttribute(idx,1));geo.setDrawRange(0,0);
 var tex=criaAtlas(THREE);
 /* Alfa pré-multiplicado: sólido e luz no mesmo draw call. */
 var mat=new THREE.ShaderMaterial({
  uniforms:{map:{value:tex},uLuz:{value:opts.intensity===undefined?1:opts.intensity}},
  vertexShader:'attribute vec3 aUvg;attribute vec4 aCol;varying vec3 vU;varying vec4 vC;void main(){vU=aUvg;vC=aCol;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform sampler2D map;uniform float uLuz;varying vec3 vU;varying vec4 vC;void main(){vec4 s=texture2D(map,vU.xy);float c=s.r*vC.a;gl_FragColor=vec4(vC.rgb*(0.5+0.5*s.g)*c,c*(1.0-min(0.7,vU.z*uLuz)));}',
  transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
 mat.forceSinglePass=true;
 var mesh=new THREE.Mesh(geo,mat);mesh.name='tupa-fx';mesh.frustumCulled=false;mesh.renderOrder=20;mesh.visible=false;mesh.raycast=function(){};
 scene.add(mesh);
 var U0=[],U1=[],V0=[],V1=[],ins=1.5/512;
 for(i=0;i<16;i++){U0[i]=(i%4)/4+ins;U1[i]=(i%4+1)/4-ins;V0[i]=1-((i>>2)+1)/4+ins;V1[i]=1-(i>>2)/4-ins;}
 var RX=new Float32Array(24),RY=new Float32Array(24),RZ=new Float32Array(24),RW=new Float32Array(24);

 /* ---------- desenho em lote ---------- */
 function vt(x,y,z,u,v,c,a,gl){var j=nv*3,k=nv*4;pos[j]=x;pos[j+1]=y;pos[j+2]=z;uvg[j]=u;uvg[j+1]=v;uvg[j+2]=gl;col[k]=c[0];col[k+1]=c[1];col[k+2]=c[2];col[k+3]=a;nv++;}
 function quad(cell,x,y,z,w,h,rot,c,a,gl){
  if(nq>=MAXQ||a<=0.004)return;
  var co=Math.cos(rot)*0.5,si=Math.sin(rot)*0.5,ax=co*w,ay=si*w,bx=-si*h,by=co*h;a=A8(a);
  vt(x-ax-bx,y-ay-by,z,U0[cell],V0[cell],c,a,gl);vt(x+ax-bx,y+ay-by,z,U1[cell],V0[cell],c,a,gl);
  vt(x+ax+bx,y+ay+by,z,U1[cell],V1[cell],c,a,gl);vt(x-ax+bx,y-ay+by,z,U0[cell],V1[cell],c,a,gl);nq++;
 }
 function plano(cell,x,z,w,rot,c,a,gl){
  if(nq>=MAXQ||a<=0.004)return;
  var co=Math.cos(rot)*0.5*w,si=Math.sin(rot)*0.5*w,y=PISO+0.015;a=A8(a);
  vt(x-co+si,y,z-si-co,U0[cell],V0[cell],c,a,gl);vt(x+co+si,y,z+si-co,U1[cell],V0[cell],c,a,gl);
  vt(x+co-si,y,z+si+co,U1[cell],V1[cell],c,a,gl);vt(x-co-si,y,z-si+co,U0[cell],V1[cell],c,a,gl);nq++;
 }
 function fita(n,cell,c,wm,aa,ab,gl){
  if(n<2||nq+n-1>MAXQ||(aa<=0.004&&ab<=0.004))return;
  var um=(U0[cell]+U1[cell])*0.5,v0=V0[cell],v1=V1[cell],ox=0,oy=0,oz=0,onx=0,ony=0,oa=0,j;
  for(j=0;j<n;j++){
   var a=j>0?j-1:0,b=j<n-1?j+1:n-1,dx=RX[b]-RX[a],dy=RY[b]-RY[a],l=Math.sqrt(dx*dx+dy*dy)||1,w=RW[j]*wm*0.5,nx=-dy/l*w,ny=dx/l*w,x=RX[j],y=RY[j],z=RZ[j],al=A8(aa+(ab-aa)*j/(n-1));
   if(j>0){vt(ox-onx,oy-ony,oz,um,v0,c,oa,gl);vt(x-nx,y-ny,z,um,v0,c,al,gl);vt(x+nx,y+ny,z,um,v1,c,al,gl);vt(ox+onx,oy+ony,oz,um,v1,c,oa,gl);nq++;}
   ox=x;oy=y;oz=z;onx=nx;ony=ny;oa=al;
  }
 }
 function energia(n,p,aa,ab){fita(n,FITA,p.d,1.75,aa*0.9,ab*0.9,0);fita(n,FITA,p.m,1,aa,ab,0.22);fita(n,GLOW,p.k,0.55,aa,ab,0.32);}
 function casca(n,p,a,t,sd){fita(n,FITA,COR.terra,1.4,a,a,0);fita(n,FITA,COR.raiz,1,a,a,0);var v=a*(0.55+0.45*Math.sin(t*9+sd));fita(n,GLOW,p.l,0.42,v,v*0.8,0.32);}

 /* ---------- peças ---------- */
 function raio(x0,y0,z0,x1,y1,z1,amp,w,sd,p,a,ram){
  if(a<=0.01)return;
  var n=9,j,k,dx=x1-x0,dy=y1-y0,l=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/l,ny=dx/l,o;
  for(j=0;j<n;j++){k=j/(n-1);o=(j===0||j===n-1)?0:(hs(sd+j*3.7)-0.5)*2*amp;RX[j]=x0+dx*k+nx*o;RY[j]=y0+dy*k+ny*o;RZ[j]=z0+(z1-z0)*k;RW[j]=w*(1-0.35*k);}
  var ax=RX[3],ay=RY[3],bx=RX[5],by=RY[5];
  energia(n,p,a,a);
  for(var r=0;r<ram;r++){
   var sx=r%2?bx:ax,sy=r%2?by:ay,sg=(r%2?1:-1)*(hs(sd+r)<0.2?-1:1),cp=l*(0.16+0.12*hs(sd+r*7));
   for(j=0;j<4;j++){k=j/3;o=(hs(sd+r*13+j*2.3)-0.5)*amp*0.7*(j?1:0);RX[j]=sx+(dx/l*0.75+nx*sg*0.7)*cp*k+nx*o;RY[j]=sy+(dy/l*0.75+ny*sg*0.7)*cp*k+ny*o;RZ[j]=z0;RW[j]=w*0.5*(1-0.8*k);}
   fita(4,FITA,p.d,1.7,a*0.8,0,0);fita(4,FITA,p.l,0.9,a,0.1*a,0.28);
  }
 }
 function raiz(x0,y0,z0,x1,y1,z1,bow,w,g,sd,a,t){
  if(g<=0.02||a<=0.01)return;
  var n=9,j,k,f;
  for(j=0;j<n;j++){f=j/(n-1);k=f*g;RX[j]=x0+(x1-x0)*k+Math.sin(k*3.1416)*bow+Math.sin(k*9+sd)*w*0.5;RY[j]=y0+(y1-y0)*k+Math.cos(k*7+sd)*w*0.3*k;RZ[j]=z0+(z1-z0)*k;RW[j]=w*(1-0.8*f);}
  casca(n,VERDE,a,t,sd);
 }
 /* Hélice em volta de um eixo: a profundidade real passa atrás e à frente
  * do corpo. tipo 0=raiz, 1=energia, 2=vento. */
 function torce(x0,y0,x1,y1,z,r0,r1,voltas,fase,w,g,tipo,p,a,t){
  if(g<=0.02||a<=0.01)return;
  var n=20,j,k,an,r,hor=Math.abs(x1-x0)>Math.abs(y1-y0);
  for(j=0;j<n;j++){k=j/(n-1)*g;an=fase+k*voltas*6.2832;r=r0+(r1-r0)*k;RX[j]=x0+(x1-x0)*k+(hor?0:Math.cos(an)*r);RY[j]=y0+(y1-y0)*k+(hor?Math.cos(an)*r:0);RZ[j]=z+Math.sin(an)*r;RW[j]=w*(1-0.55*j/(n-1));}
  if(tipo===0)casca(n,p,a,t,fase);else if(tipo===1)energia(n,p,a,a*0.6);else{fita(n,GLOW,p.d,1.6,a*0.6,0,0);fita(n,GLOW,p.l,0.8,a*0.75,0,0.25);}
 }
 function feixe(x0,y0,x1,y1,z,w,t,p,a){
  if(a<=0.01||w<=0.01)return;
  var n=10,j,k;
  for(j=0;j<n;j++){k=j/(n-1);RX[j]=x0+(x1-x0)*k;RY[j]=y0+(y1-y0)*k;RZ[j]=z;RW[j]=w*(0.84+0.16*Math.sin(j*1.9-t*26))*(j===0?0.35:1);}
  fita(n,FITA,p.d,1.28,a*0.92,a*0.8,0);fita(n,FITA,p.m,1,a,a*0.9,0.12);fita(n,GLOW,p.l,0.78,a*0.9,a*0.8,0.28);fita(n,GLOW,p.k,0.40,a,a*0.9,0.32);
  quad(BURST,x1,y1,z+0.02,w*1.7,w*1.7,t*7,p.d,a*0.8,0);quad(BURST,x1,y1,z+0.03,w*1.25,w*1.25,-t*9,p.l,a*0.9,0.25);
 }
 function coluna(x,z,w,h,t,p,a){
  if(a<=0.01||w<=0.01)return;
  var n=8,j,k;
  for(j=0;j<n;j++){k=j/(n-1);RX[j]=x+Math.sin(k*5-t*8)*w*0.10;RY[j]=PISO+h*k;RZ[j]=z;RW[j]=w*(0.85+0.15*Math.sin(j*2.1-t*17));}
  fita(n,FITA,p.d,1.25,a*0.9,0,0);fita(n,FITA,p.m,1,a*0.9,0,0.12);fita(n,GLOW,p.l,0.62,a*0.8,0,0.28);
 }
 function chama(x,y,z,w,h,sd,t,p,a){
  if(a<=0.01||h<=0.02)return;
  var f=1+0.16*Math.sin(t*13+sd*5),r=Math.sin(t*7+sd*3)*0.13,cl=((t*9+sd)|0)%2?FLAME:FLAME2;h*=f;
  quad(cl,x,y+h*0.52,z,w*1.3,h*1.22,r,p.d,a*0.9,0);quad(cl,x,y+h*0.48,z+0.01,w,h,r,p.m,a,0.15);quad(FLAME,x,y+h*0.32,z+0.02,w*0.5,h*0.58,r,p.l,a,0.28);
 }
 function fogo(x,z,n,larg,h,t,p,a,sd){n=qt(n);for(var j=0;j<n;j++){var k=n>1?j/(n-1)-0.5:0;chama(x+k*larg,PISO,z+(j%2?0.28:-0.28),0.34,h*(0.65+0.5*hs(sd+j)),sd+j,t,p,a);}}
 function aura(x,y,z,r,p,a){quad(SOFT,x,y,z,r*2.6,r*2.6,0,p.d,a*0.75,0);quad(SOFT,x,y,z+0.01,r*1.8,r*1.8,0,p.m,a,0.28);quad(SOFT,x,y,z+0.02,r*0.8,r*0.8,0,p.k,a,0.32);}
 function onda(x,z,k,r,p){if(k<=0||k>=1)return;var d=r*2*eo(k),a=1-k;plano(RING,x,z,d*1.08,0,p.d,a*0.85,0);plano(RING,x,z,d,0,p.l,a*0.9,0.25);}
 function anel(x,y,z,w,h,p,a){quad(RING,x,y,z,w*1.12,h*1.08,0,p.d,a*0.8,0);quad(RING,x,y,z+0.01,w,h,0,p.l,a,0.25);}
 function chao(x,z,tam,a,p,sd){plano(CRACK,x,z,tam,sd,COR.terra,a,0);plano(CRACK,x,z,tam*0.94,sd,p.m,a*0.7,0.3);}
 function nuvem(x,y,z,w,t,a){for(var j=0;j<3;j++){var k=j-1;quad(CLOUD,x+k*w*0.42+Math.sin(t*0.9+j*2)*0.10,y+(j===1?0.16:0),z-j*0.05,w*0.72,w*0.36,0,COR.nuvem,a*0.92,0);}}
 function runas(x,y,z,r,n,t,a){for(var j=0;j<n;j++){var an=t*1.6+j*6.2832/n;quad(RUNE,x+Math.cos(an)*r,y+Math.sin(an)*r*0.8,z,0.12,0.15,Math.sin(an)*0.2,COR.runa,a*(0.75+0.25*Math.sin(t*8+j)),0.18);}}
 function garras(x,y,z,tam,rot,d,p,a,k){
  if(a<=0.01)return;
  for(var j=0;j<3;j++){var o=(j-1)*tam*0.30,cx=x+Math.cos(rot)*o*d,cy=y+Math.sin(rot)*o,h=tam*(j===1?1.35:1.1)*k,w=tam*0.62*d;
   quad(SLASH,cx,cy,z,w*1.35,h*1.12,rot,p.d,a*0.9,0);quad(SLASH,cx,cy,z+0.01,w,h,rot,p.m,a,0.18);quad(SLASH,cx+0.02*d,cy,z+0.02,w*0.5,h*0.82,rot,p.k,a,0.3);}
 }
 function arco(s,cx,cy,r,a0,a1,k,w,p,a){
  var n=9,hd=a0+(a1-a0)*Math.min(1,k*1.3),tl=a0+(a1-a0)*Math.max(0,Math.min(1,k*1.3-0.7)),j,f,an;
  for(j=0;j<n;j++){f=j/(n-1);an=tl+(hd-tl)*f;RX[j]=s.x+s.dir*(cx+Math.cos(an)*r);RY[j]=Math.max(PISO+0.04,s.y+cy+Math.sin(an)*r);RZ[j]=s.z+0.18;RW[j]=w*Math.sin(0.12+f*2.6);}
  energia(n,p,a*0.1,a);
 }
 function rajada(s,k,alc,h,p,a,n){
  for(var j=0;j<n;j++){var f=k*1.25-j*0.14;if(f<=0||f>=1)continue;var x=s.x+s.dir*(0.35+(alc-0.35)*eo(f)),al=a*(1-f)*1.2,tm=h*(0.6+0.5*f);
   quad(SLASH,x,s.y+1.1,s.z+0.12+j*0.02,0.62*s.dir,tm*1.1,0,p.d,al*0.8,0);quad(SLASH,x,s.y+1.1,s.z+0.14+j*0.02,0.44*s.dir,tm,0,p.l,al,0.22);}
 }
 function jaula(X,Z,g,a,h,s,t){
  var n=q<0.7?4:6;
  for(var j=0;j<n;j++){var an=j*6.2832/n+0.4,ox=Math.cos(an)*0.62,oz=Math.sin(an)*0.46;raiz(X+ox,PISO-0.05,Z+oz,X-ox*0.25,PISO+h*(0.85+0.3*hs(s.seed+j)),Z+oz*0.45,ox*0.55,0.15,g,s.seed+j*1.7,a,t);}
 }

 /* ---------- partículas ---------- */
 var PT=new Float32Array(MAXP*10),PK=new Uint8Array(MAXP),pi=0;
 function qt(n){return Math.max(1,Math.round(n*q));}
 function solta(kind,n,x,y,z,d,ang,abre,vel,tam,vida){
  n=qt(n);
  for(var j=0;j<n;j++){var o=pi*10,a=ang+(Math.random()-0.5)*abre,v=vel*(0.45+0.55*Math.random());
   PT[o]=x+(Math.random()-0.5)*0.16;PT[o+1]=y+(Math.random()-0.5)*0.16;PT[o+2]=z+(Math.random()-0.5)*0.4;PT[o+3]=Math.cos(a)*v*d;PT[o+4]=Math.sin(a)*v;
   PT[o+5]=PT[o+6]=vida*(0.7+0.5*Math.random());PT[o+7]=tam*(0.7+0.6*Math.random());PT[o+8]=Math.random()*6.28;PT[o+9]=(Math.random()-0.5)*9;PK[pi]=kind;pi=(pi+1)%MAXP;}
 }
 function solto(f,n,x,y,z,d,ang,abre,vel){
  if(f==='onca'){solta(kCHAMA,n,x,y,z,d,ang,abre,vel*0.7,0.20,0.42);solta(kFAZUL,n,x,y,z,d,ang,abre,vel*1.5,0.07,0.34);}
  else{solta(f==='gaviao'?kPENA:kFOLHA,n,x,y,z,d,ang,abre,vel,f==='gaviao'?0.22:0.15,0.95);solta(kFAISCA,n,x,y,z,d,ang,abre,vel*1.5,0.07,0.34);}
 }
 function passoPart(dt){
  for(var j=0;j<MAXP;j++){
   var o=j*10;if(PT[o+5]<=0)continue;PT[o+5]-=dt;if(PT[o+5]<=0)continue;
   var K=KINDS[PK[j]],d=Math.max(0,1-K.d*dt);
   PT[o+4]-=K.g*dt;PT[o+3]*=d;PT[o+4]*=d;PT[o]+=PT[o+3]*dt;PT[o+1]+=PT[o+4]*dt;PT[o+8]+=PT[o+9]*dt;
   if(PT[o+1]<PISO+0.03){PT[o+1]=PISO+0.03;PT[o+4]=0;PT[o+3]*=0.85;PT[o+9]*=0.8;}
   var k=PT[o+5]/PT[o+6],a=Math.min(1,k*2.5),x=PT[o],y=PT[o+1],z=PT[o+2],m=PT[o+7],r=PT[o+8];
   if(K.cell===SPARK){r=Math.atan2(PT[o+4],PT[o+3]);quad(SPARK,x,y,z,m*3.4,m*1.7,r,K.c,a,0.15);quad(SPARK,x,y,z+0.01,m*2.2,m*0.8,r,K.k,a,K.gl);}
   else if(K.cell===FLAME){m*=0.5+0.6*k;quad(FLAME,x,y,z,m,m*1.5,Math.sin(r)*0.3,K.c,a,0.15);quad(FLAME,x,y-m*0.15,z+0.01,m*0.5,m*0.8,Math.sin(r)*0.3,K.k,a,K.gl);}
   else if(K.cell===DUST){m*=1.6-0.6*k;quad(DUST,x,y+m*0.3,z,m,m*0.8,r*0.2,K.c,a*0.6,0);}
   else quad(K.cell,x,y,z,m*(0.35+0.65*Math.abs(Math.cos(r*1.3))),m*(K.cell===CHIP?0.8:0.55),r,K.c,a,K.gl);
  }
 }

 /* ---------- instâncias ---------- */
 var slots=[],T3=[0,0,0],prox=1;
 for(i=0;i<8;i++)slots.push({on:false,id:0,h:new Float32Array(20),px:[0,0,0]});
 function ponto(o){
  if(o.matrixWorld){var m=o.matrixWorld.elements;T3[0]=m[12];T3[1]=m[13];T3[2]=m[14];}
  else{var v=o.position||o;T3[0]=v.x||0;T3[1]=v.y||0;T3[2]=v.z||0;}
  return T3;
 }
 function resolve(s){
  var v;
  if(s.self){v=ponto(s.self);s.x=v[0];s.y=v[1];s.z=v[2];}
  if(s.target){v=ponto(s.target);s.tx=v[0];s.ty=v[1];s.tz=v[2];}
  else{s.tx=s.x+s.dir*Math.min(s.reach,1.6);s.ty=s.y;s.tz=s.z;}
  if(s.anchor){v=ponto(s.anchor);s.ax=v[0];s.ay=v[1];s.az=v[2];}
  else{s.ax=s.x+s.dir*(s.form==='onca'?0.75:s.form==='gaviao'?0.6:0.5);s.ay=s.y+(s.form==='onca'?1.0:s.form==='gaviao'?1.55:1.3);s.az=s.z+0.1;}
 }
 function vez(s,bit,u,at){if(u>=at&&!(s.fl&bit)){s.fl|=bit;return true;}return false;}
 function ritmo(s,dt,cada){s.ac+=dt;if(s.ac>=cada){s.ac=0;return true;}return false;}
 function treme(f){if(opts.onShake)opts.onShake(f);}
 function alvoX(s){return s.hit?s.tx:s.x+s.dir*s.reach;}
 function semente(s,t){return s.seed+Math.floor(t*15);}
 function grava(s,x,y,dt){
  s.hac+=dt;if(s.hn>0&&s.hac<0.022)return;s.hac=0;
  for(var j=Math.min(s.hn,9);j>0;j--){s.h[j*2]=s.h[j*2-2];s.h[j*2+1]=s.h[j*2-1];}
  s.h[0]=x;s.h[1]=y;if(s.hn<10)s.hn++;
 }
 function rastro(s,x,y,z,w,p,a){
  var n=s.hn+1;if(n<2)return;RX[0]=x;RY[0]=y;RZ[0]=z;RW[0]=w;
  for(var j=1;j<n;j++){RX[j]=s.h[j*2-2];RY[j]=s.h[j*2-1];RZ[j]=z;RW[j]=w*(1-j/n);}
  energia(n,p,a,0);
 }
 function impacto(s){
  var k=(s.t-s.hitT)/0.24;if(k<0||k>=1)return;
  var r=(0.55+0.75*s.power)*(0.55+0.45*eo(k)),a=1-k*k,p=s.pal;
  quad(BURST,s.hx,s.hy,s.tz+0.42,r*1.35,r*1.35,s.seed,p.d,a*0.95,0);quad(BURST,s.hx,s.hy,s.tz+0.44,r,r,s.seed+0.3,p.m,a,0.18);quad(BURST,s.hx,s.hy,s.tz+0.46,r*0.52,r*0.52,s.seed+0.7,p.k,a*(1-k),0.3);
  anel(s.hx,s.hy,s.tz+0.40,r*1.9*eo(k),r*1.9*eo(k),p,a*0.6);
 }
 function tempestade(s,u,ini,fim,n,X,Z,larg,p,t){
  for(var j=0;j<n;j++){
   var ui=ini+(fim-ini)*j/n,k=pul(u,ui,ui+0.008,ui+0.035,ui+0.08),x=X+(hs(s.seed+j*5.3)-0.5)*larg,z=Z+(hs(s.seed+j*2.9)-0.5)*0.9;
   if(k>0)raio(x+0.5*(hs(j+s.seed)-0.5),PISO+4.7,z,x,PISO+0.04,z,0.26,0.15,semente(s,t)+j*9,p,k,q<0.7?1:2);
   onda(x,z,win(u,ui,ui+0.10),0.9,p);
   if(j>=s.ix&&u>=ui){s.ix=j+1;solta(kFAISCA,4,x,PISO+0.1,z,1,1.57,2.2,3.2,0.07,0.35);solta(kLASCA,2,x,PISO+0.1,z,1,1.57,1.8,2.8,0.09,0.5);}
  }
 }

 /* ---------- básicos ---------- */
 function fxBasico(s,u,t){
  var p=s.pal,m=s.move,f=s.form,A=s.a0,B=s.a1,k=win(u,A-0.07,B),arc=ARCOS[f]&&ARCOS[f][m],vis=pul(u,A-0.07,A,B,B+0.16),sd=semente(s,t),j;
  if(arc&&vis>0)for(j=0;j<arc[6];j++)arco(s,arc[0],arc[1]+(arc[6]>1?(j-1)*0.05:0),arc[2]-j*0.13,arc[3],arc[4],k,arc[5],p,vis);
  if(f==='base'){
   if(m==='light'&&vis>0){aura(s.ax,s.ay,s.az+0.1,0.17,p,vis);raio(s.ax-s.dir*0.35,s.ay-0.05,s.az+0.1,s.ax+s.dir*0.10,s.ay,s.az+0.1,0.10,0.045,sd,p,vis,1);}
   if(m==='heavy'){var c=pul(u,0.10,0.30,A,A+0.05);if(c>0)aura(s.ax,s.ay,s.az+0.1,0.14+0.10*c,p,c*0.85);
    if(vis>0){aura(s.ax,s.ay,s.az+0.1,0.24,p,vis);for(j=0;j<3;j++)raio(s.ax,s.ay,s.az+0.1,s.x+s.dir*1.10,s.y+0.85+j*0.32,s.z+0.15,0.10,0.07,sd+j*11,p,vis,1);}}
   if(m==='low'){var g=eo(win(u,A,A+0.14))*(1-win(u,0.80,1));raiz(s.x+s.dir*0.62,PISO-0.05,s.z,s.x+s.dir*1.12,PISO+0.42,s.z+0.1,s.dir*0.12,0.11,g,s.seed,1,t);raiz(s.x+s.dir*0.84,PISO-0.05,s.z+0.2,s.x+s.dir*1.26,PISO+0.24,s.z+0.2,-s.dir*0.08,0.08,g,s.seed+4,1,t);}
  }else if(f==='onca'){
   if(vis>0&&m!=='heavy'&&m!=='push')chama(s.ax,s.ay-0.12,s.az+0.1,0.24,0.34,s.seed,t,p,vis);
   if(m==='heavy'&&vis>0){var ab=0.34*(1-eo(win(u,A-0.07,A+0.06)));quad(SLASH,s.ax,s.ay+0.10+ab,s.az+0.2,0.62,0.52,1.57,p.d,vis,0);quad(SLASH,s.ax,s.ay+0.10+ab,s.az+0.22,0.42,0.44,1.57,p.l,vis,0.22);quad(SLASH,s.ax,s.ay-0.10-ab,s.az+0.2,0.62,0.52,-1.57,p.d,vis,0);quad(SLASH,s.ax,s.ay-0.10-ab,s.az+0.22,0.42,0.44,-1.57,p.l,vis,0.22);chama(s.ax,s.ay-0.2,s.az+0.1,0.30,0.42,s.seed,t,p,vis);}
  }else if(vis>0&&(m==='light'||m==='air'))aura(s.ax,s.ay,s.az+0.1,0.13,p,vis);
  if(m==='push'){rajada(s,win(u,A-0.04,B+0.12),s.reach,1.25,p,1,3);if(f==='onca'&&vis>0)fogo(s.x+s.dir*0.7,s.z,3,0.7,0.34,t,p,vis,s.seed);}
  if(vez(s,1,u,A)){
   var alt=m==='low'?0.2:m==='air'?1.2:1.1,n=Math.round(2+4*s.power);
   solto(f,n,s.x+s.dir*0.75,s.y+alt,s.z+0.15,s.dir,0.35,1.5,1.6+1.6*s.power);
   if(m==='heavy'||m==='low'){solta(kPO,3,s.x+s.dir*0.3,PISO+0.05,s.z,s.dir,0.4,1.2,1.2,0.30,0.4);if(m==='heavy')treme(0.25);}
  }
 }

 /* ---------- especiais, ultimates e estados ---------- */
 var FX={};
 FX.stormLightning=function(s,u,t){
  var p=s.pal,A=s.a0,B=s.a1,sd=semente(s,t),c=pul(u,0.08,0.30,A+0.06,A+0.18),k;
  if(u<A){s.lx=s.tx;s.lz=s.tz;}
  nuvem(s.lx,PISO+4.3,s.lz-0.5,2.6,t,pul(u,0.10,A,B,0.97));
  if(c>0){aura(s.ax,s.ay,s.az,0.24,p,c);raio(s.ax,s.ay,s.az,s.ax+(hs(sd)-0.5)*0.5,s.ay+1.4,s.az,0.12,0.055,sd,p,c,1);runas(s.ax,s.ay-0.28,s.az+0.12,0.26,4,t,c);}
  if(vez(s,1,u,A)){treme(0.5);solta(kFAISCA,12,s.lx,PISO+0.12,s.lz+0.2,1,1.57,2.6,4.6,0.08,0.45);solta(kLASCA,6,s.lx,PISO+0.1,s.lz+0.2,1,1.57,2.0,3.8,0.11,0.6);solta(kFOLHA,6,s.lx,PISO+0.8,s.lz+0.2,1,1.57,3.0,2.2,0.15,1.0);}
  k=pul(u,A,A+0.012,B-0.06,B+0.10);
  if(k>0){raio(s.lx+0.35,PISO+4.5,s.lz+0.1,s.lx,PISO+0.04,s.lz+0.1,0.30,0.24,sd,p,k,3);raio(s.lx-0.4,PISO+4.4,s.lz-0.2,s.lx+0.1,PISO+0.04,s.lz-0.2,0.40,0.09,sd+40,p,k*0.9,1);aura(s.lx,PISO+0.12,s.lz+0.2,0.40,p,k*0.8);}
  chao(s.lx,s.lz,1.7,pul(u,A,A+0.02,0.82,1),p,s.seed);onda(s.lx,s.lz,win(u,A,A+0.28),1.4,p);
 };
 FX.mothersRoots=function(s,u,t,dt){
  var p=s.pal,A=s.a0*s.dur,fim=s.hit?A+(s.m.trapSeconds||1.6):s.a1*s.dur,g,j;
  if(t<A){s.lx=s.tx;s.lz=s.tz;}
  if(vez(s,1,t,A)){treme(0.35);solta(kPO,4,s.x+s.dir*0.2,PISO+0.05,s.z,1,1.57,2.8,1.6,0.32,0.45);solta(kLASCA,8,s.lx,PISO+0.1,s.lz,1,1.57,2.0,3.6,0.11,0.6);solta(kFOLHA,9,s.lx,PISO+0.6,s.lz+0.2,1,1.57,2.8,2.6,0.15,1.2);}
  onda(s.x+s.dir*0.25,s.z,win(t,A,A+0.30),0.9,p);
  for(j=1;j<4;j++)chao(s.x+(s.lx-s.x)*j/4,s.z+0.1,0.7,pul(t,A-0.02+j*0.02,A+0.02+j*0.02,A+0.30,A+0.60),p,j*1.3);
  g=eo(win(t,A,A+0.18))*(1-eo(win(t,fim,fim+0.30)));
  chao(s.lx,s.lz,1.6,Math.min(1,g*1.4),p,s.seed);jaula(s.lx,s.lz,g,1,1.45,s,t);
  if(s.hit)torce(s.lx,PISO+0.05,s.lx,PISO+0.95,s.lz,0.38,0.30,1.6,s.seed,0.09,g,0,p,1,t);
  if(t>A&&t<fim&&ritmo(s,dt,0.16))solta(kFOLHA,1,s.lx,PISO+1.7,s.lz+0.2,1,1.57,3.1,0.8,0.14,1.1);
  if(vez(s,2,t,fim)){solta(kFOLHA,8,s.lx,PISO+0.8,s.lz+0.2,1,1.57,3.1,1.8,0.15,1.1);solta(kFAISCA,5,s.lx,PISO+0.6,s.lz+0.2,1,1.57,3.1,2.4,0.06,0.35);}
 };
 FX.skullCollector=function(s,u,t,dt){
  var p=s.pal,A=s.a0,B=s.a1,sd=semente(s,t),c=pul(u,0.08,0.22,B+0.02,B+0.16),j,an;
  grava(s,s.ax,s.ay,dt);rastro(s,s.ax,s.ay,s.az-0.05,0.24,p,pul(u,0.22,A,B,B+0.12)*0.9);
  if(c>0){aura(s.ax,s.ay,s.az+0.1,0.17,p,c);for(j=0;j<4;j++){an=-0.75+j*0.5;raio(s.ax,s.ay,s.az+0.15,s.ax+s.dir*Math.cos(an)*0.42,s.ay+Math.sin(an)*0.42,s.az+0.15,0.05,0.055,sd+j*7,p,c,0);}}
  if(vez(s,1,u,0.22)){solta(kPO,3,s.x,PISO+0.05,s.z,-s.dir,0.4,0.9,2.2,0.30,0.4);solta(kFOLHA,5,s.x,s.y+0.6,s.z,-s.dir,0.4,1.4,2.4,0.15,0.8);}
  if(s.hitT>=0){
   var k=pul(t,s.hitT,s.hitT+0.02,s.hitT+0.14,s.hitT+0.28),hx=s.tx,hy=s.ty+1.62;
   for(j=0;j<4;j++){an=j*1.57+0.5+hs(sd+j)*0.5;raio(hx,hy,s.tz+0.3,hx+Math.cos(an)*0.72,hy+Math.sin(an)*0.62,s.tz+0.3,0.10,0.07,sd+j*17,p,k,1);}
   if(vez(s,2,1,0)){treme(0.45);solta(kFAISCA,12,hx,hy,s.tz+0.3,s.dir,0.3,2.2,4.8,0.08,0.42);solta(kFOLHA,6,hx,hy,s.tz+0.3,s.dir,0.5,1.8,3.0,0.15,0.9);}
  }
 };
 FX.rootOfTheHeavens=function(s,u,t,dt){
  var p=s.pal,X=alvoX(s),Z=s.tz,c=pul(u,0,0.10,0.28,0.42),g=eo(win(u,0.14,0.36)),a=1-win(u,0.76,0.93),n=q<0.7?3:5,j,ox,oz,k;
  if(c>0){torce(s.x,PISO+0.05,s.x,PISO+2.1,s.z,0.62,0.40,1.8,t*7,0.09,1,1,p,c,t);runas(s.x,s.y+1.15,s.z+0.35,0.62,5,t,c);plano(RING,s.x,s.z,1.9,0,p.m,c,0.25);}
  if(u<0.30&&ritmo(s,dt,0.07))solta(kFOLHA,1,s.x,s.y+0.4,s.z+0.3,1,1.57,1.2,2.6,0.15,0.9);
  if(vez(s,1,u,0.15)){treme(0.6);solta(kLASCA,10,X,PISO+0.1,Z,1,1.57,2.0,4.6,0.13,0.7);solta(kPO,5,X,PISO+0.05,Z,1,1.57,2.8,1.8,0.42,0.6);}
  chao(X,Z,2.8,g*a,p,s.seed);nuvem(X,PISO+4.5,Z-0.6,3.4,t,pul(u,0.20,0.40,0.74,0.92));
  for(j=0;j<n;j++){ox=(j-(n-1)/2)*0.48;oz=(j%2?0.42:-0.42);raiz(X+ox*1.7,PISO-0.1,Z+oz,X-ox*0.30,PISO+1.7+0.5*hs(s.seed+j),Z+oz*0.7,ox*0.7,0.24,g,s.seed+j*2.1,a,t);}
  for(j=0;j<3;j++){ox=(j-1)*0.75;raiz(X+ox*1.4,PISO+4.8,Z-0.35,X+ox*0.25,PISO+1.75,Z+(j===1?-0.30:0.28),-ox*0.4,0.26,eo(win(u,0.18+j*0.02,0.40)),s.seed+20+j,a,t);}
  if(s.hit)torce(X,PISO+0.08,X,PISO+1.55,Z,0.44,0.34,2.2,s.seed,0.11,eo(win(u,0.26,0.42)),0,p,a,t);
  tempestade(s,u,0.42,0.68,5,X,Z,1.9,p,t);
  k=pul(u,0.70,0.706,0.75,0.80);
  if(k>0){raio(X+0.3,PISO+4.8,Z+0.1,X,PISO+0.05,Z+0.1,0.34,0.34,semente(s,t),p,k,3);aura(X,PISO+0.15,Z+0.3,0.62,p,k*0.8);}
  onda(X,Z,win(u,0.70,0.86),2.3,p);
  if(vez(s,2,u,0.70)){treme(1);solta(kFAISCA,18,X,PISO+0.5,Z+0.3,1,1.57,3.0,5.2,0.09,0.55);solta(kFOLHA,18,X,PISO+1.2,Z+0.3,1,1.57,3.6,3.2,0.17,1.5);}
  if(u>0.76&&u<0.94&&ritmo(s,dt,0.06)){solta(kFOLHA,2,X,PISO+1.9,Z+0.2,1,1.57,4.0,0.9,0.16,1.0);solta(kFAISCA,1,X,PISO+1.0,Z+0.2,1,1.57,4.0,1.4,0.05,0.4);}
 };
 FX.naturesVerdict=function(s,u,t,dt){
  var p=s.pal,c=pul(u,0.02,0.16,0.34,0.44),w=0.62*eo(win(u,0.36,0.42))*(1-eo(win(u,0.74,0.82))),x0=s.ax,y0=s.ay,L=s.hit?Math.max(s.reach,Math.abs(s.tx-s.x)+0.9):s.reach,x1=x0+(s.x+s.dir*L-x0)*eo(win(u,0.36,0.48)),a=w>0.02?1:0,g=eo(win(u,0.06,0.26))*(1-win(u,0.80,0.95)),j;
  for(j=0;j<4;j++){var sx=j<2?-1:1;raiz(s.x+sx*(0.45+(j%2)*0.28),PISO-0.05,s.z+(j%2?0.3:-0.3),s.x+sx*(0.62+(j%2)*0.35),PISO+0.55+0.35*(j%2),s.z+(j%2?0.3:-0.3),sx*0.18,0.13,g,s.seed+j,1,t);}
  if(c>0){torce(s.x,PISO+0.05,s.x,PISO+2.3,s.z,0.80,0.45,1.6,t*6,0.10,1,1,p,c,t);torce(s.x,PISO+0.05,s.x,PISO+2.1,s.z,0.55,0.70,1.4,-t*6+3,0.08,1,2,p,c,t);runas(s.x,s.y+1.2,s.z+0.35,0.72,6,t,c);aura(x0,y0,s.az+0.1,0.16+0.24*c,p,c);}
  if(u<0.34&&ritmo(s,dt,0.06)){solta(kFOLHA,1,s.x,s.y+0.3,s.z+0.3,1,1.57,1.6,2.8,0.16,0.9);solta(kFAISCA,1,s.x,s.y+0.2,s.z+0.3,1,1.57,1.4,3.0,0.06,0.4);}
  if(vez(s,1,u,0.36)){treme(1);solta(kPO,6,s.x,PISO+0.05,s.z,-s.dir,0.4,1.4,2.6,0.44,0.6);solta(kFOLHA,12,x0,y0,s.z+0.3,s.dir,0,2.6,4.2,0.17,1.1);}
  if(a){
   feixe(x0,y0,x1,y0,s.z-0.32,w*1.5,t,p,1);
   torce(x0,y0,x1,y0,s.z,w*0.35,w*0.95,2.2,-t*15,0.12,1,0,p,1,t);
   torce(x0,y0,x1,y0,s.z,w*0.30,w*0.85,2.8,-t*19+2.4,0.055,1,1,p,1,t);
   onda(s.x,s.z,win(u,0.36,0.52),1.8,p);
   for(j=0;j<3;j++)chao(s.x+s.dir*L*(0.32+j*0.28),s.z,1.1,win(u,0.40+j*0.03,0.44+j*0.03),p,j*1.7);
   if(ritmo(s,dt,0.05)){j=Math.random();solta(kFOLHA,1,x0+(x1-x0)*j,y0,s.z+0.35,s.dir,0.2,1.6,3.6,0.16,0.7);solta(kFAISCA,1,x0+(x1-x0)*j,y0,s.z+0.35,s.dir,0,2.0,4.4,0.07,0.35);}
  }
  if(vez(s,2,u,0.78)&&s.hit){treme(0.8);solta(kFOLHA,16,s.tx,s.ty+0.9,s.tz+0.3,s.dir,1.0,2.8,3.0,0.17,1.5);solta(kFAISCA,14,s.tx,s.ty+0.8,s.tz+0.3,s.dir,1.0,2.6,4.8,0.08,0.5);}
  if(s.hit)onda(s.tx,s.tz,win(u,0.78,0.92),1.9,p);
 };
 FX.songOfTheSky=function(s,u,t,dt){
  var p=s.pal,A=s.a0,B=s.a1,sd=semente(s,t),c=pul(u,0.10,0.36,A+0.02,A+0.10),j,an,r,w=0.40*eo(win(u,A,A+0.05))*(1-eo(win(u,B-0.08,B+0.05))),x1=s.ax+(s.x+s.dir*s.reach-s.ax)*eo(win(u,A,A+0.12));
  if(c>0){aura(s.ax,s.ay,s.az+0.1,0.10+0.22*c,p,c);r=0.85*(1-0.45*c);for(j=0;j<4;j++){an=j*1.57+t*2;raio(s.ax+Math.cos(an)*r,s.ay+Math.sin(an)*r,s.az+0.1,s.ax,s.ay,s.az+0.1,0.10,0.05,sd+j*5,p,c*0.9,0);}runas(s.x,s.y+1.2,s.z+0.4,0.60,4,t,c);}
  if(vez(s,1,u,A)){treme(0.5);solta(kPENA,9,s.ax,s.ay,s.az+0.1,s.dir,0,3.0,3.0,0.24,1.1);solta(kFAISCA,10,s.ax,s.ay,s.az+0.1,s.dir,0,1.8,5.2,0.08,0.42);}
  if(w>0.01){
   feixe(s.ax,s.ay,x1,s.ay-0.35,s.z-0.28,w*1.5,t,p,1);
   raio(s.ax,s.ay,s.z+0.25,x1,s.ay-0.35,s.z+0.25,w*0.75,0.065,sd,p,1,3);raio(s.ax,s.ay,s.z-0.15,x1,s.ay-0.35,s.z-0.15,w*1.0,0.05,sd+30,p,0.9,2);
   if(ritmo(s,dt,0.05)){j=Math.random();solta(kPENA,1,s.ax+(x1-s.ax)*j,s.ay,s.z+0.3,s.dir,0.3,2.2,2.2,0.20,0.7);solta(kFAISCA,1,s.ax+(x1-s.ax)*j,s.ay-0.2,s.z+0.3,s.dir,0,2.4,3.8,0.07,0.32);}
  }
 };
 FX.skyDive=function(s,u,t,dt){
  var p=s.pal,A=s.a0,B=s.a1,c=pul(u,0.04,0.14,A-0.02,A+0.08),k=pul(u,A-0.04,A+0.02,B,B+0.18),sd=semente(s,t),j;
  if(c>0){torce(s.x,s.y-0.2,s.x,s.y+2.2,s.z,0.85,0.45,2.0,t*13,0.10,1,2,p,c,t);torce(s.x,s.y,s.x,s.y+2.0,s.z,0.60,0.35,1.7,t*13+2.5,0.05,1,1,p,c,t);}
  grava(s,s.ax,s.ay,dt);
  if(k>0){rastro(s,s.ax,s.ay,s.az,0.30,p,k);for(j=0;j<3;j++)raio(s.ax,s.ay,s.az+0.1,s.ax+s.dir*(0.22+j*0.05),s.ay-0.34+j*0.13,s.az+0.1,0.05,0.055,sd+j*9,p,k,0);if(ritmo(s,dt,0.04)){solta(kPENA,1,s.ax,s.ay,s.z+0.2,-s.dir,0.8,1.6,1.8,0.22,0.9);solta(kFAISCA,1,s.ax,s.ay,s.z+0.2,-s.dir,0.6,1.4,3.0,0.07,0.32);}}
  if(vez(s,1,u,0.05)){solta(kPO,4,s.x,PISO+0.05,s.z,1,1.57,3.0,1.8,0.36,0.5);solta(kPENA,5,s.x,s.y+0.8,s.z+0.2,1,1.57,3.0,2.0,0.22,1.0);}
  if(s.hitT>=0){var h=win(t,s.hitT,s.hitT+0.22);if(h<1)garras(s.hx,s.hy,s.tz+0.45,0.72,-0.7*s.dir,s.dir,p,1-h,0.6+0.4*eo(h));if(vez(s,2,1,0))treme(0.4);}
 };
 FX.stormWings=function(s,u,t){
  var p=s.pal,A=s.a0,B=s.a1,c=pul(u,0.10,0.34,A+0.02,A+0.12),k=win(u,A,B+0.10),sd=semente(s,t),j,x;
  if(c>0){runas(s.x,s.y+1.35,s.z+0.35,0.92,8,t*0.5,c);torce(s.x-s.dir*0.9,s.y+1.4,s.x+s.dir*0.9,s.y+1.4,s.z-0.2,0.5,0.5,1.5,t*8,0.07,1,2,p,c,t);}
  if(vez(s,1,u,A+0.03)){treme(0.45);solta(kPENA,14,s.x+s.dir*0.6,s.y+1.2,s.z+0.2,s.dir,0.05,0.9,7.4,0.26,0.8);solta(kFOLHA,6,s.x+s.dir*0.6,s.y+0.5,s.z+0.2,s.dir,0.2,1.0,6.0,0.15,0.9);solta(kPO,6,s.x+s.dir*0.6,PISO+0.05,s.z,s.dir,0.1,0.5,4.4,0.42,0.6);}
  if(k>0&&k<1){rajada(s,k,s.reach,2.1,p,1,4);x=s.x+s.dir*(0.4+(s.reach-0.4)*eo(k));for(j=0;j<2;j++)raio(s.x+s.dir*0.5,s.y+0.7+j*0.9,s.z+0.2,x,s.y+0.6+j*1.0,s.z+0.2,0.18,0.06,sd+j*21,p,1-k,2);plano(DUST,x,s.z,1.0,k*2,COR.po,(1-k)*0.6,0);}
 };
 FX.queensTempest=function(s,u,t,dt){
  var p=s.pal,X=alvoX(s),Z=s.tz,M=(s.x+X)*0.5,esc=pul(u,0.02,0.20,0.80,0.97),j,k;
  quad(SOFT,M,PISO+3.4,Math.min(s.z,Z)-1.3,13,6.5,0,COR.ceu,esc*0.72,0);
  for(j=0;j<3;j++)nuvem(M+(j-1)*2.7,PISO+4.5+(j%2)*0.2,Z-1.0,3.4,t+j*3,esc);
  k=pul(u,0.12,0.26,0.72,0.86);
  if(k>0){runas(s.x,s.y+1.35,s.z+0.35,0.95,8,t*0.6,k);torce(s.x,s.y-0.4,s.x,s.y+2.2,s.z,0.95,0.55,1.6,t*7,0.07,1,2,p,k,t);}
  if(vez(s,1,u,0.12)){solta(kPO,5,s.x,PISO+0.05,s.z,1,1.57,3.0,2.2,0.42,0.6);solta(kPENA,8,s.x,s.y+1.0,s.z+0.2,1,1.57,3.0,2.6,0.24,1.4);}
  tempestade(s,u,0.28,0.68,q<0.7?6:9,M,Z,6.4,p,t);
  k=pul(u,0.70,0.706,0.75,0.81);
  if(k>0){raio(X-0.4,PISO+4.8,Z+0.1,X,PISO+0.05,Z+0.1,0.36,0.34,semente(s,t),p,k,3);aura(X,PISO+0.2,Z+0.3,0.60,p,k*0.8);}
  chao(X,Z,2.4,pul(u,0.70,0.71,0.92,1),p,s.seed);onda(X,Z,win(u,0.70,0.84),2.2,p);
  if(vez(s,2,u,0.70)){treme(1);solta(kFAISCA,18,X,PISO+0.4,Z+0.3,1,1.57,3.0,5.4,0.09,0.55);solta(kLASCA,8,X,PISO+0.1,Z+0.2,1,1.57,2.2,4.4,0.12,0.7);}
  if(vez(s,4,u,0.85)){treme(0.4);solta(kPENA,12,s.x,s.y+1.4,s.z+0.3,1,1.57,3.6,2.6,0.25,1.4);solta(kPO,5,s.x,PISO+0.05,s.z,1,0,6.2,2.2,0.38,0.5);}
  onda(s.x,s.z,win(u,0.85,0.97),1.7,p);
  if(u>0.25&&u<0.85&&ritmo(s,dt,0.10))solta(kFOLHA,1,M+(Math.random()-0.5)*5,PISO+3.4,Z+0.2,s.dir,-0.6,0.8,2.4,0.15,1.1);
 };
 FX.screamingHeaven=function(s,u,t,dt){
  var p=s.pal,L=s.hit?Math.max(s.reach,Math.abs(s.tx-s.x)+0.8):s.reach,sd=semente(s,t),c=pul(u,0.14,0.32,0.39,0.44),g=pul(u,0.40,0.43,0.70,0.80),j,f,x,h;
  if(c>0){for(j=0;j<3;j++){f=(t*1.7+j/3)%1;anel(s.ax,s.ay-0.15,s.z+0.2,1.9*(1-f),1.9*(1-f),p,c*f*0.8);}runas(s.x,s.y+1.35,s.z+0.35,0.85,7,t*0.5,c);aura(s.ax,s.ay,s.az+0.1,0.22*c,p,c);if(ritmo(s,dt,0.07))solta(kFOLHA,1,s.ax+s.dir*1.4,s.ay-0.4,s.z+0.2,-s.dir,0.2,1.0,3.4,0.15,0.45);}
  if(vez(s,1,u,0.40)){treme(1);solta(kPENA,12,s.ax,s.ay,s.z+0.3,s.dir,0,2.6,4.4,0.25,1.2);solta(kPO,6,s.x,PISO+0.05,s.z,s.dir,0.1,0.8,4.0,0.46,0.7);}
  if(g>0){
   for(j=0;j<5;j++){f=(t*1.5+j/5)%1;x=s.ax+(s.x+s.dir*L-s.ax)*f;h=0.6+2.3*f;anel(x,s.ay-0.35*f,s.z+(j%2?0.25:-0.25),h*0.34,h,p,g*Math.sin(f*3.1416));}
   for(j=0;j<3;j++){h=(j-1);raio(s.ax,s.ay,s.z+0.2*h,s.x+s.dir*L,s.ay-0.35+h*0.95,s.z+0.2*h,0.22,j===1?0.13:0.07,sd+j*19,p,g,2);}
   if(ritmo(s,dt,0.045)){x=s.x+s.dir*L*Math.random();solta(kFOLHA,1,x,PISO+0.3,s.z+0.2,s.dir,0.6,1.0,5.4,0.16,0.9);solta(kLASCA,1,x,PISO+0.1,s.z+0.2,s.dir,1.2,0.9,3.6,0.10,0.5);}
  }
  for(j=0;j<4;j++)chao(s.x+s.dir*L*(0.22+j*0.24),s.z,1.25+j*0.12,pul(u,0.42+j*0.05,0.45+j*0.05,0.88,1),p,j*1.9+s.seed);
  if(vez(s,2,u,0.74)&&s.hit){treme(0.7);solta(kFAISCA,14,s.tx,s.ty+0.6,s.tz+0.3,s.dir,1.0,2.6,4.8,0.08,0.5);solta(kPO,5,s.tx,PISO+0.05,s.tz,s.dir,0.6,2.0,2.4,0.42,0.6);}
 };
 FX.blueFlamePounce=function(s,u,t,dt){
  var p=s.pal,A=s.a0,B=s.a1,c=pul(u,0.04,0.18,A-0.02,A+0.10),k=pul(u,A-0.04,A+0.02,B,B+0.18);
  if(c>0){fogo(s.x,s.z,6,1.5,0.62,t,p,c,s.seed);runas(s.x,s.y+0.85,s.z+0.4,0.55,4,t,c);plano(RING,s.x,s.z,1.9,0,p.m,c*0.9,0.25);}
  grava(s,s.ax,s.ay,dt);
  if(k>0){rastro(s,s.ax,s.ay,s.az,0.34,p,k);chama(s.ax,s.ay-0.16,s.az+0.1,0.32,0.46,s.seed,t,p,k);chama(s.ax-s.dir*0.16,s.ay-0.10,s.az-0.1,0.26,0.38,s.seed+2,t,p,k);if(ritmo(s,dt,0.035)){solta(kCHAMA,1,s.ax,s.ay,s.z+0.2,-s.dir,0.5,1.4,1.6,0.24,0.42);solta(kFAZUL,1,s.ax,s.ay,s.z+0.2,-s.dir,0.6,1.6,3.0,0.07,0.32);}}
  if(vez(s,1,u,A)){treme(0.25);solta(kPO,5,s.x,PISO+0.05,s.z,-s.dir,0.4,1.4,2.6,0.40,0.5);}
  if(s.hitT>=0){var h=win(t,s.hitT,s.hitT+0.24);if(h<1)garras(s.hx,s.hy,s.tz+0.45,0.78,-0.6*s.dir,s.dir,p,1-h,0.6+0.4*eo(h));onda(s.tx,s.tz,win(t,s.hitT,s.hitT+0.32),1.5,p);if(vez(s,2,1,0)){treme(0.6);solta(kCHAMA,8,s.tx,PISO+0.3,s.tz+0.2,1,1.57,2.8,2.6,0.30,0.55);solta(kLASCA,5,s.tx,PISO+0.1,s.tz+0.2,1,1.57,2.2,3.6,0.11,0.6);}}
  if(vez(s,4,u,0.80))solta(kPO,4,s.x,PISO+0.05,s.z,1,1.57,3.0,1.6,0.36,0.45);
 };
 FX.jaguarRoar=function(s,u,t,dt){
  var p=s.pal,A=s.a0,B=s.a1,c=pul(u,0.08,0.32,B,B+0.14),k=win(u,A,B+0.06),g=pul(u,A,A+0.03,B,B+0.14),j,f,x;
  if(c>0){runas(s.x,s.y+0.95,s.z+0.45,0.62,6,t*0.6,c);chao(s.x+s.dir*0.35,s.z,1.0,c,p,s.seed);}
  if(vez(s,1,u,A+0.02)){treme(0.6);solta(kPO,6,s.x+s.dir*0.4,PISO+0.05,s.z,s.dir,0.15,0.6,4.2,0.42,0.6);solta(kFAZUL,10,s.ax,s.ay,s.z+0.3,s.dir,0,1.2,5.4,0.08,0.42);}
  if(g>0){
   for(j=0;j<4;j++){f=k*1.35-j*0.13;if(f<=0||f>=1)continue;x=s.ax+(s.x+s.dir*s.reach-s.ax)*eo(f);anel(x,s.y+1.0,s.z+(j%2?0.22:-0.22),0.34+0.35*f,0.7+1.5*f,p,(1-f)*1.1);}
   for(j=0;j<qt(6);j++){f=(j+0.5)/6;if(f>eo(k)*1.05)continue;chama(s.x+s.dir*(0.5+(s.reach-0.6)*f),PISO,s.z+(j%2?0.28:-0.28),0.38,0.75-0.30*f,s.seed+j,t,p,g);}
   if(ritmo(s,dt,0.05))solta(kCHAMA,1,s.x+s.dir*(0.6+(s.reach-0.6)*Math.random()),PISO+0.4,s.z+0.2,s.dir,0.7,1.0,2.6,0.24,0.45);
  }
 };
 FX.amazonClaws=function(s,u,t){
  var p=s.pal,pj=s.m.proj,j,ti,tt,x,y,z,v,a,c=pul(u,0.12,0.36,0.82,0.96);
  if(c>0)chama(s.ax,s.ay-0.14,s.az+0.1,0.26,0.38,s.seed,t,p,c);
  for(j=0;j<pj.count;j++){
   ti=s.m.spawnU*s.dur+j*pj.interval;tt=t-ti;if(tt<0||tt>s.voo)continue;
   if(vez(s,1<<j,1,0)){s.px[j]=s.x+s.dir*0.6;solta(kFAZUL,4,s.ax,s.ay,s.z+0.3,s.dir,0,1.4,4.2,0.07,0.35);if(j===0)treme(0.2);}
   if(s.projs){v=s.projs[j];if(!v||v.visible===false)continue;v=ponto(v);x=v[0];y=v[1];z=v[2];}
   else{x=s.px[j]+s.dir*pj.speed*tt;y=s.y+pj.y;z=s.z;if(s.hit&&(x-s.tx)*s.dir>0){if(vez(s,8<<j,1,0)){solta(kFAZUL,7,s.tx,y,s.tz+0.3,s.dir,0.2,2.4,4.2,0.08,0.38);solta(kCHAMA,3,s.tx,y,s.tz+0.3,s.dir,0.6,1.8,1.8,0.26,0.42);}continue;}}
   a=1-win(tt,s.voo-0.14,s.voo);v=(j%2?-0.32:0.28)*s.dir;
   chama(x-s.dir*0.34,y-0.24,z+0.05,0.40,0.52,s.seed+j,t,p,a*0.85);garras(x,y,z+0.2,0.62*pj.size,v,s.dir,p,a,Math.min(1,0.55+tt*4));
  }
 };
 FX.queensHunt=function(s,u,t,dt){
  var p=s.pal,X=alvoX(s),Z=s.tz,c=pul(u,0,0.05,0.10,0.18),k,j,ui,n=8;
  if(vez(s,1,u,0)){s.lx=s.x;s.lz=s.z;}
  if(c>0){coluna(s.lx,s.lz-0.2,1.0,2.3,t,p,c*0.9);fogo(s.lx,s.lz,5,1.3,0.9,t,p,c,s.seed);}
  if(vez(s,2,u,0.10))solta(kCHAMA,10,s.lx,s.y+0.9,s.lz+0.2,1,1.57,3.2,2.4,0.32,0.6);
  if(vez(s,4,u,0.19)){treme(0.5);solta(kCHAMA,9,X+s.dir*0.7,PISO+0.7,Z+0.2,-s.dir,0.6,2.0,3.0,0.32,0.55);solta(kFAZUL,8,X+s.dir*0.7,PISO+0.8,Z+0.2,-s.dir,0.4,2.0,4.8,0.08,0.4);}
  onda(X,Z,win(u,0.22,0.34),1.5,p);
  for(j=0;j<n;j++){
   ui=0.26+j*0.055;k=win(u,ui,ui+0.075);
   if(k>0&&k<1){var d=j%2?-s.dir:s.dir;garras(X+(hs(s.seed+j)-0.5)*0.4,s.ty+0.55+0.45*hs(j+7),Z+0.45,j%3===2?0.62:0.82,(j%2?0.75:-0.65)*d,d,p,1-k*k,0.55+0.45*eo(k));}
   if(j>=s.ix&&u>=ui){s.ix=j+1;if(j%3===2)treme(0.3);solta(kFAZUL,4,X,s.ty+0.7,Z+0.35,j%2?-s.dir:s.dir,0.5,1.8,4.2,0.07,0.34);solta(kCHAMA,2,X,s.ty+0.5,Z+0.35,1,1.57,2.4,1.6,0.26,0.42);}
  }
  k=pul(u,0.24,0.32,0.80,0.97);
  if(k>0){if(u<0.72)grava(s,X,PISO+0.10,dt);for(j=0;j<s.hn;j+=2)chama(s.h[j*2],PISO,Z-0.25,0.32,0.46*(1-j/12),s.seed+j,t,p,k);}
  k=pul(u,0.80,0.84,0.95,1);
  if(k>0){for(j=0;j<3;j++){var f=(t*1.6+j/3)%1;anel(s.ax,s.ay,s.z+0.3,1.8*f+0.2,1.8*f+0.2,p,k*(1-f));}runas(s.x,s.y+1.0,s.z+0.45,0.75,7,t*0.6,k);}
  fogo(s.x,s.z,5,1.9,0.42,t,p,k,s.seed+9);
  if(vez(s,8,u,0.81))treme(0.8);
 };
 FX.blueInferno=function(s,u,t,dt){
  var p=s.pal,X=alvoX(s),Z=s.tz,c=pul(u,0.06,0.16,0.26,0.36),f,j,g=pul(u,0.16,0.34,0.76,0.92),e=eo(win(u,0.34,0.62)),k=pul(u,0.34,0.46,0.72,0.78),r=1.7-1.1*e;
  if(c>0){for(j=0;j<3;j++){f=(t*1.6+j/3)%1;anel(s.ax,s.ay,s.z+0.3,1.7*f+0.2,1.7*f+0.2,p,c*(1-f));}runas(s.x,s.y+0.95,s.z+0.45,0.66,6,t*0.6,c);}
  if(vez(s,1,u,0.16)){treme(0.6);solta(kCHAMA,8,X,PISO+0.1,Z+0.2,1,1.57,2.6,2.2,0.30,0.55);}
  if(g>0){chao(X,Z,3.0,g,p,s.seed);fogo(X,Z,8,3.4-1.6*e,0.50+0.25*e,t,p,g,s.seed);}
  if(k>0){
   coluna(X,Z-0.42,0.55+0.95*e,3.2+1.2*e,t,p,k*0.92);
   torce(X,PISO+0.05,X,PISO+3.3,Z,r,r*0.7,2.1,t*10,0.22,1,1,p,k,t);torce(X,PISO+0.05,X,PISO+3.0,Z,r*0.9,r*0.6,1.9,t*10+3.14,0.16,1,1,p,k,t);
   for(j=0;j<6;j++){f=t*4+j*1.047;quad(RUNE,X+Math.cos(f)*r*0.72,PISO+0.5+((t*0.7+j/6)%1)*2.4,Z+Math.sin(f)*r*0.6,0.20,0.26,0,COR.runa,k,0.18);}
   if(ritmo(s,dt,0.05)){solta(kCHAMA,1,X,PISO+0.4,Z+0.3,1,1.57,1.4,3.4,0.30,0.6);solta(kFAZUL,1,X,PISO+0.4,Z+0.3,1,1.57,1.2,5.0,0.07,0.45);}
  }
  f=win(u,0.72,0.84);
  if(f>0&&f<1){coluna(X,Z-0.35,1.7*(1-f*0.6),4.2+1.6*eo(f),t,p,1-f);quad(BURST,X,PISO+1.0,Z+0.4,2.6*eo(f),2.6*eo(f),s.seed,p.d,(1-f)*0.8,0);quad(BURST,X,PISO+1.0,Z+0.42,1.9*eo(f),1.9*eo(f),s.seed+0.4,p.l,(1-f)*0.8,0.22);}
  onda(X,Z,win(u,0.72,0.88),2.6,p);
  if(vez(s,2,u,0.72)){treme(1);solta(kCHAMA,14,X,PISO+0.8,Z+0.3,1,1.57,2.0,5.0,0.38,0.8);solta(kFAZUL,16,X,PISO+0.8,Z+0.3,1,1.57,2.6,6.4,0.09,0.6);solta(kLASCA,6,X,PISO+0.1,Z+0.2,1,1.57,2.2,4.6,0.13,0.7);}
  if(u>0.76&&u<0.97&&ritmo(s,dt,0.05))solta(kCINZA,2,X+(Math.random()-0.5)*2.4,PISO+2.4,Z+0.2,1,-1.57,1.4,0.6,0.10,1.2);
 };
 FX.grab=function(s,u,t,dt){
  var p=s.pal,sd=semente(s,t),k,g,j;
  if(s.form==='base'){
   g=eo(win(u,0.14,0.36))*(1-win(u,0.74,0.92));
   torce(s.tx,PISO,s.tx,s.ty+0.92,s.tz,0.34,0.24,1.8,s.seed,0.10,g,0,p,1,t);raiz(s.tx-0.45,PISO-0.05,s.tz-0.2,s.tx,s.ty+0.62,s.tz-0.2,-0.14,0.13,g,s.seed+1,1,t);raiz(s.tx+0.45,PISO-0.05,s.tz+0.25,s.tx,s.ty+0.55,s.tz+0.25,0.14,0.13,g,s.seed+2,1,t);
   k=pul(u,0.40,0.56,0.62,0.66);if(k>0)aura(s.ax,s.ay,s.az+0.1,0.20*k,p,k);
   k=pul(u,0.62,0.635,0.70,0.80);if(k>0){raio(s.x+s.dir*0.3,s.y+1.3,s.z+0.25,s.tx,s.ty+1.2,s.tz+0.25,0.12,0.16,sd,p,k,3);aura(s.tx,s.ty+1.2,s.tz+0.3,0.28,p,k);}
   if(vez(s,1,u,0.62)){treme(0.5);solto('base',10,s.tx,s.ty+1.2,s.tz+0.3,s.dir,0.3,2.0,3.6);}
  }else if(s.form==='gaviao'){
   k=pul(u,0.12,0.24,0.68,0.82);
   if(k>0){torce(s.tx,s.ty-0.3,s.tx,s.ty+2.5,s.tz,1.05,0.70,1.8,t*12,0.11,1,2,p,k,t);torce(s.tx,s.ty-0.2,s.tx,s.ty+2.3,s.tz,0.90,0.60,1.6,t*12+3,0.055,1,1,p,k,t);if(ritmo(s,dt,0.07)){solta(kPENA,1,s.tx,s.ty+1.4,s.tz+0.3,1,1.57,4.0,1.8,0.22,1.0);solta(kFAISCA,1,s.tx,s.ty+1.2,s.tz+0.3,1,1.57,4.0,2.8,0.06,0.3);}}
   if(vez(s,1,u,0.86)){treme(0.55);solta(kFAISCA,10,s.tx,PISO+0.15,s.tz+0.3,1,1.57,2.6,4.4,0.08,0.42);solta(kPO,5,s.tx,PISO+0.05,s.tz,1,1.57,3.0,1.8,0.40,0.5);}
   onda(s.tx,s.tz,win(u,0.86,1),1.4,p);
  }else{
   k=pul(u,0.12,0.22,0.72,0.82);if(k>0){chama(s.ax,s.ay-0.12,s.az+0.15,0.30,0.40,s.seed,t,p,k);chama(s.ax+0.14*s.dir,s.ay-0.05,s.az-0.1,0.22,0.32,s.seed+3,t,p,k);}
   if(u>0.24&&u<0.70)grava(s,s.tx,PISO+0.08,dt);
   k=pul(u,0.26,0.32,0.76,1);for(j=0;j<s.hn;j+=2)chama(s.h[j*2],PISO,s.tz-0.25,0.32,0.46*(1-j/12),s.seed+j,t,p,k);
   if(vez(s,1,u,0.74)){treme(0.45);solto('onca',9,s.ax,s.ay,s.z+0.3,s.dir,0.4,1.5,3.6);}
  }
 };
 FX.dash=function(s,u,t,dt){
  var p=s.pal,a=1-win(t,s.dur,s.dur+0.22),y=s.y+(s.form==='onca'?0.65:1.0);
  if(vez(s,1,1,0)){s.lx=s.x;solto(s.form,4,s.x,y,s.z+0.1,-s.dir,0.4,1.4,2.2);solta(kPO,2,s.x,PISO+0.05,s.z,-s.dir,0.3,0.8,1.8,0.30,0.35);if(s.form==='gaviao')solta(kFOLHA,2,s.x,y,s.z+0.1,-s.dir,0.4,1.4,2.0,0.14,0.8);}
  grava(s,s.x,y,dt);
  if(s.form==='onca'){rastro(s,s.x,y,s.z-0.15,0.42,p,a);for(var j=0;j<s.hn;j+=3)chama(s.h[j*2],PISO,s.z-0.15,0.28,0.42*(1-j/12),s.seed+j,t,p,a);}
  else{raio(s.lx,y,s.z-0.12,s.x,y,s.z-0.12,0.16,0.13,semente(s,t),p,a,2);raio(s.lx,y-0.45,s.z-0.2,s.x,y-0.35,s.z-0.2,0.12,0.06,semente(s,t)+9,p,a*0.85,0);}
 };
 FX.formSwitch=function(s,u,t){
  var p=s.pal,k=eo(u),a=1-u,y=s.y+1.0;
  if(vez(s,1,1,0)){solto(s.form,10,s.x,y,s.z+0.3,1,1.57,5.6,3.2);treme(0.2);}
  quad(BURST,s.x,y,s.z-0.45,3.0*k,3.0*k,s.seed,p.d,a*0.9,0);quad(BURST,s.x,y,s.z-0.43,2.3*k,2.3*k,s.seed+0.3,p.m,a,0.2);quad(SOFT,s.x,y,s.z-0.41,1.5,2.4,0,p.l,a*0.8,0.28);
  torce(s.x,PISO+0.05,s.x,PISO+2.3,s.z,0.80,0.45,1.6,t*14,0.11,Math.min(1,u*2.4),1,p,a,t);onda(s.x,s.z,u,1.5,p);runas(s.x,y,s.z+0.4,0.45+0.5*k,6,t,a);
 };
 FX.entry=function(s,u,t,dt){
  var p=s.pal,g=eo(win(u,0.42,0.58))*(1-0.55*win(u,0.80,1)),a=1-win(u,0.90,1),k,j,an;
  for(j=0;j<2;j++)nuvem(s.x+(j?1.5:-1.5),PISO+4.4+j*0.2,s.z-0.8,3.4,t+j*4,pul(u,0,0.22,0.66,0.92));
  k=pul(u,0.14,0.18,0.24,0.30);if(k>0)raio(s.x-1.6,PISO+4.4,s.z-0.7,s.x+1.4,PISO+4.1,s.z-0.7,0.24,0.07,semente(s,t),p,k,1);
  k=pul(u,0.38,0.388,0.46,0.54);if(k>0){raio(s.x+0.4,PISO+4.6,s.z-0.25,s.x,PISO+0.04,s.z-0.25,0.34,0.32,semente(s,t),p,k,3);aura(s.x,PISO+0.2,s.z-0.2,0.60,p,k*0.8);}
  if(vez(s,1,u,0.38)){treme(0.9);solta(kLASCA,10,s.x,PISO+0.1,s.z,1,1.57,2.2,4.6,0.13,0.7);solta(kFAISCA,14,s.x,PISO+0.2,s.z+0.2,1,1.57,2.8,5.0,0.08,0.5);solta(kFOLHA,14,s.x,PISO+0.8,s.z+0.3,1,1.57,3.4,3.0,0.16,1.6);}
  chao(s.x,s.z,2.6,pul(u,0.38,0.39,0.86,1),p,s.seed);onda(s.x,s.z,win(u,0.38,0.56),2.2,p);
  for(j=0;j<6;j++){an=j*1.047+0.5;var ox=Math.cos(an)*0.9,oz=Math.sin(an)*0.55;raiz(s.x+ox,PISO-0.05,s.z+oz,s.x+ox*1.5,PISO+0.55+0.4*hs(j+s.seed),s.z+oz,ox*0.25,0.13,g,s.seed+j,a,t);}
  if(u>0.45&&u<0.92&&ritmo(s,dt,0.12))solta(kFOLHA,1,s.x+(Math.random()-0.5)*2.4,PISO+2.4,s.z+0.2,s.dir,-0.5,0.9,1.4,0.15,1.3);
 };
 FX.victory=function(s,u,t,dt){
  var p=s.pal,g=eo(win(t,0.4,1.4)),a=s.loop?1:1-win(u,0.90,1),j,an;
  for(j=0;j<2;j++)nuvem(s.x+(j?1.4:-1.4),PISO+4.5,s.z-0.9,3.0,t*0.5+j*4,0.85*(1-win(t,0.6,3.2)));
  plano(RING,s.x,s.z,1.9,0,p.m,0.55*g*a,0.22);
  for(j=0;j<5;j++){an=j*1.2566+0.3;var ox=Math.cos(an)*0.52,oz=Math.sin(an)*0.40;raiz(s.x+ox,PISO-0.05,s.z+oz,s.x+ox*1.45,PISO+0.30+0.22*hs(j+s.seed),s.z+oz,ox*0.3,0.09,g,s.seed+j,a,t);}
  if(ritmo(s,dt,0.20))solta(kFOLHA,1,s.x+(Math.random()-0.5)*2.8,PISO+2.6,s.z+0.2,1,-1.2,1.0,0.7,0.15,1.8);
 };
 FX.queensPromise=function(s,u,t,dt){
  var p=s.pal,g=eo(win(t,0,0.6)),j,an,b=0.75+0.25*Math.sin(t*3.2);
  rim[s.form].k.value=0.85+0.12*b;
  plano(RING,s.x,s.z,1.75,0,p.d,0.7*g,0);plano(RING,s.x,s.z,1.62,0,p.l,0.65*b*g,0.25);
  for(j=0;j<4;j++){an=j*1.5708+0.6;var ox=Math.cos(an)*0.62,oz=Math.sin(an)*0.44;raiz(s.x+ox,PISO-0.05,s.z+oz,s.x+ox*0.95,PISO+0.42+0.24*hs(j+s.seed)+0.03*Math.sin(t*2+j),s.z+oz,ox*0.35,0.10,g,s.seed+j,1,t);}
  if(ritmo(s,dt,0.30)){solta(kFOLHA,1,s.x+(Math.random()-0.5)*0.9,s.y+0.3,s.z+0.3,1,1.57,0.5,2.2,0.12,1.0);solta(s.form==='onca'?kCHAMA:kFAISCA,1,s.x+(Math.random()-0.5)*0.9,s.y+0.4,s.z+0.3,1,1.57,0.6,2.0,s.form==='onca'?0.16:0.05,0.5);}
 };

 /* ---------- contorno e sombra colorida (sem draw call extra) ---------- */
 function v3(c){return new THREE.Vector3(c[0]/255,c[1]/255,c[2]/255);}
 var rim={base:{c:{value:v3(VERDE.l)},s:{value:v3(VERDE.d)},k:{value:0.62}},gaviao:{c:{value:v3(VERDE.l)},s:{value:v3(VERDE.d)},k:{value:0.66}},onca:{c:{value:v3(AZUL.l)},s:{value:v3(AZUL.d)},k:{value:0.66}}};
 function rimNormal(){rim.base.k.value=0.62;rim.gaviao.k.value=0.66;rim.onca.k.value=0.66;}
 function pintaMat(m,f){
  if(!m||m.__tupaRim||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return;
  var antes=m.onBeforeCompile,ch=m.customProgramCacheKey?m.customProgramCacheKey():'';
  m.__tupaRim=true;
  m.onBeforeCompile=function(sh,rd){
   if(antes)antes.call(m,sh,rd);
   sh.uniforms.uTpC=rim[f].c;sh.uniforms.uTpS=rim[f].s;sh.uniforms.uTpK=rim[f].k;
   sh.fragmentShader='uniform vec3 uTpC;uniform vec3 uTpS;uniform float uTpK;\n'+sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat tpR=smoothstep(0.62,0.94,1.0-abs(dot(normalize(normal),normalize(vViewPosition))));\nfloat tpL=dot(gl_FragColor.rgb,vec3(0.299,0.587,0.114));\ngl_FragColor.rgb+=uTpS*(1.0-smoothstep(0.0,0.30,tpL))*0.45;\ngl_FragColor.rgb=mix(gl_FragColor.rgb,uTpC*gl_FragColor.a,tpR*uTpK);');
  };
  m.customProgramCacheKey=function(){return ch+'|tupaRim';};
  m.needsUpdate=true;
 }
 function body(raizModelo,f){
  if(!raizModelo||!rim[f])return;
  raizModelo.traverse(function(o){if(!o.material)return;if(Array.isArray(o.material))o.material.forEach(function(m){pintaMat(m,f);});else pintaMat(o.material,f);});
 }

 /* ---------- API ---------- */
 function solta_(s){s.on=false;s.self=s.target=s.anchor=s.projs=s.m=s.fn=null;}
 function acha(id){for(var j=0;j<slots.length;j++)if(slots[j].on&&slots[j].id===id)return slots[j];return null;}
 function play(nome,c){
  c=c||{};
  var form=c.form,m=null,tipo=3,fn=null,j,F,s=null;
  for(j=0;j<3;j++){F=TUPA_MOVEMENT.forms[j];if(TUPA_SPECIALS[F][nome]){m=TUPA_SPECIALS[F][nome];form=F;tipo=1;}else if(TUPA_ULTIMATES[F][nome]){m=TUPA_ULTIMATES[F][nome];form=F;tipo=2;}}
  if(!TUPA_BASICS[form])form='base';
  if(!m&&TUPA_BASICS[form][nome]){m=TUPA_BASICS[form][nome];tipo=0;fn=fxBasico;}
  fn=fn||(FX.hasOwnProperty(nome)?FX[nome]:null);if(!fn)return 0;
  for(j=0;j<slots.length;j++)if(!slots[j].on){s=slots[j];break;}
  if(!s){for(j=0;j<slots.length;j++)if(!slots[j].loop&&(!s||slots[j].id<s.id))s=slots[j];if(!s)return 0;}
  s.on=true;s.id=prox++;s.fn=fn;s.move=nome;s.m=m;s.tipo=tipo;s.form=form;s.pal=form==='onca'?AZUL:VERDE;
  s.self=c.self||null;s.target=c.target||null;s.anchor=c.anchor||null;s.projs=c.projs||null;
  s.x=s.y=s.z=0;if(!s.self){s.x=c.x||0;s.y=c.y===undefined?PISO:c.y;s.z=c.z||0;}
  s.dur=c.dur||(m?(m.cineDur||m.dur):nome==='dash'?TUPA_MOVEMENT.dash[form].duration:nome==='formSwitch'?0.45:nome==='entry'?2.4:nome==='victory'?3.6:nome==='grab'?1.2:1);
  s.a0=m&&m.a0||0;s.a1=m&&m.a1||1;s.power=m&&m.power||0.7;
  s.reach=c.reach||(m&&m.reach)||(TUPA_EFFECTS[nome]&&TUPA_EFFECTS[nome].reach)||2.6;
  s.loop=c.loop===undefined?nome==='queensPromise':!!c.loop;
  s.hit=c.hit===undefined?(tipo===2||nome==='mothersRoots'):!!c.hit;
  s.t=0;s.fl=0;s.ac=0;s.ix=0;s.hn=0;s.hac=0;s.hitT=-1;s.hx=s.hy=0;s.seed=(s.id*7.31)%97;
  s.alt=nome==='skullCollector'?1.6:m&&m.h==='low'?0.35:m&&m.h==='air'?1.5:nome==='mothersRoots'?0.5:1.15;
  s.voo=0;s.vida=s.dur;
  if(nome==='mothersRoots')s.vida=s.a0*s.dur+(m.trapSeconds||1.6)+0.34;
  else if(nome==='dash')s.vida=s.dur+0.22;
  else if(nome==='amazonClaws'){s.voo=c.reach?c.reach/m.proj.speed:0.9;s.vida=Math.max(s.dur,m.spawnU*s.dur+(m.proj.count-1)*m.proj.interval+s.voo);}
  s.dir=c.dir||1;resolve(s);
  if(!c.dir&&s.target)s.dir=s.tx>=s.x?1:-1;
  resolve(s);s.lx=s.tx;s.lz=s.tz;
  return s.id;
 }
 function hit(id){var s=acha(id);if(s)s.hit=true;}
 function stop(id){var s=acha(id);if(!s)return;if(s.move==='queensPromise')rimNormal();solta_(s);}
 function sobe(at,n){if(at.addUpdateRange){at.clearUpdateRanges();at.addUpdateRange(0,n);}else if(at.updateRange){at.updateRange.offset=0;at.updateRange.count=n;}at.needsUpdate=true;}
 function update(dt){
  dt=dt>0?dt:0;
  if(dt>0&&dt<0.25){media=media*0.95+dt*0.05;if(media>1/38)q=Math.max(0.45,q-dt*0.25);else if(media<1/52)q=Math.min(qMax,q+dt*0.05);}
  if(dt>0.05)dt=0.05;
  nq=0;nv=0;
  for(var j=0;j<slots.length;j++){
   var s=slots[j];if(!s.on)continue;
   s.t+=dt;if(!s.loop&&s.t>=s.vida){solta_(s);continue;}
   resolve(s);
   if(s.hit&&s.tipo<2&&s.hitT<0&&s.t>=s.a0*s.dur){s.hitT=s.t;s.hx=s.tx-s.dir*0.15;s.hy=s.ty+s.alt;solto(s.form,Math.round(3+5*s.power),s.hx,s.hy,s.tz+0.35,s.dir,0.35,2.0,2.2+2.2*s.power);}
   s.fn(s,s.t/s.dur,s.t,dt);
   if(s.hitT>=0)impacto(s);
  }
  passoPart(dt);
  mesh.visible=nq>0;
  if(nq>0){geo.setDrawRange(0,nq*6);sobe(aPos,nv*3);sobe(aUvg,nv*3);sobe(aCol,nv*4);}
 }
 function clear(){for(var j=0;j<slots.length;j++)solta_(slots[j]);for(j=0;j<MAXP;j++)PT[j*10+5]=0;nq=nv=0;mesh.visible=false;geo.setDrawRange(0,0);rimNormal();}
 function dispose(){clear();if(mesh.parent)mesh.parent.remove(mesh);geo.dispose();mat.dispose();tex.dispose();}
 return{play:play,hit:hit,stop:stop,update:update,clear:clear,dispose:dispose,body:body,mesh:mesh,
  setIntensity:function(v){mat.uniforms.uLuz.value=v;},
  setQuality:function(v){qMax=Math.max(0.45,Math.min(1,v));q=Math.min(q,qMax);}};
}
/* Fica dentro de TUPA_EFFECTS sem aparecer em loops sobre os efeitos. */
Object.defineProperty(TUPA_EFFECTS,'createRuntime',{value:criarRuntime,enumerable:false});

var api={GUARD_T:GUARD_T,TUPA_MOVEMENT:TUPA_MOVEMENT,TUPA_BASICS:TUPA_BASICS,TUPA_SPECIALS:TUPA_SPECIALS,TUPA_ULTIMATES:TUPA_ULTIMATES,TUPA_EFFECTS:TUPA_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.TupaAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
