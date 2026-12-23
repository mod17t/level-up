---
title: Les bugs classiques
level: 2
kind: conceptual
minutes: 7
summary: Une poignée de familles de bugs reviennent partout ; les reconnaître fait gagner des heures.
seeAlso: [debogage.tracer-l-etat, php.moteur]
---
## Les bornes (off-by-one)

`<=` au lieu de `<`, un intervalle inclus ou exclu, un indice qui commence à 1. Teste toujours le premier, le
dernier, et juste à côté.

## Les nombres à virgule

`0.1 + 0.2 === 0.3` est faux : les flottants sont des approximations binaires. L'argent se compte en **centimes
entiers** (saison 6). Répartir 100 € en trois parts arrondies peut donner 99,99 € ou 100,01 € : il faut décider où
va le centime restant.

## Les comparaisons de PHP

- `==` convertit : `'1e1' == '10'` est vrai (deux chaînes numériques). Utilise `===`.
- `in_array` et `array_search` comparent avec `==` par défaut : passe `true` en troisième argument.
- `sort` sur des chaînes qui ressemblent à des nombres trie numériquement ; `'10' < '9'` est faux, mais
  `'10' < '9a'` est vrai (comparaison de chaînes).

## `null`, `false`, vide

`if (!$x)` confond `0`, `''`, `'0'`, `[]`, `null` et `false`. `empty($x)` aussi. Dis ce que tu testes :
`$x === null`, `$x === []`.

## L'état partagé et l'ordre des mises à jour

Mettre à jour une valeur puis s'en servir pour calculer la suivante alors qu'il fallait l'**ancienne** ; modifier un
tableau en le parcourant ; une référence `&` qui survit à sa boucle (saison 7) ; un objet partagé modifié ailleurs.

## Le temps

Fuseaux horaires, changement d'heure (une journée de 23 h), `modify('saturday')` qui renvoie aujourd'hui si l'on est
samedi, fin de mois (`+1 month` le 31 janvier). Une horloge injectée permet de tester ces dates.

## Les doublons et l'ordre

Une donnée reçue deux fois (un import relancé), un résultat dont l'ordre n'est pas garanti (`SELECT` sans
`ORDER BY`, tri instable à égalité).
