/* Gods X Gods: Eternal War - VERSAO PC
   Leitor de arquivos do jogo aberto direto do computador (file://).
   O navegador do PC nao deixa a pagina ler modelos 3D, clipes e
   efeitos sonoros soltos quando ela e aberta com dois cliques; por
   isso esses arquivos vem guardados, byte a byte iguais, em
   assets/pc/*.js, e este leitor entrega cada um na hora do pedido.
   Nada aqui muda regra, animacao, som ou visual do jogo. */
(function () {
  'use strict';
  var LISTA = window.__GXPC_LISTA || {};
  var LOCAL = location.protocol === 'file:';
  var espera = Object.create(null); // nome -> {p, ok, no}
  // windows-1252 -> byte (so 0x80-0x9F muda de codigo)
  var W = { 8364: 128, 8218: 130, 402: 131, 8222: 132, 8230: 133, 8224: 134, 8225: 135, 710: 136, 8240: 137, 352: 138,
    8249: 139, 338: 140, 381: 142, 8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8211: 150, 8212: 151, 732: 152,
    8482: 153, 353: 154, 8250: 155, 339: 156, 382: 158, 376: 159 };
  function paraBytes(s) {
    var n = s.length, out = new Uint8Array(n), c;
    for (var i = 0; i < n; i++) { c = s.charCodeAt(i); out[i] = c < 256 ? c : W[c]; }
    return out;
  }
  // cada assets/pc/*.js chama isto com o conteudo do arquivo
  window.__GXPC = function (nome, dados) {
    var e = espera[nome];
    if (e) { delete espera[nome]; e.ok(paraBytes(dados)); }
  };
  function lerServidor(arq) { // jogo hospedado em site: le o mesmo pacote por rede
    return fetchReal(arq).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    }).then(function (ab) {
      var b = new Uint8Array(ab), i = b.indexOf(44) + 2, fim = b.length - 1, o = 0; // __GXPC("nome","....");
      while (b[fim] !== 34) fim--;
      var out = new Uint8Array(fim - i);
      for (; i < fim; i++) {
        var c = b[i];
        if (c === 92) { c = b[++i]; if (c === 110) c = 10; else if (c === 114) c = 13; }
        out[o++] = c;
      }
      return out.slice(0, o);
    });
  }
  function ler(nome) {
    var arq = 'assets/pc/' + LISTA[nome];
    if (!LOCAL) return lerServidor(arq);
    if (espera[nome]) return espera[nome].p;
    var e = {};
    e.p = new Promise(function (ok, no) { e.ok = ok; e.no = no; });
    espera[nome] = e;
    var s = document.createElement('script');
    s.async = true;
    s.charset = 'windows-1252';
    s.onload = s.onerror = function () {
      s.onload = s.onerror = null;
      if (s.parentNode) s.parentNode.removeChild(s);
      if (espera[nome] === e) { delete espera[nome]; e.no(new Error(nome + ': arquivo do jogo nao encontrado em ' + arq)); }
    };
    s.src = arq;
    document.head.appendChild(s);
    return e.p;
  }
  function nomeDe(u) {
    u = String(u).split('#')[0].split('?')[0];
    var i = u.lastIndexOf('assets/');
    return i < 0 ? '' : u.slice(i + 7);
  }
  function tipo(n) {
    return /\.glb$/.test(n) ? 'model/gltf-binary' : /\.json$/.test(n) ? 'application/json' :
      /\.mp3$/.test(n) ? 'audio/mpeg' : /\.wav$/.test(n) ? 'audio/wav' : 'application/octet-stream';
  }
  var fetchReal = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (alvo, opcoes) {
    var u = typeof alvo === 'string' ? alvo : (alvo && alvo.url) || String(alvo);
    if (!/^(blob|data):/.test(u)) {
      var n = nomeDe(u);
      if (n && LISTA[n]) {
        return ler(n).then(function (b) {
          return new Response(b, { status: 200, headers: { 'Content-Type': tipo(n), 'Content-Length': String(b.length) } });
        });
      }
    }
    return fetchReal(alvo, opcoes);
  };
  // texturas soltas que o 3D le direto da pasta: ja vem embutidas
  window.__gxpcTexturas = function () {
    var T = window.__GXPC_TEXTURAS;
    if (!T || typeof THREE === 'undefined' || !THREE.DefaultLoadingManager) return;
    THREE.DefaultLoadingManager.setURLModifier(function (u) {
      if (/^(blob|data):/.test(u)) return u;
      return T[nomeDe(u)] || u;
    });
  };
  window.__GXPC_LOCAL = LOCAL;
})();
