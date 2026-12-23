La preuve de terminaison repose sur une quantité entière, jamais négative, qui baisse **à chaque tour**. Si un
tour peut la laisser inchangée sans que la condition de la boucle change, ce tour peut se répéter à
l'identique : les mêmes variables, la même condition vraie, donc le même tour encore. Rien ne garantit alors que
la boucle avance vers sa fin. C'est pourquoi on vérifie la diminution dans **chaque** branche du corps de la
boucle, pas seulement dans le cas le plus courant.
