---
title: Les portes logiques
level: 4
kind: conceptual
minutes: 9
summary: "La porte NON-ET suffit à construire tous les circuits : une table de vérité se traduit en portes, huit additionneurs d'un bit font une addition, et une boucle avec une horloge garde une valeur."
seeAlso: [maths.logique, algo.bits, systemes.processeur]
---
## La brique : NON-ET

Une porte a des fils d'entrée et un fil de sortie, qui valent 0 ou 1. La sortie du **NON-ET** vaut 0 seulement si les deux entrées
valent 1. Toutes les autres portes s'en déduisent :

| Porte | Vaut 1 quand… | Avec des NON-ET |
|---|---|---|
| NON a | a vaut 0 | `NE(a, a)` |
| a ET b | les deux valent 1 | un NON-ET suivi d'un NON |
| a OU b | au moins une vaut 1 | `NE(NON a, NON b)` |
| OU exclusif | elles sont différentes | par la recette ci-dessous |
| sélecteur(choix, a, b) | la valeur choisie vaut 1 : a si choix = 0, b si choix = 1 | par la recette ci-dessous |

## De la table au circuit

1. Écrire la table de vérité : 2ⁿ lignes pour n entrées.
2. Pour chaque ligne dont la sortie vaut 1, un ET qui reconnaît la ligne (on inverse les entrées qui y valent 0).
3. Un OU qui réunit ces ET.

La recette marche toujours ; le circuit obtenu n'est pas toujours le plus petit. On vérifie en remplissant la table du circuit, fil
après fil.

## Additionner et soustraire

L'**additionneur complet** reçoit trois bits et rend leur total, de 0 à 3, sur deux bits : le bit posé (1 si le total est impair) et la
retenue (1 si le total est au moins 2). Huit additionneurs à la suite, chacun passant sa retenue au suivant, additionnent deux nombres
de 8 bits :

```text
  200 =  1 1 0 0 1 0 0 0
+ 100 =  0 1 1 0 0 1 0 0
      (1) 0 0 1 0 1 1 0 0  = 44, avec une retenue finale qui compte pour 256
```

Sur 8 bits, le résultat est donc gardé **modulo 256**. Pour a − b, on inverse les bits de b (on obtient 255 − b) et on fait entrer une
retenue de 1 : a + 255 − b + 1 = (a − b) + 256. La retenue finale vaut 1 quand a ≥ b.

## Garder une valeur

Un circuit sans boucle oublie tout : sa sortie suit ses entrées. Pour garder un bit, un sélecteur recopie sa propre sortie tant que
la commande d'écriture vaut 0, et prend la nouvelle valeur quand elle vaut 1.

L'**horloge** dit **quand** regarder. Une **bascule** ne change qu'au top d'horloge ; entre deux tops, les portes ont le temps de
finir leur calcul. Le plus long chemin de portes entre deux bascules fixe donc la vitesse maximale de l'horloge. Huit bascules font un
**registre** d'un octet.

## Les pièges

- Un circuit n'a pas de `if` : toutes ses portes calculent en permanence, et un sélecteur laisse passer un seul des résultats.
- Le bit de poids faible porte le numéro 0. Dans un tableau, il est souvent en case 0, donc à gauche : l'inverse de l'écriture.
- Oublier la retenue finale : le résultat reboucle sans rien dire.

## Où elles servent

Dans tout le matériel numérique : l'unité de calcul du processeur, les registres, les mémoires et les caches sont faits de ces briques.
