- `boites_necessaires` : la division donne les boîtes pleines, le reste dit s'il en faut une de plus. L'écriture en une
  ligne, `(puces + par_boite - 1) / par_boite`, donne le même résultat pour ces valeurs : c'est l'arrondi vers le haut de
  la saison 3.
- `a_controler` : une comparaison donne déjà un `bool`, donc un `if` suivi de `return true` n'ajoute rien. Les parenthèses
  sont inutiles ici : `%` passe avant `==`, qui passe avant `&&`.
- `nombre_de_chiffres` : `n / 10` retire le dernier chiffre, comme 4096 qui devient 409. La boucle s'arrête quand il en
  reste un. En partant de 1, zéro est compté juste sans cas à part. `n` est une copie de l'argument : la modifier ne
  change rien chez l'appelant.
- `somme_des_multiples` : le compteur avance de `pas`, et la condition `<=` garde la limite quand elle est elle-même un
  multiple. Si `pas` dépasse `limite`, la boucle ne fait aucun tour et la somme reste à 0.
- Le fichier commence par `#include "calculs.h"`, alors que tu ne l'appelles pas : gcc peut ainsi vérifier que chaque
  définition correspond à sa déclaration, et il y trouve `bool` et `uint32_t`.
