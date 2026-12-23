- `bad` et `good` bornent l'intervalle ; Git se place au milieu et attend un verdict.
- `bisect run` donne ce verdict seul : la commande sort avec 0 si le test passe (bon), avec un autre code s'il
  échoue (mauvais). Le cas 125 sert à écarter un commit qu'on ne peut pas tester.
- Environ log2(300), soit 8 ou 9 étapes, au lieu de 300.
- Le test vit hors du dépôt : sinon, il disparaîtrait des anciens commits.
- La dichotomie fait confiance à chaque verdict : un test instable fausse tout. On stabilise le test d'abord.
