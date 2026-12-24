/* Gods X Gods: Eternal War — Apollo: animações de movimento + efeitos visuais
 * Camada visual preparada em 23/12/2026 a partir da ficha aprovada por
 * Pedro (~/workspace/jogo-luta-3d/apollo/ficha-apollo.md), ANTES do
 * modelo baixar/integrar. NÃO inventa golpe novo: os golpes, nomes e
 * descrições são os aprovados um por um. Tempos/danos abaixo seguem o
 * padrão dos outros lutadores como proposta de integração — manter
 * exatamente os valores que estiverem no código ao melhorar o visual.
 * Apollo: 1,80 m, 1.100 HP, velocidade 1,5x, deus do sol (panteão
 * grego), filho de Zeus, primo de Reed, de férias eternas no Brasil.
 * Cabelo loiro espetado, óculos de sol azuis, olhos dourados, pele
 * bronzeada, tatuagens douradas de dragão/escamas no peito, braços e
 * pernas, bermuda azul degradê, chinelo amarelo, relógio no pulso
 * esquerdo, sorriso zoero. Mãos livres, SEM arma nenhuma.
 * Cor dele: dourado solar (0xffb300), dourado claro (0xffd54f),
 * dourado profundo (0xcc7a00), luz solar pálida (0xfff3c4).
 * Energia dele é luz solar dourada: esferas de luz, barreira de mana
 * dourada, feixe de fogo dourado e dragão dourado vivo das tatuagens.
 * Básicos: soco rápido de luz mão aberta, chute médio girando com
 * rastro dourado, pesado com esfera estourando na palma, rasteira
 * baixa com faíscas, chute aéreo diagonal e empurrão de luz com as
 * duas mãos. Agarrão: agarra pelo colarinho com uma mão, levanta o
 * oponente e estoura esfera de luz solar na cara dele, jogando pra
 * trás. Dash: desliza como raio de sol, corpo inclinado relaxado,
 * rastro dourado com faíscas e imagens residuais sorrindo.
 * Especiais: Solar Aegis (cúpula dourada de barreira de mana na
 * frente, desfaz projétil, empurra com dano leve quem encostar,
 * tatuagens de dragão brilhando), Comet Kick (salto curto com perna
 * envolta em luz solar dourada, chute lança oponente longe igual
 * cometa, rastro de faíscas douradas) e Solar Orbs (três esferas de
 * luz solar dourada orbitam e disparam uma atrás da outra, explodindo
 * em faísca dourada no impacto).
 * Ultimates: Divine Incandescence (tatuagens acendem, sol concentrado
 * nas mãos, feixe de fogo dourado atravessa a tela lançando oponente
 * igual cometa, termina com oponente caindo em nocaute, com a
 * provocação do bronze) e Dragon of the Sun (tatuagens douradas de
 * dragão se desprendem da pele como energia viva, dragão dourado
 * enrola/morde oponente no ar, concentra luz solar na boca e dispara
 * tudo de uma vez em explosão dourada, oponente cai em nocaute,
 * dragão volta pra pele como tatuagem enquanto ele ajeita os óculos).
 * Passiva Golden Tan: quanto mais tempo sem levar golpe, mais as
 * tatuagens brilham e mais forte o próximo especial, até um limite;
 * levar golpe apaga o brilho e zera.
 * Entrada: desce voando de braços abertos, óculos de sol, esferas de
 * luz orbitando, pousa leve, ajeita os óculos com um dedo e entra na
 * guarda relaxada. Vitória: flutua deitado de lado no ar apoiado no
 * cotovelo, óculos de sol, esferas orbitando devagar, boceja e volta
 * a tomar sol.
 * Regras do jogo que valem nele: Carteirinha na luta (hitbox do
 * tamanho do corpo, alcance certo por golpe — ultimate fora do
 * alcance erra e fica aberto —, preparo/golpe/recuperação sem
 * cancelar), K.O. é cair nocauteado e ponto, sem replay. Óculos de
 * sol NUNCA somem da cabeça/rosto nem invertem, em nenhum estado.
 * Carregamento prioritário com retry dos assets dele (modelo, nomes
 * estilizados, voz, efeitos) pra nada sumir da mão/corpo.
 * Nomes estilizados aprovados: artes/ultimate1-nome.png (DIVINE
 * INCANDESCENCE) e artes/ultimate2-nome.png (DRAGON OF THE SUN),
 * dourado solar, PNG transparente sem borda branca; nome e vitória:
 * artes/nome-apollo.png e artes/apollo-venceu.png.
 * Voz aprovada: opção 4, ID avocado_v2:qvd_01522, uma identidade só
 * pra seleção, falas de ataque, entrada, vitória e gritos de dor.
 * Efeitos sonoros aprovados sem assobio nenhum.
 * Guarda parada: relaxada e zoera, corpo solto como quem foi
 * interrompido no meio das férias, mãos livres prontas, óculos no
 * lugar, respiro/balanço leve sem mudar a pose.
 *
 * ---------------------------------------------------------------
 * CAMADA VISUAL (só aparência, nenhum valor de gameplay alterado)
 * 1) Poses: cada golpe ganhou preparo e continuação. Os quadros
 *    aprovados seguem no mesmo tempo e com os mesmos valores.
 * 2) APOLLO_MOVEMENT.addLife(pose, estado, tempo, peso): respiro e
 *    peso somados por cima da pose. Estados: guard, walk, run, jump,
 *    land, block, hurt.
 * 3) APOLLO_EFFECTS.createRuntime(THREE, scene, opcoes): efeitos em
 *    pools fixos. Uso:
 *      var fx = APOLLO_EFFECTS.createRuntime(THREE, scene,
 *               {quality:'low', glow:1});
 *      fx.bind({root, model, foe, sunglasses, facing:function(){return 1;},
 *               anchors:{handR,handL,footR,footL,chest}});
 *      a cada quadro: fx.setMove(nome, u, acertou, fase);  // u de 0 a 1
 *                     fx.orb(i,x,y,z);                     // esferas voando
 *                     fx.setTan(0..1);                     // Golden Tan
 *                     fx.update(dt);                       // sempre por último
 *      ao acertar:    fx.impact(nome, x, y, z);
 *      projétil no Aegis: fx.dissolve(x,y,z);
 *      esfera bateu:  fx.orbBurst(x,y,z);
 *      fim da luta:   fx.reset();   saiu da arena: fx.dispose();
 *    Nomes de golpe: light, med, heavy, low, air, push, grab, dash,
 *    entry, victory, solarAegis, cometKick, solarOrbs,
 *    divineIncandescence, dragonOfTheSun.
 *    Fase dos ultimates: 'dash', 'cine' ou 'recover'.
 *    root e foe são objetos com origem nos pés.
 * As duas funções não são enumeráveis: quem percorre as tabelas
 * continua vendo só os dados de antes.
 */
