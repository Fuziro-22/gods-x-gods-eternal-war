/* Gods X Gods: Eternal War — Yellow Kaminari: animações de movimento
 * + efeitos visuais. Camada visual preparada em 24/12/2026 a partir
 * da ficha aprovada por Pedro
 * (~/workspace/jogo-luta-3d/yellow/ficha-yellow.md), ANTES de
 * integrar no jogo. NÃO inventa golpe novo: golpes, nomes e
 * descrições são os aprovados um por um por Pedro (o Rakurai foi
 * pedido do Carteirinha, criador do Yellow). VALORES PROVISÓRIOS:
 * tempos, danos, alcances, cooldowns e intervalos marcados
 * provisional:true NÃO foram fechados por Pedro — seguem o padrão
 * dos outros lutadores como proposta de integração. Manter
 * exatamente os valores que estiverem neste código ao melhorar o
 * visual; Pedro fecha os números depois, no teste, no celular dele.
 * Yellow Kaminari: 1,45 m, 1.150 HP, velocidade 3,5x, cor padrão
 * amarelo trovão, mãos livres SEM arma nenhuma. Elemental elétrico
 * do Planeta Elemental, filho de Hayato (o Kaminari Lendário) e
 * Merelyan (Vontade da Sabedoria), primo de Bleeim Triggers, pilar
 * e coração dos Defensores do Multiverso. Bobão, alegre e
 * descontraído, inteligente e imprevisível em batalha, coração
 * enorme; protege quem ama. Ser mais rápido do Fuziroverso,
 * velocidade infinita que ultrapassa dimensões e volta no tempo
 * criando linha temporal nova; manipulação absoluta da
 * eletricidade; reflexos em microssegundos. Porta All Life, a
 * Alma de Oblivion (energia vital infinita, criação/regeneração,
 * amplifica a eletricidade); já misturou Criação e Destruição
 * contra Z. Visual base: orelhas e cauda de raposa, cabelo amarelo
 * espetado com pontas vermelhas, óculos de espiral na testa, um
 * olho amarelo e outro vermelho, pele morena, colete amarelo com
 * capuz aberto sobre camiseta preta, fone preto/dourado no
 * pescoço, calça cargo preta, luvas sem dedos pretas/amarelas,
 * tênis preto/branco/amarelo, cauda enorme amarela com ponta
 * preta. Óculos de espiral e fone NUNCA somem nem invertem.
 * PACOTE ESPECIAL (Pedro, 24/12/2026): Yellow, Sitriks e Bleeim;
 * antes de liberar, só modo treinamento; cada vitória na Ponte
 * Infinita libera um pra todos os modos, Yellow na 1ª. Pacotes
 * especiais têm 4 ESPECIAIS e 3 ULTIMATES por forma.
 * 3 FORMAS trocando na luta por botão de opção ao lado da base
 * (igual aos modos do Hades), cada uma com 4 especiais e 3
 * ultimates próprios (12 especiais e 9 ultimates no total):
 *  - BASE: amarelo trovão, eletricidade amarela.
 *  - RAIJU 1 WOLF: azul ciano (amarelo vira azul ciano, vermelho
 *    vira branco, olhos azuis, cabelo preso espetado pra cima),
 *    eletricidade azul ciano.
 *  - RAIJU 2 DRAGON: vermelho inferno com preto, olhos vermelhos,
 *    asas de dragão vermelho inferno com detalhes pretos, cauda
 *    de dragão vermelha com detalhes/espinhos pretos, energia
 *    vermelha inferno. É a forma que ele usou contra Z: quase a
 *    matou misturando Criação e Destruição, atravessando
 *    universos, perfurando uma lua. Os ultimates dela carregam
 *    esse peso.
 * SPIN DASH (Pedro): é o DASH das 3 formas E o especial 4 de cada
 * forma. Na hora do golpe IGNORAR O MODELO e usar realmente um
 * Spin Dash: esfera girando em alta velocidade, carregando um
 * instante e soltando atravessando pelo chão, espírito do Spin
 * Dash do Sonic na cor/poder dele. SEMPRE QUICANDO (Pedro,
 * 24/12/2026): rápido e quicando pra frente ou pra trás, na
 * entrada e sempre que for usado, dash e especial, nas 3 formas.
 * Cada forma na sua cor e na sua energia: base esfera AMARELA
 * VERMELHA NO MEIO com eletricidade amarela; Wolf azul ciano;
 * Dragon vermelho inferno.
 * Básicos aprovados (base; Wolf/Dragon mesmos básicos mudando
 * cor/energia como proposta provisória, Pedro não fechou básicos
 * próprios das formas): leve soco rapidíssimo com faísca quase
 * borrão, médio giro de cauda carregada varrendo a frente e
 * levantando, pesado soco direto de LONGO alcance avançando num
 * borrão de raio (correção de Pedro, sem salto; fora do alcance
 * erra e fica aberto), chute giratório alto com rastro empurrando
 * longe, baixo rasteira deslizando em velocidade derrubando,
 * aéreo mergulho diagonal de cabeça envolto em eletricidade.
 * Agarrão (um só pras 3 formas, muda cor/energia): some em
 * velocidade, aparece atrás, cauda enrolada no pescoço do
 * oponente, gira em Spin Dash arrastando pelo chão e joga longe.
 * Especiais base: Thunder Rush (some num borrão e atravessa o
 * oponente em zigue-zague 3 VEZES, cada passagem um corte de
 * eletricidade contando como ataque próprio no dano, para atrás
 * dele rindo), Raiju Break (raio colossal em forma de fera
 * elétrica Raiju correndo pelo chão e explodindo, alcance longo,
 * um acerto, dano alto, errando fica aberto), Timeline Step
 * (dobra o tempo, some e reaparece atrás já chutando
 * eletrificado lançando longe; longe demais reaparece no vazio e
 * fica aberto) e Yellow Spin Dash.
 * Ultimates base: Infinite Speed (acelera até sumir, rastros em
 * todas as direções, acertos de todos os lados em sequência cada
 * um contando no dano, soco final lançando longe, nocaute),
 * Kaminari Bomb (esfera colossal de raio nas duas mãos, pula e
 * arremessa, cúpula de eletricidade cobrindo metade do cenário,
 * nocaute) e Rakurai (molda dragão gigante de energia atrás
 * dele, rajada pela boca cobrindo a arena, cenário tremendo,
 * magnitude exagerada dentro do cenário, DRAGÃO INTEIRO NA TELA
 * NUNCA CORTADO, nocaute).
 * Especiais Wolf: Wolf Rush (quatro apoios como lobo, morde com
 * presas de energia azul, arrasta pelo chão e joga longe), Cyan
 * Howl (uiva pra cima, onda de choque em círculo empurra e
 * atordoa quem estiver perto), Pack Lightning (três lobos de
 * eletricidade correndo pelo chão mordendo em sequência, cada
 * mordida contando no dano) e Spin Dash azul ciano.
 * Ultimates Wolf: Alpha Hunt (some, mordidas de vários ângulos
 * em sequência contando no dano, mordida final gigante lançando
 * em nocaute), Full Moon Howl (cenário escurece e lua cheia
 * aparece SÓ durante o ultimate, uiva, matilha desce do céu
 * atropelando em sequência, nocaute; em Night Lauren City, que
 * já tem lua, usa a lua EXISTENTE brilhando em azul ciano, SEM
 * SEGUNDA LUA) e Raiju Wolf King (lobo colossal de eletricidade
 * azul ciano atrás dele INTEIRO NA TELA SEM CORTAR, rajada pela
 * boca cobrindo a arena, nocaute).
 * Especiais Dragon: Dragon Breath (abre as asas, sobe um pouco,
 * rajada pela boca em linha reta empurrando até a parede), Wing
 * Storm (bate as asas, onda de vento com lâminas de energia
 * cortando de longe, cada lâmina contando no dano), Dragon Dive
 * (sobe voando, mergulha em diagonal envolto em energia, garras
 * arrastando pelo chão) e Spin Dash vermelho inferno.
 * Ultimates Dragon: Moon Piercer (Spin Dash acelerando até
 * projétil colossal de energia perfurando tudo, igual perfurou a
 * lua contra Z, nocaute), Destruction Breath (energia da
 * destruição pura preta e vermelha inferno nas mãos e na boca,
 * feixe colossal apagando tudo que toca, cenário tremendo e
 * rachando, nocaute) e Creation and Destruction (All Life
 * dourada de criação de um lado, destruição preta/vermelha do
 * outro, dragão colossal de energia atrás dele INTEIRO NA TELA
 * SEM CORTAR, rajada misturada das duas energias cobrindo a
 * arena, nocaute).
 * Passiva VONTADE DO MONARCA (recomendada por Pedro): habilidade
 * de usar uma porcentagem da voz do Criador num comando, poucos
 * a têm. De tempos em tempos, com intervalo, solta o comando
 * "PARE" com voz do Criador e eco cósmico na cor da forma;
 * oponente trava um instante curto aberto pra apanhar. Intervalo
 * e duração do travamento provisórios.
 * VOLTAR NO TEMPO NO K.O. (Pedro, único com essa habilidade): ao
 * levar K.O., aparece botão de escolha "Rebobinar? Sim. Não."
 * com CONTAGEM DE 10 SEGUNDOS pro usuário decidir; sem escolher
 * vale Não e a luta acaba. Escolhendo Sim: tela congela e
 * escurece nas bordas, relógio enorme de raios na cor da forma
 * atrás dele com ponteiros girando pra trás rápido, cenário
 * rebobina, rastros voltam como fita rebobinando, ele levanta
 * com 1/3 DA VIDA zoando "Nice try! Time's on my side!". UMA VEZ
 * POR PARTIDA; oponente mantém a vida que tinha.
 * Entrada: entra em Spin Dash QUICANDO pelo cenário, para na
 * frente da câmera, desenrola rindo, ajeita os óculos de espiral
 * na testa, guarda zoando o oponente, na cor da forma. Vitória:
 * sentado na própria cauda enrolada como cadeira, fone no
 * ouvido, rindo e balançando a perna, zoando o caído, na cor da
 * forma. Guarda: corpo baixo inclinado pra frente pronto pra
 * disparar, cauda balançando atrás, punhos soltos, sorriso
 * zoando, respiro rápido de quem nunca para quieto; Wolf/Dragon
 * mesma guarda na cor/energia, Dragon asas meio abertas.
 * Regras do jogo que valem nele: Carteirinha na luta (hitbox do
 * tamanho do corpo, alcance certo por golpe — ultimate fora do
 * alcance erra e fica aberto, nada acerta do outro lado do
 * cenário —, preparo/golpe/recuperação sem cancelar), parry e
 * Guard Break nas regras aprovadas, todo ultimate acertado
 * termina com oponente caindo em nocaute, K.O. é cair nocauteado
 * e ponto sem replay (o Rebobinar é a única exceção dele, com
 * escolha do usuário). MULTI-ACERTO (regra geral de Pedro): golpe
 * que acerta várias vezes conta CADA acerto no dano, com número
 * próprio por acerto; defendido conta como defendido em cada
 * acerto; combo sobe por acerto; Guard Break enche por acerto
 * defendido; passiva de primeiro acerto vale só na primeira
 * parte. Sem inflar total aprovado silenciosamente.
 * Carregamento prioritário com retry dos assets dele (3 modelos,
 * nomes estilizados, voz, efeitos) pra nada sumir do corpo.
 * Nomes estilizados aprovados em artes/nome-*.png: INFINITE
 * SPEED, KAMINARI BOMB, RAKURAI, ALPHA HUNT, FULL MOON HOWL,
 * RAIJU WOLF KING, MOON PIERCER, DESTRUCTION BREATH, CREATION
 * AND DESTRUCTION, YELLOW e YELLOW VENCEU!, transparência real
 * sem borda branca. Voz aprovada: opção 3, criança 13/14 anos
 * lembrando o Sonic, ID avocado_v2:vd7409_ja_jp_80feffae,
 * velocidade 110, uma identidade só; seleção "The wood is gonna
 * jam your way!", vitória "The wood jammed your way, dude!".
 * Áudios de ataque/dor/efeitos aprovados, sem assobio nenhum.
 * Galeria: "Yellow Kaminari, o elemental mais rápido".
 *
 * CAMADA VISUAL (runtime): fica em YELLOW_EFFECTS.runtime, como
 * propriedade NÃO enumerável, então as exportações e a lista de
 * efeitos continuam idênticas. Só desenha: não calcula dano, não
 * move lutador, não mexe na câmera. Custo: no máximo 2 draw calls
 * por Yellow (1 lote único + 1 esfera), tudo pré-alocado.
 * USO:
 *  var R=YellowAnimacoesEfeitos.YELLOW_EFFECTS.runtime;
 *  var fx=R.create(THREE,scene,{camera:camera,floorY:0,
 *    anchor:function(nome,out){ ...osso real em out.x/y/z... }});
 *  por frame: fx.place(x,y,z,lado); fx.foe(x,y,z,altura);
 *             fx.update(dt); modelo.visible=!fx.hideModel;
 *  no golpe:  fx.play('thunderRush');
 *  ultimate:  fx.play('rakurai',{phase:'dash'}); e, SÓ se
 *             acertou, fx.play('rakurai',{phase:'cine'});
 *  no acerto: fx.hit(x,y,power,defendido) uma vez POR ACERTO;
 *  forma:     fx.setForm('wolf'); cenário: fx.setStage(nome,lua);
 *  fim:       fx.reset() entre lutas, fx.dispose() ao sair.
 *  Hitstop/pausa: passar dt=0. Tremor opcional: fx.shake.x/y.
 * Convenção: luta no eixo X, câmera olhando do +Z, lado = 1/-1.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
/* Guarda aprovada: corpo baixo inclinado pra frente pronto pra
 * disparar, cauda balançando atrás, punhos soltos, sorriso zoando,
 * respiro rápido. Dragon: mesma guarda com asas meio abertas. */
var GUARD_Y={hipsY:-0.14,hipsPitch:0.16,spinePitch:0.18,spineYaw:0.10,headPitch:-0.06,armPL:0.80,armPR:0.65,foreL:0.70,foreR:0.85,abdL:-0.30,abdR:-0.24,thighL:0.55,thighR:-0.45,kneeL:0.55,kneeR:0.45,toeL:0.05,toeR:0.22};
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
/* Correção aprovada por Pedro em 24/12/2026: o que uma chave de
 * golpe NÃO cita mantém a posição da guarda, em vez de voltar pra
 * zero no meio do golpe (ele levantava e esticava as pernas). Só
 * a pose muda: dano, tempo, alcance e nomes ficam como estavam. */
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var g in GUARD_Y)full[g]=GUARD_Y[g];for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
var FORMS={
 base:{id:'base',label:'Yellow',color:0xffc400,colorLight:0xffe082,colorDeep:0xcc8800,colorCore:0xff2a1a,energy:'eletricidade amarela trovão',spinDash:{sphere:0xffc400,core:0xff2a1a,note:'esfera amarela VERMELHA NO MEIO, eletricidade amarela'}},
 wolf:{id:'wolf',label:'Raiju 1 Wolf',color:0x00c8ff,colorLight:0xb3ecff,colorDeep:0x0077aa,colorCore:0xffffff,energy:'eletricidade azul ciano',spinDash:{sphere:0x00c8ff,core:0xffffff,note:'esfera azul ciano, energia azul'}},
 dragon:{id:'dragon',label:'Raiju 2 Dragon',color:0xff2200,colorLight:0xff8a66,colorDeep:0x8a0d00,colorCore:0x14060a,energy:'energia vermelha inferno',spinDash:{sphere:0xff2200,core:0x14060a,note:'esfera vermelho inferno, energia vermelha'}}
};
/* Spin Dash: dash das 3 formas e especial 4 de cada forma.
 * Ignora o modelo, esfera girando em alta velocidade, SEMPRE
 * QUICANDO pra frente ou pra trás. Tempos/distância provisórios. */
var SPIN_DASH={replacesModel:true,bouncing:true,provisional:true,
 dash:{distance:2.10,duration:0.26,cooldown:0.45,bounces:3,bounceHeight:0.35,forwardOrBackward:true,visual:'vira esfera girando em alta velocidade QUICANDO rápido pra frente ou pra trás, rastro de raio na cor da forma, volta em guarda'},
 special:{chargeDur:0.35,travelDur:0.55,bounces:4,bounceHeight:0.40,visual:'carrega girando no lugar um instante e solta atravessando pelo chão QUICANDO, acerta atravessando e volta em guarda do outro lado'}};
