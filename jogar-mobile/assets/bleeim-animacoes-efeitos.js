/* Gods X Gods: Eternal War — Bleeim Triggers: animações de movimento
 * + efeitos visuais. Camada visual preparada em 24/12/2026 a partir
 * da ficha aprovada por Pedro
 * (~/workspace/jogo-luta-3d/bleeim/ficha-bleeim.md), ANTES de
 * integrar no jogo. NÃO inventa golpe novo: golpes, nomes e
 * descrições são os aprovados um por um por Pedro em 24/12/2026.
 * VALORES PROVISÓRIOS: tempos, danos, alcances, cooldowns e
 * intervalos marcados provisional:true NÃO foram fechados por
 * Pedro — seguem o padrão dos outros lutadores como proposta de
 * integração. Manter exatamente os valores que estiverem neste
 * código ao melhorar o visual; Pedro fecha os números depois, no
 * teste, no celular dele.
 * Bleeim Triggers: 1,80 m, 1.300 HP, velocidade 2,5x, cor padrão
 * amarelo cósmico. Híbrido de humano e Vontade Cósmica, filho de
 * Joshua Triggers com Realy, a Vontade Cósmica da Vida e Criação.
 * Primo do Yellow, líder dos Defensores do Multiverso, herdeiro
 * do T.I.A.A., a Mente de Oblivion. Na tríade de Oblivion ele é
 * a Mente, Yellow é a Alma e Sitriks é o Corpo. Coração grande,
 * corajoso, altruísta, inspirador, símbolo de esperança, mas não
 * hesita em eliminar ameaça irreversível. Acolheu Spokina e Yoshi.
 * DECISÃO DE PEDRO (24/12/2026): NADA DE CHAOS. O Bleeim do jogo
 * trabalha com LUZ E PODER CÓSMICO em todas as formas. Chaos é
 * passado e experiência — ele não tem mais a entidade — e não
 * entra como poder, efeito, cor nem habilidade em nenhuma forma.
 * Poder: domínio vasto de energia cósmica, força que cresce
 * conforme o adversário, velocidade que ultrapassa a luz,
 * absorção de energia, Mudança de Sala teleportando ele e outros,
 * clones, luz que o libertou do Shadow Garden contra o Evan e
 * Vontade do Monarca. Absorveu o coração cósmico em offscreen pra
 * proteger quem ama.
 * PACOTE ESPECIAL (Pedro, 24/12/2026): Yellow, Sitriks e Bleeim;
 * antes de liberar, só modo treinamento; cada vitória na Ponte
 * Infinita libera um pra todos os modos, Bleeim na 3ª. Pacotes
 * especiais têm 4 ESPECIAIS e 3 ULTIMATES por forma.
 * 3 FORMAS trocando na luta por botão de opção ao lado da base
 * (igual aos modos do Hades e às formas do Yellow e do Sitriks),
 * cada uma com 4 especiais e 3 ultimates próprios (12 especiais e
 * 9 ultimates), cores fechadas por Pedro:
 *  - BASE: AMARELO CÓSMICO, luz e poder cósmico.
 *  - COSMIC BLEEIM: VERMELHO E DOURADO CÓSMICO, forma cósmica
 *    plena contra Salazar e Evan, espaço-tempo bagunçando.
 *  - DESASTRE: PRETO E ROXO CÓSMICO, o D.E.S.A.S.T.R.E. que
 *    escapou da Caixa de Schrödinger. Ele JÁ ESTÁ na forma ao
 *    usar os golpes dela; nenhum ultimate é assumir a forma.
 * Básicos aprovados na base: leve soco rápido de luz cósmica com
 * faísca amarela cósmica; médio giro com onda de energia cósmica
 * varrendo a frente e levantando; pesado soco direto carregado de
 * luz cósmica avançando e lançando longe; chute giratório alto
 * com rastro de luz cósmica empurrando longe; baixo rasteira
 * deslizando em luz derrubando; aéreo mergulho diagonal envolto
 * em energia cósmica. Cosmic/Desastre: mesmos básicos adaptados
 * como proposta PROVISÓRIA na cor e energia da forma (Pedro não
 * fechou básicos próprios das formas).
 * Dash aprovado: desliza em luz cósmica amarela com rastro de
 * energia cósmica, pra frente ou pra trás; Cosmic/Desastre
 * provisório na cor da forma. Agarrão aprovado: prende o oponente
 * e usa Mudança de Sala teleportando OS DOIS PRA UMA DIMENSÃO
 * CROMÁTICA, joga o oponente lá dentro em explosão de luz
 * cósmica e volta pra arena. Passiva aprovada VONTADE DO MONARCA
 * (não Absorção Cósmica): usa uma porcentagem da voz do Criador
 * num comando com eco cósmico amarelo, oponente trava um instante
 * curto aberto pra apanhar; intervalo/duração provisórios.
 * Entrada aprovada: surge de portal de luz cósmica amarela na
 * frente da câmera, aura explodindo, guarda como líder dos
 * Defensores. Vitória aprovada: de pé olhando o caído, luz
 * cósmica emanando, símbolo de esperança. Cosmic/Desastre
 * entrada/vitória provisórias na cor da forma, sem mudar tempo
 * nem coreografia ao melhorar.
 * Especiais base: Cosmic Light Wave (onda de luz cósmica amarela
 * pelo chão atravessando o cenário de longe), Room Shift Strike
 * (Mudança de Sala, reaparece atrás já socando com luz cósmica;
 * longe demais reaparece longe sem acertar e fica aberto),
 * Cosmic Clones (clones de luz cósmica amarela em sequência, cada
 * clone contando no dano) e Light Absorption (mão erguida absorve
 * energia, onda de luz em círculo empurrando e atordoando perto,
 * igual se libertou do Shadow Garden com luz).
 * Ultimates base: Cosmic Sun (vira energia amarela cósmica como
 * um sol, igual contra Tobias, explode em onda de luz cobrindo
 * metade do cenário, nocaute), Reality Crack (soca rachando a
 * realidade, fendas de luz amarela em sequência cada uma contando
 * no dano, nocaute) e NIRVANA (3 barras, ultimate 3 da BASE por
 * decisão de Pedro; Infinite Mind e T.I.A.A. Judgment NÃO entram;
 * surge de uma COLOSSAL RODA BUDISTA antes de explodir em RUNA
 * AMARELA, luz cósmica amarela tomando a arena, nocaute).
 * Especiais Cosmic Bleeim, vermelho e dourado cósmico: Cosmic
 * Beam (feixe colossal em linha reta empurrando até a parede),
 * Spacetime Rush (bagunça espaço-tempo e atravessa 3 vezes, cada
 * passagem contando), Cosmic Nova (aura explode em onda em
 * círculo empurrando e atordoando perto, igual conteve Salazar) e
 * Cosmic Sphere (esfera colossal nas mãos arremessada explodindo
 * e cobrindo metade do cenário).
 * Ultimates Cosmic Bleeim: Cosmic Barrage (some no espaço-tempo
 * e acerta de todos os lados em sequência cada acerto contando,
 * nocaute), Cosmic Containment (contém ataque que apagaria
 * universos igual conteve o do Z e devolve em explosão colossal,
 * nocaute) e Cosmic Bleeim: Infinite Light (3 barras, forma
 * cósmica plena explode, luz vermelha e dourada tomando a arena
 * inteira, espaço-tempo bagunçando, nocaute).
 * Especiais Desastre, preto e roxo cósmico: Disaster Wave (onda
 * preta e roxa atravessando o cenário rachando o chão de longe),
 * Disaster Rush (atravessa 3 vezes em borrão preto e roxo, cada
 * passagem contando), Schrodinger Escape (some como escapou da
 * Caixa de Schrödinger e reaparece atrás explodindo energia
 * preta e roxa lançando longe) e Cosmic Heart Pulse (coração
 * cósmico pulsa no peito e solta esfera preta e roxa explodindo;
 * Disaster Nova foi recusado e não entra).
 * Ultimates Desastre: Disaster Barrage (some e acerta de todos
 * os lados em sequência preta e roxa cada acerto contando,
 * nocaute), Cosmic Heart Overload (coração cósmico sobrecarrega
 * e explode em onda preta e roxa cobrindo a arena, nocaute) e
 * Cosmic Disaster (3 barras, escolha final de Pedro; já na forma
 * Desastre ele libera tudo de uma vez, energia preta e roxa
 * apagando o cenário em volta do oponente, nocaute; Schrodinger
 * Box e Illuminated Warrior recusados não entram).
 * Regras do jogo que valem nele: Carteirinha na luta (hitbox do
 * tamanho do corpo, alcance certo por golpe — ultimate fora do
 * alcance erra e fica aberto, nada acerta do outro lado do
 * cenário —, preparo/golpe/recuperação sem cancelar), parry e
 * Guard Break nas regras aprovadas, todo ultimate acertado termina
 * com oponente caindo em nocaute, K.O. é cair nocauteado e ponto
 * sem replay. MULTI-ACERTO (regra geral de Pedro): golpe que
 * acerta várias vezes conta CADA acerto no dano, com número
 * próprio por acerto; defendido conta defendido em cada acerto;
 * combo sobe por acerto; Guard Break enche por acerto defendido;
 * passiva de primeiro acerto vale só na primeira parte. Sem inflar
 * total aprovado silenciosamente. Avanço automático de 3 passos no
 * básico/especial corpo a corpo, igual pra geral. Carregamento
 * prioritário com retry dos assets dele (3 modelos, nomes
 * estilizados, voz, efeitos) pra nada sumir do corpo.
 * Voz, artes, lore da galeria e referência/modelagem das três
 * formas ainda a fechar com Pedro: não inventar neste arquivo.
 *
 * CAMADA VISUAL — COMO LIGAR NO JOGO (exportações continuam as mesmas;
 * o desenho dos efeitos mora dentro de BLEEIM_EFFECTS):
 *   var fx=BleeimAnimacoesEfeitos.BLEEIM_EFFECTS.createRuntime(THREE,scene,{
 *     camera:camera, self:modeloBleeim, foe:modeloOponente,
 *     quality:'mid',            // 'low' | 'mid' | 'high'
 *     intensity:1,              // só o brilho; 0.7 suaviza, 1.2 reforça
 *     anchor:function(nome,v){} // opcional: põe em v a posição MUNDIAL do
 *   });                         // osso e devolve true (fistL, fistR, footL,
 *                               // footR, body, chest, head)
 *   fx.attach(modelo);          // contorno na cor da forma (cada modelo)
 *   fx.setForm('base'|'cosmic'|'desastre');
 *   fx.play('light'); fx.play('cosmicBeam');
 *   fx.play('nirvana',{phase:'dash'}); // investida; {phase:'dash',hit:false} errou
 *   fx.play('nirvana');                // cena, só quando o ultimate acertou
 *   fx.play('dash',{back:true}); fx.play('grab'); fx.play('entry',{dur:X});
 *   fx.impact(id,i,{blocked:false,parry:false}); // a cada acerto confirmado
 *   fx.update(dt);              // 1x por frame, antes do render
 *   modelo.visible=fx.bodyVisible; // some só na Mudança de Sala/borrão
 *   fx.stop();                  // golpe interrompido
 *   fx.clear();                 // fim do round  | fx.dispose(); fim da luta
 * self/foe: position no pé do lutador, em coordenada de mundo.
 * Nada aqui decide dano, acerto, alcance ou tempo: tudo é LIDO dos
 * dados do golpe, então se Pedro mudar um número o visual acompanha.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
/* Chave não citada mantém a guarda, não volta pra zero no meio do
 * golpe (correção aprovada por Pedro no Yellow, vale aqui também).
 * 3º item opcional da chave = curva de chegada: 1 estala (golpe),
 * 2 acelera (preparo), sem nada = suave como antes. */
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var g in GUARD_B)full[g]=GUARD_B[g];for(var n in k[1])full[n]=k[1][n];return[k[0],full,k[2]||0];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=b[2]===1?1-(1-s)*(1-s)*(1-s):b[2]===2?s*s:s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
/* Guarda proposta: líder dos Defensores, ereto e pronto, punhos de
 * luz cósmica, respiro vivo. Cosmic mesma guarda com aura plena;
 * Desastre mesma guarda em preto e roxo cósmico. */
var GUARD_B={hipsY:-0.06,hipsPitch:0.08,spinePitch:0.10,spineYaw:-0.12,headPitch:-0.03,armPL:0.78,armPR:0.66,foreL:0.72,foreR:0.84,abdL:-0.24,abdR:-0.18,thighL:0.44,thighR:-0.38,kneeL:0.44,kneeR:0.38,toeL:0.04,toeR:0.16};
var FORMS={
 base:{id:'base',label:'Bleeim',color:0xffcc00,colorLight:0xfff3a6,colorDeep:0xcc8800,colorCore:0xffffff,energy:'luz e poder cósmico amarelo cósmico',chaos:false},
 cosmic:{id:'cosmic',label:'Cosmic Bleeim',color:0xff2211,colorLight:0xffd700,colorDeep:0x660000,colorCore:0xfff2cc,energy:'luz cósmica vermelha e dourada, espaço-tempo bagunçando',chaos:false,aura:'vermelha e dourada cósmica plena'},
 desastre:{id:'desastre',label:'Desastre',color:0x220033,colorLight:0xaa33ff,colorDeep:0x000000,colorCore:0xdd99ff,energy:'energia cósmica preta e roxa',chaos:false,aura:'preta e roxa cósmica',alreadyInForm:true}
};
var BLEEIM_MOVEMENT={height:1.80,hp:1300,speedMultiplier:2.5,color:0xffcc00,
 specialPackage:{trainingOnlyUntilUnlock:true,unlock:'3ª vitória na Ponte Infinita libera pra todos os modos',specialsPerForm:4,ultimatesPerForm:3},
 forms:FORMS,formSwitch:{buttonBesideBase:true,likeHadesModes:true},chaos:false,
 assetLoading:{priority:true,retry:true,assets:['3 modelos (base, Cosmic Bleeim, Desastre)','nomes estilizados a fechar com Pedro','voz a fechar com Pedro','efeitos aprovados sem assobio']},
 dash:{provisional:true,distance:2.20,duration:0.26,cooldown:0.45,forwardOrBackward:true,visual:'base desliza em luz cósmica amarela com rastro de energia cósmica pra frente ou pra trás; Cosmic borrão vermelho e dourado; Desastre borrão preto e roxo cósmico'},
 grab:{provisional:true,dmg:80,dur:1.30,chromaticDimension:true,visual:'prende o oponente e usa Mudança de Sala teleportando os dois pra uma dimensão cromática, joga o oponente lá dentro em explosão de luz cósmica na cor da forma e volta pra arena'},
 passive:{name:'Vontade do Monarca',provisional:true,interval:14,freeze:0.80,command:'STOP!',visual:'comando com porcentagem da voz do Criador e eco cósmico na cor da forma, oponente trava um instante curto aberto pra apanhar'},
 entry:{visual:'base surge de portal de luz cósmica amarela na frente da câmera com aura explodindo e entra na guarda como líder dos Defensores; Cosmic portal vermelho e dourado; Desastre portal preto e roxo cósmico, sem mudar tempo nem coreografia'},
 victory:{visual:'base de pé olhando o caído com luz cósmica amarela emanando, símbolo de esperança; Cosmic luz vermelha e dourada; Desastre energia preta e roxa emanando'},
 voice:{pendingPedro:true},gallery:{pendingPedro:true}};

/* Básicos aprovados na base; Cosmic/Desastre mesmos básicos
 * adaptados provisórios na cor da forma. Danos/tempos provisórios.
 * Poses: preparo > estalo dentro da janela ativa > peso > guarda. */
