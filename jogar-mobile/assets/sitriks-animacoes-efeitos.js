/* Gods X Gods: Eternal War — Sitriks Striker: animações de movimento
 * + efeitos visuais. Camada visual preparada em 24/12/2026 a partir
 * da ficha aprovada por Pedro
 * (~/workspace/jogo-luta-3d/sitriks/ficha-sitriks.md), ANTES de
 * integrar no jogo. NÃO inventa golpe novo: golpes, nomes e
 * descrições são os aprovados um por um por Pedro em 24/12/2026.
 * VALORES PROVISÓRIOS: tempos, danos, alcances, cooldowns e
 * intervalos marcados provisional:true NÃO foram fechados por
 * Pedro — seguem o padrão dos outros lutadores como proposta de
 * integração. Manter exatamente os valores que estiverem neste
 * código ao melhorar o visual; Pedro fecha os números depois, no
 * teste, no celular dele.
 * Sitriks Striker: 1,80 m, 1.150 HP, velocidade 1,5x, cor padrão
 * azul forte neon. Um dos Defensores do Multiverso mais poderosos,
 * meta-humano com poder da neutralização, imune a qualquer ataque
 * mágico, superforça, alta agilidade e velocidade extrema.
 * Guerreiro implacável e rebelde, personalidade boba, pesadelo pra
 * inimigo que depende de magia. Na tríade de Oblivion: Bleeim é
 * Oblivion Mind, Yellow é Soul e Sitriks é Body, o corpo. A arma
 * dele é a Entidade 0, Arma Primordial que representa o Corpo de
 * Oblivion, incorporada na guitarra dele, gerando ondas de
 * destruição absoluta e ataques sônicos letais. A Entidade 0 e o
 * Oliver são o mesmo ser: Sitriks deu o apelido de Oliver pra ela,
 * e quem tem a personalidade boba é o Sitriks, não a Entidade 0.
 * A Entidade 0 é a última e mais perigosa das três partes em que
 * Fuziro dividiu Oblivion: destruição pura e instintiva, apaga
 * matéria, energia e até a informação de que algo existiu.
 * Visual base: jovem negro, cabelo preto cacheado volumoso, olhos
 * claros, jaqueta vermelha aberta, camiseta preta, calça camuflada
 * vermelha/preta, tênis vermelho. Guitarra vermelha demoníaca em
 * forma de machado/lâmina, corpo orgânico rachado, espinhos e
 * garras, lâmina curva com runas azuis brilhantes, olho azul
 * brilhante no headstock. Guitarra do Oliver SEMPRE na mão na base,
 * nunca some nem inverte.
 * PACOTE ESPECIAL (Pedro, 24/12/2026): Yellow, Sitriks e Bleeim;
 * antes de liberar, só modo treinamento; cada vitória na Ponte
 * Infinita libera um pra todos os modos, Sitriks na 2ª. Pacotes
 * especiais têm 4 ESPECIAIS e 3 ULTIMATES por forma.
 * 3 FORMAS trocando na luta por botão de opção ao lado da base
 * (igual aos modos do Hades e às formas do Yellow), cada uma com
 * 4 especiais e 3 ultimates próprios (12 especiais e 9 ultimates):
 *  - BASE: azul forte neon, guitarra-machado do Oliver na mão,
 *    onda sônica e neutralização em tudo.
 *  - BETA SINCRO: forma que ele usou contra o Z. SEM guitarra,
 *    mãos livres, sem jaqueta, só camisa preta de manga curta,
 *    cabelo cinzento, olhos azul neon brilhando, calça camuflada
 *    vermelha e tênis vermelho, AURA AZUL NEON CÓSMICA emanando
 *    100% do tempo em guarda, movimento, golpes e vitória.
 *  - ENTIDADE 0: o Oliver assume tudo, Sitriks não está no
 *    controle. Silhueta totalmente preta e deforme de vácuo
 *    cósmico, várias bocas abertas por várias partes do corpo como
 *    entidade cósmica lovecraftiana, apenas os olhos no rosto,
 *    olhos totalmente brancos sem pupila, AURA NEGRA E CÓSMICA o
 *    tempo todo. Sem guitarra, sem roupa legível, sem rosto humano.
 * Básicos aprovados na base: leve corte rápido com a lâmina da
 * guitarra e faísca azul neon; médio giro completo com a guitarra
 * como machado varrendo a frente e levantando; pesado descida
 * pesada da guitarra-machado no chão estourando onda sônica azul;
 * chute giratório alto com rastro azul neon empurrando longe;
 * baixo rasteira deslizando com a lâmina raspando o chão soltando
 * faísca azul e derrubando; aéreo mergulho diagonal com a guitarra
 * na frente, lâmina primeiro. Beta Sincro/Entidade 0: mesmos
 * básicos adaptados como proposta PROVISÓRIA (Pedro não fechou
 * básicos próprios das formas): Beta sem guitarra, cortes e ondas
 * de aura azul neon cósmica com mãos livres; Entidade 0 cortes de
 * vácuo negro e bocas mordendo, sem guitarra e sem gesto humano.
 * Dash aprovado na base: avança deslizando rápido com rastro azul
 * neon e a guitarra arrastando faísca no chão, pra frente ou pra
 * trás, rebelde e bobo. Beta/Entidade provisório na energia da
 * forma. Agarrão aprovado na base: prende o oponente com o braço
 * da guitarra, toca acorde sônico azul neon colado no ouvido dele
 * atordoando e joga longe rindo. Beta/Entidade provisório.
 * Passiva aprovada NEUTRALIZAÇÃO: imune a ataque mágico, especial
 * e ultimate de energia/magia causam dano reduzido nele e a energia
 * se desfaz em faísca azul neon no corpo dele, sem anular golpe
 * físico. Forte sem quebrar o jogo. Porcentagem provisória.
 * Entrada aprovada na base: desliza com a guitarra arrastando
 * faísca azul, para na frente da câmera, toca acorde sônico e
 * entra na guarda rindo e zoando. Vitória aprovada na base:
 * sentado na guitarra como cadeira, tocando devagar, rindo do
 * caído. Beta/Entidade entrada/vitória provisórias na identidade
 * da forma, sem mudar tempo nem coreografia ao melhorar.
 * Especiais base: Sonic Rift (onda sônica azul neon em lâmina pelo
 * chão atravessando o cenário, alcance longo, um acerto, errando
 * fica aberto), Null Chord (esfera azul neon de negação devorando
 * projétil e energia, anulando especial do oponente), Axe Solo
 * (gira a guitarra-machado 3 vezes avançando, cada giro um corte
 * contando no dano, descida pesada levantando) e Oliver's Bite
 * (olho azul da guitarra acende, guitarra ganha vida e morde com
 * presas de energia azul neon arrastando pelo chão, Oliver
 * aparecendo sem tomar o controle).
 * Ultimates base: Absolute Destruction Wave (onda de destruição
 * absoluta azul neon cobrindo metade do cenário, nocaute), Oliver
 * Unleashed (acordo com Oliver por um instante, olho da guitarra
 * abre inteiro, mordidas de destruição em sequência cada uma
 * contando no dano, nocaute, Sitriks retoma o controle rindo) e
 * Inexistence Stain (3 barras, mancha de inexistência azul neon e
 * preta apagando matéria, energia e informação, igual quase apagou
 * o Z e quase um sistema solar, nocaute).
 * Especiais Beta Sincro, SEM guitarra: Cosmic Null Wave (mãos
 * erguidas, onda cósmica de neutralização atravessando o cenário
 * apagando energia), Syncro Rush (some em borrão de aura e
 * atravessa o oponente 3 vezes, cada passagem contando no dano,
 * para atrás), Cosmic Null Sphere (esfera de neutralização nas
 * mãos arremessada devorando projétil e energia e explodindo) e
 * Syncro Nova (aura explode em onda em círculo empurrando e
 * atordoando quem estiver perto, igual segurou o Z).
 * Ultimates Beta Sincro: Cosmic Syncro Beam (mãos juntas, feixe
 * colossal de neutralização cobrindo a arena, nocaute), Syncro
 * Barrage (some na aura e acerta de todos os lados em sequência
 * cada acerto contando, soco cósmico final em nocaute) e Beta
 * Syncro: Cosmic Inexistence (3 barras, aura toma o cenário,
 * mancha de inexistência cósmica apagando matéria, energia e
 * informação, nocaute).
 * Especiais Entidade 0: Void Devour (bocas pelo corpo abrem juntas,
 * onda de vácuo negro devorando matéria e energia e apagando
 * projétil), Maw Rush (deforma e avança como vácuo vivo, bocas
 * mordendo 3 vezes cada mordida contando, arrastando pelo chão),
 * Cosmic Vacuum (boca colossal no peito suga tudo puxando o
 * oponente e devorando energia, cospe longe em explosão de vácuo)
 * e Existence Erasure (some no vácuo, reaparece atrás, bocas no ar
 * apagando pedaço da existência ao redor, lança longe).
 * Ultimates Entidade 0: Devour Dimension (devora pedaço da
 * dimensão, bocas colossais no cenário mastigando em sequência
 * cada mastigada contando, nocaute), Cosmic Maw (boca colossal de
 * vácuo cósmico atrás dele INTEIRA NA TELA nunca cortada, suga
 * cenário, luz e oponente e fecha mastigando, nocaute) e Oblivion
 * Body (3 barras, Oliver assume tudo de verdade, cenário apaga em
 * vácuo cósmico, silhueta cresce deforme com bocas devorando
 * matéria, energia e informação, nocaute).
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
 * prioritário com retry dos assets dele (3 modelos, guitarra,
 * nomes estilizados, voz, efeitos) pra nada sumir do corpo.
 * Voz, artes e lore da galeria ainda a fechar com Pedro: não
 * inventar voz, frase, arte nem lore neste arquivo.
 *
 * ================== COMO LIGAR A CAMADA VISUAL ==================
 * Tudo aqui é só visual: não lê nem altera dano, hitbox ou tempo.
 *   var fx=SitriksAnimacoesEfeitos.createSitriksFX(THREE,cena,{
 *     groundY:0,
 *     getAnchor:function(nome,out){...;return true;} // opcional
 *   });
 *   Âncoras: 'guitar','headstock' (base), 'hands','chest',
 *   'eyeL','eyeR' (Entidade 0). Preencher out.x/y/z no mundo.
 *   Sem âncora, usa posição aproximada do corpo.
 * A cada frame: fx.update(dt,{x,y,z,facing:1|-1,form,foeX,foeY});
 *   (luta no eixo X; dt 0 no hitstop congela o efeito junto)
 * No início do golpe: fx.play('sonicRift'), fx.play('light'),
 *   fx.play('dash',{dir:-1}), fx.play('grab'), fx.play('entry',
 *   {dur:X}), fx.play('victory',{dur:X}). Em ultimate, chamar no
 *   começo da cinemática (usa cineDur).
 * Em CADA acerto: fx.hit({x,y,power,blocked}); em projétil que
 *   encostou, somar consume:true pra ele estourar ali.
 * Passiva: fx.neutralize(). Golpe interrompido: fx.cancel().
 * Entre lutas: fx.reset(). Ao descarregar: fx.dispose().
 * Pose viva: sampleKeys(...) e depois livePose(pose,{...}).
 * Corpo: bodyVisual(form,id,u,t) dá giro, deformação e sumiço, pra
 *   aplicar só no grupo visual, nunca na hitbox.
 * Contorno: applyRim(material,form) nos materiais do corpo e da
 *   guitarra (não usar nos olhos brancos da Entidade 0).
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
/* Chave não citada mantém a guarda, não volta pra zero no meio do
 * golpe (correção aprovada por Pedro no Yellow, vale aqui também). */
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var g in GUARD_S)full[g]=GUARD_S[g];for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
/* Guarda proposta: rebelde e bobo, guitarra-machado baixa pronta pra
 * cortar, corpo solto balançando no ritmo, respiro vivo. Beta mesma
 * guarda sem guitarra e aura emanando; Entidade 0 deforme. */
var GUARD_S={hipsY:-0.08,hipsPitch:0.10,spinePitch:0.12,spineYaw:-0.14,headPitch:-0.04,armPL:0.72,armPR:0.58,foreL:0.62,foreR:0.78,abdL:-0.26,abdR:-0.20,thighL:0.42,thighR:-0.36,kneeL:0.42,kneeR:0.36,toeL:0.04,toeR:0.18};
var FORMS={
 base:{id:'base',label:'Sitriks',color:0x0066ff,colorLight:0x66ccff,colorDeep:0x002266,colorCore:0x00e5ff,energy:'azul forte neon sônico e de neutralização',weapon:'guitarra-machado do Oliver sempre na mão, nunca some nem inverte',aura:null},
 beta:{id:'beta',label:'Beta Sincro',color:0x00aaff,colorLight:0xb3ecff,colorDeep:0x0033aa,colorCore:0x00e5ff,energy:'aura azul neon cósmica',weapon:null,freeHands:true,aura:'azul neon cósmica emanando 100% do tempo',visual:'sem jaqueta, camisa preta de manga curta, cabelo cinzento, olhos azul neon brilhando'},
 entidade0:{id:'entidade0',label:'Entidade 0',color:0x050508,colorLight:0xffffff,colorDeep:0x000000,colorCore:0xffffff,energy:'vácuo negro cósmico',weapon:null,aura:'negra e cósmica o tempo todo',visual:'silhueta totalmente preta e deforme, bocas abertas pelo corpo, apenas olhos totalmente brancos sem pupila',oliverAssumesAll:true}
};
/* Intensidades SÓ visuais, pra ajustar no aparelho. */
var SITRIKS_VISUAL={glow:1.0,aura:1.0,veil:1.0,density:1.0,voidRim:1.0,maxSprites:144};
var SITRIKS_MOVEMENT={height:1.80,hp:1150,speedMultiplier:1.5,color:0x0066ff,
 specialPackage:{trainingOnlyUntilUnlock:true,unlock:'2ª vitória na Ponte Infinita libera pra todos os modos',specialsPerForm:4,ultimatesPerForm:3},
 forms:FORMS,formSwitch:{buttonBesideBase:true,likeHadesModes:true},
 guitar:{baseOnly:true,neverDisappear:true,neverInvert:true,visual:'guitarra vermelha demoníaca em forma de machado, runas azuis brilhantes, olho azul no headstock; só na base, Beta Sincro e Entidade 0 sem guitarra'},
 assetLoading:{priority:true,retry:true,assets:['3 modelos (base, Beta Sincro, Entidade 0)','guitarra do Oliver da base','nomes estilizados a fechar com Pedro','voz a fechar com Pedro','efeitos aprovados sem assobio']},
 dash:{provisional:true,distance:2.00,duration:0.28,cooldown:0.45,forwardOrBackward:true,visual:'base desliza rápido com rastro azul neon e guitarra arrastando faísca no chão pra frente ou pra trás; Beta borrão de aura azul neon cósmica; Entidade 0 vácuo negro se deformando'},
 grab:{provisional:true,dmg:78,dur:1.15,visual:'base prende com o braço da guitarra, acorde sônico azul neon no ouvido atordoando, joga longe rindo; Beta provisório com onda cósmica nas mãos; Entidade 0 provisório com bocas mordendo e cuspindo longe'},
 passive:{name:'Neutralização',provisional:true,magicDamageReduction:0.35,visual:'especial e ultimate de energia/magia causam dano reduzido e a energia se desfaz em faísca azul neon no corpo dele; golpe físico não é anulado; na Entidade 0 a energia é devorada pelo vácuo negro'},
 entry:{visual:'base desliza com guitarra arrastando faísca azul, para na frente da câmera, toca acorde sônico, guarda rindo e zoando; Beta entra emanando aura azul neon cósmica; Entidade 0 surge do vácuo negro deforme com bocas abrindo, sem mudar tempo nem coreografia'},
 victory:{visual:'base sentado na guitarra como cadeira tocando devagar rindo do caído; Beta provisório emanando aura azul neon cósmica rindo; Entidade 0 provisório silhueta negra deforme com bocas fechando devagar e olhos brancos fixos'},
 voice:{pendingPedro:true},gallery:{pendingPedro:true}};

/* Básicos aprovados na base; Beta/Entidade mesmos básicos adaptados
 * provisórios. Danos/tempos provisórios. As poses originais seguem
 * no mesmo instante; só entraram preparo e continuação em volta. */
