## Exemple commenté : le premier programme en C

Le P8 envoie ses températures sur un octet. Avant d'écrire les vrais outils, l'équipe commence par un petit programme,
dans le fichier `releves.c`. Lis-le ligne à ligne.

```c
#include <stdio.h>                                          //  1
#include <stdint.h>                                         //  2

int32_t moyenne(int32_t somme, int32_t nombre) {            //  3
    if (nombre == 0) {                                      //  4
        return 0;
    }
    return somme / nombre;                                  //  5
}

int main(void) {                                            //  6
    int32_t somme = 0;                                      //  7
    for (int32_t heure = 0; heure < 4; heure++) {           //  8
        somme += 41 + 3 * heure;
    }
    printf("moyenne : %d degres\n", moyenne(somme, 4));     //  9

    uint8_t octet = 0xFF;                                   // 10
    printf("capteur : %u ou %d\n", octet, (int8_t) octet);  // 11
    return 0;                                               // 12
}
```

```shell
gcc -std=gnu17 -Wall -Wextra releves.c -o releves
./releves
```

Le programme affiche :

```text
moyenne : 45 degres
capteur : 255 ou -1
```

1. et 2. Deux en-têtes du système : le premier pour `printf`, le second pour les types comme `int32_t` et `uint8_t`.
3. Une fonction qui reçoit deux entiers signés de 32 bits et en rend un. Il n'y a pas de classe autour, donc ni `public`
   ni `static` : on l'appelle par son nom.
4. Diviser un entier par zéro est un comportement indéfini. Le C ne lève pas d'exception : on teste **avant**.
5. Une division entre deux entiers.
6. L'exécution commence ici.
7. En C, une variable locale oubliée contient n'importe quoi : on lui donne une valeur dès sa déclaration.
8. La même boucle qu'en Java, et le même `+=`. Les quatre relevés sont 41, 44, 47 et 50 : leur somme vaut 182.
9. `%d` est remplacé par ce que rend `moyenne(182, 4)`.
10. `0x` annonce de l'hexadécimal. `F` vaut 15, donc quatre bits à 1 : `0xFF` est l'octet `1111 1111`.
11. Deux `%`, donc deux arguments, dans l'ordre. `%u` affiche un entier non signé, `%d` un signé. `(int8_t) octet` relit
    l'octet comme un nombre signé.
12. 0 dit au système « tout s'est bien passé ».
