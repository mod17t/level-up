Parce que chaque tour de boucle place définitivement un événement et n'avance qu'un pointeur : il y a exactement
autant de tours que d'événements au total. Un tri, lui, ne sait pas que les deux moitiés sont déjà triées : il
doit comparer les éléments entre eux jusqu'à établir tout l'ordre, ce qui coûte au moins n log n comparaisons. La
fusion exploite une information (« chaque journal est trié ») que le tri ignore.
