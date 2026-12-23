- Les filtres vont dans la chaîne de requête d'un `GET` sur la collection.
- Un `GET` ne modifie jamais rien : un lien `GET /cancel` serait suivi par un robot d'indexation ou un
  préchargement du navigateur.
- Avec des insertions continues, la pagination par numéro de page saute ou répète des éléments ; le curseur est
  stable.
- Changer le type d'un champ casse les clients existants : on ajoute, on migre, puis on retire.
