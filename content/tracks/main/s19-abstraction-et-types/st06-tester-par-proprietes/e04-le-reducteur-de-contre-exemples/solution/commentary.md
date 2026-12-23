- La boucle garde un **invariant** : `courante` échoue toujours, et c'est un extrait de la liste de départ. Il est vrai au
  début (sinon l'exception est levée), et `courante` ne change que pour une liste plus courte qui échoue.
- Quand un retrait réussit, `debut` ne bouge pas : les éléments suivants ont glissé à cette place. Avancer quand même
  sauterait un bloc sans l'examiner.
- La taille des blocs est divisée par deux à chaque tour. Pour trois coupables parmi 10 000, chaque taille ne garde que
  quelques blocs, et il y a treize tailles : ici, 80 appels suffisent au lieu de 10 000.
- À la taille 1, on recommence tant qu'un tour a retiré quelque chose. Le dernier tour n'a rien retiré : chaque élément a
  donc été essayé sur la liste **finale**. C'est exactement la définition de « minimal ».
- Chaque essai est une nouvelle liste : la liste reçue n'est jamais touchée, et le prédicat ne peut rien abîmer.
- La boucle s'arrête : chaque tour divise la taille des blocs, ou raccourcit la liste, ou termine.