var BLEEIM_BASICS={
 light:{label:'soco rápido de luz cósmica',provisional:true,dur:0.34,a0:0.34,a1:0.60,reach:1.25,push:1.2,react:0.15,lunge:0.45,power:0.58,h:'mid',anchor:'fistR',trailW:0.10,dmg:24,hits:[24],
  keys:expandKeys([[0,GUARD_B],[0.18,{armPR:0.46,foreR:1.28,spineYaw:-0.26,hipsY:-0.08},2],[0.42,{armPR:1.50,foreR:0.05,spineYaw:0.42,hipsPitch:0.16,armPL:0.70,foreL:0.98},1],[0.58,{armPR:1.47,foreR:0.09,spineYaw:0.38,hipsPitch:0.15,armPL:0.72,foreL:0.94}],[0.80,{armPR:0.92,foreR:0.72,spineYaw:0.02}],[1,GUARD_B]])},
 med:{label:'giro com onda de energia cósmica',provisional:true,dur:0.52,a0:0.42,a1:0.68,reach:1.45,push:2.4,react:0.23,lunge:0.40,power:0.74,h:'mid',anchor:'body',trailW:0.13,dmg:44,hits:[44],lifts:true,
  keys:expandKeys([[0,GUARD_B],[0.24,{hipsYaw:0.42,spineYaw:0.46,hipsY:-0.16,armPL:0.60,armPR:0.60,foreR:1.05,kneeL:0.62,kneeR:0.54},2],[0.48,{hipsYaw:-0.90,spineYaw:-0.75,hipsY:-0.02,armPL:0.45,armPR:1.25,foreR:0.22,abdR:-0.62},1],[0.66,{hipsYaw:-0.98,spineYaw:-0.82,hipsY:0.01,armPL:0.42,armPR:1.52,foreR:0.18,abdR:-0.56,headPitch:-0.10}],[0.84,{hipsYaw:-0.34,spineYaw:-0.36,hipsY:-0.09}],[1,GUARD_B]])},
 heavy:{label:'soco direto carregado de luz cósmica',provisional:true,dur:0.60,a0:0.44,a1:0.70,reach:1.65,push:4.2,react:0.32,lunge:0.90,power:1.0,h:'mid',anchor:'fistR',trailW:0.14,dmg:72,hits:[72],
  keys:expandKeys([[0,GUARD_B],[0.26,{hipsY:-0.13,spinePitch:-0.08,spineYaw:-0.46,armPR:0.28,foreR:1.35,armPL:1.05,foreL:0.40,kneeR:0.62}],[0.42,{hipsY:-0.15,spinePitch:-0.10,spineYaw:-0.52,armPR:0.22,foreR:1.42,armPL:1.10,foreL:0.36,kneeR:0.68}],[0.53,{hipsY:-0.14,hipsPitch:0.28,spineYaw:0.55,armPR:1.60,foreR:0.03,armPL:0.48,foreL:1.15,thighL:0.74,kneeL:0.62,thighR:-0.62,kneeR:0.12},1],[0.69,{hipsY:-0.16,hipsPitch:0.32,spineYaw:0.60,armPR:1.56,foreR:0.06,armPL:0.50,foreL:1.10,thighL:0.78,kneeL:0.68,thighR:-0.64,kneeR:0.14}],[0.86,{hipsY:-0.11,hipsPitch:0.16,spineYaw:0.12,armPR:1.02,foreR:0.52}],[1,GUARD_B]])},
 kick:{label:'chute giratório alto com rastro de luz cósmica',provisional:true,dur:0.52,a0:0.40,a1:0.68,reach:1.40,push:4.2,react:0.26,lunge:0.50,power:0.80,h:'mid',anchor:'footR',trailW:0.11,dmg:50,hits:[50],
  keys:expandKeys([[0,GUARD_B],[0.22,{hipsY:-0.13,hipsYaw:0.34,spineYaw:0.30,thighR:0.20,kneeR:0.95,kneeL:0.58},2],[0.36,{hipsY:-0.04,hipsYaw:-0.10,thighR:1.10,kneeR:1.25,spineYaw:0.06}],[0.50,{thighR:1.62,kneeR:0.05,hipsYaw:-0.58,spineYaw:-0.42,hipsY:0.00,spinePitch:-0.12,abdL:-0.52,abdR:-0.50,kneeL:0.18},1],[0.66,{thighR:1.54,kneeR:0.10,hipsYaw:-0.68,spineYaw:-0.46,hipsY:-0.01,spinePitch:-0.10,abdL:-0.48,abdR:-0.46,kneeL:0.22}],[0.84,{thighR:0.42,kneeR:0.70,hipsYaw:-0.24,hipsY:-0.10}],[1,GUARD_B]])},
 low:{label:'rasteira deslizando em luz',provisional:true,dur:0.48,a0:0.38,a1:0.66,reach:1.50,push:1.9,react:0.23,lunge:0.85,power:0.66,h:'low',anchor:'footL',trailW:0.11,dmg:38,hits:[38],knockdown:true,
  keys:expandKeys([[0,GUARD_B],[0.22,{hipsY:-0.24,spinePitch:0.24,thighL:0.90,kneeL:1.10,kneeR:0.80},2],[0.44,{hipsY:-0.36,thighL:1.52,kneeL:0.06,spinePitch:0.30,kneeR:1.12,armPL:0.40,abdR:-0.60},1],[0.64,{hipsY:-0.37,thighL:1.56,kneeL:0.04,spinePitch:0.26,kneeR:1.16,armPL:0.36,abdR:-0.66,hipsYaw:-0.16}],[0.84,{hipsY:-0.20,thighL:0.86,kneeL:0.78,spinePitch:0.20,kneeR:0.72}],[1,GUARD_B]])},
 air:{label:'mergulho diagonal envolto em energia cósmica',provisional:true,dur:0.50,a0:0.36,a1:0.70,reach:1.35,push:2.6,react:0.25,lunge:0.80,power:0.82,h:'air',anchor:'body',trailW:0.13,dmg:54,hits:[54],
  keys:expandKeys([[0,GUARD_B],[0.24,{hipsPitch:-0.16,spinePitch:-0.16,armPL:0.40,armPR:0.40,foreL:1.20,foreR:1.20,thighL:0.90,thighR:0.50,kneeL:1.15,kneeR:1.05},2],[0.44,{hipsPitch:0.72,spinePitch:0.48,armPL:1.25,armPR:1.25,foreL:0.15,foreR:0.15,thighL:-0.10,thighR:-0.46,kneeL:0.12,kneeR:0.22,headPitch:-0.26},1],[0.68,{hipsPitch:0.76,spinePitch:0.50,armPL:1.30,armPR:1.30,foreL:0.10,foreR:0.10,thighL:-0.14,thighR:-0.50,kneeL:0.10,kneeR:0.20,headPitch:-0.28}],[0.86,{hipsPitch:0.28,spinePitch:0.24,hipsY:-0.16,kneeL:0.74,kneeR:0.62}],[1,GUARD_B]])}
};
function sp(id,label,type,dmg,hits,reach,extra){var s={id:id,label:label,type:type,effect:id,provisional:true,dur:1.05,a0:0.40,a1:0.86,cd:2.4,reach:reach,push:2.5,react:0.26,power:0.9,anchor:'body',dmg:dmg,hits:hits,
 keys:expandKeys([[0,GUARD_B],[0.45,{hipsY:-0.12,spinePitch:0.24,armPL:1.30,armPR:1.30,foreL:0.20,foreR:0.20}],[1,GUARD_B]])};for(var k in extra)s[k]=extra[k];return s;}
/* 4 especiais por forma. Multi-acerto: hits[] é cada acerto.
 * Cada especial tem agora a sua própria silhueta. */
var BLEEIM_SPECIALS={
 base:{
  cosmicLightWave:sp('cosmicLightWave','Cosmic Light Wave','waveSpc',115,[115],4.40,{dur:1.10,a0:0.46,a1:0.88,cd:2.6,push:4.6,react:0.36,power:1.0,note:'onda pelo chão de longe, um acerto; errando fica aberto',
   keys:expandKeys([[0,GUARD_B],[0.22,{hipsY:-0.12,spineYaw:-0.50,armPR:-0.20,foreR:0.60,abdR:-0.40,armPL:0.95}],[0.41,{hipsY:-0.20,spineYaw:-0.58,armPR:-0.36,foreR:0.42,abdR:-0.46,armPL:1.02,kneeL:0.66,kneeR:0.62}],[0.49,{hipsY:-0.24,hipsPitch:0.30,spineYaw:0.48,armPR:1.05,foreR:0.06,armPL:0.36,thighL:0.82,kneeL:0.84},1],[0.78,{hipsY:-0.20,hipsPitch:0.24,spineYaw:0.42,armPR:1.32,foreR:0.05,armPL:0.40,thighL:0.76,kneeL:0.76}],[1,GUARD_B]])}),
  roomShiftStrike:sp('roomShiftStrike','Room Shift Strike','teleportSpc',108,[108],3.20,{dur:1.00,a0:0.50,a1:0.80,cd:2.6,appearsBehind:true,push:5.4,react:0.36,note:'Mudança de Sala atrás já socando; longe demais reaparece longe sem acertar e fica aberto',
   keys:expandKeys([[0,GUARD_B],[0.16,{armPL:1.30,foreL:0.30,abdL:-0.50,spineYaw:0.20}],[0.26,{hipsY:-0.20,armPL:0.62,foreL:1.20,spinePitch:0.28,kneeL:0.76,kneeR:0.70},2],[0.44,{hipsY:-0.10,spineYaw:-0.52,armPR:0.24,foreR:1.40}],[0.53,{hipsY:-0.10,hipsPitch:0.26,spineYaw:0.58,armPR:1.60,foreR:0.03,armPL:0.46,foreL:1.10,thighL:0.72,kneeL:0.58},1],[0.76,{hipsY:-0.12,hipsPitch:0.28,spineYaw:0.60,armPR:1.55,foreR:0.06,armPL:0.48,foreL:1.06,thighL:0.74,kneeL:0.62}],[0.90,{hipsY:-0.14,hipsPitch:0.20,spineYaw:0.18,armPR:0.92}],[1,GUARD_B]])}),
  cosmicClones:sp('cosmicClones','Cosmic Clones','clonesSpc',111,[37,37,37],3.40,{dur:1.20,a0:0.30,a1:0.92,cd:2.8,clones:3,note:'cada clone conta como ataque próprio no dano',
   keys:expandKeys([[0,GUARD_B],[0.16,{armPL:1.10,armPR:1.10,foreL:1.30,foreR:1.30,hipsY:-0.12}],[0.30,{armPL:1.30,armPR:1.10,foreL:0.10,foreR:0.60,abdL:-0.62,abdR:-0.62,spineYaw:0.20,hipsY:-0.08},1],[0.50,{armPL:1.34,armPR:0.92,foreL:0.08,foreR:0.80,abdL:-0.40,spineYaw:0.28}],[0.70,{armPL:0.92,armPR:1.36,foreL:0.80,foreR:0.08,abdR:-0.40,spineYaw:-0.20}],[0.86,{armPL:1.36,armPR:1.36,foreL:0.08,foreR:0.08,hipsPitch:0.16}],[1,GUARD_B]])}),
  lightAbsorption:sp('lightAbsorption','Light Absorption','shockwaveSpc',58,[58],2.00,{dur:0.95,a0:0.42,a1:0.78,cd:2.8,push:5.8,react:0.42,power:0.78,stuns:true,absorbsEnergy:true,note:'onda em círculo empurrando e atordoando perto, igual se libertou do Shadow Garden com luz',
   keys:expandKeys([[0,GUARD_B],[0.20,{armPR:2.45,foreR:0.12,spinePitch:-0.10,headPitch:-0.20,hipsY:-0.03}],[0.38,{armPR:2.55,foreR:0.34,spinePitch:-0.06,headPitch:-0.18,hipsY:-0.14,kneeL:0.60,kneeR:0.54}],[0.48,{armPR:2.40,foreR:0.02,armPL:0.70,abdL:-0.90,foreL:0.10,spinePitch:-0.18,headPitch:-0.24,hipsY:0.01,kneeL:0.22,kneeR:0.20},1],[0.74,{armPR:2.30,foreR:0.06,armPL:0.70,abdL:-0.80,foreL:0.16,spinePitch:-0.12,hipsY:-0.02}],[1,GUARD_B]])})
 },
 cosmic:{
  cosmicBeam:sp('cosmicBeam','Cosmic Beam','beamSpc',118,[118],4.60,{dur:1.15,a0:0.48,a1:0.92,cd:2.8,push:6.0,react:0.38,power:1.0,note:'feixe em linha reta empurrando até a parede',
   keys:expandKeys([[0,GUARD_B],[0.22,{spineYaw:-0.46,armPL:0.60,armPR:0.30,foreL:1.20,foreR:1.30,hipsY:-0.16}],[0.44,{spineYaw:-0.52,armPL:0.56,armPR:0.24,foreL:1.30,foreR:1.40,hipsY:-0.22,kneeL:0.74,kneeR:0.70}],[0.51,{spineYaw:0.06,hipsPitch:0.22,armPL:1.52,armPR:1.52,foreL:0.04,foreR:0.04,hipsY:-0.18,thighL:0.76,kneeL:0.70,thighR:-0.60},1],[0.70,{spineYaw:0.04,hipsPitch:0.12,spinePitch:0.02,armPL:1.50,armPR:1.50,foreL:0.10,foreR:0.10,hipsY:-0.21,thighL:0.74,kneeL:0.74,thighR:-0.62}],[0.88,{hipsPitch:0.16,armPL:1.52,armPR:1.52,foreL:0.06,foreR:0.06,hipsY:-0.19,thighL:0.74,kneeL:0.70,thighR:-0.60}],[1,GUARD_B]])}),
  spacetimeRush:sp('spacetimeRush','Spacetime Rush','rushSpc',111,[37,37,37],3.40,{dur:1.05,a0:0.28,a1:0.88,cd:2.2,passes:3,endsBehind:true,
   keys:expandKeys([[0,GUARD_B],[0.22,{hipsY:-0.26,hipsPitch:0.36,armPL:0.10,armPR:-0.30,foreL:0.90,foreR:0.40,kneeL:0.90,kneeR:0.80},2],[0.34,{hipsY:-0.12,hipsPitch:0.56,armPR:1.50,foreR:0.05,armPL:-0.30,spineYaw:0.50,thighL:0.90,thighR:-0.80},1],[0.54,{hipsY:-0.12,hipsPitch:0.50,armPL:1.50,foreL:0.05,armPR:-0.30,spineYaw:-0.50,thighL:-0.60,thighR:0.90}],[0.76,{hipsY:-0.14,hipsPitch:0.54,armPR:1.55,foreR:0.04,armPL:-0.34,spineYaw:0.56,thighL:0.96,thighR:-0.82}],[0.88,{hipsY:-0.22,hipsPitch:0.22,armPR:1.00,abdR:-0.70,spineYaw:0.40,kneeL:0.82,kneeR:0.60}],[1,GUARD_B]])}),
  cosmicNova:sp('cosmicNova','Cosmic Nova','shockwaveSpc',60,[60],2.10,{dur:0.95,a0:0.42,a1:0.78,cd:2.8,push:6.0,react:0.44,power:0.80,stuns:true,note:'igual conteve o ataque do Salazar',
   keys:expandKeys([[0,GUARD_B],[0.20,{armPL:0.92,armPR:0.92,foreL:1.40,foreR:1.40,spinePitch:0.30,hipsY:-0.18,kneeL:0.70,kneeR:0.64}],[0.38,{armPL:0.90,armPR:0.90,foreL:1.50,foreR:1.50,spinePitch:0.38,hipsY:-0.24,kneeL:0.84,kneeR:0.76}],[0.47,{armPL:0.62,armPR:0.62,foreL:0.06,foreR:0.06,abdL:-1.10,abdR:-1.10,spinePitch:-0.24,headPitch:-0.20,hipsY:0.02,kneeL:0.20,kneeR:0.18},1],[0.74,{armPL:0.62,armPR:0.62,foreL:0.14,foreR:0.14,abdL:-0.98,abdR:-0.98,spinePitch:-0.16,headPitch:-0.14,hipsY:-0.02}],[1,GUARD_B]])}),
  cosmicSphere:sp('cosmicSphere','Cosmic Sphere','orbSpc',120,[120],4.00,{dur:1.20,a0:0.50,a1:0.94,cd:3.0,explodes:true,push:5.2,note:'esfera colossal explodindo e cobrindo metade do cenário',
   keys:expandKeys([[0,GUARD_B],[0.20,{armPL:1.80,armPR:1.80,foreL:0.50,foreR:0.50,abdL:-0.50,abdR:-0.50,hipsY:-0.08}],[0.44,{armPL:2.50,armPR:2.50,foreL:0.30,foreR:0.30,abdL:-0.55,abdR:-0.55,spinePitch:-0.24,headPitch:-0.16,hipsY:-0.16,kneeL:0.64,kneeR:0.60}],[0.54,{armPL:1.35,armPR:1.35,foreL:0.04,foreR:0.04,hipsPitch:0.36,spinePitch:0.32,hipsY:-0.18,thighL:0.82,kneeL:0.72},1],[0.80,{armPL:1.20,armPR:1.20,foreL:0.12,foreR:0.12,hipsPitch:0.28,spinePitch:0.24,hipsY:-0.16,thighL:0.74,kneeL:0.66}],[1,GUARD_B]])})
 },
 desastre:{
  disasterWave:sp('disasterWave','Disaster Wave','waveSpc',120,[120],4.40,{dur:1.10,a0:0.46,a1:0.88,cd:2.6,push:4.8,react:0.36,power:1.0,cracksGround:true,
   keys:expandKeys([[0,GUARD_B],[0.24,{armPL:2.10,armPR:2.10,foreL:0.60,foreR:0.60,spinePitch:-0.20,hipsY:-0.02}],[0.41,{armPL:2.45,armPR:2.45,foreL:0.70,foreR:0.70,spinePitch:-0.28,headPitch:-0.10,hipsY:0.01}],[0.49,{armPL:0.62,armPR:0.62,foreL:0.04,foreR:0.04,hipsPitch:0.50,spinePitch:0.48,hipsY:-0.34,thighL:1.00,kneeL:1.12,kneeR:0.96,headPitch:-0.30},1],[0.78,{armPL:0.66,armPR:0.66,foreL:0.08,foreR:0.08,hipsPitch:0.44,spinePitch:0.42,hipsY:-0.32,thighL:0.96,kneeL:1.06,kneeR:0.92,headPitch:-0.28}],[1,GUARD_B]])}),
  disasterRush:sp('disasterRush','Disaster Rush','rushSpc',114,[38,38,38],3.40,{dur:1.05,a0:0.28,a1:0.88,cd:2.2,passes:3,endsBehind:true,
   keys:expandKeys([[0,GUARD_B],[0.22,{hipsY:-0.30,hipsPitch:0.52,armPL:-0.36,armPR:-0.36,foreL:0.20,foreR:0.20,abdL:-0.50,abdR:-0.50,kneeL:0.98,kneeR:0.90,headPitch:-0.30},2],[0.34,{hipsY:-0.16,hipsPitch:0.70,armPL:-0.50,armPR:1.40,foreR:0.30,abdR:-0.50,thighL:0.95,thighR:-0.86,headPitch:-0.34},1],[0.54,{hipsY:-0.18,hipsPitch:0.66,armPL:1.40,armPR:-0.50,foreL:0.30,abdL:-0.50,thighL:-0.70,thighR:0.95,headPitch:-0.34}],[0.76,{hipsY:-0.16,hipsPitch:0.70,armPL:1.35,armPR:1.35,foreL:0.20,foreR:0.20,thighL:0.95,thighR:-0.86,headPitch:-0.34}],[0.88,{hipsY:-0.30,hipsPitch:0.30,armPL:0.30,armPR:0.30,abdL:-0.76,abdR:-0.76,kneeL:0.96,kneeR:0.80}],[1,GUARD_B]])}),
  schrodingerEscape:sp('schrodingerEscape','Schrodinger Escape','teleportSpc',112,[112],3.20,{dur:1.00,a0:0.50,a1:0.80,cd:2.6,appearsBehind:true,push:5.6,react:0.38,note:'some como escapou da Caixa de Schrödinger, reaparece atrás explodindo energia preta e roxa',
   keys:expandKeys([[0,GUARD_B],[0.14,{armPL:1.00,armPR:1.00,foreL:1.40,foreR:1.40,hipsY:-0.16,spinePitch:0.26}],[0.26,{armPL:0.90,armPR:0.90,foreL:1.55,foreR:1.55,hipsY:-0.32,spinePitch:0.46,kneeL:1.05,kneeR:0.98,headPitch:0.10},2],[0.45,{armPL:0.90,armPR:0.90,foreL:1.55,foreR:1.55,hipsY:-0.26,spinePitch:0.40,kneeL:0.92,kneeR:0.86}],[0.53,{armPL:1.10,armPR:1.10,foreL:0.04,foreR:0.04,abdL:-1.00,abdR:-1.00,spinePitch:-0.20,hipsPitch:0.12,hipsY:0.00,headPitch:-0.18,kneeL:0.26},1],[0.76,{armPL:1.06,armPR:1.06,foreL:0.10,foreR:0.10,abdL:-0.92,abdR:-0.92,spinePitch:-0.14,hipsY:-0.03,headPitch:-0.14}],[1,GUARD_B]])}),
  cosmicHeartPulse:sp('cosmicHeartPulse','Cosmic Heart Pulse','orbSpc',116,[116],4.00,{dur:1.15,a0:0.48,a1:0.92,cd:2.8,explodes:true,cosmicHeart:true,note:'coração cósmico pulsa no peito e solta esfera preta e roxa',
   keys:expandKeys([[0,GUARD_B],[0.16,{armPR:0.86,foreR:1.55,armPL:0.50,spinePitch:0.22,hipsY:-0.12}],[0.28,{armPR:0.86,foreR:1.50,armPL:0.40,abdL:-0.60,spinePitch:-0.10,hipsY:-0.04},1],[0.43,{armPR:0.84,foreR:1.58,armPL:0.46,abdL:-0.50,spinePitch:0.30,hipsY:-0.18,kneeL:0.70,kneeR:0.62}],[0.52,{armPL:0.40,armPR:1.45,foreR:0.06,abdL:-0.86,spinePitch:-0.16,spineYaw:0.34,hipsPitch:0.16,hipsY:-0.06},1],[0.80,{armPL:0.44,armPR:1.38,foreR:0.12,abdL:-0.74,spinePitch:-0.08,spineYaw:0.28,hipsPitch:0.14,hipsY:-0.08}],[1,GUARD_B]])})
 }
};
function ult(id,label,form,dmg,hits,reach,extra){var u={id:id,label:label,form:form,provisional:true,dmg:dmg,hits:hits,dashDur:0.70,cineDur:3.0,recoverDur:0.9,cd:6,reach:reach,power:1.0,anchor:'body',trailW:0.15,endsInKnockout:true,
 dashKeys:expandKeys([[0,GUARD_B],[0.26,{hipsY:-0.24,spinePitch:0.12,spineYaw:-0.30,armPL:0.50,armPR:0.30,foreL:1.20,foreR:1.30,kneeL:0.84,kneeR:0.76},2],[0.60,{hipsY:-0.14,hipsPitch:0.34,spinePitch:0.28,armPL:0.60,armPR:0.60,foreL:1.10,foreR:1.10,thighL:0.92,thighR:-0.78,headPitch:-0.22},1],[0.84,{hipsY:-0.16,hipsPitch:0.26,spinePitch:0.22,armPL:0.66,armPR:0.64,foreL:0.96,foreR:1.00,thighL:0.70,thighR:-0.56,headPitch:-0.14}],[1,GUARD_B]]),
 cineKeys:expandKeys([[0,GUARD_B],[0.4,{armPL:1.60,armPR:1.60,abdL:-0.95,abdR:-0.95,headPitch:-0.18,spinePitch:-0.12}],[0.72,{armPL:1.35,armPR:1.35,foreL:0.05,foreR:0.05,spinePitch:0.24}],[1,GUARD_B]]),
 recoverKeys:expandKeys([[0,GUARD_B],[0.30,{hipsY:-0.14,spinePitch:0.20,headPitch:0.04,kneeL:0.58,kneeR:0.52,armPL:0.62,armPR:0.52}],[0.66,{hipsY:-0.09,spinePitch:0.14,armPL:0.70,armPR:0.60}],[1,GUARD_B]])};for(var k in extra)u[k]=extra[k];return u;}
