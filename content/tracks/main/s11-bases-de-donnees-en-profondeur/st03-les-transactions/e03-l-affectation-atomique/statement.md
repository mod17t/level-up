## Ticket FLO-1032 · L'affectation atomique

Écris `AssignmentService`, construit avec une connexion `PDO`, et sa méthode
`assign(int $vehicleId, int $driverId, string $at): void`.

Le schéma (créé par `FleetSchema::install` dans `support`) :

- `vehicles (id, plate, driver_id, status)` : `status` vaut `disponible`, `affecte` ou `atelier` ;
- `drivers (id, name, active)` : `active` vaut 1 ou 0 ;
- `assignments (id, vehicle_id, driver_id, assigned_at)`.

Une affectation réussie met `driver_id` et `status = 'affecte'` sur le véhicule et ajoute une ligne
d'historique. Avant d'écrire, et dans la transaction, le service vérifie dans cet ordre et lève
`AssignmentRefused` avec la raison :

1. `vehicule-inconnu`, puis `vehicule-indisponible` si le véhicule n'est pas `disponible` ;
2. `conducteur-inconnu`, puis `conducteur-inactif` ;
3. `conducteur-deja-affecte` si un autre véhicule a déjà ce conducteur.

Tout ou rien : si une étape échoue (refus ou erreur SQL), aucune écriture ne reste et l'exception d'origine
remonte. Le service fonctionne quel que soit le mode d'erreur de la connexion reçue.

Si l'appelant a déjà ouvert une transaction, le service ne l'ouvre pas, ne la valide pas et ne l'annule pas : il
travaille dans un point de sauvegarde. En cas d'échec, seules ses propres écritures sont annulées, la transaction
de l'appelant reste ouverte et utilisable.
