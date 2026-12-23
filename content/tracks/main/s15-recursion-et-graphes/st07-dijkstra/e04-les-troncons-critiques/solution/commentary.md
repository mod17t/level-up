- `_graphe` fait tout le travail de préparation : validation des longueurs, fermetures (une paire sans ordre,
  `frozenset`), tronçons parallèles réduits au plus court. Dijkstra ne voit ensuite qu'un graphe propre.
- Les trois règles d'égalité tiennent dans la clé du tas, `(mètres, nombre de tronçons, chemin)`. Prolonger
  deux chemins par le même tronçon conserve leur ordre, donc la première sortie d'un carrefour est la
  meilleure selon les trois critères, comme pour des distances simples.
- Porter le chemin dans la clé coûte une copie par poussée ; pour des réseaux de quelques milliers de
  carrefours, c'est négligeable et cela évite une reconstruction séparée.
- `troncons_critiques` ne teste que les tronçons du meilleur itinéraire : une centaine de recalculs au plus,
  au lieu d'un par tronçon du réseau. Pour ces recalculs, seule la longueur compte : un Dijkstra sur les
  distances, sans chemin dans la clé ni règles d'égalité, arrêté dès que l'arrivée sort du tas, suffit et
  évite des milliers de copies de chemins.
- Un tronçon est critique si l'itinéraire **s'allonge**, pas s'il change : un autre itinéraire de même
  longueur rend la fermeture sans conséquence.
