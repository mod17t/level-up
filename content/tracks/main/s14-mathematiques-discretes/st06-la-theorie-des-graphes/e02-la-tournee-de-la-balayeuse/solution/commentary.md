- **`eulerien`** : la connexité des rues d'abord, puis le nombre de carrefours de degré impair. 0 : cycle ; 2 :
  chemin ; sinon, impossible (le lemme des poignées de main exclut un nombre impair).
- **`circuit`** (Hierholzer itératif) : la pile contient le trajet en cours. Tant que le carrefour du sommet de
  pile a une rue libre, on l'emprunte et on empile l'autre bout. Bloqué, on dépile le carrefour vers la tournée.
  Les cycles découverts en revenant en arrière se greffent ainsi tout seuls à la bonne place ; la tournée sort à
  l'envers.
- Chaque rue a un **numéro** : marquer `utilisee[i]` désactive cette rue des deux côtés, sans toucher à une
  jumelle reliant les mêmes carrefours.
- `prochaine[u]` avance sans jamais reculer : chaque entrée d'adjacence est examinée une fois, O(n + m) en tout.
- Pour un chemin, il faut partir d'un carrefour impair, sinon on resterait bloqué avant la fin.
- La version récursive est plus courte, mais sa profondeur atteint m : elle plante bien avant quarante mille rues.
