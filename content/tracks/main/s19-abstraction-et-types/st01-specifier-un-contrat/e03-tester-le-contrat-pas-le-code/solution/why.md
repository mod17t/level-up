Un test qui exige plus que le contrat, par exemple le **premier** indice alors que seul **un** indice est promis,
vérifie un hasard du code d'aujourd'hui. Le jour où quelqu'un écrit une version plus rapide qui respecte le contrat
mais renvoie un autre indice permis, le test échoue sans qu'il y ait de bogue. On perd du temps à chercher une erreur
qui n'existe pas ou, pire, on « répare » le nouveau code pour qu'il imite l'ancien : le détail est devenu une promesse
que personne n'a décidée. Un bon test échoue quand une promesse est rompue, et seulement dans ce cas.
