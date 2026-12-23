Il y aurait plusieurs états internes pour la même valeur : `1-10` d'un côté, `1-5` suivi de `6-10` de l'autre. Comparer les
champs dirait « différents » pour deux ensembles qui contiennent les mêmes numéros. `equals` devrait alors comparer les valeurs :
réunir à la volée les intervalles collés des deux objets avant de les comparer, et `hashCode` devrait faire de même, sinon deux
objets égaux n'auraient pas le même code. `toString` et `taille` demanderaient le même soin. Il est plus simple de payer une fois,
dans `ajouter`, pour que l'invariant garantisse une écriture unique : toutes les autres méthodes en profitent.
