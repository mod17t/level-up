## Exemple commenté : la courbe et ses deux blocs

L'enregistreur garde des courbes dont la longueur n'est connue qu'au moment de la mesure. Le tas est donc nécessaire. Voici le
programme entier, qui affiche `3 points : 0 40 0`.

```c
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

struct courbe {
    int32_t *points;
    size_t nombre;
};

/* Rend une courbe de `nombre` points nuls, à rendre avec courbe_detruire, ou NULL si la mémoire manque. */
struct courbe *courbe_creer(size_t nombre) {
    struct courbe *c = malloc(sizeof *c);
    if (c == NULL) return NULL;
    c->points = calloc(nombre, sizeof *c->points);
    if (c->points == NULL) {
        free(c);
        return NULL;
    }
    c->nombre = nombre;
    return c;
}

/* Rend toute la mémoire de la courbe. */
void courbe_detruire(struct courbe *c) {
    if (c == NULL) return;
    free(c->points);
    free(c);
}

int main(void) {
    struct courbe *c = courbe_creer(3);
    if (c == NULL) return 1;
    c->points[1] = 40;
    printf("%zu points : %d %d %d\n", c->nombre, c->points[0], c->points[1], c->points[2]);
    courbe_detruire(c);
    return 0;
}
```

Voici la mémoire juste après `c->points[1] = 40` (adresses inventées) :

```
 pile                          tas
 [ main | c = 5000 ]    →     5000 [ points = 6000 | nombre = 3 ]      premier bloc (malloc)
                              6000 [   0  |  40  |   0  ]              second bloc (calloc)
```

1. **`malloc(sizeof *c)`** réserve la place d'une `struct courbe`. Le cadre de `courbe_creer` disparaîtra au retour, mais le bloc
   du tas reste. L'adresse 5000 est copiée dans la variable `c` de `main`.
2. **Chaque demande est vérifiée.** Si la seconde échoue, la première a réussi : la fonction rend le bloc 5000 avant de rendre `NULL`.
   Elle réussit entièrement, ou elle ne laisse rien derrière elle.
3. **Le contrat dit qui possède quoi.** Celui qui appelle `courbe_creer` reçoit une courbe et doit la rendre avec `courbe_detruire`.
   Il n'a pas à savoir qu'elle tient en deux blocs.
4. **`courbe_detruire` rend le contenu, puis le contenant.** L'adresse 6000 n'est notée que dans le bloc 5000 : il faut la lire
   tant que ce bloc est à nous.
5. Après l'appel, la variable `c` de `main` contient toujours 5000. Cette adresse ne vaut plus rien : ne plus s'en servir est à
   la charge de `main`.

Une bonne vérification : compte les demandes et les `free` sur **chaque chemin** du programme, y compris ceux où quelque chose échoue.
