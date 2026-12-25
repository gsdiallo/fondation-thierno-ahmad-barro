# Fondation Thierno Ahmad Barro — site officiel

Site vitrine statique de la **Fondation Thierno Ahmad Barro**, qui prolonge une œuvre éducative familiale née à Mbour en 1894. Reconnue d’utilité publique par le décret n° 2014-721 du 6 juin 2014, la Fondation agit au Sénégal pour l’éducation, la santé et la sécurité alimentaire.

## Les pages

| Page | Fichier | Rôle |
| --- | --- | --- |
| Accueil | `index.html` | Héros, repères, vision, trois leviers, synthèse de la feuille de route, programmes, histoire et manières d’agir |
| Feuille de route 2027 | `feuille-de-route-2027.html` | Version publique du PAO 2027 : ambition 2030, 4 priorités, 4 phases, 12 jalons, cibles, 7 chantiers, standards qualité, durabilité et éthique |
| La Fondation | `a-propos.html` | Identité, histoire, vision et valeurs, gouvernance, équipe |
| Programmes | `programmes.html` | D.E.F.I., D.E.F.I. FITE, D.E.F.I. Genre, sécurité alimentaire, assistance |
| Impact | `impact.html` | Méthode de mesure, suivi-évaluation et transparence |
| Agir | `agir.html` | Don, parrainage d’un apprenant, bénévolat, mécénat, partenariat |
| Contribuer | `contribuer.html` | Page de préparation du don : montants, affectation, courriel ; paiement en ligne à venir |
| Actualités | `actualites.html` | Communiqués et actualités de la Fondation |
| Renouveau | `renouveau.html` | Diagnostic et histoire du renouveau engagé ; renvoi vers la feuille de route 2027 |
| Campagne | `campagne.html` | Campagne de sensibilisation et de dépistage |
| Contact | `contact.html` | Coordonnées, WhatsApp et formulaire |
| Mentions légales | `mentions-legales.html` | Statut, siège, données personnelles |
| 404 | `404.html` | Page d’erreur |

## Refonte 2027 : langage visuel

