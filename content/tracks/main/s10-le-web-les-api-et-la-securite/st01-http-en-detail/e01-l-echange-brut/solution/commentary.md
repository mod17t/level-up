- Le serveur lit les en-têtes jusqu'à la ligne vide, puis exactement `Content-Length` octets : c'est la seule façon
  de savoir où finit le corps (en HTTP/1.1 sans `Transfer-Encoding`).
- 201 dit « créé », et `Location` donne l'adresse de la nouvelle ressource : le client n'a pas à la deviner.
- POST n'est pas idempotente : la rejouer peut créer une seconde commande. La saison y revient avec les clés
  d'idempotence.
