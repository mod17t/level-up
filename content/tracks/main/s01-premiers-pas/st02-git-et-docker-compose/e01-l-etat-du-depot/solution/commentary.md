Seul `src/Standings.php` est dans « Changes to be committed ». Le test est modifié mais pas ajouté, et `notes.txt`
n'est pas suivi.

`git add tests/StandingsTest.php` ajoute exactement le test. `git add .` embarquerait aussi `notes.txt`, et
`git commit -a` ajoute toutes les modifications des fichiers suivis (ici, sans risque pour `notes.txt`, mais c'est
une habitude qui finit par committer ce qu'on ne voulait pas).

La première ligne, `On branch ARE-12-classement`, donne la branche courante.
