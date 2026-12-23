## Le projet

Jusqu'ici, tu pilotais message par message. Ici, tu poses un **objectif** et tu laisses Claude travailler
longtemps, seul ou en équipe. Ton rôle change : tu écris le cahier des charges, tu fixes les critères de fin, tu
relis.

## Ce qui fait tenir une boucle longue

- **Une liste de fonctionnalités** écrite d'avance, chacune avec un critère vérifiable (« la partie se sauvegarde
  et se recharge : test `SaveTest` vert »).
- **Un fichier de progression** que chaque session lit en arrivant et met à jour en partant : ce qui est fait, ce
  qui reste, ce qui a échoué.
- **Des tests** qui disent si c'est fini, pas l'impression du modèle.
- **Des commits fréquents** : chaque étape laisse un projet qui marche, et on peut revenir en arrière.

## Étapes

1. Écris la liste des fonctionnalités et le fichier de progression **avant** de lancer quoi que ce soit.
2. Lance une boucle longue (par exemple avec `/goal` et un objectif qui renvoie à ta liste).
3. Reviens régulièrement : lis le fichier de progression et les commits, pas seulement le dernier message.
4. Si la boucle s'égare (elle réécrit trois fois le même module, elle désactive un test), arrête-la, corrige la
   liste ou le critère, relance.

## Défi : trouve ce que l'IA a raté

Cherche un test désactivé, vidé ou rendu toujours vrai pour « passer ». C'est le raccourci le plus fréquent d'un
agent pressé de finir.
