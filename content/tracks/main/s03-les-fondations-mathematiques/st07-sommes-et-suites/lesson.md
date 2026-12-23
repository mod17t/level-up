## Un problème pour commencer

Dans un championnat, chacune des 20 équipes rencontre **une fois** chacune des autres. Combien de matchs faut-il
organiser ? Cherche avant de lire la suite, même si tu ne trouves pas : on retient mieux une réponse qu'on a
cherchée.

## Les suites

Une **suite** est une liste de nombres numérotés : u₁, u₂, u₃… Deux familles reviennent sans cesse.

- **Arithmétique** : on **ajoute** toujours le même nombre, la **raison** r. Une prime qui monte de 3 € à chaque
  victoire : 5, 8, 11, 14… Le terme numéro n vaut `u₁ + (n − 1) × r` : pour aller du 1ᵉʳ au nᵉ terme, on ajoute
  r exactement n − 1 fois. Le 10ᵉ terme ici : 5 + 9 × 3 = 32.
- **Géométrique** : on **multiplie** toujours par le même nombre q. Une audience qui double : 3, 6, 12, 24… Le
  terme numéro n vaut `u₁ × qⁿ⁻¹` : c'est le doublement de l'étape 3.

Le « n − 1 » est un piège classique : entre le 1ᵉʳ et le 10ᵉ terme, il y a 9 pas, pas 10. Comme entre les
poteaux d'une clôture.

## La notation Σ

La lettre grecque **Σ** (sigma) veut dire « somme ». On la lit comme une boucle :

```text
  n
  Σ  i    =  1 + 2 + 3 + … + n
 i=1
```

« Pour i allant de 1 à n, additionne i. » En PHP :

```php
$total = 0;
for ($i = 1; $i <= $n; $i++) {
    $total += $i;
}
```

En dessous de Σ, la variable et son point de départ ; au-dessus, le point d'arrivée ; à droite, ce qu'on
additionne à chaque tour.

## La somme 1 + 2 + … + n

Écris la somme deux fois, la seconde à l'envers sous la première :

```text
  1   +   2   +   3   + … +   n
  n   + (n−1) + (n−2) + … +   1
```

Chaque colonne vaut n + 1, et il y a n colonnes. Le **double** de la somme vaut donc n × (n + 1), et :

```text
1 + 2 + … + n  =  n(n + 1) / 2
```

Pour n = 100 : 100 × 101 / 2 = 5 050, sans aucune boucle. Ce n'est pas une formule à apprendre par cœur : c'est
un raisonnement à savoir refaire.

Plus généralement, une somme arithmétique vaut **nombre de termes × (premier + dernier) / 2** : on apparie le
premier avec le dernier, le deuxième avec l'avant-dernier, et chaque paire a la même somme.

## Compter les paires

Revenons au championnat. Chacune des 20 équipes joue contre les 19 autres : 20 × 19 = 380. Mais un match oppose
**deux** équipes, il a donc été compté deux fois, une fois pour chacune. Il y a 380 / 2 = **190** matchs.

En général, parmi n objets, il y a `n(n − 1) / 2` paires. C'est aussi 0 + 1 + 2 + … + (n − 1) : la 2ᵉ équipe
rencontre la 1ʳᵉ, la 3ᵉ rencontre les deux précédentes, et ainsi de suite.

## La somme des puissances de 2

```text
1 + 2 + 4 + 8 + … + 2ᵏ⁻¹  =  2ᵏ − 1
```

Vérifie : 1 + 2 + 4 + 8 = 15 = 16 − 1. Chaque puissance de 2 dépasse d'une unité la somme de toutes les
précédentes. Un tournoi à élimination en donne une illustration : avec 2ᵏ équipes, il y a 2ᵏ⁻¹ matchs au premier
tour, puis 2ᵏ⁻², …, jusqu'à 1 en finale. En tout 2ᵏ − 1 matchs : chaque match élimine **une** équipe, et il faut
en éliminer toutes sauf une.

## Compter les tours d'une boucle

```php
for ($i = 0; $i < $n; $i++) {
    for ($j = 0; $j < $i; $j++) {
        // un tour
    }
}
```

La boucle intérieure fait 0 tour quand i = 0, puis 1, puis 2… et n − 1 au dernier passage. En tout
0 + 1 + … + (n − 1) = n(n − 1)/2 tours, environ n²/2. Même en ne parcourant « que la moitié », deux boucles
imbriquées restent dans la famille des n² : pour n = 100 000, cela fait 5 milliards de tours.

Une boucle qui **double** son compteur (`$k *= 2`), à l'inverse, ne fait qu'environ log₂ n tours : c'est le
logarithme de l'étape 4.
