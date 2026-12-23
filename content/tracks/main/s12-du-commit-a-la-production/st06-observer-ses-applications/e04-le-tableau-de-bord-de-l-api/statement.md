## Ticket FLO-1100 · Le tableau de bord de l'API

L'API écrit une ligne JSON par requête :

```json
{"ts":"2027-03-14T10:00:02Z","route":"GET /vehicles/{id}","status":200,"duration_ms":42,"request_id":"9f2c"}
```

Écris `ApiDashboard`, construit par `ApiDashboard::fromLines(iterable $lines)`, qui lit ces lignes (dans un ordre
quelconque) et répond aux questions de l'équipe.

**Les lignes.** Une ligne est valide si c'est un objet JSON avec :

- `ts` : une date réelle au format exact `2027-03-14T10:00:02Z` ;
- `route` : une chaîne non vide ;
- `status` : un entier de 100 à 599 ;
- `duration_ms` : un nombre (entier ou décimal) positif ou nul.

Les autres champs sont ignorés. Une ligne vide (ou faite d'espaces) est ignorée ; toute autre ligne invalide est
comptée par `malformed(): int`, puis ignorée.

**`routes(): array`** renvoie, trié par route, `route => [...]` avec :

- `count` : le nombre de requêtes ; `errors` : le nombre de statuts 5xx (un 4xx est une erreur du client, pas du
  serveur) ;
- `error_rate` : `100 × errors / count`, arrondi à une décimale (un `float`) ;
- `p50`, `p95`, `p99` : les percentiles des durées, **au rang le plus proche** (la valeur de rang
  `ceil(p / 100 × n)` dans les durées triées par ordre croissant, le rang 1 étant la plus petite).

**`slowest(int $n): array`** renvoie les `$n` routes au p95 le plus élevé (à égalité, par ordre alphabétique) ;
`$n` inférieur à 1 lève une `InvalidArgumentException`.

**`alerts(float $threshold = 5.0, int $window = 5, int $minRequests = 20): array`**, toutes routes confondues :

- Les requêtes sont regroupées par minute (`2027-03-14T10:05`, les 16 premiers caractères de `ts`).
- Chaque minute, de la première à la dernière minute présentes dans les journaux (minutes sans requête
  comprises), est évaluée sur la fenêtre des `$window` minutes qui se terminent par elle.
- Une minute est en alerte si la fenêtre compte au moins `$minRequests` requêtes et que son taux d'erreur
  (`100 × erreurs 5xx / requêtes`, arrondi à une décimale) est **strictement** supérieur à `$threshold`.
- Les minutes en alerte consécutives forment une période :
  `['from' => '2027-03-14T10:05', 'to' => '2027-03-14T10:09', 'rate' => <le plus haut taux de la période>]`.
- Les périodes sont renvoyées dans l'ordre du temps ; aucune requête : aucune période.