/* 3 ultimates por forma; o 3º é o de 3 barras. */
var BLEEIM_ULTIMATES={
 base:[
  ult('cosmicSun','Cosmic Sun','base',285,[285],4.20,{cineDur:3.2,note:'vira energia amarela cósmica como um sol e explode em onda de luz cobrindo metade do cenário',
   cineKeys:expandKeys([[0,GUARD_B],[0.16,{armPL:0.80,armPR:0.80,foreL:1.40,foreR:1.40,spinePitch:0.30,hipsY:-0.20,kneeL:0.76,kneeR:0.70}],[0.40,{armPL:1.10,armPR:1.10,abdL:-1.05,abdR:-1.05,foreL:0.10,foreR:0.10,spinePitch:-0.20,headPitch:-0.24,hipsY:0.02}],[0.56,{armPL:0.90,armPR:0.90,foreL:1.30,foreR:1.30,spinePitch:0.26,hipsY:-0.16},2],[0.62,{armPL:1.20,armPR:1.20,abdL:-1.20,abdR:-1.20,foreL:0.03,foreR:0.03,spinePitch:-0.26,headPitch:-0.26,hipsY:0.04},1],[0.84,{armPL:1.10,armPR:1.10,abdL:-0.94,abdR:-0.94,foreL:0.14,foreR:0.14,spinePitch:-0.14}],[1,GUARD_B]])}),
  ult('realityCrack','Reality Crack','base',272,[34,34,34,34,34,102],3.80,{note:'fendas de luz amarela em sequência contando no dano; última é o acerto final',
   cineKeys:expandKeys([[0,GUARD_B],[0.17,{hipsY:-0.18,spineYaw:-0.60,armPR:0.16,foreR:1.46,armPL:1.12,foreL:0.34,kneeR:0.74}],[0.24,{hipsY:-0.16,hipsPitch:0.32,spineYaw:0.60,armPR:1.58,foreR:0.02,armPL:0.44,foreL:1.20,thighL:0.82,kneeL:0.70},1],[0.68,{hipsY:-0.18,hipsPitch:0.30,spineYaw:0.56,armPR:1.52,foreR:0.08,armPL:0.48,foreL:1.14,thighL:0.80,kneeL:0.72}],[0.75,{hipsY:-0.20,spineYaw:0.30,armPR:1.30,foreR:0.50}],[0.79,{hipsY:-0.18,hipsPitch:0.36,spineYaw:0.66,armPR:1.62,foreR:0.00,thighL:0.86,kneeL:0.74},1],[1,GUARD_B]])}),
  ult('nirvana','Nirvana','base',299,[299],4.60,{cineDur:3.9,cd:8,bars:3,buddhistWheel:true,yellowRune:true,wholeWheelOnScreen:true,neverCut:true,note:'ultimate 3 da base: surge de colossal roda budista antes de explodir em runa amarela, luz cósmica amarela tomando a arena',
   cineKeys:expandKeys([[0,GUARD_B],[0.20,{hipsY:0.02,armPL:1.10,armPR:1.10,foreL:1.30,foreR:1.30,spinePitch:-0.02,headPitch:-0.10,kneeL:0.16,kneeR:0.16,thighL:0.16,thighR:-0.14}],[0.46,{hipsY:0.04,armPL:1.12,armPR:1.12,foreL:1.24,foreR:1.24,abdL:-0.30,abdR:-0.30,spinePitch:-0.06,headPitch:-0.14,kneeL:0.14,kneeR:0.14,thighL:0.14,thighR:-0.12}],[0.60,{hipsY:0.05,armPL:1.60,armPR:1.60,abdL:-1.05,abdR:-1.05,foreL:0.12,foreR:0.12,spinePitch:-0.20,headPitch:-0.22,kneeL:0.14,kneeR:0.14}],[0.70,{hipsY:-0.04,armPL:1.90,armPR:1.90,abdL:-0.70,abdR:-0.70,foreL:0.40,foreR:0.40,spinePitch:-0.22},2],[0.74,{hipsY:-0.16,hipsPitch:0.20,armPL:1.35,armPR:1.35,foreL:0.03,foreR:0.03,spinePitch:0.24,thighL:0.70,kneeL:0.62},1],[0.90,{hipsY:-0.10,armPL:1.10,armPR:1.10,foreL:0.24,foreR:0.24,spinePitch:0.16}],[1,GUARD_B]])})
 ],
 cosmic:[
  ult('cosmicBarrage','Cosmic Barrage','cosmic',272,[28,28,28,28,28,28,104],3.80,{note:'acertos de todos os lados contando no dano; último é o acerto final',
   cineKeys:expandKeys([[0,GUARD_B],[0.12,{hipsY:-0.26,hipsPitch:0.40,armPL:-0.20,armPR:-0.20,kneeL:0.92,kneeR:0.84},2],[0.30,{hipsPitch:0.50,armPR:1.50,foreR:0.04,armPL:-0.30,spineYaw:0.52}],[0.46,{hipsPitch:0.44,armPL:1.50,foreL:0.04,armPR:-0.30,spineYaw:-0.52}],[0.62,{hipsPitch:0.50,armPR:1.50,foreR:0.04,armPL:-0.30,spineYaw:0.52}],[0.73,{hipsY:-0.14,armPR:0.20,foreR:1.42,spineYaw:-0.56,armPL:1.00}],[0.79,{hipsY:-0.16,hipsPitch:0.34,armPR:1.62,foreR:0.00,spineYaw:0.64,armPL:0.42,thighL:0.84,kneeL:0.70},1],[0.90,{hipsY:-0.14,hipsPitch:0.24,armPR:1.40,foreR:0.16,spineYaw:0.46}],[1,GUARD_B]])}),
  ult('cosmicContainment','Cosmic Containment','cosmic',290,[290],4.40,{cineDur:3.5,note:'contém ataque que apagaria universos e devolve em explosão colossal vermelha e dourada',
   cineKeys:expandKeys([[0,GUARD_B],[0.12,{armPL:1.45,armPR:1.45,foreL:0.20,foreR:0.20,abdL:-0.56,abdR:-0.56,spinePitch:-0.10,hipsY:-0.16,thighR:-0.70},1],[0.34,{armPL:1.40,armPR:1.40,foreL:0.52,foreR:0.52,abdL:-0.46,abdR:-0.46,spinePitch:-0.02,hipsY:-0.26,thighL:0.86,kneeL:0.88,thighR:-0.76,kneeR:0.40}],[0.56,{armPL:1.06,armPR:1.06,foreL:1.24,foreR:1.24,spinePitch:0.24,hipsY:-0.28,thighL:0.88,kneeL:0.94,thighR:-0.76}],[0.65,{armPL:1.52,armPR:1.52,foreL:0.02,foreR:0.02,hipsPitch:0.34,spinePitch:0.18,hipsY:-0.18,thighL:0.86,kneeL:0.72,thighR:-0.78},1],[0.86,{armPL:1.44,armPR:1.44,foreL:0.12,foreR:0.12,hipsPitch:0.24,hipsY:-0.17,thighL:0.76,kneeL:0.66,thighR:-0.68}],[1,GUARD_B]])}),
  ult('cosmicBleeimInfiniteLight','Cosmic Bleeim: Infinite Light','cosmic',299,[299],4.60,{cineDur:3.9,cd:8,bars:3,darkensScenario:false,note:'forma cósmica plena explode, luz vermelha e dourada tomando a arena inteira, espaço-tempo bagunçando',
   cineKeys:expandKeys([[0,GUARD_B],[0.14,{armPL:0.50,armPR:0.50,foreL:1.10,foreR:1.10,spinePitch:0.30,hipsY:-0.24,kneeL:0.86,kneeR:0.80}],[0.42,{armPL:0.40,armPR:0.40,abdL:-0.80,abdR:-0.80,foreL:0.50,foreR:0.50,spinePitch:-0.22,headPitch:-0.28,hipsY:0.02,kneeL:0.20,kneeR:0.20}],[0.52,{armPL:1.20,armPR:1.20,abdL:-1.20,abdR:-1.20,foreL:0.03,foreR:0.03,spinePitch:-0.28,headPitch:-0.28,hipsY:0.05},1],[0.69,{armPL:2.30,armPR:2.30,abdL:-0.50,abdR:-0.50,foreL:0.24,foreR:0.24,spinePitch:-0.20}],[0.75,{armPL:1.30,armPR:1.30,foreL:0.02,foreR:0.02,hipsPitch:0.26,spinePitch:0.26,hipsY:-0.16,thighL:0.76,kneeL:0.66},1],[1,GUARD_B]])})
 ],
 desastre:[
  ult('disasterBarrage','Disaster Barrage','desastre',274,[28,28,28,28,28,28,106],3.80,{note:'acertos de todos os lados em preto e roxo contando no dano; último é o acerto final',
   cineKeys:expandKeys([[0,GUARD_B],[0.12,{hipsY:-0.32,hipsPitch:0.54,armPL:-0.40,armPR:-0.40,abdL:-0.60,abdR:-0.60,kneeL:1.02,kneeR:0.94,headPitch:-0.30},2],[0.32,{hipsPitch:0.66,armPL:1.40,armPR:-0.40,foreL:0.24,abdL:-0.50,headPitch:-0.32}],[0.52,{hipsPitch:0.66,armPL:-0.40,armPR:1.40,foreR:0.24,abdR:-0.50,headPitch:-0.32}],[0.73,{hipsY:0.02,armPL:2.40,armPR:2.40,foreL:0.70,foreR:0.70,spinePitch:-0.26}],[0.79,{hipsY:-0.28,hipsPitch:0.44,armPL:0.80,armPR:0.80,foreL:0.03,foreR:0.03,spinePitch:0.40,thighL:0.96,kneeL:0.98,headPitch:-0.26},1],[0.90,{hipsY:-0.24,hipsPitch:0.32,armPL:0.72,armPR:0.72,foreL:0.16,foreR:0.16,spinePitch:0.30,kneeL:0.86}],[1,GUARD_B]])}),
  ult('cosmicHeartOverload','Cosmic Heart Overload','desastre',292,[292],4.40,{cineDur:3.5,cosmicHeart:true,note:'coração cósmico sobrecarrega e explode em onda preta e roxa cobrindo a arena',
   cineKeys:expandKeys([[0,GUARD_B],[0.10,{armPL:0.90,armPR:0.90,foreL:1.55,foreR:1.55,spinePitch:0.26,hipsY:-0.16}],[0.24,{armPL:0.90,armPR:0.90,foreL:1.46,foreR:1.46,spinePitch:-0.06,hipsY:-0.06}],[0.36,{armPL:0.90,armPR:0.90,foreL:1.56,foreR:1.56,spinePitch:0.32,hipsY:-0.22,kneeL:0.80,kneeR:0.74}],[0.54,{armPL:0.84,armPR:0.84,foreL:1.58,foreR:1.58,spinePitch:0.44,hipsY:-0.30,kneeL:0.98,kneeR:0.90}],[0.62,{armPL:0.50,armPR:0.50,abdL:-1.16,abdR:-1.16,foreL:0.04,foreR:0.04,spinePitch:-0.32,headPitch:-0.30,hipsY:0.04,kneeL:0.18,kneeR:0.18},1],[0.84,{armPL:0.52,armPR:0.52,abdL:-1.00,abdR:-1.00,foreL:0.14,foreR:0.14,spinePitch:-0.22,headPitch:-0.20,hipsY:0.00}],[1,GUARD_B]])}),
  ult('cosmicDisaster','Cosmic Disaster','desastre',299,[299],4.60,{cineDur:3.9,cd:8,bars:3,darkensScenario:true,alreadyInForm:true,note:'já na forma Desastre, libera tudo de uma vez, energia preta e roxa apagando o cenário em volta do oponente',
   cineKeys:expandKeys([[0,GUARD_B],[0.12,{armPL:0.30,armPR:0.30,abdL:-0.90,abdR:-0.90,foreL:0.20,foreR:0.20,spinePitch:-0.16,headPitch:-0.18,hipsY:0.00},1],[0.40,{armPL:1.20,armPR:0.40,abdL:-0.70,abdR:-0.80,foreL:0.10,foreR:0.20,spinePitch:-0.10,spineYaw:-0.20,headPitch:-0.12}],[0.68,{armPL:1.36,armPR:0.30,abdL:-0.40,abdR:-0.70,foreL:0.06,foreR:0.40,spineYaw:-0.28,hipsY:-0.10}],[0.77,{armPL:1.20,foreL:1.30,armPR:1.52,foreR:0.02,spineYaw:0.50,hipsPitch:0.28,hipsY:-0.18,thighL:0.80,kneeL:0.70},1],[0.90,{armPR:1.36,foreR:0.14,spineYaw:0.36,hipsPitch:0.20,hipsY:-0.14,thighL:0.66,kneeL:0.58}],[1,GUARD_B]])})
 ]
};
var BLEEIM_EFFECTS={
 basics:{visual:'base socos e onda de luz cósmica amarela com faísca; Cosmic vermelho e dourado cósmico; Desastre preto e roxo cósmico, sem Chaos em nenhuma forma'},
 dash:{visual:'base desliza em luz cósmica amarela com rastro; Cosmic borrão vermelho e dourado; Desastre borrão preto e roxo cósmico'},
 grab:{visual:'Mudança de Sala teleporta os dois pra dimensão cromática, explosão de luz cósmica na cor da forma lá dentro e volta pra arena'},
 vontadeDoMonarca:{visual:'comando com eco cósmico na cor da forma, oponente trava um instante curto aberto pra apanhar'},
 cosmicLightWave:{visual:'onda de luz cósmica amarela pelo chão atravessando o cenário acertando de longe'},
 roomShiftStrike:{visual:'Mudança de Sala, some e reaparece atrás já socando com luz cósmica amarela lançando longe; longe demais erra e fica aberto'},
 cosmicClones:{visual:'clones de luz cósmica amarela avançando em sequência, cada clone com número próprio no dano'},
 lightAbsorption:{visual:'mão erguida absorvendo energia, onda de luz cósmica amarela em círculo empurrando e atordoando quem estiver perto'},
 cosmicSun:{visual:'vira energia amarela cósmica como um sol e explode em onda de luz cobrindo metade do cenário, nocaute'},
 realityCrack:{visual:'soco rachando a realidade, fendas de luz cósmica amarela abrindo em sequência cada uma com número próprio, nocaute'},
 nirvana:{visual:'colossal roda budista surge inteira na tela antes de explodir em runa amarela, luz cósmica amarela tomando a arena, nocaute',buddhistWheel:true,yellowRune:true,wholeWheelOnScreen:true,neverCut:true},
 cosmicBeam:{visual:'feixe colossal vermelho e dourado cósmico em linha reta atravessando o cenário empurrando até a parede'},
 spacetimeRush:{visual:'espaço-tempo bagunçando, atravessa o oponente 3 vezes em cortes vermelhos e dourados cada passagem com número próprio'},
 cosmicNova:{visual:'aura vermelha e dourada cósmica explode em onda em círculo empurrando e atordoando perto'},
 cosmicSphere:{visual:'esfera colossal vermelha e dourada nas mãos arremessada explodindo e cobrindo metade do cenário'},
 cosmicBarrage:{visual:'some no espaço-tempo bagunçado, acertos vermelhos e dourados de todos os lados em sequência cada um com número próprio, nocaute'},
 cosmicContainment:{visual:'contém energia que apagaria universos e devolve em explosão colossal vermelha e dourada, nocaute'},
 cosmicBleeimInfiniteLight:{visual:'forma cósmica plena explode, luz vermelha e dourada tomando a arena inteira com espaço-tempo bagunçando, nocaute'},
 disasterWave:{visual:'onda preta e roxa cósmica atravessando o cenário rachando o chão acertando de longe'},
 disasterRush:{visual:'atravessa o oponente 3 vezes em borrão preto e roxo cósmico, cada passagem com número próprio'},
 schrodingerEscape:{visual:'some como escapou da Caixa de Schrödinger, reaparece atrás explodindo energia preta e roxa lançando longe'},
 cosmicHeartPulse:{visual:'coração cósmico pulsa no peito e solta esfera preta e roxa cósmica explodindo no oponente'},
 disasterBarrage:{visual:'some e acerta de todos os lados em sequência preta e roxa cada acerto com número próprio, nocaute'},
 cosmicHeartOverload:{visual:'coração cósmico sobrecarrega e explode em onda preta e roxa cósmica cobrindo a arena, nocaute'},
 cosmicDisaster:{visual:'já na forma Desastre, libera tudo de uma vez, energia preta e roxa cósmica apagando o cenário em volta do oponente, nocaute'},
 entry:{visual:'portal de luz cósmica na cor da forma na frente da câmera, aura explodindo, guarda de líder dos Defensores, sem mudar tempo nem coreografia'},
 victory:{visual:'de pé olhando o caído com luz cósmica na cor da forma emanando, símbolo de esperança'}
};

