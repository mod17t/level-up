- `masque` : `1u << 3` donne `1000`, et retirer 1 donne `111`. Pour 32 bits, `1u << 32` est indéfini, car le type n'a que
  32 bits : ce cas se traite à part. Écrire `UINT32_MAX >> (32 - largeur)` évite le cas particulier, puisque la largeur
  vaut au moins 1.
- `lire_champ` : on décale d'abord, on masque ensuite. Dans l'autre ordre, il faudrait un masque déjà décalé.
- `lire_champ_signe` : le bit de signe d'un champ de 8 bits a le numéro 7, donc `largeur - 1`. S'il est à 1, on met à 1
  tous les bits à gauche du champ : `0xFF` devient `0xFFFFFFFF`, soit −1. C'est l'**extension de signe**, que le
  processeur fait lui-même quand tu convertis un `int8_t` en `int32_t`.
- La conversion finale vers `int32_t` d'un nombre trop grand n'est pas fixée par la norme C17 ; gcc garde les bits, et le
  dit dans sa documentation. C'est un choix du compilateur, pas un comportement indéfini.
- `ecrire_champ` : effacer, puis poser. Sans l'effacement, écrire `0010` sur `0101` donnerait `0111`. Sans le masque sur
  `valeur`, un 300 écrit dans un champ de 8 bits déborderait sur le champ voisin.
