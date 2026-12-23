Le `match` mélangeait **trois calculs** (rien, un fixe, un pourcentage avec minimum) et **des valeurs** (5 %, 0,50 €,
1,50 €). Chaque calcul devient une classe ; chaque valeur devient un paramètre de constructeur.

- Le seul endroit qui dépend encore du nom du canal est `FeePolicies::for`. Un `match` n'est pas un problème en
  soi : il l'est quand il est **recopié**. Ici, il est écrit une fois, au point où l'on choisit la politique.
- Le `default` qui lève une exception remplace l'`UnhandledMatchError` de l'ancienne version par un message clair.
- Les frais sont un `Price` : ils profitent de son invariant et de son affichage.
- Supprimer `serviceFee` évite qu'un écran continue d'utiliser l'ancien calcul.
