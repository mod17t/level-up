- Les deux méthodes ont la même forme, celle du type : sept cas, sept branches, et un appel récursif par sous-règle.
  Une troisième fonction (compter, simplifier) s'écrirait de la même façon, sans toucher à `Regle`.
- `accepte` se lit comme la définition : le `&&` de Java pour `Et`, le `||` pour `Ou`, le `!` pour `Non`. Ni `if`
  imbriqué, ni conversion de type.
- La catégorie vient de `puce.categorie()`, pas de la fréquence seule : une puce rapide qui consomme trop est au rebut.
- Ouvrir le record (`case Regle.Et(Regle gauche, Regle droite)`) évite `e.gauche()` et `e.droite()` ; les deux écritures
  sont justes.
- Les parenthèses systématiques sont un peu lourdes, mais elles ôtent toute ambiguïté : `(a et b) ou c` et `a et (b ou c)`
  n'acceptent pas les mêmes puces.
- Pas de `default` : c'est ce qui permettra au compilateur de désigner ces deux méthodes le jour où un cas s'ajoute.
