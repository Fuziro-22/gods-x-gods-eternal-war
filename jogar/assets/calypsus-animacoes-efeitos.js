/* Gods X Gods: Eternal War — Calypsus: animações de movimento + efeitos visuais
 * Extraído do código real do jogo (teste-jogavel-reed-e-killios/index.html)
 * em 22/12/2026. NÃO inventa golpe, dano, alcance ou tempo: os keyframes,
 * durações, janelas ativas, alcances, empurrões, reações, cooldowns e
 * valores abaixo são os que já estão no jogo.
 * Calypsus: 1,74 m, 1.000 HP, velocidade normal (1,0x), deusa dos piratas
 * (panteão grego), metade titã, metade ninfa. Cor dela: vermelho-vinho
 * (0x95122f), vinho claro (0xd14d68) no núcleo/brilho, dash também
 * vermelho-vinho fluido e sensual (paleta 0xe87a92/0xd14d68/0xb01a3c/
 * 0x95122f/0x4d0516, largura 0,15, onda 7,5/0,17, viés de quadril).
 * ARMAS SÓ APARECEM NOS ATAQUES, mãos livres fora deles (idle, andar,
 * defesa, dash, entrada, vitória, agarrão, chute e Emerald Temptation
 * sem arma visível): espada pirata de mana azul na mão direita só nos
 * cortes (leve/baixo) e no Azure Wave Slash; pistola de mana divina na
 * mão esquerda só nos tiros (médio/pesado/aéreo) e no Pirate Heaven
 * Shot; alabarda de titã dourada SÓ nos ultimates — Titan Impact inteiro
 * (menos recuperação) e golpe final do Fortune Teller's Dance (a partir
 * de 2,55 s da cena; antes, espada 1,55-2,05 s e pistola 2,05-2,55 s).
 * Alabarda NUNCA nos especiais (bug que Pedro apontou). Aura de energia
 * amarela etérea poderosa envolvendo a alabarda só no Titan Impact; no
 * final do Fortune a alabarda segue dourada sem aura, como está.
 * ENTRADA (incluída como Pedro pediu na Eve): desfile sensual de 5,05 s
 * no código (mesmo tempo da entrada da Eve), ela caminhando sensualmente
 * em direção à câmera a entrada inteira, uma mão na cintura e a outra
 * livre, saindo do fundo do ponto dela (z -3,05) e vindo pra frente
 * (+3,75), onda azul de água se abrindo sob ela enquanto desfila, sem
 * flash/faíscas/pose parada; voz da entrada v4 aparada (4,8 s) toca aos
 * 0,15 s, caminhada termina aos 4,55 s, efeito da onda some aos 4,9 s,
 * entrada pulável como as outras, outro lutador invisível até a vez dele.
 * Não mudar tempo nem coreografia: a voz já está sincronizada com isso.
 * Básicos: corte rápido de espada, tiro de pistola, pesado = repetição
 * do médio (mesma animação de tiro Shooting Gun, dano maior), corte nas
 * pernas, tiro diagonal no ar e chute lateral sensual. Todos os
 * movimentos os mais sensuais possíveis, como já são, sem mudar
 * coreografia aprovada — ultimates SEM sensualidade.
 * Agarrão chave de coxa (5,6 s, dano total 87 = 3 apertos de 14 aos
 * 1,00/1,70/2,40 s + 45 da queda aos 4,05 s): Standing Jump nela
 * (0-0,75 s), cabeça dele entre as coxas apertando e provocando com o
 * quadril bem alto sem atravessar o corpo (0,75-2,9 s, oponente confuso
 * olhando pros lados), solta empurrando o peito dele (2,9-3,25 s),
 * Backflip fiel (3,25-4,30 s) enquanto ele cai de costas com a animação
 * de nocaute dele, e desfile sensual Walking de costas para longe dele
 * tirando onda (4,30-5,55 s) antes da guarda. Sem bundada/dança.
 * Especiais com cores próprias: Azure Wave Slash (onda/rajada de água
 * azul 0x1e9bff, profundo 0x0066d6, espuma 0xd8f4ff, que viaja a arena;
 * pular escapa), Pirate Heaven Shot (energia amarela etérea 0xffc21e,
 * núcleo 0xfff3c4, compacta e proporcional à pistola, mas poderosa) e
 * Emerald Temptation (verde 0x00e08a/0x5effc4, barreira circular arcana
 * de 2,15 m com anéis, runas e símbolos girando em camadas na frente
 * dela, que empurra pra longe; sem arma na mão nesse especial).
 * Especiais 1-2 fiéis aos FBX do Mixamo baixados por Pedro (Great Sword
 * Slash trecho 0,2-1,15 s; Shooting Gun trecho 0,85-2,35 s), não
 * refeitos na mão. Mira dos tiros alinhada na direção do oponente sem
 * mudar a animação baixada.
 * Ultimates: Titan Impact (Great Sword Jump Attack, alabarda de titã
 * dourada emanando energia amarela etérea poderosa, descendo e rachando
 * o chão, dano 260) e Fortune Teller's Dance (cenário escurece, ela
 * prevê o avanço, desvia, gira por trás, corta com a espada de água
 * azul, dispara a pistola nas costas e termina com golpe de alabarda de
 * titã — não chute — jogando ele longe, dano 299 = 260 + 15%).
 * Passiva Pirate's Fortune: acertar especial limpo devolve +15 de vida,
 * uma vez por especial, sem passar do máximo (não mexer na fórmula).
 * Clipes Mixamo existentes da Calypsus (assets/mixamo-clips.json):
 * idle, walk, walkback, run, jump, block, crouch, hit, ko, atkLight,
 * atkMed, atkHeavy, atkLow, atkAir, kick, azure, pistola, esmeralda,
 * titan, dodge, standingJump, backflip, twerk, victory, grabAtk,
 * grabThrown, grabCalypsusVictim.
 * Guarda parada aprovada: quadril empinado, mão na cintura, peito
 * empinado, sensual, mãos livres sem arma.
 *
 * ---------------------------------------------------------------------
 * CAMADA VISUAL (só visual, não lê nem altera dano/alcance/tempo).
 * Exportações iguais às de antes. As funções novas ficam penduradas em
 * CALYPSUS_EFFECTS como propriedades não enumeráveis (quem percorre o
 * objeto continua vendo só os efeitos antigos):
 *
 *   var FX = CalypsusAnimacoesEfeitos.CALYPSUS_EFFECTS;
 *   var fx = FX.criar(THREE, scene, {chao:0, qualidade:'media',
 *                     renderer:renderer, camera:camera, veu:false});
 *   fx.vestirCorpo(modeloDaCalypsus);          // contorno vinho + passiva
 *   fx.vestirArma('espada',   objetoEspada);   // usa a malha que já existe
 *   fx.vestirArma('pistola',  objetoPistola);  // e passa a controlar o
 *   fx.vestirArma('alabarda', objetoAlabarda); // visible dela
 *
 *   // todo frame (reaproveite o mesmo objeto ctx):
 *   // acao: light med heavy low air kick dash grab entrance idle walk...
 *   //       azureWaveSlash pirateHeavenShot emeraldTemptation
 *   //       titanImpact fortuneTellersDance
 *   // u: progresso 0..1 do golpe | t: segundos da cena (agarrão, entrada
 *   // e Fortune) | fase: 'dash' 'cine' 'recover' nos ultimates
 *   // x,y,z: pés dela | dir: 1 ou -1 | maoR,maoL,peR: ossos
 *   fx.quadro(dt, ctx);
 *
 *   fx.projetil('azureWaveSlash', pos, dir);   // todo frame com ele vivo;
 *                                              // parou de chamar, some
 *   fx.impacto('heavy', pos, dir);             // no instante do dano
 *   //  extras: grabAperto grabQueda fortuneEspada fortunePistola
 *   //          fortuneAlabarda
 *   fx.curar({x:0,y:0,z:0});                   // passiva
 *   fx.limpar();                               // fim de round/luta
 *   fx.descartar();                            // ao sair da luta de vez
 *   // opcional: somar fx.tremor.x / fx.tremor.y na câmera
 *   // opcional: FX.respirar(pose,'idle',tempo) depois do sampleKeys
 *   // veu:true só se o jogo não escurecer o cenário no Fortune sozinho
 */
