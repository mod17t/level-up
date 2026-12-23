Deux bugs, un par incident.

1. **`get` ne comptait pas comme une utilisation.** Il renvoyait la valeur sans déplacer le nœud en tête : la
   miniature la plus consultée restait là où son dernier `put` l'avait mise et finissait en queue, évincée. Correction :
   `moveToFront` dans `get`.
2. **`unlink` oubliait la queue.** Retirer le dernier nœud ne mettait pas `tail` à jour : `tail` désignait encore le
   nœud évincé. À l'éviction suivante, on « retirait » de nouveau ce fantôme (déjà absent de la table) au lieu du
   vrai plus ancien : la table grossissait au-delà de la capacité, et des nœuds n'étaient plus jamais évincés.
   Correction : la branche `else` qui remet `tail` au précédent, symétrique de celle de `head`.

La méthode : un test par incident, qui échoue ; puis le dessin des liens pour chaque opération. Le test qui parcourt
la liste **dans les deux sens** (`keys` et `keysFromOldest`) est celui qui attrape les liens à moitié tenus à jour.
