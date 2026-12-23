---
title: Le typage strict et l'analyse statique (PHPStan)
level: 2
kind: procedural
minutes: 6
summary: Déclarer des types précis, y compris ceux que PHP ne sait pas exprimer, et laisser PHPStan trouver les bugs avant l'exécution.
seeAlso: [php.syntaxe-moderne]
---
## Deux vérifications différentes

- **PHP vérifie à l'exécution** : avec `declare(strict_types=1);`, passer `'12'` à un paramètre `int` lève une
  `TypeError`, mais seulement quand cette ligne s'exécute.
- **PHPStan vérifie avant l'exécution** : il lit le code sans le lancer et signale ce qui **pourrait** casser, y
  compris dans des branches que tes tests ne parcourent jamais.

## Les types que PHP ne sait pas dire

PHP connaît `array`, mais pas « une liste de véhicules ». Les commentaires PHPDoc le disent à PHPStan :

```php
/** @param list<Vehicle> $vehicles  liste indexée 0, 1, 2… */
/** @return array<string, int>       clés texte, valeurs entières */
/** @param non-empty-string $plate */
```

## Les erreurs les plus fréquentes

| Message de PHPStan | Ce qu'il veut dire |
|---|---|
| `Cannot access property $name on Driver\|null.` | la valeur peut être `null` : traite ce cas d'abord |
| `Method f() should return int but returns int\|false.` | une fonction native peut renvoyer `false` (`strpos`, `array_search`…) |
| `Offset 'km' might not exist on array{…}.` | la clé n'est pas garantie |
| `Parameter #1 $x of function f expects int, string given.` | type incompatible à l'appel |

## Les niveaux

PHPStan se règle de 0 (très tolérant) à 10 (très strict). Une équipe exigeante vise un niveau élevé sur le code
neuf, et une **baseline** (la liste des erreurs déjà présentes) sur le legacy, pour que le nombre d'erreurs ne puisse
que baisser.
