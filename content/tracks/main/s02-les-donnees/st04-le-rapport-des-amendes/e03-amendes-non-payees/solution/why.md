Le `WHERE` trie les lignes après la jointure : un conducteur dont toutes les amendes sont réglées n'a plus aucune
ligne qui passe, et il disparaît du rapport. Dans le `ON`, le filtre décide seulement quelles amendes accrocher à
chaque conducteur ; le `LEFT JOIN` garde ensuite chaque conducteur, avec zéro amende s'il le faut.
