## Le pont avec l'étape précédente

La dichotomie te dit **où** chercher : un commit, une ligne de données. Reste à comprendre **pourquoi** le code se
trompe. Relire ne suffit souvent pas : on relit ce qu'on croit avoir écrit. Il faut regarder ce que le programme
fait vraiment.

## Une hypothèse, puis une observation

Déboguer au hasard (« j'ajoute des `var_dump` partout ») noie le signal. La démarche :

1. **Hypothèse** : « la cote de l'équipe à l'extérieur est calculée avec une mauvaise valeur ».
2. **Observation choisie** : afficher les deux cotes avant et après la mise à jour, sur le plus petit exemple qui
   reproduit le bug.
3. **Verdict** : l'hypothèse est confirmée, ou écartée, et on en forme une autre. Chaque observation coupe
   l'espace des causes possibles, comme la dichotomie.

## Les outils

| Outil | Quand |
|---|---|
| **trace** (`error_log`, `var_dump`, `printf`) | une boucle, un enchaînement d'appels : voir l'évolution de l'état tour par tour |
| **débogueur** (Xdebug + l'éditeur) | point d'arrêt, exécution pas à pas, inspection de toutes les variables sans modifier le code |
| **assertion d'invariant** | une propriété qui doit rester vraie : le programme s'arrête au premier tour où elle casse |

Une trace utile est **lisible** : une ligne par tour, les mêmes champs, l'indice du tour.

```php
error_log(sprintf('match %d : %s %.1f -> %.1f | %s %.1f -> %.1f', $i, $home, $ra, $newA, $away, $rb, $newB));
```

## Les invariants

Un invariant est une propriété vraie à chaque étape : la somme des cotes Elo est constante, un solde ne devient
jamais négatif, une liste reste triée. Le vérifier après chaque opération déplace le moment où l'on voit le bug :
au lieu d'un total faux à la fin de la saison, une erreur **au premier match** qui casse la règle.

```php
assert(abs(array_sum($ratings) - $expectedTotal) < 1e-6, "somme des cotes modifiée au match $i");
```

`assert` n'est actif qu'en développement (`zend.assertions = 1`) : en production, il ne coûte rien.

## Après

Les `var_dump` et `error_log` de débogage partent **avant le commit**. Ce qui a servi à trouver le bug devient un
test : l'exemple minimal, et l'invariant s'il exprime une vraie règle.
