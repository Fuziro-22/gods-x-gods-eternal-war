/*
 * Gods X Gods: Eternal War — cenário Olimpo (versão definitiva)
 *
 * Salão circular de mármore e ouro suspenso sobre o mar de nuvens, ao
 * amanhecer. A luta acontece no piso de mármore (y = 0).
 *
 * Planos de profundidade, da câmera para o fundo:
 *   piso > braseiros e árvores > pedestal do orbe > estátuas > parede
 *   com arcos vazados > ponte e nuvens > ilhas > castelo > cordilheira
 *   e céu pintados numa cúpula.
 * Os arcos são furos reais na parede: cada um mostra um trecho
 * diferente do panorama, com parallax natural. O pórtico central
 * enquadra o castelo do Olimpo.
 *
 * Celular: peças estáticas mescladas por material, runas num atlas
 * único, cristais em InstancedMesh, nenhuma luz além das do palco,
 * partículas, chamas e tecidos atualizados a ~30 Hz.
 * Transparências com renderOrder negativo e sem escrita de
 * profundidade: saem antes dos efeitos dos lutadores.
 *
 * Uso no jogo (igual ao anterior):
 *   var olimpo = createOlimpoStage(THREE);
 *   scene.add(olimpo); olimpo.visible = false;
 *   // ao confirmar: visible = true e aplicar background/fog/lights
 *   // a cada frame, se visível: olimpo.userData.update(tSegundos);
 */
