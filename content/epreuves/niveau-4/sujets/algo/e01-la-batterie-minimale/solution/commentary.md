**Le coût d'un itinéraire** : ce n'est pas la somme de ses rues mais sa rue **la plus exigeante**. Dijkstra marche
toujours, en remplaçant `distance + poids` par `max(capacité, énergie)` : prolonger un itinéraire ne fait jamais
baisser ce coût, c'est la seule propriété dont Dijkstra a besoin. O((n + m) log n).

**Une autre méthode** : trier les rues par énergie croissante et les ajouter une à une dans un union-find ; la
capacité cherchée est l'énergie de la rue qui relie enfin le départ et l'arrivée (c'est le principe de Kruskal).
O(m log m).

**Les cas limites** : départ égal à l'arrivée (0, sans parcourir aucune rue), arrivée inaccessible (`None`), rues
en double entre deux carrefours (la liste d'adjacence les garde toutes, le tas trouve la moins exigeante).

**Pourquoi pas tous les chemins** : leur nombre explose ; et essayer chaque capacité avec un parcours, c'est m
parcours de m rues.
