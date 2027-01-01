/* /etudes-sur-marx : la courbe, les thèmes, la liste.
   Deux usages du même code : tools/etudes.mjs l'exécute pour écrire ce qui se
   lit sans script, la page l'exécute pour tout le reste. Un seul gabarit. */
(function(root){
  var DEB = 1880, NF = function(n){ return n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, '\u00a0'); };
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function s(n){ return n > 1 ? 's' : ''; }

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
    etude: function(x, c, tri){
      return '<li class="et-l" data-id="' + esc(x.id) + '"><div class="et-x"><a class="et-t" href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a>' +
        '<p class="et-a">' + x.a.map(function(a){ return '<a href="#q=' + encodeURIComponent(a) + '">' + esc(a) + '</a>'; }).join(', ') + (x.pl ? ' et al.' : '') + '</p>' +
        '<p class="et-m">' + c.types[x.k] + (x.r ? ' · <i>' + esc(x.r) + '</i>' : '') + (tri === 'cite' ? ' · ' + x.y + (x.c ? ' · citée ' + NF(x.c) + ' fois' : '') : '') + '</p></div>' +
        '<div class="et-g">' + (x.l ? '<a class="et-lire" href="' + esc(x.u) + '" target="_blank" rel="noopener" aria-label="Lire en accès libre : ' + esc(x.t) + '">Lire</a>' : '') +
        '<button type="button" class="et-cit" data-cit aria-label="Copier la référence : ' + esc(x.t) + '">Citer</button></div></li>';
    },
    liste: function(l, c, tri){
      var h = '', an = null, cour = +c.le.slice(0, 4);
      if (tri === 'cite') return '<ol class="et-o">' + l.map(function(x){ return G.etude(x, c, tri); }).join('') + '</ol>';
      l.forEach(function(x){
        if (x.y !== an){ h += (an === null ? '' : '</ol></section>') + '<section class="et-an"><h3>' + (x.y > cour ? 'À paraître' : x.y) + '</h3><ol class="et-o">'; an = x.y; }
        h += G.etude(x, c, tri);
      });
      return h + (an === null ? '' : '</ol></section>');
    },
    DEB: DEB, NF: NF
  };
  root.LM_ETUDES = G;
  if (typeof document === 'undefined') return;

  /* ── LA PAGE ─────────────────────────────────────────────────────── */
  var $ = function(i){ return document.getElementById(i); }, $$ = function(q){ return [].slice.call(document.querySelectorAll(q)); };
  var PAS = 30, cat, FIN, vus = [], montre = PAS, minuteur = 0;
  var NEUF = { q:'', th:'', k:'', oe:'', no:'', de:0, a:0, l:false, v:false, tri:'recent' }, E = copie(NEUF);
  var CLE = { q:'q', th:'theme', k:'type', oe:'oeuvre', no:'notion', de:'de', a:'a', l:'libre', v:'voisines', tri:'tri' };
  function copie(o){ return JSON.parse(JSON.stringify(o)); }
  function norm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'"); }

  /* `sauf` : le compte d'un choix dit ce qu'on obtiendrait en le prenant. */
  function garde(x, mots, sauf){
    if (x.f !== 2 && !E.v && !E.no) return false;
    if (sauf !== 'th' && E.th && x.th.indexOf(E.th) < 0) return false;
    if (sauf !== 'k' && E.k && x.k !== E.k) return false;
    if (sauf !== 'oe' && E.oe && x.oe.indexOf(E.oe) < 0) return false;
    if (E.no && x.no.indexOf(E.no) < 0) return false;
    if (sauf !== 'l' && E.l && !x.l) return false;
    if (sauf !== 'an'){ var y = Math.min(FIN, Math.max(DEB, x.y)); if (y < (E.de || DEB) || y > (E.a || FIN)) return false; }
    return mots.every(function(m){ return x.n.indexOf(m) >= 0; });
  }
  function listes(sauf, mots){ return cat.etudes.filter(function(x){ return garde(x, mots, sauf); }); }
  function periode(){ var d = E.de || DEB, a = E.a || FIN; return !E.de && !E.a ? 'Toutes les années' : d === a ? String(d) : d + ' à ' + a; }

  function peint(garderNombre){
    var mots = norm(E.q).split(/\s+/).filter(Boolean);
    vus = listes('', mots);
    if (E.tri === 'cite') vus.sort(function(a, b){ return (b.c || 0) - (a.c || 0) || b.y - a.y; });
    if (E.tri === 'ancien') vus.reverse();
    if (!garderNombre) montre = PAS;
    $('etListe').innerHTML = G.liste(vus.slice(0, montre), cat, E.tri);
    $('etPlus').hidden = montre >= vus.length;
    $('etVide').hidden = !!vus.length;
    var dit = vus.length ? NF(vus.length) + ' étude' + s(vus.length) : 'Aucune étude';
    $('etN').textContent = dit;
    var n = {}; listes('th', mots).forEach(function(x){ x.th.forEach(function(t){ n[t] = (n[t] || 0) + 1; }); });
    $$('.th').forEach(function(b){
      var t = b.dataset.th; b.setAttribute('aria-pressed', String(t === E.th)); b.classList.toggle('vide', !n[t]); b.querySelector('[data-n]').textContent = NF(n[t] || 0);
    });
    [['etType', 'k'], ['etOeuvre', 'oe'], ['etNo', 'no']].forEach(function(e){ $(e[0]).value = E[e[1]]; $(e[0]).parentNode.classList.toggle('mis', !!E[e[1]]); });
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
    $('etTout').hidden = !(E.q || E.th || E.k || E.oe || E.no || E.de || E.a || E.l || E.v);
    return dit;
  }
  function change(){
    var dit = peint(), p = new URLSearchParams();
    Object.keys(E).forEach(function(c){ if (E[c] !== NEUF[c]) p.set(CLE[c], E[c] === true ? '1' : E[c]); });
    var h = p.toString(); history.replaceState(null, '', location.pathname + (h ? '#' + h : ''));
    if (root.SHELL && SHELL.announce) SHELL.announce(dit);
  }
  function lire(){
    var p = new URLSearchParams(location.hash.slice(1)); E = copie(NEUF);
    Object.keys(E).forEach(function(c){ var v = p.get(CLE[c]); if (v !== null) E[c] = typeof NEUF[c] === 'boolean' ? true : typeof NEUF[c] === 'number' ? Math.min(FIN, Math.max(DEB, +v || 0)) : v; });
    $('etQ').value = E.q;
  }
  function bornes(d, a){ E.de = d <= DEB ? 0 : d; E.a = a >= FIN ? 0 : a; }
  function reference(x){
    var t = x.k === 'livre' || x.k === 'these' ? x.t : '« ' + x.t + ' »';
    return x.a.join(', ') + (x.pl ? ' et al.' : '') + ', ' + t + (x.r ? ', ' + x.r : '') + ', ' + x.y + '. ' + x.u;
  }

  function monte(c){
    cat = c; FIN = +c.le.slice(0, 4) - (+c.le.slice(5, 7) < 4 ? 1 : 0);
    c.etudes.forEach(function(x){ x.th = x.th || []; x.oe = x.oe || []; x.no = x.no || []; x.n = norm(x.t + ' ' + x.a.join(' ') + ' ' + (x.r || '') + ' ' + x.y); });
    document.documentElement.classList.add('js-et');
    lire(); peint();
    window.addEventListener('hashchange', function(){ lire(); peint(); if (E.q) $('etN').scrollIntoView({ block:'center' }); });
    $('etQ').addEventListener('input', function(){ E.q = this.value.trim(); clearTimeout(minuteur); minuteur = setTimeout(change, 160); });
    $('etForm').addEventListener('submit', function(e){ e.preventDefault(); $('etN').scrollIntoView({ block:'start' }); });
    document.querySelector('.et').addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b) return;
      if ('th' in b.dataset) E.th = E.th === b.dataset.th ? '' : b.dataset.th;
      else if (b.id === 'etTout'){ var t = E.tri; E = copie(NEUF); E.tri = t; $('etQ').value = ''; change(); $('etN').focus({ preventScroll:true }); return; }
      else if ('cit' in b.dataset){
        var id = b.closest('.et-l').dataset.id, x = cat.etudes.filter(function(o){ return o.id === id; })[0];
        navigator.clipboard.writeText(reference(x)).then(function(){ dire(b, 'Copié'); }, function(){ dire(b, 'Échec'); }); return;
      }
      else if (b.id === 'etPlus'){ var rang = montre; montre += PAS; peint(true); var l = $$('.et-t')[rang]; if (l) l.focus({ preventScroll:true }); return; }
      else return;
      change();
    });
    [['etType', 'k'], ['etOeuvre', 'oe'], ['etNo', 'no'], ['etTri', 'tri']].forEach(function(p){ $(p[0]).addEventListener('change', function(){ E[p[1]] = this.value; change(); }); });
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
  function dire(b, t){ b.textContent = t; b.classList.add('fait'); if (root.SHELL && SHELL.announce) SHELL.announce(t === 'Copié' ? 'Référence copiée' : 'La copie a échoué'); setTimeout(function(){ b.textContent = 'Citer'; b.classList.remove('fait'); }, 1600); }

  fetch(document.currentScript.dataset.catalogue).then(function(r){ if (!r.ok) throw r.status; return r.json(); }).then(monte)
    .catch(function(e){ console.warn('Catalogue des études indisponible :', e); });
})(typeof window === 'undefined' ? globalThis : window);
