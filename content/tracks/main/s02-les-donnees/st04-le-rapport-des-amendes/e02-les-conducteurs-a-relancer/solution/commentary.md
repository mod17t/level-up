`HAVING` filtre les **groupes**, après le calcul de `COUNT(*)`. L'ordre logique d'exécution est : `FROM` et
`JOIN`, `WHERE` (les lignes), `GROUP BY`, `HAVING` (les groupes), `SELECT`, `ORDER BY`.

Le `WHERE f.paid_at IS NULL` reste indispensable : il écarte les amendes payées **avant** le comptage. Les deux
filtres se complètent : l'un agit sur les amendes, l'autre sur les conducteurs.

Le regroupement se fait par `d.id` (deux conducteurs peuvent porter le même nom), avec `d.last_name` pour pouvoir
l'afficher.
