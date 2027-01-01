/* /etudes-sur-marx : la courbe, les thèmes, la liste.
   Deux usages du même code : tools/etudes.mjs l'exécute pour écrire ce qui se
   lit sans script, la page l'exécute pour tout le reste. Un seul gabarit. */
(function(root){
  var DEB = 1880, NF = function(n){ return n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, '\u00a0'); };
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function norm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'"); }
  function s(n){ return n > 1 ? 's' : ''; }

  var PL = { article:'Articles', livre:'Livres', chapitre:'Chapitres', these:'Thèses', colloque:'Communications', recension:'Comptes rendus', autre:'Autres' };
  var LG = { fr:'Français uniquement', tous:'Toutes les langues', en:'Anglais', de:'Allemand' }, DIT = { en:'anglais', de:'allemand' };
  function ic(d){ return '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true">' + d + '</svg>'; }
  var IC = {
    article: ic('<path d="M4.5 2.5h7.5l3.5 3.5v11.5h-11z"/><path d="M7.5 9h5M7.5 12h5M7.5 15h3"/>'),
    livre: ic('<path d="M4 4.5c0-1.1.9-2 2-2h10v12.5H6c-1.1 0-2 .9-2 2z"/><path d="M4 17c0 .6.9 1 2 1h10v-3"/>'),
    chapitre: ic('<path d="M10 5.2C8.3 3.8 5.6 3.4 2.5 3.6v11.6c3.1-.2 5.8.2 7.5 1.6 1.7-1.4 4.400-1.8 7.500-1.600V3.600C14.400 3.400 11.700 3.800 10 5.200zM10 5.200v11.600"/>'),
    these: ic('<path d="M1.800 7.500L10 4l8.200 3.500L10 11z"/><path d="M5.200 9.200v4.300c1.300 1.300 3 2 4.800 2s3.500-.7 4.800-2V9.200M18.200 7.500v4.500"/>'),
    colloque: ic('<path d="M3 4h14v9.500H9.500L6 16.500v-3H3z"/>'),
    recension: ic('<path d="M3.500 16.500l.8-3.500L13 4.300l2.700 2.700L7 15.700z"/><path d="M11.300 6l2.700 2.700"/>'),
    autre: ic('<circle cx="10" cy="10" r="6.500"/><path d="M10 9v4.200M10 6.600v.2"/>')
  };
  /* les mots cherchés, surlignés à leur place dans le texte d'origine */
  function marque(t, mots){
    if (!mots || !mots.length) return esc(t);
    t = t.normalize('NFC'); var n = norm(t); if (n.length !== t.length) return esc(t);
    var h = '', i = 0; while (i < t.length){
      var m = mots.filter(function(w){ return w.length > 1 && n.startsWith(w, i); }).sort(function(a, b){ return b.length - a.length; })[0];
      if (m){ h += '<mark>' + esc(t.slice(i, i + m.length)) + '</mark>'; i += m.length; } else h += esc(t[i++]);
    } return h;
  }
  var REPERES = [[1883, 'mort de Marx'], [1917, 'révolution russe'], [1968, 'Mai 68'], [1989, 'chute du Mur'], [2018, 'bicentenaire']];
  var G = {
    barres: function(par, fin){
      var max = 1, h = '', y;
      for (y = DEB; y <= fin; y++) max = Math.max(max, par[y] || 0);
      for (y = DEB; y <= fin; y++) h += '<span data-y="' + y + '" style="--h:' + ((par[y] || 0) / max).toFixed(3) + '"></span>';
      return h;
    },
    /* la place d'une année sur la courbe, au milieu de sa barre */
    axe: function(fin){
      var n = fin - DEB + 1, pos = function(y){ return ((y - DEB + .5) / n * 100).toFixed(2); }, h = '';
      for (var y = 1880; y <= fin; y += 20) h += '<span style="left:' + pos(y) + '%"' + (y % 40 ? ' class="pair"' : '') + '>' + y + '</span>';
      return h;
    },
    reperes: function(fin){
      var n = fin - DEB + 1;
      return REPERES.map(function(r){ return '<span style="left:' + ((r[0] - DEB + .5) / n * 100).toFixed(2) + '%">' + r[1] + '</span>'; }).join('');
    },
    parAn: function(l, fin){
      var p = {}; l.forEach(function(x){ var y = Math.min(fin, Math.max(DEB, x.y)); p[y] = (p[y] || 0) + 1; }); return p;
    },
    /* un thème : son nom, son nombre, et sa courbe par tranches de cinq ans */
    themes: function(c, l, fin){
      return c.themes.map(function(t){
        /* la dernière tranche est pleine : sinon toutes les courbes plongent */
        var k = [], n = 0, pas = 5, nb = 21, deb = fin - pas * nb + 1, i;
        for (i = 0; i < nb; i++) k.push(0);
        l.forEach(function(x){ if (x.th.indexOf(t.id) >= 0){ n++; if (x.y >= deb) k[Math.min(nb - 1, Math.floor((x.y - deb) / pas))]++; } });
        var m = Math.max.apply(null, k) || 1, pts = k.map(function(v, e){ return (e / (nb - 1) * 100).toFixed(1) + ',' + (29 - v / m * 27).toFixed(1); });
        return '<li><button type="button" class="th" data-th="' + t.id + '" aria-pressed="false"><b>' + esc(t.t) + '</b><i data-n>' + NF(n) + '</i>' +
          '<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="M0,30 L' + pts.join(' L') + ' L100,30 Z"/><path class="l" d="M' + pts.join(' L') + '"/></svg></button></li>';
      }).join('');
    },
    options: function(l, n, tout){
      return '<option value="">' + tout + '</option>' + l.map(function(o){ return '<option value="' + o.id + '">' + esc(o.t) + (n ? ' (' + NF(n[o.id] || 0) + ')' : '') + '</option>'; }).join('');
    },
    /* les types en onglets : on voit d'un coup d'œil de quoi le catalogue est fait */
    onglets: function(types, n, tout){
      return [['', 'Tout']].concat(Object.keys(types).map(function(k){ return [k, PL[k]]; })).map(function(o){
        return '<button type="button" data-k="' + o[0] + '" aria-pressed="' + !o[0] + '">' + o[1] + '<i data-n>' + NF(o[0] ? n[o[0]] || 0 : tout) + '</i></button>'; }).join('');
    },
    /* le français seul par défaut ; le reste ne se charge que si on le demande */
    langues: function(n){
      return Object.keys(LG).map(function(k){ return '<button type="button" data-lg="' + k + '" aria-pressed="' + (k === 'fr') + '">' + LG[k] + '<i>' + NF(k === 'tous' ? n.fr + n.en + n.de : n[k]) + '</i></button>'; }).join('');
    },
    etude: function(x, c, tri, mots){
      return '<li class="et-l" data-id="' + esc(x.id) + '">' + IC[x.k] + '<div class="et-x"><a class="et-t" href="' + esc(x.u) + '"' + (x.lg ? ' lang="' + x.lg + '"' : '') + '>' + marque(x.t, mots) + '</a>' +
        (x.neuf ? ' <span class="et-neuf">Nouveau</span>' : '') +
        '<p class="et-a">' + marque(x.a.join(', '), mots) + (x.pl ? ' et al.' : '') + '</p>' +
        '<p class="et-m">' + c.types[x.k] + (x.lg ? ' en ' + DIT[x.lg] : '') + (x.r ? ' · <i>' + marque(x.r, mots) + '</i>' : '') + (tri === 'cite' ? ' · ' + x.y : '') + '</p></div>' +
        '<p class="et-g">' + (x.l ? '<span class="et-lib">Accès libre</span>' : '') + (x.c ? '<span>' + NF(x.c) + ' citation' + s(x.c) + '</span>' : '') + '</p></li>';
    },
    liste: function(l, c, tri, mots){
      var h = '', an = null, cour = +c.le.slice(0, 4);
      if (tri === 'cite') return '<ol class="et-o">' + l.map(function(x){ return G.etude(x, c, tri, mots); }).join('') + '</ol>';
      l.forEach(function(x){
        if (x.y !== an){ h += (an === null ? '' : '</ol></section>') + '<section class="et-an" data-y="' + x.y + '"><h3>' + (x.y > cour ? 'À paraître' : x.y) + '</h3><ol class="et-o">'; an = x.y; }
        h += G.etude(x, c, tri, mots);
      });
      return h + (an === null ? '' : '</ol></section>');
    },
    DEB: DEB, NF: NF
  };
  root.LM_ETUDES = G;
  if (typeof document === 'undefined') return;

  /* ── LA PAGE ─────────────────────────────────────────────────────── */
  var $ = function(i){ return document.getElementById(i); }, $$ = function(q){ return [].slice.call(document.querySelectorAll(q)); };
  var PAS = 30, cat, parId, FIN, vus = [], debut = 0, montre = PAS, minuteur = 0, mots = [], ouverte = null, retour = null, LIMITE, SRC = { en:document.currentScript.dataset.en, de:document.currentScript.dataset.de };
  var NEUF = { lg:'fr', q:'', th:'', k:'', oe:'', no:'', de:0, a:0, l:false, v:false, tri:'recent' }, E = copie(NEUF);
  var CLE = { lg:'langue', q:'q', th:'theme', k:'type', oe:'oeuvre', no:'notion', de:'de', a:'a', l:'libre', v:'voisines', tri:'tri' };
  var large = matchMedia('(min-width:1101px)'), calme = matchMedia('(prefers-reduced-motion:reduce)');
  function copie(o){ return JSON.parse(JSON.stringify(o)); }

  function parlee(x){ return E.lg === 'tous' || (x.lg || 'fr') === E.lg; }
  /* `sauf` : le compte d'un choix dit ce qu'on obtiendrait en le prenant. */
  function garde(x, mots, sauf){
    if (!parlee(x)) return false;
    if (x.f !== 2 && !E.v && !E.no) return false;
    if (sauf !== 'th' && E.th && x.th.indexOf(E.th) < 0) return false;
    if (sauf !== 'k' && E.k && (E.k === 'neuf' ? !x.neuf : x.k !== E.k)) return false;
    if (sauf !== 'oe' && E.oe && x.oe.indexOf(E.oe) < 0) return false;
    if (E.no && x.no.indexOf(E.no) < 0) return false;
    if (sauf !== 'l' && E.l && !x.l) return false;
    if (sauf !== 'an'){ var y = Math.min(FIN, Math.max(DEB, x.y)); if (y < (E.de || DEB) || y > (E.a || FIN)) return false; }
    return mots.every(function(m){ return x.n.indexOf(m) >= 0; });
  }
  function listes(sauf, mots){ return cat.etudes.filter(function(x){ return garde(x, mots, sauf); }); }
  function periode(){ var d = E.de || DEB, a = E.a || FIN; return !E.de && !E.a ? 'Toutes les années' : d === a ? String(d) : d + ' à ' + a; }

  function rend(){ $('etListe').innerHTML = G.liste(vus.slice(debut, debut + montre), cat, E.tri, mots); $('etPlus').hidden = debut + montre >= vus.length; $('etAvant').hidden = !debut; choisie(); ici(); }
  function peint(){
    langues();
    mots = norm(E.q).split(/\s+/).filter(Boolean);
    vus = listes('', mots);
    if (E.tri === 'cite') vus.sort(function(a, b){ return (b.c || 0) - (a.c || 0) || b.y - a.y; });
    if (E.tri === 'ancien') vus.reverse();
    debut = 0; montre = PAS; rend();
    var L = $('etListe'); L.classList.remove('entre'); void L.offsetWidth; L.classList.add('entre');
    $('etVide').hidden = !!vus.length; $('etAutres').hidden = !!vus.length || E.lg !== 'fr';
    var dit = vus.length ? NF(vus.length) + ' étude' + s(vus.length) : 'Aucune étude';
    $('etN').textContent = dit;
    var t = {}, lk = listes('k', mots); lk.forEach(function(x){ t[x.k] = (t[x.k] || 0) + 1; if (x.neuf) t.neuf = (t.neuf || 0) + 1; });
    $$('#etTypes button').forEach(function(b){ var k = b.dataset.k, c = k ? t[k] || 0 : lk.length; b.setAttribute('aria-pressed', String(k === E.k)); b.disabled = !c && k !== E.k; b.querySelector('[data-n]').textContent = NF(c); });
    var n = {}; listes('th', mots).forEach(function(x){ x.th.forEach(function(t){ n[t] = (n[t] || 0) + 1; }); });
    $$('.th').forEach(function(b){
      var t = b.dataset.th; b.setAttribute('aria-pressed', String(t === E.th)); b.classList.toggle('vide', !n[t]); b.querySelector('[data-n]').textContent = NF(n[t] || 0);
    });
    [['etOeuvre', 'oe'], ['etNo', 'no']].forEach(function(e){ $(e[0]).value = E[e[1]]; $(e[0]).parentNode.classList.toggle('mis', !!E[e[1]]); });
    $('etTri').value = E.tri; $('etLibre').checked = E.l; $('etLarge').checked = E.v;
    /* la courbe se redessine sur ce qu'on cherche */
    var par = G.parAn(listes('an', mots), FIN), max = 1, y;
    for (y = DEB; y <= FIN; y++) max = Math.max(max, par[y] || 0);
    $$('#etBarres span').forEach(function(b){
      var k = +b.dataset.y; b.style.setProperty('--h', ((par[k] || 0) / max).toFixed(3)); b.dataset.c = par[k] || 0;
      b.classList.toggle('hors', k < (E.de || DEB) || k > (E.a || FIN));
    });
    $('etDe').value = E.de || DEB; $('etA').value = E.a || FIN;
    $('etPer').textContent = dit + (E.de || E.a ? ', ' + periode() : '');
    $('etTout').hidden = !(E.q || E.th || E.k || E.oe || E.no || E.de || E.a || E.l || E.v || E.lg !== 'fr');
    /* la même courbe en petit, pour voyager dans la liste */
    var pl = G.parAn(vus, FIN); $('etMini').innerHTML = G.barres(pl, FIN); $('etMini').hidden = E.tri === 'cite' || vus.length < 60;
    $$('#etMini span').forEach(function(b){ if (!pl[b.dataset.y]) b.className = 'rien'; else b.title = b.dataset.y; }); ici();
    return dit;
  }
  /* l'année qu'on lit, marquée dans la petite courbe */
  function ici(){
    var haut = 44 + $('etTeteL').nextElementSibling.offsetHeight; document.querySelector('.et').style.setProperty('--haut', haut + 'px');
    var y = null; $$('.et-an').forEach(function(e){ if (e.getBoundingClientRect().top < haut + 96) y = e.dataset.y; });
    $$('#etMini .ici').forEach(function(b){ b.classList.remove('ici'); });
    var b = y && document.querySelector('#etMini [data-y="' + Math.max(DEB, Math.min(FIN, y)) + '"]'); if (b) b.classList.add('ici');
  }
  function saute(y){
    var i = vus.findIndex(function(x){ return E.tri === 'ancien' ? x.y >= y : x.y <= y; }); if (i < 0) return;
    debut = i; montre = PAS; rend(); $('etTeteL').scrollIntoView({ block:'start' }); ici();
  }
  function adresse(f){
    var p = new URLSearchParams();
    Object.keys(E).forEach(function(c){ if (E[c] !== NEUF[c]) p.set(CLE[c], E[c] === true ? '1' : E[c]); });
    if (f) p.set('fiche', f);
    var h = p.toString(); return location.pathname + (h ? '#' + h : '');
  }
  /* Les autres langues : deux fichiers, demandés au premier besoin. */
  var charge = {};
  function demande(l){
    return charge[l] = charge[l] || fetch(SRC[l]).then(function(r){ if (!r.ok) throw r.status; return r.json(); }).then(function(d){ prepare(d.etudes, l); }).catch(function(e){ charge[l] = null; throw e; });
  }
  function prepare(l, lg){
    l.forEach(function(x){ if (lg) x.lg = lg; x.th = x.th || []; x.oe = x.oe || []; x.no = x.no || []; x.neuf = !!x.e && x.e >= LIMITE; x.n = norm(x.t + ' ' + x.a.join(' ') + ' ' + (x.r || '') + ' ' + x.y); parId.set(x.id, x); });
    if (lg){ cat.etudes = cat.etudes.concat(l); cat.etudes.sort(function(a, b){ return b.y - a.y || b.f - a.f || a.t.localeCompare(b.t, 'fr'); }); }
    if (l.some(function(x){ return x.neuf; }) && !document.querySelector('[data-k="neuf"]')) $('etTypes').children[0].insertAdjacentHTML('afterend', '<button type="button" data-k="neuf" aria-pressed="false">Nouveautés<i data-n></i></button>');
  }
  /* ce qui dépend de la langue seule : les courbes des thèmes, les menus */
  var peinte = 'fr';
  function langues(){
    $$('#etLg button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.lg === E.lg)); });
    if (peinte === E.lg) return; peinte = E.lg;
    var l = cat.etudes.filter(function(x){ return parlee(x) && x.f === 2; }), n = function(c){ var m = {}; l.forEach(function(x){ x[c].forEach(function(k){ m[k] = (m[k] || 0) + 1; }); }); return m; }, no = n('no');
    document.querySelector('.ths ul').innerHTML = G.themes(cat, l, FIN);
    $('etOeuvre').innerHTML = G.options(cat.oeuvres, n('oe'), 'Œuvre');
    $('etNo').innerHTML = G.options(Object.keys(cat.noms).filter(function(k){ return no[k]; }).sort(function(a, b){ var s = function(k){ return cat.noms[k].replace(/^(La|Les|Le) /, ''); }; return s(a).localeCompare(s(b), 'fr'); }).map(function(k){ return { id:k, t:cat.noms[k] }; }), no, 'Notion');
  }
  function avecLangues(){
    var l = E.lg === 'tous' ? ['en', 'de'] : E.lg === 'fr' ? [] : [E.lg], L = $('etLg');
    if (!l.some(function(k){ return charge[k] !== 1; })) return Promise.resolve();
    L.setAttribute('aria-busy', 'true');
    return Promise.all(l.map(function(k){ return charge[k] === 1 ? 1 : demande(k).then(function(){ charge[k] = 1; }); })).then(function(){ $('etLgE').hidden = true; }, function(){ E.lg = 'fr'; $('etLgE').hidden = false; }).then(function(){ L.removeAttribute('aria-busy'); });
  }
  function change(){ var dit = peint(); if (ouverte) ferme(true); history.replaceState(null, '', adresse()); if (root.SHELL && SHELL.announce) SHELL.announce(dit); }
  function lire(){
    var p = new URLSearchParams(location.hash.slice(1)); E = copie(NEUF);
    Object.keys(E).forEach(function(c){ var v = p.get(CLE[c]); if (v !== null) E[c] = typeof NEUF[c] === 'boolean' ? true : typeof NEUF[c] === 'number' ? Math.min(FIN, Math.max(DEB, +v || 0)) : v; });
    if (!LG[E.lg]) E.lg = 'fr';
    $('etQ').value = E.q; return p.get('fiche');
  }
  function bornes(d, a){ E.de = d <= DEB ? 0 : d; E.a = a >= FIN ? 0 : a; }
  function reference(x){
    var t = x.k === 'livre' || x.k === 'these' ? x.t : '« ' + x.t + ' »';
    return x.a.join(', ') + (x.pl ? ' et al.' : '') + ', ' + t + (x.r ? ', ' + x.r : '') + ', ' + x.y + '. ' + x.u;
  }

  function bibtex(x){
    var t = { livre:'book', chapitre:'incollection', these:'phdthesis', colloque:'inproceedings' }[x.k] || 'article', n = norm(x.a[0]).split(/[^a-z]+/).pop() + x.y;
    var ou = { book:'publisher', incollection:'booktitle', phdthesis:'school', inproceedings:'booktitle' }[t] || 'journal', d = doi(x);
    return '@' + t + '{' + n + ',\n  author = {' + x.a.join(' and ') + '},\n  title = {' + x.t + '},\n' + (x.r ? '  ' + ou + ' = {' + x.r + '},\n' : '') + '  year = {' + x.y + '},\n' + (d ? '  doi = {' + d + '},\n' : '') + '  url = {' + x.u + '}\n}';
  }
  function doi(x){ return x.id.indexOf('doi:') === 0 ? x.id.slice(4) : x.o || ''; }

  /* ── LA FICHE ──────────────────────────────────────────────────────
     Le catalogue ne garde que des références. Le résumé, les mots-clés et le
     lien direct se demandent à HAL, OpenAlex ou Crossref au moment où l'on
     ouvre la fiche : ils restent chez ceux qui les publient. */
  function proches(x){
    return cat.etudes.filter(function(y){ return y !== x && y.f === 2 && (parlee(y) || (y.lg || '') === (x.lg || '')); }).map(function(y){
      var n = 0; x.no.forEach(function(k){ if (y.no.indexOf(k) >= 0) n += 5; }); x.oe.forEach(function(k){ if (y.oe.indexOf(k) >= 0) n += 3; }); x.th.forEach(function(k){ if (y.th.indexOf(k) >= 0) n += 1; });
      return [n ? n + (y.l ? .4 : 0) + Math.min(1, (y.c || 0) / 60) - (y.k === 'recension' || y.a[0] === x.a[0] ? 3 : 0) : 0, y];
    }).filter(function(e){ return e[0] > 1; }).sort(function(a, b){ return b[0] - a[0]; }).slice(0, 4).map(function(e){ return e[1]; });
  }
  function renvois(titre, l){ return l.length ? '<h3>' + titre + '</h3><ul class="fi-r">' + l.map(function(y){ return '<li><button type="button" data-f="' + esc(y.id) + '"><b>' + esc(y.t) + '</b><span>' + esc(y.a[0]) + ', ' + y.y + '</span></button></li>'; }).join('') + '</ul>' : ''; }
  function corps(x){
    var i = vus.indexOf(x), aut = cat.etudes.filter(function(y){ return y !== x && y.a.indexOf(x.a[0]) >= 0; });
    var ici = x.no.map(function(k){ return '<a href="/glossaire/' + k + '">' + esc(cat.noms[k]) + '</a>'; }).concat(x.oe.map(function(k){ return cat.oeuvres.filter(function(o){ return o.id === k && o.h; })[0]; }).filter(Boolean).map(function(o){ return '<a href="' + o.h + '">' + esc(o.t) + '</a>'; }));
    return '<div class="fi-b"><span>' + (i < 0 ? '' : NF(i + 1) + ' sur ' + NF(vus.length)) + '</span>' +
      '<button type="button" id="fiAv" aria-label="Étude précédente"' + (i > 0 ? '' : ' disabled') + '>' + ic('<path d="M12 5l-5 5 5 5"/>') + '</button><button type="button" id="fiAp" aria-label="Étude suivante"' + (i >= 0 && i < vus.length - 1 ? '' : ' disabled') + '>' + ic('<path d="M8 5l5 5-5 5"/>') + '</button>' +
      '<button type="button" id="fiX" aria-label="Fermer la fiche">' + ic('<path d="M5 5l10 10M15 5L5 15"/>') + '</button></div>' +
      '<div class="fi-c"><p class="fi-k">' + IC[x.k] + cat.types[x.k] + (x.lg ? ' en ' + DIT[x.lg] : '') + ', ' + (x.y > FIN + 1 ? 'à paraître' : x.y) + '</p><h2 id="fiT" tabindex="-1"' + (x.lg ? ' lang="' + x.lg + '"' : '') + '>' + esc(x.t) + '</h2>' +
      '<p class="fi-a">' + x.a.map(function(a){ return '<a href="#q=' + encodeURIComponent(a) + '">' + esc(a) + '</a>'; }).join(', ') + (x.pl ? ' et al.' : '') + '</p>' +
      '<p class="fi-o">' + (x.r ? '<i>' + esc(x.r) + '</i>' : '') + '<span id="fiP"></span></p>' +
      '<div class="fi-act"><a class="fi-lire' + (x.l ? '' : ' non') + '" id="fiL" href="' + esc(x.u) + '" target="_blank" rel="noopener">' + (x.l ? 'Lire gratuitement' : 'Voir la notice') + '</a>' +
      '<button type="button" data-c="ref">Citer</button><button type="button" data-c="bib">BibTeX</button><button type="button" data-c="lien">Partager</button></div>' +
      '<p class="fi-n" id="fiN">' + (x.l ? '' : x.k === 'livre' ? 'En librairie ou en bibliothèque. <a href="https://search.worldcat.org/search?q=' + encodeURIComponent(x.t.split(' : ')[0] + ' ' + x.a[0]) + '" target="_blank" rel="noopener">Trouver un exemplaire</a>' : 'Accès sur abonnement, ou en bibliothèque.') + '</p>' +
      '<div id="fiR"></div>' +
      '<div id="fiS">' + sujets(x.s) + '</div>' +
      (ici.length ? '<h3>Sur Lire Marx</h3><p class="fi-l">' + ici.join('') + '</p>' : '') +
      renvois('Du même auteur', aut.slice(0, 4)) + renvois('Études proches', proches(x)) + '</div>';
  }
  function sujets(l){ return l && l.length ? '<h3>Sujets</h3><p class="fi-l">' + l.slice(0, 10).map(function(m){ return '<span>' + esc(m) + '</span>'; }).join('') + '</p>' : ''; }
  function nu(h){ return new DOMParser().parseFromString(String(h || ''), 'text/html').body.textContent.replace(/\s+/g, ' ').replace(/^(résumé|abstract)\s*[:.]?\s*/i, '').trim(); }
  function va(u){ var c = new AbortController(), t = setTimeout(function(){ c.abort(); }, 9000); return fetch(u, { signal:c.signal }).then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; }).then(function(d){ clearTimeout(t); return d; }); }
  function deplie(ix){ var m = []; Object.keys(ix).forEach(function(w){ ix[w].forEach(function(p){ m[p] = w; }); }); return m.join(' '); }
  function cherche(x){
    if (x.direct) return x.direct;
    var d = doi(x), h = x.id.indexOf('hal:') === 0 && x.id.slice(4), w = x.id.indexOf('oa:') === 0 && x.id.slice(3), q = [];
    if (h) q.push(va('https://api.archives-ouvertes.fr/search/?wt=json&q=halId_s:%22' + encodeURIComponent(h) + '%22&fl=abstract_s,fr_abstract_s,fr_keyword_s,keyword_s,fileMain_s,volume_s,issue_s,page_s').then(function(r){
      var o = r && r.response && r.response.docs[0]; return o && { de:'HAL', res:nu((o.fr_abstract_s || o.abstract_s || [])[0]), mots:o.fr_keyword_s || o.keyword_s, pdf:o.fileMain_s, vol:o.volume_s, num:(o.issue_s || [])[0], pp:o.page_s }; }));
    if (d || w) q.push(va('https://api.openalex.org/works/' + (d ? 'doi:' + encodeURIComponent(d) : w) + '?select=abstract_inverted_index,open_access,best_oa_location,biblio').then(function(o){
      var b = o && o.best_oa_location, l = o && o.biblio || {}; return o && { de:'OpenAlex', res:o.abstract_inverted_index ? nu(deplie(o.abstract_inverted_index)) : '', pdf:b && (b.pdf_url || b.landing_page_url), libre:o.open_access.is_oa, vol:l.volume, num:l.issue, pp:l.first_page && l.first_page + (l.last_page && l.last_page !== l.first_page ? '-' + l.last_page : '') }; }));
    if (d) q.push(va('https://api.crossref.org/works/' + encodeURIComponent(d)).then(function(r){ var o = r && r.message; return o && { de:'Crossref', res:nu(o.abstract), vol:o.volume, num:o.issue, pp:o.page }; }));
    return x.direct = Promise.all(q).then(function(l){ return l.filter(Boolean); });
  }
  function complete(x){
    var d = doi(x), seul = x.id.indexOf('bnf:') === 0 && !d;
    if (!seul) $('fiR').innerHTML = '<h3>Résumé</h3><p class="fi-att" aria-hidden="true"><span></span><span></span><span></span></p>';
    cherche(x).then(function(l){
      if (ouverte !== x) return;
      var r = l.filter(function(e){ return e.res && e.res.length > 60; })[0], un = function(k){ var e = l.filter(function(o){ return o[k]; })[0]; return e && e[k]; };
      var nb = function(re){ return (norm(r.res).match(re) || []).length; }, ang = r && [['', nb(/\b(le|la|les|des|et|est)\b/g)], ['en', nb(/\b(the|of|and|is|this)\b/g)], ['de', nb(/\b(der|die|das|und|ist|den)\b/g)]].sort(function(a, b){ return b[1] - a[1]; })[0][0];
      $('fiR').innerHTML = r ? '<h3>Résumé' + (ang ? ' (en ' + DIT[ang] + ')' : '') + '</h3><p class="fi-res"' + (ang ? ' lang="' + ang + '"' : '') + '>' + esc(r.res) + '</p><p class="fi-n">Publié par ' + r.de + '</p>' : seul ? '' : '<h3>Résumé</h3><p class="fi-n">Aucun résumé publié.</p>';
      var p = []; if (un('vol')) p.push(/^(n|vol|t)/i.test(un('vol')) ? un('vol') : 'vol. ' + un('vol')); if (un('num')) p.push('n° ' + String(un('num')).replace(/^n°\s*/i, '')); if (un('pp')) p.push('p. ' + String(un('pp')).replace(/^pp?\.?\s*/i, ''));
      if (p.length) $('fiP').textContent = (x.r ? ', ' : '') + p.join(', ');
      if (!x.s && un('mots')) $('fiS').innerHTML = sujets(un('mots'));
      var pdf = un('pdf'); if ((x.l || un('libre')) && pdf && /^https?:/.test(pdf)){ var a = $('fiL'); a.href = pdf; a.textContent = /\.pdf($|\?)|\/pdf|\/document$/i.test(pdf) ? 'Lire le PDF gratuitement' : 'Lire gratuitement'; a.classList.remove('non'); $('fiN').innerHTML = ''; }
    });
  }
  function choisie(){ $$('.et-l').forEach(function(l){ var o = ouverte && l.dataset.id === ouverte.id; l.classList.toggle('ou', !!o); var a = l.querySelector('.et-t'); if (o) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  function ouvre(x, sansAdresse){
    var f = $('etFiche'), neuve = !ouverte; if (neuve) retour = document.activeElement;
    ouverte = x; f.innerHTML = corps(x); f.hidden = false; f.scrollTop = 0; document.querySelector('.et-corps').classList.add('avec');
    if (!large.matches){ $('etVoile').hidden = false; document.documentElement.style.overflow = 'hidden'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); } else { f.removeAttribute('aria-modal'); f.setAttribute('role', 'region'); }
    if (!sansAdresse) history[neuve ? 'pushState' : 'replaceState'](null, '', adresse(x.id));
    choisie(); complete(x); $('fiT').focus({ preventScroll:true });
  }
  function ferme(sansAdresse){
    if (!ouverte) return; var id = ouverte.id; ouverte = null;
    $('etFiche').hidden = true; $('etVoile').hidden = true; document.documentElement.style.overflow = ''; document.querySelector('.et-corps').classList.remove('avec'); choisie();
    if (sansAdresse) return;
    history.replaceState(null, '', adresse());
    var l = $$('.et-l').filter(function(e){ return e.dataset.id === id; })[0], a = l ? l.querySelector('.et-t') : retour; if (a) a.focus({ preventScroll:true });
  }
  function voisine(d){ var i = vus.indexOf(ouverte) + d, x = vus[i]; if (!x) return;
    if (i >= debut + montre){ montre += PAS; rend(); }
    ouvre(x); var l = document.querySelector('.et-l.ou'); if (l && large.matches) l.scrollIntoView({ block:'nearest' }); var b = $(d < 0 ? 'fiAv' : 'fiAp'); (b.disabled ? $('fiX') : b).focus({ preventScroll:true }); }
  function copier(b, t){ var dit = b.textContent; navigator.clipboard.writeText(t).then(function(){ return 'Copié'; }, function(){ return 'Échec'; }).then(function(r){ b.textContent = r; b.classList.add('fait'); if (root.SHELL && SHELL.announce) SHELL.announce(r); setTimeout(function(){ b.textContent = dit; b.classList.remove('fait'); }, 1500); }); }

  function monte(c){
    cat = c; FIN = +c.le.slice(0, 4) - (+c.le.slice(5, 7) < 4 ? 1 : 0);
    LIMITE = new Date(new Date(c.le) - 14 * 864e5).toISOString().slice(0, 10); parId = new Map(); prepare(c.etudes);
    document.documentElement.classList.add('js-et');
    var f = lire(); avecLangues().then(function(){ peint(); if (f && parId.has(f)){ ouvre(parId.get(f), true); $('etTeteL').scrollIntoView({ block:'start' }); } });
    window.addEventListener('popstate', function(){ var f = lire(); ferme(true); avecLangues().then(function(){ peint(); if (f && parId.has(f)) ouvre(parId.get(f), true); }); });
    var att = false; addEventListener('scroll', function(){ if (!att){ att = true; requestAnimationFrame(function(){ att = false; ici(); }); } }, { passive:true });
    document.addEventListener('keydown', function(e){
      if (!ouverte) return;
      if (e.key === 'Escape'){ ferme(); return; }
      if (/^Arrow(Left|Right)$/.test(e.key) && $('etFiche').contains(document.activeElement)){ e.preventDefault(); voisine(e.key === 'ArrowLeft' ? -1 : 1); }
      if (e.key === 'Tab' && !large.matches){ var f = [].slice.call($('etFiche').querySelectorAll('a,button:not([disabled])')), d = document.activeElement;
        if (e.shiftKey && (d === f[0] || d.id === 'fiT')){ e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && d === f[f.length - 1]){ e.preventDefault(); f[0].focus(); } }
    });
    large.addEventListener('change', function(){ if (ouverte) ouvre(ouverte, true); });
    $('etVoile').addEventListener('click', function(){ ferme(); });
    $('etQ').addEventListener('input', function(){ E.q = this.value.trim(); clearTimeout(minuteur); minuteur = setTimeout(change, 160); });
    $('etForm').addEventListener('submit', function(e){ e.preventDefault(); $('etTeteL').scrollIntoView({ block:'start' }); });
    document.querySelector('.et').addEventListener('click', function(e){
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      var li = e.target.closest('.et-l'), b = e.target.closest('button'), a = e.target.closest('a');
      if (li){ if (String(getSelection())) return; e.preventDefault(); var x = parId.get(li.dataset.id); if (ouverte === x) ferme(); else ouvre(x); return; }
      if (a && a.dataset.f){ e.preventDefault(); ouvre(parId.get(a.dataset.f)); return; }
      if (a && /^#q=/.test(a.getAttribute('href') || '')){ e.preventDefault(); ferme(true); var lg = E.lg; E = copie(NEUF); E.lg = lg; E.q = decodeURIComponent(a.getAttribute('href').slice(3)); $('etQ').value = E.q; change(); $('etTeteL').scrollIntoView({ block:'start' }); $('etN').focus({ preventScroll:true }); return; }
      if (!b) return; var d = b.dataset;
      if (d.f) { ouvre(parId.get(d.f)); return; }
      if (b.id === 'fiX'){ ferme(); return; } if (b.id === 'fiAv'){ voisine(-1); return; } if (b.id === 'fiAp'){ voisine(1); return; }
      if (d.c){ copier(b, d.c === 'ref' ? reference(ouverte) : d.c === 'bib' ? bibtex(ouverte) : location.origin + location.pathname + '#fiche=' + encodeURIComponent(ouverte.id)); return; }
      if (d.lg){ E.lg = d.lg; avecLangues().then(function(){ if (!b.offsetWidth) $('etN').focus({ preventScroll:true }); change(); }); return; }
      if ('th' in d) E.th = E.th === d.th ? '' : d.th;
      else if ('k' in d) E.k = d.k;
      else if (b.id === 'etTout'){ var t = E.tri; E = copie(NEUF); E.tri = t; $('etQ').value = ''; change(); $('etN').focus({ preventScroll:true }); return; }
      else if (b.id === 'etPlus'){ var rang = montre; montre += PAS; rend(); var l = $$('.et-t')[rang]; if (l) l.focus({ preventScroll:true }); return; }
      else if (b.id === 'etAvant'){ var h = document.documentElement.scrollHeight, y = scrollY, n = Math.min(PAS, debut); debut -= n; montre += n; rend(); scrollTo(0, y + document.documentElement.scrollHeight - h); return; }
      else return;
      change();
    });
    $('etMini').addEventListener('click', function(e){ var b = e.target.closest('span'); if (b) saute(+b.dataset.y); });
    [['etOeuvre', 'oe'], ['etNo', 'no'], ['etTri', 'tri']].forEach(function(p){ $(p[0]).addEventListener('change', function(){ E[p[1]] = this.value; change(); }); });
    [['etLibre', 'l'], ['etLarge', 'v']].forEach(function(p){ $(p[0]).addEventListener('change', function(){ E[p[1]] = this.checked; change(); }); });
    /* deux poignées sur la courbe ; un clic sur une barre isole son année */
    $('etDe').addEventListener('input', function(){ bornes(Math.min(+this.value, E.a || FIN), E.a || FIN); change(); });
    $('etA').addEventListener('input', function(){ bornes(E.de || DEB, Math.max(+this.value, E.de || DEB)); change(); });
    var bars = $('etBarres');
    bars.addEventListener('click', function(e){ var b = e.target.closest('span'); if (!b) return; var y = +b.dataset.y;
      if ((E.de || DEB) === y && (E.a || FIN) === y) bornes(DEB, FIN); else { E.de = y; E.a = y; } change(); });
    /* l'étiquette suit la barre qu'on survole */
    var eti = $('etEti');
    bars.addEventListener('pointerover', function(e){ var b = e.target.closest('span'); if (!b) return;
      eti.innerHTML = '<b>' + b.dataset.y + '</b> ' + NF(+b.dataset.c) + ' étude' + s(+b.dataset.c); eti.hidden = false;
      var w = bars.clientWidth, x = b.offsetLeft + b.offsetWidth / 2; eti.style.left = Math.max(60, Math.min(w - 60, x)) + 'px'; });
    bars.addEventListener('pointerleave', function(){ eti.hidden = true; });
  }
  fetch(document.currentScript.dataset.catalogue).then(function(r){ if (!r.ok) throw r.status; return r.json(); }).then(monte)
    .catch(function(e){ console.warn('Catalogue des études indisponible :', e); });
})(typeof window === 'undefined' ? globalThis : window);
