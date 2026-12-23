- **Correspondance** : découper sur `/` donne autant de segments que de `/` plus un. `/orders/` a un segment vide
  de plus que `/orders`, ce qui les distingue sans règle spéciale.
- **Priorité** : on ne trie pas les routes, on compare la candidate à la meilleure trouvée jusque-là. `beats` est
  strict : à égalité, la première enregistrée reste.
- **405 contre 404** : la boucle collecte les méthodes de **toutes** les routes qui correspondent au chemin, pas
  seulement celles de la méthode demandée.
- **Les erreurs** : un seul constructeur `problem()` garantit le même format partout. `ValidationFailed` est
  attrapée avant `Throwable`, sinon elle deviendrait une 500.
- **Le 500** : le message de l'exception reste dans le journal. La réponse ne contient que ce qu'on peut montrer
  à n'importe qui.
