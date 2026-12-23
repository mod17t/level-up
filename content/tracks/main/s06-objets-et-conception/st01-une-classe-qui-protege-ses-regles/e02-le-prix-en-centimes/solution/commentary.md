Chaque méthode suit le même schéma : **refuser** ce qui casserait l'invariant, puis **renvoyer un nouveau prix**.

- `multiply` refuse une quantité négative ; une quantité nulle est un cas légitime (un panier vide) et donne 0.
- `withDiscount` calcule sur les centimes et n'arrondit qu'**une fois**, à la fin : arrondir à chaque étape ferait
  dériver les montants. Le `(int)` convertit le résultat de `round`, qui renvoie un nombre à virgule.
- Les bornes 0 et 100 sont incluses : une remise nulle ou totale (une invitation) est valide.
- `format` est le **seul** endroit où l'on passe en euros, pour l'affichage. `number_format` gère les décimales et
  le séparateur des milliers.

Aucune méthode n'écrit dans `$this->cents` : le prix d'origine reste intact.
