- `composer update` ignore le lock : il prend la dernière version permise par `^3.5`. En production, c'est
  installer une combinaison que personne n'a testée.
- `composer install` installe le lock, celui qui a passé la CI : la production a exactement ce qui a été testé.
- Le lock se committe ; ses changements sont des changements de code, relus comme tels.
- `^3.5` n'aurait jamais pris 4.0 : la panne vient d'une version mineure, qui n'aurait pas dû casser mais l'a fait.
  C'est pour ça qu'on teste toute montée de version, même mineure.
