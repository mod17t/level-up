## Les lots de colis

Un robot doit emporter des colis dont le poids total vaut **exactement** sa charge. Plusieurs colis peuvent
avoir le même poids.

- `lots(poids, charge)` reçoit la liste des poids des colis (entiers strictement positifs, 30 colis au plus) et
  la charge (un entier positif).
- Elle renvoie **tous les lots différents** : chaque colis sert au plus une fois, et deux lots qui ont les mêmes
  poids (comptés avec leurs répétitions) ne comptent qu'une fois.
- Chaque lot est une liste de poids **triée** ; la liste des lots est triée elle aussi.
- La liste reçue ne doit pas être modifiée.

```python
lots([10, 1, 2, 7, 6, 1, 5], 8)   # [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]
lots([3, 3], 4)                   # []
```
