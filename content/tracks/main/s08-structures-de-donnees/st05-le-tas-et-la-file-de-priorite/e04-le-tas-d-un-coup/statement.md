## Ticket VIG-742 · Le tas d'un coup

Le rapport du matin reçoit parfois tous les compteurs d'un coup, dans un ordre quelconque, et doit les ranger en tas
avant de s'en servir. Les insérer un par un coûte O(n log n) ; l'équipe veut la construction en O(n), puis un tri
par tas pour l'export complet.

Écris la classe `HeapTools` :

- **`heapify(array $values): array`** : renvoie les mêmes valeurs rangées en **tas min** (chaque parent plus petit
  ou égal à ses enfants), construit par **tamisage de bas en haut**, comme dans le cours : chaque case qui a au
  moins un enfant, de la dernière à la racine, descend en s'échangeant avec le plus petit de ses enfants. Les tests
  vérifient la disposition exacte du tableau obtenu, sur des valeurs toutes différentes.
- **`heapSort(array $values): array`** : renvoie les valeurs triées par ordre croissant, en O(n log n), à l'aide
  d'un tas que tu écris toi-même : ni fonction de tri de PHP (`sort`, `usort`…), ni classe `Spl…` (les tests
  relisent ton fichier pour le vérifier).

Les tableaux reçus sont des listes d'entiers, éventuellement vides ou avec des doublons. Jusqu'à 200 000 valeurs
pour `heapify` et 100 000 pour `heapSort`, en quelques secondes au plus.

### Exemple

```php
HeapTools::heapify([5, 3, 8, 1, 9, 2, 7]);   // [1, 3, 2, 5, 9, 8, 7]
HeapTools::heapSort([5, 3, 8, 1, 9, 2, 7]);  // [1, 2, 3, 5, 7, 8, 9]
```
