- `$v->driver?->name` donne `null` quand le conducteur est absent, et `??` le remplace par `personne`.
- Avec `?:`, `0` est **faux** : `0` km devient `neuf`. C'est souvent un bug quand 0 est une vraie valeur.
- `??` ne remplace que `null` : `0` est affiché tel quel.
- `array_search` renvoie `false` ; converti en entier, il vaut `0`, et on lit le **premier** véhicule. PHPStan
  signale ce `int|false` avant que le rapport ne mélange deux véhicules.
