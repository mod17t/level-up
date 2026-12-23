- Une distance en étapes exige la largeur : la profondeur trouve un chemin, pas le plus court.
- Pour l'atteignabilité, les deux parcours atteignent exactement les mêmes sommets.
- Un sommet terminé peut être rejoint par plusieurs chemins sans qu'il y ait de boucle : c'est pourquoi un
  simple ensemble « vus » ne suffit pas dans un graphe orienté.
- Relever la limite de récursion est fragile : selon la version de Python et la forme de l'appel (à travers
  un générateur, `sum`, `max`), c'est la pile C de l'interpréteur qui déborde, et le programme plante sans
  exception rattrapable. La pile explicite ne dépend ni de la version ni de la forme du code.
- Avec des paires (sommet, voisins restants), la pile est le chemin en cours : c'est ce qui donne l'état
  « en cours » et permet de reconstruire une boucle.
