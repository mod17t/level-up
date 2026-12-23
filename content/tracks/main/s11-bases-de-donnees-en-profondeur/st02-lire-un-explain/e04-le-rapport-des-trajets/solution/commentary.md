- Trois temps : charger les trajets, collecter les identifiants distincts, charger chaque dépôt en un appel. Puis
  une boucle qui ne fait plus que lire des tableaux.
- `array_unique` garde les clés d'origine : `array_values` renumérote, sinon le dépôt reçoit `[0 => 4, 2 => 9]`.
- Les `null` sont retirés avant le chargement, et un dépôt n'est pas appelé quand il n'y a rien à demander : une
  requête `IN ()` est une erreur de syntaxe en SQL.
- Le résultat de `findMany` est indexé par id : l'accès dans la boucle est direct, et `?? null` couvre les
  absents.