- Un système éditorial ample et humain, inspiré des grandes plateformes humanitaires (notamment la Croix-Rouge australienne) : héros plein cadre, titres sans-serif affirmés, alternance d’aplats clairs et profonds, cartes photo et appels à l’action nets. Le récit public s’organise autour de trois verbes — nourrir, soigner, éduquer — et de trois leviers complémentaires : éducation et savoirs, santé communautaire, agriculture et nutrition.
- Identité FTAB : bleu-vert de marque **`#1A4C59`** pour l’encre, les aplats et les accents (les anciens bleus ont été remplacés), vert profond `#104c43`, ocre `#d8914b`, sable `#f7f1e6` et blanc. Les fonds pâles autrefois bleutés sont des déclinaisons de `#1A4C59`. Montserrat pour la voix de marque et les titres, Inter pour les textes, Fraunces pour les citations. Les polices sont auto-hébergées dans `assets/fonts/`.
- Le logo officiel fourni est utilisé partout sans retouche : `assets/img/logo/logo-fondation-2027.webp` (WebP transparent 4096 × 1024, ratio 4:1 préservé, ni recadrage ni filtre). Dans le pied de page sombre, il repose sur une plaque blanche pour rester lisible. Dans l’en-tête (barre desktop et volet mobile), le fond de l’image est explicitement transparent afin de neutraliser le fond crème générique appliqué aux `img` par `styles.css`.
- Le CTA principal est « Soutenir la Fondation », un bouton orange plein (`.btn--ochre`, texte vert foncé, contraste 4,83:1) qui pointe vers `contribuer.html`. La feuille de route vient en second et conserve son effet *liquid glass* (`.rc-glass`) : flou d’arrière-plan, bordure claire, reflets et repli lisible sans `backdrop-filter` ; « Voir le film » reste en contour clair. Au survol ou au focus clavier, les trois boutons du héros passent à l’orange de la maison `#d8914b` avec un texte vert foncé contrasté ; les autres boutons du site ne changent pas. Réduire les animations respecte `prefers-reduced-motion`.
- Le titre `h1` du héros d’accueil a été réduit de 25 %, puis encore de 20 % : il fait désormais 60 % de sa taille initiale à tous les paliers. Le contenu du héros est ancré en haut (`align-items: flex-start`) pour que cette réduction remonte les boutons et les preuves. Aminata est une capsule flottante compacte, agrandie de 15 % dans son état replié et dans la pastille de défilement (`is-scrolled`), déplaçable au doigt ou à la souris et bornée à la fenêtre. Sa position est mémorisée dans `localStorage` (`ftab.assistant.capsule`) ; un clic simple ouvre le panneau, un glisser ne déclenche pas de clic parasite, clic droit ou double-clic réinitialise la position. La bulle d’accueil statique (« Bonjour, moi c’est Aminata… Cliquez pour me parler ») a été retirée du balisage des treize pages ; le message de bienvenue reste dans le panneau à l’ouverture. Le script dédié est `assets/js/assistant-capsule.js`.
- Le héros d’accueil occupe au moins toute la hauteur de la fenêtre (`min-height: max(100dvh, 42vw)`, avec replis `100svh` et `100vh`) et son image est cadrée à `56% 20%` afin de montrer la tête entière de l’enfant, y compris dans une fenêtre très large. Sous les trois preuves, la devise « À l’honneur de la nation » ferme le bloc en italique, précédée d’un filet ocre (`.rc-hero__devise`). Le bloc « Cap 2027 » de l’accueil est resserré sur le mouvement et la continuité, sans dates de phases ; les jalons datés restent dans la feuille de route détaillée.
- La page **Contribuer** (`contribuer.html`, `body.page-contribution`) reprend une mise en page éditoriale en deux colonnes : récit du don à gauche (papier `#fbf8f1`, titre Fraunces, accent terre cuite `#b24b25`), formulaire à droite. Trois montants préréglés — 5 000, 15 000 et 50 000 FCFA — restent synchronisés avec un montant libre, puis l’on choisit une affectation et l’on saisit son courriel. **Aucun paiement n’est encaissé aujourd’hui** : le formulaire (`data-don-form`) valide les champs et prépare un courriel `mailto:` vers l’adresse officielle, avec un lien de repli et un message explicite ; le paiement en ligne (dont le Mobile Money) sera activé ultérieurement. Le comportement est dans `assets/js/contribution-2027.js` ; la feuille `assets/css/contribution-2027.css` est chargée avant `navigation-rc.css`, qui reste la dernière. Tous les appels à soutenir le site pointent vers `contribuer.html` (l’ancre `agir.html#don` reste présente sur la page Agir).
- La surcouche `assets/css/refonte-2027.css` porte le système visuel `ftab-refonte`. Les comportements de la page sont dans `assets/js/refonte-2027.js` : navigation dans la feuille de route, accordéons accessibles. La feuille de navigation `assets/css/navigation-rc.css` est chargée après elle, en dernier.
- Respect de la structure sémantique : un seul `h1` par page, liens d’évitement, `aria-current` sur la navigation, focus visible et prise en charge de `prefers-reduced-motion`.
- L’en-tête affiche le numéro **+221 77 595 20 20** avec un lien WhatsApp direct (`https://wa.me/221775952020`) ; les liens vers les réseaux sociaux de la Fondation sont dans l’en-tête et le pied de page.

### Navigation RCM (inspirée de la Croix-Rouge australienne)

- Le header `header.rcm-head` est **sticky**. Sur les onze pages dotées d’un héros photo (`body.rcm-over-hero`), sa barre de navigation est en verre dépoli translucide et posée en surimpression de l’image ; le bandeau utilitaire bleu reste opaque. Elle redevient quasi opaque au défilement et la page 404, sans photo de héros, garde une barre blanche opaque. Le flou est porté par un pseudo-élément de la barre, pas par la barre elle-même, afin de ne pas piéger le volet mobile `position: fixed`. Au défilement, le bandeau utilitaire sort de l’écran et seule la barre de navigation reste collée en haut, comme sur la référence ; le méga-panneau est ancré sous cette barre. La hauteur réelle du header est publiée dans la variable CSS `--header-h` par `assets/js/navigation-rc.js`.
- Sur desktop (≥ 992 px) : marque à gauche, six entrées (Fondation, Programmes, Impact, Agir, Actualités, Contact), bouton d’action ocre à droite. **Les cinq entrées à sous-menu portent une flèche vers le bas après leur libellé** (pseudo-élément décoratif `::after`, sans tabulation supplémentaire) ; elle pivote à 180° au survol, au focus ou à l’ouverture. L’entrée Contact, sans sous-menu, n’en a pas. Les cinq entrées à sous-menu ouvrent un **méga-panneau blanc pleine largeur** sous la barre, en fondu, avec trois colonnes à filet gauche qui s’allume en ocre au survol ou au focus. Chaque titre de colonne est précédé d’une icône SVG du sprite commun (`svg.rcm-col__icon`, décorative, `aria-hidden`) dans une pastille ocre pâle qui s’inverse en ocre plein au survol ou au focus de son lien. On peut aussi ouvrir un sous-menu au clavier avec la flèche du bas, le parcourir, puis le fermer avec Échap.
- Sur mobile et tablette (< 992 px) : le bouton hamburger ouvre un **volet blanc plein écran** avec logo, bouton Fermer, liens utiles, accordéons à filets fins et appel à l’action en pied de volet. Les entrées à sous-menu y gardent leur chevron-pastille cliquable pour déployer l’accordéon. Les autres contenus de la page deviennent inertes pendant l’ouverture et le focus reste dans le volet.
- Le balisage et les contenus des panneaux sont définis dans `.ftab-work/make_rcm_header.py` (script de transformation, non publié avec le site). Le CSS et le JS utiles au site sont, eux, dans `assets/css/navigation-rc.css` et `assets/js/navigation-rc.js`.
- Les anciens `assets/js/header.js`, `assets/css/header-menu.css` et sélecteurs `.site-header`/`.site-nav`/`.topbar` ne sont plus utilisés par le HTML. Ne pas réintroduire l’ancien menu en parallèle : le préfixe `rcm-` est exclusif au nouveau système.
- L’assistant Aminata lit `document.querySelector('.rcm-head, .site-header')` pour se replacer sous le header. Il reste coordonné au header RCM.
- La feuille de route 2027 est structurée autour de 4 priorités, 4 phases, 7 chantiers, 12 jalons et de cibles à fin 2027. Ces cibles sont des ambitions à atteindre, jamais des résultats acquis. Son contenu est issu du PAO 2027 v5.2, dans sa version publique et non financière.

