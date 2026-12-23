## Ticket FLO-631 · La file de priorité juste

Écris la classe `RepairQueue`, la file des véhicules qui attendent l'atelier :

- `add(string $plate, int $urgency): void` : ajoute un véhicule avec une urgence de 1 (peut attendre) à 3 (immobilisé).
  Une urgence hors de 1 à 3 lève une `InvalidArgumentException`. Un véhicule déjà dans la file lève une
  `DomainException`.
- `next(): ?string` : retire et renvoie la plaque du véhicule à traiter maintenant, ou `null` si la file est vide.
  Le plus urgent passe d'abord ; **à urgence égale, le premier arrivé passe d'abord**. Une fois retiré, un
  véhicule peut être ajouté de nouveau.
- `peek(): ?string` : la plaque que renverrait `next()`, sans la retirer.
- `count(): int` : le nombre de véhicules en attente.

La file peut contenir des dizaines de milliers de véhicules : ajouter et retirer doivent coûter au plus O(log n).
