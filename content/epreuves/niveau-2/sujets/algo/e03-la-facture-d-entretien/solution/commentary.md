**La TVA sur le total** : arrondir ligne par ligne puis additionner n'est pas la même chose qu'arrondir une seule
fois. Deux lignes de 5 centimes à 10 % donnent chacune un demi-centime, arrondi à 1, soit 2 centimes de TVA ; sur le
total de 10 centimes, la TVA vaut exactement 1 centime.

**Retirer la TVA n'est pas retirer 20 %** : la TVA s'applique au hors taxes, pas au toutes taxes comprises.
TTC = HT × 1,2, donc HT = TTC / 1,2. Sur 1 200 centimes, retirer 20 % donne 960, alors que le hors taxes vaut 1 000 :
1 000 + 20 % = 1 200.

**Arrondir en entiers** : ajouter la moitié du diviseur avant la division entière donne l'arrondi au plus proche,
demi-centime vers le haut, sans nombre à virgule. `round()` sur une division donne le même résultat ici.
