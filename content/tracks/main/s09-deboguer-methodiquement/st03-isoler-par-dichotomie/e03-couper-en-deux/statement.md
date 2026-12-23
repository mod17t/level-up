## Ticket ARE-822 · Couper en deux

L'équipe veut ses propres outils de dichotomie, pour les tests qui prennent du temps : chaque appel au critère
compte. Écris la classe `Bisect` :

- `static firstFailing(int $n, callable $fails): ?int` : les commits sont numérotés de 1 à `$n`. `$fails($k)`
  renvoie `true` si le test échoue au commit `$k`. Le critère est monotone : une fois qu'il est vrai, il reste vrai
  pour tous les commits suivants. Renvoie le premier commit qui échoue, ou `null` si aucun n'échoue.
  **Budget** : au plus ⌈log2(n + 1)⌉ appels à `$fails`.
- `static minimize(array $items, callable $fails): array` : `$fails($liste)` renvoie `true` si le programme
  échoue sur cette liste, et la liste de départ fait échouer. Renvoie une sous-liste qui fait toujours échouer,
  **dans l'ordre d'origine**, et **minimale** : retirer n'importe lequel de ses éléments fait disparaître l'échec.
  Les listes passées à `$fails` et la liste renvoyée sont indexées à partir de 0.
