/* ═══════════════════════════════════════════════════════════════════
   LES ÉTUDES EN ANGLAIS ET EN ALLEMAND — les règles de tools/etudes.mjs
   -------------------------------------------------------------------
   Ces deux langues viennent d'OpenAlex seul. L'allemand est pris en
   entier. L'anglais compte près de quarante mille titres : on garde ceux qui
   ont été cités au moins cinq fois ; une étude de l'année une fois, de l'an
   passé deux fois, et ainsi de suite (sinon les dernières années gonflent).
   Tout le texte passé à ces règles est déjà normalisé (minuscules, sans
   accents, « Ökonomie » devient « okonomie »).
   ═══════════════════════════════════════════════════════════════════ */
export const LANGUES = {
  en: { mots: ['marx', 'marxism|marxist|marxists|marxian'], seuil: 5, neuf: 4, mini: 8000 },
  de: { mots: ['marx', 'marxismus|marxistisch|marxistische|marxistischen|marxistischer|marxistisches|marxsche|marxschen|marxscher|marxisten'], seuil: 0, neuf: 0, mini: 5000 }
};

/* La langue d'un titre, aux petits mots : OpenAlex range en allemand le livre
   anglais de Saito, et en anglais des titres espagnols ou français. */
const PETITS = {
  en: /\b(the|of|and|on|from|to|with|for|by|as|its|his|between|after|toward|towards|against|what|how|why|is|are|an|at|beyond|or|theory|critique|capital|marxism|marxist|marxian|marx's|history|philosophy|political|economy|class|labor|labour|reading|introduction)\b/g,
  de: /\b(der|die|das|und|von|zur|zum|bei|ein|eine|einer|eines|im|des|den|dem|fur|uber|als|mit|aus|nach|auf|wie|ist|zwischen|kritik|marxismus|marxistische\w*|marxsche\w*|theorie|okonomie|kapital|philosophie|begriff|geschichte|beitrag|heute|rezension)\b/g,
  x: /\b(le|la|les|du|et|une|chez|dans|sur|aux|pour|el|los|las|del|il|della|dello|nella|di|do|dos|em|uma?|para|una|con|y|e|en|marxismo|marxista|marxistas|marxisme|van|het|een|och|og|av|w|i|na|de|ve|bir)\b/g
};
export function langue(t, dite) {
  const n = l => (t.match(PETITS[l]) || []).length, en = n('en'), de = n('de'), x = n('x');
  if (x > en && x > de) return '';
  return en > de ? 'en' : de > en ? 'de' : dite;
}

/* CE QUI N'EST PAS DU SUJET : le générateur de Marx des électriciens,
   l'échelle d'activité de Marx des chirurgiens du genou, les araignées que
   George Marx a nommées, les frères Marx, et les homonymes. */
export const BRUIT = /\b(generators?|generatoren?|voltage|kv|mv|nanosecond|picosecond|microsecond|pulsed?|impuls\w*|modulator|capacitor|switch(es)?|avalanche|plasma|electron beams?|x-?ray|triggering|jitter|spark gaps?|circuits?|mosfet|solid[- ]state|activity (level|scale|rating|score)s?|rating scale|knee|cruciate|ligament|cartilage|meniscus|ikdc|koos|arthroplasty|shoulder|orthop\w+|psychometric|araneae|spiders?|coleoptera|diptera|insecta|acari|ixodidae|nov\. sp|new species|bacteri\w+|\w*viridae|genom\w+|tumou?rs?|carcinoma|hemoglobin|impetigo|groucho|harpo|chico|zeppo|karlo|duck soup|brothers|bruder|hefte des archivs|street|burle|anchovy|dental|surg(ery|ical)|patients?|disease|syndrome|drosophila|protein|superconduct\w*|martensit\w*|telescope|tetrahedr\w*|lattice)\b/;
/* Les lieux et les titres qui portent son nom ne parlent pas de lui. */
export const LIEUX = /\b(karl[- ])?marx[- ](stadt|platz|allee|universi\w+|orden|hof|schule|werk\w*|preis|strasse|str\b|prize|shiffman\w*)|marx (&|und|and) (neumann|co)\b|myxomyc|\bmarxgrun\b/g;
/* Marx, sa théorie, le marxisme, dans les deux langues */
export const PARLE = /\bmarx(s|'s?)?\b|marxi(s[mt]|an|en)|marxsch|marxolog/;
export const PRENOMS = /\b(michael|konstanze|kristin|steven|stephen|gary|sebastian|werner|peter|wolfgang|barbara|karsten|susan|jonathan|elizabeth|elisabeth|anthony|christian|christoph|stefan|stephan|andreas|thomas|ursula|helma|reiner|rainer|reinhard|reinhold|klaus|george|greg|gregory|jean|john|james|julia|kurt|hugo|joseph|josef|franz|fritz|heinrich|hermann|siegfried|bernd|bernhard|dieter|gunther|gunter|jurgen|manfred|marion|martin|matthias|monika|moritz|oskar|oscar|otto|petra|ralf|roland|silke|simon|sven|ulrich|uwe|walter|wilhelm|bill|david|deborah|eric|erich|frank|harry|howard|jeff|jeffrey|joel|kevin|linda|louis|margaret|mary|melvin|nancy|patrick|phil|ray|richard|robert|ron|sam|sarah|scott|sue|tom|william|hannelore|angelika|sabine|brigitte|gerhard|gerd|adolf|alfred|carl friedrich|friederike|eva|emil|burkhard|volker|eduard|edward|leo|laurence|gerald|chris|daniel|axel|alexander|arnold|bruno|ernst|felix|jakob|jacob|johannes|konrad|leonard|lothar|norbert|paul|philipp|rudolf|theodor|viktor|wolf|jack|henry|charles|arthur|benjamin|brian|bob|dan|doug|dennis|ben|max|marc|mark|nick|roger|samuel|tim|tony|victor)\s+(\w\.\s*)?marx\b(?!'s theor)(?! und engels)(?! and engels)/g;

export const THEMES = {
  philosophie: /philosoph|dialekti|dialectic|ontolog|hegel|feuerbach|spinoza|\bkant|metaphys|epistemolog|praxis|ethi[ck]|moral|phenomenolog|phanomenolog|materialism|aristot|heidegger|nietzsche|abstract|erkenntnis|freiheit|freedom|reason\b|vernunft/,
  economie: /econom|okonom|value\b|values\b|wert\w*|money|geld\w*|\bcapital\b|\bkapital\w*|mehrwert|surplus|profit|cris[ie]s|krise|rent\b|keynes|ricardo|schumpeter|financ|finanz|accumulation|akkumulation|commodit|\bwaren?\w*|sraffa|market|markt|price|preis|transformation problem|reproduction schem/,
  travail: /labou?r|\bwork(ers?|ing|place)?\b|arbeit|alienat|entfremd|exploitat|ausbeut|reificat|verdinglich|trade union|gewerkschaft|factory|fabrik|fetish|fetisch|wage|lohn/,
  politique: /politic|politisch|politik|\bstate\b|\bstaat\w*|revolution|democra|demokrat|communis|kommunis|socialis|sozialis|struggle|kampf|class\b|klassen?\w*|\blaw\b|\brights?\b|recht\w*|emancipat|emanzipat|\bparty\b|partei|anarch|lenin|republic|justice|gerechtigkeit|commune\b|liberalis/,
  histoire: /histor|geschicht|century|jahrhundert|archiv|international\b|biograph|genealog|1848|1871|\blife\b|\bleben\b/,
  societe: /sociolog|soziolog|anthropolog|ethnolog|durkheim|weber|bourdieu|social (theory|science)|sozialwissenschaft|gesellschaft|urban|\bspace|\braum|lefebvre|famil|domination|herrschaft|education|erziehung|padagog/,
  marxismes: /gramsci|althusser|lukacs|walter benjamin|adorno|frankfurt|critical theory|kritische theorie|castoriadis|luxemburg|trotsk|marxisms|marxismen|austro-?marx|operais|autonomis|negri|debord|sartre|balibar|ranciere|bloch|korsch|marcuse|habermas|freudo|deleuze|foucault|derrida|post-?marx|neo-?marx|western marxism|westlich\w* marxismus|analytical marxism|poulantzas|lenin|kautsky|bernstein|plekhanov|plechanow|new left|neue linke|jameson|raymond williams|thompson/,
  ecologie: /ecolog|okolog|eco-?socialis|okosozialis|\bnature\b|\bnatur\b|environment|umwelt|anthropocen|anthropozan|metabol|stoffwechsel|climate|klima\w*|degrowth/,
  genre: /femin|gender|geschlecht|wom[ae]n|frauen|social reproduction|domestic|hausarbeit|patriarch|sexual|queer/,
  monde: /colonial|kolonial|imperial|afric|afrika|chin[ae]|japan|\bindia|\bindien|americ|amerika|global|weltmarkt|\brace\b|racial|racis|rassis|islam|arab|russ|soviet|sowjet|ddr\b|latin|brazil|fanon|nationalis|\bnation\b|asia|asien|vietnam|ireland|irland|eurocentr|third world|dependency/,
  arts: /\barts?\b|\bkunst\b|liter|aesthet|asthet|cinema|\bfilms?\b|theat|poet|dicht|\bnovel|\broman\b|brecht|musi[ck]|shakespeare|balzac|cultur|kultur|image|architect|architekt/,
  religion: /relig|\bgod\b|\bgott\b|christ|theolog|messian|jewish|\bjews?\b|judi?sch|\bjuden|judai|judentum|atheis|church|kirche|secular/,
  psy: /psych|freud|lacan|unconscious|unbewuss|subjectivit|subjektivit|vygotsk|wygotsk|\breich\b|desire/,
  textes: /translat|ubersetz|\bmega\b|edition\b|manuscript|manuskript|philolog|reading (marx|capital)|marx-?lekture|lekture|kapital lesen|correspondence|briefwechsel|reception|rezeption|companion|notebooks|exzerpt/
};
const OE = {
  'capital-1': /\b(marx'?s?'?|karl marx's) ["'“‘]?capital\b(?! (and|&) )|\bdas kapital\b|\bim kapital\b|\bdes kapitals?["'”“]? von|\breading ["'“‘]?capital\b|\bcapital,? (vol|volume|i\b|1\b)|volume (one|i|ii|iii|1|2|3) of capital|kapital lesen|marx ?('s|schen)? ["'“„]?kapital\b|["“„‘]kapital["”“’]/,
  'manuscrits-1844': /\b1844\b|(paris|economic and philosophic\w*|okonomisch-philosophische) (manuscripts?|manuskripten?|notebooks)|young marx|early marx|junge[nr]? marx|fruhschriften|early writings/,
  'manifeste-parti-communiste': /communist manifesto|manifesto of the communist|(kommunistische\w*|communistische\w*) manifest|manifest der kommunist/,
  'grundrisse': /grundrisse|1857-1858|1857-58|fragment on machines|maschinenfragment|general intellect/,
  'ideologie-allemande': /german ideology|deutschen? ideologie|theses on feuerbach|thesen uber feuerbach|feuerbachthesen/,
  'contribution-critique-economie-politique': /contribution to the critique of political economy|1859 preface|preface of 1859|1857 introduction|einleitung von 1857|vorwort von 1859/,
  'dix-huit-brumaire': /brumaire|bonapartis/,
  'critique-hegel': /jewish question|judenfrage|philosophy of right|rechtsphilosophie|kreuznach/,
  'guerre-civile': /civil war in france|burgerkrieg in frankreich|paris commune|pariser kommune/,
  'gotha': /gotha/
};
export const OEUVRES = OE;
export const NOTIONS = {
  'accumulation': /accumulation|akkumulation/,
  'accumulation-primitive': /(primitive|original|so-called primitive) accumulation|ursprunglichen? akkumulation|enclosure|accumulation by dispossession/,
  'argent': /\bmoney\b|\bgeld/,
  'armee-de-reserve': /(reserve|industrial reserve) army|reservearmee|surplus population|unemployment|arbeitslos/,
  'besoins': /\bneeds?\b|bedurfnis/,
  'bourgeoisie': /bourgeois|burgertum/,
  'communisme': /\bcommunis(m|t|ts)\b|\bkommunis(mus|t|ten|tische\w*)\b/,
  'composition-organique': /(organic|technical|value) composition|organischen? zusammensetzung/,
  'cooperation': /co-?operation|kooperation/,
  'corvee-esclave-salarie': /slave|sklav/,
  'division-du-travail': /division of labou?r|arbeitsteilung|manufaktur/,
  'etre-generique': /species[- ]being|human nature|human essence|gattungswesen|menschenbild|wesen des menschen/,
  'fetichisme': /fetish|fetisch|reificat|verdinglich/,
  'fonctions-de-la-monnaie': /monetary|theory of money|geldtheorie|geldfunktion/,
  'force-de-travail': /labou?r[- ]power|arbeitskraft/,
  'forme-salaire': /\bwages?\b|arbeitslohn|lohnform|lohnarbeit/,
  'forme-valeur': /value[- ]form|form of value|wertform|theory of value|value theory|labou?r values?|arbeitswert|werttheorie|wertkritik/,
  'idees-dominantes': /(?<!german )ideolog(y|ies|ical)|(?<!deutsche )(?<!deutschen )ideologie/,
  'journee-de-travail': /working day|working time|arbeitstag|arbeitszeit/,
  'loi-tendancielle': /falling rate of profit|rate of profit|profit rate|tendenziellen? fall|profitrate/,
  'lutte-des-classes': /class struggle|class conflict|social class|theory of class|klassenkampf|klassentheorie/,
  'machine-outil': /machine|automation|maschin|general intellect/,
  'objectivation': /objectification|objectivity|vergegenstandlich/,
  'plus-value': /surplus[- ]value|mehrwert|exploitation|ausbeutung/,
  'pouvoir-politique': /theory of the state|state theory|\bstate\b|staatstheorie|dictatorship of the proletariat|diktatur des proletariats/,
  'proletariat': /proletari|working class|arbeiterklasse/,
  'propriete-privee': /private property|\bproperty\b|privateigentum|\beigentum/,
  'subsomption-reelle': /subsumption|subsumtion/,
  'travail-aliene': /alienat|estrange|entfremd/,
  'travail-mort-et-vivant': /(dead|living) labou?r|(tote|lebendige)[nr]? arbeit/,
  'valeur-d-usage-et-valeur': /use[- ]value|exchange[- ]value|gebrauchswert|tauschwert/
};
