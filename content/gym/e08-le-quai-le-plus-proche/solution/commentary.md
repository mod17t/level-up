**Toutes les cases se valent** : un pas coûte toujours 1. Le parcours en largeur visite les cases par distance
croissante depuis le robot ; le premier quai **sorti de la file** est donc le plus proche. Dijkstra marcherait,
mais son tas est inutile quand tous les pas coûtent pareil.

**Marquer à l'ajout, pas à la sortie** : une case marquée seulement quand elle sort de la file peut y entrer
plusieurs fois (une fois par voisin), et la file peut grossir bien au-delà du nombre de cases.

**Coût** : chaque case entre au plus une fois dans la file et regarde quatre voisins : O(hauteur × largeur).

**Plusieurs quais** : rien à changer. On peut aussi partir de **tous les quais à la fois** (parcours multi-sources)
quand on veut la distance de chaque case au quai le plus proche.

**Les pièges** : sortir du plan par un bord (`0 <= nl < hauteur`), traverser un mur, oublier qu'aucun quai n'est
peut-être accessible (`-1`).
