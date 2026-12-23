---
title: Ton premier test PHPUnit
level: 1
kind: procedural
minutes: 5
summary: Une classe de test, des méthodes test…, et des assertions organisées en Préparer, Agir, Vérifier.
seeAlso: [pratiques.lire-un-ticket]
---
## La forme

```php
use PHPUnit\Framework\TestCase;

final class PointsTest extends TestCase
{
    public function test_une_victoire_rapporte_3_points(): void
    {
        // Préparer : les données d'entrée
        $scored = 2;
        $conceded = 1;

        // Agir : un seul appel
        $points = Points::forMatch($scored, $conceded);

        // Vérifier
        $this->assertSame(3, $points);
    }
}
```

- La classe étend `TestCase` ; chaque méthode publique qui commence par `test` est un test.
- `assertSame(attendu, obtenu)` : **l'attendu d'abord**. Comparaison stricte (`===`) : `3` n'est pas `'3'`.
- `assertEquals` compare avec `==` : plus permissif, donc moins sûr.

## Un bon test

- Un test vérifie **un** comportement, et son nom le dit en français.
- Il couvre les **cas limites** : égalité, zéro, liste vide.
- Un test qui passerait aussi sur un code bogué ne protège de rien : demande-toi quel bug il attraperait.

## À retenir

- Préparer, Agir, Vérifier.
- `assertSame(attendu, obtenu)`.
- Un critère d'acceptation = au moins un test.
