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

   LES DEUX SOURCES
     HAL       tout ce qui est en français et nomme Marx ou le marxisme.
     BnF       le catalogue général (API SRU) : les LIVRES, et surtout ceux
               d'avant 2000. HAL n'existe que depuis 2001 : sans la BnF et
               Persée, la page montrait dix fois trop peu d'études des années
               1970 et 1980.
     Crossref  les revues numérisées de Persée, Cairn, OpenEdition et Érudit.
     OpenAlex  sans clé, la première page de chaque requête seulement, donc
               les plus citées. Avec une clé gratuite, tout :
               OPENALEX_API_KEY=… node tools/etudes.mjs
               La clé ne se commite jamais.
   ═══════════════════════════════════════════════════════════════════ */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));
const CACHE = join(tmpdir(), 'lire-marx-etudes');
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
async function releveOpenAlex(mots) {
  const out = [];
  for (let c = CLE ? '*' : ''; ;) {
    const p = { filter: `title.search:${mots},language:fr`, 'per-page': 200, sort: 'cited_by_count:desc',
      select: 'id,title,authorships,publication_year,type,doi,open_access,primary_location,best_oa_location,cited_by_count,is_retracted' };
    if (CLE) { p.cursor = c; p.api_key = CLE; }
    const d = await json('https://api.openalex.org/works?' + new URLSearchParams(p));
    out.push(...d.results);
    c = CLE && d.results.length ? d.meta.next_cursor : null;
    if (!c) return out;
  }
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
async function releve() {
  mkdirSync(CACHE, { recursive: true });
  const [bnf, cr, hal, oa1, oa2] = await Promise.all([releveBnf(), releveCrossref(), releveHal(), releveOpenAlex('marx'), releveOpenAlex('marxisme|marxiste|marxistes|marxien|marxienne')]);
  writeFileSync(join(CACHE, 'releve.json'), JSON.stringify({ le: new Date().toISOString().slice(0, 10), bnf, cr, hal, oa: [...oa1, ...oa2] }));
  console.log(`relevé : BnF ${bnf.length}, Crossref ${cr.length}, HAL ${hal.length}, OpenAlex ${oa1.length + oa2.length}${CLE ? '' : ' (sans clé : les plus citées)'}`);
}

/* ── 2. LE TRI ────────────────────────────────────────────────────── */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', rsquo: '’', eacute: 'é', egrave: 'è', agrave: 'à' };
const net = s => String(s || '').replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n))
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
const RECENSION = /\b\d{2,4} ?(p\.|pp\.|pages?)(\W|$)|^\[?(compte[- ]?rendu|recension|review of|lecture critique|note de lecture|a propos de l'ouvrage)|\bcompte[- ]rendu d/;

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
  ['monde', 'Empires et mondes', /colonial|imperial|afri|chine|chinois|japon|inde\b|ameri|mondial|race\b|racis|decolon|islam|arabe|russ|algeri|quebec|bresil|senghor|fanon|nation|asie|vietnam|antill/],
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

function construit() {
  const f = join(CACHE, 'releve.json');
  if (!existsSync(f)) throw new Error('Aucun relevé : lancer d’abord node tools/etudes.mjs');
  const brut = JSON.parse(readFileSync(f, 'utf8'));
  const an = +brut.le.slice(0, 4);
  const hors = new Set(MAIN.exclure);
  const lus = [...brut.hal.map(deHal), ...brut.bnf.map(deBnf).filter(Boolean), ...brut.cr.map(deCr), ...brut.oa.filter(x => x.title && !x.is_retracted).map(deOa), ...MAIN.ajouter.map(x => ({ mots: [], c: 0, doi: '', ...x }))];
  /* On garde : Marx ou le marxisme dans le titre (fort 2), ou dans les
     mots-clés (fort 1). Le résumé ne suffit pas : essayé avec trois mentions au
     moins, il laissait entrer la fracturation électrique des roches (le
     « générateur de Marx ») et les archives parlementaires de 1830. */
  const gardes = lus.filter(x => {
    /* avant 1870, un « Marx » est toujours un autre */
    if (hors.has(x.id) || !x.t || !(x.y >= 1870) || !x.a.length || etranger(x.t)) return false;
    x.fort = parle(x.t) || x.sujet ? 2 : parle(x.mots.join(' ; ')) ? 1 : 0;
    return x.fort > 0;
  });
  /* Les doublons : même DOI, ou même titre et même premier auteur. HAL passe
     d'abord, et prend à l'autre ce qui lui manque. */
  const vus = new Map(), cat = [];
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
      deja.mots.push(...x.mots);
      if (deja.k === 'colloque' && x.k !== 'colloque' && x.k !== 'autre') { deja.k = x.k; deja.y = x.y; deja.r = x.r; deja.u = x.u; }
      cles.forEach(c => vus.set(c, deja));
    } else { cat.push(x); cles.forEach(c => vus.set(c, x)); }
  }
  for (const x of cat) {
    const ti = norm(x.t), tout = ti + ' ; ' + x.mots.map(norm).join(' ; ');
    x.th = THEMES.filter(([, , re]) => re.test(tout)).map(e => e[0]);
    x.oe = OEUVRES.filter(([, , re]) => re.test(ti) || re.test(x.mots.map(norm).join(' ; '))).map(e => e[0]);
    /* La notion : dans le titre (2) ou les mots-clés (1). */
    x.no = Object.entries(NOTIONS).filter(([, re]) => re.test(tout)).map(([k, re]) => [k, re.test(ti) ? 2 : 1]);
  }
  cat.sort((a, b) => b.y - a.y || b.fort - a.fort || a.t.localeCompare(b.t, 'fr'));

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
  const out = {
    _: 'DÉRIVÉ par tools/etudes.mjs depuis HAL, le catalogue général de la BnF (Licence ouverte), Crossref et OpenAlex. Ne pas éditer à la main : voir etudes/main.json.',
    le: brut.le,
    types: TYPES,
    themes: THEMES.map(([id, t]) => ({ id, t, n: nb(THEMES, 'th')[id] })),
    oeuvres: OEUVRES.map(([id, t]) => ({ id, t, n: nb(OEUVRES, 'oe')[id] })).filter(e => e.n),
    notions: choix,
    /* le nom affiché de la notion, lu dans sa page */
    noms: Object.fromEntries(Object.keys(NOTIONS).map(k => [k, net((readFileSync(`glossaire/${k}.html`, 'utf8').match(/<h1[^>]*>([^]*?)(?:<span|<\/h1>)/) || [])[1])])),
    etudes: cat.map(x => ({ id: x.id, t: x.t, a: x.a.slice(0, 6), ...(x.a.length > 6 ? { pl: 1 } : {}), y: x.y, k: x.k, ...(x.r ? { r: x.r } : {}), u: x.u, ...(x.l ? { l: 1 } : {}),
      ...(x.c ? { c: x.c } : {}), f: x.fort, ...(x.th.length ? { th: x.th } : {}), ...(x.oe.length ? { oe: x.oe } : {}), ...(x.no.length ? { no: x.no.map(e => e[0]) } : {}) }))
  };
  writeFileSync('etudes/catalogue.json', JSON.stringify(out));
  console.log(`catalogue : ${cat.length} études (${lus.length} notices lues, ${gardes.length} gardées), ${cat.filter(x => x.l).length} en accès libre, sans thème ${cat.filter(x => !x.th.length).length}`);
  return out;
}