(function(global){
'use strict';
var POSE_KEYS=['hipsY','hipsPitch','hipsRoll','hipsYaw','spinePitch','spineYaw','headPitch','armYawL','armYawR','thighL','thighR','kneeL','kneeR','toeL','toeR','armPL','armPR','abdL','abdR','foreL','foreR'];
function blankPose(){var o={};POSE_KEYS.forEach(function(k){o[k]=0;});return o;}
function expandKeys(keys){return keys.map(function(k){var full=blankPose();for(var n in k[1])full[n]=k[1][n];return[k[0],full];});}
function sampleKeys(keys,u,out){u=Math.max(0,Math.min(1,u));var i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;var a=keys[i],b=keys[i+1]||a;var span=(b[0]-a[0])||1;var s=Math.max(0,Math.min(1,(u-a[0])/span));s=s*s*(3-2*s);out=out||{};POSE_KEYS.forEach(function(n){out[n]=a[1][n]+(b[1][n]-a[1][n])*s;});return out;}
var GUARD_A={hipsY:-0.08,hipsYaw:0.10,armPL:0.85,armPR:0.70,foreL:0.55,foreR:0.70,abdL:-0.28,abdR:-0.22,thighL:0.38,thighR:-0.32,kneeL:0.36,kneeR:0.28,toeL:0.04,toeR:0.18,spinePitch:0.04,spineYaw:0.14,headPitch:-0.03};
// Guarda + ajustes: o que não é citado fica na guarda, e o corpo não
// "endireita" no meio do golpe. É isso que dá peso.
function P(over){var o={},n;for(n in GUARD_A)o[n]=GUARD_A[n];for(n in over)o[n]=over[n];return o;}

var APOLLO_MOVEMENT={height:1.80,hp:1100,speedMultiplier:1.5,color:0xffb300,colorLight:0xffd54f,colorDeep:0xcc7a00,colorPale:0xfff3c4,weapon:null,freeHands:true,sunglasses:{neverDisappear:true,neverInvert:true,visual:'óculos de sol azuis sempre no rosto/testa, em entrada, luta, vitória, dash e ultimates'},assetLoading:{priority:true,retry:true,assets:['modelo','artes/ultimate1-nome.png','artes/ultimate2-nome.png','artes/nome-apollo.png','artes/apollo-venceu.png','voz opcao 4 avocado_v2:qvd_01522','efeitos sonoros aprovados']},dash:{distance:1.85,duration:0.18,cooldown:0.50,visual:'desliza como raio de sol, corpo inclinado relaxado, rastro dourado brilhante com faíscas e imagens residuais dele sorrindo'},grab:{visual:'agarra pelo colarinho com uma mão sorrindo, levanta o oponente do chão, concentra esfera de luz solar na outra mão bem na cara dele e estoura em clarão dourado jogando pra trás'},passive:{name:'Golden Tan',visual:'quanto mais tempo sem levar golpe, mais as tatuagens douradas de dragão brilham e mais forte o próximo especial, até um limite; levar golpe apaga o brilho e zera'},entry:{visual:'desce voando de braços abertos, óculos de sol, esferas de luz orbitando, pousa leve, ajeita os óculos com um dedo, sorri e entra na guarda relaxada'},victory:{visual:'flutua deitado de lado no ar apoiado no cotovelo como rede invisível, óculos de sol, esferas de luz orbitando devagar, olha o oponente caído, boceja e volta a tomar sol'},voice:{option:4,id:'avocado_v2:qvd_01522',selection:"Vacation's over? Fine... let's make it quick, the sun's waiting."},gallery:{title:'Apollo: deus do sol (panteão grego)',lore:'Apollo fugiu do Olimpo pra viver de férias eternas no Brasil. Zoero, preguiçoso e apaixonado por música, mas quem mexe com os mortais dele descobre o sol de perto.'}};

var APOLLO_BASICS=
{
          light: { label: 'soco de luz mão aberta', dur: 0.42, a0: 0.38, a1: 0.64, reach: 1.05, push: 1.2, react: 0.16, lunge: 0.35, power: 0.55, h: 'mid', anchor: 'handR', dmg: 24,
            keys: expandKeys([[0, GUARD_A],
              [0.24, P({ armPR: 0.34, foreR: 1.25, spineYaw: -0.08, hipsYaw: 0.02, armPL: 0.95, foreL: 0.75 })],
              [0.5, P({ armPR: 1.45, foreR: 0.08, spineYaw: 0.38, hipsYaw: 0.22, armPL: 0.60, foreL: 0.95, thighL: 0.46, kneeL: 0.42, spinePitch: 0.08 })],
              [0.64, P({ armPR: 1.30, foreR: 0.24, spineYaw: 0.33, hipsYaw: 0.20, armPL: 0.66, foreL: 0.85 })],
              [1, GUARD_A]]) },
          med: { label: 'chute médio girando', dur: 0.52, a0: 0.42, a1: 0.68, reach: 1.25, push: 1.8, react: 0.20, lunge: 0.45, power: 0.7, h: 'mid', anchor: 'footR', trailW: 0.10, dmg: 44,
            keys: expandKeys([[0, GUARD_A],
              [0.24, P({ hipsY: -0.12, hipsYaw: 0.32, spineYaw: 0.30, thighR: -0.45, kneeR: 0.80, armPL: 0.60, armPR: 0.95, abdL: -0.45 })],
              [0.5, P({ thighR: 1.35, kneeR: 0.10, spineYaw: -0.45, hipsYaw: -0.35, hipsY: -0.03, thighL: 0.10, kneeL: 0.18, spinePitch: -0.10, armPL: 0.35, armPR: 0.45, abdL: -0.55, abdR: -0.50, toeR: 0.30 })],
              [0.66, P({ thighR: 1.08, kneeR: 0.34, spineYaw: -0.50, hipsYaw: -0.42, hipsY: -0.04, thighL: 0.12, kneeL: 0.20, spinePitch: -0.06, armPL: 0.42, armPR: 0.50, abdL: -0.50, abdR: -0.46, toeR: 0.24 })],
              [1, GUARD_A]]) },
          heavy: { label: 'esfera na palma', dur: 0.66, a0: 0.48, a1: 0.74, reach: 1.10, push: 3.0, react: 0.30, lunge: 0.40, power: 1.0, h: 'mid', anchor: 'handL', dmg: 74,
            keys: expandKeys([[0, GUARD_A],
              [0.32, P({ armPL: 0.12, foreL: 1.35, spineYaw: 0.36, hipsYaw: 0.28, hipsY: -0.17, thighL: 0.30, kneeL: 0.52, thighR: -0.24, kneeR: 0.52, armPR: 0.95, spinePitch: -0.02 })],
              [0.55, P({ armPL: 1.40, foreL: 0.05, spineYaw: -0.40, hipsY: -0.12, hipsYaw: -0.18, thighL: 0.56, kneeL: 0.52, thighR: -0.44, kneeR: 0.20, armPR: 0.42, foreR: 1.05, spinePitch: 0.12 })],
              [0.72, P({ armPL: 1.34, foreL: 0.14, spineYaw: -0.44, hipsY: -0.13, hipsYaw: -0.20, thighL: 0.54, kneeL: 0.52, thighR: -0.42, kneeR: 0.22, armPR: 0.46, foreR: 1.00, spinePitch: 0.10 })],
              [1, GUARD_A]]) },
          low: { label: 'rasteira de faíscas', dur: 0.50, a0: 0.42, a1: 0.68, reach: 1.30, push: 1.6, react: 0.20, lunge: 0.55, power: 0.62, h: 'low', anchor: 'footL', trailW: 0.09, dmg: 38,
            keys: expandKeys([[0, GUARD_A],
              [0.24, P({ hipsY: -0.20, thighL: 0.35, kneeL: 1.05, thighR: 0.40, kneeR: 1.10, spinePitch: 0.14, armPR: 0.35, abdR: -0.55 })],
              [0.5, P({ hipsY: -0.30, thighL: 1.45, kneeL: 0.08, spinePitch: 0.20, thighR: 0.80, kneeR: 1.65, armPR: 0.10, foreR: 0.25, abdR: -0.80, armPL: 0.70, spineYaw: 0.24 })],
              [0.66, P({ hipsY: -0.27, thighL: 1.30, kneeL: 0.20, spinePitch: 0.18, thighR: 0.74, kneeR: 1.52, armPR: 0.16, foreR: 0.32, abdR: -0.72, armPL: 0.74, spineYaw: 0.28 })],
              [1, GUARD_A]]) },
          air: { label: 'chute aéreo diagonal', dur: 0.50, a0: 0.40, a1: 0.70, reach: 1.20, push: 2.0, react: 0.23, lunge: 0.60, power: 0.78, h: 'air', anchor: 'footR', trailW: 0.10, dmg: 54,
            keys: expandKeys([[0, GUARD_A],
              [0.24, P({ thighR: 0.60, kneeR: 1.40, thighL: 0.45, kneeL: 0.95, spinePitch: -0.08, hipsPitch: -0.08, armPL: 0.50, armPR: 0.40, abdL: -0.55, abdR: -0.50 })],
              [0.5, P({ thighR: 1.15, kneeR: 0.25, spinePitch: 0.22, hipsPitch: 0.25, thighL: -0.10, kneeL: 1.10, armPL: 0.25, armPR: 0.10, abdL: -0.75, abdR: -0.70, toeR: 0.34 })],
              [0.68, P({ thighR: 1.08, kneeR: 0.30, spinePitch: 0.20, hipsPitch: 0.22, thighL: -0.04, kneeL: 1.00, armPL: 0.32, armPR: 0.18, abdL: -0.68, abdR: -0.62, toeR: 0.30 })],
              [1, GUARD_A]]) },
          push: { label: 'empurrão de luz', dur: 0.48, a0: 0.42, a1: 0.68, reach: 1.05, push: 4.2, react: 0.26, lunge: 0.30, power: 0.72, h: 'mid', anchor: 'handR', dmg: 40,
            keys: expandKeys([[0, GUARD_A],
              [0.26, P({ armPL: 0.48, armPR: 0.48, foreL: 1.45, foreR: 1.45, spinePitch: -0.07, spineYaw: 0.02, hipsY: -0.12, kneeL: 0.44, kneeR: 0.40 })],
              [0.5, P({ armPL: 1.35, armPR: 1.35, foreL: 0.05, foreR: 0.05, spinePitch: 0.14, spineYaw: 0, hipsYaw: 0.02, abdL: -0.12, abdR: -0.12, thighL: 0.52, kneeL: 0.48, thighR: -0.42, kneeR: 0.18 })],
              [0.66, P({ armPL: 1.28, armPR: 1.28, foreL: 0.14, foreR: 0.14, spinePitch: 0.12, spineYaw: 0.02, hipsYaw: 0.03, abdL: -0.16, abdR: -0.15, thighL: 0.50, kneeL: 0.46, thighR: -0.40, kneeR: 0.20 })],
              [1, GUARD_A]]) }
};
var APOLLO_SPECIALS=
{
          // Solar Aegis (Pedro): cúpula dourada de barreira de mana na
          // frente; projétil que bate dissolve, oponente que encosta
          // toma empurrão com dano leve; tatuagens brilhando.
          solarAegis: { label: 'Solar Aegis', type: 'barrierSpc', effect: 'solarAegis', dur: 1.10, a0: 0.30, a1: 0.85, cd: 2.4, push: 2.4, react: 0.22, power: 0.6, anchor: 'handR', dmg: 18, dissolvesProjectiles: true,
            keys: expandKeys([[0, GUARD_A],
              [0.15, P({ armPL: 1.05, armPR: 1.00, foreL: 1.25, foreR: 1.25, abdL: -0.05, abdR: -0.05, spinePitch: 0.10, hipsY: -0.13, kneeL: 0.46, kneeR: 0.42 })],
              [0.35, P({ armPL: 1.55, armPR: 1.55, abdL: -0.85, abdR: -0.85, spinePitch: -0.10, headPitch: -0.12, foreL: 0.12, foreR: 0.12, spineYaw: 0.04 })],
              [0.8, P({ armPL: 1.50, armPR: 1.50, abdL: -0.80, abdR: -0.80, foreL: 0.18, foreR: 0.18, spinePitch: -0.06, headPitch: -0.08, spineYaw: 0.06, hipsY: -0.09 })],
              [1, GUARD_A]]) },
          // Comet Kick (Pedro): salto curto, perna envolta em luz
          // solar dourada, chute lança oponente longe igual cometa.
          cometKick: { label: 'Comet Kick', type: 'dashSpc', effect: 'cometKick', dur: 0.92, a0: 0.40, a1: 0.72, cd: 1.8, push: 6.0, react: 0.38, power: 0.95, anchor: 'footR', trailW: 0.12, dmg: 65,
            keys: expandKeys([[0, GUARD_A],
              [0.15, P({ hipsY: -0.20, kneeL: 0.72, kneeR: 0.70, thighL: 0.50, thighR: -0.05, spinePitch: 0.16, armPL: 0.40, armPR: 0.25 })],
              [0.35, P({ hipsY: 0.22, thighR: -0.55, kneeR: 1.15, spinePitch: -0.14, thighL: 0.55, kneeL: 0.95, armPL: 1.10, armPR: 0.30, abdL: -0.50, abdR: -0.55, hipsYaw: 0.20 })],
              [0.58, P({ hipsY: 0.30, thighR: 1.55, kneeR: 0.05, spinePitch: 0.16, hipsYaw: -0.30, thighL: 0.05, kneeL: 1.20, armPL: 0.30, armPR: 0.15, abdL: -0.75, abdR: -0.75, spineYaw: -0.22, toeR: 0.36 })],
              [0.74, P({ hipsY: 0.14, thighR: 1.20, kneeR: 0.28, spinePitch: 0.12, hipsYaw: -0.26, thighL: 0.16, kneeL: 0.80, armPL: 0.45, armPR: 0.30, abdL: -0.60, abdR: -0.60, spineYaw: -0.16 })],
              [1, GUARD_A]]) },
          // Solar Orbs (Pedro): estala os dedos, três esferas de luz
          // solar orbitam e disparam uma atrás da outra.
          solarOrbs: { label: 'Solar Orbs', type: 'orbSpc', effect: 'solarOrbs', dur: 1.15, a0: 0.45, a1: 0.90, spawnU: 0.50, cd: 2.0, push: 1.4, react: 0.24, power: 0.8, anchor: 'handR', dmg: 45, orbs: 3,
            proj: { speed: 7.2, vy: 0, y: 1.25, size: 1.0, orb: true, count: 3, interval: 0.16 },
            keys: expandKeys([[0, GUARD_A],
              [0.24, P({ armPR: 1.20, foreR: 1.05, spineYaw: 0.02, headPitch: -0.05, armPL: 0.55, foreL: 0.40 })],
              [0.45, P({ armPR: 1.65, foreR: 0.35, headPitch: -0.08, spineYaw: 0.20, armPL: 0.45, foreL: 0.35 })],
              [0.75, P({ armPR: 1.45, foreR: 0.10, headPitch: -0.05, spineYaw: 0.28, armPL: 0.50, foreL: 0.40 })],
              [1, GUARD_A]]) }
};
var APOLLO_ULTIMATE_INCANDESCENCE=
{
          id: 'divineIncandescence', label: 'Divine Incandescence', dmg: 260,
          dashDur: 0.70, cineDur: 2.8, recoverDur: 0.9, cd: 6,
          dashSpeed: 0, reach: 3.60, power: 1.0, anchor: 'handR', trailW: 0.14,
          stylizedName: 'artes/ultimate1-nome.png', endsInKnockout: true,
          dashKeys: expandKeys([[0, GUARD_A],
            [0.6, P({ armPL: 1.2, armPR: 1.2, foreL: 0.9, foreR: 0.9, spinePitch: 0.10, hipsY: -0.12, kneeL: 0.44, kneeR: 0.40 })],
            [1, GUARD_A]]),
          cineKeys: expandKeys([[0, GUARD_A],
            [0.16, P({ armPL: 1.05, armPR: 1.00, foreL: 1.00, foreR: 1.00, spinePitch: 0.10, hipsY: -0.12 })],
            [0.38, P({ armPL: 1.35, armPR: 1.35, foreL: 0.55, foreR: 0.55, hipsY: -0.10, abdL: -0.12, abdR: -0.12, kneeL: 0.42, kneeR: 0.36 })],
            [0.58, P({ armPR: 2.05, foreR: 0.05, armPL: 0.55, spinePitch: -0.18, headPitch: -0.15, hipsY: -0.04, spineYaw: 0.24 })],
            [0.66, P({ armPR: 1.62, foreR: 0.04, armPL: 0.50, foreL: 0.80, spinePitch: 0.06, headPitch: -0.06, spineYaw: 0.36, thighL: 0.52, kneeL: 0.46 })],
            [0.84, P({ armPR: 1.58, foreR: 0.08, armPL: 0.54, foreL: 0.76, spinePitch: 0.03, headPitch: -0.06, spineYaw: 0.33, thighL: 0.50, kneeL: 0.44 })],
            [1, GUARD_A]]),
          recoverKeys: expandKeys([[0, GUARD_A], [0.4, P({ hipsY: -0.10, spinePitch: 0.08, armPL: 0.72, armPR: 0.58, kneeL: 0.40, kneeR: 0.32 })], [1, GUARD_A]])
};
var APOLLO_ULTIMATE_DRAGON=
{
          id: 'dragonOfTheSun', label: 'Dragon of the Sun', dmg: 299,
          dashDur: 0.70, cineDur: 3.4, recoverDur: 0.9, cd: 8,
          dashSpeed: 0, reach: 3.40, power: 1.0, anchor: 'handR', trailW: 0.13,
          stylizedName: 'artes/ultimate2-nome.png', endsInKnockout: true,
          dashKeys: expandKeys([[0, GUARD_A],
            [0.6, P({ armPL: 1.55, armPR: 1.55, abdL: -0.90, abdR: -0.90, spinePitch: -0.12, foreL: 0.20, foreR: 0.20 })],
            [1, GUARD_A]]),
          cineKeys: expandKeys([[0, GUARD_A],
            [0.12, P({ armPL: 1.00, armPR: 0.95, foreL: 1.20, foreR: 1.20, abdL: -0.08, abdR: -0.08, spinePitch: 0.12, hipsY: -0.13 })],
            [0.35, P({ armPL: 1.65, armPR: 1.65, abdL: -1.0, abdR: -1.0, headPitch: -0.16, foreL: 0.10, foreR: 0.10, spinePitch: -0.10 })],
            [0.58, P({ armPL: 1.40, armPR: 1.50, abdL: -0.75, abdR: -0.70, headPitch: -0.08, foreL: 0.25, foreR: 0.25, spinePitch: -0.04 })],
            [0.7, P({ armPR: 1.15, foreR: 1.15, headPitch: 0.05, armPL: 0.50, foreL: 0.40, spineYaw: 0.08 })],
            [0.86, P({ armPR: 1.18, foreR: 1.20, headPitch: -0.02, armPL: 0.55, foreL: 0.42, spineYaw: 0.10 })],
            [1, GUARD_A]]),
          recoverKeys: expandKeys([[0, GUARD_A], [0.4, P({ hipsY: -0.10, spinePitch: 0.07, armPL: 0.72, armPR: 0.60, kneeL: 0.40, kneeR: 0.32 })], [1, GUARD_A]])
};
// marks = instantes só do VISUAL dentro da cena (0 a 1 de cineDur).
var APOLLO_EFFECTS={
 basics:{visual:'mão e pé com luz solar dourada, núcleo claro e faíscas douradas proporcionais ao peso; pesado com esfera de luz estourando na palma; rasteira deslizando com faíscas no chão; empurrão de luz com as duas mãos afastando quem colar; estilo solto e debochado, como dançando'},
 solarAegis:{visual:'braços abertos erguendo cúpula dourada de barreira de mana na frente, superfície translúcida com runas solares e brilho de sol; projétil que bate dissolve em faíscas douradas; oponente que encosta toma empurrão com dano leve; tatuagens de dragão brilhando enquanto segura',dissolvesProjectiles:true},
 cometKick:{visual:'salto curto com perna envolta em luz solar dourada, chute lança oponente longe igual cometa com rastro de faíscas douradas e clarão no impacto'},
 solarOrbs:{visual:'estala os dedos e três esferas de luz solar dourada orbitam ele por um instante e disparam uma atrás da outra no oponente, cada uma explodindo em faísca dourada no impacto',orbs:3},
 divineIncandescence:{visual:'tatuagens douradas de dragão no peito e braços acendem, concentra um sol nas mãos, ergue o braço e dispara feixe de fogo dourado atravessando a tela lançando oponente igual cometa até o limite da arena, terminando em queda de nocaute; provocação do bronze na fala',reach:3.60,endsInKnockout:true,marks:{fire:0.56,end:0.84}},
 dragonOfTheSun:{visual:'tatuagens douradas de dragão se desprendem da pele como energia viva, dragão dourado espirala ao redor do oponente, morde/enrola ele no ar, concentra luz solar na boca e dispara tudo de uma vez em explosão dourada; oponente cai em nocaute; dragão volta pra pele como tatuagem enquanto ele ajeita os óculos',reach:3.40,endsInKnockout:true,marks:{out:0.14,bite:0.50,fire:0.60,back:0.66,home:0.90}},
 goldenTan:{visual:'brilho dourado crescente nas tatuagens de dragão enquanto não leva golpe, leitura clara do acúmulo até o limite; levar golpe apaga o brilho de uma vez e zera'},
 entry:{visual:'desce voando de braços abertos, óculos de sol, esferas de luz orbitando, pousa leve, ajeita os óculos com um dedo e entra na guarda relaxada, sem mudar tempo nem coreografia'},
 victory:{visual:'flutua deitado de lado no ar apoiado no cotovelo, óculos de sol, esferas orbitando devagar, boceja e volta a tomar sol'},
 dash:{visual:'desliza como raio de sol, corpo inclinado relaxado, rastro dourado brilhante com faíscas e imagens residuais dele sorrindo'}
};

/* ===================== VIDA E PESO DO CORPO ===================== */
var LIFE={
 jump:{thighL:0.12,kneeL:0.18,kneeR:0.14,armPL:-0.10,armPR:-0.08,abdL:-0.12,abdR:-0.12,spinePitch:-0.04},
 land:{hipsY:-0.07,kneeL:0.16,kneeR:0.14,thighL:0.08,thighR:0.06,spinePitch:0.06},
 block:{hipsY:-0.04,spinePitch:0.05,foreL:0.15,foreR:0.15,kneeL:0.08,kneeR:0.07},
 hurt:{hipsY:-0.04,spinePitch:-0.10,headPitch:-0.05,armPL:-0.12,armPR:-0.10,abdL:-0.10,abdR:-0.10}
};
// Soma por cima da pose pronta. Suba "peso" de 0 a 1 em uns 0,12 s ao
// trocar de estado, para a transição ficar limpa.
function addLife(out,state,time,peso){
 var k=peso===undefined?1:peso,b,s,w,c,n,q;
 if(state==='walk'||state==='run'){
  q=state==='run'?1.7:1;w=time*(state==='run'?12:7.5);s=Math.sin(w);c=Math.abs(Math.cos(w));
  out.hipsY-=0.018*q*c*k;out.hipsRoll+=0.022*q*s*k;out.spineYaw-=0.035*q*s*k;
  out.spinePitch+=(state==='run'?0.06:0.015)*k;out.armPL+=0.05*q*s*k;out.armPR-=0.05*q*s*k;
  return out;
 }
 if(LIFE[state]){for(n in LIFE[state])out[n]+=LIFE[state][n]*k;return out;}
 b=Math.sin(time*2.1);s=Math.sin(time*1.05+0.6);
 out.hipsY+=0.010*b*k;out.spinePitch+=0.016*b*k;out.headPitch-=0.012*b*k;
 out.hipsRoll+=0.022*s*k;out.spineYaw+=0.020*s*k;
 out.armPL+=0.026*b*k;out.armPR+=0.024*Math.sin(time*2.1-0.5)*k;
 out.foreL+=0.020*s*k;out.foreR-=0.018*s*k;out.kneeL-=0.012*b*k;out.kneeR-=0.012*b*k;
 return out;
}

/* ===================== EFEITOS EM TEMPO REAL =====================
 * Draw calls: faíscas, esferas, clarões, chamas e feixe saem em 1;
 * rastros em 1; cúpula em 1; dragão em 2; residuais só no dash.
 */
function createRuntime(THREE,scene,opts){
opts=opts||{};
var HIGH=opts.quality==='high',Z=opts.depthSign===-1?-1:1,FLOOR=opts.floorY||0;
var GLOW=opts.glow===undefined?1:Math.max(0,Math.min(1.3,opts.glow));
var MAX=HIGH?200:140,PN=HIGH?130:84,GH=HIGH?3:2;
var FAISCA=0,ESFERA=1,ESTRELA=2,ANEL=3,CHAMA=4,FEIXE=5,SELO=6,ESCAMA=7,HALO=8;
var V3=THREE.Vector3,T=0,DT=0,F=1,B={},disposed=false;
var vA=new V3(),vB=new V3(),vC=new V3(),vD=new V3(),vE=new V3();

function sm(a,b,x){x=(x-a)/((b-a)||1);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
function rnd(a,b){return a+Math.random()*(b-a);}
function hex(h,g){g=g||1;return new V3(Math.pow((h>>16&255)/255,g),Math.pow((h>>8&255)/255,g),Math.pow((h&255)/255,g));}

var U={uTime:{value:0},cDeep:{value:hex(APOLLO_MOVEMENT.colorDeep)},cMain:{value:hex(APOLLO_MOVEMENT.color)},cLight:{value:hex(APOLLO_MOVEMENT.colorLight)},cPale:{value:hex(APOLLO_MOVEMENT.colorPale)}};
function uni(x){var o={},k;for(k in U)o[k]=U[k];for(k in x)o[k]=x[k];return o;}

var root=new THREE.Group();root.name='apollo-fx';scene.add(root);

// Rampa única do Apollo: contorno dourado profundo até núcleo solar pálido.
var GL=[
 opts.linearOutput?'#define LIN':'',
 'uniform float uTime;uniform vec3 cDeep,cMain,cLight,cPale;',
 'vec3 ramp(float t){',
 ' vec3 c=mix(cDeep*.72,cMain,smoothstep(0.,.32,t));',
 ' c=mix(c,cLight,smoothstep(.36,.66,t));',
 ' c=mix(c,cPale,smoothstep(.78,1.,t));',
 '#ifdef LIN',
 ' c=pow(c,vec3(2.2));',
 '#endif',
 ' return c;}',''].join('\n');

function material(vs,fs,extra,kind){
 var p={uniforms:uni(extra),vertexShader:vs,fragmentShader:GL+fs,side:kind==='front'?THREE.FrontSide:THREE.DoubleSide};
 if(kind!=='solid'){
  p.transparent=true;p.depthWrite=false;p.blending=THREE.CustomBlending;p.blendEquation=THREE.AddEquation;
  p.blendSrc=THREE.OneFactor;p.blendDst=THREE.OneMinusSrcAlphaFactor;
 }
 return new THREE.ShaderMaterial(p);
}
function mesh(g,m,order){
 var o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;o.visible=false;
 o.raycast=function(){};root.add(o);return o;
}
function dyn(a){if(a.setUsage)a.setUsage(THREE.DynamicDrawUsage);return a;}

/* ---------- Sprites: um único draw call ---------- */
var SPR_V=[
 'attribute vec4 iPos,iSize,iLook;',
 'varying vec2 vP;varying vec4 vA;varying vec3 vB;',
 'void main(){',
 ' vP=position.xy;vA=iLook;vB=vec3(iSize.z,iSize.w,iSize.x/max(iSize.y,.001));',
 ' vec4 c=modelViewMatrix*vec4(iPos.xyz,1.);',
 ' vec2 ax=(viewMatrix*vec4(cos(iPos.w),sin(iPos.w),0.,0.)).xy;',
 ' float l=length(ax);ax=l>.05?ax/l:vec2(1.,0.);',
 ' vec2 o=position.xy*iSize.xy;',
 ' c.xy+=ax*o.x+vec2(-ax.y,ax.x)*o.y;',
 ' gl_Position=projectionMatrix*c;}'].join('\n');
var SPR_F=[
 'varying vec2 vP;varying vec4 vA;varying vec3 vB;',
 'void main(){',
 ' vec2 p=vP;float r=length(p),m=0.,t=0.,s=vB.x,g=vB.y,u=vA.w;',
 ' if(s<.5){float d=abs(p.x)+abs(p.y);m=1.-smoothstep(.80,1.,d);t=1.12-d;}',
 ' else if(s<1.5){',
 '  float a=atan(p.y,p.x);',
 '  float e=.86+.06*sin(a*5.+uTime*5.+g)+.05*sin(a*9.-uTime*7.+g*2.);',
 '  m=1.-smoothstep(e-.07,e,r);t=1.16-r*1.12-max(0.,-p.y)*.12;}',
 ' else if(s<2.5){',
 '  float a=atan(p.y,p.x);float k=abs(cos(a*4.+g));k*=k;k*=k;',
 '  float e=.30+.68*k*(.72+.28*sin(a*3.+g*3.));',
 '  float h=u*u*.55;',
 '  m=(1.-smoothstep(e-.07,e,r))*smoothstep(h-.08,h,r+.001);t=1.05-r/e*.85;}',
 ' else if(s<3.5){float w=.03+.12*(1.-u),d=abs(r-.84);m=1.-smoothstep(w*.7,w,d);t=.95-d/w*.7;}',
 ' else if(s<4.5){',
 '  float x=p.x*.5+.5,wv=sin(x*7.-uTime*16.+g)*.22*x;',
 '  float w=.80*sqrt(clamp(x*6.,0.,1.))*(1.-x),d=abs(p.y+wv);',
 '  m=1.-smoothstep(w-.09,w,d);t=1.05-d/max(w,.01)*.8-x*.40;}',
 ' else if(s<5.5){',
 '  float xf=p.x*vB.z;',
 '  float e=.66+.17*sin(xf*2.2-uTime*26.+g)+.11*sin(xf*4.7-uTime*41.+g*2.);',
 '  e*=.35+.65*smoothstep(0.,1.2,(p.x+1.)*vB.z);e*=smoothstep(0.,1.6,(1.-p.x)*vB.z);',
 '  float d=abs(p.y);m=1.-smoothstep(e-.08,e,d);t=1.06-d/max(e,.01)*1.05;}',
 ' else if(s<6.5){',
 '  float a=atan(p.y,p.x);',
 '  float q=1.-smoothstep(.03,.05,abs(r-.92));q=max(q,1.-smoothstep(.02,.04,abs(r-.60)));',
 '  float ray=step(.60,r)*step(r,.92)*smoothstep(.70,.82,cos(a*12.));',
 '  float lit=step(a/6.2831853+.5,u);',
 '  m=max(q*.75,ray*(.25+.75*lit));t=.35+.45*lit*ray+.15*lit;}',
 ' else if(s<7.5){float d=length(vec2(abs(p.x)+.45,p.y))/1.1;m=1.-smoothstep(.90,1.,d);t=.20+.80*(1.-smoothstep(.55,.95,d));}',
 ' else{float f=max(0.,1.-r);m=f*f;t=.40;}',
 ' float al=m*vA.y;if(al<.012)discard;',
 ' vec3 c=ramp(clamp(t*vA.x,0.,1.));',
 ' gl_FragColor=vec4(c*al,al*(1.-vA.z));}'].join('\n');

var sg=new THREE.InstancedBufferGeometry();
sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));
sg.setIndex([0,1,2,0,2,3]);
function inst(name){var a=dyn(new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4));sg.setAttribute(name,a);return a;}
var iPos=inst('iPos'),iSize=inst('iSize'),iLook=inst('iLook'),count=0;
sg.instanceCount=0;
var sprites=mesh(sg,material(SPR_V,SPR_F,{}),22);

function put(shape,x,y,z,rot,sx,sy,tone,alpha,add,u,seed){
 if(count>=MAX)return;
 var o=count*4,a=iPos.array,b=iSize.array,c=iLook.array;count++;
 a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=rot;
 b[o]=sx;b[o+1]=sy;b[o+2]=shape;b[o+3]=seed||0;
 c[o]=tone;c[o+1]=alpha;c[o+2]=add;c[o+3]=u||0;
}
// Esfera de luz: halo discreto atrás, corpo nítido com contorno na frente.
function core(v,r,seed){
 put(HALO,v.x,v.y,v.z-Z*0.04,0,r*2.6,r*2.6,1,0.30*GLOW,1,0,0);
 put(ESFERA,v.x,v.y,v.z+Z*0.06,0,r,r,1,1,0,0,seed||0);
}

/* ---------- Partículas: pool fixo, a mais velha é reaproveitada ---------- */
var PT=[],pi=0,i0;
for(i0=0;i0<PN;i0++)PT.push({life:0,max:1,shape:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,rot:0,vr:0,sx:0,sy:0,tone:1,add:0,grav:0,grow:0,seed:0});
function emit(shape,x,y,z,vx,vy,sx,sy,life,tone,add,grav,grow){
 var p=PT[pi];pi=(pi+1)%PN;
 p.shape=shape;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=shape===FAISCA?rnd(-0.6,0.6):0;
 p.sx=sx;p.sy=sy;p.life=p.max=life;p.tone=tone;p.add=add;p.grav=grav;p.grow=grow;
 p.seed=Math.random()*6.28;p.rot=shape===ESTRELA||shape===ESCAMA?p.seed:0;p.vr=shape===ESCAMA?rnd(-4,4):0;
}
function particles(dt){
 var i,p,u,k,drag=Math.max(0,1-2.2*dt);
 for(i=0;i<PN;i++){
  p=PT[i];if(p.life<=0)continue;
  p.life-=dt;if(p.life<=0)continue;
  u=1-p.life/p.max;
  p.vx*=drag;p.vz*=drag;p.vy=p.vy*drag-p.grav*dt;
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.vr*dt;
  if(p.grav>0&&p.y<FLOOR+0.02&&p.vy<0){p.y=FLOOR+0.02;p.vy*=-0.35;}
  k=p.grow?0.3+0.7*(1-(1-u)*(1-u)):1-u*u;
  put(p.shape,p.x,p.y,p.z,p.shape===FAISCA||p.shape===CHAMA?Math.atan2(p.vy,p.vx):p.rot,p.sx*k,p.sy*k,p.tone,p.shape===HALO?0.32*GLOW*(1-u):1,p.add,u,p.seed);
 }
}
// Impacto proporcional ao peso do golpe.
function burst(x,y,z,p,dir){
 var n=Math.round((HIGH?5:3)+p*(HIGH?11:8)),i,a,v;
 z+=Z*0.22;
 emit(HALO,x,y,z-Z*0.1,0,0,0.55+p*0.6,0.55+p*0.6,0.14+0.05*p,1,1,0,1);
 emit(ESTRELA,x,y,z,0,0,0.24+0.44*p,0.24+0.44*p,0.13+0.09*p,1.05,0,0,1);
 if(p>0.6)emit(ANEL,x,y,z,0,0,0.35+0.6*p,0.35+0.6*p,0.20+0.10*p,1,0,0,1);
 for(i=0;i<n;i++){
  a=rnd(-1.2,1.2);v=rnd(2.2,5.8)*(0.55+p*0.6);
  emit(FAISCA,x,y,z,Math.cos(a)*v*dir,Math.sin(a)*v+0.8,0.07+0.09*p,0.014+0.012*p,rnd(0.22,0.42),1,0,7,0);
 }
 if(p>=0.9)for(i=0;i<4;i++)emit(ESCAMA,x,y,z,rnd(0.5,2.6)*dir,rnd(0.6,2.8),0.05,0.075,rnd(0.35,0.55),0.95,0,5,0);
}

/* ---------- Rastros: seis fitas num único draw call ---------- */
var RN=6,RP=14,R=[],rp=new Float32Array(RN*RP*6),rr=new Float32Array(RN*RP*4),ri=[];
(function(){
 var k,i,a;
 for(k=0;k<RN;k++){
  R.push({x:new Float32Array(RP),y:new Float32Array(RP),z:new Float32Array(RP),a:new Float32Array(RP),n:0,w:0.1,life:0.15,acc:0,fed:false,px:0,py:0,pz:0});
  for(i=0;i<RP-1;i++){a=(k*RP+i)*2;ri.push(a,a+1,a+2,a+1,a+3,a+2);}
 }
})();
var rg=new THREE.BufferGeometry(),rPos=dyn(new THREE.BufferAttribute(rp,3)),rUv=dyn(new THREE.BufferAttribute(rr,2));
rg.setAttribute('position',rPos);rg.setAttribute('aR',rUv);rg.setIndex(ri);
var ribbonMesh=mesh(rg,material(
 'attribute vec2 aR;varying vec2 vR;void main(){vR=aR;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 ['varying vec2 vR;',
  'void main(){float d=abs(vR.x),a=vR.y;',
  ' float m=(1.-smoothstep(.82,1.,d+a*.18))*(1.-smoothstep(.70,1.,a));',
  ' if(m<.012)discard;',
  ' vec3 c=ramp(clamp((1.08-d*.95)*(1.-a*.62),0.,1.));gl_FragColor=vec4(c*m,m);}'].join('\n'),{}),20);
