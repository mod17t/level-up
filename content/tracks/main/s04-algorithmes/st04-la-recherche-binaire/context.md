Une caméra Vigie enregistre en **segments** : un fichier vidéo commence à chaque redémarrage de l'enregistrement,
après une coupure réseau, ou toutes les quelques minutes. La liste des débuts de segments d'une journée est triée,
mais leurs durées varient.

Pour lire l'instant d'une alerte, il faut ouvrir le **dernier segment commencé avant cet instant**. Un agent de
sécurité ouvre des centaines d'alertes par nuit : chaque seconde d'attente compte.
