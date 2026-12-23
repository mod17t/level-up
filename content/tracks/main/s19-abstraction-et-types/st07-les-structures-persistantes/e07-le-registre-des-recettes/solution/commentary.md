- **La fonction d'abstraction** tient en une ligne : `versions.get(v)` est l'association nom → règle en vigueur à
  la version v. **L'invariant** : la version 0 est vide, on ajoute seulement à la fin, et toutes les règles rangées
  sont simplifiées. Presque toutes les méthodes en découlent. Une seule, `enregistrer`, touche à la liste : c'est la
  seule qu'il faut surveiller.
- La liste `versions` est modifiable, mais elle ne sort jamais de la classe. Les dictionnaires, eux, sont
  persistants : on peut les ranger, les partager et les renvoyer sans copie.
- **Simplifier avant de comparer.** `publier` simplifie d'abord, puis regarde si la recette a déjà cette règle.
  Dans l'autre ordre, republier `non (non (r))` à la place de `r` créerait une version pour rien. Comparer avec la
  version **actuelle** seulement : revenir à une règle plus ancienne est un vrai changement.
- `retablir` range une seconde fois le même dictionnaire : aucun nœud créé, quelle que soit la taille du registre.
- `differences` réunit les noms des deux versions dans un `TreeSet`, puis distingue trois cas, un par record de
  `Changement`. L'ordre des noms est donné par l'ensemble, et l'union évite d'oublier les recettes présentes d'un
  seul côté. Le raccourci `premiere == seconde` est permis par l'immuabilité : même objet, donc même contenu.
- Les vérifications sont regroupées : `recettes(version)` refuse une version inconnue pour toutes les méthodes,
  `exiger` refuse une recette absente. Chaque message est écrit une seule fois.
- 53 000 versions de 3 000 recettes : une vingtaine de mégaoctets avec le partage. Une copie par version, même
  réduite à un tableau de références, en demanderait plus de six cents.
- Une autre solution est juste : garder, pour chaque nom, la liste de ses règles avec leur numéro de version. Lire
  une règle devient une recherche binaire. En échange, `retablir` et `noms` doivent parcourir tous les noms.
