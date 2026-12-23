- `doubled(numbers())` crée deux générateurs sans exécuter une ligne : `prêt` s'affiche en premier.
- Le premier tour de boucle demande une valeur à `doubled`, qui en demande une à `numbers` : `[début]`, `lit 1`,
  puis `double 1` et `reçu 2`.
- Les valeurs traversent le tuyau **une par une** : jamais `lit 1`, `lit 2`, `lit 3` d'affilée.
- Après `reçu 4`, le `break` arrête tout : `lit 3` et `[fin]` ne s'affichent jamais.