var YELLOW_MOVEMENT={height:1.45,hp:1150,speedMultiplier:3.5,color:0xffc400,weapon:null,freeHands:true,
 specialPackage:{trainingOnlyUntilUnlock:true,unlock:'1ª vitória na Ponte Infinita libera pra todos os modos',specialsPerForm:4,ultimatesPerForm:3},
 forms:FORMS,formSwitch:{buttonBesideBase:true,likeHadesModes:true},
 gogglesAndHeadphones:{neverDisappear:true,neverInvert:true,visual:'óculos de espiral na testa e fone preto/dourado no pescoço sempre no lugar, em entrada, luta, vitória, dash e ultimates'},
 assetLoading:{priority:true,retry:true,assets:['3 modelos (base, Raiju 1 Wolf, Raiju 2 Dragon)','artes/nome-*.png (9 ultimates + YELLOW + YELLOW VENCEU!)','voz opcao 3 avocado_v2:vd7409_ja_jp_80feffae velocidade 110','áudios de ataque/dor/efeitos aprovados sem assobio']},
 dash:SPIN_DASH.dash,
 grab:{provisional:true,dmg:75,dur:1.10,visual:'some em velocidade, aparece atrás, cauda enrolada no pescoço do oponente, gira em Spin Dash QUICANDO arrastando ele pelo chão e joga longe; um só pras 3 formas mudando cor/energia'},
 passive:{name:'Vontade do Monarca',provisional:true,intervalSeconds:14,freezeSeconds:0.80,command:'PARE',voiceLine:'STOP!',visual:'comando com uma porcentagem da voz do Criador, eco cósmico na cor da forma, anéis de voz saindo dele; oponente trava um instante curto aberto pra apanhar; com intervalo pra não ficar roubado'},
 rewindOnKO:{unique:true,oncePerMatch:true,hpFraction:1/3,prompt:{text:'Rebobinar?',yes:'Sim',no:'Não',countdownSeconds:10,timeoutCountsAs:'Não'},opponentKeepsHp:true,voiceLine:"Nice try! Time's on my side!",visual:'tela congela e escurece nas bordas, relógio enorme de raios na cor da forma atrás dele com ponteiros girando pra trás rápido, cenário rebobina, rastros voltam como fita rebobinando, levanta com barra enchendo até 1/3 zoando'},
 entry:{visual:'entra em Spin Dash QUICANDO pelo cenário, para na frente da câmera, desenrola rindo, ajeita os óculos de espiral na testa, guarda zoando o oponente, na cor da forma'},
 victory:{visual:'sentado na própria cauda enrolada como cadeira, fone no ouvido, rindo e balançando a perna, zoando o oponente caído, na cor da forma',voiceLine:'The wood jammed your way, dude!'},
 voice:{option:3,id:'avocado_v2:vd7409_ja_jp_80feffae',speed:110,selection:'The wood is gonna jam your way!'},
 gallery:{title:'Yellow Kaminari, o elemental mais rápido',lore:'O coração dos Defensores. Ri de tudo, corre mais rápido que o tempo e já voltou no passado pra salvar todo mundo. Mexeu com a família dele, acordou o monstro.'}};
/* Básicos aprovados na base. Wolf/Dragon: mesmos básicos mudando
 * cor/energia como proposta PROVISÓRIA (Pedro não fechou básicos
 * próprios das formas). Danos/tempos provisórios. */
var YELLOW_BASICS={
 light:{label:'soco rapidíssimo de faísca',provisional:true,dur:0.34,a0:0.34,a1:0.60,reach:1.00,push:1.0,react:0.14,lunge:0.40,power:0.55,h:'mid',anchor:'handR',dmg:22,hits:[22],
  keys:expandKeys([[0,GUARD_Y],[0.5,{armPR:1.50,foreR:0.05,spineYaw:0.40,hipsPitch:0.22}],[1,GUARD_Y]])},
 med:{label:'giro de cauda eletrificada',provisional:true,dur:0.50,a0:0.42,a1:0.68,reach:1.30,push:2.2,react:0.22,lunge:0.35,power:0.72,h:'mid',anchor:'tail',trailW:0.12,dmg:42,hits:[42],lifts:true,
  keys:expandKeys([[0,GUARD_Y],[0.5,{hipsYaw:-0.85,spineYaw:-0.70,hipsY:-0.06,armPL:0.40,armPR:1.10}],[1,GUARD_Y]])},
 heavy:{label:'soco direto de longo alcance',provisional:true,dur:0.62,a0:0.44,a1:0.70,reach:2.60,push:3.2,react:0.30,lunge:1.55,power:1.0,h:'mid',anchor:'handR',dmg:70,hits:[70],note:'avança num borrão de raio e acerta de longe, SEM salto; fora do alcance erra e fica aberto',
  keys:expandKeys([[0,GUARD_Y],[0.45,{hipsY:-0.20,spinePitch:0.30,armPR:0.35,foreR:1.30}],[0.62,{armPR:1.55,foreR:0.03,spineYaw:0.45,hipsPitch:0.26}],[1,GUARD_Y]])},
 kick:{label:'chute giratório alto',provisional:true,dur:0.54,a0:0.42,a1:0.70,reach:1.35,push:4.0,react:0.26,lunge:0.50,power:0.80,h:'mid',anchor:'footR',trailW:0.11,dmg:48,hits:[48],
  keys:expandKeys([[0,GUARD_Y],[0.55,{thighR:1.60,kneeR:0.05,hipsYaw:-0.55,spineYaw:-0.40}],[1,GUARD_Y]])},
 low:{label:'rasteira deslizando em velocidade',provisional:true,dur:0.48,a0:0.40,a1:0.68,reach:1.40,push:1.8,react:0.22,lunge:0.85,power:0.64,h:'low',anchor:'footL',trailW:0.10,dmg:36,hits:[36],knockdown:true,
  keys:expandKeys([[0,GUARD_Y],[0.5,{hipsY:-0.34,thighL:1.50,kneeL:0.06,spinePitch:0.28}],[1,GUARD_Y]])},
 air:{label:'mergulho diagonal de cabeça',provisional:true,dur:0.50,a0:0.38,a1:0.72,reach:1.25,push:2.4,react:0.24,lunge:0.80,power:0.80,h:'air',anchor:'head',trailW:0.12,dmg:52,hits:[52],
  keys:expandKeys([[0,GUARD_Y],[0.55,{hipsPitch:0.85,spinePitch:0.55,armPL:0.30,armPR:0.30,thighL:-0.30,thighR:-0.20}],[1,GUARD_Y]])}
};
function spinDashSpecial(form){return{label:form==='base'?'Yellow Spin Dash':'Spin Dash',type:'spinDashSpc',effect:'spinDash',form:form,provisional:true,replacesModel:true,bouncing:true,chargeDur:SPIN_DASH.special.chargeDur,travelDur:SPIN_DASH.special.travelDur,dur:0.90,a0:0.39,a1:0.94,cd:1.9,reach:3.40,push:3.4,react:0.28,power:0.9,anchor:'body',dmg:80,hits:[80],sphere:FORMS[form].spinDash,
 keys:expandKeys([[0,GUARD_Y],[0.35,{hipsY:-0.30,spinePitch:0.55,headPitch:0.30}],[1,GUARD_Y]])};}
/* 4 especiais por forma. Danos/tempos/alcances PROVISÓRIOS.
 * Multi-acerto: hits[] é o dano de CADA acerto, com número
 * próprio; defendido conta defendido por acerto. */
var YELLOW_SPECIALS={
 base:{
  thunderRush:{label:'Thunder Rush',type:'rushSpc',effect:'thunderRush',provisional:true,dur:1.05,a0:0.28,a1:0.88,cd:2.2,reach:3.20,push:1.2,react:0.20,power:0.85,anchor:'body',dmg:105,hits:[35,35,35],passes:3,endsBehind:true,
   keys:expandKeys([[0,GUARD_Y],[0.3,{hipsY:-0.18,spinePitch:0.35,armPR:1.20,foreR:0.10}],[0.8,{armPL:1.20,foreL:0.10,spineYaw:-0.35}],[1,GUARD_Y]])},
  raijuBreak:{label:'Raiju Break',type:'beastSpc',effect:'raijuBreak',provisional:true,dur:1.10,a0:0.46,a1:0.86,cd:2.6,reach:4.20,push:4.5,react:0.36,power:1.0,anchor:'handR',dmg:120,hits:[120],note:'alcance longo, um acerto, dano alto; errando fica aberto um instante',
   keys:expandKeys([[0,GUARD_Y],[0.42,{armPL:0.55,armPR:0.55,foreL:1.25,foreR:1.25,hipsY:-0.16}],[0.58,{armPL:1.45,armPR:1.45,foreL:0.05,foreR:0.05,spinePitch:0.22}],[1,GUARD_Y]])},
  timelineStep:{label:'Timeline Step',type:'teleportSpc',effect:'timelineStep',provisional:true,dur:0.95,a0:0.48,a1:0.76,cd:2.4,reach:3.00,push:5.0,react:0.34,power:0.9,anchor:'footR',dmg:95,hits:[95],appearsBehind:true,note:'longe demais reaparece no vazio e fica aberto',
   keys:expandKeys([[0,GUARD_Y],[0.4,{hipsY:-0.20,spinePitch:0.30}],[0.62,{thighR:1.55,kneeR:0.05,hipsYaw:-0.45,spineYaw:-0.35}],[1,GUARD_Y]])},
  spinDash:spinDashSpecial('base')
 },
 wolf:{
  wolfRush:{label:'Wolf Rush',type:'rushSpc',effect:'wolfRush',provisional:true,dur:1.10,a0:0.38,a1:0.88,cd:2.2,reach:3.00,push:4.2,react:0.34,power:0.92,anchor:'head',dmg:100,hits:[100],allFours:true,dragsOnGround:true,
   keys:expandKeys([[0,GUARD_Y],[0.4,{hipsY:-0.34,spinePitch:0.60,headPitch:0.18,armPL:1.15,armPR:1.15}],[0.75,{hipsY:-0.26,spinePitch:0.42,headPitch:-0.10}],[1,GUARD_Y]])},
  cyanHowl:{label:'Cyan Howl',type:'shockwaveSpc',effect:'cyanHowl',provisional:true,dur:0.95,a0:0.42,a1:0.78,cd:2.8,reach:1.90,push:5.5,react:0.40,power:0.75,anchor:'head',dmg:45,hits:[45],stuns:true,note:'empurra e atordoa quem estiver perto; duração do atordoamento provisória',
   keys:expandKeys([[0,GUARD_Y],[0.5,{hipsY:-0.04,spinePitch:-0.28,headPitch:-0.55,armPL:0.35,armPR:0.35,abdL:-0.55,abdR:-0.55}],[1,GUARD_Y]])},
  packLightning:{label:'Pack Lightning',type:'beastSpc',effect:'packLightning',provisional:true,dur:1.25,a0:0.44,a1:0.95,cd:2.6,reach:4.00,push:1.3,react:0.20,power:0.88,anchor:'handR',dmg:108,hits:[36,36,36],wolves:3,
   keys:expandKeys([[0,GUARD_Y],[0.42,{armPR:1.70,foreR:0.15,headPitch:-0.30,spinePitch:-0.10}],[0.8,{armPR:1.35,foreR:0.30}],[1,GUARD_Y]])},
  spinDash:spinDashSpecial('wolf')
 },
 dragon:{
  dragonBreath:{label:'Dragon Breath',type:'beamSpc',effect:'dragonBreath',provisional:true,dur:1.05,a0:0.44,a1:0.84,cd:2.4,reach:4.20,push:6.0,react:0.34,power:0.95,anchor:'head',dmg:110,hits:[110],hovers:true,pushesToWall:true,
   keys:expandKeys([[0,GUARD_Y],[0.45,{hipsY:0.24,spinePitch:0.30,headPitch:0.22,armPL:0.45,armPR:0.45,abdL:-1.0,abdR:-1.0}],[1,GUARD_Y]])},
  wingStorm:{label:'Wing Storm',type:'bladeSpc',effect:'wingStorm',provisional:true,dur:1.15,a0:0.42,a1:0.92,cd:2.6,reach:4.00,push:1.1,react:0.18,power:0.85,anchor:'body',dmg:100,hits:[25,25,25,25],blades:4,
   keys:expandKeys([[0,GUARD_Y],[0.4,{hipsY:0.10,abdL:-1.25,abdR:-1.25,spinePitch:-0.12}],[0.65,{abdL:-0.25,abdR:-0.25,spinePitch:0.24,hipsY:-0.08}],[1,GUARD_Y]])},
  dragonDive:{label:'Dragon Dive',type:'diveSpc',effect:'dragonDive',provisional:true,dur:1.10,a0:0.50,a1:0.90,cd:2.4,reach:3.40,push:4.6,react:0.36,power:0.95,anchor:'handR',dmg:105,hits:[105],dragsOnGround:true,
   keys:expandKeys([[0,GUARD_Y],[0.38,{hipsY:0.42,abdL:-1.15,abdR:-1.15,spinePitch:-0.16}],[0.66,{hipsY:-0.05,hipsPitch:0.55,spinePitch:0.50,armPL:1.35,armPR:1.35,foreL:0.25,foreR:0.25}],[1,GUARD_Y]])},
  spinDash:spinDashSpecial('dragon')
 }
};
function ult(id,label,form,dmg,hits,reach,stylizedName,extra){var u={id:id,label:label,form:form,provisional:true,dmg:dmg,hits:hits,dashDur:0.70,cineDur:3.0,recoverDur:0.9,cd:6,reach:reach,power:1.0,anchor:'body',trailW:0.14,stylizedName:stylizedName,endsInKnockout:true,
 dashKeys:expandKeys([[0,GUARD_Y],[0.6,{hipsY:-0.20,spinePitch:0.32,armPL:0.50,armPR:0.50,foreL:1.20,foreR:1.20}],[1,GUARD_Y]]),
 cineKeys:expandKeys([[0,GUARD_Y],[0.4,{armPL:1.55,armPR:1.55,abdL:-0.95,abdR:-0.95,headPitch:-0.18,spinePitch:-0.10}],[0.72,{armPL:1.40,armPR:1.40,foreL:0.05,foreR:0.05,spinePitch:0.20}],[1,GUARD_Y]]),
 recoverKeys:expandKeys([[0,GUARD_Y],[1,GUARD_Y]])};for(var k in extra)u[k]=extra[k];return u;}
/* 3 ultimates por forma; o 3º é o de 3 barras. Danos/tempos
 * PROVISÓRIOS. Todo ultimate acertado termina em nocaute. */
