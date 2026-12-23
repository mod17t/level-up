**Deux conditions, un `AND`** : le véhicule doit être diesel **et** ancien. Avec `OR`, tous les diesel récents et
toutes les vieilles essences entreraient.

**La borne** : « avant 2018 » exclut 2018 : `year < 2018`, pas `<=`. Le jeu caché contient un diesel de 2018.

**Deux clés de tri** : `ORDER BY year, plate` départage les véhicules de la même année.
