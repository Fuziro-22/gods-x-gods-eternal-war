/* Gods X Gods: Eternal War — Asif: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (teste-jogavel-reed-e-killios/index.html)
 * em 22/12/2026. NÃO inventa golpe, dano, alcance ou tempo: os keyframes,
 * durações, janelas ativas, alcances, empurrões, reações, cooldowns e
 * valores abaixo são os que já estão no jogo.
 * Asif: 1,80 m, 950 HP, velocidade normal (1,0x), caçador de deuses,
 * lutador de distância com ARCO na mão esquerda, cabelo rosa ondulado,
 * blazer branco, sorriso calmo, educado e delicado até no meio da luta.
 * Cor dele: rosa choque vivo (0xff2d95), neon rosa choque (0xff1493),
 * rosa claro (0xff8cc8), rosa profundo (0xb80063), rosa pálido (0xffd3ea).
 * Energia dele é mana rosa choque etérea neon com pétalas de lótus —
 * flechas de energia rosa, pétalas girando e fios de luz rosa.
 * Básicos: flecha rápida, flecha intermediária, flecha carregada,
 * flecha baixa agachada, flecha diagonal no ar e chute com pétalas
 * para afastar quem colar. Agarrão: prende o oponente em fios de
 * energia rosa e joga com os fios para o outro lado da arena,
 * recriando distância. Dash: nuvem de pétalas rosa choque girando.
 * Especiais (os três atiram flecha de verdade, mesma animação de
 * disparo, efeito próprio de cada um): Lótus: Paralyse (energia rosa
 * choque elétrica etérea neon, prende o oponente em pé por 4 s),
 * Lótus: Burning (energia rosa choque flamejante etérea neon, queima
 * por 3 s) e Lótus: Destroyer (energia rosa choque poderosa, só um
 * pouco maior que as outras, com o DOBRO do dano delas).
 * Ultimates: Lótus Destroyer Frontier (giro de floreio com o arco,
 * carga segurada, tiro para o céu e massa bruta colossal de energia
 * rosa choque caindo dos céus sobre o oponente — não é flecha simples
 * —, com o cenário inteiro iluminado de rosa choque só durante o
 * ataque e recoil no fechamento; se o oponente estiver longe demais
 * ou no ar, erra e fica aberto) e Ophanin Eyes (cenário ~90% escuro,
 * ~35 olhos de energia rosa choque abrindo por todo o cenário, íris
 * viradas para o oponente, fios de luz prendendo e paralisando, e o
 * Asif finalizando com rajada de flecha poderosa e proporcional, com
 * hélice, anéis, pétalas e um olho de Ophanin no coração do disparo;
 * os olhos NÃO atiram).
 * Passiva Lotus Mark: flecha que acerta deixa uma pétala no oponente
 * e a próxima flecha dá dano extra (valor de gameplay, não mexer).
 * Clipes Mixamo existentes do Asif (assets/mixamo-clips.json):
 * idle, idle2, examine, walk, run, dodgeF, dodge, dodgeL, dodgeR,
 * jump, runJump, block, hit, hitLarge, ko, koForward, atkLight,
 * atkMed, atkHeavy, atkLow, atkAir, kick, equip, casting, paralyse,
 * burning, destroyer, stunned, victory, ultTurn, ultOverdraw,
 * ultShoot, ultRecoil, grab, looking, grabThrown, grabCalypsusVictim.
 * Guarda parada aprovada: arco erguido na mão esquerda apontando para
 * o oponente, mão direita recolhida perto da corda, pernas afastadas,
 * tronco de lado, pronto para puxar e atirar sem perder a elegância.
 *
 * CAMADA VISUAL (não toca em gameplay; exportações iguais às originais):
 *   ASIF_MOVEMENT.body(pose, estado, tempo, u, peso)  -> respiro e peso
 *   ASIF_EFFECTS.tuning                               -> intensidades
 *   ASIF_EFFECTS.create(THREE, scene, opcoes)         -> efeitos 3D
 * Custo: 1 draw call para todos os efeitos + 1 para o cenário, só
 * durante os ultimates. Pools fixos, nenhuma textura.
 * Eixos esperados: X lateral, Y para cima, câmera olhando de +Z.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
var GUARD_A={hipsY:-0.11,hipsYaw:0.16,armPL:1.30,armPR:0.72,foreL:0.22,foreR:1.78,abdL:-0.16,abdR:-0.30,thighL:0.46,thighR:-0.38,kneeL:0.50,kneeR:0.32,toeL:0.05,toeR:0.26,spinePitch:0.08,spineYaw:0.30,headPitch:-0.02};
var ASIF_MOVEMENT={height:1.80,hp:950,speedMultiplier:1.0,color:0xff2d95,colorNeon:0xff1493,colorLight:0xff8cc8,colorDeep:0xb80063,colorPale:0xffd3ea,bowHand:'left',dash:{distance:1.55,duration:0.19,cooldown:0.50,visual:'nuvem de pétalas rosa choque girando e tremulando no ar enquanto apagam, sem assobio'},grab:{visual:'fios de energia rosa prendem o oponente e jogam com os fios para o outro lado da arena, recriando distância',clip:'grab'},passive:{name:'Lotus Mark',visual:'pétala de lótus rosa choque marcada no oponente; a próxima flecha que acerta consome a marca com dano extra, sem mudar a fórmula'},clips:{idle:'idle',idle2:'idle2',examine:'examine',walk:'walk',run:'run',dodgeF:'dodgeF',dodge:'dodge',dodgeL:'dodgeL',dodgeR:'dodgeR',jump:'jump',runJump:'runJump',block:'block',hit:'hit',hitLarge:'hitLarge',ko:'ko',koForward:'koForward',atkLight:'atkLight',atkMed:'atkMed',atkHeavy:'atkHeavy',atkLow:'atkLow',atkAir:'atkAir',kick:'kick',equip:'equip',casting:'casting',paralyse:'paralyse',burning:'burning',destroyer:'destroyer',stunned:'stunned',victory:'victory',ultTurn:'ultTurn',ultOverdraw:'ultOverdraw',ultShoot:'ultShoot',ultRecoil:'ultRecoil',grab:'grab',looking:'looking',grabThrown:'grabThrown'}};
var ASIF_BASICS=
{
          light: { label: 'flecha rápida', dur: 0.50, a0: 0.45, a1: 0.70, reach: 0.9, push: 1.1, react: 0.16, lunge: 0, power: 0.55, h: 'mid', anchor: 'handL', spawnU: 0.52, dmg: 24,
            proj: { speed: 7.3, vy: 0, y: 1.18, size: 1.0 },
            keys: expandKeys([[0, GUARD_A], [0.5, { armPL: 1.42, foreR: 2.05, spineYaw: 0.42 }], [1, GUARD_A]]) },
          med: { label: 'flecha intermediária', dur: 0.58, a0: 0.48, a1: 0.72, reach: 0.9, push: 1.6, react: 0.20, lunge: 0, power: 0.7, h: 'mid', anchor: 'handL', spawnU: 0.55, dmg: 44,
            proj: { speed: 7.7, vy: 0, y: 1.18, size: 1.15 },
            keys: expandKeys([[0, GUARD_A], [0.55, { armPL: 1.45, foreR: 2.1, spineYaw: 0.45 }], [1, GUARD_A]]) },
          heavy: { label: 'flecha carregada', dur: 0.88, a0: 0.58, a1: 0.80, reach: 0.9, push: 3.2, react: 0.32, lunge: 0, power: 1.0, h: 'mid', anchor: 'handL', spawnU: 0.64, dmg: 74,
            proj: { speed: 6.5, vy: 0, y: 1.20, size: 1.7 },
            keys: expandKeys([[0, GUARD_A], [0.6, { armPL: 1.48, foreR: 2.25, spineYaw: 0.5, hipsY: -0.14 }], [1, GUARD_A]]) },
          low: { label: 'flecha baixa', dur: 0.52, a0: 0.46, a1: 0.70, reach: 0.9, push: 1.5, react: 0.20, lunge: 0, power: 0.62, h: 'low', anchor: 'handL', spawnU: 0.54, dmg: 38,
            proj: { speed: 7.0, vy: 0, y: 0.42, size: 1.0, low: true },
            keys: expandKeys([[0, GUARD_A], [0.55, { hipsY: -0.24, armPL: 1.15, foreR: 2.0, spinePitch: 0.22 }], [1, GUARD_A]]) },
          air: { label: 'flecha diagonal', dur: 0.52, a0: 0.42, a1: 0.72, reach: 0.9, push: 2.0, react: 0.23, lunge: 0, power: 0.78, h: 'air', anchor: 'handL', spawnU: 0.50, dmg: 54,
            proj: { speed: 6.4, vy: -3.4, y: 1.05, size: 1.1 },
            keys: expandKeys([[0, GUARD_A], [0.5, { armPL: 1.05, foreR: 2.05, spinePitch: 0.18 }], [1, GUARD_A]]) },
          kick: { label: 'chute com pétalas', dur: 0.44, a0: 0.38, a1: 0.64, reach: 1.18, push: 4.4, react: 0.28, lunge: 0.5, power: 0.78, h: 'mid', anchor: 'footR', trailW: 0.10, dmg: 44,
            keys: expandKeys([[0, GUARD_A], [0.5, { thighR: 1.25, kneeR: 0.12, spinePitch: -0.08, armPL: 0.7, foreR: 0.8 }], [1, GUARD_A]]) }
};
var ASIF_SPECIALS=
{
          // Lótus: Paralyse (Pedro): energia rosa choque ELETRICA
          // eterea neon; acertando, prende o oponente em pe por 4 s.
          paralyse: { label: 'Lótus: Paralyse', type: 'arrowSpc', effect: 'paralyse', dur: 1.02, a0: 0.52, a1: 0.80, spawnU: 0.60, cd: 2.2, push: 0.6, react: 0.30, power: 0.8, anchor: 'handL', dmg: 45, holdSeconds: 4,
            proj: { speed: 6.0, vy: 0, y: 1.15, size: 1.0, lotus: true },
            keys: expandKeys([[0, GUARD_A], [0.55, { armPL: 1.45, armPR: 1.35, foreR: 0.5, spineYaw: 0.45 }], [1, GUARD_A]]) },
          // Lótus: Burning (Pedro): energia rosa choque FLAMEJANTE
          // eterea neon; 27 de dano + queimadura de 3 s (6 ticks de
          // 3 = 18) = 45 no total.
          burning: { label: 'Lótus: Burning', type: 'arrowSpc', effect: 'burning', dur: 1.02, a0: 0.52, a1: 0.80, spawnU: 0.60, cd: 1.6, push: 1.8, react: 0.30, power: 0.85, anchor: 'handL', dmg: 27, burnSeconds: 3, burnTicks: 6, burnTickDmg: 3,
            proj: { speed: 6.5, vy: 0, y: 1.15, size: 1.0, lotus: true },
            keys: expandKeys([[0, GUARD_A], [0.55, { armPL: 1.45, armPR: 1.35, foreR: 0.5, spineYaw: 0.45 }], [1, GUARD_A]]) },
          // Lótus: Destroyer (Pedro): energia rosa choque poderosa,
          // so um pouco maior que as outras especiais e com o DOBRO
          // do dano delas (90 = 2 x 45), sem passar do patamar das
          // especiais dos outros lutadores.
          destroyer: { label: 'Lótus: Destroyer', type: 'arrowSpc', effect: 'destroyer', dur: 1.02, a0: 0.52, a1: 0.80, spawnU: 0.60, cd: 1.6, push: 5.0, react: 0.42, power: 1.0, anchor: 'handL', dmg: 90,
            proj: { speed: 7.5, vy: 0, y: 1.20, size: 1.18, lotus: true },
            keys: expandKeys([[0, GUARD_A], [0.62, { armPL: 1.50, foreR: 2.3, spineYaw: 0.52, hipsY: -0.15 }], [1, GUARD_A]]) }
};
var ASIF_ULTIMATE_FRONTIER=
{
          id: 'frontier', label: 'Lótus Destroyer Frontier', dmg: 260,
          dashDur: 0.85, cineDur: 2.6, recoverDur: 0.9, cd: 6,
          dashSpeed: 0, reach: 3.45, power: 1.0, anchor: 'handL', trailW: 0.12,
          dashKeys: expandKeys([[0, GUARD_A], [0.6, { spineYaw: 0.7, armPL: 1.1, armPR: 1.1 }], [1, GUARD_A]]),
          cineKeys: expandKeys([[0, GUARD_A], [0.4, { armPL: 1.5, foreR: 2.3, spineYaw: 0.52 }], [0.62, { armPL: 1.9, foreR: 0.6, spinePitch: -0.22 }], [1, GUARD_A]]),
          recoverKeys: expandKeys([[0, GUARD_A], [1, GUARD_A]])
};
var ASIF_ULTIMATE_OPHANIN=
{
          id: 'ophanin', label: 'Ophanin Eyes', dmg: 299,
          dashDur: 0.01, cineDur: 3.6, recoverDur: 0.7, cd: 8,
          dashSpeed: 0, reach: 0, power: 1.0, anchor: 'handR', trailW: 0.11,
          dashKeys: expandKeys([[0, GUARD_A], [1, GUARD_A]]),
          cineKeys: expandKeys([[0, GUARD_A], [1, GUARD_A]]),
          recoverKeys: expandKeys([[0, GUARD_A], [1, GUARD_A]])
};
var ASIF_EFFECTS={
 basics:{visual:'flechas de energia rosa choque etérea neon com núcleo claro, pétalas de lótus orbitando e anéis viajando pelo disparo, impacto de pétalas proporcional ao peso; carregada bem maior e mais imponente que a rápida; chute com arco de energia rosa e pétalas afastando quem colar',arrowSizes:{light:1.0,med:1.15,heavy:1.7,low:1.0,air:1.1}},
 lotusParalyse:{visual:'flecha de lótus de energia rosa choque elétrica etérea neon com filetes elétricos e pétalas orbitando; acertando, fios/anel elétrico rosa prendem o oponente em pé por 4 segundos, com faíscas elétricas enquanto ele se debate',holdSeconds:4},
 lotusBurning:{visual:'flecha de lótus de energia rosa choque flamejante etérea neon com línguas de chama rosa e pétalas queimando; acertando, chamas rosa tomam o oponente e a queimadura dura 3 segundos',burnSeconds:3},
 lotusDestroyer:{visual:'flecha de lótus de energia rosa choque poderosa, só um pouco maior que as outras especiais, hélice dupla etérea girando ao redor do núcleo, pétalas e anéis viajando pelo tiro; impacto forte proporcional ao dobro do dano, sem exagero desproporcional'},
 lotusDestroyerFrontier:{visual:'giro de floreio com o arco, carga segurada, tiro para o céu e massa bruta colossal de energia rosa choque caindo dos céus sobre o oponente, cenário inteiro iluminado de rosa choque só durante o ataque, explosão de pétalas e recoil no fechamento; longe demais ou no ar, erra e fica aberto',reach:3.45},
 ophaninEyes:{visual:'cenário ~90% escuro, ~35 olhos de energia rosa choque abrindo por todo o cenário (um gigante atrás do oponente), íris viradas para ele, piscada única, fios de luz rosa prendendo e paralisando, e rajada final de flecha poderosa e proporcional com hélice, anéis, pétalas e olho de Ophanin no coração do disparo; os olhos não atiram, quem finaliza é o Asif',eyes:35,darkness:0.9,shotSpeed:14,shotScale:1.32},
 lotusMark:{visual:'pétala de lótus rosa choque marcada no oponente após flecha que acerta; próxima flecha consome a marca com dano extra e estouro de pétalas'}
};

/* ====================================================================
 * CAMADA VISUAL — daqui para baixo nada altera gameplay
 * ==================================================================== */

