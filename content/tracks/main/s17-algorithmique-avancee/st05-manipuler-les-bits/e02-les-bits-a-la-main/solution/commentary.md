- `44 = 0b101100`. Décaler à droite de 2 retire les deux zéros de droite (`0b1011`, 11) ; décaler à gauche de 1
  ajoute un zéro (88).
- Le bit à 1 le plus bas est le bit 2 (`0b100`) ; l'effacer laisse `0b101000`. Trois bits à 1.
- `44 & 0b1111` garde les quatre bits de droite (`1100`, 12) ; `44 | 0b11` pose les bits 0 et 1 (47) ;
  `0b101100 ^ 0b100100` ne laisse que le bit 3 (8).
- `~44` vaut `-45` ; sur huit bits, c'est `0b11010011`, soit 211.
- `6 & 3 == 2` se lit `(6 & 3) == 2` en Python : `True` dans les deux cas. En PHP, la première écriture
  donnerait `6 & (3 == 2)`, soit 0.
- Les sous-ensembles de `0b1011` sortent du plus grand au plus petit, sans jamais contenir le bit 2.
- `7 ^ 3 ^ 9 ^ 3 ^ 7` : les paires s'annulent, il reste 9.
