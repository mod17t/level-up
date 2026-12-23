- `est_nan` : NaN est le seul nombre différent de lui-même. `<math.h>` fournit aussi `isnan(x)`, plus lisible dans un vrai
  projet.
- `dans_la_plage` : on demande ce que la mesure **doit** vérifier, au lieu de chasser ce qu'elle ne doit pas être. Avec
  NaN, les deux comparaisons sont fausses, donc la réponse aussi.
- `proches` commence par `a == b`. Cela règle les deux infinis de même signe, dont l'écart serait NaN, et le cas 0 et −0.
- Sans la ligne sur l'infini, l'écart entre l'infini et 5 vaut l'infini, et la tolérance relative, une part de l'infini,
  vaut l'infini elle aussi : « infini ≤ infini » est vrai, et l'on répondrait que 5 est proche de l'infini.
- Le plus grand se prend en valeur absolue : pour −1000 et −1000,5, la tolérance `relative * a` serait négative, et rien
  ne passerait.
- NaN n'a pas besoin d'un cas à part : son écart est NaN, et les deux dernières comparaisons sont fausses.
- `<=` plutôt que `<` : avec deux tolérances nulles, deux nombres égaux restent proches, et l'énoncé dit « au plus ».