/* Intensidades para ajustar no aparelho (1 = padrão salvo indicação). */
ASIF_EFFECTS.tuning={
 brilho:0.85,      // halo em volta de flechas e arco
 petalas:1,        // quantidade de pétalas e faíscas
 rastro:1,         // opacidade dos rastros
 contorno:0.70,    // contorno rosa no corpo do Asif
 cenario:1,        // força da luz rosa do Frontier (não clareia o Ophanin)
 maxSprites:360,   // teto fixo de sprites por quadro
 maxParticles:150  // teto fixo de partículas vivas
};

function clamp01(v){return v<0?0:v>1?1:v;}
function smooth(v){v=clamp01(v);return v*v*(3-2*v);}
function bell(u){return Math.sin(clamp01(u)*Math.PI);}
function hash(i){var v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v);}

/* Soma respiro e peso em cima da pose já calculada, sem trocar a pose.
 * estado: guard, walk, run, jump, land, block, hit, dash.
 * u: 0..1 nos estados com começo e fim (zera nas pontas = transição limpa). */
ASIF_MOVEMENT.body=function(pose,state,time,u,weight){
 var w=weight===undefined?1:weight,b,s,c;
 function add(k,v){pose[k]=(pose[k]||0)+v*w;}
 if(state==='walk'||state==='run'){
  var r=state==='run';
  s=Math.sin(time*(r?11:7));c=Math.cos(time*(r?22:14));
  add('hipsY',c*(r?0.016:0.008));add('hipsRoll',s*(r?0.030:0.018));
  add('spineYaw',-s*(r?0.035:0.020));add('spinePitch',r?0.045:0.012);
  add('headPitch',r?-0.030:-0.008);
 }else if(state==='jump'){
  b=bell(u);add('spinePitch',-0.05*b);add('kneeL',0.14*b);add('kneeR',0.18*b);add('headPitch',0.03*b);
 }else if(state==='land'){
  b=bell(Math.sqrt(clamp01(u)));add('hipsY',-0.055*b);add('kneeL',0.16*b);add('kneeR',0.16*b);add('spinePitch',0.07*b);
 }else if(state==='block'){
  b=bell(Math.sqrt(clamp01(u)));add('hipsY',-0.022*b);add('spinePitch',-0.05*b);add('kneeR',0.08*b);
 }else if(state==='hit'){
  b=bell(Math.pow(clamp01(u),0.45));add('spinePitch',-0.10*b);add('headPitch',-0.09*b);add('hipsRoll',0.04*b);add('spineYaw',-0.07*b);
 }else if(state==='dash'){
  b=bell(u);add('spinePitch',0.10*b);add('hipsY',-0.03*b);add('headPitch',-0.06*b);
 }else{
  s=Math.sin(time*1.9);c=Math.sin(time*1.9-0.6);
  add('hipsY',s*0.005);add('spinePitch',s*0.012);add('headPitch',-s*0.009);
  add('armPL',c*0.010);add('foreR',c*0.014);add('spineYaw',Math.sin(time*0.95)*0.010);
 }
 return pose;
};

/* Formas desenhadas no shader (nenhuma textura). A partir de HEAD são
 * segmentos esticados entre dois pontos do mundo. */
var GLOW=0,PETAL=1,RING=2,SPARK=3,FLAME=4,EYE=5,PUFF=6,ARC=7,LOTUS=8,VEIL=9,
    HEAD=11,THREAD=12,BOLT=13,TRAIL=14,FTRAIL=15,MASS=16;

