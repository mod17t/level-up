Avec `'Bisons' => 7` puis `'Castors' => 7`, la comparaison stricte `7 > 7` est fausse : Bisons reste en tête.

En début de tournoi, toutes les équipes ont 0 point. `0 > 0` n'est jamais vrai, donc `$leader` reste la chaîne
vide : c'est le bug du ticket.

Passer à `>=` ferait renvoyer `'Bisons'` (la **dernière** équipe à égalité), ce qui change le comportement du
premier cas. Initialiser `$max` à `PHP_INT_MIN` corrige le bug sans rien changer d'autre : la première équipe passe
toujours le test. Coder un nom d'équipe en dur n'a aucun sens.
