# État de la roadmap

Ce tableau dit, phase par phase, ce qui **fonctionne aujourd'hui** (code livré et
testé), ce qui est **posé mais partiel**, et ce qui reste à faire. Il ne promet
rien : une case « livré » veut dire « présent dans `src/` et couvert par un test ».

Légende : `livré` = utilisable en jeu ; `partiel` = la mécanique existe, mais il
manque du contenu ou une surface d'UI ; `à faire` = rien n'existe.

## Phase 1 — Fondations

| ID | Système | État | Où |
| --- | --- | --- | --- |
| 1.1 | Game Architecture | livré | `src/core` (pur) / `src/game` (API) / `src/data` (tables) |
| 1.2 | Player Data | livré | `src/core/playerData.js` (modèle unique, versionné) |
| 1.3 | Data Management | livré | `src/game/store.js`, `session.js` |
| 1.4 | Player Lifecycle | livré | `onPlayerJoin` / `onPlayerLeave` / `onClose` |
| 1.5 | Game Configuration | livré | `src/config.js` |
| 1.6 | Utility Functions | livré | `src/utils/` |
| 1.7 | Error Handling | livré | `safeCall`, `reportError`, `parseSave` qui ne lève jamais, `tick` enveloppé |

**Objectif atteint** : créer un personnage, sauvegarder, retrouver son état après
reconnexion (test « une sauvegarde survit à une déconnexion »).

## Phase 2 — Monde et exploration

| ID | Système | État | Note |
| --- | --- | --- | --- |
| 2.1 | World Structure | livré | village construit par le code (`src/world/village.js`) |
| 2.2 | Region System | livré | sept régions, niveau, PvP, écologie, point de retour |
| 2.3 | Spawn System | livré | `onRespawnRequest` + village ; le spawn des mobs est borné par région |
| 2.4 | Safe Zones | livré | `safe: true` = pas de PvP, pas de spawn hostile |
| 2.5 | Exploration | livré | première visite d'une région annoncée, succès `Wayfarer` |
| 2.6 | Map System | partiel | `/eld map` liste les régions ; pas de carte graphique |
| 2.7 | Teleportation | livré | `/eld home`, téléportation par région avec niveau requis |
| 2.8 | World Interactions | partiel | PNJ interactifs, récolte ; portes et leviers à faire |

## Phase 3 — Personnage et progression

| ID | Système | État |
| --- | --- | --- |
| 3.1 | Character Creation | partiel — nom = pseudo Bloxd, choix de classe |
| 3.2 | Level System (1-500) | livré |
| 3.3 | XP System | livré (récompenses de région, contrats, succès) |
| 3.4 | Attributes | livré (forces, défense, agilité, vitalité, précision) |
| 3.5 | Stat Points | livré (`/eld points`) |
| 3.6 | Health System | livré (+ régénération hors combat) |
| 3.7 | Stamina System | livré (dépense, régénération, frappe lourde) |
| 3.8 | Character Status | livré (`/eld stats`, sidebar) |

## Phase 4 — Classes et évolutions

| ID | Système | État |
| --- | --- | --- |
| 4.1 | Class Selection | livré, définitif (`/eld class`) |
| 4.2 | Class Data | livré (trois classes, bonus chiffrés) |
| 4.3 | Evolution Unlocks | livré (niveau 30) |
| 4.4 | Evolution Selection | livré (`/eld evolve`) |
| 4.5 | Class Skills | livré (une compétence active par classe, clic alternatif) |
| 4.6 | Evolution Skills | partiel — variante de portée et de dégâts par évolution |
| 4.7 | Passive Skills | livré (un passif par classe / évolution) |
| 4.8 | Skill Progression | livré (un point tous les 5 niveaux, plafond 5) |

Les neuf évolutions de la roadmap sont toutes déclarées : Guardian, Crusader,
Warlord, Sharpshooter, Ranger, Crossbowman, Shadow, Duelist, Trickster.

## Phase 5 — Combat et armes

| ID | Système | État | Note |
| --- | --- | --- | --- |
| 5.1 | Combat Core | livré | le moteur calcule, Eldoria module |
| 5.2 | Damage Calculation | livré | `src/core/combat.js` |
| 5.3 | Attack System | partiel | frappe lourde définie ; raccourci clavier à brancher |
| 5.4 | Defense System | livré | réduction asymptotique + équipement |
| 5.5 | Dodge System | livré | esquive dérivée de l'agilité |
| 5.6 | Weapon System | livré | armes de mêlée et arcs, cinq paliers, plus cinq arbalètes |
| 5.7 | Projectile System | à faire | arcs utilisent les flèches du moteur |
| 5.8 | Hit Detection | livré (délégué au moteur) |
| 5.9 | Cooldown System | livré | compétences et potions |
| 5.10 | Combat Skills | livré | une active par classe, effets à portée |

## Phase 6 — Monstres et IA

