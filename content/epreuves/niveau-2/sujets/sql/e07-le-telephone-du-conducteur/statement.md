## Le téléphone du conducteur

L'astreinte veut un seul numéro par conducteur : le **portable** s'il est connu, sinon le **fixe**, sinon le texte
`non renseigné`.

- Colonnes : `name`, `phone`.
- Tous les conducteurs, par nom.

```sql
drivers(id INT, name VARCHAR(40), mobile VARCHAR(20) NULL, landline VARCHAR(20) NULL)
```
