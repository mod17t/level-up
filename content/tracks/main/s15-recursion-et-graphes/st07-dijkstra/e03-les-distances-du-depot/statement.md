## Ticket VOL-1362 · Les distances du dépôt

Le réseau est un dict carrefour → liste de paires `(voisin, mètres)`. Dans `distances.py`, `dijkstra` est
écrite. Complète :

- **`itineraire(graphe, depart, arrivee)`** : une paire `(mètres, chemin)`, où `chemin` est la liste des
  carrefours du départ à l'arrivée compris, ou `None` si l'arrivée est inaccessible. Les réseaux de ce ticket
  n'ont jamais deux itinéraires de même longueur.
- **`plus_proche(graphe, depart, cibles)`** : la paire `(cible, mètres)` de la cible la plus proche du départ
  parmi `cibles` ; à égalité, la première par ordre alphabétique ; `None` si aucune n'est accessible.
- **`dans_un_rayon(graphe, depart, metres)`** : les carrefours à `metres` ou moins du départ (départ compris),
  par ordre alphabétique.
