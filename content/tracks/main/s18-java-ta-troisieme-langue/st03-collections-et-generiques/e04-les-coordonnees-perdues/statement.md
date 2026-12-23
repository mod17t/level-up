## Ticket SIL-1634 · Les coordonnées perdues

La carte des défauts d'une plaquette range les positions défectueuses dans un `HashSet<Coordonnee>`. On y
ajoute `new Coordonnee(3, 4)`, puis `defauts.contains(new Coordonnee(3, 4))` répond `false`. Corrige et
complète la classe `Coordonnee` (une position `x`, `y` sur la plaquette) :

- deux coordonnées de mêmes `x` et `y` sont **égales**, et une coordonnée sert de clé dans un `HashSet` ou une
  `HashMap` ; une coordonnée n'est égale ni à `null` ni à un objet d'une autre classe ;
- une coordonnée négative lève `IllegalArgumentException` (`coordonnée invalide : (<x>, <y>)`) ;
- `toString()` renvoie `(3, 4)` ;
- `voisines(largeur, hauteur)` renvoie les positions voisines (au-dessus, à droite, au-dessous, à gauche,
  **dans cet ordre**) qui sont sur une plaquette de `largeur` colonnes (`x` de 0 à `largeur - 1`) et `hauteur`
  lignes (`y` de 0 à `hauteur - 1`). Au-dessus, c'est `y - 1`.
