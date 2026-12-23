- **L'invariant** est celui de l'arbre binaire de recherche, plus une ligne pour `taille`. Les nœuds sont des
  records immuables : une fois vrai pour un arbre, l'invariant l'est pour toujours. C'est la preuve la plus
  courte de la saison : il suffit de regarder les méthodes qui **construisent**.
- `poser` descend comme une recherche. Au retour, chaque nœud visité est recréé avec un côté neuf et l'autre
  **repris tel quel** : c'est là, dans `n.droite()` ou `n.gauche()` recopiés sans y entrer, que tout se partage.
- `retirer` a trois cas. Sans enfant à gauche, le côté droit prend la place, et inversement. Avec deux enfants,
  la plus petite clé de droite prend la place : elle est plus grande que tout le côté gauche, et plus petite que
  le reste du côté droit. L'ordre est donc gardé. On la retire ensuite du côté droit, où elle n'a pas d'enfant
  gauche : ce second retrait est facile.
- Les cas « rien à changer » sont traités **avant** de construire quoi que ce soit : une recherche de plus coûte
  une descente, et elle évite de recréer un chemin pour rien.
- `chercher` est une boucle, `poser` et `retirer` sont récursives : leur profondeur est la hauteur de l'arbre,
  une trentaine d'appels pour 20 000 clés en désordre. Avec des clés triées, la hauteur vaut le nombre de clés :
  2 000 appels passent, 200 000 déborderaient la pile. Le dictionnaire fourni pour le ticket s'équilibre
  lui-même pour cette raison.
- 50 000 versions coûtent environ 50 000 × 18 nœuds, soit quelques dizaines de mégaoctets. En recopiant tout, il
  faudrait un milliard de nœuds.
