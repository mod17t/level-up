- `Reglage` est un « et » : 2 × 2 × 4 = 16. `Panne` est un « ou » : 1 + 2 + 4 = 7. Un cas sans composant compte pour
  une valeur, pas pour zéro.
- L'état absurde fixe les deux booléens à vrai, mais laisse libre la catégorie : 1 × 1 × 4 = 4 valeurs.
- Avec un enum à trois modes, il reste 3 × 4 = 12 valeurs, toutes utiles : exactement 16 − 4. Le constructeur qui lève
  une exception refuse l'état absurde à l'exécution : c'est mieux que rien, mais on peut encore l'écrire. L'interface à
  deux cas perd le mode normal.
- Une branche avec `when` ne couvre que les valeurs qui vérifient sa condition. Le compilateur ne cherche pas à prouver
  le reste : il demande une branche `Surchauffe` sans condition.
- `Non(Constante(false))` n'est pas une double négation ; le motif suivant convient par sa forme, mais sa condition
  `when valeur` est fausse ; la troisième branche prend toutes les négations restantes.
- L'hypothèse porte sur les **parties**, plus petites. Supposer la propriété pour `Et(g, d)` serait supposer ce qu'on
  veut démontrer, et les feuilles seules ne disent rien des nœuds.
