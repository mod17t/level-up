Les deux règles **vérifient leur paramètre à la construction** : une `PercentDiscount(120)` n'existe jamais, de la
même façon qu'un prix négatif n'existe jamais.

- `PercentDiscount` délègue le calcul à `Price::withDiscount` : la règle d'arrondi reste écrite à un seul endroit.
- `FixedDiscount` borne le résultat à zéro avec `max` avant de créer le prix. Sans ce `max`, `Price::fromCents`
  lèverait une exception : l'invariant de `Price` protège, mais c'est à la règle de décider du comportement voulu
  (le billet devient gratuit).
- La promotion des propriétés du constructeur (`private readonly int $percent`) déclare et affecte la propriété en
  une ligne.
