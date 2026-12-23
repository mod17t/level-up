Parce que PHP range les clés d'un tableau associatif dans une table de hachage : la clé est transformée en un
nombre (son empreinte) qui donne directement la case où la chercher. Il n'y a pas à parcourir les autres clés,
quel que soit leur nombre. C'est en moyenne O(1), contre O(n) pour chercher une valeur dans une liste.
