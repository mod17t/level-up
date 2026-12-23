Mettre toutes les bornes dans la file à distance 0 revient à ajouter une borne imaginaire reliée à chacune
d'elles par une arête gratuite, et à lancer un parcours ordinaire depuis cette borne imaginaire. Le parcours en
largeur sort les cases couche par couche : d'abord toutes les cases à 1 étape d'**une** borne, puis toutes
celles à 2 étapes… Une case est découverte la première fois depuis la couche la plus proche, c'est-à-dire
depuis la borne la plus proche ; elle est ensuite marquée et ne sera plus jamais améliorée.

Chaque case entre une seule fois dans la file, quel que soit le nombre de bornes : le coût reste celui d'un seul
parcours, au lieu d'un parcours par borne ou par case.
