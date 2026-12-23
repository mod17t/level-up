## Le compteur qui recule

Chaque soir, les boîtiers des véhicules envoient le kilométrage au compteur. Un kilométrage qui **baisse** trahit une
erreur de saisie ou un compteur trafiqué.

- `Odometer::firstDecrease(array $readings): int` reçoit les relevés d'un véhicule, dans l'ordre chronologique.
- Elle renvoie la **position** (à partir de 0) du premier relevé **strictement inférieur** au relevé précédent, ou `-1`
  s'il n'y en a aucun.
- Jusqu'à 200 000 relevés.

```php
Odometer::firstDecrease([1200, 1350, 1350, 1290, 1400]); // 3 : 1290 < 1350
Odometer::firstDecrease([10, 20, 30]);                   // -1
```
