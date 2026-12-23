---
title: Les bases du C
level: 4
kind: conceptual
minutes: 8
summary: "Un langage proche de la machine : des fonctions, des en-têtes qui les annoncent, des types de taille connue, gcc qui traduit en binaire, et aucune vérification pendant l'exécution si on ne la demande pas."
seeAlso: [systemes.entiers-machine, systemes.pointeurs, outillage.compilation, java.bases]
---
## La forme d'un programme

```c
#include <stdint.h>
#include <stdio.h>

uint32_t factorielle(uint32_t n) {
    uint32_t produit = 1;
    for (uint32_t i = 2; i <= n; i++) {
        produit *= i;
    }
    return produit;
}

int main(void) {
    printf("%u\n", factorielle(5));   // 120
    return 0;
}
```

Pas de classe : des fonctions, et l'exécution commence par `main`. `return 0` dit que tout s'est bien passé.

## Compiler

```shell
gcc -std=gnu17 -Wall -Wextra -g factorielle.c -o factorielle
./factorielle
```

- `-Wall -Wextra` : les avertissements. Une erreur arrête tout ; un avertissement montre du C permis mais suspect. Vise
  zéro.
- `-g` : garde les numéros de ligne pour les outils de mise au point.
- `-fsanitize=address,undefined` : ajoute des contrôles pendant l'exécution, au prix de la vitesse. **ASan** surveille les
  accès à la mémoire, **UBSan** les calculs indéfinis.

## Déclarer, définir

Un en-tête `.h` contient les **déclarations** ; un `.c` contient les **définitions**.

```c
#ifndef CALCULS_H
#define CALCULS_H

#include <stdint.h>

uint32_t factorielle(uint32_t n);

#endif
```

La **garde d'inclusion** (`#ifndef`, `#define`, `#endif`) évite de lire deux fois le même en-tête. Chaque `.c` inclut son
propre en-tête : gcc vérifie ainsi que les deux se correspondent.

## Ce qui change par rapport à Java

| Java | C |
|---|---|
| variable locale non initialisée : refusée | elle contient n'importe quoi ; gcc avertit souvent |
| `if` exige un `boolean` | tout nombre non nul est vrai ; `if (n = 0)` compile |
| `int` fait toujours 32 bits | au moins 16 ; 32 avec gcc sur x86-64 ; `int32_t` est sûr |
| division entière par zéro : exception | comportement indéfini, le plus souvent un arrêt brutal |
| tableau qui connaît sa taille | la taille se passe à part, dans un `size_t` |

## printf

`%d` entier signé, `%u` non signé, `%ld` et `%lu` pour 64 bits, `%zu` pour un `size_t`, `%X` hexadécimal (`%08X` : 8
chiffres), `%f` et `%g` pour les flottants, `%s` pour une chaîne, `%%` pour le signe pourcent. Un spécificateur qui ne
correspond pas au type est une faute ; `-Wall` la signale.

## Le comportement indéfini

Certaines fautes n'ont **aucun** résultat promis : dépasser un entier signé, diviser par zéro, lire une variable non
initialisée ou hors d'un tableau. Le compilateur suppose qu'elles n'arrivent pas. Le programme peut sembler marcher, puis
changer d'avis avec une autre option de compilation. « Chez moi, ça marche » n'est donc pas une preuve : on teste avec
ASan et UBSan.
