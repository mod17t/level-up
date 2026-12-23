**Par heure de début** : on place les revues dans l'ordre où elles commencent. Pour chacune, une seule question :
une salle est-elle libre ? Il suffit de regarder la salle qui se libère **le plus tôt**.

**Un tas des fins** : il contient la fin de la revue en cours dans chaque salle ouverte. Si la plus petite fin est
au plus le début de la revue (`<=` : la fin est exclue), la salle est réutilisée ; sinon on en ouvre une. À la
fin, la taille du tas est le nombre de salles. O(n log n).

**Une autre méthode** : trier séparément les débuts et les fins, puis les parcourir en parallèle (balayage
d'événements) : le nombre maximal de revues en cours au même instant est la réponse.

**Les pièges** : `<` au lieu de `<=` compte une salle de trop pour deux revues bout à bout ; trier `revues`
directement réordonne le tableau de l'appelant (`clone` copie le tableau de tableaux, ce qui suffit ici puisqu'on ne
modifie pas les revues elles-mêmes).
