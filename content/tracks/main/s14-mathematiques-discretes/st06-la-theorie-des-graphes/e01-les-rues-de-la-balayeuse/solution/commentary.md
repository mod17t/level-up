- Degrés 3, 3, 2, 2 : exactement deux sommets impairs, les rues sont connexes, donc un chemin eulérien existe,
  d'un sommet impair à l'autre. Un cycle exigerait tous les degrés pairs.
- Connexe avec n − 1 arêtes : c'est l'une des caractérisations équivalentes des arbres.
- Deux sommets à distance 5 : même parité, donc même camp. Avec les chemins de l'arbre du parcours jusqu'à leur
  ancêtre commun, de même longueur, l'arête ferme un cycle de longueur impaire (deux fois cette longueur, plus
  un). Deux sommets à la même distance peuvent tout à fait être voisins : c'est le cas du triangle.
- Renvoyer l'arête (et mieux, le cycle) rend la réponse **vérifiable** : un responsable peut constater
  l'impossibilité sur le plan sans relire le programme.
- Passer une fois par chaque **sommet** (hamiltonien) est NP-complet ; les deux autres sont linéaires.