var SITRIKS_BASICS={
 light:{label:'corte rápido com a lâmina da guitarra',provisional:true,dur:0.36,a0:0.36,a1:0.62,reach:1.25,push:1.2,react:0.15,lunge:0.45,power:0.58,h:'mid',anchor:'guitar',trailW:0.10,dmg:24,hits:[24],
  keys:expandKeys([[0,GUARD_S],[0.22,{armPR:0.32,foreR:1.08,spineYaw:-0.36,hipsPitch:0.06,hipsY:-0.12}],[0.5,{armPR:1.45,foreR:0.08,spineYaw:0.42,hipsPitch:0.16}],[0.68,{armPR:1.12,foreR:0.20,spineYaw:0.54,hipsPitch:0.18,hipsY:-0.12}],[1,GUARD_S]])},
 med:{label:'giro completo com a guitarra-machado',provisional:true,dur:0.54,a0:0.44,a1:0.70,reach:1.45,push:2.4,react:0.23,lunge:0.40,power:0.74,h:'mid',anchor:'guitar',trailW:0.13,dmg:44,hits:[44],lifts:true,
  keys:expandKeys([[0,GUARD_S],[0.24,{hipsYaw:0.40,spineYaw:0.38,hipsY:-0.15,armPL:0.60,armPR:0.82,kneeL:0.56,kneeR:0.50}],[0.5,{hipsYaw:-0.90,spineYaw:-0.75,hipsY:-0.03,armPL:0.45,armPR:1.25}],[0.70,{hipsYaw:-0.62,spineYaw:-0.50,hipsY:0.01,spinePitch:-0.08,armPL:0.95,armPR:1.70,foreR:0.30}],[1,GUARD_S]])},
 heavy:{label:'descida pesada da guitarra-machado no chão',provisional:true,dur:0.66,a0:0.48,a1:0.74,reach:1.55,push:3.4,react:0.32,lunge:0.55,power:1.0,h:'mid',anchor:'guitar',trailW:0.14,dmg:72,hits:[72],sonicShockwave:true,
  keys:expandKeys([[0,GUARD_S],[0.18,{hipsY:-0.17,spinePitch:0.24,armPL:0.42,armPR:0.42,kneeL:0.62,kneeR:0.54}],[0.42,{hipsY:-0.02,spinePitch:-0.16,armPL:1.75,armPR:1.75,foreL:0.35,foreR:0.35}],[0.66,{hipsY:-0.20,spinePitch:0.38,armPL:0.55,armPR:0.55,foreL:0.10,foreR:0.10}],[0.76,{hipsY:-0.24,spinePitch:0.43,armPL:0.48,armPR:0.48,foreL:0.14,foreR:0.14,kneeL:0.66,kneeR:0.58}],[1,GUARD_S]])},
 kick:{label:'chute giratório alto',provisional:true,dur:0.54,a0:0.42,a1:0.70,reach:1.40,push:4.2,react:0.26,lunge:0.50,power:0.80,h:'mid',anchor:'footR',trailW:0.11,dmg:50,hits:[50],
  keys:expandKeys([[0,GUARD_S],[0.28,{thighR:0.60,kneeR:1.35,hipsYaw:0.34,spineYaw:0.28,hipsY:-0.12}],[0.55,{thighR:1.62,kneeR:0.05,hipsYaw:-0.58,spineYaw:-0.42}],[0.72,{thighR:1.18,kneeR:0.34,hipsYaw:-0.86,spineYaw:-0.54,hipsY:-0.05}],[1,GUARD_S]])},
 low:{label:'rasteira deslizando com a lâmina no chão',provisional:true,dur:0.50,a0:0.40,a1:0.68,reach:1.50,push:1.9,react:0.23,lunge:0.85,power:0.66,h:'low',anchor:'guitar',trailW:0.11,dmg:38,hits:[38],knockdown:true,
  keys:expandKeys([[0,GUARD_S],[0.24,{hipsY:-0.23,spinePitch:0.24,thighL:0.72,kneeL:0.78,armPR:0.76}],[0.5,{hipsY:-0.36,thighL:1.52,kneeL:0.06,spinePitch:0.30,armPR:0.35}],[0.70,{hipsY:-0.34,thighL:1.40,kneeL:0.14,spinePitch:0.25,spineYaw:0.20,armPR:0.30}],[1,GUARD_S]])},
 air:{label:'mergulho diagonal com a guitarra na frente',provisional:true,dur:0.52,a0:0.38,a1:0.72,reach:1.35,push:2.6,react:0.25,lunge:0.80,power:0.82,h:'air',anchor:'guitar',trailW:0.13,dmg:54,hits:[54],
  keys:expandKeys([[0,GUARD_S],[0.26,{hipsPitch:0.20,spinePitch:-0.10,armPL:1.68,armPR:1.68,foreL:0.45,foreR:0.45,kneeL:0.90,kneeR:0.90}],[0.55,{hipsPitch:0.72,spinePitch:0.48,armPL:1.25,armPR:1.25,foreL:0.15,foreR:0.15}],[0.74,{hipsPitch:0.78,spinePitch:0.52,armPL:1.16,armPR:1.16,foreL:0.10,foreR:0.10,kneeL:0.26,kneeR:0.58}],[1,GUARD_S]])}
};

/* ---------- Coreografia própria de cada especial e ultimate ----------
 * Só pose: nenhum tempo, janela ou alcance sai daqui. */
/* Instante VISUAL de cada acerto dentro da janela que já existe. */
function visualHitTimes(mv){
 if(!mv||!mv.hits)return[];
 var n=mv.hits.length,w0=mv.a0!==undefined?mv.a0:0.28,w1=mv.a1!==undefined?mv.a1:0.90,r=[];
 for(var i=0;i<n;i++)r.push(w0+(w1-w0)*(i+0.5)/n);
 return r;
}
function K(mid){return expandKeys([[0,GUARD_S]].concat(mid,[[1,GUARD_S]]));}
function seqPose(n,start,A,B,wind,end){
 var k=[[0.14,start]],last=0.28+0.62*(n-0.5)/n;
 for(var i=0;i<n-1;i++)k.push([0.28+0.62*(i+0.5)/n,i%2?B:A]);
 k.push([last-0.04,wind],[last,end],[0.95,end]);
 return k;
}
var STRUM_UP={hipsY:-0.04,spinePitch:-0.14,spineYaw:0.34,armPL:1.15,foreL:0.85,armPR:1.62,foreR:0.70,headPitch:-0.12};
var STRUM_DOWN={hipsY:-0.20,spinePitch:0.32,spineYaw:-0.34,armPL:0.95,foreL:0.72,armPR:0.50,foreR:0.32,thighL:0.68,kneeL:0.62};
var HANDS_CHARGE={hipsY:-0.16,spinePitch:0.10,spineYaw:0.30,armPL:0.70,armPR:0.62,foreL:1.30,foreR:1.30,abdL:-0.18,abdR:-0.18,kneeL:0.58,kneeR:0.50};
var HANDS_OUT={hipsY:-0.18,spinePitch:0.26,spineYaw:-0.10,armPL:1.45,armPR:1.45,foreL:0.06,foreR:0.06,abdL:-0.10,abdR:-0.10,thighL:0.70,kneeL:0.60};
var VOID_HUNCH={hipsY:-0.22,hipsRoll:0.12,spinePitch:0.58,spineYaw:0.22,headPitch:-0.38,armPL:0.22,armPR:0.40,abdL:-0.62,abdR:-0.34,foreL:0.24,foreR:0.52,kneeL:0.66,kneeR:0.44};
var VOID_OPEN={hipsY:-0.04,hipsRoll:-0.10,spinePitch:-0.34,spineYaw:-0.12,headPitch:-0.30,armPL:0.55,armPR:0.36,abdL:-0.95,abdR:-0.88,foreL:0.12,foreR:0.34};
var VOID_LUNGE={hipsY:-0.26,hipsPitch:0.34,hipsRoll:0.16,spinePitch:0.62,headPitch:-0.46,armPL:0.95,armPR:0.50,abdL:-0.70,abdR:-0.90,foreL:0.10,foreR:0.66,thighL:0.86,kneeL:0.70};
var VOID_LUNGE2={hipsY:-0.20,hipsPitch:0.26,hipsRoll:-0.18,spinePitch:0.50,spineYaw:0.30,headPitch:-0.40,armPL:0.44,armPR:1.05,abdL:-0.92,abdR:-0.66,foreL:0.70,foreR:0.08,thighL:0.60,kneeL:0.40};
var POSES={
 sonicRift:[[0.20,{hipsY:-0.13,spineYaw:0.26,armPL:1.02,foreL:0.95,armPR:1.10,foreR:1.12}],[0.40,STRUM_UP],[0.50,STRUM_DOWN],[0.82,{hipsY:-0.17,spinePitch:0.26,spineYaw:-0.28,armPL:0.95,foreL:0.76,armPR:0.56,foreR:0.42,thighL:0.62,kneeL:0.58}]],
 nullChord:[[0.18,{hipsY:-0.14,spinePitch:0.20,armPL:1.05,foreL:1.00,armPR:0.95,foreR:1.20,headPitch:0.06}],[0.34,{hipsY:-0.12,spinePitch:0.16,spineYaw:0.20,armPL:1.10,foreL:0.92,armPR:1.30,foreR:0.95}],[0.50,{hipsY:-0.10,spinePitch:0.06,spineYaw:-0.30,armPL:1.30,foreL:0.40,armPR:0.62,foreR:0.40}],[0.84,{hipsY:-0.10,spinePitch:0.10,spineYaw:-0.24,armPL:1.20,foreL:0.48,armPR:0.62,foreR:0.52}]],
 axeSolo:[[0.16,{hipsY:-0.17,spineYaw:0.46,armPL:0.72,armPR:0.95,foreL:0.70,foreR:0.42}],[0.30,{hipsY:-0.10,spineYaw:-0.40,armPL:1.02,armPR:1.32,foreL:0.22,foreR:0.12,abdR:-0.55}],[0.50,{hipsY:-0.05,spineYaw:-0.52,armPL:1.10,armPR:1.38,foreL:0.18,foreR:0.08,abdR:-0.62}],[0.68,{hipsY:0.00,spinePitch:-0.16,armPL:1.72,armPR:1.72,foreL:0.32,foreR:0.32}],[0.82,{hipsY:-0.22,spinePitch:0.40,armPL:0.52,armPR:0.52,foreL:0.10,foreR:0.10,kneeL:0.62,kneeR:0.54}],[0.92,{hipsY:-0.15,spinePitch:0.24,armPL:0.86,armPR:0.92,foreL:0.24,foreR:0.24}]],
 oliversBite:[[0.18,{hipsY:-0.10,spinePitch:-0.06,spineYaw:0.34,armPL:0.70,armPR:0.52,foreL:0.90,foreR:1.16,headPitch:0.10}],[0.40,{hipsY:-0.16,spinePitch:0.10,spineYaw:0.44,armPL:0.80,armPR:0.44,foreL:0.70,foreR:1.02}],[0.54,{hipsY:-0.20,spinePitch:0.32,spineYaw:-0.36,armPL:1.35,armPR:1.42,foreL:0.08,foreR:0.05,thighL:0.82,kneeL:0.62}],[0.74,{hipsY:-0.24,spinePitch:0.38,spineYaw:-0.10,armPL:0.92,armPR:0.96,foreL:0.18,foreR:0.18,thighL:0.70,kneeL:0.66}],[0.86,{hipsY:-0.06,spinePitch:-0.14,spineYaw:0.20,armPL:1.30,armPR:1.36,foreL:0.24,foreR:0.24,headPitch:-0.16}]],
 cosmicNullWave:[[0.20,HANDS_CHARGE],[0.40,{hipsY:-0.02,spinePitch:-0.24,headPitch:-0.16,armPL:2.25,armPR:2.25,foreL:0.20,foreR:0.20,abdL:-0.55,abdR:-0.55}],[0.52,{hipsY:-0.20,spinePitch:0.32,armPL:1.30,armPR:1.30,foreL:0.05,foreR:0.05,abdL:-0.45,abdR:-0.45,thighL:0.70,kneeL:0.62}],[0.84,{hipsY:-0.16,spinePitch:0.24,armPL:1.22,armPR:1.22,foreL:0.12,foreR:0.12,abdL:-0.40,abdR:-0.40}]],
 syncroRush:[[0.16,{hipsY:-0.24,spinePitch:0.40,armPL:0.30,armPR:0.30,foreL:0.90,foreR:0.90,kneeL:0.74,kneeR:0.62}],[0.38,{hipsY:-0.14,hipsPitch:0.36,spinePitch:0.34,spineYaw:0.40,armPR:1.45,foreR:0.06,thighL:0.90}],[0.58,{hipsY:-0.10,hipsPitch:0.34,spinePitch:0.30,spineYaw:-0.46,armPL:1.45,foreL:0.06,armPR:0.40,thighL:0.90}],[0.78,{hipsY:-0.14,hipsPitch:0.36,spinePitch:0.34,spineYaw:0.44,armPR:1.52,foreR:0.04,thighL:0.92}],[0.90,{hipsY:-0.16,spinePitch:0.06,spineYaw:0.10,armPL:0.50,armPR:0.44,foreL:0.40,foreR:0.40}]],
 cosmicNullSphere:[[0.18,HANDS_CHARGE],[0.40,{hipsY:-0.18,spinePitch:0.02,spineYaw:0.46,armPL:0.80,armPR:0.52,foreL:1.24,foreR:1.38,kneeL:0.62,kneeR:0.54}],[0.52,HANDS_OUT],[0.80,{hipsY:-0.15,spinePitch:0.22,spineYaw:-0.08,armPL:1.35,armPR:1.35,foreL:0.14,foreR:0.14,thighL:0.62,kneeL:0.54}]],
 syncroNova:[[0.24,{hipsY:-0.26,spinePitch:0.42,headPitch:0.14,armPL:0.80,armPR:0.80,foreL:1.42,foreR:1.42,abdL:-0.10,abdR:-0.10,kneeL:0.80,kneeR:0.70}],[0.44,{hipsY:0.02,spinePitch:-0.28,headPitch:-0.16,armPL:0.62,armPR:0.62,foreL:0.04,foreR:0.04,abdL:-0.95,abdR:-0.95}],[0.72,{hipsY:-0.04,spinePitch:-0.16,armPL:0.60,armPR:0.60,foreL:0.12,foreR:0.12,abdL:-0.80,abdR:-0.80}]],
 voidDevour:[[0.18,VOID_HUNCH],[0.40,{hipsY:-0.28,hipsRoll:0.18,spinePitch:0.66,headPitch:-0.44,armPL:0.30,armPR:0.20,abdL:-0.40,abdR:-0.70,kneeL:0.74,kneeR:0.60}],[0.50,VOID_OPEN],[0.84,{hipsY:-0.08,hipsRoll:-0.14,spinePitch:-0.22,headPitch:-0.26,armPL:0.40,armPR:0.52,abdL:-0.88,abdR:-0.78,foreL:0.20,foreR:0.26}]],
 mawRush:[[0.16,VOID_HUNCH],[0.42,VOID_LUNGE],[0.62,VOID_LUNGE2],[0.82,VOID_LUNGE],[0.92,VOID_HUNCH]],
 cosmicVacuum:[[0.18,VOID_HUNCH],[0.36,VOID_OPEN],[0.70,{hipsY:-0.02,hipsRoll:0.10,spinePitch:-0.42,headPitch:-0.34,armPL:0.70,armPR:0.62,abdL:-0.95,abdR:-0.95,foreL:0.34,foreR:0.20}],[0.86,{hipsY:-0.24,spinePitch:0.56,headPitch:-0.42,armPL:0.48,armPR:0.30,abdL:-0.76,abdR:-0.90,kneeL:0.70}]],
 existenceErasure:[[0.16,{hipsY:-0.34,hipsRoll:0.22,spinePitch:0.74,headPitch:-0.20,armPL:0.14,armPR:0.20,abdL:-0.20,abdR:-0.16,kneeL:0.90,kneeR:0.84}],[0.50,VOID_OPEN],[0.66,VOID_LUNGE2],[0.82,VOID_HUNCH]]
};
var CINE={
 absoluteDestructionWave:[[0.10,{hipsY:-0.12,spinePitch:0.18,armPL:1.02,foreL:0.95,armPR:0.90,foreR:1.15}],[0.22,{hipsY:-0.10,spinePitch:0.10,spineYaw:0.20,armPL:1.10,foreL:0.90,armPR:1.30,foreR:0.92}],[0.36,{hipsY:0.00,spinePitch:-0.28,spineYaw:0.40,armPL:1.20,foreL:0.80,armPR:1.90,foreR:0.50,headPitch:-0.20}],[0.43,{hipsY:-0.25,spinePitch:0.42,spineYaw:-0.42,armPL:0.98,foreL:0.66,armPR:0.44,foreR:0.18,thighL:0.82,kneeL:0.74}],[0.80,{hipsY:-0.22,spinePitch:0.34,spineYaw:-0.34,armPL:0.98,foreL:0.70,armPR:0.50,foreR:0.26,thighL:0.76,kneeL:0.70}]],
 oliverUnleashed:seqPose(6,{hipsY:-0.10,spinePitch:-0.10,spineYaw:0.30,armPL:0.86,armPR:0.70,foreL:0.80,foreR:0.96},{hipsY:-0.18,spinePitch:0.26,spineYaw:-0.34,armPL:1.30,armPR:1.38,foreL:0.10,foreR:0.08,thighL:0.72,kneeL:0.60},{hipsY:-0.14,spinePitch:0.12,spineYaw:0.34,armPL:1.12,armPR:1.05,foreL:0.30,foreR:0.36},{hipsY:-0.02,spinePitch:-0.20,armPL:1.75,armPR:1.75,foreL:0.30,foreR:0.30},{hipsY:-0.24,spinePitch:0.42,armPL:0.74,armPR:0.78,foreL:0.08,foreR:0.08,thighL:0.78,kneeL:0.68}),
 inexistenceStain:[[0.10,{hipsY:-0.10,spinePitch:0.14,armPL:1.05,foreL:0.96,armPR:1.00,foreR:1.10,headPitch:0.08}],[0.20,STRUM_UP],[0.26,STRUM_DOWN],[0.50,{hipsY:-0.10,spinePitch:0.02,spineYaw:-0.16,armPL:1.30,foreL:0.34,armPR:0.62,foreR:0.62}],[0.84,{hipsY:-0.08,spinePitch:-0.06,spineYaw:-0.10,armPL:1.38,foreL:0.26,armPR:0.60,foreR:0.68}],[0.90,{hipsY:-0.16,spinePitch:0.20,armPL:0.96,foreL:0.80,armPR:0.52,foreR:0.60}]],
 cosmicSyncroBeam:[[0.14,HANDS_CHARGE],[0.36,{hipsY:-0.20,spinePitch:-0.04,spineYaw:0.50,armPL:0.82,armPR:0.46,foreL:1.30,foreR:1.42,kneeL:0.66,kneeR:0.58}],[0.43,HANDS_OUT],[0.64,{hipsY:-0.21,spinePitch:0.30,spineYaw:-0.12,armPL:1.42,armPR:1.42,foreL:0.10,foreR:0.10,abdL:-0.10,abdR:-0.10,thighL:0.76,kneeL:0.66}],[0.88,HANDS_OUT]],
 syncroBarrage:seqPose(7,{hipsY:-0.24,spinePitch:0.38,armPL:0.36,armPR:0.36,foreL:1.00,foreR:1.00,kneeL:0.72,kneeR:0.62},{hipsY:-0.12,hipsPitch:0.24,spinePitch:0.26,spineYaw:0.44,armPR:1.50,foreR:0.05},{hipsY:-0.10,hipsPitch:0.20,spinePitch:0.22,spineYaw:-0.48,armPL:1.50,foreL:0.05,armPR:0.46},{hipsY:-0.20,spinePitch:0.00,spineYaw:-0.60,armPR:0.30,foreR:1.46,armPL:1.10,foreL:0.40},{hipsY:-0.22,spinePitch:0.34,spineYaw:0.58,armPR:1.58,foreR:0.02,armPL:0.36,thighL:0.86,kneeL:0.70}),
 betaSyncroCosmicInexistence:[[0.12,{hipsY:-0.24,spinePitch:0.38,armPL:0.80,armPR:0.80,foreL:1.40,foreR:1.40,kneeL:0.76,kneeR:0.66}],[0.24,{hipsY:0.02,spinePitch:-0.30,headPitch:-0.20,armPL:1.10,armPR:1.10,foreL:0.06,foreR:0.06,abdL:-0.95,abdR:-0.95}],[0.42,{hipsY:-0.02,spinePitch:-0.12,armPL:1.55,armPR:1.55,foreL:0.10,foreR:0.10,abdL:-0.46,abdR:-0.46}],[0.84,{hipsY:-0.04,spinePitch:0.02,armPL:1.50,armPR:1.50,foreL:0.14,foreR:0.14,abdL:-0.36,abdR:-0.36}],[0.90,{hipsY:-0.18,spinePitch:0.26,armPL:1.10,armPR:1.10,foreL:0.92,foreR:0.92,abdL:-0.08,abdR:-0.08}]],
 devourDimension:seqPose(6,VOID_HUNCH,VOID_OPEN,VOID_LUNGE2,VOID_HUNCH,VOID_LUNGE),
 cosmicMaw:[[0.14,VOID_HUNCH],[0.30,VOID_OPEN],[0.56,{hipsY:0.00,hipsRoll:0.12,spinePitch:-0.40,headPitch:-0.34,armPL:0.66,armPR:0.80,abdL:-0.95,abdR:-0.95,foreL:0.30,foreR:0.10}],[0.80,VOID_OPEN],[0.90,{hipsY:-0.28,spinePitch:0.66,headPitch:-0.46,armPL:0.50,armPR:0.34,abdL:-0.60,abdR:-0.74,kneeL:0.76,kneeR:0.64}]],
 oblivionBody:[[0.12,{hipsY:-0.32,hipsRoll:0.20,spinePitch:0.72,headPitch:-0.30,armPL:0.16,armPR:0.24,abdL:-0.30,abdR:-0.24,kneeL:0.86,kneeR:0.78}],[0.30,VOID_OPEN],[0.50,{hipsY:0.02,hipsRoll:0.16,spinePitch:-0.30,spineYaw:0.24,headPitch:-0.28,armPL:1.00,armPR:0.46,abdL:-0.95,abdR:-0.95,foreL:0.46,foreR:0.10}],[0.70,{hipsY:0.02,hipsRoll:-0.16,spinePitch:-0.26,spineYaw:-0.24,headPitch:-0.28,armPL:0.46,armPR:1.02,abdL:-0.95,abdR:-0.95,foreL:0.10,foreR:0.48}],[0.90,VOID_LUNGE]]
};
function sp(id,label,type,dmg,hits,reach,extra){var s={id:id,label:label,type:type,effect:id,provisional:true,dur:1.05,a0:0.40,a1:0.86,cd:2.4,reach:reach,push:2.5,react:0.26,power:0.9,anchor:'body',dmg:dmg,hits:hits,
 keys:POSES[id]?K(POSES[id]):expandKeys([[0,GUARD_S],[0.45,{hipsY:-0.14,spinePitch:0.24,armPL:1.30,armPR:1.30,foreL:0.20,foreR:0.20}],[1,GUARD_S]])};for(var k in extra)s[k]=extra[k];return s;}
