`MAX(filled_at)` donne la date du dernier plein, mais pas les autres colonnes de **cette** ligne : avec un
`GROUP BY vehicle_id`, `liters` n'est ni regroupé ni agrégé, et MySQL refuse la requête (ou, en mode permissif,
prend une valeur quelconque du groupe). Il faudrait rejoindre la table sur la date maximale, et les égalités de
date donneraient deux lignes. La fenêtre garde chaque ligne entière et permet de départager.
