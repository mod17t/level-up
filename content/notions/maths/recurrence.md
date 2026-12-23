---
title: La récurrence
level: 3
kind: procedural
minutes: 12
summary: Démontrer une propriété pour tous les entiers (ou toutes les structures) en deux temps, base et hérédité ; récurrence forte et structurelle ; les erreurs classiques ; une preuve par récurrence est un algorithme récursif.
seeAlso: [maths.logique, algo.recursion, algo.preuve]
---
## Le principe

Pour démontrer P(n) pour tout n ≥ n₀ :

1. **Base** : démontrer P(n₀).
2. **Hérédité** : pour un n ≥ n₀ quelconque, **supposer** P(n) (l'hypothèse de récurrence) et en déduire
   P(n + 1).

Comme une file de dominos : le premier tombe, et chacun fait tomber le suivant.

```text
1 + 2 + … + n = n(n + 1) / 2
Base : n = 1, 1 = 1 × 2 / 2.
Hérédité : 1 + … + n + (n + 1) = n(n + 1)/2 + (n + 1) = (n + 1)(n + 2)/2.
```

## La récurrence forte

On suppose P(n₀), …, P(n) **toutes** vraies pour démontrer P(n + 1). Indispensable quand n + 1 se ramène à un
cas plus petit que n. Exemple : tout montant d'au moins 8 se paie avec des recharges de 3 et de 5. Bases : 8, 9
et 10 ; pour n ≥ 11, n − 3 ≥ 8 se paie, on ajoute une recharge de 3. Il faut **trois** bases, car l'hérédité
recule de 3.

## La récurrence structurelle

Sur des arbres, des listes, des expressions : démontrer la propriété pour les cas de base (feuille, liste vide),
puis pour une structure construite à partir de plus petites qui la vérifient. C'est la preuve d'une fonction
récursive.

## Les erreurs classiques

- **Oublier la base**, ou en prendre trop peu (récurrence forte qui recule de k : k bases).
- **Une hérédité qui ne marche pas pour le premier pas.** « Tous les chevaux ont la même couleur » : la preuve
  fusionne deux groupes de n chevaux qui se chevauchent, ce qui est faux pour n + 1 = 2 (les deux groupes d'un
  cheval sont disjoints).
- **Supposer ce qu'on veut démontrer** : l'hypothèse porte sur n, la conclusion sur n + 1.

## Une preuve qui calcule

Une preuve par récurrence **constructive** est un algorithme récursif : la base est le cas de base, l'hérédité
dit comment fabriquer la réponse pour n + 1 à partir de celle pour n. Le pavage d'une grille 2ⁿ × 2ⁿ privée d'une
case par des triominos en L en est l'exemple le plus célèbre.
