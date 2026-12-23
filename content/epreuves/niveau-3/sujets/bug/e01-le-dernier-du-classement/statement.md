## Bug ARE-1188 · Un joueur disparaît de l'export

> Rapport de l'organisatrice du tournoi : « Dans le classement exporté, **Zoé n'apparaît pas**, alors qu'elle a
> joué. Et **Malik apparaît deux fois**. »
>
> Les inscrits, dans l'ordre d'inscription : Inès (40 points, 5 de bonus), Malik (35 points, 0 de bonus), Zoé (20
> points, 10 de bonus).

`Leaderboard::export` est utilisé par la page publique et par `Leaderboard::top`. Les tests existants passent.
Trouve la cause, corrige-la dans `src/Leaderboard.php`, sans changer le format ni l'ordre du classement. Les tests
cachés reproduisent le rapport et vérifient que le reste fonctionne toujours.
