- Le type de la variable qui reçoit un résultat ne change pas le type du calcul : la conversion doit venir avant
  l'opération.
- `==` sur des objets compare leur identité ; les chaînes lues ou découpées sont toujours des objets nouveaux.
- Le constructeur compact est le seul endroit où un record valide et normalise.
- `final` protège la référence, pas l'objet désigné : on ne laisse jamais sortir l'état interne modifiable.
- `HashMap` cherche d'abord par `hashCode` : deux clés égales doivent avoir le même.
- On attrape ce qu'on sait traiter ; le reste doit remonter pour être vu.
- Un stream ne fait rien sans opération terminale.
- Un test utile est placé là où une erreur plausible change la réponse : sur la borne.