/* 4 especiais por forma. Multi-acerto: hits[] é cada acerto. */
var SITRIKS_SPECIALS={
 base:{
  sonicRift:sp('sonicRift','Sonic Rift','waveSpc',115,[115],4.40,{dur:1.10,a0:0.46,a1:0.88,cd:2.6,push:4.6,react:0.36,power:1.0,anchor:'guitar',note:'alcance longo, um acerto; errando fica aberto'}),
  nullChord:sp('nullChord','Null Chord','orbSpc',100,[100],4.00,{dur:1.15,a0:0.48,a1:0.92,cd:2.8,devoursProjectiles:true,negatesOpponentSpecial:true,anchor:'guitar'}),
  axeSolo:sp('axeSolo','Axe Solo','rushSpc',111,[37,37,37],3.20,{dur:1.20,a0:0.30,a1:0.92,cd:2.4,spins:3,lifts:true,anchor:'guitar'}),
  oliversBite:sp('oliversBite',"Oliver's Bite",'beastSpc',108,[108],3.00,{dur:1.15,a0:0.42,a1:0.90,cd:2.6,dragsOnGround:true,anchor:'guitar',note:'Oliver aparece sem tomar o controle'})
 },
 beta:{
  cosmicNullWave:sp('cosmicNullWave','Cosmic Null Wave','waveSpc',118,[118],4.40,{dur:1.10,a0:0.46,a1:0.88,cd:2.6,push:4.8,react:0.36,power:1.0,freeHands:true,erasesEnergy:true}),
  syncroRush:sp('syncroRush','Syncro Rush','rushSpc',105,[35,35,35],3.40,{dur:1.05,a0:0.28,a1:0.88,cd:2.2,passes:3,endsBehind:true,freeHands:true}),
  cosmicNullSphere:sp('cosmicNullSphere','Cosmic Null Sphere','orbSpc',112,[112],4.00,{dur:1.15,a0:0.48,a1:0.92,cd:2.8,devoursProjectiles:true,freeHands:true,explodes:true}),
  syncroNova:sp('syncroNova','Syncro Nova','shockwaveSpc',58,[58],2.00,{dur:0.95,a0:0.42,a1:0.78,cd:2.8,push:5.8,react:0.42,power:0.78,stuns:true,freeHands:true})
 },
 entidade0:{
  voidDevour:sp('voidDevour','Void Devour','waveSpc',120,[120],4.40,{dur:1.10,a0:0.46,a1:0.88,cd:2.6,push:4.8,react:0.36,power:1.0,devoursMatterEnergy:true,erasesProjectiles:true}),
  mawRush:sp('mawRush','Maw Rush','rushSpc',114,[38,38,38],3.20,{dur:1.15,a0:0.32,a1:0.92,cd:2.4,bites:3,dragsOnGround:true}),
  cosmicVacuum:sp('cosmicVacuum','Cosmic Vacuum','pullSpc',102,[102],3.20,{dur:1.25,a0:0.44,a1:0.94,cd:2.8,pullsOpponent:true,devoursEnergy:true,push:5.2}),
  existenceErasure:sp('existenceErasure','Existence Erasure','teleportSpc',110,[110],3.20,{dur:1.00,a0:0.50,a1:0.80,cd:2.6,appearsBehind:true,push:5.4,react:0.36,note:'longe demais reaparece no vazio e fica aberto'})
 }
};
function ult(id,label,form,dmg,hits,reach,extra){var u={id:id,label:label,form:form,provisional:true,dmg:dmg,hits:hits,dashDur:0.70,cineDur:3.0,recoverDur:0.9,cd:6,reach:reach,power:1.0,anchor:'body',trailW:0.15,endsInKnockout:true,
 dashKeys:expandKeys([[0,GUARD_S],[0.6,{hipsY:-0.16,spinePitch:0.28,armPL:0.60,armPR:0.60,foreL:1.10,foreR:1.10}],[1,GUARD_S]]),
 cineKeys:CINE[id]?K(CINE[id]):expandKeys([[0,GUARD_S],[0.4,{armPL:1.60,armPR:1.60,abdL:-0.95,abdR:-0.95,headPitch:-0.18,spinePitch:-0.12}],[0.72,{armPL:1.35,armPR:1.35,foreL:0.05,foreR:0.05,spinePitch:0.24}],[1,GUARD_S]]),
 recoverKeys:expandKeys([[0,GUARD_S],[1,GUARD_S]])};for(var k in extra)u[k]=extra[k];return u;}
/* 3 ultimates por forma; o 3º é o de 3 barras. */
var SITRIKS_ULTIMATES={
 base:[
  ult('absoluteDestructionWave','Absolute Destruction Wave','base',282,[282],4.00,{cineDur:3.2,note:'onda cobrindo metade do cenário'}),
  ult('oliverUnleashed','Oliver Unleashed','base',270,[34,34,34,34,34,100],3.60,{note:'mordidas em sequência contando no dano; mordida final é o último acerto'}),
  ult('inexistenceStain','Inexistence Stain','base',299,[299],4.20,{cineDur:3.7,cd:8,bars:3,darkensScenario:true,note:'mancha azul neon e preta apagando matéria, energia e informação'})
 ],
 beta:[
  ult('cosmicSyncroBeam','Cosmic Syncro Beam','beta',285,[285],4.40,{cineDur:3.3,freeHands:true,note:'feixe colossal cobrindo a arena'}),
  ult('syncroBarrage','Syncro Barrage','beta',268,[28,28,28,28,28,28,100],3.60,{freeHands:true,note:'acertos de todos os lados contando no dano; soco final é o último acerto'}),
  ult('betaSyncroCosmicInexistence','Beta Syncro: Cosmic Inexistence','beta',299,[299],4.40,{cineDur:3.8,cd:8,bars:3,freeHands:true,darkensScenario:true,note:'aura toma o cenário, mancha cósmica apagando matéria, energia e informação'})
 ],
 entidade0:[
  ult('devourDimension','Devour Dimension','entidade0',274,[36,36,36,36,36,94],3.80,{note:'mastigadas em sequência contando no dano; última é o acerto final'}),
  ult('cosmicMaw','Cosmic Maw','entidade0',290,[290],4.20,{cineDur:3.5,wholeMawOnScreen:true,neverCut:true,note:'boca colossal atrás dele inteira na tela sugando cenário, luz e oponente'}),
  ult('oblivionBody','Oblivion Body','entidade0',299,[299],4.40,{cineDur:3.9,cd:8,bars:3,darkensScenario:true,oliverAssumesAll:true,note:'cenário apaga em vácuo cósmico, silhueta cresce deforme devorando matéria, energia e informação'})
 ]
};
var SITRIKS_EFFECTS={
 basics:{visual:'base lâmina da guitarra com faísca e rastro azul forte neon, onda sônica no pesado; Beta cortes de aura azul neon cósmica de mãos livres com aura emanando; Entidade 0 cortes de vácuo negro e bocas mordendo, silhueta preta deforme e olhos brancos'},
 dash:{visual:'base desliza com rastro azul neon e guitarra arrastando faísca no chão; Beta borrão de aura azul neon cósmica; Entidade 0 vácuo negro se deformando pelo chão'},
 grab:{visual:'base acorde sônico azul neon no ouvido atordoando e jogando longe rindo; Beta onda cósmica nas mãos; Entidade 0 bocas mordendo e cuspindo longe'},
 neutralizacao:{visual:'energia/magia se desfaz em faísca azul neon no corpo dele com dano reduzido; golpe físico passa normal; Entidade 0 devora a energia no vácuo negro'},
 sonicRift:{visual:'toca a guitarra e onda sônica azul neon em forma de lâmina corre pelo chão atravessando o cenário cortando de longe'},
 nullChord:{visual:'acorde de neutralização, esfera azul neon de negação avança devorando projétil e energia e anulando especial do oponente'},
 axeSolo:{visual:'gira a guitarra-machado em volta do corpo 3 vezes avançando, cada giro corte azul neon com número próprio, descida pesada levantando'},
 oliversBite:{visual:'olho azul da guitarra acende, guitarra ganha vida e morde com presas de energia azul neon arrastando pelo chão, Sitriks rindo zoando'},
 absoluteDestructionWave:{visual:'toca a guitarra com tudo, onda de destruição absoluta azul neon cobrindo metade do cenário varrendo o oponente em nocaute'},
 oliverUnleashed:{visual:'olho da guitarra abre inteiro, energia azul neon explode, Oliver devora o cenário em mordidas em sequência cada uma com número próprio, Sitriks retoma o controle rindo'},
 inexistenceStain:{visual:'cenário escurece, mancha azul neon e preta cresce apagando matéria, energia e informação em volta do oponente, nocaute'},
 cosmicNullWave:{visual:'mãos erguidas sem guitarra, aura azul neon cósmica explodindo em onda de neutralização atravessando o cenário apagando energia'},
 syncroRush:{visual:'some em borrão de aura azul neon cósmica e atravessa o oponente 3 vezes, cada passagem corte cósmico com número próprio, para atrás'},
 cosmicNullSphere:{visual:'esfera azul neon cósmica de neutralização nas mãos arremessada devorando projétil e energia e explodindo no oponente'},
 syncroNova:{visual:'aura azul neon cósmica explode em onda em círculo empurrando e atordoando quem estiver perto'},
 cosmicSyncroBeam:{visual:'mãos juntas sem guitarra, feixe colossal azul neon cósmico de neutralização cobrindo a arena, nocaute'},
 syncroBarrage:{visual:'some na aura azul neon cósmica, acertos de todos os lados em sequência cada um com número próprio, soco cósmico final em nocaute'},
 betaSyncroCosmicInexistence:{visual:'aura azul neon cósmica toma o cenário, mancha de inexistência cósmica apagando matéria, energia e informação, nocaute'},
 voidDevour:{visual:'bocas pelo corpo preto abrem juntas, onda de vácuo negro devorando matéria e energia e apagando projétil'},
 mawRush:{visual:'silhueta deforme avança como vácuo vivo, bocas mordendo 3 vezes cada mordida com número próprio arrastando pelo chão'},
 cosmicVacuum:{visual:'boca colossal no peito suga cenário e oponente devorando energia, cospe longe em explosão de vácuo negro'},
 existenceErasure:{visual:'some no vácuo negro, reaparece atrás, bocas abrindo no ar apagando pedaço da existência ao redor e lançando longe'},
 devourDimension:{visual:'bocas colossais abrem no cenário devorando pedaço da dimensão e mastigando o oponente em sequência cada mastigada com número próprio, nocaute'},
 cosmicMaw:{visual:'boca colossal de vácuo cósmico atrás dele inteira na tela nunca cortada, sugando cenário, luz e oponente e fechando mastigando, nocaute',wholeMawOnScreen:true,neverCut:true},
 oblivionBody:{visual:'cenário apaga em vácuo cósmico, silhueta negra cresce deforme com bocas por todo lado devorando matéria, energia e informação, olhos brancos fixos, nocaute'},
 entry:{visual:'base desliza com guitarra arrastando faísca e toca acorde sônico na frente da câmera; Beta entra emanando aura azul neon cósmica; Entidade 0 surge do vácuo negro deforme, sem mudar tempo nem coreografia'},
 victory:{visual:'base sentado na guitarra como cadeira tocando devagar rindo do caído; Beta emanando aura azul neon cósmica; Entidade 0 silhueta negra deforme com bocas fechando devagar'}
};

