Dans un arbre modifiable, une méthode peut casser l'invariant d'un nœud construit depuis longtemps : il faut vérifier
chaque écriture, partout, et aussi l'état de l'arbre **pendant** la modification. Avec des nœuds immuables, un nœud
correct le jour de sa création l'est pour toujours. La preuve n'a plus qu'une question à poser : chaque nœud est-il
correct au moment où on le construit ? On regarde donc seulement les endroits qui créent un nœud, avec l'hypothèse de
récurrence pour les côtés neufs, et rien du tout à prouver pour les côtés partagés.
