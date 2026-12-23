- **État** : on entoure la ligne de deux bornes fictives de valeur 1 ; `gain[i][j]` est le meilleur gain pour
  démonter toutes les bornes **strictement** entre i et j, i et j restant en place.
- **Récurrence** : sur la borne k démontée **en dernier** dans le morceau :
  `gain[i][j] = max sur k de gain[i][k] + gain[k][j] + v[i]·v[k]·v[j]`, avec `gain[i][i + 1] = 0`.
- **Ordre** : par écart `j − i` croissant ; environ n³/6 essais, soit 4,5 millions pour 300 bornes.
- **Reconstruction** : `dernier[i][j]` garde le meilleur k. L'ordre d'un morceau est l'ordre de sa partie
  gauche, puis celui de sa partie droite, puis k ; une pile remplace la récursion, en écrivant l'ordre à
  l'envers puis en le retournant.
- Le glouton « la moins précieuse d'abord » se trompe : sur `[3, 1, 5, 8]`, il retire 1 (3·1·5), puis 3
  (1·3·5), puis 5 (1·5·8), puis 8 : 15 + 15 + 40 + 8 = 78, loin de 167.
