## Les trois plus longs trajets

Pour vérifier les notes de frais, la comptable veut les **trois** trajets les plus longs du mois.

- Colonnes : `id`, `plate`, `km`.
- Les 3 trajets ayant le plus grand kilométrage, du plus long au plus court.
- À kilométrage égal, le plus petit `id` d'abord.

```sql
trips(id INT, plate VARCHAR(12), km INT)
```
