**Lire, puis calculer** : une fonction `lire` transforme une ligne en `(horodatage, robot, batterie)` ou renvoie
`None` ; `analyser` ne s'occupe plus que du regroupement. Chaque règle de rejet est une ligne de `lire`, facile à
retrouver quand le format changera.

**Des clés dans n'importe quel ordre** : un dictionnaire construit à partir des paires `clé=valeur`
(`split("=", 1)`, pour qu'une valeur contenant `=` reste entière) ; `robot_secours` est une autre clé que `robot`.

**Le temps, avec son fuseau** : `datetime.fromisoformat` lit le fuseau, et deux horodatages de fuseaux différents
se comparent correctement. Comparer les chaînes se tromperait dès que les fuseaux diffèrent. Un horodatage sans
fuseau est refusé : on ne saurait pas le placer.

**Trier pour ordonner** : trier les relevés de chaque robot par `(horodatage, numéro de ligne)` règle d'un coup
« le plus récent » et « à égalité, le plus loin dans le fichier ». Les chutes se lisent ensuite entre relevés voisins
(`zip(niveaux, niveaux[1:])`).

**`isdigit` et ses pièges** : `"-4".isdigit()` est faux, mais `"²".isdigit()` est vrai ; `isascii()` ferme cette
porte avant `int()`.
