## Ticket SCN-104 · La jauge de la salle

La semaine dernière, un spectacle a vendu 312 places pour une salle de 300 : deux écrans de réservation vérifiaient
la jauge chacun à leur manière, et l'un des deux oubliait les annulations. Désormais, c'est le spectacle lui-même
qui garantit ses règles.

Écris la classe `Show` :

- `__construct(string $title, int $capacity)` : le titre n'est jamais vide (les espaces seuls ne comptent pas), la
  capacité est d'au moins une place. Sinon, `InvalidArgumentException`.
- `title(): string`, `capacity(): int`, `booked(): int` et `remaining(): int`.
- `book(int $seats): void` : réserve des places. Au moins une place par réservation
  (`InvalidArgumentException`), et jamais plus que les places restantes (`DomainException`).
- `cancel(int $seats): void` : annule des places. Au moins une (`InvalidArgumentException`), et jamais plus que
  les places réservées (`DomainException`).

Une demande refusée ne modifie rien. Aucun autre code ne doit pouvoir modifier les places réservées sans passer
par `book` ou `cancel`.
