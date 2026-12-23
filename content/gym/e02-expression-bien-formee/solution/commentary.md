**La pile** : le dernier ouvrant rencontré est le premier qui doit être fermé (« dernier entré, premier sorti »).
On empile chaque ouvrant ; à chaque fermant, on dépile et on vérifie que le type correspond.

**Les trois façons d'échouer** : un fermant du mauvais type, un fermant sans ouvrant (`array_pop` sur une pile vide
renvoie `null`, différent de tout ouvrant), un ouvrant jamais fermé (la pile n'est pas vide à la fin).

**Pourquoi compter ne suffit pas** : `([)]` a autant d'ouvrants que de fermants de chaque type, mais il est mal
emboîté. Seule la pile retient l'**ordre**.

**`str_split`** découpe en octets : sans danger ici, puisque les caractères cherchés sont tous ASCII, même au milieu
de texte accentué.