var ARROW_STYLE={
 light:{petals:2,rings:1,trail:1.10,rate:10},
 med:{petals:3,rings:1,trail:1.25,rate:14},
 heavy:{petals:5,rings:3,trail:1.50,rate:26,gather:1},
 low:{petals:2,rings:1,trail:1.10,rate:14,ground:1},
 air:{petals:3,rings:1,trail:1.55,rate:16},
 paralyse:{petals:4,rings:1,trail:1.10,rate:12,bolt:1,gather:1},
 burning:{petals:3,rings:1,trail:1.25,rate:20,flame:1,gather:1},
 destroyer:{petals:4,rings:3,trail:1.35,rate:22,helix:1,gather:1},
 ophanin:{petals:5,rings:3,trail:1.50,rate:30,helix:1,eye:1,gather:1}
};

var VERT=[
'attribute vec4 a0;attribute vec4 a1;attribute vec4 a2;attribute vec4 a3;',
'varying vec2 vP;varying vec4 vA;varying vec4 vB;varying float vC;',
'void main(){',
' vP=position.xy;vA=vec4(a1.z,a1.w,a2.x,a2.y);vB=vec4(a2.z,a2.w,a3.x,a3.y);vC=1.;',
' vec4 mv=modelViewMatrix*vec4(a0.xyz,1.);',
' if(a1.z>10.5){',
'  vec4 mw=modelViewMatrix*vec4(a0.xyz+a3.xyz,1.);',
'  vec2 d=mw.xy-mv.xy;float l=max(length(d),.0001);d/=l;',
'  mv=mix(mv,mw,position.x*.5+.5);',
'  mv.xy+=d*position.x*a1.x+vec2(-d.y,d.x)*position.y*a1.y;',
'  vC=clamp(l/max(a1.y,.001),1.,40.);',
' }else{',
'  vec2 q=position.xy*a1.xy;float c=cos(a0.w);float s=sin(a0.w);',
'  mv.xy+=vec2(c*q.x-s*q.y,s*q.x+c*q.y);',
' }',
' gl_Position=projectionMatrix*mv;',
'}'].join('\n');

function fragSource(csChunk){return[
'uniform float uT;uniform float uGlow;',
'uniform vec3 uInk;uniform vec3 uDeep;uniform vec3 uMain;uniform vec3 uLight;uniform vec3 uPale;',
'varying vec2 vP;varying vec4 vA;varying vec4 vB;varying float vC;',
'float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
'float ns(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);',
' return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}',
// rampa só de rosas: tinta escura, profundo, choque, claro e pálido no miolo
'vec3 ramp(float h){h=clamp(h,0.,1.);',
' vec3 c=mix(uInk,uDeep,smoothstep(0.,.22,h));c=mix(c,uMain,smoothstep(.2,.48,h));',
' c=mix(c,uLight,smoothstep(.6,.84,h));return mix(c,uPale,smoothstep(.88,1.,h));}',
'void main(){',
' float s=vA.x;float a=0.;float h=.5;float sd=vB.x;float g=vB.y;',
' vec2 p=vP;float r=length(p);float k=p.x*.5+.5;float y=p.y;',
' if(s<.5){a=max(0.,1.-r);a*=a;h=.34+.24*a;}',
' else if(s<1.5){',
'  float t=y*.5+.5;float d=1.9*pow(max(t,0.),.6)*(1.-t)-abs(p.x);',
'  a=smoothstep(0.,.06,d);',
'  h=.46+.26*step(.06,p.x+(t-.5)*.5)+.1*t;',
'  h-=.12*(1.-smoothstep(0.,.05,abs(p.x)))*(1.-t);',
'  h=mix(.1,h,smoothstep(.04,.12,d));}',
' else if(s<2.5){',
'  float th=mix(.24,.04,g);float an=atan(p.y,p.x+.0001);',
'  float d=abs(r-(.97-th));a=1.-smoothstep(th*.35,th,d);',
'  a*=.6+.4*sin(an*3.+sd*6.28+uT*6.);h=.36+.4*(1.-smoothstep(0.,th*.6,d));}',
' else if(s<3.5){float d=1.-(sqrt(abs(p.x))+sqrt(abs(p.y)));a=smoothstep(0.,.1,d);h=.5+d*.5;}',
' else if(s<4.5){',
'  float t=y*.5+.5;float q=p.x+(ns(vec2(y*2.-uT*4.,sd*19.))-.5)*.8*t;',
'  float d=1.5*pow(max(t,0.),.45)*pow(max(1.-t,0.),.8)-abs(q)-g*.35;',
'  a=smoothstep(0.,.08,d);h=.2+.2*step(.08,d)+.2*step(.24,d)+.18*step(.42,d);}',
' else if(s<5.5){',
'  float d=g*.54*(1.-p.x*p.x)-abs(y);float ins=smoothstep(0.,.035,d);',
'  vec2 c=p-vB.zw*vec2(.36,.14);float ir=length(c);',
'  float ray=.5+.5*sin(atan(c.y,c.x+.0001)*14.+sd*20.);',
'  h=.13+.12*smoothstep(0.,.3,d);',
'  h=mix(h,.5+.2*ray*smoothstep(.1,.33,ir)+.12*smoothstep(.25,.33,ir),1.-smoothstep(.33,.36,ir));',
'  h=mix(h,.02,1.-smoothstep(.2,.24,length(c*vec2(2.8,.9))));',
'  h=mix(h,.92,1.-smoothstep(.04,.07,length(c-vec2(-.1,.1))));',
'  float ln=1.-smoothstep(.02,.07,abs(d));h=mix(h,.62,ln);',
'  float bd=max(ins,ln);h=mix(.42,h,bd);',
'  a=max(bd,(1.-smoothstep(0.,.3,-d))*.38)*(1.-smoothstep(.82,1.,abs(p.x)))*smoothstep(0.,.12,g);}',
' else if(s<6.5){float d=1.-r-ns(p*2.2+sd*9.)*.45-g*.5;a=smoothstep(0.,.22,d);h=.2+.18*step(.2,d)+.14*step(.42,d);}',
' else if(s<7.5){',
'  float d=min(1.-r,length(p+vec2(.35,0.))-.95);float an=atan(p.y,p.x+.0001);',
'  a=smoothstep(0.,.05,d)*(1.-smoothstep(.5,1.1,abs(an-mix(-.9,.9,g))));',
'  a*=.7+.3*ns(vec2(an*3.,r*16.+sd*9.));h=.32+d*2.6;}',
' else if(s<8.5){',
'  float an=atan(p.y,p.x+.0001)+sd*6.28;',
'  float d=.42+.55*pow(abs(cos(an*4.)),.7)-r;float e=.26+.36*pow(abs(sin(an*4.)),.7)-r;',
'  a=smoothstep(0.,.05,d)*smoothstep(g*1.15-.2,g*1.15,r+.001);',
'  h=mix(.1,.46,smoothstep(.03,.1,d));h=mix(h,.12,smoothstep(-.03,0.,e));',
'  h=mix(h,.68,smoothstep(.03,.08,e));h=mix(h,.88,1.-smoothstep(.1,.16,r));}',
' else if(s<9.5){',
'  float q=p.x-sin(y*2.2+sd*6.)*.18;float w=.5*(.55+.45*cos(y*1.5));',
'  float n=ns(vec2(q*7.,y*1.2-uT*2.+sd*7.));',
'  a=(1.-smoothstep(w*.5,w,abs(q)))*smoothstep(.25,.7,n)*(1.-smoothstep(.65,1.,abs(y)));h=.28+.34*n;}',
' else if(s<11.5){',
'  float d=2.6*pow(max(k,0.),.6)*(1.-k)-abs(y);a=smoothstep(0.,.08,d);',
'  h=mix(.12,.52+.34*smoothstep(.15,.6,d),smoothstep(.04,.2,d));}',
' else if(s<12.5){',
'  float q=y-sin(k*9.+uT*11.+sd*30.)*.35*sin(k*3.14159);float d=1.-abs(q)*2.;',
'  a=smoothstep(0.,.45,d)*step(k,g+.001);',
'  h=.28+.46*smoothstep(.1,1.,d)+.2*smoothstep(.85,1.,sin(k*12.-uT*14.+sd*6.));}',
' else if(s<13.5){',
'  float q=y-(ns(vec2(k*min(vC,14.)*.8+sd*40.,floor(uT*18.)+sd*7.))-.5)*1.5*sin(k*3.14159);',
'  float d=1.-abs(q)*3.2;a=smoothstep(0.,.4,d);h=.34+.5*smoothstep(.1,.9,d);}',
' else if(s<14.5){',
'  float d=pow(max(k,0.),.7)-abs(y);float n=ns(vec2(k*5.+uT*9.,y*4.+sd*9.));',
'  a=smoothstep(0.,.3,d)*k*(.6+.4*n);h=.24+.5*smoothstep(.2,1.,d)*k;}',
' else if(s<15.5){',
'  float q=y+(ns(vec2(k*5.+uT*8.,sd*9.))-.5)*1.1*(1.-k);',
'  float d=pow(max(k,0.),.6)*(.55+.45*ns(vec2(k*9.+uT*10.,step(0.,y)*5.+sd)))-abs(q);',
'  a=smoothstep(0.,.1,d)*smoothstep(0.,.12,k);h=.2+.2*step(.08,d)+.2*step(.26,d)+.16*step(.5,d);}',
' else{',
'  float n=ns(vec2(y*3.+sd*5.,k*min(vC,14.)*.9-uT*7.));',
'  float w=.66+.24*ns(vec2(k*3.-uT*3.,sd*3.));float e=clamp((k-.8)/.2,0.,1.);',
'  float d=w*sqrt(max(0.,1.-e*e))-abs(y)-(n-.5)*.25;',
'  a=smoothstep(0.,.08,d)*smoothstep(0.,.15,k);',
'  h=.14+.32*smoothstep(0.,.4,d)+.36*n*smoothstep(.1,.55,d);h=mix(h,floor(h*7.+.5)/7.,.6);}',
' a=clamp(a,0.,1.)*vA.y;if(a<.012)discard;',
' gl_FragColor=vec4(ramp(h+vA.z),1.);',
csChunk,
' gl_FragColor=vec4(gl_FragColor.rgb*a*mix(uGlow,1.,vA.w),a*vA.w);',
'}'].join('\n');}

