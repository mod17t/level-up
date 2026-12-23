- Parcours en profondeur avec une pile explicite : pas de limite de profondeur.
- Graphe orienté : trois états par sommet (pas vu, en cours, terminé) ; un arc vers un sommet en cours ferme
  une boucle.
- Une pile de paires `(sommet, iter(voisins))` contient exactement le chemin en cours.
- `next(iterateur, None)` donne l'élément suivant, ou `None` quand il n'y en a plus.
