Parce qu'elle est syntaxiquement correcte : comparer une colonne à `NULL` est permis, le résultat vaut simplement
« inconnu » pour chaque ligne, et `WHERE` les écarte toutes. MySQL n'a aucun moyen de savoir que tu voulais tester
l'absence. Seul un test avec des données contenant des `NULL` révèle le problème.