/* ================= RECEITAS VISUAIS POR CAMADA =================
 * f(forma, início, duração, largura, altura, extras). Início e
 * duração são fração do tempo do golpe, então seguem o código.
 * hit:1 repete por acerto, hit:2 só no último, hit:3 todos menos o
 * último. go: percurso em fração do alcance. from 'target': onde o
 * oponente está, limitado ao alcance (errou, estoura no vazio).
 * z: 0 véu, 1 atrás, 2 no plano, 3 na frente. or: 1 chão, 2 véu,
 * 3 inteiro na tela. bite: 1 mordida, 2 boca que segura e fecha. */
function f(s,at,life,w,h,o){var L={s:s,at:at,life:life,w:w,h:h};for(var k in o)L[k]=o[k];return L;}
var LAYERS={
 /* ---- BASE: corda, som, runa, lâmina ---- */
 sonicRift:[
  f('ring',0.18,0.22,0.30,0.30,{w1:0.95,h1:0.95,from:'guitar',fol:1,z:3}),
  f('rune',0.22,0.30,0.14,0.20,{n:4,from:'guitar',pull:0.8,z:3}),
  f('blade',0.46,0.42,1.05,1.95,{w1:1.35,h1:2.25,x:0.55,y:0.95,go:0.84,trav:1,z:3}),
  f('blade',0.46,0.42,1.30,0.85,{x:0.55,go:0.84,trav:1,or:1,z:1,a:0.75}),
  f('spark',0.47,0.26,0.42,0.07,{n:9,x:0.5,y:0.08,go:0.45,sp:2.2,ang:0.9,fan:1.0,g:6,z:3}),
  f('ring',0.54,0.24,0.22,0.90,{w1:0.44,h1:1.80,x:1.10,y:0.95,z:2,a:0.80}),
  f('ring',0.63,0.24,0.22,0.90,{w1:0.44,h1:1.80,x:2.00,y:0.95,z:2,a:0.70}),
  f('ring',0.72,0.22,0.22,0.90,{w1:0.44,h1:1.80,x:2.90,y:0.95,z:2,a:0.60})
 ],
 nullChord:[
  f('ring',0.16,0.22,0.95,0.95,{w1:0.20,h1:0.20,from:'guitar',fol:1,z:3,e:6}),
  f('rune',0.18,0.28,0.14,0.20,{n:6,from:'guitar',pull:1.0,z:3}),
  f('orb',0.28,0.20,0.10,0.10,{w1:0.80,h1:0.80,e:1,from:'guitar',fol:1,z:3,fo:0.05}),
  f('orb',0.48,0.44,0.85,0.85,{w1:1.05,h1:1.05,e:1,x:0.50,y:1.05,go:0.84,trav:1,z:3}),
  f('ring',0.48,0.44,1.15,1.15,{w1:1.50,h1:1.50,e:6,x:0.50,y:1.05,go:0.84,trav:1,z:2,a:0.75}),
  f('rune',0.60,0.24,0.16,0.22,{n:7,from:'target',y:1.05,pull:1.15,z:3}),
  f('ring',0.86,0.14,1.30,1.30,{w1:0.10,h1:0.10,from:'target',y:1.05,z:3,end:1})
 ],
 axeSolo:[
  f('ring',0.12,0.16,0.25,0.25,{w1:0.80,h1:0.80,from:'guitar',fol:1,z:3}),
  f('slash',0,0.22,2.70,1.05,{hit:1,lead:0.09,e:3.0,op:1,y:1.05,fol:1,z:3}),
  f('slash',0,0.22,2.70,2.10,{hit:1,lead:0.09,e:3.0,op:1,or:1,z:1,a:0.55}),
  f('spark',0,0.18,0.40,0.06,{hit:1,n:5,from:'guitar',sp:3.2,ang:0.4,fan:2.0,g:5,z:3}),
  f('slash',0,0.18,2.30,-2.70,{hit:2,lead:0.05,e:1.5,op:1,x:0.35,y:1.15,z:3}),
  f('crack',0,0.28,2.30,1.50,{hit:2,or:1,x:0.95,e:9,z:1}),
  f('ring',0,0.22,0.40,0.70,{hit:2,w1:1.70,h1:2.30,x:0.95,y:0.85,z:2,a:0.80})
 ],
 oliversBite:[
  f('eye',0.12,0.30,0.55,0.42,{op:0,op1:1,e:1,from:'guitar',fol:1,z:3}),
  f('wisp',0.22,0.26,0.36,0.85,{n:4,from:'guitar',vy:0.7,jx:0.5,jy:0.3,z:1,a:0.80}),
  f('mouth',0.38,0.32,1.65,1.65,{e:2.6,bite:1,from:'target',y:1.00,z:3}),
  f('spark',0.58,0.24,0.44,0.07,{n:7,from:'target',y:0.10,sp:2.8,ang:2.4,fan:1.0,g:6,z:3}),
  f('slash',0.60,0.26,1.90,0.55,{e:0.9,op:1,from:'target',or:1,z:1,a:0.75}),
  f('mouth',0.68,0.20,0.90,0.80,{e:2.6,bite:1,from:'target',y:0.45,z:3}),
  f('ring',0.84,0.16,0.25,0.25,{w1:1.50,h1:1.50,from:'target',y:0.90,z:3})
 ],
 absoluteDestructionWave:[
  f('veil',0.06,0.86,1,1,{A:'ink',a:0.46,or:2,z:0,fi:0.14}),
  f('rune',0.06,0.20,0.18,0.26,{n:9,from:'guitar',pull:1.9,z:3}),
  f('ring',0.10,0.14,0.20,0.20,{w1:1.40,h1:1.40,from:'guitar',fol:1,z:2}),
  f('ring',0.19,0.14,0.20,0.20,{w1:1.90,h1:1.90,from:'guitar',fol:1,z:2}),
  f('ring',0.28,0.13,2.30,2.30,{w1:0.15,h1:0.15,from:'guitar',fol:1,z:3}),
  f('blade',0.42,0.40,2.10,3.60,{w1:2.90,h1:4.30,x:0.50,y:1.45,go:0.78,z:3}),
  f('blade',0.45,0.40,1.90,3.10,{w1:2.60,h1:3.70,x:0.10,y:1.30,go:0.70,z:1,a:0.60}),
  f('blade',0.42,0.40,2.60,1.90,{x:0.50,go:0.78,or:1,z:1,a:0.85}),
  f('crack',0.42,0.40,3.20,1.80,{or:1,x:1.10,e:11,z:1}),
  f('ring',0.50,0.20,0.40,1.50,{w1:0.80,h1:3.40,x:1.40,y:1.30,z:2,a:0.75}),
  f('ring',0.60,0.20,0.40,1.50,{w1:0.80,h1:3.40,x:2.50,y:1.30,z:2,a:0.65}),
  f('spark',0.44,0.22,0.60,0.09,{n:12,x:0.60,y:0.30,go:0.50,sp:3.0,ang:0.6,fan:1.4,g:4,z:3}),
  f('ring',0.80,0.16,0.50,0.50,{w1:3.00,h1:3.00,from:'target',y:1.00,z:3}),
  f('spark',0.80,0.16,0.60,0.09,{n:12,from:'target',y:1.00,sp:4.5,ang:0.4,fan:3.4,g:5,z:3})
 ],
 oliverUnleashed:[
  f('veil',0.06,0.86,1,1,{A:'ink',a:0.52,or:2,z:0,fi:0.12}),
  f('eye',0.04,0.26,0.40,0.30,{w1:1.70,h1:1.30,op:0.1,op1:1,e:1,from:'guitar',fol:1,z:3}),
  f('ring',0.20,0.14,0.30,0.30,{w1:3.00,h1:3.00,from:'guitar',z:2}),
  f('wisp',0.18,0.24,0.46,1.30,{n:6,from:'guitar',vy:1.0,jx:0.9,jy:0.5,z:1}),
  f('mouth',0,0.15,1.90,1.80,{hit:3,lead:0.09,e:2.6,bite:1,from:'target',y:1.05,circ:0.42,rh:0.5,z:3}),
  f('spark',0,0.10,0.50,0.08,{hit:3,n:5,from:'target',y:1.05,sp:4.0,ang:0.5,fan:4.0,g:4,z:3}),
  f('crack',0,0.14,2.00,1.10,{hit:3,from:'target',or:1,e:7,z:1,a:0.80}),
  f('mouth',0,0.24,3.60,3.10,{hit:2,lead:0.15,e:3.2,bite:1,from:'target',y:1.45,or:3,z:3}),
  f('ring',0,0.13,0.50,0.50,{hit:2,w1:3.40,h1:3.40,from:'target',y:1.05,z:2}),
  f('spark',0,0.13,0.64,0.09,{hit:2,n:12,from:'target',y:1.05,sp:5.0,ang:0.6,fan:4.4,g:5,z:3}),
  f('eye',0.90,0.10,0.90,0.70,{w1:0.30,h1:0.24,op:1,op1:0,e:1,from:'guitar',fol:1,z:3})
 ],
 inexistenceStain:[
  f('veil',0.05,0.90,1,1,{A:'ink',a:0.74,or:2,z:0,fi:0.12}),
  f('ring',0.10,0.12,0.30,0.30,{w1:1.60,h1:1.60,from:'guitar',fol:1,z:3}),
  f('ring',0.20,0.10,2.20,2.20,{w1:0.10,h1:0.10,from:'target',y:1.05,z:3}),
  f('stain',0.26,0.62,0.30,0.30,{w1:4.20,h1:3.50,from:'target',y:1.25,z:1,fo:0.12}),
  f('stain',0.26,0.62,0.40,0.24,{w1:4.80,h1:2.20,from:'target',or:1,z:1,fo:0.12}),
  f('rune',0.30,0.20,0.18,0.26,{n:7,from:'target',y:1.10,pull:2.2,z:3}),
  f('ring',0.40,0.16,3.20,3.20,{w1:0.60,h1:0.60,from:'target',y:1.20,z:2,a:0.55,e:12}),
  f('rune',0.48,0.20,0.18,0.26,{n:7,from:'target',y:1.10,pull:2.2,z:3}),
  f('stain',0.52,0.32,0.10,0.10,{n:4,w1:0.55,h1:0.55,from:'target',y:1.05,circ:0.75,z:3}),
  f('rune',0.66,0.18,0.18,0.26,{n:7,from:'target',y:1.10,pull:2.2,z:3}),
  f('stain',0.86,0.10,3.40,2.90,{w1:0.06,h1:0.06,from:'target',y:1.05,z:3,a:0.95,fo:0.1}),
  f('ring',0.93,0.07,0.20,0.20,{w1:2.80,h1:2.80,from:'target',y:1.05,z:3})
 ],
 /* ---- BETA SINCRO: aura, estrela, cosmo; mãos livres ---- */
 cosmicNullWave:[
  f('star',0.12,0.30,0.16,0.16,{n:7,from:'hands',pull:1.1,z:3}),
  f('orb',0.24,0.22,0.10,0.10,{w1:0.85,h1:0.85,e:0.35,y:2.10,fol:1,z:3}),
  f('halo',0.46,0.42,1.30,2.40,{w1:1.75,h1:3.00,x:0.55,y:1.20,go:0.84,trav:1,z:3}),
  f('wisp',0.46,0.42,0.80,1.90,{n:3,x:0.25,y:1.15,jy:0.8,rot:1.35,go:0.80,trav:1,z:2,a:0.80}),
  f('star',0.48,0.38,0.20,0.20,{n:10,x:0.40,y:1.10,jx:0.7,jy:1.8,go:0.80,trav:1,z:3}),
  f('ring',0.46,0.42,1.10,0.70,{w1:2.00,h1:1.20,op:0,x:0.55,go:0.84,or:1,trav:1,z:1})
 ],
 syncroRush:[
  f('halo',0.12,0.20,1.50,2.40,{w1:0.30,h1:2.80,y:0.95,z:2}),
  f('star',0.14,0.26,0.18,0.18,{n:6,y:1.00,sp:1.6,ang:1.57,fan:5.0,z:3}),
  f('spark',0,0.17,3.10,0.46,{hit:1,lead:0.05,from:'target',y:1.05,rot:-0.42,rh:0.46,big:1,z:3}),
  f('star',0,0.16,0.90,0.90,{hit:1,w1:0.20,h1:0.20,from:'target',y:1.05,big:1,z:3}),
  f('star',0,0.22,0.16,0.16,{hit:1,n:4,from:'target',y:1.05,sp:2.8,ang:0.5,fan:5.0,z:3}),
  f('wisp',0,0.24,0.60,1.70,{hit:1,n:2,from:'target',y:0.95,jx:0.9,rot:1.35,z:1,a:0.80}),
  f('ring',0.86,0.14,0.30,0.20,{w1:1.90,h1:1.10,op:0,or:1,z:1})
 ],
 cosmicNullSphere:[
  f('star',0.08,0.30,0.16,0.16,{n:9,from:'hands',pull:1.3,z:3}),
  f('orb',0.16,0.32,0.08,0.08,{w1:0.80,h1:0.80,e:0.55,from:'hands',fol:1,z:3,fo:0.05}),
  f('orb',0.48,0.38,0.85,0.85,{w1:1.05,h1:1.05,e:0.55,x:0.60,y:1.15,go:0.80,trav:1,z:3}),
  f('wisp',0.48,0.38,0.70,1.40,{n:2,x:0.15,y:1.15,jy:0.4,rot:1.55,go:0.78,trav:1,z:2,a:0.85}),
  f('star',0.50,0.34,0.16,0.16,{n:6,x:0.40,y:1.15,jx:0.7,jy:0.8,go:0.76,trav:1,z:2}),
  f('ring',0.86,0.14,0.40,0.40,{w1:2.40,h1:2.40,op:0,from:'target',y:1.10,z:3,end:1}),
  f('star',0.86,0.12,1.90,1.90,{w1:0.40,h1:0.40,from:'target',y:1.10,big:1,z:3,end:1}),
  f('star',0.86,0.14,0.20,0.20,{n:8,from:'target',y:1.10,sp:4.0,ang:0,fan:6.28,z:3,end:1})
 ],
 syncroNova:[
  f('halo',0.10,0.32,2.60,3.20,{w1:0.90,h1:1.70,y:0.95,fol:1,z:1}),
  f('star',0.12,0.30,0.16,0.16,{n:8,y:1.00,pull:1.5,z:3}),
  f('ring',0.42,0.36,0.40,0.30,{w1:4.70,h1:3.20,op:0,or:1,z:1}),
  f('ring',0.42,0.32,0.40,0.40,{w1:4.20,h1:3.40,op:0,y:1.00,z:3,a:0.85}),
  f('halo',0.42,0.30,1.20,2.00,{w1:3.40,h1:3.40,y:1.00,z:1,a:0.80}),
  f('wisp',0.42,0.34,0.60,1.40,{n:6,y:1.00,circ:0.95,out:1,z:2}),
  f('star',0.42,0.36,0.22,0.22,{n:10,y:1.00,sp:3.6,ang:0,fan:6.28,z:3})
 ],
 cosmicSyncroBeam:[
  f('veil',0.06,0.86,1,1,{A:'deep',a:0.42,or:2,z:0,fi:0.14}),
  f('star',0.06,0.22,0.20,0.20,{n:10,from:'hands',pull:2.2,z:3}),
  f('orb',0.10,0.33,0.08,0.08,{w1:1.25,h1:1.25,e:0.55,from:'hands',fol:1,z:3,fo:0.06}),
  f('star',0.22,0.18,0.20,0.20,{n:10,from:'hands',pull:2.4,z:3}),
  f('star',0.40,0.10,3.20,3.20,{w1:0.80,h1:0.80,from:'hands',big:1,z:3}),
  f('beam',0.42,0.48,1,1.90,{h1:2.30,len:1,from:'hands',z:2,fi:0.05,fo:0.18}),
  f('beam',0.42,0.48,1,1.40,{len:1,or:1,x:0.30,z:1,a:0.60,fo:0.18}),
  f('halo',0.42,0.46,1.80,2.60,{w1:2.20,h1:3.00,y:1.00,fol:1,z:1}),
  f('ring',0.50,0.18,0.30,1.40,{w1:0.80,h1:3.00,op:0,x:1.40,y:1.15,z:3,a:0.75}),
  f('ring',0.60,0.18,0.30,1.40,{w1:0.80,h1:3.00,op:0,x:2.40,y:1.15,z:3,a:0.75}),
  f('ring',0.70,0.18,0.30,1.40,{w1:0.80,h1:3.00,op:0,x:3.30,y:1.15,z:3,a:0.75}),
  f('star',0.46,0.34,0.22,0.22,{n:12,x:0.50,y:1.15,jx:0.6,jy:1.8,go:0.82,z:3}),
  f('star',0.84,0.14,2.60,2.60,{w1:0.50,h1:0.50,from:'target',y:1.10,big:1,z:3})
 ],
 syncroBarrage:[
  f('veil',0.10,0.80,1,1,{A:'deep',a:0.40,or:2,z:0,fi:0.12}),
  f('halo',0.08,0.16,1.60,2.60,{w1:0.20,h1:3.20,y:0.95,z:2}),
  f('spark',0,0.09,2.00,0.40,{hit:3,lead:0.04,from:'target',y:1.05,circ:0.70,out:1,big:1,z:3}),
  f('star',0,0.10,1.10,1.10,{hit:3,w1:0.20,h1:0.20,from:'target',y:1.05,circ:0.25,big:1,z:3}),
  f('halo',0,0.13,0.90,1.90,{hit:3,lead:0.05,from:'target',y:1.05,circ:1.15,z:1,a:0.85}),
  f('star',0,0.12,0.16,0.16,{hit:3,n:3,from:'target',y:1.05,sp:3.0,ang:0,fan:6.28,z:3}),
  f('star',0.70,0.13,0.18,0.18,{n:9,from:'hands',pull:1.7,z:3}),
  f('orb',0.70,0.15,0.10,0.10,{w1:0.70,h1:0.70,e:0.4,from:'hands',fol:1,z:3}),
  f('star',0,0.12,3.40,3.40,{hit:2,w1:0.60,h1:0.60,from:'target',y:1.10,big:1,z:3}),
  f('ring',0,0.13,0.40,0.40,{hit:2,w1:3.40,h1:3.40,op:0,from:'target',y:1.10,z:3}),
  f('beam',0,0.10,1,0.90,{hit:2,len:0.8,from:'hands',z:2}),
  f('star',0,0.14,0.24,0.24,{hit:2,n:10,from:'target',y:1.10,sp:5.0,ang:0.4,fan:3.6,z:3})
 ],
 betaSyncroCosmicInexistence:[
  f('veil',0.05,0.90,1,1,{A:'ink',a:0.70,or:2,z:0,fi:0.12}),
  f('halo',0.10,0.80,1.60,2.60,{w1:5.60,h1:4.60,y:1.40,or:3,z:1,a:0.70}),
  f('wisp',0.12,0.30,0.80,2.60,{n:7,y:1.10,jx:5.0,jy:0.5,vy:0.6,z:1}),
  f('ring',0.20,0.24,0.40,0.30,{w1:6.40,h1:3.20,op:0,or:1,z:1}),
  f('star',0.20,0.50,0.20,0.20,{n:10,y:1.30,jx:5.0,jy:2.2,vy:0.25,z:1}),
  f('stain',0.32,0.56,0.20,0.20,{w1:3.60,h1:3.20,from:'target',y:1.25,z:1,fo:0.12}),
  f('stain',0.32,0.56,0.30,0.20,{w1:4.20,h1:2.00,from:'target',or:1,z:1,fo:0.12}),
  f('star',0.36,0.20,0.22,0.22,{n:8,from:'target',y:1.15,pull:2.4,z:3}),
  f('wisp',0.46,0.30,0.80,2.60,{n:6,y:1.10,jx:5.0,jy:0.5,vy:0.6,z:1}),
  f('star',0.54,0.20,0.22,0.22,{n:8,from:'target',y:1.15,pull:2.4,z:3}),
  f('orb',0.60,0.26,0.20,0.20,{w1:1.90,h1:1.90,e:0.9,from:'target',y:1.10,z:3,a:0.70}),
  f('star',0.70,0.18,0.22,0.22,{n:8,from:'target',y:1.15,pull:2.4,z:3}),
  f('star',0.88,0.11,4.00,4.00,{w1:0.10,h1:0.10,from:'target',y:1.10,big:1,z:3})
 ],
 /* ---- ENTIDADE 0: vácuo negro, bocas, luz engolida ---- */
 voidDevour:[
  f('mouth',0.12,0.36,0.48,0.42,{n:5,e:3.6,bite:2,y:1.00,circ:0.50,fol:1,z:3}),
  f('spark',0.18,0.26,0.36,0.05,{n:7,y:1.05,pull:1.7,z:3}),
  f('blade',0.46,0.42,1.50,2.10,{w1:2.00,h1:2.60,op:0,x:0.45,y:1.05,go:0.80,trav:1,z:2}),
  f('mouth',0.46,0.42,0.90,1.10,{w1:1.35,h1:1.65,e:4.2,op:0.35,op1:1,x:0.75,y:1.05,go:0.78,trav:1,z:3}),
  f('stain',0.46,0.42,1.20,0.70,{w1:2.40,h1:1.20,x:0.45,go:0.80,or:1,trav:1,z:1}),
  f('wisp',0.48,0.38,0.80,1.80,{n:4,x:0.10,y:1.05,jy:1.0,rot:1.45,go:0.74,trav:1,z:1})
 ],
 mawRush:[
  f('stain',0.08,0.30,0.40,0.24,{w1:1.90,h1:0.90,fol:1,or:1,z:1}),
  f('wisp',0.14,0.30,0.60,1.60,{n:4,y:0.90,jx:0.5,jy:0.9,rot:1.40,z:1}),
  f('mouth',0,0.24,1.55,1.45,{hit:1,lead:0.14,e:3.8,bite:1,from:'target',y:0.95,circ:0.28,rh:0.7,z:3}),
  f('mouth',0,0.20,0.55,0.48,{hit:1,lead:0.09,n:2,e:3.2,bite:1,from:'target',y:0.95,circ:0.95,z:3}),
  f('stain',0,0.24,0.60,0.30,{hit:1,w1:2.00,h1:0.90,from:'target',or:1,z:1}),
  f('spark',0,0.16,0.34,0.05,{hit:1,n:4,from:'target',y:0.95,sp:3.2,ang:2.4,fan:2.4,g:3,z:3}),
  f('wisp',0.50,0.34,0.70,1.80,{n:4,y:0.80,jx:0.8,jy:0.8,rot:1.50,z:1})
 ],
 cosmicVacuum:[
  f('mouth',0.14,0.72,0.30,0.30,{w1:1.95,h1:1.95,e:4.4,bite:2,from:'chest',fol:1,z:3}),
  f('spark',0.24,0.22,0.60,0.06,{n:8,from:'chest',pull:2.7,z:3}),
  f('ring',0.28,0.22,3.20,3.20,{w1:0.20,h1:0.20,op:0,from:'chest',fol:1,z:2,a:0.80}),
  f('wisp',0.30,0.30,0.50,1.70,{n:4,from:'chest',pull:2.2,z:2}),
  f('spark',0.42,0.22,0.60,0.06,{n:9,from:'chest',pull:2.7,z:3}),
  f('ring',0.50,0.22,3.20,3.20,{w1:0.20,h1:0.20,op:0,from:'chest',fol:1,z:2,a:0.80}),
  f('spark',0.60,0.20,0.60,0.06,{n:9,from:'chest',pull:2.7,z:3}),
  f('stain',0.84,0.16,0.30,0.30,{w1:2.50,h1:2.20,x:0.90,y:1.10,z:3}),
  f('ring',0.84,0.16,0.40,0.40,{w1:3.00,h1:3.00,op:0,x:0.90,y:1.10,z:3}),
  f('spark',0.84,0.16,0.60,0.07,{n:10,x:0.80,y:1.10,sp:5.0,ang:0.2,fan:2.0,g:3,z:3})
 ],
 existenceErasure:[
  f('stain',0.04,0.26,1.70,2.50,{w1:0.06,h1:0.06,y:0.95,z:3}),
  f('stain',0.04,0.28,0.50,0.30,{w1:1.90,h1:0.90,or:1,z:1}),
  f('spark',0.06,0.20,0.40,0.05,{n:6,y:0.95,pull:1.4,z:3}),
  f('stain',0.38,0.24,0.06,0.06,{w1:1.70,h1:2.50,y:0.95,z:1}),
  f('mouth',0.46,0.26,0.85,0.75,{n:5,e:3.6,bite:1,from:'target',y:1.05,circ:0.85,z:3}),
  f('crack',0.52,0.26,2.40,2.40,{e:7,from:'target',y:1.05,z:2}),
  f('stain',0.60,0.24,1.60,1.60,{w1:0.10,h1:0.10,from:'target',y:1.05,z:3}),
  f('ring',0.66,0.20,0.30,0.30,{w1:2.40,h1:2.40,op:0,from:'target',y:1.05,z:2})
 ],
 devourDimension:[
  f('veil',0.05,0.90,1,1,{A:'ink',a:0.72,or:2,z:0,fi:0.12}),
  f('crack',0.10,0.76,5.20,4.00,{e:11,from:'target',y:1.40,z:1,fo:0.15}),
  f('mouth',0.10,0.24,0.60,0.52,{n:4,e:3.6,bite:2,y:1.00,circ:0.55,fol:1,z:3}),
  f('mouth',0,0.16,2.60,2.30,{hit:3,lead:0.10,e:4.2,bite:1,from:'target',y:1.25,circ:0.60,rh:0.8,z:3}),
  f('stain',0,0.14,0.30,0.30,{hit:3,w1:1.50,h1:1.40,from:'target',y:1.10,circ:0.80,z:1}),
  f('spark',0,0.10,0.50,0.06,{hit:3,n:4,from:'target',y:1.10,sp:4.0,ang:0.5,fan:5.0,g:3,z:3}),
  f('mouth',0,0.26,4.80,3.80,{hit:2,lead:0.16,e:5.0,bite:1,from:'target',y:1.60,or:3,z:3}),
  f('ring',0,0.13,3.80,3.80,{hit:2,w1:0.20,h1:0.20,op:0,from:'target',y:1.10,z:3}),
  f('spark',0,0.13,0.70,0.08,{hit:2,n:12,from:'target',y:1.10,sp:5.0,ang:0.8,fan:5.0,g:4,z:3})
 ],
 cosmicMaw:[
  f('veil',0.05,0.90,1,1,{A:'ink',a:0.78,or:2,z:0,fi:0.12}),
  f('stain',0.08,0.80,0.40,0.24,{w1:4.60,h1:2.00,or:1,z:1}),
  f('mouth',0.14,0.80,1.20,0.90,{w1:6.80,h1:4.80,e:5.6,bite:2,y:1.90,or:3,z:1,fo:0.06}),
  f('spark',0.30,0.16,0.90,0.08,{n:10,y:1.80,pull:3.6,z:2}),
  f('ring',0.34,0.18,5.00,4.00,{w1:0.40,h1:0.30,op:0,y:1.80,z:1,a:0.70}),
  f('wisp',0.38,0.20,0.60,2.20,{n:5,y:1.80,pull:3.0,z:1}),
  f('spark',0.46,0.16,0.90,0.08,{n:10,y:1.80,pull:3.6,z:2}),
  f('ring',0.54,0.18,5.00,4.00,{w1:0.40,h1:0.30,op:0,y:1.80,z:1,a:0.70}),
  f('spark',0.62,0.16,0.90,0.08,{n:12,y:1.80,pull:3.6,z:2}),
  f('stain',0.86,0.13,0.40,0.40,{w1:3.80,h1:3.20,from:'target',y:1.20,z:3,a:0.92}),
  f('ring',0.86,0.13,0.50,0.50,{w1:4.60,h1:4.00,op:0,from:'target',y:1.20,z:3}),
  f('spark',0.86,0.13,0.80,0.09,{n:12,from:'target',y:1.20,sp:6.0,ang:0.8,fan:6.0,g:3,z:3})
 ],
 oblivionBody:[
  f('veil',0.04,0.93,1,1,{A:'ink',a:0.90,or:2,z:0,fi:0.14}),
  f('stain',0.06,0.86,0.50,0.30,{w1:6.40,h1:2.60,or:1,z:1}),
  f('halo',0.10,0.82,1.60,2.60,{w1:3.40,h1:4.20,y:1.50,fol:1,z:1}),
  f('mouth',0.18,0.24,0.80,0.70,{n:5,e:3.8,bite:2,y:1.30,circ:0.90,fol:1,z:3}),
  f('spark',0.26,0.18,0.80,0.07,{n:8,y:1.40,pull:3.4,z:2}),
  f('mouth',0.36,0.24,1.10,0.95,{n:5,e:4.2,bite:2,y:1.50,circ:1.40,ph:0.6,z:2}),
  f('stain',0.42,0.46,0.20,0.20,{w1:3.20,h1:3.00,from:'target',y:1.20,z:1}),
  f('spark',0.48,0.18,0.80,0.07,{n:8,from:'target',y:1.10,pull:2.8,z:3}),
  f('mouth',0.56,0.22,1.30,1.15,{n:5,e:4.4,bite:1,from:'target',y:1.20,circ:1.20,ph:1.1,z:3}),
  f('spark',0.66,0.18,0.80,0.07,{n:8,from:'target',y:1.10,pull:2.8,z:3}),
  f('mouth',0.74,0.22,4.40,3.60,{e:5.2,bite:1,from:'target',y:1.60,or:3,z:3}),
  f('stain',0.88,0.10,2.60,2.60,{w1:0.05,h1:0.05,from:'target',y:1.10,z:3})
 ],
 /* ---- Estados comuns, separados por forma ---- */
 dash:{
  base:[f('spark',0,0.90,1.70,0.12,{n:3,x:-0.55,y:0.95,jy:0.9,big:1,z:1}),f('halo',0,1.00,1.20,2.10,{x:-0.20,y:0.95,z:1,a:0.45}),f('spark',0.05,1.20,0.34,0.06,{n:6,x:-0.20,y:0.05,sp:2.4,ang:2.5,fan:0.9,g:7,z:3}),f('spark',0.45,1.20,0.34,0.06,{n:6,x:-0.20,y:0.05,sp:2.4,ang:2.5,fan:0.9,g:7,z:3})],
  beta:[f('halo',0,1.10,1.20,2.20,{w1:1.90,y:0.95,z:1}),f('halo',0.30,1.10,1.20,2.20,{w1:1.90,y:0.95,z:1,a:0.80}),f('halo',0.60,1.10,1.20,2.20,{w1:1.90,y:0.95,z:1,a:0.60}),f('star',0.10,1.60,0.16,0.16,{n:7,y:0.95,jx:0.8,jy:1.5,sp:0.8,ang:2.6,fan:1.4,z:2})],
  entidade0:[f('stain',0,1.40,0.90,0.50,{w1:2.20,h1:0.80,or:1,z:1}),f('wisp',0,1.30,0.60,1.60,{n:4,y:0.70,jy:0.9,rot:1.45,z:1}),f('mouth',0.20,1.40,0.40,0.34,{n:2,e:3.4,bite:1,y:0.70,jx:0.8,jy:0.8,z:3}),f('stain',0.50,1.20,0.70,0.40,{w1:1.90,h1:0.70,or:1,z:1})]
 },
 grab:{
  base:[f('spark',0.18,0.16,0.36,0.06,{n:5,from:'target',y:1.20,sp:2.4,ang:1.2,fan:2.4,g:5,z:3}),f('ring',0.34,0.14,0.12,0.12,{w1:0.70,h1:0.70,from:'target',y:1.62,z:3}),f('ring',0.44,0.14,0.12,0.12,{w1:0.85,h1:0.85,from:'target',y:1.62,z:3}),f('ring',0.54,0.16,0.12,0.12,{w1:1.05,h1:1.05,from:'target',y:1.62,z:3}),f('rune',0.46,0.24,0.12,0.17,{n:4,from:'target',y:1.70,vy:0.6,jx:0.6,z:3}),f('spark',0.76,0.20,0.56,0.08,{n:8,from:'target',y:1.00,sp:4.0,ang:0.5,fan:1.0,g:5,z:3})],
  beta:[f('star',0.20,0.24,0.16,0.16,{n:6,from:'hands',pull:0.9,z:3}),f('orb',0.32,0.34,0.10,0.10,{w1:0.62,h1:0.62,e:0.4,from:'hands',fol:1,z:3}),f('ring',0.74,0.20,0.20,0.20,{w1:1.90,h1:1.90,op:0,from:'target',y:1.10,z:3}),f('star',0.74,0.18,1.40,1.40,{w1:0.20,h1:0.20,from:'target',y:1.10,big:1,z:3})],
  entidade0:[f('mouth',0.18,0.22,0.90,0.80,{e:3.6,bite:1,from:'target',y:1.35,x:-0.15,z:3}),f('mouth',0.36,0.22,0.90,0.80,{e:3.6,bite:1,from:'target',y:0.80,x:0.20,rot:0.7,z:3}),f('mouth',0.54,0.22,1.10,1.00,{e:3.8,bite:1,from:'target',y:1.10,rot:-0.5,z:3}),f('stain',0.76,0.22,0.20,0.20,{w1:1.70,h1:1.60,from:'target',y:1.10,z:3})]
 },
 neutralizacao:{
  base:[f('ring',0,0.55,1.90,2.30,{w1:0.80,h1:1.50,e:6,y:0.95,fol:1,z:3,a:0.85}),f('rune',0,0.80,0.16,0.22,{n:4,y:1.05,jx:0.7,jy:1.0,vy:0.6,z:3}),f('spark',0.10,0.80,0.28,0.05,{n:12,y:1.05,jx:0.6,jy:1.1,sp:2.0,ang:1.57,fan:4.0,g:5,z:3})],
  beta:[f('ring',0,0.55,1.90,2.30,{w1:0.80,h1:1.50,op:0,y:0.95,fol:1,z:3,a:0.85}),f('star',0,0.80,0.18,0.18,{n:5,y:1.05,jx:0.8,jy:1.2,vy:0.7,z:3}),f('spark',0.10,0.80,0.28,0.05,{n:12,y:1.05,jx:0.6,jy:1.1,sp:2.0,ang:1.57,fan:4.0,g:5,z:3})],
  entidade0:[f('spark',0,0.50,0.40,0.05,{n:9,y:1.05,pull:1.4,z:3}),f('ring',0,0.55,2.10,2.40,{w1:0.30,h1:0.30,op:0,y:1.05,fol:1,z:2}),f('mouth',0.10,0.85,0.55,0.48,{n:3,e:3.4,bite:1,y:1.05,circ:0.34,fol:1,z:3})]
 },
 entry:{
  base:[f('spark',0.02,0.28,0.36,0.06,{n:7,x:-0.20,y:0.05,sp:2.6,ang:2.4,fan:0.9,g:7,z:3}),f('spark',0.16,0.28,0.36,0.06,{n:7,x:-0.20,y:0.05,sp:2.6,ang:2.4,fan:0.9,g:7,z:3}),f('spark',0.30,0.28,0.36,0.06,{n:7,x:-0.20,y:0.05,sp:2.6,ang:2.4,fan:0.9,g:7,z:3}),f('ring',0.56,0.24,0.20,0.20,{w1:1.90,h1:1.90,from:'guitar',z:2}),f('ring',0.64,0.24,0.20,0.20,{w1:2.40,h1:2.40,from:'guitar',z:1,a:0.75}),f('rune',0.58,0.36,0.15,0.21,{n:6,from:'guitar',jx:0.8,jy:0.6,vy:0.5,z:3})],
  beta:[f('ring',0.04,0.36,0.30,0.20,{w1:3.40,h1:1.70,op:0,or:1,z:1}),f('wisp',0.06,0.40,0.60,1.90,{n:7,y:0.90,jx:1.6,vy:0.8,z:1}),f('star',0.10,0.60,0.18,0.18,{n:10,y:0.80,jx:1.8,jy:1.4,vy:0.7,z:3}),f('halo',0.40,0.36,1.60,2.50,{w1:2.40,h1:3.20,y:0.95,fol:1,z:1})],
  entidade0:[f('stain',0,0.70,0.10,0.06,{w1:2.80,h1:1.30,or:1,z:1}),f('stain',0.10,0.46,0.10,0.10,{w1:1.90,h1:2.70,y:0.95,z:1}),f('wisp',0.16,0.44,0.60,1.90,{n:6,y:0.80,jx:1.3,vy:0.5,z:1}),f('mouth',0.44,0.50,0.50,0.44,{n:5,e:3.6,bite:2,y:1.00,circ:0.46,fol:1,z:3})]
 },
 victory:{
  base:[f('ring',0.14,0.26,0.14,0.14,{w1:1.00,h1:1.00,from:'guitar',z:2,a:0.75}),f('rune',0.16,0.34,0.13,0.18,{n:3,from:'guitar',jx:0.5,vy:0.4,z:3}),f('ring',0.42,0.26,0.14,0.14,{w1:1.00,h1:1.00,from:'guitar',z:2,a:0.75}),f('rune',0.44,0.34,0.13,0.18,{n:3,from:'guitar',jx:0.5,vy:0.4,z:3}),f('ring',0.70,0.26,0.14,0.14,{w1:1.20,h1:1.20,from:'guitar',z:2,a:0.75})],
  beta:[f('ring',0.08,0.34,0.30,0.20,{w1:2.80,h1:1.40,op:0,or:1,z:1}),f('star',0.12,0.60,0.18,0.18,{n:8,y:0.80,jx:1.6,jy:1.4,vy:0.5,z:3}),f('wisp',0.20,0.40,0.55,1.70,{n:5,y:0.90,jx:1.3,vy:0.7,z:1})],
  entidade0:[f('stain',0.04,0.90,1.20,0.70,{w1:2.60,h1:1.20,or:1,z:1}),f('mouth',0.10,0.80,0.52,0.46,{n:5,e:3.6,op:1,op1:0,y:1.00,circ:0.46,fol:1,z:3}),f('wisp',0.24,0.50,0.55,1.70,{n:5,y:0.80,jx:1.2,vy:0.35,z:1})]
 },
 formSwitch:{
  base:[f('ring',0,0.60,0.30,0.30,{w1:2.60,h1:2.90,y:0.95,z:3}),f('rune',0,0.90,0.16,0.22,{n:7,y:1.00,sp:1.8,ang:1.57,fan:5.0,z:3}),f('spark',0,0.70,0.40,0.06,{n:8,y:1.00,sp:3.0,ang:1.57,fan:5.0,g:5,z:3})],
  beta:[f('halo',0,0.80,0.60,1.60,{w1:2.80,h1:3.30,y:0.95,z:1}),f('ring',0,0.70,0.30,0.20,{w1:3.20,h1:1.60,op:0,or:1,z:1}),f('star',0,1.00,0.20,0.20,{n:12,y:1.00,sp:2.4,ang:1.57,fan:5.6,z:3})],
  entidade0:[f('stain',0,0.80,0.20,0.20,{w1:2.10,h1:2.90,y:0.95,z:3,fo:0.6}),f('stain',0,1.00,0.30,0.20,{w1:2.60,h1:1.20,or:1,z:1}),f('mouth',0.30,1.10,0.52,0.46,{n:4,e:3.6,bite:1,y:1.00,circ:0.46,fol:1,z:3})]
 }
};
/* Básicos: mesmo arco proporcional ao peso, cada forma na sua cara. */
var ARC={
 light:{at:0.28,life:0.50,w:1.60,h:1.35,e:1.15,x:0.35,y:1.10,n:4},
 med:{at:0.32,life:0.52,w:2.30,h:1.55,e:2.50,x:0.10,y:1.10,n:6},
 heavy:{at:0.42,life:0.42,w:2.30,h:-2.60,e:1.50,x:0.25,y:1.15,n:9},
 kick:{at:0.32,life:0.50,w:2.10,h:1.45,e:1.60,x:0.20,y:1.25,n:5},
 low:{at:0.30,life:0.52,w:2.10,h:0.55,e:1.40,x:0.35,y:0.16,n:7},
 air:{at:0.30,life:0.52,w:1.90,h:-1.90,e:1.20,x:0.35,y:0.95,n:6}
};
function basicLayers(form){
 var out={};
 Object.keys(ARC).forEach(function(k){
  var d=ARC[k],L=[f('slash',d.at,d.life,d.w,d.h,{e:d.e,op:form==='base'?1:0,x:d.x,y:d.y,fol:1,z:3})];
  var hitAt=d.at+d.life*0.36,floor=k==='low'||k==='heavy';
  if(form==='base'){
   L.push(f('spark',hitAt,0.46,0.34,0.055,{n:d.n,x:0.85,y:floor?0.08:d.y,sp:2.8,ang:floor?1.1:0.5,fan:1.7,g:6,z:3}));
   if(k==='heavy')L.push(f('crack',0.62,0.38,2.20,1.30,{or:1,x:0.90,e:9,z:1}),f('ring',0.62,0.32,0.30,0.45,{w1:1.90,h1:1.90,x:0.90,y:0.60,z:2}),f('ring',0.66,0.34,0.30,0.20,{w1:2.80,h1:1.50,x:0.90,or:1,z:1}));
   if(k==='kick')L.push(f('ring',hitAt,0.36,0.20,0.40,{w1:0.55,h1:1.40,x:0.95,y:1.25,z:2,a:0.80}));
  }else if(form==='beta'){
   L.push(f('star',hitAt,0.60,0.16,0.16,{n:d.n,x:0.80,y:d.y,jy:0.4,sp:2.0,ang:0.6,fan:2.4,z:3}),f('wisp',d.at,0.60,0.45,1.20,{n:2,x:0.35,y:d.y,rot:1.25,z:1,a:0.85}));
   if(k==='heavy')L.push(f('ring',0.62,0.38,0.30,0.20,{w1:3.00,h1:1.60,op:0,x:0.90,or:1,z:1}),f('halo',0.62,0.36,0.50,0.80,{w1:1.90,h1:1.90,x:0.90,y:0.80,z:1}));
  }else{
   L.push(f('mouth',Math.max(0,hitAt-0.16),0.46,0.45+0.055*d.n,0.42+0.05*d.n,{e:3.6,bite:1,x:0.85,y:Math.max(0.35,d.y),z:3}));
   if(floor)L.push(f('stain',d.at+0.1,0.56,0.40,0.24,{w1:2.10,h1:1.00,x:0.85,or:1,z:1}));
   else L.push(f('wisp',d.at,0.60,0.50,1.30,{n:2,x:0.25,y:d.y,rot:1.30,z:1}));
  }
  out[k]=L;
 });
 return out;
}
LAYERS.basics={base:basicLayers('base'),beta:basicLayers('beta'),entidade0:basicLayers('entidade0')};
SITRIKS_EFFECTS.formSwitch={visual:'troca limpa entre formas: base em corda sônica e runas, Beta em aura cósmica abrindo, Entidade 0 engolida pelo vácuo negro com bocas abrindo'};
Object.keys(LAYERS).forEach(function(k){if(SITRIKS_EFFECTS[k])SITRIKS_EFFECTS[k].layers=LAYERS[k];});
/* Impacto por acerto: o jogo chama a cada hit, inclusive defendido. */
var IMPACT={
 base:[f('ring',0,0.60,0.20,0.20,{w1:1.30,h1:1.30,from:'point',z:3}),f('spark',0,0.70,0.44,0.07,{n:8,from:'point',sp:3.8,ang:0.4,fan:3.0,g:6,z:3}),f('rune',0,0.80,0.15,0.21,{n:2,from:'point',sp:1.4,ang:1.2,fan:2.0,z:3})],
 beta:[f('star',0,0.45,1.30,1.30,{w1:0.20,h1:0.20,from:'point',big:1,z:3}),f('ring',0,0.60,0.20,0.20,{w1:1.30,h1:1.30,op:0,from:'point',z:2}),f('star',0,0.80,0.16,0.16,{n:6,from:'point',sp:3.2,ang:0.4,fan:4.0,z:3})],
 entidade0:[f('mouth',0,0.60,0.95,0.85,{e:3.6,bite:1,from:'point',z:3}),f('stain',0,0.70,0.20,0.20,{w1:1.20,h1:1.10,from:'point',z:2}),f('spark',0,0.60,0.36,0.05,{n:5,from:'point',sp:3.4,ang:0.5,fan:4.0,g:4,z:3})]
};
var BLOCKED={
 base:[f('ring',0,0.45,0.30,0.70,{w1:0.45,h1:1.10,from:'point',z:3,a:0.75}),f('spark',0,0.50,0.26,0.05,{n:4,from:'point',sp:2.2,ang:2.4,fan:1.6,g:6,z:3})],
 beta:[f('ring',0,0.45,0.30,0.70,{w1:0.45,h1:1.10,op:0,from:'point',z:3,a:0.75}),f('star',0,0.50,0.13,0.13,{n:4,from:'point',sp:1.8,ang:2.4,fan:1.6,z:3})],
 entidade0:[f('stain',0,0.50,0.30,0.60,{w1:0.50,h1:0.95,from:'point',z:3,a:0.80}),f('spark',0,0.50,0.24,0.04,{n:3,from:'point',sp:2.0,ang:2.4,fan:1.6,g:5,z:3})]
};
/* Vida constante da forma: Beta e Entidade 0 nunca param de emanar. */
var AMBIENT={
 base:[{every:0.42,L:f('rune',0,0.80,0.11,0.16,{from:'guitar',jx:0.35,jy:0.55,vy:0.30,z:3,a:0.85})},{every:0.65,L:f('spark',0,0.40,0.20,0.04,{from:'guitar',jx:0.3,jy:0.4,sp:1.0,ang:1.57,fan:3.0,g:4,z:3})}],
 beta:[{every:0.10,L:f('wisp',0,0.72,0.40,1.05,{y:0.65,jx:0.95,jy:1.0,vy:0.85,z:1,a:0.85})},{every:0.15,L:f('star',0,1.00,0.12,0.12,{y:0.55,jx:1.30,jy:1.1,vy:0.80,z:1})}],
 entidade0:[{every:0.12,L:f('wisp',0,0.85,0.48,1.15,{y:0.65,jx:1.05,jy:1.0,vy:0.50,z:1})},{every:0.46,L:f('mouth',0,1.10,0.32,0.28,{e:3.4,bite:1,y:0.95,jx:0.50,jy:0.95,fol:1,z:3})}]
};

