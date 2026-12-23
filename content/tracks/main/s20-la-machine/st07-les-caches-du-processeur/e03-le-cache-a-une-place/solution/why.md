Au démarrage, un vrai cache contient des octets quelconques, et notre simulateur des zéros. Or 0 est une étiquette possible : c'est celle
des premiers octets de la mémoire. Sans le booléen, le premier accès à l'adresse 0 trouverait l'étiquette 0 et serait compté comme une
touche, alors que rien n'a été chargé. Aucune valeur d'étiquette ne peut servir de « vide » sans risque, puisque toutes peuvent
exister. Il faut donc un bit de plus, à part. Il sert aussi à vider le cache d'un coup : remettre tous les bits valides à zéro suffit.
