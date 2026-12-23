- Une `ArrayDeque` ajoute à la fin et retire au début en temps constant. Avec une `ArrayList`, `remove(0)`
  décale tous les éléments suivants : c'est un temps proportionnel à la capacité.
- La capacité est vérifiée avant d'ajouter : quand l'historique est plein, on oublie le plus ancien, puis on
  ajoute. L'historique ne dépasse jamais sa capacité, même un instant.
- `List.copyOf` parcourt la deque du début à la fin, donc du plus ancien au plus récent, et renvoie une
  liste non modifiable. Elle refuserait d'ailleurs un `null`, ce que la vérification d'`ajouter` évite.
- `maximum` déclare son propre `<T extends Comparable<T>>` : elle est statique, elle n'a pas accès au `T` de
  la classe. La contrainte permet d'appeler `compareTo`, et le compilateur refuse
  `maximum(List.of(new Object()))`.
