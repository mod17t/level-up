Le spectacle est une **entité** : son état (les places réservées) évolue, mais toujours par ses méthodes.

- Le constructeur nettoie et vérifie le titre et la capacité : un spectacle invalide n'existe jamais.
- `book` et `cancel` **vérifient d'abord, modifient ensuite**. Une demande refusée laisse donc le spectacle intact.
- Deux exceptions différentes pour deux situations différentes : `InvalidArgumentException` quand l'argument est
  absurde en soi (0 place), `DomainException` quand la règle métier refuse une demande par ailleurs valide (salle
  complète). Le code appelant peut réagir différemment : un bug d'un côté, un message « complet » de l'autre.
- `remaining()` est **calculé**, pas stocké : impossible qu'il se désynchronise de `booked`.
- `$booked` est privé : aucun écran ne peut plus l'incrémenter de travers.