/* ── 4. LA PAGE : ce qui se lit sans script ───────────────────────────
   Les gabarits sont ceux de la page elle-même (etudes/etudes.js), exécutés
   ici : rien n'est écrit deux fois. */
function page(c) {
  const f = 'etudes-sur-marx.html';
  new Function(readFileSync('etudes/etudes.js', 'utf8'))();
  const G = globalThis.LM_ETUDES;
  c = { ...c, etudes: c.etudes.map(x => ({ th: [], oe: [], no: [], ...x })) };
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
  pose('COMPTE', `${G.NF(forts.length)} études en français, de ${Math.min(...forts.map(x => x.y))} à aujourd’hui. ${G.NF(libres)} se lisent en accès libre.`);
  pose('COURBE', G.barres(G.parAn(forts, fin), fin));
  pose('REPERES', G.reperes(fin));
  pose('BORNES', [['etDe', G.DEB, 'À partir de'], ['etA', fin, 'Jusqu’à']].map(([id, v, l]) => `<input type="range" id="${id}" min="${G.DEB}" max="${fin}" value="${v}" aria-label="${l}">`).join(''));
  pose('AXE', G.axe(fin));
  pose('THEMES', G.themes(c, forts, fin));
  pose('TYPES', G.options(Object.entries(c.types).map(([id, t]) => ({ id, t })), n('k'), 'Type'));
  pose('OEUVRES', G.options(c.oeuvres, n('oe'), 'Œuvre'));
  const sansArticle = k => c.noms[k].replace(/^(La|Les|Le) /, '');
  pose('NOTIONS', G.options(Object.keys(c.noms).filter(k => c.notions[k].n).sort((a, b) => sansArticle(a).localeCompare(sansArticle(b), 'fr')).map(k => ({ id: k, t: c.noms[k] })), Object.fromEntries(Object.entries(c.notions).map(([k, v]) => [k, v.n])), 'Notion'));
  pose('VOISINES', G.NF(c.etudes.length - forts.length));
  pose('LISTE', G.liste(forts.slice(0, 30), c, 'recent'));
  pose('DATE', `Relevé de ${mois}.`.replace('de a', 'd’a').replace('de o', 'd’o'));
  for (const a of ['etudes/catalogue.json', 'etudes/etudes.js', 'etudes/etudes.css'])
    src = src.replace(new RegExp(`/${a.replace('.', '\\.')}(\\?v=\\w+)?`, 'g'), `/${a}?v=${createHash('sha1').update(readFileSync(a)).digest('hex').slice(0, 8)}`);
  writeFileSync(f, src);
  console.log(f + ' : inscrite');
}

if (process.argv[2] !== 'build') await releve();
page(construit());
