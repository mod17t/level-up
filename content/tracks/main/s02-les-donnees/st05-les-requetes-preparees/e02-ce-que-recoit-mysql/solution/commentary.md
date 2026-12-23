La première apostrophe de la saisie **ferme** la chaîne ouverte par le code : `LIKE ''`. Ensuite, `OR 1=1` est
du SQL à part entière, toujours vrai. Enfin `-- ` (deux tirets **et une espace**) ouvre un commentaire jusqu'à la
fin de la ligne : `%' AND status = 'active'` n'est plus exécuté.

Résultat : la condition sur le statut disparaît, et la requête renvoie tout le parc. La saisie a réécrit la
requête.
