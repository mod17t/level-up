- Pile monotone, file à deux piles, fonction préfixe : un `while` imbriqué reste linéaire, puisque chaque élément
  entre et sort au plus une fois sur toute l'exécution.
- Arbre de segments dès que mises à jour et requêtes de plage se mélangent ; sommes préfixes si les données ne
  changent plus.
- Moins de `n - 1` liaisons acceptées par Kruskal : plan non connexe.
- Une zone puits du graphe condensé piège les robots ; `max(sources, puits)` passages la désenclavent.
- Masques de bits : l'ensemble de ce qui est déjà fait devient un indice de table.
- Filtre de Bloom : « absent » est certain, « peut-être » se vérifie.
- Saisons précédentes : tabuler quand la pile est trop petite, parcours en largeur pour le moins de rues, pas
  de fonction sur une colonne indexée dans un `WHERE`, et copy-on-write en PHP.
