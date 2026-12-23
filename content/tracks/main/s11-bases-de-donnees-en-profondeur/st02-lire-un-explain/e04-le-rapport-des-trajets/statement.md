## Ticket FLO-1023 · Le rapport des trajets

Le rapport quotidien affiche une ligne par trajet. Il est juste, mais il fait 1 + 2N requêtes : 1 201 pour les
600 trajets d'un lundi. Réécris `TripReport::lines()` pour qu'il fasse **au plus 3 appels** aux dépôts, quel que
soit le nombre de trajets, avec le même résultat.

Les dépôts (dans `support`) :

- `TripRepository::forDay(string $day): list<Trip>` ;
- `VehicleRepository::find(int $id): ?Vehicle` et `findMany(list<int> $ids): array<int, Vehicle>` (indexé par
  id ; un id inconnu est absent du résultat) ;
- `DriverRepository::find(int $id): ?Driver` et `findMany(list<int> $ids): array<int, Driver>`.

Le format d'une ligne ne change pas : `AB-123-CD · Camille Roux · 42 km`. Un trajet sans conducteur
(`driverId` à `null`) affiche `sans conducteur` ; un véhicule introuvable affiche `véhicule #<id>`, un
conducteur introuvable `conducteur #<id>`. Les lignes suivent l'ordre des trajets.

Contraintes sur les appels groupés : chaque identifiant n'est demandé qu'une fois, sous forme de liste (clés
0, 1, 2…), et `findMany` n'est jamais appelé avec une liste vide.
