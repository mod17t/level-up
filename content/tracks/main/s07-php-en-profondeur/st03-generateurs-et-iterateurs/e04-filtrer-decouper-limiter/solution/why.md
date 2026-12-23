Un `foreach` demande l'élément suivant à sa source au début de chaque tour. Si on vérifie qu'on a fini au début du
tour, l'élément suivant a déjà été demandé : un de trop. En vérifiant juste après le `yield`, on s'arrête dès que
le n-ième élément a été produit, sans rien demander de plus.
