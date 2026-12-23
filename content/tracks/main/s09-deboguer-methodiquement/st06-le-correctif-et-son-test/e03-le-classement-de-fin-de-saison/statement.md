## Ticket ARE-800 · Le classement de fin de saison

`Standings` (ci-contre) calcule le classement final d'Arène. La remise des trophées a lieu samedi, et quatre
réclamations sont arrivées :

1. **Les Bisons** : « Les Aigles ont déclaré forfait contre nous. Le forfait compte 3-0 pour nous, mais le
   classement l'a enregistré comme un nul. »
2. **Les Lions** : « Notre match contre les Ours a été rejoué après une erreur d'arbitrage. Le classement compte
   les deux matchs. »
3. **Les Cerfs** : « Tous nos matchs ont été reportés, et nous n'apparaissons pas au classement. »
4. **Les Loups** : « Notre différence de buts est fausse : nous avons surtout gagné à l'extérieur, et le classement
   nous donne une différence négative. »

Les règles :

- `compute(array $teams, array $matches): array` : `$teams` est la liste des équipes inscrites. Chaque match est
  un tableau `['id' => string, 'home' => string, 'away' => string, 'homeGoals' => int, 'awayGoals' => int,
  'forfeit' => null|'home'|'away']`. `forfeit` désigne l'équipe qui a déclaré forfait : le match compte alors
  3-0 pour l'autre équipe, quels que soient les buts saisis ;
- un match rejoué porte le même `id` : seul le **dernier** de la liste compte ;
- une victoire vaut 3 points, un nul 1 point ;
- le résultat est une ligne par équipe inscrite, même sans match : `['team', 'played', 'won', 'drawn', 'lost',
  'for', 'against', 'points']`, dans cet ordre de clés ;
- le classement : points, puis différence de buts, puis buts marqués, puis nom (`strcmp`) ;
- un match avec une équipe non inscrite, une équipe contre elle-même, ou un nombre de buts négatif lève une
  `InvalidArgumentException` qui cite l'`id` du match.

Pour chaque réclamation, écris d'abord le test qui la reproduit, puis corrige la cause. Ne réécris pas la classe.
