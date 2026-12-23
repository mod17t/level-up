Chaque appel récursif occupe un cadre sur la pile d'appels jusqu'à ce que tout son sous-arbre soit traité. Sur
une chaîne de 3000 niveaux, il faudrait 3000 cadres en même temps : Python s'arrête vers 1000
(`RecursionError`), et le correcteur bien avant si l'appel passe par `sum` ou `max`.

Ta pile, elle, contient à chaque instant les zones **découvertes mais pas encore visitées**, chacune avec ce
qu'il faut savoir pour la traiter (son niveau, son parent). Sur une chaîne, elle ne contient jamais plus d'un
élément : on dépile la zone, on empile son unique sous-zone. Sur une ville très large, elle contient les
sous-zones en attente d'un même niveau. Elle vit dans la mémoire ordinaire, qui se compte en millions
d'éléments, et non dans la pile d'appels, limitée à quelques milliers de cadres.
