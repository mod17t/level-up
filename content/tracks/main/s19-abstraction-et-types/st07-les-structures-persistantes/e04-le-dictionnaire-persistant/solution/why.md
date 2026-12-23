Changer un nœud, c'est en créer un autre. Son parent pointait vers l'ancien : il faut donc un nouveau parent, puis
un nouveau grand-parent, jusqu'à la racine. Voilà le chemin recopié. Les autres nœuds, eux, ne pointent pas vers ce
qui a changé : dans un arbre, un nœud n'a qu'un parent, et les flèches vont toujours de la racine vers les
feuilles. Un sous-arbre qui n'est pas sur le chemin ne contient donc aucune flèche périmée, et la nouvelle version
peut le désigner directement. Le coût est la longueur du chemin, au plus la hauteur : une vingtaine de nœuds pour un
arbre équilibré d'un million de clés. Le partage est sûr parce que ces nœuds ne changeront jamais.
