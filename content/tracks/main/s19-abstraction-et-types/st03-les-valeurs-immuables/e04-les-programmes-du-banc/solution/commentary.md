- Chaque programme garde une référence vers la version dont il est issu. Comme cette version est immuable, la partager
  ne coûte rien et ne risque rien : pas de copie de l'historique à chaque ajustement. Deux programmes ajustés à
  partir de la même version la partagent, et chacun suit son chemin.
- `version(n)` recule dans la chaîne : l'ancien programme n'est pas reconstitué, c'est **le même objet** qu'à
  l'époque, avec son historique d'alors. Une liste non modifiable des versions passées marche aussi, si chaque
  ajustement en construit une nouvelle. Une même `ArrayList` passée d'une version à la suivante serait un alias : un
  ajustement s'inscrirait dans l'historique des anciennes versions.
- Le constructeur privé vérifie tout, pour `initial` comme pour les ajustements. Si un décalage descend à 0, le message
  vient du même endroit. Seules les règles propres à une opération restent dans sa méthode.
- `suite.remove(Integer.valueOf(palier))` retire la **valeur**. La version de départ écrivait
  `paliers.remove(palier)` avec un `int` : elle retirait par indice.
- `ajouter` trie une copie locale. Un ajustement refusé n'abîme donc rien : l'exception part avant que le moindre
  programme n'existe.
- `equals` et `hashCode` ne portent que sur le nom et les paliers, la valeur que l'objet représente. C'est pourquoi un
  record à quatre composants ne convenait pas tel quel : son `equals` aurait comparé aussi l'historique.
