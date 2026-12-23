## Ticket FLO-622 · Filtrer, découper, limiter

Pour brancher l'import, il faut trois étapes de tuyau réutilisables. Écris la classe `Streams` avec trois méthodes
statiques, qui prennent un `iterable` et renvoient un `Generator`. Les valeurs produites sont numérotées 0, 1, 2…
(les clés de la source sont ignorées).

- `filter(iterable $items, callable $keep): Generator` : les éléments pour lesquels `$keep($element)` est vrai.
- `chunk(iterable $items, int $size): Generator` : des paquets (des listes) de `$size` éléments ; le dernier peut
  être plus petit, et aucun paquet n'est vide. Une taille inférieure à 1 lève une `InvalidArgumentException`.
- `take(iterable $items, int $n): Generator` : les `$n` premiers éléments (tous s'il y en a moins). `take` ne doit
  **jamais demander plus de `$n` éléments à sa source** : elle peut être infinie, ou chaque élément coûter une
  lecture réseau. Un `$n` négatif lève une `InvalidArgumentException`.

Les trois doivent fonctionner sur une source infinie, tant qu'on ne leur demande pas tout.
