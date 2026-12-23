## Ticket VOL-1342 · Les secteurs du réseau

Le réseau est un dict carrefour → liste de voisins (trottoirs à double sens). Dans `secteurs.py`,
`atteignables` est écrite avec une pile explicite. Complète :

- **`secteurs(graphe)`** : la liste des secteurs (composantes connexes), chacun sous forme de liste triée de
  carrefours ; les secteurs sont rangés par ordre de leur premier carrefour (par ordre alphabétique).
- **`sont_relies(graphe, a, b)`** : vrai si un robot peut aller de `a` à `b`.
- **`trottoirs_a_construire(graphe)`** : le nombre minimal de nouveaux trottoirs pour que tout le réseau ne
  forme plus qu'un secteur.

Les réseaux de Volta comptent jusqu'à 20 000 carrefours, parfois en longues enfilades.
