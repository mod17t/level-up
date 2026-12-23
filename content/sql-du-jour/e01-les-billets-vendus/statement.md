## Les billets vendus

Le tableau de bord de Scène affiche, pour **chaque** spectacle, le nombre de billets vendus.

- Colonnes, dans l'ordre : `title`, `sold`.
- Tous les spectacles, y compris ceux qui n'ont encore vendu aucun billet (`sold` vaut alors `0`).
- Par date de représentation, puis par titre.

```sql
shows(id INT, title VARCHAR(60), starts_at DATETIME)
tickets(id INT, show_id INT, buyer VARCHAR(40))
```
