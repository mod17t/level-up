En développement, la journée de test comptait trois trajets : sept requêtes sur une base locale, invisibles. Le
coût du N+1 grandit avec les données de production, pas avec le code. Un test qui compte les appels sur un grand
nombre de lignes le rend visible dès le développement.
