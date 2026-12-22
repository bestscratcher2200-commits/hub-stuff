# Ce que le propriétaire doit fournir

Ce document liste, dans l'ordre où c'est utile, ce qu'Eldoria **ne peut pas
deviner** : des coordonnées dans ton monde, quelques noms de blocs à confirmer en
jeu, et une poignée de décisions de game design. Chaque section dit pourquoi c'est
nécessaire et ce qui se passe si rien n'est fourni.

---

## 1. Coordonnées

### 1.1 Le village (le seul indispensable)

Défini par `BASE` dans `src/config.js` :

```js
export const BASE = { x: 0, y: 80, z: 0, plateauRadius: 26, maxBuildHeight: 30 };
```

| Champ | Sens | Si rien n'est fourni |
| --- | --- | --- |
| `x, y, z` | centre du plateau, en blocs | village à `0, 80, 0` |
| `plateauRadius` | rayon du sol posé (26 = 52 blocs de large) | 26 |
| `maxBuildHeight` | hauteur réservée au-dessus du sol | 30 |

Le code pose le sol **seulement si la colonne du centre est vide** : si tu as déjà
construit là, tes blocs sont respectés. Les six PNJ se posent autour de l'origine.

**À me donner** : les coordonnées du village (ou « laisse 0,80,0 »), et si tu veux
un plateau plus grand (par exemple pour un marché).

### 1.2 Le spawn des joueurs

Il vient de la région `village` : `respawnAt: [8, 81, 8]` dans
`src/data/regions.js`. C'est là que `onRespawnRequest` renvoie un joueur mort ou
nouveau. **À me donner** : la position exacte où un nouveau joueur doit apparaître.

### 1.3 Les sept régions

Chaque région est un **cercle** (centre XZ + rayon). C'est ce qui décide de
l'écologie des monstres, du PvP, du bonus de récompense et du message de bienvenue.

| Région | Niveaux | PvP | Centre (x, z) | Rayon | Point de retour |
| --- | --- | --- | --- | --- | --- |
| Eldoria Village | 1-8 | non | 0, 0 | 60 | 8, 81, 8 |
| Greenwood | 1-12 | non | 160, 0 | 130 | 150, 82, 0 |
| The Stone Road | 8-20 | non | 0, 170 | 120 | 0, 82, 160 |
| Whispering Forest | 14-30 | non | -180, 40 | 140 | -170, 82, 40 |
| Ashen Waste | 30-45 | **oui** | 240, -140 | 160 | 230, 82, -130 |
| Frozen Peaks | 42-58 | **oui** | -260, -220 | 170 | -250, 82, -210 |
| The Rift | 50-80 | **oui** | 420, 420 | 220 | 410, 82, 410 |

