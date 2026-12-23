- `260 4` : `a` et `b` deviennent des `int` avant l'addition, qui donne 260. Rangé dans un `uint8_t`, il reste 260 − 256 = 4.
- `-16 240` : `0xF0` est `1111 0000`. En signé, −128 + 64 + 32 + 16 = −16 ; en non signé, 128 + 64 + 32 + 16 = 240.
- `4294967294` : 3 − 5 ferait −2. En non signé, on ajoute 2³² : 4 294 967 296 − 2. Un « nombre de puces restantes » non
  signé ne descend jamais sous zéro, il bondit à quatre milliards : on compare avant de soustraire.
- `1 0` : `froid < 3` compare deux signés, et −1 < 3 est vrai. `froid < restants` convertit −1 en 4 294 967 295, qui n'est
  pas plus petit que 3. C'est la ligne où gcc avertit de la comparaison entre signé et non signé.
- `-4 -5` : `/` coupe vers zéro, donc −4,5 devient −4. `>>` recopie le bit de signe avec gcc et arrondit vers le bas : −5.
  Les deux sont d'accord pour les nombres positifs seulement.
- `5F 0000A5FF` : décaler de 4 bits, c'est retirer un chiffre hexadécimal : `A5F0` devient `A5F`, et `& 0xFF` en garde
  deux. `| 0xF` met à 1 les quatre bits du bas.
- `0 1` : `bas` devient un `int` avant `~`, donc `~bas` a 32 bits : `0xFFFFFFF0`, soit −16, et non 240. La conversion en
  `uint8_t` retire les 24 bits du haut. C'est le piège classique des masques sur un octet.