function feed(k,x,y,z,w,life){var r=R[k];r.fed=true;r.px=x;r.py=y;r.pz=z;r.w=w;r.life=life;}
function ribbons(dt){
 var any=false,k,i,r,n,j,a,b,tx,ty,l,w,o,q,ag;
 for(k=0;k<RN;k++){
  r=R[k];n=r.n;
  for(i=0;i<n;i++)r.a[i]+=dt;
  if(r.fed){
   if(n&&Math.abs(r.x[0]-r.px)+Math.abs(r.y[0]-r.py)>1.1)n=0;
   r.acc+=dt;
   if(n<2||r.acc>=0.014){
    r.acc=0;if(n<RP)n++;
    for(i=n-1;i>0;i--){r.x[i]=r.x[i-1];r.y[i]=r.y[i-1];r.z[i]=r.z[i-1];r.a[i]=r.a[i-1];}
   }
   r.x[0]=r.px;r.y[0]=r.py;r.z[0]=r.pz;r.a[0]=0;
  }
  while(n>0&&r.a[n-1]>=r.life)n--;
  r.n=n;r.fed=false;if(n>1)any=true;
  for(i=0;i<RP;i++){
   o=(k*RP+i)*6;q=(k*RP+i)*4;
   if(n<2){for(j=0;j<6;j++)rp[o+j]=0;rr[q]=-1;rr[q+1]=1;rr[q+2]=1;rr[q+3]=1;continue;}
   j=i<n?i:n-1;a=j>0?j-1:0;b=j<n-1?j+1:n-1;
   tx=r.x[a]-r.x[b];ty=r.y[a]-r.y[b];l=Math.sqrt(tx*tx+ty*ty)||1;tx/=l;ty/=l;
   ag=i<n?Math.min(1,r.a[j]/r.life):1;w=r.w*(1-ag*0.85);
   rp[o]=r.x[j]-ty*w;rp[o+1]=r.y[j]+tx*w;rp[o+2]=r.z[j];
   rp[o+3]=r.x[j]+ty*w;rp[o+4]=r.y[j]-tx*w;rp[o+5]=r.z[j];
   rr[q]=-1;rr[q+1]=ag;rr[q+2]=1;rr[q+3]=ag;
  }
 }
 ribbonMesh.visible=any;
 if(any){rPos.needsUpdate=true;rUv.needsUpdate=true;}
}

