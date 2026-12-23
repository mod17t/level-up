0 est une mesure possible. Si la fonction rangeait 0 pour un tableau vide, l'appelant ne saurait pas distinguer « aucune
mesure » de « toutes les mesures valent 0 », et un rapport faux aurait l'air normal. Le `bool` dit si les deux résultats
existent. C'est une habitude du C, qui n'a pas d'exceptions : la valeur rendue dit si l'opération a réussi, et les résultats
passent par des pointeurs. L'appelant doit encore penser à la tester : rien ne l'y oblige, contrairement à une exception.
