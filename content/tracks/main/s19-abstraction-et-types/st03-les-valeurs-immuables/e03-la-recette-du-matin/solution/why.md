Entre la vérification et la copie, la map appartient encore à l'appelant. S'il la modifie à ce moment-là (une autre
partie du programme peut tourner en même temps), on aurait vérifié une map, puis gardé une autre : une fréquence
négative entrerait dans une recette « vérifiée ». En copiant d'abord, on vérifie exactement ce que l'on garde. La règle
générale : on ne vérifie que ce que plus personne d'autre ne peut changer.
