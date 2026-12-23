- `mesurer(5)` : `return v * 2` calcule `10`, puis `finally` affiche `fin 5`, et seulement ensuite la méthode
  rend la main : `10` est affiché après `fin 5`.
- `mesurer(-1)` : l'exception est attrapée, le `catch` calcule son `return -1`, `finally` s'exécute, puis
  `-1` est affiché.
- Les sondes s'ouvrent dans l'ordre (`A` puis `B`) et se ferment dans l'ordre inverse (`B` puis `A`), **avant**
  que le `catch` ne s'exécute : quand on traite l'erreur, les ressources sont déjà rendues.
- `rien.map(String::length)` reste vide, `orElse(0)` donne `0` ; `"W12"` a une longueur de `3`.
