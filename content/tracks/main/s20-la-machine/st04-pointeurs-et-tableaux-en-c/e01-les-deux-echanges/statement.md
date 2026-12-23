## Exemple commenté : les deux échanges

Le banc veut échanger deux mesures d'un tableau. Voici deux essais. Le premier compile sans avertissement et ne marche pas.

```c
#include <stdint.h>
#include <stdio.h>

void echanger_faux(int32_t a, int32_t b) {
    int32_t garde = a;
    a = b;
    b = garde;
}

void echanger(int32_t *a, int32_t *b) {
    int32_t garde = *a;
    *a = *b;
    *b = garde;
}

int main(void) {
    int32_t t[3] = {12, 7, 30};
    echanger_faux(t[0], t[2]);
    printf("%d %d %d\n", t[0], t[1], t[2]);      // 12 7 30
    echanger(&t[0], &t[2]);
    printf("%d %d %d\n", t[0], t[1], t[2]);      // 30 7 12
    return 0;
}
```

**`echanger_faux(t[0], t[2])`.** L'appelant calcule deux nombres, 12 et 30, et les copie dans `a` et `b`. La fonction n'a
aucun moyen de savoir d'où ils viennent. Juste avant son retour :

```
 le tableau de main               les variables de echanger_faux
 1000     1004     1008           a        b        garde
[  12  ] [   7  ] [  30  ]       [ 30 ]   [ 12 ]   [ 12 ]
```

**`echanger(&t[0], &t[2])`.** Cette fois, l'appelant copie deux **adresses**. Suis les trois lignes (adresses inventées) :

```
                      1000     1004     1008          a         b         garde
 au départ           [  12  ] [   7  ] [  30  ]      [ 1000 ]  [ 1008 ]  [  ? ]
 garde = *a          [  12  ] [   7  ] [  30  ]      [ 1000 ]  [ 1008 ]  [ 12 ]
 *a = *b             [  30  ] [   7  ] [  30  ]      [ 1000 ]  [ 1008 ]  [ 12 ]
 *b = garde          [  30  ] [   7  ] [  12  ]      [ 1000 ]  [ 1008 ]  [ 12 ]
```

1. `garde = *a` lit la case 1000. À gauche, il n'y a pas d'étoile : on range un nombre dans `garde`.
2. `*a = *b` lit la case 1008, puis écrit dans la case 1000. C'est le tableau de `main` qui change.
3. `*b = garde` écrit 12 dans la case 1008. `a` et `b` n'ont pas bougé : ce sont les cases qu'elles désignent qui ont changé.

Pour chaque ligne, pose-toi deux questions : est-ce que je lis ou écris **le pointeur**, ou **la case qu'il désigne** ?
Et cette case, à qui appartient-elle ?
