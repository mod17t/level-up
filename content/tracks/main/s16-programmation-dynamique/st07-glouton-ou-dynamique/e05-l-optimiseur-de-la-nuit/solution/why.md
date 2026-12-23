Remplir chaque tournée au maximum minimise leur nombre : un argument d'échange montre qu'aucun découpage ne
peut finir sa première tournée plus loin. Mais la pénalité ne compte pas les tournées, elle compte les carrés
des places vides : une tournée pleine suivie d'une tournée presque vide coûte bien plus que deux tournées à
moitié remplies (avec 3, 2, 2, 5 et une capacité de 6 : 18 contre 14). Le choix local « remplir au maximum »
ferme une porte.

La table s'appuie sur une remarque : dans un découpage optimal des `i` premières demandes, la dernière tournée
commence quelque part, et ce qui la précède est lui-même un découpage optimal des demandes d'avant. Il suffit
donc d'essayer chaque début possible pour la dernière tournée (tant que sa charge tient dans la capacité) et
de garder le meilleur, en remplissant la table dans l'ordre de la rue.
