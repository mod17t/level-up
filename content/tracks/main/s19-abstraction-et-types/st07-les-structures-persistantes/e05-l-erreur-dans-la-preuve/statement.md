## Ticket SIL-1705 · L'erreur dans la preuve

Avant de confier le registre à l'arbre persistant, l'équipe veut être sûre de deux choses : l'ordre des clés est
toujours gardé, et une version coûte peu. Quelqu'un a écrit des preuves, mais elles ont été relues trop vite.

Pour chaque question, lis les lignes une par une et vérifie que chacune découle de ce qui la précède ou du code. Une
conclusion peut être vraie alors que la preuve, elle, a un trou.

Rappel : un arbre est un **ABR** (arbre binaire de recherche) s'il est vide, ou si ses deux côtés sont des ABR et que
la clé de son nœud est plus grande que toutes les clés de gauche et plus petite que toutes celles de droite.
