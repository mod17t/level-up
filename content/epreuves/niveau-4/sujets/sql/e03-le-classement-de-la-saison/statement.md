## Ticket ARE-1630 · Le classement de la saison ne s'affiche plus

La page « Classement Europe » d'Arène montre les vingt joueurs européens qui ont le meilleur score de la saison 7.
Elle a fini par dépasser le délai de 30 secondes du serveur, et affiche une erreur.

```sql
SELECT p.nickname,
       (SELECT MAX(m.score)
          FROM matches m
         WHERE m.player_id = p.id
           AND m.season = 7) AS best
FROM players p
WHERE p.region = 'EU'
ORDER BY best DESC
LIMIT 20;
```

Les index : `players` n'a que `PRIMARY (id)` (80 000 joueurs) ; `matches` a `PRIMARY (id)` et
`idx_played (played_at)` (2,4 millions de parties, sur 7 saisons).

Le plan actuel :

| id | select_type | table | type | possible_keys | key | rows | filtered | Extra |
|---|---|---|---|---|---|---|---|---|
| 1 | PRIMARY | p | ALL | NULL | NULL | 80 000 | 10.00 | Using where; Using filesort |
| 2 | DEPENDENT SUBQUERY | m | ALL | NULL | NULL | 2 400 000 | 1.00 | Using where |

Réponds aux questions sans exécuter la requête. Elles portent toutes sur ce ticket.
