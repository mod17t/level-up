- **`derive`** garde un compteur : ce n'est pas une fonction au sens des maths. La même mesure donne des résultats
  différents selon le moment de l'appel. Sur `[0, 0]`, deux boucles donnent `[1, 2]`, puis `[4, 6]`. Une seule boucle
  ajoute 1 et 2 à la première mesure, 3 et 4 à la seconde : `[3, 7]`.
- **Les affichages** : deux boucles appellent tous les f, puis tous les g. Une seule boucle alterne. La **liste** obtenue
  est bien la même, car les valeurs rendues ne dépendent pas de l'affichage. Mais l'ordre des effets, lui, a changé.
- **La soustraction** : la première moitié donne 20 - 3 = 17, la seconde 5 - 2 = 3, et 17 - 3 = 14. Le vrai résultat
  est 10. En retirant 5 - 2, on retire 5 mais on **rajoute** 2. On s'en sort en réécrivant : 20 - (3 + 5 + 2).
- **La moyenne** : la somme des quatre fréquences est 3 × 3000 + 2600 = 11600, et 11600 / 4 = 2900. La moyenne des deux
  moyennes, 2800, donne à la puce seule autant de poids qu'aux trois autres.
- **Les bancs** : les sommes s'additionnent, les nombres aussi, et ces additions sont associatives. On divise une seule
  fois, à la fin. Une moyenne seule a perdu le nombre de mesures : même exacte, elle ne se combine plus.
- **Le départ** : 10 n'est pas neutre pour l'addition. Chacun des quatre morceaux l'ajoute : 4 × 10 = 40.
- **`filter` et `map`** : après `map(f)`, la liste est `[3000, 3200]`, et les deux restent. En filtrant d'abord, 2900 est
  écartée avant d'être corrigée : `[3200]`. Des fonctions pures ne suffisent pas ; encore faut-il que la loi existe.
  La version juste filtre d'abord avec le test « f(x) vaut au moins 3000 ».