(function(global){
'use strict';
/* AJUSTE FINO NO APARELHO: 1 = padrão, 0 = desligado, 1.3 = mais forte. */
var INTENSIDADE={particulas:1,rastro:1,borda:1,aura:1,tremor:1,assentamento:1};
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
/* Peso: só DEPOIS da janela ativa, segura a pose um instante e assenta o
 * corpo antes da guarda. Preparação, golpe, a0, a1 e dur não mudam. */
function assentar(m,delta){
  var k=INTENSIDADE.assentamento;if(!k)return;
  var a=m.a1,meio=a+(1-a)*0.40,pA=sampleKeys(m.keys,a),pM=sampleKeys(m.keys,meio),n;
  for(n in delta)pM[n]+=delta[n]*k;
  m.keys.splice(m.keys.length-1,0,[a,pA],[meio,pM]);
}
var GUARD_C = { hipsY: -0.10, hipsYaw: 0.22, hipsRoll: 0.10, armPL: 0.12, armPR: 0.78, foreL: 1.30, foreR: 0.78, abdL: 0.78, abdR: -0.15, armYawL: -0.30, armYawR: 0.15, thighL: 0.38, thighR: -0.30, kneeL: 0.42, kneeR: 0.26, toeL: 0.05, toeR: 0.24, spinePitch: -0.05, spineYaw: 0.26, headPitch: -0.05 };
var CALYPSUS_MOVEMENT={height:1.74,hp:1000,speedMultiplier:1.0,color:0x95122f,colorLight:0xd14d68,colorDash:0x95122f,weapons:{rule:'armas so aparecem nos ataques, maos livres fora deles',sword:{label:'espada pirata de mana azul',hand:'right',visibleIn:['light','low','azureWaveSlash','fortune 1.55-2.05s']},pistol:{label:'pistola de mana divina',hand:'left',visibleIn:['med','heavy','air','pirateHeavenShot','fortune 2.05-2.55s']},halberd:{label:'alabarda de tita dourada',hand:'right',visibleIn:['titanImpact (menos recuperacao)','fortune a partir de 2.55s'],neverIn:['especiais','idle','andar','defesa','dash','entrada','vitoria','agarrao','chute','emeraldTemptation'],aura:'energia amarela eterea poderosa envolvendo a alabarda so no Titan Impact; no final do Fortune, dourada sem aura'}},dash:{distance:1.55,duration:0.19,cooldown:0.50,visual:'rastro de luz vermelho-vinho fluido e sensual fluindo para tras, vies de quadril, sem assobio',fluid:{light:0xe87a92,bright:0xd14d68,mid:0xb01a3c,deep:0x95122f,dark:0x4d0516,width:0.15,waveSpeed:7.5,waveAmp:0.17,hipBias:true}},grab:{label:'chave de coxa',duration:5.6,damageTotal:87,damageSteps:[{at:1.00,dmg:14},{at:1.70,dmg:14},{at:2.40,dmg:14},{at:4.05,dmg:45}],visual:'Standing Jump nela, cabeca dele entre as coxas apertando e provocando com o quadril bem alto sem atravessar o corpo, oponente confuso olhando pros lados, solta empurrando o peito dele, Backflip enquanto ele cai de costas com a animacao de nocaute dele, desfile sensual Walking de costas para longe dele tirando onda antes da guarda; sem bundada/danca',clip:'standingJump+backflip+walk'},passive:{name:"Pirate's Fortune",healPerSpecialHit:15,visual:'acertar especial limpo devolve um pouco de vida (+15, uma vez por especial, sem passar do maximo); brilho vinho claro nela ao curar, sem mudar a formula'},entrance:{duration:5.05,voiceAt:0.15,voiceSeconds:4.8,walkEndsAt:4.55,fxHidesAt:4.9,visual:'desfile sensual caminhando em direcao a camera a entrada inteira, uma mao na cintura e a outra livre, saindo do fundo do ponto dela e vindo pra frente, onda azul de agua se abrindo sob ela enquanto desfila, sem flash/faiscas/pose parada, maos livres sem arma',clip:'walk'},clips:{idle:'idle',walk:'walk',walkback:'walkback',run:'run',jump:'jump',block:'block',crouch:'crouch',hit:'hit',ko:'ko',atkLight:'atkLight',atkMed:'atkMed',atkHeavy:'atkHeavy',atkLow:'atkLow',atkAir:'atkAir',kick:'kick',azure:'azure',pistola:'pistola',esmeralda:'esmeralda',titan:'titan',dodge:'dodge',standingJump:'standingJump',backflip:'backflip',twerk:'twerk',victory:'victory',grabAtk:'grabAtk',grabThrown:'grabThrown',grabCalypsusVictim:'grabCalypsusVictim'}};
var CALYPSUS_BASICS = {
  light: { label: 'corte rápido de espada', dur: 0.30, a0: 0.36, a1: 0.62, reach: 1.10, push: 1.7, react: 0.18, lunge: 0.6, power: 0.55, h: 'mid', anchor: 'handR', trailW: 0.09,
    keys: expandKeys([[0, GUARD_C], [0.32, { armPR: -0.65, foreR: 0.35, armYawR: -0.9, spineYaw: 0.42, hipsRoll: 0.16 }], [0.54, { armPR: 1.05, foreR: 0.08, armYawR: 0.8, spineYaw: -0.42, hipsYaw: -0.18, hipsRoll: -0.12, spinePitch: 0.14, thighL: 0.58, kneeL: 0.48, thighR: -0.44, kneeR: 0.30 }], [1, GUARD_C]]) },
  med: { label: 'tiro de pistola', dur: 0.44, a0: 0.42, a1: 0.68, reach: 0.95, push: 2.2, react: 0.22, lunge: 0.2, power: 0.72, h: 'mid', anchor: 'handL', spawnU: 0.52,
    proj: { speed: 6.4, vy: 0, y: 1.22, size: 0.85 },
    keys: expandKeys([[0, GUARD_C], [0.36, { armPL: 1.45, foreL: 0.05, abdL: 0.10, spineYaw: 0.38, hipsRoll: 0.18, headPitch: -0.08 }], [0.58, { armPL: 1.52, foreL: 0.05, spineYaw: 0.30, hipsY: -0.07 }], [1, GUARD_C]]) },
  heavy: { label: 'tiro forte de pistola', dur: 0.52, a0: 0.42, a1: 0.70, reach: 0.95, push: 4.8, react: 0.37, lunge: 0.2, power: 1.0, h: 'mid', anchor: 'handL', spawnU: 0.52,
    proj: { speed: 7.4, vy: 0, y: 1.22, size: 1.30 },
    keys: expandKeys([[0, GUARD_C], [0.36, { armPL: 1.45, foreL: 0.05, abdL: 0.10, spineYaw: 0.38, hipsRoll: 0.18, headPitch: -0.08 }], [0.58, { armPL: 1.52, foreL: 0.05, spineYaw: 0.30, hipsY: -0.07 }], [1, GUARD_C]]) },
  low: { label: 'corte nas pernas', dur: 0.42, a0: 0.40, a1: 0.64, reach: 1.14, push: 2.4, react: 0.24, lunge: 0.5, power: 0.66, h: 'low', anchor: 'handR', trailW: 0.09,
    keys: expandKeys([[0, GUARD_C], [0.34, { hipsY: -0.32, thighL: 0.78, kneeL: 1.05, thighR: 0.58, kneeR: 0.92, spinePitch: 0.30, hipsRoll: 0.14, armPR: -0.45 }], [0.56, { hipsY: -0.33, spinePitch: 0.34, armPR: 0.75, spineYaw: -0.40, hipsYaw: -0.20 }], [1, GUARD_C]]) },
  air: { label: 'tiro diagonal no ar', dur: 0.44, a0: 0.40, a1: 0.70, reach: 0.95, push: 2.4, react: 0.25, lunge: 0, power: 0.80, h: 'air', anchor: 'handL', spawnU: 0.50,
    proj: { speed: 5.2, vy: -3.2, y: 1.10, size: 0.9 },
    keys: expandKeys([[0, { armPL: 0.60, foreL: 0.60, thighL: 0.45, kneeL: 0.85, thighR: -0.30, kneeR: 0.55, hipsRoll: 0.12, spinePitch: -0.06 }], [0.52, { armPL: 1.30, foreL: 0.05, spinePitch: 0.24, hipsRoll: -0.10, thighL: 0.55, kneeL: 0.95, thighR: -0.38, kneeR: 0.65 }], [1, GUARD_C]]) },
  kick: { label: 'chute lateral sensual', dur: 0.48, a0: 0.42, a1: 0.66, reach: 1.22, push: 4.4, react: 0.29, lunge: 0.5, power: 0.80, h: 'mid', anchor: 'footR', trailW: 0.10,
    keys: expandKeys([[0, GUARD_C], [0.36, { thighR: 0.85, kneeR: 1.45, hipsYaw: 0.42, hipsRoll: 0.22, spineYaw: 0.30, spinePitch: -0.10, armPL: 0.35, foreL: 1.70, abdL: 0.65 }], [0.58, { thighR: 1.42, kneeR: 0.08, toeR: 0.30, hipsYaw: -0.30, hipsRoll: -0.14, spineYaw: -0.28, spinePitch: -0.16, headPitch: -0.10, armPR: -0.55, foreR: 0.45 }], [1, GUARD_C]]) }
};
CALYPSUS_BASICS.light.dmg=30;CALYPSUS_BASICS.med.dmg=55;CALYPSUS_BASICS.heavy.dmg=90;CALYPSUS_BASICS.kick.dmg=50;CALYPSUS_BASICS.low.dmg=45;CALYPSUS_BASICS.air.dmg=65;
var CALYPSUS_SPECIALS = {
  espada: { label: 'Azure Wave Slash', type: 'azureWave', dur: 0.95, a0: 0.48, a1: 0.82, spawnU: 0.72, cd: 0.9, push: 4.8, react: 0.40, power: 1.0, anchor: 'handR', trailW: 0.13,
    proj: { speed: 5.2, y: 1.02 },
    keys: expandKeys([[0, GUARD_C], [0.36, { armPR: -1.35, foreR: 0.25, spineYaw: 0.50, hipsRoll: 0.20, spinePitch: -0.14 }], [0.72, { armPR: 1.40, foreR: 0.05, spineYaw: -0.48, hipsYaw: -0.30, spinePitch: 0.22, thighL: 0.62, kneeL: 0.52, thighR: -0.50, kneeR: 0.32, hipsY: -0.12 }], [1, GUARD_C]]) },
  pistola: { label: 'Pirate Heaven Shot', type: 'pirateShot', dur: 0.85, a0: 0.42, a1: 0.74, spawnU: 0.53, cd: 0.45, push: 4.2, react: 0.38, power: 0.95, anchor: 'handL', trailW: 0.09,
    proj: { speed: 7.6, y: 1.28 },
    keys: expandKeys([[0, GUARD_C], [0.34, { armPL: 1.50, foreL: 0.05, abdL: 0.08, spineYaw: 0.40, hipsRoll: 0.20, headPitch: -0.08 }], [0.56, { armPL: 1.58, foreL: 0.05, spineYaw: 0.32, hipsY: -0.08 }], [1, GUARD_C]]) },
  esmeralda: { label: 'Emerald Temptation', type: 'repulse', dur: 0.95, a0: 0.42, a1: 0.72, spawnU: 0.46, cd: 1.1, push: 9.2, react: 0.44, power: 0.95, reach: 2.35, anchor: 'handR', trailW: 0.10, emerald: true,
    keys: expandKeys([[0, GUARD_C], [0.36, { armPR: -0.85, foreR: 0.40, armPL: 0.45, foreL: 0.80, spineYaw: 0.36, hipsRoll: 0.18 }], [0.62, { armPR: 1.55, foreR: 0.05, armPL: 0.85, foreL: 0.45, spineYaw: -0.30, spinePitch: 0.14, thighL: 0.56, kneeL: 0.50, hipsY: -0.11 }], [1, GUARD_C]]) }
};
CALYPSUS_SPECIALS.espada.dmg=115;CALYPSUS_SPECIALS.pistola.dmg=105;CALYPSUS_SPECIALS.esmeralda.dmg=65;
/* Assentamento pós-golpe (médio e pesado recebem o MESMO recuo). */
var RECUO_TIRO={armPL:0.10,spinePitch:-0.045,headPitch:-0.02,hipsY:-0.01};
assentar(CALYPSUS_BASICS.light,{spineYaw:-0.07,hipsRoll:-0.05,armYawR:0.12,hipsY:-0.015});
assentar(CALYPSUS_BASICS.med,RECUO_TIRO);
assentar(CALYPSUS_BASICS.heavy,RECUO_TIRO);
assentar(CALYPSUS_BASICS.low,{hipsY:-0.03,spineYaw:-0.06});
assentar(CALYPSUS_BASICS.air,{armPL:0.10,spinePitch:-0.05});
assentar(CALYPSUS_BASICS.kick,{hipsY:-0.025,hipsRoll:0.05,spinePitch:0.04});
assentar(CALYPSUS_SPECIALS.espada,{spineYaw:-0.08,spinePitch:0.05,hipsY:-0.025,kneeL:0.06});
assentar(CALYPSUS_SPECIALS.pistola,RECUO_TIRO);
assentar(CALYPSUS_SPECIALS.esmeralda,{armPR:-0.08,spinePitch:0.04,hipsY:-0.02});
var CALYPSUS_ULTIMATE_TITAN = {
  id: 'titanico', label: 'Titan Impact',
  dashDur: 0.45, cineDur: 2.3, recoverDur: 0.9, cd: 6,
  dashSpeed: 5.2, reach: 0.85, power: 1.0, anchor: 'handR', trailW: 0.13,
  dashKeys: expandKeys([[0, GUARD_C], [0.6, { armPR: -1.20, foreR: 0.30, spineYaw: 0.45, hipsRoll: 0.18, thighL: 0.55, kneeL: 0.45 }], [1, GUARD_C]]),
  cineKeys: expandKeys([[0, GUARD_C], [0.30, { armPR: -2.30, foreR: 0.25, armPL: -1.60, foreL: 0.40, spinePitch: -0.24, headPitch: -0.18, hipsY: 0.06, thighL: 0.45, kneeL: 0.85, thighR: -0.35, kneeR: 0.60 }], [0.52, { armPR: -2.45, foreR: 0.20, spineYaw: 0.55, hipsYaw: 0.40, spinePitch: -0.18 }], [0.72, { armPR: 1.55, foreR: 0.05, armPL: 1.20, foreL: 0.10, spinePitch: 0.42, hipsY: -0.22, thighL: 0.75, kneeL: 0.85, thighR: -0.45, kneeR: 0.40 }], [1, GUARD_C]]),
  recoverKeys: expandKeys([[0, { armPR: 0.80, foreR: 0.40, spinePitch: 0.26, hipsY: -0.10, hipsRoll: 0.12 }], [1, GUARD_C]])
};
CALYPSUS_ULTIMATE_TITAN.dmg=260;
var CALYPSUS_ULTIMATE_FORTUNE = {
  id: 'fortune', label: "Fortune Teller's Dance",
  dashDur: 0.01, cineDur: 3.4, recoverDur: 0.7, cd: 8,
  dashSpeed: 0, reach: 0, power: 1.0, anchor: 'handR', trailW: 0.12,
  weaponTimeline: [{from:1.55,to:2.05,weapon:'espada'},{from:2.05,to:2.55,weapon:'pistola'},{from:2.55,to:null,weapon:'alabarda'}],
  dashKeys: expandKeys([[0, GUARD_C], [1, GUARD_C]]),
  cineKeys: expandKeys([
    [0, GUARD_C],
    [0.18, { hipsY: -0.14, hipsYaw: 0.42, hipsRoll: 0.24, spineYaw: 0.38, spinePitch: -0.10, headPitch: -0.12, armPL: 0.30, foreL: 1.85, abdL: 0.62, thighL: 0.55, kneeL: 0.65, thighR: -0.35, kneeR: 0.45 }],
    [0.32, { hipsYaw: -0.55, spineYaw: -0.62, hipsRoll: -0.18, armPR: -0.85, foreR: 0.40, thighL: 0.70, kneeL: 0.85, thighR: 0.30, kneeR: 0.70 }],
    [0.46, { hipsYaw: 0.30, hipsRoll: 0.18, spineYaw: 0.30, armPL: 0.30, foreL: 1.85, abdL: 0.62, armPR: -1.20, foreR: 0.30, headPitch: -0.10 }],
    [0.54, { armPR: 1.45, foreR: 0.05, spineYaw: -0.48, hipsYaw: -0.30, spinePitch: 0.22, thighL: 0.62, kneeL: 0.52, thighR: -0.50, kneeR: 0.32, hipsY: -0.12 }],
    [0.68, { armPL: 1.52, foreL: 0.05, abdL: 0.08, spineYaw: 0.34, hipsRoll: 0.20, headPitch: -0.08, armPR: 0.30, foreR: 1.20 }],
    [0.84, { hipsY: -0.10, hipsYaw: -0.25, spineYaw: -0.30, spinePitch: 0.28, headPitch: 0.08, armPR: 1.55, foreR: 0.15, armPL: 0.90, foreL: 0.60, thighL: 0.50, kneeL: 0.50, thighR: -0.40, kneeR: 0.30 }],
    [1, GUARD_C]
  ]),
  recoverKeys: expandKeys([[0, { hipsRoll: 0.16, hipsYaw: 0.30, armPL: 0.30, foreL: 1.85, abdL: 0.62, headPitch: -0.08 }], [1, GUARD_C]])
};
CALYPSUS_ULTIMATE_FORTUNE.dmg=299;
var CALYPSUS_GRAB_KEYS = expandKeys([
  [0, GUARD_C],
  [0.056, { hipsY: -0.20, thighL: 0.70, kneeL: 1.05, thighR: 0.45, kneeR: 0.85, spinePitch: 0.18, armPL: -0.35, armPR: -0.35, foreL: 0.45, foreR: 0.45, hipsRoll: 0.12 }],
  [0.104, { hipsY: 0.36, thighL: 0.95, kneeL: 1.45, thighR: 0.85, kneeR: 1.35, toeL: 0.45, toeR: 0.45, spinePitch: 0.08, armPL: 0.95, armPR: 0.95, foreL: 0.55, foreR: 0.55 }],
  [0.145, { hipsY: 0.50, thighL: 1.18, kneeL: 1.98, thighR: 1.02, kneeR: 1.82, toeL: 0.30, toeR: 0.30, hipsRoll: 0.14, spinePitch: -0.12, spineYaw: 0.10, headPitch: -0.12, armPL: 0.30, foreL: 1.85, abdL: 0.62, armPR: 0.90, foreR: 0.45 }],
  [0.241, { hipsY: 0.47, thighL: 1.24, kneeL: 2.02, thighR: 1.08, kneeR: 1.88, hipsRoll: -0.17, spinePitch: -0.09, spineYaw: -0.13, headPitch: -0.10, armPL: 0.30, foreL: 1.85, abdL: 0.62, armPR: 0.55, foreR: 1.25 }],
  [0.338, { hipsY: 0.51, thighL: 1.16, kneeL: 1.95, thighR: 1.04, kneeR: 1.80, hipsRoll: 0.17, spinePitch: -0.13, spineYaw: 0.13, headPitch: -0.14, armPL: 0.30, foreL: 1.85, abdL: 0.62, armPR: 0.95, foreR: 0.50 }],
  [0.434, { hipsY: 0.47, thighL: 1.25, kneeL: 2.03, thighR: 1.09, kneeR: 1.89, hipsRoll: -0.16, spinePitch: -0.09, spineYaw: -0.12, headPitch: -0.16, armPL: 0.30, foreL: 1.85, abdL: 0.62, armPR: 0.60, foreR: 1.20 }],
  [0.514, { hipsY: 0.52, thighL: 1.22, kneeL: 2.00, thighR: 1.06, kneeR: 1.86, hipsRoll: 0.15, spinePitch: -0.14, spineYaw: 0.12, headPitch: -0.16, armPL: 0.30, foreL: 1.85, abdL: 0.62, armPR: 0.95, foreR: 0.45 }],
  [0.562, { hipsY: 0.34, thighL: 0.95, kneeL: 0.95, thighR: 0.72, kneeR: 0.80, toeL: 0.35, toeR: 0.35, hipsRoll: 0.06, spinePitch: -0.18, headPitch: -0.10, armPL: 0.85, foreL: 0.25, abdL: 0.15, armPR: 0.85, foreR: 0.25, abdR: 0.15 }],
  [0.611, { hipsY: 0.58, thighL: 0.88, kneeL: 1.55, thighR: 0.68, kneeR: 1.38, toeL: 0.48, toeR: 0.48, spinePitch: -0.14, headPitch: -0.08, armPL: -1.45, foreL: 0.45, abdL: 0.35, armPR: -1.45, foreR: 0.45, abdR: 0.35 }],
  [0.675, { hipsY: 0.30, thighL: 0.55, kneeL: 0.72, thighR: -0.30, kneeR: 0.45, toeL: 0.30, toeR: 0.38, spinePitch: 0.10, headPitch: -0.04, armPL: 0.55, foreL: 0.85, abdL: 0.30, armPR: 0.40, foreR: 1.05, abdR: 0.35 }],
  [0.723, { hipsY: -0.18, thighL: 0.70, kneeL: 1.02, thighR: 0.45, kneeR: 0.82, spinePitch: 0.22, headPitch: -0.06, hipsRoll: 0.10, armPL: 0.30, foreL: 1.85, abdL: 0.62, armPR: 0.55, foreR: 1.10, abdR: 0.40 }],
  [0.771, { hipsY: -0.08, thighL: 0.55, kneeL: 0.70, thighR: -0.28, kneeR: 0.40, hipsRoll: 0.16, spinePitch: -0.06, headPitch: -0.12, armPL: 0.30, foreL: 1.85, abdL: 0.62, armPR: 0.45, foreR: 1.25, abdR: 0.45 }],
  [0.804, GUARD_C],
  [1, GUARD_C]
]);
var CALYPSUS_GRAB_WHIFF_KEYS = expandKeys([
  [0, GUARD_C],
  [0.45, { hipsY: 0.08, thighL: 0.80, kneeL: 1.30, thighR: 0.80, kneeR: 1.30, armPL: 1.05, armPR: 1.05, foreL: 0.65, foreR: 0.65, spinePitch: 0.12 }],
  [1, GUARD_C]
]);
var CALYPSUS_EFFECTS={
 basics:{visual:'espada pirata de mana azul fluida nos cortes e pistola de mana divina nos tiros, so aparecendo no ataque; rastro legivel e impacto proporcional ao peso; pesado repetindo o tiro do medio mais forte; chute lateral sensual sem arma'},
 dash:{visual:'rastro de luz vermelho-vinho fluido e sensual fluindo para tras em ondas, vies de quadril, gotas de luz vinho, sem assobio'},
 grab:{visual:'chave de coxa sensual sem arma: salto nele, cabeca entre as coxas apertando com o quadril bem alto, oponente confuso, Backflip de soltura, ele cai de costas e ela desfila sensualmente de costas para longe tirando onda'},
 entrance:{visual:'desfile sensual em direcao a camera, uma mao na cintura e a outra livre, onda azul de agua se abrindo sob ela enquanto vem pra frente, maos livres sem arma, sem flash/faiscas/pose parada'},
 azureWaveSlash:{visual:'onda/rajada de agua azul liberada de verdade do corte da espada, crista crescente com espuma clara, corpo de agua atras e cauda de filetes/gotas, viajando a arena ate o oponente; respingo azul no impacto'},
 pirateHeavenShot:{visual:'rajada de energia amarela eterea saindo da pistola, nucleo compacto proporcional a arma com aneis etereos e cauda dourada, rapida e poderosa; estouro dourado no impacto'},
 emeraldTemptation:{visual:'barreira circular arcana verde na frente dela, circulo magico de 2,15 m com aneis, runas geometricas, triangulos e simbolos arcanos girando em camadas enquanto conjura, empurrando o oponente para longe; sem arma na mao'},
 titanImpact:{visual:'alabarda de tita dourada invocada emanando energia amarela eterea poderosa, descendo com golpe colossal que racha o chao, sem sensualidade'},
 fortuneTellersDance:{visual:'cenario escurece, ela preve o avanco, desvia, gira por tras, corta com a espada de agua azul, dispara a pistola de mana divina nas costas e termina com golpe de alabarda de tita dourada sem aura jogando ele longe; termina com alabarda, nao chute, sem sensualidade'},
 piratesFortune:{visual:'brilho vinho claro subindo nela ao acertar especial, leitura clara de que recuperou um pouco de vida'}
};

/* ===================== CAMADA VISUAL ===================== */
var AGUA=0,VINHO=1,OURO=2;
var GOTA=0,ESPUMA=1,FAISCA=2,POEIRA=3,ANEL=4,ESTOURO=5;
function hex(h){return[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255];}
/* [escuro, médio, claro] */
var PAL={
  agua:[hex(0x0066d6),hex(0x1e9bff),hex(0xd8f4ff)],
  ouro:[hex(0x9a5f08),hex(0xffc21e),hex(0xfff3c4)],
  verde:[hex(0x00603c),hex(0x00e08a),hex(0x5effc4)],
  vinho:[hex(0x4d0516),hex(0xb01a3c),hex(0xe87a92)],
  po:[hex(0x5a4430),hex(0x9a7a56),hex(0xc9a878)]
};
var APELIDO={espada:'azureWaveSlash',azure:'azureWaveSlash',azureWave:'azureWaveSlash',pistola:'pirateHeavenShot',pirateShot:'pirateHeavenShot',esmeralda:'emeraldTemptation',repulse:'emeraldTemptation',titanico:'titanImpact',titan:'titanImpact',fortune:'fortuneTellersDance',atkLight:'light',atkMed:'med',atkHeavy:'heavy',atkLow:'low',atkAir:'air'};
var DADOS={light:CALYPSUS_BASICS.light,med:CALYPSUS_BASICS.med,heavy:CALYPSUS_BASICS.heavy,low:CALYPSUS_BASICS.low,air:CALYPSUS_BASICS.air,kick:CALYPSUS_BASICS.kick,azureWaveSlash:CALYPSUS_SPECIALS.espada,pirateHeavenShot:CALYPSUS_SPECIALS.pistola,emeraldTemptation:CALYPSUS_SPECIALS.esmeralda};
/* Impacto proporcional ao peso de cada golpe. */
var IMPACTOS={
  light:{pal:'agua',forma:GOTA,n:6,tam:0.040,vel:2.2,grav:6,estouro:0.34},
  low:{pal:'agua',forma:GOTA,n:7,tam:0.042,vel:2.2,grav:7,estouro:0.32,po:3},
  med:{pal:'ouro',forma:FAISCA,n:6,tam:0.042,vel:2.6,grav:3,estouro:0.38},
  air:{pal:'ouro',forma:FAISCA,n:8,tam:0.045,vel:2.8,grav:3,estouro:0.42},
  heavy:{pal:'ouro',forma:FAISCA,n:14,tam:0.060,vel:4.0,grav:4,estouro:0.68,anel:0.60,tremor:0.045},
  kick:{pal:'vinho',forma:FAISCA,n:9,tam:0.048,vel:3.0,grav:3,estouro:0.46,anel:0.36,tremor:0.02},
  grabAperto:{pal:'vinho',forma:GOTA,n:4,tam:0.028,vel:1.2,grav:2,anel:0.34},
  grabQueda:{pal:'po',forma:GOTA,n:4,tam:0.030,vel:1.8,grav:7,anel:0.55,po:9,tremor:0.05},
  azureWaveSlash:{pal:'agua',forma:GOTA,n:18,tam:0.060,vel:3.6,grav:7,estouro:0.74,anel:0.70,espuma:7,tremor:0.05},
  pirateHeavenShot:{pal:'ouro',forma:FAISCA,n:16,tam:0.062,vel:4.6,grav:3,estouro:0.80,anel:0.80,tremor:0.05},
  emeraldTemptation:{pal:'verde',forma:FAISCA,n:16,tam:0.055,vel:4.4,grav:2,estouro:0.60,anel:0.95,tremor:0.04},
  titanImpact:{pal:'ouro',forma:FAISCA,n:20,tam:0.075,vel:5.2,grav:7,estouro:1.00,anel:1.20,po:12,tremor:0.13},
  fortuneEspada:{pal:'agua',forma:GOTA,n:14,tam:0.055,vel:3.4,grav:7,estouro:0.62,espuma:4,tremor:0.03},
  fortunePistola:{pal:'ouro',forma:FAISCA,n:11,tam:0.052,vel:3.8,grav:3,estouro:0.58,tremor:0.03},
  fortuneAlabarda:{pal:'ouro',forma:FAISCA,n:18,tam:0.068,vel:5.4,grav:6,estouro:0.95,anel:1.00,po:6,tremor:0.10}
};
var SAIDA_ONDA={pal:'agua',forma:GOTA,n:10,tam:0.045,vel:2.8,grav:7,estouro:0.40,espuma:4};
var EMPURRAO={pal:'verde',forma:FAISCA,n:8,tam:0.045,vel:3.4,grav:0,anel:1.10};

/* Única regra de arma visível: fora daqui, mão livre. */
function armaDaAcao(acao,t,fase){
  acao=APELIDO[acao]||acao;
  if(acao==='light'||acao==='low'||acao==='azureWaveSlash')return'espada';
  if(acao==='med'||acao==='heavy'||acao==='air'||acao==='pirateHeavenShot')return'pistola';
  if(acao==='titanImpact')return fase==='recover'?null:'alabarda';
  if(acao==='fortuneTellersDance'){
    if(fase==='recover'||fase==='dash')return null;
    var L=CALYPSUS_ULTIMATE_FORTUNE.weaponTimeline;
    for(var i=0;i<L.length;i++)if(t>=L[i].from&&(L[i].to===null||t<L[i].to))return L[i].weapon;
  }
  return null;
}

/* Vida no corpo por cima da pose, sem tocar na mão da cintura. */
function respirar(pose,estado,t,k){
  k=k===undefined?1:k;var p,q,e;
  if(estado==='idle'){
    p=Math.sin(t*1.9)*k;q=Math.sin(t*0.95)*k;
    pose.hipsY+=0.006*p;pose.hipsRoll+=0.022*q;pose.hipsYaw+=0.015*q;
    pose.spinePitch-=0.014*p;pose.spineYaw-=0.012*q;pose.headPitch+=0.010*p;pose.kneeL-=0.012*p;
  }else if(estado==='walk'||estado==='walkback'){
    p=Math.sin(t*7)*k;pose.hipsRoll+=0.045*p;pose.spineYaw-=0.035*p;pose.hipsY-=0.012*Math.abs(p);
  }else if(estado==='run'){
    p=Math.sin(t*11)*k;pose.hipsY-=0.020*Math.abs(p);pose.spinePitch+=0.05*k;pose.spineYaw-=0.04*p;
  }else if(estado==='jump'){
    pose.spinePitch-=0.03*k;pose.hipsRoll+=0.03*k;
  }else if(estado==='block'){
    p=Math.sin(t*3)*k;pose.hipsY-=0.020*k+0.004*p;pose.spinePitch+=0.03*k;
  }else if(estado==='hit'){
    e=Math.exp(-t*9)*k;pose.spinePitch-=0.16*e;pose.headPitch-=0.12*e;pose.hipsY-=0.05*e;
  }
  return pose;
}

/* ---------- shaders (cores saem exatas na tela, sem neon) ---------- */
var VS_UV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
var VS_PART=[
'attribute vec2 aCanto;attribute vec3 aCor;attribute vec4 aDado;',
'varying vec2 vC;varying vec3 vCor;varying vec2 vA;',
'void main(){',
' vC=aCanto;vCor=aCor;vA=aDado.zw;',
' vec2 e=vec2(1.0);',
' if(aDado.w<0.5)e=vec2(1.5,0.8);',
' else if(aDado.w>1.5&&aDado.w<2.5)e=vec2(2.4,0.42);',
' vec2 q=aCanto*e*aDado.x;',
' float c=cos(aDado.y);float s=sin(aDado.y);',
' vec4 mv=modelViewMatrix*vec4(position,1.0);',
' mv.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c);',
' gl_Position=projectionMatrix*mv;',
'}'].join('\n');
var FS_PART=[
'varying vec2 vC;varying vec3 vCor;varying vec2 vA;',
'void main(){',
' float f=vA.y;float r=length(vC);float m=0.0;float l=0.0;float soma=0.0;float d;',
' if(f<0.5){d=length(vec2(vC.x,vC.y*(2.0-vC.x)));m=1.0-smoothstep(0.84,1.0,d);l=1.0-d;}',
' else if(f<1.5){d=r+0.10*sin(vC.x*7.0)*sin(vC.y*8.0);m=1.0-smoothstep(0.74,0.92,d);l=1.0-d;}',
' else if(f<2.5){d=abs(vC.x)+abs(vC.y);m=1.0-smoothstep(0.78,1.0,d);l=1.0-d;soma=0.30;}',
' else if(f<3.5){m=(1.0-smoothstep(0.15,0.95,r))*0.60;l=0.5;}',
' else if(f<4.5){d=abs(r-0.80);m=1.0-smoothstep(0.09,0.18,d);l=1.0-d*6.0;}',
' else{float a=atan(vC.y,vC.x+0.0001);float k=0.42+0.55*pow(abs(cos(a*3.5)),5.0);d=r/k;m=1.0-smoothstep(0.86,1.0,d);l=1.0-d;soma=0.15;}',
' vec3 cor=mix(vCor*0.34,vCor,smoothstep(0.02,0.38,l));',
' cor=mix(cor,min(vCor*1.25+0.12,vec3(0.97)),smoothstep(0.55,0.95,l));',
' float al=m*vA.x;',
' gl_FragColor=vec4(cor*al,al*(1.0-soma));',
'}'].join('\n');
var VS_FITA='attribute vec4 aFita;varying vec4 vF;void main(){vF=aFita;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
var FS_FITA=[
'varying vec4 vF;uniform float uT;',
'void main(){',
' float x=vF.x;float y=vF.y;float o=sin(x*13.0-uT*11.0+y*5.0);',
' vec3 es;vec3 me;vec3 cl;vec3 cor;float m;float nuc;',
' if(vF.w<0.5){es=vec3(0.0,0.20,0.48);me=vec3(0.118,0.608,1.0);cl=vec3(0.847,0.957,1.0);}',
' else if(vF.w<1.5){es=vec3(0.302,0.020,0.086);me=vec3(0.690,0.102,0.235);cl=vec3(0.910,0.478,0.573);}',
' else{es=vec3(0.42,0.22,0.02);me=vec3(1.0,0.70,0.12);cl=vec3(1.0,0.91,0.60);}',
' if(vF.w>0.5&&vF.w<1.5){',
'  float b=1.0-abs(y*2.0-1.0);',
'  m=smoothstep(0.0,0.28,b-0.10*abs(o)*x);',
'  cor=mix(es,me,smoothstep(0.12,0.60,b));',
'  nuc=smoothstep(0.66,0.95,b+0.12*o)*0.85;',
' }else{',
'  m=smoothstep(0.0,0.40,y-0.12*x);',
'  cor=mix(es,me,smoothstep(0.15,0.65,y+0.10*o));',
'  nuc=smoothstep(0.78,0.92,y+0.04*o)*(1.0-x);',
' }',
' cor=mix(cor,cl,nuc);',
' float al=m*vF.z;',
' gl_FragColor=vec4(cor*al,al*0.92);',
'}'].join('\n');
var VS_ONDA=[
'uniform float uT;varying vec2 vUv;',
'void main(){',
' vUv=uv;vec3 p=position;',
' p.y+=(0.5+0.5*sin(p.x*6.0+uT*11.0))*0.045*uv.x;',
' p.x+=sin(p.y*7.0-uT*9.0)*0.022;',
' gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);',
'}'].join('\n');
var FS_ONDA=[
'varying vec2 vUv;uniform float uT;uniform float uA;',
'void main(){',
' float s=vUv.x;float v=vUv.y;',
' float n=sin(s*23.0-uT*9.0)*sin(v*9.0+s*11.0+uT*4.0);',
' float veio=smoothstep(0.35,0.75,sin(s*16.0-uT*12.0+v*7.0));',
' vec3 cor=mix(vec3(0.118,0.608,1.0),vec3(0.0,0.40,0.839),smoothstep(0.15,0.75,v+0.08*n));',
' cor=mix(cor,vec3(0.118,0.608,1.0),veio*0.55);',
' float esp=(1.0-smoothstep(0.10,0.26,v+0.09*n))*smoothstep(0.30,0.62,s);',
' esp=max(esp,smoothstep(0.90,0.97,s+0.02*n));',
' cor=mix(cor,vec3(0.847,0.957,1.0),esp*0.92);',
' cor=mix(cor,vec3(0.0,0.16,0.42),smoothstep(0.86,1.0,v)*0.85);',
' cor=mix(cor,vec3(0.0,0.22,0.55),(1.0-smoothstep(0.015,0.06,v))*0.80);',
' float al=uA*smoothstep(0.0,0.24,s+0.05*n)*0.95;',
' gl_FragColor=vec4(cor*al,al);',
'}'].join('\n');
var FS_TIRO=[
'uniform float uT;uniform float uForca;uniform float uA;varying vec2 vUv;',
'void main(){',
' vec2 p=vUv*2.0-1.0;',
' float cd=length(vec2((p.x-0.58)*2.35,p.y))/0.62;',
' float w=max(0.50*smoothstep(-1.0,0.58,p.x),0.02);',
' float ty=p.y+0.10*sin(p.x*9.0+uT*24.0)*(0.58-p.x);',
' float cau=(1.0-abs(ty)/w)*step(p.x,0.58);',
' float mc=smoothstep(0.0,0.30,cau)*smoothstep(-1.0,-0.25,p.x);',
' float mh=1.0-smoothstep(0.86,1.0,cd);',
' float m=max(mh,mc*0.92);',
' vec3 cor=mix(vec3(0.55,0.30,0.02),vec3(1.0,0.761,0.118),max(smoothstep(0.10,0.55,cau),1.0-smoothstep(0.55,0.92,cd)));',
' cor=mix(cor,vec3(1.0,0.953,0.769),max(1.0-smoothstep(0.30,0.55,cd),smoothstep(0.72,0.95,cau)*0.6));',
' for(int i=0;i<2;i++){',
'  float k=fract(uT*2.6+float(i)*0.5);',
'  float e=length(vec2((p.x-(0.45-k*1.15))*5.5,p.y*1.15));',
'  float n=(1.0-smoothstep(0.07,0.17,abs(e-0.78)))*(1.0-k)*uForca;',
'  m=max(m,n*0.9);cor=mix(cor,vec3(1.0,0.82,0.30),n);',
' }',
' m*=uA;',
' gl_FragColor=vec4(cor*m,m*0.85);',
'}'].join('\n');
var FS_CIRCULO=[
'uniform float uT;uniform float uFormar;uniform float uPulso;uniform float uA;varying vec2 vUv;',
'float ln(float d,float w){return 1.0-smoothstep(w,w+0.014,abs(d));}',
'float rl(float d){return 1.0-smoothstep(0.12,0.26,abs(d));}',
'vec2 gira(vec2 p,float a){float c=cos(a);float s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}',
'float poli(vec2 p,float n,float R){float a=atan(p.x,p.y)+3.14159;float s=6.28318/n;return cos(floor(0.5+a/s)*s-a)*length(p)-R;}',
'void main(){',
' vec2 p=vUv*2.0-1.0;float r=length(p);float a=atan(p.y,p.x);',
' float varre=fract(a/6.28318+0.25);',
' float mostra=1.0-smoothstep(uFormar*1.05-0.05,uFormar*1.05,varre);',
' float L=max(ln(r-0.955,0.016),ln(r-0.895,0.006))*mostra;',
' float g1=fract((a+uT*0.9)/6.28318)*18.0;float id=floor(g1);',
' vec2 q=vec2((fract(g1)-0.5)*4.4,(r-0.81)/0.055);',
' float h=fract(id*0.618);',
' float runa=rl(q.x+step(0.5,h)*0.7);',
' runa=max(runa,rl(q.y-q.x*(h-0.5)*1.8));',
' runa=max(runa,rl(q.y-(step(0.5,fract(id*0.37))*1.5-0.75)));',
' runa*=step(abs(q.x),1.0)*step(abs(q.y),1.0);',
' float tri=ln(poli(gira(p,-uT*1.3),3.0,0.335),0.010);',
' tri=max(tri,ln(poli(gira(p,uT*1.7),3.0,0.20),0.009));',
' float qd=ln(poli(gira(p,uT*0.6),4.0,0.48),0.006);',
' float g2=fract((a-uT*1.1)/6.28318)*6.0;',
' vec2 o=vec2((fract(g2)-0.5)*0.6126,r-0.585);',
' float sim=max(ln(length(o)-0.052,0.008),1.0-smoothstep(0.014,0.024,length(o)));',
' L=max(L,runa*0.95*mostra);',
' L=max(L,ln(r-0.725,0.008)*mostra);',
' L=max(L,max(max(tri,qd*0.7),sim)*smoothstep(0.35,0.80,uFormar));',
' float redem=0.5+0.5*sin(a*3.0+r*13.0-uT*7.0);',
' float disco=(1.0-smoothstep(0.70,0.73,r))*(0.22+0.16*redem)*uFormar;',
' float faixa=step(0.73,r)*(1.0-smoothstep(0.96,0.985,r))*0.42*mostra;',
' L=max(L,ln(r-uPulso,0.05)*(1.0-uPulso)*step(0.001,uPulso));',
' vec3 fundo=mix(vec3(0.0,0.16,0.11),vec3(0.0,0.55,0.36),redem*0.6);',
' vec3 cor=mix(fundo,vec3(0.203,0.945,0.666),L);',
' float al=max(L*0.95,disco+faixa)*uA;',
' gl_FragColor=vec4(cor*al,al*0.92);',
'}'].join('\n');
var VS_CHAO=[
'uniform float uT;uniform float uR;uniform float uAlt;varying vec2 vP;varying float vH;',
'void main(){',
' vP=position.xy;float h=(length(vP)-uR)/0.13;h=exp(-h*h);vH=h;',
' vec3 p=position;p.z+=h*uAlt*(0.8+0.2*sin(vP.x*9.0+vP.y*7.0+uT*6.0));',
' gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);',
'}'].join('\n');
var FS_CHAO=[
'uniform float uT;uniform float uR;uniform float uA;uniform float uModo;uniform float uFrio;',
'varying vec2 vP;varying float vH;',
'void main(){',
' float r=length(vP);float a=atan(vP.y,vP.x);vec3 cor;float m;',
' if(uModo<0.5){',
'  float b=r+0.025*sin(a*7.0+uT*3.0)+0.015*sin(a*13.0-uT*5.0);',
'  m=1.0-smoothstep(uR,uR+0.06,b);',
'  float on=sin(b*30.0-uT*8.0);',
'  cor=mix(vec3(0.0,0.40,0.839),vec3(0.118,0.608,1.0),smoothstep(-0.2,0.8,on));',
'  float esp=smoothstep(uR-0.13,uR-0.04,b)*(0.65+0.35*sin(a*19.0+uT*6.0));',
'  esp=max(esp,smoothstep(0.86,0.99,on)*0.35);',
'  cor=mix(cor,vec3(0.847,0.957,1.0),clamp(esp,0.0,1.0)*0.85);',
'  cor=mix(cor,vec3(0.0,0.20,0.50),smoothstep(uR,uR+0.04,b)*0.80);',
'  m*=0.55+0.40*smoothstep(0.10,uR,b);',
' }else{',
'  float g=a/6.28318*9.0;float id=mod(floor(g),9.0);float f=fract(g)-0.5;',
'  float z=(0.05*sin(r*24.0+id*7.0)+0.04*sin(r*11.0+id*3.1))*r*1.6;',
'  float d=abs(f*0.698*r+z);',
'  float comp=min(uR,0.92)*(0.65+0.35*fract(id*0.37+0.2));',
'  float w=0.034*max(1.0-r/comp,0.0);',
'  float fenda=(1.0-smoothstep(w,w+0.012,d))*step(0.001,w);',
'  float quente=(1.0-smoothstep(w*0.25,w*0.6+0.004,d))*step(0.004,w)*(1.0-uFrio);',
'  float choque=vH*(1.0-uFrio);',
'  cor=mix(vec3(0.12,0.06,0.02),vec3(1.0,0.76,0.12),quente);',
'  m=max(fenda,1.0-smoothstep(0.03,0.10,r));',
'  cor=mix(cor,vec3(0.62,0.44,0.24),choque*(1.0-fenda)*0.9);',
'  m=max(m,choque*0.55);',
' }',
' m*=uA;',
' gl_FragColor=vec4(cor*m,m);',
'}'].join('\n');
var FS_VEU='uniform float uA;varying vec2 vUv;void main(){float d=length(vUv*2.0-1.0);float a=uA*(0.80+0.20*smoothstep(0.2,1.0,d));gl_FragColor=vec4(vec3(0.045,0.010,0.030)*a,a);}';
var VS_ARMA=[
'varying vec3 vN;varying vec3 vV;varying vec3 vW;',
'void main(){',
' vec4 w=modelMatrix*vec4(position,1.0);vec4 mv=viewMatrix*w;',
' vN=normalize(normalMatrix*normal);vV=-mv.xyz;vW=w.xyz;',
' gl_Position=projectionMatrix*mv;',
'}'].join('\n');
var FS_ARMA=[
'uniform float uT;uniform float uSurge;uniform float uFluxo;uniform vec3 uEs;uniform vec3 uMe;uniform vec3 uCl;',
'varying vec3 vN;varying vec3 vV;varying vec3 vW;',
'void main(){',
' vec3 n=normalize(vN);float l=dot(n,normalize(vec3(0.35,0.80,0.50)))*0.5+0.5;',
' vec3 cor=mix(uEs,uMe,smoothstep(0.25,0.60,l));',
' cor=mix(cor,uCl,smoothstep(0.78,0.95,l)*0.8);',
' float b=pow(1.0-abs(dot(n,normalize(vV))),2.5);',
' float fl=smoothstep(0.55,1.0,sin(dot(vW,vec3(9.0,13.0,5.0))-uT*8.0))*uFluxo;',
' cor=mix(cor,uCl,clamp(fl*0.55+b*0.35+uSurge*0.6,0.0,0.85));',
' gl_FragColor=vec4(min(cor,vec3(0.96)),1.0);',
'}'].join('\n');
var VS_AURA=[
'uniform float uT;varying vec3 vN;varying vec3 vV;varying float vO;',
'void main(){',
' vec4 w=modelMatrix*vec4(position,1.0);vec4 mv=viewMatrix*w;',
' vN=normalize(normalMatrix*normal);',
' vO=sin(w.y*18.0+w.x*7.0-uT*14.0);',
' mv.xyz+=vN*0.055*(0.72+0.28*vO);vV=-mv.xyz;',
' gl_Position=projectionMatrix*mv;',
'}'].join('\n');
var FS_AURA=[
'uniform float uForca;varying vec3 vN;varying vec3 vV;varying float vO;',
'void main(){',
' float f=abs(dot(normalize(vN),normalize(vV)));',
' float a=clamp(smoothstep(0.0,0.55,f)*(0.62+0.18*vO)*uForca,0.0,0.9);',
' vec3 cor=mix(vec3(0.80,0.48,0.05),vec3(1.0,0.761,0.118),smoothstep(0.15,0.60,f));',
' cor=mix(cor,vec3(1.0,0.953,0.769),smoothstep(0.80,1.0,f)*0.45);',
' gl_FragColor=vec4(cor*a,a*0.70);',
'}'].join('\n');
var GLSL_CORPO=[
'{vec3 cN=normalize(normal);vec3 cV=normalize(vViewPosition);',
' float cB=pow(1.0-clamp(dot(cN,cV),0.0,1.0),2.6);',
' float cS=1.0-smoothstep(0.0,0.55,dot(gl_FragColor.rgb,vec3(0.3333)));',
' gl_FragColor.rgb+=vec3(0.16,0.02,0.06)*cS*0.35*uCalBorda;',
' gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(0.67,0.08,0.21),clamp(cB*uCalBorda,0.0,0.70));',
' gl_FragColor.rgb=min(gl_FragColor.rgb+vec3(0.82,0.30,0.41)*uCalCura*(cB*0.80+0.12),vec3(1.0));}'
].join('\n');

/* ---------- criação: tudo alocado uma vez só ---------- */
function criar(THREE,scene,op){
  op=op||{};
  var chao=op.chao||0,VOLTA=62.831853;
  var dens=INTENSIDADE.particulas*(op.qualidade==='baixa'?0.55:1);
  var tempo={value:0},raiz=new THREE.Group(),descarte=[],i,j;
  var v1=new THREE.Vector3(),v2=new THREE.Vector3(),v3=new THREE.Vector3();
  scene.add(raiz);

  function rd(a,b){return a+Math.random()*(b-a);}
  function taxa(q,dt){var n=q*dt*dens,k=Math.floor(n);return k+(Math.random()<n-k?1:0);}
  function ler(a,out){
    if(!a)return false;
    if(a.getWorldPosition)a.getWorldPosition(out);else out.set(a.x||0,a.y||0,a.z||0);
    return true;
  }
  function atributo(g,nome,arr,n,din){
    var b=new THREE.BufferAttribute(arr,n);
    if(din){if(b.setUsage)b.setUsage(THREE.DynamicDrawUsage);else b.dynamic=true;}
    if(g.setAttribute)g.setAttribute(nome,b);else g.addAttribute(nome,b);
    return b;
  }
  function material(vs,fs,un,lado){
    un.uT=tempo;
    var m=new THREE.ShaderMaterial({uniforms:un,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:lado===undefined?THREE.DoubleSide:lado,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
    descarte.push(m);return m;
  }
  function malha(g,m,ordem){
    var o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=ordem;o.visible=false;
    o.castShadow=false;o.receiveShadow=false;raiz.add(o);return o;
  }

  /* 1) Partículas: um draw call para todas as gotas, faíscas e poeira. */
  var CAP=op.qualidade==='baixa'?72:120,ST=18,P=new Float32Array(CAP*ST),vivos=0;
  var gP=new THREE.BufferGeometry(),pPos=new Float32Array(CAP*12),pCor=new Float32Array(CAP*12),pDad=new Float32Array(CAP*16),pCan=new Float32Array(CAP*8),pInd=new Uint16Array(CAP*6);
  for(i=0;i<CAP;i++){
    pCan.set([-1,-1,1,-1,1,1,-1,1],i*8);
    pInd.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);
  }
  var aPos=atributo(gP,'position',pPos,3,true),aCor=atributo(gP,'aCor',pCor,3,true),aDad=atributo(gP,'aDado',pDad,4,true);
  atributo(gP,'aCanto',pCan,2,false);gP.setIndex(new THREE.BufferAttribute(pInd,1));gP.setDrawRange(0,0);descarte.push(gP);
  var mPart=malha(gP,material(VS_PART,FS_PART,{}),6);

  function solta(x,y,z,vx,vy,vz,dur,tam,cor,forma,grav,arr,cresce){
    if(vivos>=CAP)return;
    var b=vivos*ST;vivos++;
    P[b]=x;P[b+1]=y;P[b+2]=z;P[b+3]=vx;P[b+4]=vy;P[b+5]=vz;P[b+6]=0;P[b+7]=dur;P[b+8]=tam;
    P[b+9]=forma===GOTA||forma===FAISCA?Math.atan2(vy,vx):Math.random()*6.28;P[b+10]=forma===POEIRA?rd(-1,1):0;
    P[b+11]=cor[0];P[b+12]=cor[1];P[b+13]=cor[2];P[b+14]=forma;P[b+15]=grav;P[b+16]=arr;P[b+17]=cresce;
  }
  function moverParticulas(dt){
    var n=0,b,f,k,al,tam,q,o,s;
    while(n<vivos){
      b=n*ST;f=P[b+14];P[b+6]+=dt;
      if(P[b+6]>=P[b+7]||(f<2.5&&P[b+4]<0&&P[b+1]<chao)){
        vivos--;if(n!==vivos)P.copyWithin(b,vivos*ST,vivos*ST+ST);continue;
      }
      s=Math.max(0,1-P[b+16]*dt);
      P[b+3]*=s;P[b+5]*=s;P[b+4]=P[b+4]*s-P[b+15]*dt;
      P[b]+=P[b+3]*dt;P[b+1]+=P[b+4]*dt;P[b+2]+=P[b+5]*dt;
      if(f===GOTA||f===FAISCA)P[b+9]=Math.atan2(P[b+4],P[b+3]);else P[b+9]+=P[b+10]*dt;
      k=P[b+6]/P[b+7];al=f===POEIRA?1-k:1-k*k*k;tam=P[b+8]*Math.max(0.1,1+P[b+17]*k);
      for(q=0;q<4;q++){
        o=(n*4+q)*3;pPos[o]=P[b];pPos[o+1]=P[b+1];pPos[o+2]=P[b+2];
        pCor[o]=P[b+11];pCor[o+1]=P[b+12];pCor[o+2]=P[b+13];
        o=(n*4+q)*4;pDad[o]=tam;pDad[o+1]=P[b+9];pDad[o+2]=al;pDad[o+3]=f;
      }
      n++;
    }
    mPart.visible=vivos>0;gP.setDrawRange(0,vivos*6);
    if(vivos){aPos.needsUpdate=true;aCor.needsUpdate=true;aDad.needsUpdate=true;}
  }

  /* 2) Rastros: três fitas num draw call só (0 arma/pé, 1 e 2 dash). */
  var NF=3,NP=20,F=[],gF=new THREE.BufferGeometry(),fPos=new Float32Array(NF*NP*6),fDad=new Float32Array(NF*NP*8),fInd=new Uint16Array(NF*(NP-1)*6),pi=0;
  for(i=0;i<NF;i++){
    F.push({n:0,dur:0.2,tipo:0,onda:0,d:new Float32Array(NP*7)});
    for(j=0;j<NP-1;j++){var qa=(i*NP+j)*2;fInd.set([qa,qa+1,qa+2,qa+1,qa+3,qa+2],pi);pi+=6;}
  }
  var aFP=atributo(gF,'position',fPos,3,true),aFD=atributo(gF,'aFita',fDad,4,true);
  gF.setIndex(new THREE.BufferAttribute(fInd,1));descarte.push(gF);
  var mFita=malha(gF,material(VS_FITA,FS_FITA,{}),4);

  function fita(k,tipo,dur,onda,ax,ay,az,bx,by,bz){
    var f=F[k],d=f.d;
    if(f.tipo!==tipo||f.onda!==onda)f.n=0;
    f.tipo=tipo;f.dur=dur;f.onda=onda;
    if(f.n<2||d[13]-d[6]>=0.012){d.copyWithin(7,0,(NP-1)*7);f.n=Math.min(f.n+1,NP);}
    d[0]=ax;d[1]=ay;d[2]=az;d[3]=bx;d[4]=by;d[5]=bz;d[6]=0;
  }
  function moverFitas(dt){
    var k,f,d,n,b,q,id,c,o,s,alguma=false,vs=CALYPSUS_MOVEMENT.dash.fluid.waveSpeed;
    for(k=0;k<NF;k++){
      f=F[k];d=f.d;
      for(n=0;n<f.n;n++)d[n*7+6]+=dt;
      while(f.n>0&&d[(f.n-1)*7+6]>f.dur)f.n--;
      if(f.n>1)alguma=true;
      for(n=0;n<NP;n++){
        b=Math.min(n,Math.max(f.n-1,0))*7;id=Math.min(d[b+6]/f.dur,1);q=(k*NP+n)*2;
        s=f.tipo===VINHO?id*0.42:0;c=f.tipo===VINHO?0:id*0.55;
        o=f.onda*Math.sin(d[b+6]*vs+n*0.45)*id;
        fPos[q*3]=d[b]+(d[b+3]-d[b])*s;
        fPos[q*3+1]=d[b+1]+(d[b+4]-d[b+1])*s+o;
        fPos[q*3+2]=d[b+2]+(d[b+5]-d[b+2])*s;
        fPos[q*3+3]=d[b+3]+(d[b]-d[b+3])*(s+c);
        fPos[q*3+4]=d[b+4]+(d[b+1]-d[b+4])*(s+c)+o;
        fPos[q*3+5]=d[b+5]+(d[b+2]-d[b+5])*(s+c);
        c=(f.n>1&&n<f.n)?Math.min((1-id)*INTENSIDADE.rastro,1)*0.92:0;
        fDad[q*4]=id;fDad[q*4+1]=1;fDad[q*4+2]=c;fDad[q*4+3]=f.tipo;
        fDad[q*4+4]=id;fDad[q*4+5]=0;fDad[q*4+6]=c;fDad[q*4+7]=f.tipo;
      }
    }
    mFita.visible=alguma;
    if(alguma){aFP.needsUpdate=true;aFD.needsUpdate=true;}
  }

  /* 3) Onda do Azure Wave Slash: crista em gancho, baixa e presa no chão. */
  var FORA=[[-1.25,0.03],[-0.95,0.16],[-0.62,0.38],[-0.30,0.72],[-0.02,0.98],[0.24,1.04],[0.44,0.93],[0.52,0.74]];
  var DENTRO=[[-1.25,0],[-0.90,0],[-0.50,0],[-0.10,0],[0.16,0.10],[0.20,0.38],[0.28,0.62],[0.50,0.72]];
  function curva(C,s,e){
    var n=C.length-1,k=Math.min(Math.floor(s*n),n-1),t=s*n-k;
    var a=C[Math.max(k-1,0)][e],b=C[k][e],c=C[k+1][e],d=C[Math.min(k+2,n)][e];
    return 0.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  }
  var NC=15,NV=6,gO=new THREE.BufferGeometry(),oPos=new Float32Array(NC*NV*3),oUv=new Float32Array(NC*NV*2),oInd=[];
  for(i=0;i<NC;i++)for(j=0;j<NV;j++){
    var sO=i/(NC-1),vO=j/(NV-1),kO=i*NV+j,fx0=curva(FORA,sO,0),fy0=curva(FORA,sO,1);
    oPos[kO*3]=fx0+(curva(DENTRO,sO,0)-fx0)*vO;
    oPos[kO*3+1]=Math.max(0,fy0+(curva(DENTRO,sO,1)-fy0)*vO);
    oPos[kO*3+2]=Math.sin(Math.PI*vO)*0.16*(0.4+0.6*sO);
    oUv[kO*2]=sO;oUv[kO*2+1]=vO;
    if(i<NC-1&&j<NV-1)oInd.push(kO,kO+1,kO+NV,kO+1,kO+NV+1,kO+NV);
  }
  atributo(gO,'position',oPos,3,false);atributo(gO,'uv',oUv,2,false);gO.setIndex(oInd);descarte.push(gO);
  var uOnda={uA:{value:1}},mOnda=malha(gO,material(VS_ONDA,FS_ONDA,uOnda),3),ondaViva=0,ondaT=0;

  /* 4) Tiros, círculo, chão e véu. */
  var gQ=new THREE.PlaneGeometry(1,1),gC=new THREE.CircleGeometry(1,32),gR=new THREE.RingGeometry(0.02,1,40,7);
  descarte.push(gQ,gC,gR);
  var tiros=[];
  for(i=0;i<2;i++){
    var uTi={uForca:{value:i},uA:{value:1}};
    tiros.push({u:uTi,vivo:0,o:malha(gQ,material(VS_UV,FS_TIRO,uTi),5)});
  }
  var uCirc={uFormar:{value:0},uPulso:{value:0},uA:{value:0}},mCirc=malha(gC,material(VS_UV,FS_CIRCULO,uCirc),3),circVivo=0;
  var uChao={uR:{value:0.3},uAlt:{value:0},uA:{value:0},uModo:{value:0},uFrio:{value:0}},mChao=malha(gR,material(VS_CHAO,FS_CHAO,uChao),1),aguaViva=0,fendaT=-1;
  mChao.rotation.x=-Math.PI/2;
  var uVeu={uA:{value:0}},mVeu=malha(gQ,material(VS_UV,FS_VEU,uVeu),0),veuAlvo=0;
  mVeu.scale.set(18,10,1);

  /* 5) Armas (malhas do próprio jogo) e corpo. */
  var ARM={},auras=[],corpos=[];
  var CORARMA={espada:[0x003a8c,0x1e9bff,0xd8f4ff,1],pistola:[0x331c0c,0xcc9438,0xfff3c4,0.45],alabarda:[0x66360a,0xeda824,0xffe694,0.30]};
  var matAura=material(VS_AURA,FS_AURA,{uForca:{value:INTENSIDADE.aura}},THREE.BackSide);
  function vetor(h){var c=hex(h);return new THREE.Vector3(c[0],c[1],c[2]);}
  function acharPonta(obj,ms){
    var c0=new THREE.Vector3(),p=new THREE.Vector3(),best=null,md=-1,k,e,s,bb;
    obj.updateMatrixWorld(true);obj.getWorldPosition(c0);
    for(k=0;k<ms.length;k++){
      ms[k].geometry.computeBoundingBox();bb=ms[k].geometry.boundingBox;
      for(e=0;e<3;e++)for(s=0;s<2;s++){
        p.set((bb.min.x+bb.max.x)/2,(bb.min.y+bb.max.y)/2,(bb.min.z+bb.max.z)/2);
        p.setComponent(e,(s?bb.max:bb.min).getComponent(e));
        ms[k].localToWorld(p);
        var dd=p.distanceTo(c0);if(dd>md){md=dd;best=p.clone();}
      }
    }
    return best?obj.worldToLocal(best):null;
  }
  function vestirArma(tipo,obj){
    var c=CORARMA[tipo];if(!c||!obj||ARM[tipo])return;
    var ms=[],k;obj.traverse(function(o){if(o.isMesh&&o.geometry)ms.push(o);});
    if(!ms.length)return;
    var un={uT:tempo,uSurge:{value:0},uFluxo:{value:c[3]},uEs:{value:vetor(c[0])},uMe:{value:vetor(c[1])},uCl:{value:vetor(c[2])}};
    var m=new THREE.ShaderMaterial({uniforms:un,vertexShader:VS_ARMA,fragmentShader:FS_ARMA,side:THREE.DoubleSide});
    descarte.push(m);
    var a={obj:obj,un:un,ms:ms,antes:[],ponta:acharPonta(obj,ms)};
    for(k=0;k<ms.length;k++){
      a.antes.push(ms[k].material);ms[k].material=m;
      if(tipo==='alabarda'){
        var au=new THREE.Mesh(ms[k].geometry,matAura);au.visible=false;au.renderOrder=2;au.castShadow=false;
        ms[k].add(au);auras.push(au);
      }
    }
    obj.visible=false;ARM[tipo]=a;
  }
  function mostrarArma(tipo,dt){
    for(var k in ARM){
      var a=ARM[k],v=k===tipo;
      if(v&&!a.obj.visible)a.un.uSurge.value=1;
      a.obj.visible=v;a.un.uSurge.value=Math.max(0,a.un.uSurge.value-dt/0.12);
    }
  }
  function ligarAura(v){for(var k=0;k<auras.length;k++)auras[k].visible=v;}
  var uBorda={value:INTENSIDADE.borda},uCura={value:0};
  function patchMaterial(m){
    for(var k=0;k<corpos.length;k++)if(corpos[k].m===m)return;
    var antes=m.onBeforeCompile,chaveAntes=m.customProgramCacheKey,ch='';
    try{ch=chaveAntes?String(chaveAntes.call(m)):'';}catch(e){ch='';}
    corpos.push({m:m,antes:antes,chave:chaveAntes});
    m.onBeforeCompile=function(sh,r){
      if(antes)antes.call(m,sh,r);
      var f=sh.fragmentShader;
      if(f.indexOf('#include <normal_fragment_begin>')<0||f.indexOf('#include <dithering_fragment>')<0||!/vViewPosition|lights_(phong|toon|lambert)_pars_fragment/.test(f))return;
      sh.uniforms.uCalBorda=uBorda;sh.uniforms.uCalCura=uCura;
      sh.fragmentShader='uniform float uCalBorda;\nuniform float uCalCura;\n'+f.replace('#include <dithering_fragment>',GLSL_CORPO+'\n#include <dithering_fragment>');
    };
    m.customProgramCacheKey=function(){return'calypsusVinho|'+ch;};
    m.needsUpdate=true;
  }
  function vestirCorpo(obj){
    if(!obj)return;
    var daArma=[],k;for(k in ARM)daArma=daArma.concat(ARM[k].ms);
    obj.traverse(function(o){
      if(!o.isMesh||!o.material||o.material.isShaderMaterial||daArma.indexOf(o)>=0)return;
      if(Array.isArray(o.material))o.material.forEach(patchMaterial);else patchMaterial(o.material);
    });
  }

  /* ---------- emissores ---------- */
  var tremor={x:0,y:0},tremF=0;
  function explosao(cf,x,y,z,dir){
    var p=PAL[cf.pal],n=Math.ceil(cf.n*dens),k,a,v;
    if(cf.estouro){
      solta(x,y,z+0.12,0,0,0,0.15,cf.estouro*0.50,p[1],ESTOURO,0,0,0.7);
      solta(x,y,z+0.14,0,0,0,0.10,cf.estouro*0.26,p[2],ESTOURO,0,0,0.5);
    }
    if(cf.anel)solta(x,y,z+0.10,0,0,0,0.24,cf.anel*0.40,p[1],ANEL,0,0,1.5);
    for(k=0;k<n;k++){
      a=rd(-1.2,1.2);v=cf.vel*rd(0.5,1.2);
      solta(x,y,z+rd(-0.1,0.1),Math.cos(a)*v*dir,Math.sin(a)*v+0.6,rd(-0.4,0.4),rd(0.22,0.44),cf.tam*rd(0.6,1.3),k%3?p[1]:p[2],cf.forma,cf.grav,1.8,-0.4);
    }
    if(cf.espuma)for(k=0;k<Math.ceil(cf.espuma*dens);k++)
      solta(x+rd(-0.15,0.15),y+rd(-0.2,0.2),z+rd(0,0.1),dir*rd(0.2,1.4),rd(0.3,1.5),0,rd(0.25,0.42),rd(0.05,0.10),p[2],ESPUMA,4,1.5,-0.3);
    if(cf.po)for(k=0;k<Math.ceil(cf.po*dens);k++){
      a=k%2?1:-1;
      solta(x+a*rd(0,0.3),chao+0.07,z+rd(-0.2,0.2),a*rd(0.6,2.0),rd(0.1,0.6),0,rd(0.35,0.65),rd(0.10,0.18),PAL.po[1],POEIRA,0,2.5,1.4);
    }
    if(cf.tremor)tremF=Math.max(tremF,cf.tremor*INTENSIDADE.tremor);
  }
  function pontaDe(tipo,mao){
    if(!ler(mao,v1))return 0;
    var a=ARM[tipo];
    if(a&&a.ponta){
      if(a.obj.updateWorldMatrix)a.obj.updateWorldMatrix(true,false);
      v2.copy(a.ponta);a.obj.localToWorld(v2);return 2;
    }
    v2.copy(v1);return 1;
  }
  function rastroArma(cor,dur,tipo,mao,larg){
    var r=pontaDe(tipo,mao);if(!r)return false;
    if(r===2)fita(0,cor,dur,0,v2.x,v2.y,v2.z,v1.x+(v2.x-v1.x)*0.3,v1.y+(v2.y-v1.y)*0.3,v1.z+(v2.z-v1.z)*0.3);
    else fita(0,cor,dur,0,v1.x,v1.y+larg,v1.z,v1.x,v1.y-larg,v1.z);
    return true;
  }
  function clarao(mao,dir,tam,n){
    if(!ler(mao,v1))return;
    var x=v1.x+dir*0.20,k;
    solta(x,v1.y,v1.z+0.05,0,0,0,0.10,tam,PAL.ouro[1],ESTOURO,0,0,0.6);
    solta(x,v1.y,v1.z+0.07,0,0,0,0.07,tam*0.5,PAL.ouro[2],ESTOURO,0,0,0.4);
    for(k=0;k<Math.ceil(n*dens);k++)
      solta(x,v1.y,v1.z,dir*rd(1.2,3.0),rd(-0.7,0.9),0,rd(0.12,0.22),rd(0.020,0.034),PAL.ouro[1],FAISCA,1,2,-0.5);
  }

  /* ---------- roteiro visual de cada ação ---------- */
  var atual='',faseAtual='',uAntes=-1,tAntes=-1,tAcao=0,novo=false,uAg=0,tAg=0,VAZIO={};
  function cruzou(s){return uAntes<s&&uAg>=s;}
  function cruzouT(s){return tAntes<s&&tAg>=s;}
  function cortar(dt,u,t,dir,c){
    var m=DADOS[atual],azul=atual==='azureWaveSlash',n;
    if(novo)F[0].n=0;
    if(u>=m.a0-0.10&&u<=m.a1+0.04&&rastroArma(AGUA,azul?0.20:0.15,'espada',c.maoR,m.trailW)){
      for(n=taxa(azul?55:26,dt);n>0;n--)
        solta(v2.x,v2.y,v2.z,dir*rd(0.2,1.4),rd(-0.2,1.1),rd(-0.2,0.2),rd(0.18,0.32),rd(0.016,0.032),n%2?PAL.agua[1]:PAL.agua[2],GOTA,6,1,-0.3);
      if(atual==='low')for(n=taxa(30,dt);n>0;n--)
        solta(v2.x+rd(-0.1,0.1),chao+0.05,v2.z,dir*rd(0.3,1.3),rd(0.3,0.8),0,rd(0.18,0.28),rd(0.025,0.05),PAL.agua[2],ESPUMA,4,1.5,-0.3);
    }
    if(azul&&cruzou(m.spawnU)&&pontaDe('espada',c.maoR))explosao(SAIDA_ONDA,v2.x,Math.max(v2.y,chao+0.3),v2.z,dir);
  }
  function atirar(dt,u,t,dir,c){
    var m=DADOS[atual],esp=atual==='pirateHeavenShot',n,a;
    if(esp&&u>0.10&&u<m.spawnU&&ler(c.maoL,v1))for(n=taxa(48,dt);n>0;n--){
      a=rd(0,6.28);
      solta(v1.x+dir*0.18+Math.cos(a)*0.20,v1.y+Math.sin(a)*0.20,v1.z+0.04,-Math.cos(a)*1.4,-Math.sin(a)*1.4,0,0.13,0.018,PAL.ouro[1],FAISCA,0,0,-0.5);
    }
    if(cruzou(m.spawnU))clarao(c.maoL,dir,esp?0.26:0.15*m.proj.size+0.03,esp?9:(atual==='heavy'?8:4));
  }
  var ACOES={
    light:cortar,low:cortar,azureWaveSlash:cortar,
    med:atirar,heavy:atirar,air:atirar,pirateHeavenShot:atirar,
    kick:function(dt,u,t,dir,c){
      var m=DADOS.kick,n;if(novo)F[0].n=0;
      if(u>=m.a0-0.10&&u<=m.a1+0.04&&ler(c.peR,v1)){
        fita(0,VINHO,0.17,0,v1.x,v1.y+m.trailW,v1.z,v1.x,v1.y-m.trailW,v1.z);
        for(n=taxa(20,dt);n>0;n--)solta(v1.x,v1.y,v1.z,dir*rd(0,0.8),rd(-0.2,0.6),0,0.24,rd(0.016,0.028),PAL.vinho[2],GOTA,2,1,-0.4);
      }
    },
    dash:function(dt,u,t,dir,c){
      var fl=CALYPSUS_MOVEMENT.dash.fluid,x=c.x||0,y=(c.y||chao)+0.92,z=(c.z||0)-0.10,w=fl.width,n;
      if(novo){F[1].n=0;F[2].n=0;}
      fita(1,VINHO,0.42,fl.waveAmp,x,y+w,z,x,y-w,z);
      fita(2,VINHO,0.30,-fl.waveAmp*0.7,x,y-0.34+w*0.45,z+0.04,x,y-0.34-w*0.45,z+0.04);
      for(n=taxa(48,dt);n>0;n--)
        solta(x-dir*rd(0,0.3),y+rd(-0.45,0.15),z+rd(0,0.1),-dir*rd(0.3,1.2),rd(-0.1,0.5),0,rd(0.26,0.46),rd(0.016,0.034),n%2?PAL.vinho[1]:PAL.vinho[2],GOTA,1.2,1.5,-0.5);
    },
    grab:function(dt,u,t,dir,c){
      var x=c.x||0,y=(c.y||chao)+0.90,z=(c.z||0)-0.12;
      if(novo){F[0].n=0;F[1].n=0;}
      if(t<0.75)fita(1,VINHO,0.26,0.05,x,y+0.09,z,x,y-0.09,z);
      else if(t>=3.25&&t<=4.30&&ler(c.peR,v1))fita(0,VINHO,0.22,0,v1.x,v1.y+0.07,v1.z,v1.x,v1.y-0.07,v1.z);
    },
    entrance:function(dt,u,t,dir,c){
      var fimFx=CALYPSUS_MOVEMENT.entrance.fxHidesAt;
      if(t>=fimFx)return;
      var x=c.x||0,z=c.z||0,ab=1-Math.pow(1-Math.min(t/1.1,1),3),fim=t<fimFx-0.45?1:Math.max(0,(fimFx-t)/0.45),n,a,r;
      fendaT=-1;aguaViva=2;mChao.visible=true;mChao.position.set(x,chao+0.015,z);mChao.scale.set(1.45,1.45,1);
      uChao.uModo.value=0;uChao.uR.value=0.30+0.52*ab+0.035*Math.sin(t*6.2);
      uChao.uAlt.value=0.10*ab*fim;uChao.uA.value=fim*Math.min(t/0.25,1);
      for(n=taxa(13*fim,dt);n>0;n--){
        a=rd(0,6.28);r=1.45*uChao.uR.value;
        solta(x+Math.cos(a)*r,chao+0.08,z+Math.sin(a)*r,Math.cos(a)*0.4,rd(0.4,0.9),Math.sin(a)*0.4,rd(0.30,0.45),rd(0.022,0.045),PAL.agua[2],ESPUMA,3.5,0.5,-0.3);
      }
      if(Math.floor(t/0.52)!==Math.floor(tAntes/0.52))for(n=0;n<Math.ceil(4*dens*fim);n++){
        a=rd(0,6.28);
        solta(x+Math.cos(a)*0.18,chao+0.04,z+Math.sin(a)*0.18,Math.cos(a)*0.9,rd(0.7,1.2),Math.sin(a)*0.9,0.34,rd(0.016,0.028),PAL.agua[1],GOTA,6,0.5,-0.3);
      }
    },
    emeraldTemptation:function(dt,u,t,dir,c){
      var m=DADOS.emeraldTemptation,x=(c.x||0)+dir*0.75,y=(c.y||chao)+1.08,z=(c.z||0)+0.05;
      var f=Math.min(u/0.42,1),p=Math.max(0,Math.min((u-m.spawnU)/0.30,1)),n,a,s;
      f=1-Math.pow(1-f,3);s=1.075*(0.55+0.45*f)*(1+0.12*Math.sin(p*Math.PI));
      circVivo=2;mCirc.visible=u<0.96;mCirc.position.set(x,y,z);mCirc.rotation.y=dir*0.95;mCirc.scale.set(s,s,1);
      uCirc.uFormar.value=f;uCirc.uPulso.value=p>=1?0:p;
      uCirc.uA.value=u<0.74?1:Math.max(0,1-(u-0.74)/0.21);
      if(u<0.74)for(n=taxa(22,dt);n>0;n--){
        a=rd(0,6.28);
        solta(x+Math.cos(a)*s*0.58,y+Math.sin(a)*s,z+0.05,0,rd(0.1,0.5),0,0.30,rd(0.016,0.028),PAL.verde[2],FAISCA,0,0,-0.5);
      }
      if(cruzou(m.spawnU))explosao(EMPURRAO,x+dir*0.15,y,z,dir);
    },
    titanImpact:function(dt,u,t,dir,c){
      var n,k;if(novo)F[0].n=0;
      if(faseAtual==='recover'||!pontaDe('alabarda',c.maoR))return;
      for(n=taxa(34*INTENSIDADE.aura,dt);n>0;n--){
        k=Math.random();
        solta(v1.x+(v2.x-v1.x)*k+rd(-0.06,0.06),v1.y+(v2.y-v1.y)*k,v1.z+(v2.z-v1.z)*k+0.04,rd(-0.2,0.2),rd(0.5,1.3),0,rd(0.28,0.46),rd(0.022,0.044),n%2?PAL.ouro[1]:PAL.ouro[2],GOTA,-0.6,0.5,-0.6);
      }
      if(faseAtual==='cine'&&u>=0.50&&u<=0.80)rastroArma(OURO,0.24,'alabarda',c.maoR,CALYPSUS_ULTIMATE_TITAN.trailW);
    },
    fortuneTellersDance:function(dt,u,t,dir,c){
      if(novo){F[0].n=0;F[1].n=0;}
      if(faseAtual!=='cine')return;
      var x=c.x||0,y=c.y||chao,z=c.z||0,w=CALYPSUS_ULTIMATE_FORTUNE.trailW;
      veuAlvo=t<3.0?0.62:0;mVeu.position.set(x,chao+2.2,z-1.1);
      if(cruzouT(0.25)){
        solta(x,y+1.45,z-0.12,0,0,0,0.42,0.20,PAL.vinho[2],ANEL,0,0,2.2);
        solta(x,y+1.45,z-0.13,0,0,0,0.55,0.12,PAL.vinho[1],ANEL,0,0,3.4);
      }
      if(t>=0.61&&t<=1.50)fita(1,VINHO,0.34,0.06,x,y+1.03,z-0.10,x,y+0.79,z-0.10);
      if(t>=1.62&&t<2.05)rastroArma(AGUA,0.18,'espada',c.maoR,w);
      else if(t>=2.55&&t<=3.00)rastroArma(OURO,0.22,'alabarda',c.maoR,w);
      if(cruzouT(2.31))clarao(c.maoL,dir,0.20,7);
    }
  };

  /* ---------- API ---------- */
  function quadro(dt,c){
    dt=Math.min(Math.max(dt||0,0),0.05);c=c||VAZIO;
    tempo.value=(tempo.value+dt)%VOLTA;
    var ac=APELIDO[c.acao]||c.acao||'idle',fs=c.fase||'cine',u=c.u||0,dir=c.dir<0?-1:1,k,s;
    novo=ac!==atual||fs!==faseAtual||u<uAntes-0.35;
    if(novo){atual=ac;faseAtual=fs;uAntes=-1;tAntes=-1;tAcao=0;}
    uAg=u;tAg=typeof c.t==='number'?c.t:tAcao;veuAlvo=0;
    mostrarArma(armaDaAcao(ac,tAg,fs),dt);
    ligarAura(ac==='titanImpact'&&fs!=='recover'&&INTENSIDADE.aura>0);
    if(ACOES[ac])ACOES[ac](dt,u,tAg,dir,c);
    uAntes=u;tAntes=tAg;tAcao+=dt;
    /* quem não foi chamado neste frame some sozinho */
    if(ondaViva>0){ondaT+=dt;ondaViva--;}else{mOnda.visible=false;ondaT=0;}
    for(k=0;k<2;k++){if(tiros[k].vivo>0)tiros[k].vivo--;else tiros[k].o.visible=false;}
    if(circVivo>0)circVivo--;else mCirc.visible=false;
    if(fendaT>=0){
      fendaT+=dt;s=fendaT/1.5;
      if(s>=1){fendaT=-1;mChao.visible=false;}
      else{
        uChao.uR.value=0.15+(1-Math.exp(-fendaT*7))*1.1;uChao.uFrio.value=Math.min(1,fendaT/0.9);
        uChao.uAlt.value=0.16*(1-Math.min(1,fendaT/0.35));uChao.uA.value=s<0.65?1:1-(s-0.65)/0.35;
      }
    }else if(aguaViva>0)aguaViva--;else mChao.visible=false;
    if(op.veu){uVeu.uA.value+=(veuAlvo-uVeu.uA.value)*Math.min(1,dt*8);mVeu.visible=uVeu.uA.value>0.01;}
    uCura.value=Math.max(0,uCura.value-dt/0.7);
    tremF*=Math.exp(-dt*9);if(tremF<0.001)tremF=0;
    tremor.x=Math.sin(tempo.value*71)*tremF;tremor.y=Math.cos(tempo.value*59)*tremF;
    moverParticulas(dt);moverFitas(dt);
  }
  function projetil(tipo,pos,dir){
    tipo=APELIDO[tipo]||tipo;dir=dir<0?-1:1;
    if(!ler(pos,v3))return;
    var n,s;
    if(tipo==='azureWaveSlash'){
      s=0.55+0.50*Math.min(ondaT/0.18,1);
      ondaViva=2;mOnda.visible=true;mOnda.position.set(v3.x,chao+0.01,v3.z);mOnda.scale.set(s*dir,s,1);
      for(n=taxa(42,0.016);n>0;n--){
        if(Math.random()<0.4)solta(v3.x+dir*rd(0,0.35)*s,chao+rd(0.85,1.0)*s,v3.z+0.12,dir*rd(0.5,2.0),rd(0.2,1.1),0,0.28,rd(0.025,0.05),PAL.agua[2],ESPUMA,5,1,-0.4);
        else solta(v3.x-dir*rd(0.4,1.2)*s,chao+rd(0.05,0.40),v3.z+0.10,dir*rd(-0.6,0.8),rd(0.4,1.3),0,0.32,rd(0.018,0.036),PAL.agua[1],GOTA,6,1,-0.3);
      }
      return;
    }
    var m=DADOS[tipo];if(!m||!m.proj)return;
    var esp=tipo==='pirateHeavenShot',T=tiros[esp?1:0],q=esp?1.45:m.proj.size;
    T.vivo=2;T.o.visible=true;T.o.position.copy(v3);
    T.o.scale.set(0.72*q*dir,0.30*q,1);
    T.o.rotation.z=Math.atan2(m.proj.vy||0,m.proj.speed)*dir;
    for(n=taxa(esp?40:16,0.016);n>0;n--)
      solta(v3.x-dir*rd(0.1,0.4)*q,v3.y+rd(-0.06,0.06),v3.z,-dir*rd(0.2,1.0),rd(-0.3,0.4),0,rd(0.16,0.28),rd(0.014,0.028),PAL.ouro[1],FAISCA,0.5,1,-0.6);
  }
  function impacto(tipo,pos,dir){
    tipo=APELIDO[tipo]||tipo;if(tipo==='fortuneTellersDance')tipo='fortuneAlabarda';
    var cf=IMPACTOS[tipo];if(!cf||!ler(pos,v3))return;
    dir=dir<0?-1:1;explosao(cf,v3.x,v3.y,v3.z,dir);
    if(tipo==='titanImpact'){
      fendaT=0;aguaViva=0;uChao.uModo.value=1;uChao.uFrio.value=0;uChao.uA.value=1;uChao.uR.value=0.15;
      mChao.visible=true;mChao.position.set(v3.x,chao+0.015,v3.z);mChao.scale.set(1.9,1.9,1);
    }
  }
  function curar(pos){
    if(!ler(pos,v3))return;
    uCura.value=1;
    for(var n=0;n<Math.ceil(9*dens);n++)
      solta(v3.x+rd(-0.28,0.28),v3.y+rd(0.25,1.10),v3.z+rd(0,0.2),0,rd(0.6,1.1),0,rd(0.45,0.75),rd(0.018,0.034),n%3?PAL.vinho[2]:PAL.vinho[1],GOTA,-0.5,0.3,-0.5);
  }
  function limpar(){
    vivos=0;gP.setDrawRange(0,0);
    for(var k=0;k<NF;k++)F[k].n=0;
    raiz.children.forEach(function(o){o.visible=false;});
    ondaViva=0;ondaT=0;circVivo=0;aguaViva=0;fendaT=-1;tiros[0].vivo=0;tiros[1].vivo=0;
    uVeu.uA.value=0;uCura.value=0;tremF=0;tremor.x=0;tremor.y=0;
    ligarAura(false);for(k in ARM){ARM[k].obj.visible=false;ARM[k].un.uSurge.value=0;}
    atual='';faseAtual='';uAntes=-1;tAntes=-1;tAcao=0;
  }
  function descartar(){
    limpar();
    auras.forEach(function(a){if(a.parent)a.parent.remove(a);});auras.length=0;
    for(var k in ARM){ARM[k].ms.forEach(function(o,n){o.material=ARM[k].antes[n];});delete ARM[k];}
    corpos.forEach(function(c){c.m.onBeforeCompile=c.antes;c.m.customProgramCacheKey=c.chave;c.m.needsUpdate=true;});corpos.length=0;
    scene.remove(raiz);descarte.forEach(function(d){d.dispose();});descarte.length=0;
  }
  /* Compila tudo no carregamento para não engasgar no primeiro golpe. */
  if(op.renderer&&op.camera&&op.renderer.compile){
    raiz.children.forEach(function(o){o.visible=true;});
    try{op.renderer.compile(scene,op.camera);}catch(e){}
    raiz.children.forEach(function(o){o.visible=false;});
  }
  return{quadro:quadro,projetil:projetil,impacto:impacto,curar:curar,vestirCorpo:vestirCorpo,vestirArma:vestirArma,limpar:limpar,descartar:descartar,tremor:tremor};
}
Object.defineProperty(CALYPSUS_EFFECTS,'criar',{value:criar});
Object.defineProperty(CALYPSUS_EFFECTS,'respirar',{value:respirar});
Object.defineProperty(CALYPSUS_EFFECTS,'armaDaAcao',{value:armaDaAcao});
Object.defineProperty(CALYPSUS_EFFECTS,'INTENSIDADE',{value:INTENSIDADE});

var api={GUARD_C:GUARD_C,CALYPSUS_MOVEMENT:CALYPSUS_MOVEMENT,CALYPSUS_BASICS:CALYPSUS_BASICS,CALYPSUS_SPECIALS:CALYPSUS_SPECIALS,CALYPSUS_ULTIMATE_TITAN:CALYPSUS_ULTIMATE_TITAN,CALYPSUS_ULTIMATE_FORTUNE:CALYPSUS_ULTIMATE_FORTUNE,CALYPSUS_GRAB_KEYS:CALYPSUS_GRAB_KEYS,CALYPSUS_GRAB_WHIFF_KEYS:CALYPSUS_GRAB_WHIFF_KEYS,CALYPSUS_EFFECTS:CALYPSUS_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.CalypsusAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
