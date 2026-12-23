## La durée du chantier

Chaque année, l'atelier de Volta révise toute sa flotte de robots. La révision est découpée en **tâches**, chacune
avec une durée en minutes ; certaines ne peuvent commencer qu'une fois d'autres terminées. L'atelier a assez de
techniciens pour mener en parallèle toutes les tâches prêtes, et chaque tâche commence dès que toutes celles qu'elle
attend sont finies.

Le chef d'atelier veut connaître la **durée totale** du chantier et ses **tâches critiques** : celles qu'on ne peut
pas retarder d'une seule minute sans retarder la fin du chantier.

- `planning(durees, avant)` reçoit un dictionnaire `durees` (nom de tâche → durée, entier positif ou nul) et une
  liste de couples `(a, b)` qui signifient « `b` ne peut commencer qu'une fois `a` terminée ». Une contrainte peut
  être répétée ; toutes les tâches citées figurent dans `durees`.
- Elle renvoie un couple `(duree_totale, critiques)`, où `critiques` est la liste des tâches critiques triée par
  ordre alphabétique ; ou `None` si les contraintes sont impossibles à respecter (une tâche attendrait, directement
  ou non, sa propre fin).
- Sans aucune tâche, le chantier dure 0 minute et n'a aucune tâche critique.
- Jusqu'à 20 000 tâches et 60 000 contraintes.

```python
planning({"vidange": 30, "pneus": 20, "freins": 45, "essai": 15},
         [("vidange", "essai"), ("pneus", "freins"), ("freins", "essai")])
# (80, ['essai', 'freins', 'pneus']) : pneus puis freins finissent à la minute 65, l'essai à 80 ;
# la vidange peut commencer jusqu'à la minute 35 sans rien retarder.
```
