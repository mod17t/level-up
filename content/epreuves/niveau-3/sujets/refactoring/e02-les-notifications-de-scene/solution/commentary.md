**Les tests d'abord** : on caractérise chaque canal avant de déplacer quoi que ce soit, avec les messages qui
touchent ses conditions : vide, blancs autour, une seule ligne, plusieurs lignes, juste en dessous et juste au-dessus
de la limite de longueur, des accents.

**Un canal, une classe** : chaque branche du `switch` devient la méthode `format` d'une classe qui implémente
`Channel`. Le `trim` du début de l'ancienne fonction s'applique à tous les canaux : il est répété dans chaque classe
(ou placé dans une classe de base), sinon un canal le perd.

**Les bizarreries conservées** : le SMS se limite en **octets** (`strlen`, `substr`) et peut couper un caractère
accentué en deux ; le push se limite en **caractères** (`mb_substr`) et renvoie une chaîne vide pour un message vide ;
l'e-mail sans corps garde sa ligne vide finale. « Corriger » le SMS avec `mb_substr` changerait ce que reçoivent les
spectateurs : c'est une décision à prendre à part, avec un test qui la documente.

**Le choix du canal** : un `match` dans `Channels::named` remplace le `switch`, et renvoie `null` pour un nom
inconnu ; `formater_notification` traduit ce `null` en chaîne vide, comme avant. Le canal WhatsApp sera une classe
de plus et une ligne dans ce `match`.
