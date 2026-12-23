## La première version cassée

Les caméras d'un modèle perdent le signal depuis une mise à jour du firmware, mais on ne sait pas laquelle. Les
versions sont numérotées de `0` à `$count - 1`. Une fois cassé, le firmware le reste dans toutes les versions
suivantes. Tester une version prend vingt minutes sur le banc d'essai : il faut en tester **le moins possible**.

- `Bisect::firstBroken(int $count, callable $isBroken): int` renvoie le numéro de la **première** version cassée,
  ou `-1` si aucune ne l'est.
- `$isBroken(int $version): bool` teste une version sur le banc.
- Pour 1 000 000 de versions, au plus 21 tests.

```php
Bisect::firstBroken(10, fn (int $v) => $v >= 7); // 7
Bisect::firstBroken(10, fn (int $v) => false);   // -1
```
