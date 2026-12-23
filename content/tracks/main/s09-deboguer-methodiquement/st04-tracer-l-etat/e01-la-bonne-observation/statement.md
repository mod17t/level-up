## Exemple commenté : la bonne observation

La somme des cotes Elo dérive au fil de la saison. Hypothèse : « la mise à jour de l'équipe à l'extérieur utilise
une mauvaise cote ». Observation choisie : deux équipes à 1500, un seul match gagné par l'équipe à domicile, et
une trace dans `play()` :

```php
error_log(sprintf('avant : %s %.2f, %s %.2f', $home, $this->ratings[$home], $away, $this->ratings[$away]));
// … mise à jour …
error_log(sprintf('après : %s %.2f, %s %.2f, somme %.2f', $home, $this->ratings[$home], $away,
    $this->ratings[$away], array_sum($this->ratings)));
```

```
avant : Ours 1500.00, Loups 1500.00
après : Ours 1516.00, Loups 1484.73, somme 3000.73
```

Les Loups auraient dû perdre 16 points, comme les Ours en ont gagné 16. Une trace de plus, sur le calcul de
l'espérance des Loups, affiche `rA = 1516.00` : la cote des Ours **déjà mise à jour**. Puis on ajoute après chaque
match :

```php
assert(abs(array_sum($this->ratings) - 1500 * count($this->ratings)) < 1e-6);
```

Explique la démarche.
