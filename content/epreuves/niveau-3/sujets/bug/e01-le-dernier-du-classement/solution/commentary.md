**Reproduire d'abord** : avec les trois joueurs du rapport, l'export donne `Inès`, `Malik`, `Malik`. Un seul joueur
ne montre rien, et c'est pour ça que le test existant passe : le bug n'apparaît qu'à partir de deux joueurs.

**La cause** : après `foreach ($players as &$player)`, la variable `$player` reste une **référence** vers le dernier
élément du tableau. La boucle suivante, `foreach ($players as $player)`, écrit chaque élément dans cette même
variable, donc dans le dernier élément : à l'avant-dernier tour, le dernier élément devient une copie de
l'avant-dernier, et c'est ce qu'on lit au dernier tour.

**Le correctif** : `unset($player)` juste après la boucle par référence. On peut aussi éviter la référence (construire
un nouveau tableau, ou `array_map`), ou donner un autre nom à la variable de la deuxième boucle, mais `unset` est la
règle à retenir : toute boucle par référence se termine par `unset`.

**Le reste** : le format, le tri et `top` ne bougent pas, et les cas qui marchaient déjà (aucun joueur, un seul) passent
toujours.
