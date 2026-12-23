Normaliser appelle des méthodes sur l'identifiant. S'il vaut `null`, le premier appel lève une
`NullPointerException`, sans le message clair que l'énoncé demande. Vérifier d'abord garantit que chaque erreur
explique ce qui ne va pas, et que la normalisation ne travaille que sur une valeur sûre.
