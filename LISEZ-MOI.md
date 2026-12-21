# CRUSH, BABY! — édition

Site statique (HTML/CSS/JS, aucune installation). Aperçu : `python3 -m http.server 4207` puis http://localhost:4207

## Publier un texte
Tout le contenu est dans `content/` — la mise en page ne se touche pas.

- **Essai / chapitre** : `content/chapitres.js`. Un paragraphe = une chaîne.
  `"> …"` = citation détachée · `"§ …"` = intertitre.
- **Fragment** : `content/formats.js` → `CB.fragments` (`ch` = chapitre associé).
- **Confession** : `CB.confessions` (uniquement des textes réellement reçus, avec accord).
- **Expérience** : `CB.experiences` (`url` vide = « En préparation »).
- **Épisode** : `CB.archives` (`slug` = fin de l'URL SoundCloud ; `description` vide = rien d'affiché).
- **Manifeste, à propos, navigation** : `content/site.js`.
