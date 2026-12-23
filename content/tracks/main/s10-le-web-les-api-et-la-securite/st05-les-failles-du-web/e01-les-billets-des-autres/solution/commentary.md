- Être connecté ne donne pas droit à tout : le contrôle porte sur **cet** utilisateur et **cette** ressource.
- Le contrôle vit côté serveur, dans le chemin de chaque requête : la page n'est qu'un client parmi d'autres.
- « Introuvable » pour la commande d'un autre : l'attaquant ne peut pas distinguer une commande protégée d'une
  commande inexistante.
- Les identifiants aléatoires sont une défense en profondeur, pas une autorisation.
- Le test de non-régression rend la règle visible et la protège des futurs changements.