/* ================= POSE VIVA E CORPO (só visual) ================= */
function smooth(a,b,x){var q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);}
/* Soma respiro, balanço e peso por cima da pose já amostrada.
 * o:{form,t,moving:-1..1,run:0..1,air:-1..1,block:0..1,hurt:0..1,amount}
 * Não ergue os braços: o rosto fica livre na base e na Beta. */
function livePose(out,o){
 o=o||{};var t=o.t||0,m=o.amount===undefined?1:o.amount,mv=o.moving||0,rn=o.run||0,air=o.air||0,bl=o.block||0,hu=o.hurt||0;
 if(o.form==='entidade0'){
  out.hipsY+=m*0.018*Math.sin(t*1.3);out.hipsRoll+=m*(0.07*Math.sin(t*0.9)+0.02*Math.sin(t*3.7));
  out.spinePitch+=m*(0.16+0.06*Math.sin(t*1.1+0.8));out.spineYaw+=m*0.09*Math.sin(t*0.7);
  out.headPitch+=m*(-0.14+0.05*Math.sin(t*1.9));
  out.armPL+=m*(-0.26+0.10*Math.sin(t*1.2));out.armPR+=m*(-0.14+0.12*Math.sin(t*0.8+2));
  out.abdL+=m*(-0.20+0.07*Math.sin(t*1.5));out.abdR+=m*(-0.10+0.09*Math.sin(t*1.1+1));
 }else{
  var beat=Math.sin(t*4.2),br=Math.sin(t*2.1);
  out.hipsY+=m*(0.010*br-0.010*Math.abs(beat));out.hipsRoll+=m*0.030*Math.sin(t*2.1+0.6);
  out.spinePitch+=m*0.022*br;out.spineYaw+=m*0.045*Math.sin(t*2.1);
  out.headPitch+=m*(0.030*beat+0.010*br);
  out.armPL+=m*0.030*Math.sin(t*2.1+0.9);out.armPR+=m*0.026*Math.sin(t*2.1+1.6);
  out.foreL+=m*0.020*br;out.foreR+=m*0.024*beat;
  out.kneeL+=m*0.026*Math.abs(beat);out.kneeR+=m*0.022*Math.abs(beat);
 }
 if(mv||rn){out.spinePitch+=0.10*mv+0.16*rn;out.hipsPitch+=0.05*mv+0.08*rn;out.headPitch-=0.05*mv+0.10*rn;}
 if(air){out.spinePitch+=-0.08*air;out.kneeL+=0.22*Math.abs(air);out.kneeR+=0.30*Math.abs(air);}
 if(bl){out.hipsY-=0.05*bl;out.spinePitch+=0.08*bl;out.kneeL+=0.12*bl;out.kneeR+=0.12*bl;}
 if(hu){out.spinePitch-=0.34*hu;out.headPitch-=0.26*hu;out.spineYaw+=0.18*hu;out.hipsY-=0.04*hu;}
 return out;
}
/* yaw soma no giro do grupo visual, sx/sy/sz na escala, hide 0..1
 * some com o corpo no borrão ou no vácuo. A hitbox não muda. Na base
 * hide é sempre 0: guitarra e corpo nunca somem. */
