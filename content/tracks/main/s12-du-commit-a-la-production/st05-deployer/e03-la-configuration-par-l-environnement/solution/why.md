Une valeur par défaut pour une variable obligatoire masque l'oubli : l'application démarre, passe la sonde, et
échoue plus tard, sur une vraie requête, loin de la cause (une base de test en production, un secret prévisible).
Refuser de démarrer arrête le déploiement à l'étape de la sonde : la version précédente reste en service, et le
message dit exactement ce qui manque.
