- **Le compteur** : pour chaque règle, le nombre de prémisses distinctes encore inconnues. Un index « fait →
  règles qui l'attendent » permet, quand un fait devient connu, de ne décrémenter que les règles concernées. Une
  règle dont le compteur tombe à zéro s'applique. Chaque prémisse est décomptée **une fois** : O(taille des
  règles) en tout, quel que soit l'ordre.
- Les prémisses répétées sont comptées une fois grâce à `set(premisses)` ; une règle sans prémisse inconnue
  s'applique dès le départ.
- **La preuve** : au moment où un fait est déduit pour la première fois, on note la règle qui l'a produit et son
  rang. On remonte ensuite depuis le but, avec une pile, en ne gardant que les règles dont la conclusion sert. Les
  trier par rang de déduction garantit que chaque règle est rejouée après celles qui produisent ses prémisses.
- Chaque fait n'a qu'une règle d'origine : aucune règle de la preuve ne produit un fait déjà connu.
- La boucle « repasser sur toutes les règles tant que quelque chose change » est juste, mais quadratique quand les
  règles arrivent dans l'ordre inverse de la chaîne de déductions.
