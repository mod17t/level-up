## Ticket VIG-721 · La liste des événements

`EventList` (ci-contre) est une liste simplement chaînée qui garde sa tête, sa queue et sa taille ; `pushFront` et
`count` sont écrits. Complète :

- `pushBack(string $value): void` : ajoute en fin, en O(1) ;
- `popFront(): string` : retire et renvoie la première valeur (`UnderflowException` si la liste est vide) ;
- `toArray(): array` : les valeurs de la tête à la queue ;
- `reverse(): void` : inverse la liste **sur place**, en O(n), sans créer de nœud.

Après n'importe quelle suite d'opérations, la tête, la queue et la taille doivent rester justes.
