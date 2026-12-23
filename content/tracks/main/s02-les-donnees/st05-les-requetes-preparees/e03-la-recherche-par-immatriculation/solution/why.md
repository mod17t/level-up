Parce qu'on doit penser à tous les caractères spéciaux, dans toutes les situations (jeux de caractères multioctets,
guillemets, antislash, nombres sans guillemets), à chaque requête, sans jamais en oublier une. Une requête préparée
supprime le problème au lieu de le colmater : la valeur n'est jamais interprétée comme du SQL, quel que soit son
contenu.