/* ---------- Cúpula do Solar Aegis ---------- */
var domeU={uOpen:{value:0},uRip:{value:2}};
var domeG=new THREE.SphereGeometry(1,HIGH?28:20,HIGH?12:8,0,Math.PI*2,0,Math.PI/2);
domeG.rotateZ(-Math.PI/2);
var dome=mesh(domeG,material(
 ['varying vec3 vL,vN,vV;',
  'void main(){vL=position;vec4 mv=modelViewMatrix*vec4(position,1.);',
  ' vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}'].join('\n'),
 ['uniform float uOpen,uRip;varying vec3 vL,vN,vV;',
  'void main(){',
  ' float q=length(vL.yz);if(q>uOpen)discard;',
  ' float f=1.-abs(dot(normalize(vN),normalize(vV)));f*=f;',
  ' float a=atan(vL.z,vL.y)+uTime*.25;',
  ' float k=a*2.5464791,id=mod(floor(k),16.);',
  ' vec2 c=vec2(fract(k),(q-.60)/.20);',
  ' float h=fract(sin(id*12.9898+1.)*43758.5453);',
  ' float ins=step(.12,c.y)*step(c.y,.88);',
  ' float g=1.-smoothstep(.07,.12,abs(c.x-.5));',
  ' g=max(g,(1.-smoothstep(.07,.13,abs(c.y-(.28+.44*h))))*step(abs(c.x-.5),.30));',
  ' g=max(g,(1.-smoothstep(.07,.13,abs(c.y-.78)))*step(abs(c.x-.5),.30)*step(.5,h));',
  ' g*=ins;',
  ' float line=max(1.-smoothstep(.012,.024,abs(q-.58)),1.-smoothstep(.012,.024,abs(q-.82)));',
  ' float ray=(1.-smoothstep(.05,.10,abs(fract(k*.5)-.5)))*step(.20,q)*step(q,.54);',
  ' float edge=smoothstep(uOpen-.07,uOpen,q);',
  ' float rip=1.-smoothstep(.04,.10,abs(q-uRip));',
  ' float ink=max(max(g,line),max(ray*.7,max(edge,rip)));',
  ' float al=clamp(.14+f*.42+ink*.72,0.,.92);',
  ' vec3 col=ramp(clamp(.22+f*.35+ink*.50,0.,1.));',
  ' gl_FragColor=vec4(col*al,al);}'].join('\n'),domeU,'front'),21);

