**Tri croissant sur la date** : la plus ancienne d'abord. Une révision dont la date est passée est en retard : elle
doit sortir en tête, c'est le comportement naturel du tri croissant.

**`LIMIT 5` après un tri complet** : le jeu « égalités » place deux révisions le même jour à la 5ᵉ et la 6ᵉ place.
Sans `plate` comme second critère, laquelle des deux est gardée n'est pas défini.

**Le filtre sur le statut** passe avant le `LIMIT` : `WHERE` s'applique d'abord, puis le tri, puis la limite.
