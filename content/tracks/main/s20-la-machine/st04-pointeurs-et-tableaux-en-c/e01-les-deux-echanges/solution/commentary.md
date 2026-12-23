- Tout est copié en C. `echanger_faux` reçoit des copies de mesures : elle ne peut rien faire d'autre que les mélanger.
  `echanger` reçoit des copies d'**adresses**, et une copie d'adresse mène à la même case que l'original.
- C'est pourquoi échanger `a` et `b` sans étoile ne sert à rien : on retombe dans le premier cas, avec des adresses à la
  place des nombres.
- `t` et `&t[0]` donnent la même adresse, `t + 1` et `&t[1]` aussi. `echanger(t[0], t[1])` et `echanger(*t, *(t + 1))`
  passent des nombres là où une adresse est attendue : gcc refuse. `&t` est l'adresse du tableau entier, d'un autre
  type : `&t + 1` avancerait de trois cases d'un coup.
- Hors du tableau, le résultat peut sembler juste un jour et changer le lendemain. Java vérifie chaque indice et lève une
  exception ; le C ne vérifie rien. Dans tes exercices, ASan s'en charge et arrête le test.
