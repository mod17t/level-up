## Le nom à l'affiche

Sur l'affiche, un artiste apparaît sous son nom de scène s'il en a un, sinon sous son nom civil.

- Colonne : `display_name`.
- Tous les artistes, triés par `display_name`.

```sql
artists(id INT, legal_name VARCHAR(60), stage_name VARCHAR(60) NULL)
```