/* =====================================================================
 * DESENHO DOS EFEITOS
 * Tudo sai em UM draw call: quads instanciados + 1 atlas pintado em
 * código (sem baixar imagem, então efeito nunca some por asset).
 * O atlas guarda "calor" em cinza: 0 contorno, .4 corpo, .74 luz,
 * 1 núcleo. A cor vem da rampa da forma, por isso as formas não se
 * misturam. Efeito some por erosão, não por transparência lavada.
 * ===================================================================== */
/* +16 = célula espelhada em 4 (dobra a resolução dos desenhos redondos) */
var C={glow:16,spark:17,ring:18,crest:3,beam:4,crack:5,shard:6,wheel:23,rune:24,heart:9,cut:10,orb:11,clone:12,warp:29,burst:14,veil:31};
var FORM_IDS=['base','cosmic','desastre'];
var PI=Math.PI;
function cl(x){return x<0?0:x>1?1:x;}
function seg(k,a,b){return cl((k-a)/((b-a)||1e-6));}
function eo(x){x=1-cl(x);return 1-x*x*x;}
function lerp(a,b,t){return a+(b-a)*t;}

var atlasCanvas=null;
function paintAtlas(){
 if(atlasCanvas)return atlasCanvas;
 var cv=document.createElement('canvas');cv.width=cv.height=1024;
 var c=cv.getContext('2d'),seed=7;
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
 function g(h,a){var v=Math.round(h*255);return'rgba('+v+','+v+','+v+','+(a===undefined?1:a)+')';}
 function cell(i,fn){c.save();var x=(i%4)*256,y=Math.floor(i/4)*256;c.beginPath();c.rect(x,y,256,256);c.clip();c.translate(x+4,y+4);c.scale(248,248);c.lineCap='round';c.lineJoin='round';fn();c.restore();}
 var INK=[[0,1],[0.4,0.70],[0.74,0.40],[1,0.15]];
 function ink(path,w){INK.forEach(function(l){c.strokeStyle=g(l[0]);c.lineWidth=w*l[1];c.beginPath();path();c.stroke();});}
 function solid(path,cx,cy,layers){layers.forEach(function(l){c.save();c.translate(cx,cy);c.scale(l[1],l[2]||l[1]);c.translate(-cx,-cy);c.fillStyle=g(l[0]);c.beginPath();path();c.closePath();c.fill();c.restore();});}
 function poly(p){p.forEach(function(q,i){if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1]);});}
 function fade(r0){var r=c.createRadialGradient(0,0,r0,0,0,1);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(1,'rgba(0,0,0,0)');c.globalCompositeOperation='destination-in';c.fillStyle=r;c.fillRect(-0.05,-0.05,1.1,1.1);c.globalCompositeOperation='source-over';}
 /* 0 brilho */
 cell(0,function(){var r=c.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,g(1,0.95));r.addColorStop(0.22,g(0.74,0.70));r.addColorStop(0.55,g(0.42,0.26));r.addColorStop(1,g(0.30,0));c.fillStyle=r;c.fillRect(-0.05,-0.05,1.1,1.1);});
 /* 1 faísca de 4 pontas */
 cell(1,function(){[[0,0.97],[0.5,0.80],[0.8,0.55],[1,0.30]].forEach(function(l){var s=l[1];c.fillStyle=g(l[0]);c.beginPath();c.moveTo(-0.02,-0.02);c.lineTo(s,-0.02);c.quadraticCurveTo(0.10*s,0.10*s,-0.02,s);c.closePath();c.fill();});});
 /* 2 anel de choque */
 cell(2,function(){ink(function(){c.arc(0,0,0.84,-0.1,1.7);},0.20);ink(function(){c.arc(0,0,0.62,-0.1,1.7);},0.05);});
 /* 3 crista de onda */
 cell(3,function(){solid(function(){c.moveTo(0.02,1);c.bezierCurveTo(0.10,0.62,0.30,0.20,0.74,0.05);c.bezierCurveTo(0.66,0.16,0.62,0.26,0.70,0.36);c.bezierCurveTo(0.84,0.30,0.93,0.34,0.98,0.46);c.bezierCurveTo(0.86,0.46,0.80,0.56,0.84,0.70);c.bezierCurveTo(0.88,0.84,0.94,0.92,0.98,1);},0.56,1,[[0,1],[0.4,0.91],[0.74,0.64],[1,0.32]]);});
 /* 4 corpo do feixe (emenda na horizontal) */
 cell(4,function(){[[0,0.42],[0.4,0.35],[0.74,0.21],[1,0.09]].forEach(function(l,n){var i,x;c.fillStyle=g(l[0]);c.beginPath();for(i=0;i<=40;i++){x=-0.03+1.06*i/40;c.lineTo(x,0.5-l[1]*(1+0.13*Math.sin(x*PI*6+n)));}for(i=40;i>=0;i--){x=-0.03+1.06*i/40;c.lineTo(x,0.5+l[1]*(1+0.13*Math.sin(x*PI*4+n*2)));}c.closePath();c.fill();});});
 /* 5 rachadura */
 cell(5,function(){var main=[[0.02,0.5],[0.14,0.44],[0.24,0.57],[0.38,0.41],[0.5,0.56],[0.63,0.43],[0.76,0.55],[0.88,0.46],[0.98,0.5]],br=[[[0.24,0.57],[0.32,0.80],[0.40,0.94]],[[0.38,0.41],[0.46,0.20],[0.42,0.06]],[[0.63,0.43],[0.72,0.20],[0.82,0.10]],[[0.76,0.55],[0.84,0.75],[0.94,0.86]]];
  INK.forEach(function(l){c.strokeStyle=g(l[0]);c.lineWidth=0.06*l[1];br.forEach(function(b){c.beginPath();poly(b);c.stroke();});c.lineWidth=0.12*l[1];c.beginPath();poly(main);c.stroke();});});
 /* 6 estilhaço */
 cell(6,function(){solid(function(){poly([[0.5,0.02],[0.76,0.56],[0.55,0.98],[0.24,0.62]]);},0.5,0.56,[[0,1],[0.4,0.80]]);c.fillStyle=g(0.74);c.beginPath();poly([[0.5,0.18],[0.66,0.56],[0.50,0.50]]);c.closePath();c.fill();c.strokeStyle=g(1);c.lineWidth=0.018;c.beginPath();poly([[0.5,0.20],[0.50,0.50],[0.53,0.84]]);c.stroke();});
 /* 7 roda budista: aro, 8 raios, cubo, pétalas */
 cell(7,function(){c.fillStyle=g(0.24,0.55);c.beginPath();c.moveTo(-0.05,-0.05);c.lineTo(0.76,-0.05);c.arc(0,0,0.76,0,PI/2);c.lineTo(-0.05,0.76);c.closePath();c.fill();
  [0,PI/4,PI/2].forEach(function(a){ink(function(){c.moveTo(Math.cos(a)*0.18,Math.sin(a)*0.18);c.lineTo(Math.cos(a)*0.72,Math.sin(a)*0.72);},0.085);});
  [PI/8,PI*3/8].forEach(function(a){ink(function(){var x=Math.cos(a),y=Math.sin(a);c.moveTo(x*0.40,y*0.40);c.quadraticCurveTo(x*0.52-y*0.10,y*0.52+x*0.10,x*0.66,y*0.66);c.quadraticCurveTo(x*0.52+y*0.10,y*0.52-x*0.10,x*0.40,y*0.40);},0.035);});
  ink(function(){c.arc(0,0,0.32,-0.1,1.7);},0.05);ink(function(){c.arc(0,0,0.75,-0.1,1.7);},0.13);ink(function(){c.arc(0,0,0.89,-0.1,1.7);},0.045);
  [0,PI/4,PI/2].forEach(function(a){var x=Math.cos(a)*0.89,y=Math.sin(a)*0.89;solid(function(){c.arc(x,y,0.075,0,PI*2);},x,y,[[0,1],[0.4,0.74],[0.8,0.42]]);});
  solid(function(){c.arc(0,0,0.18,0,PI*2);},0,0,[[0,1],[0.4,0.82],[0.74,0.56],[1,0.26]]);});
 /* 8 runa: geometria abstrata, sem escrita inventada */
 cell(8,function(){ink(function(){c.arc(0,0,0.92,-0.1,1.7);},0.07);ink(function(){c.arc(0,0,0.79,-0.1,1.7);},0.035);
  for(var i=1;i<9;i++){(function(a){ink(function(){c.moveTo(Math.cos(a)*0.80,Math.sin(a)*0.80);c.lineTo(Math.cos(a)*0.90,Math.sin(a)*0.90);},0.028);})(i*PI/18);}
  ink(function(){c.moveTo(0.79,0);c.lineTo(0,0.79);},0.055);ink(function(){c.moveTo(0.56,-0.05);c.lineTo(0.56,0.56);c.lineTo(-0.05,0.56);},0.05);
  ink(function(){c.arc(0,0,0.34,-0.1,1.7);},0.055);ink(function(){c.moveTo(0.24,0.24);c.lineTo(0.56,0.56);},0.04);
  solid(function(){c.moveTo(-0.02,-0.02);c.lineTo(0.30,-0.02);c.quadraticCurveTo(0.06,0.06,-0.02,0.30);},0,0,[[0,1],[0.5,0.80],[1,0.46]]);});
 /* 9 coração cósmico */
 cell(9,function(){solid(function(){c.moveTo(0.5,0.94);c.bezierCurveTo(0.10,0.62,0.02,0.38,0.13,0.21);c.bezierCurveTo(0.24,0.05,0.44,0.08,0.5,0.28);c.bezierCurveTo(0.56,0.08,0.76,0.05,0.87,0.21);c.bezierCurveTo(0.98,0.38,0.90,0.62,0.5,0.94);},0.5,0.47,[[0,1],[0.4,0.84]]);
  [[[0.5,0.46],[0.36,0.36],[0.24,0.34]],[[0.5,0.46],[0.62,0.34],[0.76,0.30]],[[0.5,0.46],[0.46,0.64],[0.51,0.80]],[[0.5,0.46],[0.64,0.54],[0.72,0.50]]].forEach(function(v){c.strokeStyle=g(0.74);c.lineWidth=0.035;c.beginPath();poly(v);c.stroke();});
  solid(function(){c.arc(0.5,0.46,0.15,0,PI*2);},0.5,0.46,[[0.74,1],[1,0.58]]);});
 /* 10 corte: cauda fina à esquerda, cabeça à direita */
 cell(10,function(){solid(function(){c.moveTo(0,0.5);c.quadraticCurveTo(0.72,-0.34,1,0.5);c.quadraticCurveTo(0.72,1.34,0,0.5);},0.60,0.5,[[0,1,1],[0.4,0.94,0.76],[0.74,0.84,0.48],[1,0.68,0.20]]);});
 /* 11 esfera em espiral */
 cell(11,function(){[[0,0.485],[0.4,0.44]].forEach(function(l){c.fillStyle=g(l[0]);c.beginPath();c.arc(0.5,0.5,l[1],0,PI*2);c.fill();});
  [[0.74,0.075],[1,0.024]].forEach(function(l){for(var a=0;a<3;a++){c.strokeStyle=g(l[0]);c.lineWidth=l[1];c.beginPath();for(var i=0;i<=14;i++){var t=i/14,an=a*PI*2/3+t*2.6,r=0.10+0.31*t;c.lineTo(0.5+Math.cos(an)*r,0.5+Math.sin(an)*r);}c.stroke();}});
  c.fillStyle=g(0.74);c.beginPath();c.arc(0.5,0.5,0.15,0,PI*2);c.fill();c.fillStyle=g(1);c.beginPath();c.arc(0.5,0.5,0.08,0,PI*2);c.fill();});
 /* 12 silhueta de clone (só corpo de luz, sem roupa) */
 cell(12,function(){var limbs=[[0.15,[[0.47,0.25],[0.42,0.52]]],[0.062,[[0.42,0.27],[0.30,0.40],[0.42,0.43]]],[0.085,[[0.40,0.54],[0.29,0.74],[0.11,0.93]]],[0.085,[[0.44,0.54],[0.62,0.70],[0.60,0.93]]],[0.066,[[0.50,0.26],[0.70,0.28],[0.92,0.27]]]];
  [[0,0.045],[0.4,0.012],[0.74,-0.034]].forEach(function(l){limbs.forEach(function(b){c.strokeStyle=g(l[0]);c.lineWidth=Math.max(0.016,b[0]+l[1]);c.beginPath();poly(b[1]);c.stroke();});c.fillStyle=g(l[0]);c.beginPath();c.arc(0.51,0.12,0.062+l[1]*0.5,0,PI*2);c.fill();});
  c.fillStyle=g(1);c.beginPath();c.arc(0.92,0.27,0.035,0,PI*2);c.fill();});
 /* 13 malha do espaço-tempo dobrada */
 cell(13,function(){[[0,0.034],[0.74,0.016]].forEach(function(l){c.strokeStyle=g(l[0]);c.lineWidth=l[1];for(var i=0;i<6;i++)for(var ax=0;ax<2;ax++){c.beginPath();for(var j=0;j<=24;j++){var a=i/5.2,b=j/24*1.05,f=1-0.52*Math.exp(-3.4*(a*a+b*b));if(ax)c.lineTo(b*f,a*f);else c.lineTo(a*f,b*f);}c.stroke();}});fade(0.55);});
 /* 14 explosão de pontas irregulares */
 cell(14,function(){var p=[],n=17;for(var i=0;i<n*2;i++){var a=i*PI/n,r=i%2?0.21+0.05*rnd():0.33+0.16*rnd();p.push([0.5+Math.cos(a)*r,0.5+Math.sin(a)*r]);}solid(function(){poly(p);},0.5,0.5,[[0,1],[0.4,0.85],[0.74,0.56],[1,0.30]]);});
 /* 15 campo de luz com raios: arena inteira */
 cell(15,function(){c.fillStyle=g(0.40);c.fillRect(-0.05,-0.05,1.1,1.1);for(var i=0;i<9;i++){var a=(i+0.2+0.5*rnd())*PI/18,w=0.018+0.034*rnd();c.fillStyle=g(i%2?0.62:0.76);c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a-w)*1.5,Math.sin(a-w)*1.5);c.lineTo(Math.cos(a+w)*1.5,Math.sin(a+w)*1.5);c.closePath();c.fill();}
  var r=c.createRadialGradient(0,0,0,0,0,0.34);r.addColorStop(0,g(0.92,0.9));r.addColorStop(1,g(0.55,0));c.fillStyle=r;c.fillRect(-0.05,-0.05,0.5,0.5);fade(0.74);});
 atlasCanvas=cv;return cv;
}

/* Índice dos golpes: aponta pros MESMOS objetos de dados acima. */
var MV={};
(function(){var k,f;for(k in BLEEIM_BASICS)MV[k]={m:BLEEIM_BASICS[k],kind:'basic',form:null};
 for(f in BLEEIM_SPECIALS)for(k in BLEEIM_SPECIALS[f])MV[k]={m:BLEEIM_SPECIALS[f][k],kind:'special',form:f};
 for(f in BLEEIM_ULTIMATES)BLEEIM_ULTIMATES[f].forEach(function(u){MV[u.id]={m:u,kind:'ult',form:f};});
 ['dash','grab','vontadeDoMonarca','entry','victory'].forEach(function(n){MV[n]={m:null,kind:'move',form:null};});})();
/* Momento visual (0..1 da animação) em que cada acerto aparece no
 * desenho. É só pra sincronizar o número com a imagem, não é regra. */
var CLIMAX={cosmicSun:0.60,nirvana:0.72,cosmicContainment:0.64,cosmicBleeimInfiniteLight:0.74,cosmicHeartOverload:0.61,cosmicDisaster:0.76};
function hitU(id,i){var e=MV[id];if(!e||!e.m)return 0;var n=e.m.hits.length;if(e.kind==='ult')return n===1?CLIMAX[id]:0.28+0.50*i/(n-1);return e.m.a0+(e.m.a1-e.m.a0)*(i+0.5)/n;}

/* Respiro e peso por cima da pose pronta. Passe a pose calculada
 * (nunca a GUARD_B direto: se passar, devolve uma cópia). */
function livePose(out,state,t,formId){
 if(out===GUARD_B||!out){var o=blankPose();for(var g in GUARD_B)o[g]=GUARD_B[g];out=o;}
 function add(k,v){out[k]=(out[k]||0)+v;}
 var a=formId==='cosmic'?1.2:formId==='desastre'?1.1:1,b=Math.sin(t*2.3),l=Math.sin(t*2.3-0.55),s;
 if(state==='walk'||state==='run'){var r=state==='run',f=r?13:8;s=Math.sin(t*f);add('hipsY',-Math.abs(s)*(r?0.030:0.016));add('spineYaw',s*(r?0.10:0.05));add('hipsRoll',s*(r?0.035:0.022));add('spinePitch',r?0.10:0.03);add('headPitch',r?-0.07:-0.02);}
 else if(state==='jump'){add('spinePitch',-0.05);add('abdL',-0.12);add('abdR',-0.12);add('headPitch',-0.05);}
 else if(state==='block'){add('hipsY',-0.03+b*0.004);add('spinePitch',0.06);add('kneeL',0.08);add('kneeR',0.08);}
 else if(state==='hurt'){s=Math.sin(t*34)*0.018;add('spinePitch',-0.10+s);add('headPitch',-0.12);add('hipsY',-0.03);}
 else{add('hipsY',b*0.011*a);add('spinePitch',b*0.020*a);add('headPitch',-b*0.012*a);add('armPL',l*0.028*a);add('armPR',l*0.024*a);add('abdL',-(b+1)*0.010*a);add('abdR',-(b+1)*0.010*a);add('kneeL',-b*0.012*a);add('kneeR',-b*0.012*a);
  if(formId==='desastre'){s=Math.pow(Math.max(0,Math.sin(t*5.2)),6);add('spinePitch',-s*0.022);}}
 return out;
}

