- **`apresRemises`** transforme chaque remise en multiplicateur et les **multiplie** entre eux, puis applique le
  produit au prix et n'arrondit qu'une fois. Arrondir après chaque remise peut décaler d'un centime : sur
  24,99 € avec deux remises de 15 %, on obtiendrait 18,05 € au lieu de 18,06 €.
- Le facteur est un nombre à virgule, mais l'erreur est minuscule devant un demi-centime ; le résultat est
  remis en entier par `(int) round(...)`. Une version tout en entiers multiplierait le prix par chaque
  `100 - remise`, puis diviserait une seule fois par la bonne puissance de 100.
- **`repartir`** calcule `$total * $part` **avant** de diviser par 100, avec `intdiv` : c'est l'arrondi vers le
  bas, exact, sans nombre à virgule. La différence entre le total et la somme des parts arrondies est le nombre
  de centimes perdus ; il est toujours entre 0 et le nombre de parts moins 1.
- Les vérifications (`array_sum` doit valoir exactement 100) couvrent aussi le tableau vide, dont la somme vaut 0.
