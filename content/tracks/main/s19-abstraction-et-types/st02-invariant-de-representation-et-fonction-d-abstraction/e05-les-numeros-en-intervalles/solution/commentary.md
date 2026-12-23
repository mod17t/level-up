- L'état est une `TreeMap` : le début de chaque intervalle, associé à sa fin. L'invariant dit trois choses : intervalles triés
  (la map s'en charge), disjoints, et **jamais collés** : `1-5` et `6-10` sont réunis en `1-10`. À chaque ensemble correspond
  alors une seule map : `equals` et `hashCode` peuvent se contenter de la comparer.
- `ajouter` regarde l'intervalle qui commence au plus tard à `debut`. S'il touche la plage (`fin` au moins égale à `debut - 1`),
  on part de lui. Puis on avale les suivants tant qu'ils commencent au plus tard juste après la fin courante. Une seule entrée est
  écrite, à la fin : l'invariant est rétabli.
- `retirer` traite les intervalles touchés en partant du plus grand. Chacun laisse au plus deux morceaux, avant et après la plage.
- On compare `suivant - 1 <= fin`, et non `suivant <= fin + 1` : `Integer.MAX_VALUE + 1` déborde et devient négatif. Dans
  `retirer`, `fin + 1` n'est calculé que si l'intervalle dépasse `fin` : `fin` n'est alors pas le plus grand `int`.
- Un ajout peut avaler beaucoup d'intervalles, mais chacun n'est avalé qu'une fois, et un appel en crée au plus un de plus : le
  coût total reste O(n log n), comme dans l'analyse amortie de la saison 17.
- Un objet modifiable dont `equals` suit la valeur est une mauvaise clé de `HashMap` si on le modifie ensuite. L'étape suivante
  y revient.