**À me donner** : pour chaque région, son centre, son rayon, et la hauteur du sol à
son point de retour (j'ai mis `82` partout par défaut). Si tu ne veux pas de zone
PvP, dis-le : il suffit de passer `pvp: false`.

### 1.4 Les PNJ

Positions **relatives** au village (`offset` dans `src/data/npcs.js`) :

| PNJ | Rôle | Offset (x, y, z) |
| --- | --- | --- |
| Quartermaster Rowan | contrats | -7, 0, -9 |
| Brenna the Smith | artisanat | 0, 0, -12 |
| Sable the Merchant | boutique | 7, 0, -9 |
| Keeper Ilse | classe et compétences | -13, 0, 4 |
| Old Marta | parcelles | 13, 0, 4 |
| Chronicler Vale | lore et régions | 0, 0, 12 |

Elles sont déplaçables en jeu : `/eld npcs move <id>` place le PNJ à ta position.
**À me donner** : rien, sauf si tu veux qu'ils soient placés autrement dès le départ.

### 1.5 Les parcelles de culture

Elles sont **logiques** aujourd'hui : cinq parcelles par joueur, sans bloc dans le
monde. Le rendu visuel (poser des blocs qui poussent) demande un emplacement de
5 à 10 blocs près de chez Old Marta. **À me donner** : les coordonnées du carré de
culture si tu veux la version visuelle.

### 1.6 Les donjons (Phase 10, pas encore commencée)

Pour la génération par `copyChunk` (l'approche de Dungeon-Break), il faudra :

- **une salle construite** de 32×32×32 blocs, avec une couche de Bedrock en bas et
  en haut, dont tu me donnes **les coordonnées de chunk** du premier bloc ;
- de préférence **plusieurs salles** (une par ambiance), chacune dans son chunk.

Réponse possible : « pas encore, on verra en Phase 10 ».

---

## 2. Recettes

### 2.1 Ce qui existe aujourd'hui

Les recettes sont **générées depuis la base d'objets** : chaque arme et chaque
armure de `src/data/items.js` a sa recette calculée par palier.

- Palier 1 → 6 `Maple Log`
- Palier 2 → 8 `Raw Iron`
- Palier 3 → 10 `Raw Gold`
- Palier 4 → 12 `Diamond`
- Palier 5 → 8 `Moonstone`
- Coût en argent : 25 % du prix de l'objet
- Armures : 70 % des matériaux d'une arme

Plus deux recettes de fonte : `2 Raw Iron + 1 Coal → Iron Bar`, `2 Raw Gold + 2 Coal → Gold Bar`.

**Question** : ces proportions te vont-elles, ou veux-tu une table écrite à la main
(par exemple de la pierre pour les objets bas niveau, du bois pour les arcs) ?

### 2.2 Ce que j'ai besoin de décider avec toi

1. **Les paliers** : aujourd'hui 5 paliers (Wood, Iron, Gold, Diamond, Moonstone).
   On garde, ou on monte à 6 avec l'arc ?
2. **Les emplacements** : 4 (casque, plastron, jambes, bottes). On ajoute les
   **gantelets** (`Wood Gauntlets` existe chez Bloxd) et l'emplacement `offhand` ?
3. **Les potions** : aujourd'hui `Speed Potion` et `Strength Potion` s'achètent.
   Tu veux aussi les **fabriquer** (recette = 1 verre + ingrédient) ?
4. **Les armes par classe** : les arcs sont réservés à l'Archer, les dagues à
   l'Assassin. Veux-tu un verrou strict (déjà en place pour les armes) ou une
   pénalité au lieu d'un refus ?
5. **La réparation** : pas encore implémentée (la durabilité n'existe pas dans le
   modèle). Utile ou pas ?

---

## 3. Blocs et mobs : confirmés par la liste officielle

La liste officielle des blocs est arrivée : elle est versionnée dans
`src/data/block-names.txt` (racines des blocs Bloxd) et le **build la vérifie**.
Un nom de bloc absent de la liste fait échouer `npm run build`, et un test de bout
en bout relit tous les blocs écrits par le village pour vérifier qu'ils existent.
C'est nécessaire parce que `setBlock` avec un nom inconnu ne lève pas : il ne fait
rien, donc un village invisible serait un bug silencieux.

### 3.1 Blocs réellement utilisés

| Usage | Bloc |
| --- | --- |
| sol du plateau | `Grass Block` |
| chemin | `Dirt` |
| fondation | `Stone` |
| muret | `Stone`, `Stone Bricks` |
| dalles des PNJ | `Smooth Stone` |
| ressource épuisée | `Bedrock` |
| bois | `Maple Log` |
| minerais | `Stone`, `Coal Ore`, `Iron Ore`, `Gold Ore`, `Diamond Ore`, `Moonstone Ore` |

Corrections faites grâce à la liste : `Dirt Path` n'existe pas (c'est `Dirt`) et
`Cobblestone` non plus (remplacé par `Smooth Stone`). Idem pour `Lava`, présent
dans le jeu mais avec `Placed Lava` comme variante ; les deux figurent dans la liste.

### 3.2 Monstres

Les trois types inventés ont été remplacés par de vrais mobs :

| Avant (inventé) | Après (réel) |
| --- | --- |
| `Spider` | `Stalker` |
| `Ice Golem` | `Frost Golem` |
| `Void Wraith` | `Frost Wraith` |

Le reste (`Zombie`, `Skeleton`, `Wolf`, `Cave Golem`, `Lil Knight`,
`Furnace Knight`, `Armour Collector`, `Draugr *`, `Scorpion`, `Slime`,
`Frost Golem`) vient de la liste `Caught Mob` et de tes projets précédents. Un nom
refusé par le serveur reste absorbé (journalisé une fois, jamais redemandé).

### 3.3 Objets

Deux adaptations, toujours valides :

- pas d'objet `Stone` : la pierre récoltée donne des **`Pebble`** ;
- le butin des trolls donne du `Coal` au lieu de `Stone`.

La ferme donne des objets réels : `Bowl of Cranberries`, `Bread`, `Corn`,
`Pumpkin Pie`. Les cultures visibles au sol sont les vrais blocs de culture
(`Cranberries`, `Wheat`, `Corn Plant`, `Pumpkin`), également vérifiés par le build.

### 3.4 Ce qui reste à confirmer en jeu

- les **coordonnées** du village (`src/config.js`, `BASE`) ;
- le comportement de `setHealth` et `getMobSetting` selon la version du moteur ;
- le rendu réel des icônes (`Gold Crop`, `Cobweb`, `Moonstone`...) dans la sidebar.

## 4. Décisions de game design à trancher

| # | Question | Ce qui est en place aujourd'hui |
| --- | --- | --- |
| 1 | **PvP** : dans quelles régions ? | Ashen Waste, Frozen Peaks, The Rift |
| 2 | **La mort** coûte-t-elle quelque chose ? | Non : niveau conservé, soin complet, retour au village |
| 3 | **Choix de classe** : définitif ou changeable (payant) ? | Définitif |
| 4 | **Évolution** : niveau 30 pour toutes ? | Oui, une seule évolution par personnage |
| 5 | **Level cap 500** : atteignable en combien d'heures visées ? | Courbe : ~400 M d'XP cumulés |
| 6 | **Monnaie** : nom ? | « coins », pas de devise native Bloxd (`setCurrency`) |
| 7 | **Mobs par région** : 10, ça suffit ? | 10 par région, 60 au total |
| 8 | **Élites** : 8 % des spawns, ça va ? | Oui, PV ×2.5, dégâts ×1.8, butin ×3 |
| 9 | **Boss** : un par région haute, avec respawn 5-15 min ? | 4 boss déclarés, spawn admin seulement |
| 10 | **Contrats** : récompense en argent + XP, ou aussi en objets ? | Argent + XP (+ pioche offerte dès le niveau 20) |
| 11 | **Langue en jeu** : anglais partout ? | Oui (comme tes autres jeux) |
| 12 | **Nom affiché** : pseudo Bloxd ou nom de personnage ? | Pseudo Bloxd |

---

## 5. Ce dont j'ai besoin techniquement

| # | Élément | Pourquoi |
| --- | --- | --- |
| 1 | **Version du monde / du moteur** | certaines API (`setHealth`, `getMobSetting`) varient |
| 2 | **Le monde est-il neuf ou déjà construit ?** | décide si le village doit se poser tout seul |
| 3 | **Le spawn natif du jeu est-il actif ?** | si oui, mon `onRespawnRequest` entre en concurrence |
| 4 | **Les blocs sont-ils cassables partout ?** | la récolte intercepte `onPlayerAttemptChangeBlock` |
| 5 | **Limite de joueurs simultanés** | calibre le budget de mobs (60 aujourd'hui) |
| 6 | **Un accès à `Bloxdy/code-api` ou aux notes de version** | pour vérifier `setHealth` et `getMobSetting` |

---

## 6. Ordre suggéré pour me répondre

Tu n'as pas besoin de tout remplir. Avec ces trois réponses, je peux livrer la
suite sans bloquer :

1. **Le village** : « garde 0, 80, 0 » ou les vraies coordonnées.
2. **Le PvP** : garde les trois zones, ou liste celles que tu veux.
3. **Les décisions de game design** (section 4) : celles qui bloquent la suite.

Le reste peut venir après. Chaque réponse modifie une seule table :
`src/config.js` pour le village, `src/data/regions.js` pour les zones,
`src/data/blocks.js` pour les blocs, `src/data/mobs.js` pour les monstres.
