## Ticket SCN-112 · Les frais de service

Les frais de service dépendent du canal de vente. Aujourd'hui, c'est la fonction ci-contre, recopiée dans l'écran
de vente et dans l'API partenaires. Remplace-la par des objets :

- une interface `FeePolicy` avec une méthode `fee(Price $price): Price` : les frais pour **un** billet du prix donné ;
- `NoFee` : aucun frais ;
- `FixedFee` : un montant fixe en centimes, donné à la construction (négatif refusé : `InvalidArgumentException`) ;
- `PercentFee` : un pourcentage du prix, arrondi au centime le plus proche, mais jamais moins qu'un minimum en
  centimes. Pourcentage et minimum sont donnés à la construction (pourcentage hors de 0 à 100 ou minimum négatif
  refusés : `InvalidArgumentException`) ;
- `FeePolicies::for(string $channel): FeePolicy` : la politique de chaque canal, avec les mêmes montants qu'aujourd'hui.
  Un canal inconnu est refusé (`InvalidArgumentException`).

Supprime l'ancienne fonction. `Price` est fourni : `Price::fromCents(int)`, la propriété `cents`, `add`, `multiply`,
`withDiscount` et `format`.