## Développement

Le site est 100 % statique (HTML, CSS, JavaScript et images), sans dépendance ni appel externe. Il n’y a pas de chaîne de build active : les pages HTML sont éditées directement.

Pour prévisualiser localement depuis la racine du dépôt :

```bash
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000/>. On peut aussi ouvrir `index.html` directement.

Avant de publier une modification :

- vérifier les liens locaux et les ancres, les textes alternatifs, l’unicité des identifiants et la présence d’un seul `h1` par page ;
- vérifier la syntaxe des scripts modifiés avec `node --check assets/js/assistant.js`, `node --check assets/js/assistant-capsule.js` et `node --check assets/js/navigation-rc.js` et `node --check assets/js/contribution-2027.js` ;
- exécuter aussi le contrôle de non-régression des réglages visuels (classe `rcm-over-hero` sur 11 pages, header en verre sans casser le volet mobile, `h1` à 60 % de sa taille initiale, CTA Soutenir orange plein en premier, feuille de route en verre en second, trois hovers orange, capsule +15 %) ainsi que le contrôle Cap 2027 / héros plein cadre (une seule collection de phases sans date à l’accueil, métadonnées et réponse Aminata actualisées, tête de l’enfant entière sur huit formats simulés), le contrôle de lisibilité de l’accueil (trois verbes et trois leviers, plus de « Préserver », aucune bulle d’accueil statique sur les treize pages, accueil conversationnel conservé) et le contrôle des icônes de sous-menu (15 titres de colonne par page, chacun précédé de son icône SVG décorative et de son libellé) ;
- avec les dépendances de test locales (`jsdom`), les scénarios du menu (`47` assertions) et de la capsule Aminata (`50` assertions : glisser, clic, bornage, restauration, redimensionnement) passent ;
- vérifier aussi le formulaire de contribution : le contrôle statique de la page et le scénario jsdom (`47` assertions) couvrent montant, affectation, validation, courriel prérempli, lien de repli et absence de paiement réel ;
- vérifier que chaque page contient un seul `.rcm-head`, un seul `#rcm-nav`, six liens supérieurs, cinq panneaux et cinq boutons d’accordéon, avec trois colonnes par panneau ;
- contrôler que les coordonnées et les liens sociaux restent cohérents dans l’en-tête, le pied de page et la page Contact.

## Publication

Les fichiers sont publiés via **GitHub Pages** depuis la branche `main` (racine du dépôt) :

- dépôt : <https://github.com/gsdiallo/fondation-thierno-ahmad-barro>
- adresse GitHub Pages de ce dépôt : <https://gsdiallo.github.io/fondation-thierno-ahmad-barro/>
- domaine personnalisé : <https://fondationthiernobarro.org/> — actuellement servi par un autre hébergement ; il doit être raccordé à ce déploiement GitHub Pages pour afficher cette version.

## Règles éditoriales et confidentialité

> Les montants, budgets prévisionnels, grilles salariales, grilles de risques, documents financiers et pièces internes ne sont **pas** publiés sur ce site. Seuls les objectifs publics et les cibles non financières du PAO sont présentés.

Ne pas publier une photo ou un portrait d’enfant sans consentement, ni présenter un partenariat comme actif sans confirmation. Toute mise à jour de la feuille de route doit rester fidèle au PAO validé et distinguer clairement les ambitions des réalisations.
