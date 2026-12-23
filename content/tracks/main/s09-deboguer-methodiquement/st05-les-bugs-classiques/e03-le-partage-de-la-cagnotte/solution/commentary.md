**Rapport 1 : arrondis.** Le code passait par des euros en flottants et arrondissait chaque part : chaque arrondi
perd ou crée une fraction de centime, et la somme ne tombe plus juste. Le correctif reste en **entiers** :

- la part par défaut, `intdiv(total × poids, somme des poids)` ;
- le reste de cette division mesure ce qui a été « coupé » ;
- il manque `total − somme des parts` centimes, toujours moins que le nombre de parts. On les donne un par un aux
  plus grands restes : c'est la méthode du plus fort reste.

**Rapport 2 : bornes.** `<=` faisait un tour de trop, et `?? 0` cachait l'erreur en payant 0 € à la 4e équipe au
lieu de faire planter. Avec moins d'équipes que de places, `$ranking[$i]` n'existait pas. Le nombre de places
payées est `min(équipes, places)`, et seuls les poids de ces places entrent dans le partage.

Un opérateur `??` posé pour faire taire un avertissement masque souvent un bug de bornes.
