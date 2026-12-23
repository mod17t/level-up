## Ticket VIG-730 · L'index des caméras

Écris la classe `CameraIndex`, un arbre binaire de recherche dont les clés sont les numéros des caméras et les
valeurs leurs noms :

- `insert(int $id, string $name): void` : ajoute la caméra ; si le numéro existe déjà, son nom est remplacé ;
- `find(int $id): ?string` : le nom, ou `null` ;
- `count(): int` : le nombre de caméras ;
- `ids(): array` : tous les numéros, triés par ordre croissant ;
- `range(int $from, int $to): array` : les noms des caméras dont le numéro est entre `$from` et `$to` inclus,
  par numéro croissant (liste vide si `$from > $to`) ;
- `height(): int` : la hauteur de l'arbre (0 s'il est vide, 1 pour une seule caméra).

L'index contient des dizaines de milliers de caméras et reçoit des milliers de requêtes par intervalle étroit : une
requête ne doit visiter que les branches qui peuvent contenir des numéros de l'intervalle. Ne copie pas l'arbre dans
un tableau pour le parcourir.
