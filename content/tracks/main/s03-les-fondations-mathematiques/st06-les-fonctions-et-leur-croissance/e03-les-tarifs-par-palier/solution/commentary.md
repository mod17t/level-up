- La grille est décrite **une seule fois**, sous forme de données : pour chaque palier, le joueur après lequel il
  commence, le prix déjà atteint à ce point, et le prix par joueur. `prix` et `joueursMax` lisent la même table,
  ce qui garantit qu'elles restent cohérentes si la grille change.
- **`prix`** parcourt les paliers du plus haut au plus bas et prend le premier qui contient le nombre de joueurs.
  Les frontières sont les endroits sensibles : `>` (strict) fait bien compter le dixième joueur dans le premier
  palier et le onzième dans le second.
- **`joueursMax`** inverse la fonction **palier par palier**. Le palier se repère au budget : si le budget atteint
  le prix déjà payé à l'entrée d'un palier, la réponse est dans ce palier. Il reste l'inégalité
  `base + parJoueur × (n − debut) ≤ budget`, résolue en isolant n, avec un arrondi vers le **bas** (plus grand
  entier sous un plafond), que `intdiv` donne exactement.
- Une boucle qui essaie 0, 1, 2… joueurs donnerait la bonne réponse, mais ferait plus de trois mille milliards de
  tours pour le plus gros budget.