function bodyVisual(form,id,u,t,out){
 out=out||{};out.sx=1;out.sy=1;out.sz=1;out.hide=0;out.yaw=0;u=u||0;t=t||0;
 if(form==='entidade0'){
  out.sx=1+0.030*Math.sin(t*1.7)+0.014*Math.sin(t*4.3);
  out.sy=1+0.024*Math.sin(t*1.3+1.0);out.sz=1+0.030*Math.sin(t*1.1+2.0);
  if(id==='existenceErasure')out.hide=smooth(0.10,0.18,u)*(1-smooth(0.42,0.50,u));
  if(id==='mawRush'){var q=smooth(0.18,0.34,u)*(1-smooth(0.84,0.96,u));out.sx+=0.20*q;out.sy-=0.12*q;}
  if(id==='oblivionBody'){var g=smooth(0.12,0.62,u)*(1-smooth(0.92,1,u));out.sx+=0.26*g;out.sy+=0.36*g;out.sz+=0.18*g;}
 }else if(form==='beta'){
  if(id==='syncroRush')out.hide=smooth(0.18,0.26,u)*(1-smooth(0.80,0.88,u))*(0.55+0.45*Math.abs(Math.cos((u-0.28)/0.60*9.4248)));
  if(id==='syncroBarrage')out.hide=smooth(0.12,0.22,u)*(1-smooth(0.70,0.78,u));
 }
 var turns=0;
 if(id==='med')turns=smooth(0.24,0.74,u);
 else if(id==='axeSolo')turns=3*Math.max(0,Math.min(1,(u-0.24)/0.50));
 if(turns>0){var y=-(turns%1)*6.283185;out.yaw=y<-3.141593?y+6.283185:y;}
 return out;
}

