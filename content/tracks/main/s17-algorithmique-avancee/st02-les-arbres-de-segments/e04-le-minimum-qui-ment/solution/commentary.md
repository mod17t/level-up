- Signalement 1 : la boucle de construction s'arrêtait à 2, la racine `arbre[1]` restait à `inf`. Seules les
  requêtes qui remontent jusqu'à la racine (la rangée entière) la lisaient ; la première mise à jour la
  recalculait, d'où le « ça se corrige tout seul ». Le troisième bug masquait en partie celui-ci : en
  oubliant la dernière borne, la requête ne montait plus toujours jusqu'à la racine.
- Signalement 2 : `min(self.arbre[i], niveau)` ne peut que faire baisser un nœud. Quand la borne la plus
  basse remonte, ses ancêtres gardent l'ancien minimum. On recalcule chaque ancêtre à partir de ses deux
  enfants.
- Signalement 3 : la boucle de requête travaille sur `[g, d)`, alors que la docstring promet `[g, d]`. On
  convertit une fois à l'entrée (`d + 1`), sans toucher à la boucle.
- Chaque bug a son test minimal, écrit avant la correction : il échouait, il passe, et il empêchera la
  régression.
