# Portfolio V2 — HAMDI Ahmed

Portfolio d’élève ingénieur en conception mécanique et industrialisation (Arts et Métiers Paris, ENI de Bizerte).
Site statique : HTML, CSS et JavaScript sans framework ni étape de compilation. Il s’ouvre aussi sans connexion.

Ce dossier est indépendant de la version 1 (`portfolio-v1-github`), qui n’a pas été modifiée.

## Contenu

| Page | Contenu |
|---|---|
| `index.html` | Accueil (cartouche de présentation), études de cas, profil, parcours, compétences, certifications, contact |
| `projets/moule-injection.html` | Moule 4 empreintes PA66, Techniplast 2025 : visionneuse des résultats SOLIDWORKS Plastics, vidéos, plans |
| `projets/dispositif-soudure.html` | Outillage pneumatique de soudure HF, AD Plast 2023 : chronométrage, Pareto, séquences de fonctionnement, 8 plans |
| `projets/convoyeur-bi-etage.html` | Convoyeur bi-étage, Eleonetech 2024 : schéma animé des racks et capteurs synchronisé avec les vues CAO, nomenclature |
| `projets/impression-3d-bras-robot.html` | Plan d’expériences FDM et bras robot 5 axes, projet métier 2024–2025 : explorateur du modèle, graphiques des essais |
| `projets/octalysis.html` | Outil de diagnostic de l’engagement, projet PJT 2025–2026 : octagramme interactif des trois terrains |
| `404.html` | Page d’erreur |

Toutes les données chiffrées proviennent des rapports de stage et de projet. Aucun résultat n’a été inventé.

## Structure

```
portfolio-v2-github/
├── index.html
├── 404.html
├── projets/              5 études de cas
├── assets/
│   ├── css/style.css     feuille de style unique
│   ├── js/
│   │   ├── main.js       menu, visionneuse, onglets, lecteur d'étapes, vidéos
│   │   ├── charts.js     graphiques à barres générés depuis des tableaux HTML
│   │   ├── conveyor.js   schéma animé du convoyeur
│   │   ├── doe.js        explorateur du plan d'expériences
│   │   └── radar.js      octagramme Octalysis
│   ├── img/              images WebP optimisées (rendus CAO, simulations, plans)
│   ├── media/            2 vidéos MP4 et leurs affiches
│   └── fonts/            Barlow et Barlow Semi Condensed (licence OFL)
├── .nojekyll
└── .gitignore
```

Les plans sont affichés en vignette (`*-mini.webp`) et s’ouvrent en grand format dans la visionneuse (clic sur l’image, puis clic pour passer à l’échelle 1).

## Tester en local

Ouvrir `index.html` dans un navigateur suffit. Pour un comportement identique à GitHub Pages, lancer un petit serveur depuis ce dossier :

```
python -m http.server 8000
```

puis ouvrir `http://localhost:8000`.

## Publier sur GitHub Pages

1. Sur GitHub, créer un dépôt public, par exemple `portfolio-HAMDI-Ahmed-v2`, sans README initial.
2. Envoyer **le contenu** de ce dossier, pas le dossier lui-même, à la racine du dépôt :
   - soit par l’interface web : *Add file* → *Upload files*, glisser tous les fichiers et dossiers, puis *Commit changes* ;
   - soit en ligne de commande, depuis ce dossier :
     ```
     git init
     git add .
     git commit -m "Portfolio V2"
     git branch -M main
     git remote add origin https://github.com/ahmedhamdiinge-svg/portfolio-HAMDI-Ahmed-v2.git
     git push -u origin main
     ```
3. Dans le dépôt : **Settings** → **Pages** → *Source* : **Deploy from a branch** → branche **main**, dossier **/ (root)** → **Save**.
4. Après une à deux minutes, le site est en ligne à l’adresse `https://ahmedhamdiinge-svg.github.io/portfolio-HAMDI-Ahmed-v2/`.

Le fichier `.nojekyll` est caché sous Windows et macOS ; il doit bien être envoyé. Avec l’envoi par l’interface web, vérifier qu’il apparaît dans le dépôt, sinon le créer avec *Add file* → *Create new file*.

Pour remplacer la V1 à son adresse actuelle, envoyer ce contenu dans le dépôt `portfolio-HAMDI-Ahmed` à la place des anciens fichiers, après en avoir gardé une copie.

## Modifier le contenu

- Textes : directement dans les fichiers HTML.
- Images : déposer le fichier dans `assets/img/` (WebP ou JPG, 1 400 px de large au plus) et mettre à jour l’attribut `src`.
- Couleurs et typographie : variables CSS en haut de `assets/css/style.css`.

### Ajouter un modèle 3D interactif

Aucun fichier CAO exploitable sur le web (STEP, STL, glTF) ne figurait dans les dossiers sources : les études de cas s’appuient donc sur les rendus, simulations et vidéos des rapports. Pour ajouter une vue 3D orientable :

1. Exporter l’assemblage depuis SOLIDWORKS en `.glb` (ou en `.stl`, puis conversion en `.glb` avec Blender), en visant moins de 5 Mo.
2. Placer le fichier dans `assets/models/`.
3. Insérer dans la page voulue :
   ```html
   <script type="module" src="https://cdn.jsdelivr.net/npm/@google/model-viewer@3/dist/model-viewer.min.js"></script>
   <model-viewer src="../assets/models/moule.glb" camera-controls auto-rotate
     style="width:100%;height:480px;background:#fff" alt="Maquette 3D du moule"></model-viewer>
   ```

## Accessibilité et compatibilité

- Navigation au clavier, focus visible, lien d’évitement.
- Les séquences et graphiques restent lisibles sans JavaScript (listes et tableaux).
- Animations réduites si le système le demande (`prefers-reduced-motion`).
- Vérifié de 390 px à 1 920 px de large.

## Licence

Code : libre de réutilisation. Contenus (images, rendus, plans, textes) : tous droits réservés, HAMDI Ahmed.
Polices Barlow : SIL Open Font License (`assets/fonts/OFL-Barlow.txt`).
