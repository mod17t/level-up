## L'autonomie minimale

FlottO veut acheter un utilitaire électrique pour une tournée de livraison. La tournée est une suite d'étapes, à
faire **dans l'ordre** ; le véhicule part chargé, et il peut se recharger complètement **entre deux étapes**, au plus
`$charges` fois sur toute la tournée. Plus l'autonomie est grande, plus le véhicule est cher : FlottO cherche
l'autonomie la plus petite qui suffit.

- `Autonomy::minimum(array $legs, int $charges): int` reçoit les distances des étapes en kilomètres (des entiers
  strictement positifs, au moins une étape) et le nombre maximal de recharges (positif ou nul).
- Une étape ne se coupe pas : on ne recharge qu'entre deux étapes.
- Elle renvoie l'autonomie minimale, en kilomètres entiers.
- Jusqu'à 100 000 étapes, de 1 à 1 000 000 km chacune.

```php
Autonomy::minimum([40, 10, 30, 20, 50], 2); // 50 : [40, 10] puis [30, 20] puis [50]
Autonomy::minimum([40, 10, 30], 0);         // 80 : aucune recharge, tout d'une traite
```