(function (global) {
  'use strict';

  // Tamanho das duas texturas grandes. Em aparelho fraco, use 1024.
  var QUALITY = { floor: 2048, sky: 2048 };

  var OLIMPO_STAGE = {
    id: 'olimpo',
    name: 'Olimpo',
    music: 'assets/olimpo-musica.mp3',
    groundY: 0,
    background: { top: '#6a4529', middle: '#d3a468', bottom: '#9a6c42' },
    // a névoa começa depois da parede do salão: só pega ilhas e castelo
    fog: { color: 0xcda26b, near: 27, far: 125 },
    fogIntro: { color: 0xcda26b, near: 34, far: 150 },
    exposure: 0.88,
    lights: {
      hemiSky: 0xe9d9bd, hemiGround: 0x553a20, hemiIntensity: 0.42,
      // sol perto, na mesma direção de sempre: mantém a sombra dos
      // lutadores dentro do alcance da câmera de sombra do jogo
      sunColor: 0xffd59c, sunIntensity: 1.28, sunPosition: [4, 8, 4.67],
      rimColor: 0xf2b65a, rimIntensity: 0.5
    },
    cineDuration: 6.5,
    // sempre à frente dos lutadores (z >= 3): não cruza coluna nem estrutura
    cineShots: [
      [[-5.0, 2.4, 7.5], [1.0, 3.0, -14]],
      [[1.2, 3.0, 3.0], [0, 4.4, -30]],
      [[3.4, 2.0, 4.6], [-1.8, 1.8, -8]],
      [[0, 1.45, 5.2], [0, 0.92, 0]]
    ]
  };

  var TAU = Math.PI * 2;

  /* ================= pintura procedural ================= */
  var tseed = 911;
  function trnd() { tseed = (tseed * 16807) % 2147483647; return tseed / 2147483647; }
  function mkCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function toTex(THREE, c, aniso) {
    var t = new THREE.CanvasTexture(c);
    if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = aniso || 4;
    return t;
  }
  function noise(x, w, h, cells, alpha, mode) {
    var cw = Math.max(2, Math.round(w / cells)), ch = Math.max(2, Math.round(h / cells));
    var s = mkCanvas(cw, ch), sx = s.getContext('2d');
    var id = sx.createImageData(cw, ch), d = id.data;
    for (var i = 0; i < d.length; i += 4) {
      var v = 96 + trnd() * 64 | 0;
      d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
    }
    sx.putImageData(id, 0, 0);
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in x) x.imageSmoothingQuality = 'high';
    x.globalAlpha = alpha;
    x.globalCompositeOperation = mode || 'overlay';
    x.drawImage(s, 0, 0, w, h);
    x.restore();
  }
  // veio de mármore: caminhada aleatória, traço largo e suave + fino
  function vein(x, px, py, len, ang, lw, rgb, a) {
    var pts = [[px, py]], step = 6;
    for (var i = 0; i < len / step; i++) {
      ang += (trnd() - 0.5) * 0.55;
      px += Math.cos(ang) * step; py += Math.sin(ang) * step;
      pts.push([px, py]);
    }
    [[lw * 4.5, a * 0.16], [lw * 2.2, a * 0.3], [lw * 0.9, a * 0.55]].forEach(function (p) {
      x.beginPath();
      x.moveTo(pts[0][0], pts[0][1]);
      for (var j = 1; j < pts.length; j++) x.lineTo(pts[j][0], pts[j][1]);
      x.lineWidth = p[0];
      x.strokeStyle = 'rgba(' + rgb + ',' + p[1].toFixed(3) + ')';
      x.lineJoin = 'round'; x.lineCap = 'round';
      x.stroke();
    });
    if (len > 120 && trnd() < 0.5) {
      var k = pts[(pts.length * (0.3 + trnd() * 0.4)) | 0];
      vein(x, k[0], k[1], len * 0.45, ang + (trnd() - 0.5) * 1.6, lw * 0.6, rgb, a * 0.8);
    }
  }
  function veins(x, x0, y0, w, h, n, scale) {
    for (var i = 0; i < n; i++) {
      var gold = trnd() < 0.28;
      vein(x, x0 + trnd() * w, y0 + trnd() * h, (60 + trnd() * 260) * scale,
        trnd() * TAU, (0.7 + trnd() * 1.3) * scale,
        gold ? '184,142,74' : '126,112,94', gold ? 0.32 : 0.2 + trnd() * 0.14);
    }
  }
  function softDot(x, px, py, r, rgba0, rgba1, mode) {
    var g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, rgba0); g.addColorStop(1, rgba1);
    x.save();
    if (mode) x.globalCompositeOperation = mode;
    x.fillStyle = g;
    x.fillRect(px - r, py - r, r * 2, r * 2);
    x.restore();
  }
  // tufo de nuvem com miolo cheio e borda macia
  function puff(x, px, py, r, rgb, a) {
    var g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a.toFixed(3) + ')');
    g.addColorStop(0.5, 'rgba(' + rgb + ',' + (a * 0.72).toFixed(3) + ')');
    g.addColorStop(0.8, 'rgba(' + rgb + ',' + (a * 0.2).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g;
    x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  var CLOUD_PAL = ['138,92,58', '219,176,122', '249,216,162'];
  // cúmulo: tufos com base em sombra, corpo bronze claro e topo iluminado
  function cumulus(x, cx, cy, w, h, n, a) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var u = trnd() * 2 - 1, dome = Math.sqrt(1 - u * u);
      pts.push([cx + u * w * 0.5, cy - trnd() * dome * h * 0.6,
        h * (0.2 + trnd() * 0.24) * (0.5 + 0.5 * dome)]);
    }
    pts.sort(function (p, q) { return p[1] - q[1]; });
    pts.forEach(function (p) {
      puff(x, p[0], p[1] + p[2] * 0.35, p[2], CLOUD_PAL[0], a * 0.5);
      puff(x, p[0], p[1], p[2], CLOUD_PAL[1], a);
      puff(x, p[0] + p[2] * 0.1, p[1] - p[2] * 0.32, p[2] * 0.62, CLOUD_PAL[2], a * 0.8);
    });
  }
  // perfil de montanha por deslocamento de ponto médio
  function ridge(m, levels, rough) {
    var a = [], amp = 0.42, i;
    for (i = 0; i < m; i++) a.push(0.15 + trnd() * 0.75);
    for (var l = 0; l < levels; l++) {
      var b = [];
      for (i = 0; i < a.length - 1; i++) b.push(a[i], (a[i] + a[i + 1]) / 2 + (trnd() - 0.5) * amp);
      b.push(a[a.length - 1]);
      a = b; amp *= rough;
    }
    return a.map(function (v) { return Math.max(0, Math.min(1, v)); });
  }
  function paintTemple(x, px, py, s) {
    x.fillStyle = 'rgba(240,220,184,0.92)';
    x.fillRect(px - s * 0.56, py - s * 0.08, s * 1.12, s * 0.16);
    for (var k = 0; k < 6; k++) x.fillRect(px - s * 0.46 + k * s * 0.17, py - s * 0.5, s * 0.07, s * 0.44);
    x.fillRect(px - s * 0.52, py - s * 0.58, s * 1.04, s * 0.1);
    x.beginPath();
    x.moveTo(px - s * 0.56, py - s * 0.58); x.lineTo(px, py - s * 0.86); x.lineTo(px + s * 0.56, py - s * 0.58);
    x.closePath(); x.fill();
    x.fillStyle = 'rgba(206,150,64,0.85)';
    x.fillRect(px - s * 0.56, py - s * 0.61, s * 1.12, s * 0.05);
  }

  // cúpula do céu, desenhada em graus: x = azimute (-60..60),
  // y = -elevação (68,4 acima do horizonte a 28,8 abaixo)
  function paintDome(x, w, h) {
    x.save();
    x.setTransform(w / 120, 0, 0, h / 97.2, w / 2, h * 68.4 / 97.2);
    var g = x.createLinearGradient(0, -68.4, 0, 28.8), i;
    function at(el) { return (68.4 - el) / 97.2; }
    g.addColorStop(0, '#55361f');
    g.addColorStop(at(42), '#70492b');
    g.addColorStop(at(24), '#9a6b3f');
    g.addColorStop(at(11), '#c3915a');
    g.addColorStop(at(2), '#dcb077');
    g.addColorStop(at(-4), '#cb9c66');
    g.addColorStop(1, '#94683f');
    x.fillStyle = g; x.fillRect(-60, -68.4, 120, 97.2);

    // sol baixo atrás da torre do castelo, brilho contido
    softDot(x, 0, -10, 36, 'rgba(255,208,136,0.32)', 'rgba(255,196,116,0)');
    softDot(x, 0, -10, 15, 'rgba(255,222,160,0.4)', 'rgba(255,206,130,0)');
    softDot(x, 0, -10, 4.2, 'rgba(255,238,204,0.8)', 'rgba(255,224,168,0)');
    x.save();
    x.globalCompositeOperation = 'lighter';
    var rg = x.createRadialGradient(0, -10, 3, 0, -10, 58);
    rg.addColorStop(0, 'rgba(255,206,136,0.11)'); rg.addColorStop(1, 'rgba(255,190,110,0)');
    x.fillStyle = rg;
    for (i = 0; i < 19; i++) {
      var a = Math.PI + (i + 0.5 + (trnd() - 0.5) * 0.7) / 19 * Math.PI, wd = 0.014 + trnd() * 0.034;
      x.beginPath(); x.moveTo(0, -10);
      x.lineTo(Math.cos(a - wd) * 60, -10 + Math.sin(a - wd) * 60);
      x.lineTo(Math.cos(a + wd) * 60, -10 + Math.sin(a + wd) * 60);
      x.closePath(); x.fill();
    }
    x.restore();

    for (i = 0; i < 24; i++) { // cirros altos
      x.save();
      x.translate(trnd() * 120 - 60, -(20 + trnd() * 40));
      x.rotate((trnd() - 0.5) * 0.16); x.scale(1, 0.1);
      softDot(x, 0, 0, 8 + trnd() * 14, 'rgba(250,208,146,0.2)', 'rgba(250,200,130,0)');
      x.restore();
    }
    for (i = 0; i < 17; i++) { // bancos de nuvens médios, centro mais aberto
      var az = trnd() * 120 - 60;
      if (Math.abs(az) < 11) az += az < 0 ? -13 : 13;
      cumulus(x, az, -(13 + trnd() * 22), 12 + trnd() * 15, 4 + trnd() * 4, 15, 0.3);
    }

    // cordilheira em dois planos, encosta iluminada voltada para o sol
    [[0.3, 6.0, 9, 'rgba(178,130,84,0.85)', true], [-1.0, 4.6, 12, 'rgba(150,106,66,0.85)', false]]
      .forEach(function (L) {
        var a = ridge(L[2], 5, 0.52), n = a.length - 1, j;
        function px(q) { return -60 + 120 * q / n; }
        function py(q) { return -(L[0] + L[1] * a[q]); }
        x.beginPath(); x.moveTo(-60, 6);
        for (j = 0; j <= n; j++) x.lineTo(px(j), py(j));
        x.lineTo(60, 6); x.closePath();
        var mg = x.createLinearGradient(0, -(L[0] + L[1]), 0, 1);
        mg.addColorStop(0, L[3]); mg.addColorStop(1, 'rgba(214,170,114,0.92)');
        x.fillStyle = mg; x.fill();
        for (j = 0; j < n; j++) {
          var mid = px(j) + 60 / n, falls = a[j + 1] < a[j];
          if ((mid < 0) !== falls) continue;
          var dp = 0.5 + 1.4 * Math.max(a[j], a[j + 1]);
          x.beginPath();
          x.moveTo(px(j), py(j)); x.lineTo(px(j + 1), py(j + 1));
          x.lineTo(px(j + 1), py(j + 1) + dp); x.lineTo(px(j), py(j) + dp);
          x.closePath();
          x.fillStyle = 'rgba(255,212,146,0.24)'; x.fill();
        }
        if (L[4]) { // templos nos cumes
          var last = -99;
          for (j = 2; j < n - 1; j++) {
            if (a[j] > 0.45 && a[j] >= a[j - 1] && a[j] >= a[j + 1] && px(j) - last > 7) {
              paintTemple(x, px(j), py(j) + 0.12, 1.5 + trnd() * 0.7);
              last = px(j);
            }
          }
        }
      });

    // mar de nuvens em perspectiva: fileiras crescendo para baixo
    for (var r = 0; r < 9; r++) {
      var el = 0.9 - Math.pow(r / 8, 1.6) * 27, sz = 2.2 + r * 1.35;
      for (var cx = -62 + trnd() * 4; cx < 62; cx += sz * (1.3 + trnd() * 0.7)) {
        cumulus(x, cx, -el + (trnd() - 0.5) * sz * 0.3, sz * 2.3, sz * 0.95, 7, 0.5);
      }
    }
    var hz = x.createLinearGradient(0, -7, 0, 5);
    hz.addColorStop(0, 'rgba(208,164,108,0)');
    hz.addColorStop(0.6, 'rgba(208,164,108,0.4)');
    hz.addColorStop(1, 'rgba(208,164,108,0)');
    x.fillStyle = hz; x.fillRect(-60, -7, 120, 12);
    x.restore();
    noise(x, w, h, 3, 0.07);
  }

  // céu de fundo da tela (scene.background)
  function paintSky(x, w, h, top, mid, bot) {
    var gr = x.createLinearGradient(0, 0, 0, h), i;
    gr.addColorStop(0, top); gr.addColorStop(0.55, mid);
    gr.addColorStop(0.7, '#dcb077'); gr.addColorStop(1, bot);
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    softDot(x, w * 0.5, h * 0.42, w * 0.5, 'rgba(255,214,146,0.4)', 'rgba(255,200,124,0)');
    softDot(x, w * 0.5, h * 0.42, w * 0.09, 'rgba(255,238,204,0.7)', 'rgba(255,224,168,0)');
    for (i = 0; i < 12; i++) {
      cumulus(x, trnd() * w, h * (0.12 + trnd() * 0.4), w * (0.16 + trnd() * 0.2), h * 0.07, 14, 0.26);
    }
    for (i = 0; i < 34; i++) {
      var q = trnd();
      cumulus(x, trnd() * w, h * (0.72 + q * 0.3), w * (0.2 + q * 0.2), h * (0.07 + q * 0.07), 9, 0.4);
    }
  }

  /* ================= cenário ================= */
  function createOlimpoStage(THREE) {
    var root = new THREE.Group();
    root.name = 'Olimpo';
    root.userData.stage = OLIMPO_STAGE;
    tseed = 911; // texturas iguais em toda criação

    var PI = Math.PI, DS = THREE.DoubleSide, ADDB = THREE.AdditiveBlending;
    var HS = 0.62, HZ = -4;                   // salão: escala e recuo
    var CS = 0.53, CY0 = -0.82, CZ = -52;     // castelo: escala e posição
    var live = [];                            // raízes animadas (não mesclar/congelar)

    // disposição (coordenadas locais do salão), usada também na oclusão do piso
    var COLS = [5, 6, 7, 8, 9, 11, 12, 13, 14, 15];
    var ARCS = [5, 6, 7, 8, 11, 12, 13, 14];
    var WINS = [6, 8, 12, 14];
    var STATUE_X = 3.75, STATUE_Z = -10.3, TALL_X = 6.4, TALL_Z = -10;
    var PLANTERS = [[-10, 3.4, 2], [10, 3.4, 2], [-8.9, -7.2, 1.5], [8.9, -7.2, 1.5],
      [-12, -5, 1.4], [12, -5, 1.4]];
    var BRAZIERS = [[-13, -1.6], [13, -1.6], [-10.2, -9.7], [10.2, -9.7]];
    var ARCH_R = 1.15, ARCH_H = 4.0, GATE_R = 3.3, GATE_H = 6.6;

    /* ---------- auxiliares de geometria ---------- */
    function add(g, geo, m, x, y, z, ry) {
      var o = new THREE.Mesh(geo, m);
      o.position.set(x || 0, y || 0, z || 0);
      if (ry) o.rotation.y = ry;
      o.castShadow = false; o.receiveShadow = false;
      g.add(o);
      return o;
    }
    function box(w, h, d) { return new THREE.BoxGeometry(w, h, d); }
    function C(rt, rb, h, s, open) { return new THREE.CylinderGeometry(rt, rb, h, s || 12, 1, !!open); }
    function C8(rt, rb, h, open) { return new THREE.CylinderGeometry(rt, rb, h, 8, 1, !!open, PI / 8, TAU); }
    function sph(r, a, b) { return new THREE.SphereGeometry(r, a || 12, b || 9); }
    function tor(R, r, a, b, arc) { return new THREE.TorusGeometry(R, r, a || 6, b || 24, arc || TAU); }
    function lathe(pts, seg, start) {
      return new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }),
        seg || 24, start || 0);
    }
    function uvXform(geo, rx, ry, ox, oy) {
      var uv = geo.attributes.uv;
      if (uv) for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx + ox, uv.getY(i) * ry + oy);
      return geo;
    }
    // cada peça de mármore recebe um trecho diferente da textura
    function slab(geo) { return uvXform(geo, 0.45 + trnd() * 0.2, 0.45 + trnd() * 0.2, trnd(), trnd()); }
    var Y_AX = new THREE.Vector3(0, 1, 0), Z_AX = new THREE.Vector3(0, 0, 1);
    function limb(g, a, b, r0, r1, m, seg) {
      var va = new THREE.Vector3(a[0], a[1], a[2]), vb = new THREE.Vector3(b[0], b[1], b[2]);
      var d = vb.clone().sub(va), len = d.length();
      var o = add(g, C(r1, r0, len, seg || 10), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      o.quaternion.setFromUnitVectors(Y_AX, d.normalize());
      return o;
    }
    // moldura em arco com espessura (ombreiras + arquivolta)
    function archFrame(r, hs, b, depth, seg) {
      var s = new THREE.Shape();
      s.moveTo(-r - b, 0); s.lineTo(-r - b, hs);
      s.absarc(0, hs, r + b, PI, 0, true);
      s.lineTo(r + b, 0); s.lineTo(r, 0); s.lineTo(r, hs);
      s.absarc(0, hs, r, 0, PI, false);
      s.lineTo(-r, 0);
      return new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: seg || 12 });
    }
    function gable(w, h, d) { // frontão triangular
      var s = new THREE.Shape();
      s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0);
      var g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
      g.translate(0, 0, -d / 2);
      return g;
    }
    function shaft(rt, rb, h, s) { // fuste com êntase (leve barriga clássica)
      var g = new THREE.CylinderGeometry(rt, rb, h, s, 6), p = g.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var f = 1 + 0.035 * Math.sin(PI * (p.getY(i) / h + 0.5));
        p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f);
      }
      return g;
    }
    function crown(r, a, b) { // copa com relevo orgânico
      var geo = sph(r, a || 12, b || 9), p = geo.attributes.position;
      var f1 = 6 + trnd() * 5, f2 = trnd() * 6;
      for (var i = 0; i < p.count; i++) {
        var vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
        var q = 1 + 0.09 * Math.sin(vx / r * f1 + f2) * Math.cos(vz / r * f1) + 0.06 * Math.sin(vy / r * 7 + f2);
        p.setXYZ(i, vx * q, vy * q * 0.9, vz * q);
      }
      geo.computeVertexNormals();
      return geo;
    }
    // quads voltados para +Z numa geometria só: [x, y, z, w, h, u0, v0, u1, v1]
    function quads(list) {
      var n = list.length, p = new Float32Array(n * 12), u = new Float32Array(n * 8), ix = [];
      list.forEach(function (q, i) {
        var a = q[0] - q[3] / 2, b = q[0] + q[3] / 2, c = q[1] - q[4] / 2, d = q[1] + q[4] / 2;
        p.set([a, c, q[2], b, c, q[2], b, d, q[2], a, d, q[2]], i * 12);
        u.set([q[5], q[6], q[7], q[6], q[7], q[8], q[5], q[8]], i * 8);
        ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
      });
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
      g.setIndex(ix);
      return g;
    }
    function join(parts) { // junta geometrias não indexadas
      var total = 0, off = 0, hasC = !!parts[0].attributes.color;
      parts.forEach(function (g) { total += g.attributes.position.count; });
      var pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
      var col = hasC ? new Float32Array(total * 3) : null;
      parts.forEach(function (g) {
        pos.set(g.attributes.position.array, off * 3);
        nor.set(g.attributes.normal.array, off * 3);
        if (g.attributes.uv) uv.set(g.attributes.uv.array, off * 2);
        if (hasC) col.set(g.attributes.color.array, off * 3);
        off += g.attributes.position.count;
        g.dispose();
      });
      var m = new THREE.BufferGeometry();
      m.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      m.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      m.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      if (hasC) m.setAttribute('color', new THREE.BufferAttribute(col, 3));
      m.computeBoundingSphere();
      return m;
    }
    function flat(geo) { return geo.index ? geo.toNonIndexed() : geo.clone(); }
    function bakeColored(g) { // grupo de cores lisas -> geometria única com cor por vértice
      g.updateMatrixWorld(true);
      var parts = [];
      g.traverse(function (o) {
        if (!o.isMesh) return;
        var q = flat(o.geometry); q.applyMatrix4(o.matrixWorld);
        var n = q.attributes.position.count, c = new Float32Array(n * 3), k = o.material.color;
        for (var i = 0; i < n; i++) { c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; }
        q.setAttribute('color', new THREE.BufferAttribute(c, 3));
        parts.push(q);
      });
      return join(parts);
    }

    /* ---------- texturas ---------- */
    var glowTex = (function () {
      var c = mkCanvas(64, 64), x = c.getContext('2d');
      var g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,246,220,1)');
      g.addColorStop(0.25, 'rgba(255,214,140,0.6)');
      g.addColorStop(0.6, 'rgba(255,170,70,0.15)');
      g.addColorStop(1, 'rgba(255,150,50,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      return toTex(THREE, c);
    })();

    // ouro por matcap: reflexo quente de verdade sem mapa de ambiente
    var goldTex = (function () {
      var S = 256, c = mkCanvas(S, S), x = c.getContext('2d');
      x.fillStyle = '#4a2e0e'; x.fillRect(0, 0, S, S);
      var g = x.createRadialGradient(S * 0.6, S * 0.3, 0, S * 0.5, S * 0.48, S * 0.56);
      g.addColorStop(0, '#fbdc9c'); g.addColorStop(0.14, '#e9bb62');
      g.addColorStop(0.4, '#bb8630'); g.addColorStop(0.7, '#80541a'); g.addColorStop(1, '#46290c');
      x.fillStyle = g; x.fillRect(0, 0, S, S);
      var b = x.createLinearGradient(0, S * 0.5, 0, S * 0.72);
      b.addColorStop(0, 'rgba(60,34,8,0)'); b.addColorStop(0.45, 'rgba(60,34,8,0.42)'); b.addColorStop(1, 'rgba(60,34,8,0)');
      x.fillStyle = b; x.fillRect(0, S * 0.5, S, S * 0.22);
      softDot(x, S * 0.3, S * 0.84, S * 0.3, 'rgba(240,178,92,0.42)', 'rgba(240,170,80,0)');
      softDot(x, S * 0.1, S * 0.42, S * 0.2, 'rgba(255,206,130,0.32)', 'rgba(255,196,110,0)');
      return toTex(THREE, c, 1);
    })();

    var slabTex = (function () {
      var S = 512, c = mkCanvas(S, S), x = c.getContext('2d');
      x.fillStyle = '#e4d9c4'; x.fillRect(0, 0, S, S);
      noise(x, S, S, 8, 0.32); noise(x, S, S, 48, 0.26); noise(x, S, S, 160, 0.14);
      veins(x, 0, 0, S, S, 28, 0.8);
      return toTex(THREE, c);
    })();
    slabTex.wrapS = slabTex.wrapT = THREE.RepeatWrapping;

    var fluteTex = (function () {
      var w = 512, h = 256, c = mkCanvas(w, h), x = c.getContext('2d'), n = 20, fw = w / n;
      x.fillStyle = '#e9e0cd'; x.fillRect(0, 0, w, h);
      noise(x, w, h, 12, 0.3); noise(x, w, h, 64, 0.2);
      for (var i = 0; i < n; i++) {
        var g = x.createLinearGradient(i * fw, 0, (i + 1) * fw, 0);
        g.addColorStop(0, 'rgba(255,250,236,0.35)');
        g.addColorStop(0.1, 'rgba(84,64,42,0.46)');
        g.addColorStop(0.42, 'rgba(84,64,42,0.14)');
        g.addColorStop(0.75, 'rgba(255,248,230,0.16)');
        g.addColorStop(0.92, 'rgba(255,248,230,0.05)');
        g.addColorStop(1, 'rgba(84,64,42,0.3)');
        x.fillStyle = g; x.fillRect(i * fw, 0, fw + 0.5, h);
      }
      veins(x, 0, 0, w, h, 11, 0.6);
      var ao = x.createLinearGradient(0, 0, 0, h);
      ao.addColorStop(0, 'rgba(62,44,26,0.45)'); ao.addColorStop(0.1, 'rgba(62,44,26,0)');
      ao.addColorStop(0.86, 'rgba(62,44,26,0)'); ao.addColorStop(1, 'rgba(62,44,26,0.45)');
      x.fillStyle = ao; x.fillRect(0, 0, w, h);
      return toTex(THREE, c);
    })();

    // face dos patamares do castelo: pilastras, janelas em arco, cornija
    var facadeTex = (function () {
      var S = 512, c = mkCanvas(S, S), x = c.getContext('2d'), i;
      x.fillStyle = '#e4d6bb'; x.fillRect(0, 0, S, S);
      noise(x, S, S, 6, 0.22); noise(x, S, S, 60, 0.22);
      for (i = 1; i < 15; i++) {
        x.fillStyle = 'rgba(98,74,46,0.3)'; x.fillRect(0, i * S / 15, S, 1.6);
        x.fillStyle = 'rgba(255,248,230,0.25)'; x.fillRect(0, i * S / 15 + 1.6, S, 1.2);
      }
      veins(x, 0, 0, S, S, 14, 0.7);
      function arch(cx, yb, ys, r, fill) {
        x.beginPath(); x.moveTo(cx - r, yb); x.lineTo(cx - r, ys);
        x.arc(cx, ys, r, PI, TAU, false);
        x.lineTo(cx + r, yb); x.closePath(); x.fillStyle = fill; x.fill();
      }
      for (i = 0; i < 3; i++) {
        var wx = S * (0.22 + i * 0.28);
        arch(wx, S * 0.87, S * 0.58, S * 0.082, '#f0e4cb');
        arch(wx, S * 0.87, S * 0.58, S * 0.07, '#b2813a');
        var ig = x.createLinearGradient(0, S * 0.5, 0, S * 0.87);
        ig.addColorStop(0, '#4c3018'); ig.addColorStop(1, '#94602a');
        arch(wx, S * 0.87, S * 0.585, S * 0.056, ig);
        x.fillStyle = 'rgba(178,129,58,0.9)'; x.fillRect(wx - 2, S * 0.53, 4, S * 0.34);
      }
      for (i = 0; i < 4; i++) {
        var px = S * (0.08 + i * 0.28) - S * 0.03, pw = S * 0.06;
        var pg = x.createLinearGradient(px, 0, px + pw, 0);
        pg.addColorStop(0, '#fbf0d8'); pg.addColorStop(0.6, '#e6d8bc'); pg.addColorStop(1, '#a88c62');
        x.fillStyle = pg; x.fillRect(px, S * 0.46, pw, S * 0.44);
        x.fillStyle = '#bd8c40';
        x.fillRect(px - 5, S * 0.45, pw + 10, S * 0.02); x.fillRect(px - 5, S * 0.89, pw + 10, S * 0.02);
      }
      x.fillStyle = 'rgba(90,64,36,0.35)'; x.fillRect(0, S * 0.92, S, S * 0.08);
      x.fillStyle = '#c1924a'; x.fillRect(0, S * 0.225, S, S * 0.022);
      x.fillStyle = 'rgba(74,50,26,0.35)'; x.fillRect(0, S * 0.247, S, S * 0.014);
      [[0, 0.1, 0.5, 0], [1, 0.72, 0, 0.36]].forEach(function (q) {
        var a = x.createLinearGradient(0, S * Math.min(q[0], q[1]), 0, S * Math.max(q[0], q[1]));
        a.addColorStop(0, 'rgba(66,44,24,' + q[2] + ')'); a.addColorStop(1, 'rgba(66,44,24,' + q[3] + ')');
        x.fillStyle = a; x.fillRect(0, S * Math.min(q[0], q[1]), S, S * Math.abs(q[0] - q[1]));
      });
      return toTex(THREE, c);
    })();
    facadeTex.wrapS = THREE.RepeatWrapping;

    // meandro grego contínuo, com relevo e filetes
    var meanderTex = (function () {
      var c = mkCanvas(128, 128), x = c.getContext('2d');
      function key(dx, dy, col, lw) {
        x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'butt'; x.lineJoin = 'miter';
        x.beginPath(); x.moveTo(-4, 104 + dy); x.lineTo(132, 104 + dy); x.stroke();
        x.beginPath();
        x.moveTo(16 + dx, 108 + dy); x.lineTo(16 + dx, 28 + dy); x.lineTo(104 + dx, 28 + dy);
        x.lineTo(104 + dx, 82 + dy); x.lineTo(44 + dx, 82 + dy); x.lineTo(44 + dx, 53 + dy); x.lineTo(80 + dx, 53 + dy);
        x.stroke();
      }
      key(2, 3, '#5a3a12', 12);
      key(0, 0, '#c99538', 11);
      key(-1.5, -2, '#efc978', 3);
      [[2, 9], [117, 9]].forEach(function (r) {
        x.fillStyle = '#c99538'; x.fillRect(0, r[0], 128, r[1]);
        x.fillStyle = '#efc978'; x.fillRect(0, r[0], 128, 2.5);
      });
      return toTex(THREE, c);
    })();
    meanderTex.wrapS = THREE.RepeatWrapping;

    // runas gregas: um atlas, um material
    var GR = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
    var runeTex = (function () {
      var c = mkCanvas(1024, 512), x = c.getContext('2d');
      x.font = 'bold 92px Georgia,serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      for (var i = 0; i < 24; i++) {
        var cx = (i % 8) * 128 + 64, cy = ((i / 8) | 0) * 128 + 70;
        x.shadowColor = '#ffc850'; x.shadowBlur = 14;
        x.fillStyle = '#ffdf92'; x.fillText(GR[i], cx, cy);
        x.shadowBlur = 0;
        x.fillStyle = 'rgba(255,246,216,0.55)'; x.fillText(GR[i], cx - 1, cy - 1.5);
      }
      return toTex(THREE, c);
    })();

    // estandartes: cinco panos num atlas, cada um com sua letra
    var BANNERS = [6, 8, 10, 12, 14];
    var bannerTex = (function () {
      var w = 176, h = 512, c = mkCanvas(w * 5, h), x = c.getContext('2d');
      BANNERS.forEach(function (letter, b) {
        x.save(); x.translate(b * w, 0);
        x.beginPath();
        x.moveTo(3, 0); x.lineTo(w - 3, 0); x.lineTo(w - 3, h * 0.88); x.lineTo(w / 2, h * 0.985); x.lineTo(3, h * 0.88);
        x.closePath(); x.clip();
        var gr = x.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#5d3a10'); gr.addColorStop(0.45, '#855718'); gr.addColorStop(1, '#51310c');
        x.fillStyle = gr; x.fillRect(0, 0, w, h);
        for (var t = 0; t < h; t += 3) { x.fillStyle = 'rgba(255,220,150,' + (0.02 + trnd() * 0.03).toFixed(3) + ')'; x.fillRect(0, t, w, 1); }
        for (var i = 0; i < w; i += 2) { // dobras
          var f = Math.sin(i / w * PI * 5 + 0.4);
          x.fillStyle = f > 0 ? 'rgba(255,222,160,' + (f * 0.13).toFixed(3) + ')' : 'rgba(26,13,3,' + (-f * 0.3).toFixed(3) + ')';
          x.fillRect(i, 0, 2, h);
        }
        x.strokeStyle = '#d3a64c'; x.lineWidth = 7;
        x.beginPath();
        x.moveTo(14, 8); x.lineTo(14, h * 0.862); x.lineTo(w / 2, h * 0.958); x.lineTo(w - 14, h * 0.862); x.lineTo(w - 14, 8);
        x.stroke();
        x.strokeStyle = 'rgba(240,204,126,0.75)'; x.lineWidth = 2; x.strokeRect(25, 18, w - 50, h * 0.8);
        var cx = w / 2, cy = h * 0.31, R = 57;
        [-1, 1].forEach(function (s) { // coroa de louros
          for (var k = 0; k < 11; k++) {
            var a = PI / 2 + s * (0.28 + k * 0.245);
            [-1, 1].forEach(function (d) {
              x.save();
              x.translate(cx + Math.cos(a) * (R + d * 4), cy + Math.sin(a) * (R + d * 4));
              x.rotate(a + s * (PI / 2) + d * s * 0.5);
              x.fillStyle = d > 0 ? '#e2ba66' : '#b9872f';
              x.beginPath(); x.ellipse(0, 0, 10, 3.8, 0, 0, TAU); x.fill();
              x.restore();
            });
          }
        });
        // placa com a letra
        x.fillStyle = '#eadfc6'; x.fillRect(cx - 32, cy - 32, 64, 64);
        x.strokeStyle = '#c9972e'; x.lineWidth = 5; x.strokeRect(cx - 32, cy - 32, 64, 64);
        x.font = 'bold 52px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillStyle = '#8f6416'; x.fillText(GR[letter], cx, cy + 3);
        x.fillStyle = 'rgba(218,172,82,0.9)';
        for (var m = 0; m < 6; m++) { x.fillRect(34 + m * 19, h * 0.75, 12, 4); x.fillRect(34 + m * 19, h * 0.75, 4, 14); }
        x.fillRect(34, h * 0.75 + 18, w - 68, 3);
        x.restore();
      });
      return toTex(THREE, c);
    })();

    // parede: blocos em fiadas, com os vãos recortados de verdade
    var wallTex = (function () {
      var w = 2048, h = 512, c = mkCanvas(w, h), x = c.getContext('2d');
      var pu = w / (17 * PI), pv = h / 14;
      function Y(v) { return h - v * pv; }
      x.fillStyle = '#e5dac4'; x.fillRect(0, 0, w, h);
      noise(x, w, h, 6, 0.24); noise(x, w, h, 44, 0.3); noise(x, w, h, 170, 0.18);
      [[0, 0.9], [0.9, 2.0], [2.0, 3.15], [3.15, 4.3], [4.3, 5.55], [6.45, 7.65],
        [8.3, 9.6], [9.6, 10.9], [10.9, 12.15], [13.05, 14]].forEach(function (cr, ci) {
        var px = -trnd() * 90, y0 = Y(cr[1]), y1 = Y(cr[0]);
        while (px < w) {
          var bw = (1.9 + trnd() * 1.5) * pu * (ci === 0 ? 1.5 : 1);
          x.save();
          x.beginPath(); x.rect(px, y0, bw, y1 - y0); x.clip();
          x.fillStyle = trnd() < 0.5 ? 'rgba(255,248,230,' + (trnd() * 0.18).toFixed(3) + ')' : 'rgba(112,82,48,' + (trnd() * 0.15).toFixed(3) + ')';
          x.fillRect(px, y0, bw, y1 - y0);
          if (trnd() < 0.7) { // veio próprio de cada bloco
            vein(x, px + trnd() * bw, y0 + trnd() * (y1 - y0), 60 + trnd() * 110, trnd() * TAU, 0.8 + trnd(),
              trnd() < 0.3 ? '184,142,74' : '122,106,86', 0.26);
          }
          x.restore();
          x.fillStyle = 'rgba(82,60,36,0.5)'; x.fillRect(px, y0, 1.8, y1 - y0);
          x.fillStyle = 'rgba(255,249,234,0.3)'; x.fillRect(px + 1.8, y0, 1.4, y1 - y0);
          px += bw;
        }
        x.fillStyle = 'rgba(76,55,32,0.58)'; x.fillRect(0, y0, w, 2);
        x.fillStyle = 'rgba(255,249,234,0.32)'; x.fillRect(0, y0 + 2, w, 1.4);
      });
      for (var s = 0; s < 46; s++) { // escorrido leve
        var sx = trnd() * w, sy = Y([5.55, 12.15, 7.65][s % 3]), sl = (0.6 + trnd() * 1.8) * pv;
        var sg = x.createLinearGradient(0, sy, 0, sy + sl);
        sg.addColorStop(0, 'rgba(124,94,58,0.16)'); sg.addColorStop(1, 'rgba(124,94,58,0)');
        x.fillStyle = sg; x.fillRect(sx, sy, 2 + trnd() * 6, sl);
      }
      function shade(v0, v1, a0, a1) {
        var g = x.createLinearGradient(0, Y(v0), 0, Y(v1));
        g.addColorStop(0, 'rgba(56,38,20,' + a0 + ')'); g.addColorStop(1, 'rgba(56,38,20,' + a1 + ')');
        x.fillStyle = g; x.fillRect(0, Y(v1), w, Y(v0) - Y(v1));
      }
      shade(0, 1.9, 0.5, 0); shade(4.6, 5.55, 0, 0.22); shade(6.9, 7.9, 0, 0.36);
      shade(11.4, 12.15, 0, 0.2); shade(12.9, 13.8, 0, 0.3);
      COLS.forEach(function (k) { // sombra suave atrás de cada coluna
        var ax = ((k / 20 * TAU) - PI / 2) / PI * w;
        var g = x.createLinearGradient(ax - 60, 0, ax + 60, 0);
        g.addColorStop(0, 'rgba(56,38,20,0)'); g.addColorStop(0.5, 'rgba(56,38,20,0.26)'); g.addColorStop(1, 'rgba(56,38,20,0)');
        x.fillStyle = g; x.fillRect(ax - 60, Y(8), 120, Y(0) - Y(8));
      });
      // luz do amanhecer rebatida ao redor dos vãos
      ARCS.forEach(function (k) {
        softDot(x, ((k + 0.5) / 20 * TAU - PI / 2) / PI * w, Y(3.4), 118, 'rgba(255,212,146,0.24)', 'rgba(255,204,130,0)', 'screen');
      });
      softDot(x, w / 2, Y(6.5), 260, 'rgba(255,212,146,0.26)', 'rgba(255,204,130,0)', 'screen');
      function hole(ang, yb, r, hs) {
        x.save();
        x.globalCompositeOperation = 'destination-out';
        x.translate((ang - PI / 2) / PI * w, h); x.scale(pu, -pv);
        x.fillStyle = '#000';
        x.fillRect(-r, yb, r * 2, hs);
        x.beginPath(); x.arc(0, yb + hs, r, 0, TAU); x.fill();
        x.restore();
      }
      ARCS.forEach(function (k) { hole((k + 0.5) / 20 * TAU, 0, ARCH_R + 0.08, ARCH_H); });
      WINS.forEach(function (k) { hole(k / 20 * TAU, 10, 0.51, 1.5); });
      hole(PI, 0, GATE_R + 0.16, GATE_H);
      return toTex(THREE, c);
    })();

    // piso: textura única, laje por laje
    var floorTex = (function () {
      var S = QUALITY.floor, f = S / 1024, c = mkCanvas(S, S), x = c.getContext('2d');
      var k = S / 34, cx = S / 2, cy = S / 2, i;
      function P(lx, lz) { return [cx + lx * k, cy + lz * k]; }
      function wedge(r0, r1, a0, a1) {
        x.beginPath();
        x.arc(cx, cy, r1 * k, a0, a1, false);
        x.arc(cx, cy, r0 * k, a1, a0, true);
        x.closePath();
      }
      function course(r0, r1, n, off, tones, vn) {
        for (var q = 0; q < n; q++) {
          var a0 = (q + off) / n * TAU, a1 = (q + 1 + off) / n * TAU;
          x.save();
          wedge(r0, r1, a0, a1); x.clip();
          x.fillStyle = tones[q % tones.length]; x.fill();
          x.fillStyle = trnd() < 0.5 ? 'rgba(255,247,228,' + (trnd() * 0.22).toFixed(3) + ')' : 'rgba(112,82,46,' + (trnd() * 0.15).toFixed(3) + ')';
          x.fill();
          for (var v = 0; v < vn; v++) {
            var am = a0 + (a1 - a0) * trnd(), rm = (r0 + (r1 - r0) * trnd()) * k, gold = trnd() < 0.3;
            vein(x, cx + Math.cos(am) * rm, cy + Math.sin(am) * rm, (r1 - r0) * k * (0.7 + trnd() * 0.9),
              trnd() * TAU, (0.6 + trnd() * 0.9) * f, gold ? '186,140,66' : '120,104,82', gold ? 0.4 : 0.3);
          }
          x.restore();
          wedge(r0, r1, a0, a1);
          x.strokeStyle = 'rgba(84,62,36,0.42)'; x.lineWidth = 1.1 * f; x.stroke();
        }
        x.strokeStyle = 'rgba(255,248,230,0.3)'; x.lineWidth = 0.8 * f;
        x.beginPath(); x.arc(cx, cy, r0 * k + 1.2 * f, 0, TAU); x.stroke();
      }
      x.fillStyle = '#d9caae'; x.fillRect(0, 0, S, S);
      var cream = ['#e6dac3', '#dfd1b6', '#e9dec9'], sand = ['#c4a87c', '#cbb18a'];
      course(1.4, 3.4, 16, 0, ['#e8ddc8', '#c2a273'], 2);
      course(3.4, 5.6, 32, 0, ['#c9ad80', '#e6dac3'], 1);
      course(5.95, 7.5, 24, 0, cream, 2);
      course(7.5, 9.1, 28, 0.3, cream, 2);
      course(9.1, 10.5, 24, 0.5, ['#a88a59', '#9f8150'], 1); // faixa das runas
      course(10.5, 12.05, 40, 0, cream, 1);
      course(12.05, 13.6, 44, 0.5, cream, 1);
      course(14, 15.5, 48, 0, sand, 1);
      course(15.5, 17, 52, 0.5, sand, 1);
      noise(x, S, S, 5 * f, 0.2); noise(x, S, S, 36 * f, 0.24); noise(x, S, S, 170 * f, 0.16);

      // estrela solar dourada incrustada
      var sg = x.createRadialGradient(cx, cy, 0, cx, cy, 1.4 * k);
      sg.addColorStop(0, '#e3bb6c'); sg.addColorStop(0.6, '#c3933f'); sg.addColorStop(1, '#a27330');
      x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, 1.4 * k, 0, TAU); x.fill();
      x.save(); x.translate(cx, cy); x.scale(k, k);
      for (i = 0; i < 16; i++) {
        var L = i % 2 ? 2.35 : 3.25;
        x.save(); x.rotate(i / 16 * TAU);
        x.fillStyle = 'rgba(188,138,54,0.88)';
        x.beginPath(); x.moveTo(0, -L); x.lineTo(0.17, -1.34); x.lineTo(0, -1.34); x.closePath(); x.fill();
        x.fillStyle = 'rgba(234,196,118,0.88)';
        x.beginPath(); x.moveTo(0, -L); x.lineTo(-0.17, -1.34); x.lineTo(0, -1.34); x.closePath(); x.fill();
        x.fillStyle = i % 2 ? 'rgba(246,218,152,0.75)' : 'rgba(118,78,26,0.6)';
        x.beginPath(); x.moveTo(0, -1.28); x.lineTo(0.15, -0.5); x.lineTo(-0.15, -0.5); x.closePath(); x.fill();
        x.restore();
      }
      x.strokeStyle = 'rgba(92,60,20,0.7)'; x.lineWidth = 0.035;
      [0.44, 1.38].forEach(function (r) { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); });
      x.restore();
      x.strokeStyle = 'rgba(198,148,62,0.85)'; x.lineWidth = 0.07 * k; // filetes da faixa das runas
      [9.13, 10.47].forEach(function (r) { x.beginPath(); x.arc(cx, cy, r * k, 0, TAU); x.stroke(); });

      // desgaste leve na área da luta
      for (i = 0; i < 300; i++) {
        var p = P((trnd() - 0.5) * 13, 6.45 + (trnd() - 0.5) * 3.4), an = trnd() * TAU, ln = (4 + trnd() * 17) * f;
        x.strokeStyle = trnd() < 0.5 ? 'rgba(255,252,240,0.08)' : 'rgba(88,66,40,0.08)';
        x.lineWidth = 0.7 * f;
        x.beginPath(); x.moveTo(p[0], p[1]);
        x.lineTo(p[0] + Math.cos(an) * ln, p[1] + Math.sin(an) * ln); x.stroke();
      }
      function oval(lx, lz, rx, rz, c0, c1, mode) {
        var q = P(lx, lz);
        x.save(); x.translate(q[0], q[1]); x.scale(1, rz / rx);
        softDot(x, 0, 0, rx * k, c0, c1, mode);
        x.restore();
      }
      // faixa da luta um tom abaixo: separa os lutadores do mármore claro
      oval(0, 6.3, 9, 3.0, 'rgba(120,90,54,0.2)', 'rgba(120,90,54,0)');

      // oclusão de contato
      function ao(lx, lz, r, a) { oval(lx, lz, r, r, 'rgba(46,30,14,' + a + ')', 'rgba(46,30,14,0)'); }
      COLS.forEach(function (q) { var a = q / 20 * TAU; ao(Math.sin(a) * 15, Math.cos(a) * 15, 1.8, 0.62); });
      [-1, 1].forEach(function (s) {
        ao(s * TALL_X, TALL_Z, 2.5, 0.6); ao(s * STATUE_X, STATUE_Z, 2.2, 0.6);
      });
      ao(0, -6.5, 4.5, 0.5);
      PLANTERS.forEach(function (q) { ao(q[0], q[1], 1.6, 0.55); });
      BRAZIERS.forEach(function (q) { ao(q[0], q[1], 1.4, 0.5); });
      oval(0, -11.7, 5, 1.4, 'rgba(46,30,14,0.5)', 'rgba(46,30,14,0)');
      var eg = x.createRadialGradient(cx, cy, 14.6 * k, cx, cy, 17 * k);
      eg.addColorStop(0, 'rgba(46,30,14,0)'); eg.addColorStop(1, 'rgba(46,30,14,0.55)');
      x.fillStyle = eg; x.fillRect(0, 0, S, S);

      // luz: arcos, pórtico, braseiros e poça quente no centro
      ARCS.forEach(function (q) {
        var a = (q + 0.5) / 20 * TAU, lp = P(Math.sin(a) * 13.6, Math.cos(a) * 13.6);
        x.save(); x.translate(lp[0], lp[1]); x.rotate(-a); x.scale(0.42, 1);
        softDot(x, 0, 0, 3.6 * k, 'rgba(255,214,150,0.34)', 'rgba(255,206,136,0)', 'screen');
        x.restore();
      });
      oval(0, -8, 3.4, 9, 'rgba(255,214,150,0.28)', 'rgba(255,206,136,0)', 'screen');
      BRAZIERS.forEach(function (q) { oval(q[0], q[1], 2.8, 2.8, 'rgba(255,150,64,0.24)', 'rgba(255,140,50,0)', 'screen'); });
      oval(0, 2.4, 8, 6.5, 'rgba(255,220,164,0.15)', 'rgba(255,212,146,0)', 'screen');
      return toTex(THREE, c, 8);
    })();

    var leafTex = (function () {
      var w = 256, h = 128, c = mkCanvas(w, h), x = c.getContext('2d');
      x.fillStyle = '#7a5a1c'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 950; i++) {
        var v = trnd();
        x.fillStyle = v < 0.35 ? 'rgba(62,42,12,0.6)' : (v < 0.8 ? 'rgba(192,150,62,0.65)' : 'rgba(236,200,112,0.75)');
        x.save(); x.translate(trnd() * w, trnd() * h); x.rotate(trnd() * TAU);
        x.beginPath(); x.ellipse(0, 0, 4, 1.6, 0, 0, TAU); x.fill();
        x.restore();
      }
      return toTex(THREE, c);
    })();
    var leafCardTex = (function () { // ramo de folhas recortado (silhueta da copa)
      var S = 128, c = mkCanvas(S, S), x = c.getContext('2d');
      for (var i = 0; i < 40; i++) {
        var a = trnd() * TAU, r = 6 + trnd() * 42;
        x.save(); x.translate(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); x.rotate(a + (trnd() - 0.5));
        x.fillStyle = ['#8a6420', '#b98c36', '#d9ae56', '#efcc80'][(trnd() * 4) | 0];
        x.beginPath(); x.ellipse(0, 0, 12, 4.4, 0, 0, TAU); x.fill();
        x.fillStyle = 'rgba(84,56,14,0.5)'; x.fillRect(-10, -0.6, 20, 1.2);
        x.restore();
      }
      return toTex(THREE, c);
    })();

    var cloudTex = (function () { // atlas com quatro nuvens
      var c = mkCanvas(1024, 512), x = c.getContext('2d');
      for (var i = 0; i < 4; i++) {
        var t = mkCanvas(512, 256), q = t.getContext('2d');
        cumulus(q, 256, 186, 400, 190, 42, 0.5);
        q.globalCompositeOperation = 'destination-in';
        q.translate(256, 128); q.scale(1, 0.5);
        var g = q.createRadialGradient(0, 0, 0, 0, 0, 252);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.62, 'rgba(0,0,0,0.95)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        q.fillStyle = g; q.fillRect(-256, -256, 512, 512);
        x.drawImage(t, (i % 2) * 512, (i >> 1) * 256);
      }
      return toTex(THREE, c);
    })();
    var seaTex = (function () {
      var S = 512, c = mkCanvas(S, S), x = c.getContext('2d');
      x.fillStyle = '#b98a57'; x.fillRect(0, 0, S, S);
      for (var i = 0; i < 90; i++) cumulus(x, trnd() * S, trnd() * S, 90 + trnd() * 90, 56 + trnd() * 40, 8, 0.4);
      return toTex(THREE, c);
    })();
    seaTex.wrapS = seaTex.wrapT = THREE.MirroredRepeatWrapping;
    seaTex.repeat.set(4, 4);

    var domeTex = (function () {
      var c = mkCanvas(QUALITY.sky, QUALITY.sky / 2);
      paintDome(c.getContext('2d'), c.width, c.height);
      return toTex(THREE, c);
    })();
    domeTex.wrapS = THREE.MirroredRepeatWrapping;

    var rayTex = (function () {
      var c = mkCanvas(64, 256), x = c.getContext('2d');
      var gh = x.createLinearGradient(0, 0, 64, 0);
      gh.addColorStop(0, 'rgba(255,255,255,0)'); gh.addColorStop(0.5, 'rgba(255,255,255,1)'); gh.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gh; x.fillRect(0, 0, 64, 256);
      x.globalCompositeOperation = 'destination-in';
      var gv = x.createLinearGradient(0, 0, 0, 256);
      gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(0.35, 'rgba(0,0,0,1)'); gv.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gv; x.fillRect(0, 0, 64, 256);
      return toTex(THREE, c);
    })();
    var flameTex = (function () {
      var c = mkCanvas(64, 128), x = c.getContext('2d');
      function drop(s, fill, blur) {
        x.save(); x.translate(32, 118); x.scale(s, s);
        x.beginPath(); x.moveTo(0, -108);
        x.bezierCurveTo(4, -74, 25, -46, 21, -18);
        x.bezierCurveTo(18, 4, -18, 4, -21, -18);
        x.bezierCurveTo(-25, -46, -5, -66, 0, -108);
        x.closePath();
        x.shadowColor = 'rgba(240,120,30,0.8)'; x.shadowBlur = blur;
        x.fillStyle = fill; x.fill(); x.restore();
      }
      var g = x.createLinearGradient(0, -108, 0, 0);
      g.addColorStop(0, 'rgba(206,78,18,0.1)'); g.addColorStop(0.4, 'rgba(228,108,30,0.8)');
      g.addColorStop(0.8, 'rgba(250,162,60,0.95)'); g.addColorStop(1, 'rgba(255,186,88,0.6)');
      drop(1, g, 9);
      drop(0.68, 'rgba(255,190,88,0.75)', 5);
      drop(0.42, 'rgba(255,234,176,0.95)', 4);
      return toTex(THREE, c);
    })();

    /* ---------- materiais compartilhados ---------- */
    function STD(o) { return new THREE.MeshStandardMaterial(o); }
    function BAS(o) { return new THREE.MeshBasicMaterial(o); }
    var SLAB = STD({ map: slabTex, color: 0xf0e7d8, roughness: 0.42 });
    var WC = STD({ map: fluteTex, color: 0xf2eadb, roughness: 0.48 });
    var WD = STD({ map: wallTex, color: 0xeae0cf, roughness: 0.62, side: DS, alphaTest: 0.5 });
    var CW = STD({ map: slabTex, color: 0xe9dcc4, roughness: 0.65, flatShading: true });
    var FAC = STD({ map: facadeTex, color: 0xf0e6d2, roughness: 0.65, flatShading: true });
    var GS = new THREE.MeshMatcapMaterial({ matcap: goldTex, color: 0xf4e6cc });
    var GF = new THREE.MeshMatcapMaterial({ matcap: goldTex, color: 0xf4e6cc, flatShading: true });
    var BRZ = STD({ color: 0x4f361c, roughness: 0.7 });
    var LEAF = STD({ map: leafTex, color: 0xffffff, roughness: 0.7, emissive: 0x140c00 });
    var LCARD = STD({ map: leafCardTex, color: 0xffffff, roughness: 0.7, emissive: 0x140c00, side: DS, alphaTest: 0.5 });
    var MEAN = BAS({ map: meanderTex, color: 0xcdbb98, side: DS, alphaTest: 0.4 });
    var COAL = BAS({ color: 0xd06a26 });
    var RUNE = BAS({
      map: runeTex, color: 0xd6c298, transparent: true, side: DS, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
    });
    RUNE.userData.order = -12; // transparente, mas pode ser mesclado

    function plate(g, i, s, x, y, z, ry) {
      var n = i % 24;
      return add(g, uvXform(new THREE.PlaneGeometry(s, s), 1 / 8, 1 / 4, (n % 8) / 8, 1 - (((n / 8) | 0) + 1) / 4),
        RUNE, x, y, z, ry);
    }
    // medalhão de bronze e ouro com letra, voltado para ry
    function medallion(g, i, s, x, y, z, ry) {
      add(g, new THREE.CircleGeometry(s * 0.62, 28), BRZ, x, y, z, ry);
      add(g, tor(s * 0.64, s * 0.08, 7, 30), GS, x, y, z, ry);
      plate(g, i, s, x + Math.sin(ry) * 0.05, y, z + Math.cos(ry) * 0.05, ry);
    }
    function meander(g, rt, rb, h, y, seg, t0, tl, rep) {
      return add(g, uvXform(new THREE.CylinderGeometry(rt, rb, h, seg, 1, true, t0, tl), rep, 1, 0, 0), MEAN, 0, y, 0);
    }

    /* ================= céu e mar de nuvens ================= */
    var domeGeo = new THREE.SphereGeometry(74, 48, 24, PI / 2, TAU, PI * 0.12, PI * 0.54);
    (function () { // 120 graus de pintura no fundo, espelhados sem emenda atrás da câmera
      var uv = domeGeo.attributes.uv;
      for (var i = 0; i < uv.count; i++) uv.setX(i, 2 - 3 * uv.getX(i));
    })();
    var dome = add(root, domeGeo, BAS({ map: domeTex, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
    dome.renderOrder = 5; // opaco, desenhado por último: só preenche o que sobrou da tela
    dome.frustumCulled = false;
    add(root, new THREE.CircleGeometry(72, 48), BAS({ map: seaTex, toneMapped: false }), 0, -3.9, 0).rotation.x = -PI / 2;

    var cloudMat = BAS({ map: cloudTex, color: 0xf6e6cc, transparent: true, depthWrite: false, toneMapped: false });
    var layers = [];
    // [z, quantidade, meia largura, y, largura, altura, vão central]
    [[-64, 9, 36, 0.6, 17, 7, 0], [-45, 8, 34, -2.0, 13, 5.4, 0], [-33, 9, 40, -2.2, 14, 5.8, 0],
      [-22, 9, 38, -2.3, 12, 5, 0], [-9, 6, 34, -3.0, 12, 5, 15]].forEach(function (L, li) {
      var list = [];
      for (var i = 0; i < L[1]; i++) {
        var u = (i + 0.5) / L[1] * 2 - 1, xx;
        if (L[6]) xx = (u < 0 ? -1 : 1) * (L[6] + 6 + Math.abs(u) * (L[2] - L[6] - 6));
        else xx = u * L[2] + (trnd() - 0.5) * 4;
        var s = 0.8 + trnd() * 0.5, v = (trnd() * 4) | 0, u0 = (v % 2) / 2, v0 = 1 - ((v >> 1) + 1) / 2;
        var fl2 = trnd() < 0.5;
        list.push([xx, L[3] + (trnd() - 0.5) * 0.8, (trnd() - 0.5) * 3, L[4] * s, L[5] * s,
          fl2 ? u0 + 0.5 : u0, v0, fl2 ? u0 : u0 + 0.5, v0 + 0.5]);
      }
      list.sort(function (p, q) { return p[2] - q[2]; });
      var o = add(root, quads(list), cloudMat, 0, 0, L[0]);
      o.renderOrder = -40 + li;
      o.userData = { p: li * 1.7, a: 1.4 + li * 0.35 };
      layers.push(o); live.push(o);
    });

    /* ================= castelo do Olimpo ================= */
    var A = new THREE.Group();
    A.position.set(0, CY0, CZ);
    A.scale.setScalar(CS);
    root.add(A);

    add(A, slab(C8(9.6, 10.2, 2.6)), CW, 0, 1.3, 0);
    add(A, C8(9.75, 9.75, 0.22), GF, 0, 2.52, 0);
    add(A, slab(C8(10.2, 6, 7, true)), CW, 0, -3.5, 0);
    var ty = 2.6;
    [[8, 6.9, 5], [5.6, 4.9, 5], [3.9, 3.3, 4.5], [2.5, 2.0, 4]].forEach(function (t, ti) {
      function rad(f) { return t[0] + (t[1] - t[0]) * f; }
      var k, a;
      add(A, uvXform(C8(t[1], t[0], t[2], true), 8, 1, 0, 0), FAC, 0, ty + t[2] / 2, 0);
      add(A, C8(t[0] + 0.16, t[0] + 0.2, 0.3), GF, 0, ty + 0.15, 0);
      add(A, slab(C8(t[1] + 0.34, t[1] + 0.14, 0.34)), CW, 0, ty + t[2] - 0.1, 0);
      add(A, C8(t[1] + 0.4, t[1] + 0.4, 0.18), GF, 0, ty + t[2] + 0.12, 0);
      if (ti < 2) meander(A, rad(0.95) + 0.06, rad(0.79) + 0.06, t[2] * 0.16, ty + t[2] * 0.87, 8, PI / 8, TAU, ti ? 40 : 56);
      if (ti < 3) {
        for (k = 0; k < 8; k++) { // letras no painel liso de cada face
          a = k * PI / 4;
          var rr = rad(0.66) * 0.924 + 0.1;
          plate(A, k + ti * 8, [1.0, 0.85, 0.7][ti], Math.sin(a) * rr, ty + t[2] * 0.66, Math.cos(a) * rr, a);
        }
        for (k = 0; k < 8; k++) { // pináculos nas quinas do terraço
          a = k * PI / 4 + PI / 8;
          var rp = t[1] - 0.05;
          add(A, slab(box(0.42, 0.7, 0.42)), CW, Math.sin(a) * rp, ty + t[2] + 0.5, Math.cos(a) * rp, a);
          add(A, C(0, 0.24, 1.7 - ti * 0.3, 6), GF, Math.sin(a) * rp, ty + t[2] + 1.65 - ti * 0.15, Math.cos(a) * rp);
        }
      }
      if (ti === 1 || ti === 2) { // peristilo
        var n = ti === 1 ? 20 : 16, ph = 2.5;
        for (k = 0; k < n; k++) {
          a = (k + 0.5) / n * TAU;
          add(A, C(0.1, 0.13, ph, 7), CW, Math.sin(a) * (t[0] + 0.34), ty + ph / 2 + 0.2, Math.cos(a) * (t[0] + 0.34));
        }
        add(A, slab(C(t[0] + 0.56, t[0] + 0.56, 0.24, 28)), CW, 0, ty + ph + 0.3, 0);
        add(A, C(t[0] + 0.62, t[0] + 0.62, 0.1, 28), GF, 0, ty + ph + 0.47, 0);
      }
      ty += t[2];
    });
    // agulha central e pináculos menores
    add(A, C8(2.25, 2.35, 0.5), GF, 0, ty + 0.35, 0);
    add(A, lathe([[1.55, 0], [1.2, 0.6], [0.95, 1.5], [0.62, 2.9], [0.34, 4.7], [0.12, 6.6], [0.001, 7.2]], 8), GF, 0, ty + 0.5, 0);
    add(A, tor(0.98, 0.09, 6, 16), GF, 0, ty + 2.0, 0).rotation.x = PI / 2;
    var ci, ca2;
    for (ci = 0; ci < 6; ci++) {
      ca2 = ci / 6 * TAU;
      add(A, slab(C(0.26, 0.3, 1.3, 8)), CW, Math.sin(ca2) * 1.85, ty + 1.1, Math.cos(ca2) * 1.85);
      add(A, C(0, 0.36, 2.6, 8), GF, Math.sin(ca2) * 1.85, ty + 3.05, Math.cos(ca2) * 1.85);
    }
    // torreões do embasamento
    [1, 3, 5, 7].forEach(function (q) {
      var a = q * PI / 4, tx = Math.sin(a) * 8.3, tz = Math.cos(a) * 8.3;
      add(A, slab(C(0.72, 0.88, 6.6, 12)), CW, tx, 5.9, tz);
      [3.0, 6.2, 9.1].forEach(function (yy) { add(A, C(0.9, 0.9, 0.18, 12), GF, tx, yy, tz); });
      add(A, slab(C(0.98, 0.76, 0.5, 12)), CW, tx, 9.4, tz);
      add(A, lathe([[1.02, 0], [0.72, 0.6], [0.42, 1.5], [0.14, 2.8], [0.001, 3.2]], 12), GF, tx, 9.65, tz);
    });
    // templo da entrada: colunas, frontão e porta dourada
    add(A, slab(box(5.6, 0.26, 2.6)), CW, 0, 2.73, 7.9);
    for (ci = 0; ci < 6; ci++) {
      add(A, slab(C(0.17, 0.21, 3.2, 12)), CW, -2.25 + ci * 0.9, 4.46, 8.5);
      add(A, C(0.27, 0.2, 0.22, 10), GF, -2.25 + ci * 0.9, 6.1, 8.5);
      add(A, C(0.27, 0.27, 0.12, 10), GF, -2.25 + ci * 0.9, 2.92, 8.5);
    }
    add(A, slab(box(5.4, 0.42, 2.4)), CW, 0, 6.42, 7.7);
    add(A, box(5.55, 0.12, 2.5), GF, 0, 6.68, 7.7);
    add(A, slab(gable(5.2, 1.15, 2.2)), CW, 0, 6.74, 7.7);
    [-1, 1].forEach(function (s) { // cimalhas inclinadas
      limb(A, [s * 2.85, 6.78, 8.78], [0, 8.02, 8.78], 0.1, 0.1, GF, 6);
    });
    add(A, sph(0.2, 10, 8), GF, 0, 8.15, 8.78);
    add(A, box(1.7, 2.9, 0.3), GF, 0, 4.3, 7.3);
    add(A, box(0.05, 2.7, 0.06), BRZ, 0, 4.25, 7.48);
    [-1, 1].forEach(function (s) {
      for (var r = 0; r < 3; r++) add(A, box(0.56, 0.7, 0.06), BRZ, s * 0.42, 3.42 + r * 0.88, 7.44);
      add(A, slab(box(0.5, 0.9, 0.5)), CW, s * 3.25, 3.05, 8.4);
      add(A, C(0.34, 0.18, 0.3, 12), GF, s * 3.25, 3.65, 8.4);
      // obeliscos de ponta dourada
      [[8.3, 3.4], [8.3, -3.4]].forEach(function (p) {
        add(A, slab(box(0.9, 0.4, 0.9)), CW, s * p[0], 2.8, p[1]);
        add(A, slab(C(0.2, 0.42, 3.6, 4)), CW, s * p[0], 4.8, p[1], PI / 4);
        add(A, C(0, 0.24, 0.7, 4), GF, s * p[0], 6.95, p[1], PI / 4);
      });
      // ponte lateral até a ilha vizinha
      add(A, slab(box(13.6, 0.3, 1.5)), CW, s * 15.4, 2.35, 1.5);
      [-0.72, 0.72].forEach(function (zz) {
        add(A, slab(box(13.6, 0.4, 0.12)), CW, s * 15.4, 2.68, 1.5 + zz);
        add(A, box(13.6, 0.08, 0.2), GF, s * 15.4, 2.92, 1.5 + zz);
      });
      [-4.4, 0, 4.4].forEach(function (dx) {
        add(A, slab(tor(1.9, 0.3, 6, 14, PI)), CW, s * 15.4 + dx, 0.2, 1.5).scale.z = 2.2;
      });
      [-2.2, 2.2].forEach(function (dx) { add(A, slab(box(0.7, 8, 1.3)), CW, s * 15.4 + dx, -1.8, 1.5); });
    });
    // ponte cerimonial do pórtico do salão até o templo
    add(A, uvXform(box(3.2, 0.3, 61.2), 0.6, 9, 0, 0), CW, 0, 2.45, 39.2);
    [-1.52, 1.52].forEach(function (xx) {
      add(A, uvXform(box(0.18, 0.5, 61.2), 9, 0.3, 0, 0), CW, xx, 2.85, 39.2);
      add(A, box(0.28, 0.09, 61.2), GF, xx, 3.13, 39.2);
      for (var q = 0; q < 10; q++) {
        add(A, slab(box(0.44, 1.05, 0.44)), CW, xx, 3.05, 12 + q * 6);
        add(A, C(0, 0.3, 0.75, 4), GF, xx, 3.95, 12 + q * 6, PI / 4);
      }
    });
    for (ci = 0; ci < 9; ci++) add(A, slab(box(2.5, 9, 0.9)), CW, 0, -2.2, 15 + ci * 6);

    // anel girando ao redor da torre
    var RR = new THREE.Group();
    RR.position.y = 23.4;
    A.add(RR); live.push(RR);
    add(RR, tor(4.2, 0.09, 6, 56), GF).rotation.x = PI / 2;
    add(RR, tor(4.7, 0.04, 5, 56), GF).rotation.x = PI / 2;
    for (ci = 0; ci < 12; ci++) {
      ca2 = ci / 12 * TAU;
      plate(RR, ci + 3, 1.15, Math.sin(ca2) * 4.45, 0, Math.cos(ca2) * 4.45, ca2);
    }

    // fitas de luz espiralando no céu
    var RB = new THREE.Group();
    A.add(RB); live.push(RB);
    var ribMat = BAS({
      map: rayTex, color: 0xffca80, transparent: true, opacity: 0.34, side: DS,
      blending: ADDB, depthWrite: false, fog: false, toneMapped: false
    });
    [0, PI].forEach(function (off) {
      var N = 90, p = [], u = [], ix = [];
      for (var i = 0; i <= N; i++) {
        var t = i / N, a = t * PI * 3 + off, r = 32 - 17 * t, y = 1 + t * 26, w = 0.35 + 0.55 * Math.sin(t * PI);
        p.push(Math.sin(a) * r, y - w, Math.cos(a) * r, Math.sin(a) * r, y + w, Math.cos(a) * r);
        u.push(0, t, 1, t);
        if (i < N) { var q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
      g.setIndex(ix);
      add(RB, g, ribMat).renderOrder = -20;
    });

    /* ================= ilhas flutuantes ================= */
    function K(hex) { return BAS({ color: hex }); } // só guarda a cor para o vértice
    var kRock = K(0x9c7c54), kMar = K(0xe0d1b4), kGold = K(0xc18c36), kTurf = K(0xb08c44), kLeaf = K(0xc69538), kWood = K(0x6a4d2b);
    function islandGeo(kind) {
      var g = new THREE.Group(), i, a;
      var rock = lathe([[0.02, -3.6], [0.45, -2.9], [0.85, -2.1], [1.4, -1.2], [1.85, -0.5], [2.1, -0.08], [0.001, 0]], 18);
      var p = rock.attributes.position, ph = trnd() * 6;
      for (i = 0; i < p.count; i++) {
        var vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), an = Math.atan2(vx, vz);
        var f = vy > -0.05 ? 1 : 1 + 0.17 * Math.sin(an * 3 + vy * 2.3 + ph) + 0.1 * Math.sin(an * 7 - vy * 4);
        p.setX(i, vx * f); p.setZ(i, vz * f);
      }
      rock.computeVertexNormals();
      add(g, rock, kRock);
      add(g, C(2.12, 2.02, 0.16, 24), kTurf, 0, 0, 0);
      add(g, tor(2.08, 0.06, 6, 28), kGold, 0, 0.06, 0).rotation.x = PI / 2;
      function mini(x, z, s) {
        limb(g, [x, 0.05, z], [x + 0.06 * s, 1.1 * s, z], 0.1 * s, 0.05 * s, kWood, 7);
        [[0, 1.45, 0, 0.58], [0.4, 1.15, 0.15, 0.4], [-0.4, 1.2, -0.1, 0.42]].forEach(function (c) {
          add(g, crown(c[3] * s, 10, 7), kLeaf, x + c[0] * s, c[1] * s, z + c[2] * s);
        });
      }
      if (kind === 0) { // templinho redondo de cúpula dourada
        add(g, C(1.15, 1.25, 0.2, 20), kMar, -0.3, 0.16, 0);
        for (i = 0; i < 8; i++) {
          a = i / 8 * TAU;
          add(g, C(0.075, 0.09, 1.15, 8), kMar, -0.3 + Math.sin(a) * 0.9, 0.82, Math.cos(a) * 0.9);
        }
        add(g, C(1.08, 1.08, 0.16, 20), kMar, -0.3, 1.46, 0);
        add(g, new THREE.SphereGeometry(0.98, 18, 8, 0, TAU, 0, PI / 2), kGold, -0.3, 1.52, 0);
        add(g, C(0, 0.1, 0.5, 6), kGold, -0.3, 2.7, 0);
        mini(1.35, 0.4, 0.9);
      } else if (kind === 1) { // bosque dourado com obelisco
        add(g, box(0.6, 0.2, 0.6), kMar, 0.1, 0.16, 0.3);
        add(g, C(0.13, 0.27, 2.3, 4), kMar, 0.1, 1.4, 0.3, PI / 4);
        add(g, C(0, 0.16, 0.45, 4), kGold, 0.1, 2.77, 0.3, PI / 4);
        mini(-1.05, 0.1, 1.15); mini(1.15, -0.2, 0.95); mini(0.5, -1.0, 0.85);
      } else { // templinho de frontão
        add(g, box(2.3, 0.18, 1.7), kMar, 0, 0.16, 0);
        for (i = 0; i < 4; i++) [-0.65, 0.65].forEach(function (zz) {
          add(g, C(0.08, 0.1, 1.15, 8), kMar, -0.9 + i * 0.6, 0.82, zz);
        });
        add(g, box(1.5, 1.1, 0.8), kMar, 0, 0.8, 0);
        add(g, box(2.25, 0.18, 1.65), kMar, 0, 1.48, 0);
        add(g, gable(2.35, 0.55, 1.7), kGold, 0, 1.57, 0);
        mini(1.55, 0.75, 0.75); mini(-1.6, -0.5, 0.8);
      }
      return bakeColored(g);
    }
    var ISM = STD({ vertexColors: true, roughness: 0.75 });
    var protos = [islandGeo(0), islandGeo(1), islandGeo(2)], isl = [];
    // [x, y, z, escala, tipo, flutua] — as duas primeiras são presas às pontes
    [[-13.4, 0.5, -51.2, 1.1, 0, 0], [13.4, 0.5, -51.2, 1.1, 2, 0],
      [-21, 1.3, -41, 1.05, 1, 1], [20.5, 1.9, -37, 0.95, 0, 1],
      [-28.5, 2.0, -35, 1, 2, 1], [30, 1.3, -37, 1.1, 1, 1],
      [-15, 12.5, -50, 0.95, 0, 1], [16, 14.5, -48, 0.85, 1, 1], [25, 10, -52, 0.8, 2, 1]
    ].forEach(function (d, i) {
      var o = add(root, protos[d[4]], ISM, d[0], d[1], d[2], (i * 0.9) % 1.2 - 0.6);
      o.scale.setScalar(d[3]);
      o.userData = { y: d[1], p: i * 1.3 };
      if (d[5]) { isl.push(o); live.push(o); }
    });

    /* ================= salão ================= */
    var H = new THREE.Group();
    H.scale.setScalar(HS);
    H.position.set(0, 0, HZ);
    root.add(H);

    // piso (recebe a sombra dos lutadores)
    var fl = add(H, new THREE.CircleGeometry(17, 96), STD({ map: floorTex, color: 0xf3ebdd, roughness: 0.32, metalness: 0.03 }));
    fl.rotation.x = -PI / 2;
    fl.receiveShadow = true; fl.userData.keep = true;
    // anéis de ouro rentes ao mármore, também recebem a sombra
    var ringGeo = join([[5.6, 5.95], [13.6, 14]].map(function (r) { return flat(new THREE.RingGeometry(r[0], r[1], 96)); }));
    var ringMesh = add(H, ringGeo, STD({
      color: 0xc08d36, metalness: 0.4, roughness: 0.34, emissive: 0x1e1204,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    }), 0, 0.008, 0);
    ringMesh.rotation.x = -PI / 2;
    ringMesh.receiveShadow = true; ringMesh.userData.keep = true;
    var i1, a1;
    for (i1 = 0; i1 < 24; i1++) { // runas do piso
      a1 = i1 / 24 * TAU;
      plate(H, i1, 1.2, Math.sin(a1) * 9.8, 0.014, Math.cos(a1) * 9.8).rotation.set(-PI / 2, 0, a1);
    }
    // borda e base do salão suspenso
    add(H, uvXform(C(17, 16.5, 1.2, 72, true), 12, 0.4, 0, 0), SLAB, 0, -0.61, 0);
    add(H, tor(16.95, 0.12, 6, 96), GS, 0, -0.2, 0).rotation.x = PI / 2;
    add(H, uvXform(C(16.5, 8, 6, 28, true), 8, 1, 0, 0), CW, 0, -4.2, 0);

    // parede do fundo com os vãos abertos
    add(H, new THREE.CylinderGeometry(17, 17, 14, 80, 1, true, PI / 2, PI), WD, 0, 7, 0);
    function ringArc(R, r, y, b0, len) {
      add(H, tor(R, r, 10, 60, len), GS, 0, y, 0).rotation.set(PI / 2, 0, b0);
    }
    ringArc(16.9, 0.32, 8, PI, PI / 2 - 0.2); ringArc(16.9, 0.32, 8, PI * 1.5 + 0.2, PI / 2 - 0.2);
    ringArc(16.9, 0.1, 7.5, PI, PI / 2 - 0.208); ringArc(16.9, 0.1, 7.5, PI * 1.5 + 0.208, PI / 2 - 0.208);
    ringArc(16.9, 0.3, 13.8, PI, PI);
    add(H, uvXform(new THREE.CylinderGeometry(16.5, 17, 0.5, 80, 1, true, PI / 2, PI), 14, 0.3, 0, 0),
      STD({ map: slabTex, color: 0xeae0cf, roughness: 0.6, side: DS }), 0, 14.2, 0); // cimalha
    meander(H, 16.88, 16.88, 0.9, 6, 40, PI / 2, PI / 2 - 0.222, 25);
    meander(H, 16.88, 16.88, 0.9, 6, 40, PI + 0.222, PI / 2 - 0.222, 25);
    meander(H, 16.88, 16.88, 0.9, 12.6, 80, PI / 2, PI, 59);

    // arcos abertos: moldura com espessura, filete, chave e balaústres
    var balGeo = lathe([[0.1, 0], [0.1, 0.06], [0.05, 0.12], [0.1, 0.32], [0.045, 0.62], [0.06, 0.82], [0.1, 0.88], [0.1, 0.94]], 8);
    ARCS.forEach(function (k) {
      var a = (k + 0.5) / 20 * TAU, sx = Math.sin(a), cz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);
      add(H, slab(archFrame(ARCH_R, ARCH_H, 0.16, 0.95, 12)), SLAB, sx * 16.72, 0, cz * 16.72, a);
      add(H, archFrame(ARCH_R + 0.16, ARCH_H, 0.08, 0.14, 12), GS, sx * 16.66, 0, cz * 16.66, a);
      add(H, box(0.34, 0.46, 0.34), GS, sx * 16.72, 5.2, cz * 16.72, a);
      add(H, slab(box(2.6, 0.12, 1.2)), SLAB, sx * 17.2, -0.04, cz * 17.2, a);
      for (var b = -2; b <= 2; b++) {
        add(H, balGeo, SLAB, sx * 17.25 + tx * b * 0.44, 0.02, cz * 17.25 + tz * b * 0.44);
      }
      add(H, slab(box(2.3, 0.13, 0.3)), SLAB, sx * 17.25, 1.02, cz * 17.25, a);
      add(H, box(2.3, 0.04, 0.34), GS, sx * 17.25, 1.1, cz * 17.25, a);
    });
    // janelas altas
    WINS.forEach(function (k) {
      var a = k / 20 * TAU;
      add(H, archFrame(0.45, 1.5, 0.12, 0.7, 8), GS, Math.sin(a) * 16.75, 10, Math.cos(a) * 16.75, a);
      add(H, box(1.3, 0.12, 0.5), GS, Math.sin(a) * 16.8, 9.98, Math.cos(a) * 16.8, a);
    });
    // pórtico central, enquadrando o castelo
    add(H, slab(archFrame(GATE_R, GATE_H, 0.35, 1.35, 30)), SLAB, 0, 0, -16.3, PI);
    add(H, archFrame(GATE_R + 0.35, GATE_H, 0.12, 0.16, 30), GS, 0, 0, -16.22, PI);
    add(H, archFrame(GATE_R - 0.06, GATE_H, 0.1, 0.12, 30), GS, 0, 0, -16.24, PI);
    [-1, 1].forEach(function (s) {
      add(H, box(0.5, 1.15, 0.8), GS, s * 3.62, 7.85, -16.45);
      add(H, slab(box(0.66, 0.3, 0.9)), SLAB, s * 3.5, GATE_H, -16.4);
    });
    medallion(H, 20, 1.0, 0, 10.42, -16.12, 0);

    // colunas do salão
    function capital(x, y, z, sx, sy) {
      var g = new THREE.Group(), q, a;
      g.position.set(x, y, z); g.scale.set(sx, sy, sx);
      H.add(g);
      add(g, lathe([[0.5, 0], [0.52, 0.1], [0.55, 0.36], [0.7, 0.62], [0.86, 0.78], [0.8, 0.82]], 24), GS);
      add(g, tor(0.54, 0.055, 6, 24), GS, 0, 0.03, 0).rotation.x = PI / 2;
      for (q = 0; q < 8; q++) { // folhas de acanto
        a = q / 8 * TAU;
        add(g, sph(0.17, 7, 6), GS, Math.sin(a) * 0.58, 0.34, Math.cos(a) * 0.58, a).scale.set(0.95, 1.5, 0.45);
      }
      for (q = 0; q < 4; q++) { // volutas
        a = q / 4 * TAU + PI / 4;
        add(g, tor(0.13, 0.05, 5, 12), GS, Math.sin(a) * 0.86, 0.66, Math.cos(a) * 0.86, a + PI / 2);
      }
    }
    var caps = {};
    COLS.forEach(function (k) {
      var a = k / 20 * TAU, x = Math.sin(a) * 15, z = Math.cos(a) * 15;
      add(H, slab(box(1.75, 0.16, 1.75)), SLAB, x, 0.08, z, a);
      add(H, C(0.8, 0.84, 0.2, 28), GS, x, 0.26, z);
      add(H, slab(tor(0.62, 0.1, 8, 28)), SLAB, x, 0.43, z).rotation.x = PI / 2;
      add(H, shaft(0.5, 0.56, 6.6, 28), WC, x, 3.75, z);
      capital(x, 7.0, z, 1, 1);
      add(H, slab(box(1.95, 0.22, 1.95)), SLAB, x, 7.91, z, a);
      caps[k] = [x, 8.02, z];
      medallion(H, k * 2, 0.8, Math.sin(a) * 16.85, 9.2, Math.cos(a) * 16.85, a + PI);
    });
    // colunas altas do fundo
    [-1, 1].forEach(function (s) {
      var x = s * TALL_X;
      add(H, slab(box(2.7, 0.2, 2.7)), SLAB, x, 0.1, TALL_Z);
      add(H, C(1.3, 1.34, 0.32, 32), GS, x, 0.36, TALL_Z);
      add(H, slab(tor(1.08, 0.16, 8, 32)), SLAB, x, 0.64, TALL_Z).rotation.x = PI / 2;
      add(H, shaft(0.88, 1, 11.4, 32), WC, x, 6.4, TALL_Z);
      capital(x, 11.95, TALL_Z, 1.72, 1.35);
      add(H, slab(box(3.1, 0.32, 3.1)), SLAB, x, 13.2, TALL_Z);
      add(H, box(3.2, 0.1, 3.2), GS, x, 13.4, TALL_Z);
    });

    // cristais em taças douradas sobre os capitéis (instanciados)
    var CRY = [5, 6, 7, 8, 12, 13, 14, 15].map(function (k, i) {
      var p = caps[k], s = 0.32 + trnd() * 0.16;
      add(H, lathe([[0.02, 0], [0.5, 0], [0.42, 0.12], [0.6, 0.5], [0.72, 0.62], [0.6, 0.62]], 14), GS, p[0], p[1], p[2]).scale.setScalar(s);
      return { x: p[0], y: p[1] + s * 0.4 + s * 1.5, z: p[2], s: s, p: i * 1.9 };
    });
    var crystals = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0),
      STD({ color: 0xdcb464, emissive: 0x3a2506, roughness: 0.24, flatShading: true }), CRY.length);
    crystals.userData.keep = true; crystals.frustumCulled = false;
    H.add(crystals);
    var dummy = new THREE.Object3D();

    /* ---------- estandartes (uma malha, tecido vivo) ---------- */
    var banGeo = new THREE.BufferGeometry(), banBase = [], banDat = [];
    (function () {
      var pos = [], nor = [], uv = [], ix = [], NX = 6, NY = 10;
      BANNERS.forEach(function (k, b) {
        var a = k / 20 * TAU, mid = k === 10;
        var R = mid ? 16.15 : 14.2, W = mid ? 0.95 : 1.15, L = mid ? 2.5 : 3.4, top = mid ? 13.45 : 6.55;
        var nx = -Math.sin(a), nz = -Math.cos(a), tx = -Math.cos(a), tz = Math.sin(a), start = pos.length / 3;
        for (var j = 0; j <= NY; j++) for (var i = 0; i <= NX; i++) {
          var lx = (i / NX - 0.5) * W, v = j / NY, fold = 0.05 * Math.sin(i / NX * PI * 5 + 0.4);
          pos.push(Math.sin(a) * R + tx * lx + nx * fold, top - v * L, Math.cos(a) * R + tz * lx + nz * fold);
          nor.push(nx, 0, nz);
          uv.push((b + i / NX) / 5, 1 - v);
          banDat.push([nx, nz, Math.pow(v, 1.3) * 0.17, b * 1.7 + lx * 1.5 - v * 2.6]);
          if (i < NX && j < NY) {
            var q = start + j * (NX + 1) + i, d = q + NX + 1;
            ix.push(q, d, d + 1, q, d + 1, q + 1);
          }
        }
        // varão com ponteiras e suportes até a coluna ou o anel
        var cx = Math.sin(a) * R, cz = Math.cos(a) * R, hw = W / 2 + 0.16;
        limb(H, [cx - tx * hw, top + 0.02, cz - tz * hw], [cx + tx * hw, top + 0.02, cz + tz * hw], 0.045, 0.045, GS, 8);
        [-1, 1].forEach(function (s) {
          add(H, sph(0.09, 10, 8), GS, cx + tx * hw * s, top + 0.02, cz + tz * hw * s);
          limb(H, [cx + tx * s * 0.3, top + 0.02, cz + tz * s * 0.3],
            [cx + tx * s * 0.3 - nx * 0.6, top + 0.12, cz + tz * s * 0.3 - nz * 0.6], 0.03, 0.03, GS, 6);
        });
      });
      banBase = pos.slice();
      banGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      banGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
      banGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
      banGeo.setIndex(ix);
    })();
    var banners = add(H, banGeo, STD({ map: bannerTex, roughness: 0.86, side: DS, alphaTest: 0.5 }));
    banners.userData.keep = true; banners.frustumCulled = false;

    /* ---------- árvores douradas em vasos ---------- */
    function tree(x, y, z, s) {
      var g = new THREE.Group();
      g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = trnd() * TAU;
      H.add(g);
      limb(g, [0, 0, 0], [0.06, 0.55, 0.02], 0.12, 0.085, BRZ, 9);
      limb(g, [0.06, 0.53, 0.02], [-0.03, 1.05, 0.03], 0.085, 0.06, BRZ, 9);
      var heads = [[0, 1.62, 0, 0.6], [0.5, 1.3, 0.14, 0.43], [-0.5, 1.34, -0.1, 0.45], [0.1, 1.26, 0.42, 0.37], [-0.08, 1.24, -0.42, 0.38]];
      heads.forEach(function (c, i) {
        if (i) limb(g, [0.02, 0.72, 0.02], [c[0], c[1], c[2]], 0.05, 0.025, BRZ, 6);
        add(g, crown(c[3]), LEAF, c[0], c[1], c[2]);
        for (var q = 0; q < 8; q++) { // ramos na borda da copa
          var u = trnd() * 2 - 1, t = trnd() * TAU, h = Math.sqrt(1 - u * u);
          var d = new THREE.Vector3(Math.cos(t) * h, u, Math.sin(t) * h);
          var o = add(g, new THREE.PlaneGeometry(c[3] * 1.05, c[3] * 1.05), LCARD,
            c[0] + d.x * c[3] * 0.92, c[1] + d.y * c[3] * 0.84, c[2] + d.z * c[3] * 0.92);
          d.x += (trnd() - 0.5) * 1.5; d.y += (trnd() - 0.5) * 1.5; d.z += (trnd() - 0.5) * 1.5;
          if (d.lengthSq() < 0.01) d.set(0, 1, 0);
          o.quaternion.setFromUnitVectors(Z_AX, d.normalize());
        }
      });
    }
    PLANTERS.forEach(function (p) {
      add(H, slab(box(1.35, 0.14, 1.35)), SLAB, p[0], 0.07, p[1]);
      add(H, lathe([[0.02, 0], [0.48, 0], [0.5, 0.08], [0.32, 0.18], [0.38, 0.32], [0.64, 0.62], [0.71, 0.8], [0.77, 0.86], [0.66, 0.87]], 28),
        GS, p[0], 0.14, p[1]);
      add(H, tor(0.6, 0.045, 6, 28), GS, p[0], 0.68, p[1]).rotation.x = PI / 2;
      add(H, C(0.68, 0.6, 0.08, 20), BRZ, p[0], 0.93, p[1]);
      tree(p[0], 0.94, p[1], p[2]);
    });

    /* ---------- braseiros ---------- */
    BRAZIERS.forEach(function (p) {
      var x = p[0], z = p[1];
      add(H, slab(C(0.78, 0.86, 0.18, 28)), SLAB, x, 0.09, z);
      for (var q = 0; q < 3; q++) { // tripé
        var a = q / 3 * TAU + 0.5, sx = Math.sin(a), cz = Math.cos(a);
        limb(H, [x + sx * 0.52, 0.2, z + cz * 0.52], [x + sx * 0.28, 0.62, z + cz * 0.28], 0.05, 0.045, GS, 8);
        limb(H, [x + sx * 0.28, 0.6, z + cz * 0.28], [x + sx * 0.52, 1.12, z + cz * 0.52], 0.045, 0.05, GS, 8);
        add(H, sph(0.09, 8, 6), GS, x + sx * 0.54, 0.22, z + cz * 0.54);
      }
      add(H, tor(0.29, 0.035, 6, 20), GS, x, 0.61, z).rotation.x = PI / 2;
      add(H, lathe([[0.02, 0], [0.24, 0.03], [0.48, 0.16], [0.63, 0.36], [0.7, 0.42], [0.58, 0.43]], 26), GS, x, 0.92, z);
      add(H, C(0.58, 0.5, 0.08, 18), COAL, x, 1.27, z);
    });

    /* ---------- escadaria, plataforma e pedestal ---------- */
    add(H, slab(box(6.8, 0.9, 4.6)), SLAB, 0, 0.45, -15.5);
    add(H, box(6.9, 0.07, 0.12), GS, 0, 0.9, -13.2);
    for (i1 = 0; i1 < 4; i1++) {
      var sh = (i1 + 1) * 0.18;
      add(H, slab(box(6.4, sh, 0.42)), SLAB, 0, sh / 2, -11.8 - i1 * 0.4);
      add(H, box(6.42, 0.03, 0.05), GS, 0, sh - 0.012, -11.585 - i1 * 0.4);
    }
    [-1, 1].forEach(function (s) {
      add(H, slab(box(0.5, 1.2, 0.5)), SLAB, s * 3.1, 1.5, -13.5);
      add(H, box(0.62, 0.12, 0.62), GS, s * 3.1, 2.16, -13.5);
      add(H, sph(0.22, 14, 10), GS, s * 3.1, 2.42, -13.5);
    });
    add(H, slab(C(3.3, 3.34, 0.16, 56)), SLAB, 0, 0.08, -6.5);
    add(H, slab(C(2.6, 2.64, 0.32, 56)), SLAB, 0, 0.16, -6.5);
    add(H, tor(3.3, 0.03, 6, 56), GS, 0, 0.15, -6.5).rotation.x = PI / 2;
    add(H, tor(2.6, 0.04, 6, 56), GS, 0, 0.32, -6.5).rotation.x = PI / 2;
    add(H, slab(lathe([[1.9, 0], [1.9, 0.1], [1.72, 0.18], [1.62, 0.42], [1.7, 0.52], [1.6, 0.6], [0.001, 0.6]], 40)), SLAB, 0, 0.32, -6.5);
    add(H, tor(1.5, 0.07, 8, 44), GS, 0, 0.94, -6.5).rotation.x = PI / 2;
    add(H, lathe([[0.42, 0], [0.3, 0.08], [0.14, 0.3], [0.1, 0.75], [0.17, 0.82], [0.1, 0.9], [0.09, 1.53]], 18), GS, 0, 0.92, -6.5);
    add(H, lathe([[0.02, 0], [0.2, 0.03], [0.42, 0.13], [0.55, 0.3], [0.6, 0.38], [0.55, 0.39]], 30), GS, 0, 2.45, -6.5);

    var orb = add(H, sph(0.7, 32, 24), STD({
      map: slabTex, color: 0xe8bf72, emissive: 0xb07a26, emissiveIntensity: 0.48, roughness: 0.26, metalness: 0.12
    }), 0, 3.3, -6.5);
    orb.userData.keep = true; live.push(orb);

    var HR = new THREE.Group(); // esfera armilar com o anel de runas
    HR.position.set(0, 3.3, -6.5);
    H.add(HR); live.push(HR);
    add(HR, tor(1.7, 0.045, 7, 56), GS).rotation.x = PI / 2;
    add(HR, tor(0.62, 0.035, 6, 28), GS, 0, -0.47, 0).rotation.x = PI / 2;
    add(HR, tor(1.02, 0.03, 6, 44), GS);
    add(HR, tor(1.1, 0.03, 6, 44), GS).rotation.set(PI / 2 - 0.42, 0, 0);
    for (i1 = 0; i1 < 4; i1++) {
      a1 = i1 / 4 * TAU + PI / 8;
      limb(HR, [Math.sin(a1) * 0.62, -0.47, Math.cos(a1) * 0.62], [Math.sin(a1) * 1.7, 0, Math.cos(a1) * 1.7], 0.028, 0.028, GS, 6);
    }
    for (i1 = 0; i1 < 8; i1++) {
      a1 = i1 / 8 * TAU;
      plate(HR, i1 + 5, 0.8, Math.sin(a1) * 1.72, 0, Math.cos(a1) * 1.72, a1);
    }

    /* ---------- estátuas de mármore ---------- */
    function statue(x, z, s, ry) {
      var S = new THREE.Group();
      S.position.set(x, 0, z); S.rotation.y = ry;
      H.add(S);
      add(S, slab(box(2.5, 0.18, 2.5)), SLAB, 0, 0.09, 0);
      add(S, box(2.36, 0.07, 2.36), GS, 0, 0.21, 0);
      add(S, slab(box(2.2, 1.0, 2.2)), SLAB, 0, 0.74, 0);
      add(S, box(2.3, 0.08, 2.3), GS, 0, 1.24, 0);
      add(S, slab(box(2.46, 0.18, 2.46)), SLAB, 0, 1.37, 0);
      var F = new THREE.Group();
      F.position.y = 1.46; F.scale.setScalar(1.12);
      S.add(F);
      // túnica de pregas
      var robe = lathe([[0.001, 0], [0.58, 0], [0.64, 0.1], [0.59, 0.45], [0.55, 0.8], [0.51, 1.15], [0.46, 1.65],
        [0.4, 2.05], [0.37, 2.18], [0.41, 2.45], [0.45, 2.7], [0.46, 2.93], [0.39, 3.1], [0.24, 3.2], [0.12, 3.24], [0.001, 3.25]], 66, PI);
      var p = robe.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), an = Math.atan2(vx, vz);
        var lo = Math.max(0, 1 - vy / 2.3), hi = vy > 2.2 && vy < 3 ? 0.025 : 0;
        var fold = 1 + 0.1 * lo * Math.sin(an * 11 + vy * 0.7) + 0.035 * lo * Math.sin(an * 22 - vy) + hi * Math.sin(an * 9 + vy * 3);
        p.setX(i, vx * fold); p.setZ(i, vz * fold * (vy > 2.1 ? 0.7 : 0.82));
      }
      robe.computeVertexNormals();
      add(F, slab(robe), SLAB);
      var belt = add(F, tor(0.385, 0.045, 7, 32), GS, 0, 2.16, 0);
      belt.rotation.x = PI / 2; belt.scale.y = 0.74;
      add(F, sph(0.075, 10, 8), GS, 0, 2.16, 0.3);
      // manto nas costas e faixa diagonal no peito
      var cape = new THREE.CylinderGeometry(0.44, 0.74, 2.9, 30, 5, true, PI * 0.62, PI * 0.76), cp = cape.attributes.position;
      for (i = 0; i < cp.count; i++) {
        var ca = Math.atan2(cp.getX(i), cp.getZ(i)), cf = 1 + 0.07 * Math.sin(ca * 13);
        cp.setX(i, cp.getX(i) * cf); cp.setZ(i, cp.getZ(i) * cf * 0.82);
      }
      cape.computeVertexNormals();
      add(F, slab(cape), SLAB, 0, 1.62, -0.02);
      add(F, slab(tor(0.44, 0.055, 7, 24, PI * 0.9)), SLAB, 0.02, 2.66, 0.05).rotation.set(0.15, 0, 0.75);
      [-1, 1].forEach(function (d) {
        add(F, slab(sph(0.2, 14, 10)), SLAB, d * 0.4, 3.04, 0).scale.set(1, 0.85, 0.9);
        add(F, sph(0.07, 10, 8), GS, d * 0.36, 3.1, 0.15);
        add(F, slab(sph(0.11, 10, 8)), SLAB, d * 0.17, 0.05, 0.46).scale.set(0.7, 0.45, 1.3);
      });
      add(F, slab(C(0.105, 0.125, 0.26, 14)), SLAB, 0, 3.36, 0);
      add(F, slab(sph(0.21, 20, 16)), SLAB, 0, 3.62, 0.01).scale.set(0.92, 1.12, 1);
      // elmo coríntio: calota, guarda-nuca, nasal, faces e crista
      add(F, new THREE.SphereGeometry(0.24, 20, 14, 0, TAU, 0, PI * 0.5), GS, 0, 3.66, -0.01);
      add(F, new THREE.CylinderGeometry(0.24, 0.27, 0.3, 18, 1, true, PI * 0.5, PI), GS, 0, 3.52, -0.01);
      add(F, box(0.045, 0.2, 0.05), GS, 0, 3.58, 0.225);
      [-1, 1].forEach(function (d) { add(F, box(0.1, 0.27, 0.05), GS, d * 0.145, 3.5, 0.17, d * 0.62); });
      add(F, tor(0.243, 0.02, 6, 28), GS, 0, 3.67, -0.01).rotation.x = PI / 2;
      var crest = add(F, tor(0.31, 0.075, 7, 24, PI * 1.05), GS, 0, 3.7, -0.04, PI / 2);
      crest.scale.z = 0.5;
      // braço da lança e braço do escudo
      var sh1 = [s * 0.44, 3.0, 0], el1 = [s * 0.62, 2.48, 0.12], hd1 = [s * 0.72, 2.24, 0.42];
      limb(F, sh1, el1, 0.11, 0.095, SLAB, 12); limb(F, el1, hd1, 0.09, 0.075, SLAB, 12);
      add(F, C(0.098, 0.092, 0.14, 12), GS, (el1[0] + hd1[0]) / 2, (el1[1] + hd1[1]) / 2, (el1[2] + hd1[2]) / 2).rotation.x = 0.9;
      add(F, sph(0.095, 10, 8), SLAB, el1[0], el1[1], el1[2]);
      add(F, sph(0.09, 10, 8), SLAB, hd1[0], hd1[1], hd1[2]);
      add(F, C(0.032, 0.032, 4.9, 8), GS, hd1[0], 2.45, hd1[2]);
      add(F, C(0, 0.09, 0.42, 4), GS, hd1[0], 5.1, hd1[2]);
      add(F, C(0.06, 0.04, 0.1, 8), GS, hd1[0], 4.88, hd1[2]);
      var SR = 0.72, sc = [-s * 0.84, SR + 0.03, 0.06];
      var sh2 = [-s * 0.44, 3.0, 0], el2 = [-s * 0.68, 2.3, 0.05], hd2 = [-s * 0.84, SR * 2 + 0.1, 0.06];
      limb(F, sh2, el2, 0.11, 0.095, SLAB, 12); limb(F, el2, hd2, 0.09, 0.075, SLAB, 12);
      add(F, sph(0.095, 10, 8), SLAB, el2[0], el2[1], el2[2]);
      add(F, sph(0.09, 10, 8), SLAB, hd2[0], hd2[1], hd2[2]);
      var dir = new THREE.Vector3(-s * 0.92, 0, 0.4).normalize();
      add(F, slab(C(SR, SR, 0.07, 36)), SLAB, sc[0], sc[1], sc[2]).quaternion.setFromUnitVectors(Y_AX, dir);
      [[SR, 0.055], [SR * 0.66, 0.025]].forEach(function (r) {
        add(F, tor(r[0], r[1], 8, 36), GS, sc[0] + dir.x * 0.03, sc[1], sc[2] + dir.z * 0.03)
          .quaternion.setFromUnitVectors(Z_AX, dir);
      });
      var boss = add(F, sph(0.2, 16, 12), GS, sc[0] + dir.x * 0.04, sc[1], sc[2] + dir.z * 0.04);
      boss.quaternion.setFromUnitVectors(Z_AX, dir); boss.scale.set(1, 1, 0.45);
    }
    statue(-STATUE_X, STATUE_Z, -1, 0.32);
    statue(STATUE_X, STATUE_Z, 1, -0.32);

    /* ================= efeitos (sempre atrás dos lutadores) ================= */
    // feixes de luz: [x, y, z, largura, altura, inclinação, opacidade]
    var rays = [];
    [[-4.6, 6.0, -7.4, 2.4, 13, -0.42, 0.085], [-1.4, 6.4, -10, 3.0, 13, -0.42, 0.07],
      [3.4, 6.2, -11.5, 2.3, 13, -0.42, 0.07], [0, 5.4, -8.6, 2.8, 9.5, 0, 0.075]].forEach(function (r, i) {
      var o = add(root, new THREE.PlaneGeometry(r[3], r[4]), BAS({
        map: rayTex, color: 0xffcc88, transparent: true, opacity: r[6],
        blending: ADDB, depthWrite: false, fog: false
      }), r[0], r[1], r[2]);
      o.rotation.z = r[5];
      o.renderOrder = -14;
      o.userData = { base: r[6], p: i * 2.1 };
      rays.push(o);
    });

    // halos: braseiros, orbe, luzes do castelo e orbes do céu numa malha só
    var haloList = [], haloCol = [];
    function halo(x, y, z, s, r, g, b) {
      haloList.push([x, y, z, s, s, 0, 0, 1, 1]);
      for (var i = 0; i < 4; i++) haloCol.push(r, g, b);
    }
    [[-17, 13, -60], [20, 17, -58], [-3, 22, -66]].forEach(function (p) { halo(p[0], p[1], p[2], 4.2, 0.5, 0.36, 0.18); });
    [-1, 1].forEach(function (s) { halo(s * 3.25 * CS, CY0 + 4.1 * CS, CZ + 8.4 * CS, 1.3, 0.55, 0.32, 0.12); });
    halo(0, 3.3 * HS, HZ - 6.75 * HS, 2.3, 0.34, 0.24, 0.1);
    BRAZIERS.forEach(function (p) { halo(p[0] * HS, 1.8 * HS, HZ + p[1] * HS - 0.05, 2.1, 0.4, 0.2, 0.07); });
    var haloGeo = quads(haloList);
    haloGeo.setAttribute('color', new THREE.Float32BufferAttribute(haloCol, 3));
    var halos = add(root, haloGeo, BAS({
      map: glowTex, vertexColors: true, transparent: true, blending: ADDB, depthWrite: false, fog: false, toneMapped: false
    }));
    halos.renderOrder = -10; halos.frustumCulled = false;

    // chamas: três línguas por braseiro, numa malha dinâmica só
    var TONGUES = [];
    BRAZIERS.forEach(function (p, bi) {
      [[-0.1, -0.02, 0.6, 0.34], [0.11, -0.01, 0.52, 0.32], [0, 0.02, 0.82, 0.44]].forEach(function (q, qi) {
        TONGUES.push({ x: p[0] * HS + q[0], y: 1.25 * HS, z: HZ + p[1] * HS + q[1], h: q[2], w: q[3], p: bi * 2.3 + qi * 1.9 });
      });
    });
    var flameGeo = quads(TONGUES.map(function (q) { return [q.x, q.y + q.h / 2, q.z, q.w, q.h, 0, 0, 1, 1]; }));
    var flames = add(root, flameGeo, BAS({ map: flameTex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    flames.renderOrder = -9; flames.frustumCulled = false;

    // brasas douradas
    var EN = 64, ePos = new Float32Array(EN * 3), eCol = new Float32Array(EN * 3), eDat = [];
    for (i1 = 0; i1 < EN; i1++) {
      eDat.push({ vy: 0.12 + trnd() * 0.22, ph: trnd() * TAU, tw: 2 + trnd() * 3 });
      ePos[i1 * 3] = (trnd() - 0.5) * 17;
      ePos[i1 * 3 + 1] = 0.2 + trnd() * 5.4;
      ePos[i1 * 3 + 2] = -3 - trnd() * 8;
    }
    var eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
    eGeo.setAttribute('color', new THREE.BufferAttribute(eCol, 3));
    var embers = new THREE.Points(eGeo, new THREE.PointsMaterial({
      map: glowTex, size: 0.13, sizeAttenuation: true, vertexColors: true,
      transparent: true, opacity: 0.85, blending: ADDB, depthWrite: false
    }));
    embers.frustumCulled = false; embers.renderOrder = -8;
    root.add(embers);

    /* ================= desempenho ================= */
    // peças estáticas com o mesmo material viram uma malha só
    function mergeStatic(group) {
      group.updateMatrixWorld(true);
      var inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), buckets = {};
      group.traverse(function (o) {
        if (!o.isMesh || o.userData.keep || !o.geometry.attributes.normal) return;
        for (var a = o; a && a !== group; a = a.parent) if (live.indexOf(a) >= 0) return;
        var m = o.material;
        if (m.transparent && m.userData.order === undefined) return;
        (buckets[m.uuid] = buckets[m.uuid] || { m: m, list: [] }).list.push(o);
      });
      Object.keys(buckets).forEach(function (key) {
        var b = buckets[key];
        var geo = join(b.list.map(function (o) {
          var g = flat(o.geometry);
          g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
          return g;
        }));
        b.list.forEach(function (o) { o.parent.remove(o); });
        add(group, geo, b.m).renderOrder = b.m.userData.order || 0;
      });
    }
    function prune(g) { // remove grupos que ficaram vazios
      for (var i = g.children.length - 1; i >= 0; i--) {
        var c = g.children[i];
        if (c.children.length) prune(c);
        if (c.isGroup && !c.children.length) g.remove(c);
      }
    }
    mergeStatic(HR); mergeStatic(RR);
    mergeStatic(H); mergeStatic(A);
    prune(root);
    // matriz congelada em tudo que não se move
    root.traverse(function (o) {
      if (o === root || live.indexOf(o) >= 0) return;
      o.updateMatrix();
      o.matrixAutoUpdate = false;
    });

    /* ================= animação ================= */
    var lastT = -1, acc = 1;
    root.userData.update = function (t) {
      var dt = lastT < 0 ? 0 : Math.min(0.1, Math.max(0, t - lastT)), i, j;
      lastT = t;
      isl.forEach(function (g) { g.position.y = g.userData.y + Math.sin(t * 0.35 + g.userData.p) * 0.3; });
      layers.forEach(function (o) { // nuvens derivando, mar respirando
        o.position.x = Math.sin(t * 0.035 + o.userData.p) * o.userData.a;
        o.position.y = Math.sin(t * 0.22 + o.userData.p * 1.6) * 0.16;
      });
      seaTex.offset.x = t * 0.0016;
      RB.rotation.y = t * 0.05;
      RR.rotation.y = -t * 0.2;
      HR.rotation.y = t * 0.45;
      orb.rotation.y = -t * 0.15;
      orb.material.emissiveIntensity = 0.45 + Math.sin(t * 1.2) * 0.07;
      rays.forEach(function (r) {
        r.material.opacity = r.userData.base * (0.8 + 0.2 * Math.sin(t * 0.35 + r.userData.p));
      });
      halos.material.opacity = 0.88 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 11.9);

      acc += dt;
      if (acc < 0.031) return; // o resto roda a ~30 Hz
      var step = Math.min(acc, 0.1);
      acc = 0;

      for (i = 0; i < EN; i++) {
        var d = eDat[i];
        j = i * 3;
        var yy = ePos[j + 1] + d.vy * step;
        ePos[j] += Math.sin(t * 0.6 + d.ph) * 0.08 * step;
        if (yy > 5.8) { yy = 0.15; ePos[j] = (Math.random() - 0.5) * 17; ePos[j + 2] = -3 - Math.random() * 8; }
        ePos[j + 1] = yy;
        var f = Math.min(1, yy / 0.8) * Math.max(0, Math.min(1, (5.8 - yy) / 1.6)) * (0.65 + 0.35 * Math.sin(t * d.tw + d.ph));
        eCol[j] = f; eCol[j + 1] = f * 0.76; eCol[j + 2] = f * 0.4;
      }
      eGeo.attributes.position.needsUpdate = true;
      eGeo.attributes.color.needsUpdate = true;

      var fp = flameGeo.attributes.position;
      for (i = 0; i < TONGUES.length; i++) {
        var q = TONGUES[i];
        var hh = q.h * (1 + 0.16 * Math.sin(t * 8 + q.p) + 0.08 * Math.sin(t * 13.7 + q.p * 2.1));
        var sw = 0.06 * Math.sin(t * 4.6 + q.p) + 0.025 * Math.sin(t * 9.1 + q.p * 1.4);
        fp.setXYZ(i * 4 + 2, q.x + q.w / 2 + sw, q.y + hh, q.z);
        fp.setXYZ(i * 4 + 3, q.x - q.w / 2 + sw, q.y + hh, q.z);
      }
      fp.needsUpdate = true;

      var bp = banGeo.attributes.position;
      for (i = 0; i < banDat.length; i++) {
        var b = banDat[i];
        var w = b[2] * (0.6 + 0.7 * Math.sin(t * 1.25 + b[3]) + 0.25 * Math.sin(t * 2.3 + b[3] * 1.7));
        bp.setX(i, banBase[i * 3] + b[0] * w);
        bp.setZ(i, banBase[i * 3 + 2] + b[1] * w);
      }
      bp.needsUpdate = true;

      for (i = 0; i < CRY.length; i++) {
        var c = CRY[i];
        dummy.position.set(c.x, c.y, c.z);
        dummy.rotation.set(0, t * 0.5 + c.p, 0);
        dummy.scale.set(c.s, c.s * 1.5, c.s);
        dummy.updateMatrix();
        crystals.setMatrixAt(i, dummy.matrix);
      }
      crystals.instanceMatrix.needsUpdate = true;
    };
    root.userData.update(0);

    return root;
  }

  function olimpoSkyTexture(THREE) {
    var c = mkCanvas(512, 512);
    tseed = 4271;
    paintSky(c.getContext('2d'), 512, 512, OLIMPO_STAGE.background.top,
      OLIMPO_STAGE.background.middle, OLIMPO_STAGE.background.bottom);
    return toTex(THREE, c, 1);
  }

  global.OLIMPO_STAGE = OLIMPO_STAGE;
  global.createOlimpoStage = createOlimpoStage;
  global.olimpoSkyTexture = olimpoSkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      OLIMPO_STAGE: OLIMPO_STAGE,
      createOlimpoStage: createOlimpoStage,
      olimpoSkyTexture: olimpoSkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);