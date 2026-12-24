/* Gods X Gods: Eternal War — Exel: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (teste-jogavel-reed-e-killios/index.html)
 * em 22/12/2026. NÃO inventa golpe, dano, alcance ou tempo: os keyframes,
 * durações, janelas ativas, alcances, empurrões, reações, cooldowns e
 * valores abaixo são os que já estão no jogo.
 * Exel: 1,80 m, 1.000 HP, velocidade normal (1,0x), príncipe do submundo
 * (panteão grego), filho mais velho de Hades e Perséfone, irmão do Reed.
 * Elegante, frio e superior: terno/camisa/calça pretos, gravata vermelha,
 * cabelo preto espetado, olhos vermelhos. SEM arma nenhuma, SEM foice
 * física e SEM mãos nos bolsos (regra final de Pedro, 15/12/2026): pose
 * normal de mãos livres na entrada, no agarrão e na vitória. Tudo que ele
 * faz é TOTALMENTE PRETO, feito de escuridão/fumaça negra emanando
 * energia das trevas, sem outra cor e sem contorno branco/claro. A cor
 * técnica dos sistemas aditivos é 0x4a4166 (cinza-violeta bem escuro, só
 * pra sombra não sumir no aditivo) e o brilho escuro de leitura é
 * 0x9a8fc0; o dash é 0x000000, preto puro. Nenhum rastro/brilho colorido
 * nos especiais e ultimates (trailW 0 no código).
 * ENTRADA (incluída como Pedro pediu na Eve): portal totalmente negro
 * abre no chão e ele sobe devagar de dentro da escuridão em 6,15 s —
 * começa a subir aos 0,35 s (subida de 2,0 s, de y -1,85 até o chão),
 * tentáculos de sombra saindo das costas se movendo, fumaça negra ao
 * redor, voz aprovada "Death has arrived." toca aos 3,55 s, parado em
 * pose normal de mãos livres até 4,85 s, assume a guarda e o portal
 * some aos 5,05 s, tentáculos somem aos 5,25 s. Entrada pulável como as
 * outras, outro lutador invisível até a vez dele. Não mudar tempo nem
 * coreografia: a voz já está sincronizada com isso.
 * Básicos com energia preta nas mãos/pés: soco curto, palma que empurra,
 * pesado = massa deforme de escuridão lançada com uma mão, elaborada e
 * poderosa (não círculo qualquer), alcance de 7 passos à frente dele
 * (reach 3,85), varredura, aéreo descendo com palma e chute alto
 * elegante. Agarrão (3,7 s, dano provisório 3x20=60): toca no oponente,
 * portal totalmente negro abre no chão e os dois caem nele; dentro é
 * 100% escuro, feixes totalmente pretos vêm de todas as direções
 * atacando o oponente, com o Exel parado em pose normal de mãos livres
 * e o oponente caindo no buraco de escuridão visível do começo ao fim;
 * depois o portal abre no céu, os dois caem de volta e o oponente cai
 * com a animação de nocaute dele. Dash (1,55 m em 0,19 s): fumaça negra
 * e sombras, totalmente preto, sem roxo e sem assobio.
 * Especiais: Hands of the Underworld (portal negro abaixo do oponente,
 * tentáculos literais de sombra — fios pretos grossos — saindo do
 * portal e enrolando o corpo todo dele, apertando e derrubando, 105 de
 * dano), Shadow Scythe (nome mantido, SEM invocar foice: lança com as
 * mãos o Antares totalmente de escuridão/fumaça negra, meia-lua preta;
 * de longe viaja e joga bem longe, de perto contamina e derruba com
 * animação de nocaute, 125 de dano) e Arm of Darkness (NADA sai do
 * braço dele: ele ergue a mão pro céu e uma coluna poderosa de
 * escuridão totalmente preta desce sobre o oponente e o bate no chão
 * quebrando o solo, 115 de dano).
 * Ultimates: Shadow Reaper (2 barras, 260 de dano; SEM foice e sem
 * linha girando: portais totalmente pretos se abrem por toda a arena e
 * disparam várias rajadas de escuridão/fumaça negra convergindo no
 * oponente, ele comandando com a mão erguida e cortando a mão pra baixo
 * na explosão final; conecta em qualquer distância no chão) e Pure
 * Darkness (segundo ultimate, 3 barras, 299 de dano; ele vira uma
 * silhueta 100% preta, some e sai de portais pretos de todos os lados
 * atacando em sequência rápida com rastros de fumaça negra, terminando
 * com golpe forte que joga longe).
 * Passiva Black Chains (nome em inglês ainda não fechado com Pedro, é só
 * registro interno): correntes negras bem feitas saem do chão de tempos
 * em tempos e prendem o oponente — no código: primeira aos 8 s, depois
 * a cada 12 s, se o oponente estiver no chão a até 3,4 m; correntes
 * visíveis por 0,95 s e oponente preso por 0,9 s. Não mexer na fórmula
 * nem trocar por sombra com dano extra ou mãos de sombra (Pedro recusou).
 * Clipes Mixamo reaproveitados do Exel (assets/mixamo-clips.json): idle,
 * walk, walkback, run, jump, block, hit, hitLarge, ko, koForward,
 * atkLight, atkMed, kick, atkLow, atkAir, looking, grabThrown,
 * grabCalypsusVictim, stunned, grab, atkHeavy, hands, arm, dodge, bow,
 * scythe. Entrada e agarrão conectado são procedurais (pose normal de
 * mãos livres, sem clipe por cima). As poses abaixo são o fallback se os
 * clipes não carregarem.
 * Guarda parada aprovada: elegante e fria, postura ereta, mãos livres.
 *
 * LIGAÇÃO NO index.html (quem integrar)
 * A camada visual fica em EXEL_EFFECTS como propriedades NÃO enumeráveis:
 * createLayer e motion. Ela só desenha: não lê nem altera dano, tempo,
 * áudio, voz ou clipe. Se os nomes usados na Eve/Calypsus/Hórus forem
 * outros, adapte a chamada no index.html.
 *
 * 1) Uma vez por Exel na luta:
 *   var fx = ExelAnimacoesEfeitos.EXEL_EFFECTS.createLayer({
 *     THREE:THREE, scene:scene, camera:camera, groundY:0,
 *     readability:1,  // névoa/dobras escuras que separam o preto do fundo
 *     smoke:1,        // quantidade de fumaça
 *     quality:1 });   // 0.5 a 1
 *   if (fx) fx.warm(renderer);   // opcional, evita engasgo no 1o golpe
 *
 * 2) Todo frame, depois de atualizar lutadores e câmera (reaproveite o
 *    mesmo objeto para não alocar):
 *   var ok = !!fx && fx.update(dt, {
 *     x,y,z, face:1|-1,             // pés do Exel, eixo da luta = X, Y = cima
 *     foeX,foeY,foeZ, foeH,         // pés e altura do oponente
 *     joints:{handL,handR,footL,footR,chest,head}, // Vector3 MUNDO, opcional
 *     state:'idle',                 // idle walk walkback run jump block hit
 *                                   // hitLarge ko koForward stunned
 *     move:null,                    // light med heavy low air kick hands
 *                                   // scythe arm grab entrance
 *                                   // shadowReaper pureDarkness
 *     phase:'cine',                 // só ultimates: dash | cine | recover
 *     u:0,                          // 0..1 do golpe (ou da fase do ultimate)
 *     connected:true,               // false = errou (agarrão e hands)
 *     proj:null,                    // {kind:'heavy'|'scythe',x,y,z,face,alpha}
 *                                   // posição REAL do projétil do jogo
 *     dash:-1, dashDir:1,           // 0..1 durante o dash, senão -1
 *     chains:-1,                    // segundos desde que a corrente saiu
 *     arenaX:0, arenaHalf:5,        // centro e meia largura da arena
 *     hidden:false });              // true = Exel invisível
 *
 * 3) Em cada instante REAL de dano:
 *   fx.impact('heavy', x, y, z);          // mesmo nome do move
 *   fx.impact('shadowReaper', x, y, z, true); // true = golpe final
 *
 * 4) fx.clear() no fim do round/luta e ao pular a entrada;
 *    fx.dispose() ao sair da luta.
 *
 * 5) FAIL-SAFE: createLayer devolve null e update devolve false se algo
 *    falhar. Use o efeito antigo sempre que ok for false.
 *    Com ok === true, desligue só os efeitos antigos DUPLICADOS. MANTENHA:
 *    o interior 100% escuro do agarrão, a silhueta preta do Pure Darkness,
 *    o movimento dos corpos, clipes, áudio e voz.
 *
 * 6) motion é opcional e só para as poses de fallback (nunca por cima dos
 *    clipes Mixamo): EXEL_EFFECTS.motion(mem,state,time,dt,pose), com
 *    mem = {} guardado por lutador e pose já amostrada por sampleKeys.
 *
 * Custo máximo: 4 draw calls (formas, fitas, fumaça, correntes), 1 textura
 * 128x128 gerada em código, 132 fumaças, 26 fitas, tudo em buffers fixos.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
var GUARD_X = { hipsY: -0.08, hipsYaw: 0.16, armPL: 0.62, armPR: 0.48, foreL: 1.18, foreR: 1.38, abdL: -0.24, abdR: -0.28, armYawL: 0.16, armYawR: -0.16, thighL: 0.38, thighR: -0.30, kneeL: 0.40, kneeR: 0.28, toeL: 0.05, toeR: 0.22, spinePitch: 0.04, spineYaw: 0.24, headPitch: -0.03 };
var EXEL_FREE_POSE = { hipsY: -0.01, hipsYaw: 0.03, spinePitch: 0.01, spineYaw: 0.02, headPitch: 0.03,
  thighL: 0.10, thighR: -0.08, kneeL: 0.12, kneeR: 0.10, toeR: 0.08,
  armPL: 0.02, foreL: 0.12, abdL: 0.42, armYawL: 0.04,
  armPR: 0.02, foreR: 0.12, abdR: 0.42, armYawR: -0.04 };
var EXEL_MOVEMENT={height:1.80,hp:1000,speedMultiplier:1.0,color:0x4a4166,colorLight:0x9a8fc0,colorDash:0x000000,weapon:null,dash:{distance:1.55,duration:0.19,visual:'fumaca negra e sombras totalmente pretas, sem roxo, sem assobio'},grab:{label:'portal de escuridao',duration:3.7,damageTotal:60,damageSteps:[{dmg:20},{dmg:20},{dmg:20}],visual:'toca no oponente, portal totalmente negro abre no chao e os dois caem nele; dentro 100% escuro, feixes totalmente pretos de todas as direcoes atacando o oponente caindo no buraco de escuridao visivel do comeco ao fim, Exel parado em pose normal de maos livres; portal abre no ceu, os dois caem de volta e o oponente cai com a animacao de nocaute dele',clip:null},passive:{name:'Black Chains',firstAt:8,cooldown:12,range:3.4,chainsSeconds:0.95,holdSeconds:0.9,visual:'correntes negras bem feitas saem do chao e prendem o oponente, diferentes das correntes dos outros personagens; nome em ingles ainda nao fechado com Pedro, registro interno'},entrance:{duration:6.15,voiceAt:3.55,riseStart:0.35,riseDur:2.0,startY:-1.85,freePoseUntil:4.85,portalHidesAt:5.05,tentaclesHideAt:5.25,visual:'portal totalmente negro no chao, sobe devagar de dentro da escuridao em pose normal de maos livres, tentaculos de sombra nas costas se movendo, fumaca negra ao redor, assume a guarda',clip:null},clips:{idle:'idle',walk:'walk',walkback:'walkback',run:'run',jump:'jump',block:'block',hit:'hit',hitLarge:'hitLarge',ko:'ko',koForward:'koForward',atkLight:'atkLight',atkMed:'atkMed',kick:'kick',atkLow:'atkLow',atkAir:'atkAir',looking:'looking',grabThrown:'grabThrown',grabCalypsusVictim:'grabCalypsusVictim',stunned:'stunned',grab:'grab',atkHeavy:'atkHeavy',hands:'hands',arm:'arm',dodge:'dodge',bow:'bow',scythe:'scythe'}};
var EXEL_BASICS = {
  light: { label: 'soco curto com energia preta', dur: 0.30, a0: 0.36, a1: 0.62, reach: 1.02, push: 1.7, react: 0.18, lunge: 0.65, power: 0.58, h: 'mid', anchor: 'handL', trailW: 0.09,
    keys: expandKeys([[0, GUARD_X], [0.5, { armPL: 1.58, foreL: 0.04, abdL: 0.24, spineYaw: -0.30, hipsYaw: -0.16, thighL: 0.52, kneeL: 0.46, thighR: -0.40, kneeR: 0.30, hipsY: -0.10 }], [1, GUARD_X]]) },
  med: { label: 'palma que empurra', dur: 0.42, a0: 0.42, a1: 0.68, reach: 1.10, push: 4.2, react: 0.28, lunge: 0.85, power: 0.82, h: 'mid', anchor: 'handR', trailW: 0.11,
    keys: expandKeys([[0, GUARD_X], [0.34, { armPR: 0.18, foreR: 1.05, spineYaw: 0.38, hipsYaw: 0.20 }], [0.58, { armPR: 1.58, foreR: 0.03, abdR: 0.24, spineYaw: -0.34, hipsYaw: -0.30, spinePitch: 0.14, thighL: 0.56, kneeL: 0.50, thighR: -0.44, kneeR: 0.30, hipsY: -0.11 }], [1, GUARD_X]]) },
  heavy: { label: 'escuridão deforme lançada com uma mão', dur: 0.62, a0: 0.46, a1: 0.72, reach: 3.85, push: 5.4, react: 0.38, lunge: 0.55, power: 1.0, h: 'mid', anchor: 'handR', trailW: 0, spawnU: 0.54, shadowWave: true, // alcance de 7 passos à frente do Exel (Pedro): 7 × ~0,55 m; sem rastro/brilho colorido, massa de escuridão totalmente preta
    keys: expandKeys([[0, GUARD_X], [0.38, { armPR: -0.58, foreR: 0.52, armPL: 0.52, foreL: 1.05, spineYaw: 0.34, hipsYaw: 0.18, spinePitch: -0.08, hipsY: -0.06 }], [0.60, { armPR: 1.54, foreR: 0.04, abdR: 0.10, spineYaw: -0.30, hipsYaw: -0.16, spinePitch: 0.16, thighL: 0.58, kneeL: 0.52, thighR: -0.46, kneeR: 0.30, hipsY: -0.12 }], [1, GUARD_X]]) },
  low: { label: 'varredura', dur: 0.44, a0: 0.42, a1: 0.68, reach: 1.20, push: 2.8, react: 0.28, lunge: 0.5, power: 0.70, h: 'low', anchor: 'footR', trailW: 0.10,
    keys: expandKeys([[0, GUARD_X], [0.34, { hipsY: -0.30, thighL: 0.70, kneeL: 1.05, thighR: 0.55, kneeR: 0.80, spinePitch: 0.28 }], [0.58, { hipsY: -0.32, thighR: 1.08, kneeR: 0.10, toeR: 0.28, thighL: 0.80, kneeL: 1.10, hipsYaw: -0.34, spineYaw: -0.32, spinePitch: 0.34 }], [1, GUARD_X]]) },
  air: { label: 'aéreo descendo com palma', dur: 0.40, a0: 0.34, a1: 0.72, reach: 1.10, push: 3.4, react: 0.30, lunge: 0, power: 0.86, h: 'air', anchor: 'handR', trailW: 0.11,
    keys: expandKeys([[0, { thighR: 0.35, kneeR: 0.65, thighL: -0.20, kneeL: 0.45, armPL: 0.55, armPR: -0.55, foreL: 0.65, foreR: 0.45, spinePitch: -0.04 }], [0.54, { armPR: 1.15, foreR: 0.05, spinePitch: 0.34, thighR: 0.45, kneeR: 0.55, thighL: -0.30, kneeL: 0.50, hipsY: -0.03 }], [1, { thighR: 0.45, kneeR: 0.65, thighL: -0.20, kneeL: 0.48, spinePitch: 0.12 }]]) },
  kick: { label: 'chute alto elegante', dur: 0.46, a0: 0.44, a1: 0.68, reach: 1.28, push: 3.8, react: 0.30, lunge: 0.6, power: 0.82, h: 'mid', anchor: 'footR', trailW: 0.105,
    keys: expandKeys([[0, GUARD_X], [0.36, { thighR: 0.60, kneeR: 1.25, hipsYaw: 0.24, spineYaw: 0.22, armPL: 0.48, armPR: 0.42, spinePitch: -0.04 }], [0.58, { thighR: 1.48, kneeR: 0.08, toeR: 0.30, hipsYaw: -0.38, spineYaw: -0.30, spinePitch: -0.14, headPitch: -0.06, armPL: 0.62, armPR: -0.34, hipsY: -0.02 }], [1, GUARD_X]]) }
};
EXEL_BASICS.light.dmg=30;EXEL_BASICS.med.dmg=55;EXEL_BASICS.heavy.dmg=90;EXEL_BASICS.kick.dmg=50;EXEL_BASICS.low.dmg=45;EXEL_BASICS.air.dmg=65;
var EXEL_SPECIALS = {
  hands: { label: 'Hands of the Underworld', type: 'shadowHands', dur: 1.15, a0: 0.34, a1: 0.82, spawnU: 0.34, cd: 0.7, push: 2.4, react: 0.45, power: 0.95, reach: 3.45, anchor: 'handR', trailW: 0, // sem rastro colorido: especial totalmente preto
    keys: expandKeys([[0, GUARD_X], [0.34, { armPL: 0.45, armPR: 0.45, foreL: 1.55, foreR: 1.55, abdL: -0.38, abdR: -0.38, spinePitch: 0.16, headPitch: 0.08, hipsY: -0.12, thighL: 0.48, kneeL: 0.52, thighR: -0.38, kneeR: 0.34 }], [0.58, { armPL: 1.05, armPR: 1.05, foreL: 0.35, foreR: 0.35, abdL: 0.52, abdR: 0.52, spinePitch: -0.04, headPitch: -0.08, hipsY: -0.07 }], [0.82, { armPL: 0.95, armPR: 0.95, foreL: 0.55, foreR: 0.55, abdL: 0.35, abdR: 0.35, spinePitch: 0.02 }], [1, GUARD_X]]) },
  scythe: { label: 'Shadow Scythe', type: 'shadowScythe', dur: 0.68, a0: 0.42, a1: 0.72, spawnU: 0.52, cd: 0.6, push: 7.6, react: 0.48, power: 1.0, reach: 1.55, anchor: 'handR', trailW: 0, // sem rastro/brilho colorido: só escuridão preta nas mãos
    keys: expandKeys([[0, GUARD_X], [0.36, { armPL: -0.75, armPR: -0.95, foreL: 0.42, foreR: 0.38, spineYaw: 0.48, hipsYaw: 0.24, spinePitch: -0.10, headPitch: -0.08, hipsY: -0.07 }], [0.60, { armPL: 1.25, armPR: 1.42, foreL: 0.12, foreR: 0.08, spineYaw: -0.52, hipsYaw: -0.30, spinePitch: 0.22, thighL: 0.62, kneeL: 0.54, thighR: -0.50, kneeR: 0.32, hipsY: -0.13 }], [1, GUARD_X]]) },
  arm: { label: 'Arm of Darkness', type: 'shadowArm', dur: 1.25, a0: 0.34, a1: 0.86, spawnU: 0.34, cd: 0.8, push: 3.2, react: 0.50, power: 1.0, reach: 3.30, anchor: 'handR', trailW: 0, // sem rastro/brilho colorido: só a coluna preta
    // pose: ergue a mão pro céu chamando as trevas, segura
    // enquanto a coluna se junta e desce, e corta a mão pra
    // baixo no impacto, ordenando a batida no chão
    keys: expandKeys([[0, GUARD_X], [0.26, { armPR: -2.28, foreR: 0.16, abdR: 0.10, armPL: 0.45, foreL: 1.10, spineYaw: 0.22, hipsYaw: 0.10, spinePitch: -0.17, headPitch: -0.14, hipsY: 0.02, thighL: 0.34, kneeL: 0.36, thighR: -0.26, kneeR: 0.24 }], [0.56, { armPR: -2.38, foreR: 0.12, abdR: 0.12, armPL: 0.50, foreL: 1.18, spineYaw: 0.26, hipsYaw: 0.12, spinePitch: -0.20, headPitch: -0.16, hipsY: 0.03, thighL: 0.36, kneeL: 0.38, thighR: -0.28, kneeR: 0.26 }], [0.76, { armPR: 0.95, foreR: 0.08, abdR: 0.06, armPL: 0.30, foreL: 0.55, spineYaw: -0.30, hipsYaw: -0.16, spinePitch: 0.34, headPitch: 0.18, hipsY: -0.16, thighL: 0.62, kneeL: 0.56, thighR: -0.50, kneeR: 0.32 }], [0.88, { armPR: 0.80, foreR: 0.22, spineYaw: -0.22, spinePitch: 0.28, headPitch: 0.14, hipsY: -0.13 }], [1, GUARD_X]]) }
};
EXEL_SPECIALS.hands.dmg=105;EXEL_SPECIALS.scythe.dmg=125;EXEL_SPECIALS.arm.dmg=115;
var EXEL_ULTIMATE_REAPER = {
  id: 'shadowReaper', label: 'Shadow Reaper',
  dashDur: 0.55, cineDur: 2.3, recoverDur: 0.9, cd: 6,
  dashSpeed: 0, reach: 6.8, power: 1.0, anchor: 'handR', trailW: 0,
  dashKeys: expandKeys([[0, GUARD_X], [0.55, { armPR: -2.28, foreR: 0.16, abdR: 0.10, armPL: 0.45, foreL: 1.10, spineYaw: 0.22, hipsYaw: 0.10, spinePitch: -0.17, headPitch: -0.14, hipsY: 0.02 }], [1, GUARD_X]]),
  cineKeys: expandKeys([[0, { armPR: -2.28, foreR: 0.16, abdR: 0.10, armPL: 0.45, foreL: 1.10, spineYaw: 0.22, hipsYaw: 0.10, spinePitch: -0.17, headPitch: -0.14, hipsY: 0.02 }], [0.62, { armPR: -2.38, foreR: 0.12, abdR: 0.12, armPL: 0.50, foreL: 1.18, spineYaw: 0.26, hipsYaw: 0.12, spinePitch: -0.20, headPitch: -0.16, hipsY: 0.03 }], [0.76, { armPR: 0.95, foreR: 0.08, abdR: 0.06, armPL: 0.30, foreL: 0.55, spineYaw: -0.30, hipsYaw: -0.16, spinePitch: 0.34, headPitch: 0.18, hipsY: -0.16 }], [1, GUARD_X]]),
  recoverKeys: expandKeys([[0, GUARD_X], [1, GUARD_X]])
};
EXEL_ULTIMATE_REAPER.dmg=260;
var EXEL_ULTIMATE_PURE = {
  id: 'pureDarkness', label: 'Pure Darkness',
  dashDur: 0.01, cineDur: 3.1, recoverDur: 0.8, cd: 8,
  dashSpeed: 0, reach: 0, power: 1.0, anchor: 'handR', trailW: 0,
  dashKeys: expandKeys([[0, GUARD_X], [1, GUARD_X]]),
  cineKeys: expandKeys([[0, GUARD_X], [0.5, { armPL: 1.25, armPR: 1.42, foreL: 0.12, foreR: 0.08, spineYaw: -0.50, spinePitch: 0.20 }], [1, GUARD_X]]),
  recoverKeys: expandKeys([[0, GUARD_X], [1, GUARD_X]])
};
EXEL_ULTIMATE_PURE.dmg=299;
var EXEL_GRAB_KEYS = expandKeys([
  [0, GUARD_X],
  [0.07, { armPR: 1.52, foreR: 0.05, abdR: -0.08, armPL: 0.45, foreL: 1.25, spinePitch: 0.20, spineYaw: -0.22, thighL: 0.60, kneeL: 0.50, thighR: -0.48, kneeR: 0.34, hipsY: -0.11 }], // toca no oponente
  [0.16, { armPR: 0.55, foreR: 0.85, armPL: 0.40, foreL: 1.05, spinePitch: 0.08, headPitch: 0.14, thighL: 0.38, kneeL: 0.42, thighR: -0.30, kneeR: 0.28, hipsY: -0.08 }], // afundando no portal
  [0.26, EXEL_FREE_POSE], // na escuridão: parado em pose normal, mãos livres ao lado do corpo, enquanto os feixes pretos atacam
  [0.70, EXEL_FREE_POSE],
  [0.80, { armPL: -0.55, foreL: 0.40, abdL: 0.38, armPR: -0.55, foreR: 0.40, abdR: 0.38, spinePitch: -0.08, headPitch: -0.10, thighL: 0.42, kneeL: 0.58, thighR: -0.26, kneeR: 0.40, hipsY: -0.05 }], // caindo do céu
  [0.90, { armPL: 0.55, foreL: 0.85, armPR: 0.45, foreR: 0.95, spinePitch: 0.26, headPitch: 0.08, thighL: 0.68, kneeL: 0.92, thighR: 0.42, kneeR: 0.72, hipsY: -0.24 }], // pouso elegante agachado
  [1, GUARD_X]
]);
var EXEL_GRAB_WHIFF_KEYS = expandKeys([
  [0, GUARD_X],
  [0.30, { armPR: 1.52, foreR: 0.05, abdR: -0.08, armPL: 0.45, foreL: 1.25, spinePitch: 0.28, spineYaw: -0.24, thighL: 0.68, kneeL: 0.54, thighR: -0.52, kneeR: 0.36, hipsY: -0.12 }],
  [0.58, { armPR: 0.70, foreR: 0.35, spinePitch: 0.38, headPitch: 0.16, thighL: 0.72, kneeL: 0.62, thighR: -0.42, kneeR: 0.40, hipsY: -0.16 }],
  [1, GUARD_X]
]);
var EXEL_EFFECTS={
 basics:{visual:'energia preta de escuridao/fumaca negra nas maos e pes, rastro de fumaca negra legivel sem cor, impacto de escuridao proporcional ao peso; pesado e massa deforme de escuridao lancada com uma mao, elaborada e poderosa, viajando ate 7 passos a frente dele'},
 dash:{visual:'fumaca negra e sombras totalmente pretas fluindo para tras, sem roxo, sem contorno claro, sem assobio'},
 grab:{visual:'portal totalmente negro no chao, os dois caem no buraco de escuridao, dentro 100% escuro com feixes totalmente pretos de todas as direcoes, oponente visivel caindo do comeco ao fim, Exel em pose normal de maos livres, portal no ceu e queda de volta com nocaute'},
 entrance:{visual:'portal totalmente negro no chao, ele sobe devagar de dentro da escuridao em pose normal de maos livres, tentaculos de sombra nas costas se movendo de forma nojenta, fumaca negra subindo ao redor, guarda assumida no fim'},
 handsOfTheUnderworld:{visual:'portal negro abaixo do oponente, tentaculos literais de sombra com fios pretos grossos saindo do portal e enrolando o corpo todo dele, apertando e derrubando, alta qualidade, tudo totalmente preto'},
 shadowScythe:{visual:'Antares totalmente de escuridao/fumaca negra lancado com as maos, meia-lua preta viajando a arena e jogando o oponente bem longe; sem foice nenhuma, sem linha girando'},
 armOfDarkness:{visual:'ele ergue a mao pro ceu e uma coluna poderosa de escuridao totalmente preta desce sobre o oponente e o bate no chao quebrando o solo; nada sai do braco dele'},
 shadowReaper:{visual:'portais totalmente pretos se abrem por toda a arena e disparam varias rajadas de escuridao/fumaca negra convergindo no oponente, explosao final de escuridao; sem foice, sem linha girando, sem contorno claro nos portais'},
 pureDarkness:{visual:'silhueta 100% preta saindo de portais pretos de todos os lados atacando em sequencia rapida, rastros de fumaca negra, golpe final forte jogando longe; nenhuma outra cor'},
 blackChains:{visual:'correntes negras bem feitas de elos grossos de escuridao saindo do chao e prendendo o oponente, diferentes das correntes dos outros personagens'}
};
/* =====================================================================
 * CAMADA VISUAL
 * Tudo usa mistura NORMAL (nada aditivo, nada estoura). O preto é preto; o
 * 0x4a4166 aparece só em dois lugares: numa névoa larga e difusa ATRÁS da
 * massa preta e nas dobras internas da fumaça. Nunca na borda.
 * ===================================================================== */
