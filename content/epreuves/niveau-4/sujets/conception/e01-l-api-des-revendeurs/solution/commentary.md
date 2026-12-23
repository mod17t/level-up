**La ressource et sa méthode** : on crée dans une collection avec `POST /orders` ; le verbe est porté par la
méthode, pas par le chemin. Un `GET` ne doit jamais rien créer (il peut être rejoué, mis en cache, préchargé).
La réponse est un 201 avec `Location`, que le client suit pour consulter la commande.

**Rejouer sans dupliquer** : seul le client sait que deux requêtes sont la même opération. La clé d'idempotence
le dit au serveur. Les autres pistes échouent : la liste peut être lue avant que la première requête soit
enregistrée, et deux commandes identiques peuvent être légitimes. Une clé réutilisée pour un autre contenu est
une erreur du client, qui ne doit rien produire.

**Le bon statut** : 409 décrit un conflit avec l'état actuel (la séance est pleine), 422 des données mal formées
ou invalides, 500 une erreur du serveur. Un 200 avec une erreur dans le corps trompe tous les outils qui lisent
le statut.

**La pagination par curseur** reprend après le dernier élément vu : une commande créée pendant la
synchronisation ne décale rien.

**Les erreurs inattendues** ne livrent ni message ni trace : ce sont des informations pour un attaquant. Le format
reste le même que pour les autres erreurs, pour que le client puisse le traiter.
