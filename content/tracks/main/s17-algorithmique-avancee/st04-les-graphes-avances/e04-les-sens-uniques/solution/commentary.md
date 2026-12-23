- Une seule fonction calcule l'étiquette de zone de chaque carrefour (Kosaraju) ; les trois réponses s'en
  déduisent en relisant les rues une fois.
- Le premier parcours garde un itérateur par carrefour de la pile : il reprend où il en était et sait quand
  un carrefour est terminé. Le second, dans le plan inversé, n'a besoin que d'une pile simple.
- Une rue entre deux zones différentes est une flèche du graphe condensé : elle fait « sortir » une zone et
  « entrer » dans l'autre. Une zone sans flèche sortante est un puits, sans flèche entrante une source.
- Il faut au moins une nouvelle rue qui entre dans chaque source et une qui sort de chaque puits ; une rue
  fait au mieux les deux, d'où `max(sources, puits)`, et ce nombre suffit toujours. Avec une seule zone, il y
  a une source et un puits, mais aucun passage n'est nécessaire.
- Tout est itératif : un couloir de vingt mille carrefours ne touche jamais la limite de récursion.
