- `table_des_jetons` est le rendu de jetons dynamique : `minimum[m]` essaie chaque jeton comme dernier jeton
  posé, et `dernier[m]` retient lequel a donné le minimum pour reconstruire les quantités.
- `premier_contre_exemple` remplit la table **une seule fois** jusqu'à la limite, puis compare le glouton à
  chaque case : 20 000 montants restent rapides. Les montants impossibles (`None` dans la table) sont ignorés.
- `tournees_equilibrees` : `meilleur[i]` est la pénalité minimale pour les `i` premières demandes. La dernière
  tournée va de `j - 1` à `i - 1` ; on étend `j` vers la gauche tant que la charge tient, ce qui limite chaque
  case à une fenêtre de capacité. `debut[i]` retient où commence la dernière tournée.
- Remplir chaque tournée au maximum minimise le nombre de tournées, mais peut laisser une dernière tournée
  presque vide : la somme des carrés pénalise justement ces écarts.
