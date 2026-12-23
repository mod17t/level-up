- `push` écrit dans la case `next`, avance `next` en tournant, et fait grandir `size` jusqu'à la capacité. Quand le
  tampon est plein, la case écrite était celle du plus ancien : il est écrasé sans aucune instruction de plus.
- Le plus ancien est `size` cases avant `next`. On ajoute `capacity` avant le modulo pour ne jamais calculer le
  modulo d'un nombre négatif (en PHP, `-1 % 4` vaut `-1`, pas 3).
- `toArray` part du plus ancien et fait `size` pas en tournant.
- Tout est en O(1), sauf `toArray`, en O(taille), et la mémoire est fixe.
