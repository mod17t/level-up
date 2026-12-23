**Bug 1 : la somme dérive.** Le plus petit cas, un match entre deux équipes à 1500, le montre déjà : les Loups
perdent 15,27 points au lieu de 16. Une trace de l'espérance des Loups montre que la cote des Ours utilisée est
1516 : la première ligne a déjà modifié `$this->ratings[$home]` quand la seconde appelle `rating($home)`. Le
correctif lit les deux cotes **avant** toute mise à jour.

**Bug 2 : les favoris gagnent trop.** L'invariant ne le détecte pas : l'erreur est symétrique. Il faut une
observation sur des cotes différentes : un favori à 1516 qui bat une équipe à 1500 devrait gagner moins de 16
points. La trace de `expected(1516, 1500)` donne 0,477 au lieu de 0,523 : la différence est inversée dans la
formule.

Retenir : un invariant attrape une classe de bugs, pas tous. Le bug 2 demandait un cas où le résultat attendu est
connu et différent du cas symétrique.
