**Un représentant par grappe** : chaque serveur pointe vers un parent ; en remontant, on arrive à la **racine**,
qui représente la grappe. Deux serveurs sont ensemble si et seulement s'ils ont la même racine. Relier deux
grappes, c'est accrocher une racine sous l'autre.

**Garder les arbres plats** : accrocher la petite grappe sous la grande (union par taille) garantit une hauteur
O(log n). La **compression de chemin** fait pointer chaque serveur traversé directement vers la racine. Ensemble,
le coût amorti par opération est quasi constant.

**Sans récursion** : sur un million de serveurs en chaîne, une recherche récursive de la racine pourrait dépasser
la pile ; deux boucles (trouver la racine, puis raccourcir le chemin) n'ont pas ce problème.

**Tenus à jour** : la taille est stockée à la racine et additionnée à chaque fusion, le nombre de grappes baisse
de 1 à chaque fusion **réussie** (pas quand les deux serveurs étaient déjà ensemble).
