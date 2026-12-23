## Ticket SCN-121 · Corrige le bug : le paiement fantôme

Trois incidents remontés par le service client cette semaine, tous liés à `Checkout::pay` (ci-contre) :

1. Des commandes affichées **payées** alors que la banque avait refusé la carte.
2. Pendant la panne du prestataire de paiement mardi, **aucune alerte** : les commandes ont été perdues au lieu de
   rester en attente pour être réessayées.
3. Une commande déjà payée, renvoyée par un double clic, a produit une réponse `false` incompréhensible au lieu
   d'une erreur claire.

**Le comportement attendu** de `pay(Order $order): bool` :

- carte débitée : la commande passe à `paid`, `pay` renvoie `true` ;
- carte refusée (`PaymentDeclined`) : la commande passe à `failed`, `pay` renvoie `false` ;
- prestataire indisponible (`GatewayUnavailable`) ou toute autre erreur : l'exception remonte **telle quelle**, et
  la commande reste `pending` ;
- commande qui n'est plus `pending` : `DomainException`, **sans** appeler la banque.

Fournis (non modifiables) : `Price`, les exceptions `PaymentDeclined` et `GatewayUnavailable`, l'interface
`PaymentGateway` avec `charge(string $orderId, int $cents): void`, et `Order` avec la propriété `id`, la propriété
`total` (un `Price`), `status()` qui renvoie `pending`, `paid` ou `failed`, et `markPaid()` et `markFailed()`, qui
lèvent une `DomainException` si la commande n'est plus `pending`.

Reproduis chaque incident en lisant le code, corrige `Checkout`, et vérifie avec les tests.
