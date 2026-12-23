- **Le générateur de feuilles** tire parmi trois fréquences et deux consommations seulement. Deux côtés égaux, ou deux
  seuils du même genre, apparaissent donc souvent ; avec des seuils quelconques, ces cas n'arriveraient presque jamais.
- **Le générateur de puces** part d'un seuil et ajoute −1, 0 ou 1. C'est ce qui attrape le seuil décalé d'une unité : seule
  une puce pile sur le seuil fait la différence.
- **Même sens** attrape les six versions qui changent la réponse d'une règle. Dix puces par règle, plutôt qu'une, donnent plus
  de chances de tomber sur une puce qui les sépare.
- **Refaire ne change rien** attrape la version qui réécrit le nœud avant ses sous-règles : le sens est juste, mais une
  constante apparue plus bas reste coincée. Un second passage la fait disparaître, donc change le résultat.
- **Plus rien à réécrire** est la seule à voir la version qui garde deux négations autour d'un « et » : le sens est juste, et
  un second passage les garde aussi. L'idempotence ne dit pas que le travail est fait, seulement qu'il s'est arrêté.
- `estSimple` est une fonction récursive de plus sur `Regle` : une propriété d'un arbre se vérifie nœud par nœud.
- Le message contient la graine, l'essai et la règle : de quoi rejouer l'échec, puis le réduire.
