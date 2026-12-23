Chaque groupe évite un travail inutile. Si tout devait être rendu intact, une petite fonction qui calcule une addition devrait
sauver puis remettre chaque registre qu'elle touche, même quand l'appelant n'en a plus besoin. Si rien ne l'était, une boucle
qui appelle une fonction devrait tout sauver avant chaque appel et tout relire après. Avec le partage, une fonction qui n'en
appelle aucune autre travaille dans les registres libres et ne sauve rien. Une fonction qui contient une boucle d'appels sauve
quelques registres une seule fois, au début, et les retrouve intacts à chaque tour. L'important n'est pas la liste exacte :
c'est que tout le monde ait la même, pour que des fonctions écrites séparément puissent s'appeler.
