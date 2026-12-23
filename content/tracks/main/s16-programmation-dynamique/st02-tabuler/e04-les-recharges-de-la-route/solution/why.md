L'état est une borne : le meilleur couple (coût, nombre d'arrêts) pour y arriver et y recharger. Il ne dépend
que des bornes situées avant elle, à moins d'une autonomie : on remplit donc la table dans l'ordre de la route.

Une version récursive mémoïsée qui calcule la meilleure façon d'arriver à la dernière borne demande d'abord la
borne précédente, qui demande la sienne, et ainsi de suite : une chaîne de 2000 appels imbriqués. C'est plus
que la limite de Python, et bien plus que ce que tient la pile du correcteur. La table, elle, ne fait aucun
appel.
