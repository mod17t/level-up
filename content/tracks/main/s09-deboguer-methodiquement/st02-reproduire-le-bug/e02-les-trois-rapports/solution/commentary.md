Un test par rapport, avec le minimum de données :

1. **Nul à l'extérieur** : il faut que le point manquant **change le classement**. Ici, un seul match nul suffit :
   les Loups (à l'extérieur) passent devant les Ours par l'ordre alphabétique, et sans leur point ils passent
   derrière. Si l'équipe à l'extérieur venait après dans l'alphabet, le nul ne changerait rien : il faudrait une
   troisième équipe que les Loups ne dépassent que grâce à ce point.
2. **Différence de buts** : deux équipes à égalité de points, où la règle « différence » et la règle « buts
   marqués » donnent des ordres **opposés**. Sinon, le test passe sur la version boguée.
3. **Égalité parfaite** : un seul nul suffit ; à égalité parfaite, la version boguée range les noms à l'envers,
   quel que soit l'ordre des matchs.
4. **Équipe sans point** : une seule défaite suffit.

La leçon : un test de reproduction se construit pour que **le bug change le résultat**. La vérification contre les
anciennes versions boguées le prouve.