var YELLOW_ULTIMATES={
 base:[
  ult('infiniteSpeed','Infinite Speed','base',260,[26,26,26,26,26,26,26,26,52],3.40,'artes/nome-infinite-speed.png',{note:'acertos de todos os lados em sequência, cada um contando no dano; soco final é o último acerto'}),
  ult('kaminariBomb','Kaminari Bomb','base',285,[285],3.80,'artes/nome-kaminari-bomb.png',{cineDur:3.2,note:'cúpula de eletricidade cobrindo metade do cenário'}),
  ult('rakurai','Rakurai','base',299,[299],4.20,'artes/nome-rakurai.png',{cineDur:3.6,cd:8,bars:3,wholeDragonOnScreen:true,neverCut:true,note:'dragão gigante de energia atrás dele INTEIRO na tela, rajada pela boca cobrindo a arena, cenário tremendo'})
 ],
 wolf:[
  ult('alphaHunt','Alpha Hunt','wolf',260,[32,32,32,32,32,100],3.40,'artes/nome-alpha-hunt.png',{note:'mordidas de vários ângulos em sequência contando no dano; mordida final gigante é o último acerto'}),
  ult('fullMoonHowl','Full Moon Howl','wolf',285,[38,38,38,38,38,95],4.00,'artes/nome-full-moon-howl.png',{cineDur:3.4,darkensScenario:true,moonOnlyDuringUlt:true,nightLaurenCity:{useExistingMoon:true,secondMoon:false,existingMoonGlowsCyan:true},note:'matilha desce do céu atropelando em sequência, cada passagem contando no dano'}),
  ult('raijuWolfKing','Raiju Wolf King','wolf',299,[299],4.20,'artes/nome-raiju-wolf-king.png',{cineDur:3.6,cd:8,bars:3,wholeWolfOnScreen:true,neverCut:true,note:'lobo colossal de eletricidade azul ciano atrás dele INTEIRO na tela, rajada pela boca cobrindo a arena'})
 ],
 dragon:[
  ult('moonPiercer','Moon Piercer','dragon',275,[275],4.40,'artes/nome-moon-piercer.png',{cineDur:3.2,spinDashProjectile:true,bouncing:true,note:'Spin Dash vermelho inferno acelerando até projétil colossal perfurando tudo, igual perfurou a lua contra Z'}),
  ult('destructionBreath','Destruction Breath','dragon',290,[290],4.20,'artes/nome-destruction-breath.png',{cineDur:3.4,destructionEnergy:true,note:'energia da destruição pura preta e vermelha inferno nas mãos e na boca, feixe colossal, cenário tremendo/rachando'}),
  ult('creationAndDestruction','Creation and Destruction','dragon',299,[299],4.40,'artes/nome-creation-and-destruction.png',{cineDur:3.8,cd:8,bars:3,wholeDragonOnScreen:true,neverCut:true,creationGold:0xffd54f,destructionBlackRed:0x14060a,note:'All Life dourada de um lado, destruição preta/vermelha do outro, dragão colossal atrás dele INTEIRO na tela, rajada misturada cobrindo a arena'})
 ]
};
var YELLOW_EFFECTS={
 basics:{visual:'mão, cauda e pé com eletricidade na cor da forma, núcleo claro e faíscas proporcionais ao peso; pesado com borrão de raio no avanço de longo alcance; médio com arco de eletricidade da cauda levantando; rasteira deslizando com faísca no chão; aéreo como projétil vivo de cabeça; tudo rápido, zoando, quase borrão sem esconder o corpo'},
 spinDash:{visual:'IGNORAR O MODELO: esfera 3D girando em alta velocidade na cor da forma (base amarela VERMELHA NO MEIO), eletricidade crackling em volta, cauda girando junto, rastro de raio; SEMPRE QUICANDO rápido pra frente ou pra trás, no dash, no especial e na entrada; carrega girando no lugar e solta atravessando pelo chão'},
 grab:{visual:'some em velocidade, aparece atrás, cauda enrolada no pescoço, gira em Spin Dash QUICANDO arrastando o oponente pelo chão com faíscas na cor da forma e joga longe'},
 thunderRush:{visual:'some num borrão de raio amarelo e atravessa o oponente em zigue-zague 3 vezes, cada passagem um corte de eletricidade amarela com número próprio, rastros cruzando a arena, para atrás dele rindo'},
 raijuBreak:{visual:'concentra eletricidade amarela nas mãos e dispara uma lança de raio colossal ramificada rasgando pelo chão, explodindo em cúpula de faíscas no oponente (Pedro 24/12/2026: sem fera, só raios poderosos)'},
 timelineStep:{visual:'relógio de raios amarelos gira um instante, ele some dobrando o tempo e reaparece atrás já chutando eletrificado, rastro temporal ligando os dois pontos'},
 infiniteSpeed:{visual:'acelera até sumir, cenário cheio de rastros amarelos em todas as direções e imagens residuais dele, oponente acertado de todos os lados em sequência cada acerto com número próprio, soco final carregado lançando longe em nocaute'},
 kaminariBomb:{visual:'esfera colossal de raio amarelo crescendo nas duas mãos com arcos crackling, salto e arremesso, explosão em cúpula de eletricidade cobrindo metade do cenário, oponente em nocaute'},
 rakurai:{visual:'molda dragão gigante de energia amarela atrás dele, INTEIRO NA TELA NUNCA CORTADO, escamas e crina de eletricidade, rajada colossal pela boca cobrindo a arena, cenário tremendo, magnitude exagerada dentro do cenário sem travar o celular, oponente em nocaute',wholeDragonOnScreen:true,neverCut:true},
 wolfRush:{visual:'corre de quatro apoios envolto numa espiral de raios azul ciano girando em volta do corpo, cruza dois raios em X no oponente, arrasta pelo chão com faíscas azuis e joga longe (sem lobo desenhado)'},
 cyanHowl:{visual:'uiva pra cima e onda de choque azul ciano em círculo varre ao redor dele com anéis de som e eletricidade, empurrando e atordoando quem estiver perto'},
 packLightning:{visual:'três serpentes de raio azul ciano rastejam pelo chão em sequência e cada uma chama um raio caindo do céu no oponente, cada acerto com número próprio (sem lobos)'},
 alphaHunt:{visual:'some no escuro e lanças de raio azul ciano convergem de todos os ângulos em sequência, cada uma com número próprio, raio final colossal caindo do céu lançando em nocaute (sem mordidas nem olhos)'},
 fullMoonHowl:{visual:'cenário escurece, lua cheia aparece só durante o ultimate, ele uiva e uma chuva de raios azul ciano cai da lua em sequência, cada raio um acerto; em Night Lauren City usa a lua EXISTENTE brilhando em azul ciano, SEM segunda lua; cenário volta ao normal depois (sem matilha)',nightLaurenCityUseExistingMoon:true},
 raijuWolfKing:{visual:'tempestade colossal de raios azul ciano atrás dele, INTEIRA NA TELA SEM CORTAR, coluna-mestre com coroa de ramificações disparando rajada azul ciano colossal cobrindo a arena, oponente em nocaute (sem lobo)',wholeStormOnScreen:true,neverCut:true},
 dragonBreath:{visual:'abre as asas vermelho inferno, sobe um pouco e cospe rajada de energia vermelha inferno pela boca em linha reta, empurrando o oponente até a parede com faíscas e calor'},
 wingStorm:{visual:'bate as asas com força e onda de vento vermelho inferno com lâminas de energia cortando de longe, cada lâmina com número próprio'},
 dragonDive:{visual:'sobe voando de asas abertas e mergulha em diagonal envolto em energia vermelha inferno, garras arrastando o oponente pelo chão com rastro de fogo e faíscas'},
 moonPiercer:{visual:'Spin Dash vermelho inferno QUICANDO e acelerando até virar projétil colossal de energia perfurando tudo no caminho, igual perfurou a lua contra Z, oponente em nocaute'},
 destructionBreath:{visual:'energia da destruição pura preta e vermelha inferno concentrando nas mãos e na boca ao mesmo tempo, feixe colossal apagando tudo que toca, cenário tremendo e rachando ao redor do feixe, oponente em nocaute'},
 creationAndDestruction:{visual:'um lado All Life dourada de criação, outro destruição preta/vermelha; junta as duas e molda dragão colossal de energia atrás dele INTEIRO NA TELA SEM CORTAR, rajada misturada das duas energias cobrindo a arena, oponente em nocaute',wholeDragonOnScreen:true,neverCut:true},
 vontadeDoMonarca:{visual:'comando com porcentagem da voz do Criador, eco cósmico e anéis de voz na cor da forma, oponente trava um instante curto aberto pra apanhar'},
 rewindOnKO:{visual:'botão "Rebobinar? Sim. Não." com contagem de 10 segundos; escolhendo Sim, tela congela e escurece nas bordas, relógio enorme de raios na cor da forma com ponteiros girando pra trás, cenário rebobina, rastros voltam como fita, levanta com 1/3 da vida zoando; sem escolher vale Não'},
 entry:{visual:'entra em Spin Dash QUICANDO pelo cenário na cor da forma, para na frente da câmera, desenrola rindo, ajeita os óculos de espiral na testa e entra na guarda zoando, sem mudar tempo nem coreografia'},
 victory:{visual:'sentado na própria cauda enrolada como cadeira, fone no ouvido, rindo e balançando a perna, zoando o oponente caído, na cor da forma'},
 dash:{visual:'Spin Dash QUICANDO rápido pra frente ou pra trás na cor/energia da forma, rastro de raio, volta em guarda'}
};

/* ================================================================
 * CAMADA VISUAL — só desenho, nenhuma regra de luta aqui.
 * ================================================================ */
var TAU=Math.PI*2,PI=Math.PI;
function c1(x){return x<0?0:x>1?1:x;}
function mix(a,b,t){return a+(b-a)*t;}
function ss(a,b,x){x=c1((x-a)/((b-a)||1e-6));return x*x*(3-2*x);}
function bell(a,b,c,d,u){return ss(a,b,u)*(1-ss(c,d,u));}
/* Ruído determinístico: pausa e hitstop congelam o raio de verdade. */
function rnd(n){n=Math.sin(n*127.1+3.7)*43758.5453;return n-Math.floor(n);}
function rgb(h){return[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];}
function pal(ink,deep,main,light,core,inv){return{ink:rgb(ink),deep:rgb(deep),main:rgb(main),light:rgb(light),core:rgb(core),inv:!!inv};}
function formPal(f,ink){var F=FORMS[f];return pal(ink,F.colorDeep,F.color,F.colorLight,F.spinDash.core);}
/* ink = contorno escuro da própria cor: dá contraste em qualquer
 * cenário sem borda branca. creation/destruction só são usadas nos
 * ultimates do Dragon que pedem essas energias. */
var PALS={
 base:formPal('base',0x241200),
 wolf:formPal('wolf',0x00141f),
 dragon:formPal('dragon',0x14060a),
 bomb:pal(0x241200,FORMS.base.colorDeep,FORMS.base.color,FORMS.base.colorLight,FORMS.base.colorLight),
 creation:pal(0x2a1a00,0xb07a10,0xffd54f,0xffe9a8,0xffd54f),
 destruction:pal(0x050102,0xff2200,0x14060a,0xff5533,0x14060a,true)
};
/* Pedro, 24/12/2026: NENHUM lobo/fera desenhado nos efeitos do
 * Yellow. Cada golpe que tinha fera virou RAIOS PODEROSOS na cor
 * da forma, cada um com desenho proprio (lanca, espiral, serpente
 * de chao, lancas convergentes, chuva da lua, tempestade colossal).
 * Dano, tempo, alcance, nomes e multi-acerto intactos. */
/* Momento VISUAL de cada acerto dentro do cine (0..1). Provisório:
 * serve pra sincronizar número/som com o desenho. */
var ULT_BEATS={
 infiniteSpeed:{from:0.10,to:0.70,last:0.82},
 kaminariBomb:{last:0.60},rakurai:{last:0.62},
 alphaHunt:{from:0.12,to:0.66,last:0.80},
 fullMoonHowl:{from:0.38,to:0.76,last:0.85},
 raijuWolfKing:{last:0.62},moonPiercer:{last:0.55},
 destructionBreath:{last:0.48},creationAndDestruction:{last:0.64}
};
/* Durações sem valor aprovado no arquivo (entrada e rebobinar) são
 * só padrão PROVISÓRIO: passe {dur:segundos} com o tempo do jogo. */
var MISC={
 dash:{dur:SPIN_DASH.dash.duration,reach:SPIN_DASH.dash.distance,power:0.6},
 grab:{dur:YELLOW_MOVEMENT.grab.dur,reach:1.0,power:0.9},
 entry:{dur:2.2,reach:1.0,power:0.6,provisional:true},
 victory:{dur:1.0,reach:1.0,power:0.4,loop:true},
 rewindOnKO:{dur:2.4,reach:1.0,power:1.0,provisional:true}
};
function findMove(id,form){
 if(YELLOW_BASICS[id])return YELLOW_BASICS[id];
 var sp=YELLOW_SPECIALS[form];if(sp&&sp[id])return sp[id];
 var us=YELLOW_ULTIMATES[form]||[];for(var i=0;i<us.length;i++)if(us[i].id===id)return us[i];
 return MISC[id]||null;
}
/* Instante visual (0..1) de cada acerto, na ordem de hits[]. */
function hitMoments(id,form){
 var d=findMove(id,form),r=[],i,n,b;if(!d||!d.hits)return r;n=d.hits.length;b=ULT_BEATS[id];
 for(i=0;i<n;i++){
  if(b)r.push(i===n-1?b.last:(n<3?b.from:mix(b.from,b.to,i/(n-2))));
  else r.push(mix(d.a0,d.a1,(i+0.5)/n));
 }
 return r;
}
/* Vida por cima da pose já amostrada, sem mexer nas chaves
 * aprovadas. Chamar DEPOIS de sampleKeys, todo frame. sec recebe
 * ângulos pra cauda e asas, que não têm chave em POSE_KEYS. */
function livePose(out,state,t,form,sec){
 var b=Math.sin(t*9.4),h=Math.sin(t*4.7+0.6),r=Math.sin(t*17);
 if(state==='guard'){
  out.hipsY+=0.010*b;out.spinePitch+=0.018*b;out.headPitch-=0.014*b;out.hipsRoll+=0.012*h;
  out.armPL+=0.030*b;out.armPR-=0.026*h;out.foreL+=0.022*h;out.foreR+=0.024*b;
 }else if(state==='walk'){
  out.hipsRoll+=0.022*Math.sin(t*8);out.spineYaw+=0.030*Math.sin(t*8);out.headPitch-=0.010*b;
 }else if(state==='run'){
  out.spinePitch+=0.09;out.headPitch-=0.07;out.hipsY-=0.015*Math.abs(r);out.hipsRoll+=0.028*r;
 }else if(state==='jump'){
  out.spinePitch-=0.05;out.armPL+=0.10;out.armPR+=0.08;out.headPitch+=0.03;
 }else if(state==='block'){
  out.hipsY-=0.018;out.spinePitch+=0.010*r;out.hipsRoll+=0.006*r;
 }else if(state==='hurt'){
  out.headPitch-=0.08;out.spineYaw+=0.03*r;out.armPL-=0.06;out.armPR-=0.06;
 }
 if(sec){
  var sp=state==='run'?1.7:1;
  sec.tail=0.26*Math.sin(t*5.2*sp);sec.tailTip=0.38*Math.sin(t*5.2*sp-1.1);
  sec.wing=form==='dragon'?0.50+0.07*b:0;
 }
 return out;
}

