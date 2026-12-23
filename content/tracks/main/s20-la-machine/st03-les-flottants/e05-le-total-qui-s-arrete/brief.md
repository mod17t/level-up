- Une addition rend le flottant le plus proche du résultat exact ; ce qui est arrondi est perdu, sauf si on le garde à
  part.
- Un `float` rangé dans un `double` y tient exactement.
- L'annulation : soustraire deux nombres voisins déjà arrondis ne laisse que leur erreur.
- `fabs(x)` vient de `<math.h>`. `(double) n` convertit un `size_t`.
- `const double t[]` et sa taille `n` : les cases vont de 0 à `n - 1`.
