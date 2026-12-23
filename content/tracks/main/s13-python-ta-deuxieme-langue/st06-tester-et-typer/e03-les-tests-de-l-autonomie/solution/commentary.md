- Chaque test vise une phrase des docstrings : l'égalité pile, l'aller-retour, la réserve, le terrain, les
  valeurs refusées, le tri et son départage.
- Les valeurs sont calculées à la main : 70 % moins 10 % de réserve laissent 60 %, soit 40 km sur le plat,
  donc 20 km aller-retour pile. 20 et 21 encadrent la frontière.
- Ces valeurs tombent juste en flottants (60.0, 90.0) : l'égalité pile se teste sans approximation.
- Pour le tri, un seul jeu de données ne suffit pas : il faut une égalité de charge pour voir le départage.
- Un test qui ne vise aucune frontière (une livraison de 2 km à 80 %) passe sur presque tous les mutants :
  il rassure sans rien prouver.
