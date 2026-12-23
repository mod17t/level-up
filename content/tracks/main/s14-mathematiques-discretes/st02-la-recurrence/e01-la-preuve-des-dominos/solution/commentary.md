- Les trois `if` sont les bases : sans `n == 10`, `recharge(13)` descend vers 10, puis 7, et 7 n'est couvert par
  aucun cas. La fonction plonge alors sans fin dans les négatifs jusqu'à la limite de récursion.
- Une hérédité sans base n'établit rien : « si P(n) alors P(n + 1) » est vrai pour une propriété toujours fausse.
- La preuve est valable pour tout n, mais le programme qui la recopie a une profondeur de n / 3 appels : Python
  s'arrête vers mille. La décomposition existe pourtant, c'est la traduction qui ne passe pas à l'échelle.
- La récurrence structurelle de l'exemple montre `feuilles = internes + 1` pour les arbres « pleins ». Elle ne
  dit rien sur la hauteur.
