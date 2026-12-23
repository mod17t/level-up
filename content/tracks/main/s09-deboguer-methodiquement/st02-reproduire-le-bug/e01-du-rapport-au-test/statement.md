## Exemple commenté : du rapport au test

Le rapport :

> « Les Ours et les Loups ont 4 points chacun. Les Ours ont une meilleure différence de buts (+2 contre -1), mais
> le classement met les Loups devant. »

Le test écrit à partir du rapport :

```php
#[TestDox('À égalité de points, la meilleure différence de buts passe devant')]
public function test_difference_de_buts(): void
{
    $matches = [
        ['Ours', 'Loups', 3, 0],   // Ours +3 points
        ['Loups', 'Lions', 2, 0],  // Loups +3
        ['Ours', 'Lions', 0, 1],   // Lions +3
        ['Loups', 'Ours', 1, 1],   // +1 chacun
    ];
    // Ours : 4 points, +2. Loups : 4 points, -1. Lions : 3 points, -1.
    $this->assertSame(['Ours', 'Loups', 'Lions'], Ranking::of($matches));
}
```

Lancé sur le code actuel, il échoue :

```
Failed asserting that two arrays are identical.
-    0 => 'Ours'
-    1 => 'Loups'
+    0 => 'Loups'
+    1 => 'Ours'
```

Explique la démarche.
