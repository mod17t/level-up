## Ticket VOL-1300 · Le réseau de livraison

Volta réunit dans un seul module tout ce que l'équipe a demandé cette saison. Écris la classe `Reseau` dans
`reseau.py`.

### Le réseau

`Reseau(troncons)` reçoit une liste de tronçons `(a, b, mètres)` : des trottoirs à double sens, ouverts au
départ. Deux carrefours peuvent être reliés par plusieurs tronçons. Un tronçon de longueur nulle ou négative
lève `ValueError`. Les carrefours du réseau sont ceux qui apparaissent dans les tronçons.

- **`fermer(a, b)`** et **`rouvrir(a, b)`** ferment ou rouvrent tous les tronçons entre `a` et `b` (dans un
  sens ou dans l'autre) ; `ValueError` s'il n'existe aucun tronçon entre eux.

### Les questions

- **`secteurs()`** : les groupes de carrefours reliés par des tronçons ouverts, chacun sous forme de liste
  triée, les groupes rangés par leur premier carrefour.
- **`trajet(depart, arrivee)`** : la paire `(mètres, chemin)` du plus court trajet par des tronçons ouverts,
  `chemin` allant du départ à l'arrivée compris ; à longueur égale, celui qui traverse le moins de tronçons,
  puis celui dont la liste de carrefours est la plus petite. `None` s'il n'y en a pas.
- **`tournee(depot, arrets)`** : la tournée la plus courte qui part du dépôt, passe par tous les `arrets` (une
  liste de carrefours distincts, sans le dépôt, au plus sept) et revient au dépôt, chaque déplacement entre
  deux points suivant le plus court trajet. Elle renvoie la paire `(mètres, ordre)`, `ordre` étant la liste
  des arrêts dans l'ordre de passage ; à longueur égale, le plus petit ordre (comparaison des listes).
  `(0, [])` sans arrêt ; `None` si un arrêt est inaccessible depuis le dépôt.
- **`liaisons_a_construire(candidates)`** : `candidates` est une liste de liaisons possibles `(a, b, coût)`
  entre carrefours du réseau (une liaison hors réseau lève `ValueError`). Elle renvoie la paire
  `(coût total, liaisons)` du moyen le moins cher de réunir tout le réseau en un seul secteur, `liaisons`
  étant les liaisons retenues, de la moins chère à la plus chère (à coût égal, dans l'ordre de la liste
  reçue). `(0, [])` si le réseau est déjà d'un seul tenant ; `None` si c'est impossible.

Un réseau compte jusqu'à 2500 carrefours.
