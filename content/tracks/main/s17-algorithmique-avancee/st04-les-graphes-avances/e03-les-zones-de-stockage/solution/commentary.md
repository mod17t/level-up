- `cablage` est Kruskal sur la liste triée ; on s'arrête dès que `n - 1` liaisons sont acceptées, le reste ne
  peut plus rien relier.
- `regrouper` fait le même travail, mais s'arrête quand il reste `k` groupes. L'écart est la longueur de la
  prochaine liaison qui relierait deux groupes différents : c'est la plus courte entre zones, puisque toutes
  les liaisons plus courtes sont déjà à l'intérieur d'une zone.
- Pourquoi c'est optimal : les `n - k` liaisons acceptées sont les arêtes les plus courtes d'un arbre couvrant
  minimal. Un autre partage en `k` zones coupe forcément l'une d'elles, ou une liaison encore plus courte, et
  son écart est donc au plus celui-ci.
- Les zones se lisent dans l'union-find : les bornes de même racine forment une zone. Les trier par leur
  premier indice donne un résultat déterministe.
