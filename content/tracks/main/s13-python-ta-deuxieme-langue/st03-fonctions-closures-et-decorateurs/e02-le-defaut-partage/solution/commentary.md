- Les deux premiers appels partagent **la même** liste par défaut, et `print` affiche cette liste deux fois
  après les deux ajouts : `['C-1', 'C-2']` deux fois. Le troisième appel reçoit sa propre liste.
- Les trois lambdas lisent `limite` à l'appel, quand la compréhension est terminée : `limite` vaut 25 pour
  toutes. Correction : `lambda poids, limite=limite: poids <= limite`.
- Chaque appel de `compteur()` crée son propre `n` : `a` et `b` comptent séparément.
- `ordres` reçoit le tuple des positionnels en trop ; `priorite` est nommé ; `options` reçoit le reste.
