Sur la première ligne d'une partition, il n'existe pas de ligne précédente : la fonction de fenêtre renvoie
`NULL`. Or tout calcul qui touche un `NULL` donne `NULL`. La moyenne du premier relevé sort donc vide d'elle-même,
exactement comme on le veut, sans `CASE` ni sous-requête.
