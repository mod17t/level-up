## Ticket VIG-700 · Le tableau de bord en direct

L'écran du centre de supervision affiche en permanence les caméras les plus actives des dernières minutes. Écris la
classe `LiveBoard` :

- `__construct(int $windowSeconds)` : la durée de la fenêtre (au moins 1 seconde, sinon
  `InvalidArgumentException`) ;
- `record(string $camera, int $timestamp): void` : un événement de cette caméra à cet instant (en secondes). Les
  horodatages arrivent dans l'ordre (égaux autorisés) ; un horodatage antérieur au précédent lève une
  `InvalidArgumentException` ;
- `countFor(string $camera): int` : le nombre d'événements de cette caméra dans la fenêtre ;
- `top(int $k): array` : les noms des `$k` caméras qui ont le plus d'événements dans la fenêtre, de la plus active
  à la moins active, à égalité par ordre alphabétique (`strcmp`). Une caméra sans événement dans la fenêtre n'y
  figure pas. `$k` négatif : `InvalidArgumentException`.

La fenêtre est celle de la minute glissante : celle de 300 secondes qui se termine à `t` contient les événements de
`t - 299` à `t` inclus, où `t` est le dernier horodatage enregistré.

Volumes : des milliers d'événements par seconde, des milliers de caméras, une fenêtre qui peut contenir des
centaines de milliers d'événements, et un affichage du classement plusieurs fois par seconde. `record` doit coûter
O(1) amorti, et `top` ne doit pas dépendre du nombre d'événements dans la fenêtre.