/* ---------- Dragão: corpo em tubo + cabeça low-poly, opaco ---------- */
var DS=HIGH?44:32,DC=7,DV=DC+2,DLEN=0.5;
var dp=new Float32Array(DS*DV*3),dn=new Float32Array(DS*DV*3),dgU={uJaw:{value:0}};
var dragonM=material(
 ['attribute vec3 aD;uniform float uJaw;varying vec3 vD,vN;',
  'void main(){vD=aD;vec3 p=position;',
  ' if(aD.z>2.5&&aD.z<3.5){vec2 h=vec2(.02,-.05),q=p.xy-h;float c=cos(uJaw),s=sin(uJaw);',
  '  p.xy=h+vec2(q.x*c+q.y*s,-q.x*s+q.y*c);}',
  ' vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}'].join('\n'),
 ['varying vec3 vD,vN;',
  'void main(){',
  ' float l=dot(normalize(vN),normalize(vec3(.35,.85,'+(Z>0?'.40':'-.40')+')))*.5+.5;',
  ' float t=.10+.60*l;',
  ' if(vD.z<.5){',
  '  vec2 q=vec2(vD.x*46.,vD.y*6.);q.y+=.5*mod(floor(q.x),2.);',
  '  vec2 f=vec2(fract(q.x),fract(q.y)-.5);',
  '  t-=smoothstep(.48,.64,length(vec2(f.x*.8,f.y*1.15)))*.34;',
  '  t+=.22*smoothstep(.75,1.,sin(vD.x*22.-uTime*9.));}',
  ' else if(vD.z<1.5)t=.42+.42*vD.y+.12*l;',
  ' else if(vD.z>3.5)t=1.;',
  ' gl_FragColor=vec4(ramp(clamp(t,0.,1.)),1.);}'].join('\n'),dgU,'solid');
var dg=new THREE.BufferGeometry(),dPos=dyn(new THREE.BufferAttribute(dp,3)),dNor=dyn(new THREE.BufferAttribute(dn,3));
(function(){
 var da=new Float32Array(DS*DV*3),di=[],i,j,o,a;
 for(i=0;i<DS;i++){
  for(j=0;j<DV;j++){o=(i*DV+j)*3;da[o]=i/(DS-1);da[o+1]=j<DC?j/(DC-1):j-DC;da[o+2]=j<DC?0:1;}
  if(i<DS-1)for(j=0;j<DV-1;j++){if(j===DC-1)continue;a=i*DV+j;di.push(a,a+1,a+DV,a+1,a+DV+1,a+DV);}
 }
 dg.setAttribute('position',dPos);dg.setAttribute('normal',dNor);
 dg.setAttribute('aD',new THREE.BufferAttribute(da,3));dg.setIndex(di);
})();
var hg=new THREE.BufferGeometry();
(function(){
 var pos=[],ad=[],FC=[0,1,3,0,3,2,4,6,7,4,7,5,0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3];
 // Bloco afunilado de c0 até c1; w = meia largura, h = meia altura.
 function fr(c0,w0,h0,c1,w1,h1,part){
  var v=[],e,y,z,k,q;
  for(e=0;e<2;e++)for(y=-1;y<2;y+=2)for(z=-1;z<2;z+=2){
   q=e?c1:c0;v.push([q[0],q[1]+y*(e?h1:h0),q[2]+z*(e?w1:w0)]);
  }
  for(k=0;k<FC.length;k++){q=v[FC[k]];pos.push(q[0],q[1],q[2]);ad.push(0,FC[k]>3?1:0,part);}
 }
 var s,k,a;
 fr([-0.16,0.03,0],0.12,0.11,[0.08,0.05,0],0.11,0.09,2);
 fr([0.08,0.05,0],0.095,0.07,[0.36,0.02,0],0.055,0.045,2);
 fr([0.02,-0.06,0],0.08,0.028,[0.33,-0.05,0],0.045,0.018,3);
 for(s=-1;s<2;s+=2){
  fr([-0.08,0.12,s*0.07],0.028,0.028,[-0.26,0.26,s*0.12],0.018,0.018,2);
  fr([-0.26,0.26,s*0.12],0.018,0.018,[-0.44,0.30,s*0.15],0.002,0.002,2);
  fr([0.01,0.10,s*0.10],0.018,0.020,[0.09,0.09,s*0.095],0.012,0.012,4);
  fr([0.30,0.04,s*0.05],0.008,0.008,[0.12,-0.10,s*0.24],0.001,0.001,1);
 }
 for(k=-2;k<3;k++){
  a=k*0.62;
  fr([-0.12,Math.cos(a)*0.10+0.02,Math.sin(a)*0.10],0.036,0.036,[-0.50,Math.cos(a)*0.28+0.05,Math.sin(a)*0.28],0.002,0.002,1);
 }
 hg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
 hg.setAttribute('aD',new THREE.BufferAttribute(new Float32Array(ad),3));
 hg.computeVertexNormals();
})();
var dBody=mesh(dg,dragonM,5),dHead=mesh(hg,dragonM,5);
dHead.matrixAutoUpdate=false;
var dA=new V3(),dF=new V3(),h0=new V3(),h1=new V3(),t0=new V3(),t1=new V3();
var pt=new V3(),pq=new V3(),tg=new V3(),nr=new V3(),bn=new V3(),mouth=new V3(),scl=new V3();

