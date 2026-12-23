Lire entièrement une table de quelques dizaines de lignes coûte moins qu'une descente dans un index suivie d'un
accès à la table : MySQL choisit souvent ce parcours exprès. Le signal ne compte que quand le nombre de lignes
lues devient important ; d'où le seuil.
