/*
 * Gods X Gods: Eternal War — cenário Lauren City (Rua Lauren)
 * VERSÃO DEFINITIVA — dia claro, rua vazia, sem nenhuma pessoa.
 *
 * - A rua corre no eixo X da luta; os lutadores ficam no asfalto, y = 0.
 * - A fileira do fundo fica em z < -5,7; a da frente é omitida.
 * - Toda a geometria estática é mesclada por material, com cor e
 *   oclusão gravadas nos vértices (poucas draw calls).
 * - Toda transparência usa renderOrder negativo e depthWrite false,
 *   para nunca passar por cima dos efeitos dos golpes.
 * - A animação roda sozinha (onBeforeRender). Se preferir, chame
 *   root.userData.update(tSegundos): a automática cede a vez.
 *
 * Uso no jogo:
 *   var lauren = createLaurenCityStage(THREE);
 *   scene.add(lauren); lauren.visible = false;
 *   // ao confirmar o cenário: lauren.visible = true e aplicar
 *   // LAUREN_CITY_STAGE.background/fog/lights na cena.
 */
(function (global) {
  'use strict';

  var LAUREN_CITY_STAGE = {
    id: 'lauren-city',
    name: 'Lauren City',
    music: null, // sem música própria até Pedro enviar
    groundY: 0,
    background: { top: '#1656bd', middle: '#62a8e8', bottom: '#d3e8f6' },
    fog: { color: 0xcfe4f4, near: 34, far: 150 },
    fogIntro: { color: 0xcfe4f4, near: 46, far: 190 },
    lights: {
      hemiSky: 0xbcdcff, hemiGround: 0x9a8a70, hemiIntensity: 0.88,
      sunColor: 0xffe2b6, sunIntensity: 1.65, sunPosition: [-14, 22, 12],
      rimColor: 0x8fbfff, rimIntensity: 0.42,
      // dicas opcionais para o shadow map do sol (o jogo pode ignorar)
      shadow: {
        mapSize: 2048, radius: 4, bias: -0.0004, normalBias: 0.02,
        camera: { left: -14, right: 14, top: 12, bottom: -6, near: 1, far: 70 }
      }
    },
    // dicas opcionais de renderização (o jogo pode ignorar)
    render: { toneMapping: 'ACESFilmic', exposure: 1.0 },
    cineDuration: 6.5,
    // Sempre pela frente da rua, sem cruzar estrutura nenhuma:
    cineShots: [
      // rua, fachada egípcia, céu e trem na passarela
      [[-5.2, 3.0, 12.5], [2.4, 6.0, -9]],
      // Loja Arcano
      [[3.6, 2.5, 9.6], [-2.8, 3.1, -5.5]],
      // entrada da Runa dos Homens
      [[1.5, 2.0, 7.4], [1.1, 2.3, -4]],
      // enquadramento final da luta
      [[0, 1.45, 5.2], [0, 0.92, 0]]
    ]
  };

  function markSRGB(THREE, t) {
    if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function createLaurenCityStage(THREE) {
    var root = new THREE.Group();
    root.name = 'Lauren City';
    root.userData.stage = LAUREN_CITY_STAGE;

    // Coordenadas locais da cidade: z local = x do mundo, x local = -z do
    // mundo, escala 0,5. O centro da arena fica em z local = 18.
    var city = new THREE.Group();
    city.rotation.y = Math.PI / 2;
    city.scale.setScalar(0.5);
    city.position.set(-9, 0, 0);
    root.add(city);

    var PI = Math.PI, HALF = PI / 2;
    // aparelhos com pouca memória recebem texturas menores
    var LOW = typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory <= 3;
    var TS = LOW ? 0.6 : 1;
    var uTime = { value: 0 };

    // =====================================================================
    // UTILITÁRIOS
    // =====================================================================
    function makeRng(seed) {
      var st = Math.abs(Math.floor(seed)) % 2147483647;
      if (st <= 0) st += 2147483646;
      return function () { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; };
    }
    function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
    function hexRgb(c) {
      if (typeof c === 'number') return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
      var n = parseInt(String(c).replace('#', ''), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    function shade(c, k, a) {
      var v = hexRgb(c).map(function (x) {
        return Math.round(clamp(k < 0 ? x * (1 + k) : x + (255 - x) * k, 0, 255));
      });
      return a === undefined ? 'rgb(' + v.join(',') + ')' : 'rgba(' + v.join(',') + ',' + a + ')';
    }
    var onceCache = {};
    function once(key, make) {
      if (!onceCache[key]) onceCache[key] = make();
      return onceCache[key];
    }

    // ---- canvas ----
    function ctx(w, h, k) {
      k = k || 1;
      var c = document.createElement('canvas');
      c.width = Math.max(2, Math.round(w * k)); c.height = Math.max(2, Math.round(h * k));
      var g = c.getContext('2d');
      g.scale(c.width / w, c.height / h);
      return g;
    }
    function tex(g, repeat) {
      var t = markSRGB(THREE, new THREE.CanvasTexture(g.canvas));
      if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
      return t;
    }
    function grain(g, amp, seed) {
      var W = g.canvas.width, H = g.canvas.height;
      var img = g.getImageData(0, 0, W, H), d = img.data, st = (seed >>> 0) || 1;
      for (var i = 0; i < d.length; i += 4) {
        st = (Math.imul(st, 1664525) + 1013904223) >>> 0;
        var n = ((st >>> 8) / 16777216 - 0.5) * amp;
        d[i] += n; d[i + 1] += n; d[i + 2] += n;
      }
      g.putImageData(img, 0, 0);
    }
    function lin(g, x0, y0, x1, y1, stops) {
      var gr = g.createLinearGradient(x0, y0, x1, y1);
      stops.forEach(function (s, i) {
        if (typeof s === 'string') gr.addColorStop(i / (stops.length - 1), s);
        else gr.addColorStop(s[0], s[1]);
      });
      return gr;
    }
    function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
    function spot(g, x, y, r, c0, c1) {
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, c0); gr.addColorStop(1, c1);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function poly(g, p, fill) {
      g.fillStyle = fill; g.beginPath(); g.moveTo(p[0], p[1]);
      for (var i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath(); g.fill();
    }
    function disc(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); }
    function rrect(g, x, y, w, h, r) {
      g.beginPath(); g.moveTo(x + r, y);
      g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
      g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
      g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
      g.closePath();
    }
    function star(g, x, y, r, n, fill) {
      g.fillStyle = fill; g.beginPath();
      for (var i = 0; i < n * 2; i++) {
        var a = -HALF + i * PI / n, rr = i % 2 ? r * 0.45 : r;
        g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      g.closePath(); g.fill();
    }
    function crescent(g, x, y, r, fill) {
      g.fillStyle = fill; g.beginPath();
      g.arc(x, y, r, 0.6, PI * 2 - 0.6);
      g.quadraticCurveTo(x - r * 0.35, y, x + Math.cos(0.6) * r, y + Math.sin(0.6) * r);
      g.closePath(); g.fill();
    }
    function ankh(g, x, y, sz, col) {
      g.strokeStyle = col; g.lineWidth = sz * 0.12;
      g.beginPath();
      g.ellipse(x, y - sz * 0.3, sz * 0.22, sz * 0.3, 0, 0, PI * 2);
      g.moveTo(x, y); g.lineTo(x, y + sz * 0.6);
      g.moveTo(x - sz * 0.3, y + sz * 0.1); g.lineTo(x + sz * 0.3, y + sz * 0.1);
      g.stroke();
    }

    // ---- hieróglifos (só símbolos, plantas e bichos) ----
    function glyph(g, x, y, s, t, col) {
      var k;
      g.save(); g.translate(x, y); g.scale(s, s);
      g.strokeStyle = col; g.fillStyle = col;
      g.lineWidth = 0.1; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath();
      if (t === 0) { // ankh
        g.ellipse(0, -0.24, 0.15, 0.2, 0, 0, PI * 2);
        g.moveTo(0, -0.04); g.lineTo(0, 0.45); g.moveTo(-0.25, 0.08); g.lineTo(0.25, 0.08); g.stroke();
      } else if (t === 1) { // olho
        g.moveTo(-0.42, 0); g.quadraticCurveTo(0, -0.36, 0.42, 0); g.quadraticCurveTo(0, 0.24, -0.42, 0);
        g.moveTo(-0.42, -0.24); g.quadraticCurveTo(0, -0.52, 0.42, -0.24);
        g.moveTo(-0.06, 0.14); g.lineTo(-0.12, 0.42); g.moveTo(0.1, 0.14); g.quadraticCurveTo(0.28, 0.42, 0.4, 0.28); g.stroke();
        g.beginPath(); g.arc(0, -0.03, 0.11, 0, PI * 2); g.fill();
      } else if (t === 2) { // água
        for (k = 0; k < 3; k++) {
          g.moveTo(-0.42, -0.25 + k * 0.25);
          for (var q = 1; q < 7; q++) g.lineTo(-0.42 + q * 0.14, -0.25 + k * 0.25 + (q % 2 ? -0.1 : 0));
        }
        g.stroke();
      } else if (t === 3) { // sol
        g.arc(0, 0, 0.3, 0, PI * 2); g.stroke(); g.beginPath(); g.arc(0, 0, 0.09, 0, PI * 2); g.fill();
      } else if (t === 4) { // pena
        g.moveTo(-0.05, 0.46); g.lineTo(-0.05, -0.3); g.quadraticCurveTo(0.05, -0.55, 0.22, -0.3);
        g.quadraticCurveTo(0.24, 0.05, -0.05, 0.2); g.stroke();
      } else if (t === 5) { // íbis
        g.ellipse(0, 0.02, 0.26, 0.15, 0.25, 0, PI * 2); g.fill();
        g.beginPath(); g.moveTo(-0.2, -0.05); g.quadraticCurveTo(-0.34, -0.25, -0.18, -0.36);
        g.quadraticCurveTo(-0.36, -0.36, -0.44, -0.14);
        g.moveTo(0, 0.15); g.lineTo(0, 0.45); g.lineTo(-0.1, 0.45); g.moveTo(0.1, 0.15); g.lineTo(0.12, 0.45); g.lineTo(0.02, 0.45); g.stroke();
      } else if (t === 6) { // escaravelho
        g.ellipse(0, 0.08, 0.2, 0.26, 0, 0, PI * 2); g.fill();
        g.beginPath(); g.arc(0, -0.25, 0.1, 0, PI * 2); g.fill(); g.beginPath();
        for (k = -1; k <= 1; k += 2) {
          g.moveTo(k * 0.18, -0.05); g.lineTo(k * 0.38, -0.25);
          g.moveTo(k * 0.2, 0.08); g.lineTo(k * 0.42, 0.08); g.moveTo(k * 0.16, 0.22); g.lineTo(k * 0.34, 0.42);
        }
        g.stroke();
      } else if (t === 7) { // lótus
        g.moveTo(0, 0.45); g.lineTo(0, 0); g.moveTo(-0.3, -0.35); g.quadraticCurveTo(-0.25, 0, 0, 0);
        g.quadraticCurveTo(0.25, 0, 0.3, -0.35); g.lineTo(0.12, -0.15); g.lineTo(0, -0.42); g.lineTo(-0.12, -0.15); g.closePath(); g.stroke();
      } else if (t === 8) { // serpente
        g.moveTo(-0.42, 0.25); g.quadraticCurveTo(-0.25, -0.02, -0.08, 0.2); g.quadraticCurveTo(0.08, 0.4, 0.2, 0.12);
        g.quadraticCurveTo(0.28, -0.15, 0.2, -0.32); g.lineTo(0.38, -0.3); g.stroke();
      } else { // junco
        for (k = -1; k <= 1; k++) { g.moveTo(k * 0.2, 0.42); g.quadraticCurveTo(k * 0.24, 0, k * 0.3, -0.36); }
        g.moveTo(-0.32, 0.42); g.lineTo(0.32, 0.42); g.stroke();
      }
      g.restore();
    }
    function carved(g, x, y, s, t) {
      glyph(g, x + s * 0.05, y + s * 0.05, s, t, 'rgba(255,240,205,0.6)');
      glyph(g, x, y, s, t, 'rgba(74,48,20,0.74)');
    }

    // =====================================================================
    // GEOMETRIAS
    // =====================================================================
    var geoCache = {};
    function geo(key, make) { if (!geoCache[key]) geoCache[key] = make(); return geoCache[key]; }
    function boxGeo(w, h, d) {
      return geo('b' + w.toFixed(3) + '_' + h.toFixed(3) + '_' + d.toFixed(3), function () { return new THREE.BoxGeometry(w, h, d); });
    }
    function cylGeo(rt, rb, h, seg) {
      return geo('c' + rt.toFixed(3) + '_' + rb.toFixed(3) + '_' + h.toFixed(3) + '_' + seg, function () {
        var g = new THREE.CylinderGeometry(rt, rb, h, seg);
        if (seg <= 6) { g = g.toNonIndexed(); g.computeVertexNormals(); } // faces planas
        return g;
      });
    }
    function planeGeo(w, h) {
      return geo('p' + w.toFixed(3) + '_' + h.toFixed(3), function () { return new THREE.PlaneGeometry(w, h); });
    }
    function sphereGeo() { return geo('sph', function () { return new THREE.SphereGeometry(1, 18, 12); }); }
    // superfície paramétrica: fn(u, v, o) preenche o = [x, y, z, uvx, uvy]
    function grid(nu, nv, fn, flip) {
      var P = [], U = [], I = [], o = [0, 0, 0, 0, 0], i, j;
      for (j = 0; j <= nv; j++) {
        for (i = 0; i <= nu; i++) {
          o[0] = o[1] = o[2] = 0; o[3] = i / nu; o[4] = j / nv;
          fn(i / nu, j / nv, o);
          P.push(o[0], o[1], o[2]); U.push(o[3], o[4]);
        }
      }
      for (j = 0; j < nv; j++) {
        for (i = 0; i < nu; i++) {
          var a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
          if (flip) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c);
        }
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      g.computeVertexNormals();
      return g;
    }
    function lathe(key, pts, seg) {
      return geo('l' + key, function () {
        return new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg || 16);
      });
    }
    // copa: icosaedro irregular, facetado
    function clumpGeo(v, detail) {
      return geo('k' + v + '_' + detail, function () {
        var g = new THREE.IcosahedronGeometry(1, detail), P = g.attributes.position;
        for (var i = 0; i < P.count; i++) {
          var x = P.getX(i), y = P.getY(i), z = P.getZ(i);
          var k = 1 + 0.1 * Math.sin(5.1 * x + v * 1.7) * Math.sin(4.3 * y + v * 2.9) + 0.07 * Math.sin(6.7 * z + v * 4.1);
          P.setXYZ(i, x * k, y * k, z * k);
        }
        g.computeVertexNormals();
        return g;
      });
    }

    // =====================================================================
    // LOTES ESTÁTICOS (1 malha por material, cor nos vértices)
    // =====================================================================
    var batches = {}, batchOrder = [];
    var _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
    // o: { r:[rx,ry,rz], q:quaternion, s:[sx,sy,sz], p:pai, f:'r' recebe sombra,
    //      t:função de cor, uv:[ox,oy,sx,sy] }
    function add(g, ref, x, y, z, o) {
      o = o || {};
      var parent = o.p || city, m = ref.m || ref, f = o.f || '';
      var key = parent.uuid + '|' + m.uuid + '|' + f, b = batches[key];
      if (!b) { b = batches[key] = { parent: parent, m: m, f: f, items: [] }; batchOrder.push(b); }
      if (o.q) _q.copy(o.q);
      else { var r = o.r || [0, 0, 0]; _e.set(r[0], r[1], r[2]); _q.setFromEuler(_e); }
      var s = o.s || [1, 1, 1];
      _p.set(x, y, z); _s.set(s[0], s[1], s[2]);
      b.items.push({ g: g, mx: new THREE.Matrix4().compose(_p, _q, _s), c: ref.c, ao: ref.ao, t: o.t, uv: o.uv });
    }
    function box(w, h, d, ref, x, y, z, o) { add(boxGeo(w, h, d), ref, x, y, z, o); }
    var _up = new THREE.Vector3(0, 1, 0);
    function rod(a, b, r0, r1, ref, seg, parent) {
      var d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
      add(cylGeo(r1, r0, len, seg || 7), ref, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2,
        { q: new THREE.Quaternion().setFromUnitVectors(_up, d.normalize()), p: parent });
    }
    function flush() {
      var v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), out = [1, 1, 1];
      batchOrder.forEach(function (b) {
        var nv = 0, ni = 0;
        b.items.forEach(function (it) {
          var c = it.g.attributes.position.count;
          nv += c; ni += it.g.index ? it.g.index.count : c;
        });
        var pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
        var idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), vo = 0, io = 0;
        b.items.forEach(function (it) {
          var g = it.g, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, c = P.count, i, j;
          nm.getNormalMatrix(it.mx);
          for (i = 0; i < c; i++) {
            j = (vo + i) * 3;
            v.fromBufferAttribute(P, i).applyMatrix4(it.mx);
            n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
            pos[j] = v.x; pos[j + 1] = v.y; pos[j + 2] = v.z;
            nor[j] = n.x; nor[j + 1] = n.y; nor[j + 2] = n.z;
            out[0] = it.c ? it.c.r : 1; out[1] = it.c ? it.c.g : 1; out[2] = it.c ? it.c.b : 1;
            if (it.ao && n.y < 0.5) { // oclusão gravada: pé dos objetos e faces de baixo
              var k = 0.78 + 0.22 * clamp(v.y / 1.2, 0, 1);
              if (n.y < -0.5) k *= 0.74;
              out[0] *= k; out[1] *= k; out[2] *= k;
            }
            if (it.t) it.t(out, v, n, i);
            col[j] = out[0]; col[j + 1] = out[1]; col[j + 2] = out[2];
            if (U) {
              var a = U.getX(i), d = U.getY(i), q = it.uv;
              uv[(vo + i) * 2] = q ? q[0] + a * q[2] : a;
              uv[(vo + i) * 2 + 1] = q ? q[1] + d * q[3] : d;
            }
          }
          if (g.index) {
            for (i = 0; i < g.index.count; i++) idx[io + i] = g.index.getX(i) + vo;
            io += g.index.count;
          } else {
            for (i = 0; i < c; i++) idx[io + i] = vo + i;
            io += c;
          }
          vo += c;
        });
        var bg = new THREE.BufferGeometry();
        bg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        bg.setAttribute('color', new THREE.BufferAttribute(col, 3));
        bg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        bg.setIndex(new THREE.BufferAttribute(idx, 1));
        bg.computeBoundingSphere();
        b.m.vertexColors = true;
        var mesh = new THREE.Mesh(bg, b.m);
        mesh.castShadow = false;
        mesh.receiveShadow = b.f.indexOf('r') >= 0;
        mesh.renderOrder = b.m.userData.ro || 0;
        b.parent.add(mesh);
      });
      batches = {}; batchOrder = [];
    }

    // =====================================================================
    // MATERIAIS COMPARTILHADOS
    // =====================================================================
    function lam(o) { return new THREE.MeshLambertMaterial(o); }
    function palette(m, noAo) {
      var cache = {};
      return function (hex) {
        if (!cache[hex]) cache[hex] = { m: m, c: new THREE.Color(hex), ao: !noAo };
        return cache[hex];
      };
    }
    // transparência de cenário: nunca escreve profundidade, sempre antes dos golpes
    function ghost(m, order) {
      m.transparent = true; m.depthWrite = false; m.userData.ro = order;
      return m;
    }
    function decal(m) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; return m; }
    // balanço leve no vértice: x = amplitude pela UV, y = pela altura, z = velocidade
    function sway(m, a, b, sp) {
      var vec = new THREE.Vector3(a, b, sp);
      m.onBeforeCompile = function (sh) {
        sh.uniforms.uTime = uTime;
        sh.uniforms.uSway = { value: vec };
        sh.vertexShader = 'uniform float uTime;\nuniform vec3 uSway;\n' + sh.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n' +
          'float swK = uSway.x * (1.0 - uv.y) + uSway.y * clamp((position.y - 3.0) * 0.35, 0.0, 1.0);\n' +
          'float swP = uTime * uSway.z + position.z * 0.55 + position.x * 0.4;\n' +
          'transformed.x += sin(swP) * swK;\n' +
          'transformed.z += cos(swP * 0.8 + 1.3) * swK * 0.45;\n'
        );
      };
      return m;
    }

    var concreteTex = (function () {
      var g = ctx(256, 256), r = makeRng(77), k;
      rect(g, 0, 0, 256, 256, '#ebebe9');
      for (k = 0; k < 30; k++) spot(g, r() * 256, r() * 256, 12 + r() * 46, r() < 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.1)', 'rgba(128,128,128,0)');
      for (k = 0; k < 90; k++) rect(g, r() * 256, r() * 256, 1 + r() * 2.5, 1 + r() * 2, 'rgba(40,36,30,0.16)');
      grain(g, 26, 21);
      return tex(g, true);
    })();
    var sideTex = (function () {
      var g = ctx(256, 256), r = makeRng(55), k;
      rect(g, 0, 0, 256, 256, '#efede8');
      for (k = 0; k < 256; k += 32) rect(g, 0, k, 256, 2, 'rgba(0,0,0,0.05)');
      for (k = 0; k < 22; k++) {
        var x = r() * 256, l = 30 + r() * 150;
        rect(g, x, 0, 2 + r() * 6, l, lin(g, 0, 0, 0, l, ['rgba(60,50,40,0.13)', 'rgba(60,50,40,0)']));
      }
      grain(g, 20, 9);
      return tex(g, true);
    })();

    var mat = palette(lam({ color: 0xffffff }));
    var stone = palette(lam({ color: 0xffffff, map: concreteTex }));
    var side = palette(lam({ color: 0xffffff, map: sideTex }));
    var metal = palette(new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x55606a, shininess: 34 }));
    var gold = palette(new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x8a6a30, shininess: 46 }));
    var foliage = palette(sway(lam({ color: 0xffffff, flatShading: true }), 0, 0.07, 1.1), true);
    var cloth = palette(sway(lam({ color: 0xffffff, side: THREE.DoubleSide }), 0.07, 0, 1.9), true);
    var goldM = gold('#d6a436'), goldDk = gold('#a97a22'), blueM = mat('#2b66ab'), darkM = mat('#2a2d31');
    var railM = metal('#3d4247'), metalM = metal('#5a6168'), poleDk = metal('#1d2a2f');
    var sandM = stone('#d8bc86'), sandLt = stone('#e4d1a8'), sandDk = stone('#b89a64');

    // sombras projetadas, contato e luz derramada
    var shadeM = ghost(new THREE.MeshBasicMaterial({
      map: (function () {
        var g = ctx(64, 64);
        rect(g, 0, 0, 64, 64, 'rgba(24,34,70,0.40)');
        g.globalCompositeOperation = 'destination-out';
        rect(g, 0, 0, 5, 64, lin(g, 0, 0, 5, 0, ['rgba(0,0,0,1)', 'rgba(0,0,0,0)']));
        rect(g, 59, 0, 5, 64, lin(g, 64, 0, 59, 0, ['rgba(0,0,0,1)', 'rgba(0,0,0,0)']));
        rect(g, 0, 50, 64, 14, lin(g, 0, 64, 0, 50, ['rgba(0,0,0,1)', 'rgba(0,0,0,0)']));
        return tex(g);
      })()
    }), -11);
    var blobM = decal(ghost(new THREE.MeshBasicMaterial({
      map: (function () {
        var g = ctx(128, 128);
        var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, 'rgba(14,18,38,0.55)'); gr.addColorStop(0.55, 'rgba(14,18,38,0.3)'); gr.addColorStop(1, 'rgba(14,18,38,0)');
        rect(g, 0, 0, 128, 128, gr);
        return tex(g);
      })()
    }), -11));
    var dappleM = decal(ghost(new THREE.MeshBasicMaterial({
      map: (function () {
        var g = ctx(256, 256), r = makeRng(64), k;
        for (k = 0; k < 46; k++) {
          var a = r() * PI * 2, d = Math.sqrt(r()) * 84;
          spot(g, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 18 + r() * 24, 'rgba(16,22,44,0.30)', 'rgba(16,22,44,0)');
        }
        g.globalCompositeOperation = 'destination-out';
        for (k = 0; k < 26; k++) spot(g, 50 + r() * 156, 50 + r() * 156, 5 + r() * 9, 'rgba(0,0,0,0.75)', 'rgba(0,0,0,0)');
        return tex(g);
      })()
    }), -11));
    var aoM = decal(ghost(new THREE.MeshBasicMaterial({
      map: (function () {
        var g = ctx(64, 8);
        rect(g, 0, 0, 64, 8, lin(g, 0, 0, 64, 0, ['rgba(12,14,30,0)', 'rgba(12,14,30,0.44)']));
        return tex(g);
      })()
    }), -11));
    function groundBlob(m, w, d, x, y, z) { add(planeGeo(w, d), m, x, y, z, { r: [-HALF, 0, 0] }); }
    // sombra exata de uma laje saliente numa parede, com o sol do palco
    function wallShadow(x, z0, z1, y, d, maxDrop) {
      var drop = Math.min(d * 1.83, maxDrop || 9), sh = drop * 0.64;
      add(grid(1, 1, function (u, v, o) {
        o[1] = -drop * v; o[2] = z0 + (z1 - z0) * u + sh * v; o[4] = 1 - v;
      }, true), shadeM, x, y, 0);
    }

    // reflexo compartilhado: céu, nuvens e silhueta dos prédios opostos
    var reflC = (function () {
      var g = ctx(1024, 256), r = makeRng(1717), k;
      rect(g, 0, 0, 1024, 256, lin(g, 0, 0, 0, 256, ['#2c5f9f', '#74addf', '#c3def1']));
      for (k = 0; k < 60; k++) {
        var x = r() * 1024, y = 40 + r() * 110;
        spot(g, x, y, 18 + r() * 34, 'rgba(255,255,255,0.32)', 'rgba(255,255,255,0)');
      }
      for (var bx = 0; bx < 1024;) {
        var bw = 40 + r() * 80, bh = 50 + r() * 80;
        rect(g, bx, 256 - bh, bw, bh, 'rgba(58,82,110,' + (0.42 + r() * 0.2).toFixed(2) + ')');
        for (k = 0; k < 6; k++) rect(g, bx + 6 + r() * (bw - 16), 262 - bh + r() * (bh - 16), 7, 9, 'rgba(200,220,238,0.25)');
        bx += bw;
      }
      return g.canvas;
    })();

    // =====================================================================
    // CHÃO
    // =====================================================================
    var asphaltTex = (function () {
      var S = 1024, H = 2048, g = ctx(S, H, TS), r = makeRng(901), i, k;
      rect(g, 0, 0, S, H, '#474955');
      for (i = 0; i < 110; i++) {
        var bx = r() * S, by = r() * H, br = 60 + r() * 220, dk = r() < 0.55;
        for (k = -H; k <= H; k += H) {
          if (by + k + br < 0 || by + k - br > H) continue;
          spot(g, bx, by + k, br, dk ? 'rgba(18,18,28,0.12)' : 'rgba(150,152,168,0.08)', 'rgba(80,80,90,0)');
        }
      }
      function lane(x, w, a) { // faixas contínuas ao longo da rua
        var u = (x + 7) / 14 * S;
        rect(g, u - w, 0, w * 2, H, lin(g, u - w, 0, u + w, 0, ['rgba(16,16,24,0)', 'rgba(16,16,24,' + a + ')', 'rgba(16,16,24,0)']));
      }
      [-5.3, -1.9, 1.9, 5.3].forEach(function (x) { lane(x, 54, 0.24); });
      [-3.6, 3.6].forEach(function (x) { lane(x, 36, 0.15); });
      rect(g, 0, 0, 60, H, lin(g, 0, 0, 60, 0, ['rgba(10,10,14,0.52)', 'rgba(10,10,14,0)']));
      rect(g, S - 60, 0, 60, H, lin(g, S, 0, S - 60, 0, ['rgba(10,10,14,0.52)', 'rgba(10,10,14,0)']));
      // remendos com selante na borda
      for (i = 0; i < 5; i++) {
        var px = 100 + r() * 680, py = 120 + i * 380 + r() * 120, pw = 80 + r() * 110, ph = 90 + r() * 140;
        var p = [px, py, px + pw, py + (r() - 0.5) * 16, px + pw * (0.95 + r() * 0.1), py + ph, px + (r() - 0.5) * 16, py + ph * (0.95 + r() * 0.1)];
        poly(g, p, r() < 0.55 ? 'rgba(26,26,34,0.24)' : 'rgba(116,118,130,0.12)');
        g.strokeStyle = 'rgba(12,12,18,0.42)'; g.lineWidth = 4; g.stroke();
      }
      grain(g, 32, 77);
      // agregado: pedrinhas claras e escuras
      for (i = 0; i < 9000; i++) {
        var sz = 1 + r() * 2.2;
        rect(g, r() * S, r() * H, sz, sz, r() < 0.7 ? 'rgba(205,207,218,' + (0.1 + r() * 0.3).toFixed(2) + ')' : 'rgba(12,12,18,0.35)');
      }
      // trincas ramificadas
      g.lineCap = 'round';
      function crack(x, y, len, lw, a) {
        var forks = [], pts = [x, y], q;
        for (q = 0; q < len / 9; q++) {
          a += (r() - 0.5) * 0.9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; pts.push(x, y);
          if (r() < 0.13 && lw > 1.2) forks.push([x, y, len * 0.4, lw * 0.6, a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.6)]);
        }
        [[1.4, 'rgba(150,152,165,0.22)'], [0, 'rgba(14,14,18,0.76)']].forEach(function (s) {
          g.strokeStyle = s[1]; g.lineWidth = lw; g.beginPath();
          for (q = 0; q < pts.length; q += 2) g.lineTo(pts[q] + s[0], pts[q + 1] + s[0]);
          g.stroke();
        });
        forks.forEach(function (f) { crack(f[0], f[1], f[2], f[3], f[4]); });
      }
      for (i = 0; i < 20; i++) crack(130 + r() * 760, 140 + r() * 1760, 60 + r() * 130, 1.4 + r() * 1.8, r() * 6.28);
      g.strokeStyle = 'rgba(10,10,14,0.5)'; g.lineWidth = 7;
      for (i = 0; i < 5; i++) {
        var sx = 150 + r() * 720, sy = 100 + r() * 1600;
        g.beginPath(); g.moveTo(sx, sy);
        for (k = 0; k < 9; k++) { sx += (r() - 0.5) * 56; sy += 16 + r() * 20; g.lineTo(sx, sy); }
        g.stroke();
      }
      for (i = 0; i < 18; i++) {
        var ox = ((r() < 0.5 ? -3.6 : 3.6) + 7) / 14 * S + (r() - 0.5) * 60;
        spot(g, ox, 70 + r() * 1900, 18 + r() * 42, 'rgba(6,6,12,0.28)', 'rgba(6,6,12,0)');
      }
      // frenagem curta e curva
      for (i = 0; i < 4; i++) {
        var mx = 160 + r() * 640, my = 200 + r() * 1300, bend = (r() - 0.5) * 90;
        [0, 74].forEach(function (off) {
          g.strokeStyle = 'rgba(12,12,18,0.22)'; g.lineWidth = 15; g.beginPath(); g.moveTo(mx + off, my);
          g.quadraticCurveTo(mx + off + bend * 0.3, my + 120, mx + off + bend, my + 270); g.stroke();
        });
      }
      return tex(g, true);
    })();
    var sidewalkTex = (function () {
      var S = 512, T = 64, g = ctx(S, S), r = makeRng(313), x, y, k;
      rect(g, 0, 0, S, S, '#837d71');
      for (y = 0; y < 8; y++) {
        for (x = 0; x < 8; x++) {
          var X = x * T + 2, Y = y * T + 2, w = T - 3;
          rect(g, X, Y, w, w, shade(r() < 0.12 ? '#b3a996' : '#bdb7aa', (r() - 0.5) * 0.16));
          rect(g, X, Y, w, 2, 'rgba(255,255,255,0.2)'); rect(g, X, Y, 2, w, 'rgba(255,255,255,0.14)');
          rect(g, X, Y + w - 2, w, 2, 'rgba(0,0,0,0.14)'); rect(g, X + w - 2, Y, 2, w, 'rgba(0,0,0,0.12)');
          if (r() < 0.12) poly(g, [X, Y, X + 8 + r() * 12, Y, X, Y + 8 + r() * 12], 'rgba(90,84,74,0.55)');
        }
      }
      for (k = 0; k < 24; k++) spot(g, 30 + r() * 452, 30 + r() * 452, 10 + r() * 28, 'rgba(46,40,32,0.14)', 'rgba(46,40,32,0)');
      for (k = 0; k < 40; k++) rect(g, Math.floor(r() * 8) * T - 1, r() * S, 3, 5 + r() * 16, 'rgba(82,108,52,0.45)'); // musgo na junta
      g.strokeStyle = 'rgba(58,53,46,0.55)'; g.lineWidth = 1.2;
      for (k = 0; k < 8; k++) {
        var cx = 30 + r() * 452, cy = 30 + r() * 452;
        g.beginPath(); g.moveTo(cx, cy);
        for (var q = 0; q < 6; q++) { cx += (r() - 0.5) * 24; cy += (r() - 0.5) * 24; g.lineTo(cx, cy); }
        g.stroke();
      }
      grain(g, 22, 91);
      return tex(g, true);
    })();
    var asphaltM = lam({ map: asphaltTex }), sidewalkM = lam({ map: sidewalkTex });
    var curbM = lam({
      map: (function () {
        var g = ctx(64, 256), r = makeRng(23), k;
        rect(g, 0, 0, 64, 256, '#aaa699');
        for (k = 0; k < 14; k++) spot(g, r() * 64, r() * 256, 10 + r() * 24, 'rgba(50,45,38,0.16)', 'rgba(50,45,38,0)');
        rect(g, 0, 0, 64, 4, 'rgba(40,36,30,0.65)'); rect(g, 0, 4, 64, 2, 'rgba(255,255,255,0.3)');
        grain(g, 28, 12);
        return tex(g, true);
      })()
    });
    // variação ampla de tom: quebra qualquer repetição da textura
    function macro(amp) {
      return function (o, v) {
        var k = 1 + amp * (Math.sin(v.x * 0.31 + v.z * 0.17) * Math.sin(v.z * 0.083 + 1.3) + 0.6 * Math.sin(v.z * 0.231 + v.x * 0.52 + 2.1));
        o[0] *= k; o[1] *= k; o[2] *= k;
      };
    }
    var Z0 = -115, Z1 = 105, ZL = Z1 - Z0;
    add(grid(10, 110, function (u, v, o) {
      o[0] = -7 + 14 * u; o[2] = Z0 + ZL * v; o[3] = u; o[4] = o[2] / 28;
    }, true), asphaltM, 0, 0, 0, { f: 'r', t: macro(0.08) });
    [[-30, -7.2, 10], [7.2, 11.6, 3]].forEach(function (w) {
      add(grid(w[2], 73, function (u, v, o) {
        o[0] = w[0] + (w[1] - w[0]) * u; o[2] = Z0 + ZL * v; o[3] = o[0] / 8; o[4] = o[2] / 8;
      }, true), sidewalkM, 0, 0.15, 0, { f: 'r', t: macro(0.05) });
    });
    var CP = [[6.84, -0.02], [6.86, 0.12], [6.93, 0.175], [7.22, 0.175], [7.25, 0.14]];
    [1, -1].forEach(function (sd) {
      add(grid(4, 1, function (u, v, o) {
        var p = CP[Math.round(u * 4)];
        o[0] = p[0] * sd; o[1] = p[1]; o[2] = Z0 + ZL * v; o[3] = u; o[4] = o[2] / 2.4;
      }, sd > 0), curbM, 0, 0, 0, { f: 'r' });
    });

    // tinta gasta: o asfalto aparece por baixo
    var roadPaint = palette(decal(ghost(lam({
      map: (function () {
        var g = ctx(256, 256), r = makeRng(41), i;
        rect(g, 0, 0, 256, 256, '#f2f2ee'); grain(g, 26, 8);
        g.globalCompositeOperation = 'destination-out';
        rect(g, 0, 0, 256, 256, 'rgba(0,0,0,0.12)');
        for (i = 0; i < 900; i++) rect(g, r() * 256, r() * 256, 1 + r() * 3.5, 1 + r() * 3.5, 'rgba(0,0,0,' + (0.3 + r() * 0.6).toFixed(2) + ')');
        for (i = 0; i < 18; i++) spot(g, 20 + r() * 216, 20 + r() * 216, 8 + r() * 26, 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0)');
        g.strokeStyle = 'rgba(0,0,0,0.75)'; g.lineWidth = 1.4;
        for (i = 0; i < 14; i++) {
          var x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y);
          for (var k = 0; k < 6; k++) { x += (r() - 0.5) * 34; y += (r() - 0.5) * 34; g.lineTo(x, y); }
          g.stroke();
        }
        return tex(g, true);
      })()
    }), -12)), true);
    var paintR = makeRng(3131);
    function road(w, l, ref, x, z) {
      add(planeGeo(w, l), ref, x, 0.01, z, { r: [-HALF, 0, 0], f: 'r', uv: [paintR(), paintR(), w / 6, l / 6] });
    }
    var yel = roadPaint('#d9ae34'), whi = roadPaint('#e6e1cd'), i, k;
    for (i = -110; i < 102; i += 5) {
      if (i > 24 && i < 34) continue; // livre na faixa de pedestres
      road(0.2, 2.7, yel, -0.3, i); road(0.2, 2.7, yel, 0.3, i);
    }
    for (i = -6; i <= 6; i += 2) road(1.05, 3.6, whi, i, 29);
    road(13.4, 0.3, whi, 0, 25.6); road(13.4, 0.3, whi, 0, 32.4);
    road(0.15, ZL, whi, -6.5, (Z0 + Z1) / 2); road(0.15, ZL, whi, 6.5, (Z0 + Z1) / 2);

    var manholeM = decal(lam({
      alphaTest: 0.5,
      map: (function () {
        var g = ctx(256, 256), a, q;
        disc(g, 128, 128, 122, '#2d2e34'); disc(g, 128, 128, 112, '#5d5f66'); disc(g, 128, 128, 104, '#3c3d44');
        for (a = 0; a < 24; a++) {
          for (q = 1; q < 5; q++) {
            var t = a / 24 * PI * 2 + (q % 2) * 0.13;
            disc(g, 128 + Math.cos(t) * q * 23, 128 + Math.sin(t) * q * 23, 4.5, '#64666d');
          }
        }
        g.strokeStyle = '#64666d'; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 58, 0, PI * 2); g.stroke();
        disc(g, 60, 128, 7, '#15161a'); disc(g, 196, 128, 7, '#15161a');
        grain(g, 22, 13);
        return tex(g);
      })()
    }));
    [[3.2, 46], [-3.2, -18], [3.4, -42]].forEach(function (m) {
      add(planeGeo(1.5, 1.5), manholeM, m[0], 0.007, m[1], { r: [-HALF, 0, 0], f: 'r' });
    });
    var grateM = decal(lam({
      map: (function () {
        var g = ctx(64, 192);
        rect(g, 0, 0, 64, 192, '#54565c');
        for (var y = 10; y < 184; y += 15) { rect(g, 8, y, 48, 8, '#0f1013'); rect(g, 8, y + 8, 48, 2, '#7b7d84'); }
        grain(g, 18, 5);
        return tex(g);
      })()
    }));
    [-46, -12, 5, 41, 78].forEach(function (z) {
      add(planeGeo(0.55, 1.7), grateM, 6.5, 0.008, z, { r: [-HALF, 0, 0], f: 'r' });
      add(planeGeo(0.55, 1.7), grateM, -6.5, 0.008, z + 7, { r: [-HALF, 0, 0], f: 'r' });
    });

    // =====================================================================
    // FACHADAS
    // =====================================================================
    var CURT = ['#b8503f', '#dcb856', '#5f9a68', '#6d8fb3', '#d6cdbb'];
    function pane(g, ge, r, x, y, w, h, lit) {
      var q;
      if (lit) {
        rect(g, x, y, w, h, lin(g, 0, y, 0, y + h, ['#fbe3ae', '#dd9a52']));
        rect(g, x + w * 0.08, y + h * 0.7, w * 0.5, h * 0.05, 'rgba(96,58,28,0.6)'); // prateleira
        for (q = 0; q < 4; q++) rect(g, x + w * (0.11 + q * 0.1), y + h * 0.58, w * 0.07, h * 0.12, shade(CURT[q], -0.15));
        rect(g, x + w * 0.7, y, 1.5, h * 0.2, '#5a3a1e'); // luminária pendente
        poly(g, [x + w * 0.6, y + h * 0.28, x + w * 0.67, y + h * 0.18, x + w * 0.74, y + h * 0.18, x + w * 0.81, y + h * 0.28], '#fff2cc');
        spot(g, x + w * 0.7, y + h * 0.3, w * 0.24, 'rgba(255,248,220,0.7)', 'rgba(255,248,220,0)');
        if (ge) rect(ge, x, y, w, h, lin(ge, 0, y, 0, y + h, ['#c98d44', '#7a4519']));
      } else {
        g.drawImage(reflC, (x * 1.1 + y * 0.6) % 760, 0, Math.min(250, w * 2.6), 256, x, y, w, h);
        var kind = r();
        if (kind < 0.24) {
          var bh = h * (0.25 + r() * 0.5), bc = r() < 0.55 ? '#e2d9c6' : CURT[Math.floor(r() * 3)];
          g.globalAlpha = 0.88; rect(g, x, y, w, bh, bc); g.globalAlpha = 1;
          for (q = y + 3; q < y + bh; q += 4) rect(g, x, q, w, 1, 'rgba(40,30,20,0.22)');
          rect(g, x, y + bh - 2, w, 2, 'rgba(40,30,20,0.35)');
        } else if (kind < 0.4) {
          var cc = CURT[Math.floor(r() * CURT.length)];
          g.globalAlpha = 0.85; rect(g, x, y, w * 0.22, h, cc); rect(g, x + w * 0.78, y, w * 0.22, h, cc); g.globalAlpha = 1;
          for (q = 0; q < 3; q++) { rect(g, x + w * 0.07 * q, y, 1.5, h, 'rgba(0,0,0,0.2)'); rect(g, x + w * (0.8 + 0.07 * q), y, 1.5, h, 'rgba(0,0,0,0.2)'); }
        }
      }
      // brilho diagonal e sombra do vão (sol vem do alto, à esquerda)
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      poly(g, [x + w * 0.5, y, x + w * 0.72, y, x + w * 0.3, y + h, x + w * 0.08, y + h], 'rgba(255,255,255,' + (lit ? 0.07 : 0.13) + ')');
      g.restore();
      rect(g, x, y, w, Math.max(3, h * 0.09), 'rgba(12,18,34,0.42)');
      rect(g, x, y, Math.max(2, w * 0.09), h, 'rgba(12,18,34,0.3)');
    }

    var VT = [
      { skin: 'reboco', wr: 0.56, wh: 0.6, fr: '#e6e2d8', m: 2 },
      { skin: 'tijolo', wr: 0.5, wh: 0.62, fr: '#ebe6db', m: 3 },
      { skin: 'painel', wr: 0.7, wh: 0.56, fr: '#39434d', m: 3 },
      { skin: 'reboco', wr: 0.42, wh: 0.64, fr: '#e6e2d8', m: 2, shut: ['#4f7f6a', '#a5523f', '#4a6f9a'] }
    ];
    var WT = 0.16; // recuo do topo da janela, em fração do andar
    function facadeMat(c0, w, h, cols, fl, vt, seed, ppu) {
      var W = Math.min(1024, Math.round(w * ppu)), H = Math.min(1280, Math.round(h * ppu));
      var CW = W / cols, FH = H / fl, u = W / w, r = makeRng(seed);
      var g = ctx(W, H, TS), ge = ctx(W, H, 0.25), x, y, q, f;
      rect(ge, 0, 0, W, H, '#000');
      rect(g, 0, 0, W, H, lin(g, 0, 0, 0, H, [shade(c0, 0.04), shade(c0, -0.1)]));
      if (vt.skin === 'tijolo') {
        var bh = u * 0.17, bw = u * 0.42, row = 0;
        for (y = 0; y < H; y += bh, row++) {
          for (x = -(row % 2) * bw / 2; x < W; x += bw) rect(g, x + 0.7, y + 0.7, bw - 1.4, bh - 1.4, shade(c0, (r() - 0.62) * 0.3));
        }
      } else if (vt.skin === 'painel') {
        for (f = 0; f < fl; f++) {
          for (q = 0; q < cols; q++) {
            rect(g, q * CW + 1, f * FH + 1, CW - 2, FH - 2, shade(c0, (r() - 0.5) * 0.09));
            rect(g, q * CW, f * FH, 2, FH, 'rgba(0,0,0,0.2)'); rect(g, q * CW + 2, f * FH, 1, FH, 'rgba(255,255,255,0.22)');
          }
        }
      } else {
        for (q = 0; q < 40; q++) spot(g, r() * W, r() * H, u * (0.5 + r() * 1.6), r() < 0.5 ? 'rgba(255,250,235,0.1)' : 'rgba(80,66,46,0.09)', 'rgba(128,120,110,0)');
      }
      grain(g, 14, seed * 7 + 3);
      for (q = 0; q < cols * 4; q++) { // escorridos de chuva
        x = r() * W; y = H * (0.12 + r() * 0.45);
        rect(g, x, 0, 1.5 + r() * 5, y, lin(g, 0, 0, 0, y, ['rgba(56,46,32,0.17)', 'rgba(56,46,32,0)']));
      }
      var shutC = vt.shut ? vt.shut[Math.floor(r() * 3)] : null;
      for (f = 0; f < fl; f++) {
        y = f * FH;
        rect(g, 0, y + FH - u * 0.2, W, u * 0.2, shade(c0, -0.16)); rect(g, 0, y + FH - u * 0.2, W, 1.5, 'rgba(255,255,255,0.35)');
        rect(g, 0, y, W, u * 0.3, lin(g, 0, y, 0, y + u * 0.3, ['rgba(26,30,54,0.24)', 'rgba(26,30,54,0)']));
        for (q = 0; q < cols; q++) {
          var ww = CW * vt.wr, wh = FH * vt.wh, X = q * CW + (CW - ww) / 2, Y = y + FH * WT;
          if (shutC) {
            [X - ww * 0.42, X + ww * 1.06].forEach(function (sx) {
              rect(g, sx, Y, ww * 0.36, wh, shutC);
              for (var s = Y + 3; s < Y + wh - 2; s += 4) rect(g, sx + 2, s, ww * 0.36 - 4, 1.4, 'rgba(0,0,0,0.28)');
              rect(g, sx + ww * 0.36, Y + 3, 2.5, wh, 'rgba(20,24,44,0.3)');
            });
          }
          rect(g, X - 3, Y - 3, ww + 6, wh + 6, vt.fr);
          pane(g, ge, r, X, Y, ww, wh, r() < 0.13);
          for (var m = 1; m < vt.m; m++) rect(g, X + ww * m / vt.m - 1.3, Y, 2.6, wh, vt.fr);
          rect(g, X, Y + wh * 0.3, ww, 2.4, vt.fr);
          if (r() < 0.5) rect(g, X + ww * r() * 0.8, Y + wh + 6, 3 + r() * 5, FH * 0.2, 'rgba(56,46,32,0.14)');
        }
      }
      return lam({ map: tex(g), emissive: new THREE.Color(0xffffff), emissiveMap: tex(ge), emissiveIntensity: 0.4 });
    }

    // =====================================================================
    // VITRINES
    // =====================================================================
    var STORE = {
      '0': { frame: '#2c333b', wall: ['#f3dcae', '#c9935a'], floor: '#8b6540', prod: ['#b83a2c', '#2f7fb5', '#e0be45', '#2f9155', '#7d4a9c'], kick: '#7a756b' },
      '1': { frame: '#5b3a22', wall: ['#f0d2a0', '#bf8246'], floor: '#6e4a2c', prod: ['#7a5230', '#cf9558', '#e6d3ae', '#95602f', '#a63f2c'], kick: '#6d5a48' },
      '2': { frame: '#1f4a40', wall: ['#e2ecd2', '#a9c294'], floor: '#7d8064', prod: ['#cf4636', '#dd8f1f', '#4aa65c', '#dfe3dc', '#c9b93e'], kick: '#77756c' },
      arcano: { frame: '#2b1840', wall: ['#5d35a0', '#26104e'], floor: '#1b0c36', prod: ['#a87bff', '#69d0f0', '#eebf62', '#ea78cb', '#7fe3b2'], kick: '#3c2454', mystic: true },
      egypt: { frame: '#6b4f22', wall: ['#eccb86', '#b07c38'], floor: '#7c5a2c', prod: ['#cf9f34', '#1f6c8c', '#a8452e', '#e6d5a4'], kick: '#a98c5c', egypt: true }
    };
    function storeMat(kind) {
      return once('sf' + kind, function () {
        var P = STORE[kind], W = 768, H = 384, g = ctx(W, H), ge = ctx(W, H, 0.5), r = makeRng(kind.charCodeAt(0) * 331 + kind.length);
        rect(ge, 0, 0, W, H, '#000');
        rect(g, 0, 0, W, H, P.frame);
        rect(g, 0, H - 42, W, 42, P.kick);
        function item(x, base, h) {
          var c = P.prod[Math.floor(r() * P.prod.length)], t = r(), w = 9 + r() * 7;
          if (P.mystic) {
            if (t < 0.45) { // cristal
              poly(g, [x, base, x + 1, base - h * 0.6, x + w * 0.5, base - h * 1.15, x + w - 1, base - h * 0.6, x + w, base], c);
              poly(g, [x + w * 0.5, base, x + w * 0.5, base - h * 1.15, x + w - 1, base - h * 0.6, x + w, base], 'rgba(30,10,70,0.3)');
            } else if (t < 0.82) { // poção
              rect(g, x + w * 0.35, base - h, w * 0.3, h * 0.5, '#d9d3ef');
              disc(g, x + w / 2, base - w * 0.55, w * 0.58, c);
              disc(g, x + w * 0.35, base - w * 0.75, w * 0.14, 'rgba(255,255,255,0.75)');
              rect(g, x + w * 0.3, base - h - 3, w * 0.4, 4, '#8a5a2c');
            } else { rect(g, x, base - h, w * 0.7, h, shade(c, -0.35)); rect(g, x, base - h * 0.8, w * 0.7, 2, '#d9b45a'); }
            spot(ge, x + w / 2, base - h * 0.5, 15, shade(c, -0.1, 0.55), shade(c, 0, 0));
          } else if (t < 0.4) {
            rect(g, x, base - h, w, h, c); rect(g, x, base - h, w, 2, 'rgba(255,255,255,0.4)'); rect(g, x, base - h * 0.6, w, h * 0.25, 'rgba(255,255,255,0.25)');
          } else if (t < 0.7) {
            rect(g, x + 1, base - h * 0.68, w - 3, h * 0.68, c); rect(g, x + w * 0.32, base - h, w * 0.3, h * 0.4, shade(c, -0.2));
            rect(g, x + 2, base - h * 0.64, 2, h * 0.55, 'rgba(255,255,255,0.4)');
          } else {
            g.fillStyle = c; g.beginPath(); g.ellipse(x + w / 2, base - h * 0.3, w * 0.6, h * 0.32, 0, 0, PI * 2); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(x + w * 0.4, base - h * 0.42, w * 0.25, h * 0.09, 0, 0, PI * 2); g.fill();
          }
        }
        // sala em perspectiva: teto, piso, laterais e fundo com prateleiras
        function room(x, y, w, h, door) {
          var bx = x + w * 0.15, by = y + h * 0.13, bw = w * 0.7, bh = h * 0.6, X = x + w, Y = y + h, q, s;
          rect(g, x, y, w, h, P.wall[1]);
          poly(g, [x, y, X, y, bx + bw, by, bx, by], shade(P.wall[0], -0.25));
          poly(g, [x, Y, X, Y, bx + bw, by + bh, bx, by + bh], P.floor);
          poly(g, [x, y, bx, by, bx, by + bh, x, Y], shade(P.wall[1], -0.22));
          poly(g, [X, y, bx + bw, by, bx + bw, by + bh, X, Y], shade(P.wall[1], -0.08));
          rect(g, bx, by, bw, bh, lin(g, 0, by, 0, by + bh, P.wall));
          rect(ge, x, y, w, h, lin(ge, 0, y, 0, y + h, [shade(P.wall[0], -0.55), shade(P.wall[1], -0.75)]));
          if (!door) {
            for (s = 1; s <= 3; s++) {
              var sy = by + bh * s / 3 - 3;
              rect(g, bx + 4, sy - bh / 3 + 6, bw - 8, bh / 3 - 6, 'rgba(40,20,10,0.16)');
              for (q = bx + 8; q < bx + bw - 18; q += 12 + r() * 9) item(q, sy, 15 + r() * 20);
              rect(g, bx + 4, sy, bw - 8, 4, shade(P.frame, 0.12)); rect(g, bx + 4, sy + 4, bw - 8, 4, 'rgba(0,0,0,0.25)');
              // prateleiras laterais fugindo para o fundo
              var e0 = y + h * (0.1 + s * 0.24), e1 = by + bh * s / 3;
              poly(g, [x, e0, bx, e1 - 3, bx, e1 + 1, x, e0 + 7], shade(P.frame, 0.2));
              poly(g, [X, e0, bx + bw, e1 - 3, bx + bw, e1 + 1, X, e0 + 7], shade(P.frame, 0.2));
            }
            // bancada na frente
            rect(g, x + w * 0.08, Y - 34, w * 0.84, 34, shade(P.floor, -0.25)); rect(g, x + w * 0.06, Y - 40, w * 0.88, 7, shade(P.floor, 0.18));
            for (q = x + w * 0.1; q < x + w * 0.84; q += 19 + r() * 15) item(q, Y - 40, 24 + r() * 22);
          }
          for (q = 0; q < (door ? 1 : 3); q++) {
            var lx = door ? x + w / 2 : x + w * (0.25 + q * 0.25);
            rect(g, lx - 1, y, 2, 22, 'rgba(20,14,10,0.8)');
            disc(g, lx, y + 26, 6, P.mystic ? '#d9c2ff' : '#ffeec2');
            spot(g, lx, y + 28, 42, P.mystic ? 'rgba(178,130,255,0.42)' : 'rgba(255,236,180,0.4)', 'rgba(255,220,170,0)');
            spot(ge, lx, y + 28, 40, P.mystic ? 'rgba(150,95,255,0.7)' : 'rgba(230,180,105,0.6)', 'rgba(0,0,0,0)');
          }
          rect(g, x, y, w, 16, lin(g, 0, y, 0, y + 16, ['rgba(8,10,20,0.6)', 'rgba(8,10,20,0)']));
          rect(g, x, y, 10, h, lin(g, x, 0, x + 10, 0, ['rgba(8,10,20,0.5)', 'rgba(8,10,20,0)']));
        }
        room(18, 46, 282, 290, false); room(468, 46, 282, 290, false);
        room(318, 50, 132, 334, true);
        // porta dupla
        g.strokeStyle = P.frame; g.lineWidth = 11; g.strokeRect(318, 50, 132, 340);
        rect(g, 380, 50, 9, 334, P.frame); rect(g, 318, 318, 132, 66, shade(P.frame, 0.1));
        rect(g, 324, 324, 54, 52, shade(P.frame, 0.22)); rect(g, 390, 324, 54, 52, shade(P.frame, 0.22));
        var hd = P.egypt || P.mystic ? '#d9a93a' : '#cfd3d6';
        rect(g, 368, 180, 6, 74, hd); rect(g, 395, 180, 6, 74, hd);
        if (P.egypt) { ankh(g, 350, 120, 40, '#d9a93a'); ankh(g, 419, 120, 40, '#d9a93a'); }
        if (P.mystic) { crescent(g, 350, 120, 15, '#d9b45a'); star(g, 419, 120, 15, 5, '#d9b45a'); }
        grain(g, 9, 5);
        return lam({ map: tex(g), emissive: new THREE.Color(0xffffff), emissiveMap: tex(ge), emissiveIntensity: P.mystic ? 0.75 : 0.45 });
      });
    }
    var glassM = ghost(new THREE.MeshBasicMaterial({
      map: (function () {
        var g = ctx(256, 256);
        g.globalAlpha = 0.24; g.drawImage(reflC, 120, 0, 420, 256, 0, 0, 256, 256); g.globalAlpha = 1;
        g.globalCompositeOperation = 'destination-out';
        rect(g, 0, 0, 256, 256, lin(g, 0, 0, 0, 256, ['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']));
        g.globalCompositeOperation = 'source-over';
        poly(g, [70, 0, 122, 0, 10, 256, -42, 256], 'rgba(255,255,255,0.15)');
        poly(g, [140, 0, 156, 0, 44, 256, 28, 256], 'rgba(255,255,255,0.1)');
        poly(g, [214, 0, 250, 0, 138, 256, 102, 256], 'rgba(255,255,255,0.08)');
        return tex(g);
      })()
    }), -9);

    var FX = 11.5, SH = 4.6; // plano da fachada e altura da vitrine (2,3 m no mundo)
    function storefront(kind, z, W) {
      var P = STORE[kind], fr = mat(P.frame), y0 = 0.15, px = W / 768;
      function zu(u) { return z + (u - 384) * px; }
      add(planeGeo(W, SH), storeMat(kind), FX - 0.06, y0 + SH / 2, z, { r: [0, -HALF, 0] });
      // caixilho em volume: o interior fica recuado atrás do vidro
      box(0.4, 0.55, W, fr, FX - 0.23, y0 + SH - 0.275, z);
      [[9, 18], [309, 18], [459, 18], [759, 18]].forEach(function (m) { box(0.4, SH, m[1] * px, fr, FX - 0.23, y0 + SH / 2, zu(m[0])); });
      [159, 609].forEach(function (u) {
        box(0.44, 0.5, 300 * px, stone(P.kick), FX - 0.22, y0 + 0.25, zu(u));
        box(0.5, 0.07, 300 * px, fr, FX - 0.25, y0 + 0.53, zu(u));
        box(0.07, SH - 1, 0.06, fr, FX - 0.33, y0 + SH / 2, zu(u));
        add(planeGeo(282 * px, 3.5), glassM, FX - 0.31, 2.4, zu(u), { r: [0, -HALF, 0] });
      });
      if (P.mystic || P.egypt) box(0.05, 0.07, W, goldM, FX - 0.45, y0 + SH - 0.5, z);
      box(0.9, 0.06, 150 * px, stone('#8f897d'), FX - 0.45, 0.17, z); // soleira
    }

    // toldo de lona com caimento, gomo a gomo, e barra recortada que balança
    function awning(a, b, z, len, y0) {
      var n = Math.max(7, Math.round(len / 0.62)); if (n % 2 === 0) n++;
      var sw = len / n, d = 1.75, drop = 0.72, xa = FX - 0.4;
      var top = geo('awT', function () {
        return grid(2, 6, function (u, v, o) {
          o[0] = -d * v; o[1] = -drop * v - (0.08 + 0.035 * Math.sin(PI * u)) * Math.sin(PI * v); o[2] = u - 0.5; o[4] = 1;
        }, true);
      });
      var val = geo('awV', function () {
        return grid(6, 2, function (u, v, o) { o[1] = -(0.24 + 0.17 * Math.sin(PI * u)) * v; o[2] = u - 0.5; o[4] = 1 - v; }, true);
      });
      for (var q = 0; q < n; q++) {
        var c = cloth(q % 2 ? b : a), zz = z - len / 2 + (q + 0.5) * sw;
        add(top, c, xa, y0, zz, { s: [1, 1, sw], t: function (o, v) { var s = 0.86 + 0.14 * clamp((xa - v.x) / d, 0, 1); o[0] *= s; o[1] *= s; o[2] *= s; } });
        add(val, c, xa - d, y0 - drop, zz, { s: [1, 1, sw], t: function (o) { o[0] *= 0.88; o[1] *= 0.88; o[2] *= 0.88; } });
      }
      box(0.1, 0.12, len + 0.08, metalM, xa + 0.02, y0 + 0.02, z);
      rod([xa - d, y0 - drop, z - len / 2], [xa - d, y0 - drop, z + len / 2], 0.03, 0.03, metalM, 6);
      [-1, 1].forEach(function (sd) {
        var ze = z + sd * (len / 2 - 0.03);
        rod([xa, y0 - 0.02, ze], [xa - d, y0 - drop, ze], 0.03, 0.03, metalM, 6);
        rod([xa, y0 - 1.15, ze], [xa - d * 0.92, y0 - drop, ze], 0.028, 0.028, metalM, 6);
      });
      wallShadow(FX - 0.47, z - len / 2, z + len / 2, y0 - 0.05, d, 3.1);
      groundBlob(blobM, 2.6, len + 1.2, 10.6, 0.157, z + 0.6);
    }

    // =====================================================================
    // PLACAS
    // =====================================================================
    function signMat(t) {
      return lam({ map: t, emissive: new THREE.Color(0xffffff), emissiveMap: t, emissiveIntensity: 0.16 });
    }
    function signTex(txt, w, h, bg, fg, deco) {
      var W = 1024, H = Math.max(96, Math.round(W * h / w)), g = ctx(W, H), rd = H * (deco === 'street' ? 0.12 : 0.07), pad = 60;
      g.fillStyle = shade(bg, -0.5); rrect(g, 0, 0, W, H, rd); g.fill();
      g.fillStyle = lin(g, 0, 0, 0, H, [shade(bg, 0.12), bg, shade(bg, -0.14)]); rrect(g, 6, 6, W - 12, H - 12, rd - 4); g.fill();
      grain(g, 9, 3);
      var lw = Math.max(6, H * 0.035);
      g.strokeStyle = fg; g.lineWidth = lw; rrect(g, 18, 18, W - 36, H - 36, Math.max(4, rd - 14)); g.stroke();
      g.globalAlpha = 0.4; g.lineWidth = 2; rrect(g, 24 + lw, 24 + lw, W - 48 - 2 * lw, H - 48 - 2 * lw, Math.max(2, rd - 22)); g.stroke(); g.globalAlpha = 1;
      if (deco === 'arcano') {
        crescent(g, 104, H / 2, H * 0.21, '#7b4bc0'); star(g, W - 104, H / 2, H * 0.21, 5, '#b8862b');
        star(g, 168, H * 0.28, H * 0.06, 4, '#b8862b'); star(g, W - 172, H * 0.74, H * 0.06, 4, '#7b4bc0');
        pad = 205;
      } else if (deco === 'street') {
        [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]].forEach(function (p) { disc(g, p[0], p[1], 7, 'rgba(255,255,255,0.85)'); });
        pad = 80;
      }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      var L = txt.split('\n'), rgb = hexRgb(fg), light = rgb[0] + rgb[1] + rgb[2] > 380;
      g.font = '800 ' + Math.round((H * 0.86) / (L.length + 0.6)) + 'px "Trebuchet MS", "Segoe UI", Roboto, Arial, sans-serif';
      L.forEach(function (t, q) {
        var ty = H * (q + 1) / (L.length + 1);
        g.fillStyle = light ? 'rgba(0,0,0,0.38)' : 'rgba(255,255,255,0.55)';
        g.fillText(t, W / 2 + 3, ty + 3, W - pad * 2);
        g.fillStyle = fg; g.fillText(t, W / 2, ty, W - pad * 2);
      });
      g.save(); rrect(g, 6, 6, W - 12, H - 12, rd - 4); g.clip();
      rect(g, 0, 0, W, H * 0.5, lin(g, 0, 0, 0, H * 0.5, ['rgba(255,255,255,0.16)', 'rgba(255,255,255,0)']));
      g.restore();
      return tex(g);
    }

    // =====================================================================
    // PRÉDIOS
    // =====================================================================
    var drnd = makeRng(20261219);
    var AWN = [['#b63a2c', '#ece6da'], ['#1f6f5c', '#e8e0cb'], ['#2a5ca8', '#e9e9e4']];
    function rooftop(w, h, z) {
      box(4.6, 1.7, 3.6, stone('#a8a49a'), 17.5, h + 0.85, z + (drnd() - 0.5) * 2);
      box(0.1, 1.2, 0.8, darkM, 15.18, h + 0.7, z);
      var n = 1 + Math.floor(drnd() * 3), q, l;
      for (q = 0; q < n; q++) { // condensadoras
        var ax = 13.4 + drnd() * 1.2, az = z - w / 2 + 1.4 + drnd() * (w - 2.8);
        box(1.1, 0.85, 1.4, stone('#c3c7c9'), ax, h + 0.55, az);
        add(cylGeo(0.36, 0.36, 0.07, 12), darkM, ax, h + 1.0, az);
        add(cylGeo(0.3, 0.3, 0.05, 12), darkM, ax - 0.56, h + 0.55, az, { r: [0, 0, HALF] });
        for (l = -1; l <= 1; l += 2) box(1.0, 0.14, 0.1, darkM, ax, h + 0.07, az + l * 0.5);
      }
      if (drnd() < 0.6) { // caixa d'água
        var tx = 15.2 + drnd() * 1.4, tz = z + (drnd() < 0.5 ? -1 : 1) * (w / 2 - 1.8);
        for (l = 0; l < 4; l++) rod([tx + (l % 2 ? 0.8 : -0.8), h, tz + (l < 2 ? 0.8 : -0.8)], [tx + (l % 2 ? 0.65 : -0.65), h + 1.7, tz + (l < 2 ? 0.65 : -0.65)], 0.06, 0.06, darkM, 5);
        add(cylGeo(1.05, 1.05, 1.8, 14), stone('#8c7358'), tx, h + 2.6, tz);
        [2.0, 2.6, 3.2].forEach(function (yy) { add(cylGeo(1.08, 1.08, 0.07, 14), railM, tx, h + yy, tz); });
        add(cylGeo(0.05, 1.2, 0.75, 14), stone('#5c5148'), tx, h + 3.87, tz);
      }
      if (drnd() < 0.6) { // antena
        var an = z + (drnd() - 0.5) * (w - 2);
        rod([14.4, h, an], [14.4, h + 3.8, an], 0.05, 0.03, railM, 5);
        for (l = 0; l < 4; l++) box(0.04, 0.04, 1.5 - l * 0.28, railM, 14.4, h + 2.3 + l * 0.38, an);
      }
    }
    function pot(x, y, z, s, flower) {
      add(cylGeo(0.3 * s, 0.2 * s, 0.45 * s, 10), stone('#a8603f'), x, y + 0.22 * s, z);
      add(clumpGeo(1, 1), foliage('#4a9240'), x, y + 0.72 * s, z, { s: [0.4 * s, 0.38 * s, 0.4 * s], t: leafTint(y + 0.72 * s, 0.4 * s, 11) });
      if (flower) {
        for (var q = 0; q < 4; q++) add(clumpGeo(2, 0), foliage(flower), x - 0.18 * s, y + (0.7 + drnd() * 0.3) * s, z + (drnd() - 0.5) * 0.6 * s, { s: [0.1, 0.1, 0.1] });
      }
    }
    function leafTint(cy, rad, seed) {
      var kf = 1;
      return function (o, v, n, idx) {
        if (idx % 3 === 0) { seed = (seed * 16807) % 2147483647; kf = 0.9 + 0.2 * seed / 2147483647; }
        var h = clamp((v.y - cy) / rad, -1.2, 1.2);
        var l = clamp(0.78 + 0.22 * h + 0.17 * (-n.x * 0.42 - n.z * 0.49 + n.y * 0.77), 0.46, 1.16) * kf;
        o[0] *= l * (1 + 0.1 * h); o[1] *= l; o[2] *= l * (1 - 0.12 * h);
      };
    }

    function building(sp, z, idx) {
      var w = sp.w, h = sp.h, near = Math.abs(z - 18) < 36, arc = sp.deco === 'arcano', q, f, m;
      var gf = sp.sg ? 7.7 : 5.75, fl = Math.max(3, Math.round((h - gf) / 3.9)), cols = Math.max(2, Math.round(w / 2.7));
      var fh = (h - gf) / fl, cw = w / cols, vt = VT[sp.vt];
      var trim = arc ? mat('#3a2160') : stone(sp.trim || '#a39c8e');
      box(11.96, h, w, side(sp.c), 17.52, h / 2, z);
      var fp = new THREE.Mesh(new THREE.PlaneGeometry(w, h - gf), facadeMat(sp.c, w, h - gf, cols, fl, vt, 1000 + idx * 137 + Math.round((z + 300) * 7), near ? 54 : 28));
      fp.position.set(FX, gf + (h - gf) / 2, z); fp.rotation.y = -HALF;
      city.add(fp);
      // térreo
      storefront(arc ? 'arcano' : String(idx % 3), z, w * 0.86);
      [-1, 1].forEach(function (sd) {
        var pz = z + sd * w * 0.465;
        box(0.5, 5.0, w * 0.07, trim, FX - 0.25, 2.55, pz);
        box(0.62, 0.4, w * 0.07 + 0.12, arc ? goldDk : stone('#8a8376'), FX - 0.31, 0.35, pz);
        box(0.62, 0.22, w * 0.07 + 0.14, arc ? goldM : trim, FX - 0.31, 4.95, pz);
      });
      box(0.62, 0.36, w, trim, FX - 0.31, 5.25, z);
      box(0.78, 0.14, w, arc ? goldM : stone('#bdb6a8'), FX - 0.39, 5.5, z);
      wallShadow(FX - 0.02, z - w / 2, z + w / 2, gf + 0.02, 0.1, 0.2);
      if (arc) awning('#4b2a7a', '#cfa84e', z, w * 0.84, 4.98);
      else if (sp.aw !== undefined) { var A = AWN[sp.aw]; awning(A[0], A[1], z, w * 0.84, 4.98); }
      // relevo da fachada: pilastras, faixas de laje, peitoris e vergas
      if (near) {
        for (q = 0; q <= cols; q++) box(0.14, h - gf, 0.24, side(sp.c), FX - 0.07, gf + (h - gf) / 2, clamp(z - w / 2 + q * cw, z - w / 2 + 0.12, z + w / 2 - 0.12));
        for (f = 0; f < fl; f++) {
          box(0.2, 0.2, w, trim, FX - 0.1, gf + f * fh + 0.1, z);
          var yT = gf + (f + 1) * fh - fh * WT, yB = yT - fh * vt.wh;
          for (q = 0; q < cols; q++) {
            var wz = z - w / 2 + (q + 0.5) * cw, ww = cw * vt.wr;
            box(0.3, 0.11, ww + 0.3, stone('#cfc9bb'), FX - 0.15, yB - 0.08, wz);
            box(0.2, 0.15, ww + 0.24, stone('#cfc9bb'), FX - 0.1, yT + 0.12, wz);
            m = drnd();
            if (m < 0.16) { // floreira
              box(0.4, 0.3, ww * 0.9, stone('#8d5a3c'), FX - 0.36, yB + 0.1, wz);
              for (var fl2 = 0; fl2 < 4; fl2++) {
                add(clumpGeo(fl2, 0), foliage(['#4a9240', '#5da948'][fl2 % 2]), FX - 0.38, yB + 0.33, wz + (fl2 - 1.5) * ww * 0.2, { s: [0.22, 0.2, 0.22], t: leafTint(yB + 0.33, 0.2, 40 + fl2) });
                add(clumpGeo(fl2, 0), foliage(['#c8453a', '#e0b13c', '#d9789e'][(q + f) % 3]), FX - 0.52, yB + 0.4, wz + (fl2 - 1.4) * ww * 0.2, { s: [0.09, 0.09, 0.09] });
              }
            } else if (m < 0.25) { // condensadora em suporte
              box(0.5, 0.55, 0.85, stone('#c6cacc'), FX - 0.36, yB - 0.55, wz);
              add(cylGeo(0.2, 0.2, 0.04, 12), darkM, FX - 0.62, yB - 0.55, wz - 0.1, { r: [0, 0, HALF] });
              wallShadow(FX - 0.15, wz - 0.42, wz + 0.42, yB - 0.82, 0.4, 0.5);
            }
          }
        }
      }
      // sacadas
      for (f = 1; f < fl; f += 2) {
        if (drnd() < 0.3) continue;
        var by = gf + f * fh, bl = w * 0.6, n = Math.max(6, Math.round(bl / 0.36)), bx = FX - 1.62;
        box(1.7, 0.22, bl, stone('#c4bfb3'), FX - 0.85, by + 0.1, z);
        box(1.76, 0.07, bl + 0.1, stone('#d2ccbf'), FX - 0.88, by + 0.24, z);
        [-0.36, 0.36].forEach(function (s) { box(1.1, 0.3, 0.2, stone('#aaa497'), FX - 0.55, by - 0.14, z + bl * s); });
        box(0.09, 0.07, bl, railM, bx, by + 1.32, z); box(0.05, 0.05, bl, railM, bx, by + 0.42, z);
        [-1, 1].forEach(function (s) {
          box(1.6, 0.07, 0.07, railM, FX - 0.82, by + 1.32, z + s * bl / 2);
          for (var p = 0; p < 4; p++) box(0.035, 1.05, 0.035, railM, FX - 0.25 - p * 0.4, by + 0.8, z + s * bl / 2);
        });
        for (q = 0; q <= n; q++) box(0.035, 1.05, 0.035, railM, bx, by + 0.8, z - bl / 2 + q * bl / n);
        pot(FX - 1.2, by + 0.27, z - bl * (0.2 + drnd() * 0.2), 1.1, drnd() < 0.5 ? '#d9789e' : null);
        pot(FX - 1.2, by + 0.27, z + bl * (0.15 + drnd() * 0.25), 0.9, drnd() < 0.5 ? '#e0b13c' : null);
        wallShadow(FX - 0.16, z - bl / 2, z + bl / 2, by, 1.7, fh * 0.75);
      }
      // cornija e platibanda
      box(0.55, 0.3, w, trim, FX - 0.2, h - 0.15, z);
      box(0.8, 0.16, w, stone('#cfc9bb'), FX - 0.32, h + 0.08, z);
      if (near) for (q = 0; q < Math.floor(w / 0.55); q++) box(0.24, 0.2, 0.24, trim, FX - 0.4, h - 0.36, z - w / 2 + 0.3 + q * 0.55);
      box(0.4, 0.85, w, side(sp.c), FX + 0.18, h + 0.5, z);
      box(0.52, 0.1, w, stone('#bdb6a8'), FX + 0.16, h + 0.96, z);
      wallShadow(FX - 0.15, z - w / 2, z + w / 2, h - 0.3, 0.6, 0.9);
      rooftop(w, h, z);

      if (sp.sg) {
        var sw = Math.min(w * 0.72, 7.2), sy = 6.55;
        box(0.16, 1.86, sw + 0.26, mat('#231633'), FX - 0.12, sy, z);
        box(0.1, 0.07, sw + 0.3, goldM, FX - 0.24, sy + 0.92, z); box(0.1, 0.07, sw + 0.3, goldM, FX - 0.24, sy - 0.92, z);
        add(planeGeo(sw, 1.66), signMat(signTex(sp.sg[0], sw, 1.66, sp.sg[1], sp.sg[2], sp.deco)), FX - 0.22, sy, z, { r: [0, -HALF, 0] });
        [-0.32, 0.32].forEach(function (s) { // luminárias pescoço de ganso
          rod([FX, sy + 1.05, z + sw * s], [FX - 0.75, sy + 1.3, z + sw * s], 0.03, 0.03, metalM, 6);
          add(cylGeo(0.07, 0.2, 0.2, 10), mat('#2e3338'), FX - 0.78, sy + 1.2, z + sw * s);
        });
      }
      if (arc) arcanoDetails(z, w);
    }

    // ---- Loja Arcano: cristais, orbe, lanternas e luz roxa contida ----
    var arcGlowM = lam({ color: 0xffffff, emissive: new THREE.Color(0x7a45e0), emissiveIntensity: 0.5 });
    var arcGlow = palette(arcGlowM, true);
    var haloM = ghost(new THREE.MeshBasicMaterial({
      blending: THREE.AdditiveBlending, opacity: 0.3, fog: false,
      map: (function () { var g = ctx(64, 64); spot(g, 32, 32, 32, 'rgba(165,110,255,0.9)', 'rgba(90,40,200,0)'); return tex(g); })()
    }), -8);
    var spillM = decal(ghost(new THREE.MeshBasicMaterial({
      map: (function () { var g = ctx(64, 64); spot(g, 32, 32, 32, 'rgba(122,70,215,0.34)', 'rgba(122,70,215,0)'); return tex(g); })()
    }), -10));
    function arcanoDetails(z, w) {
      var r = makeRng(666), W = w * 0.86, px = W / 768, q;
      [159, 609].forEach(function (u, side2) {
        var zc = z + (u - 384) * px;
        for (q = 0; q < 7; q++) {
          if (q === 3) continue;
          var ch = 0.35 + r() * 0.55, cz = zc + (q - 3) * 0.4;
          add(cylGeo(0.0, 0.11, ch, 6), arcGlow(['#a87bff', '#69d0f0', '#ea78cb', '#8d5cf0'][q % 4]), FX - 0.2, 0.7 + ch / 2, cz, { r: [0, r() * 3, (r() - 0.5) * 0.2] });
          add(cylGeo(0.0, 0.07, ch * 0.6, 6), arcGlow('#c9a8ff'), FX - 0.2, 0.7 + ch * 0.28, cz + 0.12, { r: [0.22, 0, 0] });
        }
        if (side2) { // orbe em pedestal
          add(cylGeo(0.1, 0.19, 0.3, 10), goldM, FX - 0.2, 0.85, zc);
          add(sphereGeo(), arcGlow('#b79aff'), FX - 0.2, 1.2, zc, { s: [0.14, 0.24, 0.24] });
        } else { // lua em pedestal
          add(cylGeo(0.05, 0.19, 0.3, 10), goldM, FX - 0.2, 0.85, zc);
          add(geo('moon1', function () { return new THREE.TorusGeometry(0.24, 0.055, 8, 22, 4.5); }), goldM, FX - 0.2, 1.24, zc, { r: [0, -HALF, 0.9] });
        }
      });
      // crescente dourado apoiado sobre a placa
      box(0.2, 0.2, 0.7, goldDk, FX - 0.14, 7.55, z);
      add(geo('moon2', function () { return new THREE.TorusGeometry(0.44, 0.09, 8, 26, 4.5); }), goldM, FX - 0.16, 8.05, z, { r: [0, -HALF, 0.9] });
      [-1, 1].forEach(function (s) {
        var lz = z + s * w * 0.465, lx = FX - 0.92;
        rod([FX - 0.5, 4.35, lz], [lx, 4.35, lz], 0.04, 0.04, goldDk, 6);
        rod([FX - 0.5, 3.95, lz], [lx + 0.1, 4.33, lz], 0.03, 0.03, goldDk, 6);
        rod([lx, 4.35, lz], [lx, 4.12, lz], 0.02, 0.02, goldDk, 5);
        add(cylGeo(0.03, 0.27, 0.22, 6), mat('#24132f'), lx, 4.05, lz);
        add(cylGeo(0.2, 0.15, 0.5, 6), arcGlow('#cdb0ff'), lx, 3.69, lz);
        for (q = 0; q < 6; q++) {
          var a = q * PI / 3;
          rod([lx + Math.sin(a) * 0.15, 3.44, lz + Math.cos(a) * 0.15], [lx + Math.sin(a) * 0.21, 3.94, lz + Math.cos(a) * 0.21], 0.016, 0.016, goldDk, 4);
        }
        add(cylGeo(0.17, 0.08, 0.12, 6), goldDk, lx, 3.38, lz);
        add(planeGeo(1.7, 1.7), haloM, lx - 0.26, 3.7, lz, { r: [0, -HALF, 0] });
        groundBlob(spillM, 2.4, 2.4, 10.2, 0.16, lz);
      });
      groundBlob(spillM, 3.4, 8.4, 10.0, 0.161, z);
      pot(9.9, 0.15, z - 1.75, 1.5, '#9b6be0'); pot(9.9, 0.15, z + 1.75, 1.5, '#9b6be0');
    }

    // =====================================================================
    // RUNA DOS HOMENS
    // =====================================================================
    var glyphStoneM = lam({
      map: (function () {
        var g = ctx(512, 512), r = makeRng(808), q, y;
        rect(g, 0, 0, 512, 512, '#d3b67f');
        for (q = 0; q < 26; q++) spot(g, r() * 512, r() * 512, 24 + r() * 60, r() < 0.5 ? 'rgba(110,78,34,0.16)' : 'rgba(255,240,200,0.18)', 'rgba(200,170,120,0)');
        grain(g, 22, 17);
        for (q = 0; q < 4; q++) {
          rect(g, q * 128 + 12, 0, 3, 512, 'rgba(84,56,22,0.55)'); rect(g, q * 128 + 113, 0, 3, 512, 'rgba(84,56,22,0.55)');
          for (y = 0; y < 6; y++) carved(g, q * 128 + 64, 44 + y * 85, 62, Math.floor(r() * 10));
        }
        return tex(g);
      })()
    });
    function egyptFacade() {
      var U = 1024 / 12, W = 1024, H = Math.round(20 * U), g = ctx(W, H, TS), r = makeRng(1922), x, y, q, row = 0;
      function Y(v) { return H - v * U; }
      rect(g, 0, 0, W, H, '#8d713f');
      // cantaria: blocos irregulares com aresta de luz, junta e lascas
      for (y = 0; y < H; row++) {
        var bh = 36 + (row % 3) * 5;
        for (x = -(row % 2) * 58; x < W;) {
          var bw = 84 + r() * 62;
          rect(g, x + 1.5, y + 1.5, bw - 3, bh - 3, shade('#c8ab72', (r() - 0.5) * 0.24));
          rect(g, x + 1.5, y + 1.5, bw - 3, 2.5, 'rgba(255,240,200,0.42)'); rect(g, x + 1.5, y + 1.5, 2, bh - 3, 'rgba(255,240,200,0.25)');
          rect(g, x + 1.5, y + bh - 5, bw - 3, 3.5, 'rgba(70,46,18,0.3)');
          if (r() < 0.16) { var cs = 6 + r() * 12; poly(g, [x + bw - 2, y + 2, x + bw - 2 - cs, y + 2, x + bw - 2, y + 2 + cs], 'rgba(96,70,34,0.7)'); }
          x += bw;
        }
        y += bh;
      }
      for (q = 0; q < 60; q++) spot(g, r() * W, r() * H, 40 + r() * 130, r() < 0.5 ? 'rgba(96,64,24,0.13)' : 'rgba(255,236,190,0.11)', 'rgba(180,150,100,0)');
      grain(g, 20, 31);
      for (q = 0; q < 34; q++) { // erosão escorrida
        x = r() * W; y = H * (0.1 + r() * 0.3);
        rect(g, x, 90, 3 + r() * 9, y, lin(g, 0, 90, 0, 90 + y, ['rgba(80,54,22,0.2)', 'rgba(80,54,22,0)']));
      }
      // frisos pintados
      function frieze(v, h) {
        var T = Y(v + h), hh = h * U, n = 32, s = W / n;
        rect(g, 0, T, W, hh, '#1e4e88'); rect(g, 0, T, W, 5, '#cf9f38'); rect(g, 0, T + hh - 5, W, 5, '#cf9f38');
        for (var t = 0; t < n; t++) {
          var cx = (t + 0.5) * s, cy = T + hh / 2;
          if (t % 2) { disc(g, cx, cy, hh * 0.2, '#cf9f38'); disc(g, cx, cy, hh * 0.1, '#a8452e'); }
          else poly(g, [cx, cy - hh * 0.28, cx + s * 0.32, cy + hh * 0.26, cx - s * 0.32, cy + hh * 0.26], '#2b8a9c');
        }
        rect(g, 0, T + hh, W, 9, 'rgba(50,32,12,0.35)');
      }
      frieze(11.15, 0.55); frieze(17.95, 0.5);
      // colunas de hieróglifos
      [0.62, 10.38].forEach(function (u0) {
        rect(g, u0 * U, Y(17.8), U, 6.0 * U, 'rgba(236,214,166,0.45)');
        g.strokeStyle = 'rgba(80,52,20,0.7)'; g.lineWidth = 3; g.strokeRect(u0 * U, Y(17.8), U, 6.0 * U);
        for (q = 0; q < 6; q++) carved(g, (u0 + 0.5) * U, Y(17.25 - q * 0.98), 62, (q * 3 + (u0 > 5 ? 5 : 0)) % 10);
      });
      [4.9, 7.1].forEach(function (cx) { for (q = 0; q < 7; q++) carved(g, cx * U - (cx < 6 ? 5 : -5), Y(17.2 - q * 0.86), 40, (q * 7 + (cx < 6 ? 1 : 4)) % 10); });
      // janelas altas com moldura em talude
      [12.05, 15.0].forEach(function (v) {
        [2.75, 4.05 - 0.15, 8.1, 9.25].forEach(function (cx, ci) {
          var ww = 0.74 * U, wh = 2.25 * U, X = cx * U - ww / 2, T = Y(v + 2.35);
          poly(g, [X - 9, T - 6, X + ww + 9, T - 6, X + ww + 15, T + wh + 10, X - 15, T + wh + 10], '#a5854c');
          rect(g, X - 18, T - 22, ww + 36, 15, '#e0c892'); rect(g, X - 18, T - 9, ww + 36, 4, '#2b66ab');
          pane(g, null, r, X, T, ww, wh, (ci + Math.round(v)) % 5 === 0);
          rect(g, X + ww / 2 - 2, T, 4, wh, '#6e5530'); rect(g, X, T + wh * 0.32, ww, 4, '#6e5530');
          rect(g, X - 15, T + wh + 10, ww + 30, 6, 'rgba(50,32,12,0.4)');
        });
      });
      return lam({ map: tex(g) });
    }
    var corniceM = lam({
      side: THREE.DoubleSide,
      map: (function () {
        var g = ctx(256, 64), c = ['#2b66ab', '#cfa03a', '#a8452e', '#cfa03a'];
        for (var q = 0; q < 8; q++) {
          rect(g, q * 32, 0, 32, 64, '#dcc692');
          g.fillStyle = c[q % 4]; g.beginPath(); g.moveTo(q * 32 + 5, 64); g.lineTo(q * 32 + 5, 16);
          g.quadraticCurveTo(q * 32 + 16, 0, q * 32 + 27, 16); g.lineTo(q * 32 + 27, 64); g.fill();
          rect(g, q * 32 + 14, 14, 3, 50, 'rgba(255,240,200,0.35)');
        }
        grain(g, 16, 3);
        return tex(g, true);
      })()
    });
    function cavetto(x, y, z, len, h, proj) { // cornija em garganta egípcia
      function prof(v) { var a = v * HALF; return [-proj * (1 - Math.cos(a)), h * Math.sin(a)]; }
      add(grid(1, 8, function (u, v, o) { var p = prof(v); o[0] = p[0]; o[1] = p[1]; o[2] = (u - 0.5) * len; o[3] = u * len * 0.42; }), corniceM, x, y, z);
      [-0.5, 0.5].forEach(function (s) {
        add(grid(8, 1, function (u, v, o) { var p = prof(u); o[0] = p[0] * v; o[1] = p[1]; o[2] = s * len; o[3] = 0.01; o[4] = 0.98; }), corniceM, x, y, z);
      });
      box(proj + 0.2, 0.16, len + 0.12, goldM, x - (proj + 0.2) / 2 + 0.06, y + h + 0.08, z);
      rod([x - 0.05, y - 0.08, z - len / 2], [x - 0.05, y - 0.08, z + len / 2], 0.13, 0.13, goldM, 10);
    }
    var wingM = lam({
      alphaTest: 0.5,
      map: (function () {
        var g = ctx(1024, 224), row, q, C = [['#d9a93a', '#8c6218'], ['#2b8a9c', '#0f4a5a'], ['#234f96', '#112a58']], L = [38, 70, 104];
        [-1, 1].forEach(function (sd) {
          for (row = 2; row >= 0; row--) {
            for (q = 22; q >= 0; q--) {
              var t = q / 22, ax = 512 + sd * (44 + t * 408), ay = 62 - 18 * Math.sin(PI * Math.min(1, t * 1.15)) + t * 6;
              var ln = L[row] * (1 - 0.4 * t), tl = 0.12 + t * 1.0;
              var cx = ax + sd * Math.sin(tl) * ln / 2, cy = ay + Math.cos(tl) * ln / 2;
              g.beginPath(); g.ellipse(cx, cy, 11, ln / 2 + 4, -sd * tl, 0, PI * 2);
              g.fillStyle = C[row][0]; g.fill(); g.strokeStyle = C[row][1]; g.lineWidth = 2; g.stroke();
              g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + sd * Math.sin(tl) * ln, ay + Math.cos(tl) * ln);
              g.strokeStyle = row === 2 ? '#d9a93a' : 'rgba(255,240,200,0.55)'; g.lineWidth = 1.6; g.stroke();
              if (row === 2) disc(g, ax + sd * Math.sin(tl) * ln * 0.94, ay + Math.cos(tl) * ln * 0.94, 5, '#d9a93a');
            }
          }
          g.strokeStyle = '#e4b84c'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(512 + sd * 40, 62);
          g.quadraticCurveTo(512 + sd * 240, 26, 512 + sd * 456, 68); g.stroke();
          g.lineWidth = 9; g.beginPath(); g.moveTo(512 + sd * 42, 128); g.quadraticCurveTo(512 + sd * 84, 150, 512 + sd * 66, 184); g.lineTo(512 + sd * 80, 176); g.stroke();
        });
        disc(g, 512, 100, 62, '#8c6218'); disc(g, 512, 100, 56, '#d9a93a');
        return tex(g);
      })()
    });

    function runaDosHomens(z) {
      var w = 12, h = 20, q, x, y;
      box(11.96, h, w, side('#c9b48a'), 17.52, h / 2, z);
      var fm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), egyptFacade());
      fm.position.set(FX, h / 2, z); fm.rotation.y = -HALF; city.add(fm);
      storefront('egypt', z, 10.2);
      // pilastras de canto e coroamento
      [-1, 1].forEach(function (s) {
        box(0.34, 18.8, 0.5, sandLt, FX - 0.17, 9.4, z + s * 5.75);
        box(0.5, 0.7, 0.66, sandDk, FX - 0.25, 0.5, z + s * 5.67);
      });
      cavetto(FX - 0.02, 18.75, z, w, 1.5, 1.05);
      box(0.5, 0.5, w, sandM, FX + 0.1, 20.6, z);
      wallShadow(FX - 0.03, z - w / 2, z + w / 2, 18.65, 1.0, 1.6);
      rooftop(w - 2, h, z);
      // degraus
      box(2.3, 0.14, 6.8, sandDk, 10.3, 0.22, z); box(1.8, 0.14, 6.2, sandLt, 10.55, 0.36, z);
      // colunas lotiformes
      var shaft = lathe('shaft', [[0.42, 0], [0.42, 0.12], [0.34, 0.2], [0.37, 0.9], [0.36, 2.2], [0.3, 3.5]], 20);
      var cap = lathe('cap', [[0.3, 0], [0.33, 0.12], [0.42, 0.34], [0.58, 0.58], [0.7, 0.72], [0.66, 0.8], [0.3, 0.82]], 32);
      var cxl = 10.25;
      [-2.35, 2.35].forEach(function (s) {
        var cz = z + s;
        box(0.98, 0.16, 0.98, sandDk, cxl, 0.51, cz);
        add(shaft, glyphStoneM, cxl, 0.59, cz);
        [[0.86, blueM], [0.98, goldM], [3.72, blueM], [3.84, goldM], [3.96, blueM]].forEach(function (b) {
          add(cylGeo(b[0] < 2 ? 0.385 : 0.335, b[0] < 2 ? 0.385 : 0.335, 0.09, 18), b[1], cxl, b[0], cz);
        });
        add(cap, goldM, cxl, 4.05, cz, {
          t: function (o, v) { // pétalas marcadas na cor
            var k2 = Math.cos(Math.atan2(v.z - cz, v.x - cxl) * 8) > -0.2 ? 1.08 : 0.6;
            o[0] *= k2; o[1] *= k2; o[2] *= k2 < 1 ? 1.5 : 1;
          }
        });
        box(0.86, 0.2, 0.86, sandLt, cxl, 4.97, cz);
        groundBlob(blobM, 1.8, 1.8, cxl + 0.35, 0.435, cz + 0.4);
      });
      // arquitrave, disco solar alado e cornija do pórtico
      box(1.35, 1.12, 6.1, sandM, 10.6, 5.62, z);
      box(1.41, 0.09, 6.16, goldM, 10.6, 5.12, z); box(1.41, 0.09, 6.16, blueM, 10.6, 6.12, z);
      add(planeGeo(5.5, 1.2), wingM, 9.88, 5.6, z, { r: [0, -HALF, 0] });
      add(sphereGeo(), goldM, 9.86, 5.66, z, { s: [0.15, 0.31, 0.31] });
      cavetto(9.93, 6.26, z, 6.1, 0.72, 0.42);
      box(1.7, 0.1, 6.1, sandDk, 10.7, 7.02, z);
      wallShadow(FX - 0.47, z - 3.05, z + 3.05, 5.05, 1.4, 2.4);
      wallShadow(FX - 0.03, z + 3.05, z + 3.3, 7.0, 1.4, 1.2);
      // obeliscos assentados
      [-4.15, 4.15].forEach(function (s) {
        var oz = z + s, ox = 9.35;
        box(1.1, 0.2, 1.1, sandDk, ox, 0.25, oz); box(0.9, 0.26, 0.9, sandLt, ox, 0.47, oz);
        add(cylGeo(0.3, 0.47, 3.7, 4), glyphStoneM, ox, 2.45, oz, { r: [0, PI / 4, 0] });
        add(cylGeo(0.33, 0.33, 0.07, 4), goldDk, ox, 4.31, oz, { r: [0, PI / 4, 0] });
        add(cylGeo(0, 0.3, 0.6, 4), goldM, ox, 4.63, oz, { r: [0, PI / 4, 0] });
        groundBlob(blobM, 2.1, 2.1, ox + 0.45, 0.158, oz + 0.5);
      });
      // painel RUNA DOS HOMENS
      var g = ctx(1280, 512);
      rect(g, 0, 0, 1280, 512, '#1b3f73');
      for (x = 0; x < 1280; x += 32) { q = (x / 32) % 2 ? '#d9a93a' : '#1d7a8e'; rect(g, x + 4, 7, 24, 20, q); rect(g, x + 4, 485, 24, 20, q); }
      for (y = 32; y < 480; y += 32) { q = (y / 32) % 2 ? '#1d7a8e' : '#d9a93a'; rect(g, 7, y + 4, 20, 24, q); rect(g, 1253, y + 4, 20, 24, q); }
      rect(g, 34, 34, 1212, 444, lin(g, 0, 34, 0, 478, ['#e3b850', '#9c7020']));
      rect(g, 46, 46, 1188, 420, lin(g, 0, 46, 0, 466, ['#dcc392', '#b8995f']));
      var pr0 = makeRng(5);
      for (q = 0; q < 24; q++) spot(g, 80 + pr0() * 1120, 80 + pr0() * 350, 24 + pr0() * 70, 'rgba(110,76,30,0.12)', 'rgba(110,76,30,0)');
      grain(g, 15, 5);
      rect(g, 46, 46, 1188, 12, 'rgba(60,38,12,0.35)'); rect(g, 46, 46, 10, 420, 'rgba(60,38,12,0.25)');
      g.strokeStyle = 'rgba(70,48,20,0.7)'; g.lineWidth = 4; g.strokeRect(72, 72, 1136, 368);
      g.lineWidth = 1.5; g.strokeRect(82, 82, 1116, 348);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      [['RUNA', 180, 172], ['DOS HOMENS', 342, 128]].forEach(function (t) {
        g.font = 'bold ' + t[2] + 'px "Palatino Linotype", "Book Antiqua", Georgia, "Times New Roman", serif';
        g.fillStyle = 'rgba(255,244,214,0.85)'; g.fillText(t[0], 644, t[1] + 4, 800);
        g.fillStyle = '#271a0a'; g.fillText(t[0], 640, t[1], 800);
      });
      [150, 1130].forEach(function (ax) {
        ankh(g, ax + 4, 264, 210, 'rgba(40,25,10,0.55)'); ankh(g, ax, 260, 210, '#a4761f'); ankh(g, ax - 2, 257, 206, '#e0b041');
      });
      var pt = tex(g); pt.anisotropy = 8;
      box(0.2, 3.34, 7.9, goldM, FX - 0.1, 9.25, z);
      box(0.3, 0.16, 8.1, sandLt, FX - 0.15, 7.5, z); box(0.36, 0.18, 8.1, sandLt, FX - 0.18, 11.0, z);
      add(planeGeo(7.6, 3.04), signMat(pt), FX - 0.21, 9.25, z, { r: [0, -HALF, 0] });
      // estandartes azuis com ankh, presos no varão e soltos embaixo
      var b = ctx(256, 704);
      rect(b, 0, 0, 256, 704, '#d0a038'); rect(b, 12, 0, 232, 704, lin(b, 0, 0, 256, 0, ['#134a68', '#1f7398', '#1a6488', '#1f7398', '#134a68']));
      b.strokeStyle = '#d9a93a'; b.lineWidth = 4; b.strokeRect(28, 26, 200, 610);
      for (q = 0; q < 5; q++) rect(b, 40, 44 + q * 18, 176, 9, q % 2 ? '#d9a93a' : '#0d3850');
      disc(b, 128, 196, 34, '#d9a93a'); disc(b, 128, 196, 26, '#e8c15c');
      ankh(b, 132, 388, 236, 'rgba(0,0,0,0.35)'); ankh(b, 128, 384, 236, '#e3b44a');
      for (q = 0; q < 3; q++) glyph(b, 68 + q * 60, 588, 48, [7, 1, 7][q], '#d9a93a');
      for (x = 0; x < 256; x += 16) rect(b, x + 1, 652, 13, 52, x % 32 ? '#d9a93a' : '#b5842a');
      grain(b, 11, 8);
      var bannerM = sway(lam({ map: tex(b), side: THREE.DoubleSide }), 0.13, 0, 1.25);
      var bannerG = grid(4, 10, function (u, v, o) { o[1] = (v - 1) * 4.2; o[2] = (u - 0.5) * 1.5; o[0] = 0.05 * Math.sin(u * PI * 3); });
      [-4.9, 4.9].forEach(function (s) {
        add(bannerG, bannerM, FX - 0.5, 9.5, z + s);
        rod([FX - 0.5, 9.52, z + s - 0.9], [FX - 0.5, 9.52, z + s + 0.9], 0.05, 0.05, goldM, 8);
        [-0.9, 0.9].forEach(function (e) {
          add(sphereGeo(), goldM, FX - 0.5, 9.52, z + s + e, { s: [0.1, 0.1, 0.1] });
          rod([FX, 9.52, z + s + e * 0.8], [FX - 0.5, 9.52, z + s + e * 0.8], 0.03, 0.03, goldDk, 6);
        });
        wallShadow(FX - 0.035, z + s - 0.55, z + s + 0.9, 9.3, 2.2, 4.0);
      });
      // mosaico solar rente à calçada
      var ms = ctx(256, 256), a;
      disc(ms, 128, 128, 126, '#8a6a34'); disc(ms, 128, 128, 120, '#23528c');
      for (a = 0; a < 16; a++) {
        var t0 = a * PI / 8;
        poly(ms, [128 + Math.cos(t0) * 112, 128 + Math.sin(t0) * 112, 128 + Math.cos(t0 + 0.17) * 52, 128 + Math.sin(t0 + 0.17) * 52, 128 + Math.cos(t0 - 0.17) * 52, 128 + Math.sin(t0 - 0.17) * 52], a % 2 ? '#c79a3a' : '#2b8296');
      }
      disc(ms, 128, 128, 54, '#8a6a34'); disc(ms, 128, 128, 48, '#cfa342'); ankh(ms, 128, 122, 58, '#23456f');
      ms.strokeStyle = 'rgba(30,24,16,0.3)'; ms.lineWidth = 1.5;
      for (a = 8; a < 256; a += 13) { ms.beginPath(); ms.moveTo(a, 0); ms.lineTo(a, 256); ms.moveTo(0, a); ms.lineTo(256, a); ms.stroke(); }
      grain(ms, 30, 44);
      // máscara circular: as linhas da malha não vazam do disco
      ms.globalCompositeOperation = 'destination-in'; disc(ms, 128, 128, 126, '#000');
      add(planeGeo(1.75, 1.75), decal(lam({ map: tex(ms), alphaTest: 0.5 })), 8.2, 0.156, z, { r: [-HALF, 0, HALF], f: 'r' });
    }

    // ---- fileira do fundo: cada vizinho pensado, sem clone ----
    runaDosHomens(23);
    (function row() {
      var left = [
        { w: 10, h: 24, c: '#d8d2c0', vt: 0, sg: ['LOJA ARCANO', '#e8dcc0', '#2b2b2b'], deco: 'arcano' },
        { w: 11, h: 21, c: '#c3cfd8', vt: 2, aw: 2, trim: '#8e979e' },
        { w: 9, h: 27, c: '#dcbf9c', vt: 1, aw: 0 },
        { w: 12, h: 23, c: '#dcd0bb', vt: 3, aw: 1 },
        { w: 8, h: 31, c: '#b6c7d3', vt: 2, aw: 2, trim: '#8e979e' },
        { w: 13, h: 25, c: '#d3b893', vt: 0, aw: 0 },
        { w: 10, h: 33, c: '#cbc1b4', vt: 1 },
        { w: 11, h: 28, c: '#c3cfd8', vt: 3, aw: 1 },
        { w: 12, h: 30, c: '#dcd0bb', vt: 2, aw: 2 }
      ], right = [
        { w: 10, h: 22, c: '#c6d1d8', vt: 3, aw: 2, trim: '#98a0a4' },
        { w: 12, h: 19, c: '#dfc6a4', vt: 0, aw: 0 },
        { w: 9, h: 28, c: '#d9cdb9', vt: 1, aw: 1 },
        { w: 11, h: 24, c: '#b6c7d3', vt: 2, aw: 2, trim: '#8e979e' },
        { w: 8, h: 32, c: '#d3b893', vt: 3, aw: 0 },
        { w: 13, h: 27, c: '#cbc1b4', vt: 0, aw: 1 },
        { w: 10, h: 34, c: '#c3cfd8', vt: 2 }
      ], z = 17, q;
      for (q = 0; q < left.length; q++) { building(left[q], z - left[q].w / 2, q + 1); z -= left[q].w; }
      z = 29;
      for (q = 0; q < right.length; q++) { building(right[q], z + right[q].w / 2, q + 11); z += right[q].w; }
    })();
    add(planeGeo(1.5, 180), aoM, 10.75, 0.153, 11, { r: [-HALF, 0, 0] });

    // =====================================================================
    // ÁRVORES, POSTES E MOBILIÁRIO (só na calçada do fundo)
    // =====================================================================
    var leafTexC = (function () {
      var g = ctx(128, 128), r = makeRng(9), q;
      for (q = 0; q < 9; q++) {
        g.save(); g.translate(64 + (r() - 0.5) * 56, 64 + (r() - 0.5) * 56); g.rotate(r() * 6.28);
        var v = 200 + Math.floor(r() * 55);
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(18, -4, 0, 26); g.quadraticCurveTo(-18, -4, 0, -26); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 22); g.stroke();
        g.restore();
      }
      return tex(g);
    })();
    var leafCard = palette(sway(lam({ map: leafTexC, alphaTest: 0.5, side: THREE.DoubleSide }), 0, 0.09, 1.3), true);
    var barkM = mat('#6a4a30'), barkDk = mat('#543924');
    function tree(x, z, seed) {
      var r = makeRng(seed), near = Math.abs(z - 18) < 34, det = near ? 2 : 1, q;
      var tone = [['#4b9439', '#5cab47', '#3b7f34'], ['#559a35', '#6bb04a', '#437f2f'], ['#438c42', '#56a552', '#357538']][seed % 3];
      // canteiro de pedra
      box(2.2, 0.46, 2.2, stone('#9a9182'), x, 0.38, z);
      [[0, 1.04, 2.32, 0.26], [0, -1.04, 2.32, 0.26], [1.04, 0, 0.26, 2.32], [-1.04, 0, 0.26, 2.32]].forEach(function (b) { box(b[2], 0.12, b[3], stone('#b3aa9a'), x + b[0], 0.66, z + b[1]); });
      box(1.86, 0.06, 1.86, mat('#4b3a2a'), x, 0.63, z);
      for (q = 0; q < 9; q++) {
        var a = q / 9 * PI * 2, sx = x + Math.cos(a) * 0.68, sz = z + Math.sin(a) * 0.68;
        add(clumpGeo(q % 4, 0), foliage(q % 2 ? '#4a8d3c' : '#5fa548'), sx, 0.78, sz, { s: [0.27, 0.22 + r() * 0.08, 0.27], t: leafTint(0.78, 0.25, 70 + q) });
        if (q % 2) add(clumpGeo(q % 4, 0), foliage(['#d8b13e', '#c9584a', '#e4e0d0'][seed % 3]), sx - 0.1, 0.98, sz, { s: [0.08, 0.08, 0.08] });
      }
      // tronco e galhos
      var lean = (r() - 0.5) * 0.3, T = [x + lean * 0.4, 3.1, z + lean];
      rod([x, 0.6, z], [x, 1.0, z], 0.3, 0.21, barkDk, 8);
      rod([x, 0.95, z], T, 0.21, 0.15, barkM, 8);
      for (q = 0; q < 5; q++) { a = q / 5 * PI * 2 + r(); rod([T[0], T[1] - 0.1 - r() * 0.3, T[2]], [x + Math.cos(a) * 1.1, 4.3 + r() * 0.6, z + Math.sin(a) * 1.1], 0.1, 0.05, barkM, 6); }
      // copa redonda em tufos
      var cy = 5.2, R = 2.15;
      function puff(px, py, pz, s, c) {
        add(clumpGeo(Math.floor(r() * 5), det), foliage(c), px, py, pz, { r: [0, r() * 6, 0], s: [s, s * 0.88, s], t: leafTint(cy, R, Math.floor(1 + r() * 90000)) });
      }
      puff(x, cy, z, 1.62, tone[2]);
      for (q = 0; q < 7; q++) { a = q / 7 * PI * 2 + r() * 0.5; puff(x + Math.cos(a) * 1.15, cy - 0.35 + r() * 0.8, z + Math.sin(a) * 1.25, 0.95 + r() * 0.3, tone[q % 3]); }
      for (q = 0; q < 3; q++) puff(x + (r() - 0.6) * 1.2, cy + 1.05 + r() * 0.35, z + (r() - 0.5) * 1.3, 0.85 + r() * 0.25, tone[1]);
      for (q = 0; q < (near ? 46 : 14); q++) { // folhas soltas quebrando a silhueta
        a = r() * PI * 2; var e = (r() - 0.32) * 1.5, rr = R * (0.93 + r() * 0.14);
        add(planeGeo(0.7, 0.7), leafCard(tone[q % 2]), x + Math.cos(a) * Math.cos(e) * rr, cy + Math.sin(e) * rr * 0.9, z + Math.sin(a) * Math.cos(e) * rr,
          { r: [r() * 3, r() * 6, r() * 6], t: leafTint(cy, R, q + 5) });
      }
      groundBlob(dappleM, 5.4, 5.4, x + 1.0, 0.16, z + 1.4);
    }
    var lampGlassM = lam({ color: 0xfff1cf, emissive: new THREE.Color(0xffcf7a), emissiveIntensity: 0.3 });
    var lampBannerM = sway(lam({
      side: THREE.DoubleSide,
      map: (function () {
        var g = ctx(192, 448);
        rect(g, 0, 0, 192, 448, lin(g, 0, 0, 192, 0, ['#153a76', '#2457a6', '#153a76']));
        g.strokeStyle = '#d9a93a'; g.lineWidth = 6; g.strokeRect(9, 9, 174, 430);
        g.lineWidth = 2; g.strokeRect(19, 19, 154, 410);
        for (var q = 0; q < 12; q++) { var a = q * PI / 6; poly(g, [96 + Math.cos(a) * 68, 140 + Math.sin(a) * 68, 96 + Math.cos(a + 0.16) * 46, 140 + Math.sin(a + 0.16) * 46, 96 + Math.cos(a - 0.16) * 46, 140 + Math.sin(a - 0.16) * 46], '#d9a93a'); }
        disc(g, 96, 140, 46, '#d9a93a'); ankh(g, 96, 146, 60, '#173f7e');
        g.fillStyle = '#f4f4f0'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = 'bold 36px "Trebuchet MS", Arial, sans-serif';
        g.fillText('LAUREN', 96, 280, 146); g.fillText('CITY', 96, 326, 146);
        rect(g, 40, 366, 112, 3, '#d9a93a'); star(g, 96, 392, 13, 5, '#d9a93a');
        grain(g, 9, 4);
        return tex(g);
      })()
    }), 0.09, 0, 1.6);
    var lampBannerG = grid(3, 7, function (u, v, o) { o[1] = (v - 1) * 2.2; o[2] = u * 0.95; });
    function lamp(x, z) {
      add(lathe('lampB', [[0.38, 0], [0.38, 0.1], [0.28, 0.2], [0.24, 0.6], [0.3, 0.68], [0.14, 0.86], [0.1, 1.1]], 12), poleDk, x, 0.15, z);
      rod([x, 1.2, z], [x, 6.5, z], 0.1, 0.07, poleDk, 10);
      [1.3, 2.5, 5.75].forEach(function (y) { add(cylGeo(0.13, 0.13, 0.1, 10), goldDk, x, y, z); });
      add(sphereGeo(), goldM, x, 6.78, z, { s: [0.13, 0.2, 0.13] });
      [-1, 1].forEach(function (s) {
        rod([x, 6.0, z], [x + s * 0.55, 6.45, z], 0.04, 0.04, poleDk, 6);
        rod([x, 6.5, z], [x + s * 1.0, 6.5, z], 0.045, 0.045, poleDk, 6);
        add(cylGeo(0.04, 0.33, 0.26, 6), poleDk, x + s, 6.33, z);
        add(cylGeo(0.25, 0.17, 0.52, 6), lampGlassM, x + s, 5.94, z);
        add(cylGeo(0.18, 0.08, 0.13, 6), poleDk, x + s, 5.62, z);
      });
      rod([x, 5.42, z], [x, 5.42, z + 1.12], 0.035, 0.035, goldDk, 6);
      add(lampBannerG, lampBannerM, x, 5.39, z + 0.13);
      add(planeGeo(0.7, 3.0), blobM, x + 0.75, 0.158, z + 0.9, { r: [-HALF, 0, 0.7] });
    }
    // posições escolhidas para deixar a fachada, a loja e as placas livres
    [[0.2, 101], [33.8, 202], [45.6, 303], [-14, 404], [-27, 505], [-40, 606], [-54, 707], [58.5, 808], [71.5, 909], [85, 1010]].forEach(function (t) { tree(8.4, t[0], t[1]); });
    [17, 4.6, -7.2, -20.5, -33.5, -47, 31.4, 51.6, 65, 78.5].forEach(function (z) { lamp(7.65, z); });

    (function props() {
      var red = metal('#bd3527'), wood = mat('#94643a'), q;
      // hidrante
      var hx = 7.85, hz = 6.7;
      add(lathe('hyd', [[0.27, 0], [0.27, 0.09], [0.19, 0.12], [0.18, 0.62], [0.23, 0.66], [0.23, 0.74], [0.17, 0.86], [0.07, 0.95], [0.07, 1.04], [0, 1.05]], 14), red, hx, 0.15, hz);
      rod([hx, 0.66, hz - 0.3], [hx, 0.66, hz + 0.3], 0.09, 0.09, red, 8);
      rod([hx - 0.3, 0.6, hz], [hx, 0.6, hz], 0.11, 0.11, red, 8);
      [-0.32, 0.32].forEach(function (o) { add(cylGeo(0.11, 0.11, 0.06, 6), goldDk, hx, 0.66, hz + o, { r: [HALF, 0, 0] }); });
      groundBlob(blobM, 1.0, 1.0, hx + 0.25, 0.158, hz + 0.3);
      // bancos
      [38, -3.9].forEach(function (z) {
        var x = 10.3;
        for (q = 0; q < 4; q++) box(0.15, 0.06, 2.9, wood, x - 0.3 + q * 0.19, 0.98, z);
        for (q = 0; q < 3; q++) box(0.05, 0.15, 2.9, wood, x + 0.42 + q * 0.04, 1.25 + q * 0.21, z);
        [-1.2, 1.2].forEach(function (o) {
          rod([x - 0.36, 0.15, z + o], [x - 0.3, 0.95, z + o], 0.05, 0.04, poleDk, 6); rod([x + 0.42, 0.15, z + o], [x + 0.3, 0.95, z + o], 0.05, 0.04, poleDk, 6);
          rod([x + 0.38, 0.92, z + o], [x + 0.55, 1.78, z + o], 0.04, 0.04, poleDk, 6); box(0.8, 0.06, 0.07, poleDk, x, 0.93, z + o);
        });
        groundBlob(blobM, 1.7, 3.6, x + 0.3, 0.158, z + 0.3);
      });
      // lixeiras
      [35.9, 2.6].forEach(function (z) {
        var x = 7.9;
        add(cylGeo(0.36, 0.3, 1.15, 14), metal('#2f5a3c'), x, 0.76, z); add(cylGeo(0.4, 0.4, 0.09, 14), darkM, x, 1.36, z);
        [0.45, 1.05].forEach(function (y) { add(cylGeo(0.375, 0.36, 0.06, 14), goldDk, x, y, z); });
        groundBlob(blobM, 1.2, 1.2, x + 0.25, 0.158, z + 0.3);
      });
      // balizadores e piso tátil na faixa de pedestres
      [25.6, 26.7].forEach(function (z) { rod([7.6, 0.15, z], [7.6, 1.3, z], 0.12, 0.1, poleDk, 10); add(sphereGeo(), goldM, 7.6, 1.36, z, { s: [0.12, 0.12, 0.12] }); });
      box(0.8, 0.015, 3.3, stone('#c9a13c'), 7.75, 0.156, 29);
      // mesas com guarda-sol listrado, à direita
      var wedge = geo('wedge', function () {
        return grid(1, 3, function (u, v, o) { var a = u * PI / 4; o[0] = Math.cos(a) * 1.6 * v; o[1] = -0.62 * v - 0.06 * Math.sin(PI * v); o[2] = Math.sin(a) * 1.6 * v; o[4] = 1; });
      });
      [49.2, 54.4].forEach(function (z, n) {
        var x = 9.6;
        for (q = 0; q < 8; q++) add(wedge, cloth(q % 2 ? '#ece6da' : ['#b63a2c', '#2a5ca8'][n]), x, 4.7, z, { r: [0, q * PI / 4, 0] });
        rod([x, 0.15, z], [x, 4.8, z], 0.05, 0.05, metalM, 8); add(cylGeo(0.42, 0.46, 0.1, 14), stone('#8d8a83'), x, 0.2, z);
        add(cylGeo(0.75, 0.75, 0.07, 18), wood, x, 1.55, z); add(cylGeo(0.77, 0.77, 0.03, 18), metalM, x, 1.5, z);
        [-1.15, 1.15].forEach(function (o) {
          box(0.72, 0.06, 0.66, wood, x, 0.95, z + o); box(0.72, 0.7, 0.05, wood, x, 1.45, z + o * 1.28);
          [-0.3, 0.3].forEach(function (lx) { box(0.05, 0.82, 0.05, metalM, x + lx, 0.55, z + o * 0.78); box(0.05, 1.62, 0.05, metalM, x + lx, 0.95, z + o * 1.27); });
        });
        groundBlob(blobM, 3.8, 3.8, x + 0.7, 0.158, z + 0.9);
      });
      // bicicleta encostada no paraciclo
      (function bike(x, z) {
        var W1 = [x, 0.82, z - 0.95], W2 = [x, 0.82, z + 0.95], S = [x, 1.62, z - 0.35], C = [x, 0.78, z - 0.1], H2 = [x, 1.6, z + 0.62], c = metal('#2f7f8f');
        [W1, W2].forEach(function (w) {
          add(geo('wheel', function () { return new THREE.TorusGeometry(0.62, 0.045, 6, 26); }), darkM, w[0], w[1], w[2], { r: [0, HALF, 0] });
          for (q = 0; q < 6; q++) box(0.012, 1.2, 0.012, metalM, w[0], w[1], w[2], { r: [q * PI / 6, 0, 0] });
        });
        [[W1, C], [W1, S], [C, S], [C, H2], [S, H2], [H2, W2]].forEach(function (e) { rod(e[0], e[1], 0.035, 0.035, c, 6); });
        box(0.2, 0.08, 0.42, darkM, x, 1.74, z - 0.38); rod(H2, [x, 1.95, z + 0.55], 0.03, 0.03, metalM, 6); rod([x - 0.35, 1.95, z + 0.5], [x + 0.35, 1.95, z + 0.5], 0.03, 0.03, darkM, 6);
        rod([x + 0.16, 0.15, z - 0.45], [x + 0.16, 1.4, z - 0.45], 0.045, 0.045, metalM, 7); rod([x + 0.16, 0.15, z + 0.45], [x + 0.16, 1.4, z + 0.45], 0.045, 0.045, metalM, 7);
        rod([x + 0.16, 1.4, z - 0.45], [x + 0.16, 1.4, z + 0.45], 0.045, 0.045, metalM, 7);
        groundBlob(blobM, 1.0, 3.0, x + 0.25, 0.158, z + 0.3);
      })(10.1, -9.6);
    })();

    // folhas caídas: calçada e sarjeta, nunca no centro da arena
    var oneLeafTex = (function () {
      var g = ctx(64, 64);
      g.translate(32, 32); g.rotate(0.6); g.fillStyle = '#fff';
      g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(18, -6, 0, 26); g.quadraticCurveTo(-18, -6, 0, -26); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 24); g.stroke();
      return tex(g);
    })();
    (function fallen() {
      var fl = palette(decal(lam({ map: oneLeafTex, alphaTest: 0.5, side: THREE.DoubleSide })), true), r = makeRng(4321);
      var c = ['#8aa33a', '#c9a23b', '#b0642c', '#6f8f35', '#a78b34'];
      for (var q = 0; q < 150; q++) {
        var walk = r() < 0.6, sd = r() < 0.78 ? 1 : -1, s = 0.7 + r() * 0.7;
        add(planeGeo(0.32, 0.32), fl(c[q % 5]), sd * (walk ? 7.4 + r() * 3.6 : 6.4 + r() * 0.4), walk ? 0.163 : 0.014, -80 + r() * 178, { r: [-HALF, 0, r() * 6.28], s: [s, s, 1], f: 'r' });
      }
    })();

    // ---- placa da rua ----
    var R0 = { p: root };
    rod([-5.4, 0.07, -4.7], [-5.4, 4.6, -4.7], 0.08, 0.06, poleDk, 10, root);
    add(cylGeo(0.12, 0.17, 0.3, 12), poleDk, -5.4, 0.22, -4.7, R0);
    add(sphereGeo(), goldM, -5.4, 4.68, -4.7, { p: root, s: [0.11, 0.13, 0.11] });
    rod([-5.4, 4.28, -4.76], [-2.4, 4.28, -4.76], 0.025, 0.025, poleDk, 6, root);
    rod([-5.4, 3.42, -4.76], [-2.4, 3.42, -4.76], 0.025, 0.025, poleDk, 6, root);
    box(3.52, 0.86, 0.05, mat('#15315e'), -3.6, 3.85, -4.74, R0);
    add(planeGeo(3.4, 0.75), signMat(signTex('LAUREN CITY \u2022 RUA LAUREN\nRUA DA RUNA DOS HOMENS', 3.4, 0.75, '#1f4e96', '#ffffff', 'street')), -3.6, 3.85, -4.705, R0);

    // =====================================================================
    // HORIZONTE EM TRÊS PLANOS
    // =====================================================================
    (function skyline() {
      var g = ctx(256, 512), r = makeRng(77), x, y;
      rect(g, 0, 0, 256, 512, '#eef1f4');
      for (y = 6; y < 506; y += 14) for (x = 4; x < 252; x += 12) {
        var t = r();
        rect(g, x, y, 8, 8, t < 0.62 ? 'rgba(70,98,138,0.34)' : (t < 0.9 ? 'rgba(96,126,166,0.2)' : 'rgba(255,255,255,0.7)'));
      }
      for (y = 0; y < 512; y += 70) rect(g, 0, y, 256, 3, 'rgba(60,80,110,0.25)');
      grain(g, 8, 2);
      var sky = palette(lam({ map: tex(g, true) }), true), haze = new THREE.Color('#d9e8f4');
      function hazeT(top, base) {
        return function (o, v) {
          var f = base + 0.5 * (1 - clamp(v.y / top, 0, 1));
          o[0] += (haze.r - o[0]) * f; o[1] += (haze.g - o[1]) * f; o[2] += (haze.b - o[2]) * f;
        };
      }
      function tower(x, z, w, h, c, hz) {
        var ref = sky(c), T = hazeT(h, hz), d = w * (0.7 + r() * 0.4), kind = Math.floor(r() * 6), o;
        function part(pw, ph, pd, yy) {
          o = { p: root, t: T, uv: [Math.floor(r() * 20) / 21.33, Math.floor(r() * 30) / 36.57, pw / 7, ph / 15] };
          box(pw, ph, pd, ref, x, yy + ph / 2, z, o);
        }
        if (kind === 0) { part(w, h * 0.62, d, 0); part(w * 0.72, h * 0.25, d * 0.72, h * 0.62); part(w * 0.42, h * 0.13, d * 0.42, h * 0.87); }
        else if (kind === 1) { part(w, h * 0.86, d, 0); add(cylGeo(0, w * 0.7, h * 0.14, 4), ref, x, h * 0.93, z, { p: root, r: [0, PI / 4, 0], t: T, uv: [0, 0, 0.01, 0.01] }); }
        else if (kind === 2) { part(w * 0.52, h, d, 0); box(w, h * 0.72, d * 0.8, ref, x + w * 0.2, h * 0.36, z - 0.3, { p: root, t: T, uv: [r(), 0.1, w / 7, h / 21] }); }
        else if (kind === 3) { add(cylGeo(w * 0.5, w * 0.5, h, 14), ref, x, h / 2, z, { p: root, t: T, uv: [0, 0, w / 3, h / 15] }); add(cylGeo(w * 0.4, w * 0.52, h * 0.04, 14), ref, x, h * 1.02, z, { p: root, t: T, uv: [0, 0, 0.01, 0.01] }); }
        else { part(w, h, d, 0); part(w * 0.4, 1.1, d * 0.4, h); }
        if (r() < 0.35) box(0.12, h * 0.16, 0.12, ref, x, h * 1.08, z, { p: root, t: T, uv: [0, 0, 0.01, 0.01] });
      }
      [
        // [z, recuo, larg mín, larg var, alt mín, alt var, cores, névoa base]
        [-78, 14, 6, 7, 26, 28, ['#b9cde0', '#c1d2e3'], 0.42],
        [-42, 10, 4.5, 5, 15, 20, ['#a3bad1', '#b4c3d2', '#adc4d8'], 0.2],
        [-20.5, 5, 3, 3.2, 8.5, 13, ['#93abc3', '#b3b4b8', '#a3b7c9', '#c0b7ab'], 0.05]
      ].forEach(function (L) {
        for (var x2 = -100; x2 < 96;) {
          var w = L[2] + r() * L[3];
          tower(x2 + w / 2, L[0] - r() * L[1], w, L[4] + r() * L[5], L[6][Math.floor(r() * L[6].length)], L[7]);
          x2 += w + 0.3 + r() * 2.2;
        }
      });
      // torre de ponta dourada, marco do horizonte
      var T2 = hazeT(46, 0.18);
      box(7, 38, 7, sky('#afc3d6'), 18, 19, -56, { p: root, t: T2, uv: [0.1, 0.1, 1, 2.4] });
      box(5.4, 7, 5.4, sky('#afc3d6'), 18, 41.5, -56, { p: root, t: T2, uv: [0.3, 0.2, 0.8, 0.5] });
      add(cylGeo(0, 4.1, 6.5, 4), sky('#d8bd7c'), 18, 48.2, -56, { p: root, r: [0, PI / 4, 0], uv: [0, 0, 0.01, 0.01] });
    })();

    // =====================================================================
    // PASSARELA ELEVADA E TREM
    // =====================================================================
    var VZ = -14.2, VY = 15.2;
    (function viaduct() {
      var deck = stone('#c6c1b6'), gird = stone('#a19c91'), pier = stone('#b1aca1'), x;
      box(300, 0.7, 3.0, deck, 0, VY - 0.35, VZ, { p: root, uv: [0, 0, 60, 1] });
      box(300, 0.75, 1.7, gird, 0, VY - 1.07, VZ, { p: root, uv: [0, 0, 60, 1] });
      [1.44, -1.44].forEach(function (o) { box(300, 0.5, 0.12, deck, 0, VY + 0.25, VZ + o, { p: root, uv: [0, 0, 60, 1] }); box(300, 0.06, 0.06, railM, 0, VY + 0.72, VZ + o, R0); });
      [0.55, -0.55].forEach(function (o) { box(300, 0.07, 0.08, metalM, 0, VY + 0.04, VZ + o, R0); });
      for (x = -144; x <= 144; x += 3) box(0.05, 0.25, 0.05, railM, x, VY + 0.6, VZ + 1.44, R0);
      for (x = -144; x <= 144; x += 18) {
        add(cylGeo(0.55, 0.7, VY - 2.1, 10), pier, x, (VY - 2.1) / 2, VZ, R0);
        box(1.5, 0.35, 2.0, gird, x, VY - 1.95, VZ, R0); box(1.9, 0.35, 2.7, pier, x, VY - 1.6, VZ, R0);
        rod([x, VY, VZ - 1.3], [x, VY + 3.4, VZ - 1.3], 0.08, 0.06, railM, 7, root); // catenária
        rod([x, VY + 3.2, VZ - 1.3], [x, VY + 3.2, VZ + 0.2], 0.04, 0.04, railM, 6, root);
      }
      box(300, 0.03, 0.03, darkM, 0, VY + 3.0, VZ, R0); box(300, 0.03, 0.03, darkM, 0, VY + 3.3, VZ, R0);
    })();
    var trainGroup = new THREE.Group();
    trainGroup.name = 'Lauren City — trem';
    trainGroup.position.set(-40, VY, VZ);
    root.add(trainGroup);
    (function train() {
      var g = ctx(1024, 512), x;
      function body(x0, y0, w) {
        rect(g, x0, y0, w, 256, lin(g, 0, y0, 0, y0 + 256, ['#c3cad2', '#eceff2', '#e2e6ea', '#b4bcc5']));
        rect(g, x0, y0 + 166, w, 22, '#1f4e96'); rect(g, x0, y0 + 192, w, 6, '#d9a93a'); rect(g, x0, y0 + 226, w, 30, '#6b757f');
      }
      body(0, 0, 1024);
      rect(g, 0, 58, 1024, 92, '#1a2530');
      for (x = 24; x < 1000; x += 118) { // janelas vazias refletindo o céu
        g.drawImage(reflC, (x * 0.8) % 700, 0, 220, 256, x, 64, 102, 80);
        poly(g, [x + 40, 64, x + 60, 64, x + 28, 144, x + 8, 144], 'rgba(255,255,255,0.24)');
        rect(g, x, 64, 102, 6, 'rgba(10,16,28,0.45)');
      }
      [214, 736].forEach(function (dx) {
        rect(g, dx, 40, 84, 186, '#d3d9df'); g.strokeStyle = '#77828d'; g.lineWidth = 3; g.strokeRect(dx, 40, 84, 186);
        rect(g, dx + 40, 40, 4, 186, '#77828d');
        [9, 49].forEach(function (o) { g.drawImage(reflC, 300 + o * 3, 0, 80, 256, dx + o, 62, 27, 82); });
        rect(g, dx, 166, 84, 22, '#1f4e96');
      });
      // nariz, visto de lado (canto inferior esquerdo do atlas)
      body(0, 256, 512);
      g.save(); g.beginPath(); g.moveTo(90, 300); g.lineTo(512, 300); g.lineTo(512, 412); g.lineTo(210, 412); g.closePath(); g.clip();
      rect(g, 0, 256, 512, 256, '#16202b'); g.drawImage(reflC, 500, 0, 380, 256, 96, 306, 416, 100); g.restore();
      rect(g, 440, 436, 60, 14, '#fff0c0');
      grain(g, 7, 6);
      var m = new THREE.MeshPhongMaterial({ map: tex(g), specular: 0x4a5560, shininess: 30 });
      function sec(u, hy, wz, o) { // seção arredondada
        var a = u * PI * 2, c = Math.cos(a), s = Math.sin(a);
        o[1] = (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 0.42) * hy; o[2] = (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 0.42) * wz;
      }
      var L = 7, car = grid(28, 1, function (u, v, o) { sec(u, 0.9, 1.02, o); o[0] = (v - 0.5) * L; o[3] = v; o[4] = 0.502 + (o[1] / 1.8 + 0.5) * 0.496; }, true);
      var nose = grid(28, 9, function (u, v, o) {
        var hy = 0.9 * (1 - 0.62 * v * v); sec(u, hy, 1.02 * (1 - 0.45 * v * v), o);
        o[0] = v * 2.3; o[1] += hy - 0.9; o[3] = v * 0.49 + 0.004; o[4] = 0.004 + clamp(o[1] / 1.8 + 0.5, 0, 1) * 0.49;
      }, true);
      var P = { p: trainGroup }, y = 1.42;
      for (var c = 0; c < 4; c++) {
        var cx = (c - 1.5) * 7.4;
        add(car, m, cx, y, 0, P);
        [-1, 1].forEach(function (s) {
          box(0.05, 1.5, 1.7, mat('#3a434c'), cx + s * L / 2, y, 0, P);
          box(1.7, 0.26, 1.5, darkM, cx + s * 2.3, 0.42, 0, P);
          [-0.5, 0.5].forEach(function (o) { [-0.55, 0.55].forEach(function (zz) { add(cylGeo(0.27, 0.27, 0.12, 12), metalM, cx + s * 2.3 + o, 0.33, zz, { p: trainGroup, r: [HALF, 0, 0] }); }); });
          box(1.7, 0.22, 1.1, stone('#aab2ba'), cx + s * 1.9, y + 0.98, 0, P);
        });
        if (c < 3) box(0.5, 1.4, 1.5, darkM, cx + 3.7, y - 0.05, 0, P);
      }
      add(nose, m, 1.5 * 7.4 + L / 2, y, 0, P);
      add(nose, m, -1.5 * 7.4 - L / 2, y, 0, { p: trainGroup, r: [0, PI, 0] });
      [-1, 1].forEach(function (s) { box(0.05, 0.62, 1.05, darkM, s * (1.5 * 7.4 + L / 2 + 2.28), y - 0.57, 0, P); });
      // pantógrafo
      rod([-3.7, y + 0.9, 0], [-3.0, y + 1.3, 0], 0.035, 0.035, darkM, 6, trainGroup); rod([-3.0, y + 1.3, 0], [-3.6, y + 1.55, 0], 0.03, 0.03, darkM, 6, trainGroup);
      box(0.08, 0.05, 1.2, darkM, -3.6, y + 1.56, 0, P);
    })();

    // =====================================================================
    // NUVENS (três camadas + cirros), POEIRA E FOLHAS
    // =====================================================================
    function cloudCanvas(seed, flat) {
      var W = 512, H = 256, g = ctx(W, H, 1), r = makeRng(seed), base = H * 0.78, puffs = [], q;
      for (q = 0; q < 64; q++) {
        var t = r() * 2 - 1, env = 1 - t * t, rad = (13 + r() * 30) * (0.5 + env * 0.75);
        puffs.push([W / 2 + t * W * 0.37, base - rad * 0.45 - r() * env * H * (flat ? 0.15 : 0.42), rad]);
      }
      puffs.sort(function (a, b) { return a[1] - b[1]; });
      puffs.forEach(function (p) { // luz do alto à esquerda, sombra azulada embaixo
        var gr = g.createRadialGradient(p[0] - p[2] * 0.38, p[1] - p[2] * 0.45, p[2] * 0.05, p[0], p[1], p[2]);
        gr.addColorStop(0, 'rgba(255,254,250,1)'); gr.addColorStop(0.45, 'rgba(246,249,253,0.97)');
        gr.addColorStop(0.8, 'rgba(206,221,239,0.85)'); gr.addColorStop(1, 'rgba(186,206,230,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], p[2], 0, PI * 2); g.fill();
      });
      // máscara da silhueta para a borda iluminada
      var rim = ctx(W, H, 1); rim.drawImage(g.canvas, 0, 0);
      rim.globalCompositeOperation = 'source-in'; rect(rim, 0, 0, W, H, '#fff6df');
      rim.globalCompositeOperation = 'destination-out'; rim.drawImage(g.canvas, 5, 7);
      g.globalCompositeOperation = 'source-atop';
      rect(g, 0, 0, W, H, lin(g, 0, base - H * 0.36, 0, base + 6, ['rgba(138,164,202,0)', 'rgba(128,155,196,0.62)']));
      g.globalAlpha = 0.85; g.drawImage(rim.canvas, 0, 0); g.globalAlpha = 1;
      g.globalCompositeOperation = 'destination-out'; // bordas esgarçadas e base suave
      for (q = 0; q < 26; q++) spot(g, W * (0.06 + r() * 0.88), base - H * 0.03 + r() * 24, 8 + r() * 18, 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0)');
      rect(g, 0, base - 12, W, H - base + 12, lin(g, 0, base - 12, 0, base + 18, ['rgba(0,0,0,0)', 'rgba(0,0,0,1)']));
      return g.canvas;
    }
    var clouds = [];
    (function sky() {
      var at = ctx(1024, 512), q;
      [101, 202, 303, 404].forEach(function (sd, n) { at.drawImage(cloudCanvas(sd, n === 2), (n % 2) * 512, Math.floor(n / 2) * 256); });
      var ct = tex(at), geos = [], r = makeRng(8080);
      for (q = 0; q < 4; q++) {
        var pg = new THREE.PlaneGeometry(1, 0.5), uv = pg.attributes.uv;
        for (var j = 0; j < uv.count; j++) uv.setXY(j, (q % 2) * 0.5 + 0.003 + uv.getX(j) * 0.494, (q < 2 ? 0.5 : 0) + 0.003 + uv.getY(j) * 0.494);
        geos.push(pg);
      }
      function put(gm, m, x, y, z, w, sp) {
        var c = new THREE.Mesh(gm, m);
        c.scale.set(w, w, 1); c.position.set(x, y, z); c.renderOrder = m.userData.ro; c.userData.speed = sp;
        root.add(c); clouds.push(c);
      }
      // cirros altos
      var cg = ctx(512, 256), k2;
      for (q = 0; q < 46; q++) {
        var x = 60 + r() * 300, y = 60 + r() * 130, l = 60 + r() * 120;
        cg.strokeStyle = 'rgba(255,255,255,' + (0.03 + r() * 0.07).toFixed(3) + ')'; cg.lineWidth = 3 + r() * 12; cg.lineCap = 'round';
        cg.beginPath(); cg.moveTo(x, y); cg.quadraticCurveTo(x + l * 0.5, y - 10 - r() * 16, x + l, y - 22 + r() * 10); cg.stroke();
      }
      var cirM = ghost(new THREE.MeshBasicMaterial({ map: tex(cg), fog: false, opacity: 0.8 }), -24), cirG = new THREE.PlaneGeometry(1, 0.5);
      for (k2 = 0; k2 < 4; k2++) put(cirG, cirM, -110 + k2 * 72, 66 + r() * 22, -134, 84 + r() * 30, 0.2);
      [
        [-120, 6, 42, 68, 52, 72, 0xd6e4f3, 0.78, 0.35, -23],
        [-96, 6, 33, 52, 34, 48, 0xe9f0f8, 0.9, 0.6, -22],
        [-90, 5, 25, 38, 24, 33, 0xf8fafc, 0.96, 0.9, -21]
      ].forEach(function (L) {
        var m = ghost(new THREE.MeshBasicMaterial({ map: ct, color: L[6], opacity: L[7], fog: false }), L[9]);
        for (var n = 0; n < L[1]; n++) {
          put(geos[Math.floor(r() * 4)], m, -140 + (n + r() * 0.8) * (290 / L[1]), L[2] + r() * (L[3] - L[2]), L[0] - r() * 5, L[4] + r() * (L[5] - L[4]), L[8] * (0.8 + r() * 0.4));
        }
      });
    })();

    var pr = makeRng(2468), DUST = 56, dPos = new Float32Array(DUST * 3), dVel = [];
    for (i = 0; i < DUST; i++) {
      dPos[i * 3] = -14 + pr() * 28; dPos[i * 3 + 1] = 0.25 + pr() * 4.5; dPos[i * 3 + 2] = -5.6 + pr() * 4.2;
      dVel.push([0.25 + pr() * 0.45, pr() * 6.28, 0.6 + pr() * 1.2]);
    }
    var dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    var dustG = ctx(64, 64); spot(dustG, 32, 32, 32, 'rgba(255,255,255,1)', 'rgba(255,255,255,0)');
    var dust = new THREE.Points(dGeo, ghost(new THREE.PointsMaterial({ size: 0.06, map: tex(dustG), color: 0xfff0d6, opacity: 0.42, sizeAttenuation: true }), -5));
    dust.frustumCulled = false; dust.renderOrder = -5; dust.name = 'Lauren City — poeira';
    root.add(dust);

    var LEAVES = 14, lPos = new Float32Array(LEAVES * 3), lCol = new Float32Array(LEAVES * 3), lVel = [];
    function spawnLeaf(n, anywhere) {
      lPos[n * 3] = anywhere ? -14 + pr() * 28 : -15 + pr() * 4;
      lPos[n * 3 + 1] = 1.2 + pr() * 4.5;
      lPos[n * 3 + 2] = -5.3 + pr() * 3.2;
      lVel[n] = [0.5 + pr() * 0.8, 0.25 + pr() * 0.35, pr() * 6.28];
    }
    ['#8aa33a', '#c9a23b', '#b0642c', '#6f8f35'].forEach(function (h, q) {
      var c = new THREE.Color(h);
      for (var n = q; n < LEAVES; n += 4) { lCol[n * 3] = c.r; lCol[n * 3 + 1] = c.g; lCol[n * 3 + 2] = c.b; }
    });
    for (i = 0; i < LEAVES; i++) spawnLeaf(i, true);
    var lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3));
    lGeo.setAttribute('color', new THREE.BufferAttribute(lCol, 3));
    var leaves = new THREE.Points(lGeo, ghost(new THREE.PointsMaterial({ size: 0.15, map: oneLeafTex, vertexColors: true, alphaTest: 0.35, sizeAttenuation: true }), -4));
    leaves.frustumCulled = false; leaves.renderOrder = -4; leaves.name = 'Lauren City — folhas';
    root.add(leaves);

    // =====================================================================
    // FECHAMENTO: mescla tudo e congela as matrizes
    // =====================================================================
    flush();
    geoCache = {};
    root.traverse(function (o) { o.updateMatrix(); o.matrixAutoUpdate = false; });

    // =====================================================================
    // ANIMAÇÃO
    // =====================================================================
    var lastT = -1, elapsed = 0, extAt = -1, TRAIN_SPEED = 8, TRAIN_SPAN = 280;
    function now() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; }
    function step(t) {
      var dt = lastT < 0 ? 0 : t - lastT, n;
      lastT = t;
      if (!(dt > 0.0005)) return;
      dt = Math.min(dt, 0.05);
      elapsed += dt;
      uTime.value = elapsed;
      var gust = 0.65 + 0.35 * Math.sin(elapsed * 0.37) + 0.15 * Math.sin(elapsed * 1.3);
      for (n = 0; n < clouds.length; n++) {
        var c = clouds[n];
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 160) c.position.x -= 320;
        c.updateMatrix(); c.updateMatrixWorld(true);
      }
      trainGroup.position.x = -TRAIN_SPAN / 2 + ((elapsed * TRAIN_SPEED + 100) % TRAIN_SPAN);
      trainGroup.updateMatrix(); trainGroup.updateMatrixWorld(true);
      // pulsação contida da Loja Arcano
      var pulse = Math.sin(elapsed * 1.4) * 0.6 + Math.sin(elapsed * 2.3 + 1) * 0.4;
      arcGlowM.emissiveIntensity = 0.5 + 0.12 * pulse;
      haloM.opacity = 0.3 + 0.07 * pulse;
      for (n = 0; n < DUST; n++) {
        var v = dVel[n];
        dPos[n * 3] += v[0] * gust * dt;
        dPos[n * 3 + 1] += Math.sin(elapsed * v[2] + v[1]) * 0.1 * dt;
        if (dPos[n * 3] > 14) dPos[n * 3] -= 28;
      }
      dGeo.attributes.position.needsUpdate = true;
      for (n = 0; n < LEAVES; n++) {
        var lv = lVel[n];
        lPos[n * 3] += (0.6 + lv[0]) * gust * dt;
        lPos[n * 3 + 1] -= lv[1] * (0.6 + 0.4 * Math.sin(elapsed * 3 + lv[2])) * dt;
        lPos[n * 3 + 2] = Math.min(-1.4, lPos[n * 3 + 2] + Math.sin(elapsed * 1.7 + lv[2]) * 0.2 * dt);
        if (lPos[n * 3 + 1] < 0.05 || lPos[n * 3] > 14) spawnLeaf(n, false);
      }
      lGeo.attributes.position.needsUpdate = true;
    }
    // automática; cede a vez se o jogo estiver chamando update()
    function auto() {
      var t = now();
      if (extAt >= 0 && t - extAt < 0.5) return;
      step(t);
    }
    dust.onBeforeRender = auto;
    root.userData.animate = auto;
    root.userData.update = function (tSegundos) {
      extAt = now();
      step(typeof tSegundos === 'number' ? tSegundos : extAt);
    };

    return root;
  }

  function laurenCitySkyTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = 32; c.height = 1024;
    var g = c.getContext('2d'), B = LAUREN_CITY_STAGE.background;
    var gr = g.createLinearGradient(0, 0, 0, 1024);
    gr.addColorStop(0, B.top);
    gr.addColorStop(0.3, '#347fd8');
    gr.addColorStop(0.58, B.middle);
    gr.addColorStop(0.82, '#aed5f2');
    gr.addColorStop(1, B.bottom);
    g.fillStyle = gr;
    g.fillRect(0, 0, 32, 1024);
    // pontilhado mínimo: evita faixas visíveis no degradê
    var img = g.getImageData(0, 0, 32, 1024), d = img.data, st = 7;
    for (var i = 0; i < d.length; i += 4) {
      st = (Math.imul(st, 1664525) + 1013904223) >>> 0;
      var n = ((st >>> 8) / 16777216 - 0.5) * 2.4;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
    return markSRGB(THREE, new THREE.CanvasTexture(c));
  }

  global.LAUREN_CITY_STAGE = LAUREN_CITY_STAGE;
  global.createLaurenCityStage = createLaurenCityStage;
  global.laurenCitySkyTexture = laurenCitySkyTexture;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      LAUREN_CITY_STAGE: LAUREN_CITY_STAGE,
      createLaurenCityStage: createLaurenCityStage,
      laurenCitySkyTexture: laurenCitySkyTexture
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
