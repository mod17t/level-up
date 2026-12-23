## Ticket SCN-923 · La clé d'idempotence

Des revendeurs ont passé des commandes en double : leur client HTTP renvoie le `POST /orders` quand la réponse
tarde. Écris `IdempotencyGuard`, qui entoure la création de commande :

- `__construct(Clock $clock)` : l'horloge (fournie : `now(): int`, en secondes) ;
- `handle(string $client, ?string $key, array $body, callable $operation): array` : `$client` identifie le
  revendeur, `$key` est la valeur de l'en-tête `Idempotency-Key`, `$body` le corps décodé. `$operation($body)`
  crée la commande et renvoie une réponse `['status' => int, 'headers' => array, 'body' => ?array]`.

Les règles :

1. La clé est obligatoire : de 1 à 255 caractères ASCII visibles (codes 33 à 126). Sinon : 400, titre
   `Clé d'idempotence invalide`, sans appeler l'opération.
2. Première fois qu'un client utilise une clé : on appelle l'opération et on garde sa réponse.
3. Même client, même clé, même corps : on renvoie la réponse gardée, **sans** appeler l'opération, avec en plus
   l'en-tête `Idempotent-Replayed: true`.
4. Même client, même clé, corps différent : 422, titre `Clé d'idempotence déjà utilisée`.
5. Deux corps qui ne diffèrent que par l'ordre des clés de leurs objets sont le même corps ; l'ordre des
   éléments d'une liste, lui, compte.
6. Les clés sont propres à chaque client.
7. Une réponse est gardée 24 heures : elle sert tant que moins de 86 400 secondes se sont écoulées depuis
   l'opération. Ensuite, la clé est comme neuve.
8. Si l'opération lève une exception, elle se propage et rien n'est gardé. Si elle renvoie un statut 5xx, la
   réponse est renvoyée mais pas gardée : le client pourra réessayer.

Les erreurs suivent le format Problem Details : `['status' => …, 'headers' => ['Content-Type' =>
'application/problem+json'], 'body' => ['type' => 'about:blank', 'title' => …, 'status' => …]]`.
