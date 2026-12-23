- La file est une `SplPriorityQueue` : ajout et retrait en O(log n).
- La priorité est le tableau `[urgence, -numéro d'arrivée]`. PHP compare les tableaux élément par élément :
  l'urgence d'abord, puis, à urgence égale, le plus grand `-numéro`, c'est-à-dire le plus **petit** numéro, le
  premier arrivé.
- Le tableau `$waiting`, indexé par plaque, répond à « déjà dans la file ? » en temps constant. Le parcourir ou
  chercher dans la file elle-même coûterait O(n) à chaque ajout.
- `peek` utilise `top`, qui regarde sans retirer. Itérer sur la file avec `foreach` l'aurait vidée.
