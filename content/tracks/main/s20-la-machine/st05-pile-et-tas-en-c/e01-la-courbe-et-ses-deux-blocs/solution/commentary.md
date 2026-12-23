- La variable `c` et le bloc qu'elle désigne ont deux vies séparées. La pile se vide toute seule ; le tas, jamais. À la fin du
  **programme**, le système reprend tout, mais un enregistreur qui tourne des semaines n'arrive pas à cette fin.
- Si `calloc` échoue, l'adresse du premier bloc n'existe que dans la variable locale `c`. Rendre `NULL` sans `free(c)` la ferait
  disparaître : le bloc serait perdu pour de bon.
- Avec `free(c)` en premier, `c->points` se lit dans un bloc rendu. La correction dirait « Bloc déjà libéré ». Sans ASan, la
  valeur est souvent encore là, et le programme semble marcher : c'est le plus trompeur.
- `free` reçoit une **copie** de l'adresse. Elle ne peut donc pas mettre `c` à `NULL`. Certains écrivent `c = NULL;` juste après, pour
  qu'un usage oublié s'arrête sur un pointeur nul au lieu de lire n'importe quoi.
- Une petite structure peut très bien vivre sur la pile. Ce n'est pas sa taille qui compte ici, mais sa durée de vie.
- Avec `calloc(0, …)`, le C laisse le choix : `NULL`, ou une adresse à rendre et à ne pas lire. Une vraie bibliothèque écrirait dans
  son contrat que `nombre` vaut au moins 1.
