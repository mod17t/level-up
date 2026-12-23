- La case `p` est le bit `p & 7` (le reste de la division par 8) de l'octet `p >> 3` (le quotient) : `|=` la
  pose, `>>` puis `& 1` la lit. Un octet porte huit cases : 1,2 Mo de `bytearray` pour dix millions de cases.
- `peut_contenir` s'arrête au premier bit à 0 (`all` sur un générateur) : un seul suffit pour être certain que
  le code n'a jamais été ajouté.
- `taux_estime` applique la formule avec le nombre d'appels à `ajouter` ; un code ajouté deux fois est compté
  deux fois, l'estimation devient pessimiste, jamais optimiste.
- `taille_conseillee` : environ 9,6 bits et 7 positions par code pour 1 % de faux positifs, quelle que soit la
  longueur des codes. La taille est arrondie au-dessus, pour ne jamais dépasser le taux visé.
- Le test du taux mesuré tolère six écarts-types : un filtre juste ne le rate pratiquement jamais, un filtre
  qui ne vérifie qu'une partie des positions le rate.
