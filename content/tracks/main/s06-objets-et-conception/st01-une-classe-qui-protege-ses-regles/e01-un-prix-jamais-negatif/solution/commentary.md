- Le constructeur privé force le passage par `fromCents` : il n'existe **aucun chemin** pour créer un prix sans
  vérification.
- `add` n'a pas besoin de revérifier : l'invariant des deux opérandes suffit à garantir celui du résultat. C'est un
  raisonnement à faire pour chaque méthode qui fabrique un nouvel objet.
- `readonly` rend l'objet immuable de l'extérieur : l'affectation lève une `Error`.
- `add` renvoie un nouveau prix : `$a` ne change pas. On peut partager un prix entre plusieurs billets sans crainte
  qu'un calcul le modifie ailleurs.
- Les centimes entiers évitent les erreurs d'arrondi des nombres à virgule.