/* ================= MOTOR DE EFEITOS: 1 DRAW CALL ================= */
function rgb(h){return[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255];}
/* edge = contorno/energia, hot = miolo. Na Entidade 0 o contorno é
 * cinza frio de luz engolida: legível no escuro, sem borda branca. */
var PAL={
 base:{edge:rgb(FORMS.base.color),hot:rgb(FORMS.base.colorCore),light:rgb(FORMS.base.colorLight),deep:rgb(FORMS.base.colorDeep),ink:rgb(0x00030c),glow:0.40},
 beta:{edge:rgb(FORMS.beta.color),hot:rgb(FORMS.beta.colorLight),light:rgb(FORMS.beta.colorLight),deep:rgb(0x001a52),ink:rgb(0x000a20),glow:0.45},
 entidade0:{edge:rgb(0x545b6c),hot:rgb(0xd2d5dd),light:rgb(FORMS.entidade0.colorLight),deep:rgb(FORMS.entidade0.color),ink:rgb(FORMS.entidade0.colorDeep),glow:0.06}
};
var SHAPE={spark:0,ring:1,blade:2,wisp:3,orb:4,mouth:5,eye:6,slash:7,beam:8,stain:9,crack:10,star:11,veil:12,rune:13,halo:14};
var EDEF={ring:9,mouth:3.6,slash:1.2,crack:7};
var BIAS=[-1.4,-0.9,0,0.55];
var VERT=[
'attribute vec4 aPos;attribute vec3 aSize;attribute vec4 aColA;attribute vec4 aColB;attribute vec4 aPar;attribute vec3 aMis;',
'varying vec2 vUv;varying vec4 vA;varying vec4 vB;varying vec4 vP;varying vec2 vM;',
'void main(){',
' vUv=position.xy*2.0;vA=aColA;vB=aColB;vP=aPar;vM=aMis.yz;',
' float c=cos(aPos.w);float s=sin(aPos.w);vec2 q=position.xy*aSize.xy;q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);',
' if(aSize.z<0.5){vec4 m=modelViewMatrix*vec4(aPos.xyz,1.0);m.x+=q.x*(modelViewMatrix[0][0]<0.0?-1.0:1.0);m.y+=q.y;m.z+=aMis.x;gl_Position=projectionMatrix*m;}',
' else if(aSize.z<1.5){gl_Position=projectionMatrix*modelViewMatrix*vec4(aPos.x+q.x,aPos.y,aPos.z+q.y,1.0);}',
' else if(aSize.z<2.5){vec4 m=modelViewMatrix*vec4(aPos.xyz,1.0);m.z+=aMis.x;vec4 g=projectionMatrix*m;vP.y=g.y/g.w;gl_Position=vec4(position.xy*2.0*g.w,g.z,g.w);}',
/* inteiro na tela: encolhe e empurra pra dentro, nunca corta */
' else{vec4 m=modelViewMatrix*vec4(aPos.xyz,1.0);m.z+=aMis.x;vec4 g=projectionMatrix*m;',
'  vec2 h=abs(aSize.xy)*0.5*vec2(projectionMatrix[0][0],projectionMatrix[1][1])/g.w;h*=min(1.0,0.92/max(h.x,h.y));',
'  vec2 o=clamp(g.xy/g.w,h-0.96,0.96-h);gl_Position=vec4((o+position.xy*2.0*h)*g.w,g.z,g.w);}',
'}'].join('\n');
var FRAG=[
'uniform float uTime;uniform float uGlow;',
'varying vec2 vUv;varying vec4 vA;varying vec4 vB;varying vec4 vP;varying vec2 vM;',
'float S(float a,float b,float x){float q=clamp((x-a)/(b-a),0.0,1.0);return q*q*(3.0-2.0*q);}',
'void main(){',
' vec2 p=vUv;float s=vM.x;float ik=vM.y;float k=vP.x;float o=vP.y;float e=vP.w;float t=uTime+vP.z;',
' float r=length(p);float g=atan(p.y,p.x+0.0001);float a=0.0;float c=0.0;float n=0.0;',
' if(s<0.5){float w=max(1.0-abs(p.x),0.001);float d=abs(p.y)/w;a=S(1.0,0.35,d)*S(0.0,0.25,w);c=S(0.55,0.0,d);}',
' else if(s<1.5){float v=sin(g*e+t*18.0)*0.045*o;float w=0.05+0.10*(1.0-k);float d=abs(r-0.78-v);a=S(w,w*0.25,d);c=S(w*0.5,0.0,d);a=max(a,0.55*S(w*0.6,0.0,abs(r-0.56+v)));n=ik*S(w*0.6,w*0.2,d);}',
' else if(s<2.5){float d1=1.0-length(p-vec2(-0.25,0.0));float d2=length(p-vec2(-0.80,0.0))-1.12;float b=min(d1,d2);',
'  a=S(0.0,0.05,b)*(1.0-0.35*o*(0.5+0.5*sin(d2*55.0-t*26.0)));c=S(0.24,0.0,d1);n=ik*S(0.05,0.15,b);',
'  float q=step(d2,0.0)*S(-0.95,0.30,p.x)*S(0.92,0.35,abs(p.y));a=max(a,q*0.42*S(0.1,0.9,0.5+0.5*sin(p.y*30.0+sin(t*8.0+p.x*4.0)*1.6)));}',
' else if(s<3.5){float h=(p.y+1.0)*0.5;float x=abs(p.x+0.26*h*sin(p.y*3.2-t*5.0)+0.10*h*sin(p.y*7.0-t*8.0));float w=0.55*(1.0-h)+0.05;',
'  a=S(w,w*0.3,x)*S(0.0,0.2,h)*S(1.0,0.45,h);c=S(w*0.45,0.0,x)*(1.0-h)*0.8;n=ik*S(w*0.75,w*0.35,x);}',
' else if(s<4.5){float d=0.76-r;float q=0.5+0.5*sin(g*3.0+r*10.0-t*7.0);a=max(S(0.0,0.04,d),0.40*S(1.0,0.76,r));c=max(S(0.16,0.0,abs(d)),q*0.35*step(0.0,d));n=S(0.14,0.36,d)*(1.0-q*0.45)*max(e,ik);}',
' else if(s<5.5){float v=max(1.0-p.x*p.x/0.88,0.0);float h=(0.03+0.74*o)*v;float d=h-abs(p.y+0.07*sin(p.x*3.0+vP.z));',
'  float f=p.x*e+vP.z;float q=1.0-abs(fract(f)-0.5)*2.0;float l=h*(0.55+0.22*sin(floor(f)*2.7));float u=S(0.0,0.03,l*q-d)*step(0.0,d);',
'  a=S(-0.14,-0.04,d)*S(0.0,0.14,v);c=u;n=S(-0.03,0.03,d)*(1.0-u)*(1.0-0.30*S(0.6,1.0,sin(r*16.0+t*5.0)));}',
' else if(s<6.5){float v=max(1.0-p.x*p.x,0.0);float d=(0.02+0.60*o)*v-abs(p.y);float i=S(0.0,0.05,d);a=max(i,0.30*S(1.0,0.3,r)*o);c=i*mix(1.0,S(0.42,0.28,r),e);n=e*i*S(0.09,0.04,abs(p.x))*S(0.42,0.30,abs(p.y));}',
' else if(s<7.5){float z=(g+e)/(2.0*e);float hd=k*1.25;float q=step(0.0,z)*step(z,1.0)*S(hd-0.80,hd,z)*S(hd+0.05,hd,z);float w=0.22*q+0.001;float d=abs(r-0.74);',
'  a=S(w,w*0.35,d)*q*(1.0-0.30*o*(0.5+0.5*sin(r*75.0-t*20.0)));c=S(w*0.45,0.0,d)*q;n=ik*S(w*0.75,w*0.4,d);}',
' else if(s<8.5){float w=(0.60+0.06*sin(p.x*9.0-t*24.0)+0.04*sin(p.x*21.0-t*37.0))*sqrt(clamp((1.0-p.x)*5.0,0.0,1.0));float d=w-abs(p.y);',
'  a=max(S(0.0,0.08,d),0.35*S(1.0,0.5,abs(p.y))*S(1.0,0.8,p.x))*S(-1.0,-0.94,p.x);c=max(S(0.18,0.50,d)*0.65,S(0.07,0.0,abs(p.y-0.42*sin(p.x*7.0-t*15.0))));n=ik*S(0.06,0.2,d);}',
' else if(s<9.5){float d=0.76*o-(r+0.10*sin(g*3.0+vP.z+t*0.9)+0.06*sin(g*7.0-t*1.6)+0.03*sin(g*13.0+t*2.3));float l=S(0.10,0.0,abs(sin(g*4.0+r*9.0-t*2.0)))*S(0.42,0.08,d);',
'  a=max(S(0.0,0.03,d),0.35*S(-0.05,0.0,d));c=max(S(0.07,0.0,abs(d)),l*0.6);n=S(0.03,0.12,d)*(1.0-l*0.55);}',
' else if(s<10.5){float q=abs(fract(g/6.283185*e+vP.z+0.07*sin(r*15.0))-0.5)*r;float l=S(0.05*(1.0-r)+0.004,0.0,q)*step(r,k*1.6)*S(1.0,0.4,r)*S(0.02,0.12,r);',
'  a=max(l,S(0.10*(1.0-k)+0.02,0.0,abs(r-k*0.88))*(0.9-0.5*k));c=a*0.6;n=ik*S(0.4,0.9,a);}',
' else if(s<11.5){a=S(0.05,0.0,abs(p.x*p.y))*S(1.0,0.15,r);c=S(0.4,0.0,r);}',
' else if(s<12.5){a=S(vP.y-0.03,vP.y+0.55,p.y)*min(1.0,0.82+0.18*r);}',
' else if(s<13.5){vec2 q=abs(p);float d=min(q.x,abs(q.x*0.9+p.y*0.7-0.28));a=S(0.16,0.07,d)*S(0.92,0.80,max(q.x*1.5,q.y));c=S(0.08,0.0,d);}',
' else{float d=length(vec2(p.x,max(abs(p.y)-0.42,0.0)*1.7))+0.09*sin(p.y*6.0-t*3.4+sin(p.x*5.0)*1.2)+0.05*sin(p.y*13.0-t*6.1);',
'  a=S(0.98,0.60,d)*S(1.0,0.82,max(abs(p.x),abs(p.y)))*mix(S(0.20,0.72,d),1.0,ik);c=S(0.10,0.0,abs(d-0.74))*0.55;n=ik*S(0.84,0.70,d);}',
' a*=vA.a;if(a<0.004)discard;',
' vec3 col=mix(vA.rgb,vB.rgb,clamp(c,0.0,1.0))*(1.0-n);float gl=clamp(vB.a*uGlow,0.0,1.0)*(1.0-n);',
' gl_FragColor=vec4(col*a,a*(1.0-gl));',
'}'].join('\n');

function findMove(id){
 var fk,i;
 for(fk in SITRIKS_SPECIALS)if(SITRIKS_SPECIALS[fk][id])return{mv:SITRIKS_SPECIALS[fk][id],form:fk};
 for(fk in SITRIKS_ULTIMATES)for(i=0;i<SITRIKS_ULTIMATES[fk].length;i++)if(SITRIKS_ULTIMATES[fk][i].id===id)return{mv:SITRIKS_ULTIMATES[fk][i],form:fk};
 if(SITRIKS_BASICS[id])return{mv:SITRIKS_BASICS[id],form:null};
 return null;
}
var TIMELINES={};
function timeline(id,form,mv){
 var key=form+'|'+id;if(TIMELINES[key])return TIMELINES[key];
 var src=null,E=SITRIKS_EFFECTS[id];
 if(SITRIKS_BASICS[id])src=LAYERS.basics[form][id];
 else if(E&&E.layers)src=Array.isArray(E.layers)?E.layers:E.layers[form];
 var ev=[],ht=visualHitTimes(mv);
 if(Array.isArray(src))src.forEach(function(L){
  if(!L.hit){ev.push({at:L.at,L:L,i:0});return;}
  ht.forEach(function(h,i){var last=i===ht.length-1;if((L.hit===2&&!last)||(L.hit===3&&last))return;ev.push({at:Math.max(0,h-(L.lead||0)),L:L,i:i});});
 });
 ev.sort(function(a,b){return a.at-b.at;});
 TIMELINES[key]=ev;return ev;
}

