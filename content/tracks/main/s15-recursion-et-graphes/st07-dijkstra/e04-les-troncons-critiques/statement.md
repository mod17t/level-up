## Ticket VOL-1363 · Les tronçons critiques

Un tronçon est un triplet `(a, b, mètres)` : un trottoir à double sens entre deux carrefours. Deux carrefours
peuvent être reliés par plusieurs tronçons. Écris dans `itineraires.py` :

**`itineraire(troncons, depart, arrivee, fermes=())`** : la paire `(mètres, chemin)` du meilleur itinéraire,
`chemin` étant la liste des carrefours du départ à l'arrivée compris, ou `None` s'il n'y en a pas.

- `fermes` est une liste de paires de carrefours `(a, b)` : tous les tronçons entre `a` et `b` sont fermés,
  quel que soit l'ordre de la paire ;
- le meilleur itinéraire est le plus court en mètres ; à longueur égale, celui qui traverse le moins de
  tronçons ; s'il en reste plusieurs, celui dont la liste de carrefours est la plus petite (comparaison des
  listes, carrefour par carrefour) ;
- un tronçon de longueur nulle ou négative lève `ValueError`.

**`troncons_critiques(troncons, depart, arrivee)`** : les paires de carrefours dont la fermeture rendrait le
meilleur itinéraire plus long, ou impossible. Chaque paire est un tuple trié `(petit, grand)`, et la liste est
triée. Une liste vide s'il n'y a pas d'itinéraire du tout.

Un réseau compte jusqu'à 2500 carrefours et 5000 tronçons, et son meilleur itinéraire traverse au plus une
centaine de tronçons.
