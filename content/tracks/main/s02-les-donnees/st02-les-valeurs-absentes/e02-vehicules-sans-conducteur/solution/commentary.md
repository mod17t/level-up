**Une seule correction** : `driver_id = NULL` devient `driver_id IS NULL`. Le reste de la requête était juste.

**C'est un bug silencieux** : la requête est valide, elle s'exécute, elle renvoie un résultat… vide. Aucun message
d'erreur ne t'alerte. C'est pour ça que le jeu de données de test doit **contenir** un véhicule de pool : un test
sur une table sans `NULL` n'aurait jamais trouvé le bug.

**Pour aller plus loin** : MySQL a aussi l'opérateur `<=>` (« égal, NULL compris ») : `driver_id <=> NULL` est vrai
quand `driver_id` est vide. Il est propre à MySQL ; `IS NULL` est standard et plus lisible.