| ID | Système | État | Note |
| --- | --- | --- | --- |
| 6.1 | Entity Management | livré | table bornée + oubli des morts |
| 6.2 | Monster Database | livré | 21 monstres, écologie, famille, butin |
| 6.3 | Spawn System | livré | autour des joueurs, jamais en zone sûre |
| 6.4 | AI Behavior | partiel | quatre profils (passif, territorial, chasseur, embusqué) ; le placement fin est délégué au moteur |
| 6.5 | Target Detection | livré (rayon d'aggro par profil) |
| 6.6 | Enemy Combat | livré | dégâts modulés par la défense du joueur |
| 6.7 | Enemy Scaling | livré | palier de niveau + multiplicateurs de type |
| 6.8 | Elite Monsters | livré | 8 %, PV x2.5, dégâts x1.8, butin x3 |
| 6.9 | Boss System | partiel | quatre boss de monde avec phases déclarées ; mécaniques de combat encore simples |
| 6.10 | Respawn System | livré | budget, leash, despawn hors de vue |

## Phase 7 — Inventaire et équipement

| ID | Système | État | Note |
| --- | --- | --- | --- |
| 7.1 | Inventory | livré | modèle + inventaire natif, sans perte |
| 7.2 | Item Database | livré | 60+ objets, tous vérifiés au build |
| 7.3 | Item Stacking | livré | 999 par pile |
| 7.4 | Equipment | livré | `/eld equip`, six emplacements |
| 7.5 | Armor System | livré | 16 pièces, défense et vie |
| 7.6 | Weapon Stats | livré | dégâts, vitesse, coût de stamina, classe |
| 7.7 | Rarity System | livré | six raretés pondérées, chance qui monte avec le niveau |
| 7.8 | Loot System | livré | butin, argent, équipement |
| 7.9 | Item Trading | à faire | dépend du multijoueur (phase 11) |

## Phase 8 — Économie et artisanat

| ID | Système | État | Note |
| --- | --- | --- | --- |
| 8.1 | Currency | livré | `character.money`, prix issus de la base |
| 8.2 | NPC System | livré | six PNJ, rôles, dialogues |
| 8.3 | Merchant System | livré | `/eld shop`, `/eld buy`, `/eld sell` |
| 8.4 | Resource Gathering | livré | bois, minerais, outil requis |
| 8.5 | Mining | livré | palier de pioche, réapparition |
| 8.6 | Crafting | livré | recettes générées, fonte incluse |
| 8.7 | Equipment Upgrading | livré | `/eld upgrade` monte la rareté |
| 8.8 | Shop Stock | partiel | stock fixe, pas encore de rotation |
| 8.9 | Potions et buffs | livré | six potions réelles (force, hâte, mine, régén, soin, stamina), buffs lus à l'usage et affichés en sidebar |
| 8.10 | Arbalètes | livré | cinq paliers, plus lent et plus fort que l'arc correspondant |

## Phase 9 — Quêtes et activités

| ID | Système | État | Note |
| --- | --- | --- | --- |
| 9.1 | Quest Engine | livré | contrat unique, progress avec compteur de session |
| 9.2 | Quest Database | livré | contrats déterministes par index et niveau |
| 9.3 | NPC Dialogue | livré | courtes lignes locales, sans histoire imposée |
| 9.4 | Contracts | livré | chasse, récolte, livraison |
| 9.5 | Exploration Rewards | partiel | première visite annoncée + succès |
| 9.6 | World Events | à faire | boss de monde spawnables en admin seulement |
| 9.7 | Daily Activities | livré | cinq parcelles par joueur, durées fixes |
| 9.8 | Achievement System | livré | quatorze succès, payés une seule fois |

## Phase 10 — Donjons

Tout est **à faire**. Le socle technique est prêt (spawn de boss, régions,
budget de mobs) ; la génération reprendra l'approche `copyChunk` de Dungeon-Break.

## Phase 11 — Multijoueur

| ID | Système | État |
| --- | --- | --- |
| 11.8 | Player Trading | à faire |
| 11.9 | PvP System | partiel — autorisé uniquement dans les régions `pvp` |
| 11.1–11.7 | Groupes, XP partagée, boss coopératifs | à faire |

## Phase 12 — Interface et finalisation

| ID | Système | État |
| --- | --- | --- |
| 12.1 | Main HUD | livré (sidebar + bandeau) |
| 12.2 | Character Menu | livré en texte (`/eld stats`, `/eld points`) |
| 12.3 | Skill Menu | partiel (`/eld skill`, `/eld evolve`) |
| 12.4–12.5 | Inventory / Equipment UI | partiel (`/eld sell`, `/eld equip`) — pas de grille visuelle |
| 12.6 | Map UI | partiel (`/eld map` en texte) |
| 12.7 | Quest UI | livré en texte (`/eld contract`) |
| 12.8 | NPC UI | livré (chat au clic) |
| 12.9 | Notifications | livré (messages empilés, son, particules) |
| 12.10 | Balancing | partiel — courbes définies, à mesurer en jeu |
| 12.11 | Optimization | livré (budgets, plafonds, tick borné) |
| 12.12 | Testing | livré (57 tests, dont 20 de bout en bout sur le vrai bundle) |

## Prochaines étapes proposées

1. **Phase 10** : donjons par copies de chunks, en réutilisant la leçon de
   Dungeon-Break (une salle = un chunk, une copie par tick).
2. **Phase 12.4** : boutique Bloxd réelle (`createShopItem`) pour l'inventaire et le
   marchand, qui remplacerait les commandes texte.
3. **Phase 11** : groupes et partage d'XP, puis échanges entre joueurs.
4. **Phase 6.9** : mécaniques de boss (téléportation, invocations, télégraphes).
