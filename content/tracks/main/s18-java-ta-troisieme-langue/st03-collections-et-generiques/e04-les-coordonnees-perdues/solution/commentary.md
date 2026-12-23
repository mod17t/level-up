- Le `equals(Coordonnee autre)` de départ est une **surcharge**, pas une redéfinition : les collections appellent
  `equals(Object)`, qui restait celui d'`Object`. `@Override` aurait fait refuser cette signature par le
  compilateur.
- `hashCode` utilise les mêmes champs qu'`equals` : deux coordonnées égales ont le même code, et le `HashSet`
  les cherche dans la même case.
- `autre instanceof Coordonnee c` répond `false` pour `null` et pour un objet d'une autre classe ; la classe
  étant `final`, aucune sous-classe ne peut briser la symétrie d'`equals`.
- Les champs sont `final` : une coordonnée ne change jamais après sa création, donc son `hashCode` non plus.
  Une clé qui change pendant qu'elle est dans une `HashMap` y devient introuvable.
- Un tableau de décalages parcouru dans l'ordre demandé évite quatre blocs presque identiques ; la vérification
  des bornes vient avant la création, car le constructeur refuserait une coordonnée négative.
- Un record `Coordonnee(int x, int y)` aurait écrit `equals` et `hashCode` pour toi ; il aurait seulement fallu
  redéfinir `toString`.
