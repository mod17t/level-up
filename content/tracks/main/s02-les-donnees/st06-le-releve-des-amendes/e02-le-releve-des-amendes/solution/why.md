Un paramètre de `execute` est toujours transmis comme une valeur : une chaîne, un nombre. Écrire `ORDER BY :sort`
avec `'total'` reviendrait à trier par la chaîne constante « total », identique pour toutes les lignes, donc à ne
pas trier du tout. Le sens du tri et le nom de la colonne font partie du texte de la requête, que la base doit
analyser avant d'exécuter : ils ne peuvent venir que du code. La saisie de l'utilisateur sert donc seulement à
choisir parmi des fragments écrits à l'avance, et tout ce qui n'est pas dans la liste est refusé. Le nom de
l'agence, lui, est une valeur comparée à une colonne : c'est exactement ce que `execute` sait transmettre sans
danger.
