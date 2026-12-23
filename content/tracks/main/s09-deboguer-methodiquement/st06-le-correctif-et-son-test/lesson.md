## Le pont avec l'étape précédente

Tu sais reproduire, isoler, observer, et tu connais les suspects habituels. Reste la dernière marche : corriger
**bien**. Un correctif qui fait passer le test sans traiter la cause, c'est un bug qui reviendra ailleurs.

## Symptôme et cause racine

Le symptôme est ce qu'on voit : « Undefined array key "Cerfs" ». Le corriger, c'est ajouter `?? 0` ou un `@` :
l'erreur disparaît, le bug reste. La **cause racine** est la raison pour laquelle la clé manque : le tableau des
équipes est construit à partir des matchs, et une équipe sans match n'y entre jamais.

La méthode des **cinq pourquoi** remonte de l'un à l'autre :

1. Pourquoi la page plante ? La clé « Cerfs » n'existe pas.
2. Pourquoi n'existe-t-elle pas ? Le tableau ne contient que les équipes qui ont joué.
3. Pourquoi ? Il est construit en parcourant les matchs.
4. Pourquoi les Cerfs n'ont-ils pas joué ? Leurs matchs ont été reportés.
5. Pourquoi personne ne l'a vu ? Aucun test ne couvre une équipe sans match.

Le correctif agit sur la cause (initialiser le tableau à partir de la liste des équipes) **et** sur le dernier
pourquoi (le test qui manquait).

## Le correctif et son test

Dans la revue de code, un correctif de bug arrive avec :

- le test qui reproduisait le bug, qui échoue sans le correctif et passe avec ;
- le correctif, aussi petit que possible : on ne refactore pas en même temps ;
- la référence du ticket, dans le message de commit.

Le test reste dans la suite pour toujours : c'est un **test de non-régression**.

## Plusieurs bugs à la fois

Quand un code accumule les bugs, on les traite **un par un** : un test, un correctif, la suite complète repasse, au
suivant. Corriger tout d'un coup, c'est ne plus savoir lequel de ses changements a cassé autre chose.

## Le post-mortem

Après un incident qui a touché des utilisateurs, l'équipe écrit un court récit, **sans reproche** : on cherche ce
qui a permis l'erreur, pas qui l'a commise.

- la chronologie : quand le bug est arrivé, quand il a été vu, quand il a été corrigé ;
- l'impact : qui a été touché, combien ;
- la cause racine ;
- les actions : le test ajouté, l'alerte qui l'aurait vu plus tôt, la règle de revue qui change.
