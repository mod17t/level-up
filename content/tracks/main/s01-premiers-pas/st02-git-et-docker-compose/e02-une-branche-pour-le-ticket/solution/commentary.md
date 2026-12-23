On met `main` à jour (`switch`, puis `pull`), on crée la branche du ticket avec `switch -c`, on ajoute
précisément les deux fichiers, on committe avec un message qui cite le ticket, puis on publie la branche avec
`push -u` (le `-u` relie la branche locale à la branche distante pour les `push` suivants).

`git push --force origin main` réécrirait l'historique de la branche principale partagée : le travail des autres
disparaîtrait. `git reset --hard origin/main` effacerait tes modifications non commitées. Aucune des deux n'a sa
place ici.
