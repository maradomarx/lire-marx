/* ═══════════════════════════════════════════════════════════════════
   LES ÉTUDES SUR MARX — le catalogue de /etudes-sur-marx
   -------------------------------------------------------------------
     node tools/etudes.mjs            relève HAL et OpenAlex, puis construit
     node tools/etudes.mjs build      reconstruit depuis le dernier relevé
     puis : node tools/gen-seo.mjs    (les blocs des pages de notion et de chapitre)

   Ce n'est PAS une étape de build : on le lance à la main, on commite le
   résultat. Il écrit etudes/catalogue.json et, dans etudes-sur-marx.html,
   ce qui se lit sans script (comptes, filtres, premières références).

   CE QU'ON PUBLIE : des références et des liens, jamais un résumé ni
   un extrait : ils appartiennent à leurs auteurs.

   LES SOURCES
     HAL       tout ce qui est en français et nomme Marx ou le marxisme.
     BnF       le catalogue général (API SRU) : les LIVRES, et surtout ceux
               d'avant 2000. HAL n'existe que depuis 2001 : sans la BnF et
               Persée, la page montrait dix fois trop peu d'études des années
               1970 et 1980.
     Crossref  les revues numérisées de Persée, Cairn, OpenEdition et Érudit.
     OpenAlex  le reste du français, et TOUT l'anglais et l'allemand, dont
               les règles vivent dans tools/etudes-langues.mjs. Les pages se
               tournent sans clé (vérifié en janv. 2027) ; si cela changeait,
               OPENALEX_API_KEY=… la fournit. La clé ne se commite jamais.

   UN CATALOGUE PAR LANGUE : etudes/catalogue.json (le français, ce que la
   page sert et montre d'abord), catalogue-en.json et catalogue-de.json, que
   le navigateur ne demande que si le lecteur choisit cette langue.
   ═══════════════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from './etudes-langues.mjs';

process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));
const CACHE = join(tmpdir(), 'lire-marx-etudes');
const ARGS = process.argv.slice(2);
const CLE = process.env.OPENALEX_API_KEY || '';
const MAIN = JSON.parse(readFileSync('etudes/main.json', 'utf8'));

/* ── 1. LE RELEVÉ ─────────────────────────────────────────────────── */
async function json(url) {
  for (let n = 0; ; n++) {
    const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (r.ok) return r.json();
    if ((r.status === 429 || r.status >= 500) && n < 3) { await new Promise(f => setTimeout(f, 1500 * (n + 1))); continue; }
    throw new Error(`${r.status} ${new URL(url).host} : ${(await r.text()).slice(0, 200)}`);
  }
}
async function releveHal() {
  const q = '(title_t:(marx OR marxisme OR marxiste OR marxien OR marxienne) OR keyword_t:(marx OR marxisme)) AND language_s:fr';
  const fl = 'halId_s,title_s,fr_title_s,subTitle_s,fr_subTitle_s,authFullName_s,producedDateY_i,docType_s,uri_s,openAccess_bool,journalTitle_s,bookTitle_s,conferenceTitle_s,publisher_s,authorityInstitution_s,keyword_s,doiId_s';
  const out = [];
  for (let c = '*'; ;) {
    const d = await json('https://api.archives-ouvertes.fr/search/?' + new URLSearchParams({ q, fl, rows: 500, sort: 'docid asc', cursorMark: c, wt: 'json' }));
    out.push(...d.response.docs);
    if (d.nextCursorMark === c) return out;
    c = d.nextCursorMark;
  }
}
/* Une requête à la fois par page de deux cents ; au-delà de dix mille réponses
   OpenAlex refuse, et il vaut mieux le savoir que perdre la fin. */
async function releveOpenAlex(mots, lang, plus = '') {
  const une = page => json('https://api.openalex.org/works?' + new URLSearchParams({ filter: `title.search:${mots},language:${lang}${plus}`, 'per-page': 200, page, sort: 'cited_by_count:desc',
    select: 'id,title,authorships,publication_year,type,doi,open_access,primary_location,best_oa_location,cited_by_count,is_retracted', ...(CLE ? { api_key: CLE } : {}) }));
  const d = await une(1), n = Math.ceil(d.meta.count / 200), out = [...d.results], file = [];
  if (n > 50) throw new Error(`OpenAlex ${lang} ${mots} : ${d.meta.count} réponses, plus que ce qu’il laisse lire`);
  for (let p = 2; p <= n; p++) file.push(p);
  await Promise.all([1, 2].map(async () => { while (file.length) out.push(...(await une(file.shift())).results); }));
  return [...new Map(out.map(x => [x.id, { ...x, authorships: (x.authorships || []).slice(0, 7).map(a => ({ author: { display_name: a.author.display_name } })) }])).values()];
}
/* L'anglais se relève en deux fois : les titres assez cités, puis les récents. */
async function releveLangue(lang) {
  const { mots, seuil, neuf } = L.LANGUES[lang], an = new Date().getFullYear();
  const plus = seuil ? [`,cited_by_count:>${seuil - 1}`, `,cited_by_count:>0,publication_year:>${an - neuf - 1}`] : [''];
  return (await Promise.all(mots.flatMap(m => plus.map(p => releveOpenAlex(m, lang, p))))).flat();
}
/* La BnF : le titre, ou le SUJET attribué par un bibliothécaire. */
async function releveBnf() {
  const sujets = ['bib.title all "marx"', 'bib.title any "marxisme marxiste marxistes marxien marxienne"', 'bib.subject all "marx karl"', 'bib.subject all "marxisme"'];
  /* Chaque lot est gardé une semaine sur disque : un relevé interrompu reprend
     où il en était. */
  const dir = join(CACHE, 'bnf'); mkdirSync(dir, { recursive: true });
  const lot = async (q, d) => {
    const f = join(dir, createHash('sha1').update(q).digest('hex').slice(0, 8) + '-' + d + '.xml');
    if (existsSync(f) && Date.now() - statSync(f).mtimeMs < 6048e5) return readFileSync(f, 'utf8');
    for (let n = 0; ; n++) try {
      const r = await fetch('https://catalogue.bnf.fr/api/SRU?' + new URLSearchParams({ version: '1.2', operation: 'searchRetrieve', recordSchema: 'dublincore', maximumRecords: 100, startRecord: d,
        query: `${q} and bib.language all "fre" and bib.doctype any "a"` }), { signal: AbortSignal.timeout(45000) });
      const t = await r.text();
      if (!r.ok || !/numberOfRecords>\d/.test(t)) throw new Error('BnF ' + r.status);
      writeFileSync(f, t); return t;
    } catch (e) { if (n === 5) throw e; await new Promise(r => setTimeout(r, 2000 * (n + 1))); }
  };
  /* la BnF est lente : des lots de cent, trois à la fois, sans la bousculer */
  const textes = await Promise.all(sujets.map(q => lot(q, 1))), file = [];
  textes.forEach((t, i) => { const n = +(t.match(/numberOfRecords>(\d+)/) || [])[1] || 0; for (let d = 101; d <= n; d += 100) file.push([sujets[i], d]); });
  console.log(`BnF : ${file.length + 4} lots`);
  await Promise.all([1, 2, 3].map(async () => { while (file.length) { const [q, d] = file.shift(); textes.push(await lot(q, d)); } }));
  const xml = textes.join('');
  const vus = new Map();
  for (const m of xml.matchAll(/<oai_dc:dc[^>]*>([^]*?)<\/oai_dc:dc>/g)) {
    const tous = b => [...m[1].matchAll(new RegExp(`<dc:${b}[^>]*>([^]*?)</dc:${b}>`, 'g'))].map(e => e[1].trim());
    const u = tous('identifier').find(x => x.includes('/ark:/')); if (!u) continue;
    vus.set(u, { u: u.replace('http:', 'https:'), t: tous('title')[0] || '', a: tous('creator'), co: tous('contributor'), y: tous('date')[0] || '', e: tous('publisher')[0] || '', s: tous('subject'), k: tous('type').join(' ') });
  }
  return [...vus.values()];
}
async function releveCrossref() {
  const mots = ['marx', 'marxisme', 'marxiste', 'marxien'], out = [];
  for (const [prefixe, nom] of [['10.3406', 'persee'], ['10.3917', 'cairn'], ['10.4000', 'openedition'], ['10.7202', 'erudit']]) {
    const d = await Promise.all(mots.map(t => json('https://api.crossref.org/works?' + new URLSearchParams({ 'query.title': t, filter: 'prefix:' + prefixe, rows: 1000, select: 'DOI,title,subtitle,issued,type,author,container-title' }))));
    out.push(...[...new Map(d.flatMap(x => x.message.items).map(x => [x.DOI, x])).values()].filter(x => /marx/i.test((x.title || []).join(' '))).map(x => ({ ...x, nom })));
  }
  return out;
}
/* L'accès libre et les citations de chaque DOI, cinquante par demande : Crossref
   ne les donne pas, et la page croyait fermés des articles que Cairn ouvre. */
