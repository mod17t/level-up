- Les 820 lignes sont des annonces, des types et des lignes vides. Le code de `puts`, lui, n'est nulle part dans ce texte : il est
  déjà traduit, dans la bibliothèque standard, et n'arrive qu'à la quatrième étape.
- `U` n'est pas une erreur. C'est l'état normal d'un fichier qui se sert des autres. Elle ne devient une erreur que si, à l'édition
  des liens, personne ne définit le nom.
- Dans `bonjour`, le trou contient `f3 fe ff ff`. En petit-boutiste, c'est 0xfffffef3, soit −269. L'instruction suivante est à
  0x115d, et 0x115d − 269 = 0x1050 : c'est bien là que mène l'appel, un relais vers la bibliothèque. L'appel remonte dans la mémoire.
- Sans l'annonce, le compilateur ne sait pas ce que `puts` attend ni ce qu'elle rend. gcc 13 se contente d'un avertissement, « implicit
  declaration of function », et gcc 14 en a fait une erreur ; le correcteur de la plateforme aussi. L'éditeur de liens, lui, n'aurait
  rien à redire : la bibliothèque standard lui est toujours donnée.
