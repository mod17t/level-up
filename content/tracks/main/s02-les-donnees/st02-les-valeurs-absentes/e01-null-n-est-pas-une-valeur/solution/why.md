Parce que `NULL` veut dire « inconnu », pas « vide ». Deux inconnues ne sont pas forcément égales : le
kilométrage inconnu d'un véhicule n'a aucune raison d'être celui d'un autre. SQL applique donc une logique à trois
valeurs (vrai, faux, inconnu) : toute comparaison avec un inconnu reste inconnue, et seul l'opérateur dédié
`IS NULL` répond à la question « la valeur est-elle absente ? ».
