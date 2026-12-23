## Ticket FLO-214

Le gestionnaire de parc veut, pour chaque **conducteur actif**, le nombre d'amendes non payées et leur montant
total, du plus endetté au moins endetté.

### Critères d'acceptation

- Colonnes, dans l'ordre : `id`, `last_name`, `unpaid_count`, `unpaid_total`.
- Tous les conducteurs actifs apparaissent, même sans amende non payée (`0` et `0.00`).
- Une amende est non payée si `paid_at` est vide (`NULL`).
- Tri par montant total décroissant, puis par nom.

### Schéma

```sql
drivers(id INT, last_name VARCHAR(40), active TINYINT)   -- active = 1 : conducteur actif
fines(id INT, driver_id INT, amount DECIMAL(8,2), paid_at DATETIME NULL)
```

> **Contexte métier** · quand une amende est désignée, le conducteur responsable la règle. Une amende non
> payée majorée passe de 135 € à 375 €.
