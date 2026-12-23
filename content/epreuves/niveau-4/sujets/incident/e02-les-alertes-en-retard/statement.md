## Incident · Les alertes arrivent avec 50 minutes de retard

Il est 10 h 30. Tu es d'astreinte sur Vigie, le service de supervision. Plusieurs clients signalent qu'ils
reçoivent leurs alertes avec beaucoup de retard. Les alertes passent par une file de messages découpée en
4 partitions : un message reste toujours dans la même partition, et chaque partition est traitée **dans l'ordre**
par un seul consommateur.

**La chronologie**

- Aucun déploiement depuis hier.
- 09 h 40 : le projet 311 active l'envoi de métriques personnalisées.
- 09 h 41 : l'âge du plus vieux message de la partition 3 commence à monter. Il est à 49 minutes.

**Les métriques**

| Partition | Messages reçus/min | Messages traités/min | Âge du plus vieux message |
|---|---|---|---|
| 1 | 300 | 300 | 2 s |
| 2 | 310 | 310 | 1 s |
| 3 | 290 | 0 | 49 min |
| 4 | 300 | 300 | 2 s |

L'API qui reçoit les métriques : 0 % d'erreurs, p99 à 80 ms. Le consommateur 3 est à 100 % de CPU.

**Le journal du consommateur 3** (extrait)

```text
10:31:02.410 WARN consumer-3 retry message=p3:884213 project=311 attempt=1532 error="ValueError: could not convert string to float: 'NaN%'"
10:31:04.412 WARN consumer-3 retry message=p3:884213 project=311 attempt=1533 error="ValueError: could not convert string to float: 'NaN%'"
10:31:06.415 WARN consumer-3 retry message=p3:884213 project=311 attempt=1534 error="ValueError: could not convert string to float: 'NaN%'"
```

Réponds aux questions dans l'ordre : elles suivent le déroulé d'un diagnostic.
