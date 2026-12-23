## Ticket FLO-1042 · Le relevé concurrent

Écris `VehicleStore`, construit avec une connexion `PDO` sur la table
`vehicles (id, odometer, status, version)`.

- `load(int $id): VehicleState` renvoie l'état du véhicule (classe fournie dans `support`), ou lève
  `VehicleNotFound`.
- `save(VehicleState $state): VehicleState` enregistre `odometer` et `status` **seulement si** la version en
  base est encore celle de `$state`, incrémente la version, et renvoie le nouvel état. Si la version a changé,
  lève `StaleVehicle` ; si le véhicule n'existe plus, `VehicleNotFound`.
- `update(int $id, callable $change, int $attempts = 3): VehicleState` charge le véhicule, appelle
  `$change(VehicleState): VehicleState`, enregistre. En cas de `StaleVehicle`, recommence depuis un état
  rechargé, au plus `$attempts` essais en tout, puis laisse remonter la dernière `StaleVehicle`.

Les tests ouvrent **deux connexions** sur la même base, comme deux requêtes HTTP traitées en parallèle.