var VERT=[
'attribute vec3 iPos;attribute vec4 iTf;attribute vec4 iSt;attribute vec2 iEr;',
'uniform vec3 uAxis;uniform vec3 uDepth;uniform vec3 uPal[28];',
'varying vec4 vA;varying vec4 vFx;varying float vMir;varying vec3 vC0;varying vec3 vC1;varying vec3 vC2;varying vec3 vC3;',
'void main(){',
' vec2 q=position.xy;float mir=step(15.5,iSt.x);float ce=floor(iSt.x-16.0*mir+0.5);float row=floor((ce+0.5)/4.0);',
' vA=vec4(q*2.0,ce-4.0*row,row);vMir=mir;vFx=vec4(iSt.z,iSt.w,iEr.x,iEr.y);',
' vec2 s=q*iTf.xy;float cs=cos(iTf.z);float sn=sin(iTf.z);vec2 r=vec2(s.x*cs-s.y*sn,s.x*sn+s.y*cs);',
' vec3 wp=uAxis*iPos.x+vec3(0.0,iPos.y,0.0)+uDepth*iPos.z;vec4 mv;',
' if(iTf.w<0.5){mv=viewMatrix*vec4(wp,1.0);mv.xy+=r;}',
' else if(iTf.w<1.5){mv=viewMatrix*vec4(wp+uAxis*r.x+uDepth*r.y,1.0);}',
' else{mv=viewMatrix*vec4(wp+uAxis*r.x+vec3(0.0,r.y,0.0),1.0);}',
' int p=int(iSt.y+0.5)*4;vC0=uPal[p];vC1=uPal[p+1];vC2=uPal[p+2];vC3=uPal[p+3];',
' gl_Position=projectionMatrix*mv;}'].join('\n');
var FRAG=[
'uniform sampler2D uMap;',
'varying vec4 vA;varying vec4 vFx;varying float vMir;varying vec3 vC0;varying vec3 vC1;varying vec3 vC2;varying vec3 vC3;',
'void main(){',
' vec2 p=mix(vec2(vA.x,-vA.y)*0.5+0.5,abs(vA.xy),vMir);',
' vec4 t=texture2D(uMap,(vA.zw+0.015625+p*0.96875)*0.25);',
' float a=t.a*smoothstep(vFx.w-0.16,vFx.w+0.01,t.r+0.01)*vFx.x;',
' if(a<0.01)discard;',
' float h=clamp(t.r+vFx.z,0.0,1.0);',
' vec3 c=mix(vC0,vC1,smoothstep(0.04,0.36,h));c=mix(c,vC2,smoothstep(0.46,0.72,h));c=mix(c,vC3,smoothstep(0.80,1.0,h));',
' gl_FragColor=vec4(c*a,a*(1.0-vFx.y));}'].join('\n');

