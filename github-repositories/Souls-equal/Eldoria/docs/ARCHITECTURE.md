# Architecture — Eldoria

**Statut : fondations livrées.** Le monde démarre, un joueur se connecte, choisit
une classe, gagne de l'XP, se bat, récolte, prend un contrat, cultive, échange avec
six PNJ, et retrouve tout cela après une reconnexion.

Ce document décrit ce qui existe, pas ce qui est prévu. Toute divergence entre ce
texte et le code est un défaut du texte.

Règles de travail : [`AGENT_RULES.md`](../AGENT_RULES.md). Suivi de la roadmap :
[`ROADMAP_STATUS.md`](ROADMAP_STATUS.md).

---

## 1. La décision qui structure tout

Le code est **divisé en deux moitiés** qui ne se mélangent jamais :

| Moitié | Dossier | Règle | Test |
| --- | --- | --- | --- |
| Décision | `src/core/` | aucune référence à `api` | unitaire, tirage fixé |
| Effet | `src/game/` | appelle l'API, ne décide de rien | de bout en bout, faux serveur |

C'est la leçon directe des projets précédents : un calcul qui vit dans un callback
ne se teste qu'en jeu, et un bug de calcul qui ne se voit qu'en jeu coûte une
session entière. Ici, la courbe d'XP, les dégâts, le butin, la rareté, l'état d'une
parcelle et la validation d'une sauvegarde sont des fonctions pures ; les tests les
exercent sans serveur.

`src/data/` est fait de tables immuables : objets, monstres, régions, classes,
recettes, contrats. Une valeur de gameplay se règle là, pas dans une condition.

## 2. Arborescence

```
src/config.js                identité, base du monde, clés de sauvegarde, palette, timing
src/worldCode.js             callbacks Bloxd + câblage (aucune règle de jeu)
src/core/                    modules purs
  leveling.js                courbe d'XP, niveaux, XP des monstres
  stats.js                   attributs -> vie, dégâts, défense, esquive, critique
  combat.js                  résolution d'un coup, mitigation, modificateurs
  stamina.js                 réserve d'action, frappe lourde, esquive
  health.js                  vitaux, soins, mort
  inventory.js               piles, équipement, bonus d'équipement
  loot.js                    tables de butin, argent, rareté
  farming.js                 parcelles déterministes
  playerData.js              modèle de sauvegarde + validation
  progression.js             XP, points, classe, évolution, compétences
src/data/                    tables (objets, monstres, régions, classes, recettes, quêtes, PNJ, blocs)
src/game/                    services : API + orchestration
  session.js                 cycle de vie, vitaux, statistiques dérivées, sauvegarde
  store.js                   PlayerDb / LobbyDb
  hud.js                     sidebar, bandeau, notifications
  progressionService.js      XP, classe, évolution, points
  combatService.js           hooks de dégâts, butin, mort
  mobService.js              spawn, budget, leash, despawn, tuning
  itemService.js             objets donnés (nom, description, rareté)
  economyService.js          boutique, artisanat, revente, amélioration
  contractService.js         contrats (chasse, récolte, livraison)
  farmService.js             parcelles et consommables
  gathering.js               minerais et arbres, réapparition
  npcService.js              six PNJ, dialogues, routage des rôles
  worldService.js            région, téléportation, découverte
  achievements.js            succès payés une fois
  commands.js                routeur `/eld`
  admin.js                   commandes propriétaire
src/world/village.js         construction du plateau du village (idempotente)
src/utils/                   safe (API tolérante), scheduler, texte, format
tools/build-world-code.mjs   bundle + vérifications
tests/                       unitaires + bout en bout (faux serveur)
world-code/worldCode.js      bundle généré — jamais édité à la main
```

## 3. La boucle de jeu

À chaque `tick` (`src/worldCode.js`) :

1. **Scheduler** : toutes les tâches différées (réapparition d'un minerai,
   application des statistiques d'un mob né au tick précédent) avancent d'un tick.
2. **Village** : la construction du plateau progresse de `220` blocs par tick
   jusqu'à son terme, puis ne coûte plus rien (`done` = un booléen).
3. **Joueurs** : région mise à jour, régénération hors combat, sidebar à cadence
   fixe, messages de session vidés vers le chat, sauvegarde périodique.
4. **Monstres** : un spawn au plus toutes les `1 200 ms` par monde, plafonné par
   région (`10`) et globalement (`60`) ; puis un tick d'IA qui oublie les mobs
   morts ou disparus et ramène les autres à leur foyer.

Rien de tout cela ne dépend d'un joueur qui bouge : un joueur immobile continue
d'être en région, d'être soigné et d'être sauvegardé.

## 4. Séparation session / sauvegarde

- `character` (`src/core/playerData.js`) : tout ce qui survit à une déconnexion.
  Une seule clé `PlayerDb`, `EldoriaData`, JSON compact et versionné.
- `session` (`src/game/session.js`) : vitaux, statistiques dérivées, cooldowns,
  cibles, compteurs de contrat, région visitées. Reconstruit à la connexion.

`parseSave` **ne lève jamais**. Une sauvegarde illisible devient un personnage
neuf, `recovered: true`, et le joueur est prévenu au lieu de se voir mentir. Une
sauvegarde partielle est réparée champ par champ (niveau borné, argent négatif
remis à zéro, objets inconnus ignorés).

## 5. Combat : le moteur calcule, Eldoria module

`onPlayerDamagingMob` reçoit les dégâts déjà calculés par Bloxd. Renvoyer un
nombre les remplace. Eldoria ne réécrit donc pas le combat, il applique dans
`src/core/combat.js` :

1. l'arme tenue (bonus de dégâts, coût de stamina) ;
2. les statistiques (attaque, critique) et les passifs de classe ;
3. les buffs actifs (potion de force) ;
4. la défense et l'esquive de la cible côté `onMobDamagingPlayer`.

Le PvP est **refusé hors des régions déclarées `pvp: true`** : les deux joueurs
doivent y être, et le refus porte un message, pas seulement une valeur de retour.

## 6. Monstres : trois règles qui bornent la mémoire

- **Un mob refusé n'est pas redemandé.** `attemptSpawnMob` peut refuser un nom ou
  répondre `null` ; trois refus consécutifs pour un type le retirent pour la
  session, ce qui évite une boucle de tentatives à chaque tick.
- **Les statistiques sont appliquées un tick après le spawn.** `attemptSpawnMob`
  est asynchrone : un `setMobSetting` écrit dans la même frame est perdu.
  `maxHealth` et `initialHealth` sont arrondis à l'entier (le moteur refuse des PV
  fractionnaires).
