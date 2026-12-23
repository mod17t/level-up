L'orchestrateur attend la réponse de la sonde avec un délai court. Une dépendance qui répond en trois secondes
ralentit chaque requête qui l'utilise, et une sonde qui attend avec elle finit par dépasser son propre délai.
Mieux vaut le dire clairement (« lent ») et retirer le trafic que laisser les utilisateurs attendre.
