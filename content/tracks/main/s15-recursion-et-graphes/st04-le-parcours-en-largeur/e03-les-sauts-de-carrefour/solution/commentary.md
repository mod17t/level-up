- `chemin` reprend le parcours de `distances` en retenant le parent de chaque carrefour découvert. `parent`
  sert aussi d'ensemble des carrefours vus.
- Les voisins sont essayés dans l'ordre de leur liste et un carrefour garde le **premier** parent qui le
  découvre : c'est ce qui fixe le chemin choisi à égalité.
- On s'arrête quand l'arrivée sort de la file ; arrêter dès sa découverte donnerait le même chemin, un peu plus
  tôt.
- `a_distance` et `injoignables` ne refont pas de parcours : elles lisent le résultat de `distances`.
- Le cas `depart == arrivee` est traité sans code spécial : le départ sort en premier de la file.
