- Avec 26 lettres, une suite de dix lettres identiques est presque impossible : après une première lettre, il en faut neuf
  autres pareilles, avec une chance sur 26 à chaque fois. Avec deux lettres, c'est une chance sur deux à chaque fois :
  12 textes sur 1000 échouent. Changer le générateur vaut mieux que multiplier les essais.
- `10B` se lit deux caractères à la fois : `1` répète le caractère `0` une fois, puis `B` reste seul et la boucle s'arrête.
  Le code juste lit tous les chiffres qui se suivent.
- Une propriété d'aller-retour ne dit pas que le texte est **compressé** : deux méthodes qui ne font rien la respectent. Il
  faut une seconde propriété, par exemple « le texte compressé alterne toujours un nombre et une lettre ».
  Renvoyer un texte vide, en revanche, est attrapé dès le premier texte non vide.
- Le contre-exemple réduit devient un test par exemple : le jour où quelqu'un change le générateur ou la graine, ce cas
  reste vérifié.
