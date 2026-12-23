Prenons deux caches de deux lignes, et trois blocs lus en boucle : 0, 1, 2, 0, 1, 2… En correspondance directe, les blocs 0 et 2 se
disputent l'ensemble 0, mais le bloc 1 est seul dans l'ensemble 1 : à partir du deuxième tour, il fait une touche par tour. Avec un seul
ensemble de 2 voies, chaque bloc est chassé juste avant d'être relu, car il est toujours le moins récent : aucune touche. LRU parie que
le passé récent annonce la suite. Sur un parcours en boucle un peu plus grand que le cache, ce pari est le pire possible. Un cache plus
souple fait moins de défauts **en général**, pas sur toutes les suites d'accès.