function helix(h,o){
 var a=(F>0?Math.PI:0)+h*Math.PI*4,r=0.66-0.10*h;
 return o.set(dF.x+Math.cos(a)*r,dF.y+0.35+h*1.5,dF.z+Math.sin(a)*r);
}
function bz(a,b,c,d,t){var k=1-t;return a*k*k*k+3*b*k*k*t+3*c*k*t*t+d*t*t*t;}
// Caminho único: sai do peito, enrola no oponente e volta para a pele.
function path(s,o){
 var t;
 if(s<=0||s>=1)return o.copy(dA);
 if(s<0.22){
  t=s/0.22;
  return o.set(bz(dA.x,dA.x+F*0.35,h0.x-t0.x*0.55,h0.x,t),bz(dA.y,dA.y+0.75,h0.y-t0.y*0.55,h0.y,t),bz(dA.z,dA.z+Z*0.45,h0.z-t0.z*0.55,h0.z,t));
 }
 if(s<=0.72)return helix((s-0.22)/0.5,o);
 t=(s-0.72)/0.28;
 return o.set(bz(h1.x,h1.x+t1.x*0.55,dA.x+F*0.5,dA.x,t),bz(h1.y,h1.y+t1.y*0.55+0.2,dA.y+0.8,dA.y,t),bz(h1.z,h1.z+t1.z*0.55,dA.z-Z*0.4,dA.z,t));
}
function drawDragon(hs,look,jaw){
 var i,j,s,f,rad,a,c,q,o,l,cr;
 helix(0,h0);helix(0.01,t0).sub(h0).normalize();
 helix(1,h1);helix(0.99,t1).sub(h1).multiplyScalar(-1).normalize();
 nr.set(0,1,0);tg.set(F,0,0);
 for(i=0;i<DS;i++){
  f=i/(DS-1);s=hs-f*DLEN;path(s,pt);path(s+0.006,pq);pq.sub(pt);
  if(pq.lengthSq()>1e-8)tg.copy(pq).normalize();
  l=nr.dot(tg);nr.x-=tg.x*l;nr.y-=tg.y*l;nr.z-=tg.z*l;
  if(nr.lengthSq()<1e-4)nr.set(0,0,1);
  nr.normalize();bn.crossVectors(tg,nr);
  rad=0.135*Math.min(1,0.72+f*2)*Math.pow(1-f*0.96,0.7)*Math.max(0,Math.min(1,s*12))*Math.max(0,Math.min(1,(1-s)*12));
  pt.y+=Math.sin(T*5-i*0.6)*0.025;
  for(j=0;j<DC;j++){
   a=j/(DC-1)*Math.PI*2;c=Math.cos(a);q=Math.sin(a);o=(i*DV+j)*3;
   dn[o]=nr.x*c+bn.x*q;dn[o+1]=nr.y*c+bn.y*q;dn[o+2]=nr.z*c+bn.z*q;
   dp[o]=pt.x+dn[o]*rad;dp[o+1]=pt.y+dn[o+1]*rad;dp[o+2]=pt.z+dn[o+2]*rad;
  }
  for(j=0;j<2;j++){
   cr=j?rad*(i%2?2.5:1.6):rad*0.8;o=(i*DV+DC+j)*3;
   dp[o]=pt.x+nr.x*cr-(j?tg.x*rad*0.8:0);dp[o+1]=pt.y+nr.y*cr-(j?tg.y*rad*0.8:0);dp[o+2]=pt.z+nr.z*cr-(j?tg.z*rad*0.8:0);
   dn[o]=bn.x;dn[o+1]=bn.y;dn[o+2]=bn.z;
  }
 }
 dPos.needsUpdate=true;dNor.needsUpdate=true;dBody.visible=true;
 if(hs<0.995){
  path(hs,pt);path(hs-0.006,pq);tg.copy(pt).sub(pq);
  if(tg.lengthSq()<1e-8)tg.set(F,0,0);
  tg.normalize();
  if(look>0){pq.set(dF.x,dF.y+1.15,dF.z).sub(pt).normalize();tg.lerp(pq,look).normalize();}
  nr.set(0,1,0);l=nr.dot(tg);nr.x-=tg.x*l;nr.y-=tg.y*l;nr.z-=tg.z*l;
  if(nr.lengthSq()<1e-4)nr.set(0,0,1);
  nr.normalize();bn.crossVectors(tg,nr);
  l=1.15*Math.max(0.01,Math.min(1,hs*8,(1-hs)*8));
  dHead.matrix.makeBasis(tg,nr,bn).scale(scl.set(l,l,l)).setPosition(pt);
  dHead.matrixWorldNeedsUpdate=true;dHead.visible=true;dgU.uJaw.value=jaw;
  mouth.copy(pt).addScaledVector(tg,0.34*l);
 }
}

/* ---------- Corpo: contorno, tatuagens, óculos e residuais ---------- */
var uGlow={value:0},uRim={value:0.36*GLOW},uRimC={value:hex(APOLLO_MOVEMENT.color,2.2)},uShade={value:hex(APOLLO_MOVEMENT.colorDeep,2.2)};
var patched=[],emis=[],glass=null,glassS=new V3(1,1,1),src=[],ghosts=[],gi=0;
var tan=0,glow=0,glowT=0;

