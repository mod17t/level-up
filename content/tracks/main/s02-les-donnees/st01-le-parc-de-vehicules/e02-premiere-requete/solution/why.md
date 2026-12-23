Sans critère de départage, l'ordre des véhicules à égalité dépend de la façon dont MySQL lit la table : il peut
changer après une mise à jour, un nouvel index ou une montée de version. L'atelier verrait la liste bouger sans
raison, et un test automatique deviendrait instable. Un tri complet (jusqu'à une colonne unique) donne toujours le
même résultat pour les mêmes données.
