## Ticket SCN-141 · Un canal sans toucher au code

`FeeCalculator` (ci-contre) reçoit à sa construction une table « nom du canal → politique de frais ». Complète-la :

- le constructeur refuse (`InvalidArgumentException`) une table vide, un nom de canal vide, ou une valeur qui n'est
  pas une `FeePolicy` ;
- `channels(): array` renvoie la liste des canaux, dans l'ordre de la table ;
- `fee(string $channel, Price $price): Price` renvoie les frais d'un billet sur ce canal ; un canal inconnu est
  refusé (`InvalidArgumentException`) ;
- `standard()` est déjà écrite : elle câble les trois canaux actuels.

Le partenaire doit pouvoir ajouter son canal « borne » (1 € fixe) **sans qu'une seule ligne de `FeeCalculator`
change**.

Fournis : `Price`, l'interface `FeePolicy` (`fee(Price $price): Price`) et les politiques `NoFee`,
`FixedFee(int $cents)` et `PercentFee(int $percent, int $minimumCents)`.
