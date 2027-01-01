# CLAUDE.md — mémoire de projet « Lire Marx »

Mémoire persistante destinée à Claude Code quand il travaille sur ce dépôt.
Objectif : éviter les contresens d'architecture et garder un comportement
cohérent d'une session à l'autre.

## Architecture réelle

- **Site 100 % statique.** HTML + CSS + JS vanille à la racine du dépôt.
  Aucun framework, aucune compilation, aucune étape de build, aucun
  package.json à exécuter.
- **Hébergement : Cloudflare Pages**, branchement direct sur la branche
  `main` du dépôt GitHub. *Framework preset = None ; Build command = vide ;
  Build output directory = `/`*. Tout commit sur `main` redéploie.
- **Une Pages Function : `functions/_middleware.js`** (oct. 2026, ajoutée par
  le propriétaire). Suivi des robots d'IA par GEO Invader : la réponse est
  servie telle quelle, et si l'agent utilisateur est un robot connu, un
  `POST` part vers `geoinvader.com` (agent, IP, chemin, statut). Sans le secret
  `GEO_INVADER_KEY` (Cloudflare, Production), seules les visites de test de GEO Invader
  partent, pour que l'application signale le secret manquant.
  Aucune clé dans le dépôt. Ce n'est pas une étape de build : le site reste
  statique, la fonction s'exécute à la requête.
- **Backend (optionnel) : Supabase** — Auth (e-mail + mot de passe),
  annotations privées, forum public (`public_notes`), modération
  (`moderators`, `reports`), RGPD. Schéma idempotent dans
  `supabase/schema.sql`. Clés publiques dans `config.js`. **Jamais** de clé
  `service_role` côté client.

## Motif « œuvre » = page + dossier + CSS propre

Chaque œuvre du corpus suit exactement le même motif :

```
oeuvres/<id>.html              # page d'atelier (présentation, plan, liseuse, concepts…)
oeuvres/<id>.css               # styles propres au livre (optionnel)
oeuvres/<id>/manifest.json     # métadonnées + découpage
oeuvres/<id>/textes/           # textes locaux servis à la liseuse
```

Les œuvres sont **de même niveau** dans l'arborescence. Aucune n'est « la »
page principale. Actuellement disponibles : `capital-1`, `manuscrits-1844`,
`manifeste-parti-communiste` (page `oeuvres/manifeste.html`),
`contribution-critique-economie-politique` (page `oeuvres/contribution-1859.html`),
`salaire-prix-profit` et `dix-huit-brumaire` (page `oeuvres/18-brumaire.html`)
— **le `path` de bibliotheque.json fait foi, pas l’id**, et les six ateliers
le rappellent.

L'accueil du site est `oeuvres/index.html` (la bibliothèque), pilotée par
`oeuvres/bibliotheque.json` — **source centrale unique** de la liste des
œuvres. Ne pas dupliquer cette liste ailleurs ; passer une œuvre en
`available` seulement quand sa page fonctionne réellement.

À côté de la bibliothèque, deux autres pages « de site » (pas des
œuvres) partagent le shell :

- `oeuvres/bibliotheque.html` — la page dédiée du corpus (cible du clic
  sidebar « Bibliothèque »). Voir « La page Bibliothèque » plus bas.

- `oeuvres/forum.html` (jadis `place-publique.html`) — LE FORUM des lecteurs (clic sidebar
  « Place publique » sur toutes les pages) : discussions, réponses en
  fil, soutiens — voir « La page Place publique » plus bas. L'aperçu
  des 6 dernières notes est aussi monté dans la colonne droite de
  `oeuvres/index.html` (`SHELL.forum.mount(#placeForumFlux,
  {limit:6, compact:true})`) — avec un lien « Voir toutes les notes → »
  qui pointe vers `/oeuvres/forum`.

## Direction artistique — bascule « sombre-chaude » (août 2026)

> **Depuis octobre 2026 le site a TROIS MODES** — bougie (cette DA), jour,
> édition de 1872 — et toute couleur passe par les jetons de
> `assets/modes.css`. Voir « L'AFFICHAGE : TROIS MODES, UN FOND, DES GESTES »
> en fin de fichier avant d'écrire une seule couleur.

**Historique.** Une première refonte « Rouge Internationale » (fond clair
`#F7F5F0`, rouge drapeau, Inter/Fraunces) a été appliquée à tout le site
entre juin et août 2026. Le propriétaire a ensuite tranché pour une DA
**sombre-chaude** — brun-nuit façon scène à la bougie, accents rouge + or,
Fraunces conservé pour les titres. **`/index.html` (l'accueil) est la
première page migrée** (voir « Accueil animé » ci-dessous). Les autres
pages (Capital, Manuscrits, Place publique, shell) sont **encore en clair**
et seront basculées dans des missions dédiées ; en attendant, une page
retouchée s'aligne sur la nouvelle palette.

**Palette sombre-chaude (tokens CSS `:root`)** — telle qu'appliquée sur
l'accueil :
```
--bg:      #15100b   /* fond principal, brun-nuit */
--surface: #1e1710   /* fond de carte / bandeau */
--text:    #f3e9d4   /* texte principal, crème chaude */
--muted:   #b7a888   /* texte secondaire / métadonnées */
--accent:  #d5402f   /* rouge drapeau, relevé pour le fond sombre */
--gold:    #d8ad4c   /* accent secondaire — la chaleur de la bougie */
--border:  rgba(243,233,212,.13)
```
Sur `/index.html`, le `:root` redéfinit aussi les variables du shell
(`--paper`, `--card`, `--ink`, `--line`…) pour que topbar/sidebar/modales
suivent le thème — **uniquement sur cette page**.

**Typographies** (inchangé) : Fraunces (900 / 500 italique) pour les titres
**uniquement** ; Inter (400/500/600) pour tout le reste. Ne jamais
réintroduire de serif ornementale/gothique dans le corps ou la navigation.

**Composants récurrents** : bouton pilule plein (fond `--text`, texte
`--bg`, `border-radius: 100px`), bouton pilule outline (`border:
1px solid var(--border)`), carte arrondie (`border-radius: 16-18px`,
fond `--surface`), badge pilule (fond `--accent` à 8% d'opacité, texte
`--accent`), halo radial discret en fond de hero/bandeau
(`radial-gradient` de `--accent` à faible opacité, jamais dominant).

**Photographie d'archive** : portraits/scènes XIXe en traitement duotone
(désaturation + léger calque `--accent` ou `--text`), toujours avec une
légende overlay discrète en bas de l'image (source, date, mention de
licence si CC BY-SA). Fichiers dans `assets/img/archive/`. Images déjà
en place : `marx-portrait.jpg` (Mayall 1875, domaine public),
`marx-jeune.jpg` (période parisienne, domaine public — utilisée pour
les Manuscrits de 1844), `das-kapital-titre-1867.jpg` (page de titre
originale, Zentralbibliothek Zürich — a remplacé l'ancienne
`capital-1867.jpg`), `manufacture.jpg`, `filature.jpg`,
`sortie-usine.jpg`, `halles-paris.jpg` (à vérifier : licence à
confirmer avant usage définitif).

**`manuscrit-ideologie-1846.webp` / `.jpg`** — page du manuscrit de
*L'Idéologie allemande* (déc. 1845 – avr. 1846) : l'écriture de Marx à
gauche, les profils griffonnés par Engels à droite. **C'est l'image du
héros de l'accueil**, à la place du portrait Mayall — qui disait le
contraire du site (l'icône barbue plutôt que le texte) et était le seul
élément hors du vocabulaire matériel de la page. Source : fonds Karl
Marx-Friedrich Engels de l'IISG Amsterdam, cote A.11 p.23, via Wikimedia
Commons (`File:IISG. Karl Marx-Friedrich Engels Papers. A.11. P.23.jpg`),
**Public Domain Mark 1.0**. Original 2437×3864 ; recadré en 4/5 sur le haut
de la page (crop 2290×2862 à partir de +70,+40, pour éliminer le montage
gris du scan et le bord bas déchiré), réduit à 900×1125. **Traitement
propre** (`.hs-img-ms`) et non le duotone des photographies : le duotone
rouge, pensé pour du noir et blanc, virait ce papier chaud au mauve. Le
portrait Mayall reste utilisé par `oeuvres/place-publique.html` — ne pas
supprimer ses fichiers.

**Bug récurrent à surveiller** : plusieurs onglets (Lire Le Capital /
Atelier / Ressources, et probablement leurs équivalents sur
`manuscrits-1844`) ont eu un bug où le contenu de l'onglet actif par
défaut ne s'affichait qu'après un clic manuel sur l'onglet, jamais au
chargement direct de la page. Cause : la fonction de rendu du contenu
d'onglet n'était appelée que dans le handler `click`, jamais au
chargement initial pour l'onglet par défaut. **Toute nouvelle logique
d'onglet doit appeler explicitement le rendu de l'onglet actif au
chargement**, pas seulement au clic.

**Accueil (`/index.html`, racine).** L'accueil canonique est
`/index.html` (`oeuvres/index.html` = simple redirection 301 ; `_redirects`).

**L'INTRO CINÉMATIQUE N'EST PLUS ICI** (septembre 2026, mission
`intro-vers-carnet`). La scène Three.js — la pièce à la bougie, le livre
qui s'ouvre, la plongée dans la page — a été **déplacée à l'entrée du
carnet** sur arbitrage du propriétaire : l'accueil s'ouvre désormais
directement sur son héros. Tout ce qui la servait a disparu du fichier :
`#scene`, `.cine`, `.loading`, l'iframe `#app`, la couche d'immersion
`#sheet` (`.hw` est maintenant enfant direct de `<body>`), `body.intro-run`
et son gating de `#hero-bg`, le bloc de 400 lignes de scène, et les
~30 Ko de base64 de l'affiche. `?skip-anim` n'est plus consulté ici — il
vaut désormais pour le carnet — et les liens internes qui le portaient
(brandmark et « Accueil » dans shell.js, bibliotheque.html, capital-1.html)
pointent `/`. Voir « L'entrée du carnet » plus bas pour la scène elle-même.
**Ne pas la réintroduire sur l'accueil** : elle n'y a plus sa place, et le
site s'ouvre plus carré ainsi.

La page porte donc le contenu réel dans `.hw` — héros deux
colonnes, marquee de concepts, « Ce que vous pouvez faire », bande
« circuit du capital » animée (A–M–P–M′–A′), **catalogue**, aperçu Place
publique (`SHELL.forum.mount(#homeForum,{limit:4})`), chiffres clés,
bande CTA finale. **Thème sombre-chaud** (voir « Direction artistique »).
Le bouton plein du héros dit **« Entrer dans la bibliothèque »** et mène à
`oeuvres/bibliotheque.html`, plus à `capital-1.html` : on entre dans le site
par le corpus, pas par une œuvre choisie d'avance.
Le **catalogue** est piloté par `oeuvres/bibliotheque.json` (source unique,
`catalogue()` dans `home.js`) et rendu en deux niveaux : « Disponibles »
= cartes riches (image d'archive, statut, concepts, « Ouvrir l'atelier »)
dans `#lib-available` ; « En préparation » = index typographique par année
(`année · titre · catégorie`) dans `#lib-planned` ; le décompte va dans
`#lib-count`. FALLBACK sur les 2 œuvres disponibles si le fetch échoue.
Le mouvement vit dans **`assets/home.js`** (chargé
`defer`) : révélations au scroll (`IntersectionObserver`, classes
`.reveal` / `.reveal-stagger` / `.in` ; racine = `.hw` si elle défile,
sinon viewport — depuis la sortie de l'intro `.hw` ne défile plus, c'est
donc le viewport qui pilote), duplication du marquee, et **fond WebGL
discret** (`#hero-bg`, la liasse de feuillets — voir ci-dessous) — **coupé
si `prefers-reduced-motion` ou largeur < 768**, ne démarre qu'une fois
`body.shell-active`. Le script inline en bas de page pose `shell-active` et
`.lit` sur `.hs-hero` **immédiatement** : il n'y a plus rien à attendre.
Deux marqueurs sur `<html>` : `no-anim` (pas d'entrée orchestrée du héros)
et `no-motion` (pas d'animations du tout) — les deux posés ensemble, sur
mobile étroit ou reduced-motion. CSS de l'accueil = **inline**
(critique LCP) ; JS = **externe + `defer`**. `vendor/three.min.js` reste
chargé, non plus pour l'intro mais pour les décors WebGL de home.js (la
liasse, le chariot). Ne pas réintroduire de Three.js bloquant.
`SHELL.forum` vient de `shell.js` (déjà chargé).

**La largeur ne se teste PAS à `innerWidth` dans un script de tête.** Au
moment où il s'exécute, la fenêtre peut encore annoncer 0 (onglet ouvert en
arrière-plan, onglet piloté) : l'accueil partait alors en `no-anim` +
`no-motion`, c'est-à-dire sans la moindre animation, pour un visiteur en
1440 px. Le seuil passe par `matchMedia('(max-width:767px)')`, qui décrit le
viewport CSS — celui qui a servi à mettre la page en page. Même remède dans
`carnet-intro.js`. C'est le cousin du piège déjà documenté sur
`bibliotheque.html` (« la décision se prend au moment de décider »).

**L'invite à descendre (`.hs-hint`, `heroHint()` dans home.js).**
L'accueil s'ouvre sur un héros plein écran et ne disait pas qu'il
fallait faire défiler. L'invite reprend le vocabulaire des deux autres
pages (filet vertical dégradé + « Faire défiler » en capitales
espacées), au pied du héros ; son opacité est pilotée par la POSITION
de défilement — éteinte sur le premier dixième d'écran, et elle revient
si l'on remonte. Masquée sous 720 px (le héros y perd sa hauteur plein
écran, et le geste va de soi). C'est désormais la seule invite de la
page : celle de l'intro cinématique est partie avec elle, au carnet.

**Un style INLINE bat le gating CSS de l'entrée.** `heroHint()` écrivait
`style.opacity` dès l'inscription de son abonné ; cet inline passe
devant `html:not(.no-anim) .hs-hero .hs-hint{opacity:0}`, et l'invite
s'allumait donc PAR-DESSUS l'entrée du héros. L'abonné n'écrit rien
tant que `.hs-hero` n'a pas `.lit`, et efface l'inline sinon. Toute
nouvelle fonction qui pilote en inline une propriété par ailleurs gatée
par `.lit` doit faire pareil.

**Piège de spécificité sur l'entrée du héros — déjà tombé dedans une
fois.** Les éléments du héros sont cachés par
`html:not(.no-anim) .hs-hero .hs-left>*, html:not(.no-anim) .hs-hero .hs-right`
— soit **(0,3,1)**, à cause du `:not(.no-anim)` qui compte comme une classe
*et* du `html` qui compte comme un élément. Les règles de révélation de la
colonne gauche (`.hs-hero.lit .hs-left>.hs-h1`, quatre classes) passent
devant ; celle du portrait (`.hs-hero.lit .hs-right`, trois classes) perdait,
et **le portrait restait invisible partout sauf en `no-anim`** — c'est-à-dire
partout sauf dans les modes où l'on teste (mobile, reduced-motion, et à
l'époque `?skip-anim`). Le bug a vécu longtemps pour cette raison.
Corrigé en préfixant la règle par le même `html:not(.no-anim)`. **Toute
nouvelle règle `.lit` doit être vérifiée contre la spécificité (0,3,1) de la
règle qui cache**, et testée au moins une fois hors `no-anim`.

**Héros de l'accueil — « la liasse » (`heroBg()` dans `home.js`).** Les
feuillets d'archive ne dérivent plus en boucle : au repos ils sont
**rassemblés en éventail** au bas du couloir vide qui sépare le titre du
portrait, à demi sortis du cadre par le bas — ils ne font que respirer
(oscillation ×`(1-e)²`, éteinte dès qu'ils décollent). Le **défilement est
le souffle** : chaque feuillet a son `t0` (le dessus de la liasse part le
premier, le fond de pile en dernier) et vole sur `SPAN` de course, en
montant droit dans le couloir puis hors cadre par le haut, en tonneaux,
l'opacité s'éteignant sur les 28 % finaux de son vol. Tout est fonction de
la **position** de scroll → **strictement réversible** : on remonte, la
liasse se range. Par-dessus, un **coup de vent** — impulsion amortie sur la
*vitesse* de molette (`gustTarget`, décroissance `0.05^dt`) — qui soulève et
incline la liasse au repos comme en vol. La course vient du pilote de
défilement commun (`addScrollSub`), pas d'un écouteur local ; la boucle rAF
s'arrête d'elle-même quand la liasse est sortie et que la rafale est
retombée, et repart au premier scroll (`start()` dans l'abonné).

**Section « Questions fréquentes » (`#questions`, entre les chiffres clés et
la bande finale).** Neuf dépliants `<details>`, à la grammaire de carte de la
maison.

**Les questions se choisissent sur la demande RÉELLE, pas sur ce qu'un
visiteur déjà présent se demande.** Première version écrite à l'envers : cinq
des huit questions étaient des questions de marque (« qu'est-ce que Lire
Marx&nbsp;? », « qu'est-ce que la Place publique&nbsp;? ») — personne ne les
pose ailleurs, elles ne seront jamais citées. Six portent maintenant sur
Marx lui-même (par où commencer, quelle traduction, faut-il tout lire, où le
lire légalement, ce qui sépare le jeune Marx du *Capital*), trois restent
pratiques pour les gens (gratuité et compte, annotation, corpus).

**Et Google ne montre PLUS de résultats enrichis FAQ** depuis août 2023, sauf
sites gouvernementaux et de santé : le `FAQPage` reste utile comme structure
lisible par machine, il ne produira pas de snippet. Ne pas promettre l'inverse.

Deux règles de fabrication :

- **Le balisage est la source, le `FAQPage` du `<head>` en est DÉRIVÉ.** La
  dérivation vit dans **`tools/gen-seo.mjs`** depuis septembre 2026 (mission
  `seo-maillage-interne`) — avant, elle était tenue par un script jetable
  « voir les commits », ce qui n'est pas une source. `node tools/gen-seo.mjs`
  la regénère, `--check` la surveille. Le texte des deux doit coïncider mot
  pour mot : une donnée structurée qui promet une réponse absente de la page
  est un mensonge, et Google la sanctionne. **Piège vécu en écrivant cette
  section** : une retouche de phrase faite par `replace(..., 1)` sur le
  fichier entier a frappé la COPIE JSON-LD, qui est plus haut dans le
  document, et les deux ont divergé en silence. Toute retouche se fait dans
  la section, puis on regénère.
  **L'espace se pose aux frontières de BLOC, et seulement là.** Sans elle,
  deux paragraphes se recollent (« …dans sa préface.Sur ce site… ») ; posée à
  TOUTE frontière de balise, elle sépare l'italique de sa ponctuation
  (« Le Capital , Livre I »). C'est la nuance que la leçon déjà écrite pour
  `headText()` ne disait pas : les éléments EN LIGNE ne prennent pas
  d'espace. La dérivation a été validée en vérifiant qu'elle reproduisait le
  bloc existant **à l'octet près** avant d'ajouter quoi que ce soit — c'est
  le test qui prouve à la fois l'extracteur et l'absence de divergence.
- **Une réponse repliée reste dans le HTML** — c'est ce qui la rend citable.
  En revanche `.reveal-stagger` la met à `opacity:0` tant que le JS n'a pas
  posé `.in`, et le filet de fin de page est lui-même du script : **sans
  JavaScript, toute la page restait invisible.** D'où la règle
  `@media (scripting: none)` qui rend l'accueil fini pour qui n'exécute pas
  de script. La cascade générique s'arrêtant au 4e enfant, `.hs-faq-list`
  prolonge les délais jusqu'au 8e.

Ne pas laisser les dépliants ouverts par défaut (la section ferait trois
écrans), ni tous fermés (elle se lirait comme une liste de titres) : le
premier est ouvert, les autres non.

**Le fil et la lumière (`faqScrub`, classe `js-faq`).** Le geste propre à la
section : une lumière descend un fil à gauche de la colonne et allume chaque
question quand elle l'atteint — la pastille se remplit, l'encre passe de
`--muted` à `--text`, le liseré prend l'or, une lueur traverse la carte
(`--pass`, en cloche : elle ne vit que PENDANT le passage). C'est le motif
« journey » de zonixlab.com dit dans le dialecte de la maison — celui du
cheminement de l'atelier et du tracé de la frise. Piloté par la POSITION,
donc réversible.

- **LA LIGNE DE LECTURE, PAS UNE COURSE À SOI.** Première version calée sur
  une fenêtre propre à la section : le fil finissait sa descente pendant que
  la section arrivait encore — cinq questions allumées avant qu'on ait pu en
  lire une, et la neuvième jamais atteinte (mesuré : `--draw` à 1 et la
  dernière bloquée à 0,12). C'est le piège déjà payé sur les marches de
  l'atelier. `READ = 0.80` : la lumière est là où l'œil est, et le seuil de
  chaque question est centré sur SA PASTILLE, pas sur le haut de la carte.
- **Ouvrir une réponse déplace tout ce qui suit**, donc il faut remesurer :
  `toggle` ne remonte pas, d'où la capture sur la liste. Vérifié en
  neutralisant les transitions (la liste passe de 852 à 999 px et les
  questions repoussées sous la ligne s'éteignent).
- **Aucune opacité sur la carte ni sur le texte.** Une question éteinte reste
  en `--muted`, soit 7,57:1 sur la surface ; allumée, 14,7:1. L'extinction se
  dit par la couleur, le liseré et la pastille — le piège de la pastille à
  62 % d'opacité (2,6:1) ne se rejoue pas ici.
- **L'amélioration porte son propre état fini** : `--draw` et `--lit` valent 1
  par défaut, et le rail n'existe pas du tout sans `js-faq` (donc jamais sous
  768 px ni en reduced-motion) — la section y est celle d'avant, au pixel près.
- **La réponse se déroule** via `::details-content` + `interpolate-size`, posé
  sur la LISTE et non sur `:root` : à la racine, il rendrait animable toute
  hauteur `auto` de la page. Là où le sélecteur n'existe pas, le dépliant
  s'ouvre d'un coup — c'est le repli, pas une panne.

**Pour tester ce geste, la sonde est obligatoire et le piège est retors** :
`onScrollDriver` diffère à `requestAnimationFrame`, gelé dans une pane
masquée, et `scrollQueued` reste bloqué à `true` dès le PREMIER appel — que
déclenche `resize_window` via l'écouteur `resize`. Remplacer
`requestAnimationFrame` après coup ne débloque rien. Exposer temporairement
`window.__hsProbe = runScrollSubs`, avancer position par position, **et la
retirer avant le commit**.

**Sur la traduction du Capital, la réponse dit les DEUX.** Roy (1872-1875)
est révisée par Marx, qui écrit dans son « Avis au lecteur » du 28 avril 1875
qu'elle « possède une valeur scientifique indépendante de l'original » — mais
les spécialistes recommandent aujourd'hui Lefebvre (Éditions sociales, 1983,
révisée 2016), plus fidèle à l'allemand. Le site sert Roy parce que c'est la
seule dans le domaine public, et la réponse le dit. Une première rédaction ne
mentionnait que Roy « revue par Marx », ce qui laissait croire à un choix
éditorial alors que c'est une contrainte de droits.

**Bande finale — « la dernière page ».** Elle était désaccordée du reste :
centrée quand tout le reste de la page est aligné à gauche (et juste après
les chiffres clés, eux aussi centrés — deux blocs centrés d'affilée), sans
label ni titre de section alors que toutes les autres s'ouvrent ainsi, sans
aucune matière, et parlant en slogan là où le site décrit et cite. Elle a
donc pris la **structure commune** : `.hs-sec-label` (« Pour commencer »),
la phrase dans `.hs-closer-line` à l'échelle d'un `hs-sec-h`, le bouton, le
tout aligné à gauche dans `.hs-closer-inner`. Et sa **matière** : le
fac-similé revient en fond à droite (`.hs-closer-sheet`), très assombri
(`brightness(.30)`) et masqué en dégradé, pour rester une texture et non une
image qui réclame le regard — la page s'ouvre sur une liasse de manuscrits
et se referme sur un feuillet de la même main. Le halo a suivi le bouton à
gauche.

**Il y a une vraie bougie.** `.hs-closer-candle` reprend celle de l'entrée
du carnet (jadis l'intro de cette page même), aux mêmes couleurs : bougeoir laiton `#9a7b30`, cire crème
`#e9ddc2`, flamme `#ffd27a`, halo orangé `#ff9c3a`, et jusqu'au filet de
fumée. Le **bougeoir** n'est pas une pastille : c'est une
coupelle (`.cd-pan`) et une douille qui serre la cire (`.cd-socket`) — sans
la douille, la bougie se posait sur un disque au lieu d'y être tenue, et ça
se voyait. Chaque pièce est faite de deux morceaux, le CORPS (le flanc, vu
de face) et le DESSUS (l'ellipse en plongée, `::before`) : c'est le
décalage de quelques pixels entre les deux qui donne l'épaisseur. Un laiton
se lit à sa BANDE SPÉCULAIRE, d'où les dégradés horizontaux à sept arrêts
plutôt qu'un aplat. Et l'éclat de la coupelle ne va **pas** au centre — la
douille l'occulte et y porte son ombre : ce qu'on voit du plateau, c'est la
couronne entre les deux, et c'est là que le métal doit briller.

**Mais on ne le voit plus.** Le propriétaire a ensuite demandé la bougie
**collée au pied de page, comme posée juste en dessous** : elle est
enfoncée sous le bord bas de la bande (`bottom:-28px`, et `-18px` sur
mobile — l'enfoncement suit l'échelle `.66`, sinon la même valeur en pixels
mangerait une part bien plus grande d'une bougie réduite), que
`.hs-closer{overflow:hidden}` coupe net. On ne voit d'elle que la cire et
la flamme, qui sortent du pied de page comme d'un bureau qu'on ne montre
pas. Le bougeoir reste dessiné : il est simplement hors champ, et le
redescendre suffirait à le retrouver. Ne pas le supprimer, et ne pas
s'étonner de ne pas le voir. **Tout est en CSS** — un troisième contexte WebGL sur la page (il y a
déjà `#hero-bg` et `#circuit-bg`, plus celui de l'intro) pour un décor de
130 px ne se justifiait pas. Elle se tient **à droite, près du feuillet**,
qu'elle éclaire : à gauche elle tombait derrière le bouton. `--candle-r`
tient la bougie ET le halo sur le même axe — c'est la flamme qui est la
source, le halo n'est que ce qu'elle éclaire ; les déplacer séparément
casserait la lumière.

C'est le **défilement qui l'allume** : `--lum` pilote l'opacité de la
flamme, de sa lueur proche et de la fumée. La bande arrive donc sur une
bougie éteinte, et « la bougie prend » devient littéral.

**Elle ne bouge pas — trois mises en mouvement ont été essayées et toutes
abandonnées.** Ne pas les reproposer : (1) pivot au pied, elle *se relève*
depuis le sol ; (2) `rotate()` 2D autour du centre, elle *culbute* dans le
plan ; (3) `rotateY()` avec perspective, elle *tournoie sur sa longueur*
comme une toupie. Le propriétaire a tranché pour une bougie **posée en bas
de bande, immobile**, qui se contente de s'allumer. Un déplacement en haut
de bande avait accompagné les essais (2) et (3) : lui aussi est annulé.

Au passage, un piège qui redeviendrait vrai si on la remettait en mouvement :
posée au **bas** de la bande, elle ne peut pas être chronométrée sur le haut
de celle-ci. La bande est la **dernière section de la page**, son bas ne
remonte jamais au-dessus du pli puisque rien ne défile au-delà — un geste
mesuré sur le haut se jouerait entièrement sous le pli. Il faudrait le caler
sur `rect.bottom - vh`. Deux animations
distinctes une fois `.alight` posée : `lm-flame` tord la flamme (3,1 s) et
`lm-candle` fait respirer le halo (8,4 s) — deux périodes **non
multiples**, sinon l'œil les resynchronise et la flamme se met à battre la
mesure.

**Bande finale — la bougie prend (`closerCandle()`).** C'était la seule
section de la page sans la moindre animation (pas même un `.reveal`), et son
halo était resté sur le rouge de l'ancienne DA claire. La page s'ouvre sur
une bougie posée sur un bureau : elle se referme dessus. La bande arrive
presque noire et s'éclaire au défilement (`--lum` sur `.hs-closer` → opacité
et montée du halo, opacité de `.hs-closer-inner`, `drop-shadow` du bouton,
et apparition du feuillet), la lueur venant de **sous** le bouton — une
bougie éclaire d'en bas, pas du plafond. Puis un **vacillement**
(`@keyframes lm-candle`, stops volontairement irréguliers — une flamme ne
bat pas la mesure) persiste : c'est la seule chose de la page qui continue
de vivre une fois qu'on a cessé de défiler.

Deux points à garder : le vacillement joue sur `filter:brightness()` et
**jamais sur l'opacité ni le transform** du halo, que le scrub occupe déjà —
sinon les deux se battent ; et il ne tourne que sous `.alight`, posée par un
IntersectionObserver, sinon on repeindrait en boucle un grand dégradé pour
personne. Sans `js-candle` (mobile, reduced-motion), le halo garde son
opacité naturelle et la bande s'affiche telle quelle, éclairée.

**Section « Ce que vous pouvez faire » — trois blocs (`doCards()`).**
`.hs-do-cols` > `.hs-do-item`. Historique utile pour ne pas tourner en rond :
la boîte a été retirée (essai sans contour), puis un essai en **sommaire
pleine largeur** a été tenté — les deux ont été écartés. **Le propriétaire a
tranché : contour complet, fond, angles arrondis, et l'animation de pose.**
Ce qui a été gardé des essais, c'est la **typographie** : le numéro de
chapitre en Fraunces italique `--gold` — le traitement des années de la frise,
c'est la rime qui tient la page — au lieu du gros chiffre `--accent` pâle
jeté dans le coin, et « L'atelier **et** les simulations » (l'esperluette de
Fraunces ne plaisait pas). Ne pas reproposer de retirer la boîte.

Animation : chaque bloc arrive 30 px plus haut et de biais (`--drop`,
`--tilt`, angles −2,6° / +1,9° / −1,5°), puis se pose à plat, décalé d'un
bloc au suivant, et le numéro **prend l'encre** (`--ink`) une fois le
feuillet posé. Piloté par la position de scroll → réversible. `doCards()`
**retire `.reveal-stagger`** et pose `.poses` ; sans JS, sous no-motion ou en
dessous de 768 px, fondu simple.

**Pas de réglure dans les blocs.** Une bande de lignes horizontales
(`--sweep` balayé au défilement) y a vécu un temps : retirée sur demande du
propriétaire. Ne pas la réintroduire — ni pleine hauteur, ce qui faisait en
plus du moiré avec les lignes de texte.

Conséquence à ne pas oublier : `.hs-do-card` **n'existe plus** (c'est
`.hs-do-item`). Le `transform` partagé à variables `--rx`/`--ry`/`--lift` et
l'inclinaison au curseur de `cardFx()` ne concernent plus que `.hs-w-card`,
les cartes du catalogue ; `.hs-do-item` a son propre `transform`, réduit à
`--drop` et `--tilt`.

**Les œuvres disponibles sont un RAYON, plus des cartes (oct. 2026).** Les six
grandes cartes à photo (1 150 px sur deux rangées, des pages de titre rognées en
pavés clairs, des descriptions de page entière) ont été remplacées, sur arbitrage
du propriétaire (« le rayon »), par des DOS RELIÉS debout sur une tablette, dans
le cuir de leur rayon (`CUIR`, les couleurs de `LEATHERS` de la bibliothèque 3D),
titre court au dos de bas en haut, année en pied, nerfs dorés — et à côté le
CARTEL du livre désigné (rayon · année, titre, porte d'entrée, trois lignes de
description, « Ouvrir l'atelier »). Une rangée d'environ 370 px. Chaque dos est
un lien (nom accessible complet en `.sr-only`) ; le cartel est `aria-hidden` et
son bouton hors tabulation. Survol ou focus : le livre sort du rayon et le
cartel change. **Le geste** (`libraryScrub`, `html.js-rayon`, position donc
réversible) : la tablette se trace (`--plank`), les livres s'y posent un à un,
descendant penchés et se redressant (`--pose`), puis une lueur de bougie passe
DERRIÈRE les dos et fait briller l'or de chacun à son passage (`--sweep`,
`--gl`), et le cartel s'écrit (`--cart`). Les couleurs du dos (cuir, dorure,
bois) ne suivent pas le mode : c'est un objet. Le paragraphe qui suit décrit
l'ancien révélateur de photos : seule sa moitié « frise » vit encore.

**Section « La bibliothèque » — elle se constitue au défilement
(`libraryScrub()`).** Une idée pour les deux moitiés : ce qui existe se
développe, ce qui vient s'écrit. En haut, le « révélateur » des photos
d'archive n'est plus déclenché une fois par IntersectionObserver mais
**scrubbé** — `--dev` pilote un `clip-path` gauche→droite, `--bar` la barre
dorée tenue **3 px en deçà** de la limite du tirage (posée pile sur la
limite, le `clip-path` la rognerait entièrement), `--in` fait arriver la
carte en fantôme avant le tirage et `--txt` amène le corps de la carte
derrière la barre, avec un décalage de 0,14 d'une œuvre à l'autre. En bas,
`--draw` trace le filet de `.hs-timeline::after` et **la frise défile
horizontalement pendant que la page défile verticalement** : `scrollLeft` du
`.hs-timeline-track` est piloté sur une fenêtre plus longue que celle du
filet — toute la traversée de la bande dans le viewport —, sinon la
trajectoire serait parcourue avant qu'on ait eu le temps de la lire. Chaque
`.hs-tl-card` s'allume (`--lit`) quand le tracé dépasse sa position
(`offsetLeft - scrollLeft` sur la largeur visible). Cette position n'est
**pas** plafonnée : une œuvre encore hors champ à droite a `f > 1` et reste
éteinte — c'est ce qui fait que l'animation continue pendant le défilement,
chacune s'allumant à son entrée. **On lâche prise dès que le lecteur saisit
la frise** (`pointerdown`, tactile, clavier, molette *horizontale* — une
molette verticale ne compte pas, c'est le geste de faire défiler la page
curseur posé n'importe où) : `hManual` coupe le pilotage pour de bon.

L'écriture de `scrollLeft` déclenche un `scroll` sur la piste, que le pilote
commun voit (il écoute `document` en **capture**, et la capture atteint le
document même pour un événement qui ne remonte pas). Pas de boucle pour
autant : réécrire la même valeur ne déclenche rien, et on n'écrit qu'au-delà
d'un demi-pixel d'écart.

**`scroll-snap-type` doit sauter pendant le pilotage** (classe `.scrubbed`).
La piste porte `scroll-snap-type: x proximity` pour le geste manuel ; laissé
actif, il fait retomber chaque écriture de `scrollLeft` sur la carte la plus
proche et la frise avance **par paliers** — un séquençage, pas un
défilement. Le symptôme est net à la mesure : `scrollLeft` ne prend que des
multiples exacts du pas des cartes (236 px ici). La classe est retirée dès
qu'on rend la main au lecteur, pour qu'il retrouve le magnétisme.

**Les œuvres disponibles sont triées par année DÉCROISSANTE** (`b.year -
a.year`) : Le Capital ouvre la bibliothèque, les Manuscrits suivent. La
frise « en préparation », elle, reste chronologique croissante — c'est une
trajectoire.

`developImages()` / `armDev()` / `html.js-dev` **n'existent plus** :
libraryScrub les remplace intégralement (mêmes conditions d'activation,
même effet, en réversible). Deux points de mécanique : la fonction est
appelée **par `catalogue()` à la fin de `render()`**, jamais depuis `init()`
— le catalogue est peuplé par `fetch`, il n'y a rien à animer avant ; et
elle **retire `.reveal-stagger`** de `#lib-available`, sinon le fondu de
`reveal()` ferait apparaître les cartes d'un coup en plein tirage.

**Le piège de la mesure unique.** `addScrollSub` n'appelle son abonné qu'une
fois à l'inscription, puis à chaque défilement. Or ici la mise en page bouge
juste après : les cartes viennent d'être injectées et le navigateur a pu
sauter sur l'ancre `#catalogue`. Sans rappel, une arrivée directe sur
`liremarx.com/#catalogue` laissait la section **figée en plein
développement** tant qu'on ne défilait pas. D'où le `requestAnimationFrame`
+ `setTimeout(…, 400)` + `window.load` à la fin de `libraryScrub()`. Tout
nouvel abonné qui mesure un élément peuplé par `fetch` doit faire pareil.

**`.hw` porte `overflow-x: clip`, JAMAIS `hidden` — et c'est structurel.**
La spec ne laisse pas `overflow-y:visible` à côté d'un `overflow-x:hidden` :
l'axe vertical passe alors à `auto`, et `.hw` devient une **boîte à
défilement**. Elle ne défile pourtant jamais (sa hauteur suit son contenu),
mais elle devient le SCROLLPORT le plus proche de tous ses descendants : le
`position:sticky` de `.circuit-band` s'y calait au lieu de se caler sur la
fenêtre, **l'épinglage du jeu ne prenait pas**, et les 230vh de
`.circuit-pin` se lisaient comme **1 170 px de trou** entre le jeu et le
corpus — la bande passait en 900 px, puis plus rien. Vestige de l'époque où
`.hw` ÉTAIT le conteneur de défilement (l'intro immersive) ; ses règles
`::-webkit-scrollbar` sont parties avec. C'est le même piège que celui déjà
documenté pour `.walk-cards` sur l'atelier — **toute nouvelle règle
`overflow-x` sur un ancêtre doit s'écrire `clip`.**

Deux façons de se tromper en diagnostiquant ça dans la pane : le
`position:sticky` y fonctionne parfaitement (un témoin neuf le prouve —
donc un sticky qui ne colle pas est un VRAI bug, pas un artefact) ; en
revanche `--cp` reste figé quoi qu'on fasse, parce que `onScrollDriver`
diffère à `requestAnimationFrame`, gelé dans une pane masquée, et que
`scrollQueued` reste bloqué à `true` dès le premier scroll réel — même en
remplaçant `requestAnimationFrame` après coup. Le scrub se vérifie alors à
son ENTRÉE (`-r.top / (r.height - vh)` doit aller de 0 à 1 sur la course),
pas à sa sortie.

**Section « Le circuit du capital » (le jeu) — habillage.** Sur la ligne
A–M–P–M′–A′, ce qui circule est un **curseur lumineux** (`.circuit-spark`,
CSS pur : tête + traînée de comète, or puis rouge après P). Il n'y a plus
de petit chariot SVG — ne pas le réintroduire. Le fond de la section est
le **carnet quadrillé** (`.circuit-band::before`), exactement la même
trame que les chiffres clés (`.hs-stats::before`) : grille 36 px en
`--border`, masque radial. Il est **sous** le canvas — le chariot roule
sur le papier, pas dessous. Le décor animé, lui, est le
**vrai chariot du jeu** : `circuitChariot()` dans `home.js` charge
`assets/chariot.json` et le fait rouler dans le fond de la section pendant
le défilement (roues qui tournent, trépidation, lanterne qui vacille,
**cargaison qui change avec le palier** — argent → moyens de production →
marchandises → argent). Un voile radial (`.circuit-veil`) garde le texte
lisible par-dessus.

Le trajet est **une route**, pas une trajectoire aérienne. Le chariot roule
sur un sol plat (`Y_ROAD`, à l'ondulation du pavé près) et c'est la
**profondeur** qui fait tout le relief à l'écran : `Z` part du fond
(`Z_FAR`), s'incurve franchement vers le premier plan à mi-course
(`Z_BEND`), puis repart vers le fond sans y retourner tout à fait (`Z_END`
reste en deçà de `Z_FAR` — le circuit revient grossi, et c'est le chariot
qui le dit). Il grossit en approchant, décroît en s'éloignant, et son cap
tourne d'une trentaine de degrés : il entre braqué vers nous, se met de
profil au plus près, ressort braqué vers le fond. `X` traverse pleine
largeur. `scene.fog` est réglé sur la couleur exacte de `--surface`, donc le
lointain disparaît vraiment. Le roulis suit la courbure, bridé à ~4° ;
l'assiette suit la pente du pavé, bridée à ~11°.

**Historique — trois formes essayées, ne pas revenir en arrière :**
1. Diagonale descendante en Y jusqu'au bord bas. Trop basse.
2. Cuvette en Y : descente puis remontée. **Rejetée** — le chariot
   s'élevait littéralement, il ne roulait plus, il lévitait, et la remontée
   était brutale parce qu'aucun véhicule ne monte comme ça.
3. **La route** (actuelle) : Y au sol, tout le relief par la profondeur.

**Le piège de la profondeur, revisité.** Il reste vrai que la perspective
écrase les lointains : la profondeur seule ne déplace le chariot que d'une
soixantaine de pixels VERTICALEMENT. Ce n'était un problème que tant qu'on
cherchait un « haut → bas ». Sur une route, c'est le but : elle se traverse,
elle ne se gravit pas — le relief se lit à la **taille** et au **cap**, pas
à la hauteur. Ce qui devient critique, en revanche, c'est le **cadrage** :
les deux fractions de `resize()` (`0.155 * d` pour la caméra, `0.129 * d`
pour le point visé) décident à quelle hauteur la route traverse l'image.
Les rapprocher aplatit la vue jusqu'à ce que la route ne se lise plus ; les
écarter donne une plongée d'hélicoptère. Le propriétaire a tranché que le
chariot **peut passer devant le texte** — le voile suffit à garder la
lecture — donc ne pas re-sacrifier le cadrage pour l'éviter.

**Le cap ne doit PAS être la tangente 3D exacte.** `atan2(dx, dz)` brut
donne un chariot qui **dérape** : la perspective écrase le déplacement en
profondeur, si bien qu'une caisse braquée de 30° vers nous se déplace à
l'écran presque à l'horizontale. D'où `HEAD_DAMP` — on ne retient que la
part *visible* de `dz`. Même correction pour l'assiette, qui prend la pente
sur `dy / hypot(dx, dz·HEAD_DAMP)`. Et `rig.rotation.order = 'YXZ'` : en
`'XYZ'` (défaut) `rotation.x` tourne autour du X du MONDE, le chariot
piquerait de travers dès qu'il est braqué.

**Réglages solidaires — ne pas en toucher un seul isolément** : `Y_ROAD` /
`Y_BUMP` / `BUMPS` / `Z_FAR` / `Z_END` / `Z_BEND` / `HEAD_DAMP` /
`PITCH_MAX`, les deux fractions de caméra dans `resize()`, l'échelle `0.78`
du rig, et le `padding-bottom` de `.js-circuit .circuit-band`.

**Le chariot sort du cadre par la droite vers t ≈ 0,82**, pas à t = 1 : `x`
dépasse `reach()` avant la fin de la course. Toute mise en forme de la
seconde moitié doit se jouer **avant** ce seuil. Pour vérifier une
modification du chemin, poser une sonde temporaire qui fige `q` (0,12 / 0,5 /
0,82) et rend une image — mais attention, un `scrollIntoView` qui se stabilise
écrase la sonde une fraction de seconde plus tard : appeler la sonde et
capturer l'écran **sans rien faire défiler entre les deux**.

**Fenêtre de défilement propre au chariot.** `circuitScrub` lui passe
`raw` (position brute de l'épinglage, négative avant / > 1 après), pas
`cp` ; `progress()` y ajoute `LEAD` et `TAIL` de 0.30. Le chariot roule
donc **avant** que la section ne se fige et finit **après** qu'elle s'est
libérée — plus de démarrage sec au moment de l'épinglage. Trois mesures
anti-à-coups vont avec, à conserver : `renderer.compile()` au chargement
(sinon la compilation des shaders tombe pile à l'arrivée de la section),
`setPixelRatio` plafonné à **1.5** (décor de fond à 62 % d'opacité), et
l'arrêt de la boucle dès que `q` sort de `]0,1[` (drapeau `settled`).

`assets/chariot.json` = `Vehicle.group` du projet **circuit-du-capital**
(dépôt séparé, `~/Desktop/circuit-du-capital`) sérialisé par
`Object3D.toJSON()`. Géométries paramétriques → ~23 Ko gzippés, relu par
`THREE.ObjectLoader` **sans loader supplémentaire** (vendor/three.min.js
est en r137, il n'y a pas de GLTFLoader — ne pas en ajouter un). Pour le
regénérer quand le chariot change dans le jeu : `tools/export-chariot.mjs`
(mode d'emploi en tête du fichier). Ce script n'est **pas** une étape de
build : le site reste statique et lit le JSON tel quel. Les noms
`cargo-*`, `wheel-0..3`, `lamp`, `lantern`, `driver` sont le contrat entre
l'export et `circuitChariot()`.

**Le chariot se conduit — « Prendre les rênes » (`chariotDrive`, dans
`circuitChariot()`).** À MI-COURSE du chariot (`q > 0.48`, pas dès son
entrée : proposée plus tôt, la fiche arrivait avant lui et on lisait « ce
chariot se conduit » sans l'avoir encore vu rouler), une fiche
se propose (`.circuit-reins`, `#chariotReins`).

**Elle est un bandeau BAS-CENTRÉ (mission `reins-endroit-pertinent`, sept.
2026), pas une carte en coin.** Posée en haut à droite à l'origine, elle
finissait en pratique devant le chariot ou devant `.circuit-inner` (le
texte de la section) : le premier grossit vers le centre de l'image à
mi-course (le virage de la route, `Z_BEND`), et le second occupe presque
toute la hauteur de la bande, centré — un coin quelconque du haut finit
tôt ou tard dans l'un des deux. Mesuré (sonde temporaire sur
`circuitChariot`, projection de sa boîte englobante à la caméra) : sur
toute la fenêtre où la fiche est offerte, le chariot ne descend jamais
sous ~81 % de la hauteur du canevas, et `.circuit-inner` s'arrête vers
75-77 % — vrai à 1280×900 comme sur une fenêtre courte (768×660, sous les
gardes de `circuitScrub`). Le bandeau vit donc tout en bas, sous les
deux, avec une marge de 55 à 75 px selon la taille d'écran. C'est aussi la
bande de `.lm-drive-hud` (la fiche « aux rênes » ci-dessous) : les deux ne
sont jamais visibles ensemble (l'une disparaît quand `driving` devient
vrai, l'autre n'apparaît qu'alors), la seconde prenant le relais de la
première **au même endroit de l'écran** — une seule affordance de
conduite, pas deux qui se disputent la place. Aux rênes,
le canvas **quitte sa bande** : il est déplacé dans `document.body` et passe
en `position:fixed` plein écran (`#circuit-bg.driving`, z-index 100 — sous
la sidebar à 120 et la topbar à 140, qui restent utilisables), avec un voile
de vignette (`.lm-drive-scrim`) et un bandeau de commandes
(`.lm-drive-hud`). Le déplacement dans le DOM n'est pas une coquetterie :
un ancêtre transformé ferait d'un `position:fixed` un `position:absolute`
(le piège déjà signalé pour `#msModal`). Au lâcher, le canvas retourne
exactement à sa place (`insertBefore(canvas, driveNext)`), `resize()`
rebascule le plan caméra et `runScrollSubs()` recale la course sur le
défilement réel. Les deux bascules se font derrière un fondu de 190 ms
(`.shifting`) : le chariot change de place et de cadrage hors du regard.

**C'est le chariot qui navigue dans le site.** Sa **hauteur à l'écran** —
et non son déplacement — commande le défilement : au-dessus de `TOP_BAND`
la page remonte, sous `BOT_BAND` elle descend, d'autant plus vite qu'il est
loin dans la bande (rampe au carré, `SCROLL_RATE`). Le défilement passe par
`scrollRoot()`, donc il pilote `.hw` dans le chemin immersif comme le
viewport en `no-anim` — vérifié dans les deux.

**Trois pièges déjà rencontrés, à ne pas refaire :**

1. **Les FLÈCHES ne prennent jamais les rênes.** Ce sont les touches avec
   lesquelles un lecteur au clavier fait défiler une page ; les capturer
   d'office enfermerait dans un jeu quelqu'un qui voulait lire. On propose
   la main sur les LETTRES, lues par **position physique** (`e.code` :
   `KeyW/A/S/D` = ZQSD en AZERTY et WASD en QWERTY, sans rien détecter), et
   seulement pendant que la fiche est offerte. Les flèches ne conduisent
   qu'**une fois** aux rênes. On rend toujours la main : Échap, le bouton,
   `Tab` (sans l'intercepter), un champ de saisie, une modale, la perte de
   focus, l'onglet masqué, ou dix secondes sans une touche.

2. **`[role="dialog"]:not([hidden])` ne dit RIEN sur ce site.** Le shell
   laisse en permanence des `.acct-modal-box` dans le DOM : ce sont leurs
   CONTENEURS qui portent `hidden`. La garde « une modale est ouverte »
   était donc vraie en permanence et lâchait les rênes à la première
   touche. Il faut demander si l'élément est **réellement rendu** —
   `getClientRects().length`, vide dès qu'un ancêtre est en `display:none`,
   là où `offsetParent` ment sur le `position:fixed`. Et comme c'est un
   calcul de mise en page, on ne l'appelle jamais sur une touche
   susceptible d'être maintenue.

3. **Ne jamais amortir la vitesse quand le chariot bute sur le bord du
   cadre.** Le braquage n'a de prise qu'avec de la vitesse (`grip`) : tuer
   la vitesse à chaque pas refusé scellait le chariot dans le coin **pour
   de bon**, plus moyen d'en repartir. Il **glisse** le long du bord (on
   essaie le pas entier, puis chaque axe séparément) et garde sa vitesse.
   Corollaire : les roues tournent avec la distance **réellement**
   parcourue, sinon il patine sur place.

4. **Le défilement exige que le chariot ROULE** (`push *= min(1, |v| /
   (SPD·0.25))`). Sur la seule position, un chariot garé en haut du cadre
   tirait la page indéfiniment : on lâchait les touches et elle continuait
   de remonter jusqu'en haut, sans moyen de l'arrêter.

**Le plan caméra de conduite est SÉPARÉ de celui de la route**
(`applyCam()`, `DCAM`). Les deux fractions de la route (`0.155` / `0.129`)
ne bougent pas ; la conduite a les siennes, franchement plus plongeantes, et
c'est une nécessité et non un goût : sous le plan route, la perspective
écrase les lointains et la profondeur ne déplacerait le chariot que d'une
soixantaine de pixels verticalement — « monter » ne voudrait rien dire, or
c'est la hauteur qui commande la page. `DCAM.h/back/aim` sont solidaires
entre eux et de `DCAM.start` (l'endroit où l'on entre sur le sol, calé pour
que le chariot arrive au repos hors des deux bandes).

Coupé partout où le chariot l'est déjà : `circuitChariot()` n'est appelé
que par `circuitScrub()` après ses gardes (reduced-motion, < 768 px,
viewport < 640 px, pas de WebGL), donc **aucun écouteur clavier n'existe**
dans ces cas — et le CSS masque fiche, bandeau et voile sous 768 px.

**Statut de la refonte par page** (à mettre à jour à chaque page migrée) :
- ✅ **Le jeu (`/jeu`)** — page neuve de septembre 2026, née directement
  dans la DA sombre-chaude (mission `brancher-le-jeu`, voir plus bas). Le
  jeu lui-même (`/jeu/jouer`) garde SA direction artistique — papier crème,
  encre, rouge brique — et c'est volontaire : c'est une œuvre à part, pas
  une page du site. Ne pas chercher à l'aligner sur la palette de la maison.
- ✅ Accueil général du site (`/index.html`) — enrichi + animé (voir
  ci-dessus). **Plus d'intro cinématique depuis septembre 2026** : elle est
  passée à l'entrée du carnet.
- ✅ Accueil de l'œuvre Le Capital (hero + onglets Lire/Atelier/Ressources)
  — **refondu en septembre 2026 : « le texte au centre »**, deux
  destinations et l'appareil en marge du chapitre. Voir « L'atelier — LE
  TEXTE AU CENTRE » ci-dessus.
- ✅ Page de lecture d'un chapitre (Le Capital) — bandeau + lettrine
  rubriquée + colonne de notes en marge retirée (redondante avec
  Notes partagées/Mes notes)
- ✅ « Texte intégral » (Le Capital) — attention : cette page a connu
  une régression fonctionnelle (lecteur cassé, contraste texte
  illisible, réglages de lecture non opérationnels) après une
  première tentative de restylage ; vérifier que la restauration +
  réapplication progressive s'est bien terminée avant de reconstruire
  dessus.
- ✅ Place publique — **refondue en FORUM à l'anatomie Reddit** (août
  2026, 3e passe — la salle 3D est remplacée), voir « La page Place
  publique » ci-dessous.
- ✅ Barre latérale générale + barre horizontale du haut
- ✅ Accueil de l'œuvre Manuscrits de 1844 — même structure que Le
  Capital (aliénation du travail, propriété privée, dépassement
  communiste), passée depuis par le socle sombre, l'accessibilité,
  l'architecture et la passe moderne
- ✅ **Socle sombre des pages d'atelier** (`capital-1.html`,
  `manuscrits-1844.html`) — août 2026, voir « Les pages d'atelier »
  ci-dessous. Les deux pages sont passées à la DA sombre-chaude.
- ✅ Onglets Parcourir / Cheminement / Modèles / Explorations /
  Chronologie : gel levé, puis **passe moderne** (août 2026, mission
  `atelier-moderne`) — grammaire de tête de panneau commune, table des
  matières, surfaces et pilules unifiées. Voir « La passe moderne »
  ci-dessous. Puis **`dossier-clair`** (sept. 2026) : le Dossier de Capital
  perd un tiers de son texte et gagne l'ascension, la démonstration des
  instruments, la frise qui se remplit et ses premières images.
- ✅ Page Bibliothèque à part (`oeuvres/bibliotheque.html`) — **refondue
  en scène 3D « la pièce aux rayonnages »** (août 2026), voir « La page
  Bibliothèque » ci-dessous. Elle avait été jugée inutile, rouverte sur
  demande explicite du propriétaire, puis refondue sur demande explicite
  encore : la page-document « Par où commencer » est remplacée.

## Les pages d'atelier — le socle sombre (mission `atelier-socle-sombre`)

`oeuvres/capital-1.html` et `oeuvres/manuscrits-1844.html` étaient les
dernières pages en DA claire : on sortait de la bibliothèque en 3D — pièce
brune, bougie à la main — et le clic « Ouvrir l'atelier » débouchait sur une
page blanche. C'était la rupture la plus violente du site. Cette mission ne
fait **que le socle** : palette, typographie, matière, grammaire de
composants. Les deux pages d'un coup, parce qu'elles partagent exactement le
même squelette (`.cap-hero`, `.cap-tabs-bar`, `.panel`).

**Décisions du propriétaire prises au lancement de la mission :**
1. Socle sombre sur les DEUX pages d'abord (plutôt qu'une scène sur une
   seule page) — une scène ne peut pas se poser sur une page blanche.
2. **La métaphore de l'atelier est LE BUREAU D'ÉCRITURE** — celui qu'on
   aperçoit déjà au bout de l'allée dans la scène de la bibliothèque
   (`furnish()` : feuillets, encrier, plume, deux tomes, chandelle,
   fac-similé encadré). On prend le livre au rayon, on va l'ouvrir au
   bureau : la rime boucle le parcours. **Essayé puis ABANDONNÉ** (août
   2026, mission `bureau-decriture`, branche supprimée) : un seuil 3D
   complet — bureau de furnish() par-dessus l'épaule, livre de l'œuvre en
   cuir de son rayon, couverture qui s'ouvre sur une page de garde,
   teardown — a été construit et fonctionnait ; le propriétaire a tranché
   qu'il ne voulait pas d'animation d'entrée mais une PAGE d'atelier
   moderne, claire et pratique (mission `atelier-moderne` ci-dessous).
   Ne pas re-proposer d'animation d'entrée sur les ateliers.
3. Le gel des cinq onglets « satisfaisants tels quels » est **levé**.

### atelier.css est le système de record, et lui seul

Les tokens sombres vivent désormais dans le `:root` d'`atelier.css`, aux
**valeurs exactes** de `/index.html`, `bibliotheque.html` et
`place-publique.html`. Les deux pages d'atelier ont vu leur `:root` clair
**supprimé** : c'est cette duplication en tête de page qui les avait fait
diverger du reste du site. Ne pas la réintroduire. (Bibliothèque et Place
publique gardent le leur — elles redéclarent la même palette, c'est
redondant mais inoffensif, et ça les protège d'un changement d'atelier.css.)

Ajouts au socle : `--hover` (sur fond sombre un survol ÉCLAIRCIT — l'ancien
aplat `--paper-2`, plus foncé, creusait la carte au lieu de la lever) et
`--candle`. `--f-ui` passe de Bricolage Grotesque à **Inter**, la police
d'interface du site ; les deux pages chargent donc `fonts/fonts.css` en
local comme les pages déjà migrées (l'`@import` Google d'atelier.css ne
fournit PAS Inter).

### Ce qui ne se traduit pas par une simple substitution de couleur

**Une carte d'emphase SOMBRE devient une carte ÉCLAIRÉE.** Sur papier clair,
l'emphase se disait en inversant vers le noir (`.cap-action-dark`,
`.atl-card.atl-current`, `.rdr-header`, tous en `background:#171614` ou
`var(--text)`). Sur brun-nuit le même geste donne un pavé CRÈME en pleine
page. Les trois portent maintenant le même dégradé chaud
(`linear-gradient(150deg,#2c2117,#211a12,#1b150e)`) et un filet or à 20 % :
c'est la surface sur laquelle tombe la bougie. Toute nouvelle emphase doit
reprendre ce dégradé, jamais un aplat plus sombre.

**`--red-deep` a changé de sens.** Sur fond clair, « rouge profond » était le
rouge FORT ; sur brun-nuit c'est le rouge FAIBLE — 2,9:1, illisible. Le token
ne sert **nulle part** de remplissage (25 usages, tous `color:`), il est donc
repointé sur `#e5644f` dans atelier.css. Les pages qui ont leur propre
`:root` gardent le leur.

**Deux boutons n'avaient pas de couleur du tout.** `.lk` (atelier.css) et
`.rd-chip` (reader-tools.css) déclaraient bordure et fond mais jamais
`color` : un `<button>` retombait sur le noir de l'agent utilisateur. Le
défaut existait déjà — la page claire le cachait. Sur fond sombre, texte
invisible et pavé gris `#efefef` en plein texte. **Vérifier `color` sur tout
composant bâti sur `<button>`.**

**Les pastilles pleines prennent le fond de la page, pas du blanc.**
`.chip`, `.chrono-phase`, `.sec-head .pg`, `.chap-head .badge` étaient en
`color:#fff` sur `background:var(--ink)` — donc blanc sur crème une fois
`--ink` inversé. Toutes en `color:var(--bg)`, ce qui est aussi la grammaire
du bouton pilule plein du site.

**La photographie d'archive doit être DANS la lumière, pas devant.** À pleine
luminosité les tirages étaient l'objet le plus clair de la page et crevaient
la pénombre : `grayscale(1) contrast(1.06) sepia(.30) brightness(.66)`.

**Plus d'emoji dans des pastilles d'interface.** Les 📖/📊 de `.cap-card-icon`
et du placeholder de liseuse sont remplacés par des **marques imprimées**
dessinées (dos de livre ouvert, signet) en or — la règle déjà posée pour la
légende du cartel de la bibliothèque.

### Les thèmes de liseuse sont des SYSTÈMES, pas des listes de rustines

La liseuse est le seul endroit du site où le lecteur peut demander un fond
clair, et c'est un vrai besoin pour un chapitre entier. Une première
tentative énumérait les sélecteurs à repeindre en sépia (titres, liens,
notes, lettrine…) et en oubliait forcément — les `h1` restaient crème sur
crème. **Chaque thème redéfinit maintenant les TOKENS dans sa propre
portée** (`.reader.theme-sepia{--ink:…;--red:…;--line:…}`), si bien que tout
descendant suit sans qu'on ait à le nommer, y compris ceux qui vivent dans
le CSS propre à chaque livre. Faire pareil pour tout nouveau thème.

Libellés remis d'aplomb dans `reader-tools.js` : `paper` → « Atelier » (la
surface de la page, désormais sombre), `sepia` → « Papier » (le vrai choix
clair), `dark` → « Nuit ». Au passage, `manuscrits-1844.css` codait
`.reader-content{background:#fffaf0;color:#221d16}` en dur, ce qui rendait
les thèmes **inopérants** sur le corps du texte : la règle est passée en
`transparent`/`inherit`.

### Vérifier ces pages : deux pièges d'outillage

1. **Le serveur de test ne doit PAS mettre en cache.** `python3 -m
   http.server` n'envoie aucun en-tête de cache, Chrome applique donc son
   cache heuristique et sert un `atelier.css` périmé — on croit alors à des
   bugs de contraste qui n'existent pas, et on « corrige » dans le vide.
   Lancer un serveur qui pose `Cache-Control: no-store`.
2. **La pane ne capture pas une page très haute.** Liseuse chargée, le
   document fait 70 000 px : toute capture après défilement revient NOIRE ou
   périmée, et les `getComputedStyle` d'éléments injectés tôt peuvent être
   figés (un `cloneNode` inséré à côté donne, lui, la bonne valeur — c'est
   le test qui départage un vrai bug d'un artefact). Vérifier au DOM, et
   pour une capture, masquer temporairement le héros et les onglets pour
   remonter la liseuse en haut de page.

**Auditer le contraste plutôt que regarder.** Une sonde qui parcourt les
éléments visibles, compare la couleur du texte au premier fond opaque
au-dessus et signale tout ratio < 3,2:1, passée sur les neuf panneaux de
chaque page et sur les trois thèmes de liseuse, a trouvé tout ce que l'œil
avait laissé passer. Elle ne voit en revanche PAS un îlot clair dans une page
sombre (texte foncé sur crème = fort contraste) : le bandeau de chapitre
`.rdr-header` n'a été repéré qu'à l'œil.


## La page « Mon carnet » (mission `carnet-page`, refondue `carnet-veritable` août 2026)

`oeuvres/carnet.html` — **le pendant PRIVÉ de la Place publique** : là-bas
les notes partagées, ici les vôtres. Entrée de sidebar juste sous « Place
publique » (`data-act="carnet"` dans shell.js, marquage `.on` sur sa
page). La carte « Votre carnet » du tableau de bord y renvoie.

**Refonte « le carnet ouvert » (arbitrage du propriétaire, août 2026)** :
la page n'est plus une liste sombre mais **un vrai carnet posé sur le
bureau de la pièce sombre**. Papier crème continu (dégradé en
`background-image` — voir le piège de sonde plus bas), palette d'encre de
la feuille volante de la bibliothèque, reliure cousue à gauche, signet
rouge, page de titre à la grammaire de la feuille volante (rubrique entre
filets, fleuron SVG, envoi **en toutes lettres** via `numFr`, sommaire
d'une ligne par cahier), un **cahier par œuvre** avec onglet de tranche
(décoratif, `aria-hidden` — c'est le sommaire qui navigue ; le compte du
cahier suit le TITRE en `flex-start`, la droite appartient à l'onglet).
Les citations sont imprimées en Spectral sous un **vrai trait de
surligneur** (`mark` teinté à la couleur de l'annotation), **vos notes
sont manuscrites en Caveat**, la date vit dans la marge. Tout est
DOM + CSS — pas de WebGL, le contenu est du texte vivant.

**CHANGEMENT DE DOCTRINE (explicitement arbitré)** : l'ancienne règle
« aucune donnée n'y naît » est abrogée. Depuis le carnet on peut :
**modifier** la note et la couleur d'un passage (édition en place :
textarea Caveat sur réglure, échantillons de couleur, Échap annule,
Cmd/Ctrl+Entrée enregistre), **supprimer** (confirmation INLINE, jamais
de modale), et **écrire des pages libres** sans citation (cahier
« Feuilles libres » ; une page libre vidée à l'enregistrement est
supprimée). On ne crée toujours pas de SURLIGNAGE ici — ça, c'est en
lisant.

- **Le module possède toujours le contrat de stockage.**
  `SHELL.annotations.update(id, {note, color})`, `.remove(id)` et
  `.addFree(body)` ont été ajoutés pour cette page, à côté d'`allNotes()`
  et `statsFor()` ; ils cherchent dans TOUT le store (le carnet n'a ni
  curWork ni curSection) et rafraîchissent la liseuse si le passage
  touché est affiché ailleurs. La page ne parse jamais le localStorage.
- **Une page libre = une annotation `work='carnet'`, `section 0`,
  `quote` vide.** `locate()` sort tôt sur une quote vide, donc aucune
  liseuse ne tentera jamais de la surligner ; elle voyage par la même
  table `annotations` (syncUpsert), et le carnet ajoute `'carnet'` à la
  liste des works de son `pullAll`.
- **Praticité** : recherche plein texte (citations + notes), filtres par
  couleur (une page libre, sans surligneur, tombe dès qu'un filtre
  couleur est actif), « Avec note », deux vues **Par œuvre / Par date**
  (le journal, à plat, plus récent d'abord, œuvre·section en marge),
  **export Markdown lisible** + JSON (`exportAll`), et une feuille
  `@media print` (le carnet s'imprime sans la coquille).
- La barre d'outils est SOMBRE (c'est le bureau, pas le carnet), sticky
  sous la topbar (`top:52px`) ; **statique sous 680 px** — repliée sur
  trois rangées elle mangeait un sixième de l'écran.
- Changements d'état annoncés via `SHELL.announce` (résultats de
  recherche débouncés, enregistrement, suppression).
- **L'annotation retient `label`**, le libellé lisible de sa section.
  Les annotations antérieures n'en ont pas : repli « Section N ».
- Chaque passage ramène au texte par le **contrat de deep-link** maison,
  variante explicite : `#s=<section>&q=<citation>&b=&a=`.
- Connecté, `pullAll` rapatrie d'abord ce qui a été écrit ailleurs ;
  déconnecté, la page de titre porte la ligne « Votre carnet vit sur cet
  appareil » avec le bouton de connexion.

**Pièges de cette page** :
1. Les `path` de `bibliotheque.json` sont relatifs à la RACINE alors que
   la page vit DANS `oeuvres/` — sans `/` de tête, le lien résout en
   `oeuvres/oeuvres/…`. Normaliser à l'entrée (déjà vécu sur Place
   publique).
2. **La sonde de contraste ment sur le carnet** : le papier est un
   `background-image` (dégradé), donc `backgroundColor` est transparent
   et une sonde générique compare l'encre au brun-nuit de la pièce —
   tout semble en échec. Donner à la sonde le papier réel, au PIRE du
   dégradé (`#e2d2ad`) : tout passe alors ≥ 5:1.
3. Les textes fonctionnels restent ≥ 11 px (constats detect.mjs
   corrigés) ; seul l'onglet de tranche, décoratif et `aria-hidden`,
   descend en dessous.

L'alias hérité `'capital'` → `'capital-1'` est redit ici (comme dans
place-publique) plutôt que de coupler la page à `SHELL.forum`.

### L'entrée du carnet (mission `intro-vers-carnet`, septembre 2026)

**La scène cinématique du site vit désormais ICI**, et nulle part ailleurs :
`oeuvres/carnet-intro.js` + le bloc CSS `html.cn-anim` en fin du `<style>`
de `carnet.html`. Arbitrage du propriétaire : l'accueil s'ouvre directement,
la cérémonie ne joue plus qu'à l'entrée du carnet.

Le décor n'a pas changé de sens en changeant de page — c'est le bureau à la
bougie de la bibliothèque — mais deux choses ont bougé :
- **le volume qu'on ouvre est VOTRE carnet** : `coverTop()` dessine une
  toile sombre, une étiquette de cahier collée (« Lire Marx / *Mon carnet* /
  passages & notes ») et un signet rouge qui dépasse, au lieu de la
  couverture rouge et or du *Capital* ;
- **l'affiche « Prolétaires de tous les pays » a disparu** : elle
  transportait ~30 Ko de base64 pour une page qu'on rouvre dix fois par
  jour, et elle ne disait rien du carnet. À sa place, une page manuscrite
  posée à plat sur le bureau — même papier, même écriture que celle qu'on
  va ouvrir. `silTex()` (la silhouette de Marx) était déjà du code mort
  dans l'accueil : supprimée aussi.

**Elle ne joue QU'UNE FOIS PAR SESSION** (`sessionStorage`,
`lm-carnet-ouvert`). Le carnet est une page de travail : une cérémonie à
chaque ouverture serait une taxe, pas un accueil — c'est exactement
l'arbitrage déjà rendu pour les ateliers (mission `bureau-decriture`
abandonnée). Sautée aussi par un **lien profond** (`#note=`, `#s=` — on
vient chercher un passage précis, et le drapeau de session n'est alors PAS
consommé), sous `prefers-reduced-motion`, avec `?skip-anim`, et sous
768 px.

**La décision se prend dans le `<head>`, pas dans le module.** Elle doit
être connue avant le premier rendu, sinon le carnet apparaît puis
disparaît sous la scène. Le head pose `html.cn-anim` ; le CSS et le module
ne font que la lire, et le module la retire s'il ne peut pas jouer (pas de
THREE, pas de WebGL, fenêtre étroite) — `forfeit()` retire alors les trois
éléments du document et pose `cn-open`. **La largeur, elle, ne se teste ni
ici ni là à `innerWidth`** : media query des deux côtés, même seuil, ils
bougent ensemble (voir le piège documenté sur l'accueil).

Ce qu'il ne faut pas casser :
- **`releaseIntro()` EFFACE le transform inline de `<main>`** (et n'écrit
  plus rien après). Un transform sur un ancêtre fait d'un `position:fixed`
  descendant un `position:absolute` : les modales du shell s'y caleraient.
  Vérifié après coup — `#acctModal` est enfant de `<body>` et reste centré.
- **Le verrou est un ÉPINGLAGE PAR IMAGE** (`window.scrollTo(0,0)` tant que
  `introLocked`), jamais un `overflow:hidden` : si la boucle mourait, un
  verrou CSS ne se rouvrirait plus et le carnet resterait bloqué — pire que
  le bug qu'on évite. Même raison pour le filet des **8 s** dans `frame()`.
- **On rend la main quand la page a FINI D'APPARAÎTRE (`sv >= 1`), pas
  quand `p` touche 1** : `p += (targetP-p)*0.035` converge de façon
  asymptotique, et libérer sur `p>0.995` laisserait une seconde pleine de
  défilement mort. Ne pas remonter ce seuil.
- **Le clavier ouvre aussi** (`keydown` : Tab, Entrée, Espace, Échap,
  Flèche bas, Page suivante, Fin). L'intro d'origine n'écoutait que la
  molette et le clic — sur l'accueil c'était déjà un défaut, sur une page
  utilitaire ce serait un piège : quelqu'un qui ne se sert pas de la souris
  resterait devant la scène sans moyen d'atteindre son carnet.
- **La scène est DÉMONTÉE à la fin** (`teardown()` : dispose du renderer,
  des géométries, des matériaux et des textures, puis retrait du canvas, de
  la couche de titre et du voile). On ne laisse pas tourner un contexte
  WebGL derrière le papier d'une page de travail.

**Pour la tester, la sonde est obligatoire**, et le piège est plus retors
qu'ailleurs : dans la pane pilotée le document est souvent `hidden`, donc
`innerWidth`, `clientWidth` ET les media queries valent 0/false — l'intro
ne s'arme jamais et on croit à un bug. Vérifier `document.hidden` avant de
conclure ; le démarrage automatique se valide dans un vrai navigateur, la
chorégraphie s'avance en pas-à-pas avec une sonde
`{enter, frame, getP, tgt}` — **retirée avant le commit**.

## L'atelier — LE TEXTE AU CENTRE (mission `atelier-texte-au-centre`, sept. 2026)

**Refonte totale de l'atelier, sur arbitrage du propriétaire** (« quand on
ouvre un livre, on se perd — trop de texte, trop de sections »). Diagnostic
mesuré avant de toucher au code, et il est chiffré :

- **la même navigation deux fois dans le même écran** — les huit onglets de
  `#worktabs` et les huit entrées `sb-work` de la sidebar étaient
  identiques, mot pour mot ;
- **5 117 mots** répartis sur huit panneaux, dont **2 127 dans « Modèles »**
  seul ; trois niveaux de navigation empilés (onglets → 9 stations en
  pilules → réglages) ;
- **le texte était un onglet sur huit**, du même poids visuel que
  « Chronologie », dans un site qui s'appelle *Lire Marx* ;
- on arrivait sur « Pour entrer » — trois cartes d'accroche — **à chaque
  visite**, y compris la dixième.

Le défaut de fond : l'atelier était rangé **par type d'objet que le site
avait fabriqué** (une frise, des modèles, des explorations), pas par ce que
le lecteur fait. Huit portes égales, c'est zéro porte. Et l'appareil
critique vivait **loin du passage qu'il éclaire** : comprendre le chapitre X
obligeait à quitter le chapitre X.

**Trois options ont été soumises** (le texte au centre / trois portes / un
seuil qui aiguille) ; le propriétaire a tranché pour **le texte au centre**.

### La forme

Deux destinations, et le texte est la première : `TABS = [lire, dossier]`.

```
┌──────────┬────────────────────────┬───────────────┐
│ SOMMAIRE │  LE TEXTE              │ DANS CE CHAP. │
│ 33 chap. │  (la liseuse)          │ l'appareil    │
│ + progr. │                        │ du chapitre   │
└──────────┴────────────────────────┴───────────────┘
```

- **`.atl3`** — la coquille à trois colonnes, dans `atelier.css` (donc
  disponible pour les Manuscrits sans un octet de plus). Les deux colonnes
  latérales sont **collantes** et défilent chacune pour son compte.
- **Le sommaire** (`renderTocRail`) a remplacé l'onglet « Parcourir » et sa
  grille de cartes riches. `#nav`, `renderAtlList` et l'ancien
  `applyAtlFilter` n'existent plus.
- **`#chapSelect` et `#loadBtn` restent dans le document, masqués**
  (`.atl3-shadow`). Ils portent l'ÉTAT que toute la liseuse lit déjà
  (`sel.value`, `sel.selectedIndex`) et que le contrat de deep-link pilote
  (`lb.click()`). **Le sélecteur est le modèle, le sommaire est sa vue** —
  les vider aurait voulu dire réécrire la liseuse.
- **Le Dossier est un CONTENEUR, pas un panneau** : `#dossier` regroupe les
  anciens onglets (Cheminement, Chronologie, Modèles, Explorations,
  Ressources), qui restent **tous `class="panel active"` en
  permanence** ; c'est le conteneur qui s'affiche ou non, avec une
  navigation d'ancres (`#dossierNav`).
- ~~**Le seuil** — les trois idées à la première visite~~ **SUPPRIMÉ** en
  sept. 2026 (mission `atelier-premier-ecran`, voir plus bas) : les trois
  idées n'ont plus aucun emplacement, sur aucune des deux pages.
- Le bandeau de reprise (`.resume-band`, `renderResumeBand`) est **supprimé** :
  la page ouvre elle-même le chapitre où l'on s'était arrêté, le bandeau
  n'aurait fait que le redire.

### La marge — le point de toute la refonte

`renderMarge()` compose « Dans ce chapitre » : le résumé **En clair**,
**l'instrument** du laboratoire, **la marche** du cheminement, **les dates**
que le chapitre raconte, **une exploration**, **vos passages**.

**La matière existait déjà et n'était pas lue** : `META[rn].labo`,
`META[rn].d` et `CHRONO[].chap` portaient le renvoi depuis toujours, en
**texte décoratif**. Les indexer, c'est ce qui fait passer de « huit
départements » à « un livre avec des marges ».

**`romansOf()` compare des JETONS, jamais des sous-chaînes.** « X » est
contenu dans « XXVII » : un `indexOf` sur la chaîne aurait accroché au
chapitre X la moitié de la section VIII. La découpe se fait sur
`/[^IVXLC]+/` — les lettres de « chap. » sont minuscules, elles ne
polluent pas la classe.

### Le tiroir — l'appareil vient au texte

`openDrawer(kind,target)` **DÉPLACE le nœud existant** (`#s-jour`,
`#x-coop`, la `.walk-step`) dans `#atlDrawerBody` et le remet exactement à
sa place à la fermeture (`insertBefore(node, drawerNext)`). **Rien n'est
cloné** : tout le JS du laboratoire adresse ses contrôles par
`getElementById`, un clone en aurait fait des doublons muets. Même motif
que le chariot de l'accueil. Vérifié à la mesure : curseur déplacé dans le
tiroir → journée 16 h, nécessaire 6,0 h, surtravail 10,0 h.

Le nœud emprunté sort de la portée de ses propres scrubs (atelier-motion
mesure une position dans le Dossier, qui est masqué) : le CSS le force à
`opacity:1;transform:none` dans le tiroir.

### Trois défauts corrigés après la première passe

Signalés par le propriétaire (« c'est un peu bugué »), tous trois réels :

1. **Le sommaire touchait la BARRE LATÉRALE**, texte contre texte (mesuré :
   écart de 0 px), et la marge collait au bord de la fenêtre. Cause :
   `.atl3{margin:0 -22px}` — la marge négative reprenait les 22 px de
   respiration du `.wrap`, or à gauche ces 22 px sont **tout ce qui sépare
   la colonne de la sidebar**, qui est en `position:fixed` juste là. Marges
   négatives supprimées ; la colonne de lecture y gagne même 40 px.
2. **On cliquait un chapitre et le texte n'y allait pas.** Le bandeau, la
   marge et le sommaire annonçaient « chapitre III » pendant que la colonne
   affichait encore le chapitre I. `scrollToAnchor` défilait en `smooth`
   sur quarante mille pixels — ce qui n'arrive jamais, et **ne progresse
   pas du tout dans un onglet piloté**, si bien que le test passait sans
   rien prouver. Saut instantané, décalé de la coquille collante (104 px).
3. **L'appareil suivait un CLIC, pas la lecture.** La liseuse charge une
   section entière (jusqu'à 115 000 px) : on descendait jusqu'au chapitre
   XI pendant que la marge et le sommaire disaient toujours VII. C'était le
   démenti le plus net de toute la refonte. `followReading()` relève le
   dernier titre de chapitre passé sous la ligne de lecture (220 px) et
   met à jour la marque du sommaire, la marge, le bandeau et
   `SHELL.resume` — **sans re-rendre le sommaire**, sinon le filtre en
   cours de frappe et la position de la colonne seraient perdus à chaque
   chapitre traversé.

**On n'a PAS découpé la section pour n'afficher que le chapitre**, bien que
ce fût tentant : les annotations sont ancrées par citation DANS la section
et `locate()` les cherche dans le conteneur — un découpage ferait
silencieusement disparaître tout surlignage posé dans un autre chapitre de
la même section.

**Le déclencheur du suivi est un `IntersectionObserver`** sur les titres de
chapitre, doublé d'un écouteur de défilement. L'IO se déclenche exactement
quand la réponse change, et il est indifférent à la manière dont on a
défilé (molette, clavier, ancre, `scrollTo`). L'appariement titre ↔ chapitre
se fait par **titre** et non par chiffre romain : Wikisource colle le
numéro au titre (« CHAPITRE VIIPRODUCTION DE VALEURS… ») et écrit
« CHAPITRE PREMIER » pour le premier.

**PIÈGE D'OUTILLAGE MAJEUR, à relire avant de conclure quoi que ce soit sur
une animation ou un suivi de défilement** : quand la pane est **masquée**
(`document.hidden === true`), le navigateur ne délivre **NI les événements
`scroll`** (ni sur `window`, ni sur `document`, ni en capture), **NI les
rappels d'`IntersectionObserver`** (pas même le rappel initial, que la spec
garantit pourtant), **ni le `requestAnimationFrame`**. Trois mécanismes
parfaitement corrects semblent donc morts d'affilée. Vérifier
`document.hidden` AVANT de « corriger » un suivi qui ne suit pas ; la
computation elle-même se teste en appelant la fonction à la main.

### La marge remise dans le bon ordre (retours du propriétaire, 2e passe)

Trois demandes, sur la page « Lire le texte » :

1. **« Suivre ma progression » était un lien souligné** dans un site qui
   n'écrit ses actions qu'en pilules. Il porte `.btn` (la forme committée)
   et ne règle plus localement que sa taille.
2. **Lecture plein écran** (`body.at-plein`) : la coquille entière —
   sidebar, topbar, en-tête, onglets, les deux colonnes — rend l'espace au
   texte. Le mode CSS est la **source de vérité** ; on demande en plus le
   plein écran du navigateur quand il est disponible et l'on se
   resynchronise sur `fullscreenchange` (sortie par F11 ou Échap natif),
   mais si la demande échoue — elle est refusable — le mode reste valable.
   La liseuse **garde sa mesure de 760 px** : le plein écran sert à retirer
   la coquille, pas à allonger la ligne. Les pastilles flottantes de notes
   sont **rallumées** dans ce mode, la marge n'étant plus là pour les
   remplacer. Échap : le tiroir d'abord (couche du dessus), le plein écran
   ensuite.
3. **« Vos passages » est passé EN TÊTE de la marge**, en carte d'emphase
   (le dégradé chaud + filet or du socle, la seule de la colonne). Il
   fermait la marge sous cinq blocs, donc hors écran dès que le chapitre
   avait de la matière — sur l'outil principal de la page. Il **montre**
   désormais les passages (barre à la couleur du surlignage, citation en
   Spectral, note en Caveat) au lieu d'en annoncer le nombre, et un clic
   ramène au passage.

**Le bouton de plein écran est RECONSTRUIT à chaque montage de la liseuse,
jamais déplacé.** Premier réflexe : déménager un nœud unique dans
`.rd-row`, la seule barre collante de la colonne — il y disparaissait au
chapitre suivant, `showSelection` réécrivant tout `#readerOut` en
`innerHTML`. Et `installFullBtn()` doit être appelé **après**
`Reading.mount`, qui construit la barre : appelé plus haut, il ne trouvait
pas `.rd-row` et le bouton restait au-dessus du texte, d'où il défilait
hors de l'écran dès qu'on lisait.

**Le saut vers un passage est instantané** (`jumpToQuote`, petit outil
dupliqué). `SHELL.annotations.flashAnchor` fait son propre `scrollIntoView`
en `smooth` : parfait dans le panneau de notes, inutilisable ici — dans une
section de cent mille pixels, un défilement doux met une éternité. On se
pose d'abord, flashAnchor ne fait plus que clignoter.

**La marge se recompose dès qu'on surligne** : `SHELL.annotations` n'expose
aucun rappel de changement, on observe donc le DOM (`mark.anno` dans
`#readerOut`) et l'on compare le COMPTE — la liseuse produit des dizaines
de mutations au montage, réagir à chacune serait absurde.

**PIÈGE D'OUTILLAGE, à ajouter à la liste** : quand la pane est masquée,
les **transitions CSS sont GELÉES**. `shell.css` pose
`.wrap{transition:margin-left .2s}` ; en plein écran, `margin-left`
restait donc bloqué à 208 px et l'on croyait la règle non appliquée — elle
l'était, la valeur était figée en cours de transition. Neutraliser la
transition (`style.transition='none'`) pour mesurer, et **ne pas
« corriger » une cascade qui fonctionne**.

### Les finitions de la barre et de la marge (3e passe)

- **La barre de lecture se bloque sous la barre d'onglets**
  (`.atl3-mid .rd-toolbar{top:var(--atl-top)}`). reader-tools la colle à
  44 px — la hauteur de la seule topbar, ce qui était juste avant que
  l'atelier n'ajoute sa propre barre collante. Les onglets occupent 44→88
  et passent devant (z-index 62 contre 58) : **le haut des boutons de la
  liseuse disparaissait dessous**, mesuré à six pixels près.
- **Le bouton de plein écran est épinglé à GAUCHE, hors de la rangée qui
  défile** (`.atl3-toolhead`). Trois essais avant d'y arriver : à la fin de
  `.rd-row` il tombait hors champ (la rangée est en `nowrap` avec
  défilement horizontal) ; en tête DE la rangée il poussait quatre outils
  dehors à sa place. Il vit donc À CÔTÉ de la rangée, qui garde sa largeur.
- **La barre de lecture se replie sur deux rangées dans la colonne**
  (`.atl3-mid .rd-row{flex-wrap:wrap}`). reader-tools la tient sur une
  seule — décision prise pour une liseuse pleine largeur. Dans une colonne
  de cinq cents pixels, la même règle cachait **quatre outils sur sept**
  derrière un défilement que rien n'annonce. Deux rangées valent mieux.
  Le libellé est passé à « Plein écran » et le rembourrage de `.reader` a
  été réduit dans la colonne : sans ces deux gains, on tombait à TROIS
  rangées et 146 px de coquille collante — ce que reader-tools voulait
  précisément éviter.
- **La marge descend jusqu'en bas** (`height`, pas seulement `max-height` :
  sur un chapitre à la marge courte, la colonne s'arrêtait au milieu de
  l'écran, filet compris, et l'on croyait la page finie là) **et elle dit
  qu'elle défile** — voile dégradé + chevron, qui s'effacent une fois le
  fond atteint, plus une barre de défilement colorée. Le voile est en
  `position:sticky` et **non un `::after`** : un pseudo-élément du
  conteneur défilerait avec le contenu et se retrouverait au milieu du
  texte.
- **Les deux destinations sont un sélecteur segmenté**, plus un onglet
  souligné : à deux entrées, le filet de 2 px laissait deux mots nus dans
  le vide. L'actif prend la surface éclairée du socle. La barre garde ses
  **44 px** (règle déjà posée : une hauteur variable fait sauter la page
  d'un onglet à l'autre).

**PIÈGE DE CASCADE, revécu** : ces règles d'onglet ont dû être écrites dans
le `<style>` de la page, PAS dans atelier.css. `nav.tabs.worktabs .tab` y
existait déjà avec la même spécificité (0,3,1) que
`body.at-atelier .worktabs .tab` — et le `<style>` de la page passe après la
feuille commune. Le socle ne pouvait pas les corriger de l'extérieur. On
corrige à la source, jamais en surenchérissant.

### Le mouvement de la vue de lecture (passe DA + mouvement)

Ajouté dans `atelier-motion.js` (`threeCols()`), donc sous les gardes du
module : rien ne s'arme sous `prefers-reduced-motion` ni en dessous de
768 px, et le défaut CSS est l'état posé.

**LA RÈGLE QUI COMMANDE TOUT : la colonne de TEXTE ne bouge jamais.** Ni à
l'entrée, ni au défilement. Le lecteur vient lire ; une ligne qui glisse
sous l'œil est une gêne, pas un agrément. Le mouvement vit dans les deux
colonnes latérales et aux MOMENTS DE TRANSITION — l'arrivée, l'ouverture
d'un chapitre — jamais en continu sous le regard. On ne masque jamais le
texte en attendant une animation.

Trois gestes, et trois seulement :
- les deux colonnes latérales se posent à l'arrivée (`at3ColG`/`at3ColD`) ;
- la marge se recompose à chaque chapitre, blocs échelonnés (`at3Bloc`,
  moins de 300 ms en tout — ce geste se rejoue à chaque chapitre traversé,
  une entrée spectaculaire deviendrait une taxe) ;
- le bandeau de chapitre s'allume, la lueur montant du bas (`at3Alight` +
  `at3Halo`) — le seul geste qui touche la colonne de texte, sur le TITRE,
  avant qu'on lise.

**ANIMATION et non transition, accrochée à `js-at3` SEULE.** Une transition
suppose qu'une seconde classe arrive derrière pour la déclencher ; si elle
n'arrive pas, la colonne reste à zéro d'opacité — invisible pour de bon.
Poser la classe doit ÊTRE le déclenchement, sans entre-deux.

**`setProperty` veut une CHAÎNE.** `el.style.setProperty('--i', 3)` est
ignoré en silence : tout l'échelonnement retombait à zéro. Le module
écrivait déjà `.toFixed(3)` partout ailleurs — c'est la raison.

**Geste essayé puis RETIRÉ : l'inscription ligne à ligne du sommaire.**
`renderTocRail()` rebâtit la liste à la fin du chargement du texte, environ
une seconde après l'entrée : la cascade en cours était détruite en plein
vol et rejouée à plat sur les nouvelles lignes. Un geste qui se contredit
lui-même vaut moins que pas de geste — l'entrée de la colonne le dit déjà,
et elle, rien ne la reconstruit. Ne pas la reproposer sans régler d'abord
le rebâtissage.

**Alignement sur l'accueil** (demande explicite) : micro-libellés aux
valeurs exactes de `.hs-sec-label` (`.72rem` / **600** / `.11em`), cartes au
rayon **16** avec survol vers `--gold`, ombre longue et basse et la courbe
`cubic-bezier(.16,1,.3,1)` de `.hs-w-card`, titre de marge en Fraunces
**900** `-.02em`. La carte « Vos passages » prend le halo radial or de la
maison — le site s'éclaire à la bougie, ses surfaces d'emphase portent
cette lumière.

**Un constat `low-contrast` du détecteur est un FAUX POSITIF** :
« #ffffff on #beb6a5 » correspond à `.subtab:hover` — `--ink` (#f3e9d4) lu
comme blanc, et `--hover` (crème à 5 %) composité sur un fond clair supposé
au lieu du brun-nuit réel. La sonde sur le rendu donne 0 échec. Ne pas
« corriger » ce contraste : on casserait un survol correct.

### Pièges rencontrés — tous vécus, aucun théorique

1. **`atelier-motion.js` observait la CLASSE des panneaux.** Les six
   panneaux du Dossier ne changent plus jamais de classe : sans correctif,
   leurs titres n'auraient **jamais** été encrés (mesurés masqués, ils
   restaient invisibles) et leurs scrubs seraient restés figés.
   `watchPanels()` observe désormais **aussi** l'attribut `hidden` de
   `.atl-dossier` et `.atl3`. Toujours le DOM, jamais le code d'onglets de
   la page — qui n'est pas le même d'une œuvre à l'autre.
2. **`align-items:start` ne veut pas dire la même chose en grille et en
   flex colonne.** Écrit pour la grille (il y aligne les colonnes en haut),
   il donne en flex colonne à chaque enfant la largeur de son **contenu** :
   la colonne de texte passait à 729 px dans un viewport de 375 et toute la
   page débordait horizontalement. `align-items:stretch` + `min-width:0`
   sous 900 px.
3. **Le rappel de fin de page lisait `.panel.active`** pour retrouver
   l'onglet courant. Comme `#lire` est toujours actif et précède `#dossier`
   dans le document, il retombait TOUJOURS sur « lire » : il réécrivait le
   hash à `#lire` et marquait la mauvaise entrée de sidebar après un
   deep-link `#labo`. La destination courante est **`curTab`**, et elle
   seule.
4. **Les cartes du seuil mènent DANS le livre** — elles doivent donc le
   refermer. Sans quoi `goLire` chargeait le texte derrière un écran encore
   masqué. `activateTab` appelle `dismissSeuil()`, **gardé par
   `!hidden`** : au boot, activateTab tourne bien avant le `const SEUIL_KEY`
   (zone morte temporelle), mais le seuil y est encore masqué.
5. **Un deep-link saute en `instant`, pas en `smooth`** : on vient chercher
   un endroit précis, et le `window.scrollTo(0,0)` de fin de page gagnerait
   la course contre un défilement animé.
6. *(Supersédé sous 1240 px par `marge-mobile` : la marge n'y est plus
   posée au-dessus du texte mais s'ouvre en feuille depuis la barre.)*
   **La marge, passée sous le texte, atterrissait à deux cent mille pixels
   du lecteur** — une section entière de Wikisource plus bas, c'est-à-dire
   nulle part. Sous 1240 px elle passe **au-dessus** du texte, repliée sur
   une ligne ; sous 900 px le sommaire se replie de même (déployé, il posait
   380 px de liste avant le texte, l'inverse exact du but).
7. **Les deux pastilles flottantes** (« Mes notes », « Notes partagées »)
   se posent en bas à droite du viewport, donc par-dessus le pied de la
   marge. Les déplacer les mettait **par-dessus le texte** — pire échange.
   Elles sont masquées tant que la marge est une colonne, et la marge
   porte deux boutons qui déclenchent les vraies pastilles (le shell les
   possède, la marge ne fait que les cliquer).

5. **`.j-carte p` bat `.j-carte-n`, et le numéro n'a jamais pris l'encre.**
   Le numéro de chapitre est un `<p>` : `.j-carte p` vaut **(0,1,1)** contre
   **(0,1,0)** pour `.j-carte-n`, si bien que la couleur du numéro était
   écrasée par celle du corps et restait en `--muted` même une fois le
   feuillet posé. Trouvé à la mesure (`getComputedStyle` rendait un `rgb()`
   plat là où un `color-mix` aurait rendu `color(srgb …)`), pas à l'œil.
   Les deux règles sont écrites en `.j-carte .j-carte-n`. **Toute règle qui
   vise une classe sur un élément que le conteneur stylise déjà par son nom
   de balise doit gagner en spécificité.**
6. **UNE EXTINCTION NE SE DIT JAMAIS PAR L'OPACITÉ.** Premier jet : la
   lettre de station à `opacity:.42` et le numéro de carte à `.28` quand le
   fil ne les a pas atteints. Mesuré : **2,5:1** et **2:1** sur le fond.
   C'est très exactement le piège de la pastille du cheminement, déjà
   documenté et rejoué ici. Les deux s'éteignent désormais par la COULEUR,
   en `color-mix` de `--muted` (8,1:1) vers `--gold` (9,0:1) : les deux
   extrémités passent. Seule la lueur de passage joue en transparence, et
   c'est une ombre, pas du texte.
7. **Une dernière section ne peut pas se chronométrer sur son haut** — la
   règle était déjà écrite pour la bougie de l'accueil, et je l'ai quand
   même rejouée. Rien ne défile au-delà de la bande finale, donc son bas ne
   remonte jamais au-dessus du pli : une course calée sur une fraction de la
   hauteur d'écran ne se termine jamais (mesuré : `--lum` plafonnait à 0,73
   en bas de page). **La course d'une dernière bande est SA PROPRE
   HAUTEUR** : quand on touche le bas du document, son bas est le bas de
   l'écran et le geste vaut exactement 1.
8. **Le script de tête décide au PARSE, et une page légère parse trop
   tôt.** `no-anim` / `no-motion` n'étaient jamais posés à 375 px sur cette
   page — alors que l'accueil, plus lourd, les posait correctement dans les
   mêmes conditions. Ce n'était donc pas un artefact de la pane : la tête de
   cette page est analysée avant que la taille du viewport ne soit établie.
   Le script de tête reste nécessaire (il faut décider AVANT le premier
   rendu), mais le module lui donne désormais un **filet** : il redit ce que
   la media query dit une fois la page chargée. Le contrôle qui a tranché :
   charger l'accueil dans le même onglet, à la même taille, et comparer.

### Vérifié

Contraste (sonde maison : 0 échec sur la coquille et le tiroir) **et**
détecteur statique (`detect.mjs` : 53 constats, **0 erreur**, tous de la
famille des choix de DA déjà documentés) — les deux, comme la règle du
projet l'impose. Les micro-libellés sont à **`.72rem`** et non `.66`/`.68` :
le plancher du projet pour un texte fonctionnel est 11 px. Testé à 1440,
1100, 900 et 375 px sans débordement horizontal ; deep-link `#s=&q=`,
`#labo`, `#chrono` ; seuil première visite ; tiroir sur les trois espèces
de nœud, avec retour à la place d'origine ; clavier (sommaire en `<button>`,
Échap ferme le tiroir, focus rendu au déclencheur).

**Rappel de méthode** : dans l'onglet piloté, `behavior:'smooth'` **ne
progresse pas du tout** — mesuré ici encore (41,5 → 42 px en 1,2 s, quand
l'`instant` va à 600). Un « ça ne défile pas » n'est pas un bug tant qu'on
ne l'a pas revérifié en `instant`.

### Porté aux Manuscrits (sept. 2026)

Fait : voir « Les Manuscrits prennent la même forme » plus bas. Les deux
ateliers ont désormais exactement la même présentation.

## L'atelier s'ouvre sur le livre (mission `atelier-premier-ecran`, sept. 2026)

Demande du propriétaire, après un test avec un novice : « énormément de
boutons, on ne comprend pas que c'est le livre qui s'ouvre, ni que le dossier
est un appui pour approfondir ». Diagnostic mesuré avant de toucher au code,
et il donnait raison au testeur :

| à 1280 × 800, chapitre I chargé | avant | après |
|---|---|---|
| le livre visible à la première visite | **non** (seuil) | oui |
| barre de lecture | 8 boutons, **4 rangées**, 182 px | 5 boutons, **1 rangée**, 68 px |
| coquille collante (topbar + onglets + barre) | **270 px** | 164 px |
| « Lire le texte / Le dossier » dans l'écran | **2 fois** | 1 fois |
| « Sommaire », « En clair », « Glossaire » en doublon | 3 | 0 |

### Ce qui a été fait

- **LE SEUIL DE PREMIÈRE VISITE EST SUPPRIMÉ** — sur les deux ateliers.
  `#atlSeuil`, les trois cartes `.cap-idea-card`, `SEUIL_KEY`, `showSeuil` /
  `dismissSeuil`, la classe `body.atl-seuil-on`, le révélateur
  `developIdeas` d'atelier-motion.js, tout le CSS des cartes : parti. Il
  masquait la coquille entière (`#atl3.hidden = true`) et remplaçait le livre
  par trois cartes d'accroche — c'est exactement ce que le testeur n'a pas
  compris. **Arbitrage explicite du propriétaire : « le seuil avec les cartes
  n'a plus de place à avoir sur le site ».** Ne pas réintroduire d'écran
  d'entrée, de cartes d'accroche ni de tour guidé devant le texte. Les
  données NN/g vont dans le même sens (tutoriels : succès et temps
  identiques, difficulté perçue plus grande). Les « trois idées » n'ont plus
  aucun emplacement, et c'est voulu.
- **Sans reprise, les Manuscrits ouvrent le Premier manuscrit** (partie 2),
  pas la note du traducteur : c'est le livre qu'on vient lire ; la note reste
  au sommaire. (Le seuil faisait déjà ce choix par « Entrer dans le texte ».)
- **« Le dossier · pour approfondir »** : la glose est DANS le libellé de
  l'onglet (`TABS[].glose`, rendu par `buildTabs` sur les deux pages, style
  `.tab-glose`), masquée sous 600 px. COGA 4.2.5 : chaque contrôle dit ce
  qu'il fait. « Le dossier » seul ne disait ni ce qu'il contient ni qu'il est
  facultatif.
- **Plus d'onglets d'œuvre dans la sidebar** : `installShell` n'envoie plus
  `tabs`, le bloc `sb-work` n'est donc plus construit. « Lire le texte / Le
  dossier » y était répété mot pour mot sous la barre des destinations, dans
  le même écran. `SHELL.setWorkTab` reste dans shell.js et ne fait plus rien
  ici — inoffensif.
- **La barre de lecture tient sur UNE rangée dans la colonne** : « Sommaire »
  ne s'affiche qu'en dessous de 900 px (au-dessus, la colonne de gauche EST
  le sommaire) ; « En clair » qu'en dessous de 1241 px (au-dessus, la marge
  le porte) ; le surlignage des termes n'est plus un bouton « Glossaire » —
  qui portait le même nom que l'entrée de sidebar menant à l'abécédaire —
  mais un segment **« Mots du glossaire »** dans « Aa Réglages », à côté du
  mode focus. Et la barre se resserre dans `.atl3-mid` (marges 18 px au lieu
  de 54, boutons à .8rem) : sans ce resserrement, quatre outils et le bouton
  de mode se repliaient encore. **Sous ~1250 px elle repasse sur deux
  rangées, et c'est le repli voulu**, pas un bug.
- **Dans la marge, « En clair » passe DEVANT « Vos passages » quand il n'y a
  pas de passage.** L'arbitrage de `atelier-texte-au-centre` (la carte
  d'emphase en tête) tient toujours dès qu'il y a un passage. Sans passage,
  la carte n'était qu'une consigne sur un outil pas encore utilisé, posée en
  pleine lumière comme première chose à lire : le résumé passe devant (COGA
  4.4.8, le résumé AVANT le texte long), et « Vos passages » suit en section
  ordinaire (`.atl3-pass-plain`) avec ses deux boutons de notes.
- **Classe morte corrigée** : `.atl3-m-notebtns` n'existait dans aucun rendu
  (renderMarge émet `.atl3-pass-acts`). Sous 1240 px, les deux boutons de la
  marge ET les deux pastilles flottantes s'affichaient donc ensemble —
  quatre affordances pour deux actions. Mesuré à 1000 px après correction :
  boutons de marge masqués, pastilles visibles.
- reader-tools.js passe au **vouvoiement** (deux chaînes de l'audio).

### Ce que la recherche a établi, et qui vaut pour la suite

Sources primaires relevées (WCAG 2.2, W3C COGA « Making Content Usable »,
NN/g, liseuses de référence : Kindle, Apple Books, Play Books, Readwise,
Scaife, quran.com) — les trois enseignements qui commandent :

1. **Au premier écran il n'y a que le texte**, l'appareil est derrière un
   seul geste, les mots sont courants (Table des matières, Notes, Aa,
   Rechercher). Un seul niveau de divulgation (Nielsen 2006).
2. **Pas de tour guidé, pas de coach marks** : l'aide arrive au moment du
   besoin (sélection de texte, première ouverture du Dossier, recherche
   vide), jamais avant.
3. **La recherche est un chemin, pas la porte** : plus de la moitié des
   utilisateurs sont « search-dominant », mais les novices ne reformulent
   pas une requête vide. Il faut un champ visible, un état zéro-requête qui
   enseigne, des résultats groupés par nature qui mènent AU bon endroit — et
   la navigation à côté (WCAG 2.4.5 Multiple Ways). `Ctrl+K` n'est qu'un
   accélérateur.

La règle « pas plus de 7 boutons » est un folklore (Miller mal lu) : ce qui
compte, c'est le RANG visuel de ce qui est affiché et ce qu'on doit retenir
d'un écran à l'autre.

### Ce qui reste (missions suivantes, dans cet ordre)

- ✅ **`atelier-a11y-2`** — FAIT le même jour, voir ci-dessous.
- ✅ **`recherche-index`** — FAIT le même jour, voir « La recherche mène au
  passage » ci-dessous.
- **`recherche-texte`** — plein texte, via l'API de recherche de Wikisource
  pour Capital et les fragments locaux pour les Manuscrits.

## Les défauts d'accessibilité vérifiés, corrigés (mission `atelier-a11y-2`, sept. 2026)

Suite directe d'`atelier-premier-ecran`. Chaque point avait été VÉRIFIÉ dans
le code avant d'être retenu — aucun n'est théorique.

- **La barre des destinations est redevenue un landmark.** `SHELL.tabs`
  posait `role="tablist"` sur le `<nav>` lui-même, ce qui écrasait son rôle
  « navigation ». Le rôle vit maintenant sur une enveloppe `.tabs-list`
  (`display:contents`, dans shell.css : la mise en page du `<nav>` ne change
  pas), créée par `wireTabs` quand on lui passe un `<nav>` — les pages
  n'ont pas eu à changer. **Tout futur `SHELL.tabs(nav, …)` en bénéficie.**
- **La sidebar est un `<nav>`**, plus un `<aside>` : c'est LA navigation du
  site, son `aria-label` le disait déjà. Le CSS ne visait que la classe.
  `aria-label` : « Navigation du site ».
- **« Écouter » ne ment plus, et les réglages d'écoute sont atteignables.**
  Dès que la synthèse vocale existe, le bouton lit ou met en pause : il
  n'ouvrait JAMAIS le popover qui portait vitesse et voix, tout en déclarant
  un `aria-expanded`. Vitesse et voix vivent maintenant dans « Aa Réglages »,
  section **« Écoute »** (les « − / + » ont un nom, le `<select>` de voix a
  un `aria-labelledby`). Le popover audio ne reste que pour dire
  l'indisponibilité, sans synthèse. `renderVoiceSelect` cherche `.rd-vwrap`
  où qu'il soit.
- **Le tiroir est modal** : `aria-modal="true"` posé à l'ouverture, piège
  de Tab (`drawerTrap`, sur les deux pages — les deux retirés à la
  fermeture). Sans lui, la tabulation sortait dans la page masquée derrière.
  ⚠️ Sur les Manuscrits, `openDrawer` ne nomme pas le tiroir `d` comme sur
  Capital : le premier jet a jeté un `ReferenceError`. Ne pas supposer que
  les deux `openDrawer` ont les mêmes variables locales.
- **Les douze marches du cheminement ne sont plus douze landmarks** :
  `role="region"` retiré des `.wk-body` (le `aria-controls` du bouton
  suffit). Un lecteur d'écran y trouvait douze régions anonymes avant le
  pied de page.
- **« Le sommaire » et « Dans ce chapitre » sont des `<h2>`** (les `<h3>` de
  la marge suivaient le `<h1>` sans niveau intermédiaire). `.atl3-lab` reçoit
  `margin:0`, l'aspect ne change pas.
- **Les pastilles flottantes disent qu'elles ouvrent un panneau** :
  `aria-expanded` + `aria-controls` (shell-annotations.js).
- **Manuscrits** : l'état vide disait « Choisis un manuscrit ci-dessus, puis
  clique sur Charger le texte » — ni sélecteur ni bouton n'existent depuis
  `manuscrits-meme-atelier`. Il dit « Le texte s'affiche ici. Choisissez une
  partie dans le sommaire. » Et `showMissingLocal` porte `role="alert"`,
  annonce dans la région live et offre « Réessayer », comme Capital.
- **WCAG 2.4.11** : `html:has(body.at-atelier.at-reading){scroll-padding-top:200px}`
  (90 px en plein écran) — le focus et les ancres ne se posent plus sous les
  barres collantes.
- **Cache** : shell.css et shell.js passent en `?v=4` (40 + 24 références,
  gabarit des notions compris), shell-annotations.js en `?v=2` sur ses trois
  pages. La règle est la même que pour `home.js` : tout actif modifié en
  même temps qu'un balisage porte une version neuve.

**Vérifié** : landmarks à la sonde (nav « Navigation du site », nav
« Destinations de l'œuvre », tablist interne, zéro `role=region`), panneau
Réglages avec « Écoute » (vitesse nommée, voix labellisée), tiroir modal
avec cycle de Tab dans les deux sens et Échap qui le ferme et retire
`aria-modal`, `scroll-padding-top` à 200 px en lecture, les huit pages du
shell chargées sans erreur avec la sidebar en `<nav>`. Détecteur statique :
19 / 12 constats, 0 erreur (inchangé).

## La recherche mène au passage (mission `recherche-index`, sept. 2026)

Troisième volet de la refonte d'accessibilité. **Mesuré avant** : le
placeholder promettait « un concept, une date, un chapitre » et l'index ne
contenait que les 12 œuvres et 76 mots-clés de `bibliotheque.json`.
« fétichisme » ne rendait rien (une page entière lui est consacrée),
« 1867 » et « chapitre X » non plus, « x » rendait toutes les œuvres parce
que « Marx » contient un x — et **tout résultat, concept compris, déposait en
haut de la page de l'œuvre**.

### L'index est DÉRIVÉ : `oeuvres/recherche.json`

Écrit par `tools/gen-seo.mjs` (section « L'index de la recherche »), lu par
`wireSharedSearch` dans shell.js, **noindex** via `_headers`. 178 entrées :

| cat | source | mène à |
|---|---|---|
| `chapitre` (33) | `ROY_STRUCT` + résumé `META[rn].s` | `/oeuvres/capital-1#ch=<romain>` |
| `partie` (11) | `MAN_STRUCT`, numérotées comme `MAN_FLAT` | `/oeuvres/manuscrits-1844#partie=<n>` |
| `notion` (75) | le glossaire dédoublonné (`INDEX_NOTIONS`) | la page de notion, sinon l'ancre de l'abécédaire |
| `date` (16) | `CHRONO` | `#chrono` |
| `outil` (23) | libellés des onglets du laboratoire et des explorations, des deux ateliers | `#labo=<station>`, `#explore=<pièce>`, `#deriv`, `#chrono` |
| `oeuvre` / `a-venir` | `bibliotheque.json` | l'atelier / la bibliothèque |
| `page` (8) | liste dans le générateur | la page |

`hay` (la botte de foin) n'est jamais affiché ; `rn` sert aux requêtes
« chapitre X » (jeton entier, jamais une sous-chaîne), `y` aux années. Le
JSON n'est chargé qu'à la première frappe. **Repli** : s'il manque, shell.js
reconstruit l'ancien index depuis `bibliotheque.json`.

### Ce que fait la recherche, désormais

- **Résultats groupés par nature**, dans un ordre fixe (chapitres, parties,
  notions, dates, outils, œuvres, pages, à venir), 4 par groupe, 14 au plus.
  Score : titre exact > titre commence par > titre contient > botte de foin.
- **État zéro-requête au focus** : la reprise (lue à `SHELL.resume`, pour les
  deux œuvres), les recherches récentes (`localStorage` `lm-recherche`,
  quatre au plus, mémorisées au clic), trois exemples. C'est lui qui
  ENSEIGNE ce qu'on peut chercher — les novices ne reformulent pas une
  requête vide (Nielsen 1997).
- **Un résultat mène AU bon endroit** par le contrat de deep-link ci-dessus.
  Sur la page courante, le hash se pose sans recharger et se **rejoue s'il
  est identique** (`hashchange` ne part pas tout seul dans ce cas).
- Le message vide dit quoi essayer. Le placeholder et le nom accessible
  disent la même chose (« un chapitre, une notion, une date ») ; `/` va au
  champ (`aria-keyshortcuts`), sans jamais être la porte.

### Le contrat de deep-link, étendu

- **Capital** (`applyAtelierHash`) : `#ch=<romain>` → `gnumOfRn` +
  `openChapter` ; `#labo=`, `#explore=`, `#deriv=`. `bootAtelier` lit
  `#ch=` AVANT la reprise et le marque consommé (`window.__hashConsumed`),
  sinon `applyAtelierHash`, qui tourne juste après, ouvrirait le chapitre
  deux fois.
- **Manuscrits** : `#partie=<gnum>` → `openChapter` (le sommaire),
  `#cahier=<index>` → `loadPart` (la reprise), `#labo=`, `#explore=`. Même
  garde.
- ⚠️ **Le rappel post-`installShell` de `syncTabsA11y` récrivait `#lire`
  par-dessus `#ch=X` avant que `bootAtelier` ne l'ait lu** : on arrivait sur
  le chapitre I. La garde qui protégeait `#note=` et `#s=` couvre les hashs
  de la recherche, TANT QUE `window.__deepBooted` n'est pas posé — après, le
  nom du panneau reprend l'adresse comme avant.

### Vérifié

Depuis l'accueil : état vide (reprise + exemples), « fétichisme » → la
notion et deux outils, « 1867 » → la date, « chapitre X » → le seul chapitre
X, « plus-value » → quatre chapitres, quatre notions, le jeu, « aliénation »
→ trois parties des Manuscrits, « zzz » → message. Clic sur « Chapitre X »
→ Capital ouvert sur le chapitre X. Sur Capital : « Journée de travail »
(outil) → Dossier, laboratoire, station `s-jour` ; « chapitre I » → retour
au texte. Sur les Manuscrits : `#partie=4` → « Profit du capital » à
32 500 px, `#labo=carte` → la carte, `#cahier=4` → Troisième manuscrit.
`/` focalise le champ. `gen-seo --check` à jour et idempotent. shell.css et
shell.js en `?v=5`.

### ✅ La recherche va dans le texte (mission `recherche-texte`, sept. 2026)

Troisième et dernière des missions mises en file par `recherche-index`.
L'index dérivé sait OÙ sont les chapitres, les notions et les dates ; il ne
sait pas ce que le texte DIT. « vampire » ne rendait donc rien, alors que
la phrase la plus citée du livre le contient.

**Deux sources, et aucune n'ajoute une copie du texte sur le site** — ce
qui comptait, la traduction des Manuscrits étant protégée jusqu'en 2046 :

- **Le Capital** n'est pas servi localement : on interroge l'**API de
  recherche de Wikisource**, restreinte au préfixe du Livre I. ⚠️ **On ne
  garde que les pages de SECTION** (`^Le Capital/Livre I/Section \d$`) :
  Wikisource sert aussi le même texte découpé par chapitre, et les deux se
  répondraient en double. Une requête de plusieurs mots est mise **entre
  guillemets** — sans cela l'API rend les pages qui contiennent les mots
  n'importe où, et le lien tomberait sur une section où la phrase n'est pas.
- **Les Manuscrits** sont servis en cinq fragments : on les charge **une
  fois**, à la demande, et l'on cherche dedans. 130 Ko compressés, une seule
  fois par session, pour une requête d'au moins trois caractères et après
  400 ms de silence.

**LE LIEN NE PORTE PAS CE QUE LE LECTEUR A TAPÉ, mais la tranche exacte du
texte.** Il écrit « l'argent » avec une apostrophe droite quand Roy imprime
une apostrophe typographique, et la liseuse répondrait « passage
introuvable ». Chaque texte est donc **préparé une fois** — version
normalisée (accents, apostrophes, traits d'union insécables, espaces) plus
la **carte qui ramène chaque caractère normalisé à sa place dans
l'original** —, et l'on en extrait la tranche verbatim. C'est la méthode
des citations des pages-monde, transposée à l'exécution. La préparation est
coûteuse : elle se fait au chargement du fragment, jamais à la frappe.

**« Dans le texte » vient EN DERNIER, et c'est un choix.** Sur
« plus-value », le texte rendrait des centaines d'occurrences là où le
chapitre et la notion répondent mieux : le plein texte est un complément,
pas la porte d'entrée. Sur « vampire », qui n'est ni un chapitre ni une
notion, c'est le seul groupe rempli. **Le groupe s'AJOUTE quand il arrive**
plutôt que de faire repeindre la liste — un repaint volerait la sélection
au clavier —, et comme il est dernier, rien avant lui n'est renuméroté.

**Deux défauts corrigés en éprouvant, et le premier est le plus
instructif :**

1. **ON ENTRELACE LES DEUX ŒUVRES.** Mises bout à bout, les huit sections
   du Capital prenaient les quatre places et les Manuscrits n'apparaissaient
   jamais : « aliénation » rendait quatre passages du Capital et pas un des
   cahiers de 1844, où le mot est le sujet. Toute liste qui concatène deux
   sources de tailles inégales et tronque évince la plus petite.
2. **Quand RIEN n'est trouvé nulle part, c'est le message complet qu'il
   faut** — celui qui dit quoi essayer. Le groupe du texte l'avait remplacé
   par un « rien trouvé » muet.

**De quoi SITUER un passage est DÉRIVÉ, pas recopié.** `recherche.json`
passe en `v: 2` et gagne un bloc `texte` : les huit sections de Roy (pour
les nommer — « section III, La production de la plus-value absolue ») et
les cinq fragments des Manuscrits avec leur ordre, **c'est lui qui donne le
`#s=` du contrat de deep-link** (`parts[n-1]`). La source est le tableau
`parts` de la page, et non le manifeste, qui en porte une seconde copie aux
accents près — c'est la page qui fait foi.

**Ce qui dégrade proprement** : sans réseau, sans l'API, sans les
fragments, la recherche est exactement celle d'avant (mesuré : dix
résultats de structure, et le groupe du texte dit qu'il n'a rien). Les
`net::ERR_FAILED` que le navigateur journalise alors sont les siens, pas
une exception — `pageerror` reste vide.

**Deux défauts antérieurs corrigés au passage :**

- **La liseuse des Manuscrits demandait ses fragments en `.html`** : cinq
  redirections 308 par lecture, pour rien. C'est la règle des URL propres,
  déjà payée trois fois. Le champ `file` garde son extension (c'est le
  contrat de la donnée), on la retire au point d'usage.
- **Les pastilles et les en-têtes de groupe de la recherche étaient à
  10,24 px** (`.64rem`), sous le plancher de 11 px du projet. À `.72rem`,
  mesurés à 11,52 px.

`shell.js` et `shell.css` passent en **`?v=6`** (36 et 64 références) : la
règle vaut dès qu'un actif mis en cache doit changer avec le reste.

**Vérifié** : les **dix pages** qui montent la coquille (coquille montée,
champ câblé, marquage exact, zéro débordement, console propre) ; le plein
texte sur six requêtes, dont « chapitre X » et « 1867 » qui n'y vont pas —
elles désignent une place, pas une phrase ; le clavier (les résultats
ajoutés rejoignent la liste, `aria-activedescendant` exact) ; contraste
**0 échec**, minimum 5,15, plus petit texte 11,52 px, aucune cible sous
24 × 24 ; le lien du plein texte se comporte **exactement** comme les liens
de citation déjà en place (même section chargée, même phrase retrouvée).
Détecteur : compté **avant et après en remisant les modifications** —
aucun constat de plus sur les neuf pages.

### ✅ Et dans les essais (mission `recherche-essais`, sept. 2026)

Suite immédiate de la précédente, et la moitié qui manquait : la recherche
allait dans le texte de Marx mais pas dans ce que le site écrit —
quarante-six mille mots à la main, sur vingt-cinq pages.

**Un groupe À PART, et ce n'est pas une commodité de présentation** : le
site est scrupuleux sur la frontière entre le texte des œuvres et son propre
commentaire, la recherche doit l'être aussi. « Dans les essais du
glossaire » précède « Dans le texte des œuvres », et **une notion n'y paraît
qu'une fois** — six sections de la même page seraient six fois la même
réponse. Le lien est une **ancre de section**, pas un `q=` : il n'y a rien à
surligner, il y a un endroit où aller, et l'étiquette le dit (« La
forme-valeur — Le renversement »).

`oeuvres/recherche-essais.json` est dérivé par gen-seo **à partir des essais
assemblés**, donc tels que le lecteur les lit, et chargé à la demande comme
les fragments. Il est **`noindex`** (`_headers`) : c'est une seconde copie
de vingt-cinq pages, et un moteur y verrait du contenu dupliqué.

**TOUT CE QUE LE LECTEUR VOIT, et pas seulement le corps de l'essai.** « Le
treillage » ne rendait rien alors que la page de la subsomption en montre
un : le mot n'était que dans la **légende du monde**, qui est sous la scène.
La légende va donc à SA section, le chapô et la notice de source à une
entrée qui mène en haut de page — 175 sections indexées au lieu de 150.

#### ⚠️ Il a fallu réécrire la normalisation d'abord

Celle de `recherche-texte` parcourait le texte **caractère par caractère en
lançant trois expressions régulières par caractère**, et tenait tant qu'on
ne préparait que les cinq fragments des Manuscrits. Elle ne tenait plus à
trois cent mille caractères de plus.

Or **la transformation est 1:1** : la décomposition NFD d'une lettre
accentuée redonne une lettre une fois les signes retirés, et les autres
substitutions (apostrophes, tirets, blancs) le sont par construction. Donc
**l'index dans le texte normalisé EST l'index dans le texte d'origine** —
plus de carte à tenir, quatre expressions régulières natives sur la chaîne
entière, et un **motif qui tolère les blancs** (dans un texte, deux mots
peuvent être séparés par un retour à la ligne là où le lecteur tape une
espace). Un filet retombe sur la carte, plus lente et toujours juste, si la
longueur n'était pas conservée.

**Mesuré** : 308 269 caractères préparés en **9 ms**, recherche en 0,3 ms,
et les cinq fragments des Manuscrits (366 Ko) prennent aussi la voie
rapide. La règle générale : *une transformation de texte qui préserve la
longueur n'a pas besoin de carte, et se fait en bloc.*

#### Deux bornes, dont une qui manquait à la mission précédente

- **UNE SOURCE DISTANTE DOIT AVOIR UNE FIN.** Sans borne, une API lente
  laissait « Recherche en cours… » pour toujours, et les essais — locaux et
  déjà prêts — attendaient avec elle. `AbortController`, huit secondes,
  puis on rend ce qu'on a.
- **Trois résultats par groupe et non quatre** : la liste de structure en
  compte déjà quatorze au plus, et sur un mot courant comme « plus-value »
  on dépassait la vingtaine de lignes — alors que le chapitre et la notion
  y sont de toute façon la meilleure réponse.

#### Vérifié

« métempsycose » rend l'essai ET le passage de Roy ; « plus-value » seize
lignes en cinq groupes ; « vampire » trois essais et trois passages ;
« zzzz » le message complet. **Réseau coupé, les essais répondent seuls** —
la dégradation est meilleure qu'avant. Clavier : les deux groupes ajoutés
rejoignent la liste, chacun avec son en-tête. Contraste 0 échec, minimum
5,15, plus petit texte 11,52 px. Les dix pages qui montent la coquille :
console propre, zéro débordement. Détecteur compté **avant et après en
remisant les modifications** : aucun constat de plus. `shell.js` et
`shell.css` en **`?v=7`**.

### ✅ Et dans les chapitres expliqués (mission `recherche-chapitres`, sept. 2026)

Trente-trois pages de chapitre, le commentaire guidé et la page-carrefour
de l'agrégation — environ quarante mille mots — étaient invisibles pour la
recherche du site : « chapitre X » n'ouvrait que le texte dans l'atelier.

- **`recherche-essais.json` passe en `v: 2`** et porte 74 pages (39 notions,
  33 chapitres, 1 commentaire, le carrefour). Chaque page non-glossaire
  porte `k` (`chapitre` | `commentaire`) et `u`, son adresse ; sans eux,
  shell.js retombe sur `/glossaire/<id>`. L'écriture du fichier a été
  DÉPLACÉE en fin du bloc des pages générées : elle précédait l'assemblage
  des chapitres et des commentaires, qui n'y seraient jamais entrés.
  `texteSections()` extrait le corps de section tel qu'on le lit (titre
  retiré, renvoi « Revoir ce moment dans l'extrait » aussi).
- **Le groupe s'appelle « Dans les explications du site »** et ENTRELACE
  les trois espèces (glossaire, chapitre, commentaire) : bout à bout, les
  trente-neuf notions prenaient les trois places — la leçon déjà payée sur
  le texte des œuvres. Une seule section par page, toujours.
- **« chapitre X » rend deux lignes** dans le groupe Chapitres : le texte
  (`#ch=X`), puis « Chapitre X expliqué » (`CHAP_HREF`), dans l'index
  principal.
- **Les deux JSON portent `?v=2` dans l'URL que shell.js demande** : le
  service worker les sert du cache d'abord (règle 2 de `sw.js`), et un index
  périmé d'un tour valait mieux qu'une version qui ne se renouvelle qu'au
  second passage. À bumper dès que leur FORME change. `shell.js?v=12`.
- Poids : 755 Ko avant compression, 236 Ko après, chargé à la demande (trois
  caractères et 380 ms de silence).

Vérifié dans la pane contre un serveur qui imite Cloudflare : « chapitre
XXIII » → texte + explication ; « incompréhensible » → Chapitre I expliqué
puis le texte ; « capitalisée » → entrelacement notion / chapitre / notion ;
clic → `/oeuvres/capital-1/chapitre-1#place`, section trouvée ; clic sur le
commentaire guidé → sa section. Console sans erreur. `gen-seo --check` à
jour et idempotent.

### Ce qui reste

- **Le Capital dépend de Wikisource pour la recherche comme pour le
  texte** : si l'API est indisponible ou lente, le groupe du texte est vide
  au bout de huit secondes et rien d'autre ne change. C'est le même pari
  que la liseuse fait déjà.
- La recherche ne va pas dans les **notes et discussions** (carnet, Place
  publique) : le carnet est privé et la Place publique vit dans Supabase.
  Ce serait une autre mission, et elle demanderait une requête au serveur.
- ✅ **L'orthographe voisine est faite** (mission `recherche-orthographe`,
  sept. 2026) — voir plus bas.

## La recherche propose une orthographe voisine (mission `recherche-orthographe`, sept. 2026)

Dernier point de la liste « Ce qui reste » de `recherche-chapitres` :
« fétichisme » sans accent était déjà couvert par `norm()` (NFD, diacritiques
retirés), mais une vraie faute de frappe — un « t » en trop, une lettre
manquante — ne rendait rien, sans le moindre repli.

**Distance d'édition (Levenshtein), sur les SEULS titres de l'index**
(`buildIndex()`, la même source que le reste de la recherche partagée) —
jamais sur le plein texte ni les essais, hors de portée pour ce que ça
coûterait. Calculé uniquement quand `hits.length === 0` : sur une recherche
qui trouve déjà quelque chose, la question ne se pose pas.

**On compare aussi MOT PAR MOT, pas seulement le titre entier.** Une
comparaison au titre entier échoue par construction sur un titre à
rallonge : la distance explose avec la longueur, et « subomption » (une
faute sur « subsomption ») n'aurait jamais rejoint « Subsomption réelle » —
douze caractères de trop dans la comparaison. `buildWordPool()` éclate
chaque titre en mots (≥ 4 lettres, pour écarter « de », « le », « du »…),
dédupliqué, et compare la requête à CE pool. C'est ce qui retrouve un mot
mal orthographié à l'intérieur d'un titre qui ne le porte pas seul.

**Le seuil suit la longueur de la requête** (1 caractère d'écart toléré
jusqu'à 5 lettres, 2 jusqu'à 9, 3 au-delà) et un garde-fou de longueur
(`Math.abs(diff) > 3` → candidat écarté d'emblée) évite de comparer un mot
de quatre lettres à un titre de quarante. Pas de suggestion pour
« chapitre X » ou une année qui ne correspond à rien : ce sont des
adresses, pas des mots, et une distance d'édition n'y a pas de sens.

**La suggestion se rend en vrai résultat `[role=option]`**, sous un groupe
« Vouliez-vous dire ? » — pas un texte à part avec sa propre logique de
clic : elle rejoint la navigation clavier (flèches, Entrée) et le clic déjà
câblés sur `.tb-res`, sans une ligne de plus pour ça. Calculée une fois par
recherche dans `render()`, elle est threadée à travers les DEUX chemins
« rien trouvé » qui existaient déjà : le repli immédiat (pas de plein
texte à attendre : requête trop courte, ou `chapitre X`/année) et
`poseTexte()` (le plein texte est revenu bredouille lui aussi) — sans
elle, la seconde moitié du cas « rien nulle part » n'aurait plus dit
« vouliez-vous dire » alors que la première l'aurait fait.

**Vérifié** : « subomption » (faute sur « subsomption ») → suggestion
« Subsomption réelle », clic → `/glossaire/subsomption-reelle` (bonne
page, bon titre affiché) ; navigation clavier (`ArrowDown` pose
`aria-activedescendant` sur la suggestion, comme sur n'importe quel autre
résultat) ; une requête sans aucun rapport (« zzzqwxkq ») ne suggère
rien — pas de faux positif. Aucun CSS nouveau : la suggestion réutilise
`.tb-empty`/`.tb-grp`/`.tb-res`/`.tb-cat-*`, déjà éprouvés partout
ailleurs dans la recherche partagée. `shell.js` passe en **`?v=15`**
(97 références — la règle du projet : un actif mis en cache qui change
avec un balisage doit changer d'URL) ; `gen-seo.mjs --check` à jour après
régénération des pages dérivées, aucune autre divergence.

## La recherche va dans les ressources externes (mission `recherche-ressources`, sept. 2026)

Dernier trou signalé pour le Manifeste (« les lectures et les ressources du
Manifeste ne sont pas dans recherche-essais.json ») — **et la mesure a
montré que ce n'est pas propre au Manifeste** : les trois dossiers
(Capital, Manuscrits, Manifeste) portent chacun une section « Ressources »
(`section#ressources` → `.rss-grid` → `.rss-card`), entièrement dans le
HTML servi, et aucune des trois n'était indexée nulle part — ni dans
`recherche.json`, ni dans `recherche-essais.json`. Traitées les trois
d'un coup : le balisage est identique, la fonction d'extraction l'est
aussi.

**Un groupe À PART, `k:'ressource'`, jamais mêlé aux essais.** Ce sont des
liens VERS D'AUTRES SITES (YouTube, Wikisource, Marxists Internet Archive,
Gallica…), et le groupe « essai » dit déjà « Dans les explications du
site » — y mêler un lien externe mentirait. Nouveau libellé « Pour aller
plus loin », nouvelle pastille (`.tb-cat-ressource`, le bleu déjà utilisé
par chapitre/partie — l'or est pris par « essai », et c'est un couple déjà
vérifié au contraste, pas une couleur inventée).

**Un budget SÉPARÉ de celui des essais** (`RES_MAX = 2`), pas partagé avec
`TXT_MAX` : une ressource entrelacée dans le même budget que
glossaire/chapitre/commentaire se serait presque toujours fait évincer par
eux. `chercheRessources()` est une fonction à part, qui relit le même
`chargeEssais()` (aucun fetch de plus — les ressources voyagent dans
`recherche-essais.json`, avec un `id`/`u`/`t` par œuvre) et filtre
`d.k==='ressource'`.

**Pas d'ancre par carte : le HTML n'en porte aucune.** Chaque résultat
mène à `#ressources` (la salle, pas la carte précise) — c'est tout ce que
le balisage permet, et le dédoublonnage « une section par page » (déjà en
place pour les essais) s'applique donc PAR ŒUVRE : au plus un résultat
« ressource » par œuvre et par recherche, ce qui suffit largement au
budget de 2.

**L'extraction, côté générateur** (`ressourcesDe(id)`, juste avant
l'écriture de `recherche-essais.json`) : lit `bibliotheque.json` pour le
titre et le chemin de l'œuvre (`hrefOf`, déjà utilisée ailleurs — jamais
de chemin recopié à la main), relit le HTML de la page, isole le bloc
`#ressources` par regex, puis chaque `.rss-card` (`href` ignoré — inutile,
`u` porte déjà l'adresse de la salle —, `.rss-badge`/`.rss-title`/
`.rss-meta` concaténés pour le texte indexé). **Échoue bruyamment si des
cartes existent mais qu'aucune n'a pu être lue** (`class="rss-card"`
présent dans le bloc mais `cartes.length === 0`) — le signe que le
balisage aurait divergé de la regex, pas une raison de publier un index
silencieusement vide.

**Piège d'outillage rencontré en vérifiant, à ajouter à la liste** : le
clic sur un résultat « ressource » depuis la recherche, dans la pane
pilotée, atterrissait sur `#lire` au lieu de `#ressources` — mais une
navigation DIRECTE vers la même URL (adresse tapée, ou l'outil `navigate`)
gardait `#ressources` à chaque fois. `document.hidden` valait `true` au
moment du clic déclenché par script : encore le piège déjà documenté
des dizaines de fois dans ce dépôt (rAF/IntersectionObserver/scroll gelés
dans un onglet masqué) — ici c'est visiblement le boot de l'atelier
(`activateTab('dossier','ressources')`) qui en dépend pour se poser
correctement. **Le contrat lui-même est vérifié correct** (trois
navigations directes propres, systématiquement `#ressources`) ; ce que la
pane ne peut pas prouver ici, c'est le clic bout-à-bout — comme d'habitude.

**Vérifié** : les 26 cartes des trois œuvres indexées (Capital 12,
Manuscrits 8, Manifeste 6) ; recherche « vampire capitaliste » →
« Ressources — Capital I — « Karl Marx et le vampire capitaliste » »,
groupe « Pour aller plus loin », pastille bleue (12,03:1, le couple déjà
vérifié) ; « Jean Salem » → la ressource des Manuscrits ; « Andler » → la
traduction Wikisource du Manifeste, à côté d'un « outil » et d'un
« essai » sans confusion de groupe. `shell.css` passe en **`?v=12`**
(97 références) ; `gen-seo.mjs --check` à jour et idempotent après
régénération (« Rien à faire » au second passage).

## Le Dossier remis en ordre (mission `dossier-lisible`, sept. 2026)

Demande du propriétaire : « unifier, ordonner, faire respirer, styliser,
animer au scroll — plus lisible, en se mettant à la place de l'usager ».
Diagnostic mesuré avant de toucher au code :

- **11 278 px d'un seul défilement**, 2 248 mots, six sections ;
- **30 px** séparaient deux sujets — pas de filet, pas de numéro, rien ne
  disait qu'on avait changé de section ;
- la barre d'ancres **ne marquait jamais laquelle on lisait** : aucun état
  actif, aucun repère de position. Dans onze mille pixels, c'était le
  défaut d'orientation majeur ;
- **l'ordre de la barre n'était pas celui du document.** `DOSSIER` disait
  entrer → deriv → labo → explore → chrono → ressources ; le document
  disait entrer → labo → deriv → chrono → explore → ressources. Descendre
  la barre faisait sauter en avant puis en arrière ;
- **les mots de la barre n'étaient pas ceux de l'arrivée** : « Modèles » →
  « Le laboratoire des lois », « Cheminement » → « L'ascension de
  l'abstrait au concret ». Six fois le même décalage ;
- **les six titres s'encraient TOUS EN MÊME TEMPS** (mesuré : `--wp` valait
  1 sur les six dès l'ouverture du Dossier) — cinq gestes sur six dépensés
  sous le pli, invisibles.

### Ce qui a été fait

**L'ordre vit à un seul endroit** — la constante `DOSSIER`, que le document
suit désormais. Il est celui du lecteur : on entre (trois idées), on voit
le livre se déduire (le cheminement), puis **l'histoire réelle sur laquelle
il repose (la chronologie)** — que le texte de la section annonce lui-même
comme « le pendant concret de la Dérivation » et qui en était séparée par
deux sections —, on manipule les lois (le laboratoire), on regarde les
renversements (explorations), on va plus loin (ressources).

**Chaque section s'ouvre sur son numéro et sur le mot exact de la barre**
(`.dos-open` : chiffre romain en Fraunces italique or — la rime des années
de la frise —, rubrique en capitales, filet). Généré par `buildDossier()`
depuis `DOSSIER`/`DOSSIER_LABELS` : on clique un mot, on retrouve ce mot.
78 px d'air avant chaque ouverture, contre 30 px auparavant.

**La barre dit où l'on est** — scroll-spy (`.atl-dnav.on`, `aria-current`)
+ rail de progression doré. Elle passe en `nowrap` + défilement horizontal
(sa hauteur ne doit jamais changer, règle déjà posée pour les onglets) et
**fait glisser la pilule active dans le champ**.

**Le repère n'est PAS décoratif : il vit dans la page, pas dans
`atelier-motion.js`** — ce module s'éteint sous reduced-motion et en
dessous de 768 px, où l'on a précisément le plus besoin de savoir où l'on
est.

**Les titres du Dossier sont passés au SCRUB** (`inkSections`, plus
`inkTitles`). La doctrine était déjà écrite — « un titre de panneau arrive
toujours en position de lecture, un titre de section vit sous le pli » —
elle ne s'appliquait simplement pas : dans le Dossier les six panneaux sont
affichés d'un coup, donc cinq de leurs titres vivent sous le pli. Le
`.dos-open` se pose de même (`--dp`, position → réversible).

### Trois destinations mortes, corrigées au passage

`activateTab` ne connaît que `lire` et `dossier` et **coerçait tout le
reste en `lire`** sans rien dire. Trois renvois tombaient donc dans la
liseuse puis sautaient en haut de page : `goExplore` (les pièces
d'exploration, appelées depuis le cheminement et par le deep-link
`#feti`), `goChrono` (la frise) et `activateTab('entrer')` dans
`showWork`. Ils nomment maintenant leur destination et leur ancre.

`dosGo()` remplace `scrollIntoView({block:'start'})` partout, **deep-links
compris** : deux barres collantes se superposent (onglets + ancres), et
`scrollIntoView` les ignore — on cliquait « Modèles » et l'on atterrissait
140 px SOUS son titre. Mesuré à 10 px de dégagement après correction.

### Trois rangs de pilules, et le rang doit rester lisible

Destinations → ancres du dossier → stations d'une section. Les trois
partagent maintenant **la même manière de dire « celui-ci »** (le dégradé
chaud + filet or du socle) : `.subtab.active` et `.xsub.active` étaient
un **aplat CRÈME** (`background:var(--ink)`), donc l'objet le plus clair de
l'écran, plus criard que le titre de la section — l'erreur exacte que le
socle sombre avait corrigée partout ailleurs.

Le rang se dit alors par **l'échelle et le repos** : au repos une station
n'a ni fond ni contour, elle s'efface dans la page. Et un petit label la
précède (« Les neuf stations », « Les trois pièces ») pour qu'on ne la
confonde pas avec la barre d'ancres, qui elle QUITTE la section.
`.formebtn` (le sélecteur de valeur, rouge) n'est pas touché : c'est le
niveau le plus profond, celui qu'on manipule vraiment, et il a le droit
d'être fort.

### Une barre de défilement horizontale, antérieure, supprimée

Le Dossier s'ouvrait avec **12 px de défilement horizontal**, à HEAD comme
après la refonte (vérifié en remisant les modifications). Cause :
`.js-atwalk .walk-cards .walk-step.right .walk-card{--from:34px}` — les
cartes de droite du cheminement ATTENDENT décalées de 34 px vers
l'extérieur et rentrent quand la déduction les allume ; tant qu'elles ne
sont pas allumées, elles débordent le serpentin, donc la page. Corrigé par
`overflow-x:clip` sur `.walk-cards` : `clip` et non `hidden`, parce que
c'est le seul mot-clé que la spec autorise à côté d'un `overflow-y:visible`
— avec `hidden`, l'axe vertical serait passé en `auto` et le serpentin de
4 433 px serait devenu une boîte à défilement. Geste vérifié intact après
coup (tracé 0 → 33 → 81 %, cartes de +34 px à 0, réversible).

### Vérifié

Sonde de contraste (18 éléments neufs, **0 échec**, minimum 5,84:1) **et**
détecteur statique (`detect.mjs` : 57 constats, **0 erreur** ; base 55 —
le delta est deux usages de Fraunces, la rime documentée). Testé à 1280 et
375 px, **zéro débordement horizontal** ; scroll-spy exact sur les six sections
et rail monotone ; scrub réversible (on remonte, tout se range) ; page
finie sans JS et sous 768 px (`--dp` par défaut à 1) ; deep-links `#labo`,
`#explore`, `#dossier` ; les cinq renvois croisés ; le tiroir emprunte et
rend `#s-jour` à sa place exacte. **Manuscrits non touché** — vérifié
(9 panneaux, un seul visible, son titre joué) : les règles CSS sont
scopées `.atl-dossier`, et le filtre d'`inkTitles` ne matche rien là-bas.

### Ce qui reste

**Le poids des sections est très inégal** : le cheminement fait 4 783 px
(42 % du Dossier) pour 742 mots — `#stair` à lui seul en fait 4 433, avec
12 marches et 11 moteurs. Rien n'a été retiré (c'est la pièce signée de la
section, et `walkDeduce` en dépend), mais si le Dossier doit encore
raccourcir, c'est là.

## La marge remise d'aplomb (mission `marge-au-propre`, sept. 2026)

Signalé par le propriétaire : « le panneau latéral droit bugue — il
n'affiche pas tout le temps les notes et les notes publiques, et parfois
des éléments qui n'ont pas de rapport avec le texte chargé ». Les deux
symptômes étaient réels, avec **trois causes distinctes**, toutes mesurées.

### 1. La marge lisait un chiffre dans une étiquette d'interface

Le nombre de notes partagées était extrait du **libellé de la pastille
flottante** (`#pubFab.textContent.match(/\d+/)`). Une interface qui lit une
autre interface : au changement de chapitre, la pastille est encore une
section en retard le temps du chargement, et la marge affichait donc — mesuré
— « Notes partagées · 4 » de la section précédente pendant que le bandeau
annonçait déjà le chapitre XI.

**`SHELL.annotations` dit maintenant lui-même ce qu'il a** :
`publicCount()`, `notesFor(work, section)` et `context()`. La marge ne
montre le compte que si `context()` désigne bien la section qu'elle
dessine — sinon elle affiche le bouton sans nombre. `publicCount()` compte
les **fils**, pas les messages : c'est déjà ce que disent la pastille et
l'en-tête du panneau, et trois chiffres différents pour la même chose dans
le même écran ne s'expliquent pas.

### 2. La marge devinait ses propres changements en comptant les `<mark>`

`watchAnnos()` observait `#readerOut` et comparait le nombre de
`mark.anno`. Trois choses lui échappaient : **modifier le texte d'une
note** n'en change aucun, **changer sa couleur** non plus, et la
**synchronisation d'un compte connecté** (`pullAll`) remplit le magasin
sans rien poser dans la section affichée. D'où « n'affiche pas tout le
temps les notes ».

**`SHELL.annotations.onChange(cb)`** : le module prévient. Il émet sur
toute écriture du magasin (un seul point de sortie, `persist()`), à
l'arrivée des notes partagées (`loadPublic`) et **au changement de
contexte** (`attach`, avant même d'avoir rechargé quoi que ce soit).
Notification différée d'un tick et dédoublonnée — un `pullAll` en pose des
dizaines d'affilée. Les deux ateliers s'y abonnent **avant** leur premier
rendu de marge.

### 3. Six chapitres sur trente-trois étaient invisibles au suivi de lecture

C'est la cause des « éléments sans rapport avec le texte chargé », et la
plus profonde. `buildChapMarks` cherchait les titres dans `h2, h3, h4`.
Or **Wikisource ne titre pas ses chapitres d'une seule façon** : plusieurs
sont composés en `<center><b>CHAPITRE VIII…</b></center>`. Et pour trois
autres, **notre plan et la traduction Roy ne portent pas le même titre** —
nous écrivons « Diverses formules du taux de la plus-value » là où la
source écrit « FORMULES DIVERSES POUR LE TAUX DE LA PLUS-VALUE ».
Mesuré avant correction : **VIII, IX, XII, XVII, XVIII** sans repère (et
XII deux fois pour deux raisons). Conséquence : on lisait le chapitre VIII
pendant que la marge, le sommaire et le bandeau annonçaient le VII — donc
un appareil critique qui parlait d'autre chose — et un clic sur ces
chapitres dans le sommaire déposait en haut de la section.

Trois correctifs, dans `chapHeadings()` / `buildChapMarks()` :
- **on accepte tout bloc court qui commence par « chapitre »**, quelle que
  soit sa balise, et l'on retient le BLOC plutôt que le `<b>` qui est
  dedans (le rectangle d'un élément en ligne est moins fiable) ;
- **`headText()` lit le titre à travers le balisage**, en posant une espace
  aux frontières d'éléments : `CHAPITRE XVII<br><br>VARIATIONS…` donne
  « chapitre xvii variations… » là où `textContent` donne
  « chapitre xviivariations… » — et un chiffre romain collé au premier mot
  n'est plus lisible (le V de VARIATIONS appartient-il au nombre ?) ;
- **repli sur le NUMÉRO** quand le titre ne correspond pas, en comparant un
  **jeton entier** (`'xvii' === 'xvii'`) et jamais une sous-chaîne — « X »
  est contenu dans « XVII ». `scrollToAnchor` reçoit le numéro pour la même
  raison.

Le tri des repères passe de `offsetTop` à la position réelle : `offsetTop`
se mesure par rapport au premier ancêtre positionné, qui n'est pas le même
pour un `<h3>` et pour un `<center>` — deux repères pouvaient se retrouver
dans le désordre et le suivi sautait en arrière.

### Vérifié

**33 chapitres sur 33 retrouvés**, dans l'ordre, sur les huit sections du
Livre I (27 avant). Suivi de lecture parcouru repère par repère sur la
section III : marge et bandeau d'accord à chaque arrêt, VIII et IX compris.
Clic sur le chapitre XVII (titre divergent) : on atterrit à 104 px de son
titre, sommaire, bandeau et marge d'accord. Compte de notes partagées
mesuré à 120 ms d'un changement de section, dans les deux sens : plus
d'écart avec la pastille. Édition d'une note, changement de couleur,
suppression : la marge suit immédiatement, sur les DEUX ateliers. Les neuf
parties des Manuscrits sont toutes retrouvées. Console sans erreur ;
`detect.mjs` inchangé (20 / 13 constats, 0 erreur).

### La règle qui en sort

**Une interface ne lit pas une autre interface.** Si une vue a besoin d'un
compte ou d'un état, c'est au module qui le possède de l'exposer — et de
dire quand il change. Le contrat de `SHELL.annotations` s'est enrichi de
`onChange`, `context`, `publicCount` et `notesFor` pour cette raison ; la
page « Mon carnet » continue d'utiliser `allNotes()`, qui reste le bon
outil pour lire tout le carnet.

## Les Manuscrits prennent la même forme (mission `manuscrits-meme-atelier`, sept. 2026)

Demande du propriétaire : « exactement la même présentation de l'atelier
pour les Manuscrits que pour Le Capital ». Portage intégral de
`atelier-texte-au-centre` + `dossier-lisible` + `dossier-clair`. Les
Manuscrits gardaient les **neuf onglets** ; ils en ont **deux**.

### Ce qui a changé de place

| avant | après |
|---|---|
| 9 onglets (Pour entrer, Sections, Parcourir, Texte intégral, Cheminement, Concepts, Explorations, Chronologie, Ressources) | **2 destinations** : Lire le texte / Le dossier |
| panneau « Pour entrer » | **le seuil** de première visite (`liremarx.manuscrits.seuil.v1`) |
| panneau « Parcourir » (accordéons à deux niveaux) | **le sommaire** (colonne de gauche) + **« En clair »** dans la marge |
| panneau « Sections » (grille + progression) | la **progression** vit dans le sommaire (`#atl3Prog`) |
| bandeau de reprise | la page **ouvre elle-même** le cahier repris |
| 5 panneaux d'appareil | **le Dossier**, cinq sections numérotées I–V |

`MAN_FLAT` est la table plate du sommaire (2 pièces d'ouverture + 9
parties des 3 cahiers) ; **`MAN_APP` est l'index partie → appareil** — la
clé est le titre tel que `MAN_STRUCT` l'écrit, source unique des titres et
des résumés. Chaque partie y trouve son instrument du laboratoire, sa
marche du cheminement, parfois son exploration. **Pas de bloc « dates »
dans la marge** : la chronologie des Manuscrits raconte l'écriture et
l'exhumation du texte, pas le contenu d'une partie — un renvoi par partie
y aurait été inventé.

### Cinq pièges de portage, tous rencontrés

1. **`.walk-step::before` existait déjà dans `manuscrits-1844.css`** (la
   pastille du fil, variante « thread »). Le CSS propre d'une page passe
   après atelier.css : on se retrouvait avec **deux pastilles par
   marche**. Règle déjà écrite pour `.work-head`, revécue ici : avant de
   réutiliser un nom de classe sur une page qui a son propre CSS, vérifier
   qu'il n'y est pas déjà pris. L'ancien bloc a été supprimé.
2. **La variante du serpentin se décidait trop tôt.** `walkDeduce`
   choisissait `walk-rungs` / `walk-cards` / `walk-thread` à l'init du
   module — or les Manuscrits construisent leur cheminement dans leur
   `DOMContentLoaded`, donc APRÈS un module en `defer`. La variante restait
   « fil » pour toujours et **le pilotage de l'ascension ne partait
   jamais**. `detect()` est appelée depuis l'abonné, et revérifie que la
   classe est encore là — la page écrit `stair.className='walk walk-rungs'`
   en clair, ce qui efface ce que le module avait posé.
3. **L'appariement partie ↔ titre dans le texte doit se faire EN TÊTE.**
   Le premier `<h2>` d'un cahier porte, collée au titre, la note de
   l'éditeur — plusieurs centaines de mots où l'on retrouve « salaire »,
   « rente foncière »… Une recherche par sous-chaîne épinglait les quatre
   parties du Premier manuscrit sur ce même titre et le suivi de lecture
   affichait « Rente foncière » dès la première page. `findMark()` cherche
   en préfixe, et ne se rabat sur la sous-chaîne que pour un titre COURT.
   D'où le champ `m` de `MAN_APP` : les intitulés du Marxists Internet
   Archive sont des titres longs entre crochets qui ne ressemblent pas aux
   titres courts de notre plan.
4. **`body.at-atelier` manquait.** Sans cette classe (que Capital porte
   dans son `<body>`), la règle qui masque les pastilles flottantes
   au-dessus de 1241 px ne s'appliquait pas : « Mes notes » et « Notes
   partagées » flottaient **par-dessus la marge** qui les redit.
5. **Les instruments basculent par `hidden`, pas par une classe.** Capital
   a des `.subpanel.active` / `.xpane.active`, les Manuscrits des `.instr`
   avec l'attribut `hidden`. `instDemo` observe désormais les deux
   attributs et son sélecteur couvre les trois familles.

### Ce que le dossier a gagné au passage

- **L'ascension** (`walk-rungs`) : six marches qui ne montrent au repos que
  leur rang, leur cahier et leur titre ; le **ressort** — ce qui force le
  passage à la suivante — n'apparaît que sur la marche où l'on est.
- **Les instruments s'ouvrent sur quelque chose.** L'anatomie affichait
  « Touchez une séparation pour la déplier » et la carte « Touchez un
  concept » : deux états vides qui ne montrent rien. Ils s'ouvrent
  maintenant sur leur premier nœud (la première séparation, le concept
  central), et une `.inst-cue` de cinq mots dit qu'on peut en changer.
- **Deux images d'archive dans la chronologie**, et seulement là où elles
  sont le sujet : `marx-jeune.jpg` ouvre « L'écriture » (Marx à l'époque
  parisienne, c'est-à-dire au moment même des cahiers) et
  `manuscrit-ideologie-1846.webp` ouvre « La postérité » (une page
  manuscrite de sa main, ce qu'on a exhumé en 1932). Les trois autres
  sections n'en reçoivent pas : rien dans le fonds ne dit « la
  maturation ».
- **Les ressources en bibliographie.** Au passage, les badges disaient la
  SOURCE (« France Culture · Les Chemins de la philosophie ») et écrasaient
  la colonne du titre : le badge dit la nature, la source descend dans la
  ligne de méta.
- **Le renvoi « Cheminement → » de la barre de lecture a été retiré** : la
  marge porte « Où l'on en est », qui mène à la même marche et la nomme ;
  le bouton coûtait une rangée à une barre qui en tient déjà quatre.
- **La barre des deux destinations est le SÉLECTEUR SEGMENTÉ de Capital**,
  aux mêmes valeurs (44 px de haut, pilules à 999 px, `7px 17px`, l'actif
  sur le dégradé chaud à filet or). Les Manuscrits gardaient le filet de
  2 px sous l'onglet actif : il était fait pour neuf onglets, à deux il
  laissait deux mots nus dans le vide. Ces règles vivent dans le `<style>`
  de CHAQUE page et non dans atelier.css — à spécificité égale (0,3,1
  pour `nav.tabs.worktabs .tab`), c'est la feuille de la page qui gagne, et
  le socle ne peut pas les corriger de l'extérieur.

### atelier.css devient vraiment le système de record

Quatre composants vivaient dans le `<style>` de `capital-1.html` et sont
montés dans `atelier.css` le jour où les deux ateliers ont pris la même
forme : **l'ascension** (`.walk-rungs` / `.wk-*`), **l'amorce**
(`.inst-cue`, `.inst-pulse`), **la bibliographie** (`.rss-*`) et **la bande
photographique** (`.x-real`). Le CSS local des ressources a été supprimé
des DEUX pages. C'est la règle du projet, et la duplication en tête de page
est exactement ce qui avait fait diverger les deux ateliers la première
fois.

### Vérifié

Sonde de contraste sur le rendu : **0 échec** — 140 mesures dans le
Dossier (minimum 5,12:1), 50 dans le sommaire et la marge (minimum
6,44:1). Détecteur statique : **13 constats, 0 erreur** sur les Manuscrits,
**20 constats, 0 erreur** sur Capital (inchangé). Testé à 1280 et 375 px,
zéro débordement horizontal ; console sans erreur sur les deux pages.
Chargement du texte, **suivi de lecture** (Salaire → Profit → Rente → Le
travail aliéné, réversible), sommaire, marge des neuf parties, **tiroir**
sur les trois espèces de nœud avec retour à la place exacte, plein écran,
seuil de première visite et ses trois portes, deep-links `#labo`,
`#anatomie` (hérité), `#deriv`, renvois croisés, clavier (focus, Entrée,
parcours de tabulation), ascension pilotée au défilement et réversible sur
**les deux** ateliers.

### Ce qui reste

La barre de lecture tient sur **quatre rangées** dans la colonne du milieu
(182 px de coquille collante) — sur les deux pages, à l'identique : c'est
le comportement partagé de reader-tools à cette largeur, pas une
régression du portage. Si on veut le corriger, c'est dans reader-tools et
pour les deux ateliers à la fois. (La note de la mission
`atelier-texte-au-centre` annonçait deux rangées : c'était vrai avant que
la colonne ne se resserre.)

## Le Dossier se parcourt, il ne se lit plus (mission `dossier-clair`, sept. 2026)

Demande du propriétaire, dans la foulée de `dossier-lisible` : « trop de
texte, notamment explicatif — donner du sens par l'usage, les images,
l'animation, une révélation au scroll singulière ». Diagnostic mesuré
avant de toucher au code :

| | avant | après |
|---|---|---|
| Le Dossier | 11 209 px · 2 084 mots | **7 283 px · 1 420 mots** |
| I Le cheminement | 4 831 px · 745 mots | **1 639 px · 298 mots** |
| V Les ressources | 1 346 px | **995 px** |

Trois arbitrages du propriétaire au lancement (les trois recommandations) :
une marche ouverte à la fois ; l'instrument se démontre au lieu de
s'expliquer ; des images **seulement là où elles portent le sens**.

### I. L'ascension se gravit (`.walk-rungs`)

Douze cartes en zigzag répétaient **trente-six fois** les trois mêmes
rubriques. C'est maintenant **une colonne**, un fil à gauche, douze
marches qui ne montrent au repos que leur rang, leur nom et **ce que la
catégorie pose** ; la contradiction et le passage n'apparaissent que sur
la marche où l'on est.

- **Le pli vit dans `capital-1.html`, PAS dans `atelier-motion.js`** : ce
  n'est pas du mouvement mais une affordance, et il doit fonctionner là où
  le module s'éteint (reduced-motion, < 768 px) — c'est même là qu'il sert
  le plus. `walkOpen(n, seize)` est l'entrée unique ; le module ne fait que
  déplacer l'ouverture au défilement.
- **`walkSeized` — on lâche le pilotage dès que le lecteur saisit** : au
  clic, et aussi au **focus clavier** dans la colonne. Sans ce second cas,
  le défilement refermait sous les yeux d'un lecteur au clavier la marche
  qu'il était en train de lire.
- **Le repli sort vraiment le texte de l'arbre d'accessibilité**
  (`visibility:hidden` en fin de transition, pas seulement une hauteur
  écrasée) : sinon un lecteur d'écran lirait ce que l'œil ne voit pas, et
  les liens des marches fermées resteraient dans le parcours de tabulation
  (vérifié : 14 boutons atteignables, 14 hors d'atteinte).
- **La ligne de lecture, pas le front du fil** : la marche ouverte se
  choisit à 38 % de la hauteur. Mesuré contre `--draw`, la dernière marche
  se dépliait bien avant qu'on l'atteigne — le fil court en avance sur
  toute la section.
- **Les trois rubriques deviennent deux marques DESSINÉES** (opposition,
  passage) doublées d'un `.sr-only` : le libellé survit pour les lecteurs
  d'écran, il ne mange plus la page.
- **La pastille dit le rang ET l'état** : anneau quand la marche est
  fermée, pleine sur celle où l'on est. Elle n'est **pas** estompée — à
  62 % d'opacité le chiffre tombait à 2,6:1 sur les dernières marches. Et
  `stairColor` arrive sur le rouge de la maison (`#d5402f`) et non sur le
  brique sombre d'avant : la pastille pleine porte du blanc.
- Le tiroir emprunte toujours une marche (`openDrawer('step', n)`) et l'y
  affiche **toujours dépliée** — le CSS le force, et `aria-expanded` suit.
  `goDeriv(n)` ouvre la marche demandée **et prend la main**.

### Les instruments se démontrent (`instDemo`)

Les **treize pavés « Comment lire »** (461 mots) ont disparu. À leur
place : une `.inst-cue` impérative de cinq à huit mots, et une
**démonstration** — à l'arrivée dans la station, le curseur principal part
et revient (1,15 s), les chiffres suivent, puis l'instrument est **reposé
sur sa valeur d'origine**. Une station sans curseur voit ses commandes
s'allumer l'une après l'autre (`.inst-pulse`) : on ne clique jamais à la
place du lecteur.

Trois règles, chacune tirée d'un défaut évité : **une fois par station**
(une démonstration qui se rejoue est un tic) ; **le lecteur passe avant**
(premier geste souris/clavier/molette → arrêt net et station marquée
prise) ; **la valeur est rendue**, y compris par un filet si le rAF est
bridé. Et le déclencheur est **scopé à sa section** (`playIn(sec)`) :
mesuré, un `playActive()` global démontrait la pièce des Explorations
pendant qu'on entrait dans le Laboratoire.

### II. La frise se remplit dans le sens du temps (`chronoUnfold`)

La révélation propre à la chronologie, et elle **répond** à celle du
cheminement : là un fil descend et éclaire chaque catégorie, ici une ligne
avance de 1450 vers 1867 et pose chaque événement au passage. Ce n'est pas
la même animation recopiée — c'est la thèse du dossier (l'ordre logique et
l'ordre historique sont deux faces du même mouvement) dite deux fois.

Chaque couche a **sa propre avance** (`--fill` calculé depuis le
`left`/`width` en pourcents que la page a posés) : un `scaleX` commun
aurait fait démarrer les deux bandes d'acte ensemble depuis leur bord
gauche. Et le seuil des pastilles porte une marge (`p * 1.08`) : sans
elle, 1867 — à l'extrémité droite — restait éteinte pour de bon.

### IV. Les images, et seulement là où elles sont le sujet

Le dossier n'avait **aucune** image. Les trois stades du machinisme en ont
une chacun, sous la scène dessinée : le dessin donne la structure, la
photographie donne le fait, et les deux changent ensemble
(`.x-real`, données `img`/`alt`/`leg` dans `COOP`).
**Coopération → `halles-paris.jpg`** (le même travail complet, côte à
côte), **Manufacture → `manufacture.jpg`**, **Grande industrie →
`filature.jpg`**. Le premier stade est **dans le HTML avec son `src`** :
une image sans src est une image cassée si le script ne tourne pas.
⚠️ `manufacture.jpg` reste la seule dont la licence est « à confirmer »
(déjà noté plus haut, déjà en ligne sur les Manuscrits) : aucune mention
de licence n'est affichée sous elle, seulement « Manufacture, XIXᵉ siècle ».

Les autres sections n'en ont pas reçu, **volontairement** : aucune image du
fonds ne dit l'expropriation des campagnes anglaises, et une photographie
de 1909 sous « Acte I — 1450-1750 » aurait été du décor.

### V. Les ressources sont une bibliographie, pas douze cartes

Douze cartes de même taille dans une grille — le conteneur par défaut, qui
donnait à une conférence d'une heure le même poids visuel qu'à une autre.
C'est une **liste de références** : deux colonnes de lignes réglées, titre
à gauche, nature à droite, source dessous, le filet qui prend l'or au
survol. −351 px, et c'est plus scannable.

### Ce qui a été coupé, et où c'est passé

- Les deux `.method-note` de tête. Celle du cheminement (« ordre
  d'exposition ≠ ordre de recherche ») disait ce que la section démontre ;
  celle de la chronologie est passée dans son lede, qui nomme les deux
  actes. La phrase du « passage de relais » entre les deux actes est
  **supprimée** — la frise le montre par ses deux bandes.
- Les treize `.csub` (« Les six notions de cette station », 99 mots qui ne
  disaient rien).
- Les cinq ledes, ramenés à ≤ 14 mots. Celui des Explorations disait
  **« Deux pièces »** alors qu'il y en a trois : erreur corrigée au passage.
- Vestiges CSS retirés de `capital-1.html` : `.step*`, `.field-block`,
  `.motor`, `.stairmap*`, et tout le serpentin en zigzag.

### Vérifié

Sonde de contraste sur le rendu : **0 échec sur 317 mesures**, minimum
4,52:1 (deux défauts trouvés et corrigés au passage : la pastille de marche,
et `.cc-formula` qui portait l'accent pur de sa carte — 3,33:1, treize fois
dans le dossier, relevé vers l'encre par `color-mix` avec repli).
Détecteur statique : **20 constats, 0 erreur** — le niveau d'avant la
mission. Testé à 1280 et 375 px, zéro débordement horizontal ; console
sans erreur ; deep-links `#labo`, `#chrono`, `#explore` et les quatre
renvois croisés ; tiroir qui emprunte et rend la marche à sa place exacte ;
clavier (focus, Entrée, parcours de tabulation) ; **Manuscrits non touché**
(vérifié : `walk-thread`, `--axis:8px`, son `.howto` intact).

### Deux pièges d'outillage ajoutés à la liste

1. **La sonde de contraste doit savoir lire `color(srgb …)`.** Depuis
   `color-mix()`, `getComputedStyle().color` peut rendre
   `color(srgb 0.75 0.70 0.61)` : une sonde qui parse les nombres comme du
   0-255 lit du noir et déclare 29 faux échecs.
2. **Une sonde qui filtre sur `getClientRects()` voit le texte replié** :
   `visibility:hidden` garde des rects. Il faut remonter les ancêtres et
   écarter `visibility:hidden`, `display:none` et `opacity:0` — sinon on
   « corrige » le contraste d'un texte que personne ne voit.
3. Rappel : dans la pane masquée, **les animations CSS aussi sont gelées**
   (pas seulement les transitions) — un panneau resté à `opacity:0` n'est
   pas un bug de cascade. Neutraliser `animation` ET `transition` avant de
   mesurer.

### Le Dossier n'a plus de section « Pour entrer » (sept. 2026)

Demande du propriétaire. La section I du Dossier redisait **mot pour mot**
les trois idées du seuil de première visite : deux surfaces pour le même
contenu, à trois clics l'une de l'autre. Elle est supprimée, et le Dossier
compte **cinq** sections numérotées I–V (cheminement, chronologie,
laboratoire, explorations, ressources).

Ce qui a bougé avec elle :
- **Les trois cartes n'ont plus qu'UN emplacement, le seuil** : le
  `.cap-ideas-grid` a été DÉPLACÉ dans `#atlSeuil` (il y était jusque-là
  `cloneNode`é depuis `#entrer` à chaque première visite). `showSeuil()` ne
  clone donc plus rien, et `#atlSeuilIdeas` n'existe plus. Les trois
  destinations (`goLabo('s-jour')`, ch. I, ch. VI) sont intactes.
- `DOSSIER`, `DOSSIER_LABELS` et `DOSSIER_ROM` perdent leur première
  entrée — la source unique de l'ordre reste `DOSSIER`.
- `#entrer` n'est plus une ancre valide : `tabForHash` rend `null`, comme
  pour n'importe quel hash inconnu. Vérifié qu'aucun lien du dépôt ne le
  visait (les Manuscrits gardent LEUR panneau `#entrer`, intouché).

**Le geste du révélateur a dû changer de nature** (`developIdeas`,
atelier-motion.js). Les cartes vivaient dans une page qui défile : leur
tirage était **scrubbé**. Dans le seuil, il n'y a aucun défilement sous
elles — l'écran s'affiche au chargement, en position de lecture, et se
referme au premier clic : scrubbées, elles seraient restées **à demi
tirées pour de bon**. C'est exactement la règle déjà écrite pour le titre
de panneau et le bandeau de départ. Les cartes du seuil ont donc une
**entrée orchestrée** (1,4 s, décalage 0,14, filet à 2,6 s qui pose tout à
1 si le rAF est bridé), jouée quand `.atl-seuil` perd son `hidden`
(MutationObserver) ; le scrub reste pour les cartes qui vivent dans une
page qui défile — celles des Manuscrits.

**Vérifié** : Dossier à cinq ouvertures I–V, barre d'ancres alignée,
deep-links `#labo`/`#ressources` (saut instantané, dégagement sous les deux
barres collantes), seuil de première visite à 1280 px (trois cartes, zéro
débordement horizontal, tirage complet), clic d'une carte → seuil refermé,
marqué vu, laboratoire ouvert. Console sans erreur ; `detect.mjs` :
**0 erreur**.

**Le rappel qui vaut pour toute la page** : dans la pane masquée
(`document.hidden`), `innerWidth`/`innerHeight` valent **0** — tout calcul
de scrub rend alors 0 et l'on croit à un bug. `resize_window` avec une
taille explicite rend un vrai viewport, et c'est la seule façon de mesurer
ces gestes ici. S'y ajoutent les pièges déjà connus : rAF gelé (une sonde
temporaire est obligatoire), `behavior:'smooth'` qui ne progresse pas, et
les captures noires sur un document très haut (masquer les sections
voisines pour ramener la zone en haut de page).

## L'en-tête d'œuvre et la barre plate (mission `entete-et-barre-plate`)

> **PARTIELLEMENT SUPERSÉDÉ sur Capital** par `atelier-texte-au-centre`
> (sept. 2026) : l'en-tête d'œuvre reste tel quel, mais la barre ne compte
> plus neuf onglets — elle en compte **deux** (Lire le texte / Le dossier).
> Cette section décrit encore fidèlement les **Manuscrits**.

Diagnostic mesuré avec le propriétaire : **77 % du premier écran passait
avant le moindre contenu** (héros 394 px + deux rangées d'onglets 85 px,
premier contenu à 556 px sur 720). Et l'en-tête était une AFFICHE pour un
livre que le lecteur venait de choisir dans la bibliothèque : fil
d'Ariane doublonnant la sidebar, pastille au-dessus du titre, accroche
publicitaire qui n'était **pas le nom du livre** (celui-ci n'apparaissait
en grand nulle part), chapô de vente, bouton doublé par le tableau de
bord, et la page de titre de 1867 en 280 px — l'image que la
bibliothèque montrait déjà sur sa carte.

**Deux arbitrages du propriétaire :**

1. **L'en-tête, c'est l'identité de l'œuvre et rien d'autre.**
   `.work-head` : « Le Capital » en Fraunces 900 + « Livre premier » en
   italique rouge (le motif `h2.sec em` de la maison), puis UNE ligne de
   métadonnées (auteur · année · traduction · domaine public). ~139 px.
   Pas de bouton : le tableau de bord juste dessous porte l'action.
   **`body.at-inner` ne pilote plus rien** — il repliait le héros, qui
   n'existe plus ; l'en-tête est à sa taille définitive sur les huit
   panneaux, donc plus de saut entre onglets.
2. **Une seule rangée d'onglets, collante** (`#worktabs`), avec les
   destinations à plat — **exactement celles que la sidebar liste**
   (neuf depuis que « Pour entrer » a son panneau). Le niveau « groupe » (Lire / Atelier / Ressources) a disparu :
   il coûtait une rangée, un clic de plus pour atteindre un panneau, et
   il portait un DOUBLON — `#atelier-accueil` refaisait la table des
   matières de « Parcourir », avec son propre widget de progression.
   Panneau supprimé.

Résultat mesuré : premier contenu à **30 % du premier écran** au lieu de
77 %.

**La mécanique s'en trouve très simplifiée** : `GROUPS`, `curPanel`,
`panelTop`, `activateTop` et `#subnav` n'existent plus. Il reste
`PANELS[]` (id + label), `buildTabs()` qui rend la barre UNE fois, et
`activateTab(id)` comme entrée unique. `SHELL.tabs` n'a plus besoin
d'être rejoué à chaque bascule (c'est `#subnav`, reconstruit en
innerHTML, qui l'imposait) — mais il le reste, c'est sans effet.
Le hash ne peut plus désigner un « groupe » : l'ambiguïté qui faisait
ouvrir la page de garde quand on demandait `#lire` a disparu avec eux.

**La barre ne se replie JAMAIS sur deux lignes** : `flex-wrap:nowrap` +
défilement horizontal. Sa hauteur doit rester constante (44 px), sinon
la page saute sous le curseur d'un onglet à l'autre — c'est le défaut
déjà corrigé du temps des deux rangées, qui revenait par la fenêtre dès
qu'un neuvième onglet ne tenait plus.

**« Pour entrer » est un panneau, plus une section de l'accueil**
(mission `section-pour-entrer`) : les trois idées sont trois portes vers
le livre, l'accueil dit où l'on en est. Le panneau suit la grammaire
commune (`.panel-head` > `h2.sec` + `.lead`), donc son titre prend
l'encre à l'ouverture comme les autres.

**Piège rencontré** : `nav.tabs` (atelier.css) centre son contenu, et
`.work-head` en héritait — titre à gauche, métadonnées au milieu. Poser
`text-align:left` explicitement sur l'en-tête et `justify-content:
flex-start` sur la barre.

**Porté sur les Manuscrits** (mission `manuscrits-meme-structure`), avec
trois différences dictées par l'œuvre :
- la ligne d'identité dit **« écrits en 1844, publiés en 1932 »** — ce
  n'est pas une coquetterie de notice : le texte est resté inconnu 88 ans,
  et c'est ce qui lui donne sa place à part dans le corpus ;
- **« Sections » et « Parcourir » ne doublonnent PAS ici**, contrairement
  à Capital où `#atelier-accueil` refaisait `#nav` : le premier liste les
  trois cahiers avec la progression, le second donne le plan détaillé
  partie par partie. Les deux panneaux restent, la barre en compte neuf ;
- le lede de « Sections » dit désormais que **du deuxième cahier il ne
  subsiste qu'un fragment** — le lecteur voyait « Manuscrit II · 1 partie »
  sans savoir que la lacune est celle du manuscrit, pas de l'édition.

**Piège rencontré au portage** : `manuscrits-1844.css` définissait déjà un
`header.work-head{text-align:center}` — vestige d'un en-tête disparu (ses
classes compagnes `work-kicker`/`work-sub` n'étaient plus dans le HTML).
Sa spécificité (0,1,1) recentrait le nouvel en-tête quoi qu'on écrive
dans la page. Règle supprimée. **Avant de réutiliser un nom de classe sur
une page qui a son propre CSS, vérifier qu'il n'y est pas déjà pris.**

## L'accueil a disparu, la reprise est montée (mission `reprise-en-bandeau`)

> **SUPERSÉDÉ sur Capital** par `atelier-texte-au-centre` : le bandeau de
> reprise n'existe plus. La page ouvre elle-même le chapitre où l'on s'était
> arrêté — un bandeau qui l'annonce, au-dessus du chapitre déjà ouvert,
> n'aurait fait que le redire. `SHELL.resume` est inchangé et sert toujours,
> lu par `bootAtelier()`.

Suite logique du tableau de bord et de la sortie de « Pour entrer » : à
force de bien répartir, **l'accueil s'était vidé**. Inventaire fait avec
le propriétaire de ce qu'il disait encore en propre :

- l'identité de l'œuvre → elle est dans l'en-tête ;
- les trois portes → elles ont leur panneau (« Pour entrer ») ;
- la progression → elle est dans « Parcourir », où elle sert ;
- le carnet → il a sa page, et son entrée de sidebar ;
- l'incipit → il accueillait le nouveau venu, mais c'est « Pour entrer »
  qui fait ce travail désormais, avec trois portes au lieu d'une phrase ;
- **la reprise** → la seule chose qu'aucun autre endroit ne donnait.

Deux boutons du tableau de bord doublonnaient d'ailleurs la navigation
(« Parcourir les chapitres → » = l'onglet Parcourir ; « Ouvrir mon
carnet → » = l'entrée de sidebar).

**Arbitrage du propriétaire : le panneau est supprimé, la reprise monte
en bandeau** (`.resume-band`, `renderResumeBand()`), posé entre
l'en-tête et la barre d'onglets — donc **hors des panneaux, visible
depuis n'importe quel onglet**, alors qu'il était jusque-là caché
derrière celui qu'un lecteur qui revient ne rouvre pas. Rien ne
s'affiche s'il n'y a rien à reprendre : pas de bandeau qui s'excuse
d'être vide. La page s'ouvre désormais sur « Pour entrer ».

`renderResume()` reste l'alias appelé après `installShell` et à chaque
changement de session. Sous 640 px le titre du chapitre s'efface (son
numéro suffit) : sans quoi le bandeau se dépliait sur trois lignes et
repoussait le contenu de 156 px.

## L'accueil de l'atelier — le tableau de bord (mission `atelier-tableau-de-bord`)

Diagnostic posé avec le propriétaire (« là ça ne va pas ») : le panneau
d'accueil **disait trois fois la même chose**. « Commencer la lecture »
existait en trois exemplaires — le bouton du héros, l'onglet
« Commencer », et le titre + bouton de la première section ; « Aller
plus loin » doublonnait l'onglet Ressources exactement comme le bloc
« Rejoindre → » qu'on venait de retirer ; et le seul contenu propre du
panneau, c'étaient les trois idées. Le reste était de la navigation
déguisée en contenu, par-dessus trois navigations concurrentes (6
onglets + 8 entrées de sidebar).

**Arbitrage du propriétaire : le panneau devient un TABLEAU DE BORD.**
Il ne route plus — la barre d'onglets et la sidebar s'en chargent — il
dit OÙ L'ON EN EST. Deux états, tous deux nourris de données réelles :

- **Qui arrive** (rien en mémoire) : le livre s'ouvre par sa PREMIÈRE
  PHRASE (`INCIPIT`, en dur — pas de fetch : la page d'accueil ne doit
  pas dépendre du réseau), sourcée, plus une ligne disant que
  progression et notes s'afficheront ici. **Aucun bouton « commencer »**
  — le héros le porte à trois centimètres au-dessus.
- **Qui lit déjà** : trois cartes — la reprise (`SHELL.resume`), la
  progression (`SHELL.progress`, chiffrée seulement si la session est
  ouverte, sinon on dit pourquoi), et le carnet (les surlignages, avec
  les trois derniers passages et la pastille à la couleur du
  surlignage).

**Règle tenue : on n'affiche jamais une ligne qu'on ne peut pas
remplir.** La progression demande un compte, les notes et la reprise non
(localStorage) — chaque carte le dit dans son propre état vide au lieu
de montrer un zéro.

**`SHELL.annotations.statsFor(work)`** a été ajouté pour ça : le module
possède le contrat de stockage, c'est donc LUI qui le lit et le résume
(`{count, sections, withNote, latest[3]}`) — la page ne parse jamais le
localStorage elle-même, sinon la forme du store vivrait à deux endroits
qui divergeraient.

`renderResume()` reste comme alias de `renderDashboard()` : c'est le nom
que rappellent `installShell` et les changements de session.
`syncProgUI()` ne pilote plus de carte « Ton parcours » (disparue) et se
contente de re-rendre le tableau.

**Fait sur Capital seulement** — les Manuscrits gardent l'ancien
accueil ; à porter quand la forme est validée.

## Les pages d'atelier — le mouvement (mission `ateliers-mouvement`)

Demande du propriétaire : « styliser et animer les blocs et sections des
ateliers, au même niveau que la page d'accueil — le scroll peut et doit
jouer un rôle », avec une exigence qui commande tout : **« il faut
qu'elles soient pertinentes vis-à-vis de ce qu'elles expriment »**. Aucun
mouvement décoratif : chaque geste dit ce que sa section dit. Références
citées : l'accueil du site, et zonixlab.com (dont le motif « journey »,
une lumière qui parcourt un tracé, est en keyframes CSS pures — même
contrainte que nous, et nous en avions déjà l'équivalent maison avec le
curseur-comète du circuit).

**`oeuvres/atelier-motion.js`** (chargé `defer` par les deux pages) porte
le vocabulaire de `assets/home.js` : pilote de défilement par POSITION
(donc réversible), défaut CSS posé, filet sur toute entrée temporelle.
**Le pilote est DUPLIQUÉ, pas partagé** — home.js ne se charge que sur
l'accueil, et la règle maison est de dupliquer les petits outils plutôt
que de coupler. Les classes `js-at*` sont posées par le module, jamais
écrites dans le HTML ; le CSS vit en fin d'`atelier.css`.

**Le rythme de sections** (mission `accueil-aere`, dans la foulée) :
l'accueil de l'atelier empilait des blocs serrés sans titres — on ne
savait pas où l'on était. Il prend le rythme de l'accueil du site :
`.at-sec` (56–84 px d'air entre sections) > `.at-sec-label` (capitales
or) + `.at-sec-h` (Fraunces 900) + `.at-sec-lede`. Trois sections
nommées : « Le texte », « Pour entrer », « Aller plus loin ».
**Le bandeau de départ a perdu son titre interne** : un titre par
section, pas deux. Et le bloc « Lecture guidée — Rejoindre → » a été
**supprimé des deux pages** : il doublonnait l'onglet « Parcourir » /
« Sections » de la barre, à deux rangées au-dessus. « Aller plus loin »
est devenu une bande pleine largeur (`.at-more`) plutôt qu'une demi-carte
orpheline.

**Les gestes, et ce qu'ils disent** :
- `inkTitles` — le titre de section PREND L'ENCRE : on est dans un
  atelier d'écriture. Joué à l'OUVERTURE du panneau, une fois.
- `startBand` — le bandeau de départ S'ALLUME, la lueur montant du bas
  (une bougie n'éclaire pas du plafond) : on arrive au bureau.
- `developIdeas` — les trois idées passent au RÉVÉLATEUR : ce sont des
  tirages d'archive, l'image vient au bain sous la barre dorée
  (échelonnée de 0,14), et l'idée apparaît avec elle. Le geste du
  catalogue de l'accueil, ici sur la même matière.
- `poseBlocks` / `poseParts` — les blocs SE POSENT comme des feuillets
  sur le bureau. `poseParts` tient ce rythme sur tous les panneaux
  (howto, instruments du labo, ccard, ressources, frise) pour que
  l'atelier ait UNE respiration et non cinq.
- `walkDeduce` — le cheminement SE DÉDUIT : le fil descend, sa tête
  éclaire ce qu'elle atteint, et rien n'existe devant elle. C'est
  littéralement ce que dit la section (« chaque catégorie révèle une
  contradiction qui rend la suivante nécessaire ») : une marche ne
  s'allume que quand la déduction l'atteint, le moteur n'apparaît qu'au
  moment de pousser.
- `tocInscribe` — le sommaire S'INSCRIT ligne à ligne : c'est le plan du
  livre qui s'écrit.
- `inkSections` — les titres de SECTION s'écrivent au défilement. Même
  encre qu'`inkTitles`, autre déclencheur : un titre de section vit sous
  le pli, on l'atteint en descendant — c'est un vrai scrub réversible, là
  où un titre de PANNEAU apparaît toujours en position de lecture (d'où
  son entrée orchestrée). Le petit label le précède d'un souffle.

**Ce que la mesure a imposé — à ne pas re-tenter en scrub** : sur une
page à ONGLETS, le titre de panneau et le bandeau de départ sont
TOUJOURS en position de lecture au moment où ils apparaissent (mesuré :
`--wp` saturait à 1 dès la bascule, `--lum` partait à 0,94). Scrubbés,
ces deux gestes ne se seraient JAMAIS vus. Ils sont donc des entrées
orchestrées, déclenchées par l'ouverture du panneau. Le scrub reste pour
tout ce qui vit sous le pli.

**Trois pièges propres à ces pages** :
1. **Un panneau inactif est en `display:none`** : ses éléments mesurent 0
   et ne doivent RIEN recevoir — d'où `shown()` (`getClientRects().length`,
   le test qui ne ment pas sur un ancêtre masqué) avant toute écriture.
2. **Un panneau qui s'ouvre apparaît à sa place définitive sans qu'aucun
   défilement n'ait lieu** : c'est « le piège de la mesure unique » de
   l'accueil, rejoué à CHAQUE clic d'onglet. Un `MutationObserver` sur la
   classe des panneaux remesure (et rejoue les titres) — on observe la
   classe plutôt que de se brancher sur `activateTab`, qui n'a pas le
   même code sur les deux pages.
3. **Les deux serpentins de cheminement sont différents** : sur Capital
   la marche est une CARTE à côté d'un axe central, sur les Manuscrits
   elle EST le bloc le long d'un fil à gauche. La variante se pose en
   classe (`walk-cards` / `walk-thread`) — jamais en `:has()`. Et la
   position de chaque marche se mesure SUR L'AXE, jamais par un
   échelonnement d'index : les cartes n'ont pas la même hauteur, un
   décalage régulier allumerait des marches que le fil n'a pas atteintes.

Vérifié à la sonde (le rAF est GELÉ dans un onglet piloté — sans elle on
croit à tort que rien ne bouge) : scrub réversible et progressif sur les
deux pages, bascule d'onglet, interpolation CSS, et à 375 px aucune
classe `js-at*` — la page s'affiche finie.

## Les pages d'atelier — la passe moderne (mission `atelier-moderne`)

Demande du propriétaire : « une page stylisée pour l'atelier lui-même —
moderne, clair, pratique, esthétique ». Refonte de mise en page DANS la
DA sombre-chaude (pas un nouveau monde visuel), les deux pages.

- **Grammaire de tête de panneau** (`.panel-head`, atelier.css) : titre
  Fraunces + lede italique à gauche, méta compacte à droite
  (`.pg-prog`/`.pg-bar`/`.pg-count`), filet dessous. Les NEUF panneaux
  des deux pages l'utilisent. Les anciens en-têtes géants (`.atl-header` :
  fil d'Ariane doublon + badge + titre 3,4 rem + « 0 % » en 3,2 rem) sont
  SUPPRIMÉS — le héros replié porte déjà fil d'Ariane et titre. Le
  pourcentage vit dans le compte (« 12 sur 33 chapitres · 36 % »), plus
  jamais en chiffre géant.
- **La table des matières** : les grilles de cartes chapitre (#navlist /
  #atlNavlist sur Capital, #man-grid sur Manuscrits) sont des LISTES de
  sommaire — numéro en Fraunces italique or (le traitement des années de
  la frise), titre, simulation associée et statut à droite, sections en
  capitales or. Le chapitre en cours est la SEULE carte de la liste
  (dégradé chaud d'emphase du socle). « Lu » est aussi le bouton qui
  dé-coche. Les gabarits de ligne vivent dans `renderAtlList` (Capital)
  et `renderAtlGrid` (Manuscrits) ; la mécanique passe par les CLASSES
  (`.atl-continue`, `.atl-done-toggle`, `data-part`) — les garder.
- **Le bandeau de départ** (`.cap-start`) remplace les deux cartes
  jumelles à icône de « Commencer » : une seule surface au dégradé chaud,
  texte + reprise + bouton à gauche, « Ton parcours » (#capProgCard /
  #manProgCard, contrats JS inchangés) à droite derrière un filet.
- **Grammaire des encarts** : plus de filet latéral 3 px (le tell des UI
  générées) sur les encarts/cartes — liseré fin 1 px de leur teinte,
  rayon 12. EXCEPTION : les citations (`.pull`, `.acc-exergue-q`) gardent
  leur filet de gauche, c'est une règle typographique ; la légende de
  graphique aussi (échantillon de trait).
- **Pilules et rayons** : `.btn` et `.formebtn` en pilule (la forme
  committée) ; grandes surfaces du laboratoire à 16, piste chrono 12,
  compbar 10. « Comprendre les concepts » rejoint les labels de section
  en capitales or.

**Pièges de cette mission :**
1. **Deep-link `#labo` cassait toute la page Capital** : `activateTop`
   appelait `drawTRPF()` au boot, AVANT le `const re0` du même bloc
   script (TDZ) — l'exception tuait tout le reste du script. L'appel est
   différé d'un tick (`setTimeout(drawTRPF,0)`). Tout nouveau rendu
   déclenché par `syncTabsA11y`/`activateTop` au boot doit se méfier des
   `const` déclarés plus bas dans le bloc.
2. **Le pane sert des pages ENTIÈRES périmées**, pas seulement le CSS :
   même `navigate force` + serveur no-store peut rendre une édition en
   retard, et les captures après re-navigation same-URL montrent l'état
   d'avant. Buster l'URL de la page (`?cb=n`, une valeur NEUVE à chaque
   chargement) et vérifier au DOM (`getBoundingClientRect`,
   `getComputedStyle`) plutôt qu'à la capture avant de conclure à un bug.
3. Le sélecteur `.atl-done .atl-card` (Manuscrits) ne matchait rien : les
   lignes « lu » n'étaient pas cliquables — corrigé en
   `.atl-card.atl-done`, et les lignes portent role="link" + tabindex +
   Enter/Espace comme sur Capital.

### Le diagnostic est SOLDÉ (fin août 2026)

Le rapport `.impeccable/critique/2026-08-28…` (16/40, 3 P0, 13 P1) est
entièrement traité — vérifié point par point en fin de mission
`finitions-diagnostic` : P0 par `ateliers-accessibilite`, architecture et
en-têtes par `ateliers-architecture` + `atelier-moderne`, cartes « Trois
idées » par `trois-idees-cliquables`, et les mineurs au fil de l'eau
(lang="de" jusqu'à l'infobulle du glossaire, catégories de recherche à
~6,2:1, barre du haut en deux rangées sous 375 px, mode focus liseuse à
.55 révélé au clavier, message d'échec réécrit). **Les libellés
divergents entre œuvres (« Chapitres/Modèles » vs « Sections/Concepts »)
sont un CHOIX éditorial** — le vocabulaire suit la matière de chaque
livre — pas un défaut de cohérence : ne pas les « harmoniser ». Ne pas
rouvrir ce rapport ; un nouvel audit partirait de zéro.

## Les pages d'atelier — accessibilité (mission `ateliers-accessibilite`)

Mission demandée après le socle sombre : « c'est l'endroit où les
utilisateurs vont passer le plus de temps, il faut une UI UX parfaite, une
accessibilité parfaite, et retravailler la position des éléments. »
**Ce commit ne traite que l'accessibilité** — le propriétaire a arbitré
l'ordre. L'architecture et le placement (héros qui se replie, navigation
unifiée, état d'URL, barre de lecture collante, reprise de lecture) restent
à faire dans une mission dédiée, et le diagnostic est déjà écrit :
`.impeccable/critique/` (16/40 aux heuristiques de Nielsen, non versionné).

**Arbitrages du propriétaire, à ne pas rouvrir sans lui :**
1. **Wikisource est la source du texte intégral, et la seule.** Les 33
   fichiers `oeuvres/capital-1/textes/ch*.html` étaient des **abrégés à
   ~7 %** (21 000 mots contre ~300 000 pour le Livre I) qui s'annonçaient
   pourtant « Chapitre intégral — lisible hors-ligne ». **Supprimés en
   août 2026** (mission `retrait-textes-abreges`), avec les constantes
   mortes qui les adressaient (`CHAP_AVAIL`/`CHAP_BASE`/`CHAP_CACHE`,
   déclarées et jamais appelées) et la mention devenue fausse dans le
   `sourceNote` de `bibliotheque.json` — texte VISIBLE au cartel de la
   bibliothèque, à ne pas oublier quand une source change. `loadSection()`
   n'a aucun repli local : vérifié avant suppression. Ils restent dans
   l'historique git si on les voulait un jour comme résumés — mais alors
   sous un autre nom que « intégral ».
2. **Les correctifs vont jusque dans le shell**, partagé par les quatre
   pages. Toute retouche du shell impose de revérifier accueil,
   bibliothèque et Place publique.
3. **Les 33 chapitres de « Parcourir » sont tous cliquables** : lu / en
   cours / à lire est un STATUT, pas un verrou.

### Le socle (atelier.css + shell.css + shell.js)

- `SHELL.announce(msg)` et `#srStatus` — **aucune page du site n'avait la
  moindre région live**. Le fetch de 8 s du texte intégral, les erreurs
  d'authentification, le nombre de résultats de recherche et les filtres
  changeaient tous en silence. Y passer tout nouveau changement d'état.
- `SHELL.tabs(list, getPanelId)` — pose tablist/tab/tabpanel, le tabindex
  roulant et les flèches. **Réentrant**, parce que `#subnav` est reconstruit
  en innerHTML à chaque bascule. `getPanelId` vient de la page : `data-top`
  désigne un GROUPE dont le panneau courant varie, `data-panel` un panneau.
  **Le bloc d'onglets s'initialise AVANT le chargement de shell.js** : les
  pages rejouent `syncTabsA11y` après `installShell`, sinon la barre haute
  reste nue au premier rendu.
- `SHELL.setWorkTab(id)` — `.on` + `aria-current` sur l'entrée d'œuvre.
- `SHELL.auth._enterModal / _leaveModal` — focus initial, piège Tab,
  `inert` sur topbar/sidebar/main/footer, restauration au déclencheur.
- **`.skip-link` et `.sr-only` vivent dans `shell.css`, PAS dans
  `atelier.css`** : ils sont injectés par shell.js, et l'accueil — qui ne
  charge pas atelier.css — affichait sinon le lien d'évitement en clair en
  haut à gauche. Piège rencontré et corrigé en cours de mission.

### Les tokens de couleur, et pourquoi il y en a deux rouges

`--red` (#d5402f) plafonne à **4,14:1** sur `--bg` et 3,76:1 sur `--card` :
il ne peut porter **aucun texte** sous 18,66 px (WCAG 1.4.3 exige 4,5:1).
Il reste aux **fonds** et aux **traits**, où 3:1 suffit.
**Tout texte rouge passe par `--red-text` (#e5644f, 5,64:1)** — 37 règles
repointées. Symétriquement, du texte SOMBRE sur un aplat `--red` ne donne
que 4,1:1 : sur un fond rouge c'est le **blanc** qui passe (4,56:1). Les
deux erreurs sont inverses, ne pas corriger l'une en créant l'autre.
`--line-strong` (34 % de crème, ~3,1:1) pour toute bordure qui IDENTIFIE un
contrôle (1.4.11) ; `--line` reste aux séparateurs décoratifs.

**Les règles inline d'une page battent `atelier.css`** : neuf overrides du
socle ont été annulés par les `<style>` des pages, à spécificité égale mais
plus loin dans la cascade. Corriger à la source, pas dans le socle.

### Pièges de méthode rencontrés

- **Une sonde de contraste maison a rendu un faux « zéro défaut ».** Elle
  mesurait le rendu et n'a pas vu ce que le détecteur statique a trouvé.
  Faire tourner **les deux** : `node ~/.claude/skills/impeccable/scripts/detect.mjs --json <fichiers>`
  (il lui faut `htmlparser2 css-select css-tree domutils` dans le dossier du
  skill, sinon il tourne en mode dégradé et n'évalue NI les propriétés
  personnalisées NI les contrastes).
- **44 × 44 px n'est pas le seuil AA.** C'est 2.5.5, niveau AAA. Le seuil AA
  est 2.5.8 : **24 × 24**. Un rapport qui annonce « 100 % des cibles
  échouent » mesure contre le mauvais critère — ici trois éléments
  échouaient réellement.
- **`:focus` ne matche pas dans un onglet piloté** si le document n'a pas le
  focus au niveau du système : `document.activeElement` est bon mais
  `el.matches(':focus')` est faux et le style ne s'applique pas. Cliquer
  dans la page d'abord, sinon on croit le lien d'évitement cassé.
- Les pièges déjà documentés valent toujours : `behavior:'instant'`,
  captures noires sur un document très haut, `getComputedStyle` périmé que
  seul un `cloneNode` départage.

### Architecture et placement (mission `ateliers-architecture`)

Deuxième volet de la même demande, mené après l'accessibilité.

- **Le seuil ne se franchit qu'une fois.** `body.at-inner` (posé par
  `syncTabsA11y` dès que le panneau actif n'est pas `accueil`) replie le
  héros de 406/483 px à **101 px** — fil d'Ariane + titre. Le `<h1>` reste
  dans le document. Première ligne utile : y=589 → **y=165**.
- **`body.at-reading`** (posé par `mountReader` de reader-tools, avec un
  filet dans `attach()` de shell-annotations, et retiré par `syncTabsA11y`
  quand on quitte `lire`) décolle les deux rangées d'onglets et masque le
  héros : en lecture, la coquille est la **barre de lecture**, désormais
  `sticky` sous la topbar. C'est aussi ce qui gate les deux pastilles de
  notes, qui restaient visibles sur les neuf panneaux.
- **Les deux rangées d'onglets sont collantes et de hauteur CONSTANTE.**
  `#subnav` est toujours rendu, groupes à panneau unique compris :
  l'escamoter faisait sauter la page de 63 px et déplaçait sous le curseur
  la barre qu'on venait de cliquer. Ne pas réintroduire
  `#subnav:has(...){display:none}`.
- **État d'URL.** `syncTabsA11y` écrit `history.replaceState('#'+pid)` ;
  `bootFromHash()` lit groupes ET panneaux. **Le panneau l'emporte sur le
  groupe** : `lire`, `accueil` et `ressources` nomment les deux, et le
  groupe renvoyait à sa page de garde. Un hash de panneau désigne aussi un
  élément réel du document, donc le navigateur y saute — on remet en haut
  juste après. Un deep-link `#note=` / `#s=` n'est jamais écrasé.
- **Reprise de lecture** — `SHELL.resume.get/set/clear(workId)`,
  localStorage, sans compte comme les annotations. Elle se fait au
  **chapitre**, pas à la position en pixels : la liseuse recharge son HTML
  à chaque ouverture, une position ne survivrait pas fidèlement, et une
  reprise qui tombe à côté est pire que pas de reprise. La proposition
  s'affiche dans la carte de démarrage (`#resumeSlot`) — **jamais de saut
  d'office**. Sur manuscrits, `renderResume` vit dans l'IIFE de la page :
  il est exposé en `window.renderResume` pour le rappel post-`installShell`,
  qui est dans un autre bloc `<script>`.

**Deux pièges de cascade rencontrés** : un override placé AVANT la règle de
base dans la même feuille perd (`.rd-row` dans reader-tools.css — mettre les
overrides en fin de fichier) ; et le pane sert parfois un CSS d'une édition
en retard, ce qui fait croire qu'une règle ne s'applique pas — buster les
`href` des `<link>` avant de conclure.

**Les trois cartes « Trois idées » sont des portes** (mission
`trois-idees-cliquables`, arbitrage du propriétaire : « l'endroit qui
incarne l'idée ») : sur Capital — profit → simulation Journée de travail
(`goLabo('s-jour')`), prix/valeur → lecture ch. I, salarié libre →
lecture ch. VI ; sur Manuscrits — aliénation → Premier manuscrit
(`loadPart(2)`), propriété privée → Cheminement, humanité → Troisième
manuscrit (`loadPart(4)`). Chaque carte DIT sa destination
(`.cap-idea-cta`) et s'ouvre au clavier (role="link" + Entrée/Espace).

### Ce qui reste hors périmètre

Le détecteur signale encore 58 constats **esthétiques** — filet d'accent sur
l'onglet actif, halos radiaux, capitales des micro-libellés, Fraunces +
Inter, tirets cadratins. Ce sont des choix de DA documentés plus haut, pas
des défauts : ne pas les « corriger ».
Non testé faute d'environnement : lecteur d'écran réel, `forced-colors`,
et tout ce qui exige une session Supabase authentifiée (page Messages,
popovers Messages et Notifications — le motif de modale y est identique,
donc les correctifs de focus s'y appliquent, mais restent à vérifier).


## La page Bibliothèque — « la pièce aux rayonnages » (refonte août 2026)

`oeuvres/bibliotheque.html` (CSS et JS inlinés, motif de `place-publique.html`).
Cible du clic sidebar « Bibliothèque ». **DA sombre-chaude** : son `:root`
redéfinit les tokens du shell comme le fait `/index.html`, sinon
topbar / sidebar / modales resteraient en clair.

**Refonte totale demandée par le propriétaire (août 2026)** : la page n'est
plus un document (portes / fil / corpus empilés) mais **une bibliothèque en
trois dimensions que l'on longe une bougie à la main** — un plan caméra
piloté par le défilement, les livres pour seule navigation. L'ancienne
version « Par où commencer » (panneaux empilés, plume `inkThreads`,
registre) est **remplacée** ; son registre survit comme repli à plat
(voir plus bas). Arbitrages retenus avec le propriétaire : refonte totale
(pas un simple héros 3D), et travelling au défilement (pas de navigation
libre ni de plan d'intro figé).

### La scène (Three.js, `initScene()` inliné)

- **Un rayon = un `readingGroup`** de `bibliotheque.json`, dans l'ordre du
  fichier (seuils → jeune Marx → critique → interventions). Les œuvres du
  rayon, triées par année croissante, tiennent la rangée du milieu — celle
  que la caméra longe. Au-dessus et en dessous : des liasses couchées sans
  étiquette, un décor, **jamais des œuvres** (ne pas leur donner de titre :
  le corpus reste la source unique de ce qui existe).
- **Une œuvre `available` est un livre relié** : cuir (une couleur par
  rayon, `LEATHERS`), dorures, nerfs, titre au dos **de bas en haut**
  (convention française de reliure), `shortTitle` sur le dos, titre complet
  dans le cartel. **Une œuvre `planned` est une liasse ficelée** : kraft,
  deux tours de ficelle, titre à l'encre en Caveat — « en préparation »
  se dit par la matière (pas encore reliée), plus aucun besoin d'opacité.
- **Le signet rouge marque une porte d'entrée** (`reading.entry`), et
  seulement si l'œuvre est disponible — la règle « pas de porte sans
  atelier » de l'ancienne page tient toujours.
- **La bougie est portée** : un seul `PointLight` chaud qui suit la caméra
  (plus une ambiante faible qui débouche). Elle vacille (somme de sinus,
  jamais un battement régulier). Poussière : un petit `Points` qui dérive.
  `scene.fog` couleur du fond — les travées voisines s'estompent.
- **Le défilement est le travelling**, strictement réversible : `p` (0→1
  sur la cale `#bibRun`, hauteur dérivée du nombre de rayons) commande la
  caméra via `camPose()` — plan large (l'intro couvre), approche
  (`T_IN=0.16`), travée par travée à vitesse constante, léger recul final
  (`T_TRAVEL=0.9`). La caméra rejoint sa cible en douceur dans la boucle
  rAF (`1-exp(-dt·7)`).
- **Aller à un livre = écrire la position de défilement** (`scrollToX`,
  `behavior:'smooth'`) : le pilotage reste le scroll, donc réversible, et
  la caméra traverse réellement les rayons intermédiaires. Utilisé par le
  rail (les boutons de rayons en bas), par le clic sur un volume et par
  les relations du cartel.
- **Le cartel** (`.bx3-cartel`, panneau fixe à droite) porte TOUT le
  contenu d'une œuvre : question d'entrée, titre, statut, description,
  concepts, **relations dans les deux sens** (« Avant lui » = after +
  primer ; « Après lui » = calculé en inversant le graphe), readingGuide,
  sourceNote, « Ouvrir l'atelier ». Les relations sont des boutons : clic
  → cartel de l'autre œuvre + la caméra s'y porte. Échap ou clic dans le
  vide ferme. Le livre sélectionné/survolé **se tire de l'étagère**
  (`outT` easé dans la boucle).
- **Étiquette de survol** (`.bx3-tag`) projetée au-dessus du volume
  (titre, année, état, question d'entrée). Les cartouches de laiton des
  rayons (`plaqueTexture`) sont **inclinés vers le regard**
  (`rotation.x=-0.34`) — à plat sur le chant de la tablette, la caméra les
  voyait par la tranche.
- **Rien en dur** : nombre de rayons, rail, comptes, textes de fin — tout
  est dérivé des données, les nombres en toutes lettres (`numFr`). Le
  lede de l'intro dit « rayon par rayon » précisément pour ne pas écrire
  « quatre ».
- Textures texte (dos, liasses, cartouches) redessinées sur
  `document.fonts.ready` — le premier tracé part sur la police système.

### La pièce s'est meublée (mission `bibliotheque-meublee`, août 2026)

Retouches demandées par le propriétaire : plus de lumière (surtout le plan
large), texte d'intro raccourci, et de la vie — objets, lore, animations.

- **Lumière** : ambiante relevée + une `HemisphereLight` chaude, pénombre
  CSS (`.bx3-lamp`) adoucie — le plan large doit se lire SANS attendre la
  flamme. Le fog part à 9,5.
- **Le bougeoir porté se voit** : `makeCandlestick()` (coupelle laiton,
  douille, cire, flamme additive à deux plans croisés + halo), enfant de
  la CAMÉRA (`scene.add(camera)` obligatoire pour que ses enfants
  rendent), coupelle à demi sortie du bas du cadre. Il porte la lumière
  principale — posée un peu AU-DESSUS de la flamme, collée à la cire elle
  la brûlait au blanc. Il **s'incline avec le mouvement** (tilt easé sur
  la vitesse caméra) et la caméra respire à peine (sommes de sinus,
  amplitudes centimétriques). Tout ce qui brûle vit dans le registre
  `flames` — périodes non multiples, une flamme ne bat pas la mesure.
- **La pièce** (`furnish()`, décor jamais données) : tapis de couloir,
  échelle appuyée sur la travée de l'œuvre maîtresse (**`rotation.x`
  NÉGATIVE** pour l'appuyer au meuble — positive, elle tombe vers le
  lecteur), fenêtre au clair de lune à gauche (verre additif + point
  bleu `0x88a7c4` — le froid qui répond à la flamme), et le **bureau
  d'écriture au bout de l'allée** : feuillets, encrier, plume, deux
  tomes, sa chandelle, et le fac-similé du manuscrit ENCADRÉ
  (`TextureLoader` en différé, le cadre vit sans la page si le fichier
  manque — même image que le héros de l'accueil). Le cadrage du plan
  large prend une marge horizontale de 3,4 pour les inclure tous deux.
- **Lore** : une ligne de contexte par rayon (`LORE`, clé = id du
  groupe, silencieuse pour un groupe inconnu) dans le cartouche de
  travée (`.cap-l`, Spectral italique or). C'est du décor éditorial,
  comme le texte d'intro — pas des données.
- **Le plan d'ensemble est un grand-angle** : deux focales (`EST_FOV`
  74 — presque un fish-eye — pour les plans larges de début et de fin,
  `TFOV` 42 pour le travelling), la transition d'approche mélange dolly
  et zoom, et la fin de course est un léger dolly-zoom. `computeFraming`
  calcule la distance À LA FOCALE LARGE. Les plans d'ensemble sont
  suréclairés (`wideK` → ambiante, hémisphérique, lune) : la bougie ne
  redevient la seule source qu'au ras des rayons.
- **La flamme est dessinée, pas dégradée** : couches de blobs radiaux
  étirés (enveloppe orange effilée, corps doré, cœur blanc-crème posé
  BAS, pied bleu à la mèche), un SEUL plan billboard (les deux plans
  croisés montraient leur couture), une mèche sous elle, halo séparé.
  Ne pas revenir aux plans croisés.
- **Trois pièges de cette passe** : (a) le fog LAVE les matériaux
  additifs vers sa couleur — `fog:false` sur tout l'additif de la lune ;
  (b) la **sidebar couvre ~208 px du canvas** : composer le plan large
  au centre du viewport mettait la fenêtre pile dessous — `sbShift`
  (mesuré sur `.sidebar` dans `computeFraming`) recentre la pièce dans
  la zone visible ; (c) un objet ancré en espace-caméra dépend de la
  FOCALE : le bougeoir porté est repositionné chaque image en fonction
  de `camera.fov` (`-tan(fov/2)·z`), sinon le grand-angle le faisait
  flotter en plein cadre.
- **Intro** : lede raccourci (« Marx ne se lit pas dans l'ordre des
  dates… »), lignes qui se posent en cascade (`bx3-rise`). **Fill-mode
  `backwards`, jamais `both`** : l'opacité du conteneur est pilotée par
  le JS au défilement, un fill persistant la lui volerait.

### La feuille volante (mission `feuille-volante`, août 2026)

> **RETIRÉE en octobre 2026, à la demande du propriétaire** (« pour que tout
> soit cohérent et pas trop plein »), avec son verso de fin et le pied de page
> de la bibliothèque. L'introduction n'est plus imprimée sur une feuille : c'est
> un titre discret posé sur la scène en haut à gauche (même gauche et même halo
> que le cartouche de travée — rubrique, titre, une phrase, « Préférer la
> version liste »), qui s'efface au premier défilement. Plus de comptes ni de
> légende, plus de « Revenir à l'entrée » : le rail des rayons reste visible
> jusqu'au bout de l'allée et ramène à l'entrée. La croisée s'ouvre toujours à
> l'arrivée. `PIED_PAGES` de gen-seo n'inclut plus la bibliothèque (elle reste
> dans `AFF_PAGES`). Les deux sections qui suivent (la feuille volante, le texte
> incrusté) décrivent un dispositif qui n'existe plus : ne pas le
> réintroduire.

À l'ouverture de la page, **le vantail de la fenêtre s'ouvre** (groupe
`sash` à charnière gauche — le dormant reste fixe) et un courant d'air
fait s'envoler une feuille qui vient **se figer devant la caméra** :
c'est elle qui porte le texte d'introduction. Le défilement la relance
pendant que la caméra plonge, et elle **revient à la fin, retournée** —
le texte de fin est à son verso (`rotation.y = π`, matériau DoubleSide).

Mécanique, à ne pas casser :

- **Le papier est à la 3D, l'encre au DOM.** La feuille (`sheet`,
  enfant de la CAMÉRA — toute sa chorégraphie est en espace-caméra) est
  un plan texturé ; les blocs `#bxIntro` et `#bxEnd` sont posés sur son
  **rectangle projeté** (`sheetRect()` : 4 coins → `project()` →
  left/top/width/height/font-size en ligne, tout l'intérieur en em).
  Recalculé à CHAQUE image — le texte suit la respiration de la
  feuille. La taille de police est **quantifiée au demi-pixel**, sinon
  le texte se recompose en permanence. Le DOM reste net, cliquable et
  accessible — ne jamais dessiner ces textes dans la texture.
- **L'envol est temporel et ne joue qu'une fois** (`sheetT`, ~3,8 s),
  et seulement si l'on arrive en HAUT de page ; une restauration de
  défilement ou un scroll pendant l'envol le termine d'un coup
  (`sheetDone`). Le départ (scrub sur `p` dans [0.006, T_IN·0.7]) et le
  retour final (scrub sur [T_TRAVEL+0.02, 0.985]) sont, eux,
  **fonctions de la position — réversibles**.
- **`.lit` déclenche l'encre** : la cascade `bx3-rise` de l'intro ne
  part plus au chargement mais quand la feuille s'est posée
  (`landK > .85`). Le texte de fin est gaté par `endO × endK` — il
  n'apparaît qu'une fois la feuille retournée posée.
- **`MeshBasicMaterial` pour le papier, pas Lambert** : à 50 cm de la
  flamme, un matériau éclairé brûlait au jaune uniforme et le grain
  disparaissait. `fog:false` aussi.
- L'intro et la fin sont désormais **encre sur papier** (palette ink
  `#2b1c0e` / `#57432a` / `#8a6420` dans le CSS) — plus de crème sur
  fond sombre pour ces deux blocs. Le vantail reste ouvert ensuite.

### Le texte est INCRUSTÉ dans la feuille (mission `texte-incruste`, août 2026)

Le texte de présentation ne doit pas être posé sur la feuille : il doit y
être imprimé. Deux volets, la police et l'agencement.

**L'encre prend le grain.** Toutes les couleurs du recto et du verso sont
en **alpha** (`rgba(28,16,4,.9)`, `rgba(58,42,22,.88)`…) : le papier
transparaît DANS la lettre, qui hérite donc de son grain, de ses pliures
et de la lumière de la pièce, et fonce dans les creux. **Ne pas tenter de
faire ça en `mix-blend-mode:multiply`** — plus juste physiquement, mais
inopérant ici : `.bx3-intro` porte un `z-index`, donc crée un contexte
d'empilement, et le mélange ne verrait que son propre fond transparent,
jamais le canvas. C'est en plus une lecture de l'arrière-plan à chaque
image, sur un bloc déjà remis en page à chaque image.

**L'agencement est celui d'une page de titre**, centré : rubrique en
capitales espacées entre deux filets, titre sur deux lignes (l'appel
droit, le mot en italique plus grand), **fleuron dessiné en SVG** (filet
rompu par un losange — pas un glyphe Unicode), lede en mesure courte,
comptes en capitales espacées **et en toutes lettres** (`numFr` — un
document n'écrit pas « 12 »), légende en **marques imprimées** (angles
vifs, dos de livre, liasse ficelée, signet) et non en pastilles
d'interface, envoi en italique. Le verso porte la rubrique « Au verso ».

**PIÈGE MAJEUR — jamais de `padding` en % sur la feuille.** Un padding en
pourcentage se résout sur le **bloc conteneur**, et la feuille est en
`position:fixed` : le conteneur est donc le VIEWPORT, pas l'élément.
`padding:8% 10%` valait **144 px de marge sur une feuille de 500** — le
texte était comprimé dans un tiers de la page, ce qui expliquait les
retours à la ligne absurdes de la légende. Tout est en `em`, qui suit la
taille de police que `sheetRect()` dérive de la largeur de la feuille :
la marge reste proportionnelle au papier à toutes les largeurs.

**Correctif d'accessibilité au passage** : `.bx3-ui` ne porte plus
`aria-hidden`. Quand la scène tourne, `#bxFlat` est en `display:none` —
ce bloc porte donc le SEUL texte de la page, et le masquer laissait un
lecteur d'écran devant une page vide. Seule `#bxTag` (l'étiquette de
survol, qui redit le cartel) reste masquée.

### La baie s'ouvre vraiment (mission `fenetre-et-composition`, août 2026)

Deux défauts signalés par le propriétaire, tous deux réels :

1. **Le fond du meuble passait DERRIÈRE la fenêtre.** Le panneau `back`
   de `buildCase()` s'étendait de −3 à `caseW+3` : le vantail s'ouvrait
   donc sur du bois sombre, et la lune n'existait pas. Le fond s'arrête
   désormais au bord gauche du meuble (−0,35 ; il déborde toujours à
   droite, où il sert de fond au bureau), et un **vrai mur percé** prend
   la place à gauche — quatre panneaux autour de l'ouverture
   (`mkWall`), jamais un plan plein.
2. **Le vantail pivotait DANS le mur.** `sash.rotation.y` positif
   envoie le battant vers `−z`. Il est négatif : la croisée bat vers la
   pièce, et l'on voit enfin s'ouvrir ce qui laisse entrer la feuille.

Derrière la baie, **la nuit** : un plan de ciel en retrait (parallaxe —
on regarde dehors, pas un décor collé à la vitre), avec dégradé, étoiles,
lune et halo, et la **silhouette des toits**. `fog:false` comme tout ce
qui est vu par la fenêtre. La vitre du vantail ouvert est retombée à
0,2 d'opacité : à 0,42 elle lisait comme un panneau blanc opaque.

**Typographie de la feuille.** Le texte est imprimé sur un vieux papier
plié : il se compose comme un document, pas comme une interface. Spectral
(la serif de lecture de la maison) pour tout le courant — l'Inter de l'UI
n'a rien à y faire —, Fraunces pour le titre, rubrique en capitales
espacées, filet sous le titre au recto, vignette centrée au verso, ligne
de comptes en italique. Palette d'encre (`#241505` / `#4a3823` / `#8a6420`).

**Une pliure n'est pas un filet.** Tracée en trait simple, elle venait
doubler le filet du titre et se lisait comme une règle typographique de
plus. Les deux pliures (lettre pliée en trois) sont des **bandes ombre +
reflet** — le creux, puis l'arête que la lumière accroche.

### Le repli à plat (`#bxFlat`)

Sous 768 px, en reduced-motion, sans WebGL ou sans THREE — ou **sur
demande** (`#liste`, ou le bouton « Préférer la version liste » de
l'intro) — la page est un **registre à plat** : les groupes de lecture
avec leurs notes, chaque œuvre en ligne (année en folio, statut, porte
d'entrée, description, concepts, relations, « Comment le lire » en
`<details>`, lien atelier). C'est aussi la version des lecteurs d'écran
et des robots. Quand la 3D est active, `#bxFlat` est en `display:none`
(la 3D se pilote au clavier par le rail + Échap ; l'accès complet au
clavier passe par la version liste). Le bouton « Entrer dans la
bibliothèque en trois dimensions » du registre relance la scène
(`location.reload()` si une scène a déjà été démontée par `teardown()`).

**La décision 3D/liste se prend au moment de décider, pas au parse**
(`want3D()` appelée dans `decide()`, rejouée sur `resize`) : la fenêtre
peut ne pas avoir sa taille définitive pendant l'exécution du script —
c'est vrai des onglets pilotés ET d'une fenêtre qu'on élargit. `decide()`
est idempotente (garde `scene3d`).

### Pièges rencontrés sur cette page (à ne pas refaire)

1. **Un `<canvas>` est un élément REMPLACÉ : `position:fixed; inset:0` ne
   l'étire pas.** Il garde sa taille intrinsèque — celle du tampon de
   rendu, ici 2×viewport à cause du pixelRatio — et on ne voyait que le
   quart haut-gauche de la scène. `width:100%; height:100%` explicites
   obligatoires.
2. **`resize()` doit ignorer les tailles nulles.** Un onglet en
   arrière-plan peut annoncer `innerWidth/Height` 0 ; réduire le tampon du
   renderer à 0×0 rend l'écran noir jusqu'au prochain vrai resize.
3. **Le clic porte ses propres coordonnées.** Le raycaster ne doit pas
   dépendre du `ndc` du dernier `pointermove` : au tactile (ou pour tout
   clic synthétique) il n'y a pas eu de survol avant le clic.
4. **Le cadrage du plan large se calcule en distance-pour-contenir**
   (`(H/2)/tan(fov/2)` et `(W/2)/(tan·aspect)`, le plus contraignant
   gagne). Une erreur d'un facteur 2 ici noie le meuble dans le fog.
5. **Pour tester : la sonde, toujours.** Dans un onglet piloté le rAF est
   bridé (la caméra ne rejoint jamais sa cible), les transitions CSS
   gèlent (les fondus d'interface semblent morts) et **les défilements
   `smooth` ne progressent pas du tout** — trois faux bugs. Exposer
   temporairement `{setP, tick, state}`, avancer image par image,
   **retirer la sonde avant le commit**. Des captures entièrement noires
   peuvent aussi n'être que la pane masquée (vérifier
   `document.hidden` et `isContextLost()` avant de « corriger »).

### Sidebar : « Accueil » et « Bibliothèque » sont deux choses

Avant, « Bibliothèque » menait à l'accueil et le site n'avait aucun retour
explicite vers sa page d'accueil. Désormais, dans `shell.js` :

- **Accueil** (`data-act="home"`) → `/`, comme le brandmark. (Ils
  pointaient `/?skip-anim` tant que l'accueil portait l'intro.)
- **Bibliothèque** (`data-act="biblio"`) → `/oeuvres/bibliotheque.html`.

L'entrée correspondant à la page courante prend `.on` **et
`aria-current="page"`**.

**PIÈGE, corrigé en septembre 2026 après avoir vécu longtemps :
Cloudflare Pages sert des URL PROPRES.** La page vit à
`/oeuvres/carnet`, pas `/oeuvres/carnet.html`. Les trois tests de
marquage portaient sur `.html` : ils passaient en local (où
`python3 -m http.server` sert bien le fichier) et n'attrapaient
**rien en production** — aucune entrée n'était jamais mise en avant sur
le site en ligne. `here` normalise donc en retirant l'extension. Tout
nouveau test sur `location.pathname` doit faire pareil, et se vérifier
sur liremarx.com et pas seulement en local. Noter que les pages de
livre ont **elles aussi** un onglet « Accueil » dans leur `sb-work` : c'est
l'accueil de l'œuvre, pas celui du site, et le titre de section au-dessus
(`LE CAPITAL — LIVRE I`) est ce qui les distingue.

### L'ordre de lecture vit dans `bibliotheque.json` (inchangé)

La règle de la **source centrale unique** s'applique toujours : le graphe
n'est PAS codé dans la page. Les deux champs ajoutés pour l'ancienne
version restent le contrat de celle-ci :

- `readingGroups[]` — `{id, label, note}`, quatre groupes : `seuils`,
  `jeune-marx`, `critique`, `interventions`. Un groupe = un rayon.
- `reading` par œuvre — `{group, after[], primer[], entry}` ; `after` et
  `primer` omis quand vides, `entry` quand l'œuvre n'est pas une porte.

`after` = prérequis réel (« à lire après »), `primer` = conseillé sans
obligation — la distinction s'affiche dans le cartel (« à lire après » /
« prépare ») et n'est pas cosmétique : *Le Capital I* est lisible alors
que ses deux `primer` ne le sont pas. Ce qui vient des `readingGuide`
d'origine (Livre II après le I, etc.) et les arbitrages éditoriaux validés
(Grundrisse après Capital I, les trois primer, la Contribution hors de
tout fil) sont documentés dans l'historique git de la version précédente.

## « Place publique » s'appelle désormais « Forum » (sept. 2026)

Demande du propriétaire : partout où le lecteur le lit (sidebar, pied de page,
titre et `<h1>` de la page, accueil, messagerie, compte, mentions légales,
recherche), le libellé est **« Forum »** (« le forum », « du forum », « sur le
forum » dans les phrases) — **et l'adresse aussi** : la page est
`oeuvres/forum.html`, servie à **`/oeuvres/forum`**, entrée de sidebar
`data-act="forum"`. `_redirects` porte deux 301 depuis
`/oeuvres/place-publique` (et sa forme `.html`) : les liens déjà publiés et
leurs `#d=` / `#u=` (le navigateur garde le fragment à travers la
redirection) mènent au forum. **Les noms internes ont suivi** : `SHELL.forum` (jadis `SHELL.commune`),
`#homeForum`, `.hs-forum*`, `forumScrub()` et `html.js-forum` sur l'accueil, et
les cartes d'aperçu du shell en **`.fm-*`** (jadis `.cm-*`, préfixe qui
entrait en collision avec les `.cm-*` des commentaires d'agrégation — ceux-là
restent `.cm-*`). Les règles mortes `.pp-*` / `#placeFull` sont retirées.
`.pf-*` (la page du forum) ne bouge pas. Plus AUCUN « commune » ni « place
publique » dans le code : un nom neuf s'écrit « forum ». Les sections historiques
de ce fichier gardent l'ancien nom et l'ancienne adresse. `shell.js?v=22`, `shell.css?v=13`, `home.js?v=9`.
⏳ Après déploiement : vérifier les deux 301 sur liremarx.com et demander
l'indexation de `/oeuvres/forum` dans Search Console.

## La page Place publique — LE FORUM (refonte août 2026, 3e passe, mission `place-forum`)

`oeuvres/place-publique.html` (CSS et JS inlinés, motif de la page).
**Ce lieu est un FORUM à l'anatomie d'un Reddit** — décision du
propriétaire, 3e passe. Historique des passes, à ne PAS ressusciter :
1re « mur d'affiches » (palissade, réverbère), 2e « table commune »
(feuillets DOM+CSS puis **salle 3D Three.js** complète — table, bancs,
chandeliers, travelling au défilement). La salle 3D a été REMPLACÉE par
le forum (elle reste dans l'historique git, commit d9979d2 et avant) ;
`three.min.js` n'est plus chargé par la page. Le propriétaire a demandé
« une UI/UX proche de Reddit, que ça fasse forum », la DA vivant dans
les détails.

**Anatomie.** Deux colonnes (`.pf-cols` : fil + rail de 300 px, rail
masqué < 1020 px) sous un en-tête sobre. Dans le fil : la carte
« Ouvrir une discussion… » (lance le composeur), la barre collante de
tris (Récentes / Soutenues / Discutées) + filtres par œuvre (chips
comptées, construites sur les DONNÉES), puis les cartes. Une carte =
colonne de soutien à gauche (flèche dessinée + compte), méta (pilule
œuvre, cachet + **signature Caveat**, ancienneté), titre Fraunces,
citation éventuelle (filet rouge gauche — la règle typographique
maison), extrait clampé à 3 lignes, pied (réponses, « Aller au
passage »). Clic sur la carte = la **vue de fil** ; le rail porte
« La place commune » (+ stats) et « Les usages ». Icônes DESSINÉES
(flèche, bulle, va-à) — jamais d'emoji.

**Doctrine (arbitrages explicites du propriétaire) :**
- **On ouvre une discussion depuis la page** (le geste Reddit de base) :
  œuvre obligatoire (toutes celles de bibliotheque.json, planned
  comprises), titre, texte facultatif. INSERT `{id, author_id, work
  (résolu, jamais l'alias), section: 0, body, parent_id: null,
  created}` — **section 0 = discussion générale sur l'œuvre**, aucun
  risque de schéma (la colonne existe), et l'affichage ne montre la
  section que si > 0.
- **Le « titre » n'est PAS une colonne** : c'est la première ligne du
  `body` quand elle fait ≤ 160 caractères (`partsOf()`), dérivée à
  l'affichage. Zéro migration, et les notes nées en lisant restent
  telles quelles partout ailleurs (SHELL.forum, panneau de liseuse).
  Le composeur écrit `titre + '\n\n' + texte` — le contrat boucle.
- **Les soutiens** : un vote d'appui par lecteur et par note, PAS de
  vote négatif (« on appuie une lecture, on n'enterre personne » —
  affiché dans Les usages). Table **`note_votes`** (schema.sql, blocs
  idempotents en fin de fichier — table NEUVE, le piège des tables
  préexistantes ne s'applique pas) : `{note_id text, voter_id uuid
  default auth.uid(), created bigint, pk(note_id, voter_id)}`, RLS
  select ouvert / insert et delete sur son propre vote. **Tant que le
  SQL n'est pas rejoué, la page dégrade** : PGRST205 attrapé →
  `votesOK=false`, comptes cachés, clic → toast (chemin prévu, comme
  la modération à son époque). Bascule optimiste, revert si erreur.
- **Les réponses sont IMBRIQUÉES** : `parent_id` = le parent DIRECT
  (racine ou réponse). Les réponses héritées pointent la racine et
  s'affichent à plat — rien à migrer. L'indentation plafonne à 3
  niveaux (`.pf-kids`, ligne de fil à gauche), au-delà le fil continue
  à plat. **Divergence assumée** : le panneau « Notes partagées » de la
  liseuse ne liste que les réponses DIRECTES à la racine — une réponse
  de réponse n'y apparaît pas.
- **Supprimer** : ses propres notes seulement, et seulement SANS
  réponse (pas d'orphelines) — même policy RLS que `delPublic` du
  panneau de liseuse. Confirmation INLINE, jamais de modale.
- **Modération conservée telle quelle** (SHELL.mod) : signalement avec
  motif facultatif, Masquer/Rétablir pour un modérateur, fils masqués
  visibles ESTOMPÉS (le fetch retire le filtre `hidden=false` si
  `isMod()`), rechargement sur `SHELL.mod.onChange`.

**Navigation.** La vue de fil est routée par le hash **`#d=<id>`**
(pushState + popstate : le bouton retour du navigateur marche, un
deep-link arrive directement sur le fil). Le focus va au titre du fil
(`#pfDetailH`, tabindex -1). `#liste` n'existe plus (le fil EST la
page) ; aucun lien externe ne le visait (vérifié).

**Mécanique.** UN écouteur délégué sur `#pfMain` (`data-act` partout) ;
les brouillons survivent aux re-rendus (`drafts{}` alimenté par
`input`/`change` sur `data-draft`) ; `paintVotes()` met à jour les
compteurs EN PLACE (pas de re-rendu, le focus reste sur le bouton).
Gating d'écriture = `ensurePoster()` (configuré + connecté + pseudo,
sinon toast + modale compte) ; voter ne demande que la connexion.
Reconnexion/déconnexion → refetch (mes soutiens et mes droits
changent) ; le premier appel d'`onChange` (rappel immédiat) est
ignoré.

**Pièges de cette page (à ne pas refaire) :**
1. **Un override média écrit AVANT la règle de base perd** à
   spécificité égale : `.pf-rail{display:none}` (média) vivait avant
   `.pf-rail{display:flex}` (base) et le rail restait visible à
   375 px. Les overrides média vivent en FIN de leur section.
2. **Pas de `.in()` sur mille ids** : lire `note_votes` filtré sur les
   notes affichées ferait une URL de ~36 Ko. À l'échelle du site on
   lit TOUT (limit 5000) et on compte côté client.
3. `atelier.css` pose `scroll-behavior:smooth` : tout `scrollTo`
   programmatique passe `behavior:'instant'` (piège déjà documenté).

**SHELL.forum n'est PAS modifié** (aperçus compacts de l'accueil et
de la bibliothèque, lecture seule, filtrés `hidden=false`). Les
conventions partagées tiennent : `public_notes.work` = id de
bibliotheque.json, alias `'capital'` → `'capital-1'` à l'affichage ET à
l'écriture, jamais de second client Supabase, petits outils dupliqués
(esc/ago/toast). Le portrait Mayall reste l'og:image de la page — ne
pas supprimer ses fichiers.

**À REJOUER dans Supabase** : le bloc `note_votes` de
`supabase/schema.sql`. Tant que ce n'est pas fait, les soutiens sont
inactifs (chemin prévu) ; tout le reste fonctionne.


## La page Messages (mission `messages-page`, septembre 2026)

`oeuvres/messages.html` — **le pendant PRIVÉ de la Place publique** : là-bas
on écrit devant tout le monde, ici à quelqu'un. Elle remplace la modale
Contacts, **supprimée**.

Diagnostic mesuré avant de toucher au code :

- **La même chose portait DEUX NOMS.** La sidebar disait « Contacts »,
  l'icône de la barre du haut et son popover disaient « Messages ».
- **C'était déjà une page déguisée.** Le code s'appelait
  `renderContactsPage()`, les classes étaient `.cv-*` (« contacts view »),
  le lien du popover disait littéralement « Ouvrir la page Contacts → » — et
  cela ouvrait un pavé de 1000 px qui recouvrait tout le viewport, masquant
  au passage l'entrée de sidebar qui venait de l'ouvrir.
- **Aucune URL, donc aucun lien profond** vers une conversation, et le
  bouton retour du navigateur ne servait à rien.
- **Le bouton d'envoi du popover portait `.btn red`**, qui n'existe que dans
  `atelier.css` : sur `/index.html` c'était le bouton gris de l'agent
  utilisateur — le défaut exact corrigé pour Mon compte, encore en place ici.
- **Aucun piège de focus, aucun `_enterModal`** : le shell les avait pourtant
  exposés pour cette modale (c'est écrit plus haut), elle ne les a jamais
  appelés.
- **Tutoiement** partout, quand tout le reste du site est passé au vous.
- **On ne pouvait joindre quelqu'un qu'en tapant son pseudo au caractère
  près.** Aucune découverte : pour un nouveau venu, la messagerie était
  inutilisable.

**Deux arbitrages du propriétaire au lancement :** une page « Messages »
(les conversations sont le sujet, les contacts n'en sont que le moyen), et
la découverte des lecteurs **depuis l'activité publique**.

### Le partage des rôles

**`shell-social.js` possède les données, le realtime et le popover ; la page
ne fait que rendre.** C'est le motif de `SHELL.annotations` avec « Mon
carnet » : la page ne parle JAMAIS à Supabase pour la messagerie. Elle
consomme `SHELL.social.dm` :

```
dm.status()      → {configured, signedIn, named, ready}  (pour dire POURQUOI c'est vide)
dm.contacts()    → [{id, username, avatar, last, unread}]
dm.convo()       dm.messages()   dm.me()   dm.myName()
dm.open(id,nom)  dm.close()  dm.send(txt)  dm.add(pseudo)  dm.refresh()
dm.suggestions() → les lecteurs de la Place publique, moins mes contacts
dm.onChange(cb)  → rappelé à CHAQUE changement de données
dm.ago/ava/esc/toast — les petits outils, pour que la page n'en redéclare pas
```

`emitDM()` remplace les huit `if(modalVisible()) renderContactsPage()` qui
parsemaient le module, et le paramètre `surface` ('pop' | 'page') des
fonctions d'écriture a disparu avec eux.

### La règle qui commande le rendu

**Le squelette est écrit une fois dans le HTML et n'est jamais réécrit.**
Seuls quatre fragments se redessinent : la liste, les suggestions, l'en-tête
du fil, les bulles. **Le composeur est un nœud permanent** — un `innerHTML`
sur son conteneur effacerait le message en cours de frappe à chaque tick du
polling de 15 s ou à chaque message reçu. Vérifié à la mesure : on tape, un
rafraîchissement passe, le texte est toujours là et c'est le même nœud.

**Le fil s'AJOUTE, il ne se réécrit pas** (`seenIds`). Trois raisons, toutes
vécues ailleurs : une région `aria-live` réécrite en entier **relit tout le
fil** à chaque message ; un `innerHTML` remet le défilement en haut, donc
**arrache la lecture d'un vieux message** au moindre tick ; et le nœud du
composeur ne doit pas être détruit. On ne défile en bas que si l'on y était
déjà — et comme un message peut alors arriver hors du champ sans que rien ne
le dise, une pastille **« Nouveau message ↓ »** apparaît (c'est le corollaire
obligatoire de ne pas défiler d'office).

### Deux pièges rencontrés, tous deux vécus

1. **`display:grid` / `display:flex` BAT `[hidden]{display:none}`** — la
   règle de l'agent utilisateur n'a qu'une spécificité d'attribut. Masquer
   `.mg-cols` ne la masquait donc pas : le rail s'affichait sous l'écran
   d'accueil, et ses contrôles restaient dans le parcours de tabulation. Il
   faut `.mg-cols[hidden],.mg-pane[hidden],.mg-thread-pane[hidden]{display:none}`.
   **Tout conteneur à qui l'on donne un `display` et que l'on masque par
   `hidden` a besoin de cette ligne.**
2. **`SHELL.auth.isConfigured()` rend `false` tant que l'import Supabase n'a
   pas abouti**, ce qui est indiscernable d'un vrai « pas de clés ». Au
   premier rendu, la page annonçait donc « Messagerie indisponible » sur un
   site parfaitement configuré. Elle attend maintenant que `SHELL.auth` ait
   parlé (`authSettled`, posé au SECOND rappel d'`onChange` — le premier est
   immédiat et arrive avant `getSession`), avec un filet de 2,5 s. Même
   précaution que la modale Mon compte avec `configured === null`.

### Les détails qui font la page

- **Deep-link `#c=<pseudo>`** (pushState + popstate) : une conversation a une
  adresse, et le bouton retour ramène à la liste. C'est le contrat de la
  Place publique (`#d=<id>`). Un lien profond n'est résoluble qu'une fois les
  contacts chargés : il n'est consommé qu'au premier rendu qui en dispose, et
  si le pseudo n'est pas dans mes conversations on tente de l'ajouter.
- **La découverte** lit `public_notes` (auteur + profil), retire moi-même et
  mes contacts, et en garde douze. **Aucune table ni policy nouvelle** — rien
  de plus que ce que le forum montre déjà. Le brut est mis en cache mais le
  filtrage se refait à chaque appel, sinon un contact ajouté après le fetch
  resterait proposé.
- **Séparateurs de jour** (Aujourd'hui / Hier / le jour de la semaine / la
  date) et heure sous chaque bulle.
- **Sous 900 px, une conversation prend l'écran** (`body.mg-convo`) et le
  lede de la page s'efface : empilées, les deux colonnes obligeaient à
  passer toute la liste avant de lire la réponse.
- **`--const` ne tient pas sur la bulle rouge** (4,26:1 mesuré) : l'heure
  passe à `--ink-soft`. Même famille d'erreur que `--red-text` sur un fond
  déjà teinté, notée pour Mon compte.

### Ce qui a été supprimé

- La modale `#contactsModal` et tout `renderContactsPage` /
  `modalVisible` / `closeContacts` / `avatarOf`.
- Les `.ct-*` et `.cv-*` de `shell.css`, remplacés par **`.msg-send`** — le
  bouton pilule que le popover n'avait pas.
- Dans `capital-1.html` : les blocs `socCss4`, `socCss5`, `socCss6`, la
  moitié `.cv-*` de `socCss2` et de `socCss7`, et la section
  **`#contactsView`** — vide, masquée en dur et peuplée par plus rien depuis
  que Capital consomme `SHELL.social` (6f).
- L'entrée de sidebar `data-act="contacts"` devient `data-act="messages"` et
  mène à la page ; `SHELL.social.showContacts()` est conservé sous son nom
  (c'est l'API que shell.js appelle) mais **navigue** au lieu d'ouvrir une
  modale, et ne fait rien si l'on y est déjà. La sidebar a la même garde :
  recharger la page rouvrirait la conversation à zéro.

### Vérifié

Sonde de contraste sur le rendu : **0 échec** sur cinq états (conversation,
liste vide, pastille de nouveau message, déconnecté, sans pseudo), minimum
**4,56:1** — le blanc sur rouge de la pastille de non-lus, valeur maison.
Aucun texte sous 11,4 px à l'écran, aucune cible sous 24 × 24. Détecteur
statique : **0 erreur** (9 constats, tous de la famille de DA documentée).
Testé à 1280 et 375 px, **zéro débordement horizontal**. Éprouvé : clic dans
le rail → hash écrit ; retour navigateur → liste ; arrivée directe sur
`#c=<pseudo>` → conversation ouverte ; frappe qui survit à un rafraîchissement
(même nœud) ; 30 messages sans doublon après plusieurs `emitDM` ; défilement
tenu en haut quand un message arrive, pastille affichée. Sidebar marquée sur
la page, popover qui mène à la page, et aucune exception JS sur les six pages
qui chargent le shell.

**Découverte validée en vrai** : la liste des lecteurs proposés est revenue
peuplée depuis la base de production (avec leurs photos de profil).

**Défaut ANTÉRIEUR relevé au passage, hors périmètre** : le chargement d'une
section du texte intégral produit une cinquantaine d'erreurs 400 — les images
de formules mathématiques venant de `wikimedia.org/api/rest_v1/media/math/
render/svg/…`. Constaté identique à HEAD.

## Le profil membre est cliquable (mission `profil-membre`, sept. 2026)

Signalé depuis la mission `messages-page` (« le bouton "Voir le profil"
n'existe pas encore ») et redit dans `shell-social.js` (« différés à la
mission annotations ») : le pseudo d'un lecteur, partout où il apparaît sur
la Place publique, était un `<span>` inerte.

**Décision d'architecture, avant d'écrire quoi que ce soit** : où vit la vue
de profil ? Pas une modale — c'est exactement ce que `messages-page` a
supprimé (la vieille modale Contacts : sans URL, sans lien profond, un pavé
qui recouvre tout). Pas une page dédiée `oeuvres/profil.html?u=…` non plus —
la Place publique a déjà le motif exact qu'il faut : `state.view` à trois
valeurs, `#d=<id>` qui ouvre un fil sans quitter la page, pushState/popstate
qui font marcher le bouton retour. **Le profil est le troisième état,
`state.view = 'profile'`, `#u=<id>`.**

**Autonome à `place-publique.html`, rien touché ailleurs.** La page fait déjà
ses propres requêtes Supabase directement (`fetchAll`, `postDiscussion`…) —
ce n'est pas `SHELL.social` qui possède les données du forum. Le profil
suit : `loadProfile(uid)` lit `profiles` (id, username, avatar_url, bio) et
les `public_notes` DE CET AUTEUR (`.eq('author_id', uid)`), filtrées
`hidden=false` sauf modérateur — la même requête que `dm.suggestions()`
dans `shell-social.js`, juste tournée vers un auteur au lieu d'une liste.
Aucune table ni policy nouvelle.

**Seules les discussions RACINES** (`parent_id` null) — pas les réponses :
une réponse n'a pas de citation propre (elle hérite de celle de son
ancêtre), et la profondeur d'un fil n'est pas ce qu'un profil doit montrer.
Le compte de réponses affiché (« 1 discussion ouverte · 3 réponses ») vient
d'une requête séparée `count:'exact', head:true` — motif déjà posé par
`compte-refonte` pour les chiffres de Mon compte.

**Le pseudo+cachet devient un `<button data-act="profile">`**
(`metaHtml()`), avec `data-uid`/`data-uname` — un attribut DISTINCT de
`data-id` (déjà utilisé par le délégué pour retrouver une NOTE dans `byId`) :
les mélanger aurait fait chercher un id de note là où il fallait un id
d'auteur. Le bouton hérite du texte du parent (`.pf-who{font:inherit}`) et
ne change que le fond au survol — visuellement identique à l'ancien `<span>`.
Reproduit partout où `metaHtml` sert déjà : le fil, la vue de fil, les
réponses imbriquées.

**Les notes fetchées pour le profil REJOIGNENT `byId`.** Sans ça, cliquer une
discussion listée dans un profil aurait échoué en silence : `openDetail`
lit `byId[id]`, et un id absent y fait retomber `render()` sur `state.view
= 'feed'` sans un mot — exactement le genre de bug que `resolveDeepLink`
évite déjà côté liseuse en vérifiant l'existence avant d'ouvrir. Les cartes
du profil réutilisent `cardHtml()` tel quel (même select `profiles(username,
avatar_url)` que `fetchAll`, pour que `metaHtml` s'y comporte pareil).

**« Écrire un message » pointe vers `#c=<pseudo>`** (le contrat déjà posé
par `messages-page`), et ne s'affiche pas sur son propre profil
(`isMine({author_id:uid})`, réutilisée telle quelle). Viewing est en
lecture seule — aucun gate `ensurePoster()` : un invité peut voir un
profil comme il peut lire le forum.

**Messages ne fait que POINTER, il ne rend rien.** Un lien
« Voir le profil » dans l'en-tête de la conversation ouverte
(`.mg-conv-head`) construit `/oeuvres/place-publique#u=<id>` — `cur.id` de
`DM.convo()` EST le `profiles.id`/`author_id`, le même contrat des deux
côtés. Dupliquer la vue de profil sur Messages aurait recopié ~250 lignes
pour un gain nul ; un lien suffit, exactement le calcul déjà fait pour ne
pas équiper `SHELL.forum`. Icône ronde 34×34 (taille de `.mg-back`, son
symétrique) sous 560 px — le label texte disparaît, l'`aria-label` reste.

**Vérifié** (production, données réelles via `SHELL.auth.getClient()`) :
clic sur un pseudo → profil peuplé (avatar, bio, cachet+Caveat or,
compte exact) ; clic sur une discussion listée → fil ouvert (byId fusionné) ;
bouton retour du navigateur → `#u=` restauré depuis le cache, sans
re-fetch ; « Écrire un message » → `/oeuvres/messages#c=<pseudo>` exact ;
contraste 0 échec (nom 8,44:1, bio 8,86:1, compte 7,57:1, bouton 15,68:1 —
mesuré sur le FOND PROPRE du bouton, pas celui de la carte, piège déjà
documenté) ; cible tactile 42×108 sous émulation `pointer:coarse` ; 375 px
sans débordement, deux colonnes qui s'empilent ; console sans erreur propre
au code (les deux erreurs de service worker sont le piège déjà documenté de
la pane intégrée, pas une régression).

**Ce qui reste** : un profil n'affiche que les discussions OUVERTES par ce
lecteur, pas ses réponses — cohérent avec la doctrine ci-dessus, mais si un
jour on veut montrer « ce qu'il a dit », c'est une requête `.not('parent_id',
'is',null)` de plus à écrire, avec la même prudence sur la fusion `byId`.


## Shell partagé : atelier.css + shell.css + shell.js (+ shell-social.js)

Toutes les pages (bibliothèque comme livres) partagent :

- `oeuvres/atelier.css` — système visuel (variables `:root`, polices,
  composants éditoriaux : tabs, panel, intro-block, plan-list, btn, etc.).
  **C'est ici que vivent les tokens de la refonte Rouge Internationale**
  décrits ci-dessus — toute nouvelle valeur de couleur/police doit passer
  par une variable de ce fichier, jamais une valeur codée en dur dans une
  page individuelle.
- `oeuvres/shell.css` — coquille visuelle (topbar 44 px sticky avec
  brandmark/recherche/compte, sidebar 208 px avec Bibliothèque/Place
  publique/Mon carnet/Messages/CGU/sb-work, modales compte/RGPD,
  popover messages, toast).
- `oeuvres/shell.js` — injection DOM + comportements minimaux. Expose
  `installShell({workId, workTitle, tabs:[{id, label}…]})`. Une page de
  livre l'appelle avec ses onglets ; shell.js câble alors le sb-work pour
  qu'un clic dispatche vers `window.activateTab(id)` que la page définit.
  Embarque `SHELL.auth` (singleton Supabase + Mon compte) et
  `SHELL.forum` (flux Place publique, lecture seule, monté dans
  n'importe quel conteneur via `SHELL.forum.mount(el, {limit, compact})`).
- `oeuvres/shell-social.js` (optionnel) — module `SHELL.social` :
  messagerie privée (contacts + DM + popover msgBtn + modale
  `#contactsModal` + realtime des `direct_messages`) ET notifications
  (popover notifBtn + pastille notifDot + realtime des `public_notes`).
  Branché par `installShell()` après `SHELL.auth._bootstrap()`. Les
  pages qui veulent la messagerie/notifications doivent charger
  `shell-social.js` **après** `shell.js`.
- `oeuvres/shell-annotations.js` (optionnel) — module
  `SHELL.annotations` + contrat `SHELL.reader.attach()` :
  surlignage + notes privées (local + synchro Supabase) + panneau
  « Mes notes » ; **forum public par passage** (`public_notes`
  ancrées, composer + répondre + flashAnchor) ; **contrat de
  deep-link au passage** (`#note=<id>` ou `#s=N&q=...`). Capital-1.html
  garde sa propre version inlinée jusqu'à `retrait-shell-host` ;
  `manuscrits-1844.html` est la **première page de livre à adopter le
  contrat**.

**Règle realtime.** Un seul canal Supabase `lm-<userid>` par session,
qui multiplexe deux abonnements `INSERT` : `direct_messages` (filtré
sur `recipient_id=eq.<me>`) et `public_notes` (sans filtre `work` —
les notifications agrègent toutes les œuvres ; le filtrage parent/
mention se fait côté client dans `onPublicInsert`). (Dé)branché sur
`SHELL.auth.onChange` (connexion → `ensureRealtime()`, déconnexion →
`teardownRealtime()` + reset état + pastilles effacées). Polling de
secours toutes les 15 s au cas où le canal tomberait (`refreshDM` +
`refreshNotif`). Ne **jamais** ouvrir un second client Supabase —
toujours passer par `SHELL.auth.getClient()` (sinon warning « Multiple
GoTrueClient instances »).

**Notifications multi-œuvres.** `refreshNotif` interroge `public_notes`
sans filtre `work` (réponses à mes notes + mentions @pseudo), agrège
les résultats et limite à 40. Le clic sur une notification résout
`work → path` via `bibliotheque.json` (alias `'capital' → 'capital-1'`
pour les lignes héritées) et navigue vers la page de l'œuvre si elle
est `available`. Le surlignage précis du passage est différé à la
mission `shell-forum-passage` (5b) — qui fermera la boucle des
deep-links en émettant un fragment `#note=<id>` (ou `#s=&q=`) ouvert
ensuite par `SHELL.reader`.

**Contrat liseuse `SHELL.reader.attach`.** Chaque page de livre,
après avoir rendu le texte d'une section, déclare sa liseuse au
shell :

```js
SHELL.reader.attach({
  workId:       'manuscrits-1844',   // = id bibliotheque.json
  section:      curSectionNumber,    // identifiant numérique
  container:    elementContenantLeTexte,
  sectionLabel: 'Premier manuscrit'  // optionnel
});
```

`SHELL.annotations` se branche dessus : applique les surlignages
stockés, câble sélection → surlignage, gère le popup de note et le
panneau « Mes notes » + bouton flottant. La page de livre ne s'occupe
que de **rendre le texte** et d'**appeler attach** à chaque
(re)affichage de section.

**Invariant d'ancrage.** Une annotation est ancrée par texte
(`before / quote / after`), pas par range DOM. Toute liseuse qui rend
le texte d'une section dans un conteneur peut donc réutiliser la même
logique : la retrouvaille du passage se fait par recherche de `quote`
avec contexte (`locate()`).

**Règle table `annotations`.** Le schéma est `{id, work, section,
before, quote, after, color, note, created}`. **Aucun `user_id`
explicite n'est posé à l'INSERT** — un défaut côté base ou un trigger
de policy RLS le pose à `auth.uid()`. Préserver ce comportement à
l'identique côté shell ; si un INSERT échoue depuis une page shell
alors qu'il marche sur Capital, c'est une policy à revoir, pas un
contournement à coder.

**Contrat de deep-link au passage.** Place publique
(`SHELL.forum`) et notifications (`SHELL.social`) ouvrent une
page d'œuvre avec un fragment `#note=<id>` (id `public_notes`).
`SHELL.reader.parseDeepLink()` lit la cible au chargement du module,
`SHELL.reader.resolveDeepLink(workId)` fetch la ligne pour
récupérer `section / quote / before / after` (et suit `parent_id`
si la ligne est une réponse sans citation propre). La page d'œuvre
appelle `resolveDeepLink` dans son `init()`, ouvre la bonne section,
et la prochaine `SHELL.reader.attach()` déclenche `flashAnchor` sur
le passage. Variante explicite supportée :
`#s=<section>&q=<quote>&b=<before>&a=<after>`.

**Forum public par passage.** À chaque `attach()`, le shell
recharge les `public_notes` ancrées (filtrées sur `work=workId`,
`section`, `hidden=false`). Le bouton flottant « Notes partagées »
ouvre un panneau qui liste les notes (top + replies), avec
« Aller au passage », « Répondre » et « Supprimer » (pour mes
propres notes). Composition : sélection dans le texte → bouton
« Partager » dans l'anno-bar → popover avec textarea → INSERT
dans `public_notes` (avec `before/quote/after`). La modération
(`reports`, `hidden`, rôle `moderators`) est **faite** — mission
`moderation-5c`, voir la section « Modération » ci-dessous.

**✅ Le profil membre est cliquable** (mission `profil-membre`,
sept. 2026) — voir « Le profil membre » plus bas.

**Pour ajouter un livre :**
1. Créer `oeuvres/<id>.html` + `oeuvres/<id>.css` + le dossier
   `oeuvres/<id>/{manifest.json, textes/}`.
2. Lier les CSS dans cet ordre : atelier.css → shell.css → propre.
3. Définir `window.activateTab` dans le JS du livre.
4. Charger `shell.js` puis (optionnellement) `shell-social.js`.
5. Appeler `installShell({workId, workTitle, tabs:[…]})` à la fin du body.
6. Ajouter l'entrée dans `oeuvres/bibliotheque.json` (`status:'planned'`
   au début, puis `'available'` quand la page fonctionne réellement).

## Mon compte — le panneau (mission `compte-refonte`, septembre 2026)

Demande du propriétaire : « refaire la section Mon compte, l'enrichir, la
mettre à jour UI/UX et design conformément au reste du site ». Diagnostic
mesuré avant de toucher au code :

- **Sur `/index.html`, le bouton « Se connecter » était le bouton GRIS de
  l'agent utilisateur** — bordure `2px outset` noire, Arial, rayon 0. Le
  panneau utilisait `.btn`, qui n'existe que dans `atelier.css` ; l'accueil
  ne charge que `shell.css`. Le défaut vivait sur la page la plus visitée.
- **Le panneau ne disait rien du compte.** Une carte de 440 px empilait
  identité, pseudo, photo, description, déconnexion et suppression au même
  niveau — sept commandes, aucune hiérarchie — alors que la synchronisation
  des passages est sa seule raison d'être.
- **On ne pouvait pas changer son mot de passe une fois connecté** :
  `updatePassword` n'était atteignable que par « mot de passe oublié »,
  donc déconnecté.
- **`.ac-t.on` était un aplat CRÈME** (`background:var(--ink)`) — l'erreur
  exacte que le socle sombre avait corrigée partout ailleurs.
- **Trois pages portaient une COPIE des règles `.ac-*`** dans leur
  `<style>` (`capital-1.html` en entier, plus deux surcharges sur
  `index.html` et `bibliotheque.html`). À spécificité égale, c'est l'ordre
  des feuilles qui tranchait : le panneau changeait de tête d'une page à
  l'autre.
- **Deux tokens manquaient** au `:root` d'`index.html` et de
  `bibliotheque.html` (`--red-text`, `--line-strong`, `--hover`), et
  `--red-deep` y valait encore `#b5372a`, soit **2,9:1** — les composants
  du shell qui l'emploient (`.fm-go`, `.fm-all`, `.pub-author`,
  `.msg-poplink`, `.ac-err`) y étaient illisibles.

### La forme

Une tête d'identité sur la **surface d'emphase du socle** (dégradé chaud
`150deg,#2c2117,#211a12,#1b150e`, filet or à 20 %, halo radial qui monte du
bas — la bougie éclaire d'en bas), puis **trois destinations** en sélecteur
segmenté, l'actif prenant cette même surface :

- **Profil** — ce que les autres voient : pseudo, description, photo, et un
  **aperçu de la signature telle qu'elle paraît sur la Place publique**
  (cachet + Caveat or), qui suit la frappe **sans re-rendu** — re-rendre
  volerait le focus du champ à chaque lettre.
- **Lecture** — ce que le compte porte : quatre chiffres, la reprise, les
  trois derniers passages (barre à la couleur du surlignage, citation en
  Spectral, note en Caveat), « Ouvrir mon carnet ».
- **Compte** — connexion, changement de mot de passe (déplié à la demande),
  confidentialité, export du carnet, et la **zone de danger** séparée.

**Les chiffres viennent TOUS de Supabase, jamais du localStorage.** Ce
panneau parle du COMPTE, pas de ce navigateur — et c'est aussi ce qui le
rend identique partout : `/index.html`, `bibliotheque.html` et
`place-publique.html` ne chargent pas `shell-annotations.js`, le carnet
local n'y serait pas lisible. Quatre `count:'exact', head:true` sur
`annotations`, `reading_progress` et `public_notes`, lancés **à l'ouverture
de la modale** et non au chargement de la page (la plupart des visites ne
l'ouvrent pas), donc **hors du verrou GoTrue**.

La reprise, elle, reste **locale** — c'est un fait d'appareil, et la
section le dit : « Reprendre sur cet appareil ».

### Ce qui a changé de règle

- **`shell.css` est le système de record du panneau, et tout y est scopé
  sous `#acctView`** (et `#privacyModal`). C'est ce qui le rend indifférent
  à l'ordre des feuilles et aux copies de page. Le bloc `.ac-*` recopié
  dans `capital-1.html` a été supprimé, ainsi que les fragments du même
  ordre dans `socCss7`.
- **Le panneau ne dépend plus d'`atelier.css`** : ses boutons sont les
  siens (`.ac-btn`, `.ac-btn.pri` = la pilule pleine de la maison,
  `.ac-btn.danger`, `.ac-quiet`). Toute nouvelle commande du shell doit
  faire pareil — `.btn` n'existe pas sur l'accueil.
- **Un seul « Enregistrer » pour le pseudo ET la description.** Deux
  boutons d'enregistrement dans la même carte, c'est une chance sur deux de
  cliquer le mauvais.
- **Les messages de GoTrue sont traduits** (`ERR_FR` / `errFr`) :
  « Invalid login credentials » était la phrase la plus vue du site, en
  anglais. Les messages inconnus **passent tels quels** — mieux vaut un
  message anglais qu'un « Échec » qui n'apprend rien.
- **Le panneau et la modale Confidentialité passent au VOUVOIEMENT**, comme
  le carnet, la marge de l'atelier et la bibliothèque. Le compte était le
  dernier îlot de tutoiement.
- **Les deux filets latéraux de 3 px** (`.ac-err`, `.ac-ok`) ont disparu au
  profit d'un liseré complet à rayon 12 — la grammaire d'encart déjà posée
  par `atelier-moderne`.

### Pièges rencontrés

1. **`--red-text` (#e5644f) ne passe PAS sur un fond déjà teinté de
   rouge** : mesuré à 4,33:1 sur `.ac-btn.danger` et 4,44:1 sur `.ac-err`.
   Le rouge clair de la maison (`#f0917f`, celui des pastilles de
   recherche) repasse la barre sans changer la couleur perçue. La règle
   « le rouge du texte passe par `--red-text` » vaut sur `--bg` et
   `--card`, pas sur une surface teintée.
2. **`bibLite()` ne doit pas vivre derrière la garde de cache de
   `loadExtras()`** : à la deuxième ouverture du panneau, les comptes sont
   en cache, la fonction sortait tôt — et la bibliothèque n'était jamais
   chargée, donc ni titre d'œuvre ni lien de passage.
3. **Le panneau est réécrit en entier à chaque rendu** : sans
   `view.focusSel`, le focus retombe sur `<body>` dès qu'on change d'onglet
   ou qu'on déplie un champ. La confirmation de suppression met le focus
   sur **Annuler**, jamais sur le bouton destructeur.
4. **`animation … both` + pane masquée** : les animations CSS y sont gelées,
   la carte reste donc à l'opacité 0 de sa keyframe d'entrée et **toute
   sonde qui filtre sur l'opacité voit une page vide**. Neutraliser
   `animation` ET `transition` avant de mesurer (le piège était déjà
   documenté pour les transitions ; il vaut aussi pour `fill-mode`).
5. Rappel confirmé une fois de plus : sur `capital-1.html` (133 000 px de
   document) **toute capture revient noire**. Le panneau se vérifie à la
   mesure DOM, et à l'écran depuis une page courte.

### Vérifié

Sonde de contraste sur le rendu : **0 échec sur 11 états** (profil,
lecture, compte, mot de passe déplié, zone de danger, messages d'erreur et
de succès, invité, inscription, récupération, confidentialité), minimum
**5,15:1**, aucun texte sous 11 px. Détecteur statique : **0 erreur**, et le
total des cinq fichiers touchés passe de 87 à 86 constats (deux
`side-tab` de moins — les filets de 3 px retirés). Testé à 1280 et 375 px :
**zéro débordement horizontal**, aucune cible sous 24 × 24. Clavier :
flèches et tabindex roulant sur le sélecteur segmenté, `aria-selected`
exact, focus restitué après chaque re-rendu, Échap qui ferme
Confidentialité puis le panneau, `inert` rendu. Console sans erreur sur les
six pages qui chargent le shell (accueil, bibliothèque, Place publique,
carnet, Capital, Manuscrits). Chemins réels testés contre Supabase :
connexion refusée et mot de passe trop court, tous deux en français.


## La liseuse et les formules (mission `formules-sans-images`, sept. 2026)

**`cleanWS()` parse dans un document INERTE (`DOMParser`), jamais dans un
`<div>` détaché.** Un div appartient au document courant : lui poser un
`innerHTML` lance IMMÉDIATEMENT le chargement de toutes ses images, et le
`img` retiré à la ligne suivante n'annule rien — les requêtes sont
parties. Les **quarante-neuf formules du Livre I** réclamaient ainsi
autant de SVG à `wikimedia.org`, aussitôt avortés : autant d'erreurs en
console pour des images qu'on ne voulait pas afficher. Les URL, elles,
étaient parfaitement valides (vérifié : 200) — ne pas partir en chasse
d'une réécriture de `src`. **Toute future manipulation de HTML distant
doit passer par DOMParser.**

**Wikisource sert ses formules sous DEUX formes, et les deux se croisent
dans le Livre I** : (1) une image SVG doublée d'un MathML masqué en ligne
(`style="display:none"`) — le gros du livre ; (2) du MathML natif sans
image, l'élément `<math>` portant LUI-MÊME la classe `mwe-math-element` —
toute la section VI. Un `el.querySelector('math')` ne voit pas la seconde
et l'aurait supprimée : `el.matches('math')?el:el.querySelector('math')`.

Sous la forme 1, le nettoyage faisait **disparaître la formule
entièrement** (image retirée, MathML masqué) — y compris, au chapitre du
taux de la plus-value, les égalités qui en sont le propos. On garde
partout le MathML et on le démasque (`mathWS`) : aucune requête, la
couleur du texte, les trois thèmes de liseuse suivis.

Trois corrections sans lesquelles ce MathML n'est pas lisible :
1. Wikisource enveloppe ses formules dans `\scriptstyle` pour que
   l'IMAGE tienne dans la ligne → `scriptlevel` positif, formule deux
   crans trop petite. On ramène ces `mstyle` à `0`.
2. **MathML Core ne connaît plus les espaces NOMMÉES de MathML 3** : un
   `width="thickmathspace"` y vaut zéro, et « 3 livres sterling 11
   shillings » se rendait en un seul mot collé. Table `MSPACE`.
3. Les accolades des tableaux de la forme-valeur ne sont pas des formules
   mais un **trait** (`\left\}` sur une matrice vide, étirée par
   Wikisource sur les lignes accolées). **Chrome ne met pas en page les
   `<mtable>`** : la matrice y est haute de zéro et l'accolade ne s'étire
   sur rien. Elle est dessinée (`.ws-brace`, SVG `preserveAspectRatio="none"`
   + `vector-effect`), calée en absolu sur la cellule qui porte le
   `rowspan` — **cellule marquée depuis le JS, pas par un `:has()`** :
   une hauteur en pourcentage dans un `<td>` à hauteur automatique ne se
   résout pas de façon fiable (mesuré : cinq lignes sur sept). Sa couleur
   passe par **`--red-deep`**, le seul token rouge que CHAQUE thème de
   liseuse redéfinit (`--red-text` n'existe pas en sépia).

**Vérifié** : huit sections (zéro requête wikimedia, zéro image, zéro
`mwe-math-element` restant, zéro scriptlevel positif, zéro espace nommée) ;
chapitres I (accolades), IX (fractions), XX (MathML natif) et XV (sans
formule) chargés en vrai, console sans erreur, liseuse et annotations
montées, zéro débordement horizontal à 1280 et 375 px ; contraste de
l'accolade 5,12 / 5,74 / 9,26:1 dans les trois thèmes ; `detect.mjs`
20 constats, 0 erreur (niveau d'avant la mission).

**Piège d'outillage ajouté** : les requêtes d'images avortées n'apparaissent
PAS dans `read_console_messages` (elles viennent de la pile réseau, pas de
l'API `console`) — c'est `performance.getEntriesByType('resource')` qui les
montre. Et une ressource tierce sans `Timing-Allow-Origin` rend toujours
`responseStatus:0` / `transferSize:0` : ce n'est pas la preuve d'un échec.

## `capital-1.html` = livre comme les autres

Depuis la sous-mission `retrait-shell-host` (6f), Capital est **un livre
comme un autre** côté UX *et* côté coquille : il consomme `installShell`
+ `SHELL.auth` + `SHELL.reader.attach` + `SHELL.annotations` +
`SHELL.social` + `SHELL.forum` exactement comme `manuscrits-1844.html`.
La recherche partagée (basée sur `bibliotheque.json`) et le bouton
« Nous soutenir » vivent désormais entièrement dans `shell.js`.

**`SHELL_HOST`, `gotoHost` et le routeur de hash de Capital n'existent
plus.** Plus aucun bouton du site ne redirige vers `capital-1.html`
pour activer une fonctionnalité. Compte, Place publique, CGU,
messagerie, notifications, contacts, recherche, soutien — tout
fonctionne **en place**, sur la page courante, quelle qu'elle soit.

Ce qui reste inliné dans `capital-1.html` est **propre à Capital** : le
contenu de l'atelier (intro, plan, modèles, parcours, chronologie,
explorations, glossaire) et la liseuse qui charge le texte intégral
chapitre par chapitre. C'est le rôle attendu d'une page de livre.

**Pour ajouter un nouveau livre** : voir « Shell partagé », point
« Pour ajouter un livre ». Capital n'est plus un cas spécial à étudier.

## Modération (mission `moderation-5c`)

- **Le SQL vit dans `supabase/schema.sql`** (blocs idempotents en fin de
  fichier). PIÈGE VÉCU : les tables `moderators` et `reports`
  EXISTAIENT déjà dans la base (créées à la main au début du projet),
  avec une structure différente de celle qu'on aurait dessinée — un
  `create table if not exists` ne crée alors RIEN et une policy sur une
  colonne supposée explose (« column does not exist »). Toujours
  introspection d'abord (`information_schema.columns`) avant d'écrire
  du SQL pour cette base. Structure RÉELLE : `moderators(id uuid)` — id
  = user_id du modérateur, table remplie À LA MAIN depuis le dashboard
  (pas d'UI d'administration, c'est voulu) ; `reports(id text, note_id
  text, reporter_id uuid, reason, created bigint, resolved)` — le style
  de public_notes : id client, created en millisecondes. RLS : chacun ne
  lit de `moderators` QUE sa propre ligne (test « suis-je
  modérateur ? ») ; `reports.reporter_id` posé par défaut à
  `auth.uid()`, jamais à l'INSERT (règle maison). **À REJOUER dans
  Supabase** — tant que ce n'est pas fait, « Signaler » échoue avec un
  toast d'erreur (chemin prévu).
- **`SHELL.mod`** (shell.js) : `isMod()` SYNCHRONE (cache, pour s'appeler
  en plein rendu), `ensure()`, `onChange(cb)`, `report(noteId, reason)`,
  `setHidden(noteId, bool)`. Le cache se rafraîchit sur
  `SHELL.auth.onChange` **en différé** (`setTimeout 0` — jamais d'await
  Supabase dans un callback onChange, règle deadlock GoTrue).
- **Deux surfaces** (depuis la refonte forum d'août 2026) : le panneau
  « Notes partagées » par passage (shell-annotations.js) et le forum de
  la Place publique — fil ET vue de fil (place-publique.html). Partout :
  « Signaler » sur toute note qui n'est pas la sienne (gating
  `ensurePoster` — toast + modale si déconnecté), motif facultatif dans
  une petite boîte inline ; pour un modérateur, « Masquer »/« Rétablir »
  et les notes masquées visibles ESTOMPÉES avec l'étiquette « Masquée ».
  Le fetch retire le filtre `hidden=false` seulement si `isMod()` ;
  comme le statut arrive en différé, chaque surface s'abonne à
  `SHELL.mod.onChange` pour recharger. (Les crochets 3D `onNoteHidden` /
  `hitMeshes` ont disparu avec la salle.)
- `SHELL.forum` (aperçus lecture seule) reste filtré `hidden=false` et
  sans actions — ne pas l'équiper.
- **Validé en production par le propriétaire** (août 2026, sur la
  2e passe) : SQL rejoué, sa ligne insérée dans `moderators`, puis
  signalement, masquage et rétablissement testés en vrai. La 3e passe
  (forum) reprend les mêmes appels `SHELL.mod` à l'identique.

## SEO technique : les URL réelles, les schémas (mission `seo-urls-reelles`, sept. 2026)

**Le défaut de fond : le site se désignait lui-même par des URL qui
redirigent.** Cloudflare Pages sert des URL PROPRES — mesuré en production,
`/oeuvres/capital-1.html` répond **308** vers `/oeuvres/capital-1`. Or les
cinq entrées du sitemap, tous les `rel="canonical"` et tous les `og:url`
étaient en `.html`. Chaque canonique désignait donc une page qui redirige,
ce qui est exactement ce qu'une canonique ne doit pas faire. C'est le
COUSIN du piège déjà documenté pour `shell.js` (« Cloudflare Pages sert des
URL propres »), qui avait fait échouer en silence le marquage de la sidebar
en production — même cause, autre surface.

**Les deux pages les plus importantes du site n'avaient AUCUNE canonique** :
`capital-1.html` et `manuscrits-1844.html` ne portaient qu'un `og:url`.

Corrigé : les huit pages portent une canonique sans extension, `og:url` est
aligné, et l'`url` du `CollectionPage` de la bibliothèque aussi (elle était
restée en `.html` — un `url` de JSON-LD qui redirige est le même défaut).
**Vérifié en production, pas seulement en local** : les cinq URL du sitemap
et les sept canoniques répondent 200, zéro redirection.

### `tools/gen-seo.mjs` — le sitemap et les Book sont DÉRIVÉS

Comme le FAQPage de l'accueil, et pour la même raison : deux copies d'une
même donnée divergent en silence. Le script lit `oeuvres/bibliotheque.json`
(**source unique**) et récrit (a) le bloc `Book` de chaque œuvre
`available`, (b) `sitemap.xml`. Il n'est **pas** une étape de build — le
site reste statique, Cloudflare ne l'exécute jamais ; c'est un outil de
dépôt, comme `tools/export-chariot.mjs`. On le lance à la main, on commite
le résultat.

```
node tools/gen-seo.mjs           # régénère
node tools/gen-seo.mjs --check   # sort 1 si le dépôt est périmé
```

Il est **idempotent** et **échoue bruyamment** si une œuvre passe en
`available` sans faits d'édition — on ne peut pas publier un Book muet par
distraction. Les titres, descriptions et concepts ne sont jamais recopiés :
ils sont lus. Seuls les faits d'édition absents de `bibliotheque.json`
vivent dans la table `EDITION`, **chacun annoté de l'endroit où il est
VISIBLE dans la page** — un JSON-LD ne doit affirmer que ce que le lecteur
peut vérifier de ses yeux.

Note : `lastmod` vient de `git log` du fichier, donc au moment de la
génération il ignore le commit qui va suivre. Granularité au jour, on
régénère et on commite le même jour — sans conséquence, mais à savoir.

### Ce que les schémas disent, et ce qu'ils TAISENT

`Book` pour Le Capital : Roy traducteur, `bookEdition` (1872-1875, revue par
Marx), `translationOfWork` vers l'original allemand, `isBasedOn` vers
Wikisource — **la source réelle du texte affiché**, celle que `loadSection()`
appelle. Pour les Manuscrits : `dateCreated` 1844 **et** `datePublished`
1932, parce que les 88 ans d'écart sont le fait qui situe l'œuvre. L'auteur
porte `sameAs` vers Wikidata Q9061 (vérifié) : c'est l'ancrage d'entité qui
vaut le plus pour un moteur de réponse.

**Le silence est délibéré sur la licence des Manuscrits.** (Écrit avant la
mission `affaire-palmier`, qui a établi que « Palmier » était une erreur
d'attribution — voir plus bas. Le raisonnement ci-dessous reste juste, seul
le nom était faux.) La page affichait alors
« domaine public », mais la traduction est une
traduction française du XXe siècle — elle n'est pas dans le domaine public
du seul fait que l'original de 1844 l'est. Un `license:` en JSON-LD est une
affirmation juridique lisible par machine : on l'omet plutôt que de l'écrire
sans pouvoir l'établir. `isAccessibleForFree` reste vrai (la page est bien
gratuite). Le Capital garde sa licence : Roy est mort en 1900, sa traduction
est sûrement dans le domaine public. **La mention « domaine public » affichée
sous les Manuscrits reste à vérifier — elle est hors périmètre de cette
mission, mais elle est signalée.**

Et le nom du traducteur est laissé tel que la page l'imprime (« J.-M.
Palmier ») et non « complété » — le schéma ne doit rien affirmer de plus que
ce qui est à l'écran. La mission `affaire-palmier` est allée plus loin : le
nom lui-même étant faux, le champ `translator` a été retiré.

### Le carnet et la messagerie sont HORS du sitemap — c'est un choix

`oeuvres/carnet.html` et `oeuvres/messages.html` n'y sont pas. Déconnecté,
ces deux pages n'ont **aucun contenu à indexer** : elles n'affichent qu'une
invitation à se connecter. Les annoncer dans un sitemap, c'est demander à un
moteur de venir chercher une page vide, et diluer le signal des cinq pages
qui portent vraiment le corpus. Elles restent **crawlables** (`robots.txt`
dit `Allow: /`) et portent **chacune leur canonique** — on ne les cache pas,
on ne les met simplement pas en avant. `oeuvres/index.html` en est absente
aussi : c'est une redirection 301 (voir `_redirects`).

*Suite possible, non faite (décision du propriétaire) :* leur poser un
`noindex` serait le geste cohérent jusqu'au bout. Ça les retire de la
recherche pour de bon — c'est éditorial, pas technique, donc pas tranché ici.

### L'Organization, le `sameAs` et l'homonyme

`sameAs` ne contient QUE le dépôt public du site
(`github.com/maradomarx/lire-marx`, vérifié 200 — le propriétaire a renommé
son compte GitHub `chevallierfabio-hue` → `maradomarx` en septembre 2026 ;
l'ancienne URL redirige, mais les trois liens en dur du site
(`mentions-legales.html`, `index.html`, `a-propos.html`) et le remote git
local ont été repointés directement sur la nouvelle pour ne pas dépendre
d'une redirection). **Ne rien y inventer : un `sameAs` faux est pire qu'un
`sameAs` absent.** Ajouter un profil le jour où il existe vraiment.

**Il existe un homonyme actif : `liremarx.noblogs.org`**, blog savant sur
Marx (recensions, Hegel, ontologie), bien référencé sur les mêmes sujets. Il
dispute la requête de marque et un moteur de réponse peut fondre les deux
entités. Arbitrage du propriétaire : **on ne renomme pas.** « Lire Marx » est
dans le brandmark, le H1 et le suffixe des huit titres de page — renommer
coûterait bien plus que le gain, et un schéma qui nommerait l'entité
autrement que la page mentirait. La distinction passe donc par la
**description** de l'Organization (ce qu'on y FAIT : texte intégral,
appareil en marge, simulations, forum) et par l'**ancrage d'entité**
(`url` + `sameAs`) — pour un moteur, ce sont eux qui séparent deux
homonymes, pas le nom. Ne pas rouvrir sans le propriétaire.

### Rappel

Le FAQPage de l'accueil reste **dérivé du balisage `#questions`** et ne se
récrit jamais à la main (voir son commentaire dans `index.html`). Vérifié
intact après cette mission : les neuf questions du JSON-LD correspondent mot
pour mot au visible. Et Google ne montre plus de résultat enrichi FAQ depuis
août 2023 hors sites gouvernementaux et de santé : ce balisage sert la
**lecture machine**, pas un snippet — ne rien promettre d'autre.

## Le registre de la bibliothèque est SERVI (mission `seo-registre-servi`, sept. 2026)

**Le défaut, mesuré :** `oeuvres/bibliotheque.html` servait **49 mots** et
**pas un seul titre d'œuvre**. Son registre à plat (`#bxFlat`) — celui que
ce fichier décrivait comme « la version des lecteurs d'écran et des
robots » — était en fait **peuplé par JS** (`elFlGroups.innerHTML` depuis
`bibliotheque.json`). « Le Capital », « Grundrisse », « L'Idéologie
allemande » n'existaient nulle part dans le HTML servi.

Nuance à garder : **Google exécute le JS** et finissait par le voir. Les
crawlers des moteurs de réponse (GPTBot, ClaudeBot, PerplexityBot), non —
ils lisent le HTML brut. C'était donc d'abord un défaut **GEO**.

`tools/gen-seo.mjs` pré-rend désormais le registre : **49 → 1 117 mots**,
les douze œuvres, leurs descriptions, concepts, relations et guides.

### La règle qui tient tout : les deux rendus doivent être IDENTIQUES

Le pré-rendu et `renderFlat()` produisent le même balisage, et le JS
réécrit par-dessus. **Vérifié à la mesure : 12 791 caractères de part et
d'autre, zéro divergence.** C'est le prix d'un rendu à deux endroits —
`flatRegister()` dans le script et `renderFlat()` dans la page doivent
bouger ENSEMBLE. Le test d'identité (comparer `#flGroups.innerHTML` au HTML
servi) est à rejouer après toute retouche de l'un des deux.

**Aucun changement visuel** : `.js-bib3d #bxFlat{display:none}` masque le
registre dès que la scène 3D démarre — vérifié, `display:none` et
`getClientRects()` vide en mode scène, registre complet en `#liste`.

### Deux pièges rencontrés

1. **L'échec du `fetch` effaçait le pré-rendu.** Le `.catch` remplaçait
   `#flGroups` par « La bibliothèque n'a pas pu être chargée » — ce qui,
   avec un registre déjà servi dans le HTML, aurait détruit du bon contenu
   pour le remplacer par un message d'erreur. Il est maintenant gardé par
   `data-prerendu` : si le registre est là, on le garde et l'on se contente
   du `console.warn`.
2. **Un garde d'idempotence qui teste le CHANGEMENT au lieu du POINT
   D'INSERTION lève une erreur quand tout va bien.** `if (next === src)
   throw` semblait dire « je n'ai rien trouvé à remplacer » ; il disait en
   fait « le dépôt est déjà à jour ». On teste le point d'insertion
   (`re.test(src)`), jamais le résultat.

### Les liens internes ne passent plus par une redirection

Même défaut que les canoniques de la mission précédente, sur les liens :
`path` de `bibliotheque.json` garde son `.html` (c'est le contrat de la
donnée, on n'y touche pas), mais **les trois endroits qui en font une URL
le retirent** — `href()` de la bibliothèque, `localPath()` de `home.js`
(les cartes du catalogue de l'accueil), et `hrefOf()` de `gen-seo.mjs`.
Plus les quatre liens en dur de `index.html`. **Zéro lien interne en
`.html` dans le HTML du site.**

**~~Reste à faire~~ — FAIT en septembre 2026** (mission
`seo-maillage-interne`) : `shell.js` naviguait encore vers des `.html`
(sidebar, popovers, plus deux vraies ancres — « Ouvrir mon carnet » et
« Voir toutes les notes → », cette dernière montée sur l'accueil et la
bibliothèque). Neuf URL corrigées dans `shell.js` et `shell-social.js`, plus
trois ancres relatives en dur (`carnet.html` sur les deux ateliers,
`bibliotheque.html` sur le carnet). **Il ne reste aucune ancre interne en
`.html` dans tout le site.** Les tests de chemin, eux, acceptent toujours
les deux formes (`/\/oeuvres\/messages(\.html)?$/`) — ne pas les resserrer,
c'est ce qui rend le marquage robuste.

### Le `noindex` du carnet et de la messagerie existait déjà

Posé par la mission `messages-page` (commit 8391ffa). Rien à faire — noté
ici pour ne pas le « redécouvrir » une troisième fois. Leur canonique
coexiste avec le `noindex` : c'est redondant (une canonique dit « indexe
cette URL-ci », le noindex dit « n'indexe pas ») mais sans conséquence
pratique, et ça garde l'URL propre si le `noindex` tombait un jour.

## La vraie 404 (mission `seo-vraie-404`, sept. 2026)

**Le défaut, mesuré en production :** toute adresse inconnue répondait
**200 avec la page d'accueil**.

```
/nimportequoi        → 200 + accueil
/oeuvres/capital-99  → 200 + accueil
/BingSiteAuth.xml    → 200 + accueil
```

C'est un *soft 404*. Un moteur y voit un nombre **infini** d'URL valides et
indexables, toutes avec le même contenu : budget de crawl gaspillé, et un
rapport « Pages » de Search Console qui se remplit d'URL fantômes. Trouvé
par accident en testant si un fichier de vérification Bing existait — il
« existait », comme tout le reste.

Corrigé par un `404.html` à la racine, que Cloudflare Pages sert avec un
vrai statut 404 pour les chemins non résolus.

**Trois contraintes propres à une page d'erreur, à ne pas perdre :**

1. **Tous les chemins sont ABSOLUS.** La page est servie à n'importe quelle
   profondeur (`/x`, `/oeuvres/x/y/z`) : un chemin relatif se résoudrait
   contre l'URL fautive et casserait la feuille de style comme les liens.
   Vérifié : les cinq liens et le `<link>` de polices commencent par `/`.
2. **Elle est autonome** — ni `shell.js`, ni `atelier.css`. Une page
   d'erreur doit s'afficher même quand autre chose ne va pas ; la faire
   dépendre de ce qu'on n'a pas réussi à servir serait absurde. Le CSS est
   inline, seules les polices sont partagées.
3. **`noindex, follow`** — on ne veut pas la voir en résultat, mais les
   liens qu'elle porte restent utiles à suivre.

**Les six constats de `detect.mjs` sur cette page sont tous documentés.**
Deux méritent d'être nommés parce qu'ils reviendront : le `low-contrast`
(`--accent` #d5402f sur `--bg`, 4,1:1) est un **faux positif** — le
détecteur ignore la taille, or le texte concerné est le `em` du `<h1>`,
**mesuré à 48 px**, donc du grand texte, dont le seuil est 3:1. C'est
exactement l'usage de `.hs-h1 em` sur l'accueil. Et le `hero-eyebrow-chip`
(« ERREUR 404 » en capitales espacées au-dessus du titre) est la grammaire
de micro-libellé de la maison (`.hs-sec-label`, .72rem/600/.11em), déjà
signalée comme choix de DA à ne pas « corriger ».

**Si la 404 revenait à 200 après déploiement**, ce ne serait pas le fichier
mais un réglage du projet Cloudflare Pages (routage « single-page
application », qui rabat tout sur `index.html`). Cela se règle au tableau
de bord, pas dans le dépôt.

## Le titre, la description et le logo (mission `titre-description-logo`, sept. 2026)

Demande du propriétaire, à partir de ce que Google affichait : changer le
titre de l'accueil, faire mentionner **le jeu** par la description, et
**donner un logo au site** — le résultat de recherche montrait le globe
générique, faute de favicon.

**Le site n'avait AUCUN favicon.** Aucune balise `rel="icon"` sur les huit
pages, aucun `/favicon.ico` à la racine. C'est ce globe que Google montrait.

### Le logo

> **REMPLACÉ en novembre 2026** (mission `logo-portrait`) : le logo est
> désormais **le portrait de Marx** — la photographie de Mayall (1875,
> `assets/img/marx/face-1875.webp`, domaine public) en **pochoir trois tons** :
> lumières en aplats crème `#f3e9d4`, demi-tons en **trame de points rouges**
> `#d5402f` (points isolés retirés), ombres dans le brun-nuit `#1a140e` (fond
> plat et non dégradé : il divise le poids des PNG par deux). Sous 48 px, la
> trame disparaît et le rouge passe en aplat (une trame à 16 px n'est que du
> bruit). Les versions maskables posent le portrait à 80 % sur fond plein.
> Arbitré après trois tours : le M seul (trop générique), des formes abstraites
> (« trop abstrait, il faut comprendre le lien avec Marx »), puis quatre
> synthèses trame + pochoir — la D. **Il ne vit que sur fond sombre** : inversé
> sur papier clair, le visage devient une tache. Tout se regénère par
> `node tools/logo-portrait.mjs` (planche `tools/logo-portrait.html`, mêmes
> noms de fichiers, donc aucune balise à changer). Ce qui suit décrit l'ancien
> M ; le brandmark texte « Lire·Marx » de la barre du haut n'a pas changé.
> Le portrait sert aussi à **Marx TCG** : la carte de devant du logo de
> `/cartes/` (une `<image>` de `icon-192.png` découpée dans la carte), le
> **dos des cartes** (médaillon serti d'or au milieu de la rosace, « Marx TCG »
> dessous — il remplace le monogramme LM) et le **sachet du booster**
> (`.pq-art`, `icon-512.png` en `mix-blend-mode:screen` : son fond brun-nuit
> disparaît dans le sachet ; il s'arrête au-dessus de « Booster », sinon la
> barbe passe sous le mot).

Le mark reprend **le brandmark** (`Lire`**·**`Marx` de shell.js, Fraunces 900
avec son point rouge) : carré brun-nuit à angles arrondis (18,75 %), dégradé
radial chaud `#241a11 → #130f0a`, **M de Fraunces 900** en crème `#f3e9d4`,
et le **point rouge** `#d5402f` collé à sa droite, sur la ligne de base.
Aucun élément nouveau de vocabulaire : c'est la signature du site réduite à
une lettre.

- **Il est RASTER, et c'est délibéré.** Un M dessiné à la main en SVG
  n'aurait pas été le M de Fraunces ; et rien dans l'environnement ne sait
  extraire un contour de glyphe d'un woff2 (ni fontTools, ni rsvg, ni
  ImageMagick). Le master a donc été rendu **au canvas dans le navigateur**,
  avec la vraie Fraunces locale, à 512 px ; les autres tailles en descendent
  par `sips -Z`.
- **Une seule source pour toutes les tailles, angles arrondis compris.** Le
  masque d'iOS pour l'`apple-touch-icon` arrondit à ~22,5 % — plus que nos
  18,75 % — donc nos coins transparents tombent entièrement dans ce qu'iOS
  découpe : pas d'artefact, pas de rendu carré séparé à maintenir.
- Fichiers : `assets/img/logo/icon-{16,32,48,192,512}.png`,
  `apple-touch-icon.png` (180), et `/favicon.ico` — un conteneur ICO
  assemblé à la main qui **embarque les PNG 16/32/48 tels quels** (format
  Vista+), les 16 et 32 ne servant qu'à ça.
- Les balises vivent dans les **huit** pages (pas `oeuvres/index.html`, qui
  n'est qu'une redirection) et leurs chemins sont **ABSOLUS** : elles servent
  aussi `404.html`, rendue à n'importe quelle profondeur — même règle que ses
  liens.
- `Organization` gagne son `logo` (`icon-512.png`) : c'est ce que Google lit
  pour un panneau de connaissance, pas le favicon.

**Le M occupe 56 % de la boîte, pas davantage.** Vérifié à 16, 20, 24, 32 et
48 px sur fond blanc ET sur fond sombre (canvas `image-rendering:pixelated`,
agrandi ×5 — sans quoi on ne juge rien) : au-delà, il touche les angles
arrondis. Le liseré or essayé autour du carré a été écarté, il boue à 16 px.

### Le titre et la description

- Titre : **« Lire Marx — Le Capital et les Manuscrits, lus et expliqués »**.
- Description : **« Le Capital et les Manuscrits de 1844 en texte intégral,
  l'appareil critique en marge du chapitre — et Le circuit du capital, le jeu
  de la plus-value. »** — 149 caractères, donc le jeu tient **avant la
  troncature** de Google (~155-160). Trois rédactions plus riches
  (« sans prérequis », le forum, les simulations) ont été mesurées à 169,
  179 et 211 : dans toutes, le jeu passait à la trappe.
- **La description ne dit plus « bientôt »** (arbitrage du propriétaire, qui
  branche la v1 du jeu). ✅ **SOLDÉ en septembre 2026** par la mission
  `brancher-le-jeu` : le micro-libellé dit « Le jeu » et le badge
  `En développement` a été supprimé, le jour même où la v1 est passée en
  ligne. La page ne dément plus le résultat Google.
- `og:title` et `og:description` suivent. `og:image` reste le portrait Mayall
  — pour un partage social, un portrait vaut mieux qu'une pastille.

**Pourquoi ce titre, et pas « Atelier numérique pour lire Marx »** (la
première formulation, écartée après mesure) :

- **Le titre disposait de 200 px gratuits.** Google coupe vers 600 px (Arial
  20 px, mesuré au canvas) ; « Lire Marx — Atelier numérique pour lire Marx »
  n'en occupait que **399**, dont une centaine à répéter la marque que le
  chercheur vient de lire dans le nom de domaine. Le titre retenu en fait 509.
- **« Atelier numérique » appartient à Google en France** : *Google Ateliers
  Numériques*, leur programme de formation depuis 2012 (1 M+ de personnes,
  400 partenaires). La formule n'apporte donc **aucune visibilité de
  recherche** — c'est du positionnement, parfait dans un H1 ou un sous-titre,
  cher dans soixante caractères.
- **Le vrai terrain** : sur « lire Le Capital texte intégral », les
  concurrents sont Wikisource, marxists.org, les Classiques de l'UQAC,
  Gallica, Palim Psao, Internet Archive — **tous du texte brut ou du PDF**. On
  ne bat pas Wikisource sur le texte ; on gagne le clic sur ce qu'aucun d'eux
  ne peut écrire, d'où « lus et **expliqués** ».
- **La marque reste en DEUX MOTS.** « LireMarx » en un seul a été proposé puis
  écarté : le H1, le brandmark, le `name` de l'`Organization` et les sept
  autres titres de page disent tous « Lire Marx » (12 occurrences dans
  l'accueil, 0 en un mot), et c'est cet ancrage cohérent qui sépare le site de
  l'homonyme `liremarx.noblogs.org` — lequel occupe déjà le terrain sur
  « par où commencer pour lire Marx ».

### Le nom de site dans Google se lit dans `WebSite`, PAS dans `Organization`

Ajouté en septembre 2026, après que le propriétaire eut constaté que le
résultat Google affichait toujours **« liremarx.com »** au-dessus de l'URL
plutôt que « Lire Marx ». Le site déclarait pourtant `Organization` avec
`"name": "Lire Marx"` depuis cette mission-ci — mais **ce n'est pas la
propriété que Google lit** pour le nom de site.

Ce qu'il faut, et qui est désormais en place :

- un bloc **`WebSite`** avec `name` et `url`, **sur la page d'accueil et
  nulle part ailleurs** — Google ignore un `WebSite` posé sur une page
  interne, et le nom de site ne s'affiche que sur le résultat de la RACINE
  du domaine ;
- **`og:site_name`**, le signal secondaire, sur les six pages qui portent
  des balises Open Graph.

Les autres signaux étaient déjà bons et n'ont pas eu à bouger : le `<title>`
de l'accueil commence par « Lire Marx », le `<h1>` aussi.

Trois choses délibérément ABSENTES du bloc :

- **pas d'`alternateName`** — « LireMarx » en un mot a été explicitement
  écarté plus haut dans cette section, et on n'invente pas un nom que la
  page n'écrit nulle part ;
- **pas de `SearchAction`** — la *sitelinks searchbox* a été retirée par
  Google, ce balisage ne produit plus rien ;
- **pas de second `sameAs`** — la règle « ne rien inventer » vaut toujours.

Le `WebSite` désigne l'`Organization` par **`@id`**
(`https://liremarx.com/#organisation`), ajouté au passage. C'est cet ancrage
d'entité — `url` + `sameAs` + le lien entre les deux nœuds — qui distingue
ce site de son homonyme `liremarx.noblogs.org`, et non le nom, qu'ils
partagent.

**La favicon, elle, n'avait aucun défaut** : `/favicon.ico`, `icon-48` et
`icon-192` répondent 200, sont déclarés en `rel="icon"` aux tailles que
Google exige (des multiples de 48) et rien ne les bloque dans `robots.txt`.
Le globe générique du résultat signifiait seulement que **Google n'avait pas
encore recrawlé** depuis leur mise en ligne. Ne pas « corriger » une favicon
qui marche parce qu'un résultat de recherche est en retard — vérifier
d'abord qu'elle est servie et crawlable.

⏳ **Ces deux changements ne se voient pas tout de suite.** Le nom de site
comme la favicon attendent un recrawl de l'accueil, ce qui peut prendre des
jours à des semaines. Et Google reste libre de préférer le domaine s'il juge
le nom peu clair : le balisage est une demande, pas un ordre.

### Le piège : les balises de favicon ont effacé 779 lignes de Capital

`tools/gen-seo.mjs` remplaçait le bloc `Book` avec
`(?:<!--[^]*?-->\s*)?<script type="application/ld+json">…`. Le commentaire
de tête, optionnel, pouvait **traverser d'autres commentaires** : dès qu'un
commentaire quelconque apparaît plus haut dans le `<head>`, le moteur y
démarre, la paresse rallonge la capture jusqu'au commentaire qui précède
vraiment le script, et **tout ce qui est entre les deux disparaît**. Le
commentaire d'en-tête du bloc favicon a suffi à déclencher ça :
`capital-1.html` a perdu 779 lignes (tout son `<head>`), `manuscrits-1844`
232. Corrigé en interdisant la traversée — `(?:(?!-->)[^])*?`.

**La règle : un motif de remplacement non ancré qui commence par un
commentaire HTML optionnel doit interdire à ce commentaire d'en contenir un
autre.** Et le repère est facile : `--check` disait `PÉRIMÉ` sans raison
apparente juste après un ajout dans le `<head>`.

### Vérifié

`gen-seo.mjs --check` à jour et **idempotent** après correction (« Rien à
faire » au second passage). Les cinq fichiers du logo servis en 200 ;
`favicon.ico` reconnu comme *MS Windows icon resource, 3 icons*. Accueil,
Capital, Place publique et 404 chargées : console sans erreur, les quatre
balises `rel=icon` présentes, Capital intacte (deux destinations, coquille
montée, `Book` et canonique en place). `detect.mjs` sur `index.html` +
`404.html` : **34 constats, 0 erreur** — exactement la somme des bases
documentées (28 + 6). Aperçu du résultat Google reconstitué aux dimensions
réelles, en thème clair et en thème sombre.

## Le poids de l'accueil (mission `perf-poids-accueil`, sept. 2026)

Mesuré en production : **767 Ko, 32 requêtes**, DOM prêt à 506 ms. Rien
d'alarmant, mais **deux gaspillages nets, ~29 % du poids**.

**Avant de chercher un « score » : Lighthouse n'en a pas qui compte.** Son
score SEO est une liste de vérifications (title, meta description, liens
explorables), **pas un facteur de classement**. Les Core Web Vitals, eux,
en sont un — mais **modeste**, et Google les lit dans les **données de
terrain** (vrais visiteurs) : sans trafic, il n'y en a aucune. Ne pas
courir après le chiffre de laboratoire.

### 1. `Bricolage Grotesque` — 75 Ko pour personne

Le plus gros fichier de police du site. Cause : `body{font-family:
'Bricolage Grotesque'…}` dans le `<style>` de tête de `index.html`, **vestige
de l'intro cinématique retirée** (voir « Accueil animé »). CLAUDE.md dit
pourtant depuis le socle sombre qu'**Inter a remplacé Bricolage** comme
police d'interface : c'était la déclaration `body` qui n'avait pas suivi.

Vérifié élément par élément avant de toucher : **24 éléments y résolvaient,
aucun visible** — pour l'essentiel le contenu de la modale RGPD. Le `body`
est passé à Inter.

**Changement visible assumé** : la modale RGPD et la modale Confidentialité
s'affichent désormais en Inter. C'est le comportement VOULU — le vestige
était le bug. Vérifié après coup : `#privacyModal` rend en Inter, le
brandmark reste en Fraunces.

### 2. Three.js ne se télécharge plus quand il ne sert pas

`vendor/three.min.js` (148 Ko transférés) était dans le `<head>` en `defer`,
donc chargé **même sur mobile** — là précisément où les Core Web Vitals se
mesurent — alors que le décor WebGL est coupé sous 768 px et sous
`prefers-reduced-motion`.

La balise a quitté `index.html`. `assets/home.js` porte maintenant
**`withThree(fn)`** : il injecte le script une seule fois, et seulement si
les conditions du décor sont réunies.

**La règle qui rend ça sûr : on appelle TOUJOURS le consommateur**,
chargement ou pas. `heroBg()` et `circuitChariot()` gardent leur
`typeof THREE === 'undefined'` d'origine — si le script n'est pas là, ils se
taisent, exactement comme avant. Aucune de leurs entrailles n'a été touchée ;
seuls les deux points d'appel sont enveloppés (`withThree(heroBg)` dans
`init()`, `withThree(circuitChariot)` dans `circuitScrub()`).

`circuitScrub()` sort déjà tôt (`stat()`) sous reduced-motion, sous 768 px
et sur viewport court : le chariot n'est donc jamais atteint dans ces cas,
et le script encore moins.

**Piège de l'état à trois valeurs.** Un simple drapeau « en cours » ne suffit
pas : après le chargement, une file vidée mais non nulle ferait attendre
indéfiniment tout appelant suivant. D'où `threeState` à **0 / 1 / 2** (pas
commencé / en cours / fini) et non un booléen.

### Vérifié

À **1280 px** : Three.js chargé, `#hero-bg` et `#circuit-bg` dimensionnés
(donc `resize()` a tourné, le décor s'est bien initialisé), contexte WebGL
présent. À **375 px** : **zéro requête** Three.js, page complète, catalogue
rendu. Zéro requête Bricolage dans les deux cas, console sans erreur,
`detect.mjs` **28 constats / 0 erreur** — la base inchangée.

**PIÈGE INTRODUIT PAR CETTE MISSION, puis corrigé — à retenir.** Retirer la
balise `three.min.js` de `index.html` a rendu la page **solidaire** de
`home.js`, qui porte `withThree()`. Or les deux n'ont pas le même cache :

| fichier | `cache-control` |
|---|---|
| `index.html` | `max-age=0, must-revalidate` — toujours frais |
| `assets/home.js` | **`max-age=14400`** — 4 h dans le navigateur |

Un visiteur revenu dans les 4 h recevait donc le **nouvel** `index.html`
(sans la balise) et l'**ancien** `home.js` (sans `withThree`) : Three.js
n'était jamais chargé, décor mort jusqu'à expiration du cache. Constaté en
production, et pas en local — le serveur de test ne pose aucun cache.

Corrigé en versionnant l'URL : `assets/home.js?v=2`. Comme `index.html`
n'est jamais mis en cache, une URL neuve force le rechargement.

**La règle : dès que `index.html` et un actif mis en cache doivent changer
ENSEMBLE, l'actif doit porter une version dans son URL — et il faut bumper
ce numéro.** Ça vaut pour `home.js` comme pour toute feuille ou script que
la page suppose à jour. Le symptôme est trompeur : la page semble correcte,
`init()` tourne, les classes sont posées, mais un morceau ne s'arme jamais.

**Ce que je n'ai PAS touché, volontairement** : les autres polices servent
réellement, l'image du héros est déjà en WebP à 143 Ko, et le HTML est bien
compressé (93 Ko → 28 Ko transférés). Il n'y a pas d'autre gain facile ici.

## Le jeu est branché sur le site (mission `brancher-le-jeu`, sept. 2026)

*Le Circuit du Capital* vivait dans un dépôt séparé
(`~/Desktop/circuit-du-capital`, `github.com/maradomarx/circuit-du-capital`
— compte GitHub renommé `chevallierfabio-hue` → `maradomarx` depuis)
et n'était accessible nulle part depuis le site, qui l'annonçait pourtant
« bientôt » depuis des mois — et dont la **description Google le promettait
déjà au présent**. Il est en ligne.

**Deux arbitrages du propriétaire au lancement :**
1. **Le jeu est construit et COMMITÉ dans le dépôt du site**, sous `jeu/` —
   plutôt qu'un second projet Cloudflare Pages sur un sous-domaine. Un seul
   domaine, un seul déploiement, rien à faire au tableau de bord. Le prix est
   d'environ **6,3 Mo d'actifs construits versionnés**.
2. **On y entre par une vraie page du site**, dans la DA de la maison —
   plutôt que droit dans le jeu. C'est la seule surface indexable des deux,
   et le chez-soi où l'on revient.

### Deux URL, et pourquoi ce découpage

```
/jeu          → jeu/index.html   la page de présentation, ÉCRITE À LA MAIN
/jeu/jouer    → jeu/jouer.html   la partie, IMPORTÉE (ne jamais éditer)
/jeu/assets/  /jeu/draco/        les actifs du build
```

Le jeu **occupe tout l'écran** (`html,body{overflow:hidden}`, `#app` en
`position:fixed`) : il ne peut pas s'embarquer dans une page qui défile, ni
partager la coquille. Il vit donc à côté, et la page est son seuil. Le
découpage `/jeu` + `/jeu/jouer` évite la collision qu'aurait produite un
`jeu.html` à côté d'un dossier `jeu/` — Cloudflare servirait les deux à
`/jeu` et l'arbitrage serait implicite.

### `tools/import-jeu.mjs` — le jeu est un actif importé, pas une dépendance

Comme `export-chariot.mjs` et `gen-seo.mjs` : **ce n'est PAS une étape de
build**, Cloudflare ne l'exécute jamais, le site reste 100 % statique. On le
lance à la main quand le jeu change, on commite le résultat.

```
node tools/import-jeu.mjs             # construit puis importe
node tools/import-jeu.mjs --no-build  # importe un dist/ déjà là
```

Il construit avec `VITE_BASE=/jeu/`, copie `dist/` dans `jeu/` en renommant
`index.html` → `jouer.html`, et **échoue bruyamment** plutôt que de publier
un jeu qui ne chargerait pas : il vérifie que le script est bien référencé
sous `/jeu/`, que la base est inlinée dans le bundle, que les actifs sont
là, et que les deux greffes sont posées. Il écrit `jeu/build.json` (version,
révision, date) — **c'est là qu'on lit quelle version du jeu est en ligne**.

**Deux fichiers du build ne sont pas servis** : les `.map` (4 Mo — on ne
publie pas les sources d'un bundle minifié ; la référence
`sourceMappingURL` est retirée du JS pour ne pas ouvrir un 404 dès qu'on
ouvre les outils de développement), et `draco_encoder.js` (932 Ko — il
ENCODE, le runtime ne fait que décoder).

**Deux greffes sont faites sur `jouer.html`**, et elles n'ont de sens que
sur ce site — d'où leur place dans le script d'import et non dans le dépôt
du jeu, où elles pollueraient un déploiement autonome :
- **`noindex, follow`** — la partie est une application, pas un document.
  C'est `/jeu` qui porte le texte. Même raisonnement que pour le carnet et
  la messagerie.
- **Le lien de retour** (`.lm-retour`, « ← Lire Marx », vers `/jeu`). Le jeu
  est en plein écran sans coquille : branché sur liremarx.com, on y entrerait
  **sans porte de sortie**. Il se pose **en bas à droite, le seul coin que le
  jeu laisse libre** (à gauche le tableau de bord et le journal ; à droite en
  haut l'aide, la formation sociale et l'objectif — vérifié : zéro
  chevauchement), et il emprunte l'habit du jeu (papier, encre, ombre portée)
  parce qu'il se pose sur SON interface et non sur celle du site. Il s'efface
  sous `body.mcinema-on`, comme tout le reste pendant la cinématique.

### Le dépôt du jeu a dû changer — et sans ça, l'import échoue

Le jeu chargeait ses actifs par chemins **absolus** (`'/draco/'`,
`'/basis/'`, `'/assets/hdri/…'`, `'/assets/models/…'`) : servi sous `/jeu/`,
il serait allé les chercher à la racine du domaine et le préchargement aurait
échoué. Ils passent désormais par `import.meta.env.BASE_URL`
(`src/assets/AssetManager.js`), et `base` se règle par la variable
`VITE_BASE` (`vite.config.js`). **Sans la variable, rien ne change** : base
`/`, le `npm run dev` et un déploiement autonome se comportent comme avant.

✅ **Fusionné dans le `main` du jeu** (commit `3862a22`) — la branche
`servir-sous-un-chemin` existe encore mais n'a plus rien à part. Un
`import-jeu.mjs` lancé depuis un dépôt du jeu à jour fonctionne donc
directement ; le garde-fou qui s'arrêtait net reste en place au cas où le
correctif disparaîtrait, et c'est voulu — mieux vaut refuser d'importer que
publier un jeu muet.

### `tools/capture-jeu.mjs` — l'image de la page est reproductible

L'image du héros n'est pas une capture prise à la main : un outil ouvre
`jeu/jouer.html` dans un Chrome piloté (puppeteer-core **emprunté au dépôt
du jeu** via `createRequire` — le site n'a ni `package.json` ni
`node_modules`, et n'en aura pas), sert le site lui-même sur un port
éphémère sans cache, lance une partie, masque **tout** le décorum
d'interface et photographie la scène à **t = 17 s**.

Cet instant n'est pas un hasard : la cinématique vient de s'achever, le
soleil se lève, le chariot est au premier plan lanterne allumée — **le même
chariot que celui qui traverse l'accueil** — et la route aligne derrière lui
la Banque en A, les deux marchés en M, l'Usine en P, l'Entrepôt en M′. C'est
le seul instant où tout cela tient dans un cadre. `--planches` tire une
planche-contact pour en rechoisir un ; ne pas déplacer `at` sans elle.

Sorties : `assets/img/jeu/circuit-plan-large.webp` (72 Ko, servi) et `.jpg`
(296 Ko, repli et `og:image`) — le motif des images d'archive.

### Ce qui a bougé ailleurs

- **La sidebar** : l'entrée `Jeux — à venir`, **désactivée**, devient
  `Le jeu` (`data-act="jeu"` → `/jeu`). Au singulier, comme la section de
  l'accueil : il y en a un. Elle mène à la présentation et **jamais droit à
  `/jeu/jouer`** — six mégaoctets, un clavier obligatoire et rien sur
  téléphone, trois choses qu'il faut avoir dites avant. Le marquage couvre
  `/jeu`, `/jeu/` **et** `/jeu/jouer` : la page vit dans un DOSSIER, donc
  `here` peut valoir l'un ou l'autre. URL propre, sans `.html` — aucune
  raison d'ajouter un 308 à une entrée neuve.
- **L'accueil** : `Le jeu · bientôt` → `Le jeu`, le badge `En développement`
  et sa règle `.circuit-soon-tag` **supprimés**, et la bande mène enfin
  quelque part (`.circuit-go` → `/jeu`). Toute la mécanique d'épinglage est
  intacte (vérifié : `js-circuit`, bande `sticky`, cale de 2 070 px).
- **Le SEO** : `/jeu/` entre au sitemap par `SITE_PAGES` dans `gen-seo.mjs`
  (source unique — ne pas éditer `sitemap.xml` à la main). **Avec le slash
  final, et c'est impératif** : voir le piège 9. `/jeu/jouer` n'y
  est **pas** : application sans contenu, et elle porte son `noindex`. La
  page porte un `VideoGame` en JSON-LD qui n'affirme que ce que l'écran
  montre — gratuit, dans un navigateur, à propos du *Capital* ; pas de note,
  pas d'avis, pas de date de sortie inventée.

### La page elle-même — ELLE PARLE LA LANGUE DE L'ACCUEIL

**Deuxième passe, sur retour du propriétaire** : « trop de texte de
présentation sous le titre, ça rend la page assez moche — s'inspirer
globalement de ce qu'on a fait sur l'accueil pour agencer et animer ». La
première version empilait un pavé de six lignes sous un titre pleine
largeur, puis l'image, puis des sections sans le moindre geste. Refaite.

Elle **ne charge pas `atelier.css`** : comme l'accueil, c'est une page de
site et non un atelier — et `atelier.css` poserait au passage son
`scroll-behavior:smooth`. Elle redéfinit donc les tokens du shell dans son
`:root`, avec le jeu de valeurs **corrigé** de l'accueil (`--red-deep` sur
`#e5644f`, plus `--red-text`, `--line-strong`, `--hover`).

**L'agencement est celui de l'accueil** : un héros en DEUX COLONNES (badge,
titre, UNE phrase, deux pilules à gauche ; la vue du jeu à droite), l'invite
« Faire défiler », puis des sections à la grammaire commune
(`.j-label` / `.j-h` / `.j-lede` aux valeurs exactes de `.hs-sec-label` et
`.hs-sec-h`). Le texte a été divisé : les ledes tiennent en une ligne, les
stations en deux, et « En pratique » est passé d'une liste de paragraphes à
**quatre faits** en colonnes.

**Les gestes sont ceux de `assets/home.js`, repris un par un** — et chacun
dit ce que sa section dit, jamais une décoration :

| section | geste | emprunté à |
|---|---|---|
| tous les titres | l'encre prend, mot à mot | `scrubReveal` (`.rw` / `--wp`) |
| les cinq stations | le fil et la lumière — le circuit est une ROUTE, une lumière la descend et allume chaque station qu'elle atteint | `faqScrub` (`--draw`/`--lit`/`--pass`) |
| le voile | un rideau MONTE et découvre les rapports sociaux, sa barre dorée en ourlet — le mot de la section pris au pied de la lettre | `libraryScrub` (`--dev`/`--bar`) |
| ce que ça devient | les feuillets se posent de biais, décalés, et le numéro prend l'encre après la pose | `doCards` (`--drop`/`--tilt`/`--ink`) |
| la dernière page | elle s'allume, la lueur montant du bas | `closerCandle` (`--lum`) |

**Le pilote de défilement est DUPLIQUÉ, pas partagé** : `home.js` ne se
charge que sur l'accueil, et la règle de la maison est de dupliquer les
petits outils plutôt que de coupler. Tout est piloté par la POSITION, donc
**réversible** — vérifié : on remonte, le fil se range, le voile retombe, la
bande s'éteint. Le JS est **inliné** et non externe : la page n'est jamais
mise en cache, ce qui évite d'emblée le piège du `?v=` documenté pour
`home.js`.

**Le voile est le cœur de la page, et il est vérifié dans le code du jeu** :
il ne s'ouvre pas d'emblée, il se lève à l'écran « le capital est né » —
`unlockVoile()`, à la fin de la phase 0, quand le premier circuit se referme
et que l'argent revient augmenté. Ne pas écrire qu'il faut « un certain
nombre de cycles » : c'est faux.

**La hauteur du héros est PLAFONNÉE à 640 px**, et ce n'est pas un caprice :
l'accueil se permet un héros plein écran parce que son fac-similé fait cinq
cents pixels de haut (4/5) et remplit sa colonne. La vue du jeu est un
**16/9**, large et basse — à `100vh` le contenu ne faisait que 280 px dans
856, soit 294 px de vide au-dessus et 286 en dessous (mesuré). Avec le
plafond et une colonne de droite un peu plus large (`1fr 1.18fr`, sans quoi
l'image est bridée par la colonne et non par son `max-width`), le
remplissage passe de 33 % à **52 %** — l'accueil est à 58 %. Ne pas lui
rendre les 100vh sans changer d'image.

### Pièges rencontrés

1. **Un pseudo-élément posait 245 px de défilement horizontal à 375 px, et
   il était INVISIBLE à l'inspection.** Le halo du héros (`.j-hero::before`)
   fait **620 px en dur** ; une sonde qui parcourt `querySelectorAll('body *')`
   ne voit **pas** les pseudo-éléments, et ne trouvait donc aucun coupable
   alors que `scrollWidth` valait exactement `620`. Le nombre lui-même était
   l'indice. Corrigé par `overflow:clip` sur la section — **`clip` et jamais
   `hidden`**, règle déjà écrite pour `.hw` et `.walk-cards`. Quand un
   débordement n'a pas de coupable, chercher dans les pseudo-éléments et
   comparer `scrollWidth` aux largeurs écrites en dur dans le CSS.
2. **Un rembourrage horizontal incohérent désaligne une bande pleine
   largeur.** Vécu à la première passe, quand la page avait encore un
   conteneur à largeur maximale : la dernière page tombait **36 px à
   gauche** de tout le reste (mesuré). Depuis la 2e passe il n'y a plus de
   conteneur du tout — toutes les sections sont pleine largeur avec le même
   `padding: … clamp(24px,5vw,80px)`, exactement comme l'accueil, et la
   question ne se pose plus.
3. **`detect.mjs` ne résout pas les `clamp()`** : ses trois
   `cramped-padding` sur `.j-voile`, `.j-colonne` et `.j-fin` sont des faux
   positifs — mesurés au rendu, 26/28/28/28 px sur les colonnes et 81 px en
   haut de la bande. `.j-voile` a bien 0 rembourrage, et c'est **voulu** :
   c'est le conteneur en grille dont le `gap` de 1 px DESSINE le filet, ses
   enfants portent l'air.
4. Le `low-contrast` à 4,1:1 est le faux positif déjà documenté pour
   `404.html` : `--accent` sur `--bg`, mais sur du texte mesuré au-delà de
   24 px, dont le seuil est 3:1. Ne pas le « corriger ».

9. **UN DOSSIER REDIRIGE, COMME UN `.html`.** La mission
   `seo-urls-reelles` a posé la règle « les URL n'ont pas d'extension » :
   Cloudflare Pages répond 308 de `/page.html` vers `/page`. Le PENDANT
   n'était écrit nulle part, et je l'ai payé le jour même de la mise en
   ligne — Cloudflare répond aussi **308 de `/jeu` vers `/jeu/`**, parce que
   la présentation du jeu est l'index d'un DOSSIER. La canonique, l'`og:url`,
   l'`url` du JSON-LD, l'entrée de sitemap, le bouton de l'accueil, l'entrée
   de sidebar et le lien de retour du jeu désignaient donc tous les sept une
   URL qui redirige : exactement le défaut que `seo-urls-reelles` avait
   corrigé, reproduit en miroir. **Mesuré en production, pas en local** — le
   serveur de test sert `/jeu` sans broncher, et c'est précisément le piège
   déjà documenté pour le marquage de la sidebar. Corrigé partout ; le slash
   est commenté aux trois endroits qui comptent pour qu'on ne le « nettoie »
   pas au nom de la règle sur les extensions.
   **La règle complète, désormais : une page-fichier se désigne SANS
   extension, une page-index de dossier se désigne AVEC son slash — et l'on
   vérifie sur liremarx.com, jamais sur le serveur local.**

### Vérifié

**Sonde de contraste sur le rendu : 0 échec sur 126 mesures** (coquille
comprise), aucune cible sous 24 × 24, aucun texte à moi sous 11 px. Le
minimum, 4,14:1, est le faux positif documenté — `--accent` sur `--bg`,
mais sur un `em` **mesuré à 58 px**, dont le seuil est 3:1. Les deux états
de chaque élément à deux états ont été mesurés séparément : station éteinte
**8,08:1**, allumée **9,00:1** ; numéro de carte éteint **7,57:1**, encré
**9,00:1**.

**Détecteur statique : 0 erreur**, 15 constats tous dans les familles de DA
documentées (halo radial, lueur dorée du fil, capitales des micro-libellés,
Fraunces + Inter, tirets cadratins, et les `cramped-padding` que le
détecteur produit faute de résoudre les `clamp()` — mesurés au rendu à 90 px
en haut de section et 26/28/28/28 dans les colonnes du voile).

**Le mouvement, position par position** (sonde temporaire, retirée avant le
commit — le rAF est gelé dans l'onglet piloté, sans elle on croit à tort que
rien ne bouge) : le fil se trace de 0 à 1 et allume les cinq stations dans
l'ordre, le voile se lève de 0 à 1 avec sa barre en cloche, les trois
feuillets se posent en décalé, la bande finale monte régulièrement de 0 à 1
sur sa propre hauteur. **Entièrement réversible** — on remonte en haut,
tout se range (`--draw` 0, `--dev` 0, `--lum` 0, feuillets à 0,05).

**Dégradations** : à 375 px, `no-anim no-motion` posés, `js-jeu` absent,
rideau du voile en `display:none`, rail inexistant, tout à l'opacité 1 —
la page est finie et fixe. Zéro débordement horizontal à 1440 comme à
375 px. Console sans erreur.

**Composition** : les colonnes du héros mesurées à 466/550 px, contenu à
52 % de la hauteur du héros (l'accueil est à 58 %), et le titre ne casse
plus après l'article.

### Une partie reprise était injouable (sept. 2026, dépôt du jeu)

Signalé par le propriétaire : à la reprise d'une sauvegarde, plus moyen de
lancer un cycle — le panneau ne s'affiche pas. C'était exact, et la partie
était bloquée pour de bon.

**La cause.** `.formation` est en `display:none` et ne passe à
`display:block` qu'avec la classe `on`. Le SEUL endroit qui posait cette
classe était `enterSocialFormation()`. Une reprise restaure bien
`gameMode='socialFormation'` et `resynchroniser()` REMPLIT le panneau — mais
ne le montre jamais ; et `enterSocialFormation()` ne peut plus rien réparer
puisqu'elle sort d'entrée sur ce même `gameMode`. Le bouton « Lancer le
cycle productif » vivant DANS ce panneau, il n'y avait plus aucun moyen
d'avancer. Le mode Commune était touché deux fois : le panneau n'était pas
montré, et `resynchroniser()` ne le rendait même pas (la garde était sur
`socialFormation` alors que `renderFormationPanel()` dispatche elle-même).

**La règle qui en sort, et elle vaut au-delà de ce bug : SÉPARER ENTRER
DANS UN ÉTAT DE LE METTRE EN SCÈNE.** Entrer narre, débloque, révèle — et ne
joue qu'une fois. Mettre en scène décrit ce que l'écran doit montrer tant
qu'on y est — et doit se rejouer à chaque restauration. Toute fonction
`enterX()` gardée par un drapeau qui pose aussi de l'état d'écran fabrique
ce bug : au retour, le drapeau est déjà posé, la fonction sort, et l'écran
ne se remet jamais. `stageMode()` ne lit que `gameMode`, est idempotente, et
est appelée par les trois chemins.

**Vérifié avec un CONTRÔLE, qui est ce qui rend la démonstration valide** :
le même harnais puppeteer joué sur HEAD reproduit le bug (`display:none`,
bouton hors d'atteinte, panneau de quête resté affiché ; en Commune, `f-age`
disait encore « Atelier »), et sur le correctif tout passe. Puis, sur le
BUNDLE MINIFIÉ servi par le site sous `/jeu/`, avec une vraie sauvegarde
injectée et une reprise par CLIC sur le bouton « Reprendre » : panneau
`formation on`, bouton atteignable, quête masquée, et « Cycle 0 · An 1 » →
« Cycle 1 · An 1 ». Zéro erreur de console.

**Le contrôle du bundle vaut la peine d'être noté** : on peut vérifier qu'un
correctif est bien DANS l'artefact minifié en comptant des marqueurs stables
avant/après (`classList.toggle("on",` 3 → 4, `?"none":""` 0 → 2,
`classList.add("on")` 21 → 20). L'ancien bundle est dans git, il suffit de
le sortir avec `git show HEAD:jeu/assets/<ancien>.js`.

### Ce qui reste

- **La HDRI pèse 4,2 Mo sur les 6,3.** C'est le ciel qui éclaire la scène
  (`industrial_sunset_puresky_2k.hdr`). La passer en 1k, ou en `.exr`
  compressé, diviserait le poids du jeu par deux — mais c'est un arbitrage
  d'actif du dépôt du jeu, pas du site.
- **Le jeu TUTOIE, le site VOUVOIE.** « Commence par déplacer le chariot »,
  « le chariot est ton curseur ». Tout le site est passé au vous depuis la
  mission `compte-refonte`. C'est une passe éditoriale à faire dans le dépôt
  du jeu, sur ses centaines de chaînes — hors périmètre ici, mais l'écart
  s'entend dès la première minute de jeu.
- Le jeu s'annonce encore « prototype 3D v66 » dans son `<title>` et son
  écran de préchargement. La page le dit honnêtement (« c'est une première
  version ») ; si le nom doit changer, c'est côté jeu.

## Le maillage interne, et les URL qui répondent (mission `seo-maillage-interne`, sept. 2026)

Suite directe de `brancher-le-jeu` : le jeu était en ligne mais **atteignable
depuis deux endroits seulement** (la bande de l'accueil, l'entrée de sidebar),
et le site continuait de payer des redirections sur ses propres liens.

### Le serveur de test IMITE désormais Cloudflare — et c'est la vraie leçon

Le piège des URL propres a été payé **trois fois** sur ce dépôt : le marquage
de la sidebar qui ne marchait qu'en local (`seo-registre-servi`), les
canoniques en `.html` (`seo-urls-reelles`), et `/jeu` qui redirigeait vers
`/jeu/` (`brancher-le-jeu`). Chaque fois pour la même raison : **`python3 -m
http.server` sert `/page.html` sans broncher et ne connaît pas les URL
propres**, donc une vérification locale ne prouve rien sur les URL.

Le serveur de test reproduit maintenant les trois comportements de
Cloudflare Pages :

```
/oeuvres/bibliotheque      → sert oeuvres/bibliotheque.html
/oeuvres/bibliotheque.html → 308 vers /oeuvres/bibliotheque
/jeu                       → 308 vers /jeu/        (index de dossier)
```

⚠️ **L'ordre de résolution compte** : `oeuvres/capital-1` est À LA FOIS un
`.html` et un dossier (celui des textes). C'est le **fichier** qui gagne —
vérifié en production, `/oeuvres/capital-1` y répond 200. Un serveur qui
teste le dossier d'abord redirige vers `/oeuvres/capital-1/` et l'on croit à
un bug qui n'existe pas.

L'imitation a été **validée URL par URL contre la production** (dix URL,
codes identiques) avant de servir à quoi que ce soit. Une imitation qu'on
n'a pas confrontée au vrai ne vaut pas mieux que pas d'imitation.

### Plus aucune ancre interne en `.html`

Neuf URL dans `shell.js` / `shell-social.js` (sidebar, popovers, et deux
**vraies ancres** : « Ouvrir mon carnet » et « Voir toutes les notes → »,
cette dernière montée sur l'accueil et la bibliothèque), plus trois ancres
relatives en dur — `carnet.html` sur les deux ateliers, `bibliotheque.html`
sur le carnet. Le « reste à faire » de `seo-registre-servi` est soldé.

⚠️ **La promesse « il ne reste AUCUNE ancre interne en `.html` » était trop
large** : deux avaient survécu à cette mission — les ponts croisés entre les
deux ateliers (`capital-1.html` → `manuscrits-1844.html#anatomie` et son
symétrique). Elles ont été trouvées et corrigées par `maillage-explorable`
(voir plus bas). La leçon n'est pas sur le `.html` mais sur la
VÉRIFICATION : un balayage qui ne regarde pas dans le corps des pages
d'atelier — 130 000 px de document, des ancres au milieu de nulle part — ne
prouve rien. Le contrôle qui a fini par les attraper parcourt les `<a href>`
de CHAQUE fichier, script retiré, sans présumer d'où ils sortent.

Les **tests** de chemin gardent leur `(\.html)?` : ils doivent accepter les
deux formes, c'est ce qui rend le marquage robuste. Ne pas les resserrer.

**Les huit pages qui chargent la coquille ont été revérifiées** — c'est la
règle du projet pour toute retouche du shell, et c'est ce qui l'avait fait
remettre à plus tard. Coquille montée partout, marquage exact partout
(Accueil, Bibliothèque, Place publique, Mon carnet, Messages, Le jeu, et
l'onglet d'œuvre sur les deux ateliers), console sans erreur.

### La FAQ gagne sa dixième question, et sa dérivation devient un outil

**« Qu'est-ce que la plus-value, en clair ? »** — placée juste après la
question qui NOMME la plus-value parmi le vocabulaire à construire. Elle
répond vraiment (force de travail achetée à sa valeur, journée coupée en
travail nécessaire et surtravail, et la plus-value ne sort pas de l'échange
mais de la production), elle cite le chapitre VII et le chapitre X, et elle
porte **les deux seuls liens de la FAQ** : vers le laboratoire et vers le
jeu. C'est le maillage interne le mieux placé du site — une question que
l'on pose vraiment, dont la réponse mène à l'outil qui la démontre.

Le chapitre VII est vérifié dans les données de la page elle-même
(« Production de valeurs d'usage et production de la plus-value », `labo:
's-jour'`), pas supposé.

La cascade de `.hs-faq-list` s'arrêtait au 8e enfant ; elle va jusqu'au 10e.

Et **la dérivation du `FAQPage` vit désormais dans `tools/gen-seo.mjs`** —
voir la règle réécrite plus haut. Elle a été validée en vérifiant qu'elle
reproduisait le bloc existant à l'octet près.

### Le laboratoire renvoie au jeu

`.labo-jeu`, au pied de `#labo` sur `capital-1.html` : « Le même mécanisme,
joué ». Le laboratoire règle chaque loi **dans son bocal**, le jeu les fait
tourner **ensemble** — et sa station « A-M-A′ vs M-A-M » en est le sujet
même. C'est un `<a>` et non un bouton `.lk` comme les autres renvois du
Dossier : **un renvoi qui compte doit être suivable par un robot, pas
seulement cliquable.**

Le style est local à `capital-1.html` parce que le renvoi l'est aussi (le
jeu porte sur *Le Capital*, pas sur les Manuscrits) ; il réutilise
`.strip-lab` et `.btn`, sans nouveau composant.

### Vérifié

`gen-seo.mjs --check` : les cinq dérivations à jour, FAQPage compris, et
idempotent. Détecteur statique sur les trois fichiers touchés : **0 erreur**,
et les bases documentées tenues au constat près — `capital-1.html` reste à
**20**, `index.html` à **27**, `jeu/index.html` à **15**. Contraste du
renvoi mesuré au rendu : 6,44 / 9,45 / 15,68:1, bouton à 118 × 42. Zéro
débordement horizontal. Les dix URL de l'imitation locale alignées sur la
production.

### Ce qui reste, et ce que je n'ai pas fait

- **La bibliothèque ne renvoie pas au jeu, volontairement** : elle présente
  le CORPUS, œuvre par œuvre, et le jeu n'est pas une œuvre. L'y glisser
  aurait brouillé ce que la page dit.
- Le `noindex` du carnet et de la messagerie coexiste avec leur canonique.
  C'est redondant, sans conséquence pratique, et noté ici pour ne pas le
  redécouvrir une quatrième fois.
- Le jeu **tutoie** quand tout le site vouvoie (voir la mission précédente) :
  toujours vrai, toujours une passe éditoriale du dépôt du jeu.

## Ce qui n'a rien à faire dans l'index (`_headers`, sept. 2026)

Question du propriétaire : « qu'est-ce que j'ai d'autre à indexer ? ».
L'inventaire a répondu l'inverse — rien ne manquait au sitemap, mais **cinq
pages traînaient dans l'index sans qu'on l'ait voulu**.

`oeuvres/manuscrits-1844/textes/*.html` : les cinq fragments que la liseuse
des Manuscrits charge en local. Ce sont des `<article>` NUS — pas de `<html>`,
pas de `<head>`, pas de titre, pas de style — et ils répondent **200 en
production**, avec **59 000 mots** de texte. Indexés, ils font des pages
orphelines qui doublonnent `/oeuvres/manuscrits-1844` et lui font
concurrence. Et ils sont **découvrables** : `manifest.json` est servi
publiquement et cite leurs chemins seize fois.

Capital n'a pas ce problème — son texte vient de Wikisource à l'exécution,
et ses fichiers locaux ont été supprimés par `retrait-textes-abreges`.

**Le remède est un `_headers`**, fichier frère de `_redirects` à la racine :
`X-Robots-Tag: noindex` sur les fragments et sur les fichiers de données
(`bibliotheque.json` EST le registre, déjà pré-rendu dans la page — l'indexer
serait se doublonner). Deux règles de fabrication :

- **`X-Robots-Tag` et non `robots.txt`.** Un `Disallow` empêche de CRAWLER,
  pas d'INDEXER : une URL bloquée peut être indexée sans jamais être lue.
  L'en-tête dit « n'indexe pas », ce qui est la demande réelle.
- **Chemins exacts ou joker FINAL.** Un `/oeuvres/*` attraperait les pages
  elles-mêmes. L'en-tête n'a aucun effet sur les `fetch()` de la liseuse,
  qui ne regardent pas les en-têtes de réponse.

**Le principe général, à retenir** : une URL qui répond 200 est indexable par
défaut. Tout ce que le site sert pour SON PROPRE fonctionnement doit le dire.
Avant d'ajouter une page au sitemap, se demander d'abord ce qui y est déjà
sans avoir été invité.

### ✅ L'AFFAIRE PALMIER, soldée (sept. 2026, mission `affaire-palmier`)

`oeuvres/manuscrits-1844.html` affichait « traduction J.-M. Palmier ·
domaine public ». **Les deux étaient faux**, et l'enquête a été tranchée par
un document que le site sert lui-même.

**La preuve est dans `oeuvres/manuscrits-1844/textes/note-traducteur.html`.**
Cette note est signée **« E. B. »** et décrit un travail établi d'après
l'édition MEGA de 1932, achevé après des corrections reçues de l'Institut du
Marxisme-Léninisme de Moscou **au printemps 1961**. Jean-Michel Palmier, né
en 1944, avait alors **dix-sept ans** : ce n'est pas lui, et la question est
close.

**Et la licence ne dépend pas de l'identification** — c'est le point élégant
de l'affaire. Une traduction achevée après 1961 ne peut pas être dans le
domaine public en 2026&nbsp;: il faudrait que son auteur soit mort avant
1956 (vie + 70 ans en France). L'original de Marx est libre&nbsp;; **sa
traduction ne l'est pas du fait de l'original**. On n'a donc pas eu besoin
de savoir qui est « E. B. » pour savoir que la mention était fausse.

**Ce qui a été corrigé** :
- la ligne d'identité de l'atelier → « Karl Marx · écrits en 1844, publiés en
  1932 · traduction française · Marxists Internet Archive » ;
- le `sourceNote` de `bibliotheque.json`, qui dit maintenant la provenance
  ET le statut (affiché au cartel de la bibliothèque) ;
- `translator: 'J.-M. Palmier'` **retiré** de la table `EDITION` de
  `gen-seo.mjs` — donc du `Book` en JSON-LD. Le `license` n'y avait jamais
  été mis, et c'était le bon réflexe.

**Le nom a d'abord été laissé VIDE**, l'identification n'étant qu'une
inférence — remplacer un nom invérifié par un autre aurait refait l'erreur
qu'on corrigeait.

**Puis il a été ÉTABLI, et rendu** (mission `bottigelli`, le même jour). Le
catalogue de la BnF donne&nbsp;: *Œuvres complètes [7], Manuscrits de 1844,
économie politique et philosophie*, traduit par **Émile Bottigelli
(1910-1975)**, 1962. Cela confirme exactement ce que la note « E. B. »
laissait attendre. Le nom est donc de retour sur la ligne d'identité, dans
le `sourceNote` et dans le `translator` du `Book` — **un traducteur a droit
à son nom.**

### Il n'existe AUCUNE traduction française libre — recherche faite

Question du propriétaire, et la réponse est nette. Le texte n'a été publié
qu'en **1932, en allemand**&nbsp;: toute traduction française lui est
postérieure, et pour être libre en France il faudrait que son traducteur
soit mort avant 1956. Relevé au catalogue de la BnF&nbsp;:

| traduction | traducteur | mort | domaine public |
|---|---|---|---|
| **1962** | Émile Bottigelli | 1975 | **2046** |
| 1972 / 2007 | Kostas Papaïoannou | 1981 | 2052 |
| 1996 / 2008 | Jacques-Pierre Gougeon | vivant | — |
| 2007 | Fischbach (Vrin) | vivant | — |

**La plus ancienne traduction française est de 1962.** Deux fausses pistes
écartées au passage, pour qu'on ne les reprenne pas&nbsp;:

- **Wikisource n'a rien** — l'auteur Karl Marx n'y porte que *Le Capital*
  (Roy/Lachâtre 1872). Or Wikisource n'héberge que du libre&nbsp;: son
  silence est un signal.
- **Costes/Molitor ne l'a jamais traduit.** La série *Œuvres philosophiques*
  (1927-1947) va du tome I au tome IX, et ses tomes VI et VII sont
  *L'Idéologie allemande*, pas les Manuscrits. La piste était bonne — une
  traduction des années 1930 aurait pu être libre — mais elle n'existe pas.

Donc **rien à substituer avant 2046**. Ne pas relancer cette recherche&nbsp;:
elle est faite, et la conclusion ne changera pas d'ici là.

### ✅ BOTTIGELLI — ARBITRAGE RENDU (sept. 2026) : ON NE CHANGE RIEN

Le site sert **60 005 mots** de la traduction d'Émile Bottigelli, protégée
jusqu'au 1er janvier **2046** — mesuré fragment par fragment, c'est l'œuvre
entière. Le `noindex` posé sur les fragments (mission `_headers`) réduit la
découvrabilité, il ne change rien sur le fond, et aucune exception ne couvre
la reproduction d'une œuvre complète.

Deux issues avaient été identifiées — demander l'autorisation aux Éditions
sociales, ou cesser de servir le texte et renvoyer au MIA. Une troisième,
« ne servir que des extraits », a été nommée pour être écartée : c'est encore
de la reproduction, elle ne change pas le régime et coûte quand même la
lecture continue. **Le propriétaire a tranché : on garde l'état actuel, en
connaissance de cause.** Ne pas rouvrir la question sans lui.

Ce qui fonde l'arbitrage, et qu'il faut préserver si l'on touche à ces
pages : le site est **gratuit, sans publicité**, la traduction et le
traducteur sont **nommés partout**, le `sourceNote` affiché au cartel de la
bibliothèque dit en toutes lettres que le texte **n'est pas dans le domaine
public**, les fragments sont en `noindex`, et le retrait tient en un commit
si les Éditions sociales le demandaient. **Ne pas dégrader ces cinq points.**

Le coût de l'option « cesser de servir », mesuré, pour mémoire : les
Manuscrits perdraient leur liseuse (9 parties), le surlignage, les
annotations, le suivi de lecture, la marge qui suit la partie, la recherche
plein texte, **et les quinze liens de citation de
`/glossaire/travail-aliene`**, qui pointent dans la liseuse. Resteraient les
résumés, les instruments, le cheminement, la chronologie, le glossaire et les
sept pages de notion — la valeur propre du site, qui ne dépend pas du texte.

Le Capital n'est pas concerné&nbsp;: Roy est mort en 1900, et le texte vient
de Wikisource.

**⚠️ ET LA PAGE `travail-aliene` N'EST PAS UN POINT DE RISQUE** — elle a
longtemps été listée comme tel ici, à tort, sur une impression et non sur une
mesure. Ses vingt-quatre citations font **229 mots au total**, médiane
**9 mots**, la plus longue **19** : **0,38 % de l'œuvre**, 10 % de la page,
tissées dans un essai critique avec leur source nommée. C'est le cas d'école
de la **courte citation** (art. L122-5 3° a du CPI). Sa différence avec les
autres pages des Manuscrits, qui paraphrasent, est une question de
**cohérence éditoriale**, pas de droit. Ne pas « corriger » cette page.
(Rappel de méthode : une inquiétude qui n'a pas été chiffrée n'est pas un
constat — celle-ci a survécu à plusieurs missions sans que personne compte
les mots.)

### Le lien de source tenait une promesse vide

Trouvé en passant, même famille&nbsp;: les cinq fragments affichaient « Le
bouton “Ouvrir la source” permet de comparer avec la page source » — or
**aucun code ne lit `data-source`**, et ce bouton n'existe nulle part. La
phrase promettait un contrôle absent.

Corrigé en tenant la promesse plutôt qu'en la retirant&nbsp;: la mention
porte maintenant un **vrai lien** vers la page MIA, plus la mention de
licence. Les cinq URL répondent 200 (vérifié) — c'est l'URL d'index que
j'avais devinée pour les tester qui n'existait pas, pas les leurs. **Se
méfier d'un 404 obtenu sur une URL reconstruite&nbsp;: tester celle que le
document donne.**

## L'abécédaire de Marx (mission `glossaire`, sept. 2026)

`/glossaire` — **une page indépendante, globale, alphabétique**. Le site
contenait 82 fiches de concept rédigées et **aucune n'avait d'adresse** :
elles vivaient derrière les onglets des ateliers.

**Arbitrage du propriétaire, rendu en cours de mission** (la première version
était un glossaire du *Capital* rangé par mécanisme) : « plutôt que des
glossaires par œuvre, un glossaire global de Marx, genre un abécédaire des
concepts, dispo comme page indépendante ». Trois conséquences, à ne pas
défaire :

1. **Global** — les deux œuvres, dans la même liste. 75 fiches de Capital
   plus 7 des Manuscrits, ces dernières avec leur **terme allemand**
   (*Vergegenständlichung*, *Gattungswesen*…).
2. **Alphabétique** — on cherche un mot comme on cherche un mot. L'ordre
   logique de Marx, qui était le classement de la première version, n'est
   pas perdu : il est **descendu sur chaque fiche**, en renvoi (« Le
   Capital · Journée de travail → »).
3. **À la RACINE** — `/glossaire` et non `/oeuvres/glossaire`, qui la ferait
   lire comme dépendante d'une œuvre. Et c'est un **fichier**, donc pas de
   redirection de dossier : le piège de `/jeu` ne se rejoue pas.

### UNE page, et non quatre-vingt-deux — c'est mesuré

Tentant, et faux. Les fiches de Capital font **846 mots à elles toutes,
médiane ONZE mots** : ce sont des légendes de schéma, pas des articles.
Quatre-vingt-deux pages de onze mots seraient du **contenu mince**, ce que
Google sanctionne — le site y perdrait au lieu d'y gagner. La page fait
**1 470 mots visibles**, ce qui la met largement hors de cette zone.

**Le jour où une notion mérite sa page, c'est qu'on aura écrit trois cents
mots dessus.** Ce sera un travail d'écriture, pas de génération. Ne pas
« éclater » le glossaire sans avoir d'abord écrit la matière.

### Tout est DÉRIVÉ, et les deux sources n'ont pas la même forme

`tools/gen-seo.mjs` lit les deux ateliers — jamais de recopie :

| source | forme | contenu |
|---|---|---|
| `capital-1.html` `CONCEPTS=` | **objet** groupé par station | 75 fiches `{t,d,f}` |
| `manuscrits-1844.html` `CONCEPTS=` | **tableau** plat | 7 fiches `{t,de,def}` |

D'où `litteralJS(src, nom, ouvrant)` : le même extracteur compte les
accolades **ou** les crochets selon ce qu'on lui demande. Les libellés de
groupe viennent des **onglets** des pages (`data-sub`, `data-x`), jamais
réécrits.

**La clé de tri ignore l'article de tête ET la ponctuation.** Un index range
« Le hiéroglyphe social » à H, pas à L. Et sans le second nettoyage,
« Le « prix du travail » » et « ΔA — plus-value » tombaient dans un panier
« # » au lieu de P et de A — le guillemet et le delta comptaient comme
première lettre.

**Aucun lien de chapitre n'est fabriqué.** Le contrat de deep-link connaît
`#labo`, `#explore`, `#chrono` et `#s=&q=` — rien par chapitre. Les
chapitres sont donc **nommés**, pas liés. Inventer une URL serait pire que
ne rien lier.

### Le filtre est une commodité, pas la page

Les 82 notions sont dans le HTML servi, lisibles sans une ligne de script :
c'est ce qui les rend indexables et citables. Le champ de filtre n'apparaît
donc **que si le JS tourne** (`hidden` retiré par le module) — sinon on
afficherait un contrôle mort. Il indexe une fois, sans accents ni casse,
masque les lettres devenues vides, et annonce le résultat par
`SHELL.announce`.

**Les renvois de fiche sont des liens EN LIGNE** dans une phrase : leur
hauteur est celle de la ligne, donc sous 24 px. **WCAG 2.5.8 exempte
explicitement ce cas** (« la cible est dans une phrase, ou sa taille est
contrainte par l'interligne du texte qui n'est pas une cible »). Ne pas les
transformer en boutons pour satisfaire une sonde qui ignorerait l'exception
— c'est écrit dans le CSS à côté de la règle.

### Vérifié

`gen-seo.mjs --check` : six dérivations à jour et idempotentes, glossaire
compris. Sonde de contraste sur le rendu : **0 échec sur 559 mesures**,
minimum 4,14 (le faux positif documenté — `--accent` sur `--bg`, mais sur un
`em` mesuré à 50 px, seuil 3:1), aucun texte à moi sous 11 px, aucune cible
trop petite hors liens en ligne. Détecteur statique : **0 erreur**, 5
constats tous documentés, et `index.html` reste à **27**. Testé à 1280 et
375 px : zéro débordement, une colonne, alphabet intact. Filtre éprouvé
(« travail » → 32 notions sur 12 lettres, « ALIENE » sans accent ni casse →
4, « zzz » → message de vide, champ vidé → les 82 reviennent). 82 ancres
uniques, `DefinedTermSet` à 82 termes.

### Le lexique — `oeuvres/lexique.json` (sept. 2026)

Les fiches des ateliers sont des **légendes de carte** : onze mots de
médiane, faites pour tenir sous une icône dans `.ccard`. Le glossaire, lui,
doit **définir**. Deux métiers, donc deux champs — et surtout **on n'allonge
pas `CONCEPTS`**, ce qui déformerait les cartes de l'atelier. Vérifié :
`capital-1.html` n'a pas changé d'un octet.

`oeuvres/lexique.json` ne porte QUE ce que `CONCEPTS` n'a pas : une
définition longue et le terme allemand. Aucune recopie. Résultat mesuré :

| | avant | après |
|---|---|---|
| définition moyenne | 11 mots | **27 mots** |
| termes allemands | 7 (Manuscrits) | **69 sur 75** |
| mots visibles de la page | 1 470 | **3 235** |

**Trois règles de fabrication :**

- **La clé est le titre, suffixe de station retiré** (« Capital constant »
  et non « Capital constant (c) »). `gen-seo.mjs` **échoue** si une clé ne
  correspond à aucune fiche : c'est ce qui rattrape un renommage dans
  `CONCEPTS`, qui sinon perdrait la définition en silence.
- **L'allemand n'est donné que s'il est CANONIQUE chez Marx.** Les intitulés
  éditoriaux du site (« Les contre-mondes », « Le passage de relais ») et la
  condition d'équilibre n'en ont pas — on n'invente pas d'allemand pour faire
  savant. Six termes sur soixante-quinze n'en portent pas, et c'est voulu.
- **Les Manuscrits ne sont PAS dans le lexique** : leurs fiches ont déjà une
  définition longue et leur terme allemand, dans `manuscrits-1844.html`. Ne
  pas les recopier — ce serait la seconde source qu'on évite partout.

### Le dédoublonnage se fait sur l'IDENTITÉ, pas sur le titre

Un abécédaire n'a qu'une entrée par mot. Les ateliers déclinent le même
concept d'une station à l'autre — trois « Composition organique », deux
« Taux de profit », « Journée de travail » et « La journée de travail ». La
fusion se fait donc sur une identité qui ignore **l'article de tête** et le
**suffixe entre parenthèses**, et les provenances sont toutes conservées :
82 fiches → **75 notions**.

⚠️ **Le discriminant du suffixe est l'ESPACE avant la parenthèse**, et une
regex sur les parenthèses équilibrées ne suffit pas : elle échoue sur
« Taux de profit (pl/(c+v)) », dont le suffixe est imbriqué. On coupe au
DERNIER « espace + parenthèse », et seulement si le titre finit par une
parenthèse — sinon « Condition I(v+pl)=II(c) », dont les parenthèses font
corps avec le titre, perdrait son dernier terme.

Le suffixe est retiré de l'affichage aussi : un abécédaire se lit comme un
dictionnaire, et la pastille de formule porte déjà les symboles.

**Effet secondaire heureux** : le filtre indexe toute la fiche, donc il
cherche aussi dans l'allemand — « mehrwert » ramène six notions.

### Les notions les plus denses ont leur page (`glossaire/<slug>`, sept. 2026)

Six notions sortent de l'abécédaire et prennent une page à elles&nbsp;:
**plus-value, fétichisme, force de travail, travail aliéné, accumulation
primitive, loi tendancielle**. Entre 277 et 313 mots de corps, soit 575 à
693 mots servis par page.

**LE SEUIL EST LA RÈGLE, et il n'a pas bougé** : on n'écrit une page que
lorsqu'on a quatre cents mots à dire, pas vingt-sept. C'est exactement la
raison pour laquelle l'abécédaire est resté une seule page, et c'est
toujours vrai des soixante-neuf autres notions. **Ne pas générer une page
par terme** — ce serait le contenu mince qu'on a refusé depuis le début.

### L'abécédaire devient un DOSSIER, donc il prend son slash

`/glossaire` → **`/glossaire/`**. C'est la conséquence mécanique de
`/glossaire/plus-value` : la page d'index d'un dossier se désigne avec son
slash, Cloudflare répondant 308 sur la forme nue — la règle écrite pour
`/jeu`. Fait le jour même de la mise en ligne de l'abécédaire, avant tout
indexage. Canonique, `og:url`, sitemap, sidebar et lien de la FAQ suivent.

### Ce que la page porte

Fil d'Ariane, titre et terme allemand, chapô, quatre paragraphes en
**Spectral** — c'est le seul endroit du site avec la liseuse où l'on tient
quatre cents mots, donc la serif de lecture et non l'Inter d'interface —
puis l'appareil en pied : « Où Marx l'établit », « Le voir fonctionner »
(les instruments, dérivés des provenances, plus le jeu), les notions
voisines, le retour. `DefinedTerm` + `BreadcrumbList` en JSON-LD.

Le CSS est une feuille **partagée** (`glossaire/notion.css`) et non un bloc
inline recopié dans six fichiers générés, qui les ferait diverger.

⚠️ **La notice `ou` PRIME sur les chapitres déduits, et c'est nécessaire.**
L'atelier rattache une station à des chapitres du Livre I — parfait
d'ordinaire, faux pour une notion établie ailleurs : la **loi tendancielle
est du Livre III**, et la page l'aurait annoncée au Livre I. Trois autres
notions retombaient sur un repli muet (« voir les pièces ci-contre ») parce
que leur station est une pièce d'exploration, que `META` ne rattache à aucun
chapitre — alors qu'on sait parfaitement où elles sont. Leurs notices sont
écrites, et les titres de chapitre vérifiés dans les données de la page.

### Trois pièges, tous vécus

1. **Un accent grave dans un commentaire HTML, à l'intérieur d'un template
   literal, le referme.** Écrire `` `ou` `` dans le gabarit a produit un
   `SyntaxError: Unexpected identifier 'ou'` en tête de fichier. Dans les
   gabarits de `gen-seo.mjs`, pas d'accent grave — même en commentaire.
2. **`writeIfNeeded` lisait le fichier avant de comparer.** Il mettait à
   jour des fichiers existants ; il doit maintenant en CRÉER. Une lecture
   sèche jetait `ENOENT` au lieu d'écrire la page.
3. **Les liens de « Le voir fonctionner » sont des entrées de LISTE**, pas
   des liens en ligne dans une phrase : l'exception de WCAG 2.5.8 ne les
   couvre pas, et à la seule hauteur de ligne ils mesuraient 18 px. Un
   rembourrage vertical les porte au-delà de 24. Ne pas confondre les deux
   cas — le renvoi de fiche de l'abécédaire, lui, est bien en ligne.

Et une régression attrapée à la sonde : **le marquage de sidebar ne couvrait
que l'index** (`/\/glossaire\/?$/`), donc l'entrée se dé-marquait dès qu'on
ouvrait une notion. Il couvre le dossier entier.

### Vérifié

`gen-seo.mjs --check` idempotent sur les sept dérivations. Sonde de contraste
sur deux pages de notion : **0 échec**, aucune cible sous 24 × 24 après
correction, minimum 4,56 (le blanc sur rouge du bouton, valeur maison).
Détecteur statique : **0 erreur** — `plus-value.html` ne relève qu'**un**
constat, un tiret cadratin. Testé à 1280 et 375 px, zéro débordement, une
colonne. Les six notices de source relues une par une. Sitemap à **13 URL**,
sidebar marquée sur les notions comme sur l'index.

### Les Manuscrits rejoignent les pages de notion (sept. 2026)

Six pages de plus — **objectivation, être générique, propriété privée,
argent, besoins, communisme** — qui donnent aux *Manuscrits de 1844* la même
présence que le *Capital* dans le glossaire. **Douze pages de notion**, six
par œuvre, et les sept notions des Manuscrits en ont désormais toutes une.

Elles se tiennent entre elles&nbsp;: les voisines d'« Argent » pointent
toutes vers de vraies pages, ce qui n'était pas le cas quand une seule
notion des Manuscrits en avait une. Un réseau, plus une liste.

**Les notices de source nomment la PARTIE**, et les intitulés viennent de
`MAN_STRUCT`, jamais inventés — « Le travail aliéné » au premier manuscrit,
« Propriété privée et communisme », « L'argent », « Besoins, production et
division du travail » au troisième. La notice du travail aliéné a été
reprise pour nommer sa partie comme les autres.

**Ce qui ne pouvait pas être dérivé, et pourquoi.** Les notions des
Manuscrits sortent toutes de `instr-carte`, qui n'est rattaché à aucun
chapitre&nbsp;: la déduction n'aurait donné que le repli muet. Les six
notices sont donc écrites à la main dans le lexique — c'est exactement le
cas que le champ `ou` existe pour couvrir.

**Une entrée du lexique peut n'exister que pour son `page`.** Les sept
notions des Manuscrits n'y ont ni `def` ni `de` (leurs fiches les portent
déjà), mais elles y ont leur développement. Le contrôle des orphelines le
permet, puisqu'il compare des IDENTITÉS et non des clés du seul Capital.

**Sur les citations**&nbsp;: ces pages paraphrasent Goethe, Shakespeare, la
science du renoncement, l'énigme résolue de l'histoire — sans jamais mettre
de guillemets. C'est délibéré et cela reste la règle&nbsp;: **on ne cite pas
de mémoire une traduction qu'on ne peut pas vérifier dans le dépôt.** Une
paraphrase attribuée est honnête, une citation approximative ne l'est pas.

**Vérifié** : `--check` idempotent, 0 échec de contraste et aucune cible
trop petite sur les pages neuves, **détecteur à 0 constat sur les pages de
notion elles-mêmes** (les cinq restants sont sur l'index), les douze URL en
200, sitemap à 19 URL, sidebar marquée, zéro débordement.

### Ce qui reste

- Soixante-trois notions n'ont pas de page, **et c'est le bon état**. La
  suivante s'écrit en ajoutant un `page` au lexique — le générateur fait le
  reste, sitemap et lien depuis l'abécédaire compris.
- **Aucune citation de Marx n'est reproduite**, volontairement : voir
  ci-dessus. Les ajouter demanderait de les relever dans le texte servi par
  la liseuse, ce qui est faisable et serait un vrai gain.
- ✅ La mention « Palmier · domaine public » a été corrigée depuis, par la
  mission `affaire-palmier` : les deux termes étaient faux. Ces six pages
  parlent des Manuscrits sans en reproduire une ligne, donc elles n'ont rien
  eu à changer.

### Ce qui reste

- Une **troisième œuvre** entrerait toute seule : il suffit qu'elle expose un
  `CONCEPTS=` et que le générateur le lise, comme pour les deux autres. Ses
  définitions longues iraient dans `lexique.json`, ou dans ses propres fiches
  si elle suit le gabarit des Manuscrits.
- Les définitions font 27 mots. **C'est encore court pour une page par
  notion** — le seuil est plutôt trois cents. L'abécédaire reste donc une
  page, et c'est le bon choix tant qu'on n'aura pas écrit davantage.

## L'abécédaire se parcourt (mission `glossaire-ui`, sept. 2026)

Demande du propriétaire : « il faut travailler l'UI UX de la page
glossaire ». Diagnostic mesuré avant de toucher au code, et il est chiffré.

**1. Les douze liens les plus précieux de la page étaient en BLEU d'agent
utilisateur.** `.gl-t a` n'avait AUCUNE règle de couleur : mesuré
`rgb(0,0,238)` souligné sur `--surface`, soit **1,3:1**. Ce sont les douze
notions qui ont leur propre page — les seuls liens qui font sortir de
l'abécédaire. C'est exactement le défaut déjà documenté pour `.lk` et
`.rd-chip` au moment du socle sombre, rejoué sur un `<a>` au lieu d'un
`<button>` : **vérifier `color` sur tout composant bâti sur un élément qui
en porte une par défaut.** Une page claire le cachait, une page sombre non.

**2. Rien ne ramenait à l'alphabet.** Le document fait **11 383 px** à 1280
et **21 719 px** à 375. Passé le premier écran (~500 px), l'alphabet ET le
filtre disparaissaient pour de bon : sur 96 % de la page, un abécédaire
n'offrait plus aucun moyen d'atteindre une lettre. C'est le défaut
d'orientation déjà corrigé sur le Dossier, en pire.

**3. Le filtre ne rendait son résultat qu'aux lecteurs d'écran.**
`SHELL.announce` disait « 32 notions affichées » ; à l'écran, le compte de
tête (« 75 notions · 16 lettres · 2 œuvres ») ne bougeait pas — il mentait
pendant tout le filtrage.

### La tranche du dictionnaire

**Option tranchée par le propriétaire** (l'autre était une seule barre
collante en haut, alphabet compris) : un **pouce-index vertical** collé à
droite, comme la tranche d'un dictionnaire ou l'onglet de cahier du carnet,
qui marque la lettre où l'on est ; le filtre prend une barre collante.

- **Ce n'est PAS un second alphabet** : c'est le MÊME `<nav>` dérivé (entre
  marqueurs) sorti du flux par le CSS. Une seule source, rien à
  synchroniser, et **le générateur n'a pas été touché** — `--check` reste
  vert sans avoir rien à regénérer.
- **Il ne montre que les lettres qui existent** (`.gl-alpha span{display:none}`)
  — un pouce-index est un outil, il ne liste pas les onglets absents. Seize
  cibles de 24 px font 384 px, ce qui tient dans n'importe quel écran ;
  vingt-six en feraient 624, ce qui déborderait un téléphone en paysage.
- **Il marche SANS JavaScript** : ce sont des ancres. Seul le marquage de la
  lettre courante est du script — l'amélioration porte son état fini.
- La lettre courante prend la **pastille pleine** dorée. Une extinction ne
  se dit jamais par l'opacité : `--muted` vaut 8,1:1 et `--gold` 9,0:1.
- Le repère est **piloté par la POSITION**, donc réversible : on remonte, la
  tranche se range. Vérifié position par position, monotone de A à V, et V
  atteinte au bas du document.

### La barre, et le compte qui ne ment plus

Le champ devient une barre collante ; elle porte le compte **uniquement
pendant le filtrage** (« 34 sur 75 ») — au repos il redirait le compte de
tête, à trois centimètres au-dessus. La parole aux lecteurs d'écran
continue de passer par `SHELL.announce`, **canal unique** : deux régions
live pour le même fait feraient tout entendre deux fois. S'y ajoutent un
bouton d'effacement (celui de WebKit est neutralisé — deux croix seraient
une de trop) et Échap dans le champ.

**Filtrer depuis le milieu de onze mille pixels laissait le lecteur SOUS
ses propres résultats** : le navigateur ramène le défilement dans le
document raccourci, donc au bas de la liste filtrée. On remonte à la tête
des résultats — **jamais en revanche quand on efface**, où ce serait perdre
sa place.

### `top` n'est PAS 44 px — le vrai piège de cette mission

La topbar fait bien 44 px à 1280, mais elle se replie sur **trois rangées**
en dessous de 720 : **mesuré à 375, elle fait 121 px**. La barre calée sur
la constante s'enfonçait de **77 px dessous** — elle disparaissait à
l'endroit même où elle sert le plus. `--gl-top` est désormais écrit par le
script depuis la hauteur RÉELLE, et la barre comme les deux
`scroll-margin-top` en héritent.

Et **la mesure unique ne suffit pas** : la topbar est bâtie par
`installShell` juste avant, puis elle GRANDIT quand les polices arrivent —
mesurée une seule fois elle valait **83 px** là où elle en fait 121. D'où
le `requestAnimationFrame` + `setTimeout(…, 400)` + `load` +
`document.fonts.ready`, plus un `ResizeObserver` sur la topbar (elle change
aussi de hauteur sans que la fenêtre bouge : le pseudo s'y installe une
fois la session ouverte). **C'est le piège de la mesure unique de
`libraryScrub`, rejoué sur un élément du shell.**

### Deux défauts trouvés en chemin

- **La grille laissait une CELLULE VIDE** au bout de toute lettre en nombre
  impair : le fond du conteneur (`--border`, crème à 13 %) y apparaissait en
  grand rectangle gris. Visible en permanence sur B, H, J et O, et à chaque
  filtrage rendant un nombre impair de fiches. `.gl-liste` passe en **flex** :
  une fiche seule sur sa rangée GRANDIT et occupe la place. C'est robuste au
  filtre, là où un `:nth-child` ne l'aurait pas été — masquer une fiche
  décale le rang de toutes les suivantes. La base de 300 px remplace au
  passage la bascule à une colonne.
- **La pastille de formule se collait à la fin de la phrase** dès qu'une
  fiche occupait toute la largeur (en colonne étroite le texte se repliait
  avant elle, ce qui la posait dessous par accident). Elle prend sa ligne.

### Pièges d'outillage, tous revécus

1. **Les transitions CSS sont GELÉES dans la pane masquée** — déjà écrit, et
   je m'y suis quand même laissé prendre : `.gl-eteint` rendait `--muted` au
   lieu de `--const`, et `.gl-ici` un fond transparent au lieu du doré. Rien
   n'était cassé : les valeurs étaient figées au DÉBUT de la transition. Le
   test qui départage est de neutraliser `transition` ET `animation` avant
   de mesurer, jamais de « corriger » une cascade qu'on a vérifiée correcte
   dans le CSSOM.
2. **Les rappels de `ResizeObserver` ne sont pas délivrés non plus** quand
   `document.hidden` — ils passent par les étapes de rendu, comme le rAF. Un
   `dispatchEvent(new Event('resize'))` à la main prouve que la logique est
   bonne.
3. **Les captures reviennent NOIRES** au-delà du premier écran sur ce
   document : tout se vérifie à la mesure DOM, et pour une image on masque
   les blocs précédents pour ramener la zone en haut de page.
4. `:focus-visible` ne matche pas dans l'onglet piloté (`document.activeElement`
   est pourtant bon) : la géométrie de l'anneau se vérifie au dégagement
   mesuré, pas au style calculé.

### Un mot sur `:has()`

`.gl-terme:has(.gl-t a)` n'a **pas** été utilisé, et le marquage dérivé
n'a pas eu à bouger : l'affordance des douze notions tient dans une flèche
`::after` posée sur `.gl-t a`, **dessinée en masque** et non écrite en
caractère — un `::after` textuel serait annoncé par un lecteur d'écran, qui
a déjà le lien. Le titre garde la couleur de ses voisins pour que la colonne
des termes se lise d'un trait, et il passe à 24 px de haut : ce lien n'est
pas en ligne dans une phrase, l'exception de WCAG 2.5.8 qui couvre les
renvois de fiche ne le couvre pas.

### Vérifié

Sonde de contraste sur le rendu, coquille comprise : **0 échec sur trois
états** (repos 577 mesures, filtré 294, vide 44), minimum **4,14** — le
faux positif documenté (`--accent` sur `--bg`, sur un `em` mesuré à 50 px,
seuil 3:1). Aucune cible sous 24 × 24 ; le seul texte sous 11 px est le
`sb-soon-tag` du shell, antérieur. Détecteur statique : **5 constats,
0 erreur** — la base documentée, au constat près. `gen-seo.mjs --check` à
jour et idempotent sur les sept dérivations (rien de dérivé n'a été
touché). Testé à 1280 et 375 px, **zéro débordement horizontal**, console
sans erreur. Éprouvé : repère de lecture monotone sur les seize lettres et
réversible ; filtre par vraie frappe (« fetichisme » → 6, « argent » → 9,
« travail » → 34, « ALIENE » sans accent ni casse → 4, « mehrwert » → 6,
« zzz » → message de vide, champ vidé → les 75 reviennent) ; clic sur une
lettre de la tranche (dégagement 10 px à 1280, 14 px à 375) ; deep-link
`#surtravail` depuis une page de notion (13,8 px, `:target` posé) ;
parcours de tabulation champ → seize lettres → fiches ; HTML servi complet
sans script (75 fiches, 12 liens de notion, barre `hidden`).

**Périmètre strict** : `glossaire/index.html` seul. Les douze pages de
notion et `notion.css` n'ont pas été touchés — vérifié, leurs liens
portaient déjà tous une couleur.

### Le mouvement — « la page s'imprime » (même mission, 2e passe)

Demande du propriétaire : « fais des animations au scroll, il faut être
original ». La contrainte de la maison commande tout : **le geste doit être
pertinent vis-à-vis de ce qu'il exprime**. Ce que dit cette page-ci, c'est
qu'elle est une page de dictionnaire — ses gestes sont donc ceux de
l'imprimerie et de la reliure, et surtout PAS ceux déjà écrits ailleurs sur
le site (le révélateur du catalogue, le fil et la lumière de la FAQ, les
feuillets qui se posent, le rideau du jeu, l'encre qui prend mot à mot).

**1. La lettrine s'imprime.** Le caractère arrive levé au-dessus du papier
(20 % plus grand, en `--muted`), frappe, et se pose à sa taille en prenant
l'or ; son filet se tire juste après, avec un temps de retard. Seize fois,
une par lettre. La frappe se joue entre 92 % et 62 % de la hauteur d'écran :
**la lettre est posée AVANT qu'on la lise, jamais pendant.**

**2. Le pouce descend la tranche.** Le repère n'est plus une pastille qui
saute d'une lettre à l'autre : c'est un onglet doré qui **glisse en
continu** le long du pouce-index, en interpolant entre deux lettres à mesure
qu'on traverse un bloc — on descend la tranche d'un livre, on ne clique pas
dedans. Un fil se remplit derrière lui : la tranche dit du même coup *où
l'on est* et *combien de chemin est fait*. Fil et pouce vivent sur le bord
**extérieur** de la tranche, côté écran : de ce côté il n'y a rien à
dégager, et c'est là que se trouve l'onglet d'un vrai pouce-index.

**3. Le titre courant.** Le mot-guide qu'un dictionnaire imprime en tête de
page : la lettre, puis la première entrée de la rangée où l'on est. Il
partage sa place avec le compte du filtre — au repos il dit où l'on en est,
pendant le filtrage c'est le compte qui parle. Les deux ne sont jamais
utiles en même temps, donc ils ne se disputent rien.

### ET LES SOIXANTE-QUINZE FICHES NE BOUGENT PAS

C'est délibéré, et c'est la règle du site : **le texte ne bouge jamais sous
le regard.** Écrite pour la colonne de lecture de l'atelier, elle vaut a
fortiori pour soixante-quinze définitions qu'on parcourt à la recherche d'un
mot — un geste vu soixante-quinze fois n'est plus un geste, c'est une taxe.
Le mouvement vit donc dans le **mobilier** de la page : la lettre, la
tranche, le mot-guide. Ne pas « animer les fiches » sans rouvrir cet
arbitrage.

### Le partage orientation / mouvement

C'est celui déjà rendu pour le repère du Dossier, et il n'est pas
cosmétique : **le pouce, le fil et le titre courant sont de l'ORIENTATION**,
ils vivent donc partout — reduced-motion et téléphone compris, où l'on en a
le plus besoin. **Seule la lettrine est du mouvement**, gardée par `js-glm`
(≥ 768 px, hors reduced-motion). Sans la classe, la lettre est or, à
l'échelle 1, filet complet : l'état fini, vérifié à la mesure.

Le seuil se lit à `matchMedia`, jamais à `innerWidth` — au moment où le
script s'exécute la fenêtre peut encore annoncer 0. C'est le piège déjà
documenté pour l'accueil et pour `carnet-intro.js`.

### Une seule passe par image

`cadre()` nourrit les quatre choses d'un coup : le repère, la frappe des
seize lettrines, le pouce et le mot-guide. **Seize rectangles de bloc, plus
les fiches du bloc courant — jamais les soixante-quinze.** Les écritures de
propriétés sont gardées par comparaison (`toFixed(3)`) : seize écritures par
image, autant n'en faire aucune pour rien.

### Deux pièges, tous deux payés

1. **Une règle qu'on remplace se SUPPRIME.** J'ai écrit la nouvelle
   `.gl-alpha a.gl-ici{color:var(--gold)}` en laissant l'ancienne
   (`color:var(--bg);background:var(--gold)`) plus haut dans la feuille. À
   spécificité égale la mienne gagnait sur `color` — mais le **fond doré**
   de l'ancienne restait, et la lettre courante était **de l'or sur de l'or,
   mesuré à 1,0:1**. Ajouter une règle qui n'écrase qu'une propriété sur
   deux ne remplace rien. Trouvé par la sonde de contraste, pas à l'œil : à
   l'écran, une pastille dorée un peu terne ne saute pas aux yeux.
2. **Le mot-guide s'éteignait à chaque changement de lettre.** Entre le
   titre d'une lettre et sa première fiche, aucune entrée n'a passé la ligne
   — il rendait donc le vide, et l'on croyait à un raté. Le repli est aussi
   la bonne pratique typographique : tant qu'aucune entrée n'est atteinte,
   le mot-guide donne la PREMIÈRE de la page, ce qu'imprime un dictionnaire.

### Vérifié (2e passe)

Sonde de contraste sur le rendu, coquille comprise : **0 échec sur quatre
états** — repos (577 mesures), **en pleine frappe** (`--lev` 0,569, 579
mesures), mot-guide affiché, et filtré. Minimum 4,14, le faux positif
documenté. Le caractère parcourt le segment `--muted` → `--gold`, soit de
8,1:1 à 9,0:1 : **les deux extrémités et tout l'entre-deux passent** — une
extinction ne se dit pas par l'opacité, pas même en passant.

La frappe mesurée pas à pas (sonde temporaire, retirée avant le commit — le
rAF est gelé dans l'onglet piloté) : `--lev` 1,000 → 0,802 → 0,569 → 0,337 →
0,104 → 0,000, `scale` 1,2 → 1, filet 0 → 16,1 → 33,7 → 34 px, et
**entièrement réversible** (on remonte, le caractère se relève). Le pouce
glisse en continu de 13 à 380 px sur la descente, le fil suit, le mot-guide
nomme la bonne entrée à chaque arrêt (« Accumulation », « Communisme »,
« Le hiéroglyphe social », « Moyen de paiement », « Taux d'exploitation e₀ »).

À 375 px : `motion` faux, pas de `js-glm`, pas d'enveloppe — **mais le pouce
et le fil marchent** (mesurés), et le mot-guide est masqué (la tranche dit
déjà la lettre). Zéro débordement horizontal, console sans erreur,
`detect.mjs` **5 constats, 0 erreur** (la base), `gen-seo --check` à jour.

### Ce qui reste

- **La tranche s'ancre au bord de la FENÊTRE**, pas à la colonne de texte :
  au-delà de 1900 px elle s'en éloigne beaucoup. C'est l'idiome (la tranche
  d'un livre est au bord), et c'est ce qui garantit qu'elle ne recouvre
  jamais rien ; si on veut la rapprocher un jour, le calcul devra tenir
  compte de la sidebar, qui se replie.
- **Le repli sans JavaScript garde ses anciennes ancres** (`scroll-margin-top:56px`,
  soit la topbar au large) : à 375 px sans script, une ancre dépose encore
  sous la topbar de 121 px. C'était déjà vrai avant la mission, et le
  corriger en CSS seul demanderait de coder en dur une hauteur de topbar
  qu'on ne peut pas connaître.
- **Une seule pastille de formule par fiche** est supposée (mesuré : 68 en
  ont une, 7 aucune). Si le générateur venait à en émettre deux, elles
  s'empileraient.

## La navigation devient explorable (mission `maillage-explorable`, sept. 2026)

Question du propriétaire — « comment tout indexer ? ». La réponse a commencé
par un constat qui n'était pas celui qu'on cherchait : **le sitemap ne
manquait de rien.** Ses dix-neuf URL couvrent tout l'indexable, le reste en
est écarté exprès (`noindex` sur carnet, messages, `jeu/jouer` et la 404 ;
301 sur `oeuvres/index.html` ; `_headers` sur les fragments). Le défaut était
en amont.

### La sidebar n'était pas explorable, et elle est la seule navigation

`buildSidebar()` produisait des **`<button>` + `location.href` posé dans un
écouteur**. Googlebot exécute le JS et suit les ancres du DOM rendu, mais **il
ne clique aucun bouton et ne lit pas un `location.href` d'écouteur**. La
navigation présente sur les huit pages ne transmettait donc rien : ni
découverte, ni autorité interne.

Ce qui restait, ce sont les ancres en dur, et le compte le disait :

| URL | liens entrants réels, avant |
|---|---|
| `/oeuvres/capital-1` | ~160 (les notions du glossaire) |
| `/glossaire/` | 49 |
| `/oeuvres/manuscrits-1844` | 23 |
| `/jeu/` · `/oeuvres/bibliotheque` | 4 |
| `/oeuvres/place-publique` | **2** |

Et en sortie, les deux ateliers — les pages les plus lourdes du site —
n'émettaient qu'**une à deux** ancres à eux deux. Tout le maillage reposait
sur les douze pages de notion.

**Les sept destinations de la sidebar sont désormais des ANCRES**, le
brandmark aussi. Restent des `<button>` les deux entrées qui ne sont pas des
destinations : « CGU & règles » (elle ouvre la modale RGPD) et les onglets
`tab:` de l'œuvre courante (ils agissent sur la page où l'on est). **C'est le
critère, et il vaut pour toute entrée future : une DESTINATION est une ancre,
une ACTION est un bouton.**

La boucle d'écouteurs y perd l'essentiel de sa matière — l'href navigue — et
ne garde que les deux cas qui n'en sont pas : la modale des CGU, et la garde
de Messages (`preventDefault` sur sa propre page, un rechargement y referme la
conversation ouverte). Le retrait du tiroir mobile est remonté en tête : il ne
sert à rien quand on navigue, il est indispensable quand on reste sur place.
`open-capital` et `open-manuscrits-1844` sont partis avec — plus rien
n'émettait ces deux actes.

### Le piège de la bascule : ce que l'agent utilisateur pose par défaut

Une ancre sans `text-decoration` **se souligne**, et une ancre sans `color`
part au **bleu**. `.sb-item` et `.brandmark` déclaraient bien `color` — c'est
le soulignement qui manquait. C'est le cousin exact du défaut déjà documenté
pour `.lk` et `.rd-chip` au moment du socle sombre, et pour les douze liens
de notion de l'abécédaire, restés en bleu à 1,3:1. **Changer le TYPE d'un
élément, c'est changer ce que l'agent utilisateur lui applique : vérifier
`color` ET `text-decoration` à chaque fois.**

Au passage, l'`aria-label` du brandmark disait encore « revenir à la
bibliothèque » alors que son href est l'accueil depuis que les deux entrées
ont été séparées.

### ⚠️ CE QUE CETTE MISSION NE FAIT PAS

**La sidebar est INJECTÉE par `shell.js`.** Le gain est donc réel pour
Google, qui rend la page — et nul pour les crawlers des moteurs de réponse
(GPTBot, ClaudeBot, PerplexityBot), qui lisent le HTML brut. Mesuré **après**
le commit, dans le HTML servi :

```
/                        6 liens internes
/glossaire/             15
/oeuvres/capital-1       2
/oeuvres/manuscrits-1844 1
/oeuvres/place-publique  0
```

✅ **SOLDÉ le jour même** par `pied-de-page` (voir juste en dessous) : un pied
de page commun, servi dans le HTML des vingt-deux pages. Les comptes ci-dessus
sont donc ceux d'un état intermédiaire — ils valent comme mesure du défaut,
plus comme état du site.

### ✅ PLACE PUBLIQUE — ARBITRAGE RENDU (sept. 2026) : ON NE FAIT RIEN

Elle sert **853 mots** (le chiffre de **112** écrit ici pendant des mois
datait d'avant le pied de page commun — remesuré) et tout le forum est en JS.
Google la classera « Explorée, actuellement non indexée ». Deux issues
avaient été posées : pré-rendre les derniers fils, ou poser un `noindex`
franc. **Le propriétaire a tranché : on ne fait rien.** « Explorée, non
indexée » n'est pas une sanction, c'est le traitement normal d'une page
mince ; ça ne coûte rien au reste du site, la page reste crawlable, et le
jour où le forum aura de la matière il n'y aura **rien à défaire**. Ne pas
rouvrir sans lui.

**⚠️ ET LE PRÉ-RENDU EST ÉCARTÉ POUR DE BON, quel que soit le volume
futur** — c'est la découverte de cette passe, et elle vaut au-delà de cette
page. Le registre de la bibliothèque a pu être pré-rendu parce qu'il est **la
donnée du SITE** ; le forum est **celle des LECTEURS**. Le pré-rendre voudrait
dire committer du contenu d'utilisateurs dans git : un lecteur qui supprime sa
note la laisserait dans l'historique, ce qui contredit le RGPD que le schéma
respecte par ailleurs, et la modération ne pourrait plus retirer un fil déjà
figé dans un instantané. **La règle : on ne pré-rend que ce dont le site est
l'auteur.**

Mesuré en production au moment de l'arbitrage (lecture seule, clé publique) :
**12 notes, 8 fils racine**, dont **six sont des tests** — « oui », « yes »,
« huu », « fou ». Un seul fil est une vraie question. Pré-rendre cela aurait
donné ces mots-là à Google comme contenu de page. Le ménage de ces fils de
test est du ressort du propriétaire, pas d'une mission.

### Le site est enfin déclaré à Search Console

Il ne l'avait jamais été : rien ne remontait de l'indexation, et l'on parlait
donc de référencement sans aucune donnée. Balise
`google-site-verification` dans le `<head>` de l'accueil, propriété
« Préfixe de l'URL » `https://liremarx.com/`, validée en production.

**LA BALISE ET NON LE FICHIER `googleXXXX.html`**, et c'est notre 308 qui le
commande — la règle déjà payée trois fois (le marquage de la sidebar, les
canoniques, `/jeu`). Vérifié en production : `/index.html` répond **308** vers
`/`, `/oeuvres/capital-1.html` **308** vers `/oeuvres/capital-1`. Google
demande le fichier à son URL exacte et attend un 200 : il reçoit une
redirection, et la validation échoue avec « Impossible de trouver le fichier
de validation » — ce qui est arrivé. Le fichier fourni par Google n'est pas
versionné, et ne doit pas l'être. **Toute future vérification de propriété
(Bing, un autre outil) doit prendre la balise ou le DNS, jamais le fichier.**

La balise ne vit que sur l'accueil : la propriété désigne la racine, c'est là
que Google la cherche. Ne pas la retirer — la propriété serait perdue, et tout
l'historique de Search Console avec elle.

### Vérifié

Les **huit pages** qui chargent la coquille (règle du projet pour toute
retouche du shell) : coquille montée, sept ancres de sidebar, marquage exact
partout — Accueil, Bibliothèque, Glossaire, Place publique, Mon carnet,
Messages, Le jeu, et l'onglet d'œuvre sur les deux ateliers —, console sans
erreur. Navigation par clic réel. Modale CGU ouverte sans changement d'URL.
Garde de Messages : défaut bien annulé sur sa propre page. Tiroir mobile
refermé à 375 px, **zéro débordement horizontal**. Contraste sur le rendu :
minimum **5,64:1**, aucune cible sous 24 × 24. `detect.mjs` : **20 constats
sur Capital, 13 sur les Manuscrits, 0 erreur** — les bases documentées au
constat près. `gen-seo.mjs --check` à jour et idempotent (le `lastmod` des
trois fichiers touchés a suivi). Puis **en production** : balise servie,
racine en 200 sans redirection, sitemap à 19 URL, les deux ponts entre
ateliers en 200, sidebar en sept ancres, console propre.

### Ce qui reste

- **Le pied de page commun** — la moitié « moteurs de réponse » du maillage,
  ci-dessus. C'est la suite directe de cette mission.
- **Aucune page « À propos », aucun auteur nommé, aucun contact.** Le dernier
  commit avant cette mission (`92c43ee`) a même retiré l'entrée de sidebar,
  qui était un bouton mort. C'est le trou le plus large côté autorité : un
  site anonyme, en concurrence avec Wikipédia, l'UQAC et les universités, ne
  sera pas cité par un moteur de réponse. Une page qui dit qui parle, avec
  quelles éditions et quelle méthode, vaut plus que n'importe quel balisage.
- **Les liens entrants externes**, qui restent la variable la plus lourde et
  la moins technique. `sameAs` ne contient que le dépôt GitHub, et c'est le
  bon réflexe — on n'invente pas un profil. Il faut en gagner de vrais.

## Un pied de page, servi (mission `pied-de-page`, sept. 2026)

Suite directe de `maillage-explorable`, qui n'avait fermé qu'une moitié du
problème. La sidebar est injectée par shell.js : Google la voit, les crawlers
des moteurs de réponse non. Le pied de page est du **balisage statique
présent dans le fichier**, et c'est tout son objet.

| HTML servi | avant | après |
|---|---|---|
| `/` | 6 | 10 |
| `/oeuvres/capital-1` | 2 | **7** |
| `/oeuvres/manuscrits-1844` | 1 | **7** |
| `/oeuvres/place-publique` | **0** | **7** |
| `/glossaire/` | 15 | 19 |
| `/jeu/` | 3 | 8 |

### Il est DÉRIVÉ, et c'est la seule façon de le tenir

Vingt-deux pages : deux copies d'une même donnée divergent en silence — la
règle est déjà celle du FAQPage, du registre et des `Book`. `gen-seo.mjs`
l'écrit entre `<!-- PIED:DÉBUT -->` / `<!-- PIED:FIN -->` dans les **neuf**
pages tenues à la main, et l'injecte dans le **gabarit** des douze pages de
notion, générées en entier (elles n'ont donc pas de marqueurs).

- **Le corpus se lit dans `bibliotheque.json`** : une troisième œuvre passée
  en `available` apparaîtra partout sans qu'on touche à rien.
⚠️ **Le colophon a été RETIRÉ du pied de page** (sept. 2026, demande du
  propriétaire). Il donnait sur les vingt-deux pages la provenance de chaque
  traduction ; cette information vit désormais au seul endroit où on vient la
  chercher — la notice des sources de `/a-propos`. Le champ `colophon`
  d'`EDITION` reste, puisque c'est lui qui l'alimente, et son commentaire dit
  ce changement. Ne pas le réintroduire au pied de page. Celui des Manuscrits
  ne dit **pas** « domaine public » : même silence délibéré que l'absence de
  `license`, Bottigelli est protégé jusqu'en 2046.

Il **remplace** les deux vieux pieds de page des ateliers (« L'Atelier du
Capital », « L'Atelier des Manuscrits de 1844 » — des noms qui n'existent
plus) ; leur mention de source a d'abord été reprise par le colophon du pied
de page, puis, celui-ci retiré, par la notice des sources de `/a-propos`. `#footPrivacy` part avec : le bouton CGU
est câblé une fois pour toutes dans shell.js, qui possède la modale.

Le critère de `maillage-explorable` est tenu : les huit destinations sont des
ancres, « CGU & confidentialité » est un bouton.

### Le CSS vit dans shell.css, et il doit ANNULER atelier.css

`shell.css` est la **seule** feuille que les vingt-deux pages partagent —
l'accueil, l'abécédaire, les pages de notion et le jeu ne chargent pas
`atelier.css`. Or celle-ci pose `footer{text-align:center;font-style:italic}`
**et** `footer b{font-family:'Fraunces'}`. Sans annulation explicite, le pied
de page était centré et italique sur une moitié du site, aligné à gauche et
romain sur l'autre, et son colophon rendait en serif d'un côté, en Inter de
l'autre. Trouvé à la mesure, pas à l'œil. **Tout composant de coquille qui
réutilise un nom de balise déjà stylé par `atelier.css` doit redéclarer les
propriétés concernées.** (La règle qui corrigeait le `b` du colophon est
partie avec lui ; la leçon, elle, vaut toujours.)

Le pied de page porte `class="lm-foot wrap"` : c'est `.wrap` qui lui donne les
208 px de dégagement de la sidebar **et** la transition qui le fait glisser en
même temps que le contenu au repli. Sur l'accueil, il se pose APRÈS `.hw`
(qui porte `padding-left:208px`), donc `.wrap` lui rend le même décalage. Et
`@media print{.lm-foot{display:none}}` : une liste de liens n'a rien à faire
sur du papier — la règle est dans shell.css et non dans la feuille print du
carnet, parce que l'argument vaut pour toutes les pages.

### Deux pièges, dont un revécu en plein

1. **TDZ dans `gen-seo.mjs`.** `piedDePage()` appelle `esc` et `hrefOf`, deux
   `const` déclarés plus bas. Défini en tête, l'APPEL jetait un
   ReferenceError — le piège exact déjà payé par `drawTRPF()`. La fonction
   reste en tête (les déclarations sont hissées), l'appel vit après `hrefOf`.
2. **⚠️ MESURER DANS UNE PANE MASQUÉE NE PROUVE RIEN, et j'ai failli
   « corriger » une mise en page correcte.** Trois pages ont rendu un pied de
   page de **40 px de large** et jusqu'à **267 px de débordement horizontal**.
   Aucun des deux n'existait : `document.hidden` était vrai, donc
   `innerWidth` valait **0**, `body` aussi, et 40 px c'est exactement le
   rembourrage seul (2 × 20). Le test qui départage : remesurer sans
   renaviguer, et lire `document.hidden` / `innerWidth` AVANT de conclure.
   `resize_window` avec une taille explicite rend un vrai viewport — c'est la
   seule façon de mesurer ici.

### Vérifié

Neuf pages à 1280 px (accueil, bibliothèque, les deux ateliers, Place
publique, carnet, messagerie, abécédaire, une notion, le jeu) : pied de page à
1072 px calé à 208 px, **zéro débordement horizontal**, console sans erreur. À
375 px : une colonne, zéro débordement, aucune cible sous 24 × 24. Contraste
sur le rendu **minimum 5,68:1**, plus petit texte **11,5 px**. Bouton CGU qui
ouvre la modale sans changer d'URL, sur une page qui ne charge pas
atelier.css. `gen-seo --check` à jour et idempotent.

`detect.mjs` mesuré **en remisant les modifications** — le seul contrôle qui
vaille : **0 erreur**, bases de `glossaire/index` (5), `jeu` (15), `capital-1`
(20) et `manuscrits-1844` (13) inchangées. L'accueil passe de 27 à **29**,
Place publique de 7 à **8** ; le delta est deux fois le même
`transition: margin-left` — la règle `.wrap` du shell appliquée à un élément
de plus, **à garder** (sans elle le pied de page sauterait pendant que le
contenu glisse) — et une fois les tirets cadratins du colophon, famille de DA
déjà documentée. Ce dernier constat est retombé avec le colophon.

**`404.html` n'en reçoit pas**, et c'est écrit dans sa propre mission : elle
est autonome, ne charge ni shell.js ni shell.css, et une page d'erreur ne doit
pas dépendre de ce qu'on n'a pas réussi à servir.

### ⚠️ LE CACHE A CASSÉ LE PIED DE PAGE EN PRODUCTION

Constaté à la vérification du déploiement, pas avant : le pied de page
s'affichait **centré, en italique, liens en bleu souligné, bouton gris de
l'agent utilisateur** — entièrement dépourvu de style. Le fichier était
pourtant bon à l'origine.

```
/oeuvres/shell.css        cache-control: public, max-age=14400, must-revalidate
/oeuvres/place-publique                          max-age=0,     must-revalidate
```

**Quatre heures pour la feuille, zéro pour le HTML.** Un visiteur venu dans
les quatre dernières heures recevait le NOUVEAU balisage avec l'ANCIEN CSS —
et comme le nouveau balisage n'existait pas encore pour l'ancien CSS, il
tombait sur les règles génériques d'`atelier.css`. `must-revalidate` n'y
change rien : il ne force la revalidation qu'APRÈS expiration.

C'est **mot pour mot** le piège déjà écrit pour `assets/home.js?v=2` dans
`perf-poids-accueil`. Il s'est rejoué parce que la règle avait été appliquée
au seul fichier où on l'avait rencontrée, au lieu d'être tenue pour générale.
Elle l'est :

> **Dès qu'un actif mis en cache doit changer EN MÊME TEMPS qu'un balisage,
> il doit porter une version dans son URL — et il faut bumper ce numéro.**
> Ça vaut pour `shell.css`, `shell.js`, `atelier.css`, `home.js` et toute
> feuille ou script servi avec un `max-age`. `gen-seo.mjs` ne le fait PAS :
> c'est un geste à la main.

Soixante références sont passées en `?v=2` (`shell.css` et `shell.js`, les
deux fichiers modifiés ce jour-là) dans les vingt-deux pages et dans le
gabarit des notions. Le remplacement ne vise que `src=` et `href=` — les
mentions en prose dans les commentaires ne sont pas touchées.
`shell-social.js`, `shell-annotations.js` et `shell-progress.js` n'ont pas été
versionnés : ils n'avaient pas changé.

**Le symptôme est trompeur** — la page se charge, la coquille se monte, le
balisage est là, la console est vide. Seul le rendu ment. **Vérifier un
déploiement, c'est le REGARDER**, pas seulement compter des liens dans le HTML
servi : les huit contrôles automatiques de cette mission étaient tous au vert
pendant que la page était cassée.

### Ce qui reste

Le maillage interne est désormais complet pour tout le monde. Ce qui manque
n'est plus technique : **aucune page « À propos », aucun auteur nommé, aucun
contact**, et **aucun lien entrant externe** — `sameAs` ne contient que le
dépôt GitHub. C'est là que se joue la suite.

## La page qui dit qui parle (mission `a-propos`, sept. 2026)

Le site servait deux œuvres en texte intégral, soixante-quinze notions, un jeu
et un appareil critique écrit à la main — et ne disait **nulle part** qui l'a
fait, sur quelles éditions, ni comment le joindre. C'était le trou le plus
large côté autorité, et le dernier levier entièrement dans le dépôt : face à
Wikisource, l'UQAC et les universités, un site anonyme n'est pas une source
qu'un moteur de réponse met en avant.

`/a-propos` — page-**FICHIER**, donc sans extension et **sans slash final** :
l'autre moitié de la règle dont `/jeu/` porte la première.

### Ce qu'elle affirme, et ce qu'elle refuse d'affirmer

Le site est signé **maradomarx** — **étudiant en philosophie**, lecteur de
Marx de longue date. Un pseudonyme est une identité, et une identité stable
vaut infiniment mieux qu'une page anonyme.

⚠️ **La première version disait « largement autodidacte, formation en sciences
sociales, développeur de métier ». C'était FAUX**, et publié dans la section
même qui réclame la confiance du lecteur. Le profil avait été construit à
partir d'options que j'avais proposées, sans qu'aucune soit confirmée fait par
fait. C'est la seconde mention biographique fausse publiée puis retirée de ce
site, après « J.-M. Palmier · domaine public ». **La règle : on ne comble pas
un blanc par une supposition plausible, fût-elle vraisemblable.** Le sujet de
ses travaux universitaires n'est nommé nulle part — ni sur la page, ni dans
les messages de commit, qui sont publics : arbitrage explicite du
propriétaire.

Et la page écrit noir sur blanc que **l'appareil critique de ce site n'est pas
une source universitaire** : ni relu par des pairs, ni adossé à une
institution. **Une page « À propos » qui gonfle sa légitimité produit
l'inverse de ce qu'elle cherche** — celle-ci dit ce qu'elle est, ce qui permet
au lecteur de juger.

La page a un temps RACONTÉ l'affaire Bottigelli — la mention fausse affichée
des mois, puis corrigée après enquête. **Le propriétaire l'a fait retirer**, et
la phrase sur les licences s'arrête désormais à « le site ne prétend pas le
contraire ». Ne pas la réintroduire : une page « À propos » n'a pas à étaler
ses propres errata, l'engagement suffit.

Elle dit aussi que **rien n'y est produit automatiquement** — résumés,
définitions, cheminement, chronologie et simulations sont écrits et vérifiés
un par un. C'est vrai, et c'est ce qui distingue ce site de ce qui se publie
en masse sur les mêmes mots-clés.

### Le nom vit dans UNE constante

`AUTEUR` dans `gen-seo.mjs`. Il est affirmé à deux endroits — le corps de la
page et le `founder` de son JSON-LD — et **un schéma qui nommerait l'auteur
autrement que la page serait un mensonge lisible par machine**. Même raison
pour la notice des sources et le `AboutPage`, tous deux dérivés de `EDITION` :
une notice qui divergerait du pied de page et des `Book` serait pire que pas
de notice — c'est exactement l'erreur de l'affaire Palmier.

Le JSON-LD n'affirme QUE ce que la page imprime : `AboutPage` +
`Organization` (avec l'`@id` déjà posé sur l'accueil) + `Person`. **Pas de
`jobTitle`, pas d'affiliation, pas de `sameAs` invérifiable.**

### La forme — LA PAGE FAIT CE QU'ELLE DÉCRIT (refonte, sept. 2026)

Page « de site » : pas d'`atelier.css`, tokens redéclarés avec le jeu corrigé,
corps en **Spectral** comme les pages de notion — c'est le second endroit du
site, avec la liseuse, où l'on tient plusieurs centaines de mots d'affilée.

**La première version était une colonne sobre sans aucun geste**, et je l'avais
défendue comme telle. Le propriétaire a demandé une refonte, et le diagnostic
lui a donné raison : cinq sections traitées à l'identique (titre +
paragraphes), aucune matière, et les trois choses qui comptent — la signature,
l'aveu de non-universitarité, les sources — pesaient exactement autant que le
reste. Plus une redondance : « À propos » était écrit **trois fois** dans le
premier écran (fil d'Ariane, sur-titre, titre). Le sur-titre est supprimé.

**La forme est devenue l'argument.** Le geste signature du site est « le texte
au centre, l'appareil en marge du chapitre » — ce que fait l'atelier, et ce que
cette page RACONTAIT. Elle l'adopte : `.ap-bloc` est une grille
`marge | texte` que **chaque section rejoue**, si bien que chaque note est à la
hauteur exacte du passage qu'elle annote. Pas une ligne de JS pour ça. C'est la
seule forme que cette page pouvait prendre en propre : personne ne peut la
copier sans copier la méthode.

**La marge a le droit d'être vide, et une section l'est.** De la marginalia
partout n'est plus de la marginalia : c'est le vide qui donne son poids au
reste. Ne pas « remplir » les marges vides.

**Les chiffres de la marge sont RELEVÉS, pas estimés** : 33 chapitres (les clés
de `META`, de I à XXXIII), 3 cahiers (`MAN_STRUCT`), 75 notions et 12 œuvres
comptés dans les fichiers. Un chiffre faux dans une page qui réclame la
confiance coûte plus qu'il ne rapporte.

**Sous 900 px la marge passe AU-DESSUS de sa section, jamais dessous** : sous
le texte elle serait hors de vue au moment où elle sert — le piège déjà payé
par la marge de l'atelier, qui atterrissait à deux cent mille pixels du
lecteur. Et elle prend alors son propre blanc (`margin-bottom`), sans quoi la
signature colle au titre qu'elle annote.

### Le geste, et il n'y en a qu'un

Les notes de marge **s'inscrivent** à mesure qu'on descend, comme on porte une
annotation en lisant. **Le texte, lui, ne bouge jamais** — règle posée pour la
colonne de lecture de l'atelier, et elle vaut ici : on vient lire. Piloté par
la POSITION donc réversible (vérifié : on remonte, les notes se rangent), armé
par `js-ap` que le module pose seul ; sans JS, sous 900 px ou en
reduced-motion, la règle n'existe pas et la page est déjà dans son état fini.

⚠️ **LE PIÈGE DE LA MESURE UNIQUE, dans une variante que le projet n'avait pas
encore rencontrée** : ce script s'exécute **avant `shell.js`**, qui monte
ensuite la topbar et la sidebar et déplace donc tout le contenu — la première
mesure porte sur une mise en page qui n'est pas la bonne. D'où
`requestAnimationFrame` + `setTimeout(400)` + `load` + `fonts.ready`, le motif
de `libraryScrub`. Sans eux, une note pouvait rester à zéro tant qu'on n'avait
pas défilé. **Tout script inline d'une page qui monte la coquille mesure une
page provisoire.**

Deux surfaces que le navigateur dessinait encore à notre place prennent le
thème : `::selection` (la bibliothèque et le carnet le font déjà) et l'anneau
de focus.

### La voix, et le style

**La section « Qui le tient » est à la première personne — et elle seule.** Le
site continue d'être décrit à la troisième. Une page « qui suis-je » écrite sur
soi à la troisième personne sonne faux, et celle-ci le faisait.

Le propriétaire a renvoyé à ses propres écrits pour la manière. Ce qui en a été
repris, et rien d'autre : **des phrases articulées plutôt que courtes**, la
causalité explicitée (« en cela que », « dès lors que », « or »), l'habitude de
**justifier l'ordre** dans lequel une chose est dite, un vocabulaire précis, et
**aucun slogan**. Aucun contenu emprunté. Toute retouche future de ce texte
doit tenir ce registre — une phrase courte et frappante y détonnerait.

Le texte y a gagné un argument qu'il n'avait pas : la disposition du site est
désormais justifiée par ce qu'elle résout — *la difficulté du Capital n'est pas
celle de son vocabulaire mais celle de son ordre, dès lors que chaque chapitre
suppose acquis ce que le précédent a établi*. La page disait ce qu'elle
faisait ; elle dit maintenant pourquoi.

### `contact@liremarx.com` existe vraiment

Cloudflare Email Routing, vérifié au DNS avant de publier l'adresse : MX sur
`route1/2/3.mx.cloudflare.net`, SPF `include:_spf.mx.cloudflare.net`, DMARC
`p=none`. **Une adresse qui rebondit est pire que pas d'adresse** — pour un
lecteur comme pour un moteur. Le test d'envoi depuis Gmail vers soi-même est
INCONCLUANT (Gmail dédoublonne) : c'est le DNS qui prouve le routage, et un
envoi depuis une autre adresse qui prouve la remise.

### Deux pièges

1. **`shell.css` oublié dans le `<head>`.** La coquille et le pied de page
   tombaient sur les styles par défaut : liens de pied de page à **2,01:1**,
   16 px. **Toute page neuve qui monte la coquille doit charger `shell.css`,
   avec son `?v=`.** Trouvé par la sonde, jamais à l'œil.
2. **⚠️ J'AI FAILLI « CORRIGER » UNE CASCADE CORRECTE.** La sonde donnait le
   bouton « Se connecter » à **1,1:1**, sombre sur sombre — et le défaut se
   reproduisait sur `/jeu/` et `/glossaire/`, ce qui ressemblait à un bug
   antérieur sur quinze pages. Il n'y en a aucun : `.acct-chip` porte
   `transition:background .16s`, **les transitions sont gelées dans une pane
   masquée**, et la mesure attrapait le fond À MI-TRANSITION. `color` n'étant
   pas dans la liste des propriétés animées, il avait déjà changé — d'où un
   couple incohérent, très convaincant. Transition neutralisée : **15,68:1**.
   Le piège était documenté ; la leçon qui manquait est qu'il faut neutraliser
   `transition` ET `animation` **avant** de mesurer, pas après avoir douté.

### Vérifié

Sonde de contraste, transitions et animations neutralisées : **0 échec** —
76 mesures avant la refonte, **91 après**, minimum 4,14 — le faux positif documenté (`--accent` sur `--bg`,
sur un `em` mesuré à **49,6 px**, dont le seuil est 3:1). Plus petit texte
11,5 px, aucune cible sous 24 × 24. `detect.mjs` : **6 constats, 0 erreur** —
dont le `flat-type-hierarchy` habituel, faux positif faute de résoudre les
`clamp()` (le h1 fait 54 px, pas 21). Les deux cibles à 17 px sont les liens de
source **en ligne dans une phrase**, cas que WCAG 2.5.8 exempte explicitement :
ne pas en faire des boutons pour satisfaire une sonde qui ignore l'exception.
Le scrub a été relevé position par position à la sonde temporaire, retirée
avant le commit. Testé à 1280 et 375 px, zéro débordement. Puis **en production** :
`/a-propos` en 200 sans redirection, `/a-propos.html` en 308, canonique juste,
signature et sources dérivées présentes, sidebar marquée, pied de page à huit
liens, **les vingt URL du sitemap en 200 sans redirection**, console propre.

### Ce qui reste, et ce n'est plus dans le dépôt

**Les liens entrants externes.** `sameAs` ne contient que le dépôt GitHub, et
c'est le bon réflexe — on n'invente pas un profil. Il faut en gagner de vrais :
Wikidata, les liens externes des articles Wikipédia FR, les profs de SES et de
philo (le jeu est le meilleur argument auprès d'eux). C'est la variable la
plus lourde et la seule qui ne se code pas.

## Les pages-monde du glossaire (mission `glossaire-mondes`, sept. 2026)

Demande du propriétaire : développer chaque concept de Marx en **page longue
et exhaustive** — d'abord pour le référencement (une page par concept, qui
sorte sur Google quand on cherche le mot), écrite **dans son registre** (il a
donné son mémoire de M1 comme modèle de style), et dont chacune soit **un
petit monde** : un objet artistique (3D, modélisation, graphe…) qui illustre
le concept. Un autre agent travaillait en parallèle sur le jeu : rien sous
`jeu/` n'a été touché.

**Quatre arbitrages du propriétaire au lancement** :
1. **Le mémoire sert de modèle de STYLE, et de rien d'autre.** Ses thèses
   (données, rente, profilage) ne passent pas sur le site — le sujet du
   mémoire reste privé, arbitrage déjà rendu pour `/a-propos`.
2. **« Plus-value » en titre et dans le texte, « survaleur » expliqué** :
   c'est le mot cherché et celui du texte servi (Roy) ; une page dit pourquoi
   Lefebvre écrit survaleur quand elle en parle.
3. **Pilote : le fétichisme de la marchandise** (`/glossaire/fetichisme`) —
   très cherché, philosophique, et Marx fournit l'image lui-même.
4. **Rythme : le pilote, puis trois à cinq notions par mission**, relues par
   lui. Pas de génération en masse : ni le style ni les mondes ne tiendraient.

### Le registre — ce qui a été relevé dans le mémoire, et qui commande l'écriture

Phrases longues et articulées, « nous » d'exposé, la causalité toujours dite
(« en cela que », « dès lors que », « toutefois », « or »), **l'ordre de
l'exposé justifié en toutes lettres**, un concept posé par sa DIFFICULTÉ puis
résolu par une distinction marxienne, l'exemple rendu concret exprès, la
citation exacte avec sa référence, et une **position prise** dans les débats
(« nous nous rangeons »). Aucun slogan. Une page suit six temps : la
difficulté · où Marx le pose et pourquoi là · la distinction · le mécanisme ·
ce que le concept ouvre · les lectures et les contresens.

### Un dossier par notion : `glossaire/mondes/<slug>/`

```
essai.html    le corps — une <section class="nt-sec" data-etape="…"> par temps
meta.json     la tête (titre, chapo, description), l'appareil (ou, outils,
              voisins), la source des citations, les légendes du monde
monde.js      la scène — window.LM_MONDE(canvas) → {set(g), frame(dt), resize(), render(), dispose()}
monde.webp/.jpg  l'image fixe, produite par tools/capture-monde.mjs
```

Le lexique dit `"page": { "dossier": "<slug>" }` et ne garde que la
définition courte de l'abécédaire ; `gen-seo.mjs` (`pageMonde`) ASSEMBLE le
dossier dans un gabarit dédié — il n'écrit rien. Les onze autres pages de
notion gardent l'ancien chemin (`page: {chapo, corps…}`) jusqu'à leur
réécriture. Le pilote commun est `glossaire/monde-driver.js` ; le CSS vit en
fin de `notion.css`.

**Les citations MÈNENT AU PASSAGE.** Un `<blockquote data-s data-q>` ou un
`<q data-s data-q>` de l'essai est une phrase RELEVÉE dans le texte que la
liseuse sert (Roy, Wikisource — récupéré par l'API `parse` de la section),
et devient un lien `#s=&q=` (le contrat de deep-link maison) vers le passage
exact. C'est ce qui lève, pour ces pages, la règle « pas de citation de
mémoire » : chaque citation est vérifiable d'un clic. `data-q` se copie du
texte servi, **apostrophe typographique (’) et orthographe de Roy comprises**
(« très-complexe », « complétement ») — ne pas « corriger », la liseuse
cherche ces mots-là. Vérifié pour le pilote : les 25 phrases sont dans le
texte servi (contrôle par `in` sur le texte de la section) ; le générateur
refuse un `data-q` non reconnu, et un essai sous 1 200 mots.

**La forme est celle de l'atelier : le texte au centre, le monde en marge.**
Au-dessus de 1100 px, colonne de texte à gauche et scène collante à droite
(`.nt-grid`) ; **la colonne de texte ne bouge jamais**, tout le mouvement vit
dans la scène. Sous 1100 px la scène passe AU-DESSUS du texte, en image fixe,
légende dessous (en surimpression, trois lignes mangeaient une image de deux
cents pixels). Le sommaire numérote les six temps en romain, à la Fraunces
italique or de la maison.

**Le monde est piloté par la POSITION de lecture**, donc réversible :
`g = index de la section sous la ligne de lecture (55 % de l'écran) +
fraction parcourue`, et chaque scène écrit sa chorégraphie en fonctions de
`g` (fenêtres `smoothstep`). Seuls le vacillement de la flamme et la danse
sont temporels, et la danse n'a d'amplitude que dans sa fenêtre de `g`. Le
pilote ne s'arme qu'à ≥ 1100 px (`matchMedia`, jamais `innerWidth`), hors
reduced-motion, avec WebGL ; il charge Three.js puis la scène à la demande,
et la boucle s'arrête hors écran ou onglet masqué. Sans lui, l'image fixe
et sa légende sont l'état fini.

**Le fétichisme, dit par sa scène** : la table de bois de Marx, à la bougie
— et TOUT ce qui l'entoure vient du texte, c'est la règle pour habiller un
monde : les autres marchandises du chapitre I devant lesquelles elle se
dresse (la toile — les vingt mètres de l'étiquette —, l'habit au clou, les
bottes), le travail du menuisier qui « se voit » (rabot, scie, copeaux), le
tapis et la fenêtre au clair de lune de la maison. Retour du propriétaire à
la première version : « pourquoi la table ? on ne comprend pas que ce soit
le meilleur exemple » — la scène ne disait pas qu'elle était CELLE DE MARX.
D'où les légendes qui citent la phrase, et **la ligne fixe sous la scène**
(`.nt-monde-src`, `meta.monde.source`) : « D'après le texte — Livre I,
chapitre I, section IV → », qui mène au passage. Toute scène doit dire d'où
elle sort.
Ordinaire tant qu'on la lit comme une table ; à la forme marchandise elle
se soulève et **se dresse sur sa tête** (Roy : « elle se dresse, pour ainsi
dire, sur sa tête de bois »), une étiquette de valeur pendue à un pied ; au
mécanisme elle danse, et **son ombre au mur devient deux personnes** — le
rapport social que la chose masque, et l'ombre n'est pas calculée mais
DESSINÉE, c'est le point ; aux contre-mondes une lumière froide entre par
la droite et elle retombe sur ses pieds ; aux lectures elle est redevenue
une table. Le cadre est le plus souvent en PORTRAIT (la colonne collante) :
la caméra tient le champ HORIZONTAL constant (`HFOV`) et déduit le vertical
de l'aspect — en portrait elle voit plus de mur, qui est la place de l'ombre.

### Pièges de cette mission

1. **Les actifs du monde portent un `?v=` dérivé de leur contenu**
   (`hashV` dans le générateur : `monde-driver.js`, `monde.js`, `notion.css`,
   `three.min.js`). La page n'est jamais mise en cache, eux le sont quatre
   heures — le piège de `home.js?v=2` et de `shell.css`, réglé ici une fois
   pour toutes, sans geste à la main.
2. **La sonde doit VERROUILLER la position.** `tools/capture-monde.mjs`
   posait `g` puis attendait `fonts.ready` ; pendant l'attente, les remesures
   du pilote (rAF, 400 ms, `load`, `fonts.ready` — le piège de la mesure
   unique, à dessein) remettaient `g` à 0 : l'image fixe montrait une table
   sur ses pieds. `window.__ntMonde.set()` verrouille désormais, `free()`
   rend la main. Même piège pour toute vérification à la main.
3. **Dans le vrai Chrome piloté aussi, `document.hidden` peut être vrai**
   (fenêtre derrière) : rAF gelé, `g` figé à 0, `setTimeout` de la légende
   étranglé. Le scrub se vérifie alors en appelant `free()` + `frame()` à
   chaque position — fait : `g` monotone de 0 à 6 sur le document, fenêtres
   de flip / danse / ombre / lumière dans l'ordre, retour à 0 en remontant.
4. **Un outil du dossier qui vise le même endroit qu'une provenance en plus
   précis** (`#explore=x-feti` contre `#explore`) remplace l'entrée
   automatique au lieu de la doubler (`precis` dans `pageMonde`).
5. Les renvois « Lire dans le texte → » sous les citations et les liens du
   fil d'Ariane ne sont pas dans une phrase : WCAG 2.5.8 ne les exempte pas,
   ils prennent leurs 24 px par rembourrage. Les `<q>` en ligne, eux, le sont.

### Vérifié

Contraste sur le rendu : **114 mesures, 0 échec, minimum 4,56:1**, aucun
texte sous 11 px, aucune cible sous 24 × 24 hors liens en ligne. Détecteur
statique : **0 constat** sur la page. `gen-seo --check` à jour et
idempotent. Zéro débordement horizontal à 1380 et 375 px, console sans
erreur. Deep-link `#s=1&q=…` : la section s'ouvre sur le chapitre I et le
passage est trouvé dans le DOM (le défilement `smooth` de `flashAnchor` ne
progresse pas dans un onglet piloté — piège documenté). Image fixe produite
en headless (SwiftShader) : 12 Ko en WebP.

### Trois notions de plus (mission `glossaire-mondes-2`, le même jour)

Le pilote validé (« top passons à la suite »), trois pages ont suivi, chacune
avec son essai, ses citations liées et sa scène :

| notion | source des citations | la scène |
|---|---|---|
| **Force de travail** | Roy, sections II et III (ch. V–VII, X) | le SEUIL du ch. VI : la place du marché (l'étal des subsistances, le sablier, l'arche gravée LIBERTÉ · ÉGALITÉ · PROPRIÉTÉ · BENTHAM) et la porte de l'atelier (No admittance…) ; deux figures égales sur le marché, puis l'homme aux écus devant et l'ouvrier derrière, et le jour tombe |
| **Plus-value** | Roy, sections II et III (ch. V, VII, IX, X) | l'atelier du FILEUR : la fenêtre dit l'heure, les bobines s'ajoutent, la ligne a—b—c du ch. X s'écrit à la craie au sol ; trois shillings sur l'établi à six bobines, trois au coffre à douze ; la nuit et la lampe allongent b—c |
| **Travail aliéné** | Bottigelli, premier manuscrit (`#s=3` = `parts[2]`) | l'atelier de 1844 coupé en deux : ce que l'ouvrier fabrique traverse le vide et bâtit un édifice à colonnes (« des palais ») pendant que son côté se resserre (« des tanières ») ; l'édifice se retourne vers lui ; quelqu'un paraît devant |

**Ce que les scènes ont appris, à retenir pour les suivantes :**
- **Une figure qui travaille se place DERRIÈRE l'établi, face à la caméra.**
  Devant, on voit son dos et elle cache l'outil. Vécu deux fois (le fileur,
  l'ouvrier de 1844).
- **Un nom de variable ne doit jamais masquer `frame`** : le métier à filer
  s'est appelé `frame`, et `return { frame }` renvoyait un `Group` — la
  capture plantait sur « frame is not a function ». Il s'appelle `loom`.
- **Les pavés se teintent d'un seul gris** : trois canaux tirés au hasard
  font un sol multicolore, invisible dans le code et évident à l'image.
- **Le texte servi des Manuscrits porte des césures invisibles (U+00AD)** :
  « n'appa­raît » n'est pas « n'apparaît », et la liseuse ne retrouverait pas
  la phrase. Le contrôle des citations compare au texte BRUT du fragment,
  espaces normalisés mais césures conservées ; une citation refusée se
  remplace par une autre, on ne « nettoie » pas le texte servi.
- **La position de l'image fixe se choisit après l'avoir vue** : `fixe.g`
  a été déplacé trois fois (plus-value 3,7 → 4,1 pour que le « c » et le
  coffre soient dans le cadre).

**Vérifié** sur les trois pages : contraste 0 échec (109 à 120 mesures,
minimum 4,56), aucune cible sous 24 px hors liens en ligne, zéro
débordement à 1380 et 375, console sans erreur, image fixe et légende à
375, `--check` idempotent, détecteur : un constat par page (le tiret
cadratin, famille documentée).

### Le retour du propriétaire, et la refonte du travail aliéné (`glossaire-mondes-2`, suite)

Retour sur les trois pages : « pas mal, mais on est trop sur du dessin 3D,
c'est moche et pas vraiment explicatif ». Puis, sur ma proposition de
planches SVG uniformes : **« non. Il ne faut pas créer un modèle mais
réfléchir à une expression propre pour chaque page. Pour le fétichisme
c'était très bien. Pour le reste il faut partir de ce que dit le concept
pour construire l'architecture de la page ensuite. Il faut aussi
privilégier la 3D car c'est plus beau que le SVG. »** Trois règles en
sortent, et elles priment sur tout ce qui précède :

1. **Pas de moule.** Chaque notion a SA figure, prise dans ce que Marx dit
   (le fétichisme : la table qui se dresse), et l'architecture de la page en
   découle — colonne collante ou plein écran, c'est la figure qui décide.
   Un décor interchangeable derrière le même gabarit, c'est ce qui a été
   refusé.
2. **La 3D, mais à hauteur du texte** : ombres portées réelles
   (`shadowMap`, `PCFSoft`), matières, profondeur, et de VRAIES formes là où
   il en faut (scans du domaine public) plutôt que des pions en cylindres.
3. **La figure doit expliquer**, pas illustrer : si on la retire, l'argument
   doit perdre quelque chose.

**Travail aliéné, refait : le sculpteur et la statue.** Marx donne l'image
(« l'homme façonne aussi d'après les lois de la beauté » ; « plus l'homme
met de choses en Dieu, moins il en garde en lui-même »). Architecture
**« plein »** (`meta.monde.layout: "plein"`) : la scène est fixe derrière
toute la page, le texte passe devant dans une colonne de 600 px posée sur
un voile qui s'éteint vers la droite (`.nt--plein`, dans notion.css) ; la
statue vit dans la moitié droite — la caméra vise 0,9 à GAUCHE d'elle pour
ça. Le sculpteur n'est qu'une **ombre réelle** portée sur le mur par la
lanterne (une figure sombre au bord du cadre, éclairée par un `SpotLight`
qui projette) et le geste du maillet ; la statue **sort du bloc au
défilement** (plan de coupe `clippingPlanes` sur le matériau, `clipShadows`,
bloc dont la hauteur suit, éclats en `Points`). Puis : achevée, elle se
dresse devant lui tandis que son ombre à lui diminue (1re) ; le ciseau
frappe seul (2e) ; elle se tourne et lui fait face (3e) ; **le marbre
devient bronze** — couleur, `metalness`, `roughness` interpolés, la texture
retirée — et c'est un homme en armure (4e) ; la caméra redescend au socle.

**La statue est un vrai scan** : *Théodoric le Grand*, Peter Vischer
l'Ancien d'après Dürer, 1512-13, Hofkirche d'Innsbruck, sur
threedscans.com (Oliver Laric) — scans publiés **sans restriction de
droits** (vérifié : Salon für Kunstbuch, 3DPrint.com). Le crédit est
imprimé sous la scène (`meta.monde.credit`). Importé par
**`tools/import-scan.mjs`** : OBJ (1 M de triangles, 82 Mo) → regroupement
de sommets sur une grille → **50 000 triangles, 433 Ko** dans un petit
binaire maison (`statue.bin` : positions Uint16 quantifiées dans la boîte,
indices) que le monde lit par `fetch` + `DataView`, normales calculées au
chargement. Pas de GLTFLoader : `vendor/three.min.js` reste le cœur r137,
et c'est voulu. La scène expose `ready` (la promesse du chargement) et
`capture-monde.mjs` l'attend avant de photographier.

**Le sculpteur est lui aussi un vrai scan** (retour du propriétaire : « il
faut le travailleur à droite, là il est caché par le texte, et qu'il passe
un cap de design, qu'il ressemble à un véritable travailleur »). Aucune
statue d'ouvrier sur threedscans ; le **Smithsonian Open Access** en a une
qui dit exactement l'époque : le laboureur du groupe *The Wounded Scout, a
Friend in the Swamp* de **John Rogers (1864, plâtre peint, SAAM, domaine
public** — la page du musée le dit). Chemise aux manches relevées,
pantalon, pieds nus. Le paquet Voyager est **compressé Draco** : décodé
hors ligne avec le `draco_decoder.js` de three (dépôt du jeu) en CommonJS
(`undraco.cjs`, outil de séance, non versionné — le résultat l'est). Puis
`import-scan.mjs` a appris à **détacher une figure d'un groupe** : plans
`--keep` limités à une bande de hauteur (celui qui sépare deux têtes n'est
pas celui des jambes — les deux corps ont été localisés par k-means par
tranches), boîtes `--drop`, et `--largest` après **soudure des sommets**
(un maillage décodé de Draco dédouble ses sommets aux coutures d'UV : sans
soudure, le corps tombe en cent morceaux). Son bras droit, qui enlaçait le
soldat, est parti avec la coupe : c'est celui qu'on remplace, levé, avec le
maillet. Habillé par **couleurs de sommets** selon la hauteur (chemise,
pantalon, peau, tablier de cuir devant) — il se tient droit, les bandes
suffisent ; sur l'Hermès penché de Vienne, essayé avant, elles ne
marchaient pas. Placé **à droite de la statue, de trois quarts face**, sa
coupe (son côté droit) vers le mur ; il rapetisse et s'assombrit à mesure
que la statue prend la lumière. La légende et le crédit vivent à droite de
la colonne de texte et non dans le coin, où ils le recouvraient.

**Pièges de cette refonte :**
- **Le scan de ZBrush est exporté Y VERS LE BAS.** Monté tel quel, le socle
  de bronze apparaissait en haut et l'on cadrait des jambes. `scale(k,-k,k)`
  ET inversion de l'ordre des sommets de chaque triangle (sinon les faces
  sont à l'envers, l'éclairage et les ombres aussi), normales recalculées
  APRÈS.
- **Le scan regarde vers −Z** : face à la caméra, c'est `rotation.y = π`
  (`FACE`). À vérifier à l'image pour tout nouveau scan.
- **Une lanterne à mi-hauteur au centre du cadre** pend devant tout : la
  source de lumière se met hors du cadre principal, en haut à gauche, et
  vise la statue.
- Le crédit sous la scène doit rester ≥ 11 px (`.72rem`), comme tout
  texte fonctionnel ; la capture le masque comme la légende.

**Vérifié** : contraste 0 échec (108 mesures, minimum 5,68), zéro
débordement à 1380 et 375, console sans erreur, image fixe et légende à 375
(la scène ne joue pas, l'aside redevient un bloc), `--check` idempotent.

### Force de travail, refaite : le passage (`glossaire-mondes-3`)

Même règle que le travail aliéné : la figure vient du texte, l'architecture
en découle. Le chapitre VI se termine en franchissant un seuil — « quitter
cette sphère bruyante où tout se passe à la surface » pour « le laboratoire
secret de la production ». **La page est ce travelling**, en plein écran
(`layout: plein`) : une rue. La place du marché avec l'étal des
subsistances, le sablier, l'arche gravée LIBERTÉ · ÉGALITÉ · PROPRIÉTÉ ·
BENTHAM ; la rue ; l'atelier, sa porte, son écriteau, sa lanterne ; et
DEDANS l'établi, le métier à filer, l'horloge à douze heures. La caméra a un
**plan clé par étape** (position + visée), interpolés en `smoothstep` ; la
sixième étape se joue en trois temps — jusqu'au seuil, PAR la porte, puis
vers le fileur — sinon la ligne droite traverse le mur et l'écran est noir
(vécu). Le trou de la porte est fait de **deux faces planes** et non d'un
bloc, pour que la caméra puisse le traverser, et il devient transparent au
passage.

**Deux vrais corps, scannés, CC0** (Smithsonian, fiches NMAAHC
2011.155.289 et 2011.155.290 — `metadata_usage.access: CC0` dans l'API Open
Access) : l'homme aux écus est un des abolitionnistes de *The Fugitive's
Story* de John Rogers (1869), détaché de son groupe de quatre par deux plans
(`--keep=1,0,0,0.04;0,0,-1,0.03` : à droite ET derrière, les corps ayant été
localisés par k-means à quatre centres par tranche de hauteur), habillé par
couleurs de sommets (redingote, gilet, cheveux) et coiffé d'un
**haut-de-forme** avec une **canne** procéduraux ; le possesseur de force de
travail est le laboureur de *The Wounded Scout*, le même que le sculpteur
(`ouvrier.bin`, copié dans le dossier : chaque dossier reste autonome).
Égaux sur le marché, **face à face, l'ouvrier à droite** (la colonne de texte
couvre la gauche) ; à la cinquième étape ils marchent vers la porte, l'homme
aux écus dépasse l'ouvrier — « prend les devants » au pied de la lettre —
et le jour tombe ; dedans, le fileur est au métier.

**Le cadrage se vise à GAUCHE du sujet, d'une part proportionnelle à la
distance** (`aim.x = sujet.x − 0.3·distance`) : c'est ce qui met le sujet
dans la moitié droite quelle que soit la profondeur du plan. Pendant la
marche, le sujet n'est pas la porte mais les deux figures (la visée les
suit). L'étal est placé **à droite des figures** parce qu'il est le sujet des
étapes 2 et 4 : à leur gauche, il tombait sous le voile.

### Les statues s'en vont (mission `glossaire-mondes-4`, sept. 2026)

Verdict du propriétaire sur les deux pages à figures scannées : « pourquoi
t'être embêté à partir de statues ? là ça rend pas, absolument pas ». Il
avait raison, et la cause était nette : **les seuls scans libres de figures
humaines du XIXᵉ sont des GROUPES sculptés** (les plâtres de John Rogers).
Pour en détacher une figure il faut la couper au plan — ce qui **ampute par
construction** : l'ouvrier sans tête, les jambes finissant en flaque, un
morceau du voisin resté aux pieds.

**LA RÈGLE : on ne découpe pas une figure dans un groupe sculpté.** Et plus
largement, une figure à demi lisible vaut moins que pas de figure — mieux
vaut retirer que livrer un dispositif à moitié tenu.

Arbitrage du propriétaire pour les remplacer : **la photographie d'archive**.

#### Force de travail — la matière change au seuil

Le chapitre VI se termine en changeant de registre : on quitte « cette
sphère bruyante où tout se passe à la surface » pour « le laboratoire secret
de la production ». La scène change donc de MATIÈRE au franchissement.
Dehors tout reste dessiné, et **la place est vide** : dans l'Éden des droits,
les deux contractants ne sont que des rôles. Derrière la porte, une
photographie — **Lewis W. Hine, « The Mule Room in the New Bedford Cotton
Mill », 1912** (Library of Congress, collection National Child Labor
Committee, `nclc.02476`, domaine public, `atelier-1912.webp`). Seuls corps de
la page, et ils regardent l'objectif. La caméra ne suit personne : c'est le
LECTEUR qu'elle fait entrer.

**La provenance a été prise sur Wikimedia Commons, pas sur loc.gov** : la
Library of Congress est derrière un contrôle anti-robot (curl comme le
navigateur piloté reçoivent le défi), qu'on ne contourne pas. Commons
mirroite ces tirages avec leur notice complète et une API ouverte —
`Special:FilePath/<nom>?width=N` sert le fichier. **Ne pas se fier au résumé
d'un moteur de recherche pour une mention de droits qu'on va imprimer :
c'est le piège Palmier.**

⚠️ Les quatre photographies d'ouvriers du fonds (`manufacture`, `filature`,
`sortie-usine`, `halles-paris`) restent marquées « licence à confirmer » : ne
pas bâtir une pièce maîtresse dessus.

#### Puis la photographie EST devenue le monde (2e passe, arbitrage du propriétaire)

« Contente-toi de faire une animation au scroll avec la photo, elle est déjà
très bien, et très expressive. » Le travelling 3D qui menait à elle a donc
été **entièrement supprimé** — la rue, la place, l'arche, l'étal, le sablier,
l'atelier : tout. Il ne reste que le tirage, et **ce que le défilement y fait
regarder** : de la salle et de ses machines aux quatre hommes qui s'y
tiennent, puis retour, la salle n'étant plus la même une fois qu'on sait ce
qu'on y voit.

**Le troisième temps est un cadeau du tirage** : les quatre hommes sont
DEBOUT, bras croisés — ils ne travaillent pas. La distinction qui fait le
concept (ce qui s'achète est une puissance ; le travail n'existe pas encore)
est là, littéralement, dans l'image.

**`"moteur": "2d"` dans `meta.json`** : un contexte 2D recadre une image
mieux qu'un plan texturé, et sans WebGL. Le gabarit n'émet alors pas
`data-three`, et `monde-driver.js` (`NEED3D = !!aside.dataset.three`) ne
charge ni la bibliothèque ni ne teste WebGL — **148 Ko de moins sur la
page**. Les scènes 3D sont inchangées : elles déclarent toujours l'attribut.

Deux points de fabrication :

- **Le sujet n'est pas centré** : la colonne de texte occupe la gauche, le
  cadre se décale donc de `0,20 × largeur de cadre` pour que le sujet vive
  dans la moitié droite — le même parti que la visée décalée des scènes en
  trois dimensions, et il s'annule de lui-même à pleine largeur, où il n'y a
  plus de place.
- **`?width=` est une DEMANDE, pas une garantie.** Commons a servi 3840 px
  pour une demande de 2600 : le recadrage de la bordure du tirage, calculé en
  pixels pour 2600, a taillé un coin de l'image, et les hommes se sont
  retrouvés coupés aux genoux. Relire les dimensions réelles (`sips -g`)
  après tout téléchargement, et calculer les recadrages en FRACTIONS.

#### Travail aliéné — l'ombre portée

Ici la photographie n'avait **pas de place honnête** : pas de seuil à
franchir, et un détourage propre est hors de portée de l'outillage du poste
(ni ImageMagick, ni PIL, ni numpy — seulement `sips` et le canvas d'un
Chrome piloté). Le concept en donnait une meilleure : « plus l'homme met de
choses en Dieu, moins il en garde en lui-même » — **le sculpteur n'est plus
que son ombre portée au mur**, et elle rapetisse à mesure que la statue
prend la lumière. C'est le dispositif de la page du fétichisme, pris au mot.

Le corps qui porte l'ombre **n'est jamais rendu** : des primitives grossières
en `MeshBasicMaterial({colorWrite:false, depthWrite:false})`, qui restent
dans la passe d'ombres (celle-ci a son propre matériau de profondeur et ne
regarde que `castShadow`). Une silhouette pardonne ce qu'un corps ne
pardonne pas.

**La statue était trouée par MA réduction de maillage, pas par le scan** :
`import-scan.mjs` ramenait deux millions de triangles à cinquante mille sur
une grille de 120 cellules — la jupe d'armure en dentelle, le visage effacé.
Réimportée à 188 cellules (120 000 triangles, 1 Mo au lieu de 443 Ko), elle
est solide. **Le commentaire de l'outil dit « fidèle au-delà de 150 cellules
sur le grand axe » : c'est un seuil, pas une indication.**

#### Cinq pièges, tous mesurés après que le raisonnement eut échoué

1. **UNE PORTE DOIT ÊTRE UN VRAI TROU.** La façade de l'atelier était un
   BLOC PLEIN dont la porte n'était qu'un faux trou noir posé devant (deux
   plans). Depuis la rue on regardait donc un mur, et la scène ne
   fonctionnait que parce que la caméra le TRAVERSAIT. Quatre panneaux
   autour de l'ouverture — la règle est déjà écrite pour `mkWall` dans la
   bibliothèque.
2. **LES FAÇADES DE RUE SONT DES BOÎTES, ET ELLES PÉNÈTRENT.** Un bâtiment
   du décor (profondeur 4) mordait dans le volume de l'atelier et se voyait
   PAR-DESSUS le tirage, sur le bord du cadre. Trouvé au **lancer de rayon**
   depuis la caméra (`Raycaster.setFromCamera` sur quelques abscisses
   normalisées, puis lecture des objets touchés) — après trois hypothèses
   fausses de suite. Agrandir l'enceinte ne sert à rien : une boîte n'exclut
   pas ce qui est dedans, il faut déplacer l'intrus.
3. **UN DÉCALAGE DE VISÉE PROPORTIONNEL À LA DISTANCE DOIT ÊTRE PLAFONNÉ.**
   La règle maison « viser à gauche du sujet pour qu'il vive dans la moitié
   droite, sous la colonne de texte » valait `0,3 × distance` : sur un plan
   large (dix unités) cela fait trois unités, et le sujet sort du cadre.
   `Math.min(0,28 × dist, 1,4)`.
4. **UNE OMBRE PORTÉE HAUTE EXIGE UNE SOURCE BASSE.** La lanterne pendait à
   trois mètres : le rayon plongeait, l'ombre tombait au SOL, et son écart
   latéral de trois unités la projetait deux mètres hors du cadre. Le
   grandissement vaut le rapport des distances lampe→mur et lampe→figure ;
   l'écart latéral commande où elle atterrit. Lanterne abaissée à 1,15 et
   ramenée dans l'axe de la figure.
5. **UN MEMBRE NE SE DÉCOUPE QUE S'IL BALANCE DANS LE PLAN DE LA LUMIÈRE.**
   Le bras au maillet se projetait DERRIÈRE le tronc. À `rotation.y = −π/2`
   l'axe X local devient le Z du monde : le bras balance alors dans le plan
   X-Y, celui que la lanterne éclaire de face. Il faut AUSSI décaler l'épaule
   en Z local pour qu'elle atterrisse en X du monde. Et à 42° le bras
   pointait vers la statue, où son ombre se noyait dans celle de la statue :
   redressé à la verticale, le maillet passe dans la part éclairée.

**Un essai a été écrit puis retiré** : deux ombres portées au sol sur la
place du marché, pour dire les contractants sans les incarner. Au ras du
pavé elles se confondaient avec celle de l'étal. Ne pas le reproposer sous
cette forme.

### La plus-value : le fil, et la ligne qu'il écrit (mission `glossaire-mondes-6`, sept. 2026)

Marx donne lui-même les deux images, et elles n'en font qu'une : au
chapitre VII l'exemple est **le fileur** (du coton, une broche, du fil) ; au
chapitre IX il représente la journée par **une ligne droite coupée en b**,
a—b le travail nécessaire, b—c le surtravail. Or le fil qui sort de la
broche EST cette ligne — il ne s'arrête pas quand l'ouvrier a filé la valeur
de sa propre force, il continue dans le même geste, et c'est ce prolongement
qui est la plus-value. La page est cette longueur.

**Une NATURE MORTE SERRÉE**, pas une salle : le bout d'un établi sous une
lampe, la broche, la bobine qui grossit, la craie sur le bois, les pièces.
C'est le cadrage qui fait la différence entre un objet et un « dessin 3D » —
la table du fétichisme marchait pour cette raison. La ligne est **dessinée
sur une texture de canevas** redessinée quand ses valeurs changent, ce qui
lui donne la main tremblante de la craie ; elle ne s'allonge que parce que le
fil s'enroule.

#### La leçon de cadrage, qui vaut pour toutes les pages « plein »

Trois recadrages ratés d'affilée avant de la poser en calculant. À 38° et en
paysage, **la largeur vue vaut 1,07 fois la distance**. La colonne de texte
occupe **43 % de la largeur** : il reste 57 % pour la scène, et l'ensemble
doit y tenir **entier**, sinon on lit une ligne dont la moitié est sous le
texte. Deux façons de s'y prendre, et j'ai essayé les deux :

1. **écarter la caméra** — mais tout devient petit et le sol vide domine ;
2. **raccourcir l'ensemble** — c'est le bon geste. Ramené de 2,3 à 1,5 unité,
   il se pose entre 51 % et 92 % de la largeur, dégagé du texte.

Le décalage de visée se calcule alors : `(0,715 − 0,5) × largeur vue`, soit
**0,80** ici. Un plafond repris d'une autre scène ne vaut rien — sur la force
de travail il était de 1,4, et posé ici à 0,10 puis à 0,80 sans recalculer il
a d'abord tout collé au bord gauche, puis tout jeté hors du bord droit.

**Et une colonne verticale contrarie une figure horizontale.** La mise en
page « marge » a été essayée : dans une colonne de rapport 0,58, le champ
n'est large que de 1,4 unité et la ligne de 1,6 n'y tenait pas. Une scène qui
s'étend en largeur veut « plein » ; une scène qui tient dans un carré peut
prendre la colonne.

### L'accumulation primitive : la terre qu'on ferme (mission `glossaire-mondes-7`, sept. 2026)

Cinquième page-monde, et la dernière grande pièce du Livre&nbsp;I. Le concept
ne dit pas un entassement mais une **séparation** — « au fond du système
capitaliste il y a donc la séparation radicale du producteur d'avec les
moyens de production ». Il fallait donc montrer, non des richesses qui
s'amassent, mais **une ligne qui se pose**, et une terre qui, sans changer,
cesse d'être accessible : l'enclosure. Des pieux plantés un à un en travers
du champ, une haie qui les relie, la chaumière qui perd son toit (« la guerre
aux chaumières »), les moutons dans le clos — les villages ayant été détruits
« pour faire des parcs à moutons ». Au dernier temps la ligne **continue
hors du cadre** : la séparation « se reproduit sur une échelle progressive ».

**LA LEÇON DE CETTE SCÈNE : une scène de plein air se joue en SILHOUETTE.**
Premier jet, tout était brun sur brun et l'on ne reconnaissait rien — un
alignement de patates. Deux causes, et les deux comptent :

1. **L'appoint tuait la silhouette.** Ambiante à 0,55 et hémisphérique à
   0,5 éclairaient la face tournée vers nous. Ramenées à 0,12 et 0,14, le
   soleil restant DERRIÈRE les objets, un pieu redevient noir. Un pieu noir
   sur un ciel d'or est un pieu ; le même pieu éclairé de face n'est qu'une
   boîte.
2. **La caméra était trop haute.** À 3,4 de haut, la ligne passait SOUS
   l'horizon, donc sur la terre sombre : plus de silhouette du tout. Elle
   reste désormais **à hauteur d'homme** (1,0 à 1,7), ce qui fait passer les
   pieux au-dessus de l'horizon, sur le ciel. C'est la condition, pas un
   goût.

Le ciel est un dégradé dessiné sur un canevas de 8 × 256, redessiné seulement
quand la lumière change assez (seuil de 0,012) : c'est lui qui donne la
lumière de l'image, et il n'est éclairé par rien.

**L'image fixe se choisit sur le temps le plus PARLANT, pas sur le plus
avancé.** Elle était d'abord posée sur le clos achevé ; les pieux seuls, à
mi-course, disent mieux le concept — une ligne, et rien encore de pris.

### La forme-salaire : une limite qu'on recouvre (mission `glossaire-mondes-8`, sept. 2026)

Sixième page-monde, et le maillon qui manquait à la chaîne&nbsp;: la force de
travail est achetée, la plus-value est produite — et le **salaire** est la
forme sous laquelle tout cela se présente à ceux qui y sont pris. La page se
tient sur une difficulté que Marx pose d'entrée&nbsp;: « le travail est la
substance et la mesure inhérente des valeurs, mais il n'a lui-même aucune
valeur », de sorte que « prix du travail » est une expression irrationnelle
— qui n'est pourtant pas une bévue de vocabulaire, mais la forme phénoménale
du rapport.

**La scène est une limite qu'on recouvre.** Douze jetons de laiton sur un
comptoir, une marque rouge après le sixième, les six francs comptés à côté&nbsp;;
puis une bande de papier posée en travers, qui couvre les jetons et la
marque, et sur laquelle il n'y a plus qu'une ligne — *douze heures, six
francs*. Au dernier temps, une lumière prend SOUS le comptoir et la coupure
reparaît par transparence.

Trois points de fabrication&nbsp;:

- **Le passage au travers est DESSINÉ sur la texture du papier**, pas obtenu
  par un matériau translucide&nbsp;: un plan opaque ne laisse rien voir, un plan
  translucide laisse voir n'importe quoi, et l'on veut ici que la marque du
  sixième jeton se lise exactement.
- **L'écriture en haut de la bande, la transparence en bas.** Posées au même
  endroit elles se disputaient le papier et l'on ne lisait ni l'une ni
  l'autre.
- **L'apparence pâlit quand la lumière prend dessous** (le texte tombe à 45&nbsp;%
  quand la transparence monte) — c'est le geste de la page&nbsp;: ce qui se dit
  recule quand ce qui est reparaît.

Le cadrage a été posé du premier coup en appliquant la règle écrite pour la
plus-value&nbsp;: ensemble d'une unité et demie, distance calculée pour que la
largeur vue laisse 57&nbsp;% à droite, décalage de visée 0,55.

### La loi tendancielle : une PLANCHE, et non une scène (mission `glossaire-mondes-9`, sept. 2026)

Septième page-monde, la dernière du *Capital*, et la première qui **ne soit
pas une scène** — sur remarque du propriétaire (« n'oublie pas que tu peux
faire autre chose que la 3D si besoin »), mais c'est surtout le concept qui
le commande&nbsp;: **la loi ne porte sur aucun objet**. Elle énonce le comportement
d'un rapport de grandeurs, `pl/(c+v)`, quand `c/v` s'élève. Sa figure propre
est donc un dessin — des axes, la composition du capital en barres sous
l'abscisse, les deux formules dont le dénominateur du taux de profit ENFLE,
et deux courbes. Une nature morte n'aurait ajouté qu'un décor.

Ce que la planche fait voir est le cœur de la notion&nbsp;: la courbe de la
**tendance** tombe de moitié à un septième&nbsp;; les forces contraires la
poussent par en dessous&nbsp;; celle qu'on **observe** reste presque plate. Une
série statistique qui ne montre rien ne réfute donc pas la loi — et c'est
exactement ce que le chapitre des forces contraires annonce.

⚠️ **LA LOI EST AU LIVRE III, QUE LE SITE NE SERT PAS.** Ses citations ne
seraient vérifiables nulle part, et la règle du dossier est que toute
citation mène au passage. Le Livre&nbsp;III est donc **paraphrasé et situé,
jamais cité entre guillemets**&nbsp;; les cinq citations liées portent sur la
PRÉMISSE — la composition du capital et son mouvement —, qui est bien au
Livre&nbsp;I, chapitre XXV. La page le dit au lecteur dans son premier temps,
plutôt que de laisser croire à un oubli. **Tout dossier portant sur un livre
non servi doit faire de même.**

La page signale aussi le **théorème d'Okishio** (1961) et ne tranche pas la
discussion&nbsp;: une page qui présenterait la loi comme acquise donnerait une
idée fausse de l'état de la question.

**Le moteur 2d sert ici sa vraie fonction** : un contexte 2D dessine un trait
mieux qu'un plan texturé, et la page ne charge ni WebGL ni Three.js
(vérifié&nbsp;: zéro `data-three`). Deux réglages de composition à garder — la
planche vit dans la moitié droite (X de 0,475 à 0,905 de la largeur), et
**les formules vivent AU-DESSUS des axes**&nbsp;: posées dedans, elles tombaient
sur les courbes et sur les flèches.

### L'argent : une inversion typographique (mission `glossaire-mondes-10`, sept. 2026)

Huitième page-monde, et la **première des Manuscrits** à passer en dossier
après le travail aliéné. Le fragment de 1844 ne décrit pas un objet mais un
**opérateur**&nbsp;: l'argent détache chaque qualité de celui qui la porte et
permet de réaliser le contraire de ce qu'on est. Sa figure propre n'est donc
ni une scène ni un graphique — c'est une **inversion**, et une inversion se
montre par des mots qui changent de côté.

Un filet vertical partage la page&nbsp;: à gauche ce que je suis, à droite ce que
mon argent peut. Une pièce descend le filet, et chaque mot qu'elle dépasse
traverse et devient son contraire — *laid/beau*, *boiteux/agile*, *sans
esprit/spirituel*, *lâche/hardi*, *malhonnête/honoré*. Au dernier temps la
pièce se retire, les contraires tombent, les mots reviennent, et paraît ce
que le texte oppose à l'argent&nbsp;: aimer suppose de susciter l'amour.

**C'est le quatrième registre du glossaire**, et il faut les tenir
distincts&nbsp;: la SCÈNE (fétichisme, travail aliéné, plus-value, forme-salaire,
accumulation primitive), la PHOTOGRAPHIE (force de travail), la PLANCHE (loi
tendancielle), l'INVERSION TYPOGRAPHIQUE (argent). Le choix se fait sur ce
que le concept est — un objet, un fait, un rapport de grandeurs, une
opération — jamais sur ce qu'on sait faire.

#### ⚠️ AUCUNE CITATION LIÉE, ET C'EST LA RÈGLE POUR LES MANUSCRITS

Le texte des Manuscrits que le site sert est la traduction d'Émile
Bottigelli, **protégée jusqu'en 2046**. En reproduire vingt passages sur une
page publique et indexée n'est pas une décision technique&nbsp;: le troisième
manuscrit est donc **paraphrasé et situé, jamais cité entre guillemets** —
exactement comme le Livre&nbsp;III sur la page de la loi tendancielle, et comme
le faisaient déjà les versions courtes des notions des Manuscrits. Les cinq
couples de mots de la figure donnent la teneur du passage&nbsp;; ils n'en
transcrivent pas une ligne.

**La page du travail aliéné, elle, cite vingt-quatre passages** — elle est
antérieure à cette règle. Si la question devait être tranchée dans le sens
de la prudence, c'est elle qu'il faudrait reprendre.

### La propriété privée : un seul objet, vu deux fois (mission `glossaire-mondes-11`, sept. 2026)

Neuvième page-monde. La thèse pivot des *Manuscrits* — la propriété privée
n'est pas la cause du travail aliéné mais son produit, quoiqu'elle agisse
ensuite sur lui en retour — et sa conséquence sur les hommes&nbsp;: elle réduit
tous les rapports au monde à un seul, le sens de l'avoir, et les autres
s'atrophient faute d'être exercés.

**Marx donne lui-même la figure**, et c'est elle qu'on montre&nbsp;: le marchand
de minéraux ne voit pas la beauté ni la nature propre du minéral, il en voit
la valeur marchande. La scène est donc UN SEUL OBJET VU DEUX FOIS — un
cristal tourne sous une lampe, ses facettes accrochent le jour&nbsp;; on approche
la balance, on lui noue une étiquette, un nombre paraît, et **il s'éteint**&nbsp;;
au dernier temps l'étiquette tombe et il reprend la lumière en jetant des
couleurs sur le bois. Rien n'a changé dans la pierre.

Trois corrections à retenir, toutes vues à la première image&nbsp;:

1. **Un icosaèdre régulier se reconnaît pour ce qu'il est** — un dé à vingt
   faces. On tire ses sommets au hasard (en les appariant par position, pour
   que les faces restent jointives) et on l'étire&nbsp;: il redevient une pierre
   clivée.
2. **Sous une lampe chaude et le tone mapping ACES, un rouge sombre vire au
   SAUMON.** L'étoffe sous la pierre, en `0x2a120f`, rendait rose vif et
   tirait tout l'œil. Passée au gris (`0x231d19`), elle se tient. Se méfier
   des bruns-rouges très sombres dans les scènes à lampe.
3. **L'extinction doit être franche pour se lire** : de `0.78` à `0.27` en
   clair et de `0.10` à `0.97` en rugosité. À mi-course elle ne se voyait
   pas, et l'image fixe a été déplacée de 3,6 à 4,0 pour tomber sur le temps
   que sa légende décrit.

### Les besoins : la fenêtre qui se resserre (mission `glossaire-mondes-12`, sept. 2026)

Dixième page-monde. Le fragment du troisième manuscrit énonce deux mouvements
et affirme qu'ils n'en font qu'un&nbsp;: d'un côté on invente des jouissances
pour ceux qui peuvent payer, de l'autre on abaisse le seuil de ce qui compte
comme besoin — la lumière, l'air, la propreté la plus élémentaire cessant
d'en être. La scène les montre **en même temps, dans une seule image**&nbsp;: le
rebord d'une fenêtre se charge d'objets pendant que l'ouverture se referme et
que le jour baisse.

**LE DERNIER TEMPS NE VIDE PAS LE REBORD**, et c'est un point de doctrine, pas
un choix plastique. Vider serait faire dire au texte l'inverse de ce qu'il
dit&nbsp;: c'est l'économie politique qui prêche le renoncement, et Marx le lui
reproche. La fenêtre se rouvre **plus grande qu'au départ**, et les mêmes
objets, espacés et éclairés, redeviennent distincts — ce qui sépare un besoin
d'un autre n'est pas son objet mais son rapport.

Deux points de fabrication&nbsp;:

- **L'ouverture est un VRAI TROU** — quatre panneaux mobiles autour d'elle,
  jamais un faux trou noir devant un mur plein. C'est la leçon de la force de
  travail, et ici elle sert deux fois, puisque ce sont les panneaux qui
  referment le jour.
- **Une pièce qui perd sa lumière tombe au NOIR ABSOLU**, et l'image ne dit
  alors plus rien&nbsp;: on ne voit plus le rebord se charger, c'est-à-dire la
  moitié de l'argument. Une veilleuse chaude très faible, qui ne vient de
  nulle part, garde les objets lisibles&nbsp;; et l'image fixe a été reculée de
  4,1 à 3,4 pour tomber sur le moment où les deux mouvements se voient
  ensemble, plutôt que sur le plus sombre.

### Les trois dernières des Manuscrits (mission `glossaire-mondes-13`, sept. 2026)

**Toutes les notions du glossaire qui méritaient une page en ont une.**
Objectivation, être générique, communisme — écrites d'un trait, chacune avec
sa figure, et toutes **sans citation liée** (règle Bottigelli, voir la mission
`glossaire-mondes-10`).

- **Objectivation — le cachet et la cire.** Le concept est le fait NEUTRE
  dont l'aliénation n'est qu'une modalité&nbsp;: il fallait donc une figure qui
  montre un passage de forme, et rien de plus — la dépossession, la page du
  travail aliéné la porte déjà. Un cachet presse, se relève&nbsp;; la forme est
  passée dans la cire, et **le cachet est intact**. La scène devait être belle
  plutôt que sombre&nbsp;: objectiver n'est pas perdre.
- **Être générique — une mesure, ou toutes.** Le concept se démontre par une
  comparaison, la figure en est donc une&nbsp;: à gauche des cellules hexagonales
  identiques qui se répètent, à droite cinq formes dont aucune ne ressemble à
  la précédente, la dernière ne répondant à aucun besoin — et c'est elle que
  la lumière prend. Au dernier temps tout retombe à la mesure unique.
- **Communisme — le retour qui n'est pas un cercle.** Ni scène ni objet,
  parce que le concept n'est ni l'un ni l'autre&nbsp;: c'est la **forme d'un
  mouvement**. Deux tracés partis du même point — un cercle en pointillé qui
  se referme (le communisme grossier revient exactement d'où il est parti),
  une spirale pleine qui revient au-dessus (la suppression positive, accomplie
  en conservant toute la richesse acquise) — et l'écart mesuré entre les deux
  arrivées.

#### Deux pièges revus, et une règle de cadrage confirmée

1. **Un rouge sombre vire au saumon sous une lampe chaude** — déjà noté pour
   la propriété privée, repayé sur la cire du cachet. Descendre franchement
   le rouge (`0.56, 0.09, 0.06`) et couper l'émissif.
2. **Un objet qui monte sort du cadre par le haut** : le cachet relevé à 0,62
   avait la tête coupée. Vérifier la course VERTICALE comme on vérifie la
   largeur.
3. **La règle de cadrage vaut aussi pour une RANGÉE** : l'ensemble de l'être
   générique faisait 2,3 unités, la moitié droite n'en offrait que 1,95, et la
   cinquième forme — celle qui porte l'argument — sortait. Resserrée à 2,0 et
   la caméra portée à 3,4, elle tient.

### La journée de travail, et l'ouverture du seuil (mission `glossaire-mondes-14`, sept. 2026)

Le propriétaire a demandé de passer **aux autres notions du glossaire**. Il
faut le noter, parce que cela desserre une règle écrite ici même&nbsp;: « on
n'écrit une page que lorsqu'on a quatre cents mots à dire », qui avait
justifié de laisser soixante-deux notions dans l'abécédaire.

**La règle n'est pas abolie, elle est appliquée avec un seuil plus bas.** Sur
les soixante-deux, la plupart restent des moments d'un même argument —
« Forme simple », « Département I », « Moyen de paiement », « Valeur
transférée » — qui se lisent mieux dans l'abécédaire et dans le laboratoire
qu'étirés sur mille cinq cents mots. **Une douzaine portent un chapitre
entier**, et c'est celles-là qui prennent une page&nbsp;: journée de travail,
coopération, division du travail et manufacture, machinisme, armée de
réserve, capital constant et variable, travail mort et vivant, la valeur qui
se valorise, valeur d'usage et valeur, la forme-valeur (une page pour la
séquence entière, pas cinq), subsomption réelle, accumulation.

**La journée de travail — la toise, et la barre.** Une toise verticale
graduée en heures&nbsp;; deux traits gravés, la limite morale et la limite
physiologique&nbsp;; un index de laiton qui monte de dix à dix-huit, passe la
première sans rien rencontrer, approche la seconde&nbsp;; puis une barre de fer
se fixe en travers et l'index redescend contre elle. **Elle est VERTICALE, et
c'est délibéré**&nbsp;: la ligne a—b—c de la plus-value est horizontale, et deux
pages voisines ne doivent pas se ressembler.

Deux pièges, dont un pour la troisième fois&nbsp;:

- **Une figure HAUTE ne tient pas dans un cadre en paysage.** À 3,7 unités la
  toise sortait par les deux bouts, et il aurait fallu reculer de six pour la
  voir entière — la graduation devenait alors illisible. La règle de cadrage
  déjà écrite pour la largeur vaut pour la HAUTEUR&nbsp;: la hauteur vue vaut
  0,69 fois la distance à 38°.
- **Un rouge clair vire au saumon sous une lampe chaude** — troisième fois
  (l'étoffe de la propriété privée, la cire du cachet, la colonne d'heures).
  Descendre franchement le rouge, et se méfier de tout rouge vif dans une
  scène à lampe.

### La coopération : la poutre, les cordes, et l'écart (mission `glossaire-mondes-15`, sept. 2026)

Le chapitre XIII ne dit pas que plusieurs font plus qu'un&nbsp;: il dit qu'ils
font **plus que leur somme**, et que cet excédent n'est le prix de personne —
le capitaliste achète chaque force à sa valeur et ne paie rien pour la
combinaison, qui n'est la propriété d'aucun vendeur. La figure devait donc
rendre l'écart **mesurable**, sans quoi elle ne dirait que « à plusieurs on
soulève mieux », ce qui n'est pas le concept.

Une poutre de pierre, des cordes qui s'attellent une à une vers une chèvre,
et à côté une règle à **deux index**&nbsp;: la somme des forces individuelles, et
ce qui est réellement soulevé.

#### Trois erreurs de figure, dont deux valent pour toute scène à démonstration

1. **L'ÉCART DOIT PERSISTER AU BOUT DE LA COURSE.** Premier jet&nbsp;: la hauteur
   réelle suivait une racine, si bien qu'à pleine charge les deux index se
   rejoignaient — la force collective n'existait plus qu'à mi-course, et la
   figure démontrait le contraire de la thèse. La somme reste linéaire, le
   tout lui ajoute un terme **quadratique**&nbsp;: l'excédent grandit avec le
   nombre, ce qui est bien ce que dit le chapitre.
2. **Une structure à quatre montants clairs passe pour un MEUBLE.** La chèvre
   lisait comme une chaise et la pierre comme son assise. Deux montants
   sombres et minces, la charge nettement décollée du sol, son ombre dessous&nbsp;:
   la même géométrie redevient un palan.
3. **Sous une lampe chaude, un gris moyen passe pour du bois clair.** Il faut
   descendre franchement (0x584f45 dans la texture) pour qu'une pierre se lise
   comme une pierre. C'est le cousin du piège du rouge qui vire au saumon.

### L'armée de réserve : l'appareil, et le côté où l'on met la preuve (mission `glossaire-mondes-16`, sept. 2026)

Le chapitre&nbsp;XXV renverse une prémisse que la lecture malthusienne et la
lecture conjoncturelle partagent&nbsp;: la population ouvrière disponible n'est
pas une donnée que l'accumulation rencontre, c'est un produit qu'elle
fabrique — et qui devient ensuite le levier de l'accumulation et le poids
qui pèse sur les salaires.

**LE VOCABULAIRE HYDRAULIQUE EST CELUI DE MARX**, et c'est ce qui autorise la
figure&nbsp;: réservoir, canaux de décharge, forme flottante, attirer et
repousser, engagée et dégagée, tendre et détendre. Une colonne de verre —
l'armée active — et une cuve large — la réserve — tiennent le même liquide&nbsp;;
une pompe, l'accumulation, prend dans la cuve et verse dans la colonne&nbsp;; puis
un TROP-PLEIN s'ouvre au haut de la colonne et tout le surplus repart à la
cuve, ce qui est la thèse même (la demande de travail croît en masse et
décroît en proportion). Un flotteur suit la réserve, un FLÉAU renverse son
mouvement, et l'aiguille du prix du travail descend d'autant qu'elle monte&nbsp;:
**l'inversion est faite mécaniquement, à la vue de tous, et la liaison est
rigide** — sans quoi elle serait une affirmation et non une démonstration.

#### ⚠️ SUR UNE PAGE « PLEIN », LA PREUVE VA À DROITE

Le défaut le plus grave de cette scène a vécu trois versions&nbsp;: **le cadran
était à gauche**. Or le voile de `.nt--plein` est opaque à 94&nbsp;% jusqu'à
560&nbsp;px, encore à 55&nbsp;% à 820&nbsp;px, et ne s'efface qu'à 1040&nbsp;px — soit, à
1380&nbsp;px de large, **au-delà de 75&nbsp;% seulement**. Mesuré&nbsp;: le cadran tombait
à 47&nbsp;% de la largeur, c'est-à-dire dans le noir. La démonstration se jouait
sous le texte.

La règle qui en sort, et elle vaut pour toute scène « plein » à venir&nbsp;:
**ce qui est grand supporte d'être assombri, ce qui est fin ne le supporte
pas.** L'appareil a donc été retourné — colonne à gauche, cuve au milieu,
cadran au bout&nbsp;: mesuré après coup, colonne 49–55&nbsp;%, cuve 61–82&nbsp;%, cadran
**84–92&nbsp;%**. C'est ce que faisait déjà, sans que ce soit écrit, la règle à
deux index de la coopération.

#### Quatre autres corrections, toutes vues à l'image

1. **Un texte de cartouche doit tenir dans sa texture.** « ARMÉE ACTIVE » à
   62&nbsp;px débordait de quarante pixels et se lisait « RMÉE ACTIV ». La taille
   se cherche à la mesure (`measureText`) jusqu'à tenir.
2. **La tuyauterie se range EN PROFONDEUR.** À la même distance, quatre tubes
   se lisaient comme un enchevêtrement&nbsp;: le refoulement passe derrière, le
   trop-plein devant, et chacun se suit du regard. Une conduite qui s'arrête
   en l'air DEVANT un récipient n'y entre pas&nbsp;: elle doit passer derrière.
3. **Un mouvement de section doit s'éteindre avec elle.** Le cycle industriel
   — une oscillation en fonction de `g` — courait encore sous le dernier
   temps, où l'on compare deux arrivées et où rien d'autre ne doit bouger.
4. **Une comparaison exige que les deux termes soient là EN MÊME TEMPS.** Le
   dernier temps oppose le filet du dehors (l'accroissement naturel de la
   population) à ce que déverse le trop-plein&nbsp;; la pompe étant alors à
   l'arrêt, il n'y avait rien à comparer et l'argument ne se voyait pas. Elle
   reprend une demi-section plus tôt. Et deux objets voisins mal joints — le
   bec et son filet, décalés pendant une arrivée glissée — se lisent comme
   une erreur, pas comme un mouvement.

#### Un piège d'outillage, à ajouter à la liste

**Le serveur de test doit servir le FICHIER avant le DOSSIER.**
`oeuvres/capital-1` est à la fois `capital-1.html` et le dossier des textes&nbsp;;
un serveur qui teste le dossier d'abord rend 404 (ou redirige), et l'on croit
la page cassée. C'est écrit depuis `seo-maillage-interne` — je l'ai repayé.

#### Vérifié

Les **treize citations** relevées une par une dans le texte que la liseuse
sert réellement (chargé en vrai, 326&nbsp;694 caractères&nbsp;: zéro manquante) — c'est
le seul contrôle qui vaille, le générateur ne pouvant pas le faire. Sonde de
contraste sur le rendu&nbsp;: **0 échec sur 115 mesures**, minimum 4,56 (le blanc
sur rouge du bouton, valeur maison), aucun texte sous 11&nbsp;px, aucune cible
sous 24&nbsp;×&nbsp;24. Détecteur statique&nbsp;: **0 constat**. Chorégraphie relevée
position par position à la sonde (le rAF est gelé dans l'onglet piloté) et
**entièrement réversible** — on remonte, l'appareil se range exactement.
Zéro débordement horizontal à 1380 et 375&nbsp;px&nbsp;; à 375&nbsp;px, pas de Three.js,
image fixe et légende. `gen-seo --check` à jour et idempotent.

### La manufacture et la machine : deux scènes qui riment (mission `glossaire-mondes-17`, sept. 2026)

Les chapitres XIV et XV se suivent et s'appellent&nbsp;: la manufacture a dû,
pour tenir, réduire l'outil à un geste unique — et c'est cette réduction qui
rend un mécanisme capable de le saisir. Les deux pages sont donc **le même
atelier à deux étapes**, et la rime est voulue&nbsp;: là les outils pendent
immobiles à leurs chevilles, ici ils sont serrés dans un bâti et entraînés
d'en haut. Ce n'est pas un moule&nbsp;: c'est un avant et un après.

**La division du travail — le râtelier.** Marx donne la figure et elle est
vérifiable&nbsp;: à Birmingham, cinq cents variétés de marteaux, dont chacune ne
sert qu'à un seul procès. La différenciation de l'OUTIL est la trace
matérielle de la décomposition de l'homme, et c'est la seule qu'on puisse
montrer sans figure humaine — la règle de la maison interdisant de découper
une figure dans un groupe sculpté. Un marteau au centre, celui de l'artisan&nbsp;;
puis les rangées se remplissent du centre vers les bords de variantes presque
identiques&nbsp;; puis le grand marteau vient prendre sa place parmi elles, à la
taille commune — la forme commune est perdue. Sur l'établi, la roue de
carrosse ne change pas&nbsp;: ce n'est pas le produit qui change, c'est la manière
de le faire.

**La machine-outil — la transmission.** Le rouet et sa broche unique, puis le
bâti et ses douze broches, puis la courroie qui descend de très haut — et **le
moteur n'est pas dans le cadre**. Cette absence EST l'argument&nbsp;: le moteur a
été l'homme, l'âne, l'eau, la vapeur, et la coupure n'est pas là. Enfin
d'autres courroies montent aux deux bords, et le cadran s'élève&nbsp;: ce qu'on ne
peut plus prendre en longueur se prend en vitesse.

#### ⚠️ UNE TEXTURE QUI PORTE SA COULEUR NE SE MULTIPLIE PAS PAR UN SECOND BRUN

Le défaut le plus coûteux de la mission, et il se répétera si on ne l'écrit
pas. `map: boisTex, color: 0x5b4831` multiplie la couleur de la texture
(`#4a3623`) par celle du matériau&nbsp;: le panneau tombait à **(27, 12, 5)**,
c'est-à-dire au noir, et l'on croyait alors que **le métal était trop clair**
— alors qu'il était juste et que c'était le bois qui avait disparu. J'ai perdu
trois passes à corriger la couleur du fer avant de mesurer les pixels. La
règle&nbsp;: quand une texture porte déjà sa couleur, le `color` du matériau est
une **teinte claire** (0x9e8668, 0xc4ac88…), jamais un second brun sombre.

Et le corollaire de méthode&nbsp;: **on échantillonne les pixels de la capture
avant de conclure quoi que ce soit sur une couleur.** Une tête de marteau
mesurée à (125, 107, 93) n'est pas blanche&nbsp;; elle le paraissait parce que son
fond était à (27, 12, 5).

#### Trois autres leçons d'éclairage et de composition

1. **Une source proche demande une intensité bien plus faible qu'une source
   lointaine.** À 2,9 et 1,7 unité, tout ce qui était sur le panneau saturait,
   manches de bois compris. C'est l'éclairement qu'il fallait corriger, pas
   les matières.
2. **Une source hors champ vaut mieux qu'un luminaire mal placé.** Rapprochée
   pour rendre son abat-jour visible dans le cadre, la lampe changeait les
   ombres des dix-neuf marteaux en pans noirs qui se recouvraient. Le
   luminaire, jamais visible dans aucun des deux cadres, n'a pas été dessiné&nbsp;:
   c'est la flaque de lumière qui compte, pas son ustensile.
3. **La colonne collante est plus ÉTROITE que l'image fixe** — c'est l'inverse
   de la hauteur, et on l'oublie. En « marge », la largeur vue vaut 0,82&nbsp;× la
   distance en portrait contre 1,10&nbsp;× en paysage&nbsp;: un objet posé à ±0,74 tient
   dans la capture et sort de la colonne. Tout objet qui BOUGE latéralement
   (ici le rouet poussé de côté) doit être vérifié à la position portrait.

#### Et deux objets retirés, ce qui vaut mieux qu'un objet illisible

- **Le tabouret vide** de la machine-outil&nbsp;: posé sur l'établi il devenait une
  table, posé au sol devant il sortait par le bas du cadre. Ce qui porte
  l'absence de la main, c'est le rouet POUSSÉ DE CÔTÉ, qui était l'outil de
  cette main.
- **Les machines des autres courroies**&nbsp;: un bâti gris et une grosse poulie
  pâle par courroie, posés au sol donc à demi cachés par l'établi, l'un juste
  derrière le rouet — de l'encombrement, pas un système. Il ne reste que les
  courroies, qui sortent de derrière l'établi et montent hors champ. Ce
  qu'elles entraînent n'a pas besoin d'être montré.

Au passage&nbsp;: **le cap d'un cylindre retourne son UV en miroir** (« TOURS » se
lisait « SRUOT »), et un mot de cinq lettres redressé à la main sur une
pastille de cent vingt pixels ne se lit de toute façon pas — la graduation dit
assez.

#### Vérifié

Les **trente-six citations** des deux pages relevées une par une dans le texte
que la liseuse sert réellement (section IV chargée en vrai, 388&nbsp;270
caractères&nbsp;: zéro manquante). Détecteur statique&nbsp;: **0 constat** sur chacune
des deux pages. Chorégraphies relevées position par position à la sonde et
**entièrement réversibles**. Zéro débordement horizontal à 1380 et 375&nbsp;px&nbsp;; à
375&nbsp;px, pas de Three.js, image fixe et légende. Console sans erreur.
`gen-seo --check` à jour et idempotent.

#### Un piège d'outillage, repayé

**Le serveur de test doit servir le FICHIER avant le DOSSIER.**
`oeuvres/capital-1` est à la fois `capital-1.html` et le dossier des textes.
C'est écrit depuis `seo-maillage-interne`, et le serveur jetable de la séance
le refaisait&nbsp;: 404, et l'on croit la page cassée.

### Le capital comme mouvement, et le fleuve (mission `glossaire-mondes-18`, sept. 2026)

Deux notions qui se répondent&nbsp;: le chapitre&nbsp;IV définit le capital comme un
mouvement de la valeur qui revient grossie, le chapitre&nbsp;XXIV montre ce que
ce mouvement fait au TITRE de celui qui l'entretient.

**La valeur qui se valorise — le même plateau, six fois.** Le concept n'est
pas un objet mais un mouvement, et il ne fallait pourtant pas d'un circuit&nbsp;:
le jeu du site en est un, et la page du communisme a déjà ses deux tracés.
Le mouvement se joue donc SUR PLACE — un plateau de comptoir où la forme
alterne (une colonne d'écus, un ballot de coton, les écus de nouveau)
pendant que la grandeur monte d'un dixième à chaque tour, et une ardoise qui
inscrit la série jusqu'à ce que la dernière ligne se perde sous le bord.

⚠️ **LA GRANDEUR NE CHANGE QUE QUAND LA FORME EST INVISIBLE.** La taille de
la colonne d'écus se met à jour au demi-tour, celle du ballot au tour
entier&nbsp;: autrement on voit GROSSIR UN OBJET, là où il faut voir REVENIR UNE
SOMME PLUS GRANDE. C'est la même règle que pour le fondu enchaîné d'un plan
au cinéma, et elle décide de ce que la figure démontre.

**L'accumulation — la goutte et le fleuve.** L'image est de Marx («&nbsp;tout
capital avancé se perd comme une goutte dans le fleuve toujours grossissant
de l'accumulation&nbsp;») et elle vaut une démonstration. Une planche 2d&nbsp;: une
goutte, un filet, sept confluents qui entrent l'un après l'autre, et le fil
d'origine qui GARDE LA MÊME ÉPAISSEUR. Ce n'est pas la goutte qui disparaît,
c'est sa part — et c'est de ce rapport que se lit l'argument.

**On NOMME, on ne chiffre pas.** Le chapitre ne donne aucun taux
d'accumulation&nbsp;: des pourcentages le long du fleuve auraient été inventés.
Deux mentions suffisent, «&nbsp;LE CAPITAL AVANCÉ&nbsp;» et «&nbsp;L'ACCUMULATION&nbsp;», et
le rapport du fil au fleuve se lit directement.

#### Trois erreurs de tracé, dont deux valent pour toute bande à largeur variable

1. **Un élargissement exponentiel LISSE donne un cône, pas un fleuve** — une
   figure géométrique, et qui efface le fait que chaque tour ajoute. La
   largeur gagne PAR PALIERS, à chaque confluent&nbsp;; et sept confluents à
   rapport modeste valent mieux que cinq à rapport fort, qui laissaient le
   fleuve en cheveu sur toute sa moitié haute avant de l'ouvrir d'un coup.
2. **Une bande à largeur variable se construit en trois temps&nbsp;: la LIGNE,
   puis sa DÉRIVÉE, puis la largeur sur la NORMALE de cette dérivée.** Avoir
   confondu la direction de la bande avec sa normale étalait les affluents le
   long de leur propre course au lieu d'en travers.
3. **Un affluent dessiné SOUS le fleuve n'y entre pas** : sa moitié utile
   passe dessous, et il ne reste à l'image qu'un croissant détaché. Ils se
   dessinent par-dessus, et leur pointe se pose DANS le lit, un peu en deçà
   de l'axe. Au passage, un affluent en pointe fine lit comme une lame&nbsp;:
   l'amont s'arrondit.

Et une contrainte de composition à retenir&nbsp;: **une course DIAGONALE est ce
qui s'accommode des deux cadres.** En « marge », la scène est vue dans une
colonne de rapport 0,57 et dans une image fixe de rapport 1,60&nbsp;: une
descente verticale s'écrase dans la seconde, une course horizontale dans la
première.

#### Un faux positif du détecteur, à ne pas « corriger »

`em-dash overuse` sur la page de la valeur qui se valorise&nbsp;: sur
vingt-sept tirets cadratins, **dix-huit sont la notation A—M—A et M—A—M**,
qui est celle de Roy et celle de l'abécédaire. Il en reste neuf en prose,
soit un pour mille cinq cents caractères — très en deçà de la saturation que
la règle vise. Ne pas défaire la notation pour satisfaire un compteur. (La
première rédaction en avait bien vingt-six en prose, et ceux-là ont été
retirés&nbsp;: le détecteur avait raison sur le fond.)

#### Vérifié

Les **trente-neuf citations** des deux pages relevées une par une dans le
texte que la liseuse sert (sections II et VII chargées en vrai&nbsp;: zéro
manquante). Détecteur statique&nbsp;: **0 constat** sur l'accumulation, un seul
sur l'autre, documenté ci-dessus. Sonde de contraste sur le rendu&nbsp;: **0
échec sur 125 mesures**, minimum 4,56. Chorégraphies relevées position par
position et **réversibles** (la série revient à cent, la première ligne
seule). La page de l'accumulation ne charge NI WebGL NI Three.js (vérifié&nbsp;:
`typeof THREE` vaut `undefined`). Zéro débordement horizontal, console sans
erreur, `gen-seo --check` à jour et idempotent.

### Ce qui entoure et ce qui façonne (mission `glossaire-mondes-19`, sept. 2026)

Deux notions aux deux bouts du livre&nbsp;: la première page (valeur d'usage et
valeur) et le bilan de la cinquième section (subsomption réelle).

**Valeur d'usage et valeur — trois mesures, puis une.** «&nbsp;Comme valeurs
d'usage, les marchandises sont avant tout de qualité différente&nbsp;; comme
valeurs d'échange, elles ne peuvent être que de différente quantité.&nbsp;» La
figure est cette phrase&nbsp;: trois choses sur un comptoir, chacune avec SA
mesure — l'aune, les poids, le boisseau —, puis les corps passent au fantôme,
les trois mesures se retirent, un sablier paraît, et trois tas de sable se
forment de trois grandeurs différentes. Deux points de doctrine sont tenus
par la scène et non par le texte seul&nbsp;: la terre et la laine brute NE
REÇOIVENT PAS DE TAS (ce qui est utile sans provenir du travail est une
valeur d'usage sans être une valeur), et **au dernier temps les corps
reviennent SANS que les tas s'effacent** — la marchandise est deux choses à
la fois, et le chapitre ne dit pas que l'une remplace l'autre.

**Subsomption réelle — l'espalier.** La distinction est celle d'une forme qui
ENTOURE et d'une forme qui FAÇONNE, et le jardinier la pratique depuis
toujours. Un arbre pousse comme il veut&nbsp;; un treillage se pose derrière lui
et rien de l'arbre n'en est changé&nbsp;; puis on taille et on palisse, et la
forme de l'arbre EST devenue celle du treillage. Au dernier temps le
treillage s'efface et l'arbre garde la forme&nbsp;: c'est ce qui distingue une
subsomption réelle d'un simple commandement — elle s'est inscrite dans la
chose. Chaque branche existe en deux états, libre et palissée, et ses nœuds
sont interpolés&nbsp;: réversible par construction.

**La page dit ce que le vocabulaire cache.** ⚠️ Corrigé en oct. 2026 (vague 5
de la réécriture) : la première version affirmait que « subsomption
formelle » et « subsomption réelle » ne figurent pas dans le Livre I publié.
C'était FAUX : le texte allemand les emploie au chapitre sur la plus-value
absolue et relative (la traduction anglaise de 1887 a « formal / real
subjection », ch. XVI) ; c'est la traduction de Roy, celle que le site sert,
qui ABRÈGE le passage et laisse tomber les deux termes (ainsi que le
paragraphe sur les formes intermédiaires). Ils sont développés dans le
manuscrit inédit de 1863-1866. **Quand une page porte un terme que le texte
servi n'emploie pas, elle le dit — et elle dit pourquoi : ici, une coupe du
traducteur, non un silence de Marx.**

#### ⚠️ LA COLONNE COLLANTE EST PLUS ÉTROITE QUE L'IMAGE FIXE — troisième fois

Écrit à la mission précédente, repayé deux fois dans celle-ci. En « marge »,
la largeur vue vaut **0,82&nbsp;× la distance en portrait contre 1,10&nbsp;× en
paysage**&nbsp;: un objet parfaitement cadré dans la capture sort de la colonne.
Mesuré ici&nbsp;: la motte de terre à −4&nbsp;% de la largeur et le sablier à 99&nbsp;%.
**Tout objet des extrémités se vérifie à la position PORTRAIT, par
projection, jamais à l'œil sur l'image fixe.** Deux passes ont été
nécessaires parce que j'ai d'abord estimé la largeur au calcul au lieu de la
projeter&nbsp;: c'est la projection qui tranche.

#### Deux autres leçons

1. **UN FANTÔME EST PÂLE, FROID, TRANSLUCIDE, ET IL LUIT.** Premier jet&nbsp;:
   les corps étaient teints vers un gris moyen. Les matières déjà beiges ne
   bougeaient presque pas, et la barre de fer, seule sombre, blanchissait
   toute seule — l'inverse de ce qu'il fallait. Il faut aller vers un gris
   CLAIR et FROID, baisser l'opacité franchement, et ajouter un émissif
   faible&nbsp;: sans lui, un objet translucide sur fond sombre disparaît au lieu
   de devenir spectral.
2. **En perspective, ce qui est DERRIÈRE remonte.** Les poids posés en amont
   de la barre de fer se projetaient DESSUS et l'on croyait à un plateau de
   balance. Un objet d'arrière-plan destiné à rester distinct se décale
   latéralement, pas seulement en profondeur.

#### Vérifié

Les **trente-cinq citations** des deux pages relevées une par une dans le
texte que la liseuse sert (sections I, IV et V chargées en vrai&nbsp;: zéro
manquante). Détecteur statique&nbsp;: **0 constat** sur chacune. Chorégraphies
relevées position par position et **réversibles**. Cadrage vérifié PAR
PROJECTION en portrait (les six objets extrêmes entre 6&nbsp;% et 93&nbsp;% de la
largeur). Zéro débordement horizontal, console sans erreur, `gen-seo --check`
à jour et idempotent.

### Les paires, et le renvoi (mission `glossaire-mondes-20`, sept. 2026)

Trois notions restaient en plan, et pour la même raison : ce sont des
**paires** ou des **séries**. Capital constant et capital variable, travail
mort et travail vivant, les six formes de la valeur. Marx les pose ensemble
et elles ne se comprennent pas séparément — mais deux entrées de lexique
pointant le même dossier auraient servi le même texte à deux adresses, ce
qu'un moteur compte comme du doublon ; et le générateur refuse par ailleurs
une clé de lexique qui ne correspond à aucune fiche de l'atelier, de sorte
qu'on ne pouvait pas inventer un terme « La forme-valeur ».

**Le remède est celui du dictionnaire : `voir` dans le lexique.** Une entrée
porte la page, les autres RENVOIENT vers elle. Elles gardent leur définition
et leur place dans l'abécédaire — on cherche « forme argent », il faut la
trouver à F — mais leur lien mène à la page commune. Une seule URL, aucun
doublon, et **rien à changer dans les fiches de l'atelier**. Le générateur
échoue bruyamment si un `voir` nomme une notion inexistante ou une notion
sans page.

**`page.slug` va avec.** L'adresse d'une notion est d'ordinaire le slug de
son nom ; quand la page porte un titre que le lexique ne peut pas porter,
elle nomme son adresse (`/glossaire/forme-valeur` pour l'entrée « Forme
simple »). Deux notions qui demanderaient la même adresse font échouer la
génération.

#### La forme-valeur — LES QUATRE PLANCHES, et pas de 3D

Une nature morte de six marchandises sur un comptoir a été construite
d'abord, puis **abandonnée** : six solides génériques vus de trois quarts
restent six solides génériques, et c'est le reproche déjà entendu. La bonne
figure était sous la main : **Marx donne lui-même la forme-valeur sous forme
IMPRIMÉE**, en quatre planches dont la dernière porte une accolade. Le
concept n'est pas un objet mais une manière de s'exprimer ; sa figure propre
est typographique.

Les quatre formes sont **les mêmes termes qui changent de place**, et c'est
tout l'argument du chapitre : entre la forme développée et la forme
générale, Marx n'écrit aucune équation nouvelle, il lit la série à l'envers.
Le lecteur le voit parce que rien n'apparaît ni ne disparaît — les lignes
traversent l'accolade.

Deux dispositifs typographiques portent ce que le texte seul peine à tenir.
Le côté droit est toujours celui de l'équivalent, et il est **imprimé
CREUX** : ce qui sert de miroir n'exprime pas sa propre valeur. Et au
troisième temps la ligne **se recompose** — les deux membres s'effacent, les
places s'échangent, ils reparaissent de l'autre côté avec leurs deux noms.
Ils ne se croisent pas : premier jet, ils se traversaient au milieu du cadre
et l'on lisait deux mots imprimés au même endroit. On ne peut pas lire
l'équation dans les deux sens à la fois, et la figure doit le dire.

Trois points de fabrication : **il n'y a qu'UN signe d'égalité par ligne**,
et il appartient à la série, non au terme qui lui fait face (un signe par
terme en donnait deux dans la forme simple) ; sa place ne dépend pas du
terme mais de la planche, au milieu du blanc tant qu'il n'y a pas
d'accolade, contre la colonne de gauche dès qu'il y en a une ; et **le blanc
autour du signe doit loger le signe ET l'accolade** — posés au même endroit,
le « = » se lisait comme un défaut d'impression.

#### Capital constant et variable — LE COMPTOIR, ET LES DEUX PILES

Le chapitre VIII ne classe pas des choses, il compare deux **comportements
de grandeur** : il faut donc pouvoir COMPTER, et un atelier avec un ouvrier
et une machine aurait montré des choses là où il fallait montrer des
nombres. D'où les pièces — une avance en une seule colonne, indistincte
comme elle l'est dans les livres ; elle se partage ; les deux parts sont
dépensées et le comptoir reste vide ; puis le produit se monte de deux
manières, les pièces sombres qui REPARAISSENT (métempsycose, le mot est de
Marx) et les claires qui ne viennent d'aucune pile.

**Le dernier temps est la démonstration, et il tient à un second crochet.**
On double le prix du coton : la part sombre double, la colonne monte
d'autant, l'anneau de l'avance monte d'autant. **Deux crochets de même
longueur à deux hauteurs différentes** — le témoin d'avant et celui d'après
— disent alors que l'écart n'a pas bougé d'une pièce. Sans le second, la
figure ne prouvait rien.

⚠️ **UN `metalness` PROCHE DE 1 SANS ENVIRONNEMENT REND NOIR.** Il ne rend
que ce qu'il réfléchit, et il n'y a rien à réfléchir dans ces scènes : les
pièces claires sortaient **plus sombres que les sombres**, c'est-à-dire que
la figure disait le contraire de l'argument. On descend le métal (0,4-0,5)
et l'on garde la couleur. Vaut pour toute scène à métal.

#### Travail mort et vivant — LE FER ET LA FLAMME

La paire n'a pas de chapitre à elle (VII, VIII, IX, X, XV), et la page le
dit d'emblée : c'est un **fil**, non un concept local, et un rapport ne se
démontre qu'en le suivant là où il agit. D'où deux sections de citations.

Les deux images sont de Marx à la lettre : « le fer se rouille, le bois
pourrit », et le travail vivant « lèche de sa flamme » ce qu'il ressuscite.
Ce que la flamme atteint tourne, ce qu'elle quitte s'arrête et se rouille ;
au troisième temps elle se retire tout à fait, et la démonstration ne coûte
qu'un aller-retour. Puis la masse grossit et tourne seule, et la flamme est
portée sur une orbite qu'elle ne choisit pas.

**L'angle des roues est ACCUMULÉ, et c'est le seul endroit du dossier où la
règle « tout est fonction de g » cède.** La raison : ce qui doit se voir,
c'est qu'une roue S'ARRÊTE quand la flamme s'en va. Une rotation calculée
sur la position reviendrait en arrière au lieu de s'arrêter, et dirait le
contraire de l'argument. Tout le reste reste réversible.

**DU FER GRIS SUR DU NOIR RESTE BOUEUX quoi qu'on fasse.** Les valeurs ont
été renversées : un mur ÉMISSIF — chaud, constant, indépendant de la flamme
— et la masse en SILHOUETTE devant lui. C'est la leçon de l'enclosure
(« une scène de plein air se joue en silhouette »), transposée à
l'intérieur, et elle vaut pour toute masse sombre : il faut un fond clair,
pas plus de lumière sur l'objet.

#### Deux pièges de méthode, tous deux payés dans cette mission

1. **ON ÉCHANTILLONNE LES PIXELS AVANT DE CONCLURE QUOI QUE CE SOIT SUR UNE
   COULEUR** — déjà écrit pour la tête de marteau, et j'ai failli
   « corriger » une scène correcte. La masse de fer paraissait saturée au
   blanc ; mesurée, elle est à (136,105,70) là où la flamme la lèche et à
   (59,45,32) ailleurs. C'est le noir voisin qui trompait l'œil. La sonde de
   pixels rend le canevas puis lit `toDataURL` **dans la même image** —
   après, le tampon est déjà effacé.
2. **PASSER D'UN HASH À L'AUTRE NE RECHARGE PAS LA LISEUSE.** Le contrôle
   des citations naviguait de `#s=3` à `#s=4` : même document, seul le hash
   change, et il vérifiait cinq citations du chapitre XV contre le texte du
   chapitre IX. Cinq « citations introuvables » qui n'étaient qu'un défaut
   d'outil. Une clé de cache neuve, plus un **titre attendu par section**
   (`CHAPITRE XIV` pour la quatrième…), et l'on sait qu'on lit la bonne.

#### Deux outils, et un plancher

- **`capture-monde.mjs` accepte `--g=` et `--out=`** : une planche-contact.
  C'est ainsi qu'on CHOISIT `meta.monde.fixe.g` au lieu de le deviner, et
  qu'on relit une chorégraphie temps par temps.
- **Le plancher des 11 px n'était pas tenu sur les pages-monde** : la ligne
  « D'après le texte », qui est le renvoi menant au passage, valait `.62rem`
  sous 480 px — 9,9 px, sur les vingt-quatre pages. Elle passe à `.72rem`,
  l'interlettrage et le rembourrage se resserrant en échange.

#### Vérifié

**Soixante-deux citations** sur les trois pages, relevées une par une dans
le texte que la liseuse sert (sections I, III et IV chargées en vrai :
218 532, 272 881 et 387 714 caractères, zéro manquante). Les citations du
chapitre VIII ont été **extraites du fichier caractère par caractère** et
non recopiées à la main : le texte y est plein de traits d'union insécables
(« c'est‑à‑dire », « lui‑même », « vingt‑quatre »), qu'une copie manuelle
aurait manqués et que la liseuse n'aurait pas retrouvés. Détecteur :
**0 constat sur les trois pages** — celui des tirets cadratins avait raison
sur le fond (trente en prose, un pour 433 caractères, et c'était une vraie
tique d'écriture, non la notation d'une formule comme sur la page de la
valeur qui se valorise) ; douze sont devenus deux-points, virgules ou
parenthèses. Contraste : **0 échec** à 1380 et à 375 px, minimum 4,56, plus
petit texte 11,2 px, aucune cible sous 24 × 24, zéro débordement, console
sans erreur. Cadrages vérifiés **par projection** aux deux formats — un
bloc tombait à 99 % de la largeur, hors cadre, et seule la projection l'a
dit. Courses relevées position par position, 0 → 6 et retour à l'identique.
`gen-seo --check` à jour et idempotent.

### Une page par concept (missions `glossaire-mondes-21` à `-24`, sept. 2026)

**Arbitrage du propriétaire, et il change la règle** : « je veux que chaque
concept présent dans l'abécédaire ait une page dédiée ». Le seuil d'origine
(« on n'écrit une page que lorsqu'on a quatre cents mots à dire ») avait
justifié de laisser les autres notions dans la liste ; il est levé. Ce qui
ne l'est pas, c'est la règle de fabrication : **pas de moule**, chaque page
tire sa figure de ce que dit le concept, et une notion qui n'a pas de figure
propre attend qu'on la lui trouve plutôt que de recevoir un décor.

Dix pages sur les mécanismes de la plus-value et de la monnaie (les
fonctions de la monnaie, la composition organique, la plus-value absolue et
relative, le travail nécessaire, le surtravail, le taux de la plus-value),
puis trois sur la manufacture et la fabrique :

| notion | la figure |
|---|---|
| **Travailleur collectif** | l'établi : un outil complet éclate, ses quatre têtes se plantent en rang, un arbre leur donne une seule cadence, et l'on ôte la dernière station |
| **Appendice de la machine** | le poste : la machine prend la lame, il ne reste que le manche, qu'un montant vient planter à une hauteur qu'on n'a pas choisie |
| **Reproduction simple** | l'avance mangée : cinq pièces sur chant, remplacées une à une par des pièces claires pendant que les sombres s'en vont au sébile |

**Ce que ces trois-là ont appris, et qui vaut pour les suivantes :**

1. **UN HEX DE MATÉRIAU EST TRAITÉ COMME LINÉAIRE** puis encodé en sRGB à la
   sortie (three r137 n'a pas `ColorManagement`). Une fonte écrite
   `0x2b2a28` ne rend pas 43 de gris mais près de 200. J'ai d'abord
   surcorrigé jusqu'à 68, puis mesuré, puis posé 95. **On échantillonne les
   pixels** — le noir voisin fait paraître blanc un gris moyen, et la règle
   déjà écrite deux fois s'est repayée deux fois de plus.
2. **LA LISIBILITÉ DE L'ORGANE COMMANDE L'ÉCHELLE, pas la vraisemblance.**
   Sur un établi long, quatre outils tombent sous vingt pixels et ne se
   lisent plus : l'établi a été raccourci et les têtes grossies.
3. **UNE SCÈNE D'ATELIER A BESOIN D'UN MUR**, et une nature morte à plat
   d'une CAMÉRA QUI DOMINE. Sans l'un ni l'autre, les deux tiers hauts du
   cadre sont noirs et l'objet flotte dans le vide. Le comptoir de la
   reproduction simple est vu de haut — on baisse les yeux sur son argent —
   et le bois de l'établi n'est plus un vide.
4. **UN BRAS DE LEVIER QUI POINTE VERS LA CAMÉRA n'a plus de longueur**, et
   sa poignée semble plantée dans son montant. Il balance dans le plan de
   l'image, et la poignée est coaxiale au bras — perpendiculaire, on n'en
   voit que le disque du bout.
5. **UN OBJET QUI FLOTTE se lit comme un bug**, pas comme un objet qu'on
   tient : l'outil d'artisan repose sur son billot.
6. **AU PREMIER PLAN, la colonne collante est bien plus étroite qu'au fond**
   — la perspective y veille. Un tabouret mesuré par projection à −24 %
   était hors du cadre en portrait alors qu'il tenait dans l'image fixe. La
   règle « la colonne est plus étroite que l'image » a donc un second
   volet : **elle l'est d'autant plus que l'objet est près**.
7. **UNE DIFFÉRENCE QUI DOIT ÊTRE INDISCUTABLE SE CONSTRUIT.** Les deux
   espèces de pièce de la reproduction simple rendaient, mesurées, la même
   valeur (168 contre 166 de rouge) : bronze terni presque noir contre or
   vif, et un disque de couleur qu'on FRAPPE, faute de quoi il se lit comme
   un jeton. Et les pièces sont **sur chant** et non empilées : une pile ne
   se compte pas, et tout le chapitre XXIII est un compte.
8. **Wikisource laisse une espace avant la virgule après un italique** (« le
   capital variable , avant ») et la liseuse la normalise : une citation qui
   franchit cette frontière est exacte à la source et introuvable dans le
   texte servi. Piège déjà documenté, repayé — on coupe avant.

**Deux pages prennent position dans une discussion, et le disent.**
L'appendice de la machine tranche les deux contresens symétriques (Marx
contempteur de la machine ; Marx faisant de la technique la cause de la
subordination) en s'appuyant sur la phrase qui les départage : « il faut
distinguer entre le surcroît de productivité dû au développement du procès
de travail social et celui qui provient de son exploitation capitaliste ».
La reproduction simple nomme son hypothèse pour ce qu'elle est, une
**fiction méthodique**, plutôt que de laisser croire à une description de la
réalité.

### Trois pages, et seize renvois (mission `glossaire-mondes-25`, sept. 2026)

| notion | la figure |
|---|---|
| **Force productive** | l'étagère du potier : quatre tablettes, quatre chandelles identiques, des files de 2, 4, 8 et 16 pots de la même taille, et un jeton deux fois plus petit à chaque tablette |
| **Corvée · esclave · salarié** | les trois tailles : la même entaille trois fois, l'une sciée et ses morceaux écartés, les deux autres sous un fourreau de cuir et un fourreau de toile |
| **Factory Acts & inspecteurs** | l'horloge publique : un cadran de fabrique en gros plan, un repère de laiton, un second cadran plombé encastré dedans, une rangée de plaques et un trou de vis resté vide |

**Ce que ces trois-là ont appris :**

1. **UNE SEULE RANGÉE.** Sur l'étagère du potier, les pots rangés en
   profondeur pour tenir se cachaient derrière ceux du devant : la caméra
   est à hauteur de tablette et ne peut pas dominer les quatre à la fois. En
   une rangée à pas constant, la file grandit pendant que le pot garde sa
   taille, et les deux moitiés de l'argument se voient d'un coup.
2. **UNE COMPARAISON SE REMPLIT DU HAUT VERS LE BAS**, parce qu'on lit du
   haut vers le bas et que la caméra descend pendant la lecture.
3. **LA RÈGLE DE COULEUR EST DÉSORMAIS CHIFFRÉE** : dans la bande 16-43, la
   sortie vaut à peu près **4,7 fois le hex** (le hex est traité comme
   linéaire, la sortie est encodée en sRGB par three r137). Une pierre
   sombre s'écrit vers 0x0e, un cachet de cire rouge vers 0x1a0705 — écrit
   0x45150c il rendait SAUMON, le piège du rouge pour la quatrième fois.
4. **UNE FIGURE CIRCULAIRE se cadre aussi bien en portrait qu'en paysage**,
   là où une figure haute ou large n'en satisfait qu'un. C'est un argument
   pour la choisir quand le concept l'autorise.
5. **UN OBJET QUI SERT À EN MONTRER UN AUTRE NE PEUT PAS SE POSER DESSUS** :
   le cadran public masquait exactement le repère de laiton, donc l'écart
   qu'il sert à rendre visible.
6. **UN GROS PLAN vaut une salle.** Après trois scènes qui étaient des
   salles (l'établi, le poste, le séchoir), le cadran seul remplit le cadre
   et se lit mieux. Le registre du gros plan n'avait servi qu'une fois.

**Et seize entrées prennent un renvoi `voir`.** Le mécanisme avait été
introduit pour les paires que Marx pose ensemble ; il vaut aussi pour les
notions qui sont des MOMENTS d'un argument qu'une page développe déjà —
leur donner une page servirait le même texte à une seconde adresse. Deux cas
méritent d'être justifiés parce qu'ils auraient pu recevoir une page :
**A — M — A′**, dont la page de la valeur qui se valorise a déjà « deux
cercles » pour section de distinction ; et le **taux de profit**, qui vit au
Livre III et ne porterait aucune citation liée.

### L'abécédaire est bouclé (mission `glossaire-mondes-26`, sept. 2026)

**Les soixante-quinze fiches de l'abécédaire mènent toutes à une page** :
**39 pages-monde et 36 renvois `voir`**, plus une seule sans destination. La
demande du propriétaire — un concept, une page — est tenue.

#### La législation sanglante — LA FORGE QUI S'ÉTEINT

Le chapitre XXVIII ne s'achève pas sur les statuts mais sur leur RELÈVE : « la
sourde pression des rapports économiques achève le despotisme du capitaliste
sur le travailleur », et le fer rouge devient une pièce d'arsenal qu'on garde
sans s'en servir. La figure montre donc un appareil de contrainte qu'on monte
puis qu'on démonte, et le fait que rien ne le remplace visiblement : le
brasier, les fers, la planche d'essai qui prend ses trois lettres, l'anneau ;
puis le tableau du tarif, avec son trait de plafond en haut et RIEN en
dessous — la loi fixe un maximum et se garde de prescrire un minimum ; puis
tout se refroidit, le tableau est décroché, il n'en reste qu'un rectangle pâle
sur la suie et un clou vide, et un seul fer demeure au râtelier.

**LA LUMIÈRE CHANGE DE SOURCE**, et c'est le geste de la page : au premier
temps la scène est éclairée d'en bas par les braises, au dernier par la seule
lampe. C'est un registre neuf dans le dossier — jusqu'ici la lumière était un
décor, ici elle est l'argument.

#### Trois corrections, et la règle des 4,7 confirmée

1. **UN ÉMISSIF POUSSÉ À 1 LAVE VERS LE BLANC** : les braises rendaient crème
   et les fers rouges paraissaient de cire. Intensité 0,16-0,58 et émissif
   franchement rougi (0xd82e08).
2. **La rouille écrite 0x28 sort vers 190**, c'est-à-dire beige clair, et les
   fers ne se distinguaient plus de leurs manches de bois. **La règle des 4,7
   vaut aussi pour les matières qu'on croit sombres par nature.**
3. **UN OBJET QU'ON ÔTE D'UN MUR DESCEND.** Le tableau montait hors cadre et
   l'on croyait qu'il s'envolait.

Et une leçon de composition, mesurée : **quand l'ensemble est plus large que
la colonne, il ne suffit pas de reculer, il faut RESSERRER.** Le bout du
râtelier tombait à −4 % et le tableau à 97 % ; les deux se sont rapprochés et
la distance a suivi. Reculer aurait rendu la planche d'essai illisible.

#### Les deux espèces de renvoi, et pourquoi elles ne se traitent pas pareil

- **Les moments d'un argument déjà développé** (« valeur transférée »,
  « travail payé », « ΔA », « contre-tendances »…) : le renvoi est la bonne
  réponse, une page servirait le même texte à une seconde adresse.
- **Les intitulés d'exploration du site** (« Lever le voile », « Le
  hiéroglyphe social », « Les contre-mondes », « Le passage de relais ») : ils
  renvoient au fétichisme et à la législation sanglante, qui traitent ce
  qu'ils nomment — vérifié dans les essais. **Le renvoi ne ferme pas la
  question de leur renommage dans `CONCEPTS`**, qui touche l'atelier et
  attend toujours l'arbitrage du propriétaire : il est purement additif.
- **Ce qui est d'un livre non servi** (Département I, Département II, la
  condition `I(v+pl)=II(c)`, au Livre II) : **un renvoi vers une page qui ne
  les traite pas serait pire que rien.** La page de la reproduction simple
  gagne donc un paragraphe qui les NOMME et dit où ils sont, sans les citer
  faute de texte servi où le vérifier. C'est le geste déjà posé pour la loi
  tendancielle et la subsomption réelle.

### Ce qui reste

- **Rien à écrire dans l'abécédaire** : les 75 fiches ont leur destination.
  Une notion nouvelle n'apparaîtra que si une œuvre entre au corpus avec son
  `CONCEPTS=`.
- **Quatre entrées ne sont pas des concepts de Marx** et pourraient être
  renommées dans `CONCEPTS` (`capital-1.html`) — ce qui touche l'atelier.
  Elles ont un renvoi en attendant. **Signalé trois fois, sans réponse.**
- **La page du travail aliéné cite vingt-quatre passages de Bottigelli** là
  où les autres pages des Manuscrits paraphrasent. **Mesuré depuis : 229 mots
  au total, 0,38 % de l'œuvre — c'est de la courte citation, pas un risque.**
  Voir « BOTTIGELLI — ARBITRAGE RENDU » plus haut. Ne pas la corriger.
- **Le slug `valeur-d-usage-vs-valeur`** porte le titre affiché « Valeur
  d'usage et valeur ». `page.slug` permettrait de le corriger, mais l'URL est
  publique : il faudrait une redirection, donc son accord.
- Le `Article` en JSON-LD signe `Organization` : la page n'a pas de byline
  nominative, et un schéma n'affirme que ce que la page imprime.

## Le glossaire n'est plus une île (mission `maillage-glossaire`, sept. 2026)

Question du propriétaire : « comment apparaître en première page de Google
sur les notions ? ». La reconnaissance a donné deux réponses distinctes, et
il faut les tenir séparées.

**Ce qui n'est PAS le levier** : la technique était faite. Les trente-neuf
pages ont leurs titres à la bonne forme, **2 359 mots de moyenne**, leur
`DefinedTerm` + `Article` + `BreadcrumbList`, leur canonique propre, et elles
répondent 200 en production. Ne pas « optimiser les balises » de ces pages :
il n'y a plus rien à y gagner.

**Ce qui l'était** — mesuré, et net :

```
liens internes vers une page de notion, dans le HTML servi :
  75  glossaire/index.html
  ~11 chaque page de notion (les voisines)
   0  oeuvres/capital-1.html        ← la page la plus lourde du site
   0  oeuvres/manuscrits-1844.html
```

Les deux ateliers ne pointaient vers `/glossaire/` qu'**une fois**, le pied de
page. Or les **soixante-quinze fiches du laboratoire SONT** les
soixante-quinze notions qui ont désormais une page : `META[rn].labo` et
`EXPLO_FOR[rn]` désignent une station, chaque station porte ses fiches, et
chaque fiche a sa destination depuis `glossaire-mondes-26`. **La chaîne
existait depuis toujours, elle n'était pas câblée.**

Après : **75 liens dans capital-1.html, 7 dans manuscrits-1844.html**, et les
**trente-neuf** pages de notion sont atteintes (ensembles vérifiés égaux).

### Le contrat est DÉRIVÉ, et la page ne résout rien

`tools/gen-seo.mjs` écrit dans les deux ateliers, entre marqueurs
`NOTIONS:DÉBUT`/`NOTIONS:FIN`, un `window.NOTIONS_HREF` indexé par le titre
**exact** de la fiche. Toute la résolution — identité, suffixe de station,
renvoi `voir`, `page.slug` — se fait une seule fois, dans le générateur.
C'est la règle de la source unique : une page qui referait ce calcul
divergerait le jour où une notion serait renommée.

Chaque entrée porte `h` (l'adresse) **et `n` (le nom canonique)**, parce que
les deux diffèrent et que les deux servent : la CARTE garde son propre terme
— « Capital constant (c) », notation de station comprise, l'atelier ne change
pas d'un pixel —, mais la LISTE de la marge doit nommer la page, qui couvre
ici les deux capitaux. Sans `n`, la marge affichait « Capital constant (c) »
et laissait tomber « Capital variable (v) » au dédoublonnage.

### Les cartes sont PRÉ-RENDUES — c'est la moitié qui compte pour les moteurs de réponse

Les `.ccard` sont peuplées par le script : des liens JS-only auraient servi
Google (qui rend la page) et **rien** aux crawlers qui lisent le HTML brut.
Le générateur pré-rend donc les treize conteneurs, exactement comme le
registre de la bibliothèque (`seo-registre-servi`), et le JS les réécrit à
l'identique par-dessus.

**LE PRIX D'UN RENDU À DEUX ENDROITS** : `ccHtml()` du générateur et
`ccHtml()` de `capital-1.html` doivent produire le MÊME octet, et ils bougent
ENSEMBLE. Le contrôle est écrit plus bas.

Côté Manuscrits il n'y a pas de fiche — les sept concepts vivent dans la
carte, un SVG interactif. Le panneau de détail porte le renvoi (`.carte-lire`),
et une **ligne dérivée sous la carte** (`.carte-sortie`) porte les sept liens
dans le HTML servi. Elle n'est pas un doublon : la carte montre des
**rapports**, la ligne dit que chaque nœud a **sa page**.

### ⚠️ LE PIÈGE QUI A COÛTÉ LE PLUS : `entreMarqueurs` ne cherchait pas la fin après le début

```js
const i = src.indexOf(deb), j = src.indexOf(fin);   // ← fin cherchée depuis le HAUT
```

Avec **une** paire de marqueurs par fichier — le pied de page, seul usage
jusqu'ici — les deux reviennent au même. Avec **treize** paires, `indexOf`
rend la fin d'une AUTRE paire ; quand elle précède le début,
`slice(0, i) + contenu + slice(j)` **RECOPIE tout ce qui les sépare**.
Mesuré : `capital-1.html` passé de **313 Ko à 34 Mo** en treize tours.
Corrigé à la source (`indexOf(fin, i + deb.length)`, plus une erreur claire
si la fin manque). **Le motif se déclenche dès qu'une fonction de
remplacement entre marqueurs sert plus d'une fois par fichier.**

### Le test d'identité, et son faux positif

Comparer le HTML servi au `innerHTML` rendu donne **treize divergences qui
n'existent pas** : Chrome sérialise `<path d="…"/>` en `<path d="…"></path>`.
Ce n'est pas une divergence des deux rendus, c'est la sérialisation du MÊME
DOM. Le bon test parse le HTML servi avec `DOMParser` et compare
`[...el.children].map(c => c.outerHTML).join('')` des deux côtés — les deux
sérialisés par le même moteur. Résultat : **13 conteneurs sur 13, identiques**.
Ce contrôle est à rejouer après toute retouche de l'un des deux `ccHtml`.

### Les autres pièges, tous vécus

1. **Changer le TYPE d'un élément change ce que l'agent utilisateur lui
   applique.** `.ccard` devient `<a>` : sans `color` NI `text-decoration`
   explicites, il part bleu et souligné. Défaut déjà payé sur `.lk`, sur
   `.rd-chip`, et sur les douze liens de l'abécédaire restés à 1,3:1. La
   règle vaut aussi pour `.carte-lire` et `.carte-sortie a`.
2. **`atelier.css` et `manuscrits-1844.css` ont dû être VERSIONNÉS**
   (`?v=3` sur six pages, `?v=2` sur une). Les deux sont servis en
   `max-age=14400` : un visiteur revenu dans les quatre heures aurait reçu le
   nouveau balisage avec l'ancienne feuille, et la liste de la marge serait
   sortie en liens bleus soulignés. C'est **mot pour mot** le piège qui a
   cassé le pied de page en production. La règle est générale, pas propre à
   `shell.css` — et `gen-seo.mjs` ne la tient PAS : c'est un geste à la main.
3. **`zsh` ne découpe pas `$F` en mots.** Une liste de fichiers passée par
   variable au détecteur arrive comme un seul argument : il rend
   **0 constat**, et l'on croit à une amélioration spectaculaire. Passer les
   fichiers en clair, ou `${=F}`.
4. **La frame de coordonnées de `computer` est celle de la CAPTURE, pas du
   viewport émulé.** Un clic à des coordonnées lues dans la page ne tombe pas
   au bon endroit quand la pane est plus petite que le viewport émulé — le
   clic ne fait rien et l'on croit le lien mort. Passer par une **référence**
   d'élément (`find` → `ref_N`).
5. Rappels confirmés : capture noire sur `capital-1.html` (masquer les
   voisins pour ramener la zone en haut), `document.hidden` vrai dans la pane
   (transitions ET animations gelées — neutraliser les deux AVANT de mesurer),
   et le serveur de test doit servir le **FICHIER avant le DOSSIER**
   (`oeuvres/capital-1` est les deux).

### Ce qui a été délibérément laissé de côté

- **Vingt chapitres sur trente-trois** portent « Les notions » dans la marge —
  ceux qui ont une station de laboratoire ou une exploration. Les treize
  autres n'affichent rien plutôt qu'un renvoi inventé.
- **La bibliothèque ne renvoie pas aux notions** : elle présente le CORPUS,
  œuvre par œuvre. C'est le même arbitrage que pour le jeu.

### Vérifié

Identité pré-rendu / rendu **13/13**. Contraste sur le rendu, transitions et
animations neutralisées : **0 échec** (54 mesures sur Capital, minimum 5,74 ;
21 sur les Manuscrits, minimum 5,12), aucun texte sous 11 px. Cibles : cartes
267×28 et 331×164, `.carte-lire` 123×32 — les sept liens de `.carte-sortie`
font 16 px et **c'est régulier**, ils sont en ligne dans une phrase, cas que
WCAG 2.5.8 exempte (l'inverse des entrées de LISTE de la marge, qui prennent
bien leurs 24 px). Détecteur statique compté **avant et après en remisant les
modifications** : **103 constats, 0 erreur, identique**. `gen-seo --check` à
jour et **idempotent**. Zéro débordement horizontal à 1380, 800 et 375 px.
(Contraindre `<html>` à une largeur au lieu de redimensionner le viewport
donne un faux débordement — la sidebar est en `position:fixed` et ne reflue
pas ; mesuré **identique à HEAD**, de 700 à 820 px, avec 75 cartes contre 0.)
Console
sans erreur sur les six pages qui chargent `atelier.css`. Clic réel depuis une
fiche → `/glossaire/accumulation-primitive`. Les trente-neuf destinations
existent (ensembles comparés).

### Ce qui reste, et qui n'est plus dans le dépôt

Le maillage interne est complet. Sur les requêtes disputées — « plus-value »,
« fétichisme » — la première page est tenue par Wikipédia, Cairn et
Palim Psao : des domaines de quinze à vingt ans, que rien d'on-page ne
déloge. **Le créneau réel est ailleurs** : sur « travailleur collectif », la
première page entière est composée de pages de texte brut de marxists.org,
sans une seule page qui explique. Une vingtaine de notions sont dans ce cas
(subsomption réelle, appendice de la machine, législation sanglante, force
productive, reproduction simple, corvée-esclave-salarié…). C'est là que la
première page est atteignable, et c'est **Search Console** — déclarée depuis
`maillage-explorable`, jamais consultée — qui dira où pousser. Le reste tient
aux **liens entrants externes**, la seule variable qui ne se code pas.

## L'abécédaire est celui de Marx (mission `abecedaire-au-net`, sept. 2026)

Deux points éditoriaux signalés depuis plusieurs sessions, tranchés par le
propriétaire et faits dans la foulée.

### Quatre titres du site sortent de l'abécédaire, leurs cartes restent

« Lever le voile », « Le hiéroglyphe social », « Les contre-mondes », « Le
passage de relais » sont des titres que le SITE a écrits pour ses cartes,
pas des notions de Marx — et un abécédaire *de Marx* ne les range pas à L,
H, C et P comme s'il les lui devait. Trois options avaient été posées :
renommer dans `CONCEPTS`, tout garder, ou les sortir de la seule liste.
**Le propriétaire a tranché : on les vire de l'abécédaire, on garde les
cartes.** C'est le bon partage — « Lever le voile » vaut mieux que
« Producteurs librement associés » au pied d'une station.

**Le mécanisme : `"carte": true` dans le lexique.** L'entrée reste dans
`termes` (donc dans `LIENS_FICHES` — sa fiche garde son lien — et dans
`INDEX_NOTIONS`, donc la recherche la trouve toujours) et sort d'`abece`,
qui est ce que la page liste, compte et déclare en `DefinedTermSet`. Le
générateur **échoue** si une entrée `carte` ne mène nulle part : hors de
l'abécédaire, elle n'aurait plus d'existence, il lui faut donc `voir` ou
`page`.

**L'abécédaire passe de 75 à 71 entrées, et de 16 à 15 lettres** — H
disparaît, « Le hiéroglyphe social » y était seul. Les quatre fiches de
l'atelier sont intactes et mènent toujours à `/glossaire/fetichisme` et
`/glossaire/legislation-sanglante`.

⚠️ **Les 75 fiches restent 75.** Ne pas confondre : `CONCEPTS` porte 82
fiches, le dédoublonnage en fait 75 notions, et l'abécédaire en LISTE 71.
Les trois nombres sont justes, chacun à sa place.

### Le slug perd son anglicisme, et le nom suit

`/glossaire/valeur-d-usage-vs-valeur` → **`/glossaire/valeur-d-usage-et-valeur`**,
avec sa 301 dans `_redirects`. Fait maintenant parce que c'est le moment le
moins cher : les pages de notion sont neuves et l'indexation vient à peine
d'être demandée.

**Et le NOM affiché a dû suivre**, sans quoi la notion en aurait porté trois
— la carte « vs », la page « et », l'URL « et ». D'où **`"nom"` dans le
lexique**, exactement parallèle à `page.slug` : le lexique corrige ce que la
fiche dicte, sans toucher à la carte de l'atelier.

⚠️ **`nom` ne change QUE l'affichage.** `t.nom` reste le titre de la fiche,
parce que c'est lui qui porte l'IDENTITÉ — `LIENS_FICHES` apparie la carte à
sa page par `identite(b.nom)`. Le champ `affiche` est ce qui est montré :
l'entrée de l'abécédaire, le `name` du JSON-LD, le `n` de la table du
maillage, le tri et la lettre. **Écraser `t.nom` casserait l'appariement en
silence.** La carte de l'atelier garde « vs », et c'est voulu : la décision
d'à côté était de ne pas toucher aux cartes.

### Trois choses trouvées en vérifiant, et c'est là qu'était le travail

1. **Un lien écrit à la MAIN pointait l'ancienne URL** — dans
   `glossaire/mondes/force-productive/essai.html`, au fil d'une phrase. Il
   aurait fonctionné par la 301, ce que la règle du projet interdit
   précisément (« les liens internes ne passent plus par une redirection »).
   Corrigé **dans la source**, pas dans le fichier assemblé.
2. **`/a-propos` annonçait « 75 notions » à deux endroits** — la marge
   chiffrée et la prose (« abécédaire de soixante-quinze notions »). C'est la
   page qui écrit que ses chiffres sont relevés et non estimés : un décompte
   faux y coûte plus qu'ailleurs. Passés à 71 et « soixante et onze ».
   **Toute modification du contenu du glossaire doit vérifier `/a-propos`.**
3. Deux commentaires de code devenus faux, corrigés de même.

### Vérifié

Abécédaire : **71 entrées, 15 lettres**, les quatre absentes du texte rendu,
« Valeur d'usage et valeur » affiché. Les 75 cartes de l'atelier lient
toujours, les quatre comprises. Les quatre restent dans `recherche.json` et
leurs cibles existent. **Aucune ancre orpheline** (`#lever-le-voile` &
consorts : zéro référence dans tout le dépôt). Toutes les cibles internes du
glossaire existent. `gen-seo --check` à jour et **idempotent**. Détecteur
compté **avant et après en remisant les modifications** : **24 constats,
0 erreur, identique** ; la page de notion neuve en produit **0**. Zéro
débordement horizontal à 1280 px.

⚠️ La **301 n'est pas testable en local** : `_redirects` est servi par
Cloudflare. À vérifier en production après déploiement.

## Le site est une APPLICATION installable (mission `application-mobile`, sept. 2026)

Demande du propriétaire : « créer le site en application pour les utilisateurs
mobiles ». Le chemin d'un site statique sans build est la **PWA** : manifeste,
service worker, icônes — installable depuis le navigateur sur Android (Chrome
propose l'installation) et sur iOS (Partager → « Sur l'écran d'accueil »), en
plein écran, avec une page hors-ligne. **Aucune passerelle vers les stores**
n'a été construite : ce serait une mission à part (TWA pour le Play Store,
Capacitor pour l'App Store), avec des comptes développeur payants, et la PWA en
est de toute façon le socle.

Ce qui existe :

- **`/manifest.webmanifest`** — nom, `display: standalone`, couleurs
  brun-nuit, quatre icônes (les deux « any » existantes + deux **maskable**
  neuves), quatre raccourcis (Capital, Manuscrits, carnet, glossaire).
- **`/sw.js`** — à la RACINE, sa portée est celle de son URL. Trois règles,
  écrites en tête du fichier : le HTML est **toujours demandé au réseau
  d'abord** (le site n'a pas de build, un HTML servi du cache ferait revivre
  le piège du nouveau balisage avec l'ancienne feuille) ; les actifs sont
  servis du cache puis rafraîchis, ce qui est sûr **parce que tout actif qui
  change avec un balisage porte déjà un `?v=`** — le service worker ne tient
  AUCUNE liste d'actifs à bumper ; et rien d'externe n'est touché (Supabase,
  Wikisource, CDN), ni le jeu (`/jeu/`, six mégaoctets pour une partie au
  clavier). Le précache ne contient que ce qu'il faut à la page de secours.
- **`/hors-ligne.html`** — autonome comme `404.html` (ni shell, ni
  atelier.css, chemins absolus), `noindex`.
- **Les balises** dans les têtes des treize pages tenues à la main **et des
  deux gabarits de `gen-seo.mjs`** : `rel=manifest`, `theme-color`,
  `apple-mobile-web-app-title`, et `apple-mobile-web-app-status-bar-style` à
  **`black`** — délibérément, pas `black-translucent` : le translucide fait
  passer le contenu sous la barre d'état et obligerait à décaler chaque
  `top:44px` collant du site (sidebar, onglets d'atelier, barre de lecture,
  carnet…) de `env(safe-area-inset-top)`. Le noir est déterministe et sans
  risque de mise en page. Apple n'honore pas `theme_color` ; Android si.
- **`shell.js`** enregistre le service worker (`registerSW`, avec
  `updateViaCache:'none'`) et porte le bouton **« Installer l'application »**
  en bas de la sidebar (`wireInstall`) : masqué par défaut, révélé par
  `beforeinstallprompt` sur Chrome/Android — dont l'invite est différée au
  clic —, révélé d'office sur Safari iOS où il n'existe pas d'invite et où le
  bouton déplie la marche à suivre. Jamais affiché en `display-mode:
  standalone`. iPadOS se présente comme un Mac : c'est `maxTouchPoints` qui
  le trahit. C'est une ACTION, donc un `<button>`.
- **`_headers`** : `/sw.js` en `Cache-Control: no-cache` — Cloudflare met les
  `.js` en cache 4 h, et c'est en relisant ce fichier que le navigateur
  découvre une nouvelle version. `noindex` sur le manifeste et la page de
  secours. ⚠️ **Mesuré en production : le `X-Robots-Tag` est appliqué, le
  `Cache-Control` NON** — `/sw.js` répond `max-age=14400` (sans `public` ni
  `must-revalidate`, donc réécrit, pas ignoré). C'est un réglage de zone du
  tableau de bord Cloudflare (Caching → Browser Cache TTL), pas du dépôt.
  Sans conséquence grave : le service worker ne tient aucune liste d'actifs,
  il change rarement, et le navigateur plafonne de toute façon à 24 h la
  mise en cache d'un script de service worker. Si l'on veut des mises à jour
  immédiates, passer ce réglage sur « Respect Existing Headers ».
- `shell.css` et `shell.js` passent en **`?v=8`** (bouton neuf + son style).

**L'icône maskable est redessinée, pas dérivée.** L'icône ordinaire remplit
sa boîte à 56 % avec des angles arrondis transparents : posée telle quelle
sous un masque rond, le M et le point sont rognés (vu à l'image) ; posée
réduite sur un fond, sa propre boîte fait un carré dans le carré. Elle est
donc rendue au canvas comme le master du favicon — le M de Fraunces 900
local et le point rouge, sur le dégradé de la maison — à une taille qui
tient dans le cercle sûr de 80 %. Vérifiée sous masque rond et arrondi.

### Trois pièges, tous payés

1. **LA PAGE DE SECOURS SE PRÉCACHE SOUS SON URL PROPRE** (`/hors-ligne`),
   jamais `/hors-ligne.html`. Cloudflare répond 308 de l'une vers l'autre ;
   la réponse mise en cache est alors `redirected`, et **Chrome refuse une
   réponse redirigée pour une navigation** (mode de redirection « manual ») :
   `net::ERR_FAILED` au lieu de la page. C'est le piège des URL propres,
   payé une quatrième fois, cette fois à l'intérieur du service worker.
2. **La pane intégrée ne peut PAS enregistrer de service worker** (« An
   unknown error occurred when fetching the script », alors que le `fetch`
   du même fichier répond 200). Tout se vérifie dans le vrai Chrome, par
   puppeteer.
3. **`page.setOfflineMode(true)` de puppeteer ne coupe PAS les fetch du
   service worker** — la page « jamais visitée » arrivait quand même, et l'on
   croyait la page de secours inutile. La seule vraie coupure est d'ARRÊTER
   LE SERVEUR, avec un profil Chrome persistant (`userDataDir`) pour que le
   service worker et ses caches survivent entre les deux phases.

### Vérifié

Dans le vrai Chrome, contre un serveur qui imite Cloudflare (URL propres,
fichier avant dossier, 308) : service worker actif à la portée `/`, précache
complet (page de secours, manifeste, deux icônes, fonts.css et neuf
polices) ; serveur arrêté, `/glossaire/` et `/oeuvres/manuscrits-1844` déjà
visitées se rouvrent (71 fiches, et le fragment du premier manuscrit est en
cache), `/oeuvres/messages` et `/a-propos` jamais visitées donnent la page de
secours, polices maîtresses chargées. Sur UA Safari iOS à 375 px : bouton
visible, aide dépliée au clic, `aria-expanded` exact, zéro débordement.
Console et `pageerror` vides. `gen-seo --check` à jour et idempotent.
`detect.mjs` sur `shell.css` : **25 avant, 25 après**. La 404 porte le
manifeste. ⏳ Sur liremarx.com, vérifier après déploiement que `/sw.js`
répond bien `Cache-Control: no-cache` et que Chrome/Android propose
l'installation (le manifeste, les icônes et le service worker en sont les
trois conditions).

### Ce qui reste

- **Le texte du Capital ne se lit pas hors ligne** : il vient de Wikisource
  à chaque lecture (origine externe, jamais mise en cache). Le mettre en
  cache à la lecture serait possible (réponses CORS) mais c'est un choix à
  faire — 300 000 mots par lecteur.
- **La topbar fait trois rangées sous 520 px** (121 px mesurés) : dans une
  application plein écran, c'est le quart de l'écran avant le contenu. Une
  passe mobile du shell aurait du sens maintenant que le site s'installe.
- **Les stores** : voir plus haut, mission à part, si le propriétaire le
  demande.

## Le téléphone a droit au mouvement (mission `vivant-sur-mobile`, sept. 2026)

Demande du propriétaire, le jour où le site est devenu une application
installable : « qu'elle soit animée et vivante comme le site sur PC, et que
le jeu y soit jouable ». Deux chantiers, deux dépôts.

### 1. Les garde-fous de largeur sont LEVÉS, seul reduced-motion coupe

Toutes les animations et tous les décors WebGL du site étaient coupés sous
768 px (et les pages-monde sous 1100 px). Ces gardes sont parties, une par
une : le script de tête et `home.js` sur l'accueil (les dix fonctions,
`withThree` compris, plus le CSS qui masquait `#hero-bg` et `#circuit-bg`
sous 720 px), `jeu/index.html`, `glossaire/index.html` (`js-glm`),
`atelier-motion.js` (`tooNarrow` reste défini, plus appelé), `a-propos.html`
(`js-ap`), `carnet-intro.js` **et le `@media(min-width:768px)` de
`carnet.html` qui gardait ses règles** (sans lui la scène jouait invisible),
`bibliotheque.html` (`want3D`), `monde-driver.js`. **Ne pas les remettre** :
un téléphone de 2026 rend ces scènes sans peine (le chariot plafonne déjà
son pixelRatio à 1,5).

Trois choses ont dû être REPENSÉES et non seulement déverrouillées :

- **La liasse de l'accueil vit dans un RIG** (`fitRig()` dans `heroBg`). Ses
  positions de repos (`CX`, `CY`, `FAN`) sont calées pour la moitié droite
  d'un cadre large. En portrait le héros s'empile sur une colonne (règle
  `html:not(.no-motion) body .hs-hero` sous 720 px — **`body` ajouté pour
  passer devant la règle à deux colonnes de même spécificité écrite plus
  bas**, sinon le texte tombait à 161 px de large) et réserve 300 px de
  `padding-bottom` où le rig, déplacé et réduit à l'échelle du cadre,
  rassemble l'éventail ; le masque de `#hero-bg` devient vertical, les
  feuillets se dissolvent en montant sur le titre. Le cadre encadré
  (`.hs-right`) reste réservé à `no-motion`.
- **La scène des pages-monde est une BANDE COLLANTE sous 1100 px**
  (notion.css) : `position:sticky` sous la topbar, `min(44vh, 380px)` de
  haut, le texte vient lire dessous. La hauteur de la topbar n'est pas
  44 px partout (121 px à 375) : `monde-driver.js` écrit `--nt-top` depuis
  sa hauteur réelle, avec le rappel de mesure habituel. La ligne « D'après
  le texte » se tronque sur une ligne.
- **La feuille volante de la bibliothèque se RECULE et se CENTRE en
  portrait** (`kFit`) : posée à 1,62 devant l'objectif, elle mesurait
  515 px pour un écran de 390 et débordait des deux côtés. Le champ
  horizontal étant plus étroit que la feuille, on la recule d'autant qu'il
  faut, et le décalage à gauche du grand écran (qui laisse voir la pièce)
  s'annule.

Versions : `home.js?v=3`, `atelier-motion.js?v=3`, `carnet-intro.js?v=2`
(la règle des actifs qui changent avec un balisage) ; `notion.css` porte
déjà un hash.

### 2. Le jeu se joue au doigt (v67, dépôt `circuit-du-capital`)

Le modèle d'entrée du jeu tient en quatre booléens (`Input.fwd/back/left/
right`) et une poignée de touches : c'est ce qui a rendu le tactile bon
marché. Sous `html.tactile` (posée quand `(pointer:coarse)` est vrai) :

- **un levier** en bas à gauche (`#tc-stick`, pointer capture, zone morte à
  22 %, avant/arrière quand le geste est franchement vertical, braquage dès
  qu'on s'écarte de l'axe — `data-dir` reflète l'état, c'est ce que le
  harnais lit), **trois boutons** à droite — Agir (E, allumé quand
  `currentZone`), Voile (V, apparaît avec `voileUnlocked`), Caméra (C) —,
  et l'invite de zone qui se touche ;
- **un observateur réécrit à l'écran les mots qui nomment les touches**
  (« Appuie sur E » → « Touche Agir », « Z Q S D » → le levier, « Touche V »
  → Bouton Voile) : seize textes du jeu les portent, on corrige ce qui
  ARRIVE dans le DOM plutôt que chaque chaîne, sans jamais réécrire un
  `innerHTML` (les écouteurs des boutons seraient perdus) — seuls les
  `<b>` et les nœuds texte changent, et c'est idempotent ;
- la cinématique se passe au doigt (`touchstart`), qualité basse et décor
  moyen par défaut au tactile, `viewport-fit=cover` et zoom bloqué.

**La mise en page des petits écrans** (`≤ 760 px`, dans `index.html` du
jeu) : la barre du circuit **défile horizontalement** au lieu de déborder
(588 px pour 390 — mesuré avant), la case courante ramenée au champ ;
coffre et Paramètres passent sous elle ; les panneaux prennent la largeur ;
tout ce qui vivait en bas (journal, invite, quête, leviers) se relève
au-dessus des commandes ; un réglage propre au **paysage** (`max-height:
500px`) glisse le tutoriel entre le coffre et les commandes. Le lien
`.lm-retour` du site (greffé par `import-jeu.mjs`) rapetisse au ras du
coin.

Le fait « Au clavier » de `/jeu/` dit désormais « Au clavier ou au doigt ».
La fiche « Prendre les rênes » de l'accueil reste au clavier et masquée
sous 768 px : c'est le seul geste du site qui n'a pas d'équivalent tactile.

### Pièges d'outillage de cette mission

1. **`page.setOfflineMode` ne coupe pas le service worker** (déjà noté) et,
   plus neuf : **SwiftShader rend la bibliothèque à 1 image par seconde**.
   La feuille volante « ne se posait pas » après 8 s — elle se pose après
   16 s à DPR 1. Un geste temporel qui semble mort dans le Chrome headless
   est d'abord suspect de lenteur de rendu, pas de bug.
2. **`git show HEAD:jeu/index.html > head/index.html` écrase
   `head/index.html`** — deux fichiers de même nom de base, et un
   « avant/après » du détecteur qui compare l'accueil à la page du jeu. Le
   seul contrôle qui vaille est `git stash` / détecteur sur les VRAIS
   chemins / `git stash pop`, et en zsh les fichiers se passent en
   `${=F}`.
3. **Le harnais du jeu se lance depuis la racine du SITE** : `cd` dans le
   dépôt du jeu puis `node tools/import-jeu.mjs` cherche l'outil au mauvais
   endroit et `build.json` n'existe plus. Deux fois payé dans la séance.
4. Sur l'accueil à 390 px, la topbar est un bandeau flottant translucide
   à 82 % : ce n'est pas une régression, c'est identique à HEAD.

### Vérifié

Dans le vrai Chrome en émulation iPhone (390 × 844, tactile) : les neuf
pages du site arment leurs classes de mouvement (`js-viv js-circuit js-faq
js-candle js-devscrub js-frise js-place` sur l'accueil, `js-bib3d`,
`js-monde`, `cn-anim`, `js-glm`, `js-ap`, `js-jeu`, `js-at3…`), les deux
canevas de l'accueil et celui de la notion rendent, la bande collante se
cale à `--nt-top` + 8 px, la feuille de la bibliothèque tient dans 366 px,
l'entrée du carnet joue puis s'ouvre au toucher ; **zéro débordement
horizontal, zéro erreur**. Le jeu en portrait et en paysage : `tactile`
posé, levier → `fwd right` / `left` / vide au relâcher, le tutoriel passe à
l'étape suivante (le chariot a roulé), prologue réécrit (« le levier, en bas
à gauche, pour le conduire, Agir pour agir »), barre du circuit à 374 px
défilante, zéro erreur. Les treize pages de bureau restent saines.
Détecteur compté **en remisant** : identique sur les six fichiers touchés.
`gen-seo --check` à jour.

### Ce qui reste

- **Le poids** : un téléphone charge désormais Three.js sur l'accueil, la
  bibliothèque, le carnet et les pages-monde (jusqu'à 1 Mo de statue). C'est
  le prix demandé ; si le terrain dit le contraire, `withThree()` et
  `monde-driver` sont les deux endroits où remettre un seuil.
- **Le jeu n'a été joué au doigt qu'au harnais** : levier, boutons et textes
  vérifiés, pas une partie entière. Les panneaux des phases avancées
  (formation sociale, leviers, cartes) ont leurs règles ≤ 760 px sans avoir
  été vus remplis.
- Le jeu tutoie toujours.

## Les chapitres du Capital ont une adresse (mission `chapitres-capital`, sept. 2026)

Demande du propriétaire : « indexons d'autres URL ». **Rien d'indexable ne
manquait au sitemap** — les six fichiers absents sont exprès en `noindex` ou
en redirection. Indexer d'autres URL voulait donc dire en CRÉER, pour de la
matière qui existait sans adresse. Trois gisements mesurés :

| gisement | matière | verdict |
|---|---|---|
| **33 chapitres du Capital** (`#ch=X`, fragment ignoré par Google) | résumé de 64 mots en moyenne | **oui, écrits** |
| 9 parties des Manuscrits | ~50 mots | non — doublonneraient les pages de notion (travail aliéné, argent, besoins, communisme), sans citation possible (Bottigelli) |
| 10 œuvres « en préparation » | ~50 mots | non — Wikipédia tient la place, et le site ne les sert pas |

**La demande est réelle et la concurrence faible** : sur « chapitre 10, la
journée de travail », des blogs, wikirouge et du texte brut ; sur
« chapitre 23, reproduction simple », AUCUNE page explicative en français.
Le concurrent le plus proche (d-meeus.be) met 800 à 1 000 mots de commentaire
par chapitre : c'est la barre.

**Arbitrages du propriétaire** : une **fiche écrite, sans scène** (la figure
d'un chapitre existe souvent déjà sur la page de la notion qu'il établit) ; un
**pilote sur le chapitre X**, sa relecture, puis des lots de trois à cinq.
Assembler les résumés de 64 mots avec les définitions de l'abécédaire a été
écarté : du contenu mince qui ferait concurrence aux pages de notion.

### La forme

`oeuvres/capital-1/chapitres/<romain>/` porte `essai.html` et `meta.json`
(chapô, description, notions établies, parties relevées dans Roy avec leur
poids) ; `tools/gen-seo.mjs` assemble `oeuvres/capital-1/chapitre-<arabe>.html`
— **le romain pour le dossier et le deep-link de l'atelier, l'arabe pour
l'adresse**, parce que c'est « chapitre 10 » que l'on tape. Tout le reste est
DÉRIVÉ de l'atelier : titre, section et voisins (`ROY_STRUCT`), dates
(`CHRONO`), instrument (`META.labo`), marche (`META.d`). Grammaire des pages
de notion (`notion.css`, bloc `.ch-*`) : colonne en Spectral, sections
numérotées, marge collante à droite au-dessus de 1100 px, sous le texte en
dessous — l'essai se lit seul et « Lire le chapitre » est déjà en tête.

**LA DOUBLE NUMÉROTATION est l'apport propre de ces pages.** Roy, revu par
Marx, découpe le Livre I en 33 chapitres, et les éditions anglaises le
suivent ; l'original allemand et la traduction dirigée par Jean-Pierre
Lefebvre en comptent 25 (le 4 allemand = IV à VI, le 24 = XXVI à XXXII).
Un étudiant cherche avec la numérotation de SON édition. Table `ALLEMAND`
dans le générateur, relevée sur trois sources concordantes (zeno.org,
d-meeus.be, marxists.org en anglais).

**Les citations de la page de chapitre sont DISTINCTES de celles de la page
de notion** : la notion porte le concept (l'antinomie, le vampire), le
chapitre porte un texte — sa place, sa construction, sa preuve. Le
maillage est dérivé dans les deux sens : la notion renvoie au « chapitre
expliqué » (`CHAP_META`, relevé en tête du générateur parce que le glossaire
le lit avant l'assemblage), la marge de l'atelier aussi (`CHAPITRES_HREF`,
injecté dans le bloc `NOTIONS`), et les voisins mènent à la page quand elle
existe, sinon au chapitre dans l'atelier.

### Trois erreurs trouvées sur une page déjà en ligne

La page de notion de la journée de travail affirmait que le chapitre X est
« le plus long du livre », qu'il « va porter deux cents pages » et qu'il est
« le seul endroit du Livre I où la preuve est d'espèce historique ». Mesuré :
**troisième** des 33 (24 454 mots, 9,9 % d'un Livre I de 245 938 mots hors
notes), le XV en fait 1,82 fois plus, et les chapitres de l'accumulation
primitive sont tout aussi historiques. Corrigé dans la source de la notion.

### Pièges payés

1. **La longueur d'un chapitre se mesure SANS les notes.** Wikisource place
   les notes en fin de SECTION : un comptage naïf les attribue au dernier
   chapitre de chaque section et gonfle III, XI, XV, XXV, XXXIII. Premier
   comptage : X quatrième et XV « plus du double » — deux affirmations
   fausses écrites puis corrigées avant publication.
2. **La position d'une partie se prend sur son TITRE**, jamais sur le
   chiffre romain qui la précède : « I » est partout, et les poids sortaient
   à 1 % et 0 %.
3. **La liseuse retrouve un passage par `indexOf` EXACT** (`locate()`), sans
   normaliser les blancs : le contrôle qui vaut se fait dans la vraie liseuse
   (`#ch=X`, texte de `#readerOut`), pas sur un texte nettoyé à part.
   Apostrophes typographiques et traits d'union insécables (`demi‑siècle`,
   U+2011) compris.
4. **Les sources des pages générées étaient servies SANS `noindex`** :
   `/glossaire/mondes/fetichisme/essai` répondait 200 en production. Rien ne
   les lie, mais une URL qui répond 200 est indexable par défaut. `_headers`
   couvre désormais `/glossaire/mondes/*` et `/oeuvres/capital-1/chapitres/*`
   (joker final, pris en charge par Cloudflare selon sa documentation).
5. Rappels : les accents graves sont interdits même en commentaire dans un
   gabarit de `gen-seo.mjs` ; un script shell qui contient une apostrophe
   droite s'écrit dans un FICHIER (heredoc à délimiteur entre guillemets),
   pas dans un `node -e '…'` — zsh refuse alors la commande entière, `mkdir`
   et `curl` compris.

### Vérifié (pilote, chapitre X)

1 446 mots, six sections, **douze citations toutes retrouvées par la
liseuse** dans la section servie, six notions, sept dates. Contraste sur le
rendu : **0 échec sur 126 mesures**, minimum 4,56 (le blanc sur rouge du
bouton), aucun texte sous 11 px, aucune cible sous 24 × 24. Zéro débordement
à 1280 et 375 px ; marge collante à 1280, sous le texte à 375. Liens sans
bleu ni soulignement. `Article` + `BreadcrumbList`. `gen-seo --check` à jour
et idempotent ; les 39 pages de notion n'ont bougé que du `?v=` de
`notion.css`. Détecteur compté **avant et après en remisant** : page neuve
**0 constat** ; `notion.css` passe de 4 à 5 — un « Overused font » sur
Fraunces pour les numéros de parties et les années, la rime typographique
documentée, à ne pas corriger ; `capital-1.html` inchangé (19).

### Le premier lot : VII, VIII, IX, XI (mission `chapitres-lot-1`, sept. 2026)

Le pilote validé (« ça me va »), les quatre chapitres qui entourent le X et
achèvent la troisième section. **Cinq pages sur trente-trois.**

| | VII | VIII | IX | XI |
|---|---|---|---|---|
| mots | 1 051 | 1 085 | 989 | 1 030 |
| citations | 7 | 6 | 8 | 7 |
| parties | 42 / 58 | aucune | 48 / 24 / 26 / 2 | aucune |

**Les parties se relèvent, elles ne se supposent pas.** VIII et XI n'ont
aucune partie numérotée chez Roy, et leur `meta.json` n'en déclare donc pas —
le « V 99 % » que la première mesure donnait pour XI était un artefact des
notes de section, retirées avant de compter.

⚠️ **LE NOM D'UNE NOTION DANS `meta.json` EST LE TITRE DE LA FICHE, PAS LE
NOM AFFICHÉ.** On écrit « Valeur d'usage vs valeur » et non « et valeur » :
le champ `nom` du lexique (mission `abecedaire-au-net`) ne change que
l'AFFICHAGE, l'identité reste celle de la fiche de l'atelier. Le générateur
échoue bruyamment — c'est ce qui l'a attrapé.

**Le contrôle des doublons de citation est automatique, et il doit l'être.**
Les pages de notion ont déjà pris **525 passages** ; une page de chapitre qui
en reprendrait un ferait deux pages du site citant la même phrase pour dire
deux choses. Un script compare les `data-q` des deux familles : **zéro
doublon** sur les quatre. Une exception subsiste, antérieure et assumée — le
chapitre X partage « Le capital n'a point inventé le surtravail » avec
`/glossaire/surtravail`, la phrase la plus citée du chapitre, que les deux
pages ont raison de citer.

**Le repli du chapitre précédent est correct et il faut le savoir** : VII
n'ayant pas de voisin VI en page, son lien « précédent » mène à `#ch=VI` dans
la liseuse. Le gabarit dégrade tout seul, il n'y a rien à faire pour un lot
qui ne se suit pas.

**Vérifié** : les 28 citations relevées une par une dans la section III
servie (zéro manquante), et le deep-link éprouvé **dans la vraie liseuse** —
section chargée, `.pub-flash` posée sur le passage. Pour l'observer il faut
un `MutationObserver` installé AVANT la fin du fetch : la classe est
transitoire, et un sondage toutes les 400 ms la manque. Contraste **0 échec**,
minimum 4,56, plus petit texte 11,52 px, aucune cible sous 24 × 24 ; zéro
débordement à 1380 et 375 px ; détecteur compté **en remisant** — base
inchangée (24), les quatre pages neuves **0 constat** ; `--check` idempotent,
sitemap à **53 URL** ; maillage à double sens vérifié dans les deux sens
(« Ce que fait le chapitre VIII » dans la marge de l'atelier, « Le chapitre
IX expliqué » sur dix pages de notion).

### ⚠️ LE RENVOI ÉTAIT INATTEIGNABLE (mission `chapitre-accessible`, sept. 2026)

Signalé par le propriétaire : « l'accès à l'explication du chapitre n'est pas
facilement accessible ». C'était exact, et mesuré :

| | en bloc séparé | au pied d'« En clair » |
|---|---|---|
| rang dans la marge | **5ᵉ sur 7** | **1ᵉʳ bloc** |
| position à l'écran | y = **904** pour une colonne qui finit à 896 | y = **341** |
| visible sans faire défiler la marge | **non** | **oui** |
| balisage | `.atl3-m-notions > li > a` — **le même que les notions** | carte `.atl3-m-go` |

Deux défauts distincts, donc : il tombait **hors du champ** d'une colonne qui
défile pour son compte, et quand on l'y trouvait il se lisait comme **une
notion de plus**. Je l'avais posé là où il était facile à poser, pas là où on
le cherche.

**Arbitrage du propriétaire** : au pied d'« En clair », et **là seulement** —
deux autres emplacements ont été proposés et écartés, le bandeau de chapitre
(qui aurait ajouté du mobilier dans la colonne de lecture, gardée nue) et le
sommaire (dont la marque serait entrée en concurrence avec le clic de la
ligne, qui ouvre le texte).

**C'est la bonne place parce que les deux disent la même chose à deux
longueurs** : « En clair » est le résumé de deux lignes, la page en est le
développement. La doctrine était déjà écrite pour ce bloc — COGA 4.4.8, le
résumé AVANT le texte long.

Trois points de fabrication :

- **C'est une DESTINATION, donc une ancre** (règle de `maillage-explorable`)
  — et `.atl3-m-go` ayant été dessiné pour un `<button>`, la variante
  `.atl3-m-goto` **redéclare `color` ET `text-decoration`** : défaut déjà payé
  sur `.lk`, `.rd-chip`, les douze liens de l'abécédaire et les cartes du
  laboratoire.
- **Un filet** : un chapitre sans résumé n'aurait pas de bloc « En clair », et
  le renvoi disparaîtrait avec lui — il prend alors le bloc à son compte.
- **`atelier.css` passe en `?v=4`** sur ses six pages : il change en même
  temps qu'un balisage, et sans le bump un visiteur des quatre dernières
  heures aurait eu le nouveau lien avec l'ancienne feuille, donc en bleu
  souligné. La règle, encore.

**Sous 1240 px la marge entière est repliée** derrière son dépliant « Dans ce
chapitre » — le résumé, les notions et l'instrument le sont autant que ce
lien. Vérifié : dépliée, le lien est visible et mesure 331 × 67. Ce n'est donc
pas un défaut propre à ce renvoi, mais **c'est un sujet pour une passe mobile
de la marge**, maintenant que le site s'installe en application.

**Vérifié** : contraste **0 échec** sur la marge, minimum 6,44 ; cible
267 × 67 à 1380 px, 331 × 67 à 375 px ; zéro débordement aux deux largeurs ;
détecteur compté **en remisant** — `capital-1.html` 19 et `atelier.css` 40,
**identiques**, 0 erreur ; `--check` à jour ; Manuscrits intacts (marge à
quatre blocs, boutons d'instrument stylés, zéro `.atl3-m-goto`). Le clic réel
a mené au chapitre **VIII** alors que j'avais ouvert le IX — parce que le
suivi de lecture avait avancé entre-temps : le lien suit le chapitre qu'on
lit, ce qui est le comportement voulu.

### ✅ LES TRENTE-TROIS CHAPITRES SONT ÉCRITS (mission `chapitres-tous`, sept. 2026)

Demande du propriétaire : « réalise une à une toutes les explications de
chapitre sans que j'aie à valider à chaque fois ». Les 28 chapitres restants
ont donc été écrits d'affilée, par lots correspondant aux **sections de
Roy** — c'est le bon découpage, parce que les citations d'une section
partagent le même texte servi et que l'enchaînement des chapitres se raconte
section par section.

**Le corpus est complet** : 33 pages, 231 citations toutes retrouvées dans le
texte que la liseuse sert, une seule partagée avec une page-monde (celle du
chapitre X, documentée). Sitemap à 81 URL.

#### `tools/verif-citations.mjs` — un data-q est une PROMESSE

L'outil né de cette mission est ce qu'elle laisse de plus durable. Un `data-q`
promet que le lien `#s=N&q=…` retrouvera la phrase ; or `locate()` fait un
**indexOf EXACT**, sans rien normaliser. L'outil fabrique le texte **par le
chemin de la liseuse** — l'API de Wikisource, `cleanWS` recopié de
`capital-1.html`, `textContent`, dans un vrai Chrome parce que `cleanWS` a
besoin d'un DOMParser — le met en cache dans le dossier temporaire du système,
et vérifie chaque citation. Il relève aussi celles qu'une page de chapitre
partagerait avec une page-monde.

```
node tools/verif-citations.mjs             # tout
node tools/verif-citations.mjs XII XIII    # ces chapitres
node tools/verif-citations.mjs --refresh   # redemande les sections
node tools/verif-citations.mjs --corriger  # réécrit les citations à la lettre
```

**⚠️ LA TYPOGRAPHIE DE ROY EST UN PIÈGE SYSTÉMATIQUE, et il est invisible.**
Roy compose à la française : **espace INSÉCABLE avant `;` `!` `?` `:`**, et
Wikisource ajoute ses traits d'union insécables (`c'est‑à‑dire`,
`au‑dessous`, U+2011) et une insécable dans `au XVIe siècle`. Une citation
tapée au clavier ordinaire est alors **juste à l'œil et fausse au caractère
près** — et rien, ni relecture ni diff, ne le montre. D'où `--corriger`, qui
cherche la phrase avec un motif tolérant (n'importe quelle espèce d'espace,
d'apostrophe, de tiret) et réécrit l'attribut avec la tranche exacte ; il ne
corrige que si le motif ne rend **qu'une** occurrence.

**Dans un data-q, des CARACTÈRES et jamais d'entités.** `gen-seo.mjs` passe la
valeur brute de l'attribut à `encodeURIComponent` : un `&nbsp;` y partirait
tel quel et la liseuse chercherait ces six caractères. Le vérificateur compare
donc lui aussi la valeur brute.

#### Deux fautes que seul l'outil pouvait attraper

1. **UNE CITATION INVENTÉE.** Pour le travailleur productif du chapitre XVI,
   j'avais écrit de mémoire « n'est donc pas une chance, mais une guigne ».
   La formule n'est pas dans Roy. C'est exactement ce que l'outil existe pour
   empêcher : une page qui promet un passage que la liseuse ne trouvera
   jamais.
2. **« au XVIe siècle »** (chapitre IV) portait une insécable. Introuvable, et
   personne ne l'aurait vu.

#### Ce que le lot a appris sur les citations partagées

Une page de notion écrite AVANT la page de son chapitre a déjà pris les plus
belles phrases : `/glossaire/forme-salaire` en avait cinq du chapitre XIX,
`/glossaire/accumulation-primitive` trois du XXXI. Le partage tient toujours —
**la notion porte le CONCEPT, le chapitre porte le TEXTE** —, mais il faut
alors citer AUTRE CHOSE du même passage, et c'est souvent meilleur : sur le
XXXI, renoncer à « suant le sang et la boue » a donné « toutes sans exception
exploitent le pouvoir de l'État », qui dit l'argument au lieu de le clamer.

#### Le détecteur avait raison cinq fois sur six

Six pages relevées pour saturation de tirets cadratins. Sur cinq c'était une
vraie tique d'écriture (le V en avait 14 pour 990 mots), corrigée en
deux-points, virgules et parenthèses. Sur le **chapitre IV**, c'est le faux
positif déjà documenté pour la page de la valeur qui se valorise : sur douze
tirets, **dix sont la notation M—A—M et A—M—A′**, celle de Roy et celle de
l'abécédaire. **On ne défait pas une notation pour satisfaire un compteur.**

#### ⚠️ NEUTRALISER LES ANIMATIONS PEUT EFFACER L'ÉTAT VISIBLE

Piège d'outillage neuf, à ajouter à la liste. La règle déjà écrite dit de
neutraliser `transition` ET `animation` avant de mesurer, parce qu'elles sont
gelées dans un onglet piloté. Mais `animation:none` renvoie un élément à son
opacité de DÉPART quand son état visible vient du `fill-mode` : la sonde ne
voit alors que la coquille. On fait donc **achever** les animations
(`animation-duration:.001s`) au lieu de les couper.

Et le piège qui a vraiment coûté du temps, plus bête et plus instructif : la
sonde calculait sa racine de site par un `path.resolve` acrobatique, servait
donc du vide, et **mesurait la page d'erreur de Chrome** — six éléments, zéro
échec, minimum 6,1, tout au vert. **Un résultat trop propre est un résultat à
vérifier** : c'est en demandant à la sonde de dire ce qu'elle voyait
(`body.innerHTML.length`, la liste des balises) que `interstitial-wrapper` est
apparu.

#### Vérifié

231 citations, 0 introuvable. Contraste sur le RENDU, quatre pages (I, XV,
XXV, XXXIII) aux deux largeurs : **954 mesures, 0 échec**, minimum **4,56**
(le blanc sur rouge du bouton, valeur maison), plus petit texte **11,52 px**,
**zéro débordement horizontal** à 1380 comme à 375 px, console propre, aucune
cible sous 24 × 24. Détecteur statique sur les 33 pages : **0 erreur**, un
seul constat (le faux positif du chapitre IV). `gen-seo --check` à jour et
idempotent.

### Ce qui reste

- **La marge entière est repliée sous 1240 px** (voir ci-dessus) : une passe
  mobile de la marge est à faire, et elle vaut pour ses six blocs, pas pour ce
  seul renvoi.
- ✅ Les essais de chapitre sont dans la recherche depuis la mission
  `recherche-chapitres` (voir « Et dans les chapitres expliqués » plus haut).
- **Les parties de chaque chapitre sont relevées à la main** (l'outil de
  séance qui les mesurait n'est pas versionné). Si un lot de pages devait être
  refait, il faudrait le réécrire — ou verser au dépôt l'équivalent de
  `chap.mjs` (découpe d'un chapitre dans sa section, poids des parties,
  extraction d'une citation à la lettre).
- ✅ **Search Console a été consultée** (12 sept. 2026) — voir ci-dessous.
  Elle ne dit encore rien des pages de chapitre, publiées la veille.

## Ce que Search Console dit vraiment (12 sept. 2026)

Première consultation, la propriété étant déclarée depuis `maillage-explorable`
et jamais ouverte. **Je ne peux pas m'y connecter** — la saisie d'identifiants
n'est pas quelque chose que je fais ; on pilote le Chrome du propriétaire, où
sa session Google est déjà ouverte.

**Toutes les données tiennent dans le dernier mois** : 28 jours et 3 mois
rendent exactement les mêmes chiffres. La propriété est trop jeune pour un
historique.

| | |
|---|---|
| clics · impressions · position moyenne | **12 · 109 · 32,5** |
| dont la requête **« lire marx »** | **11 clics**, 52 impressions, position **11,5** |
| pages indexées / non indexées | **19 / 8** |

**LE SITE NE SE CLASSE QUE SUR SON NOM** — onze clics sur douze. Et les
requêtes de notion, qui étaient tout le pari du glossaire, sont **entre les
positions 34 et 82**, soit pages 4 à 9 : « accumulation primitive » 34,
« manuscrit de 1844 » 46,5, « travail aliéné » 57, « baisse tendancielle »
60-72, « marx communisme » 78, « aliénation marx » 81. Ce n'est pas « proche
de la première page ». Les meilleures pages sont `/` (12,1),
`/glossaire/objectivation` (**21,2**) et `/oeuvres/capital-1` (22,5).

**Les 8 pages non indexées ne sont pas un défaut** : cinq sont nos propres
redirections 308 sur les `.html`, une est une canonique correcte.

⚠️ **LE RAPPORT « PAGES » EST EN RETARD DE PLUSIEURS JOURS, ET IL M'A PRESQUE
FAIT AGIR DANS LE VIDE.** Ses deux « détectées, actuellement non indexées » —
`/glossaire/plus-value` et `/jeu/` — étaient en réalité **indexées** :
l'inspection d'URL répond « Cette URL est sur Google » pour les deux. Le
rapport datait du 04/09. **Toujours confirmer une URL à l'inspection avant
d'agir sur un constat du rapport Pages.**

**Fait ce jour-là** : indexation demandée pour les **cinq pages de chapitre**,
que Google ne connaissait pas — l'inspection disait « aucun sitemap référent
détecté », le sitemap ayant été lu le 11 septembre avec 48 URL sur 53. Le
sitemap n'a **pas** été re-soumis : Google le relit de lui-même, et les cinq
URL sont désormais dans une file d'exploration prioritaire. Le quota est
d'environ dix demandes par jour.

### L'inventaire du glossaire : 31 notions indexées sur 39

⚠️ **NI LE RAPPORT PAGES NI `site:` NE RÉPONDENT À CETTE QUESTION**, et les
deux m'ont donné un chiffre faux avant que je vérifie. Le rapport Pages date
du 04/09 alors que **27 des 39 notions ont été publiées les 8, 9 et 10** — il
ne pouvait pas les connaître. Et `site:liremarx.com/glossaire/` n'a rendu que
**23** notions là où **31** sont indexées : huit manquaient à son listing,
dont `travail-aliene`, qui reçoit douze impressions — la preuve même de son
indexation. **Un `site:` est un sondage, pas un inventaire ; seule
l'inspection d'URL fait foi**, et c'est elle qu'il faut passer sur les cas
douteux, un par un.

**Les huit non indexées au 12 sept.** sont toutes du dernier lot (8-9 sept.) :
armée de réserve, accumulation, capital constant et variable, composition
organique, fonctions de la monnaie, forme-valeur, plus-value absolue,
plus-value relative. **Rien n'est cassé** — elles répondent 200, elles sont au
sitemap, et onze autres pages du même lot du 9 septembre sont indexées : c'est
du budget d'exploration, pas un défaut.

Indexation demandée pour cinq d'entre elles le 12 sept. (le quota d'environ
dix par jour étant déjà entamé par les chapitres) ; **restent à demander :
armée de réserve, accumulation, fonctions de la monnaie**.

Bon signe relevé au passage : pour composition organique, Google donne
`sitemap.xml` comme référent ET `/glossaire/accumulation` comme page
d'origine — **le maillage interne de `maillage-glossaire` est vu**.

**Ce que ça change au plan : rien, et c'est l'information.** Cent neuf
impressions ne suffisent pas à choisir quels chapitres écrire — l'idée de se
laisser guider par Search Console était prématurée. Le goulot reste
l'**autorité**, c'est-à-dire les liens entrants, exactement ce que ce fichier
dit depuis `a-propos`. Reconsulter dans trois à quatre semaines, quand les
pages de chapitre auront produit des impressions.

## Bing Webmaster Tools (12 nov. 2026)

Le site est vérifié dans Bing Webmaster Tools (même compte que philotcg.com et liregraeber.com), par la **balise `msvalidate.01`** posée dans le `<head>` de l'accueil, juste sous celle de Google. **Ne pas la retirer** : la vérification et l'historique seraient perdus. Le fichier `BingSiteAuth.xml` n'a pas été retenu, pour la même raison que chez Google (les 308 de Cloudflare). Sitemap soumis le 12 nov. 2026. Bing a un rapport **« AI Performance »** (bêta) qui dit quand le site est cité dans les réponses de Copilot : à consulter avec Search Console. **Crawler Hints est activé** dans Cloudflare (Caching → Configuration, 12 nov. 2026, conditions acceptées par le propriétaire) : Cloudflare prévient Bing et les autres moteurs IndexNow des pages modifiées. Aucune clé ni aucun fichier IndexNow dans le dépôt, il n'en faut pas.

## Marx à l'agrégation 2027 (mission `agregation-2027`, sept. 2026)

**But : gagner de l'audience QUALIFIÉE, pas vendre.** Marx est l'un des deux
auteurs (avec Plotin) de la 3e épreuve d'admissibilité de l'agrégation externe
de philosophie 2027 — commentaire de texte, 6 h, coefficient 2 —, et c'est le
seul levier d'audience à date fixe trouvé pour le site. Programme relu dans le
PDF officiel (devenirenseignant.gouv.fr, 23 avril 2026, modifié le 29 mai) :
**l'auteur est nommé sans aucun ouvrage**, et Marx n'est pas à l'oral.

**Arbitrages de Fabio au lancement** : (A) une page-carrefour + des fiches
« grands textes » (écartés : un parcours par problèmes, qui doublonnerait le
glossaire ; un calendrier de lecture, qui dépend d'une date non publiée et
meurt en 2027) ; et, pour les textes sans traduction française libre (critique
de Hegel 1843-44, Thèses sur Feuerbach, Idéologie allemande), **la paraphrase
attribuée**, jamais de traduction du site.

### La forme

```
commentaires/carrefour/{essai.html, meta.json}          → /agregation-2027
commentaires/textes/<slug>/{essai.html, meta.json}      → /commentaires/<slug>
```

Les deux sont ASSEMBLÉS par `tools/gen-seo.mjs` (bloc « Les commentaires
guidés et /agregation-2027 », à la suite des chapitres), grammaire des pages
de chapitre (`.nt--ch`, marge collante), styles `.cm-*` / `.ag-*` en fin de
`glossaire/notion.css`. Sources en `noindex` (`_headers`). **Seule la
page-carrefour est datée** ; un commentaire a une adresse sans millésime,
parce qu'il vaut au-delà d'une session.

- Le relevé `COMM_META` est en TÊTE du générateur (comme `CHAP_META`) : la
  page de chapitre (bloc « Un commentaire guidé ») et la page de notion
  (« Où Marx l'établit ») renvoient au commentaire, et elles sont assemblées
  AVANT lui. Le pied de page porte « Marx à l'agrégation 2027 » (colonne
  Comprendre) ; la recherche indexe le carrefour et chaque commentaire.
- **Le générateur REFUSE toute citation liée hors du Capital I** (`oeuvre`
  ≠ `capital-1`) : c'est la règle Bottigelli, tenue par la machine.
- L'extrait commenté est un `<blockquote class="cm-texte" data-s data-q>`
  recopié **par script** depuis le texte que la liseuse sert (insécables de
  Roy comprises — jamais à la main), avec les marqueurs de moment
  `<span class="cm-m">[1]</span>`. `tools/verif-citations.mjs <slug>` vérifie
  les `data-q` ET chaque paragraphe de l'extrait, marqueurs retirés.
- `meta.json` du carrefour : `etat` (date de la dernière vérification des
  faits) et `ecrits.date` — **reste `null` tant que le ministère n'a pas
  publié le calendrier** ; la marge dit alors « non encore publiée ».
- Le marqueur de la liste des commentaires dans l'essai du carrefour ne doit
  figurer qu'une fois — et **jamais dans un commentaire HTML** : un
  commentaire imbriqué referme le premier (piège vécu à l'écriture).

### Ce qui est vérifié, et où (au 13 septembre 2026)

- **Date des écrits 2027 : NON publiée** (page du calendrier mise à jour en
  juillet 2026, « communiquées ultérieurement »). Ne rien afficher avant.
- **Seul vrai sujet Marx : session 2015 (Platon – Marx)**, le passage du
  « hiéroglyphe social » (Capital I, ch. 1, partie IV), dans la traduction
  dirigée par Lefebvre, commenté par le rapport du jury (J.-P. Füssler, PDF
  hébergé par l'académie de Bordeaux). C'est le pilote. Les formules de
  Lefebvre ne sont citées que brièvement, d'après le rapport ; le texte
  reproduit est Roy.
- Rapport 2025 : 1 112 inscrits, 680 présents, 85 admis, moyenne de
  l'épreuve d'histoire de la philosophie 8,80. (Le « 635 à l'épreuve 3 » de
  la note de départ n'a pas été retrouvé : il n'est pas affiché.)
- **Traductions françaises libres vérifiées sur les fiches Livre: de
  Wikisource** : Manifeste (Laura Lafargue), Luttes de classes et 18 Brumaire
  (Léon Remy, 1900, † 1910), Introduction de 1857 et Contribution (Laura
  Lafargue, 1909), Salaires, prix, profits (Charles Longuet, 1912), Misère de
  la philosophie (écrite en français). **Non retenues** : Molitor/Costes
  (décès introuvable), Ponnier (1970), Travail salarié et capital et Guerre
  civile (traducteur non établi).

### Doctrine

- **Le site ne se présente jamais comme une préparation**, ne prédit aucun
  sujet, n'appelle pas « corrigé » un commentaire, et renvoie aux rapports du
  jury comme seule autorité. Écrit en toutes lettres sur les deux pages.
- Un commentaire suit : situer · problème (thèse qui vaut pour tout
  l'extrait) · moments · traductions · ce que le jury a reproché (paraphrasé,
  attribué) · prolonger. Registre de Fabio (voir la mémoire).
- Le choix des textes commentés est **celui du site**, et la page le dit.

### La section entre dans le site, et cesse d'être un bloc de texte (2e passe, 13 sept. 2026)

Demande de Fabio : « place agregation sur le site, sinon il reste inaccessible »
— **entrée « Agrégation 2027 » dans la sidebar** (après Glossaire, point rouge,
marquée sur `/agregation-2027` ET sous `/commentaires/`) —, puis aérer, animer
au scroll, ordonner pour l'accessibilité, en s'appuyant sur les skills.
`shell.js` passe en **`?v=9`** (89 références, gabarits de gen-seo compris).

**La forme de chaque contenu est celle de ce qu'il est** (skill impeccable,
layout + animate + craft-floor) : fiche d'épreuve en `<dl>` réglée (et non
des cartes), deux colonnes « ce qu'il offre / ce qu'il ne fait pas », la
phrase de 2015 en citation mise en avant, quatre exigences en grille réglée,
**frise** de l'œuvre, portes d'entrée en lignes, commentaires en cartes
d'emphase. Côté commentaire : l'extrait en tête, les deux questions et la
thèse, le plan en trois temps lié aux moments, **un vrai `<table>`** des
traductions (replié en fiches sous 720 px, en-tête gardé pour les lecteurs
d'écran), les reproches du jury en grille. **Plus de sur-titre** (`nt-label`)
sur ces pages : le contexte passe sous le titre (`.ag-meta`). Rythme :
`--ag-sec` (80–132 px) entre sections, `--ag-in` dans une section.

**Feuille et script propres** : `commentaires/agregation.css` et
`commentaires/agregation.js`, versionnés par leur contenu (`hashV`).
**`notion.css` est revenu à l'octet près à son état d'avant la mission** —
les 72 pages de notion et de chapitre n'ont plus rien de la section.

**Le mouvement, deux gestes seulement** :
- **la frise se trace** au défilement (`--draw`) et allume chaque texte que la
  ligne de lecture (58 %) atteint ; l'extinction se dit par la couleur,
  jamais par l'opacité ; sans script, tracée et tout allumé ;
- **la marge suit la lecture** : sommaire collant (`data-spy`,
  `aria-current="location"`), qui remplace le sommaire en ligne au-dessus de
  1100 px.

**Un geste essayé puis remplacé** : éclairer dans l'extrait le moment qu'on lit
pendant qu'on le lit. L'extrait est alors hors de l'écran — **le geste ne se
voyait jamais**. Chaque moment ouvre maintenant sur « Revoir ce moment dans
l'extrait » (inséré par le générateur d'après les `data-moment` des segments),
et c'est ce clic qui éclaire le passage. Et le sommaire restait une section en
retard après un saut par ancre : remesure sur `hashchange`.

`meta.acces` (carrefour) alimente les lignes « où le lire » de la frise
(`data-acces` dans l'essai) ; un identifiant inconnu ou inutilisé fait échouer
la génération. Le `extrait` du commentaire est découpé en `span.cm-seg`
**par script**, jamais à la main, et `verif-citations` le revérifie
(12/12). Vérifié : contraste 0 échec (minimum 4,56), plus petit texte
11,52 px, zéro débordement à 375 px, détecteur 0 constat sur les pages (les
10 de la feuille = « Overused font », la DA documentée), rendu relu dans le
vrai Chrome section par section.

### ✅ PILOTE VALIDÉ ET EN LIGNE (13 septembre 2026)

Carrefour + `/commentaires/hieroglyphe-social` (8 sections, 12 citations
vérifiées dont l'extrait entier, 0 partagée). Contraste 0 échec (minimum
4,56 / 5,12), plus petit texte 11,52 px, aucune cible sous 24 px, zéro
débordement à 1380 et 375 px, détecteur 0 constat sur les deux pages,
`--check` idempotent, sitemap à 83 URL, liens externes en 200, lien de
l'extrait : la liseuse charge la section 1 qui contient la phrase.
**Validé par Fabio (« ça me va »), mergé et poussé le 13 septembre 2026.**
Suite : indexation demandée dans Search Console (carrefour d'abord), puis
lots de fiches. Question ouverte pour le premier lot : citer les textes libres
non servis en liseuse (préface de 1859, Manifeste) avec un lien Wikisource —
ce qui demande d'étendre le générateur — ou s'en tenir d'abord au Capital I.

### Le premier lot de commentaires (mission `commentaires-lot-1`, sept. 2026)

Arbitrage du propriétaire : **Capital I d'abord** (écartés pour ce lot : les
textes libres non servis avec citations Wikisource, et le Manifeste). Trois
commentaires, tous sur Roy, chacun avec son extrait recopié PAR SCRIPT depuis
le texte que la liseuse sert :

| slug | extrait | section |
|---|---|---|
| `architecte-et-abeille` | ch. VII, partie I : le procès de travail | 3 |
| `eden-des-droits` | fin du ch. VI : Liberté, Égalité, Propriété et Bentham | 2 |
| `negation-de-la-negation` | ch. XXXII : les quatre derniers paragraphes | 8 |

- **Aucun n'a été donné à l'agrégation**, et chaque page le dit trois fois
  (chapô, pied de la section des contresens, marge « Ce que cette page
  est »). La section du pilote « Ce que le jury a reproché » devient donc
  **« Les contresens que l'extrait appelle »**, présentée comme la lecture du
  site et renvoyant aux exigences générales de la page-carrefour. Ne jamais
  attribuer à un jury ce qu'aucun rapport n'a écrit.
- **Le tableau des traductions compare Roy à l'ALLEMAND, pas à Lefebvre.**
  Le pilote avait les formules de Lefebvre par le rapport de 2015 ; ici rien
  ne permet de les vérifier, et la traduction est protégée. L'allemand est
  relevé dans MEW 23 sur **zeno.org** (gemeinfrei). ⚠️ MLWerke est parqué
  (page d'hébergeur), le chemin allemand de marxists.org est en 404, et
  l'export texte du Deutsches Textarchiv ne sert rien à curl : zeno.org est
  la source qui marche, avec des pages encodées en **cp1252**.
- **Les écarts relevés sont réels et ils portent l'argument** : Roy n'a pas
  la proposition du *Stoffwechsel* (le travail comme régulation de l'échange
  de matière avec la nature) ni la soumission du jeu des forces à la
  « Botmäßigkeit » ; il ajoute « et du citoyen » aux droits innés ; il écrit
  « fatalité » là où l'allemand dit « nécessité d'un processus naturel ».
- Le texte servi du ch. VII n'a **pas de point après « la nature »** : la
  première phrase est posée en paragraphe à part (le vérificateur compare
  paragraphe par paragraphe) et la note de l'extrait le dit.
- Le générateur accepte un commentaire **sans `partie`** (VI et XXXII n'en
  ont pas chez Roy).
- Piège repayé : le nom d'une notion dans `meta.json` est le **titre de la
  fiche** (« Valeur d'usage vs valeur »), jamais le nom affiché.
- Piège d'outil : `verif-citations --corriger` réécrit l'attribut mais relève
  la liste AVANT la correction — un « introuvable » juste après un « ⟳ » se
  confirme en relançant sans `--corriger`.
- Piège de shell : `echo =====` échoue en zsh (`=cmd` est une expansion).

Vérifié : 32 citations sur les quatre commentaires, 0 introuvable ; `--check`
à jour ; détecteur 0 constat sur les quatre pages et le carrefour ; carrefour
à 4 commentaires ; renvois « Un commentaire guidé » sur les chapitres VI, VII
et XXXII et sur les pages de notion ; sitemap à 87 URL ; recherche du site :
77 pages d'essais. Contraste de la marge : faux positif de sonde (dégradé
`--emphase`), mesuré à la main.

## L'abécédaire sur l'accueil (mission `accueil-glossaire`, sept. 2026)

Demande du propriétaire : une section glossaire sur l'accueil, un bloc IV
dans « Ce que vous pouvez faire ici », et le nombre de pages de concept dans
les chiffres clés.

- **Placée juste après le corpus** (`#catalogue`), avant la Place publique :
  les livres, puis les mots pour les lire. `#glossaire`, `.hs-gloss`.
- **Forme : une page de dictionnaire.** Une tranche d'alphabet de 26 casiers
  (les lettres qui existent sont des liens vers `/glossaire/#lettre-X`, les
  autres restent imprimées en maigre), puis six entrées à lettrine Fraunces
  or, terme allemand en italique, définition, « Lire la page → ». Entrées en
  `<a>` : `color` et `text-decoration` redéclarés.
- **Tout ce qui est chiffré ou listé est DÉRIVÉ** par `tools/gen-seo.mjs`
  (marqueurs `ACCUEIL-GLOSSAIRE:COMPTE/ALPHA/LISTE/PAGES`) : le compte
  (« 71 notions · 39 pages expliquées · 2 œuvres »), la tranche, les six
  entrées (choix éditorial `A_LA_UNE` — le générateur échoue si l'une perd sa
  page) et le chiffre des chiffres clés. Ne pas les éditer à la main. Titre
  et accroche s'écrivent dans `index.html`.
- **Mouvement `glossPrint()`** (home.js) : une lumière court la tranche de A à
  Z (`--lit`, `--pass` en cloche), puis chaque entrée se pose et sa lettrine
  frappe (`--pose`, `--strike`) — le geste de la page du glossaire, annoncé.
  Position → réversible ; variables à 1 par défaut, donc section finie sous
  reduced-motion. Chaque entrée se mesure sur elle-même (la grille passe de
  3 à 2 à 1 colonne). `home.js?v=4`.
- « Ce que vous pouvez faire » a **quatre** blocs : 4 colonnes, 2 sous
  1180 px, 1 sous 820. `TILT` a quatre valeurs.
- Les chiffres clés passent **deux par deux sous 720 px**, et leurs libellés
  de 10,5 à **11 px** (le plancher du projet — trois constats du détecteur
  en moins : 29 → 26, 0 erreur).
- Vérifié dans le vrai Chrome à 1380 et 375 px : contraste 0 échec (min
  7,57), plus petit texte 11 px, aucune cible sous 24 px, zéro débordement,
  console sans erreur, course relevée et retour à 0 en remontant.
- La réponse FAQ « Faut-il des connaissances… » disait encore que le
  glossaire range les termes « par le mécanisme auquel ils appartiennent » :
  corrigée (« par ordre alphabétique, chacun défini et relié à la page qui
  l'explique ») dans la section, puis FAQPage regénéré.

### Le premier commentaire sur le Manifeste (mission `commentaire-manifeste`, sept. 2026)

`/commentaires/le-magicien` — partie I, §§ 32-35 de Lafargue : le précédent
féodal (les chaînes brisées), « le magicien qui ne sait plus dominer les
puissances infernales », la crise de surproduction, les armes qui se
retournent. Choisi parce que c'est le passage le plus philosophique du texte
(la contradiction forces productives / rapports de propriété, dix ans avant la
préface de 1859), et que les passages sur la lutte des classes ont déjà leur
page de notion. Thèse proposée : le précédent féodal fournit le CONCEPT, non la
preuve ; c'est la crise, fait périodique, qui atteste la contradiction, parce
qu'elle montre une limite de la propriété et non de la nature.

**Le générateur et le vérificateur connaissent désormais deux œuvres servies
dans une traduction libre.** `gen-seo.mjs` (boucle des commentaires) porte une
table `SERVIES` — `capital-1` (Roy) et `manifeste-parti-communiste` (Lafargue) :
citation imprimée, adresse de la liseuse, « Où il se trouve » (`partie`,
`lieu` dans meta.json), livre du JSON-LD, image. Hors de la table, les
citations liées restent REFUSÉES (règle Bottigelli). `verif-citations.mjs`
met le texte du Manifeste en cache (`manifeste.txt`, texte des `<p>` de la page
Wikisource — prepareText ne touche pas aux paragraphes) et vérifie un
commentaire contre le texte de SON œuvre ; `--corriger` suit.

**Deux écarts de traduction portent le commentaire**, relevés dans l'allemand
de Wikisource (« Manifest der Kommunistischen Partei (1850/51) », longtemps
tenue pour une impression de 1848) : Lafargue écrit que les forces productives
se révoltent « contre les rapports de propriété » là où l'original dit
« gegen die modernen Produktions-Verhältnisse, gegen die
Eigenthums-Verhältnisse » — le concept de rapports de production disparaît de
la phrase française ; et « l'organisation féodale de l'industrie » traduit
« der Agrikultur ». Le *Hexenmeister* renvoie à la ballade de Goethe, mais le
texte déplace la figure : c'est le MAÎTRE, non l'apprenti, qui ne domine plus.

L'extrait a été injecté PAR SCRIPT depuis le texte servi (marqueur
`<!--EXTRAIT-->` remplacé), en trois moments dont un coupe le § 33 à « Chaque
crise détruit ». La page-carrefour nomme maintenant le Manifeste et son
commentaire, et le décompte « quarante-cinq développées en pages » (resté à
quarante depuis le lot des notions du Manifeste).

**Vérifié** : 20 citations + les 4 paragraphes de l'extrait retrouvés à la
lettre (5 citations partagées avec les pages de notion, signalées — normal pour
un commentaire) ; le lien de l'extrait ouvre la liseuse sur le passage ;
contraste 0 échec (minimum 4,56), zéro débordement à 1380 et 375 px, console
vide ; détecteur 0 constat ; `gen-seo --check` à jour ; carrefour à 5
commentaires.

## Le Manifeste entre dans la bibliothèque (mission `manifeste`, sept. 2026)

Troisième œuvre disponible. Deux arbitrages du propriétaire : **le
Manifeste** (le texte de Marx le plus cherché, porte d’entrée du rayon
« seuils ») plutôt que *Misère de la philosophie*, la *Contribution* ou le
*18 Brumaire* ; et **« lecture d’abord »** : liseuse, sommaire, marge,
annotations, reprise, recherche — sans Dossier dans la première livraison.
**Le dossier a suivi le même jour** (mission `manifeste-dossier`, voir plus bas).

- **Le texte** : traduction de **Laura Lafargue**, telle que Wikisource la
  sert (`Manifeste_du_parti_communiste/Lafargue`, édition V. Giard et
  E. Brière, 1897, à la suite des *Essais* de Labriola). Domaine public :
  Laura Lafargue est morte en 1911. Autre traduction libre sur Wikisource :
  Andler (1901), non retenue. **Rien n’est affirmé sur une révision par
  Engels** : la page source ne le dit pas.
- **Une seule page Wikisource, une seule section** : les annotations sont
  ancrées en `section: 1` (`#s=1&q=…`). `prepareText()` parse dans un
  document inerte puis **recompose les titres** : Wikisource donne un h3 nu
  (« I ») suivi d’une ligne centrée en petites capitales ; la page en fait un
  `h2.mf-part#mf-I`, et les socialismes de la partie III des h3/h4
  (`#mf-III-1..3`). Ces identifiants sont les repères du suivi de lecture.
- **`MF_STRUCT` est la source unique** du sommaire, de la marge (« En
  clair », écrit à la main) et de l’index de recherche : `gen-seo.mjs` le
  lit par `litteralJS` et produit les entrées `#partie=<g>`. Sept entrées :
  l’ouverture, I, II, les trois socialismes de III, IV. La progression
  (`SHELL.progress`) compte les **quatre parties** ; une partie est lue quand
  la suivante passe la ligne de lecture.
- **Pas de barre d’onglets** (une seule destination) : la page pose
  `:root{--atl-top:44px}` pour que la coquille collante commence sous la
  topbar. `window.activateTab` existe mais ne fait rien.
- **Deux auteurs** : `EDITION[…].authors` et `bookFor()` rend un tableau de
  `Person`. Engels est **Q34787** (vérifié ; Q34954 est une langue du
  Nigeria). Le `author` de bibliotheque.json reste une chaîne.
- Reprise : `SHELL.resume` porte `{g,title}`, et l’état vide de la
  recherche la propose (`shell.js?v=10`, 90 références). `home.js?v=5`
  (carte du catalogue, image `manifeste-1848` : couverture de l’édition de
  Londres, février 1848, Wikimedia Commons, domaine public).
- `/a-propos` : « trois œuvres », les chiffres et les dates suivent.

**Vérifié** : 11 204 mots chargés, titres recomposés, sommaire → partie
posée 8 px sous la barre de lecture, marge et reprise qui suivent ; contraste
0 échec (min 5,12, plus petit texte 11,52 px) ; zéro débordement à 1380 et
375 px ; console propre ; détecteur 11 avertissements, 0 erreur, les
familles des Manuscrits ; `gen-seo --check` à jour.

### Le dossier (mission `manifeste-dossier`, sept. 2026)

Arbitrage du propriétaire : **trois sections + la carte des socialismes**
(écartés : trois sections seules ; une section unique sur les préfaces).
La page a donc repris la coquille à **deux destinations** (Lire le texte /
Le dossier · pour approfondir) : la barre d'onglets est revenue, et avec
elle `--atl-top` à 88.

- **Tout le contenu du dossier est dans le HTML servi** (ascension,
  chronologie, carte, ressources) : le script ne fait que plier, choisir la
  fiche et naviguer. C'est la différence avec les Manuscrits, où le
  cheminement et la frise sont construits par le script.
- **I. Le cheminement** : sept marches `.walk-rungs` (`.wk-line`), pli
  `walkOpen`/`walkSeized` repris des Manuscrits ; atelier-motion.js
  reconnaît l'ascension tout seul.
- **II. La chronologie** : trois temps (la parution, les auteurs le
  relisent, en français). Faits relevés : congrès de Londres du 29 novembre
  au 8 décembre 1847 ; Marx achève seul à Bruxelles en janvier 1848 ;
  brochure allemande, sans nom d'auteur, à Londres en février 1848 ; Ligue
  dissoute en novembre 1852 ; préfaces du 24 juin 1872 et du 21 janvier 1882
  (Marx et Engels), 1883, 1888, 1890, 1892, 1893 (Engels), dates du
  Marxists Internet Archive ; Laura Lafargue dans *Le Socialiste* en 1885,
  reprise revue par Engels en 1886 (*La France socialiste*) et 1895 (*L'Ère
  nouvelle*), l'édition de 1897 est celle de la liseuse, Andler en 1901,
  d'après d-meeus.be. **On n'écrit pas que le texte de 1897 est la version
  revue par Engels** : aucune source consultée ne l'établit.
- **III. La carte des socialismes** (`#instr-socialismes`, hash
  `#labo=<id>`) : les cinq socialismes de la partie III, plus le communisme
  du Manifeste « en regard », chacun en trois rubriques (qui le porte, ce
  qu'il voit, ce que le Manifeste lui reproche) et un renvoi au passage
  (`openPart`). Tout est paraphrasé, **aucune citation entre guillemets**.
- **IV. Les ressources** : six liens vérifiés en 200 (préfaces du MIA,
  traduction Andler sur Wikisource, dossier Gallica, d-meeus). Pas d'émission
  de radio : radiofrance.fr n'a pas pu être vérifié.
- **La marge** porte « L'instrument » (parties II et III, la fiche de la
  carte) et « Où l'on en est » (la marche), ouverts dans le **tiroir**, qui
  déplace le nœud et le remet en place. `MF_STRUCT` porte `w` (marche) et
  `soc` (fiche).
- La recherche indexe trois outils du dossier (cheminement, chronologie,
  carte).

**Vérifié** : onglets en `tablist`, 4 ouvertures I-IV, 7 marches dont une
ouverte, 11 dates, fiche qui change au clic, tiroir des deux espèces avec
retour à la place et Échap, `#labo=bourgeois` ; contraste du dossier 138
mesures, 0 échec (min 4,56), plus petit texte 11,52 px, aucune cible sous
24 px ; zéro débordement à 1380 et 375 px ; console propre. Les capitales
des libellés (`.tl-section`, `.soc-branch`) relevées par le détecteur sont
la grammaire de micro-libellé de la maison.
**Piège d'outillage revécu** : dans une pane masquée depuis longtemps, les
`setTimeout` sont retardés (le défilement vers `#labo=` semblait ne pas
partir) ; attendre en sondant avant de conclure.

### Les trois suites, et le dossier remis en page (mission `manifeste-suites`, sept. 2026)

Faites dans l'ordre demandé par le propriétaire.

1. **La recherche va dans le texte du Manifeste.** `chargeManifeste()` dans
   shell.js lit la page Wikisource par l'API `parse` (URL dans
   `recherche.json` → `texte['manifeste-parti-communiste'].api`, dérivée par
   gen-seo), UNE fois, et la découpe en ses quatre parties par les `h3` nus
   (« I »…), en ne gardant que les **paragraphes** : la page recompose les
   titres, un `q=` qui viserait leur graphie d'origine ne s'y retrouverait
   pas. Lien `#s=1&q=<tranche exacte>`. Borne de huit secondes comme pour le
   Capital. L'entrelacement passe désormais d'une œuvre à l'autre sur les
   TROIS (vérifié : « fossoyeurs » rend le Capital, section VIII, puis le
   Manifeste, partie I). `shell.js?v=11`.
2. **Le titre de l'accueil nomme le Manifeste.** Arbitrage du propriétaire
   (« fais les ») : « Lire Marx — Le Capital, le Manifeste et les Manuscrits
   expliqués », **569 px** au canvas (Arial 20 px, coupure Google ~600 ; la
   forme « lus et expliqués » en faisait 628, écartée). Description à 151
   caractères, le jeu tient avant la troncature. `og:` et
   `manifest.webmanifest` suivent. La marque reste « Lire Marx » en deux mots.
3. **« Lire la suite » et « Ouvrir mon carnet »** (marge des trois ateliers)
   passent à 26 px de haut par le rembourrage (WCAG 2.5.8 : ce ne sont pas
   des liens dans une phrase). `atelier.css?v=6`.

**Le dossier était cassé en production**, signalé par le propriétaire, et à
raison — vu dans un vrai Chrome sans interface (la pane ment sur les
captures) :
- **un cadre rouge de 3 px autour de tout le dossier, SUR CAPITAL AUSSI** :
  `SHELL.tabs` rend le panneau focalisable (`tabindex=-1`), l'arrivée par
  `#dossier` lui donne le focus, et `:focus-visible` d'atelier.css le cernait.
  Corrigé dans atelier.css pour `[role="tabpanel"][tabindex="-1"]` et
  `.atl-dossier` : le focus reste posé, seul l'anneau part ;
- **les marches affichaient leur texte un mot par ligne** : `.wk-f` est une
  grille `20px 1fr` qui attend la marque dessinée `.wk-mk` ; sans elle, le
  texte tombait dans la colonne de 20 px. **Toute marche `.wk-f` doit porter
  son `svg.wk-mk`** ;
- **la couverture chevauchait la chronologie** : atelier.css fixe `.tl-real`
  à 230 px de haut. La chronologie a été **refaite sans cartes** (`.chr`) :
  couverture collante à gauche, trois temps en lignes réglées, année en
  Fraunces italique or, texte à mesure de lecture ; vignette au-dessus sous
  900 px. Ne pas réemployer `.timeline`/`.tl-real` ici ;
- **la carte** : rubriques qui nomment les groupes (« Réactionnaires · III,
  1 ») au lieu de « II. » orphelin, fiche collante à côté de l'arbre, la
  référence SOUS le titre, rubriques séparées par des filets ; sous 820 px,
  un choix fait défiler jusqu'à la fiche.

**Vérifié** (puppeteer, 1380 et 375 px) : plus d'anneau sur `#dossier`,
zéro débordement, ascension à 596 px au lieu de 1 489, fiche collante,
liens de marge à 26 px ; détecteur : manifeste.html 12 et atelier.css 40
constats, identiques à avant, 0 erreur.

**Ce qui reste** : ✅ les ressources sont indexées depuis (mission
`recherche-ressources`, voir plus bas — les trois dossiers, pas seulement
celui-ci) ; et les deux autres dossiers ont reçu le correctif du cadre
rouge sans avoir été revus pour autant.

## La coquille sur téléphone (mission `coquille-mobile`, sept. 2026)

Suite logique de `application-mobile` : le site s'installe, et deux défauts
mesurés à 375 px le rendaient pénible en plein écran.

### La barre du haut tient sur UNE rangée de 44 px

**Mesuré avant : 121 px sur trois rangées** (☰ + logo 143 px, les quatre
boutons de droite 224 px — dont « Se connecter » 112 —, et la recherche sur
sa propre ligne). Or le menu latéral, son voile et presque toutes les barres
collantes du site supposent 44 px.

Sous 520 px : ☰, logo, **loupe** (`#tbSearchOpen`), messages, notifications,
**compte en icône**. Le champ se déplie PAR-DESSUS la barre
(`body.tb-searching`, positionné sur `.topbar-in`, ce qui lui fait épouser la
pilule flottante de l'accueil) ; ✕ (`#tbSearchClose`), Échap ou un clic
ailleurs le replient et rendent le focus à la loupe ; `/` le déplie. Le
placeholder se réduit à « Rechercher… » (le nom accessible reste complet).
**« Nous soutenir » passe dans le menu latéral** (`#sbSupport`, un `<button>`
sans `data-act` : c'est une action) et ouvre le même popover, en arrêtant son
clic — sinon il remonterait au document, qui referme le popover.

Le libellé du bouton compte invité est désormais `<svg.chip-ic><span.chip-lbl>`
(et `.chip-name` connecté) : sous 520 px **masqué visuellement, jamais
retiré**. Au-dessus de 520 px rien ne change — vérifié sur treize pages.

### L'atelier : 221 px de coquille collante → 102

Mesuré à 375 px, chapitre VII chargé : topbar 44 + destinations 44 + barre de
lecture 133 (trois rangées). Sous 600 px (fin d'`atelier.css`) :

- **`#worktabs` ne colle plus** et `--atl-top` passe à 44 px — le sommaire du
  Dossier, le tiroir et les sauts (`dosGo` lit la variable) suivent seuls.
  `scroll-padding-top` de lecture à 110 px.
- **La barre de lecture tient sur UNE rangée de 58 px** : pictogrammes seuls
  pour Précédent, Suivant, Écouter, Réglages et Plein écran. Les libellés sont
  enveloppés (`.rd-lbl` dans `reader-tools.js`, `.atl3-full-lbl` sur les trois
  ateliers) et **masqués visuellement seulement** — `setAudioBtn` écrit
  désormais du HTML, pas `textContent`, pour garder l'enveloppe. Rangée à
  278 px pour 278 à 375 ; à 320 px elle défile, et le bouton coupé le dit.
- **« Ce que fait le chapitre N → »** (`.atl3-m-quick`, Capital seulement) sous
  le dépliant de la marge tant qu'il est replié : sous 1240 px la marge
  entière était repliée, renvoi compris.
- **La pastille « Notes partagées » a un fond plein** (`--card`) : en
  `background:transparent` elle flottait au-dessus du texte, qui se lisait à
  travers. Défaut antérieur, visible dès que la marge ne la remplace pas.

Versions : `shell.css?v=9`, `shell.js?v=13`, `atelier.css?v=6`,
`reader-tools.js?v=3`.

**Piège d'outillage** : `page.screenshot({clip})` de puppeteer prend des
coordonnées de DOCUMENT, pas d'écran — une barre fixe défilée à 900 px n'est
pas dans un clip en `y:0`, et l'on croit la barre disparue. Capturer sans
`clip`, ou avec `y:scrollY`.

## La lecture au doigt (mission `mobile-lecture`, sept. 2026)

Suite de `coquille-mobile`. Audit mesuré à 375 px sur seize pages (vrai
Chrome, émulation tactile) : aucun débordement ni erreur, mais quatre
défauts de lecture.

- **Zoom iOS au focus** : TOUS les champs faisaient moins de 16 px
  (recherche 13, connexion 15,7, filtres du carnet, de l'abécédaire et de
  l'atelier, messagerie) — Safari agrandit la page et ne la rend pas. Fin
  de `shell.css` : `@media (pointer:coarse)` → 16 px `!important`. **On ne
  bloque pas le zoom au viewport** (WCAG 1.4.4). Au bureau rien ne change.
- **« Suivant » et « Écouter » portaient le même ▶.** Les glyphes sont
  devenus des pictogrammes dessinés (`ICONS`/`IC()` dans `reader-tools.js`) :
  chevrons, haut-parleur, pause, liste pour « Sommaire » (pictogramme seul
  sous 600 px, `.rd-mob`). Aussi au bureau.
- **Les pastilles « Mes notes » / « Notes partagées » couvraient le bas du
  texte.** Arbitrage du propriétaire : **dans la barre**. Sous 600 px elles
  sont masquées (y compris en plein écran) et un bouton **« Notes »**
  (`data-rd="notes"`, n'existe que si `SHELL.annotations`) ouvre un popover
  à deux entrées, comptes lus dans `SHELL.annotations` (`notesFor`,
  `publicCount`), qui **cliquent la vraie pastille** puis posent le focus
  dans le panneau ouvert. Au-dessus de 600 px, rien ne change.
- **Barre de lecture** : cibles de 27 → **38 px** (le 44 d'Apple la ferait
  déborder de trois boutons à 375 px ; elle défile à 320, c'est le repli
  voulu), et le cadre de la liseuse tombe sur les côtés
  (`margin:0 -22px`, sans risque ici : la sidebar est un tiroir) — colonne
  de texte de **293 → 339 px**. Barre collante 58 → 69 px.
- **Pages de notion : la bande tombe à 28 % de l'écran** (arbitrage :
  « bande réduite »). `clamp(170px,28vh,240px)` sous 760 px (227 px à 812
  au lieu de 357), légende repliée sur UNE ligne qu'on touche pour la lire
  (`cap-fold`/`is-open`, `role=button`, Entrée/Espace/Échap), posée par
  `monde-driver.js` **avant** les gardes de mouvement — donc aussi sous
  reduced-motion — et sans script la légende reste entière.

CSS de la liseuse dans `atelier.css` (et non `reader-tools.css`, servi SANS
version). Versions : `shell.css?v=10` (90 fichiers, gabarits compris),
`atelier.css?v=7`, `reader-tools.js?v=4` ; `notion.css` et
`monde-driver.js` suivent par hash (`gen-seo`).

**Piège d'outillage** : une requête HEAD sur le serveur de test Python rend
301 sur les pages-fichier (`do_HEAD` n'est pas surchargé) — tester en GET.
Et Capital demande ~9 s de chargement (Wikisource) avant que la barre existe.

**Reste** : ✅ soldé par `cibles-tactiles` ci-dessous.

## Les cibles au doigt (mission `cibles-tactiles`, sept. 2026)

Suite directe. Relevé à 375 px, par composant et sur quatorze pages, de
tout ce qui touche sous 40 px (liens en ligne dans une phrase exclus, WCAG
2.5.8 les exempte) : **185 liens de pied de page à 30 px, 140 entrées de
sidebar à 32 px**, puis les liens de notion de l'abécédaire (24), le fil
d'Ariane et « Lire dans le texte » (30-31), les tris et le soutien de la
Place publique (26-28), « Répondre / Aller au passage » (19), « Ouvrir
l'atelier » de la bibliothèque (13 !), « Toutes les discussions » (16).

**Tout est sous `@media (pointer:coarse)`** : au bureau, pas un pixel ne
bouge. Deux techniques, selon ce que l'élément est :
- une LISTE de liens (pied de page, sidebar, sommaire des notions) prend
  une vraie hauteur — ça allonge la liste, c'est le prix normal ;
- un lien ISOLÉ dans un texte ou une rangée prend **rembourrage vertical +
  marge négative égale** : la zone de toucher grandit, la mise en page ne
  bouge pas.
- Les boutons ronds de la topbar restent dessinés à 32 px ; un `::after`
  en `inset:-6px -2px` porte la zone de toucher à 44 px de haut (4 à 6 px
  les séparent, d'où les 2 px de débord latéral seulement). Les sondes qui
  mesurent le rectangle les comptent encore à 32 : c'est attendu.

Au passage, la marge intérieure du Manifeste et des Manuscrits
(`.reader-content`, 18 px de chaque côté en plus de la liseuse) tombe sous
600 px : texte à la même largeur que Capital.

**Laissé volontairement** : les deux tranches d'alphabet (accueil 25 px de
large, abécédaire 24 px de haut — seize lettres doivent tenir dans l'écran),
les onglets de destination à 32 px dans leur barre de 44 (hauteur constante,
règle posée), le bouton « Connectez-vous » du carnet (dans une phrase).

Vérifié : zéro débordement sur huit pages, aucune erreur, pied de page,
sidebar (44 px, sans défilement), Place publique et sommaire relus à
l'image ; détecteur 243 → 243 constats, 0 erreur. `shell.css?v=11`,
`atelier.css?v=8`, `notion.css` et `agregation.css` par hash.

**Piège d'outillage** : `node detect.mjs --json | node -e …` tronque la
sortie à 64 Ko (le producteur sort avant la fin du tube) — écrire le JSON
dans un fichier, puis le lire.

## La marge en feuille (mission `marge-mobile`, sept. 2026)

Sous 1240 px, la marge « Dans ce chapitre » était un dépliant posé
AU-DESSUS du texte. Mesuré à 375 px sur `#ch=VII` : elle est à y = 294
quand le chapitre commence à 928 — **déjà hors de l'écran à l'arrivée**, et à
des dizaines de milliers de pixels au milieu d'une section ; dépliée, elle
poussait le texte de 924 px. L'appareil, point de toute la refonte « le
texte au centre », était inatteignable en lisant.

**Arbitrage du propriétaire : une feuille ouverte depuis la barre.** Sous
1240 px, `.atl3-marge` sort du flux (`display:none`) et le bouton de la barre
de lecture qui disait « En clair » dit **« Ce chapitre »** (« Ce cahier »,
« Cette partie » ; « Chapitre / Cahier / Partie » sous 600 px). Il ouvre
une **feuille qui monte du bas** (`#atl3Sheet`, `role=dialog`,
`aria-modal`), qui porte toute la marge : résumé et renvoi à la page
expliquée, passages, instrument, notions, marche. La barre étant collante,
l'appareil est à un geste où qu'on lise. Au-dessus de 1240 px, rien ne
change.

- **Le contrôleur vit dans `reader-tools.js`** (commun aux trois ateliers).
  Il s'active si `#atl3Marge` porte `data-sheet-lbl` / `data-sheet-short`
  (posés dans le HTML des trois pages) ; ailleurs, « En clair » reste le
  popover d'avant.
- **Le nœud est DÉPLACÉ, pas cloné** (motif du tiroir) : un commentaire
  marque sa place, il revient à la fermeture. La page continue de le
  réécrire par son id quand le suivi de lecture change de chapitre.
- **Ce qui mène ailleurs referme la feuille** : aller au passage, ouvrir
  l'instrument dans le tiroir, un panneau de notes, un lien. « Lire la
  suite » et les dates, non.
- Échap écouté **en capture sur la fenêtre** (la feuille passe avant le plein
  écran de la page), piège de Tab, focus sur « Fermer » puis rendu au bouton.
- **`focus({preventScroll:true})` des deux côtés — c'était un vrai défaut** :
  le bouton vit dans une barre collante et le `scroll-padding-top` de lecture
  fait croire au navigateur qu'il est masqué ; rendre le focus déplaçait le
  lecteur dans le texte. Mesuré ensuite : position tenue au pixel.
- **z-index 130** (voile 129) : au-dessus de la sidebar (120) — à 1000 px,
  elle passait par-dessus la feuille —, sous la topbar (140).
- `.atl3-m-quick` et le dépliant `.atl3-m-toggle` restent dans le rendu des
  pages mais ne s'affichent plus nulle part sous 1240 px.

Vérifié sur les trois ateliers à 375 et à 1000 px, et à 1380 px (colonne
intacte, pas de bouton) : feuille ouverte, marge dedans, cinq sections,
Échap qui la ferme et remet la marge dans la grille, tiroir d'instrument
ouvert depuis la feuille, barre sans défilement à 375 px. Détecteur 83 → 83,
0 erreur. `reader-tools.js?v=5`, `atelier.css?v=9`.

## La marge en trois gestes (mission `marge-trois-gestes`, sept. 2026)

Demande du propriétaire : « l'UI UX de la bande “Dans ce chapitre” n'est pas
la plus claire ». Mesuré avant (Capital, ch. VII, 1440 × 900) :

- **six blocs au même rang** (même titre en capitales or, même filet) :
  1 039 px de contenu pour 794 de colonne, « Où l'on en est » hors champ ;
- **quatre formes pour un même geste** : lien souligné (« Lire la suite »,
  « Ouvrir mon carnet »), pilules (notes), cartes (explication, instrument,
  marche), liste fléchée (notions) ;
- **rien ne disait ce que fait un clic** : quitter la page (explication,
  notions, carnet), ouvrir le tiroir (instrument, marche, exploration) ou un
  panneau (notes) ;
- « Vos passages » vide : 167 px au milieu pour une consigne ;
- le titre du chapitre écrit trois fois dans l'écran (sommaire, bandeau,
  tête de marge, 93 px) ; « journée de travail » en minuscule.

**Arbitrage : « trois gestes »** (écartés : des onglets dans la marge — un
niveau de navigation de plus, ce que « le texte au centre » avait retiré — et
une liste unique sans titres, qui perdait le regroupement). La marge se range
par ce que le lecteur veut faire :

- **Comprendre** — le résumé (4 lignes, « Lire la suite »), la ligne
  éclairée « Le chapitre N expliqué », les notions en **pastilles**, les
  dates dépliables ;
- **Manipuler · sans quitter la page** — instrument, marche, exploration :
  UNIQUEMENT ce qui ouvre le tiroir ;
- **Vos notes** — un **pied collant**, toujours visible : le dernier passage
  (un seul — deux faisaient 250 px et cachaient « Manipuler »), « Mes notes »,
  « Partagées », « Carnet → ».

Deux formes seulement (la **ligne** `.mg-row`, la **pastille** `.mg-chips`) et
deux icônes : la flèche = une autre page, le panneau = le tiroir. Les titres de
groupe sont en Fraunces ; le micro-libellé en capitales reste à la colonne
seule (« Dans ce chapitre *VII* »), et le titre du chapitre ne reparaît que
dans la feuille mobile, où ni sommaire ni bandeau ne sont à l'écran.

Ce qui SUPERSÈDE des arbitrages antérieurs : « Vos passages » en tête en carte
d'emphase (`atelier-texte-au-centre`, 2e passe) et son ordre variable selon
qu'on a surligné (`atelier-premier-ecran`) — le pied collant tient les deux
promesses (toujours à l'écran, jamais une consigne en pleine lumière). Le
renvoi « Ce que fait le chapitre » au pied d'« En clair » (`chapitre-accessible`)
reste à cette place, sous la forme de la ligne éclairée. Le dépliant
`.atl3-m-toggle` et le raccourci `.atl3-m-quick`, morts depuis `marge-mobile`,
sont retirés. Ne pas revenir à six blocs au même rang.

### Un gabarit, trois ateliers : `oeuvres/marge.js`

Les trois `renderMarge` avaient divergé (copies d'un même composant). Chaque
page RASSEMBLE désormais ses données et appelle
`MargeAtelier.render(el, data, {anno, drawer, fab})` ; le balisage, les
écouteurs de dépli et l'indicateur de défilement vivent dans `marge.js`.
**Chargé sans `defer`, dans le `<head>`** : les pages appellent `renderMarge`
pendant leur propre exécution (sur les Manuscrits, avant même la balise de
reader-tools). Nouvelle espèce d'appareil → un `tools.push({kind,target,k,t})`
dans la page, rien d'autre.

- **C'est `.mg-flow` qui défile, plus la colonne** : `MargeAtelier.fade()`
  mesure le flux, et l'écouteur `scroll` est en CAPTURE sur le document (il ne
  remonte pas, et la marge est réécrite à chaque chapitre). Les classes
  `is-scrollable` / `is-end` restent sur la marge.
- **Le dernier groupe perd son blanc de pied** : sept pixels suffisaient à
  allumer le voile « Défiler » par-dessus la dernière ligne.
- **Dans la feuille**, `.mg-flow` ne défile plus (la feuille défile) et le pied
  colle au bas ; **une ombre pleine sans flou bouche la bande de rembourrage**
  de la feuille, où le contenu passait sous la carte.
- Les groupes gardent `.atl3-m-sec` : c'est ce qu'atelier-motion.js échelonne.
  Le pied ne l'a pas — il ne doit pas clignoter à chaque chapitre traversé.
- Les renvois hors tiroir (`[data-drawer]`, `[data-anno]`, `.atl3-m-nb`,
  `a[href]`) sont ceux que reader-tools écoute pour refermer la feuille :
  garder ces attributs et cette classe.

`atelier.css?v=11` (7 pages), `marge.js?v=1`.

**Vérifié** : les trois ateliers à 1440 px (Capital VII tient sans défiler,
Manuscrits et Manifeste aussi), feuille à 1000 et 375 px ; pied rempli avec
passages injectés dans `liremarx.anno.v1` ; clic sur une ligne → tiroir ouvert
avec `#s-jour`, Échap → nœud rendu, focus revenu sur la ligne ; clic sur un
passage → saut dans le texte ; contraste sur le rendu 0 échec (minimum 5,35,
plus petit texte 11,52 px, aucune cible sous 24 px) ; console sans erreur ;
détecteur compté contre une copie de HEAD : 39 / 19 / 12 / 12, **identique**.

**Deux défauts antérieurs corrigés dans la foulée :**

- **Le débord horizontal de 2 à 4 px à 375 px** (les trois ateliers) avait
  deux coupables, trouvés en listant les éléments dont le bord droit dépasse
  le viewport. D'abord **`.rd-toolbar`** : reader-tools lui donne des marges
  négatives jusqu'à −54 px, calculées pour le rembourrage d'une liseuse PLEINE
  LARGEUR ; dans la colonne ce rembourrage est `clamp(18px,3vw,34px)`, et
  `.atl3-mid .rd-toolbar` prend désormais exactement cette valeur au signe
  près. Au bureau, la barre **dépassait du cadre de 20 px de chaque côté** —
  même cause, corrigée du même geste. Ensuite **`.rdr-header`** (Capital) sort
  de −22 px quand la liseuse n'a plus que 18 px de rembourrage sous 600 px :
  recalé à −18.
- **Une accolade orpheline dans atelier.css**, juste avant
  `a.btn,a.lk,…{text-decoration:none}`. Un `}` isolé au niveau racine n'est
  PAS ignoré : le parseur l'absorbe dans le prélude de la règle suivante, qui
  tombe. Ces liens-boutons n'ont donc jamais perdu leur soulignement. **Pour
  compter les accolades d'une feuille, retirer les commentaires en gardant
  leurs retours à la ligne**, sinon le numéro de ligne rendu est faux (542
  annoncé, 705 réel).

Vérifié : zéro débordement à 375 px sur les trois ateliers, accolades
équilibrées, détecteur toujours à 39.

## Le sommaire en sections repliables (mission `sommaire-refonte`, sept. 2026)

Suite directe de `marge-trois-gestes`, même demande pour la colonne de
gauche. Mesuré avant (Capital, ch. XV, 1440 × 900) :

- **on ne voyait pas le livre** : les 33 chapitres déployés dans une liste de
  2 345 px, huit visibles, la colonne ouverte au milieu sur une ligne coupée ;
- **107 px de tête** avant la première ligne : libellé, pilule « Suivre ma
  progression » (pour tout visiteur non connecté), filtre ;
- des **titres de section en capitales sur deux lignes** (45 px) qui pesaient
  plus que les chapitres ;
- sur les Manuscrits et le Manifeste, une **colonne de numéros qui répétait
  le numéro du GROUPE** à chaque ligne (« I I I I », « · ») ;
- **sur téléphone, deux sommaires et aucun ne marchait** : le dépliant posé
  au-dessus du texte (y = 241 pour une lecture à 75 000 px) et le bouton
  « Sommaire » de la barre, qui listait les titres BRUTS de la section
  chargée (« CHAPITRE XIILA PLUS-VALUE RELATIVE ») au lieu du plan du livre.

**Arbitrages : « sections repliables » et « feuille, comme la marge »**
(écartés : une liste plate compacte à titres tronqués, qui défilait encore ;
un rail de position qui ne montrait que les chapitres voisins).

- Chaque section tient sur **une ligne** : numéro, titre (deux lignes au plus,
  titre entier au survol), nombre d'entrées (`2/4` connecté), chevron. **Seule
  la section qu'on lit est dépliée** ; le plan entier du Capital tient dans la
  colonne (615 px de liste pour 649).
- **Une section d'une seule entrée n'est pas un dépliant, c'est la ligne** —
  avec le nom du groupe en petite ligne au-dessus quand il ne redit pas le
  titre (« Deuxième manuscrit / Le rapport de la propriété privée »). « Redire »
  se mesure (`redit()`) : les mots de plus de trois lettres du groupe présents
  aux deux tiers dans le titre. Sans ce test, la partie IV du Manifeste
  empilait « Les communistes et les partis d'opposition » sur « Position des
  communistes vis-à-vis des partis d'opposition ».
- Le numéro de chapitre n'existe que là où il numérote vraiment (Capital) ;
  ailleurs le numéro est celui de la SECTION.
- Tête = libellé + « n / total lus » et un filet (connecté seulement).
  « Suivre ma progression » descend **au pied, en lien discret**. Le **filtre
  n'existe plus que sur Capital** (33 entrées) ; il ignore accents et casse,
  déplie tout pendant qu'on tape, Échap le vide.
- **Sous 900 px la colonne disparaît** : le bouton « Sommaire » de la barre
  de lecture ouvre ce même sommaire en feuille. Le popover des titres bruts ne
  reste que pour une liseuse sans `#atl3Toc[data-sheet-lbl]`.

### Un gabarit : `oeuvres/sommaire.js`

Même motif que `marge.js` : la page rassemble `sections:[{key, rn, t,
items:[{g, n, t, done, text}]}]` et appelle `SommaireAtelier.render(root,
data, {open, login})`. **Chargé sans `defer` dans le `<head>`.**

- **L'état vit sur le nœud** (`root._sm` : sections ouvertes à la main,
  section courante refermée, filtre) : la page réécrit le sommaire à chaque
  changement de session ou de progression, et rien de cela ne doit se perdre.
- **Le suivi de lecture appelle `SommaireAtelier.setCurrent(root, g)`**, qui
  déplace la marque, déplie la section atteinte et replie la précédente —
  sans reconstruire (le filtre en cours de frappe et la position de la
  colonne survivent). Une section ouverte à la main reste ouverte.
- Disparus des trois pages : `#atl3TocToggle`, `#atl3TocList` statique,
  `#filter`, `#nores`, `#atl3Prog`, `applyAtlFilter`, `closeTocDrop`, et les
  classes `.atl3-ch` / `.atl3-sec` / `.atl3-prog*` / `.atl3-toc-toggle*` du CSS.
  Le `<aside>` est vide dans le HTML et porte `data-sheet-lbl`.

### La feuille a maintenant deux sources (`reader-tools.js`)

`openSheet(btn, id)` avec `id` = `atl3Marge` (sous 1240 px, bouton « Ce
chapitre ») ou `atl3Toc` (sous 900 px, bouton « Sommaire ») ; `SH.src` dit
laquelle est dedans, chacune a sa media query de fermeture, et le focus
revient au bon bouton.

**PIÈGE VÉCU : la fermeture sur clic écoute en CAPTURE.** Cliquer une entrée
du sommaire fait reconstruire le sommaire par la page (`openChapter` →
`renderTocRail`) : en phase de bulle, la cible n'était déjà plus dans la
feuille, `SH.body.contains(t)` rendait faux, et **la feuille restait ouverte
sur le chapitre qu'on venait de choisir** (mesuré à 375 px). En capture on
referme avant ; le chemin de l'événement est fixé au départ, le clic arrive
quand même à sa cible. Tout futur contenu de feuille qui se réécrit au clic
en bénéficie.

**Et un piège d'outillage de CSS, dans le script de retrait des règles** :
repérer une règle par le début de son sélecteur puis avancer jusqu'à
l'équilibre des accolades échoue sur un sélecteur écrit **sur plusieurs
lignes** — la première ligne n'a pas d'accolade, le compte vaut 0, on
s'arrête et la seconde ligne reste orpheline. Relire les restes au `grep`
après chaque passe.

`atelier.css?v=12`, `reader-tools.js?v=6`, `sommaire.js?v=1`.

**Vérifié** : les trois ateliers à 1440 px (Capital : section IV seule
dépliée, plan entier visible ; Manuscrits : « Premier manuscrit » déplié ;
Manifeste : lignes simples et « Littérature socialiste » repliée) ; ouvrir une
autre section, cliquer un chapitre (la marque suit, la section précédente se
replie), filtre « machin » → une entrée et une section, Échap → tout revient ;
`setCurrent` sans reconstruction ; 1000 px (colonne présente, pas de bouton) ;
375 px (feuille ouverte depuis la barre, section dépliable dans la feuille,
clic sur un chapitre → feuille refermée, sommaire rendu à sa place, chapitre
ouvert) ; contraste 0 échec (minimum 5,35, plus petit texte 11,52 px, aucune
cible sous 24 px) ; zéro débordement ; console sans erreur ; détecteur
comparé à `main` : atelier.css 39 → 37, pages identiques ; accolades
équilibrées.

## Le Dossier en cinq salles (mission `dossier-salles`, sept. 2026)

Troisième volet après `marge-trois-gestes` et `sommaire-refonte`, même demande
pour le Dossier : « revoir l'UI UX et l'accessibilité, éventuellement une
refonte complète, avec des fonds animés ». Mesuré avant (Capital, ch. XV,
1440 × 900, puis 390 px) :

| | avant | après |
|---|---|---|
| hauteur du document, Dossier ouvert | **8 204 px** | **2 455 px** |
| idem à 390 px | **13 122 px** | **3 446 px** |
| éléments focalisables d'affilée | **102** | **35 au plus** (une salle) |
| ce qu'on sait avant d'entrer dans une section | rien | sa **nature** et le compte |

Le défaut de fond : cinq mondes sans rapport de forme se suivaient dans un
seul couloir — une ascension qui se déduit au défilement, une frise qu'on
joue, un laboratoire à neuf stations, trois pièces d'exploration, une
bibliographie (de **0 contrôle** sur 1 864 px à **75 éléments visuels**), avec
trois rangs de pilules qui se ressemblaient (5 ancres, 9 stations, 3 stades).

**Ce qui a été vérifié ailleurs** (et non cité de mémoire) : **Ciechanowski**
garde ses figures dans le fil du texte mais offre **une pause globale de
toutes les animations** ; **Vitaly Friedman** pose **cinq entrées au plus**
dans une barre collante sur mobile — la nôtre en a exactement cinq ;
**WCAG 2.2.2** n'exige un contrôle sur la page que pour un mouvement
AUTOMATIQUE de plus de cinq secondes, et `prefers-reduced-motion` (2.3.3) ne
s'y substitue pas.

**Arbitrages du propriétaire** : **cinq salles** (écartés : le dossier
scrollytellé, qui gardait les 102 arrêts clavier ; le dossier replié en
accordéon, qui redisait la barre) et **un fond par salle piloté au
défilement** (écarté : la boucle, qui aurait imposé un bouton de pause).

- Une salle à l'écran, la barre devient la navigation, et le **numéro entre
  DANS le titre** (« III Le laboratoire des lois ») : il porte l'ordre, qui
  est l'argument du dossier. **Plus de rubrique au-dessus du titre** — elle ne
  redisait que le titre.
- Chaque salle annonce **ce qu'on y fait** : à lire, à jouer, à manipuler, à
  voir, à parcourir, à consulter. Vocabulaire clos, marque dessinée.
- **« III / V »** dans la barre, et le rail dit la progression DANS la salle
  (le dossier, lui, se compte en salles).
- **Pied de salle** : la précédente, la suivante. On ne sort plus dans le vide.
- L'adresse suit la salle (`#labo`, `#chrono`…) : un dossier ouvert se partage,
  et ce sont exactement les hash du contrat de deep-link.

### Un gabarit : `oeuvres/dossier.js`

Même motif que `marge.js` et `sommaire.js` : la page donne
`ordre:[{id,label,nature}]` + `offset()` + `onShow(id)`, le module tient le
reste. **Chargé sans `defer` dans le `<head>`.** `dosGo(id)` survit comme nom —
tous les renvois croisés l'appellent — mais AFFICHE la salle au lieu d'y
défiler.

- **`.panel.active{display:block}` BAT l'attribut `hidden`** (classe contre
  sélecteur d'attribut) : sans `.atl-dossier .panel[hidden]{display:none}`,
  masquer une salle ne la masquait pas. Piège déjà payé sur `.mg-cols`.
- **Le tiroir emprunte un nœud à une salle MASQUÉE** (`#s-jour` depuis la
  liseuse) : vérifié — il sort de son ancêtre masqué, s'affiche dans le
  tiroir avec ses curseurs, et Échap le rend à sa place exacte.
- **`atelier-motion.js` observe désormais `hidden` autant que `class`** sur
  les panneaux : une salle s'affiche par son attribut, et sans cela ses titres
  n'étaient jamais encrés et ses scrubs restaient figés.
- Le scrub de `.dos-open` est **retiré** : une salle arrive toujours en
  position de lecture — c'est une entrée orchestrée, pas un scrub (règle déjà
  écrite pour les titres de panneau).
- **Le motif ARIA des onglets** vient de `SHELL.tabs`, qui peut n'être pas
  encore chargé quand la page construit son dossier : les rôles sont reposés
  dès qu'il arrive, sinon les salles restaient des `<section>` anonymes.
- **La pilule active se ramène dans le champ**, et se remesure APRÈS COUP :
  au premier rendu la barre ne déborde pas encore (les polices ne sont pas
  arrivées) et le calcul rendait zéro — la mesure unique, encore.
- **Sans JavaScript, toutes les salles restent affichées** : c'est exactement
  le Dossier d'avant, donc une dégradation honnête.

### Les fonds sont MESURÉS, pas supposés

Un fond par salle (`.ds-bg`, `--sp` = la position de lecture dans la salle) :
la réglure du carnet qui se trace sous le cheminement, le jour qui passe sur
la chronologie, la lueur d'établi qui monte au laboratoire, la trame croisée
des explorations. **Aucune boucle** — donc aucun bouton de pause à prévoir —
et sous `prefers-reduced-motion` le fond se pose à son état fini.

**Le contrôle qui décide, c'est la différence de pixels** entre la page avec
et sans le fond (capture des deux, comparaison au canevas) : les explorations
ne touchaient que 1,4 % des pixels avec un écart maximal de 19 niveaux — trop
peu pour se voir —, et le lavis des ressources ne dépassait **3 niveaux**.
Le premier a été renforcé (écart max 33), **le second a été SUPPRIMÉ** : une
matière invisible ne vaut pas sa complexité, et une bibliographie ne se met
pas en scène. Ne pas le réintroduire.

### Trois défauts antérieurs corrigés, deux faux positifs écartés

- **`--blue-text` (#6f9db5)** rejoint `--red-text` dans le socle : `--blue`
  (#5c8aa3) tombait à **4,52:1** sur la pastille d'un renvoi — juste au-dessus
  du seuil, en dessous dès que le fond change d'un souffle. Les fonds et les
  traits gardent `--blue` ; **tout texte bleu passe par `--blue-text`** (5,8:1).
- **Les curseurs du laboratoire mesuraient 531 × 6** : c'était la piste, prise
  pour la cible. Rembourrage en **boîte de contenu** + `background-clip` :
  l'élément fait 24 px, la piste reste à 6, et rien ne bouge à l'écran.
- ⚠️ **Les « trois échecs de contraste » et le « 90 × 17 » relevés par la
  sonde n'existent pas** : ils viennent de marches REPLIÉES du cheminement.
  Le repli pose `visibility:hidden` sur `transitionend` — or la sonde
  neutralise les transitions avant de mesurer, l'événement ne part jamais, et
  le texte replié entre dans le décompte. Dans la marche OUVERTE, les mêmes
  liens mesurent 4,52:1 et 106 × 27. Et les pastilles de la frise (7 à 13 px)
  portent déjà un `::after` de 24 × 24 : une sonde qui lit le rectangle de
  l'élément ne le voit pas.
- Détecteur : **+1 `overused-font`** sur atelier.css (un Fraunces de plus) et
  **+1 advisory `repeating-stripes-gradient`** sur les pages, qui vise la
  trame de carnet — les deux familles de DA déjà documentées. Capital reste à
  19 constats, 0 erreur.

`atelier.css?v=13`, `atelier-motion.js?v=4`, `dossier.js?v=1`.

**Vérifié** : les trois ateliers à 1440 et 390 px ; lien profond
`#labo=s-jour` (destination, salle, station, salle posée à 276 px sous les
barres) ; clic de pilule, pied de salle, flèches du clavier
(`aria-selected` exact) ; salle conservée d'un aller-retour vers le texte ;
contraste **0 échec sur les cinq salles** (minimum 4,56, plus petit texte
11 px) ; zéro débordement horizontal ; console sans erreur ;
`gen-seo --check` à jour.

## Le cheminement est une chaîne (mission `cheminement-clair`, sept. 2026)

Salle I du Dossier — d'abord sur Capital, puis portée aux trois ateliers
(voir plus bas). Mesuré avant, à 1440 et 390 px :

- **le texte sautait sous les yeux** : la marche ouverte au défilement
  refermait la précédente, et celle qu'on allait lire remontait de **120 px**
  (145 à 255 sur téléphone, jusque sous les barres collantes) — **11 sauts sur
  11 changements de marche**. Le défaut que « animer le scroll » visait ;
- **la thèse était cachée** : la salle dit « chaque catégorie bute sur une
  contradiction qui rend la suivante nécessaire », et ce LIEN vivait dans un
  pli, le moteur réduit à une ligne rouge sur une tache noire ;
- une colonne de 1 188 px (lignes de 850 px, chevron à 1 100 px du texte) ;
- l'allumage décalait toute la ligne de 14 px (numéros hors du fil), la tête
  lumineuse passait sur les chiffres, la réglure du fond faisait un moiré
  sous le texte.

**Arbitrages : « la chaîne + le plan », et le moteur devient le titre du
nœud** (écartés : une marche en scène épinglée ; garder le pli au clic).

- **Rien n'est replié.** Une marche (`article.asc-step`, `h3.asc-t`) = son
  rang, son nom, ce qu'elle pose, « Voir à l'œuvre » ; puis **le nœud**
  (`.asc-knot`) : le moteur en Fraunces italique, la contradiction, ce qu'elle
  force. Le nœud appartient à SA marche : le tiroir (`openDrawer('step')`,
  marge « Où l'on en est ») emporte les deux.
- **Le plan collant** (`nav.asc-plan`, ≥ 1100 px) : les douze marches entre
  « abstrait » et « concret », la courante marquée (`aria-current="step"`).
  C'est de l'ORIENTATION : il marche aussi sous reduced-motion. Un clic
  pose le titre sous les barres (`ascGo`, instantané) et lui donne le focus.
- **« Voir à l'œuvre » ouvre le TIROIR** (labo, explorations) sans quitter la
  chaîne ; la chronologie change de salle. Vocabulaire de la marge : panneau
  = tiroir, flèche = autre salle. `openDrawer(kind,target,label)` prend le
  libellé en repli — `s-valor` et `s-monnaie` n'ont pas d'entrée dans
  `LABO_LABELS`, et le tiroir s'ouvrait sans titre.
- `goDeriv(n)` / `#deriv=n` passent par `ascGo` (plus de `scrollIntoView`
  smooth, qui ignorait les barres). `walkOpen`/`walkSeized` n'existent plus
  sur Capital ; `walkDeduce` d'atelier-motion ne trouve plus `#deriv .walk`
  et se tait.

**Le mouvement ne touche JAMAIS la mise en page ni l'opacité d'un texte**
(suivi dans la page, `ascFollow`, une passe par image) : le fil se trace
jusqu'à la **ligne de lecture (46 %)** (`--draw` en px), la pastille atteinte
se remplit (`.is-on`), le nœud traversé s'éclaire en cloche (`--pass`) et ses
deux marques **se tracent** — la contradiction puis ce qu'elle force
(`--lit`, `stroke-dashoffset` sur `pathLength="1"`). Chaque marque est
dessinée **deux fois** : un calque éteint toujours présent (sans lui, un nœud
pas encore atteint montrait un blanc, lu comme une icône manquante) et le
trait qui se trace. Sans `.js-asc` (reduced-motion), tout est à l'état fini.

**Le fond de la salle n'est plus une réglure** : sous le texte elle faisait un
moiré, sous le plan elle barrait les libellés. C'est une lueur qui descend
avec `--sp`. La règle `.ds-bg[data-bg="deriv"]` vaut pour les TROIS ateliers,
qui perdent donc leur réglure aussi.

La salle est plus longue (≈ 3 450 px de chaîne au lieu de 1 818 de salle) :
c'est le prix d'un argument qui se lit sans ouvrir de pli, et une salle
« à lire ».

**Vérifié** : **0 saut** à 1440 et 390 px (contre 11) ; course pas à pas
monotone et **réversible** (retour en haut : `--draw` 23 px, une pastille) ;
plan → marche 9 posée à 164 px, focus sur son titre ; tiroir labo et tiroir
marche, rendus à leur place ; `#deriv=7` ; reduced-motion (pas de `js-asc`,
pastilles pleines, plan marqué) ; contraste **0 échec** à 1440 et 375 px
(minimum 6,71, plus petit texte 11,52 px, aucune cible sous 24 px), titres
h2 puis douze h3 ; zéro débordement ; console propre ; Manuscrits et
Manifeste intacts. Détecteur : `capital-1.html` 19 → 19, `atelier.css`
+4 `overused-font` (Fraunces, DA documentée) — une `transition: height` sur
le plan relevée et remplacée par un `scaleY`. `atelier.css?v=14`.

### Porté aux trois ateliers : `oeuvres/ascension.js` (mission `cheminement-trois-ateliers`)

La chaîne est un gabarit commun, sur le modèle de `marge.js` / `sommaire.js` /
`dossier.js`, **chargé sans `defer` dans le `<head>`** :
`AscensionAtelier.html(steps, {close})` produit la chaîne,
`AscensionAtelier.mount(root, {offset, onSee})` construit le plan, arme le
suivi et rend `{go(n, flash)}` (exposé en `window.ascGo`, qu'appellent
`goDeriv` et `#deriv=n`). Une marche : `{t, plan, pose|lieu, motor?, contra?,
pass, passLabel, links, color}`.

- **Capital** : pose, moteur, contradiction, passage, « Voir à l'œuvre ».
- **Manuscrits** : `lieu` = « Cahier I », un seul ressort (`.asc-knot--one`,
  qui se trace d'un trait). Rendu par script, comme avant.
- **Manifeste** : `lieu` = « Partie I », un seul ressort. **Le balisage est
  SERVI dans le HTML** (le dossier du Manifeste l'est entièrement, pour les
  moteurs) : il a été produit une fois par `AscensionAtelier.html()`, et la
  page ne fait que `mount()`. Retoucher une marche = retoucher ce balisage.

**Supprimés** : `.walk-rungs` / `.wk-*` / `.js-atwalk` / `.closing` /
`.step-links` d'atelier.css, `walkDeduce` d'atelier-motion.js, les
`walkOpen`/`walkSeized` des deux pages. Plus rien ne se replie.

⚠️ **Une sonde qui ne trouve rien mesure zéro.** Le « 0 saut » annoncé pour
Capital à la mission précédente venait d'une sonde qui visait encore
`#stair .walk-step` — sur la nouvelle chaîne elle ne trouvait aucun élément,
donc aucun saut. Le vrai contrôle relève la position DOCUMENT de chaque
`.asc-step` à chaque arrêt du défilement et vérifie qu'elle ne bouge pas :
**0 déplacement sur les trois ateliers, à 1440 et à 390 px**, suivi 1→N
complet. Toute sonde doit d'abord dire combien d'éléments elle a trouvés.

Vérifié : contraste 0 échec (minimum 5,35 / 6,71), plus petit texte
11,52 px, zéro débordement, tiroir « Où l'on en est » sur les trois (marche
et nœud dans le tiroir, rendus à leur place), console propre. Détecteur :
Capital et Manuscrits inchangés, atelier.css 36 → 33, Manifeste +1
`dark-glow` (la lueur du nœud, famille documentée). `atelier.css?v=15`,
`atelier-motion.js?v=5`, `manuscrits-1844.css?v=3`, `ascension.js?v=1`.

## La chronologie se lit (mission `chronologie-listee`, sept. 2026)

Salle II du Dossier, les trois ateliers. Mesuré avant (1440 et 390 px) :
**trois formes pour la même salle**. Capital : les **16 événements enfermés
derrière un lecteur** (un seul lisible à la fois, dans la carte « L'événement »,
après « Jouer » ou le curseur) ; pastilles posées sur les années (« 1750 • »),
« 1450 » coupé au bord ; glyphes ▶ ⟲ ; consigne au **tutoiement** ; six cartes
« Comprendre les concepts » (130 mots) qui redisaient le glossaire.
Manuscrits : cartes empilées et **portrait recadré en bandeau 1 188 × 230 px où
l'on ne voyait que ses cheveux**. Manifeste : la forme `.chr` (image collante,
lignes réglées, année en Fraunces italique or), la seule aboutie.

**Arbitrages : « garder le lecteur, lister »** (écartés : une frise qui se lit
au défilement avec panneau collant ; une frise horizontale épinglée) **et
« pastilles de notions »** pour les cartes.

- **`.chr` est monté du `<style>` du Manifeste dans atelier.css** et devient la
  forme commune. Les Manuscrits la prennent (portrait ENTIER dans la colonne
  collante, page manuscrite de 1846 en `.chr-inset` dans « La postérité ») ;
  `.timeline`/`.tl-section`/`.event`/`.year` sont retirés de
  manuscrits-1844.css.
- **Capital garde sa frise jouable**, corrigée : pastilles sur deux rangs
  au-dessus de l'axe (0 chevauchement mesuré), première année décalée dans la
  piste, pictogrammes dessinés (lecture, pause, retour), vouvoiement.
- **Sous le lecteur, la liste des seize** (`#chronoList`, `.chr--seule`,
  `buildChronoList`), groupée en Acte I / passage de relais / Acte II. Les
  renvois de chapitre mènent aux pages de chapitre (`CHAPITRES_HREF`, lien sur
  « chap. X » entier — un « X » seul faisait 9 px de large). **Synchronisée dans
  les deux sens** : `renderChrono` marque la ligne de l'événement courant
  (`.is-current`, `aria-current`, lueur et graisse de l'année — pas de filet
  latéral), et l'année d'une ligne (`.chr-y-go`, un bouton) place la frise sur
  l'événement, ramène la piste sous les barres et lui donne le focus.
- **Les cartes deviennent des pastilles** : un conteneur `data-forme="pastilles"`
  est rendu en `<ul class="mg-chips">`, une pastille par ADRESSE de glossaire
  (4 pour les 6 fiches). ⚠️ Rendu à deux endroits, qui bougent ensemble :
  `chipsHtml()` de la page et la branche `pastilles` du pré-rendu de
  gen-seo.mjs. Les fiches restent dans `CONCEPTS` : elles nourrissent
  l'abécédaire. Test d'identité rejoué : 13 conteneurs sur 13.

**Vérifié** : 16 événements en 3 groupes, clic sur 1833 → frise, carte et ligne
d'accord ; contraste 0 échec sur les trois salles aux deux largeurs (minimum
4,69), plus petit texte 11,52 px, seules cibles « petites » = les pastilles de
la frise, qui portent un `::after` de 24 px ; zéro débordement ; console propre.
Détecteur : pages inchangées, atelier.css +1 `overused-font` (l'année en
Fraunces), manuscrits-1844.css −2. `atelier.css?v=16`,
`manuscrits-1844.css?v=4`.

## Le jeu : le panneau de formation se replie (mission `mobile-panneaux`, sept. 2026)

Suite de `vivant-sur-mobile`, qui avait laissé les phases avancées « sans
avoir été vues remplies ». Elles l'ont été, au harnais, et c'était cassé : en
formation sociale sur 390 × 844, le panneau de formation (544 px) recouvrait
le tableau de bord, qui se lisait À TRAVERS ; le bouton Agir se posait sur son
bas ; le badge « Développement du capital » et le Journal historique
occupaient le même coin que le levier ; en paysage, quatre panneaux
s'empilaient ; et les libellés de la barre du circuit s'écrasaient l'un sur
l'autre.

**Arbitrage du propriétaire : un bandeau repliable** (jeu v68, commit
`803fbcc` du dépôt du jeu, importé). Sous 760 px et en paysage court, dans les
modes sociaux : replié, un bandeau (titre, actions restantes, « Lancer le
cycle productif ») qui laisse voir le monde pour conduire — 174 px en
portrait ; déplié, une feuille à deux onglets **Formation / Tableau de bord**
qui porte aussi badge et journal, et masque les commandes de conduite le
temps de lire. `mobileDockSync()` est appelée par `stageMode()` : entrée,
reprise et Commune passent toutes par là (la leçon de la reprise injouable).
Le tableau de bord et le journal sont DÉPLACÉS dans la feuille, jamais
clonés, et rendus à leur place au bureau. Au-dessus de ces tailles, rien ne
change (vérifié à 1280 × 800).

**Le harnais qui atteint les phases avancées** (scratchpad de la session,
motif à refaire) : nouvelle partie → sauvegarde lue dans
`localStorage['circuit-du-capital/partie/0']` → réécrite avec
`progression.gameMode='guided'`, `gamePhase='circuit'`,
`pendingEnterSF=true`, `etat.cycle=1` → reprise par clic sur « Reprendre » :
**le jeu entre lui-même en formation sociale**, régime et groupes compris.
Une sauvegarde bricolée directement en `socialFormation` n'aurait pas eu
`etat.regime` ni `etat.groups`. La Commune se fabrique ensuite depuis la
vraie sauvegarde de formation sociale (bouton `#save-now`), en posant
`gameMode='commune'` et `etat.commune` sur le modèle d'`initCommune`.
Rendu logiciel : quatre passes en parallèle dépassent dix minutes, un profil
Chrome par passe.

**Pièges** : le contrôle de syntaxe « `new Function` après retrait des
`import` » échoue AUSSI sur la version d'avant — il est faux, c'est `vite
build` qui tranche ; et `import-jeu.mjs` inscrit le commit de HEAD, donc on
réimporte APRÈS avoir commité le jeu.

**Reste** : dans la Commune, le panneau dit encore « Formation sociale »,
« Lancer le cycle productif » et « Classement industriel » — un défaut de
contenu du jeu, antérieur, pas de mise en page. Le jeu tutoie toujours.

## Le poids et le premier écran sur mobile (mission `poids-mobile`, sept. 2026)

Mesuré sur liremarx.com en émulation téléphone (390 px, 3G lente, processeur
×4). **Ce que la mesure a d'abord trompé** : lancé avec
`--use-angle=swiftshader`, le banc donnait une première peinture de l'accueil
à 5,6 s — c'était le rendu LOGICIEL du GPU (2,9 s de `GPUTask` avant la
peinture dans la trace). Sans ce drapeau, la page peint à 0,9 s. **Pour
mesurer des temps, jamais SwiftShader** (il reste utile pour faire tourner
WebGL dans le harnais du jeu). Et une première hypothèse — différer Three.js
après `load` — a été mesurée sans gain et **retirée** : on ne livre pas une
optimisation que la mesure ne montre pas.

Ce qui a été fait, chaque point mesuré avant/après (le « avant » servi depuis
une copie de travail figée sur un second port, jamais par `git stash` pendant
qu'un serveur lit les fichiers) :

- **Accueil — le héros s'allume dès que son balisage est lu** (petit script
  juste après `</section>` du héros). La classe `.lit` n'était posée que par le
  script de fin de page, APRÈS `config.js`, `shell.js` et `shell-social.js` :
  le titre, plus grand élément de l'écran, attendait trois téléchargements.
  **LCP 5,7 → 2,4 s** en local (deux passes identiques), première peinture
  inchangée. Le script de fin de page repose la classe (idempotent).
- **Accueil — le préchargement de `marx-portrait.webp` est retiré** : le héros
  ne l'affiche plus depuis qu'il a pris le fac-similé ; on le téléchargeait en
  priorité haute pour rien.
- **Carnet et ateliers — la place est réservée** (`.cnb` et
  `.atl3:not([hidden])` à `min-height:calc(100vh - 44px)`, écran seulement).
  Remplis par script, ils peignaient le pied de page à mi-écran puis le
  repoussaient : **CLS carnet 0,205 → 0, Capital 0,152 → 0, Manifeste 0**.
  Les Manuscrits restent à 0,067 (montage de la barre de lecture, sous 0,1).
- **Plus d'appel à Google Fonts** : l'`@import` qui ouvrait `atelier.css`
  bloquait la première peinture des sept pages qui le chargent jusqu'à ~2,5 s
  en 3G, pour 135 à 220 Ko. Il ne fournissait que deux graisses absentes en
  local — **Fraunces 600 et Spectral 600** (pas de 700 : l'import n'en
  demandait pas). Arbitrage du propriétaire : les héberger. Quatre woff2
  (latin + latin-ext, 13 à 18 Ko) téléchargés depuis fonts.gstatic.com dans
  `oeuvres/fonts/`, déclarés dans `fonts.css`. Vérifié : zéro requête vers
  Google sur Capital, la bibliothèque, le carnet et la Place publique, Fraunces
  600 servi en local. Bibliothèque : première peinture 3,87 → 3,23 s en local ;
  Capital sans écart mesurable en LOCAL, parce que le serveur de test ne
  compresse pas et que ses feuilles non compressées dominent — le gain réel se
  lit en production. Au passage : un tiers de moins pour le RGPD.

**Vérifié en production** (même méthode, deux passes concordantes) :

| liremarx.com, 3G lente, ×4 | avant | après |
|---|---|---|
| accueil — plus grand élément | 3,74 s | **0,88 s** |
| Capital — première peinture | 2,53 s | **2,03 s** |
| bibliothèque — première peinture | 2,64 s | **1,94 s** |
| carnet — CLS | 0,21 | **0** |
| requêtes vers Google Fonts | 1 feuille + polices | **0** |

Versions : `atelier.css?v=10`, `fonts.css?v=2` (partout, gabarits de
`gen-seo.mjs` et précache de `sw.js` compris).

**Laissé, mesuré** : le client Supabase part en **huit modules** depuis
jsdelivr (`+esm` découpe chaque dépendance), sur toutes les pages — il ne
retarde ni la peinture ni le plus grand élément, seulement la session et les
aperçus de la Place publique. `@supabase/supabase-js@2` n'est pas épinglé à une
version exacte. La statue de `/glossaire/travail-aliene` pèse 1 Mo sur
téléphone ; la version allégée avait des trous (voir la mission
`glossaire-mondes-4`), on ne la remet pas.

## Supabase : une version figée, un seul fichier (mission `supabase-fige`, sept. 2026)

`shell.js` importait `@supabase/supabase-js@2/+esm` : la version suivait la
dernière 2.x publiée — une mise à jour de la bibliothèque pouvait changer
l'authentification du site sans le moindre commit — et jsdelivr la découpait en
**huit modules** (auth, postgrest, realtime, storage, functions, tslib,
iceberg…), trois vagues de requêtes en 3G, 82 Ko, sur toutes les pages.

Le client se charge maintenant par **le build UMD de la version 2.116.0**
(celle que `@2` résolvait, donc aucun changement de comportement), en une
balise `<script>` avec **`integrity` (SRI) et `crossorigin`** : un seul
fichier, 55 Ko compressés, mis en cache un an par le CDN, et l'on exécute
exactement ce qui a été vérifié. `getClient()` garde son contrat (null si la
config manque ou si le chargement échoue). **Pour monter de version** : changer
`SUPA_V`, recalculer `SUPA_SRI` (`curl … | openssl dgst -sha384 -binary |
openssl base64 -A`), et vérifier Place publique + connexion.

Vérifié en local : Place publique (2 fils lus), aperçu de l'accueil,
messagerie ; une seule requête jsdelivr, client configuré, console sans
erreur. `shell.js?v=14`.

## La statue compactée, et la Commune qui parle en Commune (sept. 2026)

**La statue du travail aliéné : 1 043 → 595 Ko, sans perte.** Le binaire LMS1
était incompressible (gzip 1 065 Ko pour 1 068) : indices déjà sur 16 bits
(57 546 sommets), mais triangles et sommets dans un ordre sans cohérence. Un
encodage naïf (écarts + varint) ne gagne RIEN — mesuré. Ce qui marche, dans
**`tools/compacte-scan.mjs`** : triangles triés par ordre de Morton, sommets
renumérotés à la première utilisation, indices codés en écart au plus haut
sommet vu, positions en écarts axe par axe, puis gzip → `statue-lms2.bin`.
`monde.js` le décode par `DecompressionStream` et **retombe sur `statue.bin`**
sans lui (navigateurs antérieurs à 2023) ou en cas d'échec — les deux fichiers
restent donc dans le dépôt, le lecteur n'en télécharge qu'un. Nommé `.bin` et
non `.gz` : Cloudflare sert le `.bin` en `application/octet-stream` sans
`Content-Encoding`, alors qu'un `.gz` risquerait d'être décompressé en route
(le décodeur accepte les deux cas). **Vérifié sans perte** : les 120 415
triangles se retrouvent un à un, même orientation, même quantification ; rendu
identique à l'œil au bureau, nouveau fichier chargé au bureau et sur téléphone,
repli éprouvé en retirant `DecompressionStream`. Tout futur scan passe par
import-scan puis compacte-scan.

**Jeu v69** (dépôt du jeu `0aedc79`, importé) : dans la Commune, le panneau
disait encore « Formation sociale », « Lancer le cycle productif »,
« Classement industriel » et « Développement du capital ». Il dit « La
Commune » et « Lancer la période » ; `stageMode()` masque le classement et le
badge (mise en scène, donc rejouée à la reprise). Vérifié au harnais, libellés
tenus après une période.

## Le jeu passe aux menus (v70, mission `menus`, sept. 2026)

Demande du propriétaire, après le bandeau v68 : « repenser l'accessibilité du
jeu par une refonte des panneaux — ils sont trop nombreux et prennent bien
trop de place, c'est injouable sur mobile ; des menus sont plus intéressants ».
Mesuré avant : en formation sociale, **six panneaux** restaient à l'écran au
bureau (32 % de la surface) et 43 % sur téléphone ; les fenêtres de bilan
couvraient tout, le bouton Paramètres par-dessus.

**Arbitrages : « barre d'état + menus », sur tout le jeu** (bureau compris).
À l'écran ne restent que :
- **la barre d'état** — capital, période, actions restantes, étape du circuit
  (qui ouvre le circuit), alerte de crise, et « Lancer le cycle » en modes
  sociaux ;
- **une rangée de menus** — Formation (ou Commune), Objectif (mode guidé),
  Tableau de bord, Journal, Réglages — chacun n'apparaît que là où il a un
  sens ;
- **une feuille à la fois** : colonne à droite au bureau, feuille montant du
  bas sur téléphone (les commandes de conduite s'effacent), colonne à droite
  en paysage.

Mesuré après, feuille fermée : **8 % de l'écran au bureau, 12 % sur
téléphone** en formation sociale.

Ce qui fait tenir l'ensemble, côté dépôt du jeu (`menusBuild`, `menusTick`,
`menusStage` dans `app.js`) :
- les panneaux existants (`#formation`, `#hud`, `#quest`, `#levers`,
  `#circuit`, `#log`, `#help-panel`) sont **déplacés** dans la feuille, jamais
  clonés — le jeu les met à jour par id ;
- la barre est lue dans **l'état du jeu**, pas dans ses panneaux, trois fois
  par seconde, et n'écrit que ce qui change ;
- `menusStage()` est appelée par `stageMode()` : entrée, reprise et Commune ;
- **la flèche du tutoriel vise le bouton du menu** quand sa cible est rangée
  dans une feuille fermée (`menusFocusTarget`), et « Lancer le cycle » de la
  barre pour la boîte du cycle ;
- le tutoriel devient une **bulle courte** (trois lignes, « Lire la suite ») ;
- les **fenêtres du jeu** (bilan, lieu, concept, guide, journal…) deviennent
  des feuilles sur téléphone ;
- l'entrée en formation sociale ouvre la feuille Formation au bureau (geste
  d'entrée, pas de mise en scène) ;
- le bandeau v68 est **retiré** : il n'était qu'un premier pas vers ceci.

Vérifié au harnais (reprises injectées) en fondation, formation sociale et
Commune, au bureau 1280 × 800, sur téléphone 390 × 844 et en paysage : menus
propres à chaque mode, les cinq feuilles, Échap, lancement du cycle depuis la
barre (cycle 2 → 3), 0 erreur ; `npm run verify` OK.

## Le Manifeste entre dans le glossaire (mission `manifeste-glossaire`, sept. 2026)

Suite de la question « comment continuer à améliorer Lire Marx ? » : le
glossaire ne couvrait que le Capital et les Manuscrits, alors que les mots
les plus cherchés sur Marx — lutte des classes, bourgeoisie, prolétariat —
sont ceux du *Manifeste*. Arbitrage du propriétaire : le point 2 (le trou du
glossaire) avant l'agrégation ; pour la page pilote, la figure des **couches
superposées** (écartées : les paires de mots, trop proches de la page Argent ;
la forge et les fossoyeurs, qui disaient le prolétariat plus que la lutte des
classes et appelaient des figures humaines).

### La source : `GLOSS_MF`, qui existait déjà

`oeuvres/manifeste.html` portait un petit glossaire de liseuse (six termes,
allemand et définition courte) qui ne servait qu'à l'infobulle. Il devient la
**troisième source de l'abécédaire**, comme `CONCEPTS` pour les deux autres
ateliers : chaque entrée gagne un **titre de fiche `t`** (c'est lui qui porte
l'identité ; `gen-seo.mjs` échoue sur une entrée sans titre), et la liste passe
à **onze** : Lutte des classes, Bourgeoisie, Prolétariat, Moyens de production,
Force productive, Marché mondial, Surproduction, Pouvoir politique, Propriété
bourgeoise, Idées dominantes, Association.

- **« Force productive » fusionne** avec la notion du Capital, qui a déjà sa
  page : elle y gagne une provenance, pas une entrée. Les dix autres sont
  neuves. L'abécédaire passe de **71 à 81 notions, 16 lettres, 3 œuvres**, et
  de 39 à **40 pages**.
- **Les `s` sont les formes que la liseuse surligne** (première occurrence).
  « Association » se surligne sur « libre développement de chacun », parce que
  le mot « association » apparaît d'abord au sens des communes médiévales.
- Provenance dans l'abécédaire : *Manifeste du parti communiste* · le texte
  (`/oeuvres/manifeste`).
- `lexique.json` n'a d'entrée que pour le `page` (règle `_manifeste`, même que
  `_manuscrits`) : ne pas y recopier les définitions.

### Le maillage

- `MF_STRUCT` gagne `nt` (les notions de chaque partie), et la marge de la
  liseuse porte **« Les notions »**, lues dans `window.NOTIONS_HREF` (bloc
  `NOTIONS:DÉBUT/FIN`, dérivé). Seules celles qui ont une page s'affichent.
- Une **ligne servie** au pied du cheminement (`NOTIONS-MF:DÉBUT/FIN`,
  `.carte-sortie`, CSS inline de la page) : ce qu'un crawler voit.

### `pageMonde` résout l'adresse de l'œuvre dans bibliotheque.json

`/oeuvres/${src.work}` donnait **404 pour le Manifeste** (id
`manifeste-parti-communiste`, page `/oeuvres/manifeste`). Le générateur lit
désormais le `path` de l'œuvre (`hrefOf`) et échoue si `source.work` n'est pas
une œuvre du corpus. Le Manifeste tenant en **une seule page Wikisource**, ses
citations sont toutes en `data-s="1"`.

### La page pilote : `/glossaire/lutte-des-classes`

Six temps (la phrase trop connue · en tête et sans définition · l'échelle et
l'antagonisme · comment des luttes deviennent une lutte de classe · la
dernière couche · les contresens), ~2 900 mots servis, **25 citations liées
+ la ligne de source**, toutes relevées dans Lafargue. La lettre à Weydemeyer
(1852), la note d'Engels de 1888 et le chapitre inachevé « Les classes » du
Livre III ne sont pas servis : **paraphrasés et situés**. Deux remarques de
traduction portent l'argument : *Klassenkämpfe* au pluriel, et « libre
développement **pour** tous » chez Lafargue.

**La scène — les couches superposées** (`monde.js`, plein écran). Quinze
pierres qui gardent leur identité d'un état à l'autre : l'échelle graduée
(neuf strates étagées) → la simplification (le haut se referme en bloc, les
strates du milieu tombent au pied, une fissure rougeoie) → l'organisation
(les pierres éparses s'alignent en assise, se fendent sous la concurrence, se
ressoudent) → le redressement (l'assise se lève, le bloc saute) →
l'association (un **pavement 5 × 3 au même niveau**, le haut d'hier au milieu).

Ce que les captures ont corrigé, à retenir pour les prochaines scènes :
1. **Un sol presque noir sort BEIGE sous une lampe à 2.** `0x0d0a07` rendait
   un grand aplat brun clair qui écrasait tout. Sol à `0x030202` **et**
   brouillard de la couleur du mur (`Fog 8→17`, mur en `fog:false`) : l'horizon
   ne coupe plus le cadre.
2. **Des lignes longues sur une texture de pierre se lisent comme le FIL D'UN
   BOIS.** Grain et marbrures seulement.
3. **Un rang de quinze pierres se lit comme une file de dominos**, pas comme un
   sol commun : l'association est un pavement.
4. Les faces non éclairées tombaient au **noir pur** : appoint de face sans
   ombre, hémisphère à sol chaud, ambiante chaude.
5. **Un décalage de visée FIXE ne sert pas une figure qui change de forme.**
   L'échelle, haute et étroite, passait sous la colonne de texte avec `0,16` ;
   le rang et le pavement, larges, sortaient par la droite avec `0,24`. Le
   décalage suit donc le moment (`0,31` → `0,16` au fil de la simplification)
   et l'échelle se tient plus loin (8,6). Il ne s'applique que si le canevas
   fait **≥ 1100 px** : en dessous, la scène est une bande au-dessus du texte.
   Vérifié sur la page RENDUE à 1380 × 900, pas seulement à la capture en
   1200 × 750 — qui ne montre ni la colonne ni le cartouche de légende.

### Vérifié

Les 26 citations retrouvées **dans la liseuse réellement chargée**
(`#readerContent`, pas `#readerOut` : c'est le conteneur du Manifeste — un
premier script de contrôle a expiré pour cette raison). Marge de la partie I :
Lutte des classes et Force productive. Contraste sur le rendu 0 échec
(minimum 4,56, plus petit texte 11,2 px), zéro débordement à 1380 et 375 px,
scène armée aux deux largeurs, console vide. Détecteur : **0 constat** sur la
page neuve, `manifeste.html` à **12** (sa base). `gen-seo --check` à jour.
Décomptes écrits à la main mis à jour : `/a-propos` (81, « quatre-vingt-une »)
et la source de `/agregation-2027` (`commentaires/carrefour/essai.html`,
« quarante développées en pages »).

### Ce qui reste

✅ Soldé par `manifeste-notions` (juste en dessous) : les neuf notions ont leur
destination.

### Les neuf autres notions du Manifeste (mission `manifeste-notions`, sept. 2026)

Le pilote validé (« oui, passe aux autres »), les neuf notions restantes ont
reçu leur destination. **Cinq pages, quatre renvois** — le Manifeste est bouclé
comme le Capital et les Manuscrits.

| notion | destination | la figure |
|---|---|---|
| **Bourgeoisie** | page (3D) | une enceinte de pierre se défait en poussière ; les marchandises rayonnent en anneaux (le marché mondial), refluent en un monceau qui s'écroule sous une lueur rouge (la surproduction) |
| **Prolétariat** | page (planche 2d) | un **inventaire** barré ligne à ligne — la terre, l'outil, l'atelier, le produit du travail, une patrie, une propriété ; il reste « sa force de travail — à vendre, au jour le jour », puis « un monde à gagner » |
| **Pouvoir politique** | page (3D) | une **balance qui paraît juste** : fût posé sur la dalle de gauche, lingots contre un poids léger et le fléau reste droit parce qu'il a coulissé sur le couteau ; les poids ajoutés le font pencher, il coulisse encore ; puis les plateaux se posent sur les dalles |
| **Idées dominantes** | page (3D) | une **presse à imprimer** qui change de matière avec l'époque (fer → bois → fer) et imprime LIBERTÉ · JUSTICE, LES DIEUX DE LA CITÉ, LA FOI CHRÉTIENNE, LES LUMIÈRES, LIBERTÉ DE CONSCIENCE « = libre concurrence » |
| **Propriété bourgeoise** | page (planche 2d) | **les neuf dixièmes** : dix parcelles, neuf se vident vers la dixième qui prend le nom de capital, la fraction 9/10 · 1/10 s'inscrit |
| Association | `voir` → Lutte des classes | (la section V de la page la développe) |
| Marché mondial, Surproduction | `voir` → Bourgeoisie | (sections IV et V) |
| Moyens de production | `voir` → Prolétariat | (la classe se définit par leur non-possession) |

**Les citations ne se répètent pas d'une page à l'autre**, avec trois
exceptions DÉLIBÉRÉES et écrites en tête des essais : la définition du pouvoir
politique et le « comité administratif » (Pouvoir politique ↔ Lutte des
classes), « Les idées dominantes d'une époque… » (Idées dominantes ↔ Lutte des
classes). Ce sont les définitions des notions ; chaque page les lit pour autre
chose. **Les faits non servis sont paraphrasés et situés** : note d'Engels de
1888, préface de 1872 après la Commune, *L'Idéologie allemande*, la lettre à
Mehring de 1893, la « dictature du prolétariat » (absente du Manifeste —
signalé comme contresens), l'étymologie de *proletarius*. Deux remarques de
traduction portent l'argument : Lafargue perd « communes » et « toute » dans
le comité des affaires de la classe bourgeoise (ce qui nourrit la lecture
instrumentale de l'État) ; elle écrit « ébranlé » là où d'autres traductions
font partir le solide « en fumée ».

**Ce que les captures ont corrigé, à retenir :**
1. **Un pivot qui glisse sur un rail se lit comme une machine de plus**, et
   sortait le fléau du cadre. C'est le FLÉAU qui coulisse sur un couteau fixe ;
   la caméra vise le milieu du fléau, pas le fût. L'équilibre est calculé
   (moments), non joué.
2. **Un dernier état ne doit pas introduire un objet nouveau** : une table de
   bois surgie au milieu du fût pour recevoir les plateaux faisait un désordre.
   Les plateaux se posent sur ce qui était déjà là (les dalles).
3. **Un état de départ ne doit rien dire de l'argument** : un poids seul sur un
   plateau vide annonçait le déséquilibre que la balance devait taire.
4. **Un mot qui porte la démonstration doit être lisible au moment où il
   paraît** : la surimpression « = libre concurrence » était illisible de loin,
   la caméra s'approche de la feuille à ce temps-là (`st.zoom`).
5. **Une planche 2d doit régler sa taille de texte sur la HAUTEUR** : dans le
   bandeau mobile (225 px), un plancher de 12 px faisait déborder l'inventaire.
   `t = min(…, ch · 0.9 / nombre de lignes)`.

**Vérifié** : les 95 citations des cinq pages retrouvées dans la liseuse
chargée ; marge de la partie I (cinq notions) et ligne servie (sept pages) ;
contraste 0 échec sur les cinq pages aux deux largeurs (minimum 4,56, plus
petit texte 11,2 px), zéro débordement, console vide ; détecteur **0 constat**
sur chacune ; `gen-seo --check` à jour. Abécédaire inchangé à **81 notions**
(les renvois ne créent pas d'entrée) ; **45 pages de notion** en tout.

## La Contribution de 1859 entre au corpus (mission `contribution-1859`, sept. 2026)

Quatrième œuvre servie. Elle apporte **deux textes canoniques** que le site
n'avait nulle part : la **préface de 1859** — la page la plus citée de Marx,
celle de la base et de la superstructure — et, en appendice, l'**introduction
de 1857** sur la méthode.

- **Traduction Laura Lafargue**, établie sur la 2e édition de Karl Kautsky,
  V. Giard et E. Brière, 1909, **texte validé** sur Wikisource. Domaine
  public : la traductrice est morte en 1911 — c'est la même que le Manifeste,
  donc le `license` du `Book` peut être affirmé.
- Page : `oeuvres/contribution-1859.html` → `/oeuvres/contribution-1859`. Le
  `path` était déjà déclaré dans `bibliotheque.json`, on l'a suivi.
- **Une seule destination dans cette livraison — le texte.** Pas de barre
  d'onglets, donc `:root{--atl-top:44px}` ; c'est exactement l'état de la
  première livraison du Manifeste, et le dossier viendra après.

### Dix parties, dix pages Wikisource, dix sections d'annotation

`MC_STRUCT` est la source unique (titres, résumés, découpage), lue aussi par
`gen-seo.mjs` pour l'index de la recherche. **Chaque partie est une page de
Wikisource à part, donc une section d'annotation à part** : `g` est à la fois
le `#partie=` du sommaire et le `#s=` du contrat de deep-link. C'est le modèle
du Capital (chargement par section), pas celui du Manifeste (une seule page).

Le champ `p` est un TABLEAU de pages : la partie 4 en porte deux, parce que
l'ouverture du chapitre II fait deux cent vingt mots — elle n'est pas une
partie, elle est le seuil de « Mesure des valeurs ».

### Le nettoyage du HTML, et ce que la source donne vraiment

Mesuré avant d'écrire une ligne, page par page :

- **Wikisource ne titre PAS ces pages.** Le titre de la partie vit dans le
  bandeau de navigation (`.ws-noexport`, retiré), et les sous-titres sont des
  `<div style="text-align:center">` — jamais des `<h*>`. La page les recompose.
- **Tout ce qui est centré n'est pas un titre.** « M-A-M / A-M-A » est une
  formule posée au milieu de la page. Les titres de l'édition de 1909 sont
  **tous** composés en gras ou en italique : c'est le seul indice que la source
  donne, et c'est celui qu'on suit (`querySelector('b,i,strong,em')`). Le reste
  devient `.mc-formule`.
- **LIRE UN TITRE À TRAVERS SON BALISAGE** — la leçon de `headText()`, repayée :
  `textContent` ne pose aucune espace à la place d'un `<br>`, et
  « INTRODUCTION<br>À UNE CRITIQUE… » rendait « INTRODUCTIONÀ UNE… », qui ne
  correspondait plus au titre cherché. Le titre de l'appendice s'affichait donc
  deux fois.
- Le champ `d` déclare, par page, le titre que la source imprime, **normalisé** :
  on retire les nœuds de tête qui en sont une sous-chaîne, on pose le nôtre.
- **Le filet qui SUIVAIT le titre de la source devient orphelin** quand on
  retire ce titre : sous le nôtre, qui porte déjà son trait, il en faisait deux.
  Seul un `hr` de TÊTE est retiré.
- **Les tableaux d'équivalences sont du CONTENU** (« 1 tonne de fer = 2 onces
  d'or ») : ne pas les prendre pour du mobilier Wikisource.
- La **note du traducteur** de la fin du chapitre C n'apparaît pas, et c'est
  normal : elle est une **note de bas de page** (`ol.references`), retirée comme
  toutes les notes — même comportement que le Capital.
- Parsé dans un document INERTE (`DOMParser`), règle déjà écrite pour le Capital.

### Le défaut trouvé à la sonde, et il était invisible à l'œil

**Le bouton de plein écran doit porter `btn` ET `atl3-full`.** Écrit avec la
seule classe `atl3-full`, il n'a ni fond ni rayon — il retombe sur le **gris de
l'agent utilisateur** (#efefef), et son or tombe à **1,83:1**. C'est la règle
déjà payée sur `.lk` et `.rd-chip`, dans l'autre sens : là un `color` manquait,
ici c'est le `background`. Son id est `atlFullBtn`, comme sur les trois autres
ateliers — ne pas en inventer un autre.

### La sur-ligne SITUE, elle ne redit pas

`sur` (« Chapitre premier », « Chapitre II », « Appendice ») et non le titre du
chapitre en entier : la colonne de gauche le porte déjà. Et un titre déclaré
dans `p[i].h` ne se pose que s'il APPORTE quelque chose — sur la partie 4 il
répétait mot pour mot le titre de la partie, deux lignes plus haut.

### Un défaut ANTÉRIEUR corrigé au passage

**`oeuvres/carnet.html` construisait ses liens de passage avec le `.html`** —
donc une 308 sur chaque passage de chaque œuvre. C'est le **quatrième** point
d'usage qui doit retirer l'extension, après `href()` de la bibliothèque,
`localPath()` de `home.js` et `hrefOf()` de `gen-seo.mjs`. Le `path` de la
donnée, lui, garde son extension : c'est son contrat.

### Ce qui a suivi

`bibliotheque.json` (available, `entry` « Comprendre la méthode matérialiste »,
`sourceNote` qui dit la traduction ET le statut) ; `EDITION` et `PIED_PAGES`
dans `gen-seo.mjs` ; l'index de recherche (dix parties) ; `/a-propos` (quatre
œuvres, les chiffres — **toute modification du corpus doit y passer**) ; le
`FALLBACK` de `home.js`, qui était resté à deux œuvres depuis le Manifeste, et
`IMG` ; `_headers` (les manifests du Manifeste et de la Contribution, le
premier oublié à sa mission) ; `home.js?v=6`.

**L'image** est le titre de la première édition allemande (*Zur Kritik der
politischen Oekonomie*, Berlin, Franz Duncker, 1859 — Commons, domaine public,
`Artist: Franz Duncker`), exactement le motif de `das-kapital-titre-1867.jpg`.

**« La préface de 1859 » est dans le résumé de la partie 1, et volontairement
au DÉBUT** : la recherche du site apparie une **sous-chaîne contiguë** de la
requête, et le `hay` est tronqué à 400 caractères. Une phrase utile à la
recherche qui vit à la fin d'un résumé n'y est pas.

### Vérifié

Dans le **vrai Chrome**, contre un serveur qui imite Cloudflare (URL propres,
**fichier avant dossier**, 308 sur `.html` et sur un dossier), validé URL par
URL avant de servir à quoi que ce soit.

Les **dix parties** chargées une à une : titre unique, sous-titres justes,
zéro résidu Wikisource, zéro `[style]`, comptes de mots conformes à la source
(1 724 · 9 677 · 3 086 · 4 056 · 3 624 · 13 018 · 10 563 · 1 596 · 10 977 ·
11 388). Sommaire en quatre sections, marge, reprise (`liremarx.resume.<work>`),
progression, plein écran, deep-links `#partie=` et `#s=`. **Le contrat
d'annotation de bout en bout** : passage surligné, `notesFor`, pied de marge,
`statsFor`, et le carnet qui affiche le cahier, la citation et la note.
Contraste sur le rendu : **0 échec sur trois états** (100, 221 et 205 mesures),
minimum **5,12**, aucun texte sous 11 px, aucune cible sous 24 × 24. Détecteur
statique : **13 constats, 0 erreur** — la liste est celle du Manifeste (14) à
`all-caps-body` près, et ses deux `7,04 px` sont le faux positif `clamp()`
documenté (mesuré au rendu : **21,12 px** à 1380, **14,08 px** à 375). Les
**onze pages** qui montent la coquille : pied de page à douze liens, zéro
débordement, console propre. Registre de la bibliothèque : **pré-rendu et rendu
JS identiques** (13 962 caractères). `gen-seo --check` à jour et idempotent.

**Piège d'outillage ajouté** : pour semer le magasin d'annotations, il faut
`evaluateOnNewDocument` — `shell-annotations.js` lit `localStorage` **à son
chargement**, et un `evaluate` posé après coup n'est jamais relu. Et, revécu :
un serveur de test peut ne PAS être le sien — le port était déjà tenu par un
serveur d'une session précédente, et ses réponses passaient pour les miennes.

### Ce qui reste

- **Le dossier** (cheminement, chronologie, instrument, ressources) et le
  **glossaire** de l'œuvre : c'est la suite, comme pour le Manifeste, qui a eu
  ses deux missions.
- **La recherche plein texte n'y va pas encore** : dix pages Wikisource à
  charger, là où le Manifeste n'en a qu'une. Le bloc `texte` de
  `recherche.json` ne porte donc rien pour cette œuvre — la structure, si.
- Les notes de Marx ne sont pas servies (comme sur le Capital).

### Le dossier de la Contribution (mission `contribution-dossier`, sept. 2026)

Suite immédiate de `contribution-1859`, sur une consigne qui commande tout :
**« il faut que le dossier serve précisément la lecture »**. Cinq salles
(`dossier.js`), tout le contenu SERVI dans le HTML — le motif du Manifeste.

| salle | nature | ce qu'elle fait |
|---|---|---|
| I `#deriv` — Le cheminement | à lire | sept marches, de « la marchandise a deux aspects » à « l'argent devient le but » |
| II `#labo` — La préface, au mot | à manipuler | les sept moments du fil conducteur, chacun avec sa phrase et son allemand |
| III `#capital` — De 1859 au Capital | à parcourir | trois colonnes réglées : ce qui est déjà là / ce que Le Capital refait / ce qui n'y est pas encore |
| IV `#chrono` — La chronologie | à parcourir | l'itinéraire 1842-1850, le livre 1857-1859, la suite 1867-1909 |
| V `#ressources` — Ressources | à consulter | quatre liens vérifiés (Wikisource, Gallica `bpt6k1135015`) |

#### CE QUI A DEMANDÉ LE PLUS DE TRAVAIL : « précisément »

La consigne n'est pas décorative, et la première version ne la tenait pas :
**quatorze renvois déposaient au haut d'une partie**, c'est-à-dire nulle part.
Mesuré, puis corrigé en deux temps.

1. **Les sept moments de l'instrument déposaient tous AU MÊME ENDROIT.** Le
   fil conducteur de la préface est **UN SEUL paragraphe de 673 mots, 2 521 px
   — presque trois écrans** : viser le BLOC (ce que font `jumpToQuote` et le
   `flashAnchor` de la maison) mettait le septième moment à trois écrans de sa
   phrase. `jumpToQuote` cherche donc la phrase dans les **nœuds de TEXTE** et
   mesure un **`Range`** — aucune mutation du texte servi, dont les
   annotations sont ancrées par citation. Mesuré après : sept positions
   distinctes et croissantes, la phrase à 196 px sous les barres à chaque
   fois. La recherche se fait sur le texte NORMALISÉ et l'index doit revenir
   au texte brut : on recompte les blancs avalés (`rangeDe`).
2. **Quatre des sept marches vivent dans le chapitre premier** : leurs quatre
   renvois disaient « Lire le chapitre premier » et menaient au même haut de
   page. Chaque marche porte maintenant **sa phrase** (`q`), relevée dans le
   texte que la liseuse sert, et le libellé dit « Lire ce passage » — le lieu
   est déjà dans `.asc-lieu`. **`ascension.js` gagne un champ `q` facultatif**
   sur ses liens et passe le `dataset` du bouton en quatrième argument
   d'`onSee` : additif, les trois autres ateliers ne changent pas d'un pixel.
3. **La citation de la marche 4 a été DÉPLACÉE pour que l'ordre du texte suive
   l'ordre des marches.** Première version : marche 3 à 44 % du chapitre,
   marche 4 à 22 % — on remontait le texte en descendant la chaîne. La marche
   4 vise désormais la phrase qu'elle cite déjà (« le procès d'échange est en
   même temps le procès de formation de l'argent », 99 %). **Vérifier l'ordre
   des positions, pas seulement que chaque lien tombe juste.**

#### Trois défauts trouvés en éprouvant

- **`rm()` n'existait pas sur cette page.** `activateTab` a été repris du
  Manifeste sans son aide de reduced-motion : `ReferenceError` au premier clic
  sur « Le dossier », donc **le dossier ne s'ouvrait pas du tout**. Une
  fonction copiée d'une autre page emporte ses dépendances.
- ⚠️ **LE RENVOI ÉTAIT MORT DANS LE TIROIR — et ce défaut valait aussi pour
  Capital.** `openDrawer` **DÉPLACE** la marche hors de `.asc-chain` ;
  `ascension.js` déléguait son clic SUR la chaîne, qui ne contient alors plus
  le nœud. « Voir à l'œuvre » ne faisait donc rien une fois la marche
  empruntée. L'écouteur est passé sur le `document`, borné aux marches de
  CETTE chaîne (un `Set` des `.asc-step`). Vérifié sur Capital : la marche
  revient à sa place et l'instrument prend le tiroir. **Tout écouteur délégué
  sur un conteneur dont le tiroir emprunte les nœuds est cassé par
  construction.**
- **Les trois têtes de colonne de la salle III étaient des `<p>`** : sous le
  `h2` de la salle, un lecteur d'écran n'avait aucune structure. Passées en
  `h3` — la règle `.v59-h` fixe taille, graisse et marge, l'aspect ne bouge
  pas.

#### Faux positifs du détecteur, à ne pas « corriger »

Cinq constats de plus, **0 erreur**. Quatre `cramped-padding` : `.v59` a bien
`padding:0`, et c'est voulu — c'est la grille dont le **gap de 1 px sur
`var(--line)` DESSINE le filet**, ses colonnes portent l'air (mesuré au rendu :
26 px à 1380, 18 px à 375 — le détecteur ne résout pas `clamp()`). C'est le
motif de `.j-voile`, déjà documenté. Plus un `dark-glow` doré, famille de DA
documentée.

#### Vérifié

Contraste sur le rendu, **les cinq salles à 1380 et 375 px : 0 échec sur
954 mesures**, minimum 5,12, aucun texte sous 11 px, aucune cible sous
24 × 24, **zéro débordement horizontal**, console propre. Les sept moments et
les sept marches déposent chacun sur SA phrase (position relevée par `Range`,
indépendamment du code de la page). Tiroir sur les deux espèces de nœud
(l'instrument, la marche) : emprunt, retour à la place exacte, `aria-modal`,
cycle de Tab dans les deux sens, **focus rendu au déclencheur** (au VRAI clic
de souris : un `.click()` de script laisse `document.activeElement` sur
`<body>` et fait croire à un défaut). Liens profonds `#labo=<moment>`,
`#deriv=<n>`, `#dossier` et les cinq ids de salle. Rôles ARIA identiques aux
deux autres dossiers (le `<nav>` garde son landmark, le `tablist` vit sur
l'enveloppe), flèches du clavier. **Les trois autres ateliers intacts**
(12 / 6 / 7 marches, plan, renvois, 0 erreur). Détecteur compté **avant et
après en remisant les modifications** : Capital 19, Manuscrits 13, Manifeste
14 — **identiques** ; la Contribution passe de 13 à 18, 0 erreur.
`gen-seo --check` à jour et idempotent. **`ascension.js?v=2`** sur les quatre
ateliers — il change en même temps qu'un balisage.

#### Ce qui reste pour cette œuvre

Le **glossaire** (elle n'a pas de `CONCEPTS=`, donc rien n'entre encore dans
l'abécédaire) et la **recherche plein texte** (dix pages Wikisource à charger,
là où le Manifeste n'en a qu'une).

### La recherche va dans le texte de la Contribution (mission `contribution-recherche`, sept. 2026)

Le dernier trou de l'œuvre côté recherche : « thésaurisation », « salto
mortale », « fil conducteur » ne rendaient rien, alors que le site sert le
texte qui les contient.

#### Ni le modèle du Manifeste, ni tout à fait celui du Capital

La Contribution a **onze pages Wikisource** pour dix parties. Tout charger
(le Manifeste, une page) ferait onze requêtes et soixante-neuf mille mots à
la première frappe ; le seul extrait de l'API de recherche (le Capital) ne
donne pas la tranche exacte. **On fait les deux, dans cet ordre** : l'API de
RECHERCHE dit quelles pages répondent — une requête, `prefix:` sur la racine
—, puis on ne charge que celles-là, **trois au plus**, pour en tirer la
phrase au caractère près. Les pages chargées restent en cache d'une
recherche à l'autre, et les requêtes déjà posées aussi.

`recherche.json` gagne le bloc `texte['contribution-critique-economie-politique']`
(racine + table `pages`), **dérivé de MC_STRUCT** : c'est lui qui apparie le
titre Wikisource à la partie, donc qui donne le `#s=` du contrat de
deep-link. Une partie peut porter deux pages (l'ouverture du chapitre II
précède « Mesure des valeurs ») : elle n'est proposée qu'une fois. Le
générateur échoue si MC_STRUCT rend moins de dix pages.

#### SEULS LES BLOCS DE TEXTE COMPTENT — la règle du Manifeste, repayée

Les titres de l'édition de 1909 sont des `<div>` centrés que la page RETIRE
pour poser les siens. Relevée dans le texte brut de la page, « métaux
précieux » sortait du TITRE de la partie — et le `q=` renvoyait donc en haut
de page. Le chargeur ne garde que `p, li, blockquote, td` : mesuré, **99 %
des mots de chaque page** (1 665 · 9 467 · 3 038 · 214 · 3 797 · 3 574 ·
12 952 · 10 507 · 1 551 · 10 925 · 11 279), seuls les titres tombent. Les
tableaux d'équivalences restent — ce sont des `td`, et c'est du contenu.

#### ⚠️ ET LE MÊME DÉFAUT VIVAIT DANS `flashAnchor`, POUR TOUT LE SITE

Corrigé le chargeur, « métaux précieux » déposait encore en haut de la
partie : `flashAnchor` (shell-annotations) prend le **premier** bloc de
`p,h2,h3,h4,h5,li,blockquote` qui contient la phrase — et notre propre
`<h2>` de partie s'appelle « 4. Les métaux précieux ». **Un `q=` vient
toujours d'une citation ou d'une tranche relevée dans le texte : il vise un
passage.** La prose l'emporte donc, le titre n'est que le repli — pour une
phrase qui n'existe que là. Même correction dans le `jumpToQuote` de la
page, qui est l'autre chemin (le dossier, `goTexte`).

Vérifié que les trois autres œuvres ne bougent pas : citations réelles
relevées dans les sources des pages-monde, Capital à 40 540 px, Manuscrits
à 75 853, Manifeste à 1 221 — toutes trouvées, toutes profondes.

#### Vérifié

Six requêtes menées de bout en bout par un **vrai clic de souris** depuis
l'accueil : « métaux précieux » `#s=8`, « thésaurisation » `#s=7`, « fil
conducteur » et « superstructure » `#s=1`, « salto mortale » `#s=6`,
« Gladstone » `#s=4` — la partie juste, la phrase retrouvée dans le texte
servi, et le défilement sur la prose à chaque fois. L'entrelacement passe
désormais sur les **quatre** œuvres (« métaux précieux » rend le Capital,
les Manuscrits et la Contribution ; « aliénation » le Capital, les
Manuscrits et le Manifeste). **Wikisource coupé, la recherche est celle
d'avant** : structure et essais répondent seuls, aucune exception. Les
**treize pages** qui montent la coquille : zéro débordement, console propre.
Détecteur compté **avant et après en remisant** : 18 / 19 / 14 / 13 / 26,
**identiques**, 0 erreur. `gen-seo --check` à jour et idempotent.
**`shell.js?v=16`** (101 références) et **`shell-annotations.js?v=3`** (5).

## Salaires, prix, profits entre au corpus (mission `salaire-prix-profit`, sept. 2026)

Cinquième œuvre servie, et la plus courte porte d’entrée du corpus : deux
séances devant le Conseil général de l’Internationale, en juin 1865, où Marx
expose la valeur, la force de travail et la plus-value **deux ans avant Le
Capital**, devant un auditoire d’ouvriers et pour répondre à un contradicteur.
Elle était déjà `primer` du Capital I dans le graphe de lecture : la relation
existait, il manquait le texte.

- **Le texte** : traduction **Charles Longuet**, telle que Wikisource la sert
  (`Salaires, prix, profits`, M. Giard et É. Brière, **deuxième édition**,
  1912 — la page de titre servie l’imprime). Domaine public : le traducteur
  est mort en **1903** (Wikidata Q1065362, vérifié). L’original est **anglais**
  (*Value, Price and Profit*), lu le 20 juin 1865 et publié seulement en
  **1898** par Eleanor Marx — d’où `datePublished: '1898'` et
  `dateCreated: '1865'` dans EDITION : c’est l’écart qui situe l’œuvre, comme
  les 88 ans des Manuscrits.
- **Une seule destination dans cette livraison — le texte**, comme les
  premières livraisons du Manifeste et de la Contribution ; le dossier suit.
  Donc pas de barre d’onglets, et `:root{--atl-top:44px}`.

### Le titre est celui de l’édition servie, l’autre est dit

La page s’appelle **Salaires, prix, profits** — ce que la page de titre de
1912 imprime, sur deux lignes, que le `<h1>` reprend (« Salaires » puis
« prix, profits » dans le `.work-vol`). Mais l’ouvrage circule surtout sous
**« Salaire, prix et profit »** (Éditions sociales), et c’est ce qu’on tape :
ce second titre vit dans le `<title>` entre parenthèses, dans la description
du catalogue, et dans l’`alternateName` du `Book`. **Un `alternateName` n’est
légitime que s’il est visible dans la page** — ici le `<title>` le porte.

### Quinze entrées, et c’est la table des matières de 1912

`SP_STRUCT` est la source unique. L’avant-propos, puis les **quatorze
sections** numérotées ; chacune est une sous-page de Wikisource, donc une
section d’annotation à part (`#s=<g>`), et **aucune n’en porte deux** — le cas
de figure de la Contribution (une ouverture de chapitre qui ne tenait pas
seule) ne se présente pas ici.

**Le sommaire est PLAT, et c’est un choix mesuré** : le livre n’a pas de
chapitres, sa table des matières ne groupe rien. Chaque entrée est donc une
section de `sommaire.js` **à entrée unique**, que le module rend comme une
ligne portant son chiffre romain en marge — et non comme un dépliant. On
n’invente pas un regroupement (les cinq sections de réfutation, l’exposé
positif) que la source ne porte pas.

⚠️ **LA SOURCE IMPRIME « IV » EN TÊTE DE LA SECTION VI**, et ce n’est pas une
erreur de transcription : la page 43 du livre porte bien IV (vérifié sur le
scan `Page:Marx - Salaires, prix, profits.djvu/43`) quand sa propre table des
matières annonce « Section VI ». C’est une coquille de l’édition de 1912. Le
champ `d` retire ce que la source imprime, le champ `rn` pose le numéro juste
— sans quoi le sommaire compterait deux fois IV et sauterait VI.

### Deux choses que le nettoyage a dû apprendre

1. **UN DIV QUI NE PORTE QUE DU TEXTE DEVIENT UN PARAGRAPHE.** La source
   compose l’apostrophe liminaire — « Citoyens, » — en `<div>` décalé et non
   en `<p>` : laissé tel quel, il se collait au paragraphe suivant, la liseuse
   ne donnant de marge qu’aux paragraphes. La conversion ne touche ni aux
   enveloppes (elles portent des blocs) ni aux formules centrées, qui ont leur
   classe. Ajout au `clean()` du modèle, à reprendre pour toute œuvre à venir.
2. **La sur-ligne est dérivée de `rn`, pas écrite** : « Section VI » au-dessus
   du titre, jamais le numéro collé — la source le compose ainsi, sur deux
   lignes, et le sommaire porte déjà le chiffre. L’avant-propos n’étant pas
   numéroté, il n’en reçoit pas.

Les pièges déjà écrits pour la Contribution valent tous : DOMParser et jamais
un `<div>` détaché ; lire un titre **à travers** son balisage (un `<br>` ne
rend aucune espace, « SALAIRES<br>PRIX, PROFITS ») ; tout ce qui est centré
n’est pas un titre — ici les titres de 1912 sont **tous en gras**, c’est le
seul indice que la source donne ; le filet qui suivait le titre retiré devient
orphelin ; et le bouton de plein écran porte **`btn` ET `atl3-full`**.

### Ce qui a suivi

`bibliotheque.json` (available, `entry` « Comprendre d’où vient le profit »,
`sourceNote` qui dit la traduction ET le statut) ; `EDITION` et `PIED_PAGES`
dans `gen-seo.mjs` ; l’index de la recherche (quinze sections dérivées de
`SP_STRUCT`) ; `/a-propos` (**cinq** œuvres, et les chiffres — la règle vaut
toujours : **toute modification du corpus y passe**) ; `IMG` et le `FALLBACK`
d’`assets/home.js`, plus son **`?v=7`** ; `_headers` pour son manifeste.
L’image est la **page de titre de 1912** (scan Gallica via Commons, domaine
public), recadrée de ses bords de numérisation — le motif de
`zur-kritik-titre-1859`.

### Vérifié

Dans le **vrai Chrome**, contre un serveur qui imite Cloudflare (URL propres,
**fichier avant dossier**, 308 sur `.html` et sur un dossier).

Les **quinze sections** chargées une à une : un seul `h2`, zéro résidu
Wikisource, zéro `[style]`, notice de source présente, **21 600 mots** au
total. Sommaire à quinze lignes, numéros exacts **VI compris**. Marge,
reprise (`liremarx.resume.salaire-prix-profit`), progression, plein écran et
Échap, deep-links `#partie=7` et `#s=12&q=` — ce dernier posant la phrase à
**278 px** sous les barres collantes (le même contrôle sur la Contribution
dépasse de 1 111 px : notre page fait mieux que le témoin). **Le contrat
d’annotation de bout en bout** : passage surligné, marge qui l’affiche,
carnet qui montre le cahier, le libellé de section, la citation et la note,
et son lien `#s=9&q=` sans `.html`.

Contraste sur le rendu : **0 échec** à 1380, 1000 et 375 px (209, 130 et 170
mesures), minimum **5,12**, plus petit texte **11,52 px**, aucune cible sous
24 × 24, **zéro débordement horizontal**. Sur téléphone, la barre tient sur
UNE rangée de 40 px et les deux feuilles s’ouvrent (la marge, le sommaire à
quinze entrées). Détecteur statique : **12 constats, 0 erreur** — la liste est
celle de la Contribution (18) en plus courte, et son `undersized-ui-text` à
7,04 px est le faux positif `clamp()` déjà documenté (mesuré au rendu :
**21,12 px** à 1380, 14,08 px à 375). Les **quatorze pages** qui montent la
coquille : pied de page à six entrées de corpus, console propre, zéro
débordement. Registre de la bibliothèque : **pré-rendu et rendu JS
identiques** (14 827 caractères). Catalogue de l’accueil : cinq cartes, triées
par année décroissante, image servie. Recherche du site : « étalon des
salaires » rend la section IV, « plus-value » rend la section VIII.
`gen-seo --check` à jour et **idempotent**. Titre mesuré à **579 px** (Arial
20 px, coupure Google ~600) et description à **143 caractères**.

### Ce qui reste pour cette œuvre

- ✅ **Tout est fait** : le dossier (`salaire-prix-profit-dossier`), la
  recherche plein texte (`salaire-prix-profit-recherche`) et le glossaire
  (`salaire-prix-profit-glossaire`) — les trois missions juste en dessous.
- **La recherche plein texte n’y va pas encore.** Quinze sous-pages : ni le
  modèle du Manifeste (tout charger), ni celui du Capital (l’extrait de l’API).
  Le mécanisme de la Contribution — l’API de recherche pour savoir quelles
  pages répondent, puis trois pages au plus chargées pour la tranche exacte —
  s’y transposerait, mais `chercheContribution()` est aujourd’hui écrite pour
  UNE œuvre : il faudrait la rendre générique plutôt que la recopier.
- Les notes de bas de page ne sont pas servies (comme sur les autres œuvres).
  Celle de Charles Longuet, en tête, date la lecture du 20 juin 1865 et dit que
  le texte est « un abrégé du *Capital* avant la lettre » : c’est d’elle que
  vient la ligne d’identité de la page.

### Le dossier de Salaires, prix, profits (mission `salaire-prix-profit-dossier`, sept. 2026)

Cinq salles (`dossier.js`), tout le contenu SERVI dans le HTML — le motif du
Manifeste et de la Contribution. La page reprend donc la coquille à **deux
destinations**, et `--atl-top` repasse à 88.

| salle | nature | ce qu'elle fait |
|---|---|---|
| I `#deriv` — Le cheminement | à lire | huit marches, d'une question de salaire à la plus-value |
| II `#labo` — Le débat avec Weston | à manipuler | les cinq arguments du contradicteur, et ce que chacun a obligé Marx à établir |
| III `#capital` — De 1865 au Capital | à parcourir | trois colonnes réglées, chiffrées dans le texte servi |
| IV `#chrono` — La chronologie | à parcourir | le moment (1864-1866), le livre qui vient, le texte exhumé |
| V `#ressources` — Ressources | à consulter | cinq liens vérifiés (MIA anglais, Wikisource, Gallica, l'AIT) |

**LA SALLE PROPRE À CETTE ŒUVRE EST LE DÉBAT.** Ce texte est une *réplique* —
c'est ce qui le distingue de tout le reste du corpus, et ce qu'aucune des
quatre autres œuvres ne permet de montrer. Les cinq arguments de John Weston
sont donc l'instrument : sa citation, ce que Marx répond, l'épreuve des faits
quand il y en a une, et **ce que l'argument oblige à établir** — cette
dernière rubrique est ce qui fait de la salle une chaîne et non une liste de
réfutations. Les cinq `data-q` sont relevés dans le texte servi, apostrophes
typographiques comprises ; « Voir dans le texte » quitte le dossier et pose la
phrase (mesuré : 204 px sous les barres).

**Les chiffres de « De 1865 au Capital » sont COMPTÉS, pas estimés** : dans
les 21 807 mots servis, « force de travail » 34 fois, « plus-value » 25,
« journée de travail » 25, « surtravail » 10 — et **zéro** pour « valeur
d'usage », « forme relative », « forme équivalent », « fétichisme », « capital
constant », « capital variable », « armée de réserve ». C'est ce relevé qui
autorise la troisième colonne : deux ans avant Le Capital, tout le premier
chapitre manque, et l'exposé va droit de la valeur à la force de travail.
Le titre de la salle est justifié par le texte lui-même — la note de Charles
Longuet appelle la réplique « un abrégé du *Capital* avant la lettre ».

**Les trois titres français sont dans la chronologie**, relevés au catalogue
de la BnF : *Salaires, prix, profits* (Longuet, 1912), *Salaires, prix et
profits* (Éditions sociales internationales, 1931), *Salaire, prix et profit*
(Éditions sociales, à partir de 1955) — le plus répandu aujourd'hui. C'est un
fait pratique autant qu'éditorial : un lecteur qui cherche le livre sous le
titre moderne doit comprendre qu'il est au bon endroit.

⚠️ **Le 27 juin 1865 est attesté**, et pas seulement déduit : la notice source
du Marxists Internet Archive donne « Written: between end of May and June 27,
1865 », ce qui confirme la seconde séance. Le manifeste inaugural de l'AIT
(même site) date la fondation du **28 septembre 1864 à Saint-Martin's Hall**.
Le MIA **n'a pas** de version française de ce texte (index des œuvres vérifié)
— ne pas reconstruire d'URL, la ressource est l'original anglais.

#### Deux composants montés dans atelier.css

`.prf-*` (« la préface, au mot ») et `.v59-*` (« de 1859 au Capital »)
vivaient dans le `<style>` de la Contribution sous des noms qui disaient
l'usage d'UNE page. Un troisième atelier en ayant besoin, ils sont montés dans
le système de record sous des noms de FORME : **`.fiche-*`** (liste + fiche
collante) et **`.relv-*`** (relevé en colonnes). C'est la règle déjà appliquée
à l'ascension, à l'amorce, à la bibliographie et à la bande photographique.
La Contribution garde ses `data-prf` : une clé de page n'est pas une classe de
composant, et la renommer aurait cassé son `pickMoment`. `atelier.css?v=17`.

**Un défaut ANTÉRIEUR corrigé du même geste** : les renvois de `.relv-n`
(« La force de travail → ») sont SEULS sur leur ligne — ce ne sont pas des
liens dans une phrase, l'exemption de WCAG 2.5.8 ne les couvre pas, et ils
mesuraient 15 px. Rembourrage vertical + marge négative égale sous
`pointer:coarse`, donc **la Contribution en bénéficie aussi**.

#### Le piège du timing, revécu

`goDeriv(n)` posait `ascGo` à 80 ms alors qu'`activateTab` diffère son propre
défilement vers le haut de la salle à 60-90 ms : la marche était atteinte puis
**écrasée**, et `#deriv=6` déposait en haut du cheminement. Les trois autres
ateliers attendent 260 ms — c'est écrit dans leur code depuis longtemps, et
c'est pour cette raison. Mesuré après : marche 6 à 163 px, focus sur son titre,
plan marqué.

#### Vérifié

Les cinq salles à 1380 px : **0 échec de contraste** (120 · 83 · 117 · 99 · 79
mesures, minimum 5,12) et **0 échec à 375 px** (minimum 5,64), plus petit texte
11,52 px, **zéro débordement horizontal**. Aucune cible sous 24 × 24 en
émulation tactile, sur les cinq salles ET sur la Contribution. Deep-links
`#labo=soupiere` (salle, fiche, bouton pressé) et `#deriv=6` ; tiroir sur les
deux espèces de nœud — emprunt, `aria-modal`, Échap, retour à la place exacte,
et la fiche qui cesse d'être collante dedans. Marge de la section III : les
deux outils, chacun ouvrant le tiroir. **La Contribution éprouvée après le
renommage** : fiche à son fond et son rayon, colonne collante, relevé à trois
colonnes, moments qui basculent. Les **quatorze pages** qui montent la
coquille : console propre, zéro débordement. Détecteur compté **avant et après
en remisant** : Contribution 18, Manifeste 14, Capital 19, Manuscrits 13 —
**identiques** ; la page passe de 12 à 17, atelier.css de 40 à 41, **0 erreur**
(quatre `cramped-padding` sur `.relv`, le faux positif `clamp()` déjà
documenté — mesuré au rendu : conteneur 0, colonnes 26 px à 1380 et 18 px à
375 ; plus un `dark-glow` doré). `gen-seo --check` à jour et idempotent.

**Au passage** : `ressourcesDe` ne couvrait que trois œuvres — la Contribution
n'avait donc jamais eu ses ressources indexées. Les **cinq** le sont
maintenant (12 · 8 · 6 · 4 · 5 cartes).

### La recherche va dans le texte de Salaires, prix, profits (mission `salaire-prix-profit-recherche`, sept. 2026)

Le dernier trou de l’œuvre : « soupière », « Repetitio », « Menenius Agrippa »
ne rendaient rien, alors que le site sert le texte qui les contient.

**Le mécanisme de la Contribution est devenu GÉNÉRIQUE plutôt que recopié.**
C’était écrit noir sur blanc comme le travail à faire, et c’est le bon
partage : les deux œuvres sont servies en sous-pages de Wikisource (onze et
quinze), donc ni le modèle du Manifeste (tout charger) ni celui du Capital
(le seul extrait de l’API) ne convient — on demande à l’API de RECHERCHE
quelles pages répondent, puis on n’en charge que trois au plus pour la tranche
exacte.

- **Côté générateur**, `wikiPages(fichier, struct, libellé, url, mini, surDe)`
  remplace le bloc en dur de la Contribution. **La racine Wikisource est LUE
  dans la page** (son `var WS_ROOT`, que la liseuse appelle) au lieu d’être
  recopiée dans une constante du générateur — une source de moins à faire
  diverger, et le générateur échoue bruyamment s’il ne la trouve pas.
- **Côté shell**, `chercheContribution` devient `chercheSousPages(oeuvre, …)`.
  Le **libellé** (`t`) et l’**adresse** (`u`) viennent désormais du bloc
  `texte` de `recherche.json`, dérivé : shell.js ne code en dur ni l’un ni
  l’autre, et une troisième œuvre de la même espèce n’y coûtera qu’une ligne.
- **Les deux caches sont clés par œuvre** : `mcPages` par `racine + '/' + page`
  — les sous-pages de Salaires s’appellent « 0 » à « 14 », et rien n’interdit à
  une autre œuvre d’en nommer une pareil —, et `mcQ` par `œuvre \0 requête`,
  sans quoi la seconde œuvre aurait servi le résultat de la première.
- **L’entrelacement passe à CINQ œuvres** (`r[0], r[1], r[3], r[5], r[6]`) :
  la leçon déjà payée deux fois — bout à bout, les huit sections du Capital
  prennent toutes les places.

**La sur-ligne se DÉRIVE comme la page la dérive.** La Contribution porte son
`sur` dans sa structure ; Salaires, prix, profits ne l’a pas — sa page la
calcule (`surDe(part)` = « Section » + le chiffre romain). Le générateur refait
donc ce calcul au lieu de laisser le champ vide : sans lui, le résultat disait
« Salaires, prix, profits — Influence des variations… » sans dire où c’est.
C’est le paramètre `surDe` de `wikiPages`, et c’est le seul endroit où une
particularité d’œuvre subsiste.

#### Vérifié

Requêtes menées de bout en bout par un **vrai clic** depuis l’accueil :
« soupière » → `#s=3`, section II, phrase retrouvée dans le texte servi à
250 px sous les barres ; « Repetitio » → `#s=5`, section IV, à 364 px. Les
quatre autres œuvres ne bougent pas — « surtravail » entrelace le Capital et
Salaires, « métaux précieux » le Capital, les Manuscrits et la Contribution,
« aliénation » le Capital, les Manuscrits et le Manifeste. **Wikisource
coupé** (requêtes avortées à l’interception), la recherche est celle d’avant :
dix résultats en cinq groupes, `pageerror` vide. Les **quatorze pages** qui
montent la coquille : coquille montée, champ câblé, zéro débordement, console
propre. Détecteur compté **avant et après en remisant** : identique
(17 constats sur la page, 0 erreur) — le changement est de la logique, pas du
rendu. `gen-seo --check` à jour et **idempotent**. **`shell.js?v=17`**
(102 références, toutes des `src=`).

### Le glossaire de Salaires, prix, profits (mission `salaire-prix-profit-glossaire`, sept. 2026)

**La mesure a précédé l’écriture, et elle a changé la question.** Les grands
concepts de ce texte — force de travail, surtravail, travail nécessaire,
plus-value, taux de plus-value, « prix du travail », taux de profit — ont
**tous déjà leur entrée** dans l’abécédaire, posée par le Capital. La question
n’était donc pas « quelles notions ajouter » mais « qu’apporte cette œuvre à
des entrées qui existent ».

**Arbitrage du propriétaire : les provenances ET trois entrées neuves.**
L’abécédaire passe de **81 à 84 notions** et de trois à **quatre œuvres**.

#### `GLOSS_SP` — quatrième source de l’abécédaire

Même motif que `GLOSS_MF` : la table sert d’abord l’infobulle de la liseuse
(le `glossary:` de `Reading.mount`, jusque-là vide sur cette page), et le
générateur la lit ensuite. Treize entrées, dont **dix portent le titre exact
d’une fiche existante** : elles n’en créent pas une seconde, elles lui ajoutent
une provenance.

- **`g` dit la SECTION**, et c’est le seul écart avec le Manifeste. Celui-ci
  affiche « le texte » ; dans un livre de quinze sections, cela ne situerait
  rien. La provenance affiche donc « Salaires, prix, profits · section VIII »
  et mène à `#partie=9`. Le générateur **échoue** si un `g` ne correspond à
  aucune section de `SP_STRUCT`.
- **`s` doit EXISTER dans le texte servi**, et c’est ce qui interdit une
  provenance de complaisance. « La forme-salaire » n’est donc pas dans la
  table : la notion est bien celle de la section IX, mais le texte ne la nomme
  pas ainsi — et « Le “prix du travail” », « Travail payé » et « Travail
  gratuit », qu’il nomme, disent la même chose.
- **Pas d’allemand sur les trois entrées neuves**, pour une raison propre à
  cette œuvre : **Marx l’a écrite en anglais**. Un allemand y serait la
  traduction d’une traduction. Les dix autres gardent le leur, canonique chez
  Marx indépendamment de ce texte.
- **La marge ne redéclare rien** : elle lit `GLOSS_SP` (filtré sur le `g` de la
  section courante) et résout l’adresse dans `NOTIONS_HREF`. Une notion sans
  page n’y paraît pas — les sections IV et XIV n’affichent donc aucune notion,
  et c’est juste.

#### Les trois entrées neuves, et pourquoi elles le sont

| notion | section | ce qu’elle ajoute |
|---|---|---|
| **L’offre et la demande** | IV | elles expliquent l’écart d’un prix à sa valeur, jamais cette valeur ; venant à s’équilibrer, elles cessent d’agir |
| **L’élément historique de la valeur du travail** | XIV | la valeur de la force de travail comprend un mode de vie traditionnel, donc elle varie — c’est ce qui laisse à la lutte une marge réelle |
| **L’abolition du salariat** | XIV | le mot d’ordre qui ferme le texte : les syndicats traitent les effets, l’abolition vise la cause |

Aucune n’a de page, et c’est le bon état : **le seuil d’une page-monde n’est
pas levé**. Elles vivent dans l’abécédaire, où le tri les range à O, E et A —
la clé ignore l’article de tête, vérifié.

#### ⚠️ LE SURLIGNAGE NE FRANCHIT PAS UNE BALISE EN LIGNE

`glFind` de reader-tools cherche dans un **nœud de texte**. La section IX écrit
« du travail <i>payé</i> » : la forme y est introuvable, et aucune relecture ne
le montre — seule la sonde l’a dit (douze formes surlignées sur treize). La
provenance reste à la IX, où le texte établit la distinction ; une seconde
forme fait poser l’infobulle aux sections XI et XII, où « travail payé » est en
clair. **Toute forme d’un glossaire de liseuse doit être cherchée dans le HTML
SERVI, tags compris, et non dans le texte dépouillé** — c’est la même famille
que les insécables de Roy.

#### Ce qui a suivi

`LIENS_FICHES` gagne son quatrième livre ; la boucle du maillage couvre la
page (bloc `NOTIONS:DÉBUT/FIN` et ligne servie `NOTIONS-SP`, huit notions qui
ont une page) ; `/a-propos` passe à **84** et « quatre-vingt-quatre » — la règle
tient toujours, **toute modification du glossaire y passe** ; le compte de
l’accueil suit tout seul (« 84 notions · 45 pages expliquées · 4 œuvres »), il
est dérivé. Le lexique reçoit sa note `_salaire` : ne pas y recopier ces
définitions.

**Un piège d’écriture, corrigé du même geste** : en factorisant la ligne servie
du Manifeste pour la partager, l’article est parti dans le gabarit et celui-ci
a rendu « Les notions de *Manifeste* ». L’article vit donc DANS la chaîne
(`du <i>Manifeste</i>` / `de <i>Salaires…</i>`). Deux substitutions dans un même
script dont la seconde échoue n’écrivent RIEN — mais le générateur, lui, avait
déjà tourné : le contrôle est de relire la page, pas de se fier au script.

#### Vérifié

Les **treize formes** surlignées au moins une fois, relevées sur dix sections
dans un vrai navigateur, réglage « Mots du glossaire » activé — zéro erreur.
Marge éprouvée section par section (VIII : plus-value, surtravail, taux de
plus-value, avec leurs adresses ; V : le « prix du travail », taux de profit ;
IV et XIV : aucune, faute de page). Abécédaire à **84 entrées**, les trois
neuves aux lettres A, E et O, leurs ancres présentes, leur provenance affichée
et cliquable ; provenances cumulées sur les entrées existantes (« Le Capital —
chapitres IV, VI, VIII, IX, XI, XVIII · Taux & profit · Salaires, prix,
profits · section VIII »). Recherche : les trois entrent dans l’index comme
`notion`. Contraste sur le rendu : **0 échec** — abécédaire 670 mesures
(minimum 4,14, le faux positif documenté), marge 136 à 1380 px et 88 à 375 px
(minimum 5,12), plus petit texte 11,52 px, aucune cible sous 24 × 24, **zéro
débordement**. Accueil mesuré **identique avant/après** (183 mesures, minimum
3,88, 8,96 px : caractéristiques antérieures de la page, pas une régression).
Les **quatorze pages** qui montent la coquille : console propre. Détecteur
mesuré **à commande identique dans les deux états** : aucun constat de plus,
0 erreur, et **un advisory de moins** — deux tirets cadratins de mes
définitions retirés, ce qui a fait retomber `index.html` sous le seuil de
saturation. `gen-seo --check` à jour et **idempotent**.

## Le XVIII brumaire entre au corpus (mission `dix-huit-brumaire`, sept. 2026)

Sixième œuvre servie, et la première du groupe « interventions ». Elle apporte
un registre que le corpus n’avait pas du tout : **l’analyse politique
concrète** — l’État, les partis, les classes en action — là où les cinq autres
sont d’économie ou de philosophie. Un lecteur qui sortait du *Capital* et
voulait voir Marx analyser une situation réelle n’avait rien.

- **Le texte** : traduction **Léon Remy**, telle que Wikisource la sert, parue
  en 1900 chez **Schleicher frères** dans un volume qui contient aussi *La
  Lutte des classes en France*. Domaine public : Léon Rémy est mort en **1910**
  (Wikidata Q18197824, vérifié). La page de titre servie imprime « Traduit de
  l’allemand par Léon REMY » — c’est cette graphie, sans accent, que le site
  reprend.
- **Huit sections** : la préface de l’auteur et les sept chapitres, chacun une
  sous-page de Wikisource, donc une section d’annotation à part (`#s=<g>`).
  40 000 mots.
- Page `oeuvres/18-brumaire.html` → `/oeuvres/18-brumaire` (le `path` de
  `bibliotheque.json` faisait déjà foi). Deux destinations d’emblée : le texte
  ET le dossier.

### ⚠️ MARX NE TITRE PAS SES CHAPITRES — et la page le dit

La source n’imprime qu’un **chiffre romain** en tête de chaque chapitre. Les
intitulés du sommaire, du bandeau et de la marge (« La tragédie et la farce »,
« La ligne descendante », « La machine d’État et la parcelle »…) sont donc
**écrits par ce site**, et la notice de source sous chaque chapitre l’écrit en
toutes lettres : « Marx ne donne pas de titre à ses chapitres : celui-ci est de
*Lire Marx*. » Un sommaire de « I, II, III… » n’aurait servi personne ; un
titre attribué à Marx aurait été un faux. Le même scrupule vaut pour le
manifeste de l’œuvre.

### Le nettoyage est PLUS SIMPLE ici, et il ne faut pas recopier celui d’à côté

Wikisource compose ici de **vrais titres** — un `<h2>` pour la préface, un
`<h3>` qui ne porte que le chiffre romain pour chaque chapitre. Le `clean()` de
cette page n’a donc rien à deviner parmi les blocs centrés, et compare une
**égalité** de titres normalisés (`d`), non une inclusion : `d` vaut « i » pour
le premier chapitre, et une inclusion aurait retiré n’importe quel titre
contenant cette lettre.

**C’est une chance, et elle se mesure** : le seul bloc centré du livre — « Hic
Rhodus, hic salta ! », au chapitre premier — est **en italique**, et la règle de
Salaires (« un titre de 1912 est composé en gras ou en italique ») en aurait
fait un titre. Les blocs centrés sont ici du CONTENU (`.br-centre`), y compris
le « FIN » de l’imprimeur au bout du chapitre VII. **Ne jamais recopier une
règle de nettoyage d’une page à l’autre sans avoir regardé la source.**

### Le dossier — cinq salles, et l’instrument est propre à ce livre

| salle | nature | ce qu’elle fait |
|---|---|---|
| I `#deriv` — Le cheminement | à lire | huit marches, d’un fait que personne n’explique à un État qui repose sur un sac de pommes de terre |
| II `#labo` — **Qui parle pour qui** | à manipuler | six forces politiques : ce qu’elle dit d’elle-même, ce que Marx montre, ce qu’il en résulte |
| III `#apres` — Ce que le livre a ouvert | à parcourir | trois acquis, quatre contresens, où l’argument se poursuit |
| IV `#chrono` — La chronologie | à parcourir | les dates que Marx retient lui-même, l’écriture, les éditions |
| V `#ressources` | à consulter | cinq liens vérifiés par leur CONTENU |

**L’instrument est l’apport propre de cette œuvre.** Le livre rapporte chaque
parti à sa base sociale : le parti de l’ordre (deux espèces de propriété), les
républicains du *National* (une coterie sans base), la Montagne, la société du
10 décembre, les paysans parcellaires, le prolétariat parisien. C’est ce que
personne d’autre du corpus ne permet de montrer, et c’est ce qu’un étudiant
vient chercher. La salle III dit que **« bonapartisme » n’est pas un mot du
livre** — zéro occurrence, mesuré — et que Marx y refuse expressément
*césarisme*.

**Les citations sont extraites PAR SCRIPT**, jamais recopiées : les six
blockquotes de l’instrument et les quatorze `data-q` des renvois viennent de
tranches relevées dans le texte servi.

### Le glossaire : douze entrées, dont huit neuves

`GLOSS_BR` est la **cinquième source de l’abécédaire**, après les deux
`CONCEPTS`, `GLOSS_MF` et `GLOSS_SP`. Quatre entrées portent le titre d’une
fiche existante et lui ajoutent une provenance (Lutte des classes, Prolétariat,
Bourgeoisie, Pouvoir politique) ; **huit sont neuves et d’analyse politique** :
le parti de l’ordre, la ligne descendante, la superstructure, le crétinisme
parlementaire, la société du 10 décembre, le pouvoir exécutif, les paysans
parcellaires, les idées napoléoniennes. L’abécédaire passe de **84 à 92
notions**.

Deux entrées ont été ÉCARTÉES faute de forme dans le texte servi, et c’est la
règle qui interdit une provenance de complaisance : **« Lumpenprolétariat »**
n’existe que dans une note du traducteur, et les notes ne sont pas servies (le
corps du texte dit « la Bohême » et « canaille ») ; **« Idées dominantes »**
n’y a aucune occurrence.

### ⚠️ DEUX CHEMINS, DEUX RÈGLES DE COMPARAISON — et c’est ce qui a failli tromper

Wikisource conserve les **retours à la ligne de la transcription page à
page** : le texte servi dit « Ils ne peuvent\nse représenter eux-mêmes ».
Deux mécanismes cherchent une citation, et ils ne comparent pas pareil :

- **`jumpToQuote`** (les renvois du dossier) normalise les blancs des deux
  côtés et travaille sur 40 caractères : un `data-q` écrit à plat fonctionne.
- **`locate()`** (les annotations, `#s=&q=`) fait un `indexOf` **exact** : une
  citation à plat n’y serait jamais trouvée. Ce n’est pas un défaut — une vraie
  sélection de lecteur produit la tranche du DOM, retours à la ligne compris.

Le contrôle du dépôt reproduit donc le chemin réel : `verif-citations.mjs`
gagne `dumpBrumaire()` (huit sous-pages, blocs de texte seulement, comme le
Manifeste) et vérifie les renvois de la page **après normalisation**, là où un
`data-q` d’essai reste comparé à la lettre. Vérifié : 14 renvois, 0 introuvable.
**Une sonde qui compare à plat un texte qui ne l’est pas rend des faux échecs
(10 sur 14 au premier jet).**

### Deux défauts ANTÉRIEURS trouvés par la mesure

1. **`.carte-sortie` n’existait dans aucune feuille partagée**, et **Salaires,
   prix, profits servait ses huit liens de notion en BLEU SOULIGNÉ, à 2,01:1**,
   depuis sa mise en ligne. Le Manifeste et les Manuscrits avaient chacun leur
   copie de la règle ; la page neuve, rien. C’est le défaut déjà payé sur
   `.lk`, sur `.rd-chip` et sur les douze liens de l’abécédaire : **changer le
   TYPE d’un élément change ce que l’agent utilisateur lui applique — vérifier
   `color` ET `text-decoration`.** La règle est montée dans `atelier.css`, le
   système de record, et la duplication du Manifeste a été retirée.
2. **`#partie=` ne ramenait pas à la liseuse.** Reçu alors que le dossier est
   ouvert — ce qui arrive dès qu’on clique un résultat de recherche sans
   quitter la page —, le hash chargeait bien le chapitre, mais derrière le
   dossier : le lecteur ne voyait rien changer. Corrigé sur cette page ; **les
   quatre autres ateliers ont le même défaut**, et c’est une correction d’une
   ligne à porter.

### Vérifié

Dans le **vrai Chrome**, contre un serveur qui imite Cloudflare (URL propres,
fichier avant dossier, 308) — et le port a d’abord été pris par un serveur
d’une autre session, dont les réponses passaient pour les miennes : le piège
déjà documenté.

Les **huit sections** chargées une à une : un seul `h2`, zéro résidu Wikisource,
zéro `[style]`, comptes de mots conformes. Sommaire à huit entrées avec les
chiffres romains, marge, reprise, progression, plein écran, tiroir sur les deux
espèces de nœud (emprunt, `aria-modal`, Échap, retour à la place exacte).
Deep-links `#partie=`, `#labo=`, `#deriv=`, les cinq salles. **Les douze formes
du glossaire surlignées** au moins une fois, relevées chapitre par chapitre,
réglage « Mots du glossaire » activé pour de vrai. **Le contrat d’annotation de
bout en bout** : `notesFor`, `statsFor`, la marge, le surlignage posé
(`mark.anno`), et le carnet qui montre le cahier, la citation, la note et son
lien `#s=8&q=` sans `.html`.

Contraste sur le rendu : **0 échec** sur sept états (114 à 155 mesures),
minimum **5,12**, aucun texte sous 11 px, aucune cible sous 24 × 24, **zéro
débordement horizontal** à 1380 comme à 375 px. Détecteur statique compté
**avant et après en remisant** : les cinq fichiers existants **identiques**
(atelier.css 41, manifeste 14, salaire 17, index 26, a-propos 5), la page neuve
**17 constats, 0 erreur** — toutes familles documentées, dont
l’`undersized-ui-text` à 7,04 px qui est le faux positif `clamp()` habituel
(mesuré au rendu : **21,12 px** à 1380, 14,08 à 375) et les `cramped-padding`
de `.relv` (conteneur à 0, colonnes à 26/18 px).

Les **quinze pages** qui montent la coquille : console propre, pied de page à
quatorze liens, zéro débordement. Recherche éprouvée de bout en bout —
structure (« La ligne descendante » → chapitre III et notion), plein texte
(« cauchemar », « Hégel remarque ») avec la sur-ligne « Chapitre I », et le
clic qui dépose sur la phrase (`#s=2&q=cauchemar`, défilement à 687 px).
L’entrelacement passe désormais sur **six** œuvres. Registre de la
bibliothèque : **pré-rendu et rendu JS identiques** (15 844 caractères).
Catalogue de l’accueil : six cartes, triées par année décroissante, images
servies. `gen-seo --check` à jour et **idempotent** ; `verif-citations` complet :
283 citations, **0 introuvable**. **`atelier.css?v=18`** (dix pages) et
**`shell.js?v=18`** (99 pages + les gabarits) — la règle : un actif mis en cache
qui change avec un balisage change d’URL.

### Ce qui reste pour cette œuvre

- **Le glossaire n’a pas de page-monde** : les huit notions neuves vivent dans
  l’abécédaire. « Les paysans parcellaires » et « Le pouvoir exécutif » sont les
  deux qui porteraient le mieux une page — la première a une figure évidente
  (le sac de pommes de terre), la seconde est le concept le plus discuté du
  livre.
- **Le `#partie=` des quatre autres ateliers** : même correction d’une ligne.
- *La Lutte des classes en France*, même traducteur et même volume de 1900,
  est **libre et absente du corpus** : c’est le pendant direct de ce livre, et
  elle s’ajouterait sans nouvelle mécanique.

## Le glossaire se lit à trois profondeurs (mission `glossaire-pilote`, oct. 2026)

Demande du propriétaire : reprendre toutes les pages du glossaire pour
qu'elles servent d'abord le lecteur qui cherche une définition, et que
l'écriture « fasse moins IA » : claire et pédagogique, comme un cours de
philosophie, un peu de style et pas davantage. Mesuré avant : 45 pages,
82 000 mots, **393 tirets cadratins**, **53 tournures « n'est pas… mais »**,
et la première phrase de la page la plus lue en était une (« n'est ni une
croyance ni une erreur : c'est… »). Ordre arbitré : **une page pilote (le
fétichisme), puis les autres par vagues d'agents**.

**`glossaire/mondes/CHARTE.md` est la règle d'écriture de toutes ces
pages** (noindex, comme tout le dossier). Elle fixe l'ordre de la page, le
ton (« on », un « nous » seulement pour prendre position, phrases de
longueur variée, une idée par paragraphe, définir avant d'employer), la
liste des tics interdits (tiret cadratin, fausse opposition, clôture qui
répète, triades par habitude, vocabulaire de remplissage, gras), et la
liste de contrôle avant de rendre une page. **Elle remplace, pour ces
pages, le registre « mémoire » de Fabio** (phrases longues, un connecteur
par phrase) : appliqué par un modèle à 45 pages, ce registre produisait
précisément l'impression de texte généré.

### Le gabarit (`pageMonde` dans gen-seo.mjs, classe `nt--tete`)

Une page qui porte `meta.enbref` passe au nouveau gabarit ; les autres
gardent l'ancien **au pixel près** (vérifié : seul le `?v=` de notion.css
change dans leur HTML). Le nouveau :

- **« En bref »** (`enbref`, 50 à 85 mots, remplace `chapo`) en tête, sur la
  surface d'emphase de la maison ; sa première phrase commence par le nom
  de la notion et la définit (c'est la phrase qu'un moteur peut reprendre) ;
- **« Ce qu'il faut retenir »** (`retenir`, 4 ou 5 phrases complètes) ;
- un sommaire « L'essai, en six questions » avec **le temps de lecture de
  chaque section** (230 mots/min) ;
- dans l'essai : **titres en question**, `p.nt-lead` qui y répond en une ou
  deux phrases (titres + réponses = l'argument), `div.nt-ex` pour
  l'exemple développé, `div.nt-cs` pour un contresens (« On lit souvent » /
  « Ce que dit le texte ») ;
- **« Vérifier sa compréhension »** (`questions`, `<details>`), avant
  l'appareil.

**La tête sort de la colonne** (`header.nt-tete`, premier enfant de
`.nt-grid`) pour passer AVANT la scène sur téléphone ; au-dessus de 1100 px
une grille à zones (`"tete monde" "col monde"`) la garde en haut à gauche,
la scène tenant la colonne de droite. Le générateur **refuse** une page
réécrite qui garde un tiret cadratin (prose, `source.cite`, légendes),
une citation liée dans `meta.json` (invérifiable), ou qui n'a pas ses
`retenir` et `questions`.

Pièges payés :
1. **`align-self:start` réduit un élément en position FIXE à la hauteur de
   son contenu** : posé pour la grille, il faisait tomber la scène plein
   écran (le travail aliéné) à 0 px. Neutralisé sous `.nt--plein`. Testé en
   convertissant temporairement cette page, puis restaurée.
2. **Avec la tête dehors, le voile de l'architecture « plein » passe de la
   colonne à la tête** : la colonne, peinte après, l'aurait posé par-dessus
   le titre.
3. **Sous 1100 px, la bande collante couvrait les ancres du sommaire**, sur
   TOUTES les pages-monde depuis `vivant-sur-mobile` : la marge d'ancrage
   compte maintenant la bande, et une ombre pleine bouche l'interstice de
   8 px où le texte apparaissait au-dessus d'elle.

### La scène devient une figure à la demande (même mission, 2e passe)

Retour du propriétaire sur le pilote : « il faut repenser l'animation, voire
la faire disparaître, l'UI UX doit être la priorité ». Trois options
posées (figure à la demande, image fixe seule, scène gardée en marge) ;
**arbitré : la figure à la demande**. Sur une page réécrite :

- **plus de scène collée qui bouge pendant qu'on lit**, ni colonne collante
  au bureau ni bande collante sur téléphone. La scène est une
  `figure.nt-fig` posée après « Ce qu'il faut retenir », immobile (l'image
  fixe) ;
- **« Voir la scène »** charge Three.js et la scène AU PREMIER GESTE
  (rien avant : 148 Ko de moins au chargement) et la joue d'un trait,
  g de 0 à N, environ 3,6 s par étape — la même chorégraphie qu'au
  défilement ; une barre d'étapes (I à VI, comme les sections) y va
  directement, un bouton met en pause (WCAG 2.2.2). Sous reduced-motion,
  on saute d'étape en étape. La légende de l'étape s'écrit sous la figure ;
- **le sommaire passe en colonne collante à droite au-dessus de 1180 px**
  et marque la section qu'on lit (`aria-current="location"`) ; en dessous
  il reste dans le flux, après la figure ;
- `capture-monde.mjs` charge la scène par `window.__ntFig.charger()`.

**La règle « la colonne de texte ne bouge jamais » devient, sur ces pages :
rien ne bouge sans qu'on l'ait demandé.** Les pages non réécrites gardent
l'ancien comportement (scène pilotée au défilement) jusqu'à leur tour.

Pièges : la grille hérite d'un `gap` de 1100 px (`clamp(28px,4vw,64px)`)
qui posait 57 px entre la figure et l'essai — `gap:0 56px` ; et le bouton
« Voir la scène » disparaît au chargement : le focus passe au bouton de
lecture, sinon il tombe sur `<body>`.

**Reste par page** : les 23 scènes « plein » visaient à gauche du sujet
pour laisser la place au texte ; dans une figure le sujet peut être
décentré. À vérifier à la réécriture de chacune (CHARTE.md, « La
figure »).

### Une direction artistique par page (même mission, 3e passe)

Demande du propriétaire : « une véritable DA à la page, fond animé,
correspondant au propos, des photos au besoin ». Le système est générique
(`meta.da`, CHARTE.md « La direction artistique de la page ») ; le
fétichisme reçoit **la vitrine** :

- **en tête, une vitrine de tailleur d'Eugène Atget**, avenue des Gobelins,
  1925 (Metropolitan Museum, domaine public, notice Commons vérifiée) : des
  costumes sans tête portent leur prix épinglé sur la poitrine (« 225 »,
  « 32 F »), la rue se reflète dans la vitre. Photo dans la moitié droite,
  fondue à gauche sous le titre ; **un reflet traverse la vitre une fois à
  l'arrivée** (le seul moment écrit de la page, coupé sous reduced-motion) ;
- **deux planches** dans l'essai : la nef de l'Exposition universelle de
  Londres, 1851 (calotype, exemplaire de W. H. Fox Talbot), à la fin de la
  section sur « la région nuageuse du monde religieux » ; le mois de mars
  des *Très Riches Heures* (musée Condé, domaine public), en couleur, à la
  fin de la section des sociétés sans fétiche ;
- **la lumière d'ambiance** (`.nt-ambiance`, fixe, derrière tout) : chaude
  (la vitrine) par défaut, elle passe à **l'aube** quand le lecteur entre
  dans la section V, celle des sociétés où l'on voit pour qui l'on
  travaille, en écho à la lumière froide de la scène. `monde-driver.js`
  pose `body[data-lumiere]` depuis la section courante ; fondu de 1,8 s.

Pièges : **mesurer le contraste d'un texte posé sur une photo** demande de
masquer le texte, de photographier et de lire le pixel le plus clair sous
lui (la sonde ordinaire compare au premier fond opaque, c'est-à-dire au
noir du bandeau) ; le fil d'Ariane, sur le haut clair du cliché, prend une
pastille sombre sur téléphone. Et une **pastille arrondie fausse la
mesure** : ses coins laissent voir la photo dans le rectangle mesuré.
Le détecteur relève deux « side-tab » sur l'icône de pause, dessinée avec
deux bordures : faux positif.

### Le fond s'anime, la scène descend (même mission, 4e passe)

Deux retours du propriétaire : la scène « plutôt tout en bas de la page »,
et « il faut toujours réfléchir à un fond pertinent ; un dégradé noir, je
n'aime pas ; fais une animation dans le fond », en partant au besoin du
fond étoilé de GEO Invader (`~/Desktop/atum-geo/src/marketing/InvaderField.tsx` :
des sprites en points, certains s'allument et un mot monte).

- **La figure est en bas** : après « Vérifier sa compréhension », sous un
  titre propre (`meta.monde.titre`). La grille n'a plus de zone `fig`.
- **`glossaire/fond.js`, le fond animé** : un canevas fixe dans
  `.nt-ambiance`, sous les teintes de lumière. Un champ clairsemé d'objets
  en points (« constellation ») qui défile à 0,22 de la page (profondeur)
  et danse en sinusoïdes lentes. Toutes les 1,5 à 2,8 s, un objet HORS de
  la colonne de texte s'allume et son mot monte. **Pour le fétichisme : les
  marchandises, et leur prix ; à la section V, le travail** (la même
  bascule que la lumière, lue sur `body[data-lumiere]`). La danse vient du
  texte : la table « se livre à des caprices plus bizarres que si elle se
  mettait à danser ».
- Lecture d'abord : derrière la colonne (et le sommaire, et la tête, à
  44 px près), le champ tombe à 5 % d'opacité et rien ne s'y allume ; sur
  téléphone, où la colonne prend toute la largeur, il n'est presque plus
  qu'une texture. Sous reduced-motion, une image fixe. Boucle arrêtée si
  l'onglet est masqué ; canevas plafonné à DPR 1,5 ; mesuré à 61 images/s.
- Les motifs sont une bibliothèque (`MOTIFS`) que les pages enrichissent.
- **Le survol (souris seulement) : le regard lève le voile.** Le curseur
  porte une faible lanterne qui éclaire les objets voisins ; l'objet le plus
  proche (92 px) prend la lumière froide et montre le travail qui l'a fait
  (ses mots `aube`) à la place de son prix. Rien sur la colonne de texte,
  rien au doigt. ⚠️ Effet codé et sans erreur, mais PAS ENCORE VÉRIFIÉ À
  L'IMAGE (le clip de capture de puppeteer prend des coordonnées de
  document : la sonde a photographié le haut de page).

### `verif-citations.mjs` vérifie enfin le glossaire

Le contrôle « 0 introuvable » ne couvrait que les chapitres et les
commentaires : **les 45 pages du glossaire n'étaient vérifiées par aucun
outil**. Chaque page se vérifie maintenant contre le texte de SON œuvre
(`meta.source.work` : Capital ou Manifeste ; les Manuscrits, sans texte en
cache, sont signalés « non vérifiés »). `node tools/verif-citations.mjs
FETICHISME` pour une page, `--corriger` pour réécrire à la lettre. **Au
premier passage, neuf citations étaient introuvables sur six pages en
ligne** (appendice de la machine 1, fétichisme 1, force de travail 1,
forme-valeur 2, législation sanglante 3, valeur d'usage 1) : la liseuse ne
retrouvait pas ces passages. Celle du fétichisme est réparée ; les autres
le seront par la réécriture de leur page.

### Vérifié (pilote)

25 citations, 0 introuvable. Contraste sur le rendu 0 échec à 1440 et
390 px (140 mesures, minimum 5,68, plus petit texte 11,52 px), aucune
cible sous 24 px, zéro débordement, console propre, scène qui joue aux deux
largeurs, ancre du sommaire posée sous la bande sur téléphone. Détecteur :
0 constat sur la page ; notion.css +2 `overused-font` (Fraunces des numéros,
DA documentée). `gen-seo --check` à jour.

### ✅ Les 45 pages sont réécrites (oct. 2026, six vagues d'agents)

Le pilote validé, les 44 autres pages ont été réécrites par vagues de
quatre à huit agents, chacun dans sa copie de travail (`isolation:
worktree`), sur une consigne commune (scratchpad de la session, non
versionnée) qui renvoie à `CHARTE.md` et au pilote. Chaque agent ne
committait QUE son dossier `glossaire/mondes/<notion>/` ; le coordinateur
cherry-pickait sur une branche `glossaire-vague-N`, régénérait, relisait
(captures à 1440 et 390 px, `verif-citations`, détecteur), puis fusionnait
dans `main`. **Toutes les pages portent `enbref`, une vitrine d'archive, un
fond animé et une figure à la demande ; 1 201 citations, 0 introuvable.**

Ce que les vagues ont appris, et qui vaut pour toute page future :

- **Le titre de section enveloppe son texte** (`span.nt-sec-t` dans les
  trois gabarits de gen-seo) : `h2` est en flex, et un `<i>` au milieu d'un
  titre en faisait un élément à part qui ne passait plus à la ligne
  (débord de 5 à 7 px à 390 px).
- **Pas deux fois la même image** : la gravure de Homer « Bell-Time » a
  servi deux fois, l'une a été retirée. Relire les `"lien"` déjà pris avant
  de choisir.
- **Les agents ont corrigé des erreurs de fond de l'ancienne version**, et
  plusieurs étaient en ligne depuis des semaines : la subsomption « absente »
  du Livre I (voir plus haut), la proportion des fondeurs (quatre fondeurs,
  deux casseurs, un frotteur), la place de « Le capital n'a point inventé »
  (ouverture de la partie II du ch. X), la forme-salaire au ch. XIX et non
  XVII, la lettre de Carlisle au ch. XI et non X. **Une réécriture est aussi
  une relecture.**
- **La pastille sombre du fil d'Ariane sur téléphone fausse les sondes** :
  masquer le texte masque aussi la pastille, et l'on mesure 1,5 à 3:1 sur la
  photo nue. Vérifier à la capture.

Reste, à arbitrer : trois « En bref » à 88-90 mots (plafond de 85).

**Finitions (même mois, branche `glossaire-finitions`).** Les deux planches
trop petites sont remplacées : la poule de Grandville par le scan de Nancy
(1 150 px au lieu de 734), le décret de 1789 — un 530 px agrandi — par la
gravure de Monnet et Helman de la nuit du 4 août (Carnavalet, CC0). Et douze
scènes 3D ont été reprises après MESURE de la luminance des 45 images fixes
(moyenne, cinquième bas, part de pixels presque noirs — un script puppeteer
qui dessine l'image dans un canevas) :
- cinq simplement sous-exposées : `toneMappingExposure` 1,02 → 1,75
  (législation sanglante, appendice, force productive, corvée, travailleur
  collectif) ;
- sept reprises scène par scène, une par agent, sous une consigne qui
  interdisait de toucher à la chorégraphie : **la bande noire du bas venait
  presque toujours d'un plateau de table qui s'arrête dans le champ**, avec le
  vide de la couleur d'effacement dessous. On la remplit (plateau prolongé
  sous l'objectif, façade de comptoir, tablier à tiroirs) plutôt qu'en
  éclaircissant. Besoins a reçu un vrai dehors (ciel peint au canevas,
  châssis), travail mort et vivant un mur émissif derrière la masse, un
  contre-jour et un environnement de reflets pour que le fer soit du métal.
  Le sceau d'or du surtravail a pris un léger émissif : sans environnement,
  un métal ne rend rien. Toutes les scènes reprises sont à ≥ 25 de moyenne et
  ≥ 27 au cinquième bas ; législation sanglante et appendice restent les plus
  sombres, et c'est voulu (la forge refroidie, l'atelier sans lumière du
  jour).

### Ce qui reste

- Les vidéos explicatives : idée discutée, pas commencée. Faisables par
  programme (scène + titres + ffmpeg), mais la voix est le vrai problème
  (les voix du Mac sonnent robotiques), et Cloudflare Pages limite un
  fichier à 25 Mo : YouTube serait l'hébergement.

## La page-pilier sur l'homme : `/karl-marx` (mission `karl-marx`, sept. 2026)

Question du propriétaire : « comment progresser sur les requêtes “marx” et
“karl marx” ? ». Mesuré dans Search Console avant d'écrire une ligne : sur
trois mois, **zéro impression** sur ces deux requêtes exactes — dix-sept
variantes longues seulement, et « lire marx » seule apporte les clics. La SERP
française de « karl marx » demande une **biographie**, des livres, des vidéos,
et pose quatre questions (« quelle théorie », « idée principale », « pourquoi
contre le capitalisme », « quelle philosophie »). Le site n'avait **pas une
page sur l'homme** : aucune URL ne répondait à la requête.

Consigne : « tout donner, la plus belle page du site (3D, animation, vidéos,
effets au scroll, mouvement du fond) et la plus pertinente ». **Une première
version** (un seul fond 3D sous des sections de texte) a été **refaite le
lendemain** sur retour du propriétaire : « je pensais partir sur un modèle
100 % original, aller chercher des images de Marx, animer le site par
section, pas seulement un fond avec du texte » — référence : microsoft.ai.
Arbitrage rendu sur trois partis : **« huit tableaux »**, avec les photos
récentes des lieux (CC BY-SA, créditées).

### La forme : des tableaux, portés par les archives

`karl-marx.html` à la racine → `/karl-marx` (page-FICHIER, sans slash). CSS
et JS **inline** (la page n'est jamais mise en cache : pas de piège `?v=`).

- **Le héros : le visage qui vieillit.** Cinq portraits authentiques (dessin
  vers 1836, Richard Beard mai 1861, Margate mars 1866, avec sa fille Jenny
  1869, Mayall 1875), **recadrés carrés et alignés sur les yeux**
  (`assets/img/marx/face-*.webp`, 800 px), fondus par la POSITION sur une
  course de 320vh à scène collante ; l'année géante et le cartel suivent
  l'image, la règle « 1818 ——— 1883 » avance, le texte s'efface en route.
  Sur téléphone il n'y a pas de course : on montre le dernier portrait.
- **Sa vie : huit tableaux** (`.tb`), chacun une **scène plein écran
  épinglée** (`.tb-stage`, sticky) que l'archive occupe et que **le texte
  traverse** (`.tb-copy`, un feuillet translucide en marge négative). Trois
  espèces de scène : la **photographie** (cover, moitié droite, développée par
  `clip-path` + échelle sur `--rev`), le **document** (page de titre entière,
  posée comme une feuille, jamais rognée : `object-fit:contain`), la
  **séquence** (plusieurs images fondues sur `--q`, cartel qui suit —
  Londres, six images). Plus un tableau **typographique** (Cologne 1842 : la
  phrase de la préface de 1859 s'encre mot à mot), et **la carte de l'exil**
  (tableau 7, voir ci-dessous). Une seconde figure (`.tb-fig--b`, Engels 1845, le manuscrit de
  1846) glisse au bord à `data-at`. L'année géante en contour (`.tb-year`)
  glisse à l'entrée. Sous 900 px la scène est une bande collante de 52 vh et
  le feuillet passe dessus, même geste.
- **Les images** viennent de Wikimedia Commons (`assets/img/marx/`, WebP) :
  domaine public pour les portraits, le Manifeste 1848, les *Annales*, le
  numéro rouge de la NRZ du 19 mai 1849, le tableau de Perov ; **CC BY-SA
  pour trois lieux** (maison de Trèves — Lutz Hartmann ; Dean Street —
  Spudgun67 ; Highgate — P.-Y. Beaudouin), **créditées avec lien sous
  l'image**. Chaque cartel porte la provenance et la licence. Ce qui n'existe
  pas : aucune photo de Marx jeune (le portrait de 1836 est un dessin).
- Le reste — six idées (feuillets qui se posent), l'œuvre dans l'ordre (fil
  et lumière), trois vidéos `youtube-nocookie` posées au clic (rien ne charge
  avant), les portes d'entrée, sept questions calées sur celles de Google, la
  dernière page — est inchangé de la première version, et les sections de
  lecture arrivent en glissant (`--up`).

**Les citations mènent au passage** (« critique rongeuse des souris », « dire
mon mot sur les soi-disant intérêts matériels » → préface de 1859,
`#s=1&q=`), relevées dans le texte servi, insécable comprise.

### La carte de l'exil (refaite le 28 sept. 2026, sur demande : « plus cohérente avec la DA, plus détaillée, plus belle, caméra repensée »)

**La carte est DESSINÉE AU CANEVAS, et la 3D ne fait que la poser sous la
bougie.** Une seule texture (3450 × 2400, `dessine()` dans la scène) dans la
langue du site : parchemin brun-nuit vignetté et grainé, ondes de mer à peine
là, graticule au degré avec ses longitudes et latitudes, **les côtes et les
fleuves de Natural Earth** (1:10 M, domaine public) avec trois anneaux de
hachures côtières côté mer, une ombre intérieure côté terre et un semis
oblique sur le sol ; les fleuves par rang, nommés **une fois chacun, en
Fraunces italique le long du cours** ; les mers en capitales espacées, les
pays **de l'époque** (Royaume de Belgique, Prusse rhénane, États allemands…),
l'itinéraire entier en pointillé rouge, les villes en cercle gravé, une rose
des vents en mer du Nord, un cartouche dans l'Atlantique. Les polices sont
attendues (`document.fonts.load`) avant de dessiner.

- **`tools/carte-exil.mjs`** dérive `assets/img/marx/carte-exil.json` (86 Ko)
  des GeoJSON de Natural Earth : découpe Sutherland-Hodgman sur l'emprise
  (lon −7 → 16, lat 46,5 → 56,5), simplification Douglas-Peucker, fleuves
  renommés en français (Rhein/Rhine → Rhin, Mosel → Moselle, Maas → Meuse,
  Schelde → Escaut…). Pas une étape de build. ⚠️ **Douglas-Peucker sur un
  anneau FERMÉ a une corde nulle** (premier et dernier points confondus) :
  toute distance tombe à zéro et l'anneau entier se réduit à deux points —
  la Grande-Bretagne avait disparu. On prend alors la distance au point.
- **La route lumineuse est un TUBE** (`TubeGeometry`, rayon 0,011,
  `setDrawRange` par segment) : une `Line` fait un pixel quoi qu'il arrive et
  se perdait sous le pointillé. Les villes déjà parcourues (Trèves, Bonn,
  Berlin, Cologne) restent allumées à demi.
- **Les halos sont des sprites additifs SANS test de profondeur** : centrés à
  ras du plan, leur moitié basse passait sous la carte et le test la coupait
  net — un rectangle clair sous chaque lampe, vu au zoom seulement.
- **La caméra est une plongée cartographique** (`poseAt`, 56° du plan,
  jamais au ras du papier) : plan large sur toute la route, chaque station à
  distance moyenne (on lit les côtes, les fleuves, les noms), de la hauteur
  prise en vol, et **un recul final** sur tout l'exil, de Paris à Londres.
  Le sujet vit à droite du feuillet : visée décalée de 30 % de la distance,
  plafonnée à 2,2. La course du tableau vaut 3,2 scènes.
- **Sur téléphone, le texte passe SOUS la bande épinglée** (z-index inversé,
  comme sous un en-tête fixe) : la carte reste visible pendant qu'on lit.
  Vaut pour les huit tableaux.
- La légende dit la source : « côtes et fleuves d'après Natural Earth ».

### Ce qui est DÉRIVÉ par `gen-seo.mjs`

`KARL-MARX:LIVRES` (le catalogue par année, lien vers l'atelier si
`available`), `KARL-MARX:PORTES` (les œuvres à `reading.entry`, avec leur
rayon), `KARL-MARX:LD` (`ProfilePage` + **`Person`** Q9061 avec dates, lieux,
portrait, Engels Q34787 + `BreadcrumbList`), **le FAQPage** (même balisage
`#questions` que l'accueil — la dérivation est une boucle sur les deux
fichiers), le pied de page (« Qui était Karl Marx »), le sitemap (0.9),
l'index de la recherche. Sidebar : entrée « Karl Marx » sous l'accueil
(`data-act="marx"`, `shell.js?v=19`) ; lien depuis la FAQ de l'accueil ;
`og:image` d'À propos corrigé (il pointait un `.jpg` inexistant).

### Pièges payés

1. **Un tableau doit être PLUS HAUT que sa scène**, sinon la course
   `r.height - stageH` est négative et `--q` s'inverse : l'exil, au texte
   court, montrait Londres dès l'entrée. Le feuillet en marge négative ne
   compte pas pour la hauteur → `min-height` sur `.tb` (1,7 scène, 2,6 pour
   la carte).
2. **`inset:auto` écrit APRÈS `top` remet `top` à `auto`** (la bande mobile
   ne collait plus). L'ordre des déclarations compte.
3. **Une `CanvasTexture` est lue comme LINÉAIRE** quand la sortie est en sRGB
   (three r137) : la carte rendait presque noire → `texture.encoding`.
4. **`figure` porte 40 px de marge d'agent utilisateur** : 14 px de
   débordement à 390 px, trouvés par une sonde qui liste les éléments dont le
   bord droit dépasse le viewport.
5. Dans la première version : la scène fixe vivait dans `#vie`, donc APRÈS le
   héros dans le document, et à `z-index:0` elle se peignait par-dessus lui
   (titre et portrait invisibles) ; et le contexte de `main.wrap` passait
   devant le pied de page (`.lm-foot{z-index:2}`). Les deux règles restent.
6. **Le `sed` de bump `shell.js?v=` a touché CLAUDE.md** — exclure la
   documentation du remplacement.
7. **`?width=` de Commons est une demande, pas une garantie** (déjà noté),
   et le crop des visages se juge à la planche-contact : deux recadrages ont
   été refaits après l'avoir vue (1836 trop serré, 1869 décalé).

### Vérifié

Dans le **vrai Chrome** (la pane masquée gèle rAF, animations et scène) :
chaque tableau photographié à 2, 35 et 70 % de sa course, à 1380 et 390 px ;
contraste sur le rendu **0 échec** hors les années décoratives en
`color:transparent` (faux positif de sonde, `aria-hidden`), aucune cible sous
24 × 24, aucun texte sous 11 px, **zéro débordement** aux deux largeurs,
console propre ; reduced-motion : pas de Three, tout à l'état fini ;
`gen-seo --check` à jour et idempotent. Détecteur : familles documentées
seulement (`clamp()` non résolu sur les mots du titre, scènes plein cadre).

**Reste** : demander l'indexation dans Search Console après déploiement, et
reconsulter dans quelques semaines les impressions sur « karl marx » et ses
variantes. Le goulot reste l'autorité — cette page donne enfin une URL qui
répond à la requête, elle ne crée pas de liens entrants.

## Conventions de travail

- **Une mission par session.** Une demande utilisateur = un objectif clair,
  une branche dédiée nommée d'après l'objectif (`homogene-manuscrits`,
  `atelier-css-shared`, `shell-partage`, `sortir-accueil`, …), un seul
  commit clair par mission sauf raison explicite (et explicitement
  consentie : sous-commits incrémentaux quand le risque est élevé).
- **Branche depuis `main` quand `main` contient déjà le prérequis.**
  Quand le prérequis est sur une branche non encore mergée, il est
  acceptable de brancher depuis cette branche (sous-mission dans la
  chaîne) — on documente la lignée dans le commit.
- **Périmètre strict.** Ne pas profiter d'une mission pour refactor le
  reste du dépôt. Si une mission dit « ne modifier que tel fichier »,
  s'y tenir.
- **Vérifier avant de commiter.** Si la mission touche au visuel ou au
  comportement client, ouvrir la page concernée dans un navigateur
  (`python3 -m http.server` à la racine) et tester réellement les chemins
  critiques (onglets, liseuse, fetch local, console sans erreur).
  Demander une confirmation utilisateur entre sous-étapes risquées.
  **Pour toute page dotée d'onglets, tester explicitement le
  chargement direct sur chaque onglet (pas seulement après un clic)**
  — voir le bug récurrent documenté plus haut.
- **Garde-fous permanents** :
  - rester statique (pas de build, pas de dépendances obligatoires) ;
  - ne pas casser la coquille applicative encore inlined dans
    `capital-1.html` (auth, forum, modération, RGPD, recherche) ;
  - aucune clé secrète dans `config.js` ;
  - ne passer une œuvre en `available` que lorsqu'elle fonctionne pour
    de vrai ;
  - **dans `SHELL.auth`, ne jamais `await` un appel Supabase à
    l'intérieur d'un callback `onAuthStateChange`.** GoTrue v2 tient
    un verrou interne pendant le callback ; un `await c.from(...)` ou
    `await c.auth.xxx()` à l'intérieur attend la libération de ce
    verrou et provoque un deadlock (pastille figée sur « Se
    connecter », modale qui ne reflète jamais la session). Synchroniser
    l'état + rendre tout de suite avec l'e-mail, puis différer toute
    requête (typiquement `loadProfile()`) via `setTimeout(fn, 0)` et
    re-rendre quand le résultat arrive.

## Conventions de données

- **`public_notes.work` = id de bibliothèque.** Toute nouvelle ligne
  insérée dans la table `public_notes` doit utiliser comme `work`
  l'id défini dans `oeuvres/bibliotheque.json` (ex.
  `manuscrits-1844`, `capital-1`). C'est ce qui permet à la Place
  publique partagée (`SHELL.forum`, modale ouverte depuis n'importe
  quelle page) de résoudre le titre, le statut et le chemin de la
  page d'atelier sans dépendre d'un mapping ad-hoc.
- **Alias hérité `'capital'` → `'capital-1'`.** Les premières lignes
  écrites par `capital-1.html` portaient `work='capital'`. Cet alias
  est codé en dur dans `SHELL.forum` (et seulement là) pour couvrir
  ces lignes historiques. Toute autre œuvre doit s'aligner sur son id
  de bibliothèque dès le premier `INSERT`.

## Les renvois vers Lire Debord (mission `renvois-debord`, sept. 2026)

Le site frère `liredebord.com` renvoyait déjà à Lire Marx (son pied de page) ;
l'inverse n'existait nulle part. Les renvois sont posés là où ils servent la
lecture, et seulement là :

- **Bloc « Chez Debord »** dans l'appareil des pages de notion (pleine largeur)
  et dans la marge des pages de chapitre. Table **ÉDITORIALE** `DEBORD_NOTIONS`
  / `DEBORD_CHAPITRES` dans `tools/gen-seo.mjs` (Lire Debord est un autre
  dépôt, rien n'est dérivé). **Une thèse n'y entre que si SA page (« D'où elle
  vient ») dit elle-même reprendre ce passage de Marx** — vérifié thèse par
  thèse : fétichisme (35, 36, 67), travail aliéné (10, 30, 31), propriété
  privée (17), prolétariat (26), idées dominantes (24), valeur d'usage (46,
  47), loi tendancielle (47), travail mort (2), accumulation (34) ; chapitre I
  (1, 35, 36), chapitre XXXIII (4). La glose paraphrase le commentaire de
  Lire Debord — Debord est protégé jusqu'en 2065, on ne le cite pas. Une clé
  sans page fait échouer la génération.
- **Pied de page** : « Lire Debord, le site frère » dans la colonne « Le site ».
- **À propos** : un paragraphe dans « Qui le tient », qui dit pourquoi les
  deux sites se répondent (le Spectacle s'ouvre en détournant l'incipit du
  *Capital*).

Pas de `nofollow` : c'est un site frère, le lien est voulu. Toutes les URL de
thèse vérifiées en 200. Pour en ajouter une, relire d'abord la section « D'où
elle vient » de la thèse sur liredebord.com.

## La PR GEO Invader n° 5 annulée (oct. 2026)

La PR #5 (« en-tête de 16 pages », fusionnée le 22 octobre) a été relue
après sa mise en ligne, puis **annulée en bloc**. Elle raccourcissait des
titres et des descriptions jugés trop longs, mais :

- elle avait publié **deux titres coupés au couteau**
  (« … ce qu'elle est » | », « … du Capital | Lire ») ;
- elle modifiait **sept pages générées** par `gen-seo.mjs` (les cinq
  commentaires, `agregation-2027`, `glossaire/fetichisme`) : `--check`
  passait au rouge, et la prochaine régénération aurait tout remis en
  silence. Sur une page générée, le titre et la description se changent
  dans `meta.json`, et la description y alimente AUSSI l'index de la
  recherche du site : la raccourcir appauvrit la recherche ;
- elle posait une canonique et une description sur trois pages en
  `noindex` (`404`, `hors-ligne`, `jeu/jouer`), où elles ne servent à rien
  — la canonique de la 404 désignait `/404` ;
- surtout, elle **retirait les repères précis** (« Préface de 1859 »,
  « chapitre 7 », Bentham, Roy, Laura Lafargue, « 1818-1883 », « par où le
  lire », le titre alternatif « Salaire, prix et profit ») pour gagner
  quelques caractères. Une description longue est **tronquée à
  l'affichage, pas pénalisée** ; ces repères sont ce qui fait trouver et
  citer la page.

Seul changement repris : le titre du XVIII brumaire, qui adopte la graphie
cherchée (« Le 18 Brumaire de Louis Bonaparte — Marx, texte intégral »,
`og:title` aligné ; « XVIII brumaire » reste dans la description et le
`Book`). Règle pour les prochaines PR automatiques : refuser toute
modification d'une page générée, toute balise ajoutée à une page en
`noindex`, et toute réécriture qui perd un nom, un nombre ou un titre.

## L'AFFICHAGE : TROIS MODES, UN FOND, DES GESTES (mission `affichage`, oct. 2026)

Demande du propriétaire, après la même refonte sur le site frère Lire Debord :
« la même chose » pour Lire Marx, adaptée à son propos. Un socle commun
(commit `85b9789`), puis sept missions en parallèle (coquille, ateliers,
glossaire, accueil, scènes, fond, gestes), chacune dans son worktree, puis la
fusion sur la branche `affichage`. Rien n'a été copié de Lire Debord sans être
repensé : les deux dépôts divergent librement.

### Les trois modes, et pourquoi ceux-là

- **bougie** — « la pièce à la bougie » : la DA de toujours. C'est le `:root`
  de chaque page ; **rien n'y a changé**, sauf des défauts corrigés.
- **jour** — « le jour sur la liasse » : le même bureau, volets ouverts. Le
  papier crème des manuscrits, l'encre ferro-gallique, **l'or devenu ocre**
  (un or ne se lit pas sur du clair), le rouge assombri.
- **edition** — « l'édition de 1872 » : le papier de la traduction Roy que la
  liseuse sert, revue par Marx ; le noir d'imprimerie et le rouge de
  rubrique ; **plus d'or** (un imprimé n'en a pas : l'or devient le bistre
  d'une gravure), **aucune lueur, aucun halo**, chiffres elzéviriens sur la
  prose. C'est le mode de la LONGUE lecture : plat et calme. Une lueur
  « bougie » n'a rien à y faire, et toute nouvelle lueur doit s'y éteindre.

« Automatique » suit le système : clair → jour, sombre → bougie. **C'est le
choix par défaut** : un lecteur dont le système est clair arrive donc au jour.

### Le contrat — ne pas le changer sans tout relire

- `html[data-mode]` ∈ `bougie | jour | edition` (le mode RÉSOLU) et
  `html[data-mode-choix]` ∈ `auto | bougie | jour | edition`, posés **avant le
  premier rendu** par le script du bloc **AFFICHAGE**, depuis
  `localStorage['liremarx.mode.v1']`. Sans script : aucun attribut, le site
  reste à la bougie (pas de bloc de nuit à redire, à l'inverse de Debord).
- `window.LM.mode()` → `{mode, choix}` ; `LM.mode(m)` choisit, mémorise,
  applique — **SYNCHRONE, sans transition de vue**. `document` reçoit `lm:mode`
  quand le mode résolu change et `lm:choix` à chaque choix. `html.lm-bascule`
  coupe toutes les transitions pendant deux images (deux cents fondus décalés
  font une page qui coule). **C'est le SEUL chemin** : le menu, la liseuse, la
  palette passent par lui, ou par `LM.basculer(m, origine)` (gestes) qui
  l'enveloppe.
- **Le bloc AFFICHAGE est DÉRIVÉ** par `tools/gen-seo.mjs` en fin de `<head>` :
  entre marqueurs `<!-- AFFICHAGE:DÉBUT … -->` / `<!-- AFFICHAGE:FIN -->`
  dans les pages tenues à la main (`AFF_PAGES` = celles du pied de page + la
  404 + hors-ligne), et par `${AFFICHAGE}` dans les quatre gabarits. Il porte
  le script de mode puis `assets/modes.css`, `mouvement.css`, `fond.css`,
  `mouvement.js`, `fond.js`, **avec des `?v=` hachés sur leur contenu** : ces
  cinq actifs n'ont JAMAIS de version à monter à la main. `jeu/jouer.html`
  n'a pas le bloc : le jeu garde sa DA.
- **Les jetons** : `assets/modes.css` redit pour `jour` et `edition` les DEUX
  vocabulaires de la maison (`--bg --surface --text --muted --accent --border`
  ET `--paper --paper-2 --card --ink --ink-soft --red --bright --red-deep
  --red-text --blue --blue-text --gold --gold-deep --const --line
  --line-strong --line-soft --ok --hover --candle`). `html[data-mode=…]`
  vaut (0,1,1) et passe devant les `:root` (0,1,0) des pages, quel que soit
  l'ordre des feuilles : les `:root` restent la bougie. **Les noms ne
  changent pas, seules les valeurs.**
- **Les jetons DÉRIVÉS** (déclarés dans les trois modes, dans modes.css) sont
  le chemin de toute couleur qui s'écrivait en dur : `--ink-rgb --paper-rgb
  --surface-rgb --red-rgb --gold-rgb --blue-rgb --green-rgb`
  (`rgba(var(--ink-rgb),.13)`), `--ombre-rgb` (les ombres, toujours SOMBRES :
  en `--ink-rgb` une ombre deviendrait un halo clair à la bougie),
  `--voile-rgb` (modales), `--sur-red` (texte SUR un aplat rouge),
  `--pastille-red/-gold/-blue/-green` (texte sur une pastille teintée de sa
  couleur), `--creux`, `--emphase` / `--emphase-bord` (la carte d'emphase),
  `--photo-filtre` (tirages d'archive), `--scene-fond` (fond et brouillard
  d'une scène WebGL). **Tout nouveau jeton se déclare dans les trois modes.**
- Les pages ont en plus des **jetons locaux** redits par mode en fin de leur
  feuille : l'accueil (`--hw-*`, `--nuit-rgb`, **`--lueur`** — le bouton de
  toutes les lueurs dorées, 1 / .32 / 0 : toute nouvelle lueur s'écrit
  `rgba(var(--gold-rgb),calc(.34*var(--lueur)))`), les ateliers (`--ok-rgb`,
  `--asc-a/b`), le glossaire (`--nt-*`), Karl Marx (`--km-*`).
- **Plus aucune couleur écrite en dur** hors des `:root` dans shell.css,
  atelier.css, notion.css, agregation.css, reader-tools.*, manuscrits-1844.css
  et les `<style>` des pages — sauf ce qui est juste dans les trois modes par
  nature (les cachets d'auteur, les surligneurs, le papier de la feuille
  volante, les tirages). Avant d'écrire une couleur : un jeton, ou une
  surcharge `html[data-mode=…]`.

### Le menu « Affichage » et la liseuse

Dans la barre du haut (`boutonMode()` / `wireMode()` de shell.js) : un bouton
à l'icône du CHOIX (automatique, une chandelle, un soleil, un livre ouvert),
un menu en deux groupes de `menuitemradio` — Mode (Automatique · Bougie · Jour
· Édition de 1872), puis Fond (Animé · Immobile · Aucun), caché tant que
`window.LM_FOND` n'existe pas. Le choix est marqué d'une coche rouge en bout
de ligne, pas d'un filet latéral. Clavier complet ; la barre tient sur une
rangée de 44 px à 320 px.

**La liseuse n'a plus de thème à elle.** « Thème » (Atelier/Papier/Nuit) est
devenu « Fond » : Auto · Bougie · Jour · Édition, qui appelle `LM.basculer`
(sinon `LM.mode`). Une seule nuit, un seul jour. Migration unique :
`theme:'sepia'` → jour, `'dark'` → bougie, si aucun mode n'est choisi ; puis
le champ est oublié. **Toute règle `.reader.theme-…` est morte.**

### Ce que chaque partie du site fait dans chaque mode

- **La coquille** (shell, modales, popovers, recherche, tiroir, 404,
  hors-ligne, forum, messages, mentions, à propos) : jetons partout ; le
  voile des modales recule sur papier clair ; l'édition n'a plus de halo.
- **L'accueil** : la liasse garde son papier, sa brume prend `--scene-fond` ;
  le chariot change d'**éclairage par mode** (table `LUM` de home.js : le
  soleil au jour, la lanterne réduite ; un éclairage plat en édition) et son
  canevas passe à 90 % d'opacité sur du clair (à 62 %, un fantôme). **La
  bougie de la dernière page est SOUFFLÉE au jour** — le défilement fait
  monter la fumée de la mèche — et n'est qu'une vignette gravée en édition.
  Ne pas rallumer de flamme au jour. La capture de `/jeu/` garde sa nuit :
  c'est une planche.
- **Les ateliers** : au jour, le fond de page est un lavis ; en édition, rien
  ne luit, et **les fonds de salle `.ds-bg` disent la même chose, immobiles et
  à l'encre**. Les règles de fond de page sont scopées à `body.at-atelier`
  (la bibliothèque, le forum, le carnet et la messagerie chargent aussi
  atelier.css).
- **Le glossaire** : la vitrine d'archive s'imprime SUR le papier
  (`mix-blend-mode:multiply`) et fond vers `var(--paper)` ; **les 45 figures
  3D gardent leur nuit** — ce sont des planches encadrées, pas des fonds —
  mais leur cadre, leur légende et leurs boutons suivent le mode ;
  `glossaire/fond.js` lit ses encres dans les jetons et s'immobilise en édition.
- **Les scènes** se repeignent EN DIRECT, par rôle, sans rien reconstruire :
  la **bibliothèque** au jour ouvre ses volets (un ciel de jour dans la baie,
  la lune devenue le jour qui entre, des murs et un sol au-delà du meuble, la
  bougie portée éteinte — un filet de fumée si l'on passe au jour sous ses
  yeux), en édition devient une gravure (lumière plate, bistre, taille-douce) ;
  le **carnet** garde son papier, c'est le bureau et son entrée cinématique
  qui suivent ; la **carte de l'exil** relit `MODES_CARTE` à chaque tracé
  (parchemin brun-nuit, parchemin clair, carte gravée à la route rouge de
  rubrique).

### Le fond : le ciel étoilé (`assets/fond.js`, `fond.css`)

> **Historique, à ne pas refaire.** « La journée » (une lueur dans la marge :
> on ne la voyait pas) → « la circulation » (poussière d'or, pièces A, A′
> dans la marge) → « le marché » (24 oct. 2026 : le MINI-JEU du premier écran
> de GEO Invader, marchandises en points et pièce qui tire — un jour en ligne,
> retiré : le propriétaire ne voulait QUE « le fond étoilé dont on a
> l'impression qu'il traverse l'écran »). Ne remettre ni scène jouée, ni
> pièces de marge, ni mots qui montent.

**C'est le `StarField` de GEO Invader**
(`~/Desktop/atum-geo/src/components/SiteControls.tsx`), dans nos couleurs :
environ 250 étoiles en perspective qui viennent vers le lecteur et
traversent l'écran. On voyage d'un pas lent tant qu'on lit, plus vite quand
on descend, **à rebours quand on remonte** ; un défilement vif étire les
étoiles en traînées qui rayonnent du centre. Huit pour cent d'étoiles d'or
(qui luisent à la bougie), deux pour cent de rouges, le reste crème (bougie)
ou encre brune (jour). Éclairci le lendemain de sa mise en ligne (« on le
voit pas assez ») : opacité .3 + .52 × proximité (plafond .88), taille 1,2 à
3,5 px, crème #d6c7a6. En **édition**, rien ne bouge seul : c'est la lecture
qui fait avancer le ciel, sans scintillement ni traînée.

- **Le trajet est une FONCTION** (`t × V_TEMPS + défilement × V_DEFIL`),
  jamais un état : chaque étoile parcourt z de 1 à 0,04 puis renaît, sa place
  à chaque passage étant semée par (étoile, passage). D'où une image figée
  reproductible (la sonde « graine » et « réversible ») et le même ciel
  quand on remonte. Seule la vitesse lissée du défilement (les traînées) est
  un état.
- **Partout où le bloc AFFICHAGE est posé, SAUF la bibliothèque** (`SAUF`
  dans fond.js) : l'accueil, Karl Marx, les ateliers, le carnet, le jeu, les
  pages de notion compris. `body[data-fond="aucun"]` le refuse encore.
- **Le corps ne perd que sa COULEUR** (`html.fond-on body{background-color:
  transparent}`), jamais son image : avec le raccourci `background`, le lavis
  du jour des ateliers disparaissait — mesuré au pixel avant correction.
- **L'accueil** : `.hw` peignait son propre fond opaque par-dessus le ciel ;
  `html.fond-on .hw{background-color:transparent}` et
  `html:root{--fond-papier:var(--bg)}` dans `index.html`.
- Le ciel ne se voit que là où la page est transparente : les cartes, les
  colonnes de l'atelier, la vitrine des notions le recouvrent, et c'est voulu.

**Le voile** est un masque à un quart de résolution (jamais affiché) :
**sous un texte, une étoile ne s'atténue pas, elle s'efface**, et tout le
ciel passe encore deux fois au masque en destination-out (les traînées qui
croiseraient un texte). Mesuré par `tools/sonde-fond.js` : 0,0 % de
contraste perdu à la bougie et au jour sur les pages d'avant ; en édition
jusqu'à 10,5 % sous la liseuse, le pontuseau du papier vergé (13,5:1 restent).
⚠️ Sur les ateliers, Karl Marx et le Manifeste, la sonde signale de fortes
« chutes » qui ne sont PAS le ciel : la marge qui se recompose, la carte de
l'exil qui bouge, entre ses deux passages. Le contrôle qui tranche : figer le
fond, photographier, `regler('aucun')`, rephotographier À LA MÊME POSITION et
compter les pixels différents (66 à 144, tous des étoiles dans les gouttières).

### Les gestes (`assets/mouvement.js`, `mouvement.css`)

- **Transitions entre pages** (`@view-transition{navigation:auto}`) : les deux
  barres ne bougent pas, le reste se fond. ⚠️ Leur `view-transition-name`
  n'existe que PENDANT le passage (`html.vt-nav`) : permanent, il ferait de la
  barre une racine d'arrière-plan et éteindrait le verre dépoli de la pilule
  de l'accueil. Le volet du navigateur ne joue pas les View Transitions.
- **`LM.basculer(m, origine)`** : révélation circulaire depuis le bouton — vers
  un mode clair la nouvelle image s'ouvre, vers la bougie l'ancienne se
  resserre jusqu'à la flamme.
- **⌘K / Ctrl+K ouvre LA recherche de la barre en palette** (`html.lm-palette`),
  il n'y en a pas de seconde. Les **actions** sont des fournisseurs
  (`SHELL.recherche.actions.push(fn → [{t, s, mots, act, reglage}])`), montrés
  en groupe « Actions » dans l'état vide (les gestes d'abord, le mode et le
  fond ensuite) et filtrés par la requête. `SHELL.recherche.ouvrir()` /
  `.fermer()`. ⚠️ Le conteneur de la palette ne porte aucune transform : il
  deviendrait le bloc conteneur de son voile fixe.
- Micro-gestes (le trait qui se tire sous un lien de prose — or, encre, rouge
  de rubrique —, la flèche qui avance, le bouton qui s'enfonce), trait de
  lecture `.lm-prog` sur les pages longues de lecture, retour en haut
  `.lm-haut`, ancres « # » sur les titres qui ont une adresse.

### L'outillage, commité

- **`tools/serveur.mjs`** imite Cloudflare (URL propres, fichier avant
  dossier, 308) — repris de Lire Debord. `node tools/serveur.mjs 8840`.
- **`tools/sonde.js`** (`await LM_SONDE({fini:true})`) : contraste, < 11 px,
  cibles < 24 px, débordement. Elle lit `color(srgb …)`, remonte la
  visibilité des ancêtres, ACHÈVE les animations au lieu de les couper, lit
  le papier sur html puis body, mesure un fond en dégradé contre sa pire
  couleur, compte à part le texte posé sur une photo (`surImage`), et lit
  **`data-sonde-fond="#hex,#hex"`** : un bloc posé sur une scène y déclare le
  papier réel qui est sous lui (la feuille volante de la bibliothèque — elle
  se faisait d'abord passer pour « sur image » par un GIF transparent, ce qui
  est tromper sa sonde).
- **`tools/sonde-modes.mjs`** : pages × modes × largeurs dans un Chrome sans
  interface, le mode posé dans localStorage avant le premier script.
  `--defile`, `--captures=`, `--out=`, `--bref`. Elle lance son propre serveur
  sur un port LIBRE et vérifie qu'il sert bien CE dépôt (un port tiré au
  hasard a fait mesurer à un agent les fichiers d'un autre : 387 faux échecs).
- **`tools/sonde-fond.js`** : le fond figé, la page photographiée texte masqué
  avec et sans fond, le contraste comparé sur les deux pixels.

### Pièges de l'assemblage, à relire avant toute mission parallèle

1. **Un worktree d'agent part de `main`, pas de la branche courante.** Six
   agents sur sept ont dû remettre le leur sur `affichage` avant de commencer.
   Le dire dans le brief, et vérifier `merge-base` avant de fusionner.
2. **Sous émulation mobile, `innerWidth` suit le débordement** : la sonde
   compare désormais à la largeur demandée.
3. **Une ombre posée sur un élément hors champ** (lien d'évitement, barre
   latérale repliée) est invisible à la bougie et fait une tache sur le papier.
4. **Changer un jeton de valeur fait apparaître des constats du détecteur**
   qui n'en étaient pas (« bordure fine + large ombre ») : il voit l'ombre
   quand elle passe par une variable. Faux positifs.
5. Ne pas fusionner les pages dérivées des branches : fusionner les SOURCES,
   puis régénérer une fois (`gen-seo`) et monter les `?v=` à la main une fois.

## La barre latérale à icônes, et le rail (mission `barre-icones`, oct. 2026)

Demande du propriétaire, après le même travail sur Lire Debord : « fais ce
système de logo et leur animation pour Lire Marx ». Repensé dans la langue de
la maison, pas recopié.

**Une icône au trait par entrée** (`SB_IC` et `IC(k)` dans `buildSidebar()`
d'oeuvres/shell.js), chacune faite de PARTIES nommées (`i-…`) : la **bougie**
de la pièce (Accueil), la **médaille de profil** (Karl Marx), le **rayon dont
on tire un livre** (Bibliothèque), la **lettrine** (Glossaire), la **plume**
du commentaire (Agrégation 2027), la **réponse** qui suit une bulle (Forum),
le **signet rouge** (Mon carnet), la **lettre** et son rabat (Messages), la
**roue du chariot** (Le jeu), les **lunettes du lecteur** (À propos), le
**tampon** (CGU & règles), la **pièce dans la fente** (Nous soutenir), la
**flèche qui descend** (Installer l'application). Les anciennes pastilles de
couleur (`.sb-dot`) n'existent plus. Le libellé vit dans `span.sb-l`. La page
courante a son icône en rouge (`--red-text`).

**Au survol ou au focus clavier, chaque icône fait UN geste qui dit ce
qu'elle montre** (fin d'assets/mouvement.css) : la flamme vacille, la médaille
se retourne comme une pièce, on tire le livre du rayon, la lettrine frappe le
papier, la plume écrit, la réponse paraît, le signet tombe, le rabat s'ouvre,
la roue tourne d'un quart, les lunettes s'ajustent, le tampon s'imprime, la
pièce tombe dans la fente, la flèche descend. ≤ 600 ms, une fois, transform
seulement, la courbe de la maison (le rebond est DANS les keyframes, pas dans
la courbe — le détecteur relève les `cubic-bezier` qui dépassent 1), rien sous
`prefers-reduced-motion`. Plus de flèche au survol.

**Repliée sur écran large, la barre ne disparaît plus : elle devient un RAIL
de 64 px** (`html.sb-rail`), icônes seules, le libellé en bulle (encre sur
papier) au survol et au focus. Le choix est RETENU
(`localStorage['liremarx.rail.v1']`) et reposé AVANT le premier rendu par le
script du bloc AFFICHAGE. Le bouton dit « Replier / Déplier la barre
latérale » sur écran large, « Ouvrir / Fermer le menu » en dessous de 861 px,
où rien ne change : c'est le tiroir. **`--sb-w` porte la largeur réelle de la
barre** (208 / 64 / 0) : `.wrap`, le héros de l'accueil (`.hw`), le trait de
lecture (`.lm-prog`) s'y calent ; le fond lit la barre par son rectangle.
`body.sb-collapsed` n'existe plus — toute règle qui le visait doit viser
`html.sb-rail` (le cartouche de la bibliothèque, déplacé).

⚠️ **La bulle ne s'anime qu'en PARAISSANT.** Avec la transition d'opacité sur
la règle de base, une transition 1 → 0 partait au chargement, et Chrome sans
interface la laissait à mi-course : douze bulles grises à demi visibles, alors
que `getComputedStyle` rendait 0. La transition vit sur l'état `:hover` /
`:focus-visible` seulement.
⚠️ Le titre d'œuvre (`.sb-h`) dans le rail garde sa taille, poussé hors de sa
boîte (`text-indent`), et son filet est une BORDURE : la leçon de Lire Debord
(un texte caché se mesure quand même).

**Mesuré** : sonde 0 échec sur 45 configurations (3 modes × barre ouverte,
rail, tiroir à 375 × l'accueil, une notion, Capital, à propos, la
bibliothèque) ; icônes regardées au triple de la taille, au repos et figées
au milieu de leur geste ; détecteur au niveau d'avant (24 constats sur
shell.css et mouvement.css). `shell.css?v=15`, `shell.js?v=24`.

## Les cartes à collectionner (mission `cartes`, nov. 2026)

Demande du propriétaire : « rendre le site plus fun et pédagogique », en
commençant par des cartes à collectionner sur le marxisme au sens large,
**plusieurs milliers**, avec des **boosters** quotidiens et des **missions**.
Arbitrages rendus : **3 boosters de 5 cartes par jour** ; **compte
obligatoire, tirage côté serveur** ; **faits Wikidata + nos textes** pour le
dos des cartes ; **politiquement lourd accepté** (Staline, Trotski, Pol Pot
sont au catalogue) ; les plus rares = des **classiques choisis à la main**,
animés ; un **tirage brillant** (« shiny ») pour toutes les cartes.

### Le catalogue est DÉRIVÉ : `tools/cartes.mjs`

`fetch` (Wikidata, cache dans le dossier temporaire), `images` (Commons →
WebP 320 px dans `assets/img/cartes/`, quatre à la fois), `build` (écrit
`cartes/catalogue.json` ET `supabase/cartes-catalogue.sql`). Pas une étape de
build : on le lance à la main. **6 804 cartes** : figures 4 275, organisations
897, événements 558, œuvres 982, notions 92 ; 4 540 avec image (57 Mo).

- **Une requête qui fait tout d'un coup dépasse le délai de Wikidata** : on
  relève d'abord la LISTE des entités, puis les DÉTAILS par lots de 200 ;
  les militants se cherchent parti par parti (40 partis à la fois), et un
  lien d'œuvre (auteur, créateur, réalisateur, compositeur) par requête.
- **La description se demande EN FRANÇAIS SEULEMENT** (`schema:description`
  filtré) : le service de libellés rend l'anglais en repli.
- **Les filtres de pertinence sont nécessaires** : les identifiants de
  « coup d'État » et « insurrection » ramenaient des attentats et des
  conquêtes (retirés) ; rébellions, massacres et événements « auxquels une
  figure a participé » passent par `PERTINENT`, et le sport (`SPORT`) est
  exclu. Les œuvres n'admettent que le genre de leur lien (`GENRES`) : un
  compositeur fait entrer une symphonie, pas le film qui l'a reprise.
- `cartes/main.json` : les **dates clés** et les **ajouts** désignés par le
  titre de leur article sur la Wikipédia française (Jaurès, Brecht, Allende,
  Blanqui… que Wikidata ne rattache à aucun courant), et **`legendaires`, la
  liste FERMÉE des 73 manuscrits**. Le classement automatique (notoriété =
  nombre de Wikipédias) s'arrête à l'édition originale : seul, il faisait
  entrer Medvedev, Loukachenko et *Le Bras de diamant*. Ne pas rouvrir.
- **Identifiants stables** (`fig-Q9061`) et **numéros attribués une fois**
  (`cartes/numeros.json` ; renuméroté une seule fois, en nov. 2026, de 1 à 6 803, pour retirer les trous laissés par les cartes écartées : les collections reposent sur l'id, pas sur le numéro) : regénérer ne
  fait perdre aucune carte à personne. Une carte retirée est DÉSACTIVÉE en
  base, jamais effacée.

### Le design : `cartes/carte.js` + `cartes/carte.css`

Une carte est un OBJET (ses couleurs ne suivent pas le mode). Trois axes :
l'**époque** (gravure < 1848, internationale, constructivisme 1917-1939,
affiche 1940-1967, sérigraphie 1968-1991, contemporain), la **famille**
(l'emblème quand il n'y a pas d'image : l'année, la lettrine, la page de
titre, le sigle, les initiales) et le **rang**, nommé comme un état de
l'imprimé : **tract, brochure (agrafes), édition reliée (filet d'or),
édition originale (fers dorés aux angles), manuscrit**. Une graine tirée de
l'identifiant fait varier rosace, angles, encre.

- **La couleur ne dit que la rareté et le tirage de tête** (refonte du
  7 nov. 2026, voir plus bas). **Seuls l'originale, le manuscrit et le tirage
  de tête s'animent**, tout est coupé sous reduced-motion.
- **Un nom ne se dore pas par un reflet clair** : sur papier crème, il
  effaçait les lettres qu'il traversait (« KARL M RX »). Sur la feuille d'or
  du manuscrit, le nom est à l'encre brune.
- **`backface-visibility` ne tient pas dans Chrome** dès qu'une face contient
  un mode de fusion : chaque face se masque par `visibility` à mi-rotation.
- **Une carte se protège de la page qui l'accueille** (`.ct p{color:inherit}`) :
  le `p{color}` d'une page passait sur les sous-titres.
- **Le dos est commun à toutes** et passe devant le papier d'un rang
  (spécificité 0,3,0) : il ne doit rien trahir avant le retournement.
- **Le poids compte** : la rosace est à 84 points par tour et la trame
  sérigraphique est un `<pattern>` (47 → 12 Ko et 25 → 1,5 Ko par carte).
- `cartes/echantillons.html` (noindex) : la planche de design.
  `?ids=a,b*` (l'étoile = tirage de tête), `&verso=id`.

### Le code couleur (mission `cartes-couleurs`, 7 nov. 2026, trois passes)

Retour du propriétaire : « du rouge pour je ne sais plus quoi, du blanc pour
autre chose » ; une commune rouge passait pour une rare, une commune noire
pour une brillante. **La couleur ne dit plus que le rang et l'holographie.**
Une première passe (manuscrit en feuille d'or, brillante en cyanotype bleu) a
été mise en ligne puis reprise le même jour : il voulait le manuscrit « en
noir et doré et un peu rouge, comme le paquet », une couleur par rang, un
brillant bien plus voyant, et plus du tout le mot « tirage de tête ».

- **Chaque rang a son PAPIER** (3e passe, « le fond doit être bien distinct
  entre les rangs ») : papier journal gris (tract), chamois cuivré (brochure),
  bleu ardoise (reliure), papier d'or (originale), noir (manuscrit). Dégradé
  léger sur `.ct-face.ct-recto`, `--art-fond` assorti. La même encre partout.
  L'époque se dit par la FORME et le caractère : médaillon ovale et taille-douce
  (gravure), image aux angles coupés et guilloché (internationale), diagonale
  et barre (constructivisme), fenêtre cintrée et soleil (affiche), trame de
  points et pochoir incliné (sérigraphie), filets et réseau (contemporain).
  Motifs en `currentColor`, ton sur ton. Photographies en noir et blanc. Plus
  de fond rouge, de bandeau noir, d'encres de couleur : la couleur du fond
  appartient au RANG, et à lui seul — **ne pas la rendre à l'époque**.
- **Chaque rang a son MÉTAL** (variables `--m1/--m2/--m3` et `--mw`, la
  largeur du filet) : papier nu (tract), **cuivre** (brochure), **argent**
  (reliure), **or** large qui chatoie, fers et lueur (originale). Les losanges
  du pied prennent le métal. Écartée : l'échelle vert-bleu-violet des jeux
  vidéo.
- **Le manuscrit est NOIR, OR ET ROUGE**, la livrée du paquet : la nuit du
  sachet avec sa lueur rouge, la page de 1846 en filigrane d'or (image
  inversée, `screen`), double filet d'or parcouru d'une lumière, filet ROUGE
  intérieur (`.ct-ecrin::before`), nom à la feuille d'or (sur le noir un
  reflet clair se lit ; sur papier crème il effaçait les lettres), image
  sertie d'or, sceau. Pas de bordure latérale, pas de feuille d'or entière,
  pas de reliure de cuir : **les trois ont été essayées et écartées**.
- **La brillante est HOLOGRAPHIQUE** (une sur cinquante, `.ct--tete`) :
  arc-en-ciel sur l'image (`.ct-tirage::before`, `mix-blend-mode: color`),
  feuille irisée sur toute la carte (`.ct-holo`, `color-dodge`, suit
  `--mx/--my`, teinte qui tourne), paillettes, lumière blanche qui passe,
  filet irisé qui tourne (`.ct-argent`), image qui respire et suit la main.
  Écartés : la nacre rose-bleu, le cyanotype bleu, la rubrique vermillon.
- **Elle n'a PAS DE NOM** (arbitrage) : plus de pastille sur la carte, plus
  de « tirage de tête » nulle part à l'écran — seulement l'étoile irisée
  devant le numéro, et l'adjectif « irisée » quand une phrase doit la
  désigner (« 2 cartes irisées », filtre « Les irisées », tableau des rangs).
  Le code garde ses noms internes (`tete`, `.ct--tete`, `tetes` en base).
- ⚠️ `.ct-tirage` n'a **pas** de `z-index` : il ferait écran, et son calque
  ne verrait plus la photographie. C'est le pseudo-élément qui le porte.
- ⚠️ L'image d'une rare garde `overflow:hidden` (la brillante la fait
  respirer).

**Le paquet** (`cartes/index.html`, `.paquet` > `.pq-corps`) n'est plus une
liasse de kraft : c'est un sachet métallisé, serti en dents de scie en haut et
en bas (masque `conic-gradient`), le portrait de Marx tramé (masque de points
de `.17em` : plus gros, on ne le reconnaît plus), le filet et la pastille
« 5 cartes » au rouge de la maison, un reflet qui glisse. Le paquet n'est pas
une carte : le rouge y est permis ; le manuscrit en reprend la livrée. ⚠️ Le masque coupe une ombre portée : l'ombre est un `filter`
sur `.paquet`, le masque sur `.pq-corps`. La bande à arracher (`.bst-bande`)
reprend le sertissage.

### Les photos cadrées sur les visages (même mission, 3e passe)

« Recentre les photos » : beaucoup de têtes étaient coupées. **La cause était
un défaut de CSS, pas de cadrage** : `.ct-img` n'était pas en position
absolue dans `.ct-art` (une grille), l'image gardait donc ses proportions,
débordait, et la grille la centrait — l'`object-position: 50% 18%` n'a JAMAIS
eu d'effet, on voyait toujours le milieu de la photo. L'image est désormais
`position:absolute; inset:0`.

Le cadre est un rectangle couché (1,32 à 1,47, `ASPECT` dans cartes.mjs) où
entre le plus souvent un portrait debout : on n'en voit qu'une moitié. Le
cadrage est donc calculé : **`tools/cadrage.swift`** (Vision de macOS, visages
puis saillance) écrit `tools/cadrage.tsv` (3 302 visages sur 3 508 portraits),
`node tools/cartes.mjs cadrage` (et `build`) en tire `o` dans le catalogue —
`"x y"` en pourcents, les yeux posés aux deux cinquièmes du cadre, pour
l'époque de la carte ; `"c"` = l'image entière (`.ct-img--entiere`,
`contain`) pour une bannière très couchée sans visage (41 cartes). Après de
nouvelles images : relancer le swift, puis `cadrage`. La trame de la
sérigraphie est passée de `contrast(1.9)` à 1,45 : elle brûlait les visages.

### L'ouverture ne trahit rien (même mission, 3e passe)

« Un opening qui ne spoile pas et plus attractif ». Avant : cinq cartes face
cachée dont le dos LUISAIT selon le rang, rangées de la moins rare à la plus
rare, et la carte entière (rang compris) dans le DOM. Maintenant :

- **une PILE de dos identiques** (`Carte.dos()`, un dos sans carte derrière :
  rien dans le DOM ne dit ce qu'elle cache, vérifié) avec son compteur ; on
  touche la pile, la carte du dessus se retourne AU CENTRE, en grand ;
- **une carte banale se range d'elle-même** (1,1 s) dans une rangée de cinq
  emplacements, par un FLIP animé ; toucher la pile range et retourne la
  suivante ;
- **une rare (originale, manuscrit, irisée) a son moment** : elle se
  soulève et la lumière fuit par ses bords — BLANCHE pour toutes, elle ne dit
  pas laquelle —, puis l'éclair, les rayons à la couleur du rang, le nom du
  rang en pastille, le titre (« Un manuscrit ! ») ; elle attend qu'on la
  touche pour se ranger, et ne s'enchaîne pas à la suivante ;
- la fin : la rangée devient la scène, badges « Nouvelle », partage, suivant.
- L'ordre reste « le meilleur pour la fin », comme un vrai paquet : on ne le
  voit qu'en retournant. Reduced-motion : tout sans animation, mêmes étapes.
  « Tout retourner » enchaîne sans le soulèvement.
- ⚠️ La pile est un `<button>` qui contient des `<article>` ET le compteur :
  les décalages s'écrivent en `:nth-last-of-type`, pas `:nth-last-child`.
  Et elle porte `z-index:2` pour que son compteur passe SOUS la carte vue.

### La page /cartes/ refaite en tableau de bord (mission `cartes-accueil`, nov. 2026)

> **2e passe, même jour** — « trop de texte, choisis un logo et joue sur
> l'ergonomie ». L'en-tête n'est plus un titre et une phrase : c'est le
> **LOGO** (deux cartes en éventail, le sceau rouge « M », « Marx » en Fraunces
> et la pastille rouge « TCG » ; le `<h1>` garde son nom complet en
> `.sr-only`), sur la même ligne que la navigation. Plus aucune phrase dans la
> scène du paquet : « 3 boosters », le bouton, un petit minuteur ; et quand il
> n'y a plus rien à ouvrir, **un grand minuteur HH:MM:SS jusqu'à minuit
> (Paris), rien d'autre** — il se met à jour chaque seconde et recharge l'état
> à zéro. Les missions n'ont plus de libellé de lien, une flèche. Règles en
> quatre tuiles d'une ligne, tableau des rangs en mots courts, FAQ toute
> repliée. **La règle pour cette page : un mot plutôt qu'une phrase, un chiffre
> plutôt qu'un mot.**

« Plus ergonomique, plus beau, limiter le texte », en s'inspirant des jeux en
ligne. Un en-tête court (le titre et une phrase), une barre collante
**Boosters · Album · Règles** (ancres, la section courante marquée), puis un
seul écran : **la scène du paquet** à gauche (le paquet flotte dans sa nuit,
des ronds pour les boosters du jour — dorés — et de réserve — rouges —, le
bouton, « Les prochains dans 5 h 12 », compté jusqu'à minuit heure de Paris)
et à droite **Ma collection** (anneau de pourcentage, un pion par rang au
papier du rang) et **Missions du jour** (score sur 3). Le visiteur y lit
« 10 boosters offerts » et deux boutons, « Créer mon compte » (qui ouvre la
modale sur ce volet : `SHELL.auth.openModal('signup')`) et « Se connecter ».
L'album s'ouvre sur « Les miennes » dès qu'on a une carte ; vide, il ne
déroule que trois rangées d'emplacements. Les règles tiennent en quatre
tuiles, le tableau des rangs suit, les 73 manuscrits sont repliés, la FAQ
reste en bas (`#questions`, d'où gen-seo tire le FAQPage). Le paquet
(`.paquet`, `.pq-*`) a déménagé dans **carte.css** : l'accueil l'utilise.

### L'accueil ouvre un booster au défilement (même mission)

La section Marx TCG de l'accueil s'épingle (`.hs-cartes-pin`, 280vh,
`html.js-t3`) et la course du défilement ouvre un paquet en 3D : il entre et
se tourne vers nous, la bande s'arrache avec une secousse, cinq manuscrits
sortent par le haut, le sachet tombe, l'éventail s'ouvre et les cartes se
retournent une à une (la dernière irisée). Tout est fonction de la POSITION,
donc réversible. Sous reduced-motion, sans script ou sous 560 px de haut :
l'éventail fini, face visible, sans paquet. ⚠️ **Pas de `preserve-3d`** sur la
scène : le tri 3D faisait passer les cartes DEVANT le paquet dont elles
sortent ; chaque couche garde sa perspective et le z-index décide.

### Dix boosters à l'inscription, et l'alerte des visiteurs (même mission)

Le déclencheur **`cartes_bienvenue`** (supabase/schema.sql, sur
`auth.users`, à côté de `on_auth_user_created`) met dix boosters dans la
réserve de chaque NOUVEAU compte ; les comptes antérieurs ne sont pas
touchés. Un visiteur voit, quelques secondes après le chargement, une petite
carte « 10 boosters offerts » (`.lm-bv`, `bienvenue()` dans le module
`SHELL.cartes` de shell.js) sous la barre du haut à droite — en bas, sur une
ligne, sur téléphone. Ni pour qui est connecté, ni sur /cartes/, ni sans
serveur configuré ; « × » ou « Créer mon compte » la font taire une semaine
(`liremarx.bienvenue.v1`). La modale d'inscription liste le bonus en premier.

### Le serveur (Supabase, appliqué le 6 nov. 2026)

`supabase/schema.sql`, bloc « Les cartes à collectionner » : tables
`cartes_catalogue`, `cartes_collection` (n, tetes), `cartes_jours`,
`cartes_missions` ; RLS en lecture sur ses lignes, **aucune écriture
directe** ; fonctions `security definer` `cartes_etat`, `cartes_ouvrir`,
`cartes_mission(m)` (exécutables par `authenticated` seulement), jour de
Paris. Taux par carte : tract 60 %, brochure 26 %, reliure 10 %, originale
3,5 %, manuscrit 0,5 % ; la cinquième est au moins une brochure. Missions :
+1 booster chacune, une fois par jour, **3 au plus** (`gagne` dit si elle a
rapporté). Après une regénération du catalogue, **rejouer
`supabase/cartes-catalogue.sql`**.

⚠️ Le parcours complet avec un vrai compte n'a pas été éprouvé par l'agent
(se faire passer pour un compte réel a été refusé, à raison) : vérifié la
requête de tirage sur des données fictives, les droits et la RLS.

### Le site : `/cartes/` et `SHELL.cartes`

- `cartes/index.html` → `/cartes/` (index de dossier, AVEC son slash) :
  le comptoir (paquet ficelé, boosters du jour, missions), la progression,
  l'album (filtres, fiche d'une carte, emplacements numérotés pour celles
  qui manquent — une carte manquante ne se cherche que par son numéro).
  L'ouverture : paquet qui tremble, bande qui s'arrache, puis une pile de
  dos identiques qu'on retourne une à une (voir « L'ouverture ne trahit
  rien »).
- **`SHELL.cartes` vit dans `shell.js`** (les missions se gagnent partout) :
  `etat/ouvrir/mission`, la pastille de la barre latérale (boosters
  restants), l'annonce cliquable « Un booster de plus ». Missions branchées :
  `lecture` (shell-progress.js, partie marquée lue), `annotation`
  (shell-annotations.js), `forum` (forum.html), `notion` (40 s visibles sur
  une page de notion), `commentaire` (60 s), `questions` (ouvrir une réponse
  de « Vérifier sa compréhension »). `circuit` est prévu côté serveur, pas
  branché (dépôt du jeu).
- **Mode démo** : `localhost` + `?demo` imite le serveur dans le navigateur
  (`&force=4` force la cinquième carte, `&tetes` multiplie les tirages de
  tête). N'existe pas en ligne.
- Entrée de barre latérale « Les cartes » (éventail qui s'ouvre), sous « Le
  jeu ». `shell.js?v=26`, `shell.css?v=16`, `shell-annotations.js?v=5`,
  `shell-progress.js?v=2`.

### La suite, le même jour : missions complètes et intégration au site

- **La mission `circuit` est branchée.** Le jeu (v71, dépôt séparé) émet
  `window` `circuit:cycle` à chaque tour bouclé (`runCycle`) et à la naissance
  du capital ; il ne sait rien des cartes. `tools/import-jeu.mjs` greffe dans
  `jouer.html` un écouteur (troisième greffe, à côté du `noindex` et du lien
  de retour) qui écrit la mission dans la FILE D'ATTENTE, et l'import échoue
  si le bundle n'émet pas l'événement.
- **La file d'attente** (`liremarx.cartes.attente.v1`, `{j: jour de Paris,
  m: [...]}`) : une mission faite hors connexion ou hors de la coquille (le
  jeu ne charge pas shell.js) attend là, et `SHELL.cartes` la rejoue dès que
  la session est connue, sur n'importe quelle page. Une mission d'un autre
  jour est oubliée. Éprouvé : événement dans /jeu/jouer → file → /cartes/
  (démo) → mission cochée, booster gagné.
- **Les cartes qui ont une page y mènent** (`liens` de `cartes/main.json` :
  Marx → /karl-marx, les six œuvres servies → leur atelier) ; le verso dit
  « Lire le texte » pour une œuvre.
- **Les versions sont tirées du contenu** : `tools/cartes.mjs` (build, ou
  `versions` après une retouche de carte.js/carte.css) pose les `?v=` de
  `catalogue.json`, `carte.js` et `carte.css` dans `/cartes/`, la planche et
  l'accueil. Ne plus les écrire à la main.
- **L'accueil a sa vitrine** (`.hs-cartes`, après la bande du jeu) : un
  éventail de cinq manuscrits (`vitrine` de main.json, le dernier en tirage
  de tête) et le décompte, inscrits par `tools/cartes.mjs` entre marqueurs
  `CARTES-*` — l'accueil ne charge pas le catalogue. ⚠️ `carte.css` pose
  `--ct-l:252px` SUR la carte : une page qui veut une autre taille passe par
  sa propre variable (`.hs-eventail .ct{--ct-l:var(--ev-l)}`), jamais par
  l'héritage — les cartes faisaient 252 px au lieu de 145.
- Pied de page commun (« Les cartes à collectionner », colonne Comprendre),
  recherche du site (entrée `page`), À propos (une phrase) et /jeu/ (un
  cycle bouclé rapporte un booster) en parlent.

### L'ouverture se déchire (mission `ouverture-booster`, nov. 2026)

Reprise de « L'ouverture ne trahit rien » : le principe tient (une pile de dos identiques, rien dans le DOM avant le retournement), la mise en scène change. **Corrige ce paragraphe sur un point : une carte banale ne se range plus d'elle-même**, elle reste au centre jusqu'au geste suivant.

- **On déchire du doigt** : `--tear` (0 à 1) suit le geste le long de la bande, dans les deux sens (`sens-g` retourne la bande) ; un simple toucher ou Entrée la déchire d'un trait ; lâchée avant la moitié, elle se referme.
- **Le sachet tombe, les cartes restent** : la pile est derrière lui dès le début (`.cachee`), un seul décor du début à la fin, plus de remplacement de scène.
- **La rare** : la salle s'éteint (`.dim`), la secousse grandit, puis éclair, onde, étincelles à la couleur du rang. La lumière d'avant le retournement reste blanche pour toutes.
- **`fx`** : un seul canevas de braises (celles de la bougie, et les étincelles), démarré à l'ouverture et arrêté à la fermeture, absent sous reduced-motion.
- Une carte se range d'un toucher ou d'un geste de côté ; la carte retournée penche vers la main (`--rx/--ry/--mx/--my`). La fin est un éventail (≥ 760 px).
- Tout ce qui se déplace passe par `translate`/`rotate`/`scale` : le flottement, l'inclinaison (`transform`) et la chute se composent sans se battre.

Pièges : **tirer une carte à la souris lance le glisser natif de son image, qui part en `pointercancel`** (d'où le `dragstart` annulé) ; et le focus posé par script après un clic peut allumer `:focus-visible` : l'anneau ne paraît que sous `.bst.clavier`.

### L'ouverture en 3D : le bureau, la reliure (mission `ouverture-3d`, nov. 2026)

Supersède la déchirure et le fond de « L'ouverture se déchire » (le geste, le moment des rares et l'éventail restent). **`cartes/ouverture3d.js`** (chargé à la demande, avec `vendor/three.min.js`) dessine **un fond sobre** — un noir chaud, un halo discret derrière le paquet, quelques braises — et le paquet, en vraie feuille : **une coupe droite** (un trait de lumière suit le doigt le long du sertissage), puis la bande se détache d'un bloc et s'envole sur le côté. **Trois essais écartés par le propriétaire, ne pas y revenir : le bureau à la bougie en 3D (table, livres, bougie), les phrases manuscrites qui dérivent derrière le paquet, et la bande dentelée qui s'enroule. Le fond reste sobre.**

- **Le plan z = 0 est parallèle à l'écran** : la pile 3D se pose au pixel près où sera la pile HTML, d'où le passage sans saut. Le paquet HTML reste comme cible du geste (`.paquet.gl`, invisible) et comme **repli** sans WebGL, sous reduced-motion ou si la scène tarde plus de 1,8 s.
- **Le dos reprend la couverture du booster** (`dos()` dans carte.js) : la nuit, le portrait tramé, le filet rouge, « Lire Marx », et pas d'or. La reliure à fers d'or, en rouge vif puis en bordeaux, a été refusée : trop dorée ; `assets/img/cartes/dos.webp` en est la photographie, pour la 3D : `node tools/cartes-dos.mjs` après toute retouche.
- **Le retournement est une animation écrite** (`tournerCarte`, WAAPI) : les faces s'échangent à l'instant exact des 90°. Avec l'ancienne transition à durée fixe, l'échange tombait à côté dès qu'on changeait la courbe.
- Pièges : un canevas en `display:none` mesure 0, la classe `gl3d` doit donc être posée AVANT `monter()` (sinon tout est déformé et flou) ; `.ct.retournee .ct-dos{visibility:visible}` traverse un parent `visibility:hidden`, la pile cachée est en `display:none` ; un élément en `visibility:hidden` ne prend pas le focus ; en three r137 sans lumières physiques, les intensités se comptent en unités (3 à 4 pour une bougie), pas en dizaines. `dos.webp` porte un `?v=` posé par `tools/cartes.mjs versions` (sans lui, un visiteur revenu dans les quatre heures voyait l'ancien dos en 3D, puis le nouveau dans la page) ; le relancer après `cartes-dos.mjs`. **Pour tester : `--use-angle=metal`**, SwiftShader rend à 1 image/s et les animations se traînent.

**Le contour** : toutes les cartes ont une bordure pleine à la couleur de leur rang (`--contour`, outline négatif, dans carte.css) ; le dos aussi, donc `cartes-dos.mjs` après toute retouche.

**L'en-tête de `/cartes/`** est un titre, à la grammaire des en-têtes d'œuvre : « Marx *TCG* » en Fraunces, l'italique en rouge, un filet dessous, et les quatre vues à droite. Le logo à cartes et sa pastille rouge penchée ont été refusés.

### Karl Marx a sa carte, et le Grand Soir (mission `carte-marx`, nov. 2026)

**`fig-Q9061` a son propre dessin** (`rectoMarx` dans carte.js, classe `ct--marx`), dans la livrée du manuscrit : la page de 1846, une gloire gravée, le portrait de Mayall détouré (`assets/img/marx/marx-detoure.webp`, Vision de macOS, crop du buste) qui passe par-dessus le filet, le nom, et la dernière phrase du Manifeste, relevée dans le texte servi. Chaque plan glisse à sa vitesse sous la main. **N° 0000, en tête de l'album** (le n° 0 du registre `numeros.json`). L'irisée colore le portrait dans sa matière (`.mx-iris`, masqué par le détourage). Après une retouche de cette carte : `node tools/cartes.mjs versions`, puis `node tools/cartes-partage.mjs --images --seul=fig-Q9061`.

**Le Grand Soir** (le godpack) : **un booster sur deux cents** (0,5 %), décidé dans `cartes_ouvrir` qui renvoie `grandSoir`. Cinq cartes d'édition originale ou de manuscrit, la dernière toujours un manuscrit, une chance sur cinq d'être irisée. À 3 boosters par jour, environ un tous les deux mois : assez rare pour se montrer, assez fréquent pour qu'un lecteur régulier le voie un jour. Le taux est écrit deux fois (schema.sql, démo de /cartes/) et affiché dans les règles. Démo : `?demo&grandsoir`.

### La vitrine et les échanges (mission `cartes-echanges`, nov. 2026)

Arbitrages du propriétaire : une vitrine de **dix cartes** par profil ; les
échanges en **proposition directe ET à la bourse** ; **toutes** les cartes
s'échangent (pas seulement les doubles) ; une irisée s'échange **comme irisée**.

- **SQL** : bloc final de `supabase/schema.sql` — tables `cartes_vitrine`
  (publique en lecture) et `cartes_echanges` (RLS : les siens, plus la bourse
  ouverte) ; fonctions `cartes_vitrine_poser`, `cartes_profil` (lisible sans
  compte), `cartes_collection_de`, `cartes_proposer`, `cartes_accepter`,
  `cartes_refuser`. Aucune écriture directe. **Rien ne bouge avant
  l'acceptation, et tout est revérifié à ce moment-là sous verrou** : une carte
  cédée entre-temps rend l'échange « caduc ». Un élément de lot vaut
  `{c: id, t: irisée}`, une carte en double se met deux fois.
- **La bourse** : une offre sans destinataire (`a` null). On l'accepte telle
  quelle si elle demande quelque chose, sinon on y répond par une
  contre-proposition (`parent`). Accepter une réponse referme l'offre et rend
  caduques les autres réponses.
- **`/cartes/`** : sections `#vitrine` et `#echanges` (onglets Reçues, Envoyées,
  La bourse, Proposer, Terminés), boutons « Mettre en vitrine » et « Mettre à
  la bourse » dans la fiche d'une carte. `?avec=<uid>#echanges` ouvre une
  proposition à ce lecteur. Le mode démo (`?demo`) imite tout avec une voisine
  fictive, Rosa.
- **Le profil du forum** (`#u=`) montre la vitrine : `carte.js`, `carte.css`
  et le catalogue n'y sont chargés que si la vitrine a des cartes. Leurs `?v=`
  sont posés par `tools/cartes.mjs versions`, qui couvre désormais
  `oeuvres/forum.html`. Les cartes y font 150 px : en dessous de ~130 px le nom
  passe sur l'image.

### Marx TCG en quatre vues (mission `tcg-vues`, nov. 2026)

Demande du propriétaire : « pas clair, trop imbriqué ». Mesuré avant : une
seule page de 4 800 px au bureau (8 000 sur téléphone) qui empilait boosters,
album, vitrine, échanges et règles, sous trois niveaux de navigation.
**Arbitrage : une vue par activité**, comme Pokémon TCG Pocket ou Marvel Snap,
et **la vitrine dans la Collection**.

- Quatre `<section class="vue" data-vue>` : **Boosters** (le paquet, les
  missions, deux raccourcis chiffrés vers la collection et les échanges),
  **Collection** (le compte par rang, la vitrine en bande, l'album),
  **Échanges**, **Règles** (règles, rangs, manuscrits, FAQ). Une seule à
  l'écran (`html.tcg-vues .vue:not(.on){display:none}`) ; **sans script, tout
  reste visible**, et tout le texte reste dans le HTML servi (référencement).
- L'adresse nomme la vue (`#collection`, `#echanges`…), donc le bouton retour
  marche. Les anciennes ancres restent valables (`ALIAS` : `#album` et
  `#vitrine` → Collection, `#manuscrits` et `#questions` → Règles).
- La barre d'onglets (`#tcgOnglets`) est en haut au bureau, **fixée en bas
  sous 720 px** comme une application, avec la pastille des échanges reçus.
- L'album n'a plus que deux rangées : familles, puis recherche + « Les
  miennes » + un bouton **Filtres** (rang, ordre) qui porte le nombre de
  filtres actifs.
- La vitrine est une bande de petites cartes ; on la réordonne avec
  « Réorganiser ». Les échanges ont un bouton **Nouvel échange** au lieu d'un
  onglet « Proposer », et le composeur s'ouvre avec « ← Retour aux échanges ».
- ⚠️ `.ech-tabs{display:flex}` battait `[hidden]` : le piège connu, revécu.

## Les titres et descriptions de résultat (mission `seo-titres`, nov. 2026)

Mesuré dans Search Console (28 jours au 4 nov. : 116 clics, 2 736
impressions, position 8) : des pages en première page sans clic
(force de travail 196 impressions en position 7,4 pour 0 clic, travail
aliéné 251 pour 3, Karl Marx 232 pour 2), et 41 titres sur 99 au-delà de ce
que Google affiche (jusqu'à 159 caractères pour un chapitre).

**Les règles vivent dans `tools/gen-seo.mjs`** (`titreRes`, `titreNotion`,
`minusc`, en tête du fichier) :
- l'accueil : « Lire Marx : ses œuvres en texte intégral, résumées et expliquées » — il dit ce que fait le site en général, sans énumérer les œuvres (six ne tiennent pas dans un titre) ;
- **pas de tiret cadratin dans un titre ni une description** (arbitrage du propriétaire : « ça fait IA ») : deux-points, virgule ou parenthèse. Seule exception, la notation A—M—A′ ;
- **60 caractères**, le mot cherché en tête, ce qui peut être coupé à la fin ;
- **« | Lire Marx » ne s'ajoute que s'il tient** : Google affiche déjà le nom
  du site au-dessus de l'URL (bloc `WebSite`) ;
- notion : « X chez Marx : définition et explication », raccourci jusqu'à
  tenir ; `meta.seo` quand la notion se cherche sous un autre nom
  (« forces productives », « subsomption formelle et réelle », « aliénation ») ;
- chapitre : « Le Capital, chapitre N, résumé : titre court » — le numéro en
  CHIFFRES (c'est ainsi qu'on le tape), `court` dans le `meta.json` du
  chapitre quand le titre de Roy est long ; la description commence par
  « Résumé du chapitre N du Capital (n en allemand) : » ;
- commentaire : « … : commentaire de texte » (`title` du `meta.json`).

Pages tenues à la main : `<title>`, `description`, `og:title` et
`og:description` réécrits ensemble (même texte, sans la marque pour `og:`).
Descriptions ramenées vers 150-160 caractères, le sujet dans les cent
premiers. Les descriptions de chapitre et de commentaire restent plus longues
(Google tronque, il ne pénalise pas) : le début porte l'essentiel.

Seconde passe le même jour : les descriptions de chapitre et de commentaire
ramenées à 131-159 caractères (récrites une à une) ; la numérotation
allemande n'est dite que si elle DIFFÈRE (chapitres I à IV : « du Capital de
Marx ») ; titres calés sur les requêtes relevées dans Search Console
(« aliénation du travail », « travail aliénant », « accumulation primitive du
capital », « abrégé du Capital » pour Salaire, prix et profit). Search
Console ne montre que 63 requêtes sur 28 jours : le reste est anonymisé.

**L'extrait de l'accueil sur « lire marx » (9 nov. 2026).** Google remplaçait
la description par la réponse de la FAQ sur la gratuité et le compte, qui
commence par « Lire Marx » : la description disait « Lire et comprendre Marx »,
sans l'expression exacte. La description commence donc par « Lire Marx en
ligne et gratuitement », et cette réponse porte `data-nosnippet`. ⚠️ **Sur un
`<span>` DANS le paragraphe, jamais sur `div.hs-faq-a`** : la dérivation du
FAQPage cherche ce `div` à la lettre, et un attribut y ferait sortir la réponse
de la lecture, la question se retrouvant en silence avec la réponse suivante.
Google n'accepte `data-nosnippet` que sur `span`, `div` et `section`. Pour
savoir si un résultat est à jour : l'inspection d'URL de Search Console donne
la dernière exploration, et « Afficher la page explorée » le HTML retenu.

**Re-mesurer vers le 1er décembre 2026** les pages citées plus haut, et les
huit notions retitrées en septembre (aucun clic sous l'ancien format).

### Le partage des manuscrits (mission `cartes-partage`, nov. 2026)

Un tirage se montre, et c'est la meilleure source de liens entrants du site :
les 73 manuscrits (rang 4) ont chacun une page **`/cartes/c/<id>`**
(`cartes/c/<id>.html`) et une image de partage 1200 × 630
(`assets/img/cartes/og/<id>.jpg`, le vrai rendu de la carte), toutes deux
écrites par **`tools/cartes-partage.mjs`** (`--images` pour les images, le
site servi par `tools/serveur.mjs`). `partager()` de `/cartes/` y envoie pour
un manuscrit (`?irisee` pour l'irisée) ; les autres rangs gardent
`/cartes/?carte=<id>`.

**Ces pages sont en `noindex, follow`, et c'est voulu** : trois lignes de
Wikidata par page seraient du contenu mince recopié de Wikipédia, que le site
entier paierait. Elles servent l'aperçu du lien et montrent la carte (recto,
verso au toucher) à qui clique, avec « Ouvrir mes boosters ». Ne pas les
mettre au sitemap, ne pas en faire une par carte. Elles sont autonomes (ni
shell ni bloc AFFICHAGE), comme la 404 ; elles relisent les `?v=` de
`carte.js`/`carte.css` dans `cartes/index.html` : relancer l'outil après
`cartes.mjs build` ou `versions`.

### Logo fantôme, un geste par étape, Firefox, vitrine et échanges (mission `tcg-retouches`, 11 nov. 2026)

- **L'ancien logo (le M) revenait sur le paquet et le dos.** `icon-512.png` a changé de dessin sous le même nom, il est au PRÉCACHE du service worker, et `actifCachePuisReseau` cherchait dans tous les caches : l'entrée du socle passait devant et n'était jamais renouvelée (le rafraîchissement n'écrit que dans les visites). Corrigé trois fois : `sw.js` cherche dans les VISITES d'abord, `VERSION` passe à `lm-3` (purge), et le logo porte un `?v=` dans `carte.css` et `ouverture3d.js`, posé par `tools/cartes.mjs versions`. **Un actif précaché qui change de contenu demande de monter `VERSION`.**
- Les quatre outils des cartes décodent leur chemin (`decodeURIComponent`) : le dépôt vit dans un dossier dont le nom contient une espace.
- **Ouverture : un geste par étape.** Un toucher retourne, le suivant range, le suivant retourne la prochaine (`avancer()`). Plus rien ne s'enchaîne, rare ou non. Supersède « toucher la pile range et retourne la suivante ».
- **La fiche d'une carte redit les jetons de la bougie** (`dialog.fiche{--ink…}`) : son voile est sombre dans les trois modes, et au jour le texte et les boutons étaient sombres sur sombre.
- **`.ct-face{isolation:isolate}`** : sans lui, Firefox dessine le verso en miroir et décalé d'une largeur de carte (une face tournée qui contient un mode de fusion). Firefox se teste avec Playwright (`npx playwright install firefox`, hors dépôt).
- **Vitrine** : l'emplacement « + » ouvre un panneau (`#vitPick`) : recherche dans ses cartes, on touche pour ajouter, on retouche pour retirer. La fiche garde « Mettre en vitrine ».
- **Échanges** : trois onglets (`encours` — « À vous de répondre » puis « En attente de leur réponse » —, `bourse`, `historique`), et un composeur en trois étapes (avec qui, je donne, je demande) où l'on choisit dans une GRILLE de petites cartes (`.pk`, `pickHtml`), avec un bilan collant et le bouton d'envoi. `.pk` sert aussi à la vitrine.
- Piège : `.cmp-col h3` et `.ech-cote h3` attrapaient le NOM des cartes (un `h3.ct-nom`) : sélecteurs d'enfant direct (`>`).

### Le catalogue s'ouvre au contemporain et à la France (mission `cartes-contemporaines`, 11 nov. 2026)

**7 125 cartes** (321 de plus), **87 manuscrits**. Demande du propriétaire : des cartes sur le monde d'après 2000 et l'actualité des révoltes (Gilets jaunes, ZAD, 17 octobre 2026…), et des raretés cohérentes vues de France (« la CGT ne peut pas être une carte ordinaire »).

- **`node tools/cartes.mjs complement`** ajoute au catalogue EXISTANT les titres de `main.json` (dates, ajouts) qui n'y sont pas, sans réinterroger tout Wikidata : le cache des réponses vit dans le dossier temporaire du système et **se vide** ; `build` refuse désormais de tourner sans lui (il aurait désactivé six mille cartes). Les titres se résolvent par l'API de Wikipédia (redirections suivies). Rang d'une carte neuve : seuils fixes sur la notoriété, date clé au moins reliée, puis `rang` (par identifiant), `rang_noms` (par nom unique) et `legendaires`.
- Ajouts : mouvements et révoltes depuis 1994 (Chiapas, Seattle, Gênes, banlieues 2005, CPE, printemps arabe, Indignés, Nuit debout, loi Travail, ZAD, Sivens, Sainte-Soline, retraites 2019 et 2023, Nahel, Hirak, Chili, Hong Kong, George Floyd, Femme Vie Liberté, **manifestations des 17 et 24 octobre 2026**, mouvement social d'octobre 2026…), figures, organisations (Soulèvements de la Terre, Solidaires, Attac, Black Lives Matter…), films et livres, et les classiques français qui manquaient (Croizat, Krasucki, Séguy, Blum, Robespierre, Hugo, Zola, CFDT, FO, CNR, Sécurité sociale, accords de Matignon et de Grenelle…).
- **La liste des manuscrits est ROUVERTE par le propriétaire** (supersède « ne pas rouvrir ») : CGT, PCF, Front populaire, Gilets jaunes, massacre du 17 octobre 1961, Beauvoir, Fanon, Bourdieu, Robespierre, Hugo, Zola, *Germinal*, *Les Misérables*, *La Liberté guidant le peuple*. Une cinquantaine de cartes françaises montent en édition originale (`rang` de main.json).
- Pièges : un article « Mort de… » ou « Affaire… » rangé parmi les figures est un ÉVÉNEMENT (le complément le déplace) ; un titre peut tomber sur une page d'homonymie (écartée faute de date et de métier) ; **Wikidata donne à certaines entités un seul libellé « mul »**, et le service de libellés rend alors le QID (Mélenchon, Pancho Villa) : on redemande le libellé.
- Après un complément : cadrage (`tools/cadrage.swift` plante sur le dossier entier, on le lance sur les nouvelles images une par une, puis `cartes.mjs cadrage`), `cartes-partage.mjs --images` (puppeteer-core emprunté au dossier `LM_MODULES`, le dépôt du jeu n'étant plus sur le Bureau), et **le SQL seulement APRÈS la mise en ligne** : le serveur ne doit pas tirer une carte que la page ne connaît pas encore.
- **La vitrine se réorganise à la main** : on saisit une carte (tout de suite à la souris, après un appui long de 320 ms au doigt pour ne pas voler le défilement de la bande), elle se soulève, les autres lui font place, on la pose (`vitLever`, `vitFin`). Un simple toucher ouvre toujours la fiche ; les flèches de « Réorganiser » restent pour le clavier. Le geste au doigt n'a été éprouvé qu'à la souris.
- **Les militants de la gauche française d'aujourd'hui** (même jour) : 69 figures de plus (**7 194 cartes**) — syndicalistes, élus, intellectuels, Gilets jaunes, artistes — et des rangs remontés à la main (`rang_noms`) : le classement par nombre de Wikipédias met au rang le plus commun quelqu'un de connu surtout en France (Poutou, Arthaud, Krivine, Ruffin passent en édition originale). Après un complément, `scratchpad/suite.py` de la séance (non versionné) cadrait les nouvelles images une par une et écrivait le SQL des seules lignes changées : la marche à suivre est celle-là.

### Le classeur : la collection refaite (mission `collection-classeur`, 11 nov. 2026)

Demande du propriétaire : revoir la présentation de la collection en s'inspirant des jeux de cartes en ligne, avec des filtres pertinents. **7 203 cartes** (le PS français, Glucksmann, Hollande, Jospin, Royal… entrent au passage).

- **Trois questions dans l'ordre où on se les pose** : lesquelles (sélecteur « Mes cartes · Manquantes · Toutes »), de quelle famille (pastilles qui disent ce qu'on en a, « Figures 12 / 4 446 »), dans quel ordre (tri visible : rareté, dernières obtenues, numéro, nom, année, nombre d'exemplaires). Le reste vit dans un panneau « Filtres » déplié dans la page (plus de menu flottant) : rang, époque (les six de `Carte.EPOQUES`), et « En double », « Irisées », « Obtenues cette semaine ». Chaque filtre posé devient une pastille qu'on retire d'un toucher, avec « Tout effacer ».
- **Triée par rareté, la grille est groupée par rang** (`.alb-sec` : « Manuscrits 3 / 87 » et une barre). Les six tuiles de rang de la tête sont des BOUTONS qui filtrent l'album. Bouton de densité (petites cartes, `.alb.serre`). Le tri et la densité sont retenus (`liremarx.cartes.album.v1`). Par défaut : les plus rares d'abord.
- États vides : classeur vide → « Ouvrir un booster » ; aucun résultat → « Effacer les filtres ».
- **Œufs de Pâques** (`OEUFS` dans /cartes/) : une carte retournée trois fois dans sa fiche peut en faire sortir une autre qui dit son mot (le PS → Raphaël Glucksmann, « Allez la France ! »). Le PS dit « Vive la Fraaaance ! » avec un extrait de deux secondes d'un meeting de Glucksmann (`assets/audio/vive-la-france.mp3`, fourni et voulu par le propriétaire, qui en porte le risque de droits) ; sans champ `son`, un œuf parle par la synthèse vocale du navigateur.
- **L'œuf du PS se déclenche AU TIRAGE** (même jour, 2e passe) : quand la carte du Parti socialiste sort d'un booster, un petit personnage (`.oeuf` > `.gk` : la photo de la carte de Glucksmann cadrée sur le visage, un costume et deux bras levés en CSS) surgit du coin de la carte, crie en dodelinant, puis rentre. Le son (« Allez, tous ensemble, vive la France ! », 5,42 s → 8,97 s de la vidéo fournie, début réglé à l'oreille par le propriétaire) est **déverrouillé pendant le geste du lecteur** (`oeufSon` : lecture muette puis pause) et joué quand la carte est posée — Safari refuse un son hors d'un geste. Trois retournements dans la fiche le rejouent. Essai en démo : `?demo&tire=org-Q170972`. L'extrait a été coupé à la courbe de volume, sans écoute.
- **Les favoris** (table `cartes_favoris`, RLS à soi seul, appliquée en base) : une étoile sur la carte qu'on vient de tirer (`#bstFav`, hors du bouton de la carte), un bouton dans la fiche, un volet « Favoris » dans le sélecteur de l'album et une pastille sur la vignette. Bascule optimiste (`basculerFavori`), favoris de démo dans `liremarx.cartes.demo.fav.v1`.
- Piège : dans /cartes/, **`parRang` appartient au tirage du mode démo** (un `var` de bloc est de portée fonction) ; l'album a failli le lui voler et le booster de démo ne s'ouvrait plus. Les comptes par rang de l'album s'appellent `rangAlb`.
- **L'œuf du PS, version satirique** (demande du propriétaire) : pendant que le personnage crie, un panneau « Présidentielle » fait dégringoler le score du parti (28,6 % en 2012, 6,4 % en 2017, 1,7 % en 2022 — premiers tours de Hollande, Hamon, Hidalgo), la rose qu'il tient au poing pique du nez, des confettis tricolores tombent, et la légende sous la carte dit « pièce de collection, il n'en reste presque plus ». Piège : **la classe `.fond` est prise par le fond animé du site** (`assets/fond.css`) ; posée sur le panneau, elle le plaquait derrière le personnage. Ne pas nommer `fond` un état.
- **L'étoile au coin de chaque carte de l'album** (`.alb-c` > `.alb-it` + `.alb-fav`, deux boutons FRÈRES : un bouton ne s'imbrique pas dans un autre) : en favori d'un toucher, sans ouvrir la fiche. Toujours visible au doigt et quand la carte est favorite ; à la souris, elle paraît au survol ou au focus. Dans le volet « Favoris », une carte qu'on retire s'en va ; ailleurs la grille ne bouge pas.
- **L'album garde la place du lecteur** : `filtrer(true)` redessine autant de cartes qu'avant et remet le défilement (favori posé depuis la fiche, session qui se rafraîchit via `rafraichirEtat`). Avant, toute reconstruction ramenait aux 48 premières cartes, donc en haut de page. Seul un vrai choix de filtre repart du début. À la fermeture de la fiche, le focus revient à la carte avec `preventScroll`.
- **Revenir d'un autre onglet ramenait en haut de la collection.** Cause : `chargerCollection` VIDAIT `col` puis le remplissait pendant que le réseau répondait, et le retour sur l'onglet lance deux rafraîchissements (la visibilité et la session) : le second rendait un classeur vide, puis l'album repartait du début. Corrigé à la source : la collection et les favoris se lisent dans un objet neuf échangé à la fin ; un seul `rafraichirEtat` à la fois ; et l'album n'est redessiné que si `empreinte()` (collection + favoris) a changé. **Règle : ne jamais vider un magasin avant un `await` ; on remplit à côté, on échange.**

### Les manuscrits en pleine carte (mission `manuscrits-full-art`, 12 nov. 2026)

Demande du propriétaire : les « cinq étoiles » en full art qui brillent, sans abîmer l'irisée. Un manuscrit **qui a une image** (80 sur 87, hors Karl Marx qui garde son dessin) porte la classe `ct--full` (posée par `html()` de carte.js) : la photographie, virée à l'or, occupe TOUTE la carte ; le cadre d'époque, le motif et le filigrane disparaissent ; le nom se pose en bas sur une nuit qui monte (`.ct-art::after`, z-index 3) ; un reflet d'or traverse l'image (`.ct-art::before`, `ct-reflet`). Restent le double filet d'or, le filet rouge, les fers, les éclats. Les sept manuscrits sans image gardent l'ancien dessin (emblème sur la nuit).

- **L'irisée en pleine carte** : image en noir et blanc ASSOMBRIE (`brightness(.8)`) sous l'arc-en-ciel (`.ct-tirage::before` à .82), bandes de prisme en `soft-light`, feuille holographique en `soft-light` et non `color-dodge` — en `color-dodge` et à pleine luminosité, une image claire (Commune de Paris, Mai 68) brûlait au blanc. Nom irisé, nuit violette.
- Toutes les règles sont préfixées `.ct.ct--r4.ct--full` (0,4,0) pour passer devant les règles d'époque (0,3,0).
- **Le sceau « M » est retiré** de tous les manuscrits (Marx compris), à la demande du propriétaire : les cinq losanges, à l'or, disent le rang (ils étaient masqués sur ce rang).
- Après une retouche : `cartes.mjs versions`, puis `cartes-partage.mjs --images` (il lui faut `tools/serveur.mjs` sur le port **8840** et `LM_MODULES`).

### Trois boosters par heure, vingt en attente (mission `boosters-jauge`, 12 nov. 2026)

**Supersède « 3 boosters de 5 cartes par jour ».** Une JAUGE (`cartes_jauge` : `n`, `depuis` en ms) se recharge d'un booster toutes les **vingt minutes**, jusqu'à **20**. Elle se calcule à la lecture (`cartes_jauge_lire(u)`, interne, verrouillée) : rien ne tourne en tâche de fond ; pleine, elle ne compte plus, et recommence à compter quand on en ouvre une. Un compte sans jauge part de 3. `cartes_etat` rend `jauge`, `jaugeMax`, `pas`, `prochain` (ms, null si pleine) et `maintenant` (l'heure du serveur fait foi pour le minuteur) ; `cartes_ouvrir` rend tout l'état plus `cartes` et `grandSoir`. On ouvre la jauge d'abord, la RÉSERVE ensuite (cadeaux, bienvenue, missions : elle ne périme pas et n'est pas plafonnée).
- **Les missions** mettent désormais leur booster dans la réserve (trois par jour au plus, compteur `cartes_jours.bonus`), au lieu d'allonger la journée.
- La page montre vingt crans (`.cpt-jauge`), les ronds rouges de la réserve, et un minuteur MM:SS jusqu'au prochain booster (« Jauge pleine » sinon) ; à zéro, elle relit l'état. Démo : `?demo&pas=<secondes>` pour voir la jauge se remplir vite.
- Textes mis à jour partout (règles, FAQ, méta, Game JSON-LD, image de partage, modale d'inscription). `shell.js?v=29`.

## La navigation du téléphone (mission `navigation-iphone`, nov. 2026)

Premier volet d'une refonte « modèle iPhone » demandée par le propriétaire pour tout le site hors accueil : l'ergonomie et la place des commandes disent quoi faire, le texte d'INTERFACE se réduit à une icône et un mot. **On ne coupe pas le texte à lire** (essais, résumés, FAQ : c'est le produit et le référencement). Une icône de navigation garde son mot ; seule une commande répétée (précédent, plein écran) peut être une icône seule, avec son nom accessible. Suite prévue, une pièce à la fois, validée par le propriétaire : l'atelier de lecture, puis carnet, forum, messages, compte.

- **Sous 861 px, une barre d'onglets en bas** (`nav.lm-tabbar`, `buildTabbar()` / `wireTabbar()` dans shell.js) : Lire, Glossaire, Forum, Marx TCG (des ANCRES ; Marx TCG a remplacé le Carnet à la demande du propriétaire, avec la pastille des boosters `#tbarCartesN`, copie de `#sbCartesN`) et **Plus** (un bouton). « Lire » couvre `/oeuvres/*` sauf carnet, forum, messages (le carnet vit dans « Plus »). Le bouton ☰ disparaît (`html.lm-tabs .sb-toggle`).
- **« Plus » ouvre la barre latérale en FEUILLE** : même nœud `#sidebar`, mis en grille de tuiles par shell.css, qui monte du bas au-dessus de la barre. Les quatre destinations de la barre n'y sont pas redites. Échap referme et rend le focus ; fermée, la feuille est en `visibility:hidden` (hors tabulation).
- **`--tab-h`** est la hauteur de la barre (0 au bureau) : `body` prend ce rembourrage, et tout ce qui est fixé en bas s'y cale (`.lm-haut`, toasts, pastilles de notes, `.lm-bv`…). Tout nouvel élément fixé en bas doit l'ajouter.
- **En lecture** (`body.at-reading`) la barre s'efface quand on descend (`html.lm-tabs-bas`) et revient quand on remonte. Elle ne paraît pas en plein écran (`at-plein`), dans une conversation (`mg-convo`), ni pendant l'entrée du carnet.
- **Une page qui a sa propre barre du bas n'en reçoit pas** (test : `#tcgOnglets`, Marx TCG) : ☰ y reste et ouvre la même feuille, complète.
- z-index : barre 121 (au-dessus du voile 119 et de la feuille 120, sous la feuille de lecture 130 et les modales 140).
- Pièges : les pages sans `box-sizing:border-box` global (/cartes/) faisaient déborder les tuiles ; `.lm-bv` passait par-dessus la feuille. puppeteer-core se trouve dans `~/Projets/Philo/circuit-du-capital/node_modules`.
- `shell.css?v=20`, `shell.js?v=33`. Non vérifié : un vrai iPhone, le mode édition à l'image.

## La liseuse, modèle iPhone (mission `atelier-iphone`, nov. 2026)

Deuxième volet de la refonte « modèle iPhone ». Mesuré avant à 375 px : huit boutons dans la barre de lecture, qui débordait (« Notes » coupé) ; des réglages en long panneau qui poussait le texte, avec des segments « Off / On » et deux paragraphes d'explication.

- **Les réglages** (`renderSet` de reader-tools.js, classes `.rs-*` en fin d'atelier.css) : des groupes de lignes, une valeur ou un **interrupteur** (`role="switch"`, `data-sw`) par ligne, les fonds en quatre pastilles, **aucune phrase**. Popover au bureau, **feuille** sous 600 px, où ils portent aussi « Écouter » et « Plein écran » (`.rs-actions`, `data-rs`). Le panneau n'est jamais réécrit après un réglage (focus).
- **La barre sous 600 px** tient sur une rangée sans défiler : précédent, **le titre de ce qu'on lit** (numéro en or + titre tronqué ; il ouvre le sommaire), suivant, l'appareil (ampoule), les notes, Aa. Le titre est LU dans le sommaire (`.sm-it.is-cur`) par `syncTitre()` et suivi par un observateur : la page n'appelle rien. L'ordre est fait en CSS (`order`), « Écouter » et « Plein écran » y sont masqués.
- **La feuille a quatre sources** (`sheetEl`, `SH.el`) : `atl3Toc`, `atl3Marge`, et les popovers `set` et `notes` sous 600 px (déplacés, remis à leur place ; retirés si la barre a été reconstruite entre-temps). Son en-tête porte **deux volets** « Sommaire · Ce chapitre » sous 900 px (on passe de l'un à l'autre sans refermer), sinon un titre ; la fermeture est une croix ronde. `.atl3-lab` est masqué dans la feuille (l'en-tête le dit).
- « Notes » : deux lignes, un nom et un compte, plus de phrase.
- Plein écran sur téléphone : la sortie se pose en bas à gauche (elle recouvrait la barre).
- Vérifié à 375 px sur les six ateliers (rangée sans débordement, titre juste), réglages éprouvés (taille, interrupteurs, fond, plein écran, Échap), volets, notes ; 1000 et 1440 px inchangés hors le panneau de réglages. Non fait : sonde de contraste complète, vrai iPhone.
- `atelier.css?v=20`, `reader-tools.js?v=8`.

## Le forum, modèle iPhone (mission `forum-iphone`, nov. 2026)

Troisième volet. **Supersède l'anatomie de la carte décrite plus haut** (colonne de soutien à gauche, carte « Ouvrir une discussion… », rail « La place commune »).

- **En-tête** : « Forum », deux comptes (`#pfStats`), plus de sur-titre ni de phrase. Les usages restent dans le rail au bureau (une seule carte) ; sous 1020 px ils s'ouvrent par le bouton « i » (`#pfInfo`, classe `info-on` sur `#pfCols`).
- **Barre collante** (`top:44px`, aussi sur téléphone) : les trois tris en sélecteur segmenté, **le bouton d'écriture à droite** (`.pf-write`, `data-act="compose"` ; rond avec un crayon sous 700 px, nom accessible gardé), les filtres par œuvre en rangée qui défile, avec leur compte.
- **Carte** : œuvre, cachet + signature, ancienneté ; titre ; citation ; extrait ; puis des **pastilles** (`.pf-pill`) : soutien (flèche + compte, `voteHtml`, `data-act="vote"`), réponses (compte), « Passage ». Plus de colonne de vote ; `vote-txt` et `data-vote-t` n'existent plus.
- **Fil** : retour « ‹ Forum » ; Soutien, Répondre, et les gestes rares (Signaler, Supprimer, Masquer) derrière **« ⋯ »** (`<details class="pf-more">`, sans script). La confirmation de suppression reste en ligne.
- **Composeur** : feuille qui monte du bas sous 700 px (`.pf-scrim` + `.pf-composer` fixes), carte en tête du fil au bureau ; trois champs étiquetés d'un mot, un seul bouton « Publier », croix et Échap pour fermer, focus rendu au bouton d'écriture.
- **États** : une marque, un mot, au plus un bouton. Toasts raccourcis et au vouvoiement.
- Pièges : la rangée de filtres en `nowrap` élargissait la colonne du fil (`1fr` sans `minmax(0,…)`, `.pf-main` sans `min-width:0`) — 60 px de débord à 375 px ; `.pf-post{overflow:hidden}` coupait le menu « ⋯ ».
- Pour tester avec des discussions : intercepter les requêtes `rest/v1/public_notes` et `note_votes` dans puppeteer et rendre des lignes fictives ; forcer `SHELL.auth.user` et `.profile` par `defineProperty` pour ouvrir le composeur. La base locale ne rend aucune discussion.
- Vérifié à 375 et 1440 px (fil, vue de fil, menu, composeur, Échap, « i »), bougie et jour à l'image. Non vérifié : publication réelle avec un compte, édition à l'image, sonde de contraste.

## Le carnet, modèle iPhone (mission `carnet-iphone`, nov. 2026)

Quatrième volet. Le cahier (papier, page de titre, cahiers par œuvre) ne change pas : c'est un document. Ce qui change, c'est l'outillage.

- **La barre** (`#cnTools` > `.cnb-row` + `.cnb-more`) : au bureau, une rangée comme avant (les deux enveloppes sont en `display:contents`, l'ordre vient de `order`). **Sous 680 px, une rangée collante** — chercher, filtres, écrire — au lieu de trois rangées qui ne collaient plus (132 px) ; couleurs, « Avec note », l'ordre et l'export se déplient par `#cnFilt` (classe `filtres-on`), qui porte le nombre de filtres posés (`#cnFiltN`).
- **Les gestes d'une note** : « Passage » (flèche + mot, c'est une destination), puis deux pictogrammes nommés, le crayon (ajouter ou modifier la note) et la corbeille. La confirmation reste en ligne (« Effacer ce passage ? » Effacer / Garder).
- La ligne de synchronisation : « Sur cet appareil seulement · Se connecter ». L'export : « Texte · Markdown », « Sauvegarde · JSON ».
- Pour tester : semer `liremarx.anno.v1` par `evaluateOnNewDocument` (clés `œuvre|section`, couleurs `gold|red|blue|green`), page ouverte avec `?skip-anim`.
- Vérifié à 375 et 1440 px (barre, filtres et pastille, édition, confirmation). Non vérifié : jour et édition à l'image, synchronisation avec un compte.

## Les messages, modèle iPhone (mission `messages-iphone`, nov. 2026)

Cinquième volet. Le partage des rôles ne change pas (`SHELL.social.dm` possède les données, la page rend ; squelette écrit une fois, fil qui s'ajoute).

- **En-tête** : « Messages », sans sur-titre ni phrase.
- **La liste** : un champ « Écrire à… (pseudo) » et un bouton rond (crayon) ; les conversations sans intitulé (il reste en `.sr-only`), avatar de 44 px, aperçu, heure ou pastille de non-lus ; « Lecteurs du forum » sans phrase d'explication. Sous 900 px la liste n'est plus une carte : des lignes réglées, pleine largeur.
- **La conversation** : le nom seul (plus de « Conversation privée »), bulles en Inter, séparateurs de jour sans cadre, champ arrondi et **bouton d'envoi rond** (flèche ; `aria-label` « Envoyer »). La ligne « Entrée envoie… » est partie (elle vit dans le `title` du bouton).
- **Sous 900 px une conversation prend tout l'écran** sous la barre du haut (`body.mg-convo .mg-thread-pane` en `position:fixed`, `top:44px`, `bottom:0`), le champ collé en bas ; l'en-tête de page, le pied de page et la barre d'onglets s'effacent. Retour par le chevron doré.
- **Les états** : un titre, au plus une ligne, au plus un bouton (`gateP` masqué quand il est vide).
- Pour tester : intercepter `shell-social.js` dans puppeteer et lui ajouter un faux `dm` (status, contacts, convo, messages, open, close, send, onChange…) ; **un navigateur NEUF par largeur**, sinon le service worker enregistré par la première page sert le script du cache et le faux n'est pas chargé.
- Vérifié à 375 et 1440 px (liste, conversation, envoi). Non vérifié : envoi réel, réception en direct, jour et édition à l'image.

## Mon compte, modèle iPhone (mission `compte-iphone`, nov. 2026)

Sixième et dernier volet de la refonte. Le panneau garde sa forme de septembre (tête d'identité, trois onglets) ; ce qui change :

- **Plus de sur-titre « Mon compte »** ni de phrase sous le titre. En invité, le titre est « Mon compte » et le sélecteur dit « Se connecter / Créer un compte ».
- **Inscription** : les quatre gains tiennent en une ligne chacun (icône + quelques mots).
- **Profil** : les intitulés « Votre identité publique » et « Photo » sont partis (les champs ont leurs étiquettes), « Changer la photo », « Aperçu sur le forum », « Votre e-mail reste privé. »
- **Lecture** : quatre chiffres aux libellés d'un ou deux mots (passages, notes, chapitres lus, sur le forum), « Reprendre », « Derniers passages », « Mon carnet ».
- **Compte** : des **groupes de lignes** (`.ac-list` > `.ac-li`, fin de shell.css) — e-mail et date, puis « Changer le mot de passe » et « Confidentialité » avec un chevron, « Télécharger mon carnet » (JSON), « Se déconnecter », « Supprimer mon compte ». **La confirmation de suppression garde son avertissement** (ce qui est effacé, irréversible), raccourci ; le focus va toujours sur Annuler.
- Pour tester connecté : semer `sb-<ref>-auth-token` dans localStorage (session à faux JWT, `expires_at` futur) et intercepter `supabase.co` (profils, comptes en `HEAD` avec `content-range`, annotations). Un navigateur neuf par passe.
- Vérifié à 375 et 1440 px : connexion, inscription, profil, lecture, compte, mot de passe déplié, suppression. Non vérifié : connexion et enregistrement réels, jour et édition à l'image.
- `shell.css?v=21`, `shell.js?v=34`.

## La console d'administration : liremarx.com/admin (déc. 2026)

Reprise de la console de Philo TCG (philotcg.com/admin), à la demande du propriétaire. `admin.html` à la racine (servi à `/admin`, `noindex` par la balise et par `_headers`), `assets/admin/admin.js` et `assets/admin/admin.css`. Démo sans serveur : `localhost:<port>/admin?demo` (`node tools/serveur.mjs <port>`).
- **Huit onglets** : Accueil (à traiter, état de la base, la journée, deux courbes), Tâches (Kanban : signalements du forum, bugs et idées), Lecteurs (tous les comptes, la fiche complète, le muet), Activité (rétention par cohorte, courbes, lecture par œuvre, forum, messages, Marx TCG), Modération (signalements, 60 dernières notes du forum à masquer ou rétablir, lecteurs muets), Serveur, Journal, Accès.
- **Les morceaux génériques sont recopiés tels quels de la console de Philo** (graphiques, Kanban, rétention, porte ; chaque bloc dit de quelles lignes de `cartes/admin.js` il vient) ; le reste est propre à Lire Marx. La feuille est celle de Philo, avec en fin de fichier la palette « sombre-chaude » et les polices du site.
- **Serveur** : `supabase/admin.sql`, appliqué le 6 déc. 2026 (migrations `lm_admin_console`, `lm_admin_stats_variable`), éprouvé sur la vraie base dans des transactions annulées (toutes les lectures, muet qui bloque un message puis se lève, non-administrateur refusé). Fonctions `lm_admin_*`, toutes gardées par `lm_admin_garde()`.
- **Les administrateurs SONT les modérateurs** (table `moderators`, qui gagne `depuis` et `par`) : l'onglet Accès remplace l'insertion à la main au tableau de bord, et donner l'accès donne aussi « Masquer » sur le forum.
- **`reports` gagne un statut de tâche** (`statut`, `priorite`, `ordre`, `note`, `maj`) ; un déclencheur tient `statut` et `resolved` d'accord : le site n'a rien à changer.
- **Le muet** : `lm_sanctions` ; des déclencheurs AVANT insertion sur `public_notes` et `direct_messages` refusent l'écriture (« vous ne pouvez plus écrire jusqu’au… »). Le lecteur lit toujours.
- **« Actif »** = une trace laissée ce jour-là (passage surligné, note, soutien, message, chapitre fini, booster, carte obtenue) ou une connexion (`lm_activite()`) : le site n'a pas de relevé des visites.
- **`lm_retours` et `lm_retour_envoyer(genre, texte, contexte)`** sont prêts pour un futur formulaire « Signaler un bug / Proposer une idée » (pas encore sur le site) ; le Kanban les montre déjà.
- **Toute l'histoire** : `lm_admin_stats(0)` part du premier compte (7 juin 2026). C'est la période par défaut de l'onglet Activité (« Tout », puis 7, 30, 90 j) et celle des courbes de l'Accueil ; la série porte aussi `comptes` (le total à chaque jour). Migration `lm_admin_stats_depuis_le_debut`. Vérifié sur la vraie base : 183 jours, la somme des jours redonne les totaux.
- **L'entrée** : Mon compte → Compte → « Administration », une ligne qui n'existe que si `SHELL.mod.isMod()` (shell.js, `shell.js?v=35`).
- **Pas d'alertes ni de tâches automatiques** : le projet (offre gratuite) n'a ni pg_cron ni pg_net.
- ⚠️ En PL/pgSQL, ne jamais nommer une variable comme une colonne lue (`n` de `cartes_collection`) : « column reference is ambiguous » (payé à la première application).

## Les études sur Marx : `/etudes-sur-marx` (mission `etudes-sur-marx`, janv. 2027)

Demande du propriétaire : « un outil qui centralise toute la recherche autour et à propos de Marx ». Arbitrage : **le français d'abord**. Un catalogue de références (environ 3 800 études, 950 « voisines »), cherchable par titre, auteur, revue, thème, type, œuvre, période et accès libre.

- **`tools/etudes.mjs`** (à la main, pas une étape de build) relève la BnF, Crossref (Persée, Cairn, OpenEdition, Érudit), HAL et OpenAlex, trie, et écrit `etudes/catalogue.json` plus ce qui se lit sans script dans `etudes-sur-marx.html` (marqueurs `ETUDES:`). Puis `node tools/gen-seo.mjs`, qui pose les blocs. `build` reconstruit sans réseau depuis le dernier relevé (dossier temporaire du système). Derrière un proxy : `node --use-env-proxy`.
- **On publie des références et des liens, jamais un résumé ni un extrait** (droits des auteurs).
- **Le tri** : `f: 2` = Marx ou le marxisme dans le titre, ou Marx pour sujet à la BnF (affiché par défaut) ; `f: 1` = dans les mots-clés seulement (« Études voisines »). Le résumé ne suffit pas : il faisait entrer le « générateur de Marx » des électriciens. Les AUTRES Marx (William, Leo, Roger, Harpo…) sont effacés du texte avant la recherche (`AUTRES`).
- **Thèmes, œuvres et notions viennent de règles** sur le titre et les mots-clés ; la page le dit. Un titre abîmé, un hors-sujet ou un oubli se corrige dans **`etudes/main.json`** (`corriger`, `exclure`, `ajouter`), jamais dans le catalogue.
- **« Ce qu'en dit la recherche »** (`blocEtudes` de gen-seo) : sur les pages de notion (4 au plus) et de chapitre (3 au plus), des études qui nomment la notion ET Marx dans leur titre. Sous deux, pas de bloc. Une clé de `NOTIONS` sans page fait échouer la génération.
- **La forme : propre, sans décor** (3e dessin). La COURBE des parutions porte la page (repères historiques, deux poignées `<input type=range>`, clic sur une barre = une année), les quatorze thèmes sont de petites courbes, une seule couleur d'accent (`--red`), titres en Inter, liste groupée par année, « Lire » et « Citer » en mots. Le ciel étoilé y est coupé (`data-fond="aucun"`). **Écartés par le propriétaire, ne pas y revenir** : la liste sous des pastilles (« très moche »), puis le meuble à tiroirs de bois et ses fiches de bristol (« encore très moche »).
- **La liste** : types en onglets, ligne collante (nombre, filtres, tri), et la même courbe en petit qui marque l'année lue et y saute au clic (`saute()` : la liste repart de là, « Afficher les précédentes » remonte). Mots cherchés surlignés.
- **La fiche** (`ouvre()`, `#fiche=<id>`) : à côté de la liste au-dessus de 1100 px, en feuille sur téléphone. Résumé, mots-clés, pages et lien direct sont demandés **en direct** à HAL, OpenAlex et Crossref par le navigateur du lecteur : **rien n'est recopié chez nous** (les résumés appartiennent à leurs auteurs), et les mentions légales le disent. Pas de page HTML par étude : 3 800 pages d'une référence chacune seraient du contenu mince. Les blocs « Ce qu'en dit la recherche » mènent à la fiche.
- **L'accès libre** vient d'OpenAlex, DOI par DOI (`releveAcces`) : sans cela la page en annonçait 649 au lieu de 1 559.
- **SEO et GEO** : « en chiffres », FAQ (`#questions`), `CollectionPage` + `ItemList`, `Dataset` (avec le CSV), fil d'Ariane et `FAQPage` sont tous COMPTÉS par l'outil : ne rien y écrire à la main. `etudes/etudes-sur-marx.csv` est le jeu de données public. Image de partage : `assets/img/etudes-og.jpg`.
- **La mise à jour hebdomadaire** : `.github/workflows/etudes.yml`, chaque lundi, pousse sur `main`. Une source muette ou un catalogue réduit de plus de 5 % arrête tout sans rien publier. Une entrée neuve porte sa date (`e`) et s'affiche « Nouveau » deux semaines ; `--sans-date` pour reconstruire sans marquer de nouveautés. Le secret `OPENALEX_API_KEY` est facultatif. **Avant de travailler sur le PC, `git pull`** : la machine commite sur `main`.
- **Un seul gabarit** : `etudes/etudes.js` est exécuté par l'outil (ce qui se lit sans script) ET par la page. Forme dans `etudes/etudes.css`. Les `?v=` des trois fichiers sont posés par l'outil : le relancer (`build`) après toute retouche. L'adresse retient les filtres (`#theme=`, `#oeuvre=`, `#notion=`, `#q=`, `#de=`…).
- **OpenAlex** : sans clé, on n'a que la première page de chaque requête (les 200 plus citées). Avec une clé gratuite, tout le reste (environ 5 900 notices en français) : `OPENALEX_API_KEY=… node tools/etudes.mjs`. **Branche écrite, pas éprouvée.** La clé ne se commite jamais.
- **Avant 2000, tout dépend de la BnF et de Persée.** HAL date de 2001 : la première version n'avait que 80 études par décennie pour les années 1970 et 1980, et le propriétaire l'a vu (« pourquoi si peu avant 2000 ? »). La BnF (API SRU) est lente et coupe les connexions : lots de cent gardés sur disque, le relevé reprend où il s'est arrêté (compter cinq minutes). Un livre et ses rééditions ne font qu'une ligne, à la date la plus ancienne. Les textes de Marx et d'Engels eux-mêmes sont écartés. Avant 1870, tout « Marx » est un homonyme.
- **theses.fr et Isidore** ne répondaient pas depuis le cloud (connexion coupée) : à essayer depuis le PC.
- `shell.js?v=36`. ⚠️ Un clone superficiel fausse les `lastmod` du sitemap (ils viennent de `git log`) : `git fetch --unshallow` avant gen-seo.
- **L'anglais et l'allemand** (janv. 2027, règles dans `tools/etudes-langues.mjs`) : OpenAlex seul, dont les pages se tournent désormais SANS clé (le français y a gagné 2 000 études ; remplace ce qui est dit plus haut de la clé). L'allemand entier (4 900), l'anglais cité au moins cinq fois, un peu moins pour les récentes (8 400) : sans ce seuil, quarante mille titres. **Le français seul s'affiche par défaut** (`#etLg`, « Français uniquement »), arbitrage du propriétaire ; `catalogue-en.json` et `catalogue-de.json` ne se chargent que sur demande (`#langue=en|de|tous`). Thèmes, œuvres et notions ont leurs mots dans chaque langue ; les blocs des pages de notion restent en français. Écartés : les textes de Marx lui-même, le générateur et l'échelle de genou « de Marx », les lieux (Karl-Marx-Stadt), les homonymes (`BRUIT`, `LIEUX`, `PRENOMS`).
- **La section de l'accueil** (`.hs-etudes`, entre l'abécédaire et le forum) : la courbe toutes langues, un compteur, cinq livres (`accueil` de main.json), inscrits par `tools/etudes.mjs` (marqueurs `ACCUEIL-ETUDES`). `etudesTemps()` de home.js : le défilement est le temps qui passe (`--t`, 999 par défaut donc finie sans script), mesuré sur le PIED de la courbe.
- **Un changement de règle se construit avec `build --sans-date`**, sinon tout ce qu'il fait entrer s'affiche « Nouveau ».
