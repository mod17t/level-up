- **L'état** tient en cinq champs : mémoire, registres, `pc`, `z` et « arrêtée ». Tout le reste (a, b, n) n'existe que pendant un
  tour : ce sont des variables locales. C'est ce qui permet de reprendre après une limite : rien d'autre à se rappeler.
- **Le tour** suit les trois gestes du cours. `pc` avance dès la lecture, avant le `switch`. `SAUTER` n'a alors qu'à le remplacer, et
  `APPELER` trouve déjà dans `pc` l'adresse de retour. Avancer `pc` à la fin obligerait à traiter à part chaque instruction qui saute.
- **`rangerCalcul`** réunit ce qui est commun aux trois calculs : couper à 8 bits, **puis** regarder si c'est nul. Dans l'autre
  ordre, 200 + 56 donnerait `z` = 0 alors que le registre contient 0.
- **`x & 255`** marche aussi pour un résultat négatif : `-4 & 255` vaut 252. Avec `%`, il faudrait écrire `(x + 256) % 256`.
- **La limite** est choisie par l'appelant. Savoir d'avance si un programme s'arrête est impossible en général ; un simulateur doit
  donc toujours pouvoir rendre la main.
- **L'exception** porte l'adresse et l'octet. L'erreur la plus fréquente sur une vraie machine est un `pc` parti au milieu de données :
  sans l'adresse, on ne saurait pas où chercher.
- Un tableau de 16 objets « instruction », un par code, serait une autre bonne solution. Avec quatorze cas d'une ligne, le `switch` reste
  plus facile à comparer au tableau du cours.
