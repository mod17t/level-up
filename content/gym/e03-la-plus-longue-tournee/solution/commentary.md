**La fenêtre** : `[$left, $right]` est la suite de trajets en cours. On l'agrandit d'un trajet à droite à chaque
tour ; si elle dépasse l'autonomie, on la rétrécit par la gauche jusqu'à ce qu'elle tienne.

**Pourquoi c'est O(n)** : `$right` avance n fois, et `$left` aussi au plus n fois **au total** (il ne recule
jamais). La boucle `while` imbriquée ne rend donc pas l'algorithme quadratique.

**Pourquoi il faut des distances positives** : on peut retirer par la gauche parce qu'enlever un trajet ne fait
jamais **augmenter** la somme. Avec des valeurs négatives, la fenêtre glissante ne marche plus.

**Un trajet plus long que l'autonomie** : la fenêtre se vide (`$left = $right + 1`), sa longueur vaut 0, et
elle repart du trajet suivant.
