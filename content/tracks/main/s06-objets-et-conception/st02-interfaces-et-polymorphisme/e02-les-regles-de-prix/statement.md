## Ticket SCN-111 · Les règles de prix

Le contrat `PricingRule` et la règle `NoDiscount` sont écrits (ci-contre). Écris les deux règles manquantes :

- `PercentDiscount` : construite avec un pourcentage entier, elle applique la remise correspondante. Un pourcentage
  hors de 0 à 100 est refusé **dès la construction** (`InvalidArgumentException`).
- `FixedDiscount` : construite avec un montant en centimes, elle le retire du prix. Un montant négatif est refusé dès
  la construction (`InvalidArgumentException`). Le prix obtenu ne descend jamais sous zéro : une remise de 20 € sur
  un billet à 15 € le rend gratuit.

`Price` est fourni, avec les méthodes de l'étape 1 : `Price::fromCents(int)`, la propriété `cents`, `add(Price)`,
`multiply(int)`, `withDiscount(int)` et `format()`.
