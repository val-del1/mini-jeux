# Mini-jeux

Une collection de 26 mini-jeux qui se jouent dans le navigateur, sur ordinateur comme sur téléphone. Il n'y a rien à compiler : ce sont de simples fichiers HTML, CSS et JavaScript.

- **Les satisfaisants** : papier bulle, tri des couleurs, tour à empiler, balle dans le cercle, bac à sable
- **Façon .io** (contre des bots) : Cellules, Serpents, Territoire, Trou gourmand
- **À deux** sur le même écran : duel de réflexes, tir à la corde, Pong à deux (et un mode à deux dans Morpion, Puissance 4 et Pendu)
- **Les classiques** : Morpion, Snake, Memory, 2048, Démineur, Puissance 4, Pendu, Simon, Casse-briques, Oiseau volant, Taquin, Réflexes, Quiz, Mot du jour

Les records sont gardés dans le navigateur de chaque appareil.

## Lancer l'app sur ton ordinateur

Les fichiers doivent être servis par un petit serveur (le mode hors ligne ne marche pas en ouvrant `index.html` directement) :

```bash
python3 -m http.server 8000
```

Puis ouvre http://localhost:8000.

## La mettre en ligne et l'installer sur ton téléphone

Le plus simple et gratuit, c'est GitHub Pages :

1. Le dépôt est privé. GitHub Pages est gratuit pour un dépôt **public** (pour un dépôt privé, il faut un abonnement GitHub Pro). Pour le rendre public : *Settings → General → Danger Zone → Change visibility*.
2. *Settings → Pages* : dans « Build and deployment », choisis **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis *Save*.
3. Après une minute, l'app est en ligne à l'adresse `https://val-del1.github.io/mini-jeux/`.
4. Sur ton téléphone, ouvre cette adresse :
   - **iPhone (Safari)** : bouton Partager → *Sur l'écran d'accueil*.
   - **Android (Chrome)** : menu ⋮ → *Installer l'application*.

L'app s'ouvre alors en plein écran avec sa propre icône, et elle marche hors ligne après la première visite.

## Mettre à jour

Après avoir modifié des fichiers, change le numéro `VERSION` en haut de `sw.js` (par exemple `mini-jeux-v2`), sinon les téléphones peuvent garder l'ancienne version en cache.

## Organisation du code

| Fichier | Contenu |
| --- | --- |
| `index.html` | Accueil, styles, outils communs (`MJ`) et navigation entre les jeux |
| `jeux-classiques.js` | Morpion, Snake, Memory, 2048 |
| `jeux-nouveaux.js` | Démineur, Puissance 4, Pendu, Simon, Casse-briques, Oiseau volant, Taquin, Réflexes, Quiz, Mot du jour |
| `jeux-satisfaisants.js` | Papier bulle, Tri des couleurs, Tour à empiler, Balle dans le cercle, Bac à sable |
| `jeux-a-deux.js` | Duel de réflexes, Tir à la corde, Pong à deux |
| `jeux-io.js` | Cellules, Serpents, Territoire, Trou gourmand |
| `manifest.webmanifest`, `sw.js`, `icons/` | Installation sur téléphone et mode hors ligne |

### Ajouter un jeu

Chaque jeu s'enregistre avec `MJ.add(id, { name, c, desc, group, thumb, rec, init })` :

- `c` : la couleur de la carte (`--c1` à `--c7`)
- `group` : `'satis'`, `'io'`, `'duo'`, ou rien pour les classiques
- `thumb` : le dessin SVG de la carte d'accueil
- `rec()` : le texte du record affiché sur la carte
- `init(root)` : dessine le jeu dans `root` et renvoie `{ key, keyup, cleanup }`

## Terres de pixels (jeu à part)

Le dossier `terres-de-pixels/` contient un jeu indépendant de l'app Mini-jeux : un jeu de conquête de territoire contre des bots. Un seul fichier, `terres-de-pixels/index.html`, qui marche sur téléphone et ordinateur, en français et en anglais. Avec GitHub Pages, il est jouable à l'adresse `https://val-del1.github.io/mini-jeux/terres-de-pixels/`.
