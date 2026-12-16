/* Kombrio DEMO — démonstration commerciale, base fictive séparée (projet Supabase kombrio-demo).
   Rien ici n'est relié à Kombrio : pas de vrai compte, pas de Pix, pas d'e-mail.
   Les téléphones lisent l'état commun chaque seconde : tout s'affiche en même temps. */
(function () {
  'use strict';
  var API = 'https://tfpuljlawhbxjjicibnw.supabase.co/rest/v1/rpc/';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRmcHVsamxhd2hieGpqaWNpYm53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNjU4MDksImV4cCI6MjExMjk0MTgwOX0.gSVF-qvLpsQ-60Axgkk8kGIvglB1VaXBFgWFhRQSYAk';
  var JOIN = 'https://app.kombrio.com.br/partner/#/comecar';
  var RATE = 0.10, FEE = 0.10, SPLIT = 0.80;
  var PLACE = 'Restaurante Sabor da Praia', GUIDE = 'Jean C.', GCODE = 'DEMO-KG-0001', CLIENT = 'Marie';
  var QR_G = 'KDEMO:GUIA:JC', QR_C = 'KDEMO:CLIENTE:MARIE';
  // Réservation par VRAI WhatsApp (16/12) : le restaurateur envoie « DEMO <salle> » au numéro Kombrio Reservas,
  // puis la fonction Kombrio lui envoie les demandes fictives avec les boutons (rien n'est écrit dans la base Kombrio).
  var WA_NUM = '5521920376881', WA_FN = 'https://pdgmmucyzixfxzmrtwhh.supabase.co/functions/v1/whatsapp';
  var waLast = 0;
  function waPush() {   // demande l'envoi sur WhatsApp des réservations en attente (sans effet si personne n'est inscrit)
    if (Date.now() - waLast < 8000) return; waLast = Date.now();
    fetch(WA_FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ demo: R.room }) }).catch(function () { /* hors ligne */ });
  }
  function waOn(s) { return !!(s && s.wa && s.wa_at && Date.now() - s.wa_at < 23 * 3600e3); }
  var LANGS = ['pt', 'en', 'es', 'fr', 'de'];

  var T = {
    pt: { band: 'Demonstração · nada é real', restart: '↺ Recomeçar', np: '{n} pessoas',
      'g.role': 'Guia de turismo · Rio de Janeiro', 'g.title': 'Meu crachá Kombrio', 'g.today': 'Meus ganhos hoje', 'g.feed': 'Agora mesmo', 'g.empty': 'Nada ainda. Apresente seu crachá no restaurante.',
      'g.arr': 'Chegada registrada em {p} · {n} pessoas', 'g.billg': '+ {a} · conta de {b} em {p}', 'g.cat': 'Sua cliente {c} chegou sozinha a {p}', 'g.cbill': 'Sua cliente {c} voltou sozinha a {p}: + {a}',
      'g.book': '{c} pediu uma mesa: {t} · {n} pessoas', 'g.bookok': 'Mesa confirmada para {c} às {t}', 'g.bookalt': '{p} propôs {t} para {c}', 'g.bookno': '{p} recusou o pedido de {c}', 'g.pix': 'Pago por Pix toda semana (simulação)',
      'c.hello': 'Olá {c} 👋', 'c.trip': 'Sua estadia no Rio com {g}', 'c.myqr': 'Meu QR Kombrio', 'c.qrhint': 'Mostre este QR no caixa: seu guia é reconhecido mesmo se você vier sozinha.', 'c.offer': 'Sua oferta Kombrio: caipirinha de boas-vindas 🍹',
      'c.at': 'Você está no {p}. Bom apetite!', 'c.thanks': 'Obrigado pela visita ao {p}! 🌴', 'c.bookt': 'Reservar uma mesa', 'c.today': 'Hoje à noite', 'c.time': 'Horário', 'c.people': 'Pessoas', 'c.send': 'Enviar o pedido',
      'c.wait': 'Pedido enviado ao restaurante…', 'c.ok': 'Mesa confirmada hoje às {t}', 'c.alt': 'O restaurante propõe {t}', 'c.altyes': 'Aceitar {t}', 'c.altno': 'Não, obrigado', 'c.no': 'O restaurante não tem mesa nesse horário.', 'c.again': 'Fazer outro pedido' },
    en: { band: 'Demo · nothing is real', restart: '↺ Start over', np: '{n} people',
      'g.role': 'Tour guide · Rio de Janeiro', 'g.title': 'My Kombrio badge', 'g.today': 'My earnings today', 'g.feed': 'Right now', 'g.empty': 'Nothing yet. Show your badge at the restaurant.',
      'g.arr': 'Arrival recorded at {p} · {n} people', 'g.billg': '+ {a} · bill of {b} at {p}', 'g.cat': 'Your client {c} came alone to {p}', 'g.cbill': 'Your client {c} came back alone to {p}: + {a}',
      'g.book': '{c} asked for a table: {t} · {n} people', 'g.bookok': 'Table confirmed for {c} at {t}', 'g.bookalt': '{p} offered {t} to {c}', 'g.bookno': '{p} declined {c}\'s request', 'g.pix': 'Paid by Pix every week (simulation)',
      'c.hello': 'Hello {c} 👋', 'c.trip': 'Your stay in Rio with {g}', 'c.myqr': 'My Kombrio QR', 'c.qrhint': 'Show this QR at the till: your guide is recognised even if you come alone.', 'c.offer': 'Your Kombrio offer: welcome caipirinha 🍹',
      'c.at': 'You are at {p}. Enjoy your meal!', 'c.thanks': 'Thank you for visiting {p}! 🌴', 'c.bookt': 'Book a table', 'c.today': 'Tonight', 'c.time': 'Time', 'c.people': 'People', 'c.send': 'Send the request',
      'c.wait': 'Request sent to the restaurant…', 'c.ok': 'Table confirmed tonight at {t}', 'c.alt': 'The restaurant offers {t}', 'c.altyes': 'Accept {t}', 'c.altno': 'No, thank you', 'c.no': 'The restaurant has no table at that time.', 'c.again': 'Make another request' },
    es: { band: 'Demostración · nada es real', restart: '↺ Empezar de nuevo', np: '{n} personas',
      'g.role': 'Guía de turismo · Río de Janeiro', 'g.title': 'Mi credencial Kombrio', 'g.today': 'Mis ganancias hoy', 'g.feed': 'Ahora mismo', 'g.empty': 'Nada todavía. Muestra tu credencial en el restaurante.',
      'g.arr': 'Llegada registrada en {p} · {n} personas', 'g.billg': '+ {a} · cuenta de {b} en {p}', 'g.cat': 'Tu clienta {c} llegó sola a {p}', 'g.cbill': 'Tu clienta {c} volvió sola a {p}: + {a}',
      'g.book': '{c} pidió una mesa: {t} · {n} personas', 'g.bookok': 'Mesa confirmada para {c} a las {t}', 'g.bookalt': '{p} propuso {t} a {c}', 'g.bookno': '{p} rechazó el pedido de {c}', 'g.pix': 'Pagado por Pix cada semana (simulación)',
      'c.hello': 'Hola {c} 👋', 'c.trip': 'Tu estancia en Río con {g}', 'c.myqr': 'Mi QR Kombrio', 'c.qrhint': 'Muestra este QR en la caja: tu guía es reconocido aunque vengas sola.', 'c.offer': 'Tu oferta Kombrio: caipiriña de bienvenida 🍹',
      'c.at': 'Estás en {p}. ¡Buen provecho!', 'c.thanks': '¡Gracias por tu visita a {p}! 🌴', 'c.bookt': 'Reservar una mesa', 'c.today': 'Esta noche', 'c.time': 'Hora', 'c.people': 'Personas', 'c.send': 'Enviar el pedido',
      'c.wait': 'Pedido enviado al restaurante…', 'c.ok': 'Mesa confirmada esta noche a las {t}', 'c.alt': 'El restaurante propone {t}', 'c.altyes': 'Aceptar {t}', 'c.altno': 'No, gracias', 'c.no': 'El restaurante no tiene mesa a esa hora.', 'c.again': 'Hacer otro pedido' },
    fr: { band: 'Démonstration · rien n\'est réel', restart: '↺ Recommencer', np: '{n} personnes',
      'g.role': 'Guide de tourisme · Rio de Janeiro', 'g.title': 'Mon badge Kombrio', 'g.today': 'Mes gains aujourd\'hui', 'g.feed': 'En ce moment', 'g.empty': 'Rien pour l\'instant. Présentez votre badge au restaurant.',
      'g.arr': 'Arrivée enregistrée chez {p} · {n} personnes', 'g.billg': '+ {a} · addition de {b} chez {p}', 'g.cat': 'Votre cliente {c} est venue seule chez {p}', 'g.cbill': 'Votre cliente {c} est revenue seule chez {p} : + {a}',
      'g.book': '{c} a demandé une table : {t} · {n} personnes', 'g.bookok': 'Table confirmée pour {c} à {t}', 'g.bookalt': '{p} propose {t} à {c}', 'g.bookno': '{p} a refusé la demande de {c}', 'g.pix': 'Payé par Pix chaque semaine (simulation)',
      'c.hello': 'Bonjour {c} 👋', 'c.trip': 'Votre séjour à Rio avec {g}', 'c.myqr': 'Mon QR Kombrio', 'c.qrhint': 'Montrez ce QR à la caisse : votre guide est reconnu même si vous venez seule.', 'c.offer': 'Votre offre Kombrio : caïpirinha de bienvenue 🍹',
      'c.at': 'Vous êtes chez {p}. Bon appétit !', 'c.thanks': 'Merci pour votre visite chez {p} ! 🌴', 'c.bookt': 'Réserver une table', 'c.today': 'Ce soir', 'c.time': 'Heure', 'c.people': 'Personnes', 'c.send': 'Envoyer la demande',
      'c.wait': 'Demande envoyée au restaurant…', 'c.ok': 'Table confirmée ce soir à {t}', 'c.alt': 'Le restaurant propose {t}', 'c.altyes': 'Accepter {t}', 'c.altno': 'Non merci', 'c.no': 'Le restaurant n\'a pas de table à cette heure-là.', 'c.again': 'Faire une autre demande' },
    de: { band: 'Demo · nichts ist echt', restart: '↺ Neu starten', np: '{n} Personen',
      'g.role': 'Reiseführer · Rio de Janeiro', 'g.title': 'Mein Kombrio-Ausweis', 'g.today': 'Meine Einnahmen heute', 'g.feed': 'Gerade eben', 'g.empty': 'Noch nichts. Zeigen Sie Ihren Ausweis im Restaurant.',
      'g.arr': 'Ankunft bei {p} erfasst · {n} Personen', 'g.billg': '+ {a} · Rechnung über {b} bei {p}', 'g.cat': 'Ihre Kundin {c} kam allein zu {p}', 'g.cbill': 'Ihre Kundin {c} kam allein zu {p} zurück: + {a}',
      'g.book': '{c} hat einen Tisch angefragt: {t} · {n} Personen', 'g.bookok': 'Tisch für {c} um {t} bestätigt', 'g.bookalt': '{p} schlägt {c} {t} vor', 'g.bookno': '{p} hat die Anfrage von {c} abgelehnt', 'g.pix': 'Jede Woche per Pix bezahlt (Simulation)',
      'c.hello': 'Hallo {c} 👋', 'c.trip': 'Ihr Aufenthalt in Rio mit {g}', 'c.myqr': 'Mein Kombrio-QR', 'c.qrhint': 'Zeigen Sie diesen QR an der Kasse: Ihr Guide wird erkannt, auch wenn Sie allein kommen.', 'c.offer': 'Ihr Kombrio-Angebot: Willkommens-Caipirinha 🍹',
      'c.at': 'Sie sind bei {p}. Guten Appetit!', 'c.thanks': 'Danke für Ihren Besuch bei {p}! 🌴', 'c.bookt': 'Tisch reservieren', 'c.today': 'Heute Abend', 'c.time': 'Uhrzeit', 'c.people': 'Personen', 'c.send': 'Anfrage senden',
      'c.wait': 'Anfrage an das Restaurant gesendet…', 'c.ok': 'Tisch heute um {t} bestätigt', 'c.alt': 'Das Restaurant schlägt {t} vor', 'c.altyes': '{t} annehmen', 'c.altno': 'Nein, danke', 'c.no': 'Das Restaurant hat zu dieser Zeit keinen Tisch.', 'c.again': 'Neue Anfrage' }
  };
  var PTNAME = { pt: 'português', en: 'inglês', es: 'espanhol', fr: 'francês', de: 'alemão' };

  // ---------- petits outils ----------
  var $app = document.getElementById('app'), $band = document.getElementById('band');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fill(s, o) { return String(s).replace(/\{(\w)\}/g, function (m, k) { return o && o[k] != null ? o[k] : m; }); }
  function tr(l, k, o) { var d = T[l] || T.pt; return fill(d[k] != null ? d[k] : T.pt[k], o); }
  function brl(n) { return 'R$ ' + (Math.round(n * 100) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function hhmm(ts) { var d = new Date(ts); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  function qrSvg(text) {
    var q = window.qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), p = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) p += 'M' + c + ' ' + r + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + p + '" fill="#000"/></svg>';
  }
  function calc(v) {
    var com = (v.bill || 0) * RATE;
    if (v.kind === 'g') return { com: com, guide: com, kombrio: com * FEE, partner: com + com * FEE };
    return { com: com, guide: com * SPLIT, kombrio: com * (1 - SPLIT), partner: com };
  }

  // ---------- salle (room) et route ----------
  function parse() {
    var h = location.hash.replace(/^#\/?/, ''), q = h.split('?'), m = (q[1] || '').match(/(?:^|&)s=([a-z0-9-]{2,20})/);
    if (m) try { localStorage.setItem('kd_room', m[1]); } catch (e) { /* mode privé */ }
    var room = m ? m[1] : (function () { try { return localStorage.getItem('kd_room'); } catch (e) { return null; } })() || 'jc';
    return { view: q[0] || '', room: room };
  }
  var R = parse();

  // ---------- synchronisation ----------
  var S = null, V = -1, busy = false, seen = null, fresh = {};
  function empty() { return { visits: [], bookings: [], lang: 'fr', seq: 0 }; }
  function rpc(fn, body) {
    return fetch(API + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
  }
  function norm(st) { var s = st && st.visits ? st : empty(); if (!s.lang) s.lang = 'fr'; return s; }
  function poll() {
    if (busy || document.hidden) return Promise.resolve();
    return rpc('demo_get', { p_room: R.room, p_v: V }).then(function (res) {
      if (busy) return;
      if (res.state !== undefined) { V = res.v; S = norm(res.state); render(); }
      if (S && waOn(S) && S.bookings.some(function (b) { return b.status === 'pending' && !b.wa_claim; })) waPush();
      else if (S === null) { V = res.v; S = empty(); render(); }
    }).catch(function () { if (S === null) { $app.innerHTML = '<div class="card">Sem conexão… / Connexion…</div>'; } });
  }
  function save(mut) {
    busy = true;
    var tries = 0;
    function go() {
      var next = JSON.parse(JSON.stringify(S || empty())); mut(next);
      return rpc('demo_save', { p_room: R.room, p_expected: V, p_state: next }).then(function (res) {
        if (res.conflict && tries++ < 3) { V = res.v; S = norm(res.state); return go(); }
        if (res.conflict) throw new Error('conflict');
        V = res.v; S = next; busy = false; render();
      });
    }
    return go().catch(function () { busy = false; toast('Erro de conexão — tente de novo'); poll(); });
  }
  function nid(s) { s.seq = (s.seq || 0) + 1; return s.seq; }
  setInterval(poll, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
  window.addEventListener('hashchange', function () { R = parse(); seen = null; render(); });

  // ---------- rendu ----------
  function keysOf(s) { var k = {}; s.visits.forEach(function (v) { k['v' + v.id + (v.bill != null ? 'b' : '')] = 1; }); s.bookings.forEach(function (b) { k['b' + b.id + b.status] = 1; }); return k; }
  function render() {
    if (!S) { $app.innerHTML = '<div class="card mut">…</div>'; return; }
    var k = keysOf(S); fresh = {};
    if (seen) for (var x in k) if (!seen[x]) fresh[x] = 1;
    seen = k;
    var v = R.view;
    if (v === 'p') return partner();
    if (v === 'g' || v === 'c') return mine(v);
    return home();
  }
  function cls(key) { return fresh[key] ? ' new' : ''; }
  function on(sel, ev, fn) { Array.prototype.forEach.call($app.querySelectorAll(sel), function (el) { el.addEventListener(ev, fn); }); }

  // Accueil : sur le téléphone du commercial. Le QR orange à faire scanner au restaurateur.
  function home() {
    $band.textContent = 'Demonstração · nada é real · Démonstration';
    var url = location.href.split('#')[0] + '#/p?s=' + R.room;
    $app.innerHTML = '<div class="home"><h1>Kombrio DEMO</h1><p class="mut">Démo fictive, séparée de Kombrio. Salle : <b>' + esc(R.room) + '</b></p>'
      + '<div class="card" style="text-align:center"><b>1. Le restaurateur scanne ce QR</b><div class="mut">avec l\'appareil photo de son téléphone</div><div class="qr">' + qrSvg(url) + '</div><div class="mut">Abre o app do estabelecimento de demonstração</div></div>'
      + '<a class="card" href="#/g?s=' + esc(R.room) + '"><b>2. Mon téléphone : guide + client →</b><div class="mut">Ton crachá de guide et le QR du client Marie, à montrer au restaurateur</div></a>'
      + '<a class="card" href="#/p?s=' + esc(R.room) + '"><b>App do estabelecimento →</b><div class="mut">Pour essayer seul sur ce téléphone</div></a>'
      + '<div class="foot"><a class="btn o sm" href="liens.html">🔗 Tous les liens de la démo</a><button class="btn bad sm" id="rst">↺ Remettre la démo à zéro</button></div></div>';
    on('#rst', 'click', resetAsk);
  }
  function resetAsk() { if (confirm('Recomeçar a demonstração do zero? / Tout remettre à zéro ?')) save(function (s) { s.visits = []; s.bookings = []; s.seq = 0; s.wa = null; s.wa_at = 0; }).then(function () { toast('✓'); }); }

  // ---------- app du restaurant (pt) ----------
  function partner() {
    document.documentElement.lang = 'pt-BR';
    $band.textContent = 'Demonstração · nada é real';
    var tot = 0, n = 0;
    S.visits.forEach(function (v) { if (v.bill != null) { tot += calc(v).partner; n++; } });
    var open = S.visits.filter(function (v) { return v.bill == null; }).reverse();
    var done = S.visits.filter(function (v) { return v.bill != null; }).reverse();
    var pend = S.bookings.filter(function (b) { return b.status === 'pending' || b.status === 'alt_ask' || b.status === 'accepted' || (b.status === 'alt' && !b.declined); }).reverse();
    var h = '<div class="card"><b style="font-size:1.15rem">' + PLACE + '</b><div class="mut">Copacabana · estabelecimento fictício</div></div>'
      + '<div class="card"><div class="mut">Hoje</div><div class="big">' + n + (n === 1 ? ' passagem' : ' passagens') + '</div><div class="mut">' + brl(tot) + ' em comissões e taxas Kombrio</div></div>'
      + '<button class="btn or" id="scan">📷 Escanear um QR</button>'
      + (waOn(S)
        ? '<div class="card"><span class="pill">✓ WhatsApp ligado</span> <span class="mut">final ' + esc(String(S.wa).slice(-4)) + '</span><div class="mut">Os pedidos de reserva chegam no seu WhatsApp, com botões para responder.</div></div>'
        : '<a class="card" style="display:block;text-decoration:none;color:inherit" target="_blank" rel="noopener" href="https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent('DEMO ' + R.room) + '"><b>📲 Receber os pedidos no meu WhatsApp</b><div class="mut">Toque aqui e envie a mensagem « DEMO ' + esc(R.room) + ' ». Depois, os pedidos de reserva chegam no seu WhatsApp.</div></a>');
    if (pend.length) {
      h += '<h2>Pedidos de reserva</h2>';
      pend.forEach(function (b) {
        if (b.status === 'alt_ask') { h += '<div class="card' + cls('b' + b.id + b.status) + '"><span class="pill w">Outro horário</span><br><b>' + CLIENT + '</b> · escolha o horário no seu WhatsApp</div>'; return; }
        if (b.status === 'alt') { h += '<div class="card' + cls('b' + b.id + b.status) + '"><span class="pill w">Aguardando o cliente</span><br><b>' + CLIENT + '</b> · horário proposto ' + esc(b.alt) + '</div>'; return; }
        if (b.status === 'accepted') { h += '<div class="card' + cls('b' + b.id + b.status) + '"><span class="pill">✓ Cliente aceitou ' + esc(b.alt) + '</span><br><b>' + CLIENT + '</b> · ' + fill(T.pt.np, { n: b.people }) + '<div class="mut">Mesa confirmada às ' + esc(b.alt) + '</div></div>'; return; }
        h += '<div class="card' + cls('b' + b.id + b.status) + '"><span class="pill w">Novo pedido</span><br><b>' + CLIENT + '</b> · cliente do guia ' + GUIDE
          + '<div class="big" style="font-size:1.3rem">Hoje ' + esc(b.time) + ' · ' + fill(T.pt.np, { n: b.people }) + '</div><div class="mut">Fala ' + PTNAME[S.lang || 'fr'] + ' — recebido em português</div>' + (b.wa_sent ? '<div class="mut">📲 Enviado também ao seu WhatsApp: responda por lá ou aqui.</div>' : '')
          + '<button class="btn" data-ok="' + b.id + '">✓ Confirmar</button><div class="row"><button class="btn o sm" data-alt="' + b.id + '">Outro horário</button><button class="btn bad sm" data-no="' + b.id + '">Recusar</button></div></div>';
      });
    }
    if (open.length) {
      h += '<h2>Na casa agora</h2>';
      open.forEach(function (v) {
        h += '<div class="card' + cls('v' + v.id) + '">' + (v.kind === 'g'
          ? '<span class="pill">Guia presente</span><br><b>Guia ' + GUIDE + '</b> chegou com o grupo · ' + fill(T.pt.np, { n: v.people })
          : '<span class="pill w">QR cliente</span><br><b>' + CLIENT + '</b> · cliente do guia ' + GUIDE + '<div class="mut">Veio sem o guia · ' + fill(T.pt.np, { n: v.people }) + '</div>')
          + '<div class="mut">Chegada ' + hhmm(v.at) + '</div><button class="btn" data-bill="' + v.id + '">Registrar a conta</button></div>';
      });
    }
    if (done.length) {
      h += '<h2>Passagens de hoje</h2>';
      done.forEach(function (v) {
        var c = calc(v);
        h += '<div class="card' + cls('v' + v.id + 'b') + '"><span class="pill">✓ Registrado</span> <span class="mut">' + hhmm(v.at) + '</span><br><b>' + (v.kind === 'g' ? 'Guia ' + GUIDE + ' + grupo' : CLIENT + ' (QR cliente, sem guia)') + '</b>'
          + '<div class="line"><span>Conta</span><b>' + brl(v.bill) + '</b></div><div class="line"><span>Comissão (' + RATE * 100 + ' %)</span><b>' + brl(c.com) + '</b></div>'
          + (v.kind === 'g'
            ? '<div class="line mut"><span>→ para o guia</span><span>' + brl(c.guide) + '</span></div><div class="line mut"><span>Taxa Kombrio (10 % da comissão)</span><span>' + brl(c.kombrio) + '</span></div>'
            : '<div class="line mut"><span>→ guia 80 %</span><span>' + brl(c.guide) + '</span></div><div class="line mut"><span>→ Kombrio 20 %</span><span>' + brl(c.kombrio) + '</span></div>')
          + '</div>';
      });
    }
    if (!open.length && !done.length && !pend.length) h += '<p class="mut" style="text-align:center;margin-top:16px">Escaneie o crachá do guia ou o QR do cliente para começar.</p>';
    h += '<div class="foot"><a class="btn o" href="' + JOIN + '" target="_blank" rel="noopener">Cadastrar meu estabelecimento de verdade</a><button class="btn bad sm" id="rst">↺ Recomeçar a demonstração</button></div>';
    $app.innerHTML = h;
    on('#scan', 'click', scanFlow);
    on('#rst', 'click', resetAsk);
    on('[data-bill]', 'click', function () { billSheet(+this.getAttribute('data-bill')); });
    on('[data-ok]', 'click', function () { var id = +this.getAttribute('data-ok'); save(function (s) { s.bookings.forEach(function (b) { if (b.id === id) { b.status = 'confirmed'; b.ans = Date.now(); } }); }); });
    on('[data-no]', 'click', function () { var id = +this.getAttribute('data-no'); save(function (s) { s.bookings.forEach(function (b) { if (b.id === id) { b.status = 'refused'; b.ans = Date.now(); } }); }); });
    on('[data-alt]', 'click', function () { altSheet(+this.getAttribute('data-alt')); });
  }
  function sheet(html, bind) {
    var el = document.createElement('div'); el.className = 'sheet'; el.innerHTML = '<div>' + html + '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { if (e.target === el) el.remove(); });
    bind(el, function () { el.remove(); });
  }
  function scanFlow() {
    scanQr().then(function (text) {
      if (!text) return;
      // Le crachá officiel imprimé de JC (lien de vérification app.kombrio.com.br/g/…) est reconnu comme le guide de la démo.
      // Rien n'est envoyé à Kombrio et le lien n'est gardé nulle part.
      if (text === QR_G || /kombrio\.com\.br\/g\//i.test(text)) return arriveSheet('g');
      if (text === QR_C) return arriveSheet('c');
      toast('Este não é um QR da demonstração Kombrio');
    });
  }
  function arriveSheet(kind) {
    var n = kind === 'g' ? 4 : 2;
    sheet((kind === 'g'
      ? '<div class="row" style="gap:12px"><div class="avatar">JC</div><div><b style="font-size:1.15rem">Guia ' + GUIDE + '</b><div class="mut">' + GCODE + ' · Cadastur ✓</div></div></div>'
      : '<b style="font-size:1.15rem">' + CLIENT + '</b><div class="mut">Cliente do guia ' + GUIDE + ' — veio sem o guia</div>')
      + '<h2>Quantas pessoas?</h2><div class="step"><button data-m>−</button><b id="n">' + n + '</b><button data-p>+</button></div><button class="btn" data-go>Registrar a chegada</button><button class="btn o sm" data-x>Cancelar</button>',
    function (el, close) {
      var $n = el.querySelector('#n');
      el.querySelector('[data-m]').onclick = function () { n = Math.max(1, n - 1); $n.textContent = n; };
      el.querySelector('[data-p]').onclick = function () { n = Math.min(40, n + 1); $n.textContent = n; };
      el.querySelector('[data-x]').onclick = close;
      el.querySelector('[data-go]').onclick = function () { close(); save(function (s) { s.visits.push({ id: nid(s), kind: kind, people: n, bill: null, at: Date.now() }); }); };
    });
  }
  function billSheet(id) {
    var v = null; S.visits.forEach(function (x) { if (x.id === id) v = x; }); if (!v) return;
    sheet('<b>' + (v.kind === 'g' ? 'Guia ' + GUIDE + ' + grupo' : CLIENT + ' (QR cliente)') + '</b><h2>Valor da conta</h2><input class="amt" id="amt" inputmode="numeric" placeholder="R$ 0" autocomplete="off"><div id="pv" class="card" style="margin-top:12px"></div><button class="btn" data-go disabled>Confirmar</button><button class="btn o sm" data-x>Cancelar</button>',
      function (el, close) {
        var inp = el.querySelector('#amt'), pv = el.querySelector('#pv'), go = el.querySelector('[data-go]'), val = 0;
        function upd() {
          val = parseInt(inp.value.replace(/\D/g, '') || '0', 10);
          inp.value = val ? 'R$ ' + val : '';
          var c = calc({ kind: v.kind, bill: val });
          pv.innerHTML = '<div class="line"><span>Comissão (' + RATE * 100 + ' %)</span><b>' + brl(c.com) + '</b></div>' + (v.kind === 'g'
            ? '<div class="line mut"><span>→ guia ' + GUIDE + '</span><span>' + brl(c.guide) + '</span></div><div class="line mut"><span>Taxa Kombrio (10 % da comissão)</span><span>' + brl(c.kombrio) + '</span></div>'
            : '<div class="line mut"><span>→ guia 80 %</span><span>' + brl(c.guide) + '</span></div><div class="line mut"><span>→ Kombrio 20 %</span><span>' + brl(c.kombrio) + '</span></div>');
          go.disabled = !val;
        }
        inp.addEventListener('input', upd); upd(); setTimeout(function () { inp.focus(); }, 60);
        el.querySelector('[data-x]').onclick = close;
        go.onclick = function () { close(); save(function (s) { s.visits.forEach(function (x) { if (x.id === id) { x.bill = val; x.billed = Date.now(); } }); }); };
      });
  }
  function altSheet(id) {
    var b = null; S.bookings.forEach(function (x) { if (x.id === id) b = x; }); if (!b) return;
    var opts = ['19:00', '20:00', '21:00', '22:00'].filter(function (t) { return t !== b.time; });
    sheet('<b>Propor outro horário para ' + CLIENT + '</b><div class="chips" style="margin-top:12px">' + opts.map(function (t) { return '<button data-t="' + t + '">' + t + '</button>'; }).join('') + '</div><button class="btn o sm" data-x>Cancelar</button>',
      function (el, close) {
        el.querySelector('[data-x]').onclick = close;
        Array.prototype.forEach.call(el.querySelectorAll('[data-t]'), function (btn) {
          btn.onclick = function () { var t = btn.getAttribute('data-t'); close(); save(function (s) { s.bookings.forEach(function (x) { if (x.id === id) { x.status = 'alt'; x.alt = t; x.ans = Date.now(); } }); }); };
        });
      });
  }

  // Scanner : BarcodeDetector si possible, sinon jsQR. Boutons de secours pour la démo.
  function scanQr() {
    var box = document.createElement('div'); box.className = 'ov';
    box.innerHTML = '<video playsinline muted></video><p>Aponte para o crachá impresso do guia ou o QR do cliente</p><button class="btn o sm" data-sg>Sem câmera: crachá do guia</button><button class="btn o sm" data-sc>Sem câmera: QR do cliente</button><button class="btn bad sm" data-x>Cancelar</button>';
    document.body.appendChild(box);
    var video = box.querySelector('video'), stream = null, done = false;
    return new Promise(function (resolve) {
      function stop(v) { if (done) return; done = true; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); box.remove(); resolve(v); }
      box.querySelector('[data-x]').onclick = function () { stop(null); };
      box.querySelector('[data-sg]').onclick = function () { stop(QR_G); };
      box.querySelector('[data-sc]').onclick = function () { stop(QR_C); };
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (st) {
        stream = st; if (done) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
        video.srcObject = st; video.play();
        var det = null;
        if ('BarcodeDetector' in window) { try { det = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { det = null; } }
        var ready = det ? Promise.resolve() : new Promise(function (ok, ko) { if (window.jsQR) return ok(); var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
        var cv = document.createElement('canvas'), g = cv.getContext('2d');
        ready.then(function tick() {
          if (done) return;
          var p = Promise.resolve(null);
          if (video.readyState >= 2) {
            if (det) p = det.detect(video).then(function (c) { return c[0] && c[0].rawValue; });
            else { cv.width = video.videoWidth; cv.height = video.videoHeight; g.drawImage(video, 0, 0); var r = window.jsQR(g.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); p = Promise.resolve(r && r.data); }
          }
          p.then(function (t) { if (t) stop(t); else setTimeout(tick, 200); }, function () { setTimeout(tick, 200); });
        });
      }).catch(function () { /* pas de caméra : les boutons de secours restent */ });
    });
  }

  // ---------- téléphone du commercial : guide + client ----------
  function glang() { try { var l = localStorage.getItem('kd_glang'); return LANGS.indexOf(l) >= 0 ? l : 'pt'; } catch (e) { return 'pt'; } }
  function langBar(cur, attr) { return '<div class="langs">' + LANGS.map(function (l) { return '<button ' + attr + '="' + l + '" class="' + (l === cur ? 'on' : '') + '">' + l.toUpperCase() + '</button>'; }).join('') + '</div>'; }
  function mine(which) {
    var room = esc(R.room);
    var seg = '<div class="seg"><a href="#/g?s=' + room + '" class="' + (which === 'g' ? 'on' : '') + '">🪪 Guia</a><a href="#/c?s=' + room + '" class="' + (which === 'c' ? 'on' : '') + '">🙂 Cliente</a></div>';
    if (which === 'g') guide(seg); else client(seg);
  }
  function guide(seg) {
    var l = glang(); document.documentElement.lang = l; $band.textContent = tr(l, 'band');
    var earn = 0; S.visits.forEach(function (v) { if (v.bill != null) earn += calc(v).guide; });
    var ev = [];
    S.visits.forEach(function (v) {
      if (v.kind === 'g') ev.push({ at: v.at, k: 'v' + v.id, h: tr(l, 'g.arr', { p: PLACE, n: v.people }) });
      else ev.push({ at: v.at, k: 'v' + v.id, h: tr(l, 'g.cat', { c: CLIENT, p: PLACE }) });
      if (v.bill != null) {
        var c = calc(v);
        ev.push({ at: v.billed || v.at, k: 'v' + v.id + 'b', pill: '+ ' + brl(c.guide), h: v.kind === 'g' ? tr(l, 'g.billg', { a: brl(c.guide), b: brl(v.bill), p: PLACE }) : tr(l, 'g.cbill', { c: CLIENT, p: PLACE, a: brl(c.guide) }) });
      }
    });
    S.bookings.forEach(function (b) {
      ev.push({ at: b.at, k: 'b' + b.id + 'pending', h: tr(l, 'g.book', { c: CLIENT, t: b.time, n: b.people }) });
      if (b.status === 'confirmed') ev.push({ at: b.ans, k: 'b' + b.id + b.status, pill: '✓', h: tr(l, 'g.bookok', { c: CLIENT, t: b.time }) });
      if (b.status === 'accepted') ev.push({ at: b.ans, k: 'b' + b.id + b.status, pill: '✓', h: tr(l, 'g.bookok', { c: CLIENT, t: b.alt }) });
      if (b.status === 'alt') ev.push({ at: b.ans, k: 'b' + b.id + b.status, h: tr(l, 'g.bookalt', { p: PLACE, t: b.alt, c: CLIENT }) });
      if (b.status === 'refused') ev.push({ at: b.ans, k: 'b' + b.id + b.status, h: tr(l, 'g.bookno', { p: PLACE, c: CLIENT }) });
    });
    ev.sort(function (a, b) { return b.at - a.at; });
    var h = seg + langBar(l, 'data-gl')
      + '<div class="card"><div class="row" style="gap:14px"><div class="avatar">JC</div><div><b style="font-size:1.2rem">' + GUIDE + '</b><div class="mut">' + tr(l, 'g.role') + '</div><div class="mut">' + GCODE + ' · Cadastur ✓</div></div></div>'
      + '<div class="qr">' + qrSvg(QR_G) + '</div><p class="mut" style="text-align:center;margin:0">' + tr(l, 'g.title') + '</p></div>'
      + '<div class="card"><div class="mut">' + tr(l, 'g.today') + '</div><div class="big">' + brl(earn) + '</div><div class="mut">' + tr(l, 'g.pix') + '</div></div>'
      + '<h2>' + tr(l, 'g.feed') + '</h2><div class="feed">' + (ev.length ? ev.map(function (e) { return '<div class="card' + cls(e.k) + '">' + (e.pill ? '<span class="pill">' + esc(e.pill) + '</span> ' : '') + '<span class="mut">' + hhmm(e.at) + '</span><br>' + esc(e.h) + '</div>'; }).join('') : '<p class="mut">' + tr(l, 'g.empty') + '</p>') + '</div>'
      + '<div class="foot"><a class="btn o sm" href="#/?s=' + esc(R.room) + '">QR do estabelecimento</a></div>';
    $app.innerHTML = h;
    on('[data-gl]', 'click', function () { try { localStorage.setItem('kd_glang', this.getAttribute('data-gl')); } catch (e) { /* */ } render(); });
  }
  var form = { time: '20:00', people: 2 };
  function client(seg) {
    var l = S.lang || 'fr'; document.documentElement.lang = l; $band.textContent = tr(l, 'band');
    var last = S.visits.length ? S.visits[S.visits.length - 1] : null;
    var bk = S.bookings.length ? S.bookings[S.bookings.length - 1] : null;
    var h = seg + langBar(l, 'data-cl')
      + '<div class="card"><b style="font-size:1.2rem">' + tr(l, 'c.hello', { c: CLIENT }) + '</b><div class="mut">' + tr(l, 'c.trip', { g: GUIDE }) + '</div></div>';
    if (last) h += '<div class="card' + cls('v' + last.id + (last.bill != null ? 'b' : '')) + '">' + (last.bill != null ? tr(l, 'c.thanks', { p: PLACE }) : tr(l, 'c.at', { p: PLACE })) + '<div class="mut">' + tr(l, 'c.offer') + '</div></div>';
    h += '<div class="card" style="text-align:center"><b>' + tr(l, 'c.myqr') + '</b><div class="qr">' + qrSvg(QR_C) + '</div><div class="mut">' + tr(l, 'c.qrhint') + '</div></div>';
    h += '<h2>' + tr(l, 'c.bookt') + ' · ' + PLACE + '</h2>';
    if (bk && (['pending', 'alt_ask', 'confirmed', 'accepted'].indexOf(bk.status) >= 0 || (bk.status === 'alt' && !bk.declined))) {
      var k = cls('b' + bk.id + bk.status);
      if (bk.status === 'pending' || bk.status === 'alt_ask') h += '<div class="card' + k + '"><span class="pill w">⏳</span> ' + tr(l, 'c.wait') + '<div class="mut">' + tr(l, 'c.today') + ' · ' + bk.time + ' · ' + tr(l, 'np', { n: bk.people }) + '</div></div>';
      else if (bk.status === 'confirmed' || bk.status === 'accepted') h += '<div class="card' + k + '"><span class="pill">✓</span> <b>' + tr(l, 'c.ok', { t: bk.status === 'accepted' ? bk.alt : bk.time }) + '</b><div class="mut">' + PLACE + ' · ' + tr(l, 'np', { n: bk.people }) + '</div><button class="btn o sm" data-again>' + tr(l, 'c.again') + '</button></div>';
      else if (bk.status === 'alt') h += '<div class="card' + k + '"><span class="pill w">!</span> <b>' + tr(l, 'c.alt', { t: bk.alt }) + '</b><button class="btn" data-acc>' + tr(l, 'c.altyes', { t: bk.alt }) + '</button><button class="btn o sm" data-dec>' + tr(l, 'c.altno') + '</button></div>';
    } else {
      if (bk && bk.status === 'refused') h += '<div class="card' + cls('b' + bk.id + bk.status) + '"><span class="pill r">✕</span> ' + tr(l, 'c.no') + '</div>';
      h += '<div class="card"><div class="mut">' + tr(l, 'c.today') + ' · ' + tr(l, 'c.time') + '</div><div class="chips" style="margin:8px 0 12px">' + ['19:00', '20:00', '21:00', '22:00'].map(function (t) { return '<button data-t="' + t + '" class="' + (t === form.time ? 'on' : '') + '">' + t + '</button>'; }).join('') + '</div>'
        + '<div class="mut">' + tr(l, 'c.people') + '</div><div class="step"><button data-m>−</button><b>' + form.people + '</b><button data-p>+</button></div><button class="btn or" data-send>' + tr(l, 'c.send') + '</button></div>';
    }
    $app.innerHTML = h;
    on('[data-cl]', 'click', function () { var nl = this.getAttribute('data-cl'); save(function (s) { s.lang = nl; }); });
    on('[data-t]', 'click', function () { form.time = this.getAttribute('data-t'); render(); });
    on('[data-m]', 'click', function () { form.people = Math.max(1, form.people - 1); render(); });
    on('[data-p]', 'click', function () { form.people = Math.min(20, form.people + 1); render(); });
    on('[data-send]', 'click', function () { var f = { time: form.time, people: form.people }; save(function (s) { s.bookings.push({ id: nid(s), time: f.time, people: f.people, status: 'pending', at: Date.now() }); }).then(function () { waLast = 0; waPush(); }); });
    on('[data-again]', 'click', function () { save(function (s) { var b = s.bookings[s.bookings.length - 1]; if (b) b.status = 'closed'; }); });
    on('[data-acc]', 'click', function () { save(function (s) { var b = s.bookings[s.bookings.length - 1]; if (b) { b.status = 'accepted'; b.ans = Date.now(); } }); });
    on('[data-dec]', 'click', function () { save(function (s) { var b = s.bookings[s.bookings.length - 1]; if (b) b.declined = true; }); });
  }

  poll();
})();
