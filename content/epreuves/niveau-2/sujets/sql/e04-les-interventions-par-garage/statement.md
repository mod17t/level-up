## Les interventions par garage

Avant de renégocier les contrats, le gestionnaire veut savoir combien d'interventions chaque garage partenaire a
réalisées, **y compris** les garages qui n'en ont fait aucune.

- Colonnes : `name`, `repairs` (le nombre d'interventions).
- Tous les garages, avec 0 pour ceux sans intervention.
- Par nombre d'interventions décroissant, puis par nom.

```sql
garages(id INT, name VARCHAR(40))
repairs(id INT, garage_id INT, cost INT)
```
