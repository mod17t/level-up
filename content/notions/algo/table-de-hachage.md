---
title: Comment marche une table de hachage
level: 2
kind: conceptual
minutes: 6
summary: Une fonction de hachage, des cases, des collisions chaînées et un redimensionnement ; ce qui se cache sous chaque tableau PHP.
seeAlso: [algo.hashing, algo.liste-chainee]
---
## Le principe

Une table de hachage range chaque clé dans une **case** choisie par calcul : `index = hash(clé) % nombreDeCases`.
Pour retrouver la clé, on refait le même calcul : on va directement à la bonne case, sans parcourir les autres.

## La fonction de hachage

Elle transforme une clé en un entier, toujours le même pour la même clé, et **bien réparti** : des clés proches
(`cam-001`, `cam-002`) doivent tomber dans des cases éloignées. FNV-1a, par exemple, mélange chaque octet :

```php
$h = 2166136261;
foreach (str_split($key) as $byte) {
    $h ^= ord($byte);
    $h = ($h * 16777619) & 0xFFFFFFFF;
}
```

## Les collisions

Deux clés différentes peuvent tomber dans la même case. Le **chaînage** range dans chaque case une petite liste de
paires clé-valeur ; on la parcourt en comparant les clés. Tant que les listes restent courtes, tout reste en O(1).

## Le facteur de charge et le redimensionnement

Le **facteur de charge** est `nombre de clés / nombre de cases`. Quand il dépasse un seuil (souvent 0,75), les listes
s'allongent : on **double** le nombre de cases et on range de nouveau chaque clé, car `hash % n` change avec `n`.
Ce redimensionnement coûte O(n), mais il arrive de plus en plus rarement : **O(1) amorti** par insertion.

## Et PHP ?

Chaque tableau PHP est une table de hachage de ce type, qui garde en plus l'ordre d'insertion. C'est pourquoi
`isset($a[$k])` est en O(1). Et c'est aussi pourquoi un attaquant qui envoie des milliers de clés choisies pour
entrer en collision peut ralentir un serveur : PHP limite d'ailleurs le nombre de variables d'une requête
(`max_input_vars`).
