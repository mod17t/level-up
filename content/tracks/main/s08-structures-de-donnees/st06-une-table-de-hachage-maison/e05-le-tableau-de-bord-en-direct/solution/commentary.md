Le tableau de bord pose trois questions, et chacune a sa structure :

1. **Quels événements sont encore dans la fenêtre ?** Une **file** d'événements (tableau indexé de `head` à
   `tail - 1`) : on ajoute en queue, on retire en tête ce qui est sorti. O(1) amorti par événement, comme la minute
   glissante de l'étape 2.
2. **Combien d'événements pour cette caméra ?** Une **table** `caméra → compteur`, mise à jour à l'entrée et à la
   sortie de chaque événement. Un compteur qui tombe à 0 est supprimé : la caméra disparaît du classement, et la
   table ne grossit pas avec des caméras éteintes.
3. **Quelles sont les k plus actives ?** Un **tas de taille k** sur les compteurs : O(c log k) pour c caméras
   actives, indépendant du nombre d'événements. Trier tous les événements ou recompter la fenêtre à chaque
   affichage coûterait O(fenêtre).

Les détails qui comptent : le nouvel événement est compté avant de nettoyer la fenêtre ; les noms numériques sont
reconvertis en chaînes (PHP les a transformés en clés entières) ; l'ordre à égalité est défini par une seule règle,
utilisée à la fois pour comparer et pour éjecter.
