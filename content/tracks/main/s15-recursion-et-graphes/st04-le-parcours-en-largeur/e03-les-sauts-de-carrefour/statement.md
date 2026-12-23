## Ticket VOL-1332 · Les sauts de carrefour

Le réseau est un dict carrefour → liste des carrefours voisins (les trottoirs se parcourent dans les deux sens,
chaque arête apparaît dans les deux listes). Dans `carrefours.py`, `distances` est écrite. Complète :

- **`chemin(graphe, depart, arrivee)`** : un plus court chemin en nombre d'étapes, sous forme de liste de
  carrefours du départ à l'arrivée compris, ou `None` si l'arrivée est inaccessible. Quand plusieurs chemins
  ont la même longueur, celui que trouve un parcours en largeur qui essaie les voisins dans l'ordre de leur
  liste.
- **`a_distance(graphe, depart, k)`** : les carrefours situés à exactement `k` étapes du départ, par ordre
  alphabétique.
- **`injoignables(graphe, depart)`** : les carrefours du réseau qu'aucun chemin ne relie au départ, par ordre
  alphabétique.
