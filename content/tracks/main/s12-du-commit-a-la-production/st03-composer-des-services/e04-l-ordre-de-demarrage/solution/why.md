Dans un cycle, chaque service attend un autre service du cycle : aucun ne peut être le premier. Les services qui
dépendent d'un membre du cycle attendent à leur tour, indéfiniment. Compose refuse donc le fichier entier plutôt
que de démarrer une moitié d'application incapable de fonctionner.
