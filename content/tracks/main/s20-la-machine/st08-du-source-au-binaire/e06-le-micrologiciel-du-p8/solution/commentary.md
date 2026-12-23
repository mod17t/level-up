- **Une fonction par temps.** `ouvrir_tous`, `placer`, `relever`, `corriger` : chacune parcourt tous les modules et rend un
  `enum lien`. `lier` les enchaîne et s'arrête à la première qui échoue. L'ordre des erreurs demandé par l'énoncé découle de
  cette structure, sans une seule condition de plus.
- **Un seul endroit rend la mémoire.** Le tableau `places` est libéré à la fin de `lier`, que tout ait réussi ou non. Les
  fonctions appelées signalent, elles ne libèrent rien : aucun `return` ne peut oublier un `free`.
- **L'adresse paire** : `p->taille + p->taille % 2`. Le reste vaut 1 pour un nombre impair, 0 sinon. L'octet laissé vaut déjà 0,
  puisque l'image a été effacée au départ. Il compte dans la place : 129 + 127 octets font 256, et pourtant le second module ne
  tient pas.
- **Relever avant de corriger.** Un module peut viser un symbole défini plus loin. Tant que tout n'est pas relevé, on ne peut pas
  distinguer « absent » de « pas encore vu ».
- **La carte grandit** par `realloc`, en doublant : c'est le tableau dynamique de l'étape 5. Compter les exports d'abord, puis
  allouer une fois, est tout aussi juste.
- **Chercher un nom** parcourt toute la carte, et chaque export la parcourt pour trouver un doublon : le temps grandit comme le
  carré du nombre de symboles. Pour quelques centaines, c'est sans importance. Un vrai éditeur de liens en a des centaines de
  milliers et utilise la table de hachage de l'étape 5.
- **Ce que les vrais ajoutent** : des sections séparées pour le code et les données, avec des droits différents ; des
  bibliothèques, dont seuls les modules utiles sont pris ; des liens faits au lancement du programme. Le cœur reste ces quatre
  temps.

Tu es parti d'une porte NON-ET. Tu viens d'écrire l'outil qui prépare le programme d'un processeur que tu sais construire.