async function releveAcces(dois) {
  const lots = []; for (let i = 0; i < dois.length; i += 50) lots.push(dois.slice(i, i + 50));
  const out = {};
  await Promise.all([1, 2, 3].map(async () => { while (lots.length) {
    const l = lots.shift(), p = { filter: 'doi:' + l.join('|'), 'per-page': 50, select: 'doi,open_access,cited_by_count' };
    if (CLE) p.api_key = CLE;
    for (const x of (await json('https://api.openalex.org/works?' + new URLSearchParams(p))).results)
      out[x.doi.replace('https://doi.org/', '').toLowerCase()] = [x.open_access.is_oa ? 1 : 0, x.cited_by_count || 0];
  } }));
  return out;
}
async function releve() {
  mkdirSync(CACHE, { recursive: true });
  const [bnf, cr, hal, oa, en, de] = await Promise.all([releveBnf(), releveCrossref(), releveHal(), releveOpenAlex('marx|marxisme|marxiste|marxistes|marxien|marxienne', 'fr'), releveLangue('en'), releveLangue('de')]);
  const dois = [...new Set([...cr.map(x => x.DOI), ...hal.map(x => x.doiId_s)].filter(Boolean).map(d => d.toLowerCase()).filter(d => !/[|,&]/.test(d)))];
  const acces = await releveAcces(dois);
  /* une source muette ne doit pas vider la page : on s'arrête plutôt */
  for (const [n, l, m] of [['BnF', bnf, 4000], ['Crossref', cr, 1200], ['HAL', hal, 1000], ['OpenAlex', oa, 3000], ['OpenAlex anglais', en, L.LANGUES.en.mini], ['OpenAlex allemand', de, L.LANGUES.de.mini], ['accès', Object.keys(acces), 1000]])
    if (l.length < m) throw new Error(`${n} : ${l.length} notices seulement, relevé abandonné`);
  writeFileSync(join(CACHE, 'releve.json'), JSON.stringify({ le: new Date().toISOString().slice(0, 10), acces, bnf, cr, hal, oa, en, de }));
  console.log(`relevé : BnF ${bnf.length}, Crossref ${cr.length}, HAL ${hal.length}, OpenAlex ${oa.length}, anglais ${en.length}, allemand ${de.length}`);
}

