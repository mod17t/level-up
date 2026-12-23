---
title: Le dénombrement
level: 3
kind: procedural
minutes: 15
summary: Compter sans énumérer, règles de la somme et du produit, permutations, arrangements, combinaisons, le triangle de Pascal, les combinaisons avec répétition, l'inclusion-exclusion et le principe des tiroirs.
seeAlso: [maths.ensembles, maths.probabilites-discretes, algo.complexite]
---
## Deux règles de base

- **Somme** : des choix **exclusifs** s'additionnent (un code à 4 chiffres **ou** à 5 chiffres).
- **Produit** : des choix **successifs** se multiplient (2 lettres puis 3 chiffres : 26² × 10³).

## Ordonner, choisir

`n!` (« factorielle n ») vaut `1 × 2 × … × n` : `5! = 120`, et `0! = 1` par convention.

| On compte… | Formule | Avec n = 5, k = 2 |
|---|---|---|
| les ordres de n objets (permutations) | n! | 120 |
| les suites de k objets distincts parmi n (l'ordre compte) | n! / (n − k)! | 20 |
| les sous-ensembles de k objets parmi n (l'ordre ne compte pas) | C(n, k) = n! / (k! (n − k)!) | 10 |
| les suites de k objets parmi n, répétition permise | nᵏ | 25 |
| les choix de k objets parmi n types, répétition permise | C(n + k − 1, k) | 15 |

La dernière ligne se démontre avec **les étoiles et les barres** : k étoiles et n − 1 barres, dont on choisit les
positions.

## Le triangle de Pascal

`C(n, k) = C(n − 1, k − 1) + C(n − 1, k)` : le sous-ensemble contient le dernier objet ou non. Il donne tous les
coefficients en additions seules, sans fraction ni dépassement. Pour un seul coefficient, le produit
`C(n, k) = n(n − 1)…(n − k + 1) / k!`, calculé en divisant au fur et à mesure, reste entier à chaque étape.

## L'inclusion-exclusion

Pour compter les éléments qui ont **au moins une** propriété : ajouter les tailles, retirer les intersections
deux à deux, rajouter celles trois à trois…

```text
|A ∪ B ∪ C| = |A| + |B| + |C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|
```

On l'utilise souvent à l'envers : compter les objets qui n'ont **aucun** défaut, ou qui ont **toutes** les
qualités (surjections : chaque case atteinte au moins une fois).

## Le principe des tiroirs

Ranger n + 1 objets dans n tiroirs met deux objets dans le même tiroir. Plus généralement, un tiroir en contient
au moins ⌈objets / tiroirs⌉. Il prouve l'existence de collisions de hachage, de deux sommes préfixes de même
reste, sans dire lesquelles.

## Compter vite et juste en Python

Les entiers Python n'ont pas de limite, mais un nombre de 30 000 chiffres coûte cher à manipuler : on calcule
souvent **modulo un nombre premier** (1 000 000 007), avec les factorielles précalculées et les inverses
modulaires de l'étape suivante.
