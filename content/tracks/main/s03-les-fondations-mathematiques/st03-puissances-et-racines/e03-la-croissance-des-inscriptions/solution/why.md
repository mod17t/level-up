Parce que `sqrt` travaille sur un nombre à virgule, qui ne garde qu'environ 16 chiffres exacts. Un entier de 18
chiffres comme 999 999 999² + 1 est arrondi en le convertissant, et devient indiscernable de 999 999 999² : la
racine renvoyée tombe pile sur 999 999 999, et l'arrondi vers le haut n'y change rien. Le joueur en trop disparaît.
Seule une vérification avec des multiplications entières, exactes, le retrouve.
