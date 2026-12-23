**Un graphe sans cycle à parcourir dans l'ordre** : une tâche ne peut être planifiée qu'après toutes celles qu'elle
attend. L'algorithme de Kahn donne cet ordre en O(n + m), et détecte au passage une boucle de contraintes : les tâches
d'un cycle n'atteignent jamais zéro attente, donc l'ordre obtenu est trop court.

**Au plus tôt** : dans l'ordre topologique, le début d'une tâche est le maximum des fins de ses préalables. La durée
du chantier est la plus grande fin : c'est le **plus long chemin** du graphe, pondéré par les durées. Le plus long
chemin est difficile dans un graphe quelconque, mais facile sans cycle, par programmation dynamique dans l'ordre.

**Au plus tard** : en parcourant l'ordre à l'envers, une tâche doit finir avant le plus tôt des débuts au plus tard de
ses suivantes (la durée totale si elle n'en a aucune). Sa **marge** est l'écart entre son début au plus tard et son
début au plus tôt ; les tâches critiques sont celles dont la marge est nulle.

**Les pièges** : une contrainte répétée ne doit pas compter plus souvent dans les attentes qu'elle n'est levée (un
ensemble de suivantes l'élimine) ; une tâche de
durée nulle peut être critique ; une récursion sur une chaîne de 20 000 tâches dépasse la profondeur de pile de
Python ; relâcher toutes les contraintes n fois coûte O(n × m), bien trop lent.
