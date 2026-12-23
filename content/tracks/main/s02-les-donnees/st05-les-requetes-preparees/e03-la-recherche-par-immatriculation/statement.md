## Ticket FLO-230

> La recherche par début d'immatriculation colle la saisie dans la requête. Un testeur a fait afficher tout le
> parc, véhicules vendus compris, avec `' OR 1=1 -- `.

Réécris `VehicleSearch::byPlatePrefix(PDO $db, string $prefix): array`.

### Critères d'acceptation

- Renvoie la **liste** des immatriculations des véhicules **en service** (`status = 'active'`) qui commencent par
  `$prefix`, triées par ordre croissant.
- La saisie ne peut pas modifier la requête : une apostrophe ou du SQL dans `$prefix` sont cherchés tels quels.
- Les caractères `%` et `_` tapés par l'utilisateur sont cherchés **tels quels**, pas comme des jokers.
- Une saisie vide ne renvoie rien (on ne liste pas tout le parc par accident).

### Schéma

```sql
vehicles(id INTEGER, plate TEXT, status TEXT)   -- status : 'active', 'maintenance' ou 'sold'
```

Les tests utilisent une base SQLite en mémoire : écris du SQL standard, qui marche aussi en MySQL.
