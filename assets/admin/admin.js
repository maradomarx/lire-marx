/* LA CONSOLE D'ADMINISTRATION (liremarx.com/admin), déc. 2026. Reprise de celle de Philo TCG : mêmes graphiques,
 * même Kanban, même rétention, même porte (ces morceaux sont recopiés tels quels de la console de Philo TCG, cartes/admin.js) ;
 * le reste est propre à Lire Marx. Un onglet par sujet :
 *   Accueil     ce qui est à traiter, l'état du serveur en une phrase, la journée, deux courbes
 *   Tâches      les signalements du forum, les bugs et idées des lecteurs, en Kanban
 *   Lecteurs    tous les comptes (le début d'un pseudo suffit), la fiche complète, le muet
 *   Activité    la rétention, la lecture, le forum, les messages, Marx TCG
 *   Modération  les signalements, les dernières notes du forum (masquer, rétablir), les lecteurs muets
 *   Serveur     la santé de la base, dite en clair
 *   Journal     ce que les administrateurs ont fait
 *   Accès       qui est administrateur (les administrateurs sont aussi les modérateurs du forum)
 * Le serveur fait foi : chaque appel passe par une fonction lm_admin_* (supabase/admin.sql) qui vérifie `moderators`.
 * Démo sans serveur : localhost/admin?demo. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname), DEMO = LOCAL && new URLSearchParams(location.search).has('demo');
  var CFG = window.LIREMARX_SUPABASE || {}, URL_SB = CFG.url, PROJET = 'iblovjzsfawckizixgfh';
  var c = DEMO ? demo() : window.supabase.createClient(CFG.url, CFG.anon);
  // ---- (repris tel quel de la console de Philo TCG, cartes/admin.js l. 23-34)
  function fr(n) { return n == null ? '–' : Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 1 }); }
  function quand(ms) { return ms ? new Date(ms).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; }
  function jourFr(d) { return d ? new Date(typeof d === 'string' ? d + 'T12:00:00' : d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : ''; }
  function depuis(ms) {
    if (!ms) return 'jamais'; var s = Math.max(0, Math.round((Date.now() - ms) / 1000));
    return s < 60 ? s + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : s < 86400 ? Math.round(s / 3600) + ' h' : Math.round(s / 86400) + ' j';
  }
  function mo(o) { return o < 1048576 ? Math.round(o / 1024) + ' Ko' : (o / 1048576).toFixed(o < 10485760 ? 1 : 0).replace('.', ',') + ' Mo'; }
  function pc(a, b) { return b ? Math.round(100 * a / b) : 0; }
  async function rpc(f, a) { var r = await c.rpc(f, a || {}); if (r.error) throw new Error(r.error.message); return r.data; }
  function dire(t, ok) { var m = $('msg'); m.textContent = t ? t.charAt(0).toUpperCase() + t.slice(1) : ''; m.className = ok ? 'ok' : ''; if (ok) setTimeout(function () { if (m.textContent === t || m.textContent.toLowerCase() === t.toLowerCase()) m.textContent = ''; }, 3500); }
  function erreur(e) { var m = (e && e.message) || String(e); dire(/administrat/i.test(m) ? 'Ce compte n’est pas administrateur.' : m); }

  var IC = {
    accueil: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>',
    taches: '<rect x="3.500" y="4" width="5" height="16" rx="1.500"/><rect x="9.500" y="4" width="5" height="10" rx="1.500"/><rect x="15.500" y="4" width="5" height="13" rx="1.500"/>',
    lecteurs: '<circle cx="12" cy="8" r="3.500"/><path d="M5 20c0-3.900 3.100-6.500 7-6.500s7 2.600 7 6.500"/>',
    activite: '<path d="M4 19V10M10 19V5M16 19v-7M22 19H2"/>',
    moderation: '<path d="M12 3.5 19 6v5.5c0 4.200-2.900 7.500-7 9-4.100-1.500-7-4.800-7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    serveur: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',
    journal: '<rect x="5" y="3.500" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h3.500"/>',
    acces: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    retours: '<path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 3.5V6a1 1 0 0 1 1-1z"/><path d="M9 10h6M9 13h4"/>',
    bug: '<path d="M9 7.500a3 3 0 0 1 6 0"/><rect x="7" y="7.500" width="10" height="12" rx="5"/><path d="M12 11v8.500M7 12H3.500M17 12h3.500M7.300 16.500 4 18.500M16.700 16.500 20 18.500M7.500 9 4.500 7M16.500 9l3-2"/>',
    idee: '<path d="M12 3.500l1.900 4.600 4.600 1.900-4.600 1.900L12 16.500l-1.900-4.600L5.500 10l4.600-1.900z"/>',
    ok: '<circle cx="12" cy="12" r="8.500"/><path d="m8.500 12 2.500 2.500 4.500-5"/>',
    alerte: '<path d="M12 4 21 19.500H3z"/><path d="M12 10v4M12 17h.01"/>',
    drapeau: '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>'
  };
  function ic(k) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  var ONGLETS = [
    { k: 'accueil', t: 'Accueil', p: 'Ce qui demande votre attention, et la journée en un coup d’œil.' },
    { k: 'taches', t: 'Tâches', p: 'Les signalements du forum, les bugs et les idées des lecteurs, en colonnes. Glissez une carte pour la faire avancer (au doigt : appui long ; au clavier : ← →) ; touchez-la pour tout voir.' },
    { k: 'lecteurs', t: 'Lecteurs', p: 'Tous les comptes ; tapez le début d’un pseudo pour le trouver. Depuis la fiche : ce qu’il lit, ce qu’il écrit, le rendre muet. Chaque geste est noté au journal.' },
    { k: 'activite', t: 'Activité', p: 'Qui revient, ce qui se lit, ce qui s’écrit, et Marx TCG.' },
    { k: 'moderation', t: 'Modération', p: 'Les signalements et les dernières notes du forum. Un lecteur « muet » lit toujours, mais ne peut plus écrire (forum, messages privés).' },
    { k: 'serveur', t: 'Serveur', p: 'La santé de la base, dite en clair. Les chiffres détaillés sont repliés en bas.' },
    { k: 'journal', t: 'Journal', p: 'Tout ce que font les administrateurs : sanctions, notes masquées, signalements traités, accès donnés.' },
    { k: 'acces', t: 'Accès', p: 'Qui peut ouvrir cette page, et comment y venir.' }
  ];
  var S = { v: '', sante: null, nb: { taches: 0, signalements: 0 }, feu: '', tic: null, per: 0, sgTous: false };   // per 0 : tout, depuis la création du site
  var OEUVRES = { 'capital-1': 'Le Capital, livre I', 'capital-2': 'Le Capital, livre II', 'capital-3': 'Le Capital, livre III', 'capital': 'Le Capital',
    'manifeste-parti-communiste': 'Manifeste du parti communiste', 'manifeste': 'Manifeste du parti communiste', 'salaire-prix-profit': 'Salaire, prix et profit',
    'manuscrits-1844': 'Manuscrits de 1844', 'contribution-critique-economie-politique': 'Contribution à la critique de l’économie politique',
    'dix-huit-brumaire': 'Le 18 Brumaire de Louis Bonaparte', '18-brumaire': 'Le 18 Brumaire de Louis Bonaparte', 'grundrisse': 'Grundrisse',
    'ideologie-allemande': 'L’Idéologie allemande', 'critique-programme-gotha': 'Critique du programme de Gotha', 'travail-salarie-capital': 'Travail salarié et capital', 'carnet': 'Le carnet' };
  function oeuvre(w) { return w ? OEUVRES[w] || w : 'sans œuvre'; }
  function forum(n) { return '/oeuvres/forum#d=' + encodeURIComponent(n.parent || n.id); }

  // ------------------------------------------------------------------ la navigation
  function nav() {
    $('nav').innerHTML = ONGLETS.map(function (o) {
      var n = o.k === 'taches' ? S.nb.taches : o.k === 'moderation' ? S.nb.signalements : 0;
      return '<a href="#' + o.k + '"' + (S.v === o.k ? ' aria-current="page"' : '') + '>' + ic(o.k) + '<b>' + o.t + '</b>' +
        (o.k === 'serveur' && S.feu ? '<i class="feu ' + S.feu + '" title="' + (S.feu === 'ok' ? 'Tout va bien' : S.feu === 'att' ? 'À surveiller' : 'Problème') + '"></i>' : '') +
        (n ? '<i class="pt" aria-label="' + n + ' à traiter">' + n + '</i>' : '') + '</a>';
    }).join('');
  }
  var VUES = { accueil: accueil, taches: taches, lecteurs: lecteurs, activite: activite, moderation: moderation, serveur: serveur, journal: journal, acces: acces };
  function montrer(k) {
    var o = ONGLETS.filter(function (x) { return x.k === k; })[0] || ONGLETS[0];
    if (S.v !== o.k) { S.v = o.k; dire(''); }
    if (location.hash.slice(1) !== o.k) history.replaceState(null, '', '#' + o.k);
    nav(); clearInterval(S.tic); $('main').classList.toggle('large', o.k === 'taches');
    var on = document.querySelector('.nav a[aria-current]'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    $('vue').innerHTML = '<div class="titre"><h1>' + o.t + '</h1><span class="r" id="vueR"></span></div><p class="chapo">' + o.p + '</p><div id="corps"><div class="carte vide">Chargement…</div></div>';
    document.title = o.t + ' · Lire Marx admin';
    VUES[o.k]();
    if (o.k === 'serveur' || o.k === 'accueil') S.tic = setInterval(function () { if (!document.hidden) VUES[o.k](true); }, 30000);
  }
  addEventListener('hashchange', function () { montrer(location.hash.slice(1)); try { $('main').focus({ preventScroll: true }); } catch (x) {} scrollTo(0, 0); });
  async function pastilles() {
    try { var d = await rpc('lm_admin_sante'); S.sante = d; S.nb.signalements = d.site.signalements; if (S.v !== 'taches') S.nb.taches = d.site.signalements + d.site.retours; S.feu = diagnostic(d).niveau; } catch (e) {}
    nav();
  }
  $('mode').onclick = function () {
    var m = document.documentElement.dataset.mode === 'sombre' ? 'clair' : 'sombre';
    document.documentElement.dataset.mode = m; try { localStorage.setItem('liremarx.admin.mode', m); } catch (x) {}
  };

  // ------------------------------------------------------------------ le diagnostic du serveur, en clair (pas de tâches automatiques ici : ni pg_cron ni pg_net)
  var TAILLE_MAX = 500 * 1048576;   // l'offre gratuite de Supabase : 500 Mo de base
  function diagnostic(d) {
    var r = [], niv = 'ok', b = d.base, RANG = { ok: 0, att: 1, non: 2 };
    function pb(t, n) { r.push(t); if (RANG[n] > RANG[niv]) niv = n; }
    var p = pc(b.connexions, b.max);
    if (p >= 85) pb('La base est presque saturée : ' + b.connexions + ' connexions sur ' + b.max + '.', 'non');
    else if (p >= 65) pb('La base est chargée : ' + b.connexions + ' connexions sur ' + b.max + '.', 'att');
    if (b.cache != null && b.cache < 95) pb('La base lit beaucoup sur le disque (cache à ' + fr(b.cache) + ' %) : elle manque de mémoire.', 'non');
    else if (b.cache != null && b.cache < 99) pb('La base lit un peu trop sur le disque (cache à ' + fr(b.cache) + ' %).', 'att');
    if (b.lentes && b.lentes.length) pb(b.lentes.length + ' requête' + (b.lentes.length > 1 ? 's tournent' : ' tourne') + ' depuis plus de 5 secondes.', 'att');
    if (b.taille > 0.9 * TAILLE_MAX) pb('La base approche de sa taille maximale : ' + mo(b.taille) + ' sur 500 Mo (offre gratuite).', 'non');
    else if (b.taille > 0.7 * TAILLE_MAX) pb('La base grossit : ' + mo(b.taille) + ' sur 500 Mo (offre gratuite).', 'att');
    return { niveau: niv, raisons: r };
  }
  function etatHtml(d, lien) {
    var g = diagnostic(d), col = g.niveau === 'ok' ? '--ok' : g.niveau === 'att' ? '--att' : '--non';
    var t = g.niveau === 'ok' ? 'Le serveur va bien' : g.niveau === 'att' ? 'Le serveur est à surveiller' : 'Le serveur a un problème';
    var sous = g.niveau === 'ok' ? 'La base répond vite et a de la place (' + mo(d.base.taille) + ' sur 500 Mo).' : 'Ce qui ne va pas :';
    return '<div class="carte etat" style="--c:var(' + col + ')"><span class="rond">' + ic(g.niveau === 'ok' ? 'ok' : 'alerte') + '</span><div><h2>' + t + '</h2><p>' + sous + '</p>' +
      (g.raisons.length ? '<ul>' + g.raisons.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
      (lien ? '<a class="puce aller" href="#serveur">Détails ›</a>' : '') + '</div>';
  }

  // ---- (repris tel quel de la console de Philo TCG, cartes/admin.js l. 164-174)
  // ------------------------------------------------------------------ les tuiles et les courbes
  function tuile(nom, v, s, o) {
    o = o || {};
    return '<div class="carte tu' + (o.c ? ' ' + o.c : '') + '"' + (o.title ? ' title="' + esc(o.title) + '"' : '') + '><span class="n">' + nom + '</span><span class="v">' + v + '</span>' + (s ? '<span class="s">' + s + '</span>' : '') +
      (o.j != null ? '<div class="jauge"><i class="' + (o.jc || '') + '" style="width:' + Math.min(100, Math.max(2, o.j)) + '%"></i></div>' : '') + '</div>';
  }
  // LES GRAPHIQUES : des barres avec leurs axes. À gauche trois ou quatre graduations rondes et leurs lignes, au-dessus
  // l'unité ; dessous des dates lisibles (« 5 nov. », « auj. ») ; les week-ends en fond plus clair ; la valeur écrite
  // sur la plus haute barre et sur celle d'aujourd'hui ; la valeur exacte au survol, au toucher et aux flèches du clavier ;
  // un résumé pour les lecteurs d'écran. graphe(o) : { titre, coul, u: [singulier, pluriel], uc (légende de l'axe),
  // pts: [{ v, t (date ou nom complet), x (étiquette courte), wk }], xs (index des étiquettes), auj, sous }.
  var U = { lecteurs: ['lecteur', 'lecteurs'], inscrits: ['inscrit', 'inscrits'], passages: ['passage', 'passages'], chapitres: ['chapitre', 'chapitres'],
    notes: ['note', 'notes'], messages: ['message', 'messages'], boosters: ['booster', 'boosters'] };
  // ---- (repris tel quel de la console de Philo TCG, cartes/admin.js l. 177-269)
  var CMP = (function () { try { return new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 }); } catch (x) { return null; } })();
  function court(v) { return Math.abs(v) >= 100000 && CMP ? CMP.format(v) : fr(v); }
  function unite(v, u) { return u ? (Math.abs(v) >= 2 ? u[1] : u[0]) : ''; }
  function avecU(v, u) { return fr(v) + (u ? ' ' + unite(v, u) : ''); }
  function graduation(max) {   // un pas rond (1, 2, 2,5 ou 5 × 10ⁿ, entier), trois intervalles au plus
    if (!(max > 0)) return { pas: 1, haut: 1 };
    var brut = max / 3, m = Math.pow(10, Math.floor(Math.log10(brut))), pas = 10 * m;
    [1, 2, 2.5, 5, 10].some(function (k) { var c = k * m; if (c >= 1 && c % 1 === 0 && c >= brut) { pas = c; return true; } return false; });
    return { pas: pas, haut: Math.ceil(max / pas) * pas };
  }
  function pct(x) { return Math.round(x * 100) / 100 + '%'; }
  function graphe(o) {
    var p = o.pts, n = p.length || 1, l = p.map(function (x) { return x.v; }), max = Math.max.apply(null, l.concat([0])), g = graduation(max), H = g.haut;
    var il = p.length - 1, im = l.indexOf(max), bw = 10, gap = n > 40 ? 1.6 : n > 20 ? 2.4 : 3;
    var grad = []; for (var v = 0; v <= H + 1e-9; v += g.pas) grad.push(v);
    var svg = '<svg viewBox="0 0 ' + n * bw + ' 100" preserveAspectRatio="none" aria-hidden="true">' +
      p.map(function (x, i) { return x.wk ? '<rect class="wk" x="' + i * bw + '" y="0" width="' + bw + '" height="100"/>' : ''; }).join('') +
      grad.map(function (v) { var y = (100 - 100 * v / H).toFixed(2); return '<line class="' + (v ? 'gl' : 'z') + '" x1="0" x2="' + n * bw + '" y1="' + y + '" y2="' + y + '" vector-effect="non-scaling-stroke"/>'; }).join('') +
      p.map(function (x, i) {
        var h = x.v ? Math.max(1.2, 100 * x.v / H) : 0;
        return '<rect class="b' + (o.auj && i === il ? ' auj' : '') + '" data-i="' + i + '" x="' + (i * bw + gap / 2).toFixed(2) + '" y="' + (100 - h).toFixed(2) + '" width="' + (bw - gap).toFixed(2) + '" height="' + h.toFixed(2) + '"/>';
      }).join('') + '</svg>';
    // la valeur écrite : la plus haute barre, et aujourd'hui (sauf si elles se touchent à la même hauteur)
    var vals = [];
    if (o.auj && il >= 0) vals.push(il);
    if (max > 0 && im !== il && !(o.auj && Math.abs(il - im) < 2 && Math.abs(l[il] - max) < H * 0.2)) vals.push(im);
    if (!o.auj && max > 0 && vals.indexOf(im) < 0) vals.push(im);
    var etiq = vals.map(function (i) { return '<span class="gr-v' + (o.auj && i === il ? ' auj' : '') + '" style="left:' + pct(100 * (i + 0.5) / n) + ';bottom:' + pct(100 * l[i] / H) + '">' + court(l[i]) + '</span>'; }).join('');
    // les étiquettes du bas : celles qu'on donne, sinon six au plus, comptées depuis la dernière
    var xs = o.xs || (function () { var k = Math.max(1, Math.ceil(n / 6)), r = []; for (var i = il; i >= 0; i -= k) r.unshift(i); if (r[0] > 0 && r[0] < k / 2 && r.length > 2) r.shift(); return r; })();
    var bas = xs.map(function (i) {
      var c = (i + 0.5) / n, cl = c < 0.07 ? ' gr-xg' : c > 0.93 ? ' gr-xd' : '', left = cl === ' gr-xg' ? i / n : cl === ' gr-xd' ? (i + 1) / n : c;
      return '<span' + ((cl + (o.auj && i === il ? ' gr-xa' : '')).trim() ? ' class="' + (cl + (o.auj && i === il ? ' gr-xa' : '')).trim() + '"' : '') + ' style="left:' + pct(100 * left) + '">' + esc(p[i].x) + '</span>';
    }).join('');
    var ph = function (x) { return x ? x.replace(/\.?$/, '. ') : ''; };
    var dit = (ph(o.titre) + (o.de != null ? ph(o.de) : p.length ? ph('Du ' + p[0].t + ' au ' + p[il].t) : '') + (max > 0 ? ph('Le plus haut : ' + avecU(max, o.u) + ', ' + p[im].t) : ph('Aucune valeur')) +
      (o.auj && il >= 0 ? ph('Aujourd’hui : ' + avecU(l[il], o.u)) : '') + ph(o.sous && o.sous.replace(/ · /g, ', '))).trim();
    var don = esc(JSON.stringify({ v: l, t: p.map(function (x) { return x.t; }), u: o.u || null, h: H }));
    return '<div class="carte courbe" style="--c:var(' + o.coul + ')"><div class="ent"><b>' + o.titre + '</b>' + (o.sous ? '<span>' + o.sous + '</span>' : '') + '</div>' +
      '<div class="gr"><div class="gr-u" aria-hidden="true">' + esc(o.uc || '') + '</div>' +
      '<div class="gr-y" aria-hidden="true">' + grad.map(function (v) { return '<span style="bottom:' + pct(100 * v / H) + '">' + (H >= 10000 && CMP ? CMP.format(v) : fr(v)) + '</span>'; }).join('') + '</div>' +
      '<div class="gr-p" tabindex="0" role="img" aria-label="' + esc(dit) + '" data-gr="' + don + '">' + svg + etiq + '</div>' +
      '<div class="gr-x" aria-hidden="true">' + bas + '</div></div></div>';
  }
  var JLONG = { weekday: 'long', day: 'numeric', month: 'short' };
  function ptsJours(serie, cle, auj) {   // [{ j: 'AAAA-MM-JJ', … }] → points d'un graphique jour par jour
    return serie.map(function (x, i) {
      var d = new Date(x.j + 'T12:00:00'), w = d.getDay();
      return { v: Number(x[cle]) || 0, t: d.toLocaleDateString('fr-FR', JLONG), x: auj && i === serie.length - 1 ? 'auj.' : jourFr(x.j), wk: w === 0 || w === 6 };
    });
  }
  // une somme par jour (joueurs venus, inscrits…) ; avec o.niveau, un relevé (les oboles en circulation) : ni total ni moyenne
  function courbe(titre, serie, cle, coul, note, u, o) {
    o = o || {};
    var auj = !o.niveau, pts = ptsJours(serie, cle, auj), l = pts.map(function (x) { return x.v; }), n = l.length || 1, tot = l.reduce(function (a, b) { return a + b; }, 0), max = Math.max.apply(null, l.concat([0]));
    var sous = o.niveau ? 'dernier relevé ' + fr(l[l.length - 1]) + ' · plus bas ' + fr(Math.min.apply(null, l)) + ' · plus haut ' + fr(max)
      : fr(tot) + ' en ' + n + ' j · ' + fr(Math.round(10 * tot / n) / 10) + ' par jour en moyenne';
    return graphe({ titre: titre, coul: coul, u: u, uc: u ? (o.niveau ? u[1] : u[1] + ' par jour') : '', pts: pts, auj: auj, sous: sous + (note ? ' · ' + note : '') });
  }
  // la bulle : un seul élément pour tous les graphiques
  var TIP = null;
  function grDon(z) { if (!z._d) { try { z._d = JSON.parse(z.dataset.gr); } catch (x) { z._d = { v: [], t: [] }; } } return z._d; }
  function grCache() { if (TIP) TIP.hidden = true; document.querySelectorAll('.gr-p rect.on').forEach(function (r) { r.classList.remove('on'); }); }
  function grMontre(z, i) {
    var d = grDon(z), n = d.v.length; if (!n) return;
    i = Math.max(0, Math.min(n - 1, i)); z._i = i;
    if (!TIP) { TIP = document.createElement('div'); TIP.id = 'grTip'; TIP.setAttribute('aria-hidden', 'true'); document.body.appendChild(TIP); }
    document.querySelectorAll('.gr-p rect.on').forEach(function (r) { r.classList.remove('on'); });
    var b = z.querySelector('rect.b[data-i="' + i + '"]'); if (b) b.classList.add('on');
    TIP.innerHTML = '<small>' + esc(d.t[i]) + '</small>' + avecU(d.v[i], d.u);
    TIP.hidden = false;
    var r = z.getBoundingClientRect(), x = r.left + r.width * (i + 0.5) / n, y = r.top + r.height * (1 - Math.min(1, d.v[i] / (d.h || 1))) - 10;
    var w = TIP.offsetWidth, vw = document.documentElement.clientWidth;
    TIP.style.left = Math.max(8 + w / 2, Math.min(vw - 8 - w / 2, x)) + 'px';
    TIP.style.top = Math.max(8 + TIP.offsetHeight, y) + 'px';
  }
  function grIndex(z, e) { var r = z.getBoundingClientRect(); return Math.floor((e.clientX - r.left) / r.width * grDon(z).v.length); }
  document.addEventListener('pointermove', function (e) {
    var z = e.target.closest && e.target.closest('.gr-p');
    if (z) grMontre(z, grIndex(z, e)); else if (e.pointerType === 'mouse' && TIP && !TIP.hidden && !(document.activeElement && document.activeElement.classList.contains('gr-p'))) grCache();
  });
  document.addEventListener('pointerdown', function (e) { var z = e.target.closest && e.target.closest('.gr-p'); if (z) grMontre(z, grIndex(z, e)); else grCache(); });
  document.addEventListener('focusin', function (e) { var z = e.target.classList && e.target.classList.contains('gr-p') ? e.target : null; if (z) grMontre(z, z._i == null ? grDon(z).v.length - 1 : z._i); });
  document.addEventListener('focusout', function (e) { if (e.target.classList && e.target.classList.contains('gr-p')) grCache(); });
  document.addEventListener('keydown', function (e) {
    var z = document.activeElement; if (!z || !z.classList || !z.classList.contains('gr-p')) return;
    var n = grDon(z).v.length, i = z._i == null ? n - 1 : z._i;
    var k = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: n - 1 }[e.key];
    if (k != null) { e.preventDefault(); grMontre(z, k); } else if (e.key === 'Escape') grCache();
  });
  window.addEventListener('scroll', grCache, { passive: true, capture: true });
  window.addEventListener('resize', grCache);
  function sect(titre, expl, corps, droite) { return '<section class="sect"><h2>' + titre + (droite ? '<span class="r">' + droite + '</span>' : '') + '</h2>' + (expl ? '<p class="expl">' + expl + '</p>' : '') + corps + '</section>'; }

  // ------------------------------------------------------------------ ACCUEIL
  async function accueil() {
    var r = await Promise.all([rpc('lm_admin_sante'), rpc('lm_admin_stats', { p_jours: 0 })]).catch(function (e) { erreur(e); return null; });
    if (!r || S.v !== 'accueil') return;
    var d = r[0], j = r[1], z = d.site, auj = j.serie[j.serie.length - 1] || {};
    S.sante = d; S.nb.signalements = z.signalements; S.nb.taches = z.signalements + z.retours; S.feu = diagnostic(d).niveau; nav();
    var faire = [];
    if (z.signalements) faire.push({ h: '#taches', ic: 'drapeau', c: '--non', t: 'Signalements', s: 'notes du forum à examiner', n: z.signalements });
    if (z.retours) faire.push({ h: '#taches', ic: 'retours', c: '--violet', t: 'Retours de lecteurs', s: 'bugs et idées non lus', n: z.retours });
    $('vueR').innerHTML = '<span class="maj" style="color:var(--d);font-size:.84rem">' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '</span>';
    $('corps').innerHTML =
      sect('À traiter', '', '<div class="carte"><ul class="faire">' + (faire.length ? faire.map(function (x) {
        return '<li><a href="' + x.h + '" style="--c:var(' + x.c + ')"><span class="ic">' + ic(x.ic) + '</span><b>' + x.t + '<small>' + x.s + '</small></b><span class="nb">' + x.n + '</span><span class="chev">›</span></a></li>';
      }).join('') : '<li class="rien">' + ic('ok') + 'Rien à traiter.</li>') + '</ul></div>') +
      sect('Le serveur', '', etatHtml(d, true)) +
      sect('Aujourd’hui', 'Depuis minuit, heure de Paris. « Actif » : a laissé une trace ce jour-là (passage, chapitre fini, note, message, booster) ou s’est connecté.', '<div class="tuiles">' +
        tuile('Nouveaux inscrits', fr(auj.inscrits), fr(z.comptes) + ' comptes en tout') +
        tuile('Lecteurs actifs', fr(auj.actifs), fr(z.actifs7) + ' sur 7 jours') +
        tuile('Passages surlignés', fr(auj.passages), '') +
        tuile('Chapitres finis', fr(auj.chapitres), '') +
        tuile('Notes du forum', fr(auj.notes), '') +
        tuile('Messages privés', fr(auj.messages), '') + '</div>') +
      sect('Depuis l’ouverture', 'Du ' + jourFr(j.serie[0].j) + ' (le premier compte) à aujourd’hui. Le détail est dans l’onglet <a href="#activite">Activité</a>.', '<div class="deux">' + courbe('Lecteurs actifs', j.serie, 'actifs', '--bleu', '', U.lecteurs) + courbe('Comptes au total', j.serie, 'comptes', '--violet', '', U.inscrits, { niveau: true }) + '</div>');
  }

  // ------------------------------------------------------------------ ACTIVITÉ
  async function activite() {
    $('vueR').innerHTML = '<div class="puces" id="per">' + [0, 7, 30, 90].map(function (p) { return '<button type="button" class="puce" data-per="' + p + '" aria-pressed="' + (S.per === p) + '">' + (p ? p + ' j' : 'Tout') + '</button>'; }).join('') + '</div>';
    $('per').onclick = function (e) { var b = e.target.closest('[data-per]'); if (b) { S.per = Number(b.dataset.per); activite(); } };
    var d; try { var r = await Promise.all([rpc('lm_admin_stats', { p_jours: S.per }), rpc('lm_admin_retention').catch(function () { return null; })]); d = r[0]; S.ret = r[1]; } catch (e) { erreur(e); return; }
    if (S.v !== 'activite') return;
    var L = d.lecteurs, Le = d.lecture, F = d.forum, M = d.messages, K = d.cartes;
    var ech = K.echanges || {}, echT = Object.keys(ech).reduce(function (a, k) { return a + ech[k]; }, 0);
    $('corps').innerHTML = '<div id="ret">' + retentionHtml() + '</div>' +
      sect('Les lecteurs', '« Actif » : a laissé une trace ce jour-là ou s’est connecté. « Fidèles » : inscrits depuis plus de 7 jours et actifs cette semaine.', '<div class="tuiles">' +
        tuile('Comptes', fr(L.comptes), fr(L.pseudos) + ' avec un pseudo · ' + fr(L.confirmes) + ' e-mails confirmés') +
        tuile('Actifs aujourd’hui', fr(L.actifs1), '') +
        tuile('Actifs en 7 jours', fr(L.actifs7), pc(L.actifs7, L.comptes) + ' % des comptes') +
        tuile('Actifs en 30 jours', fr(L.actifs30), '') +
        tuile('Fidèles', L.anciens ? pc(L.revenus, L.anciens) + ' %' : '–', L.anciens ? fr(L.revenus) + ' sur ' + fr(L.anciens) + ' anciens comptes' : 'pas encore de comptes de plus de 7 jours') + '</div>') +
      sect('Jour par jour', d.serie && d.serie.length ? 'Du ' + jourFr(d.serie[0].j) + (S.per ? '' : ' (le premier compte)') + ' à aujourd’hui, ' + d.serie.length + ' jours.' : '', '<div class="deux">' +
        courbe('Comptes au total', d.serie, 'comptes', '--violet', '', U.inscrits, { niveau: true }) +
        courbe('Lecteurs actifs', d.serie, 'actifs', '--bleu', '', U.lecteurs) + courbe('Nouveaux inscrits', d.serie, 'inscrits', '--violet', '', U.inscrits) +
        courbe('Passages surlignés', d.serie, 'passages', '--att', '', U.passages) + courbe('Chapitres finis', d.serie, 'chapitres', '--ok', '', U.chapitres) +
        courbe('Notes du forum', d.serie, 'notes', '--non', '', U.notes) + courbe('Messages privés', d.serie, 'messages', '--violet', '', U.messages) +
        courbe('Boosters ouverts (Marx TCG)', d.serie, 'boosters', '--att', '', U.boosters) + '</div>') +
      sect('La lecture', 'Depuis l’ouverture du site.', '<div class="tuiles">' +
        tuile('Passages surlignés', fr(Le.passages), fr(Le.annotes) + ' avec une note · par ' + fr(Le.surligneurs) + ' lecteurs') +
        tuile('Chapitres finis', fr(Le.chapitres), 'par ' + fr(Le.lecteurs) + ' lecteurs') + '</div>' +
        '<div class="carte defile" style="margin-top:10px"><table class="tab"><thead><tr><th>Œuvre</th><th class="num">Chapitres finis</th><th class="num">Lecteurs</th><th class="num">Passages</th><th class="num pc">Notes du forum</th></tr></thead><tbody>' +
        (Le.oeuvres || []).map(function (x) { return '<tr><td>' + esc(oeuvre(x.w)) + '</td><td class="num">' + fr(x.chapitres) + '</td><td class="num">' + fr(x.lecteurs) + '</td><td class="num">' + fr(x.passages) + '</td><td class="num pc">' + fr(x.notes) + '</td></tr>'; }).join('') +
        '</tbody></table></div>') +
      '<div class="deux">' +
      sect('Le forum', '', '<div class="tuiles">' + tuile('Discussions', fr(F.notes), fr(F.reponses) + ' réponses · ' + fr(F.auteurs) + ' auteurs') +
        tuile('Soutiens', fr(F.soutiens), '') + tuile('Masquées', fr(F.masquees), fr(F.signalements) + ' signalements en tout', { c: F.masquees ? 'att' : '' }) + '</div>') +
      sect('Les messages privés', 'Le compte seulement : la console ne lit pas les conversations.', '<div class="tuiles">' + tuile('Messages', fr(M.total), fr(M.periode) + ' sur ' + d.jours + ' jours') +
        tuile('Conversations', fr(M.conversations), fr(M.ecrivains) + ' lecteurs ont écrit') + tuile('Contacts', fr(M.contacts), '') + '</div>') + '</div>' +
      sect('Marx TCG', 'Le jeu de cartes du site.', '<div class="tuiles">' +
        tuile('Joueurs', fr(K.joueurs), fr(K.vitrines) + ' vitrines · ' + fr(K.favoris) + ' favoris') +
        tuile('Cartes en circulation', fr(K.exemplaires), fr(K.shiny) + ' shiny · ' + fr(K.legendes) + ' légendaires') +
        tuile('Catalogue couvert', pc(K.distinctes, K.catalogue) + ' %', fr(K.distinctes) + ' cartes sur ' + fr(K.catalogue) + ' possédées par quelqu’un', { j: pc(K.distinctes, K.catalogue) }) +
        tuile('Boosters', fr(K.boosters), 'ouverts · ' + fr(K.reserve) + ' en réserve') +
        tuile('Échanges', fr(echT), Object.keys(ech).map(function (k) { return fr(ech[k]) + ' ' + ({ accepte: 'acceptés', ouvert: 'ouverts', annule: 'annulés', refuse: 'refusés' }[k] || k); }).join(' · ')) + '</div>' +
        '<div class="carte defile" style="margin-top:10px"><table class="tab"><thead><tr><th>Les plus grandes collections</th><th class="num">Cartes</th></tr></thead><tbody>' +
        (K.collectionneurs || []).map(function (x) { return '<tr><td>' + esc(x.p) + '</td><td class="num">' + fr(x.n) + '</td></tr>'; }).join('') + '</tbody></table></div>');
  }
  // ---- (repris tel quel de la console de Philo TCG, cartes/admin.js l. 704-744)
  // ------------------------------------------------------------------ RÉTENTION PAR COHORTE (25 nov. 2026)
  // « Encore là à J7 » : a rejoué au moins une fois 7 jours ou plus après le jour de son inscription.
  // Une case ne compte que les joueurs assez anciens pour l'avoir atteinte (sinon « – ») ;
  // une case partielle (une partie de la cohorte trop jeune) dit sur combien elle porte.
  var RET_J = [1, 3, 7, 14, 30];
  function retLundi(j) { var d = new Date(j + 'T12:00:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toISOString().slice(0, 10); }
  function retEcart(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function retSrc(s) { return s === 'google' ? 'Google' : s === 'mail' ? 'E-mail' : s.slice(5); }
  function retentionHtml() {
    var R = S.ret;
    if (!R || !R.joueurs) return sect('La rétention par cohorte', '', '<div class="carte vide">Pas encore disponible.</div>');
    var G = S.retG || 's', F = S.retS || 'tout', auj = R.auj;
    var sources = {}; R.joueurs.forEach(function (x) { var k = x[2].indexOf('code:') === 0 ? x[2] : x[2]; sources[k] = (sources[k] || 0) + 1; });
    var srcs = Object.keys(sources).sort(function (a, b) { return sources[b] - sources[a]; });
    var js = R.joueurs.filter(function (x) { return F === 'tout' || (F === 'code' ? x[2].indexOf('code:') === 0 : F === 'direct' ? x[2].indexOf('code:') !== 0 : x[2] === F); });
    var coh = {}, ord = [];
    js.forEach(function (x) { var k = G === 's' ? retLundi(x[0]) : x[0]; if (!coh[k]) { coh[k] = []; ord.push(k); } coh[k].push(x); });
    ord.sort().reverse();
    function ligne(nom, liste, fort) {
      var cases = RET_J.map(function (n) {
        var ok = liste.filter(function (x) { return retEcart(x[0], auj) >= n; });
        if (!ok.length) return '<td class="num ret-c ret-v">–</td>';
        var r = ok.filter(function (x) { return x[1].some(function (o) { return o >= n; }); }).length, p = pc(r, ok.length);
        return '<td class="num ret-c" style="--q:' + (p / 100).toFixed(2) + '" title="' + r + ' sur ' + ok.length + '">' + p + ' %' + (ok.length < liste.length ? '<small>sur ' + ok.length + '</small>' : '') + '</td>';
      }).join('');
      return '<tr' + (fort ? ' class="ret-moy"' : '') + '><td>' + nom + '</td><td class="num">' + fr(liste.length) + '</td>' + cases + '</tr>';
    }
    var corps = ligne('Toutes', js, true) + ord.map(function (k) { return ligne(G === 's' ? 'Sem. du ' + jourFr(k) : jourFr(k), coh[k]); }).join('');
    var puce = function (attr, v, cur, txt) { return '<button type="button" class="puce" data-' + attr + '="' + esc(v) + '" aria-pressed="' + (v === cur) + '">' + esc(txt) + '</button>'; };
    var filtres = '<div class="puces">' + puce('retg', 's', G, 'Par semaine') + puce('retg', 'j', G, 'Par jour') + '</div>' +
      (srcs.length < 2 ? '' : '<div class="puces" style="margin-top:6px">' + puce('rets', 'tout', F, 'Toutes sources') + puce('rets', 'direct', F, 'Sans code') + puce('rets', 'code', F, 'Avec un code') +
      srcs.map(function (k) { return puce('rets', k, F, retSrc(k) + ' · ' + sources[k]); }).join('') + '</div>');
    return sect('La rétention par cohorte', 'Part des lecteurs d’une cohorte (même jour ou même semaine d’inscription) qui sont revenus au moins une fois N jours ou plus après leur inscription (une trace laissée ou une connexion).',
      filtres + '<div class="carte defile" style="margin-top:10px"><table class="tab ret"><thead><tr><th>Cohorte</th><th class="num">Lecteurs</th>' +
      RET_J.map(function (n) { return '<th class="num">J' + n + '</th>'; }).join('') + '</tr></thead><tbody>' + corps + '</tbody></table></div>');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-retg],[data-rets]'); if (!b || !$('ret')) return;
    if (b.dataset.retg) S.retG = b.dataset.retg; else S.retS = b.dataset.rets;
    $('ret').innerHTML = retentionHtml();
  });

  // ------------------------------------------------------------------ MODÉRATION
  function initiale(p) { return esc(String(p || '?').charAt(0).toUpperCase()); }
  function jr(j) { if (!j) return '<span class="jr"><i>?</i>compte supprimé</span>'; return '<button type="button" class="jr' + (j.muet ? ' muet' : '') + '" data-fiche="' + esc(j.pseudo || j.mail || '') + '" title="' + esc(j.mail || '') + '"><i>' + initiale(j.pseudo || j.mail) + '</i>' + esc(j.pseudo || 'sans pseudo') + '</button>'; }
  function muetTxt(ms) { if (!ms) return ''; return ms > 4e15 || !isFinite(ms) ? 'muet pour toujours' : 'muet jusqu’au ' + quand(ms); }
  function noteHtml(n) {   // la note du forum : la citation, le texte, l'œuvre, le lien
    if (!n) return '<p class="expl" style="margin:8px 0 0">La note a été effacée.</p>';
    return '<div class="nt' + (n.cache ? ' cache' : '') + '">' + (n.racine ? '<p class="expl" style="margin:0 0 6px">En réponse à : « ' + esc(String(n.racine.t || '').slice(0, 140)) + ' »</p>' : '') +
      (n.quote ? '<q>' + esc(n.quote) + '</q>' : '') + '<p>' + esc(n.t || '') + '</p>' +
      '<small><span>' + esc(oeuvre(n.w)) + '</span><span>' + quand(n.cree) + '</span>' + (n.cache ? '<span class="tag non">masquée</span>' : '') +
      '<a href="' + forum(n) + '" target="_blank" rel="noopener">Voir sur le forum ›</a></small></div>';
  }
  function extraitHtml(t) { return noteHtml(t.cible); }
  function sanctionsHtml(uid, j, sgId) {
    if (j && j.admin) return '';
    if (j && j.muet) return '<button type="button" class="puce" data-lever="' + uid + '">Lever le muet</button>';
    var a = sgId ? 'data-sg="' + esc(sgId) + '" data-act="muet"' : 'data-muet="' + uid + '"';
    return '<button type="button" class="puce non" ' + a + ' data-jours="1">Muet 24 h</button><button type="button" class="puce non" ' + a + ' data-jours="7">Muet 7 j</button><button type="button" class="puce non" ' + a + ' data-jours="">Muet définitif</button>';
  }
  function signalementHtml(s) {
    var traite = /fait|rejete/.test(s.statut);
    return '<article class="carte sg"><div class="qui"><span class="tag' + (traite ? ' ok' : ' non') + '">' + (traite ? 'Traité' : 'Note du forum') + '</span>' + jr(s.de) + '<span class="fl">signale</span>' + jr(s.contre) +
      (s.contre && s.contre.contre > 1 ? '<span class="tag non">' + s.contre.contre + ' signalements contre lui</span>' : '') + (s.contre && s.contre.muet ? '<span class="tag non">' + muetTxt(s.contre.muet) + '</span>' : '') +
      '<span style="margin-left:auto;color:var(--d);font-size:.84rem">' + quand(s.cree) + '</span></div>' +
      (s.texte ? '<p class="motif"><b>Motif</b>' + esc(s.texte) + '</p>' : '') + noteHtml(s.cible) +
      '<div class="puces" style="margin-top:10px">' + (traite ? '<button type="button" class="puce" data-sg="' + esc(s.id) + '" data-act="rouvrir">Rouvrir</button>' :
        '<button type="button" class="puce pri" data-sg="' + esc(s.id) + '" data-act="classer">Classer sans suite</button>' +
        (s.cible && !s.cible.cache ? '<button type="button" class="puce non" data-sg="' + esc(s.id) + '" data-act="masquer">Masquer la note</button>' : '') +
        (s.contre ? sanctionsHtml(s.contre.uid, s.contre, s.id) : '')) + '</div></article>';
  }
  function noteLigne(n) {
    return '<article class="carte sg"><div class="qui">' + jr(n.auteur) + (n.parent ? '<span class="tag">réponse</span>' : '<span class="tag">discussion</span>') +
      (n.signale ? '<span class="tag non">' + n.signale + ' signalement' + (n.signale > 1 ? 's' : '') + '</span>' : '') + '</div>' + noteHtml(n) +
      '<div class="puces" style="margin-top:10px"><button type="button" class="puce' + (n.cache ? '' : ' non') + '" data-masquer="' + esc(n.id) + '" data-cache="' + !n.cache + '">' + (n.cache ? 'Rétablir' : 'Masquer') + '</button></div></article>';
  }
  async function moderation() {
    var d; try { d = await rpc('lm_admin_moderation', { p_tous: S.sgTous }); } catch (e) { erreur(e); return; }
    if (S.v !== 'moderation') return;
    S.nb.signalements = d.ouverts; nav();
    var l = d.liste || [];
    $('corps').innerHTML =
      sect('Signalements', '', '<div class="puces" style="margin-bottom:10px"><button type="button" class="puce" data-tous="0" aria-pressed="' + !S.sgTous + '">À traiter <em>' + (d.ouverts || '') + '</em></button><button type="button" class="puce" data-tous="1" aria-pressed="' + S.sgTous + '">Tous</button></div>' +
        '<div class="rl">' + (l.length ? l.map(signalementHtml).join('') : '<div class="carte vide">' + ic('ok') + ' Aucun signalement à traiter.</div>') + '</div>') +
      sect('Les dernières notes du forum', 'Les 60 plus récentes, masquées comprises. Masquer une note la retire du forum ; Rétablir la remet.',
        (d.notes && d.notes.length ? '<div class="rl notes">' + d.notes.map(noteLigne).join('') + '</div>' : '<div class="carte vide">Aucune note.</div>')) +
      sect('Lecteurs muets', 'Ils lisent, mais ne peuvent plus écrire. Pour chercher un lecteur : l’onglet <a href="#lecteurs">Lecteurs</a>.', (d.muets && d.muets.length ? '<div class="carte"><ul class="hist">' + d.muets.map(function (j) {
        return '<li><b>' + jr(j) + '</b><span class="tx">' + esc(j.motif || '') + '</span><small>' + muetTxt(j.muet) + ' · <button type="button" class="lien-j" data-lever="' + j.uid + '">Lever le muet</button></small></li>'; }).join('') + '</ul></div>' : '<div class="carte vide">Personne.</div>'));
    $('corps').onclick = modClic;
  }
  async function modClic(e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.tous != null) { S.sgTous = b.dataset.tous === '1'; moderation(); return; }
    var j = b.dataset.jours === '' ? null : Number(b.dataset.jours);
    try {
      if (b.dataset.sg) {
        var act = b.dataset.act;
        if (act === 'muet' && j == null && !confirm('Rendre ce lecteur muet pour toujours ? (Vous pourrez lever le muet plus tard.)')) return;
        b.disabled = true;
        await rpc('lm_admin_signalement_traiter', { p_id: b.dataset.sg, p_action: act, p_jours: act === 'muet' ? j : null });
        dire({ classer: 'Signalement classé.', muet: 'Lecteur rendu muet, signalement traité.', masquer: 'Note masquée, signalement traité.', rouvrir: 'Signalement rouvert.' }[act], true);
      } else if (b.dataset.masquer) {
        b.disabled = true; var cache = b.dataset.cache === 'true';
        await rpc('lm_admin_note_masquer', { p_id: b.dataset.masquer, p_cache: cache }); dire(cache ? 'Note masquée.' : 'Note rétablie.', true);
      } else if (b.dataset.muet) {
        if (j == null && !confirm('Rendre ce lecteur muet pour toujours ?')) return;
        b.disabled = true; await rpc('lm_admin_sanctionner', { p_uid: b.dataset.muet, p_jours: j, p_motif: 'à la main' }); dire('Lecteur rendu muet.', true);
      } else if (b.dataset.lever) { b.disabled = true; await rpc('lm_admin_lever', { p_uid: b.dataset.lever }); dire('Muet levé.', true); }
      else return;
      moderation();
    } catch (x) { erreur(x); b.disabled = false; }
  }

  // ------------------------------------------------------------------ LECTEURS : chercher, la fiche complète
  // Un pseudo touché n'importe où dans la console (data-fiche = pseudo ou e-mail, data-voir = uid) mène ici.
  var JO = { q: '', uid: null, tous: null, tri: 'vu', auto: false };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-voir],[data-fiche]'); if (!b) return;
    if (b.closest('#vue') && S.v === 'lecteurs') return;
    e.preventDefault();
    var d = b.closest('dialog[open]'); if (d) d.close();
    if (b.dataset.voir) { JO.uid = b.dataset.voir; } else { JO.q = b.dataset.fiche; JO.uid = null; JO.auto = true; }
    if (S.v === 'lecteurs') lecteurs(); else location.hash = 'lecteurs';
  }, true);
  function ligneLecteur(j) {
    return '<button type="button" class="jl" data-voir="' + esc(j.uid) + '"><i>' + initiale(j.pseudo || j.mail) + '</i><span><b>' + esc(j.pseudo || 'sans pseudo') + '</b>' +
      (j.admin ? '<span class="tag ok">admin</span>' : '') + (j.muet ? '<span class="tag non">muet</span>' : '') + (j.confirme ? '' : '<span class="tag non">non confirmé</span>') + '<small>' + esc(j.mail || '') + '</small></span>' +
      '<span class="jl-c"><b>' + fr(j.chapitres) + '</b> chapitres<small>' + (j.vu ? 'actif le ' + jourFr(j.vu) : 'jamais actif') + '</small></span><span class="chev">›</span></button>';
  }
  var JTRI = { vu: 'Récents', az: 'A → Z', chapitres: 'Lecture', cartes: 'Cartes', inscrit: 'Inscription' };
  function plat(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function rangLecteur(j, q) {
    var p = plat(j.pseudo), m = plat(j.mail);
    if (p.indexOf(q) === 0) return 0;
    if (p.split(/[^a-z0-9]+/).some(function (w) { return w && w.indexOf(q) === 0; })) return 1;
    if (m.indexOf(q) === 0) return 2;
    return p.indexOf(q) >= 0 || m.indexOf(q) >= 0 ? 3 : -1;
  }
  function cmpLecteurs(a, b) {
    if (JO.tri === 'az') return plat(a.pseudo || '~' + a.mail).localeCompare(plat(b.pseudo || '~' + b.mail));
    if (JO.tri === 'chapitres') return (b.chapitres || 0) - (a.chapitres || 0) || (b.passages || 0) - (a.passages || 0);
    if (JO.tri === 'cartes') return (b.cartes || 0) - (a.cartes || 0);
    if (JO.tri === 'inscrit') return (b.inscrit || 0) - (a.inscrit || 0);
    return String(b.vu || '').localeCompare(String(a.vu || '')) || (b.inscrit || 0) - (a.inscrit || 0);
  }
  async function lecteurs() {
    var z = $('corps'); if (!z) return;
    if (JO.uid) return fiche(JO.uid);
    $('vueR').innerHTML = '';
    z.innerHTML = '<div class="cherche"><label class="sr" for="joQ">Pseudo ou e-mail</label><input class="champ" id="joQ" type="search" autocomplete="off" spellcheck="false" placeholder="Pseudo ou e-mail" value="' + esc(JO.q) + '"></div>' +
      '<div class="puces jo-tri">' + Object.keys(JTRI).map(function (k) { return '<button type="button" class="puce' + (JO.tri === k ? ' pri' : '') + '" data-jtri="' + k + '">' + JTRI[k] + '</button>'; }).join('') + '<span class="jo-n" id="joN"></span></div>' +
      '<div class="jls" id="joR">' + (JO.tous ? '' : '<div class="carte vide">Chargement…</div>') + '</div>';
    var champ = $('joQ');
    champ.oninput = function () { JO.q = champ.value; listeLecteurs(); };
    champ.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); var b = $('joR').querySelector('[data-voir]'); if (b) b.click(); } };
    z.onclick = function (e) {
      var t = e.target.closest('[data-jtri]'); if (t) { JO.tri = t.dataset.jtri; z.querySelectorAll('[data-jtri]').forEach(function (x) { x.classList.toggle('pri', x === t); }); listeLecteurs(); return; }
      var b = e.target.closest('[data-voir]'); if (b) { JO.uid = b.dataset.voir; fiche(JO.uid); scrollTo(0, 0); }
    };
    if (JO.tous) listeLecteurs();
    try { JO.tous = (await rpc('lm_admin_lecteurs')) || []; } catch (e) { erreur(e); return; }
    if (S.v !== 'lecteurs' || JO.uid || !$('joR')) return;
    if (JO.auto) {
      JO.auto = false; var q = plat(JO.q).trim();
      var ex = JO.tous.filter(function (j) { return plat(j.pseudo) === q || plat(j.mail) === q; });
      if (ex.length === 1) { JO.uid = ex[0].uid; return fiche(JO.uid); }
    }
    listeLecteurs();
    if (!JO.q && matchMedia('(pointer:fine)').matches) champ.focus();
  }
  function listeLecteurs() {
    var z = $('joR'), n = $('joN'); if (!z || !JO.tous) return;
    var q = plat(JO.q).trim(), l = JO.tous.slice();
    if (q) l = l.map(function (j) { return [rangLecteur(j, q), j]; }).filter(function (x) { return x[0] >= 0; })
      .sort(function (a, b) { return a[0] - b[0] || cmpLecteurs(a[1], b[1]); }).map(function (x) { return x[1]; });
    else l.sort(cmpLecteurs);
    if (n) n.textContent = q ? fr(l.length) + ' sur ' + fr(JO.tous.length) : fr(JO.tous.length) + ' lecteurs';
    z.innerHTML = l.length ? '<div class="carte liste">' + l.map(ligneLecteur).join('') + '</div>' : '<div class="carte vide">Aucun lecteur.</div>';
  }
  var ST = { nouveau: 'Nouveau', vu: 'Vu', en_cours: 'En cours', fait: 'Fait', rejete: 'Rejeté' };
  // ---- (repris tel quel de la console de Philo TCG, cartes/admin.js l. 344-354)
  function ctxPuces(x) {
    var c = x || {}, l = [];
    if (c.os || c.nav) l.push([c.os, c.nav].filter(Boolean).join(' · '));
    if (c.ecran) l.push(c.ecran + (c.dpr ? ' @' + c.dpr + 'x' : ''));
    if (c.vue) l.push('vue : ' + c.vue);
    if (c.jeu) l.push('jeu v' + c.jeu);
    if (c.app) l.push('app installée');
    if (c.mode) l.push(c.mode);
    if (c.adresse && c.adresse !== '/') l.push(c.adresse);
    return l.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
  }
  function jrnTxt(x) {
    var d = x.detail || {};
    switch (x.quoi) {
      case 'muet': return 'Rendu muet ' + (d.jusqua ? 'jusqu’au ' + quand(d.jusqua) : 'pour toujours') + (d.motif ? ' · ' + esc(d.motif) : '');
      case 'lever': return 'Muet levé';
      case 'masquer': return 'Note du forum masquée';
      case 'retablir': return 'Note du forum rétablie';
      case 'admin_ajout': return 'Devenu administrateur';
      case 'admin_retrait': return 'N’est plus administrateur';
      case 'signalement': return 'Signalement : ' + (ST[d.de] || d.de || '?') + ' → ' + (ST[d.vers] || d.vers) + (d.geste === 'masquer' ? ' · note masquée' : d.geste === 'muet' ? ' · auteur rendu muet' : '');
      case 'retour': return 'Retour #' + d.id + ' : ' + (ST[d.de] || d.de || '?') + ' → ' + (ST[d.vers] || d.vers);
      default: return esc(x.quoi);
    }
  }
  var JQ = { muet: 'non', lever: 'ok', masquer: 'att', retablir: 'ok', admin_ajout: 'bleu', admin_retrait: 'bleu', signalement: 'att', retour: 'violet' };
  async function fiche(uid) {
    var j; try { j = await rpc('lm_admin_lecteur', { p_uid: uid }); } catch (e) { erreur(e); JO.uid = null; return; }
    if (S.v !== 'lecteurs' || JO.uid !== uid) return;
    $('vueR').innerHTML = '<button type="button" class="puce" id="joRet">‹ Tous les lecteurs</button>';
    $('joRet').onclick = function () { JO.uid = null; lecteurs(); };
    var tags = (j.admin ? '<span class="tag ok">administrateur</span>' : '') + (j.muet ? '<span class="tag non">' + muetTxt(j.muet) + '</span>' : '') +
      (j.confirme === false ? '<span class="tag non">e-mail non confirmé</span>' : '') + (j.contre ? '<span class="tag non">' + j.contre + ' signalement' + (j.contre > 1 ? 's' : '') + ' contre lui</span>' : '');
    var infos = [
      ['Inscrit', jourFr(j.inscrit) + ' · ' + (j.methode === 'google' ? 'Google' : 'e-mail')],
      ['Actif', j.vu ? 'le ' + jourFr(j.vu) + ' · ' + fr(j.jours30) + ' j sur 30 · ' + fr(j.jours) + ' j en tout' : 'jamais'],
      ['Connexion', j.connexion ? quand(j.connexion) : 'jamais'],
      ['Présentation', j.bio ? esc(j.bio) : '—']
    ];
    var oe = (j.oeuvres || []).map(function (x) { return '<tr><td>' + esc(oeuvre(x.w)) + '</td><td class="num">' + fr(x.n) + '</td></tr>'; }).join('');
    var nts = (j.dernieres || []).map(function (n) { return '<li><b>' + esc(oeuvre(n.w)) + (n.parent ? ' · réponse' : '') + (n.cache ? ' · <span style="color:var(--non)">masquée</span>' : '') + '</b><span class="tx">' + esc(n.t) + '</span><small>' + quand(n.cree) + ' · <a href="' + forum(n) + '" target="_blank" rel="noopener">voir</a></small></li>'; }).join('');
    var ret = (j.retours || []).map(function (r) { return '<li><b>' + (r.genre === 'idee' ? 'Idée' : 'Bug') + ' #' + r.id + ' · ' + (ST[r.statut] || r.statut) + '</b><span class="tx">' + esc(r.texte) + '</span><small>' + quand(r.cree) + '</small></li>'; }).join('');
    var san = (j.sanctions || []).map(function (s) { return '<li><b>' + (s.jusqua > 4e15 ? 'Muet pour toujours' : 'Muet jusqu’au ' + quand(s.jusqua)) + '</b><span class="tx">' + esc(s.motif || '') + '</span><small>' + quand(s.cree) + (s.leve ? ' · levé' : '') + '</small></li>'; }).join('');
    var jou = (j.journal || []).map(function (x) { return '<li style="--c:var(--' + (JQ[x.quoi] || 'd') + ')"><b>' + jrnTxt(x) + '</b><small>' + quand(x.cree) + (x.par ? ' · par ' + esc(x.par) : '') + '</small></li>'; }).join('');
    $('corps').innerHTML =
      '<article class="carte jf"><div class="jf-hd">' + (j.avatar ? '<img class="jf-av" src="' + esc(j.avatar) + '" alt="" style="object-fit:cover">' : '<i class="jf-av">' + initiale(j.pseudo || j.mail) + '</i>') + '<div><h2>' + esc(j.pseudo || 'sans pseudo') + '</h2>' +
        (j.mail ? '<a href="mailto:' + esc(j.mail) + '">' + esc(j.mail) + '</a>' : '') + '<div class="tags">' + tags + '</div></div></div>' +
        '<dl class="jf-i">' + infos.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl></article>' +
      sect('Où il en est', '', '<div class="tuiles">' +
        tuile('Chapitres finis', fr(j.chapitres), (j.oeuvres || []).length + ' œuvre' + ((j.oeuvres || []).length > 1 ? 's' : '')) +
        tuile('Passages surlignés', fr(j.passages), fr(j.annotes) + ' avec une note') +
        tuile('Forum', fr(j.notes) + (j.notes > 1 ? ' notes' : ' note'), fr(j.soutiens) + (j.soutiens > 1 ? ' soutiens donnés' : ' soutien donné')) +
        tuile('Messages', fr(j.messages), fr(j.contacts) + (j.contacts > 1 ? ' contacts' : ' contact')) +
        tuile('Marx TCG', fr(j.cartes) + ' cartes', fr(j.exemplaires) + ' exemplaires · ' + fr(j.shiny) + ' shiny · ' + fr(j.legendes) + ' légendaires') +
        tuile('Boosters en réserve', j.reserve == null ? '–' : fr(j.reserve), '') + '</div>') +
      (oe ? sect('Ce qu’il a lu', 'Chapitres finis, par œuvre.', '<div class="carte defile"><table class="tab"><tbody>' + oe + '</tbody></table></div>') : '') +
      sect('Ses dernières notes du forum', '', nts ? '<div class="carte"><ul class="hist">' + nts + '</ul></div>' : '<div class="carte vide">Aucune note publique.</div>') +
      (j.admin ? '' : sect('Écrire', 'Un lecteur muet lit, mais ne peut plus écrire (forum, messages privés). Chaque geste est noté au journal.', '<div class="carte fo"><div class="puces">' + sanctionsHtml(j.uid, j) + '</div></div>')) +
      (ret ? sect('Ses retours', '', '<div class="carte"><ul class="hist">' + ret + '</ul></div>') : '') +
      (san ? sect('Sanctions', '', '<div class="carte"><ul class="hist">' + san + '</ul></div>') : '') +
      sect('Journal', 'Ce que les administrateurs ont fait pour ce lecteur.', jou ? '<div class="carte"><ul class="hist jrn">' + jou + '</ul></div>' : '<div class="carte vide">Rien encore.</div>');
    $('corps').onclick = async function (e) {
      var b = e.target.closest('button[data-muet],button[data-lever]'); if (!b || b.disabled) return;
      var jj = b.dataset.jours === '' ? null : Number(b.dataset.jours);
      try {
        if (b.dataset.muet) { if (jj == null && !confirm('Rendre ce lecteur muet pour toujours ?')) return; b.disabled = true; await rpc('lm_admin_sanctionner', { p_uid: uid, p_jours: jj, p_motif: 'depuis sa fiche' }); dire('Lecteur rendu muet.', true); }
        else { b.disabled = true; await rpc('lm_admin_lever', { p_uid: uid }); dire('Muet levé.', true); }
        fiche(uid);
      } catch (x) { erreur(x); b.disabled = false; }
    };
  }

  // ------------------------------------------------------------------ JOURNAL
  var JN = { f: '' };
  var JN_F = [['', 'Tout'], ['muet,lever', 'Muets'], ['masquer,retablir,signalement', 'Forum'], ['retour', 'Retours'], ['admin_ajout,admin_retrait', 'Accès']];
  async function journal() {
    var l; try { l = await rpc('lm_admin_journal_lire', { p_limite: 300 }); } catch (e) { erreur(e); return; }
    if (S.v !== 'journal') return;
    var garde = JN.f ? JN.f.split(',') : null, vus = l.filter(function (x) { return !garde || garde.indexOf(x.quoi) >= 0; });
    var jour = '', h = '';
    vus.forEach(function (x) {
      var jj = new Date(x.cree).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      if (jj !== jour) { if (h) h += '</ul></div>'; jour = jj; h += '<h3 class="jn-j">' + jj + '</h3><div class="carte"><ul class="hist jrn">'; }
      h += '<li style="--c:var(--' + (JQ[x.quoi] || 'd') + ')"><b>' + jrnTxt(x) + '</b><small>' + new Date(x.cree).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) +
        (x.cible ? ' · <button type="button" class="lien-j" data-voir="' + esc(x.cible.uid) + '">' + esc(x.cible.pseudo || 'sans pseudo') + '</button>' : '') + (x.par ? ' · par ' + esc(x.par) : ' · automatique') + '</small></li>';
    });
    if (h) h += '</ul></div>';
    $('corps').innerHTML = '<div class="puces" id="jnF">' + JN_F.map(function (x) { return '<button type="button" class="puce" data-jf="' + x[0] + '" aria-pressed="' + (JN.f === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (h || '<div class="carte vide">Rien encore. Le journal commence avec cette console (décembre 2026).</div>');
    $('jnF').onclick = function (e) { var b = e.target.closest('[data-jf]'); if (b) { JN.f = b.dataset.jf; journal(); } };
  }

  // ---- (repris tel quel de la console de Philo TCG, cartes/admin.js l. 797-1074)
  // ------------------------------------------------------------------ TÂCHES : le tableau Kanban (à la Odoo)
  // Les bugs, les idées et les signalements dans cinq colonnes. On glisse une carte d'une colonne à l'autre (souris :
  // tout de suite ; doigt : après un appui long), on la range dans sa colonne ; au clavier : ← → change de colonne,
  // ↑ ↓ range, Entrée ouvre la fiche. Chaque geste part au serveur (lm_admin_tache_maj) ; s'il échoue, on revient.
  // L'ordre d'une carte : son champ « ordre », sinon −date de création (les plus récentes en haut).
  var COLS = [
    { k: 'nouveau', t: 'Nouveau', c: '--bleu' }, { k: 'vu', t: 'Vu', c: '--violet' }, { k: 'en_cours', t: 'En cours', c: '--att' },
    { k: 'fait', t: 'Fait', c: '--ok' }, { k: 'rejete', t: 'Rejeté', c: '--d' }
  ];
  var GENRES = { bug: { t: 'Bug', c: '--non', ic: 'bug' }, idee: { t: 'Idée', c: '--violet', ic: 'idee' }, signalement: { t: 'Signalement', c: '--att', ic: 'drapeau' } };
  var K = { l: [], q: '', g: '', prio: false, plie: {}, drag: null, fiche: null };
  try { K.plie = JSON.parse(localStorage.getItem('liremarx.admin.plie') || '{"rejete":true}'); } catch (x) { K.plie = { rejete: true }; }
  function cle(t) { return t.k + t.id; }
  function rang(t) { return t.ordre != null ? t.ordre : -t.cree; }
  function tache(k, id) { return K.l.filter(function (t) { return t.k === k && String(t.id) === String(id); })[0]; }
  function visible(t) {
    if (K.g && t.genre !== K.g) return false;
    if (K.prio && !t.priorite) return false;
    if (!K.q) return true;
    var q = K.q.toLowerCase(), h = [t.texte, t.note, t.pseudo, t.mail, '#' + t.id, t.de && t.de.pseudo, t.contre && t.contre.pseudo, t.contexte && t.contexte.os].join(' ').toLowerCase();
    return h.indexOf(q) >= 0;
  }
  function colonne(st) { return K.l.filter(function (t) { return t.statut === st && visible(t); }).sort(function (a, b) { return rang(a) - rang(b); }); }
  function etoiles(t, petit) {
    var h = ''; for (var i = 1; i <= 3; i++) h += '<button type="button" class="ke' + (i <= t.priorite ? ' on' : '') + '" data-prio="' + i + '" aria-label="Priorité ' + i + ' sur 3" aria-pressed="' + (i <= t.priorite) + '">★</button>';
    return '<span class="kes' + (petit ? ' petit' : '') + '" role="group" aria-label="Priorité">' + h + '</span>';
  }
  // (20 nov. 2026) le joueur répond à l'équipe depuis « Mes retours » : sa réponse est un retour dont le contexte porte
  // « suite » (la racine du fil). La fiche montre le fil avant le texte : le retour d'origine, notre réponse, ses suites.
  function filHtml(t) {
    if (t.k !== 'r') return '';
    var rac = t.contexte && t.contexte.suite ? tache('r', t.contexte.suite) : t;
    var suites = K.l.filter(function (x) { return x.k === 'r' && x.contexte && String(x.contexte.suite) === String(rac ? rac.id : t.id); }).sort(function (a, b) { return Date.parse(a.cree) - Date.parse(b.cree); });
    if (!(t.contexte && t.contexte.suite) && !suites.length) return '';
    var b = function (x, nous) { return '<div class="kf-b' + (nous ? ' nous' : '') + '"><small>' + (nous ? 'Vous' : esc(t.pseudo || 'Le lecteur')) + '</small><p>' + esc(nous ? x.reponse : x.texte) + '</p></div>'; };
    var h = '';
    if (rac && rac !== t) { h += '<button type="button" class="kf-l" data-kouvre="' + rac.id + '">Retour #' + rac.id + ' ›</button>' + b(rac) + (rac.reponse ? b(rac, true) : ''); }
    else if (t.contexte && t.contexte.suite) h += '<p class="kd-m">Suite du #' + esc(String(t.contexte.suite)) + ' (plus dans le tableau)</p>';
    suites.forEach(function (x) { if (x === t) return; h += b(x) + (x.reponse ? b(x, true) : ''); });
    return h ? '<div class="kf"><h3 class="kd-s">Le fil</h3>' + h + '</div>' : '';
  }
  function carteHtml(t) {
    var g = GENRES[t.genre] || GENRES.bug, c = t.contexte || {}, qui = t.k === 's' ? (t.de && t.de.pseudo || '?') : (t.pseudo || 'sans pseudo');
    var app = t.k === 'r' && (c.os || c.ecran) ? [c.os, c.ecran].filter(Boolean).join(' · ') : '';
    return '<article class="kc" tabindex="0" data-k="' + t.k + '" data-id="' + t.id + '" style="--g:var(' + g.c + ')" aria-label="' + esc(g.t + ' ' + t.id + ' : ' + String(t.texte || '').slice(0, 80)) + '">' +
      '<div class="kc-h"><span class="kg">' + ic(g.ic) + g.t + '</span><span class="kid">#' + t.id + '</span>' + etoiles(t, true) + '</div>' +
      (t.k === 'r' && c.suite ? '<p class="kc-suite">↪ Suite du #' + esc(String(c.suite)) + '</p>' : '') +
      '<p class="kc-t">' + esc(t.k === 's' ? String(t.texte || 'Sans motif') : t.texte) + '</p>' +
      (t.k === 's' ? '<p class="kc-s">' + esc(qui) + ' → <b>' + esc(t.contre && t.contre.pseudo || '?') + '</b>' + (t.contre && t.contre.muet ? ' · muet' : '') + '</p>' : '') +
      '<div class="kc-p"><span class="kav" aria-hidden="true">' + initiale(qui) + '</span><span class="kps">' + esc(qui) + '</span>' +
        (app ? '<span class="kapp">' + esc(app) + '</span>' : '') + (t.note ? '<span class="knote" title="' + esc(t.note) + '">' + ic('retours') + '</span>' : '') +
        (t.reponse ? '<span class="krep" title="Réponse envoyée' + (t.reponseVue ? ', lue' : '') + '" aria-label="Réponse envoyée">↩' + (t.reponseVue ? '✓' : '') + '</span>' : '') +
        '<span class="kdt" title="' + quand(t.cree) + '">' + depuis(t.cree) + '</span></div></article>';
  }
  function colHtml(c) {
    var l = colonne(c.k), pl = !!K.plie[c.k];
    return '<section class="kcol' + (pl ? ' plie' : '') + '" data-st="' + c.k + '" style="--c:var(' + c.c + ')" aria-label="' + c.t + ', ' + l.length + ' tâche' + (l.length > 1 ? 's' : '') + '">' +
      '<header class="kcol-h"><button type="button" class="kplie" data-plie="' + c.k + '" aria-expanded="' + !pl + '" aria-label="' + (pl ? 'Déplier' : 'Replier') + ' ' + c.t + '"><b>' + c.t + '</b><em>' + l.length + '</em></button></header>' +
      '<div class="kl">' + (pl ? '' : l.map(carteHtml).join('') + (l.length ? '' : '<p class="kvide">Glissez une carte ici.</p>')) +
      (!pl && (c.k === 'fait' || c.k === 'rejete') && l.length ? '<p class="kvide">30 derniers jours</p>' : '') + '</div></section>';
  }
  function plancheHtml() { return COLS.map(colHtml).join(''); }
  function filtresHtml() {
    var n = function (g) { return K.l.filter(function (t) { return (!g || t.genre === g) && /nouveau|vu|en_cours/.test(t.statut); }).length; };
    var f = function (g, t) { return '<button type="button" class="puce" data-kg="' + g + '" aria-pressed="' + (K.g === g) + '">' + t + ' <em>' + (n(g) || '') + '</em></button>'; };
    return '<div class="kf"><label class="sr" for="kq">Chercher une tâche</label><input class="champ kq" id="kq" type="search" placeholder="Chercher : texte, pseudo, #numéro" value="' + esc(K.q) + '" autocomplete="off">' +
      '<div class="puces">' + f('', 'Tout') + f('bug', 'Bugs') + f('idee', 'Idées') + f('signalement', 'Signalements') +
      '<button type="button" class="puce" id="kprio" aria-pressed="' + K.prio + '">★ Prioritaires</button></div></div>';
  }
  async function taches() {
    var d; try { d = await rpc('lm_admin_taches', { p_jours: 30 }); } catch (e) { erreur(e); return; }
    if (S.v !== 'taches') return;
    K.l = d.taches || [];
    $('corps').innerHTML = filtresHtml() + '<div class="kb" id="kb" role="region" aria-label="Tableau des tâches">' + plancheHtml() + '</div><p class="sr" id="kdit" aria-live="polite"></p>';
    cabler();
    nbTaches();
  }
  function nbTaches() { S.nb.taches = K.l.filter(function (t) { return t.statut === 'nouveau'; }).length; nav(); }
  function redessiner(focus) {
    var kb = $('kb'); if (!kb) return;
    var sx = kb.scrollLeft, sy = {}; kb.querySelectorAll('.kcol').forEach(function (c) { sy[c.dataset.st] = c.querySelector('.kl').scrollTop; });
    kb.innerHTML = plancheHtml();
    kb.scrollLeft = sx; kb.querySelectorAll('.kcol').forEach(function (c) { c.querySelector('.kl').scrollTop = sy[c.dataset.st] || 0; });
    var f = $('corps').querySelector('.kf'); if (f) { var nf = document.createElement('div'); nf.innerHTML = filtresHtml(); f.querySelector('.puces').innerHTML = nf.querySelector('.puces').innerHTML; }
    if (focus) { var e = kb.querySelector('.kc[data-k="' + focus.k + '"][data-id="' + focus.id + '"]'); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }
    nbTaches();
  }
  // un changement : on le montre tout de suite, on l'envoie, on revient s'il échoue
  async function changer(t, ch, dit) {
    var avant = { statut: t.statut, priorite: t.priorite, ordre: t.ordre, note: t.note };
    Object.assign(t, ch); redessiner(t);
    if (dit) $('kdit').textContent = dit;
    try {
      await rpc('lm_admin_tache_maj', { p_k: t.k, p_id: String(t.id), p_statut: ch.statut || null, p_priorite: ch.priorite != null ? ch.priorite : null,
        p_ordre: ch.ordre != null ? ch.ordre : null, p_note: ch.note != null ? ch.note : null });
      t.maj = Date.now();
    } catch (e) { Object.assign(t, avant); redessiner(t); erreur(e); }
  }
  // la place d'une carte posée à l'index i de la colonne st (sans elle)
  function ordreA(st, i, t) {
    var l = colonne(st).filter(function (x) { return x !== t; }), p = l[i - 1], n = l[i];
    if (!p && !n) return -Date.now();
    if (!p) return rang(n) - 86400000;
    if (!n) return rang(p) + 86400000;
    return (rang(p) + rang(n)) / 2;
  }
  function deplacer(t, st, i, dit) {
    var col = COLS.filter(function (c) { return c.k === st; })[0];
    changer(t, { statut: st, ordre: ordreA(st, i, t) }, dit || (GENRES[t.genre].t + ' ' + t.id + ' : ' + col.t.toLowerCase()));
  }
  function cabler() {
    $('kq').oninput = function () { K.q = this.value.trim(); redessiner(); };
    $('corps').querySelector('.kf .puces').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'kprio') K.prio = !K.prio; else if (b.dataset.kg != null) K.g = b.dataset.kg;
      redessiner();
    };
    var kb = $('kb');
    kb.addEventListener('click', function (e) {
      if (K.vientDeGlisser) return;
      var p = e.target.closest('[data-plie]');
      if (p) { K.plie[p.dataset.plie] = !K.plie[p.dataset.plie]; try { localStorage.setItem('liremarx.admin.plie', JSON.stringify(K.plie)); } catch (x) {} redessiner(); return; }
      var pl = e.target.closest('.kcol.plie'); if (pl) { K.plie[pl.dataset.st] = false; redessiner(); return; }
      var c = e.target.closest('.kc'); if (!c) return;
      var t = tache(c.dataset.k, c.dataset.id), s = e.target.closest('[data-prio]');
      if (s) { var n = Number(s.dataset.prio); changer(t, { priorite: t.priorite === n ? n - 1 : n }, 'Priorité ' + (t.priorite === n ? n - 1 : n) + ' sur 3'); return; }
      ouvrirFiche(t);
    });
    kb.addEventListener('keydown', function (e) {
      var c = e.target.closest('.kc'); if (!c || e.target !== c) return;
      var t = tache(c.dataset.k, c.dataset.id), ci = COLS.findIndex(function (x) { return x.k === t.statut; }), l = colonne(t.statut), i = l.indexOf(t);
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrirFiche(t); }
      else if (e.key === 'ArrowRight' && ci < COLS.length - 1) { e.preventDefault(); K.plie[COLS[ci + 1].k] = false; deplacer(t, COLS[ci + 1].k, 0); }
      else if (e.key === 'ArrowLeft' && ci > 0) { e.preventDefault(); K.plie[COLS[ci - 1].k] = false; deplacer(t, COLS[ci - 1].k, 0); }
      else if (e.key === 'ArrowUp' && i > 0) { e.preventDefault(); deplacer(t, t.statut, i - 1, 'Monté'); }
      else if (e.key === 'ArrowDown' && i < l.length - 1) { e.preventDefault(); deplacer(t, t.statut, i + 1, 'Descendu'); }
    });
    kb.addEventListener('pointerdown', glisserDebut);
  }

  // ---- le glisser : souris tout de suite (au-delà de 5 px), doigt après un appui long de 380 ms
  function glisserDebut(e) {
    var c = e.target.closest('.kc'); if (!c || e.button > 0 || e.target.closest('button')) return;
    var D = K.drag = { c: c, t: tache(c.dataset.k, c.dataset.id), x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, id: e.pointerId, souris: e.pointerType === 'mouse', parti: false };
    if (!D.souris) D.tm = setTimeout(function () { if (K.drag === D) partir(D); }, 380);
    addEventListener('pointermove', glisserBouge, { passive: false });
    addEventListener('pointerup', glisserFin); addEventListener('pointercancel', glisserFin);
  }
  function partir(D) {
    D.parti = true; var r = D.c.getBoundingClientRect();
    D.dx = D.x - r.left; D.dy = D.y - r.top;
    var g = D.g = D.c.cloneNode(true); g.classList.add('kfantome'); g.style.width = r.width + 'px'; g.removeAttribute('tabindex');
    document.body.appendChild(g); D.c.classList.add('kplace'); document.documentElement.classList.add('kglisse');
    if (navigator.vibrate && !D.souris) navigator.vibrate(12);
    suivre(D);
  }
  function glisserBouge(e) {
    var D = K.drag; if (!D || e.pointerId !== D.id) return;
    D.x = e.clientX; D.y = e.clientY;
    if (!D.parti) {
      var m = Math.hypot(D.x - D.x0, D.y - D.y0);
      if (D.souris && m > 5) partir(D);
      else if (!D.souris && m > 8) { clearTimeout(D.tm); glisserStop(); }   // le doigt fait défiler : pas de glisser
      return;
    }
    e.preventDefault(); suivre(D);
  }
  function suivre(D) {
    D.g.style.transform = 'translate(' + (D.x - D.dx) + 'px,' + (D.y - D.dy) + 'px) rotate(2deg)';
    var el = document.elementFromPoint(D.x, D.y), col = el && el.closest('.kcol'), kb = $('kb');
    if (col) {
      if (col.classList.contains('plie')) { col.classList.add('kcible'); D.col = col; D.av = null; }
      else {
        var lst = col.querySelector('.kl'), av = null;
        [].some.call(lst.querySelectorAll('.kc:not(.kplace)'), function (x) { var r = x.getBoundingClientRect(); if (D.y < r.top + r.height / 2) { av = x; return true; } });
        if (av) lst.insertBefore(D.c, av); else { var v = lst.querySelector('.kvide'); lst.insertBefore(D.c, v || null); }
        D.col = col;
      }
      kb.querySelectorAll('.kcol.kcible').forEach(function (x) { if (x !== col) x.classList.remove('kcible'); });
    }
    // défilement automatique près des bords
    cancelAnimationFrame(D.raf);
    var rb = kb.getBoundingClientRect(), vx = D.x < rb.left + 50 ? -14 : D.x > rb.right - 50 ? 14 : 0;
    var l = col && col.querySelector('.kl'), rl = l && l.getBoundingClientRect(), vy = rl ? (D.y < rl.top + 40 ? -12 : D.y > rl.bottom - 40 ? 12 : 0) : 0;
    if (vx || vy) D.raf = requestAnimationFrame(function () { kb.scrollLeft += vx; if (l) l.scrollTop += vy; if (K.drag === D) suivre(D); });
  }
  function glisserFin(e) {
    var D = K.drag; if (!D || (e && e.pointerId !== D.id)) return;
    clearTimeout(D.tm);
    if (D.parti) {
      var col = D.col, t = D.t;
      if (col) {
        var st = col.dataset.st, i = col.classList.contains('plie') ? 0 : [].indexOf.call(col.querySelectorAll('.kc'), D.c);
        K.vientDeGlisser = true; setTimeout(function () { K.vientDeGlisser = false; }, 60);
        glisserStop();
        if (st !== t.statut || colonne(st).indexOf(t) !== i) deplacer(t, st, Math.max(0, i)); else redessiner();
        return;
      }
      glisserStop(); redessiner(); return;
    }
    glisserStop();
  }
  function glisserStop() {
    var D = K.drag; K.drag = null; if (!D) return;
    cancelAnimationFrame(D.raf);
    if (D.g) D.g.remove(); if (D.c) D.c.classList.remove('kplace');
    document.documentElement.classList.remove('kglisse');
    document.querySelectorAll('.kcol.kcible').forEach(function (x) { x.classList.remove('kcible'); });
    removeEventListener('pointermove', glisserBouge); removeEventListener('pointerup', glisserFin); removeEventListener('pointercancel', glisserFin);
  }
  // au doigt, une fois le glisser parti, la page ne défile plus
  document.addEventListener('touchmove', function (e) { if (K.drag && K.drag.parti) e.preventDefault(); }, { passive: false });

  // ---- la fiche d'une tâche
  function ouvrirFiche(t) {
    var dlg = $('kd'); if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'kd'; dlg.className = 'kd'; document.body.appendChild(dlg);
      dlg.addEventListener('click', ficheClic); dlg.addEventListener('close', function () { var f = K.fiche; K.fiche = null; if (f) { var e = document.querySelector('.kc[data-k="' + f.k + '"][data-id="' + f.id + '"]'); if (e) e.focus({ preventScroll: true }); } }); }
    K.fiche = t; dlg.innerHTML = ficheHtml(t);
    if (!dlg.open) dlg.showModal();
  }
  function ficheHtml(t) {
    var g = GENRES[t.genre] || GENRES.bug, prive = false, msg = !!(t.cible && !t.cible.cache), prof = false;
    var stat = COLS.map(function (c) { return '<button type="button" class="puce" data-kst="' + c.k + '" aria-pressed="' + (t.statut === c.k) + '" style="--c:var(' + c.c + ')">' + c.t + '</button>'; }).join('');
    return '<header class="kd-h" style="--g:var(' + g.c + ')"><span class="kg">' + ic(g.ic) + g.t + '</span><b>#' + t.id + '</b>' + etoiles(t) +
      '<button type="button" class="kd-x" data-kfermer aria-label="Fermer">×</button></header>' +
      '<div class="kd-c">' +
      filHtml(t) +
      '<p class="kd-t">' + esc(t.k === 's' ? String(t.texte || 'Sans motif') : t.texte) + '</p>' +
      (t.k === 'r' ? '<p class="kd-m">' + (t.pseudo || t.mail ? '<button type="button" class="lien-j" data-fiche="' + esc(t.pseudo || t.mail) + '">' + esc(t.pseudo || 'sans pseudo') + ' ›</button>' : 'sans pseudo') + (t.mail ? ' · <a href="mailto:' + esc(t.mail) + '">' + esc(t.mail) + '</a>' : '') + ' · ' + quand(t.cree) + '</p>' +
          '<div class="ctx">' + ctxPuces(t.contexte) + '</div><details><summary>Tout le contexte</summary><pre>' + esc(JSON.stringify(t.contexte || {}, null, 2)) + '</pre></details>'
        : '<div class="qui">' + jr(t.de) + '<span class="fl">signale</span>' + jr(t.contre) + (t.contre && t.contre.muet ? '<span class="tag non">' + muetTxt(t.contre.muet) + '</span>' : '') + '</div>' +
          '<p class="kd-m">' + 'Note du forum' + ' · ' + quand(t.cree) + '</p>' + extraitHtml(t)) +
      '<h3 class="kd-s">Déplacer vers</h3><div class="puces kd-st">' + stat + '</div>' +
      (t.k === 's' && !(t.contre && t.contre.admin) ? '<h3 class="kd-s">Modérer</h3><div class="puces">' +
        (msg ? '<button type="button" class="puce non" data-kmod="masquer">Masquer la note</button>' : '') +
        (prof ? '<button type="button" class="puce non" data-kmod="profil">Effacer devise, description, logo</button>' : '') +
        (t.contre && t.contre.muet ? '' : '<button type="button" class="puce non" data-kmod="muet" data-j="1">Muet 24 h</button><button type="button" class="puce non" data-kmod="muet" data-j="7">Muet 7 j</button><button type="button" class="puce non" data-kmod="muet" data-j="">Muet définitif</button>') + '</div>' : '') +
      // RÉPONDRE AU JOUEUR (20 nov. 2026, supabase/retours-reponse.sql) : Noctua la lui lit à sa visite suivante, et un push s'il est abonné
      (false ? '<h3 class="kd-s">Répondre au joueur</h3>' +
        (t.reponse ? '<div class="kd-rep"><p>' + esc(t.reponse) + '</p><small>Envoyée ' + quand(t.repondu) + (t.reponseVue ? ' · lue' : ' · pas encore lue') + '</small></div>' : '') +
        '<textarea class="champ kd-n" id="kdR" rows="3" maxlength="2000" placeholder="Merci ! C’est corrigé dans la dernière version…">' + '</textarea>' +
        '<div class="puces" style="margin-top:8px"><button type="button" class="puce pri" data-krep>' + (t.reponse ? 'Envoyer une nouvelle réponse' : 'Envoyer la réponse') + '</button></div>' +
        '<p class="kd-m">' + esc(t.pseudo || 'Le lecteur') + ' la lira par Noctua, et en notification s’il les a activées.</p>' : '') +
      '<h3 class="kd-s">Note</h3><textarea class="champ kd-n" id="kdN" rows="3" placeholder="Ce qui a été fait, ce qui reste…">' + esc(t.note || '') + '</textarea>' +
      '<div class="puces" style="margin-top:8px"><button type="button" class="puce pri" data-knote>Enregistrer la note</button></div>' +
      '<p class="kd-m" style="margin-top:14px">Créé le ' + quand(t.cree) + (t.maj && t.maj !== t.cree ? ' · modifié le ' + quand(t.maj) : '') + '</p></div>';
  }
  async function ficheClic(e) {
    var dlg = $('kd'), t = K.fiche; if (!t) return;
    if (e.target === dlg || e.target.closest('[data-kfermer]')) { dlg.close(); return; }
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.kouvre) { var r0 = tache('r', b.dataset.kouvre); if (r0) { K.fiche = r0; dlg.innerHTML = ficheHtml(r0); dlg.scrollTop = 0; } return; }
    if (b.dataset.kst) { var st = b.dataset.kst; if (st !== t.statut) { deplacer(t, st, 0); dlg.innerHTML = ficheHtml(Object.assign(t, { statut: st })); } return; }
    if (b.dataset.prio) { var n = Number(b.dataset.prio), p = t.priorite === n ? n - 1 : n; changer(t, { priorite: p }); dlg.innerHTML = ficheHtml(t); return; }
    if (b.hasAttribute('data-knote')) { await changer(t, { note: $('kdN').value }); dire('Note enregistrée.', true); dlg.innerHTML = ficheHtml(t); return; }
    if (b.hasAttribute('data-krep')) {
      var tx = ($('kdR').value || '').trim(); if (tx.length < 2) { $('kdR').focus(); return; }
      if (t.reponse && !confirm('Remplacer la réponse déjà envoyée ? Le lecteur sera prévenu de nouveau.')) return;
      b.disabled = true;
      try {
        var r = await rpc('lm_admin_retour_repondre', { p_id: t.id, p_texte: tx });
        t.reponse = tx; t.repondu = r && r.repondu || Date.now(); t.reponseVue = false; if (t.statut === 'nouveau') t.statut = 'vu';
        dire('Réponse envoyée à ' + (t.pseudo || 'ce lecteur') + '.', true); dlg.innerHTML = ficheHtml(t); redessiner(t);
      } catch (x) { erreur(x); b.disabled = false; }
      return;
    }
    if (b.dataset.kmod) {
      var act = b.dataset.kmod, j = b.dataset.j === '' ? null : Number(b.dataset.j);
      if (act === 'muet' && j == null && !confirm('Rendre ce lecteur muet pour toujours ? (Vous pourrez lever le muet plus tard.)')) return;
      if (act === 'profil' && !confirm('Effacer la devise, la description et le logo de cet équipage ?')) return;
      b.disabled = true;
      try {
        await rpc('lm_admin_signalement_traiter', { p_id: t.id, p_action: act, p_jours: act === 'muet' ? j : null });
        dire({ muet: 'Lecteur rendu muet, signalement fait.', masquer: 'Note masquée, signalement fait.', profil: 'Profil effacé, signalement fait.' }[act], true);
        dlg.close(); taches();
      } catch (x) { erreur(x); b.disabled = false; }
    }
  }

  // ------------------------------------------------------------------ SERVEUR
  async function serveur() {
    var d; try { d = await rpc('lm_admin_sante'); } catch (e) { erreur(e); return; }
    if (S.v !== 'serveur') return;
    S.sante = d; S.feu = diagnostic(d).niveau; nav();
    var b = d.base, pcx = pc(b.connexions, b.max);
    $('vueR').innerHTML = '<span style="color:var(--d);font-size:.84rem">relu à ' + new Date(d.maintenant).toLocaleTimeString('fr-FR') + ' · toutes les 30 s</span>';
    $('corps').innerHTML = etatHtml(d, false) +
      sect('La base de données', 'Là où vivent les comptes, le carnet, le forum, les messages, les cartes. Le cache dit quelle part des lectures se fait en mémoire (rapide) plutôt que sur le disque.', '<div class="tuiles">' +
        tuile('Place occupée', mo(b.taille), 'sur 500 Mo (offre gratuite de Supabase)', { j: 100 * b.taille / TAILLE_MAX }) +
        tuile('Connexions', fr(b.connexions) + ' <small>/ ' + fr(b.max) + '</small>', fr(b.actives) + ' en train de travailler', { j: pcx, jc: pcx >= 85 ? 'non' : pcx >= 65 ? 'att' : '' }) +
        tuile('Lectures en mémoire', b.cache == null ? '–' : fr(b.cache) + ' %', b.cache == null || b.cache >= 99 ? 'très bien' : 'à surveiller', { j: b.cache || 0, jc: b.cache < 95 ? 'non' : b.cache < 99 ? 'att' : '' }) +
        tuile('Requêtes lentes', fr(b.lentes.length), 'en cours depuis plus de 5 s', { c: b.lentes.length ? 'att' : '' }) + '</div>') +
      '<p class="expl" style="margin:12px 2px 0">Pas de tâche automatique ni d’alerte sur ce projet : la base n’a ni pg_cron ni pg_net (offre gratuite).</p>' +
      '<details class="tech"><summary>Détails techniques</summary>' +
        (b.lentes.length ? sect('Requêtes en cours depuis plus de 5 s', '', '<div class="carte defile"><table class="tab"><tbody>' + b.lentes.map(function (x) { return '<tr><td class="num">' + fr(x.s) + ' s</td><td>' + esc(x.etat) + '</td><td class="q">' + esc(x.q) + '</td></tr>'; }).join('') + '</tbody></table></div>') : '') +
        sect('Les requêtes qui coûtent le plus', 'Depuis le dernier redémarrage de la base.', '<div class="carte defile"><table class="tab"><thead><tr><th class="num">Appels</th><th class="num">Moyenne</th><th class="num pc">Total</th><th>Requête</th></tr></thead><tbody>' +
          (d.requetes || []).map(function (x) { return '<tr><td class="num">' + fr(x.n) + '</td><td class="num">' + fr(x.moy) + ' ms</td><td class="num pc">' + fr(Math.round(x.total)) + ' s</td><td class="q">' + esc(x.q) + '</td></tr>'; }).join('') + '</tbody></table></div>') +
        sect('Les plus grosses tables', '', '<div class="carte defile"><table class="tab"><thead><tr><th>Table</th><th class="num">Lignes</th><th class="num">Taille</th></tr></thead><tbody>' +
          (b.tables || []).map(function (x) { return '<tr><td>' + esc(x.t) + '</td><td class="num">' + fr(x.l) + '</td><td class="num">' + mo(x.o) + '</td></tr>'; }).join('') + '</tbody></table></div>') +
        '<p style="color:var(--d);font-size:.84rem;margin:14px 2px 0">Journaux d’erreurs de l’API : <a href="https://supabase.com/dashboard/project/' + PROJET + '/logs/explorer" target="_blank" rel="noopener">tableau de bord Supabase</a>.</p>' +
      '</details>';
  }

  // ------------------------------------------------------------------ ACCÈS
  async function acces() {
    var l; try { l = await rpc('lm_admin_acces'); } catch (e) { erreur(e); return; }
    if (S.v !== 'acces') return;
    var adr = location.origin.replace(/^http:\/\/(localhost|127\.0\.0\.1):\d+/, 'https://liremarx.com') + '/admin';
    $('corps').innerHTML =
      sect('Venir ici', '', '<div class="carte lien"><code>' + esc(adr) + '</code><button type="button" class="puce" id="copier">Copier</button></div>' +
        '<p class="expl" style="margin:10px 2px 0">On se connecte avec son compte Lire Marx (e-mail et mot de passe). La page n’est pas référencée par les moteurs de recherche.</p>') +
      sect('Les administrateurs', 'Ils voient tout ce qui est ici (e-mails des lecteurs, signalements) et sont aussi les modérateurs du forum : « Masquer » y apparaît pour eux. N’ajoutez que des personnes de confiance.', '<div class="carte"><ul class="adm">' + l.map(function (a) {
        return '<li><span><b>' + esc(a.pseudo || 'sans pseudo') + (a.moi ? ' (vous)' : '') + '</b><small>' + esc(a.mail || '') + (a.depuis ? ' · depuis le ' + jourFr(a.depuis) : '') + (a.par ? ' · ajouté par ' + esc(a.par) : '') + '</small></span>' +
          (l.length > 1 ? '<button type="button" class="puce non" data-retirer="' + a.uid + '" data-nom="' + esc(a.pseudo || a.mail) + '">Retirer</button>' : '') + '</li>';
      }).join('') + '</ul><form class="ajout" id="ajF"><label class="sr" for="ajQ">E-mail ou pseudo</label><input class="champ" id="ajQ" type="text" autocomplete="off" placeholder="E-mail ou pseudo exact d’un compte"><button type="submit" class="puce pri">Ajouter</button></form></div>');
    $('copier').onclick = function () { try { navigator.clipboard.writeText(adr); dire('Adresse copiée.', true); } catch (x) {} };
    $('ajF').onsubmit = async function (e) {
      e.preventDefault(); var q = $('ajQ').value.trim(); if (!q) return;
      if (!confirm('Donner l’accès administrateur à « ' + q + ' » ?')) return;
      try { await rpc('lm_admin_ajouter', { p_qui: q }); dire('Accès donné à ' + q + '.', true); acces(); } catch (x) { erreur(x); }
    };
    $('corps').querySelector('.adm').onclick = async function (e) {
      var b = e.target.closest('[data-retirer]'); if (!b) return;
      if (!confirm('Retirer l’accès de « ' + b.dataset.nom + ' » ?')) return;
      try { await rpc('lm_admin_retirer', { p_uid: b.dataset.retirer }); dire('Accès retiré.', true); acces(); } catch (x) { erreur(x); }
    };
  }

  // ---- (repris tel quel de la console de Philo TCG, cartes/admin.js l. 1437-1461)
  // ------------------------------------------------------------------ la porte : connexion
  function porte(dit, sortir) {
    $('app').hidden = true; $('porte').hidden = false;
    if (dit) $('porteDit').textContent = dit;
    $('porteF').hidden = !!sortir; $('porteSortir').hidden = !sortir;
  }
  $('porteF').onsubmit = async function (e) {
    e.preventDefault(); $('porteErr').textContent = ''; $('porteOk').disabled = true;
    var r = await c.auth.signInWithPassword({ email: $('porteMail').value.trim(), password: $('porteMdp').value });
    $('porteOk').disabled = false;
    if (r.error) { $('porteErr').textContent = /invalid/i.test(r.error.message) ? 'E-mail ou mot de passe incorrect.' : r.error.message; return; }
    verifier();
  };
  $('porteSortir').onclick = $('sortir').onclick = async function () { if (!DEMO) await c.auth.signOut(); location.hash = ''; location.reload(); };
  async function verifier() {
    var s = DEMO ? { data: { session: { user: { email: 'admin@liremarx.com' } } } } : await c.auth.getSession();
    var u = s.data.session && s.data.session.user;
    if (!u) { porte('Connectez-vous avec votre compte Lire Marx.'); return; }
    var ok = false; try { ok = await rpc('lm_admin_moi'); } catch (e) {}
    if (!ok) { porte('Le compte ' + (u.email || '') + ' n’est pas administrateur.', true); return; }
    $('porte').hidden = true; $('app').hidden = false; $('moiMail').textContent = u.email || '';
    montrer(location.hash.slice(1)); pastilles(); setInterval(function () { if (!document.hidden) pastilles(); }, 60000);
  }
  verifier();

  // ------------------------------------------------------------------ la démonstration (localhost + ?demo) : des données fictives
  function demo() {
    var now = Date.now(), m = 60000, h = 3600000, D = 864e5;
    var J = function (p, mail, o) { return Object.assign({ uid: 'u-' + p, pseudo: p, mail: mail, inscrit: now - 20 * D, vu: new Date(now - 2 * D).toISOString().slice(0, 10), passages: 12, notes: 1, chapitres: 6, cartes: 140, messages: 3, confirme: true, muet: null, admin: false }, o || {}); };
    var JR = [J('maradomarx', 'admin@liremarx.com', { admin: true, chapitres: 16, cartes: 1302, vu: new Date().toISOString().slice(0, 10) }), J('jucdrc', 'ju@example.com', { cartes: 1335, chapitres: 9 }),
      J('Camarade_Niniane', 'niniane@example.com', { chapitres: 12, notes: 3 }), J('Cantomarx', 'canto@example.com', { contre: 1 }), J('Isidore', 'isidore@example.com', { confirme: false, chapitres: 0, cartes: 69 }),
      J('rosa_l', 'rosa@example.com', { chapitres: 21, vu: new Date(now - D).toISOString().slice(0, 10) }), J('gramsci42', 'g42@example.com', { chapitres: 3, cartes: 0 })];
    var qui = function (j) { return j && { uid: j.uid, pseudo: j.pseudo, mail: j.mail, muet: j.muet, admin: j.admin, contre: j.contre || 0 }; };
    var NT = [
      { id: 'n3', w: 'capital-1', parent: null, quote: 'Le capital est du travail mort, qui, semblable au vampire, ne s’anime qu’en suçant le travail vivant.', t: 'C’est la phrase qui m’a fait lire tout le chapitre X. Qui a une lecture « littérale » du vampire ?', cree: now - 3 * h, cache: false, auteur: JR[2], signale: 0 },
      { id: 'n2', w: 'manifeste-parti-communiste', parent: null, quote: '', t: 'VENEZ SUR MON SERVEUR DISCORD, LIEN EN BIO !!!', cree: now - 9 * h, cache: false, auteur: JR[3], signale: 1 },
      { id: 'n1', w: 'salaire-prix-profit', parent: 'n0', quote: '', t: 'Pas d’accord : Marx ne dit pas que les salaires ne montent jamais, il dit qu’ils ne montent pas au-delà de…', cree: now - 2 * D, cache: true, auteur: JR[5], signale: 0 }];
    var SG = [{ k: 's', id: 'r1', genre: 'signalement', texte: 'Spam', statut: 'nouveau', priorite: 2, ordre: null, note: null, cree: now - 8 * h, maj: now - 8 * h, de: qui(JR[2]), contre: qui(JR[3]), cible: NT[1] }];
    var RT = [{ k: 'r', id: 2, genre: 'bug', texte: 'Sur iPhone, le surlignage d’un passage du Capital saute à la ligne suivante.', statut: 'nouveau', priorite: 1, ordre: null, note: null, cree: now - 40 * m, maj: now - 40 * m, pseudo: 'rosa_l', mail: 'rosa@example.com', contexte: { os: 'iPhone', nav: 'Safari', ecran: '390×844', adresse: '/oeuvres/capital-1' } },
      { k: 'r', id: 1, genre: 'idee', texte: 'Pouvoir exporter le carnet en PDF.', statut: 'vu', priorite: 0, ordre: null, note: null, cree: now - 3 * D, maj: now - 3 * D, pseudo: 'gramsci42', mail: 'g42@example.com', contexte: {} }];
    var MU = [], ADM = [{ uid: 'u-maradomarx', moi: true, pseudo: 'maradomarx', mail: 'admin@liremarx.com', depuis: now - 180 * D, par: null }], JRN = [];
    function noter(q, j, d) { JRN.push({ id: JRN.length + 1, quoi: q, detail: d || {}, cree: Date.now(), par: 'maradomarx', cible: j ? { uid: j.uid, pseudo: j.pseudo } : null }); }
    function serie(n) {
      var l = []; for (var i = n - 1; i >= 0; i--) { var d = new Date(now - i * D).toISOString().slice(0, 10), k = (n - i) / n;
        l.push({ j: d, comptes: Math.round(2 + 19 * k), inscrits: i % 6 === 0 ? 1 : 0, actifs: Math.round(1 + k * 4 + (i % 3)), passages: (i % 4) * 3, notes: i % 9 === 0 ? 1 : 0, messages: i % 5 === 0 ? 2 : 0, chapitres: i % 3, boosters: i % 2 * 5 }); }
      return l;
    }
    function lecteur(uid) { return JR.filter(function (x) { return x.uid === uid; })[0]; }
    var rets = {
      lm_admin_moi: function () { return true; },
      lm_admin_sante: function () {
        return { maintenant: Date.now(), base: { taille: 16452755, connexions: 9, max: 60, actives: 1, cache: 100, lentes: [],
            tables: [{ t: 'cartes_catalogue', o: 1294336, l: 6804 }, { t: 'cartes_collection', o: 655360, l: 3071 }, { t: 'annotations', o: 229376, l: 322 }] },
          requetes: [{ n: 4120, moy: 1.2, total: 4.9, q: 'select * from cartes_etat()' }],
          site: { comptes: JR.length, comptes24: 1, comptes7: 2, actifs1: 2, actifs7: 4, signalements: SG.filter(function (x) { return x.statut === 'nouveau'; }).length, retours: RT.filter(function (x) { return x.statut === 'nouveau'; }).length } };
      },
      lm_admin_stats: function (a) {
        return { jours: a.p_jours || 183, serie: serie(a.p_jours || 183),
          lecteurs: { comptes: 21, pseudos: 21, confirmes: 20, actifs1: 2, actifs7: 4, actifs30: 16, anciens: 19, revenus: 3 },
          lecture: { passages: 329, annotes: 46, surligneurs: 13, chapitres: 54, lecteurs: 13, oeuvres: [{ w: 'manifeste-parti-communiste', chapitres: 24, lecteurs: 8, passages: 179, notes: 0 }, { w: 'capital-1', chapitres: 21, lecteurs: 6, passages: 40, notes: 1 }, { w: 'salaire-prix-profit', chapitres: 6, lecteurs: 3, passages: 87, notes: 0 }] },
          forum: { notes: 2, reponses: 1, masquees: 1, auteurs: 3, soutiens: 4, signalements: 1 },
          messages: { total: 16, periode: 4, conversations: 2, ecrivains: 2, contacts: 3 },
          cartes: { joueurs: 12, exemplaires: 3625, distinctes: 2779, catalogue: 7203, shiny: 75, legendes: 31, boosters: 30, reserve: 178, echanges: { accepte: 3, ouvert: 1, annule: 1 }, vitrines: 6, favoris: 86,
            collectionneurs: [{ p: 'jucdrc', n: 1335 }, { p: 'maradomarx', n: 1302 }, { p: 'Camarade_Niniane', n: 328 }] } };
      },
      lm_admin_retention: function () {
        var auj = new Date(), L = [];
        for (var i = 0; i < 21; i++) { var age = 2 + Math.floor(i * 9), d0 = new Date(auj - age * D).toISOString().slice(0, 10), e = [];
          for (var o = 1; o <= age; o++) if ((i * 7 + o) % (i % 3 ? 5 : 2) === 0) e.push(o); L.push([d0, e, 'mail']); }
        return { auj: auj.toISOString().slice(0, 10), joueurs: L.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }) };
      },
      lm_admin_lecteurs: function () { return JR; },
      lm_admin_lecteur: function (a) {
        var j = lecteur(a.p_uid); if (!j) throw new Error('lecteur introuvable');
        return Object.assign({}, j, { bio: j.pseudo === 'maradomarx' ? 'j’aime bien marx finalement' : null, connexion: now - 5 * h, methode: 'email', jours30: 6, jours: 28, annotes: 4, soutiens: 2, contacts: 1, exemplaires: j.cartes + 40, shiny: 3, legendes: 2, reserve: 12,
          oeuvres: [{ w: 'capital-1', n: Math.min(8, j.chapitres) }, { w: 'manifeste-parti-communiste', n: 4 }].filter(function (x) { return x.n; }),
          dernieres: NT.filter(function (n) { return n.auteur === j; }), retours: [], sanctions: j.muet ? [{ cree: now - h, jusqua: j.muet, motif: 'à la main', leve: false }] : [],
          journal: JRN.filter(function (x) { return x.cible && x.cible.uid === j.uid; }).slice().reverse() });
      },
      lm_admin_sanctionner: function (a) { var j = lecteur(a.p_uid); j.muet = a.p_jours == null ? 9e15 : now + a.p_jours * D; MU.push(Object.assign({ motif: a.p_motif }, qui(j))); noter('muet', j, { jusqua: a.p_jours == null ? null : j.muet, motif: a.p_motif }); return qui(j); },
      lm_admin_lever: function (a) { var j = lecteur(a.p_uid); j.muet = null; MU = MU.filter(function (x) { return x.uid !== a.p_uid; }); noter('lever', j); return qui(j); },
      lm_admin_moderation: function (a) {
        SG.forEach(function (s) { s.contre = qui(lecteur(s.contre.uid)); });
        return { ouverts: SG.filter(function (x) { return !/fait|rejete/.test(x.statut); }).length, liste: SG.filter(function (x) { return a.p_tous || !/fait|rejete/.test(x.statut); }),
          notes: NT.map(function (n) { return Object.assign({}, n, { auteur: qui(n.auteur) }); }), muets: MU };
      },
      lm_admin_note_masquer: function (a) { var n = NT.filter(function (x) { return x.id === a.p_id; })[0]; n.cache = a.p_cache; noter(a.p_cache ? 'masquer' : 'retablir', n.auteur, { note: n.id }); },
      lm_admin_signalement_traiter: function (a) {
        var s = SG.filter(function (x) { return x.id === a.p_id; })[0], av = s.statut;
        if (a.p_action === 'rouvrir') { s.statut = 'nouveau'; return; }
        if (a.p_action === 'masquer') s.cible.cache = true;
        if (a.p_action === 'muet') rets.lm_admin_sanctionner({ p_uid: s.contre.uid, p_jours: a.p_jours, p_motif: 'signalement ' + s.id });
        s.statut = a.p_action === 'classer' ? 'rejete' : 'fait'; noter('signalement', lecteur(s.contre.uid), { id: s.id, de: av, vers: s.statut, geste: a.p_action });
      },
      lm_admin_taches: function () { return { maintenant: Date.now(), taches: SG.concat(RT) }; },
      lm_admin_tache_maj: function (a) {
        var o = (a.p_k === 's' ? SG : RT).filter(function (x) { return String(x.id) === String(a.p_id); })[0]; if (!o) throw new Error('tâche introuvable');
        if (a.p_statut && a.p_statut !== o.statut) noter(a.p_k === 's' ? 'signalement' : 'retour', null, { id: o.id, de: o.statut, vers: a.p_statut });
        if (a.p_statut) o.statut = a.p_statut; if (a.p_priorite != null) o.priorite = a.p_priorite; if (a.p_ordre != null) o.ordre = a.p_ordre; if (a.p_note != null) o.note = a.p_note || null;
      },
      lm_admin_acces: function () { return ADM; },
      lm_admin_ajouter: function (a) { ADM.push({ uid: 'u-' + a.p_qui, pseudo: a.p_qui, mail: a.p_qui + '@example.com', depuis: Date.now(), par: 'maradomarx' }); noter('admin_ajout', { uid: 'u-' + a.p_qui, pseudo: a.p_qui }); return ADM; },
      lm_admin_retirer: function (a) { ADM = ADM.filter(function (x) { return x.uid !== a.p_uid; }); return ADM; },
      lm_admin_journal_lire: function () { return JRN.slice().reverse(); }
    };
    return { rpc: function (f, a) { try { return Promise.resolve(rets[f] ? { data: JSON.parse(JSON.stringify(rets[f](a || {}) || null)) } : { error: { message: 'inconnu : ' + f } }); } catch (e) { return Promise.resolve({ error: { message: e.message } }); } }, auth: {} };
  }
})();
