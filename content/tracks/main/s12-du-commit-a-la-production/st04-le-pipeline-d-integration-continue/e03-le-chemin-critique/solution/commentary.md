- Une première passe ramène chaque job à la liste des jobs qu'il attend : ses `needs`, ou tous les jobs des
  stages précédents. Le reste ne parle plus que d'un graphe.
- Les jobs sont planifiés quand tous leurs prédécesseurs le sont ; un tour sans progrès signale un cycle.
- En planifiant, on retient le prédécesseur qui a fixé le début (le premier par ordre alphabétique en cas
  d'égalité, grâce à la comparaison stricte sur une liste triée) : c'est lui qui forme le chemin critique.
- Le chemin se remonte depuis le job qui finit le plus tard, jusqu'à un job qui démarre à 0.
