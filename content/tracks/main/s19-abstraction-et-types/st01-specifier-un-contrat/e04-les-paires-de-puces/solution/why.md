Le contrat promet seulement qu'on ne peut plus ajouter de paire avec les puces restées seules. C'est une garantie simple
à vérifier et à tenir : la personne qui écrit la méthode choisit librement son algorithme, et pourra en changer. En
échange, un appelant ne peut pas compter sur un nombre de paires précis : deux versions justes peuvent en former deux ou
une seule sur le même lot. Si l'usine a vraiment besoin du plus grand nombre de modules, il faut l'**écrire** : le contrat
devient plus fort, et toutes les versions qui se contentaient de l'ancien ne conviennent plus. Ici, la référence trie
puis associe des voisines : elle fait mieux que ce qui est promis, mais personne n'a le droit de s'y fier.
