La version mémoïsée descend d'appel en appel : sa profondeur de récursion suit la longueur d'un trajet, et un
grand plan dépasse la limite de Python. La table se remplit avec deux boucles, dans un ordre où chaque case ne lit
que des cases déjà calculées : aucune pile ne grandit, seule la mémoire de la table compte.
