`Capped` ne sait rien de la règle qu'il enveloppe : il lui **délègue** le calcul, puis compare le prix avant et
après pour connaître la remise accordée. Si elle dépasse le plafond, il la ramène au plafond ; sinon, il renvoie le
résultat tel quel.

- Le plafond est vérifié à la construction, comme toute règle.
- Comme `Capped` est une `PricingRule`, on peut plafonner une chaîne, mettre un `Capped` dans une chaîne, ou même
  imbriquer deux plafonds.
- Le prix plafonné est créé avec `Price::fromCents` : l'invariant reste garanti, sans calcul en euros.