function under(o,p){while(o){if(o===p)return true;o=o.parent;}return false;}
function patch(m){
 var i,prev,key;
 if(!(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return;
 for(i=0;i<patched.length;i++)if(patched[i].m===m)return;
 prev=m.onBeforeCompile;key=m.customProgramCacheKey;patched.push({m:m,prev:prev,key:key});
 m.onBeforeCompile=function(sh,rd){
  if(prev)prev.call(m,sh,rd);
  sh.uniforms.apGlow=uGlow;sh.uniforms.apRim=uRim;sh.uniforms.apCol=uRimC;sh.uniforms.apShade=uShade;
  sh.fragmentShader='uniform float apGlow,apRim;\nuniform vec3 apCol,apShade;\n'+sh.fragmentShader.replace('#include <tonemapping_fragment>',
   ['{float apF=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);',
    'float apL=dot(gl_FragColor.rgb,vec3(.30,.59,.11));',
    'gl_FragColor.rgb+=apShade*.04*(1.-smoothstep(0.,.25,apL));',
    'gl_FragColor.rgb=mix(gl_FragColor.rgb,apCol,smoothstep(.56,.86,apF)*min(.85,apRim*(1.+1.2*apGlow)));}',
    '#include <tonemapping_fragment>'].join('\n'));
 };
 m.customProgramCacheKey=function(){return(key?key.call(m):'')+'|apolloRim';};
 m.needsUpdate=true;
}
function ghostMat(m){
 var g=new THREE.MeshBasicMaterial({map:m.map||null,color:APOLLO_MOVEMENT.colorLight,transparent:true,opacity:0,side:m.side,alphaTest:m.alphaTest||0,fog:false});
 if(parseInt(THREE.REVISION,10)<129)g.skinning=true;
 return g;
}
function buildGhosts(){
 var g,k,i,s,m,d,bones;
 for(k=0;k<GH;k++){
  g={life:0,m:[],mats:[]};
  for(i=0;i<src.length;i++){
   s=src[i];
   m=Array.isArray(s.material)?s.material.map(ghostMat):ghostMat(s.material);
   g.mats=g.mats.concat(m);
   if(s.isSkinnedMesh){
    d=new THREE.SkinnedMesh(s.geometry,m);
    bones=s.skeleton.bones.map(function(){return new THREE.Bone();});
    d.bindMode=s.bindMode;d.bind(new THREE.Skeleton(bones,s.skeleton.boneInverses),s.bindMatrix);
    d.boundingSphere=new THREE.Sphere();
   }else d=new THREE.Mesh(s.geometry,m);
   if(s.morphTargetInfluences)d.morphTargetInfluences=s.morphTargetInfluences;
   d.matrixAutoUpdate=false;d.frustumCulled=false;d.visible=false;d.renderOrder=10;d.raycast=function(){};
   root.add(d);g.m.push(d);
  }
  ghosts.push(g);
 }
}
// Congela a pose atual (rosto, sorriso e óculos inclusos) atrás dele.
function capture(){
 var g,i,b,s,d;
 if(!ghosts.length)return;
 g=ghosts[gi];gi=(gi+1)%ghosts.length;g.life=0.26;
 for(i=0;i<src.length;i++){
  s=src[i];d=g.m[i];d.visible=s.visible;d.matrix.copy(s.matrixWorld);
  if(d.isSkinnedMesh){
   for(b=0;b<d.skeleton.bones.length;b++){
    d.skeleton.bones[b].matrixWorld.copy(s.skeleton.bones[b].matrixWorld);
    d.skeleton.bones[b].matrixWorld.elements[14]-=Z*0.14;
   }
  }else d.matrix.elements[14]-=Z*0.14;
  d.matrixWorldNeedsUpdate=true;
 }
}
function fadeGhosts(dt){
 var k,i,g,o;
 for(k=0;k<ghosts.length;k++){
  g=ghosts[k];if(g.life<=0)continue;
  g.life-=dt;o=Math.max(0,g.life/0.26)*0.5;
  for(i=0;i<g.mats.length;i++)g.mats[i].opacity=o;
  if(g.life<=0)for(i=0;i<g.m.length;i++)g.m[i].visible=false;
 }
}
function unbind(){
 var i,k;
 for(i=0;i<patched.length;i++){
  patched[i].m.onBeforeCompile=patched[i].prev;patched[i].m.customProgramCacheKey=patched[i].key;patched[i].m.needsUpdate=true;
 }
 for(i=0;i<emis.length;i++)emis[i].m.emissiveIntensity=emis[i].v;
 for(k=0;k<ghosts.length;k++){
  for(i=0;i<ghosts[k].m.length;i++){
   root.remove(ghosts[k].m[i]);
   if(ghosts[k].m[i].skeleton&&ghosts[k].m[i].skeleton.dispose)ghosts[k].m[i].skeleton.dispose();
  }
  for(i=0;i<ghosts[k].mats.length;i++)ghosts[k].mats[i].dispose();
 }
 patched=[];emis=[];ghosts=[];src=[];gi=0;glass=null;B={};
}
function bind(b){
 unbind();B=b||{};
 if(B.sunglasses){glass=B.sunglasses;glassS.copy(glass.scale);}
 if(!B.model)return api;
 B.model.traverse(function(o){
  if(!o.isMesh)return;
  src.push(o);
  if(glass&&under(o,glass))return;
  (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){
   if(!m)return;
   if(opts.rim!==false)patch(m);
   // Só mexe no brilho quando existe máscara das tatuagens.
   if(m.emissiveMap&&!emis.some(function(e){return e.m===m;}))emis.push({m:m,v:m.emissiveIntensity});
  });
 });
 // Modelo muito dividido: sem residual, para não pesar nem sair
 // cópia incompleta sem os óculos.
 if(src.length&&src.length<=6)buildGhosts();
 return api;
}

/* ---------- Posições ---------- */
var FB={handR:[0.45,1.18],handL:[0.42,1.22],footR:[0.35,0.30],footL:[0.35,0.12],chest:[0.04,1.32]};
function base(o){if(B.root&&B.root.getWorldPosition)B.root.getWorldPosition(o);else o.set(0,FLOOR,0);return o;}
function at(name,o){
 var a=B.anchors&&B.anchors[name];
 if(a&&a.getWorldPosition)a.getWorldPosition(o);
 else{base(o);o.x+=FB[name][0]*F;o.y+=FB[name][1];}
 return o;
}
function foeAt(o){
 if(B.foe&&B.foe.getWorldPosition)B.foe.getWorldPosition(o);else{base(o);o.x+=F*1.4;}
 return o;
}

/* ---------- Condução dos golpes ---------- */
var M={name:null,u:0,pu:-1,hit:false,phase:'cine',fed:false,burst:false},acc=0,foeT=0,rip=2,angF=Math.PI/2,lastX=0,lastY=0;
var O=[{x:0,y:0,z:0,fed:false},{x:0,y:0,z:0,fed:false},{x:0,y:0,z:0,fed:false}];
function cross(t){return M.pu<t&&M.u>=t;}
function ticks(rate){acc+=rate*DT;var n=acc|0;acc-=n;return n>4?4:n;}
function spark(v,p){emit(FAISCA,v.x,v.y,v.z+Z*0.08,rnd(-1.4,0.6)*F,rnd(-0.4,1.8),0.05+0.05*p,0.012+0.008*p,rnd(0.16,0.32),1,0,5,0);}
function inward(v,rad){
 var a=Math.random()*6.283,c=Math.cos(a),s=Math.sin(a);
 emit(FAISCA,v.x+c*rad,v.y+s*rad,v.z+Z*0.1,-c*rad*4.6,-s*rad*4.6,0.08,0.014,0.24,1,0,0,0);
}
var SPOTS=['chest','handL','handR','footL','footR'];
function glint(tone,vy,grav){
 at(SPOTS[Math.random()*SPOTS.length|0],vE);
 emit(ESCAMA,vE.x+rnd(-0.10,0.10),vE.y+rnd(-0.08,0.12),vE.z+Z*0.14,rnd(-0.15,0.15),vy,0.032,0.050,rnd(0.35,0.55),tone,0,grav,0);
}
// Frente da órbita passa baixa e o fundo passa alto: o rosto fica livre.
function orbit(c,i,R0,speed,size,tilt){
 var a=T*speed+i*2.0943951,x=c.x+Math.cos(a)*R0,s=Math.sin(a),z=c.z+s*R0,y=c.y-s*Z*tilt;
 if(size<=0.004)return;
 vE.set(x,y,z);core(vE,size,i*2);feed(2+i,x,y,z,size*0.62,0.16);
}

function basics(n,d,u){
 var p=d.power,w=d.trailW||0.04+0.05*p,act=u>=d.a0*0.72&&u<=d.a1+0.05,heavy=n==='heavy',i;
 var c=sm(0.06,d.a0,u)*(1-sm(d.a1,d.a1+0.16,u)),r=heavy?0.07+0.17*sm(0.10,0.52,u):0.04+0.06*p;
 at(d.anchor,vA);
 if(heavy&&u>=0.55)c=0;
 if(c>0.03)core(vA,r*c);
 if(act){
  feed(0,vA.x,vA.y,vA.z,w,0.10+0.07*p);
  for(i=ticks(14+30*p);i>0;i--)spark(vA,p);
 }
 if(n==='light'&&cross(d.a0))emit(ESTRELA,vA.x+F*0.08,vA.y,vA.z+Z*0.1,0,0,0.20,0.20,0.12,1,0,0,1);
 if(heavy){
  if(u<0.5&&Math.random()<DT*30)inward(vA,0.38);
  if(cross(0.55))burst(vA.x+F*0.12,vA.y,vA.z,0.78,F);
 }
 if(n==='low'){
  if(cross(d.a0))emit(ANEL,vA.x,FLOOR+0.05,vA.z,0,0,0.58,0.09,0.24,1,0,0,1);
  if(act&&Math.random()<DT*60)emit(FAISCA,vA.x,FLOOR+0.04,vA.z+Z*0.1,-F*rnd(1.2,3.2),rnd(0.8,2.4),0.10,0.016,rnd(0.2,0.36),1,0,8,0);
 }
 if(n==='air'&&act)flames(vA,0.20,0.09,1);
 if(n==='push'){
  at('handL',vB);if(c>0.03)core(vB,r*c,3);
  if(act)feed(1,vB.x,vB.y,vB.z,w,0.15);
  if(cross(d.a0))for(i=0;i<2;i++)emit(ANEL,(vA.x+vB.x)*0.5+F*(0.14+i*0.16),(vA.y+vB.y)*0.5,vA.z+Z*0.1,F*2.2,0,0.15,0.48-i*0.12,0.26,1,0,0,1);
 }
}
// Línguas de fogo presas ao membro, apontando para trás do movimento.
function flames(v,len,wid,k){
 var dx=v.x-lastX,dy=v.y-lastY,i,a;
 if(dx*dx+dy*dy>0.0002&&dx*dx+dy*dy<1)angF=Math.atan2(-dy,-dx);
 for(i=-1;i<2;i+=2){
  a=angF+i*0.24;
  put(CHAMA,v.x+Math.cos(a)*len*0.75*k,v.y+Math.sin(a)*len*0.75*k,v.z+Z*0.05*i,a,len*k,wid*k,1,1,0,0,i*2.1);
 }
}
function aegis(d,u){
 var open=sm(0.16,d.a0,u)*(1-sm(d.a1,0.97,u));
 glowT=Math.max(glowT,0.9*open);base(vC);
 if(open>0.02){
  dome.visible=true;domeU.uOpen.value=open*1.01;
  dome.position.set(vC.x+F*0.30,vC.y+1.0,vC.z);dome.rotation.y=F>0?0:Math.PI;
  dome.scale.set(0.62,0.90+0.16*open,0.72+0.13*open);
 }
 if(cross(d.a0)){emit(ANEL,vC.x+F*0.5,vC.y+1.0,vC.z+Z*0.2,F*0.8,0,0.32,1.10,0.26,1,0,0,1);for(var i=0;i<4;i++)glint(1,0.6,0);}
 if(open>0.8&&Math.random()<DT*9)glint(1,0.45,0);
}
function comet(d,u){
 var c=sm(0.12,0.34,u)*(1-sm(d.a1,d.a1+0.18,u)),i;
 at(d.anchor,vA);glowT=Math.max(glowT,0.6*c);
 if(c>0.03){core(vA,0.115*c);flames(vA,0.32,0.15,c);}
 if(u>=d.a0*0.8&&u<=d.a1+0.06){
  feed(0,vA.x,vA.y,vA.z,d.trailW*1.5,0.22);
  for(i=ticks(HIGH?70:44);i>0;i--)emit(FAISCA,vA.x,vA.y,vA.z+Z*0.08,-F*rnd(1,4),rnd(-1,1.6),0.12,0.018,rnd(0.2,0.4),1,0,4,0);
 }
 if(cross(d.a0))emit(ANEL,vA.x,vA.y,vA.z,0,0,0.42,0.42,0.22,1,0,0,1);
}
function orbs(d,u){
 var i,go,grow=sm(0.10,0.30,u);
 base(vC);vC.y+=1.0;at('handR',vA);glowT=Math.max(glowT,0.45*grow*(1-sm(0.85,1,u)));
 for(i=0;i<3;i++){go=d.spawnU+i*d.proj.interval/d.dur;if(u<go)orbit(vC,i,0.62,5.2,0.105*grow,0.30);}
 if(cross(0.42)){emit(ESTRELA,vA.x,vA.y+0.06,vA.z+Z*0.1,0,0,0.26,0.26,0.13,1.05,0,0,1);for(i=0;i<4;i++)spark(vA,0.6);}
}
function sunBeam(u,ph){
 var m=APOLLO_EFFECTS.divineIncandescence.marks,cine=ph==='cine',i,g,r,tx,ty,q,dx,dy,len,h,rot,k,mx,my;
 if(ph==='recover'){glowT=Math.max(glowT,0.5*(1-u));return;}
 g=cine?0.25+0.75*sm(0.04,m.fire-0.06,u):0.25*u;
 glowT=Math.max(glowT,cine?1-0.6*sm(m.end,1,u):0.4+0.6*u);
 if(!cine)u=0;
 at('handL',vA);at('handR',vB);
 if(u>=m.fire-0.08)vA.copy(vB);else vA.lerp(vB,0.5);
 r=(0.06+0.26*g)*(1-0.55*sm(m.fire,m.fire+0.05,u))*(1-sm(m.end-0.02,m.end+0.06,u));
 if(r>0.01)core(vA,r);
 k=1-sm(m.fire+0.04,m.fire+0.16,u);
 if(k>0.02){at('chest',vD);put(SELO,vD.x-F*0.1,vD.y,vD.z-Z*0.45,0,0.88*k,0.88*k,1,0.9,0,g,0);}
 if(u<m.fire){for(i=ticks(HIGH?40:24);i>0;i--)inward(vA,0.62);if(Math.random()<DT*10)glint(1,0.5,0);}
 if(!cine)return;
 if(cross(m.fire)){burst(vA.x+F*0.15,vA.y,vA.z,0.95,F);capture();}
 h=0.27*sm(m.fire,m.fire+0.03,u)*(1-sm(m.end-0.04,m.end+0.05,u))*(1+0.06*Math.sin(T*47));
 if(h<0.01)return;
 // Acertou: segue o oponente arremessado. Errou: morre no alcance do golpe.
 if(M.hit){foeAt(vD);vD.y+=0.95;tx=vD.x;ty=vD.y;}
 else{base(vC);tx=vC.x+F*APOLLO_ULTIMATE_INCANDESCENCE.reach;ty=vC.y+1.2;}
 if((tx-vA.x)*F<0.35)tx=vA.x+F*0.35;
 q=sm(m.fire,m.fire+0.05,u);dx=(tx-vA.x)*q;dy=(ty-vA.y)*q;len=Math.sqrt(dx*dx+dy*dy)||0.01;
 if(len>16){dx*=16/len;dy*=16/len;len=16;}
 rot=Math.atan2(dy,dx);mx=vA.x+dx*0.5;my=vA.y+dy*0.5;
 put(FEIXE,mx,my,vA.z+Z*0.04,rot,len*0.5,h*1.15,0.80,1,0,0,1);
 put(FEIXE,mx,my,vA.z+Z*0.07,rot,len*0.5,h*0.55,1.20,1,0,0,2.7);
 for(i=ticks(HIGH?56:34);i>0;i--){
  k=Math.random();q=Math.random()<0.5?-1:1;
  emit(k<0.6?CHAMA:FAISCA,vA.x+dx*Math.random(),vA.y+dy*0.5+q*h*0.7,vA.z+Z*0.1,F*rnd(2,4.5),q*rnd(0.6,1.8),0.17,k<0.6?0.07:0.018,rnd(0.16,0.3),1,0,0,0);
 }
 if(M.hit&&u>m.fire+0.04){
  feed(1,vD.x,vD.y,vD.z-Z*0.1,0.24,0.22);
  put(ESTRELA,vD.x-F*0.15,vD.y,vD.z+Z*0.2,T*3,0.32+0.04*Math.sin(T*31),0.32,1,1,0,0.55,1);
 }
}
function dragon(u,ph){
 var m=APOLLO_EFFECTS.dragonOfTheSun.marks,hs,look,jaw,c,dx,dy,i;
 if(ph==='dash'){glowT=1;if(Math.random()<DT*14)glint(1,0.6,0);return;}
 if(ph==='recover'){glowT=Math.max(glowT,0.5*(1-u));return;}
 // Enquanto o dragão está solto a pele apaga; acende quando ele volta.
 glowT=Math.max(glowT,u<m.out?1:u<m.home-0.06?0.25:1-0.5*sm(m.home,1,u));
 at('chest',dA);
 if(u<m.fire||M.pu<0){if(M.hit)foeAt(dF);else{base(dF);dF.x+=F*(APOLLO_ULTIMATE_DRAGON.reach-0.66);}}
 if(u<m.out+0.10)for(i=ticks(22);i>0;i--)glint(1,0.9,0);
 if(cross(m.out))emit(ANEL,dA.x,dA.y,dA.z+Z*0.2,0,0,0.5,0.5,0.26,1,0,0,1);
 hs=u<m.bite?0.72*sm(m.out,m.bite,u):0.72+0.78*sm(m.back,m.home,u);
 if(hs>0.004&&hs<1.495){
  look=sm(m.bite-0.06,m.bite,u)*(1-sm(m.back,m.back+0.06,u));
  jaw=u<m.bite?0.10+0.62*sm(m.bite-0.14,m.bite-0.03,u)*(1-sm(m.bite-0.02,m.bite,u)):u<m.back&&M.hit?0.12+0.62*sm(m.bite+0.02,m.fire,u):0.10;
  drawDragon(hs,look,jaw);
  if(Math.random()<DT*(HIGH?26:14)&&hs<0.99)emit(FAISCA,pt.x,pt.y,pt.z,rnd(-0.8,0.8),rnd(-0.2,1.2),0.07,0.014,0.3,1,0,2,0);
 }
 if(M.hit){
  if(cross(m.bite))burst(dF.x,dF.y+1.25,dF.z,0.55,F);
  if(u>m.bite+0.02&&u<m.fire){c=sm(m.bite+0.02,m.fire,u);core(mouth,0.04+0.15*c);if(Math.random()<DT*36)inward(mouth,0.5);}
  if(cross(m.fire)){burst(dF.x,dF.y+1.0,dF.z,1.30,F);emit(ANEL,dF.x,dF.y+0.06,dF.z,0,0,1.5,0.22,0.36,1,0,0,1);}
  if(u>=m.fire&&u<m.fire+0.05){
   dx=dF.x-mouth.x;dy=dF.y+1.0-mouth.y;c=1-sm(m.fire+0.015,m.fire+0.05,u);
   put(FEIXE,mouth.x+dx*0.5,mouth.y+dy*0.5,mouth.z+Z*0.1,Math.atan2(dy,dx),Math.sqrt(dx*dx+dy*dy)*0.5+0.05,0.20*c+0.01,1.1,1,0,0,1);
  }
 }
 if(cross(m.home))for(i=0;i<7;i++)glint(1.05,0.4,0);
}
function drive(){
 var n=M.name,u=M.u,k,i;
 if(APOLLO_BASICS[n])basics(n,APOLLO_BASICS[n],u);
 else if(n==='solarAegis')aegis(APOLLO_SPECIALS[n],u);
 else if(n==='cometKick')comet(APOLLO_SPECIALS[n],u);
 else if(n==='solarOrbs')orbs(APOLLO_SPECIALS[n],u);
 else if(n==='divineIncandescence')sunBeam(u,M.phase);
 else if(n==='dragonOfTheSun')dragon(u,M.phase);
 else if(n==='grab'){
  k=sm(0.25,0.65,u);at(B.grabOrbHand||'handL',vA);
  if(k>0.03&&!M.burst){core(vA,0.05+0.13*k);if(Math.random()<DT*32)inward(vA,0.42);}
 }else if(n==='dash'){
  at('chest',vA);feed(5,vA.x,vA.y-0.25,vA.z-Z*0.30,0.30,0.20);
  if(cross(0.05)||cross(0.50)||(HIGH&&cross(0.85)))capture();
  for(i=ticks(HIGH?70:46);i>0;i--)emit(FAISCA,vA.x-F*0.2,vA.y+rnd(-1.0,0.0),vA.z-Z*0.2,-F*rnd(1,3.5),rnd(-0.2,0.8),0.13,0.016,rnd(0.18,0.34),1,0,2,0);
 }else if(n==='entry'||n==='victory'){
  at('chest',vC);k=n==='entry'?sm(0,0.10,u)*(1-sm(0.82,0.96,u)):sm(0,0.12,u);
  if(n==='entry')vC.y-=0.30;
  for(i=0;i<3;i++)orbit(vC,i,n==='entry'?0.66:0.85,n==='entry'?3.6:1.1,0.085*k,0.34);
  glowT=Math.max(glowT,0.35*k);
 }
 k=APOLLO_BASICS[n]||APOLLO_SPECIALS[n];
 if(k){at(k.anchor,vE);lastX=vE.x;lastY=vE.y;}
 M.pu=u;M.fed=false;
}

/* ---------- Funções chamadas pelo jogo ---------- */
function setMove(n,u,hit,phase){
 phase=phase||'cine';u=Math.max(0,Math.min(1,u||0));
 if(n!==M.name||phase!==M.phase||u<M.pu-0.25){M.name=n;M.phase=phase;M.pu=-1;M.burst=false;acc=0;angF=Math.PI/2;lastX=lastY=1e6;}
 M.u=u;M.hit=!!hit;M.fed=true;
}
function impact(n,x,y,z){
 var d=APOLLO_BASICS[n]||APOLLO_SPECIALS[n],p=d?d.power:0.3,i;
 if(n==='entry'){
  emit(ANEL,x,FLOOR+0.05,z,0,0,0.75,0.11,0.32,1,0,0,1);
  for(i=0;i<8;i++)emit(FAISCA,x,FLOOR+0.05,z,rnd(-2.4,2.4),rnd(0.6,1.8),0.08,0.014,rnd(0.25,0.4),1,0,6,0);
  return;
 }
 if(n==='grab'){p=1.05;M.burst=true;}
 else if(n==='cometKick'){p=1.1;foeT=0.42;}
 else if(n==='solarAegis'){rip=0;p=0.62;}
 else if(n==='divineIncandescence')p=1.25;
 else if(n==='dragonOfTheSun')p=0.8;
 burst(x,y,z,p,F);
}
function dissolve(x,y,z){
 var i;rip=0;emit(ESTRELA,x,y,z+Z*0.15,0,0,0.24,0.24,0.14,1,0,0,1);
 for(i=0;i<9;i++)emit(i%3?FAISCA:ESCAMA,x,y,z+Z*0.15,F*rnd(-0.6,2.2),rnd(-1.4,2),i%3?0.08:0.04,i%3?0.014:0.06,rnd(0.25,0.45),1,0,3,0);
}
function orb(i,x,y,z){var o=O[i];if(o){o.x=x;o.y=y;o.z=z;o.fed=true;}}
function orbBurst(x,y,z){burst(x,y,z,APOLLO_SPECIALS.solarOrbs.power,F);}
function setTan(v){
 var i;v=Math.max(0,Math.min(1,v||0));
 if(v<=0.01&&tan>0.05){glow=0;for(i=0;i<6;i++)glint(0.45,0.3,6);}
 if(v>=1&&tan<1){at('chest',vE);emit(ANEL,vE.x,vE.y,vE.z-Z*0.2,0,0,0.6,0.6,0.3,1,0,0,1);for(i=0;i<6;i++)glint(1.05,0.7,0);}
 tan=v;
}
function applyGlow(){
 var i;uGlow.value=glow*GLOW;
 for(i=0;i<emis.length;i++)emis[i].m.emissiveIntensity=emis[i].v*(0.55+1.15*glow*GLOW);
}
function flush(){
 sg.instanceCount=count;sprites.visible=count>0;
 if(count){iPos.needsUpdate=true;iSize.needsUpdate=true;iLook.needsUpdate=true;}
}
function update(dt){
 var f,i,o;
 if(disposed)return;
 DT=dt=Math.min(0.05,Math.max(0,dt||0));
 T=(T+dt)%628.3185307;U.uTime.value=T;
 f=typeof B.facing==='function'?B.facing():B.facing;F=f<0?-1:1;
 count=0;dome.visible=dBody.visible=dHead.visible=false;glowT=tan*0.75;
 rip=Math.min(2,rip+dt*3.2);domeU.uRip.value=rip;
 // Golpe interrompido: basta parar de chamar setMove, o efeito some sozinho.
 if(M.name&&!M.fed)M.name=null;
 if(M.name)drive();
 for(i=0;i<3;i++){
  o=O[i];if(!o.fed)continue;
  o.fed=false;vE.set(o.x,o.y,o.z);core(vE,0.125,i*2);feed(2+i,o.x,o.y,o.z,0.085,0.20);
 }
 if(foeT>0){
  foeT-=dt;foeAt(vD);vD.y+=0.95;feed(1,vD.x,vD.y,vD.z-Z*0.1,0.22,0.24);
  if(Math.random()<dt*44)emit(CHAMA,vD.x,vD.y+rnd(-0.3,0.3),vD.z-Z*0.05,-F*rnd(1.5,3.5),rnd(-0.3,0.8),0.24,0.10,0.26,1,0,0,0);
 }
 if(tan>0.15&&Math.random()<dt*(1.5+7*tan))glint(1,0.40,0);
 glow+=(glowT-glow)*Math.min(1,dt*7);applyGlow();
 particles(dt);ribbons(dt);fadeGhosts(dt);flush();
 // Óculos sempre visíveis e na orientação original.
 if(glass){glass.visible=true;glass.scale.copy(glassS);}
}
function reset(){
 var i,k;
 for(i=0;i<PN;i++)PT[i].life=0;
 for(i=0;i<RN;i++){R[i].n=0;R[i].fed=false;}
 for(i=0;i<3;i++)O[i].fed=false;
 for(k=0;k<ghosts.length;k++){ghosts[k].life=0;for(i=0;i<ghosts[k].m.length;i++)ghosts[k].m[i].visible=false;}
 M.name=null;M.fed=false;M.pu=-1;foeT=0;acc=0;rip=2;tan=glow=glowT=0;count=0;
 sprites.visible=ribbonMesh.visible=dome.visible=dBody.visible=dHead.visible=false;
 applyGlow();
}
// Compila os shaders no carregamento, para não engasgar no 1º golpe.
function warmup(renderer,camera){
 var a=[sprites,ribbonMesh,dome,dBody,dHead];
 a.forEach(function(o){o.visible=true;});
 renderer.compile(scene,camera);
 a.forEach(function(o){o.visible=false;});
}
function dispose(){
 if(disposed)return;
 reset();unbind();disposed=true;scene.remove(root);
 [sprites,ribbonMesh,dome,dBody,dHead].forEach(function(o){o.geometry.dispose();});
 [sprites,ribbonMesh,dome,dBody].forEach(function(o){o.material.dispose();});
}
var api={bind:bind,setMove:setMove,impact:impact,dissolve:dissolve,orb:orb,orbBurst:orbBurst,setTan:setTan,update:update,reset:reset,warmup:warmup,dispose:dispose};
return api;
}
Object.defineProperty(APOLLO_MOVEMENT,'addLife',{value:addLife});
Object.defineProperty(APOLLO_EFFECTS,'createRuntime',{value:createRuntime});

var api={GUARD_A:GUARD_A,APOLLO_MOVEMENT:APOLLO_MOVEMENT,APOLLO_BASICS:APOLLO_BASICS,APOLLO_SPECIALS:APOLLO_SPECIALS,APOLLO_ULTIMATE_INCANDESCENCE:APOLLO_ULTIMATE_INCANDESCENCE,APOLLO_ULTIMATE_DRAGON:APOLLO_ULTIMATE_DRAGON,APOLLO_EFFECTS:APOLLO_EFFECTS,expandKeys:expandKeys,sampleKeys:sampleKeys};
global.ApolloAnimacoesEfeitos=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
