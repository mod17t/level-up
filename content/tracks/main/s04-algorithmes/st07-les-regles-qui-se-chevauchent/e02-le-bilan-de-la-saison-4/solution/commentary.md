- **Boucles imbriquées** : n tours de l'extérieure, chacun avec n tours de l'intérieure, soit n × n.
- **Hachage** : `isset` sur une clé coûte O(1) en moyenne ; `in_array` et `array_search` relisent la liste, O(n),
  qu'elle soit triée ou non (ils ne le savent pas).
- **Deux pointeurs** : chaque comparaison fait avancer un pointeur, et il y a 3 000 éléments en tout, donc au plus
  2 999 comparaisons.
- **Recherche binaire** : chaque comparaison divise par deux les candidats restants ; 2²⁰ ≈ un million, d'où une
  vingtaine.
- **Précondition** : la recherche binaire écarte une moitié en supposant que tout ce qui est à gauche est plus
  petit. Sans tri, elle peut écarter la moitié qui contenait la réponse. La parité de la longueur et le signe des
  valeurs ne changent rien.
- **Invariant** : il peut porter sur des variables qui changent à chaque tour ; ce qui ne change pas, c'est qu'il
  reste vrai. La condition du `while` dit seulement quand on s'arrête.
- **Sommes cumulées** : `prefix[6]` est la somme de `a[0]` à `a[5]`, `prefix[2]` celle de `a[0]` et `a[1]` ; la
  différence garde `a[2]` à `a[5]`.
- **Chevauchement** : 600 < 700 et 659 < 660, les deux conditions sont vraies. Elles partagent la minute 659.
- **Logarithme** (saison 3) : 1 024 = 2¹⁰, dix divisions.
- **Paires** (saison 3) : 100 × 99 / 2 = 4 950. 5 050 est 1 + 2 + … + 100.
- **Tri** (saison 1) : `$b <=> $a` inverse la comparaison, les plus grands `n` passent en tête.
