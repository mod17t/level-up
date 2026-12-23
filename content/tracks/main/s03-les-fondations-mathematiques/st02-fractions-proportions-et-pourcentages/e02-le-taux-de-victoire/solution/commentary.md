- **`simplifier`** traite d'abord les cas particuliers : le zéro (dont la seule écriture simple est 0/1), puis le
  signe, ramené au numérateur en changeant le signe **des deux** termes, ce qui ne change pas la valeur. Il ne
  reste qu'à diviser les deux termes par leur PGCD ; `intdiv` est exact puisque le PGCD les divise tous les deux.
- **`pourcentage`** multiplie par 100 **avant** de diviser, puis arrondit une seule fois. Le total nul est traité
  à part : une division par zéro planterait la fiche d'une équipe qui n'a pas encore joué.
- **`moyennePonderee`** accumule en un passage la somme pondérée et la somme des poids. La vérification des
  poids se fait **après** la boucle, ce qui couvre aussi les tableaux vides.
