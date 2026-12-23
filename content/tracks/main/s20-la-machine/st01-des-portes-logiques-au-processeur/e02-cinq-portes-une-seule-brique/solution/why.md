Une porte n'attend pas qu'on l'appelle : ses fils portent toujours une valeur, et sa sortie en dépend toujours. Rien ne « saute » un
morceau de circuit, les deux moitiés du sélecteur calculent donc à chaque fois, et l'aiguillage final ne laisse passer qu'un résultat.
Le `if` de Java peut éviter du travail parce qu'il se déroule dans le **temps** : le processeur ne va pas chercher les instructions de
la branche ignorée. C'est exactement ce que fera l'instruction `SAUTER_ZERO` du P8 : elle change l'adresse de l'instruction suivante.
