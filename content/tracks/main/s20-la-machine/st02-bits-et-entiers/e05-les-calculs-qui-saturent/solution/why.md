Il peut raisonner comme en mathématiques. Si un dépassement signé n'arrive jamais, alors `x + 1 > x` est toujours vrai, et
le test disparaît ; `x * 2 / 2` vaut `x`, sans aucun calcul ; une boucle `for (int i = 0; i <= n; i++)` fait exactement
`n + 1` tours, ce qui permet de la réorganiser. Avec un compteur non signé, il doit prévoir le retour à zéro, et la même
boucle pourrait ne jamais finir. À l'origine, la règle servait aussi à couvrir des machines qui codaient les négatifs
autrement. Le prix : un programme qui déborde peut donner un résultat différent selon les options de compilation. D'où
l'intérêt de tester avec UBSan.
