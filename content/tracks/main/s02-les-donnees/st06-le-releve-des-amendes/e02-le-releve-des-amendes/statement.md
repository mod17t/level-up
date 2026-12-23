## Ticket FLO-240 · Le relevé des amendes

> En tant que gestionnaire de parc, je veux voir, pour mon agence, ce que chaque conducteur doit encore en
> amendes, pour relancer d'abord ceux qui doivent le plus.

Écris `FineReport::unpaidByDriver(PDO $db, string $agency, int $minTotal, string $sort): array`. Elle renvoie une
**liste** de lignes `['driver' => string, 'unpaid' => int, 'total' => int]` : le nom du conducteur, le nombre de
ses amendes non payées et leur montant total en centimes.

### Critères d'acceptation

- Seuls les conducteurs **actifs** (`active = 1`) de l'agence `$agency` apparaissent, **tous**, même ceux qui n'ont
  aucune amende non payée (avec 0 et 0).
- Une amende est non payée quand `paid_at` est `NULL`. Les amendes déjà payées ne comptent ni dans le nombre ni
  dans le total.
- Seuls les conducteurs dont le total est **au moins** `$minTotal` sont gardés. Un `$minTotal` négatif lève une
  `InvalidArgumentException`.
- `$sort` vaut `'total'` (du plus endetté au moins endetté) ou `'name'` (ordre alphabétique). À total égal, on
  départage par nom. Toute autre valeur lève une `InvalidArgumentException`.
- `$agency` est tapé par l'utilisateur : il ne doit jamais pouvoir modifier la requête.
- `unpaid` et `total` sont des entiers PHP.

### Schéma

```sql
drivers(id INTEGER, name TEXT, agency TEXT, active INTEGER)               -- active : 1 ou 0
fines(id INTEGER, driver_id INTEGER, amount_cents INTEGER, paid_at TEXT)  -- paid_at : NULL si non payée
```

Les noms de conducteurs sont uniques. Les tests utilisent une base SQLite en mémoire : écris du SQL standard, qui
marche aussi en MySQL, et relis le cours de l'étape sur les nombres envoyés à la base.

### Exemple

Agence « Lyon » : Inès (actif, deux amendes non payées de 4 500 et 9 000, une payée de 13 500), Bruno (actif, rien
à payer), Chloé (inactive, une amende non payée).

```php
FineReport::unpaidByDriver($db, 'Lyon', 0, 'total');
// [['driver' => 'Inès', 'unpaid' => 2, 'total' => 13500], ['driver' => 'Bruno', 'unpaid' => 0, 'total' => 0]]
```