- **Le budget est un plafond, pas une moyenne.** `10` par région, `60` au total ;
  au-delà, les mobs les plus anciens sont retirés. Un donjon ou une session longue
  ne peut donc pas faire grossir la table.

## 7. Économie et artisanat

Tout prix vient de `src/data/items.js`. Une transaction (`buyItem`, `sellStack`,
`craftItem`, `upgradeEquipment`) suit toujours le même ordre : vérifier, retirer,
créditer, notifier — jamais débiter avant de vérifier. Un sac plein renvoie
`overflow` et ne coûte rien au joueur.

Les recettes sont **générées depuis la base d'objets** : il ne peut pas exister de
recette qui produit un objet absent, ni d'objet équipable impossible à fabriquer.

## 8. Village et régions

- `src/data/regions.js` définit sept régions circulaires, avec niveau, PvP,
  écologie et point de retour. `regionAt(pos)` ne renvoie jamais `null` : hors de
  toute zone, la plus proche l'emporte.
- `src/world/village.js` construit le plateau (sol, chemin, muret, dalles des PNJ)
  **seulement si la colonne du centre est vide**, et n'écrase jamais un bloc non
  air. C'est ce qui permet de livrer un monde jouable sans dépendre d'une
  construction manuelle, tout en respectant celle du propriétaire.

## 9. Interface

La sidebar est construite par `buildSidebar` (testable) puis envoyée par
`pushSidebar` : niveau, XP, vie, stamina, région, buffs actifs, contrat, argent,
attributs. Son budget de charge utile est passé de 1 350 à 2 100 caractères : les
six blocs fixes saturaient déjà l'ancienne valeur, donc le contrat et les buffs
étaient silencieusement coupés par `fitTextStyling`. Les
messages de session sont **empilés** puis vidés vers le chat au tick suivant, ce
qui évite d'envoyer quinze messages pour un seul coup et évite de perdre ceux
émis depuis un callback de combat.

## 10. Ce qui n'est pas testable hors du jeu

- Le délai réel de disponibilité d'une entité après `attemptSpawnMob` : le code
  attend un tick, valeur standard des projets précédents.
- Les noms de monstres acceptés par le serveur : `MOBS` nomme des types utilisés
  par les jeux du propriétaire ; un refus est absorbé et journalisé une fois.
- Les blocs de monde : ils sont désormais vérifiés **au build** contre la liste
  officielle (`src/data/block-names.txt`) et par un test qui relit les blocs posés
  par le village. Reste non testable le rendu réel de ces blocs sur un serveur.
- L'effet visuel des buffs (vitesse, hâte) : le code pose `speed` dans les
  modificateurs mais c'est le moteur qui décide s'il l'applique au déplacement.
- Les limites de charge utile de l'UI dans la vraie version du moteur : le code
  applique les budgets connus (1 350 caractères) et les tests vérifient l'absence
  d'emoji et de couleur invalide, pas le comportement du pont QuickJS.

## 11. Potions et buffs

`CONSUMABLES` déclare six effets : `heal`, `stamina`, `attack` (force),
`haste` (vitesse), `mining` (rendement de récolte) et `regen` (PV par seconde).
`useConsumable` retire l'objet, pose les champs `*Bonus` / `*Until` dans
`session.buffs`, et rien d'autre : un buff expiré n'est jamais nettoyé par un
tick, il cesse simplement d'être lu. C'est volontaire — un buff qui dépend d'un
tick sauté resterait actif pour toujours. Le buff de récolte est appliqué dans
`onBlockBroken`, le buff de régénération dans `regenTick`, les autres dans
`activeBuffs`.

## 12. Feuille de route

Voir [`ROADMAP_STATUS.md`](ROADMAP_STATUS.md) : ce qui est fait, ce qui est
partiel et pourquoi, phase par phase.
