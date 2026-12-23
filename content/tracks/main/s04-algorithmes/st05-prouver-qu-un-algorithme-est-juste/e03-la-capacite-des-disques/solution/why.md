Prenons n'importe quel rangement valide qui utilise `k` disques. Le remplissage glouton met dans le premier
disque **au moins autant** de segments que ce rangement (il ne s'arrête que quand le suivant ne tient plus). Par
récurrence, après chaque disque, le glouton a toujours rangé au moins autant de segments que l'autre rangement
après le même nombre de disques. Il a donc fini au plus tard au `k`-ième disque.

Le glouton n'utilise jamais plus de disques qu'un autre rangement. Si lui ne tient pas sur `$disks` disques,
aucun rangement ne tient : sa réponse « non » est sûre, et la recherche binaire peut s'y fier.
