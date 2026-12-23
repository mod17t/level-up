- **`insert`** et **`find`** suivent un seul chemin depuis la racine : O(hauteur). Un numéro déjà présent remplace le
  nom sans créer de nœud, sinon `count` et l'ordre seraient faux. `$cur->$side` choisit la propriété `left` ou
  `right` par son nom, ce qui évite de dupliquer la branche.
- **`ids`** est un parcours infixe ; il accumule dans un tableau passé par référence pour ne pas concaténer des
  tableaux à chaque niveau.
- **`range`** élague : il ne descend à gauche que si `$from < id` (sinon tout le sous-arbre gauche est trop petit),
  et à droite que si `id < $to`. Il visite le chemin jusqu'à l'intervalle et les nœuds renvoyés : O(hauteur + k).
  Sans élagage, chaque requête visiterait les 30 000 nœuds.
- **`height`** se définit récursivement : 1 + la plus grande des deux hauteurs. Le test de l'arbre en ligne rappelle
  que tout ce qui précède dépend de cette hauteur.
