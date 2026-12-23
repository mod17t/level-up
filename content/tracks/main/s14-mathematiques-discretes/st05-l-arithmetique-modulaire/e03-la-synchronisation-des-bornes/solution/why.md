Si la fusion renvoie une solution, elle vaut x + M·t avec M·t ≡ r − x (mod m) : elle est congrue à x modulo M,
donc vérifie toutes les congruences précédentes, et congrue à r modulo m par construction de t. Si elle renvoie
None, c'est que g = pgcd(M, m) ne divise pas r − x. Or toute solution y vérifierait y ≡ x (mod M) et y ≡ r
(mod m), donc y ≡ x et y ≡ r modulo g, qui divise M et m ; g diviserait alors r − x, contradiction. Aucune
solution n'existe donc. Par récurrence sur le nombre de congruences fusionnées, la congruence cumulée a
exactement les mêmes solutions que toutes les congruences vues.
