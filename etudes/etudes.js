/* /etudes-sur-marx : LE FICHIER.
   Deux usages du même code : tools/etudes.mjs l'exécute pour écrire ce qui se
   lit sans script, la page l'exécute pour tout le reste. Un seul gabarit. */
(function(root){
  var DEB = 1959, NF = function(n){ return n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, '\u00a0'); };
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function s(n){ return n > 1 ? 's' : ''; }

  var G = {
    /* le meuble : un tiroir par thème, et un premier pour tout le fichier */
    tiroirs: function(c, comptes, tout){
      return [{ id:'', t:'Tout le fichier' }].concat(c.themes).map(function(t){
        return '<li><button type="button" class="tr" data-th="' + t.id + '" aria-pressed="' + (!t.id) + '"><span class="tr-e"><b>' + esc(t.t) + '</b><i data-n>' + NF(t.id ? comptes[t.id] || 0 : tout) + '</i></span></button></li>';
      }).join('');
    },
    barres: function(par, fin){
      var max = 1, h = '';
      for (var y = DEB; y <= fin; y++) max = Math.max(max, par[y] || 0);
      for (y = DEB; y <= fin; y++) h += '<span data-y="' + y + '" style="--h:' + ((par[y] || 0) / max).toFixed(3) + '"></span>';
      return h;
    },
    parAn: function(l, fin){
      var p = {}; l.forEach(function(x){ var y = Math.min(fin, Math.max(DEB, x.y)); p[y] = (p[y] || 0) + 1; }); return p;
    },
    fiches: function(l){
      return l.map(function(x){
        return '<li><a class="fb" data-sonde-fond="#efe2c3,#dad1b9" href="' + esc(x.u) + '" target="_blank" rel="noopener"><span class="fb-a">' + esc(x.a[0]) + (x.a.length > 1 ? ' et al.' : '') + '</span><span class="fb-t">' + esc(x.t) + '</span><span class="fb-p"><span>' + x.y + '</span><span>citée ' + NF(x.c) + ' fois</span></span></a></li>';
      }).join('');
    },
    choix: function(l, champ, n){
      return l.map(function(o){ return '<li><button type="button" class="ch" data-' + champ + '="' + o.id + '" aria-pressed="false"><span>' + esc(o.t) + '</span><i data-n>' + NF(n[o.id] || 0) + '</i></button></li>'; }).join('');
    },
    etude: function(x, c, tri){
      return '<li class="et-l" data-id="' + esc(x.id) + '">' +
        (tri === 'cite' ? '<p class="et-c"><b>' + NF(x.c || 0) + '</b>citation' + s(x.c || 0) + '</p>' : '') +
        '<div class="et-x"><a class="et-t" href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a>' +
        '<p class="et-a">' + x.a.map(function(a){ return '<a href="#q=' + encodeURIComponent(a) + '">' + esc(a) + '</a>'; }).join(', ') + (x.pl ? ' et al.' : '') + '</p>' +
        '<p class="et-m">' + c.types[x.k] + (x.r ? ', <i>' + esc(x.r) + '</i>' : '') + (tri === 'cite' ? ', ' + x.y : '') + '</p></div>' +
        '<div class="et-g">' + (x.l ? '<a class="et-lire" href="' + esc(x.u) + '" target="_blank" rel="noopener" aria-label="Lire en accès libre : ' + esc(x.t) + '">Lire</a>' : '') +
        '<button type="button" class="et-cit" data-cit aria-label="Copier la référence : ' + esc(x.t) + '">Citer</button></div></li>';
    },
    liste: function(l, c, tri){
      if (tri === 'cite') return '<ol class="et-o et-o--cite">' + l.map(function(x){ return G.etude(x, c, tri); }).join('') + '</ol>';
      var h = '', an = null, cour = +c.le.slice(0, 4);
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
  function pose(sel, champ, l, val, total){
    var n = {}; l.forEach(function(x){ [].concat(x[val]).forEach(function(v){ n[v] = (n[v] || 0) + 1; }); });
    $$(sel).forEach(function(b){
      var id = b.dataset[champ], c = id ? n[id] || 0 : l.length;
      b.setAttribute('aria-pressed', String(id === E[champ]));
      b.classList.toggle('vide', !c);
      b.querySelector('[data-n]').textContent = NF(c);
    });
  }
  function nomDe(l, id){ var o = l.filter(function(e){ return e.id === id; })[0]; return o ? o.t : id; }
  function periode(){ var d = E.de || DEB, a = E.a || FIN; return d === a ? String(d === DEB ? 'Avant 1960' : d) : d === DEB ? 'Jusqu’à ' + a : a === FIN ? 'Depuis ' + d : d + ' à ' + a; }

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
    $('etN').textContent = dit; $('etVoir').textContent = vus.length ? 'Voir ' + (vus.length > 1 ? 'les ' : '') + dit : dit;
    pose('.tr', 'th', listes('th', mots), 'th');
    pose('[data-k]', 'k', listes('k', mots), 'k');
    pose('[data-oe]', 'oe', listes('oe', mots), 'oe');
    $('etLibre').setAttribute('aria-checked', String(E.l)); $('etLarge').setAttribute('aria-checked', String(E.v));
    /* la courbe se redessine sur ce qu'on cherche */
    var par = G.parAn(listes('an', mots), FIN), max = 1, y;
    for (y = DEB; y <= FIN; y++) max = Math.max(max, par[y] || 0);
    $$('#etBarres span').forEach(function(b){
      var n = +b.dataset.y; b.style.setProperty('--h', ((par[n] || 0) / max).toFixed(3)); b.dataset.c = par[n] || 0;
      b.classList.toggle('hors', n < (E.de || DEB) || n > (E.a || FIN));
    });
    $('etDe').value = E.de || DEB; $('etA').value = E.a || FIN;
    $('etDe').setAttribute('aria-valuetext', E.de ? String(E.de) : 'avant 1960'); $('etA').setAttribute('aria-valuetext', String(E.a || FIN));
    $('etPer').textContent = E.de || E.a ? periode() : 'Toutes les années';
    /* ce qui est posé, et qu'on retire d'un toucher */
    var p = [];
    if (E.q) p.push(['q', '« ' + E.q + ' »']);
    if (E.th) p.push(['th', nomDe(cat.themes, E.th)]);
    if (E.no) p.push(['no', cat.noms[E.no] || E.no]);
    if (E.oe) p.push(['oe', nomDe(cat.oeuvres, E.oe)]);
    if (E.k) p.push(['k', cat.types[E.k]]);
    if (E.de || E.a) p.push(['an', periode()]);
    if (E.l) p.push(['l', 'Accès libre']);
    if (E.v) p.push(['v', 'Études voisines']);
    $('etPuces').innerHTML = p.map(function(e){ return '<button type="button" data-ote="' + e[0] + '" aria-label="Retirer : ' + esc(e[1]) + '">' + esc(e[1]) + '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6"/></svg></button>'; }).join('') +
      (p.length > 1 ? '<button type="button" class="tout" data-ote="tout">Tout effacer</button>' : '');
    $('etUne').hidden = !!p.length;
    var caches = [E.k, E.oe, E.no, E.l, E.v].filter(Boolean).length;
    $('etFiltN').textContent = caches || ''; $('etFiltN').hidden = !caches;
    $$('#etTri button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.tri === E.tri)); });
    $('etNo').value = E.no;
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
    c.etudes.forEach(function(x){ x.n = norm(x.t + ' ' + x.a.join(' ') + ' ' + (x.r || '') + ' ' + x.y); });
    document.documentElement.classList.add('js-et');
    lire(); peint();
    window.addEventListener('hashchange', function(){ lire(); peint(); if (E.q) $('etN').scrollIntoView({ block:'center' }); });
    $('etQ').addEventListener('input', function(){ E.q = this.value.trim(); clearTimeout(minuteur); minuteur = setTimeout(change, 160); });
    $('etForm').addEventListener('submit', function(e){ e.preventDefault(); $('etN').scrollIntoView({ block:'start' }); });
    document.querySelector('.et').addEventListener('click', function(e){
      var b = e.target.closest('button'); if (!b) return;
      var d = b.dataset;
      if ('th' in d) E.th = E.th === d.th ? '' : d.th;
      else if ('k' in d) E.k = E.k === d.k ? '' : d.k;
      else if ('oe' in d) E.oe = E.oe === d.oe ? '' : d.oe;
      else if (d.tri) E.tri = d.tri;
      else if (b.id === 'etLibre') E.l = !E.l;
      else if (b.id === 'etLarge') E.v = !E.v;
      else if (d.ote){
        if (d.ote === 'tout'){ var t = E.tri; E = copie(NEUF); E.tri = t; }
        else if (d.ote === 'an') E.de = E.a = 0; else E[d.ote] = NEUF[d.ote];
        $('etQ').value = E.q; change(); $('etN').focus({ preventScroll:true }); return;
      }
      else if ('cit' in d){
        var id = b.closest('.et-l').dataset.id, x = cat.etudes.filter(function(o){ return o.id === id; })[0];
        navigator.clipboard.writeText(reference(x)).then(function(){ dire(b, 'Copié'); }, function(){ dire(b, 'Échec'); }); return;
      }
      else if (b.id === 'etPlus'){
        var rang = montre; montre += PAS; peint(true);
        var l = $$('.et-t')[rang]; if (l) l.focus({ preventScroll:true }); return;
      }
      else if (b.id === 'etFilt'){ feuille(true); return; }
      else if (b.id === 'etVoir' || b.id === 'etFerme'){ feuille(false); if (b.id === 'etVoir') $('etN').scrollIntoView({ block:'start' }); return; }
      else return;
      change();
    });
    $('etVoile').addEventListener('click', function(){ feuille(false); });
    document.addEventListener('keydown', clavier);
    matchMedia('(min-width:1041px)').addEventListener('change', function(e){ if (e.matches) feuille(false); });
    $('etNo').addEventListener('change', function(){ E.no = this.value; change(); });
    /* deux poignées sur la courbe ; un clic sur une barre isole son année */
    $('etDe').addEventListener('input', function(){ bornes(Math.min(+this.value, E.a || FIN), E.a || FIN); change(); });
    $('etA').addEventListener('input', function(){ bornes(E.de || DEB, Math.max(+this.value, E.de || DEB)); change(); });
    var bars = $('etBarres');
    bars.addEventListener('click', function(e){ var b = e.target.closest('span'); if (!b) return; var y = +b.dataset.y;
      if ((E.de || DEB) === y && (E.a || FIN) === y) bornes(DEB, FIN); else { E.de = y; E.a = y; } change(); });
    bars.addEventListener('pointerover', function(e){ var b = e.target.closest('span'); if (b) $('etPer').textContent = (+b.dataset.y === DEB ? 'Avant 1960' : b.dataset.y) + ' : ' + NF(+b.dataset.c) + ' étude' + s(+b.dataset.c); });
    bars.addEventListener('pointerleave', function(){ $('etPer').textContent = E.de || E.a ? periode() : 'Toutes les années'; });
  }
  /* la feuille des filtres, sous 1041 px */
  function feuille(o){
    var c = $('etCote'); if (o === c.classList.contains('ouvert')) return;
    c.classList.toggle('ouvert', o); $('etVoile').classList.toggle('ouvert', o); $('etFilt').setAttribute('aria-expanded', String(o));
    document.documentElement.style.overflow = o ? 'hidden' : '';
    if (o){ c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); $('etFerme').focus(); }
    else { c.removeAttribute('role'); c.removeAttribute('aria-modal'); $('etFilt').focus({ preventScroll:true }); }
  }
  function clavier(e){
    var c = $('etCote'); if (!c.classList.contains('ouvert')) return;
    if (e.key === 'Escape'){ e.preventDefault(); feuille(false); }
    if (e.key === 'Tab'){
      var f = [].slice.call(c.querySelectorAll('button,select')), p = f[0], d = f[f.length - 1];
      if (e.shiftKey && document.activeElement === p){ e.preventDefault(); d.focus(); }
      else if (!e.shiftKey && document.activeElement === d){ e.preventDefault(); p.focus(); }
    }
  }
  function dire(b, t){ b.textContent = t; b.classList.add('fait'); if (root.SHELL && SHELL.announce) SHELL.announce(t === 'Copié' ? 'Référence copiée' : 'La copie a échoué'); setTimeout(function(){ b.textContent = 'Citer'; b.classList.remove('fait'); }, 1600); }

  fetch(document.currentScript.dataset.catalogue).then(function(r){ if (!r.ok) throw r.status; return r.json(); }).then(monte)
    .catch(function(e){ console.warn('Catalogue des études indisponible :', e); });
})(typeof window === 'undefined' ? globalThis : window);
