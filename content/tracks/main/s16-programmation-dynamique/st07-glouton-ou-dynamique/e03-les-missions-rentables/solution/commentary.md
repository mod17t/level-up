- Les missions sont triées par heure de fin ; `meilleur[i]` est la meilleure valeur avec les `i` premières.
- Pour la mission `i`, `bisect_right(fins, debut)` compte les missions qui finissent au plus tard à son début :
  ce sont exactement celles qu'on peut garder avec elle. `avant[i]` garde ce nombre pour la remontée.
- `meilleur[i]` prend le meilleur de « sans elle » et « avec elle + meilleur[avant[i]] » : O(n log n) en tout,
  au lieu de O(n²) en comparant chaque mission à toutes les précédentes.
- La remontée saute à `avant[i]` quand la mission est gardée : les missions intermédiaires la chevauchent.
  Les noms sortent par fin décroissante ; retournés, ils sont rangés par fin, donc aussi par début pour des
  missions compatibles.