/* Opções: groundY, planeZ, quality (0.4 a 1), tuning, stage, rim.
 * stage:false desliga o cenário daqui se o jogo já escurece/ilumina o dele. */
ASIF_EFFECTS.create=function(THREE,scene,opts){
 opts=opts||{};
 var tune={},key;
 for(key in ASIF_EFFECTS.tuning)tune[key]=ASIF_EFFECTS.tuning[key];
 if(opts.tuning)for(key in opts.tuning)tune[key]=opts.tuning[key];
 var GY=opts.groundY||0,PZ=opts.planeZ||0;
 var quality=opts.quality===undefined?1:Math.max(0.4,Math.min(1,opts.quality));
 var MAX=tune.maxSprites|0,n=0,time=0,disposed=false;
 var chunks=THREE.ShaderChunk||{};
 var cs=chunks.colorspace_fragment?'#include <colorspace_fragment>':chunks.encodings_fragment?'#include <encodings_fragment>':'';

 /* ---------- lote único de sprites ---------- */
 var geo=new THREE.InstancedBufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));
 geo.setIndex([0,1,2,0,2,3]);
 var arr=[],att=[],i;
 for(i=0;i<4;i++){
  arr[i]=new Float32Array(MAX*4);
  att[i]=new THREE.InstancedBufferAttribute(arr[i],4);
  if(att[i].setUsage)att[i].setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('a'+i,att[i]);
 }
 var A0=arr[0],A1=arr[1],A2=arr[2],A3=arr[3];
 var uni={uT:{value:0},uGlow:{value:tune.brilho},
  uInk:{value:new THREE.Color(0x4a0028)},
  uDeep:{value:new THREE.Color(ASIF_MOVEMENT.colorDeep)},
  uMain:{value:new THREE.Color(ASIF_MOVEMENT.color)},
  uLight:{value:new THREE.Color(ASIF_MOVEMENT.colorLight)},
  uPale:{value:new THREE.Color(ASIF_MOVEMENT.colorPale)}};
 function fxMaterial(uniforms,vert,frag){
  var m=new THREE.ShaderMaterial({uniforms:uniforms,vertexShader:vert,fragmentShader:frag,
   transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,
   blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,
   blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
  m.toneMapped=false;m.forceSinglePass=true;return m;
 }
 var mat=fxMaterial(uni,VERT,fragSource(cs));
 var mesh=new THREE.Mesh(geo,mat);
 mesh.name='asif-fx';mesh.frustumCulled=false;mesh.renderOrder=20;mesh.visible=false;
 scene.add(mesh);

 function put(shape,x,y,z,sx,sy,rot,alpha,heat,solid,seed,prog,ex,ey,ez){
  if(n>=MAX||alpha<=0.012)return;
  var o=n*4;n++;
  A0[o]=x;A0[o+1]=y;A0[o+2]=z;A0[o+3]=rot;
  A1[o]=sx;A1[o+1]=sy;A1[o+2]=shape;A1[o+3]=alpha>1?1:alpha;
  A2[o]=heat;A2[o+1]=solid;A2[o+2]=seed;A2[o+3]=prog;
  A3[o]=ex||0;A3[o+1]=ey||0;A3[o+2]=ez||0;A3[o+3]=0;
 }
 function seg(shape,x0,y0,z0,x1,y1,z1,width,alpha,heat,solid,seed,prog){
  put(shape,x0,y0,z0,0,width,0,alpha,heat,solid,seed,prog===undefined?1:prog,x1-x0,y1-y0,z1-z0);
 }

 /* ---------- cenário dos ultimates: fundo + chão em 1 draw call ---------- */
 var stage=null,stageUni=null;
 if(opts.stage!==false){
  var bz=-1.7,W=40,sg=new THREE.BufferGeometry();
  sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([
   -W,0,bz, W,0,bz, W,30,bz, -W,30,bz,
   -W,0.02,bz, W,0.02,bz, W,0.02,14, -W,0.02,14]),3));
  sg.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
  stageUni={uA:{value:0},uSolid:{value:1},uCx:{value:0},uC1:{value:new THREE.Color()},uC2:{value:new THREE.Color()}};
  stage=new THREE.Mesh(sg,fxMaterial(stageUni,
   'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   ['uniform float uA;uniform float uSolid;uniform float uCx;uniform vec3 uC1;uniform vec3 uC2;varying vec3 vW;',
    'void main(){float g=1.-smoothstep(0.,6.5,length(vec2(vW.x-uCx,vW.y*.45)));',
    ' gl_FragColor=vec4(mix(uC1,uC2,g),1.);',cs,
    ' gl_FragColor=vec4(gl_FragColor.rgb*uA,uA*uSolid);}'].join('\n')));
  stage.name='asif-stage';stage.frustumCulled=false;stage.renderOrder=19;stage.visible=false;
  scene.add(stage);
 }
 function setStage(mode,k,cx){
  if(!stage)return;
  stage.visible=k>0.01;if(!stage.visible)return;
  stage.position.set(cx,GY,PZ);stageUni.uCx.value=cx;
  if(mode==='ophanin'){
   stageUni.uC1.value.set(0x070105);stageUni.uC2.value.set(0x1f0312);
   stageUni.uSolid.value=1;stageUni.uA.value=ASIF_EFFECTS.ophaninEyes.darkness*k;
  }else{
   stageUni.uC1.value.set(ASIF_MOVEMENT.colorDeep);stageUni.uC2.value.set(ASIF_MOVEMENT.color);
   stageUni.uSolid.value=0.92;stageUni.uA.value=Math.min(0.75,0.58*tune.cenario)*k;
  }
 }

 /* ---------- partículas: pool circular fixo ---------- */
 var parts=[],pi=0;
 for(i=0;i<(tune.maxParticles|0);i++)parts.push({on:false});
 function rnd(a,b){return a+Math.random()*(b-a);}
 function cnt(v){return Math.max(1,Math.round(v*tune.petalas*quality));}
 function tick(rate,dt){return Math.random()<rate*dt*tune.petalas*quality;}
 function emit(shape,x,y,z,life,size,alpha){
  var p=parts[pi];pi=(pi+1)%parts.length;
  p.on=true;p.t=0;p.shape=shape;p.x=x;p.y=y;p.z=z;p.life=life;p.s0=size;p.s1=size;p.alpha=alpha;
  p.vx=0;p.vy=0;p.g=0;p.drag=1.5;p.rot=0;p.vr=0;p.asp=1;p.heat=0;p.solid=0.9;
  p.seed=Math.random();p.sway=0;p.ex=0;p.ey=0;p.pg=0;p.pv=0;
  return p;
 }
 function petal(x,y,z,vx,vy,size,life){
  var p=emit(PETAL,x,y,z,life,size,1);
  p.vx=vx;p.vy=vy;p.g=-1.1;p.drag=2.4;p.rot=rnd(0,6.28);p.vr=rnd(-5,5);
  p.asp=0.66;p.sway=rnd(0.3,0.9);p.solid=0.95;p.heat=rnd(-0.06,0.06);
  return p;
 }
 function gather(x,y,z,r){
  var a=rnd(0,6.28),life=0.32,p=petal(x+Math.cos(a)*r,y+Math.sin(a)*r,z,-Math.cos(a)*r/life,-Math.sin(a)*r/life,0.05,life);
  p.g=0;p.drag=0;p.sway=0;p.s1=0.02;
 }
 function drawParticles(dt){
  for(var j=0;j<parts.length;j++){
   var p=parts[j];if(!p.on)continue;
   p.t+=dt;if(p.t>=p.life){p.on=false;continue;}
   var u=p.t/p.life,dr=Math.max(0,1-p.drag*dt);
   p.vx*=dr;p.vy=p.vy*dr+p.g*dt;
   p.x+=(p.vx+(p.sway?Math.sin(p.t*7+p.seed*6.28)*p.sway:0))*dt;
   p.y+=p.vy*dt;p.rot+=p.vr*dt;
   if(p.shape===PETAL&&p.y<GY+0.025){p.y=GY+0.025;p.vy=0;p.vx*=0.9;p.vr*=0.9;}
   var s=p.s0+(p.s1-p.s0)*(1-(1-u)*(1-u)),al=p.alpha*(1-u*u),pr=p.pg?u:p.pv;
   if(p.shape>10.5)put(p.shape,p.x,p.y,p.z,0,s,0,al,p.heat,p.solid,p.seed,1,p.ex,p.ey,0);
   else{
    var sx=s*p.asp;
    if(p.shape===PETAL)sx*=0.35+0.65*Math.abs(Math.cos(p.t*7+p.seed*6.28));
    put(p.shape,p.x,p.y,p.z,sx,s,p.rot,al,p.heat,p.solid,p.seed,pr);
   }
  }
 }

 /* ---------- âncoras ---------- */
 var A={},F={},faceDir=0;
 var P={a:{x:0,y:GY,z:PZ},f:{x:2.5,y:GY,z:PZ},bow:{x:0,y:0,z:PZ},hand:{x:0,y:0,z:PZ},foot:{x:0,y:0,z:PZ}};
 function read(src,out){
  if(!src)return false;
  if(src.matrixWorld){var e=src.matrixWorld.elements;out.x=e[12];out.y=e[13];out.z=e[14];}
  else{out.x=src.x;out.y=src.y;out.z=src.z===undefined?PZ:src.z;}
  return true;
 }
 function facing(){return faceDir||(P.f.x>=P.a.x?1:-1);}
 function locate(){
  read(A.root,P.a);
  var d=faceDir||1;
  if(!read(F.root,P.f)){P.f.x=P.a.x+d*2.5;P.f.y=GY;P.f.z=P.a.z;}
  d=facing();
  var h=A.height||ASIF_MOVEMENT.height;
  if(!read(A.bow,P.bow)){P.bow.x=P.a.x+d*0.46;P.bow.y=P.a.y+h*0.68;P.bow.z=P.a.z+0.1;}
  if(!read(A.handR,P.hand)){P.hand.x=P.a.x+d*0.02;P.hand.y=P.a.y+h*0.70;P.hand.z=P.a.z+0.1;}
  if(!read(A.footR,P.foot)){P.foot.x=P.a.x+d*0.62;P.foot.y=P.a.y+h*0.50;P.foot.z=P.a.z+0.1;}
 }
 function foeH(){return F.height||1.8;}
 function moveDef(name){return ASIF_BASICS[name]||ASIF_SPECIALS[name];}

 /* ---------- flecha ---------- */
 function drawArrow(x,y,z,dx,dy,size,age,st,travel,seed){
  var L=0.66*size,w=0.095*size,px=-dy,py=dx,rot=Math.atan2(dy,dx),j,a,f,o,q;
  var hx=x+dx*L*0.5,hy=y+dy*L*0.5,tx=x-dx*L*0.5,ty=y-dy*L*0.5;
  put(GLOW,x,y,z-0.03,L*0.95,L*0.5,rot,0.42,0,0.3,seed,0);
  var tl=Math.min(travel,st.trail*size)+0.02;
  seg(st.flame?FTRAIL:TRAIL,x-dx*tl,y-dy*tl,z-0.02,x+dx*L*0.25,y+dy*L*0.25,z-0.02,
   w*(st.flame?2.1:1.55),0.88*tune.rastro,0,0.75,seed);
  // haste, ponta em botão de lótus e duas pétalas no lugar das penas
  seg(HEAD,tx,ty,z,hx,hy,z,w*0.55,1,0.08,0.95,seed);
  seg(HEAD,hx-dx*0.30*size,hy-dy*0.30*size,z+0.01,hx+dx*0.06*size,hy+dy*0.06*size,z+0.01,w*1.2,1,0.10,0.96,seed);
  for(j=-1;j<=1;j+=2)seg(HEAD,tx+dx*0.06*size,ty+dy*0.06*size,z,
   tx-dx*0.17*size+px*0.11*size*j,ty-dy*0.17*size+py*0.11*size*j,z,w*0.5,1,-0.04,0.95,seed);
  for(j=0;j<st.rings;j++){
   f=(age*2.2+j/st.rings)%1;o=L*(0.42-f*1.15);
   put(RING,x+dx*o,y+dy*o,z+0.02,0.055*size,(0.13+0.10*f)*size,rot,0.9*bell(f),0.05,0.8,seed,0.35);
  }
  for(j=0;j<st.petals;j++){
   a=age*9+j*6.283/st.petals;o=L*(0.12-0.15*j);q=0.165*size;
   f=0.8+0.2*Math.cos(a);
   put(PETAL,x+dx*o+px*Math.sin(a)*q,y+dy*o+py*Math.sin(a)*q,z+Math.cos(a)*q*0.6,
    0.036*size*f,0.058*size*f,rot+1.571+Math.sin(a)*0.6,1,0.03*Math.cos(a),0.95,seed,0);
  }
  if(st.helix)for(var h=0;h<2;h++){
   var lx=0,ly=0,lz=0;
   for(j=0;j<=6;j++){
    a=age*16-j*0.95+h*3.1416;o=L*(0.34-j*0.23);q=0.135*size*(0.45+0.55*Math.min(1,j/3));
    var cx=x+dx*o+px*Math.sin(a)*q,cy=y+dy*o+py*Math.sin(a)*q,cz=z+Math.cos(a)*q*0.7;
    if(j)seg(THREAD,cx,cy,cz,lx,ly,lz,0.030*size,1-j*0.11,0.04,0.85,seed);
    lx=cx;ly=cy;lz=cz;
   }
  }
  if(st.bolt)for(j=0;j<3;j++){
   a=(j-1)*0.10*size;
   seg(BOLT,tx-dx*0.22*size-px*a,ty-dy*0.22*size-py*a,z+0.03,hx+px*a*0.5,hy+py*a*0.5,z+0.03,0.12*size,0.95,0.05,0.8,seed+j*0.31);
  }
  if(st.flame)for(j=0;j<3;j++){
   o=L*(0.18-j*0.26);
   put(FLAME,x+dx*o,y+dy*o+0.07*size,z+0.02,0.06*size,(0.12+0.02*Math.sin(age*19+j*2))*size,-dx*0.55,0.95,0,0.85,seed+j*0.27,0);
  }
  if(st.eye)put(EYE,x+dx*L*0.12,y+dy*L*0.12,z+0.05,0.19*size,0.19*size,0,1,0.03,0.97,seed,1,dx*0.7,dy*0.7);
 }
 var arrows=[];
 for(i=0;i<6;i++)arrows.push({on:false,id:0});
 function drawArrows(dt){
  for(var j=0;j<arrows.length;j++){
   var s=arrows[j];if(!s.on)continue;
   s.age+=dt;
   if(s.age>4||(s.src&&s.src.isObject3D&&!s.src.parent)){s.on=false;continue;}
   if(s.src)read(s.src,s);
   drawArrow(s.x,s.y,s.z,s.dx,s.dy,s.size,s.age,s.st,s.age*s.speed,s.seed);
   if(s.st.ground)put(GLOW,s.x-s.dx*0.2,GY+0.03,s.z,0.55*s.size,0.055,0,0.7,0.08,0.4,s.seed,0);
   if(tick(s.st.rate,dt)){
    var p=petal(s.x-s.dx*0.3*s.size,s.y+rnd(-0.06,0.06)*s.size,s.z,s.dx*1.2,rnd(-0.2,0.6),0.040*Math.sqrt(s.size),0.5);
    if(s.st.flame){p.g=0.9;p.heat=0.1;}
   }
   if(s.st.bolt&&tick(14,dt)){p=emit(SPARK,s.x+rnd(-0.3,0.3),s.y+rnd(-0.14,0.14),s.z+0.04,0.12,0.06,1);p.rot=rnd(0,1.5);p.heat=0.08;}
  }
 }

 /* ---------- impacto proporcional ao dano que já existe ---------- */
 function burst(name,x,y,z,dir,blocked){
  var d=moveDef(name),w,j,p,a,v;
  if(name==='frontier')w=1.9;else if(name==='ophanin')w=1.7;
  else w=0.45+(d?d.dmg+(d.burnTicks||0)*(d.burnTickDmg||0):30)/110;
  if(blocked)w*=0.6;
  z+=0.12;
  p=emit(SPARK,x,y,z,0.10,0.36*w,1);p.s1=0.56*w;p.heat=0.06;p.rot=0.4;
  p=emit(RING,x,y,z,0.28,0.14*w,0.95);p.s1=0.72*w;p.pg=1;
  if(!blocked){p=emit(LOTUS,x,y,z-0.02,0.28,0.18*w,0.95);p.s1=0.50*w;p.pg=1;p.vr=1.5*dir;}
  if(w>1.05&&!blocked){p=emit(RING,x,y,z,0.38,0.10*w,0.8);p.s1=1.0*w;p.pg=1;p.asp=0.45;}
  for(j=cnt(5+9*w);j>0;j--){
   a=rnd(-1.15,1.15);v=rnd(1.2,3.6)*(0.7+0.4*w);
   petal(x,y,z,Math.cos(a)*v*dir,Math.sin(a)*v+0.7,rnd(0.036,0.062)*(0.8+0.25*w),rnd(0.45,0.85));
  }
  for(j=cnt(3+4*w);j>0;j--){
   a=rnd(0,6.28);v=rnd(0.18,0.36)*w;
   p=emit(name==='paralyse'?BOLT:TRAIL,x+Math.cos(a)*0.08,y+Math.sin(a)*0.08,z,rnd(0.12,0.2),name==='paralyse'?0.10:0.030*w,1);
   p.ex=Math.cos(a)*v;p.ey=Math.sin(a)*v;p.vx=p.ex*9;p.vy=p.ey*9;p.drag=6;p.heat=0.06;
  }
  if(name==='burning')for(j=cnt(5);j>0;j--){
   p=emit(FLAME,x+rnd(-0.2,0.2),y+rnd(-0.25,0.15),z,rnd(0.25,0.42),rnd(0.13,0.22),0.95);p.asp=0.6;p.vy=rnd(0.5,1.1);p.pg=1;
  }
 }

 /* ---------- arco: carga, disparo e chute ---------- */
 var mv={on:false};
 function charge(st,k,size,dt){
  var b=P.bow,h=P.hand,d=facing(),z=b.z+0.03;
  put(GLOW,b.x,b.y,z-0.05,(0.14+0.20*k)*size,(0.14+0.20*k)*size,0,0.5*k,0,0.3,0.3,0);
  seg(HEAD,h.x,h.y,h.z+0.02,b.x+d*0.20,b.y,z,0.050*size*(0.4+0.6*k),k,0.06,0.95,0.4);
  if(st.gather){
   var f=(time*2.6)%1;
   put(RING,b.x,b.y,z,(0.40-0.30*f)*size,(0.40-0.30*f)*size,0,0.75*k*bell(f),0,0.7,0.2,0.6);
   if(tick(24*k,dt))gather(b.x,b.y,z,rnd(0.35,0.55)*Math.sqrt(size));
  }
  if(st.bolt)seg(BOLT,h.x,h.y,z+0.02,b.x+d*0.18,b.y,z+0.02,0.13,0.95*k,0.05,0.8,0.6);
  if(st.flame)put(FLAME,b.x,b.y+0.09,z,0.07,0.15,0,0.9*k,0,0.85,0.5,0);
  if(st.helix)for(var j=0;j<2;j++){
   var a=time*13+j*3.1416;
   put(PETAL,b.x+Math.cos(a)*0.20*size,b.y+Math.sin(a)*0.20*size,z,0.030,0.050,a,k,0,0.95,0.1,0);
  }
 }
 function release(size){
  var b=P.bow,d=facing(),p,j;
  p=emit(RING,b.x+d*0.12,b.y,b.z+0.06,0.20,0.10*size,0.95);p.s1=0.30*size;p.asp=0.4;p.pg=1;
  p=emit(SPARK,b.x+d*0.14,b.y,b.z+0.07,0.08,0.20*size,1);p.heat=0.05;
  for(j=cnt(2+3*size);j>0;j--)petal(b.x,b.y+rnd(-0.2,0.2),b.z+0.04,-d*rnd(0.2,1.1),rnd(0,0.9),0.040,rnd(0.4,0.7));
 }
 function drawMove(dt){
  if(!mv.on)return;
  mv.t+=dt;var d=mv.def,u=mv.t/d.dur,k,j,a,dir=facing();
  if(u>=1){mv.on=false;return;}
  if(mv.name==='kick'){
   k=(u-d.a0+0.06)/(d.a1-d.a0+0.16);
   if(k>0&&k<1){
    put(ARC,P.foot.x-dir*0.14,P.foot.y,P.foot.z+0.06,0.58*dir,0.58,0,0.95*bell(k),0.02,0.85,0.3,k);
    put(ARC,P.foot.x-dir*0.20,P.foot.y,P.foot.z+0.04,0.44*dir,0.46,0,0.7*bell(k),-0.10,0.8,0.7,clamp01(k*0.85));
   }
   if(u>=d.a0&&!mv.rel){
    mv.rel=true;
    for(j=cnt(10);j>0;j--){a=rnd(-0.9,0.9);petal(P.foot.x,P.foot.y,P.foot.z+0.06,dir*Math.cos(a)*rnd(1.6,3.6),Math.sin(a)*2+0.4,rnd(0.038,0.058),rnd(0.4,0.7));}
   }
   return;
  }
  if(!d.proj)return;
  if(u<d.spawnU)charge(ARROW_STYLE[mv.name],smooth(u/d.spawnU),d.proj.size,dt);
  else if(!mv.rel){mv.rel=true;release(d.proj.size);}
 }

 /* ---------- dash ---------- */
 var ds={on:false};
 function drawDash(dt){
  if(!ds.on)return;
  ds.t+=dt;
  var a=P.a,h=A.height||ASIF_MOVEMENT.height,p,d=ds.dir;
  // imagem residual em véu: vai dos pés ao ombro, nunca chega no rosto
  while(ds.v<3&&ds.t>=ds.v*0.06){
   p=emit(VEIL,a.x-d*0.10,a.y+h*0.38,a.z-0.12,0.26,h*0.38,0.75-ds.v*0.12);
   p.asp=0.62;p.solid=0.7;p.rot=-d*0.16;p.vx=-d*0.3;ds.v++;
  }
  if(!ds.puff){ds.puff=true;for(var j=0;j<2;j++){p=emit(PUFF,a.x-d*0.1*j,a.y+0.10+j*0.08,a.z-0.05,0.34,0.16,0.55);p.s1=0.34;p.vx=-d*0.7;p.solid=0.7;p.pg=1;}}
  var c=Math.min(3,Math.ceil(100*dt*tune.petalas*quality));
  while(c-->0)petal(a.x-d*rnd(0,0.25),a.y+rnd(0.08,h*0.72),a.z+rnd(-0.15,0.1),-d*rnd(0.1,1.3),rnd(-0.1,1.0),rnd(0.038,0.060),rnd(0.5,0.9));
  if(ds.t>=ASIF_MOVEMENT.dash.duration)ds.on=false;
 }

 /* ---------- fios de prisão, usados no agarrão e no Ophanin ---------- */
 function wrap(al,electric){
  var f=P.f,h=foeH(),j;
  for(j=0;j<3;j++)put(RING,f.x,f.y+h*(0.24+0.24*j),f.z+0.24,(0.42-0.03*j)*(1+0.04*Math.sin(time*13+j)),0.10,
   0.10*Math.sin(time*5+j*2),al,electric?0.08:0.02,0.85,j*0.33,0.4);
 }
 var gr={phase:null,t:0};
 function drawGrab(dt){
  if(!gr.phase)return;
  gr.t+=dt;
  var hold=gr.phase==='hold',f=P.f,h=foeH(),d=facing(),j;
  var al=hold?smooth(gr.t/0.08):1-smooth((gr.t-0.30)/0.35),gw=hold?smooth(gr.t/0.14):1;
  if(gr.t>(hold?2.5:0.7)){gr.phase=null;return;}
  for(j=0;j<4;j++){
   var o=j%2?P.hand:P.bow;
   seg(THREAD,o.x,o.y,o.z+0.05,f.x-d*0.10,f.y+h*(0.26+0.16*j),f.z+0.15,0.045,al,0.03,0.85,j*0.27,gw);
  }
  wrap(al*gw,false);
  if(!hold&&tick(34,dt))petal(f.x+rnd(-0.2,0.2),f.y+rnd(0.2,h*0.8),f.z,rnd(-0.6,0.6),rnd(0,0.8),0.048,0.6);
 }

 /* ---------- Paralyse e Burning no oponente ---------- */
 var stat={paralyse:-1,burning:-1};
 function drawStatus(dt){
  var f=P.f,h=foeH(),t,al,j,p,left;
  if(stat.paralyse>=0){
   t=stat.paralyse+=dt;left=ASIF_EFFECTS.lotusParalyse.holdSeconds-t;
   if(left<=0){
    stat.paralyse=-1;
    for(j=cnt(8);j>0;j--)petal(f.x,f.y+h*0.5,f.z+0.15,rnd(-1.6,1.6),rnd(0.2,1.6),0.045,0.55);
   }else{
    al=smooth(t/0.15)*(left<0.45?0.45+0.55*Math.abs(Math.sin(t*26)):1);
    wrap(al,true);
    put(LOTUS,f.x,f.y+0.04,f.z+0.05,0.62,0.12,0,0.85*al,-0.04,0.8,0,0);
    for(j=0;j<4;j++){
     var sd=j%2?1:-1,y0=f.y+h*(j<2?0.24:0.48);
     seg(BOLT,f.x+sd*0.36,y0,f.z+0.26,f.x+sd*0.32,y0+h*0.24,f.z+0.26,0.13,al,0.06,0.85,j*0.23);
     seg(THREAD,f.x+sd*(0.34+0.22*(j>1?1:0)),f.y+0.03,f.z+0.18,f.x+sd*0.22,f.y+h*(j>1?0.48:0.24),f.z+0.18,0.032,al*0.9,0,0.85,j*0.41);
    }
    if(tick(16,dt)){p=emit(SPARK,f.x+rnd(-0.36,0.36),f.y+rnd(0.2,h*0.78),f.z+0.28,0.13,rnd(0.05,0.10),1);p.vx=rnd(-1,1);p.vy=rnd(-0.5,1);p.rot=rnd(0,1.5);p.heat=0.08;}
   }
  }
  if(stat.burning>=0){
   t=stat.burning+=dt;left=ASIF_EFFECTS.lotusBurning.burnSeconds-t;
   if(left<=0)stat.burning=-1;
   else{
    al=smooth(t/0.18)*smooth(left/0.4);
    for(j=0;j<6;j++){
     var hh=(0.27+0.05*Math.sin(time*9+j*1.9))*(j%2?1:0.85);
     put(FLAME,f.x+(j/5-0.5)*0.62,f.y+h*(0.04+0.09*(j%3))+hh,f.z+(j%2?0.22:-0.18),hh*0.55,hh,0.10*Math.sin(time*6+j),0.92*al,j%2?0:-0.06,0.82,j*0.17,0.25*(1-al));
    }
    put(GLOW,f.x,f.y+0.05,f.z,0.6,0.10,0,0.6*al,0,0.35,0,0);
    if(tick(15,dt)){p=petal(f.x+rnd(-0.32,0.32),f.y+rnd(0.2,h*0.6),f.z+0.2,rnd(-0.3,0.3),rnd(0.6,1.3),0.038,0.6);p.g=0.5;p.heat=0.10;}
   }
  }
 }

 /* ---------- Lotus Mark ---------- */
 var mk={on:false,t:0};
 function drawMark(dt){
  if(!mk.on)return;
  mk.t+=dt;
  var f=P.f,y=f.y+foeH()*0.64,z=f.z+0.30,e=smooth(mk.t/0.16),s=1+0.06*Math.sin(time*4)+(1-e)*0.8;
  put(GLOW,f.x,y,z-0.02,0.20,0.20,0,0.35*e,0,0.3,0,0);
  put(RING,f.x,y,z,0.145*s,0.145*s,time*0.8,0.8*e,0,0.8,0.2,0.7);
  put(PETAL,f.x,y,z+0.01,0.072*s,0.112*s,0.12*Math.sin(time*2),e,0.06,0.97,0,0);
 }

 /* ---------- ultimates ---------- */
 var ult={on:false},eyes=[],EN=ASIF_EFFECTS.ophaninEyes.eyes;
 for(i=0;i<EN;i++){
  if(!i){eyes.push({x:0,y:2.05,z:-1.5,s:1.25,r:0,d:0});continue;}
  var col=(i-1)%9,row=Math.floor((i-1)/9);
  eyes.push({x:(col-4)*1.05+(hash(i)-0.5)*0.6,y:0.55+row*1.05+(hash(i+50)-0.5)*0.5,
   z:-1.45+0.6*hash(i+90),s:0.13+0.24*hash(i+130)*hash(i+170),r:(hash(i+210)-0.5)*0.7,d:hash(i+250)});
 }
 var F_SHOT=0.56,F_FALL=0.66,F_LAND=0.78,O_SHOT=0.72;
 function landFrontier(){
  if(ult.done)return;
  ult.done=true;var x=ult.tx,z=P.f.z,j,p,a;
  burst('frontier',x,GY+0.55,z,facing(),false);
  for(j=0;j<2;j++){p=emit(RING,x,GY+0.05,z+0.1,0.45+j*0.15,0.05,0.95);p.s1=0.24+j*0.10;p.asp=7;p.pg=1;}
  for(j=0;j<3;j++){p=emit(PUFF,x+(j-1)*0.5,GY+0.18,z-0.3,0.55,0.25,0.7);p.s1=0.60;p.vx=(j-1)*1.3;p.pg=1;p.solid=0.75;}
  for(j=cnt(16);j>0;j--){a=rnd(0.3,2.84);petal(x+rnd(-0.4,0.4),GY+0.3,z+rnd(-0.3,0.2),Math.cos(a)*rnd(1.5,4),Math.sin(a)*rnd(2,5),rnd(0.05,0.08),rnd(0.8,1.3));}
 }
 function landOphanin(){
  if(ult.done)return;
  ult.done=true;burst('ophanin',P.f.x,P.f.y+foeH()*0.62,P.f.z,facing(),false);
 }
 function drawFrontier(dt){
  var U=ASIF_ULTIMATE_FRONTIER,t=ult.t,c=(t-U.dashDur)/U.cineDur,b=P.bow,d=facing(),k,j,a,z=b.z+0.05;
  if(t>=U.dashDur+U.cineDur+U.recoverDur){ult.on=false;setStage('',0,0);return;}
  if(c<0.6)ult.tx=ult.hit?P.f.x:P.a.x+d*U.reach;
  setStage('frontier',smooth((t-U.dashDur*0.5)/0.4)*(1-smooth((c-0.88)/0.12)),ult.tx);
  if(t<U.dashDur){
   k=t/U.dashDur;a=k*6.283*d;
   put(ARC,b.x,b.y,z,0.62,0.62,a,0.9*bell(k),0,0.8,0.2,0.5);
   put(ARC,b.x,b.y,z-0.02,0.48,0.48,a+3.1416,0.7*bell(k),-0.08,0.8,0.6,0.5);
   if(tick(36,dt))petal(b.x+Math.cos(a)*0.5,b.y+Math.sin(a)*0.5,z,-Math.sin(a)*1.6*d,Math.cos(a)*1.6*d,0.050,0.7);
   return;
  }
  if(c<F_SHOT){
   k=smooth(c/0.5);charge(ARROW_STYLE.destroyer,0.35+0.65*k,1.0+0.7*k,dt);
   for(j=0;j<4;j++){a=time*3+j*1.571;seg(THREAD,b.x+Math.cos(a)*0.62,b.y+Math.sin(a)*0.62,z,b.x,b.y,z,0.034,0.8*k,0,0.85,j*0.3);}
  }else if(c<F_SHOT+0.14){
   if(!ult.rel){ult.rel=true;release(1.7);ult.sx=b.x;ult.sy=b.y;}
   a=(c-F_SHOT)*U.cineDur;
   drawArrow(ult.sx+d*a*1.6,ult.sy+0.4+a*20,z,0.08*d,0.997,1.6,a,ARROW_STYLE.destroyer,a*20,0.4);
  }
  if(c>0.58&&c<F_LAND){
   k=smooth((c-0.58)/0.12);
   put(LOTUS,ult.tx,GY+0.05,P.f.z+0.05,1.05*k,0.20*k,0,0.85,-0.02,0.8,0,0);
   put(RING,ult.tx,GY+0.05,P.f.z+0.05,1.5-0.5*k,0.28-0.09*k,0,0.8*k,0,0.8,0.5,0.6);
  }
  // a massa fica atrás dos corpos para a silhueta dos dois continuar lendo
  if(c>=F_FALL&&c<0.94){
   k=clamp01((c-F_FALL)/(F_LAND-F_FALL));
   var y=GY+9*(1-k*k),fd=1-smooth((c-F_LAND-0.05)/0.11),w=1.12*(0.55+0.45*fd),mz=P.f.z-0.42;
   put(GLOW,ult.tx,y+1.2,mz-0.05,2.1,2.6,0,0.5*fd,0,0.35,0,0);
   seg(MASS,ult.tx-d*0.5,y+7.5,mz,ult.tx,y-0.1,mz,w,0.96*fd,0,0.93,0.3);
   for(j=0;j<2;j++)seg(TRAIL,ult.tx+(j?0.9:-0.9),y+4.5,mz+0.05,ult.tx+(j?0.75:-0.75),y+0.4,mz+0.05,0.10,0.85*fd,0,0.8,j*0.5);
   if(k<1&&tick(30,dt))petal(ult.tx+rnd(-0.9,0.9),y+rnd(0.5,2.5),P.f.z,rnd(-0.6,0.6),-1.5,0.060,0.8);
  }
  if(c>=F_LAND)landFrontier();
  if(c>=1){
   if(!ult.rec){ult.rec=true;var p=emit(PUFF,b.x,b.y,z,0.5,0.10,0.5);p.s1=0.26;p.vy=0.5;p.pg=1;p.solid=0.7;}
   if(tick(9,dt))petal(b.x+rnd(-0.2,0.2),b.y+rnd(-0.1,0.3),z,rnd(-0.3,0.3),0.1,0.042,0.9);
  }
 }
 function drawOphanin(dt){
  var U=ASIF_ULTIMATE_OPHANIN,E=ASIF_EFFECTS.ophaninEyes,t=ult.t-U.dashDur,c=t/U.cineDur,b=P.bow,f=P.f,h=foeH(),j,e;
  if(c>=1){if(!ult.done)landOphanin();if(ult.t>=U.dashDur+U.cineDur+U.recoverDur)ult.on=false;setStage('',0,0);return;}
  if(c<0)return;
  setStage('ophanin',smooth(c/0.07)*(1-smooth((c-0.94)/0.06)),f.x);
  var blink=1-0.98*bell((c-0.455)/0.04),shut=1-smooth((c-0.88)/0.07);
  for(j=0;j<eyes.length;j++){
   e=eyes[j];
   var ex=j?ult.mid+e.x:f.x,ey=GY+e.y,op=smooth((c-0.06-e.d*0.17)/0.07)*blink*shut;
   if(op<=0.01)continue;
   var gx=f.x-ex,gy=f.y+h*0.6-ey,gl=Math.max(0.8,Math.sqrt(gx*gx+gy*gy)),cr=Math.cos(e.r),sr=Math.sin(e.r);
   gx/=gl;gy/=gl;
   put(EYE,ex,ey,PZ+e.z,e.s,e.s,e.r,0.96,0,0.97,hash(j),op,cr*gx+sr*gy,-sr*gx+cr*gy);
  }
  var al=smooth((c-0.26)/0.05)*(1-smooth((c-0.84)/0.08)),gw=smooth((c-0.26)/0.08);
  if(al>0.01){
   for(j=0;j<7;j++){e=eyes[1+(j*5)%(eyes.length-1)];
    seg(THREAD,ult.mid+e.x,GY+e.y,PZ+e.z+0.05,f.x+(j%2?0.12:-0.12),f.y+h*(0.22+0.09*j),f.z+0.12,0.034,al*0.9,0,0.85,j*0.21,gw);}
   wrap(al*gw,false);
  }
  if(c>0.48&&c<O_SHOT)charge(ARROW_STYLE.ophanin,smooth((c-0.48)/0.18),E.shotScale,dt);
  if(c>=O_SHOT&&!ult.done){
   if(!ult.rel){ult.rel=true;ult.sx=b.x;ult.sy=b.y;ult.st=0;release(E.shotScale);}
   ult.st+=dt;
   var dx=f.x-ult.sx,dy=f.y+h*0.62-ult.sy,L=Math.max(0.01,Math.sqrt(dx*dx+dy*dy)),q=ult.st*E.shotSpeed/L;
   if(q>=1)landOphanin();
   else drawArrow(ult.sx+dx*q,ult.sy+dy*q,b.z+0.1,dx/L,dy/L,E.shotScale,ult.st,ARROW_STYLE.ophanin,ult.st*E.shotSpeed,0.4);
  }
 }

 /* ---------- contorno e sombra rosa no corpo, sem draw call extra ---------- */
 var rimmed=[],rimU={k:{value:tune.contorno},c:{value:new THREE.Color(ASIF_MOVEMENT.color)},s:{value:new THREE.Color(ASIF_MOVEMENT.colorDeep)}};
 function patchRim(m){
  if(!m||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return;
  for(var j=0;j<rimmed.length;j++)if(rimmed[j].m===m)return;
  var old=m.onBeforeCompile,oldKey=m.customProgramCacheKey;
  rimmed.push({m:m,old:old,key:oldKey});
  m.onBeforeCompile=function(sh,r){
   if(old)old.call(m,sh,r);
   sh.uniforms.uAsifK=rimU.k;sh.uniforms.uAsifC=rimU.c;sh.uniforms.uAsifS=rimU.s;
   sh.fragmentShader='uniform float uAsifK;uniform vec3 uAsifC;uniform vec3 uAsifS;\n'+
    sh.fragmentShader.replace('#include <tonemapping_fragment>',
    '{float aL=dot(gl_FragColor.rgb,vec3(.3,.59,.11));'+
    'gl_FragColor.rgb+=uAsifS*(1.-smoothstep(0.,.35,aL))*.07*uAsifK;'+
    'float aR=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);'+
    'aR=smoothstep(.58,.82,aR)*(.6+.4*clamp(normal.y,-1.,1.));'+
    'gl_FragColor.rgb=mix(gl_FragColor.rgb,uAsifC,clamp(aR*uAsifK,0.,.85));}\n#include <tonemapping_fragment>');
  };
  m.customProgramCacheKey=function(){return 'asifRim|'+(oldKey?oldKey.call(m):'');};
  m.needsUpdate=true;
 }

 /* ---------- envio para a GPU: só a parte usada dos buffers ---------- */
 function flush(){
  geo.instanceCount=n;
  if('maxInstancedCount' in geo)geo.maxInstancedCount=n;
  mesh.visible=n>0;
  if(!n)return;
  for(var j=0;j<4;j++){
   var t=att[j];
   if(t.clearUpdateRanges){t.clearUpdateRanges();t.addUpdateRange(0,n*4);}
   else if(t.updateRange){t.updateRange.offset=0;t.updateRange.count=n*4;}
   t.needsUpdate=true;
  }
 }

 var fx={
  /* asif:{root,bow,handR,footR,height}  foe:{root,height}
   * root = objeto na altura dos pés; bow = objeto do arco/mão esquerda. */
  attach:function(asif,foe){
   A=asif||{};F=foe||{};
   if(opts.rim!==false&&A.root&&A.root.traverse)A.root.traverse(function(o){
    if(!o.isMesh||!o.material)return;
    if(Array.isArray(o.material))o.material.forEach(patchRim);else patchRim(o.material);
   });
   locate();return fx;
  },
  /* 1 para a direita, -1 para a esquerda, 0 = olha para o oponente */
  face:function(d){faceDir=d>0?1:d<0?-1:0;},
  /* chamar no início do golpe: light, med, heavy, low, air, kick e especiais */
  move:function(name){var d=moveDef(name);if(!d)return;mv.on=true;mv.name=name;mv.def=d;mv.t=0;mv.rel=false;},
  cancelMove:function(){mv.on=false;},
  /* chamar quando o jogo cria o projétil. src = Object3D ou {x,y,z} vivo.
   * Retorna {move,hit,end}; dano e colisão continuam sendo do jogo. */
  arrow:function(name,dir,src){
   var d=moveDef(name),s=arrows[0],j;
   if(!d||!d.proj)return null;
   for(j=0;j<arrows.length;j++){if(!arrows[j].on){s=arrows[j];break;}if(arrows[j].age>s.age)s=arrows[j];}
   var v=d.proj,l=Math.sqrt(v.speed*v.speed+v.vy*v.vy),id=++s.id;
   dir=dir<0?-1:1;
   s.on=true;s.age=0;s.st=ARROW_STYLE[name];s.size=v.size;s.speed=l;s.dx=dir*v.speed/l;s.dy=v.vy/l;s.seed=Math.random();
   s.src=src||null;s.x=P.bow.x;s.y=P.bow.y;s.z=P.bow.z;read(src,s);
   function live(){return s.on&&s.id===id;}
   return{
    move:function(x,y,z){if(live()){s.src=null;s.x=x;s.y=y;if(z!==undefined)s.z=z;}},
    hit:function(x,y,z,blocked){
     if(!live())return;
     s.on=false;
     burst(name,x===undefined?s.x:x,y===undefined?s.y:y,z===undefined?s.z:z,dir,!!blocked);
     if(!blocked&&stat[name]!==undefined)stat[name]=0;
    },
    end:function(){if(live())s.on=false;}
   };
  },
  /* impacto avulso, por exemplo no chute */
  impact:function(name,x,y,z,dir,blocked){burst(name,x,y,z===undefined?PZ:z,dir<0?-1:1,!!blocked);},
  dash:function(dir){ds.on=true;ds.t=0;ds.v=0;ds.puff=false;ds.dir=dir<0?-1:1;},
  /* 'hold' ao prender, 'throw' ao arremessar, 'land' na queda, 'end' se cancelar */
  grab:function(phase){
   if(phase==='hold'||phase==='throw'){gr.phase=phase;gr.t=0;return;}
   gr.phase=null;
   if(phase!=='land')return;
   locate();var f=P.f,p,j,a;
   p=emit(RING,f.x,GY+0.05,f.z+0.1,0.36,0.04,0.95);p.s1=0.14;p.asp=6;p.pg=1;
   p=emit(PUFF,f.x,GY+0.12,f.z-0.1,0.4,0.18,0.6);p.s1=0.42;p.pg=1;p.solid=0.7;
   for(j=cnt(15);j>0;j--){a=rnd(0.3,2.84);petal(f.x,GY+0.12,f.z+0.1,Math.cos(a)*rnd(1,3),Math.sin(a)*rnd(1,2.8),rnd(0.04,0.06),rnd(0.5,0.9));}
  },
  /* liga/desliga o efeito no oponente se o jogo encerrar antes da hora */
  status:function(kind,on){if(stat[kind]!==undefined)stat[kind]=on===false?-1:0;},
  /* mark(true) marca; mark(false,true) consome com estouro; mark(false) some */
  mark:function(on,consumed){
   if(on){if(!mk.on){mk.on=true;mk.t=0;}return;}
   if(mk.on&&consumed){
    locate();var f=P.f,y=f.y+foeH()*0.64,z=f.z+0.32,p,j,a;
    p=emit(LOTUS,f.x,y,z,0.30,0.12,1);p.s1=0.36;p.pg=1;p.vr=2;
    p=emit(RING,f.x,y,z,0.26,0.10,0.9);p.s1=0.46;p.pg=1;
    for(j=cnt(9);j>0;j--){a=j*0.7;petal(f.x,y,z,Math.cos(a)*2,Math.sin(a)*2+0.4,0.052,0.6);}
   }
   mk.on=false;
  },
  /* 'frontier' ou 'ophanin'. hit:false = Frontier errou (longe ou no ar) */
  ultimate:function(id,o){
   if(id!=='frontier'&&id!=='ophanin')return;
   locate();mv.on=false;
   ult={on:true,id:id,t:0,hit:!(o&&o.hit===false),tx:P.f.x,mid:(P.a.x+P.f.x)/2,sx:P.bow.x,sy:P.bow.y,st:0,done:false,rel:false,rec:false};
  },
  /* opcional: chamar no quadro do dano para casar o impacto com o jogo */
  strike:function(){
   if(!ult.on||ult.done)return;
   if(ult.id==='frontier'){ult.t=Math.max(ult.t,ASIF_ULTIMATE_FRONTIER.dashDur+ASIF_ULTIMATE_FRONTIER.cineDur*F_LAND);landFrontier();}
   else{ult.t=Math.max(ult.t,ASIF_ULTIMATE_OPHANIN.dashDur+ASIF_ULTIMATE_OPHANIN.cineDur*O_SHOT);landOphanin();}
  },
  endUltimate:function(){ult.on=false;setStage('',0,0);},
  /* 1x por quadro, com o mesmo dt do jogo (0 no hitstop congela tudo) */
  update:function(dt){
   if(disposed)return;
   dt=Math.max(0,Math.min(0.05,dt||0));
   time=(time+dt)%62.8318;uni.uT.value=time;uni.uGlow.value=tune.brilho;
   rimU.k.value=tune.contorno*(ult.on&&ult.id==='ophanin'?1.2:1);
   n=0;locate();
   if(ult.on){ult.t+=dt;if(ult.id==='frontier')drawFrontier(dt);else drawOphanin(dt);}
   drawDash(dt);drawStatus(dt);drawGrab(dt);drawMove(dt);drawArrows(dt);drawMark(dt);drawParticles(dt);
   flush();
  },
  /* na tela de carregamento: compila os shaders e evita engasgo no 1º golpe */
  warmup:function(renderer,camera){
   var v=mesh.visible,s=stage&&stage.visible;
   mesh.visible=true;if(stage)stage.visible=true;
   renderer.compile(scene,camera);
   mesh.visible=v;if(stage)stage.visible=s;
  },
  /* fim de round/luta: apaga tudo na hora, sem vazar para a próxima */
  reset:function(){
   var j;
   for(j=0;j<parts.length;j++)parts[j].on=false;
   for(j=0;j<arrows.length;j++){arrows[j].on=false;arrows[j].src=null;}
   mv.on=false;ds.on=false;gr.phase=null;mk.on=false;ult.on=false;
   stat.paralyse=-1;stat.burning=-1;n=0;setStage('',0,0);flush();
  },
  /* saindo da luta de vez: libera memória e devolve os materiais originais */
  dispose:function(){
   if(disposed)return;
   fx.reset();disposed=true;
   scene.remove(mesh);geo.dispose();mat.dispose();
   if(stage){scene.remove(stage);stage.geometry.dispose();stage.material.dispose();}
   rimmed.forEach(function(r){r.m.onBeforeCompile=r.old;r.m.customProgramCacheKey=r.key;r.m.needsUpdate=true;});
   rimmed.length=0;A={};F={};
  },
  tuning:tune
 };
 return fx;
};

var api={GUARD_A:GUARD_A,ASIF_MOVEMENT:ASIF_MOVEMENT,ASIF_BASICS:ASIF_BASICS,ASIF_SPECIALS:ASIF_SPECIALS,ASIF_ULTIMATE_FRONTIER:ASIF_ULTIMATE_FRONTIER,ASIF_ULTIMATE_OPHANIN:ASIF_ULTIMATE_OPHANIN,ASIF_EFFECTS:ASIF_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.AsifAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);