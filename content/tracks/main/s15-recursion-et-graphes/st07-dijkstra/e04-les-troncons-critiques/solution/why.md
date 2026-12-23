Fermer un tronçon ne fait qu'**enlever** des possibilités : aucun itinéraire ne raccourcit. Si le tronçon
fermé n'est pas sur le meilleur itinéraire, celui-ci existe toujours, intact, avec la même longueur : la
meilleure longueur ne peut donc pas augmenter. Seule la fermeture d'un tronçon **emprunté** par le meilleur
itinéraire peut obliger à prendre un autre chemin, plus long ou inexistant.

C'est ce qui rend le calcul raisonnable : au lieu de relancer Dijkstra pour chacun des milliers de tronçons du
réseau, on le relance seulement pour les quelques tronçons du meilleur itinéraire. Le même raisonnement vaut
pour tout problème « que se passe-t-il si on retire un élément » : seuls les éléments de la solution actuelle
peuvent la dégrader.
