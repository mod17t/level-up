**La question inverse est facile** : pour une autonomie donnée, combien de recharges faut-il ? On roule le plus loin
possible et on recharge seulement quand l'étape suivante ne passe plus : ce choix glouton n'est jamais moins bon
qu'un autre, et il coûte O(n).

**Une réponse monotone** : si une autonomie suffit, toute autonomie plus grande suffit aussi. On peut donc chercher
la plus petite qui suffit par **recherche binaire sur la réponse**, entre la plus longue étape (en dessous, une étape
est impossible) et la somme des étapes (sans aucune recharge). O(n log S), où S est la somme : une cinquantaine de
passages pour 100 000 étapes de 1 000 000 km.

**Pourquoi pas autonomie par autonomie** : essayer 1, 2, 3… km, c'est jusqu'à 100 milliards d'essais sur le grand
test.

**Les bornes** : avec `while ($low < $high)`, `$high = $mid` quand `$mid` suffit et `$low = $mid + 1` sinon, la
boucle s'arrête toujours, sur la plus petite valeur qui suffit.
