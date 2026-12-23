## Ticket SIL-1745 · La chaîne d'étalonnage

Chaque ligne de production veut décrire ses corrections sans écrire de boucle. Une **correction** est une
`Function<Double, Double>` : une mesure entre, une mesure corrigée sort. Écris `Etalonnage`, qui fabrique et combine
des corrections.

- `fixer(formule, parametre)` transforme une formule à deux nombres en correction, en fixant le premier. La correction
  obtenue renvoie `formule.apply(parametre, mesure)`.
- `si(condition, correction)` renvoie une correction qui n'agit que si `condition` est vraie pour la mesure qu'elle
  **reçoit**. Sinon, elle rend la mesure inchangée, sans appeler `correction`.
- `enchainer(corrections)` renvoie une seule correction, qui les applique toutes **dans l'ordre de la liste** : la
  première agit sur la mesure, la deuxième sur le résultat de la première, et ainsi de suite. Une liste vide donne une
  correction qui ne change rien.
- `repeter(fois, correction)` renvoie une correction qui applique `correction` `fois` fois de suite. Zéro fois ne change
  rien. Un nombre négatif lève `IllegalArgumentException` (`nombre de répétitions invalide : <fois>`) **dès l'appel de
  `repeter`**, sans attendre une mesure.
- `etapes(corrections, mesure)` sert au diagnostic : elle renvoie la liste de toutes les valeurs prises par la mesure,
  la valeur de départ d'abord, puis le résultat après chaque correction. Pour `n` corrections, la liste a `n + 1`
  éléments, et le dernier est ce que donnerait `enchainer`.

Règles communes :

- Une correction fabriquée est utilisable autant de fois que l'on veut : une mesure ne change rien pour la suivante.
- Modifier la liste des corrections **après** l'appel d'`enchainer` ne change pas la correction obtenue.
- Les listes reçues ne sont jamais modifiées. Rien n'est `null`. Une chaîne a au plus quelques dizaines de corrections.
