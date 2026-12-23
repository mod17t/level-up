---
title: Composer et les standards PSR
level: 2
kind: procedural
minutes: 6
summary: Déclarer ses dépendances, figer leurs versions, charger les classes automatiquement, et parler les interfaces communes de l'écosystème.
seeAlso: [php.analyse-statique]
---
## `composer.json` et `composer.lock`

- `composer.json` dit ce que tu **acceptes** : `"monolog/monolog": "^3.5"`.
- `composer.lock` dit ce qui est **installé**, au commit près. Il se committe, toujours, pour une application.
- `composer install` installe exactement le lock (en CI, en production). `composer update` recalcule le lock :
  c'est un changement de code, il passe en revue.
- `require-dev` : ce qui ne sert qu'en développement (PHPUnit, PHPStan). `composer install --no-dev` en production.

## Les contraintes de version (SemVer)

`MAJEUR.MINEUR.CORRECTIF` : une version majeure peut casser la compatibilité, pas les autres.

| Contrainte | Accepte |
|---|---|
| `^3.5` | de 3.5.0 inclus à 4.0.0 exclu |
| `^0.4` | de 0.4.0 à 0.5.0 exclu (avant 1.0, la mineure compte comme une majeure) |
| `~3.5` | de 3.5.0 à 4.0.0 exclu |
| `~3.5.2` | de 3.5.2 à 3.6.0 exclu |
| `3.5.*` | toute version 3.5.x |

## L'autoload PSR-4

```json
"autoload": { "psr-4": { "Flotto\\": "src/" } }
```

La classe `Flotto\Fleet\Vehicle` est cherchée dans `src/Fleet/Vehicle.php` : on retire le préfixe d'espace de
noms, les `\` deviennent des `/`, on ajoute `.php`. Fini les `require` à la main.

## Les PSR

Des standards communs, écrits par le PHP-FIG : **PSR-4** (autoload), **PSR-12** puis PER (style de code),
**PSR-3** (`LoggerInterface`), **PSR-7** et **PSR-15** (requêtes et réponses HTTP, middlewares), **PSR-11**
(conteneur). Coder contre une interface PSR, c'est pouvoir changer de bibliothèque sans réécrire son code.
