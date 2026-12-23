## Ticket FLO-642 · Les contraintes de version

L'outil d'audit des dépendances doit dire si une version satisfait une contrainte de `composer.json`. Écris la
classe `VersionConstraint` avec une méthode statique :

```php
VersionConstraint::satisfies(string $constraint, string $version): bool
```

Une **version** s'écrit `X.Y.Z` (trois entiers). Les **contraintes** à gérer sont celles du cours :

| Forme | Exemple | Versions acceptées |
|---|---|---|
| exacte | `1.4.2` | exactement 1.4.2 |
| `^` | `^1.4`, `^1.4.2`, `^2` | du point indiqué jusqu'à la prochaine version majeure exclue ; avant 1.0, jusqu'à la prochaine mineure exclue (`^0.4` : avant 0.5.0) ; et `^0.0.3` : avant 0.0.4 ; si toutes les parties écrites valent 0, la borne haute se place au rang d'après le dernier nombre écrit (`^0` s'arrête avant 1.0.0, `^0.0` avant 0.1.0) |
| `~` | `~1.4`, `~1.4.2` | `~1.4` : de 1.4.0 à 2.0.0 exclu ; `~1.4.2` : de 1.4.2 à 1.5.0 exclu ; `~2` : de 2.0.0 à 3.0.0 exclu |
| `.*` | `1.4.*` | toute version 1.4.x |

Dans une contrainte, les parties absentes valent 0 (`^2` part de 2.0.0). Une version ou une contrainte mal écrite
(`1.4`, `v1.4.2`, `^`, `>=1.0`, `1.4.x`…) lève une `InvalidArgumentException`.
