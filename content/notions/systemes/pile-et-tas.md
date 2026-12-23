---
title: La pile et le tas
level: 4
kind: conceptual
minutes: 8
summary: La pile range les variables locales et se vide toute seule ; le tas se demande avec malloc et se rend avec free, une fois et une seule, par le propriétaire du bloc.
seeAlso: [systemes.pointeurs, systemes.langage-c, algo.analyse-amortie, algo.liste-chainee]
---
## Deux endroits, deux durées de vie

| | Pile | Tas |
|---|---|---|
| Ce qui s'y trouve | paramètres et variables locales | blocs demandés par `malloc`, `calloc`, `realloc` |
| Début | l'appel de la fonction | la demande |
| Fin | le retour de la fonction | l'appel de `free` |
| Taille | petite, fixée par le système | limitée par la mémoire disponible |

Une adresse de variable locale est périmée dès le retour de sa fonction. Si une donnée doit survivre, elle vit sur le tas, ou
chez l'appelant.

## Les quatre fonctions

- `malloc(octets)` : un bloc au contenu quelconque, ou `NULL`.
- `calloc(n, taille)` : n cases mises à zéro ; le débordement de `n * taille` est vérifié.
- `realloc(p, octets)` : le même contenu, dans un bloc d'une autre taille, parfois à une autre adresse. En cas d'échec, elle rend
  `NULL` et l'ancien bloc reste valable.
- `free(p)` : rend le bloc. `free(NULL)` ne fait rien.

## La propriété

Chaque bloc a un propriétaire, chargé de le rendre. Le contrat de la fonction le nomme : « à libérer par l'appelant », « la table garde
sa propre copie ». Une fonction qui fait plusieurs demandes réussit entièrement, ou rend tout ce qu'elle a pris.

## Reconnaître les fautes

| Symptôme | Faute probable |
|---|---|
| La mémoire grossit sans fin | une fuite, souvent sur un `return` précoce ou un cas d'erreur |
| Plantage dans `free` | une double libération, ou un en-tête écrasé |
| Une donnée change toute seule | un usage après libération, ou une adresse de variable locale |
| Faute rare, liée à une taille précise | un octet de trop, souvent le zéro final |

ASan les arrête à l'endroit de la faute. Sans lui, elles se montrent plus tard, et ailleurs.

## Dans l'allocateur

La zone est une suite de blocs précédés d'un **en-tête**, qui note au moins leur taille. Allouer, c'est trouver un bloc libre assez grand et couper
le reste. Rendre, c'est marquer le bloc libre et le fusionner avec ses voisins libres, sinon la mémoire se fragmente. Les adresses
rendues sont des multiples de 16 (l'alignement).

## Les pièges

- `p = realloc(p, n)` : en cas d'échec, l'adresse de l'ancien bloc est perdue.
- Copier une structure copie ses adresses, pas ses blocs : deux propriétaires pour un seul bloc.
- Libérer une liste en lisant `suivant` après `free`.
- Multiplier une taille venue de l'extérieur sans vérifier le débordement.
