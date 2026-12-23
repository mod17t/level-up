## Exemple commenté : extraire une méthode

Martin Fowler définit le **refactoring** comme une modification de la structure du code **qui ne change pas son
comportement** (*Refactoring*, 2ᵉ édition, 2018). Le plus courant : extraire une méthode.

```php
// Avant : un commentaire annonce un bloc
// total des pleins
$fuel = 0.0;
foreach ($fills as $f) { $fuel += $f['liters'] * $f['price']; }

// Après : le nom de la méthode remplace le commentaire
$fuel = self::fuelCost($fills);
```

La méthode : créer la nouvelle fonction, y **copier** le bloc, remplacer le bloc par l'appel, relancer les tests.
Un pas, un test, et on recommence.
