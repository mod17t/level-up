## Ticket VIG-880 · Le tableau des erreurs met 9 secondes

Le tableau de bord de Vigie affiche, pour un projet, les dix services qui ont produit le plus d'erreurs dans
l'année. Depuis que la table `events` a dépassé les 12 millions de lignes, il met 9 secondes à s'afficher.

```sql
SELECT e.service, COUNT(*) AS errors
FROM events e
WHERE YEAR(e.created_at) = 2027
  AND e.level = 'error'
  AND e.project_id = 42
GROUP BY e.service
ORDER BY errors DESC
LIMIT 10;
```

Les index de la table : `PRIMARY (id)`, `idx_created (created_at)`, `idx_project (project_id)`.

Le plan actuel :

| id | select_type | table | type | possible_keys | key | rows | filtered | Extra |
|---|---|---|---|---|---|---|---|---|
| 1 | SIMPLE | e | ref | idx_project | idx_project | 1 840 000 | 1.00 | Using where; Using temporary; Using filesort |

Réponds aux questions sans exécuter la requête. Elles portent toutes sur ce ticket.
