- Démarrage : la construction `range(n - 1, 1, -1)` oubliait la case 1. Plus petit cas, une fois la borne `d`
  comprise : deux bornes, la requête sur toute la rangée lit la racine et renvoie `inf`.
- Niveau qui remonte : la remontée faisait `min(ancien nœud, nouveau niveau)`, qui ne peut que baisser. Plus
  petit cas : deux bornes `[1, 5]`, la borne 0 passe à 9, le minimum reste 1.
- Borne `d` ignorée : la boucle interroge `[g, d)` alors que la docstring promet `[g, d]`. Plus petit cas :
  deux bornes `[5, 2]`, `minimum(0, 1)` renvoie 5.

Ces trois cas tiennent en deux bornes : réduire un signalement au plus petit exemple isole la ligne fautive.
