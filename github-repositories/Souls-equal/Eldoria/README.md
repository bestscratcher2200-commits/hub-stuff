# Eldoria — action RPG pour [Bloxd.io](https://bloxd.io)

Un RPG d'action jouable : sept régions, trois classes et neuf évolutions, combat,
récolte, artisanat, contrats, parcelles, six PNJ et quatorze succès. Le code est
modulaire (`src/`), testé, et bundlé en un seul World Code (`world-code/`).

Ce dépôt est la suite de la roadmap de `ROADMAP.md`. Les règles de travail sont dans
[`AGENT_RULES.md`](AGENT_RULES.md), l'architecture dans
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), et l'état phase par phase dans
[`docs/ROADMAP_STATUS.md`](docs/ROADMAP_STATUS.md).

## Ce qui fonctionne aujourd'hui

- **Sauvegarde complète** : un personnage, une clé `PlayerDb`, une sauvegarde
  illisible réparée au lieu de faire planter le monde.
- **Progression 1 → 500** : XP par courbe douce, 3 points par niveau, un point de
  compétence tous les 5 niveaux.
- **Trois classes, neuf évolutions** : Knight, Archer, Assassin, chacune avec une
  compétence active, un passif, et trois voies au niveau 30.
- **Combat modulé** : l'arme, les attributs, la classe et les potions changent les
  dégâts que le moteur calcule ; la défense et l'esquive changent ceux qu'on reçoit.
- **Monde** : un village construit par le code, six PNJ, sept régions avec niveau et
  PvP, un budget de monstres borné.
- **Activités** : contrats de chasse, de récolte et de livraison, cinq parcelles par
  joueur, récolte de bois et de minerais avec outil requis, fonte et artisanat.
- **Économie** : boutique, revente, amélioration de rareté, prix tous issus d'une
  seule table d'objets dont chaque nom est vérifié au build.

## Installer dans Bloxd

1. Copie l'intégralité de [`world-code/worldCode.js`](world-code/worldCode.js).
2. Dans ton monde, appuie sur **F8** (World Code), colle le script, enregistre.
3. Le village se construit tout seul autour de `0, 80, 0` **si** la colonne du
   centre est vide ; sinon tes constructions sont respectées et les PNJ se posent
   autour de l'origine. Rien n'est écrasé.
4. Entre : tu arrives au village, l'accueil te demande de choisir une classe.

Pour déplacer le village : change `BASE` dans `src/config.js`, puis
`npm run build`.

## Commandes

Toutes les commandes s'écrivent `/eld <commande>`.

| Commande | Effet |
| --- | --- |
| `/eld help [core\|world\|gear]` | Aide par page |
| `/eld stats` | Feuille de personnage |
| `/eld class <knight\|archer\|assassin>` | Choix définitif de classe |
| `/eld evolve [id]` | Liste / choix d'une évolution (niveau 30) |
| `/eld points <attribut> [n]` | Dépense des points de statistique |
| `/eld skill [id]` | Dépense un point de compétence |
| `/eld map` | Régions, niveaux, PvP |
| `/eld home` | Retour au village |
| `/eld contract` | Contrat courant / disponible |
| `/eld contract new` / `replace` | Accepter / remplacer |
| `/eld farm` / `farm status` | Planter et récolter / voir les parcelles |
| `/eld shop` / `buy` / `sell` | Marchand |
| `/eld craft [recette]` / `recipes` | Artisanat |
| `/eld equip <objet>` / `upgrade <slot>` | Équipement et rareté |
| `/eld use <objet>` | Potion ou nourriture |
| `/eld achievements` | Succès débloqués |

**En jeu** : clic sur un PNJ pour lui parler, clic alternatif (ou bouton mobile)
pour lancer la compétence de ta classe, casser un bloc de ressource avec le bon
outil pour récolter.

## Commandes propriétaire

`/eld debug`, `/eld xp <n>`, `/eld money <n>`, `/eld give <objet>`, `/eld boss <id>`,
`/eld npcs respawn|move <id>`, `/eld mobs clear`, `/eld village rebuild`,
`/eld save`, `/eld wipe <nom>`, `/eld regions`, `/eld help`.

## Développement

```bash
npm install
npm run build   # génère world-code/worldCode.js et vérifie le bundle
npm run check   # bundle à jour + syntaxe de chaque module
npm test        # 57 tests : unitaires purs + bout en bout sur le vrai bundle
npm run watch   # reconstruit à chaque sauvegarde
```

Le build refuse un bundle qui :

- contient un `import`/`export` ;
- a perdu un callback Bloxd (`tick`, `onPlayerJoin`, ...) ;
- donne un objet que le jeu ne connaît pas (`src/data/item-names.txt`) ;
- dépasse 512 000 caractères.

### Ce qui est testé, et ce qui ne l'est pas

Les 35 tests unitaires fixent les tirages et vérifient les règles : courbe d'XP,
plafonds d'attributs, critique, esquive, mitigation, stamina, piles d'inventaire,
butin, parcelles, validation de sauvegarde.

Les 20 tests de bout en bout chargent le **vrai bundle** dans un faux serveur
Bloxd (`tests/support/harness.js`) et vérifient le parcours réel : connexion,
classe, XP, combat, PvP refusé au village, PNJ, récolte, reconnexion, mort,
contrats, ferme, succès, et l'absence d'emoji ou de couleur invalide dans l'UI.

Ce qui ne se vérifie qu'en jeu : les noms de monstres acceptés par le serveur, les
blocs de monde (`src/data/blocks.js`), et les limites de charge utile du pont UI.

## Licences et crédits

`LICENSE` à la racine. L'architecture reprend les conventions des projets
précédents du propriétaire (Dungeon-Break, aura-RNG, Golf-Rush, christmas-party,
block-pirate_v3) : sources modulaires, bundle vérifié, tests sans serveur.
