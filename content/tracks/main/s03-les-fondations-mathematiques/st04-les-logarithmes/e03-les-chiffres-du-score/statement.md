## Ticket ARE-43 · L'afficheur des scores

L'afficheur du tableau de bord réserve une case par chiffre. Écris la classe `Chiffres` :

- **`decimaux(int $n): int`** : le nombre de chiffres de `$n` écrit en base 10.
- **`bits(int $n): int`** : le nombre de chiffres de `$n` écrit en binaire (base 2).

`0` s'écrit avec un chiffre dans les deux bases. Un nombre négatif lève une `InvalidArgumentException`. Tous les
entiers PHP positifs doivent donner un résultat **exact**, jusqu'au plus grand, `PHP_INT_MAX`.

### Exemple

```php
Chiffres::decimaux(4096);   // 4
Chiffres::bits(5);          // 3 : 5 s'écrit 101 en binaire
Chiffres::decimaux(0);      // 1
```
