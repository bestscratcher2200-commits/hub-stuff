# Règles de travail — Eldoria

Ce document reprend les règles du propriétaire du projet, telles qu'elles sont
écrites dans [`Souls-equal/Dungeon-Break`](https://github.com/Souls-equal/Dungeon-Break),
[`Souls-equal/aura-RNG`](https://github.com/Souls-equal/aura-RNG),
[`Souls-equal/Golf-Rush`](https://github.com/Souls-equal/Golf-Rush) et
[`Souls-equal/christmas-party`](https://github.com/Souls-equal/christmas-party),
et les adapte à ce dépôt. À relire au début de chaque tâche.

## Général

- En cas de doute important sur une API ou un comportement, demander au
  propriétaire plutôt que d'inventer.
- Ne jamais supposer qu'une fonction existe : vérifier sa signature dans la
  [documentation officielle](https://bloxd.io/docs) avant de l'appeler.
- Choisir la solution la plus fiable et expliquer brièvement ce choix.
- Ne jamais masquer une incertitude ni une erreur.

## Bloxd.io

- La documentation officielle est la référence prioritaire.
- Aucune dépendance externe globale, aucun `import`/`export` dans le World Code
  final : le build les supprime et le vérifie.
- Pas d'`await`, pas de `setTimeout`/`setInterval` natifs : les délais passent par
  `tick` et le scheduler en ticks (`src/utils/scheduler.js`).
- Respecter strictement le nombre et l'ordre des arguments de l'API.
- Un callback ne doit jamais lever : tout est enveloppé, et les erreurs sont
  journalisées une seule fois (`reportError`).
- **Zéro emoji** dans le jeu et les textes d'UI : uniquement des icônes Bloxd
  natives ou Font Awesome.
- **Couleurs CSS simples uniquement** (`#hex`, `rgb()`, `hsl()`, noms CSS) dans
  `CustomTextStyling`.
- **Budget d'argument QuickJS** : les payloads de texte passent par
  `fitTextStyling` (1 350 caractères) ; `nameTagInfo` n'accepte que du
  `StyledText`, jamais une icône (`sanitizeNameTag`).
- Le World Code collé en jeu est limité à **512 000 caractères** ; le build échoue
  au-delà.
- Un nom d'objet que le jeu ne connaît pas ne lève pas : `giveItem` ne fait rien.
  Le build vérifie donc chaque objet donné contre `src/data/item-names.txt`.

## Ce dépôt

- Modifier `src/`, **jamais** `world-code/worldCode.js` (généré).
- Langue : textes visibles en jeu en **anglais** ; commentaires, commits, docs,
  `README.md` et réponses en **français**.
- Après une modification : `npm run build`, puis `npm run check` et `npm test`.
- Les modules de `src/core/` restent purs (aucun appel à `api`) : c'est ce qui les
  rend testables. Les modules de `src/game/` sont le pont avec l'API.
- Toute nouvelle mécanique arrive avec au moins un test : unitaire si elle est
  pure, de bout en bout (`tests/world-code.test.js`) si elle touche l'API.
- Ne jamais supprimer une fonctionnalité pour corriger un problème secondaire.
- Indiquer clairement ce qui n'a pas pu être testé : ce qui dépend du moteur Bloxd
  ne se vérifie qu'en jeu.

## Git et Pull Requests

- Travailler sur la branche imposée par Arena, ouvrir les Pull Requests depuis
  cette branche uniquement. Ne jamais créer, renommer ni pousser sur une autre
  branche.
- Avant de merger : `npm run build`, `npm run check` et `npm test` doivent passer.
- Ne jamais forcer un push ni réécrire l'historique.
- Ne pas supprimer de modifications qui ne viennent pas de mon travail.
