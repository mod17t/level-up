Parce qu'une requête traverse plusieurs machines (proxy, répartiteur, passerelle). Si l'une lit la requête
autrement que l'autre, par exemple en choisissant une autre longueur de corps, un attaquant peut glisser une
seconde requête dans la première, qui échappe aux contrôles du proxy. Refuser l'ambiguïté garantit que toutes les
machines voient la même chose.
