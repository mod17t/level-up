---
title: Du source au binaire
level: 4
kind: conceptual
minutes: 8
summary: Les quatre étapes qui changent des fichiers C en un programme, et le travail de l'éditeur de liens, qui place les morceaux, relie les noms et corrige les adresses.
seeAlso: [systemes.langage-c, systemes.assembleur, systemes.processeur]
---
## Les quatre étapes

| Étape | Elle lit | Elle écrit | Erreur typique |
|---|---|---|---|
| Préprocesseur (`gcc -E`) | un `.c` et ses en-têtes | du C, un seul texte | `mesure.h: No such file or directory` |
| Compilateur (`gcc -S`) | ce texte | de l'assembleur, `.s` | `expected ';'`, `conflicting types` |
| Assembleur (`gcc -c`) | un `.s` | un fichier objet, `.o` | `no such instruction` |
| Éditeur de liens (`gcc *.o`) | tous les `.o` | l'exécutable | `undefined reference`, `multiple definition` |

Les trois premières traitent **un fichier à la fois**. Seul l'éditeur de liens les voit tous, et il ne voit plus que des octets et
des noms : ni types, ni macros, ni lignes de C.

## Le fichier objet

Du code, des données, et deux tables.

- **Symboles** (`nm f.o`) : `T` exporté, `t` local (`static`), `U` attendu d'un autre fichier.
- **Relocations** (`objdump -r f.o`) : « à cette position, écris l'adresse de ce symbole ».

## L'éditeur de liens

1. **Placer** les fichiers l'un après l'autre : chaque symbole reçoit son adresse finale.
2. **Résoudre** : relier chaque nom attendu à sa définition exportée. Aucune, ou deux : erreur.
3. **Corriger** : remplir chaque trou. Adresse directe : symbole + ajout. Adresse relative, fréquente sur x86-64 :
   symbole + ajout − position du trou.

Exemple sur le P8 : module posé à 40, symbole à la position 6, ajout 2. L'octet corrigé vaut 40 + 6 + 2 = 48.

## L'en-tête et sa garde

```c
#ifndef MESURE_H
#define MESURE_H
int mesurer(int puce);
#endif
```

La garde évite qu'**un même** `.c` reçoive deux fois le contenu. Elle ne protège pas d'une fonction **définie** dans l'en-tête et incluse
par deux `.c` : chacun en aurait une copie exportée. Un en-tête annonce, un seul `.c` définit, et ce `.c` inclut son en-tête pour que le
compilateur compare les deux.

## Chercher une erreur

- « undefined reference to `f` » : fichier oublié dans la commande, nom mal écrit, ou `f` déclarée `static`.
- « multiple definition of `f` » : définition dans un en-tête, ou deux fonctions du même nom ; `static` les rend privées.
- Un résultat absurde sans aucun message : un `.o` trop vieux, compilé avec un ancien en-tête.
