Un `<` et un `<=` ne diffèrent que pour une seule valeur : l'égalité. Partout ailleurs, ils donnent le même
résultat, donc un test à 10 km ou à 30 km passe sur les deux versions. Seul le cas où le robot revient avec
exactement sa réserve distingue le code juste de la version boguée. C'est pour cela que les frontières sont
les premiers cas à écrire : la plupart des bogues sont des erreurs d'une unité ou d'un comparateur, et ils
n'apparaissent qu'à cet endroit précis.
