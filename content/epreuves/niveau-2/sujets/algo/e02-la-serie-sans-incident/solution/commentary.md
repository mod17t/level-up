**Trier les jours d'incident** : une série sans incident est l'intervalle entre deux incidents consécutifs (exclus).
Entre les jours 4 et 8, il y a `8 - 4 - 1 = 3` jours tranquilles.

**Les deux bouts** : avant le premier incident (on part d'un incident fictif au jour 0) et après le dernier
(`$days - $previous`).

**Les doublons** : deux incidents le même jour donneraient un écart de -1 ; `max` le neutralise, mais `array_unique`
rend l'intention claire. Marquer chaque jour d'incident dans un tableau de 366 cases, puis
le parcourir, fonctionne aussi.
