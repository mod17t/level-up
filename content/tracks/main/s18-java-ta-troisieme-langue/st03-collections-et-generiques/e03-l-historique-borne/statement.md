## Ticket SIL-1633 · L'historique borné

Le tableau de bord garde les dernières mesures de chaque capteur, en nombre limité. Écris la classe
générique `Historique<T>` :

- `new Historique<>(capacite)` : une capacité nulle ou négative lève `IllegalArgumentException`
  (`capacité invalide : <capacité>`).
- `ajouter(element)` ajoute l'élément le plus récent. Quand l'historique est plein, le **plus ancien** est
  oublié. Un élément `null` lève `IllegalArgumentException` (`élément null`).
- `elements()` renvoie les éléments du plus ancien au plus récent, dans une liste que l'appelant ne peut pas
  modifier.
- `taille()` renvoie le nombre d'éléments, `plusRecent()` le dernier ajouté ; sur un historique vide,
  `plusRecent()` lève `NoSuchElementException`.
- La méthode **statique** générique `maximum(valeurs)` renvoie la plus grande valeur d'une liste d'éléments
  comparables (des `Integer`, des `String`…) ; une liste vide lève `NoSuchElementException`. Elle doit refuser
  **à la compilation** une liste d'éléments qui ne savent pas se comparer.

Un historique fait 10 éléments au plus, mais il sera utilisé des millions de fois par jour : chaque `ajouter`
doit se faire en temps constant.
