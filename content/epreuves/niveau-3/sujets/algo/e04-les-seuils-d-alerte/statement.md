## Les seuils d'alerte

Avant de régler le seuil d'alerte d'un capteur, l'installateur essaie plusieurs valeurs sur les relevés de la veille.
Pour chaque seuil essayé, l'écran affiche **combien** de relevés auraient déclenché l'alerte (ceux **supérieurs ou
égaux** au seuil) et la **somme** de ces relevés.

- `Thresholds::preview(array $readings, array $thresholds): array` reçoit les relevés de la veille (des entiers,
  éventuellement négatifs, dans le désordre) et les seuils à essayer (des entiers, dans le désordre).
- Elle renvoie, pour chaque seuil, **dans l'ordre des seuils**, un couple `[nombre, somme]`.
- Jusqu'à 100 000 relevés et 100 000 seuils.

```php
Thresholds::preview([30, 10, 20, 40], [25, 50, 10]);  // [[2, 70], [0, 0], [4, 100]]
```