function createYellowFX(THREE,scene,opts){
 opts=opts||{};
 var MAXQ=Math.min(16000,opts.maxQuads||1800),MAXP=opts.maxParticles||64,MAXB=8;
 var cam=opts.camera||null,floorY=opts.floorY||0,backD=opts.backDepth||1.4;
 var i,nq=0,T=0,FL=0,Q=1,ema=0.016,SD=1,SH=0,dead=false;
 var form='base',P=PALS.base,D=1,stage='',moonObj=null;
 var S={x:0,y:0,z:0,d:1,px:0},FO={on:false,x:0,y:0,z:0,h:1.7},A={x:0,y:0,z:0},AN={x:0,y:0,z:0};
 var zB=0,zD=0,zM=0,zF=0,cur=null,over=0,ambT=0;

 /* ---------- lote único: raio, rastro, fera, dragão, faísca ---------- */
 var pos=new Float32Array(MAXQ*12),col=new Uint8Array(MAXQ*16),idx=new Uint16Array(MAXQ*6);
 for(i=0;i<MAXQ;i++){var v=i*4,o=i*6;idx[o]=v;idx[o+1]=v+1;idx[o+2]=v+2;idx[o+3]=v;idx[o+4]=v+2;idx[o+5]=v+3;}
 var geo=new THREE.BufferGeometry();
 var aPos=new THREE.BufferAttribute(pos,3),aCol=new THREE.BufferAttribute(col,4,true);
 aPos.setUsage(THREE.DynamicDrawUsage);aCol.setUsage(THREE.DynamicDrawUsage);
 geo.setAttribute('position',aPos);geo.setAttribute('aCol',aCol);geo.setIndex(new THREE.BufferAttribute(idx,1));
 /* Alfa pré-multiplicado: o mesmo draw call mistura brilho (alfa 0)
  * e tinta escura de contorno (alfa 1). */
 var mat=new THREE.ShaderMaterial({
  vertexShader:'attribute vec4 aCol;varying vec4 vC;void main(){vC=aCol;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'varying vec4 vC;void main(){gl_FragColor=vC;}',
  transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,
  blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
 mat.toneMapped=false;
 var batch=new THREE.Mesh(geo,mat);batch.frustumCulled=false;batch.visible=false;batch.renderOrder=opts.renderOrder||20;scene.add(batch);

 /* ---------- esfera do Spin Dash: espiral dos óculos dele ---------- */
 function v3(){return new THREE.Vector3();}
 var U={uMain:{value:v3()},uDeep:{value:v3()},uLight:{value:v3()},uCore:{value:v3()},uInk:{value:v3()},uSpin:{value:0},uCoreR:{value:0.42}};
 var bGeo=new THREE.SphereGeometry(1,20,14);
 var bMat=new THREE.ShaderMaterial({uniforms:U,
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:[
   'uniform vec3 uMain,uDeep,uLight,uCore,uInk;uniform float uSpin,uCoreR;varying vec3 vP;',
   'void main(){',
   ' float r=length(vP.xy);float a=atan(vP.y,vP.x)+uSpin;',
   ' float s=sin(a*3.0+r*9.0);float core=1.0-smoothstep(uCoreR-0.07,uCoreR+0.07,r);',
   ' vec3 c=mix(uMain,uDeep,smoothstep(0.15,0.75,s)*0.75);',
   ' c=mix(c,uLight,smoothstep(0.80,1.0,-s)*0.55);',
   ' c=mix(c,uCore*(0.86+0.14*s),core);',
   ' c=mix(c,uInk,smoothstep(0.86,0.97,r));',
   ' gl_FragColor=vec4(c,1.0);}'].join('\n')});
 bMat.toneMapped=false;
 var ball=new THREE.Mesh(bGeo,bMat);ball.visible=false;ball.frustumCulled=false;scene.add(ball);
 var ballPal=null,spin=0;
 function setBallPal(p){if(ballPal===p)return;ballPal=p;U.uMain.value.fromArray(p.main);U.uDeep.value.fromArray(p.deep);U.uLight.value.fromArray(p.light);U.uCore.value.fromArray(p.core);U.uInk.value.fromArray(p.ink);}

 /* ---------- primitivas ---------- */
 function vert(o,x,y,z,c,a,k){var p=o*3,r=o*4,m=c1(a)*255;pos[p]=x;pos[p+1]=y;pos[p+2]=z;col[r]=c[0]*m;col[r+1]=c[1]*m;col[r+2]=c[2]*m;col[r+3]=m*(1-k);}
 function quad(ax,ay,ac,aa,bx,by,bc,ba,cx,cy,cc,ca,dx,dy,dc,da,k,z){
  if(nq>=MAXQ)return;var o=nq*4;nq++;
  vert(o,ax,ay,z,ac,aa,k);vert(o+1,bx,by,z,bc,ba,k);vert(o+2,cx,cy,z,cc,ca,k);vert(o+3,dx,dy,z,dc,da,k);}
 var TX=new Float32Array(48),TY=new Float32Array(48),TW=new Float32Array(48),TA=new Float32Array(48);
 function tp(i,x,y,w,a){TX[i]=x;TY[i]=y;TW[i]=w;TA[i]=a;}
 function tube(n,cm,am,ce,ae,k,z,g){
  var i,a,b,dx,dy,l,w,nx,ny,X,Y,al,px=0,py=0,pnx=0,pny=0,pa=0;
  for(i=0;i<n;i++){
   a=i?i-1:0;b=i<n-1?i+1:i;dx=TX[b]-TX[a];dy=TY[b]-TY[a];l=Math.sqrt(dx*dx+dy*dy)||1;
   w=Math.max(0,TW[i]+g);nx=-dy/l*w;ny=dx/l*w;X=TX[i];Y=TY[i];al=TA[i];
   if(i){
    quad(px,py,cm,am*pa,X,Y,cm,am*al,X+nx,Y+ny,ce,ae*al,px+pnx,py+pny,ce,ae*pa,k,z);
    quad(px,py,cm,am*pa,X,Y,cm,am*al,X-nx,Y-ny,ce,ae*al,px-pnx,py-pny,ce,ae*pa,k,z);
   }
   px=X;py=Y;pnx=nx;pny=ny;pa=al;
  }}
 /* Energia em 3 camadas: contorno escuro, cor da forma, miolo claro. */
 function lay(n,p,a,z,w){
  if(p.inv){tube(n,p.deep,a*0.9,p.deep,0,0.35,z,w*0.75);tube(n,p.ink,a,p.ink,a*0.75,0,z,0);return;}
  tube(n,p.ink,a*0.55,p.ink,0,0,z,w*0.7);
  tube(n,p.main,a,p.main,a*0.25,0.30,z,0);
  if(w>0.018)tube(n,p.light,a*0.9,p.light,0,0.35,z,-w*0.5);}
 function bolt(x0,y0,x1,y1,w,n,j,seed,p,a,z){
  if(Q<1)n=Math.max(4,n-2);
  var dx=x1-x0,dy=y1-y0,l=Math.sqrt(dx*dx+dy*dy)||1,i,k,f;
  for(i=0;i<n;i++){k=i/(n-1);f=(rnd(seed+i*7.3)*2-1)*j*Math.min(1,5*k*(1-k));tp(i,x0+dx*k-dy/l*f,y0+dy*k+dx/l*f,w*(1-0.45*k),1);}
  lay(n,p,a,z,w);}
 function streak(x0,y0,x1,y1,w,p,a,z){tp(0,x0,y0,0,0);tp(1,mix(x0,x1,0.7),mix(y0,y1,0.7),w,0.8);tp(2,x1,y1,w*0.35,1);lay(3,p,a,z,w);}
 function arc(x,y,rx,ry,a0,a1,w,n,p,a,z){var i,k,g;for(i=0;i<n;i++){k=i/(n-1);g=mix(a0,a1,k);tp(i,x+Math.cos(g)*rx,y+Math.sin(g)*ry,w*Math.sin(PI*k),1);}lay(n,p,a,z,w);}
 function ring(x,y,rx,ry,w,p,a,z,n){
  if(a<=0||rx<=0)return;n=Q<1?Math.round(n*0.65):n;
  var i,g,c,s,pc=1,ps=0,ix=Math.max(0,rx-w),iy=Math.max(0,ry-w*ry/rx),ox=rx+w*0.35,oy=ry+w*0.35*ry/rx,m=p.inv?p.deep:p.main;
  for(i=1;i<=n;i++){g=i/n*TAU;c=Math.cos(g);s=Math.sin(g);
   quad(x+pc*ix,y+ps*iy,m,0,x+c*ix,y+s*iy,m,0,x+c*rx,y+s*ry,m,a,x+pc*rx,y+ps*ry,m,a,0.30,z);
   quad(x+pc*rx,y+ps*ry,p.ink,a*0.7,x+c*rx,y+s*ry,p.ink,a*0.7,x+c*ox,y+s*oy,p.ink,0,x+pc*ox,y+ps*oy,p.ink,0,0,z);
   pc=c;ps=s;}}
 function disc(x,y,rx,ry,ca,aa,cb,ab,k,z,n){var i,g,h,f=TAU/n;for(i=0;i<n;i+=2){g=i*f;h=g+f;quad(x,y,ca,aa,x+Math.cos(g)*rx,y+Math.sin(g)*ry,cb,ab,x+Math.cos(h)*rx,y+Math.sin(h)*ry,cb,ab,x+Math.cos(h+f)*rx,y+Math.sin(h+f)*ry,cb,ab,k,z);}}
 function orb(x,y,r,p,a,z){
  if(p.inv){disc(x,y,r*1.5,r*1.5,p.deep,a,p.deep,0,0.4,z,12);disc(x,y,r,r,p.ink,a,p.ink,a*0.9,0,z,12);return;}
  disc(x,y,r*1.45,r*1.45,p.ink,a*0.7,p.ink,0,0,z,10);disc(x,y,r,r,p.main,a,p.deep,a*0.7,0.25,z,10);disc(x,y,r*0.45,r*0.45,p.light,a,p.main,a*0.5,0.3,z,8);}

 /* ---------- enquadramento: garante criatura inteira na tela ---------- */
 var va=v3(),vb=v3(),cp=v3(),VW={l:0,r:0,b:0,t:0},FT={x:0,y:0,s:1},OP={x:0,y:0};
 function corner(nx,ny,z){va.set(nx,ny,-1).unproject(cam);vb.set(nx,ny,1).unproject(cam);var t=(z-va.z)/((vb.z-va.z)||1e-6);OP.x=va.x+(vb.x-va.x)*t;OP.y=va.y+(vb.y-va.y)*t;}
 function view(z){
  if(!cam){VW.l=S.x-3.6;VW.r=S.x+3.6;VW.b=floorY-0.3;VW.t=floorY+3.6;return;}
  corner(-1,-1,z);VW.l=OP.x;VW.b=OP.y;corner(1,1,z);VW.r=OP.x;VW.t=OP.y;
  corner(-1,1,z);VW.l=Math.max(VW.l,OP.x);VW.t=Math.min(VW.t,OP.y);corner(1,-1,z);VW.r=Math.min(VW.r,OP.x);VW.b=Math.max(VW.b,OP.y);}
 /* Leva um ponto pra outro plano Z mantendo o lugar dele na tela. */
 function toPlane(x,y,z,zz){OP.x=x;OP.y=y;if(!cam||!cam.isPerspectiveCamera)return;cp.setFromMatrixPosition(cam.matrixWorld);var d=z-cp.z;if(Math.abs(d)<1e-4)return;var t=(zz-cp.z)/d;OP.x=cp.x+(x-cp.x)*t;OP.y=cp.y+(y-cp.y)*t;}
 function fit(bw,bh,cx,z,fw,fh){
  view(z);var m=(VW.t-VW.b)*0.05,b=Math.max(VW.b+m,floorY+0.03),W=VW.r-VW.l-2*m,H=VW.t-m-b;
  var s=Math.max(0.05,Math.min(W*fw/bw,H*fh/bh)),h=s*bw/2;
  FT.s=s;FT.x=Math.max(VW.l+m+h,Math.min(VW.r-m-h,cx));FT.y=b+(H-s*bh)*0.35;}
 function dark(a,p){if(a<=0)return;view(zD);var w=VW.r-VW.l,h=VW.t-VW.b,l=VW.l-w*0.4,r=VW.r+w*0.4,b=VW.b-h*0.4,t=VW.t+h*0.4;quad(l,b,p.ink,a*0.75,r,b,p.ink,a*0.75,r,t,p.ink,a,l,t,p.ink,a,0,zD);}
 function vignette(a,p){
  if(a<=0)return;var z=S.z+0.9;view(z);var l=VW.l,r=VW.r,b=VW.b,t=VW.t,w=(r-l)*0.24,h=(t-b)*0.24,g=(r-l)*0.3,e=(t-b)*0.3,c=p.ink;
  quad(l-g,b-e,c,a,l-g,t+e,c,a,l+w,t-h,c,0,l+w,b+h,c,0,0,z);quad(r+g,b-e,c,a,r+g,t+e,c,a,r-w,t-h,c,0,r-w,b+h,c,0,0,z);
  quad(l-g,b-e,c,a,r+g,b-e,c,a,r-w,b+h,c,0,l+w,b+h,c,0,0,z);quad(l-g,t+e,c,a,r+g,t+e,c,a,r-w,t-h,c,0,l+w,t-h,c,0,0,z);}
 function shake(v){if(v>SH)SH=v;}

 /* ---------- faíscas: pool fixo ---------- */
 var pX=new Float32Array(MAXP),pY=new Float32Array(MAXP),pVX=new Float32Array(MAXP),pVY=new Float32Array(MAXP),pL=new Float32Array(MAXP),pM=new Float32Array(MAXP),pS=new Float32Array(MAXP),pP=new Array(MAXP),pN=0;
 for(i=0;i<MAXP;i++)pP[i]=PALS.base;
 function emit(x,y,n,sp,bx,by,p,sz){
  n=Math.ceil(n*Q);for(var j=0;j<n;j++){var g=rnd(++SD)*TAU,s=sp*(0.35+0.65*rnd(++SD)),q=pN;pN=(pN+1)%MAXP;
   pX[q]=x;pY[q]=y;pVX[q]=Math.cos(g)*s+bx;pVY[q]=Math.sin(g)*s+by;pM[q]=pL[q]=0.18+0.24*rnd(++SD);pS[q]=sz*(0.6+0.6*rnd(++SD));pP[q]=p;}}
 function drawParticles(dt){
  /* Dragon: brasa que sobe. Base e Wolf: faísca que cai e quica. */
  var g=form==='dragon'?1.4:-7.5,j,l,k,x,y,dx,dy,w,p;
  for(j=0;j<MAXP;j++){
   if(pL[j]<=0)continue;pL[j]-=dt;if(pL[j]<=0)continue;
   pVY[j]+=g*dt;pX[j]+=pVX[j]*dt;pY[j]+=pVY[j]*dt;if(pY[j]<floorY+0.02){pY[j]=floorY+0.02;pVY[j]=Math.abs(pVY[j])*0.45;}
   k=pL[j]/pM[j];x=pX[j];y=pY[j];dx=pVX[j];dy=pVY[j];l=Math.sqrt(dx*dx+dy*dy)||1;w=pS[j]*k;p=pP[j];
   var nx=-dy/l*w,ny=dx/l*w,tx=x-dx*0.035,ty=y-dy*0.035,cA=p.inv?p.deep:p.light,cB=p.inv?p.ink:p.main;
   quad(x+nx,y+ny,cA,k,x-nx,y-ny,cA,k,tx-nx*0.2,ty-ny*0.2,cB,k*0.4,tx+nx*0.2,ty+ny*0.2,cB,k*0.4,0.25,zF);}}

 /* ---------- rastro com histórico real do osso ou da esfera ---------- */
 var NT=14,hX=new Float32Array(NT),hY=new Float32Array(NT),nt=0;
 function track(x,y,dt){
  if(nt&&Math.abs(x-hX[nt-1])>1.8)nt=0;
  if(nt&&dt<=0)return;
  if(nt<NT){hX[nt]=x;hY[nt]=y;nt++;return;}
  for(var j=1;j<NT;j++){hX[j-1]=hX[j];hY[j-1]=hY[j];}hX[NT-1]=x;hY[NT-1]=y;}
 function trail(w,p,a,z){if(nt<3)return;for(var j=0;j<nt;j++){var k=j/(nt-1);tp(j,hX[j],hY[j],w*k,k);}lay(nt,p,a,z,w);}

 /* ---------- ossos: do jogo, ou aproximação pela altura dele ---------- */
 var FB={handR:[0.42,0.86],handL:[0.34,0.80],footR:[0.35,0.25],footL:[0.30,0.06],head:[0.14,1.22],tail:[-0.48,0.62],body:[0,0.72]};
 function an(name){var f=FB[name]||FB.body;AN.x=S.x+S.d*f[0];AN.y=S.y+f[1];AN.z=S.z;if(opts.anchor)opts.anchor(name,AN);}

 /* ---------- criaturas em coordenada local ---------- */
 var OX=0,OY=0,OS=1,OD=1,OC=1,ON=0,PASS=0,PP=P,AA=1,ZZ=0,MX=0,MY=0;
 function at(x,y,s,d,rot){OX=x;OY=y;OS=s;OD=d;OC=Math.cos(rot);ON=Math.sin(rot);}
 function gx(x,y){return OX+OD*(x*OC-y*ON)*OS;}
 function gy(x,y){return OY+(x*ON+y*OC)*OS;}
 function lp(i,x,y,w){tp(i,gx(x,y),gy(x,y),w*OS,1);}
 function limb(n,c,e){if(PASS)tube(n,c||PP.main,AA,e||PP.deep,AA,0.10,ZZ,0);else tube(n,PP.ink,AA*0.9,PP.ink,AA*0.9,0,ZZ,0.034*OS);}
 function thorn(x0,y0,x1,y1,w,c){lp(0,x0,y0,w);lp(1,x1,y1,0);limb(2,c,c);}
 /* Lanca de raio horizontal: raio-mestre grosso com garfos
  * ramificando pra tras, nucleo brilhante na ponta. */
 function boltSpear(x,y,sc,d,p,a,z,seed){
  if(a<=0.01)return;var tx=x+d*0.95*sc,ty=y+0.10*sc,j;
  bolt(x-d*1.15*sc,y-0.05*sc,tx,ty,0.11*sc,12,0.20*sc,seed,p,a,z);
  bolt(x-d*0.85*sc,y+0.28*sc,tx-d*0.25*sc,ty+0.05*sc,0.045*sc,9,0.16*sc,seed+7,p,a*0.9,z);
  bolt(x-d*0.85*sc,y-0.30*sc,tx-d*0.25*sc,ty-0.05*sc,0.045*sc,9,0.16*sc,seed+13,p,a*0.9,z);
  for(j=0;j<3;j++)bolt(x-d*(0.15+0.30*j)*sc,y+(j-1)*0.16*sc,x-d*(0.75+0.30*j)*sc,y+(j-1)*0.52*sc,0.030*sc,7,0.14*sc,seed+j*5,p,a*0.85,z);
  orb(tx,ty,0.16*sc,p,a,z);ring(x-d*0.2*sc,floorY+0.03,0.55*sc,0.09*sc,0.08*sc,p,a*0.8,zF,18);}
 /* Raio caindo do ceu: coluna vertical ramificada + impacto. */
 function skyBolt(x,yTop,yBot,w,p,a,z,seed){
  if(a<=0.01)return;var j;
  bolt(x,yTop,x,yBot,w,11,0.22,seed,p,a,z);
  for(j=0;j<3;j++){var yy=mix(yTop,yBot,0.30+0.22*j);bolt(x,yy,x+(j%2?1:-1)*(0.45+0.18*j),yy-0.42,0.030,7,0.14,seed+j*7,p,a*0.85,z);}
  orb(x,yBot+0.08,w*1.5,p,a,z);ring(x,floorY+0.03,0.55,0.10,0.10,p,a*0.9,zF,20);}
 /* Tempestade colossal INTEIRA na tela (lugar do lobo rei):
  * coluna-mestre de raio, coroa de ramificacoes e nucleo que
  * dispara a rajada. Encaixe pela mesma fit() de antes. */
 function stormColossus(x,y,sc,d,rev,open,p,a,z){
  if(a<=0.01)return;var h=1.62*sc*(0.35+0.65*rev),cx=x,top=y+h,j,g;
  bolt(cx,top,cx,y+0.05,0.16*sc,14,0.30*sc,FL,p,a,z);
  bolt(cx-d*0.62*sc,top-0.35*sc,cx-d*0.55*sc,y+0.05,0.07*sc,11,0.22*sc,FL+3,p,a*0.9,z);
  bolt(cx+d*0.62*sc,top-0.35*sc,cx+d*0.55*sc,y+0.05,0.07*sc,11,0.22*sc,FL+6,p,a*0.9,z);
  for(j=0;j<7;j++){g=-1.15+0.38*j;bolt(cx,top-0.10*sc,cx+Math.sin(g)*1.25*sc,top-Math.abs(Math.cos(g))*0.55*sc+0.28*sc,0.045*sc,8,0.18*sc,FL+j*7,p,a*0.95,z);}
  for(j=0;j<3;j++)ring(cx,y+0.35*sc+j*0.42*sc,(0.95-0.18*j)*sc,(0.30-0.05*j)*sc,0.07*sc,p,a*(0.85-0.2*j),z,26);
  orb(cx+d*0.30*sc,y+1.02*sc,(0.20+0.55*open)*sc,p,a,z);
  MX=cx+d*0.55*sc;MY=y+1.02*sc;}
 function dsx(k){return -1.15+1.72*k;}
 function dsy(k){return mix(0.62+0.27*Math.sin(k*7.5-T*1.6)*(1-k*0.35),1.02,ss(0.72,1,k));}
 function dsw(k){return 0.025+0.145*Math.sin(PI*Math.min(1,k*0.62+0.02));}
 function dragonBody(p,n,N,tw,ph){
  PP=p;var i,k,y,w;
  for(PASS=0;PASS<2;PASS++){
   for(i=0;i<n;i++){k=i/(N-1);lp(i,dsx(k),dsy(k)+tw*Math.cos(k*13-T*3+ph),dsw(k)*(tw?0.72:1));}limb(n);
   for(i=1;i<n;i+=(Q<1?3:2)){k=i/(N-1);w=dsw(k)*(tw?0.72:1);y=dsy(k)+tw*Math.cos(k*13-T*3+ph)+w*0.8;thorn(dsx(k),y,dsx(k)-0.09,y+0.10+0.04*rnd(i+FL),0.034,PP.inv?PP.deep:PP.light);}
  }}
 function wing(p,rx,ry,a0,dir){
  PP=p;var f=0.16*Math.sin(T*4),j,x,y,l,px=0,py=0,mx,my,g;
  for(PASS=0;PASS<2;PASS++)for(j=0;j<4;j++){
   g=a0+dir*(j*0.30)+f*dir*0.6;l=0.84-0.09*j;x=rx+Math.cos(g)*l;y=ry+Math.sin(g)*l;
   if(j&&PASS===0){mx=rx+Math.cos(g-dir*0.15)*l*0.74;my=ry+Math.sin(g-dir*0.15)*l*0.74;
    quad(gx(rx,ry),gy(rx,ry),PP.deep,AA*0.85,gx(px,py),gy(px,py),PP.deep,AA*0.75,gx(mx,my),gy(mx,my),PP.ink,AA*0.8,gx(x,y),gy(x,y),PP.deep,AA*0.75,0.05,ZZ);}
   px=x;py=y;lp(0,rx,ry,0.035);lp(1,x,y,0.006);limb(2);}}
 /* Rakurai: serpente-trovão. Creation and Destruction: dois corpos
  * trançados numa cabeça só, uma asa de cada energia. */
 function dragon(x,y,s,d,rev,m,p,p2,a,z){
  if(a<=0.01)return;at(x,y,s,d,0);AA=a;ZZ=z;var N=Q<1?14:20,n=Math.max(3,Math.ceil(N*c1(rev))),i,k,q,hx=0.60,hy=1.04;
  if(p2&&rev>0.7){wing(p,-0.12,0.80,2.75,-1);wing(p2,0.02,0.80,0.55,1);}
  if(p2){dragonBody(p2,n,N,0.085,PI);dragonBody(p,n,N,0.085,0);}else dragonBody(p,n,N,0,0);
  if(rev>0.75){
   for(q=0;q<2;q++){k=q?0.68:0.34;PP=(q&&p2)||p;for(PASS=0;PASS<2;PASS++){var lx=dsx(k),ly=dsy(k);lp(0,lx,ly-0.06,0.06);lp(1,lx+0.09,ly-0.22,0.042);lp(2,lx+0.21,ly-0.25,0.022);limb(3);thorn(lx+0.20,ly-0.25,lx+0.31,ly-0.30,0.018,PP.light);thorn(lx+0.20,ly-0.24,lx+0.32,ly-0.22,0.018,PP.light);}}}
  if(rev>0.9){
   PP=p2||p;for(PASS=0;PASS<2;PASS++){lp(0,hx+0.02,hy-0.09,0.075);lp(1,hx+0.28,hy-0.14-m*0.6,0.05);lp(2,hx+0.50,hy-0.12-m,0.022);limb(3);thorn(hx+0.44,hy-0.12-m*0.9,hx+0.46,hy-0.03-m*0.9,0.018,PP.light);}
   PP=p;for(PASS=0;PASS<2;PASS++){
    for(i=0;i<6;i++){k=i/5;thorn(hx-0.02-0.05*i,hy+0.14-0.05*i,hx-0.26-0.06*i,hy+0.34-0.12*i+0.05*rnd(i+FL),0.045,PP.main);}
    lp(0,hx-0.06,hy,0.15);lp(1,hx+0.14,hy+0.06,0.15);lp(2,hx+0.36,hy+0.01,0.09);lp(3,hx+0.58,hy-0.01,0.05);limb(4);
    thorn(hx+0.04,hy+0.16,hx-0.26,hy+0.44,0.045,PP.light);thorn(hx+0.16,hy+0.17,hx-0.06,hy+0.48,0.040,PP.light);
    thorn(hx+0.50,hy-0.04,hx+0.49,hy-0.15,0.020,PP.light);thorn(hx+0.36,hy-0.06,hx+0.35,hy-0.16,0.020,PP.light);
    for(i=0;i<5;i++){k=i/4;lp(i,hx+0.54-0.42*k,hy+0.03+0.13*Math.sin(k*4-T*5)*k+0.10*k,0.014*(1-k)+0.004);}limb(5,PP.light);}
   disc(gx(hx+0.22,hy+0.08),gy(hx+0.22,hy+0.08),0.036*s,0.026*s,p.light,a,p.light,a,0.2,z,6);
  }
  if(n>6)bolt(gx(dsx(0.1),dsy(0.1)),gy(dsx(0.1),dsy(0.1)),gx(dsx(0.5),dsy(0.5)),gy(dsx(0.5),dsy(0.5)),0.018*s,8,0.16*s,FL+1,p,a*0.8,z);
  MX=gx(hx+0.52,hy-0.06-m*0.5);MY=gy(hx+0.52,hy-0.06-m*0.5);}
 /* Imagem residual do próprio Yellow: orelhas e cauda de raposa. */
 function ghost(x,y,d,p,a,z){
  if(a<=0.01)return;at(x,y,1,d,0);PP=p;AA=a;ZZ=z;var i,k;
  for(PASS=0;PASS<2;PASS++){
   for(i=0;i<5;i++){k=i/4;lp(i,-0.10-0.62*k,0.60+0.32*k,0.13*Math.sin(PI*(0.15+0.85*k)));}limb(5);
   lp(0,-0.05,0.60,0.085);lp(1,-0.26,0.34,0.06);lp(2,-0.48,0.08,0.036);limb(3,PP.deep);
   lp(0,0,0.60,0.085);lp(1,0.24,0.38,0.06);lp(2,0.18,0.05,0.036);limb(3);
   lp(0,-0.04,0.60,0.10);lp(1,0.05,0.80,0.125);lp(2,0.11,0.97,0.08);limb(3);
   lp(0,0.12,0.92,0.055);lp(1,0.36,0.92,0.048);lp(2,0.60,0.94,0.055);limb(3);
   thorn(0.08,1.18,0.00,1.42,0.055);thorn(0.22,1.18,0.22,1.41,0.05);
   lp(0,0.08,1.10,0.12);lp(1,0.25,1.10,0.115);limb(2);}}
 /* ---------- blocos de espetáculo ---------- */
 function beam(x0,y0,x1,y1,w,p,p2,a,z){
  if(a<=0.01)return;var n=Q<1?8:11,dx=x1-x0,dy=y1-y0,l=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/l,ny=dx/l,h,i,k,o,b,lanes=p2?2:1;
  for(h=0;h<lanes;h++){b=p2?(h?-0.34:0.34)*w:0;
   for(i=0;i<n;i++){k=i/(n-1);o=b*Math.cos(k*6-T*9);tp(i,x0+dx*k+nx*o,y0+dy*k+ny*o,w*(p2?0.72:1)*(0.30+0.70*ss(0,0.28,k))*(1+0.13*Math.sin(k*19-T*42+h)),1);}
   lay(n,h?p2:p,a,z,w*0.8);}
  for(h=0;h<2;h++){for(i=0;i<n;i++){k=i/(n-1);o=Math.sin(k*10-T*26+h*PI)*w*1.05*ss(0,0.2,k);tp(i,x0+dx*k+nx*o,y0+dy*k+ny*o,w*0.10,1);}lay(n,(h&&p2)||p,a*0.95,z,w*0.10);}
  ring(x0,y0,w*0.5,w*1.15,w*0.35,p,a*0.9,z,16);}
 function gather(x,y,r,k,p,a,z,n){var j,g,l;for(j=0;j<n;j++){g=j/n*TAU+T*3;l=r*(1.15-0.85*((k*3+j*0.37)%1));bolt(x+Math.cos(g)*l,y+Math.sin(g)*l,x,y,0.018+0.012*k,6,0.10*r,FL+j*9,p,a*0.85,z);}orb(x,y,(0.07+0.16*k)*r,p,a,z);}
 function clock(x,y,r,sx,p,a,aH,aM,z){
  if(a<=0.01||sx<0.02)return;var j,g,c,s,k;ring(x,y,r*sx,r,r*0.09,p,a,z,28);ring(x,y,r*0.80*sx,r*0.80,r*0.03,p,a*0.7,z,22);
  for(j=0;j<12;j++){g=j/12*TAU;c=Math.sin(g)*sx;s=Math.cos(g);k=j%3?0.88:0.78;tp(0,x+c*r*k,y+s*r*k,r*(j%3?0.014:0.026),1);tp(1,x+c*r*0.97,y+s*r*0.97,r*(j%3?0.014:0.026),1);tube(2,p.light,a,p.main,a,0.2,z,0);}
  bolt(x,y,x+Math.sin(aH)*r*0.48*sx,y+Math.cos(aH)*r*0.48,r*0.050,5,r*0.05,FL+2,p,a,z);
  bolt(x,y,x+Math.sin(aM)*r*0.76*sx,y+Math.cos(aM)*r*0.76,r*0.034,7,r*0.06,FL+5,p,a,z);orb(x,y,r*0.06,p,a,z);}
 function dome(x,R,p,a,z){
  if(a<=0.01||R<=0)return;var n=Q<1?12:18,i,g,c,s,pc=1,ps=0,y=floorY+0.02,H=R*0.92;
  for(i=1;i<n;i++){g=i/(n-1)*PI;c=Math.cos(g);s=Math.sin(g);quad(x,y,p.main,a*0.06,x+pc*R,y+ps*H,p.main,a*0.34,x+c*R,y+s*H,p.main,a*0.34,x,y,p.main,a*0.06,0.45,z);pc=c;ps=s;}
  for(i=0;i<n;i++){g=i/(n-1)*PI;s=1+0.045*(rnd(i*3+FL)*2-1);tp(i,x+Math.cos(g)*R*s,y+Math.sin(g)*H*s,R*0.035,1);}lay(n,p,a,z,R*0.035);
  for(i=0;i<5;i++){g=(0.12+0.19*i+0.05*rnd(i+FL))*PI;bolt(x,y+0.1,x+Math.cos(g)*R*0.96,y+Math.sin(g)*H*0.96,0.030+R*0.010,8,R*0.12,FL+i*11,p,a*0.85,z);}
  ring(x,y,R*1.08,R*0.14,R*0.10,p,a*0.9,z,22);}
 function cracks(x,R,p,a){for(var j=0;j<6;j++){var s=j%2?1:-1,e=R*(0.45+0.55*rnd(j*5+2));bolt(x+s*0.1,floorY+0.03,x+s*e,floorY+0.03+0.10*rnd(j*9+1),0.030,8,0.09,j*31+4,p,a,zM);}}

 /* ---------- esfera em cena ---------- */
 function putBall(x,y,r,sq,p){setBallPal(p);ball.visible=true;ball.position.set(x,y,S.z);ball.scale.set(r*(1+sq),r*(1-sq),r);U.uSpin.value=spin;}
 function spinBall(x,y,r,sq,p,dt,rate){
  var mv=S.x-S.px,dir=Math.abs(mv)>0.002?(mv>0?1:-1):D,n=9,i,k,g;spin=(spin+dt*rate*dir)%(TAU*8);putBall(x,y,r,sq,p);
  /* imagens residuais, só cor da forma */
  for(i=Math.max(0,nt-10);i<nt-2;i+=3){k=(i+1)/nt;disc(hX[i],hY[i],r*0.92*k,r*0.92*k,p.deep,0.10*k,p.main,0.42*k,0.25,zM,12);}
  /* cauda enrolada girando junto; base com ponta preta */
  for(i=0;i<n;i++){k=i/(n-1);g=-spin*0.9+dir*k*2.3;tp(i,x+Math.cos(g)*r*(1.08+0.20*k),y+Math.sin(g)*r*(1.08+0.20*k)*(1-sq),r*0.24*Math.sin(PI*(0.10+0.90*k)),1);}
  tube(n,p.ink,0.95,p.ink,0.95,0,zM,r*0.07);tube(n,p.main,1,p.deep,1,0.08,zM,0);
  if(form!=='wolf'){for(i=0;i<4;i++){TX[i]=TX[n-4+i];TY[i]=TY[n-4+i];TW[i]=TW[n-4+i];TA[i]=1;}tube(4,p.ink,1,p.ink,1,0,zM,0.004);}
  for(i=0;i<3;i++){g=rnd(FL+i*3)*TAU;bolt(x+Math.cos(g)*r*0.95,y+Math.sin(g)*r*0.95,x+Math.cos(g+0.9)*r*1.55,y+Math.sin(g+0.9)*r*1.45,0.020,6,r*0.28,FL+i*17,p,0.95,zF);}}
 /* Quique em parábola com amassada no contato: cada batida é lida. */
 function bounceBall(m,b,n,h,r,dt,p){
  var ph=c1(b)*n,q=Math.min(n-1,Math.floor(ph)),f=ph-q,e=Math.min(f,1-f),sq=0.28*(1-ss(0,0.17,e)),x=S.x,y=floorY+r*(1-sq)+h*4*f*(1-f);
  track(x,y,dt);if(q>m.beat){m.beat=q;burst(2,x,floorY+0.03,0.7+r,p);emit(x,floorY+0.05,5,2.2,0,1.6,p,0.020);}
  trail(r*0.55,p,0.85,zM);spinBall(x,y,r,sq,p,dt,38);fx.hideModel=true;}

 /* ---------- impactos: pool fixo ---------- */
 var BU=[];for(i=0;i<MAXB;i++)BU.push({on:false,k:0,t:0,d:1,x:0,y:0,w:1,p:PALS.base,s:0,dir:1});var bN=0;
 function burst(k,x,y,w,p){var b=BU[bN];bN=(bN+1)%MAXB;b.on=true;b.k=k;b.t=0;b.d=k===3?0.42:k===4?0.46:k===2?0.22:0.26;b.x=x;b.y=y;b.w=w;b.p=p;b.s=++SD*3.3;b.dir=D;}
 function drawBursts(dt){
  for(var j=0;j<MAXB;j++){var b=BU[j];if(!b.on)continue;b.t+=dt;var u=b.t/b.d;if(u>=1){b.on=false;continue;}
   var p=b.p,e=1-(1-u)*(1-u),f=1-u,w=b.w,q,g,l;
   if(b.k===2){ring(b.x,b.y,0.55*w*e+0.05,0.10*w*e+0.01,0.12*w,p,f,zF,18);continue;}
   if(b.k===3){dome(b.x,w*ss(0,0.4,u),p,1-ss(0.45,1,u),zF);continue;}
   if(b.k===4){ring(b.x,b.y,1.1*w*e,1.1*w*e,0.20,p,f,zM,26);for(q=0;q<5;q++){g=q/5*TAU+b.s;bolt(b.x+Math.cos(g)*0.3,b.y+Math.sin(g)*0.3,b.x+Math.cos(g)*1.2*w*e,b.y+Math.sin(g)*1.2*w*e,0.035*f+0.008,7,0.16,b.s+q*5,p,f,zM);}continue;}
   if(b.k===1){arc(b.x,b.y,-b.dir*(0.22+0.20*e)*w,(0.40+0.20*e)*w,-1.15,1.15,0.06*w,9,p,f,zF);continue;}
   for(q=0;q<6;q++){g=b.s+q/6*TAU;l=w*(0.35+0.45*rnd(b.s+q))*e;streak(b.x+Math.cos(g)*l*0.25,b.y+Math.sin(g)*l*0.25,b.x+Math.cos(g)*l,b.y+Math.sin(g)*l,0.055*w*f,p,f,zF);}
   ring(b.x,b.y,0.55*w*e,0.55*w*e,0.10*w,p,f*0.9,zF,18);
   disc(b.x,b.y,0.17*w*f,0.17*w*f,p.light,f*0.9,p.main,0,0.3,zF,8);
   /* cada forma marca o corpo do seu jeito */
   if(form==='wolf')for(q=-1;q<2;q++)bolt(b.x,b.y,b.x+b.dir*(0.75-0.15*Math.abs(q))*w*e,b.y+q*0.55*w*e,0.045*w,8,0.16*w,b.s+q*7,p,f,zF);
   else if(form==='dragon'){streak(b.x-0.5*w*e,b.y+0.42*w*e,b.x+0.5*w*e,b.y-0.42*w*e,0.06*w*f,p,f,zF);streak(b.x-0.5*w*e,b.y-0.42*w*e,b.x+0.5*w*e,b.y+0.42*w*e,0.06*w*f,p,f,zF);}
   else{bolt(b.x,b.y,b.x+b.dir*0.8*w*e,b.y+0.5*w*e,0.035*w,6,0.18*w,b.s,p,f,zF);bolt(b.x,b.y,b.x+b.dir*0.7*w*e,b.y-0.45*w*e,0.030*w,6,0.18*w,b.s+9,p,f,zF);}
  }}
 function once(m,n){if(m.beat>=n)return false;m.beat=n;return true;}

 /* ---------- um desenho por golpe ---------- */
 function colossalShot(m,u,isWolf,p,p2){
  var rev=ss(0.04,0.38,u),out=1-ss(0.88,1,u),open=0.05+0.20*ss(0.42,0.56,u)*(1-ss(0.86,0.94,u)),ch=bell(0.40,0.56,0.58,0.62,u),sh=bell(0.57,0.63,0.84,0.92,u),k;
  dark(0.55*bell(0,0.12,0.88,1,u),p);toPlane(S.x,S.y,S.z,zB);
  if(isWolf){fit(2.75,1.62,OP.x,zB,0.92,0.95);stormColossus(FT.x,FT.y,FT.s,D,rev,open,p,rev*out,zB);}
  else{fit(2.75,1.75,OP.x,zB,0.92,0.95);dragon(FT.x,FT.y,FT.s,D,rev,open,p,p2,out,zB);}
  k=FT.s;if(ch>0){gather(MX,MY,0.50*k,ss(0.40,0.58,u),p,ch,zB,p2?3:5);if(p2)gather(MX,MY,0.42*k,ss(0.40,0.58,u),p2,ch*0.9,zB,3);}
  if(sh>0){
   var mx=MX,my=MY;toPlane(A.x,A.y,S.z,zB);var tx=OP.x,ty=OP.y;view(zB);var ex=D>0?VW.r+0.6:VW.l-0.6;
   if((tx-mx)*D<0.4)tx=mx+D*0.4;ty=my+(ty-my)*Math.min(1.6,(ex-mx)/((tx-mx)||1e-3));ty=Math.max(floorY+0.25,ty);
   beam(mx,my,mix(mx,ex,ss(0.57,0.66,u)),mix(my,ty,ss(0.57,0.66,u)),0.30*k,p,p2,sh,zB);
   shake(0.09*sh);bolt(A.x-0.5,A.y+0.5,A.x+0.5,A.y-0.5,0.035,8,0.3,FL+3,p,sh*0.8,zF);
   if(m.dt>0&&rnd(FL)>0.4)emit(A.x,A.y,2,4,D*3,1,(p2&&rnd(FL+1)>0.5)?p2:p,0.026);}}
 var DRAW={
  basic:function(m,u,dt){
   var d=m.def,e=bell(d.a0-0.14,d.a0,d.a1,Math.min(1,d.a1+0.22),u),w=(d.trailW||0.08)*(0.65+0.55*d.power),i,x,y,k;
   an(d.anchor);x=AN.x;y=AN.y;track(x,y,dt);if(e<=0)return;
   trail(w,P,e,zM);orb(x,y,0.055+0.070*d.power,P,e,zF);
   for(i=0;i<1+Math.round(d.power*2);i++){k=rnd(FL+i*5)*TAU;bolt(x,y,x+Math.cos(k)*0.32*d.power,y+Math.sin(k)*0.32*d.power,0.014+0.008*d.power,5,0.10,FL+i*7,P,e,zF);}
   if(u>=d.a0&&once(m,0))emit(x,y,4+d.power*8,2.4+2*d.power,D*2,m.id==='med'?2.4:0.6,P,0.016+0.010*d.power);
   if(m.id==='light')for(i=0;i<3;i++)streak(x-D*0.55,y+(i-1)*0.07,x+D*0.10,y+(i-1)*0.05,0.020,P,e*0.8,zM);
   else if(m.id==='heavy'){for(i=0;i<5;i++){k=0.30+i*0.24;streak(m.x0-D*0.25*rnd(i),S.y+k,S.x-D*0.05,S.y+k*0.96,0.045+0.020*(i%2),P,e*0.85,zM);}ring(x+D*0.06,y,0.07+0.16*ss(d.a0,d.a1,u),0.20+0.32*ss(d.a0,d.a1,u),0.08,P,e*(1-ss(d.a0,d.a1,u)),zF,16);}
   else if(m.id==='med'){k=ss(d.a0-0.1,d.a1,u);arc(S.x+D*0.15,S.y+0.55,D*0.95,0.62,-1.5,mix(-1.5,1.5,k),0.12,12,P,e*0.9,zF);}
   else if(m.id==='low'){streak(m.x0-D*0.2,floorY+0.05,x,floorY+0.05,0.050,P,e,zF);if(dt>0)emit(x,floorY+0.05,1,1.4,-D*2.2,1.5,P,0.018);}
   else if(m.id==='air'){an('body');k=AN.y;streak(AN.x-D*0.75,k+0.75,x+D*0.16,y-0.16,0.26,P,e*0.45,zM);arc(x,y,D*0.32,0.32,-2.0,0.6,0.05,8,P,e,zF);}},
  dash:function(m,u,dt){var d=SPIN_DASH.dash;bounceBall(m,u,d.bounces,d.bounceHeight,0.36,dt,P);},
  spinDash:function(m,u,dt){
   var d=SPIN_DASH.special,t=m.t,k;
   if(t<d.chargeDur){k=t/d.chargeDur;fx.hideModel=true;spinBall(S.x-D*0.05*Math.sin(t*70)*k,floorY+0.36*(1-0.10*k),0.36,0.10*k,P,dt,18+34*k);
    gather(S.x,floorY+0.36,0.75,k,P,0.55,zM,4);ring(S.x,floorY+0.03,0.40+0.30*k,0.07,0.10,P,0.8,zF,16);if(dt>0&&rnd(FL)>0.35)emit(S.x-D*0.25,floorY+0.05,2,1.5,-D*3.2,1.4,P,0.020);}
   else bounceBall(m,(t-d.chargeDur)/d.travelDur,d.bounces,d.bounceHeight,0.36,dt,P);},
  grab:function(m,u,dt){
   var e,nY=FO.y+FO.h*0.80,i;
   if(u<0.24){e=1-ss(0.10,0.24,u);for(i=0;i<4;i++)streak(m.x0,S.y+0.3+i*0.26,A.x+D*0.4,S.y+0.3+i*0.26,0.04,P,e,zM);}
   else if(u<0.44){e=bell(0.24,0.30,0.40,0.46,u);an('tail');for(i=0;i<7;i++){var k=i/6;tp(i,mix(AN.x,A.x,k),mix(AN.y,nY,k)+0.12*Math.sin(PI*k),0.075,1);}lay(7,P,e*0.8,zM,0.05);ring(A.x,nY,0.20,0.07,0.07,P,e,zF,14);ring(A.x,nY-0.07,0.19,0.065,0.06,P,e,zF,14);}
   else if(u<0.86){bounceBall(m,(u-0.44)/0.42,4,0.22,0.36,dt,P);streak(m.x0,floorY+0.05,S.x,floorY+0.05,0.05,P,0.8,zF);if(dt>0)emit(S.x,floorY+0.05,1,1.6,0,1.6,P,0.020);}
   else{e=1-ss(0.88,1,u);streak(S.x,S.y+0.7,A.x+D*0.9,A.y+0.4,0.11,P,e,zM);if(once(m,90))burst(4,S.x,S.y+0.7,0.6,P);}},
  thunderRush:function(m,u,dt){
   var d=m.def,n=d.passes,v=(u-d.a0)/(d.a1-d.a0),j,k,s,x0,y0,x1,y1,f;
   if(v<0){gather(S.x,S.y+0.7,0.8,ss(0,d.a0,u),P,0.8,zM,4);return;}
   if(v<1)fx.hideModel=true;
   for(j=0;j<n;j++){k=v*n-j;if(k<0)continue;s=j%2?-1:1;
    x0=j?A.x-D*s*0.95:m.x0;y0=A.y+(j%2?0.55:-0.45);x1=A.x+D*s*0.95;y1=A.y+(j%2?-0.45:0.55);f=1-ss(0.9,2.2,k);if(f<=0)continue;
    k=ss(0,0.75,k);bolt(x0,y0,mix(x0,x1,k),mix(y0,y1,k),0.085*f+0.012,10,0.16,j*41+FL*0.02,P,f,zF);streak(x0,y0,mix(x0,x1,k),mix(y0,y1,k),0.17*f,P,f*0.55,zM);
    if(once(m,j)){emit(A.x,A.y,8,3.4,D*s*3,0.6,P,0.024);shake(0.025);}}
   if(v>=1)ring(S.x,floorY+0.03,0.6*ss(d.a1,1,u)+0.1,0.10,0.10,P,1-ss(d.a1,1,u),zF,16);},
  raijuBreak:function(m,u,dt){
   var d=m.def,k,x,a;
   if(u<d.a0){k=u/d.a0;an('handR');x=AN.x;a=AN.y;an('handL');gather((x+AN.x)/2,(a+AN.y)/2,0.65,k,P,0.95,zF,5);return;}
   k=c1((u-d.a0)/(d.a1-d.a0));x=mix(m.x0+D*0.6,A.x-D*0.35,k*k*(3-2*k));a=ss(d.a0,d.a0+0.05,u)*(1-ss(d.a1-0.03,d.a1+0.06,u));
   streak(m.x0+D*0.3,floorY+0.10,x,floorY+0.22,0.16,P,a*0.8,zM);for(var i=0;i<2;i++)bolt(m.x0+D*0.4,floorY+0.06,x,floorY+0.06,0.025,10,0.12,FL+i*13,P,a*0.8,zF);
   boltSpear(x,floorY+0.52,0.95,D,P,a,zM,FL);if(dt>0&&a>0.3)emit(x,floorY+0.05,1,1.6,-D*2.4,1.8,P,0.022);if(k>0)shake(0.02*a);},
  timelineStep:function(m,u,dt){
   var d=m.def,k,xb=A.x+D*0.75,i,f;
   if(u<d.a0){k=u/d.a0;clock(m.x0,S.y+0.78,0.88,1-0.96*ss(0.72,1,k),P,ss(0,0.2,k),-T*9,-T*24,zM);if(k>0.82)fx.hideModel=true;}
   f=bell(d.a0-0.10,d.a0,d.a0+0.16,d.a0+0.34,u);
   if(f>0){for(i=0;i<12;i++){k=i/11;tp(i,mix(m.x0,xb,k),S.y+0.75+0.85*Math.sin(PI*k),0.07*Math.sin(PI*k)+0.01,1);}lay(12,P,f,zM,0.05);for(i=1;i<5;i++)disc(mix(m.x0,xb,i/5),S.y+0.75+0.85*Math.sin(PI*i/5),0.08,0.08,P.light,f,P.main,0,0.3,zM,8);
    clock(xb,S.y+0.78,0.80,ss(d.a0-0.06,d.a0+0.04,u),P,f*0.7,T*9,T*24,zM);}
   if(u>=d.a0){an('footR');track(AN.x,AN.y,dt);k=1-ss(d.a1,1,u);trail(0.14,P,k,zF);orb(AN.x,AN.y,0.12,P,k,zF);if(once(m,1))emit(AN.x,AN.y,10,3.4,0,1,P,0.024);}else nt=0;},
  infiniteSpeed:function(m,u,dt){
   var b=ULT_BEATS.infiniteSpeed,n=m.def.hits.length-1,j,c,k,g,dx,dy,R,f,hx,hy;
   dark(0.42*bell(0,0.08,0.88,1,u),P);view(S.z);R=0.62*(VW.r-VW.l);if(u>0.05&&u<0.92)fx.hideModel=u<0.74;
   for(j=0;j<n;j++){c=mix(b.from,b.to,j/(n-1));k=(u-c)/0.075;if(k<-1||k>4)continue;g=j*2.39996+0.4;dx=Math.cos(g);dy=Math.sin(g)*0.55;
    f=1-ss(0.8,4,k);hx=A.x+dx*R*Math.min(1,k);hy=A.y+dy*R*Math.min(1,k);
    streak(A.x-dx*R,A.y-dy*R,hx,hy,0.10*f+0.012,P,f*0.95,zM);if(k<1.2)bolt(A.x-dx*R*0.8,A.y-dy*R*0.8,hx,hy,0.022,10,0.16,FL+j*7,P,f,zF);
    /* clones quadrados removidos por ordem de Pedro (25/12/2026): os clones do Infinite Speed sao o modelo real do Yellow em energia amarela, desenhados pelo jogo nos mesmos pontos/tempos; estrutura, dano e tempo intactos */
    if(k>=0&&once(m,j)){emit(A.x,A.y,6,3.8,dx*3,dy*3,P,0.024);shake(0.03);}}
   if(u>0.70&&u<b.last){an('handR');gather(AN.x,AN.y,0.8,ss(0.70,b.last,u),P,1,zF,6);}
   if(u>=b.last){k=ss(b.last,b.last+0.06,u);f=1-ss(b.last+0.06,1,u);if(once(m,50)){shake(0.10);burst(0,A.x,A.y,1.7,P);emit(A.x,A.y,18,5,D*6,1.5,P,0.032);}
    streak(S.x,S.y+0.9,mix(A.x,A.x+D*R*1.3,k),A.y+0.2,0.26,P,f,zM);for(j=0;j<3;j++)ring(A.x+D*(0.4+j*0.7)*k,A.y,0.16+0.10*j,0.45+0.22*j,0.12,P,f*0.9,zM,18);}},
  kaminariBomb:function(m,u,dt){
   var k,r,x,y,i,g,R,a;dark(0.45*bell(0,0.12,0.90,1,u),P);view(S.z);R=(VW.r-VW.l)*0.25;
   if(u<0.60){r=mix(0.10,Math.min(0.85,(VW.t-VW.b)*0.17),ss(0,0.42,u));x=S.x;y=Math.min(S.y+1.55+r,VW.t-r*1.35);k=c1((u-0.45)/0.15);k=k*k;x=mix(x,A.x,k);y=mix(y,A.y,k);
    spin=(spin+dt*16*D)%(TAU*8);putBall(x,y,r,0.03*Math.sin(T*40),PALS.bomb);track(x,y,dt);if(k>0)trail(r*0.7,P,0.8,zM);
    for(i=0;i<5;i++){g=rnd(FL+i*3)*TAU;bolt(x+Math.cos(g)*r*0.9,y+Math.sin(g)*r*0.9,x+Math.cos(g+0.8)*r*1.6,y+Math.sin(g+0.8)*r*1.5,0.018+0.020*r,7,r*0.30,FL+i*9,P,1,S.z+r+0.1);}
    if(k<=0){an('handL');bolt(AN.x,AN.y,x,y-r,0.028,6,0.12,FL+1,P,0.9,zF);an('handR');bolt(AN.x,AN.y,x,y-r,0.028,6,0.12,FL+4,P,0.9,zF);}}
   else{if(once(m,1)){shake(0.12);emit(A.x,floorY+0.3,22,6,0,3,P,0.034);nt=0;}k=ss(0.60,0.72,u);a=1-ss(0.82,1,u);dome(A.x,R*k,P,a,zM);ring(A.x,floorY+0.03,R*1.25*k,R*0.12*k,0.22,P,a*0.7,zF,24);shake(0.05*a);}},
  rakurai:function(m,u){colossalShot(m,u,false,P,null);},
  wolfRush:function(m,u,dt){
   var d=m.def,a=bell(0.18,d.a0,d.a1-0.04,1,u),k=ss(d.a0,d.a0+0.16,u);
   /* espiral de raios girando em volta do corpo dele */
   for(var q=0;q<3;q++){var g0=T*16+q*2.09;arc(S.x,S.y+0.62,0.55,0.62,g0,g0+3.6,0.055,12,P,a*0.85,zM);}
   bolt(S.x-D*0.55,S.y+1.15,S.x+D*0.55,S.y+0.15,0.035,9,0.18,FL,P,a*0.8,zF);
   if(u>d.a0){streak(m.x0,floorY+0.06,S.x,floorY+0.06,0.07,P,a,zF);an('head');var ba=bell(d.a0-0.04,d.a0+0.03,d.a1-0.10,d.a1+0.04,u);
    bolt(AN.x-D*0.10,AN.y+0.34,AN.x+D*0.78,AN.y-0.42,0.075,10,0.16,FL+2,P,ba,zF);
    bolt(AN.x-D*0.10,AN.y-0.42,AN.x+D*0.78,AN.y+0.34,0.075,10,0.16,FL+9,P,ba,zF);
    orb(AN.x+D*0.42,AN.y-0.04,0.13*k,P,ba,zF);
    if(dt>0)emit(S.x+D*0.3,floorY+0.05,1,1.8,-D*2.8,1.8,P,0.022);}},
  cyanHowl:function(m,u,dt){
   var d=m.def,j,k,R=d.reach,i,g;an('head');var x=AN.x,y=AN.y;
   if(u<d.a0){gather(x,y+0.05,0.55,u/d.a0,P,0.85,zM,4);return;}
   if(once(m,0)){emit(S.x,S.y+0.7,14,5,0,0.6,P,0.024);shake(0.04);}
   for(j=0;j<3;j++){k=c1((u-d.a0-j*0.06)/(d.a1-d.a0));if(k<=0||k>=1)continue;k=1-(1-k)*(1-k);ring(S.x,S.y+0.72,R*k,R*k*0.80,0.20*(1-k)+0.05,P,1-k*0.85,zM,30);ring(S.x,floorY+0.03,R*k,R*k*0.12,0.16,P,1-k,zF,22);
    if(j===0)for(i=0;i<5;i++){g=i/5*TAU+j;bolt(S.x+Math.cos(g)*R*k*0.8,S.y+0.72+Math.sin(g)*R*k*0.62,S.x+Math.cos(g+0.5)*R*k,S.y+0.72+Math.sin(g+0.5)*R*k*0.80,0.026,6,0.14,FL+i*7,P,1-k*0.8,zF);}}
   k=1-ss(d.a1-0.1,1,u);for(j=0;j<3;j++)arc(x,y,0.20+j*0.17,0.20+j*0.17,PI*0.5-0.75,PI*0.5+0.75,0.032,8,P,k*(0.6+0.4*Math.sin(T*30-j)),zF);},
  packLightning:function(m,u,dt){
   var d=m.def,n=d.wolves,j,c,k,x,a;
   if(u<d.a0){an('handR');gather(AN.x,AN.y,0.55,u/d.a0,P,0.9,zF,4);}
   for(j=0;j<n;j++){c=mix(d.a0,d.a1,(j+0.5)/n);k=(u-(c-0.17))/0.17;if(k<0||k>1.45)continue;x=mix(m.x0-D*0.7,A.x-D*0.55,Math.min(1.25,k));a=ss(0,0.15,k)*(1-ss(1.08,1.45,k));
    /* serpente de raio rastejando pelo chao, uma por acerto */
    bolt(m.x0-D*0.7,floorY+0.10+0.07*j,x,floorY+0.16+0.05*j,0.075,12,0.17,FL+j*17,P,a,j%2?zF:zM);
    bolt(m.x0-D*0.7,floorY+0.30+0.07*j,x-D*0.25,floorY+0.34+0.05*j,0.032,10,0.15,FL+j*23+4,P,a*0.85,zM);
    orb(x,floorY+0.20+0.05*j,0.13,P,a,zF);
    if(k>=0.94&&k<1.4)skyBolt(A.x,A.y+2.6,floorY+0.05,0.075,P,1-ss(1.1,1.4,k),zF,FL+j*11);
    if(k>=1&&once(m,j)){emit(A.x,A.y,7,3.2,D*2,1,P,0.022);shake(0.02);}}},
  alphaHunt:function(m,u,dt){
   var b=ULT_BEATS.alphaHunt,n=m.def.hits.length-1,j,c,k,g,x,y,f,e;dark(0.66*bell(0,0.08,0.86,1,u),P);if(u>0.05&&u<0.70)fx.hideModel=true;
   /* lancas de raio convergindo de todos os angulos */
   view(zB);e=bell(0.04,0.12,0.70,0.80,u);
   for(j=0;j<8;j++){g=j/8*TAU+T*0.7;bolt(A.x+Math.cos(g)*2.6,A.y+Math.sin(g)*1.7,A.x+Math.cos(g)*1.9,A.y+Math.sin(g)*1.25,0.028,7,0.16,FL+j*7,P,e*0.7,zB);}
   for(j=0;j<n;j++){c=mix(b.from,b.to,j/(n-1));k=(u-c)/0.055;if(k<-1.6||k>1.6)continue;g=j*2.2+0.5;f=1-ss(0.2,1.6,k);e=Math.max(0,-k)*0.75;x=A.x+Math.cos(g)*(0.35+e);y=A.y+Math.sin(g)*(0.35+e)*0.6;
    bolt(x+Math.cos(g)*1.5,y+Math.sin(g)*0.95,A.x,A.y,0.085,11,0.20,FL+j*13,P,f,zF);
    ring(A.x,A.y,0.42+0.25*Math.max(0,k),0.55+0.30*Math.max(0,k),0.09,P,f*0.9,zF,20);
    if(k>=0&&once(m,j)){emit(A.x,A.y,8,3.6,0,1,P,0.024);shake(0.03);}}
   k=(u-b.last)/0.07;if(k>-1.8){f=ss(-1.8,-1,k)*(1-ss(0.7,2.4,k));
    skyBolt(A.x,A.y+3.4,floorY+0.05,0.16,P,f,zF,FL+31);
    bolt(A.x-1.9,A.y+1.5,A.x,A.y,0.09,11,0.22,FL+37,P,f,zF);bolt(A.x+1.9,A.y+1.5,A.x,A.y,0.09,11,0.22,FL+41,P,f,zF);
    if(k>=0&&once(m,50)){shake(0.12);burst(0,A.x,A.y,1.8,P);emit(A.x,A.y,20,5.5,D*5,2,P,0.032);}}},
  fullMoonHowl:function(m,u,dt){
   var e=bell(0,0.14,0.90,1,u),b=ULT_BEATS.fullMoonHowl,n=m.def.hits.length,night=/night\s*-?_?lauren/i.test(stage),mx,my,mr,j,c,k,x,y,a,s,g;
   dark(0.70*e,P);view(zD);mx=mix(VW.l,VW.r,0.5-D*0.20);mr=(VW.t-VW.b)*0.135;my=VW.t-mr*1.5;
   if(night){
    /* Night Lauren City: brilha a lua que já existe, nunca cria outra. */
    if(moonObj){if(moonObj.getWorldPosition)moonObj.getWorldPosition(va);else va.set(moonObj.x,moonObj.y,moonObj.z);toPlane(va.x,va.y,va.z,zD);mx=OP.x;my=OP.y;disc(mx,my,mr*2.1,mr*2.1,P.main,0.50*e,P.main,0,0.9,zD+0.01,18);ring(mx,my,mr*(1.55+0.08*Math.sin(T*5)),mr*(1.55+0.08*Math.sin(T*5)),mr*0.18,P,0.55*e,zD+0.01,24);}
   }else{
    disc(mx,my,mr*2.0,mr*2.0,P.main,0.42*e,P.main,0,0.8,zD+0.01,18);disc(mx,my,mr,mr,P.light,e,P.main,e,0,zD+0.02,22);
    for(j=0;j<4;j++){g=j*1.9+0.4;disc(mx+Math.cos(g)*mr*0.48,my+Math.sin(g)*mr*0.42,mr*(0.12+0.05*(j%3)),mr*(0.11+0.05*(j%3)),P.deep,0.45*e,P.deep,0.20*e,0,zD+0.03,8);}
   }
   an('head');a=bell(0.10,0.18,0.34,0.42,u);if(a>0)for(j=0;j<4;j++){k=(T*1.6+j*0.25)%1;arc(AN.x,AN.y,0.15+k*0.9,0.15+k*0.9,PI*0.5-0.8,PI*0.5+0.8,0.035,9,P,a*(1-k),zF);}
   toPlane(mx,my,zD,S.z);mx=OP.x;my=OP.y;
   for(j=0;j<n;j++){c=j===n-1?b.last:mix(b.from,b.to,j/(n-2));k=(u-(c-0.13))/0.13;if(k<0||k>1.5)continue;s=j===n-1?1.15:0.72;g=A.x-D*1.15;a=ss(0,0.12,k)*(1-ss(1.2,1.5,k));
    if(k<0.7){c=k/0.7;x=mix(mx,g,c);y=mix(my,floorY,c*c);}else{x=g+D*(k-0.7)*3.5;y=floorY;}
    /* chuva de raios caindo da lua, um por acerto */
    bolt(mx,my,x,y+0.55*s,0.055*s+0.02,12,0.24,FL+j*19,P,a*0.95,j%2?zF:zM);
    if(k>=0.55)skyBolt(x,y+2.4*s,floorY+0.05,0.06*s+0.02,P,a,zF,FL+j*29);
    if(k>=1&&once(m,j)){emit(A.x,A.y,9,4,D*4,1.6,P,0.026);shake(j===n-1?0.12:0.04);if(j===n-1)burst(0,A.x,A.y,1.7,P);}}},
  raijuWolfKing:function(m,u){colossalShot(m,u,true,P,null);},
  dragonBreath:function(m,u,dt){
   var d=m.def,k;an('head');var x=AN.x+D*0.12,y=AN.y-0.04;
   if(u<d.a0){gather(x,y,0.60,u/d.a0,P,0.95,zF,5);if(dt>0&&rnd(FL)>0.5)emit(x,y,1,1,0,1,P,0.022);return;}
   k=ss(d.a0,d.a0+0.08,u);var a=1-ss(d.a1,Math.min(1,d.a1+0.12),u);beam(x,y,mix(x,A.x+D*0.15,k),mix(y,A.y,k),0.21,P,null,a,zF);shake(0.035*a);if(dt>0&&a>0.3)emit(A.x,A.y,2,2.8,D*2.2,1.2,P,0.028);},
  wingStorm:function(m,u,dt){
   var d=m.def,n=d.blades,j,c,k,x,y,a,i;
   if(u<d.a0){k=u/d.a0;for(i=0;i<2;i++)arc(S.x-D*0.25,S.y+1.0,(i?-1:1)*(0.5+0.4*k),0.55+0.35*k,0.5,2.1,0.05,9,P,k*0.8,zM);return;}
   a=bell(d.a0-0.02,d.a0+0.05,d.a1-0.1,1,u);for(i=0;i<5;i++){k=(T*2.2+i*0.21)%1;x=mix(S.x,A.x,k);streak(x-D*0.9,S.y+0.25+i*0.26,x,S.y+0.28+i*0.26,0.028,P,a*0.5*Math.sin(PI*k),zM);}
   for(j=0;j<n;j++){c=mix(d.a0,d.a1,(j+0.5)/n);k=(u-(c-0.13))/0.13;if(k<0||k>1.35)continue;x=mix(S.x+D*0.4,A.x,k);y=mix(S.y+0.85+(j%2?0.22:-0.16),A.y+(j%2?0.12:-0.12),Math.min(1,k));c=ss(0,0.15,k)*(1-ss(1.02,1.35,k));
    arc(x-D*0.30,y,D*0.38,0.58,-1.25,1.25,0.11,12,P,c,zF);streak(x-D*1.0,y,x-D*0.05,y,0.06,P,c*0.6,zM);if(k>=1&&once(m,j)){emit(A.x,A.y,6,3,D*2,0.8,P,0.022);shake(0.018);}}},
  dragonDive:function(m,u,dt){
   var d=m.def,a,j;an('body');var x=AN.x,y=AN.y;track(x,y,dt);
   if(u<d.a0){a=bell(0.05,0.20,d.a0-0.08,d.a0+0.04,u);streak(m.x0,floorY,x,y+0.5,0.24,P,a*0.55,zM);ring(m.x0,floorY+0.03,0.8*ss(0.05,0.35,u),0.11,0.14,P,a,zF,18);return;}
   a=1-ss(d.a1,1,u);trail(0.34,P,a*0.65,zM);an('handR');for(j=-1;j<2;j++)streak(AN.x-D*1.05,AN.y+0.62+j*0.13,AN.x+D*0.12,AN.y+j*0.11,0.050,P,a,zF);arc(x+D*0.1,y-0.1,D*0.62,0.62,-1.7,0.5,0.09,10,P,a*0.9,zF);
   if(y<floorY+1.0){streak(x-D*1.2,floorY+0.06,x+D*0.2,floorY+0.06,0.08,P,a,zF);if(dt>0)emit(x,floorY+0.06,2,2,-D*2.6,2.0,P,0.026);if(once(m,0))shake(0.06);}},
  moonPiercer:function(m,u,dt){
   var k,x,y,r,j,ex,f,q,h,sq,e;dark(0.55*bell(0,0.10,0.88,1,u),P);view(S.z);ex=D>0?VW.r+1.6:VW.l-1.6;
   if(u<0.40){k=u/0.40;h=k*k*7;q=Math.floor(h);f=h-q;e=Math.min(f,1-f);sq=0.26*(1-ss(0,0.17,e));r=mix(0.36,0.52,k);x=S.x;y=floorY+r*(1-sq)+0.55*(1-0.4*k)*4*f*(1-f);fx.hideModel=true;track(x,y,dt);
    if(q>m.beat){m.beat=q;burst(2,x,floorY+0.03,1+k,P);emit(x,floorY+0.05,6,2.6,0,2,P,0.024);shake(0.02+0.03*k);}spinBall(x,y,r,sq,P,dt,34+30*k);gather(x,y,1.1,k,P,0.45*k,zM,4);return;}
   if(u<0.72){k=(u-0.40)/0.32;k=k*k;x=mix(S.x,ex,k);r=mix(0.52,Math.min(0.95,(VW.t-VW.b)*0.20),ss(0,0.5,k));y=mix(floorY+r,Math.max(floorY+r,A.y),ss(0,0.4,k))+0.10*Math.abs(Math.sin(k*22));fx.hideModel=true;track(x,y,dt);
    streak(S.x,y,x,y,r*1.15,P,0.75,zM);trail(r,P,0.7,zM);arc(x-D*r*0.2,y,D*r*1.75,r*1.45,-1.35,1.35,0.16,13,P,1,S.z+r+0.1);spinBall(x,y,r,0.05,P,dt,70);
    if((x-A.x)*D>=0&&once(m,100)){shake(0.16);burst(0,A.x,A.y,2.0,P);emit(A.x,A.y,24,6,D*7,1.5,P,0.036);}shake(0.05);}
   /* furo aberto no ar, no peso da lua que ele atravessou contra a Z */
   if(m.beat>=100){f=1-ss(0.74,1,u);disc(A.x,A.y,0.30,0.62,P.ink,0.92*f,P.ink,0.80*f,0,zM,16);for(j=0;j<3;j++)ring(A.x,A.y,0.32+0.22*j,0.66+0.30*j,0.13,P,f*(1-0.25*j),zM,22);cracks(A.x,1.7,P,f);}},
  destructionBreath:function(m,u,dt){
   var p=PALS.destruction,k,a,x,y,ex;dark(0.62*bell(0,0.12,0.88,1,u),P);an('head');x=AN.x+D*0.12;y=AN.y-0.04;
   if(u<0.42){k=u/0.42;gather(x,y,0.80,k,p,1,zF,4);an('handL');gather(AN.x,AN.y,0.55,k,p,0.95,zF,3);an('handR');gather(AN.x,AN.y,0.55,k,p,0.95,zF,3);shake(0.03*k);return;}
   a=1-ss(0.82,0.94,u);k=ss(0.42,0.50,u);view(S.z);ex=D>0?VW.r+0.5:VW.l-0.5;
   if(a>0){var ty=y+(A.y-y)*Math.min(1.5,(ex-x)/((A.x-x)||1e-3));ty=Math.max(floorY+0.2,ty);beam(x,y,mix(x,ex,k),mix(y,ty,k),0.46,p,null,a,zM);an('handR');bolt(AN.x,AN.y,x+D*0.4,y,0.04,6,0.12,FL,p,a,zF);an('handL');bolt(AN.x,AN.y,x+D*0.4,y,0.04,6,0.12,FL+6,p,a,zF);shake(0.11*a);if(dt>0)emit(A.x,A.y,2,3.6,D*3.5,1.4,rnd(FL)>0.5?p:P,0.030);}
   cracks(A.x,2.0*ss(0.46,0.66,u),p,1-ss(0.90,1,u));cracks(S.x,1.0*ss(0.50,0.70,u),p,1-ss(0.90,1,u));},
  creationAndDestruction:function(m,u,dt){
   var g=PALS.creation,p=PALS.destruction,a=bell(0,0.06,0.28,0.38,u),k=ss(0,0.30,u),i,c,r;
   colossalShot(m,u,false,g,p);
   if(a>0)for(i=0;i<4;i++){c=i/4*PI-0.6+T*2;r=1.7*(1-k*0.80);
    bolt(S.x-r-0.15*Math.cos(c),S.y+0.75+0.6*Math.sin(c)*(1-k),S.x-0.14,S.y+0.85,0.034,8,0.20,FL+i*7,g,a,zM);
    bolt(S.x+r+0.15*Math.cos(c),S.y+0.75+0.6*Math.sin(c)*(1-k),S.x+0.14,S.y+0.85,0.034,8,0.20,FL+i*7+50,p,a,zM);}
   if(a>0){orb(S.x-0.16-1.2*(1-k),S.y+0.85,0.15,g,a,zF);orb(S.x+0.16+1.2*(1-k),S.y+0.85,0.15,p,a,zF);}
   if(u>0.30&&once(m,0)){burst(4,S.x,S.y+0.85,1.1,g);emit(S.x,S.y+0.85,8,3.4,0,1,g,0.026);emit(S.x,S.y+0.85,8,3.4,0,1,p,0.026);shake(0.06);}},
  rewindOnKO:function(m,u,dt){
   var e=bell(0,0.08,0.86,1,u),r,j,k,x;dark(0.55*e,P);toPlane(S.x,S.y,S.z,zB);x=OP.x;view(zB);r=Math.min(VW.t-VW.b,VW.r-VW.l)*0.42;x=Math.max(VW.l+r*1.1,Math.min(VW.r-r*1.1,x));
   clock(x,Math.max(floorY+r*1.08,(VW.t+VW.b)/2),r,1,P,e,-m.t*m.t*2.2-m.t*2,-m.t*m.t*14-m.t*8,zB);
   for(j=0;j<7;j++){k=(u*2.6+j*0.143)%1;r=(1-k)*2.6;x=j%2?1:-1;streak(S.x+x*(r+0.8),S.y+0.12+0.20*j,S.x+x*r*0.6,S.y+0.12+0.20*j,0.045,P,e*Math.sin(PI*k),zM);}
   if(u>0.62)ghost(S.x-D*0.35*(1-ss(0.62,0.84,u)),S.y,D,P,0.45*bell(0.62,0.68,0.76,0.86,u),zM);
   vignette(0.88*e,P);shake(0.03*e);if(u>0.86&&once(m,1)){burst(4,S.x,S.y+0.7,1.0,P);emit(S.x,S.y+0.6,14,3.4,0,2,P,0.026);}},
  entry:function(m,u,dt){
   var k;if(u<0.60){bounceBall(m,u/0.60,6,0.55,0.36,dt,P);return;}
   if(u<0.76){k=(u-0.60)/0.16;if(once(m,60))burst(4,S.x,S.y+0.6,0.8,P);for(var i=0;i<12;i++){var g=i/11*TAU*1.3+k*5;tp(i,S.x+Math.cos(g)*(0.25+0.6*k)*(0.4+i/18),S.y+0.65+Math.sin(g)*(0.25+0.6*k)*(0.4+i/18),0.05*Math.sin(PI*i/11),1);}lay(12,P,1-k,zM,0.04);}
   an('head');k=bell(0.82,0.86,0.88,0.94,u);if(k>0){streak(AN.x-0.16,AN.y+0.16,AN.x+0.18,AN.y+0.16,0.018,P,k,zF);streak(AN.x+0.05,AN.y+0.04,AN.x+0.05,AN.y+0.30,0.018,P,k,zF);}
   ambient(dt);},
  victory:function(m,u,dt){
   var k=(m.t*1.8)%1,j;an('head');for(j=-1;j<2;j+=2)arc(AN.x+j*0.14,AN.y,j*(0.08+0.24*k),0.10+0.22*k,-0.8,0.8,0.020,7,P,0.75*(1-k),zF);ambient(dt);},
  ultDash:function(m,u,dt){
   var e=bell(0,0.15,0.80,1,u),i;an('body');track(AN.x,AN.y,dt);gather(AN.x,AN.y,0.95,ss(0,0.6,u),P,e*0.85,zM,5);trail(m.def.trailW,P,e,zM);
   for(i=0;i<3;i++)streak(m.x0,S.y+0.35+0.35*i,S.x,S.y+0.35+0.35*i,0.05,P,e*0.7,zM);ring(m.x0,floorY+0.03,0.9*ss(0,0.4,u),0.12,0.14,P,1-ss(0.3,0.8,u),zF,18);}
 };
 function ambient(dt){
  /* guarda viva: faísca saindo da cauda na cor da forma */
  if(state==='hurt'||state==='ko')return;ambT-=dt;an('tail');var x=AN.x,y=AN.y;
  if(ambT<=0&&dt>0){ambT=state==='run'?0.04:0.10;emit(x,y,1,0.7,-S.d*0.5,0.5,P,0.015);}
  if(rnd(FL)>0.55){an('body');bolt(AN.x-S.d*0.12,AN.y-0.08,x,y+0.06,0.013,6,0.09,FL,P,0.75,zM);}
  if(state==='run')for(var i=0;i<3;i++)streak(S.x-S.d*(0.95+0.25*rnd(FL+i)),S.y+0.30+0.34*i,S.x-S.d*0.22,S.y+0.30+0.34*i,0.030,P,0.55,zM);}
 function drawCommand(dt){
  /* Vontade do Monarca: a prisão usa semente fixa, o raio não
   * treme — é ele parado que mostra que o oponente travou. */
  over+=dt;var d=YELLOW_MOVEMENT.passive.freezeSeconds,u=over/d,j,k,g,a;if(u>=1){over=-1;return;}
  an('head');for(j=0;j<4;j++){k=c1(u*2.2-j*0.18);if(k<=0||k>=1)continue;ring(AN.x,AN.y,2.8*k,2.3*k,0.05+0.10*(1-k),P,(1-k)*0.95,zM,28);}
  for(j=0;j<8;j++){g=j/8*TAU+0.3;k=0.35+u*1.5;disc(AN.x+Math.cos(g)*k,AN.y+Math.sin(g)*k*0.8,0.022,0.022,P.light,1-u,P.main,0,0.3,zM,6);}
  if(FO.on){a=1-ss(0.82,1,u);g=FO.y+FO.h*0.5;ring(FO.x,g,0.46,FO.h*0.60,0.05,P,a*0.85,zF,22);for(j=0;j<4;j++)bolt(FO.x+(j%2?0.44:-0.44),FO.y+FO.h*(j<2?0.92:0.12),FO.x+(j%2?0.20:-0.20),g,0.020,6,0.12,j*23+7,P,a,zF);}}

 /* ---------- controle ---------- */
 var state='guard';
 var fx={hideModel:false,shake:{x:0,y:0},
  place:function(x,y,z,facing){S.px=S.x;S.x=x;S.y=y;S.z=z||0;if(facing)S.d=facing<0?-1:1;},
  foe:function(x,y,z,h){FO.on=true;FO.x=x;FO.y=y;FO.z=z||0;if(h)FO.h=h;},
  setState:function(s){state=s||'guard';},
  setCamera:function(c){cam=c;},
  setStage:function(name,moon){stage=name||'';moonObj=moon||null;},
  setForm:function(f){if(!PALS[f]||!FORMS[f]||f===form)return false;form=f;P=PALS[f];cur=null;nt=0;D=S.d;burst(4,S.x,S.y+0.72,1.0,P);emit(S.x,S.y+0.7,14,3.6,0,1.2,P,0.024);return true;},
  /* Golpe de outra forma devolve false: as energias não se misturam. */
  play:function(id,o){
   o=o||{};if(id==='vontadeDoMonarca'){over=0;return true;}
   var d=findMove(id,form);if(!d)return false;
   var isUlt=!!d.cineDur,ph=isUlt?(o.phase||'cine'):'',dur=isUlt?(ph==='dash'?d.dashDur:ph==='recover'?d.recoverDur:d.cineDur):(o.dur||d.dur);
   nt=0;if(isUlt&&ph==='recover'){cur=null;return true;}
   cur={id:id,def:d,t:0,dt:0,dur:dur,x0:S.x,d0:S.d,beat:-1,loop:!!d.loop,draw:isUlt&&ph==='dash'?DRAW.ultDash:(DRAW[id]||DRAW.basic)};
   return true;},
  stop:function(){cur=null;nt=0;fx.hideModel=false;},
  /* Uma chamada POR ACERTO; defendido desenha defesa, não impacto. */
  hit:function(x,y,power,blocked){
   power=power||0.7;if(blocked){burst(1,x,y,0.7+power*0.4,P);emit(x,y,4,2,-D*1.6,0.6,P,0.016);return;}
   if(cur&&cur.id==='raijuBreak'){burst(3,x,floorY,1.15,P);shake(0.07);}
   burst(0,x,y,0.55+0.75*power,P);emit(x,y,4+power*8,2.6+power*2.4,D*2.4*power,0.8,P,0.018+0.010*power);shake(0.012+0.035*power);},
  update:function(dt){
   if(dead)return;dt=Math.min(0.05,Math.max(0,dt||0));
   if(dt>0){ema+=(dt-ema)*0.04;if(ema>0.025)Q=0.6;else if(ema<0.019)Q=1;}
   T+=dt;FL=Math.floor(T*22)*13.7;nq=0;ball.visible=false;fx.hideModel=false;SH*=Math.exp(-dt*9);
   zB=S.z-backD;zD=zB-0.25;zM=S.z-0.12;zF=S.z+0.50;D=cur?cur.d0:S.d;P=PALS[form];
   if(cur){
    cur.t+=dt;cur.dt=dt;var u=cur.t/cur.dur,rc=cur.def.reach||1,ds=FO.on?(FO.x-cur.x0)*D:rc;
    A.x=cur.x0+D*Math.max(0.3,Math.min(rc,ds));A.y=FO.on?FO.y+FO.h*0.55:S.y+0.80;A.z=S.z;
    if(u>=1&&!cur.loop){cur=null;nt=0;ambient(dt);}else cur.draw(cur,u,dt);
   }else ambient(dt);
   if(over>=0&&overOn())drawCommand(dt);
   drawBursts(dt);drawParticles(dt);
   fx.shake.x=SH*(rnd(FL+1)*2-1);fx.shake.y=SH*(rnd(FL+2)*2-1);flush();},
  /* Entre lutas: apaga tudo na hora, nada passa pra próxima. */
  reset:function(){cur=null;over=-1;nt=0;SH=0;nq=0;state='guard';fx.hideModel=false;fx.shake.x=fx.shake.y=0;for(var j=0;j<MAXP;j++)pL[j]=0;for(j=0;j<MAXB;j++)BU[j].on=false;ball.visible=false;batch.visible=false;FO.on=false;},
  dispose:function(){if(dead)return;fx.reset();dead=true;scene.remove(batch);scene.remove(ball);geo.dispose();mat.dispose();bGeo.dispose();bMat.dispose();},
  stats:function(){return{quads:nq,maxQuads:MAXQ,drawCalls:(batch.visible?1:0)+(ball.visible?1:0),quality:Q};}
 };
 function overOn(){return over>=0;}
 function range(a,n){if(a.addUpdateRange){a.clearUpdateRanges();a.addUpdateRange(0,n);}else if(a.updateRange){a.updateRange.offset=0;a.updateRange.count=n;}a.needsUpdate=true;}
 function flush(){batch.visible=nq>0;geo.setDrawRange(0,nq*6);if(nq>0){range(aPos,nq*12);range(aCol,nq*16);}}
 over=-1;
 return fx;
}
Object.defineProperty(YELLOW_EFFECTS,'runtime',{enumerable:false,value:{create:createYellowFX,livePose:livePose,hitMoments:hitMoments}});

var api={GUARD_Y:GUARD_Y,FORMS:FORMS,SPIN_DASH:SPIN_DASH,YELLOW_MOVEMENT:YELLOW_MOVEMENT,YELLOW_BASICS:YELLOW_BASICS,YELLOW_SPECIALS:YELLOW_SPECIALS,YELLOW_ULTIMATES:YELLOW_ULTIMATES,YELLOW_EFFECTS:YELLOW_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.YellowAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