/* ── 2. LE TRI ────────────────────────────────────────────────────── */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', rsquo: '’', eacute: 'é', egrave: 'è', agrave: 'à' };
const net = s => String(s || '').replace(/&amp;(?=#?\w+;)/g, '&').replace(/[{}]/g, '').replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n))
  .replace(/&(\w+);/g, (m, n) => ENT[n] || m).replace(/\s+/g, ' ').replace(/ ([,.])(?= )/g, '$1').trim().replace(/\s*\.$/, '');
const norm = s => net(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘ʼ]/g, "'").replace(/[‐‑–—]/g, '-');
/* LES AUTRES MARX. On les efface du texte avant de chercher le nôtre : un
   titre qui nomme William ET Karl garde Karl. Eleanor, Jenny et Laura restent,
   elles sont du sujet. */
const AUTRES = /\b(william|leo|wilhelm|roger|jacques|ive|magdeleine|harpo|groucho|chico|zeppo|bernhard|alfred|laurene|jean|werner|gary|thierry|patrick|robert|adolf|adolph|axel|erich|simone|henri|claude|richard|burle|herbert|daniel|michel|joseph|julius|jacob|jakob|samuel|rudolf|anne|louis|pierre|paul|andre|max|alexandre|albert|fritz|marc|nicolas|philippe|otto|hans|ernest|emile|eugene|charles|victor|maurice|georges|rene|lazare|moise|isaac|abraham|david|mme|veuve|m\.|mlle|dr|freres|brothers|famille|collection|galerie|raymond|gerard|francois|friedrich|josef|sylvain|edouard|adrien|leon|armand|ferdinand|gustave|jules|guillaume|antoine|ludwig|cyrille|catherine|claire|sophie|marie|helene|jeanne|elisabeth|nicole|cottin|gaston|edgard?|frederic|emmanuel|leclercq|lisa|mad|wolff|barbara|berger|street|norbert|roland|liliane|henry|geo\.|claudie|financiers|easy|sweet|daily|docteur)[\s.-]+(\w\.\s*)?marx\b(?! et engels)|\b[a-jl-z]\.\s?(-?[a-z]\.\s?)?marx\b(?! et engels)|\bmarx[\s-]+(brothers|dormoy|scouras|werke)\b|\bmarx,?\s+(william|leo|roger|claude|jean|[a-df-z]\.)|\b(generateurs?|generators?|banc|circuit) (de |impulsionnels? de )?marx\b|\bmarx (generators?|bank)\b/g;
const MARX = /\bmarx(?:'s|s)?\b|\b(?:\w+-)?marxi(?:sme|ste|en|enne|sm|st|an)s?\b|\bmarxolog/;
/* Le titre le nomme en personne (ou Engels avec lui) : c'est ce qu'exige un bloc de notion. */
const nomme = s => /\bmarx\b|\bmarxien/.test(norm(s).replace(AUTRES, ' '));
const parle = s => MARX.test(norm(s).replace(AUTRES, ' '));

/* Les sources rangent des titres étrangers en français, et les revues
   d'OpenEdition publient en plusieurs langues. On compte les petits mots. */
const MOTS_FR = /\b(le|la|les|des|du|et|une?|chez|dans|sur|au|aux|de|d|l|en|par|pour|est|qui|que|ou|son|sa|ses|ce|cette|avec|entre|a)\b/g;
const MOTS_X = /\b(the|of|and|in|on|from|to|with|der|die|das|und|von|zur|bei|ein|eine|im|el|los|las|y|del|lo|gli|il|della|dello|nella|e|di|da|do|dos|das|na|no|em|uma?|para|una|con|between|his|as)\b/g;
const etranger = s => { const t = norm(s).replace(/[()"«»]/g, ' '), x = (t.match(MOTS_X) || []).length, f = (t.match(MOTS_FR) || []).length; return x > f || (x === f && x > 1); };

const TYPES = { article: 'Article', livre: 'Livre', chapitre: 'Chapitre', these: 'Thèse', colloque: 'Communication', recension: 'Compte rendu', autre: 'Autre' };
const HAL_T = { ART: 'article', ISSUE: 'article', NOTICE: 'chapitre', COUV: 'chapitre', OUV: 'livre', TRAD: 'livre', PROCEEDINGS: 'livre', THESE: 'these', HDR: 'these', MEM: 'these', COMM: 'colloque', POSTER: 'colloque' };
const OA_T = { article: 'article', review: 'article', editorial: 'article', preprint: 'article', 'book-review': 'recension', book: 'livre', 'book-chapter': 'chapitre', 'reference-entry': 'chapitre', dissertation: 'these', 'conference-paper': 'colloque' };
const RECENSION = /\b\d{2,4} ?(p\.|pp\.|pages?)(\W|$)|\b\d{2,4} ?p$|^\[?(compte[- ]?rendu|recension|review of|lecture critique|note de lecture|a propos de l'ouvrage)|\bcompte[- ]rendu d/;

function deHal(x) {
  const t0 = net((x.fr_title_s || x.title_s)[0]), st = net((x.fr_subTitle_s || x.subTitle_s || [])[0]);
  const t = st && !norm(t0).includes(norm(st)) ? `${t0} : ${st}` : t0;
  return { id: 'hal:' + x.halId_s, t, a: (x.authFullName_s || []).map(net), y: x.producedDateY_i,
    k: RECENSION.test(norm(t)) ? 'recension' : HAL_T[x.docType_s] || 'autre',
    /* « Titre = Titre traduit » : le premier suffit */
    r: net(x.journalTitle_s || x.bookTitle_s || x.conferenceTitle_s || (x.publisher_s || [])[0] || (x.authorityInstitution_s || [])[0]).split(' = ')[0],
    u: x.uri_s, l: x.openAccess_bool ? 1 : 0, doi: (x.doiId_s || '').toLowerCase(),
    mots: (x.keyword_s || []).map(net), c: 0 };
}
/* Un entrepôt n'est pas un éditeur : « HAL » ou « Persée » à la place d'une
   revue n'apprend rien. */
/* Des catalogues étrangers qui n'ouvrent qu'une table des matières numérisée :
   la fiche d'OpenAlex renseigne mieux. */
const TABLES = /bib-bvb\.de|d-nb\.info|gbv\.de|loc\.gov|swbplus|zbmath/;
const ENTREPOT = /^(hal|persee|gallica|zenodo|digital access|classiques des sciences|openedition books|open access|figshare|dspace|archipel|papyrus|erudit|doaj|theses|tel|dumas|library|virtual|bibliotheque nationale|research ?gate|ssrn|repec|springer link)/;
/* Ce qui n'est pas une étude : les textes de Marx et d'Engels eux-mêmes, les
   copies d'élèves en vente, les données, les errata, les couvertures. */
const PAS_ETUDE = new Set(['dataset', 'paratext', 'libguides', 'supplementary-materials', 'erratum', 'retraction', 'peer-review', 'letter', 'grant', 'standard', 'software']);
const COPIES = /docs-en-stock|docs\.school|oodoc|scribd|studocu|grin (verlag|publishing)|kartable|lepetitlitteraire/;
const DE_MARX = /^(karl|k\.?|carl)( heinrich| h\.?)? marx$|^(friedrich|frederick|frederic|f\.?) engels$|^marx,? k|^engels,? f/;
const ecarte = x => PAS_ETUDE.has(x.type) || (x.type === 'other' && !x.cited_by_count) || !(x.authorships || []).length || DE_MARX.test(norm(x.authorships[0].author.display_name))
  || COPIES.test(norm((x.primary_location && x.primary_location.source && x.primary_location.source.display_name) || ''));
function deOa(x) {
  const s = x.primary_location && x.primary_location.source && x.primary_location.source.display_name || '';
  const libre = x.open_access && x.open_access.is_oa;
  const pl = [x.best_oa_location, x.primary_location]; pl.forEach(p => { if (p && TABLES.test(p.landing_page_url || '')) p.landing_page_url = ''; });
  return { id: 'oa:' + x.id.split('/').pop(), t: net(x.title), a: (x.authorships || []).map(a => net(a.author.display_name)), y: x.publication_year,
    k: RECENSION.test(norm(x.title)) ? 'recension' : OA_T[x.type] || 'autre', r: ENTREPOT.test(norm(s)) ? '' : net(s).replace(/ eBooks$/, ''),
    u: (libre && x.best_oa_location && x.best_oa_location.landing_page_url) || x.doi || (x.primary_location && x.primary_location.landing_page_url) || x.id,
    l: libre && !(x.best_oa_location && x.best_oa_location.landing_page_url === '') ? 1 : 0, doi: (x.doi || '').replace('https://doi.org/', '').toLowerCase(), mots: [], c: x.cited_by_count || 0, oa: 1 };
}

/* Une notice de la BnF : « Titre : sous-titre / par X ; trad. Y ». Les textes
   de Marx et d'Engels eux-mêmes ne sont pas des études : ils sortent. */
const personne = s => net(s).replace(/\. (Auteur|Éditeur|Directeur|Traducteur|Préfacier|Collaborateur)[^]*$/, '').replace(/\s*\([^)]*\)/g, '').replace(/^([^,]+), (.+)$/, '$2 $1').trim();
function deBnf(x) {
  if (/série|électronique.*série/.test(x.k) || x.a.some(a => /^(Marx, Karl|Engels, Friedrich)/.test(a))) return null;
  let t = net(x.t).split(/ \/ |\/ (?=par )/)[0].replace(/^\[|\]$/g, '').replace(/\s*[(\[][^)\]]*(éd\.|édition|réimpr|tirage)[^)\]]*[)\]][^]*$/i, '')
    .replace(/[.,]? (Introduction|Préface|Avant-propos|Postface|Avec (une|la)|Traduit|Traduction|Textes? (réunis|choisis))\b[^]*$/, '').replace(/, par \p{Lu}[^]*$/u, '').replace(/\s*\[[^\]]*$/, '').replace(/\.{2,}( \d+)?$/, '').replace(/[\s.,:;]+$/, '').replace(/\s+:/g, ' :');
  const s = x.s.map(net);
  return { id: 'bnf:' + x.u.split('/').pop(), t, a: x.a.map(personne), y: +(x.y.match(/1[89]\d\d|20\d\d/) || [])[0],
    k: /thèse/i.test(x.e) ? 'these' : 'livre', r: net(x.e).replace(/\s*\([^)]*\)?/g, '').replace(/^\[?s\.n\.?\]?$|[\])]+$/g, '').replace(/^(l|d)(es|e|a|')/, m => m.charAt(0).toUpperCase() + m.slice(1)),
    u: x.u, l: 0, doi: '', mots: s, c: 0, sujet: s.some(e => /^Marx, Karl/.test(e)) };
}
const CR_T = { 'journal-article': 'article', 'book-chapter': 'chapitre', book: 'livre', monograph: 'livre', 'edited-book': 'livre', 'proceedings-article': 'colloque' };
function deCr(x) {
  const t0 = net(x.title[0]), st = net((x.subtitle || [])[0]), t = st && !norm(t0).includes(norm(st)) ? `${t0} : ${st}` : t0;
  /* Persée titre ses comptes rendus « Auteur (P.), Titre » ou « Auteur, Titre, année » */
  const cr = RECENSION.test(norm(t)) || /^[\p{Lu}][\p{L}'’ -]+ \([\p{Lu}][^)]{0,24}\)[.,:\s—–-]/u.test(t) || /, (1[89]|20)\d\d\.?$/.test(t)
    || (x.nom === 'persee' && /^\S+ [^—–-]{2,40} - \S/.test(t)) || /, (Paris|Bruxelles|Genève|Montréal|Lyon),/.test(t);
  return { id: 'doi:' + x.DOI.toLowerCase(), t, a: (x.author || []).map(a => net([a.given, a.family || a.name].filter(Boolean).join(' '))), y: ((x.issued || {})['date-parts'] || [[]])[0][0],
    k: cr ? 'recension' : CR_T[x.type] || 'autre', r: net((x['container-title'] || [])[0]), u: 'https://doi.org/' + x.DOI, l: x.nom === 'persee' ? 1 : 0, doi: x.DOI.toLowerCase(), mots: [], c: 0 };
}

/* ── 3. LE CLASSEMENT : thèmes, œuvres, notions ───────────────────────
   Des règles lisibles, sur le titre et les mots-clés (le résumé n'y entre
   pas : il nomme trop de choses). Une référence peut porter plusieurs thèmes. */
const THEMES = [
  ['philosophie', 'Philosophie', /philosoph|dialecti|ontolog|hegel|feuerbach|spinoza|kant|metaphys|epistemolog|praxis|ethique|moral|phenomenolog|materialisme|aristote|heidegger|abstraction/],
  ['economie', 'Économie', /econom|valeur|monnaie|capital\b|plus-value|survaleur|profit|crise|rente|keynes|ricardo|schumpeter|finance|accumulation|marchandis|sraffa|marche\b|prix\b/],
  ['travail', 'Travail et aliénation', /travail|alienation|ouvrier|salari|exploitation|reification|syndica|usine|fetichis|temps libre|corps au/],
  ['politique', 'Politique et État', /politi|\betat\b|revolution|democrat|communis|socialis|lutte|classe|droit|emancipation|parti\b|anarch|lenin|republi|citoyen|justice|liberte|commune/],
  ['histoire', 'Histoire', /histoi|histor|siecle|revolution francaise|archives|internationale|biograph|genealog|1848|1871/],
  ['societe', 'Sociologie et anthropologie', /sociolog|anthropolog|ethnolog|durkheim|weber|bourdieu|sciences sociales|social theory|urbain|espace|lefebvre|famille|domination/],
  ['marxismes', 'Les marxismes', /gramsci|althusser|lukacs|benjamin|adorno|francfort|theorie critique|castoriadis|luxemburg|trotsk|marxismes|austro-marx|operais|negri|debord|sartre|balibar|ranciere|bloch|korsch|marcuse|habermas|freudo|deleuze|foucault|derrida|postmarx|neo-?marx|marxisme (occidental|analytique|ouvert)|sebag|labriola|goldmann|bensaid|tosel|vincent|poulantzas|lenin/],
  ['ecologie', 'Écologie', /ecolog|nature\b|environnement|anthropocene|metaboli|climat|decroissance|terre\b/],
  ['genre', 'Féminisme et genre', /femin|genre\b|gender|femme|reproduction sociale|domesti|patriarca|sexual|sexe/],
  ['monde', 'Empires et mondes', /colonial|imperial|afri|chine|chinois|japon|inde\b|ameri|mondial|race\b|racis|decolon|islam|arabe|russ|algeri|quebec|bresil|senghor|fanon|\bnation|nationalis|asie|vietnam|antill/],
  ['arts', 'Arts et littérature', /\bart\b|arts\b|litter|cinema|esthetiq|theatr|poes|roman\b|brecht|musi|shakespeare|balzac|culture|image|architect/],
  ['religion', 'Religion', /relig|dieu|christ|theolog|messiani|juive|juif|athe|opium|judai|eglise|secular/],
  ['psy', 'Psychologie et psychanalyse', /psych|freud|lacan|inconscient|subjectivit|vygotsk|reich\b|desir/],
  ['textes', 'Éditions et traductions', /traduct|traduire|\bmega\b|edition|manuscrit|philolog|lecture de|lire marx|lire le capital|correspondance|reception|inedit/]
];
const OEUVRES = [
  ['capital-1', 'Le Capital', /\bdu capital\b(?! (humain|social|fixe|culturel|financier))|\ble capital\b(?! (humain|social|fixe|culturel|au xxi))|livre (i|ii|iii|1|2|3) du capital|\bdas kapital\b|lire le capital/],
  ['manuscrits-1844', 'Manuscrits de 1844', /manuscrits? (de|parisiens|economico|de paris)|\b1844\b|jeune marx/],
  ['manifeste-parti-communiste', 'Manifeste du parti communiste', /manifeste/],
  ['grundrisse', 'Grundrisse', /grundrisse|1857-1858|1857-58|fragment sur les machines|general intellect/],
  ['ideologie-allemande', 'L’Idéologie allemande', /ideologie allemande|theses sur feuerbach|"?theses"? sur feuerbach/],
  ['contribution-critique-economie-politique', 'Contribution de 1859', /contribution a la critique de l'economie|introduction de 1857|preface de 1859/],
  ['dix-huit-brumaire', 'Le 18 Brumaire', /brumaire|bonapartis/],
  ['critique-hegel', 'Critique de Hegel, Question juive', /question juive|philosophie du droit|kreuznach|droit politique hegelien/],
  ['guerre-civile', 'La Guerre civile en France', /guerre civile en france|commune de paris/],
  ['gotha', 'Critique du programme de Gotha', /gotha/]
];
/* Les clés sont les adresses des pages de notion (/glossaire/<clé>). Une
   notion sans règle n'aura pas de bloc ; gen-seo refuse une clé sans page. */
const NOTIONS = {
  'accumulation': /accumulation(?! primitive)(?! originaire)(?! du savoir)/,
  'accumulation-primitive': /accumulation (primitive|originaire|initiale)|enclosure/,
  'argent': /\bargent\b/,
  'armee-de-reserve': /armee (industrielle )?de reserve|surpopulation|surnumeraire|chomage/,
  'besoins': /\bbesoins?\b/,
  'bourgeoisie': /bourgeois/,
  'communisme': /\bcommunis(me|te|tes)\b/,
  'composition-organique': /composition (organique|du capital)/,
  'cooperation': /\bcooperat/,
  'corvee-esclave-salarie': /esclav/,
  'division-du-travail': /division (sociale |technique |internationale |sexuelle )?du travail|manufacture/,
  'etre-generique': /etre generique|essence humaine|nature humaine|gattungswesen|anthropologie philosophique/,
  'fetichisme': /fetichis|\bfetiche|reification/,
  'fonctions-de-la-monnaie': /\bmonnaie|monetaire/,
  'force-de-travail': /force de travail/,
  'forme-salaire': /\bsalaires?\b|salariat/,
  'forme-valeur': /forme[- ]valeur|forme de la valeur|wertkritik|critique de la valeur|theorie de la valeur|valeur-travail/,
  'idees-dominantes': /ideologi(e|es|que)\b(?! allemande)/,
  'journee-de-travail': /journee de travail|temps de travail|duree du travail/,
  'loi-tendancielle': /baisse tendancielle|taux de profit/,
  'lutte-des-classes': /luttes? des classes|lutte de classes?|classes sociales/,
  'machine-outil': /machinis|automation|marx.*\bmachines?\b|general intellect/,
  'objectivation': /objectivation|objectivit/,
  'plus-value': /plus-value|survaleur|exploitation/,
  'pouvoir-politique': /theorie de l'etat|\betat\b.*marx|marx.*\betat\b|dictature du proletariat/,
  'proletariat': /proletari|classe ouvriere/,
  'propriete-privee': /propriete privee|\bpropriete\b/,
  'subsomption-reelle': /subsomption/,
  'travail-aliene': /alienation|travail aliene|desalien/,
  'travail-mort-et-vivant': /travail (mort|vivant)/,
  'valeur-d-usage-et-valeur': /valeur d'usage|valeur d'echange/
};

/* les œuvres que le site sert : la fiche d'une étude y renvoie */
const PAGES = Object.fromEntries(JSON.parse(readFileSync('oeuvres/bibliotheque.json', 'utf8')).works.filter(w => w.status === 'available').map(w => [w.id, '/' + w.path.replace(/^\//, '').replace(/\.html$/, '')]));

function construit() {
  const f = join(CACHE, 'releve.json');
  if (!existsSync(f)) throw new Error('Aucun relevé : lancer d’abord node tools/etudes.mjs');
  const brut = JSON.parse(readFileSync(f, 'utf8'));
  const an = +brut.le.slice(0, 4);
  const hors = new Set(MAIN.exclure);
  /* Les réponses arrivent dans un ordre variable : sans ce tri, le choix entre
     deux doublons changeait d'un relevé à l'autre et créait de fausses nouveautés. */
  const ordre = (l, c) => l.sort((a, b) => (c(a) < c(b) ? -1 : c(a) > c(b) ? 1 : 0));
  ordre(brut.hal, x => x.halId_s); ordre(brut.bnf, x => x.u); ordre(brut.cr, x => x.DOI.toLowerCase()); for (const k of ['oa', 'en', 'de']) ordre(brut[k], x => x.id);
  const lus = [...brut.hal.map(deHal), ...brut.bnf.map(deBnf).filter(Boolean), ...brut.cr.map(deCr), ...brut.oa.filter(x => x.title && !x.is_retracted && !ecarte(x)).map(deOa), ...MAIN.ajouter.map(x => ({ mots: [], c: 0, doi: '', ...x }))];
  /* On garde : Marx ou le marxisme dans le titre (fort 2), ou dans les
     mots-clés (fort 1). Le résumé ne suffit pas : essayé avec trois mentions au
     moins, il laissait entrer la fracturation électrique des roches (le
     « générateur de Marx ») et les archives parlementaires de 1830. */
  for (const x of lus) if (x && x.r) x.r = x.r.replace(/^L Homme/, 'L’Homme');
  for (const x of lus) if (x && x.doi && brut.acces[x.doi]) { const [l, c] = brut.acces[x.doi]; x.l = x.l || l; x.c = Math.max(x.c, c); }
  const gardes = lus.filter(x => {
    /* avant 1870, un « Marx » est toujours un autre */
    if (hors.has(x.id) || !x.t || !(x.y >= 1870) || !x.a.length || etranger(x.t)) return false;
    /* les lettres de la correspondance, que Cairn sert une par une */
    if (x.k === 'chapitre' && /\b(marx|engels|lassalle|westphalen|lafargue)\*? [aà] .*(, [aà] |\*$)|[aà] (karl )?(marx|engels), [aà] /i.test(norm(x.t))) return false;
    x.fort = parle(x.t) || x.sujet ? 2 : parle(x.mots.join(' ; ')) ? 1 : 0;
    return x.fort > 0;
  });
  /* l'anglais et l'allemand : la langue se relit sur le titre, et chaque
     titre va dans la sienne, quoi qu'en dise OpenAlex */
  const ailleurs = { en: [], de: [] };
  for (const l of ['en', 'de']) for (const b of brut[l]) {
    if (!b.title || b.is_retracted || ecarte(b) || b.cited_by_count < Math.min(L.LANGUES[l].seuil, Math.max(1, an - b.publication_year))) continue;
    const x = deOa(b), t = norm(x.t).replace(/ß/g, 'ss'), lg = L.langue(t, l);
    if (!lg || hors.has(x.id) || !(x.y >= 1870 && x.y <= an + 2) || L.BRUIT.test(t) || !L.PARLE.test(t.replace(L.LIEUX, ' ').replace(L.PRENOMS, ' ').replace(AUTRES, ' '))) continue;
    if (/\breview(s)? of\b|^(book )?reviews?\b|\brezension|^besprechung|\b\d{2,4} ?(pp|s)\b/.test(t)) x.k = 'recension';
    x.lg = lg; x.fort = 2; ailleurs[lg].push(x);
  }
  /* Les doublons : même DOI, ou même titre et même premier auteur. HAL passe
     d'abord, et prend à l'autre ce qui lui manque. */
  const unique = gardes => { const vus = new Map(), cat = [];
  for (const x of gardes) {
    x.t = x.t.replace(/^(chapitre )?(\d{1,2}|[IVX]{1,4})\. (?=\S)/i, '');
    if (MAIN.corriger[x.id]) Object.assign(x, MAIN.corriger[x.id]);
    const nom = norm(x.a[0]).split(/[\s-]+/).pop();
    /* un livre et ses rééditions : même auteur, même titre principal */
    const tige = norm(x.t.split(/ : |\. /)[0]).replace(/[^a-z0-9]/g, '');
    const cles = [x.doi && 'd' + x.doi, x.k === 'livre' && tige.length > 7 && 'm' + tige + '|' + nom, 't' + norm(x.t).replace(/[^a-z0-9]/g, '').slice(0, 70) + '|' + nom].filter(Boolean);
    const deja = cles.map(c => vus.get(c)).find(Boolean);
    if (deja) {
      deja.c = Math.max(deja.c, x.c); deja.fort = Math.max(deja.fort, x.fort);
      if (deja.k === 'livre' && x.k === 'livre' && x.y < deja.y){ deja.y = x.y; if (x.r) deja.r = x.r; }
      if (!deja.l && x.l) { deja.l = 1; deja.u = x.u; }
      if (!deja.r) deja.r = x.r;
      if (!deja.doi) deja.doi = x.doi;
      if (x.id.startsWith('bnf:')) deja.bnf = 1;
      deja.mots.push(...x.mots);
      if (deja.k === 'colloque' && x.k !== 'colloque' && x.k !== 'autre') { deja.k = x.k; deja.y = x.y; deja.r = x.r; deja.u = x.u; }
      cles.forEach(c => vus.set(c, deja));
    } else { cat.push(x); cles.forEach(c => vus.set(c, x)); }
  }
  for (const x of cat) {
    /* chaque langue a ses mots, mais les mêmes thèmes, œuvres et notions */
    const R = x.lg ? { th: k => L.THEMES[k], oe: k => L.OEUVRES[k], no: L.NOTIONS } : { no: NOTIONS };
    const ti = norm(x.t).replace(/ß/g, 'ss'), tout = ti + ' ; ' + x.mots.map(norm).join(' ; ');
    x.th = THEMES.filter(([k, , re]) => (R.th ? R.th(k) : re).test(tout)).map(e => e[0]);
    x.oe = OEUVRES.filter(([k, , re]) => { re = R.oe ? R.oe(k) : re; return re.test(ti) || re.test(x.mots.map(norm).join(' ; ')); }).map(e => e[0]);
    /* La notion : dans le titre (2) ou les mots-clés (1). */
    x.no = Object.entries(R.no).filter(([, re]) => re.test(tout)).map(([k, re]) => [k, re.test(ti) ? 2 : 1]);
  }
  return cat.sort((a, b) => b.y - a.y || b.fort - a.fort || a.t.localeCompare(b.t, 'fr') || (a.id < b.id ? -1 : 1)); };
  const cat = unique(gardes), autres = { en: unique(ailleurs.en), de: unique(ailleurs.de) };

  /* LES BLOCS « Ce qu'en dit la recherche » : les références où la notion ET
     Marx sont dans le titre, les plus citées, libres et récentes d'abord. On
     préfère un bloc court, ou pas de bloc, à une référence à côté. */
  const note = (x, n) => n * 30 + x.fort * 14 + Math.min(20, Math.sqrt(x.c) * 3) + x.l * 6 + Math.max(0, 8 - (an - x.y) / 3)
    - ({ recension: 30, colloque: 10, autre: 40 }[x.k] || 0) - (x.r ? 0 : 4);
  const choix = {};
  for (const k of Object.keys(NOTIONS)) {
    const l = cat.map(x => [x, (x.no.find(e => e[0] === k) || [])[1]]).filter(([x, n]) => n === 2 && nomme(x.t) && x.k !== 'recension' && x.k !== 'autre' && x.y <= an);
    l.sort((a, b) => note(...b) - note(...a));
    /* pas deux fois le même premier auteur dans un bloc de quatre */
    const pris = [], noms = new Set();
    for (const [x] of l) { if (pris.length === 4) break; if (noms.has(x.a[0])) continue; noms.add(x.a[0]); pris.push(x.id); }
    choix[k] = { n: cat.filter(x => x.no.some(e => e[0] === k)).length, ids: pris };
  }
  const nb = (liste, champ) => Object.fromEntries(liste.map(([id]) => [id, cat.filter(x => x[champ].includes(id)).length]));
  /* la date d'entrée au catalogue : ce qui est nouveau se voit, et se filtre.
     En anglais, un titre ancien entre quand il atteint cinq citations : ce
     n'est pas une nouveauté, seules les parutions récentes sont datées. */
  const sceau = x => norm(x.t).replace(/[^a-z0-9]/g, '').slice(0, 50) + '|' + norm(x.a[0]);
  const dates = (cat, f, recent) => {
    const avant = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { etudes: [] };
    const entree = new Map(avant.etudes.flatMap(x => [[x.id, x.e || ''], [sceau(x), x.e || '']]));
    if (cat.length < avant.etudes.length * .95) throw new Error(`${f} réduit de ${avant.etudes.length} à ${cat.length} : abandon`);
    return x => entree.has(x.id) ? entree.get(x.id) : entree.has(sceau(x)) ? entree.get(sceau(x)) : !avant.etudes.length || ARGS.includes('--sans-date') || (recent && x.y < an - 1) ? '' : brut.le;
  };
  const sujets = x => x.id.startsWith('bnf:') || x.bnf ? [...new Set(x.mots.map(m => m.split(' -- ').slice(0, 2).join(', ')))].slice(0, 6) : [];
  const ligne = entre => x => ({ id: x.id, t: x.t, a: x.a.slice(0, 6), ...(x.a.length > 6 ? { pl: 1 } : {}), y: x.y, k: x.k, ...(x.r ? { r: x.r } : {}), u: x.u, ...(x.l ? { l: 1 } : {}), ...(x.doi && !x.id.startsWith('doi:') ? { o: x.doi } : {}), ...(sujets(x).length ? { s: sujets(x) } : {}), ...(entre(x) ? { e: entre(x) } : {}),
      ...(x.c ? { c: x.c } : {}), f: x.fort, ...(x.th.length ? { th: x.th } : {}), ...(x.oe.length ? { oe: x.oe } : {}), ...(x.no.length ? { no: x.no.map(e => e[0]) } : {}) });
  const out = {
    _: 'DÉRIVÉ par tools/etudes.mjs depuis HAL, le catalogue général de la BnF (Licence ouverte), Crossref et OpenAlex. Ne pas éditer à la main : voir etudes/main.json.',
    le: brut.le,
    types: TYPES,
    themes: THEMES.map(([id, t]) => ({ id, t, n: nb(THEMES, 'th')[id] })),
    oeuvres: OEUVRES.map(([id, t]) => ({ id, t, n: nb(OEUVRES, 'oe')[id], ...(PAGES[id] ? { h: PAGES[id] } : {}) })).filter(e => e.n),
    notions: choix,
    /* le nom affiché de la notion, lu dans sa page */
    noms: Object.fromEntries(Object.keys(NOTIONS).map(k => [k, net((readFileSync(`glossaire/${k}.html`, 'utf8').match(/<h1[^>]*>([^]*?)(?:<span|<\/h1>)/) || [])[1])])),
    /* combien la page en trouvera dans chaque langue, avant de les demander */
    langues: { fr: cat.filter(x => x.fort === 2).length, en: autres.en.length, de: autres.de.length },
    etudes: cat.map(ligne(dates(cat, 'etudes/catalogue.json')))
  };
  const ecrits = [['etudes/catalogue.json', out], ...['en', 'de'].map(l => [`etudes/catalogue-${l}.json`, { le: brut.le, etudes: autres[l].map(ligne(dates(autres[l], `etudes/catalogue-${l}.json`, true))) }])];
  for (const [f, c] of ecrits) writeFileSync(f, JSON.stringify(c));
  for (const [f, c] of ecrits) console.log(`${f} : ${c.etudes.length} études, ${c.etudes.filter(x => x.l).length} en accès libre, sans thème ${c.etudes.filter(x => !x.th).length}`);
  out.autres = { en: ecrits[1][1].etudes, de: ecrits[2][1].etudes };
  return out;
}

/* ── 4. LA PAGE : ce qui se lit sans script ───────────────────────────
   Les gabarits sont ceux de la page elle-même (etudes/etudes.js), exécutés
   ici : rien n'est écrit deux fois. */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function page(c) {
  const f = 'etudes-sur-marx.html';
  new Function(readFileSync('etudes/etudes.js', 'utf8'))();
  const G = globalThis.LM_ETUDES;
  const plein = l => l.map(x => ({ th: [], oe: [], no: [], ...x })), dehors = { en: plein(c.autres.en), de: plein(c.autres.de) };
  c = { ...c, etudes: plein(c.etudes) };
  let src = readFileSync(f, 'utf8');
  const pose = (nom, html) => {
    const d = `<!-- ETUDES:${nom}:DÉBUT -->`, e = `<!-- ETUDES:${nom}:FIN -->`, i = src.indexOf(d), j = src.indexOf(e, i);
    if (i < 0 || j < 0) throw new Error(`Marqueur ETUDES:${nom} introuvable`);
    src = src.slice(0, i + d.length) + html + src.slice(j);
  };
  const forts = c.etudes.filter(x => x.f === 2), an = +c.le.slice(0, 4), fin = an - (+c.le.slice(5, 7) < 4 ? 1 : 0);
  const n = champ => { const m = {}; forts.forEach(x => [].concat(x[champ]).forEach(v => { m[v] = (m[v] || 0) + 1; })); return m; };
  const mois = new Date(c.le + 'T12:00:00Z').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const libres = c.etudes.filter(x => x.l && x.f === 2).length;
  pose('COMPTE', `${G.NF(forts.length)} études en français, de ${Math.min(...forts.map(x => x.y))} à aujourd’hui, dont ${G.NF(libres)} en accès libre. S’y ajoutent ${G.NF(c.langues.en)} études en anglais et ${G.NF(c.langues.de)} en allemand.`);
  pose('COURBE', G.barres(G.parAn(forts, fin), fin));
  pose('REPERES', G.reperes(fin));
  pose('BORNES', [['etDe', G.DEB, 'À partir de'], ['etA', fin, 'Jusqu’à']].map(([id, v, l]) => `<input type="range" id="${id}" min="${G.DEB}" max="${fin}" value="${v}" aria-label="${l}">`).join(''));
  pose('AXE', G.axe(fin));
  pose('THEMES', G.themes(c, forts, fin));
  pose('LANGUES', G.langues(c.langues));
  pose('TYPES', G.onglets(c.types, n('k'), forts.length));
  pose('OEUVRES', G.options(c.oeuvres, n('oe'), 'Œuvre'));
  const sansArticle = k => c.noms[k].replace(/^(La|Les|Le) /, '');
  pose('NOTIONS', G.options(Object.keys(c.noms).filter(k => c.notions[k].n).sort((a, b) => sansArticle(a).localeCompare(sansArticle(b), 'fr')).map(k => ({ id: k, t: c.noms[k] })), Object.fromEntries(Object.entries(c.notions).map(([k, v]) => [k, v.n])), 'Notion'));
  pose('VOISINES', G.NF(c.etudes.length - forts.length));
  pose('LISTE', G.liste(forts.slice(0, 30), c, 'recent'));
  pose('DATE', `Relevé de ${mois}.`.replace('de a', 'd’a').replace('de o', 'd’o'));
  /* ── Ce qui se cite : les chiffres, les questions, les données structurées.
     Tout est compté ici ; la page n'affirme rien que le catalogue ne porte. */
  const rang = (f, k) => { const m = new Map(); forts.forEach(x => f(x).forEach(v => m.set(v, (m.get(v) || 0) + 1))); return [...m].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'fr')).slice(0, k); };
  const citees = [...forts].sort((a, b) => (b.c || 0) - (a.c || 0)).slice(0, 8);
  const auteurs = rang(x => x.a, 8), revues = rang(x => x.r && /article|recension/.test(x.k) ? [x.r] : [], 8);
  const q = t => '#q=' + encodeURIComponent(t), li = (h, t, v) => `<li><a href="${h}">${esc(t)}</a><i>${v}</i></li>`;
  const col = (t, l) => `<div><h3>${t}</h3><ol>${l.join('')}</ol></div>`;
  pose('CHIFFRES', `<div class="et-cols">${col('Les plus citées', citees.map(x => `<li><a href="${esc(x.u)}" data-f="${esc(x.id)}">${esc(x.t.split(' : ')[0])}</a><span>${esc(x.a[0])}, ${x.y}</span><i>${G.NF(x.c)}</i></li>`))}`
    + col('Les auteurs les plus présents', auteurs.map(([t, v]) => li(q(t), t, v))) + col('Les revues', revues.map(([t, v]) => li(q(t), t, v))) + '</div>');
  const parAn = rang(x => [x.y], 1)[0], dec = d => forts.filter(x => x.y >= d && x.y < d + 10).length, liste = l => l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
  const faq = [
    ['Où lire gratuitement des études sur Marx ?', `${G.NF(libres)} des ${G.NF(forts.length)} études de ce catalogue se lisent gratuitement en ligne. Elles sont déposées sur HAL, l’archive ouverte de la recherche française, numérisées par Persée, ou ouvertes par les revues sur Cairn, OpenEdition et Érudit. La case « Accès libre » ne garde que celles-là, et chaque fiche mène au texte.`],
    ['Quelles sont les études sur Marx les plus citées en français ?', `D’après OpenAlex, ce sont ${liste(citees.slice(0, 5).map(x => `<i>${esc(x.t.split(' : ')[0])}</i> de ${esc(x.a[0])} (${x.y})`))}.`],
    ['Quelles revues françaises publient sur Marx ?', `<i>${esc(revues[0][0])}</i> vient largement en tête, avec ${revues[0][1]} textes relevés ici. Suivent ${liste(revues.slice(1, 6).map(([t, v]) => `<i>${esc(t)}</i> (${v})`))}.`],
    ['Quand a-t-on le plus écrit sur Marx en France ?', `L’année la plus fournie est ${parAn[0]}, avec ${parAn[1]} études${parAn[0] === 2018 ? ', celle du bicentenaire de sa naissance' : ''}. Un premier sommet date des années 1970 (${dec(1970)} études), suivi d’un recul dans les années 1990 (${dec(1990)}), après la chute du Mur. Les périodes anciennes sont un peu sous-estimées, parce que beaucoup d’articles n’ont pas été numérisés.`],
    ['Le catalogue contient-il des études en anglais et en allemand ?', `Oui : ${G.NF(c.langues.en)} en anglais et ${G.NF(c.langues.de)} en allemand, à choisir au-dessus de la courbe. Le français reste affiché seul par défaut. La production en anglais est si vaste qu’on n’en garde que les études citées au moins cinq fois, un peu moins pour les plus récentes. Les plus citées en anglais sont ${liste(dehors.en.filter(x => x.k === 'livre' || x.k === 'article').sort((a, b) => (b.c || 0) - (a.c || 0)).slice(0, 3).map(x => `<i lang="en">${esc(x.t.split(/ ?: /)[0])}</i> (${esc(x.a[0])}, ${x.y})`))}.`],
    ['Par quoi commencer pour comprendre Marx ?', `Par ses textes plutôt que par les commentaires. Lire Marx les donne en intégralité dans sa <a href="/oeuvres/bibliotheque">bibliothèque</a>, explique ses notions dans <a href="/glossaire/">l’abécédaire</a>, et présente sa vie et ses idées sur la page <a href="/karl-marx">Karl Marx</a>. Les études servent ensuite à approfondir une question.`],
    ['Comment ce catalogue est-il tenu à jour ?', `Il est relevé de nouveau chaque semaine dans le catalogue de la BnF, HAL, Crossref et OpenAlex. Dernier relevé : ${new Date(c.le + 'T12:00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}. Les données se téléchargent en <a href="/etudes/etudes-sur-marx.csv" download>CSV</a>.`]
  ];
  pose('FAQ', faq.map(([t, r]) => `<details><summary>${t}</summary><p>${r}</p></details>`).join(''));
  const U = 'https://liremarx.com/etudes-sur-marx', desc = `Plus de ${G.NF(Math.floor(forts.length / 100) * 100)} études sur Karl Marx en français : articles, livres et thèses par thème, auteur et année, dont ${G.NF(libres)} en accès libre. Et ${G.NF(c.langues.en + c.langues.de)} en anglais et en allemand.`.replace(/\u00a0/g, ' ');
  const nu = t => t.replace(/<[^>]+>/g, ''), org = { '@id': 'https://liremarx.com/#organisation' };
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': U, url: U, name: 'Les études sur Marx', description: desc, inLanguage: 'fr', dateModified: c.le, isPartOf: org, publisher: org,
      about: { '@type': 'Person', name: 'Karl Marx', sameAs: 'https://www.wikidata.org/wiki/Q9061' },
      mainEntity: { '@type': 'ItemList', name: 'Les études sur Marx les plus citées en français', numberOfItems: citees.length, itemListElement: citees.map((x, i) => ({ '@type': 'ListItem', position: i + 1,
        item: { '@type': x.k === 'livre' ? 'Book' : 'ScholarlyArticle', name: x.t, author: x.a.map(a => ({ '@type': 'Person', name: a })), datePublished: String(x.y), url: x.u } })) } },
    { '@context': 'https://schema.org', '@type': 'Dataset', name: 'Études sur Karl Marx en français, en anglais et en allemand', url: U, inLanguage: ['fr', 'en', 'de'], isAccessibleForFree: true, creator: org, dateModified: c.le,
      description: `Références de ${forts.length + c.langues.en + c.langues.de} études en français, en anglais et en allemand sur Karl Marx et le marxisme, parues de ${Math.min(...forts.map(x => x.y))} à aujourd’hui : titre, auteurs, année, type, revue ou éditeur, lien, accès libre, citations et thèmes.`,
      temporalCoverage: `${Math.min(...forts.map(x => x.y))}/..`, keywords: ['Karl Marx', 'marxisme', 'bibliographie', 'philosophie', 'économie politique'],
      isBasedOn: ['https://catalogue.bnf.fr/', 'https://hal.science/', 'https://www.crossref.org/', 'https://openalex.org/'],
      distribution: { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: 'https://liremarx.com/etudes/etudes-sur-marx.csv' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Lire Marx', item: 'https://liremarx.com/' }, { '@type': 'ListItem', position: 2, name: 'Études sur Marx' }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([t, r]) => ({ '@type': 'Question', name: t, acceptedAnswer: { '@type': 'Answer', text: nu(r) } })) }
  ];
  pose('LD', '\n' + ld.map(x => `<script type="application/ld+json">\n${JSON.stringify(x, null, 1).replace(/</g, '\\u003c')}\n</script>`).join('\n') + '\n');
  src = src.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, (m, a) => a + esc(desc) + '"');
  const champ = v => /[",\n;]/.test(v = String(v ?? '')) ? '"' + v.replace(/"/g, '""') + '"' : v;
  writeFileSync('etudes/etudes-sur-marx.csv', '\ufeff' + [['titre', 'auteurs', 'annee', 'type', 'revue_ou_editeur', 'lien', 'acces_libre', 'doi', 'citations', 'themes', 'langue'],
    ...[...forts.map(x => [x, 'fr']), ...['en', 'de'].flatMap(l => dehors[l].map(x => [x, l]))].map(([x, lg]) => [x.t, x.a.join(' ; '), x.y, c.types[x.k], x.r, x.u, x.l ? 'oui' : 'non', x.id.startsWith('doi:') ? x.id.slice(4) : x.o, x.c || 0, x.th.map(t => c.themes.find(e => e.id === t).t).join(' ; '), lg])].map(l => l.map(champ).join(',')).join('\n') + '\n');
  for (const a of ['etudes/catalogue.json', 'etudes/catalogue-en.json', 'etudes/catalogue-de.json', 'etudes/etudes.js', 'etudes/etudes.css'])
    src = src.replace(new RegExp(`/${a.replace('.', '\\.')}(\\?v=\\w+)?`, 'g'), `/${a}?v=${createHash('sha1').update(readFileSync(a)).digest('hex').slice(0, 8)}`);
  writeFileSync(f, src);
  console.log(f + ' : inscrite');
  accueil(c, forts, dehors, fin, G);
}

/* La section de l'accueil : la même courbe, toutes langues ensemble, et cinq
   livres qui la jalonnent (main.json, `accueil`). Chaque barre porte le total
   atteint cette année-là : c'est ce que le compteur lit au défilement. */
function accueil(c, forts, dehors, fin, G) {
  let src = readFileSync('index.html', 'utf8');
  const pose = (nom, html) => {
    const d = `<!-- ACCUEIL-ETUDES:${nom}:DÉBUT -->`, i = src.indexOf(d), j = src.indexOf(`<!-- ACCUEIL-ETUDES:${nom}:FIN -->`, i);
    if (i < 0 || j < 0) throw new Error(`Marqueur ACCUEIL-ETUDES:${nom} introuvable`);
    src = src.slice(0, i + d.length) + html + src.slice(j);
  };
  const fr = G.parAn(forts, fin), x = G.parAn([...dehors.en, ...dehors.de], fin), ans = Array.from({ length: fin - G.DEB + 1 }, (_, i) => G.DEB + i);
  const max = Math.max(...ans.map(y => (fr[y] || 0) + (x[y] || 0))), total = forts.length + dehors.en.length + dehors.de.length;
  let cumul = 0;
  pose('BARRES', ans.map((y, i) => { const a = fr[y] || 0, b = x[y] || 0; cumul += a + b; return `<i style="--i:${i};--a:${(a / max).toFixed(3)};--b:${(b / max).toFixed(3)}" data-c="${cumul}"></i>`; }).join(''));
  pose('AXE', [1883, 1900, 1920, 1940, 1960, 1980, 2000, 2020].map(y => `<span style="left:${((y - G.DEB + .5) / ans.length * 100).toFixed(2)}%">${y}</span>`).join(''));
  pose('TOTAL', G.NF(total));
  pose('AN', fin);
  pose('LEDE', `Articles, livres et thèses, de ${Math.min(...forts.map(e => e.y))} à aujourd’hui&nbsp;: ${G.NF(c.langues.fr)} en français, ${G.NF(c.langues.en)} en anglais, ${G.NF(c.langues.de)} en allemand. Par thème, par auteur ou par notion, avec le lien vers le texte quand il est en accès libre.`);
  const livres = MAIN.accueil.map(id => forts.find(e => e.id === id)).filter(Boolean).sort((a, b) => a.y - b.y);
  if (livres.length < 3) throw new Error('Accueil : livres introuvables (main.json, `accueil`)');
  pose('LIVRES', livres.map(e => `<li><a class="hs-et-l" style="--i:${e.y - G.DEB}" href="/etudes-sur-marx#fiche=${encodeURIComponent(e.id)}"><b>${e.y}</b><span class="hs-et-t">${esc(e.t.split(' : ')[0])}</span><span class="hs-et-a">${esc(e.a.slice(0, 2).join(' et '))}</span></a></li>`).join(''));
  pose('REPERES', livres.map(e => `<span style="--i:${e.y - G.DEB};left:${((e.y - G.DEB + .5) / ans.length * 100).toFixed(2)}%"></span>`).join(''));
  writeFileSync('index.html', src);
  console.log('index.html : section des études inscrite');
}

if (ARGS[0] !== 'build') await releve();
page(construit());
