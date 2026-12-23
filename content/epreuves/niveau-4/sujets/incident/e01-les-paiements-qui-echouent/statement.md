## Incident · Les paiements échouent depuis 14 h 05

Il est 14 h 20. Tu es d'astreinte sur Scène, la billetterie. Le support remonte des clients qui n'arrivent plus à
payer leurs billets. Voici ce que tu as sous la main.

**La chronologie**

- 13 h 58 : déploiement de la version 4.12.0. Le journal des modifications contient trois lignes : « Pool de
  connexions à la base : 20 → 5 (économie de mémoire) », « Nouveau calcul des frais de service », « Mise à jour de
  la bibliothèque qui génère les billets PDF ».
- 14 h 02 : la page d'état du prestataire de paiement signale des « lenteurs ».
- 14 h 05 : l'alerte « 5xx sur /api/checkout » se déclenche.

**Les métriques** (dernières 10 minutes)

| Route | Requêtes/min | p50 | p99 | 5xx |
|---|---|---|---|---|
| GET /api/shows (servie depuis le cache) | 900 | 40 ms | 120 ms | 0 % |
| POST /api/checkout | 220 | 2,1 s | 10 s | 18 % |
| GET /api/tickets/{id}/pdf | 60 | 300 ms | 900 ms | 0 % |

Base de données : CPU 12 %, connexions actives 5 sur 5, attente d'une connexion libre p99 9,8 s.

**Le journal** (extrait)

```text
14:12:03.114 ERROR POST /api/checkout req=c81f PDOException: SQLSTATE[HY000] [2002] Connection timed out waited_ms=10000
14:12:03.120 WARN  POST /api/checkout req=c77a appel prestataire paiement duration_ms=7400
14:12:03.200 INFO  GET /api/shows     req=c820 duration_ms=38
14:12:04.870 WARN  POST /api/checkout req=c779 appel prestataire paiement duration_ms=6900
14:12:05.002 ERROR POST /api/checkout req=c823 PDOException: SQLSTATE[HY000] [2002] Connection timed out waited_ms=10000
```

**Le code du paiement** (inchangé depuis des mois)

```php
$pdo->beginTransaction();
$order = $orders->reserve($cart);        // SELECT … FOR UPDATE, puis INSERT
$payment = $provider->charge($order);    // appel HTTP au prestataire, 0,3 s d'habitude
$orders->markPaid($order, $payment);
$pdo->commit();
```

Réponds aux questions dans l'ordre : elles suivent le déroulé d'un diagnostic.
