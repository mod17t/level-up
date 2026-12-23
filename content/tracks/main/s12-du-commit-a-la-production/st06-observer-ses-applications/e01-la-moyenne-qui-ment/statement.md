## Exemple commenté : la moyenne qui ment

Mardi, de 14 h à 15 h, les clients ont trouvé FlottO lent. Le tableau de bord affichait :

| Indicateur | Valeur |
|---|---|
| Requêtes | 48 000 |
| Durée moyenne, toutes routes | 180 ms |
| Taux d'erreur | 0,4 % |

Avec les nouveaux journaux structurés, on regroupe par route :

| Route | Requêtes | p50 | p95 | p99 |
|---|---|---|---|---|
| `GET /vehicles` | 30 000 | 40 ms | 90 ms | 140 ms |
| `GET /vehicles/{id}` | 15 000 | 25 ms | 60 ms | 110 ms |
| `GET /vehicles/{id}/trips` | 3 000 | 900 ms | 2 600 ms | 4 100 ms |

Une route sur trois était lente pour un client sur deux, mais elle ne pesait que 6 % des requêtes : la moyenne
globale bougeait à peine.

On filtre ensuite les lignes de cette route au-dessus de 2 s, et on suit leur `request_id` :

```json
{"ts":"2027-03-09T14:12:40Z","level":"warning","msg":"requête SQL lente","request_id":"c81a","duration_ms":2412,"query":"trips_by_vehicle"}
```

La requête `trips_by_vehicle` avait perdu son index après une migration. L'alerte, elle, portait sur la moyenne
globale au-dessus de 500 ms : elle ne pouvait pas sonner.
