---
title: Deux pointeurs
level: 2
kind: procedural
minutes: 4
summary: Parcourir deux suites triées en même temps, en avançant à chaque pas celle qui a le plus petit élément.
seeAlso: [algo.sorting, algo.complexite]
---
## Un exemple : fusionner deux listes triées

Deux enregistreurs d'une caméra produisent chacun leurs événements, déjà triés par heure. On veut un seul flux
trié. Trier la concaténation coûte O(n log n) ; on peut faire mieux en profitant de ce que chaque liste est déjà
triée.

```php
$i = $j = 0;
$out = [];
while ($i < count($a) && $j < count($b)) {
    if ($a[$i] <= $b[$j]) { $out[] = $a[$i++]; }   // le plus petit des deux en tête
    else                   { $out[] = $b[$j++]; }
}
while ($i < count($a)) { $out[] = $a[$i++]; }      // ce qui reste d'un côté
while ($j < count($b)) { $out[] = $b[$j++]; }
```

Chaque tour place **un** élément et n'avance qu'**un** pointeur : au total `count($a) + count($b)` tours, O(n).

## Quand l'utiliser

- Deux suites **triées** à comparer ou à fusionner.
- Une seule suite triée, avec un pointeur à chaque bout (paire de somme donnée, palindrome…).

## Les pièges

- Oublier de vider le reste de l'une des listes à la fin.
- `<` au lieu de `<=` : à égalité, l'ordre d'origine (stabilité) peut changer.
- Supposer la liste triée sans le vérifier : la fusion de listes non triées donne un résultat faux, sans erreur.
