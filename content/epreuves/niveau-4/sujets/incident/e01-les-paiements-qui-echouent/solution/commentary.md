**Lire les métriques ensemble** : une base peu chargée et des requêtes qui attendent une connexion, c'est le
signe de connexions **prises mais inactives**. Le journal montre où passe le temps : 7 secondes d'appel au
prestataire, au milieu d'une transaction ouverte.

**Plusieurs causes à la fois** : le code tenait une connexion pendant l'appel depuis des mois ; tant que le
prestataire répondait en 0,3 s et que le pool comptait 20 connexions, personne ne le voyait. Le ralentissement du
prestataire et la réduction du pool ont rendu ce défaut visible le même jour. Les deux autres lignes du
déploiement ne concernent ni le paiement ni la base.

**D'abord rétablir, ensuite comprendre** : le retour à la version précédente est rapide, connu et réversible ; un
correctif écrit dans l'urgence, non. Redémarrer la base coupe les transactions en cours sans rien changer à la
cause.

**La correction durable** : ne jamais garder une transaction (et ses verrous) ouverte pendant un appel réseau.
On réserve et on valide, on appelle le prestataire avec un délai maximum, puis on enregistre le résultat dans
une seconde transaction ; une réservation non payée expire. Un pool énorme repousserait simplement la saturation
vers la base. Sans transaction, deux clients pourraient réserver la même place.

**Alerter sur la cause qui monte** : l'attente du pool grimpe avant les échecs. Le CPU de la base est resté bas
pendant tout l'incident.

**Un compte rendu sans coupable** : il décrit ce qui, dans le système, a permis l'incident et ce qui le détectera
plus tôt. Chercher un responsable n'empêche pas la prochaine fois.
