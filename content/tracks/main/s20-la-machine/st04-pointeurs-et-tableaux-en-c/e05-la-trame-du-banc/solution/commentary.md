- **Chaque lecture est précédée de sa preuve.** `octets[0]` existe parce que `taille` n'est pas nul ; `octets[1]` et
  `octets[2]`, parce que `taille` vaut au moins 3 ; le corps et la somme, parce que `taille` vaut au moins `total`. L'ordre des
  contrôles n'est pas une question de goût : chacun autorise les lectures du suivant.
- `total` ne peut pas déborder : L tient sur 16 bits, donc `total` vaut au plus 65 539. L'écriture `taille - 4 < longueur` paraît
  équivalente, mais avec `taille` égal à 3 la soustraction donne un nombre énorme, et le lecteur sort du tampon.
- **Le corps ment peut-être.** Une somme de contrôle juste prouve que rien n'a changé en route, pas que l'émetteur
  avait raison. L'octet N n'est lu que si le corps a au moins 7 octets, et la longueur doit valoir exactement 7 + 2N. Sans la limite
  `MESURES_MAX`, une trame bien formée de 200 tensions écrirait après la fin de `tensions` : c'est ainsi que naissent les
  failles.
- `lire_16` et `lire_32` sont les deux seuls endroits où l'on parle de boutisme. La conversion en `uint32_t` évite de décaler
  un `int` jusqu'à son bit de signe, ce qui est indéfini.
- La tension passe par `uint16_t`, puis par `int16_t` : 0xFFFB redevient −5. Pour une valeur trop grande, le C laisse le
  compilateur choisir le résultat, et gcc garde les bits (complément à deux).
- `lire_flux` ne connaît pas le format. Elle passe à `lire_trame` l'adresse du reste et **la taille du reste** : oublier de la
  réduire est l'erreur classique.
- `static` devant les petites fonctions les garde dans ce fichier : personne d'autre ne peut les appeler.
