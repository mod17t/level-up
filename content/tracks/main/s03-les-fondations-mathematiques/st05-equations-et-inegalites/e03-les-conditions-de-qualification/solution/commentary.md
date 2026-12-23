- **Encadrement** : 60 ≤ 50 est faux, et un « et » dont une moitié est fausse est faux.
- **Contraire d'un encadrement** : on sort de l'intervalle par un côté **ou** par l'autre. Avec `&&`, il faudrait
  être à la fois sous 11 et au-dessus de 50, ce qui n'arrive jamais. Avec `<=` et `>=`, 11 et 50 seraient
  comptés comme « pas entre », alors que les bornes sont comprises.
- **Contredire une règle** : il faut que la condition soit remplie (32 ≥ 30) et que la promesse ne soit pas tenue
  (non qualifiée). Une équipe à 25 points n'est pas concernée par la règle, qu'elle soit qualifiée ou non.
- **B vraie ne dit rien de A** : la règle tient aussi bien avec A fausse (B vraie pour une autre raison). Conclure
  que A est vraie, c'est confondre la règle avec sa réciproque.
- **Si et seulement si** : vrais ensemble ou faux ensemble, c'est l'égalité des deux booléens. `$a && $b` oublie
  le cas où les deux sont faux ; `!$a || $b` ne vérifie qu'un des deux sens.
- **Contre-exemple** : n = 1 donne 1² = 1, et 1 > 1 est faux. Les exemples 4 > 2, 9 > 3 ne prouvent rien pour
  les autres entiers, et « grandit plus vite » ne dit rien des petites valeurs.
- **Contraire de « toutes »** : il suffit d'une exception. « Aucune » est bien plus fort, et « une seule » trop
  précis : deux équipes absentes contrediraient aussi « toutes ont joué ».
- **Liste vide** : aucun élément, donc aucun exemple de score nul ; la boucle ne trouve rien et renvoie `false`.
  (À l'inverse, « tous positifs » renvoie `true` sur une liste vide : il n'y a aucune exception.)
