## Ticket VIG-720 · Le cache des miniatures

`ThumbnailCache` (ci-contre) garde en mémoire les miniatures des caméras : c'est un cache LRU (le moins récemment
utilisé est évincé quand le cache est plein), fait d'une table `clé → nœud` et d'une liste doublement chaînée, le
plus récent en tête. Deux rapports d'incident :

1. « La miniature de la caméra du hall, consultée toutes les secondes, disparaît quand même du cache. »
2. « Après quelques heures, le cache contient plus de miniatures que sa capacité, et certaines ne sont jamais
   évincées. »

Trouve et corrige les bugs. Le comportement attendu :

- `get(string $key): ?string` : la valeur, ou `null` ; une lecture compte comme une utilisation ;
- `put(string $key, string $value): void` : ajoute ou remplace ; c'est une utilisation ; si le cache est plein et
  la clé nouvelle, le moins récemment utilisé est évincé d'abord ;
- `keys()` : les clés du plus récent au plus ancien ; `keysFromOldest()` : l'inverse, en suivant les liens `prev` ;
- `count()` : le nombre de miniatures, jamais plus que la capacité ;
- chaque opération en O(1) (sauf `keys` et `keysFromOldest`).
