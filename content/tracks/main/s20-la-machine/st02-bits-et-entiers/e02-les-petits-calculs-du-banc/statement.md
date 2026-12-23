## Ticket SIL-1821 · Les petits calculs du banc

Les outils du P8 passent en C. L'équipe commence par une poignée de petits calculs, pour prendre la main sur le langage.
Les déclarations sont déjà écrites, dans `calculs.h` :

```c
#ifndef CALCULS_H
#define CALCULS_H

#include <stdbool.h>
#include <stdint.h>

int borner(int valeur, int mini, int maxi);
int boites_necessaires(int puces, int par_boite);
bool a_controler(int numero);
int nombre_de_chiffres(uint32_t n);
int somme_des_multiples(int pas, int limite);

#endif
```

Tu écris les définitions dans `calculs.c`. La première, `borner`, est donnée en exemple : ne la change pas. Complète les
autres :

- `boites_necessaires(puces, par_boite)` rend le nombre de boîtes qu'il faut pour ranger **toutes** les puces, à raison de
  `par_boite` puces par boîte. Pour 23 puces par boîtes de 10, il en faut 3 ; pour 20 puces, 2 ; pour 0 puce, aucune.
- `a_controler(numero)` dit si la plaquette passe au contrôle : une sur cinq, c'est-à-dire celles dont le numéro est un
  multiple de 5, **sauf** les multiples de 50, contrôlées ailleurs. 15 est à contrôler ; 50 et 7 ne le sont pas.
- `nombre_de_chiffres(n)` rend le nombre de chiffres de `n` en écriture décimale : 4 pour 4096, 1 pour 7, et 1 pour 0.
- `somme_des_multiples(pas, limite)` additionne les multiples de `pas`, de `pas` jusqu'à `limite` **comprise**. Pour
  `pas` = 3 et `limite` = 12 : 3 + 6 + 9 + 12 = 30. Si `pas` est plus grand que `limite`, la somme est 0.

Les tests respectent ces bornes : `puces` entre 0 et 1 000 000, `par_boite` et `numero` au moins 1, `pas` entre 1 et 100,
`limite` entre 0 et 10 000. `n` est n'importe quel `uint32_t`.

Pour voir une valeur en cours de route, ajoute `#include <stdio.h>` en haut et un `printf` dans ta fonction : ce qu'elle
affiche pendant un test apparaît sous son résultat. Les avertissements de gcc sont montrés aussi : vise zéro.
