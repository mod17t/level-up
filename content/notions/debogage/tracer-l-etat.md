---
title: Tracer l'état d'un programme
level: 2
kind: procedural
minutes: 6
summary: Formuler une hypothèse, observer l'état au bon endroit (traces, débogueur, invariants), puis confirmer ou réfuter, sans changer plusieurs choses à la fois.
seeAlso: [debogage.dichotomie, conception.invariants]
---
## La méthode scientifique, en petit

1. **Observer** le symptôme précisément.
2. **Formuler une hypothèse** : « le score de l'équipe à l'extérieur est compté deux fois ».
3. **Prédire** ce qu'on devrait voir si elle est vraie.
4. **Observer** l'état au bon endroit pour la confirmer ou la réfuter.
5. Recommencer avec une hypothèse plus précise.

On ne change **qu'une chose à la fois**, et on note ce qu'on a essayé.

## Les outils d'observation

- **Une trace ciblée** : `error_log(sprintf('match %d : %s %d-%d %s', ...))`. Avec le contexte (quel match, quelle
  équipe), pas juste « ici ».
- **`var_export($x, true)`** pour voir un tableau en entier, types compris.
- **Le débogueur pas à pas** (Xdebug, dans ton éditeur) : un point d'arrêt, puis on regarde toutes les variables et
  on avance ligne par ligne. Indispensable quand on ne sait pas encore où regarder.
- **Les invariants** : une règle qui doit toujours être vraie (« la somme des points Elo est constante », « le
  nombre de victoires égale le nombre de défaites »). Les vérifier après chaque étape montre **la première** étape
  qui casse.

## Après

On retire les traces de débogage avant de committer. Les invariants utiles, eux, peuvent rester sous forme de
tests ou d'assertions.
