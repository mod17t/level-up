La trace montre que `best` n'est mis à jour qu'**au moment où une série se termine** par une défaite ou un nul.
Une série qui va jusqu'au bout de la liste n'est jamais comparée :

- 1er appel : la dernière série (une victoire) est perdue, mais elle ne change rien, d'où 3.
- 2e appel : la série de quatre victoires finit la liste, `best` reste à 0.
- 3e appel : aucune défaite, `best` n'est jamais mis à jour.

Le correctif met `best` à jour à chaque victoire (ou une fois de plus après la boucle). Ce bug est un classique :
le **dernier groupe** oublié en fin de boucle.