function createRuntime(THREE,scene,opts){
 opts=opts||{};
 var Q={low:[96,0.6],mid:[156,1],high:[220,1.3]}[opts.quality]||[156,1];
 var CAP=Q[0],DENS=Q[1],ST=13,gain=opts.intensity===undefined?1:opts.intensity;
 var FL=opts.floorY||0,cam=opts.camera||null,PRISM=opts.prism!==false;
 var ax=1,az=0;if(opts.axis){var al=Math.sqrt(opts.axis.x*opts.axis.x+opts.axis.z*opts.axis.z)||1;ax=opts.axis.x/al;az=opts.axis.z/al;}
 var dx=-az,dz=ax;
 /* ---- rampas de cor saindo das FORMS ---- */
 function rgb(h){return[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255];}
 function mx(a,b,t){return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];}
 function mul(a,s){return[a[0]*s,a[1]*s,a[2]*s];}
 var pal=[];
 FORM_IDS.forEach(function(id){var f=FORMS[id],li=rgb(f.colorLight),co=rgb(f.colorCore),d3=id==='desastre';
  /* Desastre: corpo preto com CONTORNO roxo, legível em cenário escuro */
  pal.push(d3?li:mul(rgb(f.colorDeep),id==='base'?0.55:0.85),rgb(f.color),li,mx(li,co,d3?0.70:0.45));});
 [[0.15,0.75,0.95],[0.90,0.25,0.75],[0.35,0.85,0.45],[0.98,0.60,0.20]].forEach(function(p){pal.push(mul(p,0.12),mul(p,0.50),mul(p,0.85),mx(p,[1,1,1],0.30));});
 /* ---- malha única ---- */
 var tex=new THREE.CanvasTexture(paintAtlas());tex.flipY=false;tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;
 var data=new Float32Array(CAP*ST),geo=new THREE.InstancedBufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-0.5,-0.5,0,0.5,-0.5,0,-0.5,0.5,0,0.5,0.5,0]),3));
 geo.setIndex([0,1,2,2,1,3]);
 var ib=new THREE.InstancedInterleavedBuffer(data,ST,1);if(ib.setUsage&&THREE.DynamicDrawUsage)ib.setUsage(THREE.DynamicDrawUsage);
 geo.setAttribute('iPos',new THREE.InterleavedBufferAttribute(ib,3,0));geo.setAttribute('iTf',new THREE.InterleavedBufferAttribute(ib,4,3));
 geo.setAttribute('iSt',new THREE.InterleavedBufferAttribute(ib,4,7));geo.setAttribute('iEr',new THREE.InterleavedBufferAttribute(ib,2,11));
 var mat=new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,blending:THREE.NormalBlending,premultipliedAlpha:true,
  uniforms:{uMap:{value:tex},uAxis:{value:new THREE.Vector3(ax,0,az)},uDepth:{value:new THREE.Vector3(dx,0,dz)},uPal:{value:pal.map(function(p){return new THREE.Vector3(p[0],p[1],p[2]);})}}});
 var mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=50;mesh.visible=false;mesh.name='BleeimFX';scene.add(mesh);
 /* ---- contorno no corpo (sem draw call a mais) ---- */
 var rim={uBlRim:{value:new THREE.Vector3()},uBlShade:{value:new THREE.Vector3()},uBlPow:{value:0.6}},patched=[];
 function patch(m){
  if(!m||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return;
  for(var i=0;i<patched.length;i++)if(patched[i].m===m)return;
  var old=m.onBeforeCompile,hadKey=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey'),oldKeyFn=m.customProgramCacheKey,key='bleeimRim|'+(oldKeyFn?oldKeyFn.call(m):'');
  patched.push({m:m,old:old,hadKey:hadKey,oldKeyFn:oldKeyFn});
  m.onBeforeCompile=function(sh,r){if(old)old.call(m,sh,r);sh.uniforms.uBlRim=rim.uBlRim;sh.uniforms.uBlShade=rim.uBlShade;sh.uniforms.uBlPow=rim.uBlPow;
   sh.fragmentShader='uniform vec3 uBlRim;uniform vec3 uBlShade;uniform float uBlPow;\n'+sh.fragmentShader.replace('#include <tonemapping_fragment>',
    '{float blF=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));blF=smoothstep(0.55,0.95,blF);float blL=dot(gl_FragColor.rgb,vec3(0.3,0.59,0.11));gl_FragColor.rgb+=uBlShade*(1.0-smoothstep(0.0,0.35,blL))*0.10;gl_FragColor.rgb=mix(gl_FragColor.rgb,uBlRim,blF*uBlPow);}\n#include <tonemapping_fragment>');};
  m.customProgramCacheKey=function(){return key;};m.needsUpdate=true;
 }
 /* ---- estado ---- */
 var T=0,DT=0,fi=0,shake=0,flash=0,auraOn=true,side=1,baseW=0;
 var self=opts.self||null,foe=opts.foe||null,su=0,sv=FL,fu=2,fv=FL,d=1,AU=0,AV=0;
 var tmp=new THREE.Vector3(),V={u:0,v:1.6,w:0,h:4.5,wid:8};
 var lay=[new Float32Array(CAP*ST),new Float32Array(CAP*ST),new Float32Array(CAP*ST)],ln=[0,0,0];
 /* camada, célula, plano(0 câmera,1 chão,2 luta), posição, tamanho... */
 function draw(L,ce,pl,u,v,w,sx,sy,rot,a,add,heat,ero,pa){
  var n=ln[L];if(n>=CAP||a<=0.01||ero>=1.14)return;var b=lay[L],o=n*ST;
  b[o]=u;b[o+1]=v;b[o+2]=baseW+side*w;b[o+3]=sx;b[o+4]=sy;b[o+5]=rot;b[o+6]=pl;b[o+7]=ce;b[o+8]=pa===undefined?fi:pa;b[o+9]=add>0.5?a*gain:a;b[o+10]=add;b[o+11]=heat;b[o+12]=ero;ln[L]=n+1;}
 /* ---- partículas em pool fixo ---- */
 var PN=Math.round(CAP*0.55),P=[],pi=0,i0;
 function blankP(){return{on:false,t:0,life:1,ce:0,L:1,pl:0,u:0,v:0,w:0,x0:1,y0:1,x1:1,y1:1,vu:0,vv:0,g:0,rot:0,vr:0,a:1,add:0,heat:0,er:0.5,pa:0};}
 for(i0=0;i0<PN;i0++)P.push(blankP());var trash=blankP();
 function spawn(ce,L,pl,u,v,w,life,x0,y0,x1,y1){var p=trash;for(var i=0;i<PN;i++){pi=(pi+1)%PN;if(!P[pi].on){p=P[pi];break;}}
  p.on=p!==trash;p.t=0;p.life=life;p.ce=ce;p.L=L;p.pl=pl;p.u=u;p.v=v;p.w=w;p.x0=x0;p.y0=y0;p.x1=x1;p.y1=y1;p.vu=p.vv=p.g=p.rot=p.vr=p.add=p.heat=0;p.a=1;p.er=0.5;p.pa=fi;return p;}
 /* energia de cada forma: estrela na base, brasa cortante no Cosmic,
  * estilhaço no Desastre */
 function bit(u,v,w,an,spd,sz,life,g){var p;if(fi===0)p=spawn(C.spark,2,2,u,v,w,life,sz,sz,sz*0.3,sz*0.3);else if(fi===1)p=spawn(C.cut,2,2,u,v,w,life,sz*2.1,sz*0.42,sz*0.9,sz*0.16);else p=spawn(C.shard,2,2,u,v,w,life,sz*0.85,sz*1.35,sz*0.4,sz*0.6);
  p.vu=Math.cos(an)*spd;p.vv=Math.sin(an)*spd;p.g=g;p.rot=fi===2?an+PI/2:fi===1?an:Math.random()*PI;p.vr=fi===1?0:(Math.random()-0.5)*9;return p;}
 function bits(n,u,v,an,spread,spd,sz,life,g){n=Math.max(1,Math.round(n*DENS));for(var i=0;i<n;i++)bit(u,v,0.18+Math.random()*0.15,an+(Math.random()-0.5)*spread,spd*(0.55+Math.random()*0.7),sz*(0.7+Math.random()*0.6),life*(0.7+Math.random()*0.5),g);}
 function gather(n,u,v,R,life){n=Math.max(1,Math.round(n*DENS));for(var i=0;i<n;i++){var a=Math.random()*PI*2,r=R*(0.7+Math.random()*0.4),p=bit(u+Math.cos(a)*r,v+Math.sin(a)*r,0.12,a+PI,r/life,0.15,life,0);p.er=0.85;}}
 function ringP(u,v,r,life,flat,heat,L){var p=spawn(C.ring,L===undefined?1:L,2,u,v,0.12,life,r*0.4,(flat?0.10:0.4)*r,r*2.12,(flat?0.46:2.12)*r);p.heat=heat||0;p.er=0.35;return p;}
 function boom(u,v,R,life){var p=spawn(C.glow,0,0,u,v,-0.2,life*1.2,R*1.6,R*1.6,R*3.0,R*3.0);p.add=1;p.a=0.55;
  p=spawn(C.burst,2,0,u,v,0.28,life,R*0.7,R*0.7,R*2.2,R*2.2);p.rot=Math.random()*6;p.vr=0.9;p.er=0.22;
  p=spawn(C.burst,2,0,u,v,0.32,life*0.62,R*0.4,R*0.4,R*1.25,R*1.25);p.rot=Math.random()*6;p.heat=0.24;p.er=0.30;
  ringP(u,v,R*1.35,life*1.15,false,0,1);bits(4+R*4,u,v,PI/2,PI*2,3.2+R*1.6,0.20+R*0.05,life*1.7,5);shake=Math.max(shake,Math.min(1,R*0.38));flash=1;}
 function charge(u,v,r){if(r<=0.02)return;var j=1+0.08*Math.sin(T*46);draw(1,C.glow,0,u,v,0.10,r*2.4,r*2.4,0,0.60,1,0,0);draw(2,C.burst,0,u,v,0.20,r*1.05*j,r*1.05*j,T*7,1,0,0.08,0);draw(2,C.orb,0,u,v,0.22,r*0.56,r*0.56,-T*11,1,0,0.10,0);}
 /* Mudança de Sala: moldura de sala que abre e fecha */
 function door(u,v,o,er,box){var w=0.08+o*(box?1.25:0.95),h=box?1.55:2.15,q=box?0.24:0.15,j=box?Math.sin(T*60)*0.02:0,yy=v+(box?0.22:0);
  draw(2,C.cut,2,u-w/2+j,yy+h/2,0.2,h*1.12,q,PI/2,1,0,0,er);draw(2,C.cut,2,u+w/2+j,yy+h/2,0.2,h*1.12,q,-PI/2,1,0,0,er);
  if(o>0.05){draw(2,C.cut,2,u,yy+h,0.2,w*1.25,q*0.85,0,1,0,0,er);draw(2,C.cut,2,u,yy+0.05,0.2,-w*1.25,q*0.85,0,1,0,0,er);}
  if(box&&o>0.05){draw(0,C.cut,2,u-w/2+0.24,yy+h/2+0.22,-0.3,h,q*0.6,PI/2,1,0,0,er);draw(0,C.cut,2,u+w/2+0.24,yy+h/2+0.22,-0.3,h,q*0.6,-PI/2,1,0,0,er);draw(0,C.cut,2,u+0.24,yy+h+0.22,-0.3,w*1.15,q*0.6,0,1,0,0,er);}
  draw(0,C.glow,2,u,yy+h/2,-0.15,w*1.8,h*1.5,0,0.45,1,0,er);}
 /* Retângulo realmente visível no plano da luta: é o que garante a
  * roda budista inteira na tela em qualquer celular e zoom. */
 function view(w){
  if(!cam){V.u=(su+fu)/2;V.v=FL+1.7;V.w=w;V.h=3.8;V.wid=6.5;return V;}
  var e=cam.matrixWorld.elements,f0=-e[8],f1=-e[9],f2=-e[10],cW=e[12]*dx+e[14]*dz,fW=f0*dx+f2*dz,t=(baseW+side*w-cW)/(Math.abs(fW)<0.1?1e-6:fW);
  if(!(t>1&&t<60))t=8;
  var x=e[12]+f0*t,y=e[13]+f1*t,z=e[14]+f2*t;V.u=x*ax+z*az;V.v=y;V.w=side*(x*dx+z*dz-baseW);
  if(cam.isOrthographicCamera){V.h=(cam.top-cam.bottom)/(cam.zoom||1);V.wid=(cam.right-cam.left)/(cam.zoom||1);}
  else{V.h=2*t*Math.tan((cam.fov||50)*PI/360)/(cam.zoom||1);V.wid=V.h*(cam.aspect||1.78);}
  return V;}
 function flood(u,q,er,heat,a,f){var c=view(-1.0);draw(0,C.veil,0,u===null?c.u:u,c.v,c.w,c.wid*(f||2.2)*q,c.h*(f||2.2)*q,0,a,0,heat,er);}
 function anc(name,k,m,up){
  if(opts.anchor&&opts.anchor(name,tmp)===true){AU=tmp.x*ax+tmp.z*az;AV=tmp.y;return;}
  var e=m&&m.a0!==undefined?Math.sin(PI*cl((k-m.a0+0.12)/(m.a1-m.a0+0.24))):0,r=Math.min(1.1,(m&&m.reach||1)*0.62);
  if(up){AU=su+d*0.14;AV=sv+2.12;}else if(name==='fistR'){AU=su+d*(0.32+e*r*0.8);AV=sv+1.28;}else if(name==='fistL'){AU=su+d*0.40;AV=sv+1.22;}
  else if(name==='footR'){AU=su+d*e*r*1.1;AV=sv+0.10+e*1.20;}else if(name==='footL'){AU=su+d*(0.2+e*r);AV=sv+0.12;}
  else if(name==='chest'){AU=su+d*0.10;AV=sv+1.30;}else if(name==='head'){AU=su+d*0.10;AV=sv+1.64;}else{AU=su;AV=sv+1.02;}}
 function posU(o){var p=o.position||o;return p.x*ax+p.z*az;}
 function sync(){
  if(self){var p=self.position||self;su=posU(self);sv=p.y;baseW=p.x*dx+p.z*dz;}
  if(foe){fu=posU(foe);fv=(foe.position||foe).y;d=fu>=su?1:-1;}else{fu=su+d*2;fv=FL;}
  if(cam){var e=cam.matrixWorld.elements;side=e[12]*dx+e[14]*dz>=baseW?1:-1;}}
 function on(s,x){return s.pk<x&&s.k>=x;}
 function tick(s,iv){return Math.floor(s.t/iv)!==Math.floor((s.t-DT)/iv);}
 function tgt(s){return s.u0+s.d*Math.min(s.m.reach,Math.abs(fu-s.u0));}
 function hide(){fx.bodyVisible=false;}
 /* rastro que segue o punho/pé de verdade */
 function trail(s,k,name,w,off){var t=s.tr,i;if(!off){anc(name,k,s.m);for(i=6;i>0;i--){t[i*2]=t[i*2-2];t[i*2+1]=t[i*2-1];}t[0]=AU;t[1]=AV;s.tn=Math.min(7,s.tn+1);}else if(tick(s,0.02)&&s.tn>0)s.tn--;
  for(i=0;i<s.tn-1;i++){var ex=t[i*2]-t[i*2+2],ey=t[i*2+1]-t[i*2+3],l=Math.sqrt(ex*ex+ey*ey);if(l<0.015||l>2.5)continue;draw(1,C.cut,2,(t[i*2]+t[i*2+2])/2,(t[i*2+1]+t[i*2+3])/2,0.08,l*1.7,w*(1-i/7)*1.5,Math.atan2(ey,ex),1,0,i?0:0.12,i/7*0.6);}}
 /* leitura de "errou e ficou aberto": energia caindo, sem explosão */
 function whiff(){var p=ringP(su,FL+0.06,0.55,0.42,true,-0.30,1);p.a=0.8;for(var i=0;i<4;i++){p=bit(su+(Math.random()-0.5)*0.6,sv+1.0+Math.random()*0.5,0.2,-PI/2,0.3,0.14,0.55,3.5);p.heat=-0.25;}}

 /* =================== COREOGRAFIA DE CADA EFEITO =================== */
 var SH={
 basic:function(s,k){var m=s.m,id=s.id,a=seg(k,m.a0,m.a1),er=seg(k,m.a1,Math.min(1,m.a1+0.20))*1.15,r;
  if(id!=='med'&&k>=m.a0*0.8&&k<=m.a1+0.22)trail(s,k,m.anchor,m.trailW*(1.5+m.power*1.5),k>m.a1);
  if(id==='light'){if(on(s,m.a0+0.05)){anc('fistR',k,m);bits(3,AU,AV,d>0?0:PI,1.3,2.6,0.13,0.20,2);}}
  else if(id==='med'){if(k<m.a0||er>=1.14)return;r=m.reach*eo(a);
   draw(0,C.ring,2,su,sv+0.92,-0.25,2.1*r,0.62*r,-0.10*d,1,0,0,er);draw(2,C.cut,2,su+d*r*0.52,sv+0.80+a*0.22,0.3,d*r*1.25,0.34,0.20*d,1,0,0.05,er);
   draw(1,C.crest,2,su+d*r*0.86,sv+0.45+a*0.55,0.12,d*0.80,1.05+a*0.35,0,1,0,0,er);if(tick(s,0.05))bits(1,su+d*r*0.9,sv+0.5,PI/2,0.6,3.0,0.15,0.30,3);}
  else if(id==='heavy'){if(k<m.a0){anc('fistR',k,m);charge(AU,AV,0.34*seg(k,0.05,m.a0));if(tick(s,0.05))gather(1,AU,AV,0.7,0.16);return;}
   anc('fistR',k,m);if(er<1.14){draw(1,C.cut,2,AU-d*0.62,AV,0.05,d*1.75,0.58*(1-a*0.35),0,1,0,0,er);draw(2,C.burst,0,AU,AV,0.24,0.62,0.62,T*9,1,0,0.10,er);}
   if(on(s,m.a0)){ringP(AU,AV,0.62,0.22,false,0,1);var p=ringP(su,FL+0.05,0.8,0.30,true,-0.1,1);p.a=0.9;}}
  else if(id==='kick'){if(k>=m.a0&&er<1.14)draw(1,C.cut,2,su+d*m.reach*0.52,sv+1.22,0.12,d*m.reach*1.05,0.38,d*lerp(0.75,-0.10,a),1,0,0,er);if(on(s,m.a0+0.1))bits(4,su+d*m.reach*0.8,sv+1.3,d>0?0.2:PI-0.2,0.9,3.4,0.15,0.26,3);}
  else if(id==='low'){if(k>=m.a0*0.9&&er<1.14){draw(1,C.cut,2,su+d*m.reach*0.30,FL+0.10,0.2,d*m.reach*1.35,0.26,0,1,0,0,er);draw(0,C.glow,2,su+d*0.3,FL+0.06,0,2.0,0.34,0,0.5,1,0,er);}if(k>m.a0&&k<m.a1&&tick(s,0.05))bits(1,su+d*0.5,FL+0.10,d>0?2.5:0.64,0.5,2.2,0.13,0.26,4);}
  else if(id==='air'){if(k>=m.a0*0.8&&er<1.14){draw(1,C.cut,2,su-d*0.18,sv+1.12,0.22,d*2.1,1.05,-0.72*d,0.78,0,0,er);draw(0,C.burst,0,su+d*0.42,sv+0.55,-0.1,0.9,0.9,T*8,1,0,0,er);}if(k>m.a0&&k<m.a1&&tick(s,0.05))bits(1,su-d*0.3,sv+1.4,d>0?2.35:0.78,0.6,2.0,0.16,0.28,0);}
 },
 waveSpc:function(s,k){var m=s.m,dis=fi===2,i,x,q,h;
  if(k<m.a0){anc('fistR',k,m);charge(AU,AV,0.55*seg(k,0.06,m.a0));if(tick(s,0.05))gather(2,AU,AV,1.1,0.22);if(on(s,m.a0*0.6))ringP(su,FL+0.05,0.9,0.35,true,0,1);return;}
  var end=s.con>=0?s.con:m.a1,p=seg(Math.min(k,end),m.a0,m.a1),f=0.45+(m.reach-0.45)*p,er=seg(k,end,end+0.11)*1.15;
  if(on(s,m.a0)){ringP(s.u0+s.d*0.5,FL+0.3,0.9,0.28,false,0,1);bits(5,s.u0+s.d*0.6,FL+0.2,PI/2,1.6,3.4,0.20,0.4,6);shake=Math.max(shake,0.35);}
  if(er>=1.14)return;
  if(dis){/* fileira de estilhaços pretos rompendo o chão */
   draw(0,C.crack,2,s.u0+s.d*f/2,FL+0.05,0.32,s.d*f,0.52,0,1,0,0.06,er);
   for(i=0;i<7;i++){x=0.6+i*0.60;if(x>f+0.1)break;q=eo((f-x+0.1)/0.45)*(1-seg(f-x,1.25,2.0));h=(0.95+0.12*((i*3)%4)+i*0.05)*q;if(h>0.05)draw(1,C.shard,2,s.u0+s.d*x,FL+h*0.42,i%2?0.16:-0.16,0.62,h*1.15,s.d*(-0.16-0.10*(i%3)),1,0,0,er);}
   draw(2,C.burst,2,s.u0+s.d*f,FL+0.30,0.26,1.0,0.95,T*5,1,0,0,er);
   if(k<end&&tick(s,0.05))bits(2,s.u0+s.d*f,FL+0.15,PI/2,1.0,3.6,0.18,0.42,8);
  }else{/* cristas de luz correndo rente ao chão */
   var tl=Math.min(f,2.1);draw(1,C.beam,2,s.u0+s.d*(f-tl/2),FL+0.07,0.05,tl,0.26,0,1,0,0,er);
   for(i=3;i>=0;i--){x=f-i*0.46;if(x<0.3)continue;h=(1.55-i*0.30)*(1+0.06*Math.sin(T*22+i*1.7));draw(1,C.crest,2,s.u0+s.d*x,FL+h*0.48,0.10-i*0.05,s.d*(1.05-i*0.12),h,0,1,0,i?-0.06:0.06,Math.max(er,i*0.10));}
   draw(0,C.glow,2,s.u0+s.d*f,FL+0.55,-0.2,2.4,1.9,0,0.55,1,0,er);
   if(k<end&&tick(s,0.05))bits(2,s.u0+s.d*(f-0.3),FL+0.7,PI/2,1.4,1.9,0.17,0.40,2);}
 },
 teleportSpc:function(s,k){var m=s.m,box=fi===2,v0=0.26,v1=m.a0-0.05,q;
  if(k<v0){q=seg(k,0.04,v0);door(s.u0,FL,q<0.45?eo(q/0.45):1-seg(q,0.45,1),0,box);if(tick(s,0.05))gather(1,s.u0,sv+1.0,1.0,0.16);}
  else if(k<v1){hide();if(on(s,v0)){bits(6,s.u0,FL+1.1,PI/2,PI*2,2.6,0.17,0.34,1);ringP(s.u0,FL+1.1,0.7,0.24,false,0,1);}
   q=seg(k,v0,v1);door(s.u0,FL,0,q*1.15,box);draw(0,C.glow,0,lerp(s.u0,fu,q),FL+1.1,-0.2,0.7,0.7,0,0.5,1,0,0);}
  else{q=seg(k,v1,v1+0.20);if(q<1)door(su-d*0.30,FL,1-0.35*q,seg(q,0.35,1)*1.15,box);
   if(on(s,m.a0)){if(box){ringP(su,FL+1.1,1.0,0.30,false,0,1);bits(10,su,FL+1.1,d>0?0:PI,PI*1.3,4.2,0.24,0.46,4);var p=spawn(C.burst,0,0,su,FL+1.1,-0.2,0.32,0.8,0.8,2.7,2.7);p.er=0.3;p.vr=1.4;}else{anc('fistR',k,m);ringP(AU,AV,0.7,0.24,false,0.05,1);bits(6,AU,AV,d>0?0:PI,1.2,4.4,0.18,0.30,2);}shake=Math.max(shake,0.35);}
   if(k<=m.a1+0.12){trail(s,k,'fistR',0.36,k>m.a1-0.08);anc('fistR',k,m);var er=seg(k,m.a0+0.14,m.a1)*1.15;if(k>=m.a0&&er<1.14)draw(1,C.cut,2,AU-d*0.55,AV,0.05,d*1.8,0.50,0,1,0,0,er);}}
 },
 clonesSpc:function(s,k){var m=s.m,n=m.hits.length,c=tgt(s),i,h,x,z,u;
  if(k<m.a0){q0(s,k,m);return;}
  for(i=0;i<n;i++){h=hitU(s.id,i);x=seg(k,h-0.15,h);z=seg(k,h+0.02,h+0.13);if(x<=0||z>=1)continue;
   /* nasce ao lado e na frente dele: o Bleeim real nunca é coberto */
   u=lerp(s.u0+s.d*0.55,c-s.d*0.50,x*x*(3-2*x));var ww=[-0.34,0.34,-0.20][i%3];
   draw(1,C.clone,2,u,FL+0.95+0.10*Math.sin(x*PI),ww,s.d*1.92,1.92,0,1,0,0.03,z*1.15);
   if(x<1){draw(0,C.clone,2,u-s.d*0.42,FL+0.95,ww-0.05,s.d*1.88,1.88,0,0.55,0,-0.12,0.42);draw(0,C.cut,2,u-s.d*0.75,FL+1.05,ww-0.08,s.d*1.5,0.34,0,1,0,0,0.05);}
   if(on(s,h-0.15)){ringP(s.u0+s.d*0.55,FL+1.0,0.6,0.22,false,0,0);}if(on(s,h)){bits(5,c-s.d*0.2,FL+1.35,s.d>0?0:PI,2.2,3.0,0.18,0.30,2);}}
 },
 shockwaveSpc:function(s,k){var m=s.m,nova=fi===1,cu=su,cy=sv+1.05,q,er,R;
  if(k<m.a0){q=seg(k,0.06,m.a0);if(nova){draw(0,C.warp,0,cu,cy,-0.3,2.8-q,2.8-q,T*0.8,0.8*q,0,0,0);charge(cu,cy,0.50*q);if(tick(s,0.05))gather(2,cu,cy,1.5,0.22);}
   else{anc('fistR',k,m,true);charge(AU,AV,0.42*q);draw(0,C.ring,0,AU,AV,-0.05,1.6-1.1*((s.t*3)%1),1.6-1.1*((s.t*3)%1),0,0.8*q,0,0,0.1);if(tick(s,0.04))gather(2,AU,AV,1.7,0.26);}return;}
  /* o círculo desenha exatamente o alcance do golpe */
  R=m.reach;q=eo(seg(k,m.a0,m.a0+0.22));er=seg(k,m.a0+0.17,m.a1+0.03)*1.15;
  if(er<1.14){draw(1,C.ring,2,cu,FL+0.10,0.32,2*R*q/0.94,0.62*q,0,1,0,0,er);draw(1,C.ring,0,cu,cy,-0.12,2*R*q/0.94,2*R*q/0.94,T*0.6,1,0,0,er);
   if(nova){draw(0,C.burst,0,cu,cy,-0.30,2.5*q,2.5*q,T*2.2,1,0,0,er);draw(0,C.warp,0,cu,cy,-0.36,3.6*q,3.6*q,-T,0.9,0,0,er);}
   else{for(var i=0;i<6;i++){var a=i*PI/3+0.3;draw(0,C.cut,2,cu+Math.cos(a)*R*0.52*q,cy+Math.sin(a)*R*0.52*q,-0.2,R*0.8*q,0.20,a,1,0,0.08,er);}draw(0,C.glow,0,cu,cy,-0.25,3.4*q,3.4*q,0,0.55,1,0,er);}}
  if(on(s,m.a0)){bits(9,cu,cy,PI/2,PI*2,4.6,0.20,0.36,1);shake=Math.max(shake,0.45);flash=1;}
 },
 beamSpc:function(s,k){var m=s.m,y=sv+1.24,i,q;
  if(k<m.a0){q=seg(k,0.06,m.a0);charge(su-d*0.12,sv+1.05,0.58*q);draw(0,C.warp,0,su,sv+1.1,-0.3,2.6,2.6,-T,0.75*q,0,0,0);if(tick(s,0.04))gather(2,su-d*0.12,sv+1.05,1.4,0.22);return;}
  var x0=su+d*0.55,len=(m.reach-0.55)*eo(seg(k,m.a0,m.a0+0.11)),th=eo(seg(k,m.a0,m.a0+0.05))*(1-seg(k,m.a1-0.05,m.a1+0.05));
  if(on(s,m.a0)){ringP(x0,y,1.1,0.30,false,0.05,1);ringP(su,FL+0.05,1.1,0.34,true,0,1);shake=Math.max(shake,0.6);flash=1;}
  if(th<=0.02)return;
  for(i=0;i<3;i++)draw(1,C.beam,2,x0+d*len*(i+0.5)/3,y,0.04,len/3*1.03,(1.18+0.10*Math.sin(T*44+i*2))*th,0,1,0,0,0);
  for(i=0;i<4;i++){var f=(T*2.9+i/4)%1;draw(2,C.cut,2,x0+d*len*f,y+Math.sin(f*9+i*1.6)*0.42*th,0.22,d*0.95,0.17*th,0,1,0,0.22,0);}
  for(i=0;i<2;i++){var g=(T*1.7+i/2)%1;draw(0,C.ring,2,x0+d*len*g,y,-0.1,0.42,1.75*th,0,1,0,0,0.08+g*0.3);}
  draw(2,C.burst,0,x0,y,0.26,1.35*th,1.35*th,T*8,1,0,0.05,0);draw(2,C.burst,0,x0+d*len,y,0.26,1.55*th,1.55*th,-T*9,1,0,0,0);draw(0,C.glow,2,x0+d*len/2,y,-0.25,len*1.3,2.5*th,0,0.45,1,0,0);
  if(tick(s,0.05))bits(2,x0+d*len,y,d>0?PI:0,2.2,3.6,0.19,0.30,3);shake=Math.max(shake,0.22);
 },
 rushSpc:function(s,k){var m=s.m,n=m.hits.length,c=tgt(s),dis=fi===2,i,h,x,z,e,an;
  if(k<m.a0){x=seg(k,0,m.a0);draw(0,dis?C.burst:C.warp,0,su,sv+1.0,-0.25,1.2+1.2*x,1.2+1.2*x,T*2,0.9*x,0,0,0);if(tick(s,0.04))gather(1,su,sv+1,1.2,0.16);return;}
  if(k<m.a1-0.04)hide();
  if(on(s,m.a0)){ringP(s.u0,FL+1.0,0.8,0.24,false,0,1);bits(4,s.u0,FL+0.2,s.d>0?PI-0.4:0.4,0.8,3.0,0.17,0.30,4);}
  if(!dis&&k<m.a1)draw(0,C.warp,0,c,FL+1.1,-0.4,3.2,3.2,Math.sin(T*9)*0.25,0.85,0,0,0);
  for(i=0;i<n;i++){h=hitU(s.id,i);x=eo(seg(k,h-0.10,h+0.02));z=seg(k,h+0.03,h+0.17);if(k<h-0.10||z>=1)continue;e=i%2?-s.d:s.d;an=[0.14,-0.34,0.26][i%3]*e;
   var yy=FL+1.05+[0,0.15,-0.1][i%3],L=3.2*x,uu=c-e*1.6+e*L/2;
   draw(1,C.cut,2,uu,yy,0.24,e*L,dis?0.72:0.46,an,1,0,0,z*1.15);
   if(dis){draw(0,C.cut,2,uu-e*0.2,yy-0.22,-0.2,e*L*0.9,0.42,an*1.5,1,0,-0.02,z*1.15);draw(0,C.cut,2,uu-e*0.1,yy+0.30,-0.2,e*L*0.8,0.34,an*0.4,1,0,-0.02,z*1.15);}
   else draw(2,C.cut,2,uu,yy+0.02,0.28,e*L*1.1,0.13,an-0.09*e,1,0,0.35,z*1.15);
   if(z<=0.35)draw(1,C.clone,2,c-e*1.6+e*3.2*x,FL+0.95,0.14,e*1.92,1.92,0,1,0,dis?0:0.02,z);
   if(on(s,h)){bits(5,c,yy,e>0?0:PI,1.4,4.2,0.20,0.32,3);shake=Math.max(shake,0.3);}}
 },
 orbSpc:function(s,k){var m=s.m,ht=fi===2,q,u,v,R;
  if(k<m.a0){q=seg(k,0.08,m.a0);
   if(ht){anc('chest',k,m);var b=Math.max(pulse(k,m.a0*0.36),pulse(k,m.a0*0.72));draw(2,C.heart,0,AU,AV,0.24,0.42+0.30*b+0.12*q,0.42+0.30*b+0.12*q,0,1,0,0.25*b,0);draw(1,C.glow,0,AU,AV,0.1,1.5+b,1.5+b,0,0.6,1,0,0);
    if(on(s,m.a0*0.36)||on(s,m.a0*0.72)){ringP(AU,AV,0.95,0.30,false,0,1);shake=Math.max(shake,0.2);}}
   else{R=1.55*eo(q);u=su+d*0.10;v=sv+2.30+0.10*q;draw(0,C.warp,0,u,v,-0.3,R*2.2,R*2.2,T,0.8,0,0,0);draw(1,C.burst,0,u,v,-0.05,R*1.25,R*1.25,-T*3,1,0,0,0);draw(1,C.orb,0,u,v,0,R,R,T*5,1,0,0.02,0);if(tick(s,0.04))gather(2,u,v,1.6,0.24);}
   return;}
  if(s.con>=0){if(!s.done){s.done=true;var c=view(0);boom(fu,FL+1.1,ht?1.45:Math.max(1.5,Math.min(2.6,c.wid*0.24)),0.44);}return;}
  var p=seg(k,m.a0,m.a1),er=seg(k,m.a1-0.04,m.a1+0.05)*1.15;if(er>=1.14)return;
  R=ht?0.86+0.10*Math.sin(T*24):1.55;u=s.u0+s.d*lerp(0.5,m.reach,p);v=ht?FL+1.18:lerp(FL+2.2,FL+1.0,eo(p*1.6));
  draw(0,C.cut,2,u-s.d*R*0.95,v,-0.1,s.d*R*2.5,R*0.95,0,1,0,-0.04,er);draw(1,C.burst,0,u,v,0.08,R*1.35,R*1.35,-T*6,1,0,0,er);draw(1,C.orb,0,u,v,0.12,R,R,-s.d*T*9,1,0,0.02,er);
  if(ht)draw(2,C.heart,0,u,v,0.18,R*0.46,R*0.46,0,1,0,0.2,er);else draw(0,C.warp,0,u,v,-0.3,R*2,R*2,T*2,0.8,0,0,er);
  if(on(s,m.a0)){ringP(u,v,1.0,0.26,false,0,1);shake=Math.max(shake,0.35);}if(tick(s,0.05))bits(1,u-s.d*R*0.4,v,s.d>0?PI:0,1.2,1.8,0.18,0.34,1);
 },
 ultDash:function(s,k){var q=seg(k,0,0.26),i;anc('body',k,null);
  if(k<0.26){charge(AU,AV,0.55*q);if(tick(s,0.04))gather(2,AU,AV,1.5,0.2);}
  else{for(i=0;i<3;i++)draw(0,C.cut,2,su-d*(0.55+i*0.35),sv+0.65+i*0.42,-0.15,d*(1.9-i*0.2),0.40,0,1,0,0,seg(k,0.80,1)*1.15);if(fi===1)draw(0,C.warp,0,su,sv+1.05,-0.3,2.6,2.6,T*2,0.8,0,0,0);if(tick(s,0.05))bits(1,su-d*0.4,sv+0.9,d>0?PI:0,0.8,2.4,0.17,0.3,1);}
  if(on(s,0.26)){ringP(su,sv+1.0,1.0,0.28,false,0,1);ringP(su,FL+0.05,1.0,0.32,true,0,1);}
  if(s.miss&&on(s,0.90))whiff();
 },
 /* ---- ultimates base ---- */
 cosmicSun:function(s,k){var h=hitU(s.id,0),q=eo(seg(k,0.10,0.48)),R,cy=sv+1.15,er;
  if(k<h){R=(0.5+2.1*q)*(1+0.03*Math.sin(T*30))*(1-0.42*seg(k,h-0.07,h));if(k>0.34)hide();
   draw(0,C.glow,0,su,cy,-0.4,R*2.7,R*2.7,0,0.65*q,1,0,0);draw(1,C.burst,0,su,cy,0.02,R*1.62,R*1.62,T*0.9,q,0,0,0);draw(1,C.burst,0,su,cy,0.06,R*1.36,R*1.36,-T*1.4,q,0,0.10,0);
   if(k>0.24)draw(2,C.orb,0,su,cy,0.30,R*1.02,R*1.02,T*2.4,1,0,0.05,(1-seg(k,0.24,0.36))*1.1);
   if(tick(s,0.04))gather(2,su,cy,2.6,0.32);shake=Math.max(shake,0.18*q);return;}
  /* onda de luz cobrindo metade do cenário, do lado do oponente */
  er=seg(k,0.76,0.96)*1.15;q=eo(seg(k,h,h+0.12));var c=view(-0.8);draw(0,C.veil,0,lerp(su,fu,0.55),FL+1.4,-0.8,c.wid*1.25*q,c.h*1.6*q,0,0.92,0,-0.08,er);
  draw(1,C.ring,2,su,FL+0.12,0.3,c.wid*0.95*q,1.0*q,0,1,0,0,seg(k,h+0.08,0.86)*1.15);draw(1,C.ring,0,su,cy,-0.2,c.wid*0.8*q,c.wid*0.8*q,0,1,0,0.05,seg(k,h+0.05,0.82)*1.15);
  if(on(s,h)){boom(fu,FL+1.1,1.9,0.55);bits(8,su,cy,PI/2,PI*2,6,0.26,0.6,2);shake=1;}
 },
 realityCrack:function(s,k){var n=s.m.hits.length,i,h,q,fin=hitU(s.id,n-1),er=seg(k,fin+0.02,fin+0.16)*1.15,A=[0.35,-0.75,1.25,2.75,-1.45,0.05],O=[[-0.2,1.2],[0.5,1.6],[-0.4,1.9],[0.6,0.8],[0.1,1.1],[0,1.25]];
  if(k<0.20){anc('fistR',k,null);charge(AU,AV,0.50*seg(k,0.02,0.18));if(tick(s,0.04))gather(1,AU,AV,1.2,0.18);}
  if(on(s,0.22)){ringP(lerp(su,fu,0.5),FL+1.25,1.1,0.30,false,0.05,1);shake=Math.max(shake,0.6);flash=1;}
  if(er>=1.14)return;
  if(k>0.24)draw(0,C.glow,0,fu,FL+1.3,-0.5,4.2,3.6,0,0.35,1,0,er);
  for(i=0;i<n;i++){h=hitU(s.id,i);q=eo(seg(k,h-0.02,h+0.05));if(q<=0)continue;var L=(i===n-1?4.4:2.3+0.2*(i%3))*q;
   draw(i%2?1:0,C.crack,2,fu+s.d*O[i%6][0],FL+O[i%6][1],i%2?0.30:-0.30,L,L*(i===n-1?0.62:0.72),A[i%6],1,0,0.10+0.14*pulse(k,h),er);
   if(on(s,h)&&i<n-1){bits(5,fu+s.d*O[i%6][0],FL+O[i%6][1],A[i%6],PI*1.2,3.4,0.20,0.36,3);shake=Math.max(shake,0.38);}}
  if(on(s,fin)){boom(fu,FL+1.1,1.9,0.55);for(i=0;i<6;i++){var p=spawn(C.shard,2,2,fu+(Math.random()-0.5),FL+1.2+Math.random()*0.6,0.4,0.7,0.5,0.8,0.3,0.5);p.vu=(Math.random()-0.5)*7;p.vv=2+Math.random()*3;p.g=9;p.vr=8;}shake=1;}
 },
 nirvana:function(s,k){/* roda calculada a cada frame pelo que a câmera vê */
  var h=hitU(s.id,0),c=view(-0.9),lo=Math.max(FL,c.v-c.h/2),hi=c.v+c.h/2,D=0.86*Math.min(hi-lo,c.wid),cy=(lo+hi)/2,cu=c.u,cw=c.w,W=c.wid,H=c.h,vy=c.v,i;
  var inn=eo(seg(k,0.04,0.22)),out=seg(k,0.585,0.68)*1.15,x=seg(k,0.18,0.58)*5,rot=-(Math.floor(x)+eo((x%1)*1.5))*PI/8;
  if(k>h-0.03){var q=eo(seg(k,h-0.03,h+0.07));draw(0,C.veil,0,cu,vy,cw-0.1,W*2.2*q,H*2.2*q,0,0.94,0,-0.10,seg(k,0.84,0.98)*1.15);}
  if(k<0.70){draw(0,C.glow,0,cu,cy,cw-0.05,D*1.25,D*1.25,0,0.50*inn,1,0,out);
   draw(0,C.wheel,0,cu,cy,cw,D*inn,D*inn,rot,1,0,0.22*seg(k,0.44,0.60),out);
   if(inn>=1&&out<0.4)for(i=0;i<8;i++){var a=rot+i*PI/4,g=seg(k,0.22+i*0.035,0.26+i*0.035);if(g>0)draw(1,C.spark,0,cu+Math.cos(a)*D*0.445,cy+Math.sin(a)*D*0.445,cw+0.04,D*0.09*g,D*0.09*g,T*2,1,0,0.1,0);}}
  if(k>=0.58){var r=eo(seg(k,0.58,0.68)),e2=seg(k,0.88,0.99)*1.15;draw(0,C.rune,0,cu,cy,cw+0.05,D*(0.45+0.55*r),D*(0.45+0.55*r),(1-r)*1.2,1,0,0.10*pulse(k,h),Math.max(e2,(1-r)*0.8));}
  if(k<0.58&&tick(s,0.06))gather(1,su,sv+1.1,1.8,0.34);
  if(on(s,0.05))ringP(su,sv+1.0,1.0,0.4,false,0,1);
  for(i=0;i<5;i++)if(on(s,0.18+0.08*i))shake=Math.max(shake,0.22);
  if(on(s,0.60)){shake=Math.max(shake,0.6);flash=1;}
  if(on(s,h)){boom(fu,FL+1.1,2.1,0.60);bits(8,fu,FL+1.1,PI/2,PI*2,6,0.28,0.7,2);shake=1;}
 },
 /* ---- ultimates Cosmic Bleeim ---- */
 barrage:function(s,k){var n=s.m.hits.length,i,h,x,z,a,dis=fi===2,A=[0.18,2.45,-0.65,3.55,1.35,-2.40],cy=FL+1.15,fin=hitU(s.id,n-1);
  if(k<0.12){charge(su,sv+1,0.6*seg(k,0,0.12));if(tick(s,0.03))gather(2,su,sv+1,1.5,0.14);}
  if(k>=0.12&&k<fin-0.05)hide();
  if(on(s,0.12)){ringP(s.u0,FL+1,1.0,0.28,false,0,1);bits(6,s.u0,FL+1,PI/2,PI*2,3,0.18,0.34,1);}
  if(k>0.14&&k<0.96){z=seg(k,0.14,0.26);var e=seg(k,0.86,0.96)*1.15;if(dis)draw(0,C.veil,0,fu,cy,-0.7,4.6*z,3.8*z,0,0.94,0,-0.06,e);else{draw(0,C.warp,0,fu,cy,-0.5,4.6*z,4.6*z,Math.sin(T*7)*0.3,0.95,0,0,e);draw(0,C.glow,0,fu,cy,-0.55,4.2*z,4.2*z,0,0.40,1,0,e);}}
  for(i=0;i<n-1;i++){h=hitU(s.id,i);if(k<h-0.055)continue;z=seg(k,h+0.02,h+0.12);if(z>=1)continue;x=eo(seg(k,h-0.055,h+0.01));a=A[i%6];var cx=Math.cos(a),sy=Math.sin(a),L=3.3*x;
   draw(1,C.cut,2,fu+cx*(-1.65+L/2),cy+sy*(-1.65+L/2),0.26,L,dis?0.62:0.44,a,1,0,0,z*1.15);
   draw(2,C.cut,2,fu+cx*(-1.65+L/2),cy+sy*(-1.65+L/2),0.30,L*1.08,dis?0.16:0.12,a+0.07,1,0,0.32,z*1.15);
   if(z<0.5)draw(1,C.clone,2,fu-cx*1.45,Math.max(FL+0.95,cy-sy*1.3),0.12,(cx>=0?1:-1)*1.9,1.9,0,1,0,0,z*1.6);
   if(on(s,h)){bits(dis?6:5,fu,cy,a,1.5,4.4,dis?0.24:0.20,0.34,3);ringP(fu,cy,0.75,0.20,false,0,1);shake=Math.max(shake,0.34);}}
  if(on(s,fin)){boom(fu,FL+1.1,2.0,0.58);if(dis)for(i=0;i<5;i++){var p=spawn(C.shard,1,2,fu+(i-2)*0.55,FL+0.7,0.2,0.6,0.7,0.4,0.6,2.3);p.rot=(2-i)*0.24;p.er=0.55;}shake=1;}
 },
 cosmicContainment:function(s,k){var h=hitU(s.id,0),u=su+d*1.0,v=sv+1.28,q=seg(k,0.14,0.56),R,i;
  if(k<h){R=eo(seg(k,0,0.13))*lerp(2.7,0.62,q*q*(3-2*q))*(1+0.05*Math.sin(T*52)*(1-q*0.5));
   var au=lerp(fu,u,eo(seg(k,0,0.13)));
   draw(0,C.warp,0,au,v,-0.4,R*2.1+0.8,R*2.1+0.8,T*1.5,0.95,0,0,0);draw(0,C.glow,0,au,v,-0.45,R*2.6,R*2.6,0,0.45,1,0,0);
   draw(1,C.burst,0,au,v,0.05,R*1.5,R*1.5,-T*4,1,0,-0.04,0);draw(1,C.burst,0,au,v,0.08,R*1.2,R*1.2,T*5.5,1,0,0.08,0);draw(2,C.orb,0,au,v,0.2,R*0.92,R*0.92,T*(4+10*q),1,0,0.18*q,0);
   for(i=0;i<2;i++){var f=(s.t*1.8+i/2)%1;draw(1,C.ring,0,au,v,0.14,R*(2.2-1.2*f),R*(2.2-1.2*f),0,1,0,0,0.75*(1-f));}
   if(tick(s,0.04))gather(2,au,v,2.2,0.24);if(on(s,0.13)){shake=0.8;ringP(su,FL+0.05,1.4,0.4,true,0,1);bits(5,su,FL+0.1,PI/2,2,3,0.18,0.4,6);}shake=Math.max(shake,0.24*(1-q));return;}
  var c=view(-0.8),W=c.wid,th=1-seg(k,h+0.10,h+0.18),len=Math.abs(fu-u)+0.4;q=eo(seg(k,h,h+0.10));
  draw(0,C.veil,0,fu,FL+1.4,-0.8,W*1.5*q,c.h*1.8*q,0,0.94,0,-0.10,seg(k,0.80,0.97)*1.15);
  if(th>0.02){draw(1,C.beam,2,u+d*len/2,v,0.1,len,1.35*th,0,1,0,0.05,0);draw(2,C.burst,0,u,v,0.3,1.7*th,1.7*th,T*9,1,0,0.08,0);}
  if(on(s,h)){boom(fu,FL+1.15,2.4,0.62);shake=1;}if(on(s,h+0.07)){boom(fu+d*0.5,FL+1.6,1.5,0.46);}
 },
 cosmicBleeimInfiniteLight:function(s,k){var h=hitU(s.id,0),c,q,er=seg(k,0.86,0.99)*1.15,i,cy=sv+1.05;
  q=seg(k,0.04,0.46);
  if(k<0.50){draw(0,C.warp,0,su,cy,-0.5,2.4+3.2*q,2.4+3.2*q,Math.sin(T*3)*0.4,0.95,0,0,0);draw(0,C.beam,2,su,FL+2.6,-0.3,5.2,(0.6+1.0*q)*(1+0.06*Math.sin(T*40)),PI/2,q,0,-0.04,0);draw(0,C.burst,0,su,cy,-0.2,1.6+1.6*q,1.6+1.6*q,T*2.5,1,0,0,0);
   for(i=0;i<3;i++){var f=(s.t*1.5+i/3)%1;draw(1,C.ring,2,su,FL+0.1+f*2.3,0.25,1.7-0.6*f,0.36,0,1,0,0,f*0.8);}if(tick(s,0.04))bits(2,su+(Math.random()-0.5)*1.2,FL+0.2,PI/2,0.3,3.4,0.18,0.5,-1);shake=Math.max(shake,0.22*q);}
  if(on(s,0.50)){boom(su,cy,1.8,0.5);shake=1;}
  if(k>=0.50){q=eo(seg(k,0.50,0.62));flood(null,q,er,-0.10,0.94);c=view(-0.9);draw(0,C.warp,0,c.u,c.v,c.w,c.wid*1.5*q,c.wid*1.5*q,Math.sin(T*2.2)*0.2,0.9,0,0.1,er);
   if(k<h)for(i=0;i<3;i++){var g=(s.t*1.9+i/3)%1;draw(1,C.ring,0,fu,FL+1.1,i%2?0.3:-0.2,3.6*(1-g)+0.5,3.6*(1-g)+0.5,0,1,0,0,0.7*(1-g));}
   if(k<h&&tick(s,0.04))gather(2,fu,FL+1.1,2.6,0.28);}
  if(on(s,h)){boom(fu,FL+1.15,2.4,0.64);bits(8,fu,FL+1.1,PI/2,PI*2,6.5,0.26,0.7,1);shake=1;}
 },
 /* ---- ultimates Desastre (ele já está na forma) ---- */
 cosmicHeartOverload:function(s,k){var h=hitU(s.id,0),B=[0.10,0.23,0.34,0.43,0.50,0.555],i,b=0,g=seg(k,0.04,h);anc('chest',k,null);
  for(i=0;i<B.length;i++){b=Math.max(b,pulse(k,B[i]));if(on(s,B[i])){ringP(AU,AV,0.9+i*0.28,0.34,false,0,1);ringP(su,FL+0.05,0.8+i*0.25,0.34,true,0,1);shake=Math.max(shake,0.18+i*0.09);bits(2+i,AU,AV,PI/2,PI*2,2.4+i*0.5,0.18,0.36,2);}}
  if(k<h){var R=0.40+0.62*g+0.34*b;draw(0,C.glow,0,AU,AV,-0.3,R*4.6,R*4.6,0,0.60,1,0,0);draw(0,C.burst,0,AU,AV,-0.18,R*2.9,R*2.9,T*1.8,g,0,0,0);
   for(i=0;i<4;i++){var a=i*PI/2+T*0.8;draw(0,C.crack,2,AU+Math.cos(a)*R*1.1,AV+Math.sin(a)*R*1.1,-0.12,R*2*g,R*0.9*g,a,1,0,0.1*b,0);}
   draw(2,C.heart,0,AU,AV,0.28,R,R,0,1,0,0.28*b,0);if(k>0.3&&tick(s,0.04))gather(2,AU,AV,2.2,0.26);return;}
  var q=eo(seg(k,h,h+0.12)),er=seg(k,0.82,0.98)*1.15;flood(su,q,er,-0.05,0.95,3.0);
  var W=view(0).wid;draw(1,C.ring,2,su,FL+0.12,0.3,W*1.5*q,1.3*q,0,1,0,0,seg(k,h+0.08,0.86)*1.15);draw(1,C.ring,0,su,sv+1.1,-0.2,W*1.1*q,W*1.1*q,0,1,0,0,seg(k,h+0.05,0.82)*1.15);
  if(on(s,h)){boom(su,sv+1.2,1.5,0.42);boom(fu,FL+1.1,2.1,0.60);shake=1;}
 },
 cosmicDisaster:function(s,k){var h=hitU(s.id,0),q=eo(seg(k,0.12,0.40)),er=seg(k,0.86,0.99)*1.15,i;
  if(k<0.30){var o=eo(seg(k,0,0.14));draw(0,C.burst,0,su,sv+1.05,-0.25,3.0*o,3.0*o,T*2,1,0,0,seg(k,0.16,0.30)*1.15);}
  if(on(s,0.04)){ringP(su,FL+0.05,1.6,0.45,true,0,1);ringP(su,sv+1.0,1.5,0.4,false,0,1);bits(9,su,sv+1,PI/2,PI*2,4.6,0.24,0.5,1);shake=0.7;flash=1;}
  /* o cenário apaga a partir do oponente; os lutadores ficam na frente */
  if(q>0){flood(fu,q,er,-0.14,0.98,3.2);
   if(k<h){for(i=0;i<5;i++){var a=i*1.257+T*0.35;draw(0,C.crack,2,fu+Math.cos(a)*1.9*q,FL+1.25+Math.sin(a)*1.5*q,-0.5,2.4*q,1.1*q,a,1,0,0.10,0);}
    for(i=0;i<3;i++){var f=(s.t*1.4+i/3)%1;draw(1,C.ring,0,fu,FL+1.1,i===1?0.3:-0.2,4.2*(1-f)+0.4,4.2*(1-f)+0.4,0,1,0,0,0.8*(1-f));}
    if(tick(s,0.04))gather(3,fu,FL+1.1,2.9,0.32);shake=Math.max(shake,0.16);}}
  if(on(s,h)){boom(fu,FL+1.15,2.5,0.66);for(i=0;i<6;i++){var p=spawn(C.shard,1,2,fu+(i-2.5)*0.62,FL+0.8,i%2?0.3:-0.3,0.75,0.8,0.4,0.7,2.6);p.rot=(2.5-i)*0.20;p.er=0.6;}shake=1;}
 },
 /* ---- dash, agarrão, passiva, entrada, vitória ---- */
 dash:function(s,k){var e=s.d*(s.back?-1:1),er=seg(k,0.60,1)*1.15,i;
  for(i=0;i<3;i++)draw(0,C.cut,2,su-e*(0.55+i*0.16),sv+0.45+i*0.50,-0.12,e*(1.75-i*0.25),fi===2?0.50:0.34,0,1,0,0,er);
  draw(1,C.beam,2,(s.u0+su)/2,FL+0.05,0.15,Math.abs(su-s.u0)+0.3,0.16,0,1,0,0,er);
  if(fi)draw(0,C.clone,2,su-e*0.62,FL+0.95,-0.2,e*1.9,1.9,0,fi===2?0.95:0.75,0,fi===2?0:-0.05,0.18+er);
  if(fi===1)draw(0,C.warp,0,su-e*0.5,sv+1,-0.3,2.0,2.0,T*3,0.7,0,0,er);
  if(on(s,0.01))ringP(s.u0,FL+0.05,0.7,0.26,true,0,1);if(tick(s,0.045))bits(1,su-e*0.4,sv+0.4+Math.random(),e>0?PI:0,0.6,1.8,0.15,0.26,1);
 },
 grab:function(s,k){var mu=(su+fu)/2,c,i,q;
  if(k<0.24){q=seg(k,0.04,0.24);door(mu,FL,q<0.6?eo(q/0.6)*1.5:1.5*(1-seg(q,0.6,1)),0,false);}
  if(k>=0.20&&k<0.86){/* dimensão cromática atrás e no chão: os dois corpos seguem visíveis */
   var a=seg(k,0.20,0.26)*(1-seg(k,0.80,0.86));c=view(-0.95);var W=c.wid,H=c.h,U=c.u,Vv=c.v,Ww=c.w;
   draw(0,C.veil,0,U,Vv,Ww-0.15,W*2.2,H*2.2,0,a,0,-0.30,0);draw(0,C.veil,1,U,FL+0.03,0,W*2.0,9,0,a,0,-0.34,0);
   for(i=0;i<6;i++)draw(0,C.shard,0,U+(i-2.5)*W*0.19+Math.sin(T*1.3+i)*0.15,Vv+Math.cos(T*1.1+i*2)*0.2,Ww,W*0.34,H*1.15,(i%2?0.34:-0.28),a,0,-0.06,0,PRISM?3+i%4:fi);
   draw(0,C.ring,0,mu,FL+1.1,-0.4,3.0+Math.sin(T*5)*0.2,3.0+Math.sin(T*5)*0.2,0,a,0,0,0.1);}
  if(on(s,0.24)){bits(6,mu,FL+1.1,PI/2,PI*2,3.0,0.18,0.36,1);shake=0.4;}
  if(k>0.36&&k<0.54){anc('fistR',k,null);charge(AU,AV,0.42*seg(k,0.36,0.54));}
  if(on(s,0.55)){boom(fu,FL+1.1,1.7,0.46);shake=0.9;}
  if(k>=0.80){q=seg(k,0.80,1);door(mu,FL,1.5*(1-eo(q)),seg(q,0.6,1)*1.15,false);}
  if(on(s,0.84))ringP(mu,FL+0.05,1.3,0.34,true,0,1);
 },
 vontadeDoMonarca:function(s,k){var i,q,er=seg(k,0.80,1)*1.15,j=0.02*Math.sin(T*70);anc('head',k,null);
  /* eco do comando viajando até o oponente */
  for(i=0;i<4;i++){q=seg(k,i*0.05,0.24+i*0.05);if(q>0&&q<1)draw(1,C.ring,2,lerp(AU+d*0.25,fu,q),lerp(AV,FL+1.1,q),0.2,0.34+0.40*q,0.7+1.5*q,0,1,0,0.05,q*0.55);}
  if(on(s,0.01)){ringP(AU,AV,0.8,0.28,false,0.05,0);flash=1;}
  if(k<0.20)return;
  /* travado: aros presos no corpo, peito livre, chão marcado */
  if(on(s,0.20)){ringP(fu,FL+1.0,1.2,0.30,false,0,1);bits(5,fu,FL+1,PI/2,PI*2,2.4,0.15,0.3,1);shake=Math.max(shake,0.3);}
  draw(2,C.ring,2,fu+j,fv+0.42,0.34,1.15,0.30,0,1,0,0,er);draw(2,C.ring,2,fu-j,fv+0.98,0.34,1.05,0.26,0,1,0,0,er);draw(0,C.rune,0,fu,fv+1.05,-0.4,2.3,2.3,0,0.95,0,0,er);draw(1,C.ring,2,fu,FL+0.05,0.2,1.7,0.34,0,1,0,0,er);
 },
 entry:function(s,k){var o=eo(seg(k,0.02,0.24)),er=seg(k,0.46,0.66)*1.15,cy=sv+1.05,i;
  if(er<1.14){draw(0,C.glow,0,su,cy,-0.4,4.0*o,4.4*o,0,0.55,1,0,er);draw(0,C.burst,0,su,cy,-0.32,2.9*o,3.2*o,T*0.9,1,0,0,er);draw(0,C.orb,0,su,cy,-0.26,2.3*o,2.6*o,-T*3.4,1,0,0,er);draw(1,C.ring,0,su,cy,-0.1,2.7*o,3.0*o,0,1,0,0.05,er);if(tick(s,0.05))gather(1,su,cy,1.9,0.3);}
  if(on(s,0.44)){ringP(su,cy,1.9,0.42,false,0,1);ringP(su,FL+0.05,1.6,0.46,true,0,1);bits(12,su,cy,PI/2,PI*2,4.2,0.22,0.6,2);var p=spawn(C.burst,0,0,su,cy,-0.2,0.5,1.0,1.0,3.6,3.6);p.er=0.25;p.vr=0.8;shake=0.7;flash=1;}
  if(k>0.46)for(i=0;i<2;i++){var f=(s.t*1.6+i/2)%1;draw(0,C.cut,2,su+(i?0.32:-0.32),FL+0.4+f*1.7,-0.25,0.9,0.22,PI/2,1,0,0,Math.max(f,seg(k,0.84,1))*1.1);}
  if(on(s,0.72)){anc('fistL',k,null);ringP(AU,AV,0.4,0.24,false,0.05,1);anc('fistR',k,null);ringP(AU,AV,0.4,0.24,false,0.05,1);}
 },
 victory:function(s,k){var q=eo(seg(k,0,0.20)),er=seg(k,0.92,1)*1.15,cy=sv+1.05,i,b=1+0.04*Math.sin(T*2.4);
  draw(0,C.glow,0,su,cy,-0.45,3.9*q*b,4.3*q*b,0,0.60,1,0,er);
  for(i=0;i<7;i++){var a=PI*(0.08+0.14*i);draw(0,C.cut,2,su+Math.cos(a)*1.25*q,cy+Math.sin(a)*1.25*q,-0.4,-1.55*q*b,0.20,a,0.95,0,0,Math.max(er,0.04));}
  if(fi===1)draw(0,C.warp,0,su,cy,-0.5,3.4*q,3.4*q,T*0.3,0.8,0,0,er);
  draw(1,C.ring,2,su,FL+0.05,0.2,2.0*q*b,0.40*q,0,1,0,0,er);if(tick(s,0.10)){var p=bit(su+(Math.random()-0.5)*1.8,FL+0.1,-0.15,PI/2,0.9,0.15,1.1,-0.4);p.L=0;}
 },
 swap:function(s,k){var q=eo(k),er=seg(k,0.45,1)*1.15;draw(0,C.beam,2,su,sv+1.1,-0.2,2.6,1.2*(1-q*0.6),PI/2,1,0,0.05,er);draw(1,C.ring,2,su,sv+0.1+2.0*q,0.25,1.5,0.36,0,1,0,0,er);if(on(s,0.01)){ringP(su,FL+0.05,1.1,0.34,true,0,1);bits(6,su,sv+1,PI/2,PI*2,2.6,0.17,0.36,1);flash=1;}}
 };
 SH.cosmicBarrage=SH.disasterBarrage=SH.barrage;
 function pulse(k,c){var x=(k-c)/0.05;return x<0?0:Math.exp(-x*1.6);}
 function q0(s,k,m){var q=seg(k,0.02,m.a0);draw(0,C.ring,0,su,sv+1.05,-0.2,1.0+1.0*q,1.0+1.0*q,T,q,0,0,0.05);charge(su+d*0.45,sv+1.22,0.36*q);if(tick(s,0.05))gather(2,su+d*0.45,sv+1.22,1.2,0.2);}
 /* ---- presença constante na guarda: poucos quads ---- */
 function aura(){
  draw(0,C.glow,2,su,FL+0.03,0,1.8,0.26,0,0.42,1,-0.15,0);
  var n=fi===0?0.17:0.085,t=Math.floor(T/n)!==Math.floor((T-DT)/n),b,p;
  ['fistL','fistR'].forEach(function(f,i){anc(f,0,null);b=0.30+0.03*Math.sin(T*9+i*2);draw(2,C.glow,0,AU,AV,0.10,b*1.35,b*1.35,0,0.62,1,0,0);
   if(fi===0&&t&&(Math.floor(T/n)%2===i)){p=bit(AU,AV,0.14,PI*Math.random(),0.7,0.12,0.28,-0.5);}});
  if(fi===0)return;
  if(t){p=spawn(C.cut,0,2,su+(Math.random()-0.5)*0.62,sv+0.35+Math.random()*0.9,-0.24,0.42,0.55,fi===2?0.24:0.17,0.95,0.05);p.rot=PI/2;p.vv=1.35;p.er=0.35;}
  if(fi===1)draw(0,C.warp,0,su,sv+1.0,-0.38,2.3,2.5,Math.sin(T*1.7)*0.16+Math.sin(T*11)*0.012,0.42,0,0,0);
  else{b=Math.pow(Math.max(0,Math.sin(T*5.2)),6);anc('chest',0,null);draw(1,C.glow,0,AU,AV,0.12,0.75+0.35*b,0.75+0.35*b,0,0.55,1,0,0);draw(2,C.heart,0,AU,AV,0.20,0.23+0.07*b,0.23+0.07*b,0,1,0,0.28*b,0);}
 }
 /* ---- execução ---- */
 var S=[];for(i0=0;i0<4;i0++)S.push({on:false,tr:new Float32Array(14)});
 function find(id){for(var i=0;i<S.length;i++)if(S[i].on&&S[i].id===id)return S[i];return null;}
 function start(id,fn,m,kind,dur,c){var s=null,i;for(i=0;i<S.length;i++)if(S[i].on&&S[i].id===id)s=S[i];if(!s)for(i=0;i<S.length;i++)if(!S[i].on){s=S[i];break;}if(!s){s=S[0];for(i=1;i<S.length;i++)if(S[i].t>s.t)s=S[i];}
  s.on=true;s.id=id;s.fn=fn;s.m=m;s.kind=kind;s.dur=Math.max(0.05,dur);s.t=0;s.k=-1e-6;s.pk=-1e-6;s.con=-1;s.done=false;s.tn=0;s.u0=su;s.d=c.dir||d;s.back=!!c.back;s.miss=c.hit===false;return true;}
 function applyRim(){var f=FORMS[FORM_IDS[fi]],r=rgb(fi===0?f.color:f.colorLight),h=rgb(fi===0?f.colorDeep:fi===1?f.color:f.colorLight);function L(x){return Math.pow(x,2.2);}rim.uBlRim.value.set(L(r[0]),L(r[1]),L(r[2]));rim.uBlShade.value.set(L(h[0]),L(h[1]),L(h[2]));}
 applyRim();
 var fx={
  bodyVisible:true,shake:0,form:'base',
  bind:function(a,b){self=a||self;foe=b||foe;sync();},
  attach:function(model){if(model&&model.traverse)model.traverse(function(o){if(!o.isMesh)return;if(Array.isArray(o.material))o.material.forEach(patch);else patch(o.material);});},
  setForm:function(id,silent){var n=FORM_IDS.indexOf(id);if(n<0||n===fi)return;fx.stop();fi=n;fx.form=id;applyRim();if(!silent){sync();start('swap',SH.swap,null,'move',0.34,{});}},
  setIntensity:function(v){gain=v;},
  setAura:function(v){auraOn=!!v;},
  play:function(id,c){c=c||{};var e=MV[id];if(!e||(e.form&&e.form!==FORM_IDS[fi]))return false;sync();var m=e.m;
   if(e.kind==='basic')return start(id,SH.basic,m,e.kind,c.dur||m.dur,c);
   if(e.kind==='special')return start(id,SH[m.type],m,e.kind,c.dur||m.dur,c);
   if(e.kind==='ult')return c.phase==='dash'?start(id,SH.ultDash,m,'ultDash',c.dur||m.dashDur,c):start(id,SH[id],m,e.kind,c.dur||m.cineDur,c);
   /* entrada e vitória não têm tempo no código: passe dur; o valor aqui
    * é só reserva do desenho */
   var D=id==='dash'?BLEEIM_MOVEMENT.dash.duration:id==='grab'?BLEEIM_MOVEMENT.grab.dur:id==='vontadeDoMonarca'?BLEEIM_MOVEMENT.passive.freeze:id==='entry'?1.6:2.4;
   return start(id,SH[id],null,'move',c.dur||D,c);},
  /* chamar a cada acerto confirmado; o número do dano continua no HUD */
  impact:function(id,i,c){c=c||{};var e=MV[id];if(!e||!e.m)return;sync();var m=e.m,s=find(id),n=m.hits.length,last=(i||0)>=n-1,u=fu-d*0.20,v=fv+(m.h==='low'?0.32:1.15),R;
   if(s&&s.con<0&&(n===1||last))s.con=Math.max(0,s.k);
   if(c.parry){ringP(u,v,0.95,0.26,false,0.08,2);var p=spawn(C.spark,2,0,u,v,0.35,0.24,0.5,0.5,1.7,1.7);p.er=0.4;bits(6,u,v,PI/2,PI*2,3.4,0.16,0.3,1);shake=Math.max(shake,0.3);return;}
   if(c.blocked){var b=ringP(u,v,0.55+0.2*m.power,0.22,false,-0.12,2);b.x0=0.10;b.x1=0.5;bits(3,u,v,d>0?PI:0,1.6,2.6,0.13,0.24,4);shake=Math.max(shake,0.12);return;}
   if(e.kind==='ult'){bits(3,u,v,PI/2,PI*2,3.4,0.18,0.3,3);flash=1;return;}
   if(m.type==='orbSpc')return;
   R=(0.34+0.50*m.power)*(n>1&&!last?0.72:1)*(e.kind==='special'?1.15:1);boom(u,v,R,0.20+0.10*m.power);
   if(m.power>=0.8){var q=spawn(C.cut,2,2,u+d*0.5,v,0.3,0.22,0.6,0.5,2.3*R+0.6,0.12);q.x0*=d;q.x1*=d;q.er=0.4;}},
  stop:function(){for(var i=0;i<S.length;i++)S[i].on=false;fx.bodyVisible=true;},
  clear:function(){fx.stop();for(var i=0;i<PN;i++)P[i].on=false;shake=0;flash=0;fx.shake=0;ln[0]=ln[1]=ln[2]=0;mesh.visible=false;},
  update:function(dt){DT=Math.min(0.05,Math.max(0,dt||0));T+=DT;ln[0]=ln[1]=ln[2]=0;fx.bodyVisible=true;sync();var i,s,p,k,e;
   for(i=0;i<S.length;i++){s=S[i];if(!s.on)continue;s.pk=s.k;s.t+=DT;s.k=s.t/s.dur;
    if(s.k>=1){if(s.pk<0.999){s.k=0.9999;s.fn(s,s.k);}s.on=false;continue;}
    s.fn(s,s.k);if(s.kind==='special'&&s.con<0&&on(s,s.m.a1))whiff();}
   if(auraOn&&fx.bodyVisible&&self)aura();
   for(i=0;i<PN;i++){p=P[i];if(!p.on)continue;p.t+=DT;k=p.t/p.life;if(k>=1){p.on=false;continue;}
    p.u+=p.vu*DT;p.v+=p.vv*DT;p.vv-=p.g*DT;p.rot+=p.vr*DT;if(p.g>0&&p.v<FL+0.03){p.v=FL+0.03;p.vv*=-0.3;p.vu*=0.6;}
    e=eo(k);draw(p.L,p.ce,p.pl,p.u,p.v,p.w,lerp(p.x0,p.x1,e),lerp(p.y0,p.y1,e),p.rot,p.a,p.add,p.heat,k>p.er?(k-p.er)/(1-p.er)*1.15:0,p.pa);}
   shake=Math.max(0,shake-DT*2.6);flash=Math.max(0,flash-DT*4.5);fx.shake=shake;
   rim.uBlPow.value=Math.min(0.95,(fi===2?0.72:fi===1?0.62:0.52)*(0.6+0.4*gain)+flash*0.22+0.04*Math.sin(T*2.3));
   var tot=0,L,n,b,j;for(L=0;L<3;L++){n=Math.min(ln[L],CAP-tot)*ST;b=lay[L];for(j=0;j<n;j++)data[tot*ST+j]=b[j];tot+=n/ST;}
   ib.needsUpdate=true;geo.instanceCount=tot;geo.maxInstancedCount=tot;mesh.visible=tot>0;},
  dispose:function(){fx.clear();if(mesh.parent)mesh.parent.remove(mesh);geo.dispose();mat.dispose();tex.dispose();
   patched.forEach(function(r){r.m.onBeforeCompile=r.old;if(r.hadKey)r.m.customProgramCacheKey=r.oldKeyFn;else delete r.m.customProgramCacheKey;r.m.needsUpdate=true;});patched.length=0;self=foe=null;}
 };
 sync();
 return fx;
}
/* Escondidos da listagem: quem percorre BLEEIM_EFFECTS continua vendo
 * só os efeitos aprovados. */
Object.defineProperty(BLEEIM_EFFECTS,'createRuntime',{value:createRuntime,enumerable:false});
Object.defineProperty(BLEEIM_EFFECTS,'livePose',{value:livePose,enumerable:false});
Object.defineProperty(BLEEIM_EFFECTS,'hitU',{value:hitU,enumerable:false});

var api={GUARD_B:GUARD_B,FORMS:FORMS,BLEEIM_MOVEMENT:BLEEIM_MOVEMENT,BLEEIM_BASICS:BLEEIM_BASICS,BLEEIM_SPECIALS:BLEEIM_SPECIALS,BLEEIM_ULTIMATES:BLEEIM_ULTIMATES,BLEEIM_EFFECTS:BLEEIM_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.BleeimAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
