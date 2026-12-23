## Ticket SCN-150 · Le tarif réduit et l'abonnement

La billetterie vend aujourd'hui tous les billets au plein tarif. Deux nouvelles catégories arrivent :

| Catégorie | Règle |
|---|---|
| `plein` | aucune remise |
| `reduit` | −30 % |
| `abonne` | −20 %, avec une remise d'au plus 5 € par billet |

Écris la classe `TicketPricing` (fichier `src/TicketPricing.php`) :

- `__construct(array $categories, FeeCalculator $fees)` : `$categories` associe chaque nom de catégorie à une règle
  de prix (`PricingRule`). Un objet `TicketPricing` invalide ne doit pas exister : table vide, nom de catégorie vide
  ou valeur qui n'est pas une `PricingRule` lèvent une `InvalidArgumentException`.
- `static standard(): self` : les trois catégories du tableau ci-dessus, avec les frais standard des canaux.
- `categories(): array` : la liste des noms de catégories, dans l'ordre de la table.
- `quote(Price $base, string $category, string $channel, int $quantity): Price` : le prix total d'une commande.
  Pour chaque billet, on applique la règle de la catégorie au prix de base, puis on ajoute les frais du canal,
  **calculés sur le prix remisé**. Le total est ce prix multiplié par la quantité.
  Catégorie inconnue, canal inconnu ou quantité inférieure à 1 : `InvalidArgumentException`.

Exemple : billet à 40 €, catégorie `abonne`, canal `telephone`, 2 billets. La remise de 20 % (8 €) dépasse le
plafond : le billet passe à 35 €, plus 1,50 € de frais, soit 73 € pour deux.

### Ce que tu as à disposition

Tout le code de la saison est chargé, avec ces signatures :

- `Price` : `static fromCents(int $cents): Price`, la propriété `cents`, `add(Price $other): Price`,
  `multiply(int $quantity): Price`, `format(): string`.
- `interface PricingRule { apply(Price $price): Price }`, avec `NoDiscount`, `PercentDiscount(int $percent)` et
  `FixedDiscount(int $cents)`.
- `ChainedRules(PricingRule ...$rules)` et `Capped(PricingRule $rule, int $maxCents)`, qui sont des `PricingRule`.
- `FeeCalculator` : `static standard(): FeeCalculator` (guichet, web, telephone), `channels(): array`,
  `fee(string $channel, Price $price): Price`, qui lève une `InvalidArgumentException` pour un canal inconnu.
