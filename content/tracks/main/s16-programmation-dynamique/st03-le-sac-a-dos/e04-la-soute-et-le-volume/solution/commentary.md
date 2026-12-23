- `chargement_double` : l'état est `(colis considérés, poids disponible, volume disponible)`. Chaque nouvelle
  couche part d'une copie de la précédente (« sans ce colis ») puis améliore les cases où il tient. Au plus
  41 × 61 × 61 cases, soit environ 150 000.
- La remontée est celle du sac à dos à une contrainte, avec deux capacités qui diminuent ensemble.
- `reassort` n'a pas besoin de l'indice du modèle dans l'état : un modèle reste disponible après avoir été
  pris. `meilleur[c]` essaie chaque modèle comme dernier ajouté, en relisant `meilleur[c - poids]`, qui peut
  déjà le contenir.
- `dernier[c]` retient le modèle qui a donné le meilleur ; `None` signifie qu'une unité de capacité reste vide,
  et la remontée recule d'une unité.
