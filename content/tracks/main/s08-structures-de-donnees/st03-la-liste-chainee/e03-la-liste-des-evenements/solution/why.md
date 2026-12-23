La queue continue de désigner l'ancien nœud, qui ne fait plus partie de la liste. Le prochain `pushBack` accroche
le nouvel élément derrière ce nœud fantôme au lieu d'en faire la tête : la liste paraît vide alors que sa taille
vaut 1, et l'élément est perdu.
