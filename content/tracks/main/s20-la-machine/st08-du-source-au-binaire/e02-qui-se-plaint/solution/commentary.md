- **`static`.** Dans `calcul.o`, `moyenne` porte un `t` minuscule : l'éditeur de liens la voit, mais n'a pas le droit de l'utiliser
  pour `banc.o`. Le nom reste sans définition.
- **La définition dans l'en-tête.** La garde protège **un** fichier `.c` d'une double inclusion. Elle repart de zéro au suivant : les
  deux fichiers objets contiennent chacun leur `limite`. L'en-tête doit annoncer, `int limite(void);`, et un seul `.c` définir.
- **Sans garde**, le préprocesseur recopie deux fois, sans rien dire : ce n'est que du texte. C'est le compilateur qui lit deux fois
  la même struct et annonce « redefinition of 'struct mesure' ». Deux erreurs voisines, deux étapes différentes.
- **`nm`.** `T` est exporté, `t` et `d` sont locaux. `extern` n'y change rien : le nom n'est pas proposé aux autres. Un `U` est
  normal dans un fichier objet.
- **L'en-tête oublié.** Chaque fichier est correct pris seul, et l'éditeur de liens ne compare que des noms. `mode` est lu dans `esi`,
  où l'appelant n'a rien mis : la valeur est ce qui y traînait. En C, c'est un comportement indéfini. Si `calcul.c` incluait
  `mesure.h`, le compilateur verrait deux déclarations contraires et refuserait.
- **La macro.** Les fichiers objets ne contiennent plus que des nombres. C'est pour cela que les outils de construction comme `make`
  retiennent quel `.c` dépend de quel `.h`.
- **Le calcul.** 60 + 12 = 72, l'adresse finale de `table` ; plus l'ajout 3, 75 : la quatrième case de la table.
