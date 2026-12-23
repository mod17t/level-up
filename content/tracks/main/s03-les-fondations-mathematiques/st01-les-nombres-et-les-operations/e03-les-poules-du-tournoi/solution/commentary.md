- **`poules`** : on veut un arrondi vers le haut de `$equipes / $taille`, car chaque équipe doit avoir une place.
  Ajouter `$taille - 1` avant la division entière fait passer au quotient suivant dès qu'il y a un reste, et ne
  change rien quand la division tombe juste. Aucun nombre à virgule, donc aucune approximation, même sur mille
  milliards d'équipes.
- **`derniere`** : le reste donne les équipes « en trop » après les poules pleines. Le piège est le reste nul :
  il ne veut pas dire « poule vide », mais « dernière poule pleine ». D'où le cas particulier, et celui de zéro
  équipe avant.
- **`terrain`** : `$match % $terrains` produit 1, 2, …, 0 au lieu de 1, 2, …, `$terrains`. En décalant d'abord
  vers une numérotation à partir de 0, le reste tombe entre 0 et `$terrains - 1`, et le `+ 1` final revient à la
  numérotation des terrains.
- Les valeurs impossibles sont refusées tôt, au même endroit, plutôt que de laisser `intdiv` ou `%` lever une
  division par zéro.
