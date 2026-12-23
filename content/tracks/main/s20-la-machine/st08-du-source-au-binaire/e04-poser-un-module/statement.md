## Ticket SIL-1884 · Poser un module à son adresse

L'assembleur du P8 traduit chaque module comme s'il commençait à l'adresse 0. Il commence en fait ailleurs, à une adresse
appelée **base**. Il faut donc copier son code au bon endroit, puis corriger chaque octet qui contient une adresse. C'est le
travail des relocations. Écris les deux fonctions de `pose.c`.

### Ce qui est fourni

Le lecteur de l'exercice précédent (`p8o.h`) : `module_symbole(m, i)` rend une struct avec les champs `nom`, `genre`
(`SYMBOLE_LOCAL`, `SYMBOLE_EXPORTE` ou `SYMBOLE_ATTENDU`) et `valeur` ; `module_relocation(m, i)` rend une struct avec les
champs `position` et `symbole`. Un `struct module` contient `code`, `taille_code`, `nb_symboles` et `nb_relocations`.

Les modules reçus ont été ouverts avec succès : leurs positions et leurs numéros sont valides. Deux relocations ne visent
jamais le même octet. Et dans `pose.h` :

```c
#define TAILLE_IMAGE 256

struct adresse {              /* un symbole et son adresse finale */
    char nom[9];
    uint8_t adresse;
};

enum pose { POSE_OK, POSE_TROP_GRAND, POSE_SYMBOLE_ABSENT };
```

### Écrire

1. `size_t relever_exports(const struct module *m, size_t base, struct adresse sorties[])` écrit dans `sorties` les symboles
   **exportés** du module, dans l'ordre de sa table, avec leur adresse finale quand le module est posé à `base`. Elle rend
   leur nombre. L'appelant a prévu assez de place ; n'écris rien après la dernière entrée utile.
2. `enum pose poser_module(const struct module *m, size_t base, const struct adresse connus[], size_t nb, uint8_t image[TAILLE_IMAGE])`
   copie le code du module dans `image` à partir de `base`, puis applique ses relocations.

L'**adresse finale** d'un symbole dépend de son genre :

- local ou exporté : base + sa valeur ;
- attendu : l'adresse du symbole de même nom dans le tableau `connus`, qui a `nb` entrées, toutes de noms différents.

Pour chaque relocation, l'octet corrigé vaut **adresse finale + octet déjà en place**, modulo 256. Cet octet déjà en place
s'appelle l'**ajout** ; il vaut souvent 0. Il sert à viser une case d'un tableau : `LIRE r0, [table + 2]` est traduit avec
l'octet 2, et une relocation vers `table`.

### Quand cela échoue

- Si le module dépasse la fin de la mémoire (il lui faut des adresses au-delà de 255), rends `POSE_TROP_GRAND`. C'est vérifié en
  premier. `base` peut être plus grande que 255.
- Si une relocation vise un symbole attendu absent de `connus`, rends `POSE_SYMBOLE_ABSENT`. Un symbole attendu qu'aucune
  relocation n'utilise n'est pas une erreur.
- Dans les deux cas, `image` est laissée **exactement** comme elle était. En cas de succès, seuls les octets du module changent.

Exemple : un module de 9 octets posé à 40, avec `reserve`, local, à la position 8, et `envoyer`, attendu, connu à l'adresse 100.

```text
code du fichier      24 00  51 00  C0 00  00 00  15     relocations : 1 → reserve, 5 → envoyer
image, dès 40        24 30  51 00  C0 64  00 00  15     40 + 8 = 48 = 0x30, et 100 = 0x64
```
