- `element` suit les nœuds en comptant à rebours. Deux façons de sortir de la boucle mènent à l'exception : la
  position est négative, ou la liste s'est arrêtée trop tôt. Inutile d'appeler `taille()` d'abord, ce qui
  parcourrait toute la liste.
- `remplacer` retient les éléments du début en avançant, puis recrée leurs nœuds **du dernier au premier** : un
  nœud a besoin de sa suite pour exister, on ne peut donc construire qu'à partir de la fin. Le nœud remplacé
  reçoit pour suite celle de l'ancien nœud, sans y toucher : c'est là que se fait le partage.
- `suivieDe` est la même construction, avec `autre` comme fin. Les deux méthodes partagent donc `precedee`.
- Une version récursive de `remplacer` tient en trois lignes et elle est juste… jusqu'à quelques dizaines de
  milliers d'éléments. Au-delà, un appel en attente par nœud déborde la pile (`StackOverflowError`). Pour la
  même raison, évite `equals`, `hashCode` et `toString` d'un record sur une longue liste : Java les écrit de
  façon récursive.
- `versListe` renvoie une vue non modifiable d'une liste que personne d'autre ne connaît : c'est aussi sûr
  qu'une copie, et moins cher.
