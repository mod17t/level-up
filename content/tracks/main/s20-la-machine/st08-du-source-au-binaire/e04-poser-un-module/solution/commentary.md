- **Une seule formule** pour toutes les relocations : adresse finale + ajout. Seule la première partie dépend du genre.
- **Le genre décide, pas le nom.** Un module peut appeler `boucle` son étiquette locale, même si un autre module exporte
  `boucle`. En cherchant d'abord dans `connus`, on viserait la mauvaise.
- **Tout ou rien.** On corrige une copie du code, et on ne touche à l'image qu'à la fin, quand plus rien ne peut échouer.
  Autre solution juste : une première boucle qui vérifie que chaque symbole est connu, une seconde qui écrit.
- La place se vérifie avec des `size_t`. Rangée dans un `uint8_t`, `base + taille_code` reboucle à 0 et la vérification
  accepterait un module qui écrit hors de l'image.
- Le code du fichier est lu à travers un `const uint8_t *` : le même module peut être posé deux fois, à deux adresses.
- **Et sur ton ordinateur ?** Même formule. La différence : une adresse x86-64 est souvent écrite **relative** à l'instruction
  qui l'utilise. L'éditeur de liens calcule alors symbole + ajout − position. Un programme écrit ainsi peut être chargé
  n'importe où sans être corrigé.
