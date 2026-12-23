- Observer que les requêtes lentes avaient un cache plein, c'est observer « lente ⇒ cache plein », la
  **réciproque**. Et des observations ne démontrent pas un énoncé universel.
- Un invariant de boucle est une **récurrence** sur le nombre de tours : vrai avant le premier, conservé par
  chacun.
- Une hérédité qui recule de 2 avec la seule base P(1) atteint 1, 3, 5… mais jamais les n pairs : il fallait
  deux bases.
- « Même identifiant sans casse » est une équivalence dont le **représentant canonique** est la version en
  minuscules : un dict regroupe en O(n). Trier puis comparer les voisins marche aussi, mais seulement après avoir
  trié les versions en minuscules.
- Étoiles et barres : 10 étoiles et 3 barres, C(13, 3) = 286.
- En PHP, un entier qui dépasse 2⁶³ devient un **flottant**, arrondi : le produit de deux nombres de 18 chiffres
  dépasse. Réduire a et b modulo m avant de multiplier ne suffit pas si m lui-même est grand : il faut des
  entiers en précision arbitraire, ou une multiplication modulaire par morceaux.
- 10¹⁸ tient sur 60 bits : environ 60 carrés et au plus 60 multiplications, réduits modulo à chaque étape.
- Chaque chemin couvre au plus deux carrefours de degré impair (ses extrémités) ; avec 6 impairs, il en faut au
  moins 3, et 3 suffisent si les rues sont connexes.
- Un **cycle** est le certificat d'impossibilité d'un ordre topologique, comme le cycle impair l'est pour deux
  équipes.
- Bayes : P(fraude | signal) = 0,95 × 0,0001 / (0,95 × 0,0001 + 0,01 × 0,9999) ≈ 0,0094. Plus de 99 % des
  paiements signalés sont honnêtes.
- Paradoxe des anniversaires : une collision devient probable vers √(2⁴⁰) = 2²⁰, environ un million de clés.
