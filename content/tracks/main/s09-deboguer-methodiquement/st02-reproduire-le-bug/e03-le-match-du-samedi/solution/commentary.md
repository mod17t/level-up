Deux bugs, et un seul obstacle commun : l'heure du serveur, impossible à fixer dans un test.

- **Rendre testable** : la classe reçoit une `Clock`. Les tests passent une horloge figée au samedi, au vendredi
  soir, au changement d'heure, sans attendre ces moments.
- **Rapport 1** : `modify('saturday')` renvoie la date elle-même si l'on est déjà samedi. `next saturday` donne
  toujours le samedi **strictement** suivant.
- **Rapport 2** : le serveur compte en UTC. Le vendredi à 23 h 30 UTC, il est 0 h 30 le samedi à Paris : le
  « jour d'aujourd'hui » des joueurs est samedi. On convertit l'instant dans le fuseau de Paris **avant** d'en
  prendre la date.
- `setTime(0, 0)` ramène à minuit, pour que le calcul ne dépende que de la date.

Ces deux bugs sont des classiques du temps : le jour même inclus ou non, et le fuseau horaire.