var TAU=Math.PI*2;
var K_HAZE=0,K_PORTAL=1,K_MASS=2,K_MOON=3,K_CRACK=4,K_RING=5,K_COLUMN=6,K_ABYSS=7,K_BURST=8;
var MAX_HAZE=14,MAX_QUADS=46,MAX_STRIPS=26,SEG=14,MAX_PUFFS=132,MAX_TIMED=14,PS=16;
function clamp01(v){return v<0?0:v>1?1:v;}
function ss(a,b,v){v=clamp01((v-a)/(b-a));return v*v*(3-2*v);}
function mix(a,b,v){return a+(b-a)*v;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function warn(e){if(typeof console!=='undefined'&&console.warn)console.warn('[Exel FX] camada visual desligada:',e);}

// ruído que se repete sem emenda, gerado uma única vez
var noiseData=null;
function buildNoise(){
  if(noiseData)return noiseData;
  var N=128,seed=7331,out=new Uint8Array(N*N*4),i;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  function fbm(base,oct){
    var acc=new Float32Array(N*N),amp=1,lo=1e9,hi=-1e9,o,x,y,k;
    for(o=0;o<oct;o++){
      var P=base<<o,g=new Float32Array(P*P);
      for(k=0;k<g.length;k++)g[k]=rnd();
      for(y=0;y<N;y++){
        var fy=y/N*P,y0=fy|0,ty=fy-y0,y1=(y0+1)%P;ty=ty*ty*(3-2*ty);
        for(x=0;x<N;x++){
          var fx=x/N*P,x0=fx|0,tx=fx-x0,x1=(x0+1)%P;tx=tx*tx*(3-2*tx);
          var a=g[y0*P+x0],b=g[y0*P+x1],c=g[y1*P+x0],d=g[y1*P+x1];
          acc[y*N+x]+=amp*((a+(b-a)*tx)*(1-ty)+(c+(d-c)*tx)*ty);
        }
      }
      amp*=0.5;
    }
    for(k=0;k<acc.length;k++){if(acc[k]<lo)lo=acc[k];if(acc[k]>hi)hi=acc[k];}
    for(k=0;k<acc.length;k++)acc[k]=(acc[k]-lo)/((hi-lo)||1);
    return acc;
  }
  var A=fbm(4,4),B=fbm(8,3);
  for(i=0;i<N*N;i++){out[i*4]=A[i]*255;out[i*4+1]=B[i]*255;out[i*4+2]=0;out[i*4+3]=255;}
  noiseData=out;
  return out;
}

var GL_HEAD='uniform sampler2D uN;uniform float uA;uniform float uB;uniform float uFold;const vec3 H=vec3(.290,.255,.400);varying vec4 vD;';
var VS_QUAD='attribute vec4 aD;varying vec4 vD;varying vec2 vP;void main(){vP=uv*2.-1.;vD=aD;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
var VS_STRIP='attribute vec4 aD;varying vec4 vD;void main(){vD=aD;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// vD: x alfa, y semente, z tipo, w progresso
var FS_SHAPE=GL_HEAD+[
'varying vec2 vP;',
'void main(){',
' vec2 p=vP;float k=vD.z;float r=length(p);float a=0.;float f=0.;float n=0.;',
' if(k<.5){a=max(0.,1.-r);a=a*a*(3.-2.*a);gl_FragColor=vec4(H,a*vD.x);return;}',
' float an=atan(p.y,p.x)*.15915494;',
' if(k<1.5){', // portal: miolo preto absoluto, borda de fumaça girando
'  n=texture2D(uN,vec2(an*2.+r*.55-uA*2.,r*.6-uB+vD.y)).r;',
'  float e=.68+(n-.5)*.46;',
'  a=(1.-smoothstep(e-.10,e+.16,r))*(1.-smoothstep(.84,1.,r));',
'  f=smoothstep(.34,.62,r)*smoothstep(.52,.82,n)*.55;',
' }else if(k<2.5){', // massa deforme viva
'  vec2 m=vec2(p.x<0.?p.x*.74:p.x*1.12,p.y);float mr=length(m);',
'  n=texture2D(uN,vec2(an*3.+vD.y+mr*.4,mr*.5-uA*4.)).r;',
'  float g=texture2D(uN,p*.42+vec2(uA*2.,vD.y)).g;',
'  float e=.50+(n-.5)*.85;',
'  a=(1.-smoothstep(e,e+.16,mr))*(1.-smoothstep(.86,1.,r));',
'  f=smoothstep(.5,.85,g)*(1.-smoothstep(.1,.6,mr))*.6;',
' }else if(k<3.5){', // meia-lua densa com fumaça se soltando para trás
'  n=texture2D(uN,vec2(p.x*.55+uA*4.,p.y*.7+vD.y)).r;',
'  float d1=length(p-vec2(-.15,0.))-.80;float d2=length(p-vec2(-.52,0.))-.80;',
'  float d=max(d1,-d2);',
'  float bd=1.-smoothstep(-.02,.06,d+(n-.5)*.16);',
'  float ws=smoothstep(.5,.8,n)*(1.-smoothstep(0.,.5,d))*(1.-smoothstep(.1,.5,p.x))*.75;',
'  a=max(bd,ws)*(1.-smoothstep(.86,1.,abs(p.x)))*(1.-smoothstep(.86,1.,abs(p.y)));',
'  f=bd*smoothstep(.5,.85,n)*.5;',
' }else if(k<4.5){', // rachaduras negras no solo
'  n=texture2D(uN,p*.6+vec2(vD.y)).r;float q=max(vD.w,.01);',
'  float sg=abs(fract(an*9.+(n-.5)*1.3+vD.y)-.5)*2.;',
'  float w=.26*max(0.,1.-r/q);',
'  a=(1.-smoothstep(w*.5,w+.02,sg))*(1.-step(q,r));',
'  a=max(a,(1.-smoothstep(.10,.24,r+(n-.5)*.22))*min(1.,q*2.));',
' }else if(k<5.5){', // onda de fumaça
'  n=texture2D(uN,vec2(an*3.+vD.y,r*.5-uA)).r;',
'  float w=.24*(1.-.55*vD.w);',
'  a=(1.-smoothstep(w*.35,w,abs(r-(.15+.68*vD.w))+(n-.5)*.22))*(1.-smoothstep(.88,1.,r));',
' }else if(k<6.5){', // coluna descendo
'  n=texture2D(uN,vec2(p.x*.4+vD.y,p.y*.8+uA*12.)).r;float x=abs(p.x);',
'  float e=.56+(n-.5)*.62;',
'  a=(1.-smoothstep(e-.06,e+.18,x))*(1.-smoothstep(.86,1.,x))*(1.-smoothstep(.78,1.,p.y))*smoothstep(-1.,-.93,p.y);',
'  f=smoothstep(.55,.85,n)*(1.-x)*.5;',
' }else if(k<7.5){', // interior do abismo: centro um pouco menos preto para os corpos lerem
'  n=texture2D(uN,vec2(an*3.+r*.7-uA,r*.5-uA*3.)).r;',
'  a=1.-smoothstep(.82,1.,r);',
'  f=(.30+.9*smoothstep(.3,.8,n))*(1.-smoothstep(.05,.8,r));',
' }else{', // estouro de escuridão em lascas
'  float sp=texture2D(uN,vec2(an*3.+vD.y,.37+vD.y)).g;',
'  float e=(.28+.72*smoothstep(.42,.78,sp))*(.45+.55*vD.w);',
'  n=texture2D(uN,p*.4+vec2(vD.y)).r;',
'  a=(1.-smoothstep(e-.10,e,r))*(1.-smoothstep(1.05-vD.w,1.30-vD.w,n));',
' }',
' gl_FragColor=vec4(H*f*uFold,clamp(a,0.,1.)*vD.x);',
'}'].join('\n');
// vD: x alfa, y semente, w erosão
var FS_PUFF=GL_HEAD+[
'varying vec2 vP;',
'void main(){',
' float b=max(0.,1.-dot(vP,vP));',
' float n=texture2D(uN,vP*.28+vec2(vD.y,vD.y*.73)).r;',
' float a=smoothstep(vD.w,vD.w+.40,b*(.45+1.1*n));',
' gl_FragColor=vec4(H*(smoothstep(.55,.9,n)*b*.45*uFold),a*vD.x);',
'}'].join('\n');
// vD: x lado -1..1, y comprimento 0..1, z alfa, w semente (+1 = esfumaçado)
var FS_STRIP=GL_HEAD+[
'void main(){',
' float rg=step(1.,vD.w);float sd=fract(vD.w);float w=abs(vD.x);',
' float n=texture2D(uN,vec2(vD.y*1.1-uA*4.+sd,vD.x*.22+sd)).r;',
' float e=mix(.80,.55,rg)+(n-.5)*mix(.18,.80,rg);',
' float a=(1.-smoothstep(e,e+mix(.16,.34,rg),w))*(1.-smoothstep(.93,1.,w));',
' float f=max(0.,1.-abs(vD.x-.22)*2.4)*(.35+.65*n)*mix(.75,.40,rg);',
' gl_FragColor=vec4(H*f*uFold,a*vD.z);',
'}'].join('\n');
var VS_CHAIN=[
'attribute vec2 aC;uniform vec3 uF;uniform float uG;uniform float uT;varying float vS;varying float vY;',
'vec3 curva(float s,float c){',
' float dr=(c>.5&&c<1.5)?-1.:1.;',
' float q=clamp(s/.75,0.,1.);float w=max(s-.75,0.);',
' float R=mix(.95,.37-.05*uT,q);float an=c*2.0944+.5+dr*(w/.37+q*.3);',
' return vec3(cos(an)*R,min(s,0.)+q*(.42+c*.26)+w*.2,sin(an)*R);',
'}',
'void main(){',
' float s=aC.y-(1.-uG)*2.35;',
' vec3 c=curva(s,aC.x);vec3 t=normalize(curva(s+.05,aC.x)-curva(s-.05,aC.x));',
' vec3 rf=normalize(vec3(c.x,0.,c.z));vec3 n=normalize(rf-t*dot(rf,t));vec3 b=cross(t,n);',
' vec3 w=uF+c+t*position.x+b*position.y+n*position.z;',
' vec3 N=t*normal.x+b*normal.y+n*normal.z;',
' vS=pow(max(dot(N,normalize(vec3(.25,.8,.55))),0.),3.);vY=w.y-uF.y;',
' gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);',
'}'].join('\n');
var FS_CHAIN='uniform float uFold;varying float vS;varying float vY;void main(){if(vY<0.)discard;gl_FragColor=vec4(vec3(.290,.255,.400)*(.05+.85*vS)*uFold,1.);}';

function setAttr(g,n,a){if(g.setAttribute)g.setAttribute(n,a);else g.addAttribute(n,a);}
function dynAttr(T,count,size){
  var a=new T.BufferAttribute(new Float32Array(count*size),size);
  if(a.setUsage)a.setUsage(35048);else a.dynamic=true;
  return a;
}
function makeMat(T,vs,fs,uni,solid){
  return new T.ShaderMaterial({uniforms:uni,vertexShader:vs,fragmentShader:fs,transparent:!solid,depthWrite:!!solid,depthTest:true,side:T.DoubleSide,blending:T.NormalBlending});
}
function makeMesh(T,g,mat,order){
  var m=new T.Mesh(g,mat);
  m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false;m.renderOrder=order;
  m.castShadow=false;m.receiveShadow=false;
  return m;
}
function makeQuads(T,max,mat,order){
  var g=new T.BufferGeometry(),pos=dynAttr(T,max*4,3),dat=dynAttr(T,max*4,4);
  var uv=new Float32Array(max*8),ix=new Uint16Array(max*6),i,o,v;
  for(i=0;i<max;i++){
    o=i*8;uv[o]=0;uv[o+1]=0;uv[o+2]=1;uv[o+3]=0;uv[o+4]=1;uv[o+5]=1;uv[o+6]=0;uv[o+7]=1;
    o=i*6;v=i*4;ix[o]=v;ix[o+1]=v+1;ix[o+2]=v+2;ix[o+3]=v;ix[o+4]=v+2;ix[o+5]=v+3;
  }
  setAttr(g,'position',pos);setAttr(g,'uv',new T.BufferAttribute(uv,2));setAttr(g,'aD',dat);
  g.setIndex(new T.BufferAttribute(ix,1));
  return{mesh:makeMesh(T,g,mat,order),geo:g,pos:pos,dat:dat,p:pos.array,d:dat.array};
}
function makeStrips(T,max,mat,order){
  var per=(SEG+1)*2,g=new T.BufferGeometry(),pos=dynAttr(T,max*per,3),dat=dynAttr(T,max*per,4);
  var ix=new Uint16Array(max*SEG*6),o=0,i,k,v;
  for(i=0;i<max;i++)for(k=0;k<SEG;k++){
    v=i*per+k*2;ix[o++]=v;ix[o++]=v+1;ix[o++]=v+3;ix[o++]=v;ix[o++]=v+3;ix[o++]=v+2;
  }
  setAttr(g,'position',pos);setAttr(g,'aD',dat);g.setIndex(new T.BufferAttribute(ix,1));
  return{mesh:makeMesh(T,g,mat,order),geo:g,pos:pos,dat:dat,p:pos.array,d:dat.array};
}
// 3 correntes x 14 elos grossos, uma geometria só, animada no vertex shader
function makeChains(T,mat){
  var CH=3,LK=14,NA=9,NB=4,LEN=0.10,WID=0.060,RAD=0.024;
  var count=CH*LK*NA*NB,p=new Float32Array(count*3),nr=new Float32Array(count*3),c=new Float32Array(count*2);
  var ix=new Uint16Array(CH*LK*NA*NB*6),v=0,q=0,i,j,a,b;
  for(i=0;i<CH;i++)for(j=0;j<LK;j++){
    var base=v;
    for(a=0;a<NA;a++)for(b=0;b<NB;b++){
      var A=a/NA*TAU,B=b/NB*TAU+0.785,ox=Math.cos(A)*WID,oy=Math.sin(A)*LEN,l=Math.sqrt(ox*ox+oy*oy)||1;
      ox/=l;oy/=l;
      var cb=Math.cos(B),sb=Math.sin(B),x=Math.cos(A)*LEN+ox*cb*RAD,y=Math.sin(A)*WID+oy*cb*RAD,z=sb*RAD,ny=oy*cb,nz=sb,t;
      if(j%2){t=y;y=z;z=t;t=ny;ny=nz;nz=t;}
      p[v*3]=x;p[v*3+1]=y;p[v*3+2]=z;nr[v*3]=ox*cb;nr[v*3+1]=ny;nr[v*3+2]=nz;
      c[v*2]=i;c[v*2+1]=0.10+j*0.155;v++;
    }
    for(a=0;a<NA;a++)for(b=0;b<NB;b++){
      var a1=(a+1)%NA,b1=(b+1)%NB,v0=base+a*NB+b,v1=base+a1*NB+b,v2=base+a1*NB+b1,v3=base+a*NB+b1;
      ix[q++]=v0;ix[q++]=v1;ix[q++]=v2;ix[q++]=v0;ix[q++]=v2;ix[q++]=v3;
    }
  }
  var g=new T.BufferGeometry();
  setAttr(g,'position',new T.BufferAttribute(p,3));setAttr(g,'normal',new T.BufferAttribute(nr,3));setAttr(g,'aC',new T.BufferAttribute(c,2));
  g.setIndex(new T.BufferAttribute(ix,1));
  return{mesh:makeMesh(T,g,mat,0),geo:g};
}
function writeQuad(b,i,x,y,z,ux,uy,uz,vx,vy,vz,d0,d1,d2,d3){
  var p=b.p,d=b.d,o=i*12,q=i*16,k;
  p[o]=x-ux-vx;p[o+1]=y-uy-vy;p[o+2]=z-uz-vz;
  p[o+3]=x+ux-vx;p[o+4]=y+uy-vy;p[o+5]=z+uz-vz;
  p[o+6]=x+ux+vx;p[o+7]=y+uy+vy;p[o+8]=z+uz+vz;
  p[o+9]=x-ux+vx;p[o+10]=y-uy+vy;p[o+11]=z-uz+vz;
  for(k=0;k<16;k+=4){d[q+k]=d0;d[q+k+1]=d1;d[q+k+2]=d2;d[q+k+3]=d3;}
}
function flush(b,indices){
  b.mesh.visible=indices>0;
  if(!indices)return;
  b.geo.setDrawRange(0,indices);b.pos.needsUpdate=true;b.dat.needsUpdate=true;
}

// impacto proporcional ao peso: tamanho, fumaças, onda no chão, rachadura
var IMPACTS={
  light:[0.34,5,0,0],med:[0.48,8,0,0],heavy:[0.90,16,1.2,0],low:[0.42,8,0.8,0],air:[0.54,9,0,0],kick:[0.54,9,0,0],
  hands:[0.62,10,1.2,0],scythe:[1.00,18,1.4,0],arm:[0.90,12,0,0],shadowReaper:[0.52,6,0,0],pureDarkness:[0.56,7,0,0],grab:[0.44,5,0,0]
};
// Shadow Reaper: x relativo à meia arena, altura, recuo, tamanho
var REAPER_PORTALS=[[-0.92,1.35,0.5,0.66],[0.92,1.30,0.5,0.66],[-0.58,2.50,0.9,0.72],[0.58,2.45,0.9,0.72],[-0.20,3.15,1.1,0.62],[0.22,3.10,1.1,0.62]];
var PURE_PORTALS=[[-1.95,1.05],[1.95,1.05],[-1.30,2.35],[1.30,2.35]];
var BACK_TENTACLES=[3.49,2.93,2.41,1.95,1.19,0.73,0.21,-0.35];
var RX=new Float32Array(SEG+1),RY=new Float32Array(SEG+1),RZ=new Float32Array(SEG+1),RW=new Float32Array(SEG+1);

function buildLayer(T,opts){
  var scene=opts.scene,camera=opts.camera;
  var cfg={quality:num(opts.quality,1),readability:num(opts.readability,1),smoke:num(opts.smoke,1),groundY:num(opts.groundY,0)};
  var tex=new T.DataTexture(buildNoise(),128,128,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
  var U={uN:{value:tex},uA:{value:0},uB:{value:0},uFold:{value:0.42*cfg.readability}};
  var UC={uF:{value:new T.Vector3()},uG:{value:0},uT:{value:0},uFold:U.uFold};
  var mats=[makeMat(T,VS_QUAD,FS_SHAPE,U),makeMat(T,VS_STRIP,FS_STRIP,U),makeMat(T,VS_QUAD,FS_PUFF,U),makeMat(T,VS_CHAIN,FS_CHAIN,UC,true)];
  var quads=makeQuads(T,MAX_QUADS,mats[0],20),strips=makeStrips(T,MAX_STRIPS,mats[1],21),smoke=makeQuads(T,MAX_PUFFS,mats[2],22),chains=makeChains(T,mats[3]);
  var group=new T.Group();
  group.name='ExelFX';group.matrixAutoUpdate=false;
  group.add(quads.mesh);group.add(strips.mesh);group.add(smoke.mesh);group.add(chains.mesh);
  scene.add(group);

  var dead=false,disposed=false,sd=9176,time=0,slow=0.0167,q=cfg.quality,acc=0;
  var hN=0,qN=MAX_HAZE,sN=0,pc=0,i;
  var P=new Float32Array(MAX_PUFFS*PS),timedPool=[];
  for(i=0;i<MAX_TIMED;i++)timedPool.push({life:0,max:1,k:0,x:0,y:0,z:0,flat:false,s0:0,s1:0,al:1,mode:0,asp:1,vx:0,seed:0,f:1});
  function newTrail(){return{x:new Float32Array(SEG+1),y:new Float32Array(SEG+1),z:new Float32Array(SEG+1),a:0,w:0.1,live:false,on:false,tx:0,ty:0,tz:0};}
  var limb=newTrail(),bodyTr=newTrail();
  var S=null,X=0,Y=0,Z=0,F=1,EX=0,EY=0,EZ=0,EH=1.8,G=0,HX=0,HY=0,cx=0,cu=0,pu=0,move=null,phase='',lastState='idle',lastX=0,lastY=0,first=true,dashA=0,dashOn=false,dashDir=1,chainPrev=-1;
  var rx=1,ry=0,rz=0,ux=0,uy=1,uz=0,bx=0,by=0,bz=1; // base da câmera
  var J={x:0,y:0,z:0};

  function rnd(){sd=(sd*16807)%2147483647;return sd/2147483647;}
  function rr(a,b){return a+(b-a)*rnd();}
  function many(rate,dt){acc+=rate*dt*cfg.smoke;var n=acc|0;acc-=n;return n>6?6:n;}
  function cross(a){return pu<a&&cu>=a;}

  /* ---- primitivas ---- */
  function shape(k,x,y,z,ax,ay,az,vx,vy,vz,al,seed,prog){
    var id;
    if(k===K_HAZE){if(hN>=MAX_HAZE)return;id=hN++;al*=cfg.readability;}
    else{if(qN>=MAX_QUADS)return;id=qN++;}
    writeQuad(quads,id,x,y,z,ax,ay,az,vx,vy,vz,al,seed,k,prog);
  }
  function bb(k,x,y,z,sx,sy,al,seed,prog,back){ // virado para a câmera
    shape(k,x-bx*back,y-by*back,z-bz*back,rx*sx,ry*sx,rz*sx,ux*sy,uy*sy,uz*sy,al,seed,prog);
  }
  function dr(k,x,y,z,f,sx,sy,al,seed,prog,back){ // direcional no plano da luta
    shape(k,x-bx*back,y-by*back,z-bz*back,f*sx,0,0,0,sy,0,al,seed,prog);
  }
  function gr(k,x,z,s,al,seed,prog){shape(k,x,G+0.025,z,s,0,0,0,0,-s,al,seed,prog);} // no chão
  function portalGround(x,z,size,open,seed){
    if(open<=0.01)return;
    gr(K_HAZE,x,z,size*1.45*open,0.36*open,seed,0);
    gr(K_PORTAL,x,z,size*open,1,seed,0);
  }
  function portalAir(x,y,z,size,open,seed,back){
    if(open<=0.01)return;
    var h=size*Math.sqrt(open);
    bb(K_HAZE,x,y,z,size*1.5*open,h*1.5,0.34*open,seed,0,back+0.05);
    bb(K_PORTAL,x,y,z,size*0.82*open,h,1,seed,0,back);
  }
  function timed(k,x,y,z,flat,s0,s1,life,al,mode,asp,vx){
    var t=null,best=1e9,n;
    for(n=0;n<MAX_TIMED;n++){if(timedPool[n].life<=0){t=timedPool[n];break;}if(timedPool[n].life<best){best=timedPool[n].life;t=timedPool[n];}}
    t.k=k;t.x=x;t.y=y;t.z=z;t.flat=flat;t.s0=s0;t.s1=s1;t.life=t.max=life;t.al=al;t.mode=mode||0;t.asp=asp||1;t.vx=vx||0;t.seed=rnd();t.f=F;
  }
  function puff(x,y,z,vx,vy,vz,life,s0,s1,al,st){
    if(q<1&&rnd()>q)return;
    var o=pc*PS;pc=(pc+1)%MAX_PUFFS;
    P[o]=x;P[o+1]=y;P[o+2]=z;P[o+3]=vx;P[o+4]=vy;P[o+5]=vz;P[o+6]=life;P[o+7]=life;P[o+8]=s0;P[o+9]=s1;
    P[o+10]=al;P[o+11]=rnd();P[o+12]=rnd()*TAU;P[o+13]=rr(-1.1,1.1);P[o+14]=st||1;P[o+15]=2.2;
  }
  function burst(x,y,z,n,sp,s0,s1,dir){
    n=Math.round(n*cfg.smoke);
    for(var k=0;k<n;k++){
      var a=rnd()*TAU,v=sp*rr(0.4,1);
      puff(x,y,z,Math.cos(a)*v+dir*sp*0.5,Math.sin(a)*v*0.8+0.3,rr(-0.3,0.3),rr(0.32,0.66),s0,s1*rr(0.7,1.1),0.92,1);
    }
  }
  function groundPuffs(x,z,rad,n,up){
    for(var k=0;k<n;k++){
      var a=rnd()*TAU,c=Math.cos(a),s=Math.sin(a);
      puff(x+c*rad,G+0.06,z+s*rad*0.6,c*0.35-s*0.5,up*rr(0.4,1),s*0.3+c*0.3,rr(0.6,1.15),0.10,rr(0.28,0.44),0.82,1);
    }
  }
  // fecha a fita que está em RX/RY/RZ/RW, sempre virada para a câmera
  function strip(a0,a1,seed,rough){
    if(sN>=MAX_STRIPS)return;
    var o=sN*(SEG+1)*2,p=strips.p,d=strips.d,nx=0,ny=1,nz=0,k;
    sN++;
    for(k=0;k<=SEG;k++){
      var k0=k>0?k-1:0,k1=k<SEG?k+1:SEG,tx=RX[k1]-RX[k0],ty=RY[k1]-RY[k0],tz=RZ[k1]-RZ[k0];
      var ax=ty*bz-tz*by,ay=tz*bx-tx*bz,az=tx*by-ty*bx,l=Math.sqrt(ax*ax+ay*ay+az*az);
      if(l>1e-5){nx=ax/l;ny=ay/l;nz=az/l;}
      var w=RW[k],v=k/SEG,al=mix(a0,a1,v),m=(o+k*2)*3,e=(o+k*2)*4;
      p[m]=RX[k]-nx*w;p[m+1]=RY[k]-ny*w;p[m+2]=RZ[k]-nz*w;
      p[m+3]=RX[k]+nx*w;p[m+4]=RY[k]+ny*w;p[m+5]=RZ[k]+nz*w;
      d[e]=-1;d[e+1]=v;d[e+2]=al;d[e+3]=seed+(rough?1:0);
      d[e+4]=1;d[e+5]=v;d[e+6]=al;d[e+7]=seed+(rough?1:0);
    }
  }
  // tentáculo orgânico: enrola a ponta e tem "caroços" andando por dentro
  function tentacle(x,y,z,ang,len,w,curl,ph,bias,al,seed,back){
    var a=ang,st=len/SEG,k,v;
    x-=bx*back;y-=by*back;z-=bz*back;
    for(k=0;k<=SEG;k++){
      v=k/SEG;RX[k]=x;RY[k]=y;RZ[k]=z;
      RW[k]=w*Math.pow(1-v,0.75)*(1+0.22*Math.sin(v*17-ph*1.6))+0.004;
      a+=0.36*curl*(0.25+v)*Math.sin(v*5.2-ph);
      x+=Math.cos(a)*st-bias*st;y+=Math.sin(a)*st;z+=Math.sin(ph*0.6+v*4)*st*0.3;
    }
    strip(al,al,seed,false);
  }
  // rajada que sai de A, atinge B e some
  function beam(ax,ay,az,ex,ey,ez,t,w,seed,bow){
    var h=ss(0,0.5,t),tl=ss(0.38,1,t),k;
    for(k=0;k<=SEG;k++){
      var v=k/SEG,d=mix(tl,h,v);
      RX[k]=mix(ax,ex,d);RY[k]=mix(ay,ey,d)+Math.sin(d*Math.PI)*bow;RZ[k]=mix(az,ez,d);
      RW[k]=w*(0.2+0.8*Math.sqrt(v))*(1-0.55*ss(0.86,1,v))*(1+0.18*Math.sin(v*13-time*22));
    }
    strip(0.35,1,seed,true);
  }
  function joint(name,e){
    var j=S.joints&&S.joints[name];
    if(j&&isFinite(j.x)&&isFinite(j.y)){J.x=j.x;J.y=j.y;J.z=num(j.z,Z);return J;}
    J.x=X;J.z=Z;
    if(name==='head')J.y=Y+1.66;
    else if(name==='chest')J.y=Y+1.25;
    else{
      var left=name.charAt(name.length-1)==='L';
      J.z=Z+(left?0.1:-0.1);
      if(name.charAt(0)==='f'){J.x=X+F*(0.12+0.72*e);J.y=Y+(move==='kick'?0.15+1.15*e:0.12);}
      else{J.x=X+F*(0.26+0.48*e);J.y=Y+1.2-(move==='air'?0.35*e:0);}
    }
    return J;
  }

  /* ---- rastros ---- */
  function trailStep(t,dt){
    var k,n,m;
    if(t.on&&!t.live){for(k=0;k<=SEG;k++){t.x[k]=t.tx;t.y[k]=t.ty;t.z[k]=t.tz;}t.live=true;t.a=0;}
    if(!t.live)return;
    n=Math.max(1,Math.min(3,Math.round(dt*60)));
    var ox=t.x[0],oy=t.y[0],oz=t.z[0];
    for(m=1;m<=n&&dt>0;m++){
      for(k=SEG;k>0;k--){t.x[k]=t.x[k-1];t.y[k]=t.y[k-1];t.z[k]=t.z[k-1];}
      t.x[0]=mix(ox,t.tx,m/n);t.y[0]=mix(oy,t.ty,m/n);t.z[0]=mix(oz,t.tz,m/n);
    }
    t.a+=((t.on?1:0)-t.a)*Math.min(1,dt*(t.on?26:9));
    if(!t.on&&t.a<0.03){t.live=false;return;}
    for(k=0;k<=SEG;k++){
      RX[k]=t.x[k];RY[k]=t.y[k];RZ[k]=t.z[k];
      RW[k]=t.w*Math.pow(1-k/SEG,0.7)*(k===0?0.6:1)+0.002;
    }
    strip(t.a,0.1*t.a,0.37,true);
  }

  /* ---- massa deforme do pesado ---- */
  function mass(x,y,z,f,size,al,dt,travel){
    var k;
    bb(K_HAZE,x,y,z,size*2.3,size*2.0,0.38*al,0.1,0,0.12);
    dr(K_MASS,x,y,z,f,size*(1.25+0.5*travel),size*1.1,al,0.13,0,0);
    dr(K_MASS,x-f*size*0.35*travel,y+Math.sin(time*19)*size*0.12,z,f,size*1.1,size*1.3,al,0.61,0,0.05);
    for(k=0;k<5;k++){
      tentacle(x,y,z,k/5*TAU+Math.sin(time*7+k*2.1)*0.6,size*(1.7+0.35*(k%3)),size*0.17,1.25,time*(8+k)+k*1.9,f*travel*0.75,al,0.12+k*0.16,-0.04);
    }
    for(k=many(travel?70:26,dt);k>0;k--)
      puff(x+rr(-0.6,0.6)*size,y+rr(-0.6,0.6)*size,z,-f*travel*rr(0.6,2.2)+rr(-0.4,0.4),rr(-0.3,0.7),0,rr(0.28,0.55),size*0.35,size*rr(0.6,1.0),0.9*al,travel?1.5:1);
  }
  /* ---- meia-lua do Shadow Scythe ---- */
  function moon(x,y,z,f,size,al,dt){
    var k,e,v,sy;
    bb(K_HAZE,x-f*size*0.2,y,z,size*1.7,size*1.75,0.40*al,0.2,0,0.12);
    dr(K_MOON,x-f*size*0.22,y,z,f,size*0.92,size*0.96,al*0.8,0.71,0,0.06);
    dr(K_MOON,x,y,z,f,size*0.80,size*1.08,al,0.27,0,0);
    for(e=0;e<2;e++){ // fumaça escorrendo das duas pontas
      sy=e?1:-1;
      for(k=0;k<=SEG;k++){
        v=k/SEG;
        RX[k]=x-f*size*(0.25+v*1.35);RY[k]=y+sy*size*(0.80-v*0.28)+Math.sin(v*7-time*16+e)*0.05*v;RZ[k]=z;
        RW[k]=size*0.13*(1-v)+0.003;
      }
      strip(al,0.05,0.3+e*0.4,true);
    }
    for(k=many(72,dt);k>0;k--){
      e=rr(-0.85,0.85);
      puff(x-f*size*(0.1+Math.abs(e)*0.3),y+e*size,z,-f*rr(0.8,2.6),rr(-0.2,0.5),0,rr(0.28,0.55),size*0.14,size*rr(0.28,0.46),0.9*al,1.6);
    }
  }

  /* ---- entrada ---- */
  function fxEntrance(u,dt){
    var E=EXEL_MOVEMENT.entrance,D=E.duration,t=u*D,k,a;
    var open=ss(0,0.42,t)*(1-ss(E.portalHidesAt-0.35,E.portalHidesAt,t));
    portalGround(X,Z,1.08,open,0.21);
    if(open>0.2)groundPuffs(X,Z,0.82*open,many(20,dt),0.75);
    if(t>E.riseStart&&t<E.riseStart+E.riseDur+0.3)for(k=many(12,dt);k>0;k--){
      a=rnd()<0.5?-1:1;
      puff(X+a*rr(0.20,0.36),Math.max(G+0.05,Y+rr(0.1,1.15)),Z,a*0.12,rr(0.35,0.8),0,rr(0.6,1.0),0.09,rr(0.24,0.36),0.75,1);
    }
    var amp=ss(0.6,1.9,t)*(1-ss(E.tentaclesHideAt-0.5,E.tentaclesHideAt,t));
    if(amp>0.02){
      joint('chest',0);
      var jx=J.x,jy=J.y,jz=J.z;
      for(k=0;k<BACK_TENTACLES.length;k++){
        a=BACK_TENTACLES[k];
        // fase irregular: avança, hesita e dá solavancos
        var ph=time*(1.5+0.21*k)+Math.sin(time*2.1+k*1.7)*1.3+k*2.3;
        tentacle(jx+Math.cos(a)*0.09,jy+Math.sin(a)*0.10,jz,a+Math.sin(time*0.9+k)*0.18,(0.98+0.09*((k*7)%5))*amp,0.060*(0.5+0.5*amp),1.15,ph,0,1,0.08+k*0.11,0.17);
      }
    }
    if(cross(E.riseStart/D))timed(K_RING,X,G,Z,true,1.5,1.5,0.8,0.8);
    if(cross(E.voiceAt/D)){timed(K_RING,X,G,Z,true,2.1,2.1,1.0,0.85);groundPuffs(X,Z,0.7,7,0.6);}
    if(cross(E.portalHidesAt/D)){timed(K_RING,X,G,Z,true,1.3,1.3,0.6,0.8);groundPuffs(X,Z,0.3,8,0.8);}
  }

  /* ---- básicos ---- */
  function fxBasic(name,m,u,dt){
    var e=ss(m.a0-0.16,m.a0,u)*(1-ss(m.a1,Math.min(1,m.a1+0.22),u)),k;
    joint(m.anchor,e);
    var x=J.x,y=J.y,z=J.z;
    if(name==='heavy'){
      var c=ss(0.14,0.50,u)*(1-ss(m.spawnU,m.spawnU+0.08,u));
      if(c>0.02)mass(x,y,z,F,0.12+0.24*c,c,dt,0);
      if(cross(m.spawnU))burst(x,y,z,7,1.6,0.12,0.36,F);
      if(!S.proj&&u>=m.spawnU){ // sem projétil real informado: chega em m.reach no fim da janela ativa
        k=clamp01((u-m.spawnU)/(m.a1-m.spawnU));
        mass(mix(X+F*0.7,X+F*m.reach,k),Y+1.08,Z,F,0.46,1-ss(0.80,1,u),dt,1);
      }
      return;
    }
    if(e<0.02)return;
    var sz=(0.10+0.10*m.power)*(0.65+0.35*e);
    bb(K_HAZE,x,y,z,sz*2.4,sz*2.4,0.30*e,0.4,0,0.08);
    dr(K_MASS,x,y,z,F,sz*1.6,sz*1.15,e,0.33,0,-0.05);
    limb.on=true;limb.tx=x;limb.ty=y;limb.tz=z;
    limb.w=m.trailW*(name==='kick'?1.75:name==='low'?1.35:1.15);
    if(name==='low'){
      for(k=many(85,dt);k>0;k--)puff(x+rr(-0.25,0.1)*F,G+0.05,z,-F*rr(0.1,0.7),rr(0.4,1.2),rr(-0.3,0.3),rr(0.35,0.7),0.09,rr(0.26,0.42),0.9,1);
    }else{
      for(k=many(42,dt);k>0;k--)puff(x,y,z,-F*rr(0.2,0.9),rr(-0.1,0.6)+(name==='air'?0.8:0),0,rr(0.22,0.42),0.07,rr(0.16,0.28),0.9,1.3);
    }
    if(name==='med'&&cross(m.a0+0.08)){ // onda de fumaça da palma
      timed(K_RING,x+F*0.15,y,z,false,0.66,0.66,0.28,0.95,0,0.40,F*3.2);
      timed(K_RING,x+F*0.05,y,z,false,0.42,0.42,0.22,0.95,0,0.40,F*2.2);
      for(k=0;k<8;k++)puff(x,y+rr(-0.2,0.2),z,F*rr(2.2,4.2),rr(-0.8,0.8),0,rr(0.24,0.42),0.10,rr(0.24,0.36),0.9,1.6);
    }
  }

  /* ---- Hands of the Underworld ---- */
  function fxHands(u,dt){
    var hit=S.connected!==false,maxR=EXEL_SPECIALS.hands.reach,dx=EX-X,k,n;
    var tx=X+Math.max(-maxR,Math.min(maxR,dx)),tz=EZ;
    var e=ss(0.08,0.34,u)*(1-ss(0.80,1,u));
    for(k=0;k<2;k++){ // só um véu de escuridão nas mãos que comandam
      joint(k?'handR':'handL',e);
      if(e>0.02)dr(K_MASS,J.x,J.y,J.z,F,0.17*e,0.14*e,e,0.2+k*0.5,0,-0.04);
    }
    var open=ss(0.10,0.34,u)*(1-ss(0.90,1,u));
    portalGround(tx,tz,1.02,open,0.52);
    if(open>0.2)groundPuffs(tx,tz,0.8*open,many(20,dt),0.8);
    var g=ss(0.24,0.54,u)*(1-ss(0.84,0.97,u)),tight=ss(0.50,0.72,u);
    if(g<0.02)return;
    var sq=hit?mix(0.42,0.25,tight)+0.014*Math.sin(time*32)*tight:0.52;
    for(k=0;k<8;k++){
      var phi=k/8*TAU+0.3,dir=k%2?1:-1,thin=k%3===2,h=EH*(0.60+0.24*((k*5)%8)/7),turns=0.95+0.25*(k%3);
      for(n=0;n<=SEG;n++){
        var v=n/SEG,sv=v*g,an=phi+dir*turns*TAU*ss(0.12,1,sv),rad=mix(0.64,sq,ss(0,0.32,sv))*(1+0.06*Math.sin(v*9-time*8+k));
        RX[n]=tx+Math.cos(an)*rad;RZ[n]=tz+Math.sin(an)*rad;
        RY[n]=G+(EY-G)*sv+h*Math.pow(sv,0.85);
        RW[n]=(thin?0.026:0.054)*(1-0.7*v)*(1+0.18*Math.sin(v*16-time*9+k));
      }
      strip(1,1,0.08+k*0.11,false);
    }
    if(cross(0.60)||cross(0.72))burst(tx,EY+EH*0.55,tz,6,1.1,0.10,0.30,0);
  }

  /* ---- Shadow Scythe ---- */
  function fxScythe(m,u,dt){
    var c=ss(0.10,0.48,u)*(1-ss(m.spawnU,m.spawnU+0.10,u));
    joint('handL',c);var x=J.x,y=J.y,z=J.z;
    joint('handR',c);x=(x+J.x)/2;y=(y+J.y)/2;z=(z+J.z)/2;
    if(c>0.02){
      bb(K_HAZE,x,y,z,0.75*c,0.75*c,0.34*c,0.3,0,0.10);
      dr(K_MASS,x,y,z,F,0.15+0.27*c,0.13+0.25*c,c,0.45,0,0);
      for(var k=many(34,dt);k>0;k--){ // trevas sugadas para as mãos
        var a=rnd()*TAU,d=rr(0.4,0.75);
        puff(x+Math.cos(a)*d,y+Math.sin(a)*d,z,-Math.cos(a)*d*3,-Math.sin(a)*d*3,0,0.26,0.13,0.05,0.85,1.6);
      }
    }
    if(cross(m.spawnU))burst(x,y,z,8,1.8,0.12,0.38,F);
    if(!S.proj&&u>=m.spawnU){
      var t=(u-m.spawnU)/(1-m.spawnU);
      moon(mix(X+F*0.7,EX,t),Y+1.05,Z,F,0.86,1-ss(0.82,1,t),dt);
    }
  }

  /* ---- Arm of Darkness: nada é desenhado no braço dele ---- */
  function fxArm(u,dt){
    var TOP=3.25,x=EX,z=EZ,k,a;
    var gather=ss(0.12,0.54,u)*(1-ss(0.74,0.92,u));
    if(gather>0.02){
      bb(K_HAZE,x,G+TOP,z,1.7*gather,1.2*gather,0.40*gather,0.2,0,0.3);
      dr(K_MASS,x,G+TOP,z,1,1.15*gather,0.62*gather,gather,0.18,0,0.2);
      dr(K_MASS,x,G+TOP+0.1,z,-1,0.95*gather,0.72*gather,gather,0.66,0,0.25);
      if(u<0.58)for(k=many(34,dt);k>0;k--){
        a=rnd()*TAU;
        puff(x+Math.cos(a)*1.3,G+TOP+Math.sin(a)*0.8,z,-Math.cos(a)*2.4,-Math.sin(a)*1.5,0,0.45,0.24,0.10,0.85,1.5);
      }
    }
    var fall=clamp01((u-0.56)/0.20);fall=fall*fall;
    var al=u>=0.56?1-ss(0.86,1,u):0;
    if(al>0.01){
      var bot=mix(TOP,0,fall),top=TOP+0.9,hy=(top-bot)/2,w=mix(0.42,0.66,fall);
      bb(K_HAZE,x,G+(top+bot)/2,z,w*2.3,hy*1.25,0.42*al,0.3,0,0.40);
      // a coluna fica logo atrás do corpo: o oponente segue legível contra o preto
      shape(K_COLUMN,x-bx*0.28,G+(top+bot)/2,z-bz*0.28,w*rx,0,w*rz,0,hy,0,al,0.42,0);
      shape(K_COLUMN,x-bx*0.34,G+(top+bot)/2,z-bz*0.34,w*1.35*rx,0,w*1.35*rz,0,hy,0,al*0.75,0.83,0);
      for(k=0;k<4;k++){
        for(var n=0;n<=SEG;n++){
          var v=n/SEG,an=k/4*TAU+v*5.2+time*5;
          RX[n]=x+Math.cos(an)*(w*0.85);RY[n]=G+mix(top-0.3,bot,v);RZ[n]=z+Math.sin(an)*(w*0.7);
          RW[n]=0.052*(1-0.6*v);
        }
        strip(al*0.9,al,0.15+k*0.2,false);
      }
      if(fall>0.05&&u<0.88)groundPuffs(x,z,0.45,many(28,dt),1.1);
    }
    if(cross(0.76)){
      timed(K_CRACK,x,G,z,true,1.55,1.55,1.15,1);
      timed(K_RING,x,G,z,true,2.3,2.3,0.55,1);
      timed(K_BURST,x,G+0.35,z,false,0.5,1.15,0.24,1);
      groundPuffs(x,z,0.5,16,1.9);
    }
  }

  /* ---- agarrão ---- */
  function fxGrab(u,dt){
    var k,a;
    if(S.connected===false){
      k=ss(0.12,0.30,u)*(1-ss(0.45,0.70,u));
      if(k>0.02){joint('handR',k);dr(K_MASS,J.x,J.y,J.z,F,0.20*k,0.16*k,k,0.3,0,-0.04);}
      return;
    }
    var mx=(X+EX)/2;
    if(cross(0.07))burst(EX-F*0.15,EY+1.15,EZ,6,1.0,0.09,0.28,0);
    var open=ss(0.05,0.14,u)*(1-ss(0.20,0.27,u));
    portalGround(mx,Z,1.45,open,0.34);
    if(open>0.2)groundPuffs(mx,Z,1.1*open,many(24,dt),0.8);
    var ab=ss(0.16,0.235,u)*(1-ss(0.70,0.76,u));
    if(ab>0.01){
      bb(K_ABYSS,mx,(Y+EY)/2+0.95,Z,7.5,5.4,ab,0.2,0,1.1);
      var tx=EX,ty=EY+EH*0.58;
      for(k=0;k<12;k++){ // feixes de todas as direções, um atrás do outro
        var st=0.25+k*0.034,t=(u-st)/0.075;
        a=k*2.399+0.4;
        if(t>0&&t<1)beam(tx+Math.cos(a)*3.8,ty+Math.sin(a)*3.0,EZ+Math.sin(k*1.7)*0.9,tx-Math.cos(a)*0.12,ty-Math.sin(a)*0.12,EZ,t,0.13,0.08+(k%8)*0.11,0);
        if(cross(st+0.036))burst(tx,ty,EZ,4,1.3,0.08,0.24,-Math.cos(a));
      }
      for(k=many(24,dt);k>0;k--) // fumaça passando para cima = sensação de queda
        puff(mx+rr(-2.6,2.6)-bx*0.7,(Y+EY)/2+rr(-1.6,0.2),Z-bz*0.7,0,rr(4.5,7),0,rr(0.35,0.55),0.16,0.28,0.85,3.2);
    }
    var sky=ss(0.68,0.76,u)*(1-ss(0.83,0.90,u));
    if(sky>0.01){
      var s=1.45*sky,yy=G+3.7;
      bb(K_HAZE,mx,yy,Z,s*1.5,s*0.8,0.36*sky,0.3,0,0.2);
      shape(K_PORTAL,mx,yy,Z,s,0,0,-bx*s*0.9,s*0.36,-bz*s*0.9,1,0.58,0);
      for(k=many(22,dt);k>0;k--)puff(mx+rr(-1,1)*s*0.7,yy-0.1,Z,rr(-0.2,0.2),-rr(0.6,1.8),0,rr(0.4,0.8),0.14,0.36,0.85,1.2);
    }
    if(cross(0.90)){timed(K_RING,mx,G,Z,true,2.0,2.0,0.6,0.95);groundPuffs(EX,EZ,0.4,10,1.2);groundPuffs(X,Z,0.3,5,0.8);}
  }

  /* ---- Shadow Reaper ---- */
  function fxReaper(ph,u,dt){
    if(ph==='recover')return;
    var ax=num(S.arenaX,cx),half=num(S.arenaHalf,3.8),cine=ph==='cine',ty=EY+EH*0.58,k,p,open;
    for(k=0;k<REAPER_PORTALS.length;k++){
      p=REAPER_PORTALS[k];
      open=cine?1-ss(0.78,0.94,u):ss(k*0.10,k*0.10+0.38,u);
      if(cine&&u<0.76)open*=1+0.05*Math.sin(time*9+k*2);
      portalAir(ax+p[0]*half,G+p[1],Z,p[3],open,0.1+k*0.13,p[2]);
    }
    if(!cine)return;
    for(k=0;k<15;k++){ // rajadas em sequência; cada uma dura ~0,3 s
      var st=0.05+k*0.042,t=(u-st)/0.135;
      p=REAPER_PORTALS[(k*5)%6];
      if(t>0&&t<1)beam(ax+p[0]*half-bx*p[2],G+p[1],Z-bz*p[2],EX,ty,EZ,t,0.17,0.08+(k%8)*0.11,(k%2?1:-1)*0.35);
      if(cross(st+0.0675))burst(EX,ty,EZ,4,1.5,0.10,0.32,p[0]<0?0.6:-0.6);
    }
    if(u<0.72)groundPuffs(EX,EZ,0.7,many(12,dt),0.8);
    if(cross(0.76)){ // mão cortando para baixo: explosão final
      timed(K_BURST,EX,EY+0.95,EZ,false,0.7,2.0,0.34,1);
      timed(K_BURST,EX,EY+0.80,EZ,false,0.4,1.4,0.42,1);
      timed(K_RING,EX,G,EZ,true,3.2,3.2,0.7,1);
      timed(K_CRACK,EX,G,EZ,true,1.8,1.8,1.2,1);
      burst(EX,EY+0.9,EZ,18,3.4,0.20,0.62,0);groundPuffs(EX,EZ,0.6,12,1.8);
    }
  }

  /* ---- Pure Darkness ---- */
  function fxPure(ph,u,dt){
    var k,p,open;
    if(ph==='recover')return;
    if(cross(0)&&ph!=='dash')burst(X,Y+1.0,Z,14,1.5,0.16,0.48,0);
    if(ph==='dash')return;
    open=ss(0.05,0.15,u)*(1-ss(0.88,0.98,u));
    for(k=0;k<4;k++){p=PURE_PORTALS[k];portalAir(EX+p[0],G+p[1],EZ,0.80,open*(1+0.06*Math.sin(time*8+k*1.6)),0.15+k*0.2,0.55);}
    if(Math.abs(X-lastX)+Math.abs(Y-lastY)>0.7){ // sumiu de um portal e saiu de outro
      timed(K_PORTAL,lastX,lastY+0.95,Z,false,0,0.95,0.30,1,1,0.8);
      timed(K_PORTAL,X,Y+0.95,Z,false,0,1.05,0.34,1,1,0.8);
      burst(X,Y+0.95,Z,7,1.7,0.12,0.38,0);bodyTr.live=false;
    }
    if(!S.hidden&&u>0.08&&u<0.95){
      joint('chest',0);bodyTr.on=true;bodyTr.tx=J.x;bodyTr.ty=J.y-0.15;bodyTr.tz=J.z-bz*0.1;bodyTr.w=0.30;
      for(k=many(34,dt);k>0;k--)puff(X+rr(-0.2,0.2),Y+rr(0.2,1.3),Z,rr(-0.3,0.3),rr(0,0.6),0,rr(0.25,0.5),0.12,0.30,0.9,1);
    }
  }

  /* ---- dash, corpo e reações ---- */
  function fxDash(dt){
    var on=typeof S.dash==='number'&&S.dash>=0&&S.dash<=1,k,n;
    if(on){
      dashDir=num(S.dashDir,F)<0?-1:1;
      if(!dashOn){burst(X,Y+0.75,Z,8,0.9,0.16,0.46,-dashDir);groundPuffs(X,Z,0.2,3,0.6);}
      for(k=many(150,dt);k>0;k--)puff(X-dashDir*rr(0.1,0.35),Y+rr(0.12,1.30),Z-bz*0.08,-dashDir*rr(0.6,2.4),rr(-0.1,0.35),0,rr(0.24,0.46),0.13,rr(0.26,0.40),0.95,2);
    }
    dashOn=on;
    dashA+=((on?1:0)-dashA)*Math.min(1,dt*(on?30:11));
    if(dashA<0.03)return;
    for(k=0;k<4;k++){
      for(n=0;n<=SEG;n++){
        var v=n/SEG;
        RX[n]=X-dashDir*(0.06+v*(0.80+0.18*(k%2))*dashA);
        RY[n]=Y+0.28+k*0.34+Math.sin(v*8-time*24+k*2)*0.05*v;RZ[n]=Z-bz*0.10;
        RW[n]=(0.13-0.012*k)*Math.pow(1-v,0.8)+0.003;
      }
      strip(dashA,0,0.1+k*0.22,true);
    }
  }
  function fxBody(dt){
    var st=S.state||'idle',busy=move==='entrance'||move==='grab',k,rate;
    if(st!==lastState){
      if(st==='hit')burst(X,Y+1.1,Z,5,1.2,0.09,0.28,-F);
      else if(st==='hitLarge')burst(X,Y+1.1,Z,10,1.7,0.11,0.38,-F);
      else if(st==='block')burst(X+F*0.32,Y+1.15,Z,4,0.8,0.08,0.24,-F);
      else if(st==='ko'||st==='koForward')groundPuffs(X,Z,0.4,8,0.7);
      else if(st==='jump')groundPuffs(X,Z,0.18,5,0.6);
      lastState=st;
    }
    if(!busy&&move!=='pureDarkness'&&lastY-G>0.08&&Y-G<=0.03){timed(K_RING,X,G,Z,true,0.85,0.85,0.38,0.75);groundPuffs(X,Z,0.22,5,0.6);}
    if(S.hidden)return;
    // névoa escura e larga atrás do corpo: separa o terno preto do cenário
    if(Y>G-1.2)bb(K_HAZE,X,Y+0.98,Z,0.85,1.28,0.24,0.5,0,0.38);
    rate=st==='run'?11:st==='walk'||st==='walkback'?7:4.5;
    if(busy)rate*=0.4;
    for(k=many(rate,dt);k>0;k--){
      var side=rnd()<0.5?-1:1;
      puff(X+side*rr(0.12,0.24),Y+rr(0.10,1.38),Z-bz*0.12,side*0.06-(st==='run'?F*0.5:0),rr(0.22,0.48),0,rr(0.7,1.2),0.06,rr(0.18,0.28),0.62,1);
    }
  }
  function fxChains(dt){
    var t=num(S.chains,-1),D=EXEL_MOVEMENT.passive.chainsSeconds;
    if(t<0||t>=D){chains.mesh.visible=false;chainPrev=-1;return;}
    if(chainPrev<0){groundPuffs(EX,EZ,0.9,9,1.0);timed(K_RING,EX,G,EZ,true,1.5,1.5,0.45,0.8);}
    chainPrev=t;
    UC.uF.value.set(EX,G,EZ);
    UC.uG.value=ss(0,0.20,t)*(1-ss(D-0.17,D,t));
    UC.uT.value=ss(0.18,0.30,t)*(1+0.35*Math.sin(t*46)*(1-ss(0.3,0.6,t)));
    chains.mesh.visible=true;
    gr(K_HAZE,EX,EZ,1.4,0.30*UC.uG.value,0.4,0);
    groundPuffs(EX,EZ,0.8,many(10,dt),0.5);
  }

  /* ---- simulação e envio ---- */
  function drawTimed(dt){
    for(var n=0;n<MAX_TIMED;n++){
      var t=timedPool[n];
      if(t.life<=0)continue;
      t.life-=dt;if(t.life<=0)continue;
      t.x+=t.vx*dt;
      var u=1-t.life/t.max,s,al,pr=u;
      if(t.mode===1){s=t.s1*ss(0,0.25,u)*(1-ss(0.6,1,u));al=t.al;}
      else{s=mix(t.s0,t.s1,1-(1-u)*(1-u));al=t.al*(1-ss(0.55,1,u));}
      if(t.k===K_CRACK)pr=Math.min(1,u*9);
      if(t.flat)gr(t.k,t.x,t.z,s,al,t.seed,pr);
      else dr(t.k,t.x,t.y,t.z,t.f,s*t.asp,s,al,t.seed,pr,-0.05);
    }
  }
  function drawPuffs(dt){
    var n=0,k,o;
    var fhx=EX,fhy=EY+EH*0.92;
    for(k=0;k<MAX_PUFFS;k++){
      o=k*PS;
      if(P[o+6]<=0)continue;
      P[o+6]-=dt;if(P[o+6]<=0)continue;
      var drag=Math.max(0,1-P[o+15]*dt);
      P[o]+=P[o+3]*dt;P[o+1]+=P[o+4]*dt;P[o+2]+=P[o+5]*dt;
      P[o+3]*=drag;P[o+4]=P[o+4]*drag+0.28*dt;P[o+5]*=drag;P[o+12]+=P[o+13]*dt;
      var u=1-P[o+6]/P[o+7],s=mix(P[o+8],P[o+9],1-(1-u)*(1-u)),al=P[o+10]*Math.min(1,u*8)*(1-ss(0.45,1,u));
      // nunca cobre os rostos
      var lim=0.17+s*0.6;lim*=lim;
      var dx=P[o]-HX,dy=P[o+1]-HY,d=dx*dx+dy*dy;if(d<lim)al*=0.12+0.88*d/lim;
      dx=P[o]-fhx;dy=P[o+1]-fhy;d=dx*dx+dy*dy;if(d<lim)al*=0.25+0.75*d/lim;
      var st=P[o+14],c,sn,su=s,l;
      if(st>1.01){
        c=P[o+3]*rx+P[o+4]*ry+P[o+5]*rz;sn=P[o+3]*ux+P[o+4]*uy+P[o+5]*uz;
        l=Math.sqrt(c*c+sn*sn);if(l>1e-4){c/=l;sn/=l;}else{c=1;sn=0;}
        su=s*st;
      }else{c=Math.cos(P[o+12]);sn=Math.sin(P[o+12]);}
      writeQuad(smoke,n++,P[o],P[o+1],P[o+2],(rx*c+ux*sn)*su,(ry*c+uy*sn)*su,(rz*c+uz*sn)*su,(ux*c-rx*sn)*s,(uy*c-ry*sn)*s,(uz*c-rz*sn)*s,al,P[o+11],0,u*0.35);
    }
    flush(smoke,n*6);
  }
  function doUpdate(dtIn,s){
    if(!s)return false;
    var raw=num(dtIn,0.0167),dt=Math.max(0,Math.min(0.05,raw)),e=camera.matrixWorld.elements,k;
    S=s;time+=dt;
    // se o celular cair abaixo de ~28 fps, solta menos fumaça sozinho
    slow+=(Math.min(raw,0.1)-slow)*0.04;
    q=Math.min(cfg.quality,slow>0.045?0.55:slow>0.036?0.75:1);
    U.uA.value=(time*0.11)%1;U.uB.value=(time*0.07)%1;
    rx=e[0];ry=e[1];rz=e[2];ux=e[4];uy=e[5];uz=e[6];bx=e[8];by=e[9];bz=e[10];
    X=num(s.x,0);Y=num(s.y,0);Z=num(s.z,0);F=num(s.face,1)<0?-1:1;G=cfg.groundY;
    EX=num(s.foeX,X+F*1.6);EY=num(s.foeY,G);EZ=num(s.foeZ,Z);EH=num(s.foeH,1.8);
    if(first){lastX=X;lastY=Y;lastState=s.state||'idle';first=false;}
    joint('head',0);HX=J.x;HY=J.y;
    hN=0;qN=MAX_HAZE;sN=0;limb.on=false;bodyTr.on=false;
    var mv=s.move||null,ph=s.phase||(mv==='shadowReaper'||mv==='pureDarkness'?'cine':'');
    cu=clamp01(num(s.u,0));
    if(mv!==move||(ph===phase&&cu<pu-0.04))cx=(X+EX)/2;
    if(mv!==move||ph!==phase||cu<pu-0.04){move=mv;phase=ph;pu=-0.001;}

    fxBody(dt);fxChains(dt);
    if(mv==='entrance')fxEntrance(cu,dt);
    else if(mv==='grab')fxGrab(cu,dt);
    else if(mv==='hands')fxHands(cu,dt);
    else if(mv==='scythe')fxScythe(EXEL_SPECIALS.scythe,cu,dt);
    else if(mv==='arm')fxArm(cu,dt);
    else if(mv==='shadowReaper')fxReaper(ph,cu,dt);
    else if(mv==='pureDarkness')fxPure(ph,cu,dt);
    else if(mv&&EXEL_BASICS[mv])fxBasic(mv,EXEL_BASICS[mv],cu,dt);
    if(s.proj){
      var pr=s.proj,pf=num(pr.face,F)<0?-1:1,pa=clamp01(num(pr.alpha,1));
      if(pr.kind==='scythe')moon(num(pr.x,X),num(pr.y,Y+1.05),num(pr.z,Z),pf,0.86,pa,dt);
      else mass(num(pr.x,X),num(pr.y,Y+1.08),num(pr.z,Z),pf,0.46,pa,dt,1);
    }
    fxDash(dt);trailStep(limb,dt);trailStep(bodyTr,dt);
    drawTimed(dt);drawPuffs(dt);

    for(k=hN;k<MAX_HAZE;k++)writeQuad(quads,k,0,0,0,0,0,0,0,0,0,0,0,0,0);
    flush(quads,qN>MAX_HAZE?qN*6:hN*6);
    flush(strips,sN*SEG*6);
    pu=cu;lastX=X;lastY=Y;S=null;
    return true;
  }
  function doImpact(kind,x,y,z,fin){
    var m=IMPACTS[kind]||IMPACTS.light,s=m[0]*(fin?1.7:1),n=m[1]+(fin?10:0);
    x=num(x,EX);y=num(y,EY+EH*0.6);z=num(z,EZ);
    timed(K_BURST,x,y,z,false,s*0.4,s,0.14+0.12*Math.min(1,s),1);
    burst(x,y,z,n,1.2+s*1.5,0.08+s*0.08,0.22+s*0.30,F);
    if(m[2]||fin)timed(K_RING,x,G,z,true,Math.max(m[2],fin?2.4:0),Math.max(m[2],fin?2.4:0),0.5,0.9);
    if(fin&&kind!=='grab')timed(K_CRACK,x,G,z,true,1.3,1.3,1.0,1);
    return true;
  }
  function doClear(){
    var k;
    for(k=0;k<MAX_PUFFS;k++)P[k*PS+6]=0;
    for(k=0;k<MAX_TIMED;k++)timedPool[k].life=0;
    limb.live=bodyTr.live=false;limb.a=bodyTr.a=0;
    acc=0;dashA=0;dashOn=false;chainPrev=-1;move=null;phase='';pu=0;cu=0;first=true;lastState='idle';
    quads.mesh.visible=strips.mesh.visible=smoke.mesh.visible=chains.mesh.visible=false;
    return true;
  }
  function doWarm(renderer){
    if(!renderer||!renderer.compile)return true;
    var list=[quads.mesh,strips.mesh,smoke.mesh,chains.mesh],k;
    for(k=0;k<4;k++)list[k].visible=true;
    try{renderer.compile(scene,camera);}finally{for(k=0;k<4;k++)list[k].visible=false;}
    return true;
  }
  function fail(e){dead=true;group.visible=false;warn(e);}
  function safe(fn){return function(a,b,c,d,e){if(dead||disposed)return false;try{return fn(a,b,c,d,e);}catch(err){fail(err);return false;}};}
  return{
    group:group,
    isActive:function(){return!dead&&!disposed;},
    update:safe(doUpdate),
    impact:safe(doImpact),
    clear:safe(doClear),
    warm:safe(doWarm),
    set:safe(function(o){ // ajuste ao vivo no aparelho
      if(!o)return false;
      cfg.quality=num(o.quality,cfg.quality);cfg.smoke=num(o.smoke,cfg.smoke);
      cfg.readability=num(o.readability,cfg.readability);cfg.groundY=num(o.groundY,cfg.groundY);
      U.uFold.value=0.42*cfg.readability;
      return true;
    }),
    dispose:function(){
      if(disposed)return;
      disposed=true;
      if(group.parent)group.parent.remove(group);
      quads.geo.dispose();strips.geo.dispose();smoke.geo.dispose();chains.geo.dispose();
      for(var k=0;k<mats.length;k++)mats[k].dispose();
      tex.dispose();S=null;
    }
  };
}
function createLayer(opts){
  opts=opts||{};
  var T=opts.THREE||global.THREE;
  if(!T||!opts.scene||!opts.camera){warn('faltou THREE, scene ou camera');return null;}
  try{return buildLayer(T,opts);}catch(e){warn(e);return null;}
}

/* Peso e respiro para as poses de fallback. Só soma desvios pequenos e só
 * em estados neutros/reação: durante golpe, entrada e agarrão o peso vai a
 * zero e os keyframes aprovados ficam intactos. */
var MOTION_STATES=['idle','walk','run','jump','block'];
function exelMotion(mem,state,time,dt,pose){
  if(!mem||!pose)return pose;
  var k=1-Math.exp(-num(dt,0.0167)*11),n,s=state==='walkback'?'walk':state,i;
  if(!mem.ready){for(i=0;i<MOTION_STATES.length;i++)mem[MOTION_STATES[i]]=0;mem.kick=0;mem.last=state;mem.ready=true;}
  if(state!==mem.last){if(state==='hit')mem.kick=0.6;else if(state==='hitLarge')mem.kick=1;mem.last=state;}
  for(i=0;i<MOTION_STATES.length;i++){n=MOTION_STATES[i];mem[n]+=((n===s?1:0)-mem[n])*k;}
  mem.kick*=Math.exp(-num(dt,0.0167)*8);
  function add(key,v){pose[key]=(pose[key]||0)+v;}
  var b=Math.sin(time*1.55),b2=Math.sin(time*1.55-0.5),w=Math.sin(time*7.5),r=Math.sin(time*11);
  add('hipsY',0.005*b*mem.idle-0.010*Math.abs(w)*mem.walk-0.018*Math.abs(r)*mem.run-0.018*mem.block-0.03*mem.kick);
  add('hipsRoll',0.014*w*mem.walk+0.020*r*mem.run);
  add('spinePitch',0.010*b*mem.idle+0.050*mem.run+0.025*mem.block-0.12*mem.kick+0.03*mem.jump);
  add('spineYaw',0.006*Math.sin(time*0.7)*mem.idle+0.020*w*mem.walk+0.030*r*mem.run);
  add('headPitch',-0.007*b*mem.idle-0.030*mem.run-0.10*mem.kick);
  add('foreL',0.014*b2*mem.idle+0.05*mem.block);
  add('foreR',0.012*b2*mem.idle+0.05*mem.block);
  add('kneeL',0.05*mem.kick+0.03*mem.block);
  add('kneeR',0.05*mem.kick+0.03*mem.block);
  return pose;
}
Object.defineProperty(EXEL_EFFECTS,'createLayer',{value:createLayer,enumerable:false});
Object.defineProperty(EXEL_EFFECTS,'motion',{value:exelMotion,enumerable:false});

var api={GUARD_X:GUARD_X,EXEL_FREE_POSE:EXEL_FREE_POSE,EXEL_MOVEMENT:EXEL_MOVEMENT,EXEL_BASICS:EXEL_BASICS,EXEL_SPECIALS:EXEL_SPECIALS,EXEL_ULTIMATE_REAPER:EXEL_ULTIMATE_REAPER,EXEL_ULTIMATE_PURE:EXEL_ULTIMATE_PURE,EXEL_GRAB_KEYS:EXEL_GRAB_KEYS,EXEL_GRAB_WHIFF_KEYS:EXEL_GRAB_WHIFF_KEYS,EXEL_EFFECTS:EXEL_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.ExelAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
