// ============================================================
// ARES — animações de movimento + efeitos visuais
// Gods X Gods: Eternal War — pacote extraído dos valores REAIS
// do código atual do teste (teste-jogavel-reed-e-killios).
//
// COMO LIGAR NO INDEX (integração, depois da aprovação):
// 1) Carregar este arquivo como camada visual do Ares, sem
//    substituir ATK.Ares / SPC.Ares / ULT.Ares /
//    FINAL_SPARTA_DEF do index.
// 2) A camada só DESENHA (chamas laranja avermelhadas com preto,
//    rastros do machado, explosão do Sparta Impact, cólera
//    cobrindo o corpo no Wrath of War, rastro do machado
//    girando, cortes do Rampage, corte colossal do Final
//    Sparta, flashes, imagens residuais do dash e efeitos da
//    ENTRADA). Quem decide dano, alcance, tempo, cooldown,
//    acerto e queda é o jogo.
// 3) Se a camada falhar ao carregar, manter o visual antigo
//    (fail-safe) e não travar a luta.
// 4) Desligar efeitos duplicados do Ares no index SOMENTE com
//    esta camada ativa e conferida.
// 5) REGRA GERAL (Pedro): todo ultimate acertado termina com o
//    oponente caindo em animação de nocaute, sem exceção.
//    ATENÇÃO: esta camada só desenha explosão, brasas e poeira
//    de fogo. Quem TOCA a animação de nocaute é o jogo.
// 6) A ENTRADA faz parte do pacote: não ignorar os efeitos
//    visuais de entrada do Ares ("Entrada e tudo", Pedro).
// 7) O machado de lâmina dupla NUNCA some da mão nem fica
//    invertido (modelo separado ares-machado.glb, mão direita).
//    Ele só sai da mão onde já sai hoje: War Axe Throw (voa
//    girando e volta pra mão, nunca travado no ar).
//    Esta camada só LÊ a posição do machado, nunca mexe nele.
// 8) Toda energia, chama e dash em laranja avermelhado com
//    preto (correção de Pedro, 17/12/2026): chamas poderosas
//    de verdade, nunca fumaça laranja nem borrão preto.
//
// 9) LIGAÇÃO DA CAMADA QUE DESENHA (Three.js):
//
//    var camadaAres = ARES_ANIMACOES_EFEITOS.criarCamada(THREE, scene, {
//      raiz: modeloDoAres,        // Object3D com o esqueleto
//      machado: machadoDoAres,    // Object3D do ares-machado.glb
//      chaoY: 0,
//      qualidade: 'media',        // 'media' ou 'baixa'
//      aoTremer: function (forca, dur) {},   // opcional
//      aoFalhar: function (erro) {}          // religar visual antigo
//    });
//    // devolve null se não conseguir montar: manter visual antigo
//
//    A cada quadro, DEPOIS do mixer/pose e ANTES do render:
//    camadaAres.atualizar(dt, {
//      acao: 'leve',      // ver lista abaixo
//      u: 0.5,            // progresso 0..1 da ação (ou da fase)
//      fase: '',          // ultimates: 'dash' | 'cine' | 'recover'
//      dir: 1,            // 1 olha para +X, -1 olha para -X
//      furia: false,      // true durante os 8s do Wrath of War
//      acumulos: 0,       // 0 a 5, passiva God of War
//      alvo: modeloDoOponente,   // Object3D ou {x,y,z} nos pés
//      machadoVoando: null       // se o projétil for outro modelo
//    });
//    acao: parado, andar, andarTras, correr, pular, defender,
//    apanhar, apanharForte, ko, dash, entrada, vitoria, agarrao,
//    leve, medio, pesado, baixo, aereo, chute, spartaImpact,
//    wrathOfWar, warAxeThrow, warGodsRampage, finalSparta.
//    No hitstop passar dt = 0: o efeito congela junto.
//
//    Nos momentos que só o jogo conhece:
//    camadaAres.acerto('medio', {x,y,z}); // golpe acertou
//    camadaAres.acerto('agarrao', {x,y,z}); // corpo bateu no chão
//    camadaAres.bloqueio({x,y,z});        // golpe defendido
//    camadaAres.queda({x,y,z});           // nocaute tocou o chão
//    camadaAres.limpar();                 // entre uma luta e outra
//    camadaAres.descartar();              // ao trocar de lutador
//    (Final Sparta e a sequência do Rampage disparam sozinhos.)
//
// Identidade: Ares, o deus da guerra bruta (panteão grego),
// filho de Zeus, 1,85 m, 1.050 HP, velocidade normal (1x),
// laranja avermelhado com preto. Estressado, raivoso e movido
// a ódio puro, o oposto da guerra estratégica da irmã Athena:
// ele não quer vencer com estratégia, quer esmagar, gritar e
// ver o inimigo cair. Há 5.000 anos Nêmesis foi prometida a
// ele, mas ela e Reed se apaixonaram; na Dimensão da
// Discórdia lutou ao lado da irmã Eris, perdeu de novo, teve
// a mão arrancada e ficou preso lá. Guarda ereta e brutal
// com o machado à frente pronto, esquerda em punho, base
// firme (GUARD_ARES), sem guarda curvada. Rig herdado de
// Zeus: não deformar a pose dele.
// ============================================================
(function (global) {
  'use strict';

  var ARES = {
    id: 'Ares',
    nome: 'Ares, o deus da guerra bruta (panteão grego)',
    altura: 1.85,
    hp: 1050,
    velocidade: 1.0,
    cores: {
      fx: 0xff4d1a,        // laranja avermelhado principal (ARES_C)
      claro: 0xff8a3d,     // laranja claro das chamas (ARES_LIGHT_C)
      nucleo: 0xffc4a3,    // núcleo quente claro das faíscas
      dash: 0xff4d1a,      // dash avanço brutal laranja avermelhado
      dashClaro: 0xff7a2a,
      preto: 0x1a0a06      // preto da identidade dele
    },
    voz: {
      id: 'avocado_v2:vdc_NOID58', // opção F oficial: máximo estressado/raivoso, ódio puro gritando
      nota: 'seleção/entrada/vitória aprovadas, gritos dos 5 ataques aprovados na versão fúria v3 sem rugido, 3 gritos de dor aprovados; nunca mexer no tom/pitch da voz, efeitos sem assobio'
    },

    // ---------- ENTRADA (obrigatória, não ignorar) ----------
    entrada: {
      dur: 3.6,
      descricao: 'Desce do alto de frente batendo o machado no chão, o chão racha em chamas laranja avermelhadas, ri de raiva sobre a rachadura e assume a pose machado no ombro.',
      vozEm: 1.05,
      descida: 'começa alto (y 2,60) com o machado erguido, cai acelerando de 0,15s a 1,0s com faíscas laranja ao redor; pouso aos 1,0s batendo o machado no chão à frente, cratera rachada, clarão, explosão de chamas e chamas pelo chão, tremor de câmera; ri de raiva a partir de 1,05s com brasas subindo da rachadura até 2,3s; guarda/pose machado no ombro aos 3,3s',
      guardaEm: 3.3,
      pulavel: true,
      efeitos: ['queda do alto com o machado erguido e faíscas laranja avermelhadas ao redor',
        'machado na mão direita o tempo todo, sem sumir nem inverter',
        'pouso batendo o machado no chão com cratera rachada, explosão de chamas poderosas e tremor',
        'brasas subindo da rachadura enquanto ele ri de raiva',
        'pose machado no ombro arrogante no final',
        'sem mudar tempo, coreografia nem o momento da voz']
    },

    // ---------- MOVIMENTO (clipes reais em assets/mixamo-clips.json) ----------
    // Ares reaproveita os cortes de arma longa que já existem
    // no inventário (Great Sword do Reed no leve/baixo/chute/
    // andada/corrida/defesa/pulo, médio diagonal e pesado
    // esmagando do Thanatos, aéreo e Sparta Impact girando no
    // Soul Reap, Wrath of War erguendo a arma no Flames, War
    // Axe Throw lançando no Antares, War God's Rampage na
    // sequência do Requiem); do Zeus ficam só reação/K.O./idle
    // genéricos. Rig herdado de Zeus, mesmo esqueleto.
    movimento: {
      idle: { clip: 'idle (procedural ereto)', dur: 2.0 },
      andar: { clip: 'walk', dur: 1.367 },
      andarTras: { clip: 'walkback', dur: 1.2 },
      correr: { clip: 'run', dur: 0.6 },
      pular: { clip: 'jump', dur: 0.9 },
      apanhar: { clip: 'hit', dur: 0.85 },
      apanharForte: { clip: 'hitLarge', dur: 1.1 },
      defender: { clip: 'block', dur: 0.967 },
      ko: { clip: 'ko', dur: 2.15 },
      olhar: { clip: 'looking', dur: 2.9 },
      arremessado: { clip: 'grabThrown', dur: 1.55 },
      guarda: 'GUARD_ARES (pose exata do código; ereta e brutal, machado à frente pronto, esquerda em punho, base firme, sem curvar)',
      paradoVivo: 'respiro pesado e raivoso na guarda, sem mudar a pose aprovada; em fúria a respiração acelera'
    },

    dash: {
      distancia: 1.55,
      durBase: 0.19, // dividida pela velocidade (1x; 1,5x no Wrath of War)
      recarga: 0.5,
      efeito: 'avanço brutal de ombro em chamas laranja avermelhadas com preto, rastro de fogo e imagens residuais, sem assobio'
    },

    // ---------- BÁSICOS (ATK.Ares reais; dano na tabela genérica) ----------
    // Machado na mão em todos, menos o chute frontal com
    // energia (o machado continua na mão durante o chute).
    basicos: {
      leve:  { dmg: 30, dur: 0.34, a0: 0.36, a1: 0.62, reach: 1.85, push: 2.4, react: 0.20, lunge: 0.7, power: 0.60, anchor: 'blade', trailW: 0.14, clip: 'atkLight',
               efeito: 'corte horizontal rápido com o machado, rastro de chamas laranja avermelhadas' },
      medio: { dmg: 55, dur: 0.48, a0: 0.44, a1: 0.70, reach: 1.95, push: 3.8, react: 0.30, lunge: 0.85, power: 0.88, anchor: 'blade', trailW: 0.16, clip: 'atkMed (diagonal do Thanatos)',
               efeito: 'diagonal descendo com o machado, rastro largo de fogo' },
      pesado:{ dmg: 90, dur: 0.62, a0: 0.48, a1: 0.76, reach: 2.05, push: 6.4, react: 0.42, lunge: 0.55, power: 1.0, anchor: 'blade', trailW: 0.18, clip: 'atkHeavy (esmagando do Thanatos)',
               efeito: 'machado por cima esmagando o chão com onda de chamas e rachadura' },
      baixo: { dmg: 45, dur: 0.46, a0: 0.42, a1: 0.68, reach: 1.90, push: 3.2, react: 0.28, lunge: 0.45, power: 0.72, anchor: 'blade', trailW: 0.14, clip: 'atkLow',
               efeito: 'varredura rente ao chão com o machado, chamas varrendo o solo' },
      aereo: { dmg: 65, dur: 0.44, a0: 0.34, a1: 0.74, reach: 1.90, push: 4.0, react: 0.32, lunge: 0, power: 0.92, anchor: 'blade', trailW: 0.15, clip: 'atkAir (Soul Reap girando)',
               efeito: 'desce girando o machado em chamas sobre o oponente' },
      chute: { dmg: 50, dur: 0.46, a0: 0.42, a1: 0.68, reach: 1.65, push: 4.6, react: 0.32, lunge: 0.70, power: 0.88, anchor: 'footR', trailW: 0.13, clip: 'kick',
               efeito: 'chute frontal com energia laranja avermelhada no pé; machado firme na mão' }
    },

    // ---------- ESPECIAIS (SPC.Ares reais) ----------
    especiais: {
      spartaImpact: {
        label: 'Sparta Impact', dmg: 130, dur: 1.05, a0: 0.30, a1: 0.92,
        spawnU: 0.30, cd: 1.2, push: 6.4, react: 0.46, power: 1.0, reach: 3.4,
        anchor: 'blade', trailW: 0.16, clip: 'spartaClip (Soul Reap girando)',
        comportamento: 'avança girando o machado de lâmina dupla e explode energia laranja avermelhada no impacto; machado na mão o tempo todo'
      },
      wrathOfWar: {
        label: 'Wrath of War', dmg: 0, dur: 0.85, a0: 0.35, a1: 0.95,
        spawnU: 0.35, cd: 1.0, push: 0, react: 0, power: 1.0, reach: 0,
        anchor: 'handL', trailW: 0.14, clip: 'wrathClip (Flames erguendo a arma)',
        comportamento: 'Cólera da Guerra: ergue o machado em fúria e o corpo inteiro pega fogo laranja avermelhado por 8s, com +30% de dano e velocidade 1,5x, sem dano direto; machado na mão o tempo todo'
      },
      warAxeThrow: {
        label: 'War Axe Throw', dmg: 140, dur: 1.35, a0: 0.28, a1: 0.90,
        spawnU: 0.28, cd: 1.2, push: 5.4, react: 0.44, power: 1.0, reach: 6.8,
        anchor: 'blade', trailW: 0.14, clip: 'axeThrowClip (Antares lançando)',
        comportamento: 'arremessa o machado girando com rastro de chamas laranja avermelhadas atravessando o cenário com muita destruição e dano alto; o machado volta pra mão dele no fim, nunca travado no ar, nunca invertido'
      }
    },

    // ---------- ULTIMATES ----------
    ultimates: {
      warGodsRampage: {
        label: "War God's Rampage", dmg: 260, dashDur: 0.42, cineDur: 2.6,
        recoverDur: 0.9, cd: 6, reach: 2.0, anchor: 'blade', trailW: 0.17,
        clip: 'warGodsRampage (sequência do Requiem)',
        comportamento: 'avança girando e cortando com o machado em chamas; se conectar, sequência brutal de cortes presa no oponente e final Sparta Impact gigante, oponente cai em nocaute; errou o avanço, fica aberto na recuperação',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      },
      finalSparta: {
        label: 'God of War: Final Sparta', dmg: 299, barras: 3, dashDur: 0.01, cineDur: 3.0,
        recoverDur: 0.9, cd: 8, reach: 0, anchor: 'blade', trailW: 0.17,
        clip: 'procedural (ergue o machado em cólera máxima)',
        comportamento: 'cólera máxima, corpo inteiro em chamas laranja avermelhadas, ergue o machado e o corte colossal viaja dele até o oponente rachando o chão e o cenário (corte de 1,55s a 2,05s, impacto aos 1,95s), explosão colossal de chamas e cratera no impacto',
        fim: 'acertado = oponente cai em animação de nocaute (regra geral do Pedro, sem exceção)'
      }
    },

    // ---------- AGARRÃO ----------
    agarrao: {
      clip: 'ARES_GRAB_KEYS (chaves exatas do código)',
      comportamento: 'segura o oponente pelo pescoço com a mão esquerda (machado no ombro na direita), levanta, segura no alto rindo e bate ele no chão com explosão de chamas (70% de perto); machado na mão o tempo todo'
    },

    // ---------- PASSIVA + VITÓRIA ----------
    passiva: {
      label: 'God of War',
      comportamento: 'cada golpe que ele acerta aumenta o dano do próximo por alguns segundos (+4% por acúmulo, até 5 acúmulos, janela de 4s renovando a cada acerto), com brasas laranja avermelhadas subindo ao redor dele conforme a fúria acumula. Não mudar a fórmula que já está no código.'
    },
    vitoria: {
      comportamento: 'machado fincado no chão à frente, apoiado no cabo rindo com desprezo, sem braços cruzados'
    }
  };

  // ============================================================
  // AJUSTES SÓ DE VISUAL (nenhum valor daqui afeta gameplay)
  // ============================================================
  var VISUAL = {
    intensidade: 1.0,      // quantidade de chama/brasa (0.6 a 1.3)
    particulas: { media: 150, baixa: 90 },
    residuais: { media: 3, baixa: 2 },
    contorno: 0.007,       // espessura do contorno escuro, em metros
    respiro: 0.020,        // respiro na guarda, em radianos
    respiroFuria: 0.030,
    // larg = largura do rastro (m), vida = duração do rastro (s),
    // forca = tamanho do impacto
    golpes: {
      leve:           { larg: 0.42, vida: 0.15, forca: 0.55 },
      medio:          { larg: 0.66, vida: 0.19, forca: 0.80 },
      pesado:         { larg: 0.74, vida: 0.21, forca: 1.00 },
      baixo:          { larg: 0.50, vida: 0.17, forca: 0.70 },
      aereo:          { larg: 0.62, vida: 0.20, forca: 0.90 },
      chute:          { larg: 0.34, vida: 0.15, forca: 0.75 },
      agarrao:        { larg: 0.40, vida: 0.15, forca: 1.50 },
      spartaImpact:   { larg: 0.70, vida: 0.24, forca: 1.55 },
      wrathOfWar:     { larg: 0.50, vida: 0.20, forca: 1.30 },
      warAxeThrow:    { larg: 0.50, vida: 0.26, forca: 1.30 },
      warGodsRampage: { larg: 0.80, vida: 0.26, forca: 1.10 },
      finalSparta:    { larg: 0.80, vida: 0.24, forca: 2.30 }
    },
    // Momentos (0..1 da fase 'cine') dos cortes do Rampage. O
    // arquivo original não traz esses instantes: conferir com o
    // clipe e ajustar SÓ aqui, nunca na animação.
    rampageCortes: [0.08, 0.18, 0.28, 0.38, 0.48, 0.58, 0.67],
    rampageFinal: 0.78
  };

  // ---------- SHADERS ----------
  var GL_CORES = [
    'uniform float uT;',
    'uniform sampler2D uR;',
    'uniform vec3 cPreto,cBrasa,cFogo,cClaro,cNucleo;',
    // 0 = borda preta, 1 = núcleo quente. Faixas firmes: fogo, não névoa.
    'vec3 rampa(float f){',
    '  vec3 c=mix(cPreto,cBrasa,smoothstep(.06,.11,f));',
    '  c=mix(c,cFogo,smoothstep(.17,.23,f));',
    '  c=mix(c,cClaro,smoothstep(.42,.50,f));',
    '  return mix(c,cNucleo,smoothstep(.66,.74,f));',
    '}',
    'vec4 saida(vec3 c,float a){',
    '#ifdef SAIDA_LINEAR',
    '  c=pow(c,vec3(2.2));',
    '#endif',
    '  return vec4(c,a);',
    '}', ''
  ].join('\n');

  // Recua só a profundidade: o efeito fica atrás do corpo sem
  // mudar de lugar na tela. É o que protege rosto e silhueta.
  var GL_RECUO = [
    'vec4 recuar(vec4 mv,float b){',
    '  vec4 p=projectionMatrix*mv;',
    '  vec4 k=projectionMatrix*vec4(mv.xy,mv.z-b,1.);',
    '  p.z=k.z/k.w*p.w;',
    '  return p;',
    '}', ''
  ].join('\n');

  var VS_PART = GL_RECUO + [
    'attribute vec3 iPos;',
    'attribute vec4 iDat;',   // tamanho, esticamento, rotação, semente
    'attribute vec4 iVida;',  // idade, tipo, calor, recuo
    'varying vec2 vQ;',
    'varying vec4 vI;',
    'void main(){',
    '  vQ=position.xy;',
    '  vI=vec4(iVida.x,iVida.y,iDat.w,iVida.z);',
    '  vec2 q=position.xy;',
    '  if(iVida.y<.5) q.y+=1.;',
    '  q*=vec2(iDat.x,iDat.x*iDat.y);',
    '  float s=sin(iDat.z),c=cos(iDat.z);',
    '  vec4 mv=viewMatrix*vec4(iPos,1.);',
    '  mv.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c);',
    '  gl_Position=recuar(mv,iVida.w);',
    '}'
  ].join('\n');

  var FS_PART = GL_CORES + [
    'varying vec2 vQ;',
    'varying vec4 vI;',
    'void main(){',
    '  float idade=vI.x,tipo=vI.y,s=vI.z;',
    '  vec2 q=vQ;',
    '  float f=0.;',
    '  if(tipo<.5){',               // chama
    '    float y=q.y*.5+.5;',
    '    float n=texture2D(uR,vec2(q.x*.22+s,y*.42-uT*1.15+s*3.1)).r;',
    '    float m=texture2D(uR,vec2(q.x*.5-s,y*.9-uT*1.9)).g;',
    '    float x=q.x+(n-.5)*1.5*y;',
    '    float w=.92*pow(max(1.-y,0.),.8)*smoothstep(0.,.2,y);',
    '    f=(w-abs(x))*1.25-m*.30*y-idade*idade*.75;',
    '  }else if(tipo<1.5){',        // brasa
    '    f=(1.-abs(q.x)-abs(q.y))*1.2*(1.-idade*.45);',
    '  }else if(tipo<2.5){',        // clarão em estrela
    '    float a=atan(q.y,q.x),r=length(q);',
    '    float k=.42+.58*pow(abs(cos(a*3.5+s*6.)),5.);',
    '    k*=.78+.22*cos(a*3.+s*9.);',
    '    f=max((k*(1.-idade*idade)-r)*1.1,(.5*(1.-idade)-r)*2.);',
    '  }else if(tipo<3.5){',        // lasca de chão
    '    float r=max(abs(q.x)+abs(q.y)*.5,abs(q.y));',
    '    if(r>1.) discard;',
    '    vec3 p=mix(cPreto,cBrasa,step(.35,q.x+q.y));',
    '    gl_FragColor=saida(p,1.-smoothstep(.8,1.,idade));',
    '    return;',
    '  }else if(tipo<4.5){',        // talho
    '    f=((1.-q.x*q.x)*(1.-idade*.9)-abs(q.y))*1.2;',
    '  }else{',                     // corte colossal
    '    float n=texture2D(uR,vec2(q.x*.5+uT*1.5,q.y*.8+s)).r;',
    '    float a=1.-length(q);',
    '    float b=length(q-vec2(-.55,0.))-1.;',
    '    f=min(a*3.4,(b+(n-.5)*.55)*1.9)-idade*idade*.6;',
    '  }',
    '  if(f<=0.) discard;',
    '  float g=f*(1.-idade*.35)+(vI.w-.5)*.2*step(.2,f);',
    '  gl_FragColor=saida(rampa(g),smoothstep(0.,.05,f));',
    '}'
  ].join('\n');

  var VS_MARCA = [
    'attribute vec3 iPos;',
    'attribute vec4 iDat;',   // tamanho, proporção, rotação, semente
    'attribute vec3 iVida;',  // idade, tipo, revelação
    'varying vec2 vQ;',
    'varying vec4 vI;',
    'void main(){',
    '  vQ=position.xy;',
    '  vI=vec4(iVida,iDat.w);',
    '  vec2 q=position.xy*vec2(iDat.x,iDat.x*iDat.y);',
    '  float s=sin(iDat.z),c=cos(iDat.z);',
    '  vec3 w=iPos+vec3(q.x*c-q.y*s,0.,q.x*s+q.y*c);',
    '  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);',
    '}'
  ].join('\n');

  var FS_MARCA = GL_CORES + [
    'varying vec2 vQ;',
    'varying vec4 vI;',
    'void main(){',
    '  float idade=vI.x,tipo=vI.y,s=vI.w;',
    '  vec2 q=vQ;',
    '  float fim=1.-smoothstep(.75,1.,idade);',
    '  float f=0.,queima=0.;',
    '  if(tipo<1.5){',
    '    float r=length(q);',
    '    if(r>1.) discard;',
    '    vec2 d=q/max(r,.001);',
    '    vec4 t=texture2D(uR,d*.19+r*.35+s);',
    '    if(tipo<.5){',             // cratera rachada
    '      float comp=.6+.4*texture2D(uR,d*.11+s).g;',
    '      float a=atan(q.y,q.x);',
    '      float k=abs(fract(a*1.432394+(t.r-.5)*1.1+s)-.5)*2.;',
    '      float lar=.42*max(1.-r/comp,0.);',
    '      f=1.-k*r*1.6/max(lar,.001);',
    '      queima=.8*smoothstep(0.,.08,comp*.62-r+(t.g-.5)*.25);',
    '    }else{',                   // onda de fogo
    '      f=(.16*(1.-idade)-abs(r-.82+(t.r-.5)*.18))*6.;',
    '    }',
    '  }else{',                     // rachadura do corte colossal
    '    float x=q.x*.5+.5;',
    '    if(x>vI.z) discard;',
    '    float n=texture2D(uR,vec2(x*1.7+s,s)).r;',
    '    float d=abs(q.y+(n-.5)*.9);',
    '    float lar=.34*(1.-.4*x);',
    '    f=1.-d/lar;',
    '    queima=.8*smoothstep(0.,.08,lar*1.5-d);',
    '  }',
    '  if(f>0.){',
    '    float a=smoothstep(0.,.06,f);',
    '    vec3 c=rampa(max(f*(1.15-idade),0.));',
    '    gl_FragColor=saida(c,max(a,queima)*fim);',
    '  }else{',
    '    if(queima<.02) discard;',
    '    gl_FragColor=saida(cPreto,queima*fim);',
    '  }',
    '}'
  ].join('\n');

  var VS_RASTRO = [
    'attribute vec2 aU;',
    'varying vec2 vU;',
    'void main(){',
    '  vU=aU;',
    '  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);',
    '}'
  ].join('\n');

  var FS_RASTRO = GL_CORES + [
    'varying vec2 vU;',
    'void main(){',
    '  if(vU.x>=1.) discard;',
    '  float n=texture2D(uR,vec2(vU.x*.9-uT*1.3,vU.y*.6)).r;',
    '  float b=min(min(vU.y*1.3,(1.-vU.y)*7.),1.);',
    '  float f=b*(1.05-vU.x)-n*(.2+.6*vU.x);',
    '  if(f<=0.) discard;',
    '  gl_FragColor=saida(rampa(f),smoothstep(0.,.05,f));',
    '}'
  ].join('\n');

  // Casca do corpo: contorno escuro, volume nas bordas, brasa da
  // passiva e cólera em chamas, tudo na mesma malha.
  var VS_CASCA = [
    'uniform float uT,uNivel,uEsp;',
    'uniform sampler2D uR;',
    'uniform vec3 uCab;',
    'varying vec3 vN,vV,vW;',
    'varying float vCab;',
    '#include <skinning_pars_vertex>',
    'void main(){',
    '  #include <beginnormal_vertex>',
    '  #include <skinbase_vertex>',
    '  #include <skinnormal_vertex>',
    '  #include <begin_vertex>',
    '  #include <skinning_vertex>',
    '  vec4 w=modelMatrix*vec4(transformed,1.);',
    '  vec3 n=normalize(mat3(modelMatrix)*objectNormal);',
    '  float r=texture2D(uR,vec2(w.x*.9+w.z*.5,w.y*.7-uT*1.1)).r;',
    '  vCab=smoothstep(.16,.34,distance(w.xyz,uCab));',
    '  float fogo=uNivel*r*r*vCab;',
    '  w.xyz+=n*(uEsp+uNivel*.012+fogo*.10);',
    '  w.y+=fogo*.12*max(n.y+.4,0.);',
    '  vN=n; vW=w.xyz; vV=cameraPosition-w.xyz;',
    '  gl_Position=projectionMatrix*viewMatrix*w;',
    '}'
  ].join('\n');

  var FS_CASCA = GL_CORES + [
    'uniform float uNivel,uBrasa,uVira;',
    'varying vec3 vN,vV,vW;',
    'varying float vCab;',
    'void main(){',
    '  float fr=1.-abs(dot(normalize(vN),normalize(vV)));',
    '  bool frente=uVira>0.?gl_FrontFacing:!gl_FrontFacing;',
    '  float n=texture2D(uR,vec2(vW.x*.9+vW.z*.6,vW.y*.8-uT*1.3)).r;',
    '  vec3 c=cPreto;',
    '  float a=1.;',
    '  if(!frente){',
    '    c=mix(cPreto,cBrasa,uBrasa*.8);',
    '    c=mix(c,rampa(.95-n*1.1),smoothstep(.03,.3,uNivel));',
    '  }else{',
    '    a=smoothstep(.45,.95,fr)*.40;',
    '    c=mix(c,cFogo,smoothstep(.8,.95,fr)*uBrasa);',
    '    float f=(n-.70+uNivel*.12+fr*.12)*vCab*3.;',
    '    if(uNivel>.2&&f>0.){',
    '      float k=smoothstep(0.,.05,f);',
    '      c=mix(c,rampa(f),k);',
    '      a=max(a,k);',
    '    }',
    '  }',
    '  if(a<.02) discard;',
    '  gl_FragColor=saida(c,a);',
    '}'
  ].join('\n');

  // Imagem residual na pose real, sempre atrás do Ares.
  var VS_RESID = GL_RECUO + [
    'varying vec3 vN,vV,vW;',
    '#include <skinning_pars_vertex>',
    'void main(){',
    '  #include <beginnormal_vertex>',
    '  #include <skinbase_vertex>',
    '  #include <skinnormal_vertex>',
    '  #include <begin_vertex>',
    '  #include <skinning_vertex>',
    '  vec4 w=modelMatrix*vec4(transformed,1.);',
    '  vN=normalize(mat3(modelMatrix)*objectNormal);',
    '  vW=w.xyz; vV=cameraPosition-w.xyz;',
    '  gl_Position=recuar(viewMatrix*w,.6);',
    '}'
  ].join('\n');

  var FS_RESID = GL_CORES + [
    'uniform float uIdade;',
    'varying vec3 vN,vV,vW;',
    'void main(){',
    '  float n=texture2D(uR,vec2(vW.x*.8,vW.y*.7-uT*1.4)).r;',
    '  float f=n+.25-uIdade*1.1;',
    '  if(f<0.) discard;',
    '  float fr=1.-abs(dot(normalize(vN),normalize(vV)));',
    '  vec3 c=rampa(clamp(.10+fr*.55,0.,.60));',
    '  if(f<.10) c=cClaro;',
    '  gl_FragColor=saida(c,1.);',
    '}'
  ].join('\n');

  // ============================================================
  // CAMADA VISUAL
  // ============================================================
  function montarCamada(THREE, cena, opcoes) {
    var op = opcoes || {};
    var raiz = op.raiz;
    var machado = op.machado || null;
    if (!THREE || !cena || !raiz) throw new Error('faltou THREE, cena ou raiz');

    var baixa = op.qualidade === 'baixa';
    var MAX = baixa ? VISUAL.particulas.baixa : VISUAL.particulas.media;
    var intens = (op.intensidade || VISUAL.intensidade) * (baixa ? 0.7 : 1);
    var chao = op.chaoY || 0;
    var usarCasca = op.contorno !== undefined ? !!op.contorno : !baixa;
    var usarRespiro = op.respiro !== false;
    var defs = op.saidaLinear ? { SAIDA_LINEAR: 1 } : {};

    var CHAMA = 0, BRASA = 1, ESTRELA = 2, LASCA = 3, TALHO = 4, COLOSSAL = 5;
    var CRATERA = 0, ANEL = 1, FENDA = 2;
    var PI = Math.PI;

    var grupo = new THREE.Group();
    grupo.name = 'AresCamadaVisual';
    var descartaveis = [];
    var camada = { ativa: true };

    function r(a, b) { return a + Math.random() * (b - a); }
    function qtd(n) { return Math.max(1, Math.round(n * intens)); }
    function suave(a, b, x) {
      var t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    }
    function cor(hex) {
      return new THREE.Vector3((hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255);
    }

    // ---------- ruído pequeno, compartilhado por tudo ----------
    function criarRuido() {
      var N = 64, d = new Uint8Array(N * N * 4), x, y, i;
      function malha(c) {
        var g = [], k;
        for (k = 0; k < c * c; k++) g.push(Math.random());
        return function (px, py) {
          var fx = px * c, fy = py * c, ix = Math.floor(fx), iy = Math.floor(fy);
          var tx = fx - ix, ty = fy - iy;
          tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
          var x0 = ix % c, x1 = (ix + 1) % c, y0 = (iy % c) * c, y1 = ((iy + 1) % c) * c;
          var a = g[y0 + x0] + (g[y0 + x1] - g[y0 + x0]) * tx;
          var b = g[y1 + x0] + (g[y1 + x1] - g[y1 + x0]) * tx;
          return a + (b - a) * ty;
        };
      }
      var m1 = malha(6), m2 = malha(12), m3 = malha(20);
      function byte(v) {
        return Math.round(Math.min(1, Math.max(0, (v - 0.5) * 1.45 + 0.5)) * 255);
      }
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        i = (y * N + x) * 4;
        var a = m1(x / N, y / N), b = m2(x / N, y / N), c = m3(x / N, y / N);
        d[i] = byte(a * 0.65 + b * 0.35);
        d[i + 1] = byte(b * 0.6 + c * 0.4);
        d[i + 2] = 0;
        d[i + 3] = 255;
      }
      var t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.magFilter = t.minFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      descartaveis.push(t);
      return t;
    }

    var U = {
      uT: { value: 0 },
      uR: { value: criarRuido() },
      cPreto: { value: cor(ARES.cores.preto) },
      cBrasa: { value: cor(0xb3260a) }, // tom escuro do mesmo laranja avermelhado
      cFogo: { value: cor(ARES.cores.fx) },
      cClaro: { value: cor(ARES.cores.claro) },
      cNucleo: { value: cor(ARES.cores.nucleo) }
    };
    function uniformes(extra) {
      var o = {}, k;
      for (k in U) o[k] = U[k];
      for (k in extra || {}) o[k] = extra[k];
      return o;
    }
    function material(vs, fs, extra, transparente) {
      var m = new THREE.ShaderMaterial({
        vertexShader: vs, fragmentShader: fs, uniforms: uniformes(extra),
        defines: defs, side: THREE.DoubleSide,
        transparent: transparente, depthWrite: !transparente, depthTest: true
      });
      m.forceSinglePass = true;
      descartaveis.push(m);
      return m;
    }
    function atributo(geo, nome, n, tam) {
      var a = new THREE.InstancedBufferAttribute(new Float32Array(n * tam), tam);
      a.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(nome, a);
      return a;
    }
    function quadInstanciado() {
      var g = new THREE.InstancedBufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(
        [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.instanceCount = 0;
      descartaveis.push(g);
      return g;
    }
    function malhaFx(geo, mat, ordem) {
      var m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false;
      m.renderOrder = ordem;
      m.visible = false;
      grupo.add(m);
      return m;
    }

    // ---------- PARTÍCULAS: 1 draw call para todas ----------
    var S = 19, P = new Float32Array(MAX * S), cursor = 0;
    var gPart = quadInstanciado();
    var aPos = atributo(gPart, 'iPos', MAX, 3);
    var aDat = atributo(gPart, 'iDat', MAX, 4);
    var aVid = atributo(gPart, 'iVida', MAX, 4);
    var mPart = malhaFx(gPart, material(VS_PART, FS_PART, null, true), 3);

    function nova(tipo, x, y, z, vx, vy, vz, vida, t0, t1, est, rot, recuo, grav, drag, calor, atraso) {
      var i, o, k = -1;
      for (i = 0; i < MAX; i++) {
        o = ((cursor + i) % MAX) * S;
        if (P[o + 7] >= P[o + 8]) { k = o; break; }
      }
      if (k < 0) {
        if (tipo === BRASA || tipo === LASCA) return;
        for (i = 0; i < MAX; i++) {
          o = ((cursor + i) % MAX) * S;
          if (P[o + 14] === BRASA) { k = o; break; }
        }
        if (k < 0) return;
      }
      cursor = (k / S + 1) % MAX;
      P[k] = x; P[k + 1] = y; P[k + 2] = z;
      P[k + 3] = vx; P[k + 4] = vy; P[k + 5] = vz;
      P[k + 6] = drag || 0;
      P[k + 7] = -(atraso || 0);
      P[k + 8] = vida;
      P[k + 9] = t0; P[k + 10] = t1;
      P[k + 11] = est; P[k + 12] = rot;
      P[k + 13] = grav || 0;
      P[k + 14] = tipo;
      P[k + 15] = Math.random();
      P[k + 16] = recuo || 0;
      P[k + 17] = calor === undefined ? 0.5 : calor;
      P[k + 18] = tipo === LASCA ? r(-9, 9) : 0;
    }

    function passoParticulas(dt) {
      var i, o, w = 0, k, t, f, rec, alto;
      for (i = 0; i < MAX; i++) {
        o = i * S;
        if (P[o + 7] >= P[o + 8]) continue;
        P[o + 7] += dt;
        if (P[o + 7] < 0 || P[o + 7] >= P[o + 8]) continue;
        f = Math.max(0, 1 - P[o + 6] * dt);
        P[o + 3] *= f; P[o + 4] = P[o + 4] * f + P[o + 13] * dt; P[o + 5] *= f;
        P[o] += P[o + 3] * dt; P[o + 1] += P[o + 4] * dt; P[o + 2] += P[o + 5] * dt;
        t = P[o + 14];
        if ((t === BRASA || t === LASCA) && P[o + 1] < chao + 0.02) {
          P[o + 1] = chao + 0.02;
          P[o + 4] *= -0.25; P[o + 3] *= 0.6; P[o + 18] *= 0.4;
        }
        P[o + 12] += P[o + 18] * dt;
        k = P[o + 7] / P[o + 8];
        f = (P[o + 9] + (P[o + 10] - P[o + 9]) * k) * Math.min(1, k * 8 + 0.4);
        rec = P[o + 16];
        // rosto do Ares sempre livre: o que cruza a cabeça vai para trás
        if (t < 1.5 && rec < 0.9) {
          alto = t === CHAMA ? 2 * f * P[o + 11] : f;
          if (Math.abs(P[o] - vCab.x) < 0.2 + f &&
              P[o + 1] < vCab.y + 0.2 && P[o + 1] + alto > vCab.y - 0.2) rec = 0.9;
        }
        aPos.array[w * 3] = P[o];
        aPos.array[w * 3 + 1] = P[o + 1];
        aPos.array[w * 3 + 2] = P[o + 2];
        aDat.array[w * 4] = f;
        aDat.array[w * 4 + 1] = P[o + 11];
        aDat.array[w * 4 + 2] = P[o + 12];
        aDat.array[w * 4 + 3] = P[o + 15];
        aVid.array[w * 4] = k;
        aVid.array[w * 4 + 1] = t;
        aVid.array[w * 4 + 2] = P[o + 17];
        aVid.array[w * 4 + 3] = rec;
        w++;
      }
      gPart.instanceCount = w;
      mPart.visible = w > 0;
      if (w) aPos.needsUpdate = aDat.needsUpdate = aVid.needsUpdate = true;
    }

    // ---------- MARCAS NO CHÃO: 1 draw call ----------
    var NM = 10, SM = 11, M = new Float32Array(NM * SM), cursorM = 0;
    var gMarca = quadInstanciado();
    var bPos = atributo(gMarca, 'iPos', NM, 3);
    var bDat = atributo(gMarca, 'iDat', NM, 4);
    var bVid = atributo(gMarca, 'iVida', NM, 3);
    var matMarca = material(VS_MARCA, FS_MARCA, null, true);
    matMarca.polygonOffset = true;
    matMarca.polygonOffsetFactor = -2;
    matMarca.polygonOffsetUnits = -2;
    var mMarca = malhaFx(gMarca, matMarca, 0);

    function marca(tipo, x, z, t0, t1, vida, prop, rot, revela) {
      var o = cursorM * SM;
      cursorM = (cursorM + 1) % NM;
      M[o] = x; M[o + 1] = z; M[o + 2] = t0; M[o + 3] = t1;
      M[o + 4] = prop || 1; M[o + 5] = rot === undefined ? r(0, 6.28) : rot;
      M[o + 6] = tipo; M[o + 7] = Math.random();
      M[o + 8] = 0; M[o + 9] = vida; M[o + 10] = revela || 0;
    }
    function encurtarMarcas() {
      for (var i = 0; i < NM; i++) {
        var o = i * SM;
        if (M[o + 9] - M[o + 8] > 0.3) { M[o + 8] = 0.9; M[o + 9] = 1.2; M[o + 10] = 0; }
      }
    }
    function passoMarcas(dt) {
      var i, o, k, w = 0;
      for (i = 0; i < NM; i++) {
        o = i * SM;
        if (M[o + 8] >= M[o + 9]) continue;
        M[o + 8] += dt;
        if (M[o + 8] >= M[o + 9]) continue;
        k = M[o + 8] / M[o + 9];
        bPos.array[w * 3] = M[o];
        bPos.array[w * 3 + 1] = chao + 0.015 + i * 0.002;
        bPos.array[w * 3 + 2] = M[o + 1];
        bDat.array[w * 4] = M[o + 2] + (M[o + 3] - M[o + 2]) * (1 - (1 - k) * (1 - k));
        bDat.array[w * 4 + 1] = M[o + 4];
        bDat.array[w * 4 + 2] = M[o + 5];
        bDat.array[w * 4 + 3] = M[o + 7];
        bVid.array[w * 3] = k;
        bVid.array[w * 3 + 1] = M[o + 6];
        bVid.array[w * 3 + 2] = M[o + 10] > 0 ? Math.min(1, M[o + 8] / M[o + 10]) : 1;
        w++;
      }
      gMarca.instanceCount = w;
      mMarca.visible = w > 0;
      if (w) bPos.needsUpdate = bDat.needsUpdate = bVid.needsUpdate = true;
    }

    // ---------- RASTROS: 2 faixas, 1 draw call ----------
    var NR = 32;
    var faixas = [
      { d: new Float32Array(NR * 7), n: 0, vida: 0.2 },
      { d: new Float32Array(NR * 7), n: 0, vida: 0.2 }
    ];
    var faixa = 0;
    var gRastro = new THREE.BufferGeometry();
    descartaveis.push(gRastro);
    var rPos = new THREE.BufferAttribute(new Float32Array(NR * 4 * 3), 3);
    var rU = new THREE.BufferAttribute(new Float32Array(NR * 4 * 2), 2);
    rPos.setUsage(THREE.DynamicDrawUsage);
    rU.setUsage(THREE.DynamicDrawUsage);
    gRastro.setAttribute('position', rPos);
    gRastro.setAttribute('aU', rU);
    (function () {
      var ind = [], f, k, b;
      for (f = 0; f < 2; f++) for (k = 0; k < NR - 1; k++) {
        b = (f * NR + k) * 2;
        ind.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
      gRastro.setIndex(ind);
    })();
    var mRastro = malhaFx(gRastro, material(VS_RASTRO, FS_RASTRO, null, true), 2);
    var novoR = new Float32Array(7), meioR = new Float32Array(7);

    function empurrar(fx, v) {
      fx.d.copyWithin(7, 0, (NR - 1) * 7);
      fx.d.set(v, 0);
      fx.n = Math.min(NR, fx.n + 1);
    }
    function gravar(fx, ponta, base, vida) {
      var d = fx.d, j, dx, dy, dz;
      fx.vida = vida;
      novoR[0] = ponta.x; novoR[1] = ponta.y; novoR[2] = ponta.z;
      novoR[3] = base.x; novoR[4] = base.y; novoR[5] = base.z;
      novoR[6] = 0;
      if (fx.n > 0) {
        dx = d[0] - novoR[0]; dy = d[1] - novoR[1]; dz = d[2] - novoR[2];
        if (dx * dx + dy * dy + dz * dz > 4) {
          fx.n = 0; // virou de lado ou teleportou: não riscar a tela
        } else {
          // ponto intermediário em curva: arco redondo mesmo a 30 fps
          for (j = 0; j < 6; j++) {
            meioR[j] = fx.n >= 3
              ? (-d[14 + j] + 6 * d[j] + 3 * novoR[j]) / 8
              : (d[j] + novoR[j]) / 2;
          }
          meioR[6] = d[6] * 0.5;
          empurrar(fx, meioR);
        }
      }
      empurrar(fx, novoR);
    }
    function trocarFaixa() { faixa ^= 1; faixas[faixa].n = 0; }
    function envelhecerRastros(dt) {
      var f, fx, k;
      for (f = 0; f < 2; f++) {
        fx = faixas[f];
        for (k = 0; k < fx.n; k++) fx.d[k * 7 + 6] += dt / fx.vida;
        while (fx.n > 0 && fx.d[(fx.n - 1) * 7 + 6] >= 1) fx.n--;
      }
    }
    function enviarRastros() {
      var f, fx, k, s, v, a, j;
      mRastro.visible = faixas[0].n > 1 || faixas[1].n > 1;
      if (!mRastro.visible) return;
      for (f = 0; f < 2; f++) {
        fx = faixas[f];
        for (k = 0; k < NR; k++) {
          s = Math.max(0, Math.min(k, fx.n - 1)) * 7;
          v = (f * NR + k) * 2;
          a = k < fx.n ? fx.d[s + 6] : 2;
          for (j = 0; j < 6; j++) rPos.array[v * 3 + j] = fx.d[s + j];
          rU.array[v * 2] = a; rU.array[v * 2 + 1] = 1;
          rU.array[v * 2 + 2] = a; rU.array[v * 2 + 3] = 0;
        }
      }
      rPos.needsUpdate = rU.needsUpdate = true;
    }

    // ---------- OSSOS E MACHADO ----------
    var ossos = {};
    function osso(nome) {
      if (op.ossos && op.ossos[nome]) return op.ossos[nome];
      if (ossos[nome] !== undefined) return ossos[nome];
      var re = new RegExp('^(mixamorig\\d*[:_]?)?' + nome + '(_\\d+)?$', 'i'), achado = null;
      raiz.traverse(function (o) { if (!achado && o.isBone && re.test(o.name)) achado = o; });
      ossos[nome] = achado;
      return achado;
    }
    var corpo = ['Hips', 'Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm',
      'LeftForeArm', 'RightForeArm', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg']
      .map(osso).filter(Boolean);

    var vR = new THREE.Vector3(), vCab = new THREE.Vector3(), vA = new THREE.Vector3();
    var vP = new THREE.Vector3(), vB = new THREE.Vector3(), vK = new THREE.Vector3();
    var vT = new THREE.Vector3(), mInv = new THREE.Matrix4(), mTmp = new THREE.Matrix4();
    var medidas = {};

    // Descobre as pontas do machado pela caixa do modelo. A
    // lâmina é a ponta mais longe da mão direita.
    function medir(obj) {
      if (medidas[obj.uuid] !== undefined) return medidas[obj.uuid];
      if (obj === machado && op.pontaMachado && op.caboMachado) {
        return (medidas[obj.uuid] = { a: op.pontaMachado, b: op.caboMachado });
      }
      obj.updateWorldMatrix(true, true);
      mInv.copy(obj.matrixWorld).invert();
      var cx = new THREE.Box3(), t = new THREE.Box3();
      obj.traverse(function (m) {
        if (!m.isMesh) return;
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        mTmp.multiplyMatrices(mInv, m.matrixWorld);
        t.copy(m.geometry.boundingBox).applyMatrix4(mTmp);
        cx.union(t);
      });
      if (cx.isEmpty()) return (medidas[obj.uuid] = null);
      var tam = cx.getSize(new THREE.Vector3());
      var e = tam.x > tam.y ? (tam.x > tam.z ? 'x' : 'z') : (tam.y > tam.z ? 'y' : 'z');
      var a = cx.getCenter(new THREE.Vector3()), b = a.clone();
      a[e] = cx.max[e]; b[e] = cx.min[e];
      var mao = osso('RightHand');
      if (mao) {
        vT.setFromMatrixPosition(mao.matrixWorld).applyMatrix4(mInv);
        if (Math.abs(vT[e] - a[e]) < Math.abs(vT[e] - b[e])) { var x = a; a = b; b = x; }
      }
      return (medidas[obj.uuid] = { a: a, b: b });
    }
    // vP = ponta da lâmina, vK = fim do cabo, vB = base do rastro
    function lamina(obj, larg) {
      if (!obj) return false;
      var m = medir(obj);
      if (!m) return false;
      obj.updateWorldMatrix(true, false);
      vP.copy(m.a).applyMatrix4(obj.matrixWorld);
      vK.copy(m.b).applyMatrix4(obj.matrixWorld);
      vB.copy(vP).lerp(vK, Math.min(0.9, larg / Math.max(0.01, vP.distanceTo(vK))));
      return true;
    }
    function pe() {
      var p = osso('RightFoot'), d = osso('RightToeBase'), j = osso('RightLeg');
      if (!p) return false;
      vB.setFromMatrixPosition(p.matrixWorld);
      if (d) vP.setFromMatrixPosition(d.matrixWorld);
      else { vP.copy(vB); vP.x += dir * 0.18; }
      vT.copy(vP).sub(vB); vP.addScaledVector(vT, 0.35);
      if (j) { vT.setFromMatrixPosition(j.matrixWorld); vB.lerp(vT, 0.4); }
      return true;
    }

    // ---------- CASCA E IMAGENS RESIDUAIS ----------
    var fontes = [], fontesMachado = [];
    raiz.traverse(function (o) {
      if (!o.isSkinnedMesh) return;
      var m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (m && m.transparent) return;
      fontes.push(o);
    });
    if (machado) machado.traverse(function (o) {
      if (o.isMesh && !o.isSkinnedMesh && fontesMachado.length < 2) fontesMachado.push(o);
    });

    var uCasca = {
      uNivel: { value: 0 }, uBrasa: { value: 0 }, uVira: { value: 1 },
      uEsp: { value: VISUAL.contorno }, uCab: { value: vCab }
    };
    var cascas = [];
    if (usarCasca && fontes.length) {
      var matCasca = material(VS_CASCA, FS_CASCA, uCasca, true);
      matCasca.skinning = true; // só versões antigas do Three usam
      fontes.forEach(function (o) {
        var c = new THREE.SkinnedMesh(o.geometry, matCasca);
        c.bind(o.skeleton, o.bindMatrix);
        c.frustumCulled = false;
        c.renderOrder = 1;
        grupo.add(c);
        cascas.push({ malha: c, fonte: o });
      });
    }

    var residuais = [], proxResid = 0;
    function nada() {}
    (function () {
      var n = baixa ? VISUAL.residuais.baixa : VISUAL.residuais.media, i;
      function criar() {
        var g = { idade: 1, uI: { value: 1 }, partes: [] };
        var mat = material(VS_RESID, FS_RESID, { uIdade: g.uI }, false);
        mat.skinning = true;
        fontes.forEach(function (o) {
          var m = new THREE.SkinnedMesh(o.geometry, mat);
          var esq = new THREE.Skeleton(o.skeleton.bones, o.skeleton.boneInverses);
          esq.update = nada; // pose congelada; só atualiza na captura
          m.bind(esq, o.bindMatrix);
          g.partes.push({ malha: m, fonte: o, esq: esq });
        });
        var matM = fontesMachado.length ? material(VS_RESID, FS_RESID, { uIdade: g.uI }, false) : null;
        fontesMachado.forEach(function (o) {
          var m = new THREE.Mesh(o.geometry, matM);
          m.matrixAutoUpdate = false;
          g.partes.push({ malha: m, fonte: o, esq: null });
        });
        g.partes.forEach(function (p) {
          p.malha.frustumCulled = false;
          p.malha.visible = false;
          grupo.add(p.malha);
        });
        return g;
      }
      for (i = 0; i < n; i++) residuais.push(criar());
    })();

    function residual() {
      if (!residuais.length) return;
      var g = residuais[proxResid];
      proxResid = (proxResid + 1) % residuais.length;
      g.idade = 0; g.uI.value = 0;
      g.partes.forEach(function (p) {
        if (p.esq) THREE.Skeleton.prototype.update.call(p.esq);
        else {
          p.fonte.updateWorldMatrix(true, false);
          p.malha.matrix.copy(p.fonte.matrixWorld);
          p.malha.matrixWorldNeedsUpdate = true;
        }
        p.malha.visible = p.fonte.visible;
      });
    }
    function passoResiduais(dt) {
      residuais.forEach(function (g) {
        if (g.idade >= 1) return;
        g.idade = Math.min(1, g.idade + dt / 0.26);
        g.uI.value = g.idade;
        if (g.idade >= 1) g.partes.forEach(function (p) { p.malha.visible = false; });
      });
    }

    // ---------- RESPIRO E PESO (só fora dos golpes) ----------
    // Soma um giro mínimo por cima da pose e desfaz se ninguém
    // reescreveu o osso, então nunca acumula nem entorta a guarda.
    var resp = [['Spine1', 0.6], ['Spine2', 1], ['Neck', -1.2]].map(function (x) {
      var o = osso(x[0]);
      return o ? { o: o, peso: x[1], base: o.quaternion.clone(), posto: null } : null;
    }).filter(Boolean);
    var qTmp = new THREE.Quaternion(), faseResp = 0, ampResp = 0, inclina = 0;
    var LIVRE = { parado: 0.0, andar: 0.012, andarTras: -0.010, correr: 0.045, defender: -0.015 };

    function respirar(dt, acao, furia) {
      if (!usarRespiro) return;
      var livre = LIVRE[acao] !== undefined;
      var k = 1 - Math.exp(-dt * 10);
      ampResp += ((livre ? (furia ? VISUAL.respiroFuria : VISUAL.respiro) : 0) - ampResp) * k;
      inclina += ((livre ? LIVRE[acao] : 0) - inclina) * k;
      if (!livre) { ampResp = 0; inclina = 0; } // golpe aprovado fica intocado
      faseResp += dt * 2 * PI * (furia ? 0.95 : 0.55);
      var s = Math.sin(faseResp);
      var ang = -ampResp * (s > 0 ? Math.sqrt(s) : s) + inclina;
      resp.forEach(function (b) {
        var q = b.o.quaternion;
        if (b.posto && q.equals(b.posto)) q.copy(b.base);
        b.base.copy(q);
        var a = ang * b.peso * 0.5;
        if (a !== 0) q.multiply(qTmp.set(Math.sin(a), 0, 0, Math.cos(a)));
        if (!b.posto) b.posto = new THREE.Quaternion();
        b.posto.copy(q);
      });
    }
    function soltarRespiro() {
      resp.forEach(function (b) {
        if (b.posto && b.o.quaternion.equals(b.posto)) b.o.quaternion.copy(b.base);
        b.posto = null;
      });
      ampResp = inclina = 0;
    }

    // ---------- PEÇAS DE EFEITO ----------
    var acc = {}, dir = 1, ult = {};
    function taxa(chave, porSeg, dt) {
      var v = (acc[chave] || 0) + porSeg * intens * dt, n = Math.floor(v);
      acc[chave] = v - n;
      return n;
    }
    function tremer(f, d) { if (op.aoTremer) op.aoTremer(f, d); }

    function brasas(x, y, z, n, forca, a0, a1) {
      for (var i = 0; i < n; i++) {
        var a = r(a0, a1), v = r(1.6, 4.4) * forca;
        nova(BRASA, x + r(-0.06, 0.06), y + r(-0.06, 0.06), z + r(-0.12, 0.12),
          Math.cos(a) * v, Math.sin(a) * v, r(-0.4, 0.4),
          r(0.40, 0.95), r(0.018, 0.034), 0.008, 1.8, a - PI / 2, 0, -6, 0.7, 0.8);
      }
    }
    function brasaSubindo(x, y, z, recuo) {
      nova(BRASA, x, y, z, r(-0.25, 0.25), r(0.7, 1.5), 0, r(0.6, 1.1),
        r(0.016, 0.028), 0.007, 1.9, r(-0.3, 0.3), recuo, 0.3, 0.3, 0.7);
    }
    function chamaChao(x, z, alt, atraso, recuo) {
      nova(CHAMA, x, chao, z, r(-0.1, 0.1), 0.25, 0, r(0.30, 0.48),
        alt * 0.42, alt * 0.55, r(1.4, 1.9), r(-0.22, 0.22), recuo || 0, 0, 0, 0.55, atraso);
    }
    function ondaChao(x, z, raio, n, alt) {
      for (var i = 0; i < n; i++) {
        var k = (i + 1) / n, s = i % 2 ? 1 : -1;
        chamaChao(x + s * raio * k, z + r(-0.3, 0.3), alt * (1.1 - k * 0.55), k * 0.16);
      }
    }
    function talho(x, y, z, ang, f) {
      nova(TALHO, x, y, z, 0, 0, 0, 0.15, 0.55 * f, 0.85 * f, 0.16, ang, -0.15, 0, 0, 0.6);
    }
    function explosao(x, y, z, f, noChao, vidaMarca) {
      var i, a, v, n = qtd(6 + 5 * f);
      nova(ESTRELA, x, y, z, 0, 0, 0, 0.14 + 0.04 * f, 0.34 * f, 0.60 * f, 1, r(0, 3), -0.1, 0, 0, 0.6);
      for (i = 0; i < n; i++) {
        a = noChao ? PI * (i + r(0.2, 0.8)) / n : 2 * PI * (i + r(0.2, 0.8)) / n;
        v = r(1.2, 2.6) * f;
        nova(CHAMA, x + Math.cos(a) * 0.12 * f, y + Math.sin(a) * 0.08 * f, z + r(-0.25, 0.25),
          Math.cos(a) * v, Math.sin(a) * v * 0.9, 0, r(0.28, 0.48),
          r(0.15, 0.22) * f, r(0.22, 0.32) * f, r(1.4, 2.0), a - PI / 2, 0, 0, 3.2, 0.6);
      }
      brasas(x, y, z, qtd(7 + 8 * f), 0.7 + 0.35 * f, noChao ? 0.2 : 0, noChao ? PI - 0.2 : 2 * PI);
      if (noChao) {
        n = qtd(3 + 3 * f);
        for (i = 0; i < n; i++) {
          a = r(0.5, PI - 0.5); v = r(2, 4) * (0.6 + 0.3 * f);
          nova(LASCA, x + r(-0.3, 0.3) * f, chao + 0.05, z + r(-0.2, 0.2),
            Math.cos(a) * v, Math.sin(a) * v, r(-0.5, 0.5), r(0.5, 0.85),
            r(0.03, 0.06) * (0.6 + 0.5 * f), 0.03, r(0.7, 1.3), r(0, 3), 0, -11, 0.2, 0.5);
        }
        marca(CRATERA, x, z, 0.62 * f, 0.86 * f, vidaMarca || 1.4);
        marca(ANEL, x, z, 0.3 * f, 1.35 * f, 0.32);
        ondaChao(x, z, 1.05 * f, qtd(3 + 4 * f), 0.42 + 0.22 * f);
      }
      tremer(0.25 * f, 0.16 + 0.08 * f);
    }
    function chamaCorpo(frente) {
      if (!corpo.length) return;
      vT.setFromMatrixPosition(corpo[Math.floor(Math.random() * corpo.length)].matrixWorld);
      if (frente) {
        nova(CHAMA, vT.x + r(-0.05, 0.05), vT.y - 0.06, vT.z + 0.05, 0, r(0.5, 0.9), 0,
          r(0.22, 0.34), 0.05, 0.08, 1.8, r(-0.2, 0.2), -0.08, 0, 0, 0.6);
      } else {
        nova(CHAMA, vT.x + r(-0.12, 0.12), vT.y - 0.12, vT.z, 0, r(0.7, 1.3), 0,
          r(0.32, 0.50), r(0.15, 0.20), r(0.20, 0.27), r(1.7, 2.2), r(-0.18, 0.18), 0.55, 0, 0, 0.6);
      }
    }
    // fogo preso na lâmina (usa vP e vB já calculados)
    function fogoLamina(dt, chamasSeg, brasasSeg) {
      var n = taxa('lamC', chamasSeg, dt), i, k;
      for (i = 0; i < n; i++) {
        k = Math.random();
        nova(CHAMA, vP.x + (vB.x - vP.x) * k, vP.y + (vB.y - vP.y) * k - 0.04, vP.z + (vB.z - vP.z) * k,
          0, r(0.3, 0.8), 0, r(0.18, 0.30), 0.07, 0.12, 1.9, r(-0.4, 0.4), 0.05, 0, 0, 0.6);
      }
      n = taxa('lamB', brasasSeg, dt);
      if (n) brasas(vP.x, vP.y, vP.z, n, 0.45, 0, 2 * PI);
    }
    function rastroMachado(dt, v) {
      if (!lamina(machado, v.larg)) return false;
      if (dt > 0) gravar(faixas[faixa], vP, vB, v.vida);
      return true;
    }
    function pegarAlvo(dist) {
      var a = ult.alvo;
      if (a && a.isObject3D) vA.setFromMatrixPosition(a.matrixWorld);
      else if (a) vA.set(a.x, a.y || 0, a.z || 0);
      else vA.set(vR.x + dir * dist, chao, vR.z);
      return vA;
    }
    function fogoDash(dt, porSeg) {
      var n = taxa('dash', porSeg, dt), i;
      for (i = 0; i < n; i++) {
        nova(CHAMA, vR.x - dir * r(0.05, 0.45), vR.y + r(0.15, 1.35), vR.z,
          -dir * r(0.3, 1.0), r(0, 0.3), 0, r(0.20, 0.34), r(0.12, 0.17), r(0.18, 0.24),
          r(1.8, 2.5), dir * r(1.0, 1.4), 0.55, 0, 0, 0.6);
        if (i % 2) chamaChao(vR.x - dir * r(0, 0.3), vR.z, 0.32, 0, 0.3);
      }
    }

    // ---------- ESTADO ----------
    var chaveAnt = '', acaoAnt = '', uAnt = -1, u = 0, feito = false, vitoriaFeita = false;
    var nivel = 0, brasa = 0, acumAnt = 0, furiaAnt = false, passoX = 0;
    var impX = 0, impZ = 0, corteN = 0;

    function passou(x) { return uAnt < x && u >= x; }
    function janela(b) { return u >= b.a0 - 0.10 && u <= b.a1 + 0.02; }

    function basico(acao, b, dt) {
      var v = VISUAL.golpes[acao], n, i;
      if (!janela(b)) return;
      if (acao === 'chute') {
        if (!pe()) return;
        if (dt > 0) gravar(faixas[faixa], vP, vB, v.vida);
        fogoLamina(dt, 26, 34);
        return;
      }
      if (!rastroMachado(dt, v)) return;
      fogoLamina(dt, 18 + 16 * b.power, 26 + 26 * b.power);
      if (acao === 'baixo') {
        n = taxa('varre', 48, dt);
        for (i = 0; i < n; i++) chamaChao(vP.x + r(-0.12, 0.12), vP.z, r(0.26, 0.40), 0);
      } else if (acao === 'pesado' && !feito && u >= b.a0 &&
                 (vP.y < chao + 0.28 || u >= b.a1 - 0.02)) {
        // dispara quando a lâmina encosta no chão de verdade
        feito = true;
        explosao(vP.x, chao + 0.06, vP.z, 0.85, true, 1.2);
      }
    }

    function sparta(dt) {
      var b = ARES.especiais.spartaImpact, n, i;
      if (u < b.a0 - 0.06 || u > b.a1) return;
      if (passou(b.a0)) marca(ANEL, vR.x, vR.z, 0.3, 1.1, 0.28);
      if (rastroMachado(dt, VISUAL.golpes.spartaImpact)) fogoLamina(dt, 42, 50);
      n = taxa('trilha', 20, dt); // chamas no chão mostram a distância percorrida
      for (i = 0; i < n; i++) chamaChao(vR.x - dir * r(0.1, 0.4), vR.z + r(-0.2, 0.2), r(0.28, 0.42), 0, 0.3);
    }

    function wrath(dt) {
      var b = ARES.especiais.wrathOfWar, n, i;
      if (u < b.spawnU) {
        n = taxa('carga', 34, dt);
        for (i = 0; i < n; i++) brasaSubindo(vR.x + r(-0.7, 0.7), chao + 0.05, vR.z + r(-0.3, 0.3), 0.4);
      }
      if (passou(b.spawnU)) {
        marca(CRATERA, vR.x, vR.z, 0.9, 1.45, 1.8);
        marca(ANEL, vR.x, vR.z, 0.4, 2.1, 0.36);
        n = qtd(12);
        for (i = 0; i < n; i++) {
          nova(CHAMA, vR.x + r(-0.55, 0.55), chao + r(0, 0.5), vR.z, r(-0.4, 0.4), r(1.2, 2.4), 0,
            r(0.34, 0.52), r(0.20, 0.28), r(0.28, 0.36), r(1.9, 2.5), r(-0.2, 0.2), 0.7, 0, 1.5, 0.65);
        }
        ondaChao(vR.x, vR.z, 1.5, qtd(8), 0.6);
        brasas(vR.x, vR.y + 1.0, vR.z, qtd(18), 1.0, 0, 2 * PI);
        tremer(0.35, 0.28);
      }
      if (u <= b.a1 && lamina(machado, 0.4)) fogoLamina(dt, 24, 20);
    }

    function arremesso(dt) {
      var b = ARES.especiais.warAxeThrow, v = VISUAL.golpes.warAxeThrow, n, i;
      if (u < b.spawnU) {
        if (u > b.spawnU - 0.12) rastroMachado(dt, v);
        return;
      }
      if (u > 0.97) return;
      if (passou(b.spawnU)) { faixas[0].n = faixas[1].n = 0; tremer(0.15, 0.12); }
      if (!lamina(ult.machadoVoando || machado, v.larg)) return;
      fogoLamina(dt, 30, 44);
      if (dt > 0) {
        // espiral dupla: uma faixa na lâmina, outra no fim do cabo
        gravar(faixas[0], vP, vB, v.vida);
        vT.copy(vK).lerp(vP, 0.35);
        gravar(faixas[1], vK, vT, v.vida * 0.8);
      }
      n = taxa('voo', 16, dt);
      for (i = 0; i < n; i++) chamaChao(vP.x + r(-0.2, 0.2), vP.z, r(0.20, 0.32), 0, 0.3);
    }

    function rampage(dt, fase) {
      var v = VISUAL.golpes.warGodsRampage, c = VISUAL.rampageCortes, i, n;
      if (fase === 'dash') {
        if (passou(0.02) || passou(0.35) || passou(0.68)) residual();
        fogoDash(dt, 48);
        if (rastroMachado(dt, v)) fogoLamina(dt, 34, 40);
        return;
      }
      if (fase !== 'cine') return;
      if (u < VISUAL.rampageFinal + 0.05 && rastroMachado(dt, v)) fogoLamina(dt, 26, 26);
      pegarAlvo(1.2);
      for (i = 0; i < c.length; i++) if (passou(c[i])) {
        corteN++;
        trocarFaixa();
        talho(vA.x, vA.y + r(0.85, 1.25), vA.z, (corteN % 2 ? 0.7 : -0.7) + r(-0.3, 0.3), 1.05);
        brasas(vA.x, vA.y + 1.05, vA.z, qtd(9), 0.85, dir > 0 ? -0.9 : PI - 0.9, dir > 0 ? 0.9 : PI + 0.9);
        n = qtd(3);
        while (n--) chamaChao(vA.x + r(-0.5, 0.5), vA.z, r(0.3, 0.45), r(0, 0.05), 0.4);
        tremer(0.12, 0.09);
      }
      if (passou(VISUAL.rampageFinal)) explosao(vA.x, chao + 0.3, vA.z, 2.0, true, 1.4);
      if (u > VISUAL.rampageFinal + 0.04) chuvaBrasas(dt, 22);
    }

    function chuvaBrasas(dt, porSeg) {
      var n = taxa('chuva', porSeg, dt);
      while (n-- > 0) {
        nova(BRASA, vA.x + r(-1.6, 1.6), chao + r(1.8, 2.9), vA.z + r(-0.4, 0.4), r(-0.3, 0.3),
          r(-0.8, -0.3), 0, r(0.7, 1.1), r(0.018, 0.030), 0.008, 1.7, r(-0.4, 0.4), 0, -1.2, 0.4, 0.7);
      }
    }

    function finalSparta(dt, fase) {
      if (fase && fase !== 'cine') return;
      var D = ARES.ultimates.finalSparta.cineDur, t = u * D, n, i, k, x0, dx, dz, comp;
      if (t < 1.5) {
        if (passou(0.35 / D)) { marca(CRATERA, vR.x, vR.z, 0.8, 1.5, 1.9); tremer(0.25, 0.3); }
        if (passou(0.9 / D)) { marca(ANEL, vR.x, vR.z, 0.4, 2.2, 0.4); tremer(0.3, 0.3); }
        n = taxa('carga', 38, dt);
        for (i = 0; i < n; i++) brasaSubindo(vR.x + r(-1.0, 1.0), chao + 0.05, vR.z + r(-0.3, 0.3), 0.4);
        n = taxa('cargaC', 12, dt);
        for (i = 0; i < n; i++) chamaChao(vR.x + r(-0.9, 0.9), vR.z - 0.1, r(0.4, 0.7), 0, 0.6);
      }
      if (t < 2.05 && lamina(machado, 0.7)) {
        fogoLamina(dt, 34, 24);
        if (t > 1.35 && dt > 0) gravar(faixas[faixa], vP, vB, VISUAL.golpes.finalSparta.vida);
      }
      pegarAlvo(4);
      x0 = vR.x + dir * 0.8;
      dx = vA.x - x0; dz = vA.z - vR.z;
      if (passou(1.55 / D)) {
        comp = Math.max(0.6, Math.sqrt(dx * dx + dz * dz));
        // corte colossal: sai em 1,55s, chega em 1,95s e some em 2,05s
        nova(COLOSSAL, x0, chao + 1.25, vR.z, dx / 0.4, 0, dz / 0.4, 0.5, 0.95, 1.2, 1.75,
          dx >= 0 ? 0 : PI, -0.1, 0, 0, 0.65);
        marca(FENDA, x0 + dx / 2, vR.z + dz / 2, comp / 2, comp / 2, 1.5,
          0.45 / (comp / 2), Math.atan2(dz, dx), 0.4);
        tremer(0.45, 0.4);
      }
      if (t >= 1.55 && t <= 1.95) {
        k = (t - 1.55) / 0.4;
        n = taxa('fenda', 62, dt);
        for (i = 0; i < n; i++) chamaChao(x0 + dx * k + r(-0.25, 0.25), vR.z + dz * k + r(-0.2, 0.2), r(0.5, 0.95), 0);
        n = taxa('fendaB', 40, dt);
        if (n) brasas(x0 + dx * k, chao + 0.2, vR.z + dz * k, n, 0.9, 0.5, PI - 0.5);
      }
      if (passou(1.95 / D)) explosao(vA.x, chao + 0.35, vA.z, VISUAL.golpes.finalSparta.forca, true, 1.5);
      if (t > 2.05 && t < 2.85) chuvaBrasas(dt, 34);
    }

    function entrada(dt) {
      var D = ARES.entrada.dur, t = u * D, n, i;
      if (t >= 0.15 && t < 1.0) {
        n = taxa('quedaB', 52, dt);
        for (i = 0; i < n; i++) {
          nova(BRASA, vR.x + r(-0.6, 0.6), vR.y + r(0.2, 2.0), vR.z + r(-0.3, 0.3), r(-0.4, 0.4), r(1.0, 2.4), 0,
            r(0.35, 0.65), r(0.020, 0.034), 0.008, 2.4, r(-0.2, 0.2), 0.3, 0, 0.5, 0.8);
        }
        n = taxa('quedaC', 28, dt);
        for (i = 0; i < n; i++) chamaCorpo(false);
      }
      if (t >= 0.15 && t < 1.03 && rastroMachado(dt, VISUAL.golpes.pesado)) fogoLamina(dt, 30, 20);
      if (passou(1.0 / D)) {
        if (lamina(machado, 0.5)) { impX = vP.x; impZ = vP.z; }
        else { impX = vR.x + dir * 0.7; impZ = vR.z; }
        explosao(impX, chao + 0.08, impZ, 1.55, true, 2.6);
        ondaChao(impX, impZ, 2.3, qtd(10), 0.6);
      }
      if (t > 1.05 && t < 2.3) {
        n = taxa('risoB', 26, dt);
        for (i = 0; i < n; i++) brasaSubindo(impX + r(-1.1, 1.1), chao + 0.04, impZ + r(-0.3, 0.3), 0.3);
        n = taxa('risoC', 13, dt);
        for (i = 0; i < n; i++) chamaChao(impX + r(-0.9, 0.9), impZ + r(-0.2, 0.2), r(0.22, 0.38), 0, 0.3);
      }
      if (passou(ARES.entrada.guardaEm / D)) {
        brasa = 1.4;
        if (lamina(machado, 0.4)) brasas(vP.x, vP.y, vP.z, qtd(12), 0.55, 0, 2 * PI);
      }
    }

    function vitoria(dt) {
      if (!lamina(machado, 0.4)) return;
      var baixo = vP.y < vK.y ? vP : vK, n, i;
      if (baixo.y > chao + 0.25) return;
      if (!vitoriaFeita) {
        vitoriaFeita = true;
        marca(CRATERA, baixo.x, baixo.z, 0.4, 0.75, 60);
        brasas(baixo.x, chao + 0.05, baixo.z, qtd(14), 0.7, 0.4, PI - 0.4);
        ondaChao(baixo.x, baixo.z, 0.6, qtd(5), 0.32);
        tremer(0.15, 0.15);
      }
      n = taxa('vitB', 9, dt);
      for (i = 0; i < n; i++) brasaSubindo(baixo.x + r(-0.4, 0.4), chao + 0.04, baixo.z, 0.2);
      n = taxa('vitC', 5, dt);
      for (i = 0; i < n; i++) chamaChao(baixo.x + r(-0.3, 0.3), baixo.z, r(0.16, 0.26), 0, 0.2);
    }

    function passos(acao) {
      var d = Math.abs(vR.x - passoX), corre = acao === 'correr', a, b;
      if (d < (corre ? 1.05 : 0.7)) return;
      passoX = vR.x;
      a = osso('LeftFoot'); b = osso('RightFoot');
      if (!a || !b) return;
      vT.setFromMatrixPosition((a.matrixWorld.elements[13] < b.matrixWorld.elements[13] ? a : b).matrixWorld);
      brasas(vT.x, chao + 0.05, vT.z, qtd(corre ? 4 : 2), corre ? 0.45 : 0.28, 0.5, PI - 0.5);
      if (corre) chamaChao(vT.x - dir * 0.1, vT.z, 0.22, 0, 0.2);
    }

    function quadro(dt, e) {
      var acao = e.acao || 'parado', fase = e.fase || '', chave = acao + '|' + fase;
      var ac = Math.max(0, Math.min(5, e.acumulos || 0)), furia = !!e.furia, n, i, alvoN, t;
      ult = e;
      dir = e.dir < 0 ? -1 : 1;
      u = e.u || 0;

      respirar(dt, acao, furia);
      raiz.updateMatrixWorld();
      vR.setFromMatrixPosition(raiz.matrixWorld);
      var cab = osso('Head');
      if (cab) { vCab.setFromMatrixPosition(cab.matrixWorld); vCab.y += 0.09; }
      else vCab.set(vR.x, vR.y + 1.7, vR.z);

      U.uT.value = (U.uT.value + dt) % 20; // 20s fecha o ciclo do ruído sem salto
      envelhecerRastros(dt);

      if (chave !== chaveAnt || u < uAnt - 0.001) {
        uAnt = -1; feito = false;
        trocarFaixa();
        if (acao !== acaoAnt) {
          if (acaoAnt === 'entrada' || acaoAnt === 'vitoria') encurtarMarcas();
          if ((acaoAnt === 'pular' || acaoAnt === 'aereo') && vR.y < chao + 0.25) {
            brasas(vR.x, chao + 0.05, vR.z, qtd(7), 0.5, 0.2, PI - 0.2);
            marca(ANEL, vR.x, vR.z, 0.2, 0.7, 0.22);
          }
          vitoriaFeita = false;
          corteN = 0;
          passoX = vR.x;
        }
      }

      if (ARES.basicos[acao]) basico(acao, ARES.basicos[acao], dt);
      else if (acao === 'spartaImpact') sparta(dt);
      else if (acao === 'wrathOfWar') wrath(dt);
      else if (acao === 'warAxeThrow') arremesso(dt);
      else if (acao === 'warGodsRampage') rampage(dt, fase);
      else if (acao === 'finalSparta') finalSparta(dt, fase);
      else if (acao === 'entrada') entrada(dt);
      else if (acao === 'vitoria') vitoria(dt);
      else if (acao === 'dash') {
        if (passou(0)) {
          marca(ANEL, vR.x, vR.z, 0.2, 0.9, 0.24);
          brasas(vR.x, chao + 0.1, vR.z, qtd(8), 0.7, dir > 0 ? 2.0 : 0.3, dir > 0 ? 2.8 : 1.1);
        }
        if (passou(0.02) || passou(0.35) || passou(0.68)) residual();
        fogoDash(dt, 85);
      } else if (acao === 'agarrao') {
        pegarAlvo(0.8);
        n = taxa('garra', 16, dt);
        for (i = 0; i < n; i++) brasaSubindo((vR.x + vA.x) / 2 + r(-0.7, 0.7), chao + r(0.1, 1.2), vR.z, 0.5);
      } else if (acao === 'andar' || acao === 'andarTras' || acao === 'correr') passos(acao);

      // ----- cólera e passiva -----
      alvoN = furia ? 1 : 0;
      if (acao === 'wrathOfWar') alvoN = Math.max(alvoN, suave(0.05, ARES.especiais.wrathOfWar.spawnU, u));
      else if (acao === 'finalSparta' && fase !== 'recover') {
        t = u * ARES.ultimates.finalSparta.cineDur;
        alvoN = Math.max(alvoN, t < 2.2 ? 1 : 0);
      } else if (acao === 'warGodsRampage' && fase !== 'recover') alvoN = Math.max(alvoN, 0.35);
      else if (acao === 'entrada' && u < 0.28) alvoN = Math.max(alvoN, 0.3);
      nivel += (alvoN - nivel) * (1 - Math.exp(-dt * 9));
      if (nivel < 0.005) nivel = 0;

      if (nivel > 0.4) {
        n = taxa('corpo', 30 * nivel, dt);
        for (i = 0; i < n; i++) chamaCorpo(false);
        n = taxa('corpoF', 8 * nivel, dt);
        for (i = 0; i < n; i++) chamaCorpo(true);
      }
      if (furiaAnt && !furia) brasas(vR.x, vR.y + 1.0, vR.z, qtd(14), 0.6, 0.3, PI - 0.3);
      if (furia && LIVRE[acao] !== undefined && lamina(machado, 0.4)) fogoLamina(dt, 10, 5);

      if (ac > acumAnt) brasa = Math.min(1.4, ac / 5 + 0.6); // pulso a cada acúmulo
      brasa += (ac / 5 - brasa) * (1 - Math.exp(-dt * 5));
      if (ac > 0) {
        n = taxa('passiva', 3 * ac, dt);
        for (i = 0; i < n; i++) brasaSubindo(vR.x + r(-0.5, 0.5), vR.y + r(0.05, 1.0), vR.z, 0.35);
        if (ac >= 3 && !furia && LIVRE[acao] !== undefined && lamina(machado, 0.3)) fogoLamina(dt, 4 * (ac - 2), 2);
      }

      uCasca.uNivel.value = nivel;
      uCasca.uBrasa.value = Math.min(1, brasa);
      if (cascas.length) {
        uCasca.uVira.value = cascas[0].fonte.matrixWorld.determinant() < 0 ? -1 : 1;
        cascas.forEach(function (c) { c.malha.visible = raiz.visible && c.fonte.visible; });
      }

      passoParticulas(dt);
      passoMarcas(dt);
      passoResiduais(dt);
      enviarRastros();

      acumAnt = ac; furiaAnt = furia; uAnt = u; chaveAnt = chave; acaoAnt = acao;
    }

    // ---------- FAIL-SAFE ----------
    function falhar(erro) {
      camada.ativa = false;
      grupo.visible = false;
      try { soltarRespiro(); } catch (x) { /* nada a fazer */ }
      if (global.console) console.warn('[Ares] camada visual desligada:', erro);
      if (op.aoFalhar) op.aoFalhar(erro);
    }
    function seguro(fn) {
      return function (a, b) {
        if (!camada.ativa) return;
        try { fn(a, b); } catch (erro) { falhar(erro); }
      };
    }

    // ---------- API ----------
    camada.atualizar = seguro(function (dt, estado) {
      quadro(Math.max(0, Math.min(dt || 0, 0.05)), estado || {});
    });

    camada.acerto = seguro(function (golpe, ponto) {
      var v = VISUAL.golpes[golpe] || VISUAL.golpes.leve, f = v.forca, p = ponto, n, a, i;
      if (golpe === 'finalSparta') return; // já dispara sozinho em 1,95s
      if (!p) { pegarAlvo(1.2); p = { x: vA.x, y: vA.y + 1.05, z: vA.z }; }
      var x = p.x, y = p.y, z = p.z || 0;
      if (golpe === 'agarrao') { explosao(x, chao + 0.1, z, f, true, 1.5); return; }
      if (golpe === 'spartaImpact') {
        explosao(x, y, z, f, false);
        marca(CRATERA, x, z, 0.9, 1.3, 1.5);
        marca(ANEL, x, z, 0.4, 2.0, 0.34);
        ondaChao(x, z, 1.7, qtd(9), 0.6);
        return;
      }
      if (golpe === 'warAxeThrow') {
        explosao(x, y, z, f, false);
        talho(x, y, z, dir * 0.5, 1.2);
        ondaChao(x, z, 1.1, qtd(5), 0.45);
        return;
      }
      nova(ESTRELA, x, y, z, 0, 0, 0, 0.11 + 0.05 * f, 0.16 + 0.16 * f, 0.24 + 0.26 * f, 1, r(0, 3), -0.12, 0, 0, 0.6);
      if (golpe !== 'chute') {
        a = golpe === 'medio' ? -dir * 0.8 : golpe === 'pesado' ? PI / 2 : golpe === 'aereo' ? -dir * 1.1 : r(-0.12, 0.12);
        talho(x, y, z, a, 0.55 + 0.45 * f);
      }
      a = dir > 0 ? 0 : PI;
      brasas(x, y, z, qtd(5 + 10 * f), 0.6 + 0.4 * f, a - 0.9, a + 0.9);
      n = qtd(1 + 5 * f);
      for (i = 0; i < n; i++) {
        var g = a + r(-0.8, 0.8), s = r(1.0, 2.2) * f;
        nova(CHAMA, x, y, z + r(-0.1, 0.1), Math.cos(g) * s, Math.sin(g) * s, 0, r(0.18, 0.30),
          0.09 + 0.07 * f, 0.12 + 0.12 * f, r(1.5, 2.0), g - PI / 2, 0, 0, 3, 0.6);
      }
      if (f >= 0.9) marca(ANEL, x, z, 0.3, 1.1, 0.26);
      tremer(0.10 + 0.16 * f, 0.07 + 0.08 * f);
    });

    camada.bloqueio = seguro(function (p) {
      if (!p) return;
      nova(ESTRELA, p.x, p.y, p.z || 0, 0, 0, 0, 0.10, 0.12, 0.20, 1, r(0, 3), -0.12, 0, 0, 0.5);
      brasas(p.x, p.y, p.z || 0, qtd(7), 0.6, 0, 2 * PI);
    });

    // Só o fogo da queda. A animação de nocaute é do jogo.
    camada.queda = seguro(function (p) {
      if (!p) pegarAlvo(1.5);
      var x = p ? p.x : vA.x, z = p ? (p.z || 0) : vA.z;
      marca(CRATERA, x, z, 0.5, 0.8, 1.4);
      marca(ANEL, x, z, 0.3, 1.2, 0.28);
      brasas(x, chao + 0.08, z, qtd(12), 0.6, 0.2, PI - 0.2);
      ondaChao(x, z, 0.9, qtd(5), 0.3);
      tremer(0.2, 0.16);
    });

    camada.limpar = function () {
      P.fill(0); M.fill(0);
      faixas[0].n = faixas[1].n = 0;
      residuais.forEach(function (g) {
        g.idade = 1; g.uI.value = 1;
        g.partes.forEach(function (p) { p.malha.visible = false; });
      });
      acc = {}; ult = {};
      nivel = brasa = acumAnt = 0;
      furiaAnt = feito = vitoriaFeita = false;
      chaveAnt = acaoAnt = ''; uAnt = -1;
      uCasca.uNivel.value = uCasca.uBrasa.value = 0;
      gPart.instanceCount = gMarca.instanceCount = 0;
      mPart.visible = mMarca.visible = mRastro.visible = false;
      soltarRespiro();
    };

    camada.descartar = function () {
      camada.limpar();
      camada.ativa = false;
      if (grupo.parent) grupo.parent.remove(grupo);
      residuais.forEach(function (g) {
        g.partes.forEach(function (p) { if (p.esq && p.esq.dispose) p.esq.dispose(); });
      });
      // só descarta o que é desta camada; geometria do Ares fica intacta
      descartaveis.forEach(function (d) { d.dispose(); });
      descartaveis.length = 0;
    };

    cena.add(grupo);
    return camada;
  }

  ARES.visual = VISUAL;
  ARES.criarCamada = function (THREE, cena, opcoes) {
    try {
      return montarCamada(THREE, cena, opcoes);
    } catch (erro) {
      if (global.console) console.warn('[Ares] camada visual não montou, manter visual antigo:', erro);
      return null;
    }
  };

  global.ARES_ANIMACOES_EFEITOS = ARES;
  if (typeof module !== 'undefined' && module.exports) module.exports = ARES;
})(typeof window !== 'undefined' ? window : globalThis);