function createSitriksFX(THREE,parent,opts){
 opts=opts||{};
 var ground=opts.groundY||0,POOL=opts.maxSprites||SITRIKS_VISUAL.maxSprites,PERS=5,MAX=POOL+PERS;
 var geo=new THREE.InstancedBufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-0.5,-0.5,0,0.5,-0.5,0,0.5,0.5,0,-0.5,0.5,0]),3));
 geo.setIndex([0,1,2,0,2,3]);
 var attrs=[];
 function attr(name,n){var at=new THREE.InstancedBufferAttribute(new Float32Array(MAX*n),n);if(at.setUsage)at.setUsage(THREE.DynamicDrawUsage);geo.setAttribute(name,at);attrs.push(at);return at.array;}
 var bPos=attr('aPos',4),bSize=attr('aSize',3),bA=attr('aColA',4),bB=attr('aColB',4),bPar=attr('aPar',4),bMis=attr('aMis',3);
 geo.instanceCount=0;
 var mat=new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uGlow:{value:1}},vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,
  blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
 mat.toneMapped=false;
 var mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=opts.renderOrder||20;mesh.visible=false;mesh.name='sitriksFX';
 parent.add(mesh);

 function sprite(){return{on:false,low:false,s:0,ly:2,or:0,x:0,y:0,z:0,vx:0,vy:0,g:0,rot:0,velRot:false,w0:0,h0:0,w1:0,h1:0,cw:0,ch:0,co:1,op0:1,op1:1,bite:0,e:0,ink:0,A:PAL.base.edge,B:PAL.base.hot,a:1,al:0,glow:0.4,seed:0,age:0,life:1,k:0,fi:0.08,fo:0.35,fol:null,ox:0,oy:0,len:0,dir:1,bx:0,trav:false};}
 var pool=[],pers=[],plays=[],i;
 for(i=0;i<POOL;i++)pool.push(sprite());
 for(i=0;i<PERS;i++)pers.push(sprite());
 for(i=0;i<6;i++)plays.push({on:false,id:'',t:0,cur:0,ev:null,form:'base',dur:1,reach:1.4,dir:1,sc:1,mul:1});
 var H={x:0,y:0,z:0,F:1,form:'base',foe:false,foeX:0,foeY:0},O={x:0,y:0,z:0},PT={x:0,y:0,z:0};
 var ambCtx={form:'base',dur:1,reach:1.4,dir:1,sc:1,mul:1},hitCtx={form:'base',dur:0.42,reach:1.4,dir:1,sc:1,mul:1};
 var ambT=[0,0],time=0,curReach=1.4,cursor=0,started=false,seed=7919;
 /* sorteio próprio: não mexe no Math.random do jogo */
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}

 function anchor(name,out){return!!(opts.getAnchor&&opts.getAnchor(name,out));}
 function origin(name,out){
  out.x=H.x;out.y=H.y;out.z=H.z;
  if(name==='self')return;
  if(name==='point'){out.x=PT.x;out.y=PT.y;out.z=PT.z;return;}
  if(name==='target'){
   if(H.foe){out.x+=Math.max(-curReach,Math.min(curReach,H.foeX-H.x));out.y=H.foeY;}
   else out.x+=H.F*curReach*0.8;
   return;
  }
  if(name==='guitar'&&H.form!=='base')name='hands';
  if(anchor(name,out))return;
  if(name==='guitar'){out.x=H.x+H.F*0.45;out.y=H.y+0.95;out.z=H.z;}
  else if(name==='hands'){out.x=H.x+H.F*0.60;out.y=H.y+1.20;out.z=H.z;}
  else{out.x=H.x+H.F*0.12;out.y=H.y+1.15;out.z=H.z;}
 }
 function take(low){
  var n,q,best=null,bk=-1;
  for(n=0;n<POOL;n++){cursor=(cursor+1)%POOL;q=pool[cursor];if(!q.on)return q;}
  if(low)return null;
  for(n=0;n<POOL;n++){q=pool[n];if(q.low&&q.k>bk){bk=q.k;best=q;}}
  return best;
 }
 function fire(L,C,hi){
  var low=!L.big&&(L.s==='spark'||L.s==='star'||L.s==='rune'||L.s==='wisp');
  var n=L.n||1;if(n>1&&low)n=Math.max(1,Math.round(n*SITRIKS_VISUAL.density));
  var P=PAL[C.form],F=H.F*(C.dir||1),life=Math.max(0.05,L.life*C.dur),from=L.from||'self',sc=C.sc||1;
  curReach=C.reach;
  for(var j=0;j<n;j++){
   var q=take(low);if(!q)return;
   origin(from,O);
   var ox=(L.x||0)*F+(rnd()-0.5)*(L.jx||0),oy=(L.y||0)+(rnd()-0.5)*(L.jy||0),rot=(L.rot||0)+(L.rh||0)*hi,vx=0,vy=L.vy||0,flip=F,ang,v,vz=low?0.7+0.6*rnd():1;
   if(L.circ){ang=hi*2.4+j/n*6.283185+(L.ph||0);ox+=Math.cos(ang)*L.circ;oy+=Math.sin(ang)*L.circ*0.75;if(L.out){rot=L.s==='wisp'?ang-1.5708:ang;flip=1;}}
   if(L.pull){ang=rnd()*6.283185;v=L.pull*(0.7+0.3*rnd());ox+=Math.cos(ang)*v;oy+=Math.sin(ang)*v*0.8;vx-=Math.cos(ang)*v/life;vy-=Math.sin(ang)*v*0.8/life;}
   if(L.sp){ang=(L.ang||0)+(rnd()-0.5)*(L.fan||0);v=L.sp*(0.6+0.7*rnd());vx+=F*Math.cos(ang)*v;vy+=Math.sin(ang)*v;}
   if(L.go)vx+=F*L.go*C.reach/life;
   q.on=true;q.low=low;q.s=SHAPE[L.s];q.ly=L.z===undefined?2:L.z;q.or=L.or||0;
   q.x=O.x+ox;q.y=O.y+oy;q.z=O.z;q.ox=ox;q.oy=oy;q.vx=vx;q.vy=vy;q.g=L.g||0;
   if(q.or===1){q.y=ground+0.02;q.vy=0;q.g=0;q.oy=0;}
   if(q.or===2)q.y=ground;
   q.fol=L.fol?from:null;
   q.velRot=(L.s==='spark'||(L.s==='wisp'&&!!L.pull))&&!!(L.sp||L.pull);
   if(q.velRot)flip=1;
   q.rot=rot*(flip<0?-1:1);
   q.w0=L.w*vz*sc*flip;q.h0=L.h*vz*sc;
   q.w1=(L.w1===undefined?L.w:L.w1)*vz*sc*flip;q.h1=(L.h1===undefined?L.h:L.h1)*vz*sc;
   q.bite=L.bite||0;q.op0=L.op===undefined?1:L.op;q.op1=L.op1===undefined?(q.bite?1:q.op0):L.op1;
   q.e=L.e===undefined?(EDEF[L.s]||0):L.e;
   q.ink=L.ink===undefined?(C.form==='entidade0'?1:0):L.ink;
   q.A=P[L.A||'edge'];q.B=P[L.B||'hot'];
   q.a=(L.a===undefined?1:L.a)*(C.mul===undefined?1:C.mul)*(L.s==='veil'?SITRIKS_VISUAL.veil:1);
   q.glow=L.s==='veil'?0:P.glow;q.seed=rnd()*6;q.age=0;q.k=0;q.life=life*(low?0.8+0.35*rnd():1);
   q.fi=L.fi===undefined?0.08:L.fi;q.fo=L.fo===undefined?0.35:L.fo;
   q.len=L.len?L.len*C.reach:0;q.dir=F;q.bx=q.x;q.trav=!!L.trav;
  }
 }
 function openness(q,k){
  if(q.bite===1)return k<0.5?q.op1*smooth(0,0.5,k):q.op1*(1-smooth(0.5,0.66,k));
  if(q.bite===2)return k<0.34?q.op1*smooth(0,0.34,k):k<0.84?q.op1*(0.92+0.08*Math.sin(q.age*9)):q.op1*0.92*(1-smooth(0.84,0.92,k));
  return q.op0+(q.op1-q.op0)*k;
 }
 function step(q,dt){
  q.age+=dt;if(q.age>=q.life){q.on=false;return;}
  var k=q.k=q.age/q.life,z=1-(1-k)*(1-k);
  if(q.fol){origin(q.fol,O);q.ox+=q.vx*dt;q.oy+=q.vy*dt;q.x=O.x+q.ox;if(q.or!==1)q.y=O.y+q.oy;q.z=O.z;}
  else{
   q.vy-=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
   if(q.g&&q.y<ground+0.03){q.y=ground+0.03;q.vy*=-0.35;q.vx*=0.7;}
  }
  if(q.velRot)q.rot=Math.atan2(q.vy,q.vx)+(q.s===SHAPE.wisp?-1.5708:0);
  q.cw=q.w0+(q.w1-q.w0)*z;q.ch=q.h0+(q.h1-q.h0)*z;
  if(q.len){var ln=q.len*(0.08+0.92*smooth(0,0.22,k)),b=q.bx;if(q.fol)b=q.x;q.x=b+q.dir*ln*0.5;q.cw=ln*q.dir;}
  q.co=openness(q,k);
  q.al=q.a*Math.min(1,k/Math.max(0.001,q.fi))*Math.min(1,(1-k)/Math.max(0.001,q.fo));
 }
 function put(q,n){
  var a=n*4,b=n*3;
  bPos[a]=q.x;bPos[a+1]=q.y;bPos[a+2]=q.z;bPos[a+3]=q.rot;
  bSize[b]=q.cw;bSize[b+1]=q.ch;bSize[b+2]=q.or;
  bA[a]=q.A[0];bA[a+1]=q.A[1];bA[a+2]=q.A[2];bA[a+3]=q.al;
  bB[a]=q.B[0];bB[a+1]=q.B[1];bB[a+2]=q.B[2];bB[a+3]=q.glow;
  bPar[a]=q.k;bPar[a+1]=q.co;bPar[a+2]=q.seed;bPar[a+3]=q.e;
  bMis[b]=BIAS[q.ly];bMis[b+1]=q.s;bMis[b+2]=q.ink;
 }
 function playing(id){for(var n=0;n<plays.length;n++)if(plays[n].on&&plays[n].id===id)return plays[n];return null;}
 function hold(q,shape,ly,or,x,y,z,w,h,A,B,al,glow,open,e,ink){
  q.on=al>0.004;q.s=SHAPE[shape];q.ly=ly;q.or=or;q.x=x;q.y=y;q.z=z;q.rot=0;q.cw=w;q.ch=h;q.A=A;q.B=B;q.al=al;q.glow=glow;q.co=open;q.e=e;q.ink=ink;q.k=0.5;q.seed=1.7;
 }
 /* Contorno, sombra colorida e olhos: presença constante da forma */
 function presence(){
  var P=PAL[H.form],au=SITRIKS_VISUAL.aura,br=1+0.035*Math.sin(time*2.1);
  var ha=H.form==='base'?0.30:H.form==='beta'?0.82:Math.min(1,0.92*SITRIKS_VISUAL.voidRim);
  var hw=H.form==='base'?1.45:H.form==='beta'?1.80:1.90,hh=H.form==='base'?2.35:H.form==='beta'?2.65:2.60;
  hold(pers[0],'halo',1,0,H.x,H.y+0.98,H.z,hw*br,hh*br,P.edge,P.hot,Math.min(1,ha*au),P.glow,1,0,H.form==='entidade0'?1:0);
  var up=Math.max(0,H.y-ground);
  hold(pers[1],'halo',1,1,H.x,ground+0.015,H.z,1.35,0.70,H.form==='entidade0'?P.edge:P.deep,P.edge,0.55*Math.max(0,1-up*0.45),0,1,0,1);
  pers[2].on=pers[3].on=pers[4].on=false;
  if(H.form==='base'&&anchor('headstock',O)){
   var awake=playing('oliversBite')||playing('oliverUnleashed')?1:0,bk=Math.sin(time*0.9)>0.985?0.1:1;
   hold(pers[2],'eye',3,0,O.x,O.y,O.z,0.17+0.09*awake,0.13+0.08*awake,P.edge,P.hot,1,P.glow,awake?1:bk*(0.78+0.10*Math.sin(time*1.7)),1,0);
  }else if(H.form==='entidade0'){
   var big=playing('oblivionBody')?1.6:1,L=PAL.entidade0.light;
   if(anchor('eyeL',O))hold(pers[3],'eye',3,0,O.x,O.y,O.z,0.10*big,0.09*big,L,L,1,0.10,0.9,0,0);
   if(anchor('eyeR',O))hold(pers[4],'eye',3,0,O.x,O.y,O.z,0.10*big,0.09*big,L,L,1,0.10,0.9,0,0);
  }
 }
 var fx={mesh:mesh,
  /* Toca um efeito aprovado pelo id do golpe ou do estado. */
  play:function(id,c){
   c=c||{};var m=findMove(id),mv=m&&m.mv,form=c.form||(m&&m.form)||H.form,n,pl=null;
   for(n=0;n<plays.length;n++)if(!plays[n].on){pl=plays[n];break;}
   if(!pl){pl=plays[0];for(n=1;n<plays.length;n++)if(plays[n].t/plays[n].dur>pl.t/pl.dur)pl=plays[n];}
   var dur=c.dur;
   if(!dur)dur=mv?(mv.cineDur||mv.dur):id==='dash'?SITRIKS_MOVEMENT.dash.duration:id==='grab'?SITRIKS_MOVEMENT.grab.dur:(id==='formSwitch'||id==='neutralizacao')?0.55:1.6;
   pl.on=true;pl.id=id;pl.t=0;pl.cur=0;pl.form=form;pl.dur=dur;pl.reach=c.reach||(mv&&mv.reach)||1.4;pl.dir=c.dir||1;pl.sc=1;pl.mul=1;
   pl.ev=timeline(id,form,mv);
   return pl;
  },
  /* Um por acerto: cada giro, mordida ou passagem tem seu impacto. */
  hit:function(c){
   c=c||{};var set=(c.blocked?BLOCKED:IMPACT)[H.form],n,q;
   curReach=1.4;origin('target',O);
   PT.x=c.x===undefined?O.x:c.x;PT.y=c.y===undefined?O.y+1.05:c.y;PT.z=c.z===undefined?H.z:c.z;
   hitCtx.form=H.form;hitCtx.sc=0.70+0.45*(c.power===undefined?0.8:c.power);
   for(n=0;n<set.length;n++)fire(set[n],hitCtx,c.index||0);
   if(c.consume){
    for(n=0;n<POOL;n++){q=pool[n];if(q.on&&q.trav){q.life=Math.min(q.life,q.age+0.10);q.vx=0;}}
    for(n=0;n<plays.length;n++)if(plays[n].on){var pl=plays[n];while(pl.cur<pl.ev.length){var ev=pl.ev[pl.cur++];if(ev.L.end)fire(ev.L,pl,ev.i);}}
   }
  },
  neutralize:function(){fx.play('neutralizacao');},
  /* Golpe interrompido: não solta mais nada e o que há some rápido. */
  cancel:function(){
   var n;for(n=0;n<plays.length;n++)plays[n].on=false;
   for(n=0;n<POOL;n++)if(pool[n].on)pool[n].life=Math.min(pool[n].life,pool[n].age+0.12);
  },
  /* Entre lutas: zera tudo, nada vaza pra próxima. */
  reset:function(){
   var n;for(n=0;n<plays.length;n++)plays[n].on=false;
   for(n=0;n<POOL;n++)pool[n].on=false;for(n=0;n<PERS;n++)pers[n].on=false;
   ambT[0]=ambT[1]=0;time=0;started=false;geo.instanceCount=0;mesh.visible=false;
  },
  dispose:function(){fx.reset();if(mesh.parent)mesh.parent.remove(mesh);geo.dispose();mat.dispose();},
  update:function(dt,host){
   var n,q,pl,ly,count=0;
   dt=Math.max(0,Math.min(0.05,dt||0));
   if(host){
    H.x=host.x||0;H.y=host.y===undefined?ground:host.y;H.z=host.z||0;H.F=host.facing<0?-1:1;
    H.foe=host.foeX!==undefined&&host.foeX!==null;if(H.foe){H.foeX=host.foeX;H.foeY=host.foeY===undefined?ground:host.foeY;}
    var nf=FORMS[host.form]?host.form:H.form;
    if(nf!==H.form){H.form=nf;ambT[0]=ambT[1]=0;if(started){fx.cancel();fx.play('formSwitch');}}
    started=true;
    if(host.visible===false){mesh.visible=false;return;}
   }
   time+=dt;if(time>628.3185)time-=628.3185;
   mat.uniforms.uTime.value=time;mat.uniforms.uGlow.value=SITRIKS_VISUAL.glow;
   for(n=0;n<plays.length;n++){
    pl=plays[n];if(!pl.on)continue;pl.t+=dt;
    while(pl.cur<pl.ev.length&&pl.ev[pl.cur].at*pl.dur<=pl.t){var ev=pl.ev[pl.cur++];fire(ev.L,pl,ev.i);}
    if(pl.t>=pl.dur)pl.on=false;
   }
   var am=AMBIENT[H.form];ambCtx.form=H.form;ambCtx.mul=Math.min(1,SITRIKS_VISUAL.aura);
   for(n=0;n<am.length;n++){ambT[n]-=dt;if(ambT[n]<=0){ambT[n]=am[n].every/Math.max(0.4,SITRIKS_VISUAL.density);fire(am[n].L,ambCtx,0);}}
   for(n=0;n<POOL;n++)if(pool[n].on)step(pool[n],dt);
   presence();
   for(ly=0;ly<4;ly++){
    for(n=0;n<PERS;n++){q=pers[n];if(q.on&&q.ly===ly)put(q,count++);}
    for(n=0;n<POOL;n++){q=pool[n];if(q.on&&q.ly===ly&&q.al>0.004)put(q,count++);}
   }
   geo.instanceCount=count;mesh.visible=count>0;
   for(n=0;n<attrs.length;n++)attrs[n].needsUpdate=true;
  }
 };
 return fx;
}

/* Contorno na cor da forma + sombra colorida no próprio material do
 * modelo, sem draw call extra. Vale pra Standard, Physical, Phong e
 * Toon; outros materiais passam sem mudança. */
var RIM={
 base:{sitRim:{value:PAL.base.edge},sitShade:{value:[0.00,0.05,0.16]},sitK:{value:0.55},sitInk:{value:1}},
 beta:{sitRim:{value:PAL.beta.edge},sitShade:{value:[0.00,0.09,0.20]},sitK:{value:0.72},sitInk:{value:1}},
 entidade0:{sitRim:{value:PAL.entidade0.edge},sitShade:{value:[0,0,0]},sitK:{value:0.60},sitInk:{value:0.05}}
};
function applyRim(material,form){
 var m=material,U=RIM[form]||RIM.base;if(!m)return m;
 if(Array.isArray(m)){m.forEach(function(x){applyRim(x,form);});return m;}
 if(!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return m;
 var prev=m.onBeforeCompile;
 if(prev&&prev.sitriksRim){if(prev.sitriksRim===form)return m;prev=prev.sitriksPrev;}
 var key='sitriksRim|'+form+'|'+(prev?String(prev):'');
 var patch=function(shader,renderer){
  if(prev)prev.call(m,shader,renderer);
  for(var k in U)shader.uniforms[k]=U[k];
  shader.fragmentShader='uniform vec3 sitRim;uniform vec3 sitShade;uniform float sitK;uniform float sitInk;\n'+shader.fragmentShader.replace('#include <dithering_fragment>',
   '#include <dithering_fragment>\n{float sitF=1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0);float sitL=dot(gl_FragColor.rgb,vec3(0.30,0.59,0.11));'+
   'gl_FragColor.rgb=(gl_FragColor.rgb+sitShade*(1.0-smoothstep(0.0,0.35,sitL)))*sitInk;'+
   'gl_FragColor.rgb=mix(gl_FragColor.rgb,sitRim,smoothstep(0.55,0.95,sitF)*sitK);}');
 };
 patch.sitriksRim=form;patch.sitriksPrev=prev;
 m.onBeforeCompile=patch;m.customProgramCacheKey=function(){return key;};m.needsUpdate=true;
 return m;
}

var api={GUARD_S:GUARD_S,FORMS:FORMS,SITRIKS_MOVEMENT:SITRIKS_MOVEMENT,SITRIKS_BASICS:SITRIKS_BASICS,SITRIKS_SPECIALS:SITRIKS_SPECIALS,SITRIKS_ULTIMATES:SITRIKS_ULTIMATES,SITRIKS_EFFECTS:SITRIKS_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys,
 /* acréscimos só visuais */
 SITRIKS_VISUAL:SITRIKS_VISUAL,createSitriksFX:createSitriksFX,livePose:livePose,bodyVisual:bodyVisual,applyRim:applyRim,visualHitTimes:visualHitTimes};
global.SitriksAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);