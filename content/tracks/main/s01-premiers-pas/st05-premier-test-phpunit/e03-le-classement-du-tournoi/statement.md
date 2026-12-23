## Ticket ARE-12 · Afficher le classement d'un tournoi

> Les organisateurs veulent voir le classement pendant le tournoi.
>
> - Une victoire rapporte **3 points**, un nul **1**, une défaite **0**.
> - Classement par **points** décroissants, puis **différence de buts** (buts marqués moins buts encaissés)
>   décroissante, puis **nom d'équipe** dans l'ordre alphabétique.
> - Toutes les équipes inscrites apparaissent, même celles qui n'ont pas encore joué.

Écris `Standings::compute(array $teams, array $matches): array` :

- `$teams` : les noms des équipes inscrites ;
- `$matches` : les matchs joués, `['home' => 'Albatros', 'away' => 'Bisons', 'homeGoals' => 2, 'awayGoals' => 0]` ;
- le résultat : une **liste** de lignes `['team' => …, 'played' => …, 'points' => …, 'diff' => …]`, dans l'ordre du
  classement.

C'est un ticket complet : à toi de découper le problème. Tout ce que la saison t'a appris sert ici.
