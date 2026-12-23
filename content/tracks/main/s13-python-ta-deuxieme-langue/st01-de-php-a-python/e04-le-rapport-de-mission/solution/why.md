Vérifier à l'avance obligerait à réécrire les règles de Python sur les nombres (signe, exposant `1e3`,
espaces, `.5`…), avec le risque d'accepter une chaîne que `float` refuse ou l'inverse. En essayant la
conversion et en traitant `ValueError`, la règle est celle du langage, en un seul endroit : c'est l'idiome
« plus facile de demander pardon que la permission ». Il faut seulement penser aux cas que `float` accepte
et que le métier refuse (`nan`, `inf`, les négatifs), et les écarter explicitement.
