---
title: Les caches du processeur
level: 4
kind: conceptual
minutes: 9
summary: "Une petite mémoire rapide copie les lignes récemment lues : l'ordre des accès décide du nombre de défauts. Découper une adresse, compter les défauts d'une boucle, l'échanger ou la traiter par blocs."
seeAlso: [systemes.pointeurs, systemes.processeur, algo.complexite]
---
## Le problème

Une lecture en mémoire centrale coûte des centaines de cycles, un calcul dans un registre en coûte un. Entre les deux, le processeur
garde des **caches** : L1 (environ 5 cycles, quelques dizaines de Kio), L2 (environ 15), L3 (environ 50). Ces ordres de grandeur
changent d'une machine à l'autre. Un cache ne change jamais un résultat, seulement le temps.

Le cache copie des **lignes** entières, souvent de 64 octets. Donnée déjà là : une **touche**. Sinon : un **défaut**, et la ligne est
chargée.

## La localité

- **Temporelle** : relire bientôt la même donnée.
- **Spatiale** : lire bientôt sa voisine, déjà chargée avec elle.

Lire n octets voisins coûte au moins n / 64 défauts, arrondi au-dessus.

## Découper une adresse

```text
bloc     = adresse / taille d'une ligne         décalage  = le reste
ensemble = bloc % nombre d'ensembles            étiquette = bloc / nombre d'ensembles
```

Avec 4 ensembles et des lignes de 16 octets, l'adresse 72 donne : bloc 4, décalage 8, ensemble 0, étiquette 1. C'est une touche si
l'ensemble 0 contient une ligne **valide** d'étiquette 1.

| Organisation | Places par ensemble | Qui chasser |
|---|---|---|
| correspondance directe | 1 | pas de choix |
| associatif à N voies | N | LRU : la ligne au dernier accès le plus ancien |
| pleinement associatif | toutes (un seul ensemble) | LRU |

## Trois sortes de défauts

- **Obligatoire** : première lecture du bloc.
- **De capacité** : trop de lignes utilisées pour la taille du cache.
- **De conflit** : trop de blocs dans le même ensemble, alors qu'il reste de la place ailleurs.

## Rendre une boucle plus douce

1. **Suivre le rangement.** Une matrice est rangée ligne par ligne, `t[i * n + j]` : la boucle sur `j` va à l'intérieur. Avec des lignes
   de 64 octets et des `int`, on passe d'un défaut par case à un pour 16.
2. **Traiter par blocs.** Quand deux grands tableaux sont relus l'un par rapport à l'autre, on finit un petit morceau qui tient dans le
   cache avant de passer au suivant.
3. **Regrouper ce qui sert ensemble.** Un tableau par champ si la boucle n'utilise qu'un champ, un tableau de structures si elle les
   utilise tous.

Avant d'échanger deux boucles, vérifie que le résultat ne dépend pas de l'ordre.

## Les pièges

- Lire une case sur 16 ne divise pas les défauts : chaque ligne est encore chargée.
- Une liste chaînée peut coûter un défaut par maillon ; un tableau en coûte un par ligne.
- Un pas égal à une grande puissance de deux envoie tous les accès dans les mêmes ensembles.
- La complexité ne dit rien des caches : les deux parcours d'une matrice sont en O(n²).
- Une écriture passe aussi par le cache : elle peut coûter un défaut.

## Ce qu'un vrai processeur ajoute

Il devine les lectures régulières et charge des lignes d'avance, et il continue à travailler pendant un défaut. Compter les défauts dit
où regarder ; seule une mesure sur la vraie machine donne le temps.
