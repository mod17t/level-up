## Ticket VOL-1343 · Les boucles de sens unique

Avec les nouveaux sens uniques, le réseau est un dict carrefour → liste des carrefours qu'on rejoint **en un
trajet dans le sens autorisé**. Un carrefour peut n'apparaître que comme destination : on n'en repart vers
nulle part. Écris dans `sens_unique.py` :

- **`trouver_boucle(rues)`** : une boucle, sous forme de liste `[a, b, …, a]` (le premier carrefour répété à
  la fin, chaque carrefour suivant atteignable en un trajet depuis le précédent, aucun autre carrefour
  répété), ou `None` si le réseau n'a aucune boucle. N'importe quelle boucle convient.
- **`pieges(rues, depot)`** : les carrefours qu'un robot parti du dépôt peut atteindre, mais d'où il ne peut
  plus revenir au dépôt, par ordre alphabétique.

Les réseaux comptent jusqu'à 10 000 carrefours, parfois en longues enfilades. Les données reçues ne doivent
pas être modifiées.
