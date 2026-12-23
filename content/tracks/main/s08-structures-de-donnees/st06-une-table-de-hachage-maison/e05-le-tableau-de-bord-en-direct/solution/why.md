« Quels événements sont encore dans la fenêtre ? » : une file, parce qu'ils sortent dans l'ordre où ils sont entrés,
en O(1) amorti. « Combien pour cette caméra ? » : une table de hachage, qui compte et retrouve en O(1). « Les k plus
actives ? » : un tas de taille k sur les compteurs, qui donne le classement sans dépendre du nombre d'événements.
