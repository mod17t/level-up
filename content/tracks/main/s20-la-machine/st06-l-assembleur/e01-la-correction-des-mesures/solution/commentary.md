- `lea` a la même écriture qu'une lecture, et ne touche pas à la mémoire. La preuve : `rdi` contient une mesure, pas une
  adresse. Lire à l'adresse 12 arrêterait le programme.
- `bornes[1]` est la **deuxième** case. Elle commence 1 × 4 octets après le début : en C, la multiplication par la taille
  est faite pour toi ; en assembleur, elle est à ta charge.
- −2 × 3 + 1 = −5. Sur 32 bits, les bits de −5 se lisent aussi 4 294 967 291. `cmp` fait la même soustraction dans les deux
  cas, c'est l'instruction suivante qui choisit la lecture. Avec `cmova`, une mesure négative deviendrait la borne
  maximale : un bogue discret, car toutes les mesures positives resteraient justes.
- L'appelant sait que `rdx` peut changer. S'il a encore besoin de l'adresse, c'est à lui de la garder ailleurs. Écrire `edx`
  met d'ailleurs à zéro le haut de `rdx` : rien n'en reste intact.
