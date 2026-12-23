## Le podium

Arène affiche le podium du tournoi : les trois joueurs qui ont gagné le plus de matchs.

- Colonnes, dans l'ordre : `pseudo`, `wins`.
- Exactement trois lignes : les joueurs ayant le plus de victoires, du plus victorieux au moins victorieux.
- À égalité de victoires, par pseudo dans l'ordre alphabétique, y compris pour la troisième place : les
  ex æquo suivants ne montent pas sur le podium.
- Un joueur sans victoire peut monter sur le podium s'il y a moins de trois gagnants (avec `wins` à `0`).

```sql
players(id INT, pseudo VARCHAR(20))
matches(id INT, winner_id INT, loser_id INT)
```
