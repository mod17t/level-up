- `a.equals(b)` vaut `true` : le record compare ses composants. `a == b` vaut `false` : ce sont deux objets.
  `toString` d'un record affiche `Position[x=1, y=2]`.
- `Case` n'a pas d'`equals` : c'est celui d'`Object`, qui compare l'identité. `c.equals(d)` vaut `false`,
  `c.equals(c)` vaut `true`.
- `Etape.valueOf("TEST")` renvoie **la** constante `TEST` : `==` est correct pour les enums. `ordinal()`
  vaut `1` (on compte à partir de 0) et `values()[2]` est `FINI`.
- Le `HashSet` de positions reconnaît `a` et `b` comme égaux et n'en garde qu'un : 2 éléments. Celui des
  cases garde `c` et `d`, qu'il ne sait pas égaux : 2 éléments aussi, alors qu'il y a un doublon. C'est
  l'origine des doublons du banc ; l'étape 3 explique pourquoi un `HashSet` a besoin d'`equals` **et** de
  `hashCode`.
