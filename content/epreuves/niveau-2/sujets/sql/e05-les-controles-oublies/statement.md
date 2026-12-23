## Les contrôles oubliés

Un véhicule doit passer le contrôle technique si son dernier contrôle date d'**avant le 1er décembre 2024**, ou s'il
n'en a **jamais** passé (date inconnue).

- Colonne : `plate`.
- Les véhicules à convoquer, par immatriculation.

```sql
vehicles(id INT, plate VARCHAR(12), last_inspection DATE NULL)
```
