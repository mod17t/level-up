- **L'invariant** tient en une phrase : la zone est une suite de blocs collés, dont les tailles sont des multiples de 16 et couvrent
  exactement `z->taille` octets. Chaque fonction le suppose à l'entrée et le rétablit à la sortie. Avec un bogue, c'est lui
  qu'il faut vérifier après chaque appel.
- **Un en-tête de 16 octets** (taille et drapeau) garde l'alignement : si l'en-tête est à un multiple de 16, le bloc qui le suit l'est aussi.
  Avec un en-tête de 24 octets, il faudrait un arrondi de plus. `_Static_assert` fait vérifier cette taille par le compilateur.
- **`zone_init`** saute les premiers octets, jusqu'au multiple de 16 suivant : au départ de 1005, il en saute 3 et commence à 1008. Il
  ignore aussi les derniers, pour que la taille soit un multiple de 16. Une zone trop petite pour un en-tête et 16 octets reçoit une taille de 0 :
  les parcours s'arrêtent alors tout de suite, sans cas particulier.
- **`zone_allouer` refuse avant d'arrondir.** Avec `taille` égal à `SIZE_MAX`, `taille + 15` reboucle et vaut 14 : l'arrondi donnerait 0, et la
  demande impossible réussirait. Une fois `taille <= z->taille` acquis, aucun calcul ne peut déborder.
- **La découpe** n'a lieu que si le reste contient un en-tête et au moins 16 octets. Sinon, le bloc garde ces quelques octets de trop. Les couper quand
  même écrirait un en-tête par-dessus le bloc suivant.
- **La fusion** se fait en un parcours : tant que le bloc courant et le suivant sont libres, le premier absorbe le second. Les trois
  cas (voisin avant, voisin après, les deux) n'ont pas besoin d'être distingués.
- **D'autres choix sont justes** : fusionner au moment d'allouer, prendre le bloc libre le plus petit qui convient, relier les blocs libres par une liste, ou
  noter aussi la taille à la fin de chaque bloc. Ce dernier choix permet de trouver le voisin d'avant sans parcours, et rend `zone_rendre` O(1).
  Les vrais `malloc` combinent ces idées, avec des listes par taille de bloc.
- Un débordement d'un seul octet dans un bloc écrase l'en-tête du voisin : l'allocateur se trompe plus tard, loin de la faute. C'est
  pour cela que les bogues de tas sont si déroutants, et qu'ASan entoure chaque bloc d'octets interdits.
