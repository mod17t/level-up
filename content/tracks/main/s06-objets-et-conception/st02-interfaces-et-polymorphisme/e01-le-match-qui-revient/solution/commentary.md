- Une remise de 20 % est une **valeur**, pas un nouveau comportement : la classe paramétrée suffit. On n'écrit une
  nouvelle classe que pour un nouveau **calcul**.
- `NoDiscount` est un **objet nul** : le cas « rien à faire » respecte le même contrat, et l'appelant n'a jamais
  besoin d'un `if ($rule === null)`.
- PHP vérifie le contrat au chargement de la classe : impossible d'oublier `apply`.
- `finalPrice` ne connaît que l'interface. C'est ce qui permet d'ajouter des remises sans le modifier.
