- La lecture valide chaque champ par son **type** (`is_int`, `is_string`) : un statut `"200"` en chaîne ou une
  durée booléenne sont des lignes invalides, pas des données. La date est relue pour refuser le 30 février.
- Trois tableaux suffisent : les durées par route, les erreurs par route, et `[requêtes, erreurs]` par minute.
- Les percentiles trient les durées une fois par route et lisent le rang `ceil(p/100 × n)`.
- Les alertes parcourent chaque minute de la première à la dernière, y compris les minutes vides ; la fenêtre est
  une somme des `$window` minutes précédentes. Les minutes en alerte consécutives sont fusionnées en une période,
  dont on garde le taux maximal.
- Une alerte continue tant que la fenêtre contient les erreurs : c'est voulu, elle ne s'éteint pas au premier
  instant calme.
