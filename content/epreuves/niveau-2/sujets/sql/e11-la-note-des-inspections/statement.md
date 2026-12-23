## La note des inspections

Chaque véhicule est inspecté plusieurs fois par an et reçoit une note sur 10. Quand l'inspecteur n'a pas pu noter (véhicule
absent), la note est `NULL` : la règle de l'entreprise veut qu'elle **compte pour 0**.

- Colonnes : `plate`, `average` : la moyenne des notes du véhicule, arrondie à une décimale avec `ROUND(…, 1)`.
- Une ligne par véhicule, par immatriculation.

```sql
inspections(id INT, plate VARCHAR(12), score INT NULL)
```
