**L'ordre dans une partition** : un consommateur ne passe au message suivant qu'après avoir traité le précédent.
Un seul message qui échoue à chaque tentative bloque donc tout ce qui arrive derrière lui, quel que soit le projet.
Les trois autres partitions vont bien : la file n'est pas saturée.

**Les échecs asynchrones sont silencieux côté API** : la réception va bien, le traitement non. Le seul signal fiable
est l'âge des messages en attente, pas les erreurs de l'API ni le CPU (un consommateur qui boucle sur des
réessais consomme autant qu'un consommateur qui travaille).

**Débloquer sans perdre** : redémarrer reprend le même message ; ajouter des consommateurs ne change rien, une
partition n'en a qu'un à la fois ; vider la partition perd des alertes légitimes. Déplacer le message fautif
débloque tout et garde la preuve.

**Les deux défenses** : un nombre limité de tentatives (une erreur de format ne se corrige pas en réessayant) et
une validation à l'entrée, qui renvoie l'erreur à celui qui peut la corriger : le client qui envoie la métrique.

**Le message gardé** est un cas de test tout prêt : il reproduit le bug, puis prouve la correction.
