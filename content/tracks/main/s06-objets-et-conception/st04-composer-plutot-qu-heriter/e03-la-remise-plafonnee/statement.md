## Ticket SCN-132 · La remise plafonnée

Pour les groupes, la remise est de 25 %, mais **jamais plus de 40 €** par commande. D'autres campagnes auront
d'autres plafonds, sur d'autres règles.

Écris un décorateur `Capped` :

- `new Capped(PricingRule $rule, int $maxCents)` : enveloppe n'importe quelle règle. Un plafond négatif est refusé
  (`InvalidArgumentException`).
- `apply` renvoie le résultat de la règle enveloppée, sauf si la remise qu'elle accorde dépasse le plafond : la
  remise est alors ramenée au plafond.
- `Capped` est une `PricingRule`, et fonctionne avec une chaîne comme avec une règle simple.

Fournis : `Price`, `PricingRule`, `NoDiscount`, `PercentDiscount`, `FixedDiscount` et `ChainedRules`.
