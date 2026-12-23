- Les routes nomment des **ressources** ; la méthode porte l'action. Le remboursement est une ressource créée
  sous la commande.
- Le statut dit ce qui s'est passé : un client n'a pas à lire `"ok": false` dans un 200 pour savoir qu'il y a une
  erreur. Les proxys, les journaux et les tableaux de bord comptent les statuts.
- 422 et le détail par champ permettent au revendeur d'afficher l'erreur à côté du bon champ.
- Le 500 en HTML dévoilait la base de données : une erreur imprévue reste muette côté client.
