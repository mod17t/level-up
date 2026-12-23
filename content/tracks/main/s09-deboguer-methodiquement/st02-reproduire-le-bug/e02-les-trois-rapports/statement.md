## Ticket ARE-810 · Les trois rapports

Le classement d'Arène a reçu plusieurs correctifs sans tests. La version corrigée de `Ranking` est ci-contre ; avant
de la fusionner, l'équipe exige **un test par rapport de bug**, qui reproduit le bug. Les rapports :

1. « Après un match nul 1-1 contre les Ours, les Loups n'ont pas eu leur point. Ils jouaient à l'extérieur. »
2. « Les Ours et les Loups ont 4 points chacun, les Ours avec une meilleure différence de buts, mais les Loups sont
   devant parce qu'ils ont marqué plus de buts. »
3. « Les Aigles et les Bisons sont à égalité parfaite (points, différence, buts marqués) : les Bisons apparaissent
   devant les Aigles. »

Et un quatrième, arrivé ce matin : « Les Cerfs ont perdu tous leurs matchs : ils ne figurent même pas au
classement. »

Écris les tests dans `tests/RankingTest.php`. Ils sont vérifiés deux fois : ils doivent **passer** sur la version
corrigée, et **échouer** sur chacune des anciennes versions boguées, une par rapport.
