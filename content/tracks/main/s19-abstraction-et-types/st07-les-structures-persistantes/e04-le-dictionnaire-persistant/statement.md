## Ticket SIL-1704 · Le dictionnaire persistant

Une liste ne suffit pas pour ranger des recettes par nom : il faudrait la parcourir à chaque recherche. Écris
`Dictionnaire<V>`, qui associe des valeurs à des clés de type `String`. Il est **persistant** : aucune méthode ne
le modifie, et chaque ancienne version reste lisible et fidèle.

- `Dictionnaire.vide()` renvoie un dictionnaire sans aucune clé (la méthode est fournie, tu peux l'adapter).
- `taille()` renvoie le nombre de clés.
- `chercher(cle)` renvoie un `Optional` qui contient la valeur, ou un `Optional` vide si la clé est absente.
- `avec(cle, valeur)` renvoie une version où la clé a cette valeur, qu'elle ait été présente ou non. Une clé ou
  une valeur `null` lève `IllegalArgumentException` (message libre).
- `sans(cle)` renvoie une version où la clé n'est plus là.
- `cles()` renvoie les clés par ordre alphabétique (celui de `compareTo`), dans une liste qui refuse toute
  modification.

**Rien à changer, rien à créer.** Si `avec` reçoit une valeur égale (`equals`) à celle que la clé a déjà, ou si
`sans` reçoit une clé absente, la méthode renvoie le **même objet** (`==`), pas une copie.

**Le partage.** Les clés arrivent dans le désordre : tu n'as pas à équilibrer ton arbre. Dans un dictionnaire de
10 000 clés ajoutées en désordre, une modification doit créer **au plus 100 objets** ; tout le reste est partagé
avec la version précédente. Les tests le mesurent avec une classe fournie, `Partage`, que tu peux appeler pour
déboguer : `Partage.objetsNouveaux(avant, apres)` renvoie le nombre d'objets que l'on atteint depuis `apres` et
pas depuis `avant`. Recopier une liste, une map ou un tableau compte pour chacun de ses éléments.

**Les volumes.** Des dizaines de milliers de versions d'un dictionnaire de 20 000 clés doivent tenir en mémoire
en même temps. Si les clés arrivent dans l'ordre alphabétique, ton dictionnaire peut être lent, mais il doit
rester juste jusqu'à 2 000 clés.

Une clé `null` passée à `chercher` ou à `sans` est hors contrat : tu n'as pas à la traiter.
