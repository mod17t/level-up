- Créer `rapides` n'exécute rien : `rien encore` s'affiche en premier.
- `toList()` déclenche le parcours. 3400 passe le filtre (1er), 2100 non, 3600 passe (2e) : `limit(2)` est
  atteint et le parcours s'arrête. 2900 et 3300 ne sont jamais testés. Puis `map` divise par 100 (division
  entière) : `[34, 36]`.
- La moyenne vaut 15300 / 5 = `3060.0`, un `double`.
- `distinct` retire le second `W1`, `sorted` trie, `joining` assemble avec le séparateur, le préfixe et le
  suffixe.
- `anyMatch` répond `false` (aucune fréquence sous 2000) ; aucune fréquence ne dépasse 9000 : `count` vaut
  `0`.
