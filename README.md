# Fondation Thierno Ahmad Barro — site officiel

Site vitrine statique de la **Fondation Thierno Ahmad Barro** (Mbour, Sénégal) — reconnue d'utilité publique par décret n° 721-2014 du 6 juin 2014. Gorgui

## Contenu du dépôt

| Page | Fichier | Rôle |
| --- | --- | --- |
| Accueil | `index.html` | Héros, chiffres clés, mission, quatre domaines, programmes, relance 2027, partenaires |
| La Fondation | `a-propos.html` | Identité, histoire, vision et valeurs, gouvernance, équipe |
| Programmes | `programmes.html` | D.E.F.I., D.E.F.I. FITE, D.E.F.I. Genre, sécurité alimentaire, assistance |
| Impact | `impact.html` | Méthode de mesure, principes de transparence |
| Agir | `agir.html` | Don, parrainage d'un apprenant, bénévolat, mécénat, partenariat |
| Actualités | `actualites.html` | Communiqués de la relance |
| Contact | `contact.html` | Coordonnées et formulaire |
| Mentions légales | `mentions-legales.html` | Statut, siège, données personnelles |
| 404 | `404.html` | Page d'erreur |

## Design

- Grille, typographie et navigation avec sous-menus (mega-menu) inspirées du système de design **GoHUB**.
- Polices : **Fraunces** (titres, auto-hébergée) et **Inter** (textes, auto-hébergée) — `assets/fonts/`.
- Couleurs dérivées du sceau de la Fondation : bleu nuit, ocre, sable.
- Feuilles de style : `assets/css/fonts.css`, `assets/css/styles.css` (base), `assets/css/system.css` (surcouche propre au site).

## Développement

Les pages HTML sont générées à partir de `build_pages.py` et `pages_content.py` :

```bash
python build_pages.py
```

Aucun serveur, aucune dépendance : ouvrir `index.html` dans un navigateur suffit. Le site est 100 % statique (HTML, CSS, JavaScript et images), sans appel externe.

## Publication

Les fichiers sont publiés via **GitHub Pages** depuis la branche `main` (racine du dépôt) :
<https://gsdiallo.github.io/fondationthiernobarro-site/>

> Les montants, documents financiers et pièces internes ne sont **pas** publiés sur ce site.
