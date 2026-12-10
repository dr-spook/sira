# audio/

Lecture des effets sonores de l'interface, sans logique de jeu.

- `sounds.ts` associe les moments du jeu aux fichiers de `public/sounds/`.
- Ajouter `correct.webm`, `wrong.webm`, `tile.webm` et `region-complete.webm` quand les effets seront fournis.
- Garder chaque fichier sous 20 Ko ; le cache hors-ligne les conserve après leur première lecture.
- Les fichiers ne sont ni précachés à l'installation ni chargés si `features.sounds` ou le réglage Son est désactivé.
