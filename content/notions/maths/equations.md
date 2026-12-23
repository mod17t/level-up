---
title: Équations et inégalités
level: 1
kind: procedural
minutes: 12
summary: Résoudre une équation du premier degré en gardant la balance équilibrée, résoudre une inégalité (et retourner le sens quand on multiplie par un négatif), trouver un seuil entier et vérifier une solution.
seeAlso: [maths.fractions-pourcentages, maths.fonctions]
---
## Une équation est une balance

`3x + 5 = 20` : on cherche la valeur de x qui rend les deux côtés égaux. La règle unique : **faire la même
opération des deux côtés**, pour garder la balance équilibrée.

```text
3x + 5 = 20
3x     = 15     (on retire 5 des deux côtés)
 x     = 5      (on divise les deux côtés par 3)
```

**Vérifier** est toujours possible : 3 × 5 + 5 = 20. Une solution qui ne se vérifie pas est fausse.

## Mettre un problème en équation

1. Nommer l'inconnue : « n, le nombre de joueurs ».
2. Traduire chaque phrase : « chaque joueur paie 12 € » donne `12n` ; « la salle coûte 300 € » donne `300`.
3. Écrire l'égalité, résoudre, vérifier, puis **relire la question** : faut-il un entier ? arrondir dans quel
   sens ?

## Les inégalités

`2x + 1 > 9` se résout comme une équation : `2x > 8`, puis `x > 4`. Une seule différence : **multiplier ou
diviser par un nombre négatif retourne le sens**. `−2x < 6` donne `x > −3` (vérifie avec x = 0 : 0 < 6, vrai).

## Le seuil entier

Beaucoup de questions demandent le plus petit **entier** qui vérifie une inégalité. Recettes `15n`, dépenses
`400 + 7n` : on est rentable quand `15n ≥ 400 + 7n`, soit `8n ≥ 400`, soit `n ≥ 50`. Si la division ne tombe pas
juste (`8n ≥ 410` donne `n ≥ 51,25`), on prend l'entier **au-dessus** : 52.

Deux cas à ne jamais oublier :

- si le coefficient de n est nul ou négatif, le seuil n'existe peut-être pas (chaque joueur coûte plus qu'il ne
  rapporte) ;
- si l'inégalité est déjà vraie pour n = 0, la réponse est 0.

## Le piège des arrondis

`n ≥ 410 / 8` calculé en nombres à virgule, puis arrondi vers le haut, marche presque toujours. Avec des entiers,
`intdiv(a + b − 1, b)` donne l'arrondi vers le haut de `a / b` sans aucune approximation (a ≥ 0, b > 0).
