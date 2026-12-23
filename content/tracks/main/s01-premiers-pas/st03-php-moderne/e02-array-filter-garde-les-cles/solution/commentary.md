Sans fonction de rappel, `array_filter` retire les valeurs « fausses » : ici les deux `0`. Il reste 3 valeurs.

Surtout, **les clés sont conservées** : il reste les clés `0`, `2` et `4`. La clé `1` n'existe plus, d'où
`absent`.

C'est un piège classique : après un `array_filter`, une boucle `for ($i = 0; $i < count($x); $i++)` lirait des
cases inexistantes. On renumérote avec `array_values($scoring)` quand on veut une liste.
