- **`heapify`** : la boucle commence au parent de la dernière case et recule jusqu'à 0. Tout ce qui est après ce
  parent est une feuille, rien à faire. Et comme on recule, les enfants d'une case ont toujours été traités avant
  elle : sa descente la pose au bon endroit au-dessus de deux tas déjà en ordre.
- **La descente** est celle du tas min de l'exercice précédent, réécrite sur un tableau passé par référence et
  bornée à `$n` cases, pour servir aussi au tri.
- **`heapSort`** : un tas construit en O(n), puis n retraits du minimum, chacun en O(log n) : le dernier élément
  prend la place de la racine et descend. Total O(n log n), sans aucune fonction de tri.
- **Variante en place** : avec un tas **max**, on échange la racine avec la dernière case du tas, on réduit le tas
  d'une case et on fait descendre la nouvelle racine ; le tableau se trie sur lui-même, sans second tableau.
- **Le piège** : insérer les valeurs une par une donne aussi un tas valide, mais une autre disposition, et coûte
  O(n log n) dans le pire cas (par exemple des valeurs reçues de la plus grande à la plus petite).
