Quatre réclamations, quatre causes, traitées une par une avec leur test :

1. **Forfait** : le code ignorait le champ `forfeit` et utilisait les buts saisis (souvent 0-0). Les buts comptés
   sont remplacés par 3-0 avant l'enregistrement, pour les deux équipes à la fois.
2. **Match rejoué** : chaque ligne était ajoutée. On indexe les matchs par `id` ; le dernier écrase le premier.
   Le `unset` avant la réaffectation place le match rejoué à sa nouvelle position dans l'ordre (sans effet sur le
   résultat ici, mais c'est le comportement attendu d'un « remplacement »).
3. **Équipe sans match** : la cause est la construction du tableau à partir des matchs, pas un oubli d'affichage.
   Le tableau part de la liste des inscrits, ce qui permet aussi de **refuser** une équipe inconnue.
4. **Buts à l'extérieur** : `record` reçoit « marqués, encaissés » du point de vue de l'équipe ; l'appel pour
   l'équipe à l'extérieur passait les buts dans l'ordre du match. Un seul test avec une victoire à l'extérieur
   l'aurait vu. Ce bug faussait aussi les points (une victoire à l'extérieur devenait une défaite).

Un garde-fou utile en plus : la somme des buts marqués de toutes les équipes vaut la somme des buts encaissés.
C'est l'invariant qui aurait signalé le bug 4 dès le premier match.
