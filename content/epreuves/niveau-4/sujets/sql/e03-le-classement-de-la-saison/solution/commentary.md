**Compter les exécutions** : une sous-requête dépendante est rejouée pour chaque ligne gardée par la requête
principale. 80 000 joueurs × 10 % gardés : environ 8 000 exécutions, chacune avec un parcours complet de 2,4
millions de parties. Près de vingt milliards de lignes lues.

**L'index composé** : `player_id` puis `season` (deux égalités), puis `score` : les parties d'un joueur pour une
saison sont contiguës dans l'index, qui contient aussi leur score. Chaque exécution lit quelques entrées, sans
toucher la table. `(season)` seul laisse encore 340 000 parties à lire à chaque exécution. Un index qui commence
par `score` ne peut pas servir à chercher un joueur.

**Corriger le plus gros d'abord** : la ligne 1 ne lit `players` qu'une fois. Sur 80 000 lignes, c'est peu.
On mesure avant d'ajouter un index, qui a lui aussi un coût à chaque écriture.

**La jointure équivalente** : la condition sur la saison doit rester dans le `ON` d'un `LEFT JOIN`. Placée dans le
`WHERE` (B), elle élimine les lignes complétées par `NULL`, et donc les joueurs sans partie : la jointure externe
redevient interne, comme C. C regroupe en plus par pseudo seul et fusionnerait deux joueurs homonymes.

**Le nom n'est pas le problème** : « DEPENDENT SUBQUERY » signale une répétition, pas une lenteur. Ce qui compte,
c'est le nombre d'exécutions multiplié par le coût d'une exécution, et EXPLAIN ANALYZE donne les deux.
